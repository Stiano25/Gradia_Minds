import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PLACES, digitsOf, numberToWords, expandedParts, expandedForm, expandedChoices, columnValueText, placeSentence, zeroPlaces, zeroNote,
  digitInColumn, pieceBand, compareBand, placesUsed
} from '../engine/packs/maths/placeValue/numbers.js';
import {
  piecesOf, piecesValue, samePieces, isTidy, applyTrade, canTrade, nextTrade, tradePlan, reverseTrade, TRADES,
  compareNumbers, compareSteps, compareSentence, firstPlace, comparePlaces, SYMBOL_WORDS, COMPARE_RULE
} from '../engine/packs/maths/placeValue/logic.js';
import {
  tradeDecision, tradeDownDecision, columnDecision, comparePlaceDecision, compareBiggerDecision, compareSymbolDecision
} from '../engine/packs/maths/placeValue/decisions.js';
import {
  TOOL_TASKS, PLACE_VALUE_TOOLS, PLACE_VALUE_LADDERS, makePlaceValueItem, isValidPlaceValueItem, pieceSetup, readChoices,
  placeValueLookAlikes, comparePair, placeValueNumber, placeValueNumbersFit
} from '../engine/packs/maths/placeValue/items.js';
import { newDecisionState, pickDecision } from '../engine/core/decision.js';
import { liveLevels } from '../engine/core/toolLadder.js';
import { registry } from '../engine/packs/index.js';
import { makeStory } from '../engine/packs/maths/storyMaker.js';
import { MATHS_STORY_TYPES } from '../engine/packs/maths/storyTypes.js';
import { WORD_BANK_BY_ID } from '../engine/packs/maths/wordBank.js';
import { storyDecision, askedReason } from '../engine/packs/maths/decisions.js';
import { buildEnginePlanPrompt, planPlaceValueItem, placeValueMenu } from '../engine/planner.js';
import { validateEnginePlan as validateEnginePlanCpa } from '../engine/planner.js';
// These tests check the planner's own show + tries. The CPA-Word steps added after them (On my own, word steps)
// are covered in engine-cpa.test.js, so they are filtered out here.
const validateEnginePlan = (...args) => {
  const r = validateEnginePlanCpa(...args);
  return { ...r, items: r.items.filter((i) => i.mode !== 'alone' && i.tool !== 'word_problem') };
};

const wellFormed = (d) => {
  assert.ok(d.id && d.prompt && d.rule, `${d.id} has an id, a prompt and a rule`);
  assert.ok(d.options.length >= 2);
  assert.ok(d.options.some((o) => o.id === d.correct), `${d.id}: correct is one of the options`);
  for (const o of d.options) assert.ok(d.reasons[o.id] && d.reasons[o.id].length > 0, `${d.id}: a reason for ${o.id}`);
};

const TOOLS = ['bundles', 'base_ten', 'place_value_chart'];

// ---- number words, expanded form, zero ---------------------------------------------------------------------------

test('number words to 1000: 705, 1000 and the ones in between', () => {
  const expected = {
    0: 'zero', 7: 'seven', 14: 'fourteen', 20: 'twenty', 21: 'twenty-one', 52: 'fifty-two', 99: 'ninety-nine', 100: 'one hundred',
    101: 'one hundred and one', 110: 'one hundred and ten', 345: 'three hundred and forty-five', 500: 'five hundred',
    705: 'seven hundred and five', 750: 'seven hundred and fifty', 752: 'seven hundred and fifty-two', 999: 'nine hundred and ninety-nine',
    1000: 'one thousand'
  };
  for (const [n, words] of Object.entries(expected)) assert.equal(numberToWords(Number(n)), words, n);
  const seen = new Set();
  for (let n = 0; n <= 1000; n++) {
    const w = numberToWords(n);
    assert.match(w, /^[a-z]+(?:[- ][a-z]+)*$/, `${n}: ${w}`);
    assert.ok(!seen.has(w), `${n} repeats ${w}`);
    seen.add(w);
  }
  assert.equal(numberToWords(1001), '1001');
  assert.equal(numberToWords(-3), '-3');
});

test('expanded form: 752 = 700 + 50 + 2, zeros left out, parts add up', () => {
  assert.equal(expandedForm(752), '700 + 50 + 2');
  assert.equal(expandedForm(705), '700 + 5');
  assert.equal(expandedForm(750), '700 + 50');
  assert.equal(expandedForm(700), '700');
  assert.equal(expandedForm(14), '10 + 4');
  assert.equal(expandedForm(90), '90');
  for (let n = 10; n <= 999; n++) {
    assert.equal(expandedParts(n).reduce((s, p) => s + p.value, 0), n);
    const choices = expandedChoices(n);
    assert.equal(choices[0], expandedForm(n));
    assert.equal(new Set(choices).size, choices.length, `${n} choices are different`);
    assert.ok(choices.length === 3);
  }
});

