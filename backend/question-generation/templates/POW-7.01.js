// POW-7.01 Square a whole number.
// answer = the square worked out from the numbers; check = an independent route (the same product
// counted one step at a time, or a neighbouring square). Every wrong answer is a named mistake of
// the lesson worked out from the question's own numbers.
// Hand-written (no `pending` flag), so concept-brain/lessons/build-modules.js leaves it alone.
import { rat } from '../lib/answers.js';
import { take } from '../lib/qkit.js';
import { times } from '../lib/pow.js';

const N = 'POW-7.01';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

// Number-filled why lines for a part that works out n^2 (the read-the-2 step and the multiplying step).
const squareWhy = (n) => ({
  [S(1)]: `The small 2 means two copies of ${n}: ${n} × ${n}, not ${n} × 2.`,
  [S(2)]: `You wrote the ${n} twice with × between: ${n} × ${n}.`,
  [S(3)]: `${n} × ${n} = ${n * n}.`,
});
// The four wrong answers the lesson names, built from the question's own number.
// m1 × the index, m2 + the index, m3 the index written beside the number, m4 the fact one row down.
const wrongSquares = (n) => [
  { value: rat(2 * n), mistake: M(1) },
  { value: rat(n + 2), mistake: M(2) },
  { value: rat(Number(`${n}2`)), mistake: M(3) },
  { value: rat(n * (n - 1)), mistake: M(4) },
];
const squares = (n) => take(rat(n * n), wrongSquares(n));
// The same lines for a word question, where there is no "small 2" to read.
const rowsWhy = (n) => ({
  [S(1)]: `${n} rows of ${n} is ${n} × ${n}, not ${n} + ${n}.`,
  [S(2)]: `The repeated number is ${n}, written twice with × between: ${n} × ${n}.`,
  [S(3)]: `${n} × ${n} = ${n * n}.`,
});
const sideWhy = (n) => ({
  [S(1)]: `A square has the same length and width, so the area is ${n} × ${n}.`,
  [S(2)]: `The side length appears twice, written with × between: ${n} × ${n}.`,
  [S(3)]: `${n} × ${n} = ${n * n}.`,
});

