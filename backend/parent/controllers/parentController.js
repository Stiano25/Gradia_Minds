import {
  getChildProgress,
  linkChild,
  openFlag,
  listLinkedChildren
} from '../services/parentDashboardService.js';

const parentId = (req) => req.user?.id || null;

export const linkParentChild = async (req, res) => {
  try {
    const child = await linkChild(parentId(req), req.body || {});
    res.status(201).json(child);
  } catch (error) {
    console.error('Error linking parent child:', error);
    res.status(error.status || 500).json({ error: error.message || 'Failed to link child' });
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

export const openParentChildFlag = async (req, res) => {
  try {
    res.json(await openFlag(parentId(req), req.params.id, req.params.stepId));
  } catch (error) {
    console.error('Error opening flag:', error);
    res.status(error.status || 500).json({ error: error.message || 'Failed to open flag' });
  }
};
