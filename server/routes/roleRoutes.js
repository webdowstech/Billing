import express from 'express';
import { getAllRoles } from '../controllers/roleController.js';
import { protect, hasRole } from '../middlewares/authMiddleware.js';

const router = express.Router();

// 🔐 Only admin can fetch roles
router.get('/', [protect, hasRole('admin')], getAllRoles);

export default router;
