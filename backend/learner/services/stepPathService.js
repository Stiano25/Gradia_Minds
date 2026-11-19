// Saves each child's progress on skill-map steps and serves the next activity (rules in engine/rules/path.js).
// Database access is kept in the small store at the bottom, so tests can pass a fake one.
import * as skillMap from '../../engine/skillMap/index.js';
import {
  nextActivity, recordRound, recordReview, creditPrerequisites, stepBackTarget, shouldPark, park, startLearning, markWhyAsked, noteStepBack, markForReview,
  isDuplicateRound, DUPLICATE_WINDOW_MS, nextTeachingWay, markShowMe, isParked
} from '../../engine/rules/path.js';
import { isFinishedState } from '../../engine/rules/bktState.js';
import { computeStars } from '../../utils/rewards.js';
import { recordStepItems, loadStepBktState, supabaseAttemptStore } from './stepAttemptService.js';
import { buildActivity, buildReviewActivity } from '../../engine/rules/activity.js';
import { applyKindAnswers } from '../../engine/rules/kinds.js';

export class StepPathError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

const TABLE = 'learner_step_state';

/** The real store (Supabase). The client is imported when first used, so importing this file never needs the database settings. */
export const supabaseStore = {
  async load(learnerId) {
    const { getDbClient } = await import('../../config/supabase.js');
    const { data, error } = await getDbClient().from(TABLE).select('step_id, state').eq('learner_id', learnerId);
    if (error) throw error;
    return Object.fromEntries((data || []).map((r) => [r.step_id, r.state]));
  },
  async save(learnerId, changed) {
    const ids = Object.keys(changed);
    if (!ids.length) return;
    const { getDbClient } = await import('../../config/supabase.js');
    const at = new Date().toISOString();
    const rows = ids.map((id) => ({ learner_id: learnerId, step_id: id, state: changed[id], updated_at: at }));
    const { error } = await getDbClient().from(TABLE).upsert(rows, { onConflict: 'learner_id,step_id' });
    if (error) throw error;
  }
};

const ITEMS_PER_ROUND = 3;

/**
 * Effort stars for one finished round (decision of 9 and 15 Nov: stars reward effort, not score), using the shared rule in utils/rewards.js:
 * finished honestly (not tapped through), kept trying (used a hint and carried on), first-try success. Kept in the step state as `stars`.
 */
export const starsForRound = ({ correct, hinted, ms }) => {
  const each = Number.isFinite(ms) ? ms / ITEMS_PER_ROUND : Infinity;
  const answered = Array.from({ length: ITEMS_PER_ROUND }, (_, i) => ({ phase: 'main', responseTimeMs: each, hintUsed: !!hinted && i === 0 }));
  return computeStars({ answered, firstTryPct: correct && !hinted ? 100 : 0, previousPct: null, alreadyDone: false }).stars;
};

const seedFor = (state, now) => (((state?.rounds?.length || 0) * 31 + Math.floor(Number(now) / 1000)) >>> 0) % 1000003;

const stepOrThrow = (stepId) => {
  const step = skillMap.getStep(stepId);
  if (!step || !step.stages.length) throw new StepPathError('UNKNOWN_STEP', `No teachable step ${stepId}`);
  return step;
};

// B9: activities in a row this sitting. Kept as { count, lastAt } on the step state last played (no extra table); the newest lastAt across the learner's steps wins.
export const SITTING_GAP_MS = 30 * 60 * 1000;
const sittingOf = (states, now) => {
  let best = null;
  for (const st of Object.values(states || {})) {
    const s = st?.sitting;
    if (s && Number.isInteger(s.count) && s.count > 0 && finite(s.lastAt) && (!best || s.lastAt > best.lastAt)) best = s;
  }
  if (!best || !finite(now) || now < best.lastAt || now - best.lastAt > SITTING_GAP_MS) return { count: 0, lastAt: best ? best.lastAt : null };
  return { count: best.count, lastAt: best.lastAt };
};
// After the second activity the client shows a brain break, so the next one starts a fresh count of 1.
const bumpSitting = (states, now) => {
  const cur = sittingOf(states, now);
  return { count: cur.count >= 2 ? 1 : cur.count + 1, lastAt: now };
};

const STATUSES = ['open', 'learning', 'finished'];
const finite = (v) => typeof v === 'number' && Number.isFinite(v);

