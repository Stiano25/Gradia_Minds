import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FR_TOOL_IDS, FR_TOOL_TASKS, FR_TOOL_GRADES, FR_TASK_GRADES, FR_DECISIONS, FR_LADDERS, makeFrItem, isValidFrItem, buildFrScene, frLevelOf, frLookAlikes
} from '../engine/packs/maths/fractions/items.js';
import { frNumbersFit, frOffers, frParts, equalCut, isEqualCut, FR_WHOLE, UNEQUAL_CUTS, GROUP_PARTS, GROUP_EACH } from '../engine/packs/maths/fractions/shared.js';
import { registry } from '../engine/packs/index.js';
import { buildEnginePlanPrompt, planFractionsItem, fractionsMenu } from '../engine/planner.js';
import { validateEnginePlan as validateEnginePlanCpa } from '../engine/planner.js';
// These tests check the planner's own show + tries. The CPA-Word steps added after them (On my own, word steps)
// are covered in engine-cpa.test.js, so they are filtered out here.
const validateEnginePlan = (...args) => {
  const r = validateEnginePlanCpa(...args);
  return { ...r, items: r.items.filter((i) => i.mode !== 'alone' && i.tool !== 'word_problem') };
};

const combos = [];
for (const tool of FR_TOOL_IDS) for (const task of FR_TOOL_TASKS[tool]) for (const grade of FR_TASK_GRADES[task]) combos.push({ tool, task, grade });

const sceneOf = ({ tool, task, grade }, seed, extra = {}) => buildFrScene(tool, { task, grade, level: frLevelOf(tool, task), seed, ...extra });
const decisionsOf = (scene) => scene.steps.map((s) => s.decision ?? s.point).filter(Boolean);
const find = (scene, id) => scene.steps.find((s) => s.id === id);

test('catalog lists every fractions tool with grade bands, tasks and decisions', () => {
  const cat = registry.catalog();
  for (const id of FR_TOOL_IDS) {
    const t = cat.tools.find((x) => x.id === id);
    assert.ok(t, `${id} in catalog`);
    assert.deepEqual(t.grades, FR_TOOL_GRADES[id]);
    assert.ok(t.tasks.length >= 1);
    assert.ok(t.ladder.length >= 1);
    assert.ok(cat.decisions.some((d) => d.tool === id), `${id} has a decision`);
  }
  assert.equal(FR_TOOL_IDS.length, 5);
  assert.equal(FR_DECISIONS.length, 18);
  assert.equal(new Set(FR_DECISIONS.map((d) => d.id)).size, 18);
  for (const d of FR_DECISIONS) assert.ok(d.prompt && d.rule && d.options.length >= 2, d.id);
  for (const m of ['equal_or_unequal_parts', 'name_by_parts', 'bigger_fraction']) assert.ok(cat.contrastSets.some((c) => c.method === m), m);
  assert.ok(cat.patternSteps.some((p) => p.tool === 'fraction_strips'));
  assert.ok(cat.patternSteps.some((p) => p.tool === 'compare_fractions'));
  // every tool has a live ladder of levels
  for (const id of FR_TOOL_IDS) assert.ok(FR_LADDERS[id].length >= 2 && FR_LADDERS[id].every((l) => l.status === 'live'));
});

test('makeFrItem builds a valid item for every tool x task x grade it claims, deterministically', () => {
  for (const { tool, task, grade } of combos) {
    for (let seed = 1; seed <= 25; seed++) {
      const item = makeFrItem({ tool, task, grade, seed, mode: 'show' });
      assert.ok(item, `${tool}/${task}/G${grade}`);
      assert.ok(isValidFrItem(item), `${tool}/${task}/G${grade}/s${seed} ${JSON.stringify(item)}`);
      assert.deepEqual(item, makeFrItem({ tool, task, grade, seed, mode: 'show' }));
      // the saved numbers build the same scene again
      const again = buildFrScene(tool, { task, grade, seed, n: item.n, b: item.b });
      const first = buildFrScene(tool, { task, grade, seed });
      assert.deepEqual(again.steps.map((s) => s.say), first.steps.map((s) => s.say));
    }
  }
  assert.equal(makeFrItem({ tool: 'fair_shares', task: 'nope', grade: 2, seed: 1, mode: 'show' }), null);
  assert.equal(makeFrItem({ tool: 'fraction_of_group', task: 'group_half', grade: 2, seed: 1, mode: 'show' }), null);
  assert.equal(makeFrItem({ tool: 'compare_fractions', task: 'compare_unit', grade: 2, seed: 1, mode: 'show' }), null);
});

