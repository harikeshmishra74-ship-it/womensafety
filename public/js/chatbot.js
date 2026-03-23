/* ===== AI Chatbot Widget ===== */

function initChatbot() {
  // Create FAB
  const fab = document.createElement('button');
  fab.className = 'chatbot-fab';
  fab.innerHTML = '💬';
  fab.title = 'Safety AI Assistant';
  fab.onclick = () => {
    const panel = document.querySelector('.chatbot-panel');
    panel.classList.toggle('open');
    if (panel.classList.contains('open')) {
      panel.querySelector('input').focus();
    }
  };

  // Create Panel
  const panel = document.createElement('div');
  panel.className = 'chatbot-panel';
  panel.innerHTML = `
    <div class="chatbot-header">
      <h4>🤖 Safety AI Assistant</h4>
      <button onclick="this.closest('.chatbot-panel').classList.remove('open')" style="background:none;border:none;color:#fff;font-size:1.2rem;cursor:pointer">✕</button>
    </div>
    <div class="chatbot-messages" id="chatMessages">
      <div class="chat-msg bot">Hi! I'm your Safety AI Assistant. How can I help you stay safe today? 😊</div>
    </div>
    <div class="chatbot-input">
      <input type="text" id="chatInput" placeholder="Ask me about safety tips..." onkeydown="if(event.key==='Enter')sendChatMessage()">
      <button onclick="sendChatMessage()">Send</button>
    </div>`;

  document.body.appendChild(fab);
  document.body.appendChild(panel);
}

async function sendChatMessage() {
  const input = document.getElementById('chatInput');
  const msg = input.value.trim();
  if (!msg) return;

  const messages = document.getElementById('chatMessages');

  // Add user message
  const userDiv = document.createElement('div');
  userDiv.className = 'chat-msg user';
  userDiv.textContent = msg;
  messages.appendChild(userDiv);
  input.value = '';
  messages.scrollTop = messages.scrollHeight;

  // Add typing indicator
  const typing = document.createElement('div');
  typing.className = 'chat-msg bot';
  typing.textContent = 'Thinking...';
  typing.id = 'typing';
  messages.appendChild(typing);
  messages.scrollTop = messages.scrollHeight;

  try {
    const data = await apiFetch('/api/chatbot/message', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ message: msg })
    });

    typing.remove();
    const botDiv = document.createElement('div');
    botDiv.className = 'chat-msg bot';
    botDiv.textContent = data.reply;
    messages.appendChild(botDiv);
  } catch (err) {
    typing.remove();
    const errDiv = document.createElement('div');
    errDiv.className = 'chat-msg bot';
    errDiv.textContent = "Sorry, I couldn't process that. Please try again.";
    messages.appendChild(errDiv);
  }

  messages.scrollTop = messages.scrollHeight;
}

// Auto-init if user is logged in
document.addEventListener('DOMContentLoaded', () => {
  if (isLoggedIn() && !isAdmin()) {
    initChatbot();
  }
});
