const mongoose = require('mongoose');

// Audit log entry for any EHR/visit change
const AuditSchema = new mongoose.Schema({
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient',
        required: true,
        index: true
    },
    visitId: {
        type: mongoose.Schema.Types.ObjectId,
        default: null
    },
    action: {
        type: String,
        enum: ['CREATE_VISIT', 'UPDATE_VISIT', 'DELETE_VISIT', 'UPLOAD_FILE', 'VIEW_RECORD', 'PRESCRIBE'],
        required: true
    },
    performedBy: {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
        role: { type: String, default: '' },
        name: { type: String, default: 'System' }
    },
    changes: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    },
    ipAddress: { type: String, default: '' },
    timestamp: { type: Date, default: Date.now, index: true }
}, { timestamps: false });

AuditSchema.index({ patientId: 1, timestamp: -1 });

module.exports = mongoose.model('AuditLog', AuditSchema);
