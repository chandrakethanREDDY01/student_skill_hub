import express from 'express';
import {
  postAssessment,
  getRecent,
  getAllAssessments,
  getOneAssessment,
  deleteAssessment
} from '../controllers/userController.js';

import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

/* ---------------- FIXED ROUTES ---------------- */

router.post('/assessment', protect, postAssessment);   // 🔥 FIXED

router.get('/assessment/recent', protect, getRecent);

router.get('/assessment', protect, getAllAssessments);

router.get('/assessment/:id', protect, getOneAssessment);

router.delete('/assessment/:id', protect, deleteAssessment);

export default router;