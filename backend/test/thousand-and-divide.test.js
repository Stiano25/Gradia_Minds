import test from 'node:test';
import assert from 'node:assert/strict';
import {
  digitsOf, numberToWords, expandedForm, expandedParts, placeSentence, placesUsed, needsThousands, PLACES_K, thousandBand
} from '../engine/packs/maths/placeValue/numbers.js';
import {
  applyTrade, canTrade, tradePlan, nextTrade, piecesValue, samePieces, reverseTrade, compareNumbers, comparePlaces
} from '../engine/packs/maths/placeValue/logic.js';
import { comparePlaceDecision, tradeDecision, tradeDownDecision } from '../engine/packs/maths/placeValue/decisions.js';
import {
  placeValueNumberK, placeValueNumbersFit, isValidPlaceValueItem, pieceSetup, readChoices
} from '../engine/packs/maths/placeValue/items.js';
import { GP_TOOL_IDS, GP_TOOL_TASKS, GP_TOOL_GRADES, makeGpItem, isValidGpItem, buildGpScene, gpLevelOf, GP_DECISIONS } from '../engine/packs/maths/groups/items.js';
import { gpOffers, GP_DIVIDE_TASKS } from '../engine/packs/maths/groups/shared.js';
import { getStep, validateSkillMap } from '../engine/skillMap/index.js';
import { buildActivity } from '../engine/rules/activity.js';
import { narrationForStage } from '../engine/content/engineNarration.js';

// ---- The thousand piece and the thousands column ------------------------------------------------------------------

test('digits with a thousands place; without it 1000 is still 10 hundreds', () => {
  assert.deepEqual(digitsOf(1000, true), { thousands: 1, hundreds: 0, tens: 0, ones: 0 });
  assert.deepEqual(digitsOf(4072, true), { thousands: 4, hundreds: 0, tens: 7, ones: 2 });
  assert.deepEqual(digitsOf(1000), { hundreds: 10, tens: 0, ones: 0 });
  assert.deepEqual(placesUsed(1000, true), PLACES_K);
  assert.deepEqual(placesUsed(999, true), ['hundreds', 'tens', 'ones']);
  assert.equal(needsThousands(999, 1000), true);
  assert.equal(needsThousands(999, 20), false);
});

test('words, expanded form and the place sentence with a thousands place', () => {
  assert.equal(numberToWords(1000, true), 'one thousand');
  assert.equal(numberToWords(1234, true), 'one thousand two hundred and thirty-four');
  assert.equal(numberToWords(2005, true), 'two thousand and five');
  assert.equal(numberToWords(1001), '1001', 'without the thousands place the words stop at 1000');
  assert.equal(expandedForm(2050, true), '2000 + 50');
  assert.deepEqual(expandedParts(3405, true).map((p) => [p.place, p.value]), [['thousands', 3000], ['hundreds', 400], ['ones', 5]]);
  assert.equal(placeSentence(1000, true), '1000 is 1 thousand, 0 hundreds, 0 tens and 0 ones.');
  assert.match(placeSentence(1000), /10 hundreds make 1 thousand/);
});

test('trade rules: 10 hundreds make 1 thousand, and back; the value never changes', () => {
  const ten = { hundreds: 10, tens: 0, ones: 0 };
  assert.equal(canTrade({ hundreds: 9, tens: 0, ones: 0 }, 'hundreds_to_thousand'), false);
  assert.equal(canTrade(ten, 'hundreds_to_thousand'), true);
  const up = applyTrade(ten, 'hundreds_to_thousand');
  assert.deepEqual(up, { thousands: 1, hundreds: 0, tens: 0, ones: 0 });
  assert.equal(piecesValue(up), 1000);
  assert.equal(piecesValue(applyTrade(up, 'thousand_to_hundreds')), 1000);
  assert.deepEqual(applyTrade(up, 'thousand_to_hundreds'), { thousands: 0, hundreds: 10, tens: 0, ones: 0 });
  // a trade that cannot happen leaves the pieces alone
  assert.equal(applyTrade({ thousands: 0, hundreds: 3, tens: 0, ones: 0 }, 'hundreds_to_thousand').hundreds, 3);
  assert.equal(reverseTrade('hundreds_to_thousand'), 'thousand_to_hundreds');
  assert.equal(reverseTrade('thousand_to_hundreds'), 'hundreds_to_thousand');
  assert.equal(samePieces({ hundreds: 1, tens: 0, ones: 0 }, { thousands: 0, hundreds: 1, tens: 0, ones: 0 }), true);
});

