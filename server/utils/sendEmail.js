import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT || 587,
    secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
    pool: true, // Keep connection alive for multiple emails
    maxConnections: 5,
    maxMessages: 50,
});

/**
 * Sends an email with retry logic and logging.
 * @param {Object} options
 * @param {string} options.to - Recipient email address
 * @param {string} options.subject - Email subject
 * @param {string} options.html - HTML body content
 * @param {string} [options.text] - Optional plain text content
 */
export default async function sendEmail({ to, subject, html, text }) {
    const maxRetries = 3;
    let attempt = 0;

    while (attempt < maxRetries) {
        try {
            attempt++;
            console.log(`📧 [${attempt}/${maxRetries}] Sending email to ${to}...`);

            await transporter.sendMail({
                from: `"${process.env.FROM_NAME || 'Expense Tracker'}" <${process.env.FROM_EMAIL}>`,
                to,
                subject,
                text: text || '',
                html,
            });

            console.log(`✅ Email successfully sent to ${to}`);
            return true; // Success — exit loop
        } catch (err) {
            console.error(`❌ Email send failed (attempt ${attempt}):`, err.message);

            if (attempt < maxRetries) {
                console.log(`⏳ Retrying email in 3 seconds...`);
                await new Promise(resolve => setTimeout(resolve, 3000));
            } else {
                console.error(`🚨 Email to ${to} failed after ${maxRetries} attempts.`);
                return false; // Fail after retries
            }
        }
    }
}
