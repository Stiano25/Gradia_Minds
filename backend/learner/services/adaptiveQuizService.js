import { randomUUID } from 'node:crypto';
import { twistEngineQuestion } from '../../engine/quizItems.js';
import { twistAdditionQuestion } from '../../utils/additionTemplate.js';
import { BKT_MASTERY } from '../../utils/bkt.js';
import { validatedInteractionType } from '../../utils/interactionTypes.js';
import {
  expectedCountForQuestion,
  isCountIntoBoxQuestion,
  twistCountIntoBoxQuestion
} from '../../utils/countIntoBox.js';
import {
  expectedScalarForQuestion,
  parseNumericAnswer
} from '../../utils/expectedScalar.js';
import {
  isNumericEntryQuestion,
  twistNumericEntryQuestion
} from '../../utils/numericEntry.js';
import {
  hasIntegerAddends,
  resolveAdditionLayout,
  resolveColumnOperation,
  resolveScaffoldCarry,
  verticalAdditionInstruction
} from '../../utils/additionLayout.js';
import { additionWorkedSteps } from '../../utils/additionWorkedExample.js';
import { normalizeQuizOption } from '../../utils/quizOptions.js';
import { isTemplateBackedQuiz, targetMainLength } from '../../utils/quizSessionSize.js';
import { computePracticeScore } from '../../utils/practiceScore.js';
import {
  isMatchingPairsQuestion,
  shuffleRightOrder,
  gradeMatchingPairs
} from '../../utils/matchingPairs.js';
import {
  instantiateTemplate,
  difficultyTierFromMastery,
  templatesForSession,
  homeRungs,
  targetRung,
  rungOf,
  skillFromTemplates
} from '../../utils/templateLadders.js';
import {
  qid,
  shuffleIndices,
  shuffleQuestionOptions,
  applyStoredOrder,
  publicNumericFields,
  publicQuestion
} from './adaptiveQuiz/optionShuffler.js';
import {
  findBankIndex,
  sessionProgressPct,
  buildReviewView
} from './adaptiveQuiz/reviewView.js';

export {
  shuffleQuestionOptions,
  sessionProgressPct,
  buildReviewView
};

const BLOOM_ORDER = ['recall', 'understand', 'apply', 'reason'];
const MODALITIES = ['visual', 'text_steps', 'practice'];
/** Modest nudge toward easier/harder items by mastery — keep low vs outcome/bloom bonuses. */
const DIFFICULTY_MATCH_BONUS = 5;
/**
 * Combined modality signal: per-outcome evidence, else global preferred (cold-start).
 * Modest by design — UI does not claim a majority “learning style” mix.
 */
const MODALITY_MATCH_BONUS = 18;
/** After 2 misses in a row on a skill, nudge toward a question taught another way. */
const DIFFERENT_WAY_BONUS = 30;
/** Misses in a row on one outcome before practice on it stops for this session. */
export const STOP_AFTER_MISSES = 3;
/** Productive-practice band of p(Know), and its nudge (below outcome +40/+50). */
const BKT_STEER_ZONE = [0.4, 0.9];
const BKT_ZONE_BONUS = 12;
/** Placeholder heuristics until real Grade 1 Addition timing data is available. */
export const TWIN_TIMING_HEURISTIC = Object.freeze({
  minimumBaselineSamples: 2,
  fastRatio: 0.35,
  coldStartMs: 1200,
  interveningMainQuestions: 2
});

const asResponseTimeMs = (value) => {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.min(Math.round(n), 3600000) : null;
};

const isAdditionTemplateQuestion = (question) =>
  question?.template === true &&
  question?.constraints?.operation === 'addition' &&
  question?.params &&
  Number.isFinite(Number(question.params.a)) &&
  Number.isFinite(Number(question.params.b));


const bloomIndex = (b) => {
  const i = BLOOM_ORDER.indexOf(b);
  return i >= 0 ? i : 1;
};

const dropBloom = (b) => BLOOM_ORDER[Math.max(0, bloomIndex(b) - 1)];

const asModality = (m) => (MODALITIES.includes(m) ? m : 'practice');





const targetMainLengthForLesson = (lesson) => {
  const bank = lesson?.quiz?.questions || [];
  return targetMainLength(bank.length, {
    templateBacked: isTemplateBackedQuiz(lesson?.quiz)
  });
};



const masteryByKey = (masteryRows = []) => {
  const map = new Map();
  for (const m of masteryRows) {
    if (m?.learningOutcomeKey) map.set(m.learningOutcomeKey, m);
  }
  return map;
};

const outcomeKeyOf = (q, lesson) => {
  if (q.learningOutcomeKey) return q.learningOutcomeKey;
  const text =
    lesson.learningObjectives?.[(q.learningOutcomeIndex || 1) - 1] ||
    q.skillFocus ||
    '';
  return text || 'general';
};

/** Distinct learningOutcomeKeys in a lesson bank (for modality map load). */
export const lessonOutcomeKeys = (lesson) => {
  const bank = lesson.quiz?.questions || [];
  const fromQuestions = bank.map((q) => outcomeKeyOf(q, lesson)).filter(Boolean);
  const fromTemplates = templatesForSession(lesson)
    .map((t) => t.learningOutcomeKey || outcomeKeyOf(t, lesson))
    .filter(Boolean);
  return [...new Set([...fromQuestions, ...fromTemplates])];
};

