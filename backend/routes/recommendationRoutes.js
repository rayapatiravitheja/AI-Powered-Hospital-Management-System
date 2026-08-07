const express = require('express');
const router = express.Router();
const { 
    getSymptomRecommendations, 
    getTriagePrediction,
    analyzeReport,
    queryMedicalRAG,
    getDoctorCopilot 
} = require('../controllers/recommendationController');
const { protect } = require('../middleware/authMiddleware');

router.post('/symptoms', protect, getSymptomRecommendations);
router.post('/triage', protect, getTriagePrediction);
router.post('/analyze-report', protect, analyzeReport);
router.post('/medical-rag', protect, queryMedicalRAG);
router.post('/copilot', protect, getDoctorCopilot);

module.exports = router;

