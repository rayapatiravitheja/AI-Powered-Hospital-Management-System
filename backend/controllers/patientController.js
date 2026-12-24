const Patient = require('../models/Patient');
const Settings = require('../models/Settings');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const queue = require('../utils/QueueProvider');
const { logAudit } = require('./auditController');

const axios = require('axios');
const { ML_SERVICE_URL } = require('../config/default');

const parsePositiveInt = (value, fallback) => {
    const parsed = Number.parseInt(value, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const escapeRegex = (value = '') => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const isValidMongoId = (value = '') => /^[a-fA-F0-9]{24}$/.test(String(value));



// @desc    Register a new patient
// @route   POST /api/patients
exports.registerPatient = async (req, res) => {
    try {
        const { name, age, gender, contact, symptoms, vitals, isEmergency } = req.body;


        // Get & Increment Token
        const todayStr = new Date().toISOString().split('T')[0];
        let settings = await Settings.findOne();

        if (!settings) {
            settings = new Settings({ lastToken: 0, today: todayStr, lastPatientNumber: 1000 });
        } else if (settings.today !== todayStr) {
            settings.lastToken = 0;
            settings.today = todayStr;
        }

        settings.lastToken += 1;
        const tokenNumber = settings.lastToken;

        if (!Number.isFinite(settings.lastPatientNumber)) {
            settings.lastPatientNumber = 1000;
        }
        settings.lastPatientNumber += 1;
        const patientId = `PID-${String(settings.lastPatientNumber).padStart(6, '0')}`;

        // Logic for Doctor Assignment (AI-Driven)
        let recDept = '';
        let mlData = { severityClass: 'Low', severityScore: 20, insights: [] };
        if (isEmergency) {
            mlData = { severityClass: 'Critical', severityScore: 999, insights: ['Manual Emergency Priority Assigned'] };
        } else {
            try {
                const mlResponse = await axios.post(`${ML_SERVICE_URL}/predict`, { age, symptoms, vitals });
                const { severityClass, severityScore, insights, recommendedDepartment } = mlResponse.data;
                mlData = { severityClass, severityScore, insights };
                recDept = recommendedDepartment || '';
            } catch (mlErr) {
                console.error('ML Service Error:', mlErr.message);
                if (age > 65 || (vitals && (vitals.heartRate > 100 || vitals.temperature > 38.5))) {
                    mlData = { severityClass: 'High', severityScore: 80, insights: ['Fallback triage logic'] };
                }
            }
        }

        let availableDoctors = [];
        if (recDept) {
            availableDoctors = await Doctor.find({
                availability: true,
                specialization: { $regex: new RegExp(escapeRegex(recDept), 'i') }
            }).sort({ name: 1 });
        }

        if (availableDoctors.length === 0) {
            availableDoctors = await Doctor.find({ availability: true }).sort({ name: 1 });
        }

        let selectedDoctor = null;
        if (availableDoctors.length > 0) {
            // AI-Intelligent Load Balancing: Find doctor with the minimum active patient queue
            let minLoad = Infinity;
            
            for (const doc of availableDoctors) {
                // Check how many active patients this doctor is currently handling
                const currentLoad = await Patient.countDocuments({
                    assignedDoctor: doc._id,
                    status: { $in: ['Waiting', 'In-Consultation'] }
                });
                
                if (currentLoad < minLoad) {
                    minLoad = currentLoad;
                    selectedDoctor = doc;
                }
            }
        }

        await settings.save();

        const patient = new Patient({
            name,
            age,
            gender,
            contact,
            symptoms,
            vitals,
            tokenNumber, // Dept-formatted token
            patientId,
            isEmergency: !!isEmergency,
            priority: mlData.severityClass,
            severityScore: mlData.severityScore,
            aiInsights: mlData.insights,
            recommendedDepartment: recDept,
            assignedDoctor: selectedDoctor?._id || null,
            assignedDoctorName: selectedDoctor?.name || '',
            assignedDoctorRoom: selectedDoctor?.roomNumber || ''
        });

        await patient.save();

        const appointment = new Appointment({
            patient: patient._id,
            patientName: patient.name,
            patientContact: patient.contact,
            doctor: selectedDoctor?._id,
            department: recDept || 'General Medicine',
            date: todayStr,
            startTime: new Date().toTimeString().slice(0, 5),
            endTime: new Date(Date.now() + 15 * 60000).toTimeString().slice(0, 5),
            reason: Array.isArray(symptoms) ? symptoms.join(', ') : symptoms,
            tokenNumber,
            triageLevel: mlData.severityClass === 'Critical' ? 'Red' : (mlData.severityClass === 'High' ? 'Yellow' : 'Green'),
            priority: mlData.severityClass === 'Critical' || mlData.severityClass === 'High',
            status: 'Waiting'
        });
        await appointment.save();

        // Push to priority queue
        await queue.push(patient);

        // Emit socket event
        try {
            const io = require('../socket').getIO();
            io.emit('queue_updated', { action: 'register', patient });
        } catch (e) {
            console.error('Socket error:', e);
        }

        res.status(201).json(patient);

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc    Get all patients
// @route   GET /api/patients
exports.getAllPatients = async (req, res) => {
    try {
        const page = parsePositiveInt(req.query.page, 1);
        const limit = Math.min(parsePositiveInt(req.query.limit, 25), 100);
        const skip = (page - 1) * limit;

        const query = {};

        if (req.query.status) {
            query.status = req.query.status;
        }

        if (req.query.priority) {
            query.priority = req.query.priority;
        }

        if (req.query.search) {
            const searchRegex = new RegExp(escapeRegex(req.query.search), 'i');
            query.$or = [
                { name: searchRegex },
                { contact: searchRegex }
            ];
        }

        if (req.query.token) {
            query.tokenNumber = req.query.token;
        }

        const [patients, total] = await Promise.all([
            Patient.find(query)
                .sort({ admittedAt: -1, severityScore: -1 })
                .skip(skip)
                .limit(limit),
            Patient.countDocuments(query)
        ]);

        res.json({
            data: patients,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit) || 1
            }
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc    Get patient by ID
// @route   GET /api/patients/:id
exports.getPatientById = async (req, res) => {
    try {
        if (!isValidMongoId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid patient ID' });
        }

        const patient = await Patient.findById(req.params.id);
        if (!patient) return res.status(404).json({ message: 'Patient not found' });
        res.json(patient);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc    Add medical visit record
// @route   POST /api/patients/:id/visits
exports.addVisit = async (req, res) => {
    try {
        if (!isValidMongoId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid patient ID' });
        }

        const patient = await Patient.findById(req.params.id);
        if (!patient) {
            return res.status(404).json({ message: 'Patient not found' });
        }

        // --- AI Drug Interaction & Allergy Safety Check ---
        const historyMeds = (patient.visits || []).flatMap(v => v.medicines || []);
        const newMeds = req.body.medicines || [];
        const patientAllergies = (patient.visits || []).flatMap(v => v.allergies || []).map(a => String(a).toLowerCase());
        const alerts = [];

        // Interaction Knowledge Base (Mock)
        const interactions = {
            'aspirin': 'warfarin',
            'ibuprofen': 'warfarin',
            'sildenafil': 'nitroglycerin',
            'lisinopril': 'potassium'
        };

        newMeds.forEach(med => {
            const mLow = String(med).toLowerCase();

            // Interaction Check
            historyMeds.forEach(hMed => {
                const hLow = String(hMed).toLowerCase();
                if (interactions[mLow] === hLow || interactions[hLow] === mLow) {
                    alerts.push(`DRUG INTERACTION: ${med} may interact with existing medication ${hMed}.`);
                }
            });

            // Allergy Check
            if (patientAllergies.some(a => mLow.includes(a) || a.includes(mLow))) {
                alerts.push(`ALLERGY ALERT: Patient may be allergic to ${med} based on history.`);
            }
        });

        const newVisit = {
            doctor: req.body.doctor,
            department: req.body.department,
            diagnosis: req.body.diagnosis,
            symptoms: req.body.symptoms || [],
            medicines: req.body.medicines || [],
            allergies: req.body.allergies || [],
            labReports: req.body.labReports || [],
            notes: req.body.notes || '',
            source: req.body.source || 'manual',
            createdBy: {
                userId: req.user?.id || null,
                role: req.user?.role || ''
            },
            visitDate: req.body.visitDate || new Date()
        };

        patient.visits.push(newVisit);
        await patient.save();

        const savedVisit = patient.visits[patient.visits.length - 1];

        // Audit log: new visit created
        await logAudit({
            patientId: patient._id,
            visitId: savedVisit._id,
            action: 'CREATE_VISIT',
            req,
            changes: {
                diagnosis: newVisit.diagnosis,
                medicines: newVisit.medicines,
                doctor: newVisit.doctor,
                department: newVisit.department
            }
        });

        res.status(201).json({
            ...savedVisit.toObject(),
            safetyAlerts: alerts
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc    Get patient visit records
// @route   GET /api/patients/:id/visits
exports.getPatientVisits = async (req, res) => {
    try {
        if (!isValidMongoId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid patient ID' });
        }

        const patient = await Patient.findById(req.params.id).select('name tokenNumber visits');
        if (!patient) {
            return res.status(404).json({ message: 'Patient not found' });
        }

        const sortedVisits = [...patient.visits].sort((a, b) => new Date(b.visitDate) - new Date(a.visitDate));

        res.json({
            patientId: patient._id,
            name: patient.name,
            tokenNumber: patient.tokenNumber,
            visits: sortedVisits
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
// @desc    Get patient by Token Number
// @route   GET /api/patients/token/:token
exports.getPatientByToken = async (req, res) => {
    try {
        const patient = await Patient.findOne({
            tokenNumber: req.params.token,
            status: { $ne: 'Completed' }
        }).sort({ admittedAt: -1 });

        if (!patient) return res.status(404).json({ message: 'Active token not found' });
        res.json(patient);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc    Delete patient

// @route   DELETE /api/patients/:id
exports.deletePatient = async (req, res) => {
    try {
        if (!isValidMongoId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid patient ID' });
        }

        const patient = await Patient.findByIdAndDelete(req.params.id);
        if (!patient) return res.status(404).json({ message: 'Patient not found' });

        // Re-sync queue from DB to reflect the removal
        const { syncQueueWithDB } = require('./queueController');
        syncQueueWithDB();

        try {
            const io = require('../socket').getIO();
            io.emit('queue_updated', { action: 'delete' });
        } catch (e) {
            console.error(e);
        }

        res.json({ message: 'Patient removed from records and queue' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc    Manage Patient Login (Search by name & contact)
// @route   POST /api/patients/login
exports.patientLogin = async (req, res) => {
    try {
        const { name, contact } = req.body;
        if (!name || !contact) {
            return res.status(400).json({ message: 'Name and contact are required' });
        }

        const patient = await Patient.findOne({
            name: { $regex: new RegExp(`^${escapeRegex(name)}$`, 'i') },
            contact: contact
        });

        if (!patient) {
            return res.status(404).json({ message: 'Patient profile not found. Please register or check details.' });
        }

        return res.json(patient);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// @desc    Get prescriptions for a patient (detailed history)
// @route   GET /api/patients/:id/prescriptions
exports.getPatientPrescriptions = async (req, res) => {
    try {
        if (!isValidMongoId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid patient ID' });
        }

        const patient = await Patient.findById(req.params.id);
        if (!patient) return res.status(404).json({ message: 'Patient not found' });

        const history = patient.visits.map(v => ({
            id: v._id,
            date: v.visitDate,
            doctor: v.doctor,
            department: v.department,
            diagnosis: v.diagnosis,
            medicines: v.medicines,
            notes: v.notes
        })).sort((a, b) => new Date(b.date) - new Date(a.date));

        return res.json(history);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// @desc    Export Patient in HL7 FHIR R4 Standard Format (Phase 5 Enterprise Integration)
// @route   GET /api/patients/:id/fhir
exports.exportFHIRPatient = async (req, res) => {
    try {
        if (!isValidMongoId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid patient ID' });
        }

        const patient = await Patient.findById(req.params.id);
        if (!patient) return res.status(404).json({ message: 'Patient not found' });

        const fhirPatient = {
            resourceType: "Patient",
            id: patient._id.toString(),
            identifier: [
                {
                    use: "official",
                    system: "http://hqms.sanjeevani.ai/patient-ids",
                    value: patient.patientId || patient._id.toString()
                }
            ],
            active: true,
            name: [
                {
                    use: "official",
                    text: patient.name
                }
            ],
            telecom: [
                {
                    system: "phone",
                    value: patient.contact || "N/A",
                    use: "mobile"
                }
            ],
            gender: (patient.gender || "unknown").toLowerCase(),
            extension: [
                {
                    url: "http://hqms.sanjeevani.ai/fhir/StructureDefinition/patient-age",
                    valueInteger: patient.age || 0
                },
                {
                    url: "http://hqms.sanjeevani.ai/fhir/StructureDefinition/triage-category",
                    valueString: patient.triageCategory || patient.priority || "Normal"
                }
            ],
            managingOrganization: {
                display: "Sanjeevani AI Systems - HQMS Hospital"
            }
        };

        return res.json(fhirPatient);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

