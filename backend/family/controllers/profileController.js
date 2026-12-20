import {
  listFamilyProfiles,
  setupParentPin,
  enterProfile,
  lookupGradiaId,
  loginWithGradiaId,
  setupChildPinAndAvatar,
  createChildProfile,
  updateChildProfile,
  resetProfilePin,
  deleteChildProfile,
  deleteAccount
} from '../services/profileService.js';
import logger from '../../utils/logger.js';

const getAccountId = (req) => {
  // Can be extracted from account token (id) or parentId
  return req.user?.id || null;
};

export const getProfiles = async (req, res) => {
  try {
    const accountId = getAccountId(req);
    const data = await listFamilyProfiles(accountId);
    res.json(data);
  } catch (error) {
    logger.error('Error fetching family profiles:', error.message || error);
    res.status(error.status || 500).json({ error: error.message || 'Failed to load profiles' });
  }
};

export const setupParentPinHandler = async (req, res) => {
  try {
    const accountId = getAccountId(req);
    const { pin } = req.body || {};
    const result = await setupParentPin(accountId, pin);
    res.json(result);
  } catch (error) {
    logger.error('Error setting parent PIN:', error.message || error);
    res.status(error.status || 500).json({ error: error.message || 'Failed to set PIN' });
  }
};

export const enterProfileHandler = async (req, res) => {
  try {
    const accountId = getAccountId(req);
    const targetId = req.params.id;
    const { pin } = req.body || {};

    const result = await enterProfile(accountId, targetId, pin);

    if (result.locked) {
      return res.status(423).json(result); // 423 Locked
    }

    if (result.subscriptionRequired) {
      return res.status(402).json(result); // 402 Payment Required
    }

    if (!result.success) {
      return res.status(401).json(result); // 401 Unauthorized / wrong PIN
    }

    res.json(result);
  } catch (error) {
    logger.error('Error unlocking profile:', error.message || error);
    res.status(error.status || 500).json({ error: error.message || 'Failed to unlock profile' });
  }
};

export const gradiaLookupHandler = async (req, res) => {
  try {
    const result = await lookupGradiaId((req.body || {}).gradiaId);
    if (!result) return res.status(404).json({ error: 'We could not find that Gradia ID.' });
    res.json(result);
  } catch (error) {
    logger.error('Error looking up Gradia ID:', error.message || error);
    res.status(error.status || 500).json({ error: 'Something went wrong. Please try again.' });
  }
};

export const gradiaLoginHandler = async (req, res) => {
  try {
    const { gradiaId, pin } = req.body || {};
    const result = await loginWithGradiaId(gradiaId, pin);
    if (result.locked) return res.status(423).json(result);
    if (result.subscriptionRequired) return res.status(402).json(result);
    if (!result.success) return res.status(401).json(result);
    res.json(result);
  } catch (error) {
    logger.error('Error in Gradia ID login:', error.message || error);
    res.status(error.status || 500).json({ error: error.status && error.status < 500 ? error.message : 'Something went wrong. Please try again.' });
  }
};

export const childSetupHandler = async (req, res) => {
  try {
    const result = await setupChildPinAndAvatar(req.user.id, req.body || {});
    if (result.subscriptionRequired) return res.status(402).json(result);
    res.json(result);
  } catch (error) {
    logger.error('Error in child PIN setup:', error.message || error);
    res.status(error.status || 500).json({
      error: error.status && error.status < 500 ? error.message : 'Something went wrong. Please try again.',
      ...(error.code ? { code: error.code } : {})
    });
  }
};

export const createChildHandler = async (req, res) => {
  try {
    const parentId = req.user.id;
    const reqContext = {
      ip: req.ip,
      userAgent: req.headers['user-agent'],
      noticeVersion: req.body?.notice_version || req.body?.noticeVersion || '2026-11-27'
    };

    const child = await createChildProfile(parentId, req.body || {}, reqContext);
    res.status(201).json({
      message: 'Child profile created successfully',
      child
    });
  } catch (error) {
    logger.error('Error creating child profile:', error.message || error);
    res.status(error.status || 500).json({
      error: error.message || 'Failed to create child profile',
      ...(error.code ? { code: error.code } : {})
    });
  }
};

export const updateChildHandler = async (req, res) => {
  try {
    const parentId = req.user.id;
    const childId = req.params.id;

    const updated = await updateChildProfile(parentId, childId, req.body || {});
    res.json({
      message: 'Child profile updated successfully',
      child: updated
    });
  } catch (error) {
    logger.error('Error updating child profile:', error.message || error);
    res.status(error.status || 500).json({ error: error.message || 'Failed to update child profile' });
  }
};

export const resetPinHandler = async (req, res) => {
  try {
    const parentId = req.user.id;
    const targetId = req.params.id;

    const result = await resetProfilePin(parentId, targetId, req.body || {});
    res.json(result);
  } catch (error) {
    logger.error('Error resetting PIN:', error.message || error);
    res.status(error.status || 500).json({ error: error.message || 'Failed to reset PIN' });
  }
};

export const deleteChildHandler = async (req, res) => {
  try {
    const parentId = req.user.id;
    const childId = req.params.id;
    const reqContext = {
      ip: req.ip,
      userAgent: req.headers['user-agent']
    };

    const result = await deleteChildProfile(parentId, childId, req.body || {}, reqContext);
    res.json(result);
  } catch (error) {
    logger.error('Error deleting child profile:', error.message || error);
    res.status(error.status || 500).json({ error: error.message || 'Failed to delete child profile' });
  }
};

export const deleteAccountHandler = async (req, res) => {
  try {
    const parentId = req.user.id;
    const reqContext = {
      ip: req.ip,
      userAgent: req.headers['user-agent']
    };

    const result = await deleteAccount(parentId, req.body || {}, reqContext);
    res.json(result);
  } catch (error) {
    logger.error('Error deleting account:', error.message || error);
    res.status(error.status || 500).json({ error: error.message || 'Failed to delete account' });
  }
};

export default {
  getProfiles,
  setupParentPinHandler,
  enterProfileHandler,
  gradiaLookupHandler,
  gradiaLoginHandler,
  childSetupHandler,
  createChildHandler,
  updateChildHandler,
  resetPinHandler,
  deleteChildHandler,
  deleteAccountHandler
};
