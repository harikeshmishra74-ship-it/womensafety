const express = require('express');
const router = express.Router();

// In-memory OTP store (phone -> { otp, expiresAt })
const otpStore = new Map();

// Send OTP
router.post('/send', async (req, res) => {
  try {
    const { phone_number } = req.body;
    if (!phone_number) return res.status(400).json({ error: 'Phone number is required.' });

    // Generate 6-digit OTP
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes

    // Store OTP
    otpStore.set(phone_number, { otp, expiresAt });

    // Check if Twilio is configured
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const twilioPhone = process.env.TWILIO_PHONE_NUMBER;

    if (!accountSid || !authToken || !twilioPhone ||
        accountSid === 'your_twilio_account_sid' ||
        authToken === 'your_twilio_auth_token') {
      console.error(`❌ Twilio credentials are not configured properly.`);
      return res.status(500).json({ error: 'SMS service is currently unavailable. Please contact the administrator.' });
    }

    // Send via Twilio
    const twilio = require('twilio')(accountSid, authToken);

    // Format phone number — add +91 if not already prefixed
    let formattedPhone = phone_number.trim();
    if (!formattedPhone.startsWith('+')) {
      formattedPhone = '+91' + formattedPhone.replace(/^0/, '');
    }

    await twilio.messages.create({
      body: `Your Smart Women Safety AI verification code is: ${otp}. Valid for 5 minutes.`,
      from: twilioPhone,
      to: formattedPhone
    });

    console.log(`📱 SMS OTP sent to ${formattedPhone}`);
    res.json({ message: 'OTP sent to your phone number!' });

  } catch (err) {
    console.error('OTP send error:', err.message);
    const phone = req.body.phone_number;
    // Remove OTP from store if SMS failed
    otpStore.delete(phone);
    res.status(500).json({ error: 'Failed to send OTP SMS. Please verify your phone number or try again later.' });
  }
});

// Verify OTP
router.post('/verify', (req, res) => {
  try {
    const { phone_number, otp } = req.body;
    if (!phone_number || !otp) {
      return res.status(400).json({ error: 'Phone number and OTP are required.' });
    }

    const stored = otpStore.get(phone_number);
    if (!stored) {
      return res.status(400).json({ error: 'No OTP found. Please request a new one.' });
    }

    if (Date.now() > stored.expiresAt) {
      otpStore.delete(phone_number);
      return res.status(400).json({ error: 'OTP has expired. Please request a new one.' });
    }

    if (stored.otp !== otp.trim()) {
      return res.status(400).json({ error: 'Invalid OTP. Please try again.' });
    }

    // OTP verified — clean up
    otpStore.delete(phone_number);
    res.json({ message: 'Phone number verified successfully!', verified: true });

  } catch (err) {
    res.status(500).json({ error: 'Verification failed.' });
  }
});

module.exports = router;
