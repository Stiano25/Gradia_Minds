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
  if (method.op === 'add') return `${n.a} + ${n.b} = ?`;
  if (method.op === 'sub') return `${n.a} − ${n.b} = ?`;
  return null;
};

const explanationFor = (method, n, answer) => {
  if (method.id === 'count_up_missing') return `Count up from ${n.a} to ${n.b}: the missing number is ${answer}.`;
  if (method.id === 'skip_count') return `Count on in ${n.b}s from ${n.a}, ${n.count} times, to land on ${answer}.`;
  if (method.op === 'add') return `${n.a} + ${n.b} = ${answer}.`;
  return `${n.a} − ${n.b} = ${answer}.`;
};

/** One numeric_entry question per pool set. Never throws; unknown methods and bad sets are skipped. */
export const buildEngineQuizQuestions = (engine, { gradeNumber } = {}) => {
  const out = [];
  const pools = engine?.pools && typeof engine.pools === 'object' ? Object.values(engine.pools) : [];
  for (const pool of pools) {
    try {
      const method = METHOD_BY_ID.get(pool?.method);
      if (!method || !Array.isArray(pool.sets)) continue;
      pool.sets.forEach((set, k) => {
        const n = set?.numbers;
        if (!n || !method.isValid(n, gradeNumber)) return;
        const stem = stemFor(method, n);
        const answer = method.answer(n);
        if (!stem || !Number.isInteger(answer) || answer < 0) return;
        const params = { target: answer, a: n.a, b: n.b, ...(n.count !== undefined ? { count: n.count } : {}) };
        out.push({
          id: `engine-q-${pool.outcomeIndex + 1}-${k + 1}`,
          question: stem,
          questionText: stem,
          type: 'numeric-entry',
          interactionType: 'numeric_entry',
          activity: 'numeric_entry',
          options: [],
          correctAnswerIndex: 0,
          params,
          answerFormula: 'target',
          learningOutcomeIndex: pool.outcomeIndex + 1,
          learningOutcomeKey: outcomeKey(pool.outcome),
          skillFocus: pool.outcome,
          difficulty: DIFFICULTY_BY_LEVEL[set.level] || 'intermediate',
          bloomLevel: 'apply',
          modality: 'practice',
          source: 'engine',
          engineMethod: method.id,
          explanation: explanationFor(method, n, answer)
        });
      });
    } catch {
      /* skip this pool */
    }
  }
  return out;
};
