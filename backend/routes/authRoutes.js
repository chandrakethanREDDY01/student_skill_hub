import express from 'express';
import { register, login, getMe } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

/* ---------------- PUBLIC ROUTES ---------------- */
router.post('/register', register);
router.post('/login', login);

/* ---------------- PROTECTED ROUTES ---------------- */
router.get('/me', protect, getMe);

export default router;