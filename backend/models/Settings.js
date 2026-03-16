const mongoose = require('mongoose');

const SettingsSchema = new mongoose.Schema({
    lastToken: {
        type: Number,
        default: 0
    },
    lastBillNumber: {
        type: Number,
        default: 1000 // Sequential bill numbers
    },
    lastPatientNumber: {
        type: Number,
        default: 1000 // Sequential patient IDs
    },
    today: {

        type: String, // Format: YYYY-MM-DD to reset token daily
        default: new Date().toISOString().split('T')[0]
    },
    lastAssignedDoctorIndex: {
        type: Number,
        default: -1
    }
});

module.exports = mongoose.model('Settings', SettingsSchema);
