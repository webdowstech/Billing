import express from 'express';
import {
    uploadExpense,
    getExpenseReport,
    getMyExpenses,
    getAllExpensesWithFilters,
    exportExpensesCSV,
    exportExpensesPDF,
} from '../controllers/expenseController.js';

import { protect } from '../middlewares/authMiddleware.js';
import { upload } from '../utils/multer.js';
import {
    hasPermission,
    hasAnyPermission,
} from '../middlewares/permissionMiddleware.js';

const router = express.Router();

/**
 * ✅ Employee: Upload a new expense with bill image
 * Required permission: upload_expense
 */
router.post(
    '/',
    protect,
    hasPermission('upload_expense'),
    upload.single('billImage'),
    uploadExpense
);

/**
 * ✅ Employee: View their own submitted expenses
 * Required permission: view_own_expenses
 */
router.get(
    '/my',
    protect,
    hasPermission('view_own_expenses'),
    getMyExpenses
);

/**
 * ✅ Report generation
 * Roles: Admin/CA/Employee
 * Required permissions: Any of ['view_reports', 'view_own_expenses', 'view_all_expenses']
 */
router.get(
    '/reports',
    protect,
    hasAnyPermission([
        'view_reports',
        'view_own_expenses',
        'view_all_expenses',
    ]),
    getExpenseReport
);

/**
 * ✅ Admin/CA: View all filtered expenses (by user/date/status)
 * Required permission: view_all_expenses
 */
router.get(
    '/admin',
    protect,
    hasPermission('view_all_expenses'),
    getAllExpensesWithFilters
);

/**
 * ✅ Admin/CA: Export expenses as CSV
 * Required permission: export_expenses
 */
router.get(
    '/admin/export/csv',
    protect,
    hasPermission('export_expenses'),
    exportExpensesCSV
);

/**
 * ✅ Admin/CA: Export expenses as PDF
 * Required permission: export_expenses
 */
router.get(
    '/admin/export/pdf',
    protect,
    hasPermission('export_expenses'),
    exportExpensesPDF
);

export default router;
