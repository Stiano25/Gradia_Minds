import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_DECISION_MISSES, newDecisionState, pickDecision, decisionAsked, ruleShown, showSentence, missSentence, decisionResult
} from '../engine/core/decision.js';
import { liveLevels, playableLevel } from '../engine/core/toolLadder.js';
import { makeContrastSet, nextContrast } from '../engine/core/contrast.js';
import { patternSentence, predictedRight, patternChoices } from '../engine/core/pattern.js';
import {
  lineRule, lineDecision, hopSizeDecision, countOnStartDecision, makeTenDecision, storyDecision, askedReason,
  linePattern, hundredCallout, hasLineDecisions
} from '../engine/packs/maths/decisions.js';
import { mathsLookAlikes, MATHS_CONTRAST } from '../engine/packs/maths/contrast.js';
import { NUMBER_LINE_LADDER } from '../engine/packs/maths/toolLadders.js';
import { registry } from '../engine/packs/index.js';
import { getMethod } from '../engine/methods/index.js';
import { makeStory } from '../engine/packs/maths/storyMaker.js';
import { MATHS_STORY_TYPES } from '../engine/packs/maths/storyTypes.js';

const wellFormed = (d) => {
  assert.ok(d.id && d.prompt && d.rule, `${d.id} has an id, a prompt and a rule`);
  assert.ok(d.options.length >= 2);
  assert.ok(d.options.some((o) => o.id === d.correct), `${d.id}: correct is one of the options`);
  for (const o of d.options) assert.ok(d.reasons[o.id] && d.reasons[o.id].length > 0, `${d.id}: a reason for ${o.id}`);
};

test('decision points: every decision the maths pack builds is well formed', () => {
  for (const size of [1, 10, 100]) {
    wellFormed(lineDecision(size, [100, 10, 1]));
    wellFormed(hopSizeDecision({ from: 100, to: 100 + size * 4, size, hops: 4 }, [100, 10, 1]));
  }
  wellFormed(lineDecision(1));
  wellFormed(countOnStartDecision(3, 8));
  wellFormed(makeTenDecision(8, 5));
  for (const t of MATHS_STORY_TYPES) wellFormed(storyDecision(t.id));
});

test('line rule: the hop decides the marks', () => {
  assert.equal(lineRule(), 'The hop decides the marks. Hops of ten need a line marked in tens. Hops of one need a line marked in ones.');
  assert.match(lineRule([100, 10, 1]), /Hops of a hundred need a line marked in hundreds\./);
  assert.equal(lineDecision(10).rule, lineRule([10]));
  assert.equal(lineDecision(10).correct, 'tens');
  assert.equal(lineDecision(1).correct, 'ones');
  assert.deepEqual(lineDecision(10).options.map((o) => o.id), ['tens', 'ones']);
  assert.deepEqual(lineDecision(10, [100, 10, 1]).options.map((o) => o.id), ['hundreds', 'tens', 'ones']);
  assert.equal(hopSizeDecision({ from: 0, to: 40, size: 10, hops: 4 }).correct, 'hop_10');
  assert.equal(countOnStartDecision(3, 8).correct, 'bigger');
  assert.equal(countOnStartDecision(3, 8).rule, 'Start at the bigger number, then count on the smaller one.');
  assert.equal(makeTenDecision(8, 5).rule, 'Fill the ten first, then add the rest.');
  assert.ok(hasLineDecisions([{ from: 0, to: 10, size: 10, hops: 1 }]));
  assert.ok(!hasLineDecisions([{ from: 0, to: 10, size: 5, hops: 2 }]));
});

test('decision modes: show tells, try asks, alone asks only after a miss', () => {
  assert.equal(decisionAsked('show', false), false);
  assert.equal(decisionAsked('show', true), false);
  assert.equal(decisionAsked('try', false), true);
  assert.equal(decisionAsked('alone', false), false);
  assert.equal(decisionAsked('alone', true), true);
  assert.equal(ruleShown('show', false), true);
  assert.equal(ruleShown('try', false), true);
  assert.equal(ruleShown('alone', false), false);
  assert.equal(ruleShown('alone', true), true);
  const d = storyDecision('taking_away');
  assert.equal(showSentence(d), `Some went away, so the group gets smaller: taking away. ${d.rule}`);
});

