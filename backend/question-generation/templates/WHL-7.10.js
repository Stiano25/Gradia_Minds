// WHL-7.10 Divisibility tests for 4 and 8.
// answer = cut the end off and test those digits; check = the whole number divided by 4 or 8.
import { rat } from '../lib/answers.js';
import { fmt, take, ints } from '../lib/whlkit.js';

const N = 'WHL-7.10';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

const dm = (k, v) => ({ value: rat(v), mistake: M(k) });
const dB = (k, v) => (Number.isInteger(v) && v > 0 ? dm(k, v) : null);
const place = (k) => (k === 4 ? 100 : 1000); // how much to cut off
const cutCount = (k) => (k === 4 ? 2 : 3); // how many digits to look at
const lastN = (n, k) => n % place(k);
const rand3 = (rng) => 100 + rng.int(0, 899);
const rand4 = (rng) => 1000 + rng.int(0, 8999);
const rand45 = (rng) => 1000 + rng.int(0, 89999);

// ---- the number made by the last two (for 4) or three (for 8) digits ----
function cutPart(n, k, extra = {}) {
  const A = Number(String(n).slice(-cutCount(k)));
  const wrong = k === 8
    ? [dB(6, n % 100), dB(5, n % 10)]
    : [dB(6, n % 1000), dB(5, n % 10)];
  return {
    prompt: extra.prompt || `Write the number made by the last ${k === 4 ? 'two' : 'three'} digits of ${fmt(n)}.`,
    answer: rat(A), check: rat(lastN(n, k)),
    why: {
      [S(1)]: `You cut off the end: the last ${k === 4 ? 'two' : 'three'} digits of ${fmt(n)} make ${fmt(A)}.`,
    },
    distractors: take(rat(A), wrong),
    ...extra,
  };
}

// ---- the remainder when the number is divided by 4 or 8, using the short cut ----
function remPart(n, k, extra = {}) {
  const A = lastN(n, k) % k;
  const other = k === 8 ? 4 : 8;
  return {
    prompt: extra.prompt || `Without dividing all of ${fmt(n)}, write the remainder when ${fmt(n)} is divided by ${k}.`,
    answer: rat(A), check: rat(n % k),
    why: {
      [S(1)]: `You cut off the end: ${fmt(lastN(n, k))}.`,
      [k === 4 ? S(2) : S(3)]: `${fmt(lastN(n, k))} = ${k} × ${Math.floor(lastN(n, k) / k)} + ${A}, so the remainder is ${A}.`,
    },
    distractors: take(rat(A), [dB(7, n % other), dB(6, lastN(n, other) % k), dB(5, n % 10)]),
    ...extra,
  };
}

// ---- find the missing digit so that the number divides by 4 or 8 ----
function digitPart(mask, k, extra = {}) {
  const fill = (d) => Number(mask.map((c) => (c === 'x' ? String(d) : c)).join(''));
  const shown = mask.map((c) => (c === 'x' ? '■' : c)).join('');
  const A = ints(0, 9).find((d) => fill(d) % k === 0);
  // check: only the last two (or three) digits need testing.
  const chk = ints(0, 9).find((d) => lastN(fill(d), k) % k === 0);
  const even = ints(0, 9).find((d) => d !== A && fill(d) % 2 === 0);
  const fourOnly = ints(0, 9).find((d) => fill(d) % 4 === 0 && fill(d) % 8 !== 0);
  // m1 ("passes 4, so stopped") only makes sense when the question is about 8.
  const wrong = [dm(3, 4), dm(4, 8), dB(2, even), k === 8 ? dB(1, fourOnly) : null];
  return {
    prompt: extra.prompt || `The number ${shown} is divisible by ${k}. Write the smallest digit ■ can be.`,
    answer: rat(A), check: rat(chk),
    why: {
      [S(1)]: `For ${k} you only need the last ${k === 4 ? 'two' : 'three'} digits of ${shown}.`,
      [k === 4 ? S(2) : S(3)]: `With ■ = ${A} the end of the number is ${fmt(lastN(fill(A), k))}, and ${fmt(lastN(fill(A), k))} divides by ${k}.`,
      [S(4)]: `The digit ${A} gives ${fmt(fill(A))} = ${k} × ${fill(A) / k}.`,
    },
    distractors: take(rat(A), wrong),
    ...extra,
  };
}

