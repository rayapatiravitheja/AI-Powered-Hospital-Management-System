const mongoose = require('mongoose');

const ShiftRangeSchema = new mongoose.Schema({
    start: {
        type: String,
        required: true
    },
    end: {
        type: String,
        required: true
    }
}, { _id: false });

const WeeklyShiftSchema = new mongoose.Schema({
    dayOfWeek: {
        type: Number,
        min: 0,
        max: 6,
        required: true
    },
    shifts: {
        type: [ShiftRangeSchema],
        default: []
    }
}, { _id: false });

const DoctorSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    specialization: {
        type: String,
        required: true
    },
    availability: {
        type: Boolean,
        default: true
    },
    contact: String,
    roomNumber: String,
    weeklyShifts: {
        type: [WeeklyShiftSchema],
        default: []
    }
});

DoctorSchema.index({ name: 1 });
DoctorSchema.index({ specialization: 1 });
DoctorSchema.index({ availability: 1 });

module.exports = mongoose.model('Doctor', DoctorSchema);
