/**
 * A learner's level on each concept-brain node.
 *
 * This is the ONE place the Grade 7-9 recommender (and, later, the Learn area
 * and parent report) read a learner's progress. Levels are worked out from the
 * saved learner_node_answers on each read (no stored summary).
 *
 * Return shape, keyed by node id:
 *   { [nodeId]: { level, needsRefresh, stuck } }
 * where `level` is 0 (started, not yet Learned) or 1..5 (Learned..Mastered),
 * `needsRefresh` marks a node that failed two checks in a row, and `stuck`
 * marks a node the learner is stuck on (for "fix a gap").
 *
 * The second argument `{ now, loadAnswers }` exists for tests. On any database
 * error (including the answers table not existing yet) this logs one line and
 * returns {}, so the dashboard and Learn area work exactly as today.
 */
export const getNodeLevels = async (learnerId, { now, loadAnswers } = {}) => {
  try {
    const { getNodeSummaries } = await import('./masteryService.js');
    const { toNodeLevels } = await import('./masteryLogic.js');
    const summaries = await getNodeSummaries(learnerId, { now, loadAnswers });
    return toNodeLevels(summaries);
  } catch (error) {
    console.error(
      `getNodeLevels: no mastery data for learner ${learnerId}: ${error && error.message ? error.message : error}`
    );
    return {};
  }
};
