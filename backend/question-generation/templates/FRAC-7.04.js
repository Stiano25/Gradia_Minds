// FRAC-7.04 Multiply a fraction by a whole number.
// answer = multiply the top by the whole number and keep the bottom;
// check = add the fraction to itself that many times.
import { rat } from '../lib/answers.js';
import { top, show, mixedTxt, take, proper, gcd, R, repeatAdd } from '../lib/qkit.js';

const N = 'FRAC-7.04';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

function mulPart(k, f, prompt, extra = {}, lead) {
  const F = rat(top(f), f.d);
  const ans = R.mul(R.of(k), F);
  const check = repeatAdd(f, k);
  const kn = k * top(f);
  const g = gcd(kn, f.d);
  const why = {
    [S(1)]: lead || `${k} times ${show(f)} means ${k} lots of ${show(f)}, added together.`,
    [S(2)]: `You multiplied only the top: ${k} × ${top(f)} = ${kn}, and the bottom stayed ${f.d}.`,
    [S(3)]:
      g > 1
        ? `${k} × ${show(f)} = ${kn}/${f.d}. Cancel ${g} to get ${kn / g}${f.d / g === 1 ? '' : `/${f.d / g}`}.`
        : `${k} × ${show(f)} = ${kn}/${f.d}. Nothing cancels, so it is already simplest.`,
    [S(4)]:
      ans.d === 1
        ? `The pieces came to a whole number: ${mixedTxt(ans)}.`
        : kn > f.d
          ? `${k} × ${show(f)} = ${kn}/${f.d}, which is the mixed number ${mixedTxt(ans)}.`
          : `${mixedTxt(ans)} is less than one whole, so it stays as it is.`,
  };
  const cands = [
    // multiplied the top and the bottom by the whole number
    { value: rat(kn, k * f.d), mistake: M(1) },
    // multiplied only the bottom
    { value: rat(top(f), k * f.d), mistake: M(2) },
    // added the whole number to the top instead of multiplying
    { value: rat(k + top(f), f.d), mistake: M(3) },
    // put the whole number beside the fraction
    { value: R.add(R.of(k), F), mistake: M(4) },
  ];
  return { ...extra, prompt, answer: ans, check, why, distractors: take(ans, cands, 4) };
}

