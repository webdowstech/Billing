// middlewares/authMiddleware.js

import jwt from 'jsonwebtoken';
import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import Role from '../models/Role.js';
import Permission from '../models/PermissionModel.js'; // ✅ Matches your model

// ✅ Verify token and attach full user object with populated role & permissions
export const protect = asyncHandler(async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Unauthorized: No token provided' });
    }

    const token = authHeader.split(' ')[1];

    try {
        // ✅ Use jwt.verify directly
        const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

        const user = await User.findById(decoded.userId)
            .select('-password')
            .populate({
                path: 'role',
                populate: {
                    path: 'permissions',
                    model: Permission,
                },
            });

        if (!user) {
            return res.status(403).json({ message: 'Unauthorized: User not found' });
        }

        if (!user.role || !user.role.permissions) {
            console.error("🚫 Missing role or permissions on user:", {
                userId: user._id,
                role: user.role,
            });
            return res.status(403).json({ message: 'Unauthorized: Role or permissions missing' });
        }

        const role = user.role;

        // ✅ Attach essential info and flat permission names array to req.user
        req.user = {
            _id: user._id,
            email: user.email,
            name: user.name,
            role: role.name,
            permissions: [...new Set(role.permissions.map(p => p.name))],
        };

        next();
    } catch (err) {
        console.error('⛔ Token error:', err.message);
        return res.status(401).json({ message: 'Invalid or expired token' });
    }
});

// ✅ Admin-only access middleware
export const isAdmin = (req, res, next) => {
    if (req.user?.role !== 'admin') {
        return res.status(403).json({ message: 'Admin access only' });
    }
    next();
};

// ✅ Role-based middleware: usage hasRole('admin', 'manager')
export const hasRole = (...allowedRoles) => {
    return (req, res, next) => {
        if (!allowedRoles.includes(req.user?.role)) {
            return res.status(403).json({ message: 'Access denied: insufficient role' });
        }
        next();
    };
};

// ✅ Permission-based middleware: usage hasPermission('upload_expense')
export const hasPermission = (...permissions) => {
    return (req, res, next) => {
        if (!req.user || !req.user.permissions) {
            return res.status(403).json({ message: 'Access denied' });
        }

        const userPermissions = req.user.permissions.map(p => p.toLowerCase());

        const allowed = permissions.some(p =>
            userPermissions.includes(p.toLowerCase())
        );

        if (!allowed) {
            return res.status(403).json({ message: 'Access denied' });
        }

        next();
    };
};