import test from 'node:test';
import assert from 'node:assert/strict';
import {
  chartBand, chartPageStart, chartCell, chartRowStart, MOVES, moveFits, moveWrap, wrapNote, chartMoveStages, stagePath, chartSumStages, chartSumFits,
  chartPair, chartBlanks, missingHint, missingChoices, chartPattern, patternCells, chartMoveDecision, chartRowDecision, chartPageDecision,
  chartTensFirstDecision, stageWraps
} from '../engine/packs/maths/placeValue/chart.js';
import {
  columnPlan, columnFits, columnPair, columnFrameValue, columnWritten, columnChips, columnLookAlikes, columnBand
} from '../engine/packs/maths/placeValue/column.js';
import { openHops, openDir, openLineFits, landingWindow, defaultLanding, clampTo, startZone, stageCrossing, landingCallout, openHopCount } from '../engine/packs/maths/openLine.js';
import { digitsOf, placeSentence, pieceBand, compareBand } from '../engine/packs/maths/placeValue/numbers.js';
import { makePlaceValueItem, isValidPlaceValueItem, TOOL_TASKS, columnPairAtLevel, columnRegroups, placeValueNumbersFit } from '../engine/packs/maths/placeValue/items.js';
import { planPlaceValueItem, placeValueMenu } from '../engine/planner.js';
import { makeStory } from '../engine/packs/maths/storyMaker.js';
import { getMethod } from '../engine/methods/index.js';
import { registry } from '../engine/packs/index.js';
import { newDecisionState, pickDecision } from '../engine/core/decision.js';
import { liveLevels } from '../engine/core/toolLadder.js';
import { NUMBER_LINE_LADDER } from '../engine/packs/maths/toolLadders.js';

const wellFormed = (d) => {
  assert.ok(d.id && d.prompt && d.rule);
  assert.ok(d.options.some((o) => o.id === d.correct));
  for (const o of d.options) assert.ok(d.reasons[o.id], `${d.id}: reason for ${o.id}`);
};

// ---- 2a fixes ---------------------------------------------------------------------------------------------------
test('compare stories at level 2 always carry the short question "How many more?"', () => {
  for (const grade of [1, 2, 3]) for (let seed = 1; seed <= 60; seed++) {
    const s = makeStory({ storyType: 'comparing', grade, ladderLevel: 2, seed });
    assert.equal(s.question, 'How many more?');
  }
});

test('Grade 3 reaches 1000: 10 hundreds with a note', () => {
  assert.deepEqual(digitsOf(1000), { hundreds: 10, tens: 0, ones: 0 });
  assert.equal(pieceBand(3).max, 1000);
  assert.equal(compareBand(3).max, 1000);
  assert.match(placeSentence(1000), /10 hundreds make 1 thousand/);
  let seen = false;
  for (let seed = 1; seed <= 100; seed++) {
    const item = makePlaceValueItem({ tool: 'bundles', task: 'build', grade: 3, seed, mode: 'show' });
    assert.ok(isValidPlaceValueItem(item));
    if (item.numbers.a === 1000) seen = true;
  }
  assert.ok(seen);
});

// ---- hundred chart ------------------------------------------------------------------------------------------------
test('hundred chart: cells, pages and moves', () => {
  assert.deepEqual(chartCell(1), { row: 0, col: 0 });
  assert.deepEqual(chartCell(100), { row: 9, col: 9 });
  assert.deepEqual(chartCell(47), { row: 4, col: 6 });
  assert.equal(chartPageStart(100), 1);
  assert.equal(chartPageStart(101), 101);
  assert.equal(chartPageStart(1000), 901);
  assert.equal(chartRowStart(47), 41);
  assert.equal(MOVES.plus_10.dir, 'down');
  assert.equal(MOVES.minus_10.dir, 'up');
  assert.equal(MOVES.plus_1.dir, 'right');
  assert.equal(MOVES.minus_1.dir, 'left');
  for (let n = 1; n <= 90; n++) assert.equal(chartCell(n + 10).row, chartCell(n).row + 1);
  assert.equal(moveWrap(40, 'plus_1'), 'next_row');
  assert.equal(moveWrap(41, 'minus_1'), 'prev_row');
  assert.equal(moveWrap(45, 'plus_1'), null);
  assert.match(wrapNote(40, 'plus_1'), /last number in its row.*41/);
  assert.equal(moveFits(100, 'plus_1', chartBand(2)), false);
  assert.equal(moveFits(200, 'plus_1', chartBand(3)), false);
  assert.equal(moveFits(101, 'minus_1', chartBand(3)), false);
  assert.equal(moveFits(20, 'plus_10', chartBand(1)), false);
});

