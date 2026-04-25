import express from 'express';
import * as calendarController from '../controllers/calendar.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(authenticateToken);

router.post('/google/connect', calendarController.connectGoogleCalendar);
router.post('/outlook/connect', calendarController.connectOutlook);
router.post('/sync', calendarController.syncSchedule);
router.get('/integrations', calendarController.getIntegrations);

export default router;

