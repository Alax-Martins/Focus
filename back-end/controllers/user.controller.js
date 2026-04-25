import * as userService from '../services/user.service.js';
import { AppError } from '../utils/errorHandler.js';
import multer from 'multer';

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  }
});

export const getProfile = async (req, res, next) => {
  try {
    const profile = await userService.getUserProfile(req.user.userId);
    res.json(profile);
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const profile = await userService.updateUserProfile(req.user.userId, req.body);
    res.json(profile);
  } catch (error) {
    next(error);
  }
};

export const uploadAvatar = [
  upload.single('avatar'),
  async (req, res, next) => {
    try {
      if (!req.file) {
        throw new AppError('Avatar file is required', 400);
      }

      const profile = await userService.uploadAvatar(req.user.userId, req.file);
      res.json(profile);
    } catch (error) {
      next(error);
    }
  }
];

