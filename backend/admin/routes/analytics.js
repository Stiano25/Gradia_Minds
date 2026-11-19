import express from 'express';
import { getAnalytics, getInsights } from '../controllers/analyticsController.js';

const router = express.Router();

router.get('/', getAnalytics);
router.get('/insights', getInsights);

export default router;







