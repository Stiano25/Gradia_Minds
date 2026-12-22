// POW-9.07 Zero index: any number or letter (not 0) to the power 0 is 1. Hand-written template module.
// answer = the straight calculation; check = the same value found by dividing the power by itself.
import { rat } from '../lib/answers.js';

const N = 'POW-9.07';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;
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
// base multiplied out copy by copy (an independent route to a power).
function power(base, e) { let t = 1; for (let i = 0; i < e; i++) t *= base; return t; }

const node = {
  nodeId: N,
  steps: [S(1), S(2), S(3)],
  stepBoxes: [
    { id: S(1), text: 'Find what the 0 belongs to: only the one thing directly before it (a bracket counts as one thing)', stepDown: `stay (${N})` },
    { id: S(2), text: 'Replace that part by 1 (a number or letter to the power 0 is 1)', stepDown: 'POW-9.05' },
    { id: S(3), text: 'Finish the rest of the sum with the 1 in place (multiply, add)', stepDown: 'ROOT-multiplication-facts' },
  ],
  // Mistake map (node level). Every wrong answer below is produced by code from the numbers.
  mistakes: {
    [M(1)]: { id: M(1), did: 'took something to the power zero as zero', step: S(2), reveals: ['POW-9.05'], feedback: 'Power zero does not give zero. Divide a power by itself. What do you get?' },
    [M(2)]: { id: M(2), did: 'ignored the zero index and kept the base', step: S(2), reveals: ['POW-9.05'], feedback: 'Check what power zero gives. It is one, not the number itself.' },
    [M(3)]: { id: M(3), did: 'let the power zero cover more than it should', step: S(1), reveals: [N], feedback: 'Power zero only touches the one thing directly before it. Is there a bracket?' },
    [M(4)]: { id: M(4), did: 'left out one part of the sum', step: S(3), reveals: [N], feedback: 'There is more than one part to add. Find each part, then add them all.' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-plain-zero`, band: 'easy', kind: 'plain', wording: 'Write down the value',
      sample: (rng) => ({ base: rng.pick([2, 3, 4, 5, 7, 9, 12]) }),
      build({ base }) {
        const ans = rat(1);
        return {
          wording: 'Write down the value',
          parts: [{
            prompt: `Write down the value of ${base}^0.`,
            answer: ans, check: rat(power(base, 3) / power(base, 3)),
            why: {
              [S(1)]: `The 0 index belongs to the ${base} only.`,
              [S(2)]: `Divide the power by itself: ${base}^3 ÷ ${base}^3 = 1, and the law gives ${base}^0, so ${base}^0 = 1.`,
              [S(3)]: `The value is 1, not 0 and not ${base}.`,
            },
            distractors: take(ans, [
              D(rat(0), M(1)),
              D(rat(base), M(2)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-two-zeros`, band: 'easy', kind: 'plain', wording: 'Work out a sum of zero powers',
      sample: (rng) => ({ a: rng.pick([2, 3, 4, 5, 6]), b: rng.pick([3, 7, 8, 9, 10]) }),
      build({ a, b }) {
        const ans = rat(2);
        return {
          wording: 'Work out a sum of zero powers',
          parts: [{
            prompt: `Work out ${a}^0 + ${b}^0.`,
            answer: ans, check: rat(power(a, 2) / power(a, 2) + power(b, 2) / power(b, 2)),
            why: {
              [S(1)]: 'Each 0 belongs to the number directly before it, so both parts become 1.',
              [S(2)]: `${a}^0 = 1 and ${b}^0 = 1.`,
              [S(3)]: `1 + 1 = 2.`,
            },
            distractors: take(ans, [
              D(rat(0), M(1)),
              D(rat(a + b), M(2)),
              D(rat(1), M(4)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-times-zero-power`, band: 'easy', kind: 'plain', wording: 'Work out a product with a zero power',
      sample: (rng) => ({ c: rng.pick([3, 4, 5, 6]), base: rng.pick([2, 7, 8, 9]) }),
      build({ c, base }) {
        const ans = rat(c);
        return {
          wording: 'Work out a product with a zero power',
          parts: [{
            prompt: `Work out ${c} × ${base}^0.`,
            answer: ans, check: rat(power(base, 2) / power(base, 2) * c),
            why: {
              [S(1)]: `The 0 belongs only to the ${base}, so the ${c} stays as it is.`,
              [S(2)]: `${base}^0 = 1.`,
              [S(3)]: `${c} × 1 = ${c}.`,
            },
            distractors: take(ans, [
              D(rat(0), M(1)),
              D(rat(c * base), M(2)),
              D(rat(1), M(3)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-bracket-zero`, band: 'easy', kind: 'plain', wording: 'Work out a bracket to the power 0',
      sample: (rng) => ({ c: rng.pick([2, 3, 4, 5]), base: rng.pick([3, 6, 7, 8]) }),
      build({ c, base }) {
        const ans = rat(1);
        return {
          wording: 'Work out a bracket to the power 0',
          parts: [{
            prompt: `Work out (${c} × ${base})^0.`,
            answer: ans, check: rat(power(c * base, 2) / power(c * base, 2)),
            why: {
              [S(1)]: 'The bracket is one thing, and the 0 belongs to the whole bracket.',
              [S(2)]: `Anything (not 0) to the power 0 is 1, so (${c} × ${base})^0 = 1.`,
              [S(3)]: 'The answer is 1, not the value inside the bracket.',
            },
            distractors: take(ans, [
              D(rat(0), M(1)),
              D(rat(c * base), M(2)),
            ]),
          }],
        };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-mixed-sum`, band: 'standard', kind: 'plain', wording: 'Work out a mixed sum',
      sample: (rng) => ({ a: rng.pick([2, 3, 4, 5]), b: rng.pick([2, 3, 6, 7]), c: rng.pick([4, 5, 8, 9]) }),
      build({ a, b, c }) {
        const ans = rat(a + 1);
        return {
          wording: 'Work out a mixed sum',
          parts: [{
            prompt: `Work out ${a} × ${b}^0 + ${c}^0.`,
            answer: ans, check: rat(a * (power(b, 2) / power(b, 2)) + power(c, 2) / power(c, 2)),
            why: {
              [S(1)]: `The first 0 touches only the ${b}. The second 0 has no bracket round the ${c}, so it touches only the ${c}.`,
              [S(2)]: `${b}^0 = 1 and ${c}^0 = 1.`,
              [S(3)]: `${a} × 1 + 1 = ${a + 1}.`,
            },
            distractors: take(ans, [
              D(rat(0), M(1)),
              D(rat(a * b + c), M(2)),
              D(rat(2), M(3)),
              D(rat(a), M(4)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-bracket-decides`, band: 'standard', kind: 'plain', wording: 'Simplify with and without a bracket',
      sample: (rng) => ({ c: rng.pick([2, 3, 4, 5]), v: rng.pick(['x', 'y', 'a']) }),
      build({ c, v }) {
        const ans = rat(c + 1);
        return {
          wording: 'Simplify with and without a bracket',
          parts: [{
            prompt: `Simplify ${c}${v}^0 + (${c}${v})^0.`,
            answer: ans, check: rat(c * 1 + 1),
            why: {
              [S(1)]: `In ${c}${v}^0 the 0 touches only the ${v}. In (${c}${v})^0 the bracket is one thing.`,
              [S(2)]: `${c}${v}^0 = ${c} × 1 = ${c}, and (${c}${v})^0 = 1.`,
              [S(3)]: `${c} + 1 = ${c + 1}.`,
            },
            distractors: take(ans, [
              D(rat(0), M(1)),
              D(rat(2), M(3)),
              D(rat(c), M(4)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-dividing-equal`, band: 'standard', kind: 'plain', wording: 'Work out equal powers divided',
      sample: (rng) => ({ b: rng.pick([2, 3, 5]), n: rng.pick([2, 3, 4]) }),
      build({ b, n }) {
        const ans = rat(1);
        return {
          wording: 'Work out equal powers divided',
          parts: [{
            prompt: `Work out ${b}^${n} ÷ ${b}^${n}.`,
            answer: ans, check: rat(power(b, n) / power(b, n)),
            why: {
              [S(1)]: `The bases are the same, and the two indices are the same.`,
              [S(2)]: `Subtract the indices: ${n} − ${n} = 0, so the answer is ${b}^0.`,
              [S(3)]: `A number divided by itself is 1, so ${b}^0 = 1.`,
            },
            distractors: take(ans, [
              D(rat(0), M(1)),
              D(rat(power(b, n)), M(2)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-three-zeros`, band: 'standard', kind: 'plain', wording: 'Add three zero powers',
      sample: (rng) => ({ a: rng.pick([2, 5, 6]), b: rng.pick([3, 7, 8]), c: rng.pick([4, 9, 10]) }),
      build({ a, b, c }) {
        const ans = rat(3);
        return {
          wording: 'Add three zero powers',
          parts: [{
            prompt: `Work out ${a}^0 + ${b}^0 + ${c}^0.`,
            answer: ans, check: rat(power(a, 2) / power(a, 2) + power(b, 2) / power(b, 2) + power(c, 2) / power(c, 2)),
            why: {
              [S(1)]: 'Each 0 belongs to the number just before it, so all three parts become 1.',
              [S(2)]: `${a}^0 = 1, ${b}^0 = 1 and ${c}^0 = 1.`,
              [S(3)]: '1 + 1 + 1 = 3.',
            },
            distractors: take(ans, [
              D(rat(0), M(1)),
              D(rat(a + b + c), M(2)),
              D(rat(1), M(4)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-pattern-word`, band: 'standard', kind: 'word', wording: 'Read a shrinking pattern',
      sample: (rng) => ({ b: rng.pick([2, 3, 5]) }),
      build({ b }) {
        const ans = rat(1);
        const row = [4, 3, 2, 1].map((e) => `${b}^${e} = ${power(b, e)}`).join(', ');
        return {
          wording: 'Read a shrinking pattern',
          context: 'shrinking-pattern',
          parts: [{
            prompt: `A pattern runs ${row}, and each step divides by ${b}. Write the value shown when the index reaches 0, that is ${b}^0.`,
            answer: ans, check: rat(power(b, 4) / power(b, 4)),
            why: {
              [S(1)]: `Each step divides by ${b}, so the row keeps shrinking but never reaches 0.`,
              [S(2)]: `${b}^1 = ${b} and the next step divides by ${b}: ${b} ÷ ${b} = 1, so ${b}^0 = 1.`,
              [S(3)]: 'The value is 1, not 0.',
            },
            distractors: take(ans, [
              D(rat(0), M(1)),
              D(rat(b), M(2)),
            ]),
          }],
        };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-divide-then-zero`, band: 'exam', kind: 'plain', wording: 'Divide equal powers, then use the zero index',
      sample: (rng) => ({ b: rng.pick([2, 3, 5]), c: rng.pick([3, 4, 6]), n: rng.pick([2, 3, 4]) }),
      build({ b, c, n }) {
        const one = rat(1);
        return {
          wording: 'Divide equal powers, then use the zero index',
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: `Work out ${b}^${n} ÷ ${b}^${n}.`,
              answer: one, check: rat(power(b, n) / power(b, n)),
              why: {
                [S(1)]: 'The bases are the same and so are the indices.',
                [S(2)]: `Subtract the indices: ${n} − ${n} = 0, so the answer is ${b}^0.`,
                [S(3)]: `A number divided by itself is 1, so ${b}^${n} ÷ ${b}^${n} = 1.`,
              },
              distractors: take(one, [
                D(rat(0), M(1)),
                D(rat(power(b, n)), M(2)),
              ]),
            },
            {
              label: '(b)', marks: 1,
              prompt: `Hence state the value of ${b}^0.`,
              answer: one, check: rat(power(b, 2) / power(b, 2)),
              why: {
                [S(1)]: 'The law gave the same sum the index 0.',
                [S(2)]: `${b}^${n} ÷ ${b}^${n} = ${b}^0 and the plain division gave 1.`,
                [S(3)]: `So ${b}^0 = 1.`,
              },
              distractors: take(one, [
                D(rat(0), M(1)),
                D(rat(b), M(2)),
              ]),
            },
            {
              label: '(c)', marks: 2,
              prompt: `Work out ${c} × ${b}^0 + (${c} × ${b})^0.`,
              answer: rat(c + 1), check: rat(c * (power(b, 2) / power(b, 2)) + power(c * b, 2) / power(c * b, 2)),
              why: {
                [S(1)]: `In ${c} × ${b}^0 the 0 touches only the ${b}. In (${c} × ${b})^0 it touches the whole bracket.`,
                [S(2)]: `${b}^0 = 1 and (${c} × ${b})^0 = 1.`,
                [S(3)]: `${c} × 1 + 1 = ${c + 1}.`,
              },
              distractors: take(rat(c + 1), [
                D(rat(2), M(3)),
                D(rat(0), M(1)),
                D(rat(c), M(4)),
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-letter-bracket`, band: 'exam', kind: 'plain', wording: 'A letter to the power 0',
      sample: (rng) => ({ c: rng.pick([2, 3, 4, 5]), v: rng.pick(['x', 'y', 'a']) }),
      build({ c, v }) {
        return {
          wording: 'A letter to the power 0',
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: `Simplify ${c}${v}^0.`,
              answer: rat(c), check: rat(c * 1),
              why: {
                [S(1)]: `The 0 belongs only to the ${v}, so the ${c} is not touched.`,
                [S(2)]: `${v}^0 = 1.`,
                [S(3)]: `${c} × 1 = ${c}.`,
              },
              distractors: take(rat(c), [
                D(rat(0), M(1)),
                D(rat(1), M(3)),
              ]),
            },
            {
              label: '(b)', marks: 2,
              prompt: `Simplify ${c}${v}^0 + (${c}${v})^0.`,
              answer: rat(c + 1), check: rat(c + 1),
              why: {
                [S(1)]: `In the first term the 0 reaches only the ${v}. In the second term the bracket is one thing.`,
                [S(2)]: `${c}${v}^0 = ${c} and (${c}${v})^0 = 1.`,
                [S(3)]: `${c} + 1 = ${c + 1}.`,
              },
              distractors: take(rat(c + 1), [
                D(rat(2), M(3)),
                D(rat(0), M(1)),
                D(rat(c), M(4)),
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-three-parts`, band: 'exam', kind: 'plain', wording: 'Three zero-index jobs',
      sample: (rng) => ({ a: rng.pick([2, 4, 6]), b: rng.pick([3, 5, 7]), c: rng.pick([4, 8, 9]) }),
      build({ a, b, c }) {
        return {
          wording: 'Three zero-index jobs',
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: `Work out ${a}^0 + ${b}^0 + ${c}^0.`,
              answer: rat(3), check: rat(a / a + b / b + c / c),
              why: {
                [S(1)]: 'Each 0 belongs to the number just before it.',
                [S(2)]: `${a}^0 = 1, ${b}^0 = 1 and ${c}^0 = 1.`,
                [S(3)]: '1 + 1 + 1 = 3.',
              },
              distractors: take(rat(3), [
                D(rat(0), M(1)),
                D(rat(a + b + c), M(2)),
                D(rat(1), M(4)),
              ]),
            },
            {
              label: '(b)', marks: 2,
              prompt: `Work out ${b}^0 × ${c}^0 + ${a}.`,
              answer: rat(1 + a), check: rat(b / b * (c / c) + a),
              why: {
                [S(1)]: `Both zero powers are 1, and the ${a} is added at the end.`,
                [S(2)]: `${b}^0 × ${c}^0 = 1 × 1 = 1.`,
                [S(3)]: `1 + ${a} = ${1 + a}.`,
              },
              distractors: take(rat(1 + a), [
                D(rat(a), M(1)),
                D(rat(b + c + a), M(2)),
                D(rat(1), M(4)),
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-pattern-word`, band: 'exam', kind: 'word', wording: 'The shrinking row of powers',
      sample: (rng) => ({ b: rng.pick([2, 3, 5]) }),
      build({ b }) {
        const one = rat(1);
        return {
          wording: 'The shrinking row of powers',
          context: 'shrinking-row',
          stem: `The row ${b}^3 = ${power(b, 3)}, ${b}^2 = ${power(b, 2)}, ${b}^1 = ${b}, where every step divides by ${b}.`,
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: `Write the value of the next step in the row, ${b}^0.`,
              answer: one, check: rat(power(b, 3) / power(b, 3)),
              why: {
                [S(1)]: `Each step divides by ${b}, so the row keeps shrinking but never reaches 0.`,
                [S(2)]: `${b}^1 = ${b}, and ${b} ÷ ${b} = 1.`,
                [S(3)]: `So ${b}^0 = 1.`,
              },
              distractors: take(one, [
                D(rat(0), M(1)),
                D(rat(b), M(2)),
              ]),
            },
            {
              label: '(b)', marks: 1,
              prompt: `Work out ${b}^0 + ${b}^1.`,
              answer: rat(1 + b), check: rat(power(b, 2) / power(b, 2) + b),
              why: {
                [S(1)]: `The 0 belongs only to the ${b}, so the second part stays as it is.`,
                [S(2)]: `${b}^0 = 1 and ${b}^1 = ${b}.`,
                [S(3)]: `1 + ${b} = ${1 + b}.`,
              },
              distractors: take(rat(1 + b), [
                D(rat(b), M(1)),
                D(rat(2 * b), M(2)),
              ]),
            },
          ],
        };
      },
    },
  ],
};

export default node;
