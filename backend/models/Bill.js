const mongoose = require('mongoose');

const BillSchema = new mongoose.Schema({
    billNumber: {
        type: String,
        unique: true,
        required: true
    },
    patient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient',
        required: true
    },
    patientName: String,
    doctor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Doctor'
    },
    items: [{
        description: String,
        quantity: {
            type: Number,
            default: 1
        },
        unitPrice: {
            type: Number,
            default: 0
        },
        amount: {
            type: Number,
            default: 0
        }
    }],

    totalAmount: {
        type: Number,
        default: 0
    },
    doctorNotes: String,
    status: {
        type: String,
        enum: ['Draft', 'Pending', 'Paid', 'Cancelled'],
        default: 'Draft'
    },
    dateGenerated: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Bill', BillSchema);
