// Pure logic: builds the Grade 7-9 learner progress report from per-node
// summaries (getNodeSummaries, server only). No database and no clock — `now`
// is passed in. Nothing here leaks an estimate, a level number, a score or a
// check-schedule date; only the fields the dashboard already renders are
// returned.

import { getNode } from '../../concept-brain/index.js';
import { levelNames } from '../../config/mastery.js';

const toMs = (value) => (value instanceof Date ? value.getTime() : new Date(value).getTime());

// "Learned" is the first named level; a node at any named level counts as done.
const learnedMinLevel = Math.min(...Object.keys(levelNames).map(Number));

const isLearned = (summary) =>
  !!summary && typeof summary.level === 'number' && summary.level >= learnedMinLevel;

const isStartedNotLearned = (summary) =>
  !!summary && typeof summary.level === 'number' && summary.level < learnedMinLevel;

/**
 * Build the same response shape the learner dashboard's ProgressReport type
 * expects, from node summaries. With no summaries (empty rows), this returns the
 * empty shape and never throws.
 */
export function buildNodeProgressReport(
  summaries = {},
  { learner = null, now = new Date(), getNodeById = getNode } = {}
) {
  const entries = Object.entries(summaries || {})
    .map(([nodeId, summary]) => {
      const node = getNodeById(nodeId);
      return node ? { nodeId, node, summary } : null;
    })
    .filter(Boolean);

  const learned = entries.filter((entry) => isLearned(entry.summary));
  const inProgress = entries.filter((entry) => isStartedNotLearned(entry.summary));

  const skillsNeedingPractice = entries
    .filter((entry) => entry.summary.stuck === true || entry.summary.needsRefresh === true)
    .map((entry) => ({
      skillFocus: entry.node.name,
      learningOutcomeKey: entry.nodeId,
      status: entry.summary.stuck === true ? 'stuck' : 'needs_refresh'
    }));

  const recentLessons = [...entries]
    .sort((a, b) => toMs(b.summary.lastSeenAt || 0) - toMs(a.summary.lastSeenAt || 0))
    .map((entry) => {
      const completed = isLearned(entry.summary);
      return {
        lessonId: entry.nodeId,
        title: entry.node.name,
        progress: completed ? 100 : 0,
        completed,
        scorePercentage: null,
        lastAccessed: entry.summary.lastSeenAt || null
      };
    });

  return {
    learner: {
      name: learner?.name ?? null,
      grade: learner?.grade ?? null,
      email: learner?.email ?? null
    },
    generatedAt: now instanceof Date ? now.toISOString() : new Date(now).toISOString(),
    summary: {
      lessonsTracked: learned.length + inProgress.length,
      completed: learned.length,
      inProgress: inProgress.length,
      averageScore: null
    },
    masteryCounts: {},
    skillsNeedingPractice,
    recentLessons
  };
}
