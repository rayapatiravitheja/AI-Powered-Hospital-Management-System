const queue = require('../utils/QueueProvider');
const Patient = require('../models/Patient');

// @desc    Get the current priority queue
// @route   GET /api/queue
exports.getQueue = async (req, res) => {
    try {
        const waiting = await queue.list();
        const consulting = await Patient.find({ status: 'In-Consultation' });
        res.json({ waiting, consulting });
    } catch (err) {
        res.status(500).json({ message: err.message });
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
