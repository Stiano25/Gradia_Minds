// WHL-7.16 Reading the story first: equal groups asks for the GCD, "together again" asks for the LCM.
// answer = the quantity the story asks for; check = the same value from the other prime route.
import { rat, primes } from '../lib/answers.js';
import {
  fmt, aAn, take, listWords, indexTxt, timesTxt, factorise, factoriseSieve, sharedPrimes, lowestPower,
  gcdByPrimes, gcdByList, lcmByPrimes, person,
} from '../lib/whlkit.js';

const N = 'WHL-7.16';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

const dm = (k, v) => ({ value: rat(v), mistake: M(k) });
const dB = (k, v) => (Number.isInteger(v) && v > 0 ? dm(k, v) : null);
const pp = (k, f) => ({ value: primes(f), mistake: M(k) });
const product = (xs) => xs.reduce((a, b) => a * b, 1);
const pickList = (xs) => listWords(xs.map((x) => fmt(x)));
const factorTxt = (xs) => listWords(xs.map((x) => `${fmt(x)} = ${indexTxt(factorise(x))}`));
const primesOf = (xs) => [...new Set(xs.flatMap((x) => Object.keys(factorise(x)).map(Number)))].sort((a, b) => a - b);
const lowPowers = (xs) => Object.fromEntries(sharedPrimes(xs).map((p) => [p, lowestPower(xs, p)]));
const highAll = (xs) => Object.fromEntries(primesOf(xs).map((p) => [p, Math.max(...xs.map((x) => factorise(x)[p] || 0))]));
// The LCM by whole-number steps rather than by prime factors: the check for every LCM answer.
const lcmPlain = (xs) => xs.reduce((a, b) => (a * b) / gcdByList([a, b]), 1);

// ---- equal groups, nothing left over, as many as possible: the GCD ----
function gcdStory(xs, extra = {}) {
  const g = gcdByPrimes(xs), shared = sharedPrimes(xs), last = shared[shared.length - 1];
  const lost = shared.length > 1 ? g / last : null;
  return {
    ...extra,
    prompt: extra.prompt || `Write the highest common factor (GCD) of ${pickList(xs)}.`,
    answer: rat(g), check: rat(gcdByList(xs)),
    why: {
      [S(1)]: `You circled the quantity the story asks for and underlined the two amounts, ${fmt(xs[0])} and ${fmt(xs[1])}.`,
      [S(2)]: 'Equal groups with nothing left over means the GCD, not the LCM.',
      [S(3)]: `${factorTxt(xs)}. Shared primes ${timesTxt(shared)}, lowest powers ${indexTxt(lowPowers(xs))}.`,
      [S(4)]: `${indexTxt(lowPowers(xs))} = ${fmt(g)}, so there are ${fmt(g)} groups: ${fmt(xs[0])} ÷ ${fmt(g)} = ${fmt(xs[0] / g)} and ${fmt(xs[1])} ÷ ${fmt(g)} = ${fmt(xs[1] / g)}. ✓`,
    },
    distractors: take(rat(g), [
      dm(1, lcmByPrimes(xs)),   // found the LCM instead of the GCD
      dB(2, product(xs)),       // multiplied the amounts
      dB(3, lost),              // lost one of the shared primes
      dB(4, xs[0] / g),         // gave the amount in each group
      dB(5, xs[0] + xs[1]),     // added the amounts
    ]),
  };
}
// ---- "next time together": the LCM ----
function lcmStory(xs, extra = {}) {
  const l = lcmByPrimes(xs);
  return {
    ...extra,
    prompt: extra.prompt || `Write the least common multiple (LCM) of ${pickList(xs)}.`,
    answer: rat(l), check: rat(lcmPlain(xs)),
    why: {
      [S(1)]: `You circled the time the story asks for and underlined the two gaps, ${fmt(xs[0])} and ${fmt(xs[1])}.`,
      [S(2)]: '"Together again" needs a time that both gaps fit into: the LCM, not the GCD.',
      [S(3)]: `${factorTxt(xs)}. Highest powers ${indexTxt(highAll(xs))}.`,
      [S(4)]: `${indexTxt(highAll(xs))} = ${fmt(l)}; ${fmt(l)} ÷ ${fmt(xs[0])} = ${fmt(l / xs[0])} and ${fmt(l)} ÷ ${fmt(xs[1])} = ${fmt(l / xs[1])}, both exact, and nothing smaller works. ✓`,
    },
    distractors: take(rat(l), [
      dm(1, gcdByPrimes(xs)),   // found the GCD instead of the LCM
      dB(2, product(xs)),       // multiplied the two gaps
      dB(5, xs[0] + xs[1]),     // added the two gaps
      dB(4, l / xs[0]),         // gave how many times, not the minutes
    ]),
  };
}

