// WHL-7.09 Divisibility tests for 3 and 9 (digit sum).
// answer = the digit-sum route; check = actually dividing the number by 3 or 9.
import { rat } from '../lib/answers.js';
import { fmt, take, digitsOf, digitSum, ints } from '../lib/whlkit.js';

const N = 'WHL-7.09';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

const dm = (k, v) => ({ value: rat(v), mistake: M(k) });
const dB = (k, v) => (Number.isInteger(v) && v > 0 ? dm(k, v) : null);

// A masked number, like ['4', '7', 'x'] for 47■.
const visSum = (mask) => mask.reduce((s, c) => s + (c === 'x' ? 0 : Number(c)), 0);
const fill = (mask, d) => Number(mask.map((c) => (c === 'x' ? String(d) : c)).join(''));
const shown = (mask) => mask.map((c) => (c === 'x' ? '■' : c)).join('');
const visTxt = (mask) => mask.filter((c) => c !== 'x').join(' + ');
const maskOf = (n, at) => { const s = String(n).split(''); s[at] = 'x'; return s; };
const rand3 = (rng) => 100 + rng.int(0, 899);
const rand4 = (rng) => 1000 + rng.int(0, 8999);

// ---- find the missing digit so that the number divides by k ----
function missingPart(mask, k, extra = {}) {
  const vis = visSum(mask);
  const A = ints(0, 9).find((d) => fill(mask, d) % k === 0); // divide the whole number
  const chk = ints(0, 9).find((d) => (vis + d) % k === 0); // digit sum route
  const target = vis + A;
  const why = {
    [S(1)]: `You added the digits you can see: ${visTxt(mask)} = ${vis}.`,
    [S(4)]: `The digit sum has to reach ${target}, so ■ = ${target} - ${vis} = ${A}.`,
  };
  why[k === 9 ? S(3) : S(2)] = `The digits of ${fmt(fill(mask, A))} add to ${target}, which is in the ${k} times table.`;
  const wrong = [dm(2, k), dm(3, target), dB(4, vis - k)];
  if (k === 9) wrong.push(dm(1, ints(0, 9).find((d) => (vis + d) % 3 === 0)));
  return {
    prompt: extra.prompt || `The number ${shown(mask)} is divisible by ${k}. Write the smallest digit ■ can be.`,
    answer: rat(A), check: rat(chk),
    why,
    distractors: take(rat(A), wrong),
    ...extra,
  };
}

// ---- the digit sum of a number ----
function dsPart(n, extra = {}) {
  const ds = digitsOf(n).reduce((s, d) => s + d, 0);
  return {
    prompt: extra.prompt || `Write the sum of the digits of ${fmt(n)}.`,
    answer: rat(ds), check: rat(digitSum(n)),
    why: { [S(1)]: `You added all the digits: ${digitsOf(n).join(' + ')} = ${ds}.` },
    distractors: take(rat(ds), digitsOf(n).map((d) => dB(6, ds - d))),
    ...extra,
  };
}

// ---- pick the number that divides by 9 ----
function whichPart(s, extra = {}) {
  const { order } = s;
  const A = order.find((n) => digitSum(n) % 9 === 0);
  const wrong = order.filter((n) => n !== A).map((n) => dm(n % 3 === 0 ? 1 : 5, n));
  return {
    prompt: extra.prompt || `Which of these numbers is divisible by 9: ${order[0]}, ${order[1]} or ${order[2]}?`,
    answer: rat(A), check: rat(order.find((n) => n % 9 === 0)),
    why: {
      [S(1)]: `You added the digits of each number and looked for 9, 18 or 27.`,
      [S(3)]: `The digits of ${A} add to ${digitSum(A)}, which is in the 9 times table.`,
    },
    distractors: take(rat(A), wrong),
    ...extra,
  };
}
// One multiple of 9, one that passes the test for 3 only, one that only ends in 9.
const whichSample = (rng, lo, hi) => {
  const A = Math.ceil((lo + rng.int(0, hi - lo)) / 9) * 9;
  let endsNine = A + 1;
  while (!(endsNine % 10 === 9 && endsNine % 3 !== 0)) endsNine++;
  return { order: rng.shuffle([A, A + 3, endsNine]) };
};

