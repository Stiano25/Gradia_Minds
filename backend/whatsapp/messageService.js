import crypto from 'node:crypto';
import { getDbClient } from '../config/supabase.js';
import { ReawapError, normalizeWhatsAppPhone, sendReawapText } from './reawapClient.js';

const MESSAGE_FIELDS = 'id, recipient_parent_id, recipient_phone, message_type, source, body, dedupe_key, idempotency_key, provider_message_id, status, attempt_count, retryable, next_attempt_at, error_code, error_message, created_by, created_at, updated_at, sent_at, delivered_at, read_at';
const ADMIN_RECIPIENT_LIMIT = 25;

const toPublicMessage = (row) => ({
  id: row.id,
  recipientParentId: row.recipient_parent_id,
  recipientPhone: row.recipient_phone,
  messageType: row.message_type,
  source: row.source,
  body: row.body,
  providerMessageId: row.provider_message_id,
  status: row.status,
  attemptCount: row.attempt_count,
  errorCode: row.error_code,
  errorMessage: row.error_message,
  createdAt: row.created_at,
  sentAt: row.sent_at,
  deliveredAt: row.delivered_at,
  readAt: row.read_at
});

export const getParentWhatsAppPreferences = async (parentId) => {
  const { data, error } = await getDbClient()
    .from('users')
    .select('phone, whatsapp_reminders_enabled')
    .eq('id', parentId)
    .eq('role', 'parent')
    .maybeSingle();

  if (error) throw error;
  if (!data) throw Object.assign(new Error('Parent account not found'), { status: 404 });
  return {
    phone: data.phone || null,
    enabled: data.whatsapp_reminders_enabled === true
  };
};

export const setParentWhatsAppPreference = async (parentId, enabled, source) => {
  if (enabled) {
    const preference = await getParentWhatsAppPreferences(parentId);
    if (!normalizeWhatsAppPhone(preference.phone)) {
      throw Object.assign(new Error('Add a valid phone number before enabling WhatsApp messages'), { status: 400 });
    }
  }

  const { data, error } = await getDbClient().rpc('set_whatsapp_preference', {
    p_parent_id: parentId,
    p_enabled: enabled,
    p_source: source
  });
  if (error) throw error;
  if (data !== true) throw Object.assign(new Error('Parent account not found'), { status: 404 });
  return getParentWhatsAppPreferences(parentId);
};

export const listEligibleWhatsAppRecipients = async () => {
  const { data, error } = await getDbClient()
    .from('users')
    .select('id, name, email, phone')
    .eq('role', 'parent')
    .eq('whatsapp_reminders_enabled', true)
    .not('phone', 'is', null)
    .order('name', { ascending: true })
    .limit(1000);

  if (error) throw error;
  return (data || [])
    .map((parent) => ({
      id: parent.id,
      name: parent.name,
      email: parent.email,
      phone: normalizeWhatsAppPhone(parent.phone)
    }))
    .filter((parent) => parent.phone);
};

const getMessage = async (id) => {
  const { data, error } = await getDbClient()
    .from('whatsapp_messages')
    .select(MESSAGE_FIELDS)
    .eq('id', id)
    .single();
  if (error) throw error;
  return data;
};

const enqueueMessage = async ({
  recipient,
  text,
  messageType,
  source,
  dedupeKey,
  createdBy = null
}) => {
  const phone = normalizeWhatsAppPhone(recipient.phone);
  if (!phone) throw Object.assign(new Error('Recipient phone number is invalid'), { status: 400 });

  const hashedKey = crypto.createHash('sha256').update(dedupeKey).digest('hex');
  const payload = {
    recipient_parent_id: recipient.id,
    recipient_phone: phone,
    message_type: messageType,
    source,
    body: text,
    dedupe_key: hashedKey,
    idempotency_key: hashedKey,
    created_by: createdBy
  };
  const { data, error } = await getDbClient()
    .from('whatsapp_messages')
    .insert(payload)
    .select(MESSAGE_FIELDS)
    .single();

  if (!error) return { row: data, created: true };
  if (error.code !== '23505') throw error;

  const { data: existing, error: existingError } = await getDbClient()
    .from('whatsapp_messages')
    .select(MESSAGE_FIELDS)
    .eq('dedupe_key', hashedKey)
    .maybeSingle();
  if (existingError) throw existingError;
  if (!existing) throw error;
  if (existing.body !== text || existing.recipient_parent_id !== recipient.id) {
    throw Object.assign(new Error('This request key was already used for a different message'), { status: 409 });
  }
  return { row: existing, created: false };
};

