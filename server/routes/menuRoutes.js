const express = require('express');
const router = express.Router();
const MenuItem = require('../models/MenuItem');

// Get all menu items (populated with suggested upsells)
router.get('/', async (req, res) => {
  try {
    const items = await MenuItem.find()
      .populate('suggestedUpsells', 'name price image inStock category')
      .sort({ category: 1, createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create menu item
router.post('/', async (req, res) => {
  try {
    const newItem = await MenuItem.create(req.body);
    const populated = await MenuItem.findById(newItem._id).populate(
      'suggestedUpsells',
      'name price image inStock category'
    );
    req.io.emit('menu_updated');
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update menu item (price, stock status, upsells, etc.)
router.put('/:id', async (req, res) => {
  try {
    const updated = await MenuItem.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    }).populate('suggestedUpsells', 'name price image inStock category');
    req.io.emit('menu_updated');
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete menu item
router.delete('/:id', async (req, res) => {
  try {
    await MenuItem.findByIdAndDelete(req.params.id);
    req.io.emit('menu_updated');
    res.json({ message: 'Menu item deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;