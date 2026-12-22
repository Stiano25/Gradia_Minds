// DEC-8.05 Round to a given number of significant figures.
// A figure count is a place in disguise: sf figures of a number whose first significant figure sits
// at 10^e means rounding at the (sf - 1 - e)th decimal place, so every part stores both
// round: { nearest: 10^(e-sf+1) } and exact, which is what the player needs to spot a rounding slip.
// answer = integer arithmetic (half up, away from zero); check = the same rounding by carrying digits.
// Hand-written like WHL-7.03 (no `pending` flag), so concept-brain/lessons/build-modules.js skips it.
import { rat } from '../lib/answers.js';

const N = 'DEC-8.05';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

const pow10 = (p) => (p >= 0 ? 10 ** p : Number(`1e${p}`)); // 10 ** -4 is 0.00009999999999999999 on some engines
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

// ---- a decimal is { n, p }: the value n / 10^p (p may be negative for tens, hundreds, thousands) ----
const digitsOf = (n, p) => String(n).padStart(p + 1, '0');
const dec = (n, p) => {
  if (p < 0) return String(n * pow10(-p));
  const s = digitsOf(n, p);
  return p === 0 ? s : `${s.slice(0, s.length - p)}.${s.slice(s.length - p)}`;
};
const valueOf = (n, p) => Number(dec(n, p));
// a rounded value is { m, k }: the value m / 10^k
const rv = (m, k) => (k >= 0 ? rat(m, pow10(k)) : rat(m * pow10(-k)));

// The power of ten of the first significant figure: 4068/10^6 = 0.004068 starts at 10^-3.
function firstFigPow(n, p) {
  const s = digitsOf(n, p);
  const intLen = s.length - p;
  for (let i = 0; i < s.length; i++) if (s[i] !== '0') return intLen - 1 - i;
  return null;
}

// Round n / 10^p to k decimal places (k may be negative: nearest 10, 100, ...).
// Half up, and away from zero when the number is negative.
function roundAt(n, p, k) {
  const drop = p - k;
  if (drop <= 0) return { m: n * pow10(-drop), k };
  const q = pow10(drop);
  const a = Math.abs(n);
  const m = Math.floor(a / q) + ((a % q) * 2 >= q ? 1 : 0);
  return { m: n < 0 ? -m : m, k };
}
// The same rounding, done by writing the kept digits and carrying 1 (9 becomes 0, carry to the left).
function roundByCarry(n, p, k) {
  const drop = p - k;
  if (drop <= 0) return { m: n * pow10(-drop), k };
  const s = digitsOf(Math.abs(n), p);
  const kept = s.slice(0, s.length - drop).split('');
  if (Number(s[s.length - drop]) >= 5) {
    let i = kept.length - 1;
    for (; i >= 0; i--) {
      if (kept[i] !== '9') { kept[i] = String(Number(kept[i]) + 1); break; }
      kept[i] = '0';
    }
    if (i < 0) kept.unshift('1');
  }
  const m = Number(kept.join(''));
  return { m: n < 0 ? -m : m, k };
}
// The kept digits with the rest cut off: never rounded up.
function cutAt(n, p, k) {
  const q = pow10(p - k);
  const a = Math.abs(n);
  const m = Math.floor(a / q);
  return { m: n < 0 ? -m : m, k };
}

