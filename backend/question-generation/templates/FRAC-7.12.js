// FRAC-7.12 Fraction sequences (constant difference).
// answer = last term + the common difference; check = put every term over one common bottom and add the jumps.
import { rat } from '../lib/answers.js';
import { pair, mixedTxt, take, proper, frac, whole, lcm2, lcmAll, R } from '../lib/qkit.js';

const N = 'FRAC-7.12';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

const seqTxt = (v1, v2, v3) => `${mixedTxt(v1)}, ${mixedTxt(v2)}, ${mixedTxt(v3)}, ...`;

// Put the candidate list in a different order for each question, so every mistake gets its turn.
function rotate(xs, by) {
  const k = ((by % xs.length) + xs.length) % xs.length;
  return [...xs.slice(k), ...xs.slice(0, k)];
}

// One "find the next term(s) of a sequence" question. steps = how many more terms to add.
function seqNext(v1, v2, v3, prompt, extra = {}) {
  const d = R.sub(v2, v1);
  const k = extra.steps || 1;
  let ans = v3;
  for (let i = 0; i < k; i++) ans = R.add(ans, d);
  // second route: one common bottom for all the terms, then add the jump that many times
  const L = lcmAll([v1.d, v2.d, v3.d]);
  const t1 = v1.n * (L / v1.d), t2 = v2.n * (L / v2.d), t3 = v3.n * (L / v3.d);
  const check = rat(t3 + k * (t2 - t1), L);
  const jump = k === 1 ? `the jump ${mixedTxt(d)}` : `${k} jumps of ${mixedTxt(d)}`;
  const why = {
    [S(1)]: `You found the jump by taking ${mixedTxt(v1)} from ${mixedTxt(v2)}, which gave ${mixedTxt(d)}.`,
    [S(2)]: `You checked that ${mixedTxt(v3)} minus ${mixedTxt(v2)} gives the same jump of ${mixedTxt(d)}.`,
    [S(3)]: `The jump is ${mixedTxt(v2)} - ${mixedTxt(v1)} = ${mixedTxt(d)}. Add ${k === 1 ? 'it' : `it ${k} times`} to ${mixedTxt(v3)}: ${mixedTxt(ans)}.`,
    [S(4)]:
      ans.d === 1
        ? `Your answer came out as the whole number ${pair(ans)}, so no mixed number was needed.`
        : ans.n < ans.d
          ? `Your answer ${pair(ans)} is less than 1, so it stays a fraction.`
          : `The term you want is ${pair(ans)}, which is the mixed number ${mixedTxt(ans)}.`,
  };
  const cands = [
    // tops and bottoms subtracted separately
    v1.d !== v2.d && { value: R.add(v3, rat(v2.n - v1.n, v2.d - v1.d)), mistake: M(1) },
    // forgot to rewrite the first term over the same bottom
    v1.d !== v2.d && { value: R.add(v3, rat(v2.n - v1.n, v2.d)), mistake: M(5) },
    // went backwards instead of forwards
    { value: R.sub(v3, d), mistake: M(4) },
    // added the first term instead of the jump
    { value: R.add(v3, v1), mistake: M(2) },
    // treated the sequence as multiplying each time
    { value: R.mul(v3, R.div(v2, v1)), mistake: M(3) },
  ].filter((c) => c && c.value && c.value.d > 0 && c.value.n > 0);
  return { ...extra, prompt, answer: ans, check, why, distractors: take(ans, rotate(cands, v1.n + v2.n), 4) };
}

// One "find the common difference" question.
function seqDiff(v1, v2, prompt, extra = {}) {
  const d = R.sub(v2, v1);
  const L = lcm2(v1.d, v2.d);
  const check = rat(v2.n * (L / v2.d) - v1.n * (L / v1.d), L);
  const why = {
    [S(1)]: `You subtracted the earlier term ${mixedTxt(v1)} from the later one ${mixedTxt(v2)} to get ${mixedTxt(d)}.`,
    [S(2)]: `${mixedTxt(v2)} - ${mixedTxt(v1)} = ${mixedTxt(d)}. Add this jump to get the next term.`,
    [S(3)]: `${mixedTxt(v2)} - ${mixedTxt(v1)} = ${mixedTxt(d)}, the jump to add to the last term.`,
    [S(4)]: `${mixedTxt(v2)} - ${mixedTxt(v1)} = ${mixedTxt(d)}. That is the jump in its simplest form.`,
  };
  const cands = [
    // tops and bottoms subtracted separately
    v1.d !== v2.d && { value: rat(v2.n - v1.n, v2.d - v1.d), mistake: M(1) },
    // forgot to rewrite the first term over the same bottom
    v1.d !== v2.d && { value: rat(v2.n - v1.n, v2.d), mistake: M(5) },
    // used the first term itself as the jump
    { value: v1, mistake: M(2) },
    // treated the sequence as multiplying each time
    { value: R.div(v2, v1), mistake: M(3) },
    // subtracted the other way round
    { value: R.sub(v1, v2), mistake: M(4) },
  ].filter((c) => c && c.value && c.value.d > 0 && c.value.n > 0);
  return { ...extra, prompt, answer: d, check, why, distractors: take(d, rotate(cands, v1.n + v2.n), 4) };
}

