/* Khánh Linh Dashboard — Shared Utilities */

const api = {
  async _handleError(r) {
    let msg = await r.text();
    try { const parsed = JSON.parse(msg); if (parsed.error) msg = parsed.error; } catch {}
    throw new Error(msg);
  },
  async get(url) {
    const r = await fetch(url);
    if (!r.ok) await this._handleError(r);
    return r.json();
  },
  async post(url, body) {
    const r = await fetch(url, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) });
    if (!r.ok) await this._handleError(r);
    return r.json();
  },
  async patch(url, body) {
    const r = await fetch(url, { method:'PATCH', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) });
    if (!r.ok) await this._handleError(r);
    return r.json();
  },
  async delete(url) {
    const r = await fetch(url, { method:'DELETE' });
    if (!r.ok) await this._handleError(r);
    return r.json();
  }
};

function toast(msg, type = 'info', duration = 3500) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  const icons = { success:'✅', error:'❌', info:'ℹ️' };
  t.innerHTML = `<span>${icons[type]||'📢'}</span><span>${msg}</span>`;
  container.appendChild(t);
  setTimeout(() => {
    t.style.animation = 'slideOut .3s ease forwards';
    setTimeout(() => t.remove(), 300);
  }, duration);
}

function fmtNum(n) { return (n||0).toLocaleString('vi-VN'); }
function fmtTime(ms) {
  const s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400), h = Math.floor((s%86400)/3600), m = Math.floor((s%3600)/60);
  return d > 0 ? `${d}d ${h}h` : h > 0 ? `${h}h ${m}m` : `${m}m`;
}
function fmtDate(d) { return d ? new Date(d).toLocaleDateString('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}) : 'N/A'; }
function timeAgo(d) {
  const diff = Date.now() - new Date(d).getTime();
  const mins = Math.floor(diff/60000), hrs = Math.floor(diff/3600000), days = Math.floor(diff/86400000);
  if (days > 0) return `${days} ngày trước`;
  if (hrs > 0) return `${hrs} giờ trước`;
  return `${mins} phút trước`;
}
function avatarUrl(id, avatar) {
  if (!avatar) return `https://cdn.discordapp.com/embed/avatars/${parseInt(id)%5}.png`;
  return `https://cdn.discordapp.com/avatars/${id}/${avatar}.png`;
}
function guildIcon(guildId, icon) {
  if (!icon) return `https://cdn.discordapp.com/embed/avatars/0.png`;
  return `https://cdn.discordapp.com/icons/${guildId}/${icon}.png`;
}

function setActiveNav(page) {
  document.querySelectorAll('.nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.page === page);
  });
}

function getGuildId() {
  return window.location.pathname.split('/')[2];
}

function showLoader(el) { el.innerHTML = '<div class="loader"><div class="spinner"></div></div>'; }
function showEmpty(el, msg = 'Không có dữ liệu', sub = '') {
  el.innerHTML = `<div class="empty"><div class="empty-icon">📭</div><div class="empty-text">${msg}</div><div class="empty-sub">${sub}</div></div>`;
}

function copyText(text) {
  navigator.clipboard.writeText(text).then(() => toast('Đã copy!', 'success'));
}

function buildSidebar(user, guildId) {
  const base = guildId ? `/guild/${guildId}` : '';
  return `
  <div class="sidebar-logo">
    <img src="${avatarUrl(user?.id,'')}" onerror="this.src='https://cdn.discordapp.com/embed/avatars/0.png'" alt="bot">
    <div><div class="sidebar-logo-text">Khánh Linh</div><div class="sidebar-logo-sub">Aqua Studio</div></div>
  </div>
  <nav class="sidebar-nav">
    <div class="nav-section">
      <div class="nav-label">Tổng quan</div>
      <a class="nav-item" data-page="overview" href="/dashboard"><span class="nav-icon">🏠</span>Dashboard</a>
      <a class="nav-item" data-page="guilds"   href="/dashboard"><span class="nav-icon">🌐</span>Servers</a>
    </div>
    ${guildId ? `
    <div class="nav-section">
      <div class="nav-label">Quản lý Server</div>
      <a class="nav-item" data-page="config"      href="${base}/config"><span class="nav-icon">⚙️</span>Cài Đặt</a>
      <a class="nav-item" data-page="modlog"      href="${base}/modlog"><span class="nav-icon">🛡️</span>Moderation</a>
      <a class="nav-item" data-page="tickets"     href="${base}/tickets"><span class="nav-icon">🎫</span>Tickets</a>
      <a class="nav-item" data-page="economy"     href="${base}/economy"><span class="nav-icon">💰</span>Economy</a>
      <a class="nav-item" data-page="levels"      href="${base}/levels"><span class="nav-icon">⭐</span>Xếp Hạng</a>
      <a class="nav-item" data-page="ar"          href="${base}/ar"><span class="nav-icon">🤖</span>Autoresponder</a>
      <a class="nav-item" data-page="giveaway"    href="${base}/giveaway"><span class="nav-icon">🎉</span>Giveaway</a>
      <a class="nav-item" data-page="suggest"     href="${base}/suggest"><span class="nav-icon">💡</span>Đề Xuất</a>
      <a class="nav-item" data-page="blacklist"   href="${base}/blacklist"><span class="nav-icon">🚫</span>Blacklist</a>
      <a class="nav-item" data-page="announce"    href="${base}/announce"><span class="nav-icon">📢</span>Thông Báo</a>
      <a class="nav-item" data-page="music"      href="${base}/music"><span class="nav-icon">🎵</span>Music</a>
      <a class="nav-item" data-page="shop"       href="${base}/shop"><span class="nav-icon">🛒</span>Shop & AI</a>
      <a class="nav-item" data-page="panel"      href="${base}/panel"><span class="nav-icon">📊</span>Panel MC</a>
    </div>` : ''}
    ${(user?.id === '1265194361004752970' || user?.username === 'nguyenkhanhlinh') ? `
    <div class="nav-section">
      <div class="nav-label" style="color:#f59e0b">Hệ Thống Bot</div>
      <a class="nav-item" data-page="database" href="/database"><span class="nav-icon">🗄️</span>Database Manager</a>
      <a class="nav-item" style="color:#10b981" href="#" onclick="startBot(event)"><span class="nav-icon">▶️</span>Bật hệ thống</a>
      <a class="nav-item" style="color:#f59e0b" href="#" onclick="restartBot(event)"><span class="nav-icon">🔄</span>Khởi động lại</a>
      <a class="nav-item" style="color:#ef4444" href="#" onclick="shutdownBot(event)"><span class="nav-icon">🛑</span>Tắt hệ thống</a>
    </div>` : ''}
  </nav>
  <div class="sidebar-footer">
    <div class="user-card">
      <img class="user-avatar" src="${avatarUrl(user?.id, user?.avatar)}" onerror="this.src='https://cdn.discordapp.com/embed/avatars/0.png'" alt="">
      <div><div class="user-name">${user?.username||'Guest'}</div><div class="user-tag">ID: ${user?.id||''}</div></div>
    </div>
    <a href="/auth/logout" class="btn-logout">🚪 Đăng xuất</a>
  </div>`;
}

async function startBot(e) {
  if (e) e.preventDefault();
  toast('✅ Bot vẫn đang hoạt động bình thường! (Nếu Web đang chạy nghĩa là Bot đang bật)', 'success');
}
async function restartBot(e) {
  if (e) e.preventDefault();
  if(!confirm('🚨 BẠN CÓ CHẮC CHẮN MUỐN RESTART BOT? (Web sẽ sập tạm thời)')) return;
  try { await api.post('/api/system/restart', {}); toast('Đang gửi lệnh Restart...', 'info'); } catch(e) { toast(e.message, 'error'); }
}
async function shutdownBot(e) {
  if (e) e.preventDefault();
  if(!confirm('🚨 TẮT BOT? Sẽ không thể mở lại trên web!')) return;
  try { await api.post('/api/system/shutdown', {}); toast('Đã gửi lệnh tắt...', 'info'); } catch(e) { toast(e.message, 'error'); }
}