test('Grade 1 has no fractions in the seed: no tool, no job, no item', () => {
  for (const tool of FR_TOOL_IDS) {
    assert.ok(!FR_TOOL_GRADES[tool].includes(1), tool);
    for (const task of FR_TOOL_TASKS[tool]) {
      assert.ok(!FR_TASK_GRADES[task].includes(1), task);
      assert.equal(frOffers(tool, task, 1), false);
      assert.equal(makeFrItem({ tool, task, grade: 1, seed: 1, mode: 'show' }), null);
      assert.equal(isValidFrItem({ tool, task, grade: 1, mode: 'show', seed: 1 }), false);
    }
  }
  assert.equal(fractionsMenu(1).tools.length, 0);
});

test('Grade 2 sees halves and quarters of a whole only: never eighths, groups or comparing', () => {
  assert.deepEqual(frParts(2), [2, 4]);
  assert.deepEqual(frParts(3), [2, 4, 8]);
  assert.deepEqual(fractionsMenu(2).tools.map((t) => t.id), ['fair_shares', 'is_it_a_half', 'fraction_strips']);
  assert.deepEqual(fractionsMenu(3).tools.map((t) => t.id), FR_TOOL_IDS);
  assert.deepEqual(fractionsMenu(2).tools.find((t) => t.id === 'fraction_strips').tasks, ['strips_quarters']);
  assert.equal(frNumbersFit('cut_shade', 2, 8), false);
  assert.equal(frNumbersFit('cut_shade', 3, 8), true);
  assert.equal(isValidFrItem({ tool: 'fair_shares', task: 'cut_shade', grade: 2, mode: 'show', level: 2 }), false);
  assert.equal(isValidFrItem({ tool: 'fair_shares', task: 'cut_shade', grade: 3, mode: 'show', level: 2 }), true);
  assert.equal(isValidFrItem({ tool: 'fraction_strips', task: 'strips_quarters', grade: 2, mode: 'show', level: 1 }), false);
  for (const c of combos.filter((x) => x.grade === 2)) {
    for (let seed = 1; seed <= 40; seed++) {
      // even a request for the top ladder level (eighths) gives halves or quarters in Grade 2
      for (const level of [undefined, 0, 1, 2]) {
        const scene = buildFrScene(c.tool, { task: c.task, grade: 2, level, seed });
        const text = JSON.stringify(scene.steps.map((s) => [s.say, s.after, s.decision ?? s.point]));
        assert.ok(!/eighth/i.test(text), `${c.tool}/${c.task} L${level}: ${text}`);
        assert.ok(!/more parts means smaller/i.test(text));
        if (c.tool === 'fair_shares') assert.ok([2, 4].includes(scene.n));
        if (c.tool === 'fraction_strips') assert.deepEqual(scene.rows, [1, 2, 4]);
      }
    }
  }
  assert.equal(buildFrScene('fraction_strips', { task: 'strips_eighths', grade: 2, seed: 1 }).task, 'strips_quarters');
});

