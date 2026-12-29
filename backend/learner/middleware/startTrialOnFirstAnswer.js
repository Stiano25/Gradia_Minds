// A family that has never had a plan starts its free trial at the child's first
// answer. This must never stop the answer being saved: on failure we log and
// carry on, and the next answer tries again.
import { getDbClient } from '../../config/supabase.js';
import { isSubscriptionGateEnabled, isTrialPending } from '../../middleware/subscriptionGate.js';

export const createStartTrialOnFirstAnswer = (getClient = getDbClient) => async (req, res, next) => {
  const parentId = req.user?.parentId;
  if (!isSubscriptionGateEnabled() || !parentId) return next();

  try {
    const client = getClient();
    if (await isTrialPending(parentId, client)) {
      // The database function locks the parent row and refuses a second use.
      const { error } = await client.rpc('activate_family_free_trial', { p_parent_id: parentId });
      if (error) throw error;
    }
  } catch (error) {
    console.error('Error starting the free trial on first answer:', error);
  }
  return next();
};

export const startTrialOnFirstAnswer = createStartTrialOnFirstAnswer();

/** POST /answers: only a request that carries answers counts. */
export const startTrialOnAnswerBatch = (req, res, next) => {
  const answers = req.body?.answers;
  if (!Array.isArray(answers) || answers.length === 0) return next();
  return startTrialOnFirstAnswer(req, res, next);
};