test('decision picks: right is settled, wrong shows its reason and the rule, then the tool picks after two misses', () => {
  assert.equal(MAX_DECISION_MISSES, 2);
  const d = countOnStartDecision(3, 8);
  // right first time
  let r = pickDecision(d, newDecisionState(), 'bigger');
  assert.equal(r.outcome, 'correct');
  assert.equal(r.state.resolved, true);
  assert.equal(r.highlight, 'bigger');
  // one wrong, then right
  r = pickDecision(d, newDecisionState(), 'smaller');
  assert.equal(r.outcome, 'wrong');
  assert.equal(r.state.resolved, false);
  assert.deepEqual(r.state.wrong, ['smaller']);
  assert.equal(r.say, `${d.reasons.smaller} ${d.rule}`);
  assert.equal(r.say, missSentence(d, 'smaller'));
  assert.equal(r.highlight, null);
  const r2 = pickDecision(d, r.state, 'bigger');
  assert.equal(r2.outcome, 'helped');
  assert.equal(r2.state.resolved, true);
  // two wrong: the tool picks with the reason (three options so a second wrong pick exists)
  const three = lineDecision(1, [100, 10, 1]);
  let s = newDecisionState();
  let p = pickDecision(three, s, 'tens');
  assert.equal(p.outcome, 'wrong');
  p = pickDecision(three, p.state, 'hundreds');
  assert.equal(p.outcome, 'helped');
  assert.equal(p.state.helped, true);
  assert.equal(p.state.resolved, true);
  assert.equal(p.highlight, 'ones');
  assert.match(p.say, new RegExp(three.rule.slice(0, 20)));
  // the same wrong option twice does not count as two misses
  s = pickDecision(three, newDecisionState(), 'tens').state;
  assert.equal(pickDecision(three, s, 'tens').outcome, 'wrong');
  // once settled, more picks change nothing
  assert.equal(pickDecision(three, p.state, 'tens').state, p.state);
});

test('decision result: errorKind decision on a miss, and the decision id is always there', () => {
  const d = lineDecision(10);
  const base = { itemId: 'x', seed: 1, mode: 'try', representation: 'pictorial', hintsUsed: 0, ms: 5 };
  const wrong = decisionResult(d, { ...base, outcome: 'wrong' });
  assert.equal(wrong.errorKind, 'decision');
  assert.equal(wrong.decisionId, 'line_which');
  assert.equal(wrong.routineStep, 'decision');
  const ok = decisionResult(d, { ...base, outcome: 'correct', toolLevel: 2, methodId: 'add_tens_ones' });
  assert.equal(ok.errorKind, null);
  assert.equal(ok.decisionId, 'line_which');
  assert.equal(ok.toolLevel, 2);
  assert.equal(ok.methodId, 'add_tens_ones');
});

test('story decision: a reason per story type, and what the question asks', () => {
  assert.match(storyDecision('taking_away').reasons.taking_away, /Some went away, so the group gets smaller: taking away\./);
  assert.match(storyDecision('joining').reasons.joining, /bigger/);
  assert.ok(storyDecision('joining', 1).options.every((o) => o.id !== 'equal_groups'), 'Grade 1 is not offered equal groups');
  for (const g of [2, 3]) assert.equal(storyDecision('joining', g).options.length, 6);
  assert.equal(storyDecision('equal_groups', 2).correct, 'equal_groups');
  assert.equal(storyDecision('part_whole').options.find((o) => o.id === 'part_whole').picture, 'part_whole_bar');
  assert.equal(askedReason('joining', 'result'), 'The question asks for the total.');
  assert.equal(askedReason('part_whole', 'whole'), 'The question asks for the total.');
  assert.equal(askedReason('taking_away', 'result'), 'The question asks for what is left.');
  assert.equal(askedReason('joining', 'change'), 'The question asks for the missing part.');
  assert.equal(askedReason('part_whole', 'part'), 'The question asks for the missing part.');
});

