// 📁 server/routes/adminReportsRoutes.js
import express from 'express';
import { protect, hasPermission } from '../middlewares/authMiddleware.js';

const router = express.Router();

// ✅ Example static reports endpoint
router.get('/', protect, hasPermission('view_reports'), async (req, res) => {
    try {
        // Example response — replace with real logic later
        res.json({
            message: 'Reports fetched successfully',
            data: [],
        });
    } catch (err) {
        console.error('Error fetching reports:', err);
        res.status(500).json({ message: 'Server error fetching reports' });
    }
});

export default router;