test('hundred chart: a column keeps the ones, a row keeps the tens', () => {
  for (let n = 1; n <= 100; n += 3) {
    const p = chartPattern(n, 'column', 2);
    assert.ok(p.shown.every((v) => v % 10 === p.shown[0] % 10) && p.next % 10 === p.shown[0] % 10 && p.next === p.shown[2] + 10);
    const r = chartPattern(n, 'row', 2);
    assert.ok(r.shown.every((v) => Math.floor((v - 1) / 10) === Math.floor((r.next - 1) / 10)));
    assert.equal(r.next, r.shown[2] + 1);
    assert.ok(patternCells(n, 'column', 2).every((v) => v % 10 === n % 10));
  }
  for (let n = 101; n <= 1000; n += 37) {
    const p = chartPattern(n, 'column', 3);
    assert.ok(p.shown.every((v) => v % 10 === n % 10) && p.next <= chartPageStart(n) + 99);
  }
});

test('hundred chart: move tasks stay on the page, add and take away by moving give the right answer', () => {
  for (const grade of [1, 2, 3]) for (let seed = 1; seed <= 60; seed++) {
    const item = makePlaceValueItem({ tool: 'hundred_chart', task: 'move', grade, seed, mode: 'try' });
    const stages = chartMoveStages(item.numbers.a, grade, seed);
    assert.equal(stages.length, 2);
    let at = item.numbers.a;
    for (const s of stages) {
      assert.equal(s.from, at);
      for (const v of stagePath(s)) {
        assert.ok(v >= chartBand(grade).min && v <= chartBand(grade).max);
        assert.equal(chartPageStart(v), chartPageStart(item.numbers.a));
      }
      at = s.to;
    }
  }
  for (const op of ['add', 'subtract']) for (const grade of [1, 2, 3]) for (let seed = 1; seed <= 80; seed++) {
    const { a, b } = chartPair(op, grade, seed);
    assert.ok(chartSumFits(op, a, b, grade), `${op} ${grade} ${a} ${b}`);
    const stages = chartSumStages(op, a, b);
    const end = stages[stages.length - 1].to;
    assert.equal(end, op === 'add' ? a + b : a - b);
    assert.equal(stages[0].count, Math.floor(b / 10));
    assert.equal(stages[0].move, op === 'add' ? 'plus_10' : 'minus_10');
    if (b % 10) assert.equal(stages[stages.length - 1].count, b % 10);
    assert.deepEqual(chartPair(op, grade, seed), { a, b });
  }
  const s = chartSumStages('add', 38, 15);
  assert.ok(stageWraps(s[1]).some((t) => /last number in its row/.test(t)));
});

test('hundred chart: blanks are never side by side and every blank has a neighbour to count from', () => {
  for (const grade of [1, 2, 3]) for (let seed = 1; seed <= 80; seed++) {
    const a = makePlaceValueItem({ tool: 'hundred_chart', task: 'missing', grade, seed, mode: 'show' }).numbers.a;
    const blanks = chartBlanks(a, grade, seed);
    assert.ok(blanks.length >= 2 && blanks.includes(a));
    for (const x of blanks) for (const y of blanks) if (x !== y) assert.ok(Math.abs(x - y) !== 1 && Math.abs(x - y) !== 10);
    for (const x of blanks) {
      const h = missingHint(x, blanks, grade);
      assert.ok(!blanks.includes(h.from));
      assert.equal(h.from + MOVES[h.move].delta, x);
      const c = missingChoices(x, grade);
      assert.ok(c.includes(x) && c.length >= 2);
    }
  }
});

