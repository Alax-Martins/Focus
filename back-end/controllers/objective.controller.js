import * as objectiveService from '../services/objective.service.js';
import * as gamificationService from '../services/gamification.service.js';
import { AppError } from '../utils/errorHandler.js';

export const createObjective = async (req, res, next) => {
  try {
    const objective = await objectiveService.createObjective(req.user.userId, req.body);
    
    // Add experience
    await gamificationService.addExperience(req.user.userId, 20, 'objective_created');
    
    res.status(201).json(objective);
  } catch (error) {
    next(error);
  }
};

export const getObjectives = async (req, res, next) => {
  try {
    const objectives = await objectiveService.getObjectives(req.user.userId, req.query);
    res.json(objectives);
  } catch (error) {
    next(error);
  }
};

export const getObjective = async (req, res, next) => {
  try {
    const objective = await objectiveService.getObjectiveById(req.params.id, req.user.userId);
    res.json(objective);
  } catch (error) {
    next(error);
  }
};

export const updateObjective = async (req, res, next) => {
  try {
    const objective = await objectiveService.updateObjective(req.params.id, req.user.userId, req.body);
    
    // Add experience if completed
    if (req.body.status === 'completed') {
      await gamificationService.addExperience(req.user.userId, 50, 'objective_completed');
    }
    
    res.json(objective);
  } catch (error) {
    next(error);
  }
};

export const deleteObjective = async (req, res, next) => {
  try {
    await objectiveService.deleteObjective(req.params.id, req.user.userId);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};

