// DEC-7.01 Place value and total value of decimals.
// answer = the digit times the value of its column, worked from the places (integer arithmetic on k).
// check = the same value found from the column's decimal value (10^-k) as a float, then rounded back to that column.
// Hand-written like WHL-7.03 (no `pending` flag), so concept-brain/lessons/build-modules.js skips it.
import { rat } from '../lib/answers.js';

const N = 'DEC-7.01';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

const pow10 = (p) => 10 ** p;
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

// ---- a decimal is { n, p }: the value n / 10^p, written with p places after the point ----
const digitsOf = (n, p) => String(n).padStart(p + 1, '0');
const dec = (n, p) => {
  const s = digitsOf(n, p);
  return p === 0 ? s : `${s.slice(0, s.length - p)}.${s.slice(s.length - p)}`;
};
const COLUMNS = ['tenths', 'hundredths', 'thousandths', 'ten-thousandths'];
const column = (k) => COLUMNS[k - 1];
// the digit in place k (k = 1 is the tenths place, k = 2 the hundredths place)
const digitAt = (n, p, k) => Number(digitsOf(n, p)[digitsOf(n, p).length - p + k - 1]);
// 0.020 is written 0.02, and 2.0 is written 2
const trimDec = (s) => (s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s);
// one line for every step of a part that carries on from earlier answers
const sameWhy = (line) => Object.fromEntries([1, 2, 3, 4].map((i) => [S(i), line]));
// place k written as a decimal: 1 -> 0.1, 2 -> 0.01, 4 -> 0.0001
const placeText = (k) => `0.${'0'.repeat(k - 1)}1`;
// a total value (always smaller than 1) written as a decimal: the digit 7 in place 2 is 0.07
const valueText = (d, k) => `0.${'0'.repeat(k - 1)}${d}`;
const valueAt = (n, p, k) => rat(digitAt(n, p, k), pow10(k));
// Independent route: multiply the column's decimal value as a float, then round back to that column.
const checkAt = (n, p, k) => {
  const d = digitAt(n, p, k);
  return rat(Math.round(d * 10 ** -k * pow10(k)), pow10(k));
};

// Number-filled why lines for the four steps, worked out from the question's own number and place.
function placeWhy(n, p, k) {
  const d = digitAt(n, p, k);
  return {
    [S(1)]: `You named the columns after the point, up to the ${column(k)} column.`,
    [S(2)]: `You counted ${k} place${k === 1 ? '' : 's'} from the point to the ${d}.`,
    [S(3)]: `The ${d} is in the ${column(k)} column, so it is worth ${d} × ${placeText(k)} = ${valueText(d, k)}.`,
    [S(4)]: `You checked ${valueText(d, k)} is right for the ${column(k)} column.`,
  };
}

// ---- the named mistakes of this node, each computed from the question's own digit and place ----
function wrongPlace(n, p, k) {
  const d = digitAt(n, p, k);
  return {
    1: { value: rat(d, 10), mistake: M(1) },                 // skipped the 0 and called the digit tenths
    2: { value: rat(d, pow10(p - k + 1)), mistake: M(2) },   // counted the places from the right end
    3: { value: rat(d), mistake: M(3) },                     // gave the digit instead of its total value
    4: { value: rat(d * 100), mistake: M(4) },               // read hundredths as hundreds
  };
}

// A total-value part: prompt, the value of the digit in place k, and the named wrong values.
function placePart(n, p, k, prompt, order, extra = {}) {
  const answer = valueAt(n, p, k);
  return {
    ...extra,
    prompt,
    answer,
    check: checkAt(n, p, k),
    // A "Hence ..." part carries on from the part above it, so it keeps the step lines only.
    ...(/^Hence\b/.test(prompt) ? {} : { why: placeWhy(n, p, k) }),
    distractors: take(answer, order.map((id) => wrongPlace(n, p, k)[id])),
  };
}

