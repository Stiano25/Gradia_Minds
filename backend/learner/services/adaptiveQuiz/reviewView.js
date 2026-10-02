import { resolveInteractionType } from '../../../utils/interactionTypes.js';
import {
  isCountIntoBoxQuestion,
  expectedCountForQuestion
} from '../../../utils/countIntoBox.js';
import {
  isNumericEntryQuestion
} from '../../../utils/numericEntry.js';
import {
  expectedScalarForQuestion
} from '../../../utils/expectedScalar.js';
import {
  hasIntegerAddends,
  resolveAdditionLayout,
  resolveColumnOperation,
  resolveScaffoldCarry,
  verticalAdditionInstruction
} from '../../../utils/additionLayout.js';
import { applyStoredOrder, qid } from './optionShuffler.js';

export const findBankIndex = (bank, questionId) =>
  (bank || []).findIndex((q, i) => qid(q, i) === questionId);

/**
 * Honest session completion 0–100. 100 only when the session is done.
 * Remaining is known work only (leftover main items, queued twins, fail-queue
 * retries). The current twin is already spliced out of twinQueue, so it is
 * counted separately; the current retry is still in failQueue, so it is not.
 */
export const sessionProgressPct = (session = {}) => {
  if (session.phase === 'done') return 100;
  const itemsDone = Array.isArray(session.answered) ? session.answered.length : 0;
  const remainingMain = Math.max(
    0,
    (Number(session.mainTarget) || 0) - (Number(session.mainAnswered) || 0)
  );
  const twinQueued = Array.isArray(session.twinQueue) ? session.twinQueue.length : 0;
  const twinCurrent = session.phase === 'twin' ? 1 : 0;
  const failQueued = Array.isArray(session.failQueue) ? session.failQueue.length : 0;
  const itemsRemaining = remainingMain + twinQueued + twinCurrent + failQueued;
  const total = itemsDone + itemsRemaining;
  if (total <= 0) return 0;
  return Math.round((100 * itemsDone) / total);
};

/** Full review view: all answered items with choices + corrections (all at once). */
export const buildReviewView = (lesson, sessionReview) => {
  const bank = lesson?.quiz?.questions || [];
  const answered = sessionReview?.answered || [];
  const byId = new Map();
  for (const a of answered) {
    byId.set(a.questionId, a);
  }

  const items = [];
  for (const [questionId, a] of byId.entries()) {
    const idx = findBankIndex(bank, questionId);
    const q = idx >= 0 ? bank[idx] : a.questionSnapshot;
    if (!q) continue;
    const displayed = applyStoredOrder(q, a.optionOrder);
    items.push({
      id: questionId,
      question: q.question,
      options: displayed.options,
      correctAnswerIndex: displayed.correctAnswerIndex,
      selectedOptionIndex: a.selectedOptionIndex,
      correct: a.correct,
      explanation: q.explanation,
      optionExplanations: displayed.optionExplanations,
      feedbackCorrect: q.feedbackCorrect,
      feedbackIncorrect: q.feedbackIncorrect,
      modality: q.modality,
      steps: q.steps,
      diagramBriefId: q.diagramBriefId,
      skillFocus: q.skillFocus,
      bloomLevel: q.bloomLevel,
      interactionType: resolveInteractionType(q.interactionType || q.type),
      activity: q.activity || undefined,
      objectPool: q.params?.objectPool != null ? Number(q.params.objectPool) : undefined,
      objectKind: q.params?.objectKind || undefined,
      expectedCount: isCountIntoBoxQuestion(q) ? expectedCountForQuestion(q) : undefined,
      placedCount: isCountIntoBoxQuestion(q) ? a.selectedOptionIndex : undefined,
      expectedValue: isNumericEntryQuestion(q) ? expectedScalarForQuestion(q) : undefined,
      submittedValue: isNumericEntryQuestion(q) ? a.selectedOptionIndex : undefined,
      left: Array.isArray(q.left) ? q.left : undefined,
      right: Array.isArray(q.right) ? q.right : undefined,
      correctPairs: Array.isArray(q.correctPairs) ? q.correctPairs : undefined,
      matchedPairs: a.matchedPairs,
      totalPairs: a.totalPairs,
      submittedPairs: a.submittedPairs,
      ...(isNumericEntryQuestion(q) && hasIntegerAddends(q.params)
        ? {
            layout: resolveAdditionLayout(q.params.layout),
            addends: { a: Number(q.params.a), b: Number(q.params.b) },
            operation: resolveColumnOperation(q.params.operation),
            scaffoldCarry:
              resolveColumnOperation(q.params.operation) === 'subtract'
                ? false
                : resolveScaffoldCarry(q.params.scaffoldCarry, {
                    layout: resolveAdditionLayout(q.params.layout)
                  }),
            question:
              resolveAdditionLayout(q.params.layout) === 'vertical'
                ? verticalAdditionInstruction(
                    q.question,
                    resolveColumnOperation(q.params.operation)
                  )
                : q.question
          }
        : {}),
      phase: a.phase
    });
  }

  return {
    items,
    score: sessionReview?.score || null,
    practiceScore: sessionReview?.practiceScore || null,
    modalitySignals: sessionReview?.modalitySignals || [],
    twinPairs: sessionReview?.twinPairs || [],
    completedAt: sessionReview?.completedAt || null
  };
};