test('columns: what each digit is worth, and the zero as a placeholder', () => {
  assert.equal(columnValueText(7, 'hundreds'), '7 hundreds = 700');
  assert.equal(columnValueText(5, 'tens'), '5 tens = 50');
  assert.equal(columnValueText(2, 'ones'), '2 ones = 2');
  assert.equal(columnValueText(1, 'tens'), '1 ten = 10');
  assert.equal(placeSentence(752), '752 is 7 hundreds, 5 tens and 2 ones.');
  assert.equal(placeSentence(34), '34 is 3 tens and 4 ones.');
  assert.equal(placeSentence(705), '705 is 7 hundreds, 0 tens and 5 ones.');
  assert.deepEqual(zeroPlaces(705), ['tens']);
  assert.deepEqual(zeroPlaces(750), ['ones']);
  assert.deepEqual(zeroPlaces(700), ['tens', 'ones']);
  assert.deepEqual(zeroPlaces(752), []);
  assert.match(zeroNote(705), /no tens, so we write 0/);
  assert.match(zeroNote(750), /no ones, so we write 0/);
  assert.equal(zeroNote(752), null);
  assert.match(digitInColumn(0, 'tens'), /Nothing in the tens, so we write 0/);
  assert.match(digitInColumn(7, 'hundreds'), /7 hundreds = 700/);
  assert.deepEqual(digitsOf(705), { hundreds: 7, tens: 0, ones: 5 });
});

// ---- trades keep the value ---------------------------------------------------------------------------------------

test('trades never change the value, and a trade that cannot happen changes nothing', () => {
  for (let n = 0; n <= 999; n++) {
    let p = piecesOf(n);
    assert.equal(piecesValue(p), n);
    assert.ok(isTidy(p));
    for (const t of Object.keys(TRADES)) {
      if (canTrade(p, t)) assert.equal(piecesValue(applyTrade(p, t)), n, `${n} ${t}`);
      else assert.ok(samePieces(applyTrade(p, t), p));
      // and back again
      if (canTrade(p, t)) assert.ok(samePieces(applyTrade(applyTrade(p, t), reverseTrade(t)), p), `${n} ${t} back`);
    }
    // a long walk of trades
    for (let i = 0; i < 12; i++) {
      const ts = Object.keys(TRADES).filter((t) => canTrade(p, t));
      if (!ts.length) break;
      p = applyTrade(p, ts[(n + i) % ts.length]);
      assert.equal(piecesValue(p), n);
    }
  }
  assert.deepEqual(applyTrade({ hundreds: 0, tens: 3, ones: 14 }, 'ones_to_ten'), { hundreds: 0, tens: 4, ones: 4 });
  assert.deepEqual(applyTrade({ hundreds: 1, tens: 3, ones: 4 }, 'hundred_to_tens'), { hundreds: 0, tens: 13, ones: 4 });
  assert.deepEqual(applyTrade({ hundreds: 0, tens: 10, ones: 4 }, 'tens_to_hundred'), { hundreds: 1, tens: 0, ones: 4 });
  assert.deepEqual(applyTrade({ hundreds: 0, tens: 3, ones: 7 }, 'ones_to_ten'), { hundreds: 0, tens: 3, ones: 7 });
  assert.equal(TRADES.ones_to_ten.say, 'Ten ones make one ten.');
});

test('trade plans get from the start to the goal with the value kept', () => {
  for (const grade of [1, 2, 3]) for (const tool of ['bundles', 'base_ten']) for (const task of ['build', 'trade_up', 'trade_down']) {
    for (let seed = 1; seed <= 60; seed++) {
      const n = placeValueNumber(task, grade, seed);
      const { start, want } = pieceSetup(tool, task, n, grade, seed);
      const emptyStart = tool === 'base_ten' && task === 'build'; // base-ten blocks start empty and the child adds pieces
      if (!emptyStart) assert.equal(piecesValue(start), n, `${tool} ${task} g${grade} s${seed} start`);
      assert.equal(piecesValue(want), n, `${tool} ${task} g${grade} s${seed} want`);
      if (task === 'trade_down') {
        assert.ok(isTidy(start) && !isTidy(want) || want.ones >= 10 || want.tens >= 10, `${n} trade down goal is a bigger piece broken up`);
        const plan = tradePlan(start, want);
        assert.ok(plan.length >= 1 && plan.every((t) => t === 'ten_to_ones' || t === 'hundred_to_tens'), `${n} ${JSON.stringify(plan)}`);
      } else if (!emptyStart) {
        assert.ok(isTidy(want) && !isTidy(start), `${tool} ${task} ${n} starts with something to trade`);
        const plan = tradePlan(start, want);
        assert.ok(plan.length >= 1 && plan.every((t) => t === 'ones_to_ten' || t === 'tens_to_hundred'), `${n} ${JSON.stringify(plan)}`);
        // replaying the plan reaches the goal
        let p = start;
        for (const t of plan) p = applyTrade(p, t);
        assert.ok(samePieces(p, want));
      } else {
        assert.deepEqual(start, { hundreds: 0, tens: 0, ones: 0 });
      }
    }
  }
  assert.equal(nextTrade(piecesOf(34), piecesOf(34)), null);
});