const modalityBonusFor = (mod, outcomeKey, preferredModality, modalitySuccessMap) => {
  const perOutcome =
    modalitySuccessMap instanceof Map
      ? modalitySuccessMap.get(outcomeKey)
      : modalitySuccessMap?.[outcomeKey];
  if (perOutcome && mod === perOutcome) {
    return { bonus: MODALITY_MATCH_BONUS, source: 'per_outcome', modality: perOutcome };
  }
  if (
    !perOutcome &&
    preferredModality &&
    preferredModality !== 'mixed' &&
    mod === preferredModality
  ) {
    return {
      bonus: MODALITY_MATCH_BONUS,
      source: 'global_fallback',
      modality: preferredModality
    };
  }
  return { bonus: 0, source: 'none', modality: null };
};



const lookupQuestion = (bank, session, questionId) => {
  const idx = findBankIndex(bank, questionId);
  if (idx >= 0) return { q: bank[idx], i: idx, id: questionId };
  const live = session?.twistedQuestions?.[questionId];
  if (live) return { q: live, i: -1, id: questionId };
  return null;
};

const pickNextTemplateItem = (
  session,
  lesson,
  masteryMap,
  preferredModality,
  modalitySuccessMap = new Map()
) => {
  const templates = templatesForSession(lesson);
  if (!templates.length) return null;
  const exclude = new Set([
    ...(session.previousParamKeys || []),
    ...(session.usedParamKeys || [])
  ]);
  const last = session.lastAttempt;
  let preferScaffold = false;
  if (last && !last.correct) {
    preferScaffold = ['reason', 'apply'].includes(last.bloomLevel);
  }

  // Pool is already this lesson's attached rungs (never another lesson).

  const family = skillFromTemplates(templates);
  const homes = homeRungs(
    family,
    lesson.learningObjectives || [],
    lesson.quiz?.templates || [],
    lesson.grade
  );
  const masteryKey =
    templates.find((t) => homes.has(rungOf(t)))?.learningOutcomeKey ||
    templates[0]?.learningOutcomeKey ||
    outcomeKeyOf(templates[0], lesson);
  const mastery = masteryMap.get(masteryKey);
  const failStreak = last?.learningOutcomeKey
    ? session.outcomeFailStreak[last.learningOutcomeKey] || 0
    : 0;
  const rung = targetRung({
    family,
    homeRungs: homes,
    mastery,
    failStreak
  });
  let pool = rung ? templates.filter((t) => rungOf(t) === rung) : templates;
  if (!pool.length) pool = templates;

  const usedTemplateIds = new Set(
    (session.usedIds || [])
      .map((id) => session.twistedQuestions?.[id]?.templateId)
      .filter(Boolean)
  );
  const lastServed = session.usedIds?.length
    ? session.twistedQuestions?.[session.usedIds[session.usedIds.length - 1]]
    : null;
  const lastInteraction = lastServed?.interactionType || null;
  const preferredTier = difficultyTierFromMastery(mastery);

  const score = (template) => {
    let s = 0;
    const ok = template.learningOutcomeKey || outcomeKeyOf(template, lesson);
    const mod = asModality(template.modality);
    if (preferScaffold && mod === 'text_steps') s += 35;
    if (mastery?.status === 'scaffolding' || mastery?.status === 'struggling') {
      if (mod === 'text_steps' || mod === 'visual') s += 15;
    }
    const modHit = modalityBonusFor(mod, ok, preferredModality, modalitySuccessMap);
    s += modHit.bonus;
    if (template.difficulty === preferredTier) s += DIFFICULTY_MATCH_BONUS;
    if (!usedTemplateIds.has(template.id)) s += 40;
    if (lastInteraction && template.interactionType !== lastInteraction) s += 12;
    s += Math.random() * 3;
    return { score: s, modalitySignal: { source: modHit.source, modality: modHit.modality } };
  };

  let best = null;
  let bestMeta = null;
  for (const template of pool) {
    const { score: s, modalitySignal } = score(template);
    if (!best || s > bestMeta.score) {
      best = template;
      bestMeta = { score: s, modalitySignal };
    }
  }
  if (!best) return null;

  const inst = instantiateTemplate(best, { excludeParamKeys: exclude });
  if (!inst.ok) return null;
  session.twistedQuestions = {
    ...(session.twistedQuestions || {}),
    [inst.question.id]: inst.question
  };
  session.usedParamKeys = [...(session.usedParamKeys || []), inst.paramKey];
  return {
    q: inst.question,
    i: -1,
    id: inst.question.id,
    modalitySignal: bestMeta?.modalitySignal || { source: 'none', modality: null }
  };
};

/**
 * Score candidates for next main-path item.
 * Returns candidate plus modalitySignal for the winner.
 */
