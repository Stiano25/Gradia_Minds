import { getDbClient } from '../../config/supabase.js';
import logger from '../../utils/logger.js';
import { initiateSTKPush, normalizeMpesaPhone, querySTKStatus } from '../services/mpesaService.js';

const PAYMENT_FIELDS = 'id, parent_id, subscription_id, phone, amount_kes, checkout_request_id, merchant_request_id, mpesa_receipt, status, result_code, result_desc, created_at, updated_at';
const CALLBACK_RESULT_FIELDS = 'Amount, MpesaReceiptNumber';
const PAYMENT_TIMEOUT_MS = 2 * 60 * 1000;

const sendError = (res, error, fallbackMessage) => {
  logger.error(fallbackMessage, error);
  return res.status(error.status || 500).json({
    error: error.status ? error.message : fallbackMessage
  });
};

const callbackMetadata = (metadata = {}) => {
  const items = metadata.Item;
  if (!Array.isArray(items)) return {};
  return Object.fromEntries(
    items
      .filter((item) => item && CALLBACK_RESULT_FIELDS.includes(item.Name))
      .map((item) => [item.Name, item.Value])
  );
};

export const parseStkCallback = (body) => {
  const callback = body?.Body?.stkCallback;
  if (
    !callback?.CheckoutRequestID
    || callback.ResultCode == null
    || !Number.isInteger(Number(callback.ResultCode))
  ) {
    const error = new Error('Invalid M-Pesa callback payload');
    error.status = 400;
    throw error;
  }

  const metadata = callbackMetadata(callback.CallbackMetadata);
  const amount = metadata.Amount == null ? null : Number(metadata.Amount);
  if (amount !== null && (!Number.isFinite(amount) || amount < 0)) {
    const error = new Error('Invalid amount in M-Pesa callback');
    error.status = 400;
    throw error;
  }
  if (Number(callback.ResultCode) === 0 && amount === null) {
    const error = new Error('Successful M-Pesa callback is missing its amount');
    error.status = 400;
    throw error;
  }

  return {
    checkoutRequestId: callback.CheckoutRequestID,
    amount,
    receipt: metadata.MpesaReceiptNumber || null,
    resultCode: Number(callback.ResultCode),
    resultDesc: String(callback.ResultDesc || ''),
    rawCallback: body
  };
};

const applyDarajaResult = async (client, result) => {
  const { data, error } = await client.rpc('process_mpesa_callback', {
    p_checkout_request_id: result.checkoutRequestId,
    p_amount: result.amount,
    p_receipt: result.receipt,
    p_result_code: result.resultCode,
    p_result_desc: result.resultDesc,
    p_raw_callback: result.rawCallback
  });

  if (error) throw error;
  return data;
};

export const listPlans = async (req, res) => {
  try {
    const { data, error } = await getDbClient()
      .from('plans')
      .select('id, code, name, period_days, per_child, amount_kes, active')
      .eq('active', true)
      .order('amount_kes', { ascending: true });

    if (error) throw error;
    return res.json(data || []);
  } catch (error) {
    return sendError(res, error, 'Failed to load plans');
  }
};

export const listAllPlans = async (req, res) => {
  try {
    const { data, error } = await getDbClient()
      .from('plans')
      .select('id, code, name, period_days, per_child, amount_kes, active')
      .order('amount_kes', { ascending: true });

    if (error) throw error;
    return res.json(data || []);
  } catch (error) {
    return sendError(res, error, 'Failed to load plans');
  }
};

