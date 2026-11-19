// Saves each Learn path answer as a skill attempt and updates mastery (BKT), key `step:<stepId>` (`step:<stepId>:why` for why questions).
// Shadow mode: this only records evidence. Nothing here changes learner_step_state or any path decision.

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
  }
};

/**
 * One attempt per item, then a mastery update. Demo items (and unknown modes) are not saved.
 * Never throws: a failure (for example the migration not run yet) is logged and the round carries on.
 * Returns the number of attempts saved.
 */
export const recordStepItems = async (attemptStore, { learnerId, step, grade, items, now }) => {
  let saved = 0;
  if (!attemptStore || !Array.isArray(items)) return saved;
  for (const [index, item] of items.entries()) {
    const phase = PHASES[item?.mode];
    if (!phase) continue;
    const learningOutcomeKey = item.mode === 'why' ? `step:${step.id}:why` : `step:${step.id}`;
    const skillFocus = step.summary || step.title || learningOutcomeKey;
    const correct = item.correct === true;
    // Why rule: a wrong why answer is not saved; a right one counts as two main attempts.
    if (item.mode === 'why' && !correct) continue;
    const copies = item.mode === 'why' ? 2 : 1;
    for (let copy = 0; copy < copies; copy += 1) try {
      await attemptStore.create({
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
        independent: phase === 'main' && !item.hinted,
        hintUsed: !!item.hinted,
        evidenceDay: nairobiDay(now)
      });
      await attemptStore.applyMastery({ userId: learnerId, learningOutcomeKey, skillFocus, gradeLevel: String(grade), correct, modalityShown: 'mixed' });
      saved += 1;
    } catch (error) {
      console.warn('[step-attempts] item not saved:', error?.message || error);
    }
  }
  return saved;
};
