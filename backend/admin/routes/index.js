import express from 'express';
import dashboardRoutes from './dashboard.js';
import curriculumRoutes from './curriculum.js';
import subjectRoutes from './subject.js';
import strandRoutes from './strand.js';
import subStrandRoutes from './subStrand.js';
import noteRoutes from './note.js';
import quizRoutes from './quiz.js';
import userRoutes from './user.js';
import analyticsRoutes from './analytics.js';
import uploadRoutes from './upload.js';
import knowledgeRoutes from './knowledge.js';
import layer2PrerequisiteRoutes from './layer2Prerequisite.js';
import learnerReportRoutes from './learnerReport.js';
import stepContentRoutes from './stepContent.js';
import skillMapRoutes from './skillMap.js';
import { authenticate, requireRole } from '../../middleware/auth.js';
import { adminWhatsAppRouter } from '../../whatsapp/routes.js';
import {
  listAllPlans,
  updatePilotAccess,
  updatePlan
} from '../../payments/controllers/paymentController.js';

const router = express.Router();

router.use(authenticate, requireRole('admin'));

router.use('/dashboard', dashboardRoutes);
router.use('/curriculum', curriculumRoutes);
router.use('/subjects', subjectRoutes);
router.use('/strands', strandRoutes);
router.use('/sub-strands', subStrandRoutes);
router.use('/notes', noteRoutes);
router.use('/quizzes', quizRoutes);
router.use('/users', userRoutes);
router.use('/whatsapp', adminWhatsAppRouter);
router.use('/analytics', analyticsRoutes);
router.use('/upload', uploadRoutes);
router.use('/knowledge', knowledgeRoutes);
router.use('/prerequisite-edges', layer2PrerequisiteRoutes);
router.use('/reports', learnerReportRoutes);
router.use('/step-content', stepContentRoutes);
router.use('/skill-map', skillMapRoutes);
router.get('/plans', listAllPlans);
router.patch('/plans/:id', updatePlan);
router.patch('/users/:id/pilot', updatePilotAccess);

export default router;
