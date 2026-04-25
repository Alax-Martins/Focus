import { getDb } from '../database/database.js';
import { google } from 'googleapis';
import { AppError } from '../utils/errorHandler.js';

export const connectGoogleCalendar = async (req, res, next) => {
  try {
    // This is a simplified version - in production, you'd implement OAuth flow
    const { access_token, refresh_token, calendar_id } = req.body;
    
    const db = getDb();
    await db.run(
      `INSERT OR REPLACE INTO calendar_integrations (user_id, provider, access_token, refresh_token, calendar_id, is_active)
       VALUES (?, 'google', ?, ?, ?, 1)`,
      [req.user.userId, access_token, refresh_token, calendar_id]
    );
    
    res.json({ success: true, message: 'Google Calendar connected' });
  } catch (error) {
    next(error);
  }
};

export const connectOutlook = async (req, res, next) => {
  try {
    const { access_token, refresh_token, calendar_id } = req.body;
    
    const db = getDb();
    await db.run(
      `INSERT OR REPLACE INTO calendar_integrations (user_id, provider, access_token, refresh_token, calendar_id, is_active)
       VALUES (?, 'outlook', ?, ?, ?, 1)`,
      [req.user.userId, access_token, refresh_token, calendar_id]
    );
    
    res.json({ success: true, message: 'Outlook connected' });
  } catch (error) {
    next(error);
  }
};

export const syncSchedule = async (req, res, next) => {
  try {
    const { schedule_id } = req.body;
    const db = getDb();
    
    const schedule = await db.get('SELECT * FROM schedules WHERE id = ? AND user_id = ?', [schedule_id, req.user.userId]);
    if (!schedule) {
      throw new AppError('Schedule not found', 404);
    }

    const integrations = await db.all(
      'SELECT * FROM calendar_integrations WHERE user_id = ? AND is_active = 1',
      [req.user.userId]
    );

    // In production, you would sync with actual calendar APIs
    res.json({ success: true, message: 'Schedule synced to calendars', integrations: integrations.length });
  } catch (error) {
    next(error);
  }
};

export const getIntegrations = async (req, res, next) => {
  try {
    const db = getDb();
    const integrations = await db.all(
      'SELECT provider, is_active, created_at FROM calendar_integrations WHERE user_id = ?',
      [req.user.userId]
    );
    res.json(integrations);
  } catch (error) {
    next(error);
  }
};

