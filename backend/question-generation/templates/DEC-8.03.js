// DEC-8.03 Change a recurring decimal to a fraction.
// answer = the exact fraction, found by the lesson's two-line subtraction, e.g. 0.(45) = 45/99 = 5/11.
// check  = the same value built another way (whole + pre/10^L + block/(10^L(10^R-1))), and the fraction is
//          expanded back to digits to prove it really is the bracketed string. All three must agree.
// Hand-written like WHL-7.03 (no `pending` flag), so concept-brain/lessons/build-modules.js skips it.
import { rat } from '../lib/answers.js';

const N = 'DEC-8.03';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

const G = (a, b) => (b === 0 ? a : G(b, a % b));
const add = (a, b) => rat(a.n * b.d + b.n * a.d, a.d * b.d);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function take(answer, list, n = 3) {
  const out = [];
  for (const c of list) {
    if (!c || same(c.value, answer)) continue;
    if (out.some((o) => same(o.value, c.value))) continue;
    out.push(c);
    if (out.length === n) break;
  }
  return out;
}
const rotated = (list, k) => list.map((_, i) => list[(i + k) % list.length]);

const showEx = (whole, pre, rep) => `${whole}.${pre}(${rep})`;

// ---- route 1: two lines, 10^L(10^R)x − 10^L x (the lesson's method) ----
// Returns the fraction before simplifying, so a mistake can use the raw 45/99 shape.
function algebra(whole, pre, rep) {
  const L = pre.length;
  const R = rep.length;
  const preN = pre ? Number(pre) : 0;
  const repN = rep ? Number(rep) : 0;
  const head = whole * 10 ** (L + R) + preN * 10 ** R + repN; // the bigger line, tail included
  const tail = whole * 10 ** L + preN;                        // the smaller line
  return { n: head - tail, d: 10 ** L * (10 ** R - 1) };
}

// ---- route 2: build the value from its parts ----
function byParts(whole, pre, rep) {
  let v = rat(whole);
  if (pre) v = add(v, rat(Number(pre), 10 ** pre.length));
  if (rep) v = add(v, rat(Number(rep), 10 ** pre.length * (10 ** rep.length - 1)));
  return v;
}

// ---- route 3: expand the fraction back to digits and look at the string ----
function digitsOf(r, n = 18) {
  let x = r.n % r.d;
  let out = '';
  for (let i = 0; i < n && x !== 0; i += 1) {
    x *= 10;
    out += Math.floor(x / r.d);
    x %= r.d;
  }
  return out;
}

function solve(whole, pre, rep) {
  const a = algebra(whole, pre, rep);
  const answer = rat(a.n, a.d);
  const check = byParts(whole, pre, rep);
  if (answer.n !== check.n || answer.d !== check.d) {
    throw new Error(`${N}: ${showEx(whole, pre, rep)} gives ${a.n}/${a.d} one way and ${check.n}/${check.d} another`);
  }
  const digits = digitsOf(answer);
  const want = (pre + rep.repeat(3)).slice(0, digits.length);
  if (rep && !digits.startsWith(want)) {
    throw new Error(`${N}: ${showEx(whole, pre, rep)} is ${answer.n}/${answer.d}, which starts 0.${digits}`);
  }
  return { raw: { n: a.n, d: a.d }, answer, check };
}


// Every wrong answer the pool may use, each tied to a named mistake.
// rot keeps the later mistakes in play (otherwise the first three would always win).
function wrongFor(whole, pre, rep, rot = 0) {
  const L = pre.length;
  const R = rep.length;
  const a = algebra(whole, pre, rep);
  const g = G(a.n, a.d) || 1;
  const late = R >= 2 ? algebra(whole, pre + rep.slice(0, R - 1), rep.slice(R - 1)) : null;
  const list = [
    // the decimal read as if it stopped after the digits shown
    { value: rat(whole * 10 ** (L + R) + Number(`${pre}${rep}`), 10 ** (L + R)), mistake: M(1) },
    // one nine whatever the length of the block
    { value: rat(a.n, 10 ** L * 9), mistake: M(2) },
    // one nine too many
    { value: rat(a.n, 10 ** L * (10 ** (R + 1) - 1)), mistake: M(3) },
    // top divided but the bottom left alone
    { value: rat(a.n / g, a.d), mistake: M(4) },
    // the fraction turned upside down
    { value: rat(a.d, a.n), mistake: M(5) },
    // only the last digit of the block read as the repeating part
    late ? { value: rat(late.n, late.d), mistake: M(6) } : null,
  ];
  return rotated(list, rot % list.length);
}

