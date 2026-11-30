import '../config/loadEnv.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  listNodeCatalog,
  unlearnedHardPrerequisites,
  getNodeFamilyCertificate
} from '../learner/services/nodeCatalogService.js';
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

test('family grouping and order: Grade 7 playable nodes grouped by family in school order', async () => {
  const catalog = await listNodeCatalog('learner-1', '7', { getLevels: noLevels });

  assert.deepEqual(catalog.lessons.map((lesson) => lesson.nodeId), ['WHL-7.15', 'FRAC-7.02', 'DEC-7.03']);
  assert.deepEqual(catalog.lessons.map((lesson) => lesson.familyName), [
    'Whole numbers and factors',
    'Fractions',
    'Decimals'
  ]);
});

test('playable-only: grades 8 and 9 list only nodes with a lesson', async () => {
  const grade8 = await listNodeCatalog('learner-8', '8', { getLevels: noLevels });
  assert.deepEqual(grade8.lessons.map((lesson) => lesson.nodeId), ['RATIO-8.05']);

  const grade9 = await listNodeCatalog('learner-9', '9', { getLevels: noLevels });
  assert.deepEqual(grade9.lessons.map((lesson) => lesson.nodeId), ['INT-9.02', 'POW-9.04']);

  // WHL-7.01 is a real Grade 7 node but has no lesson today, so it must not appear.
  const grade7 = await listNodeCatalog('learner-1', '7', { getLevels: noLevels });
  assert.ok(!grade7.lessons.some((lesson) => lesson.nodeId === 'WHL-7.01'));
});

test('hard-vs-soft warning: hard prerequisites warn, soft links never do', () => {
  // FRAC-7.02 has two hard prerequisites (FRAC-7.01 and WHL-7.15).
  const hard = unlearnedHardPrerequisites('FRAC-7.02', {});
  assert.deepEqual(hard.map((prereq) => prereq.nodeId).sort(), ['FRAC-7.01', 'WHL-7.15']);

  // FRAC-7.01 has a hard root prerequisite and a soft link from WHL-7.15.
  // The soft link must never appear in the warning list.
  const frac = unlearnedHardPrerequisites('FRAC-7.01', {});
  assert.deepEqual(frac.map((prereq) => prereq.nodeId), ['ROOT-equivalent-fractions']);
  assert.ok(!frac.some((prereq) => prereq.nodeId === 'WHL-7.15'));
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

  assert.equal(catalog.recommendedNodeId, 'WHL-7.15');
  assert.equal(catalog.lessons.find((lesson) => lesson.nodeId === 'WHL-7.15').isRecommended, true);
  assert.ok(catalog.lessons.filter((lesson) => lesson.nodeId !== 'WHL-7.15').every((lesson) => !lesson.isRecommended));
});

test('family certificate only issues when every playable node in the family is level 5', async () => {
  const mastered = await getNodeFamilyCertificate('learner-1', '7', 'WHL', {
    getLevels: async () => ({ 'WHL-7.15': { level: 5 } })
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
