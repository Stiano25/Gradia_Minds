// INT-9.02 Multiply integers.
// answer = sign rule on the sizes; check = repeated addition (and minute by minute for the stories).
import { realMinus } from '../lib/minus.js';
import { rat } from '../lib/answers.js';

const N = 'INT-9.02';
const M = (n) => `${N}/m${n}`;
const GIRLS = ['Sarah', 'Grace', 'Ruth', 'Mary'];

// ---- two independent routes to a product ----
const abs = (x) => Math.abs(x);
const prod = (xs) => { // sign rule on the sizes
  const negs = xs.filter((x) => x < 0).length;
  return (negs % 2 ? -1 : 1) * xs.reduce((s, x) => s * abs(x), 1);
};
const times = (a, b) => { // repeated addition: b copies of a, then flip if b is negative
  let sum = 0;
  for (let i = 0; i < abs(b); i++) sum += a;
  return b < 0 ? -sum : sum;
};
const chain = (xs) => xs.slice(1).reduce((acc, x) => times(acc, x), xs[0]);
const slip = (xs) => { // times-table slip: first size multiplied one time too many, sign kept right
  const sgn = prod(xs) < 0 ? -1 : 1;
  return sgn * abs(xs[0]) * (abs(xs[1]) + 1) * xs.slice(2).reduce((s, x) => s * abs(x), 1);
};
const bracket = (x) => (x < 0 ? `(${x})` : `${x}`);
// Number-filled why lines for s1 (multiply the sizes) and s2 (decide the sign), from the question's own numbers.
const sizeWhy = (xs) => `Multiply without the signs first: ${xs.map(abs).join(' x ')} = ${xs.reduce((s, x) => s * abs(x), 1)}.`;
const signWhy = (xs) => (xs.filter((x) => x < 0).length % 2 ? 'The signs were different, so the answer is negative.' : 'The signs were the same, so the answer is positive.');
const intWhy = (xs, withSign = true) => {
  const w = { [`${N}/s1`]: sizeWhy(xs) };
  if (withSign) w[`${N}/s2`] = signWhy(xs);
  return w;
};

// A part that only adds the change on: every step shows that addition, not a multiplication.
const addWhy = (line) => ({ [`${N}/s1`]: line, [`${N}/s2`]: line, [`${N}/s3`]: line });

// Wrong answers from named mistakes, in the order given; keeps the first three that are different values.
function wrongs(xs, order, base = 0, carry = (v) => v) {
  const ans = prod(xs);
  const negs = xs.filter((x) => x < 0).length;
  const make = {
    1: () => (negs >= 2 && negs % 2 === 0 ? -ans : null), // two negatives stay negative
    2: () => xs.reduce((s, x) => s + x, 0), // added
    3: () => xs.slice(1).reduce((s, x) => s - x, xs[0]), // subtracted
    4: () => slip(xs), // times-table slip
  };
  const out = [];
  const seen = new Set([carry(ans + base)]);
  for (const k of order) {
    const v = make[k]();
    if (v === null) continue;
    const w = carry(v + base);
    if (seen.has(w)) continue;
    seen.add(w);
    out.push({ value: rat(w), mistake: M(k) });
    if (out.length === 3) break;
  }
  if (out.length < 2) throw new Error('too few distractors');
  return out;
}
const anyNeg = (rng) => { // two signs, at least one negative
  const s = rng.pick([[-1, 1], [1, -1], [-1, -1]]);
  return s;
};

