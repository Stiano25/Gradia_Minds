// Rules for what a child does next. Pure functions: no clock, no database, no LLM. `now` is always passed in (ms).
//
// Step state: { status:'open'|'learning'|'finished', stageIndex, rounds:[{correct, hinted, at, stageIndex}],
//               whyAsked, showMeDone (Show me has played once), showMeAtRound (rounds count when it last played), review:{intervalMs, ease, dueAt, count}, waysClean?:{A,B,C} (clean rounds per teaching way) }. A missing state means the step is not started.
// `map` is the skill map module: { SKILL_STEPS, getStep }.

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

// Review checkpoints are fixed: 1, 7 and 30 days after the step is finished. A right review moves to the next checkpoint (right at 30 days = review done);
// a wrong one sends the step back to the 1-day checkpoint (it stays finished). `ease` is kept in the saved state for old rows but no longer used.
export const CHECKPOINT_DAYS = [1, 7, 30];
export const START_EASE = 2.5;
export const BASE_FIRST = DAY;
export const WRONG_IN_A_ROW_TO_STEP_DOWN = 2;
export const WRONG_IN_A_ROW_TO_STEP_DOWN_WITH_WAYS = 3;
export const WRONG_IN_A_ROW_TO_STEP_BACK = 3;
export const CLEAN_ROUNDS_TO_FINISH = 2;
/** A step steps back to its prerequisites at most this many times; after that the child stays on it with Show me (no endless loop). */
export const MAX_STEP_BACKS = 2;
/** With no step back left, 3 wrong in a row parks the step for this long; the child moves on and the parent is told. */
export const PARK_MS = DAY;
/** The same answer sent again within this many ms of the last round is a double submit, not a new round. */
export const DUPLICATE_WINDOW_MS = 2000;

/** A step parks at most this many times; the second park stops retrying and waits for a grown-up (waitingForParent). */
export const MAX_PARKS = 2;

const PARK_MARKS = ['parkedUntil', 'needsHelp', 'parkedAtRound', 'stepBackAtRound', 'factsStepBack', 'parkCount', 'waitingForParent', 'flaggedAt', 'flagOpenedAt'];
const clearParkMarks = (state) => { for (const k of PARK_MARKS) delete state[k]; return state; };
const finite = (v) => typeof v === 'number' && Number.isFinite(v);
const blankReview = () => ({ intervalMs: 0, ease: START_EASE, dueAt: null, count: 0 });
/** Index of the checkpoint a finished step is waiting for (0 = 1 day, 1 = 7 days, 2 = 30 days). Old saved states have no `checkpoint`: their review count stands in. */
const checkpointOf = (review) => {
  const c = Number.isInteger(review?.checkpoint) ? review.checkpoint : Number(review?.count) || 0;
  return Math.min(CHECKPOINT_DAYS.length - 1, Math.max(0, c));
};
const reviewAt = (checkpoint, anchor, now, count) => {
  const intervalMs = CHECKPOINT_DAYS[checkpoint] * DAY;
  // Fixed gap after the finish; a late review never makes the next one due sooner than a day away.
  const dueAt = Math.max(anchor + intervalMs, now + (checkpoint === 0 ? intervalMs : DAY));
  return { intervalMs, ease: START_EASE, dueAt, count, checkpoint, finishedAt: anchor };
};

export const blankState = () => ({ status: 'open', stageIndex: 0, rounds: [], whyAsked: false, review: blankReview() });

/** Marks a step as being learned (used when stepping back to a prerequisite). A finished step is left alone. */
export const startLearning = (state) => {
  const s = state || blankState();
  return s.status === 'finished' ? s : { ...s, status: 'learning' };
};

/** Records that the "why" question has been asked. */
export const markWhyAsked = (state) => ({ ...(state || blankState()), whyAsked: true });

const lastStageIndex = (step) => step.stages.length - 1;
const clean = (r) => r.correct && !r.hinted;
const tail = (arr, n) => arr.slice(Math.max(0, arr.length - n));

/** Teaching ways: A move things, B drawing, C real life. */
export const WAYS = ['A', 'B', 'C'];
export const MIN_WAYS_TO_FINISH = 2;
const waysWithClean = (state) => WAYS.filter((w) => Number(state.waysClean?.[w]) > 0).length;

const hasWays = (step) => Array.isArray(step.ways) && step.ways.length > 0;

/**
 * Miss order for steps that declare `ways`: 1st miss on a stage -> same way with extra support (hint),
 * 2nd miss in a row -> a different declared way, 3rd miss in a row -> step down (see recordRound).
 * Returns { way, support } or null (no ways declared, or no rounds yet).
 */
