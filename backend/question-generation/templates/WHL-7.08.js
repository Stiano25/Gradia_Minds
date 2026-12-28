// WHL-7.08 Divisibility tests for 2, 5 and 10.
// answer = the next or the last number whose ones digit passes the test;
// check = search upwards or downwards one number at a time.
import { rat } from '../lib/answers.js';
import {
  fmt, take, upTo, downTo, largestWithDigits, searchUp, searchDown, ints,
} from '../lib/whlkit.js';

const N = 'WHL-7.08';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

const dB = (k, v) => (Number.isInteger(v) && v > 0 ? { value: rat(v), mistake: M(k) } : null);
const nextEven = (n) => (n % 2 === 0 ? n + 2 : n + 1);
const prevEven = (n) => (n % 2 === 0 ? n - 2 : n - 1);
const ones = (n) => n % 10;

// The next multiple of 5 ends in 5 (so the tests for 5 and 10 pull apart): ones digit 1 to 4.
const sample5up = (rng) => {
  for (;;) {
    const n = 1000 + rng.int(0, 8999);
    if (ones(n) >= 1 && ones(n) <= 4) return { n };
  }
};
// The last multiple of 5 ends in 5: ones digit 6 to 9.
const sample5down = (rng) => {
  for (;;) {
    const n = 1000 + rng.int(0, 8999);
    if (ones(n) >= 6) return { n };
  }
};
const sample10up = (rng) => {
  for (;;) {
    const n = 1000 + rng.int(0, 8999);
    if (ones(n) >= 1 && ones(n) <= 7) return { n };
  }
};
const sample10down = (rng) => {
  for (;;) {
    const n = 1000 + rng.int(0, 8999);
    if (ones(n) >= 3 && ones(n) <= 8) return { n };
  }
};

