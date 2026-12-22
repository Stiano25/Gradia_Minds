// FRAC-7.05 Multiply a fraction by a fraction ("a fraction of a fraction").
// answer = multiply tops, multiply bottoms, simplify; check = cancel the cross factors first.
import { rat } from '../lib/answers.js';
import { top, show, pair, mixedTxt, take, proper, unit, gcd, R } from '../lib/qkit.js';

const N = 'FRAC-7.05';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;
const asOp = (r) => ({ w: 0, n: r.n, d: r.d });
// Everyday fractions for the word questions (so a farm is never 1/8 planted).
const CANDS = [
  [1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [5, 6], [5, 8], [3, 10], [7, 10], [5, 12],
].map(([n, d]) => ({ w: 0, n, d }));
const pickFrom = (rng, min = 1 / 3, max = 5 / 6) => rng.pick(CANDS.filter((o) => o.n / o.d >= min && o.n / o.d <= max));

// Multiply two proper fractions. extra may override the wording of the parts.
function mulFF(a, b, prompt, extra = {}) {
  const A = rat(top(a), a.d), B = rat(top(b), b.d);
  const ans = R.mul(A, B);
  // second route: cancel a top against the other bottom first, then multiply what is left
  const g1 = gcd(a.n, b.d), g2 = gcd(b.n, a.d);
  const check = rat((a.n / g1) * (b.n / g2), (a.d / g2) * (b.d / g1));
  const tn = a.n * b.n, bt = a.d * b.d;
  const g = gcd(tn, bt);
  const why = {
    [S(1)]: `You multiplied the tops: ${a.n} × ${b.n} = ${tn}.`,
    [S(2)]: `You multiplied the bottoms as well: ${a.d} × ${b.d} = ${bt}, so the new pieces are ${bt}ths of a whole.`,
    [S(3)]:
      g > 1
        ? `${show(a)} × ${show(b)} = ${tn}/${bt}. Cancel ${g} to get ${tn / g}/${bt / g}${ans.d === 1 ? `, which is the whole number ${mixedTxt(ans)}` : ''}.`
        : `${show(a)} × ${show(b)} = ${tn}/${bt}. Nothing cancels, so it is already simplest.`,
    [S(4)]: `The answer ${pair(ans)} is smaller than ${show(a) === show(b) ? show(a) : `both ${show(a)} and ${show(b)}`}, which is what a part of a part must be.`,
  };
  const cands = [
    // added them (common bottom, then add the tops)
    { value: rat(a.n * b.d + b.n * a.d, a.d * b.d), mistake: M(1) },
    // multiplied the tops but kept one bottom
    { value: rat(tn, a.d), mistake: M(2) },
    // multiplied the tops but added the bottoms
    { value: rat(tn, a.d + b.d), mistake: M(3) },
    // flipped the second fraction as if dividing
    { value: rat(a.n * b.d, a.d * b.n), mistake: M(4) },
  ];
  return { ...extra, prompt, answer: ans, check, why, distractors: take(ans, cands, 4) };
}

export default {
  nodeId: N,
  displayStyle: 'fraction',
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: {
      id: M(1),
      did: 'found a common bottom and added instead of multiplying',
      step: S(1),
      reveals: ['FRAC-7.04'],
      feedback: 'Multiply two fractions below 1 and the answer is smaller than each. Did you add or multiply? Times needs no common bottom.',
    },
    [M(2)]: {
      id: M(2),
      did: 'multiplied the tops but kept one bottom',
      step: S(2),
      reveals: [N],
      feedback: 'Both bottoms count, because the pieces get smaller. What do you do with both bottoms?',
    },
    [M(3)]: {
      id: M(3),
      did: 'multiplied the tops but added the bottoms',
      step: S(2),
      reveals: [N],
      feedback: 'Picture a grid of columns and rows. You multiply to count the small boxes. Multiply the bottoms, do not add them.',
    },
    [M(4)]: {
      id: M(4),
      did: 'flipped the second fraction and multiplied, as if dividing',
      step: S(1),
      reveals: ['FRAC-7.05'],
      feedback: 'Flipping is for dividing. This question needs multiplying, so do not flip the second fraction.',
    },
  },
  templates: [
    // ---- easy ----
    {
      id: `${N}/t-easy-half-of-unit`,
      band: 'easy',
      kind: 'plain',
      wording: 'Work out',
      sample: (rng) => ({ a: unit(rng.pick([2, 3, 4])), b: unit(rng.pick([3, 5, 7, 9])) }),
      build({ a, b }) {
        return { wording: 'Work out', parts: [mulFF(a, b, `Work out ${show(a)} × ${show(b)}. Type the answer.`)] };
      },
    },
    {
      id: `${N}/t-easy-unit-times`,
      band: 'easy',
      kind: 'plain',
      wording: 'Multiply',
      sample: (rng) => {
        for (let i = 0; i < 200; i++) {
          const a = proper(rng, [3, 4, 5]);
          const b = unit(rng.pick([2, 4]));
          if (gcd(a.n * b.n, a.d * b.d) === 1) continue;
          return { a, b };
        }
        return { a: { w: 0, n: 2, d: 3 }, b: { w: 0, n: 1, d: 4 } };
      },
      build({ a, b }) {
        return { wording: 'Multiply', parts: [mulFF(a, b, `Multiply ${show(a)} by ${show(b)}. Type the answer.`)] };
      },
    },
    {
      id: `${N}/t-easy-of-simple`,
      band: 'easy',
      kind: 'plain',
      wording: 'Find the fraction of the fraction',
      sample: (rng) => ({ a: unit(rng.pick([2, 3])), b: proper(rng, [4, 5, 6]) }),
      build({ a, b }) {
        return { wording: 'Find the fraction of the fraction', parts: [mulFF(a, b, `Find ${show(a)} of ${show(b)}. Type the answer.`)] };
      },
    },
    {
      id: `${N}/t-easy-class-word`,
      band: 'easy',
      kind: 'word',
      wording: 'What fraction of the class',
      sample: (rng) => ({ a: unit(rng.pick([2, 3, 4])), b: proper(rng, [3, 5]) }),
      build({ a, b }) {
        return {
          wording: 'What fraction of the class',
          context: `class-${a.n}${a.d}-${b.n}${b.d}`,
          stem: `Imagine ${show(a)} of a class walks to school and ${show(b)} of those walkers are girls.`,
          parts: [mulFF(a, b, 'What fraction of the whole class are girls who walk? Type the answer.')],
        };
      },
    },
    // ---- standard ----
    {
      id: `${N}/t-std-cancel-first`,
      band: 'standard',
      kind: 'plain',
      wording: 'Work out',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const a = proper(rng, [4, 5, 6, 8, 9]);
          const b = proper(rng, [6, 9, 10, 12]);
          if (gcd(a.n, b.d) === 1 && gcd(b.n, a.d) === 1) continue;
          return { a, b };
        }
        return { a: { w: 0, n: 5, d: 6 }, b: { w: 0, n: 3, d: 10 } };
      },
      build({ a, b }) {
        return {
          wording: 'Work out',
          parts: [mulFF(a, b, `Work out ${show(a)} × ${show(b)}. Cancel a common factor first, then type the answer.`)],
        };
      },
    },
    {
      id: `${N}/t-std-plain`,
      band: 'standard',
      kind: 'plain',
      wording: 'Multiply',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const a = proper(rng, [4, 5, 6, 7, 8, 9]);
          const b = proper(rng, [4, 5, 6, 7, 8, 9]);
          if (a.d === b.d) continue;
          return { a, b };
        }
        return { a: { w: 0, n: 4, d: 9 }, b: { w: 0, n: 3, d: 10 } };
      },
      build({ a, b }) {
        return {
          wording: 'Multiply',
          parts: [mulFF(a, b, `Multiply ${show(a)} by ${show(b)}. Give your answer in its simplest form.`)],
        };
      },
    },
    {
      id: `${N}/t-std-maize-word`,
      band: 'standard',
      kind: 'word',
      wording: 'What fraction of the farm',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const a = pickFrom(rng);
          const b = pickFrom(rng);
          if (a.d === b.d) continue;
          return { a, b };
        }
        return { a: { w: 0, n: 3, d: 4 }, b: { w: 0, n: 2, d: 3 } };
      },
      build({ a, b }) {
        return {
          wording: 'What fraction of the farm',
          context: `maize-${a.n}${a.d}-${b.n}${b.d}`,
          stem: `Imagine ${show(a)} of Kamau's farm is planted with maize. By Friday, ${show(b)} of the maize part has been harvested.`,
          parts: [mulFF(a, b, 'What fraction of the whole farm has been harvested? Type the answer.')],
        };
      },
    },
    {
      id: `${N}/t-std-area-word`,
      band: 'standard',
      kind: 'word',
      wording: 'Find the area',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const a = proper(rng, [3, 4, 5]);
          const b = proper(rng, [4, 5, 6]);
          if (a.d === b.d) continue;
          return { a, b };
        }
        return { a: { w: 0, n: 3, d: 4 }, b: { w: 0, n: 2, d: 5 } };
      },
      build({ a, b }) {
        return {
          wording: 'Find the area',
          context: `mat-${a.n}${a.d}-${b.n}${b.d}`,
          stem: `Imagine a small mat is ${show(a)} of a metre long and ${show(b)} of a metre wide.`,
          parts: [mulFF(a, b, 'What is the area of the mat? Type the answer in square metres as a fraction.')],
        };
      },
    },
    {
      id: `${N}/t-std-part-of-part`,
      band: 'standard',
      kind: 'plain',
      wording: 'What fraction of the field',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const a = pickFrom(rng);
          const b = pickFrom(rng);
          if (a.d === b.d) continue;
          if (a.n === 1 && b.n === 1) continue;
          return { a, b };
        }
        return { a: { w: 0, n: 2, d: 3 }, b: { w: 0, n: 3, d: 4 } };
      },
      build({ a, b }) {
        return {
          wording: 'What fraction of the field',
          parts: [mulFF(a, b, `What is ${show(a)} of ${show(b)} of a field? Type the answer as a fraction.`)],
        };
      },
    },
    // ---- exam ----
    {
      id: `${N}/t-exam-farm-word`,
      band: 'exam',
      kind: 'word',
      wording: 'What fraction of the farm',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const a = pickFrom(rng);
          const b = pickFrom(rng);
          const c = pickFrom(rng);
          if (a.d === b.d) continue;
          return { a, b, c };
        }
        return { a: { w: 0, n: 3, d: 4 }, b: { w: 0, n: 2, d: 3 }, c: { w: 0, n: 4, d: 5 } };
      },
      build({ a, b, c }) {
        const cut = R.mul(rat(top(a), a.d), rat(top(b), b.d));
        return {
          wording: 'What fraction of the farm',
          context: `farm-${a.n}${a.d}-${b.n}${b.d}`,
          stem: `Imagine ${show(a)} of a farm is planted with maize and ${show(b)} of the maize part is harvested.`,
          parts: [
            {
              label: '(a)',
              marks: 2,
              ...mulFF(a, b, 'What fraction of the whole farm is harvested? Type the answer.'),
            },
            {
              label: '(b)',
              marks: 2,
              ...mulFF(asOp(cut), c, `Then ${show(c)} of the harvested maize is sold. The maize that is sold grew on what fraction of the whole farm?`),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-station-word`,
      band: 'exam',
      kind: 'word',
      wording: 'What fraction of the station',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const a = pickFrom(rng);
          const b = pickFrom(rng);
          const c = pickFrom(rng);
          if (a.d === b.d) continue;
          return { a, b, c };
        }
        return { a: { w: 0, n: 2, d: 5 }, b: { w: 0, n: 3, d: 4 }, c: { w: 0, n: 1, d: 2 } };
      },
      build({ a, b, c }) {
        const used = R.mul(rat(top(a), a.d), rat(top(b), b.d));
        return {
          wording: 'What fraction of the station',
          context: `station-${a.n}${a.d}-${b.n}${b.d}`,
          stem: `Imagine ${show(a)} of a space station is lab space and ${show(b)} of the labs are in use.`,
          parts: [
            {
              label: '(a)',
              marks: 2,
              ...mulFF(a, b, 'What fraction of the whole station is lab space that is in use? Type the answer.'),
            },
            {
              label: '(b)',
              marks: 2,
              ...mulFF(asOp(used), c, `Then ${show(c)} of the labs in use are biology labs. What fraction of the whole station is that?`),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-plot-word`,
      band: 'exam',
      kind: 'word',
      wording: 'What fraction of the plot',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const a = pickFrom(rng);
          const b = pickFrom(rng);
          const c = pickFrom(rng);
          if (a.d === b.d) continue;
          return { a, b, c };
        }
        return { a: { w: 0, n: 5, d: 6 }, b: { w: 0, n: 3, d: 10 }, c: { w: 0, n: 4, d: 5 } };
      },
      build({ a, b, c }) {
        const maize = R.mul(rat(top(a), a.d), rat(top(b), b.d));
        return {
          wording: 'What fraction of the plot',
          context: `plot-${a.n}${a.d}-${b.n}${b.d}`,
          stem: `Imagine ${show(a)} of a family plot is farmland and ${show(b)} of the farmland is under maize.`,
          parts: [
            {
              label: '(a)',
              marks: 2,
              ...mulFF(a, b, 'What fraction of the whole plot is under maize? Type the answer.'),
            },
            {
              label: '(b)',
              marks: 2,
              ...mulFF(asOp(maize), c, `${show(c)} of the maize is sold at the market. The maize that is sold grew on what fraction of the whole plot?`),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-cloth-word`,
      band: 'exam',
      kind: 'word',
      wording: 'What fraction of the cloth',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const a = pickFrom(rng);
          const b = pickFrom(rng);
          const c = pickFrom(rng);
          if (a.d === b.d) continue;
          return { a, b, c };
        }
        return { a: { w: 0, n: 3, d: 4 }, b: { w: 0, n: 2, d: 3 }, c: { w: 0, n: 1, d: 3 } };
      },
      build({ a, b, c }) {
        const used = R.mul(rat(top(a), a.d), rat(top(b), b.d));
        return {
          wording: 'What fraction of the cloth',
          context: `cloth-piece-${a.n}${a.d}-${b.n}${b.d}`,
          stem: `Imagine a tailor keeps ${show(a)} of a roll of cloth and uses ${show(b)} of that piece for a uniform.`,
          parts: [
            {
              label: '(a)',
              marks: 2,
              ...mulFF(a, b, 'What fraction of the whole roll does the uniform use? Type the answer.'),
            },
            {
              label: '(b)',
              marks: 2,
              ...mulFF(asOp(used), c, `${show(c)} of the cloth in the uniform is red. What fraction of the whole roll is red?`),
            },
          ],
        };
      },
    },
  ],
};
