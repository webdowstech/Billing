// utils/checkThresholdAndSendAlert.js
import sendEmail from './sendEmail.js'; // Placeholder
import User from '../models/User.js';

const checkThresholdAndSendAlert = async (userId) => {
    const user = await User.findById(userId).populate('role');

    if (!user || !user.thresholdSettings?.isEnabled) return;

    const { mode, value, lastAlertSentAt } = user.thresholdSettings;
    const now = new Date();

    let thresholdBreached = false;

    if (mode === 'percentage') {
        const percentAvailable = (user.availableFund / user.fundBalance) * 100;
        if (percentAvailable <= value) thresholdBreached = true;
    } else if (mode === 'fixed') {
        if (user.availableFund <= value) thresholdBreached = true;
    }

    // Prevent sending duplicate alerts within 12 hours
    if (
        thresholdBreached &&
        (!lastAlertSentAt || now - new Date(lastAlertSentAt) > 12 * 60 * 60 * 1000)
    ) {
        // ✅ Trigger alert (console.log for now, email later)
        console.log(`🔔 ALERT: ${user.email}'s fund is low.`);

        // Placeholder for email
        await sendEmail({
            to: user.email,
            subject: '⚠️ Low Fund Alert',
            text: `Your available fund is below the configured threshold.`,
        });

        // Update lastAlertSentAt
        user.thresholdSettings.lastAlertSentAt = now;
        await user.save();
    }
};

export default checkThresholdAndSendAlert;
