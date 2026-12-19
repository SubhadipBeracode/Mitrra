import express from 'express';
import { updateNotificationSettings, getNotificationSettings } from '../controllers/notificationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/settings', getNotificationSettings);
router.patch('/settings', updateNotificationSettings);

export default router;