import { getDb } from '../database/database.js';

export const inviteUser = async (objectiveId, ownerId, email, role = 'member') => {
  const db = getDb();
  
  // Check if objective exists and user is owner
  const objective = await db.get('SELECT * FROM objectives WHERE id = ? AND user_id = ?', [objectiveId, ownerId]);
  if (!objective) {
    throw new Error('Objective not found or you do not have permission');
  }

  // Find user by email
  const user = await db.get('SELECT id FROM users WHERE email = ?', [email]);
  if (!user) {
    throw new Error('User not found');
  }

  // Check if already collaborating
  const existing = await db.get('SELECT id FROM collaborations WHERE objective_id = ? AND user_id = ?', [objectiveId, user.id]);
  if (existing) {
    throw new Error('User is already collaborating on this objective');
  }

  await db.run(
    'INSERT INTO collaborations (objective_id, user_id, role, invited_by) VALUES (?, ?, ?, ?)',
    [objectiveId, user.id, role, ownerId]
  );

  return getCollaboration(objectiveId, user.id);
};

export const getCollaboration = async (objectiveId, userId) => {
  const db = getDb();
  return await db.get('SELECT * FROM collaborations WHERE objective_id = ? AND user_id = ?', [objectiveId, userId]);
};

export const getCollaborators = async (objectiveId, userId) => {
  const db = getDb();
  
  // Check if user has access
  const objective = await db.get('SELECT user_id FROM objectives WHERE id = ?', [objectiveId]);
  if (!objective) {
    throw new Error('Objective not found');
  }

  const hasAccess = objective.user_id === userId || 
    await db.get('SELECT id FROM collaborations WHERE objective_id = ? AND user_id = ?', [objectiveId, userId]);

  if (!hasAccess) {
    throw new Error('Access denied');
  }

  const collaborations = await db.all(
    `SELECT c.*, u.name, u.email, u.avatar 
     FROM collaborations c
     JOIN users u ON c.user_id = u.id
     WHERE c.objective_id = ?`,
    [objectiveId]
  );

  return collaborations;
};

export const removeCollaborator = async (objectiveId, ownerId, collaboratorId) => {
  const db = getDb();
  
  const objective = await db.get('SELECT user_id FROM objectives WHERE id = ?', [objectiveId]);
  if (!objective || objective.user_id !== ownerId) {
    throw new Error('Permission denied');
  }

  await db.run('DELETE FROM collaborations WHERE objective_id = ? AND user_id = ?', [objectiveId, collaboratorId]);
  return { success: true };
};

export const getSharedObjectives = async (userId) => {
  const db = getDb();
  
  const objectives = await db.all(
    `SELECT o.*, c.role, c.joined_at
     FROM objectives o
     JOIN collaborations c ON o.id = c.objective_id
     WHERE c.user_id = ?`,
    [userId]
  );

  return objectives;
};

