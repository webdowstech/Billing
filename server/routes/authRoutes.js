import express from 'express';
import {
    registerUser,
    loginUser,
    logoutUser,
    refreshToken,
} from '../controllers/authController.js';

import User from '../models/User.js';

const router = express.Router();

// ✅ Login
router.post('/login', loginUser);

// ✅ Register (temporary - remove in production)
router.post('/register', registerUser);

// ✅ Refresh token (called automatically by frontend)
router.get('/refresh', refreshToken);

// ✅ Logout
router.post('/logout', logoutUser);

// ✅ TEMPORARY: Check populated role/permissions (for debugging only)
router.get('/test-role', async (req, res) => {
    try {
        const user = await User.findOne({ email: 'admin@example.com' }).populate({
            path: 'role',
            populate: {
                path: 'permissions',
                model: 'Permission',
            },
        });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (!user.role) {
            return res.status(404).json({ message: 'Role not populated' });
        }

        res.json({
            userId: user._id,
            name: user.name,
            email: user.email,
            role: user.role.name,
            permissions: user.role.permissions.map((p) => p.name),
        });
    } catch (err) {
        console.error('❌ Error in /test-role:', err.message);
        res.status(500).json({ message: 'Internal server error' });
    }
});

export default router;
