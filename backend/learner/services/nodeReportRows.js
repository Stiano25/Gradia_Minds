// Grade 7-9 answers (learner_node_answers) turned into the row shapes the older
// parent progress and admin learner reports are built from. Pure: no database,
// no clock; `now` is passed in.

import { computeNodeSummaries, firstTryScores, effectiveAnswerTime } from './masteryLogic.js';
import { getNode, getFamily } from '../../concept-brain/index.js';
import { masteryConfig } from '../../config/mastery.js';

const statusOf = (summary) => {
  if (summary.stuck || summary.needsRefresh) return 'struggling';
  if (summary.level >= 5) return 'mastered';
  return summary.level >= 1 ? 'developing' : 'learning';
};

export function buildNodeReportRows(rows, { now = new Date(), config = masteryConfig } = {}) {
  const summaries = computeNodeSummaries(rows || [], { now, config });
  const scores = firstTryScores(rows || []);
  const latest = new Map();
  for (const row of rows || []) {
    const t = effectiveAnswerTime(row);
    if (t > (latest.get(row.node_id) || 0)) latest.set(row.node_id, t);
  }

  const progressRows = [];
  const masteryRows = [];
  const attempts = [];
  const titleById = new Map();
  for (const [nodeId, summary] of Object.entries(summaries)) {
    const node = getNode(nodeId);
    if (!node) continue;
    const score = scores.get(nodeId) || { correct: 0, total: 0 };
    const percentage = score.total ? Math.round((score.correct / score.total) * 100) : null;
    const completed = summary.level >= 1;
    const updatedAt = new Date(latest.get(nodeId) || 0).toISOString();
    const family = getFamily(node.familyId);

    titleById.set(nodeId, node.name);
    progressRows.push({
      lesson_id: nodeId,
      familyId: node.familyId,
      familyName: family ? family.name : node.familyId,
      progress: completed ? 100 : 0,
      completed,
      updated_at: updatedAt,
      session_review: percentage == null ? null : { score: { percentage, ...score } }
    });
    masteryRows.push({
      learningOutcomeKey: nodeId,
      skillFocus: node.name,
      status: statusOf(summary),
      updatedAt
    });
    for (let i = 0; i < score.total; i += 1) {
      attempts.push({ lessonId: nodeId, lesson_id: nodeId, learningOutcomeKey: nodeId, correct: i < score.correct });
    }
  }
  progressRows.sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  return { progressRows, masteryRows, attempts, titleById };
}
