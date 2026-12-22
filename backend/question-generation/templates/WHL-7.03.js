// WHL-7.03 Round whole numbers to the nearest hundred thousand.
// answer = the digit rule (look at the digit just right of the place); check = Math.round over the same power of ten.
import { rat } from '../lib/answers.js';

const N = 'WHL-7.03';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

const fmt = (n) => n.toLocaleString('en-US');
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function take(answer, cands, n = 3) {
  const out = [];
  for (const c of cands) {
    if (!c || same(c.value, answer)) continue;
    if (out.some((o) => same(o.value, c.value))) continue;
    out.push(c);
    if (out.length === n) break;
  }
  return out;
}
const d = (id, v) => (Number.isInteger(v) && v > 0 ? { value: rat(v), mistake: M(id) } : null);

const digit = (n, k) => { const s = String(n); return Number(s[s.length - 1 - k]); };
const pow = (p) => 10 ** p;

const roundRule = (n, p) => { const q = pow(p); return (Math.floor(n / q) + (digit(n, p - 1) >= 5 ? 1 : 0)) * q; };
const roundBy = (n, p) => { const q = pow(p); return Math.round(n / q) * q; };

const wrong = (n, p) => ({
  1: Math.floor(n / pow(p)) * pow(p),
  2: roundBy(n, p + 1),
  3: roundBy(n, p - 1),
  4: roundBy(n, p - 2),
});

// Number-filled why lines for the rounding, written from the same n the question used.
function roundWhy(n) {
  const h = digit(n, 5);
  const t = digit(n, 4);
  return {
    [S(1)]: `You underlined the hundred thousands digit: the ${h} in ${fmt(n)}.`,
    [S(2)]: `You looked at the digit just to its right: ${t}.`,
    [S(3)]: t >= 5 ? `The ${t} next to it is 5 or more, so the ${h} became ${h + 1}.` : `The ${t} next to it is under 5, so the ${h} stayed.`,
    [S(4)]: `You turned every digit after it into 0: ${fmt(roundRule(n, 5))}.`,
  };
}

function roundPart(n, prompt, extra = {}, order = [1, 2, 3, 4]) {
  const A = roundRule(n, 5);
  const cands = order.map((k) => d(k, wrong(n, 5)[k]));
  return { ...extra, prompt, round: { nearest: pow(5) }, exact: n, answer: rat(A), check: rat(roundBy(n, 5)), why: roundWhy(n), distractors: take(rat(A), cands) };
}

function sampleNumber(rng) {
  for (let i = 0; i < 3000; i++) {
    const len = rng.int(7, 8);
    const ds = [rng.int(1, 9)];
    for (let k = 1; k < len; k++) ds.push(rng.int(0, 9));
    const h = ds[len - 6];
    const t = ds[len - 5];
    if (h < 1 || h > 8 || t < 5) continue;
    return Number(ds.join(''));
  }
  return 6485372;
}