export const startStkPayment = async (req, res) => {
  const client = getDbClient();
  let paymentId;
  let acceptedStk;

  try {
    const { plan_id: planId, phone: requestedPhone } = req.body || {};
    if (typeof planId !== 'string' || !planId) {
      return res.status(400).json({ error: 'An active plan is required' });
    }

    const [{ data: plan, error: planError }, { data: parent, error: parentError }, { count, error: childrenError }] =
      await Promise.all([
        client.from('plans')
          .select('id, name, period_days, per_child, amount_kes')
          .eq('id', planId)
          .eq('active', true)
          .maybeSingle(),
        client.from('users')
          .select('id, phone')
          .eq('id', req.user.id)
          .eq('role', 'parent')
          .maybeSingle(),
        client.from('users')
          .select('id', { count: 'exact', head: true })
          .eq('parent_id', req.user.id)
          .eq('role', 'learner')
      ]);

    if (planError) throw planError;
    if (parentError) throw parentError;
    if (childrenError) throw childrenError;
    if (!plan) return res.status(404).json({ error: 'Plan not found or inactive' });
    if (!parent) return res.status(404).json({ error: 'Parent profile not found' });

    const childrenCount = count || 0;
    if (plan.per_child && childrenCount < 1) {
      return res.status(400).json({ error: 'Add a child profile before choosing a per-child plan' });
    }

    let phone;
    try {
      phone = normalizeMpesaPhone(requestedPhone || parent.phone);
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }

    const amount = plan.amount_kes * (plan.per_child ? childrenCount : 1);
    if (!Number.isSafeInteger(amount) || amount < 1) {
      return res.status(400).json({ error: 'Plan amount is invalid' });
    }

    const { data: payment, error: insertError } = await client
      .from('payments')
      .insert({
        parent_id: parent.id,
        plan_id: plan.id,
        children_count: childrenCount,
        period_days: plan.period_days,
        phone,
        amount_kes: amount,
        status: 'pending'
      })
      .select('id')
      .single();

    if (insertError) throw insertError;
    paymentId = payment.id;

    const stk = await initiateSTKPush(phone, amount, `EV${payment.id.replaceAll('-', '').slice(0, 10)}`);
    acceptedStk = stk;
    const { error: updateError } = await client
      .from('payments')
      .update({
        checkout_request_id: stk.checkoutRequestId,
        merchant_request_id: stk.merchantRequestId,
        updated_at: new Date().toISOString()
      })
      .eq('id', payment.id);

    if (updateError) throw updateError;

    return res.status(202).json({ payment_id: payment.id, status: 'pending' });
  } catch (error) {
    if (paymentId && acceptedStk) {
      try {
        const { error: retryError } = await client
          .from('payments')
          .update({
            checkout_request_id: acceptedStk.checkoutRequestId,
            merchant_request_id: acceptedStk.merchantRequestId,
            updated_at: new Date().toISOString()
          })
          .eq('id', paymentId);
        if (retryError) logger.error('Failed to persist accepted STK request identifiers', retryError);
      } catch (retryError) {
        logger.error('Failed to persist accepted STK request identifiers', retryError);
      }
    } else if (paymentId) {
      try {
        const { error: updateError } = await client
          .from('payments')
          .update({
            status: 'failed',
            result_desc: 'Unable to initiate M-Pesa payment',
            updated_at: new Date().toISOString()
          })
          .eq('id', paymentId)
          .eq('status', 'pending');
        if (updateError) logger.error('Failed to mark unsuccessful STK request', updateError);
      } catch (updateError) {
        logger.error('Failed to mark unsuccessful STK request', updateError);
      }
    }
    return sendError(res, error, 'Unable to initiate M-Pesa payment');
  }
};

export const mpesaCallback = async (req, res) => {
  try {
    const result = parseStkCallback(req.body);
    const applied = await applyDarajaResult(getDbClient(), result);
    if (!applied || applied.status === 'not_found') {
      logger.warn('Received M-Pesa callback for an unknown checkout request');
    }
    return res.status(200).json({ ResultCode: 0, ResultDesc: 'Accepted' });
  } catch (error) {
    if (error.status === 400) return res.status(400).json({ error: error.message });
    return sendError(res, error, 'Unable to process M-Pesa callback');
  }
};

const queryPendingPayment = async (client, payment) => {
  const cutoff = new Date(Date.now() - PAYMENT_TIMEOUT_MS).toISOString();
  if (payment.created_at > cutoff || !payment.checkout_request_id) return payment;
  const retryCutoff = new Date(Date.now() - 60 * 1000).toISOString();

  const { data: claimed, error: claimError } = await client
    .from('payments')
    .update({ status_check_started_at: new Date().toISOString() })
    .eq('id', payment.id)
    .eq('status', 'pending')
    .or(`status_check_started_at.is.null,status_check_started_at.lt.${retryCutoff}`)
    .select('id')
    .maybeSingle();

  if (claimError) throw claimError;
  if (!claimed) return payment;

  try {
    const result = await querySTKStatus(payment.checkout_request_id);
    if (!Number.isInteger(Number(result.ResultCode))) {
      const { error } = await client.from('payments')
        .update({ status_check_started_at: null })
        .eq('id', payment.id)
        .eq('status', 'pending');
      if (error) throw error;
      return payment;
    }

    const applied = await applyDarajaResult(client, {
      checkoutRequestId: payment.checkout_request_id,
      amount: null,
      receipt: result.MpesaReceiptNumber || null,
      resultCode: Number(result.ResultCode),
      resultDesc: String(result.ResultDesc || ''),
      rawCallback: { stkStatusQuery: result }
    });

    const { data: refreshed, error: refreshError } = await client
      .from('payments')
      .select(PAYMENT_FIELDS)
      .eq('id', payment.id)
      .maybeSingle();

    if (refreshError) throw refreshError;
    return refreshed || { ...payment, status: applied?.status || payment.status };
  } catch (error) {
    const { error: resetError } = await client.from('payments')
      .update({ status_check_started_at: null })
      .eq('id', payment.id)
      .eq('status', 'pending');
    if (resetError) logger.error('Failed to release M-Pesa status check claim', resetError);
    throw error;
  }
};