// The same mistakes carried through a "hence work out f times your answer" part.
const timesAll = (f, cands) => cands.map((c) => (c ? { value: rat(c.value.n * f, c.value.d), mistake: c.mistake } : null));
function timesPart(n, p, k, f, prompt, extra = {}) {
  const d = digitAt(n, p, k);
  const answer = rat(f * d, pow10(k));
  return {
    ...extra,
    prompt,
    answer,
    check: rat(f * Math.round(d * 10 ** -k * pow10(k)), pow10(k)),
    why: sameWhy(`You multiplied your answer to (a) by ${f}: ${valueText(d, k)} × ${f} = ${trimDec(dec(f * d, k))}.`),
    distractors: take(answer, timesAll(f, [1, 2, 3, 4].map((id) => wrongPlace(n, p, k)[id]))),
  };
}

// The difference between two total values in the same number, bigger minus smaller.
// Both values are written over 10^K (K = the deeper place) before subtracting.
function diffPart(n, p, pk, qk, prompt, extra = {}) {
  const K = Math.max(pk, qk);
  const d1 = digitAt(n, p, pk), d2 = digitAt(n, p, qk);
  const t1 = d1 * pow10(K - pk), t2 = d2 * pow10(K - qk);
  const answer = rat(Math.abs(t1 - t2), pow10(K));
  return {
    ...extra,
    prompt,
    answer,
    check: rat(Math.round(Math.abs(d1 * 10 ** -pk - d2 * 10 ** -qk) * pow10(K)), pow10(K)),
    why: sameWhy(`You took the smaller value from the bigger one: ${trimDec(dec(Math.max(t1, t2), K))} − ${trimDec(dec(Math.min(t1, t2), K))} = ${trimDec(dec(Math.abs(t1 - t2), K))}.`),
    distractors: take(answer, [
      { value: rat(Math.abs(d1 - d2)), mistake: M(3) },                        // subtracted the digits
      { value: rat(Math.abs(d1 - d2), 10), mistake: M(1) },                    // called both digits tenths
    ]),
  };
}
// ---- sampling ----
// A number with p places after the point and a place k whose digit is not 0 and appears nowhere
// else. `zero` also puts a 0 in one of the other places after the point, so the learner counts it.
function samplePlace(rng, p, kLo, kHi, zero = false) {
  for (let i = 0; i < 400; i++) {
    const d = [rng.int(1, 9)];
    for (let j = 1; j <= p; j++) d.push(rng.int(0, 9));
    const k = rng.int(kLo, Math.min(kHi, p));
    if (d[k] === 0) d[k] = rng.int(1, 9);
    if (zero) {
      const others = d.map((_, j) => j).filter((j) => j >= 1 && j !== k);
      d[others[rng.int(0, others.length - 1)]] = 0;
    }
    if (d.filter((x) => x === d[k]).length !== 1) continue;
    return { n: Number(d.join('')), p, k };
  }
  throw new Error('samplePlace: no number found');
}

// Two different places k and q in a number with p places. Both digits are not 0 and are different,
// and neither appears anywhere else, so "the digit 4" always points to one column.
function sampleTwo(rng, p, lo, hi) {
  const places = [];
  for (let k = lo; k <= Math.min(hi, p); k++) places.push(k);
  for (let i = 0; i < 400; i++) {
    const d = [rng.int(1, 9)];
    for (let j = 1; j <= p; j++) d.push(rng.int(0, 9));
    const k = places[rng.int(0, places.length - 1)];
    let q = places[rng.int(0, places.length - 1)];
    if (q === k) q = k === places[0] ? places[1] : places[places.length - 2];
    for (const x of [k, q]) if (d[x] === 0) d[x] = rng.int(1, 9);
    if (d[k] === d[q]) continue;
    if (d.filter((x) => x === d[k]).length !== 1) continue;
    if (d.filter((x) => x === d[q]).length !== 1) continue;
    return { n: Number(d.join('')), p, k, q };
  }
  throw new Error('sampleTwo: no number found');
}

