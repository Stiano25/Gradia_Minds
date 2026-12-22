// FRAC-8.01 Reciprocals of whole numbers and mixed numbers; product with reciprocal is 1.
// answer = flip the improper fraction; check = 1 divided by the number, worked as a rational division (and the product must be 1).
import { rat } from '../lib/answers.js';

const N = 'FRAC-8.01';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function take(answer, cands, n = 3) {
  const out = [];
  for (const c of cands) {
    if (same(c.value, answer)) continue;
    if (out.some((o) => same(o.value, c.value))) continue;
    out.push(c);
    if (out.length === n) break;
  }
  return out;
}
const rot = (arr, k) => arr.map((_, i) => arr[(i + k) % arr.length]);

// exact rational helpers for the independent checks
const mulR = (a, b) => rat(a.n * b.n, a.d * b.d);
const divR = (a, b) => rat(a.n * b.d, a.d * b.n);
const addR = (a, b) => rat(a.n * b.d + b.n * a.d, a.d * b.d);

// an operand is { w, n, d }: whole part, top, bottom. A whole number k is { w: k, n: 0, d: 1 }.
const show = ({ w, n, d }) => (n === 0 ? `${w}` : w ? `${w} ${n}/${d}` : `${n}/${d}`);
const whole = (k) => ({ w: k, n: 0, d: 1 });
const isMixed = (o) => o.w > 0 && o.n > 0;
const topOf = (o) => o.w * o.d + o.n; // improper top
const valueOf = (o) => rat(topOf(o), o.d);

// Number-filled why lines, written from the same number the question was built from.
const pair = (r) => (r.d === 1 ? `${r.n}` : `${r.n}/${r.d}`); // a rational as it is typed
const flipped = (o) => `${o.d}/${topOf(o)}`;
// A reciprocal: write the number as one fraction (s1 when it is mixed), then flip it (s2).
const mixedTxt = (r) => (r.d === 1 ? `${r.n}` : `${Math.floor(r.n / r.d)} ${r.n % r.d}/${r.d}`);
const recipWhy = (op) => {
  const up = rat(op.d, topOf(op)); // the reciprocal itself (op.d / topOf(op))
  const asMixed = up.n > up.d ? `, which is ${mixedTxt(up)}` : '';
  return {
    ...(isMixed(op)
      ? { [S(1)]: `You changed ${show(op)} into ${topOf(op)}/${op.d} before flipping it.` }
      : { [S(1)]: op.w ? `You wrote ${show(op)} as one fraction: ${topOf(op)}/${op.d}.` : `You kept it as one fraction: ${op.n} on top of ${op.d}.` }),
    [S(2)]: isMixed(op)
      ? `${show(op)} = ${topOf(op)}/${op.d}. Flip it the right way up: ${flipped(op)}${asMixed}.`
      : `You flipped ${topOf(op)}/${op.d} the right way up: ${flipped(op)}${asMixed}.`,
    [S(3)]: `Check: ${isMixed(op) ? `${topOf(op)}/${op.d}` : show(op)} × ${flipped(op)} = 1.`,
  };
};
// A number written as an improper fraction: whole × bottom, then add the top (s1).
// s2, s3 and s4 are left out here: the part only asks for the improper fraction, so nothing
// is flipped, no product with 1 is checked, and nothing is divided by the number.
const improperWhy = (op) => (op.w
  ? { [S(1)]: `You counted the pieces in ${show(op)}: ${op.w} × ${op.d} = ${op.w * op.d}, then added ${op.n} to get ${topOf(op)}/${op.d}.` }
  : { [S(1)]: `You kept it as one fraction: ${op.n} on top of ${op.d}.` });
function fracOp(rng, ds, minTop = 1, w = 0) {
  for (let i = 0; i < 300; i++) {
    const d = rng.pick(ds);
    const n = rng.int(minTop, d - 1);
    if (n >= 1 && gcd(n, d) === 1) return { w, n, d };
  }
  return { w, n: 1, d: ds[0] };
}

