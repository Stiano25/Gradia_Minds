import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GP_TOOL_IDS, GP_TOOL_TASKS, GP_TOOL_GRADES, GP_TASK_GRADES, GP_DECISIONS, makeGpItem, isValidGpItem, buildGpScene, gpLevelOf, gpLookAlikes
} from '../engine/packs/maths/groups/items.js';
import { GP_TIMES_TASKS, gpNumbersFit, gpOffers, skipSteps, skipMaxHops } from '../engine/packs/maths/groups/shared.js';
import { registry } from '../engine/packs/index.js';
import { buildEnginePlanPrompt, validateEnginePlan, planGroupsItem, groupsMenu } from '../engine/planner.js';

const GRADES = [1, 2, 3];
const combos = [];
for (const tool of GP_TOOL_IDS) for (const task of GP_TOOL_TASKS[tool]) for (const grade of GP_TASK_GRADES[task]) combos.push({ tool, task, grade });

const sceneOf = ({ tool, task, grade }, seed) => buildGpScene(tool, { task, grade, level: gpLevelOf(tool, task), seed });

test('catalog lists every groups tool with grade bands, tasks and decisions', () => {
  const cat = registry.catalog();
  for (const id of GP_TOOL_IDS) {
    const t = cat.tools.find((x) => x.id === id);
    assert.ok(t, `${id} in catalog`);
    assert.deepEqual(t.grades, GP_TOOL_GRADES[id]);
    assert.ok(t.tasks.length >= 1);
    assert.ok(t.ladder.length >= 1);
    assert.ok(cat.decisions.some((d) => d.tool === id), `${id} has a decision`);
  }
  assert.equal(GP_TOOL_IDS.length, 4);
  assert.ok(GP_DECISIONS.length >= 20);
  for (const d of GP_DECISIONS) assert.ok(d.prompt && d.rule && d.options.length >= 2, d.id);
  assert.ok(cat.contrastSets.some((c) => c.method === 'groups_of_or_in_each'));
  assert.ok(cat.patternSteps.some((p) => p.tool === 'skip_line'));
});

test('makeGpItem builds a valid item for every tool x task x grade it claims, deterministically', () => {
  for (const { tool, task, grade } of combos) {
    for (let seed = 1; seed <= 20; seed++) {
      const item = makeGpItem({ tool, task, grade, seed, mode: 'show' });
      assert.ok(item, `${tool}/${task}/G${grade}`);
      assert.ok(isValidGpItem(item), `${tool}/${task}/G${grade}/s${seed} ${JSON.stringify(item)}`);
      assert.deepEqual(item, makeGpItem({ tool, task, grade, seed, mode: 'show' }));
      // the saved numbers build the same scene again
      const again = buildGpScene(tool, { task, grade, level: gpLevelOf(tool, task), seed, n: item.n, b: item.b });
      assert.deepEqual(again.steps.map((s) => s.say), sceneOf({ tool, task, grade }, seed).steps.map((s) => s.say));
    }
  }
  assert.equal(makeGpItem({ tool: 'arrays', task: 'nope', grade: 2, seed: 1, mode: 'show' }), null);
  // a job a grade does not offer is not built
  assert.equal(makeGpItem({ tool: 'arrays', task: 'array_read', grade: 1, seed: 1, mode: 'show' }), null);
  assert.equal(makeGpItem({ tool: 'times_ten', task: 'ten_bundles', grade: 1, seed: 1, mode: 'show' }), null);
});

