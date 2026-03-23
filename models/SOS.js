const mongoose = require('mongoose');

const sosSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  user_name: { type: String, required: true },
  phone_number: { type: String, required: true },
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  timestamp: { type: Date, default: Date.now },
  alert_status: { type: String, enum: ['sent', 'received', 'resolved'], default: 'sent' },
  image_url: { type: String },
  media_sent_status: { type: Boolean, default: false }
});

module.exports = mongoose.model('SOS', sosSchema);