// ---- how many of the first amount sit in each group ----
function eachPart(xs, extra = {}) {
  const g = gcdByPrimes(xs), A = xs[0] / g;
  return {
    ...extra,
    prompt: extra.prompt || `Write how many of the ${fmt(xs[0])} go into each group.`,
    answer: rat(A), check: rat(xs[0] / gcdByList(xs)),
    why: {
      [S(1)]: `You circled what is asked: how many of the ${fmt(xs[0])} go into each group, not how many groups.`,
      [S(2)]: `Equal groups with nothing left over means the GCD, then share the ${fmt(xs[0])} into ${fmt(g)} groups.`,
      [S(3)]: `The biggest number that divides ${fmt(xs[0])} and ${fmt(xs[1])} is ${fmt(g)}, so make ${fmt(g)} groups.`,
      [S(4)]: `The biggest number that divides both is ${fmt(g)}. ${fmt(xs[0])} ÷ ${fmt(g)} = ${fmt(A)} in each group. ✓`,
    },
    distractors: take(rat(A), [dB(4, g), dB(2, product(xs)), dB(5, xs[0] + xs[1])]),
  };
}

// ---- how many laps or trips fit into the LCM ----
function sharePart(xs, extra = {}) {
  const l = lcmByPrimes(xs), A = l / xs[0];
  return {
    ...extra,
    prompt: extra.prompt || `Write how many times ${fmt(xs[0])} fits into the LCM.`,
    answer: rat(A), check: rat(lcmPlain(xs) / xs[0]),
    why: {
      [S(1)]: `You circled what is asked: how many of the ${fmt(xs[0])} fit into the time, not the time itself.`,
      [S(2)]: `"Together again" needs a time both gaps fit into: the LCM, ${fmt(l)}.`,
      [S(3)]: `The LCM of ${pickList(xs)} is ${fmt(l)}.`,
      [S(4)]: `The LCM of ${pickList(xs)} is ${fmt(l)}, and ${fmt(l)} ÷ ${fmt(xs[0])} = ${fmt(A)}. ✓`,
    },
    distractors: take(rat(A), [dB(4, l), dB(1, gcdByPrimes(xs)), dB(5, xs[0] + xs[1])]),
  };
}

// ---- how many equal pieces come out of two lengths ----
function piecesPart(xs, extra = {}) {
  const g = gcdByPrimes(xs), A = (xs[0] + xs[1]) / g;
  return {
    ...extra,
    prompt: extra.prompt || `Write how many pieces of ${fmt(g)} come out of ${pickList(xs)}.`,
    answer: rat(A), check: rat((xs[0] + xs[1]) / gcdByList(xs)),
    why: {
      [S(1)]: `You circled what is asked: the total number of pieces, not the length of each piece.`,
      [S(2)]: `Cutting both lengths into equal pieces, none left over, is a GCD: ${fmt(g)} m pieces.`,
      [S(3)]: `The longest piece that fits both lengths exactly is ${fmt(g)}, their GCD.`,
      [S(4)]: `${fmt(xs[0])} ÷ ${fmt(g)} = ${fmt(xs[0] / g)} pieces and ${fmt(xs[1])} ÷ ${fmt(g)} = ${fmt(xs[1] / g)} pieces, so ${A} pieces altogether. ✓`,
    },
    distractors: take(rat(A), [dB(4, g), dB(2, product(xs)), dB(1, lcmByPrimes(xs)), dB(5, xs[0] + xs[1])]),
  };
}

