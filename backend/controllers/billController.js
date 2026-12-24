const Bill = require('../models/Bill');
const Settings = require('../models/Settings');
const Patient = require('../models/Patient');
const isValidMongoId = (value = '') => /^[a-fA-F0-9]{24}$/.test(String(value));

// @desc    Doctor creates a draft bill
// @route   POST /api/bills/draft
exports.createDraftBill = async (req, res) => {
    try {
        const { patientId, doctorNotes, items } = req.body;
        if (!isValidMongoId(patientId)) {
            return res.status(400).json({ message: 'Invalid patient ID' });
        }

        const patient = await Patient.findById(patientId);
        if (!patient) return res.status(404).json({ message: 'Patient not found' });

        // Get & Increment Bill Number
        let settings = await Settings.findOne();
        if (!settings) {
            settings = new Settings({ lastBillNumber: 1000 });
        }
        settings.lastBillNumber += 1;
        await settings.save();

        const billNumber = `BL-${settings.lastBillNumber}`;

        const bill = new Bill({
            billNumber,
            patient: patientId,
            patientName: patient.name,
            doctorNotes,
            items: items || [],
            totalAmount: items ? items.reduce((acc, item) => acc + (item.amount || 0), 0) : 0,
            status: 'Draft'
        });

        await bill.save();
        res.status(201).json(bill);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc    Get bill by bill number
// @route   GET /api/bills/number/:billNumber
exports.getBillByNumber = async (req, res) => {
    try {
        const bill = await Bill.findOne({ billNumber: req.params.billNumber.toUpperCase() });
        if (!bill) return res.status(404).json({ message: 'Bill not found' });
        res.json(bill);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc    Finalize and pay bill
// @route   PUT /api/bills/finalize/:id
exports.finalizeBill = async (req, res) => {
    try {
        const { items, totalAmount } = req.body;
        const bill = await Bill.findByIdAndUpdate(req.params.id, {
            items,
            totalAmount,
            status: 'Paid',
            dateGenerated: new Date()
        }, { new: true });

        if (!bill) return res.status(404).json({ message: 'Bill not found' });

        // Decrement stock for medicines
        const Medicine = require('../models/Medicine');
        for (const item of items) {
            await Medicine.findOneAndUpdate(
                { name: item.description },
                { $inc: { stock: -1 } } // Decrement by 1 per prescription entry
            );
        }

        res.json(bill);

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getPatientBills = async (req, res) => {
    try {
        if (!isValidMongoId(req.params.patientId)) {
            return res.status(400).json({ message: 'Invalid patient ID' });
        }
        const bills = await Bill.find({ patient: req.params.patientId }).sort({ dateGenerated: -1 });
        res.json(bills);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getAllBills = async (req, res) => {
    try {
        const bills = await Bill.find().sort({ dateGenerated: -1 });
        res.json(bills);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc    Mark bill medicines as dispensed
// @route   PUT /api/bills/dispense/:id
exports.dispenseBill = async (req, res) => {
    try {
        if (!isValidMongoId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid bill ID' });
        }
        const bill = await Bill.findByIdAndUpdate(
            req.params.id,
            { dispensed: true, dispensedAt: new Date() },
            { new: true }
        );
        if (!bill) return res.status(404).json({ message: 'Bill not found' });
        res.json(bill);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
