// DEC-8.02 Change a fraction to a recurring decimal.
// answer = the digits of the division with a bracket round the repeat only, e.g. 5/6 = 0.8(3).
// check  = the same digits found a second way (shortest period in the digit string), so both routes must agree.
// Hand-written like WHL-7.03 (no `pending` flag), so concept-brain/lessons/build-modules.js skips it.
import { rat, text } from '../lib/answers.js';

const N = 'DEC-8.02';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

const G = (a, b) => (b === 0 ? a : G(b, a % b));
const frac = (p, q) => `${p}/${q}`;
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

// ---- route 1: divide, watching the remainders (the lesson's method) ----
// { whole, pre, rep }: the digits before the repeat and the block that repeats.
function byRemainders(p, q) {
  const whole = Math.floor(p / q);
  const seen = new Map();
  const digits = [];
  let r = p % q;
  let start = null;
  while (r !== 0 && start === null) {
    if (seen.has(r)) { start = seen.get(r); break; }
    seen.set(r, digits.length);
    r *= 10;
    digits.push(Math.floor(r / q));
    r %= q;
  }
  const all = digits.join('');
  return start === null
    ? { whole, pre: all, rep: '' }
    : { whole, pre: all.slice(0, start), rep: all.slice(start) };
}

const showEx = ({ whole, pre, rep }) => {
  if (rep) return `${whole}.${pre}(${rep})`;
  return pre ? `${whole}.${pre}` : String(whole);
};

// The value the bracketed string stands for, as an exact fraction. It must come back as p/q.
function exRat({ whole, pre, rep }) {
  const L = pre.length;
  const R = rep.length;
  const head = whole * 10 ** L + (pre ? Number(pre) : 0);
  if (!R) return rat(head, 10 ** L);
  return rat(head * (10 ** R - 1) + Number(rep), 10 ** L * (10 ** R - 1));
}

// ---- route 2: the digits as a string, looking for the shortest block that repeats ----
function byDigits(p, q, n = 30) {
  const whole = Math.floor(p / q);
  let r = p % q;
  let out = '';
  for (let i = 0; i < n && r !== 0; i += 1) {
    r *= 10;
    out += Math.floor(r / q);
    r %= q;
  }
  for (let L = 0; L <= out.length; L += 1) {
    for (let R = 1; L + 2 * R <= out.length; R += 1) {
      let ok = true;
      for (let i = L; i < out.length && ok; i += 1) if (out[i] !== out[L + ((i - L) % R)]) ok = false;
      if (ok) return { whole, pre: out.slice(0, L), rep: out.slice(L, L + R) };
    }
  }
  return { whole, pre: out, rep: '' };
}

// Every wrong answer the pool may use, each tied to a named mistake.
// rot keeps the later mistakes in play (otherwise the first three would always win).
function wrongFor(p, q, rot = 0) {
  const { whole, pre, rep } = byRemainders(p, q);
  const flip = byRemainders(q, p);
  const inside = pre || (rep ? rep[0] : '');
  const list = [
    { value: text(`${whole}.${pre}${rep}`), mistake: M(1) },        // cut the digits off, no bracket
    { value: text(`${whole}.(${pre}${rep})`), mistake: M(2) },      // bracket round every digit after the point
    { value: text(`${whole}.(${rep})`), mistake: M(3) },            // lost the digits before the repeat
    { value: text(`${whole}.(${inside})`), mistake: M(4) },         // bracket round a digit that does not repeat
    { value: text(showEx(flip)), mistake: M(5) },                   // bottom ÷ top
    { value: text(`${whole}.${p}${q}`), mistake: M(6) },            // top and bottom either side of the point
  ];
  return rotated(list, rot % list.length);
}