// The why lines for this question, one per step, keyed by step id (the player shows the
// line of whichever step the child got stuck on). Every number comes from this question.
function fracWhy(whole, pre, rep, step) {
  const L = pre.length;
  const R = rep.length;
  const lines = {
    [S(1)]: `You called ${showEx(whole, pre, rep)} x and counted ${R} digit${R === 1 ? '' : 's'} in the repeat.`,
    [S(2)]: L
      ? `You multiplied by ${10 ** L} and by ${10 ** (L + R)}, so the repeating parts lined up.`
      : `${R} digit${R === 1 ? ' repeats' : 's repeat'}, so you multiplied by ${10 ** R}. Then the repeating parts line up.`,
    [S(3)]: `${10 ** (L + R)}x - ${10 ** L === 1 ? '' : 10 ** L}x = ${10 ** L * (10 ** R - 1)}x, so the repeating part cancelled.`,
    [S(4)]: `You solved for x and wrote the fraction in its simplest form.`,
  };
  if (!lines[step]) throw new Error(`${N}: no why line for step ${step}`);
  return lines;
}

// One part: the exact fraction for a bracketed decimal, checked three ways.
function fracPart(whole, pre, rep, prompt, opts = {}) {
  const { answer, check } = solve(whole, pre, rep);
  const distractors = take(answer, wrongFor(whole, pre, rep, opts.rot ?? 0));
  if (distractors.length < 2) throw new Error(`${N}: too few wrong answers for ${showEx(whole, pre, rep)}`);
  return {
    label: null,
    prompt,
    ...(opts.marks !== undefined ? { marks: opts.marks } : {}),
    ...(opts.why ? { why: fracWhy(whole, pre, rep, opts.why) } : {}),
    answer,
    check,
    distractors,
  };
}

const pick = (rng, list) => list[rng.int(0, list.length - 1)];

// Three ways of asking, so the pool does not repeat one instruction.
const ASK = [
  (e) => `Write ${e} as a fraction in its simplest form.`,
  (e) => `Express the recurring decimal ${e} as a fraction.`,
  (e) => `Convert ${e} to a fraction. Do not use a calculator.`,
];

// Blocks that already give a fraction in its simplest form, and blocks that still need simplifying.
const ONE = ['1', '2', '4', '5', '7', '8'];
const NEEDS = ['3', '6'];
const TWO = ['09', '12', '15', '18', '21', '24', '27', '30', '36', '42', '45', '48', '51', '54', '57', '63', '72', '81', '84', '90'];
const LATE = [['1', '6'], ['1', '3'], ['2', '7'], ['3', '8'], ['4', '5'], ['5', '9'], ['6', '7'], ['8', '3']];
const LATE2 = [['1', '45'], ['2', '36'], ['5', '18'], ['1', '09'], ['7', '27']];


const ex0 = (pre, rep) => showEx(0, pre, rep);

