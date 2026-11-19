/**
 * Four-parameter Bayesian Knowledge Tracing (BKT-lite).
 * Deterministic; no LLM. Twin pairs are one observation with a pair likelihood.
 *
 * Defaults (Nov 2026 retune): pT 0.3 → 0.1 and pL0 0.3 → 0.15. With pT 0.3,
 * two correct answers reached 0.95 and an all-wrong learner never fell below
 * 0.34. Published fits for primary maths sit around pT 0.05–0.15.
 */
export const BKT_DEFAULTS = Object.freeze({
  pL0: 0.15,
  pT: 0.1,
  pS: 0.1,
  pG: 0.2
});

/** Mastery needs high confidence AND enough evidence (numeric items converge fast). */
export const BKT_MASTERY = Object.freeze({
  pKnow: 0.95,
  minObservations: 4
});

/** p(Know) at or above this, short of mastery, reads as "developing". */
export const BKT_DEVELOPING = 0.6;

/**
 * Phases that are not independent evidence. A retry comes right after the
 * child saw the correction (sometimes the same item), so it can't tell
 * knowing from remembering the answer just shown.
 */
export const NON_EVIDENCE_PHASES = Object.freeze(['retry', 'guided']);

// Answers given with a grown-up helping (assisted) are not evidence either.
export const isEvidenceAttempt = (a) => !NON_EVIDENCE_PHASES.includes(a?.phase) && a?.assisted !== true;

/**
 * Chance of a correct answer without knowing the skill, by item format.
 * Falls back to the skill's pG when the format is unknown (old rows).
 */
export const guessForAttempt = (a, fallbackG = BKT_DEFAULTS.pG) => {
  switch (a?.interactionType) {
    case 'numeric_entry':
      return 0.05;
    case 'drag_to_target':
      return 0.1;
    case 'matching_pairs':
      return 0.1;
    case 'engine_step':
      return 0.1;
    case 'multiple_choice':
    case 'odd_one_out': {
      const n = Number(a.optionCount);
      return Number.isInteger(n) && n >= 2 ? 1 / n : fallbackG;
    }
    default:
      return fallbackG;
  }
};

/** Young children mistype on a keypad; slips are likelier than on a tap. */
export const slipForAttempt = (a, fallbackS = BKT_DEFAULTS.pS) =>
  a?.interactionType === 'numeric_entry' ? Math.max(fallbackS, 0.15) : fallbackS;

/**
 * Evidence ceiling. With a learning chance per answer, p(Know) drifts toward 1 with volume even at
 * chance-level accuracy (play-test: 32% right reached 0.99 after 84 answers). Once there are enough
 * observations, p(Know) cannot sit far above the recent hit rate.
 */
export const BKT_CEILING = Object.freeze({ window: 10, minObservations: 8, margin: 0.15 });

export const isBktMastered = (pKnow, observations) =>
  Number(pKnow) >= BKT_MASTERY.pKnow && Number(observations) >= BKT_MASTERY.minObservations;

/**
 * Status from BKT, with the fail-streak alarm kept as an override:
 * 2+ consecutive misses → scaffolding, whatever p(Know) says.
 * One slip on a known skill no longer drops it straight to "struggling".
 */
export const statusFromBkt = ({ correct, consecutiveFails = 0, pKnow, observations }) => {
  if (!correct && consecutiveFails >= 2) return 'scaffolding';
  if (isBktMastered(pKnow, observations)) return 'mastered';
  if (Number(pKnow) >= BKT_DEVELOPING) return 'developing';
  return correct ? 'developing' : 'struggling';
};

const clamp01 = (p) => Math.min(1 - 1e-9, Math.max(1e-9, Number(p) || 0));

const posteriorThenLearn = (pL, likeKnow, likeUnk, pT) => {
  const pK = clamp01(pL);
  const pU = 1 - pK;
  const pObs = pK * likeKnow + pU * likeUnk;
  const posterior = pObs <= 0 ? pK : (pK * likeKnow) / pObs;
  return clamp01(posterior + (1 - posterior) * pT);
};

/** Single attempt: observe correct/incorrect, then apply P(T). */
export const updateAfterObservation = (pL, correct, { pS, pG, pT } = BKT_DEFAULTS) => {
  const S = clamp01(pS);
  const G = clamp01(pG);
  if (correct) {
    return posteriorThenLearn(pL, 1 - S, G, pT);
  }
  return posteriorThenLearn(pL, S, 1 - G, pT);
};

