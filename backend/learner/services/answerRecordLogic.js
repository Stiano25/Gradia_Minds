// Pure validation and row shaping for learner answers. No database access here.

import { getNode } from '../../concept-brain/index.js';

export const PHASES = ['i_do', 'you_do_check', 'we_do', 'practise', 'round'];
export const SLOTS = ['node', 'review', 'probe'];
export const BANDS = ['easy', 'standard', 'exam'];
export const RESULTS = ['correct', 'wrong', 'wrong_form', 'close'];
// A 'close' answer is a wrong answer one small slip from right; slip says which kind.
export const SLIPS = ['sign', 'rounding', 'places', 'point', 'sum', 'order'];

const UUID_RE = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
const ISO_DATETIME_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?(?:Z|[+-]\d{2}:\d{2})$/;
const ID_MAX = 100;
const ANSWER_MAX = 200;
const PROMPT_MAX = 1000;
const TAPPED_LINE_MAX = 200;
const UNIT_PICK_MAX = 60;
const TIME_MS_MAX = 3600000;
const ATTEMPT_MAX = 32767;
const ROUND_MAX = 2147483647;
const POSITION_MAX = 32767;

const hasNull = (v) => typeof v === 'string' && v.includes('\u0000');
const isId = (v) => typeof v === 'string' && v.length > 0 && v.length <= ID_MAX && !v.includes('\u0000');
const isUuid = (v) => typeof v === 'string' && UUID_RE.test(v);

/**
 * Validate one answer item and shape it into a DB row.
 * Returns { ok: true, row } or { ok: false, clientAnswerId, reason }.
 */
export function validateAnswer(learnerId, item) {
  const bad = (reason) => ({
    ok: false,
    clientAnswerId: item && typeof item === 'object' ? (item.client_answer_id ?? null) : null,
    reason,
  });

  if (!item || typeof item !== 'object' || Array.isArray(item)) return bad('not an object');

  if (!isUuid(item.client_answer_id)) return bad('invalid client_answer_id');
  if (!isUuid(item.session_id)) return bad('invalid session_id');

  if (!isId(item.lesson_node_id)) return bad('invalid lesson_node_id');
  if (!getNode(item.lesson_node_id)) return bad('unknown lesson node');

  if (!isId(item.node_id)) return bad('invalid node_id');
  if (!getNode(item.node_id)) return bad('unknown node');

  if (!isId(item.question_id)) return bad('invalid question_id');

  if (typeof item.question_prompt !== 'string' || item.question_prompt.length === 0 || item.question_prompt.length > PROMPT_MAX || hasNull(item.question_prompt)) {
    return bad('invalid question_prompt');
  }

  if (!PHASES.includes(item.phase)) return bad('invalid phase');

  const slot = item.slot ?? 'node';
  if (!SLOTS.includes(slot)) return bad('invalid slot');

  if (item.band != null && !BANDS.includes(item.band)) return bad('invalid band');
  if (item.is_word_question != null && typeof item.is_word_question !== 'boolean') return bad('invalid is_word_question');

  if (typeof item.typed_answer !== 'string' || item.typed_answer.length === 0 || item.typed_answer.length > ANSWER_MAX || hasNull(item.typed_answer)) {
    return bad('invalid typed_answer');
  }

  if (!RESULTS.includes(item.result)) return bad('invalid result');
  if (item.result === 'close' ? !SLIPS.includes(item.slip) : item.slip != null) return bad('invalid slip');

  if (!Number.isInteger(item.attempt_number) || item.attempt_number < 1 || item.attempt_number > ATTEMPT_MAX) return bad('invalid attempt_number');
  if (typeof item.hint_used !== 'boolean') return bad('invalid hint_used');

  if (item.mistake_id != null && !isId(item.mistake_id)) return bad('invalid mistake_id');
  if (item.failing_step_id != null && !isId(item.failing_step_id)) return bad('invalid failing_step_id');

  if (item.time_ms != null && (!Number.isInteger(item.time_ms) || item.time_ms < 0 || item.time_ms > TIME_MS_MAX)) return bad('invalid time_ms');
  if (item.confidence_stars != null && (!Number.isInteger(item.confidence_stars) || item.confidence_stars < 1 || item.confidence_stars > 3)) return bad('invalid confidence_stars');
  if (item.tapped_line != null && (typeof item.tapped_line !== 'string' || item.tapped_line.length > TAPPED_LINE_MAX || hasNull(item.tapped_line))) return bad('invalid tapped_line');
  if (item.unit_pick != null && (typeof item.unit_pick !== 'string' || item.unit_pick.length === 0 || item.unit_pick.length > UNIT_PICK_MAX || hasNull(item.unit_pick))) return bad('invalid unit_pick');
  if (item.round_number != null && (!Number.isInteger(item.round_number) || item.round_number < 0 || item.round_number > ROUND_MAX)) return bad('invalid round_number');
  if (item.position_in_round != null && (!Number.isInteger(item.position_in_round) || item.position_in_round < 0 || item.position_in_round > POSITION_MAX)) return bad('invalid position_in_round');

  if (typeof item.answered_at !== 'string' || !ISO_DATETIME_RE.test(item.answered_at)) return bad('invalid answered_at');
  const answeredAt = new Date(item.answered_at);
  if (Number.isNaN(answeredAt.getTime())) return bad('invalid answered_at');

  const row = {
    learner_id: learnerId,
    client_answer_id: item.client_answer_id,
    session_id: item.session_id,
    lesson_node_id: item.lesson_node_id,
    node_id: item.node_id,
    question_id: item.question_id,
    question_prompt: item.question_prompt,
    phase: item.phase,
    slot,
    band: item.band ?? null,
    is_word_question: item.is_word_question ?? null,
    typed_answer: item.typed_answer,
    result: item.result,
    attempt_number: item.attempt_number,
    hint_used: item.hint_used,
    mistake_id: item.mistake_id ?? null,
    failing_step_id: item.failing_step_id ?? null,
    time_ms: item.time_ms ?? null,
    confidence_stars: item.confidence_stars ?? null,
    tapped_line: item.tapped_line ?? null,
    round_number: item.round_number ?? null,
    position_in_round: item.position_in_round ?? null,
    answered_at: answeredAt.toISOString(),
  };

  // The slip column exists only after the 'close' migration; plain rows must not mention it.
  if (item.result === 'close') row.slip = item.slip;
  // The unit_pick column exists only after the 'unit pick' migration; rows must not mention it when no chip was picked.
  if (item.unit_pick != null) row.unit_pick = item.unit_pick;

  return { ok: true, row };
}

/**
 * Validate a batch. One bad item does not block the others.
 * Returns { rows, rejected: [{ clientAnswerId, reason }] }.
 */
export function validateAnswers(learnerId, items) {
  const rows = [];
  const rejected = [];
  const seen = new Set();
  for (const item of items) {
    const result = validateAnswer(learnerId, item);
    if (result.ok) {
      if (!seen.has(result.row.client_answer_id)) {
        seen.add(result.row.client_answer_id);
        rows.push(result.row);
      }
    } else {
      rejected.push({ clientAnswerId: result.clientAnswerId, reason: result.reason });
    }
  }
  return { rows, rejected };
}