test('trade plans with the thousand piece reach the goal', () => {
  assert.deepEqual(tradePlan({ hundreds: 10, tens: 0, ones: 0 }, { thousands: 1, hundreds: 0, tens: 0, ones: 0 }), ['hundreds_to_thousand']);
  assert.deepEqual(tradePlan({ thousands: 1, hundreds: 0, tens: 0, ones: 0 }, { thousands: 0, hundreds: 10, tens: 0, ones: 0 }), ['thousand_to_hundreds']);
  // 1,230 as 12 hundreds and 3 tens: one trade up
  assert.deepEqual(tradePlan({ thousands: 0, hundreds: 12, tens: 3, ones: 0 }, { thousands: 1, hundreds: 2, tens: 3, ones: 0 }), ['hundreds_to_thousand']);
  // a thousand with a ten broken into ones: trade up the ones, the thousand is already there
  for (let seed = 1; seed <= 40; seed++) {
    const n = placeValueNumberK('trade_up', seed);
    const { start, want } = pieceSetup('base_ten', 'trade_up', n, 3, seed);
    assert.equal(piecesValue(start), n);
    assert.equal(piecesValue(want), n);
    const plan = tradePlan(start, want);
    assert.ok(plan.includes('hundreds_to_thousand'), `${n} ${JSON.stringify(plan)}`);
    let p = start;
    for (const t of plan) p = applyTrade(p, t);
    assert.ok(samePieces(p, want));
    const down = pieceSetup('base_ten', 'trade_down', n, 3, seed);
    assert.equal(piecesValue(down.want), n);
    assert.deepEqual(tradePlan(down.start, down.want), ['thousand_to_hundreds']);
  }
  assert.equal(nextTrade({ thousands: 1, hundreds: 0, tens: 0, ones: 0 }, { thousands: 0, hundreds: 10, tens: 0, ones: 0 }), 'thousand_to_hundreds');
});

test('the questions for the thousand piece', () => {
  assert.equal(tradeDecision(10, 'hundreds').correct, 'yes');
  assert.equal(tradeDecision(9, 'hundreds').correct, 'no');
  assert.match(tradeDecision(10, 'hundreds').prompt, /10 hundreds/);
  assert.equal(tradeDecision(10, 'hundreds').rule, 'Ten hundreds make one thousand.');
  const down = tradeDownDecision(10, 0, 'hundreds');
  assert.equal(down.correct, 'break');
  assert.match(down.reasons.break, /One thousand is 10 hundreds/);
});

test('comparing with a thousands place: the thousands decide 1000 against 999', () => {
  const r = compareNumbers(1000, 999, true);
  assert.equal(r.symbol, '>');
  assert.equal(r.deciding, 'thousands');
  assert.deepEqual(comparePlaces(1000, 999, true), PLACES_K);
  assert.equal(comparePlaceDecision(1000, 999, true).correct, 'thousands');
  assert.deepEqual(comparePlaceDecision(1000, 999, true).options.map((o) => o.id), PLACES_K);
  // without it nothing changes (the old tools)
  assert.equal(compareNumbers(1000, 999).deciding, 'hundreds');
  for (const [a, b] of [[1000, 1000], [1000, 100], [999, 1000], [1000, 901]]) {
    const k = compareNumbers(a, b, true);
    assert.equal(k.symbol, a === b ? '=' : a > b ? '>' : '<', `${a} ${b}`);
  }
});

test('numbers above 1000 are for the thousand tools only, Grade 3', () => {
  const band = thousandBand();
  assert.deepEqual(band, { min: 1000, max: 9999 });
  assert.equal(placeValueNumbersFit('build', { a: 2345 }, 3, 'base_ten'), true);
  assert.equal(placeValueNumbersFit('read', { a: 2345 }, 3, 'place_value_chart'), true);
  assert.equal(placeValueNumbersFit('expanded', { a: 9999 }, 3, 'place_value_chart'), true);
  assert.equal(placeValueNumbersFit('build', { a: 2345 }, 3, 'bundles'), false);
  assert.equal(placeValueNumbersFit('build', { a: 2345 }, 3), false);
  assert.equal(placeValueNumbersFit('build', { a: 2345 }, 2, 'base_ten'), false);
  assert.equal(placeValueNumbersFit('compare', { a: 2345, b: 100 }, 3, 'base_ten'), false);
  assert.equal(placeValueNumbersFit('build', { a: 10000 }, 3, 'base_ten'), false);
  assert.equal(placeValueNumbersFit('build', { a: 1000 }, 3, 'bundles'), true, '1000 itself stays valid everywhere');
  assert.equal(isValidPlaceValueItem({ tool: 'base_ten', task: 'trade_up', numbers: { a: 3456 }, grade: 3, mode: 'try', seed: 1 }), true);
  assert.equal(isValidPlaceValueItem({ tool: 'bundles', task: 'build', numbers: { a: 3456 }, grade: 3, mode: 'try', seed: 1 }), false);
});