test('numbers fit the job and grade', () => {
  assert.equal(frNumbersFit('cut_shade', 2, 4), true);
  assert.equal(frNumbersFit('cut_shade', 2, 3), false);
  assert.equal(frNumbersFit('cut_shade', 3, 4, 2), false);
  assert.equal(frNumbersFit('cut_shade', 3, undefined, 2), false);
  assert.equal(frNumbersFit('half_or_not', 2, 2), false);
  assert.equal(frNumbersFit('strips_quarters', 2, 4), false);
  assert.equal(frNumbersFit('group_half', 3, 2, 6), true);
  assert.equal(frNumbersFit('group_half', 3, 4, 6), false);
  assert.equal(frNumbersFit('group_half', 3, 2, 11), false);
  assert.equal(frNumbersFit('group_eighth', 3, 8, 3), false);
  assert.equal(frNumbersFit('compare_unit', 3, 2, 4), true);
  assert.equal(frNumbersFit('compare_unit', 3, 4, 4), false);
  assert.equal(frNumbersFit('compare_unit', 3, 2, 3), false);
});

test('every scene has steps, and decision points carry a reason for each option', () => {
  for (const c of combos) {
    for (let seed = 1; seed <= 15; seed++) {
      const scene = sceneOf(c, seed);
      assert.ok(scene.steps.length >= 3, `${c.tool}/${c.task} has steps`);
      assert.equal(JSON.stringify(scene.steps.map((s) => [s.id, s.say, s.after])), JSON.stringify(sceneOf(c, seed).steps.map((s) => [s.id, s.say, s.after])));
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
          assert.ok(typeof step.check('nowhere', []) === 'string', `${step.id} says why a wrong touch is wrong`);
        }
      }
      assert.ok(questions >= 2, `${c.tool}/${c.task} asks at least two questions`);
    }
  }
});

test('no emoji, no CBC or KICD in anything a child reads', () => {
  const emoji = /[\u{1F300}-\u{1FAFF}☀-➿]/u;
  for (const c of combos) {
    for (let seed = 1; seed <= 10; seed++) {
      const text = JSON.stringify(sceneOf(c, seed).steps.map((s) => [s.say, s.after, s.decision ?? s.point]));
      assert.ok(!emoji.test(text), text);
      assert.ok(!/\b(CBC|KICD)\b/.test(text));
    }
  }
});

test('fair shares: the whole is cut into equal parts and the names and symbols agree', () => {
  const NAME = { 2: 'one half', 4: 'one quarter', 8: 'one eighth' };
  for (const grade of [2, 3]) for (const task of FR_TOOL_TASKS.fair_shares) for (let seed = 1; seed <= 40; seed++) {
    const scene = buildFrScene('fair_shares', { task, grade, seed });
    assert.ok(frParts(grade).includes(scene.n));
    assert.equal(scene.cut.length, scene.n);
    assert.ok(isEqualCut(scene.cut));
    assert.equal(scene.cut.reduce((a, c) => a + c, 0), FR_WHOLE);
    assert.ok(scene.shaded >= 0 && scene.shaded < scene.n);
    const count = find(scene, 'fr_how_many_parts').decision;
    assert.equal(count.correct, String(scene.n));
    const name = find(scene, 'fr_name').decision;
    assert.equal(name.options.find((o) => o.id === name.correct).label, NAME[scene.n]);
    assert.match(name.reasons.whole, /not all of it/);
    const sym = find(scene, 'fr_symbol').decision;
    assert.equal(sym.options.find((o) => o.id === sym.correct).picture, `frac:1/${scene.n}`);
    assert.ok(sym.options.every((o) => /^frac:\d+\/\d+$/.test(o.picture)));
    // the cut task has the child shade one part; the name task does not
    assert.equal(!!find(scene, 'fr_shade'), task === 'cut_shade');
    // a given number of parts is kept; the ladder levels pick halves, quarters, eighths
    assert.equal(buildFrScene('fair_shares', { task, grade, seed, n: 4 }).n, 4);
  }
  assert.equal(buildFrScene('fair_shares', { task: 'cut_shade', grade: 3, seed: 1, level: 0 }).n, 2);
  assert.equal(buildFrScene('fair_shares', { task: 'cut_shade', grade: 3, seed: 1, level: 1 }).n, 4);
  assert.equal(buildFrScene('fair_shares', { task: 'cut_shade', grade: 3, seed: 1, level: 2 }).n, 8);
  const seen = new Set();
  for (let seed = 1; seed <= 40; seed++) seen.add(buildFrScene('fair_shares', { task: 'cut_shade', grade: 3, seed }).whole);
  assert.deepEqual([...seen].sort(), ['bar', 'chapati', 'orange']);
});

