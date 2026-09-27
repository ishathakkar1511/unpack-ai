import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
  createExplanation,
  listExplanations,
  getExplanation,
  deleteExplanation,
} from '../controllers/explanations.controller.js';

const router = Router();
router.use(requireAuth);

router.post('/', createExplanation);
router.get('/', listExplanations);
router.get('/:id', getExplanation);
router.delete('/:id', deleteExplanation);

export default router;
