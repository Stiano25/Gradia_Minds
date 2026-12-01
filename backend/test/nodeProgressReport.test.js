import '../config/loadEnv.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildNodeProgressReport } from '../learner/services/nodeProgressReportLogic.js';
import { getNode } from '../concept-brain/index.js';
import { getProgressReport, progressReportResolvers } from '../learner/controllers/progressReportController.js';

const makeRes = () => {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    }
  };
  return res;
};

test('empty summaries give the empty shape and do not throw', () => {
  const report = buildNodeProgressReport(
    {},
    { learner: { name: 'A', grade: '7' }, now: new Date('2026-12-01T00:00:00Z') }
  );

  assert.deepEqual(report.summary, {
    lessonsTracked: 0,
    completed: 0,
    inProgress: 0,
    averageScore: null
  });
  assert.deepEqual(report.masteryCounts, {});
  assert.deepEqual(report.skillsNeedingPractice, []);
  assert.deepEqual(report.recentLessons, []);
  assert.equal(report.learner.name, 'A');
  assert.equal(report.learner.grade, '7');
  assert.equal(report.generatedAt, '2026-12-01T00:00:00.000Z');
});

test('Learned counts as completed and started-not-Learned counts as in progress', () => {
  const report = buildNodeProgressReport(
    {
      'WHL-7.15': { level: 1, needsRefresh: false, stuck: false, lastSeenAt: '2026-12-01T10:00:00.000Z' },
      'FRAC-7.02': { level: 0, needsRefresh: false, stuck: false, lastSeenAt: '2026-12-01T09:00:00.000Z' }
    },
    { learner: null, now: new Date('2026-12-01T00:00:00Z') }
  );

  assert.equal(report.summary.completed, 1);
  assert.equal(report.summary.inProgress, 1);
  assert.equal(report.summary.lessonsTracked, 2);
});

test('stuck and Needs refresh nodes appear in skillsNeedingPractice with node titles', () => {
  const report = buildNodeProgressReport(
    {
      'DEC-7.03': { level: 1, needsRefresh: true, stuck: false, lastSeenAt: null },
      'RATIO-8.05': { level: 0, needsRefresh: false, stuck: true, lastSeenAt: null }
    },
    { learner: null, now: new Date('2026-12-01T00:00:00Z') }
  );

  assert.equal(report.skillsNeedingPractice.length, 2);
  const byKey = Object.fromEntries(
    report.skillsNeedingPractice.map((skill) => [skill.learningOutcomeKey, skill])
  );
  assert.equal(byKey['DEC-7.03'].status, 'needs_refresh');
  assert.equal(byKey['DEC-7.03'].skillFocus, getNode('DEC-7.03').name);
  assert.equal(byKey['RATIO-8.05'].status, 'stuck');
  assert.equal(byKey['RATIO-8.05'].skillFocus, getNode('RATIO-8.05').name);
});

test('recentLessons ids are node ids, most recently seen first', () => {
  const report = buildNodeProgressReport(
    {
      'WHL-7.15': { level: 1, needsRefresh: false, stuck: false, lastSeenAt: '2026-12-01T10:00:00.000Z' },
      'FRAC-7.02': { level: 0, needsRefresh: false, stuck: false, lastSeenAt: '2026-12-01T12:00:00.000Z' },
      'DEC-7.03': { level: 1, needsRefresh: false, stuck: false, lastSeenAt: '2026-12-01T11:00:00.000Z' }
    },
    { learner: null, now: new Date('2026-12-01T00:00:00Z') }
  );

  assert.deepEqual(
    report.recentLessons.map((row) => row.lessonId),
    ['FRAC-7.02', 'DEC-7.03', 'WHL-7.15']
  );
  assert.equal(report.recentLessons[0].completed, false);
  assert.equal(report.recentLessons[0].progress, 0);
  assert.equal(report.recentLessons[0].scorePercentage, null);
  assert.equal(report.recentLessons[2].completed, true);
  assert.equal(report.recentLessons[2].progress, 100);
});

test('controller: a Grade 7 learner uses the node report and never calls generateLearnerReport', async (t) => {
  const legacy = t.mock.method(progressReportResolvers, 'generateLearnerReport', async () => {
    throw new Error('generateLearnerReport must not be used for Grade 7');
  });
  const node = t.mock.method(progressReportResolvers, 'getNodeProgressReport', async () => ({ node: true }));
  const res = makeRes();

  await getProgressReport({ user: { id: 'learner-1', grade: '7', name: 'A' } }, res);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { node: true });
  assert.equal(legacy.mock.calls.length, 0);
  assert.equal(node.mock.calls.length, 1);
});

test('controller: a Grade 3 learner still uses generateLearnerReport', async (t) => {
  const legacy = t.mock.method(progressReportResolvers, 'generateLearnerReport', async () => ({ legacy: true }));
  const node = t.mock.method(progressReportResolvers, 'getNodeProgressReport', async () => {
    throw new Error('node report must not be used for Grade 3');
  });
  const res = makeRes();

  await getProgressReport({ user: { id: 'learner-1', grade: '3', name: 'A' } }, res);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { legacy: true });
  assert.equal(node.mock.calls.length, 0);
  assert.equal(legacy.mock.calls.length, 1);
});