test('is it a half: one cut is equal, the other really is not, and the reason says why', () => {
  for (const cuts of Object.values(UNEQUAL_CUTS)) for (const cut of cuts) {
    assert.equal(cut.reduce((a, c) => a + c, 0), FR_WHOLE);
    assert.ok(!isEqualCut(cut));
    assert.ok(Math.max(...cut) - Math.min(...cut) >= 2);
  }
  assert.ok(isEqualCut(equalCut(8)) && equalCut(8).reduce((a, c) => a + c, 0) === FR_WHOLE);
  for (const grade of [2, 3]) for (const task of ['half_or_not', 'quarter_or_not']) for (let seed = 1; seed <= 60; seed++) {
    const scene = buildFrScene('is_it_a_half', { task, grade, seed });
    const n = task === 'half_or_not' ? 2 : 4;
    assert.equal(scene.n, n);
    assert.equal(scene.equal.length, n);
    assert.equal(scene.unequal.length, n);
    assert.ok(isEqualCut(scene.equal));
    assert.ok(!isEqualCut(scene.unequal), `${task} s${seed} ${scene.unequal}`);
    assert.equal(scene.equal.reduce((a, c) => a + c, 0), FR_WHOLE);
    assert.equal(scene.unequal.reduce((a, c) => a + c, 0), FR_WHOLE);
    assert.ok(Math.max(...scene.unequal) > Math.min(...scene.unequal));
    assert.ok(['left', 'right'].includes(scene.equalSide));
    const which = find(scene, 'fr_which_equal').decision;
    assert.equal(which.correct, scene.equalSide);
    const other = scene.equalSide === 'left' ? 'right' : 'left';
    assert.match(which.reasons[other], /not the same size/);
    const is = find(scene, 'fr_is_fraction').decision;
    assert.equal(is.correct, 'no');
    assert.match(is.reasons.no, task === 'half_or_not' ? /^No\. The parts are not the same size, so it is not a half\.$/ : /^No\. The parts are not the same size, so it is not a quarter\.$/);
    // the bigger part to touch really is the biggest, and a smaller part is refused with a reason
    const tap = find(scene, 'fr_bigger');
    const biggest = Math.max(...scene.unequal);
    assert.equal(scene.unequal[Number(tap.target([]).slice(1))], biggest);
    const small = scene.unequal.findIndex((w) => w < biggest);
    assert.match(tap.check(`p${small}`, []), /smaller/);
  }
  // the equal side is not always the same one
  const sides = new Set();
  for (let seed = 1; seed <= 40; seed++) sides.add(buildFrScene('is_it_a_half', { task: 'half_or_not', grade: 2, seed }).equalSide);
  assert.equal(sides.size, 2);
});

