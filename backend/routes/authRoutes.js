const express = require('express');
const router = express.Router();
const { registerUser, loginUser, refreshToken, logoutUser } = require('../controllers/authController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { authRateLimiter } = require('../middleware/securityMiddleware');

router.post('/register', protect, authorize('admin'), registerUser);
router.post('/login', authRateLimiter, loginUser);
router.post('/refresh', authRateLimiter, refreshToken);
router.post('/logout', logoutUser);

module.exports = router;
