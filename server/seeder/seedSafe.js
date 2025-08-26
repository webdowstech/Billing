// server/seeder/seedSafe.js
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Role from '../models/Role.js';
import Permission from '../models/PermissionModel.js';
import User from '../models/User.js';

dotenv.config();

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@example.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@123';

// Permission & role definitions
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
    'view_low_fund_users',
    'view_notifications',
    'view_admin_dashboard',
];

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
        'view_low_fund_users',
        'view_notifications',
        'view_admin_dashboard',
    ],
    employee: ['upload_expense', 'view_own_expense'],
    accountant: ['view_all_expenses', 'generate_reports', 'view_reports', 'download_csv_pdf'],
    ca: ['view_all_expenses', 'generate_reports', 'view_reports'],
};

// ----------------------
// Main seeding function
// ----------------------
export default async function seedRolesAndPermissions({ reset = false } = {}) {
    try {
        const dbConnected = mongoose.connection.readyState === 1;

        if (!dbConnected) {
            await mongoose.connect(process.env.MONGO_URI, {
                useNewUrlParser: true,
                useUnifiedTopology: true,
            });
            console.log('✅ MongoDB connected for safe seeding');
        }

        console.log('🔄 Running safe seeding...');

        // Reset if requested
        if (reset) {
            console.log('🗑 Reset mode: Clearing permissions, roles, admin...');
            await Permission.deleteMany();
            await Role.deleteMany();
            await User.deleteOne({ email: ADMIN_EMAIL });
        }

        // Ensure all permissions exist
        for (const name of permissionsList) {
            const exists = await Permission.findOne({ name });
            if (!exists) {
                await Permission.create({ name });
                console.log(`➕ Added missing permission: ${name}`);
            }
        }

        const permissions = await Permission.find({});
        const permissionMap = {};
        permissions.forEach((perm) => {
            permissionMap[perm.name] = perm._id;
        });

        // Ensure all roles exist
        for (const [roleName, perms] of Object.entries(rolePermissionMap)) {
            let role = await Role.findOne({ name: roleName });
            if (!role) {
                role = await Role.create({
                    name: roleName,
                    permissions: perms.map((permName) => permissionMap[permName]),
                });
                console.log(`➕ Created role: ${roleName}`);
            } else {
                // Add missing permissions to role
                const expectedIds = perms.map((permName) => permissionMap[permName].toString());
                const currentIds = role.permissions.map((id) => id.toString());
                const missing = expectedIds.filter((id) => !currentIds.includes(id));
                if (missing.length > 0) {
                    role.permissions.push(...missing);
                    await role.save();
                    console.log(`🔧 Updated role: ${roleName} with missing permissions`);
                }
            }
        }

        // Ensure default admin exists
        let admin = await User.findOne({ email: ADMIN_EMAIL });
        if (!admin) {
            const adminRole = await Role.findOne({ name: 'admin' });
            await User.create({
                name: 'Super Admin',
                email: ADMIN_EMAIL,
                password: ADMIN_PASSWORD, // hashed by model
                role: adminRole._id,
                availableFund: 0,
            });
            console.log(`👑 Default admin created: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
        }

        // Add default thresholds to all users (if missing)
        const usersWithoutThreshold = await User.find({ threshold: { $exists: false } });
        if (usersWithoutThreshold.length > 0) {
            const defaultThreshold = { percentage: 20, fixed: 1000 };
            await User.updateMany(
                { threshold: { $exists: false } },
                { $set: { threshold: defaultThreshold } }
            );
            console.log(`🔧 Added default threshold to ${usersWithoutThreshold.length} user(s)`);
        }

        console.log('✅ Safe seeding complete');
    } catch (err) {
        console.error('❌ Safe seeding failed:', err.message);
    }
}

// ----------------------
// CLI execution support
// ----------------------
if (process.argv[1].includes('seedSafe.js')) {
    const resetFlag = process.argv.includes('--reset');
    seedRolesAndPermissions({ reset: resetFlag })
        .then(() => process.exit())
        .catch(() => process.exit(1));
}
