import User from '../models/User.js';

export const topUpFunds = async (req, res) => {
    try {
        const { amount } = req.body;
        const userId = req.params.userId;

        const numericAmount = Number(amount);
        if (!numericAmount || isNaN(numericAmount) || numericAmount <= 0) {
            return res.status(400).json({ message: 'Invalid top-up amount' });
        }

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        // 👇 Optional: skip admins or top-ups for self
        if (user.role === 'admin') {
            return res.status(400).json({ message: "Cannot top-up admin account." });
        }

        user.fundBalance += numericAmount;
        user.availableFund += numericAmount; // Optional

        await user.save();

        return res.status(200).json({
            message: `✅ ₹${numericAmount} added to ${user.name}'s account.`,
            fundBalance: user.fundBalance,
            availableFund: user.availableFund,
        });

    } catch (error) {
        console.error('Fund top-up error:', error);
        res.status(500).json({ message: 'Server error during fund top-up' });
    }
};
