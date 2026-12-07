// Server-only: builds the weakest-first review list. Returns only
// [{ nodeId, band }]; the estimate and schedule never leave this file.

import { computeNodeSummaries } from './masteryLogic.js';
import { loadLearnerAnswers } from './masteryService.js';
import { masteryConfig } from '../../config/mastery.js';
import { rankReviewPicks } from './reviewPicksLogic.js';

export const getReviewPicks = async (learnerId, { now = new Date(), loadAnswers = loadLearnerAnswers } = {}) => {
  const rows = await loadAnswers(learnerId);
  const summaries = computeNodeSummaries(rows, { now, config: masteryConfig });
  return rankReviewPicks(summaries, rows, masteryConfig);
};
