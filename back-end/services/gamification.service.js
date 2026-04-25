import { getDb } from '../database/database.js';

const EXPERIENCE_PER_TASK = 10;
const EXPERIENCE_PER_OBJECTIVE = 50;
const EXPERIENCE_PER_FLASHCARD = 5;
const EXPERIENCE_PER_DAY_STREAK = 20;

export const addExperience = async (userId, amount, reason) => {
  const db = getDb();
  
  const gamification = await db.get('SELECT * FROM gamification WHERE user_id = ?', [userId]);
  if (!gamification) {
    await db.run('INSERT INTO gamification (user_id, experience) VALUES (?, ?)', [userId, amount]);
    return await db.get('SELECT * FROM gamification WHERE user_id = ?', [userId]);
  }

  const newExperience = gamification.experience + amount;
  const newLevel = Math.floor(newExperience / 100) + 1;
  const newPoints = gamification.points + amount;

  await db.run(
    'UPDATE gamification SET experience = ?, level = ?, points = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?',
    [newExperience, newLevel, newPoints, userId]
  );

  // Check for level up
  const leveledUp = newLevel > gamification.level;
  
  return {
    ...gamification,
    experience: newExperience,
    level: newLevel,
    points: newPoints,
    leveledUp
  };
};

export const updateStreak = async (userId) => {
  const db = getDb();
  
  const gamification = await db.get('SELECT * FROM gamification WHERE user_id = ?', [userId]);
  if (!gamification) {
    return null;
  }

  const today = new Date().toISOString().split('T')[0];
  const lastActivity = gamification.last_activity_date ? new Date(gamification.last_activity_date).toISOString().split('T')[0] : null;
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  let newStreak = gamification.streak_days;
  
  if (lastActivity === today) {
    // Already updated today
    return gamification;
  } else if (lastActivity === yesterday) {
    // Consecutive day
    newStreak += 1;
  } else if (lastActivity && lastActivity < yesterday) {
    // Streak broken
    newStreak = 1;
  } else {
    // First activity
    newStreak = 1;
  }

  await db.run(
    'UPDATE gamification SET streak_days = ?, last_activity_date = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?',
    [newStreak, today, userId]
  );

  // Add experience for streak
  if (newStreak > gamification.streak_days) {
    await addExperience(userId, EXPERIENCE_PER_DAY_STREAK, 'daily_streak');
  }

  return await db.get('SELECT * FROM gamification WHERE user_id = ?', [userId]);
};

export const addBadge = async (userId, badgeName) => {
  const db = getDb();
  
  const gamification = await db.get('SELECT * FROM gamification WHERE user_id = ?', [userId]);
  if (!gamification) {
    return null;
  }

  const badges = JSON.parse(gamification.badges || '[]');
  if (!badges.includes(badgeName)) {
    badges.push(badgeName);
    await db.run(
      'UPDATE gamification SET badges = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?',
      [JSON.stringify(badges), userId]
    );
  }

  return await db.get('SELECT * FROM gamification WHERE user_id = ?', [userId]);
};

export const getGamification = async (userId) => {
  const db = getDb();
  const gamification = await db.get('SELECT * FROM gamification WHERE user_id = ?', [userId]);
  
  if (!gamification) {
    // Initialize if doesn't exist
    await db.run('INSERT INTO gamification (user_id) VALUES (?)', [userId]);
    return await db.get('SELECT * FROM gamification WHERE user_id = ?', [userId]);
  }

  return {
    ...gamification,
    badges: JSON.parse(gamification.badges || '[]'),
    achievements: JSON.parse(gamification.achievements || '[]')
  };
};