export default realMinus({
  nodeId: N,
  steps: [`${N}/s1`, `${N}/s2`, `${N}/s3`],
  mistakes: {
    [M(1)]: { id: M(1), did: 'two negatives stay negative', step: `${N}/s2`, reveals: [N], feedback: 'Two minus signs multiplied together give a positive answer.' },
    [M(2)]: { id: M(2), did: 'added instead of multiplied', step: `${N}/s1`, reveals: ['INT-9.01', 'ROOT-multiplication-as-repeated-addition'], feedback: 'You need to multiply here, not add.' },
    [M(3)]: { id: M(3), did: 'subtracted instead of multiplied', step: `${N}/s1`, reveals: ['INT-9.01'], feedback: 'You need to multiply here, not subtract.' },
    [M(4)]: { id: M(4), did: 'times-table slip in the sizes', step: `${N}/s1`, reveals: ['ROOT-multiplication-facts'], feedback: 'Recheck the times table. Multiply the sizes again.' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-one-negative`, band: 'easy', kind: 'plain', wording: 'Work out',
      sample: (rng) => ({ a: rng.int(2, 9), b: rng.int(2, 9), negFirst: rng.pick([true, false]) }),
      build({ a, b, negFirst }) {
        const xs = negFirst ? [-a, b] : [a, -b];
        return {
          wording: 'Work out',
          parts: [{
            prompt: `Work out ${bracket(xs[0])} × ${bracket(xs[1])}.`,
            answer: rat(prod(xs)), check: rat(times(xs[0], xs[1])),
            why: intWhy(xs),
            distractors: wrongs(xs, [2, 3, 4]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-two-negatives`, band: 'easy', kind: 'plain', wording: 'Multiply',
      sample: (rng) => ({ a: rng.int(2, 6), b: rng.int(2, 6) }),
      build({ a, b }) {
        const xs = [-a, -b];
        return {
          wording: 'Multiply',
          parts: [{
            prompt: `Multiply ${bracket(xs[0])} by ${bracket(xs[1])}.`,
            answer: rat(prod(xs)), check: rat(times(xs[0], xs[1])),
            why: intWhy(xs),
            distractors: wrongs(xs, [1, 4, 2, 3]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-product-of`, band: 'easy', kind: 'plain', wording: 'Find the product of',
      sample: (rng) => { const s = anyNeg(rng); return { a: rng.int(3, 9), b: rng.int(3, 9), sa: s[0], sb: s[1] }; },
      build({ a, b, sa, sb }) {
        const xs = [sa * a, sb * b];
        return {
          wording: 'Find the product of',
          parts: [{
            prompt: `Find the product of ${bracket(xs[0])} and ${bracket(xs[1])}.`,
            answer: rat(prod(xs)), check: rat(times(xs[0], xs[1])),
            why: intWhy(xs),
            distractors: wrongs(xs, [1, 2, 3, 4]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-no-multiply-sign`, band: 'easy', kind: 'plain', wording: 'Work out',
      sample: (rng) => { const s = anyNeg(rng); return { a: rng.int(2, 8), b: rng.int(2, 8), sa: s[0], sb: s[1] }; },
      build({ a, b, sa, sb }) {
        const xs = [sa * a, sb * b];
        return {
          wording: 'Work out',
          parts: [{
            prompt: `Work out ${bracket(xs[0])}(${xs[1]}).`,
            answer: rat(prod(xs)), check: rat(times(xs[0], xs[1])),
            why: intWhy(xs),
            distractors: wrongs(xs, [4, 3, 1, 2]),
          }],
        };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-two-digit`, band: 'standard', kind: 'plain', wording: 'What is ... times ...',
      sample: (rng) => { const s = anyNeg(rng); return { a: rng.int(11, 16), b: rng.int(3, 9), sa: s[0], sb: s[1], flip: rng.pick([true, false]) }; },
      build({ a, b, sa, sb, flip }) {
        const xs = flip ? [sb * b, sa * a] : [sa * a, sb * b];
        return {
          wording: 'What is ... times ...',
          parts: [{
            prompt: `What is ${bracket(xs[0])} times ${bracket(xs[1])}?`,
            answer: rat(prod(xs)), check: rat(times(xs[0], xs[1])),
            why: intWhy(xs),
            distractors: wrongs(xs, [4, 2, 3, 1]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-big-two-negatives`, band: 'standard', kind: 'plain', wording: 'Multiply',
      sample: (rng) => ({ a: rng.int(6, 9), b: rng.int(6, 9) }),
      build({ a, b }) {
        const xs = [-a, -b];
        return {
          wording: 'Multiply',
          parts: [{
            prompt: `Multiply ${bracket(xs[0])} × ${bracket(xs[1])}.`,
            answer: rat(prod(xs)), check: rat(times(xs[0], xs[1])),
            why: intWhy(xs),
            distractors: wrongs(xs, [1, 4, 3, 2]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-three-factors`, band: 'standard', kind: 'plain', wording: 'Work out',
      sample: (rng) => ({ a: rng.int(2, 5), b: rng.int(2, 5), c: rng.int(2, 5), pos: rng.int(0, 2) }),
      build({ a, b, c, pos }) {
        const xs = [-a, -b, -c];
        xs[pos] = -xs[pos]; // exactly one factor positive
        return {
          wording: 'Work out',
          parts: [{
            prompt: `Work out ${xs.map(bracket).join(' × ')}. Do it in two steps.`,
            answer: rat(prod(xs)), check: rat(chain(xs)),
            why: intWhy(xs, false),
            distractors: wrongs(xs, [1, 4, 2, 3]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-temperature`, band: 'standard', kind: 'word', wording: 'Find the total change',
      sample: (rng) => ({ a: rng.int(2, 6), b: rng.int(3, 9) }),
      build({ a, b }) {
        const xs = [-a, b];
        return {
          wording: 'Find the total change',
          context: 'temperature',
          parts: [{
            prompt: `The temperature falls by ${a} °C every hour for ${b} hours. Find the total change in temperature as a number (a fall is negative). Leave out the units when you type.`,
            answer: rat(prod(xs)), check: rat(times(xs[0], xs[1])),
            why: intWhy(xs),
            distractors: wrongs(xs, [4, 2, 3]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-debts`, band: 'standard', kind: 'word', wording: 'Work out the total',
      sample: (rng) => ({ name: rng.pick(GIRLS), a: rng.int(12, 24), b: rng.int(3, 6) }),
      build({ name, a, b }) {
        const xs = [b, -a];
        return {
          wording: 'Work out the total',
          context: 'debts',
          parts: [{
            prompt: `${name} owes KSh ${a} to each of ${b} friends. A debt counts as a negative amount, so each debt is (-${a}). Work out ${b} × (-${a}) to find her total in debts. Leave out the units when you type.`,
            answer: rat(prod(xs)), check: rat(times(xs[0], xs[1])),
            why: intWhy(xs),
            distractors: wrongs(xs, [4, 2, 3]),
          }],
        };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-diver`, band: 'exam', kind: 'word', wording: 'Write down the total change, then find the final depth',
      sample: (rng) => ({ name: rng.pick(GIRLS), s: rng.int(3, 8), r: rng.int(2, 6), t: rng.int(3, 5) }),
      build({ name, s, r, t }) {
        const xs = [-r, t];
        let depth = -s; for (let i = 0; i < t; i++) depth -= r; // minute by minute
        let change = 0; for (let i = 0; i < t; i++) change -= r;
        const a = wrongs(xs, [4, 2, 3]);
        const b = wrongs(xs, [4, 2, 3], -s); // the same slips, carried into the final depth
        return {
          wording: 'Write down the total change, then find the final depth',
          context: 'diver',
          stem: `${name} is a diver at -${s} m, which is ${s} m below the surface. She descends ${r} m each minute for ${t} minutes.`,
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: 'Write down the total change in her depth. Going down is a negative change. Leave out the units when you type.',
              answer: rat(prod(xs)), check: rat(change), why: intWhy(xs), distractors: a,
            },
            {
              label: '(b)', marks: 2,
              prompt: 'Find her final depth. Use a negative number for below the surface. Leave out the units when you type.',
              answer: rat(-s + prod(xs)), check: rat(depth), distractors: b,
              why: addWhy(`You added the change to the start depth: (-${s}) + (${prod(xs)}) = ${-s + prod(xs)}.`),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-big-two-negatives`, band: 'exam', kind: 'plain', wording: 'Work out',
      sample: (rng) => ({ a: rng.int(12, 19), b: rng.int(3, 8) }),
      build({ a, b }) {
        const xs = [-a, -b];
        return {
          wording: 'Work out',
          parts: [{
            marks: 2,
            prompt: `Work out ${bracket(xs[0])} × ${bracket(xs[1])}.`,
            answer: rat(prod(xs)), check: rat(times(xs[0], xs[1])),
            why: intWhy(xs),
            distractors: wrongs(xs, [1, 4, 3, 2]),
          }],
        };
      },
    },
    {
      id: `${N}/t-exam-chain`, band: 'exam', kind: 'plain', wording: 'Work out, then use your answer',
      sample: (rng) => ({ a: rng.int(4, 9), b: rng.int(3, 6), c: rng.int(2, 3) }),
      build({ a, b, c }) {
        const p = [-a, -b];
        const q = [-a, -b, -c];
        return {
          wording: 'Work out, then use your answer',
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: `Work out ${bracket(p[0])} × ${bracket(p[1])}.`,
              answer: rat(prod(p)), check: rat(times(p[0], p[1])),
              why: intWhy(p),
              distractors: wrongs(p, [1, 4, 2, 3]),
            },
            {
              label: '(b)', marks: 2,
              prompt: `Use your answer to (a) to work out ${q.map(bracket).join(' × ')}.`,
              answer: rat(prod(q)), check: rat(chain(q)),
              distractors: wrongs(q, [4, 2, 3]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-fees`, band: 'exam', kind: 'word', wording: 'Find the total change in her balance',
      sample: (rng) => { const f = rng.int(5, 15), w = rng.int(3, 8); return { name: rng.pick(GIRLS), f, w, bal: f * w + rng.int(10, 80) }; },
      build({ name, f, w, bal }) {
        const xs = [-f, w];
        let change = 0; for (let i = 0; i < w; i++) change -= f; // one transfer at a time
        const a = wrongs(xs, [4, 2, 3]);
        const b = wrongs(xs, [4, 2, 3], bal);
        return {
          wording: 'Find the total change in her balance',
          context: 'fees',
          stem: `Each mobile-money transfer costs ${name} KSh ${f} in fees. She makes ${w} transfers this week.`,
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: 'Find the total change in her balance from the fees. A fee is a negative change. Leave out the units when you type.',
              answer: rat(prod(xs)), check: rat(change), why: intWhy(xs), distractors: a,
            },
            {
              label: '(b)', marks: 2,
              prompt: `Her balance was KSh ${bal} before the transfers. Find her balance after the fees. Leave out the units when you type.`,
              answer: rat(bal + prod(xs)), check: rat(bal + change), distractors: b,
              why: addWhy(`You added the change to the start balance: ${bal} + (${prod(xs)}) = ${bal + prod(xs)}.`),
            },
          ],
        };
      },
    },
  ],
});
