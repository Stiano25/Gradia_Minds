import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeNodeSummaries,
  toNodeLevels,
  bktUpdate,
  applyEvidence,
  effectiveAnswerTime
} from '../learner/services/masteryLogic.js';
import { loadLearnerAnswers } from '../learner/services/masteryService.js';
import { getNodeLevels } from '../learner/services/nodeLevelsService.js';
import { masteryConfig } from '../config/mastery.js';

const DAY = 24 * 60 * 60 * 1000;
const BASE = new Date('2026-12-01T00:00:00.000Z').getTime();
const at = (day, hour = 0) => new Date(BASE + day * DAY + hour * 3600000).toISOString();
const now = (day, hour = 12) => new Date(BASE + day * DAY + hour * 3600000);

let seq = 0;
function row(overrides = {}) {
  seq += 1;
  const defaults = {
    id: `row-${String(seq).padStart(4, '0')}`,
    session_id: 's1',
    node_id: 'POW-9.04',
    question_id: `q-${String(seq).padStart(4, '0')}`,
    phase: 'round',
    slot: 'node',
    band: 'easy',
    is_word_question: null,
    result: 'correct',
    mistake_id: null,
    failing_step_id: null,
    answered_at: at(0),
    received_at: at(0)
  };
  return { ...defaults, ...overrides };
}

// Five round answers in one sitting; the first is band standard, the rest easy.
function learnedRows(sessionId = 'learn', day = 0) {
  const rows = [];
  for (let i = 0; i < 5; i++) {
    rows.push(
      row({
        session_id: sessionId,
        question_id: `${sessionId}-q${i}`,
        phase: 'round',
        slot: 'node',
        band: i === 0 ? 'standard' : 'easy',
        answered_at: at(day),
        received_at: at(day)
      })
    );
  }
  return rows;
}

function reviewRow({ day, session, question_id, result = 'correct', band = null }) {
  return row({
    node_id: 'POW-9.04',
    phase: 'round',
    slot: 'review',
    result,
    band,
    session_id: session,
    question_id: question_id ?? `${session}-q`,
    answered_at: at(day),
    received_at: at(day)
  });
}

// Right due checks on the given days (each a distinct question/session).
function rightChecks(days) {
  return days.map((day, i) =>
    reviewRow({ day, session: `c${i}-${day}`, question_id: `c-${i}-${day}` })
  );
}

test('no answers gives {}', () => {
  assert.deepEqual(computeNodeSummaries([], { now: now(1) }), {});
});

test('probe-only answers give no entry', () => {
  const rows = [
    row({ slot: 'probe', node_id: 'FRAC-7.02', question_id: 'p1', session_id: 's1' }),
    row({ slot: 'probe', node_id: 'FRAC-7.02', question_id: 'p2', session_id: 's1', result: 'wrong' })
  ];
  assert.deepEqual(computeNodeSummaries(rows, { now: now(1) }), {});
});

test('i_do only gives level 0 (started) and never changes the estimate', () => {
  const rows = [row({ phase: 'i_do', slot: 'node', question_id: 'ido-1', session_id: 's1' })];
  const s = computeNodeSummaries(rows, { now: now(1) })['POW-9.04'];
  assert.equal(s.level, 0);
  assert.equal(s.needsRefresh, false);
  assert.equal(s.nodeAnswers, 0);
  assert.equal(s.estimate, masteryConfig.bkt.pInit);
});

test('Learned in one sitting: 5 round answers, one right at standard', () => {
  const s = computeNodeSummaries(learnedRows('s1', 0), { now: now(1) })['POW-9.04'];
  assert.equal(s.level, 1);
  assert.equal(s.needsRefresh, false);
  assert.equal(s.learnedAt, at(0));
  assert.equal(s.nextCheckAt, at(2));
  assert.equal(s.nodeAnswers, 5);
});

