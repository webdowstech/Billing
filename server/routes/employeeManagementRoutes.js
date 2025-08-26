// routes/employeeManagementRoutes.js
import express from 'express';
import {
    getAllEmployees,
    registerEmployee,
    updateEmployeeRolePermission,
} from '../controllers/adminController.js';

import { protect, hasRole, hasPermission } from '../middlewares/authMiddleware.js';

const router = express.Router();

// 🔐 Admin-only middleware
const adminOnly = [protect, hasRole('admin')];

// ----------------------
// Employee Management Routes (Admin Panel)
// ----------------------

// List all employees
router.get(
    '/',
    [...adminOnly, hasPermission('view_employee')],
    getAllEmployees
);

// Register new employee
router.post(
    '/register',
    [...adminOnly, hasPermission('create_employee')],
    registerEmployee
);

// Update employee role/permissions
router.put(
    '/:id/role-permissions',
    [...adminOnly, hasPermission('update_employee')],
    updateEmployeeRolePermission
);

export default router;
