import test from 'node:test';
import assert from 'node:assert/strict';
import * as realMap from '../engine/skillMap/index.js';
import {
  START_EASE, BASE_FIRST, markForReview, creditPrerequisites, isFinished, recordRound, needsShowMe, needsWhy, stepBackTarget, recordReview, isOpen, nextActivity, markWhyAsked, startLearning, noteStepBack, shouldPark, park, isParked, PARK_MS, isWaitingForParent, resumeStep
} from '../engine/rules/path.js';

const HOUR = 3600000;
const DAY = 24 * HOUR;
const mk = (id, grade, buildsOn = [], stages, extra = {}) => ({
  id, grade, subStrand: 'addition', title: id, kind: 'core', buildsOn, why: null, gap: null, outcome: 'x',
  stages: stages ?? [{ tool: 'count_all', kind: 'method' }, { tool: 'count_on', kind: 'method' }, { kind: 'word', storyType: 'joining', levels: [0] }],
  ...extra
});
const mapOf = (steps) => ({ SKILL_STEPS: steps, getStep: (id) => steps.find((s) => s.id === id) });
const ok = { correct: true, hinted: false };
const bad = { correct: false, hinted: false };
const hint = { correct: true, hinted: true };
const play = (step, rounds, state, t0 = 1000) => rounds.reduce((st, r, i) => recordRound(step, st, r, t0 + i), state);
const fin = (id = 'x', clean = true) => ({
  status: 'finished', stageIndex: 2, whyAsked: true, review: { intervalMs: DAY, ease: START_EASE, dueAt: null, count: 0 },
  rounds: [{ correct: true, hinted: !clean, at: 1, stageIndex: 2 }, { correct: true, hinted: false, at: 2, stageIndex: 2 }]
});

test('happy path: about 5 rounds to finished, then a review in an hour', () => {
  const step = mk('A', 1, [], [{ tool: 'a', kind: 'method' }, { tool: 'b', kind: 'method' }, { tool: 'c', kind: 'method' }, { kind: 'word', storyType: 'joining', levels: [0] }]);
  let st = recordRound(step, undefined, ok, 100);
  assert.equal(st.status, 'learning');
  assert.equal(st.stageIndex, 1);
  st = play(step, [ok, ok], st);
  assert.equal(st.stageIndex, 3);
  assert.equal(isFinished(step, st), false);
  st = recordRound(step, st, ok, 500);
  assert.equal(st.status, 'learning');
  st = recordRound(step, st, ok, 9000);
  assert.equal(isFinished(step, st), true);
  assert.equal(st.status, 'finished');
  assert.equal(st.rounds.length, 5);
  assert.deepEqual(st.review, { intervalMs: BASE_FIRST, ease: START_EASE, dueAt: 9000 + BASE_FIRST, count: 0, checkpoint: 0, finishedAt: 9000 });
});

test('recordRound never mutates', () => {
  const step = mk('A', 1);
  const before = recordRound(step, undefined, ok, 1);
  const copy = JSON.parse(JSON.stringify(before));
  recordRound(step, before, bad, 2);
  assert.deepEqual(before, copy);
});

test('a hinted correct round does not advance, and a hint at the end blocks finishing', () => {
  const step = mk('A', 1);
  let st = recordRound(step, undefined, hint, 1);
  assert.equal(st.stageIndex, 0);
  st = play(step, [ok, ok, hint, ok], st);
  assert.equal(isFinished(step, st), false);
  st = recordRound(step, st, ok, 99);
  assert.equal(isFinished(step, st), true);
});

test('two wrong in a row at a stage steps back one stage, never below 0', () => {
  const step = mk('A', 1);
  let st = play(step, [ok, ok], undefined);
  assert.equal(st.stageIndex, 2);
  st = play(step, [bad, bad], st, 5000);
  assert.equal(st.stageIndex, 1);
  st = play(step, [bad], st, 6000);
  assert.equal(st.stageIndex, 1);
  st = play(step, [bad], st, 7000);
  assert.equal(st.stageIndex, 0);
  st = play(step, [bad, bad], st, 8000);
  assert.equal(st.stageIndex, 0);
});

test('show me: new step or two wrong only; not after a clean success, not after one wrong', () => {
  const step = mk('A', 1);
  assert.equal(needsShowMe(step, undefined), true);
  let st = recordRound(step, undefined, ok, 1);
  assert.equal(st.stageIndex, 1);
  assert.equal(needsShowMe(step, st), false); // a clean success that advanced the stage does not replay show me
  st = recordRound(step, st, hint, 2);
  assert.equal(needsShowMe(step, st), false);
  st = recordRound(step, st, bad, 3);
  assert.equal(needsShowMe(step, st), false);
  st = recordRound(step, st, bad, 4);
  assert.equal(needsShowMe(step, st), true);
});

