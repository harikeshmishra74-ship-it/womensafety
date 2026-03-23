# Smart Women Safety AI 🛡️

An AI-powered emergency and safety system designed to help women quickly send alerts and get help during dangerous situations.

## 🚀 Features

- **SOS Emergency Button**: Instant alert to emergency contacts.
- **AI Chatbot**: Intelligent safety assistant for tips and guidance.
- **Live Location Sharing**: Share real-time location with trusted contacts.
- **Voice-Activated Alerts**: Trigger SOS using voice commands.
- **Fake Call Functionality**: Escape uncomfortable situations with a simulated call.
- **Nearby Help Centers**: Locator for police stations and hospitals.
- **Secure Admin Dashboard**: For monitoring and managing safety alerts.

## 🛠️ Technology Stack

- **Backend**: Node.js, Express.js
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Database**: MongoDB
- **Communication**: Twilio API (for SMS/Calls)
- **AI**: Groq API (for Chatbot)

## 💻 Local Setup

1. **Clone the repository**:
   ```bash
   git clone <your-repository-url>
   cd womensafety
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file in the root directory and add the following:
   ```env
   PORT=3000
   MONGO_URI=mongodb://127.0.0.1:27017/womensafety
   JWT_SECRET=your_secret_key
   GROQ_API_KEY=your_groq_api_key
   TWILIO_ACCOUNT_SID=your_twilio_sid
   TWILIO_AUTH_TOKEN=your_twilio_token
   TWILIO_PHONE_NUMBER=your_twilio_number
   ```

4. **Start the server**:
   ```bash
   npm start
   ```
   The app will be available at `http://localhost:3000`.

## 📜 License

Distributed under the MIT License.
