import test from 'node:test';
import assert from 'node:assert/strict';
import { buildNodeParentReport } from '../parent/services/nodeParentReportLogic.js';
import { getNodeParentReport } from '../parent/services/nodeParentReportService.js';
import { parentReportMasteryConfig } from '../config/parentReportMastery.js';
import { nairobiWeekWindow } from '../parent/services/parentWeeklyReportLogic.js';

const DAY = 24 * 60 * 60 * 1000;
const BASE = new Date('2026-11-30T00:00:00.000Z').getTime(); // Monday
const at = (day, hour = 12) => new Date(BASE + day * DAY + hour * 3600000).toISOString();
const now = (day, hour = 12) => new Date(BASE + day * DAY + hour * 3600000);
const weekStart = new Date(BASE);

let seq = 0;
function row(overrides = {}) {
  seq += 1;
  const defaults = {
    id: `r-${seq}`,
    session_id: 's1',
    node_id: 'POW-9.04',
    question_id: `q-${seq}`,
    phase: 'round',
    slot: 'node',
    band: 'easy',
    is_word_question: null,
    result: 'correct',
    mistake_id: null,
    failing_step_id: null,
    round_number: null,
    answered_at: at(0),
    received_at: at(0)
  };
  return { ...defaults, ...overrides };
}

function nodeRow(nodeId, { session, q, result = 'correct', slip = null, band = 'easy', day = 0, hour = 0 }) {
  return row({
    node_id: nodeId,
    session_id: session,
    question_id: q,
    result,
    slip,
    band,
    phase: 'round',
    slot: 'node',
    answered_at: at(day, hour),
    received_at: at(day, hour)
  });
}

function learnedRows(nodeId, sessionId, day = 0) {
  const rows = [];
  for (let i = 0; i < 5; i++) {
    rows.push(
      nodeRow(nodeId, { session: sessionId, q: `${sessionId}-q${i}`, band: i === 0 ? 'standard' : 'easy', day, hour: i })
    );
  }
  return rows;
}

function reviewRow(nodeId, { day, session, result = 'correct' }) {
  return row({
    node_id: nodeId,
    phase: 'round',
    slot: 'review',
    result,
    band: null,
    session_id: session,
    question_id: `${session}-q`,
    answered_at: at(day),
    received_at: at(day)
  });
}

function rightChecks(nodeId, days) {
  return days.map((day, i) => reviewRow(nodeId, { day, session: `c${i}-${day}` }));
}

function threeWrong(nodeId, prefix) {
  return [0, 1, 2].map((i) =>
    nodeRow(nodeId, { session: `${prefix}-${i}`, q: `${nodeId}-q${i}`, result: 'wrong', day: 0, hour: i })
  );
}

const LAST_DAY = { 0: 0, 1: 0, 2: 2, 3: 16, 4: 50, 5: 80, refresh: 35 };

function rowsForLevel(nodeId, level) {
  if (level === 0) return [nodeRow(nodeId, { session: 's0', q: 'q0', result: 'wrong', day: 0 })];
  const learned = learnedRows(nodeId, 'learn', 0);
  if (level === 1) return learned;
  if (level === 2) return [...learned, ...rightChecks(nodeId, [2])];
  if (level === 3) return [...learned, ...rightChecks(nodeId, [2, 9, 16])];
  if (level === 4) return [...learned, ...rightChecks(nodeId, [2, 9, 16, 33, 50])];
  if (level === 5) return [...learned, ...rightChecks(nodeId, [2, 9, 16, 33, 50, 80])];
  if (level === 'refresh') {
    return [
      ...learned,
      ...rightChecks(nodeId, [2, 9, 16]),
      reviewRow(nodeId, { day: 33, session: 'w1', result: 'wrong' }),
      reviewRow(nodeId, { day: 35, session: 'w2', result: 'wrong' })
    ];
  }
  throw new Error(`unknown level ${level}`);
}

// --- tests ---