test('fraction of a group: the group divides exactly into equal groups, and one group is the answer', () => {
  for (const task of FR_TOOL_TASKS.fraction_of_group) for (let seed = 1; seed <= 60; seed++) {
    const scene = buildFrScene('fraction_of_group', { task, grade: 3, seed });
    const d = GROUP_PARTS[task];
    assert.equal(scene.n, d);
    assert.equal(scene.total, scene.n * scene.b);
    assert.equal(scene.total % d, 0);
    assert.ok(Number.isInteger(scene.total / d) && scene.total / d === scene.b);
    assert.ok(scene.b >= GROUP_EACH[task].min && scene.b <= GROUP_EACH[task].max);
    assert.equal(scene.chunks.reduce((a, c) => a + c, 0), scene.b);
    assert.equal(find(scene, 'fg_groups').decision.correct, String(d));
    const answer = find(scene, 'fg_answer').decision;
    assert.equal(answer.correct, String(scene.total / d));
    assert.match(answer.reasons[answer.correct], new RegExp(`${scene.total} shared into ${d} equal groups is ${scene.b} in each group`));
    // one tap for every plate in every round, so every group gets its share
    const taps = scene.steps.filter((s) => s.kind === 'tap');
    assert.equal(taps.length, d * scene.chunks.length);
    const ids = [...new Set(taps.map((t) => t.target([])))];
    assert.equal(ids.length, d);
    // a fraction of a group names the same denominator as the groups
    assert.match(scene.steps[0].say, new RegExp(`one ${{ 2: 'half', 4: 'quarter', 8: 'eighth' }[d]}`));
  }
  // half of 8 is 4, a quarter of 12 is 3
  assert.equal(buildFrScene('fraction_of_group', { task: 'group_half', grade: 3, seed: 1, b: 4 }).total, 8);
  assert.equal(find(buildFrScene('fraction_of_group', { task: 'group_half', grade: 3, seed: 1, b: 4 }), 'fg_answer').decision.correct, '4');
  assert.equal(find(buildFrScene('fraction_of_group', { task: 'group_quarter', grade: 3, seed: 1, b: 3 }), 'fg_answer').decision.correct, '3');
  // never in Grade 2
  assert.equal(FR_TOOL_GRADES.fraction_of_group.includes(2), false);
});

test('fraction strips: the equivalences are right', () => {
  for (const grade of [2, 3]) for (let seed = 1; seed <= 40; seed++) {
    const q = buildFrScene('fraction_strips', { task: 'strips_quarters', grade, seed });
    assert.deepEqual(q.rows, [1, 2, 4]);
    // 2 quarters = 1 half: 2 x (1/4) = 1/2, so the answer is 4 / 2
    assert.equal(find(q, 'fs_quarters_in_half').decision.correct, String(4 / 2));
    assert.ok(q.half === 0 || q.half === 1);
    assert.equal(q.steps.find((s) => s.id === 'fs_half').target([]), `h${q.half}`);
    assert.equal(q.steps.find((s) => s.id === 'fs_quarter').target([]), `q${q.half * 2}`);
    assert.equal(q.steps.find((s) => s.id === 'fs_quarter').check('h0', []).length > 4, true);
  }
  for (let seed = 1; seed <= 40; seed++) {
    const e = buildFrScene('fraction_strips', { task: 'strips_eighths', grade: 3, seed });
    assert.deepEqual(e.rows, [1, 2, 4, 8]);
    // 2 eighths = 1 quarter and 4 eighths = 1 half
    assert.equal(find(e, 'fs_eighths_in_quarter').decision.correct, String(8 / 4));
    assert.equal(find(e, 'fs_eighths_in_half').decision.correct, String(8 / 2));
    assert.match(find(e, 'fs_eighths_in_half').decision.reasons['4'], /4 eighths = 1 half/);
    assert.match(find(e, 'fs_eighths_in_quarter').decision.reasons['2'], /2 eighths = 1 quarter/);
    assert.equal(e.steps.find((s) => s.id === 'fs_eighth').check('e7', []), null);
    assert.ok(typeof e.steps.find((s) => s.id === 'fs_eighth').check('q1', []) === 'string');
  }
});

