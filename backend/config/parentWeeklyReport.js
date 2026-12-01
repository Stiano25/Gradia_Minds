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
