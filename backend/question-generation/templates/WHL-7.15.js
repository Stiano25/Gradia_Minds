// WHL-7.15 LCM by the factor method.
// answer = LCM by prime factors (highest powers); check = brute-force search of multiples.
import { rat, primes } from '../lib/answers.js';

const N = 'WHL-7.15';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
const gcdAll = (xs) => xs.reduce(gcd);

// ---- answer route: prime factors ----
function factorise(n) {
  const f = {};
  for (let p = 2; n > 1; p++) while (n % p === 0) { f[p] = (f[p] || 0) + 1; n /= p; }
  return f;
}
function lcmFactors(nums) {
  const f = {};
  for (const n of nums) for (const [p, e] of Object.entries(factorise(n))) f[p] = Math.max(f[p] || 0, e);
  return f;
}
const valueOf = (f) => Object.entries(f).reduce((v, [p, e]) => v * Number(p) ** e, 1);
// ---- check route: search the multiples of the biggest number, one by one ----
function lcmSearch(nums) {
  let m = Math.max(...nums);
  while (!nums.every((n) => m % n === 0)) m += Math.max(...nums);
  return m;
}
// ---- check route for factorising: divide out primes found from a list of primes ----
function factoriseSieve(n) {
  const primeList = [];
  for (let k = 2; k <= n; k++) if (primeList.every((p) => k % p !== 0)) primeList.push(k);
  const counts = {};
  let rest = n;
  for (const p of primeList) while (rest % p === 0) { counts[p] = (counts[p] || 0) + 1; rest = rest / p; }
  return counts;
}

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

