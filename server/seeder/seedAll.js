// server/seeder/seedAll.js
import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config({ path: '.env' });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const args = process.argv.slice(2); // e.g. ['--reset', '--skip-expenses']

// Helper: run a seeder script
const runScript = (file, extraArgs = []) => {
    return new Promise((resolve, reject) => {
        const filePath = path.join(__dirname, file); // absolute path
        const child = spawn('node', [filePath, ...extraArgs], {
            stdio: 'inherit',
            env: process.env,
        });

        child.on('close', (code) => {
            if (code !== 0) {
                reject(new Error(`${file} failed with code ${code}`));
            } else {
                resolve();
            }
        });
    });
};

export const seedAll = async () => {
    try {
        console.log('🚀 Starting combined seeding...');

        // 1️⃣ Safe seeding: roles, permissions, default admin & thresholds
        await runScript('seedSafe.js', args.includes('--reset') ? ['--reset'] : []);

        // 2️⃣ Seed thresholds explicitly if needed
        if (args.includes('--fix-thresholds')) {
            await runScript('seedThresholds.js', ['--reset']);
        } else {
            await runScript('seedThresholds.js');
        }

        // 3️⃣ Seed mock employees & expenses (skip if requested)
        if (!args.includes('--skip-expenses')) {
            await runScript('seedMockEmployees.js', args.includes('--reset') ? ['--reset'] : []);
        } else {
            console.log('⏭ Skipping employee/expense seeding (--skip-expenses).');
        }

        console.log('🎉 Combined seeding finished successfully.');
        process.exit(0);
    } catch (err) {
        console.error('❌ Combined seeding failed:', err);
        process.exit(1);
    }
};

// Run directly if called via CLI
if (process.argv[1].includes('seedAll.js')) {
    seedAll();
}
