import test from 'node:test';
import assert from 'node:assert/strict';
import { validateEnginePlan, fractionsNamedInOutcome } from '../engine/planner.js';
import { buildTopicQuizQuestions, buildTopicQuestion, topicTaskSupported } from '../engine/topicQuiz.js';
import { splitOutcomeCoverage, applyEngineVisualPolicy } from '../engine/coverage.js';
import { isValidFrItem } from '../engine/packs/maths/fractions/items.js';
import { expectedNumericForQuestion } from '../utils/numericEntry.js';

const frPlan = (tool, task) => ({ items: [{ outcome: 1, fractions: { tool, task } }] });

test('fractions named in outcome text', () => {
  assert.deepEqual(fractionsNamedInOutcome('Identify 1/2, 1/4 and 1/8 as part of a group'), [2, 4, 8]);
  assert.deepEqual(fractionsNamedInOutcome('Share into halves and quarters'), [2, 4]);
  assert.deepEqual(fractionsNamedInOutcome('Name one half of a whole'), [2]);
  assert.deepEqual(fractionsNamedInOutcome('Fractions of a group'), []);
  assert.deepEqual(fractionsNamedInOutcome('Use 11/2 sweets'), []);
});

// The CPA step adds an On my own item at the end; the ladder itself is the show and tries.
const ladder = (res) => res.items.filter((i) => i.mode !== 'alone');

test('fractions ladder: show the first named fraction, try each remaining one', () => {
  const res = validateEnginePlan(frPlan('fraction_of_group', 'group_half'), { outcomes: ['Identify 1/2, 1/4 and 1/8 as part of a group'], gradeNumber: 3 });
  assert.deepEqual(ladder(res).map((i) => [i.mode, i.task, i.n]), [['show', 'group_half', 2], ['try', 'group_quarter', 4], ['try', 'group_eighth', 8]]);
  ladder(res).forEach((i) => assert.ok(isValidFrItem({ tool: i.tool, task: i.task, grade: i.grade, mode: i.mode, seed: i.seed, n: i.n, b: i.b })));
  assert.equal(new Set(ladder(res).map((i) => i.seed)).size, 3);
});

test('fractions ladder: two named fractions get two tries (last repeated with a new seed)', () => {
  const res = validateEnginePlan(frPlan('fraction_of_group', 'group_quarter'), { outcomes: ['Find a half or a quarter of a group'], gradeNumber: 3 });
  assert.deepEqual(ladder(res).map((i) => [i.mode, i.task]), [['show', 'group_half'], ['try', 'group_quarter'], ['try', 'group_quarter']]);
  assert.notEqual(ladder(res)[1].seed, ladder(res)[2].seed);
});

test('fractions ladder: fair_shares uses levels, eighths dropped in Grade 2', () => {
  const g3 = validateEnginePlan(frPlan('fair_shares', 'cut_shade'), { outcomes: ['Identify 1/2, 1/4 and 1/8 as part of a whole'], gradeNumber: 3 });
  assert.deepEqual(ladder(g3).map((i) => i.n), [2, 4, 8]);
  const g2 = validateEnginePlan(frPlan('fair_shares', 'cut_shade'), { outcomes: ['Identify 1/2, 1/4 and 1/8 as part of a whole'], gradeNumber: 2 });
  assert.deepEqual(ladder(g2).map((i) => i.n), [2, 4, 4]);
});

test('fractions ladder: one or none named keeps the usual items', () => {
  const res = validateEnginePlan(frPlan('fraction_of_group', 'group_half'), { outcomes: ['Find a fraction of a group'], gradeNumber: 3 });
  assert.equal(ladder(res).length, 3);
  // plus one On my own on the same tool (no fractions story type exists, so no word step)
  assert.deepEqual(res.items.map((i) => i.id), ['eng-1-show', 'eng-1-try-1', 'eng-1-try-2', 'eng-1-alone-1']);
  assert.ok(ladder(res).every((i) => i.task === 'group_half'));
});

const topicItem = (tool, task, extra = {}) => ({ outcomeIndex: 0, outcome: 'An outcome', tool, task, method: tool, mode: 'show', ...extra });
const answerCheck = (q) => {
  assert.equal(q.interactionType, 'numeric_entry');
  assert.equal(q.answerFormula, 'target');
  assert.equal(q.source, 'engine');
  assert.ok(Number.isInteger(q.params.target));
  assert.equal(expectedNumericForQuestion(q), q.params.target);
};

