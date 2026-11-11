/**
 * Learner hints (help ladder step 1): a short nudge toward the method, never the
 * answer. Generated content may carry a `hint`; anything unusable is dropped so the
 * learner simply sees no hint button.
 */
export const MAX_HINT_CHARS = 110;

const norm = (s) =>
  String(s ?? '')
    .toLowerCase()
    .replace(/[.,;:!?()"']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const correctAnswerTexts = (q = {}) => {
  const out = [];
  const opts = Array.isArray(q.options) ? q.options : [];
  const idx = Number(q.correctAnswerIndex);
  if (Number.isInteger(idx) && typeof opts[idx] === 'string') out.push(opts[idx]);
  return out.map(norm).filter((t) => t.length >= 1);
};

/** Returns a clean hint string, or null when missing, too long, or it gives the answer away. */
export const cleanHint = (rawHint, question = {}) => {
  const hint = String(rawHint ?? '').replace(/\s+/g, ' ').trim();
  if (!hint || hint.length > MAX_HINT_CHARS) return null;
  const text = ` ${norm(hint)} `;
  for (const answer of correctAnswerTexts(question)) {
    if (text.includes(` ${answer} `)) return null;
  }
  return hint;
};
