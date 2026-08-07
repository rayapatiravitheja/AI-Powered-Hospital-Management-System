const queue = require('../utils/QueueProvider');
const Patient = require('../models/Patient');

// Calculate AI Estimated Wait Time (Smart Queue 2.0)
const calculateAIEstimatedWaitTime = (positionIndex, severityCategory = 'Normal', avgConsultTimeMins = 12) => {
    // Base wait time = position * avg consult time per patient
    let baseMins = positionIndex * avgConsultTimeMins;

    // Severity weighting reduces delay for critical cases
    if (severityCategory === 'Emergency') {
        baseMins = Math.max(2, Math.round(baseMins * 0.2));
    } else if (severityCategory === 'Urgent') {
        baseMins = Math.round(baseMins * 0.6);
    }

    return baseMins;
};

// @desc    Get the current priority queue with AI wait time predictions
// @route   GET /api/queue
exports.getQueue = async (req, res) => {
    try {
        const waitingRaw = await queue.list();
        const waiting = waitingRaw.map((patient, index) => {
            const patientObj = patient.toObject ? patient.toObject() : patient;
            return {
                ...patientObj,
                queuePosition: index + 1,
                estimatedWaitMins: calculateAIEstimatedWaitTime(index, patient.triageCategory || patient.priority)
            };
        });

        const consulting = await Patient.find({ status: 'In-Consultation' });
        res.json({ waiting, consulting, totalWaiting: waiting.length });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc    Trigger Hospital Emergency Alert System
// @route   POST /api/queue/emergency-alert
exports.triggerEmergencyAlert = async (req, res) => {
    try {
        const { patientId, department, roomNumber, notes } = req.body;
        const patient = patientId ? await Patient.findById(patientId) : null;

        if (patient) {
            patient.triageCategory = 'Emergency';
            patient.severityScore = 95;
            patient.status = 'Waiting';
            await patient.save();
            await queue.push(patient);
        }

        const alertData = {
            alertId: `EMG-${Date.now()}`,
            timestamp: new Date(),
            department: department || 'Emergency & Critical Care',
            roomNumber: roomNumber || 'ER-Bay-1',
            notes: notes || 'Immediate Doctor Assistance Required',
            patient: patient || null
        };

        try {
            const io = require('../socket').getIO();
            io.emit('emergency_alert', alertData);
            io.emit('queue_updated', { action: 'emergency_escalation', alert: alertData });
        } catch (e) {
            console.error('Socket Alert Error:', e);
        }

        res.json({ success: true, message: '🚨 Emergency Alert Broadcasted to Hospital System', alert: alertData });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Helper sync
exports.syncQueueWithDB = async () => {
    try {
        const activePatients = await Patient.find({ status: 'Waiting' });
        for (const p of activePatients) {
            await queue.push(p);
        }
        console.log(`Queue synced with ${activePatients.length} patients.`);
    } catch (err) {
        console.error('Queue sync error:', err);
    }
};



// @desc    Proceed with the next patient (start consultation)
// @route   POST /api/queue/next
exports.processNext = async (req, res) => {
    try {
        const nextPatient = await queue.pop();
        if (!nextPatient) {
            return res.status(404).json({ message: 'No patients in queue' });
        }

        // Update patient status in DB
        await Patient.findByIdAndUpdate(nextPatient._id || nextPatient.id, {
            status: 'In-Consultation',
            consultationStartedAt: new Date()
        });

        // Emit socket events
        try {
            const io = require('../socket').getIO();
            io.emit('queue_updated', { action: 'next', patient: nextPatient });
            io.emit('call_patient', nextPatient);
        } catch (e) { console.error(e); }

        res.json({ message: 'Patient called for consultation', patient: nextPatient });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc    Complete consultation
// @route   POST /api/queue/complete/:id
exports.completeConsultation = async (req, res) => {
    try {
        const patient = await Patient.findByIdAndUpdate(req.params.id, {
            status: 'Completed',
            consultationCompletedAt: new Date()
        }, { new: true });

        // Emit socket event
        try {
            const io = require('../socket').getIO();
            io.emit('queue_updated', { action: 'complete', patient });
        } catch (e) { console.error(e); }

        res.json({ message: 'Consultation completed', patient });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc    Get wait stats
// @route   GET /api/queue/stats
exports.getWaitStats = async (req, res) => {
    try {
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date();
        endOfDay.setHours(23, 59, 59, 999);

        const startedToday = await Patient.find({
            consultationStartedAt: { $gte: startOfDay, $lte: endOfDay },
            admittedAt: { $exists: true }
        }).select('consultationStartedAt admittedAt');

        const completedToday = await Patient.countDocuments({
            status: 'Completed',
            consultationCompletedAt: { $gte: startOfDay, $lte: endOfDay }
        });

        let avgWait = 0;
        if (startedToday.length > 0) {
            const totalWait = startedToday.reduce((acc, p) => {
                const waitTime = (p.consultationStartedAt - p.admittedAt) / (1000 * 60); // minutes
                return acc + waitTime;
            }, 0);
            avgWait = totalWait / startedToday.length;
        }

        const waiting = await queue.list();

        res.json({
            waitingCount: waiting.length,
            avgWaitTime: Math.round(avgWait),
            completedToday
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Helper sync
exports.syncQueueWithDB = async () => {
    try {
        const activePatients = await Patient.find({ status: 'Waiting' });
        for (const p of activePatients) {
            await queue.push(p);
        }
        console.log(`Queue synced with ${activePatients.length} patients.`);
    } catch (err) {
        console.error('Queue sync error:', err);
    }
};