/** A saved state the rules can use, or null. Corrupted rows (not an object, missing fields, a stage that does not exist) count as blank. */
const cleanState = (raw, step) => {
  let s = raw;
  if (typeof s === 'string') { try { s = JSON.parse(s); } catch { return null; } }
  if (!s || typeof s !== 'object' || Array.isArray(s) || !step?.stages?.length) return null;
  if (!STATUSES.includes(s.status) || !Number.isInteger(s.stageIndex) || s.stageIndex < 0 || s.stageIndex >= step.stages.length) return null;
  if (!Array.isArray(s.rounds) || !s.rounds.every((r) => r && typeof r === 'object' && Number.isInteger(r.stageIndex) && finite(r.at))) return null;
  const rv = s.review;
  if (!rv || typeof rv !== 'object' || !finite(rv.intervalMs) || !finite(rv.ease) || !finite(rv.count) || (rv.dueAt !== null && !finite(rv.dueAt))) return null;
  if (s.status === 'finished' && rv.dueAt === null && rv.done !== true) return null; // done = all three checkpoints passed
  // waysClean is optional (old saved states have none); a malformed tally is dropped rather than failing the whole state.
  if (s.waysClean !== undefined) {
    const w = s.waysClean;
    if (!w || typeof w !== 'object' || Array.isArray(w)) { s = { ...s }; delete s.waysClean; }
    else s = { ...s, waysClean: Object.fromEntries(['A', 'B', 'C'].map((k) => [k, Number.isInteger(w[k]) && w[k] > 0 ? w[k] : 0])) };
  }
  return s;
};

const cleanStates = (raw) => {
  const out = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const id of Object.keys(raw)) {
    const state = cleanState(raw[id], skillMap.getStep(id));
    if (state) out[id] = state;
  }
  return out;
};

const changedOnly = (before, after) => {
  const out = {};
  for (const id of Object.keys(after)) if (after[id] !== before[id]) out[id] = after[id];
  return out;
};

/** The steps a later activity may probe: finished earlier steps this one lists in `needs` (else `buildsOn`), 2 at most, due ones first. Only from the second activity of a step. */
const probeCandidates = (step, states, state, seed) => {
  if (!state?.rounds?.length) return [];
  const ids = (step.needs?.length ? step.needs : step.buildsOn) || [];
  const found = ids.map((id) => skillMap.getStep(id)).filter((p) => p && p.stages?.length && states[p.id]?.status === 'finished');
  const dueFirst = (p) => (states[p.id].review?.dueAt != null ? 0 : 1);
  const sorted = found.sort((a, b) => dueFirst(a) - dueFirst(b));
  const start = sorted.length ? seed % sorted.length : 0;
  return [...sorted.slice(start), ...sorted.slice(0, start)].slice(0, 2);
};

/** Items a round carries for earlier steps (probes): { fromStep, mode:'review', ... }. Only finished steps this step lists as needs/buildsOn count. */
const splitProbeItems = (step, items, states) => {
  const own = [];
  const byStep = new Map();
  const allowed = new Set((step.needs?.length ? step.needs : step.buildsOn) || []);
  for (const it of Array.isArray(items) ? items : []) {
    if (it && it.probe === true && typeof it.fromStep === 'string') {
      if (allowed.has(it.fromStep) && states[it.fromStep]?.status === 'finished' && skillMap.getStep(it.fromStep)?.stages?.length) {
        byStep.set(it.fromStep, [...(byStep.get(it.fromStep) || []), { ...it, mode: 'review' }]);
      }
    } else own.push(it);
  }
  return { own: Array.isArray(items) ? own : items, byStep };
};

const describeNext = async (states, grade, now, loadContent = null) => {
  const next = nextActivity(skillMap, states, grade, now);
  if (next.type === 'none') return { ...next, activity: null };
  const step = skillMap.getStep(next.stepId);
  const state = states[next.stepId];
  const seed = seedFor(state, now);
  let content = null;
  if (loadContent) {
    try { content = (await loadContent(step.id)) || null; } catch { content = null; }
  }
  const title = step.title;
  const childTitle = step.childTitle || step.title;
  const lastTwo = (state?.rounds || []).slice(-2);
  const showReason = next.showMe ? (lastTwo.length === 2 && lastTwo.every((r) => !r.correct) ? 'struggle' : 'new') : null;
  if (next.type === 'review') return { ...next, title, childTitle, summary: step.summary, activity: buildReviewActivity(step, state, { grade, seed, content }) };
  const teachingWay = nextTeachingWay(step, state);
  const probeSteps = probeCandidates(step, states, state, seed);
  return { ...next, title, childTitle, summary: step.summary, showReason, ...(teachingWay ? { teachingWay } : {}), activity: buildActivity(step, state, { grade, showMe: next.showMe, seed, content, probeSteps }) };
};