// Number-filled why lines for the four steps, worked out from the question's own number.
// `fig` is the first figure that is not zero, `kept` is the number written with only the kept
// figures (4500000) and `ans` is the answer with the same figures and the zeros filled in (4600000).
function sigWhy(n0, p0, sf) {
  const n = p0 < 0 ? n0 * pow10(-p0) : n0;   // a whole number to tens or hundreds: write it out first
  const p = p0 < 0 ? 0 : p0;
  const s = digitsOf(Math.abs(n), p);
  const e = firstFigPow(n, p);
  const k = sf - 1 - e;
  const drop = p - k;
  const fig = s[s.length - p - 1 - e];
  const kept = dec(Number(s.slice(0, s.length - drop)), k);
  const ans = dec(roundAt(n, p, k).m, k); // keeps trailing zeros: 3 s.f. of 4.0098 is 4.01, 2 s.f. is 4.0
  const decider = s[s.length - drop];
  return {
    [S(1)]: `The first figure that is not zero was the ${fig}.`,
    [S(2)]: `You counted ${sf} figure${sf === 1 ? '' : 's'} from that ${fig} and kept ${kept}.`,
    [S(3)]: Number(decider) >= 5
      ? `The next figure ${decider} is 5 or more, so ${kept} went up to ${ans}.`
      : `The next figure ${decider} is 4 or less, so ${kept} stayed as it was.`,
    [S(4)]: `You kept the place value, so ${ans} still has ${sf} figure${sf === 1 ? '' : 's'}.`,
  };
}

// ---- the named mistakes of this node, each computed from the question's own number ----
// k is the decimal place the wanted figure falls on, so k + 1 - sf is the place of the first figure.
function wrongSig(n, p, k, sf) {
  const below = valueOf(n, p) < 1;
  const out = {
    2: { value: rv(cutAt(n, p, k).m, k), dp: k, mistake: M(2) },              // right figures, never rounded up
    3: { value: rv(roundAt(n, p, k + 1).m, k + 1), dp: k + 1, mistake: M(3) },    // kept one figure too many
    5: { value: rv(roundAt(n, p, k + 1 - sf).m, k + 1 - sf), dp: k + 1 - sf, mistake: M(5) }, // kept only the first figure
  };
  const ans = rv(roundAt(n, p, k).m, k);
  // a zero lost while writing the answer: at the front below 1, at the end of a whole number
  if (below) out[4] = { value: rat(ans.n * 10, ans.d), dp: k - 1, mistake: M(4) };
  else if (k < 0) out[4] = { value: rat(ans.n, ans.d * 10), dp: k + 1, mistake: M(4) };
  // counting decimal places instead of significant figures: it only bites below 1, where 0.00 shows up
  if (below) out[1] = { value: rv(roundAt(n, p, sf).m, sf), dp: sf, mistake: M(1) };
  return out;
}

// A significant-figure part: the figure count, the nearest place it falls on, and the exact value.
function sigPart(n, p, sf, prompt, order, extra = {}) {
  const k = sf - 1 - firstFigPow(n, p);
  const answer = rv(roundAt(n, p, k).m, k);
  return {
    ...extra,
    prompt,
    round: { nearest: pow10(-k) },
    dp: k,
    exact: valueOf(n, p),
    answer,
    check: rv(roundByCarry(n, p, k).m, k),
    // A "Hence ..." part carries on from the rounding above, so it keeps the step lines only.
    // The exception is a "Hence ..." part that counts significant figures of its own answer
    // ("Hence write your answer to (a) to 1 s.f."): that is a fresh rounding, so the lines are filled.
    ...(/\bHence\b/.test(prompt) && !/\bsignificant figures?\b/.test(prompt) ? {} : { why: sigWhy(n, p, sf) }),
    distractors: take(answer, order.map((id) => wrongSig(n, p, k, sf)[id])),
  };
}

// The same mistakes carried through a "hence work out N times your answer" part.
const timesAll = (f, cands) =>
  cands.map((c) => (c ? { value: rat(c.value.n * f, c.value.d), dp: c.dp, mistake: c.mistake } : null));

function timesPart(n, p, sf, f, prompt, extra = {}) {
  const k = sf - 1 - firstFigPow(n, p);
  const answer = rv(f * roundAt(n, p, k).m, k);
  return {
    ...extra,
    prompt,
    answer,
    dp: k,
    check: rv(f * roundByCarry(n, p, k).m, k),
    distractors: take(answer, timesAll(f, [2, 4, 3, 5, 1].map((id) => wrongSig(n, p, k, sf)[id]))),
  };
}

