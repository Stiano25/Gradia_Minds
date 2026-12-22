// DEC-7.03 Multiply a decimal by a decimal.
// answer = multiply the digits as whole numbers, then count the places (integer arithmetic).
// check = multiply the decimal values as floating point numbers, then round to the right number of places.
import { rat } from '../lib/answers.js';

const N = 'DEC-7.03';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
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

// a decimal is { n, p }: the digits as a whole number n, with p decimal places
const dec = ({ n, p }) => {
  const s = String(n).padStart(p + 1, '0');
  return p === 0 ? s : `${s.slice(0, s.length - p)}.${s.slice(s.length - p)}`;
};
const pow10 = (p) => 10 ** p;
const pickDigits = (rng, lo, hi) => {
  for (let i = 0; i < 200; i++) { const n = rng.int(lo, hi); if (n % 10 !== 0) return n; }
  return lo + 1;
};
const D = (rng, lo, hi, p) => ({ n: pickDigits(rng, lo, hi), p });
// Number-filled why lines for steps s1 (whole numbers) and s2 (decimal places), from the question's own numbers.
const decWhy = (a, b) => ({
  [`${N}/s1`]: `Without the points: ${a.n} x ${b.n} = ${a.n * b.n}.`,
  [`${N}/s2`]: `You counted the decimal places: ${a.p} + ${b.p} = ${a.p + b.p}.`,
});

// the product with its wrong answers; `order` says which mistakes to try first
function productPart(a, b, prompt, order, extra = {}) {
  const prod = a.n * b.n, P = a.p + b.p;
  const ans = rat(prod, pow10(P));
  const check = rat(Math.round(parseFloat(dec(a)) * parseFloat(dec(b)) * pow10(P)), pow10(P));
  const all = {
    1: { value: rat(prod, pow10(Math.max(a.p, b.p))), mistake: M(1) },
    2: { value: rat(prod, pow10(Math.min(a.p, b.p))), mistake: M(2) },
    3: { value: rat(prod, pow10(P + 1)), mistake: M(3) },
    4: { value: rat(prod), mistake: M(4) },
    5: { value: rat(a.n * (b.n > 1 ? b.n - 1 : b.n + 1), pow10(P)), mistake: M(5) },
  };
  // A "Hence" part has its own line: the digits come from (a), only the places change.
  const hence = `Same digits as in (a): ${a.n} × ${b.n} = ${prod}. Now use ${a.p} + ${b.p} = ${P} decimal places.`;
  const why = /\bHence\b/.test(prompt) ? Object.fromEntries([1, 2, 3, 4].map((i) => [S(i), hence])) : decWhy(a, b);
  return { ...extra, prompt, answer: ans, check, why, distractors: take(ans, order.map((k) => all[k]).concat([1, 2, 3, 4, 5].map((k) => all[k]))) };
}