test('numbers fit the grade band', () => {
  const MAX = { 1: 20, 2: 100, 3: 100 };
  for (const { tool, task, grade } of combos) {
    for (let seed = 1; seed <= 30; seed++) {
      const item = makeGpItem({ tool, task, grade, seed, mode: 'try' });
      const total = tool === 'times_ten' ? item.n * 10 : item.n * item.b;
      assert.ok(total <= MAX[grade] || (grade === 3 && total <= 100), `${tool}/${task}/G${grade} total ${total}`);
      if (tool === 'equal_groups') {
        const hi = grade === 1 ? { n: 4, b: 5 } : grade === 2 ? { n: 5, b: 5 } : { n: 6, b: 10 };
        assert.ok(item.n >= 2 && item.n <= hi.n && item.b >= 2 && item.b <= hi.b, `${task}/G${grade} ${item.n}x${item.b}`);
      }
      if (tool === 'times_ten') assert.ok(item.n >= 2 && item.n <= (grade === 3 ? 9 : 10));
      if (tool === 'skip_line') assert.ok(skipSteps(task, grade).includes(item.b) && item.n >= 2 && item.n <= skipMaxHops(task, grade, item.b));
      if (task === 'array_turn') assert.notEqual(item.n, item.b);
    }
  }
  // Grade 1 skip counting is by 2, 5 and 10 within 20
  assert.deepEqual(skipSteps('skip_count', 1), [2, 5, 10]);
  assert.equal(gpNumbersFit('skip_count', 1, 3, 10), false);
  assert.equal(gpNumbersFit('skip_count', 1, 4, 5), true);
  assert.equal(gpNumbersFit('skip_count', 1, 5, 5), false);
  assert.equal(gpNumbersFit('skip_times', 2, 6, 3), false);
  assert.equal(gpNumbersFit('skip_times', 2, 5, 10), true);
  assert.equal(gpNumbersFit('ten_bundles', 3, 10), false);
  assert.equal(gpNumbersFit('ten_bundles', 3, 9), true);
  assert.equal(gpNumbersFit('ten_bundles', 2, 10), true);
  assert.equal(gpNumbersFit('groups_equal', 1, 5), false);
  assert.equal(gpNumbersFit('groups_equal', 1, undefined, 3), false);
  assert.equal(gpNumbersFit('array_turn', 3, 4, 4), false);
  assert.equal(gpNumbersFit('ten_bundles', 3, 4, 5), false);
});

test('Grade 1 has no multiplication: no times jobs, and no times sign or repeated addition anywhere', () => {
  for (const tool of GP_TOOL_IDS) for (const task of GP_TOOL_TASKS[tool]) {
    if (GP_TIMES_TASKS.includes(task)) assert.equal(gpOffers(tool, task, 1), false, `${task} is not offered in Grade 1`);
  }
  const g1 = combos.filter((c) => c.grade === 1);
  assert.deepEqual([...new Set(g1.map((c) => c.task))].sort(), ['groups_equal', 'groups_make', 'skip_count']);
  for (const c of g1) for (let seed = 1; seed <= 20; seed++) {
    const text = JSON.stringify(sceneOf(c, seed).steps.map((s) => [s.say, s.after, s.decision, s.point && s.point.prompt]));
    assert.ok(!text.includes('×'), `${c.task} G1 has no times sign`);
    assert.ok(!/\d \+ \d/.test(text), `${c.task} G1 has no repeated addition`);
  }
});

test('every scene has steps, and decision points carry a reason for each option', () => {
  for (const c of combos) {
    for (let seed = 1; seed <= 15; seed++) {
      const scene = sceneOf(c, seed);
      assert.ok(scene.steps.length >= 2, `${c.tool}/${c.task} has steps`);
      assert.deepEqual(JSON.stringify(scene.steps.map((s) => [s.id, s.say, s.after])), JSON.stringify(sceneOf(c, seed).steps.map((s) => [s.id, s.say, s.after])));
      let questions = 0;
      for (const step of scene.steps) {
        assert.ok(step.id && step.kind && step.say, `${c.tool}/${c.task} step shape`);
        const d = step.decision ?? step.point;
        if (!d) continue;
        questions += 1;
        assert.ok(d.id && d.prompt && d.rule, `${d.id} id/prompt/rule`);
        assert.ok(d.options.some((o) => o.id === d.correct), `${d.id} correct is an option`);
        for (const o of d.options) assert.ok(d.reasons[o.id] && d.reasons[o.id].length > 4, `${d.id} reason for ${o.id}`);
        if (step.kind === 'tap') {
          const t = step.target([]);
          assert.ok(t, `${step.id} has a target`);
          assert.equal(step.check(t, []), null, `${step.id} accepts its target`);
        }
      }
      assert.ok(questions >= 1, `${c.tool}/${c.task} asks at least one question`);
    }
  }
});

test('equal groups: the reason names the group that is different, and making groups equal moves one thing', () => {
  let unequal = 0;
  let equal = 0;
  for (const grade of GRADES) for (let seed = 1; seed <= 60; seed++) {
    const s = buildGpScene('equal_groups', { task: 'groups_equal', grade, level: 0, seed });
    const d = s.steps.find((x) => x.id === 'group_equal').decision;
    if (s.equal) {
      equal += 1;
      assert.equal(d.correct, 'yes');
      assert.ok(s.sizes.every((x) => x === s.b));
    } else {
      unequal += 1;
      assert.equal(d.correct, 'no');
      assert.match(d.reasons.no, new RegExp(`Group ${s.odd + 1} has ${s.sizes[s.odd]}`));
      assert.match(d.reasons.no, new RegExp(`${s.b}`));
      assert.equal(s.sizes.filter((x) => x !== s.b).length, 1);
      if (grade === 1) assert.ok(s.sizes.reduce((a, c) => a + c, 0) <= 20);
    }
    const m = buildGpScene('equal_groups', { task: 'groups_make', grade, level: 1, seed });
    assert.equal(m.sizes.reduce((a, c) => a + c, 0), m.n * m.b, 'moving keeps the total');
    assert.equal(m.sizes[m.odd], m.b + 1);
    assert.equal(m.sizes[m.to], m.b - 1);
    assert.notEqual(m.odd, m.to);
    assert.equal(m.moveId, `t${m.odd}-${m.b}`);
  }
  assert.ok(equal > 10 && unequal > 10, 'both equal and unequal groups come up');
});

