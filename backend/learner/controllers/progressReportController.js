import { generateLearnerReport } from '../../admin/services/learnerReportService.js';
import { getNodeProgressReport } from '../services/nodeProgressReportService.js';
import { isGrade7to9 } from '../../utils/complexityBands.js';

const getUserId = (req) => req.user?.id || null;

// Mutable so tests can stub a resolver without touching the database.
export const progressReportResolvers = {
  generateLearnerReport,
  getNodeProgressReport
};

/** Aggregate learner progress for dashboard + PDF report */
export const getProgressReport = async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const learner = {
      id: userId,
      name: req.user?.name || null,
      email: req.user?.email || null,
      grade: req.user?.grade || null,
      role: 'learner'
    };

    // Grades 7-9 read node mastery levels; every other grade keeps the old report.
    const report = isGrade7to9(req.user?.grade)
      ? await progressReportResolvers.getNodeProgressReport(userId, learner)
      : await progressReportResolvers.generateLearnerReport(userId, learner);

    res.json(report);
  } catch (error) {
    console.error('Error building progress report:', error);
    res.status(500).json({ error: 'Failed to build progress report' });
  }
};
