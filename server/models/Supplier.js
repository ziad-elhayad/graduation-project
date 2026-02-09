const mongoose = require('mongoose');

const supplierSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    contactPerson: String,
    email: {
        type: String,
        required: true
    },
    phone: String,
    address: String,
    website: String,
    isActive: {
        type: Boolean,
        default: true
    },
    rating: {
        type: Number,
        min: 1,
        max: 5,
        default: 5
    },
    notes: String
}, {
    timestamps: true
});

module.exports = mongoose.model('Supplier', supplierSchema);
