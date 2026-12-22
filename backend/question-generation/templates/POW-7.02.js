// POW-7.02 Square a fraction.
// An operand is { w, n, d } (whole part, top, bottom) as in lib/qkit.js; the answer is a rat().
// answer = top² over bottom²; check = the same square with each copy multiplied out digit by digit.
// Hand-written (no `pending` flag), so concept-brain/lessons/build-modules.js leaves it alone.
import { rat } from '../lib/answers.js';
import { top, show, pair, mixedTxt, take, proper, unit, gcd, R } from '../lib/qkit.js';
import { times } from '../lib/pow.js';

const N = 'POW-7.02';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

// Square a fraction: tops multiplied, bottoms multiplied.
const sqFrac = (o) => rat(top(o) ** 2, o.d ** 2);
const sqTop = (o) => top(o) ** 2;

// Number-filled why lines for the four steps of this node, for one operand.
function sqWhy(o) {
  const t = top(o), d = o.d, tn = t * t, bt = d * d;
  const ans = rat(tn, bt);
  const g = gcd(tn, bt);
  return {
    [S(1)]: o.w
      ? `You turned ${show(o)} into ${t}/${d} before squaring.`
      : `${show(o)} is already one fraction: ${t} on top and ${d} on the bottom.`,
    [S(2)]: `You squared the top: ${t} × ${t} = ${tn}.`,
    [S(3)]: `You squared the bottom too: ${d} × ${d} = ${bt}, so the answer is ${tn}/${bt}.`,
    [S(4)]: g > 1
      ? `You divided top and bottom by ${g}: ${tn}/${bt} = ${pair(ans)}.`
      : `The top ${tn} and the bottom ${bt} share no factor, so ${pair(ans)} is already simplest.`,
  };
}

// The wrong answers this node names, built from the question's own fraction.
// m1 squared only the top, m2 squared only the bottom, m3 doubled the bottom, m4 multiplied both by
// the bottom, m6 squared only the whole part of a mixed number, m7 doubled the number instead.
function wrongSquares(o) {
  const t = top(o), d = o.d;
  const out = [
    { value: rat(t * t, d), mistake: M(1) },
    { value: rat(t, d * d), mistake: M(2) },
    { value: rat(t * t, 2 * d), mistake: M(3) },
    { value: rat(t * d, d * d), mistake: M(4) },
  ];
  if (o.w) out.push({ value: rat(o.w * o.w * d + o.n, d), mistake: M(6) });
  out.push({ value: rat(2 * t, d), mistake: M(7) });
  return out;
}
const sqDist = (o) => take(sqFrac(o), wrongSquares(o));
// The perimeter of the square instead of its area: the slip a word question invites.
const perimeter = (o) => ({ value: rat(4 * top(o), o.d), mistake: M(5) });
// Word questions: the perimeter slip comes first, then the "squared one half only" answers.
const wordDist = (o) => take(sqFrac(o), [
  perimeter(o),
  { value: rat(top(o) ** 2, o.d), mistake: M(1) },
  { value: rat(top(o) ** 2, 2 * o.d), mistake: M(3) },
  { value: rat(top(o), o.d ** 2), mistake: M(2) },
]);
// A square bed with a sensible side (2/3 m and up), so the story does not describe a 10 cm bed.
function bed(rng) {
  const d = rng.pick([3, 4, 5, 6, 8]);
  const ns = [];
  for (let n = 2; n < d; n += 1) if (gcd(n, d) === 1) ns.push(n);
  return { w: 0, n: rng.pick(ns), d };
}