const pickNextMain = (
  session,
  lesson,
  masteryMap,
  preferredModality,
  modalitySuccessMap = new Map()
) => {
  const paused = new Set(session.pausedOutcomes || []);
  if (isTemplateBackedQuiz(lesson.quiz)) {
    const pick = pickNextTemplateItem(
      session,
      lesson,
      masteryMap,
      preferredModality,
      modalitySuccessMap
    );
    if (pick && paused.has(outcomeKeyOf(pick.q, lesson))) return null;
    return pick;
  }
  const bank = lesson.quiz?.questions || [];
  const used = new Set(session.usedIds);
  const last = session.lastAttempt;

  let preferredBloom = null;
  let preferredOutcome = null;
  let preferScaffold = false;

  if (last && !last.correct) {
    preferredOutcome = last.learningOutcomeKey;
    preferScaffold = ['reason', 'apply'].includes(last.bloomLevel);
    preferredBloom = preferScaffold
      ? last.bloomLevel
      : dropBloom(last.bloomLevel || 'apply');
    if (session.outcomeFailStreak[preferredOutcome] >= 2) {
      preferredBloom = dropBloom(preferredBloom || 'understand');
    }
  }

  // Uncovered outcomes first
  const outcomeKeys = [
    ...new Set(bank.map((q) => outcomeKeyOf(q, lesson)).filter(Boolean))
  ];
  const uncovered = outcomeKeys.filter((k) => !session.coveredOutcomes.includes(k));

  const candidates = bank
    .map((q, i) => ({ q, i, id: qid(q, i) }))
    .filter((c) => !used.has(c.id))
    // An outcome stopped after STOP_AFTER_MISSES misses gets no more questions.
    .filter((c) => !paused.has(outcomeKeyOf(c.q, lesson)));

  if (candidates.length === 0) return null;
  const previousQuestionIds = new Set(session.previousQuestionIds || []);
  const freshCandidates = candidates.filter((c) => !previousQuestionIds.has(c.id));
  const candidatePool =
    freshCandidates.length >= Math.min(candidates.length, 2) ? freshCandidates : candidates;

  const score = (c) => {
    let s = 0;
    const ok = outcomeKeyOf(c.q, lesson);
    const bloom = c.q.bloomLevel || 'understand';
    const mod = asModality(c.q.modality);
    const mastery = masteryMap.get(ok);

    if (uncovered.length && uncovered.includes(ok)) s += 50;
    if (preferredOutcome && ok === preferredOutcome) s += 40;
    if (preferScaffold && mod === 'text_steps' && ok === preferredOutcome) s += 35;
    if (preferredBloom && bloom === preferredBloom) s += 20;
    if (preferredBloom && bloomIndex(bloom) <= bloomIndex(preferredBloom)) s += 8;

    if (mastery?.status === 'scaffolding' || mastery?.status === 'struggling') {
      if (mod === 'text_steps' || mod === 'visual') s += 15;
      if (bloomIndex(bloom) <= 1) s += 10;
    } else if (mastery?.status === 'mastered' || mastery?.status === 'developing') {
      if (bloomIndex(bloom) >= 2) s += 10;
    }

    const modHit = modalityBonusFor(mod, ok, preferredModality, modalitySuccessMap);
    s += modHit.bonus;

    // Help ladder step 2: after two misses in a row on a skill, teach it another way
    // by preferring a question of a different modality than the one that just failed.
    if (
      last &&
      !last.correct &&
      ok === last.learningOutcomeKey &&
      (session.outcomeFailStreak[ok] || 0) >= 2 &&
      last.modality &&
      mod !== asModality(last.modality)
    ) {
      s += DIFFERENT_WAY_BONUS;
    }

    const diff = c.q.difficulty || 'easy';
    if (mastery?.status === 'scaffolding' || mastery?.status === 'struggling') {
      if (diff === 'easy') s += DIFFICULTY_MATCH_BONUS;
    } else if (mastery?.status === 'mastered' || mastery?.status === 'developing') {
      if (diff === 'advanced') s += DIFFICULTY_MATCH_BONUS;
    }

    // BKT steering: practise where it helps most (p(Know) 0.4–0.9); ease off
    // outcomes already mastered. Kept below the outcome (+40/+50) bonuses.
    const pKnow = mastery?.bktPKnow;
    if (Number.isFinite(pKnow)) {
      if (pKnow >= BKT_STEER_ZONE[0] && pKnow <= BKT_STEER_ZONE[1]) s += BKT_ZONE_BONUS;
      else if (pKnow >= BKT_MASTERY.pKnow) s -= BKT_ZONE_BONUS;
    }

    s += Math.random() * 3;
    return { score: s, modalitySignal: { source: modHit.source, modality: modHit.modality } };
  };

  let best = null;
  let bestMeta = null;
  for (const c of candidatePool) {
    const { score: s, modalitySignal } = score(c);
    if (!best || s > bestMeta.score) {
      best = c;
      bestMeta = { score: s, modalitySignal };
    }
  }

  return {
    ...best,
    modalitySignal: bestMeta?.modalitySignal || { source: 'none', modality: null }
  };
};

/**
 * Retry pick: prefer a SIBLING of the failed question — same outcome,
 * same-or-lower bloom, not yet seen — so the learner proves the skill on a
 * fresh item instead of memorizing the answer. Falls back to verbatim replay.
 */
