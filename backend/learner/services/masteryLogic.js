// Pure mastery logic. No database access and no Date.now() in here: the current
// time is passed in as `now`. These functions turn saved learner_node_answers
// rows into a per-node level summary, recomputed fresh on every read.

import { masteryConfig as defaultConfig } from '../../config/mastery.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const HARDER_BANDS = new Set(['standard', 'exam']);

const toMs = (value) => (value instanceof Date ? value.getTime() : new Date(value).getTime());

const cmpStr = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

/**
 * The effective time of one answer: min(answered_at, received_at). A device
 * clock set forward must not fake spacing, so we never trust a future
 * answered_at over the server's received_at.
 */
export function effectiveAnswerTime(row) {
  return Math.min(toMs(row.answered_at), toMs(row.received_at));
}

/**
 * One standard BKT step: update the estimate for a right (correct === true) or
 * wrong answer using pSlip and pGuess, then apply pLearn. Kept as its own small
 * function so it can be tested on its own.
 */
export function bktUpdate(estimate, correct, config = defaultConfig) {
  const { pSlip, pGuess, pLearn } = config.bkt;
  const p = Math.max(0, Math.min(1, estimate));
  let posterior;
  if (correct) {
    posterior = (p * (1 - pSlip)) / (p * (1 - pSlip) + (1 - p) * pGuess);
  } else {
    posterior = (p * pSlip) / (p * pSlip + (1 - p) * (1 - pGuess));
  }
  return posterior + (1 - posterior) * pLearn;
}

/**
 * Apply evidence with a weight: weight 1 is a full BKT step, weight 0.5 moves
 * half way from the old estimate to the updated one ("half evidence").
 */
export function applyEvidence(estimate, correct, weight, config = defaultConfig) {
  if (weight <= 0) return estimate;
  const target = bktUpdate(estimate, correct, config);
  if (weight >= 1) return target;
  return estimate + weight * (target - estimate);
}

// One showing of a question = same session, question, phase, slot and round.
const showingKeyOf = (row) =>
  `${row.session_id}\u0000${row.question_id}\u0000${row.phase}\u0000${row.slot}\u0000${row.round_number ?? null}`;

/**
 * Decide how one record counts. Returns 'first-try' (the first correct/wrong of
 * its showing), 'hinted-correct' (a later correct after a wrong first try, only
 * once per showing) or 'ignore'. wrong_form counts for nothing and never marks a
 * showing.
 */
function classifyEvidence(showings, row) {
  const result = row.result;
  if (result !== 'correct' && result !== 'wrong') return 'ignore';
  const key = showingKeyOf(row);
  let showing = showings.get(key);
  if (!showing) {
    showing = { firstTry: null, hintedCounted: false };
    showings.set(key, showing);
  }
  if (showing.firstTry === null) {
    showing.firstTry = result;
    return 'first-try';
  }
  if (result === 'correct' && showing.firstTry === 'wrong' && !showing.hintedCounted) {
    showing.hintedCounted = true;
    return 'hinted-correct';
  }
  return 'ignore';
}

function createNodeState(config) {
  return {
    estimate: config.bkt.pInit,
    level: 0,
    needsRefresh: false,
    learnedAt: null,
    nextCheckAt: null,
    lastSeenAt: null,
    nodeAnswers: 0,
    stuckAnswerCount: 0,
    checksRight: 0,
    checksWrong: 0,
    wrongInARow: 0,
    levelProgress: 0,
    masteredGap: null,
    missStreak: 0,
    refreshBeganAt: null,
    sittings: new Map(), // session_id -> { roundCount, harderRight, startedAt }
    plainRight: 0,
    plainWrong: 0,
    wordRight: 0,
    wordWrong: 0,
    recentWrongFirstTries: []
  };
}

function sortRows(rows) {
  const withTime = rows.map((row) => ({
    row,
    t: effectiveAnswerTime(row),
    r: toMs(row.received_at)
  }));
  withTime.sort((a, b) => {
    if (a.t !== b.t) return a.t - b.t;
    if (a.r !== b.r) return a.r - b.r;
    return cmpStr(String(a.row.id ?? ''), String(b.row.id ?? ''));
  });
  return withTime.map((entry) => entry.row);
}

