const express = require('express');
const router = express.Router();
const { getQueue, processNext, completeConsultation, getWaitStats, triggerEmergencyAlert } = require('../controllers/queueController');

const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', getQueue);
router.get('/stats', getWaitStats);
router.post('/next', protect, authorize('doctor', 'admin', 'receptionist'), processNext);
router.post('/complete/:id', protect, authorize('doctor', 'admin', 'receptionist'), completeConsultation);
router.post('/emergency-alert', protect, authorize('doctor', 'admin', 'receptionist'), triggerEmergencyAlert);

module.exports = router;
