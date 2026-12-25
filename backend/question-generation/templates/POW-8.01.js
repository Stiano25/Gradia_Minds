// POW-8.01: squares and square roots from four-figure tables.
// Hand-written from concept-brain/lessons/POW-8.01.md (13 variants: 4 easy, 5 standard, 4 exam).
// A table number is written with three figures: a = 628 is 6.28, so the row is the first two digits and
// the column is the third. Four-figure tables keep four figures, which is what sq4 and root4 hand back as
// { m, k }, and rv(m, k) is that value. The new work is the scaling, so the power of ten travels in params:
// a square question is A × 10^t and its answer is the table value × 10^(2t); a root question is A × 10^(2c)
// (an even power, so the root is a whole power of ten) and its answer is the table root × 10^c.
// Every answer is a rat(); the check is a second route that never uses the table value.
// A part with `table` needs a lookup: the player export draws that piece of the table (lib/tables.js).
import { rat, format } from '../lib/answers.js';
import { take } from '../lib/qkit.js';
import { dec, pow10, rv, sfOf, sq4, root4 } from '../lib/pow.js';

const N = 'POW-8.01';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

const D = (value, mistake) => ({ value, mistake });
const fmt = (r) => format(r, { style: 'decimal' });
const powerTxt = (e) => (e === 1 ? '10' : `10^${e}`);
// The row is the first two digits of the table number and the column is the third: 628 is row 6.2, column 8.
const rowTxt = (a) => `${Math.floor(a / 100)}.${Math.floor(a / 10) % 10}`;
const colTxt = (a) => String(a % 10);
// The famous slip: the third digit read as the column of the second digit's row (4.37 read as 4.73).
const swapped = (a) => Math.floor(a / 100) * 100 + (a % 10) * 10 + (Math.floor(a / 10) % 10);

// ---- squares: the table value of A², then scaled back by 10^(2t) ----
const sqTable = (a) => sq4(a, 2);
const sqAt = (a, e) => { const { m, k } = sqTable(a); return rv(m, k - e); }; // the table value × 10^e
const sqTxt = (a, e) => { const { m, k } = sqTable(a); return dec(m, k - e); }; // 19.10, 3944, 0.2237
// A second route with no table value at all: square the whole number and keep four figures.
const sqCheck = (a, t) => { const { m, k } = sfOf(a * a, 4 - 2 * t, 4); return rv(m, k); };
function sqWrong(a, t) {
  return {
    m1: D(sqAt(a, t), M(1)), // one power of ten instead of its square
    m2: D(sqAt(a, 0), M(2)), // never scaled back
    m3: D(sqAt(swapped(a), 2 * t), M(3)), // row and column swapped
    m4: D(rat(2 * a, pow10(2 - t)), M(4)), // doubled the number instead of squaring it
    m5: D(sqAt(a, -2 * t), M(5)), // point moved the wrong way
    m6: D(sqAt(a + 1, 2 * t), M(6)), // next column of the table
    m7: D(sqAt(a + 10, 2 * t), M(7)), // next row of the table
  };
}

// ---- roots: the table root of A, then scaled back by 10^c ----
const rtTable = (a) => root4(a, 2);
const rtAt = (a, e) => { const { m, k } = rtTable(a); return rv(m, k - e); };
const rtTxt = (a, e) => { const { m, k } = rtTable(a); return dec(m, k - e); }; // 2.090, 20.90, 0.2090
// A second route: root the whole number written with four more zeros, and keep four figures.
const rtCheck = (a, c) => { const { m, k } = root4(a * pow10(4), 6 - 2 * c); return rv(m, k); };
function rtWrong(a, c) {
  return {
    m2: D(rtAt(a, 0), M(2)), // never scaled back
    m5: D(rtAt(a, -c), M(5)), // point moved the wrong way
    m8: D(rtAt(a, 2 * c), M(8)), // the power of ten not halved
    m3: D(rtAt(swapped(a), c), M(3)),
    m6: D(rtAt(a + 1, c), M(6)),
    m7: D(rtAt(a + 10, c), M(7)),
  };
}

