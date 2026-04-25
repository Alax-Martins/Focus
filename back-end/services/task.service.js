import { getDb } from '../database/database.js';

export const createTask = async (userId, taskData) => {
  const db = getDb();
  
  const {
    objective_id,
    parent_task_id,
    title,
    description,
    priority = 'medium',
    estimated_time,
    due_date,
    order_index = 0
  } = taskData;

  const result = await db.run(
    `INSERT INTO tasks (user_id, objective_id, parent_task_id, title, description, priority, estimated_time, due_date, order_index)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [userId, objective_id || null, parent_task_id || null, title, description || null, priority, estimated_time || null, due_date || null, order_index]
  );

  return getTaskById(result.lastID, userId);
};

export const getTaskById = async (taskId, userId) => {
  const db = getDb();
  const task = await db.get('SELECT * FROM tasks WHERE id = ? AND user_id = ?', [taskId, userId]);
  
  if (!task) {
    throw new Error('Task not found');
  }

  // Get subtasks
  const subtasks = await db.all('SELECT * FROM tasks WHERE parent_task_id = ? AND user_id = ? ORDER BY order_index', [taskId, userId]);
  task.subtasks = subtasks;

  return task;
};

export const getTasks = async (userId, filters = {}) => {
  const db = getDb();
  
  let query = 'SELECT * FROM tasks WHERE user_id = ?';
  const params = [userId];

  if (filters.objective_id) {
    query += ' AND objective_id = ?';
    params.push(filters.objective_id);
  }

  if (filters.status) {
    query += ' AND status = ?';
    params.push(filters.status);
  }

  if (filters.parent_task_id === null) {
    query += ' AND parent_task_id IS NULL';
  } else if (filters.parent_task_id) {
    query += ' AND parent_task_id = ?';
    params.push(filters.parent_task_id);
  }

  query += ' ORDER BY order_index, created_at DESC';

  const tasks = await db.all(query, params);
  
  // Get subtasks for each task
  for (const task of tasks) {
    const subtasks = await db.all('SELECT * FROM tasks WHERE parent_task_id = ? AND user_id = ? ORDER BY order_index', [task.id, userId]);
    task.subtasks = subtasks;
  }

  return tasks;
};

export const updateTask = async (taskId, userId, updates) => {
  const db = getDb();
  
  const allowedFields = ['title', 'description', 'status', 'priority', 'estimated_time', 'actual_time', 'due_date', 'order_index'];
  const fieldsToUpdate = Object.keys(updates).filter(key => allowedFields.includes(key));
  
  if (fieldsToUpdate.length === 0) {
    throw new Error('No valid fields to update');
  }

  // Check if task belongs to user
  const task = await db.get('SELECT id FROM tasks WHERE id = ? AND user_id = ?', [taskId, userId]);
  if (!task) {
    throw new Error('Task not found');
  }

  const setClause = fieldsToUpdate.map(field => `${field} = ?`).join(', ');
  const values = fieldsToUpdate.map(field => updates[field]);
  
  if (updates.status === 'completed') {
    values.push(new Date().toISOString());
    setClause += ', completed_at = ?';
  }
  
  values.push(taskId);

  await db.run(
    `UPDATE tasks SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
    values
  );

  return getTaskById(taskId, userId);
};

export const deleteTask = async (taskId, userId) => {
  const db = getDb();
  
  const task = await db.get('SELECT id FROM tasks WHERE id = ? AND user_id = ?', [taskId, userId]);
  if (!task) {
    throw new Error('Task not found');
  }

  await db.run('DELETE FROM tasks WHERE id = ?', [taskId]);
  return { success: true };
};

