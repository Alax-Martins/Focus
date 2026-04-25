import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import dotenv from 'dotenv';

// Import routes
import authRoutes from './back-end/routes/auth.routes.js';
import userRoutes from './back-end/routes/user.routes.js';
import taskRoutes from './back-end/routes/task.routes.js';
import objectiveRoutes from './back-end/routes/objective.routes.js';
import documentRoutes from './back-end/routes/document.routes.js';
import scheduleRoutes from './back-end/routes/schedule.routes.js';
import flashcardRoutes from './back-end/routes/flashcard.routes.js';
import gamificationRoutes from './back-end/routes/gamification.routes.js';
import collaborationRoutes from './back-end/routes/collaboration.routes.js';
import calendarRoutes from './back-end/routes/calendar.routes.js';
import notificationRoutes from './back-end/routes/notification.routes.js';
import analyticsRoutes from './back-end/routes/analytics.routes.js';

// Database initialization
import { initDatabase } from './back-end/database/database.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files (front-end build)
app.use(express.static(path.join(__dirname, 'front-end', 'dist')));

// Static files for uploads (avatars, documents, etc.)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/objectives', objectiveRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/schedules', scheduleRoutes);
app.use('/api/flashcards', flashcardRoutes);
app.use('/api/gamification', gamificationRoutes);
app.use('/api/collaboration', collaborationRoutes);
app.use('/api/calendar', calendarRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/analytics', analyticsRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Focus API is running' });
});

// Serve front-end for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'front-end', 'dist', 'index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Internal server error',
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    }
  });
});

// Initialize database and start server
initDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Focus app running on http://localhost:${PORT}`);
      console.log(`📱 Accessible on desktop and mobile`);
    });
  })
  .catch((error) => {
    console.error('Failed to initialize database:', error);
    process.exit(1);
  });