// What a right answer is told: the cell that was read, then every step to the answer.
const tenTxt = (e) => (e > 0 ? String(10 ** e) : `10^${e}`);
const sqRight = (a, t) => {
  const A = dec(a, 2);
  const read = `Row ${rowTxt(a)}, column ${colTxt(a)}: ${A}² = ${sqTxt(a, 0)}.`;
  return t === 0 ? read : `${read} ${dec(a, 2 - t)} = ${A} × ${tenTxt(t)}, so ${sqTxt(a, 0)} × ${tenTxt(2 * t)} = ${sqTxt(a, 2 * t)}.`;
};
const rtRight = (a, c) => {
  const A = dec(a, 2);
  const read = `Row ${rowTxt(a)}, column ${colTxt(a)}: √${A} = ${rtTxt(a, 0)}.`;
  return c === 0 ? read : `${read} ${dec(a, 2 - 2 * c)} = ${A} × ${tenTxt(2 * c)}, so ${rtTxt(a, 0)} × ${tenTxt(c)} = ${rtTxt(a, c)}.`;
};
// The three why lines of a square question at scale t (the number is A × 10^t).
function sqWhy(a, t) {
  const A = dec(a, 2);
  const x = dec(a, 2 - t);
  return {
    [S(1)]: t === 0
      ? `${x} is already between 1 and 10, so the table number is ${A}.`
      : `${x} = ${A} × ${powerTxt(t)}, so the table number is ${A}.`,
    [S(2)]: `Row ${rowTxt(a)}, column ${colTxt(a)}: ${A}² = ${sqTxt(a, 0)}.`,
    [S(3)]: t === 0
      ? `Nothing is scaled back, because ${powerTxt(0)} = 1: ${A}² = ${sqTxt(a, 0)}.`
      : `The power of ten is squared as well: ${powerTxt(t)} becomes ${powerTxt(2 * t)}, so ${sqTxt(a, 0)} × ${powerTxt(2 * t)} = ${sqTxt(a, 2 * t)}.`,
  };
}
// The three why lines of a root question at scale c (the number is A × 10^(2c)).
function rtWhy(a, c) {
  const A = dec(a, 2);
  const x = dec(a, 2 - 2 * c);
  return {
    [S(1)]: c === 0
      ? `${x} is between 1 and 100, so the table number is ${A}.`
      : `${x} = ${A} × ${powerTxt(2 * c)}, and the root of ${powerTxt(2 * c)} is ${powerTxt(c)}, so the table number is ${A}.`,
    [S(2)]: `Row ${rowTxt(a)}, column ${colTxt(a)}: √${A} = ${rtTxt(a, 0)}.`,
    [S(3)]: c === 0
      ? `Nothing is scaled back, because ${powerTxt(0)} = 1: √${A} = ${rtTxt(a, 0)}.`
      : `√${x} = ${rtTxt(a, 0)} × ${powerTxt(c)} = ${rtTxt(a, c)}.`,
  };
}

