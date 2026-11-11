import { LessonReward } from '../../models/LessonReward.js';
import { computeStars, weekStartIso, WEEKLY_GOAL } from '../../utils/rewards.js';

const summarise = async (userId) => {
  const weekStart = weekStartIso();
  const { totalStars, weekLessons } = await LessonReward.summary(userId, weekStart);
  return { totalStars, weekLessons, weeklyGoal: WEEKLY_GOAL, weekStart };
};

/** Totals for the header and the weekly goal. Falls back to zeros if the table is not there yet. */
export const getRewardsSummary = async (userId) => {
  try {
    return await summarise(userId);
  } catch (err) {
    console.warn('Rewards summary unavailable (run migration_lesson_rewards.sql):', err.message || err);
    return { totalStars: 0, weekLessons: 0, weeklyGoal: WEEKLY_GOAL, weekStart: weekStartIso() };
  }
};

/**
 * Work out and save the stars for a finished lesson attempt. Never throws: a rewards
 * problem must not block the child from finishing a lesson.
 */
export const recordLessonRewards = async ({ userId, lessonId, review, existingProgress }) => {
  const firstTryPct = review?.score?.percentage ?? 0;
  const previousPct = existingProgress
    ? (existingProgress.session_review?.score?.percentage ?? existingProgress.progress ?? null)
    : null;
  const result = computeStars({
    answered: review?.answered || [],
    firstTryPct,
    previousPct,
    alreadyDone: existingProgress?.completed === true
  });
  let saved = true;
  try {
    await LessonReward.create({
      userId,
      lessonId,
      stars: result.stars,
      flags: result.flags,
      countsTowardGoal: result.countsTowardGoal
    });
  } catch (err) {
    saved = false;
    console.warn('Rewards not saved (run migration_lesson_rewards.sql):', err.message || err);
  }
  const totals = await getRewardsSummary(userId);
  // If the row could not be saved, still show this attempt on screen.
  if (!saved) {
    totals.totalStars += result.stars;
    if (result.countsTowardGoal) totals.weekLessons += 1;
  }
  return { stars: result.stars, flags: result.flags, countsTowardGoal: result.countsTowardGoal, ...totals };
};
