// POW-9.04 Law: multiply same base, add indices. Reference template module.
// answer = the straightforward calculation; check = an independent route (counting factors one by one).
import { rat, mono, primes } from '../lib/answers.js';

const N = 'POW-9.04';
const M = (n) => `${N}/m${n}`;
const LETTERS = ['a', 'p', 'x', 'y', 'm', 'k'];
// Number answers must be small enough to work out in the head.
const CAP = 125;
const span = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
const EVALUATE = [2, 3, 4, 5].flatMap((base) => span(1, 5).flatMap((m) => span(1, 5)
  .map((n) => ({ base, m, n })))).filter((x) => x.base ** (x.m + x.n) <= CAP);
const DIFFERENT_BASES = [2, 3, 5].flatMap((b1) => [2, 3, 5].filter((b2) => b2 !== b1).flatMap((b2) => span(1, 5).flatMap((m) => span(1, 5)
  .map((n) => ({ b1, b2, m, n }))))).filter((x) => x.b1 ** x.m * x.b2 ** x.n <= CAP);
const VALUE_AT = ['x', 'y'].flatMap((v) => span(2, 5).flatMap((c1) => span(2, 4).flatMap((c2) => span(1, 2).flatMap((m) => span(1, 2).flatMap((n) => span(2, 3)
  .map((at) => ({ v, c1, c2, m, n, at })))))))
  .filter((x) => x.c1 * x.c2 * x.at ** (x.m + x.n + 1) <= CAP);
const PHOTOS = span(2, 4).flatMap((a) => span(2, 4).map((b) => ({ a, b }))).filter((x) => 2 ** (x.a + x.b) <= CAP);
// A letter on its own is written without ^1.
const pw = (v, e) => (e === 1 ? v : `${v}^${e}`);

