import asyncHandler from 'express-async-handler';
import Role from '../models/Role.js';
import Permission from '../models/PermissionModel.js';

// Get all roles with permissions
export const getAllRoles = asyncHandler(async (req, res) => {
    const roles = await Role.find().populate('permissions');
    res.json(roles);
});
