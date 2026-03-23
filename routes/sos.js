const express = require('express');
const SOS = require('../models/SOS');
const Contact = require('../models/Contact');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const cloudinary = require('cloudinary').v2;
const router = express.Router();

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Send SOS Alert
router.post('/alert', auth, async (req, res) => {
  try {
    const { latitude, longitude, image_base64 } = req.body;
    console.log(`🚨 SOS Alert Received: Lat=${latitude}, Lng=${longitude}, ImagePresent=${!!image_base64}`);
    if (latitude === undefined || longitude === undefined) {
      return res.status(400).json({ error: 'Location coordinates are required.' });
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found.' });

    let image_url = null;
    let media_sent_status = false;

    if (image_base64) {
      try {
        console.log('📤 Uploading image to Cloudinary...');
        const uploadResponse = await cloudinary.uploader.upload(image_base64, {
          folder: 'womensafety/sos'
        });
        image_url = uploadResponse.secure_url;
        media_sent_status = true;
        console.log(`✅ Image uploaded to Cloudinary: ${image_url}`);
      } catch (err) {
        console.error('❌ Cloudinary upload failed:', err.message);
      }
    }

    const sos = new SOS({
      user_id: req.user.id,
      user_name: user.name,
      phone_number: user.phone_number,
      latitude,
      longitude,
      image_url,
      media_sent_status,
      alert_status: 'sent'
    });

    await sos.save();

    // Get emergency contacts
    const contacts = await Contact.find({ user_id: req.user.id });

    // Check if Twilio is configured
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const twilioPhone = process.env.TWILIO_PHONE_NUMBER;

    let smsSentCount = 0;
    let smsFailedCount = 0;
    let smsDetails = [];

    if (accountSid && authToken && twilioPhone && accountSid !== 'your_twilio_account_sid') {
      const twilio = require('twilio')(accountSid, authToken);
      let messageBody = `EMERGENCY ALERT! ${user.name} may be in danger.\nLocation: https://maps.google.com/?q=${latitude},${longitude}`;
      
      if (image_url) {
        messageBody += `\n\nImage: ${image_url}`;
      }

      const smsPromises = contacts.map(async (contact) => {
        let formattedPhone = contact.phone_number.trim();
        if (!formattedPhone.startsWith('+')) {
          formattedPhone = '+91' + formattedPhone.replace(/^0/, '');
        }

        try {
          await twilio.messages.create({
            body: messageBody,
            from: twilioPhone,
            to: formattedPhone
          });
          console.log(`📱 SMS Alert sent to ${contact.name} (${formattedPhone})`);
          return { status: 'fulfilled', contact: contact.name };
        } catch (err) {
          console.error(`❌ SMS Alert failed for ${contact.name} (${formattedPhone}):`, err.message);
          return { status: 'rejected', contact: contact.name, error: err.message };
        }
      });

      const results = await Promise.all(smsPromises);
      smsSentCount = results.filter(r => r.status === 'fulfilled').length;
      smsFailedCount = results.filter(r => r.status === 'rejected').length;
      smsDetails = results;
    } else {
      console.log('⚠️ Twilio not configured. Real SMS alerts were not sent.');
    }

    res.status(201).json({
      message: 'SOS alert processed successfully!',
      alert: sos,
      contacts_found: contacts.length,
      sms_sent: smsSentCount,
      sms_failed: smsFailedCount,
      sms_details: smsDetails,
      contacts: contacts.map(c => ({ name: c.name, phone: c.phone_number }))
    });
  } catch (err) {
    console.error('SOS Alert error:', err);
    res.status(500).json({ error: 'Server error processing SOS.' });
  }
});

// Get SOS history
router.get('/history', auth, async (req, res) => {
  try {
    const alerts = await SOS.find({ user_id: req.user.id }).sort({ timestamp: -1 });
    res.json(alerts);
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
});

module.exports = router;