const pickRetryQuestion = (bank, lesson, session, originalId) => {
  const found = lookupQuestion(bank, session, originalId);
  if (!found) return null;
  const original = found.q;
  const oIdx = found.i;
  const outcome = outcomeKeyOf(original, lesson);
  const oBloom = bloomIndex(original.bloomLevel || 'understand');
  const seen = new Set([
    ...(session.usedIds || []),
    ...(session.retryDoneIds || []),
    ...(session.retryServedIds || [])
  ]);

  if (isTemplateBackedQuiz(lesson.quiz) && original.templateId) {
    const templates = templatesForSession(lesson);
    const same =
      templates.find((t) => t.id === original.templateId) ||
      templates.find(
        (t) =>
          (t.learningOutcomeKey || outcomeKeyOf(t, lesson)) === outcome &&
          bloomIndex(t.bloomLevel || 'understand') <= oBloom
      );
    if (same) {
      const inst = instantiateTemplate(same, {
        excludeParamKeys: new Set(session.usedParamKeys || [])
      });
      if (inst.ok) {
        session.twistedQuestions = {
          ...(session.twistedQuestions || {}),
          [inst.question.id]: inst.question
        };
        session.usedParamKeys = [...(session.usedParamKeys || []), inst.paramKey];
        return { q: inst.question, i: -1, id: inst.question.id };
      }
    }
    return { q: original, i: oIdx, id: originalId };
  }

  const siblings = bank
    .map((q, i) => ({ q, i, id: qid(q, i) }))
    .filter(
      (c) =>
        c.id !== originalId &&
        !seen.has(c.id) &&
        outcomeKeyOf(c.q, lesson) === outcome &&
        bloomIndex(c.q.bloomLevel || 'understand') <= oBloom
    );

  if (siblings.length > 0) {
    // Closest bloom first; prefer a text_steps scaffold on ties
    siblings.sort((a, b) => {
      const da = oBloom - bloomIndex(a.q.bloomLevel || 'understand');
      const db = oBloom - bloomIndex(b.q.bloomLevel || 'understand');
      if (da !== db) return da - db;
      const sa = asModality(a.q.modality) === 'text_steps' ? 0 : 1;
      const sb = asModality(b.q.modality) === 'text_steps' ? 0 : 1;
      return sa - sb;
    });
    return siblings[0];
  }
  return { q: original, i: oIdx, id: originalId };
};

/** Serve the next retry item; records which failed id it answers for. */
const serveRetry = (bank, lesson, session) => {
  const originalId = session.failQueue[0];
  const next = pickRetryQuestion(bank, lesson, session, originalId);
  if (!next) return null;
  session.currentRetryFor = originalId;
  session.retryServedIds = [...(session.retryServedIds || []), next.id];
  return next;
};

const fastAnswerTrigger = (session, responseTimeMs) => {
  if (responseTimeMs === null) return false;
  const samples = (session.additionTemplateResponseTimes || []).filter(Number.isFinite);
  if (samples.length < TWIN_TIMING_HEURISTIC.minimumBaselineSamples) {
    return responseTimeMs < TWIN_TIMING_HEURISTIC.coldStartMs;
  }
  const average = samples.reduce((sum, value) => sum + value, 0) / samples.length;
  return responseTimeMs < average * TWIN_TIMING_HEURISTIC.fastRatio;
};

const scheduleTwin = ({ session, lesson, question, questionId, correct, responseTimeMs }) => {
  if (String(lesson?.grade) !== '1') return null;
  const drag = isCountIntoBoxQuestion(question);
  const numeric = isNumericEntryQuestion(question);
  if (!drag && !numeric && !isAdditionTemplateQuestion(question)) return null;
  const triggerReason = !correct
    ? 'incorrect'
    : fastAnswerTrigger(session, responseTimeMs)
      ? 'fast_correct'
      : null;
  if (!triggerReason) return null;

  const twisted = drag
    ? twistCountIntoBoxQuestion(question)
    : numeric
      ? question.source === 'engine'
        ? twistEngineQuestion(question, { gradeNumber: Number(lesson?.grade) })
        : twistNumericEntryQuestion(question)
      : twistAdditionQuestion(question);
  if (!twisted.ok) {
    console.warn(`[twin-consistency] ${questionId}: ${twisted.reason}`);
    return null;
  }

  const pairId = randomUUID();
  const twistId = `${questionId}-twin-${pairId.slice(0, 8)}`;
  const twistQuestion = {
    ...twisted.question,
    id: twistId,
    isTwistedVariant: true,
    isTwin: true,
    twinWeight: 0.5,
    twinPairId: pairId,
    twinOf: questionId,
    diagramBriefId: question.diagramBriefId || null,
    modality: drag || numeric ? question.modality || (drag ? 'visual' : 'practice') : 'practice',
    steps: undefined,
    ...(drag
      ? { interactionType: 'drag_to_target', activity: 'count_into_box' }
      : numeric
        ? { interactionType: 'numeric_entry', activity: 'numeric_entry' }
        : {}),
    ...(question.templateId ? { templateId: question.templateId } : {})
  };
  const entry = {
    pairId,
    originalQuestionId: questionId,
    twistQuestionId: twistId,
    triggerReason,
    eligibleAfterMain:
      session.mainAnswered + TWIN_TIMING_HEURISTIC.interveningMainQuestions + 1
  };
  session.twistedQuestions[twistId] = twistQuestion;
  session.twinQueue.push(entry);
  session.twinPairs.push({
    ...entry,
    originalParams: question.params,
    twistParams: twistQuestion.params,
    originalResult: { correct, responseTimeMs },
    twistResult: null
  });
  return entry;
};