test('comparing: the fraction with fewer parts is more, and the pairs differ', () => {
  const seen = new Set();
  for (let seed = 1; seed <= 80; seed++) {
    const scene = buildFrScene('compare_fractions', { task: 'compare_unit', grade: 3, seed });
    assert.ok([2, 4, 8].includes(scene.n) && [2, 4, 8].includes(scene.b));
    assert.notEqual(scene.n, scene.b);
    seen.add(`${scene.n}/${scene.b}`);
    const small = Math.min(scene.n, scene.b);
    assert.equal(scene.bigger, scene.n === small ? 'left' : 'right');
    assert.equal(find(scene, 'fc_bigger').target([]), scene.bigger);
    assert.equal(find(scene, 'fc_bigger').check(scene.bigger, []), null);
    assert.match(find(scene, 'fc_bigger').check(scene.bigger === 'left' ? 'right' : 'left', []), /smaller/);
    const which = find(scene, 'fc_which_more').decision;
    assert.equal(which.correct, `d${small}`);
    assert.ok(which.options.every((o) => /^frac:1\/\d+$/.test(o.picture)));
    assert.match(which.reasons[which.correct], /fewer parts/);
    assert.equal(find(scene, 'fc_more_parts').decision.correct, 'smaller');
    assert.ok(scene.shadedLeft < scene.n && scene.shadedRight < scene.b);
  }
  assert.ok(seen.size >= 5);
  // levels: 0 is halves and quarters, 1 brings in eighths
  for (let seed = 1; seed <= 20; seed++) {
    const l0 = buildFrScene('compare_fractions', { task: 'compare_unit', grade: 3, seed, level: 0 });
    assert.ok(l0.n !== 8 && l0.b !== 8);
    const l1 = buildFrScene('compare_fractions', { task: 'compare_unit', grade: 3, seed, level: 1 });
    assert.ok(l1.n === 8 || l1.b === 8);
  }
  const given = buildFrScene('compare_fractions', { task: 'compare_unit', grade: 3, seed: 1, n: 2, b: 4 });
  assert.deepEqual([given.n, given.b], [2, 4]);
  assert.equal(given.bigger, 'left');
  assert.equal(FR_TOOL_GRADES.compare_fractions.includes(2), false);
});

test('look-alikes: equal against unequal parts, names by parts, the bigger fraction', () => {
  for (const grade of [2, 3]) for (const tool of ['is_it_a_half', 'fair_shares']) {
    const set = frLookAlikes(tool, 5, grade);
    assert.ok(set.items.length >= 2);
    for (const it of set.items) {
      assert.ok(it.note.length > 0);
      assert.ok(isValidFrItem({ ...it.item, grade, mode: 'show' }), JSON.stringify(it.item));
    }
    assert.deepEqual(set, frLookAlikes(tool, 5, grade));
  }
  assert.equal(frLookAlikes('fair_shares', 5, 2).items.length, 2);
  assert.equal(frLookAlikes('fair_shares', 5, 3).items.length, 3);
  const bigger = frLookAlikes('compare_fractions', 5, 3);
  assert.equal(bigger.items.length, 3);
  for (const it of bigger.items) assert.ok(isValidFrItem({ ...it.item, grade: 3, mode: 'show' }));
  assert.equal(frLookAlikes('compare_fractions', 5, 2), null);
  assert.equal(frLookAlikes('fraction_strips', 5, 2), null);
});

