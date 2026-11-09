import express from 'express';
import { authenticate, requireRole } from '../../middleware/auth.js';
import { getChildren } from '../controllers/parentController.js';

const router = express.Router();

router.use(authenticate, requireRole('parent'));
router.get('/children', getChildren);

export default router;
