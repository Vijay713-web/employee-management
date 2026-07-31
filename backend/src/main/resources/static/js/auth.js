/* ============================================================
   auth.js ΓÇö Authentication logic (login + signup)
   Talks to Spring Boot backend at /api/auth/*
   Permanently stores data in the PostgreSQL database via backend.
   localStorage is only used for the JWT token session (not user data).
   ============================================================ */

// API base URL ΓÇö set by config.js (empty string = same origin in dev, Render.com URL in prod)
const API = (typeof CONFIG !== 'undefined' ? CONFIG.API_BASE : '') + '/api';

// ΓöÇΓöÇ Helpers ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
function showToast(msg, type = 'success') {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
  t.textContent = msg;
  t.className = `show ${type}`;
  clearTimeout(t._hide);
  t._hide = setTimeout(() => t.classList.remove('show'), 3200);
}

function showErr(id, msg) {
  const el = document.getElementById(id);
  if (el) { el.textContent = msg; el.style.display = 'block'; }
}
function hideErr(id) {
  const el = document.getElementById(id);
  if (el) { el.style.display = 'none'; }
}
function showOk(id, msg) {
  const el = document.getElementById(id);
  if (el) { el.textContent = msg; el.style.display = 'block'; }
}

async function apiPost(path, body) {
  try {
    const res = await fetch(API + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
  } catch (e) {
    // Network error ΓÇö backend may be waking up (Render.com free tier sleeps)
    return { ok: false, status: 0, data: { message: 'network_error' } };
  }
}

// ΓöÇΓöÇ Token / Session storage ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
// NOTE: localStorage here stores only the JWT session token, NOT the user data.
// All actual user/employee data lives in the PostgreSQL database.
const Auth = {
  save(token, user) {
    localStorage.setItem('ems_token', token);
    localStorage.setItem('ems_user', JSON.stringify(user));
  },
  clear() {
    localStorage.removeItem('ems_token');
    localStorage.removeItem('ems_user');
  },
  token() { return localStorage.getItem('ems_token'); },
  user()  { try { return JSON.parse(localStorage.getItem('ems_user')); } catch { return null; } },
  loggedIn() { return !!this.token(); }
};

// Redirect to dashboard if already logged in
if (Auth.loggedIn()) {
  window.location.href = '/index.html';
}

// ΓöÇΓöÇ Toggle password visibility ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
function togglePw(inputId, btn) {
  const inp = document.getElementById(inputId);
  if (!inp) return;
  inp.type = inp.type === 'password' ? 'text' : 'password';
  btn.textContent = inp.type === 'password' ? '≡ƒæü' : '≡ƒÖê';
}

// ΓöÇΓöÇ Tab switching ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
function switchTab(tab) {
  document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.auth-tab-body').forEach(b => b.style.display = 'none');
  document.querySelectorAll('.auth-right').forEach(r => r.style.display = 'none');

  document.getElementById('tab-' + tab)?.classList.add('active');
  document.getElementById('body-' + tab)?.style.setProperty('display', 'flex');
  document.getElementById('right-' + tab)?.style.setProperty('display', 'flex');
}

// ΓöÇΓöÇ Helper: show backend wakeup message ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
function showWakeupMessage(btn, originalLabel) {
  btn.innerHTML = '<span class="spinner"></span> Backend is starting upΓÇª (30-60s on free tier)';
}

// ΓöÇΓöÇ LOGIN ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
async function doLogin() {
  hideErr('lErr');
  const email = document.getElementById('lEmail')?.value.trim();
  const pass  = document.getElementById('lPass')?.value;
  if (!email || !pass) { showErr('lErr', 'Please fill in all fields.'); return; }

  const btn = document.getElementById('lBtn');
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span> Signing inΓÇª';

  const { ok, status, data } = await apiPost('/auth/login', { email, password: pass });

  if (ok && data.token) {
    Auth.save(data.token, data.user);
    showToast(`Welcome back, ${data.user?.name?.split(' ')[0] || 'User'}! ≡ƒæï`, 'success');
    setTimeout(() => { window.location.href = '/index.html'; }, 600);
    return;
  }

  btn.disabled = false;
  btn.innerHTML = 'Log in';

  if (status === 0) {
    // Network error ΓÇö backend is likely waking up on Render.com free tier
    showErr('lErr',
      'ΓÜá∩╕Å Backend is starting up (free server sleeps when idle). ' +
      'Please wait 30ΓÇô60 seconds and try again.');
    return;
  }

  if (status === 401) {
    showErr('lErr', data.message || 'Incorrect email or password.');
    return;
  }

  showErr('lErr', data.message || 'Login failed. Please try again.');
}

// ΓöÇΓöÇ REGISTER ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
async function doRegister() {
  hideErr('rErr');
  hideErr('rOk');
  const name  = document.getElementById('rName')?.value.trim();
  const email = document.getElementById('rEmail')?.value.trim();
  const pass  = document.getElementById('rPass')?.value;

  if (!name || !email || !pass) { showErr('rErr', 'All fields are required.'); return; }
  if (pass.length < 6) { showErr('rErr', 'Password must be at least 6 characters.'); return; }

  const btn = document.getElementById('rBtn');
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span> Creating accountΓÇª';

  const { ok, status, data } = await apiPost('/auth/register', { name, email, password: pass });

  if (ok && data.token) {
    Auth.save(data.token, data.user);
    showToast('Account created! RedirectingΓÇª', 'success');
    setTimeout(() => { window.location.href = '/index.html'; }, 900);
    return;
  }

  btn.disabled = false;
  btn.innerHTML = 'Create Account';

  if (status === 0) {
    // Network error ΓÇö backend is likely waking up on Render.com free tier
    showErr('rErr',
      'ΓÜá∩╕Å Backend is starting up (free server sleeps when idle). ' +
      'Please wait 30ΓÇô60 seconds and try again.');
    return;
  }

  if (status === 409) {
    showErr('rErr', data.message || 'Email already registered.');
    return;
  }

  showErr('rErr', data.message || 'Registration failed. Please try again.');
}

// ΓöÇΓöÇ Keyboard shortcuts ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
document.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    if (document.getElementById('lEmail') === document.activeElement ||
        document.getElementById('lPass') === document.activeElement) {
      doLogin();
    }
    if (document.getElementById('rName') === document.activeElement ||
        document.getElementById('rEmail') === document.activeElement ||
        document.getElementById('rPass') === document.activeElement) {
      doRegister();
    }
  }
});

// ΓöÇΓöÇ Boot ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
window.addEventListener('DOMContentLoaded', () => {
  // Show login tab by default
  const hash = window.location.hash;
  if (hash === '#register') {
    switchTab('register');
  }
});
