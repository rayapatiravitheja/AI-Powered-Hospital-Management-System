const express = require('express');
const router = express.Router();
const { addDoctor, getDoctors, deleteDoctor, toggleAvailability, getDoctorShifts, updateDoctorShifts } = require('../controllers/doctorController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validate, doctorShiftsSchema } = require('../middleware/validationMiddleware');

// Public Access
router.get('/public', getDoctors);

router.post('/', protect, authorize('admin', 'receptionist'), addDoctor);
router.get('/', protect, authorize('admin', 'receptionist', 'doctor', 'pharmacist'), getDoctors);
router.get('/:id/shifts', protect, authorize('admin', 'receptionist', 'doctor'), getDoctorShifts);
router.put('/:id/shifts', protect, authorize('admin', 'receptionist'), validate(doctorShiftsSchema), updateDoctorShifts);
router.delete('/:id', protect, authorize('admin', 'receptionist'), deleteDoctor);
router.patch('/:id/toggle', protect, authorize('admin', 'receptionist', 'doctor'), toggleAvailability);



module.exports = router;
