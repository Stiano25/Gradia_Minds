import { validateRoundCheckins } from '../services/roundCheckinLogic.js';
import { saveRoundCheckins as saveRoundCheckinsImpl } from '../services/roundCheckinService.js';

/** The write step is injected so tests can run without a database. */
export const createRoundCheckinHandler = (saveRoundCheckins = saveRoundCheckinsImpl) => async (req, res) => {
  try {
    const learnerId = req.user?.id;
    if (!learnerId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const items = req.body?.checkins;
    if (!Array.isArray(items) || items.length < 1 || items.length > 50) {
      return res.status(400).json({ error: 'checkins must be an array of 1 to 50 items' });
    }

    const { rows, rejected } = validateRoundCheckins(learnerId, items);

    if (rows.length) {
      await saveRoundCheckins(rows);
    }

    return res.json({
      saved: rows.map((r) => r.client_checkin_id),
      rejected,
    });
  } catch (error) {
    console.error('Error saving learner round check-ins:', error);
    return res.status(500).json({ error: 'Failed to save round check-ins' });
  }
};

export const postRoundCheckins = createRoundCheckinHandler();
