// WHL-7.14 The greatest common divisor (highest common factor) built from prime factors.
// answer = shared primes, lowest power of each, multiplied; check = the biggest number that divides them all.
import { rat, primes } from '../lib/answers.js';
import {
  fmt, take, indexTxt, timesTxt, listWords, factorise, factoriseSieve,
  sharedPrimes, lowestPower, highestPower, gcdByPrimes, gcdByList, lcmByPrimes, person,
} from '../lib/whlkit.js';

const N = 'WHL-7.14';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

const dm = (k, v) => ({ value: rat(v), mistake: M(k) });
const dB = (k, v) => (Number.isInteger(v) && v > 0 ? dm(k, v) : null);
const pp = (k, f) => ({ value: primes(f), mistake: M(k) });
const once = (ps) => Object.fromEntries(ps.map((p) => [p, 1]));
const lowPowers = (xs) => Object.fromEntries(sharedPrimes(xs).map((p) => [p, lowestPower(xs, p)]));
const highPowers = (xs) => Object.fromEntries(sharedPrimes(xs).map((p) => [p, highestPower(xs, p)]));
const factorTxt = (xs) => listWords(xs.map((x) => `${fmt(x)} = ${indexTxt(factorise(x))}`));
const product = (xs) => xs.reduce((a, b) => a * b, 1);
const pickList = (xs) => listWords(xs.map((x) => fmt(x)));

// A why line must be 120 characters or fewer: use the short form when the full working is longer.
const fit = (full, short) => (full.length <= 120 ? full : short);

// ---- the GCD as a whole number ----
function gcdPart(xs, extra = {}) {
  const g = gcdByPrimes(xs), shared = sharedPrimes(xs);
  const dropOne = shared.length > 1 ? g / shared[shared.length - 1] : null;
  return {
    ...extra,
    prompt: extra.prompt || `Write the highest common factor (GCD) of ${pickList(xs)}.`,
    answer: rat(g), check: rat(gcdByList(xs)),
    why: {
      [S(1)]: `${factorTxt(xs)}.`,
      [S(2)]: fit(`${factorTxt(xs)}. Every number has ${listWords(shared.map(String))}.`, `The primes in every one of the numbers are ${shared.join(', ')}.`),
      [S(3)]: fit(`${factorTxt(xs)}. Lowest shared powers: ${indexTxt(lowPowers(xs))}.`, `Take the lowest power of each shared prime: ${indexTxt(lowPowers(xs))}.`),
      [S(4)]: `${indexTxt(lowPowers(xs))} = ${fmt(g)}, so the GCD is ${fmt(g)}. ✓`,
    },
    distractors: take(rat(g), [
      dm(1, lcmByPrimes(xs)),       // took the highest powers
      dB(2, product(xs)),           // multiplied the numbers
      dB(5, shared[0]),             // stopped at the first shared prime
      dB(3, product(shared)),       // kept each shared prime once, ignoring the powers
      dB(4, dropOne),               // lost one of the shared primes
    ]),
  };
}

// ---- the same GCD, written as a product of prime factors ----
function gcdPrimesPart(xs, extra = {}) {
  const low = lowPowers(xs), shared = sharedPrimes(xs), last = shared[shared.length - 1];
  const lost = { ...low };
  if (lost[last] === 1) delete lost[last]; else lost[last] -= 1;
  return {
    ...extra,
    prompt: extra.prompt || `Write the GCD of ${pickList(xs)} as a product of prime factors, in index form.`,
    answer: primes(low), check: primes(factoriseSieve(gcdByList(xs))),
    why: {
      [S(2)]: fit(`${factorTxt(xs)}. Keep only the shared primes: ${shared.join(', ')}.`, `Keep only the primes every number has: ${shared.join(', ')}.`),
      [S(3)]: fit(`${factorTxt(xs)}. Lowest shared powers: ${indexTxt(low)}.`, `Take the lowest power of each shared prime: ${indexTxt(low)}.`),
    },
    distractors: take(primes(low), [
      pp(1, highPowers(xs)),        // took the highest powers, which is the LCM
      pp(3, once(shared)),          // kept each shared prime once, ignoring the powers
      pp(4, lost),                  // lost one of the shared primes
      pp(5, once([shared[0]])),     // stopped at the first shared prime
      pp(2, { [product(xs)]: 1 }),  // multiplied the numbers
    ]),
  };
}