test('the same answers split over two sittings stay level 0', () => {
  const part1 = learnedRows('s1', 0).slice(0, 3);
  const part2 = learnedRows('s2', 1).slice(3);
  const s = computeNodeSummaries([...part1, ...part2], { now: now(2) })['POW-9.04'];
  assert.equal(s.level, 0);
});

test('5 right easy answers stay level 0', () => {
  const rows = learnedRows('s1', 0).map((r) => ({ ...r, band: 'easy' }));
  const s = computeNodeSummaries(rows, { now: now(1) })['POW-9.04'];
  assert.equal(s.level, 0);
  assert.equal(s.nodeAnswers, 5);
});

test('bktUpdate: correct raises, wrong lowers the estimate', () => {
  assert.ok(Math.abs(bktUpdate(0.2, true) - 0.8454545454545455) < 1e-9);
  assert.ok(Math.abs(bktUpdate(0.2, false) - 0.1717948717948718) < 1e-9);
});

test('applyEvidence: half weight moves half way to the full update', () => {
  const old = 0.2;
  const full = bktUpdate(old, true);
  assert.equal(applyEvidence(old, true, 1), full);
  assert.ok(Math.abs(applyEvidence(old, true, 0.5) - (old + 0.5 * (full - old))) < 1e-12);
});

test('a hinted right answer raises the estimate less than a first-try right one', () => {
  const hinted = [
    row({ question_id: 'q1', session_id: 's1', result: 'wrong', answered_at: at(0), received_at: at(0) }),
    row({ question_id: 'q1', session_id: 's1', result: 'correct', answered_at: at(0, 1), received_at: at(0, 1) })
  ];
  const full = [
    row({ question_id: 'q1', session_id: 's1', result: 'wrong', answered_at: at(0), received_at: at(0) }),
    row({ question_id: 'q2', session_id: 's1', result: 'correct', answered_at: at(0, 1), received_at: at(0, 1) })
  ];
  const hintedEst = computeNodeSummaries(hinted, { now: now(1) })['POW-9.04'].estimate;
  const fullEst = computeNodeSummaries(full, { now: now(1) })['POW-9.04'].estimate;
  assert.ok(hintedEst < fullEst);
});

test('wrong_form then right counts as a first try (full evidence)', () => {
  const rows = [
    row({ question_id: 'q1', session_id: 's1', result: 'wrong_form', answered_at: at(0), received_at: at(0) }),
    row({ question_id: 'q1', session_id: 's1', result: 'correct', answered_at: at(0, 1), received_at: at(0, 1) })
  ];
  const s = computeNodeSummaries(rows, { now: now(1) })['POW-9.04'];
  assert.equal(s.nodeAnswers, 1);
  assert.ok(Math.abs(s.estimate - bktUpdate(masteryConfig.bkt.pInit, true)) < 1e-9);
});

test('a second wrong try on the same question is not counted twice', () => {
  const rows = [
    row({ question_id: 'q1', session_id: 's1', result: 'wrong', answered_at: at(0), received_at: at(0) }),
    row({ question_id: 'q1', session_id: 's1', result: 'wrong', answered_at: at(0, 1), received_at: at(0, 1) })
  ];
  const s = computeNodeSummaries(rows, { now: now(1) })['POW-9.04'];
  assert.equal(s.nodeAnswers, 1);
  assert.ok(Math.abs(s.estimate - bktUpdate(masteryConfig.bkt.pInit, false)) < 1e-9);
});

test('cramming: many right review answers the day after Learned stay level 1', () => {
  const rows = learnedRows('s1', 0);
  for (let i = 0; i < 6; i++) {
    rows.push(
      row({
        session_id: `rev-${i}`,
        question_id: `rev-q-${i}`,
        phase: 'round',
        slot: 'review',
        result: 'correct',
        answered_at: at(1),
        received_at: at(1)
      })
    );
  }
  const s = computeNodeSummaries(rows, { now: now(1) })['POW-9.04'];
  assert.equal(s.level, 1);
  assert.equal(s.checksRight, 0);
});