// ---- one number as a product of prime factors ----
function primeFormPart(n, extra = {}) {
  const f = factorise(n), ps = primesOf([n]), last = ps[ps.length - 1];
  const lost = { ...f };
  if (lost[last] === 1) delete lost[last]; else lost[last] -= 1;
  return {
    ...extra,
    prompt: extra.prompt || `Write ${fmt(n)} as a product of prime factors, in index form.`,
    answer: primes(f), check: primes(factoriseSieve(n)),
    why: {
      [S(1)]: `You circled what is asked: a product of prime factors for ${fmt(n)}, in index form.`,
      [S(2)]: `This part is prime-factor work, not a GCD or LCM: only the primes of ${fmt(n)} matter.`,
      [S(3)]: `Try the primes in turn: ${fmt(n)} divides by ${ps.join(', ')}.`,
      [S(4)]: `${indexTxt(f)} = ${fmt(n)}, so ${indexTxt(f)} is the factorisation. ✓`,
    },
    distractors: take(primes(f), [pp(3, lost), pp(2, { [n]: 1 }), pp(1, Object.fromEntries(ps.filter((p) => p !== last).map((p) => [p, 1])))]),
  };
}

// ---- the amount bags the questions are built from ----
const BEADS = [[72, 108], [48, 60], [90, 150], [84, 126], [56, 84], [96, 144], [120, 180], [144, 216], [60, 84], [108, 162]];
const BELLS = [[9, 12], [15, 20], [8, 12], [10, 15], [12, 18], [6, 14], [9, 15], [14, 21], [15, 25], [20, 30], [18, 24], [16, 20]];
const RIBBONS = [[12, 18], [16, 24], [20, 30], [24, 36], [18, 27], [15, 25], [14, 21], [30, 45], [28, 42], [36, 54]];
const TEAMS = [[40, 56], [24, 32], [36, 60], [45, 75], [48, 72], [30, 42], [54, 90], [64, 96], [50, 75], [42, 70]];
const BUSES = [[18, 24], [12, 20], [15, 25], [16, 24], [9, 15], [10, 18], [20, 30], [14, 21], [24, 36], [22, 33]];
const TRACK = [[40, 50], [60, 80], [45, 60], [50, 75], [36, 48], [70, 80], [24, 40], [30, 45], [90, 120], [55, 66]];
const PACKS = [[90, 150], [72, 108], [120, 180], [84, 126], [60, 144], [96, 120], [54, 90], [132, 198]];
const MATATUS = [[15, 20], [12, 18], [10, 15], [14, 21], [20, 25], [8, 12], [16, 24], [18, 27], [6, 10], [24, 40]];
const WIRES = [[72, 108], [96, 144], [84, 120], [63, 105], [48, 72], [90, 150], [108, 180], [120, 150]];
const PAIRS = [[24, 36], [18, 30], [36, 48], [40, 60], [20, 30], [45, 60], [28, 42], [54, 72]];



