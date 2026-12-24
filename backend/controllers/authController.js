const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { parseCookies } = require('../utils/cookies');

const ACCESS_TOKEN_TTL = '15m';
const REFRESH_TOKEN_TTL = '7d';
const PASSWORD_POLICY = /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

const getJwtSecret = () => {
    if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET must be set in production');
    }
    return process.env.JWT_SECRET || 'secret123';
};
const getRefreshSecret = () => process.env.JWT_REFRESH_SECRET || `${getJwtSecret()}_refresh`;

const buildCookieOptions = (maxAgeMs) => ({
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: maxAgeMs
});

const createAccessToken = (id, role) => {
    return jwt.sign({ id, role }, getJwtSecret(), {
        expiresIn: ACCESS_TOKEN_TTL,
    });
};

const createRefreshToken = (id, role) => {
    return jwt.sign({ id, role }, getRefreshSecret(), {
        expiresIn: REFRESH_TOKEN_TTL,
    });
};

const sendAuthResponse = async (res, user) => {
    const accessToken = createAccessToken(user.id, user.role);
    const refreshToken = createRefreshToken(user.id, user.role);

    user.refreshToken = refreshToken;
    await user.save();

    res.cookie('accessToken', accessToken, buildCookieOptions(15 * 60 * 1000));
    res.cookie('refreshToken', refreshToken, buildCookieOptions(7 * 24 * 60 * 60 * 1000));

    res.json({
        _id: user.id,
        username: user.username,
        role: user.role,
        token: accessToken,
    });
};

const clearAuthCookies = (res) => {
    res.clearCookie('accessToken', buildCookieOptions(0));
    res.clearCookie('refreshToken', buildCookieOptions(0));
};

// @desc    Register user
// @route   POST /api/auth/register
exports.registerUser = async (req, res) => {
    try {
        const { username, password, role } = req.body;

        if (!PASSWORD_POLICY.test(password || '')) {
            return res.status(400).json({
                message: 'Password must be at least 8 characters and include uppercase, number, and special character.'
            });
        }

        // Check if user exists
        const userExists = await User.findOne({ username });

        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            username,
            password: hashedPassword,
            role
        });

        if (user) {
            res.status(201);
            await sendAuthResponse(res, user);
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
exports.loginUser = async (req, res) => {
    try {
        const { username, password } = req.body;

        // Check for user
        const user = await User.findOne({ username });

        if (user && (await bcrypt.compare(password, user.password))) {
            await sendAuthResponse(res, user);
        } else {
            res.status(401).json({ message: 'Invalid credentials' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Refresh access token
// @route   POST /api/auth/refresh
exports.refreshToken = async (req, res) => {
    try {
        const cookies = parseCookies(req.headers.cookie || '');
        const incomingRefreshToken = cookies.refreshToken;

        if (!incomingRefreshToken) {
            return res.status(401).json({ message: 'Refresh token missing' });
        }

        const decoded = jwt.verify(incomingRefreshToken, getRefreshSecret());
        const user = await User.findById(decoded.id);

        if (!user || user.refreshToken !== incomingRefreshToken) {
            return res.status(401).json({ message: 'Invalid refresh token' });
        }

        await sendAuthResponse(res, user);
    } catch (error) {
        return res.status(401).json({ message: 'Refresh token expired or invalid' });
    }
};

// @desc    Logout and clear token cookies
// @route   POST /api/auth/logout
exports.logoutUser = async (req, res) => {
    try {
        const cookies = parseCookies(req.headers.cookie || '');
        const incomingRefreshToken = cookies.refreshToken;

        if (incomingRefreshToken) {
            const user = await User.findOne({ refreshToken: incomingRefreshToken });
            if (user) {
                user.refreshToken = null;
                await user.save();
            }
        }

        clearAuthCookies(res);
        return res.json({ message: 'Logged out successfully' });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

exports.seedUsers = async () => {
    try {
        const count = await User.countDocuments();
        if (count === 0) {
            const salt = await bcrypt.genSalt(10);
            const password = await bcrypt.hash('password123', salt);

            const users = [
                { username: 'admin', password, role: 'admin' },
                { username: 'doctor', password, role: 'doctor' },
                { username: 'receptionist', password, role: 'receptionist' },
                { username: 'pharmacist', password, role: 'pharmacist' }
            ];

            await User.insertMany(users);
            console.log('Users Seeded');
        }
    } catch (err) {
        console.error('User Seeding Error:', err);
    }
};
