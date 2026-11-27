import test from 'node:test';
import assert from 'node:assert/strict';
import { NS_TOOL_IDS } from '../engine/packs/maths/numberSense/shared.js';
import { NS_TOOL_TASKS, NS_TOOL_GRADES, buildNsScene } from '../engine/packs/maths/numberSense/items.js';
import { GP_TOOL_IDS, GP_TOOL_TASKS, GP_TASK_GRADES, buildGpScene } from '../engine/packs/maths/groups/items.js';
import { joinSentences, showSentence, missSentence, pickDecision, newDecisionState } from '../engine/core/decision.js';

const key = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const sentences = (text) => (text || '').split(/(?<=[.!?])\s+/).map(key).filter(Boolean);
const repeated = (text) => {
  const seen = new Set();
  for (const k of sentences(text)) {
    if (seen.has(k)) return k;
    seen.add(k);
  }
  return null;
};

test('joinSentences drops a sentence already said, ignoring case and punctuation', () => {
  assert.equal(joinSentences('Yes. Sharing is fair.', 'sharing is fair!'), 'Yes. Sharing is fair.');
  assert.equal(joinSentences('Start at the front.', 'Start at the front. The front is 1st.'), 'Start at the front. The front is 1st.');
  assert.equal(joinSentences('A.', undefined, 'B.'), 'A. B.');
});

const captionsOf = (step) => {
  const out = [step.say, step.showSay, step.after];
  const d = step.decision;
  if (d) {
    out.push(showSentence(d));
    for (const o of d.options) {
      out.push(missSentence(d, o.id));
      let st = newDecisionState();
      out.push(pickDecision(d, st, o.id).say);
      st = pickDecision(d, st, o.id).state;
      for (const p of d.options) out.push(pickDecision(d, st, p.id).say);
    }
  }
  return out.filter(Boolean);
};

const check = (label, scene) => {
  for (const step of scene.steps) {
    for (const text of captionsOf(step)) assert.equal(repeated(text), null, `${label} ${step.id}: repeated sentence in "${text}"`);
  }
};

test('no number sense caption says the same sentence twice', () => {
  for (const tool of NS_TOOL_IDS) for (const task of NS_TOOL_TASKS[tool]) for (const grade of NS_TOOL_GRADES[tool]) for (const level of [0, 1, 2, 3]) for (const seed of [1, 7, 42]) {
    check(`${tool}/${task}/g${grade}/l${level}/s${seed}`, buildNsScene(tool, { task, grade, level, seed }));
  }
});

test('no groups caption says the same sentence twice', () => {
  for (const tool of GP_TOOL_IDS) for (const task of GP_TOOL_TASKS[tool]) for (const grade of GP_TASK_GRADES[task]) for (const level of [0, 1, 2, 3]) for (const seed of [1, 7, 42]) {
    check(`${tool}/${task}/g${grade}/l${level}/s${seed}`, buildGpScene(tool, { task, grade, level, seed }));
  }
});
