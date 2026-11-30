import test from 'node:test';
import assert from 'node:assert/strict';
import { recommendNodeTask, sortBySchoolOrder } from '../learner/services/nodeRecommenderService.js';

// The six nodes with a playable lesson today (frontend/public/player-data/index.json).
const PLAYABLE_GRADE_7 = ['WHL-7.15', 'FRAC-7.02', 'DEC-7.03'];

const noLevels = async () => ({});

test('rule 1: continue a node the learner started but has not Learned', async () => {
  const levels = async () => ({ 'WHL-7.15': { level: 0 } }); // started, not Learned
  const result = await recommendNodeTask('learner-1', 7, { getLevels: levels });

  assert.equal(result.nodeId, 'WHL-7.15');
  assert.equal(result.reason, 'continue');
  assert.equal(result.href, '/learner/player/WHL-7.15');
});

test('rule 4: a fresh learner gets the first node of their grade that has a lesson', async () => {
  const result = await recommendNodeTask('learner-1', 7, { getLevels: noLevels });

  assert.equal(result.reason, 'next_new');
  assert.ok(PLAYABLE_GRADE_7.includes(result.nodeId), `got ${result.nodeId}`);
  assert.equal(result.grade, 7);
  assert.equal(result.step, null);
  assert.equal(result.estimatedMinutes, null);
});

test('skips nodes without a playable lesson', async () => {
  const result = await recommendNodeTask('learner-1', 7, { getLevels: noLevels });

  // WHL-7.01 is the first Grade 7 node in school order but has no lesson today.
  assert.notEqual(result.nodeId, 'WHL-7.01');
  assert.ok(PLAYABLE_GRADE_7.includes(result.nodeId), `got ${result.nodeId}`);
});

test('a Grade 9 learner gets a Grade 9 node with a lesson', async () => {
  const result = await recommendNodeTask('learner-9', 9, { getLevels: noLevels });

  assert.equal(result.grade, 9);
  assert.ok(['INT-9.02', 'POW-9.04'].includes(result.nodeId), `got ${result.nodeId}`);
  assert.equal(result.reason, 'next_new');
});

test('returns none when every playable node of the grade is Learned', async () => {
  const levels = async () => ({
    'WHL-7.15': { level: 1 },
    'FRAC-7.02': { level: 1 },
    'DEC-7.03': { level: 1 }
  });
  const result = await recommendNodeTask('learner-1', 7, { getLevels: levels });

  assert.deepEqual(result, { nodeId: null, reason: 'none' });
});

test('the response carries only the agreed fields (no levels, scores or check dates)', async () => {
  const result = await recommendNodeTask('learner-1', 7, { getLevels: noLevels });

  assert.ok(result.nodeId);
  assert.deepEqual(Object.keys(result).sort(), [
    'estimatedMinutes',
    'familyId',
    'familyName',
    'grade',
    'href',
    'nodeId',
    'reason',
    'step',
    'title'
  ]);
  assert.equal(result.estimatedMinutes, null);
  assert.equal(result.step, null);
});

test('sortBySchoolOrder sorts by grade, then by position in nodes.json', () => {
  const sorted = sortBySchoolOrder([
    { id: 'POW-9.04', grade: 9 },
    { id: 'WHL-7.15', grade: 7 },
    { id: 'DEC-7.03', grade: 7 },
    { id: 'FRAC-7.02', grade: 7 }
  ]);
  // Grade 7 before Grade 9; within Grade 7, WHL (family order 1) before FRAC (2) before DEC (3).
  assert.deepEqual(
    sorted.map((n) => n.id),
    ['WHL-7.15', 'FRAC-7.02', 'DEC-7.03', 'POW-9.04']
  );
});
