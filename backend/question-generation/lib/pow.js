// Shared helpers for the hand-written squares-and-roots templates (POW-7.01 ... POW-9.10).
// A decimal is { n, p }: the value n / 10^p (p may be negative for tens, hundreds, thousands).
// A rounded value is { m, k }: the value m / 10^k, so dp is k and the nearest place is 10^-k.
// Fractions, operands and the wrong-answer filter live in ./qkit.js; only the powers and roots
// helpers that qkit has no use for live here.
// Nothing here is generated: build-modules.js only writes templates/<NODE>.js, and it leaves a
// module alone when it carries no `pending` flag.
import { rat } from './answers.js';

export const pow10 = (p) => (p >= 0 ? 10 ** p : Number(`1e${p}`)); // 10 ** -4 is 0.00009999999999999999 on some engines
export const span = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
// A letter power as the learner types it: x^3, and a letter on its own for index 1.
export const pw = (v, e) => (e === 1 ? v : `${v}^${e}`);
// n multiplied by itself count times, one step at a time (an independent route to a power).
export function times(n, count) {
  let t = 1;
  for (let i = 0; i < count; i++) t *= n;
  return t;
}

// ---- a decimal is { n, p }: the value n / 10^p ----
export const digitsOf = (n, p) => String(n).padStart(p + 1, '0');
export function dec(n, p) {
  if (p < 0) return String(n * pow10(-p));
  const s = digitsOf(n, p);
  return p === 0 ? s : `${s.slice(0, s.length - p)}.${s.slice(s.length - p)}`;
}
export const valueOf = (n, p) => Number(dec(n, p));
export const rv = (m, k) => (k >= 0 ? rat(m, pow10(k)) : rat(m * pow10(-k)));

// The power of ten of the first significant figure: 4068/10^6 = 0.004068 starts at 10^-3.
export function firstFigPow(n, p) {
  const s = digitsOf(n, p);
  const intLen = s.length - p;
  for (let i = 0; i < s.length; i++) if (s[i] !== '0') return intLen - 1 - i;
  return null;
}

// Round n / 10^p to k decimal places (k may be negative: nearest 10, 100, ...). Half up.
export function roundAt(n, p, k) {
  const drop = p - k;
  if (drop <= 0) return { m: n * pow10(-drop), k };
  const q = pow10(drop);
  const a = Math.abs(n);
  const m = Math.floor(a / q) + ((a % q) * 2 >= q ? 1 : 0);
  return { m: n < 0 ? -m : m, k };
}
// The same rounding done by writing the kept digits and carrying 1 (9 becomes 0, carry to the left).
export function roundByCarry(n, p, k) {
  const drop = p - k;
  if (drop <= 0) return { m: n * pow10(-drop), k };
  const s = digitsOf(Math.abs(n), p);
  const kept = s.slice(0, s.length - drop).split('');
  if (Number(s[s.length - drop]) >= 5) {
    let i = kept.length - 1;
    for (; i >= 0; i--) {
      if (kept[i] !== '9') { kept[i] = String(Number(kept[i]) + 1); break; }
      kept[i] = '0';
    }
    if (i < 0) kept.unshift('1');
  }
  const m = Number(kept.join(''));
  return { m: n < 0 ? -m : m, k };
}
// The kept digits with the rest cut off: never rounded up.
export function cutAt(n, p, k) {
  const drop = p - k;
  if (drop <= 0) return { m: n * pow10(-drop), k };
  const q = pow10(drop);
  return { m: Math.floor(n / q), k };
}

// n / 10^p rounded to `sf` significant figures.
export function sfOf(n, p, sf) {
  const k = sf - 1 - firstFigPow(n, p);
  return { ...roundAt(n, p, k), k };
}
// (n / 10^p)^2 to `sf` significant figures: the four-figure table value of a square.
export const sq4 = (n, p, sf = 4) => sfOf(n * n, 2 * p, sf);

// The true value of √(n / 10^p) as a number (used for the `exact` field of a rounded answer).
export const rootOf = (n, p = 0) => Number(Math.sqrt(n / pow10(p)).toPrecision(10));
// √(n / 10^p) to `sf` significant figures, as { m, k }. A four-figure table gives four figures, so the
// answer is always rounded. Throws when the value sits on a rounding boundary (the table would be
// ambiguous) or when the value is not the root of the digits at all.
export function root4(n, p = 0, sf = 4) {
  const y = Math.sqrt(n / pow10(p));
  if (!Number.isFinite(y)) throw new Error(`no root of ${n}/${pow10(p)}`);
  let k = sf - 1 - Math.floor(Math.log10(y));
  let m = Math.round(Number((y * pow10(k)).toPrecision(12)));
  // one correction step in case the power of ten was read a hair out
  if (String(Math.abs(m)).length > sf) { k -= 1; m = Math.round(Number((y * pow10(k)).toPrecision(12))); }
  if (String(Math.abs(m)).length < sf) { k += 1; m = Math.round(Number((y * pow10(k)).toPrecision(12))); }
  if (String(Math.abs(m)).length !== sf) throw new Error(`root of ${n}/${pow10(p)} is not ${sf} figures`);
  if (Math.abs(Math.abs(y * pow10(k) - Math.trunc(y * pow10(k))) - 0.5) < 1e-6) throw new Error(`root of ${n}/${pow10(p)} sits on a rounding boundary`);
  return { m, k };
}

// ---- whole numbers ----
export const isSquare = (n) => Number.isInteger(Math.sqrt(n));
export const sqRoot = (n) => Math.round(Math.sqrt(n));
// Prime factors as { 2: 2, 3: 4 } for 324.
export function factors(n) {
  const f = {};
  let m = n;
  for (let d = 2; d * d <= m; d++) while (m % d === 0) { f[d] = (f[d] || 0) + 1; m /= d; }
  if (m > 1) f[m] = (f[m] || 0) + 1;
  return f;
}
// One number from each pair: 81 = 3 × 3 × 3 × 3 gives 3 × 3 = 9, and 32 = 2^5 gives 2 × 2 = 4.
export function fromPairs(n) {
  const f = factors(n);
  let out = 1;
  for (const p of Object.keys(f).map(Number)) out *= p ** Math.floor(f[p] / 2);
  return out;
}
// The distinct primes multiplied once: 324 = 2 × 2 × 3 × 3 × 3 × 3 gives 2 × 3 = 6.
export function distinctPrimes(n) {
  let out = 1;
  for (const p of Object.keys(factors(n)).map(Number)) out *= p;
  return out;
}
// A factorisation written out in full: { 2: 2, 3: 4 } gives "2 × 2 × 3 × 3 × 3 × 3".
export const factorTxt = (f) => Object.keys(f).map(Number).sort((a, b) => a - b)
  .flatMap((p) => Array.from({ length: f[p] }, () => String(p))).join(' × ');
