import { validatedInteractionType } from '../../../utils/interactionTypes.js';
import {
  hasIntegerAddends,
  resolveAdditionLayout,
  resolveColumnOperation,
  resolveScaffoldCarry,
  verticalAdditionInstruction
} from '../../../utils/additionLayout.js';
import { additionWorkedSteps } from '../../../utils/additionWorkedExample.js';
import { normalizeQuizOption } from '../../../utils/quizOptions.js';
import {
  isMatchingPairsQuestion,
  shuffleRightOrder
} from '../../../utils/matchingPairs.js';

export const qid = (q, i) => q?.id || `q-${i + 1}` || `question-${i}`;

/** Fisher–Yates shuffle of indices [0..n). */
export const shuffleIndices = (n) => {
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = order[i];
    order[i] = order[j];
    order[j] = tmp;
  }
  return order;
};

/**
 * Shuffle MCQ options so the correct answer is not always A.
 * Returns display-space options + remapped correct index; `order[display] = original`.
 */
export const shuffleQuestionOptions = (q = {}) => {
  const options = Array.isArray(q.options) ? q.options.map(normalizeQuizOption) : [];
  const n = options.length;
  if (n < 2) {
    return {
      options,
      correctAnswerIndex: Number(q.correctAnswerIndex) || 0,
      optionExplanations: Array.isArray(q.optionExplanations)
        ? q.optionExplanations
        : undefined,
      order: options.map((_, i) => i)
    };
  }
  const order = shuffleIndices(n);
  const bankCorrect = Math.min(
    Math.max(Number(q.correctAnswerIndex) || 0, 0),
    n - 1
  );
  const explanations = Array.isArray(q.optionExplanations) ? q.optionExplanations : null;
  return {
    options: order.map((oi) => options[oi]),
    correctAnswerIndex: order.indexOf(bankCorrect),
    optionExplanations: explanations
      ? order.map((oi) => explanations[oi] ?? '')
      : undefined,
    order
  };
};

export const applyStoredOrder = (q, order) => {
  const options = Array.isArray(q.options) ? q.options.map(normalizeQuizOption) : [];
  if (!Array.isArray(order) || order.length !== options.length) {
    return {
      options,
      correctAnswerIndex: Number(q.correctAnswerIndex) || 0,
      optionExplanations: q.optionExplanations
    };
  }
  const bankCorrect = Math.min(
    Math.max(Number(q.correctAnswerIndex) || 0, 0),
    Math.max(options.length - 1, 0)
  );
  const explanations = Array.isArray(q.optionExplanations) ? q.optionExplanations : null;
  return {
    options: order.map((oi) => options[oi]),
    correctAnswerIndex: order.indexOf(bankCorrect),
    optionExplanations: explanations
      ? order.map((oi) => explanations[oi] ?? '')
      : q.optionExplanations
  };
};

export const publicNumericFields = (q) => {
  if (!hasIntegerAddends(q.params)) return {};
  const a = Number(q.params.a);
  const b = Number(q.params.b);
  const layout = resolveAdditionLayout(q.params.layout);
  const operation = resolveColumnOperation(q.params.operation);
  const scaffoldCarry =
    operation === 'subtract'
      ? false
      : resolveScaffoldCarry(q.params.scaffoldCarry, { layout });
  const worked =
    q.modality === 'text_steps' && layout === 'vertical' ? additionWorkedSteps(a, b) : null;
  return {
    layout,
    addends: { a, b },
    operation,
    scaffoldCarry,
    ...(worked ? { workedSteps: worked.map(({ id, text, reveal }) => ({ id, text, reveal })) } : {}),
    ...(layout === 'vertical'
      ? { question: verticalAdditionInstruction(q.question, operation) }
      : {})
  };
};

export const publicQuestion = (q, indexInBank, session = null) => {
  if (!q) return null;
  const id = qid(q, indexInBank);
  const shuffled = shuffleQuestionOptions(q);
  if (session) {
    session.optionOrders = { ...(session.optionOrders || {}), [id]: shuffled.order };
  }
  const interactionType = validatedInteractionType(q);
  const numericFields = interactionType === 'numeric_entry' ? publicNumericFields(q) : {};
  const isMatching = interactionType === 'matching_pairs' || isMatchingPairsQuestion(q);
  let matchingRight = Array.isArray(q.right) ? q.right : [];
  let matchingRightOrder = matchingRight.map((_, i) => i);
  if (isMatching && session) {
    matchingRightOrder = shuffleRightOrder(matchingRight.length);
    session.matchingRightOrders = {
      ...(session.matchingRightOrders || {}),
      [id]: matchingRightOrder
    };
    matchingRight = matchingRightOrder.map((oi) => matchingRight[oi]);
  }
  return {
    id,
    question: numericFields.question || q.question,
    type: q.type || 'multiple-choice',
    interactionType,
    activity: q.activity || undefined,
    options: isMatching ? [] : shuffled.options,
    left: isMatching ? q.left || [] : undefined,
    right: isMatching ? matchingRight : undefined,
    points: q.points || 15,
    skillFocus: q.skillFocus,
    bloomLevel: q.bloomLevel,
    difficulty: q.difficulty || undefined,
    modality: q.modality,
    diagramBriefId: q.diagramBriefId || null,
    steps: q.steps || undefined,
    learningOutcomeIndex: q.learningOutcomeIndex,
    learningOutcomeKey: q.learningOutcomeKey,
    ...(q.hint ? { hint: q.hint } : {}),
    ...(interactionType === 'drag_to_target'
      ? {
          objectPool: Number(q.params?.objectPool) || 8,
          objectKind: q.params?.objectKind || undefined
        }
      : {}),
    ...(interactionType === 'numeric_entry'
      ? {
          layout: numericFields.layout,
          addends: numericFields.addends,
          operation: numericFields.operation,
          scaffoldCarry: numericFields.scaffoldCarry,
          ...(numericFields.workedSteps ? { workedSteps: numericFields.workedSteps } : {})
        }
      : {}),
    ...(q.bankEntryId ? { bankEntryId: q.bankEntryId } : {}),
    ...(q.isTwistedVariant
      ? {
          isTwistedVariant: true,
          twinPairId: q.twinPairId,
          twinOf: q.twinOf
        }
      : {})
  };
};
