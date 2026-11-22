// Parent before/after view: splits a flagged step's answers into phases the system records itself (no button).
// A = before the flag, B = flagged and the parent has not opened it, C = after the parent opened it.
// Only independent answers count (hinted, assisted, retry and guided answers are not). Pure functions, no database.

export const MIN_ANSWERS = 3;
export const RETEST_AFTER_MS = 2 * 24 * 3600 * 1000;

const finite = (v) => typeof v === 'number' && Number.isFinite(v);

/** 'A', 'B' or 'C' for an answer made at time `at` (ms). openedAt may be missing: the flag is still unopened. */
export const phaseOf = (at, flaggedAt, openedAt) => {
  if (at < flaggedAt) return 'A';
  if (finite(openedAt) && at >= openedAt) return 'C';
  return 'B';
};

const tally = (rows) => {
  const answers = rows.length;
  const correct = rows.filter((r) => r.correct === true).length;
  return { answers, correct, percentRight: answers >= MIN_ANSWERS ? Math.round((correct / answers) * 100) : null, enough: answers >= MIN_ANSWERS };
};

/**
 * One entry for a flagged step. attempts: [{ at (ms), correct, independent }]. Non-independent answers are ignored.
 * Phase C also reports `retests`: independent answers at least RETEST_AFTER_MS after the parent opened the flag.
 */
export const beforeAfterForStep = ({ stepId, label, state, attempts }) => {
  const flaggedAt = state?.flaggedAt;
  const openedAt = finite(state?.flagOpenedAt) ? state.flagOpenedAt : null;
  if (!finite(flaggedAt)) return null;
  const groups = { A: [], B: [], C: [] };
  for (const a of attempts || []) {
    if (a.independent !== true || !finite(a.at)) continue;
    groups[phaseOf(a.at, flaggedAt, openedAt)].push(a);
  }
  const retests = openedAt === null ? [] : groups.C.filter((a) => a.at >= openedAt + RETEST_AFTER_MS);
  return {
    stepId, label, flaggedAt, openedAt,
    phases: { A: tally(groups.A), B: tally(groups.B), C: { ...tally(groups.C), retests: tally(retests) } }
  };
};
