import express from 'express';
import {
  getProfiles,
  setupParentPinHandler,
  enterProfileHandler,
  gradiaLookupHandler,
  gradiaLoginHandler,
  createChildHandler,
  updateChildHandler,
  resetPinHandler,
  deleteChildHandler,
  deleteAccountHandler
} from '../controllers/profileController.js';
import {
  authenticate,
  requireAccountToken,
  requireProfileToken,
  requireRole
} from '../../middleware/auth.js';

import { gradiaLoginLimiter } from '../../middleware/rateLimiter.js';

const router = express.Router();

// 0. Public learner login by Gradia ID (no token)
router.post('/gradia/lookup', gradiaLoginLimiter, gradiaLookupHandler);
router.post('/gradia/login', gradiaLoginLimiter, gradiaLoginHandler);

// 1. Account-level routes (requires Account Token)
router.get('/', authenticate, requireAccountToken, getProfiles);
router.post('/setup-parent-pin', authenticate, requireAccountToken, setupParentPinHandler);
router.post('/:id/enter', authenticate, requireAccountToken, enterProfileHandler);
router.delete('/account', authenticate, deleteAccountHandler);

// 2. Parent-only management routes (requires Parent Profile Token)
router.post('/children', authenticate, requireProfileToken, requireRole('parent'), createChildHandler);
router.patch('/children/:id', authenticate, requireProfileToken, requireRole('parent'), updateChildHandler);
router.post('/:id/reset-pin', authenticate, requireProfileToken, requireRole('parent'), resetPinHandler);
router.delete('/children/:id', authenticate, requireProfileToken, requireRole('parent'), deleteChildHandler);

export default router;
