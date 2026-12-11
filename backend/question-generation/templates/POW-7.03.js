// POW-7.03 Square a decimal.
// A decimal is { n, p } from lib/pow.js: the value n / 10^p, written dec(n, p). The answer is a rat().
// answer = digits squared with twice as many places; check = the same square with each copy
// multiplied out one step at a time.
// Hand-written (no `pending` flag), so concept-brain/lessons/build-modules.js leaves it alone.
import { rat } from '../lib/answers.js';
import { take, gcd } from '../lib/qkit.js';
import { dec, pow10, times } from '../lib/pow.js';

const N = 'POW-7.03';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

const sqDec = (n, p) => rat(n * n, pow10(2 * p));
// A rat as a decimal with at most `dp` places and no padding: 4 stays 4, and 16/25 becomes 0.64.
function decOf(r, dp) {
  let k = 0;
  while (k < dp && (r.n * pow10(k)) % r.d !== 0) k += 1;
  return dec((r.n * pow10(k)) / r.d, k);
}

// Number-filled why lines for the three steps, for one decimal.
function sqWhy(n, p) {
  const x = dec(n, p), sq = n * n, dp = 2 * p;
  const places = (c) => `${c} decimal place${c === 1 ? '' : 's'}`;
  return {
    [S(1)]: `Put the point aside and squared the digits: ${n} × ${n} = ${sq}.`,
    [S(2)]: `${x} has ${places(p)}, so the answer has ${places(dp)}.`,
    [S(3)]: String(sq).length <= dp
      ? `Wrote ${sq} with ${places(dp)}, filling in zeros in front: ${dec(sq, dp)}.`
      : `Wrote ${sq} with ${dp} digits after the point: ${dec(sq, dp)}.`,
  };
}

// The named wrong answers, each built from the question's own decimal.
// m1 doubled it, m2 kept one place instead of two, m3 dropped the point, m4 went a place too far
// left, m6 squared the whole part and the decimal part separately.
function wrongDec(n, p) {
  const sq = n * n;
  const w = Math.floor(n / pow10(p));
  const f = n - w * pow10(p);
  return {
    m1: { value: rat(2 * n, pow10(p)), mistake: M(1) },
    m2: { value: rat(sq, pow10(p)), mistake: M(2) },
    m3: { value: rat(sq), mistake: M(3) },
    m4: { value: rat(sq, pow10(2 * p + 1)), mistake: M(4) },
    m6: { value: rat(w * w * pow10(2 * p) + f * f, pow10(2 * p)), mistake: M(6) },
  };
}
// Pick three of them in the order that suits the question.
const dist = (n, p, keys) => {
  const all = wrongDec(n, p);
  return take(sqDec(n, p), keys.map((k) => all[k]));
};
const perimeter = (n, p) => ({ value: rat(4 * n, pow10(p)), mistake: M(5) });