const node = {
  nodeId: N,
  steps: [`${N}/s1`, `${N}/s2`, `${N}/s3`],
  // Mistake map (node level). Every wrong answer below is produced by code from the numbers.
  mistakes: {
    [M(1)]: { id: M(1), did: 'multiplied the indices', step: `${N}/s2`, reveals: ['POW-9.03'], feedback: 'When the same base is multiplied, count all the copies. Add the indices.' },
    [M(2)]: { id: M(2), did: 'wrote the indices side by side', step: `${N}/s2`, reveals: ['POW-9.03'], feedback: 'Count the copies of the base in each power. Add the counts.' },
    [M(3)]: { id: M(3), did: 'turned the added index into a number in front', step: `${N}/s3`, reveals: ['POW-9.03'], feedback: 'The total count of copies is a small raised number, not a number in front.' },
    [M(4)]: { id: M(4), did: 'multiplied the bases', step: `${N}/s3`, reveals: [N], feedback: 'The base is the thing being repeated. It stays the same.' },
    [M(5)]: { id: M(5), did: 'read a power as base times index', step: `${N}/s3`, reveals: ['POW-9.03'], feedback: 'The index says how many copies of the base to multiply together. It is not base times index.' },
    [M(6)]: { id: M(6), did: 'combined different bases', step: `${N}/s1`, reveals: [N], feedback: 'The bases are different, so the law does not apply. Work out each power first.' },
    [M(7)]: { id: M(7), did: 'added the coefficients instead of multiplying', step: `${N}/s3`, reveals: ['ROOT-multiplication-facts'], feedback: 'The numbers in front are multiplied, not added.' },
    [M(8)]: { id: M(8), did: 'forgot that a letter on its own has index one', step: `${N}/s2`, reveals: ['POW-9.03'], feedback: 'A letter on its own has index one. Count it too.' },
    [M(9)]: { id: M(9), did: 'added the indices instead of subtracting to find the missing one', step: `${N}/s2`, reveals: [N], feedback: 'The indices on the left add up to the index on the right. Work backwards.' },
    [M(10)]: { id: M(10), did: 'used only one of the indices as the answer', step: `${N}/s2`, reveals: [N], feedback: 'Think about every index in the question. Is your answer only one of them?' },
    [M(11)]: { id: M(11), did: 'multiplied the total index by the known index', step: `${N}/s2`, reveals: [N], feedback: 'The indices add up, they are not multiplied.' },
    [M(12)]: { id: M(12), did: 'times-table slip in the multiplication', step: `${N}/s3`, reveals: ['ROOT-multiplication-facts'], feedback: 'Recheck the multiplication.' },
    [M(13)]: { id: M(13), did: 'added only two of the indices', step: `${N}/s2`, reveals: [N], feedback: 'There are three powers. Add all three indices.' },
    [M(14)]: { id: M(14), did: 'raised the coefficient and the letter together to the power', step: `${N}/s3`, reveals: ['POW-9.03'], feedback: 'Only the letter is raised to the power, not the number in front. Work out the power first, then multiply.' },
    [M(15)]: { id: M(15), did: 'combined the indices of one letter only', step: `${N}/s2`, reveals: [N], feedback: 'Each letter has its own count. Add the indices for each letter on its own.' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-single-power`, band: 'easy', kind: 'plain', wording: 'Write as a single power',
      sample: (rng) => ({ base: rng.pick([2, 3, 5, 7]), m: rng.int(2, 6), n: rng.int(2, 6) }),
      build({ base, m, n }) {
        const ans = primes({ [base]: m + n });
        let c = 0; for (let i = 0; i < m; i++) c++; for (let i = 0; i < n; i++) c++; // count the factors one by one
        return {
          wording: 'Write as a single power',
          parts: [{
            prompt: `Write ${base}^${m} × ${base}^${n} as a single power.`,
            answer: ans, check: primes({ [base]: c }),
            distractors: [
              { value: primes({ [base]: m * n }), mistake: M(1) },
              { value: primes({ [base * base]: m + n }), mistake: M(4) },
              { value: primes({ [base]: Number(`${m}${n}`) }), mistake: M(2) },
            ],
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-letters`, band: 'easy', kind: 'plain', wording: 'Simplify',
      sample: (rng) => ({ v: rng.pick(LETTERS), m: rng.int(2, 8), n: rng.int(2, 8) }),
      build({ v, m, n }) {
        const word = (v.repeat(m) + v.repeat(n)); // expand to letters, then count
        return {
          wording: 'Simplify',
          parts: [{
            prompt: `Simplify ${v}^${m} × ${v}^${n}.`,
            answer: mono(1, { [v]: m + n }), check: mono(1, { [v]: word.length }),
            distractors: [
              { value: mono(1, { [v]: m * n }), mistake: M(1) },
              { value: mono(1, { [v]: Number(`${m}${n}`) }), mistake: M(2) },
              { value: mono(m + n, { [v]: 1 }), mistake: M(3) },
            ],
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-evaluate`, band: 'easy', kind: 'plain', wording: 'Evaluate',
      // pick the base first so every base turns up about equally often
      sample: (rng) => { const base = rng.pick([2, 3, 4, 5]); return { ...rng.pick(EVALUATE.filter((x) => x.base === base)) }; },
      build({ base, m, n }) {
        let check = 1; for (let i = 0; i < m + n; i++) check *= base;
        return {
          wording: 'Evaluate',
          parts: [{
            prompt: `Evaluate ${base}^${m} × ${base}^${n}.`,
            answer: rat(base ** m * base ** n), check: rat(check),
            distractors: [
              { value: rat(base * (m + n)), mistake: M(5) },
              { value: rat(base ** (m * n)), mistake: M(1) },
              { value: rat((base * base) ** (m + n)), mistake: M(4) },
            ],
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-index-one`, band: 'easy', kind: 'plain', wording: 'Express as a single term',
      sample: (rng) => ({ v: rng.pick(LETTERS), n: rng.int(2, 7) }),
      build({ v, n }) {
        return {
          wording: 'Express as a single term',
          parts: [{
            prompt: `Express ${v} × ${v}^${n} as a single term.`,
            answer: mono(1, { [v]: n + 1 }), check: mono(1, { [v]: (v + v.repeat(n)).length }),
            distractors: [
              { value: mono(1, { [v]: n }), mistake: M(8) },
              { value: mono(1, { [v]: Number(`1${n}`) }), mistake: M(2) },
              { value: mono(n + 1, { [v]: 1 }), mistake: M(3) },
            ],
          }],
        };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-coefficients`, band: 'standard', kind: 'plain', wording: 'Simplify',
      sample: (rng) => ({ v: rng.pick(LETTERS), c1: rng.int(2, 9), c2: rng.int(2, 9), m: rng.int(2, 6), n: rng.int(2, 6) }),
      build({ v, c1, c2, m, n }) {
        let coef = 0; for (let i = 0; i < c2; i++) coef += c1; // repeated addition
        return {
          wording: 'Simplify',
          parts: [{
            prompt: `Simplify ${c1}${v}^${m} × ${c2}${v}^${n}.`,
            answer: mono(c1 * c2, { [v]: m + n }), check: mono(coef, { [v]: (v.repeat(m) + v.repeat(n)).length }),
            distractors: [
              { value: mono(c1 + c2, { [v]: m + n }), mistake: M(7) },
              { value: mono(c1 * c2, { [v]: m * n }), mistake: M(1) },
              { value: mono(c1 * c2, { [v]: Number(`${m}${n}`) }), mistake: M(2) },
            ],
          }],
        };
      },
    },
    {
      id: `${N}/t-std-three-powers`, band: 'standard', kind: 'plain', wording: 'Write as a single power',
      sample: (rng) => ({ base: rng.pick([2, 3, 5]), a: rng.int(1, 4), b: rng.int(2, 5), c: rng.int(2, 5) }),
      build({ base, a, b, c }) {
        return {
          wording: 'Write as a single power',
          parts: [{
            prompt: `Write ${base}^${a} × ${base}^${b} × ${base}^${c} as a single power of ${base}.`,
            answer: primes({ [base]: a + b + c }), check: primes({ [base]: [a, b, c].reduce((s, x) => s + x, 0) }),
            distractors: [
              { value: primes({ [base]: a * b * c }), mistake: M(1) },
              { value: primes({ [base]: a + b }), mistake: M(13) },
              { value: primes({ [base * base]: a + b + c }), mistake: M(4) },
            ],
          }],
        };
      },
    },
    {
      id: `${N}/t-std-different-bases`, band: 'standard', kind: 'plain', wording: 'Work out',
      sample: (rng) => ({ ...rng.pick(DIFFERENT_BASES) }),
      build({ b1, b2, m, n }) {
        const right = b1 ** m * b2 ** n;
        const slip = b1 ** m * (b2 ** n + 1) <= CAP ? b2 ** n + 1 : b2 ** n - 1; // one group too many, or too few
        let check = 1; for (let i = 0; i < m; i++) check *= b1; for (let i = 0; i < n; i++) check *= b2;
        return {
          wording: 'Work out',
          parts: [{
            prompt: `Work out ${b1}^${m} × ${b2}^${n}. Careful: the bases are different.`,
            answer: rat(right), check: rat(check),
            distractors: [
              { value: rat((b1 * b2) ** (m + n)), mistake: M(6) },
              { value: rat(b1 * m * b2 * n), mistake: M(5) },
              { value: rat(b1 ** m * slip), mistake: M(12) },
            ],
          }],
        };
      },
    },
    {
      id: `${N}/t-std-two-letters`, band: 'standard', kind: 'plain', wording: 'Simplify',
      sample: (rng) => { const [u, w] = rng.shuffle(LETTERS).slice(0, 2); return { u, w, c1: rng.int(2, 5), c2: rng.int(2, 5), a: rng.int(2, 5), b: rng.int(2, 5), c: rng.int(2, 5), d: rng.int(2, 5) }; },
      build({ u, w, c1, c2, a, b, c, d }) {
        const letters = (u.repeat(a) + w.repeat(b) + u.repeat(c) + w.repeat(d)).split('');
        const count = (L) => letters.filter((x) => x === L).length;
        return {
          wording: 'Simplify',
          parts: [{
            prompt: `Simplify ${c1}${u}^${a}${w}^${b} × ${c2}${u}^${c}${w}^${d}.`,
            answer: mono(c1 * c2, { [u]: a + c, [w]: b + d }), check: mono(c1 * c2, { [u]: count(u), [w]: count(w) }),
            distractors: [
              { value: mono(c1 * c2, { [u]: a * c, [w]: b * d }), mistake: M(1) },
              { value: mono(c1 + c2, { [u]: a + c, [w]: b + d }), mistake: M(7) },
              { value: mono(c1 * c2, { [u]: a + c, [w]: b }), mistake: M(15) },
            ],
          }],
        };
      },
    },
    {
      id: `${N}/t-std-area-word`, band: 'standard', kind: 'word', wording: 'Find the area',
      sample: (rng) => ({ v: rng.pick(['a', 'x', 'p']), c1: rng.int(2, 6), c2: rng.int(2, 6), m: rng.int(2, 4), n: rng.int(2, 4) }),
      build({ v, c1, c2, m, n }) {
        return {
          wording: 'Find the area',
          context: 'rectangle',
          parts: [{
            prompt: `A rectangle has length ${c1}${v}^${m} cm and width ${c2}${v}^${n} cm. Find its area in terms of ${v}. (Area = length × width. Leave out the units when you type.)`,
            answer: mono(c1 * c2, { [v]: m + n }), check: mono(c1 * c2, { [v]: [...Array(m + n)].length }),
            distractors: [
              { value: mono(c1 + c2, { [v]: m + n }), mistake: M(7) },
              { value: mono(c1 * c2, { [v]: m * n }), mistake: M(1) },
              { value: mono(c1 * c2, { [v]: Number(`${m}${n}`) }), mistake: M(2) },
            ],
          }],
        };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-simplify-find-n`, band: 'exam', kind: 'plain', wording: 'Simplify, then find n',
      sample: (rng) => ({ v: rng.pick(['y', 'x', 'a']), c1: rng.int(2, 4), c2: rng.int(2, 4), m: rng.int(2, 4), n: rng.int(2, 4), p: rng.int(2, 4), q: rng.int(6, 12) }),
      build({ v, c1, c2, m, n, p, q }) {
        const miss = q - p;
        return {
          wording: 'Simplify, then find n',
          parts: [
            {
              label: '(a)', marks: 2,
              prompt: `Simplify ${c1}${v}^${m} × ${c2}${v}^${n} × ${v}.`,
              answer: mono(c1 * c2, { [v]: m + n + 1 }), check: mono(c1 * c2, { [v]: [m, n, 1].reduce((s, x) => s + x, 0) }),
              distractors: [
                { value: mono(c1 * c2, { [v]: m + n }), mistake: M(8) },
                { value: mono(c1 + c2, { [v]: m + n + 1 }), mistake: M(7) },
                { value: mono(c1 * c2, { [v]: m * n }), mistake: M(1) },
              ],
            },
            {
              label: '(b)', marks: 1,
              prompt: `Given that 2^n × 2^${p} = 2^${q}, find the value of n.`,
              answer: rat(miss), check: rat([...Array(q).keys()].filter((k) => k + p === q)[0]),
              distractors: [
                { value: rat(q + p), mistake: M(9) },
                { value: rat(q), mistake: M(10) },
                { value: rat(q * p), mistake: M(11) },
              ],
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-value-at`, band: 'exam', kind: 'plain', wording: 'Simplify, then evaluate',
      sample: (rng) => ({ ...rng.pick(VALUE_AT) }),
      build({ v, c1, c2, m, n, at }) {
        const k = m + n + 1;
        let check = c1 * c2; for (let i = 0; i < k; i++) check *= at;
        return {
          wording: 'Simplify, then evaluate',
          parts: [
            {
              label: '(a)', marks: 2,
              prompt: `Simplify ${c1}${pw(v, m)} × ${c2}${pw(v, n)} × ${v}.`,
              answer: mono(c1 * c2, { [v]: k }), check: mono(c1 * c2, { [v]: (v.repeat(m) + v.repeat(n) + v).length }),
              distractors: [
                { value: mono(c1 * c2, { [v]: m + n }), mistake: M(8) },
                { value: mono(c1 + c2, { [v]: k }), mistake: M(7) },
                { value: mono(c1 * c2, { [v]: m * n }), mistake: M(1) },
              ],
            },
            {
              label: '(b)', marks: 1,
              prompt: `Find the value of your answer to (a) when ${v} = ${at}.`,
              answer: rat(c1 * c2 * at ** k), check: rat(check),
              distractors: [
                { value: rat(c1 * c2 * at * k), mistake: M(5) },
                { value: rat((c1 * c2 * at) ** k), mistake: M(14) },
                { value: rat(c1 * c2 * at ** k + at), mistake: M(12) },
              ],
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-photos-word`, band: 'exam', kind: 'word', wording: 'Write as a single power, then work out',
      sample: (rng) => ({ ...rng.pick(PHOTOS) }),
      build({ a, b }) {
        let check = 1; for (let i = 0; i < a + b; i++) check *= 2;
        return {
          wording: 'Write as a single power, then work out',
          context: 'photos',
          stem: `A photo on a phone takes up 2^${a} KB of memory. A folder holds 2^${b} photos of this size.`,
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: 'Write the total memory used by the folder as a single power of 2.',
              answer: primes({ 2: a + b }), check: primes({ 2: [...Array(a).keys(), ...Array(b).keys()].length }),
              distractors: [
                { value: primes({ 2: a * b }), mistake: M(1) },
                { value: primes({ 4: a + b }), mistake: M(4) },
                { value: primes({ 2: a }), mistake: M(10) },
              ],
            },
            {
              label: '(b)', marks: 1,
              prompt: 'Work out the total memory in KB.',
              answer: rat(2 ** (a + b)), check: rat(check),
              distractors: [
                { value: rat(2 * (a + b)), mistake: M(5) },
                { value: rat(2 ** (a * b)), mistake: M(1) },
                { value: rat(4 ** (a + b)), mistake: M(4) },
              ],
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-three-terms`, band: 'exam', kind: 'plain', wording: 'Express as a single term',
      sample: (rng) => ({ v: rng.pick(['a', 'p', 'm']), c1: rng.int(2, 4), c2: rng.int(2, 3), c3: rng.int(2, 3), m: rng.int(1, 4), n: rng.int(2, 4), k: rng.int(2, 4) }),
      build({ v, c1, c2, c3, m, n, k }) {
        return {
          wording: 'Express as a single term',
          parts: [{
            marks: 3,
            prompt: `Express ${c1}${v}^${m} × ${c2}${v}^${n} × ${c3}${v}^${k} as a single term in its simplest form.`,
            answer: mono(c1 * c2 * c3, { [v]: m + n + k }), check: mono(c1 * c2 * c3, { [v]: (v.repeat(m) + v.repeat(n) + v.repeat(k)).length }),
            distractors: [
              { value: mono(c1 + c2 + c3, { [v]: m + n + k }), mistake: M(7) },
              { value: mono(c1 * c2 * c3, { [v]: m * n * k }), mistake: M(1) },
              { value: mono(c1 * c2 * c3, { [v]: m + n }), mistake: M(13) },
            ],
          }],
        };
      },
    },
  ],
};

// Number-filled why line for step s2 (add the indices), written from the same numbers the question was built from.
// Only templates whose answer index really is the sum shown get one; the others keep the step's plain line.
const SUM_OF = {
  [`${N}/t-easy-single-power`]: ({ m, n }) => [m, n],
  [`${N}/t-easy-letters`]: ({ m, n }) => [m, n],
  [`${N}/t-easy-evaluate`]: ({ m, n }) => [m, n],
  [`${N}/t-easy-index-one`]: ({ n }) => [1, n],
  [`${N}/t-std-coefficients`]: ({ m, n }) => [m, n],
  [`${N}/t-std-three-powers`]: ({ a, b, c }) => [a, b, c],
  [`${N}/t-std-area-word`]: ({ m, n }) => [m, n],
  [`${N}/t-exam-three-terms`]: ({ m, n, k }) => [m, n, k],
};
for (const tpl of node.templates) {
  const sum = SUM_OF[tpl.id];
  if (!sum) continue;
  const build = tpl.build;
  tpl.build = (params) => {
    const out = build(params);
    const xs = sum(params);
    out.parts[0].why = { [`${N}/s2`]: `You added the indices: ${xs.join(' + ')} = ${xs.reduce((s, x) => s + x, 0)}.` };
    return out;
  };
}

export default node;