test('planner accepts good fractions items and rejects bad ones', () => {
  const good = { tool: 'fair_shares', task: 'cut_shade', grade: 2, mode: 'show', seed: 3, n: 4 };
  assert.ok(isValidFrItem(good));
  assert.deepEqual(planFractionsItem(good, 2), good);
  assert.equal(isValidFrItem({ ...good, grade: 4 }), false);
  assert.equal(isValidFrItem({ ...good, grade: 1 }), false);
  assert.equal(isValidFrItem({ ...good, task: 'nope' }), false);
  assert.equal(isValidFrItem({ ...good, tool: 'nope' }), false);
  assert.equal(isValidFrItem({ ...good, mode: 'watch' }), false);
  assert.equal(isValidFrItem({ ...good, n: 8 }), false);
  assert.equal(isValidFrItem({ ...good, n: 3 }), false);
  assert.equal(isValidFrItem({ ...good, level: 9 }), false);
  assert.equal(isValidFrItem({ ...good, seed: -1 }), false);
  // a bad request falls back to a safe item the engine builds
  const fixed = planFractionsItem({ tool: 'fair_shares', task: 'nope', n: 500, grade: 2 }, 2);
  assert.ok(isValidFrItem(fixed));
  assert.equal(fixed.tool, 'fair_shares');
  assert.equal(fixed.task, 'cut_shade');
  // a Grade 2 child asked for comparing gets a job the grade offers
  const g2 = planFractionsItem({ tool: 'compare_fractions', task: 'compare_unit' }, 2);
  assert.equal(g2.tool, 'fair_shares');
  assert.ok(isValidFrItem(g2));
  const noEighths = planFractionsItem({ tool: 'fraction_strips', task: 'strips_eighths' }, 2);
  assert.equal(noEighths.task, 'strips_quarters');
  // Grade 1 has no fractions
  assert.equal(planFractionsItem({ tool: 'fair_shares', task: 'cut_shade' }, 1), null);
  const outcomes = ['Identify one half as part of a whole', 'Skip count'];
  const entry = { outcome: 1, fractions: { tool: 'fair_shares', task: 'cut_shade' } };
  const ok = validateEnginePlan({ items: [entry] }, { outcomes, gradeNumber: 2 });
  assert.equal(ok.items.length, 3);
  assert.deepEqual(ok.items.map((i) => i.mode), ['show', 'try', 'try']);
  assert.equal(ok.notEngine.length, 1);
  assert.equal(new Set(ok.items.map((i) => i.seed)).size, 3);
  for (const it of ok.items) assert.ok(isValidFrItem(it));
  const grade4 = validateEnginePlan({ items: [entry] }, { outcomes, gradeNumber: 4 });
  assert.equal(grade4.items.length, 0);
  assert.equal(grade4.rejected.length, 1);
  const grade1 = validateEnginePlan({ items: [entry] }, { outcomes, gradeNumber: 1 });
  assert.equal(grade1.items.length, 0);
  assert.equal(grade1.rejected.length, 1);
});

test('planner fallback gives fractions items, and the prompt offers them by grade', () => {
  const outcomes = ['Find a fraction of a group'];
  const entry = { outcome: 1, fractions: { tool: 'fraction_of_group', task: 'bad_task', n: 99 } };
  const r = validateEnginePlan({ items: [entry] }, { outcomes, gradeNumber: 3 });
  assert.equal(r.items.length, 3);
  for (const it of r.items) {
    assert.equal(it.tool, 'fraction_of_group');
    assert.equal(it.task, 'group_half');
    assert.ok(isValidFrItem(it));
  }
  assert.deepEqual(r.items, validateEnginePlan({ items: [entry] }, { outcomes, gradeNumber: 3 }).items);
  // Grade 2 asked for a group gets a whole
  const r2 = validateEnginePlan({ items: [entry] }, { outcomes, gradeNumber: 2 });
  assert.equal(r2.items.length, 3);
  for (const it of r2.items) assert.equal(it.tool, 'fair_shares');
  assert.equal(fractionsMenu(3).tools.length, 5);
  assert.equal(fractionsMenu(3).tools.find((t) => t.id === 'is_it_a_half').tasks.length, 2);
  const ctx = (g) => ({ gradeNumber: g, grade: `${g}`, strand: { name: 'Numbers' }, subStrand: { name: 'Fractions' } });
  const p3 = buildEnginePlanPrompt(ctx(3), { title: 'T', outcomes });
  assert.match(p3, /FRACTIONS/);
  assert.match(p3, /fraction_of_group/);
  assert.match(p3, /compare_fractions/);
  const p2 = buildEnginePlanPrompt(ctx(2), { title: 'T', outcomes: ['Identify one half and one quarter of a whole'] });
  assert.match(p2, /FRACTIONS/);
  assert.match(p2, /fair_shares/);
  assert.match(p2, /halves and quarters of a whole only/);
  assert.doesNotMatch(p2, /fraction_of_group/);
  assert.doesNotMatch(p2, /compare_fractions/);
  assert.doesNotMatch(p2, /eighth/i);
  const p1 = buildEnginePlanPrompt(ctx(1), { title: 'T', outcomes });
  assert.doesNotMatch(p1, /FRACTIONS/);
});
