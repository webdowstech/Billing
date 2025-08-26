import FailedNotification from '../models/FailedNotification.js';
import asyncHandler from 'express-async-handler';

// 📜 Get all failed alerts (admin only)
export const getFailedNotifications = asyncHandler(async (req, res) => {
    try {
        const notifications = await FailedNotification.find()
            .populate('userId', 'name email')
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: notifications.length,
            notifications,
        });
    } catch (error) {
        console.error('❌ Error fetching failed notifications:', error);
        res.status(500).json({ message: 'Failed to fetch notifications' });
    }
});

// 🗑️ Delete a failed alert
export const deleteFailedNotification = asyncHandler(async (req, res) => {
    try {
        const { id } = req.params;

        if (!id.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({ message: 'Invalid notification ID' });
        }

        const deleted = await FailedNotification.findByIdAndDelete(id);

        if (!deleted) {
            return res.status(404).json({ message: 'Notification not found' });
        }

        res.status(200).json({ message: 'Notification deleted successfully' });
    } catch (error) {
        console.error('❌ Error deleting failed notification:', error);
        res.status(500).json({ message: 'Failed to delete notification' });
    }
});