export default {
  displayStyle: 'decimal',
  nodeId: N,
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: { id: M(1), did: 'counted the places of the longer number only', step: S(2), reveals: ['DEC-7.01'], feedback: 'Add the places from both numbers.' },
    [M(2)]: { id: M(2), did: 'counted too few places', step: S(2), reveals: ['DEC-7.02'], feedback: 'Is a part of the number bigger than the number itself? Check how many places you need.' },
    [M(3)]: { id: M(3), did: 'counted too many places', step: S(3), reveals: ['DEC-7.01'], feedback: 'Count the places in each number again and add them.' },
    [M(4)]: { id: M(4), did: 'forgot the decimal point', step: S(3), reveals: ['DEC-7.02'], feedback: 'Your answer is much too big. Put the decimal point back in.' },
    [M(5)]: { id: M(5), did: 'slipped in the times table', step: S(1), reveals: ['ROOT-multiplication-facts'], feedback: 'Recheck the multiplication of the digits.' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-tenths`, band: 'easy', kind: 'plain', wording: 'Work out',
      sample: (rng) => ({ a: { n: rng.int(2, 9), p: 1 }, b: { n: rng.int(2, 9), p: 1 } }),
      build({ a, b }) {
        return { wording: 'Work out', parts: [productPart(a, b, `Work out ${dec(a)} × ${dec(b)}.`, [1, 3, 4])] };
      },
    },
    {
      id: `${N}/t-easy-tenth-hundredth`, band: 'easy', kind: 'plain', wording: 'Calculate',
      sample: (rng) => ({ a: { n: rng.int(2, 9), p: 1 }, b: { n: rng.int(2, 9), p: 2 } }),
      build({ a, b }) {
        return { wording: 'Calculate', parts: [productPart(a, b, `Calculate ${dec(a)} × ${dec(b)}.`, [1, 2, 3])] };
      },
    },
    {
      id: `${N}/t-easy-whole-part`, band: 'easy', kind: 'plain', wording: 'Find the product',
      sample: (rng) => ({ a: D(rng, 11, 29, 1), b: { n: rng.int(2, 9), p: 1 } }),
      build({ a, b }) {
        return { wording: 'Find the product', parts: [productPart(a, b, `Find the product of ${dec(a)} and ${dec(b)}.`, [3, 4, 5])] };
      },
    },
    {
      id: `${N}/t-easy-of`, band: 'easy', kind: 'plain', wording: 'What is _ of _',
      sample: (rng) => ({ a: { n: rng.int(2, 9), p: 2 }, b: { n: rng.int(2, 9), p: 1 } }),
      build({ a, b }) {
        return { wording: 'What is _ of _', parts: [productPart(a, b, `What is ${dec(a)} of ${dec(b)}?`, [1, 2, 5])] };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-whole-hundredth`, band: 'standard', kind: 'plain', wording: 'Work out',
      sample: (rng) => ({ a: D(rng, 11, 29, 1), b: { n: rng.int(2, 9), p: 2 } }),
      build({ a, b }) {
        return { wording: 'Work out', parts: [productPart(a, b, `Work out ${dec(a)} × ${dec(b)}.`, [1, 2, 3])] };
      },
    },
    {
      id: `${N}/t-std-tenth-two-digit-hundredth`, band: 'standard', kind: 'plain', wording: 'Calculate',
      sample: (rng) => ({ a: D(rng, 21, 49, 1), b: D(rng, 11, 39, 2) }),
      build({ a, b }) {
        return { wording: 'Calculate', parts: [productPart(a, b, `Calculate ${dec(a)} × ${dec(b)}.`, [3, 4, 5])] };
      },
    },
    {
      id: `${N}/t-std-both-whole-part`, band: 'standard', kind: 'plain', wording: 'Find the product',
      sample: (rng) => ({ a: D(rng, 21, 59, 1), b: D(rng, 11, 39, 1) }),
      build({ a, b }) {
        return { wording: 'Find the product', parts: [productPart(a, b, `Find the product of ${dec(a)} and ${dec(b)}.`, [3, 4, 5])] };
      },
    },
    {
      id: `${N}/t-std-hundredths`, band: 'standard', kind: 'plain', wording: 'Work out',
      sample: (rng) => ({ a: { n: rng.int(2, 9), p: 2 }, b: D(rng, 11, 29, 2) }),
      build({ a, b }) {
        return { wording: 'Work out', parts: [productPart(a, b, `Work out ${dec(a)} × ${dec(b)}.`, [1, 3, 4])] };
      },
    },
    {
      id: `${N}/t-std-ribbon-word`, band: 'standard', kind: 'word', wording: 'Find the cost',
      sample: (rng) => ({ name: rng.pick(['Grace', 'Ruth', 'Mary']), rate: { n: rng.pick([75, 85, 125, 135, 185, 245]), p: 1 }, len: { n: rng.int(2, 9), p: 1 } }),
      build({ name, rate, len }) {
        const part = productPart(rate, len, `Imagine ribbon costs KSh ${Number(dec(rate)).toFixed(2)} per metre. ${name} buys ${dec(len)} m. Find the cost in KSh. (Leave out the units when you type.)`, [1, 3, 4]);
        // The prompt writes the rate as KSh 7.50 (2 places), not dec(rate); the generic why line would not match the written digits.
        delete part.why;
        return {
          wording: 'Find the cost',
          context: 'ribbon',
          parts: [part],
        };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-hence-gold`, band: 'exam', kind: 'plain', wording: 'Work out',
      sample: () => ({ a: { n: 45, p: 2 }, b: { n: 12, p: 2 }, c: { n: 45, p: 1 }, d: { n: 12, p: 1 } }),
      build({ a, b, c, d }) {
        return {
          wording: 'Work out',
          parts: [
            productPart(a, b, `Work out ${dec(a)} × ${dec(b)}.`, [1, 3, 4], { label: '(a)', marks: 2 }),
            productPart(c, d, `Hence, write down the value of ${dec(c)} × ${dec(d)}.`, [2, 3, 5], { label: '(b)', marks: 1 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-two-products`, band: 'exam', kind: 'plain', wording: 'Calculate',
      sample: () => ({ a: { n: 36, p: 1 }, b: { n: 25, p: 2 }, c: { n: 6, p: 2 }, d: { n: 15, p: 2 } }),
      build({ a, b, c, d }) {
        return {
          wording: 'Calculate',
          parts: [
            productPart(a, b, `Calculate ${dec(a)} × ${dec(b)}.`, [3, 4, 5], { label: '(a)', marks: 2 }),
            productPart(c, d, `Calculate ${dec(c)} × ${dec(d)}.`, [1, 3, 4], { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-drone-word`, band: 'exam', kind: 'word', wording: 'Find the product',
      sample: (rng) => ({ rate: { n: rng.pick([15, 25, 35, 45, 55, 65]), p: 2 }, t: rng.int(2, 9) }),
      build({ rate, t }) {
        const t1 = { n: t, p: 1 }, t2 = { n: t, p: 2 };
        return {
          wording: 'Find the product',
          context: 'drone',
          stem: `Imagine a small drone flies ${dec(rate)} km every minute.`,
          parts: [
            productPart(rate, t1, `How far does it fly in ${dec(t1)} of a minute? (Leave out the units when you type.)`, [1, 2, 3], { label: '(a)', marks: 2 }),
            productPart(rate, t2, `Hence, find how far it flies in ${dec(t2)} of a minute.`, [1, 4, 5], { label: '(b)', marks: 1 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-hence-shift`, band: 'exam', kind: 'plain', wording: 'Work out',
      sample: (rng) => {
        const A = pickDigits(rng, 21, 49), B = pickDigits(rng, 12, 19);
        return { a: { n: A, p: 2 }, b: { n: B, p: 2 }, c: { n: A, p: 1 }, d: { n: B, p: 1 } };
      },
      build({ a, b, c, d }) {
        return {
          wording: 'Work out',
          parts: [
            productPart(a, b, `Work out ${dec(a)} × ${dec(b)}.`, [3, 4, 1], { label: '(a)', marks: 2 }),
            productPart(c, d, `Hence, write down the value of ${dec(c)} × ${dec(d)}.`, [2, 3, 5], { label: '(b)', marks: 1 }),
          ],
        };
      },
    },
  ],
};
