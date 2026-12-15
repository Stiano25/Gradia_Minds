import '../config/loadEnv.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { listNodeCatalog } from '../learner/services/nodeCatalogService.js';
import { buildNodeParentReport } from '../parent/services/nodeParentReportLogic.js';
import { nodeGapWeaknesses } from '../parent/services/parentDashboardService.js';
import { groupFamilies, itemsForGrade } from '../../frontend/src/components/learner/progress/progressData.ts';
import { pickRecommendations } from '../../frontend/src/components/learner/progress/recommendations.ts';

const START = new Date('2026-11-30T08:00:00.000Z');

test('a lesson at any level counts as started, without gaining the Continue mark', async () => {
  for (const level of [0, 1, 2, 3, 4, 5]) {
    const catalog = await listNodeCatalog('learner-1', '9', {
      getLevels: async () => ({ 'INT-9.01': { level } })
    });
    const lesson = catalog.lessons.find((item) => item.nodeId === 'INT-9.01');
    assert.equal(lesson.started, true);
    assert.equal(lesson.inProgress, level === 0);

    const families = groupFamilies(catalog.lessons);
    assert.equal(families.find((family) => family.id === lesson.familyId).started, true, `level ${level}`);
    assert.equal(families.filter((family) => family.started).length, 1);
  }
});

const lesson = (nodeId, title, flags = {}) => ({
  nodeId, title, familyId: 'F', familyName: 'F', mastered: false, inProgress: false, isRecommended: false, ...flags
});

test('each lesson is recommended once, under the first heading that fits', () => {
  const items = [
    lesson('A', 'Lesson A', { isRecommended: true, inProgress: true }),
    lesson('B', 'Lesson B', { inProgress: true })
  ];
  const practice = [
    { learningOutcomeKey: 'A', skillFocus: 'Lesson A' },
    { learningOutcomeKey: 'B', skillFocus: 'Lesson B' },
    { learningOutcomeKey: 'C', skillFocus: 'Lesson C' }
  ];
  assert.deepEqual(
    pickRecommendations(items, practice).map((pick) => [pick.key, pick.title]),
    [['next', 'Lesson A'], ['finish', 'Lesson B'], ['skill', 'Lesson C']]
  );
  // Nothing else to offer under "Worth practising": the heading is left out.
  assert.deepEqual(
    pickRecommendations(items, practice.slice(0, 2)).map((pick) => pick.key),
    ['next', 'finish']
  );
});

const wrongThreeTimes = (nodeId) => [0, 1, 2].map((i) => {
  const at = new Date(START.getTime() + i * 3600000).toISOString();
  return {
    id: `${nodeId}-${i}`, session_id: `s-${i}`, node_id: nodeId, question_id: `q-${i}`, phase: 'round',
    slot: 'node', band: 'easy', result: 'wrong', answered_at: at, received_at: at
  };
});

test('parent Home and the progress pages name the same gap lessons', () => {
  const now = new Date(START.getTime() + 86400000);
  for (const nodeId of ['DEC-7.03', 'FRAC-7.02', 'INT-9.01']) {
    const rows = wrongThreeTimes(nodeId);
    const home = buildNodeParentReport(rows, { now, weekStart: START }).families.flatMap((family) => family.gapSkills);
    const progress = nodeGapWeaknesses(rows, { now });
    assert.ok(home.length > 0, nodeId);
    assert.deepEqual(progress.map((row) => row.skillFocus), home, nodeId);
    assert.ok(progress.every((row) => row.learningOutcomeKey));
  }
  assert.equal(nodeGapWeaknesses(wrongThreeTimes('DEC-7.03'), { now })[0].skillFocus, 'Multiply a decimal by a whole number');
});

test('progress counts only the learner\'s own grade and drops topics with no lessons there', () => {
  const rows = [
    { nodeId: 'a', title: 'A', grade: '7', familyId: 'FRAC', familyName: 'Fractions', mastered: true, inProgress: false, isRecommended: false },
    { nodeId: 'b', title: 'B', grade: '8', familyId: 'FRAC', familyName: 'Fractions', mastered: false, inProgress: false, isRecommended: false },
    { nodeId: 'c', title: 'C', grade: '8', familyId: 'POW', familyName: 'Powers', mastered: false, inProgress: false, isRecommended: false }
  ];
  const families = groupFamilies(itemsForGrade(rows, 'Grade 7'));
  assert.equal(families.length, 1);
  assert.equal(families[0].items.length, 1);
  assert.equal(families[0].mastered, 1);
  assert.equal(itemsForGrade(rows, '7').length, 1);
  assert.equal(itemsForGrade(rows, null).length, 3);
  assert.equal(itemsForGrade(rows, undefined).length, 3);
});
