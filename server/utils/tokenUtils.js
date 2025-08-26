// utils/tokenUtils.js
import jwt from 'jsonwebtoken';

/**
 * Generate a short-lived access token
 */
export const generateToken = (user) => {
    return jwt.sign(
        {
            userId: user._id.toString(),
            role: user.role?.name || '',
            permissions: user.role?.permissions?.map((p) => p.name) || [],
        },
        process.env.JWT_ACCESS_SECRET,
        { expiresIn: '15m' }
    );
};

/**
 * Decode a JWT access/refresh token
 * Returns `null` if token is invalid/expired
 */
export const decodeToken = (token) => {
    try {
        return jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    } catch (err) {
        console.error('❌ Token decode failed:', err.message);
        return null;
    }
};

/**
 * Decode refresh token separately (uses different secret)
 */
export const decodeRefreshToken = (token) => {
    try {
        return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    } catch (err) {
        console.error('❌ Refresh token decode failed:', err.message);
        return null;
    }
};