test('hundred chart decisions: move, row, page and tens first have reasons and a rule', () => {
  for (const m of Object.keys(MOVES)) {
    const d = chartMoveDecision(m);
    wellFormed(d);
    assert.deepEqual(d.options.map((o) => o.id).sort(), ['down', 'left', 'right', 'up']);
    assert.equal(d.correct, MOVES[m].dir);
    assert.ok(d.prompt.startsWith('Which way do we move for'));
    const wrong = pickDecision(d, newDecisionState(), d.options.find((o) => o.id !== d.correct).id);
    assert.equal(wrong.outcome, 'wrong');
  }
  for (const n of [1, 10, 47, 100]) { wellFormed(chartRowDecision(n)); assert.equal(chartRowDecision(n).correct, `row_${chartRowStart(n)}`); }
  for (const n of [101, 647, 1000]) { wellFormed(chartPageDecision(n)); assert.equal(chartPageDecision(n).correct, `page_${chartPageStart(n)}`); }
  wellFormed(chartTensFirstDecision('add', 25));
});

// ---- column board -------------------------------------------------------------------------------------------------
const checkPlan = (op, a, b) => {
  const plan = columnPlan(op, a, b);
  const label = `${a} ${op} ${b}`;
  assert.equal(plan.answer, op === 'add' ? a + b : a - b);
  const startValue = columnFrameValue(op, plan.start);
  assert.equal(startValue, op === 'add' ? a + b : a, label);
  for (const s of plan.steps) {
    assert.equal(columnFrameValue(op, s.frame), startValue, `${label}: value kept at ${s.kind}`);
    if (s.decision) wellFormed(s.decision);
  }
  const last = plan.steps[plan.steps.length - 1];
  assert.equal(columnWritten(last.frame), plan.answer, `${label}: written answer`);
  assert.equal(plan.steps[0].kind, 'start');
  assert.equal(plan.steps[0].decision.correct, 'ones');
  const order = plan.steps.filter((s) => s.kind === 'sum' || s.kind === 'take').map((s) => s.place);
  assert.deepEqual(order, plan.places.slice().reverse(), `${label}: ones first`);
  for (const s of plan.steps) {
    if (s.kind === 'carry') {
      assert.equal(s.yes, s.total >= 10 && plan.places.indexOf(s.place) > 0, label);
      assert.equal(s.decision.correct, s.yes ? 'yes' : 'no');
    }
    if (s.kind === 'need') assert.equal(s.decision.correct, s.yes ? 'yes' : 'no');
    if (s.kind === 'take') {
      const cell = s.frame.cells[s.place];
      assert.ok(cell.top >= cell.bottom, `${label}: never take away more than we have`);
      assert.equal(s.total, cell.top - cell.bottom);
      assert.ok(s.total >= 0 && s.total <= 9);
    }
    if (s.kind === 'sum') assert.ok(s.total >= 0 && s.total <= 19);
  }
  return plan;
};

test('column board: add plans are right for many random cases, carrying only when a column has 10 or more', () => {
  let carried = 0;
  for (const grade of [2, 3]) for (let seed = 1; seed <= 250; seed++) {
    const { a, b } = columnPair('add', grade, seed);
    assert.ok(columnFits('add', a, b, grade));
    carried += checkPlan('add', a, b).steps.filter((s) => s.kind === 'carry' && s.yes).length;
  }
  assert.ok(carried > 100);
  for (const [a, b] of [[100, 200], [305, 205], [99, 1], [90, 10], [555, 445], [909, 91], [450, 450], [37, 25], [34, 25]]) checkPlan('add', a, b);
  const p = columnPlan('add', 37, 25);
  assert.equal(p.steps[1].say, 'Add the ones first. 7 + 5 = 12.');
  assert.match(p.steps[2].say, /10 or more ones\? Yes\. Tie a bundle and move it to the tens/);
  assert.equal(p.steps[2].frame.cells.tens.carryIn, 1);
  assert.equal(columnPlan('add', 34, 25).steps.filter((s) => s.kind === 'carry' && s.yes).length, 0);
});

