import express from 'express';
import {
  getLearnerSubjects,
  getLearnerSubject,
  getLearnerStrands,
  getLearnerStrand,
  getLearnerSubstrands,
  getLearnerSubstrandById,
  getLearnerProfile,
  updateLearnerProfile,
  getSkillMastery
} from '../controllers/learnerController.js';
import { getProgressReport } from '../controllers/progressReportController.js';
import { getLessonChoices, getNextTask } from '../controllers/nextTaskController.js';
import { getReviewPicks } from '../controllers/reviewPicksController.js';
import {
  getLesson,
  getLessonCatalog,
  getLessonFamilyCertificate,
  postLessonAnswer,
  postLessonSelection,
  postLessonStart
} from '../controllers/lessonChooserController.js';
import { getLearnerPath } from '../controllers/pathController.js';
import { getPathNext, getPathMap, postPathRound, postPathReview, postPathWhy } from '../controllers/stepPathController.js';
import { getRewards } from '../controllers/rewardsController.js';
import { registerLearner, loginLearner, refreshToken } from '../controllers/authController.js';
import { postAnswers } from '../controllers/answerController.js';
import { postRoundCheckins } from '../controllers/roundCheckinController.js';
import { authenticate, requireRole } from '../../middleware/auth.js';
import { subscriptionGate } from '../../middleware/subscriptionGate.js';
import { authLimiter } from '../../middleware/rateLimiter.js';
import { validateRegister, validateLogin, sanitizeBody } from '../../middleware/validate.js';
import { blockOldPlayerForNodeGrades } from '../middleware/blockOldPlayerForNodeGrades.js';
import { startTrialOnAnswerBatch, startTrialOnFirstAnswer } from '../middleware/startTrialOnFirstAnswer.js';

const router = express.Router();

// Public auth + health
router.post('/register', authLimiter, sanitizeBody, validateRegister, registerLearner);
router.post('/login', authLimiter, sanitizeBody, validateLogin, loginLearner);
router.post('/refresh', authLimiter, sanitizeBody, refreshToken);
router.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Learner routes are ready' });
});

// Authenticated learner routes
router.use(authenticate, requireRole('learner'), subscriptionGate);
router.post('/answers', startTrialOnAnswerBatch, postAnswers);
router.post('/round-checkins', postRoundCheckins);

// Learner model / adaptive
router.get('/profile', getLearnerProfile);
router.patch('/profile', updateLearnerProfile);
router.get('/skill-mastery', getSkillMastery);
router.get('/progress-report', getProgressReport);
router.get('/next-task', getNextTask);
router.get('/review-picks', getReviewPicks);
router.get('/lesson-choices', getLessonChoices);
router.get('/lesson-catalog', getLessonCatalog);
router.post('/lesson-selections', postLessonSelection);
router.get('/family-certificate', getLessonFamilyCertificate);
router.use('/lessons', blockOldPlayerForNodeGrades);
router.get('/lessons/:lessonId', getLesson);
router.post('/lessons/:lessonId/start', postLessonStart);
router.post('/lessons/:lessonId/answer', startTrialOnFirstAnswer, postLessonAnswer);
router.get('/path', getLearnerPath);
router.get('/path/next', getPathNext);
router.get('/path/map', getPathMap);
router.post('/path/round', startTrialOnFirstAnswer, postPathRound);
router.post('/path/review', startTrialOnFirstAnswer, postPathReview);
router.post('/path/why', postPathWhy);
router.get('/rewards', getRewards);

// Collections (param = parent id)
router.get('/subjects', getLearnerSubjects);
router.get('/strands/:subjectId', getLearnerStrands);
router.get('/substrands/:strandId', getLearnerSubstrands);

// Single resources (singular paths avoid clashing with collection params)
router.get('/subject/:id', getLearnerSubject);
router.get('/strand/:id', getLearnerStrand);
router.get('/substrand/:id', getLearnerSubstrandById);

export default router;
