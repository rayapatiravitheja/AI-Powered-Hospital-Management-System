const express = require('express');
const router = express.Router();
const { getQueue, processNext, completeConsultation, getWaitStats } = require('../controllers/queueController');

const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', getQueue);
router.get('/stats', getWaitStats);
router.post('/next', protect, authorize('doctor', 'admin', 'receptionist'), processNext);
router.post('/complete/:id', protect, authorize('doctor', 'admin', 'receptionist'), completeConsultation);

module.exports = router;