// The why lines for this question, one per step, keyed by step id (the player shows the
// line of whichever step the child got stuck on). Every number comes from this question.
function recurWhy(p, q, step) {
  const { pre, rep } = byRemainders(p, q);
  const block = rep || pre;
  const lines = {
    [S(1)]: `You divided ${p} by ${q} and wrote down each remainder.`,
    [S(2)]: `You stopped when a remainder came back, so ${block} repeats.`,
    [S(3)]: pre
      ? `You bracketed only ${block} and kept ${pre} in front.`
      : `You bracketed the whole block ${block}, since every digit after the point repeats.`,
    [S(4)]: `You checked ${q} for a prime factor other than 2 or 5.`,
  };
  if (!lines[step]) throw new Error(`${N}: no why line for step ${step}`);
  return lines;
}

// One part: the recurring decimal for p/q, checked two ways.
function recurPart(p, q, prompt, opts = {}) {
  const ex = byRemainders(p, q);
  const want = rat(p, q);
  const back = exRat(ex);
  if (back.n !== want.n || back.d !== want.d) throw new Error(`${N}: ${showEx(ex)} is not ${frac(p, q)}`);
  const answer = text(showEx(ex));
  const check = text(showEx(byDigits(p, q)));
  const distractors = take(answer, wrongFor(p, q, opts.rot ?? 0));
  if (distractors.length < 2) throw new Error(`${N}: too few wrong answers for ${frac(p, q)}`);
  return {
    label: null,
    prompt,
    ...(opts.marks !== undefined ? { marks: opts.marks } : {}),
    ...(opts.why ? { why: recurWhy(p, q, opts.why) } : {}),
    answer,
    check,
    distractors,
  };
}

const NAMES = ['Baraka', 'Chebet', 'Otieno', 'Mwende', 'Wanjiku', 'Achieng', 'Kiptoo', 'Njeri', 'Amina', 'Zawadi'];
const pick = (rng, list) => list[rng.int(0, list.length - 1)];

// Three ways of asking, so the pool does not repeat one instruction.
const ASK = [
  (f) => `Write ${f} as a recurring decimal.`,
  (f) => `Change ${f} to a recurring decimal.`,
  (f) => `Express ${f} in decimal form, with a bracket round the digits that repeat.`,
];

// p/q in its simplest form, with q having a prime factor other than 2 or 5, so the division never stops.
function sampleFrac(rng, { qs, improper = false }) {
  const q = pick(rng, qs);
  const opts = [];
  for (let r = 1; r < q; r += 1) if (G(r, q) === 1) opts.push(r);
  const r = opts[rng.int(0, opts.length - 1)];
  if (improper) return { p: rng.int(1, 3) * q + r, q };
  return { p: r, q };
}

