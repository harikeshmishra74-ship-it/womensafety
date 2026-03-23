const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  username: { type: String, required: true, unique: true, trim: true, lowercase: true },
  phone_number: { type: String, required: true },
  password: { type: String, required: true },
  verified_status: { type: Boolean, default: false },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  registration_date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