test('tool ladder: the number line declares levels 0 to 3 and every level is live', () => {
  assert.deepEqual(NUMBER_LINE_LADDER.map((l) => l.level), [0, 1, 2, 3]);
  assert.equal(NUMBER_LINE_LADDER.find((l) => l.level === 3).status, 'live');
  assert.equal(NUMBER_LINE_LADDER.find((l) => l.level === 0).status, 'live');
  assert.deepEqual(liveLevels(NUMBER_LINE_LADDER).map((l) => l.level), [0, 1, 2, 3]);
  assert.equal(playableLevel(NUMBER_LINE_LADDER, 3), 3);
  assert.equal(playableLevel(NUMBER_LINE_LADDER, 0), 0);
  assert.equal(playableLevel(NUMBER_LINE_LADDER, 1), 1);
  assert.equal(playableLevel(NUMBER_LINE_LADDER, 9), 3);
  const tool = registry.catalog().tools.find((t) => t.id === 'number_line');
  assert.deepEqual(tool.ladder.map((l) => [l.level, l.status]), [[0, 'live'], [1, 'live'], [2, 'live'], [3, 'live']]);
});

test('catalog: decisions, pattern steps and look-alike methods are listed', () => {
  const cat = registry.catalog();
  assert.deepEqual(cat.decisions.map((d) => d.id).sort(), [...[
    'add_checks_takeaway', 'add_finds_gap', 'add_finds_takeaway', 'add_three_pair', 'array_turn_answer', 'count_same_moved',
    'hundreds_with_hundreds', 'ones_only_change', 'order_back', 'order_flip', 'order_next', 'stop_at_ten', 'tens_only_change',
    'tens_with_tens', 'times_swap_same',
    'array_in_row', 'array_row_tap', 'array_rows', 'array_same_total', 'array_total', 'array_turned_fact',
    'array_turned_rows', 'back_divide', 'back_hops_count', 'back_next', 'bond_altogether', 'bond_missing',
    'bond_next_way', 'bond_role', 'build_part', 'build_teen', 'build_total', 'build_ty', 'bundle_tap', 'carry_when',
    'chart_move', 'chart_page', 'chart_row', 'chart_tens_first', 'column_for_digit', 'column_start', 'compare_bigger',
    'compare_count_set', 'compare_how_check', 'compare_match_up', 'compare_place', 'compare_symbol', 'compare_which_more',
    'compare_words', 'count_how_many', 'count_on_start', 'count_touch_once', 'div_bar_sentence', 'div_each', 'div_part', 'div_read', 'div_sign', 'div_tile', 'fam_group', 'fam_odd', 'fam_share',
    'fam_times', 'fam_turned', 'fc_more_parts', 'fc_tap_bigger', 'fc_which_more', 'fg_answer', 'fg_groups',
    'fr_bigger_tap', 'fr_how_many_parts', 'fr_is_fraction', 'fr_name', 'fr_shade_tap', 'fr_symbol', 'fr_which_equal',
    'fs_eighths_in_half', 'fs_eighths_in_quarter', 'fs_quarters_in_half', 'fs_tap_eighth', 'fs_tap_half',
    'fs_tap_quarter', 'group_count_each', 'group_equal', 'group_equal_now', 'group_how_many', 'group_in_each',
    'group_move_from', 'group_move_to', 'group_too_many', 'group_total', 'group_total_tap', 'grow_next', 'grow_step',
    'hop_size', 'line_which', 'make_ten_first', 'number_next', 'number_step', 'odd_which', 'odd_why', 'ordinal_position',
    'ordinal_start', 'ordinal_who', 'pattern_missing', 'pattern_next', 'pattern_unit', 'rule_next', 'rule_which', 'sg_bags', 'sg_clue',
    'sg_each_gets', 'sg_which', 'share_bag_tap', 'share_each_has', 'share_fair', 'share_plate_tap', 'share_round_out',
    'skip_next', 'skip_times_fact', 'sort_rule', 'sort_where', 'story_type', 'subitise_how_many', 'tens_how_many',
    'tens_times', 'trade_down_when', 'trade_when', 'untie_when', 'untie_zero', 'word_numeral', 'word_tricky', 'word_word',
    'zero_place'
  ]].sort());
  assert.ok(cat.decisions.every((d) => d.rule && d.prompt && d.options.length >= 2 && d.grades.length > 0));
  assert.ok(cat.patternSteps.length >= 1);
  assert.deepEqual(cat.contrastSets.map((c) => c.method).sort(), ['add_tens_ones', 'bigger_fraction', 'column_add', 'column_subtract', 'compare_numbers', 'compare_spread_or_close', 'count_up_missing', 'equal_or_unequal_parts', 'groups_of_or_in_each', 'name_by_parts', 'number_word_teen_or_ty', 'ordinal_front_or_back', 'share_or_group', 'sub_tens_ones']);
});

