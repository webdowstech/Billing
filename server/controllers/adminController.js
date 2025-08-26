import User from '../models/User.js';
import Expense from '../models/Expense.js';
import Employee from '../models/EmployeeModel.js';
import Role from '../models/Role.js';

/**
 * 🔼 Fund Top-up (Admin Only)
 */
export const topUpFunds = async (req, res) => {
    try {
        const { userId } = req.params;
        const { amount } = req.body;

        if (!amount || amount <= 0) {
            return res.status(400).json({ message: 'Top-up amount must be positive.' });
        }

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: 'User not found.' });

        user.fundBalance += Number(amount);
        user.availableFund += Number(amount);
        await user.save();

        res.status(200).json({
            message: 'Funds topped up successfully',
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                updatedFunds: user.fundBalance,
            },
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

/**
 * ⚠️ Threshold Settings Handler (Admin Only)
 */
export const updateThresholdSettings = async (req, res) => {
    try {
        const { userId } = req.params;
        const { threshold } = req.body;

        if (!threshold || typeof threshold !== 'object') {
            return res.status(400).json({ message: 'Threshold settings required' });
        }

        const { mode, value, isEnabled } = threshold;

        if (!['percentage', 'fixed'].includes(mode)) {
            return res.status(400).json({ message: 'Invalid mode. Use "percentage" or "fixed".' });
        }

        if (typeof value !== 'number' || value <= 0) {
            return res.status(400).json({ message: 'Threshold value must be a positive number.' });
        }

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: 'User not found.' });

        user.thresholdSettings = {
            mode,
            value,
            isEnabled: isEnabled ?? true,
            lastAlertSentAt: user.thresholdSettings?.lastAlertSentAt || null,
        };

        await user.save();

        res.status(200).json({
            message: 'Threshold settings updated successfully',
            thresholdSettings: user.thresholdSettings,
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

/**
 * ✅ Admin Summary Stats (Dashboard)
 */
export const getAdminSummaryStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalFunds = await User.aggregate([
            { $group: { _id: null, total: { $sum: '$availableFund' } } },
        ]);

        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);

        const todayExpenses = await Expense.aggregate([
            { $match: { createdAt: { $gte: todayStart } } },
            { $group: { _id: null, total: { $sum: '$amount' } } },
        ]);

        res.status(200).json({
            totalUsers,
            totalFunds: totalFunds[0]?.total || 0,
            todayExpenses: todayExpenses[0]?.total || 0,
        });
    } catch (err) {
        res.status(500).json({ message: 'Error fetching summary stats', error: err.message });
    }
};

/**
 * ✅ Low Fund Users (Dashboard Alert)
 */
export const getLowFundUsers = async (req, res) => {
    try {
        const users = await User.find({
            'thresholdSettings.isEnabled': true,
        });

        const lowFundUsers = users.filter(user => {
            const { fundBalance, availableFund, thresholdSettings } = user;
            const { mode, value } = thresholdSettings;

            if (mode === 'percentage') {
                return fundBalance > 0 && (availableFund / fundBalance) * 100 <= value;

            } else if (mode === 'fixed') {
                return availableFund <= value;
            }
            return false;
        });

        const response = lowFundUsers.map(u => ({
            name: u.name,
            email: u.email,
            fundBalance: u.fundBalance,
            availableFund: u.availableFund,
            thresholdMode: u.thresholdSettings.mode,
            thresholdValue: u.thresholdSettings.value,
        }));

        res.status(200).json(response);
    } catch (err) {
        res.status(500).json({ message: 'Error fetching low fund users', error: err.message });
    }
};

/**
 * 👥 Fetch All Employees
 */
export const getAllEmployees = async (req, res) => {
    try {
        const employees = await Employee.find()
            .populate({
                path: 'user',
                select: 'name email role',
                populate: {
                    path: 'role',
                    select: 'name permissions',
                    populate: {
                        path: 'permissions',
                        select: 'name action',
                    },
                },
            });

        // 🔍 Filter out employees without a valid user
        const validEmployees = employees.filter(emp => emp.user !== null);

        res.status(200).json({
            message: 'Employees fetched successfully',
            employees: validEmployees,
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

/**
 * 🆕 Register Employee (link to User)
 */
// ✅ Register Employee (with role + permissions populated)
export const registerEmployee = async (req, res) => {
    try {
        const { userId, department, designation } = req.body;

        if (!userId || !department || !designation) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const existingEmployee = await Employee.findOne({ user: userId });
        if (existingEmployee) {
            return res.status(400).json({ message: 'Employee already registered' });
        }

        const newEmployee = new Employee({
            user: userId,
            department,
            designation,
        });

        await newEmployee.save();

        // ✅ populate user → role → permissions
        await newEmployee.populate({
            path: 'user',
            select: 'name email role',
            populate: {
                path: 'role',
                select: 'name permissions',
                populate: {
                    path: 'permissions',
                    select: 'name action',
                },
            },
        });

        res.status(201).json({
            message: 'Employee registered successfully',
            employee: newEmployee,
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};


/**
 * ✏️ Update Employee Role & Permissions (Admin Only)
 */
export const updateEmployeeRolePermission = async (req, res) => {
    try {
        const { id } = req.params; // userId from route
        const { roleId } = req.body;

        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // update role
        user.role = roleId;
        await user.save();

        // ✅ Populate role details before sending response
        await user.populate({
            path: 'role',
            select: 'name permissions', // only return needed fields
            populate: { path: 'permissions', select: 'name action' } // if you want permissions too
        });

        res.json({
            message: 'Role updated successfully',
            user,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};