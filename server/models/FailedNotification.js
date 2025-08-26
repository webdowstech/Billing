import mongoose from 'mongoose';

const failedNotificationSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        type: { type: String, enum: ['fund_threshold'], required: true },
        recipient: { type: String, required: true },
        subject: { type: String, required: true },
        html: { type: String },
        error: { type: String, required: true },
    },
    { timestamps: true }
);

export default mongoose.model('FailedNotification', failedNotificationSchema);
