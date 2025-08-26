// server/routes/adminRoutes.js
import express from 'express';
import {
    topUpFunds,
    updateThresholdSettings,
    getAdminSummaryStats,
    getLowFundUsers
} from '../controllers/adminController.js';

import {
    getMonthlyExpenses,
    getUserRolesDistribution,
    getTopExpenseCategories
} from '../controllers/adminChartsController.js';

import { getReports } from '../controllers/adminReportsController.js';
import { protect, hasRole, hasPermission } from '../middlewares/authMiddleware.js';

// Employee routes will be mounted separately
import employeeRoutes from './employeeRoutes.js';

const router = express.Router();

// 🔐 Admin-only middleware array
const adminOnly = [protect, hasRole('admin')];

// ----------------------
// Fund management
// ----------------------
router.post('/fund-topup/:userId', adminOnly, topUpFunds);
router.put('/threshold-settings/:userId', adminOnly, updateThresholdSettings);

// ----------------------
// Dashboard summaries
// ----------------------
router.get('/summary-stats', adminOnly, getAdminSummaryStats);
router.get('/low-fund-users', adminOnly, getLowFundUsers);

// ----------------------
// Charts
// ----------------------
router.get('/charts/monthly-expenses', adminOnly, getMonthlyExpenses);
router.get('/charts/user-roles', adminOnly, getUserRolesDistribution);
router.get('/charts/top-categories', adminOnly, getTopExpenseCategories);

// ----------------------
// Reports
// ----------------------
router.get(
    '/reports',
    [...adminOnly, hasPermission('view_reports', 'generate_reports')],
    getReports
);

// ----------------------
// Employee Management (delegated)
// ----------------------
router.use('/employees', employeeRoutes);

export default router;
