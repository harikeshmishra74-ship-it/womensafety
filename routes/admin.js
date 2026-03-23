const express = require('express');
const User = require('../models/User');
const Contact = require('../models/Contact');
const SOS = require('../models/SOS');
const { adminAuth } = require('../middleware/auth');
const router = express.Router();

// Get all users
router.get('/users', adminAuth, async (req, res) => {
  try {
    const users = await User.find({ role: 'user' }).select('-password').sort({ registration_date: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// Get single user details
router.get('/user/:id', adminAuth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found.' });

    const contacts = await Contact.find({ user_id: req.params.id });
    const sosAlerts = await SOS.find({ user_id: req.params.id }).sort({ timestamp: -1 });

    res.json({ user, contacts, sosAlerts });
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// Get all SOS alerts
router.get('/sos', adminAuth, async (req, res) => {
  try {
    const alerts = await SOS.find().sort({ timestamp: -1 }).populate('user_id', 'name username phone_number');
    res.json(alerts);
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// Get all contacts
router.get('/contacts', adminAuth, async (req, res) => {
  try {
    const contacts = await Contact.find().populate('user_id', 'name username');
    res.json(contacts);
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
});

module.exports = router;
