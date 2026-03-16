const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    refreshToken: { type: String, default: null },
    role: {
        type: String,
        required: true,
        enum: ['admin', 'doctor', 'receptionist', 'pharmacist', 'patient', 'labTechnician']
    },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', UserSchema);
