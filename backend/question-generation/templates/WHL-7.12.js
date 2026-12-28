// WHL-7.12 Divisibility test for 11 (the digits take turns plus, minus, plus ...).
// answer = the alternating sum or the remainder; check = the same thing by a different route.
import { rat } from '../lib/answers.js';
import { fmt, take, digitSum, altSum, plusMinus, digitsOf, ints } from '../lib/whlkit.js';

const N = 'WHL-7.12';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

const dm = (k, v) => ({ value: rat(v), mistake: M(k) });
const dB = (k, v) => (Number.isInteger(v) && v >= 0 ? dm(k, v) : null);
const plusS = (n) => plusMinus(n).plus;
const minusS = (n) => plusMinus(n).minus;
const div11 = (n) => altSum(n) % 11 === 0;
const rand3 = (rng) => 100 + rng.int(0, 899);
const rand4 = (rng) => 1000 + rng.int(0, 8999);
const rand5 = (rng) => 10000 + rng.int(0, 89999);
const shown = (mask) => mask.map((c) => (c === 'x' ? '■' : c)).join('');
const fill = (mask, d) => Number(mask.map((c) => (c === 'x' ? String(d) : c)).join(''));
const visPlus = (mask) => mask.reduce((s, c, i) => s + (c !== 'x' && i % 2 === 0 ? Number(c) : 0), 0);
const visMinus = (mask) => mask.reduce((s, c, i) => s + (c !== 'x' && i % 2 === 1 ? Number(c) : 0), 0);
const seenAll = (mask) => visPlus(mask) + visMinus(mask);
// The independent route for every sum answer: pick the digits by their turn, not by a loop.
const turnSum = (n, even) => digitsOf(n).filter((_, i) => (i % 2 === 0) === even).reduce((s, d) => s + d, 0);

// ---- one of the two totals, or the difference between them ----
function sumPart(n, kind, extra = {}) {
  const p = plusS(n), m = minusS(n), a = p - m, t = p + m;
  const A = kind === 'plus' ? p : kind === 'minus' ? m : a;
  const chk = kind === 'plus' ? turnSum(n, true) : kind === 'minus' ? turnSum(n, false) : turnSum(n, true) - turnSum(n, false);
  const ask = kind === 'plus' ? 'plus places' : kind === 'minus' ? 'minus places' : 'alternating sum';
  const wrong = kind === 'plus'
    ? [dm(1, t), dm(2, m)]
    : kind === 'minus'
      ? [dm(1, t), dm(2, p)]
      : [dm(1, t), dm(4, p), dm(2, -a), dB(3, n % 3)];
  return {
    prompt: extra.prompt || (kind === 'alt'
      ? `Write the alternating sum of ${fmt(n)} (plus, minus, plus ... from the left).`
      : `Write the sum of the digits in the ${ask} of ${fmt(n)} (plus, minus, plus ... from the left).`),
    answer: rat(A), check: rat(chk),
    why: kind === 'alt'
      ? {
        [S(1)]: `From the left the digits go plus, minus, plus, minus. Plus total ${p}, minus total ${m}.`,
        [S(3)]: `The plus digits add to ${p} and the minus digits to ${m}: ${p} − ${m} = ${a}.`,
        [S(4)]: `${a} ${div11(n) ? 'is a multiple of 11, so ' + fmt(n) + ' divides by 11' : 'is not 0 or a multiple of 11'}.`,
      }
      : {
        [S(1)]: `From the left the digits go plus, minus, plus, minus. You need the ${kind} ones.`,
        [S(2)]: `From the left the digits go plus, minus, plus, minus. The ${kind} ones add to ${A}.`,
      },
    distractors: take(rat(A), wrong),
    ...extra,
  };
}

// ---- find the digit so that the number divides by 11 ----
function pairDigit(mask) {
  if (mask.length !== 4) return null;
  if (mask[1] === 'x') return Number(mask[2]) + Number(mask[3]) - Number(mask[0]);
  if (mask[3] === 'x') return Number(mask[0]) + Number(mask[1]) - Number(mask[2]);
  return null;
}

