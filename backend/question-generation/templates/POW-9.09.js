// POW-9.09 Fractional indices: a^(1/2) is a square root, a^(m/n) is the nth root raised to m. Hand-written module.
// answer = root then power; check = the same value found by working the other way round and testing it.
import { rat } from '../lib/answers.js';

const N = 'POW-9.09';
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
// Integer square root and cube root by search (an independent route to the root).
function isqrt(n) { for (let k = 1; k <= n; k++) if (k * k === n) return k; return null; }
function icbrt(n) { for (let k = 1; k <= n; k++) if (k * k * k === n) return k; return null; }
// The value of base^e built by multiplying copies (an independent route to the power).
function power(base, e) { let t = 1; for (let i = 0; i < e; i++) t *= base; return t; }
const SQUARES = [9, 16, 25, 36, 49, 64, 81, 100, 121, 144, 169, 196, 225];
const CUBES = [8, 27, 64, 125, 216, 343, 1000];

const node = {
  nodeId: N,
  steps: [S(1), S(2), S(3)],
  stepBoxes: [
    { id: S(1), text: 'Read the index m/n: the bottom n is the root (2 is a square root, 3 is a cube root), the top m is the power', stepDown: `stay (${N})` },
    { id: S(2), text: 'Take the root first', stepDown: 'POW-9.02' },
    { id: S(3), text: 'Then raise the answer to the top power m (m = 1 needs nothing more)', stepDown: 'POW-9.03' },
  ],
  // Mistake map (node level). Every wrong answer below is produced by code from the numbers.
  mistakes: {
    [M(1)]: { id: M(1), did: 'took the root and forgot the top power', step: S(3), reveals: [N], feedback: 'The index has two jobs. You did the bottom job. What about the top number?' },
    [M(2)]: { id: M(2), did: 'raised the number to the top power and forgot the root', step: S(2), reveals: ['POW-9.02'], feedback: 'That is a huge number. The bottom of the index says to take a root first.' },
    [M(3)]: { id: M(3), did: 'swapped top and bottom: square root first, then cubed', step: S(1), reveals: [N], feedback: 'The bottom is the root. A 3 on the bottom means cube root, not cube.' },
    [M(4)]: { id: M(4), did: 'read the fraction index as "two thirds of" the number', step: S(1), reveals: ['POW-9.06'], feedback: 'An index is not a number to multiply by. Multiply your answer by itself: do you get the number back?' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-square-root`, band: 'easy', kind: 'plain', wording: 'Work out a half power',
      sample: (rng) => ({ n: rng.pick(SQUARES) }),
      build({ n }) {
        const r = Math.round(Math.sqrt(n));
        const ans = rat(r);
        return {
          wording: 'Work out a half power',
          parts: [{
            prompt: `Work out ${n}^(1/2).`,
            answer: ans, check: rat(isqrt(n)),
            why: {
              [S(1)]: 'The bottom 2 of the index says square root, and the top 1 says no extra power.',
              [S(2)]: `√${n} = ${r}, because ${r} × ${r} = ${n}.`,
              [S(3)]: 'The top number is 1, so there is nothing more to do.',
            },
            distractors: take(ans, [
              D(rat(n, 2), M(4)),
              D(rat(n * n), M(2)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-cube-root`, band: 'easy', kind: 'plain', wording: 'Work out a third power',
      sample: (rng) => ({ n: rng.pick(CUBES.filter((x) => x <= 343)) }),
      build({ n }) {
        const r = Math.round(Math.cbrt(n));
        const ans = rat(r);
        return {
          wording: 'Work out a third power',
          parts: [{
            prompt: `Work out ${n}^(1/3).`,
            answer: ans, check: rat(icbrt(n)),
            why: {
              [S(1)]: 'The bottom 3 of the index says cube root.',
              [S(2)]: `∛${n} = ${r}, because ${r} × ${r} × ${r} = ${n}.`,
              [S(3)]: 'The top number is 1, so there is nothing more to do.',
            },
            distractors: take(ans, [
              D(rat(n, 3), M(4)),
              D(rat(n * n), M(2)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-two-roots`, band: 'easy', kind: 'plain', wording: 'Add two roots',
      sample: (rng) => ({ a: rng.pick([4, 9, 16, 25, 36]), b: rng.pick([49, 64, 81, 100]) }),
      build({ a, b }) {
        const ra = Math.round(Math.sqrt(a)), rb = Math.round(Math.sqrt(b));
        const ans = rat(ra + rb);
        return {
          wording: 'Add two roots',
          parts: [{
            prompt: `Work out ${a}^(1/2) + ${b}^(1/2).`,
            answer: ans, check: rat(isqrt(a) + isqrt(b)),
            why: {
              [S(1)]: 'Each index is 1/2, so each power is a square root.',
              [S(2)]: `${a}^(1/2) = ${ra} and ${b}^(1/2) = ${rb}.`,
              [S(3)]: `${ra} + ${rb} = ${ra + rb}.`,
            },
            distractors: take(ans, [
              D(rat(a + b, 2), M(4)),
              D(rat(a + b), M(2)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-root-then-square`, band: 'easy', kind: 'plain', wording: 'Square a root again',
      sample: (rng) => ({ n: rng.pick(SQUARES) }),
      build({ n }) {
        const r = isqrt(n);
        const ans = rat(n);
        return {
          wording: 'Square a root again',
          parts: [{
            prompt: `Work out (${n}^(1/2))^2.`,
            answer: ans, check: rat(power(r, 2)),
            why: {
              [S(1)]: 'The inner index 1/2 is a square root, and the outside 2 squares it again.',
              [S(2)]: `${n}^(1/2) = ${r}.`,
              [S(3)]: `${r}^2 = ${n}, which is what a power of a power predicts: 1/2 × 2 = 1.`,
            },
            distractors: take(ans, [
              D(rat(n * n), M(2)),
              D(rat(n, 2), M(4)),
            ]),
          }],
        };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-two-thirds`, band: 'standard', kind: 'plain', wording: 'Two jobs: root then power',
      sample: (rng) => ({ n: rng.pick([64, 125]) }),
      build({ n }) {
        const root = Math.round(Math.cbrt(n));
        const ans = rat(root * root);
        return {
          wording: 'Two jobs: root then power',
          parts: [{
            prompt: `Work out ${n}^(2/3).`,
            answer: ans, check: rat(power(icbrt(n), 2)),
            why: {
              [S(1)]: 'The bottom 3 says cube root, and the top 2 says square the answer.',
              [S(2)]: `∛${n} = ${root}, because ${root} × ${root} × ${root} = ${n}.`,
              [S(3)]: `${root}^2 = ${root * root}.`,
            },
            distractors: take(ans, [
              D(rat(root), M(1)),
              D(rat(2 * n, 3), M(4)),
              D(rat(n * n), M(2)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-three-halves`, band: 'standard', kind: 'plain', wording: 'A root and a cube',
      sample: (rng) => ({ n: rng.pick([4, 9, 16, 25, 36, 49, 64, 81, 100]) }),
      build({ n }) {
        const root = Math.round(Math.sqrt(n));
        const ans = rat(power(root, 3));
        return {
          wording: 'A root and a cube',
          parts: [{
            prompt: `Work out ${n}^(3/2).`,
            answer: ans, check: rat(root * root * root),
            why: {
              [S(1)]: 'The bottom 2 says square root, and the top 3 says cube the answer.',
              [S(2)]: `√${n} = ${root}.`,
              [S(3)]: `${root}^3 = ${root * root * root}.`,
            },
            distractors: take(ans, [
              D(rat(root), M(1)),
              D(rat(3 * n, 2), M(4)),
              D(rat(n * n), M(2)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-number-times-root`, band: 'standard', kind: 'plain', wording: 'A number times a root',
      sample: (rng) => ({ c: rng.pick([2, 3, 4, 5]), n: rng.pick([9, 16, 25, 36, 49, 64, 81]) }),
      build({ c, n }) {
        const root = Math.round(Math.sqrt(n));
        const ans = rat(c * root);
        return {
          wording: 'A number times a root',
          parts: [{
            prompt: `Work out ${c} × ${n}^(1/2).`,
            answer: ans, check: rat(c * isqrt(n)),
            why: {
              [S(1)]: 'The index 1/2 is a square root, so only the number under the root changes.',
              [S(2)]: `${n}^(1/2) = ${root}.`,
              [S(3)]: `${c} × ${root} = ${c * root}.`,
            },
            distractors: take(ans, [
              D(rat(c * n, 2), M(4)),
              D(rat(c * n), M(2)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-root-plus-root`, band: 'standard', kind: 'plain', wording: 'A square root plus a cube root',
      sample: (rng) => ({ n: rng.pick([16, 25, 36, 49, 64, 81, 100]), m: rng.pick([8, 27, 64, 125]) }),
      build({ n, m }) {
        const a = Math.round(Math.sqrt(n)), b = Math.round(Math.cbrt(m));
        const ans = rat(a + b);
        return {
          wording: 'A square root plus a cube root',
          parts: [{
            prompt: `Work out ${n}^(1/2) + ${m}^(1/3).`,
            answer: ans, check: rat(isqrt(n) + icbrt(m)),
            why: {
              [S(1)]: 'The bottom of each index says which root: 2 is a square root, 3 is a cube root.',
              [S(2)]: `${n}^(1/2) = ${a} and ${m}^(1/3) = ${b}.`,
              [S(3)]: `${a} + ${b} = ${a + b}.`,
            },
            distractors: take(ans, [
              D(rat(3 * n + 2 * m, 6), M(4)),
              D(rat(n + m), M(2)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-tank-word`, band: 'standard', kind: 'word', wording: 'The edge of a cube-shaped tank',
      sample: (rng) => ({ n: rng.pick([27, 64, 125, 216]) }),
      build({ n }) {
        const edge = Math.round(Math.cbrt(n));
        const ans = rat(edge);
        return {
          wording: 'The edge of a cube-shaped tank',
          context: 'cube-tank',
          parts: [{
            prompt: `Imagine a cube-shaped water tank holds ${n} m^3 of water. Its edge is ${n}^(1/3) m. Work out the edge in m.`,
            answer: ans, check: rat(icbrt(n)),
            why: {
              [S(1)]: 'The volume of a cube is edge × edge × edge, so the index has a 3 on the bottom: a cube root.',
              [S(2)]: `∛${n} = ${edge}, because ${edge} × ${edge} × ${edge} = ${n}.`,
              [S(3)]: `The edge is ${edge} m, and ${edge}^3 = ${n} checks it.`,
            },
            distractors: take(ans, [
              D(rat(n, 3), M(4)),
              D(rat(n * n), M(2)),
            ]),
          }],
        };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-root-then-power`, band: 'exam', kind: 'plain', wording: 'Root, then power, then check',
      sample: (rng) => ({ n: rng.pick([125, 216]) }),
      build({ n }) {
        const root = Math.round(Math.cbrt(n));
        const squared = root * root;
        return {
          wording: 'Root, then power, then check',
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: `Find the value of ${n}^(1/3).`,
              answer: rat(root), check: rat(icbrt(n)),
              why: {
                [S(1)]: 'The bottom 3 says cube root.',
                [S(2)]: `∛${n} = ${root}, because ${root} × ${root} × ${root} = ${n}.`,
                [S(3)]: 'The top number is 1, so nothing more is needed.',
              },
              distractors: take(rat(root), [
                D(rat(n, 3), M(4)),
                D(rat(n * n), M(2)),
              ]),
            },
            {
              label: '(b)', marks: 1,
              prompt: `Use your answer to (a) to find ${n}^(2/3).`,
              answer: rat(squared), check: rat(power(root, 2)),
              why: {
                [S(1)]: 'The bottom 3 is the cube root you just found, and the top 2 is the power.',
                [S(2)]: `∛${n} = ${root}.`,
                [S(3)]: `${root}^2 = ${squared}.`,
              },
              distractors: take(rat(squared), [
                D(rat(root), M(1)),
                D(rat(2 * n, 3), M(4)),
              ]),
            },
            {
              label: '(c)', marks: 2,
              prompt: `Work out ${n}^(2/3) × ${n}^(1/3).`,
              answer: rat(n), check: rat(squared * root),
              why: {
                [S(1)]: 'Both powers have the same base, so the indices are added.',
                [S(2)]: `2/3 + 1/3 = 1, so the answer is ${n}^1 = ${n}.`,
                [S(3)]: `Check with the numbers: ${squared} × ${root} = ${n}.`,
              },
              distractors: take(rat(n), [
                D(rat(root), M(1)),
                D(rat(n * n), M(3)),
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-sixty-four`, band: 'exam', kind: 'plain', wording: 'Three indices on 64',
      sample: () => ({ n: 64 }),
      build({ n }) {
        const root = Math.round(Math.sqrt(n));
        const cubed = power(root, 3);
        const cube = Math.round(Math.cbrt(n));
        return {
          wording: 'Three indices on 64',
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: `Work out ${n}^(1/2).`,
              answer: rat(root), check: rat(isqrt(n)),
              why: {
                [S(1)]: 'The bottom 2 says square root.',
                [S(2)]: `√${n} = ${root}, because ${root} squared is ${n}.`,
                [S(3)]: 'The top number is 1, so the answer is 8.',
              },
              distractors: take(rat(root), [
                D(rat(n, 2), M(4)),
                D(rat(n * n), M(2)),
              ]),
            },
            {
              label: '(b)', marks: 1,
              prompt: `Work out ${n}^(3/2).`,
              answer: rat(cubed), check: rat(root * root * root),
              why: {
                [S(1)]: 'The bottom 2 is the square root and the top 3 is the power.',
                [S(2)]: `√${n} = ${root}.`,
                [S(3)]: `${root}^3 = ${cubed}.`,
              },
              distractors: take(rat(cubed), [
                D(rat(root), M(1)),
                D(rat(3 * n, 2), M(4)),
              ]),
            },
            {
              label: '(c)', marks: 2,
              prompt: `Work out ${n}^(2/3).`,
              answer: rat(cube * cube), check: rat(power(icbrt(n), 2)),
              why: {
                [S(1)]: 'Here the bottom 3 is the root, so it is a cube root, and the top 2 squares the answer.',
                [S(2)]: `∛${n} = ${cube}.`,
                [S(3)]: `${cube}^2 = ${cube * cube}.`,
              },
              distractors: take(rat(cube * cube), [
                D(rat(root), M(3)),
                D(rat(cube), M(1)),
                D(rat(2 * n, 3), M(4)),
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-two-roots`, band: 'exam', kind: 'plain', wording: 'A square root and a cube root together',
      sample: (rng) => ({ n: rng.pick([100, 144, 169, 196]), m: rng.pick([27, 64, 125, 216]) }),
      build({ n, m }) {
        const a = Math.round(Math.sqrt(n)), b = Math.round(Math.cbrt(m));
        return {
          wording: 'A square root and a cube root together',
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: `Work out ${n}^(1/2) + ${m}^(1/3).`,
              answer: rat(a + b), check: rat(isqrt(n) + icbrt(m)),
              why: {
                [S(1)]: 'A bottom 2 is a square root and a bottom 3 is a cube root.',
                [S(2)]: `${n}^(1/2) = ${a} and ${m}^(1/3) = ${b}.`,
                [S(3)]: `${a} + ${b} = ${a + b}.`,
              },
              distractors: take(rat(a + b), [
                D(rat(3 * n + 2 * m, 6), M(4)),
                D(rat(n + m), M(2)),
              ]),
            },
            {
              label: '(b)', marks: 2,
              prompt: `Work out ${n}^(3/2) − ${m}^(1/3).`,
              answer: rat(power(a, 3) - b), check: rat(a * a * a - icbrt(m)),
              why: {
                [S(1)]: 'The first index has a 2 on the bottom (square root) and a 3 on top (cube).',
                [S(2)]: `√${n} = ${a}, so ${n}^(3/2) = ${a}^3 = ${power(a, 3)}.`,
                [S(3)]: `${power(a, 3)} − ${b} = ${power(a, 3) - b}.`,
              },
              distractors: take(rat(power(a, 3) - b), [
                D(rat(a - b), M(1)),
                D(rat(n * n - m), M(2)),
                D(rat(3 * n, 2), M(4)),
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-field-word`, band: 'exam', kind: 'word', wording: 'A square field and a cube tank',
      sample: (rng) => ({ n: rng.pick([144, 196, 225, 256]), m: rng.pick([27, 125, 216, 343]) }),
      build({ n, m }) {
        const a = Math.round(Math.sqrt(n)), b = Math.round(Math.cbrt(m));
        return {
          wording: 'A square field and a cube tank',
          context: 'field-and-tank',
          stem: `Imagine a square field has an area of ${n} m^2. Next to it stands a cube-shaped water tank that holds ${m} m^3.`,
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: `Find the length of one side of the field in m. Use ${n}^(1/2). (Leave out the units when you type.)`,
              answer: rat(a), check: rat(isqrt(n)),
              why: {
                [S(1)]: 'The area of a square is side × side, so the side is the square root of the area: index 1/2.',
                [S(2)]: `√${n} = ${a}, because ${a} × ${a} = ${n}.`,
                [S(3)]: `The side of the field is ${a} m.`,
              },
              distractors: take(rat(a), [
                D(rat(n, 2), M(4)),
                D(rat(n * n), M(2)),
              ]),
            },
            {
              label: '(b)', marks: 2,
              prompt: `Find the length of one edge of the tank in m. Use ${m}^(1/3). (Leave out the units when you type.)`,
              answer: rat(b), check: rat(icbrt(m)),
              why: {
                [S(1)]: 'The volume of a cube is edge × edge × edge, so the edge is the cube root of the volume: index 1/3.',
                [S(2)]: `∛${m} = ${b}, because ${b} × ${b} × ${b} = ${m}.`,
                [S(3)]: `The edge of the tank is ${b} m.`,
              },
              distractors: take(rat(b), [
                D(rat(m, 3), M(4)),
                D(rat(m * m), M(2)),
              ]),
            },
          ],
        };
      },
    },
  ],
};

export default node;