export default {
  nodeId: N,
  // s1 read what is asked; s2 GCD or LCM; s3 work it out with prime factors; s4 answer with the unit
  steps: [S(1), S(2), S(3), S(4)],
  stepBoxes: [
    { id: S(1), text: 'Circle what is asked and underline the key words', stepDown: `stay (${N})` },
    { id: S(2), text: 'Decide: splitting or cutting into equal parts = GCD; "together again" = LCM. Say why.', stepDown: 'WHL-7.14' },
    { id: S(3), text: 'Work it out with prime factors', stepDown: 'WHL-7.15' },
    { id: S(4), text: 'Answer in words with the unit, and check it fits the story', stepDown: `stay (${N})` },
  ],
  mistakes: {
    [M(1)]: { id: M(1), did: 'found the LCM instead of the GCD', step: S(2), reveals: ['WHL-7.15', 'WHL-7.14'], feedback: 'The LCM would need more beads than there are. Equal groups, nothing left over, as many as possible: that is the GCD.' },
    [M(2)]: { id: M(2), did: 'multiplied the two amounts together', step: S(3), reveals: ['WHL-7.15'], feedback: 'Far more groups than items is impossible. Use the primes the two amounts share.' },
    [M(3)]: { id: M(3), did: 'kept one shared prime and lost another', step: S(3), reveals: ['WHL-7.14'], feedback: 'Take the lowest power of EVERY shared prime, then multiply them all.' },
    [M(4)]: { id: M(4), did: 'gave the amount in each group, not the number of groups', step: S(4), reveals: [N], feedback: 'Re-read what is asked. "How many groups?" and "how many in each group?" are different numbers, and the question word tells you which one is wanted.' },
    [M(5)]: { id: M(5), did: 'added the two amounts', step: S(2), reveals: [N, 'WHL-7.04'], feedback: 'Adding gives the total, and the total is not a number of equal groups.' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-bracelets`, band: 'easy', kind: 'word', wording: 'Bracelets of red and blue beads',
      sample: (rng) => ({ xs: rng.pick(BEADS), name: person(rng) }),
      build({ xs, name }) {
        return {
          wording: 'Bracelets of red and blue beads',
          context: 'bracelets',
          stem: `Imagine ${name} has ${fmt(xs[0])} red beads and ${fmt(xs[1])} blue beads. He makes identical bracelets with no beads left over, and he wants as many bracelets as possible.`,
          parts: [gcdStory(xs, { prompt: `How many bracelets can ${name} make? Write the highest common factor of ${pickList(xs)}.` })],
        };
      },
    },
    {
      id: `${N}/t-easy-bells`, band: 'easy', kind: 'word', wording: 'Two bells ringing together',
      sample: (rng) => ({ xs: rng.pick(BELLS) }),
      build({ xs }) {
        return {
          wording: 'Two bells ringing together',
          context: 'bells',
          stem: `Imagine two bells ring every ${fmt(xs[0])} minutes and every ${fmt(xs[1])} minutes. Both ring together at noon.`,
          parts: [lcmStory(xs, { prompt: `After how many minutes do they next ring together? Write the least common multiple of ${pickList(xs)}.` })],
        };
      },
    },
    {
      id: `${N}/t-easy-decide`, band: 'easy', kind: 'plain', wording: 'Which one does the story need',
      sample: (rng) => ({ xs: rng.pick(BELLS) }),
      build({ xs }) {
        return {
          wording: 'Which one does the story need',
          parts: [lcmStory(xs, { prompt: `A story asks when two things will next happen together. Write the LCM of ${pickList(xs)}.` })],
        };
      },
    },
    {
      id: `${N}/t-easy-ribbon`, band: 'easy', kind: 'word', wording: 'Cutting two ribbons into equal pieces',
      sample: (rng) => ({ xs: rng.pick(RIBBONS), name: person(rng) }),
      build({ xs, name }) {
        return {
          wording: 'Cutting two ribbons into equal pieces',
          context: 'ribbon',
          stem: `Imagine ${name} has ${aAn(xs[0])} ${fmt(xs[0])} m ribbon and ${aAn(xs[1])} ${fmt(xs[1])} m ribbon. She cuts both into equal pieces, as long as possible, with none left over.`,
          parts: [gcdStory(xs, { prompt: `How long is each piece, in m? Write the highest common factor of ${pickList(xs)}.` })],
        };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-teams`, band: 'standard', kind: 'word', wording: 'Teams of boys and teams of girls',
      sample: (rng) => ({ xs: rng.pick(TEAMS), name: person(rng) }),
      build({ xs, name }) {
        return {
          wording: 'Teams of boys and teams of girls',
          context: 'teams',
          stem: `Imagine a school where ${name} is the sports captain. There are ${fmt(xs[0])} boys and ${fmt(xs[1])} girls, and they form teams of the same size, boys only or girls only, with nobody left out.`,
          parts: [gcdStory(xs, { prompt: 'What is the biggest team size? Write the highest common factor of the two numbers.' })],
        };
      },
    },
    {
      id: `${N}/t-std-buses`, band: 'standard', kind: 'word', wording: 'Two buses leaving together again',
      sample: (rng) => ({ xs: rng.pick(BUSES) }),
      build({ xs }) {
        return {
          wording: 'Two buses leaving together again',
          context: 'buses',
          stem: `Imagine two buses leave a stage every ${fmt(xs[0])} minutes and every ${fmt(xs[1])} minutes. They leave together at 7:00 am.`,
          parts: [lcmStory(xs, { prompt: 'After how many minutes do they next leave together? Write the least common multiple of the two gaps.' })],
        };
      },
    },
    {
      id: `${N}/t-std-track`, band: 'standard', kind: 'word', wording: 'Two runners meeting at the start line',
      sample: (rng) => ({ xs: rng.pick(TRACK), name: person(rng) }),
      build({ xs, name }) {
        return {
          wording: 'Two runners meeting at the start line',
          context: 'track',
          stem: `Imagine ${name} runs round a track in ${fmt(xs[0])} seconds and a friend runs round it in ${fmt(xs[1])} seconds. They start together.`,
          parts: [sharePart(xs, { prompt: `After how many laps by ${name} do they next meet at the start line?` })],
        };
      },
    },
    {
      id: `${N}/t-std-packs`, band: 'standard', kind: 'word', wording: 'Identical packs: how much fruit in each',
      sample: (rng) => ({ xs: rng.pick(PACKS), name: person(rng) }),
      build({ xs, name }) {
        return {
          wording: 'Identical packs: how much fruit in each',
          context: 'packs',
          stem: `Imagine ${name} has ${fmt(xs[0])} bananas and ${fmt(xs[1])} oranges. She packs them into identical packs with no fruit left over, using as many packs as possible.`,
          parts: [eachPart(xs, { prompt: 'How many bananas are in each pack? Work out the packs first, then share the bananas between them.' })],
        };
      },
    },
    {
      id: `${N}/t-std-decide`, band: 'standard', kind: 'plain', wording: 'As many equal groups as possible',
      sample: (rng) => ({ xs: rng.pick(PAIRS) }),
      build({ xs }) {
        return {
          wording: 'As many equal groups as possible',
          parts: [gcdStory(xs, { prompt: `A story asks for the greatest number of equal groups with nothing left over. Write the GCD of ${pickList(xs)}.` })],
        };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-prime-packs`, band: 'exam', kind: 'word', wording: 'Prime factors, packs, then fruit per pack',
      sample: (rng) => ({ xs: rng.pick(PACKS), name: person(rng) }),
      build({ xs, name }) {
        return {
          wording: 'Prime factors, packs, then fruit per pack',
          context: 'market',
          stem: `Imagine a trader in a market has ${fmt(xs[0])} bananas and ${fmt(xs[1])} oranges. She packs them into identical packs with no fruit left over, using as many packs as possible.`,
          parts: [
            primeFormPart(xs[0], { label: '(a)', marks: 1, prompt: `Write ${fmt(xs[0])} as a product of prime factors, in index form.` }),
            primeFormPart(xs[1], { label: '(b)', marks: 1, prompt: `Write ${fmt(xs[1])} as a product of prime factors, in index form.` }),
            gcdStory(xs, { label: '(c)', marks: 2, prompt: 'Hence find the greatest number of packs she can make, with no fruit left over.' }),
            eachPart(xs, { label: '(d)', marks: 2, prompt: 'How many bananas are in each pack?' }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-matatus`, band: 'exam', kind: 'word', wording: 'Matatus leaving the stage together',
      sample: (rng) => ({ xs: rng.pick(MATATUS) }),
      build({ xs }) {
        return {
          wording: 'Matatus leaving the stage together',
          context: 'matatus',
          stem: `Imagine matatu A leaves the stage every ${fmt(xs[0])} minutes and matatu B every ${fmt(xs[1])} minutes. Both leave together at 6:00 am.`,
          parts: [
            lcmStory(xs, { label: '(a)', marks: 2, prompt: 'After how many minutes do they next leave together? Write the least common multiple of the two gaps.' }),
            sharePart(xs, { label: '(b)', marks: 1, prompt: 'After 6:00 am, up to and including that time, how many times has matatu A left the stage?' }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-wire`, band: 'exam', kind: 'word', wording: 'Cutting fencing wire for the garden',
      sample: (rng) => ({ xs: rng.pick(WIRES), name: person(rng) }),
      build({ xs, name }) {
        return {
          wording: 'Cutting fencing wire for the garden',
          context: 'wire',
          stem: `Imagine ${name} has two rolls of fencing wire, one ${fmt(xs[0])} m and one ${fmt(xs[1])} m, and cuts both into equal pieces, as long as possible, with none left over.`,
          parts: [
            gcdStory(xs, { label: '(a)', marks: 2, prompt: 'What is the length of each piece, in m? Write the highest common factor of the two lengths.' }),
            piecesPart(xs, { label: '(b)', marks: 1, prompt: 'How many pieces does she get altogether?' }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-both`, band: 'exam', kind: 'plain', wording: 'GCD and then LCM of the same pair',
      sample: (rng) => ({ xs: rng.pick(PAIRS) }),
      build({ xs }) {
        return {
          wording: 'GCD and then LCM of the same pair',
          parts: [
            gcdStory(xs, { label: '(a)', marks: 1, prompt: `Write the GCD of ${pickList(xs)}, the answer a story about equal groups needs.` }),
            lcmStory(xs, { label: '(b)', marks: 1, prompt: `Write the LCM of ${pickList(xs)}, the answer a story about meeting together again needs.` }),
          ],
        };
      },
    },
  ],
};
