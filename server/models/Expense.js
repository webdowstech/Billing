import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        amount: {
            type: Number,
            required: true,
            min: [0, 'Amount must be positive'],
        },
        category: {
            type: String,
            enum: ['Travel', 'Food', 'Lodging', 'Fuel', 'Office Supplies', 'Other'],
            default: 'Other',
            required: true,
        },
        billImage: {
            type: String, // Just filename or full URL
            required: [true, 'Bill image is required'],
        },
        description: {
            type: String,
            trim: true,
            maxlength: 500,
        },
    },
    {
        timestamps: true, // adds createdAt and updatedAt
    }
);

const Expense = mongoose.model('Expense', expenseSchema);
export default Expense;
