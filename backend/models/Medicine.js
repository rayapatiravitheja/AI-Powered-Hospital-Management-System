const mongoose = require('mongoose');

const MedicineSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    category: {
        type: String,
        required: true
    },
    description: String,
    price: {
        type: Number,
        default: 0
    },
    stock: {
        type: Number,
        default: 100
    },
    minStockLevel: {
        type: Number,
        default: 10
    },

    isEssential: {
        type: Boolean,
        default: true
    }
});

module.exports = mongoose.model('Medicine', MedicineSchema);
