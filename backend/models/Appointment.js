const mongoose = require('mongoose');

const AppointmentSchema = new mongoose.Schema({
    doctor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Doctor',
        required: true
    },
    patient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient',
        default: null
    },
    patientName: {
        type: String,
        required: true
    },
    patientContact: {
        type: String,
        required: true
    },
    reason: {
        type: String,
        default: ''
    },
    date: {
        type: String,
        required: true
    },
    startTime: {
        type: String,
        required: true
    },
    endTime: {
        type: String,
        required: true
    },
    slotMinutes: {
        type: Number,
        default: 15
    },
    department: {
        type: String,
        default: ''
    },
    tokenNumber: {
        type: String,
        default: ''
    },
    triageLevel: {
        type: String,
        enum: ['Green', 'Yellow', 'Red', 'None'],
        default: 'None'
    },
    status: {
        type: String,
        enum: ['booked', 'Waiting', 'completed', 'cancelled'],
        default: 'booked'
    },
    priority: {
        type: Boolean,
        default: false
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
    }
}, { timestamps: true });

AppointmentSchema.index({ doctor: 1, date: 1, startTime: 1 }, { unique: true });
AppointmentSchema.index({ date: 1, status: 1 });
AppointmentSchema.index({ patientContact: 1, date: -1 });

module.exports = mongoose.model('Appointment', AppointmentSchema);