// ---- comparing ---------------------------------------------------------------------------------------------------

test('comparing: biggest place first, the first different place decides', () => {
  const r = compareNumbers(345, 354);
  assert.equal(r.relation, 'less');
  assert.equal(r.symbol, '<');
  assert.equal(r.deciding, 'tens');
  assert.deepEqual(r.steps.map((s) => [s.place, s.same]), [['hundreds', true], ['tens', false]]);
  assert.equal(compareSentence(345, 354), '345 is less than 354.');
  assert.equal(compareNumbers(503, 530).deciding, 'tens');
  assert.equal(compareNumbers(503, 530).symbol, '<');
  assert.equal(compareNumbers(530, 503).symbol, '>');
  assert.equal(compareSentence(530, 503), '530 is more than 503.');
  const c = compareNumbers(99, 100);
  assert.equal(c.symbol, '<');
  assert.equal(c.deciding, 'hundreds');
  assert.equal(compareSentence(99, 100), '99 is less than 100.');
  assert.deepEqual(compareSteps(99, 100).map((s) => [s.place, s.a, s.b]), [['hundreds', 0, 1]]);
  const same = compareNumbers(48, 48);
  assert.equal(same.relation, 'same');
  assert.equal(same.symbol, '=');
  assert.equal(same.deciding, null);
  assert.equal(compareSentence(48, 48), '48 is the same as 48.');
  assert.deepEqual(SYMBOL_WORDS, { '>': 'is more than', '<': 'is less than', '=': 'is the same as' });
  assert.equal(COMPARE_RULE, 'Start with the biggest place.');
});

test('comparing: the answer always matches plain number comparison, and the deciding place really is the first difference', () => {
  const pairs = [];
  for (let a = 0; a <= 1000; a += 7) for (let b = 0; b <= 1000; b += 11) pairs.push([a, b]);
  for (const [a, b] of [[345, 354], [503, 530], [99, 100], [100, 99], [10, 20], [19, 20], [20, 20], [999, 998]]) pairs.push([a, b]);
  for (const [a, b] of pairs) {
    const r = compareNumbers(a, b);
    assert.equal(r.relation, a === b ? 'same' : a > b ? 'more' : 'less', `${a} ${b}`);
    assert.equal(r.symbol, a === b ? '=' : a > b ? '>' : '<');
    assert.equal(firstPlace(a, b), comparePlaces(a, b)[0]);
    assert.equal(comparePlaces(a, b)[0], placesUsed(Math.max(a, b))[0]);
    if (a !== b) {
      const da = digitsOf(a);
      const db = digitsOf(b);
      const first = PLACES.find((p) => da[p] !== db[p]);
      assert.equal(r.deciding, first, `${a} ${b}`);
      // the steps before it are all the same, the last one differs, and the bigger digit belongs to the bigger number
      const last = r.steps[r.steps.length - 1];
      assert.ok(r.steps.slice(0, -1).every((s) => s.same) && !last.same);
      assert.equal(last.a > last.b, a > b);
    } else assert.equal(r.deciding, null);
  }
});

test('comparing decisions: "Which place do we look at first?" has reasons and the rule', () => {
  const d = comparePlaceDecision(345, 354);
  wellFormed(d);
  assert.equal(d.id, 'compare_place');
  assert.equal(d.prompt, 'Which place do we look at first?');
  assert.equal(d.correct, 'hundreds');
  assert.deepEqual(d.options.map((o) => o.id), ['hundreds', 'tens', 'ones']);
  assert.equal(d.rule, 'Start with the biggest place.');
  assert.match(d.reasons.tens, /count less than the hundreds/);
  assert.equal(comparePlaceDecision(34, 52).correct, 'tens');
  assert.deepEqual(comparePlaceDecision(34, 52).options.map((o) => o.id), ['tens', 'ones']);
  assert.equal(comparePlaceDecision(99, 100).correct, 'hundreds');
  // a wrong pick says why and the rule; the second wrong pick makes the pick for the child
  const w = pickDecision(d, newDecisionState(), 'ones');
  assert.equal(w.outcome, 'wrong');
  assert.ok(w.say.includes(d.reasons.ones) && w.say.includes(d.rule));
  const w2 = pickDecision(d, w.state, 'tens');
  assert.equal(w2.outcome, 'helped');
  assert.equal(w2.highlight, 'hundreds');
  const ok = pickDecision(d, newDecisionState(), 'hundreds');
  assert.equal(ok.outcome, 'correct');
  for (const [a, b] of [[345, 354], [503, 530], [99, 100], [14, 17], [9, 10], [20, 20]]) {
    wellFormed(comparePlaceDecision(a, b));
    wellFormed(compareSymbolDecision(a, b));
    assert.equal(compareSymbolDecision(a, b).correct, compareNumbers(a, b).symbol);
    if (a !== b) {
      wellFormed(compareBiggerDecision(a, b));
      assert.equal(compareBiggerDecision(a, b).correct, a > b ? 'a' : 'b');
    }
  }
  assert.match(compareSymbolDecision(345, 354).reasons['<'], /345 is less than 354/);
  assert.match(compareSymbolDecision(345, 354).reasons['>'], /345 is more than 354/);
  assert.match(compareSymbolDecision(20, 20).reasons['='], /same/);
});

