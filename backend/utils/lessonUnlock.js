/**
 * Two different "finished" rules. Do not mix them.
 *
 * 1. DONE — unlock + learner node/status (`isCompleted` on learner APIs):
 *    `completed === true`. A lesson is completed when the child knows its skills
 *    (see `skillsKnown`), not when a quiz score reaches a percentage.
 * 2. Strict FULLY COMPLETED — future unit-complete celebration only:
 *    every approved lesson in the unit has `completed === true`.
 */

/**
 * p(Know) at which a skill counts as known well enough to move on ("Almost there"
 * or better). A setting: the unit badge still needs full mastery (0.95, 4 answers).
 */
export const MOVE_ON_P_KNOW = 0.9;

/**
 * Every skill the lesson teaches is known. Skills with no mastery row, or no BKT
 * estimate yet, are not known. A lesson with no skills never counts.
 */
export const skillsKnown = (outcomeKeys = [], masteryRows = [], threshold = MOVE_ON_P_KNOW) => {
  if (!Array.isArray(outcomeKeys) || outcomeKeys.length === 0) return false;
  const byKey = new Map((masteryRows || []).map((m) => [m.learningOutcomeKey, m]));
  return outcomeKeys.every((key) => {
    const row = byKey.get(key);
    if (!row) return false;
    return row.status === 'mastered' || Number(row.bktPKnow) >= threshold;
  });
};

/**
 * Progress map for unlock decisions only: a lesson the child never played still counts
 * as done when they already know every skill it teaches (the "next task" suggestion
 * skips such lessons, so the unit gate must agree or the suggested lesson looks locked).
 * Display and badges keep using the real progress rows.
 */
export const overlayKnownLessons = (lessonsBySub, progressByLessonId, masteryRows = []) => {
  const map = new Map(progressByLessonId || []);
  for (const lessons of lessonsBySub.values()) {
    for (const lesson of lessons) {
      if (progressMeetsUnlock(map.get(lesson.id))) continue;
      const keys = [
        ...new Set((lesson.quiz?.questions || []).map((q) => q.learningOutcomeKey).filter(Boolean))
      ];
      if (skillsKnown(keys, masteryRows)) map.set(lesson.id, { completed: true, progress: 100 });
    }
  }
  return map;
};

/** This lesson is done for unlocking the next one and for node display. */
export const progressMeetsUnlock = (progress) => !!progress && progress.completed === true;

/** Alias of progressMeetsUnlock — use at display/status call sites so the intent is obvious. */
export const lessonIsDone = progressMeetsUnlock;

/**
 * Strict: the lesson_progress.completed column is true.
 * Not used for unlock or node display.
 */
export const lessonIsFullyCompleted = (progress) =>
  !!progress && progress.completed === true;

/**
 * Strict unit-complete celebration: every approved lesson in the unit is fully
 * completed. Empty units are not complete. Do not use this to unlock the next
 * unit — that still uses lastLessonSatisfied / progressMeetsUnlock.
 */
export const unitIsFullyCompleted = (lessons = [], progressByLessonId) => {
  if (!Array.isArray(lessons) || lessons.length === 0) return false;
  return lessons.every((lesson) => {
    const lookup =
      progressByLessonId instanceof Map
        ? progressByLessonId.get(lesson.id)
        : progressByLessonId?.[lesson.id];
    return lessonIsFullyCompleted(lookup);
  });
};

/**
 * Unit badge: every approved lesson in the unit is done AND every skill those lessons
 * teach is mastered (p(Know) 0.95 with at least 4 answers). Moving on needs less than
 * this; the badge is for really knowing the whole unit.
 */
export const unitBadgeEarned = (lessons = [], progressByLessonId, masteryRows = []) => {
  if (!unitIsFullyCompleted(lessons, progressByLessonId)) return false;
  const keys = new Set(
    lessons.flatMap((l) => (l.quiz?.questions || []).map((q) => q.learningOutcomeKey)).filter(Boolean)
  );
  if (keys.size === 0) return false;
  const byKey = new Map((masteryRows || []).map((m) => [m.learningOutcomeKey, m]));
  return [...keys].every((k) => byKey.get(k)?.status === 'mastered');
};

/** Last approved lesson in order must meet the unlock threshold. Empty banks are not satisfied. */
export const lastLessonSatisfied = (lessons = [], progressByLessonId) => {
  if (!Array.isArray(lessons) || lessons.length === 0) return false;
  const ordered = [...lessons].sort(
    (a, b) => (Number(a.lessonOrder ?? a.lesson_order) || 0) - (Number(b.lessonOrder ?? b.lesson_order) || 0)
  );
  const last = ordered[ordered.length - 1];
  const lookup =
    progressByLessonId instanceof Map
      ? progressByLessonId.get(last.id)
      : progressByLessonId?.[last.id];
  return progressMeetsUnlock(lookup);
};

/**
 * Unlock flags for a curriculum-ordered sequence of units/sub-strands.
 * Empty units (no approved lessons) do not block later ones.
 */
export const unlockFlagsForSequence = (items, lessonsByItemId, progressByLessonId) => {
  let blocked = false;
  return (items || []).map((item, index) => {
    const lessons = lessonsByItemId.get(item.id) || [];
    const isUnlocked = index === 0 || !blocked;
    if (lessons.length > 0 && !lastLessonSatisfied(lessons, progressByLessonId)) {
      blocked = true;
    }
    return isUnlocked;
  });
};
