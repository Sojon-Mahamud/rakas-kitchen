const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true },
    discountPercent: { type: Number, required: true, default: 10 },
    isUsed: { type: Boolean, default: false },
    generatedForTable: { type: Number },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Coupon', couponSchema);