export const nextTeachingWay = (step, state) => {
  if (!hasWays(step) || !state || !Array.isArray(state.rounds) || !state.rounds.length) return null;
  const declared = step.ways;
  const first = declared.find((w) => !(Number(state.waysClean?.[w]) > 0)) || declared[0];
  let wrong = 0;
  for (let i = state.rounds.length - 1; i >= 0; i--) {
    const r = state.rounds[i];
    if (r.correct || r.stageIndex !== state.stageIndex) break;
    wrong++;
  }
  if (wrong === 0) return { way: first, support: false };
  const last = state.rounds[state.rounds.length - 1];
  const current = declared.includes(last.way) ? last.way : declared[0];
  if (wrong === 1) return { way: current, support: true };
  const other = declared.find((w) => w !== current);
  return { way: other || current, support: false };
};

export const isFinished = (step, state) => {
  if (!state || !step.stages.length) return false;
  const last = lastStageIndex(step);
  if (state.stageIndex !== last) return false;
  const atLast = state.rounds.filter((r) => r.stageIndex === last);
  const lastTwo = tail(atLast, CLEAN_ROUNDS_TO_FINISH);
  if (!(lastTwo.length === CLEAN_ROUNDS_TO_FINISH && lastTwo.every(clean))) return false;
  // A step that declares `ways` also needs clean successes in at least two different ways.
  if (Array.isArray(step.ways) && step.ways.length && waysWithClean(state) < MIN_WAYS_TO_FINISH) return false;
  return true;
};

/**
 * `bktFinished` (optional boolean) is the BKT verdict (state Almost or better). When given it replaces isFinished (which stays as the
 * fallback when there is no BKT data); a step that declares `ways` still needs clean rounds in at least two ways.
 */
export const recordRound = (step, state, { correct, hinted, ms, mistakes, way }, now, { bktFinished } = {}) => {
  const base = state || blankState();
  if (base.status === 'finished' || !step.stages.length) return base;
  const stage = base.stageIndex;
  const round = { correct: !!correct, hinted: !!hinted, at: now, stageIndex: stage };
  if (Number.isFinite(ms)) round.ms = ms;
  if (Array.isArray(mistakes) && mistakes.length) round.mistakes = mistakes;
  const validWay = WAYS.includes(way) ? way : null;
  if (validWay) round.way = validWay;
  const rounds = [...base.rounds, round];
  let stageIndex = stage;
  if (clean(round)) stageIndex = Math.min(stage + 1, lastStageIndex(step));
  else if (!round.correct) {
    const need = hasWays(step) ? WRONG_IN_A_ROW_TO_STEP_DOWN_WITH_WAYS : WRONG_IN_A_ROW_TO_STEP_DOWN;
    const lastN = tail(rounds, need);
    if (lastN.length === need && lastN.every((r) => !r.correct && r.stageIndex === stage)) {
      stageIndex = Math.max(stage - 1, 0);
    }
  }
  const next = { ...base, status: 'learning', stageIndex, rounds, review: { ...base.review } };
  // Show me has now been seen (markShowMe notes it when it is served; this covers rounds recorded without it).
  next.showMeDone = true;
  if (validWay && clean(round)) next.waysClean = { A: 0, B: 0, C: 0, ...base.waysClean, [validWay]: (Number(base.waysClean?.[validWay]) || 0) + 1 };
  const done = typeof bktFinished === 'boolean'
    ? bktFinished && (!hasWays(step) || waysWithClean(next) >= MIN_WAYS_TO_FINISH)
    : isFinished(step, next);
  if (done) {
    next.status = 'finished';
    clearParkMarks(next);
    next.review = reviewAt(0, now, now, 0);
  }
  return next;
};

/**
 * Show me is never a choice. It plays only the first time a step is ever started (showMeDone not set), or when the last two rounds were wrong and at least one
 * round has been played since it last played (showMeAtRound). Mastery, clean earlier rounds, a clean success moving to the next stage and a review
 * reset (which keeps showMeDone) never replay it.
 */
export const needsShowMe = (step, state) => {
  if (!state) return true;
  if (!state.rounds.length) return !state.showMeDone;
  if (state.rounds.length - (state.showMeAtRound || 0) < 1) return false; // nothing new since it last played (e.g. the child left and came back)
  const lastTwo = tail(state.rounds, 2);
  return lastTwo.length === 2 && lastTwo.every((r) => !r.correct);
};

/** Notes that Show me has been played for this state (at this many rounds). Call when a Show me activity is served. */
export const markShowMe = (state) => {
  const s = state || blankState();
  return { ...s, showMeDone: true, showMeAtRound: s.rounds.length, };
};