test('why is asked once, after a clean round at the last non-word stage', () => {
  const step = mk('A', 1, [], undefined, { why: { decision: 'count_on_start' } });
  let st = recordRound(step, undefined, ok, 1);
  assert.equal(needsWhy(step, st), false); // stage 0 is not the last non-word stage
  st = recordRound(step, st, hint, 2);
  assert.equal(needsWhy(step, st), false);
  st = recordRound(step, st, ok, 3);
  assert.equal(needsWhy(step, st), true);
  assert.equal(needsWhy(step, markWhyAsked(st)), false);
  assert.equal(needsWhy(mk('B', 1), st), false); // no why on the step
});

test('step back after 3 wrong in a row goes to the first unfinished prerequisite', () => {
  const steps = [mk('P1', 1), mk('P2', 1), mk('S', 1, ['P1', 'P2'])];
  const map = mapOf(steps);
  const s = steps[2];
  const states = { P1: fin(), P2: fin() };
  let st = play(s, [bad, bad], undefined);
  states.S = st;
  assert.equal(stepBackTarget(map, s, states, 10), null);
  states.S = play(s, [bad], st, 3000);
  assert.equal(stepBackTarget(map, s, states, 10), null);
  states.P1 = { ...fin(), review: { intervalMs: DAY, ease: START_EASE, dueAt: 5, count: 0 } };
  assert.equal(stepBackTarget(map, s, states, 10).id, 'P1');
  states.P1 = fin();
  delete states.P2;
  assert.equal(stepBackTarget(map, s, states, 10).id, 'P2');
  states.P2 = fin();
  assert.equal(stepBackTarget(map, s, states, 10), null);
});

test('a right answer in between resets the three-misses count', () => {
  const steps = [mk('P1', 1), mk('S', 1, ['P1'])];
  const map = mapOf(steps);
  const st = play(steps[1], [bad, bad, hint, bad], undefined);
  assert.equal(stepBackTarget(map, steps[1], { S: st }, 1), null);
});

const one = mk('R', 1, [], [{ tool: 'a', kind: 'method' }]);
const finishedClean = (t0 = 0) => play(one, [ok, ok], undefined, t0);

test('first review is fixed at 1 day, however messy the learning was', () => {
  const clean = finishedClean();
  assert.equal(clean.review.intervalMs, BASE_FIRST);
  assert.equal(clean.review.dueAt, 1 + BASE_FIRST);
  const messy = play(one, [bad, hint, ok, ok, ok], undefined, 0);
  assert.equal(messy.status, 'finished');
  assert.equal(messy.review.dueAt, 3 + BASE_FIRST);
  assert.equal(messy.review.intervalMs, BASE_FIRST);
});

test('checkpoints are 1, 7 and 30 days after the finish; right at 30 days = review done', () => {
  let st = finishedClean(); // finished at t=1
  assert.equal(st.review.dueAt, 1 + DAY);
  st = recordReview(st, ok, 1 + DAY);
  assert.equal(st.review.dueAt, 1 + 7 * DAY);
  assert.equal(st.review.checkpoint, 1);
  st = recordReview(st, hint, 1 + 7 * DAY);
  assert.equal(st.review.dueAt, 1 + 30 * DAY);
  assert.equal(st.review.checkpoint, 2);
  st = recordReview(st, ok, 1 + 30 * DAY);
  assert.equal(st.review.done, true);
  assert.equal(st.review.dueAt, null);
  assert.equal(st.status, 'finished');
  assert.equal(nextActivity(mapOf([one]), { R: st }, 1, 100 * DAY).type, 'none', 'a finished review is never due again');
});

test('old saved reviews (no checkpoint) use their review count', () => {
  const old = { ...finishedClean(), review: { intervalMs: DAY, ease: START_EASE, dueAt: 50, count: 1 } };
  const st = recordReview(old, ok, 100);
  assert.equal(st.review.checkpoint, 2);
  assert.equal(st.review.dueAt, 100 + 30 * DAY);
});

test('a wrong review goes back to the 1-day checkpoint and the step stays finished', () => {
  let st = finishedClean();
  st = recordReview(st, ok, 1 + DAY);
  st = recordReview(st, ok, 1 + 7 * DAY);
  st = recordReview(st, bad, 2 * DAY + 7 * DAY);
  assert.equal(st.status, 'finished');
  assert.equal(st.review.checkpoint, 0);
  assert.equal(st.review.dueAt, 9 * DAY + DAY);
  assert.equal(needsShowMe(one, st), false);
  assert.equal(st.rounds.length, 2, 'the rounds are kept');
});