function gapDaysFor(state, config) {
  if (state.level === 5) {
    const gap = state.masteredGap ?? config.levels[5].gapDays;
    state.masteredGap = Math.min(gap * config.levels[5].gapGrowth, config.levels[5].maxGapDays);
    return gap;
  }
  return config.levels[state.level].gapDays;
}

function getSitting(state, sessionId, t) {
  let sitting = state.sittings.get(sessionId);
  if (!sitting) {
    sitting = { roundCount: 0, harderRight: 0, startedAt: t };
    state.sittings.set(sessionId, sitting);
  }
  return sitting;
}

function checkLearned(state, t, config, sitting) {
  if (state.level !== 0 && !state.needsRefresh) return;
  // Only a sitting whose first counted node answer came after Needs refresh
  // began can clear it; a sitting already running then cannot.
  if (state.needsRefresh && state.refreshBeganAt != null && sitting.startedAt <= state.refreshBeganAt) return;
  if (state.estimate < config.learned.minEstimate) return;
  if (sitting.roundCount < config.learned.minPracticeAnswers) return;
  if (sitting.harderRight < config.learned.minHarderBandRight) return;

  state.level = 1;
  state.needsRefresh = false;
  state.refreshBeganAt = null;
  state.learnedAt = t;
  state.nextCheckAt = t + config.levels[1].gapDays * DAY_MS;
  state.wrongInARow = 0;
  state.levelProgress = 0;
  state.masteredGap = null;
}

function processNodeAnswer(state, row, evidence, t, config) {
  const result = row.result; // 'correct' | 'wrong'

  if (evidence === 'hinted-correct') {
    // A later correct after a wrong first try in the same showing: half evidence.
    state.estimate = applyEvidence(state.estimate, true, config.hintedCorrectWeight, config);
    state.lastSeenAt = t;
    return;
  }

  // Effective first try on a node question: a counted answer.
  state.nodeAnswers += 1;
  state.stuckAnswerCount += 1;

  if (result === 'wrong') {
    state.missStreak += 1;
    state.recentWrongFirstTries.push({
      mistakeId: row.mistake_id ?? null,
      failingStepId: row.failing_step_id ?? null
    });
    if (state.recentWrongFirstTries.length > config.recentMistakesLimit) {
      state.recentWrongFirstTries.shift();
    }
  } else {
    state.missStreak = 0;
  }

  if (row.is_word_question === true) {
    if (result === 'correct') state.wordRight += 1;
    else state.wordWrong += 1;
  } else if (row.is_word_question === false) {
    if (result === 'correct') state.plainRight += 1;
    else state.plainWrong += 1;
  }

  const weight = result === 'correct' && row.phase === 'we_do' ? config.weDoCorrectWeight : 1;
  state.estimate = applyEvidence(state.estimate, result === 'correct', weight, config);
  state.lastSeenAt = t;

  // The Learned rule only counts effective first tries with phase `round`, and
  // only within the same sitting (session_id).
  const sitting = getSitting(state, row.session_id, t);
  if (row.phase === 'round') {
    sitting.roundCount += 1;
    if (result === 'correct' && HARDER_BANDS.has(row.band)) sitting.harderRight += 1;
  }

  checkLearned(state, t, config, sitting);
}

function processRightDueCheck(state, t, config) {
  state.checksRight += 1;
  state.wrongInARow = 0;

  if (state.needsRefresh) {
    // Only re-learning the lesson clears Needs refresh; a right check does not.
    state.nextCheckAt = t + gapDaysFor(state, config) * DAY_MS;
    return;
  }

  state.levelProgress += 1;
  const checksToRise = config.levels[state.level].checksToRise;
  if (state.level < 5 && state.levelProgress >= checksToRise) {
    state.level += 1;
    state.levelProgress = 0;
    if (state.level === 5) state.masteredGap = config.levels[5].gapDays;
  }
  state.nextCheckAt = t + gapDaysFor(state, config) * DAY_MS;
}

