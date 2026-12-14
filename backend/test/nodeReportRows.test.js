import test from 'node:test';
import assert from 'node:assert/strict';
import { buildNodeReportRows } from '../learner/services/nodeReportRows.js';

const answer = (id, result, extra = {}) => ({
  id: String(id), session_id: 's1', node_id: 'WHL-7.01', question_id: `q${id}`, phase: 'practise', slot: 'node',
  result, round_number: 1, answered_at: `2026-12-14T06:0${id}:00Z`, received_at: `2026-12-14T06:0${id}:00Z`, ...extra
});

test('no answers gives empty rows', () => {
  const out = buildNodeReportRows([], { now: new Date('2026-12-14T07:00:00Z') });
  assert.deepEqual([out.progressRows, out.masteryRows, out.attempts], [[], [], []]);
});

test('score is first tries only; probes and i_do taps are left out', () => {
  const out = buildNodeReportRows([
    answer(1, 'correct'),
    answer(2, 'wrong'),
    answer(3, 'correct', { question_id: 'q2' }),
    answer(4, 'wrong', { slot: 'probe' }),
    answer(5, 'wrong', { phase: 'i_do' })
  ], { now: new Date('2026-12-14T07:00:00Z') });
  assert.equal(out.progressRows.length, 1);
  assert.deepEqual(out.progressRows[0].session_review.score, { percentage: 50, correct: 1, total: 2 });
  assert.equal(out.attempts.length, 2);
});
