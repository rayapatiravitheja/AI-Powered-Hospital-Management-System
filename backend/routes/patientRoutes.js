const express = require('express');
const router = express.Router();
const {
    registerPatient, getAllPatients, getPatientById, getPatientByToken,
    deletePatient, addVisit, getPatientVisits, patientLogin, getPatientPrescriptions,
    exportFHIRPatient
} = require('../controllers/patientController');
const { registerAndBookIntelligent } = require('../controllers/intelligentBookingController');
const { getEligiblePatients, sendFollowUp, recordResponse, getFlaggedPatients } = require('../controllers/followUpController');
const { uploadEHRFile, deleteEHRFile } = require('../controllers/ehrFileController');
const { uploadEHR } = require('../middleware/uploadMiddleware');

const { protect, authorize } = require('../middleware/authMiddleware');

const { validate, patientSchema, visitSchema } = require('../middleware/validationMiddleware');

// Public Patient Portal Routes
router.post('/login', patientLogin);
router.get('/:id/prescriptions', getPatientPrescriptions);
router.get('/:id/fhir', exportFHIRPatient);
router.post('/intelligent-book', registerAndBookIntelligent);
router.get('/follow-up/eligible', protect, authorize('admin', 'doctor', 'receptionist'), getEligiblePatients);
router.get('/follow-up/flagged', protect, authorize('admin', 'doctor'), getFlaggedPatients);
router.post('/:id/follow-up/send', protect, authorize('admin', 'doctor'), sendFollowUp);
router.post('/:id/follow-up/respond', protect, authorize('admin', 'doctor'), recordResponse);

router.post('/', protect, authorize('admin', 'receptionist'), validate(patientSchema), registerPatient);
router.get('/', protect, authorize('admin', 'receptionist', 'doctor'), getAllPatients);
router.get('/token/:token', getPatientByToken);
router.get('/:id/visits', protect, authorize('admin', 'receptionist', 'doctor'), getPatientVisits);
router.post('/:id/visits', protect, authorize('admin', 'doctor'), validate(visitSchema), addVisit);
router.get('/:id', protect, authorize('admin', 'receptionist', 'doctor'), getPatientById);
router.delete('/:id', protect, authorize('admin', 'receptionist'), deletePatient);

// EHR File Upload routes
router.post('/:id/visits/:visitId/upload', protect, authorize('admin', 'doctor'), uploadEHR.single('file'), uploadEHRFile);
router.delete('/:id/visits/:visitId/upload/:filename', protect, authorize('admin', 'doctor'), deleteEHRFile);



module.exports = router;
