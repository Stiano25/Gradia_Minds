import { getDbClient } from '../config/supabase.js';
import {
  listEligibleWhatsAppRecipients,
  processPendingWhatsAppMessages,
  queueAutomaticWhatsAppMessage
} from './messageService.js';
import {
  TOGETHER_TABLE,
  isMissingTogetherTable,
  togetherRemindersEnabled,
  rollOverSession,
  TOGETHER_ASK_MS
} from '../parent/services/togetherTimeService.js';

const TIME_ZONE = 'Africa/Nairobi';
const GRACE_PERIOD_MS = 60 * 60 * 1000;

const datePartsInNairobi = (date) => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(date);
  return Object.fromEntries(parts.map(({ type, value }) => [type, value]));
};

const dateKeyInNairobi = (date) => {
  const parts = datePartsInNairobi(date);
  return `${parts.year}-${parts.month}-${parts.day}`;
};

const dateOrdinal = (dateKey) => {
  const [year, month, day] = dateKey.split('-').map(Number);
  return Math.floor(Date.UTC(year, month - 1, day) / 86400000);
};

export const daysUntilNairobiDate = (target, now) =>
  dateOrdinal(dateKeyInNairobi(target)) - dateOrdinal(dateKeyInNairobi(now));

export const nairobiWeekStart = (date) => {
  const dateKey = dateKeyInNairobi(date);
  const weekday = new Date(`${dateKey}T12:00:00Z`).getUTCDay();
  const offset = (weekday + 6) % 7;
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day - offset)).toISOString().slice(0, 10);
};

const publicFrontendUrl = () => {
  const value = (process.env.FRONTEND_URL || '').split(',')[0].trim();
  if (!value) throw new Error('FRONTEND_URL is required to build parent notification links');
  const url = new URL(value);
  if (process.env.NODE_ENV === 'production' && url.protocol !== 'https:') {
    throw new Error('FRONTEND_URL must use HTTPS in production');
  }
  return url.origin;
};

const listAll = async (query) => {
  const rows = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await query.range(from, from + 999);
    if (error) throw error;
    rows.push(...(data || []));
    if (!data || data.length < 1000) return rows;
  }
};

const queueSubscriptionMessages = async (now, reportUrl) => {
  const db = getDbClient();
  const lowerBound = new Date(now.getTime() - 31 * 86400000).toISOString();
  const upperBound = new Date(now.getTime() + 4 * 86400000).toISOString();
  const subscriptions = await listAll(db.from('subscriptions')
    .select('id, parent_id, ends_at, status')
    .in('status', ['active', 'expired'])
    .gte('ends_at', lowerBound)
    .lte('ends_at', upperBound)
    .order('ends_at', { ascending: true }));
  if (!subscriptions.length) return 0;

  const parentIds = [...new Set(subscriptions.map((sub) => sub.parent_id).filter(Boolean))];
  const parents = [];
  for (let i = 0; i < parentIds.length; i += 100) {
    const { data, error } = await db.from('users')
      .select('id, name, phone, whatsapp_reminders_enabled')
      .eq('role', 'parent')
      .eq('whatsapp_reminders_enabled', true)
      .in('id', parentIds.slice(i, i + 100));
    if (error) throw error;
    parents.push(...(data || []));
  }
  const parentById = new Map(parents.map((parent) => [parent.id, parent]));

  let queued = 0;
  for (const subscription of subscriptions) {
    const parent = parentById.get(subscription.parent_id);
    if (!parent?.phone || !subscription.ends_at) continue;

    const endsAt = new Date(subscription.ends_at);
    const daysUntil = daysUntilNairobiDate(endsAt, now);
    let messageType = null;
    let text = null;
    if (subscription.status === 'active' && daysUntil === 3) {
      messageType = 'subscription_3_day';
      text = `Your Gradia Minds subscription ends in 3 days. Sign in to manage your plan: ${reportUrl}/parent/plans`;
    } else if (subscription.status === 'active' && daysUntil === 1) {
      messageType = 'subscription_1_day';
      text = `Your Gradia Minds subscription ends tomorrow. Sign in to manage your plan: ${reportUrl}/parent/plans`;
    } else if (endsAt.getTime() + GRACE_PERIOD_MS <= now.getTime()) {
      messageType = 'subscription_ended';
      text = `Your Gradia Minds subscription has ended and its one-hour grace period has passed. Renew your plan here: ${reportUrl}/parent/plans`;
    }

    if (!messageType) continue;
    const dedupeKey = `subscription:${subscription.id}:${endsAt.getTime()}:${messageType}`;
    const messageId = await queueAutomaticWhatsAppMessage({
      recipient: parent,
      text,
      messageType,
      dedupeKey
    });
    if (messageId) queued += 1;
  }
  return queued;
};

