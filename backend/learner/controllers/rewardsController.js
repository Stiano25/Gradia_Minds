import { getRewardsSummary } from '../services/rewardsService.js';

/** GET /api/learner/rewards: lifetime stars and this week's goal. */
export const getRewards = async (req, res) => {
  const userId = req.user?.id || null;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });
  res.json(await getRewardsSummary(userId));
};
