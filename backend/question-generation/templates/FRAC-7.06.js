// FRAC-7.06 Multiply mixed numbers.
// answer = change both to improper fractions, multiply tops and bottoms, simplify, mixed;
// check = split each number into whole + fraction and add the four pieces (the "distribute" route).
import { rat } from '../lib/answers.js';
import { top, show, pair, mixedTxt, take, proper, frac, whole, gcd, R } from '../lib/qkit.js';

const N = 'FRAC-7.06';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;
const asOp = (r) => {
  const w = Math.floor(r.n / r.d);
  const n = r.n - w * r.d;
  return n === 0 ? { w, n: 0, d: 1 } : { w, n, d: r.d };
};

function mulMixed(a, b, prompt, extra = {}) {
  const A = rat(top(a), a.d), B = rat(top(b), b.d);
  const ans = R.mul(A, B);
  const check = R.add(
    R.of(a.w * b.w),
    R.add(R.mul(R.of(a.w), rat(b.n, b.d)), R.add(R.mul(R.of(b.w), rat(a.n, a.d)), R.mul(rat(a.n, a.d), rat(b.n, b.d)))),
  );
  const tn = top(a) * top(b), bt = a.d * b.d;
  const g = gcd(tn, bt);
  const why = {
    [S(1)]: `You changed ${show(a)} to ${top(a)}/${a.d} and ${show(b)} to ${top(b)}/${b.d}.`,
    [S(2)]: `You multiplied the tops (${top(a)} × ${top(b)} = ${tn}) and the bottoms (${a.d} × ${b.d} = ${bt}).`,
    [S(3)]:
      g > 1
        ? `You cancelled ${g}: ${tn}/${bt} = ${tn / g}/${bt / g}.`
        : `${tn} and ${bt} share no common factor, so ${pair(ans)} is already simplest.`,
    [S(4)]:
      ans.d === 1
        ? `The answer came to the whole number ${mixedTxt(ans)}, which is bigger than ${show(b)} — multiplying by more than 1 must grow.`
        : ans.n < ans.d
          ? `Your answer ${pair(ans)} is less than 1 whole, so it stays a fraction, and it is smaller than both numbers you started with.`
          : `You wrote ${pair(ans)} as the mixed number ${mixedTxt(ans)}${top(a) > a.d ? ` and checked it is bigger than ${show(b)}` : ''}.`,
  };
  const cands = [
    // multiplied the wholes and the fractions separately
    { value: R.add(R.of(a.w * b.w), rat(a.n * b.n, a.d * b.d)), mistake: M(1) },
    // added the whole to the top when converting (2 1/2 read as 3/2)
    { value: R.mul(rat(a.w + a.n, a.d), rat(b.w + b.n, b.d)), mistake: M(2) },
    // dropped the whole of the second number
    { value: R.mul(A, rat(b.n, b.d)), mistake: M(3) },
    // multiplied the tops but kept one bottom
    { value: rat(tn, a.d), mistake: M(4) },
  ].filter((c) => c.value && c.value.d > 0 && c.value.n !== 0);
  return { ...extra, prompt, answer: ans, check, why, distractors: take(ans, cands) };
}

