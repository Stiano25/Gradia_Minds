const TIME_ZONE = 'Africa/Nairobi';
const DAY_MS = 24 * 60 * 60 * 1000;
const NAIROBI_OFFSET_MS = 3 * 60 * 60 * 1000;

const datePartsInNairobi = (value) => {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(value);
  return Object.fromEntries(parts.filter((part) => part.type !== 'literal').map((part) => [part.type, Number(part.value)]));
};

export const nairobiDateKey = (value) => {
  const { year, month, day } = datePartsInNairobi(value instanceof Date ? value : new Date(value));
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
};

export const nairobiWeekWindow = (now = new Date()) => {
  const current = now instanceof Date ? now : new Date(now);
  const { year, month, day } = datePartsInNairobi(current);
  const weekday = new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, weekday: 'short' }).format(current);
  const daysSinceMonday = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 }[weekday];
  const mondayAtUtc = Date.UTC(year, month - 1, day - daysSinceMonday);
  const weekStart = new Date(mondayAtUtc - NAIROBI_OFFSET_MS);
  const localMonday = new Date(mondayAtUtc);
  const localSunday = new Date(mondayAtUtc + 6 * DAY_MS);
  return {
    weekStart,
    weekStartDate: localMonday.toISOString().slice(0, 10),
    weekEndDate: localSunday.toISOString().slice(0, 10)
  };
};

export const parentFamilyStatus = ({ hasGap, hasOnTrackEvidence }) => {
  if (hasGap) return 'likely_gap';
  return hasOnTrackEvidence ? 'on_track' : 'not_enough_data';
};

/** True when the child's latest round on a step ended with a step back ("Let's look again") and no round has been done since. */
export const endedWithStepBack = (state) => {
  if (!state || state.status === 'finished') return false;
  const at = Number(state.stepBackAtRound) || 0;
  return at > 0 && (Array.isArray(state.rounds) ? state.rounds.length : 0) <= at;
};

export const summarizeAttemptAccuracy = (attempts = []) => {
  const evidence = attempts.filter((attempt) =>
    attempt?.twin_role !== 'twist' &&
    attempt?.phase !== 'retry' &&
    attempt?.phase !== 'guided'
  );
  return {
    correct: evidence.filter((attempt) => attempt.correct === true).length,
    total: evidence.length
  };
};

// Scores below this percentage are drawn black on the learner's chart; a topic with such a
// score is never called "on track".
export const LOW_SCORE_PERCENT = 60;

export const isLowScore = ({ correct, total } = {}) =>
  total > 0 && Math.round((correct / total) * 100) < LOW_SCORE_PERCENT;

export const compareActionPractice = (baseline, followUp) => {
  if (!followUp?.total) return 'waiting';
  if (!baseline?.total) return 'not_enough_data';
  const beforeRate = baseline.correct / baseline.total;
  const afterRate = followUp.correct / followUp.total;
  if (afterRate > beforeRate) return 'improved';
  if (afterRate < beforeRate) return 'not_improved';
  return 'same';
};