function digitPart(mask, extra = {}) {
  const gap = visPlus(mask) - visMinus(mask);
  const even = mask.findIndex((c) => c === 'x') % 2 === 0;
  const raw = ((((even ? -gap : gap) % 11) + 11) % 11);
  const A = raw; // the congruence gives one digit only
  const n = fill(mask, A);
  const t = seenAll(mask);
  const sumDigit = (11 - (t % 11)) % 11;
  const threeDigit = ints(0, 9).find((d) => (t + d) % 3 === 0);
  const p = plusS(n);
  const wrong = [
    dB(1, sumDigit <= 9 ? sumDigit : null), // made the plain digit sum a multiple of 11
    dB(2, ints(0, 9).includes(pairDigit(mask)) ? pairDigit(mask) : null), // paired 7 + d = 2 + 5
    dB(3, threeDigit), // used the test for 3
    dB(4, p <= 9 ? p : null), // wrote the plus total as the digit
  ];
  return {
    prompt: extra.prompt || `The number ${shown(mask)} is divisible by 11. Write the digit ■ can be.`,
    answer: rat(A), check: rat(ints(0, 9).find((d) => !(mask[0] === 'x' && d === 0) && fill(mask, d) % 11 === 0)),
    why: {
      [S(1)]: 'From the left the digits go plus, minus, plus, minus.',
      [S(2)]: `The digits you can see: the plus ones add to ${visPlus(mask)}, the minus ones to ${visMinus(mask)}.`,
      [S(3)]: `The plus digits add to ${plusS(n)} and the minus digits to ${minusS(n)}: ${plusS(n)} − ${minusS(n)} = ${altSum(n)}.`,
      [S(4)]: even
        ? `The plus digits must reach ${plusS(n)}, so ■ = ${plusS(n)} − ${visPlus(mask)} = ${A}. ${plusS(n)} − ${minusS(n)} = ${altSum(n)}: 11 divides it.`
        : `The minus digits must reach ${minusS(n)}, so ■ = ${minusS(n)} − ${visMinus(mask)} = ${A}. ${plusS(n)} − ${minusS(n)} = ${altSum(n)}: 11 divides it.`,
    },
    distractors: take(rat(A), wrong),
    ...extra,
  };
}
// A real multiple of 11 with one digit hidden, so the missing digit has exactly one answer.
const maskSample = (rng, len) => {
  for (;;) {
    const k = Math.ceil((10 ** (len - 1) + rng.int(0, 9 * 10 ** (len - 1) - 1)) / 11) * 11;
    if (String(k).length !== len) continue;
    const mask = String(k).split('');
    mask[rng.int(0, len - 1)] = 'x';
    const gap = visPlus(mask) - visMinus(mask);
    const even = mask.findIndex((c) => c === 'x') % 2 === 0;
    const raw = ((((even ? -gap : gap) % 11) + 11) % 11);
    if (raw <= 9 && !(mask[0] === 'x' && raw === 0)) return { mask };
  }
};

// ---- pick the number that divides by 11 ----
function whichPart(nums, traps, extra = {}) {
  const A = nums.find(div11);
  return {
    prompt: extra.prompt || `Which of these numbers is divisible by 11: ${nums.join(', ')}?`,
    answer: rat(A), check: rat(nums.find((n) => plusS(n) - minusS(n) === 0 || (plusS(n) - minusS(n)) % 11 === 0)),
    why: {
      [S(2)]: `The plus digits of ${fmt(A)} give ${plusS(A)}, the minus digits give ${minusS(A)}.`,
      [S(3)]: `The plus digits add to ${plusS(A)} and the minus digits to ${minusS(A)}: ${plusS(A)} − ${minusS(A)} = ${altSum(A)}.`,
      [S(4)]: `${altSum(A)} is a multiple of 11, so ${fmt(A)} divides by 11 (${fmt(A)} ÷ 11 = ${fmt(A / 11)}).`,
    },
    distractors: take(rat(A), traps.map((tr) => dm(tr.k, tr.n))),
    ...extra,
  };
}
// One true multiple, then the three traps the lesson names.
const whichSample = (rng, len, size) => {
  const lo = 10 ** (len - 1), hi = 10 ** len - 1;
  const A = Math.ceil((lo + rng.int(0, hi - lo)) / 11) * 11;
  let B = A + 1;
  for (;; B++) if (digitSum(B) % 11 === 0 && !div11(B)) break;
  let C = A + 1;
  for (;; C++) if (C !== B && plusS(C) % 11 === 0 && !div11(C) && digitSum(C) % 11 !== 0) break;
  const traps = [{ n: B, k: 1 }, { n: C, k: 4 }];
  const nums = [A, B, C];
  if (size > 3) {
    let D = A + 1;
    for (;; D++) if (D !== B && D !== C && D % 3 === 0 && !div11(D) && digitSum(D) % 11 !== 0 && plusS(D) % 11 !== 0) break;
    traps.push({ n: D, k: 3 });
    nums.push(D);
  }
  return { nums: rng.shuffle(nums), traps };
};

