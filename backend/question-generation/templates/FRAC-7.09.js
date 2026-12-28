// FRAC-7.09 Divide a whole number by a fraction ("how many pieces fit?").
// answer = whole × the flipped fraction; check = change the whole to the same kind of piece, then divide.
import { rat } from '../lib/answers.js';
import { show, pair, mixedTxt, take, proper, unit, gcd, R } from '../lib/qkit.js';

const N = 'FRAC-7.09';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

// One "whole number ÷ fraction" question.
function divWF(W, b, prompt, extra = {}) {
  const B = rat(b.n, b.d);
  const ans = rat(W * b.d, b.n);
  // second route: W = W·d/d, then share those pieces by the top number
  const g = gcd(W, b.n);
  const check = rat((W / g) * b.d, b.n / g);
  const why = {
    [S(1)]: `You asked how many pieces of ${pair(B)} fit into ${W}, so you expected more than ${W}.`,
    [S(2)]: `You flipped ${pair(B)} to ${b.d}/${b.n} and changed ÷ to ×.`,
    [S(3)]: `You multiplied ${W} by ${b.d} to get ${W * b.d}, then divided by ${b.n}.`,
    [S(4)]: `Your answer ${mixedTxt(ans)} is bigger than ${W}, as it must be when you divide by a piece smaller than 1.`,
  };
  const cands = [
    // did not flip (multiplied by the fraction)
    { value: R.mul(rat(W), B), mistake: M(1) },
    // flipped the wrong one (turned the whole number into 1 over it)
    { value: R.mul(rat(1, W), B), mistake: M(2) },
    // flipped both numbers
    { value: R.mul(R.inv(rat(W)), R.inv(B)), mistake: M(3) },
    // divided by the top number and ignored the bottom
    { value: rat(W, b.n), mistake: M(4) },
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
      did: 'did not flip (multiplied by the fraction)',
      step: S(2),
      reveals: [N],
      feedback: 'Your answer came out smaller than the whole number. Pieces smaller than one whole fit in more times, so flip the fraction.',
    },
    [M(2)]: {
      id: M(2),
      did: 'flipped the whole number instead of the fraction',
      step: S(2),
      reveals: ['FRAC-7.07'],
      feedback: 'The whole number stays as it is. Only the fraction you divide by gets flipped.',
    },
    [M(3)]: {
      id: M(3),
      did: 'flipped both numbers before multiplying',
      step: S(2),
      reveals: ['FRAC-7.07'],
      feedback: 'Flip only the second number. If you flip the whole number as well, the answer turns tiny.',
    },
    [M(4)]: {
      id: M(4),
      did: 'divided by the top number and ignored the bottom',
      step: S(3),
      reveals: ['FRAC-7.04'],
      feedback: 'The bottom tells you how many pieces are in one whole. Did you count them before dividing by the top?',
    },
  },
  templates: [
    // ---- easy ----
    {
      id: `${N}/t-easy-plain`,
      band: 'easy',
      kind: 'plain',
      wording: 'Work out',
      sample: (rng) => ({ w: rng.int(2, 6), b: unit(rng.pick([2, 3, 4])) }),
      build({ w, b }) {
        return { wording: 'Work out', parts: [divWF(w, b, `Work out ${w} ÷ ${show(b)}. Type the answer.`)] };
      },
    },
    {
      id: `${N}/t-easy-halves`,
      band: 'easy',
      kind: 'plain',
      wording: 'How many fit',
      sample: (rng) => ({ w: rng.int(2, 8), b: { w: 0, n: 1, d: 2 } }),
      build({ w, b }) {
        return {
          wording: 'How many fit',
          parts: [divWF(w, b, `How many halves fit into ${w} wholes? Type the answer.`)],
        };
      },
    },
    {
      id: `${N}/t-easy-chapati-word`,
      band: 'easy',
      kind: 'word',
      wording: 'Cut into pieces',
      sample: (rng) => ({ w: rng.int(2, 5), b: unit(rng.pick([2, 3, 4])) }),
      build({ w, b }) {
        return {
          wording: 'Cut into pieces',
          context: `chapati-${w}-${b.d}`,
          stem: `Imagine each chapati is cut into ${b.d} equal pieces.`,
          parts: [divWF(w, b, `How many pieces come from ${w} chapatis? Type the answer.`)],
        };
      },
    },
    {
      id: `${N}/t-easy-simplest`,
      band: 'easy',
      kind: 'plain',
      wording: 'Give the simplest form',
      sample: (rng) => ({ w: rng.int(2, 8), b: proper(rng, [2, 3, 4]) }),
      build({ w, b }) {
        return {
          wording: 'Give the simplest form',
          parts: [divWF(w, b, `Divide ${w} by ${show(b)}. Give your answer in its simplest form.`)],
        };
      },
    },
    // ---- standard ----
    {
      id: `${N}/t-std-plain`,
      band: 'standard',
      kind: 'plain',
      wording: 'Work out',
      sample: (rng) => ({ w: rng.int(2, 12), b: proper(rng, [2, 3, 4, 5, 6]) }),
      build({ w, b }) {
        return { wording: 'Work out', parts: [divWF(w, b, `Work out ${w} ÷ ${show(b)}. Type the answer.`)] };
      },
    },
    {
      id: `${N}/t-std-cups-word`,
      band: 'standard',
      kind: 'word',
      wording: 'How many cups',
      sample: (rng) => {
        // cups and pieces are counted in wholes, so the division must come out exactly
        for (let i = 0; i < 200; i++) {
          const w = rng.int(3, 12);
          const b = proper(rng, [2, 3, 4, 5]);
          if (w % b.n === 0) return { w, b };
        }
        return { w: 6, b: { w: 0, n: 2, d: 3 } };
      },
      build({ w, b }) {
        return {
          wording: 'How many cups',
          context: `cups-${w}-${b.n}-${b.d}`,
          stem: `Imagine a jerrycan holds ${w} litres of water. A cup holds ${show(b)} of a litre.`,
          parts: [divWF(w, b, `How many cups can be filled from the jerrycan? Type the answer.`)],
        };
      },
    },
    {
      id: `${N}/t-std-rope-word`,
      band: 'standard',
      kind: 'word',
      wording: 'How many pieces',
      sample: (rng) => {
        // cups and pieces are counted in wholes, so the division must come out exactly
        for (let i = 0; i < 200; i++) {
          const w = rng.int(2, 9);
          const b = proper(rng, [2, 3, 4, 5]);
          if (w % b.n === 0) return { w, b };
        }
        return { w: 6, b: { w: 0, n: 2, d: 3 } };
      },
      build({ w, b }) {
        return {
          wording: 'How many pieces',
          context: `rope-${w}-${b.n}-${b.d}`,
          stem: `Imagine a rope ${w} metres long is cut into pieces ${show(b)} of a metre long.`,
          parts: [divWF(w, b, `How many pieces can be cut from the rope? Type the answer.`)],
        };
      },
    },
    {
      id: `${N}/t-std-fraction-answer`,
      band: 'standard',
      kind: 'plain',
      wording: 'Work out',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const w = rng.int(2, 10);
          const b = proper(rng, [3, 4, 5, 6]);
          const ans = rat(w * b.d, b.n);
          if (ans.d === 1) continue; // keep the ones whose answer is not a whole number
          return { w, b };
        }
        return { w: 5, b: { w: 0, n: 3, d: 4 } };
      },
      build({ w, b }) {
        return { wording: 'Work out', parts: [divWF(w, b, `Work out ${w} ÷ ${show(b)}. Type the answer.`)] };
      },
    },
    {
      id: `${N}/t-std-goes-into`,
      band: 'standard',
      kind: 'plain',
      wording: 'How many times',
      sample: (rng) => ({ w: rng.int(3, 12), b: proper(rng, [2, 3, 4, 5, 6, 8]) }),
      build({ w, b }) {
        return {
          wording: 'How many times',
          parts: [
            divWF(w, b, `How many times does ${show(b)} go into ${w}? Your answer is bigger than ${w}. Type it.`),
          ],
        };
      },
    },
    // ---- exam ----
    {
      id: `${N}/t-exam-tailor`,
      band: 'exam',
      kind: 'word',
      wording: 'Cloth into pieces',
      sample: (rng) => {
        // both parts count whole things, so both divisions must come out exactly
        for (let i = 0; i < 200; i++) {
          const w = rng.int(3, 9);
          const b = proper(rng, [3, 4]);
          const b2 = proper(rng, [3, 4, 5, 6]);
          if (b2.n === b.n && b2.d === b.d) continue;
          if (w % b.n || w % b2.n) continue;
          return { w, b, b2 };
        }
        return { w: 6, b: { w: 0, n: 1, d: 3 }, b2: { w: 0, n: 2, d: 5 } };
      },
      build({ w, b, b2 }) {
        return {
          wording: 'Cloth into pieces',
          context: `cloth-${w}-${b.n}-${b.d}-${b2.n}-${b2.d}`,
          stem: `Imagine a tailor has ${w} metres of cloth and cuts pieces ${show(b)} of a metre long.`,
          parts: [
            divWF(w, b, `How many pieces can the tailor cut? Type the answer.`, { label: 'a', marks: 2 }),
            divWF(w, b2, `If each piece must be ${show(b2)} of a metre long, how many pieces can be cut?`, {
              label: 'b',
              marks: 2,
            }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-jerrycan`,
      band: 'exam',
      kind: 'word',
      wording: 'Water into cups',
      sample: (rng) => {
        // both parts count whole things, so both divisions must come out exactly
        for (let i = 0; i < 200; i++) {
          const w = rng.int(4, 12);
          const b = proper(rng, [2, 3, 4]);
          const b2 = proper(rng, [3, 4, 5, 6, 8]);
          if (b2.n === b.n && b2.d === b.d) continue;
          if (w % b.n || w % b2.n) continue;
          return { w, b, b2 };
        }
        return { w: 6, b: { w: 0, n: 1, d: 3 }, b2: { w: 0, n: 2, d: 5 } };
      },
      build({ w, b, b2 }) {
        return {
          wording: 'Water into cups',
          context: `jerrycan-${w}-${b.n}-${b.d}-${b2.n}-${b2.d}`,
          stem: `Imagine a jerrycan holds ${w} litres of water and a cup holds ${show(b)} of a litre.`,
          parts: [
            divWF(w, b, `How many cups can be filled from the jerrycan? Type the answer.`, { label: 'a', marks: 2 }),
            divWF(w, b2, `How many cups could be filled if each cup held ${show(b2)} of a litre?`, {
              label: 'b',
              marks: 2,
            }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-battery`,
      band: 'exam',
      kind: 'word',
      wording: 'Battery packs',
      sample: (rng) => {
        // both parts count whole things, so both divisions must come out exactly
        for (let i = 0; i < 200; i++) {
          const w = rng.int(3, 8);
          const b = proper(rng, [3, 5]);
          const b2 = proper(rng, [3, 4, 6]);
          if (b2.n === b.n && b2.d === b.d) continue;
          if (w % b.n || w % b2.n) continue;
          return { w, b, b2 };
        }
        return { w: 6, b: { w: 0, n: 1, d: 3 }, b2: { w: 0, n: 3, d: 4 } };
      },
      build({ w, b, b2 }) {
        return {
          wording: 'Battery packs',
          context: `packs-${w}-${b.n}-${b.d}-${b2.n}-${b2.d}`,
          stem: `Imagine a workshop has ${w} charge units in store. Each battery pack uses ${show(b)} of a unit.`,
          parts: [
            divWF(w, b, `How many battery packs can be made? Type the answer.`, { label: 'a', marks: 2 }),
            divWF(w, b2, `How many packs could be made if each pack used ${show(b2)} of a unit?`, {
              label: 'b',
              marks: 2,
            }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-pizza`,
      band: 'exam',
      kind: 'word',
      wording: 'Pizza slices',
      sample: (rng) => {
        // both parts count whole things, so both divisions must come out exactly
        for (let i = 0; i < 200; i++) {
          const w = rng.int(2, 6);
          const b = proper(rng, [3, 4, 5]);
          const b2 = proper(rng, [3, 4, 6, 8]);
          if (b2.n === b.n && b2.d === b.d) continue;
          if (w % b.n || w % b2.n) continue;
          return { w, b, b2 };
        }
        return { w: 4, b: { w: 0, n: 1, d: 3 }, b2: { w: 0, n: 1, d: 6 } };
      },
      build({ w, b, b2 }) {
        return {
          wording: 'Pizza slices',
          context: `pizza-${w}-${b.n}-${b.d}-${b2.n}-${b2.d}`,
          stem: `Imagine there are ${w} pizzas and each slice is ${show(b)} of a pizza.`,
          parts: [
            divWF(w, b, `How many slices are there? Type the answer.`, { label: 'a', marks: 2 }),
            divWF(w, b2, `How many slices would there be if each slice were ${show(b2)} of a pizza?`, {
              label: 'b',
              marks: 2,
            }),
          ],
        };
      },
    },
  ],
};
