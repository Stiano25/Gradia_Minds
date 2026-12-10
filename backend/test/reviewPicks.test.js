import test from 'node:test';
import assert from 'node:assert/strict';
import { rankReviewPicks, collectMissData } from '../learner/services/reviewPicksLogic.js';
import { masteryConfig } from '../config/mastery.js';

const sum = (o) => ({ nodeAnswers: 5, needsRefresh: false, estimate: 0.9, lastSeenAt: '2026-01-10T00:00:00Z', ...o });
let n = 0;
const row = (node, result, band, extra = {}) => ({
  id: String(++n), session_id: 's', node_id: node, question_id: `q${n}`, phase: 'round', slot: 'node',
  band, result, answered_at: new Date(2026, 0, 1, 0, n).toISOString(), received_at: new Date(2026, 0, 1, 0, n).toISOString(),
  round_number: 1, ...extra
});

test('needs refresh first, then low estimate', () => {
  const out = rankReviewPicks(
    { A: sum({ estimate: 0.3 }), B: sum({ needsRefresh: true, estimate: 0.99 }), C: sum({ estimate: 0.5 }) },
    [], masteryConfig);
  assert.deepEqual(out.map((p) => p.nodeId), ['B', 'A', 'C']);
});

test('ties: more recent wrong, then longest since review', () => {
  const rows = [row('A', 'wrong', 'easy'), row('B', 'correct', 'easy')];
  const out = rankReviewPicks(
    { A: sum({}), B: sum({}), C: sum({ lastSeenAt: '2026-01-02T00:00:00Z' }), D: sum({}) }, rows, masteryConfig);
  assert.deepEqual(out.map((p) => p.nodeId), ['A', 'C', 'B', 'D']);
});

test('unpractised nodes are left out and the list is capped', () => {
  const summaries = { X: sum({ nodeAnswers: 0 }) };
  for (let i = 0; i < 9; i++) summaries[`N${i}`] = sum({ estimate: 0.1 + i / 100 });
  const out = rankReviewPicks(summaries, [], masteryConfig);
  assert.equal(out.length, masteryConfig.reviewPicksMax);
  assert.ok(!out.some((p) => p.nodeId === 'X'));
});

test('band is where most wrong first tries are; tie lower band; easy if none', () => {
  const rows = [
    row('A', 'wrong', 'exam'), row('A', 'wrong', 'exam'), row('A', 'wrong', 'standard'),
    row('B', 'wrong', 'exam'), row('B', 'wrong', 'standard'),
    row('C', 'correct', 'exam')
  ];
  const m = collectMissData(rows, 10);
  assert.equal(m.get('A').band, 'exam');
  assert.equal(m.get('B').band, 'standard');
  assert.equal(m.get('C').band, 'easy');
});

test('only first tries count; output has only nodeId and band', () => {
  const first = row('A', 'wrong', 'exam');
  const retry = { ...first, id: 'r', result: 'wrong', band: 'exam' };
  const m = collectMissData([first, retry], 10);
  assert.equal(m.get('A').recentWrong, 1);
  const out = rankReviewPicks({ A: sum({}) }, [first], masteryConfig);
  assert.deepEqual(Object.keys(out[0]).sort(), ['band', 'nodeId']);
});