test('a full spaced path from Learned to Mastered with dates', () => {
  const rows = learnedRows('s1', 0);
  rows.push(...rightChecks([2, 9, 16, 33, 50, 80]));
  const s = computeNodeSummaries(rows, { now: now(81) })['POW-9.04'];
  assert.equal(s.level, 5);
  assert.equal(s.needsRefresh, false);
  assert.equal(s.checksRight, 6);
  assert.equal(s.learnedAt, at(0));
  assert.equal(s.nextCheckAt, at(140));
});

test('a wrong due check drops one level (3 to 2)', () => {
  const rows = learnedRows('s1', 0);
  rows.push(...rightChecks([2, 9, 16])); // level 3, nextCheckAt day 33
  rows.push(reviewRow({ day: 33, session: 'w1', result: 'wrong' }));
  const s = computeNodeSummaries(rows, { now: now(40) })['POW-9.04'];
  assert.equal(s.level, 2);
  assert.equal(s.needsRefresh, false);
  assert.equal(s.checksWrong, 1);
  assert.equal(s.nextCheckAt, at(35));
});

test('two wrong checks in a row give needsRefresh, which clears after re-passing', () => {
  const rows = learnedRows('s1', 0);
  rows.push(...rightChecks([2, 9, 16])); // level 3
  rows.push(reviewRow({ day: 33, session: 'w1', result: 'wrong' })); // -> level 2
  rows.push(reviewRow({ day: 35, session: 'w2', result: 'wrong' })); // -> level 1, refresh
  const s = computeNodeSummaries(rows, { now: now(36) })['POW-9.04'];
  assert.equal(s.level, 1);
  assert.equal(s.needsRefresh, true);
  assert.equal(s.stuck, false);

  rows.push(...learnedRows('s2', 40)); // re-pass the lesson in one sitting
  const s2 = computeNodeSummaries(rows, { now: now(41) })['POW-9.04'];
  assert.equal(s2.level, 1);
  assert.equal(s2.needsRefresh, false);
  assert.equal(s2.learnedAt, at(40));
  assert.equal(s2.nextCheckAt, at(42));
});

test('fade lowers the estimate and brings nextCheckAt forward, but not the level', () => {
  const rows = learnedRows('s1', 0);
  rows.push(...rightChecks([2, 9, 16, 33, 50, 80])); // level 5, nextCheckAt day 140
  const before = computeNodeSummaries(rows, { now: now(90) })['POW-9.04'];
  const after = computeNodeSummaries(rows, { now: now(102) })['POW-9.04'];
  assert.equal(before.level, 5);
  assert.equal(after.level, 5);
  assert.ok(after.estimate < before.estimate);
  assert.equal(before.nextCheckAt, at(140));
  assert.equal(after.nextCheckAt, at(101)); // lastSeenAt (80) + 21
});

test('an answered_at far in the future uses received_at', () => {
  const rows = [
    row({ question_id: 'q-future', session_id: 's1', answered_at: at(1000), received_at: at(0) }),
    ...learnedRows('s1', 0).slice(0, 4)
  ];
  const s = computeNodeSummaries(rows, { now: now(1) })['POW-9.04'];
  assert.equal(s.level, 1); // min(answered_at, received_at) kept it in the sitting
});

test('effectiveAnswerTime uses min(answered_at, received_at)', () => {
  assert.equal(
    effectiveAnswerTime({ answered_at: at(1000), received_at: at(5) }),
    new Date(at(5)).getTime()
  );
});

test('shuffled input gives the same result', () => {
  const rows = [...learnedRows('s1', 0), ...rightChecks([2, 9, 16, 33, 50, 80])];
  const a = computeNodeSummaries(rows, { now: now(81) })['POW-9.04'];
  const shuffled = [...rows].reverse();
  shuffled.push(shuffled.shift());
  const b = computeNodeSummaries(shuffled, { now: now(81) })['POW-9.04'];
  assert.deepEqual(a, b);
});

