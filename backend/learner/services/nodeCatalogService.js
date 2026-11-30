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
import { getPlayableNodes, sortBySchoolOrder, recommendNodeTask } from './nodeRecommenderService.js';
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
    .filter((id) => getNode(id) && !isLearned(levels[id]))
    .map((id) => ({ nodeId: id, title: getNode(id).name }));

const toChoice = (node, levels, recommendedNodeId) => ({
  nodeId: node.id,
  title: node.name,
  grade: String(node.grade),
  familyId: node.familyId,
  familyName: (getFamily(node.familyId) || {}).name || node.familyId,
  isRecommended: node.id === recommendedNodeId,
  inProgress: isStartedNotLearned(levels[node.id]),
  mastered: isMastered(levels[node.id]),
  prerequisites: unlearnedHardPrerequisites(node.id, levels)
});

export const listNodeCatalog = async (learnerId, ownGrade, options = {}) => {
  const getLevels = options.getLevels || defaultGetNodeLevels;
  const levels = await getLevels(learnerId);
  const gradeNumber = parseGradeNumber(ownGrade);

  // Only playable nodes (kind node/refresher, onMainPath, has a lesson) in this grade.
  const playable = getPlayableNodes().filter((node) => node.grade === gradeNumber);

  // Group by family.
  const byFamily = new Map();
  for (const node of playable) {
    if (!byFamily.has(node.familyId)) byFamily.set(node.familyId, []);
    byFamily.get(node.familyId).push(node);
  }

  // Order families by the same placeholder school order the recommender uses:
  // the order of each family's first node in nodes.json.
  const familyIds = [...byFamily.keys()];
  const representatives = familyIds.map((id) => byFamily.get(id)[0]);
  const orderedFamilyIds = sortBySchoolOrder(representatives).map((node) => node.familyId);

  const recommended = await recommendNodeTask(learnerId, gradeNumber, {
    getLevels: async () => levels
  });
  const recommendedNodeId = recommended && recommended.nodeId ? recommended.nodeId : null;

  const lessons = [];
  for (const familyId of orderedFamilyIds) {
    // Inside a family, keep level order from ladder(familyId).
    const ladderIndex = new Map(ladder(familyId).map((node, index) => [node.id, index]));
    const nodes = byFamily
      .get(familyId)
      .sort((a, b) => (ladderIndex.get(a.id) ?? 0) - (ladderIndex.get(b.id) ?? 0));
    for (const node of nodes) {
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

  const selectedNode = getNode(nodeId);
  if (!selectedNode) {
    throw Object.assign(new Error('Lesson not found'), { code: 'LESSON_NOT_FOUND' });
  }
  const destination = destinationNodeId || nodeId;
  if (!getNode(destination)) {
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
