// Database read for the Grade 7-9 parent weekly report. Loads the saved answer
// rows (lazy database import, like the other services) and hands them to the
// pure logic. On any database error — including the answers table not existing
// yet — this logs one line and returns the empty shape, so the parent screen
// shows "No practice recorded yet" exactly as it does today.

import { loadLearnerAnswers } from '../../learner/services/masteryService.js';
import { masteryConfig } from '../../config/mastery.js';
import { parentReportMasteryConfig } from '../../config/parentReportMastery.js';
import { buildNodeParentReport } from './nodeParentReportLogic.js';
import { nairobiWeekWindow } from './parentWeeklyReportLogic.js';

export const getNodeParentReport = async (
  childId,
  { now = new Date(), loadAnswers = loadLearnerAnswers } = {}
) => {
  try {
    const rows = await loadAnswers(childId);
    const { weekStart } = nairobiWeekWindow(now);
    return buildNodeParentReport(rows, {
      now,
      weekStart,
      config: parentReportMasteryConfig,
      mastery: masteryConfig
    });
  } catch (error) {
    console.error(
      `getNodeParentReport: no data for child ${childId}: ${error && error.message ? error.message : error}`
    );
    return { hasData: false, practiceDays: 0, roundsThisWeek: 0, families: [], lessons: [], focus: null };
  }
};