export default {
  nodeId: N,
  displayStyle: 'mixed',
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: {
      id: M(1),
      did: 'subtracted the tops and the bottoms separately',
      step: S(1),
      reveals: ['FRAC-7.03'],
      feedback: 'The terms change by a small amount, so a jump as big as that is too much. Put both terms over the same bottom first.',
    },
    [M(2)]: {
      id: M(2),
      did: 'added the first term instead of the jump',
      step: S(3),
      reveals: [N],
      feedback: 'You add the same jump each time. What is the jump from the first term to the second?',
    },
    [M(3)]: {
      id: M(3),
      did: 'treated the sequence as multiplying each time',
      step: S(1),
      reveals: [N],
      feedback: 'Check whether the terms are joined by what is added or by what is multiplied. This one adds the same amount.',
    },
    [M(4)]: {
      id: M(4),
      did: 'went backwards instead of forwards',
      step: S(3),
      reveals: [N],
      feedback: 'Look at which way the terms are going. Should the answer be smaller than the last term you can see?',
    },
    [M(5)]: {
      id: M(5),
      did: 'forgot to rewrite the first term over the same bottom',
      step: S(1),
      reveals: ['FRAC-7.03'],
      feedback: 'The tops can only be subtracted once both terms are counted in the same kind of piece. How many of them is the first term?',
    },
  },
  templates: [
    // ---- easy ----
    {
      id: `${N}/t-easy-same-bottom`,
      band: 'easy',
      kind: 'plain',
      wording: 'Continue the sequence',
      sample: (rng) => {
        const d = rng.pick([5, 7, 11, 13]);
        const n = rng.int(1, d - 3);
        return { v1: rat(n, d), v2: rat(n + 1, d), v3: rat(n + 2, d) };
      },
      build({ v1, v2, v3 }) {
        return {
          wording: 'Continue the sequence',
          parts: [
            seqNext(
              v1,
              v2,
              v3,
              `The terms of a sequence are ${seqTxt(v1, v2, v3)} They go up by the same amount each time. Write the next term.`,
            ),
          ],
        };
      },
    },
    {
      id: `${N}/t-easy-unit-step`,
      band: 'easy',
      kind: 'plain',
      wording: 'Write the next term',
      sample: (rng) => {
        const d = rng.pick([4, 6, 8, 10, 12]);
        return { v1: rat(1, d), v2: rat(2, d), v3: rat(3, d) };
      },
      build({ v1, v2, v3 }) {
        return {
          wording: 'Write the next term',
          parts: [
            seqNext(v1, v2, v3, `Write the next term of ${seqTxt(v1, v2, v3)} Type the answer.`),
          ],
        };
      },
    },
    {
      id: `${N}/t-easy-halves`,
      band: 'easy',
      kind: 'plain',
      wording: 'Write down the 4th term',
      sample: (rng) => {
        const k = rng.int(1, 3);
        return { v1: rat(k, 2), v2: rat(k + 1, 2), v3: rat(k + 2, 2) };
      },
      build({ v1, v2, v3 }) {
        return {
          wording: 'Write down the 4th term',
          parts: [
            seqNext(
              v1,
              v2,
              v3,
              `The first three terms of a sequence are ${seqTxt(v1, v2, v3)} Write down the 4th term.`,
            ),
          ],
        };
      },
    },
    {
      id: `${N}/t-easy-tank-word`,
      band: 'easy',
      kind: 'word',
      wording: 'Filling a tank',
      sample: (rng) => {
        const d = rng.pick([5, 7, 11, 13]);
        return { v1: rat(1, d), v2: rat(2, d), v3: rat(3, d) };
      },
      build({ v1, v2, v3 }) {
        return {
          wording: 'Filling a tank',
          context: `tank-${v1.d}`,
          stem: `Imagine a water tank fills by the same amount every hour. After 1 hour it is ${mixedTxt(v1)} full, after 2 hours ${mixedTxt(v2)} full and after 3 hours ${mixedTxt(v3)} full.`,
          parts: [seqNext(v1, v2, v3, `How full is the tank after 4 hours? Type the answer.`)],
        };
      },
    },
    // ---- standard ----
    {
      id: `${N}/t-std-jump-frac`,
      band: 'standard',
      kind: 'plain',
      wording: 'Find the next term',
      sample: (rng) => {
        const p = proper(rng, [2, 3, 4, 5]);
        const v1 = rat(p.n, p.d);
        const step = proper(rng, [5, 6, 7]);
        const jump = rat(step.n, step.d);
        const v2 = R.add(v1, jump);
        return { v1, v2, v3: R.add(v2, jump) };
      },
      build({ v1, v2, v3 }) {
        return {
          wording: 'Find the next term',
          parts: [
            seqNext(
              v1,
              v2,
              v3,
              `The terms of a sequence are ${seqTxt(v1, v2, v3)} Work out the common difference, then type only the next term.`,
            ),
          ],
        };
      },
    },
    {
      id: `${N}/t-std-mixed-terms`,
      band: 'standard',
      kind: 'plain',
      wording: 'Find the next term',
      sample: (rng) => {
        const p = proper(rng, [3, 4]);
        const start = R.add(rat(rng.int(0, 2)), rat(p.n, p.d));
        const step = proper(rng, [6, 12]);
        const jump = rat(step.n, step.d);
        const v2 = R.add(start, jump);
        return { v1: start, v2, v3: R.add(v2, jump) };
      },
      build({ v1, v2, v3 }) {
        return {
          wording: 'Find the next term',
          parts: [seqNext(v1, v2, v3, `Find the next term of the sequence ${seqTxt(v1, v2, v3)}`)],
        };
      },
    },
    {
      id: `${N}/t-std-goes-down`,
      band: 'standard',
      kind: 'plain',
      wording: 'The terms go down',
      sample: (rng) => {
        for (let i = 0; i < 400; i++) {
          const p = proper(rng, [2, 3]);
          const start = R.add(rat(rng.int(3, 5)), rat(p.n, p.d));
          const step = proper(rng, [4, 6, 8]);
          const jump = rat(step.n, step.d);
          const v2 = R.sub(start, jump);
          const v3 = R.sub(v2, jump);
          if (v3.n > 0) return { v1: start, v2, v3 };
        }
        return { v1: rat(9, 2), v2: rat(3), v3: rat(3, 2) };
      },
      build({ v1, v2, v3 }) {
        return {
          wording: 'The terms go down',
          parts: [
            seqNext(
              v1,
              v2,
              v3,
              `The terms of a sequence are ${seqTxt(v1, v2, v3)} They go down by the same amount each time. Write the next term.`,
            ),
          ],
        };
      },
    },
    {
      id: `${N}/t-std-4th-term`,
      band: 'standard',
      kind: 'plain',
      wording: 'Write down the 4th term',
      sample: (rng) => {
        const p = proper(rng, [2, 3, 4]);
        const v1 = rat(p.n, p.d);
        const step = proper(rng, [5, 6, 8]);
        const jump = rat(step.n, step.d);
        const v2 = R.add(v1, jump);
        return { v1, v2, v3: R.add(v2, jump) };
      },
      build({ v1, v2, v3 }) {
        return {
          wording: 'Write down the 4th term',
          parts: [
            seqNext(
              v1,
              v2,
              v3,
              `The first three terms of a sequence are ${seqTxt(v1, v2, v3)} The terms increase by the same amount. Write down the 4th term.`,
            ),
          ],
        };
      },
    },
    {
      id: `${N}/t-std-battery-word`,
      band: 'standard',
      kind: 'word',
      wording: 'Rover battery',
      sample: (rng) => {
        for (;;) {
          const p = proper(rng, [2, 3]);
          const start = R.add(rat(rng.int(2, 3)), rat(p.n, p.d));
          const step = proper(rng, [4, 6, 12]);
          const jump = rat(step.n, step.d);
          const v2 = R.sub(start, jump);
          const v3 = R.sub(v2, jump);
          if (R.sub(v3, jump).n > 0) return { v1: start, v2, v3 }; // some charge is left after 4 hours
        }
      },
      build({ v1, v2, v3 }) {
        return {
          wording: 'Rover battery',
          context: `battery-${v1.n}-${v1.d}`,
          stem: `Imagine a rover's battery bank drops by the same amount every hour. After 1 hour it holds ${mixedTxt(v1)} units of charge, after 2 hours ${mixedTxt(v2)} and after 3 hours ${mixedTxt(v3)}.`,
          parts: [
            seqNext(v1, v2, v3, `How many units of charge are left after 4 hours? Give your answer in simplest form.`),
          ],
        };
      },
    },
    // ---- exam ----
    {
      id: `${N}/t-exam-diff-then-next`,
      band: 'exam',
      kind: 'plain',
      wording: 'Common difference and next term',
      sample: (rng) => {
        const p = proper(rng, [2, 3]);
        const v1 = rat(p.n, p.d);
        const step = proper(rng, [4, 5]);
        const jump = rat(step.n, step.d);
        const v2 = R.add(v1, jump);
        return { v1, v2, v3: R.add(v2, jump) };
      },
      build({ v1, v2, v3 }) {
        return {
          wording: 'Common difference and next term',
          parts: [
            seqDiff(v1, v2, `The first three terms of a sequence are ${seqTxt(v1, v2, v3)} Work out the common difference.`, {
              label: 'a',
              marks: 2,
            }),
            seqNext(v1, v2, v3, `Use your answer to part (a) to write down the 4th term.`, {
              label: 'b',
              marks: 2,
            }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-maize`,
      band: 'exam',
      kind: 'word',
      wording: 'Maize shoot growth',
      sample: (rng) => {
        const p = proper(rng, [2, 3]);
        const v1 = rat(p.n, p.d);
        const step = proper(rng, [6, 8, 12]);
        const jump = rat(step.n, step.d);
        const v2 = R.add(v1, jump);
        return { v1, v2, v3: R.add(v2, jump) };
      },
      build({ v1, v2, v3 }) {
        return {
          wording: 'Maize shoot growth',
          context: `maize-${v1.n}-${v1.d}`,
          stem: `Imagine a maize shoot grows by the same fraction of a metre every week. After 1 week it is ${mixedTxt(v1)} m tall, after 2 weeks ${mixedTxt(v2)} m and after 3 weeks ${mixedTxt(v3)} m.`,
          parts: [
            seqDiff(v1, v2, `How much does the shoot grow each week? Type the answer.`, { label: 'a', marks: 2 }),
            seqNext(v1, v2, v3, `Use your answer to part (a) to find the height after 5 weeks.`, {
              label: 'b',
              marks: 2,
              steps: 2,
            }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-two-more-terms`,
      band: 'exam',
      kind: 'plain',
      wording: 'The 4th and 5th terms',
      sample: (rng) => {
        const p = proper(rng, [2, 3, 4]);
        const v1 = rat(p.n, p.d);
        const step = proper(rng, [6, 8, 9]);
        const jump = rat(step.n, step.d);
        const v2 = R.add(v1, jump);
        return { v1, v2, v3: R.add(v2, jump) };
      },
      build({ v1, v2, v3 }) {
        return {
          wording: 'The 4th and 5th terms',
          parts: [
            seqNext(v1, v2, v3, `The first three terms of a sequence are ${seqTxt(v1, v2, v3)} Write down the 4th term.`, {
              label: 'a',
              marks: 2,
            }),
            seqNext(v1, v2, v3, `Hence write down the 5th term.`, { label: 'b', marks: 2, steps: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-stacking`,
      band: 'exam',
      kind: 'word',
      wording: 'Stacking shelves',
      sample: (rng) => {
        const p = proper(rng, [2, 3, 4]);
        const v1 = rat(p.n, p.d);
        const step = proper(rng, [5, 6, 8]);
        const jump = rat(step.n, step.d);
        const v2 = R.add(v1, jump);
        return { v1, v2, v3: R.add(v2, jump) };
      },
      build({ v1, v2, v3 }) {
        return {
          wording: 'Stacking shelves',
          context: `shelves-${v1.n}-${v1.d}`,
          stem: `Imagine a worker stacks shelves to the same extra height each time. The first three shelves are ${mixedTxt(v1)} m, ${mixedTxt(v2)} m and ${mixedTxt(v3)} m above the floor.`,
          parts: [
            seqDiff(v1, v2, `Work out the height added from one shelf to the next. Type the answer.`, {
              label: 'a',
              marks: 2,
            }),
            seqNext(v1, v2, v3, `Use your answer to part (a) to find the height of the 4th shelf.`, {
              label: 'b',
              marks: 2,
            }),
          ],
        };
      },
    },
  ],
};
