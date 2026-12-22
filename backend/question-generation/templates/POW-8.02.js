// POW-8.02: squares and square roots by calculator.
// Hand-written from concept-brain/lessons/POW-8.02.md (13 variants: 4 easy, 5 standard, 4 exam).
// The maths is already known from POW-7.04; the new work is keying, so every question asks which key to
// press and where the root sign stops. answer = the root worked out with whole-number arithmetic;
// check = the same root read off the calculator display and rounded at the same place.
// A rounded part carries round: { places: k }, dp: k and the exact value, so the player can spot a
// rounding slip. Every answer is a rat().
import { rat } from '../lib/answers.js';
import { take } from '../lib/qkit.js';
import { dec, pow10 } from '../lib/pow.js';

const N = 'POW-8.02';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

const D = (value, mistake, dp) => ({ value, mistake, ...(dp !== undefined ? { dp } : {}) });
const rv = (t, k) => (k >= 0 ? rat(t, pow10(k)) : rat(t * pow10(-k)));
const places = (k) => `${k} decimal place${k === 1 ? '' : 's'}`;

// A square root by search, so nothing here leans on how Math.sqrt rounds.
function isqrt(n) {
  let t = 0;
  while ((t + 1) * (t + 1) <= n) t += 1;
  return t;
}
// The root of m/10^p rounded to k places: the grid value whose square is nearest, decided exactly by
// comparing (t + 1)^2 with N = m * 10^(2k-p) (so the sum of the two gaps is used, never a decimal).
function gridRoot(m, p, k) {
  const at = m * pow10(2 * k - p);
  const t = isqrt(at);
  return at - t * t >= (t + 1) * (t + 1) - at ? t + 1 : t;
}
// The same root read off the display: the calculator shows a decimal and the next digit decides.
function gridDisplay(m, p, k) {
  const y = Math.sqrt(m / pow10(p)) * pow10(k);
  const t = Math.floor(y);
  return y - t >= 0.5 ? t + 1 : t;
}
const rootR = (m, p, k) => rv(gridRoot(m, p, k), k);
const rootRCheck = (m, p, k) => rv(gridDisplay(m, p, k), k);
// √(m/10^p) written to k places, for prompts and why lines.
const rootTxt = (m, p, k) => dec(gridRoot(m, p, k), k);
const onGrid = (m, p, k) => { const t = gridRoot(m, p, k); return t * t === m * pow10(2 * k - p); };
// What the calculator shows before anything is rounded.
const displayOf = (m, p) => String(Number(Math.sqrt(m / pow10(p)).toPrecision(10)));
// n² built by adding n to itself n times (an independent route to a square).
function areaOf(n) {
  let t = 0;
  for (let i = 0; i < n; i++) t += n;
  return t;
}
// Count on in ones from one whole number to another (an independent route to a difference).
function gap(from, to) {
  let t = 0;
  for (let v = from; v < to; v++) t += 1;
  return t;
}

// The why lines of a root of a sum: which key, what goes inside the bracket, then the display.
function sumWhy(aTxt, bTxt, sumTxt, ansTxt, k, dispTxt = null) {
  return {
    [S(1)]: 'The sign in front is √, so press the root key, not the x² key.',
    [S(2)]: `Both squares go inside the bracket: ${aTxt}^2 + ${bTxt}^2 = ${sumTxt}.`,
    [S(3)]: k === null
      ? `Press = and copy the display: the root of ${sumTxt} is ${ansTxt}.`
      : `Press = : the display shows ${dispTxt}, and rounding to ${places(k)} gives ${ansTxt}.`,
  };
}
// The why lines of a root of one whole number, exact or rounded to k places.
function rootWhy(n, k) {
  const ans = rootTxt(n, 0, k);
  const decider = Math.floor(Math.sqrt(n) * pow10(k + 1)) % 10;
  return {
    [S(1)]: 'The sign is √, so press the root key: the answer is smaller than the number under it.',
    [S(2)]: `Key √ ( ${n} ) = , with the whole of ${n} inside the bracket and nothing left outside.`,
    [S(3)]: onGrid(n, 0, k)
      ? `The display shows exactly ${ans}, so there is nothing to round.`
      : `The display shows ${displayOf(n, 0)}: the digit just after the ${places(k)} is ${decider}, so the answer is ${ans}.`,
  };
}

