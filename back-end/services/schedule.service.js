import { getDb } from '../database/database.js';

export const createSchedule = async (userId, scheduleData) => {
  const db = getDb();
  
  const {
    task_id,
    objective_id,
    title,
    description,
    start_time,
    end_time,
    day_of_week,
    is_recurring = false,
    recurrence_pattern
  } = scheduleData;

  const result = await db.run(
    `INSERT INTO schedules (user_id, task_id, objective_id, title, description, start_time, end_time, day_of_week, is_recurring, recurrence_pattern)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [userId, task_id || null, objective_id || null, title, description || null, start_time, end_time, day_of_week || null, is_recurring ? 1 : 0, recurrence_pattern || null]
  );

  return getScheduleById(result.lastID, userId);
};

export const getScheduleById = async (scheduleId, userId) => {
  const db = getDb();
  const schedule = await db.get('SELECT * FROM schedules WHERE id = ? AND user_id = ?', [scheduleId, userId]);
  
  if (!schedule) {
    throw new Error('Schedule not found');
  }

  schedule.is_recurring = Boolean(schedule.is_recurring);
  return schedule;
};

export const getSchedules = async (userId, filters = {}) => {
  const db = getDb();
  
  let query = 'SELECT * FROM schedules WHERE user_id = ?';
  const params = [userId];

  if (filters.start_date && filters.end_date) {
    query += ' AND start_time >= ? AND end_time <= ?';
    params.push(filters.start_date, filters.end_date);
  }

  if (filters.day_of_week !== undefined) {
    query += ' AND (day_of_week = ? OR day_of_week IS NULL)';
    params.push(filters.day_of_week);
  }

  query += ' ORDER BY start_time ASC';

  const schedules = await db.all(query, params);
  return schedules.map(s => ({ ...s, is_recurring: Boolean(s.is_recurring) }));
};

export const updateSchedule = async (scheduleId, userId, updates) => {
  const db = getDb();
  
  const allowedFields = ['title', 'description', 'start_time', 'end_time', 'day_of_week', 'is_recurring', 'recurrence_pattern'];
  const fieldsToUpdate = Object.keys(updates).filter(key => allowedFields.includes(key));
  
  if (fieldsToUpdate.length === 0) {
    throw new Error('No valid fields to update');
  }

  const schedule = await db.get('SELECT id FROM schedules WHERE id = ? AND user_id = ?', [scheduleId, userId]);
  if (!schedule) {
    throw new Error('Schedule not found');
  }

  const setClause = fieldsToUpdate.map(field => `${field} = ?`).join(', ');
  const values = fieldsToUpdate.map(field => {
    if (field === 'is_recurring') {
      return updates[field] ? 1 : 0;
    }
    return updates[field];
  });
  values.push(scheduleId);

  await db.run(
    `UPDATE schedules SET ${setClause} WHERE id = ?`,
    values
  );

  return getScheduleById(scheduleId, userId);
};

export const deleteSchedule = async (scheduleId, userId) => {
  const db = getDb();
  
  const schedule = await db.get('SELECT id FROM schedules WHERE id = ? AND user_id = ?', [scheduleId, userId]);
  if (!schedule) {
    throw new Error('Schedule not found');
  }

  await db.run('DELETE FROM schedules WHERE id = ?', [scheduleId]);
  return { success: true };
};

export const generateAutoSchedule = async (userId, objectiveId, tasks, preferences = {}) => {
  const db = getDb();
  
  const {
    study_hours_per_day = 4,
    start_hour = 8,
    end_hour = 22,
    days_per_week = 5,
    break_duration = 15
  } = preferences;

  const schedules = [];
  const days = [1, 2, 3, 4, 5, 6, 0]; // Monday to Sunday
  const studyDays = days.slice(0, days_per_week);
  
  let currentDayIndex = 0;
  let currentHour = start_hour;
  let taskIndex = 0;

  while (taskIndex < tasks.length) {
    const dayOfWeek = studyDays[currentDayIndex % studyDays.length];
    const task = tasks[taskIndex];
    
    const startTime = new Date();
    startTime.setHours(currentHour, 0, 0, 0);
    startTime.setDate(startTime.getDate() + (currentDayIndex - startTime.getDay() + 7) % 7);

    const estimatedHours = (task.estimated_time || 60) / 60;
    const endTime = new Date(startTime);
    endTime.setHours(startTime.getHours() + estimatedHours);

    if (endTime.getHours() > end_hour) {
      currentDayIndex++;
      currentHour = start_hour;
      continue;
    }

    const schedule = await createSchedule(userId, {
      task_id: task.id,
      objective_id: objectiveId,
      title: task.title,
      description: task.description,
      start_time: startTime.toISOString(),
      end_time: endTime.toISOString(),
      day_of_week: dayOfWeek,
      is_recurring: false
    });

    schedules.push(schedule);

    currentHour = endTime.getHours() + (break_duration / 60);
    if (currentHour >= end_hour) {
      currentDayIndex++;
      currentHour = start_hour;
    }

    taskIndex++;
  }

  return schedules;
};

export const generateIntelligentSchedule = async (userId, objectiveId, subjectsWithTasks, preferences = {}) => {
  const db = getDb();
  
  const {
    study_hours_per_day = 4,
    start_hour = 8,
    end_hour = 22,
    days_per_week = 5,
    break_duration = 15,
    start_date,
    end_date
  } = preferences;

  const schedules = [];
  const days = [1, 2, 3, 4, 5, 6, 0]; // Monday to Sunday
  const studyDays = days.slice(0, days_per_week);
  
  // Calculate total tasks and distribute subjects evenly
  const allTasks = [];
  subjectsWithTasks.forEach(([subjectName, tasks]) => {
    tasks.forEach(task => {
      allTasks.push({ ...task, subject: subjectName });
    });
  });

  if (allTasks.length === 0) {
    return schedules;
  }

  // Calculate start date
  let currentDate;
  try {
    if (start_date) {
      currentDate = new Date(start_date);
      if (isNaN(currentDate.getTime())) {
        throw new Error('Invalid start_date');
      }
    } else {
      currentDate = new Date();
    }
    currentDate.setHours(start_hour, 0, 0, 0);
    
    // If start date is in the past, start from today
    const now = new Date();
    if (currentDate < now) {
      currentDate = new Date();
      currentDate.setHours(start_hour, 0, 0, 0);
    }
  } catch (dateError) {
    console.error('Error processing start date:', dateError);
    currentDate = new Date();
    currentDate.setHours(start_hour, 0, 0, 0);
  }

  // Calculate end date if provided
  let finalDate = null;
  if (end_date) {
    try {
      finalDate = new Date(end_date);
      if (isNaN(finalDate.getTime())) {
        console.warn('Invalid end_date, ignoring:', end_date);
        finalDate = null;
      }
    } catch (dateError) {
      console.error('Error processing end date:', dateError);
      finalDate = null;
    }
  }
  
  // Distribute subjects evenly - alternate between subjects
  const subjectQueues = new Map();
  subjectsWithTasks.forEach(([subjectName, tasks]) => {
    subjectQueues.set(subjectName, [...tasks]);
  });

  let currentDayIndex = 0;
  let currentHour = start_hour;
  let totalScheduled = 0;
  const maxIterations = 1000; // Safety limit
  let iterations = 0;

  // Round-robin distribution: alternate between subjects
  while (totalScheduled < allTasks.length && iterations < maxIterations) {
    iterations++;
    
    // Check if we've reached the end date
    if (finalDate && currentDate > finalDate) {
      break;
    }

    // Get day of week
    const dayOfWeek = currentDate.getDay();
    
    // Check if this day is a study day
    if (!studyDays.includes(dayOfWeek)) {
      currentDate.setDate(currentDate.getDate() + 1);
      currentHour = start_hour;
      continue;
    }

    // Find next available subject with tasks
    let scheduled = false;
    let allQueuesEmpty = true;
    
    // Check if any queue has tasks
    for (const [subjectName, taskQueue] of subjectQueues.entries()) {
      if (taskQueue.length > 0) {
        allQueuesEmpty = false;
        break;
      }
    }
    
    // If all queues are empty, break
    if (allQueuesEmpty) {
      break;
    }
    
    for (const [subjectName, taskQueue] of subjectQueues.entries()) {
      if (taskQueue.length === 0) continue;

      const task = taskQueue.shift();
      const estimatedHours = Math.max(1, (task.estimated_time || 60) / 60);
      
      // Check if task fits in current day
      if (currentHour + estimatedHours > end_hour) {
        // Put task back and move to next day
        taskQueue.unshift(task);
        scheduled = false;
        break;
      }

      const startTime = new Date(currentDate);
      startTime.setHours(currentHour, 0, 0, 0);
      
      const endTime = new Date(startTime);
      endTime.setHours(startTime.getHours() + estimatedHours);

      try {
        // Validate task has required properties
        if (!task || !task.id) {
          console.error('Task missing id:', task);
          scheduled = false;
          break;
        }

        const schedule = await createSchedule(userId, {
          task_id: task.id,
          objective_id: objectiveId,
          title: `${subjectName}: ${task.title || 'Tarefa sem título'}`,
          description: task.description || task.title || '',
          start_time: startTime.toISOString(),
          end_time: endTime.toISOString(),
          day_of_week: dayOfWeek,
          is_recurring: false
        });

        if (schedule) {
          schedules.push(schedule);
          totalScheduled++;
          scheduled = true;

          // Move to next time slot
          currentHour = endTime.getHours() + (break_duration / 60);
          
          // If day is full, move to next day
          if (currentHour >= end_hour) {
            currentDate.setDate(currentDate.getDate() + 1);
            currentHour = start_hour;
          }
          
          break; // Move to next subject in next iteration
        } else {
          console.error('createSchedule returned null/undefined');
          taskQueue.unshift(task);
          scheduled = false;
          break;
        }
      } catch (scheduleError) {
        console.error('Error creating schedule:', scheduleError);
        console.error('Task data:', { id: task?.id, title: task?.title, subjectName });
        // Put task back and continue with next task
        taskQueue.unshift(task);
        scheduled = false;
        break;
      }
    }

    // If no task was scheduled (all queues empty or day full), move to next day
    if (!scheduled) {
      currentDate.setDate(currentDate.getDate() + 1);
      currentHour = start_hour;
    }
  }

  return schedules;
};

