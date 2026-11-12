/**
 * Engine coverage: which outcomes the engine fully teaches (so the old way is not used for them) and which are left to the old way.
 * Pure helpers, no database and no AI.
 */

export const MIN_ENGINE_QUESTIONS = 4;

/**
 * An outcome is engine-covered when it has engine items AND at least MIN_ENGINE_QUESTIONS engine questions.
 * `outcomes` is the lesson's outcome texts (0-based index = outcomeIndex). Returns
 * { engineOutcomes: [0-based indices], oldWayOutcomes: [{ outcomeIndex, outcome, reason }] }.
 */
export const splitOutcomeCoverage = (engine, questions, outcomes = []) => {
  const items = Array.isArray(engine?.items) ? engine.items : [];
  const notEngine = Array.isArray(engine?.notEngine) ? engine.notEngine : [];
  const total = outcomes.length || Math.max(
    0,
    ...items.map((i) => Number(i.outcomeIndex) + 1 || 0),
    ...notEngine.map((n) => Number(n.outcomeIndex) + 1 || 0)
  );
  const withItems = new Set(items.map((i) => Number(i.outcomeIndex)));
  const notEngineIdx = new Set(notEngine.map((n) => Number(n.outcomeIndex)));
  const perOutcome = new Map();
  for (const q of Array.isArray(questions) ? questions : []) {
    if (q?.source !== 'engine') continue;
    const oi = Number(q.learningOutcomeIndex);
    if (Number.isFinite(oi)) perOutcome.set(oi, (perOutcome.get(oi) || 0) + 1);
  }
  const engineOutcomes = [];
  const oldWayOutcomes = [];
  for (let idx = 0; idx < total; idx++) {
    const outcome = outcomes[idx] ?? notEngine.find((n) => Number(n.outcomeIndex) === idx)?.outcome ?? items.find((i) => Number(i.outcomeIndex) === idx)?.outcome ?? '';
    const count = perOutcome.get(idx + 1) || 0;
    if (withItems.has(idx) && !notEngineIdx.has(idx) && count >= MIN_ENGINE_QUESTIONS) {
      engineOutcomes.push(idx);
    } else if (notEngineIdx.has(idx) || !withItems.has(idx)) {
      oldWayOutcomes.push({ outcomeIndex: idx, outcome, reason: 'The engine cannot teach this outcome' });
    } else {
      oldWayOutcomes.push({ outcomeIndex: idx, outcome, reason: `The engine has items but only ${count} quiz question(s) (needs ${MIN_ENGINE_QUESTIONS})` });
    }
  }
  return { engineOutcomes, oldWayOutcomes };
};

/**
 * Visual policy once the engine has taken over:
 *  - questions of engine-covered outcomes (and engine questions) lose any `diagram` and `diagramBriefId`;
 *  - when the engine covers every outcome (engineOnly), there are no teaching briefs and no diagram blocks (text blocks stay);
 *  - question briefs whose question is gone are dropped.
 * Never mutates the input.
 */
export const applyEngineVisualPolicy = ({ visualBriefs = [], contentBlocks = [], questions = [] }, { engineOnly = false, coveredIndices = [] } = {}) => {
  const covered = new Set(coveredIndices.map((i) => Number(i) + 1));
  const cleanQuestions = (questions || []).map((q) => {
    if (!q || (q.source !== 'engine' && !covered.has(Number(q.learningOutcomeIndex)))) return q;
    const { diagram: _diagram, diagramBriefId: _briefId, ...rest } = q;
    return rest;
  });
  const questionIds = new Set(cleanQuestions.map((q) => q?.id).filter(Boolean));
  const briefs = engineOnly
    ? []
    : (visualBriefs || []).filter((b) => b?.scope !== 'question' || questionIds.has(b.questionId));
  const blocks = engineOnly ? (contentBlocks || []).filter((b) => b?.type !== 'diagram') : contentBlocks || [];
  return { visualBriefs: briefs, contentBlocks: blocks, questions: cleanQuestions };
};
