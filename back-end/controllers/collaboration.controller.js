import * as collaborationService from '../services/collaboration.service.js';
import { AppError } from '../utils/errorHandler.js';

export const inviteUser = async (req, res, next) => {
  try {
    const { objective_id, email, role } = req.body;
    
    if (!objective_id || !email) {
      throw new AppError('objective_id and email are required', 400);
    }

    const collaboration = await collaborationService.inviteUser(
      objective_id,
      req.user.userId,
      email,
      role
    );
    
    res.status(201).json(collaboration);
  } catch (error) {
    next(error);
  }
};

export const getCollaborators = async (req, res, next) => {
  try {
    const collaborators = await collaborationService.getCollaborators(
      req.params.objective_id,
      req.user.userId
    );
    res.json(collaborators);
  } catch (error) {
    next(error);
  }
};

export const removeCollaborator = async (req, res, next) => {
  try {
    await collaborationService.removeCollaborator(
      req.params.objective_id,
      req.user.userId,
      req.params.user_id
    );
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};

export const getSharedObjectives = async (req, res, next) => {
  try {
    const objectives = await collaborationService.getSharedObjectives(req.user.userId);
    res.json(objectives);
  } catch (error) {
    next(error);
  }
};

