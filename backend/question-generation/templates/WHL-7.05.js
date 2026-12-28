// WHL-7.05 Number sequences with whole numbers.
// answer = formula (first term + steps x gap); check = write the terms out one by one, adding the gap each time.
import { rat, list } from '../lib/answers.js';

const N = 'WHL-7.05';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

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
const pick = (rng, xs) => rng.pick(xs);
const ord = (n) => {
  const r = n % 100;
  if (r >= 11 && r <= 13) return `${n}th`;
  return `${n}${({ 1: 'st', 2: 'nd', 3: 'rd' })[n % 10] || 'th'}`;
};

// ---- the two routes ----
const termFormula = (a, d, n) => a + (n - 1) * d;
const termWalk = (a, d, n) => { let t = a; for (let i = 1; i < n; i++) t += d; return t; };
const shown = (a, d, k) => Array.from({ length: k }, (_, i) => a + i * d);
const showSeq = (xs) => `${xs.join(', ')}, ...`;

// ---- why lines: the gaps, the rule and the step that reaches the answer, all built from a and d ----
const gapLines = (a, d) => {
  const g = Math.abs(d), op = d < 0 ? '−' : '+', word = d < 0 ? 'subtract' : 'add';
  const hi = (x) => Math.max(x, x + d), lo = (x) => Math.min(x, x + d);
  return {
    g, op, word,
    s1: `You subtracted the neighbours: ${hi(a)} − ${lo(a)} = ${g}.`,
    s2: `You checked the next pair too: ${hi(a + d)} − ${lo(a + d)} = ${g}, the same gap.`,
    s3: `You said the rule in words: ${word} ${g}.`,
    once: (x) => `You used the rule once more: ${x} ${op} ${g} = ${x + d}.`,
    twice: (x) => `You used the rule twice: ${x} ${op} ${g} = ${x + d}, then ${x + d} ${op} ${g} = ${x + 2 * d}.`,
  };
};

const dd = (id, v) => (Number.isInteger(v) && v >= 0 ? { value: rat(v), mistake: M(id) } : null);
const dl = (id, x, y) => (Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 ? { value: list(rat(x), rat(y)), mistake: M(id) } : null);
const sgn = (d) => (d < 0 ? -1 : 1);

// the next term after k shown terms
function nextPart(a, d, k, prompt, extra = {}) {
  const L = termFormula(a, d, k), s = sgn(d), w = gapLines(a, d);
  return {
    ...extra, prompt,
    answer: rat(L + d), check: rat(termWalk(a, d, k + 1)),
    distractors: take(rat(L + d), [dd(1, L + a), dd(2, 2 * L), dd(3, L + d + s), dd(4, L + 2 * d)]),
    why: { [S(1)]: w.s1, [S(2)]: w.s2, [S(3)]: w.s3, [S(4)]: w.once(L) },
  };
}
// the next two terms after k shown terms
function nextTwoPart(a, d, k, prompt, extra = {}) {
  const L = termFormula(a, d, k), s = sgn(d), w = gapLines(a, d);
  const ans = list(rat(L + d), rat(L + 2 * d));
  return {
    ...extra, prompt,
    answer: ans, check: list(rat(termWalk(a, d, k + 1)), rat(termWalk(a, d, k + 2))),
    distractors: take(ans, [dl(1, L + a, L + 2 * a), dl(2, 2 * L, 4 * L), dl(3, L + d + s, L + 2 * d + 3 * s), dl(4, L + 2 * d, L + 3 * d)]),
    why: { [S(1)]: w.s1, [S(2)]: w.s2, [S(3)]: w.s3, [S(4)]: w.twice(L) },
  };
}
// the n-th term
function nthPart(a, d, n, prompt, extra = {}) {
  const A = termFormula(a, d, n), s = sgn(d), w = gapLines(a, d);
  const grow = a + (n - 1) * d + s * ((n - 1) * (n - 2)) / 2;
  return {
    ...extra, prompt,
    answer: rat(A), check: rat(termWalk(a, d, n)),
    distractors: take(rat(A), [dd(4, a + n * d), dd(4, a + (n - 2) * d), dd(1, n * a), dd(3, grow)]),
    why: {
      [S(1)]: w.s1, [S(2)]: w.s2, [S(3)]: w.s3,
      // term 1 is the start, so the n-th term is n - 1 steps of the gap away from a
      [S(4)]: `You used the rule ${n - 1} times from the first term ${a}: ${a} ${w.op} ${(n - 1) * w.g} = ${A}.`,
    },
  };
}
// which term number is X
function whichPart(a, d, m, prompt, extra = {}) {
  const X = a + (m - 1) * d;
  let n = 1, t = a; while (t < X) { t += d; n++; }
  const w = gapLines(a, d);
  return {
    ...extra, prompt,
    answer: rat(m), check: rat(n),
    distractors: take(rat(m), [dd(4, m - 1), dd(4, m + 1), dd(1, Math.round(X / a)), dd(4, (X - a) / d + 2)]),
    why: {
      [S(1)]: w.s1, [S(2)]: w.s2, [S(3)]: w.s3,
      // counting up from the first term: m - 1 steps of the gap lands on X
      [S(4)]: `You counted ${m - 1} steps of ${w.g} from ${a} to reach ${X}, so it is term ${m}.`,
    },
  };
}