const node = {
  nodeId: N,
  steps: [S(1), S(2), S(3)],
  mistakes: {
    [M(1)]: { id: M(1), did: 'multiplied the number by the index', step: S(1), reveals: [N], feedback: 'Squaring means the number times itself. Do not multiply it by the small raised figure.' },
    [M(2)]: { id: M(2), did: 'added the number and the index', step: S(1), reveals: [N], feedback: 'Squaring is not adding. Multiply the number by itself.' },
    [M(3)]: { id: M(3), did: 'wrote the index next to the number', step: S(2), reveals: [N], feedback: 'Squaring does not put two figures side by side. Multiply the number by itself first.' },
    [M(4)]: { id: M(4), did: 'used the multiplication fact one row down', step: S(3), reveals: ['ROOT-multiplication-facts'], feedback: 'Check the times table. You may have used the fact just before the one you need.' },
    [M(5)]: { id: M(5), did: 'added the two numbers before squaring', step: S(2), reveals: [N], feedback: 'Do not add the numbers first. Square each number on its own, then add the two squares.' },
    [M(6)]: { id: M(6), did: 'added the squares when the question asked how many more', step: S(3), reveals: [N], feedback: 'How many more means the difference. Take the smaller square away from the bigger one.' },
    [M(7)]: { id: M(7), did: 'added the cost of one square metre instead of multiplying by it', step: S(3), reveals: ['ROOT-multiplication-facts'], feedback: 'Every square metre costs money, so multiply the area by the cost of one square metre.' },
    [M(8)]: { id: M(8), did: 'squared only the first number and left the second as it was', step: S(2), reveals: [N], feedback: 'Both numbers are squared. Square each one before adding.' },
    [M(9)]: { id: M(9), did: 'squared the difference instead of subtracting the squares', step: S(3), reveals: [N], feedback: 'Square each number first, then subtract one square from the other.' },
    [M(10)]: { id: M(10), did: 'subtracted the sides instead of the squares', step: S(3), reveals: [N], feedback: 'Square each number first. Then take the smaller square away from the bigger one.' },
    [M(11)]: { id: M(11), did: 'subtracted the areas instead of dividing them', step: S(3), reveals: [N], feedback: 'How many fit on means how many times the small area goes into the big one. Divide.' },
    [M(12)]: { id: M(12), did: 'thought doubling the side doubles the area', step: S(3), reveals: [N], feedback: 'When the side is doubled, the area is four times as big, because the length and the width both double.' },
    [M(13)]: { id: M(13), did: 'subtracted the smaller square instead of adding the two squares', step: S(3), reveals: [N], feedback: 'The question asks for the sum, so add the two squares after working them out.' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-work-out`, band: 'easy', kind: 'plain', wording: 'Work out',
      sample: (rng) => ({ n: rng.int(2, 12) }),
      build({ n }) {
        return {
          wording: 'Work out',
          parts: [{
            prompt: `Work out ${n}^2.`,
            answer: rat(n * n), check: rat(times(n, 2)),
            why: squareWhy(n),
            distractors: squares(n),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-square-of`, band: 'easy', kind: 'plain', wording: 'Find the square',
      sample: (rng) => ({ n: rng.int(2, 12) }),
      build({ n }) {
        return {
          wording: 'Find the square',
          parts: [{
            prompt: `Find the square of ${n}.`,
            answer: rat(n * n), check: rat(times(n, 2)),
            why: squareWhy(n),
            distractors: squares(n),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-dots-word`, band: 'easy', kind: 'word', wording: 'Count the dots',
      sample: (rng) => ({ n: rng.int(2, 12) }),
      build({ n }) {
        return {
          wording: 'Count the dots',
          context: 'dot-card',
          parts: [{
            prompt: `A card of dots is a square with ${n} rows and ${n} dots in every row. How many dots are on the card?`,
            answer: rat(n * n), check: rat(times(n, 2)),
            why: rowsWhy(n),
            distractors: squares(n),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-area-word`, band: 'easy', kind: 'word', wording: 'Find the area',
      sample: (rng) => ({ n: rng.int(2, 12) }),
      build({ n }) {
        return {
          wording: 'Find the area',
          context: 'plot-area',
          parts: [{
            prompt: `A square plot has sides of ${n} m. Find its area in m^2. (Leave out the units when you type.)`,
            answer: rat(n * n), check: rat(times(n, 2)),
            why: sideWhy(n),
            distractors: squares(n),
          }],
        };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-two-digit`, band: 'standard', kind: 'plain', wording: 'Work out',
      sample: (rng) => ({ n: rng.int(13, 25) }),
      build({ n }) {
        return {
          wording: 'Work out',
          parts: [{
            prompt: `Work out ${n}^2.`,
            answer: rat(n * n), check: rat((n - 2) * (n + 2) + 4), // the squares either side, plus one
            why: squareWhy(n),
            distractors: squares(n),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-power-form`, band: 'standard', kind: 'plain', wording: 'Write then work out',
      sample: (rng) => ({ n: rng.int(6, 15) }),
      build({ n }) {
        return {
          wording: 'Write then work out',
          parts: [{
            prompt: `Write ${n}^2 as a repeated multiplication, then work it out.`,
            answer: rat(n * n), check: rat(times(n, 2)),
            why: squareWhy(n),
            distractors: squares(n),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-panel-word`, band: 'standard', kind: 'word', wording: 'How many panels',
      sample: (rng) => ({ n: rng.int(14, 28) }),
      build({ n }) {
        return {
          wording: 'How many panels',
          context: 'panel-farm',
          parts: [{
            prompt: `A solar farm has ${n} rows of panels with ${n} panels in every row. How many panels are there?`,
            answer: rat(n * n), check: rat(times(n, 2)),
            why: rowsWhy(n),
            distractors: squares(n),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-tens`, band: 'standard', kind: 'plain', wording: 'Work out',
      sample: (rng) => ({ n: 10 * rng.int(2, 9) }),
      build({ n }) {
        const k = n / 10;
        return {
          wording: 'Work out',
          parts: [{
            prompt: `Work out ${n}^2.`,
            answer: rat(n * n), check: rat(times(k, 2) * 100), // square the tens figure, then put both zeros back
            why: squareWhy(n),
            distractors: squares(n),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-sum-of-squares`, band: 'standard', kind: 'plain', wording: 'Add two squares',
      sample: (rng) => { const a = rng.int(3, 11); return { a, b: a + rng.int(1, 4) }; },
      build({ a, b }) {
        const answer = rat(a * a + b * b);
        return {
          wording: 'Add two squares',
          parts: [{
            prompt: `Work out ${a}^2 + ${b}^2.`,
            answer, check: rat(times(a, 2) + times(b, 2)),
            why: {
              [S(1)]: `Each small 2 means two copies: ${a} × ${a} and ${b} × ${b}.`,
              [S(2)]: `You squared ${a} on its own and ${b} on its own: ${a * a} + ${b * b}.`,
              [S(3)]: `${a} × ${a} = ${a * a} and ${b} × ${b} = ${b * b}, so the total is ${a * a + b * b}.`,
            },
            distractors: take(answer, [
              { value: rat((a + b) ** 2), mistake: M(5) },
              { value: rat(b * b - a * a), mistake: M(13) },
              { value: rat(a * a + b), mistake: M(8) },
            ]),
          }],
        };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-floor-cost`, band: 'exam', kind: 'word', wording: 'Area and cost of a floor',
      sample: (rng) => ({ n: rng.int(11, 16), c: rng.pick([5, 10, 20, 25]) }),
      build({ n, c }) {
        return {
          wording: 'Area and cost of a floor',
          context: 'floor-polish',
          stem: `A square floor has sides of ${n} m.`,
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: `Work out ${n}^2.`,
              answer: rat(n * n), check: rat(times(n, 2)),
              why: squareWhy(n),
              distractors: squares(n),
            },
            {
              label: '(b)', marks: 1,
              prompt: 'Find the area of the floor in m^2. (Leave out the units when you type.)',
              answer: rat(n * n), check: rat(times(n, 2)),
              why: {
                [S(1)]: `A square floor has equal sides, so the area uses two copies of ${n}.`,
                [S(2)]: `You wrote the side twice with × between: ${n} × ${n}.`,
                [S(3)]: `The floor is a square, so the area is ${n} × ${n} = ${n * n}.`,
              },
              distractors: squares(n),
            },
            {
              label: '(c)', marks: 1,
              prompt: `Floor polish costs KSh ${c} for each square metre. Find the cost of polishing the whole floor.`,
              answer: rat(n * n * c), check: rat(times(n, 2) * c),
              why: {
                [S(1)]: `The area came from the square: ${n} × ${n} = ${n * n} square metres.`,
                [S(2)]: `You wrote the side twice with × between: ${n} × ${n}.`,
                [S(3)]: `Every square metre costs KSh ${c}, so ${n * n} × ${c} = ${n * n * c}.`,
              },
              distractors: take(rat(n * n * c), [
                { value: rat(2 * n * c), mistake: M(1) },
                { value: rat(n * (n - 1) * c), mistake: M(4) },
                { value: rat(n * n + c), mistake: M(7) },
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-compare`, band: 'exam', kind: 'plain', wording: 'Two squares and how many more',
      sample: (rng) => { const a = rng.int(5, 11); return { a, b: a + rng.int(2, 5) }; },
      build({ a, b }) {
        return {
          wording: 'Two squares and how many more',
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: `Work out ${a}^2.`,
              answer: rat(a * a), check: rat(times(a, 2)),
              why: squareWhy(a),
              distractors: squares(a),
            },
            {
              label: '(b)', marks: 1,
              prompt: `Work out ${b}^2.`,
              answer: rat(b * b), check: rat(times(b, 2)),
              why: squareWhy(b),
              distractors: squares(b),
            },
            {
              label: '(c)', marks: 1,
              prompt: `How many more is ${b}^2 than ${a}^2?`,
              answer: rat(b * b - a * a), check: rat(times(b, 2) - times(a, 2)),
              why: {
                [S(1)]: `The small 2 on the ${b} and the small 2 on the ${a} each mean two copies.`,
                [S(2)]: `You wrote both numbers twice with × between: ${b} × ${b} and ${a} × ${a}.`,
                [S(3)]: `${b * b} − ${a * a} = ${b * b - a * a}.`,
              },
              distractors: take(rat(b * b - a * a), [
                { value: rat(b * b + a * a), mistake: M(6) },
                { value: rat((b - a) ** 2), mistake: M(9) },
                { value: rat(b - a), mistake: M(10) },
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-estimate-area`, band: 'exam', kind: 'word', wording: 'Estimate then work out the area',
      sample: (rng) => { const n = rng.int(24, 38); return { n, r: Math.round(n / 10) * 10 }; },
      build({ n, r }) {
        return {
          wording: 'Estimate then work out the area',
          context: 'maize-plot',
          stem: `A square maize plot has sides of ${n} m.`,
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: `Estimate the area by working out ${r}^2, where ${r} is ${n} rounded to the nearest 10. (Leave out the units when you type.)`,
              answer: rat(r * r), check: rat(times(r, 2)),
              why: squareWhy(r),
              distractors: squares(r),
            },
            {
              label: '(b)', marks: 1,
              prompt: 'Now work out the exact area in m^2. (Leave out the units when you type.)',
              answer: rat(n * n), check: rat(times(n, 2)),
              why: squareWhy(n),
              distractors: squares(n),
            },
            {
              label: '(c)', marks: 1,
              prompt: `The estimate was ${r} × ${r}. What is the difference between the exact area and this estimate?`,
              answer: rat(Math.abs(n * n - r * r)), check: rat(Math.max(times(n, 2), times(r, 2)) - Math.min(times(n, 2), times(r, 2))),
              why: {
                [S(1)]: `Each area is a side used twice: the ${n} and the ${r} each squared.`,
                [S(2)]: `You wrote both lengths twice with × between: ${n} × ${n} and ${r} × ${r}.`,
                [S(3)]: `${Math.max(n * n, r * r)} − ${Math.min(n * n, r * r)} = ${Math.abs(n * n - r * r)}.`,
              },
              distractors: take(rat(Math.abs(n * n - r * r)), [
                { value: rat(n * n + r * r), mistake: M(6) },
                { value: rat((n - r) ** 2), mistake: M(9) },
                { value: rat(Math.abs(n - r)), mistake: M(10) },
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-two-boards`, band: 'exam', kind: 'word', wording: 'How many small boards fit',
      sample: (rng) => { const n = rng.int(6, 15); return { n, k: 2 * n }; },
      build({ n, k }) {
        return {
          wording: 'How many small boards fit',
          context: 'board-cut',
          stem: `A square board ${n} cm by ${n} cm is cut from a square board ${k} cm by ${k} cm.`,
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: 'Work out the area of the small board in cm^2. (Leave out the units when you type.)',
              answer: rat(n * n), check: rat(times(n, 2)),
              why: sideWhy(n),
              distractors: squares(n),
            },
            {
              label: '(b)', marks: 1,
              prompt: 'Work out the area of the big board in cm^2. (Leave out the units when you type.)',
              answer: rat(k * k), check: rat(times(k, 2)),
              why: sideWhy(k),
              distractors: squares(k),
            },
            {
              label: '(c)', marks: 1,
              prompt: 'How many small boards of this size fit on the big board?',
              answer: rat(4), check: rat((k / n) * (k / n)),
              why: {
                [S(1)]: `The big board is ${k} by ${k} and the small one ${n} by ${n}, so each side is used twice.`,
                [S(2)]: `You wrote both sides twice with × between: ${k} × ${k} and ${n} × ${n}.`,
                [S(3)]: `${k * k} ÷ ${n * n} = 4.`,
              },
              distractors: take(rat(4), [
                { value: rat(k * k - n * n), mistake: M(11) },
                { value: rat(2), mistake: M(12) },
                { value: rat(8), mistake: M(12) },
              ]),
            },
          ],
        };
      },
    },
  ],
};

export default node;
