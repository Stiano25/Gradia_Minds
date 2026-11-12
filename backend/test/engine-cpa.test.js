import test from 'node:test';
import assert from 'node:assert/strict';
import { validateEnginePlan, isValidWordItem } from '../engine/planner.js';
import { isValidFrItem } from '../engine/packs/maths/fractions/items.js';
import { buildEngineEvidence } from '../engine/evidence.js';
import { adaptEnginePlan } from '../engine/adapt.js';
import { outcomeKey } from '../utils/outcomeKey.js';

const methodPlan = (method, show, grade, outcome = 'Subtract', tries = [{ a: 52, b: 7 }, { a: 43, b: 6 }]) =>
  validateEnginePlan({ items: [{ outcome: 1, method, thing: 'mango', story: 's', show, try: tries }] }, { outcomes: [outcome], gradeNumber: grade });
const shape = (items) => items.map((i) => `${i.mode}:${i.tool === 'word_problem' ? `word ${i.representation} L${i.ladderLevel}` : i.tool}`);
const asWord = (i) => ({ ...i, tool: 'word_problem' });

test('Grade 2 subtraction: show, try, then word concrete L1, pictorial L2, alone abstract L0, alone pictorial L4', () => {
  const { items } = methodPlan('jump_back_to_ten', { a: 34, b: 8 }, 2);
  assert.deepEqual(shape(items), ['show:number_line', 'try:number_line', 'try:word concrete L1', 'try:word pictorial L2', 'alone:word abstract L0', 'alone:word pictorial L4']);
  assert.deepEqual(items.map((i) => i.id), ['eng-1-show', 'eng-1-try-1', 'eng-1-try-2', 'eng-1-try-3', 'eng-1-alone-1', 'eng-1-alone-2']);
  assert.deepEqual(items.map((i) => i.cpa), ['pictorial', 'pictorial', 'word', 'word', 'word', 'word']);
  const words = items.filter((i) => i.tool === 'word_problem');
  assert.ok(words.every((i) => i.storyType === 'taking_away' && i.grade === 2 && isValidWordItem(i)));
  assert.equal(new Set(items.map((i) => i.seed ?? i.id)).size, items.length);
  assert.ok(items.every((i) => i.outcomeIndex === 0 && i.outcome === 'Subtract'));
  assert.equal(items[0].story, 's');
});

test('Grade 1 count on uses joining stories with a level 3 last step; Grade 3 uses level 5', () => {
  const g1 = methodPlan('count_on', { a: 6, b: 3 }, 1, 'Add', [{ a: 7, b: 3 }]);
  assert.deepEqual(shape(g1.items), ['show:number_line', 'try:number_line', 'try:word concrete L1', 'try:word pictorial L2', 'alone:word abstract L0', 'alone:word pictorial L3']);
  assert.ok(g1.items.filter((i) => i.tool === 'word_problem').every((i) => i.storyType === 'joining' && isValidWordItem(i)));
  const g3 = methodPlan('count_on', { a: 246, b: 7 }, 3, 'Add', [{ a: 803, b: 4 }]);
  assert.equal(g3.items.at(-1).ladderLevel, 5);
});

test('skip counting gets equal groups stories from Grade 2; Grade 1 has none, so keeps its tool steps', () => {
  const g2 = methodPlan('skip_count', { a: 20, b: 5, count: 4 }, 2, 'Skip', [{ a: 64, b: 2, count: 4 }]);
  assert.ok(g2.items.some((i) => i.storyType === 'equal_groups'));
  const g1 = methodPlan('skip_count', { a: 10, b: 5, count: 4 }, 1, 'Skip', [{ a: 10, b: 5, count: 3 }]);
  assert.ok(g1.items.every((i) => i.tool !== 'word_problem'));
  assert.deepEqual(g1.items.map((i) => i.mode), ['show', 'try']); // unchanged: the plan's own tries
});

test('Grade 3 fraction of a group: tool ladder plus one On my own; no story type fits, so no word step', () => {
  const entry = { outcome: 1, fractions: { tool: 'fraction_of_group', task: 'group_half' } };
  const { items } = validateEnginePlan({ items: [entry] }, { outcomes: ['Find a fraction of a group'], gradeNumber: 3 });
  assert.deepEqual(items.map((i) => [i.id, i.mode, i.task]), [
    ['eng-1-show', 'show', 'group_half'], ['eng-1-try-1', 'try', 'group_half'], ['eng-1-try-2', 'try', 'group_half'], ['eng-1-alone-1', 'alone', 'group_half']
  ]);
  assert.ok(items.every((i) => i.cpa === 'concrete' && isValidFrItem(i)));
  assert.equal(new Set(items.map((i) => i.seed)).size, 4);
});