export default {
  nodeId: N,
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: { id: M(1), did: 'used the first term instead of the gap', step: S(1), reveals: ['ROOT-number-patterns'], feedback: 'The first term is not the gap. Work out the gap between neighbours and check it is the same each time.' },
    [M(2)]: { id: M(2), did: 'used a rule without testing it, such as doubling', step: S(2), reveals: ['WHL-7.05'], feedback: 'Test your rule on the first pair of terms. Does it turn the first term into the second?' },
    [M(3)]: { id: M(3), did: 'let the gap grow each time', step: S(3), reveals: ['ROOT-number-patterns'], feedback: 'Look at the gaps so far. If they are all the same, why would the next one change?' },
    [M(4)]: { id: M(4), did: 'counted one step too many or too few', step: S(4), reveals: ['WHL-7.05'], feedback: 'Count your steps again. Each term is one step after the one before. Did you take one too many or too few?' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-next`, band: 'easy', kind: 'plain', wording: 'Write the next term',
      sample: (rng) => ({ a: rng.int(2, 9), d: rng.int(2, 9) }),
      build({ a, d }) {
        return { wording: 'Write the next term', parts: [nextPart(a, d, 4, `Write the next term of ${showSeq(shown(a, d, 4))}`)] };
      },
    },
    {
      id: `${N}/t-easy-next-two`, band: 'easy', kind: 'plain', wording: 'Write the next two terms',
      sample: (rng) => ({ a: rng.int(3, 12), d: rng.int(3, 9) }),
      build({ a, d }) {
        return { wording: 'Write the next two terms', parts: [nextTwoPart(a, d, 4, `Write the next two terms of ${showSeq(shown(a, d, 4))}`)] };
      },
    },
    {
      id: `${N}/t-easy-savings`, band: 'easy', kind: 'word', wording: 'Continue the pattern',
      sample: (rng) => ({ a: pick(rng, [50, 60, 100, 120]), d: pick(rng, [20, 30, 40, 50]) }),
      build({ a, d }) {
        const t = shown(a, d, 3);
        return {
          wording: 'Continue the pattern', context: 'savings',
          parts: [nextPart(a, d, 3, `Grace saves KSh ${t[0]} in week 1, KSh ${t[1]} in week 2 and KSh ${t[2]} in week 3, and keeps the same pattern. How much does she save in week 4? (Leave out the units when you type.)`)],
        };
      },
    },
    {
      id: `${N}/t-easy-rule`, band: 'easy', kind: 'plain', wording: 'State the rule',
      sample: (rng) => ({ a: rng.int(2, 12), d: rng.int(3, 9) }),
      build({ a, d }) {
        const w = gapLines(a, d);
        return {
          wording: 'State the rule',
          parts: [{
            prompt: `Each term of ${showSeq(shown(a, d, 4))} is found by adding the same number to the term before it. State the number that is added.`,
            answer: rat(d), check: rat(shown(a, d, 4)[3] - shown(a, d, 4)[2]),
            distractors: take(rat(d), [dd(1, a), dd(3, d + 1), dd(4, 2 * d)]),
            // s4 is left out here: this question asks for the number added (the rule itself), so no term is worked out.
            why: { [S(1)]: w.s1, [S(2)]: w.s2, [S(3)]: w.s3 },
          }],
        };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-down`, band: 'standard', kind: 'plain', wording: 'Find the next term',
      sample: (rng) => ({ a: rng.int(60, 120), d: -rng.int(3, 9) }),
      build({ a, d }) {
        return { wording: 'Find the next term', parts: [nextPart(a, d, 4, `Find the next term of ${showSeq(shown(a, d, 4))}`)] };
      },
    },
    {
      id: `${N}/t-std-missing`, band: 'standard', kind: 'plain', wording: 'Find the missing term',
      sample: (rng) => ({ a: rng.int(5, 20), d: rng.int(4, 9) }),
      build({ a, d }) {
        const t = shown(a, d, 5);
        const prev = t[1];
        const ans = rat(t[2]);
        const w = gapLines(a, d);
        return {
          wording: 'Find the missing term',
          parts: [{
            prompt: `Find the missing term in ${t[0]}, ${t[1]}, __, ${t[3]}, ${t[4]}`,
            answer: ans, check: rat(t[3] - d),
            distractors: take(ans, [dd(1, prev + a), dd(2, 2 * prev), dd(3, prev + d + 1), dd(4, prev + 2 * d)]),
            // the pair either side of the blank cannot be checked yet, so s2 uses the far pair t[3], t[4]
            why: {
              [S(1)]: w.s1,
              [S(2)]: `You checked the far pair too: ${t[4]} − ${t[3]} = ${d}, the same gap.`,
              [S(3)]: w.s3,
              [S(4)]: `You used the rule from ${t[1]}: ${t[1]} + ${d} = ${t[2]}.`,
            },
          }],
        };
      },
    },
    {
      id: `${N}/t-std-nth`, band: 'standard', kind: 'plain', wording: 'Find the 10th term',
      sample: (rng) => ({ a: rng.int(3, 15), d: rng.int(3, 9), n: rng.int(8, 15) }),
      build({ a, d, n }) {
        return { wording: 'Find the 10th term', parts: [nthPart(a, d, n, `The sequence ${showSeq(shown(a, d, 4))} goes on in the same way. Find the ${ord(n)} term.`)] };
      },
    },
    {
      id: `${N}/t-std-rover`, band: 'standard', kind: 'word', wording: 'Continue the pattern',
      sample: (rng) => ({ a: rng.int(6, 15), d: rng.int(4, 9), n: rng.int(7, 12) }),
      build({ a, d, n }) {
        const t = shown(a, d, 3);
        return {
          wording: 'Continue the pattern', context: 'rover',
          parts: [nthPart(a, d, n, `A rover travels ${t[0]} km on day 1, ${t[1]} km on day 2 and ${t[2]} km on day 3. It keeps the same pattern. How many kilometres does it travel on day ${n}? (Leave out the units when you type.)`)],
        };
      },
    },
    {
      id: `${N}/t-std-geometric`, band: 'standard', kind: 'plain', wording: 'Continue the pattern',
      sample: (rng) => ({ a: rng.int(2, 5), r: rng.int(2, 3) }),
      build({ a, r }) {
        const t = [a, a * r, a * r * r, a * r * r * r];
        const L = t[3], gap = t[3] - t[2];
        const A = L * r;
        let walk = a; for (let i = 0; i < 4; i++) walk *= r;
        return {
          wording: 'Continue the pattern',
          parts: [{
            prompt: `Find the next term of ${showSeq(t)}`,
            answer: rat(A), check: rat(walk),
            distractors: take(rat(A), [dd(2, L + gap), dd(2, 2 * L), dd(1, L + a), dd(4, L * r * r)]),
            // the gaps differ, so s1 reports them and s2 is the dividing check the rule needs
            why: {
              [S(1)]: `You subtracted the neighbours: the gaps are ${t[1] - t[0]}, ${t[2] - t[1]} and ${t[3] - t[2]}, not the same.`,
              [S(2)]: `You divided instead: ${t[1]} ÷ ${t[0]} = ${r}, and every pair gives ${r}.`,
              [S(3)]: `You said the rule in words: multiply by ${r}.`,
              [S(4)]: `You used the rule once more: ${L} × ${r} = ${A}.`,
            },
          }],
        };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-terms`, band: 'exam', kind: 'plain', wording: 'Write the next two terms',
      sample: (rng) => ({ a: rng.int(3, 12), d: rng.int(4, 9), m: rng.int(12, 20) }),
      build({ a, d, m }) {
        const X = a + (m - 1) * d;
        return {
          wording: 'Write the next two terms',
          stem: `The first four terms of a sequence are ${shown(a, d, 4).join(', ')}.`,
          parts: [
            nextTwoPart(a, d, 4, 'Write the next two terms.', { label: '(a)', marks: 2 }),
            nthPart(a, d, 10, 'Hence find the 10th term.', { label: '(b)', marks: 2 }),
            whichPart(a, d, m, `Hence find which term of the sequence is ${X}.`, { label: '(c)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-seats`, band: 'exam', kind: 'word', wording: 'Find the number of seats',
      sample: (rng) => ({ a: rng.int(10, 20), d: rng.int(2, 5), m: rng.int(14, 24) }),
      build({ a, d, m }) {
        const t = shown(a, d, 3);
        const X = a + (m - 1) * d;
        return {
          wording: 'Find the number of seats', context: 'seats',
          stem: `A hall has rows of seats. Row 1 has ${t[0]} seats, row 2 has ${t[1]} seats and row 3 has ${t[2]} seats. The pattern carries on.`,
          parts: [
            nextPart(a, d, 3, 'How many seats are in row 4?', { label: '(a)', marks: 1 }),
            nthPart(a, d, 12, 'Hence find how many seats are in row 12.', { label: '(b)', marks: 2 }),
            whichPart(a, d, m, `The back row has ${X} seats. Which row is the back row?`, { label: '(c)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-houses`, band: 'exam', kind: 'word', wording: 'Find the house number',
      sample: (rng) => ({ a: pick(rng, [1, 3, 5, 7]), d: pick(rng, [2, 4]), n: rng.int(18, 30) }),
      build({ a, d, n }) {
        const t = shown(a, d, 4);
        return {
          wording: 'Find the house number', context: 'house-numbers',
          stem: `The houses on one side of a street are numbered ${showSeq(t)}`,
          parts: [
            nthPart(a, d, 6, 'What is the number of the 6th house?', { label: '(a)', marks: 2 }),
            nthPart(a, d, n, `Hence find the number of the ${ord(n)} house.`, { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-battery`, band: 'exam', kind: 'word', wording: 'Continue the pattern',
      sample: (rng) => ({ a: rng.int(90, 100), d: -rng.int(5, 8), n: rng.int(7, 10) }),
      build({ a, d, n }) {
        return {
          wording: 'Continue the pattern', context: 'battery',
          stem: `A rover's battery reads ${shown(a, d, 4).join('%, ')}% at the end of each hour, and the pattern carries on.`,
          parts: [
            nextTwoPart(a, d, 4, 'Write the next two readings. (Leave out the % sign when you type.)', { label: '(a)', marks: 2 }),
            nthPart(a, d, n, `Hence find the reading at the end of hour ${n}. (Leave out the % sign when you type.)`, { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
  ],
};
