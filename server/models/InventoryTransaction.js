const mongoose = require('mongoose');

const inventoryTransactionSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    },
    type: {
        type: String,
        required: true,
        enum: ['in', 'out', 'adjustment']
    },
    quantity: {
        type: Number,
        required: true
    },
    unitCost: Number,
    totalCost: Number,
    reference: String, // e.g., PO Number, SO Number
    notes: String,
    performedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('InventoryTransaction', inventoryTransactionSchema);
