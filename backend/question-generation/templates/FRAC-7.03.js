// FRAC-7.03 Subtract fractions and mixed numbers.
// answer = rewrite both over the LCM and subtract the tops; check = the multiply-the-bottoms route.
import { rat } from '../lib/answers.js';
import { lcm2, top, show, pair, mixedTxt, take, proper, frac, gcd, R, denomWhy } from '../lib/qkit.js';

const N = 'FRAC-7.03';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;
const asOp = (r) => ({ w: 0, n: r.n, d: r.d });
const valOf = (o) => rat(top(o), o.d);
// put the bigger amount first, since a subtraction of these two must not go below zero
const biggerFirst = (x, y) => (top(x) * y.d - top(y) * x.d > 0 ? [x, y] : [y, x]);


function subPart(x, y, prompt, extra = {}) {
  const X = valOf(x), Y = valOf(y);
  const ans = R.sub(X, Y);
  const L = lcm2(x.d, y.d);
  const nx = top(x) * (L / x.d), ny = top(y) * (L / y.d);
  const check = rat(top(x) * y.d - top(y) * x.d, x.d * y.d);
  // a rewrite is only worth showing when it changes how the fraction is written
  const same = (o, n) => (show(o) === `${n}/${L}` ? '' : `${show(o)} = ${n}/${L}. `);
  const take2 = `${nx}/${L} - ${ny}/${L} = ${nx - ny}/${L}`;
  const why = {
    [S(1)]: denomWhy([x, y]),
    [S(2)]: x.d === y.d
      ? `The bottoms already match, so both tops stay as they are: ${nx}/${L} and ${ny}/${L}.`
      : x.d === L
        ? `${show(x)} already had ${L} on the bottom, so you rewrote only ${show(y)} as ${ny}/${L}.`
        : y.d === L
          ? `${show(y)} already had ${L} on the bottom, so you rewrote only ${show(x)} as ${nx}/${L}.`
          : `You rewrote ${show(x)} as ${nx}/${L} and ${show(y)} as ${ny}/${L}.`,
    [S(3)]: `${same(x, nx)}${same(y, ny)}Then ${take2}.`,
    [S(4)]: `${nx - ny}/${L}` === mixedTxt(ans)
      ? `${take2}, already in its simplest form.`
      : `${take2}, which simplifies to ${mixedTxt(ans)}.`,
  };
  const m1 = x.d !== y.d ? rat(Math.abs(top(x) - top(y)), Math.abs(x.d - y.d)) : null;
  const cands = [
    { value: m1, mistake: M(1) },
    { value: rat(Math.abs(x.n - y.n), L), mistake: M(2) },
    { value: rat(Math.abs(nx - y.n), L), mistake: M(3) },
    { value: R.add(X, Y), mistake: M(4) },
    // typed only the difference of the tops, with no bottom at all
    { value: rat(Math.abs(x.n - y.n)), mistake: M(2) },
  ].filter((c) => c.value && c.value.d > 0 && c.value.n !== 0);
  return { ...extra, prompt, answer: ans, check, why, distractors: take(ans, cands) };
}

// Add a difference back to the amount that was taken away (the "check your answer" part).
function addBackPart(ans, y, target, prompt, extra = {}) {
  const A = R.add(ans, valOf(y));
  const check = valOf(target);
  const L = lcm2(ans.d, y.d);
  const na = ans.n * (L / ans.d), ny = top(y) * (L / y.d);
  const same = (o, n) => (show(o) === `${n}/${L}` ? '' : `${show(o)} = ${n}/${L}. `);
  const add2 = `${na}/${L} + ${ny}/${L} = ${na + ny}/${L}`;
  const why = {
    [S(1)]: denomWhy([asOp(ans), y]),
    [S(2)]: `You rewrote both over ${L}ths: ${na}/${L} and ${ny}/${L}.`,
    [S(3)]: `${same(asOp(ans), na)}${same(y, ny)}Then ${add2}.`,
    [S(4)]: `${add2}${`${na + ny}/${L}` === mixedTxt(A) ? '' : `, which is ${mixedTxt(A)}`}: the amount you started with.`,
  };
  const cands = [
    { value: rat(na + y.n, L), mistake: M(3) },
    { value: R.add(ans, R.of(y.n)), mistake: M(2) },
  ];
  return { ...extra, prompt, answer: A, check, why, distractors: take(A, cands) };
}