test('groups of: the total, repeated addition and times say the same thing', () => {
  for (const grade of [2, 3]) for (let seed = 1; seed <= 30; seed++) {
    const s = buildGpScene('equal_groups', { task: 'groups_count', grade, level: 2, seed });
    assert.equal(s.total, s.n * s.b);
    const d = s.steps.find((x) => x.id === 'group_total').decision;
    assert.equal(d.correct, String(s.total));
    assert.match(d.reasons[d.correct], new RegExp(`${s.n} × ${s.b} = ${s.total}`));
    const taps = s.steps.filter((x) => x.kind === 'tap');
    assert.equal(taps.length, s.n);
    assert.equal(taps[taps.length - 1].label('g0', []), String(s.total));
  }
});

test('arrays: the turned array has the same total, 3 x 5 = 5 x 3', () => {
  for (const grade of [2, 3]) for (let seed = 1; seed <= 30; seed++) {
    const s = buildGpScene('arrays', { task: 'array_turn', grade, level: 1, seed });
    assert.equal(s.total, s.n * s.b);
    const fact = s.steps.find((x) => x.id === 'array_turned_fact').decision;
    assert.equal(fact.correct, String(s.n * s.b));
    assert.match(fact.prompt, new RegExp(`${s.b} × ${s.n}`));
    const rows = s.steps.find((x) => x.id === 'array_turned_rows').decision;
    assert.equal(rows.correct, String(s.b));
    assert.ok(s.steps.some((x) => x.id === 'ar_turn'));
  }
});

test('skip line: landings are multiples of the step, and times jobs end in n x b', () => {
  for (const { tool, task, grade } of combos.filter((c) => c.tool === 'skip_line')) {
    for (let seed = 1; seed <= 30; seed++) {
      const s = sceneOf({ tool, task, grade }, seed);
      assert.equal(s.total, s.n * s.b);
      const hops = s.steps.filter((x) => x.meta && x.meta.hop);
      assert.equal(hops.length, s.n);
      hops.forEach((x, i) => assert.equal(x.meta.hop, i + 1));
      for (const x of hops.filter((h) => h.decision)) assert.equal(x.decision.correct, String(x.meta.hop * s.b));
      const fact = s.steps.find((x) => x.id === 'skip_times_fact');
      assert.equal(Boolean(fact), task === 'skip_times');
      if (fact) assert.equal(fact.decision.correct, String(s.total));
    }
  }
});

test('times ten: n bundles is n tens is n x 10', () => {
  for (const grade of [2, 3]) for (let seed = 1; seed <= 30; seed++) for (const level of [0, 1]) {
    const s = buildGpScene('times_ten', { task: 'ten_bundles', grade, level, seed });
    assert.equal(s.total, s.n * 10);
    if (level === 0) assert.ok(s.n <= 5);
    assert.equal(s.steps.find((x) => x.id === 'tens_how_many').decision.correct, String(s.n));
    assert.equal(s.steps.find((x) => x.id === 'tens_times').decision.correct, String(s.total));
  }
});

test('look-alikes: groups of against in each group', () => {
  for (const grade of GRADES) {
    const set = gpLookAlikes('equal_groups', 5, grade);
    assert.equal(set.items.length, 3);
    for (const it of set.items) {
      assert.ok(it.note.length > 0);
      assert.ok(isValidGpItem({ tool: 'equal_groups', task: 'groups_count', grade: Math.max(2, grade), mode: 'show', n: it.item.n, b: it.item.b }), JSON.stringify(it.item));
    }
    assert.deepEqual(set, gpLookAlikes('equal_groups', 5, grade));
  }
  assert.equal(gpLookAlikes('arrays', 5, 2), null);
});

