// WHL-7.13 Prime factorisation: a number written as a product of prime factors, in index form.
// answer = dividing by one prime at a time; check = pulling the primes out of a sieve list.
import { rat, primes } from '../lib/answers.js';
import { fmt, take, indexTxt, timesTxt, factorise, factoriseSieve, factorList, smallestPrimeFactor, person } from '../lib/whlkit.js';

const N = 'WHL-7.13';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

const dm = (k, v) => ({ value: rat(v), mistake: M(k) });
const dB = (k, v) => (Number.isInteger(v) && v > 0 ? dm(k, v) : null);
const pp = (k, f) => ({ value: primes(f), mistake: M(k) });
const ppB = (k, f) => (Object.keys(f).length ? pp(k, f) : null);
const psorted = (f) => Object.keys(f).map(Number).sort((a, b) => a - b);
const sumOf = (xs) => xs.reduce((a, b) => a + b, 0);

// ---- the named wrong lists for n, in the order they should be tried ----
function wrongPrimes(n) {
  const f = factorise(n);
  const ps = psorted(f);
  const first = ps[0], last = ps[ps.length - 1];
  const out = [pp(1, { [first]: 1, [n / first]: 1 })];              // stopped after one split: 2 × 66
  if (f[2] >= 2) out.push(pp(2, { ...f, 2: f[2] - 2, 4: 1 }));      // left the 4 unsplit: 3 × 4 × 11
  else if (f[3] >= 2) out.push(pp(2, { ...f, 3: f[3] - 2, 9: 1 })); // left a 9 unsplit
  else if (f[2] && f[3]) out.push(pp(2, { ...f, 2: f[2] - 1, 3: f[3] - 1, 6: 1 })); // joined 2 and 3 into 6
  // started at 3 instead of 2, so an even number is left with a composite: 132 gives 3 × 44
  if (n % 3 === 0 && first !== 3) out.push(pp(4, { 3: 1, [n / 3]: 1 }));
  const dropped = { ...f };
  if (dropped[last] === 1) delete dropped[last]; else dropped[last] -= 1;
  out.push(ppB(3, dropped));                                        // dropped the biggest prime
  out.push(pp(5, { [sumOf(factorList(n))]: 1 }));                   // added the primes: 18
  return out.filter(Boolean);
}
const factorDist = (n) => take(primes(factorise(n)), wrongPrimes(n));

// ---- the factorisation itself, in index form ----
function factorPart(n, extra = {}) {
  const f = factorise(n), list = factorList(n);
  return {
    ...extra,
    prompt: extra.prompt || `Write ${fmt(n)} as a product of prime factors, in index form.`,
    answer: primes(f), check: primes(factoriseSieve(n)),
    why: {
      [S(1)]: `The smallest prime that divides ${fmt(n)} is ${smallestPrimeFactor(n)}.`,
      [S(2)]: `Dividing again and again gives ${timesTxt(list)}.`,
      [S(3)]: `Every number in ${timesTxt(list)} is prime, so nothing is left to split.`,
      [S(4)]: `In index form that is ${indexTxt(f)}, and it multiplies back to ${fmt(n)}. ✓`,
    },
    distractors: factorDist(n),
  };
}

// ---- how many primes the list holds, repeats counted ----
function countPart(n, extra = {}) {
  const f = factorise(n), list = factorList(n);
  const A = list.length;
  const bySieve = sumOf(Object.values(factoriseSieve(n)));
  return {
    ...extra,
    prompt: extra.prompt || `How many primes are in the prime factorisation of ${fmt(n)}? Count repeats too.`,
    answer: rat(A), check: rat(bySieve),
    why: {
      [S(2)]: `${fmt(n)} = ${timesTxt(list)}. These are the primes you divide by.`,
      [S(4)]: `${fmt(n)} = ${timesTxt(list)}. That is ${A} primes, counting repeats.`,
    },
    distractors: take(rat(A), [dB(1, 2), dB(3, A - 1), dB(2, A - 1), dB(1, A * 2)]),
  };
}

