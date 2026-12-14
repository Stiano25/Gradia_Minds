// POW-9.05 Law: divide the same base, subtract the indices. Hand-written template module.
// answer = the straight calculation; check = the same value found by cancelling the copies one at a time.
import { rat, mono, primes } from '../lib/answers.js';

const N = 'POW-9.05';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;
const LETTERS = ['a', 'p', 'x', 'y', 'm', 'k'];
const span = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
// A letter on its own is written without ^1.
const pw = (v, e) => (e === 1 ? v : `${v}^${e}`);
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
// n copies cancelled off m copies: what is left (the cancelling picture, counted one by one).
function leftCopies(m, n) { const xs = span(1, m); for (let i = 0; i < n; i++) xs.shift(); return xs.length; }
// Exponent pairs whose index quotient is a whole number, so "divided the indices" can still be a power.
const DIVISIBLE = span(2, 9).flatMap((m) => span(1, 8).filter((n) => n < m && m % n === 0).map((n) => ({ m, n })))
  .filter((x) => x.m / x.n !== x.m - x.n);
// Bases and indices small enough to work out in the head.
const EVALUABLE = [2, 3].flatMap((base) => DIVISIBLE.filter((x) => power(base, x.m + x.n) <= 1024).map((x) => ({ base, ...x })));
const DIFFERENT = [2, 3, 5].flatMap((b1) => [2, 3, 5].filter((b2) => b2 !== b1).flatMap((b2) => span(2, 4).flatMap((m) => span(2, 3)
  .map((n) => ({ b1, b2, m, n }))))).filter((x) => power(x.b1, x.m + x.n) <= 1000 && power(x.b2, x.n) <= 125);
// Halving stories: the two indices divide exactly, so the answer can also be written as a power of 2.
const HALVING = [[10, 2], [9, 3], [12, 3], [8, 2]].map(([m, n]) => ({ m, n }));

