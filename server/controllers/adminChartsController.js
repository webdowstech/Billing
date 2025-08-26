// 📁 server/controllers/adminChartsController.js
import Expense from '../models/Expense.js';
import User from '../models/User.js';
import Role from '../models/Role.js';
import mongoose from 'mongoose';

// 📊 Monthly Expenses Chart
export const getMonthlyExpenses = async (req, res) => {
    try {
        const thisYear = new Date().getFullYear();

        const data = await Expense.aggregate([
            {
                $match: {
                    createdAt: {
                        $gte: new Date(`${thisYear}-01-01`),
                        $lte: new Date(`${thisYear}-12-31`),
                    },
                },
            },
            {
                $group: {
                    _id: { $month: '$createdAt' },
                    totalAmount: { $sum: '$amount' },
                },
            },
            { $sort: { _id: 1 } },
        ]);

        // Ensure all 12 months present
        const formatted = Array.from({ length: 12 }, (_, i) => {
            const month = i + 1;
            const found = data.find(item => item._id === month);
            return { month, total: found ? found.totalAmount : 0 };
        });

        res.status(200).json(formatted);
    } catch (error) {
        console.error('❌ getMonthlyExpenses error:', error);
        res.status(500).json({ message: 'Failed to fetch monthly expenses', error: error.message });
    }
};

// 🥧 User Roles Distribution Pie Chart
export const getUserRolesDistribution = async (req, res) => {
    try {
        const users = await User.aggregate([
            {
                $group: {
                    _id: '$role',
                    count: { $sum: 1 },
                },
            },
            {
                $lookup: {
                    from: 'roles',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'roleDetails',
                },
            },
            { $unwind: '$roleDetails' },
            {
                $project: {
                    role: '$roleDetails.name',
                    count: 1,
                },
            },
        ]);

        res.status(200).json(users);
    } catch (error) {
        console.error('❌ getUserRolesDistribution error:', error);
        res.status(500).json({ message: 'Failed to fetch role distribution', error: error.message });
    }
};

// 📊 Top Expense Categories Bar Chart
export const getTopExpenseCategories = async (req, res) => {
    try {
        const categories = await Expense.aggregate([
            {
                $group: {
                    _id: '$category',
                    total: { $sum: '$amount' },
                },
            },
            { $sort: { total: -1 } },
            { $limit: 5 },
        ]);

        res.status(200).json(categories);
    } catch (error) {
        console.error('❌ getTopExpenseCategories error:', error);
        res.status(500).json({ message: 'Failed to fetch top categories', error: error.message });
    }
};

// 🔻 Low Fund Users (for alert table)

export const getLowFundUsers = async (req, res) => {
    try {
        console.log('🔍 Fetching low fund users with custom thresholds...');

        const users = await User.find({
            availableFund: { $exists: true },
            thresholdSettings: { $exists: true }
        }).select('name email availableFund thresholdSettings');

        const lowFundUsers = users.filter(user => {
            const { mode, value, isEnabled } = user.thresholdSettings || {};

            if (!isEnabled) return false;

            if (mode === 'percentage') {
                const thresholdAmount = (user.fundBalance * value) / 100;
                return user.availableFund < thresholdAmount;
            }

            if (mode === 'fixed') {
                return user.availableFund < value;
            }

            return false;
        });

        console.log(`✅ Found ${lowFundUsers.length} low fund users`);
        res.status(200).json(lowFundUsers);
    } catch (error) {
        console.error('❌ getLowFundUsers error:', error);
        res.status(500).json({
            message: 'Failed to fetch low fund users',
            error: error.message
        });
    }
};

