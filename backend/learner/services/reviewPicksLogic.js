// Pure weakest-first ranking for review slots. No database, no clock.
// Input: per-node summaries (server only) and the learner's raw answer rows.
// Output: ONLY [{ nodeId, band }]. It must never carry an estimate, level, date
// or schedule (see the header of masteryService.js).

import { masteryConfig as defaultConfig } from '../../config/mastery.js';
import { effectiveAnswerTime } from './masteryLogic.js';

const BAND_ORDER = ['easy', 'standard', 'exam'];

const showingKeyOf = (row) =>
  `${row.session_id}\u0000${row.question_id}\u0000${row.phase}\u0000${row.slot}\u0000${row.round_number ?? null}`;

/**
 * Per node: the band with the most wrong first tries (tie -> lower band; 'easy'
 * when none) and how many of the node's last `limit` first tries were wrong.
 */
export function collectMissData(rows, limit) {
  const sorted = [...(rows || [])].sort((a, b) => effectiveAnswerTime(a) - effectiveAnswerTime(b));
  const seen = new Set();
  const byNode = new Map();
  for (const row of sorted) {
    if (row.result !== 'correct' && row.result !== 'wrong') continue;
    if (row.slot !== 'node' && row.slot !== 'review') continue;
    const key = showingKeyOf(row);
    if (seen.has(key)) continue;
    seen.add(key);
    let entry = byNode.get(row.node_id);
    if (!entry) {
      entry = { firstTries: [], bandMisses: { easy: 0, standard: 0, exam: 0 } };
      byNode.set(row.node_id, entry);
    }
    const wrong = row.result === 'wrong';
    entry.firstTries.push(wrong);
    if (wrong && BAND_ORDER.includes(row.band)) entry.bandMisses[row.band] += 1;
  }
  const out = new Map();
  for (const [nodeId, entry] of byNode) {
    const recent = entry.firstTries.slice(-limit);
    let band = 'easy';
    let best = 0;
    for (const b of BAND_ORDER) {
      if (entry.bandMisses[b] > best) {
        best = entry.bandMisses[b];
        band = b;
      }
    }
    out.set(nodeId, { recentWrong: recent.filter(Boolean).length, band });
  }
  return out;
}

/**
 * Rank practised nodes weakest first: Needs refresh, then low estimate, then
 * more recent wrong first tries, then longest since last seen.
 */
export function rankReviewPicks(summaries, rows, config = defaultConfig) {
  const miss = collectMissData(rows, config.recentMistakesLimit);
  const list = Object.entries(summaries || {})
    .filter(([, s]) => s && s.nodeAnswers > 0)
    .map(([nodeId, s]) => ({
      nodeId,
      needsRefresh: s.needsRefresh === true,
      estimate: typeof s.estimate === 'number' ? s.estimate : 1,
      recentWrong: miss.get(nodeId)?.recentWrong ?? 0,
      lastSeen: s.lastSeenAt ? new Date(s.lastSeenAt).getTime() : 0,
      band: miss.get(nodeId)?.band ?? 'easy'
    }));
  list.sort((a, b) => {
    if (a.needsRefresh !== b.needsRefresh) return a.needsRefresh ? -1 : 1;
    if (a.estimate !== b.estimate) return a.estimate - b.estimate;
    if (a.recentWrong !== b.recentWrong) return b.recentWrong - a.recentWrong;
    if (a.lastSeen !== b.lastSeen) return a.lastSeen - b.lastSeen;
    return a.nodeId < b.nodeId ? -1 : a.nodeId > b.nodeId ? 1 : 0;
  });
  return list.slice(0, config.reviewPicksMax).map(({ nodeId, band }) => ({ nodeId, band }));
}
