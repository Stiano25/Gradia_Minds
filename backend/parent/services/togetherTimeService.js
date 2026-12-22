// "Together time": the weekday and time a parent picked to sit with their child.
// One row per parent and child. Times are Africa/Nairobi, which is UTC+3 all year.

import { getDbClient } from '../../config/supabase.js';
import { linkedChild } from './parentWeeklyReportService.js';

export const TOGETHER_TABLE = 'parent_together_times';
const OBSTACLES = ['no_time', 'child_tired', 'forgot', 'no_phone_or_data', 'other'];
const NAIROBI_OFFSET_MS = 3 * 60 * 60 * 1000;
const DAY_MS = 86400000;
const MIN_LEAD_MS = 30 * 60 * 1000;
const USUAL_WINDOW_DAYS = 28;
const USUAL_MIN_DAYS = 3;
const SLOT_FIELDS = 'weekday, local_time, next_session_at, outcome, obstacle, answered_at';

/** One switch for reminders. Only the exact value "true" turns it on. */
export const togetherRemindersEnabled = () => process.env.TOGETHER_REMINDERS_ENABLED === 'true';

export const isMissingTogetherTable = (error) => ['42P01', 'PGRST205'].includes(error?.code)
  && String(error.message || '').includes(TOGETHER_TABLE);

const fail = (message, status) => Object.assign(new Error(message), { status });
const notSetUp = () => fail('Together time is not set up yet', 503);
const dbError = (error) => (isMissingTogetherTable(error) ? notSetUp() : error);

export const validateTogetherSlot = ({ weekday, time } = {}) => {
  if (!Number.isInteger(weekday) || weekday < 0 || weekday > 6) throw fail('Choose a day', 400);
  if (typeof time !== 'string' || !/^([01]\d|2[0-3]):(00|15|30|45)$/.test(time)) {
    throw fail('Choose a time in 15-minute steps', 400);
  }
  return { weekday, time };
};

/** The next such weekday (0 = Monday) and time in Nairobi that is at least 30 minutes ahead. */
export const nextSessionAt = (weekday, time, now = new Date()) => {
  const [hours, minutes] = time.split(':').map(Number);
  const local = new Date(now.getTime() + NAIROBI_OFFSET_MS);
  const today = (local.getUTCDay() + 6) % 7;
  let at = Date.UTC(
    local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + ((weekday - today + 7) % 7), hours, minutes
  ) - NAIROBI_OFFSET_MS;
  if (at < now.getTime() + MIN_LEAD_MS) at += 7 * DAY_MS;
  return new Date(at);
};

/** Median Nairobi time of day, rounded to 15 minutes, from at least 3 different days. Otherwise null. */
export const usualPractiseTime = (timestamps) => {
  const local = timestamps
    .map((value) => new Date(value).getTime())
    .filter(Number.isFinite)
    .map((ms) => new Date(ms + NAIROBI_OFFSET_MS).toISOString());
  if (new Set(local.map((iso) => iso.slice(0, 10))).size < USUAL_MIN_DAYS) return null;
  const minutes = local
    .map((iso) => Number(iso.slice(11, 13)) * 60 + Number(iso.slice(14, 16)))
    .sort((a, b) => a - b);
  const middle = Math.floor(minutes.length / 2);
  const median = minutes.length % 2 ? minutes[middle] : (minutes[middle - 1] + minutes[middle]) / 2;
  const rounded = (Math.round(median / 15) * 15) % (24 * 60);
  return `${String(Math.floor(rounded / 60)).padStart(2, '0')}:${String(rounded % 60).padStart(2, '0')}`;
};

// The two places attempts are saved: the older lessons and the Grade 7-9 player.
const ATTEMPT_SOURCES = [
  { table: 'skill_attempts', child: 'user_id', at: 'created_at' },
  { table: 'learner_node_answers', child: 'learner_id', at: 'answered_at' }
];