test('look-alike pairs for comparing: swapped digits, a zero, and just before a new hundred', () => {
  for (const grade of [1, 2, 3]) {
    const set = placeValueLookAlikes(3, grade);
    assert.equal(set.items.length, 3);
    assert.deepEqual(placeValueLookAlikes(3, grade), set, 'same seed, same set');
    const band = compareBand(grade);
    for (const { item, note } of set.items) {
      assert.ok(item.a >= band.min && item.a <= band.max && item.b >= band.min && item.b <= band.max, `${grade}: ${item.a} ${item.b}`);
      assert.ok(note.length > 0);
    }
  }
  const g3 = placeValueLookAlikes(9, 3).items.map((i) => i.item);
  const [swap, zero, cross] = g3;
  assert.deepEqual(String(swap.a).split('').sort(), String(swap.b).split('').sort(), 'the same digits');
  assert.notEqual(swap.a, swap.b);
  assert.ok(String(zero.a).includes('0') && String(zero.b).includes('0'));
  assert.equal(cross.b - cross.a, 1);
  assert.equal(cross.b % 100, 0);
  // the pairs the brief names are the shape of the generator: 345 v 354, 503 v 530, 99 v 100
  assert.equal(compareNumbers(345, 354).deciding, 'tens');
  assert.equal(compareNumbers(503, 530).deciding, 'tens');
  assert.equal(compareNumbers(99, 100).deciding, 'hundreds');
  assert.equal(registry.catalog().contrastSets.find((c) => c.method === 'compare_numbers').grades.join(), '1,2,3');
});

// ---- the tools: decisions ----------------------------------------------------------------------------------------

test('trade decisions: ten loose sticks tie a bundle, fewer than ten stay as they are', () => {
  const yes = tradeDecision(10, 'sticks');
  wellFormed(yes);
  assert.equal(yes.prompt, 'Do we have 10 loose sticks?');
  assert.equal(yes.correct, 'yes');
  assert.equal(yes.rule, 'Ten ones make one ten.');
  assert.equal(yes.options.find((o) => o.id === 'yes').label, 'Yes. Tie a bundle.');
  const no = tradeDecision(4, 'sticks');
  assert.equal(no.correct, 'no');
  assert.match(no.reasons.no, /Only 4 loose sticks/);
  assert.equal(tradeDecision(14, 'sticks').correct, 'yes');
  assert.equal(tradeDecision(10, 'bundles').rule, 'Ten tens make one hundred.');
  assert.equal(tradeDecision(10, 'ones').options[0].label, 'Yes. Trade them for a ten.');
  assert.equal(tradeDecision(10, 'tens').options[0].label, 'Yes. Trade them for a hundred.');
  for (const unit of ['sticks', 'bundles', 'ones', 'tens']) for (const have of [0, 4, 9, 10, 13]) {
    const d = tradeDecision(have, unit);
    wellFormed(d);
    assert.equal(d.correct, have >= 10 ? 'yes' : 'no');
  }
  const down = tradeDownDecision(14, 4, 'sticks');
  wellFormed(down);
  assert.equal(down.correct, 'break');
  assert.match(down.reasons.break, /4 and 10 make 14/);
  assert.equal(down.rule, 'One ten is the same as ten ones.');
  wellFormed(tradeDownDecision(13, 3, 'tens'));
  wellFormed(tradeDownDecision(14, 4, 'bundles'));
});

test('chart decisions: which column does the digit go in, and the zero placeholder', () => {
  const cols = ['hundreds', 'tens', 'ones'];
  const d = columnDecision(7, 'hundreds', cols, 752);
  wellFormed(d);
  assert.equal(d.id, 'column_for_digit');
  assert.equal(d.prompt, 'Which column does the 7 go in?');
  assert.equal(d.correct, 'hundreds');
  assert.match(d.reasons.hundreds, /7 hundreds = 700/);
  assert.match(d.reasons.tens, /only be worth 70/);
  assert.match(d.reasons.ones, /only be worth 7\./);
  const z = columnDecision(0, 'tens', cols, 705);
  wellFormed(z);
  assert.equal(z.id, 'zero_place');
  assert.equal(z.correct, 'tens');
  assert.match(z.reasons.tens, /no tens, so we write 0/);
  assert.match(z.rule, /holds the place/);
  for (let n = 10; n <= 999; n += 13) {
    const dd = digitsOf(n);
    const columns = n >= 100 ? cols : ['tens', 'ones'];
    for (const p of columns) wellFormed(columnDecision(dd[p], p, columns, n));
  }
});