// ---- pick the number that divides by 4 or 8 ----
function whichPart(order, k, extra = {}) {
  const A = order.find((n) => n % k === 0);
  const wrong = order.filter((n) => n !== A).map((n) => {
    if (k === 8 && n % 4 === 0) return dm(1, n); // passes 4, not 8
    if (n % 10 === k) return dm(5, n); // only the last digit looked right
    if (n % 2 === 0) return dm(2, n); // only even
    return dm(5, n);
  });
  return {
    prompt: extra.prompt || `Which of these numbers is divisible by ${k}: ${order.join(', ')}?`,
    answer: rat(A), check: rat(order.find((n) => n % k === 0)),
    why: {
      [S(1)]: `You cut ${k === 4 ? 'two' : 'three'} digits off the end of each number and tested those.`,
      [k === 4 ? S(2) : S(3)]: `${fmt(lastN(A, k))} divides by ${k}, so ${fmt(A)} does too.`,
    },
    distractors: take(rat(A), wrong),
    ...extra,
  };
}
// One real multiple, one that only passes 4 (or is only even), one that only ends well.
const whichSample = (rng, k, lo, hi) => {
  const A = Math.ceil((lo + rng.int(0, hi - lo)) / k) * k;
  const near = k === 8 ? A + 4 : A + 2;
  let tail = A + 1;
  while (!(tail % 10 === k && tail % k !== 0)) tail++;
  return rng.shuffle([A, near, tail]);
};

const maskSample = (rng, k, len) => {
  for (;;) {
    const n = len === 3 ? rand3(rng) : rand4(rng);
    const s = String(n).split('');
    s[rng.int(1, len - 1)] = 'x';
    const mask = s;
    const fill = (d) => Number(mask.map((c) => (c === 'x' ? String(d) : c)).join(''));
    const A = ints(0, 9).find((d) => fill(d) % k === 0);
    if (A !== undefined && A >= 1) return { mask };
  }
};


// four-digit number where the three distractors for "cut the end" all differ
const cut4Sample = (rng) => {
  for (;;) {
    const n = rand4(rng);
    const a = n % 100;
    const b = n % 1000;
    if (a !== b && a !== n % 10 && b !== n % 10) return { n };
  }
};
const cut8Sample = (rng) => {
  for (;;) {
    const n = rand45(rng);
    const a = n % 1000;
    if (a !== n % 100 && a !== n % 10) return { n };
  }
};
// a longer number whose remainder work has three different wrong answers
const rem8Sample = (rng) => {
  for (;;) {
    const n = rand45(rng);
    const A = n % 8;
    if (n % 4 !== A && n % 10 !== A && (n % 100) % 8 !== A && n % 10 > 0) return { n };
  }
};