test('column board: subtract plans, including a zero in the middle, are right for many random cases', () => {
  let untied = 0;
  for (const grade of [2, 3]) for (let seed = 1; seed <= 250; seed++) {
    const { a, b } = columnPair('subtract', grade, seed);
    assert.ok(columnFits('subtract', a, b, grade));
    untied += checkPlan('subtract', a, b).steps.filter((s) => s.kind === 'untie').length;
  }
  assert.ok(untied > 100);
  for (let a = 100; a <= 999; a += 7) for (const b of [10, 28, 99, 128, 199, 250]) if (b < a) checkPlan('subtract', a, b);
  for (const [a, b] of [[304, 128], [300, 199], [901, 109], [52, 27], [56, 23], [100, 99], [200, 101], [304, 298], [800, 399]]) checkPlan('subtract', a, b);
  const z = columnPlan('subtract', 304, 128);
  assert.deepEqual(z.steps.map((s) => s.kind), ['start', 'need', 'untie_zero', 'untie', 'untie', 'take', 'need', 'take', 'take']);
  assert.equal(z.steps[3].from, 'hundreds');
  assert.equal(z.steps[3].place, 'tens');
  assert.equal(z.steps[4].from, 'tens');
  assert.equal(z.steps[4].place, 'ones');
  const cells = z.steps[4].frame.cells;
  assert.deepEqual([cells.hundreds.top, cells.tens.top, cells.ones.top], [2, 9, 14]);
  assert.equal(z.answer, 176);
  assert.match(z.steps[1].say, /Not enough ones\? Untie a ten: now we have 10 more ones\./);
  assert.equal(columnPlan('subtract', 56, 23).steps.some((s) => s.kind === 'untie'), false);
  assert.equal(columnPlan('subtract', 52, 27).steps.some((s) => s.kind === 'untie'), true);
});

test('column board: the zero decision, chips and look-alike sets', () => {
  const z = columnPlan('subtract', 304, 128).steps.find((s) => s.kind === 'untie_zero');
  wellFormed(z.decision);
  assert.equal(z.decision.correct, 'untie_up');
  for (const c of [0, 4, 9, 12, 18]) {
    const ch = columnChips(c);
    assert.ok(ch.includes(c) && ch.length >= 3 && ch.every((v) => v >= 0));
  }
  for (const op of ['add', 'subtract']) for (const grade of [2, 3]) for (let seed = 1; seed <= 40; seed++) {
    const set = columnLookAlikes(op, seed, grade);
    assert.equal(set.items.length, 3);
    for (const it of set.items) {
      assert.ok(columnFits(op, it.item.a, it.item.b, grade), `${op} ${grade} ${JSON.stringify(it.item)}`);
      assert.ok(it.note);
    }
    const regroups = set.items.map((it) => columnPlan(op, it.item.a, it.item.b).steps.filter((s) => (op === 'add' ? s.kind === 'carry' && s.yes : s.kind === 'untie')).length);
    assert.equal(regroups[0], 0, 'the first look-alike needs no regrouping');
    assert.ok(regroups[1] > 0, 'the second one regroups');
    assert.deepEqual(columnLookAlikes(op, seed, grade), set);
  }
  const sub3 = columnLookAlikes('subtract', 3, 3).items[2].item;
  assert.ok(columnPlan('subtract', sub3.a, sub3.b).steps.some((s) => s.kind === 'untie_zero'));
  assert.equal(columnBand(4).min > columnBand(4).max, true);
});

test('column board: ladder levels pick sums with the right amount of regrouping', () => {
  for (const op of ['add', 'subtract']) for (const grade of [2, 3]) for (let seed = 1; seed <= 20; seed++) {
    const p0 = columnPairAtLevel(op, grade, seed, 0);
    const p1 = columnPairAtLevel(op, grade, seed, 1);
    assert.equal(columnRegroups(op, p0.a, p0.b), 0);
    assert.equal(columnRegroups(op, p1.a, p1.b), 1);
  }
});

