const express = require('express');
const router = express.Router();
const {
    getAvailableSlots,
    createAppointment,
    getAppointments,
    updateAppointmentStatus,
    bookPublicAppointment
} = require('../controllers/appointmentController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validate, appointmentSchema, appointmentStatusSchema } = require('../middleware/validationMiddleware');

// Public Access for Patient Portal
router.get('/public/slots', getAvailableSlots);
router.post('/public', bookPublicAppointment);

router.get('/slots', protect, authorize('admin', 'receptionist', 'doctor'), getAvailableSlots);
router.get('/', protect, authorize('admin', 'receptionist', 'doctor'), getAppointments);
router.post('/', protect, authorize('admin', 'receptionist'), validate(appointmentSchema), createAppointment);
router.patch('/:id/status', protect, authorize('admin', 'receptionist', 'doctor'), validate(appointmentStatusSchema), updateAppointmentStatus);

module.exports = router;
