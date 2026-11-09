import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildChildSummary, plainWordsFor } from '../parent/services/parentSummary.js';

test('statuses map to plain words', () => {
  assert.equal(plainWordsFor('mastered'), 'Knows it');
  assert.equal(plainWordsFor('developing'), 'Getting there');
  assert.equal(plainWordsFor('struggling'), 'Needs help');
  assert.equal(plainWordsFor('scaffolding'), 'Needs help');
  assert.equal(plainWordsFor(undefined), 'Not started');
});

test('child summary counts skills, lists needs-help first and counts active days', () => {
  const now = new Date('2026-11-09T12:00:00Z');
  const summary = buildChildSummary({
    child: { id: 'c1', name: 'Amani Otieno', grade: '3' },
    mastery: [
      { status: 'mastered', skillFocus: 'counting_to_100', updatedAt: '2026-11-08T10:00:00Z' },
      { status: 'struggling', skillFocus: 'subtraction', updatedAt: '2026-11-07T10:00:00Z' },
      { status: 'developing', learningOutcomeKey: 'place-value', updatedAt: '2026-10-01T10:00:00Z' },
      { status: 'unknown', skillFocus: 'fractions' }
    ],
    progress: [
      { lesson_id: 'l1', progress: 72.4, completed: true, updated_at: '2026-11-08T09:00:00Z' }
    ],
    lessonTitles: new Map([['l1', 'Counting in tens']]),
    now
  });
  assert.deepEqual(summary.counts, { 'Knows it': 1, 'Getting there': 1, 'Needs help': 1 });
  assert.equal(summary.skills[0].label, 'Needs help');
  assert.equal(summary.skills[0].skill, 'Subtraction');
  assert.equal(summary.skills.length, 3, 'not-started skills are left out');
  assert.equal(summary.activeDaysThisWeek, 2);
  assert.equal(summary.recentLessons[0].title, 'Counting in tens');
  assert.equal(summary.recentLessons[0].bestScore, 72);
  assert.match(summary.headline, /^Amani knows 1 skill, is getting there on 1 and needs help with 1\./);
});

test('child with no data gets a gentle headline', () => {
  const summary = buildChildSummary({ child: { id: 'c2', name: 'Wanjiru' } });
  assert.equal(summary.headline, 'Wanjiru has not started any skills yet.');
  assert.deepEqual(summary.recentLessons, []);
});
