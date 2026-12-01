import { validateAnswers } from '../services/answerRecordLogic.js';
import { saveAnswers as saveAnswersImpl } from '../services/answerRecordService.js';

/** The write step is injected so tests can run without a database. */
export const createAnswerHandler = (saveAnswers = saveAnswersImpl) => async (req, res) => {
  try {
    const learnerId = req.user?.id;
    if (!learnerId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const items = req.body?.answers;
    if (!Array.isArray(items) || items.length < 1 || items.length > 50) {
      return res.status(400).json({ error: 'answers must be an array of 1 to 50 items' });
    }

    const { rows, rejected } = validateAnswers(learnerId, items);

    if (rows.length) {
      await saveAnswers(rows);
    }

    return res.json({
      saved: rows.map((r) => r.client_answer_id),
      rejected,
    });
  } catch (error) {
    console.error('Error saving learner answers:', error);
    return res.status(500).json({ error: 'Failed to save answers' });
  }
};

export const postAnswers = createAnswerHandler();
