import { getAnalytics as fetchAnalytics } from '../services/analyticsService.js';

export const getAnalytics = async (req, res) => {
  try {
    const analytics = await fetchAnalytics();
    res.json(analytics);
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
};


import { getInsights as fetchInsights } from '../services/analyticsService.js';

export const getInsights = async (req, res) => {
  try {
    const { grade, days, demo } = req.query;
    res.json(await fetchInsights({ grade, days, demo: demo === '1' || demo === 'true' }));
  } catch (error) {
    console.error('Error fetching insights:', error);
    res.status(500).json({ error: 'Failed to fetch analytics insights' });
  }
};
