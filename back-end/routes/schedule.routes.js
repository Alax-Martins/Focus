import express from 'express';
import * as scheduleController from '../controllers/schedule.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(authenticateToken);

router.post('/', scheduleController.createSchedule);
router.post('/generate', scheduleController.generateAutoSchedule);
router.post('/generate-from-document', scheduleController.generateScheduleFromDocument);
router.get('/', scheduleController.getSchedules);
router.get('/:id', scheduleController.getSchedule);
router.put('/:id', scheduleController.updateSchedule);
router.delete('/:id', scheduleController.deleteSchedule);

export default router;

