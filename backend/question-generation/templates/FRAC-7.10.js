// FRAC-7.10 Divide a fraction by a fraction ("keep, flip, multiply").
// answer = keep the first, flip the second, multiply; check = write both over a common bottom and divide the tops.
import { rat } from '../lib/answers.js';
import { show, pair, mixedTxt, take, proper, unit, gcd, lcm2, R } from '../lib/qkit.js';

const N = 'FRAC-7.10';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

// The portion that goes into a exactly k times.
const share = (a, k) => {
  const r = rat(a.n, a.d * k);
  return { w: 0, n: r.n, d: r.d };
};

// One "fraction ÷ fraction" question. a and b are proper fractions.
// cancel: true when the question tells the learner to cancel before multiplying.
function divFF(a, b, prompt, extra = {}, { cancel = false } = {}) {
  const A = rat(a.n, a.d), B = rat(b.n, b.d);
  const ans = R.mul(A, R.inv(B));
  // second route: same-size pieces (common bottom), then divide the tops
  const L = lcm2(a.d, b.d);
  const check = rat((a.n * L) / a.d, (b.n * L) / b.d);
  const tn = a.n * b.d, bt = a.d * b.n;
  const g = gcd(ans.n, ans.d);
  const why = {
    [S(1)]: `You kept ${pair(A)} exactly as it was.`,
    [S(2)]: `You flipped only ${pair(B)} to ${b.d}/${b.n} and changed ÷ to ×.`,
    [S(3)]: `You multiplied the tops (${a.n} × ${b.d} = ${tn}) and the bottoms (${a.d} × ${b.n} = ${bt}).`,
    [S(4)]: `${ans.n === tn && ans.d === bt ? `Nothing simplifies: your answer is` : `You simplified to`} ${pair(ans)}${ans.d > 1 && ans.n > ans.d ? `, which is ${mixedTxt(ans)} as a mixed number` : ''}.`,
  };
  const cands = [
    // did not flip (multiplied the two fractions)
    { value: R.mul(A, B), mistake: M(1) },
    // flipped the wrong fraction (the first one)
    { value: R.mul(R.inv(A), B), mistake: M(2) },
    // flipped both fractions
    { value: R.mul(R.inv(A), R.inv(B)), mistake: M(3) },
    // multiplied the tops but added the bottoms
    { value: rat(tn, a.d + b.d), mistake: M(4) },
  ];
  if (cancel) {
    const g1 = gcd(a.n, b.n), g2 = gcd(b.d, a.d);
    const pairs = [g1 > 1 && `${a.n} and ${b.n} by ${g1}`, g2 > 1 && `${b.d} and ${a.d} by ${g2}`].filter(Boolean);
    const t1 = a.n / g1, t2 = b.d / g2, u1 = a.d / g2, u2 = b.n / g1;
    why[S(3)] = `You cancelled ${pairs.join(', and ')}. Then you multiplied the tops (${t1} × ${t2} = ${t1 * t2}) and the bottoms (${u1} × ${u2} = ${u1 * u2}).`;
    why[S(4)] = `Your answer is ${pair(ans)}${ans.d > 1 && ans.n > ans.d ? `, which is ${mixedTxt(ans)} as a mixed number` : ''}.`;
  }
  return { ...extra, prompt, answer: ans, check, why, distractors: take(ans, cands, 4) };
}

