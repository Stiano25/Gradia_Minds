import '../config/loadEnv.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { recommendNodeTask, sortBySchoolOrder } from '../learner/services/nodeRecommenderService.js';
import { getNextTask, nextTaskResolvers } from '../learner/controllers/nextTaskController.js';

// The Grade 7 nodes with a playable lesson today (frontend/public/player-data/index.json).
const PLAYABLE_GRADE_7 = [
  'WHL-7.01', 'WHL-7.02', 'WHL-7.03', 'WHL-7.04', 'WHL-7.05', 'WHL-7.06', 'WHL-7.07',
  'WHL-7.08', 'WHL-7.09', 'WHL-7.10', 'WHL-7.11', 'WHL-7.12', 'WHL-7.13', 'WHL-7.14',
  'WHL-7.15', 'WHL-7.16',
  'FRAC-7.01', 'FRAC-7.02', 'FRAC-7.03', 'FRAC-7.04', 'FRAC-7.05', 'FRAC-7.06',
  'FRAC-7.07', 'FRAC-7.08', 'FRAC-7.09', 'FRAC-7.10', 'FRAC-7.11', 'FRAC-7.12',
  'DEC-7.01', 'DEC-7.02', 'DEC-7.03', 'DEC-7.04', 'DEC-7.05',
  'POW-7.01', 'POW-7.02', 'POW-7.03', 'POW-7.04', 'POW-7.05'
];

const noLevels = async () => ({});

test('rule 1: continue a node the learner started but has not Learned', async () => {
  const levels = async () => ({ 'DEC-7.03': { level: 0 } }); // started, not Learned
  const result = await recommendNodeTask('learner-1', 7, { getLevels: levels });

  assert.equal(result.nodeId, 'DEC-7.03');
  assert.equal(result.reason, 'continue');
  assert.equal(result.href, '/learner/player/DEC-7.03');
});

test('rule 1: continue looks across grades, not only the learner grade', async () => {
  const levels = async () => ({ 'WHL-7.15': { level: 0 } }); // Grade 7 node, started
  const result = await recommendNodeTask('learner-8', 8, { getLevels: levels });

  assert.equal(result.nodeId, 'WHL-7.15');
  assert.equal(result.reason, 'continue');
});

test('rule 4: a fresh learner gets the first node of their grade that has a lesson', async () => {
  const result = await recommendNodeTask('learner-1', 7, { getLevels: noLevels });

  assert.equal(result.nodeId, 'WHL-7.01');
  assert.equal(result.reason, 'next_new');
  assert.equal(result.grade, 7);
  assert.equal(result.step, null);
  assert.equal(result.estimatedMinutes, null);
});

test('rule 4: skips a Learned node and picks the next playable grade node', async () => {
  const levels = async () => ({ 'WHL-7.01': { level: 1 } });
  const result = await recommendNodeTask('learner-1', 7, { getLevels: levels });

  assert.equal(result.nodeId, 'WHL-7.02');
  assert.equal(result.reason, 'next_new');
});

test('skips nodes without a playable lesson', async () => {
  const result = await recommendNodeTask('learner-1', 7, { getLevels: noLevels });

  // ALGEX-7.01 is a real Grade 7 node but has no lesson today.
  assert.notEqual(result.nodeId, 'ALGEX-7.01');
  assert.ok(PLAYABLE_GRADE_7.includes(result.nodeId), `got ${result.nodeId}`);
});

test('a Grade 9 learner gets a Grade 9 node with a lesson', async () => {
  const result = await recommendNodeTask('learner-9', 9, { getLevels: noLevels });

  assert.equal(result.grade, 9);
  assert.ok(['INT-9.01', 'INT-9.02', 'INT-9.03', 'INT-9.04', 'POW-9.01', 'POW-9.02', 'POW-9.03', 'POW-9.04'].includes(result.nodeId), `got ${result.nodeId}`);
  assert.equal(result.reason, 'next_new');
});

