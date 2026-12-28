import {
  getChildLessonCatalog,
  getChildProgress,
  linkChild,
  listLinkedChildren
} from '../services/parentDashboardService.js';
import {
  getChildWeeklyReport,
  recordParentWeeklyActionResponse
} from '../services/parentWeeklyReportService.js';
import { getChildStuckLessons } from '../services/parentStuckLessonsService.js';
import {
  answerTogetherTime,
  getTogetherTime,
  saveTogetherTime,
  stopTogetherTime
} from '../services/togetherTimeService.js';

const parentId = (req) => req.user?.id || null;

export const linkParentChild = async (req, res) => {
  try {
    const child = await linkChild(parentId(req), req.body || {});
    res.status(201).json(child);
  } catch (error) {
    console.error('Error linking parent child:', error);
    res.status(error.status || 500).json({
      error: error.message || 'Failed to link child',
      ...(error.code ? { code: error.code } : {})
    });
  }
};

export const getParentChildren = async (req, res) => {
  try {
    res.json({ children: await listLinkedChildren(parentId(req)) });
  } catch (error) {
    console.error('Error listing parent children:', error);
    res.status(500).json({ error: 'Failed to load linked children' });
  }
};

export const getParentChildProgress = async (req, res) => {
  try {
    res.json(await getChildProgress(parentId(req), req.params.id));
  } catch (error) {
    console.error('Error loading parent child progress:', error);
    res.status(error.status || 500).json({ error: error.message || 'Failed to load child progress' });
  }
};

export const getParentChildLessonCatalog = async (req, res) => {
  try {
    res.json(await getChildLessonCatalog(parentId(req), req.params.id));
  } catch (error) {
    console.error('Error loading parent child lesson catalog:', error);
    res.status(error.status || 500).json({ error: error.message || 'Failed to load lessons' });
  }
};

export const getParentChildWeeklyReport = async (req, res) => {
  try {
    res.json(await getChildWeeklyReport(parentId(req), req.params.id));
  } catch (error) {
    console.error('Error loading weekly parent report:', error);
    res.status(error.status || 500).json({ error: error.message || 'Failed to load weekly report' });
  }
};

export const getParentChildStuckLessons = async (req, res) => {
  try {
    res.json(await getChildStuckLessons(parentId(req), req.params.id));
  } catch (error) {
    console.error('Error loading parent stuck lessons:', error);
    res.status(error.status || 500).json({ error: error.message || 'Failed to load stuck lessons' });
  }
};

export const postParentWeeklyActionResponse = async (req, res) => {
  try {
    const result = await recordParentWeeklyActionResponse(
      parentId(req),
      req.params.id,
      req.body?.response
    );
    res.json(result);
  } catch (error) {
    console.error('Error recording parent action:', error);
    res.status(error.status || 500).json({ error: error.message || 'Failed to record parent action' });
  }
};

export const getParentTogetherTime = async (req, res) => {
  try {
    res.json(await getTogetherTime(parentId(req), req.params.id));
  } catch (error) {
    console.error('Error loading together time:', error);
    res.status(error.status || 500).json({ error: error.message || 'Failed to load together time' });
  }
};

export const putParentTogetherTime = async (req, res) => {
  try {
    res.json(await saveTogetherTime(parentId(req), req.params.id, req.body || {}));
  } catch (error) {
    console.error('Error saving together time:', error);
    res.status(error.status || 500).json({ error: error.message || 'Failed to save together time' });
  }
};

export const postParentTogetherAnswer = async (req, res) => {
  try {
    res.json(await answerTogetherTime(parentId(req), req.params.id, req.body || {}));
  } catch (error) {
    console.error('Error recording together time answer:', error);
    res.status(error.status || 500).json({ error: error.message || 'Failed to record your answer' });
  }
};

export const deleteParentTogetherTime = async (req, res) => {
  try {
    res.json(await stopTogetherTime(parentId(req), req.params.id));
  } catch (error) {
    console.error('Error stopping together time:', error);
    res.status(error.status || 500).json({ error: error.message || 'Failed to stop together time' });
  }
};