// reciprocal of an operand, with its wrong answers
// divide: true when the question really divides one by the number, so the last step applies.
function recipPart(op, prompt, extra = {}, { divide = false } = {}) {
  const ans = rat(op.d, topOf(op));
  const v = addR(rat(op.w), rat(op.n, op.d));
  const check = divR(rat(1), v);
  if (!same(mulR(ans, valueOf(op)), rat(1))) throw new Error('product with the reciprocal is not 1');
  let cands;
  if (isMixed(op)) {
    cands = rot([
      { value: rat(op.d, op.n), mistake: M(1) },
      { value: valueOf(op), mistake: M(2) },
      { value: rat(op.d, op.w * op.n + op.d), mistake: M(3) },
      { value: rat(op.d, op.w + op.n), mistake: M(4) },
      { value: rat(-topOf(op), op.d), mistake: M(5) },
    ], (op.w + op.n + op.d) % 5);
  } else {
    cands = [
      { value: valueOf(op), mistake: M(2) },
      { value: rat(-topOf(op), op.d), mistake: M(5) },
    ];
  }
  const why = recipWhy(op);
  // s4 only applies when the question really divides: a plain "write the reciprocal" divides nothing
  if (divide) why[S(4)] = `Dividing 1 by ${show(op)} is multiplying by its reciprocal, ${flipped(op)}.`;
  return { ...extra, prompt, answer: ans, check, why, distractors: take(ans, cands) };
}

// first ÷ second, worked as first × reciprocal of second, with its wrong answers
function divPart(first, second, prompt, extra = {}) {
  const f = valueOf(first), s = valueOf(second);
  const ans = mulR(f, rat(second.d, topOf(second)));
  const check = divR(f, s);
  const cands = [
    { value: mulR(f, s), mistake: M(6) },
    { value: mulR(rat(first.d, topOf(first)), s), mistake: M(7) },
  ];
  if (isMixed(second)) cands.push({ value: mulR(f, rat(second.d, second.n)), mistake: M(1) });
  const why = {
    ...(isMixed(second)
      ? { [S(1)]: `You turned ${show(second)} into ${topOf(second)}/${second.d} before flipping it.` }
      : { [S(1)]: `You kept ${show(second)} as one fraction: ${topOf(second)}/${second.d}.` }),
    [S(2)]: `You flipped ${topOf(second)}/${second.d} upside down to ${flipped(second)}.`,
    [S(3)]: `Check the flip: ${topOf(second)}/${second.d} × ${flipped(second)} = 1.`,
    [S(4)]: `You flipped only ${show(second)} and multiplied: ${show(first)} × ${flipped(second)} = ${pair(ans)}.`,
  };
  return { ...extra, prompt, answer: ans, check, why, distractors: take(ans, cands) };
}

// a number written as an improper fraction (the first step of the method)
function improperPart(op, prompt, extra = {}) {
  const ans = rat(topOf(op), op.d);
  const check = addR(rat(op.w), rat(op.n, op.d));
  const cands = [
    { value: rat(op.w * op.n + op.d, op.d), mistake: M(3) },
    { value: rat(op.w + op.n, op.d), mistake: M(4) },
  ];
  return { ...extra, prompt, answer: ans, check, why: improperWhy(op), distractors: take(ans, cands) };
}

const NAMES = ['Grace', 'David', 'Sarah', 'Peter', 'Ruth', 'Daniel', 'Mary', 'James'];
// mixed numbers with a small top once improper, so a whole number of items divides cleanly
const SMALL_MIXED = [
  { w: 1, n: 1, d: 2 }, { w: 1, n: 1, d: 4 }, { w: 2, n: 1, d: 2 }, { w: 1, n: 3, d: 4 },
  { w: 2, n: 1, d: 4 }, { w: 1, n: 2, d: 3 }, { w: 1, n: 1, d: 3 }, { w: 2, n: 2, d: 3 },
];