test('pattern spotting: the ones stay the same, then predict the next landing', () => {
  const p = linePattern({ from: 750, to: 790, size: 10, hops: 4 });
  assert.deepEqual(p.shown, [750, 760, 770]);
  assert.equal(p.next, 780);
  assert.equal(patternSentence(p), 'The ones stay the same: 750, 760, 770…');
  assert.ok(predictedRight(p, 780));
  assert.ok(!predictedRight(p, 790));
  const choices = patternChoices(p);
  assert.ok(choices.includes(780) && choices.length === 3 && new Set(choices).size === 3);
  const ones = linePattern({ from: 811, to: 817, size: 1, hops: 6 });
  assert.equal(ones.note, 'The tens stay the same');
  assert.equal(ones.next, 814);
  const back = linePattern({ from: 790, to: 750, size: 10, hops: 4 });
  assert.deepEqual(back.shown, [790, 780, 770]);
  assert.equal(back.next, 760);
  // no honest pattern: too few hops, or the tens change while hopping ones
  assert.equal(linePattern({ from: 750, to: 770, size: 10, hops: 2 }), null);
  assert.equal(linePattern({ from: 8, to: 12, size: 1, hops: 4 }), null);
  assert.equal(linePattern({ from: 8, to: 20, size: 2, hops: 6 }), null);
});

test('number line: a landing on a hundred is called out', () => {
  assert.equal(hundredCallout(800), '800, a new hundred!');
  assert.equal(hundredCallout(100), '100, a new hundred!');
  assert.equal(hundredCallout(790), null);
  assert.equal(hundredCallout(0), null);
  // 768 + 42 as count_up_missing (768 + ? = 810): the tens hops land on 800
  const stages = getMethod('count_up_missing').stages({ a: 768, b: 810 });
  const landings = [];
  for (const s of stages) for (let k = 1; k <= s.hops; k++) landings.push(s.from + s.size * k);
  assert.ok(landings.includes(800));
  assert.deepEqual(landings.filter((v) => hundredCallout(v)), [800]);
});

test('contrast sets: look-alikes need different decisions and always fit the method and grade', () => {
  for (const method of ['add_tens_ones', 'sub_tens_ones']) {
    for (const grade of [2, 3]) {
      for (let seed = 1; seed <= 80; seed++) {
        const set = mathsLookAlikes(method, seed, grade);
        assert.ok(set, `${method} g${grade} s${seed}`);
        assert.equal(set.items.length, 3);
        for (const it of set.items) {
          assert.ok(getMethod(method).isValid(it.item, grade), `${method} g${grade} s${seed} ${JSON.stringify(it.item)} fits`);
          assert.ok(it.note.length > 0);
        }
        const [stay, cross, tensOnly] = set.items.map((i) => i.item);
        assert.equal(stay.b, cross.b, 'the first two share the second number');
        assert.equal(stay.a === cross.a, false);
        assert.equal(tensOnly.a, stay.a, 'the third keeps the first number');
        assert.equal(tensOnly.b % 10, 0, 'the third is tens only');
        // crossing really crosses: the answer is in another hundred (grade 3), or the ones carry over a ten (grade 2)
        const ans = (x) => getMethod(method).answer(x);
        const crosses = (x) =>
          grade === 3
            ? Math.floor(x.a / 100) !== Math.floor(ans(x) / 100)
            : method === 'add_tens_ones'
              ? (x.a % 10) + (x.b % 10) >= 10
              : x.a % 10 < x.b % 10;
        assert.equal(crosses(stay), false, `${method} g${grade} s${seed} stays`);
        assert.equal(crosses(cross), true, `${method} g${grade} s${seed} crosses`);
      }
    }
  }
  for (let seed = 1; seed <= 80; seed++) {
    const set = mathsLookAlikes('count_up_missing', seed, 3);
    assert.equal(set.items.length, 3);
    for (const it of set.items) assert.ok(getMethod('count_up_missing').isValid(it.item, 3), JSON.stringify(it.item));
  }
  assert.equal(mathsLookAlikes('count_up_missing', 1, 2), null);
  assert.equal(mathsLookAlikes('count_all', 1, 1), null);
});

