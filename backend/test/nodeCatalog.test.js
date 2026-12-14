import '../config/loadEnv.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  listNodeCatalog,
  unlearnedHardPrerequisites,
  getNodeFamilyCertificate,
  recordNodeSelection
} from '../learner/services/nodeCatalogService.js';
import { playableNodeIds } from '../learner/services/nodeRecommenderService.js';
import { getLessonCatalog, lessonCatalogResolvers } from '../learner/controllers/lessonChooserController.js';

const noLevels = async () => ({});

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

test('grade filter: a Grade 7 learner sees only grades 7, 8 and 9', async () => {
  const catalog = await listNodeCatalog('learner-1', '7', { getLevels: noLevels });

  assert.equal(catalog.ownGrade, '7');
  assert.deepEqual(catalog.grades, ['7', '8', '9']);
});

test('a Grade 7 learner catalog contains lessons from grades 7, 8 and 9', async () => {
  const catalog = await listNodeCatalog('learner-1', '7', { getLevels: noLevels });

  assert.deepEqual([...new Set(catalog.lessons.map((lesson) => lesson.grade))].sort(), ['7', '8', '9']);
});

test('family grouping and order: Grade 7 playable nodes grouped by family in school order', async () => {
  const catalog = await listNodeCatalog('learner-1', '7', { getLevels: noLevels });
  const grade7 = catalog.lessons.filter((lesson) => lesson.grade === '7');

  assert.deepEqual(grade7.map((lesson) => lesson.nodeId), [
    'WHL-7.01', 'WHL-7.02', 'WHL-7.03', 'WHL-7.04', 'WHL-7.05', 'WHL-7.06', 'WHL-7.07',
    'WHL-7.08', 'WHL-7.09', 'WHL-7.10', 'WHL-7.11', 'WHL-7.12', 'WHL-7.13', 'WHL-7.14',
    'WHL-7.15', 'WHL-7.16',
    'FRAC-7.01', 'FRAC-7.02', 'FRAC-7.03', 'FRAC-7.04', 'FRAC-7.05', 'FRAC-7.06',
    'FRAC-7.07', 'FRAC-7.08', 'FRAC-7.09', 'FRAC-7.10', 'FRAC-7.11', 'FRAC-7.12',
    'DEC-7.01', 'DEC-7.02', 'DEC-7.03', 'DEC-7.04', 'DEC-7.05',
    'POW-7.01', 'POW-7.02', 'POW-7.03', 'POW-7.04', 'POW-7.05'
  ]);
  assert.deepEqual(grade7.map((lesson) => lesson.familyName), [
    'Whole numbers and factors',
    'Whole numbers and factors',
    'Whole numbers and factors',
    'Whole numbers and factors',
    'Whole numbers and factors',
    'Whole numbers and factors',
    'Whole numbers and factors',
    'Whole numbers and factors',
    'Whole numbers and factors',
    'Whole numbers and factors',
    'Whole numbers and factors',
    'Whole numbers and factors',
    'Whole numbers and factors',
    'Whole numbers and factors',
    'Whole numbers and factors',
    'Whole numbers and factors',
    'Fractions',
    'Fractions',
    'Fractions',
    'Fractions',
    'Fractions',
    'Fractions',
    'Fractions',
    'Fractions',
    'Fractions',
    'Fractions',
    'Fractions',
    'Fractions',
    'Decimals',
    'Decimals',
    'Decimals',
    'Decimals',
    'Decimals',
    'Powers and roots',
    'Powers and roots',
    'Powers and roots',
    'Powers and roots',
    'Powers and roots'
  ]);
});

test('playable-only: grades 8 and 9 list only nodes with a lesson', async () => {
  const catalog = await listNodeCatalog('learner-1', '7', { getLevels: noLevels });

  assert.deepEqual(catalog.lessons.filter((lesson) => lesson.grade === '8').map((lesson) => lesson.nodeId), [
    'INT-8.01', 'INT-8.02', 'INT-8.03', 'INT-8.04',
    'FRAC-8.01', 'FRAC-8.02', 'FRAC-8.03',
    'DEC-8.01', 'DEC-8.02', 'DEC-8.03', 'DEC-8.04', 'DEC-8.05', 'DEC-8.06', 'DEC-8.07',
    'POW-8.01', 'POW-8.02',
    'RATIO-8.01', 'RATIO-8.02', 'RATIO-8.03', 'RATIO-8.04', 'RATIO-8.05',
    'RATIO-8.06', 'RATIO-8.07', 'RATIO-8.08', 'RATIO-8.09'
  ]);
  assert.deepEqual(catalog.lessons.filter((lesson) => lesson.grade === '9').map((lesson) => lesson.nodeId), [
    'INT-9.01', 'INT-9.02', 'INT-9.03', 'INT-9.04',
    'POW-9.01', 'POW-9.02', 'POW-9.03', 'POW-9.04', 'POW-9.05', 'POW-9.06', 'POW-9.07',
    'POW-9.08', 'POW-9.09', 'POW-9.10',
    'RATIO-9.01', 'RATIO-9.02', 'RATIO-9.03'
  ]);

  // ALGEX-7.01 is a real Grade 7 node but has no lesson today, so it must not appear.
  assert.ok(!catalog.lessons.some((lesson) => lesson.nodeId === 'ALGEX-7.01'));
});

