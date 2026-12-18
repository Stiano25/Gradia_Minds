import '../config/loadEnv.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import request from 'supertest';
import { createApp } from '../app.js';
import { registerParent } from '../learner/controllers/authController.js';
import { User } from '../models/User.js';
import {
  normalizeWhatsAppPhone,
  sendReawapText,
  verifyReawapSignature
} from '../whatsapp/reawapClient.js';
import { daysUntilNairobiDate, nairobiWeekStart } from '../whatsapp/schedulerService.js';
import { sendAdminWhatsAppMessage } from '../whatsapp/messageService.js';

test('normalizes Kenyan local numbers and validates international numbers', () => {
  assert.equal(normalizeWhatsAppPhone('0712 345 678'), '+254712345678');
  assert.equal(normalizeWhatsAppPhone('712345678'), '+254712345678');
  assert.equal(normalizeWhatsAppPhone('+254 712 345 678'), '+254712345678');
  assert.equal(normalizeWhatsAppPhone('+447700900123'), '+447700900123');
  assert.equal(normalizeWhatsAppPhone('123'), null);
});

test('verifies raw-body HMAC signatures and rejects tampered or stale events', () => {
  const secret = 'test-webhook-secret';
  const body = Buffer.from('{"id":"evt-1","type":"message.received"}');
  const timestamp = 1800000000;
  const digest = crypto.createHmac('sha256', secret)
    .update(`${timestamp}.${body.toString('utf8')}`)
    .digest('hex');
  const signature = `t=${timestamp},v1=${digest}`;

  assert.equal(verifyReawapSignature(body, signature, secret, timestamp * 1000), true);
  assert.equal(verifyReawapSignature(Buffer.from(`${body} `), signature, secret, timestamp * 1000), false);
  assert.equal(verifyReawapSignature(body, signature, secret, (timestamp + 301) * 1000), false);
  assert.equal(verifyReawapSignature(body, 't=bad,v1=bad', secret, timestamp * 1000), false);
});

test('sends through ReaWap with bearer auth and a stable idempotency key', async () => {
  let request;
  const message = await sendReawapText({
    to: '+254712345678',
    text: 'A report is ready.',
    idempotencyKey: 'stable-idempotency-key',
    apiKey: 'rw_live_test',
    fetchImpl: async (url, options) => {
      request = { url, options };
      return {
        ok: true,
        status: 202,
        headers: { get: () => null },
        text: async () => JSON.stringify({ id: 'reawap-message-1', status: 'queued' })
      };
    }
  });

  assert.equal(request.url, 'https://reawap.com/api/v1/messages');
  assert.equal(request.options.headers.Authorization, 'Bearer rw_live_test');
  assert.equal(request.options.headers['Idempotency-Key'], 'stable-idempotency-key');
  assert.deepEqual(JSON.parse(request.options.body), { to: '+254712345678', text: 'A report is ready.' });
  assert.equal(message.id, 'reawap-message-1');
});

test('refuses to contact ReaWap without an API key', async () => {
  await assert.rejects(
    sendReawapText({
      to: '+254712345678',
      text: 'No secret',
      idempotencyKey: 'some-key',
      apiKey: '',
      fetchImpl: async () => assert.fail('fetch must not run without an API key')
    }),
    (error) => error.code === 'configuration_missing' && error.status === 503
  );
});

test('uses Nairobi calendar days for reminder timing and weekly report keys', () => {
  const now = new Date('2026-12-18T05:00:00.000Z');
  assert.equal(daysUntilNairobiDate(new Date('2026-12-21T06:00:00.000Z'), now), 3);
  assert.equal(nairobiWeekStart(new Date('2026-12-21T05:00:00.000Z')), '2026-12-21');
});

test('rejects empty or oversized admin recipient lists before database access', async () => {
  await assert.rejects(
    sendAdminWhatsAppMessage({
      recipientIds: [],
      text: 'A message',
      requestId: '01234567-89ab-cdef-0123-456789abcdef',
      adminId: 'admin-1'
    }),
    /select between 1 and 25 parents/i
  );
});

test('records signup WhatsApp consent only when the parent explicitly opts in', async () => {
  const originalFindByEmail = User.findByEmail;
  const originalCreate = User.create;
  const originalDelete = User.deleteById;
  const consentSources = [];
  User.findByEmail = async () => null;
  User.create = async (payload) => ({ id: 'signup-parent', ...payload });
  User.deleteById = async () => true;

  try {
    const response = {
      statusCode: null,
      body: null,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(body) {
        this.body = body;
        return this;
      }
    };
    await registerParent({
      body: {
        name: 'Parent',
        email: 'parent@example.com',
        password: 'password123',
        phone: '0712345678',
        is_adult: true,
        privacy_accepted: true,
        whatsapp_opt_in: true
      },
      headers: {},
      ip: '127.0.0.1'
    }, response, {
      recordConsentFn: async () => ({ id: 'privacy-consent' }),
      setWhatsAppPreferenceFn: async (id, enabled, source) => {
        consentSources.push({ id, enabled, source });
      }
    });

    assert.equal(response.statusCode, 201);
    assert.deepEqual(consentSources, [{ id: 'signup-parent', enabled: true, source: 'signup' }]);
  } finally {
    User.findByEmail = originalFindByEmail;
    User.create = originalCreate;
    User.deleteById = originalDelete;
  }
});

test('ReaWap webhook, cron and admin send endpoints reject unauthorized requests', async () => {
  const originalWebhookSecret = process.env.REAWAP_WEBHOOK_SECRET;
  const originalCronSecret = process.env.CRON_SECRET;
  process.env.REAWAP_WEBHOOK_SECRET = 'test-secret';
  process.env.CRON_SECRET = 'test-cron-secret';

  try {
    const app = createApp();
    const webhook = await request(app)
      .post('/api/webhooks/reawap')
      .set('Content-Type', 'application/json')
      .set('Reawap-Signature', 't=1800000000,v1=0000000000000000000000000000000000000000000000000000000000000000')
      .send('{"id":"evt-test","type":"message.received"}');
    const cron = await request(app).get('/api/whatsapp/cron');
    const admin = await request(app).get('/api/admin/whatsapp/recipients');

    assert.equal(webhook.status, 401);
    assert.equal(cron.status, 401);
    assert.equal(admin.status, 401);
  } finally {
    if (originalWebhookSecret === undefined) delete process.env.REAWAP_WEBHOOK_SECRET;
    else process.env.REAWAP_WEBHOOK_SECRET = originalWebhookSecret;
    if (originalCronSecret === undefined) delete process.env.CRON_SECRET;
    else process.env.CRON_SECRET = originalCronSecret;
  }
});