export default {
  nodeId: N,
  displayStyle: 'decimal',
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: {
      id: M(1),
      did: 'stopped dividing and wrote the digits seen, with no bracket',
      step: S(3),
      reveals: [N],
      feedback: 'That is a rounded copy, not the value. Multiply it by the bottom and you will not get the top back. The repeating digits go in a bracket.',
    },
    [M(2)]: {
      id: M(2),
      did: 'put every digit after the point inside the bracket',
      step: S(2),
      reveals: [N],
      feedback: 'Not every digit repeats. Look down the remainders: the repeat starts where a remainder you have already seen comes back.',
    },
    [M(3)]: {
      id: M(3),
      did: 'lost the digits that come before the repeat',
      step: S(3),
      reveals: [N],
      feedback: 'Your bracket swallows the start of the number. The digits before the repeat come from the remainders before the first one that comes back.',
    },
    [M(4)]: {
      id: M(4),
      did: 'put the bracket round a digit that does not repeat',
      step: S(2),
      reveals: [N],
      feedback: 'That digit appears once and is gone. Find the remainder that comes back, and bracket the digits after it.',
    },
    [M(5)]: {
      id: M(5),
      did: 'divided the bottom by the top',
      step: S(1),
      reveals: ['DEC-8.01'],
      feedback: 'A proper fraction is less than 1. Divide the top by the bottom, not the bottom by the top.',
    },
    [M(6)]: {
      id: M(6),
      did: 'put the top and the bottom either side of a point',
      step: S(1),
      reveals: ['DEC-7.01'],
      feedback: 'That is the top and the bottom written side by side. Divide the top by the bottom instead.',
    },
  },
  templates: [
    {
      id: 'e-single', band: 'easy', kind: 'plain', context: null,
      wording: 'Write as a recurring decimal',
      sample(rng) { const s = sampleFrac(rng, { qs: [3, 3, 9, 9, 9] }); return { p: s.p, q: s.q, w: rng.int(0, 2) }; },
      build(p) { return { parts: [recurPart(p.p, p.q, ASK[p.w](frac(p.p, p.q)), { why: S(2), rot: p.p + p.q })] }; },
    },
    {
      id: 'e-pre', band: 'easy', kind: 'plain', context: null,
      wording: 'Change to a recurring decimal, repeat starts later',
      sample(rng) { const s = sampleFrac(rng, { qs: [6, 6, 12, 12] }); return { p: s.p, q: s.q, w: rng.int(0, 2) }; },
      build(p) { return { parts: [recurPart(p.p, p.q, ASK[p.w](frac(p.p, p.q)), { why: S(3), rot: p.p + 1 })] }; },
    },
    {
      id: 'e-express', band: 'easy', kind: 'plain', context: null,
      wording: 'Express in decimal form with a bracket',
      sample(rng) { const s = sampleFrac(rng, { qs: [9, 9, 11] }); return { p: s.p, q: s.q }; },
      build(p) { return { parts: [recurPart(p.p, p.q, ASK[2](frac(p.p, p.q)), { why: S(3), rot: 2 })] }; },
    },
    {
      id: 'e-word-chapatis', band: 'easy', kind: 'word', context: 'chapatis',
      wording: 'Chapatis shared among friends',
      sample(rng) { const s = sampleFrac(rng, { qs: [3, 6, 9] }); return { p: s.p, q: s.q }; },
      build(p) {
        return {
          stem: `Imagine ${p.p} chapatis are shared equally among ${p.q} friends, so each friend gets ${frac(p.p, p.q)} of a chapati.`,
          context: 'chapatis',
          parts: [recurPart(p.p, p.q, 'Write the share one friend gets as a recurring decimal.', { why: S(3), rot: 0 })],
        };
      },
    },
    {
      id: 's-two', band: 'standard', kind: 'plain', context: null,
      wording: 'Two digits repeat',
      sample(rng) { const s = sampleFrac(rng, { qs: [11, 11, 33] }); return { p: s.p, q: s.q, w: rng.int(0, 2) }; },
      build(p) { return { parts: [recurPart(p.p, p.q, ASK[p.w](frac(p.p, p.q)), { why: S(2), rot: p.p })] }; },
    },
    {
      id: 's-late', band: 'standard', kind: 'plain', context: null,
      wording: 'Repeat starts after two digits',
      sample(rng) { const s = sampleFrac(rng, { qs: [12, 18, 22, 24] }); return { p: s.p, q: s.q, w: rng.int(0, 2) }; },
      build(p) { return { parts: [recurPart(p.p, p.q, ASK[p.w](frac(p.p, p.q)), { why: S(3), rot: 1 })] }; },
    },
    {
      id: 's-improper', band: 'standard', kind: 'plain', context: null,
      wording: 'More than one whole, then the repeat',
      sample(rng) { const s = sampleFrac(rng, { qs: [3, 6, 9], improper: true }); return { p: s.p, q: s.q, w: rng.int(0, 2) }; },
      build(p) { return { parts: [recurPart(p.p, p.q, ASK[p.w](frac(p.p, p.q)), { why: S(1), rot: 2 })] }; },
    },
    {
      id: 's-prime-check', band: 'standard', kind: 'plain', context: null,
      wording: 'Check the bottom, then divide',
      sample(rng) { const s = sampleFrac(rng, { qs: [7, 14, 15, 21] }); return { p: s.p, q: s.q }; },
      build(p) { return { parts: [recurPart(p.p, p.q, `Write ${frac(p.p, p.q)} as a recurring decimal.`, { why: S(4), rot: 0 })] }; },
    },
    {
      id: 's-word-laps', band: 'standard', kind: 'word', context: 'laps',
      wording: 'Laps at a steady pace',
      sample(rng) { const s = sampleFrac(rng, { qs: [3, 6, 9, 11] }); return { p: s.p, q: s.q, who: pick(rng, NAMES) }; },
      build(p) {
        const k = 5;
        return {
          stem: `Imagine ${p.who} jogs at a steady pace and finishes a whole lap in ${p.q} minutes.`,
          context: 'laps',
          parts: [
            recurPart(1, p.q, `(a) Write the fraction of a lap ${p.who} covers in one minute as a recurring decimal.`, { why: S(2) }),
            recurPart(k, p.q, `(b) Write the fraction of a lap ${p.who} covers in ${k} minutes as a recurring decimal.`, { why: S(2), rot: 1 }),
          ],
        };
      },
    },
    {
      id: 'x-hence', band: 'exam', kind: 'plain', context: null,
      wording: 'Hence: one share, then more shares',
      sample(rng) { return { q: pick(rng, [6, 6, 12]), k: pick(rng, [5, 7, 11]) }; },
      build(p) {
        return {
          parts: [
            recurPart(1, p.q, `(a) Change ${frac(1, p.q)} to a recurring decimal.`, { why: S(1), marks: 2, rot: 0 }),
            recurPart(p.k, p.q, `(b) Hence write ${frac(p.k, p.q)} as a recurring decimal.`, { why: S(2), marks: 2, rot: 1 }),
          ],
        };
      },
    },
    {
      id: 'x-eleven', band: 'exam', kind: 'plain', context: null,
      wording: 'Elevenths: two different tops',
      sample(rng) { const k = pick(rng, [[2, 3], [4, 5], [6, 7], [8, 9], [7, 4], [3, 8]]); return { a: k[0], b: k[1] }; },
      build(p) {
        return {
          parts: [
            recurPart(p.a, 11, `(a) Write ${frac(p.a, 11)} as a recurring decimal.`, { why: S(2), marks: 2, rot: 0 }),
            recurPart(p.b, 11, `(b) Write ${frac(p.b, 11)} as a recurring decimal.`, { why: S(2), marks: 2, rot: 1 }),
          ],
        };
      },
    },
    {
      id: 'x-improper', band: 'exam', kind: 'plain', context: null,
      wording: 'Improper fraction, then one whole more',
      sample(rng) { const s = sampleFrac(rng, { qs: [3, 6, 9], improper: true }); return { p: s.p, q: s.q }; },
      build(p) {
        return {
          parts: [
            recurPart(p.p, p.q, `(a) Write ${frac(p.p, p.q)} as a recurring decimal.`, { why: S(1), marks: 2, rot: 0 }),
            recurPart(p.p + p.q, p.q, `(b) Write ${frac(p.p + p.q, p.q)} as a recurring decimal.`, { why: S(1), marks: 2, rot: 2 }),
          ],
        };
      },
    },
    {
      id: 'x-twist', band: 'exam', kind: 'plain', context: null,
      wording: 'Two different bottoms',
      sample(rng) {
        const a = sampleFrac(rng, { qs: [3, 6, 9, 11] });
        let b = sampleFrac(rng, { qs: [6, 7, 12, 15, 18] });
        for (let i = 0; i < 6 && b.p === a.p && b.q === a.q; i += 1) b = sampleFrac(rng, { qs: [6, 7, 12, 15, 18] });
        return { a: [a.p, a.q], b: [b.p, b.q] };
      },
      build(p) {
        return {
          parts: [
            recurPart(p.a[0], p.a[1], `(a) Write ${frac(p.a[0], p.a[1])} as a recurring decimal.`, { why: S(3), marks: 2, rot: 1 }),
            recurPart(p.b[0], p.b[1], `(b) Write ${frac(p.b[0], p.b[1])} as a recurring decimal.`, { why: S(3), marks: 2, rot: 2 }),
          ],
        };
      },
    },
  ],
};


