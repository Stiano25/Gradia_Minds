// Shared gap-target logic, used by both the recommender and the parent report so
// they always agree on which earlier lesson a stuck learner is sent to. Pure: no
// database, no clock.

import { stepDownPath } from '../../concept-brain/index.js';

// A candidate qualifies as a gap target when it is a different node, it has a
// playable lesson (isPlayable), and it is not yet Learned (no summary, or level 0).
// A node already Learned — even one in Needs refresh — does not qualify here;
// the refresh rule handles those.
const qualifies = (id, stuckNodeId, summaries, isPlayable) => {
  if (id == null || id === stuckNodeId) return false;
  if (typeof isPlayable === 'function' && !isPlayable(id)) return false;
  const summary = summaries[id];
  if (summary && typeof summary.level === 'number' && summary.level >= 1) return false;
  return true;
};

/**
 * The earlier node to send a stuck learner to, or null when nothing fits.
 *   1. Walk the stuck node's recentMistakes (already most common first) and use
 *      the first mistake whose mistake-map entry points to a qualifying node.
 *   2. Otherwise walk stepDownPath(stuckNodeId) (hard prerequisites, nearest
 *      first) and take the first qualifying node.
 * Plain-versus-word ("words to equation") is NOT used yet: is_word_question is
 * empty today, so there is no words-to-equation step-down to apply. Do not guess.
 */
export function findGapTarget(stuckNodeId, { summaries = {}, isPlayable, mistakePrereqs = {} }) {
  const summary = summaries[stuckNodeId];
  if (summary) {
    for (const mistake of summary.recentMistakes || []) {
      const prereqId = mistake && mistake.mistakeId != null ? mistakePrereqs[mistake.mistakeId] : null;
      if (prereqId != null && qualifies(prereqId, stuckNodeId, summaries, isPlayable)) return prereqId;
    }
  }
  for (const prereqId of stepDownPath(stuckNodeId)) {
    if (qualifies(prereqId, stuckNodeId, summaries, isPlayable)) return prereqId;
  }
  return null;
}
