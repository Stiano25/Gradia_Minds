import express from 'express';
import { list, generate, update, approve, reject } from '../controllers/stepContentController.js';

const router = express.Router();

router.get('/', list);
router.post('/generate', generate);
router.put('/:id', update);
router.post('/:id/approve', approve);
router.post('/:id/reject', reject);

export default router;