const serveTwin = (session, { force = false } = {}) => {
  const index = session.twinQueue.findIndex(
    (entry) => force || session.mainAnswered >= entry.eligibleAfterMain
  );
  if (index < 0) return null;
  const [entry] = session.twinQueue.splice(index, 1);
  const question = session.twistedQuestions[entry.twistQuestionId];
  if (!question) return null;
  session.currentTwinPairId = entry.pairId;
  return { q: question, i: -1, id: entry.twistQuestionId };
};

/**
 * First-try session score — retries excluded from percentage (Option C).
 * Main questions carry 1.0 point each.
 * Twin questions (verification check) carry 0.5 points (half marks of original).
 */
const firstTryScore = (session) => {
  const mainTotal = Number(session.mainScoreTotal || 0);
  const mainCorrect = Number(session.mainScoreCorrect || 0);
  const twinTotal = Number(session.twinScoreTotal || 0);
  const twinCorrect = Number(session.twinScoreCorrect || 0);

  const total = Number((mainTotal + twinTotal).toFixed(1));
  const correct = Number((mainCorrect + twinCorrect).toFixed(1));
  const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;
  const retryCount = session.retryDoneIds?.length || 0;
  return {
    correct,
    total,
    percentage,
    retryCount,
    mainScoreCorrect: mainCorrect,
    mainScoreTotal: mainTotal,
    twinScoreCorrect: twinCorrect,
    twinScoreTotal: twinTotal
  };
};

const pushModalitySignalLog = (session, pick, lesson) => {
  if (!pick?.modalitySignal) return;
  const entry = {
    source: pick.modalitySignal.source || 'none',
    modality: pick.modalitySignal.modality || null,
    questionId: pick.id || null,
    learningOutcomeKey: pick.q ? outcomeKeyOf(pick.q, lesson) : null,
    at: new Date().toISOString()
  };
  session.modalitySignalLog = [...(session.modalitySignalLog || []), entry];
};

export const createAdaptiveSession = ({
  lesson,
  preferredModality = 'mixed',
  masteryRows = [],
  modalitySuccessMap = new Map(),
  previousReview = null
}) => {
  const bank = lesson.quiz?.questions || [];
  const mainTarget = targetMainLengthForLesson(lesson);
  const session = {
    lessonId: lesson.id,
    phase: 'main', // main | twin | retry | done
    mainTarget,
    mainAnswered: 0,
    usedIds: [],
    failQueue: [],
    retryDoneIds: [],
    retryServedIds: [],
    currentRetryFor: null,
    coveredOutcomes: [],
    answered: [],
    outcomeFailStreak: {},
    lastAttempt: null,
    preferredModality,
    // First-try scoring: main items count 1.0, twins count 0.5 (half marks)
    mainScoreCorrect: 0,
    mainScoreTotal: 0,
    twinScoreCorrect: 0,
    twinScoreTotal: 0,
    // Persisted into session_review + adaptive_modality_signal_log on complete
    modalitySignalLog: [],
    // displayIndex → originalIndex per questionId (for shuffled options)
    optionOrders: {},
    matchingRightOrders: {},
    // Twin-consistency is Addition-template-only in Phase 1.
    additionTemplateResponseTimes: [],
    twinQueue: [],
    twinPairs: [],
    twistedQuestions: {},
    usedParamKeys: [],
    previousQuestionIds: (previousReview?.answered || [])
      .filter((answer) => answer?.phase === 'main')
      .map((answer) => answer.questionId)
      .filter(Boolean),
    previousParamKeys: (previousReview?.answered || [])
      .filter((answer) => answer?.phase === 'main' && answer?.questionSnapshot?.templateId)
      .map((answer) => {
        const snapshot = answer.questionSnapshot;
        const params = snapshot.params || {};
        return params.target != null && params.a == null
          ? `${snapshot.templateId}:t${params.target}`
          : `${snapshot.templateId}:${params.a},${params.b}`;
      }),
    currentTwinPairId: null,
    // Outcomes stopped for this session after STOP_AFTER_MISSES misses in a row.
    pausedOutcomes: []
  };

  const masteryMap = masteryByKey(masteryRows);
  const first = pickNextMain(
    session,
    lesson,
    masteryMap,
    preferredModality,
    modalitySuccessMap
  );
  if (!first) {
    const doneSession = { ...session, phase: 'done' };
    return {
      session: doneSession,
      question: null,
      meta: {
        phase: 'done',
        progressLabel: 'No questions',
        done: true,
        progressPct: sessionProgressPct(doneSession)
      }
    };
  }

  pushModalitySignalLog(session, first, lesson);
  session.currentQuestionId = first.id;
  return {
    session,
    question: publicQuestion(first.q, first.i, session),
    meta: {
      phase: 'main',
      mainAnswered: 0,
      mainTarget,
      failQueued: 0,
      progressLabel: `Question 1 of ${mainTarget}`,
      done: false,
      progressPct: sessionProgressPct(session),
      modalitySignal: first.modalitySignal || { source: 'none', modality: null }
    }
  };
};

/**
 * Apply an answer and return next question (or done + review payload).
 * Score percentage uses main-phase answers only (Option C).
 */
