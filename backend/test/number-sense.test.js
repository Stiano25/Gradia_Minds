import test from 'node:test';
import assert from 'node:assert/strict';
import {
  NS_TOOL_IDS, NS_TOOL_TASKS, NS_TOOL_GRADES, NS_DECISIONS, makeNsItem, isValidNsItem, nsNumbersFit, buildNsScene, ladderLevelOf
} from '../engine/packs/maths/numberSense/items.js';
import { registry } from '../engine/packs/index.js';
import { buildEnginePlanPrompt, planNumberSenseItem, numberSenseMenu } from '../engine/planner.js';
import { validateEnginePlan as validateEnginePlanCpa } from '../engine/planner.js';
// These tests check the planner's own show + tries. The CPA-Word steps added after them (On my own, word steps)
// are covered in engine-cpa.test.js, so they are filtered out here.
const validateEnginePlan = (...args) => {
  const r = validateEnginePlanCpa(...args);
  return { ...r, items: r.items.filter((i) => i.mode !== 'alone' && i.tool !== 'word_problem') };
};

const GRADES = [1, 2, 3];
const GRADE_MAX = { 1: 20, 2: 100, 3: 1000 };
const combos = [];
for (const tool of NS_TOOL_IDS) for (const task of NS_TOOL_TASKS[tool]) for (const grade of NS_TOOL_GRADES[tool]) combos.push({ tool, task, grade });

test('catalog lists every number sense tool with grade bands, tasks and decisions', () => {
  const cat = registry.catalog();
  for (const id of NS_TOOL_IDS) {
    const t = cat.tools.find((x) => x.id === id);
    assert.ok(t, `${id} in catalog`);
    assert.deepEqual(t.grades, [1, 2, 3]);
    assert.ok(t.tasks.length >= 1);
    assert.ok(t.ladder.length >= 1);
    assert.ok(cat.decisions.some((d) => d.tool === id), `${id} has a decision`);
  }
  assert.equal(NS_TOOL_IDS.length, 8);
  assert.ok(NS_DECISIONS.length >= 30);
  for (const d of NS_DECISIONS) assert.ok(d.prompt && d.rule && d.options.length >= 2, d.id);
});

test('makeNsItem builds a valid item for every tool x task x grade it claims, deterministically', () => {
  for (const { tool, task, grade } of combos) {
    for (let seed = 1; seed <= 20; seed++) {
      const item = makeNsItem({ tool, task, grade, seed, mode: 'show' });
      assert.ok(item, `${tool}/${task}/G${grade}`);
      assert.ok(isValidNsItem(item), `${tool}/${task}/G${grade}/s${seed} ${JSON.stringify(item)}`);
      assert.deepEqual(item, makeNsItem({ tool, task, grade, seed, mode: 'show' }));
    }
  }
  assert.equal(makeNsItem({ tool: 'counting', task: 'nope', grade: 1, seed: 1, mode: 'show' }), null);
});

test('numbers fit the grade', () => {
  for (const { tool, task, grade } of combos) {
    for (let seed = 1; seed <= 20; seed++) {
      const item = makeNsItem({ tool, task, grade, seed, mode: 'try' });
      const max = GRADE_MAX[grade];
      if (item.n !== undefined && tool !== 'patterns') assert.ok(item.n <= max, `${tool}/${task}/G${grade} n=${item.n}`);
      if (item.b !== undefined) assert.ok(item.b <= max);
    }
  }
  assert.equal(nsNumbersFit('words_match', 1, 45), false);
  assert.equal(nsNumbersFit('look_dice', 1, 50), false);
});

test('every scene has steps, and decision points carry a reason for each option', () => {
  for (const { tool, task, grade } of combos) {
    for (let seed = 1; seed <= 10; seed++) {
      const scene = buildNsScene(tool, { task, grade, level: ladderLevelOf(tool, task), seed });
      assert.ok(scene.steps.length >= 1, `${tool}/${task} has steps`);
      // the same steps play in show, try and alone modes
      for (const step of scene.steps) {
        assert.ok(step.id && step.kind, `${tool}/${task} step shape`);
        const d = step.decision ?? step.point;
        if (!d) continue;
        assert.ok(d.id && d.prompt && d.rule, `${d.id} id/prompt/rule`);
        assert.ok(d.options.some((o) => o.id === d.correct), `${d.id} correct is an option`);
        for (const o of d.options) assert.ok(d.reasons[o.id], `${d.id} reason for ${o.id}`);
      }
    }
  }
});

