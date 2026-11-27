import * as service from '../services/stepContentService.js';
import { SKILL_STEPS } from '../../engine/skillMap/index.js';

const sendError = (res, error, fallback) => {
  const status = error.status || (error.code === 'ENGINE_SCOPE' ? 400 : 500);
  if (status >= 500) console.error(fallback, error);
  res.status(status).json({ error: error.message || fallback, ...(error.code ? { code: error.code } : {}), ...(error.problems ? { problems: error.problems } : {}) });
};

export const getSkillMap = (req, res) => {
  res.json({
    steps: SKILL_STEPS.map(({ id, grade, subStrand, title, kind, gap, stages, why, buildsOn, outcome }) => ({
      id, grade, subStrand, title, kind, gap, stages, why, buildsOn, outcome
    }))
  });
};

export const preview = (req, res) => {
  try {
    res.json(service.previewStep(req.params.stepId));
  } catch (error) { sendError(res, error, 'Failed to build the preview'); }
};

export const list = async (req, res) => {
  try {
    res.json({ items: await service.listStepContent({ grade: req.query.grade, subStrand: req.query.subStrand }) });
  } catch (error) { sendError(res, error, 'Failed to list step content'); }
};

export const generate = async (req, res) => {
  try {
    const { stepId, grade, subStrand } = req.body || {};
    const opts = { createdBy: req.user?.id || null };
    if (stepId) return res.json({ results: [await service.generateStepContent(stepId, opts)] });
    if (grade && subStrand) return res.json({ results: await service.generateSubStrand(grade, subStrand, opts) });
    res.status(400).json({ error: 'Send stepId, or grade and subStrand' });
  } catch (error) { sendError(res, error, 'Failed to generate step content'); }
};

export const update = async (req, res) => {
  try {
    res.json({ row: await service.updateDraft(req.params.id, req.body?.content) });
  } catch (error) { sendError(res, error, 'Failed to update step content'); }
};

export const approve = async (req, res) => {
  try {
    res.json({ row: await service.approve(req.params.id, req.user?.id || null) });
  } catch (error) { sendError(res, error, 'Failed to approve step content'); }
};

export const reject = async (req, res) => {
  try {
    res.json({ row: await service.reject(req.params.id) });
  } catch (error) { sendError(res, error, 'Failed to reject step content'); }
};