function processWrongCheck(state, t, config) {
  state.checksWrong += 1;
  state.wrongInARow += 1;
  if (!state.needsRefresh && state.wrongInARow >= config.wrongChecksForRefresh) {
    state.needsRefresh = true;
    state.refreshBeganAt = t;
    // Clear every sitting's counters so only answers after this moment count.
    for (const sitting of state.sittings.values()) {
      sitting.roundCount = 0;
      sitting.harderRight = 0;
    }
    state.stuckAnswerCount = 0; // "since Needs refresh began"
  }
  state.level = Math.max(1, state.level - 1);
  state.levelProgress = 0;
  state.nextCheckAt = t + config.wrongCheckRetryDays * DAY_MS;
}

function processReviewAnswer(state, row, evidence, t, config) {
  // Reviews are checks on a node at level 1 or above; before that they are
  // ignored (a review answer alone never marks a node started).
  if (state.level < 1) return;

  const result = row.result; // 'correct' | 'wrong'

  if (evidence === 'hinted-correct') {
    // Hinted correct check: counts half (estimate only), does not move the level.
    state.estimate = applyEvidence(state.estimate, true, config.hintedCorrectWeight, config);
    state.lastSeenAt = t;
    return;
  }

  if (result === 'correct') {
    const due = t >= state.nextCheckAt;
    if (!due) return; // right before it is due changes nothing (stops cramming)
    state.estimate = applyEvidence(state.estimate, true, 1, config);
    state.lastSeenAt = t;
    processRightDueCheck(state, t, config);
  } else {
    // A wrong check counts whenever it happens.
    state.estimate = applyEvidence(state.estimate, false, 1, config);
    state.lastSeenAt = t;
    processWrongCheck(state, t, config);
  }
}

function applyFade(state, nowMs, config) {
  if (state.lastSeenAt == null) return;
  const elapsed = nowMs - state.lastSeenAt;
  if (elapsed <= 0) return;
  const periods = Math.floor(elapsed / DAY_MS / config.fade.afterDays);
  if (periods <= 0) return;

  // Fade never raises an estimate: only lower it (and never below pInit).
  if (state.estimate > config.bkt.pInit) {
    state.estimate = Math.max(config.bkt.pInit, state.estimate - periods * config.fade.amount);
  }

  if (state.nextCheckAt != null) {
    const cap = state.lastSeenAt + config.fade.afterDays * DAY_MS;
    if (state.nextCheckAt > cap) state.nextCheckAt = cap;
  }
}

function computeStuck(state, config) {
  if (state.level >= 1 && !state.needsRefresh) return { stuck: false, stuckReason: null };
  if (state.missStreak >= config.stuck.missesInARow) return { stuck: true, stuckReason: 'misses_in_a_row' };
  if (state.stuckAnswerCount >= config.stuck.maxNodeAnswers) return { stuck: true, stuckReason: 'many_answers' };
  return { stuck: false, stuckReason: null };
}

function buildRecentMistakes(list) {
  const counts = new Map();
  for (const item of list) {
    // Leave out mistakes with neither a mistake id nor a failing step.
    if (item.mistakeId == null && item.failingStepId == null) continue;
    const key = `${item.mistakeId ?? ''}\u0000${item.failingStepId ?? ''}`;
    const existing = counts.get(key);
    counts.set(key, {
      mistakeId: item.mistakeId,
      failingStepId: item.failingStepId,
      count: (existing ? existing.count : 0) + 1
    });
  }

  return [...counts.values()]
    .sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      const byMistake = cmpStr(a.mistakeId ?? '', b.mistakeId ?? '');
      if (byMistake !== 0) return byMistake;
      return cmpStr(a.failingStepId ?? '', b.failingStepId ?? '');
    })
    .map(({ mistakeId, failingStepId, count }) => {
      const entry = { count };
      if (mistakeId != null) entry.mistakeId = mistakeId;
      if (failingStepId != null) entry.failingStepId = failingStepId;
      return entry;
    });
}

function isoOrNull(ms) {
  return ms == null ? null : new Date(ms).toISOString();
}

