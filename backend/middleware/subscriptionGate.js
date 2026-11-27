import { getDbClient } from '../config/supabase.js';

export const hasFamilyAccess = async (parentId, client = getDbClient(), now = new Date()) => {
  const nowIso = now.toISOString();
  const { data: parent, error: parentError } = await client
    .from('users')
    .select('is_pilot, pilot_until')
    .eq('id', parentId)
    .eq('role', 'parent')
    .maybeSingle();

  if (parentError) throw parentError;
  if (!parent) return false;
  if (parent.is_pilot || (parent.pilot_until && new Date(parent.pilot_until) > now)) return true;

  const { data: subscription, error: subscriptionError } = await client
    .from('subscriptions')
    .select('id')
    .eq('parent_id', parentId)
    .eq('status', 'active')
    .lte('starts_at', nowIso)
    .gt('ends_at', nowIso)
    .limit(1)
    .maybeSingle();

  if (subscriptionError) throw subscriptionError;
  return Boolean(subscription);
};

export const subscriptionGate = async (req, res, next) => {
  if (process.env.SUBSCRIPTION_GATE_ENABLED !== 'true') return next();

  const parentId = req.user?.role === 'parent' ? req.user.id : req.user?.parentId;
  if (!parentId) {
    return res.status(402).json({ error: 'An active family subscription is required' });
  }

  try {
    if (await hasFamilyAccess(parentId)) return next();
    return res.status(402).json({ error: 'An active family subscription is required' });
  } catch (error) {
    return next(error);
  }
};

export default subscriptionGate;