const node = {
  nodeId: N,
  steps: [S(1), S(2), S(3)],
  stepBoxes: [
    { id: S(1), text: 'Check the bases are the same', stepDown: `stay (${N})` },
    { id: S(2), text: 'Subtract the indices: top index minus bottom index (a letter on its own has index 1)', stepDown: 'POW-9.03' },
    { id: S(3), text: 'Keep the base. Divide any numbers in front.', stepDown: 'ROOT-whole-numbers-divide' },
  ],
  // Mistake map (node level). Every wrong answer below is produced by code from the numbers.
  mistakes: {
    [M(1)]: { id: M(1), did: 'added the indices (used the multiply law)', step: S(2), reveals: ['POW-9.04'], feedback: "Dividing cancels p's. Should there be more p's than the p⁷ you started with?" },
    [M(2)]: { id: M(2), did: 'divided the indices', step: S(2), reveals: ['POW-9.03'], feedback: "Cancel three p's from seven p's. How many are left?" },
    [M(3)]: { id: M(3), did: 'subtracted the other way round (3 − 7)', step: S(2), reveals: ['INT-9.01'], feedback: "There are more p's on top than on the bottom. Top index minus bottom index." },
    [M(4)]: { id: M(4), did: 'subtracted correctly but dropped the base', step: S(3), reveals: [N], feedback: 'The 4 counts how many p\'s are left. Write the p with the 4 above it.' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-single-power`, band: 'easy', kind: 'plain', wording: 'Write as a single power',
      sample: (rng) => ({ base: rng.pick([2, 3, 5]), ...rng.pick(DIVISIBLE.filter((x) => x.m >= 4 && x.n >= 2)) }),
      build({ base, m, n }) {
        const ans = primes({ [base]: m - n });
        return {
          wording: 'Write as a single power',
          parts: [{
            prompt: `Write ${base}^${m} ÷ ${base}^${n} as a single power of ${base}.`,
            answer: ans, check: primes({ [base]: leftCopies(m, n) }),
            why: {
              [S(1)]: `Both powers are powers of ${base}, so the law applies.`,
              [S(2)]: `Subtract the indices, top minus bottom: ${m} − ${n} = ${m - n}.`,
              [S(3)]: `The base stays ${base}, so the answer is ${base}^${m - n}.`,
            },
            distractors: take(ans, [
              D(primes({ [base]: m + n }), M(1)),
              D(primes({ [base]: m / n }), M(2)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-letters`, band: 'easy', kind: 'plain', wording: 'Simplify',
      sample: (rng) => ({ v: rng.pick(LETTERS), m: rng.int(4, 9), n: rng.int(2, 3) }),
      build({ v, m, n }) {
        const ans = mono(1, { [v]: m - n });
        return {
          wording: 'Simplify',
          parts: [{
            prompt: `Simplify ${pw(v, m)} ÷ ${pw(v, n)}.`,
            answer: ans, check: mono(1, { [v]: v.repeat(m).slice(n).length }),
            why: {
              [S(1)]: `Both powers are powers of ${v}, so the law applies.`,
              [S(2)]: `Subtract the indices: ${m} − ${n} = ${m - n}.`,
              [S(3)]: `The base stays ${v}, so ${v.repeat(m).length} ${v}'s take away ${v.repeat(n).length} leaves ${v}^${m - n}.`,
            },
            distractors: take(ans, [
              D(mono(1, { [v]: m + n }), M(1)),
              D(mono(1, { [v]: n - m }), M(3)),
              D(mono(m - n), M(4)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-index-one`, band: 'easy', kind: 'plain', wording: 'Simplify a lone letter',
      sample: (rng) => ({ v: rng.pick(LETTERS), m: rng.int(4, 9) }),
      build({ v, m }) {
        const ans = mono(1, { [v]: m - 1 });
        return {
          wording: 'Simplify a lone letter',
          parts: [{
            prompt: `Simplify ${pw(v, m)} ÷ ${v}.`,
            answer: ans, check: mono(1, { [v]: v.repeat(m).slice(1).length }),
            why: {
              [S(1)]: `${v} on its own is the same base, so the law applies.`,
              [S(2)]: `A letter on its own has index 1, so ${m} − 1 = ${m - 1}.`,
              [S(3)]: `The base stays ${v}, so the answer is ${pw(v, m - 1)}.`,
            },
            distractors: take(ans, [
              D(mono(1, { [v]: m }), M(2)),
              D(mono(1, { [v]: m + 1 }), M(1)),
              D(mono(m - 1), M(4)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-evaluate`, band: 'easy', kind: 'plain', wording: 'Evaluate',
      sample: (rng) => ({ ...rng.pick(EVALUABLE.filter((x) => x.n >= 2)) }),
      build({ base, m, n }) {
        const ans = rat(power(base, m - n));
        return {
          wording: 'Evaluate',
          parts: [{
            prompt: `Evaluate ${base}^${m} ÷ ${base}^${n}.`,
            answer: ans, check: rat(power(base, m) / power(base, n)),
            why: {
              [S(1)]: `Both powers are powers of ${base}, so the law applies.`,
              [S(2)]: `Subtract the indices: ${m} − ${n} = ${m - n}, so the answer is ${base}^${m - n}.`,
              [S(3)]: `${base}^${m} = ${power(base, m)} and ${base}^${n} = ${power(base, n)}, and ${power(base, m)} ÷ ${power(base, n)} = ${power(base, m - n)}.`,
            },
            distractors: take(ans, [
              D(rat(power(base, m + n)), M(1)),
              D(rat(1, power(base, m - n)), M(3)),
              D(rat(m - n), M(4)),
            ]),
          }],
        };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-coefficients`, band: 'standard', kind: 'plain', wording: 'Simplify with a number in front',
      sample: (rng) => { const c2 = rng.int(2, 6), k = rng.int(2, 4); return { v: rng.pick(LETTERS), c1: c2 * k, c2, k, m: rng.int(4, 9), n: rng.int(1, 3) }; },
      build({ v, c1, c2, k, m, n }) {
        const ans = mono(k, { [v]: m - n });
        return {
          wording: 'Simplify with a number in front',
          parts: [{
            prompt: `Simplify ${c1}${pw(v, m)} ÷ ${c2}${pw(v, n)}.`,
            answer: ans, check: mono(c1 / c2, { [v]: v.repeat(m).slice(n).length }),
            why: {
              [S(1)]: `Both terms carry ${v}, so the law applies to the letters.`,
              [S(2)]: `Letters: ${m} − ${n} = ${m - n}. Numbers: ${c1} ÷ ${c2} = ${k}.`,
              [S(3)]: `Keep the base and the new number in front: ${k}${pw(v, m - n)}.`,
            },
            distractors: take(ans, [
              D(mono(k, { [v]: m + n }), M(1)),
              D(mono(k, { [v]: n - m }), M(3)),
              D(mono(k), M(4)),
              ...(m % n === 0 ? [D(mono(k, { [v]: m / n }), M(2))] : []),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-different-bases`, band: 'standard', kind: 'plain', wording: 'Work out powers with different bases',
      sample: (rng) => ({ ...rng.pick(DIFFERENT) }),
      build({ b1, b2, m, n }) {
        const num = power(b1, m), den = power(b2, n);
        const ans = rat(num, den);
        let acc = rat(num);
        for (let i = 0; i < n; i++) acc = rat(acc.n, acc.d * b2); // divide by b2 once for each copy
        return {
          wording: 'Work out powers with different bases',
          parts: [{
            prompt: `Work out ${b1}^${m} ÷ ${b2}^${n}. Careful: the bases are different.`,
            answer: ans, check: acc,
            why: {
              [S(1)]: `The bases are different, so the index law does not apply. Work out each power on its own.`,
              [S(2)]: `${b1}^${m} = ${num} and ${b2}^${n} = ${den}, so the division is ${num} ÷ ${den}.`,
              [S(3)]: `${num} ÷ ${den} = ${ans.d === 1 ? ans.n : `${ans.n}/${ans.d}`}. Leave it as a fraction if it does not divide exactly.`,
            },
            distractors: take(ans, [
              D(rat(power(b1, m + n)), M(1)),
              D(rat(den, num), M(3)),
              D(rat(m - n), M(4)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-fraction-form`, band: 'standard', kind: 'plain', wording: 'Simplify a fraction of powers',
      sample: (rng) => { const c2 = rng.int(2, 6), k = rng.int(2, 5); return { v: rng.pick(['x', 'y', 'a']), c1: c2 * k, c2, k, m: rng.int(5, 11), n: rng.int(2, 4) }; },
      build({ v, c1, c2, k, m, n }) {
        const ans = mono(k, { [v]: m - n });
        return {
          wording: 'Simplify a fraction of powers',
          parts: [{
            prompt: `Simplify the fraction ${c1}${pw(v, m)} / ${c2}${pw(v, n)}. (Leave the answer as a single term.)`,
            answer: ans, check: mono(c1 / c2, { [v]: v.repeat(m).slice(n).length }),
            why: {
              [S(1)]: `The fraction has the same base, ${v}, on the top and the bottom.`,
              [S(2)]: `Top index minus bottom index: ${m} − ${n} = ${m - n}.`,
              [S(3)]: `The numbers in front divide as well: ${c1} ÷ ${c2} = ${k}, so the answer is ${k}${pw(v, m - n)}.`,
            },
            distractors: take(ans, [
              D(mono(k, { [v]: m + n }), M(1)),
              D(mono(k, { [v]: n - m }), M(3)),
              D(mono(k), M(4)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-find-index`, band: 'standard', kind: 'plain', wording: 'Find a missing index',
      sample: (rng) => ({ v: rng.pick(['a', 'x', 'p']), m: rng.int(7, 12), n: rng.int(2, 4) }),
      build({ v, m, n }) {
        const d = m - n;
        const ans = rat(n);
        return {
          wording: 'Find a missing index',
          parts: [{
            prompt: `Given that ${pw(v, m)} ÷ ${v}^n = ${pw(v, d)}, find the value of n.`,
            answer: ans, check: rat(span(0, m).filter((k) => m - k === d)[0]),
            why: {
              [S(1)]: `The bases are both ${v}, so the indices were subtracted to give ${d}.`,
              [S(2)]: `Work backwards: ${m} − n = ${d}, so n = ${m} − ${d} = ${n}.`,
              [S(3)]: `Check: ${m} − ${n} = ${d}. ✓`,
            },
            distractors: take(ans, [
              D(rat(m + d), M(1)),
              D(rat(d - m), M(3)),
            ]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-file-word`, band: 'standard', kind: 'word', wording: 'Share a file between phones',
      sample: (rng) => ({ m: rng.int(8, 12), n: rng.int(2, 4) }),
      build({ m, n }) {
        const ans = rat(power(2, m - n));
        return {
          wording: 'Share a file between phones',
          context: 'file-share',
          parts: [{
            prompt: `Imagine a computer file is 2^${m} KB. It is shared equally between 2^${n} phones. Work out how many KB each phone gets.`,
            answer: ans, check: rat(power(2, m) / power(2, n)),
            why: {
              [S(1)]: `Both amounts are powers of 2, so the same-base law can be used.`,
              [S(2)]: `Subtract the indices: ${m} − ${n} = ${m - n}, so each phone gets 2^${m - n} KB.`,
              [S(3)]: `2^${m - n} = ${power(2, m - n)} KB. Check: ${power(2, m - n)} × ${power(2, n)} = ${power(2, m)}.`,
            },
            distractors: take(ans, [
              D(rat(power(2, m + n)), M(1)),
              D(rat(1, power(2, m - n)), M(3)),
              D(rat(m - n), M(4)),
            ]),
          }],
        };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-simplify-value`, band: 'exam', kind: 'plain', wording: 'Simplify, then evaluate',
      sample: (rng) => { const c2 = rng.int(2, 4), k = rng.int(2, 4); return { v: rng.pick(['x', 'y', 'a', 'm']), c1: c2 * k, c2, k, m: rng.int(5, 7), n: rng.int(1, 3), at: rng.int(2, 3) }; },
      build({ v, c1, c2, k, m, n, at }) {
        const d = m - n;
        const ans = mono(k, { [v]: d });
        const val = k * power(at, d);
        let added = 0;
        for (let i = 0; i < k; i++) added += power(at, d); // add the power k times instead of multiplying
        return {
          wording: 'Simplify, then evaluate',
          parts: [
            {
              label: '(a)', marks: 2,
              prompt: `Simplify ${c1}${pw(v, m)} ÷ ${c2}${pw(v, n)}.`,
              answer: ans, check: mono(c1 / c2, { [v]: v.repeat(m).slice(n).length }),
              why: {
                [S(1)]: `Both terms carry ${v}, so the law applies to the letters.`,
                [S(2)]: `Letters: ${m} − ${n} = ${m - n}. Numbers: ${c1} ÷ ${c2} = ${k}.`,
                [S(3)]: `Keep the base and the number in front: ${k}${pw(v, d)}.`,
              },
              distractors: take(ans, [
                D(mono(k, { [v]: m + n }), M(1)),
                D(mono(k, { [v]: n - m }), M(3)),
                D(mono(k), M(4)),
              ]),
            },
            {
              label: '(b)', marks: 1,
              prompt: `Find the value of your answer to (a) when ${v} = ${at}.`,
              answer: rat(val), check: rat(added),
              why: {
                [S(1)]: `Put ${at} in place of ${v} in your answer to (a).`,
                [S(2)]: `First the power: ${at}^${d} = ${power(at, d)}.`,
                [S(3)]: `Then the number in front: ${k} × ${power(at, d)} = ${val}.`,
              },
              distractors: take(rat(val), [
                D(rat(k * power(at, m + n)), M(1)),
                D(rat(k, power(at, d)), M(3)),
              ]),
            },
            {
              label: '(c)', marks: 1,
              prompt: `Work out ${at}^${d}.`,
              answer: rat(power(at, d)), check: rat(power(at, m) / power(at, n)),
              why: {
                [S(1)]: `The index counts copies of ${at}, and the base is ${at}.`,
                [S(2)]: `${at}^${m} ÷ ${at}^${n} = ${at}^${d}, because the indices are subtracted.`,
                [S(3)]: `${power(at, m)} ÷ ${power(at, n)} = ${power(at, d)}.`,
              },
              distractors: take(rat(power(at, d)), [
                D(rat(power(at, m + n)), M(1)),
                D(rat(1, power(at, d)), M(3)),
                D(rat(d), M(4)),
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-power-then-value`, band: 'exam', kind: 'plain', wording: 'Write as a power, then work it out',
      sample: (rng) => { const base = rng.pick([2, 3, 5]); return { base, ...rng.pick(DIVISIBLE.filter((x) => x.m >= 4 && x.n >= 2 && power(base, x.m + x.n) <= 10000)) }; },
      build({ base, m, n }) {
        const ans = primes({ [base]: m - n });
        const value = power(base, m - n);
        return {
          wording: 'Write as a power, then work it out',
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: `Write ${base}^${m} ÷ ${base}^${n} as a single power of ${base}.`,
              answer: ans, check: primes({ [base]: leftCopies(m, n) }),
              why: {
                [S(1)]: `Both powers are powers of ${base}, so the law applies.`,
                [S(2)]: `Subtract the indices: ${m} − ${n} = ${m - n}.`,
                [S(3)]: `The base stays ${base}, so the answer is ${base}^${m - n}.`,
              },
              distractors: take(ans, [
                D(primes({ [base]: m + n }), M(1)),
                D(primes({ [base]: m / n }), M(2)),
              ]),
            },
            {
              label: '(b)', marks: 1,
              prompt: 'Work out the value of your answer to (a).',
              answer: rat(value), check: rat(power(base, m) / power(base, n)),
              why: {
                [S(1)]: `Your answer to (a) is a power of ${base}.`,
                [S(2)]: `${base}^${m} = ${power(base, m)} and ${base}^${n} = ${power(base, n)}.`,
                [S(3)]: `${power(base, m)} ÷ ${power(base, n)} = ${value}.`,
              },
              distractors: take(rat(value), [
                D(rat(power(base, m + n)), M(1)),
                D(rat(1, value), M(3)),
                D(rat(m - n), M(4)),
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-three-jobs`, band: 'exam', kind: 'plain', wording: 'Three jobs on one base',
      sample: (rng) => { const c2 = rng.int(2, 5), k = rng.int(2, 4); return { v: rng.pick(['a', 'x', 'y']), c1: c2 * k, c2, k, m: rng.int(8, 12), n: rng.int(2, 4) }; },
      build({ v, c1, c2, k, m, n }) {
        const d = m - n;
        return {
          wording: 'Three jobs on one base',
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: `Simplify ${pw(v, m)} ÷ ${v}.`,
              answer: mono(1, { [v]: m - 1 }), check: mono(1, { [v]: v.repeat(m).slice(1).length }),
              why: {
                [S(1)]: `${v} on its own is a power of ${v}, so the law applies.`,
                [S(2)]: `A letter on its own has index 1: ${m} − 1 = ${m - 1}.`,
                [S(3)]: `The base stays ${v}: the answer is ${pw(v, m - 1)}.`,
              },
              distractors: take(mono(1, { [v]: m - 1 }), [
                D(mono(1, { [v]: m }), M(2)),
                D(mono(1, { [v]: m + 1 }), M(1)),
                D(mono(m - 1), M(4)),
              ]),
            },
            {
              label: '(b)', marks: 2,
              prompt: `Simplify ${c1}${pw(v, m)} ÷ ${c2}${pw(v, n)}.`,
              answer: mono(k, { [v]: d }), check: mono(c1 / c2, { [v]: v.repeat(m).slice(n).length }),
              why: {
                [S(1)]: `Both terms carry ${v}, so the law applies to the letters.`,
                [S(2)]: `Letters: ${m} − ${n} = ${d}. Numbers: ${c1} ÷ ${c2} = ${k}.`,
                [S(3)]: `The base stays ${v}, so the answer is ${k}${pw(v, d)}.`,
              },
              distractors: take(mono(k, { [v]: d }), [
                D(mono(k, { [v]: m + n }), M(1)),
                D(mono(k, { [v]: n - m }), M(3)),
                D(mono(k), M(4)),
              ]),
            },
            {
              label: '(c)', marks: 1,
              prompt: `Given that ${pw(v, m)} ÷ ${v}^n = ${pw(v, d)}, find the value of n.`,
              answer: rat(n), check: rat(span(0, m).filter((x) => m - x === d)[0]),
              why: {
                [S(1)]: 'The bases are the same, so the indices were subtracted.',
                [S(2)]: `${m} − n = ${d}, so n = ${m} − ${d} = ${n}.`,
                [S(3)]: `Check: ${m} − ${n} = ${d}. ✓`,
              },
              distractors: take(rat(n), [
                D(rat(m + d), M(1)),
                D(rat(d - m), M(3)),
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-bacteria-word`, band: 'exam', kind: 'word', wording: 'Bacteria in a drop of milk',
      sample: (rng) => ({ ...rng.pick(HALVING) }),
      build({ m, n }) {
        const d = m - n;
        const ans = rat(power(2, d));
        return {
          wording: 'Bacteria in a drop of milk',
          context: 'milk-bacteria',
          stem: `Imagine a drop of milk holds 2^${m} bacteria. A drop of medicine is added, and every minute the number of bacteria is divided by 2^${n}.`,
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: 'Work out the number of bacteria left after one minute.',
              answer: ans, check: rat(power(2, m) / power(2, n)),
              why: {
                [S(1)]: 'Both amounts are powers of 2, so the same-base law applies.',
                [S(2)]: `Subtract the indices: ${m} − ${n} = ${d}, so 2^${d} are left.`,
                [S(3)]: `2^${d} = ${power(2, d)} bacteria.`,
              },
              distractors: take(ans, [
                D(rat(power(2, m + n)), M(1)),
                D(rat(1, power(2, d)), M(3)),
                D(rat(d), M(4)),
              ]),
            },
            {
              label: '(b)', marks: 1,
              prompt: 'Write the number of bacteria left after one minute as a power of 2.',
              answer: primes({ 2: d }), check: primes({ 2: leftCopies(m, n) }),
              why: {
                [S(1)]: 'Both amounts are powers of 2, so the same-base law applies.',
                [S(2)]: `The indices are subtracted: ${m} − ${n} = ${d}.`,
                [S(3)]: `The base stays 2, so the answer is 2^${d}.`,
              },
              distractors: take(primes({ 2: d }), [
                D(primes({ 2: m + n }), M(1)),
                D(primes({ 2: m / n }), M(2)),
              ]),
            },
          ],
        };
      },
    },
  ],
};

export default node;

