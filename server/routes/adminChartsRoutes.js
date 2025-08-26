// routes/adminChartsRoutes.js
import express from 'express';
import {
    getMonthlyExpenses,
    getUserRolesDistribution,
    getTopExpenseCategories,
} from '../controllers/adminChartsController.js';
import { protect, hasRole } from '../middlewares/authMiddleware.js';

const router = express.Router();

// All routes are admin-only
router.use(protect, hasRole('admin'));

router.get('/monthly-expenses', getMonthlyExpenses);
router.get('/user-roles', getUserRolesDistribution);
router.get('/top-categories', getTopExpenseCategories);

export default router;
