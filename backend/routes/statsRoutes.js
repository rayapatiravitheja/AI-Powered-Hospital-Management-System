const express = require('express');
const router = express.Router();
const { getAnalytics, getPeakHours, getInventoryForecast } = require('../controllers/statsController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/analytics', protect, authorize('admin'), getAnalytics);
router.get('/peak-hours', protect, authorize('admin'), getPeakHours);
router.get('/forecast', protect, authorize('admin', 'pharmacist'), getInventoryForecast);

module.exports = router;
