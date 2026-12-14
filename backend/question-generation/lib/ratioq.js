// Shared helpers for the hand-written RATIO question templates (RATIO-8.01 ... RATIO-R.01).
// A ratio is handled as an array of whole numbers; an amount is a rat() from ./answers.js.
// Nothing here changes an existing file: engine.js, answers.js, validate.js and export-player.js stay as they are.
import { rat, list } from './answers.js';

export const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
export const gcdAll = (xs) => xs.reduce((g, x) => gcd(g, x), 0);
export const lcm2 = (a, b) => (a / gcd(a, b)) * b;
export const lcmAll = (ds) => ds.reduce((l, d) => lcm2(l, d), 1);
export const sum = (xs) => xs.reduce((s, x) => s + x, 0);
export const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// 2500 -> "2,500", so money in a prompt reads the way it is written in Kenya.
export const nf = (n) => Number(n).toLocaleString('en-US');
export const money = (n) => `KSh ${nf(n)}`;
export const cents = (n) => `KSh ${Number(n).toFixed(2)}`;
export const ratioTxt = (rs) => rs.join(' : ');

export const reduce = (ns) => {
  const g = gcdAll(ns) || 1;
  return ns.map((n) => n / g);
};
export const listOf = (ns) => list(...ns.map((n) => rat(n)));

// The only first names allowed in a word story (English first names, spread evenly).
export const NAMES = ['Grace', 'David', 'Mary', 'Peter', 'Ruth', 'Daniel', 'Sarah', 'James', 'Esther', 'John', 'Faith', 'Joseph', 'Anna', 'Samuel'];
export const people = (rng, k) => rng.shuffle(NAMES).slice(0, k);
export const someone = (rng) => rng.pick(NAMES);

export const divisors = (n) => {
  const out = [];
  for (let d = 2; d < n; d++) if (n % d === 0) out.push(d);
  return out;
};
export const smallestPrime = (n) => {
  for (let p = 2; p <= n; p++) if (n % p === 0) return p;
  return n;
};

// k distinct numbers 1..max with no common factor: a ratio already in its simplest form.
export function pickRatio(rng, k, max) {
  for (;;) {
    const t = [];
    while (t.length < k) {
      const x = rng.int(1, max);
      if (!t.includes(x)) t.push(x);
    }
    if (gcdAll(t) === 1) return t;
  }
}
export function pickRatioSorted(rng, k, max) {
  return pickRatio(rng, k, max).sort((a, b) => a - b);
}

// Keep the wrong answers that are not the answer and not each other (at most n of them).
// Fewer than two left is a bug in the caller: the engine then draws new numbers.
export function take(answer, cands, n = 3) {
  const out = [];
  for (const c of cands) {
    if (!c || !c.value) continue;
    if (same(c.value, answer)) continue;
    if (out.some((o) => same(o.value, c.value))) continue;
    out.push(c);
    if (out.length === n) break;
  }
  if (out.length < 2) throw new Error('too few distractors');
  return out;
}

// Number-filled why lines: { s1: 'You ...' } -> { 'NODE/s1': 'You ...' }, dropping the empty ones.
export function whys(N, lines) {
  const out = {};
  for (const [s, line] of Object.entries(lines)) if (line) out[`${N}/${s}`] = line;
  return out;
}

// Divide by one prime factor at a time: the independent route to a simplest-form ratio.
export function byFactors(ns) {
  let cur = [...ns];
  for (let d = 2; d <= Math.max(...cur); d++) while (cur.every((n) => n % d === 0)) cur = cur.map((n) => n / d);
  return cur;
}

// Everything a "put a ratio in its simplest form" question needs, bound to one node id:
// the answer, the independent check, the wrong ratios of the node's mistake map, and the why lines.
export function ratioKit(N) {
  const M = (n) => `${N}/m${n}`;
  const S = (n) => `${N}/s${n}`;
  const answerOf = (ns) => listOf(reduce(ns));
  const checkOf = (ns) => listOf(byFactors(ns));
  // Wrong ratios for the numbers as written: divided by a factor that is not the GCD (m3),
  // divided by one prime factor only (m4), and written the other way round (m5).
  function wrongs(ns, order, extra = {}) {
    const g = gcdAll(ns) || 1;
    const p = smallestPrime(g);
    const make = {
      m3: () => (g / p > 1 ? ns.map((n) => n / (g / p)) : null),
      m4: () => (p < g ? ns.map((n) => n / p) : null),
      m5: () => [...ns].reverse(),
      ...extra,
    };
    const cands = [];
    for (const k of order) {
      const v = make[k] && make[k]();
      if (v && v.every((n) => Number.isInteger(n) && n > 0)) cands.push({ value: listOf(v), mistake: M(k.slice(1)) });
    }
    return take(answerOf(ns), cands);
  }
  // `first` is the same-unit line, left out when both parts are already in the same unit.
  const whyTwo = (ns, g, first) =>
    whys(N, {
      s1: first,
      // a converted number is not on screen, so the conversion comes first on the same line
      s2: [first, `The biggest number that divides ${ns[0]} and ${ns[1]} is ${g}.`].filter(Boolean).join(' ').length <= 120
        ? [first, `The biggest number that divides ${ns[0]} and ${ns[1]} is ${g}.`].filter(Boolean).join(' ')
        : `The biggest number that divides ${ns[0]} and ${ns[1]} is ${g}.`,
      s3: `You divided both numbers by ${g}: ${ns[0]} ÷ ${g} = ${ns[0] / g} and ${ns[1]} ÷ ${g} = ${ns[1] / g}.`,
      s4: `${ns[0]} : ${ns[1]} = ${ns[0] / g} : ${ns[1] / g}. Only 1 divides both ${ns[0] / g} and ${ns[1] / g}.`,
    });
  const whyThree = (ns, g) => {
    const out = reduce(ns);
    return whys(N, {
      s2: `The biggest number that divides ${ns.join(', ')} is ${g}.`,
      s3: `Divide ${ns.join(', ')} by ${g}: you get ${out.join(', ')}.`,
      s4: `${ns.join(' : ')} = ${out.join(' : ')}. Only 1 divides all of ${out.join(', ')}.`,
    });
  };
  // A pair already in its simplest form, so multiplying it by g gives the question's numbers.
  const pair = (rng, max = 12) => {
    for (;;) {
      const x = rng.int(1, max);
      const y = rng.int(2, max + 3);
      if (x !== y && gcd(x, y) === 1) return [x, y];
    }
  };
  return { M, S, answerOf, checkOf, wrongs, whyTwo, whyThree, pair };
}