test('stuck: 3 misses in a row', () => {
  const rows = [
    row({ question_id: 'q1', session_id: 's1', result: 'wrong', answered_at: at(0), received_at: at(0) }),
    row({ question_id: 'q2', session_id: 's1', result: 'wrong', answered_at: at(0, 1), received_at: at(0, 1) }),
    row({ question_id: 'q3', session_id: 's1', result: 'wrong', answered_at: at(0, 2), received_at: at(0, 2) })
  ];
  const s = computeNodeSummaries(rows, { now: now(1) })['POW-9.04'];
  assert.equal(s.level, 0);
  assert.equal(s.stuck, true);
  assert.equal(s.stuckReason, 'misses_in_a_row');
});

test('stuck: 12 counted node answers without reaching Learned', () => {
  const rows = [];
  for (let i = 0; i < 12; i++) {
    rows.push(
      row({
        question_id: `q-${i}`,
        session_id: 's1',
        band: 'easy', // never a harder band right, so never Learned
        answered_at: at(0, i),
        received_at: at(0, i)
      })
    );
  }
  const s = computeNodeSummaries(rows, { now: now(1) })['POW-9.04'];
  assert.equal(s.level, 0);
  assert.equal(s.nodeAnswers, 12);
  assert.equal(s.stuck, true);
  assert.equal(s.stuckReason, 'many_answers');
});

test('toNodeLevels output has only level, needsRefresh and stuck', () => {
  const summaries = computeNodeSummaries(learnedRows('s1', 0), { now: now(1) });
  const levels = toNodeLevels(summaries);
  assert.deepEqual(Object.keys(levels['POW-9.04']).sort(), ['level', 'needsRefresh', 'stuck']);
  assert.deepEqual(levels, { 'POW-9.04': { level: 1, needsRefresh: false, stuck: false } });
});

test('getNodeLevels returns {} when the loader throws', async () => {
  const levels = await getNodeLevels('learner-1', {
    loadAnswers: async () => {
      throw new Error('table does not exist');
    }
  });
  assert.deepEqual(levels, {});
});

test('Needs refresh is not cleared by one right you_do_check in a new session', () => {
  const rows = learnedRows('s1', 0);
  rows.push(...rightChecks([2, 9, 16])); // level 3
  rows.push(reviewRow({ day: 33, session: 'w1', result: 'wrong' })); // -> level 2
  rows.push(reviewRow({ day: 35, session: 'w2', result: 'wrong' })); // -> level 1, refresh
  rows.push(
    row({
      session_id: 's2',
      question_id: 'check-s2',
      phase: 'you_do_check',
      slot: 'node',
      result: 'correct',
      answered_at: at(40),
      received_at: at(40)
    })
  );
  const s = computeNodeSummaries(rows, { now: now(41) })['POW-9.04'];
  assert.equal(s.needsRefresh, true);
  assert.equal(s.level, 1);
});

test('practise answers without round answers do not make a node Learned', () => {
  const rows = [];
  for (let i = 0; i < 6; i++) {
    rows.push(
      row({
        session_id: 's1',
        question_id: `s1-q${i}`,
        phase: 'round',
        slot: 'node',
        band: i < 2 ? 'standard' : 'easy',
        result: i < 2 ? 'correct' : 'wrong',
        answered_at: at(0, i),
        received_at: at(0, i)
      })
    );
  }
  for (let i = 0; i < 3; i++) {
    rows.push(
      row({
        session_id: 's2',
        question_id: `s2-p${i}`,
        phase: 'practise',
        slot: 'node',
        result: 'correct',
        answered_at: at(1, i),
        received_at: at(1, i)
      })
    );
  }
  const s = computeNodeSummaries(rows, { now: now(2) })['POW-9.04'];
  assert.equal(s.level, 0);
});

