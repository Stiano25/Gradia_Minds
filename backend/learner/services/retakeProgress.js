/**
 * lesson_progress after a finished adaptive attempt, when an earlier attempt
 * may exist (retake). Pure, so it can be tested without a database.
 *
 * - progress: best first-try score so far (a retake never lowers it, so it
 *   never re-locks the next lesson).
 * - completed: true once any attempt passed.
 * - review: the latest attempt, with earlier attempts' scores kept in
 *   `previousAttempts` (newest first, capped) for parents and admins.
 */
export const MAX_PREVIOUS_ATTEMPTS = 10;

const summary = (review) =>
  review
    ? {
        score: review.score || null,
        practiceScore: review.practiceScore || null,
        completedAt: review.completedAt || null
      }
    : null;

export const mergeRetakeProgress = ({ existing = null, pct = 0, passing = 60, review = null }) => {
  const prevProgress = Number(existing?.progress) || 0;
  const passedNow = pct >= passing;
  const completed = !!existing?.completed || passedNow;
  const now = new Date().toISOString();

  const prevReview = existing?.session_review || null;
  const previousAttempts = prevReview
    ? [summary(prevReview), ...(prevReview.previousAttempts || [])].slice(0, MAX_PREVIOUS_ATTEMPTS)
    : [];

  return {
    progress: Math.max(prevProgress, pct),
    completed,
    completedAt: existing?.completed ? existing.completed_at || now : passedNow ? now : null,
    review: review
      ? {
          ...review,
          attemptNumber: previousAttempts.length + 1,
          ...(previousAttempts.length ? { previousAttempts } : {})
        }
      : review
  };
};
