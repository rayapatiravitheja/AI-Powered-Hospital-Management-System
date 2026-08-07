const Medicine = require('../models/Medicine');
const Facility = require('../models/Facility');
const symptomRecommendations = require('../data/symptomRecommendations');

const normalize = (text = '') => String(text).toLowerCase().trim();

const matchSymptoms = (inputSymptoms = []) => {
    const normalizedInputs = inputSymptoms.map(normalize).filter(Boolean);
    return symptomRecommendations.filter((entry) => {
        const key = normalize(entry.symptom);
        return normalizedInputs.some((input) => input.includes(key) || key.includes(input));
    });
};

const findMedicinePrice = async (name) => {
    const exact = await Medicine.findOne({ name: new RegExp(`^${name}$`, 'i') }).select('name price');
    if (exact) {
        return { name: exact.name, unitPrice: exact.price || 0 };
    }

    const partial = await Medicine.findOne({ name: new RegExp(name, 'i') }).select('name price');
    if (partial) {
        return { name: partial.name, unitPrice: partial.price || 0 };
    }

    return { name, unitPrice: 0 };
};

const findFacilityPrice = async (name) => {
    const exact = await Facility.findOne({ name: new RegExp(`^${name}$`, 'i') }).select('name price');
    if (exact) {
        return { name: exact.name, unitPrice: exact.price || 0 };
    }

    const partial = await Facility.findOne({ name: new RegExp(name, 'i') }).select('name price');
    if (partial) {
        return { name: partial.name, unitPrice: partial.price || 0 };
    }

    return { name, unitPrice: 0 };
};

const axios = require('axios');
const { ML_SERVICE_URL } = require('../config/default');

// @desc    Recommendation based on symptoms (Static mapping + AI Expert)
// @route   POST /api/recommendations/symptoms
exports.getSymptomRecommendations = async (req, res) => {
    try {
        const symptoms = Array.isArray(req.body?.symptoms) ? req.body.symptoms : [];
        const lang = req.body?.lang || 'en';
        if (symptoms.length === 0) return res.json([]);

        // 1. Static Mapping from Knowledge Base
        const matched = matchSymptoms(symptoms);
        let rawSuggestions = matched.flatMap(entry => {
            const meds = (entry.medicines || []).map(m => ({ description: m, type: 'medicine' }));
            const facs = (entry.facilities || []).map(f => ({ description: f, type: 'facility' }));
            return [...meds, ...facs];
        });

        // 2. AI Expert Recommendations from ML Service
        let mlResponseMetadata = null;
        try {
            const mlRes = await axios.post(`${ML_SERVICE_URL}/recommend`, { symptoms, lang });
            if (mlRes.data?.recommendations) {
                rawSuggestions = [...rawSuggestions, ...mlRes.data.recommendations];
                mlResponseMetadata = mlRes.data;
            } else if (Array.isArray(mlRes.data)) {
                rawSuggestions = [...rawSuggestions, ...mlRes.data];
            }
        } catch (mlErr) {
            console.error('ML Recommendation Error:', mlErr.message);
        }

        // 3. Deduplicate by Description
        const uniqueMap = new Map();
        rawSuggestions.forEach(item => {
            const key = normalize(item.description);
            if (!uniqueMap.has(key)) uniqueMap.set(key, item);
        });

        // 4. Enrich with real-time pricing from Database
        const enrichedItems = await Promise.all(
            Array.from(uniqueMap.values()).map(async (item) => {
                if (item.type === 'instruction') {
                    return { ...item, unitPrice: 0 };
                }

                let priceData;
                if (item.type === 'medicine') {
                    priceData = await findMedicinePrice(item.description);
                } else {
                    priceData = await findFacilityPrice(item.description);
                }

                return {
                    description: priceData.name || item.description,
                    unitPrice: priceData.unitPrice || 0,
                    type: item.type
                };
            })
        );

        return res.json({
            items: enrichedItems,
            metadata: mlResponseMetadata
        });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};
// @desc    Triage prediction via ML Service proxy
// @route   POST /api/recommendations/triage
exports.getTriagePrediction = async (req, res) => {
    try {
        const { symptoms, age, lang } = req.body;
        const mlRes = await axios.post(`${ML_SERVICE_URL}/predict`, { symptoms, age: age || 30, lang: lang || 'en' });
        return res.json(mlRes.data);
    } catch (err) {
        console.error('ML Triage Error:', err.message);
        return res.status(500).json({ message: 'Triage service unavailable' });
    }
};

// @desc    AI Medical Report Analyzer (Phase 2)
// @route   POST /api/recommendations/analyze-report
exports.analyzeReport = async (req, res) => {
    try {
        const { reportText, structuredData } = req.body;
        const mlRes = await axios.post(`${ML_SERVICE_URL}/analyze-report`, { reportText, structuredData });
        return res.json(mlRes.data);
    } catch (err) {
        console.error('ML Report Analyzer Error:', err.message);
        return res.status(500).json({ message: 'Medical Report Analyzer service unavailable' });
    }
};

// @desc    Medical Knowledge Assistant / RAG (Phase 2)
// @route   POST /api/recommendations/medical-rag
exports.queryMedicalRAG = async (req, res) => {
    try {
        const { query } = req.body;
        const mlRes = await axios.post(`${ML_SERVICE_URL}/medical-rag`, { query });
        return res.json(mlRes.data);
    } catch (err) {
        console.error('Medical RAG Error:', err.message);
        return res.status(500).json({ message: 'Medical Knowledge RAG service unavailable' });
    }
};

// @desc    AI Doctor Copilot Assistance (Phase 2)
// @route   POST /api/recommendations/copilot
exports.getDoctorCopilot = async (req, res) => {
    try {
        const { symptoms, vitals, patientId } = req.body;
        const mlRes = await axios.post(`${ML_SERVICE_URL}/doctor-copilot`, { symptoms, vitals, patientId });
        return res.json(mlRes.data);
    } catch (err) {
        console.error('Doctor Copilot Error:', err.message);
        return res.status(500).json({ message: 'Doctor Copilot service unavailable' });
    }
};