test('empty rows give hasData false and no families', () => {
  const report = buildNodeParentReport([], { now: now(1), weekStart });
  assert.equal(report.hasData, false);
  assert.equal(report.practiceDays, 0);
  assert.deepEqual(report.families, []);
  assert.deepEqual(report.lessons, []);
  assert.equal(report.focus, null);
});

test('probe-only answers make no family but count a practice day', () => {
  const rows = [
    row({ node_id: 'FRAC-7.02', slot: 'probe', question_id: 'p1', session_id: 's1', answered_at: at(0), received_at: at(0) })
  ];
  const report = buildNodeParentReport(rows, { now: now(1), weekStart });
  assert.equal(report.families.length, 0);
  assert.equal(report.hasData, false);
  assert.equal(report.practiceDays, 1);
});

test('status: likely_gap, on_track and not_enough_data', () => {
  const rows = [
    ...threeWrong('FRAC-7.02', 'a'),
    ...learnedRows('WHL-7.15', 'learn', 0),
    nodeRow('DEC-7.03', { session: 'd', q: 'd1', result: 'wrong', day: 0, hour: 0 })
  ];
  const report = buildNodeParentReport(rows, { now: now(1), weekStart });
  const byId = Object.fromEntries(report.families.map((f) => [f.familyId, f]));
  assert.equal(byId.FRAC.status, 'likely_gap');
  assert.equal(byId.WHL.status, 'on_track');
  assert.equal(byId.DEC.status, 'not_enough_data');
});

test('a family is not on track while a lesson score is below the low-score line', () => {
  const rows = learnedRows('WHL-7.15', 'learn', 0); // 100% first try: on track
  const normal = buildNodeParentReport(rows, { now: now(1), weekStart });
  assert.equal(normal.families[0].status, 'on_track');

  const strict = { ...parentReportMasteryConfig, lowScorePercent: 101 };
  const report = buildNodeParentReport(rows, { now: now(1), weekStart, config: strict });
  assert.equal(report.families[0].status, 'likely_gap');
  assert.equal(report.families[0].gapSkills.length, 1);
});

test('a lesson scoring exactly the low-score line is still on track', () => {
  const rows = learnedRows('WHL-7.15', 'learn', 0);
  const exact = { ...parentReportMasteryConfig, lowScorePercent: 100 };
  const report = buildNodeParentReport(rows, { now: now(1), weekStart, config: exact });
  assert.equal(report.families[0].status, 'on_track');
});

test('gapSkills names the target lesson (findGapTarget result)', () => {
  const report = buildNodeParentReport(threeWrong('FRAC-7.02', 'a'), { now: now(1), weekStart });
  const frac = report.families.find((f) => f.familyId === 'FRAC');
  assert.equal(frac.status, 'likely_gap');
  assert.deepEqual(frac.gapSkills, ['LCM by the factor method']);
});

test('gapSkills has no duplicates and at most gapMaxListed', () => {
  const rows = [
    ...threeWrong('FRAC-7.01', 'a'),
    ...threeWrong('FRAC-7.02', 'b'),
    ...threeWrong('FRAC-7.03', 'c'),
    ...threeWrong('FRAC-7.04', 'd')
  ];
  const report = buildNodeParentReport(rows, { now: now(1), weekStart });
  const frac = report.families.find((f) => f.familyId === 'FRAC');
  assert.equal(frac.status, 'likely_gap');
  assert.ok(frac.gapSkills.length <= 3);
  assert.equal(new Set(frac.gapSkills).size, frac.gapSkills.length);
});

for (const [level, expectedStage] of [
  [0, 'started'],
  [1, 'learned'],
  [2, 'remembering'],
  [3, 'holding'],
  [4, 'strong'],
  [5, 'mastered'],
  ['refresh', 'needs_refresh']
]) {
  test(`stage word for ${level}`, () => {
    const rows = rowsForLevel('POW-9.04', level);
    const lastDay = LAST_DAY[level];
    const nowDate = now(lastDay + 1);
    const { weekStart: ws } = nairobiWeekWindow(nowDate);
    const report = buildNodeParentReport(rows, { now: nowDate, weekStart: ws });
    const lesson = report.lessons.find((l) => l.nodeId === 'POW-9.04');
    assert.ok(lesson, `POW-9.04 should be in lessons for level ${level}`);
    assert.equal(lesson.stage, expectedStage);
  });
}