test('bonds are for 5 and 10 at the ladder levels', () => {
  for (let seed = 1; seed <= 40; seed++) {
    assert.equal(buildNsScene('number_bonds', { task: 'bond_whole', grade: 1, level: 0, seed }).whole, 5);
    assert.equal(buildNsScene('number_bonds', { task: 'bond_missing', grade: 1, level: 1, seed }).whole, 10);
    assert.equal(buildNsScene('number_bonds', { task: 'bond_ways', grade: 1, level: 2, seed }).whole, 10);
  }
  assert.equal(nsNumbersFit('bond_whole', 1, 21), false);
  assert.equal(nsNumbersFit('bond_whole', 1, 2), false);
});

test('ordinals stop at 20th (10th in Grade 1)', () => {
  assert.equal(nsNumbersFit('ordinal_who', 1, 11), false);
  assert.equal(nsNumbersFit('ordinal_who', 2, 20), true);
  assert.equal(nsNumbersFit('ordinal_who', 3, 21), false);
  assert.equal(nsNumbersFit('ordinal_who', 2, 10, 11), false);
  for (const grade of GRADES) for (let seed = 1; seed <= 30; seed++) {
    const item = makeNsItem({ tool: 'ordinals', task: 'ordinal_position', grade, seed, mode: 'show' });
    assert.ok(item.n <= (grade === 1 ? 10 : 20));
    assert.ok(item.b >= 1 && item.b <= item.n);
  }
});

test('planner accepts good number sense items and rejects bad ones', () => {
  const good = { tool: 'quick_looks', task: 'look_dice', grade: 1, mode: 'show', seed: 3, n: 4 };
  assert.ok(isValidNsItem(good));
  assert.deepEqual(planNumberSenseItem(good, 1), good);
  assert.equal(isValidNsItem({ ...good, grade: 4 }), false);
  assert.equal(isValidNsItem({ ...good, task: 'look_nothing' }), false);
  assert.equal(isValidNsItem({ ...good, tool: 'nope' }), false);
  assert.equal(isValidNsItem({ ...good, mode: 'watch' }), false);
  assert.equal(isValidNsItem({ ...good, n: 99 }), false);
  // a bad request falls back to a safe item the engine builds
  const fixed = planNumberSenseItem({ tool: 'counting', task: 'nope', n: 500, grade: 1 }, 1);
  assert.ok(isValidNsItem(fixed));
  assert.equal(fixed.tool, 'counting');
  assert.equal(fixed.task, NS_TOOL_TASKS.counting[0]);
  assert.equal(planNumberSenseItem({ tool: 'counting' }, 7), null);
  const outcomes = ['Count objects', 'Name positions'];
  const entry = { outcome: 1, sense: { tool: 'counting', task: 'count_line' } };
  const ok = validateEnginePlan({ items: [entry] }, { outcomes, gradeNumber: 1 });
  assert.equal(ok.items.length, 3);
  assert.deepEqual(ok.items.map((i) => i.mode), ['show', 'try', 'try']);
  assert.equal(ok.notEngine.length, 1);
  assert.equal(new Set(ok.items.map((i) => i.seed)).size, 3);
  const grade4 = validateEnginePlan({ items: [entry] }, { outcomes, gradeNumber: 4 });
  assert.equal(grade4.items.length, 0);
  assert.equal(grade4.rejected.length, 1);
});

test('planner fallback gives number sense items for a number-concept lesson, and the prompt offers them', () => {
  const outcomes = ['Say the ordinal positions'];
  const entry = { outcome: 1, sense: { tool: 'ordinals', task: 'bad_task', n: 99 } };
  for (const grade of GRADES) {
    const r = validateEnginePlan({ items: [entry] }, { outcomes, gradeNumber: grade });
    assert.equal(r.items.length, 3);
    for (const it of r.items) {
      assert.equal(it.tool, 'ordinals');
      assert.ok(isValidNsItem(it));
    }
    const again = validateEnginePlan({ items: [entry] }, { outcomes, gradeNumber: grade });
    assert.deepEqual(r.items, again.items);
    assert.equal(numberSenseMenu(grade).tools.length, 8);
    const prompt = buildEnginePlanPrompt({ gradeNumber: grade, grade: `${grade}`, strand: { name: 'Numbers' }, subStrand: { name: 'Number concept' } }, { title: 'T', outcomes });
    assert.match(prompt, /NUMBER CONCEPTS/);
    assert.match(prompt, /subitising/);
    assert.match(prompt, /20th/);
  }
});
