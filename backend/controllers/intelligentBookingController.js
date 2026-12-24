const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const axios = require('axios');
const { ML_SERVICE_URL } = require('../config/default');

const Settings = require('../models/Settings');

// Helper to generate unique PID
const generatePID = async () => {
    const todayStr = new Date().toISOString().split('T')[0];
    let settings = await Settings.findOne();
    if (!settings) {
        settings = new Settings({ today: todayStr, lastPatientNumber: 1000 });
    }
    settings.lastPatientNumber += 1;
    const pid = `PID-${String(settings.lastPatientNumber).padStart(6, '0')}`;
    await settings.save();
    return pid;
};

exports.registerAndBookIntelligent = async (req, res) => {
    try {
        const {
            name, age, gender, contact, email, address, symptoms
        } = req.body;

        const todayStr = new Date().toISOString().split('T')[0];
        let settings = await Settings.findOne();
        if (!settings) {
            settings = new Settings({ lastToken: 0, today: todayStr, lastPatientNumber: 1000 });
        } else if (settings.today !== todayStr) {
            settings.lastToken = 0;
            settings.today = todayStr;
        }

        // 1. Generate PID and Register Patient
        const pid = await generatePID();

        // Check if patient already exists by contact
        let patient = await Patient.findOne({ contact });
        if (!patient) {
            patient = new Patient({
                name, age, gender, contact, email, address,
                patientId: pid
            });
            await patient.save();
        }

        // 2. Call AI Service for Department and Triage
        let predictedDept = 'General Medicine';
        let triageLevel = 'Green';

        try {
            const aiRes = await axios.post(`${ML_SERVICE_URL}/predict`, {
                symptoms: Array.isArray(symptoms) ? symptoms : [symptoms],
                age: age || 30
            });
            predictedDept = aiRes.data.recommendedDepartment || predictedDept;
            const sev = aiRes.data.severityClass;
            triageLevel = sev === 'Critical' ? 'Red' : (sev === 'High' ? 'Yellow' : 'Green');
        } catch (aiErr) {
            console.error('AI Service unreachable, using defaults');
        }

        // 3. Find Available Doctors in Department & Pick Least Load
        const doctors = await Doctor.find({
            specialization: { $regex: new RegExp(predictedDept, 'i') },
            availability: true
        });

        if (doctors.length === 0) {
            // Fallback to any available doctor if department specific not found
            const fallbackDoctor = await Doctor.findOne({ availability: true });
            if (!fallbackDoctor) return res.status(404).json({ message: 'No doctors available currently' });
            doctors.push(fallbackDoctor);
        }

        // Check load for today
        const doctorLoads = await Promise.all(doctors.map(async (doc) => {
            const load = await Appointment.countDocuments({
                doctor: doc._id,
                date: todayStr,
                status: 'Waiting'
            });
            return { doc, load };
        }));

        // Sort by load
        doctorLoads.sort((a, b) => a.load - b.load);
        const selectedDoctor = doctorLoads[0].doc;

        // 4. Generate Token & Slot
        settings.lastToken += 1;
        const tokenNumber = settings.lastToken;
        await settings.save();

        // Simple Slot Generation (Next available 15m slot or specific if provided)
        // For this intelligent flow, we auto-assign the "Next Available" for that doctor
        const lastAppt = await Appointment.findOne({
            doctor: selectedDoctor._id,
            date: todayStr
        }).sort({ startTime: -1 });

        let startTime = "09:00";
        if (lastAppt) {
            const [h, m] = lastAppt.startTime.split(':').map(Number);
            const nextM = m + 15;
            const nextH = h + Math.floor(nextM / 60);
            startTime = `${nextH.toString().padStart(2, '0')}:${(nextM % 60).toString().padStart(2, '0')}`;
        }

        const endTimeParts = startTime.split(':').map(Number);
        const endM = endTimeParts[1] + 15;
        const endTime = `${(endTimeParts[0] + Math.floor(endM / 60)).toString().padStart(2, '0')}:${(endM % 60).toString().padStart(2, '0')}`;

        // 5. Update Patient with current Token and Create Appointment
        patient.tokenNumber = tokenNumber;
        await patient.save();

        const appointment = new Appointment({
            patient: patient._id,
            patientName: patient.name,
            patientContact: patient.contact,
            doctor: selectedDoctor._id,
            department: predictedDept,
            date: todayStr,
            startTime,
            endTime,
            reason: symptoms,
            tokenNumber,
            triageLevel,
            priority: triageLevel === 'Red',
            status: 'Waiting'
        });

        await appointment.save();

        // Push to priority queue for real-time visibility
        const queue = require('../utils/QueueProvider');
        patient.severityScore = triageLevel === 'Red' ? 100 : (triageLevel === 'Yellow' ? 50 : 10);
        await queue.push(patient);

        // Emit socket event
        try {
            const io = require('../socket').getIO();
            io.emit('queue_updated', { action: 'register', patient });
        } catch (e) {
            console.error('Socket error:', e);
        }

        // 6. Return Response
        res.status(201).json({
            message: 'Intelligent booking successful',
            patient: {
                name: patient.name,
                pid: patient.patientId
            },
            appointment: {
                doctorName: selectedDoctor.name,
                department: predictedDept,
                timeSlot: `${startTime} - ${endTime}`,
                tokenNumber,
                triageLevel,
                queuePosition: doctorLoads[0].load + 1
            }
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: err.message });
    }
};
