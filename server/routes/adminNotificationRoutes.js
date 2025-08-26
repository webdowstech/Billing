// server/routes/adminNotificationRoutes.js
import express from 'express';
import {
    getFailedNotifications,
    deleteFailedNotification
} from '../controllers/adminNotificationController.js';
import { protect, hasRole } from '../middlewares/authMiddleware.js';

const router = express.Router();

// ✅ All routes in this file require admin access
router.use(protect, hasRole('admin'));

// 📜 Get all failed notifications
router.get('/', getFailedNotifications);

// 🗑 Delete specific failed notification
router.delete('/:id', deleteFailedNotification);

// ⚠ Handle unmatched routes
router.use((req, res) => {
    res.status(404).json({ message: 'Notification route not found' });
});

export default router;
