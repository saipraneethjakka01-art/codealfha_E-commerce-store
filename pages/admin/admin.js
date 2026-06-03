/* ================================================================
   NEXUS Gaming — Admin API Client
   ================================================================ */
const API = 'https://nexus-gaming-api.railway.app/api';

// ── Token helpers ─────────────────────────────────────────────────
const getToken = () => localStorage.getItem('nexus_admin_token');
const getUser  = () => { try { return JSON.parse(localStorage.getItem('nexus_admin_user') || 'null'); } catch { return null; } };

const headers = () => ({
  'Content-Type': 'application/json',
  ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {})
});

// ── Generic fetch ─────────────────────────────────────────────────
async function apiFetch(endpoint, options = {}) {
  const res  = await fetch(`${API}${endpoint}`, { headers: headers(), ...options });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'API error');
  return data;
}

// ── Auth guard ────────────────────────────────────────────────────
function requireAdmin() {
  const user = getUser();
  if (!user || user.role !== 'admin') {
    window.location.href = 'login.html';
    return false;
  }
  return true;
}

// ── Toast ─────────────────────────────────────────────────────────
const Toast = {
  show(msg, type = 'info') {
    let container = document.getElementById('adminToasts');
    if (!container) {
      container = document.createElement('div');
      container.id = 'adminToasts';
      document.body.appendChild(container);
    }
    const icons = { success: '✓', error: '✕', info: 'ℹ' };
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.innerHTML = `<span>${icons[type] || 'ℹ'}</span>${msg}`;
    container.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 400); }, 3500);
  },
  success: (m) => Toast.show(m, 'success'),
  error:   (m) => Toast.show(m, 'error'),
  info:    (m) => Toast.show(m, 'info')
};

// ── Format helpers ─────────────────────────────────────────────────
const fmt  = (n) => '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 0 });
const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN', { year:'numeric', month:'short', day:'numeric' });
const fmtTime = (d) => new Date(d).toLocaleString('en-IN',  { year:'numeric', month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' });

// ── API wrappers ──────────────────────────────────────────────────
const AdminAPI = {
  // Auth
  login:   (data)   => apiFetch('/auth/login',  { method:'POST', body: JSON.stringify(data) }),

  // Dashboard
  stats:   ()       => apiFetch('/admin/stats'),

  // Products
  products:(params) => apiFetch('/products?' + new URLSearchParams(params)),
  product: (id)     => apiFetch(`/products/${id}`),
  createProduct: (fd) => fetch(`${API}/products`, { method:'POST', headers:{ Authorization:`Bearer ${getToken()}` }, body:fd }).then(r=>r.json()),
  updateProduct: (id,fd) => fetch(`${API}/products/${id}`, { method:'PUT', headers:{ Authorization:`Bearer ${getToken()}` }, body:fd }).then(r=>r.json()),
  deleteProduct: (id) => apiFetch(`/products/${id}`, { method:'DELETE' }),

  // Orders
  orders:  (params) => apiFetch('/orders?' + new URLSearchParams(params)),
  order:   (id)     => apiFetch(`/orders/${id}`),
  updateOrderStatus: (id, status) => apiFetch(`/orders/${id}/status`, { method:'PUT', body: JSON.stringify({ status }) }),

  // Users
  users:   (params) => apiFetch('/admin/users?' + new URLSearchParams(params)),
  updateUser: (id, data) => apiFetch(`/admin/users/${id}`, { method:'PUT', body: JSON.stringify(data) }),
  deleteUser: (id) => apiFetch(`/admin/users/${id}`, { method:'DELETE' }),
};

// ── Sidebar active link ────────────────────────────────────────────
function setActiveLink() {
  const page = window.location.pathname.split('/').pop();
  document.querySelectorAll('.sidebar-link[href]').forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === page);
  });
}

// ── Populate topbar user info ──────────────────────────────────────
function populateTopbar() {
  const user = getUser();
  if (!user) return;
  const nameEl   = document.getElementById('topbarUserName');
  const avatarEl = document.getElementById('topbarAvatar');
  if (nameEl)   nameEl.textContent   = user.name || 'Admin';
  if (avatarEl) avatarEl.textContent = (user.name || 'A')[0].toUpperCase();
}

// ── Render pagination ──────────────────────────────────────────────
function renderPagination(containerId, currentPage, totalPages, onPageChange) {
  const el = document.getElementById(containerId);
  if (!el || totalPages <= 1) { if(el) el.innerHTML=''; return; }
  let html = `<button class="page-btn" onclick="${onPageChange}(${currentPage-1})" ${currentPage===1?'disabled':''}>←</button>`;
  for (let i = 1; i <= totalPages; i++) {
    if (totalPages <= 7 || i===1 || i===totalPages || Math.abs(i-currentPage)<=1) {
      html += `<button class="page-btn ${i===currentPage?'active':''}" onclick="${onPageChange}(${i})">${i}</button>`;
    } else if (Math.abs(i-currentPage)===2) {
      html += `<span style="color:var(--text3);padding:0 4px">…</span>`;
    }
  }
  html += `<button class="page-btn" onclick="${onPageChange}(${currentPage+1})" ${currentPage===totalPages?'disabled':''}>→</button>`;
  el.innerHTML = html;
}

// ── Confirm dialog ─────────────────────────────────────────────────
function confirmAction(message, onConfirm) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `
    <div class="modal" style="max-width:380px;text-align:center">
      <div style="font-size:40px;margin-bottom:14px">⚠️</div>
      <h3 class="modal-title" style="margin-bottom:10px">Are you sure?</h3>
      <p style="font-family:var(--font-ui);font-size:0.875rem;color:var(--text2);margin-bottom:24px">${message}</p>
      <div style="display:flex;gap:12px;justify-content:center">
        <button class="btn btn-ghost" onclick="this.closest('.modal-overlay').remove()">Cancel</button>
        <button class="btn btn-danger" id="confirmBtn">Confirm</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  overlay.querySelector('#confirmBtn').addEventListener('click', () => {
    overlay.remove();
    onConfirm();
  });
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
}

document.addEventListener('DOMContentLoaded', () => {
  setActiveLink();
  populateTopbar();
});