// ---- how many of these divide by 9 ----
function countPart(nums, extra = {}) {
  const A = nums.filter((n) => digitSum(n) % 9 === 0).length;
  const chk = nums.filter((n) => n % 9 === 0).length;
  const wrong = [dB(1, A + 1), dB(1, A + 2), dB(5, A - 1), dB(5, A - 2)];
  return {
    prompt: extra.prompt || `How many of these numbers are divisible by 9: ${nums.join(', ')}?`,
    answer: rat(A), check: rat(chk),
    why: { [S(3)]: `You added the digits of each number: ${A} of them ${A === 1 ? 'has a digit sum' : 'have digit sums'} in the 9 times table.` },
    distractors: take(rat(A), wrong),
    ...extra,
  };
};
// Always one multiple of 9, plus near misses (passes 3 only, ends in 0, even but not a 9 multiple).
const countSample = (rng, size) => {
  const A = Math.ceil((1000 + rng.int(0, 8999)) / 9) * 9;
  const traps = [A + 3, A + 10, A + 22, A + 5, A + 13];
  return { nums: rng.shuffle([A, ...rng.shuffle(traps).slice(0, size - 1)]) };
};

// ---- remainder when the number is divided by 9, using the digit sum ----
function remPart(n, extra = {}) {
  const ds = digitSum(n);
  const A = ds % 9;
  return {
    prompt: extra.prompt || `Use the digit sum of ${fmt(n)} to write the remainder when ${fmt(n)} is divided by 9.`,
    answer: rat(A), check: rat(n % 9),
    why: {
      [S(1)]: `You added the digits: ${digitsOf(n).join(' + ')} = ${ds}.`,
      [S(3)]: `You divided the digit sum by 9: ${ds} = 9 × ${Math.floor(ds / 9)} + ${A}, so the remainder is ${A}.`,
    },
    distractors: take(rat(A), [dm(1, n % 3), dm(3, ds), dB(4, ds - 9)]),
    ...extra,
  };
}
const remSample = (rng) => {
  for (;;) {
    const n = rand4(rng);
    if (digitSum(n) >= 12) return { n };
  }
};


const maskSample = (rng, at, k, len) => {
  for (;;) {
    const n = len === 3 ? rand3(rng) : rand4(rng);
    const mask = maskOf(n, rng.int(1, at));
    if (visSum(mask) % k !== 0) return { mask };
  }
};

