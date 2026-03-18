// Adding a quick /users endpoint to fetch users for the admin assignment
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect, authorize } = require('../middleware/authMiddleware');

// Get all users (admin only)
router.get('/', protect, authorize('admin'), async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// Get maintenance users only (for admin assignment dropdown)
router.get('/maintenance', protect, authorize('admin'), async (req, res) => {
  try {
    const users = await User.find({ role: 'maintenance' }).select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Server Error' });
  }
});

module.exports = router;