const node = {
  nodeId: N,
  displayStyle: 'decimal',
  steps: [S(1), S(2), S(3)],
  mistakes: {
    [M(1)]: { id: M(1), did: 'the root covered only the first square, and the second was added outside it', step: S(2), reveals: ['POW-7.04'], feedback: 'Everything under the root sign goes inside the bracket. Did the second square go inside?' },
    [M(2)]: { id: M(2), did: 'worked out the number under the root and never pressed the root key', step: S(1), reveals: ['POW-7.04'], feedback: 'That is the number before the root. Press the square root key to finish.' },
    [M(3)]: { id: M(3), did: 'pressed the square key where the root key was wanted', step: S(1), reveals: ['POW-7.04'], feedback: 'The answer should be smaller than the number under the root. Which key makes a number smaller here?' },
    [M(4)]: { id: M(4), did: 'took a root of each term separately and joined the two roots', step: S(2), reveals: ['POW-7.04'], feedback: 'A root does not split over a plus or minus sign. Work out the bracket first, then take one root.' },
    [M(5)]: { id: M(5), did: 'rounded a square before taking the root', step: S(3), reveals: [N], feedback: 'Round only at the end, as the question says. The number under the root is not the answer to round.' },
    [M(6)]: { id: M(6), did: 'did not round at all, and copied the whole display', step: S(3), reveals: ['DEC-8.04'], feedback: 'The question says how many places to keep. Count them from the point and stop there.' },
    [M(7)]: { id: M(7), did: 'rounded to one place fewer than the question asked', step: S(3), reveals: ['DEC-8.04'], feedback: 'Count the places the question asks for. One place short is not what was asked.' },
    [M(8)]: { id: M(8), did: 'pressed the root key where the square key was wanted', step: S(1), reveals: ['POW-7.04'], feedback: 'This question asks you to square, so press the square key. Do not take a root.' },
    [M(9)]: { id: M(9), did: 'costed one side of the plot instead of the whole way round', step: S(3), reveals: [N], feedback: 'Fencing goes right round the square, so it needs four sides.' },
    [M(10)]: { id: M(10), did: 'used the area of the plot where the distance round was needed', step: S(3), reveals: [N], feedback: 'A fence is measured in metres along the edge, not in square metres of area.' },
    [M(11)]: { id: M(11), did: 'added the two lengths where the question asked how much longer', step: S(3), reveals: [N], feedback: '"How much longer" is a subtraction: the longer length take away the shorter one.' },
    [M(12)]: { id: M(12), did: 'carried the unrounded display into the next part', step: S(3), reveals: [N], feedback: 'The next part starts from the answer you wrote down, which was already rounded.' },
    [M(13)]: { id: M(13), did: 'doubled the number instead of squaring it', step: S(1), reveals: ['POW-7.01'], feedback: 'Squaring means the number times itself, not the number times two.' },
    [M(14)]: { id: M(14), did: 'ignored the decimal point when keying the number', step: S(2), reveals: [N], feedback: 'Key the decimal point as well as the digits.' },
    [M(15)]: { id: M(15), did: 'used the distance the foot of the ladder moved as the distance the top moved', step: S(3), reveals: [N], feedback: 'The ladder slides, so the top rises by a different amount. Work out both heights and subtract.' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-sum-root`, band: 'easy', kind: 'plain', wording: 'Work out a root of a sum',
      sample: (rng) => { const [a, b, c] = rng.pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15], [7, 24, 25], [10, 24, 26], [12, 16, 20], [15, 20, 25], [20, 21, 29], [12, 35, 37], [16, 63, 65]]); return { a, b, c }; },
      build({ a, b, c }) {
        const sum = a * a + b * b;
        return {
          wording: 'Work out a root of a sum',
          parts: [{
            prompt: `Use a calculator to work out √(${a}^2 + ${b}^2).`,
            answer: rat(c), check: rat(isqrt(sum)),
            why: sumWhy(String(a), String(b), String(sum), String(c), null),
            distractors: take(rat(c), [
              D(rat(a + b * b), M(1)),
              D(rat(sum), M(2)),
              D(rat(sum * sum), M(3)),
              D(rat(a + b), M(4)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-square-key`, band: 'easy', kind: 'plain', wording: 'Use the square key',
      sample: (rng) => ({ m: rng.int(105, 989), p: rng.pick([0, 1, 2]) }),
      build({ m, p }) {
        const x = dec(m, p);
        const ans = rat(m * m, pow10(2 * p));
        let sq = 0; for (let i = 0; i < m; i++) sq += m; // m² built by adding m to itself m times
        return {
          wording: 'Use the square key',
          parts: [{
            prompt: `Use the x² key to work out ${x}^2.`,
            answer: ans, check: rat(sq, pow10(2 * p)),
            why: {
              [S(1)]: `The little 2 says square it, so press the x² key: the answer is ${x} × ${x}, which is bigger than ${x}.`,
              [S(2)]: `Key the whole number with its point: ${x} x² = .`,
              [S(3)]: `The display shows ${dec(m * m, 2 * p)}, and there is nothing to round.`,
            },
            distractors: take(ans, [
              D(rat(m, pow10(p)), M(8)),
              D(rat(2 * m, pow10(p)), M(13)),
              D(rat(m * m), M(14)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-root-round`, band: 'easy', kind: 'plain', wording: 'Find a root to one decimal place',
      sample: (rng) => ({ n: rng.int(20, 400) }),
      build({ n }) {
        const k = 1;
        const ans = rootR(n, 0, k);
        return {
          wording: 'Find a root to one decimal place',
          parts: [{
            prompt: `Use a calculator to find √${n} correct to 1 decimal place.`,
            round: { places: k }, dp: k, exact: Number(displayOf(n, 0)),
            answer: ans, check: rootRCheck(n, 0, k),
            why: rootWhy(n, k),
            distractors: take(ans, [
              D(rat(n), M(2)),
              D(rootR(n, 0, k + 1), M(6), k + 1),
              D(rootR(n, 0, k - 1), M(7), k - 1),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-plot-side`, band: 'easy', kind: 'word', wording: 'Side of a square plot',
      sample: (rng) => ({ n: rng.int(12, 300) }),
      build({ n }) {
        const k = 2;
        const ans = rootR(n, 0, k);
        return {
          wording: 'Side of a square plot',
          context: 'plot-side',
          parts: [{
            prompt: `A square plot has an area of ${n} m^2. Use a calculator to find the length of one side in m, correct to 2 decimal places. (Leave out the units when you type.)`,
            round: { places: k }, dp: k, exact: Number(displayOf(n, 0)),
            answer: ans, check: rootRCheck(n, 0, k),
            why: {
              [S(1)]: 'The side multiplies by itself to give the area, so the key is √, not x².',
              [S(2)]: `Key √ ( ${n} ) = , with the whole area inside the bracket.`,
              [S(3)]: `The display shows ${displayOf(n, 0)}, so to 2 decimal places the side is ${rootTxt(n, 0, k)} m.`,
            },
            distractors: take(ans, [
              D(rootR(n, 0, k - 1), M(7), k - 1),
              D(rootR(n, 0, k + 1), M(6), k + 1),
              D(rat(n), M(2)),
            ]),
          }],
        };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-triple`, band: 'standard', kind: 'plain', wording: 'Find the root of a sum of squares',
      sample: (rng) => { const [a, b, c] = rng.pick([[20, 21, 29], [12, 35, 37], [9, 40, 41], [28, 45, 53], [36, 77, 85], [16, 63, 65], [11, 60, 61], [33, 56, 65], [48, 55, 73], [13, 84, 85]]); return { a, b, c }; },
      build({ a, b, c }) {
        const sum = a * a + b * b;
        return {
          wording: 'Find the root of a sum of squares',
          parts: [{
            prompt: `Use a calculator to evaluate √(${a}^2 + ${b}^2).`,
            answer: rat(c), check: rat(isqrt(sum)),
            why: sumWhy(String(a), String(b), String(sum), String(c), null),
            distractors: take(rat(c), [
              D(rat(a + b * b), M(1)),
              D(rat(sum), M(2)),
              D(rat(a + b), M(4)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-decimal-sum`, band: 'standard', kind: 'plain', wording: 'Root of a sum with a decimal',
      sample: (rng) => { const [a, b] = rng.pick([[15, 20], [25, 60], [35, 120], [45, 60], [24, 32], [16, 30], [40, 75], [9, 40], [12, 35], [24, 70]]); return { a, b }; },
      build({ a, b }) {
        const k = 2;
        const num = a * a + b * b;          // the two squares over 10²
        const den = pow10(2);
        const ans = rat(isqrt(num), isqrt(den));
        // m5: the first square rounded to a whole number before the root was taken
        const rounded = Math.round(a * a / 100);
        const show = (m) => dec(m, 1).replace(/\.0$/, '');
        return {
          wording: 'Root of a sum with a decimal',
          parts: [{
            prompt: `Find √(${show(a)}^2 + ${show(b)}^2) correct to 2 decimal places.`,
            round: { places: k }, dp: k, exact: Number(dec(isqrt(num), 1)),
            answer: ans, check: rat(isqrt(num * den), den),
            why: {
              [S(1)]: 'The sign in front is √, so press the root key, not the x² key.',
              [S(2)]: `Both squares go inside the bracket: ${show(a)}^2 + ${show(b)}^2 = ${dec(num, 2)}.`,
              [S(3)]: `The display shows ${displayOf(num, 2)}, which is exactly ${dec(isqrt(num), 1)}: written to 2 decimal places it is ${rootTxt(num, 2, k)}.`,
            },
            distractors: take(ans, [
              D(rootR(rounded * 100 + b * b, 2, k), M(5), k),
              D(rat(a + b, 10), M(4)),
              D(rat(10 * a + b * b, 100), M(1)),
              D(rat(num, 100), M(2)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-root-round`, band: 'standard', kind: 'plain', wording: 'Find a root to two decimal places',
      sample: (rng) => ({ n: rng.int(20, 500) }),
      build({ n }) {
        const k = 2;
        const ans = rootR(n, 0, k);
        return {
          wording: 'Find a root to two decimal places',
          parts: [{
            prompt: `Use a calculator to find √${n} correct to 2 decimal places.`,
            round: { places: k }, dp: k, exact: Number(displayOf(n, 0)),
            answer: ans, check: rootRCheck(n, 0, k),
            why: rootWhy(n, k),
            distractors: take(ans, [
              D(rat(n), M(2)),
              D(rootR(n, 0, k + 1), M(6), k + 1),
              D(rootR(n, 0, k - 1), M(7), k - 1),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-diagonal-word`, band: 'standard', kind: 'word', wording: 'Diagonal of a football pitch',
      sample: (rng) => { const L = rng.int(80, 120); const W = rng.int(40, 70); return { L, W }; },
      build({ L, W }) {
        const k = 2;
        const sum = L * L + W * W;
        const ans = rootR(sum, 0, k);
        return {
          wording: 'Diagonal of a football pitch',
          context: 'pitch-diagonal',
          parts: [{
            prompt: `A rectangular football pitch is ${L} m long and ${W} m wide. A player runs from one corner to the opposite corner. Use a calculator to find how far the player runs, in m, correct to 2 decimal places. (Leave out the units when you type.)`,
            round: { places: k }, dp: k, exact: Number(displayOf(sum, 0)),
            answer: ans, check: rootRCheck(sum, 0, k),
            why: {
              [S(1)]: 'The diagonal is the side of a square holding both squares, so press the root key at the end.',
              [S(2)]: `Both squares go inside one bracket: ${L}^2 + ${W}^2 = ${L * L} + ${W * W} = ${sum}.`,
              [S(3)]: `The display shows ${displayOf(sum, 0)}, so to 2 decimal places the diagonal is ${rootTxt(sum, 0, k)} m.`,
            },
            distractors: take(ans, [
              D(rootR(sum, 0, k - 1), M(7), k - 1),
              D(rootR(sum, 0, k + 1), M(6), k + 1),
              D(rat(sum), M(2)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-square-word`, band: 'standard', kind: 'word', wording: 'Area of a square tile',
      sample: (rng) => ({ m: rng.int(105, 989), p: 1 }),
      build({ m, p }) {
        const x = dec(m, p);
        const ans = rat(m * m, pow10(2 * p));
        return {
          wording: 'Area of a square tile',
          context: 'tile-area',
          parts: [{
            prompt: `A square tile has sides of ${x} cm. Use the x² key to find the area of the tile in cm^2. (Leave out the units when you type.)`,
            answer: ans, check: rat(areaOf(m), pow10(2 * p)),
            why: {
              [S(1)]: 'Area of a square is side × side, so the key is x², and the answer is bigger than the side.',
              [S(2)]: `Key the whole number with its point: ${x} x² = .`,
              [S(3)]: `The display shows ${dec(m * m, 2 * p)}, so the area is ${dec(m * m, 2 * p)} cm^2.`,
            },
            distractors: take(ans, [
              D(rat(m, pow10(p)), M(8)),
              D(rat(2 * m, pow10(p)), M(13)),
              D(rat(m * m), M(14)),
            ]),
          }],
        };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-field-side`, band: 'exam', kind: 'word', wording: 'Two square fields compared',
      sample: (rng) => { const n = rng.int(30, 120); const b = rng.int(115, 200); return { n, b }; },
      build({ n, b }) {
        const k = 1;
        const sideT = gridRoot(n, 0, k);        // the side in tenths
        const side = rv(sideT, k);
        const bTxt = dec(b, 1);
        const area = rat(b * b, 100);
        const diff = rat(b - sideT, 10);
        // m12: the difference worked from the unrounded display instead of the rounded side
        const raw = Math.round((b / 10 - Math.sqrt(n)) * 100);
        return {
          wording: 'Two square fields compared',
          context: 'two-fields',
          stem: `A square field has an area of ${n} m^2. A second square field has sides of ${bTxt} m.`,
          parts: [
            {
              prompt: 'Find the length of a side of the first field in m, correct to 1 decimal place. (Leave out the units when you type.)',
              marks: 2,
              round: { places: k }, dp: k, exact: Number(displayOf(n, 0)),
              answer: side, check: rootRCheck(n, 0, k),
              why: {
                ...rootWhy(n, k),
                [S(1)]: 'The area of a square is side × side, so going back from area to side is one root, not a square.',
              },
              distractors: take(side, [
                D(rootR(n, 0, k + 1), M(6), k + 1),
                D(rootR(n, 0, k - 1), M(7), k - 1),
                D(rat(n), M(2)),
              ]),
            },
            {
              prompt: 'Find the area of the second field in m^2. (Leave out the units when you type.)',
              marks: 1,
              answer: area, check: rat(areaOf(b), 100),
              why: {
                [S(1)]: 'The area of a square is side × side, so press the x² key and the answer is bigger than the side.',
                [S(2)]: `Key the whole side with its point: ${bTxt} x² = .`,
                [S(3)]: `The display shows ${dec(b * b, 2)}, so the area is ${dec(b * b, 2)} m^2.`,
              },
              distractors: take(area, [
                D(rat(b, 10), M(8)),
                D(rat(2 * b, 10), M(13)),
                D(rat(b * b), M(14)),
              ]),
            },
            {
              prompt: 'How many metres longer is the side of the second field than the side of the first field? Give your answer correct to 1 decimal place. (Leave out the units when you type.)',
              marks: 1,
              answer: diff, check: rat(gap(sideT, b), 10),
              why: {
                [S(1)]: '"How much longer" compares two lengths, so it is the longer side take away the shorter side.',
                [S(2)]: `Use the side you wrote down in the first part, ${rootTxt(n, 0, k)} m, and not the whole display.`,
                [S(3)]: `${bTxt} − ${rootTxt(n, 0, k)} = ${dec(b - sideT, 1)} m.`,
              },
              distractors: take(diff, [
                D(rat(b + sideT, 10), M(11)),
                D(rat(raw, 100), M(12), 2),
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-scaled-roots`, band: 'exam', kind: 'plain', wording: 'Three roots, one triple',
      sample: (rng) => ({ s: rng.pick([1, 2]), tri: rng.pick([[8, 15, 17], [6, 8, 10], [9, 12, 15], [5, 12, 13], [20, 21, 29], [7, 24, 25]]) }),
      build({ s, tri }) {
        const [a1, b1, c1] = [5, 12, 13];
        const [a2, b2, c2] = tri;
        const num = a2 * a2 + b2 * b2;
        const scale = pow10(s);
        return {
          wording: 'Three roots, one triple',
          parts: [
            {
              prompt: `Work out √(${a1}^2 + ${b1}^2).`,
              marks: 1,
              answer: rat(c1), check: rat(isqrt(a1 * a1 + b1 * b1)),
              why: sumWhy(String(a1), String(b1), String(a1 * a1 + b1 * b1), String(c1), null),
              distractors: take(rat(c1), [
                D(rat(a1 + b1 * b1), M(1)),
                D(rat(a1 + b1), M(4)),
                D(rat((a1 * a1 + b1 * b1) ** 2), M(3)),
                D(rat(a1 * a1 + b1 * b1), M(2)),
              ]),
            },
            {
              prompt: `Work out √(${a2}^2 + ${b2}^2).`,
              marks: 1,
              answer: rat(c2), check: rat(isqrt(num)),
              why: sumWhy(String(a2), String(b2), String(num), String(c2), null),
              distractors: take(rat(c2), [
                D(rat(a2 + b2 * b2), M(1)),
                D(rat(a2 + b2), M(4)),
                D(rat(num), M(2)),
                D(rat(num * num), M(3)),
              ]),
            },
            {
              prompt: `Work out √(${dec(a2, s)}^2 + ${dec(b2, s)}^2).`,
              marks: 2,
              answer: rat(c2, scale), check: rat(isqrt(num), scale),
              why: {
                [S(1)]: 'Press the root key once, at the end, and let it cover the whole bracket.',
                [S(2)]: `${dec(a2, s)}^2 + ${dec(b2, s)}^2 = ${dec(a2 * a2, 2 * s)} + ${dec(b2 * b2, 2 * s)} = ${dec(num, 2 * s)}.`,
                [S(3)]: `√${dec(num, 2 * s)} = ${dec(c2, s)} exactly, because ${dec(c2, s)} × ${dec(c2, s)} = ${dec(num, 2 * s)}.`,
              },
              distractors: take(rat(c2, scale), [
                D(rat(c2), M(14)),
                D(rat(a2 * scale + b2 * b2, scale * scale), M(1)),
                D(rat(a2 + b2, scale), M(4)),
                D(rat(num, scale * scale), M(2)),
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-plot-fence`, band: 'exam', kind: 'word', wording: 'Fencing a square plot',
      sample: (rng) => { const n = rng.int(20, 400); const c = rng.pick([250, 300, 350, 400, 500]); return { n, c }; },
      build({ n, c }) {
        const k = 2;
        const sideT = gridRoot(n, 0, k);
        const side = rv(sideT, k);
        const perim = rat(4 * sideT, pow10(k));
        const cost = rat(4 * sideT * c, pow10(k));
        const sideTxt = rootTxt(n, 0, k);
        return {
          wording: 'Fencing a square plot',
          context: 'plot-fence',
          stem: `A square plot has an area of ${n} m^2. A fence costs KSh ${c} for each metre.`,
          parts: [
            {
              prompt: 'Find the length of one side of the plot in m, correct to 2 decimal places. (Leave out the units when you type.)',
              marks: 2,
              round: { places: k }, dp: k, exact: Number(displayOf(n, 0)),
              answer: side, check: rootRCheck(n, 0, k),
              why: {
                ...rootWhy(n, k),
                [S(1)]: 'Going from the area of a square back to its side is one root, so keep the whole area inside the bracket.',
              },
              distractors: take(side, [
                D(rootR(n, 0, k + 1), M(6), k + 1),
                D(rootR(n, 0, k - 1), M(7), k - 1),
                D(rat(n), M(2)),
              ]),
            },
            {
              prompt: 'Use the side of the plot correct to 2 decimal places. Find the distance right round the plot in m. (Leave out the units when you type.)',
              marks: 2,
              answer: perim, check: rat(gap(0, 4 * sideT), pow10(k)),
              why: {
                [S(1)]: 'A square has four equal sides, so the distance right round is 4 × side.',
                [S(2)]: `Use the side you wrote down, ${sideTxt} m, and not the whole display.`,
                [S(3)]: `4 × ${sideTxt} = ${dec(4 * sideT, k)} m.`,
              },
              distractors: take(perim, [
                D(side, M(9), k),
                D(rat(n), M(10)),
                D(rat(Math.round(4 * Math.sqrt(n) * pow10(k)), pow10(k)), M(12), k),
              ]),
            },
            {
              prompt: 'Use the side of the plot correct to 2 decimal places. Find the cost of the fence right round the plot, in KSh.',
              marks: 2,
              answer: cost, check: rat(perim.n * c, perim.d),
              why: {
                [S(1)]: 'Cost is the distance right round times the cost of each metre.',
                [S(2)]: `Use the ${dec(4 * sideT, k)} m from the last part, not the whole display.`,
                [S(3)]: `${dec(4 * sideT, k)} × ${c} = ${cost.n} KSh.`,
              },
              distractors: take(cost, [
                D(rat(sideT * c, pow10(k)), M(9)),
                D(rat(n * c), M(10)),
                D(rat(Math.round(4 * Math.sqrt(n) * c * pow10(k)), pow10(k)), M(12), k),
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-ladder`, band: 'exam', kind: 'word', wording: 'A ladder against a wall',
      sample: (rng) => { const L = rng.int(60, 150); const F = rng.int(15, 40); return { L, F }; },
      build({ L, F }) {
        const k = 2;
        const near = F - 5;                        // the foot pulled half a metre closer to the wall
        const num1 = L * L - F * F;                // both squares over 10², so √(num/100) is the height
        const num2 = L * L - near * near;
        const t1 = gridRoot(num1, 2, k);
        const t2 = gridRoot(num2, 2, k);
        const up1 = rv(t1, k);
        const up2 = rv(t2, k);
        const lTxt = dec(L, 1);
        const fTxt = dec(F, 1);
        return {
          wording: 'A ladder against a wall',
          context: 'ladder-wall',
          stem: `A ladder is ${lTxt} m long. Its foot stands ${fTxt} m out from the bottom of a wall.`,
          parts: [
            {
              prompt: 'Find how far up the wall the ladder reaches, in m, correct to 2 decimal places. (Leave out the units when you type.)',
              marks: 2,
              round: { places: k }, dp: k, exact: Number(displayOf(num1, 2)),
              answer: up1, check: rootRCheck(num1, 2, k),
              why: {
                [S(1)]: 'The ladder is the side of a square, and the two squares are subtracted: one root covers the difference.',
                [S(2)]: `Inside the bracket: ${lTxt}^2 − ${fTxt}^2 = ${dec(L * L, 2)} − ${dec(F * F, 2)} = ${dec(num1, 2)}.`,
                [S(3)]: `The display shows ${displayOf(num1, 2)}, so the ladder reaches ${rootTxt(num1, 2, k)} m up the wall.`,
              },
              distractors: take(up1, [
                D(rootR(num1, 2, k + 1), M(6), k + 1),
                D(rootR(num1, 2, k - 1), M(7), k - 1),
                D(rat(L - F, 10), M(4)),
                D(rat(num1, 100), M(2)),
              ]),
            },
            {
              prompt: 'The foot of the ladder is pulled 0.5 m closer to the wall. Find how far up the wall the ladder now reaches, in m, correct to 2 decimal places. (Leave out the units when you type.)',
              marks: 2,
              round: { places: k }, dp: k, exact: Number(displayOf(num2, 2)),
              answer: up2, check: rootRCheck(num2, 2, k),
              why: {
                [S(1)]: 'The ladder length has not changed, so start again with the new distance from the wall and one root over the difference.',
                [S(2)]: `${lTxt}^2 − ${dec(near, 1)}^2 = ${dec(L * L, 2)} − ${dec(near * near, 2)} = ${dec(num2, 2)}.`,
                [S(3)]: `The display shows ${displayOf(num2, 2)}, so the ladder now reaches ${rootTxt(num2, 2, k)} m up the wall.`,
              },
              distractors: take(up2, [
                D(rootR(num2, 2, k + 1), M(6), k + 1),
                D(rootR(num2, 2, k - 1), M(7), k - 1),
                D(rat(num2, 100), M(2)),
              ]),
            },
            {
              prompt: 'The foot of the ladder was pulled 0.5 m closer to the wall. Find the old and new heights correct to 2 decimal places. How much further up the wall does the ladder reach now? Give your answer in m.',
              marks: 2,
              dp: k,
              answer: rat(t2 - t1, pow10(k)), check: rat(gap(t1, t2), pow10(k)),
              why: {
                [S(1)]: 'Both heights were already rounded, so the difference is the new height take away the old one.',
                [S(2)]: `Use the two answers you wrote down: ${rootTxt(num2, 2, k)} m and ${rootTxt(num1, 2, k)} m.`,
                [S(3)]: `${rootTxt(num2, 2, k)} − ${rootTxt(num1, 2, k)} = ${dec(t2 - t1, k)} m.`,
              },
              distractors: take(rat(t2 - t1, pow10(k)), [
                D(rat(t1 + t2, pow10(k)), M(11)),
                D(rat(5, 10), M(15)),
                D(rat(Math.round((Math.sqrt(num2 / 100) - Math.sqrt(num1 / 100)) * pow10(k)), pow10(k)), M(12), k),
              ]),
            },
          ],
        };
      },
    },
  ],
};
export default node;
