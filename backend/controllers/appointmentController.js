const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Settings = require('../models/Settings');
const isValidMongoId = (value = '') => /^[a-fA-F0-9]{24}$/.test(String(value));

const DEFAULT_SHIFT_BY_DAY = {
    0: [], // Sunday
    1: [{ start: '10:00', end: '13:00' }, { start: '16:00', end: '19:00' }],
    2: [{ start: '10:00', end: '13:00' }, { start: '16:00', end: '19:00' }],
    3: [{ start: '10:00', end: '13:00' }, { start: '16:00', end: '19:00' }],
    4: [{ start: '10:00', end: '13:00' }, { start: '16:00', end: '19:00' }],
    5: [{ start: '10:00', end: '13:00' }, { start: '16:00', end: '19:00' }],
    6: [{ start: '10:00', end: '13:00' }] // Saturday
};

const parseTimeToMinutes = (time) => {
    const [hours, minutes] = String(time).split(':').map(Number);
    return (hours * 60) + minutes;
};

const minutesToTime = (minutes) => {
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
};

const getShiftsForDate = (dateStr) => {
    const day = new Date(`${dateStr}T00:00:00`).getDay();
    return DEFAULT_SHIFT_BY_DAY[day] || [];
};

const getDoctorShiftsForDate = (doctor, dateStr) => {
    const day = new Date(`${dateStr}T00:00:00`).getDay();
    const customEntry = Array.isArray(doctor.weeklyShifts)
        ? doctor.weeklyShifts.find(entry => Number(entry.dayOfWeek) === day)
        : null;

    if (customEntry) {
        return customEntry.shifts || [];
    }

    return getShiftsForDate(dateStr);
};