export const prepareDailyWhatsAppNotifications = async (now = new Date()) => {
  const frontendUrl = publicFrontendUrl();
  let queued = 0;
  const dateKey = dateKeyInNairobi(now);
  const weekday = new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, weekday: 'short' }).format(now);

  if (weekday === 'Mon') {
    const weekStart = nairobiWeekStart(now);
    const recipients = await listEligibleWhatsAppRecipients();
    for (const recipient of recipients) {
      await queueAutomaticWhatsAppMessage({
        recipient,
        messageType: 'weekly_report',
        text: `Your weekly Gradia Minds family learning report and suggested practice are ready. Sign in to view them securely: ${frontendUrl}/parent`,
        dedupeKey: `weekly-report:${recipient.id}:${weekStart}`
      });
      queued += 1;
    }
  }

  queued += await queueSubscriptionMessages(now, frontendUrl);
  const db = getDbClient();
  const retentionCutoff = new Date(now.getTime() - 90 * 86400000).toISOString();
  const { error: retireError } = await db
    .from('whatsapp_messages')
    .update({
      status: 'failed',
      retryable: false,
      next_attempt_at: null,
      error_code: 'retention_expired',
      error_message: 'Message expired before it could be sent.',
      updated_at: now.toISOString()
    })
    .lt('created_at', retentionCutoff)
    .in('status', ['pending', 'sending', 'failed']);
  if (retireError) throw retireError;

  const deliveries = await processPendingWhatsAppMessages({ limit: 40, now });
  const staleSendingCutoff = new Date(now.getTime() - 10 * 60 * 1000).toISOString();
  const { error: exhaustedError } = await db
    .from('whatsapp_messages')
    .update({
      status: 'failed',
      retryable: false,
      next_attempt_at: null,
      error_code: 'attempts_exhausted',
      error_message: 'Message could not be completed after repeated attempts.',
      updated_at: now.toISOString()
    })
    .eq('status', 'sending')
    .gte('attempt_count', 8)
    .lt('updated_at', staleSendingCutoff);
  if (exhaustedError) throw exhaustedError;

  const { error: redactError } = await db
    .from('whatsapp_messages')
    .update({
      body: '[message content expired]',
      recipient_phone: '[redacted]',
      recipient_parent_id: null,
      created_by: null,
      provider_message_id: null,
      dedupe_key: null,
      error_message: null,
      updated_at: now.toISOString()
    })
    .lt('created_at', retentionCutoff)
    .in('status', ['queued', 'sent', 'delivered', 'read', 'failed'])
    .neq('body', '[message content expired]');
  if (redactError) throw redactError;
  const { error: eventCleanupError } = await db
    .from('whatsapp_webhook_events')
    .delete()
    .lt('processed_at', retentionCutoff);
  if (eventCleanupError) throw eventCleanupError;

  return {
    date: dateKey,
    queued,
    processed: deliveries.length,
    failed: deliveries.filter((message) => message.status === 'failed').length
  };
};

const TOGETHER_AHEAD_MS = 15 * 60 * 1000;
const TOGETHER_OVERDUE_MS = 60 * 60 * 1000;

/**
 * One WhatsApp reminder per chosen "together" time. Not called from anywhere yet: it needs a job that
 * runs every 15 minutes. It only queues; that job must also send the pending messages.
 */
export const queueTogetherTimeReminders = async (now = new Date(), {
  db = getDbClient(),
  queue = queueAutomaticWhatsAppMessage
} = {}) => {
  if (!togetherRemindersEnabled()) return { queued: 0 };

  // Sessions nobody answered are closed here too, so next week's reminder still goes out.
  const { data: stale, error: staleError } = await db.from(TOGETHER_TABLE)
    .select('id, parent_id, child_id, weekday, local_time, next_session_at')
    .is('closed_at', null)
    .lt('next_session_at', new Date(now.getTime() - TOGETHER_ASK_MS).toISOString());
  if (staleError) {
    if (isMissingTogetherTable(staleError)) return { queued: 0 };
    throw staleError;
  }
  for (const row of stale || []) await rollOverSession(db, row, now);

  const { data: rows, error } = await db.from(TOGETHER_TABLE)
    .select('id, parent_id, child_id, next_session_at')
    .is('reminded_at', null)
    .is('closed_at', null)
    .gte('next_session_at', new Date(now.getTime() - TOGETHER_OVERDUE_MS).toISOString())
    .lte('next_session_at', new Date(now.getTime() + TOGETHER_AHEAD_MS).toISOString());
  if (error) {
    if (isMissingTogetherTable(error)) return { queued: 0 };
    throw error;
  }
  if (!rows?.length) return { queued: 0 };

  const frontendUrl = publicFrontendUrl();
  let queued = 0;
  for (const row of rows) {
    const { data: parent, error: parentError } = await db.from('users')
      .select('id, phone, whatsapp_reminders_enabled')
      .eq('id', row.parent_id)
      .eq('role', 'parent')
      .maybeSingle();
    if (parentError) throw parentError;
    if (!parent?.phone || parent.whatsapp_reminders_enabled !== true) continue;

    const { data: child, error: childError } = await db.from('users')
      .select('name')
      .eq('id', row.child_id)
      .maybeSingle();
    if (childError) throw childError;
    const firstName = String(child?.name || '').trim().split(/\s+/)[0];
    if (!firstName) continue;

    const messageId = await queue({
      recipient: parent,
      text: `It's time to sit with ${firstName} for a few minutes. Open Gradia Minds: ${frontendUrl}/parent`,
      messageType: 'together_time',
      dedupeKey: `together:${row.id}:${new Date(row.next_session_at).getTime()}`
    });
    if (!messageId) continue;

    const { error: markError } = await db.from(TOGETHER_TABLE)
      .update({ reminded_at: now.toISOString() })
      .eq('id', row.id)
      .eq('next_session_at', row.next_session_at)
      .is('reminded_at', null);
    if (markError) throw markError;
    queued += 1;
  }
  return { queued };
};