test('practiceDays counts distinct Nairobi dates this week only', () => {
  const rows = [
    row({ node_id: 'FRAC-7.02', question_id: 'd0', session_id: 's1', answered_at: at(0), received_at: at(0) }),
    row({ node_id: 'FRAC-7.02', question_id: 'd1', session_id: 's1', answered_at: at(1), received_at: at(1) }),
    row({ node_id: 'FRAC-7.02', question_id: 'before', session_id: 's1', answered_at: at(-1), received_at: at(-1) })
  ];
  const report = buildNodeParentReport(rows, { now: now(2), weekStart });
  assert.equal(report.practiceDays, 2);
});

test('focus: the target of the first stuck node (isGap true)', () => {
  const report = buildNodeParentReport(threeWrong('FRAC-7.02', 'a'), { now: now(1), weekStart });
  assert.equal(report.focus.kind, 'outcome');
  assert.equal(report.focus.key, 'WHL-7.15');
  assert.equal(report.focus.name, 'LCM by the factor method');
  assert.equal(report.focus.isGap, true);
});

test('focus: the first Needs refresh node when nothing is stuck', () => {
  const rows = rowsForLevel('POW-9.04', 'refresh');
  const report = buildNodeParentReport(rows, {
    now: now(36),
    weekStart: nairobiWeekWindow(now(36)).weekStart
  });
  assert.equal(report.focus.kind, 'outcome');
  assert.equal(report.focus.key, 'POW-9.04');
  assert.equal(report.focus.isGap, true);
});

test('focus: the most recently worked-on node when there is no gap', () => {
  const rows = [
    nodeRow('WHL-7.15', { session: 'w1', q: 'w1-q', day: 0, hour: 0 }),
    nodeRow('FRAC-7.02', { session: 'f1', q: 'f1-q', day: 0, hour: 5 })
  ];
  const report = buildNodeParentReport(rows, { now: now(1), weekStart });
  assert.equal(report.focus.kind, 'outcome');
  assert.equal(report.focus.key, 'FRAC-7.02');
  assert.equal(report.focus.isGap, false);
});

test('focus: a stuck node with no target falls back to the stuck node itself (isGap true)', () => {
  const report = buildNodeParentReport(threeWrong('WHL-7.01', 'a'), { now: now(1), weekStart });
  assert.equal(report.focus.kind, 'outcome');
  assert.equal(report.focus.key, 'WHL-7.01');
  assert.equal(report.focus.name, 'Place value and total value up to hundreds of millions');
  assert.equal(report.focus.isGap, true);
});

test('gapSkills: a Needs-refresh-only node names itself, not its unlearned prerequisite', () => {
  const rows = rowsForLevel('FRAC-7.02', 'refresh');
  const report = buildNodeParentReport(rows, {
    now: now(36),
    weekStart: nairobiWeekWindow(now(36)).weekStart
  });
  const frac = report.families.find((f) => f.familyId === 'FRAC');
  assert.equal(frac.status, 'likely_gap');
  assert.deepEqual(frac.gapSkills, ['Add fractions and mixed numbers']);
});

test('the output carries no level number, estimate or schedule date', () => {
  const rows = [...threeWrong('FRAC-7.02', 'a'), ...learnedRows('WHL-7.15', 'learn', 0)];
  const report = buildNodeParentReport(rows, { now: now(1), weekStart });
  assert.ok(report.families.length > 0);
  for (const family of report.families) {
    assert.deepEqual(Object.keys(family).sort(), [
      'familyId',
      'familyName',
      'familyNameSw',
      'gapSkills',
      'latestActivityAt',
      'status'
    ]);
  }
  for (const lesson of report.lessons) {
    assert.deepEqual(Object.keys(lesson).sort(), ['familyId', 'nodeId', 'slips', 'stage', 'title']);
    assert.deepEqual(Object.keys(lesson.slips).sort(), ['rounding', 'sign', 'total']);
  }
  assert.ok(report.focus);
  assert.deepEqual(Object.keys(report.focus).sort(), ['familyId', 'familyName', 'isGap', 'key', 'kind', 'name']);
});

