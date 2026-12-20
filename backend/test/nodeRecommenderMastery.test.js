import test from 'node:test';
import assert from 'node:assert/strict';
import { recommendNodeTask } from '../learner/services/nodeRecommenderService.js';
import { getNode } from '../concept-brain/index.js';

const summary = (level, { stuck = false, needsRefresh = false, nextCheckAt = null, recentMistakes = [] } = {}) => ({
  level,
  stuck,
  needsRefresh,
  nextCheckAt,
  recentMistakes
});

test('a stuck node is not picked by Continue', async () => {
  const summaries = {
    'WHL-7.15': summary(0, { stuck: true }),
    'FRAC-7.02': summary(0)
  };
  const result = await recommendNodeTask('learner-1', 7, { getSummaries: async () => summaries });
  assert.equal(result.nodeId, 'FRAC-7.02');
  assert.equal(result.reason, 'continue');
});

test('a stuck node with a target gives fix_gap and the target node', async () => {
  const summaries = { 'FRAC-7.02': summary(0, { stuck: true }) };
  const result = await recommendNodeTask('learner-1', 7, { getSummaries: async () => summaries });
  assert.equal(result.nodeId, 'WHL-7.15');
  assert.equal(result.reason, 'fix_gap');
  assert.equal(result.stuckTitle, getNode('FRAC-7.02').name);
});

test('the gap node started and not stuck is picked by Continue', async () => {
  const summaries = { 'WHL-7.15': summary(0) };
  const result = await recommendNodeTask('learner-1', 7, { getSummaries: async () => summaries });
  assert.equal(result.nodeId, 'WHL-7.15');
  assert.equal(result.reason, 'continue');
});

test('once the target is Learned the learner returns to the stuck node (continue)', async () => {
  // FRAC-7.02's step-down path is WHL-7.15, FRAC-7.01, WHL-7.13 and WHL-7.07 (the
  // roots are not playable). All four are Learned here, so there is no gap left.
  const summaries = {
    'FRAC-7.02': summary(0, { stuck: true }),
    'FRAC-7.01': summary(1),
    'WHL-7.15': summary(1),
    'WHL-7.13': summary(1),
    'WHL-7.07': summary(1)
  };
  const result = await recommendNodeTask('learner-1', 7, { getSummaries: async () => summaries });
  assert.equal(result.nodeId, 'FRAC-7.02');
  assert.equal(result.reason, 'continue');
});

test('stuck with no target falls back to continue', async () => {
  const summaries = { 'WHL-7.01': summary(0, { stuck: true }) };
  const result = await recommendNodeTask('learner-1', 7, { getSummaries: async () => summaries });
  assert.equal(result.nodeId, 'WHL-7.01');
  assert.equal(result.reason, 'continue');
});

test('stuck in Needs refresh with no target falls back to refresh', async () => {
  const summaries = { 'WHL-7.01': summary(1, { stuck: true, needsRefresh: true }) };
  const result = await recommendNodeTask('learner-1', 7, { getSummaries: async () => summaries });
  assert.equal(result.nodeId, 'WHL-7.01');
  assert.equal(result.reason, 'refresh');
});

test('Needs refresh gives refresh, most overdue first', async () => {
  const summaries = {
    'WHL-7.15': summary(1, { needsRefresh: true, nextCheckAt: '2026-12-10T00:00:00.000Z' }),
    'FRAC-7.02': summary(1, { needsRefresh: true, nextCheckAt: '2026-12-05T00:00:00.000Z' })
  };
  const result = await recommendNodeTask('learner-1', 7, { getSummaries: async () => summaries });
  assert.equal(result.nodeId, 'FRAC-7.02');
  assert.equal(result.reason, 'refresh');
});

test('Needs refresh: no date counts as last', async () => {
  const summaries = {
    'FRAC-7.02': summary(1, { needsRefresh: true, nextCheckAt: null }),
    'WHL-7.15': summary(1, { needsRefresh: true, nextCheckAt: '2026-12-05T00:00:00.000Z' })
  };
  const result = await recommendNodeTask('learner-1', 7, { getSummaries: async () => summaries });
  assert.equal(result.nodeId, 'WHL-7.15');
  assert.equal(result.reason, 'refresh');
});

test('Needs refresh with equal dates breaks by school order', async () => {
  const summaries = {
    'FRAC-7.02': summary(1, { needsRefresh: true, nextCheckAt: '2026-12-05T00:00:00.000Z' }),
    'WHL-7.15': summary(1, { needsRefresh: true, nextCheckAt: '2026-12-05T00:00:00.000Z' })
  };
  const result = await recommendNodeTask('learner-1', 7, { getSummaries: async () => summaries });
  assert.equal(result.nodeId, 'WHL-7.15');
  assert.equal(result.reason, 'refresh');
});

test('Needs refresh nodes are handled by refresh, never re-picked as next_new', async () => {
  const summaries = { 'WHL-7.15': summary(1, { needsRefresh: true }) };
  const result = await recommendNodeTask('learner-1', 7, { getSummaries: async () => summaries });
  assert.equal(result.reason, 'refresh');
  assert.equal(result.nodeId, 'WHL-7.15');
});

test('no data behaves exactly as before', async () => {
  const result = await recommendNodeTask('learner-1', 7, { getSummaries: async () => ({}) });
  assert.equal(result.nodeId, 'WHL-7.01');
  assert.equal(result.reason, 'next_new');
});

test('the fix_gap response has the existing keys plus stuckTitle', async () => {
  const summaries = { 'FRAC-7.02': summary(0, { stuck: true }) };
  const result = await recommendNodeTask('learner-1', 7, { getSummaries: async () => summaries });
  assert.equal(result.reason, 'fix_gap');
  assert.deepEqual(Object.keys(result).sort(), [
    'estimatedMinutes',
    'familyId',
    'familyName',
    'grade',
    'href',
    'nodeId',
    'reason',
    'step',
    'stuckTitle',
    'title'
  ]);
});

test('with only getLevels given, the existing behaviour holds', async () => {
  const levels = async () => ({ 'WHL-7.01': { level: 1 } });
  const result = await recommendNodeTask('learner-1', 7, { getLevels: levels });
  assert.equal(result.nodeId, 'WHL-7.02');
  assert.equal(result.reason, 'next_new');
});
