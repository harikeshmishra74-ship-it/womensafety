const express = require('express');
const Contact = require('../models/Contact');
const { auth } = require('../middleware/auth');
const router = express.Router();

// Add contact
router.post('/add', auth, async (req, res) => {
  try {
    const { name, phone_number, relationship } = req.body;
    if (!name || !phone_number || !relationship) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    const contact = new Contact({
      user_id: req.user.id,
      name,
      phone_number,
      relationship
    });

    await contact.save();
    res.status(201).json({ message: 'Contact added successfully.', contact });
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// Get all contacts for user
router.get('/', auth, async (req, res) => {
  try {
    const contacts = await Contact.find({ user_id: req.user.id });
    res.json(contacts);
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// Update contact
router.put('/:id', auth, async (req, res) => {
  try {
    const contact = await Contact.findOne({ _id: req.params.id, user_id: req.user.id });
    if (!contact) return res.status(404).json({ error: 'Contact not found.' });

    const { name, phone_number, relationship } = req.body;
    if (name) contact.name = name;
    if (phone_number) contact.phone_number = phone_number;
    if (relationship) contact.relationship = relationship;

    await contact.save();
    res.json({ message: 'Contact updated.', contact });
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// Delete contact
router.delete('/:id', auth, async (req, res) => {
  try {
    const contact = await Contact.findOneAndDelete({ _id: req.params.id, user_id: req.user.id });
    if (!contact) return res.status(404).json({ error: 'Contact not found.' });
    res.json({ message: 'Contact deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
});

module.exports = router;
