// Step state from BKT evidence: Building, Almost, Mastered, Secure, Stuck. Pure: no clock, no database.
// Almost and Mastered are a continuum (a lower and a higher bar on the same estimate), not one hard line.
// Hints are half-weight evidence: only independent answers (main phase, no hint) count here. utils/bkt.js is not touched.

/** Every number that decides a state, in one place so it is easy to tune once there is real data. */
export const BKT_STATE_RULES = {
  ALMOST_P_KNOW: 0.8,
  ALMOST_ANSWERS: 3,
  MASTERED_P_KNOW: 0.95,
  MASTERED_ANSWERS: 4,
  SECURE_DAYS: 2,
  SECURE_FORMATS: 2,
  /** Stuck: this many independent answers (about twice the typical), on at least STUCK_DAYS evidence days, still low and flat. */
  STUCK_ANSWERS: 12,
  STUCK_DAYS: 2,
  STUCK_P_KNOW_BELOW: 0.5,
  STUCK_RECENT: 6,
  STUCK_RECENT_ACCURACY: 0.5,
  /** Accuracy gates: p(Know) alone drifts up with volume, so Almost and Mastered also need real accuracy (pattern, not number). */
  ALMOST_RECENT_ACCURACY: 0.7,
  ALMOST_OVERALL_ACCURACY: 0.65,
  MASTERED_RECENT_ACCURACY: 0.85,
  MASTERED_OVERALL_ACCURACY: 0.75,
  /** Struggling (provisional Stuck): same evidence as Stuck but only one evidence day so far. Clear signal for parent/teacher; no parking. */
  STRUGGLING_ANSWERS: 12
};

export const STEP_STATES = ['Building', 'Struggling', 'Almost', 'Mastered', 'Secure', 'Stuck'];

/** States in which a step counts as finished (Almost or better). */
export const FINISHED_STATES = ['Almost', 'Mastered', 'Secure'];
export const isFinishedState = (state) => FINISHED_STATES.includes(state);

const num = (v) => (v === null || v === undefined || v === '' ? NaN : Number(v));

/**
 * input: { pKnow, attempts } where attempts are this step's attempt rows, oldest first, each
 * { correct, independent, evidenceDay, interactionType }. pKnow is the BKT estimate (0-1).
 * Returns { available, state, pKnow, answers, days, formats, recentAccuracy }.
 * available is false (state null) when there is no BKT data (no estimate, or no attempt list): the caller must use its fallback rule.
 */
export const computeStepState = (input, rules = BKT_STATE_RULES) => {
  const pKnow = num(input?.pKnow);
  const attempts = input?.attempts;
  if (!Number.isFinite(pKnow) || !Array.isArray(attempts)) return { available: false, state: null };
  // Shadow columns missing (migration not run): independent is never set, so BKT cannot judge. Use the fallback.
  if (attempts.length && !attempts.some((a) => a && typeof a.independent === 'boolean')) return { available: false, state: null };
  const independent = attempts.filter((a) => a && a.independent === true);
  const answers = independent.length;
  const days = new Set(independent.map((a) => a.evidenceDay).filter(Boolean)).size;
  const formats = new Set(independent.map((a) => a.interactionType).filter(Boolean)).size;
  const recent = independent.slice(-rules.STUCK_RECENT);
  const recentAccuracy = recent.length ? recent.filter((a) => a.correct === true).length / recent.length : null;
  const overallAccuracy = answers ? independent.filter((a) => a.correct === true).length / answers : null;
  const facts = { available: true, pKnow, answers, days, formats, recentAccuracy, overallAccuracy };
  const accurate = (recentMin, overallMin) => recentAccuracy !== null && recentAccuracy >= recentMin && overallAccuracy >= overallMin;

  if (pKnow >= rules.MASTERED_P_KNOW && answers >= rules.MASTERED_ANSWERS
    && accurate(rules.MASTERED_RECENT_ACCURACY, rules.MASTERED_OVERALL_ACCURACY)) {
    return { ...facts, state: days >= rules.SECURE_DAYS && formats >= rules.SECURE_FORMATS ? 'Secure' : 'Mastered' };
  }
  if (pKnow >= rules.ALMOST_P_KNOW && answers >= rules.ALMOST_ANSWERS
    && accurate(rules.ALMOST_RECENT_ACCURACY, rules.ALMOST_OVERALL_ACCURACY)) return { ...facts, state: 'Almost' };
  if (answers >= rules.STUCK_ANSWERS && days >= rules.STUCK_DAYS && pKnow < rules.STUCK_P_KNOW_BELOW
    && recentAccuracy !== null && recentAccuracy <= rules.STUCK_RECENT_ACCURACY) {
    return { ...facts, state: 'Stuck' };
  }
  // Low and flat on one evidence day only: a clear provisional signal (Stuck itself needs two days).
  if (answers >= rules.STRUGGLING_ANSWERS && pKnow < rules.STUCK_P_KNOW_BELOW
    && recentAccuracy !== null && recentAccuracy <= rules.STUCK_RECENT_ACCURACY) {
    return { ...facts, state: 'Struggling' };
  }
  return { ...facts, state: 'Building' };
};
