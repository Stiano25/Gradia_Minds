import express from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import {
  getAdminWhatsAppHistory,
  getAdminWhatsAppRecipients,
  getParentWhatsAppSettings,
  postAdminWhatsAppMessage,
  runWhatsAppCron,
  updateParentWhatsAppSettings
} from './handlers.js';

export const parentWhatsAppRouter = express.Router();
parentWhatsAppRouter.use(authenticate, requireRole('parent'));
parentWhatsAppRouter.get('/preferences', getParentWhatsAppSettings);
parentWhatsAppRouter.patch('/preferences', updateParentWhatsAppSettings);

export const adminWhatsAppRouter = express.Router();
adminWhatsAppRouter.use(authenticate, requireRole('admin'));
adminWhatsAppRouter.get('/recipients', getAdminWhatsAppRecipients);
adminWhatsAppRouter.get('/messages', getAdminWhatsAppHistory);
adminWhatsAppRouter.post('/messages', postAdminWhatsAppMessage);

export const cronWhatsAppHandler = runWhatsAppCron;
