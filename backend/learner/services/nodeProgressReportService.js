// Database read for the Grade 7-9 learner progress report. Loads the per-node
// summaries (server only) and hands them to the pure logic. On any database
// error — including the answers table not existing yet — this logs one line and
// returns the empty shape, so the dashboard shows the same empty report as
// today.

import { getNodeSummaries } from './masteryService.js';
import { buildNodeProgressReport } from './nodeProgressReportLogic.js';

export const getNodeProgressReport = async (
  learnerId,
  learner = null,
  { now = new Date(), getSummaries = getNodeSummaries } = {}
) => {
  try {
    const summaries = await getSummaries(learnerId);
    return buildNodeProgressReport(summaries, { learner, now });
  } catch (error) {
    console.error(
      `getNodeProgressReport: no mastery data for learner ${learnerId}: ${error && error.message ? error.message : error}`
    );
    return buildNodeProgressReport({}, { learner, now });
  }
};
