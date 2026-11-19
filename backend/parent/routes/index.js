import express from 'express';
import { authenticate, requireRole } from '../../middleware/auth.js';
import {
  getParentChildProgress,
  getParentChildren,
  linkParentChild,
  openParentChildFlag
} from '../controllers/parentController.js';

const router = express.Router();
router.use(authenticate, requireRole('parent'));
router.post('/link-child', linkParentChild);
router.get('/children', getParentChildren);
router.get('/child/:id/progress', getParentChildProgress);
router.post('/child/:id/flag/:stepId/open', openParentChildFlag);

export default router;