test('groups and place value topics get an On my own and a story when one fits', () => {
  const g = validateEnginePlan({ items: [{ outcome: 1, groups: { tool: 'equal_groups', task: 'groups_count' } }] }, { outcomes: ['Equal groups'], gradeNumber: 2 }).items;
  assert.deepEqual(g.map((i) => i.mode), ['show', 'try', 'try', 'alone', 'alone']);
  assert.equal(g.at(-1).tool, 'word_problem');
  assert.equal(g.at(-1).storyType, 'equal_groups');
  assert.equal(g.at(-1).ladderLevel, 4);
  assert.ok(isValidWordItem(g.at(-1)));
  const p = validateEnginePlan({ items: [{ outcome: 1, place: { tool: 'place_value_chart', task: 'read' } }] }, { outcomes: ['Read numbers'], gradeNumber: 2 }).items;
  assert.deepEqual(p.map((i) => i.mode), ['show', 'try', 'try', 'alone']);
  assert.ok(p.every((i) => i.cpa === 'abstract'));
});

test('word-only outcomes go concrete, pictorial, abstract, grade-level', () => {
  const { items } = validateEnginePlan({ items: [{ outcome: 1, word: { storyType: 'joining', ladderLevel: 3, representation: 'pictorial' } }] }, { outcomes: ['Stories'], gradeNumber: 3 });
  assert.deepEqual(shape(items), ['show:word concrete L1', 'try:word pictorial L2', 'alone:word abstract L0', 'alone:word pictorial L5']);
  assert.ok(items.every(isValidWordItem));
});

test('item ids are unique across outcomes, and evidence accepts the new alone and word ids', () => {
  const raw = { items: [
    { outcome: 1, method: 'jump_back_to_ten', show: { a: 34, b: 8 }, try: [{ a: 52, b: 7 }] },
    { outcome: 2, fractions: { tool: 'fair_shares', task: 'cut_shade' } },
    { outcome: 3, word: { storyType: 'taking_away', ladderLevel: 3, representation: 'pictorial' } }
  ] };
  const outcomes = ['Subtract', 'Halves', 'Stories'];
  const plan = validateEnginePlan(raw, { outcomes, gradeNumber: 2 });
  const ids = plan.items.map((i) => i.id);
  assert.equal(new Set(ids).size, ids.length);
  const lesson = { quiz: { engine: plan } };
  for (const it of plan.items) {
    const r = buildEngineEvidence({ lesson, body: { itemId: it.id, correct: true, hintsUsed: 0 } });
    if (it.mode === 'show') assert.equal(r.status, 400);
    else {
      assert.equal(r.error, undefined, it.id);
      assert.equal(r.learningOutcomeKey, outcomeKey(it.outcome));
      assert.equal(r.responseValue.mode, it.mode);
    }
  }
});

test('adapt keeps the CPA order; support keeps every step; stretch drops only the concrete word try', () => {
  const plan = validateEnginePlan({ items: [{ outcome: 1, method: 'jump_back_to_ten', show: { a: 34, b: 8 }, try: [{ a: 52, b: 7 }], practice: [] }] }, { outcomes: ['Subtract'], gradeNumber: 2 });
  assert.ok(plan.pools['0']);
  const wordIds = plan.items.filter((i) => i.tool === 'word_problem').map((i) => i.id);
  const row = (p, n) => [{ learningOutcomeKey: outcomeKey('Subtract'), bktPKnow: p, bktNObservations: n, status: 'learning' }];
  const support = adaptEnginePlan(plan, row(0.1, 2), {});
  assert.deepEqual(support.items.filter((i) => i.tool === 'word_problem').map((i) => i.id), wordIds);
  const stretch = adaptEnginePlan(plan, row(0.95, 9), {});
  const sw = stretch.items.filter((i) => i.tool === 'word_problem');
  assert.deepEqual(sw.map((i) => i.id), wordIds.slice(1));
  assert.ok(sw.every((i) => i.representation !== 'concrete' || i.mode !== 'try'));
  assert.deepEqual(stretch.items.map((i) => i.mode).slice(-3), ['try', 'alone', 'alone']);
});