test('markForReview sends a finished step to the 1-day checkpoint but keeps an earlier due date', () => {
  const st = finishedClean();
  const later = markForReview({ ...st, review: { ...st.review, dueAt: 50 * DAY, checkpoint: 2 } }, 5000);
  assert.equal(later.review.checkpoint, 0);
  assert.equal(later.review.dueAt, 5000 + DAY);
  const sooner = markForReview({ ...st, review: { ...st.review, dueAt: 6000 } }, 5000);
  assert.equal(sooner.review.dueAt, 6000);
  assert.equal(markForReview(undefined, 1), undefined);
});

test('using a skill successfully pushes back the reviews of its direct prerequisites', () => {
  const steps = [mk('P', 1), mk('Q', 1), mk('S', 1, ['P', 'Q'])];
  const map = mapOf(steps);
  const due = (id, dueAt) => ({ ...fin(), review: { intervalMs: DAY, ease: START_EASE, dueAt, count: 0 } });
  const states = { P: due('P', 1000), Q: due('Q', 10 * DAY), S: { status: 'learning', stageIndex: 0, rounds: [], whyAsked: false, review: { intervalMs: 0, ease: START_EASE, dueAt: null, count: 0 } } };
  const out = creditPrerequisites(map, steps[2], states, 5000);
  assert.equal(out.P.review.dueAt, 5000 + DAY);
  assert.equal(out.Q.review.dueAt, 10 * DAY); // already later: unchanged
  assert.equal(states.P.review.dueAt, 1000); // no mutation
  assert.equal(out.S, states.S);
});

test('isOpen: all buildsOn must be finished', () => {
  const steps = [mk('A', 1), mk('B', 1, ['A'])];
  const map = mapOf(steps);
  assert.equal(isOpen(map, steps[0], {}, 1), true);
  assert.equal(isOpen(map, steps[1], {}, 1), false);
  assert.equal(isOpen(map, steps[1], { A: { ...fin(), status: 'learning' } }, 1), false);
  assert.equal(isOpen(map, steps[1], { A: fin() }, 1), true);
});

test('lower-grade steps count as finished unless their state exists and is not finished', () => {
  const steps = [mk('A', 1), mk('B', 2, ['A'])];
  const map = mapOf(steps);
  assert.equal(isOpen(map, steps[1], {}, 2), true);
  assert.equal(isOpen(map, steps[1], {}, 1), false);
  assert.equal(isOpen(map, steps[1], { A: { ...fin(), status: 'learning' } }, 2), false);
});

test('stretch steps open only after every other step in the sub-strand is finished cleanly', () => {
  const steps = [mk('A', 1), mk('B', 1), mk('Z', 1, [], undefined, { kind: 'stretch', outcome: null }), mk('G', 1, [], [])];
  const map = mapOf(steps);
  assert.equal(isOpen(map, steps[2], {}, 1), false);
  assert.equal(isOpen(map, steps[2], { A: fin(), B: { ...fin(), status: 'learning' } }, 1), false);
  assert.equal(isOpen(map, steps[2], { A: fin(), B: fin('B', false) }, 1), false); // a hint in the last rounds
  assert.equal(isOpen(map, steps[2], { A: fin(), B: fin() }, 1), true); // the gap G is ignored
});

test('nextActivity: due review first, earliest first', () => {
  const map = mapOf([mk('A', 1), mk('B', 1), mk('C', 1)]);
  const states = {
    A: { ...fin(), review: { intervalMs: DAY, ease: START_EASE, dueAt: 500, count: 0 } },
    B: { ...fin(), review: { intervalMs: DAY, ease: START_EASE, dueAt: 100, count: 0 } },
    C: { status: 'learning', stageIndex: 0, rounds: [], whyAsked: false, review: { intervalMs: 0, ease: START_EASE, dueAt: null, count: 0 } }
  };
  assert.deepEqual(nextActivity(map, states, 1, 1000), { type: 'review', stepId: 'B' });
  assert.deepEqual(nextActivity(map, states, 1, 50), { type: 'step', stepId: 'C', showMe: true });
});

