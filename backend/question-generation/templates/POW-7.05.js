// POW-7.05: square root of a fraction or decimal perfect square.
// Hand-written from concept-brain/lessons/POW-7.05.md (13 variants: 4 easy, 5 standard, 4 exam).
// A decimal is { n, p } from lib/pow.js: the value n / 10^p, written dec(n, p). Every answer is a rat().
// Fraction questions keep the bottom root away from 2, 4, 5 and 10, so the answer stays a fraction the
// learner can type in one box; decimal questions halve the number of decimal places.
import { rat, formatRat } from '../lib/answers.js';
import { take } from '../lib/qkit.js';
import { dec, pow10, sqRoot } from '../lib/pow.js';

const N = 'POW-7.05';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

const D = (value, mistake) => ({ value, mistake });

// ---- a fraction whose top and bottom are square numbers: 16/49 ----
// m1 squared it, m2 rooted the top only, m3 rooted the bottom only, m4 turned the roots upside down,
// m10 handed back the area.
function fracWrong(a, b) {
  return {
    m1: D(rat(a ** 4, b ** 4), M(1)),
    m2: D(rat(a, b * b), M(2)),
    m3: D(rat(a * a, b), M(3)),
    m4: D(rat(b, a), M(4)),
    m10: D(rat(a * a, b * b), M(10)),
  };
}
function fracDist(a, b, keys) {
  const all = fracWrong(a, b);
  return take(rat(a, b), keys.map((k) => all[k]));
}
function fracWhy(a, b) {
  return {
    [S(1)]: `√ asks for the number that multiplies by itself to give ${a * a}/${b * b}.`,
    [S(2)]: `Root of the top: √${a * a} = ${a}. Root of the bottom: √${b * b} = ${b}.`,
    [S(3)]: `So √(${a * a}/${b * b}) = ${a}/${b}.`,
    [S(4)]: `Check: ${a}/${b} × ${a}/${b} = ${a * a}/${b * b}. ✓`,
  };
}

