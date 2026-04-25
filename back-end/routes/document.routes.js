import express from 'express';
import * as documentController from '../controllers/document.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(authenticateToken);

router.post('/upload', documentController.uploadDocument);
router.get('/', documentController.getDocuments);
router.get('/:id', documentController.getDocument);
router.post('/:id/analyze', documentController.analyzeDocument);
router.delete('/:id', documentController.deleteDocument);

export default router;