test('nextActivity: learning step continues, then the first open not-started step in row order', () => {
  const steps = [mk('A', 1), mk('B', 1, ['A']), mk('C', 1), mk('D', 2)];
  const map = mapOf(steps);
  assert.deepEqual(nextActivity(map, {}, 1, 0), { type: 'step', stepId: 'A', showMe: true });
  const midA = play(steps[0], [ok], undefined);
  assert.deepEqual(nextActivity(map, { A: midA }, 1, 0), { type: 'step', stepId: 'A', showMe: false });
  const states = { A: fin() };
  assert.deepEqual(nextActivity(map, states, 1, 0), { type: 'step', stepId: 'B', showMe: true });
  assert.deepEqual(nextActivity(map, { A: fin(), B: fin(), C: fin() }, 1, 0), { type: 'none' });
});

test('nextActivity: gaps (no stages) are skipped, and a stepped-back step can be started', () => {
  const steps = [mk('G', 1, [], []), mk('A', 1)];
  const map = mapOf(steps);
  assert.deepEqual(nextActivity(map, {}, 1, 0), { type: 'step', stepId: 'A', showMe: true });
  const lower = [mk('L', 1), mk('H', 2, ['L'])];
  const lmap = mapOf(lower);
  assert.deepEqual(nextActivity(lmap, {}, 2, 0), { type: 'step', stepId: 'H', showMe: true });
  assert.deepEqual(nextActivity(lmap, { L: startLearning(undefined) }, 2, 0), { type: 'step', stepId: 'L', showMe: true });
});

test('real map: a Grade 2 child with no history starts at the first open Grade 2 step', () => {
  const next = nextActivity(realMap, {}, 2, 0);
  assert.equal(next.type, 'step');
  assert.equal(next.stepId, '2C1');
  assert.equal(nextActivity(realMap, {}, 1, 0).stepId, '1C0');
});

// Move on and tell the parent
const roundsBad = (step, n, st, t0 = 1000) => play(step, Array(n).fill(bad), st, t0);

test('park: 3 wrong in a row with no step-back target parks the step and flags needs help', () => {
  const steps = [mk('S', 1)];
  const map = mapOf(steps);
  const st = roundsBad(steps[0], 2, undefined);
  assert.equal(shouldPark(map, steps[0], { S: st }, 5000), false);
  const st3 = roundsBad(steps[0], 1, st, 3000);
  assert.equal(shouldPark(map, steps[0], { S: st3 }, 5000), true);
  const parked = park(st3, 5000);
  assert.equal(parked.needsHelp, true);
  assert.equal(parked.parkedUntil, 5000 + PARK_MS);
  assert.equal(PARK_MS, DAY);
  assert.equal(isParked(parked, 5000 + PARK_MS - 1), true);
  assert.equal(isParked(parked, 5000 + PARK_MS), false);
  assert.equal(shouldPark(map, steps[0], { S: parked }, 6000), false);
});

test('park: does not park while a step-back target exists', () => {
  const steps = [mk('P', 1), mk('S', 1, ['P'])];
  const map = mapOf(steps);
  const st = roundsBad(steps[1], 3, undefined);
  assert.equal(stepBackTarget(map, steps[1], { S: st }, 10).id, 'P');
  assert.equal(shouldPark(map, steps[1], { S: st }, 10), false);
});

test('park: after the step backs are used up, only fresh wrong rounds count', () => {
  const steps = [mk('P', 1), mk('S', 1, ['P'])];
  const map = mapOf(steps);
  let st = { ...roundsBad(steps[1], 3, undefined), stepBacks: 1 };
  st = noteStepBack(st);
  assert.equal(st.stepBacks, 2);
  const states = { S: st };
  assert.equal(shouldPark(map, steps[1], states, 10), false);
  st = roundsBad(steps[1], 2, st, 5000);
  assert.equal(shouldPark(map, steps[1], { S: st }, 10), false);
  st = roundsBad(steps[1], 1, st, 9000);
  assert.equal(shouldPark(map, steps[1], { S: st }, 10), true);
});

test('park: coming back needs 3 fresh wrong rounds', () => {
  const steps = [mk('S', 1)];
  const map = mapOf(steps);
  let st = park(roundsBad(steps[0], 3, undefined), 5000);
  const later = 5000 + PARK_MS + 1;
  assert.equal(shouldPark(map, steps[0], { S: st }, later), false);
  st = roundsBad(steps[0], 2, st, later);
  assert.equal(shouldPark(map, steps[0], { S: st }, later + 10), false);
  st = roundsBad(steps[0], 1, st, later + 100);
  assert.equal(shouldPark(map, steps[0], { S: st }, later + 200), true);
});

test('nextActivity: a parked step is skipped for another open step, and returns after PARK_MS', () => {
  const steps = [mk('A', 1), mk('B', 1)];
  const map = mapOf(steps);
  const parked = park(roundsBad(steps[0], 3, undefined), 5000);
  const states = { A: parked };
  assert.equal(nextActivity(map, states, 1, 6000).stepId, 'B');
  const back = nextActivity(map, states, 1, 5000 + PARK_MS);
  assert.equal(back.stepId, 'A');
  assert.equal(back.showMe, true);
});

