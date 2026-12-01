// Express middleware that keeps Grades 7-9 off the old DatabaseLessonPlayer.
// Those grades learn through our player (frontend/src/pages/learner/player), so
// any old-player request for them is a mistake and is rejected with 410 Gone.
import { isGrade7to9 } from '../../utils/complexityBands.js';
import { User } from '../../models/User.js';

const getUserId = (req) => req.user?.id || null;

// Same grade resolution as nextTaskController.js: the JWT grade first, then the
// user record as a fallback.
const getUserGrade = async (req) => {
  if (req.user?.grade) return req.user.grade;
  const userId = getUserId(req);
  if (!userId) return null;
  try {
    const user = await User.findById(userId, true);
    return user?.grade || null;
  } catch (error) {
    if (error.code !== '22P02') {
      console.error('Error fetching user grade:', error.message || error);
    }
    return null;
  }
};

export const blockOldPlayerForNodeGrades = async (req, res, next) => {
  const grade = await getUserGrade(req);
  if (isGrade7to9(grade)) {
    return res.status(410).json({ error: 'This lesson player is not used for your grade.' });
  }
  return next();
};
