import express from 'express';
import * as objectiveController from '../controllers/objective.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(authenticateToken);

router.post('/', objectiveController.createObjective);
router.get('/', objectiveController.getObjectives);
router.get('/:id', objectiveController.getObjective);
router.put('/:id', objectiveController.updateObjective);
router.delete('/:id', objectiveController.deleteObjective);

export default router;