export default {
  nodeId: N,
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: { id: M(1), did: 'did not finish a step, or cut the number off without rounding up', step: S(3), reveals: ['WHL-7.03'], feedback: 'Have you done every step? When you round, check the next digit: five or more rounds up.' },
    [M(2)]: { id: M(2), did: 'used the wrong place or the wrong number', step: S(1), reveals: ['WHL-7.01'], feedback: 'Read the question again. Which place or number does it ask for?' },
    [M(3)]: { id: M(3), did: 'used the wrong place value', step: S(1), reveals: ['WHL-7.01'], feedback: 'Count the places from the right again. Check each zero.' },
    [M(4)]: { id: M(4), did: 'used a place that is too small, or added a wrong amount', step: S(1), reveals: ['WHL-7.01'], feedback: 'Check the place you need and count your zeros.' },
  },
  templates: [
    {
      id: `${N}/t-easy-round`, band: 'easy', kind: 'plain', wording: 'Round to the nearest hundred thousand',
      sample: (rng) => ({ n: sampleNumber(rng) }),
      build({ n }) {
        return { wording: 'Round to the nearest hundred thousand', parts: [roundPart(n, `Round ${fmt(n)} to the nearest hundred thousand.`)] };
      },
    },
    {
      id: `${N}/t-easy-round-off`, band: 'easy', kind: 'plain', wording: 'Round off to the nearest hundred thousand',
      sample: (rng) => ({ n: sampleNumber(rng) }),
      build({ n }) {
        return { wording: 'Round off to the nearest hundred thousand', parts: [roundPart(n, `Round off ${fmt(n)} to the nearest hundred thousand.`, {}, [2, 1, 3, 4])] };
      },
    },
    {
      id: `${N}/t-easy-correct-to`, band: 'easy', kind: 'plain', wording: 'Give the answer correct to the nearest hundred thousand',
      sample: (rng) => ({ n: sampleNumber(rng) }),
      build({ n }) {
        return { wording: 'Give the answer correct to the nearest hundred thousand', parts: [roundPart(n, `Give the answer correct to the nearest hundred thousand: ${fmt(n)}.`, {}, [3, 4, 1, 2])] };
      },
    },
    {
      id: `${N}/t-easy-stadium`, band: 'easy', kind: 'word', wording: 'Round the number of people',
      sample: (rng) => ({ n: sampleNumber(rng) }),
      build({ n }) {
        return { wording: 'Round the number of people', context: 'stadium', parts: [roundPart(n, `Imagine ${fmt(n)} people came to a football match. Round the number of people to the nearest hundred thousand.`, {}, [1, 3, 2, 4])] };
      },
    },
    {
      id: `${N}/t-std-approximate`, band: 'standard', kind: 'plain', wording: 'Approximate to the nearest hundred thousand',
      sample: (rng) => ({ n: sampleNumber(rng) }),
      build({ n }) {
        return { wording: 'Approximate to the nearest hundred thousand', parts: [roundPart(n, `Approximate ${fmt(n)} to the nearest hundred thousand.`, {}, [3, 1, 4, 2])] };
      },
    },
    {
      id: `${N}/t-std-town`, band: 'standard', kind: 'word', wording: 'Round the number of people',
      sample: (rng) => ({ n: sampleNumber(rng) }),
      build({ n }) {
        return { wording: 'Round the number of people', context: 'town', parts: [roundPart(n, `Imagine a town has ${fmt(n)} people. Round the number to the nearest hundred thousand.`, {}, [2, 4, 1, 3])] };
      },
    },
    {
      id: `${N}/t-std-crowd`, band: 'standard', kind: 'word', wording: 'Write the number correct to the nearest hundred thousand',
      sample: (rng) => ({ n: sampleNumber(rng) }),
      build({ n }) {
        return { wording: 'Write the number correct to the nearest hundred thousand', context: 'crowd', parts: [roundPart(n, `Imagine ${fmt(n)} people packed a ground. Write the number correct to the nearest hundred thousand.`, {}, [4, 2, 3, 1])] };
      },
    },
    {
      id: `${N}/t-std-plain-8`, band: 'standard', kind: 'plain', wording: 'Round to the nearest hundred thousand',
      sample: (rng) => ({ n: sampleNumber(rng) }),
      build({ n }) {
        return { wording: 'Round to the nearest hundred thousand', parts: [roundPart(n, `Round ${fmt(n)} to the nearest hundred thousand.`, {}, [2, 3, 1, 4])] };
      },
    },
    {
      id: `${N}/t-std-word-probe`, band: 'standard', kind: 'word', wording: 'Round the reading to the nearest hundred thousand',
      sample: (rng) => ({ n: sampleNumber(rng) }),
      build({ n }) {
        return { wording: 'Round the reading to the nearest hundred thousand', context: 'probe', parts: [roundPart(n, `Imagine a space probe's counter reads ${fmt(n)} km. Round the reading to the nearest hundred thousand.`, {}, [1, 4, 3, 2])] };
      },
    },
    {
      id: `${N}/t-exam-plus`, band: 'exam', kind: 'plain', wording: 'Round to the nearest hundred thousand',
      sample: (rng) => ({ n: sampleNumber(rng) }),
      build({ n }) {
        const r = roundRule(n, 5);
        const A = r + 1000000;
        return {
          wording: 'Round to the nearest hundred thousand',
          stem: `The number is ${fmt(n)}.`,
          parts: [
            roundPart(n, `Round the number to the nearest hundred thousand.`, { label: '(a)', marks: 1 }, [2, 1, 3, 4]),
            {
              label: '(b)', marks: 1,
              prompt: 'Hence write the number that is 1,000,000 more than your answer.',
              answer: rat(A), check: rat(roundBy(n, 5) + 1000000),
              why: {
                [S(1)]: `You added 1,000,000 to your rounded ${fmt(r)}: ${fmt(A)}.`,
                [S(3)]: `1,000,000 more than ${fmt(r)} is ${fmt(A)}.`,
              },
              distractors: take(rat(A), [d(1, r), d(3, r + 100000), d(2, r + 10000000)]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-county`, band: 'exam', kind: 'word', wording: 'Round the number of people',
      sample: (rng) => ({ n: sampleNumber(rng) }),
      build({ n }) {
        const r = roundRule(n, 5);
        const A = r - n;
        return {
          wording: 'Round the number of people', context: 'county',
          stem: `Imagine a county has ${fmt(n)} people.`,
          parts: [
            roundPart(n, 'Round the number of people to the nearest hundred thousand.', { label: '(a)', marks: 1 }, [3, 2, 1, 4]),
            {
              label: '(b)', marks: 2,
              prompt: 'Hence find how much the rounded number is above the real number.',
              answer: rat(A), check: rat(roundBy(n, 5) - n),
              why: {
                [S(1)]: `You compared your rounded ${fmt(r)} with the real ${fmt(n)}.`,
                [S(3)]: `${fmt(r)} take away ${fmt(n)} is ${fmt(A)}.`,
              },
              distractors: take(rat(A), [d(2, r), d(1, A + 10000), d(4, A + 100000)]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-stadium`, band: 'exam', kind: 'word', wording: 'Round the number of people',
      sample: (rng) => ({ n: sampleNumber(rng) }),
      build({ n }) {
        const r = roundRule(n, 5);
        const A = r / 50;
        return {
          wording: 'Round the number of people', context: 'match',
          stem: `Imagine ${fmt(n)} people came to a national match.`,
          parts: [
            roundPart(n, 'Round the number of people to the nearest hundred thousand.', { label: '(a)', marks: 1 }, [4, 3, 2, 1]),
            {
              label: '(b)', marks: 2,
              prompt: 'Hence estimate how many groups of 50 people there are.',
              answer: rat(A), check: rat(roundBy(n, 5) / 50),
              why: {
                [S(1)]: `You rounded the crowd first: ${fmt(n)} is about ${fmt(r)}.`,
                [S(3)]: `${fmt(r)} shared into 50s gives ${fmt(A)} groups.`,
              },
              distractors: take(rat(A), [d(1, r / 100), d(3, roundBy(n, 4) / 50), d(2, roundBy(n, 6) / 50)]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-million`, band: 'exam', kind: 'plain', wording: 'Round to the nearest hundred thousand',
      // a hundred thousands digit of 4 would make rounding (a) again differ from rounding the number itself
      sample: (rng) => {
        let n = sampleNumber(rng);
        while (digit(n, 5) === 4) n = sampleNumber(rng);
        return { n };
      },
      build({ n }) {
        const r = roundRule(n, 5);
        const A = roundBy(r, 6);
        return {
          wording: 'Round to the nearest hundred thousand',
          stem: `The number is ${fmt(n)}.`,
          parts: [
            roundPart(n, 'Round the number to the nearest hundred thousand.', { label: '(a)', marks: 1 }, [1, 3, 2, 4]),
            {
              label: '(b)', marks: 2,
              prompt: 'Hence round your answer to (a) to the nearest million.',
              answer: rat(A), check: rat(roundBy(roundBy(n, 5), 6)),
              why: {
                [S(1)]: `You underlined the millions digit of ${fmt(r)}: the ${digit(r, 6)}.`,
                [S(3)]: `You rounded ${fmt(r)} to the nearest million: ${fmt(A)}.`,
              },
              distractors: take(rat(A), [d(1, r), d(2, roundBy(n, 6)), d(2, roundBy(n, 7))]),
            },
          ],
        };
      },
    },

  ],
};