export const needsWhy = (step, state) => {
  if (!step.why || !state || state.whyAsked || !state.rounds.length) return false;
  let lastNonWord = -1;
  step.stages.forEach((s, i) => { if (s.kind !== 'word') lastNonWord = i; });
  if (lastNonWord < 0) return false;
  const last = state.rounds[state.rounds.length - 1];
  return clean(last) && last.stageIndex === lastNonWord;
};

const reviewDue = (state, now) => !!state && state.status === 'finished' && state.review?.dueAt != null && state.review.dueAt <= now;

/** After 3 wrong in a row, the first prerequisite (buildsOn order) that is not finished or is due a review. */
export const stepBackTarget = (map, step, states, now) => {
  const state = states[step.id];
  if (!state) return null;
  if ((state.stepBacks || 0) >= MAX_STEP_BACKS) return null;
  const lastThree = tail(state.rounds, WRONG_IN_A_ROW_TO_STEP_BACK);
  if (lastThree.length < WRONG_IN_A_ROW_TO_STEP_BACK || !lastThree.every((r) => !r.correct)) return null;
  // stepBackTo (optional) is tried first: valid, teachable, earlier in the map, open, and not finished (or due a review).
  const at = map.SKILL_STEPS.findIndex((x) => x.id === step.id);
  for (const id of step.stepBackTo || []) {
    const p = map.getStep(id);
    if (!p || !p.stages.length) continue;
    const pi = map.SKILL_STEPS.findIndex((x) => x.id === id);
    if (pi < 0 || pi >= at || !isOpen(map, p, states, step.grade)) continue;
    const ps = states[id];
    if (!ps || ps.status !== 'finished' || (now != null && reviewDue(ps, now))) return p;
  }
  // A step with stepBackTo steps back to the facts (buildsOn) only once per stuck episode; after that it is parked (shouldPark).
  if ((step.stepBackTo || []).length && state.factsStepBack) return null;
  for (const id of step.buildsOn) {
    const p = map.getStep(id);
    if (!p || !p.stages.length) continue; // a gap cannot be taught
    const ps = states[id];
    if (!ps || ps.status !== 'finished' || (now != null && reviewDue(ps, now))) return p;
  }
  return null;
};

/** Counts one step-back on the step that struggled (stepBackTarget stops offering one after MAX_STEP_BACKS). viaFacts marks a buildsOn step-back. */
export const noteStepBack = (state, viaFacts = false) => {
  const s = state || blankState();
  return { ...s, stepBacks: (s.stepBacks || 0) + 1, stepBackAtRound: s.rounds.length, ...(viaFacts ? { factsStepBack: true } : {}) };
};

/** Step is parked: set aside until parkedUntil. */
export const isParked = (state, now) => !!state && (state.waitingForParent === true || (finite(state.parkedUntil) && state.parkedUntil > now));

/** Step has parked MAX_PARKS times and is waiting for a grown-up; it is never retried by itself. */
export const isWaitingForParent = (state) => !!state && state.waitingForParent === true;

/** Clears every park mark (what a parent resume does): the step is retried and counts parks from zero. */
export const resumeStep = (state) => clearParkMarks({ ...state });

/**
 * Park rule: no step-back target (none left, or nothing to step back to) and 3 wrong in a row, counted only among rounds
 * since the last park or step-back (so coming back to the step needs 3 fresh wrong rounds).
 */
export const shouldPark = (map, step, states, now) => {
  const state = states[step.id];
  if (!state || state.status === 'finished' || isParked(state, now)) return false;
  if (stepBackTarget(map, step, states, now)) return false;
  const since = Math.max(state.parkedAtRound || 0, state.stepBackAtRound || 0);
  const recent = tail(state.rounds.slice(since), WRONG_IN_A_ROW_TO_STEP_BACK);
  return recent.length === WRONG_IN_A_ROW_TO_STEP_BACK && recent.every((r) => !r.correct);
};

/** Sets the step aside for PARK_MS and flags that the child needs help. */
export const park = (state, now) => {
  const parkCount = (state.parkCount || 0) + 1;
  const next = { ...state, parkedUntil: now + PARK_MS, needsHelp: true, flaggedAt: finite(state.flaggedAt) ? state.flaggedAt : now, parkedAtRound: state.rounds.length, parkCount };
  if (parkCount >= MAX_PARKS) next.waitingForParent = true;
  return next;
};

