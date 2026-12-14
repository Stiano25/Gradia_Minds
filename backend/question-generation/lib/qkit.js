// Shared helpers for the hand-written fraction templates (FRAC-7.01 ... FRAC-8.03).
// An operand is { w, n, d } (whole part, top, bottom); a value is a rat() from ./answers.js.
import { rat } from './answers.js';

export const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
export const lcm2 = (a, b) => (a / gcd(a, b)) * b;
export const lcmAll = (ds) => ds.reduce((l, d) => lcm2(l, d), 1);
export const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export const top = (o) => o.w * o.d + o.n;
export const val = (o) => rat(top(o), o.d);
export const show = (o) => (o.n === 0 ? `${o.w}` : o.w ? `${o.w} ${o.n}/${o.d}` : `${o.n}/${o.d}`);
export const pair = (r) => (r.d === 1 ? `${r.n}` : `${r.n}/${r.d}`);
// 7/4 shown as 1 3/4 (and -7/4 as -1 3/4), for prompts and why lines.
export function mixedTxt(r) {
  if (r.d === 1) return `${r.n}`;
  const sign = r.n < 0 ? '-' : '';
  const a = Math.abs(r.n), w = Math.trunc(a / r.d), rem = a - w * r.d;
  return w === 0 ? `${sign}${a}/${r.d}` : `${sign}${w} ${rem}/${r.d}`;
}
export const listWords = (xs) => (xs.length <= 2 ? xs.join(' and ') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

// Keep the wrong answers that are not the answer and not each other (at most n of them).
export function take(answer, cands, n = 3) {
  const out = [];
  for (const c of cands) {
    if (!c.value || same(c.value, answer)) continue;
    if (out.some((o) => same(o.value, c.value))) continue;
    out.push(c);
    if (out.length === n) break;
  }
  return out;
}

export function proper(rng, ds) {
  const d = rng.pick(ds);
  for (let i = 0; i < 200; i++) {
    const n = rng.int(1, d - 1);
    if (gcd(n, d) === 1) return { w: 0, n, d };
  }
  return { w: 0, n: 1, d };
}
export function frac(rng, ds, w = 0) {
  const p = proper(rng, ds);
  return { w, n: p.n, d: p.d };
}
export const whole = (n) => ({ w: n, n: 0, d: 1 });
export const unit = (d) => ({ w: 0, n: 1, d });

// Exact arithmetic on rat() values.
export const R = {
  add: (a, b) => rat(a.n * b.d + b.n * a.d, a.d * b.d),
  sub: (a, b) => rat(a.n * b.d - b.n * a.d, a.d * b.d),
  mul: (a, b) => rat(a.n * b.n, a.d * b.d),
  div: (a, b) => rat(a.n * b.d, a.d * b.n),
  neg: (a) => rat(-a.n, a.d),
  inv: (a) => rat(a.d, a.n),
  of: (n) => rat(n),
};
export const sumOf = (xs) => xs.reduce((s, x) => R.add(s, x), rat(0));
export const isOne = (a) => a.n === a.d;
// Add a fraction to itself k times (the "k lots of it" picture, used as a second route).
export function repeatAdd(o, k) {
  let n = 0;
  for (let i = 0; i < k; i++) n += top(o);
  return rat(n, o.d);
}
// Number-filled why line for the common-denominator step.
export function denomWhy(items) {
  const ds = [...new Set(items.map((i) => i.d))];
  if (ds.length === 1) return `Both bottoms are already ${ds[0]}, so the pieces are the same size.`;
  return `The common denominator of ${listWords(ds)} is ${lcmAll(ds)}.`;
}
