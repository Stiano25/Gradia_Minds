// FRAC-7.07 Reciprocal of a fraction.
// answer = swap top and bottom (a whole number is written over 1 first); check = 1 ÷ the number.
import { rat } from '../lib/answers.js';
import { top, show, pair, mixedTxt, take, proper, frac, whole, unit, gcd, R } from '../lib/qkit.js';

const N = 'FRAC-7.07';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

// One reciprocal question. a may be a proper fraction, an improper fraction or a whole number.
function recip(a, prompt, extra = {}) {
  const A = rat(top(a), a.d);
  const ans = R.inv(A);
  const g = gcd(ans.n, ans.d);
  const check = rat(ans.n / g, ans.d / g);
  const isWhole = a.n === 0 || a.d === 1;
  const improper = `${top(a)}/${a.d}`;
  const why = {
    [S(1)]: isWhole
      ? `You swapped ${show(a)} written over 1: the 1 went to the top and ${top(a)} went to the bottom.`
      : `You swapped the top ${top(a)} and the bottom ${a.d} to get ${pair(ans)}.`,
    [S(2)]: isWhole
      ? `You wrote the whole number ${show(a)} over 1 first, then swapped.`
      : a.w > 0
        ? `You wrote ${show(a)} as the improper fraction ${improper} first, then swapped.`
        : `There was no whole number here, so you swapped the top and the bottom straight away.`,
    [S(3)]: `You checked by multiplying: ${show(a)} × ${pair(ans)} = 1.`,
    [S(4)]:
      !isWhole && top(a) === 1
        ? `The reciprocal of 1/${a.d} is the whole number ${a.d}, so no fraction is left.`
        : ans.d === 1
          ? `The reciprocal came out as the whole number ${pair(ans)}.`
          : `You wrote the reciprocal as ${pair(ans)}${ans.n > ans.d ? `, which is ${mixedTxt(ans)} as a mixed number` : ''}.`,
  };
  const cands = [
    // did not flip: wrote the same number again
    { value: A, mistake: M(1) },
    // changed the sign instead of flipping
    { value: R.neg(A), mistake: M(2) },
    // took 1 minus the fraction (the rest of the whole)
    { value: R.sub(rat(1), A), mistake: M(3) },
    // put 1 over the top only (whole numbers: put the number over itself)
    { value: isWhole ? rat(A.n, A.n) : rat(1, A.n), mistake: M(4) },
  ].filter((c) => c.value && c.value.d > 0 && c.value.n !== 0 && (c.mistake !== M(3) || A.n < A.d));
  return { ...extra, prompt, answer: ans, check, why, distractors: take(ans, cands) };
}

// The lesson's check: the number times its reciprocal must be exactly 1.
function oneCheck(a, prompt, extra = {}) {
  const A = rat(top(a), a.d);
  const inv = R.inv(A);
  const why = {
    [S(1)]: `The reciprocal of ${show(a)} is ${pair(inv)}: you swapped the top and the bottom.`,
    [S(2)]: `Both numbers are fractions here, so nothing had to be written over 1.`,
    [S(3)]: `You multiplied ${show(a)} by its reciprocal ${pair(inv)} and got 1.`,
    [S(4)]: `The product is exactly the whole number 1, which is the test for a reciprocal.`,
  };
  const cands = [
    { value: R.mul(A, A), mistake: M(1) },
    { value: R.mul(A, R.neg(A)), mistake: M(2) },
    { value: R.mul(A, R.sub(rat(1), A)), mistake: M(3) },
    { value: R.mul(A, rat(1, A.n)), mistake: M(4) },
  ].filter((c) => c.value && c.value.d > 0 && c.value.n !== 0);
  return { ...extra, prompt, answer: rat(1), check: rat(A.d, A.d), why, distractors: take(rat(1), cands) };
}

