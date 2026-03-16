const express = require('express');
const router = express.Router();
const { getSymptomRecommendations, getTriagePrediction } = require('../controllers/recommendationController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/symptoms', protect, getSymptomRecommendations);
router.post('/triage', protect, getTriagePrediction);

module.exports = router;
