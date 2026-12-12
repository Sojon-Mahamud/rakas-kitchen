const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  menuItem: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem', required: true },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
  customNote: { type: String, default: '' },
  addedBy: { type: String, default: 'Guest' }, // For shared table cart identification
});

const orderSchema = new mongoose.Schema(
  {
    tableNumber: { type: Number, required: true },
    items: [orderItemSchema],
    subtotal: { type: Number, required: true },
    discountAmount: { type: Number, default: 0 },
    couponApplied: { type: String, default: '' },
    totalAmount: { type: Number, required: true },
    splitCount: { type: Number, default: 1 },
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Cooking', 'Ready', 'Served', 'Cancelled'],
      default: 'Pending',
    },
    cookingMinutes: { type: Number, default: 0 },
    cookingEndTime: { type: Date, default: null },
    acceptedAt: { type: Date, default: null },
    paymentMethod: {
      type: String,
      enum: ['Unpaid', 'bKash', 'Nagad', 'SSLCommerz', 'Cash'],
      default: 'Unpaid',
    },
    paymentStatus: {
      type: String,
      enum: ['Unpaid', 'Cash_Requested', 'Paid'],
      default: 'Unpaid',
    },
    transactionId: { type: String, default: '' },
    isReviewed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);