export const getPaymentStatus = async (req, res) => {
  const client = getDbClient();
  try {
    const { data: payment, error } = await client
      .from('payments')
      .select(PAYMENT_FIELDS)
      .eq('id', req.params.id)
      .eq('parent_id', req.user.id)
      .maybeSingle();

    if (error) throw error;
    if (!payment) return res.status(404).json({ error: 'Payment not found' });

    const currentPayment = payment.status === 'pending'
      ? await queryPendingPayment(client, payment)
      : payment;
    return res.json(currentPayment);
  } catch (error) {
    return sendError(res, error, 'Unable to check M-Pesa payment status');
  }
};

export const getPaymentHistory = async (req, res) => {
  try {
    const { data, error } = await getDbClient()
      .from('payments')
      .select(PAYMENT_FIELDS)
      .eq('parent_id', req.user.id)
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) throw error;
    return res.json(data || []);
  } catch (error) {
    return sendError(res, error, 'Unable to load payment history');
  }
};

export const getCurrentSubscription = async (req, res) => {
  const parentId = req.user.role === 'parent' ? req.user.id : req.user.parentId;
  if (!parentId) return res.status(404).json({ subscription: null });

  try {
    const { data, error } = await getDbClient()
      .from('subscriptions')
      .select('id, status, starts_at, ends_at, children_count, is_trial, plan:plans(name)')
      .eq('parent_id', parentId)
      .order('ends_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) throw error;
    if (!data) return res.json({ subscription: null });

    const status = data.status === 'active' && new Date(data.ends_at) <= new Date()
      ? 'expired'
      : data.status;
    return res.json({ subscription: { ...data, status } });
  } catch (error) {
    return sendError(res, error, 'Unable to load subscription status');
  }
};

export const activateFreeTrial = async (req, res) => {
  try {
    const { data, error } = await getDbClient().rpc('activate_family_free_trial', {
      p_parent_id: req.user.id
    });
    if (error) throw error;
    if (!data?.success) {
      return res.status(data?.status || 409).json({ error: data?.message || 'Free trial is unavailable' });
    }
    return res.status(201).json(data);
  } catch (error) {
    return sendError(res, error, 'Unable to activate free trial');
  }
};

export const updatePlan = async (req, res) => {
  const updates = {};
  const { amount_kes: amount, active } = req.body || {};

  if (amount !== undefined) {
    if (!Number.isSafeInteger(amount) || amount < 1) {
      return res.status(400).json({ error: 'amount_kes must be a positive whole number' });
    }
    updates.amount_kes = amount;
  }
  if (active !== undefined) {
    if (typeof active !== 'boolean') {
      return res.status(400).json({ error: 'active must be a boolean' });
    }
    updates.active = active;
  }
  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ error: 'Provide amount_kes or active to update' });
  }

  try {
    updates.updated_at = new Date().toISOString();
    const { data, error } = await getDbClient()
      .from('plans')
      .update(updates)
      .eq('id', req.params.id)
      .select('id, code, name, period_days, per_child, amount_kes, active')
      .maybeSingle();
    if (error) throw error;
    if (!data) return res.status(404).json({ error: 'Plan not found' });
    return res.json(data);
  } catch (error) {
    return sendError(res, error, 'Unable to update plan');
  }
};

export const updatePilotAccess = async (req, res) => {
  const { is_pilot: isPilot, pilot_until: pilotUntil } = req.body || {};
  const updates = {};

  if (isPilot !== undefined) {
    if (typeof isPilot !== 'boolean') {
      return res.status(400).json({ error: 'is_pilot must be a boolean' });
    }
    updates.is_pilot = isPilot;
  }
  if (pilotUntil !== undefined) {
    if (pilotUntil !== null && (typeof pilotUntil !== 'string' || Number.isNaN(Date.parse(pilotUntil)))) {
      return res.status(400).json({ error: 'pilot_until must be a valid date or null' });
    }
    updates.pilot_until = pilotUntil;
  }
  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ error: 'Provide is_pilot or pilot_until to update' });
  }

  try {
    updates.updated_at = new Date().toISOString();
    const { data, error } = await getDbClient()
      .from('users')
      .update(updates)
      .eq('id', req.params.id)
      .eq('role', 'parent')
      .select('id, name, email, is_pilot, pilot_until')
      .maybeSingle();
    if (error) throw error;
    if (!data) return res.status(404).json({ error: 'Parent account not found' });
    return res.json(data);
  } catch (error) {
    return sendError(res, error, 'Unable to update pilot access');
  }
};
