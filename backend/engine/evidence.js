/**
 * Turns one played engine item ("Your turn" / "On your own") into the fields
 * of a skill attempt, so engine practice counts as BKT evidence like a quiz answer.
 * Pure: no database. "Watch me" (show) items are never evidence.
 */
import { outcomeKey } from '../utils/outcomeKey.js';
import { mistakeClass } from './core/mistakes.js';

const fail = (status, error) => ({ error, status });
const clampInt = (n, lo, hi) => Math.min(hi, Math.max(lo, Math.round(n)));
const isOptionalString = (v) => v == null || typeof v === 'string';

export const buildEngineEvidence = ({ lesson, body }) => {
  const items = lesson?.quiz?.engine?.items || lesson?.engine?.items;
  if (!Array.isArray(items)) return fail(404, 'This lesson has no engine plan');

  const b = body && typeof body === 'object' ? body : {};
  if (typeof b.itemId !== 'string' || !b.itemId) return fail(400, 'itemId is required');
  if (typeof b.correct !== 'boolean') return fail(400, 'correct must be a boolean');
  if (!Number.isFinite(Number(b.hintsUsed)) || Number(b.hintsUsed) < 0) {
    return fail(400, 'hintsUsed must be a number >= 0');
  }
  if (!isOptionalString(b.errorKind)) return fail(400, 'errorKind must be a string or null');
  if (!isOptionalString(b.mistake)) return fail(400, 'mistake must be a string or null');
  if (!isOptionalString(b.methodId)) return fail(400, 'methodId must be a string or null');
  if (b.toolLevel != null && typeof b.toolLevel !== 'string' && typeof b.toolLevel !== 'number') {
    return fail(400, 'toolLevel must be a string, number or null');
  }
  if (b.ms != null && !Number.isFinite(Number(b.ms))) return fail(400, 'ms must be a number or null');

  let item = items.find((it) => it?.id === b.itemId);
  if (!item) {
    // Adapted lessons send practice-pool ids: eng-<o>-pool-<k> maps to pools[o-1].sets[k-1].
    const m = /^eng-(\d+)-pool-(\d+)$/.exec(b.itemId);
    const pools = lesson?.quiz?.engine?.pools || lesson?.engine?.pools;
    const pool = m && pools && typeof pools === 'object' ? pools[String(Number(m[1]) - 1)] : null;
    if (pool && Array.isArray(pool.sets) && pool.sets[Number(m[2]) - 1]) {
      item = { id: b.itemId, outcome: pool.outcome, method: pool.method, mode: 'try' };
    }
  }
  if (!item) return fail(404, 'Engine item not found');
  if (item.mode === 'show') return fail(400, 'Watch-me items are not recorded');
  const outcomeText = typeof item.outcome === 'string' ? item.outcome.trim() : '';
  if (!outcomeText) return fail(400, 'Engine item has no learning outcome');

  const hintsUsed = clampInt(Number(b.hintsUsed), 0, 50);
  const ms = b.ms == null ? null : clampInt(Number(b.ms), 0, 600000);
  const errorKind = b.errorKind || null;
  // The named mistake behind a wrong pick (core/mistakes.js). Only known ids are kept; the class is worked out here.
  const mistake = !b.correct && errorKind && mistakeClass(b.mistake) ? b.mistake : null;

  return {
    learningOutcomeKey: outcomeKey(outcomeText),
    questionId: `engine:${item.id}`,
    skillFocus: item.outcome,
    correct: b.correct,
    phase: hintsUsed > 0 ? 'guided' : 'main',
    interactionType: 'engine_step',
    misconceptionKey: b.correct ? null : errorKind ? `engine:${errorKind}` : null,
    responseValue: {
      methodId: b.methodId ?? item.method,
      toolLevel: b.toolLevel ?? null,
      hintsUsed,
      errorKind,
      ...(mistake ? { mistake, mistakeClass: mistakeClass(mistake) } : {}),
      mode: item.mode
    },
    responseTimeMs: ms
  };
};
