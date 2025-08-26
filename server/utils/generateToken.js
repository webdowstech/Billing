// utils/generateToken.js
import jwt from 'jsonwebtoken';

/**
 * Generate a short-lived access token
 * Payload includes: userId, role, and permissions
 */
const generateToken = (user) => {
    return jwt.sign(
        {
            userId: user._id.toString(), // always cast to string for safety
            role: user.role?.name || '',
            permissions: user.role?.permissions?.map((p) => p.name) || [],
        },
        process.env.JWT_ACCESS_SECRET,
        { expiresIn: '15m' } // 🔑 short lifetime for access token
    );
};

export default generateToken;
