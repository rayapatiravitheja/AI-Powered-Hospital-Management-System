const express = require('express');
const router = express.Router();
const { getPatientAuditLog, getAllAuditLogs } = require('../controllers/auditController');
const { protect, authorize } = require('../middleware/authMiddleware');

// System-wide audit logs (admin only)
router.get('/', protect, authorize('admin'), getAllAuditLogs);

// Per-patient audit trail (doctor and admin)
router.get('/:patientId', protect, authorize('admin', 'doctor'), getPatientAuditLog);

module.exports = router;
