/**
 * Engine quiz questions: turns the practice pools from the engine plan into numeric-entry questions.
 * Pure (no database, no AI). The answer comes from the method itself (method.answer) and is stored as
 * params.target with answerFormula 'target', so the existing server grading computes the same value.
 */
import { METHOD_BY_ID } from './methods/index.js';
import { outcomeKey } from '../utils/outcomeKey.js';

const DIFFICULTY_BY_LEVEL = { easy: 'easy', medium: 'intermediate', hard: 'advanced' };

/** Question stem by method; null when we cannot phrase it confidently. */
const stemFor = (method, n) => {
  if (method.id === 'count_up_missing') return `${n.a} + ? = ${n.b}`;
  if (method.id === 'skip_count') {
    return `Start at ${n.a}. Count on in ${n.b}s, ${n.count} times. Where do you land?`;
  }
  if (method.id === 'add_three') return `${n.a} + ${n.b} + ${n.c} = ?`;
  if (method.op === 'add') return `${n.a} + ${n.b} = ?`;
  if (method.op === 'sub') return `${n.a} − ${n.b} = ?`;
  return null;
};

const explanationFor = (method, n, answer) => {
  if (method.id === 'count_up_missing') return `Count up from ${n.a} to ${n.b}: the missing number is ${answer}.`;
  if (method.id === 'skip_count') return `Count on in ${n.b}s from ${n.a}, ${n.count} times, to land on ${answer}.`;
  if (method.id === 'add_three') return `${n.a} + ${n.b} + ${n.c} = ${answer}.`;
  if (method.op === 'add') return `${n.a} + ${n.b} = ${answer}.`;
  return `${n.a} − ${n.b} = ${answer}.`;
};

/** Build one engine numeric_entry question, or null when the numbers do not make a safe question. */
const buildQuestion = (method, n, { outcomeIndex, outcome, level, id, gradeNumber }) => {
  if (!n || !method.isValid(n, gradeNumber)) return null;
  const stem = stemFor(method, n);
  const answer = method.answer(n);
  if (!stem || !Number.isInteger(answer) || answer < 0) return null;
  const params = { target: answer, a: n.a, b: n.b, ...(n.count !== undefined ? { count: n.count } : {}), ...(n.c !== undefined ? { c: n.c } : {}) };
  return numericEntryQuestion({
    id, stem, params, outcomeIndex, outcome, difficulty: DIFFICULTY_BY_LEVEL[level] || 'intermediate',
    explanation: explanationFor(method, n, answer), extra: { engineMethod: method.id }
  });
};

/** The shared shape of an engine numeric_entry question (graded from params.target with answerFormula 'target'). */
export const numericEntryQuestion = ({ id, stem, params, outcomeIndex, outcome, difficulty, explanation, extra = {} }) => ({
  id,
  question: stem,
  questionText: stem,
  type: 'numeric-entry',
  interactionType: 'numeric_entry',
  activity: 'numeric_entry',
  options: [],
  correctAnswerIndex: 0,
  params,
  answerFormula: 'target',
  learningOutcomeIndex: outcomeIndex + 1,
  learningOutcomeKey: outcomeKey(outcome),
  skillFocus: outcome,
  difficulty,
  bloomLevel: 'apply',
  modality: 'practice',
  source: 'engine',
  ...extra,
  explanation
});

/** One numeric_entry question per pool set. Never throws; unknown methods and bad sets are skipped. */
export const buildEngineQuizQuestions = (engine, { gradeNumber } = {}) => {
  const out = [];
  const pools = engine?.pools && typeof engine.pools === 'object' ? Object.values(engine.pools) : [];
  for (const pool of pools) {
    try {
      const method = METHOD_BY_ID.get(pool?.method);
      if (!method || !Array.isArray(pool.sets)) continue;
      pool.sets.forEach((set, k) => {
        const q = buildQuestion(method, set?.numbers, {
          outcomeIndex: pool.outcomeIndex,
          outcome: pool.outcome,
          level: set?.level,
          id: `engine-q-${pool.outcomeIndex + 1}-${k + 1}`,
          gradeNumber
        });
        if (q) out.push(q);
      });
    } catch {
      /* skip this pool */
    }
  }
  return out;
};

const DIFFICULTY_TO_LEVEL = { easy: 'easy', intermediate: 'medium', advanced: 'hard' };

/** A twin of an engine question: same method and outcome, different numbers. Returns { ok, question } or { ok:false, reason }. */
export const twistEngineQuestion = (question = {}, { gradeNumber, random = Math.random } = {}) => {
  try {
    const method = METHOD_BY_ID.get(question?.engineMethod);
    if (!method) return { ok: false, reason: 'unknown engine method' };
    const p = question.params || {};
    const same = (n) => n.a === p.a && n.b === p.b && n.count === p.count && n.c === p.c;
    const grade = Number(gradeNumber);
    for (let i = 0; i < 20; i++) {
      const n = method.random(grade, random);
      if (!n || same(n)) continue;
      const q = buildQuestion(method, n, {
        outcomeIndex: Number(question.learningOutcomeIndex) - 1,
        outcome: question.skillFocus,
        level: DIFFICULTY_TO_LEVEL[question.difficulty],
        id: question.id,
        gradeNumber: grade
      });
      if (!q) continue;
      return { ok: true, question: { ...q, id: question.id, learningOutcomeKey: question.learningOutcomeKey ?? q.learningOutcomeKey, learningOutcomeIndex: question.learningOutcomeIndex, difficulty: question.difficulty ?? q.difficulty } };
    }
    return { ok: false, reason: 'no alternative numbers' };
  } catch (err) {
    return { ok: false, reason: err?.message || 'twist failed' };
  }
};
