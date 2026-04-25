import * as flashcardService from '../services/flashcard.service.js';
import * as gamificationService from '../services/gamification.service.js';
import { AppError } from '../utils/errorHandler.js';

export const createFlashcard = async (req, res, next) => {
  try {
    const flashcard = await flashcardService.createFlashcard(req.user.userId, req.body);
    
    // Add experience
    await gamificationService.addExperience(req.user.userId, 5, 'flashcard_created');
    
    res.status(201).json(flashcard);
  } catch (error) {
    next(error);
  }
};

export const getFlashcards = async (req, res, next) => {
  try {
    const flashcards = await flashcardService.getFlashcards(req.user.userId, req.query);
    res.json(flashcards);
  } catch (error) {
    next(error);
  }
};

export const getFlashcard = async (req, res, next) => {
  try {
    const flashcard = await flashcardService.getFlashcardById(req.params.id, req.user.userId);
    res.json(flashcard);
  } catch (error) {
    next(error);
  }
};

export const reviewFlashcard = async (req, res, next) => {
  try {
    const { success } = req.body;
    const flashcard = await flashcardService.reviewFlashcard(req.params.id, req.user.userId, success);
    
    // Add experience
    await gamificationService.addExperience(req.user.userId, success ? 5 : 2, 'flashcard_reviewed');
    
    res.json(flashcard);
  } catch (error) {
    next(error);
  }
};

export const updateFlashcard = async (req, res, next) => {
  try {
    const flashcard = await flashcardService.updateFlashcard(req.params.id, req.user.userId, req.body);
    res.json(flashcard);
  } catch (error) {
    next(error);
  }
};

export const deleteFlashcard = async (req, res, next) => {
  try {
    await flashcardService.deleteFlashcard(req.params.id, req.user.userId);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};