export const advanceAdaptiveSession = ({
  session: rawSession,
  lesson,
  selectedOptionIndex,
  placedCount: rawPlacedCount,
  submittedValue: rawSubmittedValue,
  submittedPairs: rawSubmittedPairs,
  responseTimeMs: rawResponseTimeMs,
  hintUsed = false,
  masteryRows = [],
  modalitySuccessMap = new Map()
}) => {
  const bank = lesson.quiz?.questions || [];
  const session = {
    ...rawSession,
    usedIds: [...(rawSession.usedIds || [])],
    failQueue: [...(rawSession.failQueue || [])],
    retryDoneIds: [...(rawSession.retryDoneIds || [])],
    retryServedIds: [...(rawSession.retryServedIds || [])],
    coveredOutcomes: [...(rawSession.coveredOutcomes || [])],
    answered: [...(rawSession.answered || [])],
    outcomeFailStreak: { ...(rawSession.outcomeFailStreak || {}) },
    mainScoreCorrect: rawSession.mainScoreCorrect ?? 0,
    mainScoreTotal: rawSession.mainScoreTotal ?? 0,
    twinScoreCorrect: rawSession.twinScoreCorrect ?? 0,
    twinScoreTotal: rawSession.twinScoreTotal ?? 0,
    modalitySignalLog: [...(rawSession.modalitySignalLog || [])],
    optionOrders: { ...(rawSession.optionOrders || {}) },
    matchingRightOrders: { ...(rawSession.matchingRightOrders || {}) },
    additionTemplateResponseTimes: [...(rawSession.additionTemplateResponseTimes || [])],
    twinQueue: [...(rawSession.twinQueue || [])],
    twinPairs: (rawSession.twinPairs || []).map((pair) => ({ ...pair })),
    twistedQuestions: { ...(rawSession.twistedQuestions || {}) },
    usedParamKeys: [...(rawSession.usedParamKeys || [])],
    currentTwinPairId: rawSession.currentTwinPairId || null,
    pausedOutcomes: [...(rawSession.pausedOutcomes || [])]
  };

  const currentId = session.currentQuestionId;
  const idx = findBankIndex(bank, currentId);
  const live = session.twistedQuestions[currentId];
  const isTwin = session.phase === 'twin';
  if (idx < 0 && !live) {
    throw new Error('Current question not found in bank');
  }
  const question = live || bank[idx];
  if (!question) throw new Error('Current question payload not found');
  const responseTimeMs = asResponseTimeMs(rawResponseTimeMs);
  const interactionType = validatedInteractionType(question);
  const isDrag = interactionType === 'drag_to_target';
  const isNumeric = interactionType === 'numeric_entry' || isNumericEntryQuestion(question);
  const isMatching = interactionType === 'matching_pairs' || isMatchingPairsQuestion(question);
  const order = session.optionOrders?.[currentId];
  let selectedDisplay = Number(selectedOptionIndex);
  let selectedOriginal = selectedDisplay;
  let correct = false;
  let displayCorrect = 0;
  let expectedCount = null;
  let expectedValue = null;
  let submittedValue = null;
  let matchingGrade = null;

  if (isMatching) {
    const rightOrder = session.matchingRightOrders?.[currentId] || null;
    matchingGrade = gradeMatchingPairs({
      correctPairs: question.correctPairs || [],
      submittedPairs: rawSubmittedPairs,
      rightOrder
    });
    correct = matchingGrade.correct;
    selectedDisplay = matchingGrade.matched;
    selectedOriginal = matchingGrade.matched;
    displayCorrect = matchingGrade.total;
  } else if (isDrag) {
    expectedCount = expectedCountForQuestion(question);
    const placed =
      rawPlacedCount != null && Number.isFinite(Number(rawPlacedCount))
        ? Number(rawPlacedCount)
        : selectedDisplay;
    selectedDisplay = placed;
    selectedOriginal = placed;
    correct = expectedCount != null && placed === expectedCount;
    displayCorrect = expectedCount;
  } else if (isNumeric) {
    expectedValue = expectedScalarForQuestion(question);
    submittedValue = parseNumericAnswer(
      rawSubmittedValue ?? rawPlacedCount ?? selectedOptionIndex
    );
    selectedDisplay = submittedValue;
    selectedOriginal = submittedValue;
    correct = expectedValue != null && submittedValue === expectedValue;
    displayCorrect = expectedValue;
  } else {
    selectedOriginal =
      Array.isArray(order) && order[selectedDisplay] !== undefined
        ? Number(order[selectedDisplay])
        : selectedDisplay;
    const bankCorrect = Number(question.correctAnswerIndex);
    correct = selectedOriginal === bankCorrect;
    displayCorrect =
      Array.isArray(order) && order.length > 0 ? order.indexOf(bankCorrect) : bankCorrect;
  }
  const learningOutcomeKey = outcomeKeyOf(question, lesson);
  const bloomLevel = question.bloomLevel || 'understand';
  const phase = isTwin ? 'twin' : session.phase === 'retry' ? 'retry' : 'main';
  const scheduledTwin =
    phase === 'main'
      ? scheduleTwin({
          session,
          lesson,
          question,
          questionId: currentId,
          correct,
          responseTimeMs
        })
      : null;
  const twinPairId = isTwin ? session.currentTwinPairId : scheduledTwin?.pairId || null;
  const twinPair = twinPairId
    ? session.twinPairs.find((pair) => pair.pairId === twinPairId)
    : null;

  const markWeight = isTwin ? 0.5 : phase === 'main' ? 1.0 : 0;
  const earnedMarks = isTwin ? (correct ? 0.5 : 0) : phase === 'main' ? (correct ? 1.0 : 0) : 0;

  const answerRecord = {
    questionId: currentId,
    selectedOptionIndex: selectedDisplay,
    optionOrder: Array.isArray(order) ? order : undefined,
    correct,
    phase,
    ...(hintUsed ? { hintUsed: true } : {}),
    isTwin,
    markWeight,
    earnedMarks,
    learningOutcomeKey,
    bloomLevel,
    modality: question.modality || null,
    skillFocus: question.skillFocus || null,
    responseTimeMs,
    ...(phase === 'retry' ? { retryFor: session.currentRetryFor || currentId } : {}),
    ...(isNumeric ? { expectedValue, submittedValue } : {}),
    ...(isDrag ? { expectedCount, placedCount: selectedOriginal } : {}),
    ...(isMatching && matchingGrade
      ? {
          matchedPairs: matchingGrade.matched,
          totalPairs: matchingGrade.total,
          submittedPairs: matchingGrade.submittedCanonical
        }
      : {}),
    ...(twinPairId
      ? {
          twinPairId,
          twinRole: isTwin ? 'twist' : 'original',
          twinTriggerReason: twinPair?.triggerReason || scheduledTwin?.triggerReason || null,
          sourceQuestionId: isTwin ? question.twinOf : currentId,
          questionParams: question.params || null
        }
      : {}),
    ...(idx < 0 || live ? { questionSnapshot: question } : {})
  };

  session.answered.push(answerRecord);

  if (
    phase === 'main' &&
    String(lesson?.grade) === '1' &&
    isAdditionTemplateQuestion(question) &&
    responseTimeMs !== null
  ) {
    session.additionTemplateResponseTimes.push(responseTimeMs);
  }
  if (isTwin && twinPair) {
    twinPair.twistResult = { correct, responseTimeMs };
  }

  if (phase === 'main') {
    session.mainScoreTotal += 1;
    if (correct) session.mainScoreCorrect += 1;
  } else if (phase === 'twin') {
    // Twin question has half the marks (0.5 weight) of the first question
    session.twinScoreTotal = Number(((session.twinScoreTotal || 0) + 0.5).toFixed(1));
    if (correct) {
      session.twinScoreCorrect = Number(((session.twinScoreCorrect || 0) + 0.5).toFixed(1));
    }
  }

  if (!isTwin) session.lastAttempt = answerRecord;

  if (!session.coveredOutcomes.includes(learningOutcomeKey)) {
    session.coveredOutcomes.push(learningOutcomeKey);
  }

  let pausedOutcome = null;
  if (!correct && !isTwin) {
    session.outcomeFailStreak[learningOutcomeKey] =
      (session.outcomeFailStreak[learningOutcomeKey] || 0) + 1;
    if (phase === 'main' && !session.failQueue.includes(currentId)) {
      session.failQueue.push(currentId);
    }
    // Stop rule: after STOP_AFTER_MISSES misses in a row, stop practising this
    // outcome for the session (no more main items or retries on it). The client
    // shows a worked example instead of another question.
    if (
      session.outcomeFailStreak[learningOutcomeKey] >= STOP_AFTER_MISSES &&
      !session.pausedOutcomes.includes(learningOutcomeKey)
    ) {
      session.pausedOutcomes.push(learningOutcomeKey);
      session.failQueue = session.failQueue.filter((id) => {
        const found = lookupQuestion(bank, session, id);
        return !found || outcomeKeyOf(found.q, lesson) !== learningOutcomeKey;
      });
      pausedOutcome = {
        learningOutcomeKey,
        skillFocus: question.skillFocus || null,
        misses: session.outcomeFailStreak[learningOutcomeKey]
      };
    }
  } else if (!isTwin) {
    session.outcomeFailStreak[learningOutcomeKey] = 0;
  }

  if (phase === 'main') {
    if (!session.usedIds.includes(currentId)) session.usedIds.push(currentId);
    session.mainAnswered += 1;
  } else if (phase === 'retry') {
    // A sibling may have been served for the failed question — clear the
    // ORIGINAL failed id, not just the served one.
    const retryFor = session.currentRetryFor || currentId;
    session.retryDoneIds.push(retryFor);
    session.failQueue = session.failQueue.filter(
      (id) => id !== retryFor && id !== currentId
    );
    session.currentRetryFor = null;
  } else {
    session.currentTwinPairId = null;
  }

  const masteryMap = masteryByKey(masteryRows);
  let next = null;
  let nextPhase = session.phase;
  let modalitySignal = { source: 'none', modality: null };

  if (phase === 'main' || phase === 'twin') {
    const mainDone = session.mainAnswered >= session.mainTarget;
    const noMoreUnused = isTemplateBackedQuiz(lesson.quiz)
      ? false
      : bank.every((q, i) => session.usedIds.includes(qid(q, i)));
    if (mainDone || noMoreUnused) {
      next = serveTwin(session, { force: true });
      if (next) {
        nextPhase = 'twin';
        session.phase = 'twin';
      } else if (session.failQueue.length > 0) {
        nextPhase = 'retry';
        session.phase = 'retry';
        next = serveRetry(bank, lesson, session);
      } else {
        nextPhase = 'done';
        session.phase = 'done';
      }
    } else {
      // Never serve a twin immediately after its original. Once due, it may
      // interrupt the main path; after a twin, return to a normal main item.
      if (phase === 'main') {
        next = serveTwin(session);
        if (next) {
          nextPhase = 'twin';
          session.phase = 'twin';
        }
      }
      if (!next) {
        next = pickNextMain(
          session,
          lesson,
          masteryMap,
          session.preferredModality,
          modalitySuccessMap
        );
        nextPhase = 'main';
        session.phase = 'main';
        if (next?.modalitySignal) modalitySignal = next.modalitySignal;
        if (next) pushModalitySignalLog(session, next, lesson);
      }
      if (!next) {
        next = serveTwin(session, { force: true });
        if (next) {
          nextPhase = 'twin';
          session.phase = 'twin';
        } else if (session.failQueue.length > 0) {
          nextPhase = 'retry';
          session.phase = 'retry';
          next = serveRetry(bank, lesson, session);
          if (!next) {
            nextPhase = 'done';
            session.phase = 'done';
          }
        } else {
          nextPhase = 'done';
          session.phase = 'done';
        }
      }
    }
  } else if (session.phase === 'retry') {
    if (session.failQueue.length > 0) {
      next = serveRetry(bank, lesson, session);
      if (!next) {
        nextPhase = 'done';
        session.phase = 'done';
      }
    } else {
      nextPhase = 'done';
      session.phase = 'done';
    }
  }

  if (next) {
    session.currentQuestionId = next.id;
    session.phase = nextPhase;
  } else {
    session.currentQuestionId = null;
    session.phase = 'done';
  }

  const done = session.phase === 'done';
  const retryTotal = (session.failQueue?.length || 0) + (session.retryDoneIds?.length || 0);
  const retryIndex = session.retryDoneIds.length + (session.phase === 'retry' ? 1 : 0);

  let progressLabel = '';
  if (done) {
    progressLabel = 'Complete';
  } else if (session.phase === 'retry') {
    progressLabel = `Retry ${Math.min(retryIndex, Math.max(retryTotal, 1))} of ${Math.max(retryTotal, 1)}`;
  } else if (session.phase === 'twin') {
    progressLabel = 'Practice check';
  } else {
    progressLabel = `Question ${session.mainAnswered + 1} of ${session.mainTarget}`;
  }

  const finalScore = firstTryScore(session);
  const practiceScore = computePracticeScore(session, lesson);

  const reviewPayload = done
    ? {
        answered: session.answered,
        score: finalScore,
        // Display-only sibling — never written to lesson_progress.progress
        practiceScore,
        // Queryable copy of selection signals (also written to adaptive_modality_signal_log)
        modalitySignals: session.modalitySignalLog || [],
        twinPairs: session.twinPairs || [],
        completedAt: new Date().toISOString()
      }
    : null;

  return {
    session,
    question: next ? publicQuestion(next.q, next.i, session) : null,
    lastAnswer: {
      ...answerRecord,
      correctAnswerIndex: displayCorrect,
      explanation: question.explanation,
      optionExplanations: applyStoredOrder(question, order).optionExplanations,
      ...(isDrag ? { expectedCount, placedCount: selectedOriginal } : {}),
      ...(isNumeric ? { expectedValue, submittedValue } : {}),
      ...(isMatching && matchingGrade
        ? { matchedPairs: matchingGrade.matched, totalPairs: matchingGrade.total }
        : {})
    },
    meta: {
      phase: session.phase,
      mainAnswered: session.mainAnswered,
      mainTarget: session.mainTarget,
      failQueued: session.failQueue.length,
      progressLabel,
      done,
      progressPct: sessionProgressPct(session),
      score: finalScore,
      modalitySignal,
      twinPending: session.twinQueue.length,
      // Set on the answer that triggered the stop rule; the client shows a worked example.
      pausedOutcome
    },
    review: reviewPayload,
    attemptContext: {
      question,
      questionId: currentId,
      selected: selectedOriginal,
      correct,
      learningOutcomeKey,
      bloomLevel,
      responseTimeMs,
      isTwin,
      twinPairId,
      twinRole: twinPairId ? (isTwin ? 'twist' : 'original') : null,
      twinTriggerReason: twinPair?.triggerReason || scheduledTwin?.triggerReason || null,
      sourceQuestionId: isTwin ? question.twinOf : currentId,
      questionParams: question.params || null,
      bankEntryId: question.bankEntryId || null,
      // Evidence metadata for BKT (skip retries, guess rate by format) and regrading.
      // A main answer given after a hint is guided practice, not independent evidence.
      phase: hintUsed && phase === 'main' ? 'guided' : phase,
      interactionType: isMatching
        ? 'matching_pairs'
        : isDrag
          ? 'drag_to_target'
          : isNumeric
            ? 'numeric_entry'
            : interactionType,
      optionCount: Array.isArray(question.options) && question.options.length >= 2
        ? question.options.length
        : null,
      responseValue: isNumeric
        ? { submitted: submittedValue, expected: expectedValue }
        : isDrag
          ? { placed: selectedOriginal, expected: expectedCount }
          : isMatching
            ? { matched: matchingGrade?.matched ?? null, total: matchingGrade?.total ?? null }
            : { selected: selectedOriginal }
    }
  };
};