export default {
  nodeId: N,
  displayStyle: 'mixed',
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: {
      id: M(1),
      did: 'multiplied the top and the bottom by the whole number',
      step: S(2),
      reveals: [N],
      feedback: 'Multiplying the bottom too just puts the fraction in different clothes. More lots must be more. Does the size of each piece change?',
    },
    [M(2)]: {
      id: M(2),
      did: 'multiplied only the bottom',
      step: S(2),
      reveals: [N],
      feedback: 'That answer is smaller than one lot. More lots must be more, not less. Which number counts the pieces?',
    },
    [M(3)]: {
      id: M(3),
      did: 'added the whole number to the top instead of multiplying',
      step: S(1),
      reveals: ['ROOT-fraction-of-a-quantity'],
      feedback: 'Adding the whole number to the top is not the same as taking that many lots. Add the fraction to itself that many times.',
    },
    [M(4)]: {
      id: M(4),
      did: 'put the whole number beside the fraction as a mixed number',
      step: S(1),
      reveals: ['ROOT-fraction-of-a-quantity'],
      feedback: 'A mixed number means the whole number and the fraction added together. This question needs many lots of the fraction. How many lots?',
    },
  },
  templates: [
    // ---- easy ----
    {
      id: `${N}/t-easy-unit-lots`,
      band: 'easy',
      kind: 'plain',
      wording: 'Work out',
      sample: (rng) => {
        for (let i = 0; i < 200; i++) {
          const d = rng.pick([2, 3, 4, 5]);
          const k = rng.int(2, 5);
          if (k % d === 0) continue;
          return { k, f: { w: 0, n: 1, d } };
        }
        return { k: 4, f: { w: 0, n: 1, d: 3 } };
      },
      build({ k, f }) {
        return { wording: 'Work out', parts: [mulPart(k, f, `Work out ${k} × ${show(f)}. Type the answer.`)] };
      },
    },
    {
      id: `${N}/t-easy-times-proper`,
      band: 'easy',
      kind: 'plain',
      wording: 'Multiply',
      sample: (rng) => {
        for (let i = 0; i < 200; i++) {
          const f = proper(rng, [2, 3, 4, 5]);
          const k = rng.int(2, 4);
          if (f.d === 1 || k * f.n === f.d) continue;
          return { k, f };
        }
        return { k: 3, f: { w: 0, n: 2, d: 5 } };
      },
      build({ k, f }) {
        return { wording: 'Multiply', parts: [mulPart(k, f, `Multiply ${k} by ${show(f)}. Type the answer.`)] };
      },
    },
    {
      id: `${N}/t-easy-mixed-answer`,
      band: 'easy',
      kind: 'plain',
      wording: 'Give the answer as a mixed number',
      sample: (rng) => {
        for (let i = 0; i < 200; i++) {
          const f = proper(rng, [3, 4, 5, 6]);
          const k = rng.int(3, 7);
          if (k * f.n <= f.d || (k * f.n) % f.d === 0) continue; // a mixed number is asked for
          return { k, f };
        }
        return { k: 5, f: { w: 0, n: 2, d: 9 } };
      },
      build({ k, f }) {
        return {
          wording: 'Give the answer as a mixed number',
          parts: [mulPart(k, f, `Work out ${k} times ${show(f)}. Give the answer as a mixed number.`)],
        };
      },
    },
    {
      id: `${N}/t-easy-jug-word`,
      band: 'easy',
      kind: 'word',
      wording: 'How many litres',
      sample: (rng) => {
        for (let i = 0; i < 200; i++) {
          const f = proper(rng, [2, 4, 5]);
          const k = rng.int(4, 6);
          if (k * f.n < f.d) continue;
          return { k, f };
        }
        return { k: 6, f: { w: 0, n: 3, d: 4 } };
      },
      build({ k, f }) {
        return {
          wording: 'How many litres',
          context: `jug-${f.n}${f.d}-${k}`,
          stem: `Imagine a jug holds ${show(f)} of a litre of milk.`,
          parts: [mulPart(k, f, `How many litres are in ${k} jugs? Type the answer in litres.`)],
        };
      },
    },
    // ---- standard ----
    {
      id: `${N}/t-std-simplify`,
      band: 'standard',
      kind: 'plain',
      wording: 'Work out',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const f = proper(rng, [6, 8, 9, 10, 12]);
          const k = rng.int(4, 9);
          if (gcd(k * top(f), f.d) === 1) continue;
          return { k, f };
        }
        return { k: 6, f: { w: 0, n: 5, d: 12 } };
      },
      build({ k, f }) {
        return {
          wording: 'Work out',
          parts: [mulPart(k, f, `Work out ${k} × ${show(f)}. Give your answer in its simplest form.`)],
        };
      },
    },
    {
      id: `${N}/t-std-mixed-number`,
      band: 'standard',
      kind: 'plain',
      wording: 'Give the answer as a mixed number',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const f = proper(rng, [3, 4, 5, 6, 8]);
          const k = rng.int(6, 9);
          if (k * top(f) <= f.d || (k * top(f)) % f.d === 0) continue; // a mixed number is asked for
          return { k, f };
        }
        return { k: 8, f: { w: 0, n: 5, d: 6 } };
      },
      build({ k, f }) {
        return {
          wording: 'Give the answer as a mixed number',
          parts: [mulPart(k, f, `What is ${k} lots of ${show(f)}? Give the answer as a mixed number.`)],
        };
      },
    },
    {
      id: `${N}/t-std-of-amount`,
      band: 'standard',
      kind: 'plain',
      wording: 'Find the fraction of the amount',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const f = proper(rng, [2, 3, 4, 5, 6]);
          const k = f.d * rng.int(2, 4);
          if (k > 24) continue;
          return { k, f };
        }
        return { k: 15, f: { w: 0, n: 2, d: 3 } };
      },
      build({ k, f }) {
        return {
          wording: 'Find the fraction of the amount',
          parts: [
            mulPart(
              k,
              f,
              `Find ${show(f)} of ${k}. Type the answer.`,
              {},
              `You read "${show(f)} of ${k}" as ${show(f)} × ${k}, which is the same as ${k} lots of ${show(f)}.`,
            ),
          ],
        };
      },
    },
    {
      id: `${N}/t-std-uniform-word`,
      band: 'standard',
      kind: 'word',
      wording: 'How much cloth',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const f = proper(rng, [3, 4, 5, 8]);
          const k = rng.int(5, 8);
          if (k * top(f) <= f.d) continue;
          return { k, f };
        }
        return { k: 7, f: { w: 0, n: 3, d: 8 } };
      },
      build({ k, f }) {
        return {
          wording: 'How much cloth',
          context: `uniform-${f.n}${f.d}-${k}`,
          stem: `Imagine a school uniform uses ${show(f)} of a metre of cloth.`,
          parts: [mulPart(k, f, `How much cloth do ${k} uniforms need? Type the answer in metres.`)],
        };
      },
    },
    {
      id: `${N}/t-std-rover-word`,
      band: 'standard',
      kind: 'word',
      wording: 'How far does it go',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const f = proper(rng, [3, 4, 5, 6, 8]);
          const k = rng.int(5, 9);
          if (k * top(f) <= f.d) continue;
          return { k, f };
        }
        return { k: 7, f: { w: 0, n: 5, d: 8 } };
      },
      build({ k, f }) {
        return {
          wording: 'How far does it go',
          context: `rover-run-${f.n}${f.d}-${k}`,
          stem: `Imagine a rover travels ${show(f)} of a kilometre in one hour.`,
          parts: [mulPart(k, f, `How far does the rover travel in ${k} hours? Type the answer in kilometres.`)],
        };
      },
    },
    // ---- exam ----
    {
      id: `${N}/t-exam-bottle-word`,
      band: 'exam',
      kind: 'word',
      wording: 'How many litres',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const f = proper(rng, [3, 4, 5, 8]);
          const k = rng.int(4, 6);
          if (k * top(f) <= f.d) continue;
          return { f, k, m: 3 };
        }
        return { f: { w: 0, n: 3, d: 8 }, k: 4, m: 3 };
      },
      build({ f, k, m }) {
        const once = R.mul(R.of(k), rat(top(f), f.d));
        return {
          wording: 'How many litres',
          context: `bottle-${f.n}${f.d}-${k}`,
          stem: `Imagine Achieng's water bottle holds ${show(f)} of a litre.`,
          parts: [
            {
              label: '(a)',
              marks: 2,
              ...mulPart(k, f, `She fills it ${k} times on a hike. How many litres is that? Type the answer in litres.`),
            },
            {
              label: '(b)',
              marks: 2,
              ...mulPart(m, { w: 0, n: once.n, d: once.d }, `On a longer trip she needs ${m} times the amount in (a). How many litres is that?`),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-uniform-word`,
      band: 'exam',
      kind: 'word',
      wording: 'How much cloth',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const f = proper(rng, [3, 4, 5, 8]);
          const k = rng.int(3, 6);
          if (k * top(f) <= f.d) continue;
          return { f, k, extra: 2 };
        }
        return { f: { w: 0, n: 3, d: 5 }, k: 4, extra: 2 };
      },
      build({ f, k, extra }) {
        return {
          wording: 'How much cloth',
          context: `tailor-${f.n}${f.d}-${k}`,
          stem: `Imagine a tailor has an order for school uniforms. Each uniform uses ${show(f)} of a metre of cloth.`,
          parts: [
            {
              label: '(a)',
              marks: 2,
              ...mulPart(k, f, `How much cloth is needed for ${k} uniforms? Type the answer in metres.`),
            },
            {
              label: '(b)',
              marks: 2,
              ...mulPart(k + extra, f, `The school then adds ${extra} more uniforms to the order. How much cloth is needed for all of them?`),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-rover-word`,
      band: 'exam',
      kind: 'word',
      wording: 'How far does it go',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const f = proper(rng, [3, 4, 5, 6, 8]);
          const k = rng.int(3, 5);
          if (k * top(f) <= f.d) continue;
          return { f, k, later: k + 3 };
        }
        return { f: { w: 0, n: 3, d: 8 }, k: 4, later: 7 };
      },
      build({ f, k, later }) {
        return {
          wording: 'How far does it go',
          context: `rover-day-${f.n}${f.d}-${k}`,
          stem: `Imagine a rover travels ${show(f)} of a kilometre in one hour at a steady speed.`,
          parts: [
            {
              label: '(a)',
              marks: 2,
              ...mulPart(k, f, `How far does it travel in ${k} hours? Type the answer in kilometres.`),
            },
            {
              label: '(b)',
              marks: 2,
              ...mulPart(later, f, `The next day it drives for ${later} hours at the same speed. How far does it go?`),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-jerrycan-word`,
      band: 'exam',
      kind: 'word',
      wording: 'How many litres',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const f = proper(rng, [3, 4, 5, 8]);
          const k = rng.int(3, 5);
          if (k * top(f) <= f.d) continue;
          return { f, k, twice: 2 * k };
        }
        return { f: { w: 0, n: 3, d: 4 }, k: 5, twice: 10 };
      },
      build({ f, k, twice }) {
        return {
          wording: 'How many litres',
          context: `jerrycan-${f.n}${f.d}-${k}`,
          stem: `Imagine a jerrycan holds ${show(f)} of a litre of milk.`,
          parts: [
            {
              label: '(a)',
              marks: 2,
              ...mulPart(k, f, `How much milk is in ${k} full jerrycans? Type the answer in litres.`),
            },
            {
              label: '(b)',
              marks: 2,
              ...mulPart(twice, f, `A shop orders twice as many full jerrycans. How much milk is that?`),
            },
          ],
        };
      },
    },
  ],
};

