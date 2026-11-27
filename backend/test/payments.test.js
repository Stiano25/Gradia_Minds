import '../config/loadEnv.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  formatDarajaTimestamp,
  getAccessToken,
  initiateSTKPush,
  normalizeMpesaPhone
} from '../payments/services/mpesaService.js';
import { parseStkCallback } from '../payments/controllers/paymentController.js';
import { hasFamilyAccess, subscriptionGate } from '../middleware/subscriptionGate.js';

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
