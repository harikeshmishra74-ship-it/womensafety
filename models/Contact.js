const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true },
  phone_number: { type: String, required: true },
  relationship: { type: String, required: true, trim: true }
});

module.exports = mongoose.model('Contact', contactSchema);