export default {
  nodeId: N,
  displayStyle: 'mixed',
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: {
      id: M(1),
      did: 'subtracted the tops and subtracted the bottoms',
      step: S(1),
      reveals: ['FRAC-7.02'],
      feedback: 'Do not take away the bottoms. The bottom names the size of the pieces. Make the bottoms the same, then take away the tops.',
    },
    [M(2)]: {
      id: M(2),
      did: 'did not change the tops to match the common bottom',
      step: S(2),
      reveals: ['FRAC-7.01'],
      feedback: 'Write both fractions with the same bottom. Change each top to match. Keep that bottom in your answer.',
    },
    [M(3)]: {
      id: M(3),
      did: 'changed the top of one fraction but not the other',
      step: S(2),
      reveals: ['FRAC-7.01'],
      feedback: 'Both fractions need the same bottom. Change the top of each fraction to match it.',
    },
    [M(4)]: {
      id: M(4),
      did: 'added instead of subtracting',
      step: S(3),
      reveals: [N],
      feedback: 'This question asks you to take away. The answer must be smaller than the amount you started with.',
    },
  },
  templates: [
    // ---- easy ----
    {
      id: `${N}/t-easy-same-bottom`,
      band: 'easy',
      kind: 'plain',
      wording: 'Subtract',
      sample: (rng) => {
        const d = rng.pick([5, 6, 7, 8, 10]);
        for (let i = 0; i < 200; i++) {
          const a = rng.int(2, d - 1), b = rng.int(1, a - 1);
          if (gcd(a, d) === 1 && gcd(b, d) === 1) return { x: { w: 0, n: a, d }, y: { w: 0, n: b, d } };
        }
        return { x: { w: 0, n: 5, d: 6 }, y: { w: 0, n: 1, d: 6 } };
      },
      build({ x, y }) {
        return { wording: 'Subtract', parts: [subPart(x, y, `Subtract ${show(y)} from ${show(x)}. Type the answer.`)] };
      },
    },
    {
      id: `${N}/t-easy-one-multiple`,
      band: 'easy',
      kind: 'plain',
      wording: 'What is ... less than',
      sample: (rng) => {
        for (let i = 0; i < 200; i++) {
          const k = rng.pick([2, 3]);
          const [x, y] = biggerFirst(proper(rng, [rng.pick([2, 3, 4, 5]) * k]), proper(rng, [rng.pick([2, 3, 4, 5])]));
          if (top(x) * y.d !== top(y) * x.d && lcm2(x.d, y.d) === Math.max(x.d, y.d) && y.n !== 1) return { x, y };
        }
        return { x: { w: 0, n: 3, d: 4 }, y: { w: 0, n: 1, d: 2 } };
      },
      build({ x, y }) {
        return {
          wording: 'What is ... less than',
          parts: [subPart(x, y, `What is ${show(y)} less than ${show(x)}? Type the answer.`)],
        };
      },
    },
    {
      id: `${N}/t-easy-take-away`,
      band: 'easy',
      kind: 'plain',
      wording: 'Take away',
      sample: (rng) => {
        for (let i = 0; i < 200; i++) {
          const y = { w: 0, n: 1, d: rng.pick([2, 3, 4]) };
          const [x, yy] = biggerFirst(proper(rng, [y.d * rng.pick([2, 3])]), y);
          if (top(x) * yy.d !== top(yy) * x.d) return { x, y: yy };
        }
        return { x: { w: 0, n: 5, d: 6 }, y: { w: 0, n: 1, d: 2 } };
      },
      build({ x, y }) {
        return { wording: 'Take away', parts: [subPart(x, y, `Take away ${show(y)} from ${show(x)}. Type the answer.`)] };
      },
    },
    {
      id: `${N}/t-easy-cloth-word`,
      band: 'easy',
      kind: 'word',
      wording: 'How much is left',
      sample: (rng) => {
        const d = rng.pick([4, 5, 6, 8]);
        for (let i = 0; i < 200; i++) {
          const a = rng.int(3, d - 1), b = rng.int(1, a - 1);
          if (gcd(a, d) === 1 && gcd(b, d) === 1) return { x: { w: 0, n: a, d }, y: { w: 0, n: b, d } };
        }
        return { x: { w: 0, n: 5, d: 6 }, y: { w: 0, n: 1, d: 6 } };
      },
      build({ x, y }) {
        return {
          wording: 'How much is left',
          context: `cloth-${x.n}-${x.d}-${y.n}`,
          stem: `Imagine a tailor has ${show(x)} of a metre of cloth and uses ${show(y)} of a metre to sew a shirt.`,
          parts: [subPart(x, y, 'How much cloth is left? Type the answer in metres.')],
        };
      },
    },
    // ---- standard ----
    {
      id: `${N}/t-std-coprime`,
      band: 'standard',
      kind: 'plain',
      wording: 'Find the difference between',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const [x, y] = biggerFirst(proper(rng, [3, 4, 5, 6, 7, 8]), proper(rng, [3, 4, 5, 6, 7, 8]));
          if (lcm2(x.d, y.d) !== x.d * y.d) continue;
          if (x.n === y.n) continue;
          return { x, y };
        }
        return { x: { w: 0, n: 3, d: 4 }, y: { w: 0, n: 1, d: 3 } };
      },
      build({ x, y }) {
        return {
          wording: 'Find the difference between',
          parts: [subPart(x, y, `Find the difference between ${show(x)} and ${show(y)}. Type the answer.`)],
        };
      },
    },
    {
      id: `${N}/t-std-lcm-needed`,
      band: 'standard',
      kind: 'plain',
      wording: 'Subtract',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const ds = [4, 6, 8, 9, 10, 12];
          const [x, y] = biggerFirst(proper(rng, ds), proper(rng, ds));
          if (x.d === y.d || x.n === y.n) continue;
          if (lcm2(x.d, y.d) > 36) continue;
          return { x, y };
        }
        return { x: { w: 0, n: 5, d: 6 }, y: { w: 0, n: 3, d: 8 } };
      },
      build({ x, y }) {
        return {
          wording: 'Subtract',
          parts: [subPart(x, y, `Subtract ${show(y)} from ${show(x)}. Give your answer in its simplest form.`)],
        };
      },
    },
    {
      id: `${N}/t-std-mixed-borrow`,
      band: 'standard',
      kind: 'plain',
      wording: 'Give the answer as a mixed number',
      sample: (rng) => {
        const ds = [2, 3, 4, 5];
        for (let i = 0; i < 400; i++) {
          const x = frac(rng, ds, rng.int(2, 5));
          const y = frac(rng, ds, rng.int(1, x.w - 1));
          if (x.d === y.d) continue;
          if (top(x) * y.d <= top(y) * x.d) continue;
          if (x.n * y.d >= y.n * x.d) continue; // the fraction part is too small, so a whole is borrowed
          // asking for a mixed number only makes sense when the answer reaches one whole
          if (top(x) * y.d - top(y) * x.d <= x.d * y.d) continue;
          return { x, y };
        }
        return { x: { w: 3, n: 1, d: 4 }, y: { w: 1, n: 2, d: 3 } };
      },
      build({ x, y }) {
        return {
          wording: 'Give the answer as a mixed number',
          parts: [subPart(x, y, `Work out ${show(x)} take away ${show(y)}. Give the answer as a mixed number.`)],
        };
      },
    },
    {
      id: `${N}/t-std-mixed-minus-fraction`,
      band: 'standard',
      kind: 'plain',
      wording: 'Take away',
      sample: (rng) => {
        const ds = [2, 3, 4, 5, 6];
        for (let i = 0; i < 400; i++) {
          const x = frac(rng, ds, rng.int(2, 4));
          const y = proper(rng, ds);
          if (x.d === y.d) continue;
          if (x.n * y.d >= y.n * x.d) continue;
          return { x, y };
        }
        return { x: { w: 2, n: 1, d: 4 }, y: { w: 0, n: 2, d: 3 } };
      },
      build({ x, y }) {
        return {
          wording: 'Take away',
          parts: [subPart(x, y, `What is ${show(x)} take away ${show(y)}? Type the answer.`)],
        };
      },
    },
    {
      id: `${N}/t-std-pizza-word`,
      band: 'standard',
      kind: 'word',
      wording: 'How much is left',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const ds = [3, 4, 5, 6, 8];
          const [x, y] = biggerFirst(proper(rng, ds), proper(rng, ds));
          if (x.d === y.d || x.n === y.n) continue;
          return { x, y };
        }
        return { x: { w: 0, n: 2, d: 3 }, y: { w: 0, n: 1, d: 4 } };
      },
      build({ x, y }) {
        return {
          wording: 'How much is left',
          context: `fuel-${x.n}${x.d}-${y.n}${y.d}`,
          stem: `Imagine a car's tank is ${show(x)} full and a trip uses ${show(y)} of a tank.`,
          parts: [subPart(x, y, 'How much fuel is left in the tank? Give the answer as a fraction.')],
        };
      },
    },
    // ---- exam ----
    {
      id: `${N}/t-exam-tank-word`,
      band: 'exam',
      kind: 'word',
      wording: 'How much is left',
      sample: () => ({ a: { w: 6, n: 1, d: 4 }, b: { w: 2, n: 1, d: 2 }, c: { w: 1, n: 2, d: 3 } }),
      build({ a, b, c }) {
        const left = R.sub(valOf(a), valOf(b));
        return {
          wording: 'How much is left',
          context: 'tank-njeri',
          stem: 'Imagine a tank has 6 1/4 litres of water.',
          parts: [
            {
              label: '(a)',
              marks: 2,
              ...subPart(a, b, 'Njeri uses 2 1/2 litres to water the plants. How much water is left? Type the answer in litres.'),
            },
            {
              label: '(b)',
              marks: 2,
              ...subPart(asOp(left), c, 'She then uses 1 2/3 litres to wash clothes. How much water is left now? Type the answer in litres.'),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-rover-word`,
      band: 'exam',
      kind: 'word',
      wording: 'How much is left',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const [x, y] = biggerFirst(proper(rng, [3, 4, 5, 6]), proper(rng, [3, 4, 5, 6]));
          if (top(x) * y.d === top(y) * x.d) continue;
          const left = R.sub(valOf(x), valOf(y));
          const z = proper(rng, [3, 4, 6]);
          if (R.sub(left, valOf(z)).n <= 0) continue;
          return { x, y, z };
        }
        return { x: { w: 0, n: 5, d: 6 }, y: { w: 0, n: 1, d: 4 }, z: { w: 0, n: 1, d: 3 } };
      },
      build({ x, y, z }) {
        const left = R.sub(valOf(x), valOf(y));
        return {
          wording: 'How much is left',
          context: `rover-drive-${show(x)}-${show(y)}`,
          stem: `Imagine a rover's battery is ${show(x)} full and a climb uses ${show(y)} of the battery.`,
          parts: [
            { label: '(a)', marks: 2, ...subPart(x, y, 'How much of the battery is left after the climb? Give the answer as a fraction.') },
            {
              label: '(b)',
              marks: 2,
              ...subPart(asOp(left), z, `The rover then uses another ${show(z)} of the battery. How much is left now?`),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-mixed-borrow`,
      band: 'exam',
      kind: 'plain',
      wording: 'Give the answer as a mixed number',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const a = frac(rng, [2, 3, 4], rng.int(3, 5));
          const b = frac(rng, [2, 3, 4], rng.int(1, a.w - 1));
          if (a.d === b.d || a.n * b.d >= b.n * a.d) continue;
          return { a, b };
        }
        return { a: { w: 5, n: 1, d: 4 }, b: { w: 2, n: 5, d: 6 } };
      },
      build({ a, b }) {
        return {
          wording: 'Give the answer as a mixed number',
          parts: [
            {
              marks: 3,
              ...subPart(a, b, `Work out ${show(a)} take away ${show(b)}. Borrow a whole if you need to.`),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-check-back`,
      band: 'exam',
      kind: 'plain',
      wording: 'Subtract',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const [x, y] = biggerFirst(proper(rng, [3, 4, 5, 6, 7, 8]), proper(rng, [3, 4, 5, 6, 7, 8]));
          if (lcm2(x.d, y.d) !== x.d * y.d) continue;
          if (top(x) * y.d === top(y) * x.d) continue;
          return { x, y };
        }
        return { x: { w: 0, n: 7, d: 8 }, y: { w: 0, n: 2, d: 3 } };
      },
      build({ x, y }) {
        const ans = R.sub(valOf(x), valOf(y));
        return {
          wording: 'Subtract',
          parts: [
            {
              label: '(a)',
              marks: 1,
              ...subPart(x, y, `Work out ${show(x)} minus ${show(y)}. Give your answer in its simplest form.`),
            },
            { label: '(b)', marks: 2, ...addBackPart(ans, y, x, `Add your answer to (a) to ${show(y)}. Type the total.`) },
          ],
        };
      },
    },
  ],
};
