// Automatic guardrails: sweeps EVERY step in the skill map (no grade or step is named here), so a new grade or step is
// covered the moment it is added. Items, narration, why words, titles and the step graph are all checked.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as map from '../engine/skillMap/index.js';
import { withinStepLimits } from '../engine/skillMap/limits.js';
import { getMethod } from '../engine/methods/index.js';
import { buildActivity, buildReviewActivity, chooseWays } from '../engine/rules/activity.js';
import { nextActivity, blankState } from '../engine/rules/path.js';
import { isValidWordItem } from '../engine/planner.js';
import { registry } from '../engine/core/registry.js';
import { narrationProblems, whyForStep, NARRATION_LIMITS } from '../engine/content/engineNarration.js';
import { BANNED_PHRASES } from '../engine/content/stepContent.js';

const SEEDS = Array.from({ length: 50 }, (_, i) => i + 1);
const STEPS = map.SKILL_STEPS.filter((s) => s.stages.length);
const words = (s) => String(s).trim().split(/\s+/).filter(Boolean).length;
const learning = (stageIndex, rounds = []) => ({ ...blankState(), status: 'learning', stageIndex, rounds });
const clean = (stageIndex, n) => Array.from({ length: n }, (_, k) => ({ correct: true, hinted: false, at: k + 1, stageIndex }));
const textOf = (nar) => [nar.intro, ...nar.lines].join(' ');
const numsIn = (s) => (String(s).match(/\d+/g) || []).map(Number);

/** Expected modes of the counted items, per section (4/4/2): the first counted 'try', the rest 'alone'; stage 0 section 1 all 'try';
 *  section 2 starts with 'try' only for a step with ways data (it uses 2 kinds there). */
const expectedCounted = (step, stageIndex) => {
  const ways = chooseWays(step, null).length > 1;
  const sec = (size, firstTry, allTry) => Array.from({ length: size }, (_, c) => (allTry || (firstTry && c === 0) ? 'try' : 'alone'));
  return [...sec(4, true, stageIndex === 0), ...sec(4, ways, false), ...sec(2, false, false)];
};

/** Every activity the sweep looks at: each stage, 50 seeds, show me on and off, plus reviews. */
function* activities() {
  for (const step of STEPS) {
    for (let i = 0; i < step.stages.length; i++) {
      for (const seed of SEEDS) {
        for (const showMe of [true, false]) {
          // blank progress, and progress with clean rounds (word stages move up their levels)
          for (const rounds of [[], clean(i, 3)]) {
            yield { step, i, seed, label: `${step.id} stage ${i} seed ${seed} showMe ${showMe}`, activity: buildActivity(step, learning(i, rounds), { grade: step.grade, showMe, seed }) };
          }
        }
      }
    }
    for (const seed of SEEDS) {
      yield { step, i: step.stages.length - 1, seed, label: `${step.id} review seed ${seed}`, review: true, activity: buildReviewActivity(step, { ...blankState(), status: 'finished' }, { grade: step.grade, seed }) };
    }
  }
}

const checkNarration = (step, stage, item, label) => {
  const nar = item.narration;
  assert.ok(nar, `${label}: show item has no narration`);
  const L = NARRATION_LIMITS;
  assert.deepEqual(narrationProblems(nar), [], `${label}: ${JSON.stringify(nar)}`);
  assert.ok(nar.lines.length >= L.minLines && nar.lines.length <= L.maxLines, `${label}: line count`);
  assert.ok(nar.intro && words(nar.intro) <= L.intro, `${label}: intro missing or too long`);
  nar.lines.forEach((l) => assert.ok(words(l) <= L.line, `${label}: long line ${l}`));
  assert.ok(!/[{}]/.test(textOf(nar)), `${label}: unfilled placeholder`);
  assert.equal(new Set(nar.lines).size, nar.lines.length, `${label}: duplicate lines`);
  assert.notEqual(nar.intro, nar.lines[0], `${label}: intro equals line 1`);
  assert.match(nar.lines[0], /^(Look|See)\b/, `${label}: first line`);
  const t = textOf(nar).toLowerCase();
  for (const b of BANNED_PHRASES) assert.ok(!t.includes(b), `${label}: banned phrase ${b}`);
  const method = getMethod(item.method);
  const op = method?.op || (stage.kind === 'word' ? null : /^\dA/.test(step.id) ? 'add' : /^\dS/.test(step.id) ? 'sub' : null);
  if (op === 'add' && stage.kind !== 'word') assert.ok(!/take away|taking away|subtract|minus|how many (are )?left|left over/.test(t), `${label}: subtraction words in addition: ${t}`);
  if (op === 'sub' && stage.kind !== 'word') assert.ok(!/altogether/.test(t), `${label}: addition word in subtraction: ${t}`);
  if (method && item.numbers) {
    const n = item.numbers;
    const all = numsIn(textOf(nar));
    if (method.id === 'count_on') {
      const hi = Math.max(n.a, n.b), lo = Math.min(n.a, n.b);
      assert.ok(numsIn(nar.lines[0]).includes(hi) || numsIn(nar.lines[1] || '').includes(hi), `${label}: start ${hi} not said`);
      assert.ok(all.includes(method.answer(n)), `${label}: answer not said`);
      assert.ok(all.includes(lo), `${label}: hop ${lo} not said`);
    }
    if (method.op === 'add' || method.op === 'sub') {
      assert.ok(all.includes(method.answer(n)), `${label}: answer ${method.answer(n)} not in narration: ${t}`);
    }
  }
};

