import * as analyticsService from '../services/analytics.service.js';
import { AppError } from '../utils/errorHandler.js';

export const getDashboard = async (req, res, next) => {
  try {
    const data = await analyticsService.getDashboardData(req.user.userId);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const getProgressReport = async (req, res, next) => {
  try {
    const { start_date, end_date } = req.query;
    
    if (!start_date || !end_date) {
      throw new AppError('start_date and end_date are required', 400);
    }

    const report = await analyticsService.getProgressReport(req.user.userId, start_date, end_date);
    res.json(report);
  } catch (error) {
    next(error);
  }
};

