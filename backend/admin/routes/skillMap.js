import express from 'express';
import { getSkillMap } from '../controllers/stepContentController.js';

const router = express.Router();

router.get('/', getSkillMap);

export default router;