const parsePositiveInt = (value, fallback) => {
    const parsed = Number.parseInt(value, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

// @desc    Generate available slots for doctor and date
// @route   GET /api/appointments/slots
exports.getAvailableSlots = async (req, res) => {
    try {
        const { doctorId, date } = req.query;
        const slotMinutes = Math.min(parsePositiveInt(req.query.slotMinutes, 15), 60);

        if (!doctorId || !date) {
            return res.status(400).json({ message: 'doctorId and date are required' });
        }

        const doctor = await Doctor.findById(doctorId);
        if (!doctor) {
            return res.status(404).json({ message: 'Doctor not found' });
        }

        if (!doctor.availability) {
            return res.json({ date, doctorId, slots: [] });
        }

        const shifts = getDoctorShiftsForDate(doctor, date);
        if (shifts.length === 0) {
            return res.json({ date, doctorId, slots: [] });
        }

        const existingAppointments = await Appointment.find({
            doctor: doctorId,
            date,
            status: { $in: ['booked', 'completed'] }
        }).select('startTime');

        const occupied = new Set(existingAppointments.map(a => a.startTime));
        const slots = [];

        shifts.forEach(shift => {
            let cursor = parseTimeToMinutes(shift.start);
            const shiftEnd = parseTimeToMinutes(shift.end);

            while ((cursor + slotMinutes) <= shiftEnd) {
                const startTime = minutesToTime(cursor);
                const endTime = minutesToTime(cursor + slotMinutes);
                if (!occupied.has(startTime)) {
                    slots.push({ startTime, endTime, slotMinutes });
                }
                cursor += slotMinutes;
            }
        });

        return res.json({ date, doctorId, slots });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// @desc    Book appointment
// @route   POST /api/appointments
exports.createAppointment = async (req, res) => {
    try {
        const { doctorId, patientId, patientName, patientContact, reason, date, startTime, slotMinutes } = req.body;
        const normalizedSlot = Math.min(parsePositiveInt(slotMinutes, 15), 60);
        const hasPatientId = Boolean(patientId);

        if (hasPatientId && !isValidMongoId(patientId)) {
            return res.status(400).json({ message: 'Invalid patient ID' });
        }

        const doctor = await Doctor.findById(doctorId);
        if (!doctor) {
            return res.status(404).json({ message: 'Doctor not found' });
        }

        if (!doctor.availability) {
            return res.status(400).json({ message: 'Doctor is not available' });
        }

        const shifts = getDoctorShiftsForDate(doctor, date);
        if (shifts.length === 0) {
            return res.status(400).json({ message: 'Doctor does not have shifts on this day' });
        }

        const startMinute = parseTimeToMinutes(startTime);
        const endMinute = startMinute + normalizedSlot;
        const isInsideShift = shifts.some(shift => {
            const shiftStart = parseTimeToMinutes(shift.start);
            const shiftEnd = parseTimeToMinutes(shift.end);
            return startMinute >= shiftStart && endMinute <= shiftEnd;
        });

        if (!isInsideShift) {
            return res.status(400).json({ message: 'Selected slot is outside doctor shift hours' });
        }

        const endTime = minutesToTime(endMinute);

        const existing = await Appointment.findOne({
            doctor: doctorId,
            date,
            startTime,
            status: { $in: ['booked', 'completed'] }
        });

        if (existing) {
            return res.status(409).json({ message: 'Slot already booked for this doctor' });
        }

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
        await settings.save();

        const deptName = doctor.specialization || 'General Medicine';

        const appointment = await Appointment.create({
            doctor: doctorId,
            patient: hasPatientId ? patientId : null,
            patientName,
            patientContact,
            reason: reason || '',
            date,
            startTime,
            endTime,
            slotMinutes: normalizedSlot,
            department: deptName,
            tokenNumber,
            createdBy: {
                userId: req.user?.id || null,
                role: req.user?.role || ''
            }
        });

        const populated = await appointment.populate('doctor', 'name specialization roomNumber');
        if (date === todayStr) {
            const queue = require('../utils/PriorityQueue');
            // Mock a patient object for the queue if fully registered patient not found
            const patientObj = (hasPatientId ? await Patient.findById(patientId) : null) || {
                _id: appointment.patient || appointment._id,
                name: patientName,
                contact: patientContact,
                tokenNumber,
                priority: 'Low',
                severityScore: 10,
                admittedAt: new Date()
            };
            queue.push(patientObj);

            try {
                const io = require('../socket').getIO();
                io.emit('queue_updated', { action: 'register', patient: patientObj });
            } catch (e) { console.error(e); }
        }

        return res.status(201).json(appointment);
    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({ message: 'Slot conflict detected. Please choose another slot.' });
        }
        return res.status(500).json({ message: err.message });
    }
};

// @desc    Get appointments
// @route   GET /api/appointments
exports.getAppointments = async (req, res) => {
    try {
        const page = parsePositiveInt(req.query.page, 1);
        const limit = Math.min(parsePositiveInt(req.query.limit, 50), 200);
        const skip = (page - 1) * limit;
        const query = {};

        if (req.query.date) {
            query.date = req.query.date;
        }
        if (req.query.doctorId) {
            query.doctor = req.query.doctorId;
        }
        if (req.query.status) {
            query.status = req.query.status;
        }

        const [appointments, total] = await Promise.all([
            Appointment.find(query)
                .populate('doctor', 'name specialization roomNumber')
                .sort({ date: 1, startTime: 1 })
                .skip(skip)
                .limit(limit),
            Appointment.countDocuments(query)
        ]);

        return res.json({
            data: appointments,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit) || 1
            }
        });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// @desc    Update appointment status
// @route   PATCH /api/appointments/:id/status
exports.updateAppointmentStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const allowed = ['booked', 'completed', 'cancelled'];
        if (!allowed.includes(status)) {
            return res.status(400).json({ message: 'Invalid status value' });
        }

        const appointment = await Appointment.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        ).populate('doctor', 'name specialization roomNumber');

        if (!appointment) {
            return res.status(404).json({ message: 'Appointment not found' });
        }

        return res.json(appointment);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};
// @desc    Publicized Booking (Auto-create Patient if not exists)
// @route   POST /api/appointments/public
exports.bookPublicAppointment = async (req, res) => {
    try {
        const { doctorId, name, age, gender, contact, reason, date, startTime, slotMinutes } = req.body;

        // 1. Basic validation
        if (!doctorId || !name || !contact || !date || !startTime) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        // 2. Handle Patient (Find or Create)
        let patient = await Patient.findOne({ contact });
        if (!patient) {
            const todayStr = new Date().toISOString().split('T')[0];
            let settings = await Settings.findOne();
            if (!settings) settings = new Settings({ today: todayStr, lastPatientNumber: 1000 });

            settings.lastPatientNumber += 1;
            const patientId = `PID-${String(settings.lastPatientNumber).padStart(6, '0')}`;
            await settings.save();

            patient = await Patient.create({
                name, age, gender, contact, patientId,
                tokenNumber: 0, // Placeholder as this is an appointment
                status: 'Waiting'
            });
        }

        // 3. Duplicate check for Doctor and Slot
        const doctor = await Doctor.findById(doctorId);
        if (!doctor || !doctor.availability) return res.status(404).json({ message: 'Doctor unavailable' });

        const existing = await Appointment.findOne({ doctor: doctorId, date, startTime, status: 'booked' });
        if (existing) return res.status(409).json({ message: 'Slot already taken' });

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
        await settings.save();

        const deptName = doctor.specialization || 'General Medicine';
        patient.tokenNumber = tokenNumber;
        await patient.save();

        // 4. Create Appointment
        const normalizedSlot = Math.min(Number(slotMinutes) || 15, 60);
        const [h, m] = startTime.split(':').map(Number);
        const endMinutes = (h * 60) + m + normalizedSlot;
        const endTime = `${String(Math.floor(endMinutes / 60)).padStart(2, '0')}:${String(endMinutes % 60).padStart(2, '0')}`;

        const appointment = await Appointment.create({
            doctor: doctorId,
            patient: patient._id,
            patientName: name,
            patientContact: contact,
            reason: reason || 'Routine Checkup',
            department: deptName,
            tokenNumber,
            date,
            startTime,
            endTime,
            slotMinutes: normalizedSlot,
            status: 'booked',
            createdBy: { role: 'patient' }
        });

        return res.status(201).json({
            message: 'Appointment booked successfully',
            appointment,
            patientId: patient.patientId
        });

    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};
