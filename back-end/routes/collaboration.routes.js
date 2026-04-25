import express from 'express';
import * as collaborationController from '../controllers/collaboration.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(authenticateToken);

router.post('/invite', collaborationController.inviteUser);
router.get('/objectives/:objective_id/collaborators', collaborationController.getCollaborators);
router.delete('/objectives/:objective_id/collaborators/:user_id', collaborationController.removeCollaborator);
router.get('/shared', collaborationController.getSharedObjectives);

export default router;