const updateMessage = async (id, updates) => {
  const { data, error } = await getDbClient()
    .from('whatsapp_messages')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select(MESSAGE_FIELDS)
    .single();
  if (error) throw error;
  return data;
};

const finishSendingMessage = async (id, updates) => {
  const { data, error } = await getDbClient()
    .from('whatsapp_messages')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .eq('status', 'sending')
    .select(MESSAGE_FIELDS)
    .maybeSingle();
  if (error) throw error;
  return data || getMessage(id);
};

const checkParentStillOptedIn = async (parentId) => {
  const { data, error } = await getDbClient()
    .from('users')
    .select('id, phone, whatsapp_reminders_enabled')
    .eq('id', parentId)
    .eq('role', 'parent')
    .maybeSingle();
  if (error) throw error;
  if (!data || data.whatsapp_reminders_enabled !== true) return null;
  const phone = normalizeWhatsAppPhone(data.phone);
  return phone ? { id: data.id, phone } : null;
};

const recordProviderUnsubscribe = async (parentId) => {
  const { error } = await getDbClient().rpc('set_whatsapp_preference', {
    p_parent_id: parentId,
    p_enabled: false,
    p_source: 'provider_unsubscribed'
  });
  if (error) throw error;
};

export const deliverWhatsAppMessage = async (messageId, { send = sendReawapText, now = new Date() } = {}) => {
  const row = await getMessage(messageId);
  if (['queued', 'sent', 'delivered', 'read'].includes(row.status)) return toPublicMessage(row);
  if (row.status === 'sending') {
    const lockAge = now.getTime() - Date.parse(row.updated_at);
    if (Number.isFinite(lockAge) && lockAge < 10 * 60 * 1000) return toPublicMessage(row);
  } else if (row.status === 'failed' && (
    row.retryable !== true ||
    (row.next_attempt_at && Date.parse(row.next_attempt_at) > now.getTime())
  )) {
    return toPublicMessage(row);
  } else if (!['pending', 'failed', 'sending'].includes(row.status)) {
    return toPublicMessage(row);
  }

  const parent = row.recipient_parent_id
    ? await checkParentStillOptedIn(row.recipient_parent_id)
    : null;
  if (!parent) {
    const skipped = await updateMessage(row.id, {
      status: 'failed',
      retryable: false,
      next_attempt_at: null,
      error_code: 'not_opted_in',
      error_message: 'Parent is not opted in or has no valid phone number'
    });
    return toPublicMessage(skipped);
  }

  const claimed = await getDbClient()
    .from('whatsapp_messages')
    .update({
      status: 'sending',
      attempt_count: row.attempt_count + 1,
      recipient_phone: parent.phone,
      next_attempt_at: null,
      error_code: null,
      error_message: null,
      updated_at: now.toISOString()
    })
    .eq('id', row.id)
    .eq('status', row.status)
    .eq('attempt_count', row.attempt_count)
    .select(MESSAGE_FIELDS)
    .maybeSingle();
  if (claimed.error) throw claimed.error;
  if (!claimed.data) return toPublicMessage(await getMessage(row.id));

  try {
    const result = await send({
      to: parent.phone,
      text: row.body,
      idempotencyKey: row.idempotency_key
    });
    return toPublicMessage(await finishSendingMessage(row.id, {
      status: 'queued',
      provider_message_id: result.id,
      retryable: false,
      next_attempt_at: null,
      error_code: null,
      error_message: null
    }));
  } catch (error) {
    const providerError = error instanceof ReawapError
      ? error
      : new ReawapError('Unable to send message to Reawap');
    let preferenceError = null;
    if (providerError.code === 'recipient_unsubscribed' && row.recipient_parent_id) {
      try {
        await recordProviderUnsubscribe(row.recipient_parent_id);
      } catch (unsubscribeError) {
        preferenceError = unsubscribeError;
      }
    }

    const delaySeconds = providerError.retryAfterSeconds ||
      Math.min(60 * 60, 30 * (2 ** Math.min(row.attempt_count, 7)));
    const retryable = providerError.retryable === true;
    const failed = await finishSendingMessage(row.id, {
      status: 'failed',
      retryable,
      next_attempt_at: retryable
        ? new Date(now.getTime() + delaySeconds * 1000).toISOString()
        : null,
      error_code: providerError.code || 'send_failed',
      error_message: providerError.message.slice(0, 500)
    });
    if (preferenceError) throw preferenceError;
    return toPublicMessage(failed);
  }
};

