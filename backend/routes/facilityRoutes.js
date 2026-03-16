const express = require('express');
const router = express.Router();
const { getFacilities, addFacility, updateFacility } = require('../controllers/facilityController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', protect, authorize('admin', 'receptionist', 'doctor', 'pharmacist'), getFacilities);
router.post('/', protect, authorize('admin', 'receptionist'), addFacility);
router.put('/:id', protect, authorize('admin', 'receptionist'), updateFacility);

module.exports = router;
