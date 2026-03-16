const Patient = require('../models/Patient');
const isValidMongoId = (value = '') => /^[a-fA-F0-9]{24}$/.test(String(value));

// @desc    Get patients eligible for AI follow-up
// @route   GET /api/patients/follow-up/eligible
exports.getEligiblePatients = async (req, res) => {
    try {
        // For simulation, we show patients with 'Completed' status who aren't yet handled
        const patients = await Patient.find({
            status: 'Completed',
            'followUp.status': { $in: ['None', 'Scheduled'] }
        }).sort({ consultationCompletedAt: -1 }).limit(20);

        res.json(patients);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc    Simulate sending AI Check-in
// @route   POST /api/patients/:id/follow-up/send
exports.sendFollowUp = async (req, res) => {
    try {
        if (!isValidMongoId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid patient ID' });
        }

        const patient = await Patient.findById(req.params.id);
        if (!patient) return res.status(404).json({ message: 'Patient not found' });

        patient.followUp.status = 'Sent';
        patient.followUp.lastSent = new Date();
        await patient.save();

        res.json({
            message: `AI Follow-up check-in automated for ${patient.name}`,
            patient: patient
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc    Simulate receiving patient response and assessing via AI
// @route   POST /api/patients/:id/follow-up/respond
exports.recordResponse = async (req, res) => {
    try {
        if (!isValidMongoId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid patient ID' });
        }

        const { response } = req.body; // 'Improving', 'Stable', 'Worsening', 'Critical'
        const patient = await Patient.findById(req.params.id);
        if (!patient) return res.status(404).json({ message: 'Patient not found' });

        patient.followUp.patientResponse = response || 'Stable';
        patient.followUp.status = 'Responded';
        patient.followUp.lastResponseDate = new Date();

        // AI assessment of the response logic
        if (response === 'Worsening' || response === 'Critical') {
            patient.followUp.status = 'Flagged';
            const urgencyPrefix = response === 'Critical' ? '🚨 CRITICAL ALERT:' : '⚠️ CLINICAL WARNING:';
            patient.followUp.aiAssessment = `${urgencyPrefix} Patient reported status as "${response}". Previous Triage: ${patient.priority} (${patient.severityScore}% Risk). Immediate re-evaluation required.`;
        } else {
            patient.followUp.aiAssessment = `✨ RECOVERY POSITIVE: Patient is "${response}". Symptoms appearing to resolve. Recommendation: Continue prescribed regime.`;
        }

        await patient.save();
        res.json(patient.followUp);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc    Get all flagged patients for clinical review
// @route   GET /api/patients/follow-up/flagged
exports.getFlaggedPatients = async (req, res) => {
    try {
        const flagged = await Patient.find({
            'followUp.status': 'Flagged'
        }).sort({ lastResponseDate: -1 });
        res.json(flagged);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
