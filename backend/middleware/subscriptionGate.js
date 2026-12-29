import { getDbClient } from '../config/supabase.js';

export const SUBSCRIPTION_GRACE_PERIOD_MS = 60 * 60 * 1000;
export const MAX_CHILDREN_PER_FAMILY = 6;

export const isSubscriptionGateEnabled = () => process.env.SUBSCRIPTION_GATE_ENABLED === 'true';

// Gate on, not a pilot, trial never used and no plan of any kind: the free trial
// waits for the child's first answer.
export const isTrialPending = async (parentId, client = getDbClient(), now = new Date()) => {
  if (!isSubscriptionGateEnabled()) return false;

  const { data: parent, error: parentError } = await client
    .from('users')
    .select('is_pilot, pilot_until, has_used_trial')
    .eq('id', parentId)
    .eq('role', 'parent')
    .maybeSingle();

  if (parentError) throw parentError;
  if (!parent || parent.has_used_trial) return false;
  if (parent.is_pilot || (parent.pilot_until && new Date(parent.pilot_until) > now)) return false;

  const { data: anySubscription, error: subscriptionError } = await client
    .from('subscriptions')
    .select('id')
    .eq('parent_id', parentId)
    .limit(1)
    .maybeSingle();

  if (subscriptionError) throw subscriptionError;
  return !anySubscription;
};

export const hasFamilyAccess = async (parentId, client = getDbClient(), now = new Date()) => {
  const nowIso = now.toISOString();
  const graceCutoffIso = new Date(now.getTime() - SUBSCRIPTION_GRACE_PERIOD_MS).toISOString();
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
    .gt('ends_at', graceCutoffIso)
    .limit(1)
    .maybeSingle();

  if (subscriptionError) throw subscriptionError;
  if (subscription) return true;
  return isTrialPending(parentId, client, now);
};

export const getFamilyAccessSummary = async (parentId, client = getDbClient(), now = new Date()) => {
  const { data: parent, error: parentError } = await client
    .from('users')
    .select('is_pilot, pilot_until, has_used_trial')
    .eq('id', parentId)
    .eq('role', 'parent')
    .maybeSingle();

  if (parentError) throw parentError;
  if (!parent) {
    return {
      allowed: false,
      reason: 'no_parent',
      inGracePeriod: false,
      graceEndsAt: null,
      isPilot: false,
      pilotUntil: null,
      hasUsedTrial: false,
      subscription: null
    };
  }

  const isPilot = Boolean(parent.is_pilot || (parent.pilot_until && new Date(parent.pilot_until) > now));
  const { data: subscription, error: subscriptionError } = await client
    .from('subscriptions')
    .select('id, status, starts_at, ends_at, children_count, is_trial, plan:plans(id, code, name, per_child)')
    .eq('parent_id', parentId)
    .order('ends_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (subscriptionError) throw subscriptionError;

  const base = {
    isPilot,
    pilotUntil: parent.pilot_until || null,
    hasUsedTrial: Boolean(parent.has_used_trial),
    subscription: subscription || null
  };

  if (isPilot) {
    return {
      ...base,
      allowed: true,
      reason: 'pilot',
      inGracePeriod: false,
      graceEndsAt: null
    };
  }

  if (!subscription) {
    if (isSubscriptionGateEnabled() && !parent.has_used_trial) {
      return {
        ...base,
        allowed: true,
        reason: 'trial_pending',
        inGracePeriod: false,
        graceEndsAt: null
      };
    }
    return {
      ...base,
      allowed: false,
      reason: 'none',
      inGracePeriod: false,
      graceEndsAt: null
    };
  }

  const startsAtMs = Date.parse(subscription.starts_at);
  const endsAtMs = Date.parse(subscription.ends_at);
  const nowMs = now.getTime();
  const graceEndsAtMs = endsAtMs + SUBSCRIPTION_GRACE_PERIOD_MS;

  if (subscription.status === 'active' && startsAtMs <= nowMs && endsAtMs > nowMs) {
    return {
      ...base,
      allowed: true,
      reason: subscription.is_trial ? 'trial' : 'active',
      inGracePeriod: false,
      graceEndsAt: null
    };
  }

  if (subscription.status === 'active' && startsAtMs <= nowMs && graceEndsAtMs > nowMs) {
    return {
      ...base,
      allowed: true,
      reason: 'grace',
      inGracePeriod: true,
      graceEndsAt: new Date(graceEndsAtMs).toISOString()
    };
  }

  return {
    ...base,
    allowed: false,
    reason: subscription.status === 'cancelled' ? 'cancelled' : 'expired',
    inGracePeriod: false,
    graceEndsAt: null
  };
};

export const evaluateChildCreationAccess = (access, currentChildCount) => {
  if (currentChildCount >= MAX_CHILDREN_PER_FAMILY) {
    return {
      allowed: false,
      status: 400,
      code: 'MAX_CHILDREN_REACHED',
      reason: 'max_children',
      message: `Maximum of ${MAX_CHILDREN_PER_FAMILY} children per family account`
    };
  }

  if (!isSubscriptionGateEnabled()) {
    return { allowed: true, reason: 'gate_disabled' };
  }

  if (access?.allowed) {
    const sub = access.subscription;
    const isPerChildPlan = Boolean(
      !access.isPilot && sub && !sub.is_trial && sub.plan?.per_child
    );
    if (isPerChildPlan) {
      const paidSlots = Number(sub.children_count || 0);
      if (currentChildCount >= paidSlots) {
        return {
          allowed: false,
          status: 402,
          code: 'CHILD_SLOT_LIMIT_REACHED',
          reason: 'slot_limit',
          paidSlots,
          message: `Your per-child plan covers ${paidSlots} ${paidSlots === 1 ? 'child' : 'children'}. Pay for an extra child slot or upgrade to a Family plan to add more.`
        };
      }
    }
    return { allowed: true, reason: access.reason };
  }

  // Option A: Brand-new parent with 0 children and no prior subscription may add their first child before paying.
  if (access?.reason === 'none' && currentChildCount === 0) {
    return { allowed: true, reason: 'onboarding_first_child' };
  }

  return {
    allowed: false,
    status: 402,
    code: 'SUBSCRIPTION_REQUIRED',
    reason: access?.reason || 'expired',
    message: 'Your family plan has ended. Renew your plan to add a child.'
  };
};

export const subscriptionGate = async (
  req,
  res,
  next,
  { hasFamilyAccessFn = hasFamilyAccess } = {}
) => {
  if (!isSubscriptionGateEnabled()) return next();

  const parentId = req.user?.role === 'parent' ? req.user.id : req.user?.parentId;
  if (!parentId) {
    return res.status(402).json({
      error: 'An active family subscription is required',
      code: 'SUBSCRIPTION_REQUIRED'
    });
  }

  try {
    if (await hasFamilyAccessFn(parentId)) return next();
    return res.status(402).json({
      error: 'An active family subscription is required',
      code: 'SUBSCRIPTION_REQUIRED'
    });
  } catch (error) {
    return next(error);
  }
};

export default subscriptionGate;