export default {
  nodeId: N,
  displayStyle: 'mixed',
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: {
      id: M(1),
      did: 'multiplied the whole parts and left the fractions out',
      step: S(1),
      reveals: [N],
      feedback: 'The answer must be bigger than either number you started with. Did yours grow? Change both to improper fractions first.',
    },
    [M(2)]: {
      id: M(2),
      did: 'added the whole number to the top when converting',
      step: S(1),
      reveals: ['ROOT-mixed-numbers-to-improper-fractions'],
      feedback: 'A mixed number counts pieces of the same size. How many halves are in 2 wholes? Whole × bottom + top gives the count.',
    },
    [M(3)]: {
      id: M(3),
      did: 'dropped the whole part of the second number',
      step: S(1),
      reveals: [N],
      feedback: 'Both numbers must be changed, not just the first. How many thirds are in the second number?',
    },
    [M(4)]: {
      id: M(4),
      did: 'multiplied the tops but kept one bottom',
      step: S(2),
      reveals: ['FRAC-7.05'],
      feedback: 'That answer is far too big. Multiply the bottoms as well as the tops.',
    },
  },
  templates: [
    // ---- easy ----
    {
      id: `${N}/t-easy-mixed-times-whole`,
      band: 'easy',
      kind: 'plain',
      wording: 'Work out',
      sample: (rng) => ({ a: frac(rng, [2, 3, 4], rng.int(1, 2)), b: whole(rng.int(2, 4)) }),
      build({ a, b }) {
        return { wording: 'Work out', parts: [mulMixed(a, b, `Work out ${show(a)} × ${show(b)}. Type the answer.`)] };
      },
    },
    {
      id: `${N}/t-easy-one-and-a-half`,
      band: 'easy',
      kind: 'plain',
      wording: 'Multiply',
      sample: (rng) => ({ a: { w: 1, n: 1, d: 2 }, b: frac(rng, [2, 3, 4], 1) }),
      build({ a, b }) {
        return { wording: 'Multiply', parts: [mulMixed(a, b, `Multiply ${show(a)} by ${show(b)}. Type the answer.`)] };
      },
    },
    {
      id: `${N}/t-easy-mixed-times-unit`,
      band: 'easy',
      kind: 'plain',
      wording: 'Find the product',
      sample: (rng) => {
        for (let i = 0; i < 200; i++) {
          const a = { w: rng.int(1, 2), n: 1, d: rng.pick([2, 3, 4]) };
          const b = { w: 0, n: 1, d: rng.pick([2, 3]) };
          if (top(a) * b.n === a.d * b.d) continue;
          return { a, b };
        }
        return { a: { w: 1, n: 1, d: 2 }, b: { w: 0, n: 1, d: 2 } };
      },
      build({ a, b }) {
        return { wording: 'Find the product', parts: [mulMixed(a, b, `Find the product of ${show(a)} and ${show(b)}. Type the answer.`)] };
      },
    },
    {
      id: `${N}/t-easy-jug-word`,
      band: 'easy',
      kind: 'word',
      wording: 'How many litres',
      sample: (rng) => ({ a: frac(rng, [2, 3, 4], rng.int(1, 2)), b: whole(rng.int(2, 3)) }),
      build({ a, b }) {
        return {
          wording: 'How many litres',
          context: `jug-${a.w}-${a.n}${a.d}-${b.w}`,
          stem: `Imagine a jug holds ${show(a)} litres of milk.`,
          parts: [mulMixed(a, b, `How many litres are in ${b.w} jugs? Type the answer in litres.`)],
        };
      },
    },
    // ---- standard ----
    {
      id: `${N}/t-std-plain`,
      band: 'standard',
      kind: 'plain',
      wording: 'Work out',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const a = frac(rng, [2, 3, 4, 5], rng.int(1, 2));
          const b = frac(rng, [2, 3, 4, 5], rng.int(1, 2));
          if (a.d === 1 || b.d === 1) continue;
          if (a.n === 1 && b.n === 1 && a.w === 1 && b.w === 1) continue;
          return { a, b };
        }
        return { a: { w: 2, n: 1, d: 2 }, b: { w: 1, n: 2, d: 3 } };
      },
      build({ a, b }) {
        return {
          wording: 'Work out',
          parts: [mulMixed(a, b, `Work out ${show(a)} × ${show(b)}. Give the answer in its simplest form.`)],
        };
      },
    },
    {
      id: `${N}/t-std-area-word`,
      band: 'standard',
      kind: 'word',
      wording: 'What is the area',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const a = frac(rng, [2, 3, 4], rng.int(1, 2));
          const b = frac(rng, [2, 3, 5], rng.int(1, 3));
          if (a.w === b.w && a.n === b.n && a.d === b.d) continue;
          return { a, b };
        }
        return { a: { w: 2, n: 1, d: 4 }, b: { w: 1, n: 2, d: 3 } };
      },
      build({ a, b }) {
        return {
          wording: 'What is the area',
          context: `mat-${a.w}${a.n}${a.d}-${b.w}${b.n}${b.d}`,
          stem: `Imagine a mat is ${show(a)} metres long and ${show(b)} metres wide.`,
          parts: [mulMixed(a, b, 'What is the area of the mat? Type the answer in square metres.')],
        };
      },
    },
    {
      id: `${N}/t-std-whole-times-mixed`,
      band: 'standard',
      kind: 'plain',
      wording: 'Work out',
      sample: (rng) => ({ a: whole(rng.int(3, 6)), b: frac(rng, [2, 3, 4], rng.int(1, 3)) }),
      build({ a, b }) {
        return { wording: 'Work out', parts: [mulMixed(a, b, `Work out ${show(a)} × ${show(b)}. Type the answer.`)] };
      },
    },
    {
      id: `${N}/t-std-vegetable-word`,
      band: 'standard',
      kind: 'word',
      wording: 'How many square metres',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const a = frac(rng, [2, 3, 4], rng.int(1, 3));
          const b = proper(rng, [2, 3, 4, 5]);
          if (b.n === 1) continue;
          return { a, b };
        }
        return { a: { w: 2, n: 1, d: 2 }, b: { w: 0, n: 3, d: 4 } };
      },
      build({ a, b }) {
        return {
          wording: 'How many square metres',
          context: `vegetable-${a.w}${a.n}${a.d}-${b.n}${b.d}`,
          stem: `Imagine a garden bed is ${show(a)} metres long and 1 metre wide, and ${show(b)} of it is planted with vegetables.`,
          parts: [mulMixed(a, b, 'How many square metres of the bed have vegetables? Type the answer.')],
        };
      },
    },
    {
      id: `${N}/t-std-recipe-word`,
      band: 'standard',
      kind: 'word',
      wording: 'How many cups',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const a = frac(rng, [2, 3, 4], rng.int(1, 2));
          const b = frac(rng, [2, 3, 4], rng.int(1, 2));
          if (a.w === 1 && b.w === 1 && a.n === 1 && b.n === 1 && a.d === 2 && b.d === 2) continue;
          return { a, b };
        }
        return { a: { w: 1, n: 1, d: 2 }, b: { w: 2, n: 1, d: 2 } };
      },
      build({ a, b }) {
        return {
          wording: 'How many cups',
          context: `recipe-${a.w}${a.n}${a.d}-${b.w}${b.n}${b.d}`,
          stem: `Imagine a recipe uses ${show(a)} cups of flour for one cake.`,
          parts: [mulMixed(a, b, `How many cups of flour are needed for ${show(b)} cakes? Type the answer.`)],
        };
      },
    },
    // ---- exam ----
    {
      id: `${N}/t-exam-garden-word`,
      band: 'exam',
      kind: 'word',
      wording: 'How much fertiliser',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const a = frac(rng, [2, 3, 4], rng.int(2, 3));
          const b = frac(rng, [2, 3, 4], rng.int(1, 2));
          const c = frac(rng, [2, 3, 4], 1);
          if (a.d === 1 || b.d === 1) continue;
          return { a, b, c };
        }
        return { a: { w: 3, n: 1, d: 3 }, b: { w: 2, n: 1, d: 4 }, c: { w: 1, n: 1, d: 2 } };
      },
      build({ a, b, c }) {
        const area = R.mul(rat(top(a), a.d), rat(top(b), b.d));
        return {
          wording: 'How much fertiliser',
          context: `garden-${a.w}${a.n}${a.d}-${b.w}${b.n}${b.d}`,
          stem: `Imagine a garden bed is ${show(a)} metres long and ${show(b)} metres wide. Each square metre needs ${show(c)} kg of fertiliser.`,
          parts: [
            { label: '(a)', marks: 2, ...mulMixed(a, b, 'What is the area of the bed? Type the answer in square metres.') },
            {
              label: '(b)',
              marks: 2,
              ...mulMixed(asOp(area), c, 'How much fertiliser is needed for the whole bed? Type the answer in kg.'),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-flour-word`,
      band: 'exam',
      kind: 'word',
      wording: 'What is the total mass',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const a = frac(rng, [2, 3, 4], rng.int(1, 3));
          const b = whole(rng.int(2, 4));
          const c = frac(rng, [2, 3, 4], rng.int(1, 2));
          if (a.d === 1) continue;
          return { a, b, c };
        }
        return { a: { w: 2, n: 1, d: 2 }, b: { w: 3, n: 0, d: 1 }, c: { w: 1, n: 1, d: 2 } };
      },
      build({ a, b, c }) {
        const oneBag = R.mul(rat(top(a), a.d), rat(top(b), b.d));
        return {
          wording: 'What is the total mass',
          context: `flour-${a.w}${a.n}${a.d}-${b.w}-${c.w}${c.n}${c.d}`,
          stem: `Imagine each bag of maize flour has a mass of ${show(a)} kg.`,
          parts: [
            { label: '(a)', marks: 2, ...mulMixed(a, b, `What is the mass of ${show(b)} bags? Type the answer in kg.`) },
            {
              label: '(b)',
              marks: 2,
              ...mulMixed(asOp(oneBag), c, `A shop instead buys ${show(c)} times the mass of those ${show(b)} bags. What mass is that? Type the answer in kg.`),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-wall-word`,
      band: 'exam',
      kind: 'word',
      wording: 'How many litres of paint',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const a = frac(rng, [2, 3, 4], rng.int(1, 2));
          const b = frac(rng, [2, 3, 4], rng.int(1, 2));
          const c = proper(rng, [2, 3, 4]);
          if (a.d === 1 || b.d === 1) continue;
          if (a.w === 1 && b.w === 1 && a.n === 1 && b.n === 1) continue;
          return { a, b, c };
        }
        return { a: { w: 2, n: 1, d: 4 }, b: { w: 1, n: 1, d: 2 }, c: { w: 0, n: 2, d: 3 } };
      },
      build({ a, b, c }) {
        const area = R.mul(rat(top(a), a.d), rat(top(b), b.d));
        return {
          wording: 'How many litres of paint',
          context: `wall-${a.w}${a.n}${a.d}-${b.w}${b.n}${b.d}`,
          stem: `Imagine a wall is ${show(a)} metres high and ${show(b)} metres wide. Each square metre needs ${show(c)} litre of paint.`,
          parts: [
            { label: '(a)', marks: 2, ...mulMixed(a, b, 'What is the area of the wall? Type the answer in square metres.') },
            {
              label: '(b)',
              marks: 2,
              ...mulMixed(asOp(area), c, 'How many litres of paint are needed for the wall? Type the answer in litres.'),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-bean-word`,
      band: 'exam',
      kind: 'word',
      wording: 'How many acres',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const a = frac(rng, [2, 3, 4], rng.int(1, 3));
          const b = proper(rng, [2, 3, 4]);
          const c = proper(rng, [2, 3, 4]);
          if (a.d === 1 || b.n === 1 || c.n === 1) continue;
          return { a, b, c };
        }
        return { a: { w: 2, n: 1, d: 2 }, b: { w: 0, n: 3, d: 4 }, c: { w: 0, n: 2, d: 3 } };
      },
      build({ a, b, c }) {
        const beans = R.mul(rat(top(a), a.d), rat(top(b), b.d));
        return {
          wording: 'How many acres',
          context: `bean-${a.w}${a.n}${a.d}-${b.n}${b.d}-${c.n}${c.d}`,
          stem: `Imagine a farmer has ${show(a)} acres of land and plants ${show(b)} of it with beans.`,
          parts: [
            { label: '(a)', marks: 2, ...mulMixed(a, b, 'How many acres are planted with beans? Type the answer in acres.') },
            {
              label: '(b)',
              marks: 2,
              ...mulMixed(asOp(beans), c, `The farmer also plants ${show(c)} of the bean land with maize. How many acres is that? Type the answer in acres.`),
            },
          ],
        };
      },
    },
  ],
};
