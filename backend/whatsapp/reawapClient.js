import crypto from 'node:crypto';

const API_BASE_URL = 'https://reawap.com/api/v1';
const REQUEST_TIMEOUT_MS = 10000;
const MAX_WEBHOOK_AGE_SECONDS = 300;

export class ReawapError extends Error {
  constructor(message, { status = null, code = null, requestId = null, retryAfterSeconds = null } = {}) {
    super(message);
    this.name = 'ReawapError';
    this.status = status;
    this.code = code;
    this.requestId = requestId;
    this.retryAfterSeconds = retryAfterSeconds;
    this.retryable = status === null || status === 429 || status >= 500;
  }
}

export const normalizeWhatsAppPhone = (value) => {
  const raw = String(value || '').trim();
  if (!raw) return null;

  const digits = raw.replace(/\D/g, '');
  let international = digits;
  if (digits.startsWith('0') && digits.length === 10) {
    international = `254${digits.slice(1)}`;
  } else if ((digits.startsWith('7') || digits.startsWith('1')) && digits.length === 9) {
    international = `254${digits}`;
  }

  if (!/^[1-9]\d{7,14}$/.test(international)) return null;
  return `+${international}`;
};

export const verifyReawapSignature = (
  rawBody,
  signatureHeader,
  secret,
  nowMs = Date.now()
) => {
  if (!Buffer.isBuffer(rawBody) || !signatureHeader || !secret) return false;

  const parts = Object.fromEntries(
    String(signatureHeader).split(',').map((part) => {
      const separator = part.indexOf('=');
      if (separator < 1) return ['', ''];
      return [part.slice(0, separator).trim(), part.slice(separator + 1).trim()];
    })
  );
  const timestamp = Number(parts.t);
  const supplied = parts.v1 || '';
  if (!Number.isInteger(timestamp) || !/^[a-f0-9]{64}$/i.test(supplied)) return false;
  if (Math.abs(nowMs / 1000 - timestamp) > MAX_WEBHOOK_AGE_SECONDS) return false;

  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${parts.t}.${rawBody.toString('utf8')}`)
    .digest();
  const received = Buffer.from(supplied, 'hex');
  return received.length === expected.length && crypto.timingSafeEqual(received, expected);
};

const parseResponse = async (response) => {
  const raw = await response.text();
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return { message: raw };
  }
};

export const sendReawapText = async ({
  to,
  text,
  idempotencyKey,
  apiKey = process.env.REAWAP_API_KEY,
  fetchImpl = globalThis.fetch
}) => {
  if (!apiKey) {
    throw new ReawapError('REAWAP_API_KEY is not configured', { status: 503, code: 'configuration_missing' });
  }
  if (!fetchImpl) throw new ReawapError('Fetch is unavailable in this Node.js runtime');
  if (!idempotencyKey) throw new ReawapError('An idempotency key is required', { status: 400 });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetchImpl(`${API_BASE_URL}/messages`, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': idempotencyKey
      },
      body: JSON.stringify({ to, text })
    });
    const payload = await parseResponse(response);
    if (!response.ok) {
      const retryAfter = Number(response.headers.get('Retry-After'));
      throw new ReawapError(payload.message || 'Reawap rejected the message', {
        status: response.status,
        code: payload.code || null,
        requestId: payload.requestId || response.headers.get('Request-Id'),
        retryAfterSeconds: Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : null
      });
    }
    if (response.status !== 202 || typeof payload.id !== 'string') {
      throw new ReawapError('Reawap returned an unexpected send response', {
        status: response.status,
        code: 'invalid_response'
      });
    }

    return payload;
  } catch (error) {
    if (error instanceof ReawapError) throw error;
    throw new ReawapError(error?.name === 'AbortError' ? 'Reawap request timed out' : 'Unable to reach Reawap');
  } finally {
    clearTimeout(timeout);
  }
};
