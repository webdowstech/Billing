// ✅ server/controllers/authController.js
import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import generateToken from '../utils/generateToken.js';

// ==============================
// REGISTER USER (Admin only)
// ==============================
export const registerUser = async (req, res) => {
    try {
        const { name, email, password, role, availableFund } = req.body;

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const user = await User.create({
            name,
            email,
            password,
            role,
            availableFund: role === 'employee' ? availableFund : 0,
            thresholdSettings: {
                mode: 'percentage',
                value: 10,
                isEnabled: true,
                lastAlertSentAt: null,
            },
        });

        res.status(201).json({ message: 'User registered successfully' });
    } catch (err) {
        console.error('❌ Registration failed:', err);
        res
            .status(500)
            .json({ message: 'Registration failed', error: err.message });
    }
};

// ==============================
// LOGIN
// ==============================
// ✅ User Login
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // 📌 Populate role + permissions
        const user = await User.findOne({ email }).populate({
            path: 'role',
            populate: { path: 'permissions', model: 'Permission' },
        });

        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        if (!(await user.matchPassword(password))) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        if (!user.role) {
            return res.status(400).json({ message: 'User has no assigned role' });
        }

        // 🔑 Short-lived access token
        const accessToken = generateToken(user);

        // 🔑 Long-lived refresh token
        const refreshToken = jwt.sign(
            { userId: user._id },
            process.env.JWT_REFRESH_SECRET,
            { expiresIn: '7d' }
        );

        // 🍪 Store refresh token in cookie
        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'Strict',
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        // 🟢 Debug log
        console.log('✅ LOGIN SUCCESS:', {
            userId: user._id.toString(),
            role: user.role?.name,
            permissions: user.role?.permissions?.map((p) => p.name),
        });

        // ✅ Always return flat permission names
        const permissionNames = user.role?.permissions?.map((p) => p.name) || [];

        res.status(200).json({
            accessToken,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: {
                    name: user.role?.name || '',
                    permissions: permissionNames,
                },
                availableFund: user.availableFund,
            },
        });
    } catch (err) {
        console.error('❌ Login failed:', err);
        res.status(500).json({ message: 'Login failed', error: err.message });
    }
};


// ==============================
// REFRESH TOKEN
// ==============================
export const refreshToken = async (req, res) => {
    const token = req.cookies?.refreshToken;
    if (!token) {
        return res.status(401).json({ accessToken: null, user: null });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
        const user = await User.findById(decoded.userId).populate({
            path: 'role',
            populate: { path: 'permissions', model: 'Permission' },
        });

        if (!user) {
            return res.status(401).json({ message: 'User not found' });
        }

        // ♻️ Generate a new access token with latest permissions
        const newAccessToken = generateToken(user);

        // 🟢 Debug log
        console.log('♻️ REFRESH SUCCESS:', {
            userId: user._id.toString(),
            role: user.role?.name,
            permissions: user.role?.permissions?.map((p) => p.name),
        });


        res.status(200).json({
            accessToken: newAccessToken,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: {
                    name: user.role?.name || '',
                    permissions: user.role?.permissions?.map((p) => p.name) || [],
                },
                availableFund: user.availableFund,
            },
        });
    } catch (err) {
        console.error('❌ Refresh token error:', err.message);
        return res.status(403).json({ message: 'Invalid refresh token' });
    }
};

// ==============================
// LOGOUT
// ==============================
export const logoutUser = (req, res) => {
    res.clearCookie('refreshToken', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'Strict',
    });
    res.status(200).json({ message: 'Logged out successfully' });
};
