// server/seeder/seedThresholds.js
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';

dotenv.config();

await mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
});

const seedThresholds = async (reset = false) => {
    try {
        if (reset) {
            console.log("🗑 Reset mode: Clearing all thresholds...");
            await User.updateMany({}, { $unset: { threshold: 1 } });
        }

        // Default threshold config
        const defaultThreshold = {
            percentage: 20,  // notify when funds < 20%
            fixed: 1000      // or when funds < 1000
        };

        console.log("➕ Applying default thresholds to all users...");
        await User.updateMany(
            {},
            { $set: { threshold: defaultThreshold } },
            { multi: true }
        );

        console.log("✅ Threshold seeding complete.");
        process.exit();
    } catch (err) {
        console.error("❌ Threshold seeding failed:", err);
        process.exit(1);
    }
};

const reset = process.argv.includes("--reset");
seedThresholds(reset);