// ---- sampling ----
// A decimal for a significant-figure question: intLen digits before the point (0 = 0.something),
// frac after it, with `lead` forced digits after the point. mode picks what the next figure does:
// 'up' (5 or more), 'down' (4 or less) or 'any'. Rejected unless rounding to sf figures really drops
// something and the answer keeps every figure it was asked for.
function sampleSig(rng, intLen, frac, lead, sf, mode, fallback) {
  for (let i = 0; i < 400; i++) {
    const d = [];
    if (intLen > 0) {
      d.push(rng.int(1, 9));
      for (let j = 1; j < intLen; j++) d.push(rng.int(0, 9));
    }
    const tail = [...lead];
    while (tail.length < frac) tail.push(rng.int(0, 9));
    const all = intLen > 0 ? [...d, ...tail] : tail;
    const n = Number(all.join(''));
    const p = frac;
    if (!(n > 0)) continue;
    const e = firstFigPow(n, p);
    if (e === null) continue;
    const k = sf - 1 - e;
    const drop = p - k;
    if (drop <= 0) continue;                                 // the figures asked for are the whole number
    if (n % pow10(drop) === 0) continue;                     // already a whole number of steps: nothing to round
    const decider = Number(all[all.length - drop]);          // the figure just after the last one kept
    if (mode === 'up' && decider < 5) continue;
    if (mode === 'down' && decider > 4) continue;
    if (k >= 0 && roundAt(n, p, k).m % 10 === 0) continue;    // a zero at the end of a decimal answer
    if (frac > 0 && all[all.length - 1] === 0) continue;      // no silent trailing zero in the prompt
    return { n, p };
  }
  return fallback;
}