// ---- multiply the factors back, the way step 4 checks the answer ----
function backPart(n, extra = {}) {
  const f = factorise(n), ps = psorted(f), list = factorList(n);
  const back = list.reduce((a, b) => a * b, 1);
  return {
    ...extra,
    prompt: extra.prompt || `A learner wrote ${indexTxt(f)}. Multiply the factors back. What number do they get?`,
    answer: rat(n), check: rat(back),
    why: {
      [S(2)]: `${indexTxt(f)} means ${timesTxt(list)}.`,
      [S(4)]: `${timesTxt(list)} = ${fmt(n)}, so ${indexTxt(f)} is the factorisation of ${fmt(n)}. ✓`,
    },
    distractors: take(rat(n), [dB(5, sumOf(list)), dB(3, n / ps[ps.length - 1]), dB(1, n / ps[0])]),
  };
}

// ---- the biggest prime in the list ----
function biggestPart(n, extra = {}) {
  const f = factorise(n), ps = psorted(f);
  const A = ps[ps.length - 1];
  return {
    ...extra,
    prompt: extra.prompt || `Write the biggest prime factor of ${fmt(n)}.`,
    answer: rat(A), check: rat(psorted(factoriseSieve(n)).pop()),
    why: {
      [S(3)]: `${fmt(n)} = ${indexTxt(f)}, so its primes are ${ps.join(', ')}.`,
      [S(4)]: `${fmt(n)} = ${indexTxt(f)}, and the biggest prime there is ${A}.`,
    },
    distractors: take(rat(A), [dB(3, ps[ps.length - 2]), n % 4 === 0 ? dm(2, 4) : null, dB(1, n / ps[0]), dB(5, sumOf(ps))]),
  };
}

// ---- number bags: even and odd, three digits, four digits ----
const SMALL = [12, 18, 20, 24, 28, 30, 36, 40, 42, 44, 45, 48, 50, 52, 54, 56, 60, 63, 66, 70, 72, 75, 78, 80, 84, 88, 90, 96, 98, 99, 100, 102, 105, 108, 110, 112, 114, 117, 120];
const ODD = [45, 63, 75, 99, 105, 117, 135, 147, 165, 175, 189, 195, 225, 231, 245, 273, 275, 297, 315, 325, 351, 363, 385, 441, 455, 495, 525, 585, 605, 675, 693, 735, 825, 891, 945, 975];
const MID = [132, 180, 210, 252, 270, 294, 315, 330, 360, 378, 396, 420, 450, 462, 468, 480, 495, 504, 525, 540, 546, 560, 588, 594, 600, 616, 630, 660, 672, 693, 700, 720, 756, 780, 792, 810, 825, 840, 882, 924, 945, 960, 990];
const BIG = [1001, 1053, 1092, 1155, 1260, 1296, 1365, 1386, 1452, 1470, 1512, 1540, 1575, 1584, 1650, 1716, 1755, 1848, 1890, 1980, 2100, 2145, 2205, 2310, 2376, 2431, 2520, 2730, 2772, 3003, 3150, 3465, 4095, 4641];