test('hard-vs-soft warning: only playable hard prerequisites warn; soft links never do', () => {
  // FRAC-7.02's hard prereqs are FRAC-7.01 and WHL-7.15, both playable today,
  // so both are returned when neither is Learned.
  const hard = unlearnedHardPrerequisites('FRAC-7.02', {});
  assert.deepEqual(hard.map((prereq) => prereq.nodeId), ['FRAC-7.01', 'WHL-7.15']);

  // FRAC-7.01 has a hard root prerequisite (not playable) and a soft link from
  // WHL-7.15 (playable). Neither warns: roots are not playable, soft is not hard.
  const frac = unlearnedHardPrerequisites('FRAC-7.01', {});
  assert.deepEqual(frac, []);
});

test('a learned hard prerequisite does not warn', () => {
  const levels = { 'FRAC-7.01': { level: 1 }, 'WHL-7.15': { level: 1 } };
  assert.deepEqual(unlearnedHardPrerequisites('FRAC-7.02', levels), []);
});

test('marks: no Continue or Mastered while getNodeLevels returns {}', async () => {
  const catalog = await listNodeCatalog('learner-1', '7', { getLevels: noLevels });

  assert.ok(catalog.lessons.every((lesson) => !lesson.inProgress && !lesson.mastered));
});

test('marks: level 0 shows Continue, level 5 shows Mastered', async () => {
  const started = await listNodeCatalog('learner-1', '7', {
    getLevels: async () => ({ 'WHL-7.15': { level: 0 } })
  });
  const continuing = started.lessons.find((lesson) => lesson.nodeId === 'WHL-7.15');
  assert.equal(continuing.inProgress, true);
  assert.equal(continuing.mastered, false);

  const mastered = await listNodeCatalog('learner-1', '7', {
    getLevels: async () => ({ 'WHL-7.15': { level: 5 } })
  });
  const done = mastered.lessons.find((lesson) => lesson.nodeId === 'WHL-7.15');
  assert.equal(done.mastered, true);
  assert.equal(done.inProgress, false);
});

test('recommended tag points to the recommender node', async () => {
  const catalog = await listNodeCatalog('learner-1', '7', { getLevels: noLevels });

  assert.equal(catalog.recommendedNodeId, 'WHL-7.01');
  assert.equal(catalog.lessons.find((lesson) => lesson.nodeId === 'WHL-7.01').isRecommended, true);
  assert.ok(catalog.lessons.filter((lesson) => lesson.nodeId !== 'WHL-7.01').every((lesson) => !lesson.isRecommended));
});

test('family certificate only issues when every playable node in the family is level 5', async () => {
  const whl = ['WHL-7.01', 'WHL-7.02', 'WHL-7.03', 'WHL-7.04', 'WHL-7.05', 'WHL-7.06', 'WHL-7.07',
    'WHL-7.08', 'WHL-7.09', 'WHL-7.10', 'WHL-7.11', 'WHL-7.12', 'WHL-7.13', 'WHL-7.14',
    'WHL-7.15', 'WHL-7.16'];
  const mastered = await getNodeFamilyCertificate('learner-1', '7', 'WHL', {
    getLevels: async () => Object.fromEntries(whl.map((id) => [id, { level: 5 }]))
  });
  assert.equal(mastered.familyName, 'Whole numbers and factors');
  assert.equal(mastered.grade, '7');

  await assert.rejects(
    () => getNodeFamilyCertificate('learner-1', '7', 'WHL', { getLevels: noLevels }),
    (error) => error.code === 'FAMILY_NOT_MASTERED'
  );
});

test('family certificate fails for a family with no playable node in the grade', async () => {
  await assert.rejects(
    () => getNodeFamilyCertificate('learner-1', '8', 'WHL', { getLevels: noLevels }),
    (error) => error.code === 'FAMILY_NOT_FOUND'
  );
});

test('every prerequisite returned is playable', () => {
  const playableIds = ['WHL-7.15', 'FRAC-7.02', 'DEC-7.03', 'RATIO-8.05', 'INT-9.02', 'POW-9.04'];
  for (const id of playableIds) {
    for (const prereq of unlearnedHardPrerequisites(id, {})) {
      assert.ok(playableNodeIds.has(prereq.nodeId), `${id} prereq ${prereq.nodeId} must be playable`);
    }
  }
});

test('recordNodeSelection rejects a non-playable id without touching the database', async () => {
  await assert.rejects(
    () => recordNodeSelection({ learnerId: 'learner-1', nodeId: 'ALGEX-7.01', decision: 'open' }),
    (error) => error.code === 'LESSON_NOT_FOUND'
  );
  await assert.rejects(
    () => recordNodeSelection({ learnerId: 'learner-1', nodeId: 'WHL-7.15', destinationNodeId: 'ALGEX-7.02', decision: 'do_first' }),
    (error) => error.code === 'LESSON_NOT_FOUND'
  );
});

test('controller: a Grade 7 learner uses the node catalog', async (t) => {
  t.mock.method(lessonCatalogResolvers, 'listNodeCatalog', async () => ({ node: true }));
  const res = makeRes();

  await getLessonCatalog({ user: { id: 'learner-1', grade: 7 } }, res);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { node: true });
});

test('controller: a Grade 3 learner still uses the old catalog', async (t) => {
  const nodeStub = t.mock.method(lessonCatalogResolvers, 'listNodeCatalog', async () => {
    throw new Error('node catalog must not be used for Grade 3');
  });
  const legacyStub = t.mock.method(lessonCatalogResolvers, 'listLessonCatalog', async (userId, grade) => ({
    legacy: true,
    grade
  }));
  const res = makeRes();

  await getLessonCatalog({ user: { id: 'learner-1', grade: 3 } }, res);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { legacy: true, grade: '3' });
  assert.equal(nodeStub.mock.calls.length, 0);
  assert.equal(legacyStub.mock.calls.length, 1);
});
