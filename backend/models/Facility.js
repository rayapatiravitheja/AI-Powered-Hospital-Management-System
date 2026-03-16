const mongoose = require('mongoose');

const FacilitySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    department: {
        type: String,
        required: true
    },
    description: String,
    status: {
        type: String,
        enum: ['Operational', 'Maintenance', 'Full', 'Closed'],
        default: 'Operational'
    },
    location: String,
    price: {
        type: Number,
        required: true,
        default: 0
    },
    available: {
        type: Boolean,
        default: true
    },
    capacity: Number,
    currentLoad: {
        type: Number,
        default: 0
    },
    lastUpdated: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Facility', FacilitySchema);