test('a sitting already running when Needs refresh began cannot clear it', () => {
  const rows = learnedRows('s1', 0);
  rows.push(...rightChecks([2, 9, 16])); // level 3, nextCheckAt day 33
  rows.push(row({ session_id: 'ongoing', question_id: 'og-1', phase: 'round', slot: 'node', band: 'standard', answered_at: at(33), received_at: at(33) }));
  rows.push(row({ session_id: 'ongoing', question_id: 'og-2', phase: 'round', slot: 'node', band: 'standard', answered_at: at(33, 1), received_at: at(33, 1) }));
  rows.push(reviewRow({ day: 34, session: 'w1', question_id: 'w1-q', result: 'wrong' })); // -> level 2
  rows.push(reviewRow({ day: 36, session: 'w2', question_id: 'w2-q', result: 'wrong' })); // -> level 1, refresh
  for (let i = 3; i <= 7; i++) {
    rows.push(row({ session_id: 'ongoing', question_id: `og-${i}`, phase: 'round', slot: 'node', band: 'standard', answered_at: at(40, i), received_at: at(40, i) }));
  }
  const s = computeNodeSummaries(rows, { now: now(41) })['POW-9.04'];
  assert.equal(s.needsRefresh, true);
});

test('interleaved sessions are counted separately and both can reach Learned', () => {
  const rows = [];
  for (let i = 0; i < 10; i++) {
    const session = i % 2 === 0 ? 'a' : 'b';
    const q = Math.floor(i / 2);
    rows.push(
      row({
        session_id: session,
        question_id: `${session}-q${q}`,
        phase: 'round',
        slot: 'node',
        band: 'standard',
        answered_at: at(0, i),
        received_at: at(0, i)
      })
    );
  }
  const s = computeNodeSummaries(rows, { now: now(1) })['POW-9.04'];
  assert.equal(s.level, 1); // one sitting reached its own 5 round answers
});

test('we_do wrong then practise wrong on the same question_id both count', () => {
  const rows = [
    row({ session_id: 's1', question_id: 'POW-9.04/we-1', phase: 'we_do', slot: 'node', result: 'wrong', answered_at: at(0), received_at: at(0) }),
    row({ session_id: 's1', question_id: 'POW-9.04/we-1', phase: 'practise', slot: 'node', result: 'wrong', answered_at: at(0, 1), received_at: at(0, 1) })
  ];
  const s = computeNodeSummaries(rows, { now: now(1) })['POW-9.04'];
  assert.equal(s.nodeAnswers, 2);
});

test('the same question in round 1 and round 2 counts twice', () => {
  const rows = [
    row({ session_id: 's1', question_id: 'q-1', phase: 'round', slot: 'node', round_number: 1, answered_at: at(0), received_at: at(0) }),
    row({ session_id: 's1', question_id: 'q-1', phase: 'round', slot: 'node', round_number: 2, answered_at: at(0, 1), received_at: at(0, 1) })
  ];
  const s = computeNodeSummaries(rows, { now: now(1) })['POW-9.04'];
  assert.equal(s.nodeAnswers, 2);
});

test('a right record after a right first try changes nothing', () => {
  const rows = [
    row({ session_id: 's1', question_id: 'q-1', phase: 'round', slot: 'node', result: 'correct', answered_at: at(0), received_at: at(0) }),
    row({ session_id: 's1', question_id: 'q-1', phase: 'round', slot: 'node', result: 'correct', answered_at: at(0, 1), received_at: at(0, 1) })
  ];
  const s = computeNodeSummaries(rows, { now: now(1) })['POW-9.04'];
  assert.equal(s.nodeAnswers, 1);
  assert.ok(Math.abs(s.estimate - bktUpdate(masteryConfig.bkt.pInit, true)) < 1e-9);
});

