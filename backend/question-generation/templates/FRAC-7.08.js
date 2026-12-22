// FRAC-7.08 Divide a fraction by a whole number.
// answer = keep the fraction, flip the whole number, multiply; check = cancel the whole number against the top first.
import { rat } from '../lib/answers.js';
import { top, show, pair, mixedTxt, take, proper, frac, whole, unit, gcd, R } from '../lib/qkit.js';

const N = 'FRAC-7.08';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

// One "fraction ÷ whole number" question. a may be a proper fraction or a mixed number.
function divFW(a, k, prompt, extra = {}) {
  const A = rat(top(a), a.d);
  const ans = rat(A.n, A.d * k);
  // second route: cancel the whole number against the top first, then multiply what is left
  const g = gcd(ans.n, ans.d);
  const check = rat(ans.n / g, ans.d / g);
  const cancelled = gcd(A.n, A.d * k);
  const why = {
    [S(1)]:
      a.w > 0
        ? `You turned ${show(a)} into ${top(a)}/${a.d}, then wrote ${k} as ${k}/1.`
        : `You wrote the whole number ${k} as ${k}/1, so both numbers were fractions.`,
    [S(2)]: a.w > 0
        ? `${show(a)} = ${top(a)}/${a.d}. Keep it, flip ${k}/1 to 1/${k}, and change ÷ to ×.`
        : `You kept ${top(a)}/${a.d} as it was and flipped ${k}/1 to 1/${k}, and ÷ became ×.`,
    [S(3)]: `${show(a)} ÷ ${k} = ${top(a)}/${a.d} × 1/${k} = ${A.n}/${A.d * k}.`,
    [S(4)]:
      cancelled > 1
        ? `${show(a)} ÷ ${k} = ${A.n}/${A.d * k}. ${A.n}/${A.d * k} simplifies to ${pair(ans)}.`
        : `${show(a)} ÷ ${k} = ${pair(ans)}. Nothing cancels, so it is already simplest.`,
  };
  const cands = [
    // flipped the wrong fraction: flipped the first one, then multiplied by the whole number
    { value: R.mul(R.inv(A), rat(k)), mistake: M(1) },
    // flipped both numbers
    { value: R.mul(R.inv(A), rat(1, k)), mistake: M(2) },
    // did not flip at all
    { value: R.mul(A, rat(k)), mistake: M(3) },
    // divided the top by the whole number and forgot the bottom
    { value: rat(A.n, k), mistake: M(4) },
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
      did: 'flipped the wrong fraction (flipped the first one, then multiplied by the whole number)',
      step: S(2),
      reveals: ['FRAC-7.07'],
      feedback: 'Sharing into parts gives a smaller answer. Flip the whole number you divide by, not the fraction you start with.',
    },
    [M(2)]: {
      id: M(2),
      did: 'flipped both numbers before multiplying',
      step: S(2),
      reveals: ['FRAC-7.07'],
      feedback: 'Keep the first fraction exactly as it is. Only the number you divide by gets flipped.',
    },
    [M(3)]: {
      id: M(3),
      did: 'did not flip (multiplied by the whole number)',
      step: S(2),
      reveals: ['FRAC-7.08'],
      feedback: 'Your answer is bigger than where you started. Dividing shares it out, so the answer must be smaller.',
    },
    [M(4)]: {
      id: M(4),
      did: 'divided the top by the whole number and forgot the bottom',
      step: S(3),
      reveals: ['FRAC-7.05'],
      feedback: 'Every piece gets cut into more parts too. What happens to the bottom number when you divide?',
    },
  },
  templates: [
    // ---- easy ----
    {
      id: `${N}/t-easy-plain`,
      band: 'easy',
      kind: 'plain',
      wording: 'Work out',
      sample: (rng) => ({ a: proper(rng, [2, 3, 4, 6]), k: rng.int(2, 4) }),
      build({ a, k }) {
        return { wording: 'Work out', parts: [divFW(a, k, `Work out ${show(a)} ÷ ${k}. Type the answer.`)] };
      },
    },
    {
      id: `${N}/t-easy-unit`,
      band: 'easy',
      kind: 'plain',
      wording: 'Divide',
      sample: (rng) => ({ a: unit(rng.pick([2, 3, 4, 5])), k: rng.int(2, 3) }),
      build({ a, k }) {
        return { wording: 'Divide', parts: [divFW(a, k, `Divide ${show(a)} by ${k}. Type the answer.`)] };
      },
    },
    {
      id: `${N}/t-easy-share-word`,
      band: 'easy',
      kind: 'word',
      wording: 'Share equally',
      sample: (rng) => ({ a: proper(rng, [2, 3, 4]), k: rng.int(2, 5) }),
      build({ a, k }) {
        return {
          wording: 'Share equally',
          context: `cake-${a.n}-${a.d}-${k}`,
          stem: `Imagine a plate holds ${show(a)} of a cake. ${k} friends share it equally.`,
          parts: [
            divFW(a, k, `How much cake does each friend get? Type the answer.`),
          ],
        };
      },
    },
    {
      id: `${N}/t-easy-simplest`,
      band: 'easy',
      kind: 'plain',
      wording: 'Give the simplest form',
      sample: (rng) => ({ a: proper(rng, [2, 3, 5]), k: rng.int(2, 6) }),
      build({ a, k }) {
        return {
          wording: 'Give the simplest form',
          parts: [divFW(a, k, `Find ${show(a)} divided by ${k}. Give your answer in its simplest form.`)],
        };
      },
    },
    // ---- standard ----
    {
      id: `${N}/t-std-plain`,
      band: 'standard',
      kind: 'plain',
      wording: 'Work out',
      sample: (rng) => ({ a: proper(rng, [3, 4, 5, 6, 7, 8]), k: rng.int(2, 8) }),
      build({ a, k }) {
        return { wording: 'Work out', parts: [divFW(a, k, `Work out ${show(a)} ÷ ${k}. Type the answer.`)] };
      },
    },
    {
      id: `${N}/t-std-mixed`,
      band: 'standard',
      kind: 'plain',
      wording: 'Work out',
      sample: (rng) => ({ a: frac(rng, [2, 3, 4], rng.int(1, 2)), k: rng.int(2, 5) }),
      build({ a, k }) {
        return { wording: 'Work out', parts: [divFW(a, k, `Work out ${show(a)} ÷ ${k}. Type the answer.`)] };
      },
    },
    {
      id: `${N}/t-std-simplify`,
      band: 'standard',
      kind: 'plain',
      wording: 'Give the simplest form',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const a = proper(rng, [3, 4, 5, 6, 8, 9]);
          const k = rng.int(2, 6);
          const A = rat(top(a), a.d);
          const ans = rat(A.n, A.d * k);
          if (ans.n === A.n) continue; // no cancelling needed, so nothing to simplify
          return { a, k };
        }
        return { a: { w: 0, n: 4, d: 5 }, k: 6 };
      },
      build({ a, k }) {
        return {
          wording: 'Give the simplest form',
          parts: [divFW(a, k, `Share ${show(a)} equally among ${k}. Give your answer in its simplest form.`)],
        };
      },
    },
    {
      id: `${N}/t-std-method-word`,
      band: 'standard',
      kind: 'plain',
      wording: 'Use the quick method',
      sample: (rng) => ({ a: proper(rng, [2, 3, 4, 5]), k: rng.int(2, 6) }),
      build({ a, k }) {
        return {
          wording: 'Use the quick method',
          parts: [
            divFW(
              a,
              k,
              `Quick method: multiply the bottom of ${show(a)} by ${k}. Work out ${show(a)} ÷ ${k} that way and type the answer.`,
            ),
          ],
        };
      },
    },
    {
      id: `${N}/t-std-mixed-word`,
      band: 'standard',
      kind: 'word',
      wording: 'Share a bottle',
      sample: (rng) => ({ a: frac(rng, [2, 3, 4], rng.int(1, 2)), k: rng.int(2, 5) }),
      build({ a, k }) {
        return {
          wording: 'Share a bottle',
          context: `juice-${a.w}-${a.n}-${a.d}-${k}`,
          stem: `Imagine a bottle holds ${show(a)} litres of juice. ${k} children share it equally.`,
          parts: [divFW(a, k, `How many litres of juice does each child get? Type the answer.`)],
        };
      },
    },
    // ---- exam ----
    {
      id: `${N}/t-exam-milk`,
      band: 'exam',
      kind: 'word',
      wording: 'Milk into cups',
      sample: (rng) => ({ a: proper(rng, [2, 4, 5]), k: rng.int(4, 8), k2: rng.int(9, 12) }),
      build({ a, k, k2 }) {
        return {
          wording: 'Milk into cups',
          context: `milk-${a.n}-${a.d}-${k}-${k2}`,
          stem: `Imagine Wanjiru has ${show(a)} of a litre of milk and shares it equally into ${k} cups.`,
          parts: [
            divFW(a, k, `How much milk is in each cup? Type the answer in litres.`, { label: 'a', marks: 2 }),
            divFW(a, k2, `If she used ${k2} cups instead, how much would be in each cup? Type the answer in litres.`, {
              label: 'b',
              marks: 2,
            }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-ribbon`,
      band: 'exam',
      kind: 'word',
      wording: 'Ribbon pieces',
      sample: (rng) => ({ a: proper(rng, [3, 4, 5]), k: rng.int(3, 7), k2: rng.int(8, 12) }),
      build({ a, k, k2 }) {
        return {
          wording: 'Ribbon pieces',
          context: `ribbon-${a.n}-${a.d}-${k}-${k2}`,
          stem: `Imagine a ribbon ${show(a)} of a metre long is cut into ${k} equal pieces.`,
          parts: [
            divFW(a, k, `How long is each piece? Type the answer in metres.`, { label: 'a', marks: 2 }),
            divFW(a, k2, `If the same ribbon were cut into ${k2} equal pieces, how long would each piece be?`, {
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
      wording: 'Water into bottles',
      sample: (rng) => ({ a: frac(rng, [2, 4], 1), k: rng.int(2, 4), k2: rng.int(5, 8) }),
      build({ a, k, k2 }) {
        return {
          wording: 'Water into bottles',
          context: `water-${top(a)}-${a.d}-${k}-${k2}`,
          stem: `Imagine a jerrycan holds ${show(a)} litres of water. The water is poured equally into ${k} bottles.`,
          parts: [
            divFW(a, k, `How much water is in each bottle? Type the answer in litres.`, { label: 'a', marks: 2 }),
            divFW(a, k2, `The same water is poured equally into ${k2} bottles instead. How much is in each bottle now?`, {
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
      wording: 'Charge across tools',
      sample: (rng) => ({ a: proper(rng, [5, 6]), k: rng.int(3, 6), k2: rng.int(7, 10) }),
      build({ a, k, k2 }) {
        return {
          wording: 'Charge across tools',
          context: `charge-${a.n}-${a.d}-${k}-${k2}`,
          stem: `Imagine a rover battery has ${show(a)} of a full charge left. It is shared equally among ${k} tools.`,
          parts: [
            divFW(a, k, `How much of a charge does each tool get? Type the answer.`, { label: 'a', marks: 2 }),
            divFW(a, k2, `If the charge were shared among ${k2} tools instead, how much would each get?`, {
              label: 'b',
              marks: 2,
            }),
          ],
        };
      },
    },
  ],
};
