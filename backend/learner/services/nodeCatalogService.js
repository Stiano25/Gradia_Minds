/**
 * Grade 7-9 Learn area, built on concept-brain nodes.
 *
 * Groups a grade's playable nodes by family (school order), keeps level order
 * inside each family, and reports only the marks the learner is allowed to see:
 * "Continue" (level 0, started but not Learned) and "Mastered" (level 5). All
 * progress is read through getNodeLevels() so that, when server-side level data
 * lands, only that function changes.
 */
import { getNode, getFamily, ladder, prerequisites } from '../../concept-brain/index.js';
import { getPlayableNodes, sortBySchoolOrder, recommendNodeTask, playableNodeIds } from './nodeRecommenderService.js';
import { getNodeLevels as defaultGetNodeLevels } from './nodeLevelsService.js';
import { parseGradeNumber } from '../../utils/complexityBands.js';
import { getDbClient } from '../../config/supabase.js';

// The Learn area only ever offers these grades for now.
export const NODE_CATALOG_GRADES = ['7', '8', '9'];

const isLearned = (entry) => !!entry && typeof entry?.level === 'number' && entry.level >= 1;
const isMastered = (entry) => !!entry && typeof entry?.level === 'number' && entry.level === 5;
const isStartedNotLearned = (entry) => !!entry && typeof entry?.level === 'number' && entry.level < 1;

/**
 * The hard prerequisites of a node the learner has not yet Learned. Soft links
 * are never included here, so they never warn. Returned in edge order
 * (prerequisites() returns edges sorted by `to`, then `from`).
 */
export const unlearnedHardPrerequisites = (nodeId, levels = {}) =>
  prerequisites(nodeId, { type: 'hard' })
    .map((edge) => edge.from)
    .filter((id) => playableNodeIds.has(id) && getNode(id) && !isLearned(levels[id]))
    .map((id) => ({ nodeId: id, title: getNode(id).name }));

const toChoice = (node, levels, recommendedNodeId) => ({
  nodeId: node.id,
  title: node.name,
  grade: String(node.grade),
  familyId: node.familyId,
  familyName: (getFamily(node.familyId) || {}).name || node.familyId,
  isRecommended: node.id === recommendedNodeId,
  inProgress: isStartedNotLearned(levels[node.id]),
  // Any saved answers at all, whatever the level (inProgress only drives "Continue").
  started: typeof levels[node.id]?.level === 'number',
  mastered: isMastered(levels[node.id]),
  prerequisites: unlearnedHardPrerequisites(node.id, levels)
});

export const listNodeCatalog = async (learnerId, ownGrade, options = {}) => {
  const getLevels = options.getLevels || defaultGetNodeLevels;
  const levels = await getLevels(learnerId);
  const gradeNumber = parseGradeNumber(ownGrade);

  // All playable nodes across grades 7-9, in school order (grade first, then
  // each family's position in nodes.json).
  const playable = getPlayableNodes().filter((node) => node.grade >= 7 && node.grade <= 9);
  const ordered = sortBySchoolOrder(playable);

  // Group by grade, then family, keeping the school-order position of each
  // family's first node. A Map preserves first-seen order.
  const grouped = new Map();
  for (const node of ordered) {
    const key = `${node.grade}:${node.familyId}`;
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push(node);
  }

  const recommended = await recommendNodeTask(learnerId, gradeNumber, {
    getLevels: async () => levels
  });
  const recommendedNodeId = recommended && recommended.nodeId ? recommended.nodeId : null;

  const lessons = [];
  for (const nodes of grouped.values()) {
    // Inside a family, keep level order from ladder(familyId).
    const familyId = nodes[0].familyId;
    const ladderIndex = new Map(ladder(familyId).map((node, index) => [node.id, index]));
    const familyNodes = nodes.sort((a, b) => (ladderIndex.get(a.id) ?? 0) - (ladderIndex.get(b.id) ?? 0));
    for (const node of familyNodes) {
      lessons.push(toChoice(node, levels, recommendedNodeId));
    }
  }

  return {
    ownGrade: ownGrade || null,
    grades: NODE_CATALOG_GRADES.slice(),
    lessons,
    recommendedNodeId
  };
};

export const recordNodeSelection = async ({
  learnerId,
  nodeId,
  destinationNodeId,
  decision,
  selectedGrade
}) => {
  const allowedDecisions = new Set(['open', 'start_anyway', 'do_first']);
  if (!learnerId || !nodeId || !allowedDecisions.has(decision)) {
    throw new TypeError('Invalid lesson selection');
  }

  if (!playableNodeIds.has(nodeId)) {
    throw Object.assign(new Error('Lesson not found'), { code: 'LESSON_NOT_FOUND' });
  }
  const destination = destinationNodeId || nodeId;
  if (!playableNodeIds.has(destination)) {
    throw Object.assign(new Error('Destination lesson not found'), { code: 'LESSON_NOT_FOUND' });
  }
  if (decision === 'do_first' && !destinationNodeId) {
    throw new TypeError('A prerequisite lesson is required for do_first');
  }

  const { error } = await getDbClient().from('learner_lesson_selections').insert({
    learner_id: learnerId,
    node_id: nodeId,
    destination_node_id: destination,
    decision,
    selected_grade: selectedGrade ? String(selectedGrade).slice(0, 8) : null
  });
  if (error) throw error;
  return { recorded: true };
};

/**
 * Grade 7-9 family certificate: never reads the old catalog. It only works when
 * every playable node of the family (in this grade) is at level 5 (Mastered).
 */
export const getNodeFamilyCertificate = async (learnerId, grade, familyId, options = {}) => {
  const getLevels = options.getLevels || defaultGetNodeLevels;
  const levels = await getLevels(learnerId);
  const gradeNumber = parseGradeNumber(grade);

  const playable = getPlayableNodes().filter(
    (node) => node.grade === gradeNumber && node.familyId === familyId
  );
  if (!playable.length) {
    throw Object.assign(new Error('Family not found'), { code: 'FAMILY_NOT_FOUND' });
  }
  if (!playable.every((node) => isMastered(levels[node.id]))) {
    throw Object.assign(new Error('Family is not mastered yet'), { code: 'FAMILY_NOT_MASTERED' });
  }

  const family = getFamily(familyId);
  return {
    familyName: family ? family.name : familyId,
    grade: String(gradeNumber),
    learnerName: null,
    issuedAt: new Date().toISOString()
  };
};