// ---- the lowest power of one shared prime ----
function lowestPart(xs, p, extra = {}) {
  const A = lowestPower(xs, p), high = highestPower(xs, p);
  return {
    ...extra,
    prompt: extra.prompt || `In the prime factorisations of ${pickList(xs)}, write the lowest power of ${p} that appears.`,
    answer: rat(A), check: rat(Math.min(...xs.map((x) => factoriseSieve(x)[p] || 0))),
    why: {
      [S(1)]: `${factorTxt(xs)}.`,
      [S(3)]: fit(`${factorTxt(xs)}. The lowest power of ${p} is ${A}.`, `Count the ${p}s in each number. The smallest count is ${A}.`),
    },
    distractors: take(rat(A), [dB(1, high), dB(3, 1), dB(3, A - 1), dB(3, A + 1)]),
  };
}

// Wrong group sizes a learner can reach, each with the slip that gives it. All of them divide the numbers.
const wrongSides = (xs) => {
  const g = gcdByPrimes(xs), shared = sharedPrimes(xs);
  return [[3, product(shared)], [4, g / shared[shared.length - 1]], [5, shared[0]]];
};

// ---- how many of the first number go into each equal group ----
function eachPart(xs, extra = {}) {
  const g = gcdByPrimes(xs), A = xs[0] / g;
  return {
    ...extra,
    prompt: extra.prompt || 'Write how many of the first number go into each group.',
    answer: rat(A), check: rat(xs[0] / gcdByList(xs)),
    why: {
      [S(3)]: `The biggest number that divides them all is ${fmt(g)}. ${fmt(xs[0])} ÷ ${fmt(g)} = ${fmt(A)}.`,
      [S(4)]: `${fmt(g)} × ${fmt(A)} = ${fmt(xs[0])}, so nothing is left over. ✓`,
    },
    distractors: take(rat(A), [...wrongSides(xs).map(([k, s]) => dB(k, xs[0] / s)), dB(2, product(xs))]),
  };
}

// ---- how many equal square tiles cover a rectangle ----
function tileCountPart(xs, extra = {}) {
  const g = gcdByPrimes(xs), along = xs[0] / g, up = xs[1] / g, A = along * up;
  return {
    ...extra,
    prompt: extra.prompt || 'Write how many tiles cover the floor.',
    answer: rat(A), check: rat((xs[0] / gcdByList(xs)) * (xs[1] / gcdByList(xs))),
    why: {
      [S(3)]: `Biggest tile side: ${fmt(g)} cm. ${fmt(xs[0])} ÷ ${fmt(g)} = ${along} and ${fmt(xs[1])} ÷ ${fmt(g)} = ${up} tiles.`,
      [S(4)]: `Biggest tile side ${fmt(g)} cm: (${fmt(xs[0])} ÷ ${fmt(g)}) × (${fmt(xs[1])} ÷ ${fmt(g)}) = ${A} tiles. ✓`,
    },
    distractors: take(rat(A), [...wrongSides(xs).map(([k, s]) => dB(k, (xs[0] / s) * (xs[1] / s))), dB(2, product(xs))]),
  };
}

// ---- the pairs and triples the questions are built from ----
const PAIRS_E = [[24, 36], [18, 30], [36, 48], [40, 60], [45, 75], [28, 42], [54, 72], [48, 72], [42, 56], [63, 84], [72, 96], [30, 45]];
const PAIRS_S = [[72, 108], [90, 126], [84, 120], [96, 144], [120, 180], [144, 180], [150, 225], [105, 140], [165, 275], [132, 198], [108, 144], [252, 168], [315, 105], [90, 135], [216, 180], [324, 216], [420, 630], [720, 1080], [196, 84], [242, 88], [210, 315], [175, 245]];
const TRIPLES = [[24, 36, 60], [30, 45, 75], [36, 48, 60], [48, 72, 96], [60, 90, 150], [72, 108, 144], [84, 126, 168], [90, 120, 150], [120, 180, 240], [144, 180, 216], [105, 140, 175], [132, 198, 264], [150, 225, 300], [210, 315, 420]];
// Pairs where the smaller number divides the bigger one, so the GCD is the smaller number.
// Both numbers even, so "the lowest power of 2" is a power both of them really have.
const EVEN_PAIRS = [...PAIRS_E.filter((xs) => xs.every((x) => x % 2 === 0)), [24, 60], [40, 56], [60, 84]];
const DIVISOR_PAIRS = [[12, 36], [15, 45], [18, 54], [20, 60], [24, 48], [16, 48], [25, 75], [32, 96], [14, 42], [21, 63], [35, 105], [45, 90]];




