// Shared helpers for the hand-written whole-number templates (WHL-7.07 ... WHL-7.16).
// A value is a rat()/list()/primes() from ./answers.js. Nothing here touches the engine.
import { rat, list } from './answers.js';

export const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Keep the wrong answers that are not the answer and not each other (at most n of them).
export function take(answer, cands, n = 3) {
  const out = [];
  for (const c of cands) {
    if (!c || !c.value || same(c.value, answer)) continue;
    if (out.some((o) => same(o.value, c.value))) continue;
    out.push(c);
    if (out.length === n) break;
  }
  return out;
}

// ---- text ----
export const fmt = (n) => n.toLocaleString('en-US');
// "a" or "an" before a number read aloud: 8, 80-89, 11, 18, 8,000, 11,000 ... take "an"; 180 and 1,100 do not.
export const aAn = (n) => {
  const d = String(Math.abs(Math.trunc(n)));
  return d[0] === '8' || (/^1[18]/.test(d) && d.length % 3 === 2) ? 'an' : 'a';
};
export const listWords = (xs) => (xs.length <= 2 ? xs.join(' and ') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
export const timesTxt = (xs) => xs.join(' × ');
export const ints = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
// 2 × 2 × 3 × 11 written as 2^2 × 3 × 11
export const indexTxt = (f) => Object.keys(f).map(Number).sort((a, b) => a - b).map((p) => (f[p] === 1 ? `${p}` : `${p}^${f[p]}`)).join(' × ');

// ---- names for word stories (English first names only, no "you" stories) ----
export const NAMES = ['Grace', 'David', 'Mary', 'Peter', 'Ruth', 'Daniel', 'Sarah', 'James', 'Esther', 'John', 'Faith', 'Joseph', 'Anna', 'Samuel'];
export const person = (rng) => rng.pick(NAMES);
export const twoPeople = (rng) => rng.shuffle(NAMES).slice(0, 2);

// ---- digits ----
export const digitsOf = (n) => String(Math.abs(n)).split('').map(Number);
export function digitSum(n) { let s = 0; for (let m = Math.abs(n); m > 0; m = Math.floor(m / 10)) s += m % 10; return s; }
export const onesDigit = (n) => Math.abs(n) % 10;
export const lastTwo = (n) => n % 100;
export const lastThree = (n) => n % 1000;
// The digits take turns: plus, minus, plus, minus ... from the left.
export function altSum(n) {
  let s = 0;
  digitsOf(n).forEach((d, i) => { s += i % 2 === 0 ? d : -d; });
  return s;
}
export function plusMinus(n) {
  const out = { plus: 0, minus: 0 };
  digitsOf(n).forEach((d, i) => { if (i % 2 === 0) out.plus += d; else out.minus += d; });
  return out;
}

// ---- primes ----
export function isPrime(n) {
  if (!Number.isInteger(n) || n < 2) return false;
  if (n % 2 === 0) return n === 2;
  for (let d = 3; d * d <= n; d += 2) if (n % d === 0) return false;
  return true;
}
export function primesUpTo(limit) {
  const out = [];
  for (let n = 2; n <= limit; n++) if (isPrime(n)) out.push(n);
  return out;
}
export function nextPrime(n) { let m = Math.floor(n) + 1; while (!isPrime(m)) m++; return m; }
export function prevPrime(n) { let m = Math.floor(n) - 1; while (m >= 2 && !isPrime(m)) m--; return m; }
// An odd number with no factor 2, 3 or 5 that is still composite: the "looks prime" trap (49, 77, 91 ...).
export function looksPrimeAbove(n) {
  for (let c = Math.max(2, Math.floor(n) + 1); ; c++) if (c % 2 && c % 3 && c % 5 && !isPrime(c)) return c;
}
export function looksPrimeBelow(n) {
  for (let c = Math.floor(n) - 1; c > 1; c--) if (c % 2 && c % 3 && c % 5 && !isPrime(c)) return c;
  return 1;
}
// A composite that ends in 5, just like 95 in the lesson.
export function endsInFiveAbove(n) { for (let c = Math.floor(n) + 1; ; c++) if (c % 10 === 5) return c; }
export function endsInFiveBelow(n) { for (let c = Math.floor(n) - 1; c > 1; c--) if (c % 10 === 5) return c; }

// ---- multiples (divisibility tests) ----
// Smallest multiple of k that is bigger than n / largest multiple of k that is smaller than n.
export const upTo = (n, k) => Math.ceil((n + 1) / k) * k;
export const downTo = (n, k) => Math.floor((n - 1) / k) * k;
export const smallestWithDigits = (len, k) => { const lo = 10 ** (len - 1); return lo + ((k - (lo % k)) % k); };
export const largestWithDigits = (len, k) => { const hi = 10 ** len - 1; return hi - (hi % k); };
// Search routes to the same numbers, for the independent check.
export const searchUp = (n, k) => { let m = Math.floor(n) + 1; while (m % k !== 0) m++; return m; };
export const searchDown = (n, k) => { let m = Math.ceil(n) - 1; while (m % k !== 0) m--; return m; };
// Smallest k-digit number whose ones digit is d (0 or 5 for the tests for 5 and 10).
export const withOnes = (n, d) => { const m = Math.floor(n / 10) * 10 + d; return m > n ? m : m + 10; };

// ---- factorisation ----
export function factorise(n) {
  const f = {};
  let m = n;
  for (let p = 2; p * p <= m; p++) while (m % p === 0) { f[p] = (f[p] || 0) + 1; m /= p; }
  if (m > 1) f[m] = (f[m] || 0) + 1;
  return f;
}
// Independent route: pull the primes out of a sieve list, biggest first.
export function factoriseSieve(n) {
  const ps = primesUpTo(n);
  const f = {};
  let rest = n;
  for (const p of ps) while (rest % p === 0) { f[p] = (f[p] || 0) + 1; rest /= p; }
  return f;
}
export function factorList(n) {
  const f = factorise(n);
  const out = [];
  for (const p of Object.keys(f).map(Number).sort((a, b) => a - b)) for (let i = 0; i < f[p]; i++) out.push(p);
  return out;
}
export const valueOf = (f) => Object.entries(f).reduce((v, [p, e]) => v * Number(p) ** e, 1);
export function factorsOf(n) {
  const out = [];
  for (let d = 1; d * d <= n; d++) if (n % d === 0) { out.push(d); if (d !== n / d) out.push(n / d); }
  return out.sort((a, b) => a - b);
}
export const smallestPrimeFactor = (n) => factorList(n)[0];

// ---- GCD and LCM ----
export const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
export const gcdAll = (xs) => xs.reduce((g, x) => gcd(g, x));
export const lcm2 = (a, b) => (a / gcd(a, b)) * b;
export const lcmAll = (xs) => xs.reduce((l, x) => lcm2(l, x), 1);
// GCD the lesson way: shared primes only, lowest power of each.
export function gcdByPrimes(xs) {
  const fs = xs.map(factorise);
  const shared = Object.keys(fs[0]).map(Number).filter((p) => fs.every((f) => f[p]));
  return shared.reduce((v, p) => v * p ** Math.min(...fs.map((f) => f[p])), 1);
}
// LCM the lesson way: every prime, highest power.
export function lcmByPrimes(xs) {
  const fs = xs.map(factorise);
  const all = [...new Set(fs.flatMap((f) => Object.keys(f).map(Number)))];
  return all.reduce((v, p) => v * p ** Math.max(...fs.map((f) => f[p] || 0)), 1);
}
// Independent route: the biggest number that divides all (walk the factor lists).
export function gcdByList(xs) {
  const lists = xs.map(factorsOf);
  return Math.max(...lists[0].filter((d) => lists.every((l) => l.includes(d))));
}
// Independent route: the first common multiple (walk up in steps of the biggest number).
export function lcmBySearch(xs) {
  const big = Math.max(...xs);
  let m = big;
  while (!xs.every((x) => m % x === 0)) m += big;
  return m;
}
export const sharedPrimes = (xs) => { const fs = xs.map(factorise); return Object.keys(fs[0]).map(Number).filter((p) => fs.every((f) => f[p])).sort((a, b) => a - b); };
export const lowestPower = (xs, p) => Math.min(...xs.map((x) => factorise(x)[p] || 0));
export const highestPower = (xs, p) => Math.max(...xs.map((x) => factorise(x)[p] || 0));

// A part for a plain number answer: value, independent check, why lines, wrong answers.
export const ratPart = (prompt, A, check, why, cands, extra = {}) => ({
  ...extra,
  prompt,
  answer: rat(A),
  check: rat(check),
  why,
  distractors: take(rat(A), cands),
});
