const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema(
  {
    tableNumber: { type: Number, required: true },
    type: {
      type: String,
      enum: ['Waiter_Call', 'Cash_Bill_Request'],
      required: true,
    },
    reason: { type: String, required: true }, // e.g. "Water", "Tissue", "Cutlery", "Assistance", "Collect Cash: 1250 BDT"
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null },
    resolved: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Alert', alertSchema);