test('returns none when every playable node of the grade is Learned', async () => {
  // Every playable node across grades 7, 8 and 9 is Learned.
  const ids = [
    ...PLAYABLE_GRADE_7,
    'INT-8.01', 'INT-8.02', 'INT-8.03', 'INT-8.04',
    'FRAC-8.01', 'FRAC-8.02', 'FRAC-8.03',
    'DEC-8.01', 'DEC-8.02', 'DEC-8.03', 'DEC-8.04', 'DEC-8.05', 'DEC-8.06', 'DEC-8.07',
    'RATIO-8.01', 'RATIO-8.02', 'RATIO-8.03', 'RATIO-8.04', 'RATIO-8.05',
    'RATIO-8.06', 'RATIO-8.07', 'RATIO-8.08', 'RATIO-8.09', 'POW-8.01', 'POW-8.02',
    'INT-9.01', 'INT-9.02', 'INT-9.03', 'INT-9.04',
    'POW-9.01', 'POW-9.02', 'POW-9.03', 'POW-9.04', 'POW-9.05', 'POW-9.06', 'POW-9.07',
    'POW-9.08', 'POW-9.09', 'POW-9.10',
    'RATIO-9.01', 'RATIO-9.02', 'RATIO-9.03'
  ];
  const levels = async () => Object.fromEntries(ids.map((id) => [id, { level: 5 }]));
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

test('sortBySchoolOrder sorts by grade, then schoolOrder', () => {
  const sorted = sortBySchoolOrder([
    { id: 'POW-9.04', grade: 9 },
    { id: 'WHL-7.15', grade: 7 },
    { id: 'DEC-7.03', grade: 7 },
    { id: 'FRAC-7.02', grade: 7 }
  ]);
  // Grade 7 before Grade 9; within Grade 7, WHL (1.1) before FRAC (1.3) before DEC (1.4).
  assert.deepEqual(
    sorted.map((n) => n.id),
    ['WHL-7.15', 'FRAC-7.02', 'DEC-7.03', 'POW-9.04']
  );
});

test('sortBySchoolOrder puts Grade 8 Integers (1.1) before Grade 8 Fractions (1.2)', () => {
  const sorted = sortBySchoolOrder([
    { id: 'FRAC-8.01', grade: 8 },
    { id: 'INT-8.01', grade: 8 }
  ]);
  assert.deepEqual(sorted.map((n) => n.id), ['INT-8.01', 'FRAC-8.01']);
});

test('sortBySchoolOrder works on id+grade objects and puts unknown ids last', () => {
  const sorted = sortBySchoolOrder([
    { id: 'NOPE-7.99', grade: 7 },
    { id: 'WHL-7.15', grade: 7 }
  ]);
  assert.deepEqual(sorted.map((n) => n.id), ['WHL-7.15', 'NOPE-7.99']);
});

// --- controller tests (no database) ---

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

test('controller: a Grade 7 learner gets a body with a nodeId', async (t) => {
  t.mock.method(nextTaskResolvers, 'recommendNodeTask', async () => ({ nodeId: 'WHL-7.15' }));
  const res = makeRes();

  await getNextTask({ user: { id: 'learner-1', grade: 7 } }, res);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body && res.body.nodeId, 'WHL-7.15');
});

test('controller: a Grade 3 learner still uses the old resolveNextTask path', async (t) => {
  const stub = t.mock.method(nextTaskResolvers, 'resolveNextTask', async (userId, grade) => ({
    navigationMode: 'browse',
    grade,
    task: { lessonId: 'legacy-lesson' }
  }));
  const res = makeRes();

  await getNextTask({ user: { id: 'learner-1', grade: 3 } }, res);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body && res.body.task && res.body.task.lessonId, 'legacy-lesson');
  assert.equal(stub.mock.calls.length, 1);
  assert.deepEqual(stub.mock.calls[0].arguments, ['learner-1', 3]);
});

test('a continue pick carries the step the learner stopped at, from their saved answers', async () => {
  const levels = async () => ({ 'DEC-7.03': { level: 0 } });
  const at = async (phase) => recommendNodeTask('learner-1', 7, { getLevels: levels, getLastPhase: async () => phase });

  assert.equal((await at('you_do_check')).step, 2);
  assert.equal((await at('we_do')).step, 2);
  assert.equal((await at('round')).step, 3);
  assert.equal((await at('something_else')).step, null);
  assert.equal((await at(null)).step, null);
});