/** Is this round the same as the one just recorded (a double tap or a repeated request)? */
export const isDuplicateRound = (state, { correct, hinted }, now) => {
  const last = state?.rounds?.[state.rounds.length - 1];
  if (!last || !Number.isFinite(Number(now)) || !Number.isFinite(last.at)) return false;
  return last.correct === !!correct && last.hinted === !!hinted && now >= last.at && now - last.at < DUPLICATE_WINDOW_MS;
};

/** A review (the Quick check). Wrong: back to the 1-day checkpoint, the step stays finished. Right (hinted or not): next checkpoint; right at 30 days: review done (dueAt null). */
export const recordReview = (state, { correct }, now) => {
  const count = (Number(state.review?.count) || 0) + 1;
  if (!correct) return { ...state, review: reviewAt(0, now, now, count) };
  const at = checkpointOf(state.review);
  if (at >= CHECKPOINT_DAYS.length - 1) {
    return { ...state, review: { intervalMs: CHECKPOINT_DAYS[at] * DAY, ease: START_EASE, dueAt: null, count, checkpoint: at, done: true, finishedAt: Number(state.review?.finishedAt) || now } };
  }
  return { ...state, review: reviewAt(at + 1, Number.isFinite(state.review?.finishedAt) ? state.review.finishedAt : now, now, count) };
};

/** A finished step the child got wrong in a probe: back to the 1-day checkpoint, due a day from now (or sooner if it was already due sooner). Other states are left alone. */
export const markForReview = (state, now) => {
  if (!state || state.status !== 'finished') return state;
  const fresh = reviewAt(0, now, now, Number(state.review?.count) || 0);
  const sooner = finite(state.review?.dueAt) && state.review.dueAt < fresh.dueAt && !state.review.done;
  return { ...state, review: sooner ? { ...fresh, dueAt: state.review.dueAt } : fresh };
};

/**
 * Using a skill well counts as practice. Call after a correct, unhinted round on `step`: each direct prerequisite that is
 * finished and has a review gets its due date pushed to at least now + its interval. Returns new states; nothing is mutated.
 */
export const creditPrerequisites = (map, step, states, now) => {
  const out = { ...states };
  for (const id of step.buildsOn) {
    const ps = states[id];
    if (!map.getStep(id) || !ps || ps.status !== 'finished' || ps.review?.dueAt == null) continue;
    out[id] = { ...ps, review: { ...ps.review, dueAt: Math.max(ps.review.dueAt, now + ps.review.intervalMs) } };
  }
  return out;
};

const cleanFinish = (state) => !!state && state.status === 'finished' && tail(state.rounds, 2).every((r) => !r.hinted);

export const isOpen = (map, step, states, grade) => {
  const finishedFor = (id) => {
    const s = states[id];
    if (s) return s.status === 'finished';
    const p = map.getStep(id);
    return !!p && p.grade < grade;
  };
  // Only `needs` links lock a step; `uses` links never block. (Steps without needs/uses fall back to buildsOn.)
  if (!(step.needs || step.buildsOn).every(finishedFor)) return false;
  if (step.kind === 'stretch') {
    const siblings = map.SKILL_STEPS.filter((x) => x.grade === step.grade && x.subStrand === step.subStrand && x.kind !== 'stretch' && x.stages.length);
    return siblings.every((x) => cleanFinish(states[x.id]));
  }
  return true;
};

const notStarted = (state) => !state || (state.status === 'open' && !state.rounds.length);

export const nextActivity = (map, states, grade, now) => {
  const order = new Map(map.SKILL_STEPS.map((s, i) => [s.id, i]));
  const known = (id) => order.has(id);
  const due = Object.keys(states).filter((id) => known(id) && reviewDue(states[id], now))
    .sort((a, b) => states[a].review.dueAt - states[b].review.dueAt || order.get(a) - order.get(b));
  if (due.length) return { type: 'review', stepId: due[0] };

  let parked = null; // first parked learning step: used only if nothing else is available
  for (const step of map.SKILL_STEPS) {
    const st = states[step.id];
    if (st && st.status === 'learning' && step.stages.length) {
      if (isWaitingForParent(st)) continue; // second park: never retried until a parent steps in
      if (isParked(st, now)) { parked = parked || step; continue; }
      return { type: 'step', stepId: step.id, showMe: needsShowMe(step, st) };
    }
  }

  for (const step of map.SKILL_STEPS) {
    if (step.grade !== Number(grade) || !step.stages.length || !notStarted(states[step.id])) continue;
    if (isOpen(map, step, states, Number(grade))) return { type: 'step', stepId: step.id, showMe: needsShowMe(step, states[step.id]) };
  }
  if (parked) return { type: 'step', stepId: parked.id, showMe: needsShowMe(parked, states[parked.id]) };
  return { type: 'none' };
};