function nextPart(n, k, extra = {}) {
  const A = upTo(n, k);
  const wrong = k === 5
    ? [dB(1, upTo(n, 10)), dB(2, nextEven(n)), dB(3, n + 5), dB(4, downTo(n, 5))]
    : [dB(1, A - 5), dB(2, nextEven(n)), dB(3, n + 10), dB(4, downTo(n, 10))];
  return {
    prompt: extra.prompt || `Write down the smallest number bigger than ${fmt(n)} that is divisible by ${k}.`,
    answer: rat(A), check: rat(searchUp(n, k)),
    why: {
      [S(4)]: `You moved up from ${fmt(n)} to ${fmt(A)}, the first multiple of ${k}.`,
      [S(3)]: `The ones digit of ${fmt(A)} is ${ones(A)}, so ${k} divides it.`,
    },
    distractors: take(rat(A), wrong, 4),
    ...extra,
  };
}
function lastPart(n, k, extra = {}) {
  const A = downTo(n, k);
  const wrong = k === 5
    ? [dB(1, downTo(n, 10)), dB(2, prevEven(n)), dB(3, n - 5), dB(4, upTo(n, 5))]
    : [dB(1, A + 5), dB(2, prevEven(n)), dB(3, n - 10), dB(4, upTo(n, 10))];
  return {
    prompt: extra.prompt || `Write down the largest number smaller than ${fmt(n)} that is divisible by ${k}.`,
    answer: rat(A), check: rat(searchDown(n, k)),
    why: {
      [S(4)]: `You moved down from ${fmt(n)} to ${fmt(A)}, the first multiple of ${k}.`,
      [S(3)]: `The ones digit of ${fmt(A)} is ${ones(A)}, so ${k} divides it.`,
    },
    distractors: take(rat(A), wrong, 4),
    ...extra,
  };
}
function whichPart(s, extra = {}) {
  const { n, order } = s;
  const A = upTo(n, 10);
  const ends = (m) => m % 10 === 0;
  const wrong = order.filter((m) => m !== A);
  return {
    prompt: extra.prompt || `Which of these numbers is divisible by 10: ${order.slice(0, 2).join(', ')} or ${order[2]}?`,
    answer: rat(A), check: rat(order.find(ends)),
    why: {
      [S(1)]: `You looked at the ones digit: ${wrong[0]} and ${wrong[1]} do not end in 0.`,
      [S(3)]: `Only ${fmt(A)} ends in 0, so only ${fmt(A)} is divisible by 10.`,
    },
    distractors: take(rat(A), [dB(1, A - 5), dB(2, A - 2)]),
    ...extra,
  };
}
const whichSample = (rng) => {
  const { n } = sample10up(rng);
  const A = upTo(n, 10);
  return { n, order: rng.shuffle([A, A - 5, A - 2]) };
};
function biggestPart(k, extra = {}) {
  const A = largestWithDigits(4, k);
  return {
    prompt: extra.prompt || `Write down the biggest 4-digit number that is divisible by ${k}.`,
    answer: rat(A), check: rat(searchDown(10 ** 4, k)),
    why: {
      [S(4)]: `You stepped down from 9,999 to ${fmt(A)}, the biggest one that works.`,
      [S(3)]: `The ones digit of ${fmt(A)} is ${ones(A)}, so ${k} divides it.`,
    },
    distractors: take(rat(A), [dB(1, A - 5), dB(2, k === 5 ? A + 1 : A + 8)]),
    ...extra,
  };
}
export default {
  nodeId: N,
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: { id: M(1), did: 'mixed up the test for five with the test for ten', step: S(3), reveals: [N], feedback: 'A five at the end passes the test for five. Only a zero at the end passes the test for ten.' },
    [M(2)]: { id: M(2), did: 'used the test for two when the question asked about five or ten', step: S(2), reveals: [N, 'WHL-7.06'], feedback: 'Even does not help here. For ten, look for a zero at the end. For five, look for a zero or a five.' },
    [M(3)]: { id: M(3), did: 'added to or took from the number instead of finding the next one that passes', step: S(3), reveals: [N], feedback: 'Adding or taking away does not keep you in the times table. For ten, the number ends in zero. For five, zero or five.' },
    [M(4)]: { id: M(4), did: 'moved to the wrong side of the number', step: S(4), reveals: [N], feedback: 'Read the question again: does it ask for a number bigger than this one or smaller?' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-next5`, band: 'easy', kind: 'plain', wording: 'Find the next multiple of 5',
      sample: sample5up,
      build({ n }) {
        return { wording: 'Find the next multiple of 5', parts: [nextPart(n, 5)] };
      },
    },
    {
      id: `${N}/t-easy-next10`, band: 'easy', kind: 'plain', wording: 'Find the next multiple of 10',
      sample: sample10up,
      build({ n }) {
        return { wording: 'Find the next multiple of 10', parts: [nextPart(n, 10)] };
      },
    },
    {
      id: `${N}/t-easy-last5`, band: 'easy', kind: 'plain', wording: 'Find the last multiple of 5',
      sample: sample5down,
      build({ n }) {
        return { wording: 'Find the last multiple of 5', parts: [lastPart(n, 5)] };
      },
    },
    {
      id: `${N}/t-easy-which10`, band: 'easy', kind: 'plain', wording: 'Pick the number divisible by 10',
      sample: whichSample,
      build(s) {
        return { wording: 'Pick the number divisible by 10', parts: [whichPart(s)] };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-next5-word`, band: 'standard', kind: 'word', wording: 'Fill the bags of 5',
      sample: (rng) => ({ ...sample5up(rng), who: rng.pick(['Esther', 'Grace', 'Mary', 'Faith']) }),
      build({ n, who }) {
        return {
          wording: 'Fill the bags of 5',
          context: 'beads',
          parts: [nextPart(n, 5, {
            prompt: `${who} has ${fmt(n)} beads. ${who} buys a few more beads so that the bags of 5 are all full. What is the smallest number of beads bigger than ${fmt(n)} that fills bags of 5?`,
          })],
        };
      },
    },
    {
      id: `${N}/t-std-next10-word`, band: 'standard', kind: 'word', wording: 'Fill the boxes of 10',
      sample: (rng) => ({ ...sample10up(rng), who: rng.pick(['Peter', 'Samuel', 'David', 'Joseph']) }),
      build({ n, who }) {
        return {
          wording: 'Fill the boxes of 10',
          context: 'boxes',
          parts: [nextPart(n, 10, {
            prompt: `${who} packs ${fmt(n)} pencils into boxes of 10. ${who} adds a few more pencils so that no box is left short. What is the smallest number of pencils bigger than ${fmt(n)} that fills boxes of 10?`,
          })],
        };
      },
    },
    {
      id: `${N}/t-std-biggest5`, band: 'standard', kind: 'plain', wording: 'Biggest 4-digit multiple of 5',
      sample: () => ({}),
      build() {
        return { wording: 'Biggest 4-digit multiple of 5', parts: [biggestPart(5)] };
      },
    },
    {
      id: `${N}/t-std-which10`, band: 'standard', kind: 'plain', wording: 'Pick the number divisible by 10',
      sample: whichSample,
      build(s) {
        return { wording: 'Pick the number divisible by 10', parts: [whichPart(s)] };
      },
    },
    {
      id: `${N}/t-std-last10`, band: 'standard', kind: 'plain', wording: 'Find the last multiple of 10',
      sample: sample10down,
      build({ n }) {
        return { wording: 'Find the last multiple of 10', parts: [lastPart(n, 10)] };
      },
    },

    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-next-both`, band: 'exam', kind: 'plain', wording: 'Next multiple of 5 and of 10',
      sample: sample5up,
      build({ n }) {
        return {
          wording: 'Next multiple of 5 and of 10',
          parts: [
            nextPart(n, 5, { label: '(a)', marks: 1 }),
            nextPart(n, 10, { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-biggest4`, band: 'exam', kind: 'plain', wording: 'Biggest 4-digit multiples',
      sample: () => ({}),
      build() {
        return {
          wording: 'Biggest 4-digit multiples',
          parts: [
            biggestPart(5, { label: '(a)', marks: 2 }),
            biggestPart(10, { label: '(b)', marks: 1 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-two-last`, band: 'exam', kind: 'plain', wording: 'Last multiple of 5 and of 10',
      sample: (rng) => ({ n1: sample5down(rng).n, n2: sample10down(rng).n }),
      build({ n1, n2 }) {
        return {
          wording: 'Last multiple of 5 and of 10',
          parts: [
            lastPart(n1, 5, { label: '(a)', marks: 2 }),
            lastPart(n2, 10, { label: '(b)', marks: 1 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-story`, band: 'exam', kind: 'word', wording: 'Fill bags of 5, then boxes of 10',
      sample: (rng) => ({ ...sample5up(rng), who: rng.pick(['Ruth', 'Daniel', 'John', 'Anna']) }),
      build({ n, who }) {
        return {
          wording: 'Fill bags of 5, then boxes of 10',
          context: 'sachets',
          stem: `${who} is sorting ${fmt(n)} sachets.`,
          parts: [
            nextPart(n, 5, { label: '(a)', marks: 2, prompt: 'What is the smallest number of sachets bigger than this that fills bags of 5?' }),
            nextPart(n, 10, { label: '(b)', marks: 2, prompt: 'What is the smallest number of sachets bigger than this that fills boxes of 10?' }),
          ],
        };
      },
    },
  ],
};

