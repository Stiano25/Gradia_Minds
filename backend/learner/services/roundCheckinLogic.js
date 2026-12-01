// Pure validation and row shaping for learner round check-ins. No database access here.

import { getNode } from '../../concept-brain/index.js';

export const RATINGS = ['too_easy', 'just_right', 'too_hard'];

const UUID_RE = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
const ISO_DATETIME_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?(?:Z|[+-]\d{2}:\d{2})$/;
const ID_MAX = 100;
const ROUND_MAX = 2147483647;

const hasNull = (v) => typeof v === 'string' && v.includes('\u0000');
const isId = (v) => typeof v === 'string' && v.length > 0 && v.length <= ID_MAX && !v.includes('\u0000');
const isUuid = (v) => typeof v === 'string' && UUID_RE.test(v);

/**
 * Validate one round check-in and shape it into a DB row.
 * Returns { ok: true, row } or { ok: false, clientCheckinId, reason }.
 */
export function validateRoundCheckin(learnerId, item) {
  const bad = (reason) => ({
    ok: false,
    clientCheckinId: item && typeof item === 'object' ? (item.client_checkin_id ?? null) : null,
    reason,
  });

  if (!item || typeof item !== 'object' || Array.isArray(item)) return bad('not an object');

  if (!isUuid(item.client_checkin_id)) return bad('invalid client_checkin_id');
  if (!isUuid(item.session_id)) return bad('invalid session_id');

  if (!isId(item.lesson_node_id)) return bad('invalid lesson_node_id');
  if (!getNode(item.lesson_node_id)) return bad('unknown lesson node');

  if (!Number.isInteger(item.round_number) || item.round_number < 1 || item.round_number > ROUND_MAX) return bad('invalid round_number');
  if (!RATINGS.includes(item.rating)) return bad('invalid rating');

  if (typeof item.answered_at !== 'string' || hasNull(item.answered_at) || !ISO_DATETIME_RE.test(item.answered_at)) return bad('invalid answered_at');
  const answeredAt = new Date(item.answered_at);
  if (Number.isNaN(answeredAt.getTime())) return bad('invalid answered_at');

  const row = {
    learner_id: learnerId,
    client_checkin_id: item.client_checkin_id,
    session_id: item.session_id,
    lesson_node_id: item.lesson_node_id,
    round_number: item.round_number,
    rating: item.rating,
    answered_at: answeredAt.toISOString(),
  };

  return { ok: true, row };
}

/**
 * Validate a batch. One bad item does not block the others.
 * Returns { rows, rejected: [{ clientCheckinId, reason }] }.
 */
export function validateRoundCheckins(learnerId, items) {
  const rows = [];
  const rejected = [];
  const seen = new Set();
  for (const item of items) {
    const result = validateRoundCheckin(learnerId, item);
    if (result.ok) {
      if (!seen.has(result.row.client_checkin_id)) {
        seen.add(result.row.client_checkin_id);
        rows.push(result.row);
      }
    } else {
      rejected.push({ clientCheckinId: result.clientCheckinId, reason: result.reason });
    }
  }
  return { rows, rejected };
}
