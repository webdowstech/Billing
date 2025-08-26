// server/models/User.js
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const defaultThresholdSettings = {
    mode: 'percentage',
    value: 10,
    isEnabled: true,
    lastAlertSentAt: null,
};

const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            index: true,
        },
        password: { type: String, required: true },

        // 🔑 Role reference
        role: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Role',
            required: true,
        },

        // 💰 Fund fields
        fundBalance: { type: Number, default: 0 },
        availableFund: { type: Number, default: 0 },

        // 🚨 Fund Threshold Alert Configuration
        thresholdSettings: {
            mode: {
                type: String,
                enum: ['percentage', 'fixed'],
                default: defaultThresholdSettings.mode,
            },
            value: {
                type: Number,
                default: defaultThresholdSettings.value,
            },
            isEnabled: {
                type: Boolean,
                default: defaultThresholdSettings.isEnabled,
            },
            lastAlertSentAt: {
                type: Date,
                default: defaultThresholdSettings.lastAlertSentAt,
            },
        },
    },
    { timestamps: true }
);

// 🔒 Ensure thresholdSettings defaults always apply
userSchema.pre('save', function (next) {
    if (!this.thresholdSettings || Object.keys(this.thresholdSettings).length === 0) {
        this.thresholdSettings = defaultThresholdSettings;
    }
    next();
});

// 🔒 Encrypt password before saving
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 10);
    next();
});

// 🔑 Compare password
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

// 🧮 Virtual field for used fund
userSchema.virtual('usedFund').get(function () {
    return this.fundBalance - this.availableFund;
});

// 🧹 JSON cleaner
userSchema.set('toJSON', {
    transform: function (doc, ret) {
        delete ret.password;
        delete ret.__v;
        return ret;
    },
});

export default mongoose.model('User', userSchema);