export default {
  nodeId: N,
  displayStyle: 'mixed',
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: {
      id: M(1),
      did: 'did not flip (used the same number again)',
      step: S(1),
      reveals: [N],
      feedback: 'A number times its reciprocal gives exactly one. Swap the top and the bottom to find the reciprocal.',
    },
    [M(2)]: {
      id: M(2),
      did: 'changed the sign instead of flipping',
      step: S(3),
      reveals: [N],
      feedback: 'A reciprocal keeps the sign. A number times its reciprocal gives one.',
    },
    [M(3)]: {
      id: M(3),
      did: 'took the fraction away from one (the other part of a whole)',
      step: S(3),
      reveals: [N],
      feedback: 'A reciprocal is not what is left of one whole. A number times its reciprocal gives one.',
    },
    [M(4)]: {
      id: M(4),
      did: 'did not swap both the top and the bottom',
      step: S(1),
      reveals: ['FRAC-7.05'],
      feedback: 'Both numbers move: the top goes to the bottom and the bottom goes to the top. Write a whole number over one first.',
    },
  },
  templates: [
    // ---- easy ----
    {
      id: `${N}/t-easy-plain`,
      band: 'easy',
      kind: 'plain',
      wording: 'Find the reciprocal',
      sample: (rng) => ({ a: proper(rng, [3, 4, 5, 6]) }),
      build({ a }) {
        return { wording: 'Find the reciprocal', parts: [recip(a, `Find the reciprocal of ${show(a)}. Type the answer.`)] };
      },
    },
    {
      id: `${N}/t-easy-unit`,
      band: 'easy',
      kind: 'plain',
      wording: 'Write the reciprocal',
      sample: (rng) => ({ a: unit(rng.pick([2, 3, 4, 5, 6, 8, 10])) }),
      build({ a }) {
        return {
          wording: 'Write the reciprocal',
          parts: [recip(a, `Write the reciprocal of ${show(a)}. Type the answer.`)],
        };
      },
    },
    {
      id: `${N}/t-easy-whole`,
      band: 'easy',
      kind: 'plain',
      wording: 'Find the reciprocal',
      sample: (rng) => ({ a: whole(rng.int(2, 9)) }),
      build({ a }) {
        return {
          wording: 'Find the reciprocal',
          parts: [recip(a, `Find the reciprocal of ${show(a)}. Type the answer as a fraction.`)],
        };
      },
    },
    {
      id: `${N}/t-easy-jug-word`,
      band: 'easy',
      kind: 'word',
      wording: 'How many jugs',
      sample: (rng) => ({ a: unit(rng.pick([2, 3, 4, 5, 6])) }),
      build({ a }) {
        return {
          wording: 'How many jugs',
          context: `jug-unit-${a.d}`,
          stem: `Imagine a small jug holds ${show(a)} of a litre.`,
          parts: [
            recip(
              a,
              `The reciprocal of ${show(a)} tells how many jugs fill 1 litre. What is that reciprocal? Type the answer.`,
            ),
          ],
        };
      },
    },
    // ---- standard ----
    {
      id: `${N}/t-std-improper`,
      band: 'standard',
      kind: 'plain',
      wording: 'Find the reciprocal',
      sample: (rng) => {
        for (let i = 0; i < 300; i++) {
          const a = frac(rng, [3, 4, 5], rng.int(1, 2));
          if (top(a) <= a.d) continue;
          if (gcd(top(a), a.d) !== 1) continue;
          return { a };
        }
        return { a: { w: 1, n: 3, d: 4 } };
      },
      build({ a }) {
        return {
          wording: 'Find the reciprocal',
          // the question shows an improper fraction, so the steps work from that too
          parts: [recip({ w: 0, n: top(a), d: a.d }, `Find the reciprocal of ${top(a)}/${a.d}. Type the answer.`)],
        };
      },
    },
    {
      id: `${N}/t-std-missing-factor`,
      band: 'standard',
      kind: 'plain',
      wording: 'What number',
      sample: (rng) => ({ a: proper(rng, [4, 5, 6, 7, 8]) }),
      build({ a }) {
        return {
          wording: 'What number',
          parts: [
            recip(a, `What number must you multiply ${show(a)} by to get exactly 1? Type the answer.`),
          ],
        };
      },
    },
    {
      id: `${N}/t-std-reverse`,
      band: 'standard',
      kind: 'plain',
      wording: 'What is the fraction',
      sample: (rng) => ({ a: whole(rng.int(3, 9)) }),
      build({ a }) {
        return {
          wording: 'What is the fraction',
          parts: [
            recip(a, `The reciprocal of a fraction is ${show(a)}. What is that fraction? Type the answer.`),
          ],
        };
      },
    },
    {
      id: `${N}/t-std-whole-large`,
      band: 'standard',
      kind: 'plain',
      wording: 'Write the reciprocal',
      sample: (rng) => ({ a: whole(rng.int(11, 20)) }),
      build({ a }) {
        return {
          wording: 'Write the reciprocal',
          parts: [recip(a, `Write the reciprocal of ${show(a)}. Type the answer as a fraction.`)],
        };
      },
    },
    {
      id: `${N}/t-std-improper-proper`,
      band: 'standard',
      kind: 'plain',
      wording: 'Write the answer',
      sample: (rng) => {
        for (let i = 0; i < 300; i++) {
          const a = frac(rng, [5, 6, 7], rng.int(1, 2));
          if (top(a) <= a.d || gcd(top(a), a.d) !== 1) continue;
          return { a };
        }
        return { a: { w: 1, n: 4, d: 5 } };
      },
      build({ a }) {
        return {
          wording: 'Write the answer',
          parts: [recip({ w: 0, n: top(a), d: a.d }, `Write the reciprocal of ${top(a)}/${a.d} as a proper fraction.`)],
        };
      },
    },
    // ---- exam ----
    {
      id: `${N}/t-exam-tank-word`,
      band: 'exam',
      kind: 'word',
      wording: 'Pump and tank',
      sample: (rng) => ({ a: proper(rng, [3, 4, 5]) }),
      build({ a }) {
        return {
          wording: 'Pump and tank',
          context: `tank-${a.n}-${a.d}`,
          stem: `Imagine a small pump fills ${show(a)} of a water tank in one hour.`,
          parts: [
            recip(a, `What is the reciprocal of ${show(a)}? Type the answer.`, { label: 'a', marks: 2 }),
            oneCheck(a, `Check it: what is ${show(a)} times its reciprocal? Type the product.`, {
              label: 'b',
              marks: 2,
            }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-jug-word`,
      band: 'exam',
      kind: 'word',
      wording: 'Jugs of milk',
      sample: (rng) => ({ a: proper(rng, [3, 4, 5, 6]), b: whole(rng.int(2, 9)) }),
      build({ a, b }) {
        return {
          wording: 'Jugs of milk',
          context: `milk-${a.n}-${a.d}-${b.w}`,
          stem: `Imagine a dairy sells milk in small jugs that hold ${show(a)} of a litre.`,
          parts: [
            recip(a, `How many jugfuls make exactly 1 litre? Type the answer.`, { label: 'a', marks: 2 }),
            // the answer is the whole number, so it is found by flipping 1/b
            recip({ w: 0, n: 1, d: b.w }, `The reciprocal of a whole number is 1/${b.w}. What is the number? Type the answer.`, {
              label: 'b',
              marks: 2,
            }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-rope-word`,
      band: 'exam',
      kind: 'word',
      wording: 'Rope pieces',
      // a top of 1 would give a whole-number reciprocal, and a mixed number is asked for
      sample: (rng) => {
        for (let i = 0; i < 200; i++) {
          const a = proper(rng, [4, 5, 6, 7, 8]);
          if (a.n > 1) return { a };
        }
        return { a: { w: 0, n: 3, d: 4 } };
      },
      build({ a }) {
        return {
          wording: 'Rope pieces',
          context: `rope-${a.n}-${a.d}`,
          stem: `Imagine a rope is cut into equal pieces, and each piece is ${show(a)} of a metre long.`,
          parts: [
            recip(a, `Write the reciprocal of ${show(a)} as a mixed number.`, { label: 'a', marks: 2 }),
            oneCheck(a, `Now check: what is ${show(a)} times its reciprocal? Type the product.`, {
              label: 'b',
              marks: 2,
            }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-cloth-word`,
      band: 'exam',
      kind: 'word',
      wording: 'Cloth and uniforms',
      sample: (rng) => ({ a: proper(rng, [5, 6, 7, 8]) }),
      build({ a }) {
        return {
          wording: 'Cloth and uniforms',
          context: `cloth-${a.n}-${a.d}`,
          stem: `Imagine a tailor uses ${show(a)} of a roll of cloth for one uniform.`,
          parts: [
            oneCheck(a, `First check the idea: what is ${show(a)} times its reciprocal? Type the product.`, {
              label: 'a',
              marks: 2,
            }),
            recip(a, `What is the reciprocal of ${show(a)}? Type the answer${a.n === 1 ? '' : ' as a fraction'}.`, { label: 'b', marks: 2 }),
          ],
        };
      },
    },
  ],
};