export default {
  displayStyle: 'decimal',
  nodeId: N,
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: {
      id: M(1),
      did: 'used the wrong column for a digit',
      step: S(2),
      reveals: [N],
      feedback: 'Check the column of each digit. Count from the decimal point, zeros too. If you also had to multiply, check that step.',
    },
    [M(2)]: {
      id: M(2),
      did: 'counted places from the right end of the number',
      step: S(2),
      reveals: [N],
      feedback: 'Count the columns from the decimal point, not from the last digit. If you also had to multiply, check that step.',
    },
    [M(3)]: {
      id: M(3),
      did: 'used the digit itself, not its total value',
      step: S(3),
      reveals: ['ROOT-place-value-of-4-6-digit-numbers'],
      feedback: 'A digit is not worth just itself. Which column is it in, and what is that column worth?',
    },
    [M(4)]: {
      id: M(4),
      did: 'read the place after the point as hundreds instead of hundredths',
      step: S(1),
      reveals: ['ROOT-decimals-to-hundredths'],
      feedback: 'Hundredths are small parts of a whole, not big hundreds. A column after the point makes the value smaller.',
    },
  },
  templates: [
    // ---------------- easy ----------------
    {
      id: `${N}/t-easy-total-value`,
      band: 'easy',
      kind: 'plain',
      wording: 'Write the total value of a digit',
      sample: (rng) => samplePlace(rng, 2, 1, 2),
      build({ n, p, k }) {
        return {
          wording: 'Write the total value of a digit',
          parts: [placePart(n, p, k, `Write the total value of the digit ${digitAt(n, p, k)} in ${dec(n, p)}.`, [1, 3, 4, 2])],
        };
      },
    },
    {
      id: `${N}/t-easy-stand-for`,
      band: 'easy',
      kind: 'plain',
      wording: 'What the digit stands for',
      sample: (rng) => samplePlace(rng, 3, 1, 2),
      build({ n, p, k }) {
        return {
          wording: 'What the digit stands for',
          parts: [placePart(n, p, k, `What does the digit ${digitAt(n, p, k)} stand for in ${dec(n, p)}?`, [3, 1, 2, 4])],
        };
      },
    },
    {
      id: `${N}/t-easy-zero-holds`,
      band: 'easy',
      kind: 'plain',
      wording: 'State the total value of a digit',
      sample: (rng) => samplePlace(rng, 3, 2, 2, true),
      build({ n, p, k }) {
        return {
          wording: 'State the total value of a digit',
          parts: [placePart(n, p, k, `State the total value of the digit ${digitAt(n, p, k)} in ${dec(n, p)}.`, [1, 2, 3, 4])],
        };
      },
    },
    {
      id: `${N}/t-easy-scale`,
      band: 'easy',
      kind: 'word',
      wording: 'A reading on a kitchen scale',
      sample: (rng) => samplePlace(rng, 2, 1, 2),
      build({ n, p, k }) {
        return {
          wording: 'A reading on a kitchen scale',
          context: 'scale',
          stem: `Imagine a kitchen scale shows ${dec(n, p)} kg of flour.`,
          parts: [placePart(n, p, k, `What is the total value of the digit ${digitAt(n, p, k)}, in kg?`, [1, 3, 2, 4])],
        };
      },
    },
    // ---------------- standard ----------------
    {
      id: `${N}/t-std-four-places`,
      band: 'standard',
      kind: 'plain',
      wording: 'Find the value of a digit',
      sample: (rng) => samplePlace(rng, 4, 2, 4),
      build({ n, p, k }) {
        return {
          wording: 'Find the value of a digit',
          parts: [placePart(n, p, k, `Find the value of the digit ${digitAt(n, p, k)} in ${dec(n, p)}.`, [2, 3, 1, 4])],
        };
      },
    },
    {
      id: `${N}/t-std-zero-holds`,
      band: 'standard',
      kind: 'plain',
      wording: 'Total value with a zero holding a place',
      sample: (rng) => samplePlace(rng, 4, 3, 4, true),
      build({ n, p, k }) {
        return {
          wording: 'Total value with a zero holding a place',
          parts: [placePart(n, p, k, `Write the total value of the digit ${digitAt(n, p, k)} in ${dec(n, p)}.`, [1, 2, 4, 3])],
        };
      },
    },
    {
      id: `${N}/t-std-thousandths`,
      band: 'standard',
      kind: 'plain',
      wording: 'What the digit stands for',
      sample: (rng) => samplePlace(rng, 3, 3, 3, true),
      build({ n, p, k }) {
        return {
          wording: 'What the digit stands for',
          parts: [placePart(n, p, k, `What does the digit ${digitAt(n, p, k)} in ${dec(n, p)} stand for?`, [3, 2, 4, 1])],
        };
      },
    },
    {
      id: `${N}/t-std-probe`,
      band: 'standard',
      kind: 'word',
      wording: 'A mass measured by a probe',
      sample: (rng) => samplePlace(rng, 4, 2, 3, true),
      build({ n, p, k }) {
        return {
          wording: 'A mass measured by a probe',
          context: 'probe',
          stem: `Imagine a probe measures a mineral at ${dec(n, p)} g.`,
          parts: [placePart(n, p, k, `Write the total value of the digit ${digitAt(n, p, k)}, in grams.`, [2, 1, 3, 4])],
        };
      },
    },
    {
      id: `${N}/t-std-race`,
      band: 'standard',
      kind: 'word',
      wording: 'A time in a race',
      sample: (rng) => samplePlace(rng, 3, 1, 2),
      build({ n, p, k }) {
        return {
          wording: 'A time in a race',
          context: 'race',
          stem: `Imagine a race is timed at ${dec(n, p)} seconds.`,
          parts: [placePart(n, p, k, `State the total value of the digit ${digitAt(n, p, k)}, in seconds.`, [3, 4, 1, 2])],
        };
      },
    },
    // ---------------- exam ----------------
    {
      id: `${N}/t-exam-two-digits`,
      band: 'exam',
      kind: 'plain',
      wording: 'Two digits, then the difference',
      sample: (rng) => sampleTwo(rng, 4, 1, 4),
      build({ n, p, k, q }) {
        return {
          wording: 'Two digits, then the difference',
          stem: `Look at the number ${dec(n, p)}.`,
          parts: [
            placePart(n, p, k, `Write the total value of the digit ${digitAt(n, p, k)}.`, [1, 2, 3, 4], { label: '(a)', marks: 1 }),
            placePart(n, p, q, `Write the total value of the digit ${digitAt(n, p, q)}.`, [2, 1, 4, 3], { label: '(b)', marks: 1 }),
            diffPart(n, p, k, q, 'Hence, find the difference between your two total values.', { label: '(c)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-times-ten`,
      band: 'exam',
      kind: 'plain',
      wording: 'A total value, then ten times it',
      sample: (rng) => samplePlace(rng, 4, 2, 3, true),
      build({ n, p, k }) {
        return {
          wording: 'A total value, then ten times it',
          stem: `The number is ${dec(n, p)}.`,
          parts: [
            placePart(n, p, k, `Write the total value of the digit ${digitAt(n, p, k)}.`, [1, 2, 4, 3], { label: '(a)', marks: 1 }),
            timesPart(n, p, k, 10, 'Hence, work out 10 × your answer to (a).', { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-mass`,
      band: 'exam',
      kind: 'word',
      wording: 'A scale reading, two digits',
      sample: (rng) => sampleTwo(rng, 4, 1, 3),
      build({ n, p, k, q }) {
        return {
          wording: 'A scale reading, two digits',
          context: 'chapati',
          stem: `Imagine a kitchen scale shows ${dec(n, p)} kg of chapati flour.`,
          parts: [
            placePart(n, p, k, `Write the total value of the digit ${digitAt(n, p, k)}, in kg.`, [1, 2, 3, 4], { label: '(a)', marks: 1 }),
            placePart(n, p, q, `Write the total value of the digit ${digitAt(n, p, q)}, in kg.`, [2, 4, 1, 3], { label: '(b)', marks: 1 }),
            diffPart(n, p, k, q, 'Hence, find the difference between your two total values.', { label: '(c)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-hundred-times`,
      band: 'exam',
      kind: 'plain',
      wording: 'A total value, then one hundred times it',
      sample: (rng) => samplePlace(rng, 4, 3, 4, true),
      build({ n, p, k }) {
        return {
          wording: 'A total value, then one hundred times it',
          stem: `The number is ${dec(n, p)}.`,
          parts: [
            placePart(n, p, k, `Write the total value of the digit ${digitAt(n, p, k)}.`, [4, 1, 2, 3], { label: '(a)', marks: 1 }),
            timesPart(n, p, k, 100, 'Hence, work out 100 × your answer to (a).', { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
  ],
};