const loadUsualTime = async (db, childId, now) => {
  const since = new Date(now.getTime() - USUAL_WINDOW_DAYS * DAY_MS).toISOString();
  const lists = await Promise.all(ATTEMPT_SOURCES.map(async (source) => {
    const { data, error } = await db.from(source.table)
      .select(source.at)
      .eq(source.child, childId)
      .gte(source.at, since)
      .order(source.at, { ascending: false })
      .limit(1000);
    // This line is optional: without the data it is simply not shown.
    if (error) {
      console.error(`Together time: could not read ${source.table}: ${error.message}`);
      return [];
    }
    return (data || []).map((row) => row[source.at]);
  }));
  return usualPractiseTime(lists.flat());
};

const shapeSlot = (row) => (row ? {
  weekday: row.weekday,
  time: String(row.local_time).slice(0, 5),
  nextSessionAt: new Date(row.next_session_at).toISOString(),
  outcome: row.outcome || null,
  obstacle: row.obstacle || null,
  answeredAt: row.answered_at || null
} : null);

const readSlot = (db, parentId, childId) => db.from(TOGETHER_TABLE)
  .select(SLOT_FIELDS)
  .eq('parent_id', parentId)
  .eq('child_id', childId)
  .maybeSingle();

// The screen only promises a reminder to a parent who would get one.
const parentTakesReminders = async (db, parentId) => {
  const { data, error } = await db.from('users')
    .select('phone, whatsapp_reminders_enabled')
    .eq('id', parentId)
    .maybeSingle();
  if (error) throw error;
  return Boolean(data?.phone) && data.whatsapp_reminders_enabled === true;
};

// `checkLink` is the same parent-child check the weekly report uses.
export const getTogetherTime = async (parentId, childId, { checkLink = linkedChild, now = new Date() } = {}) => {
  const { db } = await checkLink(parentId, childId);
  const remindersOn = togetherRemindersEnabled() && await parentTakesReminders(db, parentId);
  const { data, error } = await readSlot(db, parentId, childId);
  if (error) {
    if (isMissingTogetherTable(error)) return { available: false, remindersOn, slot: null, usualTime: null };
    throw error;
  }
  return { available: true, remindersOn, slot: shapeSlot(data), usualTime: await loadUsualTime(db, childId, now) };
};

export const saveTogetherTime = async (parentId, childId, body, { checkLink = linkedChild, now = new Date() } = {}) => {
  const { db } = await checkLink(parentId, childId);
  const { weekday, time } = validateTogetherSlot(body);
  const { data, error } = await db.from(TOGETHER_TABLE)
    .upsert({
      parent_id: parentId,
      child_id: childId,
      weekday,
      local_time: time,
      next_session_at: nextSessionAt(weekday, time, now).toISOString(),
      reminded_at: null,
      outcome: null,
      obstacle: null,
      answered_at: null,
      updated_at: now.toISOString()
    }, { onConflict: 'parent_id,child_id' })
    .select(SLOT_FIELDS)
    .single();
  if (error) throw dbError(error);
  return { slot: shapeSlot(data) };
};

export const answerTogetherTime = async (parentId, childId, body = {}, { checkLink = linkedChild, now = new Date() } = {}) => {
  const { db } = await checkLink(parentId, childId);
  const { outcome } = body;
  const obstacle = body.obstacle ?? null;
  if (!['happened', 'did_not_happen'].includes(outcome)) throw fail('Choose “We did it” or “Not this time”', 400);
  if (obstacle !== null && (outcome !== 'did_not_happen' || !OBSTACLES.includes(obstacle))) {
    throw fail('That reason cannot be saved', 400);
  }

  const { data: row, error: readError } = await readSlot(db, parentId, childId);
  if (readError) throw dbError(readError);
  if (!row) throw fail('No time has been picked', 404);
  if (row.outcome) throw fail('This time has already been answered', 409);
  if (new Date(row.next_session_at).getTime() > now.getTime()) throw fail('That time has not come yet', 409);

  // The time and empty outcome are matched again so a second tap or a new time is not overwritten.
  const { data, error } = await db.from(TOGETHER_TABLE)
    .update({ outcome, obstacle, answered_at: now.toISOString(), updated_at: now.toISOString() })
    .eq('parent_id', parentId)
    .eq('child_id', childId)
    .eq('next_session_at', row.next_session_at)
    .is('outcome', null)
    .select(SLOT_FIELDS)
    .maybeSingle();
  if (error) throw dbError(error);
  if (!data) throw fail('This time has already been answered', 409);
  return { slot: shapeSlot(data) };
};
