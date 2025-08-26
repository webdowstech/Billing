import express from 'express';
import { topUpFunds } from '../controllers/fundController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { hasPermission } from '../middlewares/permissionMiddleware.js';

const router = express.Router();

// ✅ Use correct permission name as stored in DB
router.put('/topup/:userId', protect, hasPermission('topup_funds'), topUpFunds);

export default router;
