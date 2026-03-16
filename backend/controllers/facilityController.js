const Facility = require('../models/Facility');

// @desc    Get all facilities
// @route   GET /api/facilities
exports.getFacilities = async (req, res) => {
    try {
        const facilities = await Facility.find();
        res.json(facilities);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc    Add a new facility
// @route   POST /api/facilities
exports.addFacility = async (req, res) => {
    try {
        const facility = new Facility(req.body);
        await facility.save();
        res.status(201).json(facility);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc    Update facility status/load
// @route   PUT /api/facilities/:id
exports.updateFacility = async (req, res) => {
    try {
        const facility = await Facility.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(facility);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc    Initialize default facilities
exports.seedFacilities = async () => {
    try {
        const defaults = [
                // Diagnostic & Imaging
                { name: 'MRI Scan', department: 'Radiology', description: 'Magnetic Resonance Imaging for detailed body scans', location: 'Basement 1, Radiology Wing', price: 8500, available: true },
                { name: 'CT Scan', department: 'Radiology', description: 'Computed Tomography for diagnostic imaging', location: 'Basement 1, Radiology Wing', price: 6000, available: true },
                { name: 'X-Ray', department: 'Radiology', description: 'Digital radiography services', location: 'Basement 1, Radiology Wing', price: 800, available: true },
                { name: 'Ultrasound', department: 'Radiology', description: 'Sonography services for organ imaging', location: 'Basement 1, Radiology Wing', price: 1500, available: true },
                { name: 'Mammography', department: 'Radiology', description: 'Breast cancer screening and diagnosis', location: 'Basement 1, Radiology Wing', price: 2500, available: true },
                { name: 'PET Scan', department: 'Radiology', description: 'Positron Emission Tomography for cancer detection', location: 'Basement 1, Radiology Wing', price: 25000, available: true },

                // Cardiology
                { name: 'Cathlab', department: 'Cardiology', description: 'Cardiac catheterization laboratory for heart procedures', location: 'Floor 1, Wing A', price: 50000, available: true },
                { name: 'ECG', department: 'Cardiology', description: 'Electrocardiogram for heart rhythm analysis', location: 'Floor 1, Cardiology', price: 500, available: true },
                { name: 'Echocardiography', department: 'Cardiology', description: 'Ultrasound of the heart', location: 'Floor 1, Cardiology', price: 3500, available: true },
                { name: 'Stress Test', department: 'Cardiology', description: 'Cardiac stress testing', location: 'Floor 1, Cardiology', price: 2500, available: true },
                { name: 'Holter Monitoring', department: 'Cardiology', description: '24-hour ECG monitoring', location: 'Floor 1, Cardiology', price: 3000, available: true },

                // Laboratory Services
                { name: 'Complete Blood Count', department: 'Laboratory', description: 'CBC test for blood analysis', location: 'Ground Floor, Lab', price: 400, available: true },
                { name: 'Lipid Profile', department: 'Laboratory', description: 'Cholesterol and triglyceride testing', location: 'Ground Floor, Lab', price: 800, available: true },
                { name: 'Liver Function Test', department: 'Laboratory', description: 'LFT for liver health assessment', location: 'Ground Floor, Lab', price: 900, available: true },
                { name: 'Kidney Function Test', department: 'Laboratory', description: 'KFT for kidney health', location: 'Ground Floor, Lab', price: 850, available: true },
                { name: 'Thyroid Profile', department: 'Laboratory', description: 'T3, T4, TSH testing', location: 'Ground Floor, Lab', price: 1200, available: true },
                { name: 'HbA1c Test', department: 'Laboratory', description: 'Diabetes monitoring', location: 'Ground Floor, Lab', price: 600, available: true },
                { name: 'Urine Analysis', department: 'Laboratory', description: 'Complete urine examination', location: 'Ground Floor, Lab', price: 300, available: true },
                { name: 'Blood Culture', department: 'Laboratory', description: 'Bacterial infection detection', location: 'Ground Floor, Lab', price: 1500, available: true },

                // Emergency & Critical Care
                { name: 'Emergency Room', department: 'Emergency', description: '24/7 emergency medical services', location: 'Ground Floor, ER', price: 2000, available: true },
                { name: 'ICU Bed', department: 'Critical Care', description: 'Intensive Care Unit bed per day', location: 'Floor 3, ICU', price: 15000, available: true },
                { name: 'NICU Bed', department: 'Critical Care', description: 'Neonatal ICU bed per day', location: 'Floor 4, NICU', price: 18000, available: true },
                { name: 'Ventilator Support', department: 'Critical Care', description: 'Mechanical ventilation per day', location: 'Floor 3, ICU', price: 8000, available: true },

                // Surgical Services
                { name: 'Operation Theater', department: 'Surgery', description: 'Major surgery facility', location: 'Floor 2, OT Complex', price: 35000, available: true },
                { name: 'Minor OT', department: 'Surgery', description: 'Minor surgical procedures', location: 'Floor 2, OT Complex', price: 12000, available: true },
                { name: 'Endoscopy', department: 'Gastroenterology', description: 'Upper GI endoscopy', location: 'Floor 2, Endo Suite', price: 8500, available: true },
                { name: 'Colonoscopy', department: 'Gastroenterology', description: 'Lower GI endoscopy', location: 'Floor 2, Endo Suite', price: 10000, available: true },
                { name: 'Laparoscopy', department: 'Surgery', description: 'Minimally invasive surgery', location: 'Floor 2, OT Complex', price: 45000, available: true },

                // Rehabilitation & Therapy
                { name: 'Physiotherapy Session', department: 'Rehabilitation', description: 'Physical therapy and rehabilitation', location: 'Floor 2, Wing C', price: 800, available: true },
                { name: 'Occupational Therapy', department: 'Rehabilitation', description: 'Functional rehabilitation', location: 'Floor 2, Wing C', price: 1000, available: true },
                { name: 'Speech Therapy', department: 'Rehabilitation', description: 'Speech and language therapy', location: 'Floor 2, Wing C', price: 1200, available: true },

                // Maternity & Pediatrics
                { name: 'Normal Delivery', department: 'Obstetrics', description: 'Normal vaginal delivery', location: 'Floor 4, Maternity', price: 25000, available: true },
                { name: 'C-Section', department: 'Obstetrics', description: 'Cesarean section delivery', location: 'Floor 4, Maternity', price: 45000, available: true },
                { name: 'Pediatric Consultation', department: 'Pediatrics', description: 'Child specialist consultation', location: 'Floor 4, Pediatrics', price: 800, available: true },
                { name: 'Vaccination', department: 'Pediatrics', description: 'Child immunization services', location: 'Floor 4, Pediatrics', price: 500, available: true },

                // Specialized Services
                { name: 'Dialysis Session', department: 'Nephrology', description: 'Hemodialysis treatment', location: 'Floor 1, Dialysis Unit', price: 3500, available: true },
                { name: 'Chemotherapy', department: 'Oncology', description: 'Cancer treatment session', location: 'Floor 3, Oncology', price: 15000, available: true },
                { name: 'Radiation Therapy', department: 'Oncology', description: 'Radiotherapy session', location: 'Basement 2, Radiation', price: 12000, available: true },
                { name: 'Dental Checkup', department: 'Dentistry', description: 'Dental examination and cleaning', location: 'Floor 1, Dental', price: 600, available: true },
                { name: 'Eye Examination', department: 'Ophthalmology', description: 'Complete eye checkup', location: 'Floor 1, Eye Care', price: 700, available: true },

                // General Services
                { name: 'OPD Consultation', department: 'General', description: 'Outpatient consultation', location: 'Ground Floor, OPD', price: 500, available: true },
                { name: 'General Ward Bed', department: 'General', description: 'General ward bed per day', location: 'Floor 2-5', price: 2500, available: true },
                { name: 'Private Room', department: 'General', description: 'Private room per day', location: 'Floor 5-6', price: 5000, available: true },
                { name: 'Deluxe Room', department: 'General', description: 'Deluxe room per day', location: 'Floor 6', price: 8000, available: true },
                { name: 'Health Checkup Package', department: 'Preventive', description: 'Comprehensive health screening', location: 'Ground Floor', price: 4500, available: true }
            ];
        const upsertOperations = defaults.map((facility) => ({
            updateOne: {
                filter: { name: facility.name },
                update: { $setOnInsert: facility },
                upsert: true
            }
        }));

        const result = await Facility.bulkWrite(upsertOperations, { ordered: false });
        const totalFacilities = await Facility.countDocuments();
        const insertedFacilities = result.upsertedCount || 0;

        if (insertedFacilities > 0) {
            console.log(`✅ Seeded ${insertedFacilities} missing facilities. Total facilities in DB: ${totalFacilities}.`);
        } else {
            console.log(`ℹ️ Facilities seed is already up to date. Total facilities in DB: ${totalFacilities}.`);
        }
    } catch (err) {
        console.error('Error seeding facilities:', err);
    }
};