export default {
  nodeId: N,
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: { id: M(1), did: 'saw that the end passed the test for four and stopped there', step: S(3), reveals: [N], feedback: 'Passing the test for four is not enough for eight. Test the last three digits.' },
    [M(2)]: { id: M(2), did: 'only checked that the number was even, using the test for 2', step: S(2), reveals: [N, 'WHL-7.08'], feedback: 'An even number is not enough. Test the end of the number with the times table in the question.' },
    [M(3)]: { id: M(3), did: 'put in the digit four from the name of a test', step: S(3), reveals: [N], feedback: 'Do not take the digit from the name of a test. Try digits from zero up and keep the first one that works.' },
    [M(4)]: { id: M(4), did: 'put in the digit eight from the name of a test', step: S(3), reveals: [N], feedback: 'Do not take the digit from the name of a test. Try digits from zero up and keep the first one that works.' },
    [M(5)]: { id: M(5), did: 'looked only at the last digit', step: S(1), reveals: [N, 'WHL-7.08'], feedback: 'One digit is not enough. For four, look at the last two digits. For eight, look at the last three.' },
    [M(6)]: { id: M(6), did: 'cut off the wrong number of digits', step: S(1), reveals: [N], feedback: 'Use two digits for the test for four. Use three digits for the test for eight.' },
    [M(7)]: { id: M(7), did: 'used the test for four instead of eight, or eight instead of four', step: S(4), reveals: [N], feedback: 'Check which times table the question asks about before you cut any digits off.' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-cut4`, band: 'easy', kind: 'plain', wording: 'Cut the last two digits off',
      sample: cut4Sample,
      build({ n }) {
        return { wording: 'Cut the last two digits off', parts: [cutPart(n, 4)] };
      },
    },
    {
      id: `${N}/t-easy-which4`, band: 'easy', kind: 'plain', wording: 'Pick the number divisible by 4',
      sample: (rng) => ({ order: whichSample(rng, 4, 100, 998) }),
      build({ order }) {
        return { wording: 'Pick the number divisible by 4', parts: [whichPart(order, 4)] };
      },
    },
    {
      id: `${N}/t-easy-digit4`, band: 'easy', kind: 'plain', wording: 'Find the missing digit for 4',
      sample: (rng) => maskSample(rng, 4, 3),
      build({ mask }) {
        return { wording: 'Find the missing digit for 4', parts: [digitPart(mask, 4)] };
      },
    },
    {
      id: `${N}/t-easy-rem4`, band: 'easy', kind: 'plain', wording: 'Remainder when divided by 4',
      sample: (rng) => {
        for (;;) {
          const n = rand4(rng);
          if (n % 4 > 0) return { n };
        }
      },
      build({ n }) {
        return { wording: 'Remainder when divided by 4', parts: [remPart(n, 4)] };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-cut8`, band: 'standard', kind: 'plain', wording: 'Cut the last three digits off',
      sample: cut8Sample,
      build({ n }) {
        return { wording: 'Cut the last three digits off', parts: [cutPart(n, 8)] };
      },
    },
    {
      id: `${N}/t-std-which8`, band: 'standard', kind: 'plain', wording: 'Pick the number divisible by 8',
      sample: (rng) => ({ order: whichSample(rng, 8, 1000, 8998) }),
      build({ order }) {
        return { wording: 'Pick the number divisible by 8', parts: [whichPart(order, 8)] };
      },
    },
    {
      id: `${N}/t-std-digit8`, band: 'standard', kind: 'plain', wording: 'Find the missing digit for 8',
      sample: (rng) => maskSample(rng, 8, 4),
      build({ mask }) {
        return { wording: 'Find the missing digit for 8', parts: [digitPart(mask, 8)] };
      },
    },
    {
      id: `${N}/t-std-rem8`, band: 'standard', kind: 'plain', wording: 'Remainder when divided by 8',
      sample: rem8Sample,
      build({ n }) {
        return { wording: 'Remainder when divided by 8', parts: [remPart(n, 8)] };
      },
    },
    {
      id: `${N}/t-std-rem8-word`, band: 'standard', kind: 'word', wording: 'Pack the buns in boxes of 8',
      sample: rem8Sample,
      build({ n }) {
        return {
          wording: 'Pack the buns in boxes of 8',
          context: 'boxes',
          stem: `Imagine a bakery in Thika has ${fmt(n)} buns and packs them in full boxes of 8.`,
          parts: [remPart(n, 8, { prompt: 'How many buns will be left over? Write the remainder when the number of buns is divided by 8.' })],
        };
      },
    },

    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-cut-rem`, band: 'exam', kind: 'plain', wording: 'Cut the end off, then find remainders',
      sample: cut8Sample,
      build({ n }) {
        return {
          wording: 'Cut the end off, then find remainders',
          parts: [
            cutPart(n, 8, { label: '(a)', marks: 1 }),
            remPart(n, 8, { label: '(b)', marks: 2, prompt: 'Hence write the remainder when the number is divided by 8.' }),
            remPart(n, 4, { label: '(c)', marks: 2, prompt: 'Write the remainder when the number is divided by 4.' }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-digit-both`, band: 'exam', kind: 'plain', wording: 'Missing digit for 4 and for 8',
      sample: (rng) => ({ m4: maskSample(rng, 4, 4).mask, m8: maskSample(rng, 8, 4).mask }),
      build({ m4, m8 }) {
        return {
          wording: 'Missing digit for 4 and for 8',
          parts: [
            digitPart(m4, 4, { label: '(a)', marks: 2 }),
            digitPart(m8, 8, { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-which-rem`, band: 'exam', kind: 'plain', wording: 'Pick the multiple of 8, then the remainder',
      sample: (rng) => ({ order: whichSample(rng, 8, 1000, 8998), n: rand4(rng) }),
      build({ order, n }) {
        return {
          wording: 'Pick the multiple of 8, then the remainder',
          parts: [
            whichPart(order, 8, { label: '(a)', marks: 2 }),
            remPart(n, 8, { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-story`, band: 'exam', kind: 'word', wording: 'Cut the last three digits, then the remainder',
      sample: cut8Sample,
      build({ n }) {
        return {
          wording: 'Cut the last three digits, then the remainder',
          context: 'crates',
          stem: `Imagine a depot in Eldoret stores ${fmt(n)} crates and ships them in full loads of 8.`,
          parts: [
            cutPart(n, 8, { label: '(a)', marks: 1, prompt: 'Write the number made by the last three digits of the number of crates.' }),
            remPart(n, 8, { label: '(b)', marks: 2, prompt: 'Use your answer to (a) to write the remainder when the number of crates is divided by 8.' }),
          ],
        };
      },
    },
  ],
};

