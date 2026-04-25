import * as taskService from '../services/task.service.js';
import * as gamificationService from '../services/gamification.service.js';
import { getDb } from '../database/database.js';
import { AppError } from '../utils/errorHandler.js';

export const createTask = async (req, res, next) => {
  try {
    const task = await taskService.createTask(req.user.userId, req.body);
    res.status(201).json(task);
  } catch (error) {
    next(error);
  }
};

export const getTasks = async (req, res, next) => {
  try {
    const tasks = await taskService.getTasks(req.user.userId, req.query);
    res.json(tasks);
  } catch (error) {
    next(error);
  }
};

export const getTask = async (req, res, next) => {
  try {
    const task = await taskService.getTaskById(req.params.id, req.user.userId);
    res.json(task);
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (req, res, next) => {
  try {
    const task = await taskService.updateTask(req.params.id, req.user.userId, req.body);
    
    // Update gamification if task completed
    if (req.body.status === 'completed') {
      // Get previous task status to avoid double counting
      const previousTask = await taskService.getTaskById(req.params.id, req.user.userId);
      if (previousTask && previousTask.status !== 'completed') {
        await gamificationService.addExperience(req.user.userId, 5, 'task_completed');
        await gamificationService.updateStreak(req.user.userId);
      }
      
      // Log progress
      const db = getDb();
      await db.run(
        'INSERT INTO progress_logs (user_id, task_id, action, value) VALUES (?, ?, ?, ?)',
        [req.user.userId, req.params.id, 'task_completed', 1]
      );
    }
    
    res.json(task);
  } catch (error) {
    next(error);
  }
};

export const deleteTask = async (req, res, next) => {
  try {
    await taskService.deleteTask(req.params.id, req.user.userId);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};