test('contrast sets: the same method, grade and seed give the same set, and a set steps round', () => {
  assert.deepEqual(mathsLookAlikes('add_tens_ones', 7, 3), mathsLookAlikes('add_tens_ones', 7, 3));
  assert.notDeepEqual(mathsLookAlikes('add_tens_ones', 7, 3).items, mathsLookAlikes('add_tens_ones', 8, 3).items);
  const set = mathsLookAlikes('add_tens_ones', 3, 3);
  let at = -1;
  const seen = [];
  for (let i = 0; i < 6; i++) {
    const n = nextContrast(set, at);
    at = n.index;
    seen.push(at);
  }
  assert.deepEqual(seen, [0, 1, 2, 0, 1, 2]);
  assert.equal(makeContrastSet({}, 'x', 1), null);
  assert.equal(makeContrastSet({ x: () => ({ why: 'w', items: [{ item: 1, note: 'n' }] }) }, 'x', 1), null, 'one item is not a set');
  assert.ok(Object.keys(MATHS_CONTRAST).length === 3);
});

const BAD = / [.?,!]/;

test('story text: no space before a full stop, question mark, comma or exclamation mark', () => {
  let checked = 0;
  for (const t of MATHS_STORY_TYPES) {
    for (const grade of [1, 2, 3]) {
      // levels 0 and 1 are only a sum ("5 + 5 = ?"), not a sentence
      for (const level of [2, 3, 4, 5, 6]) {
        for (let seed = 1; seed <= 120; seed++) {
          const s = makeStory({ storyType: t.id, grade, ladderLevel: level, seed });
          for (const sentence of s.sentences) {
            assert.doesNotMatch(sentence.text, BAD, `${s.id}: "${sentence.text}"`);
            assert.equal(sentence.tokens.map((k) => k.text).join(''), sentence.text);
            // a token that starts with punctuation must follow a token that does not end in a space
            sentence.tokens.forEach((tok, i) => {
              if (i > 0 && /^[.,?!;:]/.test(tok.text)) assert.doesNotMatch(sentence.tokens[i - 1].text, /\s$/, `${s.id}: "${sentence.text}"`);
            });
            checked++;
          }
          assert.doesNotMatch(s.question, BAD, `${s.id}: question "${s.question}"`);
          for (const h of s.routineHints) assert.doesNotMatch(h.text, BAD, `${s.id}: hint "${h.text}"`);
        }
      }
    }
  }
  assert.ok(checked > 1000);
});

test('story grammar: natural wording for giving, and no "then was given"', () => {
  const seen = new Set();
  for (const t of MATHS_STORY_TYPES) {
    for (const grade of [1, 2, 3]) {
      for (const level of [2, 3, 4, 5]) {
        for (let seed = 1; seed <= 200; seed++) {
          const s = makeStory({ storyType: t.id, grade, ladderLevel: level, seed });
          for (const sentence of s.sentences) {
            seen.add(sentence.text);
            assert.doesNotMatch(sentence.text, /then was given/i, sentence.text);
            assert.doesNotMatch(sentence.text, /\band \d+ gave away\b/, sentence.text);
          }
        }
      }
    }
  }
  assert.ok([...seen].some((x) => /had \d+ [a-z ]+\. A friend gave (her|him) \d+ more\./.test(x)), 'the new giving sentence is used');
});
