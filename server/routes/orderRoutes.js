const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Table = require('../models/Table');
const Coupon = require('../models/Coupon');
const Alert = require('../models/Alert');

// Get all orders (for Admin & Kitchen)
router.get('/', async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get active unpaid order for a specific table
router.get('/table/:tableNumber', async (req, res) => {
  try {
    const orders = await Order.find({
      tableNumber: Number(req.params.tableNumber),
      paymentStatus: { $ne: 'Paid' },
      status: { $ne: 'Cancelled' },
    }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Place a new order
router.post('/', async (req, res) => {
  try {
    const { tableNumber, items, subtotal, couponCode, splitCount } = req.body;

    let discountAmount = 0;
    let validCouponCode = '';

    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), isUsed: false });
      if (coupon) {
        discountAmount = Math.round((subtotal * coupon.discountPercent) / 100);
        validCouponCode = coupon.code;
        coupon.isUsed = true;
        await coupon.save();
      }
    }

    const totalAmount = Math.max(0, subtotal - discountAmount);

    const newOrder = await Order.create({
      tableNumber,
      items,
      subtotal,
      discountAmount,
      couponApplied: validCouponCode,
      totalAmount,
      splitCount: splitCount || 1,
      status: 'Pending',
    });

    await Table.findOneAndUpdate({ tableNumber }, { status: 'Occupied' });

    // Emit real-time alert to Admin & Kitchen
    req.io.emit('new_order', newOrder);
    req.io.to(`table_${tableNumber}`).emit('order_updated', newOrder);

    res.status(201).json(newOrder);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Admin accepts order and sets cooking timer
router.put('/:id/accept', async (req, res) => {
  try {
    const { cookingMinutes } = req.body;
    const mins = Number(cookingMinutes) || 15;
    const now = new Date();
    const cookingEndTime = new Date(now.getTime() + mins * 60000);

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      {
        status: 'Cooking',
        cookingMinutes: mins,
        acceptedAt: now,
        cookingEndTime,
      },
      { new: true }
    );

    req.io.emit('order_status_changed', order);
    req.io.to(`table_${order.tableNumber}`).emit('order_updated', order);

    res.json(order);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update order status (Ready, Served, Cancelled)
router.put('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    req.io.emit('order_status_changed', order);
    req.io.to(`table_${order.tableNumber}`).emit('order_updated', order);

    res.json(order);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Process Payment (Online Sandbox or Cash Request)
router.put('/:id/pay', async (req, res) => {
  try {
    const { paymentMethod } = req.body; // 'bKash', 'Nagad', 'SSLCommerz', 'Cash'
    const order = await Order.findById(req.params.id);

    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (paymentMethod === 'Cash') {
      order.paymentMethod = 'Cash';
      order.paymentStatus = 'Cash_Requested';
      await order.save();

      const cashAlert = await Alert.create({
        tableNumber: order.tableNumber,
        type: 'Cash_Bill_Request',
        reason: `Collect Cash Bill: ৳${order.totalAmount} (Order #${order._id.toString().slice(-4).toUpperCase()})`,
        orderId: order._id,
      });

      req.io.emit('new_alert', cashAlert);
      req.io.emit('order_status_changed', order);
      req.io.to(`table_${order.tableNumber}`).emit('order_updated', order);

      return res.json({ order, alert: cashAlert });
    } else {
      // Online Payment Sandbox Instant Verification
      order.paymentMethod = paymentMethod;
      order.paymentStatus = 'Paid';
      order.transactionId = `TXN-${Date.now().toString().slice(-6)}`;
      await order.save();

      await Table.findOneAndUpdate(
        { tableNumber: order.tableNumber },
        { status: 'Available' }
      );

      req.io.emit('order_status_changed', order);
      req.io.to(`table_${order.tableNumber}`).emit('order_updated', order);

      return res.json({ order });
    }
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Admin confirms Cash Payment received
router.put('/:id/confirm-cash', async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      {
        paymentStatus: 'Paid',
        transactionId: `CASH-${Date.now().toString().slice(-5)}`,
      },
      { new: true }
    );

    await Table.findOneAndUpdate(
      { tableNumber: order.tableNumber },
      { status: 'Available' }
    );

    await Alert.updateMany({ orderId: order._id }, { resolved: true });

    req.io.emit('order_status_changed', order);
    req.io.emit('alerts_updated');
    req.io.to(`table_${order.tableNumber}`).emit('order_updated', order);

    res.json(order);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;