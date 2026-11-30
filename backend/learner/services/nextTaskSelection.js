import { progressMeetsUnlock } from '../../utils/lessonUnlock.js';

/** Continue any unfinished lesson before choosing the first unlocked lesson in curriculum order. */
export const selectNextLessonCandidate = (candidates = []) => {
  const started = candidates.find(
    ({ progress }) => Number(progress?.progress) > 0 && !progressMeetsUnlock(progress)
  );
  if (started) return { ...started, reason: 'continue' };

  const next = candidates.find(
    ({ isUnlocked, progress }) => isUnlocked && !progressMeetsUnlock(progress)
  );
  return next ? { ...next, reason: 'next' } : null;
};