// ---- items, catalog, planner --------------------------------------------------------------------------------------
test('items: the two new tools make valid, deterministic items that fit their grades', () => {
  for (const tool of ['hundred_chart', 'column_board']) for (const task of TOOL_TASKS[tool]) for (const grade of [1, 2, 3]) for (let seed = 1; seed <= 60; seed++) {
    const item = makePlaceValueItem({ tool, task, grade, seed, mode: 'try' });
    if (tool === 'column_board' && grade === 1 && task === 'column_subtract') { assert.equal(item, null); continue; } // Grade 1 only adds in columns
    assert.ok(item, `${tool} ${task} ${grade}`);
    assert.equal(isValidPlaceValueItem(item), true, JSON.stringify(item));
    assert.deepEqual(makePlaceValueItem({ tool, task, grade, seed, mode: 'try' }), item);
    assert.equal(placeValueNumbersFit(task, item.numbers, grade), true);
    if (grade === 1 && tool === 'hundred_chart') assert.ok(item.numbers.a <= 20 && (item.numbers.b ?? 0) <= 20);
    if (grade === 2) assert.ok(item.numbers.a <= 100);
  }
});

test('catalog: the hundred chart and column board are listed with grades, tasks, ladders and decisions', () => {
  const cat = registry.catalog();
  const hc = cat.tools.find((t) => t.id === 'hundred_chart');
  const cb = cat.tools.find((t) => t.id === 'column_board');
  assert.deepEqual(hc.grades, [1, 2, 3]);
  assert.deepEqual(cb.grades, [1, 2, 3]);
  assert.deepEqual(cb.tasks.find((t) => t.id === 'column_add').grades, [1, 2, 3]);
  assert.deepEqual(cb.tasks.find((t) => t.id === 'column_subtract').grades, [2, 3]);
  assert.deepEqual(hc.tasks.map((t) => t.id), ['find', 'move', 'missing', 'chart_add', 'chart_subtract']);
  assert.deepEqual(cb.tasks.map((t) => t.id), ['column_add', 'column_subtract']);
  assert.deepEqual(liveLevels(hc.ladder).map((l) => l.level), [0, 1, 2, 3]);
  assert.deepEqual(liveLevels(cb.ladder).map((l) => l.level), [0, 1, 2]);
  for (const id of ['chart_move', 'chart_row', 'chart_page', 'chart_tens_first', 'column_start', 'carry_when', 'untie_when', 'untie_zero']) {
    const d = cat.decisions.find((x) => x.id === id);
    assert.ok(d && d.rule && d.options.length >= 2, id);
  }
  assert.ok(cat.patternSteps.some((p) => p.tool === 'hundred_chart'));
  assert.equal(liveLevels(NUMBER_LINE_LADDER).length, 4);
});

test('planner: new tools are validated, fall back safely and keep both numbers for two-number tasks', () => {
  const good = { tool: 'column_board', task: 'column_subtract', numbers: { a: 304, b: 128 }, grade: 3, mode: 'try' };
  assert.deepEqual(planPlaceValueItem(good, 3), { ...good, seed: 1 });
  const chart = { tool: 'hundred_chart', task: 'chart_add', numbers: { a: 34, b: 25 }, grade: 2, mode: 'show' };
  assert.deepEqual(planPlaceValueItem(chart, 2).numbers, { a: 34, b: 25 });
  assert.deepEqual(planPlaceValueItem({ tool: 'hundred_chart', task: 'find', numbers: { a: 47 }, mode: 'show' }, 2).numbers, { a: 47, b: 0 });
  const fb = planPlaceValueItem(good, 1); // Grade 1 has no column subtract: it falls back to column add
  assert.ok(fb && fb.tool === 'column_board' && fb.task === 'column_add' && isValidPlaceValueItem(fb));
  for (const raw of [
    { tool: 'column_board', task: 'column_add', numbers: { a: 99, b: 99 }, mode: 'show' },
    { tool: 'column_board', task: 'column_subtract', numbers: { a: 20, b: 90 }, mode: 'try' },
    { tool: 'hundred_chart', task: 'chart_add', numbers: { a: 95, b: 40 }, mode: 'show' },
    { tool: 'hundred_chart', task: 'find', numbers: { a: 500 }, mode: 'show' }
  ]) for (const grade of [2, 3]) {
    const f = planPlaceValueItem(raw, grade);
    assert.ok(f && isValidPlaceValueItem(f), JSON.stringify(f));
    assert.equal(f.grade, grade);
  }
  assert.ok(placeValueMenu(2).tools.some((t) => t.id === 'column_board'));
  assert.ok(placeValueMenu(1).tools.some((t) => t.id === 'column_board'));
  assert.ok(placeValueMenu(1).tools.some((t) => t.id === 'hundred_chart'));
});

