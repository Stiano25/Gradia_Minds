// WHL-7.07 Prime and composite numbers.
// answer = a row of the sieve of Eratosthenes; check = trial division, one number at a time.
import { rat, list } from '../lib/answers.js';
import {
  fmt, take, listWords, isPrime, primesUpTo, nextPrime, prevPrime,
  looksPrimeAbove, looksPrimeBelow, endsInFiveAbove, endsInFiveBelow, ints,
} from '../lib/whlkit.js';

const N = 'WHL-7.07';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

// Numbers that carry a named slip: 51 is odd but 5 + 1 = 6, 95 is odd but ends in 5,
// 91 has no factor 2, 3 or 5 and is still 7 × 13.
const ODD_MULT3 = [51, 57, 63, 69, 81, 87, 93, 99, 111, 117, 123, 129, 141, 147, 153, 159, 171, 177, 183, 189];
const MULT5 = [25, 35, 45, 55, 65, 75, 85, 95, 105, 115, 125, 135, 145, 155];
const LOOKS = [49, 77, 91, 119, 121, 133, 143, 161, 169, 187, 203, 209, 221, 247];
const PRIMES = primesUpTo(97).filter((p) => p >= 11);

const dB = (k, v) => (Number.isInteger(v) && v > 1 ? { value: rat(v), mistake: M(k) } : null);
const dL = (k, xs) => ({ value: list(...xs.map((x) => rat(x))), mistake: M(k) });
const insert = (xs, v) => [...xs, v].sort((a, b) => a - b);
const inRange = (xs, lo, hi) => xs.find((x) => x >= lo && x <= hi);

// answer route: read the prime off the sieve. check route: divide by every number below it.
const firstAbove = (n) => primesUpTo(n + 200).find((p) => p > n);
const lastBelow = (n) => primesUpTo(n - 1).pop();
const primeByTrial = (n) => (ints(2, n - 1).every((k) => n % k !== 0) ? n : n + 1);

// ---- the question shapes, shared by the single questions and the exam parts ----
function whichSample(rng) {
  const p = rng.pick(PRIMES);
  const c3 = rng.pick(ODD_MULT3.filter((x) => x !== p));
  const c5 = rng.pick(MULT5.filter((x) => x !== p && x !== c3));
  const c1 = rng.pick(LOOKS.filter((x) => x !== p && x !== c3 && x !== c5));
  return { p, c3, c5, c1, order: rng.shuffle([p, c3, c5, c1]) };
}
const whichList = (order) => `${order.slice(0, 3).join(', ')} or ${order[3]}`;
// 91, 119 and 121 look prime to a learner who stops testing at 5.
const trialWhy = (A) => ({ [S(2)]: `Only 1 and ${fmt(A)} divide ${fmt(A)}, so it is prime.` });