export default {
  nodeId: N,
  // s1 smallest prime that divides it; s2 divide and repeat; s3 every factor prime; s4 index form and multiply back
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: { id: M(1), did: 'stopped after one split', step: S(2), reveals: [N], feedback: 'Is every number in your list a prime? Split any number that can still be divided.' },
    [M(2)]: { id: M(2), did: 'left a factor that is not a prime', step: S(3), reveals: ['WHL-7.07'], feedback: 'One factor can still be split. Every factor must be a prime.' },
    [M(3)]: { id: M(3), did: 'dropped one of the primes', step: S(2), reveals: [N], feedback: 'Multiply your primes back. Do you get the number you started with? A prime is missing.' },
    [M(4)]: { id: M(4), did: 'started at three and stopped', step: S(1), reveals: ['WHL-7.08'], feedback: 'Start with the smallest prime that divides the number, and keep going.' },
    [M(5)]: { id: M(5), did: 'added the primes instead of multiplying', step: S(4), reveals: [N, 'WHL-7.07'], feedback: 'Factors are multiplied, not added.' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-factor`, band: 'easy', kind: 'plain', wording: 'Write in prime factor form',
      sample: (rng) => ({ n: rng.pick(SMALL) }),
      build({ n }) {
        return { wording: 'Write in prime factor form', parts: [factorPart(n)] };
      },
    },
    {
      id: `${N}/t-easy-factor-odd`, band: 'easy', kind: 'plain', wording: 'Break into primes',
      sample: (rng) => ({ n: rng.pick(ODD) }),
      build({ n }) {
        return { wording: 'Break into primes', parts: [factorPart(n)] };
      },
    },
    {
      id: `${N}/t-easy-count`, band: 'easy', kind: 'plain', wording: 'Count the primes',
      sample: (rng) => ({ n: rng.pick(SMALL) }),
      build({ n }) {
        return { wording: 'Count the primes', parts: [countPart(n)] };
      },
    },
    {
      id: `${N}/t-easy-back`, band: 'easy', kind: 'plain', wording: 'Multiply the factors back',
      sample: (rng) => ({ n: rng.pick(SMALL) }),
      build({ n }) {
        return { wording: 'Multiply the factors back', parts: [backPart(n)] };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-factor`, band: 'standard', kind: 'plain', wording: 'Prime factorisation in index form',
      sample: (rng) => ({ n: rng.pick(MID) }),
      build({ n }) {
        return { wording: 'Prime factorisation in index form', parts: [factorPart(n)] };
      },
    },
    {
      id: `${N}/t-std-factor-big`, band: 'standard', kind: 'plain', wording: 'Four-digit factorisation',
      sample: (rng) => ({ n: rng.pick(BIG) }),
      build({ n }) {
        return { wording: 'Four-digit factorisation', parts: [factorPart(n)] };
      },
    },
    {
      id: `${N}/t-std-count`, band: 'standard', kind: 'plain', wording: 'Count the prime factors',
      sample: (rng) => ({ n: rng.pick(MID) }),
      build({ n }) {
        return { wording: 'Count the prime factors', parts: [countPart(n)] };
      },
    },
    {
      id: `${N}/t-std-biggest`, band: 'standard', kind: 'plain', wording: 'Biggest prime factor',
      sample: (rng) => ({ n: rng.pick(MID) }),
      build({ n }) {
        return { wording: 'Biggest prime factor', parts: [biggestPart(n)] };
      },
    },
    {
      id: `${N}/t-std-word-oranges`, band: 'standard', kind: 'word', wording: 'Oranges in equal rows',
      sample: (rng) => ({ n: rng.pick(MID), name: person(rng) }),
      build({ n, name }) {
        return {
          wording: 'Oranges in equal rows',
          context: 'oranges',
          stem: `Imagine ${name} sells oranges at a stall in Nairobi and lays ${fmt(n)} of them out in equal rows.`,
          parts: [factorPart(n, { prompt: `Write ${fmt(n)}, the number of oranges, as a product of prime factors in index form.` })],
        };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-factor-count`, band: 'exam', kind: 'plain', wording: 'Factorise, then count the primes',
      sample: (rng) => ({ n: rng.pick(MID) }),
      build({ n }) {
        return {
          wording: 'Factorise, then count the primes',
          parts: [
            factorPart(n, { label: '(a)', marks: 2 }),
            countPart(n, { label: '(b)', marks: 2, prompt: `Hence write how many primes appear in the factorisation of ${fmt(n)}. Count repeats too.` }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-factor-biggest`, band: 'exam', kind: 'plain', wording: 'Factorise, then the biggest prime',
      sample: (rng) => ({ n: rng.pick(BIG) }),
      build({ n }) {
        return {
          wording: 'Factorise, then the biggest prime',
          parts: [
            factorPart(n, { label: '(a)', marks: 2 }),
            biggestPart(n, { label: '(b)', marks: 2, prompt: 'Hence write the biggest prime factor of the number.' }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-factor-back`, band: 'exam', kind: 'plain', wording: 'Factorise, then multiply back',
      sample: (rng) => ({ n: rng.pick(MID) }),
      build({ n }) {
        return {
          wording: 'Factorise, then multiply back',
          parts: [
            factorPart(n, { label: '(a)', marks: 2 }),
            backPart(n, { label: '(b)', marks: 2, prompt: 'Multiply your answer to part (a) back out. What number does it make?' }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-word-code`, band: 'exam', kind: 'word', wording: 'A code hidden as a product of primes',
      sample: (rng) => ({ n: rng.pick(BIG) }),
      build({ n }) {
        return {
          wording: 'A code hidden as a product of primes',
          context: 'codes',
          stem: `Imagine a game hides its safe code as a product of primes. A player finds the number ${fmt(n)} on the back of a card.`,
          parts: [
            factorPart(n, { label: '(a)', marks: 2, prompt: `Write the code ${fmt(n)} as a product of prime factors, in index form.` }),
            biggestPart(n, { label: '(b)', marks: 2, prompt: 'Hence write the biggest prime factor of the code.' }),
          ],
        };
      },
    },
  ],
};

