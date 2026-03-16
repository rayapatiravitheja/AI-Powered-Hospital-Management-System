const path = require('path');
const fs = require('fs');
const Patient = require('../models/Patient');
const { logAudit } = require('./auditController');
const isValidMongoId = (value = '') => /^[a-fA-F0-9]{24}$/.test(String(value));

// @desc  Upload a lab report / scan / PDF for a patient visit
// @route POST /api/patients/:id/visits/:visitId/upload
exports.uploadEHRFile = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const { id: patientId, visitId } = req.params;
        if (!isValidMongoId(patientId)) {
            return res.status(400).json({ message: 'Invalid patient ID' });
        }
        const patient = await Patient.findById(patientId);
        if (!patient) return res.status(404).json({ message: 'Patient not found' });

        const visit = patient.visits.id(visitId);
        if (!visit) return res.status(404).json({ message: 'Visit not found' });

        // Store the filename in the visit's labReports array
        const fileUrl = `/uploads/ehr/${req.file.filename}`;
        visit.labReports.push(fileUrl);
        await patient.save();

        await logAudit({
            patientId,
            visitId,
            action: 'UPLOAD_FILE',
            req,
            changes: {
                file: req.file.originalname,
                size: req.file.size,
                storedAs: req.file.filename
            }
        });

        res.status(201).json({
            message: 'File uploaded successfully',
            fileUrl,
            fileName: req.file.originalname,
            size: req.file.size
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc  Delete a lab report file from a visit
// @route DELETE /api/patients/:id/visits/:visitId/upload/:filename
exports.deleteEHRFile = async (req, res) => {
    try {
        const { id: patientId, visitId, filename } = req.params;
        if (!isValidMongoId(patientId)) {
            return res.status(400).json({ message: 'Invalid patient ID' });
        }
        const patient = await Patient.findById(patientId);
        if (!patient) return res.status(404).json({ message: 'Patient not found' });

        const visit = patient.visits.id(visitId);
        if (!visit) return res.status(404).json({ message: 'Visit not found' });

        const fileUrl = `/uploads/ehr/${filename}`;
        const idx = visit.labReports.indexOf(fileUrl);
        if (idx === -1) return res.status(404).json({ message: 'File not found in records' });

        // Remove from DB
        visit.labReports.splice(idx, 1);
        await patient.save();

        // Remove from disk
        const filePath = path.join(__dirname, '..', 'uploads', 'ehr', filename);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

        await logAudit({
            patientId,
            visitId,
            action: 'DELETE_VISIT',
            req,
            changes: { deletedFile: filename }
        });

        res.json({ message: 'File deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
