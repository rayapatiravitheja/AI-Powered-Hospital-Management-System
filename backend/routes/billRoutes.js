const express = require('express');
const router = express.Router();
const { createDraftBill, getBillByNumber, finalizeBill, getPatientBills, getAllBills, dispenseBill } = require('../controllers/billController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/draft', protect, authorize('admin', 'receptionist', 'pharmacist', 'doctor'), createDraftBill);
router.get('/number/:billNumber', protect, getBillByNumber);
router.put('/finalize/:id', protect, authorize('admin', 'pharmacist', 'doctor'), finalizeBill);
router.put('/dispense/:id', protect, authorize('admin', 'pharmacist'), dispenseBill);
router.get('/patient/:patientId', protect, authorize('admin', 'receptionist', 'pharmacist', 'doctor'), getPatientBills);
router.get('/', protect, authorize('admin', 'receptionist', 'pharmacist'), getAllBills);

module.exports = router;
