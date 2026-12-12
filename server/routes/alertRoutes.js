const express = require('express');
const router = express.Router();
const Alert = require('../models/Alert');

// Get all unresolved alerts
router.get('/', async (req, res) => {
  try {
    const alerts = await Alert.find({ resolved: false }).sort({ createdAt: -1 });
    res.json(alerts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Customer triggers "Call Waiter"
router.post('/', async (req, res) => {
  try {
    const { tableNumber, reason } = req.body;
    const alert = await Alert.create({
      tableNumber,
      type: 'Waiter_Call',
      reason: reason || 'General Assistance',
    });

    req.io.emit('new_alert', alert);
    res.status(201).json(alert);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Admin marks alert as resolved
router.put('/:id/resolve', async (req, res) => {
  try {
    const alert = await Alert.findByIdAndUpdate(
      req.params.id,
      { resolved: true },
      { new: true }
    );
    req.io.emit('alerts_updated');
    res.json(alert);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;