test('the place value decisions are in the catalog with their rules', () => {
  const cat = registry.catalog();
  const ids = cat.decisions.map((d) => d.id);
  for (const id of ['trade_when', 'trade_down_when', 'column_for_digit', 'zero_place', 'compare_place', 'compare_bigger', 'compare_symbol']) assert.ok(ids.includes(id), id);
  assert.equal(cat.decisions.find((d) => d.id === 'trade_when').rule, 'Ten ones make one ten.');
  assert.equal(cat.decisions.find((d) => d.id === 'compare_place').rule, 'Start with the biggest place.');
  assert.ok(cat.decisions.every((d) => d.rule && d.prompt && d.options.length >= 2 && d.grades.length > 0));
});

// ---- the tools: catalog, ladders, items --------------------------------------------------------------------------

test('catalog: the three place value tools, with grades, tasks and ladders', () => {
  const cat = registry.catalog();
  for (const id of TOOLS) {
    const tool = cat.tools.find((t) => t.id === id);
    assert.ok(tool, id);
    assert.deepEqual(tool.grades, [1, 2, 3]);
    assert.deepEqual(tool.tasks.map((t) => t.id), TOOL_TASKS[id]);
    assert.ok(tool.tasks.every((t) => t.grades.length > 0 && t.label && t.short));
    assert.deepEqual(tool.ladder.map((l) => l.level), [0, 1, 2]);
    assert.deepEqual(liveLevels(tool.ladder).map((l) => l.level), [0, 1, 2]);
  }
  assert.deepEqual(PLACE_VALUE_LADDERS.bundles.map((l) => l.id), ['guided_build', 'build_alone', 'trade_both_ways']);
  assert.deepEqual(PLACE_VALUE_LADDERS.place_value_chart.map((l) => l.id), ['values_shown', 'values_hidden', 'expanded_form']);
  assert.deepEqual(PLACE_VALUE_TOOLS.map((t) => t.id), [...TOOLS, 'hundred_chart', 'column_board']);
  assert.ok(TOOL_TASKS.base_ten.includes('compare') && TOOL_TASKS.place_value_chart.includes('compare') && !TOOL_TASKS.bundles.includes('compare'));
  assert.ok(TOOL_TASKS.place_value_chart.includes('expanded'));
  // the existing tools are still there
  for (const id of ['number_line', 'counting_tray', 'ten_frame', 'word_problem']) assert.ok(cat.tools.some((t) => t.id === id), id);
});

test('items: every tool, task, grade and seed makes a valid item with numbers that fit the grade', () => {
  let count = 0;
  for (const tool of TOOLS) for (const task of TOOL_TASKS[tool]) for (const grade of [1, 2, 3]) for (let seed = 1; seed <= 80; seed++) {
    const item = makePlaceValueItem({ tool, task, grade, seed, mode: 'try' });
    assert.ok(item, `${tool} ${task}`);
    assert.equal(isValidPlaceValueItem(item), true, JSON.stringify(item));
    assert.deepEqual(makePlaceValueItem({ tool, task, grade, seed, mode: 'try' }), item, 'deterministic');
    const band = task === 'compare' ? compareBand(grade) : pieceBand(grade);
    assert.ok(item.numbers.a >= band.min && item.numbers.a <= band.max);
    if (task === 'compare') assert.ok(item.numbers.b >= band.min && item.numbers.b <= band.max && item.numbers.a !== item.numbers.b);
    else assert.equal(item.numbers.b, undefined);
    if (grade === 1) assert.ok(item.numbers.a <= 20 && (task === 'compare' || item.numbers.a >= 10));
    if (grade === 2) assert.ok(item.numbers.a <= 99);
    if (grade === 3 && task !== 'compare') assert.ok(item.numbers.a >= 100 && item.numbers.a <= 1000);
    count++;
  }
  assert.equal(count, (4 + 5 + 4) * 3 * 80);
  assert.equal(makePlaceValueItem({ tool: 'bundles', task: 'compare', grade: 2, seed: 1, mode: 'show' }), null);
  assert.equal(makePlaceValueItem({ tool: 'chart', task: 'build', grade: 2, seed: 1, mode: 'show' }), null);
  // different seeds give different numbers, and Grade 3 reading numbers sometimes hold a zero (705, 50)
  const nums = new Set();
  let zeros = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const n = placeValueNumber('read', 3, seed);
    nums.add(n);
    if (zeroPlaces(n).length) zeros++;
  }
  assert.ok(nums.size > 100 && zeros > 20);
});

