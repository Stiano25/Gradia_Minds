import express from 'express';
import { getSkillMap, preview } from '../controllers/stepContentController.js';

const router = express.Router();

router.get('/', getSkillMap);
router.get('/:stepId/preview', preview);

export default router;
