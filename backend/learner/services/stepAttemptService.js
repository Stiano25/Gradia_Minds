// Saves each Learn path answer as a skill attempt and updates mastery (BKT), key `step:<stepId>` (`step:<stepId>:why` for why questions).
// Shadow mode: this only records evidence. Nothing here changes learner_step_state or any path decision.

import { computeStepState } from '../../engine/rules/bktState.js';

const PHASES = { youDo: 'main', review: 'main', why: 'main', weDo: 'guided', correction: 'retry' };
const NAIROBI_OFFSET_MS = 3 * 3600 * 1000;

/** Calendar day in Nairobi (UTC+3, no daylight saving) as YYYY-MM-DD. */
export const nairobiDay = (now) => new Date(Number(now) + NAIROBI_OFFSET_MS).toISOString().slice(0, 10);

/** The real store: SkillAttempt and SkillMastery, imported when first used. */
export const supabaseAttemptStore = {
  async create(row) {
    const { SkillAttempt } = await import('../../models/SkillAttempt.js');
    return SkillAttempt.create(row);
  },
  async applyMastery({ userId, learningOutcomeKey, skillFocus, gradeLevel, correct, modalityShown }) {
    const { SkillAttempt, SkillMastery } = await import('../../models/SkillAttempt.js');
    const consecutiveFails = correct ? 0 : await SkillAttempt.countRecentFails(userId, learningOutcomeKey, gradeLevel);
    return SkillMastery.upsertFromAttempt({ userId, learningOutcomeKey, skillFocus, gradeLevel, correct, consecutiveFails, modalityShown });
  },
  /** BKT read-back for one key: { pKnow, attempts (oldest first) }. pKnow is null when the mastery row or BKT columns are missing. */
  async loadEvidence({ userId, learningOutcomeKey }) {
    const { SkillAttempt, SkillMastery } = await import('../../models/SkillAttempt.js');
    const mastery = await SkillMastery.findByUserAndOutcome(userId, learningOutcomeKey);
    const attempts = await SkillAttempt.listByUserOutcomeAll(userId, learningOutcomeKey, { limit: 200 });
    return { pKnow: mastery?.bktPKnow ?? null, attempts };
  }
};

/** BKT state of one step, or { available:false } when it cannot be read (no store method, migration missing, any failure). Never throws. */
export const loadStepBktState = async (attemptStore, { learnerId, stepId }) => {
  if (typeof attemptStore?.loadEvidence !== 'function') return { available: false, state: null };
  try {
    return computeStepState(await attemptStore.loadEvidence({ userId: learnerId, learningOutcomeKey: `step:${stepId}` }));
  } catch (error) {
    console.warn('[step-attempts] BKT state not read:', error?.message || error);
    return { available: false, state: null };
  }
};

/**
 * One attempt per item, then a mastery update. Demo items (and unknown modes) are not saved.
 * Never throws: a failure (for example the migration not run yet) is logged and the round carries on.
 * Returns the number of attempts saved.
 */
export const recordStepItems = async (attemptStore, { learnerId, step, grade, items, now }) => {
  if (!attemptStore || !Array.isArray(items)) return 0;
  // Save all attempts at once (they were saved one by one: ~6 database calls per answer, 8-10 s a round),
  // then update mastery once per key. BKT replays the whole history, so one update after all rows are in
  // gives the same p(Know); the status comes from the last evidence answer of that key.
  const jobs = [];
  const lastEvidence = new Map();
  for (const [index, item] of items.entries()) {
    const phase = PHASES[item?.mode];
    if (!phase) continue;
    const learningOutcomeKey = item.mode === 'why' ? `step:${step.id}:why` : `step:${step.id}`;
    const skillFocus = step.summary || step.title || learningOutcomeKey;
    const correct = item.correct === true;
    // A grown-up helped: saved, but never evidence (not independent, mastery untouched).
    const assisted = item.assisted === true;
    // Why rule: a wrong why answer is not saved; a right one counts as two main attempts.
    if (item.mode === 'why' && !correct) continue;
    const copies = item.mode === 'why' ? 2 : 1;
    for (let copy = 0; copy < copies; copy += 1) {
      jobs.push({
        // A correction is evidence of what the child saw, never of what they know: saved as a retry, but mastery (BKT, status) is not touched. Same for assisted answers.
        evidence: phase !== 'retry' && !assisted,
        key: learningOutcomeKey,
        skillFocus,
        correct,
        row: {
          userId: learnerId,
          lessonId: null,
          questionId: `${learningOutcomeKey}:${now}:${index}${copy ? `:${copy}` : ''}`,
          learningOutcomeKey,
          skillFocus,
          gradeLevel: String(grade),
          correct,
          modalityShown: 'mixed',
          responseTimeMs: Number.isFinite(item.ms) ? item.ms : null,
          phase,
          interactionType: item.interactionType || null,
          optionCount: Number.isInteger(item.options) ? item.options : null,
          independent: phase === 'main' && !item.hinted && !assisted,
          ...(assisted ? { assisted: true } : {}),
          hintUsed: !!item.hinted,
          evidenceDay: nairobiDay(now)
        }
      });
    }
  }
  // Parallel inserts: give each row its own created_at (one ms apart) so replay order stays the answer order.
  const results = await Promise.all(jobs.map(async (job, i) => {
    try {
      await attemptStore.create({ ...job.row, createdAt: new Date(Number(now) + i).toISOString() });
      return true;
    } catch (error) {
      console.warn('[step-attempts] item not saved:', error?.message || error);
      return false;
    }
  }));
  let saved = 0;
  jobs.forEach((job, i) => {
    if (!results[i]) return;
    saved += 1;
    if (job.evidence) lastEvidence.set(job.key, job);
  });
  await Promise.all([...lastEvidence.values()].map(async (job) => {
    try {
      await attemptStore.applyMastery({ userId: learnerId, learningOutcomeKey: job.key, skillFocus: job.skillFocus, gradeLevel: String(grade), correct: job.correct, modalityShown: 'mixed' });
    } catch (error) {
      console.warn('[step-attempts] mastery not updated:', error?.message || error);
    }
  }));
  return saved;
};
