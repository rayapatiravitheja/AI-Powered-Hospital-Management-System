const jwt = require('jsonwebtoken');
const { parseCookies } = require('../utils/cookies');

const extractAccessToken = (req) => {
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        return req.headers.authorization.split(' ')[1];
    }

    const cookies = parseCookies(req.headers.cookie || '');
    return cookies.accessToken;
};

const protect = async (req, res, next) => {
    const token = extractAccessToken(req);

    if (!token) {
        return res.status(401).json({ message: 'Not authorized, no token' });
    }

    try {
        const secret = process.env.NODE_ENV === 'production'
            ? process.env.JWT_SECRET
            : (process.env.JWT_SECRET || 'secret123');
        if (!secret) {
            return res.status(500).json({ message: 'Server JWT configuration missing' });
        }
        const decoded = jwt.verify(token, secret);
        req.user = decoded;
        return next();
    } catch (error) {
        console.error(error);
        return res.status(401).json({ message: 'Not authorized, token failed' });
    }
};

const authorize = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                message: `User role ${req.user.role} is not authorized to access this route`
            });
        }
        next();
    };
};

module.exports = { protect, authorize };
