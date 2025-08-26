import asyncHandler from 'express-async-handler';
import Expense from '../models/Expense.js';
import User from '../models/User.js';
import FailedNotification from '../models/FailedNotification.js';
import { Parser as Json2csvParser } from 'json2csv';
import PDFDocument from 'pdfkit';
import sendEmail from '../utils/sendEmail.js';


//
// ✅ 1. Upload Expense (Employee only) + Threshold Alert
//
export const uploadExpense = asyncHandler(async (req, res) => {
    const { amount, category, description } = req.body;
    const file = req.file;
    const numericAmount = Number(amount);

    // ✅ Validation
    if (!amount || isNaN(numericAmount) || numericAmount <= 0) {
        return res.status(400).json({ message: 'Invalid or missing amount' });
    }
    if (!file) {
        return res.status(400).json({ message: 'Bill image is required' });
    }
    if (!req.user?._id) {
        return res.status(401).json({ message: 'Unauthorized: Invalid user session' });
    }

    const user = await User.findById(req.user._id).populate('role');
    if (!user || user.role?.name !== 'employee') {
        return res.status(403).json({ message: 'Only employees can upload expenses' });
    }
    if (user.availableFund < numericAmount) {
        return res.status(400).json({ message: `Insufficient funds. Available: ₹${user.availableFund}` });
    }

    // ✅ Create Expense
    const expense = await Expense.create({
        user: user._id,
        amount: numericAmount,
        category: category?.trim() || 'Other',
        description: description?.trim() || '',
        billImage: file.filename,
    });

    // ✅ Deduct funds
    user.availableFund -= numericAmount;

    // 🔔 Threshold Alert
    let emailStatus = 'not_triggered';
    const { isEnabled, mode, value, lastAlertSentAt } = user.thresholdSettings || {};
    const now = new Date();

    if (isEnabled) {
        let shouldSend = false;

        if (mode === 'percentage') {
            const remainingPercent = (user.availableFund / user.fundBalance) * 100;
            shouldSend = remainingPercent <= value;
        } else if (mode === 'fixed') {
            shouldSend = user.availableFund <= value;
        }

        const hoursSinceLastAlert = lastAlertSentAt
            ? (now - new Date(lastAlertSentAt)) / (1000 * 60 * 60)
            : Infinity;

        if (shouldSend && hoursSinceLastAlert >= 12) {
            const subject = `⚠️ Fund Alert: ${user.name}'s Balance Dropped`;
            const html = `
                <p><strong>Employee:</strong> ${user.name} (${user.email})</p>
                <p><strong>Remaining Fund:</strong> ₹${user.availableFund}</p>
                <p><strong>Threshold Triggered:</strong> ${mode} mode (${value}${mode === 'percentage' ? '%' : '₹'})</p>
                <p>This alert was triggered automatically by the system.</p>
            `;

            const sent = await sendEmail({
                to: process.env.ADMIN_EMAIL,
                subject,
                html,
            });

            if (sent) {
                user.thresholdSettings.lastAlertSentAt = now;
                emailStatus = 'sent';
            } else {
                emailStatus = 'failed';
                await FailedNotification.create({
                    userId: user._id,
                    type: 'fund_threshold',
                    recipient: process.env.ADMIN_EMAIL,
                    subject,
                    html,
                    error: 'SMTP send failed after retries',
                });
            }
        }
    }

    await user.save();

    res.status(201).json({
        message: '✅ Expense uploaded successfully',
        expense: {
            ...expense.toObject(),
            previewUrl: `/uploads/${file.filename}`,
        },
        remainingBalance: user.availableFund,
        emailStatus, // 'sent', 'failed', or 'not_triggered'
    });
});

//
// ✅ 2. Get My Expenses
//
export const getMyExpenses = asyncHandler(async (req, res) => {
    const expenses = await Expense.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ count: expenses.length, expenses });
});

