const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Review = require('../models/Review');

router.get('/', async (req, res) => {
  try {
    const paidOrders = await Order.find({ paymentStatus: 'Paid' });

    const totalRevenue = paidOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const totalOrders = paidOrders.length;

    // Table-wise earnings
    const tableMap = {};
    // Best-selling items
    const itemMap = {};

    paidOrders.forEach((order) => {
      tableMap[order.tableNumber] = (tableMap[order.tableNumber] || 0) + order.totalAmount;

      order.items.forEach((item) => {
        if (!itemMap[item.name]) {
          itemMap[item.name] = { name: item.name, qty: 0, revenue: 0 };
        }
        itemMap[item.name].qty += item.quantity;
        itemMap[item.name].revenue += item.price * item.quantity;
      });
    });

    const tableEarnings = Object.entries(tableMap)
      .map(([tableNumber, revenue]) => ({ tableNumber: Number(tableNumber), revenue }))
      .sort((a, b) => b.revenue - a.revenue);

    const bestSellers = Object.values(itemMap)
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 6);

    const reviews = await Review.find().sort({ createdAt: -1 }).limit(15);

    const avgFoodRating =
      reviews.length > 0
        ? (reviews.reduce((sum, r) => sum + r.foodRating, 0) / reviews.length).toFixed(1)
        : '5.0';

    const avgServiceRating =
      reviews.length > 0
        ? (reviews.reduce((sum, r) => sum + r.serviceRating, 0) / reviews.length).toFixed(1)
        : '5.0';

    res.json({
      totalRevenue,
      totalOrders,
      avgFoodRating,
      avgServiceRating,
      tableEarnings,
      bestSellers,
      reviews,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;