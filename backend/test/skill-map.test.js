import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { SKILL_STEPS, getStep, stepsForGrade, stepsForSubStrand, prerequisitesOf, allPrerequisitesOf, validateSkillMap } from '../engine/skillMap/index.js';

const require = createRequire(import.meta.url);
const curriculum = require('../data/grade1-3-mathematics-curriculum.json');
const outcomes = new Set(
  curriculum.grades.flatMap((g) => g.strands.filter((s) => /Numbers/.test(s.strand)).flatMap((s) => s.subStrands.flatMap((ss) => ss.specificLearningOutcomes)))
);

test('the map has 95 steps with unique ids', () => {
  assert.equal(SKILL_STEPS.length, 95);
  assert.equal(new Set(SKILL_STEPS.map((s) => s.id)).size, 95);
});

test('validateSkillMap finds no problems', () => {
  assert.deepEqual(validateSkillMap(), []);
});

test('steps per grade are 35, 32 and 28', () => {
  assert.deepEqual([1, 2, 3].map((g) => stepsForGrade(g).length), [35, 32, 28]);
});

test('every core step has an outcome that exists in the curriculum; others have none', () => {
  for (const s of SKILL_STEPS) {
    if (s.kind === 'core') {
      assert.ok(s.outcome, `${s.id} has no outcome`);
      assert.ok(outcomes.has(s.outcome), `${s.id} outcome not in curriculum: ${s.outcome}`);
    } else assert.equal(s.outcome, null, s.id);
  }
});

test('stretch steps are 1A9, 2S5 and 3F4', () => {
  assert.deepEqual(SKILL_STEPS.filter((s) => s.kind === 'stretch').map((s) => s.id), ['1A9', '2S5', '3F4']);
});

test('lookups', () => {
  assert.equal(getStep('1A4').title, 'Add two single digits, sum up to 10');
  assert.equal(getStep('nope'), undefined);
  assert.deepEqual(stepsForSubStrand(1, 'addition').map((s) => s.id), ['1A1', '1A2', '1A3', '1A4', '1A5', '1A6', '1A7', '1A8', '1A9']);
  assert.deepEqual(prerequisitesOf('1A4').map((s) => s.id), ['1A2', '1A1']);
});

test('allPrerequisitesOf is transitive and has no repeats', () => {
  const ids = allPrerequisitesOf('1A4').map((s) => s.id);
  assert.deepEqual(ids.slice(0, 2), ['1A2', '1C6']);
  for (const x of ['1A1', '1C5', '1C2']) assert.ok(ids.includes(x), x);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(allPrerequisitesOf('1C1'), []);
});

test('every step has stages (no tool gaps left), and concept, whole number and fraction steps have no word stage', () => {
  for (const s of SKILL_STEPS) assert.ok(s.stages.length > 0, `${s.id} has no stages`);
  assert.deepEqual(getStep('1C3').stages, [{ tool: 'sorting', kind: 'pack', task: 'order_size' }]);
  // add_three steps have no word stage: the word item engine builds two-number stories only
  for (const id of ['1A5', '2A4', '3A3']) assert.deepEqual(getStep(id).stages.map((x) => x.tool || x.storyType), ['add_three']);
  assert.ok(SKILL_STEPS.every((s) => !s.why?.isNew), 'every why question is an engine decision now');
  for (const s of SKILL_STEPS.filter((x) => ['concept', 'whole_numbers', 'fractions'].includes(x.subStrand))) {
    assert.ok(!s.stages.some((st) => st.kind === 'word'), s.id);
  }
});

test('addition steps with tools end with a joining word stage', () => {
  const s = getStep('1A4');
  assert.deepEqual(s.stages.map((x) => x.tool || x.storyType), ['count_all', 'count_on', 'joining']);
  assert.deepEqual(s.why, { decision: 'count_on_start', alsoDecisions: ['line_which'] });
});

test('every step has a short child title, unique within its sub-strand', () => {
  const seen = new Set();
  for (const s of SKILL_STEPS) {
    assert.ok(typeof s.childTitle === 'string' && s.childTitle.trim(), `${s.id} has a childTitle`);
    assert.ok(s.childTitle.trim().split(/\s+/).length <= 5, `${s.id} childTitle is at most 5 words`);
    const key = `${s.subStrand}|${s.childTitle.toLowerCase()}`;
    assert.ok(!seen.has(key), `${s.id} childTitle repeats in ${s.subStrand}`);
    seen.add(key);
  }
});
