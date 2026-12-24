const Bill = require('../models/Bill');
const Patient = require('../models/Patient');
const Medicine = require('../models/Medicine');
const axios = require('axios');
const { ML_SERVICE_URL } = require('../config/default');

exports.getAnalytics = async (req, res) => {
    try {
        // 1. Revenue Analytics (Last 7 days)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const revenueData = await Bill.aggregate([
            { $match: { status: 'Paid', dateGenerated: { $gte: sevenDaysAgo } } },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$dateGenerated" } },
                    total: { $sum: "$totalAmount" }
                }
            },
            { $sort: { "_id": 1 } }
        ]);

        // 2. Patient Load (Last 7 days)
        const patientData = await Patient.aggregate([
            { $match: { admittedAt: { $gte: sevenDaysAgo } } },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$admittedAt" } },
                    count: { $sum: 1 }
                }
            },
            { $sort: { "_id": 1 } }
        ]);

        // 3. Stock Alerts
        const lowStock = await Medicine.find({
            $expr: { $lte: ["$stock", "$minStockLevel"] }
        }).limit(5);

        // 4. Department Distribution (Dummy specialty distribution based on specialization)
        // Since we don't have a specialty field in Patient, we'll just show status distribution
        const statusDist = await Patient.aggregate([
            { $group: { _id: "$status", value: { $sum: 1 } } }
        ]);

        res.json({
            revenue: revenueData,
            patients: patientData,
            lowStock,
            statusDist
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getPeakHours = async (req, res) => {
    try {
        const peakData = await Patient.aggregate([
            {
                $project: {
                    hour: { $hour: "$admittedAt" }
                }
            },
            {
                $group: {
                    _id: "$hour",
                    count: { $sum: 1 }
                }
            },
            { $sort: { "_id": 1 } }
        ]);

        // Map 0-23 to readable 12h format if needed or return raw
        res.json(peakData);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getInventoryForecast = async (req, res) => {
    try {
        // 1. Get current active patients (Waiting/In-Consultation)
        const patients = await Patient.find({ status: { $in: ['Waiting', 'In-Consultation'] } });

        if (patients.length === 0) {
            return res.json([]);
        }

        // 2. Extract symptoms
        const allSymptoms = patients.flatMap(p => p.symptoms);
        const uniqueSymptoms = [...new Set(allSymptoms.map(s => s.toLowerCase()))];

        if (uniqueSymptoms.length === 0) return res.json([]);

        // 3. Call AI Service for demand mapping
        const mlRes = await axios.post(`${ML_SERVICE_URL}/recommend`, { symptoms: uniqueSymptoms });
        const recommendations = mlRes.data?.recommendations || (Array.isArray(mlRes.data) ? mlRes.data : []);
        const predictedMeds = recommendations.filter(r => r.type === 'medicine');

        // 4. Correlate with Inventory
        const shortages = [];
        for (const med of predictedMeds) {
            const inv = await Medicine.findOne({
                name: new RegExp(med.description.split(' ')[0], 'i') // Partial match for name
            });

            if (inv && inv.stock <= (inv.minStockLevel + 5)) {
                shortages.push({
                    id: inv._id,
                    name: inv.name,
                    stock: inv.stock,
                    minLevel: inv.minStockLevel,
                    priority: inv.stock <= inv.minStockLevel ? 'CRITICAL' : 'WARNING',
                    demandSource: 'Current Queue Symptoms'
                });
            }
        }

        // Deduplicate and Sort
        const uniqueShortages = Array.from(new Map(shortages.map(s => [s.id.toString(), s])).values());
        res.json(uniqueShortages.sort((a, b) => a.stock - b.stock));

    } catch (err) {
        console.error('Forecast Error:', err.message);
        res.status(500).json({ message: 'Forecasting service temporary offline' });
    }
};
