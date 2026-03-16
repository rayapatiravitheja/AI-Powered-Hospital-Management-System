const AuditLog = require('../models/AuditLog');

// =============================================
// Utility: log any EHR action
// =============================================
const logAudit = async ({ patientId, visitId, action, req, changes }) => {
    try {
        await AuditLog.create({
            patientId,
            visitId: visitId || null,
            action,
            performedBy: {
                userId: req?.user?.id || null,
                role: req?.user?.role || 'system',
                name: req?.user?.username || 'System'
            },
            changes: changes || {},
            ipAddress: req?.ip || req?.connection?.remoteAddress || ''
        });
    } catch (err) {
        // Audit logging should never crash the main operation
        console.error('[AUDIT] Logging failed:', err.message);
    }
};

// @desc  Get audit trail for a patient
// @route GET /api/audit/:patientId
exports.getPatientAuditLog = async (req, res) => {
    try {
        const { patientId } = req.params;
        const { limit = 100, action } = req.query;

        const query = { patientId };
        if (action) query.action = action;

        const logs = await AuditLog.find(query)
            .sort({ timestamp: -1 })
            .limit(Math.min(Number(limit), 500))
            .populate('performedBy.userId', 'username role');

        res.json({
            patientId,
            total: logs.length,
            logs
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc  Get system-wide audit logs (admin only)
// @route GET /api/audit
exports.getAllAuditLogs = async (req, res) => {
    try {
        const { limit = 200, action, role, from, to } = req.query;

        const query = {};
        if (action) query.action = action;
        if (role) query['performedBy.role'] = role;
        if (from || to) {
            query.timestamp = {};
            if (from) query.timestamp.$gte = new Date(from);
            if (to) query.timestamp.$lte = new Date(to);
        }

        const logs = await AuditLog.find(query)
            .sort({ timestamp: -1 })
            .limit(Math.min(Number(limit), 500));

        res.json({ total: logs.length, logs });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports.logAudit = logAudit;
