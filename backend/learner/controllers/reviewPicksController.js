import { getReviewPicks as buildReviewPicks } from '../services/reviewPicksService.js';

export const getReviewPicks = async (req, res) => {
  try {
    const userId = req.user?.id || null;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });
    res.json(await buildReviewPicks(userId));
  } catch (error) {
    console.error('Error building review picks:', error);
    res.status(500).json({ error: 'Failed to build review picks' });
  }
};