test('planner accepts good groups items and rejects bad ones', () => {
  const good = { tool: 'equal_groups', task: 'groups_count', grade: 2, mode: 'show', seed: 3, n: 3, b: 4 };
  assert.ok(isValidGpItem(good));
  assert.deepEqual(planGroupsItem(good, 2), good);
  assert.equal(isValidGpItem({ ...good, grade: 4 }), false);
  assert.equal(isValidGpItem({ ...good, grade: 1 }), false);
  assert.equal(isValidGpItem({ ...good, task: 'nope' }), false);
  assert.equal(isValidGpItem({ ...good, tool: 'nope' }), false);
  assert.equal(isValidGpItem({ ...good, mode: 'watch' }), false);
  assert.equal(isValidGpItem({ ...good, n: 99 }), false);
  assert.equal(isValidGpItem({ ...good, level: 9 }), false);
  // a bad request falls back to a safe item the engine builds
  const fixed = planGroupsItem({ tool: 'equal_groups', task: 'nope', n: 500, grade: 1 }, 1);
  assert.ok(isValidGpItem(fixed));
  assert.equal(fixed.tool, 'equal_groups');
  assert.equal(fixed.task, 'groups_equal');
  // Grade 1 asked for a times job gets a job it offers
  const g1 = planGroupsItem({ tool: 'skip_line', task: 'skip_times', grade: 1 }, 1);
  assert.equal(g1.task, 'skip_count');
  const noArrays = planGroupsItem({ tool: 'arrays', task: 'array_read', grade: 1 }, 1);
  assert.equal(noArrays.tool, 'equal_groups');
  assert.equal(planGroupsItem({ tool: 'arrays' }, 7), null);
  const outcomes = ['Make equal groups', 'Skip count'];
  const entry = { outcome: 1, groups: { tool: 'equal_groups', task: 'groups_equal' } };
  const ok = validateEnginePlan({ items: [entry] }, { outcomes, gradeNumber: 1 });
  assert.equal(ok.items.length, 3);
  assert.deepEqual(ok.items.map((i) => i.mode), ['show', 'try', 'try']);
  assert.equal(ok.notEngine.length, 1);
  assert.equal(new Set(ok.items.map((i) => i.seed)).size, 3);
  const grade4 = validateEnginePlan({ items: [entry] }, { outcomes, gradeNumber: 4 });
  assert.equal(grade4.items.length, 0);
  assert.equal(grade4.rejected.length, 1);
});

test('planner fallback gives groups items for an equal-groups lesson, and the prompt offers them by grade', () => {
  const outcomes = ['Use arrays to find the total'];
  const entry = { outcome: 1, groups: { tool: 'arrays', task: 'bad_task', n: 99 } };
  for (const grade of [2, 3]) {
    const r = validateEnginePlan({ items: [entry] }, { outcomes, gradeNumber: grade });
    assert.equal(r.items.length, 3);
    for (const it of r.items) {
      assert.equal(it.tool, 'arrays');
      assert.equal(it.task, 'array_read');
      assert.ok(isValidGpItem(it));
    }
    assert.deepEqual(r.items, validateEnginePlan({ items: [entry] }, { outcomes, gradeNumber: grade }).items);
    assert.equal(groupsMenu(grade).tools.length, 4);
    const prompt = buildEnginePlanPrompt({ gradeNumber: grade, grade: `${grade}`, strand: { name: 'Numbers' }, subStrand: { name: 'Multiplication' } }, { title: 'T', outcomes });
    assert.match(prompt, /EQUAL GROUPS/);
    assert.match(prompt, /times_ten/);
  }
  // Grade 1: only equal groups and skip counting, with no multiplication
  const m1 = groupsMenu(1);
  assert.deepEqual(m1.tools.map((t) => t.id), ['equal_groups', 'skip_line']);
  assert.deepEqual(m1.tools.find((t) => t.id === 'equal_groups').tasks, ['groups_equal', 'groups_make']);
  assert.deepEqual(m1.tools.find((t) => t.id === 'skip_line').tasks, ['skip_count']);
  const p1 = buildEnginePlanPrompt({ gradeNumber: 1, grade: '1', strand: { name: 'Numbers' }, subStrand: { name: 'Groups' } }, { title: 'T', outcomes });
  assert.match(p1, /Grade 1 has no multiplication/);
  const r1 = validateEnginePlan({ items: [{ outcome: 1, groups: { tool: 'arrays', task: 'array_read' } }] }, { outcomes, gradeNumber: 1 });
  assert.equal(r1.items.length, 3);
  for (const it of r1.items) assert.equal(it.tool, 'equal_groups');
});
