/**
 * Scalar (numeric) expected-answer helpers for drag_to_target and numeric_entry.
 * Grading is formula + params, then a simple integer parse of the submission.
 */
import { compileFormula } from './additionTemplate.js';

const asInt = (value, fallback) => {
  const n = Number(value);
  return Number.isInteger(n) ? n : fallback;
};

/** Trim + leading-zero strip. "06" → 6. Empty / non-digits → null. */
export const parseNumericAnswer = (raw) => {
  const s = String(raw ?? '').trim();
  if (!s) return null;
  if (!/^\d+$/.test(s)) return null;
  const n = Number(s);
  return Number.isInteger(n) ? n : null;
};

const SUBTRACTION_WORD_REGEX =
  /\b(subtract|subtraction|minus|take\s+away|taking\s+away|difference|less\s+than|fewer\s+than|how\s+many\s+(are\s+)?left)\b/i;
const ADDITION_WORD_REGEX =
  /\b(add|addition|plus|sum|altogether|in\s+total|combine|combined|putting\s+together)\b/i;
const MINUS_SIGN_REGEX = /(?:^|[^\w])(?:-|–|—)(?:[^\w]|$)|(?:\d+\s*[-–—]\s*\d+)/;
const PLUS_SIGN_REGEX = /(?:^|[^\w])\+(?:[^\w]|$)|(?:\d+\s*\+\s*\d+)/;

/**
 * Infer the intended arithmetic operation for a question.
 * Never silently defaults to addition when subtraction indicators are present.
 */
export const inferQuestionOperation = (question = {}) => {
  const params = question?.params && typeof question.params === 'object' ? question.params : {};

  // 1. Explicit operation fields
  const explicit = String(
    params.operation ||
      question.operation ||
      question.constraints?.operation ||
      question.family ||
      ''
  )
    .trim()
    .toLowerCase();

  if (explicit === 'subtract' || explicit === 'subtraction' || explicit === '-' || explicit === 'minus') {
    return 'subtract';
  }
  if (explicit === 'add' || explicit === 'addition' || explicit === '+' || explicit === 'plus') {
    return 'add';
  }
  if (explicit === 'multiply' || explicit === 'multiplication' || explicit === '*' || explicit === 'times') {
    return 'multiply';
  }
  if (explicit === 'divide' || explicit === 'division' || explicit === '/') {
    return 'divide';
  }

  // 2. Check formula
  const formula = String(question.answerFormula || '').trim().toLowerCase();
  if (formula.includes('-') && !formula.includes('+')) return 'subtract';
  if (formula.includes('+') && !formula.includes('-')) return 'add';
  if (formula.includes('*')) return 'multiply';
  if (formula.includes('/')) return 'divide';

  // 3. Check stem and question texts
  const stem = [question.question, question.questionText, question.stem]
    .filter(Boolean)
    .join(' ');

  const hasSubWord = SUBTRACTION_WORD_REGEX.test(stem);
  const hasSubSign = MINUS_SIGN_REGEX.test(stem);
  const hasAddWord = ADDITION_WORD_REGEX.test(stem);
  const hasAddSign = PLUS_SIGN_REGEX.test(stem);

  if ((hasSubWord || hasSubSign) && !hasAddWord && !hasAddSign) return 'subtract';
  if ((hasAddWord || hasAddSign) && !hasSubWord && !hasSubSign) return 'add';

  // 4. Check skill focus and learning outcome key
  const context = [question.skillFocus, question.learningOutcomeKey, question.learningOutcome]
    .filter(Boolean)
    .join(' ');

  if (SUBTRACTION_WORD_REGEX.test(context) && !ADDITION_WORD_REGEX.test(context)) {
    return 'subtract';
  }
  if (ADDITION_WORD_REGEX.test(context) && !SUBTRACTION_WORD_REGEX.test(context)) {
    return 'add';
  }

  // 5. Check options vs correctAnswerIndex if options exist
  const a = asInt(params.a, NaN);
  const b = asInt(params.b, NaN);
  if (Number.isInteger(a) && Number.isInteger(b) && Array.isArray(question.options) && question.correctAnswerIndex != null) {
    const correctOpt = Number(question.options[question.correctAnswerIndex]);
    if (Number.isInteger(correctOpt)) {
      if (correctOpt === a - b && correctOpt !== a + b) return 'subtract';
      if (correctOpt === a + b && correctOpt !== a - b) return 'add';
    }
  }

  return null;
};

export const expectedScalarForQuestion = (question = {}) => {
  const params = question.params && typeof question.params === 'object' ? question.params : {};
  const formula = String(question.answerFormula || '').trim();
  if (formula) {
    try {
      const value = compileFormula(formula)(params);
      if (Number.isInteger(value) && value >= 0) return value;
    } catch {
      /* fall through */
    }
  }
  if (Number.isInteger(Number(params.target))) return Number(params.target);
  if (Number.isInteger(Number(params.answer))) return Number(params.answer);
  if (Number.isInteger(Number(question.answer))) return Number(question.answer);
  if (Number.isInteger(Number(question.correctAnswer))) return Number(question.correctAnswer);

  const a = asInt(params.a, NaN);
  const b = asInt(params.b, NaN);
  if (Number.isInteger(a) && Number.isInteger(b)) {
    const op = inferQuestionOperation(question);
    if (op === 'subtract') {
      return a - b;
    }
    if (op === 'add') {
      return a + b;
    }
    if (op === 'multiply') {
      return a * b;
    }
    if (op === 'divide') {
      return b !== 0 ? Math.floor(a / b) : null;
    }
    // If operation cannot be determined at all, do NOT guess and corrupt subtraction!
    console.warn('[expectedScalar] Operation indeterminate for question, skipping assumption:', {
      id: question.id,
      stem: question.question || question.questionText,
      a,
      b
    });
    return null;
  }
  return null;
};
