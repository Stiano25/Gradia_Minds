// Config for the parent weekly report.

/**
 * Weekly practice target in days (Stiano's proposal, not yet final).
 * Read from PARENT_WEEKLY_TARGET_DAYS with a default of 4.
 */
export const parseParentWeeklyTargetDays = (raw) => {
  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 4;
};

export const PARENT_WEEKLY_TARGET_DAYS = parseParentWeeklyTargetDays(
  process.env.PARENT_WEEKLY_TARGET_DAYS
);

/** Maths rounds a week that finish one grade on time (about 300 rounds over 36 school weeks; handover/parent-experience/practice-pace-calc-2026-12-20.md). */
export const PARENT_WEEKLY_TARGET_ROUNDS = 8;
