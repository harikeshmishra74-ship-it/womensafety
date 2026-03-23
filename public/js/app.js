/* ===== Smart Women Safety AI — Core App Module ===== */

const API = '';

// --- Auth Helpers ---
function getToken() { return localStorage.getItem('token'); }
function getUser() { try { return JSON.parse(localStorage.getItem('user')); } catch { return null; } }
function setAuth(token, user) { localStorage.setItem('token', token); localStorage.setItem('user', JSON.stringify(user)); }
function clearAuth() { localStorage.removeItem('token'); localStorage.removeItem('user'); }
function isLoggedIn() { return !!getToken(); }
function isAdmin() { const u = getUser(); return u && u.role === 'admin'; }

function authHeaders() {
  return { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + getToken() };
}

// --- API Fetch Wrapper ---
async function apiFetch(url, options = {}) {
  if (!options.headers) options.headers = authHeaders();
  try {
    const res = await fetch(API + url, options);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  } catch (err) {
    throw err;
  }
}

// --- Toast Notification ---
function showToast(message, type = 'info') {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}

// --- Theme Toggle ---
function initTheme() {
  const saved = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
  updateThemeIcon(saved);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
  updateThemeIcon(next);
}

function updateThemeIcon(theme) {
  const btn = document.querySelector('.theme-toggle');
  if (btn) btn.textContent = theme === 'dark' ? '☀️' : '🌙';
}

// --- Navbar Rendering ---
function renderNavbar(activePage) {
  const user = getUser();
  const loggedIn = isLoggedIn();
  const admin = isAdmin();

  let links = '';
  if (!loggedIn) {
    links = `
      <a href="login.html" class="${activePage === 'login' ? 'active' : ''}">Login</a>
      <a href="register.html" class="${activePage === 'register' ? 'active' : ''}">Register</a>`;
  } else if (admin) {
    links = `
      <a href="admin.html" class="${activePage === 'admin' ? 'active' : ''}">Dashboard</a>
      <button onclick="logout()">Logout</button>`;
  } else {
    links = `
      <a href="dashboard.html" class="${activePage === 'dashboard' ? 'active' : ''}">Dashboard</a>
      <a href="contacts.html" class="${activePage === 'contacts' ? 'active' : ''}">Contacts</a>
      <a href="history.html" class="${activePage === 'history' ? 'active' : ''}">History</a>
      <a href="tips.html" class="${activePage === 'tips' ? 'active' : ''}">Safety Tips</a>
      <a href="nearby.html" class="${activePage === 'nearby' ? 'active' : ''}">Nearby</a>
      <a href="location.html" class="${activePage === 'location' ? 'active' : ''}">Location</a>
      <button onclick="logout()">Logout</button>`;
  }

  const nav = document.createElement('nav');
  nav.className = 'navbar';
  nav.innerHTML = `
    <a href="${loggedIn ? (admin ? 'admin.html' : 'dashboard.html') : 'index.html'}" class="logo">
      <div class="logo-icon">🛡️</div>
      <span>SafetyAI</span>
    </a>
    <div class="nav-links" id="navLinks">
      ${links}
      <button class="theme-toggle" onclick="toggleTheme()" title="Toggle theme">🌙</button>
    </div>
    <button class="hamburger" onclick="document.getElementById('navLinks').classList.toggle('open')" aria-label="Menu">
      <span></span><span></span><span></span>
    </button>`;

  const existing = document.querySelector('.navbar');
  if (existing) existing.replaceWith(nav);
  else document.body.prepend(nav);

  initTheme();
}

// --- Logout ---
function logout() {
  clearAuth();
  window.location.href = 'index.html';
}

// --- Auth Guard ---
function requireAuth() {
  if (!isLoggedIn()) { window.location.href = 'login.html'; return false; }
  return true;
}
function requireAdmin() {
  if (!isLoggedIn() || !isAdmin()) { window.location.href = 'admin-login.html'; return false; }
  return true;
}

// --- Get Current Location ---
function getCurrentLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation not supported'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      pos => resolve({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
      err => reject(err),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  });
}

// --- Capture Camera Image ---
async function captureImage() {
  return new Promise(async (resolve, reject) => {
    const timeout = setTimeout(() => {
      console.warn('📸 Camera capture timeout after 5 seconds');
      reject(new Error('Camera capture timed out'));
    }, 5000);

    try {
      console.log('📸 Attempting to access camera...');
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        clearTimeout(timeout);
        return reject(new Error('Camera API not supported'));
      }
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      console.log('📸 Camera stream acquired.');
      const video = document.createElement('video');
      video.srcObject = stream;
      await new Promise((res) => {
        video.onloadedmetadata = () => { 
          console.log('📸 Video metadata loaded.');
          video.play(); 
          res(); 
        };
        // fallback for some browsers
        video.onloadeddata = () => { video.play(); res(); };
      });
      // Short delay for camera to auto-adjust exposure
      await new Promise(r => setTimeout(r, 500)); 

      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      const base64 = canvas.toDataURL('image/jpeg', 0.8);
      console.log('📸 Image captured successfully (base64 generated).');
      
      // Stop tracks immediately to turn off the camera light
      stream.getTracks().forEach(t => t.stop());
      clearTimeout(timeout);
      resolve(base64);
    } catch (err) {
      console.error('📸 Camera capture error:', err);
      clearTimeout(timeout);
      reject(err);
    }
  });
}

// --- Trigger SOS ---
async function triggerSOS() {
  try {
    showToast('Capturing location and image...', 'info');
    
    // Attempt location
    let location = { latitude: 28.6139, longitude: 77.2090 }; // fallback
    try {
      location = await getCurrentLocation();
    } catch (err) {
      showToast('Using approximate location', 'info');
    }

    // Attempt image capture silently
    let image_base64 = null;
    try {
      image_base64 = await captureImage();
    } catch (err) {
      console.warn('Camera capture failed or denied:', err);
      showToast('Camera unavailable — sending SOS without image.', 'info');
    }

    const payload = {
      latitude: location.latitude,
      longitude: location.longitude,
      image_base64: image_base64
    };

    const data = await apiFetch('/api/sos/alert', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(payload)
    });

    const contactsCount = data.contacts_notified || data.contacts_found || 0;
    showToast(`🚨 SOS Alert Sent! ${contactsCount} contacts notified.`, 'success');
    return data;
  } catch (err) {
    showToast('Failed to send SOS: ' + err.message, 'error');
    throw err;
  }
}

// --- Format Date ---
function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

// --- Close mobile nav on link click ---
document.addEventListener('click', (e) => {
  if (e.target.closest('.nav-links a') || e.target.closest('.nav-links button:not(.theme-toggle)')) {
    document.getElementById('navLinks')?.classList.remove('open');
  }
});
