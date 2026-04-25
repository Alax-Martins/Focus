import * as authService from '../services/auth.service.js';
import * as userService from '../services/user.service.js';
import { AppError } from '../utils/errorHandler.js';

export const register = async (req, res, next) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      throw new AppError('Email, password and name are required', 400);
    }

    const result = await authService.registerUser(email, password, name);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new AppError('Email and password are required', 400);
    }

    const result = await authService.loginUser(email, password);
    res.json(result);
  } catch (error) {
    next(new AppError(error.message || 'Invalid credentials', 401));
  }
};

export const verify = async (req, res, next) => {
  try {
    // Fetch full user profile from database to include avatar and other fields
    const profile = await userService.getUserProfile(req.user.userId);
    res.json({ 
      user: {
        id: profile.id,
        email: profile.email,
        name: profile.name,
        avatar: profile.avatar,
        theme: profile.theme,
        font_size: profile.font_size,
        contrast: profile.contrast,
        spacing: profile.spacing
      }
    });
  } catch (error) {
    next(error);
  }
};

