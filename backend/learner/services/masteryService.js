// Server-only mastery read. This holds the per-node estimate and next-check
// time, which must NEVER be sent in any response to the learner or parent app
// (a learner can read network traffic, and the check schedule is secret). Only
// the next task's server code may read these.

import { computeNodeSummaries } from './masteryLogic.js';
import { masteryConfig } from '../../config/mastery.js';

const TABLE = 'learner_node_answers';
const PAGE_SIZE = 1000;
// `slip` ('sign', 'rounding' or 'places') rides along on a 'close' answer so the
// parent report can count the slips; the mastery logic itself ignores it.
const COLUMNS =
  'id,session_id,node_id,question_id,phase,slot,band,is_word_question,result,slip,mistake_id,failing_step_id,round_number,answered_at,received_at';

/**
 * Read every answer for one learner, paged because Supabase returns at most
 * 1000 rows per request. Ordered by answered_at (the logic re-sorts anyway).
 * `client` is an optional injected Supabase client for tests.
 */
export const loadLearnerAnswers = async (learnerId, client) => {
  const db = client || (await import('../../config/supabase.js')).getDbClient();
  const rows = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await db
      .from(TABLE)
      .select(COLUMNS)
      .eq('learner_id', learnerId)
      .order('answered_at', { ascending: true })
      .order('id', { ascending: true })
      .range(from, from + PAGE_SIZE - 1);
    if (error) throw error;
    rows.push(...(data || []));
    if (!data || data.length < PAGE_SIZE) break;
  }
  return rows;
};

/**
 * Compute the per-node summaries for a learner, fresh from the saved answers.
 * Server only (see the note at the top of this file).
 */
export const getNodeSummaries = async (
  learnerId,
  { now = new Date(), loadAnswers = loadLearnerAnswers } = {}
) => {
  const rows = await loadAnswers(learnerId);
  return computeNodeSummaries(rows, { now, config: masteryConfig });
};