export const SECTION_TITLES = {
  concept: 'First steps', whole_numbers: 'Big numbers', fractions: 'Fractions', addition: 'Adding',
  subtraction: 'Taking away', multiplication: 'Times', division: 'Sharing'
};
export const sectionTitle = (key) => SECTION_TITLES[key] || String(key).split(/[_\s]+/).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');

/**
 * Units for the guided path (Grades 1-3): stretches of the path, each ending in a badge. For now a unit is one sub-strand group.
 * This is the only place that decides the grouping, so a real curriculum unit grouping can replace it later.
 * Takes the sections buildMap made and returns [{ id, title, done, total, badge: { earned }, steps }] in the same order.
 */
export const unitsFromSections = (sections) => sections.map((s) => ({
  id: s.key, title: s.title, done: s.done, total: s.total,
  badge: { earned: s.total > 0 && s.done === s.total },
  steps: s.steps
}));

/**
 * The learner's whole map for a grade, in skill-map order, grouped by sub-strand. Read only.
 * done = saved status 'finished'; current = the step nextActivity picks (same call as getNext), unless it is already finished (a due review),
 * in which case it stays 'done' and currentStepId still names it; everything else is 'locked'. 'open' is not used: the engine only ever plays the current step.
 * stars: nothing per-step is stored yet, so always null.
 */
export const buildMap = (states, grade, now) => {
  const next = nextActivity(skillMap, states, grade, now);
  const currentStepId = next.type === 'none' ? null : next.stepId;
  const sections = [];
  const byKey = new Map();
  for (const step of skillMap.stepsForGrade(grade)) {
    let section = byKey.get(step.subStrand);
    if (!section) {
      section = { key: step.subStrand, title: sectionTitle(step.subStrand), done: 0, total: 0, steps: [] };
      byKey.set(step.subStrand, section);
      sections.push(section);
    }
    const finished = states[step.id]?.status === 'finished';
    const state = finished ? 'done' : step.id === currentStepId ? 'current' : 'locked';
    section.total += 1;
    if (finished) section.done += 1;
    section.steps.push({ id: step.id, title: step.childTitle || step.title, state, stars: null });
  }
  return { grade: Number(grade), currentStepId, sections, units: unitsFromSections(sections) };
};