test('items: bad requests are not valid', () => {
  const good = { tool: 'base_ten', task: 'compare', numbers: { a: 345, b: 354 }, grade: 3, mode: 'try' };
  assert.equal(isValidPlaceValueItem(good), true);
  for (const bad of [
    null, 'x', {}, { ...good, tool: 'number_line' }, { ...good, task: 'dance' }, { ...good, tool: 'bundles' }, { ...good, grade: 4 }, { ...good, grade: 0 },
    { ...good, grade: 1.5 }, { ...good, mode: 'idle' }, { ...good, numbers: { a: 345 } }, { ...good, numbers: { a: 345, b: 1500 } },
    { ...good, grade: 1 }, { ...good, numbers: null }, { ...good, seed: -1 },
    { tool: 'bundles', task: 'build', numbers: { a: 34 }, grade: 1, mode: 'show' },
    { tool: 'bundles', task: 'build', numbers: { a: 345 }, grade: 2, mode: 'show' },
    { tool: 'bundles', task: 'trade_down', numbers: { a: 705 }, grade: 3, mode: 'show' },
    { tool: 'place_value_chart', task: 'expanded', numbers: { a: 99 }, grade: 3, mode: 'show' }
  ]) assert.equal(isValidPlaceValueItem(bad), false, JSON.stringify(bad));
  assert.equal(placeValueNumbersFit('read', { a: 705 }, 3), true);
  assert.equal(placeValueNumbersFit('trade_up', { a: 705 }, 3), false);
  assert.equal(isValidPlaceValueItem({ tool: 'place_value_chart', task: 'build', numbers: { a: 705 }, grade: 3, mode: 'alone' }), true);
});

test('read choices: the right number and near misses, all inside the grade', () => {
  for (const grade of [1, 2, 3]) for (let seed = 1; seed <= 60; seed++) {
    const n = placeValueNumber('read', grade, seed);
    const c = readChoices(n, grade);
    assert.ok(c.includes(n) && c.length >= 3 && new Set(c).size === c.length, `${n}: ${c}`);
    assert.ok(c.every((v) => v >= 1 && v <= pieceBand(grade).max));
  }
  assert.ok(readChoices(752, 3).includes(725) && readChoices(752, 3).includes(572));
  assert.ok(readChoices(705, 3).includes(750));
});

test('planner: place value requests are validated and fall back to a safe item', () => {
  const good = { tool: 'base_ten', task: 'compare', numbers: { a: 45, b: 54 }, grade: 2, mode: 'try' };
  assert.deepEqual(planPlaceValueItem(good, 2), { ...good, numbers: { a: 45, b: 54 }, seed: 1 });
  assert.deepEqual(planPlaceValueItem({ ...good, tool: 'bundles', task: 'build', numbers: { a: 34 } }, 2).numbers, { a: 34, b: 0 });
  // wrong tool, task, numbers, grade or mode: a safe item for the grade that is always valid
  for (const raw of [
    { tool: 'magic', task: 'build', numbers: { a: 5 }, mode: 'show' }, { tool: 'bundles', task: 'compare', numbers: { a: 1, b: 2 }, mode: 'show' },
    { tool: 'place_value_chart', task: 'read', numbers: { a: 5000 }, mode: 'show' }, { tool: 'base_ten', task: 'trade_up', numbers: null, mode: 'zzz' }, {}, null
  ]) for (const grade of [1, 2, 3]) {
    const fb = planPlaceValueItem(raw, grade);
    assert.ok(fb, JSON.stringify(raw));
    assert.equal(isValidPlaceValueItem({ ...fb }), true, JSON.stringify(fb));
    assert.equal(fb.grade, grade);
    assert.ok(TOOLS.includes(fb.tool));
  }
  assert.equal(planPlaceValueItem({ tool: 'base_ten', task: 'compare', numbers: { a: 1, b: 2 }, mode: 'show' }, 3).tool, 'base_ten');
  assert.equal(planPlaceValueItem(good, 4), null);
  const menu = placeValueMenu(1);
  assert.deepEqual(menu.tools.map((t) => t.id), [...TOOLS, 'hundred_chart', 'column_board']);
  assert.deepEqual(menu.tools.find((t) => t.id === 'column_board').tasks, ['column_add']); // Grade 1 adds in columns, no regrouping
  assert.deepEqual(placeValueMenu(3).tools.map((t) => t.id), [...TOOLS, 'hundred_chart', 'column_board']);
  assert.deepEqual(menu.tools.find((t) => t.id === 'place_value_chart').tasks, ['build', 'read', 'expanded', 'compare']);
  assert.deepEqual(placeValueMenu(4).tools, []);
});