// wrong answers for a plain LCM question (numbers in, value out)
function lcmWrong(nums, L) {
  const f = lcmFactors(nums);
  const ps = Object.keys(f).map(Number).sort((a, b) => a - b);
  const biggest = ps[ps.length - 1];
  const lastKept = biggest ** f[biggest];
  const cands = [
    { value: rat(nums.reduce((a, b) => a * b, 1)), mistake: M(1) },
    ...(gcdAll(nums) > 1 ? [{ value: rat(gcdAll(nums)), mistake: M(2) }] : []),
    { value: rat(L / biggest), mistake: M(3) },
    { value: rat(L + L / lastKept), mistake: M(5) },
  ];
  return cands;
}
// Number-filled why line for step s4 (multiply the kept powers to get the LCM), written from the question's own numbers.
const listWords = (xs) => (xs.length <= 2 ? xs.join(' and ') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
const lcmWhy = (nums, L) => ({
  [S(1)]: `${listWords(nums.map((x) => `${x} = ${showIndex(factorise(x))}`))}.`,
  [S(4)]: `Highest powers: ${showIndex(lcmFactors(nums))} = ${L}, so the LCM of ${listWords(nums)} is ${L}.`,
});
const lcmPart = (nums, prompt, extra = {}, order = [1, 2, 3, 5]) => {
  const L = valueOf(lcmFactors(nums));
  const w = lcmWrong(nums, L);
  const cands = order.map((k) => w.find((c) => c.mistake === M(k))).filter(Boolean);
  return {
    ...extra,
    prompt,
    answer: rat(L), check: rat(lcmSearch(nums)),
    why: lcmWhy(nums, L),
    distractors: take(rat(L), cands.concat(w)),
  };
};

// wrong answers for "write as a product of primes"
function factoriseWrong(n) {
  const f = factorise(n);
  const list = [];
  for (const p of Object.keys(f).map(Number).sort((a, b) => a - b)) for (let i = 0; i < f[p]; i++) list.push(p);
  const cands = [];
  if (list.length >= 3) {
    const early = { [list[0] * list[1]]: 1 };
    for (const p of list.slice(2)) early[p] = (early[p] || 0) + 1;
    cands.push({ value: primes(early), mistake: M(4) });
  }
  for (const p of Object.keys(f).map(Number)) {
    const g = { ...f }; delete g[p];
    cands.push({ value: primes(g), mistake: M(3) });
  }
  return cands;
}
const factorisePart = (n, extra = {}) => {
  const ans = primes(factorise(n));
  return {
    ...extra,
    prompt: `Express ${n} as a product of primes. Write your answer in index form.`,
    answer: ans, check: primes(factoriseSieve(n)),
    distractors: take(ans, factoriseWrong(n)),
  };
};

const showIndex = (f) => Object.keys(f).map(Number).sort((a, b) => a - b).map((p) => (f[p] === 1 ? `${p}` : `${p}^${f[p]}`)).join(' × ');

export default {
  nodeId: N,
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: { id: M(1), did: 'multiplied the numbers', step: S(3), reveals: ['WHL-7.15'], feedback: 'Shared primes are counted once. Is there a smaller number both divide into?' },
    [M(2)]: { id: M(2), did: 'took the lowest powers or only the common primes (the GCD)', step: S(3), reveals: ['WHL-7.15'], feedback: 'An LCM must be a multiple of both numbers. Is your answer a multiple of the bigger one?' },
    [M(3)]: { id: M(3), did: 'lost a prime', step: S(2), reveals: ['WHL-7.13'], feedback: 'A prime is missing. Check that every prime is still there, with its power.' },
    [M(4)]: { id: M(4), did: 'stopped factorising early', step: S(1), reveals: ['WHL-7.13', 'WHL-7.07'], feedback: 'Some of your factors can still be split. Keep going until every factor is prime.' },
    [M(5)]: { id: M(5), did: 'slipped in the final multiplication', step: S(4), reveals: ['WHL-7.15'], feedback: 'Recheck the multiplication of the kept powers.' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-lcm-two`, band: 'easy', kind: 'plain', wording: 'Find the LCM',
      sample: (rng) => {
        for (let i = 0; i < 500; i++) {
          const a = rng.int(4, 12), b = rng.int(4, 12);
          if (a !== b && gcd(a, b) > 1 && a % b !== 0 && b % a !== 0) return { a, b };
        }
        return { a: 6, b: 8 };
      },
      build({ a, b }) {
        return { wording: 'Find the LCM', parts: [lcmPart([a, b], `Find the LCM of ${a} and ${b}.`)] };
      },
    },
    {
      id: `${N}/t-easy-factorise`, band: 'easy', kind: 'plain', wording: 'Express as a product of primes',
      sample: (rng) => ({ n: rng.pick([12, 18, 20, 24, 28, 30, 36, 40, 45, 50]) }),
      build({ n }) {
        return { wording: 'Express as a product of primes', parts: [factorisePart(n)] };
      },
    },
    {
      id: `${N}/t-easy-index-lcm`, band: 'easy', kind: 'plain', wording: 'Write in index form',
      sample: (rng) => {
        const [p, q] = rng.pick([[2, 3], [2, 5], [3, 5]]);
        for (let i = 0; i < 500; i++) {
          const a1 = rng.int(1, 3), a2 = rng.int(1, 3), b1 = rng.int(1, 3), b2 = rng.int(1, 3);
          if (a1 !== a2 && b1 !== b2) return { p, q, x: { [p]: a1, [q]: b1 }, y: { [p]: a2, [q]: b2 } };
        }
        return { p: 2, q: 3, x: { 2: 2, 3: 1 }, y: { 2: 1, 3: 2 } };
      },
      build({ p, q, x, y }) {
        const f = {};
        for (const r of [p, q]) f[r] = Math.max(x[r], y[r]);
        const check = factorise(lcmSearch([valueOf(x), valueOf(y)]));
        const ans = primes(f);
        const prod = {}, low = {}, lost = {};
        for (const r of [p, q]) { prod[r] = x[r] + y[r]; low[r] = Math.min(x[r], y[r]); }
        lost[p] = f[p];
        return {
          wording: 'Write in index form',
          parts: [{
            prompt: `Write the LCM of ${showIndex(x)} and ${showIndex(y)} in index form.`,
            answer: ans, check: primes(check),
            distractors: take(ans, [
              { value: primes(prod), mistake: M(1) },
              { value: primes(low), mistake: M(2) },
              { value: primes(lost), mistake: M(3) },
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-divisible-by-both`, band: 'easy', kind: 'plain', wording: 'Find the smallest number divisible by both',
      sample: (rng) => {
        for (let i = 0; i < 500; i++) {
          const a = rng.int(3, 15), b = rng.int(3, 15);
          if (a !== b && gcd(a, b) > 1 && a % b !== 0 && b % a !== 0) return { a, b };
        }
        return { a: 10, b: 15 };
      },
      build({ a, b }) {
        return { wording: 'Find the smallest number divisible by both', parts: [lcmPart([a, b], `Find the smallest number that is divisible by both ${a} and ${b}.`)] };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-lcm-two`, band: 'standard', kind: 'plain', wording: 'Find the lowest common multiple',
      sample: (rng) => {
        for (let i = 0; i < 2000; i++) {
          const a = rng.int(12, 60), b = rng.int(12, 60);
          if (a === b || gcd(a, b) < 2 || a % b === 0 || b % a === 0) continue;
          if (valueOf(lcmFactors([a, b])) <= 360) return { a, b };
        }
        return { a: 36, b: 60 };
      },
      build({ a, b }) {
        return { wording: 'Find the lowest common multiple', parts: [lcmPart([a, b], `Find the lowest common multiple of ${a} and ${b}.`, {}, [1, 2, 5])] };
      },
    },
    {
      id: `${N}/t-std-lcm-three`, band: 'standard', kind: 'plain', wording: 'Find the LCM',
      sample: (rng) => {
        for (let i = 0; i < 5000; i++) {
          const a = rng.int(4, 30), b = rng.int(4, 30), c = rng.int(4, 30);
          if (new Set([a, b, c]).size < 3) continue;
          const L = valueOf(lcmFactors([a, b, c]));
          if (L > 300 || L === Math.max(a, b, c)) continue;
          const needed = (x, y, z) => valueOf(lcmFactors([y, z])) % x !== 0;
          if (needed(a, b, c) && needed(b, a, c) && needed(c, a, b)) return { nums: [a, b, c].sort((x, y) => x - y) };
        }
        return { nums: [4, 6, 10] };
      },
      build({ nums }) {
        return { wording: 'Find the LCM', parts: [lcmPart(nums, `Find the LCM of ${nums[0]}, ${nums[1]} and ${nums[2]}.`, {}, [1, 3, 5])] };
      },
    },
    {
      id: `${N}/t-std-factorise`, band: 'standard', kind: 'plain', wording: 'Express as a product of primes',
      sample: (rng) => ({ n: rng.pick([72, 84, 90, 100, 108, 120, 126, 132, 140, 150, 168, 180]) }),
      build({ n }) {
        return { wording: 'Express as a product of primes', parts: [factorisePart(n)] };
      },
    },
    {
      id: `${N}/t-std-matatus`, band: 'standard', kind: 'word', wording: 'Find the lowest common multiple',
      sample: (rng) => {
        for (let i = 0; i < 500; i++) {
          const a = rng.int(6, 20), b = rng.int(6, 20);
          if (a !== b && gcd(a, b) > 1 && a % b !== 0 && b % a !== 0) return { a, b };
        }
        return { a: 12, b: 18 };
      },
      build({ a, b }) {
        return {
          wording: 'Find the lowest common multiple',
          context: 'matatus',
          parts: [lcmPart([a, b], `Two matatus leave a stage together at 8:00 am. One leaves every ${a} minutes and the other every ${b} minutes. After how many minutes do they next leave together? (Leave out the units when you type.)`, {}, [1, 2, 3])],
        };
      },
    },
    {
      id: `${N}/t-std-different-powers`, band: 'standard', kind: 'plain', wording: 'Find the LCM',
      sample: (rng) => {
        const [p, q] = rng.pick([[2, 3], [2, 5], [3, 5]]);
        for (let i = 0; i < 2000; i++) {
          const i1 = rng.int(1, 2), k = rng.int(i1 + 1, 3), l = rng.int(1, 2), j = rng.int(l + 1, 3);
          const a = p ** i1 * q ** j, b = p ** k * q ** l;
          if (valueOf({ [p]: k, [q]: j }) <= 400 && a !== b) return { a, b };
        }
        return { a: 18, b: 24 };
      },
      build({ a, b }) {
        return { wording: 'Find the LCM', parts: [lcmPart([a, b], `Find the LCM of ${a} and ${b}.`, {}, [1, 3, 5])] };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-primes-hence-lcm`, band: 'exam', kind: 'plain', wording: 'Express as a product of primes',
      sample: () => ({ a: 84, b: 90 }),
      build({ a, b }) {
        return {
          wording: 'Express as a product of primes',
          parts: [
            factorisePart(a, { label: '(a)', marks: 1 }),
            factorisePart(b, { label: '(b)', marks: 1 }),
            lcmPart([a, b], `Hence, find the LCM of ${a} and ${b}.`, { label: '(c)', marks: 1 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-index-form`, band: 'exam', kind: 'plain', wording: 'Write in index form',
      sample: () => ({ x: { 2: 2, 3: 1 }, y: { 2: 1, 3: 2, 5: 1 } }),
      build({ x, y }) {
        const f = lcmFactors([valueOf(x), valueOf(y)]);
        const ans = primes(f);
        const check = primes(factoriseSieve(lcmSearch([valueOf(x), valueOf(y)])));
        const ps = Object.keys(f).map(Number).sort((a, b) => a - b);
        const prod = {}, low = {}, lost = {};
        for (const p of ps) {
          prod[p] = (x[p] || 0) + (y[p] || 0);
          if (x[p] && y[p]) low[p] = Math.min(x[p], y[p]);
          if (p !== ps[ps.length - 1]) lost[p] = f[p];
        }
        return {
          wording: 'Write in index form',
          parts: [{
            marks: 2,
            prompt: `Write the LCM of ${showIndex(x)} and ${showIndex(y)} in index form.`,
            answer: ans, check,
            distractors: take(ans, [
              { value: primes(prod), mistake: M(1) },
              { value: primes(low), mistake: M(2) },
              { value: primes(lost), mistake: M(3) },
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-exam-lcm-three`, band: 'exam', kind: 'plain', wording: 'Find the LCM',
      sample: (rng) => ({ nums: rng.pick([[20, 30, 45], [24, 36, 40], [12, 18, 30], [15, 20, 24], [18, 24, 30], [16, 24, 36]]) }),
      build({ nums }) {
        return {
          wording: 'Find the LCM',
          parts: [lcmPart(nums, `Find the LCM of ${nums[0]}, ${nums[1]} and ${nums[2]}.`, { marks: 3 })],
        };
      },
    },
    {
      id: `${N}/t-exam-hence-scaled`, band: 'exam', kind: 'plain', wording: 'Find the lowest common multiple',
      sample: (rng) => {
        for (let i = 0; i < 500; i++) {
          const a = rng.int(6, 12), b = rng.int(6, 12);
          if (a !== b && gcd(a, b) > 1 && a % b !== 0 && b % a !== 0) return { a, b, k: rng.pick([2, 3, 5]) };
        }
        return { a: 6, b: 8, k: 3 };
      },
      build({ a, b, k }) {
        const L = valueOf(lcmFactors([a, b]));
        const ans = rat(k * L);
        return {
          wording: 'Find the lowest common multiple',
          parts: [
            lcmPart([a, b], `Find the lowest common multiple of ${a} and ${b}.`, { label: '(a)', marks: 2 }, [1, 2, 5]),
            {
              label: '(b)', marks: 1,
              prompt: `Hence, find the lowest common multiple of ${k * a} and ${k * b}.`,
              answer: ans, check: rat(lcmSearch([k * a, k * b])),
              distractors: take(ans, (() => {
                const w = lcmWrong([k * a, k * b], k * L);
                const by = (id) => w.find((c) => c.mistake === id);
                return [by(M(1)), by(M(2)), { value: rat(L), mistake: M(3) }, by(M(5))].filter(Boolean);
              })()),
            },
          ],
        };
      },
    },
  ],
};
