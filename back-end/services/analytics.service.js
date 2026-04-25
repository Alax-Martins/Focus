import { getDb } from '../database/database.js';

export const getDashboardData = async (userId) => {
  const db = getDb();
  
  // Objectives stats
  const objectives = await db.all('SELECT * FROM objectives WHERE user_id = ?', [userId]);
  const activeObjectives = objectives.filter(o => o.status === 'active').length;
  const completedObjectives = objectives.filter(o => o.status === 'completed').length;

  // Tasks stats
  const tasks = await db.all('SELECT * FROM tasks WHERE user_id = ?', [userId]);
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'completed').length;
  const pendingTasks = tasks.filter(t => t.status === 'pending').length;
  const inProgressTasks = tasks.filter(t => t.status === 'in_progress').length;

  // Progress over time (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  const progressLogs = await db.all(
    `SELECT DATE(created_at) as date, COUNT(*) as count, SUM(CASE WHEN action = 'task_completed' THEN 1 ELSE 0 END) as completed
     FROM progress_logs
     WHERE user_id = ? AND created_at >= ?
     GROUP BY DATE(created_at)
     ORDER BY date ASC`,
    [userId, thirtyDaysAgo.toISOString()]
  );

  // Time spent
  const totalTimeSpent = tasks.reduce((sum, task) => sum + (task.actual_time || 0), 0);
  const estimatedTime = tasks.reduce((sum, task) => sum + (task.estimated_time || 0), 0);

  // Gamification
  const gamification = await db.get('SELECT * FROM gamification WHERE user_id = ?', [userId]);

  // Recent activity
  const recentTasks = await db.all(
    `SELECT * FROM tasks WHERE user_id = ? ORDER BY updated_at DESC LIMIT 10`,
    [userId]
  );

  // Extract subjects from tasks and calculate progress
  const subjectsMap = new Map();
  tasks.forEach(task => {
    // Extract subject from title (format: "Subject: Task Title")
    const match = task.title.match(/^([^:]+):/);
    if (match) {
      const subjectName = match[1].trim();
      if (!subjectsMap.has(subjectName)) {
        subjectsMap.set(subjectName, { total: 0, completed: 0, topics: [] });
      }
      const subject = subjectsMap.get(subjectName);
      subject.total++;
      if (task.status === 'completed') {
        subject.completed++;
      }
      // Extract topic from task title
      const topicTitle = task.title.replace(/^[^:]+:\s*/, '').trim();
      if (topicTitle && !subject.topics.includes(topicTitle)) {
        subject.topics.push(topicTitle);
      }
    }
  });

  const subjects = Array.from(subjectsMap.entries()).map(([name, data]) => ({
    name,
    total: data.total,
    completed: data.completed,
    percentage: data.total > 0 ? Math.round((data.completed / data.total) * 100) : 0,
    topics: data.topics
  }));

  return {
    objectives: {
      total: objectives.length,
      active: activeObjectives,
      completed: completedObjectives
    },
    tasks: {
      total: totalTasks,
      completed: completedTasks,
      pending: pendingTasks,
      in_progress: inProgressTasks,
      completion_rate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
    },
    time: {
      spent: totalTimeSpent,
      estimated: estimatedTime,
      efficiency: estimatedTime > 0 ? Math.round((totalTimeSpent / estimatedTime) * 100) : 0
    },
    progress_over_time: progressLogs,
    gamification: gamification ? {
      level: gamification.level,
      experience: gamification.experience,
      points: gamification.points,
      streak_days: gamification.streak_days,
      badges: JSON.parse(gamification.badges || '[]'),
      achievements: JSON.parse(gamification.achievements || '[]')
    } : null,
    recent_activity: recentTasks,
    subjects: subjects
  };
};

export const getProgressReport = async (userId, startDate, endDate) => {
  const db = getDb();
  
  const objectives = await db.all(
    `SELECT * FROM objectives 
     WHERE user_id = ? AND created_at >= ? AND created_at <= ?`,
    [userId, startDate, endDate]
  );

  const tasks = await db.all(
    `SELECT * FROM tasks 
     WHERE user_id = ? AND created_at >= ? AND created_at <= ?`,
    [userId, startDate, endDate]
  );

  const completedTasks = tasks.filter(t => t.status === 'completed');
  const totalTime = completedTasks.reduce((sum, t) => sum + (t.actual_time || 0), 0);

  return {
    period: { start: startDate, end: endDate },
    objectives_created: objectives.length,
    tasks_created: tasks.length,
    tasks_completed: completedTasks.length,
    completion_rate: tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0,
    total_time_spent: totalTime,
    average_time_per_task: completedTasks.length > 0 ? Math.round(totalTime / completedTasks.length) : 0
  };
};

