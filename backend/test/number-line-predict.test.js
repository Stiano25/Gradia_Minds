import test from 'node:test';
import assert from 'node:assert/strict';
import { getMethod } from '../engine/methods/index.js';
import { patternChoices, predictedRight } from '../engine/core/pattern.js';
import { linePattern } from '../engine/packs/maths/decisions.js';

/** Mirrors the number line's try-mode flow: a hop lands, and after the 2nd hop of a run the child predicts the next landing. */
const stagesFor = (m, n, plan) => {
  const st = m.stages?.(n);
  if (st && st.length && st.reduce((a, s) => a + s.hops, 0) === plan.length) return st;
  return plan.map((p) => ({ ...p, hops: 1 }));
};
const play = (methodId, n) => {
  const m = getMethod(methodId);
  const plan = m.steps(n);
  const stages = stagesFor(m, n, plan);
  const info = stages.flatMap((s, si) => Array.from({ length: s.hops }, (_, k) => ({ stage: si, k })));
  const done = {};
  const landed = [];
  let prompts = 0;
  let i = 0;
  while (i < plan.length) {
    // hop i lands (by a tap on the line or by the correct prediction)
    landed.push(plan[i].to);
    const h = info[i];
    if (i < plan.length - 1 && info[i + 1].stage === h.stage && h.k === 1 && !done[h.stage]) {
      const pat = linePattern(stages[h.stage]);
      if (pat) {
        done[h.stage] = true;
        prompts += 1;
        // the correct choice is offered, and it is exactly the next planned landing
        assert.ok(patternChoices(pat).includes(plan[i + 1].to));
        assert.ok(predictedRight(pat, plan[i + 1].to));
        // wrong choices are never right
        for (const c of patternChoices(pat)) if (c !== plan[i + 1].to) assert.equal(predictedRight(pat, c), false);
        landed.push(plan[i + 1].to); // the correct prediction hops the marker
        i += 2;
        continue;
      }
    }
    i += 1;
  }
  return { plan, landed, prompts, answer: m.answer(n) };
};

test('count back 567 - 7: prediction hops the marker and the run finishes', () => {
  const r = play('count_back', { a: 567, b: 7 });
  assert.equal(r.plan.length, 7);
  assert.deepEqual(r.landed, [566, 565, 564, 563, 562, 561, 560]);
  assert.equal(r.prompts, 1);
  assert.equal(r.landed.at(-1), r.answer);
});

test('every count back / jump back / break-apart item lands every hop and ends on the answer', () => {
  let rng = 7;
  const rand = () => ((rng = (rng * 1664525 + 1013904223) % 4294967296) / 4294967296);
  for (const id of ['count_back', 'jump_back_to_ten', 'sub_tens_ones']) {
    const m = getMethod(id);
    for (const g of [1, 2, 3]) {
      if (!m.grades.includes(g)) continue;
      for (let t = 0; t < 40; t++) {
        const n = m.random(g, rand);
        const r = play(id, n);
        assert.equal(r.landed.length, r.plan.length, `${id} g${g} ${JSON.stringify(n)}`);
        assert.equal(r.landed.at(-1), r.answer, `${id} g${g} ${JSON.stringify(n)}`);
      }
    }
  }
});