export default {
  nodeId: N,
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: {
      id: M(1),
      did: 'treated the recurring decimal as if it stopped after the digits shown',
      step: S(2),
      reveals: ['DEC-7.01'],
      feedback: 'A decimal that stops is over 100 (or over 10). This one goes on for ever, so it is bigger than that. Multiply by 100 and subtract.',
    },
    [M(2)]: {
      id: M(2),
      did: 'divided by 9 whatever the length of the repeating block',
      step: S(2),
      reveals: [N],
      feedback: 'Count the digits in the block. One digit gives 10 − 1 = 9, two digits give 100 − 1 = 99, not 9.',
    },
    [M(3)]: {
      id: M(3),
      did: 'used one nine too many for the block',
      step: S(3),
      reveals: [N],
      feedback: 'How many x are left after the subtraction? 100x − x = 99x, whatever the digits in the block.',
    },
    [M(4)]: {
      id: M(4),
      did: 'divided the top of the fraction but left the bottom as it was',
      step: S(4),
      reveals: ['ROOT-fractions-simplify-fractions'],
      feedback: 'The fraction is right but half-simplified. Whatever you divide the top by, divide the bottom by the same number.',
    },
    [M(5)]: {
      id: M(5),
      did: 'turned the fraction upside down',
      step: S(4),
      reveals: ['LINEQ-7.02'],
      feedback: 'That fraction is bigger than 1, but a proper recurring decimal is less than 1. Solve the line properly: x = the number left over ÷ the nines.',
    },
    [M(6)]: {
      id: M(6),
      did: 'thought only the last digit of the block repeats',
      step: S(1),
      reveals: ['DEC-8.02'],
      feedback: 'Look at the pattern again: the whole block comes round, not just its last digit. Which digits repeat together?',
    },
  },
  templates: [
    {
      id: 'e-one', band: 'easy', kind: 'plain', context: null,
      wording: 'Write as a fraction',
      sample(rng) { return { rep: pick(rng, ONE), w: rng.int(0, 2) }; },
      build(p) { return { parts: [fracPart(0, '', p.rep, ASK[p.w](ex0('', p.rep)), { why: S(2), rot: p.w })] }; },
    },
    {
      id: 'e-simplest', band: 'easy', kind: 'plain', context: null,
      wording: 'Give the answer in its simplest form',
      sample(rng) { return { rep: pick(rng, NEEDS) }; },
      build(p) {
        return {
          parts: [fracPart(0, '', p.rep, `Write ${ex0('', p.rep)} as a fraction in its simplest form.`, { why: S(4), rot: 1 })],
        };
      },
    },
    {
      id: 'e-two', band: 'easy', kind: 'plain', context: null,
      wording: 'Two digits in the block',
      sample(rng) { return { rep: pick(rng, TWO), w: rng.int(0, 2) }; },
      build(p) { return { parts: [fracPart(0, '', p.rep, ASK[p.w](ex0('', p.rep)), { why: S(3), rot: 2 + p.w })] }; },
    },
    {
      id: 'e-word-screen', band: 'easy', kind: 'word', context: 'screen',
      wording: 'A screen shows a recurring decimal',
      sample(rng) { return { rep: pick(rng, ['3', '6', '2', '4', '5', '7', '1', '8']) }; },
      build(p) {
        const ex = ex0('', p.rep);
        return {
          stem: `Imagine a computer screen shows the number ${ex}, and the digits after the point never stop.`,
          context: 'screen',
          parts: [fracPart(0, '', p.rep, `Write ${ex} as a fraction in its simplest form.`, { why: S(2), rot: 3 })],
        };
      },
    },

    {
      id: 's-late', band: 'standard', kind: 'plain', context: null,
      wording: 'A digit that does not repeat comes first',
      sample(rng) { const k = pick(rng, LATE); return { pre: k[0], rep: k[1], w: rng.int(0, 2) }; },
      build(p) { return { parts: [fracPart(0, p.pre, p.rep, ASK[p.w](ex0(p.pre, p.rep)), { why: S(1), rot: p.w })] }; },
    },
    {
      id: 's-late2', band: 'standard', kind: 'plain', context: null,
      wording: 'Two digits repeat after a lead digit',
      sample(rng) { const k = pick(rng, LATE2); return { pre: k[0], rep: k[1], w: rng.int(0, 2) }; },
      build(p) { return { parts: [fracPart(0, p.pre, p.rep, ASK[p.w](ex0(p.pre, p.rep)), { why: S(2), rot: 1 + p.w })] }; },
    },
    {
      id: 's-improper', band: 'standard', kind: 'plain', context: null,
      wording: 'More than one whole, improper fraction',
      sample(rng) { return { whole: rng.int(1, 3), rep: pick(rng, ['18', '27', '36', '45', '63', '72']) }; },
      build(p) {
        const ex = showEx(p.whole, '', p.rep);
        return { parts: [fracPart(p.whole, '', p.rep, `Write ${ex} as an improper fraction.`, { why: S(4), rot: 2 })] };
      },
    },
    {
      id: 's-pair', band: 'standard', kind: 'plain', context: null,
      wording: 'One digit in the block, then two',
      sample(rng) { return { a: pick(rng, ['2', '4', '7']), b: pick(rng, TWO) }; },
      build(p) {
        return {
          parts: [
            fracPart(0, '', p.a, `(a) Write ${ex0('', p.a)} as a fraction in its simplest form.`, { why: S(1), rot: 3 }),
            fracPart(0, '', p.b, `(b) Now write ${ex0('', p.b)} as a fraction in its simplest form.`, { why: S(3), rot: 4 }),
          ],
        };
      },
    },
    {
      id: 's-word-tank', band: 'standard', kind: 'word', context: 'tank',
      wording: 'A pump filling a tank',
      sample(rng) { return { rep: pick(rng, TWO) }; },
      build(p) {
        const ex = ex0('', p.rep);
        return {
          stem: `Imagine a pump fills ${ex} of a tank every hour.`,
          context: 'tank',
          parts: [fracPart(0, '', p.rep, `Write ${ex} as a fraction in its simplest form.`, { why: S(3), rot: 5 })],
        };
      },
    },
    {
      id: 'x-three', band: 'exam', kind: 'plain', context: null,
      wording: 'Hence: one digit, then a nought, then a lead digit',
      sample(rng) { return { d: pick(rng, ['3', '6', '2', '4', '5', '7', '8']) }; },
      build(p) {
        return {
          parts: [
            fracPart(0, '', p.d, `(a) Write ${ex0('', p.d)} as a fraction in its simplest form.`, { why: S(1), marks: 2, rot: 0 }),
            fracPart(0, '0', p.d, `(b) Hence write ${ex0('0', p.d)} as a fraction.`, { why: S(2), marks: 1, rot: 1 }),
            fracPart(0, '1', p.d, `(c) Hence write ${ex0('1', p.d)} as a fraction in its simplest form.`, { why: S(3), marks: 1, rot: 2 }),
          ],
        };
      },
    },
    {
      id: 'x-late', band: 'exam', kind: 'plain', context: null,
      wording: 'Two different recurring decimals',
      sample(rng) { const a = pick(rng, LATE); const b = pick(rng, LATE2); return { a, b }; },
      build(p) {
        return {
          parts: [
            fracPart(0, p.a[0], p.a[1], `(a) Write ${ex0(p.a[0], p.a[1])} as a fraction in its simplest form.`, { why: S(1), marks: 2, rot: 1 }),
            fracPart(0, p.b[0], p.b[1], `(b) Write ${ex0(p.b[0], p.b[1])} as a fraction in its simplest form.`, { why: S(2), marks: 2, rot: 2 }),
          ],
        };
      },
    },
    {
      id: 'x-whole', band: 'exam', kind: 'plain', context: null,
      wording: 'Whole numbers, improper fractions',
      sample(rng) {
        const a = { whole: pick(rng, [1, 2]), rep: pick(rng, TWO) };
        let b = { whole: pick(rng, [2, 3]), rep: pick(rng, TWO) };
        for (let i = 0; i < 6 && b.rep === a.rep; i += 1) b = { whole: pick(rng, [2, 3]), rep: pick(rng, TWO) };
        return { a, b };
      },
      build(p) {
        return {
          parts: [
            fracPart(p.a.whole, '', p.a.rep, `(a) Write ${showEx(p.a.whole, '', p.a.rep)} as an improper fraction.`, { why: S(4), marks: 2, rot: 3 }),
            fracPart(p.b.whole, '', p.b.rep, `(b) Write ${showEx(p.b.whole, '', p.b.rep)} as an improper fraction.`, { why: S(4), marks: 2, rot: 4 }),
          ],
        };
      },
    },
    {
      id: 'x-word-laps', band: 'exam', kind: 'word', context: 'laps',
      wording: 'Lap after lap on the same stretch',
      sample(rng) { return { block: pick(rng, ['45', '18', '36', '27']) }; },
      build(p) {
        const ex = ex0('', p.block);
        const late = ex0(p.block[0], p.block[1]);
        return {
          stem: `Imagine Baraka runs the same stretch of track again and again, so the fraction of a lap he has run grows 0.${p.block}, 0.${p.block}${p.block}, ...`,
          context: 'laps',
          parts: [
            fracPart(0, '', p.block, `(a) Write ${ex} as a fraction in its simplest form.`, { why: S(3), marks: 2, rot: 5 }),
            fracPart(0, p.block[0], p.block[1], `(b) On the next lap Baraka has covered 0.${p.block[0]} of a lap and then the ${p.block[1]} repeats from there, giving ${late}. Write ${late} as a fraction in its simplest form.`, { why: S(1), marks: 2, rot: 0 }),
          ],
        };
      },
    },
  ],
};