const checkItem = (step, i, item, label) => {
  const stage = step.stages[i];
  assert.ok(item.id && item.mode, `${label}: id and mode`);
  const method = getMethod(item.method);
  if (method) {
    const n = item.numbers;
    assert.ok(n && Number.isInteger(n.a) && Number.isInteger(n.b), `${label}: numbers`);
    assert.ok(method.isValid(n, step.grade), `${label}: invalid numbers ${JSON.stringify(n)} for ${method.id} in grade ${step.grade}`);
    assert.ok(withinStepLimits(step, method, n), `${label}: ${JSON.stringify(n)} breaks step limits`);
    const ans = method.answer(n);
    assert.ok(Number.isFinite(ans), `${label}: answer`);
    if (step.maxAnswer !== undefined) assert.ok(ans <= step.maxAnswer, `${label}: answer ${ans} over ${step.maxAnswer}`);
    if (step.minAnswer !== undefined) assert.ok(ans >= step.minAnswer, `${label}: answer ${ans} under ${step.minAnswer}`);
    if (step.maxOperand !== undefined) [n.a, n.b, n.c].filter((v) => v !== undefined).forEach((v) => assert.ok(v <= step.maxOperand, `${label}: operand ${v}`));
    if (step.minOperand !== undefined) assert.ok(Math.max(...[n.a, n.b, n.c].filter((v) => v !== undefined)) >= step.minOperand, `${label}: no operand reaches ${step.minOperand}: ${JSON.stringify(n)}`);
    if (stage.jump) assert.equal(n.b, stage.jump, `${label}: jump size`);
    if (stage.kind === 'method') assert.equal(method.id, stage.tool, `${label}: method`);
  } else if (stage.kind === 'word') {
    assert.equal(item.tool, 'word_problem', label);
    assert.equal(item.storyType, stage.storyType, `${label}: story type`);
    assert.ok(isValidWordItem(item), `${label}: invalid word item`);
  } else {
    assert.equal(item.tool, stage.tool, `${label}: tool`);
    const tasks = stage.tasks?.length ? stage.tasks : stage.task ? [stage.task] : [];
    if (tasks.length && item.task) assert.ok(tasks.includes(item.task), `${label}: task ${item.task}`);
  }
  if (item.mode === 'show') checkNarration(step, stage, item, label);
};

