const express = require('express');
const router = express.Router();
const Table = require('../models/Table');

// Get all tables
router.get('/', async (req, res) => {
  try {
    const tables = await Table.find().sort({ tableNumber: 1 });
    res.json(tables);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add a table
router.post('/', async (req, res) => {
  try {
    const { tableNumber, capacity } = req.body;
    const exists = await Table.findOne({ tableNumber });
    if (exists) {
      return res.status(400).json({ message: `Table ${tableNumber} already exists` });
    }
    const table = await Table.create({ tableNumber, capacity: capacity || 4 });
    res.status(201).json(table);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete a table
router.delete('/:id', async (req, res) => {
  try {
    await Table.findByIdAndDelete(req.params.id);
    res.json({ message: 'Table removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;