// ---- the remainder when the number is divided by 11 ----
function remPart(n, extra = {}) {
  const a = altSum(n), even = digitsOf(n).length % 2 === 0;
  // The turns point along the number for an odd count of digits and against it for an even one.
  const A = ((((even ? -a : a) % 11) + 11) % 11);
  const back = n - 11 * Math.floor(n / 11);
  // For a remainder the plus signs start from the RIGHT, which swaps the totals when the digit count is even.
  const [first, second] = even ? [minusS(n), plusS(n)] : [plusS(n), minusS(n)];
  const r = first - second;
  const diff = `${first} − ${second} = ${r}`;
  const step = r === A
    ? `so the remainder is ${A}.`
    : `${r < 0 ? 'add' : 'take away'} ${Math.abs(A - r)} to get the remainder ${A}.`;
  return {
    prompt: extra.prompt || `Write the remainder when ${fmt(n)} is divided by 11.`,
    answer: rat(A), check: rat(back),
    why: {
      [S(3)]: `For a remainder, start the plus signs from the RIGHT: ${diff}.`,
      [S(4)]: `From the right: ${diff}, ${step}`,
    },
    distractors: take(rat(A), [
      dm(1, digitSum(n) % 11),                                   // added every digit instead
      dm(2, (((minusS(n) - plusS(n)) % 11) + 11) % 11),          // paired the digits the other way round
      dm(3, n % 3),                                              // used the test for 3
      dm(4, plusS(n) % 11),                                      // stopped at one set of digits
    ]),
    ...extra,
  };
}
const remSample = (rng) => {
  for (;;) {
    const n = rng.int(0, 1) ? rand3(rng) : rand4(rng);
    const A = n % 11;
    if (A > 0 && A !== n % 3 && A !== digitSum(n) % 11) return { n };
  }
};