test('slips: close answers are counted by kind for their node', () => {
  const rows = [
    nodeRow('FRAC-7.02', { session: 's1', q: 'q1', result: 'correct', day: 0, hour: 0 }),
    nodeRow('FRAC-7.02', { session: 's1', q: 'q2', result: 'wrong', day: 0, hour: 1 }),
    nodeRow('FRAC-7.02', { session: 's2', q: 'q3', result: 'close', slip: 'sign', day: 0, hour: 2 }),
    nodeRow('FRAC-7.02', { session: 's3', q: 'q4', result: 'close', slip: 'sign', day: 0, hour: 3 }),
    nodeRow('FRAC-7.02', { session: 's4', q: 'q5', result: 'close', slip: 'rounding', day: 0, hour: 4 }),
    nodeRow('FRAC-7.02', { session: 's5', q: 'q6', result: 'close', slip: null, day: 0, hour: 5 })
  ];
  const report = buildNodeParentReport(rows, { now: now(1), weekStart });
  const lesson = report.lessons.find((l) => l.nodeId === 'FRAC-7.02');
  assert.ok(lesson, 'FRAC-7.02 should be in lessons');
  assert.deepEqual(lesson.slips, { sign: 2, rounding: 1, total: 4 });
});

test('slips: a node with no close answers has all zeros', () => {
  const rows = [
    nodeRow('WHL-7.15', { session: 'w1', q: 'w1-q', result: 'correct', day: 0, hour: 0 }),
    nodeRow('WHL-7.15', { session: 'w2', q: 'w2-q', result: 'wrong', day: 0, hour: 1 })
  ];
  const report = buildNodeParentReport(rows, { now: now(1), weekStart });
  const lesson = report.lessons.find((l) => l.nodeId === 'WHL-7.15');
  assert.ok(lesson, 'WHL-7.15 should be in lessons');
  assert.deepEqual(lesson.slips, { sign: 0, rounding: 0, total: 0 });
});

test('slips: an unknown slip kind counts only in the total', () => {
  const rows = [
    nodeRow('WHL-7.15', { session: 'w1', q: 'w1-q', result: 'close', slip: 'places', day: 0, hour: 0 }),
    nodeRow('WHL-7.15', { session: 'w2', q: 'w2-q', result: 'close', slip: 'sign', day: 0, hour: 1 })
  ];
  const report = buildNodeParentReport(rows, { now: now(1), weekStart });
  const lesson = report.lessons.find((l) => l.nodeId === 'WHL-7.15');
  assert.deepEqual(lesson.slips, { sign: 1, rounding: 0, total: 2 });
});

test('getNodeParentReport returns the empty shape on a database error', async () => {
  const report = await getNodeParentReport('child-1', {
    now: now(1),
    loadAnswers: async () => {
      throw new Error('table does not exist');
    }
  });
  assert.deepEqual(report, { hasData: false, practiceDays: 0, roundsThisWeek: 0, families: [], lessons: [], focus: null });
});


test('roundsThisWeek counts each lesson round once, however many answers it has', () => {
  const rows = [
    { ...nodeRow('WHL-7.15', { session: 'r1', q: 'a', result: 'right', day: 0, hour: 1 }), round_number: 1 },
    { ...nodeRow('WHL-7.15', { session: 'r1', q: 'b', result: 'right', day: 0, hour: 1 }), round_number: 1 },
    { ...nodeRow('WHL-7.15', { session: 'r2', q: 'c', result: 'right', day: 0, hour: 2 }), round_number: 2 },
    { ...nodeRow('WHL-7.15', { session: 'r3', q: 'd', result: 'right', day: 0, hour: 3 }), round_number: null }
  ];
  const report = buildNodeParentReport(rows, { now: now(1), weekStart });
  assert.equal(report.roundsThisWeek, 2);
});
