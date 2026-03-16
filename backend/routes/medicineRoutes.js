const express = require('express');
const router = express.Router();
const { getMedicines, addMedicine, deleteMedicine } = require('../controllers/medicineController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', protect, authorize('admin', 'receptionist', 'doctor', 'pharmacist'), getMedicines);
router.post('/', protect, authorize('admin', 'pharmacist'), addMedicine);
router.delete('/:id', protect, authorize('admin', 'pharmacist'), deleteMedicine);

module.exports = router;