function buildSummary(nodeId, state, probeCounts, config) {
  const stuck = computeStuck(state, config);
  return {
    level: state.level,
    needsRefresh: state.needsRefresh,
    stuck: stuck.stuck,
    stuckReason: stuck.stuckReason,
    estimate: state.estimate,
    learnedAt: isoOrNull(state.learnedAt),
    nextCheckAt: isoOrNull(state.nextCheckAt),
    lastSeenAt: isoOrNull(state.lastSeenAt),
    nodeAnswers: state.nodeAnswers,
    checksRight: state.checksRight,
    checksWrong: state.checksWrong,
    recentMistakes: buildRecentMistakes(state.recentWrongFirstTries),
    plainRight: state.plainRight,
    plainWrong: state.plainWrong,
    wordRight: state.wordRight,
    wordWrong: state.wordWrong,
    probe: probeCounts.get(nodeId) || { asked: 0, firstTryRight: 0 }
  };
}

/**
 * The first-try row of every showing, over lesson and review answers (never probes
 * or the i_do taps), in time order. A 'close' answer comes back as 'wrong'. Same
 * "first try of a showing" rule as mastery. For reports.
 */
export function firstTryRows(rows) {
  const showings = new Map();
  const first = [];
  for (const stored of sortRows(rows || [])) {
    const row = stored.result === 'close' ? { ...stored, result: 'wrong' } : stored;
    if (row.slot === 'probe' || row.phase === 'i_do') continue;
    if (classifyEvidence(showings, row) === 'first-try') first.push(row);
  }
  return first;
}

/** First-try right and total per node (see firstTryRows). For reports. */
export function firstTryScores(rows) {
  const scores = new Map();
  for (const row of firstTryRows(rows)) {
    const score = scores.get(row.node_id) || { correct: 0, total: 0 };
    score.total += 1;
    if (row.result === 'correct') score.correct += 1;
    scores.set(row.node_id, score);
  }
  return scores;
}

/**
 * Compute a per-node mastery summary from raw learner_node_answers rows.
 * Returns { [nodeId]: summary }. Pure: no database, no clock; `now` is passed in.
 */
export function computeNodeSummaries(rows, { now, config = defaultConfig } = {}) {
  const nowMs = now instanceof Date ? now.getTime() : toMs(now);

  const nodes = new Map();
  const probeCounts = new Map();
  const showings = new Map();

  for (const stored of sortRows(rows || [])) {
    // A 'close' answer (one small slip from right) counts as a miss in mastery; reports show it apart.
    const row = stored.result === 'close' ? { ...stored, result: 'wrong' } : stored;
    // An answer with an effective time after now counts at now, never dropped.
    let t = effectiveAnswerTime(row);
    if (t > nowMs) t = nowMs;

    const evidence = classifyEvidence(showings, row);
    if (evidence === 'ignore') continue;

    const slot = row.slot;
    const result = row.result;

    if (slot === 'probe') {
      // Probes never change a level and never mark a node started; they only
      // feed the background "level check guess" in the summary.
      if (evidence === 'first-try') {
        const probe = probeCounts.get(row.node_id) || { asked: 0, firstTryRight: 0 };
        probe.asked += 1;
        if (result === 'correct') probe.firstTryRight += 1;
        probeCounts.set(row.node_id, probe);
      }
      continue;
    }

    if (slot === 'node') {
      let state = nodes.get(row.node_id);
      if (!state) {
        state = createNodeState(config);
        nodes.set(row.node_id, state);
      }
      // i_do taps (multiple choice) mark the node started but never change the estimate.
      if (row.phase !== 'i_do') {
        processNodeAnswer(state, row, evidence, t, config);
      }
    } else if (slot === 'review') {
      const state = nodes.get(row.node_id);
      if (state) processReviewAnswer(state, row, evidence, t, config);
    }
  }

  const summaries = {};
  for (const [nodeId, state] of nodes) {
    applyFade(state, nowMs, config);
    summaries[nodeId] = buildSummary(nodeId, state, probeCounts, config);
  }
  return summaries;
}

/**
 * The public, learner-safe shape: only what the recommender and Learn area may
 * see. Nothing about the schedule or estimate ever leaves this.
 */
export function toNodeLevels(summaries) {
  const out = {};
  for (const [nodeId, summary] of Object.entries(summaries || {})) {
    out[nodeId] = {
      level: summary.level,
      needsRefresh: summary.needsRefresh,
      stuck: summary.stuck
    };
  }
  return out;
}
