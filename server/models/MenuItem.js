const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    category: {
      type: String,
      required: true,
      enum: ['Burgers & Mains', 'Starters', 'Drinks', 'Desserts', 'Add-ons'],
    },
    image: { type: String, required: true },
    inStock: { type: Boolean, default: true },
    spiceOrSweetLevel: {
      type: String,
      enum: ['None', 'Mild', 'Medium', 'Hot', 'Extra Spicy', 'Sweet'],
      default: 'None',
    },
    isUpsellItem: { type: Boolean, default: false },
    suggestedUpsells: [{ type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem' }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('MenuItem', menuItemSchema);