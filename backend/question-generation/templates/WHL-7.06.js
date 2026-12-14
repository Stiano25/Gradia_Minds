// WHL-7.06 Even and odd numbers.
// answer = the ones-digit rule (or the sum/product parity rules); check = actual addition / multiplication parity.
import { rat } from '../lib/answers.js';

const N = 'WHL-7.06';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function take(answer, cands, n = 3) {
  const out = [];
  for (const c of cands) {
    if (!c || same(c.value, answer)) continue;
    if (out.some((o) => same(o.value, c.value))) continue;
    out.push(c);
    if (out.length === n) break;
  }
  return out;
}
const dd = (id, v) => (Number.isInteger(v) && v >= 0 ? { value: rat(v), mistake: M(id) } : null);
const half = (id, n) => ({ value: rat(n, 2), mistake: M(id) });

const isEven = (n) => n % 2 === 0;
const par = (n) => (isEven(n) ? 'e' : 'o');

// Next even after an odd number.
function nextEvenPart(oddN, prompt, extra = {}) {
  const A = oddN + 1;
  return {
    ...extra, prompt,
    answer: rat(A), check: rat(oddN + 1),
    why: {
      [S(1)]: `You looked at the ones digit only: ${oddN} ends in ${oddN % 10}.`,
      [S(2)]: `You checked the ones digit: ${A} ends in ${A % 10}.`,
      [S(4)]: `You added 1 to the odd number: ${oddN} + 1 = ${A}.`,
    },
    distractors: take(rat(A), [
      dd(1, oddN + 2),
      dd(2, oddN - 1),
      dd(3, oddN + (10 - (oddN % 10))),
      half(4, oddN),
      dd(5, oddN),
    ]),
  };
}
// Next odd after an even number.
function nextOddPart(evenN, prompt, extra = {}) {
  const A = evenN + 1;
  return {
    ...extra, prompt,
    answer: rat(A), check: rat(evenN + 1),
    why: {
      [S(1)]: `You looked at the ones digit only: ${evenN} ends in ${evenN % 10}.`,
      [S(4)]: `You added 1 to the even number: ${evenN} + 1 = ${A}.`,
    },
    distractors: take(rat(A), [dd(1, evenN + 2), dd(2, evenN - 1), dd(5, evenN), half(4, evenN)]),
  };
}
// Largest even number smaller than an odd number.
function largestEvenBelowPart(oddN, prompt, extra = {}) {
  const A = oddN - 1;
  return {
    ...extra, prompt,
    answer: rat(A), check: rat(oddN - 1),
    why: {
      [S(1)]: `You looked at the ones digit only: ${oddN} ends in ${oddN % 10}.`,
      [S(4)]: `You took 1 away from the odd number: ${oddN} - 1 = ${A}.`,
    },
    distractors: take(rat(A), [dd(2, oddN + 1), dd(5, oddN), half(4, oddN)]),
  };
}
// Count even sums (answer = the parity rule; check = real addition parity).
function countSumsPart(pairs, prompt, extra = {}) {
  let c = 0;
  for (const [a, b] of pairs) if (par(a) === par(b)) c++;
  let cc = 0;
  for (const [a, b] of pairs) if ((a + b) % 2 === 0) cc++;
  const cands = [
    c + 1 <= 3 ? { value: rat(c + 1), mistake: M(6) } : null,
    c - 1 >= 0 ? { value: rat(c - 1), mistake: M(7) } : null,
    c + 2 <= 3 ? { value: rat(c + 2), mistake: M(6) } : null,
    c - 2 >= 0 ? { value: rat(c - 2), mistake: M(7) } : null,
  ];
  return { ...extra, prompt, answer: rat(c), check: rat(cc), why: { [S(3)]: `You used the rule on all ${pairs.length} pairs and counted ${c} even ${c === 1 ? 'sum' : 'sums'}.` }, distractors: take(rat(c), cands) };
}
// Count odd products (answer = both odd; check = real multiplication parity).
function countProdsPart(pairs, prompt, extra = {}) {
  let c = 0;
  for (const [a, b] of pairs) if (par(a) === 'o' && par(b) === 'o') c++;
  let cc = 0;
  for (const [a, b] of pairs) if ((a * b) % 2 === 1) cc++;
  const cands = [
    c + 1 <= 3 ? { value: rat(c + 1), mistake: M(7) } : null,
    c - 1 >= 0 ? { value: rat(c - 1), mistake: M(6) } : null,
    c + 2 <= 3 ? { value: rat(c + 2), mistake: M(7) } : null,
    c - 2 >= 0 ? { value: rat(c - 2), mistake: M(6) } : null,
  ];
  return { ...extra, prompt, answer: rat(c), check: rat(cc), why: { [S(3)]: `You used the rule on all ${pairs.length} pairs and counted ${c} odd ${c === 1 ? 'product' : 'products'}.` }, distractors: take(rat(c), cands) };
}