test('sweep: every stage of every step builds valid items (50 seeds, show me on and off, reviews)', () => {
  let n = 0;
  const failures = new Map(); // one message per step and stage, so a run lists everything that is wrong
  for (const { step, i, label, activity, review } of activities()) {
    try {
    assert.equal(activity.stageIndex, i, `${label}: stage`);
    if (review) {
      assert.equal(activity.items.length, 3, `${label}: items`);
      assert.deepEqual(activity.items.map((it) => it.mode), ['alone', 'alone', 'alone'], label);
    } else {
      const counted = activity.items.filter((it) => it.mode !== 'show');
      assert.equal(counted.length, 10, `${label}: counted items`);
      assert.deepEqual(counted.map((it) => it.section), [1, 1, 1, 1, 2, 2, 2, 2, 3, 3], `${label}: sections`);
      assert.deepEqual(counted.map((it) => it.mode), expectedCounted(step, i), label);
      assert.ok(activity.items.every((it) => it.section >= 1 && it.section <= 3), `${label}: section range`);
      const shows = activity.items.filter((it) => it.mode === 'show');
      assert.equal(shows.length, (activity.showMe ? 1 : 0) + (chooseWays(step, null).length > 1 ? 1 : 0), `${label}: show items`);
      shows.forEach((it) => assert.equal(activity.items[activity.items.findIndex((x) => x.section === it.section)], it, `${label}: show leads its section`));
    }
    activity.items.forEach((item, k) => checkItem(step, i, item, `${label} item ${k}`));
    } catch (err) {
      const key = `${step.id}/${i}/${String(err.message).slice(0, 25)}`;
      if (!failures.has(key)) failures.set(key, err.message);
    }
    n++;
  }
  assert.deepEqual([...failures.values()].slice(0, 30), []);
  assert.ok(n > 1000);
});

test('sweep: every step with a method stage can show a different set of numbers (not one fixed item)', () => {
  for (const step of STEPS) {
    step.stages.forEach((st, i) => {
      if (st.kind !== 'method') return;
      const seen = new Set();
      for (const seed of SEEDS) {
        const a = buildActivity(step, learning(i), { grade: step.grade, seed });
        a.items.forEach((it) => seen.add(JSON.stringify(it.numbers)));
      }
      assert.ok(seen.size >= 3, `${step.id} stage ${i} (${st.tool}) makes only ${seen.size} different number sets`);
    });
  }
});

test('why: every step with a why has words within limits and a decision in the catalog', () => {
  const decisions = new Set(registry.catalog().decisions.map((d) => d.id));
  for (const step of map.SKILL_STEPS.filter((s) => s.why)) {
    const w = whyForStep(step);
    assert.ok(w, `${step.id}: why words`);
    assert.ok(w.childPrompt && words(w.childPrompt) <= NARRATION_LIMITS.childPrompt, `${step.id}: childPrompt ${w.childPrompt}`);
    assert.ok(w.explanation && words(w.explanation) <= NARRATION_LIMITS.explanation, `${step.id}: explanation ${w.explanation}`);
    assert.ok(!/[{}]|undefined|NaN/.test(`${w.childPrompt} ${w.explanation}`), `${step.id}: placeholder`);
    if (step.why.decision) for (const d of [step.why.decision, ...(step.why.alsoDecisions || [])]) assert.ok(decisions.has(d), `${step.id}: decision ${d} not in the catalog`);
    else assert.ok(step.why.text, `${step.id}: why needs a decision or text`);
  }
});

test('titles: childTitle has at most 5 words', () => {
  for (const step of STEPS) {
    assert.ok(step.childTitle, `${step.id}: childTitle missing`);
    assert.ok(words(step.childTitle) <= 5, `${step.id}: childTitle "${step.childTitle}" has ${words(step.childTitle)} words`);
  }
});

test('graph: no cycles, no unknown or later-grade prerequisites, skill map checker is clean', () => {
  assert.deepEqual(map.validateSkillMap(), []);
  const color = new Map();
  const visit = (id, trail) => {
    assert.notEqual(color.get(id), 1, `cycle through ${[...trail, id].join(' -> ')}`);
    if (color.get(id) === 2) return;
    color.set(id, 1);
    for (const b of map.getStep(id).buildsOn) { assert.ok(map.getStep(b), `${id}: unknown prerequisite ${b}`); visit(b, [...trail, id]); }
    color.set(id, 2);
  };
  map.SKILL_STEPS.forEach((s) => visit(s.id, []));
});

test('graph: every grade in the map has a first step a new child can start', () => {
  const grades = [...new Set(map.SKILL_STEPS.map((s) => s.grade))];
  assert.ok(grades.length >= 3);
  for (const g of grades) {
    const next = nextActivity(map, {}, g, 0);
    assert.equal(next.type, 'step', `grade ${g}: no first step`);
    const step = map.getStep(next.stepId);
    assert.equal(step.grade, g, `grade ${g}: first step ${step.id} is from grade ${step.grade}`);
    assert.equal(next.showMe, true);
    const a = buildActivity(step, null, { grade: g, showMe: next.showMe, seed: 1 });
    assert.equal(a.items.filter((it) => it.mode !== 'show').length, 10);
  }
});
