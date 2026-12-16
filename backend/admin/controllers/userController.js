import { User } from '../../models/User.js';
import { getDbClient } from '../../config/supabase.js';
import { SUBSCRIPTION_GRACE_PERIOD_MS } from '../../middleware/subscriptionGate.js';

const summarizeParentSubscription = (user, latestSub, nowMs) => {
  const isPilot = Boolean(user.isPilot || (user.pilotUntil && Date.parse(user.pilotUntil) > nowMs));
  if (isPilot) {
    return {
      subscriptionStatus: 'pilot',
      subscriptionEndsAt: user.pilotUntil || null,
      subscriptionPlanName: 'Pilot'
    };
  }
  if (!latestSub) {
    return {
      subscriptionStatus: 'none',
      subscriptionEndsAt: null,
      subscriptionPlanName: null
    };
  }

  const endsAtMs = Date.parse(latestSub.ends_at);
  const startsAtMs = Date.parse(latestSub.starts_at);
  let subscriptionStatus = 'expired';
  if (latestSub.status === 'active' && startsAtMs <= nowMs) {
    if (endsAtMs > nowMs) subscriptionStatus = latestSub.is_trial ? 'trial' : 'active';
    else if (endsAtMs + SUBSCRIPTION_GRACE_PERIOD_MS > nowMs) subscriptionStatus = 'grace';
  }

  return {
    subscriptionStatus,
    subscriptionEndsAt: latestSub.ends_at || null,
    subscriptionPlanName: latestSub.plan?.name || (latestSub.is_trial ? 'Free trial' : 'Family plan')
  };
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll();
    const latestByParent = new Map();
    const { data: subs, error: subsError } = await getDbClient()
      .from('subscriptions')
      .select('parent_id, status, starts_at, ends_at, is_trial, plan:plans(name)')
      .order('ends_at', { ascending: false });

    if (subsError) throw subsError;

    for (const row of subs || []) {
      if (!latestByParent.has(row.parent_id)) latestByParent.set(row.parent_id, row);
    }

    const nowMs = Date.now();
    const enriched = users.map((u) =>
      u.role === 'parent'
        ? { ...u, ...summarizeParentSubscription(u, latestByParent.get(u.id), nowMs) }
        : u
    );
    res.json(enriched);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
};

export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
};

export const getUsersByRole = async (req, res) => {
  try {
    const users = await User.findByRole(req.params.role);
    res.json(users);
  } catch (error) {
    console.error('Error fetching users by role:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
};

export const getActiveLearners = async (req, res) => {
  try {
    const learners = await User.getActiveLearners();
    res.json(learners);
  } catch (error) {
    console.error('Error fetching active learners:', error);
    res.status(500).json({ error: 'Failed to fetch active learners' });
  }
};