export default {
  displayStyle: 'decimal',
  nodeId: N,
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: {
      id: M(1),
      did: 'counted decimal places instead of significant figures',
      step: S(1),
      reveals: ['DEC-8.04'],
      feedback: 'That is a count of decimal places. A significant figure starts at the first digit that is not zero.',
    },
    [M(2)]: {
      id: M(2),
      did: 'kept the right figures but cut off without rounding up',
      step: S(3),
      reveals: [N],
      feedback: 'Look at the next digit. Is it five or more? Then the last figure you kept goes up.',
    },
    [M(3)]: {
      id: M(3),
      did: 'kept one figure too many',
      step: S(2),
      reveals: [N],
      feedback: 'Count again from the first digit that is not zero: you were asked for one fewer figure.',
    },
    [M(4)]: {
      id: M(4),
      did: 'lost a zero while writing the answer',
      step: S(4),
      reveals: ['DEC-7.01'],
      feedback: 'Keep the place value: the zeros at the front (or the end of a whole number) must stay.',
    },
    [M(5)]: {
      id: M(5),
      did: 'kept only the first figure',
      step: S(2),
      reveals: [N],
      feedback: 'Keep every figure you were asked for, not just the first one.',
    },
  },
  templates: [
    // ---------------- easy ----------------
    {
      id: `${N}/t-easy-2sf`,
      band: 'easy',
      kind: 'plain',
      wording: 'Round to 2 significant figures',
      sample: (rng) => sampleSig(rng, 1, 3, [], 2, 'up', { n: 3862, p: 3 }),
      build({ n, p }) {
        return {
          wording: 'Round to 2 significant figures',
          parts: [sigPart(n, p, 2, `Round ${dec(n, p)} to 2 significant figures.`, [2, 3, 5, 1, 4])],
        };
      },
    },
    {
      id: `${N}/t-easy-leading`,
      band: 'easy',
      kind: 'plain',
      wording: 'Correct to 2 s.f. below 1',
      sample: (rng) => sampleSig(rng, 0, 5, [0], 2, 'up', { n: 7382, p: 5 }),
      build({ n, p }) {
        return {
          wording: 'Correct to 2 s.f. below 1',
          parts: [sigPart(n, p, 2, `Give ${dec(n, p)} correct to 2 s.f.`, [2, 1, 4, 3])],
        };
      },
    },
    {
      id: `${N}/t-easy-3sf`,
      band: 'easy',
      kind: 'plain',
      wording: 'Correct to 3 significant figures',
      sample: (rng) => sampleSig(rng, 1, 4, [], 3, 'up', { n: 50472, p: 4 }),
      build({ n, p }) {
        return {
          wording: 'Correct to 3 significant figures',
          parts: [sigPart(n, p, 3, `Write ${dec(n, p)} correct to 3 significant figures.`, [2, 3, 5, 1, 4])],
        };
      },
    },
    {
      id: `${N}/t-easy-hair`,
      band: 'easy',
      kind: 'word',
      wording: 'Width of a hair to 2 s.f.',
      sample: (rng) => sampleSig(rng, 0, 5, [0, 0], 2, 'up', { n: 4068, p: 5 }),
      build({ n, p }) {
        return {
          wording: 'Width of a hair to 2 s.f.',
          context: 'hair',
          stem: `Imagine a scientist measures the width of a hair as ${dec(n, p)} m.`,
          parts: [sigPart(n, p, 2, 'Write the width to 2 significant figures.', [2, 1, 4, 3])],
        };
      },
    },
    // ---------------- standard ----------------
    {
      id: `${N}/t-std-3sf`,
      band: 'standard',
      kind: 'plain',
      wording: 'Correct to 3 significant figures',
      sample: (rng) => sampleSig(rng, 2, 4, [], 3, 'up', { n: 124658, p: 4 }),
      build({ n, p }) {
        return {
          wording: 'Correct to 3 significant figures',
          parts: [sigPart(n, p, 3, `Write ${dec(n, p)} correct to 3 significant figures.`, [2, 3, 5, 1, 4])],
        };
      },
    },
    {
      id: `${N}/t-std-whole`,
      band: 'standard',
      kind: 'plain',
      wording: 'Whole number to 3 s.f.',
      sample: (rng) => sampleSig(rng, 5, 0, [], 3, 'up', { n: 45962, p: 0 }),
      build({ n, p }) {
        return {
          wording: 'Whole number to 3 s.f.',
          parts: [sigPart(n, p, 3, `Write ${dec(n, p)} correct to 3 significant figures.`, [2, 4, 5, 3])],
        };
      },
    },
    {
      id: `${N}/t-std-county`,
      band: 'standard',
      kind: 'word',
      wording: 'Road spending to 2 s.f.',
      sample: (rng) => sampleSig(rng, 6, 0, [], 2, 'up', { n: 4596218, p: 0 }),
      build({ n, p }) {
        return {
          wording: 'Road spending to 2 s.f.',
          context: 'county',
          stem: `Imagine a county reports that it spent KSh ${dec(n, p)} on roads.`,
          parts: [sigPart(n, p, 2, 'Write the amount correct to 2 s.f.', [2, 4, 3, 5])],
        };
      },
    },
    {
      id: `${N}/t-std-probe`,
      band: 'standard',
      kind: 'word',
      wording: 'Probe reading to 3 s.f.',
      sample: (rng) => sampleSig(rng, 0, 6, [0, 0, 0], 3, 'any', { n: 40568, p: 6 }),
      build({ n, p }) {
        return {
          wording: 'Probe reading to 3 s.f.',
          context: 'probe',
          stem: `Imagine a probe times a signal at ${dec(n, p)} seconds.`,
          parts: [sigPart(n, p, 3, 'Write the time correct to 3 significant figures.', [2, 4, 3, 1, 5])],
        };
      },
    },
    {
      id: `${N}/t-std-bottle`,
      band: 'standard',
      kind: 'word',
      wording: 'Bottle volume to 2 s.f.',
      sample: (rng) => sampleSig(rng, 1, 5, [], 2, 'up', { n: 813542, p: 5 }),
      build({ n, p }) {
        return {
          wording: 'Bottle volume to 2 s.f.',
          context: 'bottle',
          stem: `Imagine a bottle holds ${dec(n, p)} litres of juice.`,
          parts: [sigPart(n, p, 2, 'Give the volume to 2 s.f.', [2, 3, 5, 1, 4])],
        };
      },
    },
    // ---------------- exam ----------------
    {
      id: `${N}/t-exam-rectangle`,
      band: 'exam',
      kind: 'word',
      wording: 'Area of a rectangle, then 2 s.f.',
      sample: (rng) => sampleSig(rng, 1, 4, [], 3, 'any', { n: 48736, p: 4 }),
      build({ n, p }) {
        const k = 3 - 1 - firstFigPow(n, p);   // the place the third figure falls on
        const area = 2 * roundAt(n, p, k).m;   // two of them, still k places
        return {
          wording: 'Area of a rectangle, then 2 s.f.',
          context: 'rectangle',
          stem: `Imagine a rectangle measures ${dec(n, p)} cm by 2 cm.`,
          parts: [
            sigPart(n, p, 3, 'Write the length correct to 3 significant figures.', [2, 3, 5, 1, 4], { label: '(a)', marks: 1 }),
            timesPart(n, p, 3, 2, 'Hence work out the area of the rectangle.', { label: '(b)', marks: 1 }),
            sigPart(area, k, 2, 'Write your answer to (b) correct to 2 significant figures.', [2, 3, 4, 5, 1], { label: '(c)', marks: 1 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-plain`,
      band: 'exam',
      kind: 'plain',
      wording: 'The same number to 2 s.f. and to 3 s.f.',
      sample: (rng) => sampleSig(rng, 5, 0, [], 3, 'any', { n: 45962, p: 0 }),
      build({ n, p }) {
        return {
          wording: 'The same number to 2 s.f. and to 3 s.f.',
          stem: `The number is ${dec(n, p)}.`,
          parts: [
            sigPart(n, p, 2, 'Write the number correct to 2 significant figures.', [2, 4, 3, 5], { label: '(a)', marks: 1 }),
            sigPart(n, p, 3, 'Write the same number correct to 3 significant figures.', [2, 4, 3, 5], { label: '(b)', marks: 1 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-newsroom`,
      band: 'exam',
      kind: 'word',
      wording: 'News line: 3 s.f., then 1 s.f.',
      sample: (rng) => sampleSig(rng, 6, 0, [], 3, 'up', { n: 4596218, p: 0 }),
      build({ n, p }) {
        const a = roundAt(n, p, 3 - 1 - firstFigPow(n, p));
        return {
          wording: 'News line: 3 s.f., then 1 s.f.',
          context: 'newsroom',
          stem: `Imagine a news line quotes a county's road spending as KSh ${dec(n, p)}.`,
          parts: [
            sigPart(n, p, 3, 'Write the amount correct to 3 significant figures.', [2, 4, 3, 5], { label: '(a)', marks: 1 }),
            sigPart(a.m, a.k, 1, 'Hence write your answer to (a) to 1 significant figure.', [2, 3, 4, 5], { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-lab`,
      band: 'exam',
      kind: 'word',
      wording: 'Sample mass: 3 s.f., then four samples',
      sample: (rng) => sampleSig(rng, 0, 6, [0, 0], 3, 'up', { n: 40568, p: 6 }),
      build({ n, p }) {
        return {
          wording: 'Sample mass: 3 s.f., then four samples',
          context: 'lab',
          stem: `Imagine a sample has a mass of ${dec(n, p)} g.`,
          parts: [
            sigPart(n, p, 3, 'Write the mass correct to 3 significant figures.', [2, 4, 3, 1, 5], { label: '(a)', marks: 1 }),
            timesPart(n, p, 3, 4, 'Hence work out the mass of 4 such samples.', { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
  ],
};

