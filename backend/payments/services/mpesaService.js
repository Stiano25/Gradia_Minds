const TOKEN_REFRESH_MARGIN_MS = 30_000;
const REQUEST_TIMEOUT_MS = 15_000;

let cachedAccessToken = null;
let cachedAccessTokenExpiresAt = 0;
let tokenRequest = null;

const getApiBaseUrl = () => {
  const environment = (process.env.MPESA_ENV || 'sandbox').toLowerCase();
  if (environment === 'sandbox') return 'https://sandbox.safaricom.co.ke';
  if (environment === 'production' || environment === 'live') {
    return 'https://api.safaricom.co.ke';
  }
  throw new Error('MPESA_ENV must be sandbox or production');
};

const getCredentials = () => {
  const { MPESA_CONSUMER_KEY: consumerKey, MPESA_CONSUMER_SECRET: consumerSecret } = process.env;
  if (!consumerKey || !consumerSecret) {
    throw new Error('MPESA_CONSUMER_KEY and MPESA_CONSUMER_SECRET are required');
  }
  return { consumerKey, consumerSecret };
};

const fetchJson = async (url, options) => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    const text = await response.text();
    let data;
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      throw new Error('Daraja returned an invalid JSON response');
    }

    if (!response.ok) {
      throw new Error(`Daraja request failed with HTTP ${response.status}`);
    }
    return data;
  } finally {
    clearTimeout(timeout);
  }
};

export const getAccessToken = async () => {
  if (cachedAccessToken && Date.now() < cachedAccessTokenExpiresAt) {
    return cachedAccessToken;
  }
  if (tokenRequest) return tokenRequest;

  tokenRequest = (async () => {
    const { consumerKey, consumerSecret } = getCredentials();
    const baseUrl = getApiBaseUrl();
    const authorization = Buffer.from(`${consumerKey}:${consumerSecret}`).toString('base64');
    const data = await fetchJson(
      `${baseUrl}/oauth/v1/generate?grant_type=client_credentials`,
      { headers: { Authorization: `Basic ${authorization}` } }
    );

    if (!data.access_token || !Number.isFinite(Number(data.expires_in))) {
      throw new Error('Daraja OAuth response did not contain a valid access token');
    }

    cachedAccessToken = data.access_token;
    cachedAccessTokenExpiresAt = Date.now()
      + Math.max(1, Number(data.expires_in) * 1000 - TOKEN_REFRESH_MARGIN_MS);
    return cachedAccessToken;
  })();

  try {
    return await tokenRequest;
  } finally {
    tokenRequest = null;
  }
};

export const normalizeMpesaPhone = (phone) => {
  const digits = String(phone || '').replace(/[+\s()-]/g, '');
  if (/^0[17]\d{8}$/.test(digits)) return `254${digits.slice(1)}`;
  if (/^254[17]\d{8}$/.test(digits)) return digits;
  throw new Error('Enter a valid Kenyan M-Pesa phone number');
};

export const formatDarajaTimestamp = (date = new Date()) => {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Nairobi',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}${values.month}${values.day}${values.hour}${values.minute}${values.second}`;
};

export const initiateSTKPush = async (phone, amount, accountRef) => {
  const shortcode = process.env.MPESA_SHORTCODE;
  const passkey = process.env.MPESA_PASSKEY;
  const callbackUrl = process.env.MPESA_CALLBACK_URL;
  if (!shortcode || !passkey || !callbackUrl) {
    throw new Error('MPESA_SHORTCODE, MPESA_PASSKEY and MPESA_CALLBACK_URL are required');
  }
  if (!Number.isSafeInteger(amount) || amount < 1) {
    throw new Error('M-Pesa amount must be a positive whole number');
  }

  const timestamp = formatDarajaTimestamp();
  const password = Buffer.from(`${shortcode}${passkey}${timestamp}`).toString('base64');
  const token = await getAccessToken();
  const data = await fetchJson(`${getApiBaseUrl()}/mpesa/stkpush/v1/processrequest`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      BusinessShortCode: shortcode,
      Password: password,
      Timestamp: timestamp,
      TransactionType: 'CustomerPayBillOnline',
      Amount: amount,
      PartyA: normalizeMpesaPhone(phone),
      PartyB: shortcode,
      PhoneNumber: normalizeMpesaPhone(phone),
      CallBackURL: callbackUrl,
      AccountReference: String(accountRef).slice(0, 12),
      TransactionDesc: 'EduVibe subscription'
    })
  });

  if (String(data.ResponseCode) !== '0' || !data.CheckoutRequestID) {
    throw new Error(data.ResponseDescription || 'Daraja did not accept the STK push');
  }

  return {
    checkoutRequestId: data.CheckoutRequestID,
    merchantRequestId: data.MerchantRequestID || null
  };
};

export const querySTKStatus = async (checkoutRequestId) => {
  const shortcode = process.env.MPESA_SHORTCODE;
  const passkey = process.env.MPESA_PASSKEY;
  if (!shortcode || !passkey) {
    throw new Error('MPESA_SHORTCODE and MPESA_PASSKEY are required');
  }

  const timestamp = formatDarajaTimestamp();
  const password = Buffer.from(`${shortcode}${passkey}${timestamp}`).toString('base64');
  const token = await getAccessToken();

  return fetchJson(`${getApiBaseUrl()}/mpesa/stkpushquery/v1/query`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      BusinessShortCode: shortcode,
      Password: password,
      Timestamp: timestamp,
      CheckoutRequestID: checkoutRequestId
    })
  });
};
