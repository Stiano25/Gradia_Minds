import express from 'express';
import {
  activateFreeTrial,
  getCurrentSubscription,
  getPaymentHistory,
  getPaymentStatus,
  listPlans,
  mpesaCallback,
  startStkPayment
} from '../controllers/paymentController.js';
import { authenticate, requireProfileToken, requireRole } from '../../middleware/auth.js';

const router = express.Router();

router.get('/plans', listPlans);
router.post('/payments/mpesa/callback', mpesaCallback);

router.post(
  '/payments/stk',
  authenticate,
  requireProfileToken,
  requireRole('parent'),
  startStkPayment
);
router.post(
  '/payments/trial',
  authenticate,
  requireProfileToken,
  requireRole('parent'),
  activateFreeTrial
);
router.get(
  '/payments/subscription',
  authenticate,
  requireProfileToken,
  requireRole('parent', 'learner'),
  getCurrentSubscription
);
router.get(
  '/payments/status/:id',
  authenticate,
  requireProfileToken,
  requireRole('parent'),
  getPaymentStatus
);
router.get(
  '/payments/history',
  authenticate,
  requireProfileToken,
  requireRole('parent'),
  getPaymentHistory
);

export default router;
