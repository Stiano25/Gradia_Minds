/**
 * A learner's level on each concept-brain node.
 *
 * This is the ONE place the Grade 7-9 recommender (and, later, the Learn area
 * and parent report) read a learner's progress. Today the lesson player only
 * saves to the browser, so there is no server data yet and this returns an
 * empty object for every learner. When Stiano's answer records and per-node
 * summary land, only this function changes.
 *
 * Return shape, keyed by node id:
 *   { [nodeId]: { level: number } }
 * where `level` is 0 (started, not yet Learned) or 1..5 (Learned..Mastered).
 */
export const getNodeLevels = async (learnerId) => {
  return {};
};
