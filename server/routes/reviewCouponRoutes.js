const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const Coupon = require('../models/Coupon');
const Order = require('../models/Order');

// Get all reviews (for Admin)
router.get('/reviews', async (req, res) => {
  try {
    const reviews = await Review.find().sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Submit review & generate unique loyalty coupon
router.post('/reviews', async (req, res) => {
  try {
    const { orderId, tableNumber, foodRating, serviceRating, comment } = req.body;

    const review = await Review.create({
      orderId,
      tableNumber,
      foodRating,
      serviceRating,
      comment,
    });

    await Order.findByIdAndUpdate(orderId, { isReviewed: true });

    // Generate unique 10% loyalty coupon for next visit
    const randomSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
    const code = `DINE10-${randomSuffix}`;

    const coupon = await Coupon.create({
      code,
      discountPercent: 10,
      generatedForTable: tableNumber,
    });

    res.status(201).json({ review, coupon });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Validate a coupon code in cart
router.post('/coupons/validate', async (req, res) => {
  try {
    const { code } = req.body;
    const coupon = await Coupon.findOne({
      code: code.trim().toUpperCase(),
      isUsed: false,
    });

    if (!coupon) {
      return res.status(404).json({ message: 'Invalid or already used coupon code' });
    }

    res.json({
      code: coupon.code,
      discountPercent: coupon.discountPercent,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;