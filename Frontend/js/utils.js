// ============================================================
//  Shared utility — all pages import this
// ============================================================

const API = 'http://localhost:5000/api';

// ── Token helpers ──
const getToken  = () => localStorage.getItem('token');
const getUser   = () => JSON.parse(localStorage.getItem('user') || 'null');
const setAuth   = (token, user) => { localStorage.setItem('token', token); localStorage.setItem('user', JSON.stringify(user)); };
const clearAuth = () => { localStorage.removeItem('token'); localStorage.removeItem('user'); };

// ── Redirect guards ──
function requireAuth() {
  if (!getToken()) { window.location.href = '/login.html'; return false; }
  return true;
}
function requireRole(...roles) {
  const u = getUser();
  if (!u || !roles.includes(u.role)) {
    alert('Access denied.');
    window.location.href = '/login.html';
    return false;
  }
  return true;
}

// ── API fetch wrapper ──
async function apiFetch(endpoint, options = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API}${endpoint}`, { ...options, headers: { ...headers, ...options.headers } });

  if (res.status === 401 || res.status === 403) {
    clearAuth();
    window.location.href = '/login.html';
    return null;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

// ── Toast notifications ──
function showToast(message, type = 'success') {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<span>${message}</span>`;
  toast.style.cssText = `
    position:fixed; top:20px; right:20px; z-index:9999;
    padding:12px 20px; border-radius:10px; font-size:0.875rem; font-weight:500;
    box-shadow:0 8px 24px rgba(0,0,0,0.15); max-width:340px;
    animation:slideIn 0.3s ease;
    background:${type==='success'?'#2e7d32':type==='error'?'#c62828':'#1565c0'};
    color:white;
  `;
  document.head.insertAdjacentHTML('beforeend', `<style>@keyframes slideIn{from{transform:translateX(120%)}to{transform:translateX(0)}}</style>`);
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

// ── Render sidebar user info ──
function renderSidebarUser() {
  const u = getUser();
  if (!u) return;
  const nameEl   = document.getElementById('sidebar-user-name');
  const roleEl   = document.getElementById('sidebar-user-role');
  const avatarEl = document.getElementById('sidebar-avatar');
  if (nameEl)   nameEl.textContent   = u.name;
  if (roleEl)   roleEl.textContent   = u.role.charAt(0).toUpperCase() + u.role.slice(1);
  if (avatarEl) avatarEl.textContent = u.name.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase();
}

// ── Logout ──
function logout() {
  clearAuth();
  window.location.href = '/login.html';
}

window.logout = logout;

// ── Format date ──
function fmtDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' });
}

// ── Percentage color class ──
function pctClass(pct) {
  if (pct >= 75) return '';
  if (pct >= 60) return 'mid';
  return 'low';
}

// ── Build attendance rows ──
function buildPctBar(pct) {
  const cls = pctClass(parseFloat(pct));
  return `
    <div class="flex-between" style="gap:8px;min-width:120px">
      <span style="font-weight:600;color:${parseFloat(pct)>=75?'var(--green)':parseFloat(pct)>=60?'var(--amber)':'var(--red)'}">${pct}%</span>
      <div class="pct-bar" style="flex:1"><div class="pct-fill ${cls}" style="width:${Math.min(pct,100)}%"></div></div>
    </div>`;
}