test('thousand numbers are in band, repeatable, and trade tasks have no zero', () => {
  for (const task of ['build', 'trade_up', 'trade_down', 'read', 'expanded']) {
    for (let seed = 1; seed <= 60; seed++) {
      const n = placeValueNumberK(task, seed);
      assert.ok(n >= 1000 && n <= 4999, `${task} ${n}`);
      assert.equal(n, placeValueNumberK(task, seed));
      if (task === 'trade_up' || task === 'trade_down') assert.ok(!String(n).slice(1).includes('0'), `${n} has no zero`);
    }
  }
  for (let seed = 1; seed <= 30; seed++) {
    const c = readChoices(placeValueNumberK('read', seed), 3);
    assert.ok(c.length >= 3);
  }
});

test('3W2 builds numbers with the thousand piece in its base-ten and chart stages; the other thousand steps stay as they were', () => {
  assert.deepEqual(validateSkillMap(), []);
  const step = getStep('3W2');
  assert.deepEqual(step.stages.map((s) => s.tool), ['bundles', 'base_ten', 'place_value_chart']);
  assert.equal(step.stages[0].thousands, undefined);
  assert.equal(step.stages[1].thousands, true);
  assert.equal(step.stages[2].thousands, true);
  for (let seed = 1; seed <= 20; seed++) {
    for (const stageIndex of [1, 2]) {
      const a = buildActivity(step, state(stageIndex), { grade: 3, seed, showMe: true });
      assert.equal(a.items.filter((i) => i.mode !== 'show').length, 10);
      for (const item of a.items) {
        assert.ok(item.numbers.a >= 1000, `${item.tool} ${JSON.stringify(item.numbers)}`);
        assert.ok(isValidPlaceValueItem(item));
      }
    }
    // the bundles stage is unchanged: numbers stay up to 1000
    for (const item of buildActivity(step, state(0), { grade: 3, seed }).items) assert.ok(item.numbers.a <= 1000);
  }
  for (const id of ['3W1', '3W3', '3W4', '3W5']) assert.ok(getStep(id).stages.every((s) => s.thousands === undefined), id);
});

// ---- Divide three ways --------------------------------------------------------------------------------------------

const DIVIDE_TASKS = ['divide_say', 'divide_tiles', 'divide_bar'];
const state = (stageIndex) => ({ stageIndex, rounds: [], status: 'learning' });

test('divide_ways is a groups tool for Grades 2 and 3 with three jobs, and no Grade 1', () => {
  assert.ok(GP_TOOL_IDS.includes('divide_ways'));
  assert.deepEqual(GP_TOOL_TASKS.divide_ways, DIVIDE_TASKS);
  assert.deepEqual(GP_TOOL_GRADES.divide_ways, [2, 3]);
  for (const t of DIVIDE_TASKS) {
    assert.ok(GP_DIVIDE_TASKS.includes(t));
    assert.equal(gpOffers('divide_ways', t, 1), false);
    assert.equal(gpOffers('divide_ways', t, 2), true);
  }
  assert.equal(makeGpItem({ tool: 'divide_ways', task: 'divide_say', grade: 1, seed: 1, mode: 'show' }), null);
  for (const id of ['div_sign', 'div_each', 'div_read', 'div_tile', 'div_part', 'div_bar_sentence']) assert.ok(GP_DECISIONS.some((d) => d.id === id && d.tool === 'divide_ways'), id);
});

test('the division sentence is true: whole ÷ groups = each, exact, within the grade', () => {
  for (const grade of [2, 3]) for (const task of DIVIDE_TASKS) for (let seed = 1; seed <= 40; seed++) {
    const item = makeGpItem({ tool: 'divide_ways', task, grade, seed, mode: 'show' });
    assert.ok(isValidGpItem(item));
    const s = buildGpScene('divide_ways', { task, grade, level: gpLevelOf('divide_ways', task), seed, n: item.n, b: item.b });
    assert.equal(s.total, s.n * s.b);
    assert.equal(s.sentence, `${s.total} ÷ ${s.n} = ${s.b}`);
    assert.equal(s.total % s.n, 0);
    if (grade === 2) assert.ok(s.total <= 25 && s.n >= 2 && s.n <= 5 && s.b >= 2 && s.b <= 5, s.sentence);
    else assert.ok(s.total <= 50);
    // the answer question has the right answer
    const each = s.steps.find((x) => x.id === 'div_each' || x.id === 'div_part');
    assert.equal(each.decision.correct, String(s.b));
    assert.match(each.after, new RegExp(`^${s.total} ÷ ${s.n} = ${s.b}$`));
    // the same numbers build the same words
    const again = buildGpScene('divide_ways', { task, grade, level: 0, seed, n: s.n, b: s.b });
    assert.deepEqual(again.steps.map((x) => x.say), s.steps.map((x) => x.say));
  }
});

