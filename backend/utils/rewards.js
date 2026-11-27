/**
 * Stars and the weekly goal. Stars reward effort and self-improvement, not raw
 * score. Mastery is shown separately (unit filling up, badge).
 *
 *  1. Finished honestly: every question answered, no rushing.
 *  2. Did not give up: used a hint and carried on to the end.
 *  3. Beat their own last try, or got everything right first time.
 *
 * Weekly goal: lessons finished honestly. A repeat counts only when the lesson was
 * not already done (it was needed).
 */
export const WEEKLY_GOAL = 10;

/** An answer faster than this is a tap-through. A setting to tune from real response times. */
export const RUSH_MS = 1200;
/** More than this share of rushed answers means the lesson was not done honestly. */
export const MAX_RUSHED_SHARE = 0.3;

/** Week runs Monday to Sunday in Kenya time (UTC+3). */
const WEEK_TZ_OFFSET_MIN = 180;

export const weekStartIso = (now = new Date()) => {
  const local = new Date(now.getTime() + WEEK_TZ_OFFSET_MIN * 60_000);
  const day = (local.getUTCDay() + 6) % 7; // Monday = 0
  const mondayLocal = Date.UTC(
    local.getUTCFullYear(),
    local.getUTCMonth(),
    local.getUTCDate() - day
  );
  return new Date(mondayLocal - WEEK_TZ_OFFSET_MIN * 60_000).toISOString();
};

export const computeStars = ({
  answered = [],
  firstTryPct = 0,
  previousPct = null,
  alreadyDone = false
} = {}) => {
  const mains = answered.filter((a) => a?.phase === 'main');
  const rushed = mains.filter((a) => Number(a.responseTimeMs) < RUSH_MS).length;
  const finished = mains.length > 0 && rushed / mains.length <= MAX_RUSHED_SHARE;
  const keptTrying = finished && answered.some((a) => a?.hintUsed === true);
  const beatOwnBest =
    finished && (Number(firstTryPct) >= 100 || (previousPct != null && firstTryPct > previousPct));
  const flags = { finished, keptTrying, beatOwnBest };
  return {
    stars: [finished, keptTrying, beatOwnBest].filter(Boolean).length,
    flags,
    countsTowardGoal: finished && !alreadyDone
  };
};
