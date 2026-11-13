import { getNext, getMap, submitRound, submitReview, markWhy, StepPathError } from '../services/stepPathService.js';
import { User } from '../../models/User.js';
import { parseGradeNumber } from '../../utils/complexityBands.js';

const getUserId = (req) => req.user?.id || null;

const getUserGrade = async (req) => {
  if (req.user?.grade) return parseGradeNumber(req.user.grade);
  try {
    const user = await User.findById(getUserId(req), true);
    return user?.grade ? parseGradeNumber(user.grade) : null;
  } catch (error) {
    if (error.code !== '22P02') console.error('Error fetching user grade:', error.message || error);
    return null;
  }
};

// Runs a handler for a signed-in learner in grades 1-3 (the only grades with a skill map).
const withLearner = (handler) => async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });
    const grade = await getUserGrade(req);
    if (!grade) return res.status(400).json({ error: 'Grade not set for user' });
    if (![1, 2, 3].includes(grade)) {
      return res.status(409).json({ error: 'Step path is only for Grades 1 to 3', code: 'OUT_OF_SCOPE' });
    }
    res.json(await handler({ userId, grade, body: req.body || {}, now: Date.now() }));
  } catch (error) {
    if (error instanceof StepPathError) {
      return res.status(error.code === 'UNKNOWN_STEP' ? 404 : 400).json({ error: error.message, code: error.code });
    }
    console.error('Error in step path:', error);
    res.status(500).json({ error: 'Failed to process step path request' });
  }
};

const resultBody = (body) => ({ stepId: String(body.stepId || ''), correct: body.correct === true, hinted: body.hinted === true });

export const getPathNext = withLearner(({ userId, grade, now }) => getNext(userId, grade, now));
export const getPathMap = withLearner(({ userId, grade, now }) => getMap(userId, grade, now));
export const postPathRound = withLearner(({ userId, grade, body, now }) => submitRound(userId, grade, resultBody(body), now));
export const postPathReview = withLearner(({ userId, grade, body, now }) => submitReview(userId, grade, resultBody(body), now));
export const postPathWhy = withLearner(({ userId, body }) => markWhy(userId, { stepId: String(body.stepId || '') }));
