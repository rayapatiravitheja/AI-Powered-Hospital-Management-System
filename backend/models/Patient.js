const mongoose = require('mongoose');

const VisitSchema = new mongoose.Schema({
    doctor: {
        type: String,
        required: true
    },
    department: {
        type: String,
        default: ''
    },
    diagnosis: {
        type: String,
        required: true
    },
    symptoms: {
        type: [String],
        default: []
    },
    medicines: {
        type: [String],
        default: []
    },
    allergies: {
        type: [String],
        default: []
    },
    labReports: {
        type: [String],
        default: []
    },
    notes: {
        type: String,
        default: ''
    },
    source: {
        type: String,
        enum: ['manual', 'auto'],
        default: 'manual'
    },
    createdBy: {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null
        },
        role: {
            type: String,
            default: ''
        }
    },
    visitDate: {
        type: Date,
        default: Date.now
    }
}, { _id: true });

const PatientSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    age: {
        type: Number,
        required: true
    },
    gender: {
        type: String,
        required: true
    },
    contact: {
        type: String,
        required: true
    },
    symptoms: {
        type: [String],
        default: []
    },
    vitals: {
        heartRate: Number,
        bloodPressure: String,
        temperature: Number
    },
    severityScore: {
        type: Number,
        default: 0
    },
    priority: {
        type: String,
        enum: ['Low', 'Medium', 'High', 'Critical'],
        default: 'Low'
    },
    tokenNumber: {
        type: String,
        default: ''
    },
    patientId: {
        type: String,
        default: ''
    },
    status: {
        type: String,
        enum: ['Waiting', 'In-Consultation', 'Completed', 'Cancelled'],
        default: 'Waiting'
    },
    isEmergency: {
        type: Boolean,
        default: false
    },
    admittedAt: {
        type: Date,
        default: Date.now
    },

    consultationStartedAt: Date,
    consultationCompletedAt: Date,
    assignedDoctor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Doctor'
    },
    assignedDoctorName: {
        type: String,
        default: ''
    },
    assignedDoctorRoom: {
        type: String,
        default: ''
    },
    aiInsights: {
        type: [String],
        default: []
    },
    recommendedDepartment: {
        type: String,
        default: ''
    },
    visits: {
        type: [VisitSchema],
        default: []
    },
    followUp: {
        lastSent: Date,
        status: {
            type: String,
            enum: ['None', 'Scheduled', 'Sent', 'Responded', 'Flagged'],
            default: 'None'
        },
        patientResponse: {
            type: String,
            enum: ['Normal', 'Improving', 'Stable', 'Worsening', 'Critical'],
            default: 'Stable'
        },
        aiAssessment: String,
        lastResponseDate: Date
    },
    password: {
        type: String,
        default: ''
    }

});

PatientSchema.index({ tokenNumber: 1, admittedAt: -1 });
PatientSchema.index({ patientId: 1 }, { unique: true, sparse: true });
PatientSchema.index({ contact: 1 });
PatientSchema.index({ name: 1 });
PatientSchema.index({ status: 1, priority: 1, admittedAt: -1 });

module.exports = mongoose.model('Patient', PatientSchema);