export default {
  nodeId: N,
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: { id: M(1), did: 'added all the digits, as in a digit sum test', step: S(1), reveals: [N, 'WHL-7.09'], feedback: 'That is the digit sum. In this test the digits take turns: plus, minus, plus.' },
    [M(2)]: { id: M(2), did: 'paired the digits the wrong way round', step: S(1), reveals: [N], feedback: 'Take turns from the left: plus, minus, plus, minus. Keep the two groups apart.' },
    [M(3)]: { id: M(3), did: 'used the test for three', step: S(4), reveals: [N, 'WHL-7.09'], feedback: 'The three times table tells you nothing here. Use the plus total and the minus total.' },
    [M(4)]: { id: M(4), did: 'stopped after adding one set of digits and never subtracted', step: S(3), reveals: [N, 'ROOT-add-and-subtract-whole-numbers'], feedback: 'One total is only half the test. Take the minus total away from the plus total.' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-plus`, band: 'easy', kind: 'plain', wording: 'Add the digits in the plus places',
      sample: (rng) => {
        for (;;) {
          const n = rand4(rng);
          if (plusS(n) !== minusS(n)) return { n };
        }
      },
      build({ n }) {
        return { wording: 'Add the digits in the plus places', parts: [sumPart(n, 'plus')] };
      },
    },
    {
      id: `${N}/t-easy-minus`, band: 'easy', kind: 'plain', wording: 'Add the digits in the minus places',
      sample: (rng) => {
        for (;;) {
          const n = rand4(rng);
          if (plusS(n) !== minusS(n)) return { n };
        }
      },
      build({ n }) {
        return { wording: 'Add the digits in the minus places', parts: [sumPart(n, 'minus')] };
      },
    },
    {
      id: `${N}/t-easy-alt`, band: 'easy', kind: 'plain', wording: 'Take the turns and subtract',
      sample: (rng) => ({ n: rand3(rng) }),
      build({ n }) {
        return { wording: 'Take the turns and subtract', parts: [sumPart(n, 'alt')] };
      },
    },
    {
      id: `${N}/t-easy-digit`, band: 'easy', kind: 'plain', wording: 'Find the digit so it divides by 11',
      sample: (rng) => maskSample(rng, 4),
      build({ mask }) {
        return { wording: 'Find the digit so it divides by 11', parts: [digitPart(mask)] };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-alt5`, band: 'standard', kind: 'plain', wording: 'Alternating sum of a five-digit number',
      sample: (rng) => ({ n: rand5(rng) }),
      build({ n }) {
        return { wording: 'Alternating sum of a five-digit number', parts: [sumPart(n, 'alt')] };
      },
    },
    {
      id: `${N}/t-std-digit5`, band: 'standard', kind: 'plain', wording: 'Find the digit so it divides by 11',
      sample: (rng) => maskSample(rng, 5),
      build({ mask }) {
        return { wording: 'Find the digit so it divides by 11', parts: [digitPart(mask)] };
      },
    },
    {
      id: `${N}/t-std-which`, band: 'standard', kind: 'plain', wording: 'Which are divisible by 11',
      sample: (rng) => whichSample(rng, 4, 4),
      build({ nums, traps }) {
        return { wording: 'Which are divisible by 11', parts: [whichPart(nums, traps)] };
      },
    },
    {
      id: `${N}/t-std-rem-word`, band: 'standard', kind: 'word', wording: 'Passengers left over from full matatus',
      sample: remSample,
      build({ n }) {
        return {
          wording: 'Passengers left over from full matatus',
          context: 'matatus',
          stem: `Imagine a stage in Nakuru fills matatus with 11 seats each, and ${fmt(n)} people are waiting.`,
          parts: [remPart(n, { prompt: 'Once every matatu is full, how many people are left waiting? Write the remainder when the number of people is divided by 11.' })],
        };
      },
    },
    {
      id: `${N}/t-std-which-word`, band: 'standard', kind: 'word', wording: 'Which stack holds a number divisible by 11',
      sample: (rng) => whichSample(rng, 3, 3),
      build({ nums, traps }) {
        return {
          wording: 'Which stack holds a number divisible by 11',
          context: 'stacks',
          stem: 'Imagine a duka in Kisumu stacks exercise books in piles of 11 and writes the number on each label.',
          parts: [whichPart(nums, traps, { prompt: `Which label shows a number of books divisible by 11: ${nums.join(', ')}?` })],
        };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-alt-rem`, band: 'exam', kind: 'plain', wording: 'Alternating sum, then the remainder',
      sample: (rng) => ({ n: rand5(rng) }),
      build({ n }) {
        return {
          wording: 'Alternating sum, then the remainder',
          parts: [
            sumPart(n, 'alt', { label: '(a)', marks: 1 }),
            remPart(n, { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-plus-minus`, band: 'exam', kind: 'plain', wording: 'Both totals, then the difference',
      sample: (rng) => {
        for (;;) {
          const n = rand4(rng);
          if (plusS(n) !== minusS(n)) return { n };
        }
      },
      build({ n }) {
        return {
          wording: 'Both totals, then the difference',
          parts: [
            sumPart(n, 'plus', { label: '(a)', marks: 1 }),
            sumPart(n, 'minus', { label: '(b)', marks: 1 }),
            sumPart(n, 'alt', { label: '(c)', marks: 1 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-digit-which`, band: 'exam', kind: 'plain', wording: 'Find the digit, then pick the multiple',
      sample: (rng) => ({ mask: maskSample(rng, 4).mask, ...whichSample(rng, 4, 3) }),
      build({ mask, nums, traps }) {
        return {
          wording: 'Find the digit, then pick the multiple',
          parts: [
            digitPart(mask, { label: '(a)', marks: 2 }),
            whichPart(nums, traps, { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-story`, band: 'exam', kind: 'word', wording: 'Bags of 11 Kg: the turns, then what is left over',
      sample: (rng) => ({ n: rand5(rng) }),
      build({ n }) {
        return {
          wording: 'Bags of 11 Kg: the turns, then what is left over',
          context: 'sacks',
          stem: `Imagine a mill in Eldoret fills sacks with 11 kg of maize and has ${fmt(n)} kg in the store.`,
          parts: [
            sumPart(n, 'alt', { label: '(a)', marks: 1, prompt: `Write the alternating sum of the number of kilograms, ${fmt(n)} (plus, minus, plus ... from the left).` }),
            remPart(n, { label: '(b)', marks: 2, prompt: 'After every full sack is filled, how many kilograms are left? Write the remainder when the number of kilograms is divided by 11.' }),
          ],
        };
      },
    },
  ],
};
