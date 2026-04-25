import { getDb } from '../database/database.js';
import fs from 'fs/promises';
import path from 'path';

export const getUserProfile = async (userId) => {
  const db = getDb();
  const user = await db.get('SELECT id, email, name, avatar, theme, font_size, contrast, spacing, created_at FROM users WHERE id = ?', [userId]);
  
  if (!user) {
    throw new Error('User not found');
  }

  const gamification = await db.get('SELECT * FROM gamification WHERE user_id = ?', [userId]);
  
  return {
    ...user,
    gamification: gamification || {
      level: 1,
      experience: 0,
      points: 0,
      streak_days: 0,
      badges: '[]',
      achievements: '[]'
    }
  };
};

export const updateUserProfile = async (userId, updates) => {
  const db = getDb();
  
  const allowedFields = ['name', 'avatar', 'theme', 'font_size', 'contrast', 'spacing'];
  const fieldsToUpdate = Object.keys(updates).filter(key => allowedFields.includes(key));
  
  if (fieldsToUpdate.length === 0) {
    throw new Error('No valid fields to update');
  }

  const setClause = fieldsToUpdate.map(field => `${field} = ?`).join(', ');
  const values = fieldsToUpdate.map(field => updates[field]);
  values.push(userId);

  await db.run(
    `UPDATE users SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
    values
  );

  return getUserProfile(userId);
};

export const uploadAvatar = async (userId, fileData) => {
  const db = getDb();
  
  // Validate file type
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  if (!allowedTypes.includes(fileData.mimetype)) {
    throw new Error('Invalid file type. Only images are allowed.');
  }

  // Validate file size (max 5MB)
  const maxSize = 5 * 1024 * 1024; // 5MB
  if (fileData.size > maxSize) {
    throw new Error('File size too large. Maximum size is 5MB.');
  }

  // Create avatars directory
  const avatarsDir = path.join(process.cwd(), 'uploads', 'avatars');
  await fs.mkdir(avatarsDir, { recursive: true });

  // Get old avatar path to delete later
  const user = await db.get('SELECT avatar FROM users WHERE id = ?', [userId]);
  
  // Generate unique filename
  const extension = path.extname(fileData.originalname);
  const filename = `avatar_${userId}_${Date.now()}${extension}`;
  const filePath = path.join(avatarsDir, filename);

  // Save new avatar
  await fs.writeFile(filePath, fileData.buffer);

  // Update database with relative path
  const relativePath = `/uploads/avatars/${filename}`;
  await db.run(
    'UPDATE users SET avatar = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    [relativePath, userId]
  );

  // Delete old avatar if exists
  if (user && user.avatar) {
    try {
      // Handle both absolute paths and relative paths starting with /
      let oldPath = user.avatar;
      if (oldPath.startsWith('/')) {
        oldPath = path.join(process.cwd(), oldPath);
      } else {
        oldPath = path.join(process.cwd(), 'uploads', 'avatars', oldPath);
      }
      await fs.unlink(oldPath);
    } catch (error) {
      // Ignore errors if old file doesn't exist
      console.log('Old avatar file not found, skipping deletion');
    }
  }

  return getUserProfile(userId);
};

