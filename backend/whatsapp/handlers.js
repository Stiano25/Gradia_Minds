import crypto from 'node:crypto';
import { verifyReawapSignature } from './reawapClient.js';
import {
  applyWhatsAppWebhookEvent,
  findRecentWebhookEvent,
  getParentWhatsAppPreferences,
  getRecentAdminWhatsAppMessages,
  listEligibleWhatsAppRecipients,
  setParentWhatsAppPreference,
  sendAdminWhatsAppMessage
} from './messageService.js';
import { prepareDailyWhatsAppNotifications } from './schedulerService.js';

const sendError = (res, error, fallback) => {
  const status = Number.isInteger(error?.status) ? error.status : 500;
  if (status >= 500) console.error(fallback, error);
  return res.status(status).json({
    error: status >= 500 ? fallback : error.message
  });
};

export const getParentWhatsAppSettings = async (req, res) => {
  try {
    return res.json(await getParentWhatsAppPreferences(req.user.id));
  } catch (error) {
    return sendError(res, error, 'Unable to load WhatsApp settings');
  }
};

export const updateParentWhatsAppSettings = async (req, res) => {
  const enabled = req.body?.enabled;
  if (typeof enabled !== 'boolean') {
    return res.status(400).json({ error: 'enabled must be a boolean' });
  }

  try {
    return res.json(await setParentWhatsAppPreference(req.user.id, enabled, 'settings'));
  } catch (error) {
    return sendError(res, error, 'Unable to update WhatsApp settings');
  }
};

export const handleReawapWebhook = async (req, res) => {
  const secret = process.env.REAWAP_WEBHOOK_SECRET;
  const rawBody = req.body;
  if (!secret) return res.status(503).json({ error: 'Webhook signing secret is not configured' });
  if (!verifyReawapSignature(rawBody, req.get('Reawap-Signature'), secret)) {
    return res.status(401).json({ error: 'Invalid webhook signature' });
  }

  let event;
  try {
    event = JSON.parse(rawBody.toString('utf8'));
  } catch {
    return res.status(400).json({ error: 'Invalid webhook JSON' });
  }
  if (
    !event ||
    typeof event.id !== 'string' ||
    event.id.length > 200 ||
    typeof event.type !== 'string' ||
    event.type.length > 100
  ) {
    return res.status(400).json({ error: 'Invalid webhook event' });
  }

  try {
    if (await findRecentWebhookEvent(event.id)) return res.sendStatus(200);
    await applyWhatsAppWebhookEvent(event);
    return res.sendStatus(200);
  } catch (error) {
    return sendError(res, error, 'Unable to process Reawap webhook');
  }
};

const timingSafeSecretMatch = (provided, expected) => {
  const providedBuffer = Buffer.from(String(provided || ''));
  const expectedBuffer = Buffer.from(String(expected || ''));
  return providedBuffer.length === expectedBuffer.length &&
    providedBuffer.length > 0 &&
    crypto.timingSafeEqual(providedBuffer, expectedBuffer);
};

export const runWhatsAppCron = async (req, res) => {
  const secret = process.env.CRON_SECRET;
  if (!secret) return res.status(503).json({ error: 'CRON_SECRET is not configured' });
  const supplied = req.get('Authorization')?.replace(/^Bearer\s+/i, '') || '';
  if (!timingSafeSecretMatch(supplied, secret)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  if (!process.env.REAWAP_API_KEY) {
    return res.status(503).json({ error: 'REAWAP_API_KEY is not configured' });
  }

  try {
    const result = await prepareDailyWhatsAppNotifications();
    return res.json(result);
  } catch (error) {
    return sendError(res, error, 'Unable to prepare WhatsApp notifications');
  }
};

export const getAdminWhatsAppRecipients = async (_req, res) => {
  try {
    return res.json({ recipients: await listEligibleWhatsAppRecipients() });
  } catch (error) {
    return sendError(res, error, 'Unable to load eligible WhatsApp recipients');
  }
};

export const postAdminWhatsAppMessage = async (req, res) => {
  if (!process.env.REAWAP_API_KEY) {
    return res.status(503).json({ error: 'REAWAP_API_KEY is not configured' });
  }
  const recipientIds = req.body?.recipientIds;
  if (!Array.isArray(recipientIds) || recipientIds.some((id) => typeof id !== 'string')) {
    return res.status(400).json({ error: 'recipientIds must be an array of parent IDs' });
  }

  try {
    const results = await sendAdminWhatsAppMessage({
      recipientIds,
      text: req.body?.text,
      requestId: req.body?.requestId,
      adminId: req.user.id
    });
    const failed = results.filter((result) => result.status === 'failed').length;
    return res.status(failed ? 207 : 202).json({ results });
  } catch (error) {
    return sendError(res, error, 'Unable to send admin WhatsApp message');
  }
};

export const getAdminWhatsAppHistory = async (_req, res) => {
  try {
    return res.json({ messages: await getRecentAdminWhatsAppMessages() });
  } catch (error) {
    return sendError(res, error, 'Unable to load WhatsApp message history');
  }
};