export default {
  nodeId: N,
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: { id: M(1), did: 'used the test for three when the question was about nine', step: S(3), reveals: [N], feedback: 'Use the nine times table, not the three times table. Check the digit sum again.' },
    [M(2)]: { id: M(2), did: 'thought the missing digit had to be the test number itself', step: S(4), reveals: [N], feedback: 'The digit is whatever makes the digit sum land on the table, not the table number itself.' },
    [M(3)]: { id: M(3), did: 'wrote the digit sum that was needed instead of the missing digit', step: S(4), reveals: [N, 'ROOT-add-several-digits'], feedback: 'That total is for all the digits together. What do you add to the digits you can see to reach it?' },
    [M(4)]: { id: M(4), did: 'took the test number away from the digit sum instead of using the right multiple', step: S(4), reveals: [N, 'ROOT-add-several-digits'], feedback: 'Taking the test number away once is not enough. For a missing digit, go up to the next multiple. For a remainder, take away the biggest multiple that fits.' },
    [M(5)]: { id: M(5), did: 'looked only at the last digit', step: S(3), reveals: [N, 'WHL-7.08'], feedback: 'This test uses all the digits, not just the last one.' },
    [M(6)]: { id: M(6), did: 'left a digit out when adding the digits', step: S(1), reveals: [N, 'ROOT-add-several-digits'], feedback: 'Add every digit, one at a time. Which digit did you miss?' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-ds`, band: 'easy', kind: 'plain', wording: 'Write the sum of the digits',
      sample: (rng) => ({ n: rand3(rng) }),
      build({ n }) {
        return { wording: 'Write the sum of the digits', parts: [dsPart(n)] };
      },
    },
    {
      id: `${N}/t-easy-missing3`, band: 'easy', kind: 'plain', wording: 'Find the missing digit for 3',
      sample: (rng) => maskSample(rng, 2, 3, 3),
      build({ mask }) {
        return { wording: 'Find the missing digit for 3', parts: [missingPart(mask, 3)] };
      },
    },
    {
      id: `${N}/t-easy-missing9`, band: 'easy', kind: 'plain', wording: 'Find the missing digit for 9',
      sample: (rng) => maskSample(rng, 2, 9, 3),
      build({ mask }) {
        return { wording: 'Find the missing digit for 9', parts: [missingPart(mask, 9)] };
      },
    },
    {
      id: `${N}/t-easy-count9`, band: 'easy', kind: 'plain', wording: 'How many divide by 9',
      sample: (rng) => countSample(rng, 3),
      build({ nums }) {
        return { wording: 'How many divide by 9', parts: [countPart(nums)] };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-missing9`, band: 'standard', kind: 'plain', wording: 'Find the missing digit for 9',
      sample: (rng) => maskSample(rng, 3, 9, 4),
      build({ mask }) {
        return { wording: 'Find the missing digit for 9', parts: [missingPart(mask, 9)] };
      },
    },
    {
      id: `${N}/t-std-which9`, band: 'standard', kind: 'plain', wording: 'Pick the number divisible by 9',
      sample: (rng) => whichSample(rng, 1000, 9998),
      build(s) {
        return { wording: 'Pick the number divisible by 9', parts: [whichPart(s)] };
      },
    },
    {
      id: `${N}/t-std-rem9-word`, band: 'standard', kind: 'word', wording: 'Share the books among 9 classes',
      sample: remSample,
      build({ n }) {
        return {
          wording: 'Share the books among 9 classes',
          context: 'books',
          stem: `Imagine a school in Kisumu shares ${fmt(n)} exercise books equally among 9 classes.`,
          parts: [remPart(n, { prompt: 'How many books will be left over? Write the remainder when the number of books is divided by 9.' })],
        };
      },
    },
    {
      id: `${N}/t-std-ds-word`, band: 'standard', kind: 'word', wording: 'Write the sum of the digits',
      sample: (rng) => ({ n: rand4(rng) }),
      build({ n }) {
        return {
          wording: 'Write the sum of the digits',
          context: 'vault',
          stem: `Imagine a vault with the code ${fmt(n)}.`,
          parts: [dsPart(n, { prompt: 'The first check adds all the digits of the code. Write the digit sum.' })],
        };
      },
    },
    {
      id: `${N}/t-std-count9`, band: 'standard', kind: 'plain', wording: 'How many divide by 9',
      sample: (rng) => countSample(rng, 4),
      build({ nums }) {
        return { wording: 'How many divide by 9', parts: [countPart(nums)] };
      },
    },

    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-ds-rem`, band: 'exam', kind: 'plain', wording: 'Digit sum, remainder, missing digit',
      sample: (rng) => ({ ...remSample(rng), mask: maskSample(rng, 3, 9, 4).mask }),
      build({ n, mask }) {
        return {
          wording: 'Digit sum, remainder, missing digit',
          parts: [
            dsPart(n, { label: '(a)', marks: 1 }),
            remPart(n, { label: '(b)', marks: 2, prompt: 'Hence write the remainder when the number is divided by 9.' }),
            missingPart(mask, 9, { label: '(c)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-missing-both`, band: 'exam', kind: 'plain', wording: 'Find the missing digit for 3 and for 9',
      sample: (rng) => ({ m3: maskSample(rng, 3, 3, 4).mask, m9: maskSample(rng, 3, 9, 4).mask }),
      build({ m3, m9 }) {
        return {
          wording: 'Find the missing digit for 3 and for 9',
          parts: [
            missingPart(m3, 3, { label: '(a)', marks: 2 }),
            missingPart(m9, 9, { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-which-count`, band: 'exam', kind: 'plain', wording: 'Pick and count the numbers that divide by 9',
      sample: (rng) => ({ ...whichSample(rng, 1000, 9998), ...countSample(rng, 4) }),
      build({ order, nums }) {
        return {
          wording: 'Pick and count the numbers that divide by 9',
          parts: [
            whichPart({ order }, { label: '(a)', marks: 2 }),
            countPart(nums, { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-story`, band: 'exam', kind: 'word', wording: 'Digit sum, then the remainder',
      sample: remSample,
      build({ n }) {
        return {
          wording: 'Digit sum, then the remainder',
          context: 'trays',
          stem: `Imagine a shop in Nakuru packs ${fmt(n)} mandazi into trays of 9.`,
          parts: [
            dsPart(n, { label: '(a)', marks: 1, prompt: 'Write the sum of the digits of the number of mandazi.' }),
            remPart(n, { label: '(b)', marks: 2, prompt: 'Use your answer to (a) to write the remainder when the number of mandazi is divided by 9.' }),
          ],
        };
      },
    },
  ],
};

