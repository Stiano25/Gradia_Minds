/**
 * Grade 7-9 next-task recommender, built on concept-brain nodes.
 *
 * Picks one node for a learner using these rules, in order, and returns the
 * first that fits:
 *   1. Continue  — a node the learner started but has not Learned.
 *   2. Fix a gap — placeholder (returns nothing until Stiano's level data exists).
 *   3. Refresh   — placeholder (returns nothing for now).
 *   4. Next new  — the first node of the learner's grade that is not Learned,
 *                  in school order, skipping nodes without a playable lesson.
 *
 * All progress is read through getNodeLevels() so that, when server-side level
 * data lands, only that function changes.
 */
import { allNodes, getNode, getFamily } from '../../concept-brain/index.js';
import { parseGradeNumber } from '../../utils/complexityBands.js';
import { getNodeLevels as defaultGetNodeLevels } from './nodeLevelsService.js';
import playerIndex from '../../../frontend/public/player-data/index.json' with { type: 'json' };

// node id -> index in nodes.json. The placeholder "school order" sorts by this.
const nodeIndexById = new Map(allNodes().map((n, i) => [n.id, i]));

// The lessons the player can actually open (written by `npm run player:export`).
// Imported statically so it also works where only backend/** is bundled (Vercel).
export const playableNodeIds = new Set(
  (playerIndex || []).map((entry) => entry && entry.nodeId).filter(Boolean)
);

/**
 * Every node a learner may open: it has a playable lesson (see playableNodeIds),
 * is a normal node or refresher, and sits on the main path. The recommender and
 * the Learn area share this helper so the two lists never disagree.
 */
export const getPlayableNodes = () =>
  [...playableNodeIds]
    .map((id) => getNode(id))
    .filter((node) => node && (node.kind === 'node' || node.kind === 'refresher') && node.onMainPath);

/**
 * School order: grade first, then the node's KICD sub-strand order (schoolOrder,
 * nulls last), then the node's position in nodes.json as a final tie-breaker.
 * Works on objects that hold only `id` and `grade` by looking the node up by id.
 */
export const sortBySchoolOrder = (nodes = []) =>
  [...nodes].sort((a, b) => {
    const byGrade = (a?.grade ?? 0) - (b?.grade ?? 0);
    if (byGrade !== 0) return byGrade;
    const an = a?.id ? getNode(a.id) : null;
    const bn = b?.id ? getNode(b.id) : null;
    const ao = an?.schoolOrder ?? null;
    const bo = bn?.schoolOrder ?? null;
    if (ao !== null && bo !== null && ao !== bo) return ao - bo;
    if (ao !== null && bo === null) return -1; // nulls last
    if (ao === null && bo !== null) return 1;
    const ai = nodeIndexById.get(a?.id) ?? Number.MAX_SAFE_INTEGER;
    const bi = nodeIndexById.get(b?.id) ?? Number.MAX_SAFE_INTEGER;
    return ai - bi;
  });

// level 1..5 = Learned..Mastered; level 0 = started, not yet Learned.
const isLearned = (entry) => !!entry && typeof entry?.level === 'number' && entry.level >= 1;
const isStartedNotLearned = (entry) =>
  !!entry && typeof entry?.level === 'number' && entry.level < 1;

// Rule 2 — placeholder. Stiano's level data will point to the earlier node a
// learner's mistakes reveal. Returns nothing for now.
const findFixGap = async () => null;

// Rule 3 — placeholder. A node in "Needs refresh" once level data exists.
const findRefresh = async () => null;

const toResponse = (node, reason) => {
  const family = getFamily(node.familyId);
  return {
    nodeId: node.id,
    title: node.name,
    familyId: node.familyId,
    familyName: family ? family.name : null,
    grade: node.grade,
    reason,
    step: null,
    estimatedMinutes: null,
    href: `/learner/player/${node.id}`
  };
};

export const recommendNodeTask = async (learnerId, grade, options = {}) => {
  const getLevels = options.getLevels || defaultGetNodeLevels;
  const levels = await getLevels(learnerId);
  const targetGrade = parseGradeNumber(grade);

  // All nodes a learner may open, on the main path (any grade).
  const candidates = getPlayableNodes();

  const ordered = sortBySchoolOrder(candidates);

  // 1. Continue a started, not-yet-Learned node (any grade).
  const started = ordered.find((n) => isStartedNotLearned(levels[n.id]));
  if (started) return toResponse(started, 'continue');

  // 2. Fix a gap.
  const gap = await findFixGap(learnerId, ordered, levels);
  if (gap) return toResponse(gap, 'fix_gap');

  // 3. Refresh.
  const refresh = await findRefresh(learnerId, ordered, levels);
  if (refresh) return toResponse(refresh, 'refresh');

  // 4. Next new: the first not-Learned node of the learner's grade.
  const gradeNodes = ordered.filter((n) => n.grade === targetGrade);
  const nextNew = gradeNodes.find((n) => !isLearned(levels[n.id]));
  if (nextNew) return toResponse(nextNew, 'next_new');

  return { nodeId: null, reason: 'none' };
};
