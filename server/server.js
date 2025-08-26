// server/app.js
import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import mongoose from 'mongoose';
import cookieParser from 'cookie-parser';

import authRoutes from './routes/authRoutes.js';
import expenseRoutes from './routes/expenseRoutes.js';
import fundRoutes from './routes/fundRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import adminChartsRoutes from './routes/adminChartsRoutes.js';
import adminReportsRoutes from './routes/adminReportsRoutes.js';
import adminNotificationRoutes from './routes/adminNotificationRoutes.js';

// Safe seeder
import seedRolesAndPermissions from './seeder/seedSafe.js';

// Employee management routes
import employeeManagementRoutes from './routes/employeeManagementRoutes.js';
import roleRoutes from './routes/roleRoutes.js';

dotenv.config();

// ----------------------
// Environment check
// ----------------------
['PORT', 'MONGO_URI', 'JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET', 'CLIENT_URL'].forEach(key => {
    if (!process.env[key]) {
        console.error(`❌ Missing environment variable: ${key}`);
    }
});

console.log('JWT_ACCESS_SECRET:', process.env.JWT_ACCESS_SECRET || '❌ NOT SET');
console.log('JWT_REFRESH_SECRET:', process.env.JWT_REFRESH_SECRET || '❌ NOT SET');
console.log('Allowing CORS for:', process.env.CLIENT_URL);

// ----------------------
// Express app setup
// ----------------------
const app = express();

const allowedOrigins = [process.env.CLIENT_URL];
app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin || allowedOrigins.includes(origin)) {
                callback(null, true);
            } else {
                console.error('❌ CORS BLOCKED:', origin);
                callback(new Error('Not allowed by CORS'));
            }
        },
        credentials: true,
    })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use('/uploads', express.static('uploads'));

// ----------------------
// Routes
// ----------------------
app.use('/api/auth', authRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/funds', fundRoutes);

// Admin routes
app.use('/api/admin', adminRoutes);
app.use('/api/admin/charts', adminChartsRoutes);
app.use('/api/admin/reports', adminReportsRoutes);
app.use('/api/admin/notifications', adminNotificationRoutes);
app.use('/api/admin/failed-notifications', adminNotificationRoutes);

// Employee Management
app.use('/api/admin/employees', employeeManagementRoutes);
app.use('/api/roles', roleRoutes);

// ----------------------
// MongoDB connection
// ----------------------
const runSafeSeeding = process.argv.includes('--seed') || process.env.RUN_SAFE_SEEDING === 'true';

mongoose.connect(process.env.MONGO_URI).then(async () => {
    console.log('✅ MongoDB connected');

    // run safe seeding on server start
    const runSafeSeed = process.argv.includes('--seed') || process.env.RUN_SAFE_SEEDING === 'true';
    if (runSafeSeed) {
        await seedRolesAndPermissions();
        console.log('🔄 Safe seeding done, server ready.');
    }
});
// ----------------------
// Global error handler
// ----------------------
app.use((err, req, res, next) => {
    console.error('Global error:', err);
    res.status(500).json({ message: err.message || 'Server Error' });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ message: 'Route not found' });
});

// ----------------------
// Start server
// ----------------------
app.listen(process.env.PORT, () => {
    console.log(`🚀 Server running on port ${process.env.PORT}`);
});
