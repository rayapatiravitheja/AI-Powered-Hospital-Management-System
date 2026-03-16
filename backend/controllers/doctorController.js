const Doctor = require('../models/Doctor');

const parsePositiveInt = (value, fallback) => {
    const parsed = Number.parseInt(value, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const escapeRegex = (value = '') => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const parseTimeToMinutes = (value) => {
    const [hours, minutes] = String(value).split(':').map(Number);
    return (hours * 60) + minutes;
};

const normalizeWeeklyShifts = (weeklyShifts = []) => {
    const seen = new Set();

    return weeklyShifts
        .map((entry) => ({
            dayOfWeek: Number(entry.dayOfWeek),
            shifts: Array.isArray(entry.shifts) ? entry.shifts : []
        }))
        .filter((entry) => entry.dayOfWeek >= 0 && entry.dayOfWeek <= 6 && !seen.has(entry.dayOfWeek) && (seen.add(entry.dayOfWeek) || true))
        .map((entry) => ({
            dayOfWeek: entry.dayOfWeek,
            shifts: entry.shifts
                .filter((slot) => slot.start && slot.end && parseTimeToMinutes(slot.end) > parseTimeToMinutes(slot.start))
                .sort((a, b) => parseTimeToMinutes(a.start) - parseTimeToMinutes(b.start))
        }))
        .sort((a, b) => a.dayOfWeek - b.dayOfWeek);
};

exports.addDoctor = async (req, res) => {
    try {
        const doctor = new Doctor(req.body);
        await doctor.save();
        res.status(201).json(doctor);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getDoctors = async (req, res) => {
    try {
        const page = parsePositiveInt(req.query.page, 1);
        const limit = Math.min(parsePositiveInt(req.query.limit, 500), 1000);
        const skip = (page - 1) * limit;

        const query = {};

        if (req.query.availability === 'true') {
            query.availability = true;
        }

        if (req.query.availability === 'false') {
            query.availability = false;
        }

        if (req.query.search) {
            const searchRegex = new RegExp(escapeRegex(req.query.search), 'i');
            query.$or = [
                { name: searchRegex },
                { specialization: searchRegex },
                { roomNumber: searchRegex }
            ];
        }

        const [doctors, total] = await Promise.all([
            Doctor.find(query)
                .sort({ availability: -1, name: 1 })
                .skip(skip)
                .limit(limit),
            Doctor.countDocuments(query)
        ]);

        res.json({
            data: doctors,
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

// @desc    Delete a staff member
exports.deleteDoctor = async (req, res) => {
    try {
        const doctor = await Doctor.findByIdAndDelete(req.params.id);
        if (!doctor) return res.status(404).json({ message: 'Staff member not found' });
        res.json({ message: 'Staff member removed' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.toggleAvailability = async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.params.id);
        if (!doctor) return res.status(404).json({ message: 'Staff member not found' });
        doctor.availability = !doctor.availability;
        await doctor.save();
        res.json(doctor);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};


// @desc    Initialize default doctors
exports.seedDoctors = async () => {
    try {
        const defaults = [
                // Cardiology Department (6 doctors)
                { name: 'Dr. Sarah Chen', specialization: 'Interventional Cardiologist', contact: 'ext-401', roomNumber: 'Cathlab-A1', availability: true },
                { name: 'Dr. Rajesh Kumar', specialization: 'Cardiac Surgeon', contact: 'ext-402', roomNumber: 'Cardio-102', availability: true },
                { name: 'Dr. Emily Watson', specialization: 'Pediatric Cardiologist', contact: 'ext-403', roomNumber: 'Cardio-103', availability: true },
                { name: 'Dr. Ahmed Hassan', specialization: 'Electrophysiologist', contact: 'ext-404', roomNumber: 'Cardio-104', availability: true },
                { name: 'Dr. Lisa Martinez', specialization: 'Heart Failure Specialist', contact: 'ext-405', roomNumber: 'Cardio-105', availability: true },
                { name: 'Dr. David Thompson', specialization: 'Preventive Cardiologist', contact: 'ext-406', roomNumber: 'Cardio-106', availability: true },

                // Radiology Department (5 doctors)
                { name: 'Dr. Elena Rodriguez', specialization: 'Consultant Radiologist', contact: 'ext-805', roomNumber: 'Rad-B1', availability: true },
                { name: 'Dr. Michael Chang', specialization: 'Interventional Radiologist', contact: 'ext-806', roomNumber: 'Rad-B2', availability: true },
                { name: 'Dr. Priya Sharma', specialization: 'Neuroradiologist', contact: 'ext-807', roomNumber: 'Rad-B3', availability: true },
                { name: 'Dr. Robert Lee', specialization: 'Musculoskeletal Radiologist', contact: 'ext-808', roomNumber: 'Rad-B4', availability: true },
                { name: 'Dr. Fatima Ali', specialization: 'Pediatric Radiologist', contact: 'ext-809', roomNumber: 'Rad-B5', availability: true },

                // General Medicine & OPD (6 doctors)
                { name: 'Dr. Marcus Thorne', specialization: 'Senior General Physician', contact: 'ext-102', roomNumber: 'OPD-102', availability: true },
                { name: 'Dr. Anita Desai', specialization: 'Internal Medicine Specialist', contact: 'ext-103', roomNumber: 'OPD-103', availability: true },
                { name: 'Dr. John Williams', specialization: 'Family Medicine', contact: 'ext-104', roomNumber: 'OPD-104', availability: true },
                { name: 'Dr. Meera Patel', specialization: 'Geriatric Medicine', contact: 'ext-105', roomNumber: 'OPD-105', availability: true },
                { name: 'Dr. Thomas Anderson', specialization: 'Infectious Disease Specialist', contact: 'ext-106', roomNumber: 'OPD-106', availability: true },
                { name: 'Dr. Sophia Brown', specialization: 'Preventive Medicine', contact: 'ext-107', roomNumber: 'OPD-107', availability: true },

                // Orthopedics Department (5 doctors)
                { name: 'Dr. James Wilson', specialization: 'Orthopedic Surgeon', contact: 'ext-303', roomNumber: 'Ortho-201', availability: true },
                { name: 'Dr. Vikram Singh', specialization: 'Sports Medicine Specialist', contact: 'ext-304', roomNumber: 'Ortho-202', availability: true },
                { name: 'Dr. Jennifer Park', specialization: 'Spine Surgeon', contact: 'ext-305', roomNumber: 'Ortho-203', availability: true },
                { name: 'Dr. Carlos Mendez', specialization: 'Joint Replacement Specialist', contact: 'ext-306', roomNumber: 'Ortho-204', availability: true },
                { name: 'Dr. Rachel Green', specialization: 'Pediatric Orthopedist', contact: 'ext-307', roomNumber: 'Ortho-205', availability: true },

                // Neurology Department (5 doctors)
                { name: 'Dr. Anaya Gupta', specialization: 'Neurologist', contact: 'ext-512', roomNumber: 'Neuro-301', availability: true },
                { name: 'Dr. Benjamin Foster', specialization: 'Neurosurgeon', contact: 'ext-513', roomNumber: 'Neuro-302', availability: true },
                { name: 'Dr. Kavita Reddy', specialization: 'Epilepsy Specialist', contact: 'ext-514', roomNumber: 'Neuro-303', availability: true },
                { name: 'Dr. Daniel Kim', specialization: 'Stroke Specialist', contact: 'ext-515', roomNumber: 'Neuro-304', availability: true },
                { name: 'Dr. Isabella Cruz', specialization: 'Pediatric Neurologist', contact: 'ext-516', roomNumber: 'Neuro-305', availability: true },

                // Gastroenterology Department (5 doctors)
                { name: 'Dr. Samuel Wright', specialization: 'Gastroenterologist', contact: 'ext-601', roomNumber: 'Gastro-401', availability: true },
                { name: 'Dr. Nisha Kapoor', specialization: 'Hepatologist', contact: 'ext-602', roomNumber: 'Gastro-402', availability: true },
                { name: 'Dr. Christopher Lee', specialization: 'Endoscopy Specialist', contact: 'ext-603', roomNumber: 'Gastro-403', availability: true },
                { name: 'Dr. Amira Khan', specialization: 'Colorectal Surgeon', contact: 'ext-604', roomNumber: 'Gastro-404', availability: true },
                { name: 'Dr. Matthew Davis', specialization: 'Pancreatic Specialist', contact: 'ext-605', roomNumber: 'Gastro-405', availability: true },

                // Obstetrics & Gynecology (5 doctors)
                { name: 'Dr. Maria Garcia', specialization: 'Obstetrician', contact: 'ext-701', roomNumber: 'OB-501', availability: true },
                { name: 'Dr. Sunita Rao', specialization: 'Gynecologist', contact: 'ext-702', roomNumber: 'OB-502', availability: true },
                { name: 'Dr. Rebecca Johnson', specialization: 'Maternal-Fetal Medicine', contact: 'ext-703', roomNumber: 'OB-503', availability: true },
                { name: 'Dr. Aisha Mohammed', specialization: 'Reproductive Endocrinologist', contact: 'ext-704', roomNumber: 'OB-504', availability: true },
                { name: 'Dr. Laura Mitchell', specialization: 'Gynecologic Oncologist', contact: 'ext-705', roomNumber: 'OB-505', availability: true },

                // Pediatrics Department (5 doctors)
                { name: 'Dr. Kevin Zhang', specialization: 'Pediatrician', contact: 'ext-801', roomNumber: 'Peds-601', availability: true },
                { name: 'Dr. Deepa Iyer', specialization: 'Neonatologist', contact: 'ext-802', roomNumber: 'NICU-602', availability: true },
                { name: 'Dr. Andrew Miller', specialization: 'Pediatric Intensivist', contact: 'ext-803', roomNumber: 'PICU-603', availability: true },
                { name: 'Dr. Zara Ahmed', specialization: 'Pediatric Allergist', contact: 'ext-804', roomNumber: 'Peds-604', availability: true },
                { name: 'Dr. Oliver Scott', specialization: 'Developmental Pediatrician', contact: 'ext-805', roomNumber: 'Peds-605', availability: true },

                // Oncology Department (5 doctors)
                { name: 'Dr. Patricia Adams', specialization: 'Medical Oncologist', contact: 'ext-901', roomNumber: 'Onco-701', availability: true },
                { name: 'Dr. Ravi Menon', specialization: 'Radiation Oncologist', contact: 'ext-902', roomNumber: 'Onco-702', availability: true },
                { name: 'Dr. Catherine White', specialization: 'Surgical Oncologist', contact: 'ext-903', roomNumber: 'Onco-703', availability: true },
                { name: 'Dr. Hassan Ibrahim', specialization: 'Hematologist-Oncologist', contact: 'ext-904', roomNumber: 'Onco-704', availability: true },
                { name: 'Dr. Emma Taylor', specialization: 'Pediatric Oncologist', contact: 'ext-905', roomNumber: 'Onco-705', availability: true },

                // Nephrology Department (5 doctors)
                { name: 'Dr. Richard Harris', specialization: 'Nephrologist', contact: 'ext-1001', roomNumber: 'Nephro-801', availability: true },
                { name: 'Dr. Lakshmi Nair', specialization: 'Transplant Nephrologist', contact: 'ext-1002', roomNumber: 'Nephro-802', availability: true },
                { name: 'Dr. Steven Clark', specialization: 'Dialysis Specialist', contact: 'ext-1003', roomNumber: 'Dialysis-803', availability: true },
                { name: 'Dr. Yasmin Patel', specialization: 'Pediatric Nephrologist', contact: 'ext-1004', roomNumber: 'Nephro-804', availability: true },
                { name: 'Dr. George Martin', specialization: 'Interventional Nephrologist', contact: 'ext-1005', roomNumber: 'Nephro-805', availability: true },

                // Emergency Medicine (5 doctors)
                { name: 'Dr. Amanda Rodriguez', specialization: 'Emergency Medicine', contact: 'ext-1101', roomNumber: 'ER-001', availability: true },
                { name: 'Dr. Arjun Malhotra', specialization: 'Trauma Surgeon', contact: 'ext-1102', roomNumber: 'ER-002', availability: true },
                { name: 'Dr. Nicole Turner', specialization: 'Critical Care Specialist', contact: 'ext-1103', roomNumber: 'ICU-003', availability: true },
                { name: 'Dr. Omar Farooq', specialization: 'Toxicologist', contact: 'ext-1104', roomNumber: 'ER-004', availability: true },
                { name: 'Dr. Jessica Moore', specialization: 'Pediatric Emergency', contact: 'ext-1105', roomNumber: 'ER-005', availability: true },

                // Rehabilitation (5 doctors)
                { name: 'Dr. Robert Vance', specialization: 'Senior Physiotherapist', contact: 'ext-220', roomNumber: 'Physio-2', availability: true },
                { name: 'Dr. Simran Bhatia', specialization: 'Sports Physiotherapist', contact: 'ext-221', roomNumber: 'Physio-3', availability: true },
                { name: 'Dr. Mark Robinson', specialization: 'Occupational Therapist', contact: 'ext-222', roomNumber: 'OT-4', availability: true },
                { name: 'Dr. Priyanka Joshi', specialization: 'Speech Therapist', contact: 'ext-223', roomNumber: 'Speech-5', availability: true },
                { name: 'Dr. William Cooper', specialization: 'Rehabilitation Medicine', contact: 'ext-224', roomNumber: 'Rehab-6', availability: true },

                // Ophthalmology (5 doctors)
                { name: 'Dr. Samantha Bell', specialization: 'Ophthalmologist', contact: 'ext-1201', roomNumber: 'Eye-901', availability: true },
                { name: 'Dr. Karthik Subramanian', specialization: 'Retina Specialist', contact: 'ext-1202', roomNumber: 'Eye-902', availability: true },
                { name: 'Dr. Hannah Lewis', specialization: 'Glaucoma Specialist', contact: 'ext-1203', roomNumber: 'Eye-903', availability: true },
                { name: 'Dr. Ali Raza', specialization: 'Cornea Specialist', contact: 'ext-1204', roomNumber: 'Eye-904', availability: true },
                { name: 'Dr. Victoria Hughes', specialization: 'Pediatric Ophthalmologist', contact: 'ext-1205', roomNumber: 'Eye-905', availability: true },

                // Dentistry (5 doctors)
                { name: 'Dr. Nathan Phillips', specialization: 'General Dentist', contact: 'ext-1301', roomNumber: 'Dental-101', availability: true },
                { name: 'Dr. Pooja Verma', specialization: 'Orthodontist', contact: 'ext-1302', roomNumber: 'Dental-102', availability: true },
                { name: 'Dr. Ryan Campbell', specialization: 'Oral Surgeon', contact: 'ext-1303', roomNumber: 'Dental-103', availability: true },
                { name: 'Dr. Sana Malik', specialization: 'Periodontist', contact: 'ext-1304', roomNumber: 'Dental-104', availability: true },
                { name: 'Dr. Eric Anderson', specialization: 'Pediatric Dentist', contact: 'ext-1305', roomNumber: 'Dental-105', availability: true }
            ];
        const upsertOperations = defaults.map((doctor) => ({
            updateOne: {
                filter: {
                    name: doctor.name,
                    specialization: doctor.specialization
                },
                update: { $setOnInsert: doctor },
                upsert: true
            }
        }));

        const result = await Doctor.bulkWrite(upsertOperations, { ordered: false });
        const totalDoctors = await Doctor.countDocuments();
        const insertedDoctors = result.upsertedCount || 0;

        if (insertedDoctors > 0) {
            console.log(`✅ Seeded ${insertedDoctors} missing doctors. Total doctors in DB: ${totalDoctors}.`);
        } else {
            console.log(`ℹ️ Doctors seed is already up to date. Total doctors in DB: ${totalDoctors}.`);
        }
    } catch (err) {
        console.error('❌ Error seeding doctors:', err);
    }
};

exports.getDoctorShifts = async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.params.id).select('name weeklyShifts availability');
        if (!doctor) return res.status(404).json({ message: 'Staff member not found' });
        res.json({
            doctorId: doctor._id,
            name: doctor.name,
            availability: doctor.availability,
            weeklyShifts: doctor.weeklyShifts || []
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.updateDoctorShifts = async (req, res) => {
    try {
        const normalized = normalizeWeeklyShifts(req.body.weeklyShifts || []);

        const doctor = await Doctor.findByIdAndUpdate(
            req.params.id,
            { weeklyShifts: normalized },
            { new: true }
        ).select('name weeklyShifts availability');

        if (!doctor) return res.status(404).json({ message: 'Staff member not found' });
        res.json({
            doctorId: doctor._id,
            name: doctor.name,
            availability: doctor.availability,
            weeklyShifts: doctor.weeklyShifts || []
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};