test('planner: the prompt offers place value, and an entry becomes a worked example plus two tries', () => {
  const ctx = (g) => ({ gradeNumber: g, grade: `Grade ${g}`, strand: { name: 'Numbers' }, subStrand: { name: 'Place value' } });
  const prompt = buildEnginePlanPrompt(ctx(3), { title: 'Hundreds, tens and ones', outcomes: ['Read and build numbers'] });
  assert.match(prompt, /PLACE VALUE/);
  for (const id of TOOLS) assert.match(prompt, new RegExp(`"${id}"`));
  const outcomes = ['Read and build numbers', 'Compare numbers', 'Something else'];
  const plan = validateEnginePlan({
    items: [
      { outcome: 1, story: 'Wanjiru ties sticks.', place: { tool: 'bundles', task: 'build' } },
      { outcome: 2, place: { tool: 'place_value_chart', task: 'compare', numbers: { a: 345, b: 354 } } },
      { outcome: 3, method: null }
    ]
  }, { outcomes, gradeNumber: 3 });
  assert.equal(plan.items.length, 6);
  assert.deepEqual(plan.items.map((i) => i.mode), ['show', 'try', 'try', 'show', 'try', 'try']);
  assert.ok(plan.items.every((i) => i.thing === '' && i.method === i.tool && TOOLS.includes(i.tool)));
  assert.ok(plan.items.every((i) => isValidPlaceValueItem({ tool: i.tool, task: i.task, numbers: i.numbers, grade: i.grade, mode: i.mode })));
  assert.deepEqual(plan.items[3].numbers, { a: 345, b: 354 });
  assert.equal(new Set(plan.items.slice(0, 3).map((i) => i.seed)).size, 3);
  assert.equal(plan.notEngine.length, 1);
  // a bad entry falls back to a safe item instead of reaching a child
  const bad = validateEnginePlan({ items: [{ outcome: 1, place: { tool: 'abacus', task: 'dance', numbers: { a: 99999 } } }] }, { outcomes: ['x'], gradeNumber: 2 });
  assert.equal(bad.items.length, 3);
  assert.ok(bad.items.every((i) => isValidPlaceValueItem({ tool: i.tool, task: i.task, numbers: i.numbers, grade: i.grade, mode: i.mode }) && i.grade === 2));
  // grade 4: not in scope
  const none = validateEnginePlan({ items: [{ outcome: 1, place: { tool: 'bundles', task: 'build' } }] }, { outcomes: ['x'], gradeNumber: 4 });
  assert.equal(none.items.length, 0);
  assert.equal(none.notEngine.length, 1);
});

// ---- the comparing story type ------------------------------------------------------------------------------------

const compareStories = function* (levels = [0, 1, 2, 3, 4, 5, 6], seeds = 200) {
  for (const grade of [1, 2, 3]) for (const ladderLevel of levels) for (let seed = 1; seed <= seeds; seed++) yield makeStory({ storyType: 'comparing', grade, ladderLevel, seed });
};

test('comparing stories: the answer is the gap, and "how many more" is subtraction', () => {
  const type = MATHS_STORY_TYPES.find((t) => t.id === 'comparing');
  assert.ok(type);
  assert.equal(type.pictureModel, 'compare_bars');
  assert.deepEqual(type.equation, { order: ['big', 'small', 'diff'], sign: '-' });
  assert.equal(type.operations.diff, '-');
  const cat = registry.catalog().storyTypes.find((t) => t.id === 'comparing');
  assert.equal(cat.pictureModel, 'compare_bars');
  assert.deepEqual(cat.grades, [1, 2, 3]);
  for (const t of [2, 3, 4, 5]) assert.ok(cat.patternCounts[t] >= 4, `level ${t}`);
  const max = { 1: 20, 2: 100, 3: 1000 };
  for (const s of compareStories()) {
    assert.equal(s.unknown, 'diff');
    assert.equal(s.operation, '-');
    assert.equal(s.answer, s.numbers.big - s.numbers.small, s.id);
    assert.ok(s.numbers.big > s.numbers.small && s.numbers.small >= 2 && s.answer >= 2, `${s.id}: ${JSON.stringify(s.numbers)}`);
    assert.ok(s.numbers.big <= max[s.grade]);
    assert.equal(s.numbers.diff, s.answer);
    assert.equal(s.pictureModel, 'compare_bars');
    assert.match(s.equation, /^\d+ − \d+ = \?$/);
    assert.match(s.equationFull, /^\d+ − \d+ = \d+$/);
    assert.equal(s.equationFull, `${s.numbers.big} − ${s.numbers.small} = ${s.answer}`);
  }
});

test('comparing stories: the same seed gives the same story; the stories vary', () => {
  const again = [...compareStories([2, 3, 4, 5], 40)];
  const first = [...compareStories([2, 3, 4, 5], 40)];
  assert.deepEqual(again, first);
  const texts = new Set();
  const names = new Set();
  for (let seed = 1; seed <= 200; seed++) {
    const s = makeStory({ storyType: 'comparing', grade: 2, ladderLevel: 4, seed });
    texts.add(s.sentences.map((x) => x.text).join(' ').replace(/\d+/g, '#'));
    names.add(s.names[0]);
  }
  assert.ok(texts.size > 60 && names.size > 25, `${texts.size} ${names.size}`);
});

