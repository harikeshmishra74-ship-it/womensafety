const express = require('express');
const { auth } = require('../middleware/auth');
const router = express.Router();

const SYSTEM_PROMPT = `You are a Women Safety AI Assistant. Your role is to provide helpful, empathetic, and actionable safety advice to women in various situations. You should:
- Provide practical safety tips
- Suggest emergency actions when needed
- Be calm, reassuring, and supportive
- Recommend contacting emergency services when appropriate
- Help with personal safety planning
- Provide information about women's rights and resources
Keep responses concise, clear, and actionable. Always prioritize the user's safety.`;

// Chatbot message
router.post('/message', auth, async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: 'Message is required.' });

    const apiKey = process.env.GROQ_API_KEY;

    // If no API key, use rule-based responses
    if (!apiKey || apiKey === 'your_groq_api_key_here') {
      const reply = getRuleBasedResponse(message);
      return res.json({ reply });
    }

    // Call Groq API
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: message }
        ],
        max_tokens: 500,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const reply = getRuleBasedResponse(message);
      return res.json({ reply });
    }

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content || getRuleBasedResponse(message);
    res.json({ reply });
  } catch (err) {
    const reply = getRuleBasedResponse(req.body.message || '');
    res.json({ reply });
  }
});

function getRuleBasedResponse(message) {
  const msg = message.toLowerCase();

  if (msg.includes('follow') || msg.includes('stalking') || msg.includes('someone following')) {
    return "If someone is following you:\n\n1. Stay calm and walk confidently toward a crowded, well-lit area\n2. Enter a nearby shop, restaurant, or public building\n3. Call a trusted person and stay on the phone\n4. If you feel in immediate danger, call emergency services (112/100)\n5. Use the SOS button in this app to alert your emergency contacts\n6. Do not go home if the person is still following you";
  }

  if (msg.includes('travel') || msg.includes('traveling') || msg.includes('trip') || msg.includes('journey')) {
    return "Travel safety tips:\n\n1. Share your live location with trusted contacts\n2. Keep emergency numbers saved and easily accessible\n3. Avoid isolated areas, especially at night\n4. Use verified transportation services\n5. Keep your phone charged at all times\n6. Trust your instincts – if something feels wrong, leave the situation\n7. Keep a copy of important documents separately";
  }

  if (msg.includes('night') || msg.includes('dark') || msg.includes('late')) {
    return "Staying safe at night:\n\n1. Stick to well-lit, busy streets\n2. Walk with confidence and stay alert\n3. Keep your phone charged and accessible\n4. Share your location with someone you trust\n5. Avoid wearing headphones – stay aware of your surroundings\n6. Have your keys ready before reaching your door\n7. Consider using the buddy system";
  }

  if (msg.includes('harass') || msg.includes('harassment')) {
    return "If you're being harassed:\n\n1. Firmly say 'NO' or 'STOP' loudly to draw attention\n2. Document everything – save messages, take screenshots\n3. Report to authorities – file an FIR at the nearest police station\n4. Reach out to women's helplines: 181 (Women Helpline) or 1091\n5. Don't blame yourself – harassment is never your fault\n6. Seek support from trusted friends, family, or counselors";
  }

  if (msg.includes('cab') || msg.includes('taxi') || msg.includes('ride') || msg.includes('uber') || msg.includes('ola')) {
    return "Cab/ride safety tips:\n\n1. Always share trip details with a trusted contact\n2. Verify the driver and vehicle details before getting in\n3. Sit in the back seat and keep windows partially open\n4. Track the route on your phone\n5. If you feel unsafe, ask the driver to stop at a crowded place\n6. Always book through official apps – avoid unknown vehicles";
  }

  if (msg.includes('help') || msg.includes('emergency') || msg.includes('danger')) {
    return "Emergency steps:\n\n1. Press the SOS button immediately to alert your contacts\n2. Call 112 (National Emergency) or 100 (Police)\n3. Women's Helpline: 181\n4. Try to move to a safe, crowded location\n5. Make noise – shout for help\n6. Use the Fake Call feature to create a distraction if needed";
  }

  if (msg.includes('self defense') || msg.includes('self-defense') || msg.includes('protect myself')) {
    return "Self-defense basics:\n\n1. Be aware of your surroundings at all times\n2. Target vulnerable points: eyes, nose, throat, groin, knees\n3. Use everyday objects as defensive tools (keys, umbrella, bag)\n4. Practice assertive body language\n5. Take a self-defense class if possible\n6. Remember: Your safety is the priority – run if you can";
  }

  return "I'm your Safety AI Assistant. I can help you with:\n\n• Safety tips for traveling, nighttime, or using cabs\n• What to do if someone is following you\n• How to handle harassment\n• Self-defense basics\n• Emergency helpline numbers\n• Using app features like SOS, Fake Call, and Location Sharing\n\nFeel free to ask me anything about personal safety!";
}

module.exports = router;
