/**
 * Grade 7-9 next-task recommender, built on concept-brain nodes.
 *
 * Picks one node for a learner using these rules, in order, and returns the
 * first that fits:
 *   1. Continue  — a started node (level 0) that is not stuck.
 *   2. Fix a gap — a stuck node (level 0 or Needs refresh) is sent to the
 *                  earlier node its mistakes/hard prerequisites point to.
 *   3. Refresh   — a Needs-refresh node (not stuck), most overdue first.
 *   4. Next new  — the first node of the learner's grade that is not Learned,
 *                  in school order, skipping nodes without a playable lesson.
 *
 * Levels are read from getNodeSummaries() (server only): it holds stuck,
 * needsRefresh, nextCheckAt and recentMistakes, which must NEVER be sent in the
 * response to the learner app (the check schedule is secret). Only the pick
 * leaves this file; the response never carries a level, estimate or date.
 */
import { allNodes, getNode, getFamily } from '../../concept-brain/index.js';
import { parseGradeNumber } from '../../utils/complexityBands.js';
import { getNodeSummaries as defaultGetNodeSummaries } from './masteryService.js';
import { findGapTarget } from './gapTarget.js';
import playerIndex from '../../../frontend/public/player-data/index.json' with { type: 'json' };
import mistakePrereqs from '../data/mistake-prereqs.json' with { type: 'json' };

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
const isStuck = (entry) => !!entry && entry.stuck === true;

const summaryDate = (value) => (value ? new Date(value).getTime() : Number.MAX_SAFE_INTEGER);

// Rule 2 — Fix a gap. Walk stuck nodes (level 0 or Needs refresh) in school
// order. The first one with a qualifying target sends the learner to that
// target; otherwise fall back to the stuck node itself so the learner is never
// left with nothing (continue when level 0, refresh when in Needs refresh).
const findFixGap = (ordered, summaries, isPlayable) => {
  for (const node of ordered) {
    const summary = summaries[node.id];
    if (!summary || summary.stuck !== true) continue;
    const level0 = typeof summary.level === 'number' && summary.level < 1;
    const refresh = summary.needsRefresh === true;
    if (!level0 && !refresh) continue;
    const targetId = findGapTarget(node.id, { summaries, isPlayable, mistakePrereqs });
    if (targetId) {
      const target = getNode(targetId);
      if (target) return { ...toResponse(target, 'fix_gap'), stuckTitle: node.name };
      // A target id that is not a real node cannot be recommended; fall back.
    }
    return toResponse(node, level0 ? 'continue' : 'refresh');
  }
  return null;
};

// Rule 3 — Refresh. A Needs-refresh node that is not stuck. Most overdue first
// (earliest nextCheckAt; no date counts as last), then school order. Due reviews
// only ORDER these nodes; they never create a separate recommended lesson.
const findRefresh = (ordered, summaries) => {
  const orderPos = new Map(ordered.map((node, index) => [node.id, index]));
  const refreshable = ordered.filter((node) => {
    const summary = summaries[node.id];
    return summary && summary.needsRefresh === true && summary.stuck !== true;
  });
  if (!refreshable.length) return null;
  refreshable.sort((a, b) => {
    const at = summaryDate(summaries[a.id].nextCheckAt);
    const bt = summaryDate(summaries[b.id].nextCheckAt);
    if (at !== bt) return at - bt;
    return orderPos.get(a.id) - orderPos.get(b.id);
  });
  return toResponse(refreshable[0], 'refresh');
};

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

const pickNodeTask = async (learnerId, grade, options = {}) => {
  const targetGrade = parseGradeNumber(grade);

  // Server-only summaries: stuck, needsRefresh, nextCheckAt and recentMistakes
  // are read here only to choose the pick; they are never sent in the response.
  let summaries;
  if (options.getSummaries) {
    summaries = await options.getSummaries(learnerId);
  } else if (options.getLevels) {
    const levels = await options.getLevels(learnerId);
    summaries = {};
    for (const [id, entry] of Object.entries(levels || {})) {
      summaries[id] = {
        level: entry && typeof entry.level === 'number' ? entry.level : 0,
        needsRefresh: !!(entry && entry.needsRefresh),
        stuck: !!(entry && entry.stuck)
      };
    }
  } else {
    try {
      summaries = await defaultGetNodeSummaries(learnerId);
    } catch (error) {
      console.error(
        `recommendNodeTask: no mastery data for learner ${learnerId}: ${error && error.message ? error.message : error}`
      );
      summaries = {};
    }
  }

  // All nodes a learner may open, on the main path (any grade).
  const candidates = getPlayableNodes();
  const ordered = sortBySchoolOrder(candidates);
  const isPlayable = (id) => playableNodeIds.has(id);

  // 1. Continue a started, not-stuck, not-yet-Learned node (any grade).
  const started = ordered.find((n) => isStartedNotLearned(summaries[n.id]) && !isStuck(summaries[n.id]));
  if (started) return toResponse(started, 'continue');

  // 2. Fix a gap.
  const gap = findFixGap(ordered, summaries, isPlayable);
  if (gap) return gap;

  // 3. Refresh.
  const refresh = findRefresh(ordered, summaries);
  if (refresh) return refresh;

  // 4. Next new: the first not-Learned node of the learner's grade.
  const gradeNodes = ordered.filter((n) => n.grade === targetGrade);
  const nextNew = gradeNodes.find((n) => !isLearned(summaries[n.id]));
  if (nextNew) return toResponse(nextNew, 'next_new');

  return { nodeId: null, reason: 'none' };
};

// Where a learner stopped a node, read from their saved answers so a second phone can resume too.
// Only the three lesson steps the player shows: 1 Show me, 2 Try it, 3 On my own.
const STEP_OF_ANSWER_PHASE = { you_do_check: 2, we_do: 2, practise: 3, round: 3 };

const defaultGetLastPhase = async (learnerId, nodeId) => {
  const db = (await import('../../config/supabase.js')).getDbClient();
  const { data, error } = await db
    .from('learner_node_answers')
    .select('phase')
    .eq('learner_id', learnerId)
    .eq('node_id', nodeId)
    .order('answered_at', { ascending: false })
    .limit(1);
  if (error) throw error;
  return data && data[0] ? data[0].phase : null;
};

export const recommendNodeTask = async (learnerId, grade, options = {}) => {
  const pick = await pickNodeTask(learnerId, grade, options);
  // Only a "continue" pick has a stopping point. Callers that inject their own levels or
  // summaries (tests, the catalog) skip the lookup unless they also inject getLastPhase.
  if (!pick || !pick.nodeId || pick.reason !== 'continue') return pick;
  const injected = options.getSummaries || options.getLevels;
  const getLastPhase = options.getLastPhase || (injected ? null : defaultGetLastPhase);
  if (!getLastPhase) return pick;
  try {
    const step = STEP_OF_ANSWER_PHASE[await getLastPhase(learnerId, pick.nodeId)];
    return step ? { ...pick, step } : pick;
  } catch (error) {
    console.error(`recommendNodeTask: no stopping point for ${pick.nodeId}: ${error && error.message ? error.message : error}`);
    return pick;
  }
};