// ---- a decimal whose digits are square numbers: d^2 with p = 2k places has root d with k places ----
// 0.09 -> 0.3, 0.0025 -> 0.05, 0.0144 -> 0.12.
function decWrong(d, k) {
  const n = d * d;
  const p = 2 * k;
  return {
    m5: D(rat(d, pow10(p)), M(5)), // kept as many places as the question
    m6: D(rat(d), M(6)), // dropped the point
    m7: D(rat(d, pow10(p + 1)), M(7)), // one place too far left
    m8: D(rat(n, 2 * pow10(p)), M(8)), // halved the decimal
    m10: D(rat(n, pow10(p)), M(10)), // handed back the number under the root
  };
}
function decDist(d, k, keys) {
  const all = decWrong(d, k);
  return take(rat(d, pow10(k)), keys.map((key) => all[key]));
}
function decWhy(d, k) {
  const n = d * d;
  const p = 2 * k;
  const places = (c) => `${c} decimal place${c === 1 ? '' : 's'}`;
  return {
    [S(1)]: `√ asks for the number that multiplies by itself to give ${dec(n, p)}.`,
    [S(2)]: `Root of the digits: √${n} = ${d}.`,
    [S(3)]: `${dec(n, p)} has ${places(p)}, so the answer has ${places(k)}: ${dec(d, k)}.`,
    [S(4)]: `Check: ${dec(d, k)} × ${dec(d, k)} = ${dec(n, p)}. ✓`,
  };
}
const node = {
  nodeId: N,
  displayStyle: 'decimal',
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: { id: M(1), did: 'squared the top and bottom instead of rooting', step: S(1), reveals: ['POW-7.02'], feedback: 'A root goes the opposite way from squaring. Find what multiplies by itself to give the number.' },
    [M(2)]: { id: M(2), did: 'took the root of the top and left the bottom', step: S(2), reveals: ['POW-7.04'], feedback: 'The bottom is a square number too. Take its square root as well.' },
    [M(3)]: { id: M(3), did: 'left the top and took the root of the bottom', step: S(2), reveals: ['POW-7.04'], feedback: 'The top is a square number too. Take its square root as well.' },
    [M(4)]: { id: M(4), did: 'put the roots the wrong way up', step: S(3), reveals: ['POW-7.04'], feedback: 'The top of the answer comes from the top of the question.' },
    [M(5)]: { id: M(5), did: 'kept as many decimal places as the question', step: S(3), reveals: ['POW-7.03'], feedback: 'A square root has half as many decimal places as the number you are rooting.' },
    [M(6)]: { id: M(6), did: 'dropped the point and wrote the digits only', step: S(3), reveals: ['POW-7.03'], feedback: 'Keep the decimal point. Your answer times itself must give the number you are rooting.' },
    [M(7)]: { id: M(7), did: 'put the point one place too far left', step: S(3), reveals: ['POW-7.03'], feedback: 'The point is one place too far left. A square root has half as many decimal places.' },
    [M(8)]: { id: M(8), did: 'halved the decimal instead of taking its root', step: S(1), reveals: ['POW-7.03'], feedback: 'A square root is not half. Find what multiplies by itself to give the number.' },
    [M(9)]: { id: M(9), did: 'found the distance round the square instead of one side', step: S(1), reveals: [N], feedback: 'The root gives one side. The distance round is four of those sides.' },
    [M(10)]: { id: M(10), did: 'used the area where a length was asked for', step: S(1), reveals: [N], feedback: 'The area is the number under the root. The side is its root, so the side is smaller.' },
    [M(11)]: { id: M(11), did: 'costed one side instead of the whole edging', step: S(3), reveals: [N], feedback: 'Edging goes all the way round, so it uses four sides.' },
    [M(12)]: { id: M(12), did: 'stopped at the distance round and forgot the cost', step: S(3), reveals: [N], feedback: 'The distance round is in metres. Every metre costs money, so multiply by the cost.' },
    [M(13)]: { id: M(13), did: 'counted the tiles along one side only', step: S(4), reveals: [N], feedback: 'One row is only one side of the square. The whole square takes row × row tiles.' },
    [M(14)]: { id: M(14), did: 'multiplied the two numbers where the question needed a division', step: S(3), reveals: [N], feedback: 'To see how many fit, divide the big length by the small one.' },
    [M(15)]: { id: M(15), did: 'added the two lengths instead of subtracting them', step: S(4), reveals: [N], feedback: '"How much longer" is a difference: take the smaller length away from the bigger one.' },
    [M(16)]: { id: M(16), did: 'added the two sides instead of multiplying them', step: S(4), reveals: [N], feedback: 'A square of tiles has as many rows as tiles in one row, so multiply. Do not add.' },
    [M(17)]: { id: M(17), did: 'gave one side instead of the distance round', step: S(1), reveals: [N], feedback: 'That is one side. The distance round is all four sides.' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-frac-plain`, band: 'easy', kind: 'plain', wording: 'Find the root',
      sample: (rng) => {
        const [a, b] = rng.pick([[2, 3], [4, 9], [2, 7], [3, 7], [2, 9], [3, 11], [4, 5], [5, 7], [6, 7], [4, 11], [5, 6], [7, 9], [3, 8], [5, 8]]);
        return { a, b };
      },
      build({ a, b }) {
        return {
          wording: 'Find the root',
          parts: [{
            prompt: `Find √(${a * a}/${b * b}).`,
            answer: rat(a, b), check: rat(sqRoot(a * a), sqRoot(b * b)),
            why: fracWhy(a, b),
            distractors: fracDist(a, b, ['m1', 'm2', 'm4']),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-frac-word`, band: 'easy', kind: 'word', wording: 'Side of a square bed',
      sample: (rng) => {
        const [a, b] = rng.pick([[2, 3], [3, 7], [4, 9], [2, 7], [5, 9], [3, 11], [4, 5], [5, 7], [6, 7], [4, 11], [5, 6], [7, 9], [3, 8], [5, 8]]);
        return { a, b };
      },
      build({ a, b }) {
        return {
          wording: 'Side of a square bed',
          context: 'square-bed',
          parts: [{
            prompt: `A square vegetable bed has an area of ${a * a}/${b * b} m^2. Find the length of one side in m. (Leave out the units when you type.)`,
            answer: rat(a, b), check: rat(sqRoot(a * a), sqRoot(b * b)),
            why: {
              [S(1)]: `The side of a square multiplies by itself to give the area ${a * a}/${b * b}.`,
              [S(2)]: `Root of the top: √${a * a} = ${a}. Root of the bottom: √${b * b} = ${b}.`,
              [S(3)]: `One side is ${a}/${b} m, because √(${a * a}/${b * b}) = ${a}/${b}.`,
              [S(4)]: `Check: ${a}/${b} m × ${a}/${b} m = ${a * a}/${b * b} m^2. ✓`,
            },
            distractors: fracDist(a, b, ['m4', 'm2', 'm1']),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-dec-plain`, band: 'easy', kind: 'plain', wording: 'Evaluate the root',
      sample: (rng) => ({ d: rng.pick([2, 3, 4, 5, 6, 7, 8, 9]), k: 1 }),
      build({ d, k }) {
        return {
          wording: 'Evaluate the root',
          parts: [{
            prompt: `Evaluate √${dec(d * d, 2 * k)}.`,
            answer: rat(d, pow10(k)), check: rat(sqRoot(d * d), pow10(k)),
            why: decWhy(d, k),
            distractors: decDist(d, k, ['m5', 'm8', 'm6']),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-dec-write`, band: 'easy', kind: 'plain', wording: 'Write as a decimal',
      sample: (rng) => ({ d: rng.pick([2, 4, 5, 6, 8, 9]), k: 1 }),
      build({ d, k }) {
        return {
          wording: 'Write as a decimal',
          parts: [{
            prompt: `Write √${dec(d * d, 2 * k)} as a decimal.`,
            answer: rat(d, pow10(k)), check: rat(sqRoot(d * d), pow10(k)),
            why: decWhy(d, k),
            distractors: decDist(d, k, ['m5', 'm7', 'm6']),
          }],
        };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-frac-bigger`, band: 'standard', kind: 'plain', wording: 'Root of a fraction',
      sample: (rng) => {
        const [a, b] = rng.pick([[5, 6], [4, 7], [7, 9], [5, 7], [8, 9], [6, 7], [5, 12], [7, 12], [9, 11], [10, 11]]);
        return { a, b };
      },
      build({ a, b }) {
        return {
          wording: 'Root of a fraction',
          parts: [{
            prompt: `Find √(${a * a}/${b * b}).`,
            answer: rat(a, b), check: rat(sqRoot(a * a), sqRoot(b * b)),
            why: {
              [S(1)]: `√ undoes squaring, so I need the number whose square is ${a * a}/${b * b}.`,
              [S(2)]: `Root of the top: √${a * a} = ${a}. Root of the bottom: √${b * b} = ${b}.`,
              [S(3)]: `The roots stay top over bottom: √(${a * a}/${b * b}) = ${a}/${b}.`,
              [S(4)]: `Check: ${a}/${b} × ${a}/${b} = ${a * a}/${b * b}. ✓`,
            },
            distractors: fracDist(a, b, ['m3', 'm4', 'm1']),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-dec-places`, band: 'standard', kind: 'plain', wording: 'Without a calculator',
      sample: (rng) => {
        const [d, k] = rng.pick([[5, 2], [3, 2], [7, 2], [11, 2], [12, 2], [13, 1], [15, 1], [16, 1], [14, 1], [12, 1]]);
        return { d, k };
      },
      build({ d, k }) {
        return {
          wording: 'Without a calculator',
          parts: [{
            prompt: `Without a calculator, find √${dec(d * d, 2 * k)}.`,
            answer: rat(d, pow10(k)), check: rat(sqRoot(d * d), pow10(k)),
            why: decWhy(d, k),
            distractors: decDist(d, k, ['m5', 'm7', 'm8']),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-frac-to-dec`, band: 'standard', kind: 'plain', wording: 'Fraction under the root',
      sample: (rng) => ({ c: rng.pick([3, 4, 6, 7, 8, 9, 11, 12]) }),
      build({ c }) {
        const ans = rat(c, 10);
        return {
          wording: 'Fraction under the root',
          parts: [{
            prompt: `Write √(${c * c}/100) as a decimal.`,
            answer: ans, check: rat(sqRoot(c * c), sqRoot(100)),
            why: {
              [S(1)]: `√ undoes squaring, and ${c * c}/100 is below 1, so its root is below 1 as well.`,
              [S(2)]: `Root of the top: √${c * c} = ${c}. Root of the bottom: √100 = 10.`,
              [S(3)]: `√(${c * c}/100) = ${c}/10, which is ${dec(c, 1)} as a decimal.`,
              [S(4)]: `Check: ${dec(c, 1)} × ${dec(c, 1)} = ${dec(c * c, 2)} = ${c * c}/100. ✓`,
            },
            distractors: take(ans, [
              D(rat(c, 100), M(5)),
              D(rat(c), M(6)),
              D(rat(c * c, 10000), M(1)),
              D(rat(c, 1000), M(7)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-tile-side`, band: 'standard', kind: 'word', wording: 'Side of a square tile',
      sample: (rng) => ({ d: rng.pick([4, 5, 6, 7, 8, 9]), k: 1 }),
      build({ d, k }) {
        const ans = rat(d, pow10(k));
        return {
          wording: 'Side of a square tile',
          context: 'square-tile',
          parts: [{
            prompt: `A square floor tile has an area of ${dec(d * d, 2 * k)} m^2. Find the length of one side in m. (Leave out the units when you type.)`,
            answer: ans, check: rat(sqRoot(d * d), pow10(k)),
            why: {
              [S(1)]: `The side multiplies by itself to give the area ${dec(d * d, 2 * k)} m^2.`,
              [S(2)]: `Root of the digits: √${d * d} = ${d}.`,
              [S(3)]: `${dec(d * d, 2 * k)} has ${2 * k} decimal places, so the side has ${k}: ${dec(d, k)} m.`,
              [S(4)]: `Check: ${dec(d, k)} m × ${dec(d, k)} m = ${dec(d * d, 2 * k)} m^2. ✓`,
            },
            distractors: take(ans, [
              D(rat(4 * d, pow10(k)), M(9)),
              decWrong(d, k).m10,
              decWrong(d, k).m5,
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-two-parts`, band: 'standard', kind: 'word', wording: 'Mat: side then edge',
      sample: (rng) => ({ d: rng.pick([3, 4, 6, 7, 8, 9, 11, 12]), k: 1 }),
      build({ d, k }) {
        const side = rat(d, pow10(k));
        const round = rat(4 * d, pow10(k));
        const area = rat(d * d, pow10(2 * k));
        return {
          wording: 'Mat: side then edge',
          context: 'square-mat',
          stem: `A square mat has an area of ${dec(d * d, 2 * k)} m^2.`,
          parts: [
            {
              label: '(a)',
              prompt: 'Find the length of one side in m. (Leave out the units when you type.)',
              answer: side, check: rat(sqRoot(d * d), pow10(k)),
              why: {
                [S(1)]: `The side multiplies by itself to give ${dec(d * d, 2 * k)}.`,
                [S(2)]: `Root of the digits: √${d * d} = ${d}.`,
                [S(3)]: `${dec(d * d, 2 * k)} has ${2 * k} decimal places, so the side has ${k}: ${dec(d, k)} m.`,
                [S(4)]: `Check: ${dec(d, k)} × ${dec(d, k)} = ${dec(d * d, 2 * k)}. ✓`,
              },
              distractors: take(side, [
                D(area, M(10)),
                decWrong(d, k).m5,
                decWrong(d, k).m7,
              ]),
            },
            {
              label: '(b)',
              prompt: 'Use your answer to (a) to find the distance round the mat in m. (Leave out the units when you type.)',
              answer: round, check: rat(4 * sqRoot(d * d), pow10(k)),
              why: {
                [S(1)]: `The distance round a square is four equal sides.`,
                [S(2)]: `One side is ${dec(d, k)} m, so the distance round is 4 × ${dec(d, k)}.`,
                [S(3)]: `4 × ${dec(d, k)} = ${dec(4 * d, k)} m.`,
                [S(4)]: `Check: ${dec(4 * d, k)} ÷ 4 = ${dec(d, k)} m, the side. ✓`,
              },
              distractors: take(round, [
                D(side, M(17)),
                D(area, M(10)),
              ]),
            },
          ],
        };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-carpet`, band: 'exam', kind: 'word', wording: 'Carpet: side and edging cost',
      sample: (rng) => ({ d: rng.pick([12, 13, 14, 15, 16, 17, 18, 19]), c: rng.pick([150, 200, 250, 300]) }),
      build({ d, c }) {
        const side = rat(d, 10);
        const round = rat(4 * d, 10);
        const cost = rat(4 * d * c, 10);
        const area = rat(d * d, 100);
        return {
          wording: 'Carpet: side and edging cost',
          context: 'carpet-cost',
          stem: `A square carpet has an area of ${dec(d * d, 2)} m^2. Edging costs KSh ${c} for each metre.`,
          parts: [
            {
              label: '(a)', marks: 2,
              prompt: 'Find the length of one side of the carpet in m. (Leave out the units when you type.)',
              answer: side, check: rat(sqRoot(d * d), 10),
              why: {
                [S(1)]: `The side multiplies by itself to give the area ${dec(d * d, 2)}.`,
                [S(2)]: `Root of the digits: √${d * d} = ${d}.`,
                [S(3)]: `${dec(d * d, 2)} has 2 decimal places, so the side has 1: ${dec(d, 1)} m.`,
                [S(4)]: `Check: ${dec(d, 1)} × ${dec(d, 1)} = ${dec(d * d, 2)}. ✓`,
              },
              distractors: take(side, [D(area, M(10)), decWrong(d, 1).m5, decWrong(d, 1).m7]),
            },
            {
              label: '(b)', marks: 1,
              prompt: 'Find the distance once round the carpet in m. (Leave out the units when you type.)',
              answer: round, check: rat(4 * sqRoot(d * d), 10),
              why: {
                [S(1)]: `The distance round a square is four equal sides.`,
                [S(2)]: `One side is ${dec(d, 1)} m, so the distance round is 4 × ${dec(d, 1)}.`,
                [S(3)]: `4 × ${dec(d, 1)} = ${dec(4 * d, 1)} m.`,
                [S(4)]: `Check: ${dec(4 * d, 1)} ÷ 4 = ${dec(d, 1)} m, the side. ✓`,
              },
              distractors: take(round, [D(side, M(17)), D(area, M(10))]),
            },
            {
              label: '(c)', marks: 1,
              prompt: 'Find the cost of edging right round the carpet, in KSh.',
              answer: cost, check: rat(4 * sqRoot(d * d) * c, 10),
              why: {
                [S(1)]: `The edging goes all the way round, so it needs the distance round.`,
                [S(2)]: `The distance round is ${dec(4 * d, 1)} m.`,
                [S(3)]: `${dec(4 * d, 1)} m at KSh ${c} a metre: ${dec(4 * d, 1)} × ${c} = ${formatRat(cost)}.`,
                [S(4)]: `Check: ${formatRat(cost)} ÷ ${c} = ${dec(4 * d, 1)} m, the distance round. ✓`,
              },
              distractors: take(cost, [D(rat(d * c, 10), M(11)), D(round, M(12)), D(rat(d * d * c, 100), M(10))]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-tiles-bed`, band: 'exam', kind: 'word', wording: 'Tiles on a square bed',
      sample: (rng) => {
        const [a, m] = rng.pick([[2, 6], [2, 8], [3, 5], [3, 6], [4, 4], [4, 5], [2, 5], [3, 4], [5, 3], [2, 10]]);
        return { a, m };
      },
      build({ a, m }) {
        const A = a * m;
        const bedSide = rat(A, 10);
        const tileSide = rat(a, 10);
        const along = rat(m);
        const cover = rat(m * m);
        const bedArea = rat(A * A, 100);
        const tileArea = rat(a * a, 100);
        return {
          wording: 'Tiles on a square bed',
          context: 'tiles-bed',
          stem: `A square vegetable bed has an area of ${dec(A * A, 2)} m^2. It is covered, with no gaps, by square tiles of area ${dec(a * a, 2)} m^2.`,
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: 'Find the length of one side of the bed in m. (Leave out the units when you type.)',
              answer: bedSide, check: rat(sqRoot(A * A), 10),
              why: {
                [S(1)]: `The side of the bed multiplies by itself to give ${dec(A * A, 2)}.`,
                [S(2)]: `Root of the digits: √${A * A} = ${A}.`,
                [S(3)]: `${dec(A * A, 2)} has 2 decimal places, so the side has 1: ${dec(A, 1)} m.`,
                [S(4)]: `Check: ${dec(A, 1)} × ${dec(A, 1)} = ${dec(A * A, 2)}. ✓`,
              },
              distractors: take(bedSide, [D(bedArea, M(10)), decWrong(A, 1).m5, decWrong(A, 1).m7]),
            },
            {
              label: '(b)', marks: 1,
              prompt: 'Find the length of one side of a tile in m. (Leave out the units when you type.)',
              answer: tileSide, check: rat(sqRoot(a * a), 10),
              why: {
                [S(1)]: `The side of a tile multiplies by itself to give ${dec(a * a, 2)}.`,
                [S(2)]: `Root of the digits: √${a * a} = ${a}.`,
                [S(3)]: `${dec(a * a, 2)} has 2 decimal places, so the side has 1: ${dec(a, 1)} m.`,
                [S(4)]: `Check: ${dec(a, 1)} × ${dec(a, 1)} = ${dec(a * a, 2)}. ✓`,
              },
              distractors: take(tileSide, [D(tileArea, M(10)), decWrong(a, 1).m5, decWrong(a, 1).m7]),
            },
            {
              label: '(c)', marks: 1,
              prompt: 'How many tiles fit along one side of the bed?',
              answer: along, check: rat(m),
              why: {
                [S(1)]: `The tiles are square, so they line up along the side.`,
                [S(2)]: `I divide one side of the bed by one side of a tile: ${dec(A, 1)} ÷ ${dec(a, 1)}.`,
                [S(3)]: `${dec(A, 1)} ÷ ${dec(a, 1)} = ${m} tiles.`,
                [S(4)]: `Check: ${m} tiles × ${dec(a, 1)} m = ${dec(A, 1)} m, the whole side. ✓`,
              },
              distractors: take(along, [D(cover, M(13)), D(rat(A * a, 100), M(14))]),
            },
            {
              label: '(d)', marks: 2,
              prompt: 'How many tiles cover the bed?',
              answer: cover, check: rat(m * m),
              why: {
                [S(1)]: `One row of tiles along a side holds ${m} tiles.`,
                [S(2)]: `The bed is a square, so it has ${m} rows of ${m} tiles.`,
                [S(3)]: `${m} rows of ${m} is ${m} × ${m} = ${m * m} tiles.`,
                [S(4)]: `Check: ${m * m} tiles of ${dec(a * a, 2)} m^2 each cover ${m * m} × ${dec(a * a, 2)} = ${dec(A * A, 2)} m^2. ✓`,
              },
              distractors: take(cover, [D(along, M(13)), D(rat(A * A * a * a, 10000), M(14))]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-two-mats`, band: 'exam', kind: 'word', wording: 'Two square mats',
      sample: (rng) => ({ a1: rng.pick([6, 7, 8, 9]), a2: rng.pick([11, 12, 13, 14]) }),
      build({ a1, a2 }) {
        const s1 = rat(a1, 10);
        const s2 = rat(a2, 10);
        const diff = rat(a2 - a1, 10);
        return {
          wording: 'Two square mats',
          context: 'two-mats',
          stem: `Two square mats: the first has an area of ${dec(a1 * a1, 2)} m^2 and the second has an area of ${dec(a2 * a2, 2)} m^2.`,
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: 'Find the length of one side of the first mat in m. (Leave out the units when you type.)',
              answer: s1, check: rat(sqRoot(a1 * a1), 10),
              why: {
                [S(1)]: `The side multiplies by itself to give ${dec(a1 * a1, 2)}.`,
                [S(2)]: `Root of the digits: √${a1 * a1} = ${a1}.`,
                [S(3)]: `${dec(a1 * a1, 2)} has 2 decimal places, so the side has 1: ${dec(a1, 1)} m.`,
                [S(4)]: `Check: ${dec(a1, 1)} × ${dec(a1, 1)} = ${dec(a1 * a1, 2)}. ✓`,
              },
              distractors: take(s1, [D(rat(a1 * a1, 100), M(10)), decWrong(a1, 1).m5]),
            },
            {
              label: '(b)', marks: 1,
              prompt: 'Find the length of one side of the second mat in m. (Leave out the units when you type.)',
              answer: s2, check: rat(sqRoot(a2 * a2), 10),
              why: {
                [S(1)]: `The side multiplies by itself to give ${dec(a2 * a2, 2)}.`,
                [S(2)]: `Root of the digits: √${a2 * a2} = ${a2}.`,
                [S(3)]: `${dec(a2 * a2, 2)} has 2 decimal places, so the side has 1: ${dec(a2, 1)} m.`,
                [S(4)]: `Check: ${dec(a2, 1)} × ${dec(a2, 1)} = ${dec(a2 * a2, 2)}. ✓`,
              },
              distractors: take(s2, [D(rat(a2 * a2, 100), M(10)), decWrong(a2, 1).m7]),
            },
            {
              label: '(c)', marks: 2,
              prompt: 'How much longer is a side of the second mat than a side of the first? Give your answer in m. (Leave out the units when you type.)',
              answer: diff, check: rat(sqRoot(a2 * a2) - sqRoot(a1 * a1), 10),
              why: {
                [S(1)]: `The two sides are ${dec(a1, 1)} m and ${dec(a2, 1)} m.`,
                [S(2)]: `"How much longer" asks for the difference of the two sides.`,
                [S(3)]: `${dec(a2, 1)} − ${dec(a1, 1)} = ${dec(a2 - a1, 1)} m.`,
                [S(4)]: `Check: ${dec(a2 - a1, 1)} + ${dec(a1, 1)} = ${dec(a2, 1)} m, the longer side. ✓`,
              },
              distractors: take(diff, [
                D(rat(a1 + a2, 10), M(15)),
                D(rat(a2 * a2 - a1 * a1, 100), M(10)),
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-frac-bed`, band: 'exam', kind: 'word', wording: 'Fraction bed and tiles',
      sample: (rng) => {
        const [a, b] = rng.pick([[4, 7], [5, 6], [3, 7], [8, 9], [5, 12], [7, 9]]);
        return { a, b };
      },
      build({ a, b }) {
        const bedSide = rat(a, b);
        const tileSide = rat(1, b);
        const along = rat(a);
        const cover = rat(a * a);
        return {
          wording: 'Fraction bed and tiles',
          context: 'frac-bed',
          stem: `A square vegetable bed has an area of ${a * a}/${b * b} m^2. It is covered, with no gaps, by square tiles of area 1/${b * b} m^2.`,
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: 'Find the length of one side of the bed in m. (Leave out the units when you type.)',
              answer: bedSide, check: rat(sqRoot(a * a), sqRoot(b * b)),
              why: fracWhy(a, b),
              distractors: fracDist(a, b, ['m4', 'm3', 'm1']),
            },
            {
              label: '(b)', marks: 1,
              prompt: 'Find the length of one side of a tile in m. (Leave out the units when you type.)',
              answer: tileSide, check: rat(sqRoot(1), sqRoot(b * b)),
              why: {
                [S(1)]: `The side of a tile multiplies by itself to give 1/${b * b}.`,
                [S(2)]: `Root of the top: √1 = 1. Root of the bottom: √${b * b} = ${b}.`,
                [S(3)]: `One side of a tile is 1/${b} m.`,
                [S(4)]: `Check: 1/${b} × 1/${b} = 1/${b * b}. ✓`,
              },
              distractors: take(tileSide, [D(rat(b), M(4)), D(rat(1, b * b), M(10))]),
            },
            {
              label: '(c)', marks: 1,
              prompt: 'How many tiles fit along one side of the bed?',
              answer: along, check: rat((a * b) / b),
              why: {
                [S(1)]: `The tiles are square, so they line up along the side of the bed.`,
                [S(2)]: `One side of the bed is ${a}/${b} m and one side of a tile is 1/${b} m.`,
                [S(3)]: `${a}/${b} ÷ 1/${b} = ${a} tiles, because ${a}/${b} × ${b} = ${a}.`,
                [S(4)]: `Check: ${a} tiles of 1/${b} m each give ${a}/${b} m, the whole side. ✓`,
              },
              distractors: take(along, [D(cover, M(13)), D(rat(a, b * b), M(14))]),
            },
            {
              label: '(d)', marks: 2,
              prompt: 'How many tiles cover the bed?',
              answer: cover, check: rat((a * a * b * b) / (b * b)),
              why: {
                [S(1)]: `One row of tiles along a side holds ${a} tiles.`,
                [S(2)]: `The bed is a square, so it has ${a} rows of ${a} tiles.`,
                [S(3)]: `${a} rows of ${a} is ${a} × ${a} = ${a * a} tiles.`,
                [S(4)]: `Check: ${a * a} tiles of 1/${b * b} m^2 each cover ${a * a}/${b * b} m^2, the whole bed. ✓`,
              },
              distractors: take(cover, [D(along, M(13)), D(rat(2 * a), M(16))]),
            },
          ],
        };
      },
    },
  ],
};

export default node;

