// server/seeder/seedRoles.js
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Role from '../models/Role.js';
import Permission from '../models/PermissionModel.js';
import User from '../models/User.js';

dotenv.config();

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@example.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@123';

await mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
});

// 📌 Define permission names
const permissionsList = [
    'upload_expense',
    'view_own_expense',
    'view_all_expenses',
    'topup_funds',
    'manage_users',
    'generate_reports',
    'view_reports',
    'download_csv_pdf',
    'view_funds',
    'view_admin_dashboard',
    'view_low_fund_users',
    'view_notifications',
];

// 🧠 Define role-permission map
const rolePermissionMap = {
    admin: [
        'upload_expense',
        'view_all_expenses',
        'topup_funds',
        'manage_users',
        'generate_reports',
        'view_reports',
        'download_csv_pdf',
        'view_funds',
        'view_admin_dashboard',
        'view_low_fund_users',
        'view_notifications',
    ],
    employee: ['upload_expense', 'view_own_expense'],
    accountant: [
        'view_all_expenses',
        'generate_reports',
        'view_reports',
        'download_csv_pdf',
    ],
    ca: ['view_all_expenses', 'generate_reports', 'view_reports'],
};

const seed = async () => {
    try {
        const reset = process.argv.includes('--reset');

        if (reset) {
            console.log('🗑 Reset mode: Clearing permissions, roles, and default admin...');
            await Permission.deleteMany();
            await Role.deleteMany();
            await User.deleteOne({ email: ADMIN_EMAIL });
        }

        // Insert permissions (idempotent)
        const existingPermissions = await Permission.find({});
        if (reset || existingPermissions.length === 0) {
            console.log('➕ Seeding permissions...');
            await Permission.deleteMany();
            await Permission.insertMany(permissionsList.map((name) => ({ name })));
        }

        const permissions = await Permission.find({});
        const permissionMap = {};
        permissions.forEach((perm) => {
            permissionMap[perm.name] = perm._id;
        });

        // Insert roles (idempotent)
        for (const [roleName, perms] of Object.entries(rolePermissionMap)) {
            let role = await Role.findOne({ name: roleName });
            if (!role || reset) {
                if (role && reset) await Role.deleteOne({ name: roleName });
                console.log(`➕ Creating role: ${roleName}`);
                role = await Role.create({
                    name: roleName,
                    permissions: perms.map((permName) => permissionMap[permName]),
                });
            }
            console.log(`🔗 Role "${roleName}" has ${perms.length} permissions.`);
        }

        // Create default admin if not exists or in reset
        let admin = await User.findOne({ email: ADMIN_EMAIL });
        if (reset || !admin) {
            console.log('👑 (Re)creating default admin...');
            const adminRole = await Role.findOne({ name: 'admin' });
            await User.deleteOne({ email: ADMIN_EMAIL });
            await User.create({
                name: 'Super Admin',
                email: ADMIN_EMAIL,
                password: ADMIN_PASSWORD, // will be hashed by User model
                role: adminRole._id,
                availableFund: 0,
            });
        }

        console.log('✅ Seeding complete.');
        console.log(`   Login with: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
    } catch (err) {
        console.error('❌ Seeding failed:', err);
    } finally {
        await mongoose.disconnect();
        process.exit();
    }
};

seed();
