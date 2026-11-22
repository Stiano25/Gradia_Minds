import test from 'node:test';
import assert from 'node:assert/strict';
import { buildReportPayload, summarizeSteps } from '../admin/services/learnerReportMath.js';
import * as skillMap from '../engine/skillMap/index.js';

const firstStep = skillMap.stepsForGrade(1)[0];
const finishedState = { status: 'finished', stageIndex: 0, rounds: [], review: { intervalMs: 1, ease: 2, count: 0, dueAt: Date.now() + 1e9 } };

test('stepProgress counts finished steps for the learner grade', () => {
  const r = buildReportPayload({ learner: { id: 'a', grade: '1' }, stepStates: { [firstStep.id]: finishedState } });
  assert.equal(r.stepProgress.finished, 1);
  assert.ok(r.stepProgress.total >= 1);
  assert.equal(r.summary.stepsFinished, 1);
  assert.equal(r.summary.stepsTotal, r.stepProgress.total);
  assert.equal(r.stepProgress.sections.reduce((n, s) => n + s.done, 0), 1);
});

test('stepProgress is safe with no states or no grade', () => {
  const r = buildReportPayload({ learner: { id: 'a', grade: null } });
  assert.deepEqual(r.stepProgress, { finished: 0, total: 0, sections: [] });
  assert.equal(r.summary.stepsFinished, 0);
  assert.equal(summarizeSteps({}, '1').finished, 0);
});

test('summarizeSteps accepts "Grade 1" and numeric 1', () => {
  const states = { [firstStep.id]: finishedState };
  assert.equal(summarizeSteps(states, 'Grade 1').finished, 1);
  assert.equal(summarizeSteps(states, 1).finished, 1);
});

test('skillDisplayName shows step summary, "Knows why" for :why keys, and keeps other keys', async () => {
  const { skillDisplayName, mapSkill } = await import('../admin/services/learnerReportMath.js');
  const step = skillMap.getStep('1C0');
  assert.equal(skillDisplayName('step:1C0', 'x'), step.summary || step.outcome);
  assert.equal(skillDisplayName('step:1C0:why', 'x'), `Knows why: ${step.summary || step.outcome}`);
  assert.equal(skillDisplayName('step:NOPE', 'fallback'), 'fallback');
  assert.equal(skillDisplayName('LO-1', 'Old name'), 'Old name');
  assert.equal(mapSkill({ learningOutcomeKey: 'step:1C0' }).skillFocus, step.summary || step.outcome);
});