//
// ✅ 3. Get Expense Report (with CSV/PDF export)
//
export const getExpenseReport = asyncHandler(async (req, res) => {
    const { range, user: userIdFilter, format } = req.query;
    const requestingUser = await User.findById(req.user._id).populate('role');

    if (!requestingUser) {
        return res.status(401).json({ message: 'Unauthorized user' });
    }

    const roleName = requestingUser.role?.name;
    const isPrivileged = ['admin', 'ca', 'accountant'].includes(roleName);

    const now = new Date();
    let startDate = null;

    switch (range) {
        case 'daily':
            startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            break;
        case 'weekly':
            startDate = new Date(now.setDate(now.getDate() - 7));
            break;
        case 'monthly':
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
            break;
    }

    const filter = {};
    if (!isPrivileged) {
        filter.user = requestingUser._id;
    } else if (userIdFilter) {
        filter.user = userIdFilter;
    }

    if (startDate) {
        filter.createdAt = { $gte: startDate };
    }

    const expenses = await Expense.find(filter)
        .populate('user', 'name email')
        .sort({ createdAt: -1 });

    if (format === 'csv') {
        const data = expenses.map(exp => ({
            id: exp._id,
            name: exp.user?.name || '',
            email: exp.user?.email || '',
            amount: exp.amount,
            category: exp.category,
            description: exp.description,
            createdAt: exp.createdAt.toISOString(),
        }));

        const parser = new Json2csvParser({ fields: ['id', 'name', 'email', 'amount', 'category', 'description', 'createdAt'] });
        const csv = parser.parse(data);

        res.header('Content-Type', 'text/csv');
        res.attachment(`expense-report-${range || 'all'}.csv`);
        return res.send(csv);
    }

    if (format === 'pdf') {
        const doc = new PDFDocument({ margin: 30 });
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=expense-report-${range || 'all'}.pdf`);
        doc.pipe(res);

        doc.fontSize(16).text(`Expense Report (${range || 'All'})`, { underline: true });
        doc.moveDown();

        expenses.forEach((exp, i) => {
            doc.fontSize(12).text(`${i + 1}. ${exp.user?.name || ''} (${exp.user?.email || ''})`);
            doc.text(`   ₹${exp.amount} - ${exp.category}`);
            if (exp.description) doc.text(`   ${exp.description}`);
            doc.text(`   ${new Date(exp.createdAt).toLocaleString()}`);
            doc.moveDown();
        });

        doc.end();
        return;
    }

    res.status(200).json({
        message: 'Expense report fetched successfully',
        range: range || 'all',
        count: expenses.length,
        expenses,
    });
});

//
// ✅ 4. Get All Expenses (Admin)
//
export const getAllExpensesWithFilters = asyncHandler(async (req, res) => {
    if (!req.user.permissions.includes('view_all_expenses')) {
        return res.status(403).json({ message: 'Access denied: Missing permission' });
    }

    const { startDate, endDate, category, userId } = req.query;
    const filters = {};

    if (startDate || endDate) {
        filters.createdAt = {};
        if (startDate) filters.createdAt.$gte = new Date(startDate);
        if (endDate) filters.createdAt.$lte = new Date(endDate);
    }

    if (category) filters.category = category;
    if (userId) filters.user = userId;

    const expenses = await Expense.find(filters)
        .populate('user', 'name email')
        .sort({ createdAt: -1 });

    res.status(200).json({
        message: 'Expenses fetched successfully',
        count: expenses.length,
        expenses,
    });
});

//
// ✅ 5. Export CSV (Admin)
//
export const exportExpensesCSV = asyncHandler(async (req, res) => {
    const { category, startDate, endDate, userId } = req.query;
    const query = {};

    if (category) query.category = category;
    if (userId) query.user = userId;
    if (startDate || endDate) {
        query.createdAt = {};
        if (startDate) query.createdAt.$gte = new Date(startDate);
        if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const expenses = await Expense.find(query).populate('user', 'name email');

    const data = expenses.map(exp => ({
        id: exp._id,
        name: exp.user?.name || '',
        email: exp.user?.email || '',
        amount: exp.amount,
        category: exp.category,
        description: exp.description,
        createdAt: exp.createdAt.toISOString(),
    }));

    const parser = new Json2csvParser({
        fields: ['id', 'name', 'email', 'amount', 'category', 'description', 'createdAt'],
    });

    const csv = parser.parse(data);

    res.header('Content-Type', 'text/csv');
    res.attachment('expenses.csv');
    return res.send(csv);
});

//
// ✅ 6. Export PDF (Admin)
//
export const exportExpensesPDF = asyncHandler(async (req, res) => {
    const { category, startDate, endDate, userId } = req.query;
    const query = {};

    if (category) query.category = category;
    if (userId) query.user = userId;
    if (startDate || endDate) {
        query.createdAt = {};
        if (startDate) query.createdAt.$gte = new Date(startDate);
        if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const expenses = await Expense.find(query).populate('user', 'name email');

    const doc = new PDFDocument();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=expenses.pdf');
    doc.pipe(res);

    doc.fontSize(18).text('Expense Report', { align: 'center' }).moveDown();

    expenses.forEach((exp, i) => {
        doc
            .fontSize(12)
            .text(`${i + 1}. ${exp.user.name} (${exp.user.email})`)
            .text(`   ₹${exp.amount} - ${exp.category}`)
            .text(`   ${exp.description || ''}`)
            .text(`   ${new Date(exp.createdAt).toLocaleString()}`)
            .moveDown();
    });

    doc.end();
});
