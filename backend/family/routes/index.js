import express from 'express';
import {
  getProfiles,
  setupParentPinHandler,
  enterProfileHandler,
  gradiaLookupHandler,
  gradiaLoginHandler,
  childSetupHandler,
  createChildHandler,
  updateChildHandler,
  resetPinHandler,
  deleteChildHandler,
  deleteAccountHandler
} from '../controllers/profileController.js';
import {
  authenticate,
  authenticateSetup,
  requireAccountToken,
  requireProfileToken,
  requireRole
} from '../../middleware/auth.js';

import { gradiaLoginLimiter } from '../../middleware/rateLimiter.js';

const router = express.Router();

// 0. Public learner login by Gradia ID (no token)
router.post('/gradia/lookup', gradiaLoginLimiter, gradiaLookupHandler);
router.post('/gradia/login', gradiaLoginLimiter, gradiaLoginHandler);

// 0b. Child chooses their own PIN and picture on first login (setup token only, only while no PIN is set)
router.post('/child/setup', gradiaLoginLimiter, authenticateSetup, childSetupHandler);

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
