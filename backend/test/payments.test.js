import '../config/loadEnv.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import request from 'supertest';
import { createApp } from '../app.js';
import { signAccountToken, signProfileToken } from '../utils/jwt.js';
import {
  formatDarajaTimestamp,
  getAccessToken,
  initiateSTKPush,
  normalizeMpesaPhone
} from '../payments/services/mpesaService.js';
import { parseStkCallback } from '../payments/controllers/paymentController.js';
import {
  evaluateChildCreationAccess,
  getFamilyAccessSummary,
  hasFamilyAccess,
  SUBSCRIPTION_GRACE_PERIOD_MS,
  subscriptionGate
} from '../middleware/subscriptionGate.js';

test('M-Pesa service normalizes Kenyan numbers and rejects unsupported formats', () => {
  assert.equal(normalizeMpesaPhone('0712 345 678'), '254712345678');
  assert.equal(normalizeMpesaPhone('+254 112 345 678'), '254112345678');
  assert.throws(() => normalizeMpesaPhone('12345'), /valid Kenyan M-Pesa phone/i);
  assert.match(formatDarajaTimestamp(new Date('2026-11-27T09:00:00.000Z')), /^\d{14}$/);
});

test('Daraja OAuth token is cached and STK requests use sandbox credentials', async () => {
  const originalFetch = globalThis.fetch;
  const env = {
    MPESA_ENV: process.env.MPESA_ENV,
    MPESA_CONSUMER_KEY: process.env.MPESA_CONSUMER_KEY,
    MPESA_CONSUMER_SECRET: process.env.MPESA_CONSUMER_SECRET,
    MPESA_SHORTCODE: process.env.MPESA_SHORTCODE,
    MPESA_PASSKEY: process.env.MPESA_PASSKEY,
    MPESA_CALLBACK_URL: process.env.MPESA_CALLBACK_URL
  };
  const requests = [];
  process.env.MPESA_ENV = 'sandbox';
  process.env.MPESA_CONSUMER_KEY = 'test-consumer-key';
  process.env.MPESA_CONSUMER_SECRET = 'test-consumer-secret';
  process.env.MPESA_SHORTCODE = '174379';
  process.env.MPESA_PASSKEY = 'test-passkey';
  process.env.MPESA_CALLBACK_URL = 'https://example.test/callback';
  globalThis.fetch = async (url, options) => {
    requests.push({ url: String(url), options });
    const body = requests.length === 1
      ? { access_token: 'test-access-token', expires_in: '3599' }
      : {
          ResponseCode: '0',
          CheckoutRequestID: `checkout-${requests.length}`,
          MerchantRequestID: `merchant-${requests.length}`
        };
    return new Response(JSON.stringify(body), { status: 200 });
  };

  try {
    const first = await initiateSTKPush('0712345678', 10, 'EDUVIBE12345');
    const second = await initiateSTKPush('254712345678', 5, 'EDUVIBE67890');

    assert.equal(first.checkoutRequestId, 'checkout-2');
    assert.equal(second.checkoutRequestId, 'checkout-3');
    assert.equal(requests.length, 3);
    assert.equal(requests[0].url, 'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials');
    assert.equal(requests[1].url, 'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest');
    assert.equal(requests[1].options.headers.Authorization, 'Bearer test-access-token');
    assert.equal(JSON.parse(requests[1].options.body).PartyA, '254712345678');
  } finally {
    globalThis.fetch = originalFetch;
    for (const [key, value] of Object.entries(env)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});

test('Daraja callback parser extracts the payment receipt and amount', () => {
  const rawCallback = {
    Body: {
      stkCallback: {
        CheckoutRequestID: 'checkout-test',
        ResultCode: 0,
        ResultDesc: 'The service request is processed successfully.',
        CallbackMetadata: {
          Item: [
            { Name: 'Amount', Value: 15 },
            { Name: 'MpesaReceiptNumber', Value: 'TEST123' }
          ]
        }
      }
    }
  };

  assert.deepEqual(parseStkCallback(rawCallback), {
    checkoutRequestId: 'checkout-test',
    amount: 15,
    receipt: 'TEST123',
    resultCode: 0,
    resultDesc: 'The service request is processed successfully.',
    rawCallback
  });
  assert.throws(() => parseStkCallback({}), /invalid M-Pesa callback/i);
  assert.throws(
    () => parseStkCallback({
      Body: { stkCallback: { CheckoutRequestID: 'checkout-test', ResultCode: 0 } }
    }),
    /missing its amount/i
  );
});

const fakeDb = (parent, subscription) => ({
  from(table) {
    const query = {
      filters: {},
      select() { return this; },
      eq(key, value) { this.filters[key] = value; return this; },
      lte(key, value) { this.filters[key] = value; return this; },
      gt(key, value) { this.filters[key] = value; return this; },
      limit() { return this; },
      async maybeSingle() {
        return { data: table === 'users' ? parent : subscription, error: null };
      }
    };
    return query;
  }
});

test('subscription gate allows pilot access or an unexpired subscription', async () => {
  const now = new Date('2026-12-01T00:00:00.000Z');
  assert.equal(
    await hasFamilyAccess('parent-1', fakeDb({ is_pilot: true }, null), now),
    true
  );
  assert.equal(
    await hasFamilyAccess(
      'parent-1',
      fakeDb({ is_pilot: false, pilot_until: '2026-12-02T00:00:00.000Z' }, null),
      now
    ),
    true
  );
  assert.equal(
    await hasFamilyAccess('parent-1', fakeDb({ is_pilot: false }, { id: 'sub-1' }), now),
    true
  );
  assert.equal(
    await hasFamilyAccess('parent-1', fakeDb({ is_pilot: false }, null), now),
    false
  );
});

test('subscription gate applies a 1-hour grace period after ends_at', async () => {
  const now = new Date('2026-12-01T12:00:00.000Z');
  const makeDb = (subscription) => ({
    from(table) {
      return {
        filters: {},
        select() { return this; },
        eq(key, value) { this.filters[key] = value; return this; },
        lte(key, value) { this.filters[key] = value; return this; },
        gt(key, value) { this.filters[`gt_${key}`] = value; return this; },
        order() { return this; },
        limit() { return this; },
        async maybeSingle() {
          if (table === 'users') return { data: { is_pilot: false, pilot_until: null, has_used_trial: false }, error: null };
          if (this.filters.gt_ends_at) {
            const cutoff = Date.parse(this.filters.gt_ends_at);
            const endsAt = Date.parse(subscription.ends_at);
            return { data: endsAt > cutoff ? subscription : null, error: null };
          }
          return { data: subscription, error: null };
        }
      };
    }
  });

  // 30 minutes past ends_at -> still within 1-hour grace period
  const thirtyMinPast = {
    id: 'sub-grace',
    status: 'active',
    starts_at: '2026-11-01T12:00:00.000Z',
    ends_at: new Date(now.getTime() - 30 * 60 * 1000).toISOString(),
    is_trial: false
  };
  assert.equal(SUBSCRIPTION_GRACE_PERIOD_MS, 60 * 60 * 1000);
  assert.equal(await hasFamilyAccess('parent-1', makeDb(thirtyMinPast), now), true);
  const graceSummary = await getFamilyAccessSummary('parent-1', makeDb(thirtyMinPast), now);
  assert.equal(graceSummary.allowed, true);
  assert.equal(graceSummary.reason, 'grace');
  assert.equal(graceSummary.inGracePeriod, true);

  // 61 minutes past ends_at -> grace period ended, blocked
  const sixtyOneMinPast = {
    ...thirtyMinPast,
    ends_at: new Date(now.getTime() - 61 * 60 * 1000).toISOString()
  };
  assert.equal(await hasFamilyAccess('parent-1', makeDb(sixtyOneMinPast), now), false);
  const expiredSummary = await getFamilyAccessSummary('parent-1', makeDb(sixtyOneMinPast), now);
  assert.equal(expiredSummary.allowed, false);
  assert.equal(expiredSummary.reason, 'expired');
  assert.equal(expiredSummary.inGracePeriod, false);
});

test('child creation gate allows onboarding first child, enforces expired lock and per-child slots', () => {
  const previous = process.env.SUBSCRIPTION_GATE_ENABLED;
  process.env.SUBSCRIPTION_GATE_ENABLED = 'true';
  try {
    // Brand-new parent with 0 children -> first child allowed, 2nd blocked
    assert.equal(evaluateChildCreationAccess({ allowed: false, reason: 'none' }, 0).allowed, true);
    assert.equal(evaluateChildCreationAccess({ allowed: false, reason: 'none' }, 1).code, 'SUBSCRIPTION_REQUIRED');

    // Expired parent -> blocked even with 0 children
    assert.equal(evaluateChildCreationAccess({ allowed: false, reason: 'expired' }, 0).code, 'SUBSCRIPTION_REQUIRED');
    assert.equal(evaluateChildCreationAccess({ allowed: false, reason: 'expired' }, 1).code, 'SUBSCRIPTION_REQUIRED');

    // Active per-child plan for 1 child -> blocks 2nd, allows after paying for 2 slots
    const oneChildPerChild = {
      allowed: true,
      reason: 'active',
      isPilot: false,
      subscription: { is_trial: false, children_count: 1, plan: { per_child: true } }
    };
    assert.equal(evaluateChildCreationAccess(oneChildPerChild, 1).code, 'CHILD_SLOT_LIMIT_REACHED');
    assert.equal(
      evaluateChildCreationAccess({
        ...oneChildPerChild,
        subscription: { is_trial: false, children_count: 2, plan: { per_child: true } }
      }, 1).allowed,
      true
    );

    // Active family plan or free trial -> allows up to 6 children
    const familyPlan = {
      allowed: true,
      reason: 'active',
      isPilot: false,
      subscription: { is_trial: false, children_count: 1, plan: { per_child: false } }
    };
    assert.equal(evaluateChildCreationAccess(familyPlan, 5).allowed, true);
    assert.equal(evaluateChildCreationAccess(familyPlan, 6).code, 'MAX_CHILDREN_REACHED');
  } finally {
    if (previous === undefined) delete process.env.SUBSCRIPTION_GATE_ENABLED;
    else process.env.SUBSCRIPTION_GATE_ENABLED = previous;
  }
});

test('subscription gate remains disabled unless explicitly enabled', async () => {
  const previous = process.env.SUBSCRIPTION_GATE_ENABLED;
  delete process.env.SUBSCRIPTION_GATE_ENABLED;
  let nextCalled = false;
  try {
    await subscriptionGate(
      { user: { id: 'learner-1', role: 'learner', parentId: 'parent-1' } },
      {},
      () => { nextCalled = true; }
    );
    assert.equal(nextCalled, true);
  } finally {
    if (previous === undefined) delete process.env.SUBSCRIPTION_GATE_ENABLED;
    else process.env.SUBSCRIPTION_GATE_ENABLED = previous;
  }
});

test('subscription gate returns 402 when enabled without a family account', async () => {
  const previous = process.env.SUBSCRIPTION_GATE_ENABLED;
  process.env.SUBSCRIPTION_GATE_ENABLED = 'true';
  let statusCode = 0;
  let nextCalled = false;
  const res = {
    status(code) {
      statusCode = code;
      return { json() {} };
    }
  };
  try {
    await subscriptionGate(
      { user: { id: 'learner-1', role: 'learner', parentId: null } },
      res,
      () => { nextCalled = true; }
    );
    assert.equal(statusCode, 402);
    assert.equal(nextCalled, false);
  } finally {
    if (previous === undefined) delete process.env.SUBSCRIPTION_GATE_ENABLED;
    else process.env.SUBSCRIPTION_GATE_ENABLED = previous;
  }
});

test('subscription gate blocks learner access when the family subscription is expired', async () => {
  const previous = process.env.SUBSCRIPTION_GATE_ENABLED;
  process.env.SUBSCRIPTION_GATE_ENABLED = 'true';
  let statusCode = 0;
  let nextCalled = false;
  const res = {
    status(code) {
      statusCode = code;
      return { json() {} };
    }
  };
  try {
    await subscriptionGate(
      { user: { id: 'learner-1', role: 'learner', parentId: 'parent-expired' } },
      res,
      () => { nextCalled = true; },
      { hasFamilyAccessFn: async () => false }
    );
    assert.equal(statusCode, 402);
    assert.equal(nextCalled, false);
  } finally {
    if (previous === undefined) delete process.env.SUBSCRIPTION_GATE_ENABLED;
    else process.env.SUBSCRIPTION_GATE_ENABLED = previous;
  }
});

test('payment routes reject account and learner tokens before payment handlers', async () => {
  const app = createApp();
  const accountToken = signAccountToken({ id: 'payment-parent', role: 'parent', name: 'Parent' });
  const learnerToken = signProfileToken({
    id: 'payment-child',
    role: 'learner',
    name: 'Learner',
    parentId: 'payment-parent'
  }, 'payment-parent');

  const accountResponse = await request(app)
    .post('/api/payments/stk')
    .set('Authorization', `Bearer ${accountToken}`)
    .send({ plan_id: 'plan-id', phone: '0712345678' });
  assert.equal(accountResponse.status, 403);

  const learnerResponse = await request(app)
    .post('/api/payments/stk')
    .set('Authorization', `Bearer ${learnerToken}`)
    .send({ plan_id: 'plan-id', phone: '0712345678' });
  assert.equal(learnerResponse.status, 403);
});

test('payment migration settlement is locked, amount-checked, idempotent and extends from the later end', async () => {
  const migrationPath = fileURLToPath(new URL('../database/migration_payments.sql', import.meta.url));
  const sql = await readFile(migrationPath, 'utf8');

  assert.match(sql, /WHERE checkout_request_id = p_checkout_request_id\s+FOR UPDATE/i);
  assert.match(sql, /IF v_payment\.status <> 'pending' THEN/i);
  assert.match(sql, /p_amount <> v_payment\.amount_kes/i);
  assert.match(sql, /GREATEST\(NOW\(\), v_subscription\.ends_at\)\s*\+\s*make_interval/i);
});

test('subscription reminder migration tracks reminders and expires elapsed subscriptions after grace', async () => {
  const migrationPath = fileURLToPath(new URL('../database/migration_subscription_reminders.sql', import.meta.url));
  const sql = await readFile(migrationPath, 'utf8');

  assert.match(sql, /whatsapp_reminders_enabled BOOLEAN NOT NULL DEFAULT FALSE/i);
  assert.match(sql, /expiry_reminder_sent_at/i);
  assert.match(sql, /expired_reminder_sent_at/i);
  assert.match(sql, /DEFAULT INTERVAL '1 hour'/i);
  assert.match(sql, /CREATE OR REPLACE FUNCTION expire_elapsed_subscriptions/i);
  assert.match(sql, /WHERE status = 'active'/i);
  assert.match(sql, /ends_at \+ p_grace_interval <= NOW\(\)/i);
  assert.match(sql, /GRANT EXECUTE ON FUNCTION expire_elapsed_subscriptions\(INTERVAL\) TO service_role/i);
});