const node = {
  nodeId: N,
  displayStyle: 'decimal',
  steps: [S(1), S(2), S(3)],
  mistakes: {
    [M(1)]: { id: M(1), did: 'multiplied the number by 2 instead of squaring it', step: S(1), reveals: ['POW-7.01'], feedback: 'The small 2 means two copies multiplied, not the number added to itself.' },
    [M(2)]: { id: M(2), did: 'squared the digits but kept the same number of decimal places', step: S(2), reveals: ['DEC-7.03'], feedback: 'Two copies are multiplied, so the places in the answer are twice the places in the number.' },
    [M(3)]: { id: M(3), did: 'squared the digits and left the decimal point out', step: S(3), reveals: ['DEC-7.03'], feedback: 'The number is less than 1, so its square is smaller still. Count the places back in.' },
    [M(4)]: { id: M(4), did: 'put the point one place too far left', step: S(3), reveals: ['DEC-7.03'], feedback: 'One place doubled is two places, not three. Write the digits and count from the right.' },
    [M(5)]: { id: M(5), did: 'found the perimeter of the square instead of its area', step: S(1), reveals: [N], feedback: 'Area multiplies two sides of the square. Adding the four sides gives the distance round it.' },
    [M(6)]: { id: M(6), did: 'squared the whole part and the decimal part separately, then added them', step: S(1), reveals: ['DEC-7.03'], feedback: 'The whole number and the decimal are one length. Square the digits of the whole thing, then place the point.' },
    [M(7)]: { id: M(7), did: 'multiplied the side length by the number of pieces instead of the area', step: S(3), reveals: [N], feedback: 'Every piece covers its area, not its side. Multiply the area by the number of pieces.' },
    [M(8)]: { id: M(8), did: 'added the two numbers instead of multiplying them', step: S(3), reveals: [N], feedback: 'The number of pieces and the area are multiplied, not added.' },
    [M(9)]: { id: M(9), did: 'added the two sides and squared the total', step: S(2), reveals: [N], feedback: 'Each square is squared on its own. Add the two areas after squaring.' },
    [M(10)]: { id: M(10), did: 'subtracted the two areas instead of adding them', step: S(3), reveals: [N], feedback: 'The total means both squares together, so add the two areas.' },
    [M(11)]: { id: M(11), did: 'added the two side lengths instead of the two areas', step: S(3), reveals: [N], feedback: 'Adding the sides gives a length. Area comes from multiplying, so add the areas instead.' },
    [M(12)]: { id: M(12), did: 'doubled the area when every side doubled', step: S(3), reveals: [N], feedback: 'Both the length and the width double, so the area is multiplied by 4, not by 2.' },
    [M(13)]: { id: M(13), did: 'left the area unchanged when every side doubled', step: S(3), reveals: [N], feedback: 'A longer side means a bigger square, so the area has to change too.' },
    [M(14)]: { id: M(14), did: 'worked out the cost of one piece instead of all of them', step: S(3), reveals: [N], feedback: 'The cost covers every square metre in the job, so use the total area, not one piece.' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-unit-square`, band: 'easy', kind: 'plain', wording: 'Work out',
      sample: (rng) => ({ n: rng.pick([2, 3, 4, 5, 6, 7, 8, 9, 11, 12]), p: 1 }),
      build({ n, p }) {
        return {
          wording: 'Work out',
          parts: [{
            prompt: `Work out (${dec(n, p)})^2.`,
            answer: sqDec(n, p), check: rat(times(n, 2), pow10(2 * p)),
            why: sqWhy(n, p),
            distractors: dist(n, p, ['m1', 'm2', 'm3']),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-find-square`, band: 'easy', kind: 'plain', wording: 'Find the square',
      sample: (rng) => ({ n: rng.pick([2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13]), p: 1 }),
      build({ n, p }) {
        return {
          wording: 'Find the square',
          parts: [{
            prompt: `Find the square of ${dec(n, p)}.`,
            answer: sqDec(n, p), check: rat(times(n, 2), pow10(2 * p)),
            why: sqWhy(n, p),
            distractors: dist(n, p, ['m2', 'm1', 'm3']),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-tile-area`, band: 'easy', kind: 'word', wording: 'Find the area',
      sample: (rng) => ({ n: rng.pick([2, 3, 4, 5, 6, 7, 8, 9, 11, 13]), p: 1 }),
      build({ n, p }) {
        return {
          wording: 'Find the area',
          context: 'square-tile',
          parts: [{
            prompt: `Imagine a square tile has sides of ${dec(n, p)} m. Find its area in m^2. (Leave out the units when you type.)`,
            answer: sqDec(n, p), check: rat(times(n, 2), pow10(2 * p)),
            why: sqWhy(n, p),
            distractors: take(sqDec(n, p), [wrongDec(n, p).m2, wrongDec(n, p).m1, perimeter(n, p), wrongDec(n, p).m4]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-repeat-to-power`, band: 'easy', kind: 'plain', wording: 'Write as a square',
      sample: (rng) => ({ n: rng.pick([2, 3, 4, 5, 6, 7, 8, 9, 10]), p: 1 }),
      build({ n, p }) {
        const x = dec(n, p);
        return {
          wording: 'Write as a square',
          parts: [{
            prompt: `Write ${x} × ${x} as a square, then work it out.`,
            answer: sqDec(n, p), check: rat(times(n, 2), pow10(2 * p)),
            why: sqWhy(n, p),
            distractors: dist(n, p, ['m1', 'm2', 'm3']),
          }],
        };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-2dp`, band: 'standard', kind: 'plain', wording: 'Work out',
      sample: (rng) => ({ n: rng.pick([12, 15, 18, 22, 25, 35, 45, 55, 65, 75, 85, 95]), p: 2 }),
      build({ n, p }) {
        return {
          wording: 'Work out',
          parts: [{
            prompt: `Work out (${dec(n, p)})^2.`,
            answer: sqDec(n, p), check: rat(times(n, 2), pow10(2 * p)),
            why: sqWhy(n, p),
            distractors: dist(n, p, ['m2', 'm4', 'm3']),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-above-one`, band: 'standard', kind: 'plain', wording: 'Work out',
      sample: (rng) => ({ n: rng.pick([11, 12, 13, 14, 16, 21, 23, 24, 32, 41]), p: 1 }),
      build({ n, p }) {
        return {
          wording: 'Work out',
          parts: [{
            prompt: `Work out (${dec(n, p)})^2.`,
            answer: sqDec(n, p), check: rat(times(n, 2), pow10(2 * p)),
            why: sqWhy(n, p),
            distractors: dist(n, p, ['m1', 'm2', 'm6']),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-leading-zeros`, band: 'standard', kind: 'plain', wording: 'Work out',
      // One digit under two places of decimals: the square needs zeros in front of it.
      sample: (rng) => ({ n: rng.pick([2, 3, 4, 6, 7, 8, 9]), p: 2 }),
      build({ n, p }) {
        return {
          wording: 'Work out',
          parts: [{
            prompt: `Work out (${dec(n, p)})^2.`,
            answer: sqDec(n, p), check: rat(times(n, 2), pow10(2 * p)),
            why: sqWhy(n, p),
            distractors: dist(n, p, ['m2', 'm4', 'm1']),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-area-2dp`, band: 'standard', kind: 'word', wording: 'Find the area',
      sample: (rng) => ({ n: rng.pick([15, 25, 35, 45, 55, 65]), p: 2 }),
      build({ n, p }) {
        return {
          wording: 'Find the area',
          context: 'photo-frame',
          parts: [{
            prompt: `Imagine a square photo frame has sides of ${dec(n, p)} m. Find its area in m^2. (Leave out the units when you type.)`,
            answer: sqDec(n, p), check: rat(times(n, 2), pow10(2 * p)),
            why: sqWhy(n, p),
            distractors: take(sqDec(n, p), [perimeter(n, p), wrongDec(n, p).m2, wrongDec(n, p).m4]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-evaluate`, band: 'standard', kind: 'plain', wording: 'Evaluate',
      sample: (rng) => ({ n: rng.pick([125, 135, 145, 155, 205, 225]), p: 2 }),
      build({ n, p }) {
        return {
          wording: 'Evaluate',
          parts: [{
            prompt: `Evaluate (${dec(n, p)})^2.`,
            answer: sqDec(n, p), check: rat(times(n, 2), pow10(2 * p)),
            why: sqWhy(n, p),
            distractors: dist(n, p, ['m1', 'm2', 'm6']),
          }],
        };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-mats-hall`, band: 'exam', kind: 'word', wording: 'Mats on a hall floor',
      // k = 10^(2p) / gcd(n^2, 10^(2p)) mats, so the floor area comes out as a whole number.
      sample: (rng) => {
        const n = rng.pick([2, 4, 5, 6, 8]), p = 1;
        const g = gcd(n * n, pow10(2 * p));
        return { n, p, k: pow10(2 * p) / g };
      },
      build({ n, p, k }) {
        const x = dec(n, p), A = sqDec(n, p);
        const total = rat(k * A.n, A.d);
        return {
          wording: 'Mats on a hall floor',
          context: 'mats-hall',
          stem: `Imagine a square mat has sides of ${x} m, and ${k} of these mats are laid out on a hall floor.`,
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: `Work out (${x})^2.`,
              answer: A, check: rat(times(n, 2), pow10(2 * p)),
              why: sqWhy(n, p),
              distractors: dist(n, p, ['m1', 'm2', 'm3']),
            },
            {
              label: '(b)', marks: 2,
              prompt: `Use your answer to (a) to find the area of the floor the ${k} mats cover, in m^2. (Leave out the units when you type.)`,
              answer: total, check: rat(k * times(n, 2), pow10(2 * p)),
              why: { [S(3)]: `Each mat is ${dec(n * n, 2 * p)} m^2, and there are ${k} of them: ${k} × ${dec(n * n, 2 * p)} = ${decOf(total, 2 * p)}.` },
              distractors: take(total, [
                { value: rat(k * n, pow10(p)), mistake: M(7) },
                { value: rat(k * n * n, pow10(p)), mistake: M(2) },
                { value: rat(A.n + k * A.d, A.d), mistake: M(8) },
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-two-tiles`, band: 'exam', kind: 'word', wording: 'Two tiles and their total',
      sample: (rng) => {
        const a = rng.pick([2, 3, 4, 6, 7, 8, 9]);
        let b = rng.pick([2, 3, 4, 6, 7, 8, 9]);
        while (b === a) b = rng.pick([2, 3, 4, 6, 7, 8, 9]);
        return { a, b, p: 1 };
      },
      build({ a, b, p }) {
        const xa = dec(a, p), xb = dec(b, p);
        const A1 = sqDec(a, p), A2 = sqDec(b, p);
        const sum = rat(A1.n * A2.d + A2.n * A1.d, A1.d * A2.d);
        const dp = 2 * p;
        return {
          wording: 'Two tiles and their total',
          context: 'two-decimals',
          stem: `Imagine two square tiles: one has sides of ${xa} m and the other has sides of ${xb} m.`,
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: 'Find the area of the first tile in m^2. (Leave out the units when you type.)',
              answer: A1, check: rat(times(a, 2), pow10(dp)),
              why: sqWhy(a, p),
              distractors: dist(a, p, ['m1', 'm2', 'm3']),
            },
            {
              label: '(b)', marks: 1,
              prompt: 'Find the area of the second tile in m^2. (Leave out the units when you type.)',
              answer: A2, check: rat(times(b, 2), pow10(dp)),
              why: sqWhy(b, p),
              distractors: dist(b, p, ['m1', 'm2', 'm3']),
            },
            {
              label: '(c)', marks: 1,
              prompt: 'Find the total area of the two tiles in m^2. (Leave out the units when you type.)',
              answer: sum, check: rat(a * a + b * b, pow10(dp)),
              why: { [S(3)]: `${dec(a * a, dp)} + ${dec(b * b, dp)} = ${decOf(sum, dp)}.` },
              distractors: take(sum, [
                { value: rat((a + b) ** 2, pow10(dp)), mistake: M(9) },
                { value: rat(Math.abs(b * b - a * a), pow10(dp)), mistake: M(10) },
                { value: rat(a + b, pow10(p)), mistake: M(11) },
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-double-sides`, band: 'exam', kind: 'word', wording: 'Every side twice as long',
      sample: (rng) => ({ n: rng.pick([11, 12, 13, 14, 15, 16, 21, 24, 25]), p: 1 }),
      build({ n, p }) {
        const x = dec(n, p), A = sqDec(n, p);
        const twice = rat(4 * A.n, A.d);
        return {
          wording: 'Every side twice as long',
          context: 'cloth-doubled',
          stem: `Imagine a square cloth has sides of ${x} m.`,
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: `Work out (${x})^2.`,
              answer: A, check: rat(times(n, 2), pow10(2 * p)),
              why: sqWhy(n, p),
              distractors: dist(n, p, ['m1', 'm2', 'm6']),
            },
            {
              label: '(b)', marks: 2,
              prompt: 'A second square cloth has every side twice as long. Find its area in m^2. (Leave out the units when you type.)',
              answer: twice, check: rat(times(2 * n, 2), pow10(2 * p)),
              why: { [S(3)]: `The longer side is ${dec(2 * n, p)} m, and ${dec(2 * n, p)} × ${dec(2 * n, p)} = ${decOf(twice, 2 * p)}.` },
              distractors: take(twice, [
                { value: rat(2 * A.n, A.d), mistake: M(12) },
                { value: A, mistake: M(13) },
                { value: rat(4 * n * n, pow10(p)), mistake: M(2) },
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-floor-cost`, band: 'exam', kind: 'word', wording: 'Floor area and polish cost',
      // k = 10^(2p) / gcd(n^2, 10^(2p)) tiles, so the floor area comes out as a whole number.
      sample: (rng) => {
        const n = rng.pick([2, 4, 5, 6, 8]), p = 1;
        const g = gcd(n * n, pow10(2 * p));
        return { n, p, k: pow10(2 * p) / g, c: rng.pick([30, 40, 50]) };
      },
      build({ n, p, k, c }) {
        const x = dec(n, p), A = sqDec(n, p);
        const total = rat(k * A.n, A.d);
        const cost = rat(c * total.n, total.d);
        return {
          wording: 'Floor area and polish cost',
          context: 'tile-floor',
          stem: `Imagine a square tile has sides of ${x} m, and ${k} of these tiles cover a floor.`,
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: 'Find the area of one tile in m^2. (Leave out the units when you type.)',
              answer: A, check: rat(times(n, 2), pow10(2 * p)),
              why: sqWhy(n, p),
              distractors: take(A, [wrongDec(n, p).m2, wrongDec(n, p).m1, perimeter(n, p), wrongDec(n, p).m4]),
            },
            {
              label: '(b)', marks: 2,
              prompt: 'Find the area of the floor in m^2. (Leave out the units when you type.)',
              answer: total, check: rat(k * times(n, 2), pow10(2 * p)),
              why: { [S(3)]: `Each tile is ${dec(n * n, 2 * p)} m^2, and there are ${k} of them: ${k} × ${dec(n * n, 2 * p)} = ${decOf(total, 2 * p)}.` },
              distractors: take(total, [
                { value: rat(k * n, pow10(p)), mistake: M(7) },
                { value: rat(k * n * n, pow10(p)), mistake: M(2) },
                { value: rat(A.n + k * A.d, A.d), mistake: M(8) },
              ]),
            },
            {
              label: '(c)', marks: 2,
              prompt: `Floor polish costs KSh ${c} for each square metre. Find the cost of polishing the whole floor.`,
              answer: cost, check: rat(c * k * times(n, 2), pow10(2 * p)),
              why: { [S(3)]: `The floor is ${decOf(total, 2 * p)} m^2, and each square metre costs KSh ${c}: ${decOf(total, 2 * p)} × ${c} = ${decOf(cost, 2)}.` },
              distractors: take(cost, [
                { value: rat(c * A.n, A.d), mistake: M(14) },
                { value: rat(c * k * n, pow10(p)), mistake: M(7) },
                { value: rat(total.n + c * total.d, total.d), mistake: M(8) },
              ]),
            },
          ],
        };
      },
    },
  ],
};

export default node;
