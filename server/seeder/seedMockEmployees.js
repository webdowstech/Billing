// server/seeder/seedMockEmployees.js
import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../models/User.js";
import Role from "../models/Role.js";
import Expense from "../models/Expense.js";

dotenv.config();

export const seedMockEmployees = async () => {
    try {
        console.log("🗑 Reset mode: Removing all expenses & employees...");
        await Expense.deleteMany();
        await User.deleteMany({});

        // 1. Ensure role "employee" exists
        const employeeRole = await Role.findOne({ name: "employee" });
        if (!employeeRole) {
            throw new Error("Role 'employee' not found. Please seed roles first.");
        }

        // 2. Create employees
        const mockEmployees = [
            {
                name: "John Employee",
                email: "john@example.com",
                password: "123456",
                role: employeeRole._id,
            },
            {
                name: "Jane Employee",
                email: "jane@example.com",
                password: "123456",
                role: employeeRole._id,
            },
        ];

        const createdEmployees = await User.insertMany(mockEmployees);
        console.log(`✅ Inserted ${createdEmployees.length} employees.`);

        // 3. Create mock expenses with required billImage
        const mockExpenses = [];
        createdEmployees.forEach((emp) => {
            mockExpenses.push(
                {
                    user: emp._id,
                    amount: 100,
                    category: "Travel",
                    description: "Taxi fare",
                    billImage: "uploads/mock-bill.png", // ✅ dummy placeholder
                },
                {
                    user: emp._id,
                    amount: 50,
                    category: "Food",
                    description: "Lunch with client",
                    billImage: "uploads/mock-bill.png", // ✅ dummy placeholder
                }
            );
        });

        await Expense.insertMany(mockExpenses);
        console.log(`✅ Inserted ${mockExpenses.length} expenses.`);

        console.log("🎉 Mock employees & expenses seeding completed successfully.");
        process.exit();
    } catch (error) {
        console.error("❌ Mock expenses seeding failed:", error);
        process.exit(1);
    }
};

// Run directly if called via CLI
if (process.argv[1].includes("seedMockEmployees.js")) {
    mongoose
        .connect(process.env.MONGO_URI)
        .then(() => seedMockEmployees())
        .catch((err) => {
            console.error("DB connection failed:", err);
            process.exit(1);
        });
}
