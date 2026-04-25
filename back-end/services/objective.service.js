import { getDb } from '../database/database.js';

export const createObjective = async (userId, objectiveData) => {
  const db = getDb();
  
  const {
    title,
    description,
    type,
    target_date
  } = objectiveData;

  const result = await db.run(
    `INSERT INTO objectives (user_id, title, description, type, target_date)
     VALUES (?, ?, ?, ?, ?)`,
    [userId, title, description || null, type, target_date || null]
  );

  return getObjectiveById(result.lastID, userId);
};

export const getObjectiveById = async (objectiveId, userId) => {
  const db = getDb();
  const objective = await db.get('SELECT * FROM objectives WHERE id = ? AND user_id = ?', [objectiveId, userId]);
  
  if (!objective) {
    throw new Error('Objective not found');
  }

  // Get tasks count
  const tasks = await db.all('SELECT id, status FROM tasks WHERE objective_id = ?', [objectiveId]);
  const completedTasks = tasks.filter(t => t.status === 'completed').length;
  objective.progress = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;
  objective.total_tasks = tasks.length;
  objective.completed_tasks = completedTasks;

  return objective;
};

export const getObjectives = async (userId, filters = {}) => {
  const db = getDb();
  
  let query = 'SELECT * FROM objectives WHERE user_id = ?';
  const params = [userId];

  if (filters.status) {
    query += ' AND status = ?';
    params.push(filters.status);
  }

  if (filters.type) {
    query += ' AND type = ?';
    params.push(filters.type);
  }

  query += ' ORDER BY created_at DESC';

  const objectives = await db.all(query, params);
  
  // Calculate progress for each objective
  for (const objective of objectives) {
    const tasks = await db.all('SELECT id, status FROM tasks WHERE objective_id = ?', [objective.id]);
    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    objective.progress = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;
    objective.total_tasks = tasks.length;
    objective.completed_tasks = completedTasks;
  }

  return objectives;
};

export const updateObjective = async (objectiveId, userId, updates) => {
  const db = getDb();
  
  const allowedFields = ['title', 'description', 'status', 'target_date'];
  const fieldsToUpdate = Object.keys(updates).filter(key => allowedFields.includes(key));
  
  if (fieldsToUpdate.length === 0) {
    throw new Error('No valid fields to update');
  }

  const objective = await db.get('SELECT id FROM objectives WHERE id = ? AND user_id = ?', [objectiveId, userId]);
  if (!objective) {
    throw new Error('Objective not found');
  }

  const setClause = fieldsToUpdate.map(field => `${field} = ?`).join(', ');
  const values = fieldsToUpdate.map(field => updates[field]);
  values.push(objectiveId);

  await db.run(
    `UPDATE objectives SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
    values
  );

  return getObjectiveById(objectiveId, userId);
};

export const deleteObjective = async (objectiveId, userId) => {
  const db = getDb();
  
  const objective = await db.get('SELECT id FROM objectives WHERE id = ? AND user_id = ?', [objectiveId, userId]);
  if (!objective) {
    throw new Error('Objective not found');
  }

  await db.run('DELETE FROM objectives WHERE id = ?', [objectiveId]);
  return { success: true };
};