const sumList = (pairs) => pairs.map(([a, b]) => `${a} + ${b}`).join(', ');
const prodList = (pairs) => pairs.map(([a, b]) => `${a} × ${b}`).join(', ');

function samplePairs(rng) {
  const pairs = [];
  for (let i = 0; i < 3; i++) pairs.push([rng.int(11, 99), rng.int(11, 99)]);
  return pairs;
}
function sampleOdd(rng, lo, hi) {
  for (let i = 0; i < 100; i++) {
    const n = rng.int(lo, hi);
    if (!isEven(n)) return n;
  }
  return 4837;
}
function sampleEven(rng, lo, hi) {
  for (let i = 0; i < 100; i++) {
    const n = rng.int(lo, hi);
    if (isEven(n)) return n;
  }
  return 2998;
}
export default {
  nodeId: N,
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: { id: M(1), did: 'mixed up the two cases: added 2 to an odd number (or 1 to an even number)', step: S(4), reveals: ['WHL-7.06', 'ROOT-skip-counting-in-2s'], feedback: 'Adding 2 to an odd number gives another odd number. Check the ones digit of your answer: is it even?' },
    [M(2)]: { id: M(2), did: 'went to the even number below, not after', step: S(4), reveals: ['WHL-7.06'], feedback: 'Your answer comes before the number in the question. "After" means bigger. Which even number is bigger?' },
    [M(3)]: { id: M(3), did: 'thought only numbers ending in 0 are even', step: S(2), reveals: ['WHL-7.06', 'ROOT-skip-counting-in-2s'], feedback: 'Even numbers end in 0, 2, 4, 6 or 8. Is there an even number sooner than yours?' },
    [M(4)]: { id: M(4), did: 'halved the number instead of looking at the ones digit', step: S(1), reveals: ['WHL-7.06'], feedback: 'You only need the ones digit. Which digit is in the ones place?' },
    [M(5)]: { id: M(5), did: 'looked at the first digit, saw it was even, and kept the number', step: S(1), reveals: ['WHL-7.06'], feedback: 'Only the ones digit decides, not the first digit. Which digit is in the ones place?' },
    [M(6)]: { id: M(6), did: 'used a wrong sum rule, for example odd + odd = odd', step: S(3), reveals: ['WHL-7.06'], feedback: 'Two odd numbers make an even number: each has one left over, and the two left-overs pair up. Try 3 + 5.' },
    [M(7)]: { id: M(7), did: 'mixed up the sum rules and the product rules', step: S(3), reveals: ['WHL-7.06'], feedback: 'A sum is odd only when exactly one number is odd. A product is odd only when both are odd. Test with small numbers.' },
  },
  templates: [
    {
      id: `${N}/t-easy-next-even`, band: 'easy', kind: 'plain', wording: 'Write the next even number',
      sample: (rng) => ({ n: sampleOdd(rng, 11, 99) }),
      build({ n }) {
        return { wording: 'Write the next even number', parts: [nextEvenPart(n, `Write the next even number after ${n}.`)] };
      },
    },
    {
      id: `${N}/t-easy-next-odd`, band: 'easy', kind: 'plain', wording: 'Write the next odd number',
      sample: (rng) => ({ n: sampleEven(rng, 11, 99) }),
      build({ n }) {
        return { wording: 'Write the next odd number', parts: [nextOddPart(n, `Write the next odd number after ${n}.`)] };
      },
    },
    {
      id: `${N}/t-easy-sums`, band: 'easy', kind: 'plain', wording: 'How many of these sums are even',
      sample: (rng) => ({ pairs: samplePairs(rng) }),
      build({ pairs }) {
        return { wording: 'How many of these sums are even', parts: [countSumsPart(pairs, `Without adding, how many of these sums are even: ${sumList(pairs)}?`)] };
      },
    },
    {
      id: `${N}/t-easy-tickets`, band: 'easy', kind: 'word', wording: 'Write the next even number',
      sample: (rng) => ({ n: sampleOdd(rng, 101, 999) }),
      build({ n }) {
        return { wording: 'Write the next even number', context: 'tickets', parts: [nextEvenPart(n, `Imagine Wanjiru numbers ${n} match tickets. Write the next even ticket number.`)] };
      },
    },
    {
      id: `${N}/t-std-next-even`, band: 'standard', kind: 'plain', wording: 'Write the next even number',
      sample: (rng) => ({ n: sampleOdd(rng, 1000, 9999) }),
      build({ n }) {
        return { wording: 'Write the next even number', parts: [nextEvenPart(n, `Write the next even number after ${n}.`)] };
      },
    },
    {
      id: `${N}/t-std-products`, band: 'standard', kind: 'plain', wording: 'How many of these products are odd',
      sample: (rng) => ({ pairs: samplePairs(rng) }),
      build({ pairs }) {
        return { wording: 'How many of these products are odd', parts: [countProdsPart(pairs, `Without multiplying, how many of these products are odd: ${prodList(pairs)}?`)] };
      },
    },
    {
      id: `${N}/t-std-largest-below`, band: 'standard', kind: 'plain', wording: 'Write the largest even number smaller than',
      sample: (rng) => ({ n: sampleOdd(rng, 1000, 9999) }),
      build({ n }) {
        return { wording: 'Write the largest even number smaller than', parts: [largestEvenBelowPart(n, `Write the largest even number smaller than ${n}.`)] };
      },
    },
    {
      id: `${N}/t-std-next-odd`, band: 'standard', kind: 'plain', wording: 'Write the next odd number',
      sample: (rng) => ({ n: sampleEven(rng, 1000, 9999) }),
      build({ n }) {
        return { wording: 'Write the next odd number', parts: [nextOddPart(n, `Write the next odd number after ${n}.`)] };
      },
    },
    {
      id: `${N}/t-std-crates`, band: 'standard', kind: 'word', wording: 'How many of these sums are even',
      sample: (rng) => ({ pairs: samplePairs(rng) }),
      build({ pairs }) {
        return { wording: 'How many of these sums are even', context: 'crates', parts: [countSumsPart(pairs, `Imagine a robot sorts crates. Without adding, how many of these sums are even: ${sumList(pairs)}?`)] };
      },
    },
    {
      id: `${N}/t-exam-chain`, band: 'exam', kind: 'plain', wording: 'Write the next even number',
      sample: (rng) => {
        let a = sampleOdd(rng, 11, 99), b = sampleOdd(rng, 11, 99);
        if (a === b) b = a + 2;
        return { a, b };
      },
      build({ a, b }) {
        const s = (a + 1) + (b + 1);
        return {
          wording: 'Write the next even number',
          parts: [
            nextEvenPart(a, `Write the next even number after ${a}.`, { label: '(a)', marks: 1 }),
            nextEvenPart(b, `Write the next even number after ${b}.`, { label: '(b)', marks: 1 }),
            {
              label: '(c)', marks: 1,
              prompt: 'Hence find the sum of your two answers.',
              answer: rat(s), check: rat((a + 1) + (b + 1)),
              why: {
                [S(2)]: `You kept both answers even and added them: ${a + 1} + ${b + 1} = ${s}.`,
                [S(4)]: `You added your two answers: ${a + 1} + ${b + 1} = ${s}.`,
              },
              distractors: take(rat(s), [dd(1, a + 1), dd(1, b + 1), dd(3, a + b)]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-count`, band: 'exam', kind: 'plain', wording: 'How many of these are even or odd',
      sample: (rng) => ({ sums: samplePairs(rng), prods: samplePairs(rng) }),
      build({ sums, prods }) {
        return {
          wording: 'How many of these are even or odd',
          parts: [
            countSumsPart(sums, `Without adding, how many of these sums are even: ${sumList(sums)}?`, { label: '(a)', marks: 2 }),
            countProdsPart(prods, `Without multiplying, how many of these products are odd: ${prodList(prods)}?`, { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-tickets`, band: 'exam', kind: 'word', wording: 'Write the largest even number smaller than',
      sample: (rng) => ({ n: sampleOdd(rng, 1000, 9999) }),
      build({ n }) {
        return {
          wording: 'Write the largest even number smaller than', context: 'match',
          stem: `Imagine a match sells ${n} tickets.`,
          parts: [
            largestEvenBelowPart(n, 'Write the largest even number smaller than the number of tickets.', { label: '(a)', marks: 1 }),
            {
              label: '(b)', marks: 2,
              prompt: 'Hence write the next even number after your answer.',
              answer: rat(n + 1), check: rat(n + 1),
              why: {
                [S(1)]: `You looked at the ones digit: ${n - 1} ends in ${(n - 1) % 10}.`,
                [S(2)]: `You checked the ones digit of ${n + 1}: it ends in ${(n + 1) % 10}.`,
                [S(4)]: `You added 1 to ${n}: ${n + 1}.`,
              },
              distractors: take(rat(n + 1), [dd(5, n - 1), dd(3, n), dd(2, n - 3)]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-pairs`, band: 'exam', kind: 'word', wording: 'Write the next even number',
      sample: (rng) => {
        let a = sampleOdd(rng, 100, 999), b = sampleOdd(rng, 1000, 9999);
        return { a, b };
      },
      build({ a, b }) {
        return {
          wording: 'Write the next even number', context: 'pairs',
          stem: `Imagine ${a} learners line up in twos and ${b} more are waiting.`,
          parts: [
            nextEvenPart(a, `Write the next even number after ${a}.`, { label: '(a)', marks: 1 }),
            largestEvenBelowPart(b, `Write the largest even number smaller than ${b}.`, { label: '(b)', marks: 2 }),
          ],
        };
      },
    },

  ],
};

