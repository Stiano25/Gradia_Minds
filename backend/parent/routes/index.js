import express from 'express';
import { parentWhatsAppRouter } from '../../whatsapp/routes.js';
import { authenticate, requireRole } from '../../middleware/auth.js';
import {
  getParentChildLessonCatalog,
  getParentChildProgress,
  getParentChildStuckLessons,
  getParentChildWeeklyReport,
  getParentChildren,
  linkParentChild,
  postParentWeeklyActionResponse
} from '../controllers/parentController.js';

const router = express.Router();
router.use(authenticate, requireRole('parent'));
router.post('/link-child', linkParentChild);
router.get('/children', getParentChildren);
router.get('/child/:id/progress', getParentChildProgress);
router.get('/child/:id/lesson-catalog', getParentChildLessonCatalog);
router.get('/child/:id/weekly-report', getParentChildWeeklyReport);
router.get('/child/:id/stuck-lessons', getParentChildStuckLessons);
router.post('/child/:id/weekly-action', postParentWeeklyActionResponse);
router.use('/whatsapp', parentWhatsAppRouter);

export default router;