test('comparing stories: the right name goes with the right number, and the question fits', () => {
  const numberOwner = (s, role) => {
    for (const sentence of s.sentences) {
      let lastName = null;
      for (const tk of sentence.tokens) {
        if (tk.role === 'name') lastName = tk.text;
        if (tk.role === 'number' && tk.ref === role) return lastName;
      }
    }
    return null;
  };
  let checked = 0;
  for (const s of compareStories([2, 3, 4, 5], 150)) {
    const ownerBig = numberOwner(s, 'big');
    const ownerSmall = numberOwner(s, 'small');
    if (ownerBig) { assert.equal(ownerBig, s.names[0], `${s.id}: ${s.sentences.map((x) => x.text).join(' | ')}`); checked++; }
    if (ownerSmall) assert.equal(ownerSmall, s.names[1], `${s.id}: ${s.sentences.map((x) => x.text).join(' | ')}`);
    if (s.ladderLevel >= 3) {
      assert.ok(/^How many/i.test(s.question), s.question);
      const q = s.sentences.find((x) => x.text === s.question);
      const nameTokens = q.tokens.filter((tk) => tk.role === 'name').map((tk) => tk.text);
      assert.deepEqual(nameTokens.slice().sort(), s.names.slice().sort(), `${s.id}: ${s.question}`);
      const chips = q.tokens.filter((tk) => tk.role === 'keyword').map((tk) => tk.ref);
      // "how many more" asks about the one who has more (first name); "fewer" about the one who has fewer (second name)
      if (chips.includes('how_many_more')) assert.equal(nameTokens[0], s.names[0], s.question);
      if (chips.includes('fewer')) assert.equal(nameTokens[0], s.names[1], s.question);
      assert.ok(chips.length === 1, s.question);
    }
  }
  assert.ok(checked > 500);
});

test('comparing stories: realistic and plain', () => {
  const animals = new Set();
  for (const s of compareStories([3, 4, 5], 100)) {
    const text = s.sentences.map((x) => x.text).join(' ');
    assert.ok(!/\b(gave|give|ate|eat|lost|added|joins|joined|took)\b/i.test(text), `${s.id}: ${text}`);
    assert.doesNotMatch(text, / [.?,!]/);
    assert.ok(!/[^\x00-\x7F]/.test(text));
    if (s.ladderLevel <= 4) for (const sentence of s.sentences) assert.ok(sentence.text.split(/\s+/).length <= 12, sentence.text);
    if (s.ladderLevel === 3 || s.ladderLevel === 4) assert.ok(!/^\d/.test(s.sentences[0].text));
    animals.add(s.thingId);
  }
  assert.ok(animals.size > 20);
  const l0 = makeStory({ storyType: 'comparing', grade: 1, ladderLevel: 0, seed: 3 });
  assert.match(l0.sentences[0].text, /^\d+ − \d+ = \?$/);
  const l1 = makeStory({ storyType: 'comparing', grade: 1, ladderLevel: 1, seed: 3 });
  assert.equal(l1.wordChips.length, 1);
  assert.ok(['how_many_more', 'difference', 'fewer_than', 'more_than'].includes(l1.wordChips[0].id));
  const l6 = makeStory({ storyType: 'comparing', grade: 3, ladderLevel: 6, seed: 3 });
  assert.equal(l6.template.kind, 'build_story');
  assert.deepEqual(l6.template.slots.map((x) => x.role), ['big', 'small', 'diff']);
  assert.equal(l6.template.pictureModel, 'compare_bars');
  // numbers come as words at level 5
  assert.ok([...compareStories([5], 50)].some((s) => s.sentences.some((x) => x.tokens.some((tk) => tk.role === 'number' && /^[a-z]/.test(tk.text)))));
});

test('comparing stories: the words, the hints and the story-type decision say why it is taking away', () => {
  for (const id of ['more_than', 'fewer_than', 'less_than', 'how_many_more', 'difference', 'fewer']) {
    const w = WORD_BANK_BY_ID.get(id);
    assert.ok(w, id);
    assert.ok(w.meaning.length > 0 && w.storyTypes.includes('comparing'), id);
    assert.equal(w.grades.join(), '1,2,3');
  }
  assert.match(WORD_BANK_BY_ID.get('how_many_more').caution, /do not add/);
  assert.match(WORD_BANK_BY_ID.get('how_many_more').caution, /taking the small number from the big number/);
  assert.equal(WORD_BANK_BY_ID.get('how_many_more').sign, '-');
  assert.match(WORD_BANK_BY_ID.get('difference').caution, /small number from the big number/);
  assert.match(WORD_BANK_BY_ID.get('less_than').caution, /fewer/);
  const type = MATHS_STORY_TYPES.find((t) => t.id === 'comparing');
  assert.match(type.hints.build, /Take the small number from the big number/);
  assert.match(type.hints.asked.diff, /how many more/);
  const s = makeStory({ storyType: 'comparing', grade: 2, ladderLevel: 3, seed: 4 });
  assert.match(s.routineHints.find((h) => h.step === 'build').text, /Take the small number from the big number/);
  assert.match(s.routineHints.find((h) => h.step === 'check').text, /^Check: \d+ − \d+ = \d+\.$/);
  const d = storyDecision('comparing');
  wellFormed(d);
  assert.equal(d.correct, 'comparing');
  assert.equal(d.options.length, 6);
  assert.equal(d.options.find((o) => o.id === 'comparing').picture, 'compare_bars');
  assert.match(d.reasons.comparing, /take the small number from the big number/);
  assert.match(d.reasons.joining, /Two groups sit side by side/);
  assert.match(askedReason('comparing', 'diff'), /how many more/);
  // the other story types still choose their own picture
  for (const t of ['joining', 'taking_away', 'part_whole']) assert.equal(storyDecision(t).correct, t);
});