test('tile writing: the five tiles in order spell the sentence, a wrong tile says why, no two number tiles look alike', () => {
  for (const grade of [2, 3]) for (let seed = 1; seed <= 60; seed++) {
    const s = buildGpScene('divide_ways', { task: 'divide_tiles', grade, level: 1, seed });
    const taps = s.steps.filter((x) => x.kind === 'tap');
    assert.equal(taps.length, 5);
    const label = (id) => s.tiles.find((t) => t.id === id).label;
    assert.equal(taps.map((t) => label(t.target([]))).join(' '), s.sentence);
    // every tray tile has its own label, except the one number the sentence uses twice (2 ÷ 2 = 2)
    assert.equal(new Set(s.tiles.map((t) => t.label)).size, s.tiles.length - (s.n === s.b ? 1 : 0), s.sentence);
    assert.ok(s.tiles.some((t) => t.label === '×'), 'a times tile is on the tray');
    for (const [k, t] of taps.entries()) {
      assert.equal(t.check(t.target([]), []), null);
      for (const wrong of s.tiles.filter((x) => x.label !== label(t.target([])))) {
        const why = t.check(wrong.id, []);
        assert.ok(typeof why === 'string' && why.length > 10, `${s.sentence} slot ${k} tile ${wrong.label}`);
      }
    }
    assert.match(taps[0].check('times', []), /× is for multiplying/);
    assert.equal(s.steps[s.steps.length - 1].id, 'dv_done');
  }
});

test('bar model and say it: the questions agree with the sentence', () => {
  for (const grade of [2, 3]) for (let seed = 1; seed <= 40; seed++) {
    const bar = buildGpScene('divide_ways', { task: 'divide_bar', grade, level: 2, seed });
    const sentence = bar.steps.find((x) => x.id === 'div_bar_sentence').decision;
    assert.equal(sentence.options.find((o) => o.id === sentence.correct).label, bar.sentence);
    assert.ok(sentence.options.every((o) => o.id === sentence.correct || o.label !== bar.sentence));
    assert.match(bar.steps[0].say, new RegExp(`all ${bar.total}`));
    const say = buildGpScene('divide_ways', { task: 'divide_say', grade, level: 0, seed });
    const read = say.steps.find((x) => x.id === 'div_read').decision;
    assert.equal(read.options.find((o) => o.id === read.correct).label, say.sentence);
    assert.equal(say.steps.find((x) => x.id === 'div_sign').decision.correct, 'share');
  }
});

test('2D3 uses the tool three ways, then the word story; the words are short; no audio is offered', () => {
  const step = getStep('2D3');
  assert.deepEqual(step.stages.map((s) => s.task ?? s.kind), ['divide_say', 'divide_tiles', 'divide_bar', 'word']);
  assert.ok(step.stages.slice(0, 3).every((s) => s.tool === 'divide_ways' && s.kind === 'pack'));
  for (let seed = 1; seed <= 15; seed++) {
    step.stages.forEach((stage, stageIndex) => {
      const a = buildActivity(step, state(stageIndex), { grade: 2, seed, showMe: true });
      assert.equal(a.items.filter((i) => i.mode !== 'show').length, 10);
      if (stage.kind === 'pack') {
        for (const item of a.items) {
          assert.equal(item.tool, 'divide_ways');
          assert.equal(item.task, stage.task);
          assert.ok(isValidGpItem(item));
        }
        const n = narrationForStage(step, stageIndex, a.items[0]);
        assert.ok(n.lines.length >= 2 && /^Look at/.test(n.lines[0]));
        // children read this: every line is short
        for (const line of n.lines) assert.ok(line.split(/\s+/).length <= 12, line);
      }
    });
  }
  // wording on screen: short, no read-aloud
  for (const task of DIVIDE_TASKS) {
    for (let seed = 1; seed <= 20; seed++) {
      const s = buildGpScene('divide_ways', { task, grade: 2, level: 0, seed });
      const text = JSON.stringify(s.steps.map((x) => [x.say, x.after, x.decision]));
      assert.ok(!/read aloud|listen|audio/i.test(text));
      for (const x of s.steps) assert.ok(x.say.split(/\s+/).length <= 22, x.say);
    }
  }
});