export default {
  displayStyle: 'mixed',
  nodeId: N,
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: { id: M(1), did: 'flipped only the fraction part and dropped the whole number', step: S(1), reveals: ['ROOT-mixed-numbers-to-improper-fractions'], feedback: 'A number bigger than one has a reciprocal smaller than one. Write the mixed number as one fraction first.' },
    [M(2)]: { id: M(2), did: 'did not flip the number', step: S(2), reveals: ['FRAC-7.07'], feedback: 'That is the same number again. Flip it, so the top and bottom swap places.' },
    [M(3)]: { id: M(3), did: 'built the improper fraction wrongly: multiplied the whole number by the top, then added the bottom', step: S(1), reveals: ['ROOT-mixed-numbers-to-improper-fractions'], feedback: 'Count the pieces. Multiply the whole number by the bottom, then add the top.' },
    [M(4)]: { id: M(4), did: 'added the whole number to the top, then flipped', step: S(1), reveals: ['FRAC-7.06'], feedback: 'Each whole is made of many pieces. Multiply the whole number by the bottom, then add the top.' },
    [M(5)]: { id: M(5), did: 'wrote the opposite (the negative) instead of the reciprocal', step: S(2), reveals: ['FRAC-7.07'], feedback: 'The opposite changes the sign. The reciprocal flips the fraction. Which one gives one when you multiply it by the number?' },
    [M(6)]: { id: M(6), did: 'multiplied by the number itself instead of its reciprocal', step: S(4), reveals: ['FRAC-7.07'], feedback: 'To divide, multiply by the reciprocal. Flip the number you divide by first.' },
    [M(7)]: { id: M(7), did: 'flipped the number being divided instead of the number divided by', step: S(4), reveals: ['FRAC-7.07'], feedback: 'Only the number you divide by is flipped. Leave the first number as it is.' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-whole`, band: 'easy', kind: 'plain', wording: 'Write down the reciprocal of',
      sample: (rng) => ({ k: rng.int(2, 15) }),
      build({ k }) {
        return { wording: 'Write down the reciprocal of', parts: [recipPart(whole(k), `Write down the reciprocal of ${k}.`)] };
      },
    },
    {
      id: `${N}/t-easy-fraction`, band: 'easy', kind: 'plain', wording: 'Find the reciprocal of',
      sample: (rng) => ({ x: fracOp(rng, [3, 4, 5, 7, 8, 9], 2) }),
      build({ x }) {
        return { wording: 'Find the reciprocal of', parts: [recipPart(x, `Find the reciprocal of ${show(x)}.`)] };
      },
    },
    {
      id: `${N}/t-easy-product`, band: 'easy', kind: 'plain', wording: 'What number multiplied by _ gives 1',
      sample: (rng) => ({ x: rng.int(0, 1) ? whole(rng.int(2, 12)) : { w: 0, n: 1, d: rng.int(2, 12) } }),
      build({ x }) {
        return { wording: 'What number multiplied by _ gives 1', parts: [recipPart(x, `What number multiplied by ${show(x)} gives 1?`)] };
      },
    },
    {
      id: `${N}/t-easy-mixed-form`, band: 'easy', kind: 'plain', wording: 'Give the answer as a mixed number',
      sample: (rng) => ({ x: fracOp(rng, [3, 4, 5, 7, 8, 9, 10], 2) }),
      build({ x }) {
        return { wording: 'Give the answer as a mixed number', parts: [recipPart(x, `Find the reciprocal of ${show(x)}. Give your answer as a mixed number.`)] };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-mixed`, band: 'standard', kind: 'plain', wording: 'Write down the reciprocal of',
      sample: (rng) => ({ x: fracOp(rng, [2, 3, 4, 5, 6, 7, 8, 9], 1, rng.int(1, 5)) }),
      build({ x }) {
        return { wording: 'Write down the reciprocal of', parts: [recipPart(x, `Write down the reciprocal of ${show(x)}.`)] };
      },
    },
    {
      id: `${N}/t-std-inverse`, band: 'standard', kind: 'plain', wording: 'Find the multiplicative inverse of',
      sample: (rng) => ({ x: fracOp(rng, [3, 4, 5, 6, 7, 8], 1, rng.int(2, 6)) }),
      build({ x }) {
        return { wording: 'Find the multiplicative inverse of', parts: [recipPart(x, `Find the multiplicative inverse of ${show(x)}.`)] };
      },
    },
    {
      id: `${N}/t-std-product`, band: 'standard', kind: 'plain', wording: 'What number multiplied by _ gives 1',
      sample: (rng) => ({ x: fracOp(rng, [2, 3, 4, 5, 6, 7, 8, 9], 1, rng.int(1, 4)) }),
      build({ x }) {
        return { wording: 'What number multiplied by _ gives 1', parts: [recipPart(x, `What number multiplied by ${show(x)} gives 1?`)] };
      },
    },
    {
      id: `${N}/t-std-one-divided`, band: 'standard', kind: 'plain', wording: 'Find 1 divided by',
      sample: (rng) => ({ x: fracOp(rng, [3, 4, 5, 6, 7, 8, 9], 1, rng.int(1, 3)) }),
      build({ x }) {
        return { wording: 'Find 1 divided by', parts: [recipPart(x, `Find 1 divided by ${show(x)}.`, {}, { divide: true })] };
      },
    },
    {
      id: `${N}/t-std-divide-whole`, band: 'standard', kind: 'plain', wording: 'Work out',
      sample: (rng) => ({ k: rng.int(2, 12), x: fracOp(rng, [2, 3, 4, 5], 1, rng.int(1, 3)) }),
      build({ k, x }) {
        return { wording: 'Work out', parts: [divPart(whole(k), x, `Work out ${k} ÷ ${show(x)}.`)] };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-hence-divide`, band: 'exam', kind: 'plain', wording: 'Write down the reciprocal of',
      sample: (rng) => ({ x: fracOp(rng, [2, 3, 4, 5, 6, 7, 8, 9], 1, rng.int(1, 4)), k: rng.int(2, 12) }),
      build({ x, k }) {
        return {
          wording: 'Write down the reciprocal of',
          parts: [
            recipPart(x, `Write down the reciprocal of ${show(x)}.`, { label: '(a)', marks: 2 }),
            divPart(whole(k), x, `Use your answer to (a) to work out ${k} ÷ ${show(x)}.`, { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-three-parts`, band: 'exam', kind: 'plain', wording: 'Write as an improper fraction',
      sample: (rng) => ({
        x: fracOp(rng, [3, 4, 5, 6, 7, 8], 1, rng.int(2, 5)),
        y: fracOp(rng, [3, 4, 5, 7, 8], 2),
      }),
      build({ x, y }) {
        return {
          wording: 'Write as an improper fraction',
          parts: [
            improperPart(x, `Write ${show(x)} as an improper fraction.`, { label: '(a)', marks: 1 }),
            recipPart(x, `Write down the reciprocal of ${show(x)}.`, { label: '(b)', marks: 1 }),
            divPart(y, x, `Use your answers to work out ${show(y)} ÷ ${show(x)}.`, { label: '(c)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-printer-word`, band: 'exam', kind: 'word', wording: 'How long does it take',
      sample: (rng) => {
        const x = rng.pick(SMALL_MIXED);
        return { name: rng.pick(NAMES), x, k: topOf(x) * rng.int(1, 2) };
      },
      build({ name, x, k }) {
        return {
          wording: 'How long does it take',
          context: 'printer',
          stem: `${name}'s printer prints ${show(x)} pages every second. (Leave out the units when you type.)`,
          parts: [
            recipPart(x, 'How many seconds does it take to print 1 page?', { label: '(a)', marks: 2 }, { divide: true }),
            divPart(whole(k), x, `Use your answer to (a) to find how many seconds it takes to print ${k} pages.`, { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-cloth-word`, band: 'exam', kind: 'word', wording: 'How many can be made',
      sample: (rng) => {
        const x = rng.pick(SMALL_MIXED);
        return { name: rng.pick(NAMES), x, k: topOf(x) * rng.int(1, 2) };
      },
      build({ name, x, k }) {
        return {
          wording: 'How many can be made',
          context: 'cloth',
          stem: `${name} has ${k} metres of cloth. One dress needs ${show(x)} metres of cloth. (Leave out the units when you type.)`,
          parts: [
            recipPart(x, `Write down the reciprocal of ${show(x)}.`, { label: '(a)', marks: 2 }),
            divPart(whole(k), x, `Use your answer to (a) to find how many dresses ${name} can make.`, { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
  ],
};
