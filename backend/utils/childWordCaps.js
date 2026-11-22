/**
 * Word caps for text a child reads (decision of 22 Nov 2026): at most 5 words in Grade 1 and at most 8 words
 * in Grades 2 and 3 (question stems, explanations, hints, wrong-answer notes, story sentences). Kindergarten
 * follows Grade 1. Grade 4 and up keep the older, longer limits (stems are set by the complexity bands).
 * `enforced` is false when the grade is unknown, so old limits are only advisory there.
 */
import { parseGradeNumber } from './complexityBands.js';

export const countWords = (s) => String(s ?? '').trim().split(/\s+/).filter(Boolean).length;

export const childWordCaps = (grade) => {
  const n = parseGradeNumber(grade);
  if (!Number.isFinite(n)) return { band: 'unknown', enforced: false, stem: null, story: null, explanation: 16, hint: 12, misconception: 8 };
  if (n <= 1) return { band: 'grade1', enforced: true, stem: 5, story: 5, explanation: 5, hint: 5, misconception: 5 };
  if (n <= 3) return { band: 'grade2to3', enforced: true, stem: 8, story: 8, explanation: 8, hint: 8, misconception: 8 };
  return { band: 'upper', enforced: true, stem: null, story: null, explanation: 16, hint: 12, misconception: 8 };
};

/** Short calm lines used when generated text is missing or too long. Each is 5 words or fewer. */
export const CALM_FALLBACKS = Object.freeze({
  feedbackCorrect: 'Yes.',
  feedbackIncorrect: 'Try again.',
  explanation: 'That is the answer.',
  misconception: 'A common mix-up.',
  wrongOption: 'Not this one.'
});

/** The trimmed text if it is within `maxWords`, otherwise ''. */
export const textWithinWords = (raw, maxWords) => {
  const s = String(raw ?? '').replace(/\s+/g, ' ').trim();
  if (!s) return '';
  return maxWords && countWords(s) > maxWords ? '' : s;
};

/** Praise and prompts the child text must not use (case-insensitive). */
export const FORBIDDEN_CHILD_PHRASES = ['well done', 'great job', 'your turn', 'now you try', 'next one', 'do it on your own'];

/** The text, or '' when it uses a forbidden phrase or an exclamation mark (so a calm fallback is used instead). */
export const calmFeedback = (text) => {
  const s = String(text ?? '').trim();
  const lower = s.toLowerCase();
  return s.includes('!') || FORBIDDEN_CHILD_PHRASES.some((p) => lower.includes(p)) ? '' : s;
};
