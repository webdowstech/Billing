// server/routes/employeeRoutes.js
import express from 'express';
import {
    getAllEmployees,
    registerEmployee,
    updateEmployee,
    deleteEmployee
} from '../controllers/employeeController.js';

import { updateEmployeeRolePermission } from '../controllers/adminController.js';
import { protect, hasRole, hasPermission } from '../middlewares/authMiddleware.js';

const router = express.Router();
const adminOnly = [protect, hasRole('admin')];

// GET /employees → list all employees
router.get('/', [...adminOnly, hasPermission('view_employee')], getAllEmployees);

// POST /employees → create new employee
router.post('/', [...adminOnly, hasPermission('create_employee')], registerEmployee);

// PUT /employees/:id → update employee info
router.put('/:id', [...adminOnly, hasPermission('update_employee')], updateEmployee);

// DELETE /employees/:id → remove employee
router.delete('/:id', [...adminOnly, hasPermission('delete_employee')], deleteEmployee);

// PATCH /employees/:id/role → update employee role/permissions
router.patch('/:id/role', [...adminOnly, hasPermission('update_employee')], updateEmployeeRolePermission);

import * as employeeController from '../controllers/employeeController.js';
console.log(employeeController);  // should show { registerEmployee, getAllEmployees, updateEmployee, deleteEmployee }

export default router;