test('two right retries after one miss count once', () => {
  const rows = [
    row({ session_id: 's1', question_id: 'q-1', phase: 'round', slot: 'node', result: 'wrong', answered_at: at(0), received_at: at(0) }),
    row({ session_id: 's1', question_id: 'q-1', phase: 'round', slot: 'node', result: 'correct', answered_at: at(0, 1), received_at: at(0, 1) }),
    row({ session_id: 's1', question_id: 'q-1', phase: 'round', slot: 'node', result: 'correct', answered_at: at(0, 2), received_at: at(0, 2) })
  ];
  const s = computeNodeSummaries(rows, { now: now(1) })['POW-9.04'];
  const expected = applyEvidence(bktUpdate(masteryConfig.bkt.pInit, false), true, masteryConfig.hintedCorrectWeight);
  assert.equal(s.nodeAnswers, 1);
  assert.ok(Math.abs(s.estimate - expected) < 1e-9);
});

test('recentMistakes leaves out entries with no mistake and no failing step', () => {
  const rows = [
    row({ question_id: 'q1', session_id: 's1', result: 'wrong', mistake_id: 'M1', failing_step_id: null, answered_at: at(0), received_at: at(0) }),
    row({ question_id: 'q2', session_id: 's1', result: 'wrong', mistake_id: null, failing_step_id: 'S2', answered_at: at(0, 1), received_at: at(0, 1) }),
    row({ question_id: 'q3', session_id: 's1', result: 'wrong', mistake_id: null, failing_step_id: null, answered_at: at(0, 2), received_at: at(0, 2) })
  ];
  const s = computeNodeSummaries(rows, { now: now(1) })['POW-9.04'];
  assert.deepEqual(s.recentMistakes, [
    { failingStepId: 'S2', count: 1 },
    { mistakeId: 'M1', count: 1 }
  ]);
});

test('fade never raises an estimate that is already below pInit', () => {
  const rows = [row({ question_id: 'q1', session_id: 's1', result: 'wrong', answered_at: at(0), received_at: at(0) })];
  const s = computeNodeSummaries(rows, { now: now(22) })['POW-9.04'];
  const below = bktUpdate(masteryConfig.bkt.pInit, false); // < pInit
  assert.ok(below < masteryConfig.bkt.pInit);
  assert.equal(s.estimate, below); // unchanged, not raised to pInit
});

test('an answer later than now is counted at now, not dropped', () => {
  const rows = [
    row({ session_id: 's1', question_id: 'q-future', phase: 'round', slot: 'node', band: 'standard', answered_at: at(10), received_at: at(10) }),
    ...learnedRows('s1', 0).slice(0, 4)
  ];
  const s = computeNodeSummaries(rows, { now: now(1) })['POW-9.04'];
  assert.equal(s.level, 1);
});

test('loadLearnerAnswers reads every page when there are more than 1000 rows', async () => {
  const TOTAL = 2500;
  const calls = [];
  const orderCols = [];
  const fakeClient = {
    from(table) {
      assert.equal(table, 'learner_node_answers');
      const query = {
        order(col) {
          orderCols.push(col);
          return query;
        },
        async range(from, to) {
          calls.push([from, to]);
          const data = [];
          for (let i = from; i <= to && i < TOTAL; i++) data.push({ id: `row-${i}` });
          return { data, error: null };
        }
      };
      return {
        select() {
          return {
            eq(field, value) {
              assert.equal(field, 'learner_id');
              assert.equal(value, 'learner-1');
              return query;
            }
          };
        }
      };
    }
  };

  const rows = await loadLearnerAnswers('learner-1', fakeClient);
  assert.equal(rows.length, TOTAL);
  assert.deepEqual(calls, [
    [0, 999],
    [1000, 1999],
    [2000, 2999]
  ]);
  assert.deepEqual([...new Set(orderCols)], ['answered_at', 'id']);
});

test('a close answer counts as a miss in mastery, exactly like a wrong one', () => {
  const build = (result) => [
    row({ question_id: 'q1', session_id: 's1', result, answered_at: at(0), received_at: at(0) }),
    row({ question_id: 'q1', session_id: 's1', result: 'correct', answered_at: at(0, 1), received_at: at(0, 1) })
  ];
  assert.deepEqual(
    computeNodeSummaries(build('close'), { now: now(1) }),
    computeNodeSummaries(build('wrong'), { now: now(1) })
  );
});