test('nextActivity: a parked learning step is skipped for another learning step', () => {
  const steps = [mk('A', 1), mk('B', 1)];
  const map = mapOf(steps);
  const states = { A: park(roundsBad(steps[0], 3, undefined), 5000), B: play(steps[1], [ok], undefined) };
  assert.equal(nextActivity(map, states, 1, 6000).stepId, 'B');
});

test('nextActivity: the parked step is returned when nothing else is available', () => {
  const steps = [mk('A', 1)];
  const map = mapOf(steps);
  const states = { A: park(roundsBad(steps[0], 3, undefined), 5000) };
  assert.deepEqual(nextActivity(map, states, 1, 6000), { type: 'step', stepId: 'A', showMe: true });
});

test('park: needs help clears when the step is finished', () => {
  const step = mk('S', 1, [], [{ tool: 'a', kind: 'method' }]);
  let st = park(roundsBad(step, 3, undefined), 5000);
  assert.equal(st.needsHelp, true);
  st = play(step, [ok, ok], st, 9000);
  assert.equal(st.status, 'finished');
  assert.equal(st.needsHelp, undefined);
  assert.equal(st.parkedUntil, undefined);
});

test('park: first park retries after a day; second park waits for a parent and is never retried', () => {
  const steps = [mk('A', 1), mk('B', 1)];
  const map = mapOf(steps);
  const first = park(roundsBad(steps[0], 3, undefined), 5000);
  assert.equal(first.parkCount, 1);
  assert.equal(isWaitingForParent(first), false);
  assert.equal(nextActivity(map, { A: first }, 1, 5000 + PARK_MS).stepId, 'A');
  const again = roundsBad(steps[0], 3, first, 5000 + PARK_MS + 1);
  assert.equal(shouldPark(map, steps[0], { A: again }, 5000 + PARK_MS + 100000), true);
  const second = park(again, 5000 + PARK_MS + 100000);
  assert.equal(second.parkCount, 2);
  assert.equal(isWaitingForParent(second), true);
  assert.equal(second.needsHelp, true);
  const farFuture = 5000 + 100 * PARK_MS;
  assert.equal(isParked(second, farFuture), true);
  assert.equal(shouldPark(map, steps[0], { A: second }, farFuture), false);
  assert.equal(nextActivity(map, { A: second }, 1, farFuture).stepId, 'B'); // skipped for another step
  assert.deepEqual(nextActivity(map, { A: second, B: park(park(roundsBad(steps[1], 3, undefined), 1), 2) }, 1, farFuture), { type: 'none' }); // no fallback to a waiting step
});

test('park: a parent resume clears the park count and the waiting mark', () => {
  const steps = [mk('A', 1)];
  const second = park(park(roundsBad(steps[0], 3, undefined), 5000), 6000);
  assert.equal(isWaitingForParent(second), true);
  const resumed = resumeStep(second);
  assert.equal(resumed.parkCount, undefined);
  assert.equal(resumed.waitingForParent, undefined);
  assert.equal(resumed.needsHelp, undefined);
  assert.equal(isParked(resumed, 7000), false);
  assert.equal(nextActivity(mapOf(steps), { A: resumed }, 1, 7000).stepId, 'A');
});

test('park: finishing the step clears the park count', () => {
  const step = mk('S', 1, [], [{ tool: 'a', kind: 'method' }]);
  let st = park(park(roundsBad(step, 3, undefined), 5000), 6000);
  st = play(step, [ok, ok], st, 9000);
  assert.equal(st.status, 'finished');
  assert.equal(st.parkCount, undefined);
  assert.equal(st.waitingForParent, undefined);
});

test('recordRound stores ms and mistakes when given, and leaves them off when not', () => {
  const step = mk('M', 1, [], [{ tool: 'a', kind: 'method' }, { tool: 'b', kind: 'method' }]);
  const mistakes = [{ kind: 'too_few', itemId: 'i1', value: 3 }];
  let st = recordRound(step, undefined, { correct: false, hinted: false, ms: 4200, mistakes }, 100);
  assert.equal(st.rounds[0].ms, 4200);
  assert.deepEqual(st.rounds[0].mistakes, mistakes);
  st = recordRound(step, st, ok, 200);
  assert.equal('ms' in st.rounds[1], false);
  assert.equal('mistakes' in st.rounds[1], false);
  assert.equal(st.rounds.length, 2);
});
