import express from 'express';
import * as flashcardController from '../controllers/flashcard.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(authenticateToken);

router.post('/', flashcardController.createFlashcard);
router.get('/', flashcardController.getFlashcards);
router.get('/:id', flashcardController.getFlashcard);
router.post('/:id/review', flashcardController.reviewFlashcard);
router.put('/:id', flashcardController.updateFlashcard);
router.delete('/:id', flashcardController.deleteFlashcard);

export default router;

