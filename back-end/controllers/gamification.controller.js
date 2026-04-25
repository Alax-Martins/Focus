import * as gamificationService from '../services/gamification.service.js';

export const getGamification = async (req, res, next) => {
  try {
    const gamification = await gamificationService.getGamification(req.user.userId);
    res.json(gamification);
  } catch (error) {
    next(error);
  }
};

export const updateStreak = async (req, res, next) => {
  try {
    const gamification = await gamificationService.updateStreak(req.user.userId);
    res.json(gamification);
  } catch (error) {
    next(error);
  }
};

