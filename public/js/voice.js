/* ===== Voice-Activated Emergency Trigger ===== */

let voiceRecognition = null;
let voiceActive = false;

const EMERGENCY_KEYWORDS = ['help', 'danger', 'save me', 'bachao', 'emergency', 'help me'];

function initVoice() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) return;

  // Create indicator
  const indicator = document.createElement('div');
  indicator.className = 'voice-indicator';
  indicator.id = 'voiceIndicator';
  indicator.innerHTML = `
    <div class="voice-dot"></div>
    <span id="voiceStatus">Voice: Off</span>
    <button class="btn btn-sm btn-ghost" onclick="toggleVoice()" id="voiceToggleBtn">Enable</button>
  `;
  document.body.appendChild(indicator);
}

function toggleVoice() {
  if (voiceActive) stopVoice();
  else startVoice();
}

function startVoice() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    showToast('Voice recognition not supported in this browser', 'error');
    return;
  }

  voiceRecognition = new SpeechRecognition();
  voiceRecognition.continuous = true;
  voiceRecognition.interimResults = true;
  voiceRecognition.lang = 'en-US';

  voiceRecognition.onresult = (event) => {
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript.toLowerCase().trim();
      for (const keyword of EMERGENCY_KEYWORDS) {
        if (transcript.includes(keyword)) {
          showToast('🚨 Emergency keyword detected: "' + keyword + '"! Triggering SOS...', 'error');
          triggerSOS();
          return;
        }
      }
    }
  };

  voiceRecognition.onerror = (e) => {
    if (e.error !== 'no-speech' && e.error !== 'aborted') {
      console.error('Voice error:', e.error);
    }
  };

  voiceRecognition.onend = () => {
    if (voiceActive) voiceRecognition.start(); // Auto-restart
  };

  voiceRecognition.start();
  voiceActive = true;

  const indicator = document.getElementById('voiceIndicator');
  if (indicator) {
    indicator.classList.add('listening');
    document.getElementById('voiceStatus').textContent = 'Listening...';
    document.getElementById('voiceToggleBtn').textContent = 'Disable';
  }
}

function stopVoice() {
  voiceActive = false;
  if (voiceRecognition) {
    voiceRecognition.abort();
    voiceRecognition = null;
  }

  const indicator = document.getElementById('voiceIndicator');
  if (indicator) {
    indicator.classList.remove('listening');
    document.getElementById('voiceStatus').textContent = 'Voice: Off';
    document.getElementById('voiceToggleBtn').textContent = 'Enable';
  }
}

// Auto-init
document.addEventListener('DOMContentLoaded', () => {
  if (isLoggedIn() && !isAdmin()) {
    initVoice();
  }
});
