// server/models/EmployeeModel.js
import mongoose from 'mongoose';

const employeeSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User', // links employee to User model (login credentials, role, etc.)
            required: true,
            unique: true,
        },
        department: {
            type: String,
            trim: true,
        },
        designation: {
            type: String,
            trim: true,
        },
        availableFund: {
            type: Number,
            default: 0, // funds assigned by admin
        },
        threshold: {
            type: {
                type: String,
                enum: ['percentage', 'fixed'],
                default: 'percentage',
            },
            value: {
                type: Number,
                default: 10, // default: 10% threshold
            },
        },
        status: {
            type: String,
            enum: ['active', 'inactive', 'terminated'],
            default: 'active',
        },
    },
    { timestamps: true }
);

const Employee = mongoose.model('Employee', employeeSchema);
export default Employee;
