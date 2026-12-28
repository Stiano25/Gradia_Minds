// POW-9.10 Powers of 10 and common logarithms: log(10^n) = n, and a number below 1 gives a negative log.
// answer = the log read off the index; check = the same answer found by counting the tens that divide into the number.
import { rat } from '../lib/answers.js';

const N = 'POW-9.10';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;
const span = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// Keep the wrong answers that are not the answer and not each other (at most n of them).
function take(answer, cands, n = 3) {
  const out = [];
  for (const c of cands) {
    if (!c.value || same(c.value, answer)) continue;
    if (out.some((o) => same(o.value, c.value))) continue;
    out.push(c);
    if (out.length === n) break;
  }
  return out;
}
const D = (value, mistake) => ({ value, mistake });
// 10^n written out, and 1/10^n written as a decimal (0.001 and so on).
const tenTxt = (n) => String(10 ** n);
const smallTxt = (n) => (10 ** -n).toFixed(n);
// How many times 10 divides into the number (an independent route to the log).
function countTens(value) {
  let t = value, k = 0;
  while (t >= 10 && Number.isInteger(t / 10)) { t /= 10; k += 1; }
  return k;
}

const node = {
  nodeId: N,
  steps: [S(1), S(2), S(3)],
  stepBoxes: [
    { id: S(1), text: 'Write the number as a power of 10 (a number below 1 gives a negative index)', stepDown: 'POW-9.08' },
    { id: S(2), text: 'The log is the index: log of 10^n is n (log asks "10 to what power gives this number?")', stepDown: `stay (${N})` },
    { id: S(3), text: 'If the question has several logs, find each log first, then add or subtract the answers', stepDown: 'INT-9.01' },
  ],
  // Mistake map (node level). Every wrong answer below is produced by code from the numbers.
  mistakes: {
    [M(1)]: { id: M(1), did: 'got the sign of a log wrong', step: S(1), reveals: ['POW-9.08'], feedback: 'Check the sign of each log. A number below one has a negative log. A number above one has a positive log.' },
    [M(2)]: { id: M(2), did: 'counted only the zeros after the decimal point', step: S(1), reveals: ['DEC-7.01'], feedback: 'Write the small number as one over a power of ten. Count the tens on the bottom.' },
    [M(3)]: { id: M(3), did: 'counted every digit instead of the number of tens', step: S(1), reveals: ['DEC-7.01'], feedback: 'Do not count the digits. Count how many times ten is multiplied, or divided, to make the number.' },
    [M(4)]: { id: M(4), did: 'wrote one over the index instead of the index', step: S(2), reveals: ['POW-9.08'], feedback: 'The log is the index itself. Do not write one over it.' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-log-power`, band: 'easy', kind: 'plain', wording: 'Find the log of a power of ten',
      sample: (rng) => ({ n: rng.pick(span(2, 12)) }),
      build({ n }) {
        const ans = rat(n);
        return {
          wording: 'Find the log of a power of ten',
          parts: [{
            prompt: `Find log ${tenTxt(n)}.`,
            answer: ans, check: rat(countTens(10 ** n)),
            why: {
              [S(1)]: `${tenTxt(n)} is ${n} tens multiplied together, so it is 10^${n}.`,
              [S(2)]: `The log asks "10 to what power gives this number?", and that power is the index: ${n}.`,
              [S(3)]: `Check: 10^${n} = ${tenTxt(n)}. ✓`,
            },
            distractors: take(ans, [
              D(rat(n + 1), M(3)),
              D(rat(1, n), M(4)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-log-small`, band: 'easy', kind: 'plain', wording: 'Evaluate a log below one',
      sample: (rng) => ({ n: rng.pick(span(1, 8)) }),
      build({ n }) {
        const ans = rat(-n);
        return {
          wording: 'Evaluate a log below one',
          parts: [{
            prompt: `Evaluate log ${smallTxt(n)}.`,
            answer: ans, check: rat(countTens(10 ** n) * -1),
            why: {
              [S(1)]: `${smallTxt(n)} is below 1, so it is 1/${tenTxt(n)} = 10^-${n}.`,
              [S(2)]: `The log is the index, so log ${smallTxt(n)} = −${n}.`,
              [S(3)]: `Check by raising back: 10^-${n} = ${smallTxt(n)}. ✓`,
            },
            distractors: take(ans, [
              D(rat(n), M(1)),
              D(rat(-(n - 1)), M(2)),
              D(rat(-(n + 1)), M(3)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-find-x`, band: 'easy', kind: 'plain', wording: 'Find x from a power of ten',
      sample: (rng) => ({ n: rng.pick(span(2, 12)) }),
      build({ n }) {
        const ans = rat(n);
        return {
          wording: 'Find x from a power of ten',
          parts: [{
            prompt: `Find x if 10^x = ${tenTxt(n)}.`,
            answer: ans, check: rat(countTens(10 ** n)),
            why: {
              [S(1)]: `Write ${tenTxt(n)} as a power of ten: it is 10^${n}.`,
              [S(2)]: `The powers match, so the indices match: x = ${n}.`,
              [S(3)]: `Check: 10^${n} = ${tenTxt(n)}. ✓`,
            },
            distractors: take(ans, [
              D(rat(n + 1), M(3)),
              D(rat(1, n), M(4)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-small-as-power`, band: 'easy', kind: 'plain', wording: 'Write a small number as a power of ten',
      sample: (rng) => ({ n: rng.pick(span(1, 8)) }),
      build({ n }) {
        const ans = rat(-n);
        return {
          wording: 'Write a small number as a power of ten',
          parts: [{
            prompt: `Write ${smallTxt(n)} in the form 10^k, and state the value of k.`,
            answer: ans, check: rat(-countTens(10 ** n)),
            why: {
              [S(1)]: `${smallTxt(n)} is below 1: it is 1/${tenTxt(n)}, so k is negative.`,
              [S(2)]: `1/${tenTxt(n)} = 10^-${n}, so k = −${n}.`,
              [S(3)]: `Check: 10^-${n} = ${smallTxt(n)}. ✓`,
            },
            distractors: take(ans, [
              D(rat(n), M(1)),
              D(rat(-(n - 1)), M(2)),
              D(rat(-(n + 1)), M(3)),
            ]),
          }],
        };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-mixed-signs`, band: 'standard', kind: 'plain', wording: 'Add a positive and a negative log',
      sample: (rng) => ({ a: rng.pick(span(3, 6)), b: rng.pick(span(1, 3)) }),
      build({ a, b }) {
        const ans = rat(a - b);
        return {
          wording: 'Add a positive and a negative log',
          parts: [{
            prompt: `Work out log ${tenTxt(a)} + log ${smallTxt(b)}.`,
            answer: ans, check: rat(countTens(10 ** a) + -countTens(10 ** b)),
            why: {
              [S(1)]: `log ${tenTxt(a)} = ${a} and log ${smallTxt(b)} = −${b}, because ${smallTxt(b)} is below 1.`,
              [S(2)]: `The logs are the indices: ${a} + (−${b}) = ${a - b}.`,
              [S(3)]: `${a} − ${b} = ${a - b}.`,
            },
            distractors: take(ans, [
              D(rat(a + b), M(1)),
              D(rat(a - b + 1), M(2)),
              D(rat(a - b - 1), M(3)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-two-small`, band: 'standard', kind: 'plain', wording: 'Add two logs below one',
      sample: (rng) => ({ b: rng.pick(span(1, 5)), c: rng.pick(span(1, 5)) }),
      build({ b, c }) {
        const ans = rat(-(b + c));
        return {
          wording: 'Add two logs below one',
          parts: [{
            prompt: `Work out log ${smallTxt(b)} + log ${smallTxt(c)}.`,
            answer: ans, check: rat(-countTens(10 ** b) + -countTens(10 ** c)),
            why: {
              [S(1)]: `Both numbers are below 1, so both logs are negative: log ${smallTxt(b)} = −${b} and log ${smallTxt(c)} = −${c}.`,
              [S(2)]: `Add the indices: (−${b}) + (−${c}) = −${b + c}.`,
              [S(3)]: `The answer is −${b + c}.`,
            },
            distractors: take(ans, [
              D(rat(b + c), M(1)),
              D(rat(-(b + c) + 2), M(2)),
              D(rat(-(b + c) - 2), M(3)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-minus-small`, band: 'standard', kind: 'plain', wording: 'Subtract a log below one',
      sample: (rng) => ({ a: rng.pick(span(2, 8)), b: rng.pick(span(1, 5)) }),
      build({ a, b }) {
        const ans = rat(a + b);
        return {
          wording: 'Subtract a log below one',
          parts: [{
            prompt: `Work out log ${tenTxt(a)} − log ${smallTxt(b)}.`,
            answer: ans, check: rat(countTens(10 ** a) - -countTens(10 ** b)),
            why: {
              [S(1)]: `log ${tenTxt(a)} = ${a} and log ${smallTxt(b)} = −${b}.`,
              [S(2)]: `Subtracting a negative adds: ${a} − (−${b}) = ${a + b}.`,
              [S(3)]: `The answer is ${a + b}.`,
            },
            distractors: take(ans, [
              D(rat(a - b), M(1)),
              D(rat(a + b - 1), M(2)),
              D(rat(a + b + 1), M(3)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-find-x-small`, band: 'standard', kind: 'plain', wording: 'Find x below one',
      sample: (rng) => ({ n: rng.pick(span(2, 8)) }),
      build({ n }) {
        const ans = rat(-n);
        return {
          wording: 'Find x below one',
          parts: [{
            prompt: `Find x if 10^x = ${smallTxt(n)}.`,
            answer: ans, check: rat(-countTens(10 ** n)),
            why: {
              [S(1)]: `${smallTxt(n)} = 1/${tenTxt(n)} = 10^-${n}, so the index is negative.`,
              [S(2)]: `The indices must match: x = −${n}.`,
              [S(3)]: `Check by raising back: 10^-${n} = ${smallTxt(n)}. ✓`,
            },
            distractors: take(ans, [
              D(rat(n), M(1)),
              D(rat(-(n - 1)), M(2)),
              D(rat(-1, n), M(4)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-chip-word`, band: 'standard', kind: 'word', wording: 'The width of a computer chip',
      sample: (rng) => ({ n: rng.pick(span(2, 8)) }),
      build({ n }) {
        const ans = rat(-n);
        return {
          wording: 'The width of a computer chip',
          context: 'chip-width',
          parts: [{
            prompt: `Imagine a computer chip is ${smallTxt(n)} m wide. Find the common logarithm of that width in metres.`,
            answer: ans, check: rat(-countTens(10 ** n)),
            why: {
              [S(1)]: `${smallTxt(n)} is below 1, so write it as a power of 10: ${smallTxt(n)} = 10^-${n}.`,
              [S(2)]: `The log is the index: log ${smallTxt(n)} = −${n}.`,
              [S(3)]: `Check: 10^-${n} = ${smallTxt(n)}. ✓`,
            },
            distractors: take(ans, [
              D(rat(n), M(1)),
              D(rat(-(n - 1)), M(2)),
              D(rat(-(n + 1)), M(3)),
            ]),
          }],
        };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-four-steps`, band: 'exam', kind: 'plain', wording: 'Logs above and below one',
      sample: (rng) => ({ n: rng.pick([3, 4]), a: rng.pick([2, 3]) }),
      build({ n, a }) {
        return {
          wording: 'Logs above and below one',
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: `Find log ${smallTxt(n)}.`,
              answer: rat(-n), check: rat(-countTens(10 ** n)),
              why: {
                [S(1)]: `${smallTxt(n)} is below 1: ${smallTxt(n)} = 1/${tenTxt(n)} = 10^-${n}.`,
                [S(2)]: `The log is the index: −${n}.`,
                [S(3)]: `Check: 10^-${n} = ${smallTxt(n)}. ✓`,
              },
              distractors: take(rat(-n), [
                D(rat(n), M(1)),
                D(rat(-(n - 1)), M(2)),
                D(rat(-(n + 1)), M(3)),
              ]),
            },
            {
              label: '(b)', marks: 1,
              prompt: `Find log ${tenTxt(a)}.`,
              answer: rat(a), check: rat(countTens(10 ** a)),
              why: {
                [S(1)]: `${tenTxt(a)} = 10^${a}.`,
                [S(2)]: `The log is the index: ${a}.`,
                [S(3)]: `Check: 10^${a} = ${tenTxt(a)}. ✓`,
              },
              distractors: take(rat(a), [
                D(rat(a + 1), M(3)),
                D(rat(1, a), M(4)),
              ]),
            },
            {
              label: '(c)', marks: 2,
              prompt: `Work out log ${tenTxt(a)} + log ${smallTxt(n)}.`,
              answer: rat(a - n), check: rat(countTens(10 ** a) + -countTens(10 ** n)),
              why: {
                [S(1)]: `log ${tenTxt(a)} = ${a} and log ${smallTxt(n)} = −${n}.`,
                [S(2)]: `Add the logs: ${a} + (−${n}) = ${a - n}.`,
                [S(3)]: `The answer is ${a - n}.`,
              },
              distractors: take(rat(a - n), [
                D(rat(a + n), M(1)),
                D(rat(a - n + 1), M(2)),
                D(rat(a - n - 1), M(3)),
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-two-directions`, band: 'exam', kind: 'plain', wording: 'Two directions with a small log',
      sample: (rng) => ({ a: rng.pick(span(2, 4)), b: rng.pick(span(1, 3)), c: rng.pick(span(2, 4)) }),
      build({ a, b, c }) {
        return {
          wording: 'Two directions with a small log',
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: `Work out log ${tenTxt(a)} − log ${smallTxt(b)}.`,
              answer: rat(a + b), check: rat(countTens(10 ** a) - -countTens(10 ** b)),
              why: {
                [S(1)]: `log ${tenTxt(a)} = ${a} and log ${smallTxt(b)} = −${b}.`,
                [S(2)]: `Subtracting a negative adds: ${a} + ${b} = ${a + b}.`,
                [S(3)]: `The answer is ${a + b}.`,
              },
              distractors: take(rat(a + b), [
                D(rat(a - b), M(1)),
                D(rat(a + b - 1), M(2)),
                D(rat(a + b + 1), M(3)),
              ]),
            },
            {
              label: '(b)', marks: 1,
              prompt: `Now work out log ${smallTxt(b)} − log ${tenTxt(a)}.`,
              answer: rat(-(a + b)), check: rat(-countTens(10 ** b) - countTens(10 ** a)),
              why: {
                [S(1)]: `The small log comes first: −${b} − ${a} = −${a + b}.`,
                [S(2)]: `Both parts are negative, so the answer is negative: −${a + b}.`,
                [S(3)]: `The answer is −${a + b}.`,
              },
              distractors: take(rat(-(a + b)), [
                D(rat(a + b), M(1)),
                D(rat(-(a + b) + 1), M(2)),
                D(rat(-(a + b) - 1), M(3)),
              ]),
            },
            {
              label: '(c)', marks: 2,
              prompt: `Find x if 10^x = ${smallTxt(c)}.`,
              answer: rat(-c), check: rat(-countTens(10 ** c)),
              why: {
                [S(1)]: `${smallTxt(c)} = 1/${tenTxt(c)} = 10^-${c}.`,
                [S(2)]: `The indices match, so x = −${c}.`,
                [S(3)]: `Check: 10^-${c} = ${smallTxt(c)}. ✓`,
              },
              distractors: take(rat(-c), [
                D(rat(c), M(1)),
                D(rat(-(c - 1)), M(2)),
                D(rat(-1, c), M(4)),
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-steady-chain`, band: 'exam', kind: 'plain', wording: 'Find each log, then combine',
      sample: (rng) => ({ a: rng.pick([3, 4, 5]), b: rng.pick([1, 2, 3]) }),
      build({ a, b }) {
        return {
          wording: 'Find each log, then combine',
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: `Find log ${tenTxt(a)}.`,
              answer: rat(a), check: rat(countTens(10 ** a)),
              why: {
                [S(1)]: `${tenTxt(a)} = 10^${a}.`,
                [S(2)]: `The log is the index: ${a}.`,
                [S(3)]: `Check: 10^${a} = ${tenTxt(a)}. ✓`,
              },
              distractors: take(rat(a), [
                D(rat(a + 1), M(3)),
                D(rat(1, a), M(4)),
              ]),
            },
            {
              label: '(b)', marks: 1,
              prompt: `Find log ${smallTxt(b)}.`,
              answer: rat(-b), check: rat(-countTens(10 ** b)),
              why: {
                [S(1)]: `${smallTxt(b)} is below 1: it is 10^-${b}.`,
                [S(2)]: `The log is the index: −${b}.`,
                [S(3)]: `Check: 10^-${b} = ${smallTxt(b)}. ✓`,
              },
              distractors: take(rat(-b), [
                D(rat(b), M(1)),
                D(rat(-(b - 1)), M(2)),
              ]),
            },
            {
              label: '(c)', marks: 2,
              prompt: `Hence work out log ${tenTxt(a)} + log ${smallTxt(b)}.`,
              answer: rat(a - b), check: rat(countTens(10 ** a) - countTens(10 ** b)),
              why: {
                [S(1)]: `Use the two logs you just found: ${a} and −${b}.`,
                [S(2)]: `${a} + (−${b}) = ${a - b}.`,
                [S(3)]: `The answer is ${a - b}.`,
              },
              distractors: take(rat(a - b), [
                D(rat(a + b), M(1)),
                D(rat(a - b + 1), M(2)),
                D(rat(a - b - 1), M(3)),
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-prize-word`, band: 'exam', kind: 'word', wording: 'A prize draw in powers of ten',
      sample: (rng) => ({ a: rng.pick([5, 6]) }),
      build({ a }) {
        return {
          wording: 'A prize draw in powers of ten',
          context: 'prize-draw',
          stem: `A prize draw is worth KSh ${tenTxt(a)}. A second prize is 1/100 of the first prize.`,
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: `Write the first prize in the form 10^k, and state the value of k.`,
              answer: rat(a), check: rat(countTens(10 ** a)),
              why: {
                [S(1)]: `KSh ${tenTxt(a)} is ${a} tens multiplied together: 10^${a}.`,
                [S(2)]: `The log is the index, so log ${tenTxt(a)} = ${a}.`,
                [S(3)]: `k = ${a}.`,
              },
              distractors: take(rat(a), [
                D(rat(a + 1), M(3)),
                D(rat(1, a), M(4)),
              ]),
            },
            {
              label: '(b)', marks: 1,
              prompt: 'Find log 0.01, the fraction of the first prize that the second prize is worth.',
              answer: rat(-2), check: rat(-countTens(100)),
              why: {
                [S(1)]: '0.01 is below 1: it is 1/100 = 10^-2.',
                [S(2)]: 'The log is the index: −2.',
                [S(3)]: 'Check: 10^-2 = 0.01. ✓',
              },
              distractors: take(rat(-2), [
                D(rat(2), M(1)),
                D(rat(-1), M(2)),
                D(rat(-3), M(3)),
              ]),
            },
            {
              label: '(c)', marks: 2,
              prompt: 'Use your two answers to work out log 0.01 + log 100.',
              answer: rat(0), check: rat(-countTens(100) + countTens(100)),
              why: {
                [S(1)]: 'log 0.01 = −2 and log 100 = 2.',
                [S(2)]: '−2 + 2 = 0, which is the log of 1.',
                [S(3)]: 'The answer is 0.',
              },
              distractors: take(rat(0), [
                D(rat(-4), M(1)),
                D(rat(-1), M(2)),
                D(rat(4), M(3)),
              ]),
            },
          ],
        };
      },
    },
  ],
};

export default node;