// ---- open number line ---------------------------------------------------------------------------------------------
test('open number line: the step plan covers every hop, in order, with room on the line', () => {
  let tested = 0;
  for (const id of ['add_tens_ones', 'sub_tens_ones', 'count_up_missing', 'count_on', 'count_back', 'jump_back_to_ten', 'jump_forward_to_ten']) {
    const m = getMethod(id);
    if (!m.stages) continue;
    for (const grade of m.grades) for (let i = 0; i < 40; i++) {
      const n = m.random(grade);
      const plan = m.steps(n);
      const stages = m.stages(n);
      if (!openLineFits(stages, 520)) continue;
      tested++;
      const hops = openHops(stages);
      assert.equal(hops.length, openHopCount(stages));
      assert.equal(hops.length, plan.length);
      hops.forEach((h, k) => {
        assert.equal(h.from, plan[k].from);
        assert.equal(h.to, plan[k].to);
        assert.equal(h.size, plan[k].size);
      });
      const dir = openDir(stages);
      const zone = startZone(dir, 48, 592);
      let x = dir > 0 ? zone.min : zone.max;
      assert.ok(x >= 48 && x <= 592);
      hops.forEach((h, k) => {
        const after = hops.slice(k + 1);
        const win = landingWindow(dir, x, h, after, 48, 592);
        assert.ok(win.min <= win.max);
        const nx = defaultLanding(dir, x, h, after, 48, 592);
        assert.ok(nx >= win.min && nx <= win.max);
        assert.ok((nx - x) * dir > 0, 'goes the right way');
        assert.ok(nx >= 48 && nx <= 592, `inside the line: ${nx}`);
        assert.equal(clampTo(nx + 1000, win), win.max);
        x = nx;
      });
    }
  }
  assert.ok(tested > 20, `tested ${tested}`);
  const h1 = { stage: 0, k: 0, from: 0, to: 1, size: 1, last: true };
  const h10 = { ...h1, to: 10, size: 10 };
  assert.ok(defaultLanding(1, 100, h10, [], 48, 592) > defaultLanding(1, 100, h1, [], 48, 592));
  assert.equal(openLineFits([{ from: 0, to: 15, size: 5, hops: 3 }], 520), false);
  assert.equal(openLineFits([{ from: 10, to: 20, size: 10, hops: 1 }, { from: 20, to: 17, size: 1, hops: 3 }], 520), false);
});

test('open number line: crossings and landings are called out', () => {
  assert.equal(stageCrossing({ from: 27, to: 35, size: 1, hops: 8 }), 'We cross 30, a ten.');
  assert.equal(stageCrossing({ from: 27, to: 30, size: 1, hops: 3 }), 'We land on 30, a new ten.');
  assert.equal(stageCrossing({ from: 34, to: 26, size: 1, hops: 8 }), 'We cross 30, a ten.');
  assert.equal(stageCrossing({ from: 30, to: 37, size: 1, hops: 7 }), null);
  assert.equal(stageCrossing({ from: 70, to: 120, size: 10, hops: 5 }), 'We cross 100, a hundred.');
  assert.equal(landingCallout(800, 10), '800, a new hundred!');
  assert.equal(landingCallout(30, 1), '30, a new ten!');
  assert.equal(landingCallout(34, 1), null);
  assert.equal(landingCallout(30, 10), null);
});