export const sendAdminWhatsAppMessage = async ({
  recipientIds,
  text,
  requestId,
  adminId
}) => {
  const uniqueIds = [...new Set(recipientIds)];
  if (!uniqueIds.length || uniqueIds.length > ADMIN_RECIPIENT_LIMIT) {
    throw Object.assign(new Error(`Select between 1 and ${ADMIN_RECIPIENT_LIMIT} parents`), { status: 400 });
  }
  const message = String(text || '').trim();
  if (!message || message.length > 4096) {
    throw Object.assign(new Error('Message must be between 1 and 4,096 characters'), { status: 400 });
  }
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(requestId || ''))) {
    throw Object.assign(new Error('A valid request ID is required'), { status: 400 });
  }

  const { data: parents, error } = await getDbClient()
    .from('users')
    .select('id, name, phone, whatsapp_reminders_enabled')
    .eq('role', 'parent')
    .in('id', uniqueIds);
  if (error) throw error;

  const byId = new Map((parents || []).map((parent) => [parent.id, parent]));
  const recipients = uniqueIds.map((id) => byId.get(id));
  if (recipients.some((parent) =>
    !parent || parent.whatsapp_reminders_enabled !== true || !normalizeWhatsAppPhone(parent.phone)
  )) {
    throw Object.assign(new Error('One or more selected parents are no longer eligible for WhatsApp messages'), { status: 409 });
  }

  const deliverToRecipient = async (recipient) => {
    const dedupeKey = `admin:${requestId}:${recipient.id}`;
    const { row } = await enqueueMessage({
      recipient,
      text: message,
      messageType: 'admin',
      source: 'admin',
      dedupeKey,
      createdBy: adminId
    });
    const delivered = await deliverWhatsAppMessage(row.id);
    return {
      recipientId: recipient.id,
      name: recipient.name,
      phone: normalizeWhatsAppPhone(recipient.phone),
      status: delivered.status,
      messageId: delivered.id,
      error: delivered.errorMessage,
      retryable: delivered.retryable === true
    };
  };
  const results = [];
  for (let index = 0; index < recipients.length; index += 10) {
    const batch = recipients.slice(index, index + 10);
    results.push(...await Promise.all(batch.map(deliverToRecipient)));
  }
  return results;
};

export const getRecentAdminWhatsAppMessages = async () => {
  const { data, error } = await getDbClient()
    .from('whatsapp_messages')
    .select(MESSAGE_FIELDS)
    .eq('source', 'admin')
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) throw error;
  return (data || []).map(toPublicMessage);
};

export const queueAutomaticWhatsAppMessage = async ({
  recipient,
  text,
  messageType,
  dedupeKey
}) => {
  if (!normalizeWhatsAppPhone(recipient.phone)) return null;
  const { row } = await enqueueMessage({
    recipient,
    text,
    messageType,
    source: 'automatic',
    dedupeKey
  });
  return row.id;
};