/**
 * Complete twin pair as one opportunity.
 * Consistent both-correct / both-wrong is stronger than a single attempt
 * (likelihood is the product). Inconsistency is the slip/guess diagnostic.
 */
export const updateAfterTwinPair = (
  pL,
  originalCorrect,
  twistCorrect,
  { pS, pG, pT } = BKT_DEFAULTS
) => {
  const S = clamp01(pS);
  const G = clamp01(pG);
  let likeK;
  let likeU;
  if (originalCorrect && twistCorrect) {
    likeK = (1 - S) * (1 - S);
    likeU = G * G;
  } else if (!originalCorrect && !twistCorrect) {
    likeK = S * S;
    likeU = (1 - G) * (1 - G);
  } else {
    likeK = 2 * S * (1 - S);
    likeU = 2 * G * (1 - G);
  }
  return posteriorThenLearn(pL, likeK, likeU, pT);
};

const pairCorrectness = (a, b) => {
  const orig = a.twinRole === 'twist' ? b : a;
  const twist = a.twinRole === 'twist' ? a : b;
  return { originalCorrect: !!orig.correct, twistCorrect: !!twist.correct, orig, twist };
};

/**
 * Replay attempts oldest-first. A completed twin pair is one update (unless
 * it was triggered by a wrong answer: then both are singles);
 * unpaired attempts (including an original waiting for its twist) are singles.
 * Retry-phase attempts are skipped (not evidence). Guess and slip come from
 * each attempt's format when it is known, else from the skill's params.
 */
export const replayBkt = (attemptsOldestFirst, params = BKT_DEFAULTS) => {
  const pL0 = clamp01(params.pL0 ?? BKT_DEFAULTS.pL0);
  const pT = clamp01(params.pT ?? BKT_DEFAULTS.pT);
  const pS = clamp01(params.pS ?? BKT_DEFAULTS.pS);
  const pG = clamp01(params.pG ?? BKT_DEFAULTS.pG);

  const list = (Array.isArray(attemptsOldestFirst) ? attemptsOldestFirst : []).filter(
    isEvidenceAttempt
  );
  const byPair = new Map();
  for (const a of list) {
    if (!a?.twinPairId) continue;
    if (!byPair.has(a.twinPairId)) byPair.set(a.twinPairId, []);
    byPair.get(a.twinPairId).push(a);
  }

  const consumed = new Set();
  let pL = pL0;
  let n = 0;
  const outcomes = []; // 1 right, 0 wrong, 0.5 split twin pair, per observation

  for (const a of list) {
    if (consumed.has(a.id || a)) continue;
    const pairId = a.twinPairId;
    const mates = pairId ? byPair.get(pairId) || [] : [];
    // A twin triggered by a wrong original is answered after the child saw the
    // correction, so learning may have happened in between: score the two as
    // separate observations (pT applied between them), not one joint pair.
    const afterFeedback = mates.some((m) => m?.twinTriggerReason === 'incorrect');
    if (pairId && mates.length >= 2 && !afterFeedback) {
      const [first, second] = mates;
      consumed.add(first.id || first);
      consumed.add(second.id || second);
      const { originalCorrect, twistCorrect, orig } = pairCorrectness(first, second);
      pL = updateAfterTwinPair(pL, originalCorrect, twistCorrect, {
        pT,
        pS: slipForAttempt(orig, pS),
        pG: guessForAttempt(orig, pG)
      });
      n += 1;
      outcomes.push(originalCorrect && twistCorrect ? 1 : !originalCorrect && !twistCorrect ? 0 : 0.5);
      continue;
    }
    consumed.add(a.id || a);
    pL = updateAfterObservation(pL, !!a.correct, {
      pT,
      pS: slipForAttempt(a, pS),
      pG: guessForAttempt(a, pG)
    });
    n += 1;
    outcomes.push(a.correct ? 1 : 0);
  }

  if (outcomes.length >= BKT_CEILING.minObservations) {
    const recent = outcomes.slice(-BKT_CEILING.window);
    const rate = recent.reduce((x, y) => x + y, 0) / recent.length;
    pL = Math.min(pL, clamp01(rate + BKT_CEILING.margin));
  }

  return { pKnow: pL, observations: n, params: { pL0, pT, pS, pG } };
};
