import test from 'node:test';
import assert from 'node:assert/strict';
import { phaseOf, beforeAfterForStep, RETEST_AFTER_MS } from '../parent/services/beforeAfter.js';
import { blankState, park } from '../engine/rules/path.js';
import { recordStepItems } from '../learner/services/stepAttemptService.js';
import { isEvidenceAttempt } from '../utils/bkt.js';

const DAY = 24 * 3600 * 1000;

test('phaseOf: A before the flag, B flagged and unopened, C from the moment it was opened', () => {
  assert.equal(phaseOf(99, 100, 200), 'A');
  assert.equal(phaseOf(100, 100, 200), 'B');
  assert.equal(phaseOf(199, 100, 200), 'B');
  assert.equal(phaseOf(200, 100, 200), 'C');
  assert.equal(phaseOf(5000, 100, null), 'B');
});

test('park records flaggedAt once and keeps it on a second park', () => {
  const s = { ...blankState(), status: 'learning', rounds: [] };
  const first = park(s, 1000);
  assert.equal(first.flaggedAt, 1000);
  assert.equal(park(first, 9000).flaggedAt, 1000);
});

test('beforeAfterForStep: counts only independent answers per phase, honest when thin', () => {
  const at = (t, correct, independent = true) => ({ at: t, correct, independent });
  const attempts = [
    at(10, false), at(20, false), at(30, true),            // A: 1 of 3
    at(110, true), at(120, true, false),                    // B: 1 independent (the other is assisted)
    at(300, true), at(310, true), at(320, false),           // C early
    at(200 + RETEST_AFTER_MS + 5, true), at(200 + RETEST_AFTER_MS + 6, true), at(200 + RETEST_AFTER_MS + 7, true) // C retests
  ];
  const r = beforeAfterForStep({ stepId: '2A3', label: 'Adding', state: { needsHelp: true, flaggedAt: 100, flagOpenedAt: 200 }, attempts });
  assert.equal(r.phases.A.answers, 3);
  assert.equal(r.phases.A.percentRight, 33);
  assert.equal(r.phases.B.answers, 1);
  assert.equal(r.phases.B.percentRight, null);
  assert.equal(r.phases.B.enough, false);
  assert.equal(r.phases.C.answers, 6);
  assert.equal(r.phases.C.percentRight, 83);
  assert.equal(r.phases.C.retests.answers, 3);
  assert.equal(r.phases.C.retests.percentRight, 100);
});

test('beforeAfterForStep: unopened flag has no C, and a step without flaggedAt gives nothing', () => {
  const r = beforeAfterForStep({ stepId: 'x', label: 'x', state: { needsHelp: true, flaggedAt: 100 }, attempts: [{ at: 500 * DAY, correct: true, independent: true }] });
  assert.equal(r.openedAt, null);
  assert.equal(r.phases.B.answers, 1);
  assert.equal(r.phases.C.answers, 0);
  assert.equal(beforeAfterForStep({ stepId: 'x', label: 'x', state: { needsHelp: true }, attempts: [] }), null);
});

test('assisted answers are saved but not independent, and mastery is not updated', async () => {
  const created = [];
  let mastery = 0;
  const store = { create: async (row) => { created.push(row); }, applyMastery: async () => { mastery += 1; } };
  const step = { id: '2A3', title: 'Adding', summary: 'Adding' };
  const saved = await recordStepItems(store, { learnerId: 'k', step, grade: 2, now: 1, items: [
    { mode: 'youDo', correct: true, assisted: true },
    { mode: 'youDo', correct: true }
  ] });
  assert.equal(saved, 2);
  assert.equal(created[0].assisted, true);
  assert.equal(created[0].independent, false);
  assert.equal(created[1].independent, true);
  assert.equal(created[1].assisted, undefined);
  assert.equal(mastery, 1);
});

test('isEvidenceAttempt: assisted answers are not evidence', () => {
  assert.equal(isEvidenceAttempt({ phase: 'main', assisted: true }), false);
  assert.equal(isEvidenceAttempt({ phase: 'main', assisted: false }), true);
  assert.equal(isEvidenceAttempt({ phase: 'main' }), true);
});
