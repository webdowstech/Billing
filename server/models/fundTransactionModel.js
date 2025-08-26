// server/models/fundTransactionModel.js
import mongoose from 'mongoose';

const fundTransactionSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        amount: { type: Number, required: true },
        type: { type: String, enum: ['TOPUP', 'DEDUCTION'], required: true },
    },
    { timestamps: true }
);

const FundTransaction = mongoose.model('FundTransaction', fundTransactionSchema);
export default FundTransaction;
