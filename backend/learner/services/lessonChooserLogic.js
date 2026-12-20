import { outcomeKey } from '../../utils/outcomeKey.js';

const gradeNumber = (grade) => {
  const text = String(grade ?? '').trim();
  return text.toLowerCase() === 'k' ? 0 : Number.parseInt(text, 10);
};

export const sortPublishedGrades = (grades = []) =>
  [...new Set(grades.map((grade) => String(grade ?? '').trim()).filter(Boolean))]
    .sort((a, b) => gradeNumber(a) - gradeNumber(b));

export const outcomeKeysForLesson = (lesson) => [
  ...new Set([
    ...(lesson?.quiz?.questions || []).map((question) => question.learningOutcomeKey),
    ...(lesson?.learningObjectives || []).map((objective) => outcomeKey(objective))
  ].filter(Boolean))
];

export const lessonIsMastered = (learningOutcomeKeys = [], masteryByKey = new Map()) =>
  learningOutcomeKeys.length > 0 &&
  learningOutcomeKeys.every((key) => masteryByKey.get(key)?.status === 'mastered');

// Card level for the finishing moments, derived only from existing data: 0 = not learned yet, 1 = Learned (lesson completed),
// 5 = Mastered (every outcome mastered). The middle levels (2 to 4) depend on time and are not derived here.
export const lessonLevel = (completed, learningOutcomeKeys = [], masteryByKey = new Map()) => {
  if (lessonIsMastered(learningOutcomeKeys, masteryByKey)) return 5;
  return completed ? 1 : 0;
};

export const isSupportedLessonQuestion = (question) =>
  Number.isInteger(question?.correctAnswerIndex) ||
  ['string', 'number', 'boolean'].includes(typeof question?.correctAnswer) ||
  Array.isArray(question?.correctPairs);

const normalizedAnswer = (value) => String(value ?? '').trim().toLowerCase().replace(/\s+/g, ' ');

const normalizePairs = (pairs) =>
  JSON.stringify(
    pairs
      .filter((pair) => Array.isArray(pair) && pair.length === 2)
      .map((pair) => [Number(pair[0]), Number(pair[1])])
      .sort((a, b) => a[0] - b[0] || a[1] - b[1])
  );

export const lessonAnswerIsCorrect = (question, response) => {
  if (Number.isInteger(question?.correctAnswerIndex)) {
    return Number(response?.optionIndex) === question.correctAnswerIndex;
  }
  if (Array.isArray(question?.correctPairs)) {
    return Array.isArray(response?.pairs) &&
      normalizePairs(response.pairs) === normalizePairs(question.correctPairs);
  }

  const expected = question?.correctAnswer;
  const answer = response?.value;
  if (typeof expected === 'number') {
    const submitted = Number(answer);
    return Number.isFinite(submitted) && submitted === expected;
  }
  if (typeof expected === 'boolean') {
    return String(answer).trim().toLowerCase() === String(expected);
  }
  if (typeof expected === 'string') {
    return normalizedAnswer(answer) === normalizedAnswer(expected);
  }
  return false;
};
