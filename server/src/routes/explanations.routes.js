import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
  createExplanation,
  listExplanations,
  getExplanation,
  deleteExplanation,
} from '../controllers/explanations.controller.js';
import { createFollowUp, listFollowUps } from '../controllers/followUps.controller.js';


const router = Router();
router.use(requireAuth);

router.post('/', createExplanation);
router.get('/', listExplanations);
router.get('/:id', getExplanation);
router.delete('/:id', deleteExplanation);
router.post('/:id/follow-ups', createFollowUp);
router.get('/:id/follow-ups', listFollowUps);

export default router;