const node = {
  nodeId: N,
  displayStyle: 'decimal',
  steps: [S(1), S(2), S(3)],
  mistakes: {
    [M(1)]: { id: M(1), did: 'squared the table number but multiplied by ten only', step: S(3), reveals: ['DEC-R.01'], feedback: 'Squaring a number also squares its power of ten. Square the ten part too.' },
    [M(2)]: { id: M(2), did: 'gave the table value and forgot to scale back', step: S(3), reveals: ['DEC-8.06'], feedback: 'That is only the table value. Put back the power of ten, squared for a square.' },
    [M(3)]: { id: M(3), did: 'read the wrong row and column, with two digits swapped', step: S(2), reveals: [N], feedback: 'The first two digits of the table number give the row. The third digit gives the column.' },
    [M(4)]: { id: M(4), did: 'doubled the number instead of squaring it', step: S(2), reveals: ['POW-7.01'], feedback: 'Squaring means the number times itself, not the number times two.' },
    [M(5)]: { id: M(5), did: 'moved the decimal point the wrong way when scaling back', step: S(3), reveals: ['DEC-R.01'], feedback: 'Check the size. Round the number and square it, then put the decimal point to match.' },
    [M(6)]: { id: M(6), did: 'took the next column of the table', step: S(2), reveals: [N], feedback: 'The column is the third digit of the table number, not the next column along.' },
    [M(7)]: { id: M(7), did: 'took the next row of the table', step: S(2), reveals: [N], feedback: 'The row comes from the first two digits of the table number. Do not go to the next row.' },
    [M(8)]: { id: M(8), did: 'scaled the root back by the wrong power of ten', step: S(3), reveals: ['DEC-R.01'], feedback: 'A square root halves the power of ten. Halve it, then scale the table value.' },
    [M(9)]: { id: M(9), did: 'costed one side instead of the whole distance round', step: S(3), reveals: [N], feedback: 'Fencing goes right round the square, so it needs four sides, not one.' },
    [M(10)]: { id: M(10), did: 'used the area where the length round the plot was needed', step: S(3), reveals: [N], feedback: 'Fencing is measured in metres along the edge, not in square metres of area.' },
    [M(11)]: { id: M(11), did: 'stopped at the distance round and forgot the cost', step: S(3), reveals: [N], feedback: 'The distance round is in metres. Every metre costs money, so multiply by the cost of one metre.' },
    [M(12)]: { id: M(12), did: 'said ten times because the side is ten times longer', step: S(3), reveals: [N], feedback: 'An area grows with the square of the side, so ten times as wide is ten times ten times the area.' },
    [M(13)]: { id: M(13), did: 'took the two answers away instead of dividing them', step: S(3), reveals: [N], feedback: '"How many times bigger" is a division: the bigger answer divided by the smaller one.' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-square-table`, band: 'easy', kind: 'plain', wording: 'Square from the table',
      sample: (rng) => ({ a: rng.int(100, 999) }),
      build({ a }) {
        const w = sqWrong(a, 0);
        return {
          wording: 'Square from the table',
          parts: [{
            prompt: `Use tables to find ${dec(a, 2)}^2.`,
            answer: sqAt(a, 0), check: sqCheck(a, 0), table: { kind: 'square', A: a / 100 },
            right: sqRight(a, 0),
            why: sqWhy(a, 0),
            distractors: take(sqAt(a, 0), [w.m3, w.m6, w.m4]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-root-table`, band: 'easy', kind: 'plain', wording: 'Root from the table',
      sample: (rng) => ({ a: rng.int(100, 999) }),
      build({ a }) {
        const w = rtWrong(a, 0);
        return {
          wording: 'Root from the table',
          parts: [{
            prompt: `Use tables to find √${dec(a, 2)}.`,
            answer: rtAt(a, 0), check: rtCheck(a, 0), table: { kind: 'root', A: a / 100 },
            right: rtRight(a, 0),
            why: rtWhy(a, 0),
            distractors: take(rtAt(a, 0), [w.m3, w.m6, w.m7]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-square-word`, band: 'easy', kind: 'word', wording: 'Area of a square tile',
      sample: (rng) => ({ a: rng.int(100, 999) }),
      build({ a }) {
        const w = sqWrong(a, 0);
        return {
          wording: 'Area of a square tile',
          context: 'table-tile',
          parts: [{
            prompt: `A square tile has sides of ${dec(a, 2)} m. Use tables to find its area in m^2. (Leave out the units when you type.)`,
            answer: sqAt(a, 0), check: sqCheck(a, 0), table: { kind: 'square', A: a / 100 },
            right: sqRight(a, 0),
            why: {
              ...sqWhy(a, 0),
              [S(1)]: `The area of a square is a side times itself: ${dec(a, 2)} × ${dec(a, 2)}. The table number is ${dec(a, 2)} itself.`,
            },
            distractors: take(sqAt(a, 0), [w.m4, w.m3, w.m6]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-root-word`, band: 'easy', kind: 'word', wording: 'Side of a square plot',
      sample: (rng) => ({ a: rng.int(100, 999) }),
      build({ a }) {
        const w = rtWrong(a, 0);
        return {
          wording: 'Side of a square plot',
          context: 'table-plot',
          parts: [{
            prompt: `A square plot has an area of ${dec(a, 2)} m^2. Use tables to find the length of one side in m. (Leave out the units when you type.)`,
            answer: rtAt(a, 0), check: rtCheck(a, 0), table: { kind: 'root', A: a / 100 },
            right: rtRight(a, 0),
            why: {
              ...rtWhy(a, 0),
              [S(1)]: `The side times itself gives ${dec(a, 2)}, which is between 1 and 100, so the table number is ${dec(a, 2)}.`,
            },
            distractors: take(rtAt(a, 0), [w.m3, w.m6, w.m7]),
          }],
        };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-square-tens`, band: 'standard', kind: 'plain', wording: 'Square of a number over ten',
      sample: (rng) => ({ a: rng.int(100, 999) }),
      build({ a }) {
        const t = 1;
        const w = sqWrong(a, t);
        return {
          wording: 'Square of a number over ten',
          parts: [{
            prompt: `Use tables to find ${dec(a, 2 - t)}^2.`,
            answer: sqAt(a, 2 * t), check: sqCheck(a, t), table: { kind: 'square', A: a / 100 },
            right: sqRight(a, t),
            why: sqWhy(a, t),
            distractors: take(sqAt(a, 2 * t), [w.m1, w.m2, w.m3]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-square-small`, band: 'standard', kind: 'plain', wording: 'Square of a number below one',
      sample: (rng) => ({ a: rng.int(100, 999) }),
      build({ a }) {
        const t = -1;
        const w = sqWrong(a, t);
        return {
          wording: 'Square of a number below one',
          parts: [{
            prompt: `From the tables, work out the square of ${dec(a, 2 - t)}.`,
            answer: sqAt(a, 2 * t), check: sqCheck(a, t), table: { kind: 'square', A: a / 100 },
            right: sqRight(a, t),
            why: sqWhy(a, t),
            distractors: take(sqAt(a, 2 * t), [w.m1, w.m2, w.m5]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-root-tens`, band: 'standard', kind: 'plain', wording: 'Root of a number over ten',
      sample: (rng) => ({ a: rng.int(100, 999) }),
      build({ a }) {
        const c = 1;
        const w = rtWrong(a, c);
        return {
          wording: 'Root of a number over ten',
          parts: [{
            prompt: `Use tables to find √${dec(a, 2 - 2 * c)}.`,
            answer: rtAt(a, c), check: rtCheck(a, c), table: { kind: 'root', A: a / 100 },
            right: rtRight(a, c),
            why: rtWhy(a, c),
            distractors: take(rtAt(a, c), [w.m2, w.m8, w.m3]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-root-small`, band: 'standard', kind: 'plain', wording: 'Root of a number below one',
      sample: (rng) => ({ a: rng.int(100, 999) }),
      build({ a }) {
        const c = -1;
        const w = rtWrong(a, c);
        return {
          wording: 'Root of a number below one',
          parts: [{
            prompt: `Use tables to find √${dec(a, 2 - 2 * c)}.`,
            answer: rtAt(a, c), check: rtCheck(a, c), table: { kind: 'root', A: a / 100 },
            right: rtRight(a, c),
            why: rtWhy(a, c),
            distractors: take(rtAt(a, c), [w.m2, w.m8, w.m5]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-square-hundreds`, band: 'standard', kind: 'plain', wording: 'Square of a whole number',
      sample: (rng) => ({ a: rng.int(100, 999) }),
      build({ a }) {
        const t = 2;
        const w = sqWrong(a, t);
        return {
          wording: 'Square of a whole number',
          parts: [{
            prompt: `Use mathematical tables to evaluate ${dec(a, 2 - t)}^2.`,
            answer: sqAt(a, 2 * t), check: sqCheck(a, t), table: { kind: 'square', A: a / 100 },
            right: sqRight(a, t),
            why: sqWhy(a, t),
            distractors: take(sqAt(a, 2 * t), [w.m1, w.m2, w.m3]),
          }],
        };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-chain`, band: 'exam', kind: 'plain', wording: 'Table value, then the small and the big square',
      sample: (rng) => ({ a: rng.int(100, 999) }),
      build({ a }) {
        const A = dec(a, 2);
        const tableTxt = sqTxt(a, 0);
        const w0 = sqWrong(a, 0);
        const wSmall = sqWrong(a, -2);
        const wBig = sqWrong(a, 2);
        return {
          wording: 'Table value, then the small and the big square',
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: `Use tables to find ${A}^2.`,
              answer: sqAt(a, 0), check: sqCheck(a, 0), table: { kind: 'square', A: a / 100 },
              right: sqRight(a, 0),
              why: sqWhy(a, 0),
              distractors: take(sqAt(a, 0), [w0.m3, w0.m6, w0.m4]),
            },
            {
              label: '(b)', marks: 1,
              prompt: `Hence find ${dec(a, 4)}^2.`,
              answer: sqAt(a, -4), check: sqCheck(a, -2),
              right: `From (a): ${A}² = ${tableTxt}. ${dec(a, 4)} = ${A} × 10^-2, so ${tableTxt} × 10^-4 = ${sqTxt(a, -4)}.`,
              why: {
                [S(1)]: `${dec(a, 4)} = ${A} × 10^-2, so the table number is ${A}.`,
                [S(2)]: `Row ${rowTxt(a)}, column ${colTxt(a)}: ${A}² = ${tableTxt}.`,
                [S(3)]: `The power of ten is squared as well: 10^-2 becomes 10^-4, so ${tableTxt} × 10^-4 = ${sqTxt(a, -4)}.`,
              },
              distractors: take(sqAt(a, -4), [wSmall.m1, wSmall.m2, wSmall.m3]),
            },
            {
              label: '(c)', marks: 2,
              prompt: `Hence find ${dec(a, 0)}^2.`,
              answer: sqAt(a, 4), check: sqCheck(a, 2),
              right: `From (a): ${A}² = ${tableTxt}. ${dec(a, 0)} = ${A} × 100, so ${tableTxt} × 10000 = ${sqTxt(a, 4)}.`,
              why: {
                [S(1)]: `${dec(a, 0)} = ${A} × 10^2, so the table number is ${A}.`,
                [S(2)]: `Row ${rowTxt(a)}, column ${colTxt(a)}: ${A}² = ${tableTxt}.`,
                [S(3)]: `The power of ten is squared as well: 10^2 becomes 10^4, so ${tableTxt} × 10^4 = ${sqTxt(a, 4)}.`,
              },
              distractors: take(sqAt(a, 4), [wBig.m2, wBig.m5, wBig.m6]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-plot-fence`, band: 'exam', kind: 'word', wording: 'Area of a plot, then the fencing',
      sample: (rng) => ({ a: rng.int(100, 999), c: rng.pick([25, 40, 50]) }),
      build({ a, c }) {
        const sideTxt = dec(a, 1);
        const round = rat(4 * a, 10);
        const roundTxt = dec(4 * a, 1);
        const area = sqAt(a, 2);
        const cost = rat(round.n * c, round.d);
        const w = sqWrong(a, 1);
        return {
          wording: 'Area of a plot, then the fencing',
          context: 'plot-fence',
          stem: `A square plot has sides of ${sideTxt} m. Fencing costs KSh ${c} for each metre.`,
          parts: [
            {
              label: '(a)', marks: 2,
              prompt: 'Use tables to find the area of the plot in m^2. (Leave out the units when you type.)',
              answer: area, check: sqCheck(a, 1), table: { kind: 'square', A: a / 100 },
              right: sqRight(a, 1),
              why: {
                [S(1)]: `The area of a square is a side times itself: ${sideTxt} × ${sideTxt}, and ${sideTxt} = ${dec(a, 2)} × 10.`,
                [S(2)]: `Row ${rowTxt(a)}, column ${colTxt(a)}: ${dec(a, 2)}² = ${sqTxt(a, 0)}.`,
                [S(3)]: `The 10 is squared too: ${sqTxt(a, 0)} × 100 = ${sqTxt(a, 2)} m^2.`,
              },
              distractors: take(area, [w.m1, w.m2, w.m3]),
            },
            {
              label: '(b)', marks: 2,
              prompt: 'Find the cost of fencing right round the plot, in KSh.',
              answer: cost, check: rat(4 * a * c, 10),
              right: `Four sides: 4 × ${sideTxt} = ${roundTxt} m. Then ${roundTxt} × ${c} = ${fmt(cost)}.`,
              why: {
                [S(1)]: 'Fencing goes right round the square, so it needs four sides.',
                [S(2)]: `Four sides: 4 × ${sideTxt} = ${roundTxt} m of fencing.`,
                [S(3)]: `${roundTxt} m at KSh ${c} a metre: ${roundTxt} × ${c} = ${fmt(cost)}.`,
              },
              distractors: take(cost, [
                D(rat(a * c, 10), M(9)),
                D(rat(area.n * c, area.d), M(10)),
                D(round, M(11)),
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-root-fence`, band: 'exam', kind: 'word', wording: 'Side of a plot from its area, then the fencing',
      sample: (rng) => ({ a: rng.int(100, 999), c: rng.pick([20, 25, 50]) }),
      build({ a, c }) {
        const side = rtAt(a, 1);
        const sideTxt = rtTxt(a, 1);
        const round = rat(side.n * 4, side.d);
        const roundTxt = fmt(round);
        const cost = rat(side.n * 4 * c, side.d);
        const area = rat(a);
        const w = rtWrong(a, 1);
        return {
          wording: 'Side of a plot from its area, then the fencing',
          context: 'plot-root-fence',
          stem: `A square plot has an area of ${a} m^2. Fencing costs KSh ${c} for each metre.`,
          parts: [
            {
              label: '(a)', marks: 2,
              prompt: 'Use tables to find the length of one side of the plot in m. (Leave out the units when you type.)',
              answer: side, check: rtCheck(a, 1), table: { kind: 'root', A: a / 100 },
              right: rtRight(a, 1),
              why: {
                [S(1)]: `The side multiplies by itself to give the area ${a}, and ${a} = ${dec(a, 2)} × 100.`,
                [S(2)]: `Row ${rowTxt(a)}, column ${colTxt(a)}: √${dec(a, 2)} = ${rtTxt(a, 0)}.`,
                [S(3)]: `The root of 100 is 10: ${rtTxt(a, 0)} × 10 = ${sideTxt} m.`,
              },
              distractors: take(side, [w.m2, w.m8, w.m3]),
            },
            {
              label: '(b)', marks: 2,
              prompt: 'Find the cost of fencing right round the plot, in KSh.',
              answer: cost, check: rat(round.n * c, round.d),
              right: `Four sides: 4 × ${sideTxt} = ${roundTxt} m. Then ${roundTxt} × ${c} = ${fmt(cost)}.`,
              why: {
                [S(1)]: 'Fencing goes right round the square, so it needs four sides.',
                [S(2)]: `Four sides: 4 × ${sideTxt} = ${roundTxt} m of fencing.`,
                [S(3)]: `${roundTxt} m at KSh ${c} a metre: ${roundTxt} × ${c} = ${fmt(cost)}.`,
              },
              distractors: take(cost, [
                D(rat(side.n * c, side.d), M(9)),
                D(rat(area.n * c, area.d), M(10)),
                D(round, M(11)),
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-two-squares`, band: 'exam', kind: 'word', wording: 'Two squares ten times apart',
      sample: (rng) => ({ a: rng.int(100, 999) }),
      build({ a }) {
        const small = sqAt(a, 0);
        const big = sqAt(a, 2);
        const smallTxt = dec(a, 2);
        const bigTxt = dec(a, 1);
        const diff = rat(big.n * small.d - small.n * big.d, big.d * small.d);
        const ratio = rat(big.n * small.d, big.d * small.n);
        const w0 = sqWrong(a, 0);
        const w1 = sqWrong(a, 1);
        return {
          wording: 'Two squares ten times apart',
          context: 'two-squares',
          stem: `Two square tiles: the first has sides of ${smallTxt} cm and the second has sides of ${bigTxt} cm.`,
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: 'Use tables to find the area of the first tile in cm^2. (Leave out the units when you type.)',
              answer: small, check: sqCheck(a, 0), table: { kind: 'square', A: a / 100 },
              right: sqRight(a, 0),
              why: sqWhy(a, 0),
              distractors: take(small, [w0.m3, w0.m6, w0.m4]),
            },
            {
              label: '(b)', marks: 1,
              prompt: 'Use tables to find the area of the second tile in cm^2. (Leave out the units when you type.)',
              answer: big, check: sqCheck(a, 1), table: { kind: 'square', A: a / 100 },
              right: sqRight(a, 1),
              why: sqWhy(a, 1),
              distractors: take(big, [w1.m1, w1.m2, w1.m3]),
            },
            {
              label: '(c)', marks: 2,
              prompt: 'How many times bigger than the first area is the second area?',
              answer: rat(pow10(2)), check: ratio,
              right: `${fmt(big)} ÷ ${fmt(small)} = ${fmt(ratio)}. Ten times as wide is 10 × 10 = 100 times the area.`,
              why: {
                [S(1)]: `The second tile is ten times as wide as the first: ${bigTxt} cm against ${smallTxt} cm.`,
                [S(2)]: 'An area grows with the square of the length, so ten times as wide is 10 × 10 = 100 times the area.',
                [S(3)]: `Check it by dividing: ${fmt(big)} ÷ ${fmt(small)} = ${fmt(ratio)}.`,
              },
              distractors: take(rat(pow10(2)), [D(rat(10), M(12)), D(diff, M(13))]),
            },
          ],
        };
      },
    },
  ],
};
export default node;
