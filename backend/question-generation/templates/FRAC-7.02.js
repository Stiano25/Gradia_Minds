// FRAC-7.02 Add fractions and mixed numbers.
// answer = common denominator by LCM (gcd route); check = improper fractions over the product of the denominators.
import { rat } from '../lib/answers.js';

const N = 'FRAC-7.02';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
const lcm2 = (a, b) => (a / gcd(a, b)) * b;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// Number-filled why line for step s1 (common denominator), written from the same numbers the question was built from.
const listWords = (xs) => (xs.length <= 2 ? xs.join(' and ') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
const denomWhy = (items) => {
  const ds = items.map((i) => i.d);
  const L = items.reduce((l, i) => lcm2(l, i.d), 1);
  return { [`${N}/s1`]: `The common denominator of ${listWords(ds)} is ${L}.` };
};
function take(answer, cands, n = 3) {
  const out = [];
  for (const c of cands) {
    if (same(c.value, answer)) continue;
    if (out.some((o) => same(o.value, c.value))) continue;
    out.push(c);
    if (out.length === n) break;
  }
  return out;
}

// an operand is { w, n, d } (whole part, top, bottom)
const show = ({ w, n, d }) => (w ? `${w} ${n}/${d}` : `${n}/${d}`);
function frac(rng, ds, w = 0) {
  const d = rng.pick(ds);
  for (let i = 0; i < 200; i++) {
    const n = rng.int(1, d - 1);
    if (gcd(n, d) === 1) return { w, n, d };
  }
  return { w, n: 1, d };
}

// the sum with its wrong answers (add tops and bottoms, tops not rescaled, only one fraction rescaled;
// plus the whole not carried when the fractions make a whole or more)
function sumPart(items, prompt, extra = {}) {
  const L = items.reduce((l, i) => lcm2(l, i.d), 1);
  const W = items.reduce((s, i) => s + i.w, 0);
  const tops = items.reduce((s, i) => s + i.n * (L / i.d), 0);
  const ans = rat(W * L + tops, L);
  const D = items.reduce((p, i) => p * i.d, 1);
  const T = items.reduce((s, i) => s + (i.w * i.d + i.n) * (D / i.d), 0);
  const check = rat(T, D);
  const sumN = items.reduce((s, i) => s + i.n, 0), sumD = items.reduce((s, i) => s + i.d, 0);
  // The fraction parts make a whole or more: a learner who forgets to carry writes the whole part without
  // the extra whole (2 5/6 + 4 3/8 -> 6 5/24). Only then is there a fourth wrong answer.
  const carry = tops >= L;
  const cands = [
    { value: rat(W * sumD + sumN, sumD), mistake: M(1) },
    { value: rat(W * L + sumN, L), mistake: M(2) },
    ...(carry ? [{ value: rat(W * L + tops - L, L), mistake: M(4) }] : []),
    ...items.map((_, k) => ({
      value: rat(W * L + items.reduce((s, i, j) => s + (j === k ? i.n * (L / i.d) : i.n), 0), L),
      mistake: M(3),
    })),
  ];
  return { ...extra, prompt, answer: ans, check, why: denomWhy(items), distractors: take(ans, cands, carry ? 4 : 3) };
}
const total = (items) => items.reduce((s, i) => s + (i.w * i.d + i.n) / i.d, 0);

// pick two proper fractions where the first denominator is a multiple of the second (not equal)
function multipleDenoms(rng, ds, flipOk = true) {
  const d = rng.pick(ds), k = rng.pick([2, 3]);
  const big = frac(rng, [d * k]), small = frac(rng, [d]);
  return flipOk && rng.int(0, 1) ? [small, big] : [big, small];
}
function coprimeDenoms(rng, ds, minSum = 0) {
  for (let i = 0; i < 500; i++) {
    const a = frac(rng, ds), b = frac(rng, ds);
    if (a.d !== b.d && gcd(a.d, b.d) === 1 && total([a, b]) > minSum) return [a, b];
  }
  return [{ w: 0, n: 1, d: 2 }, { w: 0, n: 1, d: 3 }];
}

export default {
  displayStyle: 'mixed',
  nodeId: N,
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: { id: M(1), did: 'added the tops and added the bottoms', step: S(1), reveals: ['FRAC-7.02'], feedback: 'Pieces of different sizes cannot just be counted together. Is your answer even bigger than the first fraction?' },
    [M(2)]: { id: M(2), did: 'found the common bottom but did not rescale the tops', step: S(2), reveals: ['FRAC-7.01'], feedback: 'When the bottom changes, the top must change too. What do you multiply top and bottom by?' },
    [M(3)]: { id: M(3), did: 'rescaled one fraction but left the other with its old top', step: S(2), reveals: ['FRAC-7.01'], feedback: 'Both fractions need the same bottom. Rewrite the other one too.' },
    [M(4)]: { id: M(4), did: 'added wholes and fractions but did not carry', step: S(4), reveals: ['ROOT-mixed-numbers-to-improper-fractions'], feedback: 'If the fraction part is more than one whole, move the extra whole across.' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-one-multiple`, band: 'easy', kind: 'plain', wording: 'Add',
      sample: (rng) => { const [x, y] = multipleDenoms(rng, [2, 3, 4]); return { x, y }; },
      build({ x, y }) {
        return { wording: 'Add', parts: [sumPart([x, y], `Add ${show(x)} and ${show(y)}.`)] };
      },
    },
    {
      id: `${N}/t-easy-unit-fractions`, band: 'easy', kind: 'plain', wording: 'Find the sum of',
      sample: (rng) => {
        const [a, b] = coprimeDenoms(rng, [2, 3, 4, 5, 6]);
        return { x: { w: 0, n: 1, d: a.d }, y: { w: 0, n: 1, d: b.d } };
      },
      build({ x, y }) {
        return { wording: 'Find the sum of', parts: [sumPart([x, y], `Find the sum of ${show(x)} and ${show(y)}.`)] };
      },
    },
    {
      id: `${N}/t-easy-more-than`, band: 'easy', kind: 'plain', wording: 'What is _ more than _',
      sample: (rng) => { const [x, y] = multipleDenoms(rng, [2, 3, 5], false); return { x, y }; },
      build({ x, y }) {
        return { wording: 'What is _ more than _', parts: [sumPart([x, y], `What is ${show(y)} more than ${show(x)}?`)] };
      },
    },
    {
      id: `${N}/t-easy-mixed-answer`, band: 'easy', kind: 'plain', wording: 'Give the answer as a mixed number',
      sample: (rng) => { const [x, y] = coprimeDenoms(rng, [2, 3, 4, 5], 1); return { x, y }; },
      build({ x, y }) {
        return { wording: 'Give the answer as a mixed number', parts: [sumPart([x, y], `Add ${show(x)} and ${show(y)}. Give your answer as a mixed number.`)] };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-coprime`, band: 'standard', kind: 'plain', wording: 'Find the sum of',
      sample: (rng) => { const [x, y] = coprimeDenoms(rng, [3, 4, 5, 7, 8]); return { x, y }; },
      build({ x, y }) {
        return { wording: 'Find the sum of', parts: [sumPart([x, y], `Find the sum of ${show(x)} and ${show(y)}.`)] };
      },
    },
    {
      id: `${N}/t-std-lcm-needed`, band: 'standard', kind: 'plain', wording: 'Add',
      sample: (rng) => {
        const [a, b] = rng.pick([[4, 6], [6, 8], [6, 9], [4, 10], [8, 12], [6, 10], [10, 15], [12, 8]]);
        const x = frac(rng, [a]), y = frac(rng, [b]);
        return rng.int(0, 1) ? { x, y } : { x: y, y: x };
      },
      build({ x, y }) {
        return { wording: 'Add', parts: [sumPart([x, y], `Add ${show(x)} and ${show(y)}.`)] };
      },
    },
    {
      id: `${N}/t-std-improper`, band: 'standard', kind: 'plain', wording: 'Give the answer as an improper fraction',
      sample: (rng) => {
        for (let i = 0; i < 500; i++) {
          const [a, b] = rng.pick([[4, 6], [6, 8], [6, 9], [4, 10], [8, 12], [6, 10], [3, 4], [5, 6]]);
          const x = frac(rng, [a]), y = frac(rng, [b]);
          if (total([x, y]) > 1) return { x, y };
        }
        return { x: { w: 0, n: 3, d: 4 }, y: { w: 0, n: 5, d: 6 } };
      },
      build({ x, y }) {
        return { wording: 'Give the answer as an improper fraction', parts: [sumPart([x, y], `Add ${show(x)} and ${show(y)}. Give your answer as an improper fraction.`)] };
      },
    },
    {
      id: `${N}/t-std-mixed-no-carry`, band: 'standard', kind: 'plain', wording: 'Add',
      sample: (rng) => {
        for (let i = 0; i < 500; i++) {
          const x = frac(rng, [2, 3, 4, 5, 6], rng.int(1, 4)), y = frac(rng, [2, 3, 4, 5, 6], rng.int(1, 4));
          if (x.d !== y.d && (x.n / x.d + y.n / y.d) < 1) return { x, y };
        }
        return { x: { w: 1, n: 1, d: 2 }, y: { w: 2, n: 1, d: 3 } };
      },
      build({ x, y }) {
        return { wording: 'Add', parts: [sumPart([x, y], `Add ${show(x)} and ${show(y)}.`)] };
      },
    },
    {
      id: `${N}/t-std-mixed-carry`, band: 'standard', kind: 'plain', wording: 'Work out',
      sample: (rng) => {
        for (let i = 0; i < 500; i++) {
          const x = frac(rng, [2, 3, 4, 5, 6, 8], rng.int(1, 4)), y = frac(rng, [3, 4, 5, 6, 8], rng.int(1, 4));
          if (x.d !== y.d && (x.n / x.d + y.n / y.d) > 1) return { x, y };
        }
        return { x: { w: 1, n: 2, d: 3 }, y: { w: 2, n: 3, d: 4 } };
      },
      build({ x, y }) {
        return { wording: 'Work out', parts: [sumPart([x, y], `Work out ${show(x)} + ${show(y)}. Give your answer as a mixed number.`)] };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-three-mixed`, band: 'exam', kind: 'plain', wording: 'Work out',
      sample: () => ({ x: { w: 2, n: 1, d: 2 }, y: { w: 1, n: 1, d: 3 }, z: { w: 0, n: 3, d: 4 } }),
      build({ x, y, z }) {
        return {
          wording: 'Work out',
          parts: [sumPart([x, y, z], `Work out ${show(x)} + ${show(y)} + ${show(z)}, giving your answer as a mixed number.`, { marks: 3 })],
        };
      },
    },
    {
      id: `${N}/t-exam-walk-word`, band: 'exam', kind: 'word', wording: 'How much altogether',
      sample: () => ({ name: 'Grace', x: { w: 0, n: 3, d: 4 }, y: { w: 0, n: 2, d: 3 } }),
      build({ name, x, y }) {
        return {
          wording: 'How much altogether',
          context: 'walk',
          parts: [sumPart([x, y], `${name} walks ${show(x)} km to school, then ${show(y)} km to the shop. How far does ${name} walk altogether? (Leave out the units when you type.)`, { marks: 2 })],
        };
      },
    },
    {
      id: `${N}/t-exam-hence-mixed`, band: 'exam', kind: 'plain', wording: 'Add',
      sample: () => ({ x: { w: 3, n: 5, d: 8 }, y: { w: 2, n: 3, d: 4 }, z: { w: 0, n: 1, d: 2 } }),
      build({ x, y, z }) {
        return {
          wording: 'Add',
          parts: [
            sumPart([x, y], `Add ${show(x)} and ${show(y)}. Give your answer as a mixed number.`, { label: '(a)', marks: 2 }),
            sumPart([x, y, z], `Hence, work out ${show(x)} + ${show(y)} + ${show(z)}.`, { label: '(b)', marks: 1 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-three-proper`, band: 'exam', kind: 'plain', wording: 'Find the sum of',
      sample: (rng) => {
        for (let i = 0; i < 2000; i++) {
          const x = frac(rng, [2, 3, 4, 6, 8]), y = frac(rng, [2, 3, 4, 6, 8]), z = frac(rng, [3, 4, 6, 8, 12]);
          if (new Set([x.d, y.d, z.d]).size < 3) continue;
          const t = total([x, y, z]);
          if (t > 1 && t < 3 && lcm2(lcm2(x.d, y.d), z.d) <= 24) return { x, y, z };
        }
        return { x: { w: 0, n: 1, d: 2 }, y: { w: 0, n: 2, d: 3 }, z: { w: 0, n: 3, d: 4 } };
      },
      build({ x, y, z }) {
        return {
          wording: 'Find the sum of',
          parts: [sumPart([x, y, z], `Find the sum of ${show(x)}, ${show(y)} and ${show(z)}. Give your answer as a mixed number.`, { marks: 3 })],
        };
      },
    },
  ],
};
