// POW-9.08 Negative indices: a^(-n) = 1/a^n. Hand-written template module.
// answer = the straight calculation; check = the same value found by dividing one by the power.
import { rat, mono } from '../lib/answers.js';

const N = 'POW-9.08';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;
const LETTERS = ['a', 'p', 'x', 'y', 'm', 'k'];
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
// base multiplied out copy by copy (an independent route to a power).
function power(base, e) { let t = 1; for (let i = 0; i < e; i++) t *= base; return t; }
// One shared into that many parts: the flip done as a division (an independent route to 1/a^n).
const flip = (base, e) => rat(1, power(base, e));
// A letter on its own is written without ^1.
const pw = (v, e) => (e === 1 ? v : `${v}^${e}`);
// The answer when it is a power of a letter (a zero index is just 1).
const monoAns = (v, k) => (k === 0 ? '1' : pw(v, k));
// A rational as it is typed.
const rtxt = (r) => (r.d === 1 ? `${r.n}` : `${r.n}/${r.d}`);
// The last step (multiply any number in front, then simplify) when nothing sits in front.
const noFront = (r) => `There was no number in front to multiply, so the answer is ${rtxt(r)}.`;

const node = {
  nodeId: N,
  steps: [S(1), S(2), S(3), S(4)],
  stepBoxes: [
    { id: S(1), text: 'Find the base the negative index belongs to (only the part directly before it)', stepDown: `stay (${N})` },
    { id: S(2), text: 'Flip it: write 1 over the base and make the index positive (a⁻ⁿ = 1/aⁿ)', stepDown: 'FRAC-8.01' },
    { id: S(3), text: 'Work out the power on the bottom (aⁿ means n copies of a, not a × n)', stepDown: 'POW-9.03' },
    { id: S(4), text: 'Multiply any number in front by the fraction, then simplify', stepDown: 'FRAC-7.04' },
  ],
  // Mistake map (node level). Every wrong answer below is produced by code from the numbers.
  mistakes: {
    [M(1)]: { id: M(1), did: 'worked out 2⁴ and ignored the minus (no flip)', step: S(2), reveals: ['FRAC-8.01'], feedback: 'Multiply your answer by 2⁴. Do you get 1? A negative index means flip.' },
    [M(2)]: { id: M(2), did: 'put the minus on the answer', step: S(2), reveals: [N], feedback: 'The minus belongs to the index, and it says flip. Is 2⁻⁴ below zero, or a small share of 1?' },
    [M(3)]: { id: M(3), did: 'worked out 2 × 4 = 8 for the bottom instead of 2⁴', step: S(3), reveals: ['POW-9.03'], feedback: '2⁴ means four 2s multiplied: 2 × 2 × 2 × 2.' },
    [M(4)]: { id: M(4), did: 'multiplied the base by the negative index (2 × −4)', step: S(3), reveals: ['POW-9.03'], feedback: 'The index counts copies of 2. It is not a number to multiply by.' },
    [M(5)]: { id: M(5), did: 'flipped, but kept the minus on the fraction', step: S(2), reveals: [N], feedback: 'After the flip, the index is positive and so is the fraction. 1/16 is above 0.' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-plain-flip`, band: 'easy', kind: 'plain', wording: 'Work out a negative power',
      sample: (rng) => ({ b: rng.pick([2, 3, 4, 5, 6, 7]), n: rng.pick([2, 3]) }),
      build({ b, n }) {
        const ans = rat(1, power(b, n));
        return {
          wording: 'Work out a negative power',
          parts: [{
            prompt: `Work out ${b}^-${n}.`,
            answer: ans, check: flip(b, n),
            why: {
              [S(1)]: `The minus index belongs to the ${b}.`,
              [S(2)]: `A negative index means flip: ${b}^-${n} = 1/${b}^${n}.`,
              [S(3)]: `${b}^${n} = ${power(b, n)}, so the answer is 1/${power(b, n)}.`,
              [S(4)]: noFront(ans),
            },
            distractors: take(ans, [
              D(rat(power(b, n)), M(1)),
              D(rat(-power(b, n)), M(2)),
              D(rat(1, b * n), M(3)),
              D(rat(-1, power(b, n)), M(5)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-power-minus-one`, band: 'easy', kind: 'plain', wording: 'Work out the power minus one',
      sample: (rng) => ({ b: rng.pick([2, 3, 4, 5, 6, 7, 8, 9, 10, 20]) }),
      build({ b }) {
        const ans = rat(1, b);
        return {
          wording: 'Work out the power minus one',
          parts: [{
            prompt: `Work out ${b}^-1.`,
            answer: ans, check: rat(1, power(b, 1)),
            why: {
              [S(1)]: `The minus index belongs to the ${b}.`,
              [S(2)]: `Flip it: ${b}^-1 = 1/${b}^1 = 1/${b}.`,
              [S(3)]: `There is only one copy of ${b} on the bottom, so the answer is 1/${b}.`,
              [S(4)]: noFront(ans),
            },
            distractors: take(ans, [
              D(rat(b), M(1)),
              D(rat(-b), M(2)),
              D(rat(-1), M(4)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-number-in-front`, band: 'easy', kind: 'plain', wording: 'Work out a negative power with a number in front',
      sample: (rng) => ({ c: rng.pick([2, 3, 4, 5, 6, 7]), b: rng.pick([2, 3, 4]), n: rng.pick([2, 3]) }),
      build({ c, b, n }) {
        const ans = rat(c, power(b, n));
        let acc = rat(c);
        for (let i = 0; i < n; i++) acc = rat(acc.n, acc.d * b); // divide by b once for each copy
        return {
          wording: 'Work out a negative power with a number in front',
          parts: [{
            prompt: `Work out ${c} × ${b}^-${n}.`,
            answer: ans, check: acc,
            why: {
              [S(1)]: `The minus index belongs to the ${b} only, not to the ${c} in front.`,
              [S(2)]: `First flip: ${b}^-${n} = 1/${b}^${n} = 1/${power(b, n)}.`,
              [S(3)]: `${b}^${n} = ${power(b, n)}.`,
              [S(4)]: `Then multiply: ${c} × 1/${power(b, n)} = ${ans.d === 1 ? ans.n : `${ans.n}/${ans.d}`}.`,
            },
            distractors: take(ans, [
              D(rat(c * power(b, n)), M(1)),
              D(rat(-c, power(b, n)), M(5)),
              D(rat(c, b * n), M(3)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-check-multiply`, band: 'easy', kind: 'plain', wording: 'Multiply back to one',
      sample: (rng) => ({ b: rng.pick([2, 3, 4, 5, 6, 7]), n: rng.pick([2, 3]) }),
      build({ b, n }) {
        const ans = rat(1);
        return {
          wording: 'Multiply back to one',
          parts: [{
            prompt: `Work out ${b}^-${n} × ${b}^${n}.`,
            answer: ans, check: rat(power(b, n) / power(b, n)),
            why: {
              [S(1)]: `The minus index belongs to the first ${b}.`,
              [S(2)]: `${b}^-${n} = 1/${b}^${n}, and multiplying by ${b}^${n} gives 1.`,
              [S(3)]: `${b}^-${n} × ${b}^${n} = ${b}^0 = 1.`,
              [S(4)]: noFront(ans),
            },
            distractors: take(ans, [
              D(rat(power(b, 2 * n)), M(1)),
              D(rat(-1), M(2)),
            ]),
          }],
        };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-fraction-power`, band: 'standard', kind: 'plain', wording: 'Work out a negative power of a fraction',
      sample: (rng) => ({ b: rng.pick([2, 3, 4, 5]), n: rng.pick([2, 3]) }),
      build({ b, n }) {
        const ans = rat(power(b, n));
        let acc = rat(1);
        for (let i = 0; i < n; i++) acc = rat(acc.n * b, acc.d); // b multiplied in n times
        return {
          wording: 'Work out a negative power of a fraction',
          parts: [{
            prompt: `Work out (1/${b})^-${n}.`,
            answer: ans, check: acc,
            why: {
              [S(1)]: `The base is the fraction 1/${b}, and the minus index belongs to it.`,
              [S(2)]: `Flipping 1/${b} gives ${b}, so (1/${b})^-${n} = ${b}^${n}.`,
              [S(3)]: `${b}^${n} = ${power(b, n)}.`,
              [S(4)]: noFront(ans),
            },
            distractors: take(ans, [
              D(rat(1, power(b, n)), M(1)),
              D(rat(-power(b, n)), M(2)),
              D(rat(1, b * n), M(3)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-divide-law`, band: 'standard', kind: 'plain', wording: 'Use the divide law below one',
      sample: (rng) => ({ b: rng.pick([2, 3, 5]), n: rng.pick([2, 3]) }),
      build({ b, n }) {
        const ans = rat(1, power(b, n));
        let acc = rat(power(b, 2));
        for (let i = 0; i < 2 + n; i++) acc = rat(acc.n, acc.d * b); // divide by b once for each copy on the bottom
        return {
          wording: 'Use the divide law below one',
          parts: [{
            prompt: `Work out ${b}^2 ÷ ${b}^${2 + n}.`,
            answer: ans, check: acc,
            why: {
              [S(1)]: `The bases are the same, so subtract the indices.`,
              [S(2)]: `2 − ${2 + n} = −${n}, so the answer is ${b}^-${n} = 1/${b}^${n}.`,
              [S(3)]: `${b}^${n} = ${power(b, n)}, so the value is 1/${power(b, n)}.`,
              [S(4)]: noFront(ans),
            },
            distractors: take(ans, [
              D(rat(power(b, n)), M(1)),
              D(rat(-power(b, n)), M(2)),
              D(rat(1, b * n), M(3)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-number-in-front`, band: 'standard', kind: 'plain', wording: 'Multiply by a negative power',
      sample: (rng) => ({ c: rng.pick([5, 6, 8, 9, 10]), b: rng.pick([2, 3, 4]), n: rng.pick([2, 3]) }),
      build({ c, b, n }) {
        const ans = rat(c, power(b, n));
        let acc = rat(c);
        for (let i = 0; i < n; i++) acc = rat(acc.n, acc.d * b);
        return {
          wording: 'Multiply by a negative power',
          parts: [{
            prompt: `Work out ${c} × ${b}^-${n} and simplify your answer.`,
            answer: ans, check: acc,
            why: {
              [S(1)]: `The minus index belongs to the ${b} only, not to the ${c} in front.`,
              [S(2)]: `Flip the power: ${b}^-${n} = 1/${b}^${n} = 1/${power(b, n)}.`,
              [S(3)]: `${b}^${n} = ${power(b, n)}.`,
              [S(4)]: `${c} × 1/${power(b, n)} = ${ans.d === 1 ? ans.n : `${ans.n}/${ans.d}`}${ans.d === 1 ? '' : ' in its simplest form'}.`,
            },
            distractors: take(ans, [
              D(rat(c * power(b, n)), M(1)),
              D(rat(-c, power(b, n)), M(5)),
              D(rat(c, b * n), M(3)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-letters`, band: 'standard', kind: 'plain', wording: 'Simplify letters with a minus index',
      sample: (rng) => ({ v: rng.pick(LETTERS), m: rng.int(2, 6), n: rng.int(2, 4) }),
      build({ v, m, n }) {
        const k = m - n;
        const ans = mono(1, { [v]: k });
        return {
          wording: 'Simplify letters with a minus index',
          parts: [{
            prompt: `Simplify ${pw(v, m)} × ${pw(v, -n)}.`,
            answer: ans, check: mono(1, { [v]: span(1, m).length - n }),
            why: {
              [S(1)]: `Both powers have the base ${v}, so the indices are added.`,
              [S(2)]: `The minus index still counts as a power: ${m} + (−${n}) = ${k}.`,
              [S(3)]: `Keep the base: ${pw(v, k)}${k === 0 ? ' (which is 1)' : ''}.`,
              [S(4)]: `There was no number in front to multiply: the answer is ${monoAns(v, k)}.`,
            },
            distractors: take(ans, [
              D(mono(1, { [v]: m + n }), M(1)),
              D(mono(-1, { [v]: Math.abs(k) || 1 }), M(2)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-mm-word`, band: 'standard', kind: 'word', wording: 'A millimetre as a power of ten',
      sample: (rng) => ({ n: rng.pick([2, 3]) }),
      build({ n }) {
        const ans = rat(1, power(10, n));
        let acc = rat(1);
        for (let i = 0; i < n; i++) acc = rat(acc.n, acc.d * 10); // share one into ten parts, n times
        return {
          wording: 'A millimetre as a power of ten',
          context: 'millimetre',
          parts: [{
            prompt: `A length is written as 10^-${n} m, which is a fraction of a metre. Write that length as a fraction of a metre.`,
            answer: ans, check: acc,
            why: {
              [S(1)]: `The minus index belongs to the 10.`,
              [S(2)]: `Flip it: 10^-${n} = 1/10^${n}.`,
              [S(3)]: `10^${n} = ${power(10, n)}, so the length is 1/${power(10, n)} m.`,
              [S(4)]: noFront(ans),
            },
            distractors: take(ans, [
              D(rat(power(10, n)), M(1)),
              D(rat(-power(10, n)), M(2)),
              D(rat(1, 10 * n), M(3)),
            ]),
          }],
        };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-power-of-ten`, band: 'exam', kind: 'plain', wording: 'Powers of ten below one',
      sample: (rng) => ({ n: rng.pick([2, 3]), c: 4500 }),
      build({ n, c }) {
        const frac = rat(1, power(10, n));
        const times = rat(c, power(10, n));
        let acc = rat(1);
        for (let i = 0; i < n; i++) acc = rat(acc.n, acc.d * 10);
        let shared = rat(c);
        for (let i = 0; i < n; i++) shared = rat(shared.n, shared.d * 10);
        return {
          wording: 'Powers of ten below one',
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: `Write 10^-${n} as a fraction.`,
              answer: frac, check: acc,
              why: {
                [S(1)]: 'The minus index belongs to the 10.',
                [S(2)]: `Flip it: 10^-${n} = 1/10^${n}.`,
                [S(3)]: `10^${n} = ${power(10, n)}, so the fraction is 1/${power(10, n)}.`,
                [S(4)]: noFront(frac),
              },
              distractors: take(frac, [
                D(rat(power(10, n)), M(1)),
                D(rat(-power(10, n)), M(2)),
                D(rat(1, 10 * n), M(3)),
              ]),
            },
            {
              label: '(b)', marks: 1,
              prompt: `Use your answer to (a) to work out ${c} × 10^-${n}.`,
              answer: times, check: shared,
              why: {
                [S(1)]: `The minus index belongs to the 10, not to the ${c} in front.`,
                [S(2)]: `10^-${n} = 1/${power(10, n)}.`,
                [S(3)]: `So the sum is ${c} × 1/${power(10, n)}.`,
                [S(4)]: `${c} ÷ ${power(10, n)} = ${times.d === 1 ? times.n : `${times.n}/${times.d}`}.`,
              },
              distractors: take(times, [
                D(rat(c * power(10, n)), M(1)),
                D(rat(c, 10 * n), M(3)),
                D(rat(-c, power(10, n)), M(5)),
              ]),
            },
            {
              label: '(c)', marks: 1,
              prompt: `Work out 10^-${n} × 10^${n}.`,
              answer: rat(1), check: rat(power(10, n) / power(10, n)),
              why: {
                [S(1)]: `The minus index belongs to the 10 directly before it, not to the 10^${n} after it.`,
                [S(2)]: `10^-${n} = 1/${power(10, n)}.`,
                [S(3)]: `Multiplying by 10^${n} = ${power(10, n)} gives 1.`,
                [S(4)]: noFront(rat(1)),
              },
              distractors: take(rat(1), [
                D(rat(power(10, 2 * n)), M(1)),
                D(rat(-1), M(2)),
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-letters`, band: 'exam', kind: 'plain', wording: 'Letters with negative indices',
      sample: (rng) => ({ v: rng.pick(['a', 'x', 'p']), m: rng.int(3, 6), n: rng.int(2, 3), k: rng.int(2, 3) }),
      build({ v, m, n, k }) {
        const ansA = mono(1, { [v]: m - n });
        const ansB = mono(1, { [v]: -(n + k) });
        return {
          wording: 'Letters with negative indices',
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: `Simplify ${pw(v, m)} × ${pw(v, -n)}.`,
              answer: ansA, check: mono(1, { [v]: span(1, m).length - n }),
              why: {
                [S(1)]: `Both powers have the base ${v}, so the indices are added.`,
                [S(2)]: `${m} + (−${n}) = ${m - n}.`,
                [S(3)]: `Keep the base: ${pw(v, m - n)}.`,
                [S(4)]: `There was no number in front to multiply: the answer is ${monoAns(v, m - n)}.`,
              },
              distractors: take(ansA, [
                D(mono(1, { [v]: m + n }), M(1)),
                D(mono(-1, { [v]: Math.abs(m - n) || 1 }), M(2)),
              ]),
            },
            {
              label: '(b)', marks: 1,
              prompt: `Write ${pw(v, -n)} × ${pw(v, -k)} as a single power of ${v}.`,
              answer: ansB, check: mono(1, { [v]: -(k + n) }),
              why: {
                [S(1)]: `Both powers have the base ${v}, so the indices are added.`,
                [S(2)]: `−${n} + (−${k}) = −${n + k}.`,
                [S(3)]: `Keep the base: ${v}^-${n + k}. Both flips together make a smaller share, so the index stays negative.`,
                [S(4)]: `There was no number in front to multiply: the answer is ${monoAns(v, -(n + k))}.`,
              },
              distractors: take(ansB, [
                D(mono(1, { [v]: n + k }), M(1)),
                D(mono(-1, { [v]: n + k }), M(2)),
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-value-chain`, band: 'exam', kind: 'plain', wording: 'Three steps with a negative power',
      sample: (rng) => ({ b: rng.pick([2, 3, 4, 5]), c: rng.pick([2, 3, 5]), n: rng.pick([2, 3]) }),
      build({ b, c, n }) {
        const one = rat(1, power(b, n));
        const withC = rat(c, power(b, n));
        let shared = rat(1);
        for (let i = 0; i < n; i++) shared = rat(shared.n, shared.d * b);
        let sharedC = rat(c);
        for (let i = 0; i < n; i++) sharedC = rat(sharedC.n, sharedC.d * b);
        return {
          wording: 'Three steps with a negative power',
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: `Work out ${b}^-${n} as a fraction.`,
              answer: one, check: shared,
              why: {
                [S(1)]: `The minus index belongs to the ${b}.`,
                [S(2)]: `Flip it: ${b}^-${n} = 1/${b}^${n}.`,
                [S(3)]: `${b}^${n} = ${power(b, n)}, so the fraction is 1/${power(b, n)}.`,
                [S(4)]: noFront(one),
              },
              distractors: take(one, [
                D(rat(power(b, n)), M(1)),
                D(rat(-power(b, n)), M(2)),
                D(rat(1, b * n), M(3)),
              ]),
            },
            {
              label: '(b)', marks: 2,
              prompt: `Work out ${c} × ${b}^-${n} and simplify your answer.`,
              answer: withC, check: sharedC,
              why: {
                [S(1)]: `The minus index belongs to the ${b} only, not to the ${c} in front.`,
                [S(2)]: `${b}^-${n} = 1/${power(b, n)}.`,
                [S(3)]: `${b}^${n} = ${power(b, n)}.`,
                [S(4)]: `${c} × 1/${power(b, n)} = ${withC.d === 1 ? withC.n : `${withC.n}/${withC.d}`}.`,
              },
              distractors: take(withC, [
                D(rat(c * power(b, n)), M(1)),
                D(rat(-c, power(b, n)), M(5)),
                D(rat(c, b * n), M(3)),
              ]),
            },
            {
              label: '(c)', marks: 1,
              prompt: `Work out ${b}^-${n} × ${b}^${n}.`,
              answer: rat(1), check: rat(power(b, n) / power(b, n)),
              why: {
                [S(1)]: `The minus index belongs to the ${b} directly before it, not to the ${b}^${n} after it.`,
                [S(2)]: `${b}^-${n} = 1/${b}^${n}.`,
                [S(3)]: `Multiplying by ${b}^${n} = ${power(b, n)} gives 1, which is ${b}^0.`,
                [S(4)]: noFront(rat(1)),
              },
              distractors: take(rat(1), [
                D(rat(power(b, 2 * n)), M(1)),
                D(rat(-1), M(2)),
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-grain-word`, band: 'exam', kind: 'word', wording: 'Mass of a grain of rice',
      sample: (rng) => ({ n: rng.pick([2, 3]), count: rng.pick([250, 500, 400]) }),
      build({ n, count }) {
        const one = rat(1, power(10, n));
        const total = rat(count, power(10, n));
        let acc = rat(1);
        for (let i = 0; i < n; i++) acc = rat(acc.n, acc.d * 10);
        let shared = rat(count);
        for (let i = 0; i < n; i++) shared = rat(shared.n, shared.d * 10);
        return {
          wording: 'Mass of a grain of rice',
          context: 'grain-mass',
          stem: `Imagine one grain of rice has a mass of about 10^-${n} g.`,
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: 'Write the mass of one grain as a fraction of a gram.',
              answer: one, check: acc,
              why: {
                [S(1)]: 'The minus index belongs to the 10.',
                [S(2)]: `Flip it: 10^-${n} = 1/10^${n}.`,
                [S(3)]: `10^${n} = ${power(10, n)}, so one grain is 1/${power(10, n)} g.`,
                [S(4)]: noFront(one),
              },
              distractors: take(one, [
                D(rat(power(10, n)), M(1)),
                D(rat(-power(10, n)), M(2)),
                D(rat(1, 10 * n), M(3)),
              ]),
            },
            {
              label: '(b)', marks: 1,
              prompt: `Find the mass of ${count} grains of rice, in g.`,
              answer: total, check: shared,
              why: {
                [S(1)]: `The minus index belongs to the 10 in 10^-${n}, the mass of one grain.`,
                [S(2)]: `Each grain is 1/${power(10, n)} g.`,
                [S(3)]: `Multiply: ${count} × 1/${power(10, n)}.`,
                [S(4)]: `${count} ÷ ${power(10, n)} = ${total.d === 1 ? total.n : `${total.n}/${total.d}`} g.`,
              },
              distractors: take(total, [
                D(rat(count * power(10, n)), M(1)),
                D(rat(count, 10 * n), M(3)),
              ]),
            },
          ],
        };
      },
    },
  ],
};

export default node;