/** loadContent(stepId) returns approved content for a step (or null). Without it, activities are built as before. */
export const createStepPathService = (store, { loadContent = null, attemptStore = supabaseAttemptStore } = {}) => {
  const loadStates = async (learnerId) => cleanStates(await store.load(learnerId));
  const saveStates = (learnerId, changed) => store.save(learnerId, changed);

  // Show me is remembered the moment it is served, so leaving halfway and coming back resumes on this step without replaying it.
  const getNext = async (learnerId, grade, now) => {
    const states = await loadStates(learnerId);
    const out = { ...(await describeNext(states, grade, now, loadContent)), sitting: sittingOf(states, now) };
    if (out.type === 'step' && out.showMe && out.stepId) {
      const marked = markShowMe(startLearning(states[out.stepId]));
      await saveStates(learnerId, { [out.stepId]: marked });
    }
    return out;
  };

  const getMap = async (learnerId, grade, now) => buildMap(await loadStates(learnerId), grade, now);

  const submitRound = async (learnerId, grade, { stepId, correct, hinted, ms, mistakes, way, items: sentItems }, now) => {
    const step = stepOrThrow(stepId);
    const before = await loadStates(learnerId);
    // Probes (questions from earlier steps) are evidence for those steps only: they never count in this round.
    const { own: items, byStep: probeItems } = splitProbeItems(step, sentItems, before);
    if (isDuplicateRound(before[stepId], { correct, hinted }, now)) {
      // The same answer arrived again within the window: nothing is recorded or saved a second time.
      const state = before[stepId];
      return { state, finished: state.status === 'finished', steppedBackTo: null, duplicate: true, sitting: sittingOf(before, now), next: await describeNext(before, grade, now, loadContent) };
    }
    const isClean = !!correct && !hinted;
    // Evidence first, so the BKT state (not the old clean-rounds rule) can decide whether the step is finished.
    // With no saved items or no readable BKT data, bkt.available is false and the old rule stays as the fallback.
    const savedItems = await recordStepItems(attemptStore, { learnerId, step, grade, items, now });
    const bkt = savedItems > 0 ? await loadStepBktState(attemptStore, { learnerId, stepId }) : { available: false, state: null };
    const recorded = recordRound(step, before[stepId], { correct: !!correct, hinted: !!hinted, ms, mistakes, way }, now,
      bkt.available ? { bktFinished: isFinishedState(bkt.state) } : {});
    const stars = recorded === (before[stepId] || null) ? 0 : starsForRound({ correct, hinted, ms });
    let after = { ...before, [stepId]: stars ? { ...recorded, stars: (Number(recorded.stars) || 0) + stars } : recorded };
    // Per kind: difficulty rung, demo seen, activity count and setting (rules/kinds.js). Unchanged when the round carries no items.
    after[stepId] = applyKindAnswers(step, after[stepId], items);
    if (isClean) after = creditPrerequisites(skillMap, step, after, now);
    for (const [fromId, list] of probeItems) {
      await recordStepItems(attemptStore, { learnerId, step: skillMap.getStep(fromId), grade, items: list, now });
      if (list.some((i) => i.correct !== true)) after[fromId] = markForReview(after[fromId], now);
    }
    const target = stepBackTarget(skillMap, step, after, now);
    if (target) {
      after[target.id] = startLearning(after[target.id]);
      after[stepId] = noteStepBack(after[stepId], !(step.stepBackTo || []).includes(target.id));
    } else if (bkt.state === 'Stuck' && after[stepId].status !== 'finished' && !isParked(after[stepId], now)) {
      // Stuck by the evidence: park it, flag the parent (needsHelp) and move on.
      after[stepId] = park(after[stepId], now);
    } else if (shouldPark(skillMap, step, after, now)) {
      after[stepId] = park(after[stepId], now);
    }
    const sitting = bumpSitting(before, now);
    after[stepId] = { ...after[stepId], sitting };
    await saveStates(learnerId, changedOnly(before, after));
    const state = after[stepId];
    return { state, finished: state.status === 'finished', bkt: bkt.available ? bkt : null, steppedBackTo: target ? target.id : null, stars, sitting, next: await describeNext(after, grade, now, loadContent) };
  };

  const submitReview = async (learnerId, grade, { stepId, correct, hinted, items }, now) => {
    const step = stepOrThrow(stepId);
    const before = await loadStates(learnerId);
    if (!before[stepId] || before[stepId].status !== 'finished') throw new StepPathError('NOT_FINISHED', `Step ${stepId} is not finished`);
    const last = before[stepId].lastReviewAt;
    if (finite(last) && now >= last && now - last < DUPLICATE_WINDOW_MS) {
      return { state: before[stepId], duplicate: true, next: await describeNext(before, grade, now, loadContent) };
    }
    // Review answers are saved as evidence (mode review, main phase): on a later day they count as independent evidence.
    await recordStepItems(attemptStore, { learnerId, step, grade, items: Array.isArray(items) ? items.map((i) => ({ ...i, mode: 'review' })) : items, now });
    const sitting = bumpSitting(before, now);
    const after = { ...before, [stepId]: { ...recordReview(before[stepId], { correct: !!correct, hinted: !!hinted }, now), lastReviewAt: now, sitting } };
    await saveStates(learnerId, changedOnly(before, after));
    return { state: after[stepId], sitting, next: await describeNext(after, grade, now, loadContent) };
  };

  // A picture "why" answer: never a failure. Right = two right answers saved under step:<id>:why and the round's stars again; wrong = nothing saved.
  const markWhy = async (learnerId, { stepId, correct, ms }, grade, now = Date.now()) => {
    const step = stepOrThrow(stepId);
    const before = await loadStates(learnerId);
    let state = markWhyAsked(before[stepId]);
    if (correct === true) {
      await recordStepItems(attemptStore, { learnerId, step, grade, items: [{ mode: 'why', correct: true, ms }], now });
      state = { ...state, stars: (Number(state.stars) || 0) + starsForRound({ correct: true, hinted: false, ms }) };
    }
    await saveStates(learnerId, { [stepId]: state });
    return { state };
  };

  return { loadStates, saveStates, getNext, getMap, submitRound, submitReview, markWhy };
};

const real = createStepPathService(supabaseStore, {
  loadContent: async (stepId) => (await import('../../admin/services/stepContentService.js')).supabaseStepContentStore.approvedFor(stepId)
});
export const { loadStates, saveStates, getNext, getMap, submitRound, submitReview, markWhy } = real;
