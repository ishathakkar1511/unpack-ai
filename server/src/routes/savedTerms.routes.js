import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
  createSavedTerm,
  listSavedTerms,
  deleteSavedTerm,
} from '../controllers/savedTerms.controller.js';

const router = Router();
router.use(requireAuth);

router.post('/', createSavedTerm);
router.get('/', listSavedTerms);
router.delete('/:id', deleteSavedTerm);

export default router;