const node = {
  nodeId: N,
  displayStyle: 'mixed',
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: { id: M(1), did: 'squared the top and left the bottom as it was', step: S(3), reveals: ['FRAC-7.05'], feedback: 'Square the bottom too, not only the top.' },
    [M(2)]: { id: M(2), did: 'left the top and squared only the bottom', step: S(2), reveals: ['POW-7.01'], feedback: 'Two copies are multiplied, so the top has a copy of itself too: top × top.' },
    [M(3)]: { id: M(3), did: 'squared the top but doubled the bottom', step: S(3), reveals: ['POW-7.01'], feedback: 'Squaring the bottom means the bottom times itself, not the bottom times two.' },
    [M(4)]: { id: M(4), did: 'multiplied the top and the bottom by the bottom, which leaves the value alone', step: S(2), reveals: ['FRAC-7.05'], feedback: 'Multiply the fraction by itself: top times top, and bottom times bottom.' },
    [M(5)]: { id: M(5), did: 'found the perimeter of the square instead of its area', step: S(1), reveals: [N], feedback: 'Area multiplies two sides of the square. Adding the four sides gives the distance round it.' },
    [M(6)]: { id: M(6), did: 'did not turn the whole mixed number into one fraction correctly', step: S(1), reveals: [N], feedback: 'Use the whole mixed number as one fraction: multiply the whole number by the bottom, then add the top.' },
    [M(7)]: { id: M(7), did: 'doubled the number instead of squaring it', step: S(1), reveals: [N], feedback: 'Squaring means the number times itself. It is not the number added to itself.' },
    [M(8)]: { id: M(8), did: 'added the number of pieces instead of multiplying by it', step: S(3), reveals: [N], feedback: 'Every piece has the same area, so multiply one area by the number of pieces.' },
    [M(9)]: { id: M(9), did: 'added the tops and added the bottoms', step: S(3), reveals: [N], feedback: 'These fractions have different bottoms. Find a common bottom before adding.' },
    [M(10)]: { id: M(10), did: 'added the two sides and squared the total', step: S(2), reveals: [N], feedback: 'Each area is squared on its own. Add the two areas after squaring.' },
    [M(11)]: { id: M(11), did: 'subtracted instead of adding the two areas', step: S(3), reveals: [N], feedback: 'The total means both pieces together, so add the two areas.' },
    [M(12)]: { id: M(12), did: 'left the area as it was when the sides changed', step: S(3), reveals: [N], feedback: 'A longer side means a bigger square, so the area has to change too.' },
    [M(13)]: { id: M(13), did: 'doubled the area when every side doubled', step: S(3), reveals: [N], feedback: 'Both the length and the width double, so the area is four times as big, not two times.' },
    [M(14)]: { id: M(14), did: 'worked out the cost of one piece instead of all of them', step: S(3), reveals: [N], feedback: 'The cost is for every square metre in the job, so use the total area, not one piece.' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-unit-square`, band: 'easy', kind: 'plain', wording: 'Work out',
      sample: (rng) => ({ o: unit(rng.pick([2, 3, 4, 5, 6, 7, 8, 9])) }),
      build({ o }) {
        return {
          wording: 'Work out',
          parts: [{
            prompt: `Work out (${show(o)})^2.`,
            answer: sqFrac(o), check: rat(times(top(o), 2), times(o.d, 2)),
            why: sqWhy(o),
            distractors: sqDist(o),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-find-square`, band: 'easy', kind: 'plain', wording: 'Find the square',
      sample: (rng) => ({ o: proper(rng, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) }),
      build({ o }) {
        return {
          wording: 'Find the square',
          parts: [{
            prompt: `Find the square of ${show(o)}.`,
            answer: sqFrac(o), check: rat(times(top(o), 2), times(o.d, 2)),
            why: sqWhy(o),
            distractors: sqDist(o),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-sheet-area`, band: 'easy', kind: 'word', wording: 'Find the area',
      sample: (rng) => ({ o: unit(rng.pick([3, 4, 5, 6, 7, 8])) }),
      build({ o }) {
        return {
          wording: 'Find the area',
          context: 'paper-sheet',
          parts: [{
            prompt: `A square sheet of paper has sides of ${show(o)} m. Find its area in m^2. (Leave out the units when you type.)`,
            answer: sqFrac(o), check: rat(times(top(o), 2), times(o.d, 2)),
            why: sqWhy(o),
            distractors: wordDist(o),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-repeat-to-power`, band: 'easy', kind: 'plain', wording: 'Write as a square',
      sample: (rng) => ({ o: unit(rng.pick([3, 4, 5, 6, 7, 8, 9, 10])) }),
      build({ o }) {
        return {
          wording: 'Write as a square',
          parts: [{
            prompt: `Write ${show(o)} × ${show(o)} as a square, then work it out.`,
            answer: sqFrac(o), check: rat(times(top(o), 2), times(o.d, 2)),
            why: sqWhy(o),
            distractors: sqDist(o),
          }],
        };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-proper`, band: 'standard', kind: 'plain', wording: 'Work out',
      sample: (rng) => ({ o: proper(rng, [3, 4, 5, 6, 7, 8, 9, 10]) }),
      build({ o }) {
        return {
          wording: 'Work out',
          parts: [{
            prompt: `Work out (${show(o)})^2.`,
            answer: sqFrac(o), check: rat(times(top(o), 2), times(o.d, 2)),
            why: sqWhy(o),
            distractors: sqDist(o),
          }],
        };
      },
    },
    {
      // Five sixths written as ten twelfths: the square must be simplified at the end.
      id: `${N}/t-std-simplify`, band: 'standard', kind: 'plain', wording: 'Square and simplify',
      sample: (rng) => { const [n, d] = rng.pick([[2, 4], [3, 6], [4, 6], [6, 8], [6, 9], [8, 10], [9, 12], [10, 12], [6, 10], [8, 12], [12, 16], [9, 15], [10, 15], [14, 16], [12, 18]]); return { n, d }; },
      build({ n, d }) {
        const o = { w: 0, n, d };
        const g = gcd(n, d);
        return {
          wording: 'Square and simplify',
          parts: [{
            prompt: `Work out (${show(o)})^2. Write your answer in simplest form.`,
            answer: sqFrac(o), check: rat((n / g) ** 2, (d / g) ** 2), // cancel first, then square
            why: sqWhy(o),
            distractors: sqDist(o),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-mixed`, band: 'standard', kind: 'plain', wording: 'Work out',
      sample: (rng) => ({ o: { ...proper(rng, [2, 3, 4, 5]), w: rng.pick([1, 2]) } }),
      build({ o }) {
        return {
          wording: 'Work out',
          parts: [{
            prompt: `Work out (${show(o)})^2.`,
            answer: sqFrac(o), check: rat(times(top(o), 2), times(o.d, 2)),
            why: sqWhy(o),
            distractors: sqDist(o),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-veg-area`, band: 'standard', kind: 'word', wording: 'Find the area',
      sample: (rng) => ({ o: bed(rng) }),
      build({ o }) {
        return {
          wording: 'Find the area',
          context: 'vegetable-bed',
          parts: [{
            prompt: `A square vegetable bed has sides of ${show(o)} m. Find its area in m^2. (Leave out the units when you type.)`,
            answer: sqFrac(o), check: rat(times(top(o), 2), times(o.d, 2)),
            why: sqWhy(o),
            distractors: wordDist(o),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-mixed-answer`, band: 'standard', kind: 'plain', wording: 'Give a mixed number',
      sample: (rng) => ({ o: { ...proper(rng, [2, 3, 4, 5]), w: rng.pick([1, 2, 3]) } }),
      build({ o }) {
        return {
          wording: 'Give a mixed number',
          parts: [{
            prompt: `Express (${show(o)})^2 as a mixed number.`,
            answer: sqFrac(o), check: rat(times(top(o), 2), times(o.d, 2)),
            why: { ...sqWhy(o), [S(4)]: `${sqWhy(o)[S(4)]} As a mixed number it is ${mixedTxt(sqFrac(o))}.` },
            distractors: sqDist(o),
          }],
        };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-cloths`, band: 'exam', kind: 'word', wording: 'Area of many cloths',
      // k = d^2 / gcd(n^2, d^2) cloths, so the total area is a whole number of square metres.
      sample: (rng) => {
        const d = rng.pick([3, 4, 5]);
        let n = rng.int(1, d - 1);
        while (gcd(n, d) !== 1) n = rng.int(1, d - 1);
        const g = gcd(n * n, d * d);
        return { o: { w: 0, n, d }, k: (d * d) / g };
      },
      build({ o, k }) {
        const A = sqFrac(o);
        const total = rat(k * A.n, A.d);
        const t = top(o), d = o.d;
        return {
          wording: 'Area of many cloths',
          context: 'cloth-stack',
          stem: `${k} identical square cloths, each with sides of ${show(o)} m.`,
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: `Work out (${show(o)})^2.`,
              answer: A, check: rat(times(t, 2), times(d, 2)),
              why: sqWhy(o),
              distractors: wordDist(o),
            },
            {
              label: '(b)', marks: 2,
              prompt: `Use your answer to (a) to find the total area of the ${k} cloths in m^2. (Leave out the units when you type.)`,
              answer: total, check: rat(k * t * t, d * d),
              why: { [S(3)]: `Each cloth is ${mixedTxt(A)} m^2, and there are ${k} of them: ${k} × ${mixedTxt(A)} = ${mixedTxt(total)}.` },
              distractors: take(total, [
                { value: rat(k * t * t, d), mistake: M(1) },
                { value: rat(A.n + k * A.d, A.d), mistake: M(8) },
                { value: rat(k * t * t, 2 * d), mistake: M(3) },
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-two-tiles`, band: 'exam', kind: 'word', wording: 'Two tiles and their total',
      sample: (rng) => { const a = rng.pick([3, 4, 5, 6]); let b = rng.pick([3, 4, 5, 6]); while (b === a) b = rng.pick([3, 4, 5, 6]); return { a, b }; },
      build({ a, b }) {
        const A1 = rat(1, a * a), A2 = rat(1, b * b);
        const sum = R.add(A1, A2);
        return {
          wording: 'Two tiles and their total',
          context: 'two-tiles',
          stem: `Two square tiles: one has sides of 1/${a} m and the other has sides of 1/${b} m.`,
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: `Find the area of the first tile in m^2. (Leave out the units when you type.)`,
              answer: A1, check: rat(times(1, 2), times(a, 2)),
              why: sqWhy({ w: 0, n: 1, d: a }),
              distractors: take(A1, [
                { value: rat(1, a), mistake: M(4) },
                { value: rat(2, a), mistake: M(7) },
                { value: rat(1, 2 * a), mistake: M(3) },
              ]),
            },
            {
              label: '(b)', marks: 1,
              prompt: `Find the area of the second tile in m^2. (Leave out the units when you type.)`,
              answer: A2, check: rat(times(1, 2), times(b, 2)),
              why: sqWhy({ w: 0, n: 1, d: b }),
              distractors: take(A2, [
                { value: rat(1, b), mistake: M(4) },
                { value: rat(2, b), mistake: M(7) },
                { value: rat(1, 2 * b), mistake: M(3) },
              ]),
            },
            {
              label: '(c)', marks: 1,
              prompt: 'Find the total area of the two tiles in m^2. (Leave out the units when you type.)',
              answer: sum, check: rat(a * a + b * b, a * a * b * b),
              why: { [S(3)]: `${mixedTxt(A1)} + ${mixedTxt(A2)} = ${mixedTxt(sum)}.` },
              distractors: take(sum, [
                { value: rat(2, a * a + b * b), mistake: M(9) },
                { value: rat(Math.abs(b * b - a * a), a * a * b * b), mistake: M(11) },
                { value: rat((a + b) ** 2, a * a * b * b), mistake: M(10) },
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-rug-mixed`, band: 'exam', kind: 'word', wording: 'Mixed number sides, area and half',
      sample: (rng) => ({ o: { ...proper(rng, [2, 3, 4]), w: rng.pick([1, 2]) } }),
      build({ o }) {
        const A = sqFrac(o);
        const t = top(o), d = o.d;
        const twice = rat(4 * t * t, d * d);
        return {
          wording: 'Mixed number sides, area and twice the sides',
          context: 'rug-doubled',
          stem: `A square rug has sides of ${show(o)} m.`,
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: `Write ${show(o)} as an improper fraction.`,
              answer: rat(t, d), check: rat(o.w * d + o.n, d), // whole × bottom, then add the top
              why: { [S(1)]: `${o.w} × ${d} = ${o.w * d}, then ${o.w * d} + ${o.n} = ${t}, so it is ${t}/${d}.` },
              distractors: take(rat(t, d), [
                { value: rat(o.w + o.n, d), mistake: M(6) },
                { value: rat(o.n, d), mistake: M(6) },
                { value: rat(o.w * o.n + d, d), mistake: M(6) },
              ]),
            },
            {
              label: '(b)', marks: 2,
              prompt: `Work out (${show(o)})^2.`,
              answer: A, check: rat(times(t, 2), times(d, 2)),
              why: sqWhy(o),
              // m1 is left out here: its value would be the same as the answer to part (c).
              distractors: take(A, [
                { value: rat(t, d * d), mistake: M(2) },
                { value: rat(t * t, 2 * d), mistake: M(3) },
                { value: rat(o.w * o.w * d + o.n, d), mistake: M(6) },
              ]),
            },
            {
              label: '(c)', marks: 1,
              prompt: 'A second rug is square too, but every side is twice as long as this one. Find its area in m^2. (Leave out the units when you type.)',
              answer: twice, check: rat(4 * A.n, A.d), // four times the first rug's area
              why: { [S(3)]: `Doubling every side gives four squares the size of this one, so the area is 4 × ${mixedTxt(A)} = ${mixedTxt(twice)}.` },
              distractors: take(twice, [
                { value: rat(2 * A.n, A.d), mistake: M(13) },
                { value: A, mistake: M(12) },
                { value: rat(4 * t * t, d), mistake: M(1) },
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-tile-floor`, band: 'exam', kind: 'word', wording: 'Tiles and polish cost',
      // k = d^2 / gcd(n^2, d^2) tiles, so the floor area is a whole number of square metres.
      sample: (rng) => {
        const d = rng.pick([4, 5]);
        let n = rng.int(1, d - 1);
        while (gcd(n, d) !== 1) n = rng.int(1, d - 1);
        const g = gcd(n * n, d * d);
        return { o: { w: 0, n, d }, k: (d * d) / g, c: rng.pick([20, 40, 60]) };
      },
      build({ o, k, c }) {
        const A = sqFrac(o);
        const total = rat(k * A.n, A.d);
        const cost = rat(c * total.n, total.d);
        const t = top(o), d = o.d;
        return {
          wording: 'Tiles and polish cost',
          context: 'tile-floor',
          stem: `A square tile has sides of ${show(o)} m, and ${k} of these tiles cover a floor.`,
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: 'Find the area of one tile in m^2. (Leave out the units when you type.)',
              answer: A, check: rat(times(t, 2), times(d, 2)),
              why: sqWhy(o),
              distractors: wordDist(o),
            },
            {
              label: '(b)', marks: 2,
              prompt: `Find the area of the floor in m^2. (Leave out the units when you type.)`,
              answer: total, check: rat(k * t * t, d * d),
              why: { [S(3)]: `Each tile is ${mixedTxt(A)} m^2, and there are ${k} of them: ${k} × ${mixedTxt(A)} = ${mixedTxt(total)}.` },
              distractors: take(total, [
                { value: rat(k * t * t, d), mistake: M(1) },
                { value: rat(A.n + k * A.d, A.d), mistake: M(8) },
                { value: rat(k * t * t, 2 * d), mistake: M(3) },
              ]),
            },
            {
              label: '(c)', marks: 2,
              prompt: `Floor polish costs KSh ${c} for each square metre. Find the cost of polishing the whole floor.`,
              answer: cost, check: rat(c * k * t * t, d * d),
              why: { [S(3)]: `The floor is ${mixedTxt(total)} m^2, and each square metre costs KSh ${c}: ${mixedTxt(total)} × ${c} = ${mixedTxt(cost)}.` },
              distractors: take(cost, [
                { value: rat(total.n + c * total.d, total.d), mistake: M(8) },
                { value: rat(c * A.n, A.d), mistake: M(14) },
                { value: rat(c * k * t * t, d), mistake: M(1) },
              ]),
            },
          ],
        };
      },
    },
  ],
};

export default node;