export default {
  nodeId: N,
  displayStyle: 'mixed',
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: {
      id: M(1),
      did: 'did not flip (multiplied the two fractions)',
      step: S(2),
      reveals: [N],
      feedback: 'The sign is ÷, so flip the second fraction before you multiply.',
    },
    [M(2)]: {
      id: M(2),
      did: 'flipped the wrong fraction (the first one)',
      step: S(1),
      reveals: ['FRAC-7.07'],
      feedback: 'Keep the first fraction exactly as it is. Only the fraction you divide by is flipped.',
    },
    [M(3)]: {
      id: M(3),
      did: 'flipped both fractions',
      step: S(1),
      reveals: ['FRAC-7.07'],
      feedback: 'Flip only one fraction. Keep the first one, then flip the second one.',
    },
    [M(4)]: {
      id: M(4),
      did: 'multiplied the tops but added the bottoms',
      step: S(3),
      reveals: ['FRAC-7.05'],
      feedback: 'When you multiply fractions you multiply the bottoms too. What do the two bottoms give?',
    },
  },
  templates: [
    // ---- easy ----
    {
      id: `${N}/t-easy-unit`,
      band: 'easy',
      kind: 'plain',
      wording: 'Work out',
      sample: (rng) => {
        const a = unit(rng.pick([2, 3, 4]));
        for (;;) {
          const b = unit(rng.pick([3, 4, 5, 6, 8]));
          if (b.d !== a.d) return { a, b };
        }
      },
      build({ a, b }) {
        return { wording: 'Work out', parts: [divFF(a, b, `Work out ${show(a)} ÷ ${show(b)}. Type the answer.`)] };
      },
    },
    {
      id: `${N}/t-easy-same-unit`,
      band: 'easy',
      kind: 'plain',
      wording: 'How many fit',
      sample: (rng) => {
        let a;
        do { a = proper(rng, [3, 4, 5, 6]); } while (a.n === 1);
        return { a, b: unit(a.d) };
      },
      build({ a, b }) {
        return {
          wording: 'How many fit',
          parts: [divFF(a, b, `How many ${show(b)} fit into ${show(a)}? Type the answer.`)],
        };
      },
    },
    {
      id: `${N}/t-easy-scale`,
      band: 'easy',
      kind: 'plain',
      wording: 'Divide',
      sample: (rng) => {
        for (let i = 0; i < 60; i++) {
          const a = unit(rng.pick([2, 3, 4, 5]));
          const b = unit(rng.pick([2, 3, 4, 6]));
          if (b.d !== a.d) return { a, b };
        }
        return { a: unit(2), b: unit(6) };
      },
      build({ a, b }) {
        return { wording: 'Divide', parts: [divFF(a, b, `Divide ${show(a)} by ${show(b)}. Type the answer.`)] };
      },
    },
    {
      id: `${N}/t-easy-rope-word`,
      band: 'easy',
      kind: 'word',
      wording: 'Cut into pieces',
      sample: (rng) => {
        let a;
        do { a = proper(rng, [2, 3, 4, 5, 6, 8]); } while (a.n === 1);
        return { a, b: unit(a.d) };
      },
      build({ a, b }) {
        return {
          wording: 'Cut into pieces',
          context: `rope-${a.n}-${a.d}`,
          stem: `Imagine a rope ${show(a)} of a metre long is cut into pieces ${show(b)} of a metre long.`,
          parts: [divFF(a, b, `How many pieces can be cut? Type the answer.`)],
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
        const a = proper(rng, [2, 3, 4, 5, 6, 8]);
        for (;;) {
          const b = proper(rng, [3, 4, 5, 6, 7]);
          if (a.n !== b.n || a.d !== b.d) return { a, b };
        }
      },
      build({ a, b }) {
        return { wording: 'Work out', parts: [divFF(a, b, `Work out ${show(a)} ÷ ${show(b)}. Type the answer.`)] };
      },
    },
    {
      id: `${N}/t-std-cancel`,
      band: 'standard',
      kind: 'plain',
      wording: 'Cancel first',
      sample: (rng) => {
        for (let i = 0; i < 200; i++) {
          const a = proper(rng, [6, 8, 10, 12, 16, 21]);
          const b = proper(rng, [4, 6, 8, 9, 10, 14]);
          if ((a.n !== b.n || a.d !== b.d) && (gcd(a.n, b.n) > 1 || gcd(a.d, b.d) > 1)) return { a, b }; // there must be something to cancel
        }
        return { a: { w: 0, n: 5, d: 6 }, b: { w: 0, n: 5, d: 8 } };
      },
      build({ a, b }) {
        return {
          wording: 'Cancel first',
          parts: [
            divFF(a, b, `Work out ${show(a)} ÷ ${show(b)}. Cancel common factors before you multiply.`, {}, { cancel: true }),
          ],
        };
      },
    },
    {
      id: `${N}/t-std-mixed-answer`,
      band: 'standard',
      kind: 'plain',
      wording: 'Give a mixed number',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const a = proper(rng, [3, 4, 5, 7]);
          const b = proper(rng, [3, 4, 5, 6]);
          const ans = rat(a.n * b.d, a.d * b.n);
          if (ans.n <= ans.d || ans.d === 1) continue; // bigger than 1 and not whole, so a mixed number makes sense
          return { a, b };
        }
        return { a: { w: 0, n: 3, d: 4 }, b: { w: 0, n: 2, d: 5 } };
      },
      build({ a, b }) {
        return {
          wording: 'Give a mixed number',
          parts: [divFF(a, b, `Work out ${show(a)} ÷ ${show(b)}. Give your answer as a mixed number.`)],
        };
      },
    },
    {
      id: `${N}/t-std-bags-word`,
      band: 'standard',
      kind: 'word',
      wording: 'How many bags',
      sample: (rng) => {
        for (let i = 0; i < 200; i++) {
          const a = proper(rng, [3, 4, 5, 6]);
          const b = unit(rng.pick([8, 10, 12]));
          if (b.d % a.d === 0) return { a, b }; // bags are counted in wholes
        }
        return { a: { w: 0, n: 3, d: 4 }, b: { w: 0, n: 1, d: 8 } };
      },
      build({ a, b }) {
        return {
          wording: 'How many bags',
          context: `bags-${a.n}-${a.d}-${b.d}`,
          stem: `Imagine a sack holds ${show(a)} of a kilogram of sugar. It is packed into bags that each hold ${show(b)} kg.`,
          parts: [divFF(a, b, `How many bags are filled? Type the answer.`)],
        };
      },
    },
    {
      id: `${N}/t-std-how-many`,
      band: 'standard',
      kind: 'plain',
      wording: 'How many are in',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const a = proper(rng, [3, 4, 5, 6, 8]);
          const b = proper(rng, [3, 4, 5, 6]);
          if (a.n * b.d > a.d * b.n) return { a, b }; // answer must really be bigger than 1
        }
        return { a: { w: 0, n: 3, d: 4 }, b: { w: 0, n: 1, d: 3 } };
      },
      build({ a, b }) {
        return {
          wording: 'How many are in',
          parts: [
            divFF(a, b, `How many ${show(b)} are in ${show(a)}? Your answer is bigger than 1. Type it.`),
          ],
        };
      },
    },
    // ---- exam ----
    {
      id: `${N}/t-exam-sugar`,
      band: 'exam',
      kind: 'word',
      wording: 'Sugar into bags',
      sample: (rng) => {
        // Both answers are whole bags, and the sack holds more than one bag.
        for (let i = 0; i < 200; i++) {
          const a = proper(rng, [3, 4, 5, 6]);
          const b = unit(rng.pick([8, 10, 12]));
          const b2 = share(a, rng.int(2, 5));
          if (b.d % a.d !== 0) continue;
          if (b2.d > 12 || (b2.n === b.n && b2.d === b.d)) continue;
          return { a, b, b2 };
        }
        return { a: { w: 0, n: 3, d: 4 }, b: { w: 0, n: 1, d: 8 }, b2: { w: 0, n: 1, d: 4 } };
      },
      build({ a, b, b2 }) {
        return {
          wording: 'Sugar into bags',
          context: `sugar-${a.n}-${a.d}-${b.d}-${b2.n}-${b2.d}`,
          stem: `Imagine Wafula has ${show(a)} of a kilogram of sugar and packs it into bags that each hold ${show(b)} kg.`,
          parts: [
            divFF(a, b, `How many bags does he fill? Type the answer.`, { label: 'a', marks: 2 }),
            divFF(a, b2, `If each bag held ${show(b2)} kg instead, how many bags would he fill?`, {
              label: 'b',
              marks: 2,
            }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-cake`,
      band: 'exam',
      kind: 'word',
      wording: 'Cake portions',
      sample: (rng) => {
        // Both answers are whole numbers of two or more, and the two sizes differ.
        for (let i = 0; i < 200; i++) {
          const a = proper(rng, [3, 4, 5, 7]);
          const k = rng.int(2, 6), k2 = rng.int(2, 6);
          const b = share(a, k), b2 = share(a, k2);
          if (k === k2 || b.d > 18 || b2.d > 18) continue;
          return { a, b, b2 };
        }
        return { a: { w: 0, n: 3, d: 4 }, b: { w: 0, n: 3, d: 8 }, b2: { w: 0, n: 1, d: 4 } };
      },
      build({ a, b, b2 }) {
        return {
          wording: 'Cake portions',
          context: `leftover-${a.n}-${a.d}-${b.n}-${b.d}-${b2.n}-${b2.d}`,
          stem: `Imagine a plate holds ${show(a)} of a cake left over from a party. Portions of ${show(b)} of a cake are served.`,
          parts: [
            divFF(a, b, `How many portions are served? Type the answer.`, { label: 'a', marks: 2 }),
            divFF(a, b2, `If each portion were ${show(b2)} of a cake instead, how many portions would be served?`, {
              label: 'b',
              marks: 2,
            }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-rover`,
      band: 'exam',
      kind: 'word',
      wording: 'Rover tasks',
      sample: (rng) => {
        // Both answers are whole numbers of two or more, and the two sizes differ.
        for (let i = 0; i < 200; i++) {
          const a = proper(rng, [3, 4, 5, 6]);
          const k = rng.int(2, 6), k2 = rng.int(2, 6);
          const b = share(a, k), b2 = share(a, k2);
          if (k === k2 || b.d > 18 || b2.d > 18) continue;
          return { a, b, b2 };
        }
        return { a: { w: 0, n: 5, d: 6 }, b: { w: 0, n: 5, d: 12 }, b2: { w: 0, n: 5, d: 18 } };
      },
      build({ a, b, b2 }) {
        return {
          wording: 'Rover tasks',
          context: `tasks-${a.n}-${a.d}-${b.n}-${b.d}-${b2.n}-${b2.d}`,
          stem: `Imagine a rover has ${show(a)} of a battery charge left. Each task uses ${show(b)} of a charge.`,
          parts: [
            divFF(a, b, `How many tasks can the rover still do? Type the answer.`, { label: 'a', marks: 2 }),
            divFF(a, b2, `How many tasks could it do if each task used ${show(b2)} of a charge?`, {
              label: 'b',
              marks: 2,
            }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-jug`,
      band: 'exam',
      kind: 'word',
      wording: 'Cups from a jug',
      sample: (rng) => {
        // Both answers are whole numbers of two or more, and the two sizes differ.
        for (let i = 0; i < 200; i++) {
          const a = proper(rng, [3, 4, 5, 6]);
          const k = rng.int(2, 6), k2 = rng.int(2, 6);
          const b = share(a, k), b2 = share(a, k2);
          if (k === k2 || b.d > 18 || b2.d > 18) continue;
          return { a, b, b2 };
        }
        return { a: { w: 0, n: 5, d: 6 }, b: { w: 0, n: 5, d: 12 }, b2: { w: 0, n: 1, d: 6 } };
      },
      build({ a, b, b2 }) {
        return {
          wording: 'Cups from a jug',
          context: `jugcups-${a.n}-${a.d}-${b.n}-${b.d}-${b2.n}-${b2.d}`,
          stem: `Imagine a jug holds ${show(a)} of a litre of milk. A cup holds ${show(b)} of a litre.`,
          parts: [
            divFF(a, b, `How many cups can be filled from the jug? Type the answer.`, { label: 'a', marks: 2 }),
            divFF(a, b2, `How many cups could be filled if each cup held ${show(b2)} of a litre?`, {
              label: 'b',
              marks: 2,
            }),
          ],
        };
      },
    },
  ],
};
