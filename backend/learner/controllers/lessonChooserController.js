import { User } from '../../models/User.js';
import {
  getFamilyCertificate,
  listLessonCatalog,
  recordLessonSelection
} from '../services/lessonCatalogService.js';
import {
  getLearnerLesson,
  startLearnerLesson,
  submitLearnerLessonAnswer
} from '../services/lessonPlayerService.js';

const userIdFrom = (req) => req.user?.id || null;

const gradeFor = async (req) => {
  if (req.user?.grade) return String(req.user.grade);
  const userId = userIdFrom(req);
  if (!userId) return null;
  const user = await User.findById(userId, true);
  return user?.grade ? String(user.grade) : null;
};

const sendServiceError = (res, error, fallbackMessage) => {
  if (error?.code === 'LESSON_NOT_FOUND' || error?.code === 'QUESTION_NOT_FOUND' || error?.code === 'FAMILY_NOT_FOUND') {
    return res.status(404).json({ error: error.message });
  }
  if (error?.code === 'FAMILY_NOT_MASTERED') {
    return res.status(409).json({ error: error.message });
  }
  if (error?.code === 'INVALID_RESPONSE') {
    return res.status(400).json({ error: error.message || 'Invalid request' });
  }
  console.error(fallbackMessage, error);
  return res.status(500).json({ error: fallbackMessage });
};

export const getLessonCatalog = async (req, res) => {
  try {
    const userId = userIdFrom(req);
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });
    const grade = await gradeFor(req);
    res.json(await listLessonCatalog(userId, grade));
  } catch (error) {
    sendServiceError(res, error, 'Failed to load lessons');
  }
};

export const postLessonSelection = async (req, res) => {
  try {
    const learnerId = userIdFrom(req);
    if (!learnerId) return res.status(401).json({ error: 'Unauthorized' });
    const allowedDecisions = new Set(['open', 'start_anyway', 'do_first']);
    if (
      typeof req.body?.lessonId !== 'string' ||
      !allowedDecisions.has(req.body?.decision) ||
      (req.body.decision === 'do_first' && typeof req.body.destinationLessonId !== 'string')
    ) {
      return res.status(400).json({ error: 'Invalid lesson choice' });
    }
    const result = await recordLessonSelection({
      learnerId,
      lessonId: req.body?.lessonId,
      destinationLessonId: req.body?.destinationLessonId,
      decision: req.body?.decision,
      selectedGrade: req.body?.selectedGrade
    });
    res.status(201).json(result);
  } catch (error) {
    sendServiceError(res, error, 'Failed to record lesson choice');
  }
};

export const getLesson = async (req, res) => {
  try {
    const learnerId = userIdFrom(req);
    if (!learnerId) return res.status(401).json({ error: 'Unauthorized' });
    res.json(await getLearnerLesson(learnerId, req.params.lessonId));
  } catch (error) {
    sendServiceError(res, error, 'Failed to load lesson');
  }
};

export const postLessonStart = async (req, res) => {
  try {
    const learnerId = userIdFrom(req);
    if (!learnerId) return res.status(401).json({ error: 'Unauthorized' });
    res.json(await startLearnerLesson(learnerId, req.params.lessonId));
  } catch (error) {
    sendServiceError(res, error, 'Failed to start lesson');
  }
};

export const postLessonAnswer = async (req, res) => {
  try {
    const learnerId = userIdFrom(req);
    if (!learnerId) return res.status(401).json({ error: 'Unauthorized' });
    const result = await submitLearnerLessonAnswer(
      learnerId,
      req.params.lessonId,
      req.body?.questionId,
      req.body?.response
    );
    res.json(result);
  } catch (error) {
    sendServiceError(res, error, 'Failed to save answer');
  }
};

export const getLessonFamilyCertificate = async (req, res) => {
  try {
    const learnerId = userIdFrom(req);
    if (!learnerId) return res.status(401).json({ error: 'Unauthorized' });
    const grade = String(req.query.grade || '');
    const familyId = String(req.query.familyId || '');
    if (!grade || !familyId) {
      return res.status(400).json({ error: 'Grade and family are required' });
    }
    const [certificate, user] = await Promise.all([
      getFamilyCertificate(learnerId, grade, familyId),
      User.findById(learnerId, true)
    ]);
    res.json({ ...certificate, learnerName: user?.name || 'Learner' });
  } catch (error) {
    sendServiceError(res, error, 'Failed to verify family certificate');
  }
};