export default {
  nodeId: N,
  // s1 factorise each number; s2 keep the primes in every number; s3 lowest power of each; s4 multiply them
  steps: [S(1), S(2), S(3), S(4)],
  stepBoxes: [
    { id: S(1), text: 'Write each number as a product of primes (index form)', stepDown: 'WHL-7.13' },
    { id: S(2), text: 'List only the primes that appear in **every** number', stepDown: 'WHL-7.13' },
    { id: S(3), text: 'For each of those primes, keep its **lowest** power', stepDown: `stay (${N})` },
    { id: S(4), text: 'Multiply the kept powers', stepDown: 'ROOT-multiplication-facts' },
  ],
  mistakes: {
    [M(1)]: { id: M(1), did: 'took the highest powers, which is for the LCM', step: S(3), reveals: [N], feedback: 'Use the lowest power of each shared prime, not the highest. A common factor cannot be bigger than the numbers.' },
    [M(2)]: { id: M(2), did: 'multiplied the numbers', step: S(3), reveals: [N], feedback: 'Do not just multiply the numbers. Find the primes they share.' },
    [M(3)]: { id: M(3), did: 'did not use the lowest power of each shared prime', step: S(3), reveals: [N], feedback: 'Count how many times each shared prime is in each number. Keep the smallest count.' },
    [M(4)]: { id: M(4), did: 'kept one shared prime and lost the other', step: S(2), reveals: [N, 'WHL-7.13'], feedback: 'Every prime that is in both lists has to be kept. Work through the lists side by side.' },
    [M(5)]: { id: M(5), did: 'stopped after the first shared prime', step: S(2), reveals: [N, 'WHL-7.13'], feedback: 'List every prime that is in every number. Then take the lowest power of each.' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-gcd`, band: 'easy', kind: 'plain', wording: 'GCD of two numbers',
      sample: (rng) => ({ xs: rng.pick(PAIRS_E) }),
      build({ xs }) {
        return { wording: 'GCD of two numbers', parts: [gcdPart(xs)] };
      },
    },
    {
      id: `${N}/t-easy-primes`, band: 'easy', kind: 'plain', wording: 'The GCD as a product of primes',
      sample: (rng) => ({ xs: rng.pick(PAIRS_E) }),
      build({ xs }) {
        return { wording: 'The GCD as a product of primes', parts: [gcdPrimesPart(xs)] };
      },
    },
    {
      id: `${N}/t-easy-lowest`, band: 'easy', kind: 'plain', wording: 'Lowest power of 2',
      sample: (rng) => ({ xs: rng.pick(EVEN_PAIRS) }),
      build({ xs }) {
        return { wording: 'Lowest power of 2', parts: [lowestPart(xs, 2)] };
      },
    },
    {
      id: `${N}/t-easy-divisor`, band: 'easy', kind: 'plain', wording: 'When one number divides the other',
      sample: (rng) => ({ xs: rng.pick(DIVISOR_PAIRS) }),
      build({ xs }) {
        return {
          wording: 'When one number divides the other',
          parts: [gcdPart(xs, { prompt: `The smaller of ${pickList(xs)} divides the bigger one. Write their highest common factor (GCD).` })],
        };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-gcd`, band: 'standard', kind: 'plain', wording: 'GCD of two bigger numbers',
      sample: (rng) => ({ xs: rng.pick(PAIRS_S) }),
      build({ xs }) {
        return { wording: 'GCD of two bigger numbers', parts: [gcdPart(xs)] };
      },
    },
    {
      id: `${N}/t-std-primes`, band: 'standard', kind: 'plain', wording: 'The GCD in index form',
      sample: (rng) => ({ xs: rng.pick(PAIRS_S) }),
      build({ xs }) {
        return { wording: 'The GCD in index form', parts: [gcdPrimesPart(xs)] };
      },
    },
    {
      id: `${N}/t-std-three`, band: 'standard', kind: 'plain', wording: 'GCD of three numbers',
      sample: (rng) => ({ xs: rng.pick(TRIPLES) }),
      build({ xs }) {
        return { wording: 'GCD of three numbers', parts: [gcdPart(xs)] };
      },
    },
    {
      id: `${N}/t-std-lowest`, band: 'standard', kind: 'plain', wording: 'Lowest power of a shared prime',
      sample: (rng) => {
        const xs = rng.pick(PAIRS_S), shared = sharedPrimes(xs);
        return { xs, p: shared[rng.int(0, shared.length - 1)] };
      },
      build({ xs, p }) {
        return { wording: 'Lowest power of a shared prime', parts: [lowestPart(xs, p)] };
      },
    },
    {
      id: `${N}/t-std-word-ribbon`, band: 'standard', kind: 'word', wording: 'Cutting two ribbons into equal pieces',
      sample: (rng) => ({ xs: rng.pick(PAIRS_S), name: person(rng) }),
      build({ xs, name }) {
        return {
          wording: 'Cutting two ribbons into equal pieces',
          context: 'ribbon',
          stem: `Imagine ${name} has two ribbons, one ${fmt(xs[0])} cm long and one ${fmt(xs[1])} cm long, and cuts both into pieces of the same length with nothing left over.`,
          parts: [gcdPart(xs, { prompt: `What is the longest piece ${name} can cut, in cm? Write the highest common factor of ${pickList(xs)}.` })],
        };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-primes-gcd`, band: 'exam', kind: 'plain', wording: 'Prime factors, then the GCD',
      sample: (rng) => ({ xs: rng.pick(PAIRS_S) }),
      build({ xs }) {
        return {
          wording: 'Prime factors, then the GCD',
          parts: [
            gcdPrimesPart(xs, { label: '(a)', marks: 2 }),
            gcdPart(xs, { label: '(b)', marks: 2, prompt: `Hence write the GCD of ${pickList(xs)} as a number.` }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-lowest-gcd`, band: 'exam', kind: 'plain', wording: 'Lowest power, then the GCD',
      sample: (rng) => ({ xs: rng.pick(EVEN_PAIRS) }),
      build({ xs }) {
        return {
          wording: 'Lowest power, then the GCD',
          parts: [
            lowestPart(xs, 2, { label: '(a)', marks: 1 }),
            gcdPart(xs, { label: '(b)', marks: 2, prompt: `Hence write the highest common factor of ${pickList(xs)}.` }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-word-baskets`, band: 'exam', kind: 'word', wording: 'Identical baskets of tomatoes and onions',
      sample: (rng) => ({ xs: rng.pick(PAIRS_S), name: person(rng) }),
      build({ xs, name }) {
        return {
          wording: 'Identical baskets of tomatoes and onions',
          context: 'baskets',
          stem: `Imagine ${name} has ${fmt(xs[0])} tomatoes and ${fmt(xs[1])} onions and packs them into identical baskets, every basket the same, with nothing left over, using as many baskets as possible.`,
          parts: [
            gcdPart(xs, { label: '(a)', marks: 2, prompt: `How many baskets does ${name} use? Write the highest common factor of ${pickList(xs)}.` }),
            eachPart(xs, { label: '(b)', marks: 1, prompt: 'How many tomatoes go into each basket?' }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-word-tiles`, band: 'exam', kind: 'word', wording: 'The biggest square tiles for a floor',
      sample: (rng) => ({ xs: rng.pick(PAIRS_S) }),
      build({ xs }) {
        return {
          wording: 'The biggest square tiles for a floor',
          context: 'tiles',
          stem: `Imagine a room ${fmt(xs[0])} cm by ${fmt(xs[1])} cm is tiled with square tiles, all the same size and none cut.`,
          parts: [
            gcdPart(xs, { label: '(a)', marks: 2, prompt: 'What is the side of the biggest tile that fits exactly? Write the highest common factor of the two lengths, in cm.' }),
            tileCountPart(xs, { label: '(b)', marks: 1 }),
          ],
        };
      },
    },
  ],
};