test('topic questions: answers match the verified rule for each task', () => {
  const cases = [
    ['column_board', 'column_add', 3, (p) => p.a + p.b],
    ['column_board', 'column_subtract', 3, (p) => p.a - p.b],
    ['hundred_chart', 'chart_add', 2, (p) => p.a + p.b],
    ['hundred_chart', 'chart_subtract', 2, (p) => p.a - p.b],
    ['base_ten', 'compare', 3, (p) => Math.max(p.a, p.b)],
    ['base_ten', 'read', 3, (p) => p.a],
    ['place_value_chart', 'expanded', 3, (p) => p.a],
    ['number_bonds', 'bond_missing', 1, (p) => p.b - p.a],
    ['number_bonds', 'bond_whole', 1, (p) => p.a + p.b],
    ['patterns', 'pattern_number', 2, (p) => p.a + 3 * p.b],
    ['equal_groups', 'groups_count', 2, (p) => p.a * p.b],
    ['arrays', 'array_read', 3, (p) => p.a * p.b],
    ['arrays', 'array_turn', 3, (p) => p.a * p.b],
    ['skip_line', 'skip_times', 3, (p) => p.a * p.b],
    ['times_ten', 'ten_bundles', 2, (p) => p.a * 10],
    ['sharing_plates', 'share_groups', 3, (p) => p.a / p.b],
    ['fraction_of_group', 'group_quarter', 3, (p) => p.a / p.b],
    ['fraction_of_group', 'group_half', 3, (p) => p.a / p.b]
  ];
  for (const [tool, task, grade, rule] of cases) {
    assert.ok(topicTaskSupported(tool, task), `${tool}/${task} supported`);
    let built = 0;
    for (let seed = 1; seed <= 25; seed++) {
      const q = buildTopicQuestion({ tool, task, gradeNumber: grade, seed, outcomeIndex: 0, outcome: 'o', id: 'x' });
      if (!q) continue;
      built++;
      answerCheck(q);
      assert.equal(q.params.target, rule(q.params), `${tool}/${task} seed ${seed}: ${q.question}`);
      assert.equal(q.engineTool, tool);
      assert.equal(q.engineTask, task);
    }
    assert.ok(built >= 10, `${tool}/${task} built ${built}`);
  }
});

test('topic questions: stems are plain, up to 6 per outcome, deterministic', () => {
  const engine = { items: [topicItem('fraction_of_group', 'group_quarter'), topicItem('fraction_of_group', 'group_half', { mode: 'try' }), topicItem('number_words', 'words_match', { outcomeIndex: 1, outcome: 'Words' })] };
  const a = buildTopicQuizQuestions(engine, { gradeNumber: 3 });
  const b = buildTopicQuizQuestions(engine, { gradeNumber: 3 });
  assert.deepEqual(a, b);
  assert.ok(a.length >= 4 && a.length <= 6);
  assert.ok(a.every((q) => q.learningOutcomeIndex === 1 && /^What is one (half|quarter|eighth) of \d+\?$/.test(q.question)));
  assert.ok(a.every((q) => ['easy', 'intermediate', 'advanced'].includes(q.difficulty)));
  assert.equal(new Set(a.map((q) => q.id)).size, a.length);
  a.forEach(answerCheck);
});

test('topic questions: unsupported tasks give none; tool ladder fills in when items have no supported task', () => {
  assert.equal(buildTopicQuizQuestions({ items: [topicItem('number_words', 'words_match')] }, { gradeNumber: 2 }).length, 0);
  const viaLadder = buildTopicQuizQuestions({ items: [topicItem('arrays', 'nope')] }, { gradeNumber: 2 });
  assert.ok(viaLadder.length >= 4);
});

const qs = (outcomeIdx1, n) => Array.from({ length: n }, (_, k) => ({ id: `q${outcomeIdx1}-${k}`, source: 'engine', learningOutcomeIndex: outcomeIdx1 }));

test('coverage split: items and at least 4 questions are covered; the rest keep the old way with a reason', () => {
  const engine = {
    items: [{ outcomeIndex: 0, outcome: 'A' }, { outcomeIndex: 1, outcome: 'B' }],
    notEngine: [{ outcomeIndex: 2, outcome: 'C' }]
  };
  const r = splitOutcomeCoverage(engine, [...qs(1, 6), ...qs(2, 3), ...qs(3, 6)], ['A', 'B', 'C']);
  assert.deepEqual(r.engineOutcomes, [0]);
  assert.deepEqual(r.oldWayOutcomes.map((o) => o.outcomeIndex), [1, 2]);
  assert.match(r.oldWayOutcomes[0].reason, /only 3/);
  assert.match(r.oldWayOutcomes[1].reason, /cannot teach/);
  const all = splitOutcomeCoverage({ items: [{ outcomeIndex: 0, outcome: 'A' }], notEngine: [] }, qs(1, 4), ['A']);
  assert.equal(all.oldWayOutcomes.length, 0);
  assert.deepEqual(splitOutcomeCoverage(null, [], ['A']).oldWayOutcomes.map((o) => o.outcomeIndex), [0]);
});

test('engine-only visuals: no briefs, no diagram blocks, no diagrams on covered questions', () => {
  const input = {
    visualBriefs: [{ id: 'vb1', scope: 'teaching' }, { id: 'qvb-1', scope: 'question', questionId: 'old' }],
    contentBlocks: [{ type: 'text', text: 'hi' }, { type: 'diagram', briefId: 'vb1' }],
    questions: [{ id: 'e1', source: 'engine', diagram: { id: 'x' }, diagramBriefId: 'x' }, { id: 'old', learningOutcomeIndex: 1, diagram: { id: 'qvb-1' } }]
  };
  const only = applyEngineVisualPolicy(input, { engineOnly: true, coveredIndices: [0] });
  assert.deepEqual(only.visualBriefs, []);
  assert.deepEqual(only.contentBlocks, [{ type: 'text', text: 'hi' }]);
  assert.ok(only.questions.every((q) => !('diagram' in q) && !('diagramBriefId' in q)));
  const partial = applyEngineVisualPolicy(input, { engineOnly: false, coveredIndices: [1] });
  assert.equal(partial.visualBriefs.length, 2);
  assert.equal(partial.contentBlocks.length, 2);
  assert.ok(!('diagram' in partial.questions[0]));
  assert.ok('diagram' in partial.questions[1]);
  assert.ok('diagram' in input.questions[0]);
});