export const processPendingWhatsAppMessages = async ({ limit = 40, now = new Date() } = {}) => {
  const db = getDbClient();
  const { data: pending, error: pendingError } = await db
    .from('whatsapp_messages')
    .select('id')
    .eq('status', 'pending')
    .lt('attempt_count', 8)
    .order('created_at', { ascending: true })
    .limit(limit);
  if (pendingError) throw pendingError;

  const remaining = Math.max(0, limit - (pending || []).length);
  const { data: failed, error: failedError } = remaining
    ? await db
      .from('whatsapp_messages')
      .select('id')
      .eq('status', 'failed')
      .eq('retryable', true)
      .lt('attempt_count', 8)
      .lte('next_attempt_at', now.toISOString())
      .order('next_attempt_at', { ascending: true })
      .limit(remaining)
    : { data: [], error: null };
  if (failedError) throw failedError;

  const remainingAfterFailed = Math.max(0, remaining - (failed || []).length);
  const staleCutoff = new Date(now.getTime() - 10 * 60 * 1000).toISOString();
  const { data: stale, error: staleError } = remainingAfterFailed
    ? await db
      .from('whatsapp_messages')
      .select('id')
      .eq('status', 'sending')
      .lt('attempt_count', 8)
      .lt('updated_at', staleCutoff)
      .order('updated_at', { ascending: true })
      .limit(remainingAfterFailed)
    : { data: [], error: null };
  if (staleError) throw staleError;

  const ids = [...(pending || []), ...(failed || []), ...(stale || [])].map((row) => row.id);
  const results = [];
  for (const id of ids) results.push(await deliverWhatsAppMessage(id, { now }));
  return results;
};

export const applyWhatsAppWebhookEvent = async (event) => {
  const type = event.type;
  const data = event.data || {};
  const db = getDbClient();

  if (type === 'message.sent' || type === 'message.delivered' || type === 'message.read' || type === 'message.failed') {
    if (data.id) {
      const { data: message, error: findError } = await db
        .from('whatsapp_messages')
        .select('id, status, recipient_parent_id')
        .eq('provider_message_id', data.id)
        .maybeSingle();
      if (findError) throw findError;
      if (message) {
        const order = { queued: 0, sent: 1, delivered: 2, read: 3, failed: 4 };
        const nextStatus = type.slice('message.'.length);
        const shouldUpdate = nextStatus === 'failed'
          ? !['delivered', 'read'].includes(message.status)
          : (order[nextStatus] ?? -1) > (order[message.status] ?? -1);
        if (shouldUpdate) {
          const now = new Date().toISOString();
          const updates = {
            status: nextStatus,
            updated_at: now,
            ...(nextStatus === 'sent' ? { sent_at: data.sentAt || now } : {}),
            ...(nextStatus === 'delivered' ? { delivered_at: data.deliveredAt || now } : {}),
            ...(nextStatus === 'read' ? { read_at: data.readAt || now } : {}),
            ...(nextStatus === 'failed' ? {
              retryable: false,
              error_code: data.error?.code || 'delivery_failed',
              error_message: String(data.error?.message || data.error || 'Reawap delivery failed').slice(0, 500)
            } : {})
          };
          const { error } = await db.from('whatsapp_messages').update(updates).eq('id', message.id);
          if (error) throw error;
        }
      }
    }
  } else if (type === 'message.received') {
    const keyword = String(data.text || '').trim().toUpperCase();
    const enabled = keyword === 'START' ? true : keyword === 'STOP' ? false : null;
    if (enabled !== null) {
      const phone = normalizeWhatsAppPhone(data.from || data.contact?.phone);
      if (phone) {
        const { data: parents, error } = await db
          .from('users')
          .select('id, phone')
          .eq('role', 'parent');
        if (error) throw error;
        const matches = (parents || []).filter((parent) =>
          normalizeWhatsAppPhone(parent.phone) === phone
        );
        for (const parent of matches) {
          const { error: preferenceError } = await db.rpc('set_whatsapp_preference', {
            p_parent_id: parent.id,
            p_enabled: enabled,
            p_source: enabled ? 'whatsapp_start' : 'whatsapp_stop'
          });
          if (preferenceError) throw preferenceError;
        }
      }
    }
  }

  const { error: eventError } = await db
    .from('whatsapp_webhook_events')
    .insert({ event_id: event.id, event_type: type });
  if (eventError && eventError.code !== '23505') throw eventError;
  return { duplicate: eventError?.code === '23505' };
};

export const findRecentWebhookEvent = async (eventId) => {
  const { data, error } = await getDbClient()
    .from('whatsapp_webhook_events')
    .select('event_id')
    .eq('event_id', eventId)
    .maybeSingle();
  if (error) throw error;
  return Boolean(data);
};

export const getMessageStatus = toPublicMessage;
