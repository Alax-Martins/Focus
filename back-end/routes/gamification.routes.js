import express from 'express';
import * as gamificationController from '../controllers/gamification.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/', gamificationController.getGamification);
router.post('/streak', gamificationController.updateStreak);

export default router;