function whichPart(s, extra = {}) {
  const { p, c3, c5, c1 } = s;
  return {
    prompt: extra.prompt || `Which of these numbers is prime: ${whichList(s.order)}?`,
    answer: rat(p), check: rat(primeByTrial(p)),
    // s4 is left out: the four numbers are tested as they stand, there is no n to step up from
    why: {
      // every number offered here is odd, so the even rule rules nothing out
      [S(1)]: `You saw all four numbers were odd, so the even rule ruled out none of them.`,
      [S(2)]: `You tested ${fmt(p)} with the small primes and none of them divided it.`,
      [S(3)]: `Nothing but 1 and ${fmt(p)} divides ${fmt(p)}, so it is prime.`,
    },
    distractors: take(rat(p), [dB(2, c3), dB(3, c5), dB(1, c1)]),
    ...extra,
  };
}
function nextPart(n, extra = {}) {
  const A = firstAbove(n);
  return {
    prompt: extra.prompt || `Write down the smallest prime number bigger than ${fmt(n)}.`,
    answer: rat(A), check: rat(nextPrime(n)),
    why: {
      // n is even, so the walk from n + 1 meets even numbers that fall at once
      [S(1)]: `You ruled out the even numbers on the way up from ${fmt(n)}: an even number bigger than 2 is composite.`,
      [S(4)]: `You climbed from ${fmt(n)} up to ${fmt(A)}, the first prime.`,
      ...trialWhy(A),
      [S(3)]: `No prime divided ${fmt(A)}, so it is prime: the first prime above ${fmt(n)}.`,
    },
    distractors: take(rat(A), [dB(4, prevPrime(n)), dB(2, n + 1), dB(3, endsInFiveAbove(n)), dB(1, looksPrimeAbove(n))]),
    ...extra,
  };
}
function prevPart(n, extra = {}) {
  const A = lastBelow(n);
  return {
    prompt: extra.prompt || `Write down the largest prime number smaller than ${fmt(n)}.`,
    answer: rat(A), check: rat(prevPrime(n)),
    why: {
      [S(1)]: `You ruled out the even numbers on the way down from ${fmt(n)}: an even number bigger than 2 is composite.`,
      [S(4)]: `You stepped down from ${fmt(n)} to ${fmt(A)}, the first prime below it.`,
      ...trialWhy(A),
      [S(3)]: `No prime divided ${fmt(A)}, so it is prime: the first prime below ${fmt(n)}.`,
    },
    distractors: take(rat(A), [dB(4, nextPrime(n)), dB(2, n - 1), dB(3, endsInFiveBelow(n)), dB(1, looksPrimeBelow(n))]),
    ...extra,
  };
}
function listSample(rng) {
  for (let i = 0; i < 2000; i++) {
    const lo = 2 * rng.int(5, 44);
    const hi = lo + 2 * rng.int(6, 13);
    const ans = primesUpTo(hi).filter((p) => p >= lo);
    if (ans.length >= 3 && hi <= 100) return { lo, hi };
  }
  return { lo: 20, hi: 42 };
}
function listPart(lo, hi, extra = {}) {
  const ans = primesUpTo(hi).filter((p) => p >= lo);
  const A = list(...ans.map((p) => rat(p)));
  const odds = ints(lo, hi).filter((n) => n % 2 === 1);
  const evens = ints(lo, hi).filter((n) => n % 2 === 0).length;
  const mult5 = ints(lo, hi).find((n) => n % 10 === 5);
  const listed = ans.length > 1 ? `${ans.slice(0, -1).join(', ')} and ${ans[ans.length - 1]}` : `${ans[0]}`;
  const look = inRange(LOOKS, lo, hi);
  const wrong = [
    dL(2, odds),
    mult5 ? dL(3, insert(ans, mult5)) : null,
    look ? dL(1, insert(ans, look)) : null,
  ].filter(Boolean);
  return {
    prompt: extra.prompt || `Write down, in order, all the prime numbers between ${lo} and ${hi}.`,
    answer: A, check: list(...ints(lo, hi).filter(isPrime).map((p) => rat(p))),
    why: {
      [S(1)]: `You ruled out the ${evens} even numbers from ${lo} to ${hi}: an even number bigger than 2 is composite.`,
      [S(2)]: `You tested the numbers left with 2, 3, 5 and 7: ${ans.length} passed.`,
      [S(3)]: `You kept the ${ans.length} that passed, from ${ans[0]} up to ${ans[ans.length - 1]}.`,
      // a list does not stop at the first prime, unlike a "smallest prime above n" question
      [S(4)]: `You moved up one number at a time from ${lo} and kept every prime: ${listed}.`,
    },
    distractors: take(A, wrong),
    ...extra,
  };
}
export default {
  nodeId: N,
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: { id: M(1), did: 'called a number with no factor 2, 3 or 5 prime', step: S(2), reveals: [N], feedback: 'A number can have a bigger prime factor. Keep testing until you pass its square root, or use the sieve.' },
    [M(2)]: { id: M(2), did: 'took every odd number for a prime', step: S(2), reveals: [N], feedback: 'Odd does not mean prime. Test for 3, 5 and 7.' },
    [M(3)]: { id: M(3), did: 'forgot to test for 5', step: S(2), reveals: [N], feedback: 'A number that ends in zero or five is in the five times table. Say the five times table and check.' },
    [M(4)]: { id: M(4), did: 'walked to the wrong side of the number', step: S(4), reveals: [N], feedback: 'Read the question again: is it the biggest prime below the number or the smallest prime above it?' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-next`, band: 'easy', kind: 'plain', wording: 'Write the next prime number',
      sample: (rng) => ({ n: 2 * rng.int(11, 49) }),
      build({ n }) {
        return { wording: 'Write the next prime number', parts: [nextPart(n)] };
      },
    },
    {
      id: `${N}/t-easy-which`, band: 'easy', kind: 'plain', wording: 'Pick the prime number',
      sample: whichSample,
      build(s) {
        return { wording: 'Pick the prime number', parts: [whichPart(s)] };
      },
    },
    {
      id: `${N}/t-easy-prev`, band: 'easy', kind: 'plain', wording: 'Write the prime number just below',
      sample: (rng) => ({ n: 2 * rng.int(20, 60) }),
      build({ n }) {
        return { wording: 'Write the prime number just below', parts: [prevPart(n)] };
      },
    },
    {
      id: `${N}/t-easy-list`, band: 'easy', kind: 'plain', wording: 'List the prime numbers in a range',
      sample: listSample,
      build({ lo, hi }) {
        return { wording: 'List the prime numbers in a range', parts: [listPart(lo, hi)] };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-which-word`, band: 'standard', kind: 'word', wording: 'Pick the prime number',
      sample: (rng) => ({ ...whichSample(rng), who: rng.pick(['Mary', 'Grace', 'Sarah', 'James']) }),
      build(s) {
        return {
          wording: 'Pick the prime number',
          context: 'board',
          parts: [whichPart(s, { prompt: `${s.who} writes ${whichList(s.order)} on the board. Only one of them is a prime number. Which one?` })],
        };
      },
    },
    {
      id: `${N}/t-std-next-word`, band: 'standard', kind: 'word', wording: 'Write the next prime number',
      sample: (rng) => ({ n: 2 * rng.int(14, 48), who: rng.pick(['Daniel', 'Joseph', 'John', 'Peter']) }),
      build({ n, who }) {
        return {
          wording: 'Write the next prime number',
          context: 'ladder',
          parts: [nextPart(n, { prompt: `${who} climbs the number ladder from ${fmt(n)} and stops at the first prime number. Which number does ${who} stop at?` })],
        };
      },
    },
    {
      id: `${N}/t-std-prev-word`, band: 'standard', kind: 'word', wording: 'Write the prime number just below',
      sample: (rng) => ({ n: 2 * rng.int(16, 55), who: rng.pick(['Faith', 'Esther', 'Ruth', 'Anna']) }),
      build({ n, who }) {
        return {
          wording: 'Write the prime number just below',
          context: 'countdown',
          parts: [prevPart(n, { prompt: `${who} counts down from ${fmt(n)}. What is the first prime number ${who} meets?` })],
        };
      },
    },
    {
      id: `${N}/t-std-list-word`, band: 'standard', kind: 'word', wording: 'List the prime numbers in a range',
      sample: (rng) => ({ ...listSample(rng), who: rng.pick(['Samuel', 'James', 'David', 'Grace']) }),
      build({ lo, hi, who }) {
        return {
          wording: 'List the prime numbers in a range',
          context: 'notebook',
          parts: [listPart(lo, hi, { prompt: `${who} writes down every prime number between ${lo} and ${hi}, smallest first. Which numbers does ${who} write?` })],
        };
      },
    },
    {
      id: `${N}/t-std-sum`, band: 'standard', kind: 'plain', wording: 'Add a run of prime numbers',
      sample: listSample,
      build({ lo, hi }) {
        const ans = primesUpTo(hi).filter((p) => p >= lo);
        const A = ans.reduce((s, p) => s + p, 0);
        const evens = ints(lo, hi).filter((n) => n % 2 === 0).length;
        const trap = (xs) => inRange(xs, lo, hi);
        return {
          wording: 'Add a run of prime numbers',
          parts: [{
            prompt: `Find the sum of all the prime numbers between ${lo} and ${hi}.`,
            answer: rat(A), check: rat(ints(lo, hi).filter(isPrime).reduce((s, p) => s + p, 0)),
            why: {
              [S(1)]: `You ruled out the ${evens} even numbers from ${lo} to ${hi}: an even number bigger than 2 is composite.`,
              [S(2)]: `You tested each number from ${lo} to ${hi} with 2, 3, 5 and 7 and kept the ${ans.length} primes.`,
              [S(3)]: `The ${ans.length} primes between ${lo} and ${hi} add up to ${fmt(A)}.`,
              [S(4)]: `You moved up one number at a time from ${lo} to ${hi}, testing every one before adding.`,
            },
            distractors: take(rat(A), [dB(1, A + trap(LOOKS)), dB(2, A + trap(ODD_MULT3)), dB(3, A + trap(MULT5))]),
          }],
        };
      },
    },

    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-which-next`, band: 'exam', kind: 'plain', wording: 'Pick the prime, then the next prime',
      sample: whichSample,
      build(s) {
        return {
          wording: 'Pick the prime, then the next prime',
          stem: `Here are four numbers: ${whichList(s.order)}.`,
          parts: [
            whichPart(s, { label: '(a)', marks: 1, prompt: 'Which of these numbers is prime?' }),
            nextPart(s.p, { label: '(b)', marks: 2, prompt: 'Hence write down the smallest prime number bigger than your answer to (a).' }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-list-sum`, band: 'exam', kind: 'plain', wording: 'List the primes, then add them',
      sample: listSample,
      build({ lo, hi }) {
        const ans = primesUpTo(hi).filter((p) => p >= lo);
        const A = ans.reduce((s, p) => s + p, 0);
        const trap = (xs) => inRange(xs, lo, hi);
        return {
          wording: 'List the primes, then add them',
          parts: [
            listPart(lo, hi, { label: '(a)', marks: 2 }),
            {
              label: '(b)', marks: 1,
              prompt: 'Hence find the sum of the prime numbers on your list.',
              answer: rat(A), check: rat(ints(lo, hi).filter(isPrime).reduce((s, p) => s + p, 0)),
              why: {
                [S(1)]: `You added only the primes: the even numbers from ${lo} to ${hi} were ruled out straight away.`,
                [S(2)]: `Your list came from testing each number from ${lo} to ${hi} with 2, 3, 5 and 7.`,
                [S(3)]: `Your ${ans.length} primes add up to ${fmt(A)}.`,
                [S(4)]: `You added every prime from ${lo} to ${hi}, not only the first one.`,
              },
              distractors: take(rat(A), [dB(1, A + trap(LOOKS)), dB(2, A + trap(ODD_MULT3)), dB(3, A + trap(MULT5))]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-two-next`, band: 'exam', kind: 'plain', wording: 'Find two next primes, then add them',
      sample: (rng) => {
        const n1 = 2 * rng.int(11, 40);
        const n2 = 2 * rng.int(12, 44);
        return { n1, n2: n1 === n2 ? n2 + 2 : n2 };
      },
      build({ n1, n2 }) {
        const A1 = firstAbove(n1), A2 = firstAbove(n2);
        return {
          wording: 'Find two next primes, then add them',
          parts: [
            nextPart(n1, { label: '(a)', marks: 1 }),
            nextPart(n2, { label: '(b)', marks: 1 }),
            {
              label: '(c)', marks: 2,
              prompt: 'Find the sum of your two answers.',
              answer: rat(A1 + A2), check: rat(nextPrime(n1) + nextPrime(n2)),
              // s1 is left out: this part only adds the two primes found in (a) and (b), nothing is ruled out
              why: {
                [S(2)]: `Both ${fmt(A1)} and ${fmt(A2)} were tested with 2, 3, 5 and 7 and neither divided.`,
                [S(3)]: `Neither ${fmt(A1)} nor ${fmt(A2)} is divisible by 2, 3, 5 or 7, so both are prime.`,
                [S(4)]: `Your two primes are ${fmt(A1)} and ${fmt(A2)}, so the sum is ${fmt(A1 + A2)}.`,
              },
              distractors: take(rat(A1 + A2), [
                dB(1, looksPrimeAbove(n1) + A2), dB(2, n1 + 1 + A2), dB(3, endsInFiveAbove(n2) + A1),
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-prev-next`, band: 'exam', kind: 'plain', wording: 'Prime below, prime above, then the gap',
      sample: (rng) => ({ n: 2 * rng.int(20, 50) }),
      build({ n }) {
        const A = lastBelow(n), B = firstAbove(n);
        return {
          wording: 'Prime below, prime above, then the gap',
          parts: [
            prevPart(n, { label: '(a)', marks: 2 }),
            nextPart(n, { label: '(b)', marks: 1 }),
            {
              label: '(c)', marks: 2,
              prompt: 'Find the difference between your two answers (the bigger minus the smaller).',
              answer: rat(B - A), check: rat(nextPrime(n) - prevPrime(n)),
              // s1 is left out: this part only subtracts the two primes found in (a) and (b), nothing is ruled out
              why: {
                [S(2)]: `Both ${fmt(A)} and ${fmt(B)} were tested with 2, 3, 5 and 7 and neither divided.`,
                [S(3)]: `Neither ${fmt(A)} nor ${fmt(B)} is divisible by 2, 3, 5 or 7, so both are prime.`,
                [S(4)]: `${fmt(B)} take away ${fmt(A)} leaves ${fmt(B - A)}.`,
              },
              distractors: take(rat(B - A), [
                dB(1, B - looksPrimeBelow(n)), dB(2, n + 1 - A), dB(3, endsInFiveAbove(n) - A),
              ]),
            },
          ],
        };
      },
    },
  ],
};

