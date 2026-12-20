
const guildId = getGuildId();
let user = null, guildData = null, channels = [], roles = [];

async function init() {
  const r = await api.get('/auth/user');
  user = r.user;
  if (!user) return location.href = '/login';

  const socket = io();
  socket.on('stats', s => {
    document.getElementById('pingTxt').textContent = s.ping;
    document.getElementById('statusTxt').textContent = s.status === 'online' ? 'Online' : 'Offline';
  });

  try {
    [guildData, channels, roles] = await Promise.all([
      api.get(`/api/guild/${guildId}`),
      api.get(`/api/guild/${guildId}/channels`),
      api.get(`/api/guild/${guildId}/roles`)
    ]);
  } catch (e) {
    document.getElementById('pageContent').innerHTML =
      `<div class="empty"><div class="empty-icon">❌</div><div class="empty-text">Không thể tải dữ liệu</div><div class="empty-sub">${e.message}</div></div>`;
    return;
  }

  document.title = `${guildData.name} — Khánh Linh`;
  document.getElementById('topbarTitle').textContent = guildData.name;
  document.getElementById('sidebar').innerHTML = buildSidebar(user, guildId);
  renderPage();
}

function channelOpts(selected = '', types = [0]) {
  return channels.filter(c => types.includes(c.type)).map(c =>
    `<option value="${c.id}"${c.id===selected?' selected':''}>${c.type===2?'🔊':c.type===4?'📁':'#'} ${c.name}</option>`
  ).join('');
}
function roleOpts(selected = '') {
  return roles.map(r =>
    `<option value="${r.id}"${r.id===selected?' selected':''}>${r.name}</option>`
  ).join('');
}

function renderPage() {
  const tabs = [
    { id:'config',     label:'⚙️ Cài Đặt'      },
    { id:'modlog',     label:'🛡️ Moderation'    },
    { id:'tickets',    label:'🎫 Tickets'        },
    { id:'economy',    label:'💰 Economy'        },
    { id:'levels',     label:'⭐ XP Board'       },
    { id:'members',    label:'👥 Members'        },
    { id:'ar',         label:'🤖 Auto-Reply'     },
    { id:'giveaway',   label:'🎉 Giveaway'       },
    { id:'suggest',    label:'💡 Đề Xuất'        },
    { id:'blacklist',  label:'🚫 Blacklist'      },
    { id:'announce',   label:'📢 Thông Báo'      },
    { id:'debt',       label:'💸 Quản Lí Nợ)'      },
    { id:'reaction',   label:'🎭 Reaction Role'  },
    { id:'welcome',    label:'🖼️ Welcome/Leave' },
    { id:'audit',      label:'📋 Console'  },
    { id:'backup',     label:'💾 Backup'         },
    { id: 'music', label: '🎵 Music' },
    { id: 'shop', label: '🛒 Shop & AI' },
    { id: 'panel', label: '📊 Panel MC' }
  ];

  const pathParts = window.location.pathname.split('/');
  let currentTab = pathParts[3] || 'config';
  const validTabs = tabs.map(t => t.id);
  if (!validTabs.includes(currentTab)) currentTab = 'config';

  document.getElementById('pageContent').innerHTML = `
  <div class="guild-header">
    <img class="guild-icon" src="${guildData.icon||'https://cdn.discordapp.com/embed/avatars/0.png'}" alt="">
    <div>
      <div class="guild-name">${guildData.name}</div>
      <div class="guild-meta">ID: ${guildData.id} • ${guildData.channelCount} kênh • ${guildData.roleCount} role</div>
    </div>
    <div class="guild-stats">
      <div class="gs-item"><div class="gs-val" style="color:#c084fc">${fmtNum(guildData.memberCount)}</div><div class="gs-lbl">Members</div></div>
      <div class="gs-item"><div class="gs-val" style="color:#f59e0b">${fmtNum(guildData.warns)}</div><div class="gs-lbl">Warns</div></div>
      <div class="gs-item"><div class="gs-val" style="color:#22c55e">${fmtNum(guildData.openTickets)}</div><div class="gs-lbl">Tickets</div></div>
      <div class="gs-item"><div class="gs-val" style="color:#ef4444">${fmtNum(guildData.modlogs)}</div><div class="gs-lbl">ModLogs</div></div>
    </div>
  </div>

  <div class="tab-nav">
    ${tabs.map(t=>`<button class="tab-btn${t.id===currentTab?' active':''}" data-tab="${t.id}">${t.label}</button>`).join('')}
  </div>

  ${tabs.map(t=>`<div id="tab-${t.id}" class="tab-pane${t.id===currentTab?' active':''}"></div>`).join('')}`;

  setActiveNav(currentTab);

  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      const tabId = btn.dataset.tab;
      const pane = document.getElementById('tab-'+tabId);
      pane.classList.add('active');
      loadTab(tabId);
      window.history.pushState(null, '', `/guild/${guildId}/${tabId}`);
      setActiveNav(tabId);
    });
  });
  loadTab(currentTab);
}

const loaded = new Set();
function loadTab(tab) {
  if (loaded.has(tab)) return;
  loaded.add(tab);
  const el = document.getElementById('tab-'+tab);
  const fns = { config:renderConfig, modlog:renderModlog, tickets:renderTickets,
    economy:renderEconomy, levels:renderLevels, members:renderMembers,
    ar:renderAR, giveaway:renderGiveaway, suggest:renderSuggest,
    blacklist:renderBlacklist, announce:renderAnnounce, welcome:renderWelcome,
    debt:renderDebt, reaction:renderReaction, audit:renderAudit, backup:renderBackup,
    music: renderMusic, shop: renderShop, panel: renderPanel };
  if (fns[tab]) fns[tab](el);
}
function reloadTab(tab) { loaded.delete(tab); loadTab(tab); }

function renderConfig(el) {
  const c = guildData.config || {};
  el.innerHTML = `
  <div class="grid-2">
    <div class="card">
      <div class="card-header"><div class="card-title"><span class="icon">⚙️</span>Cài Đặt Chung</div></div>
      <div class="form-group"><label class="form-label">Prefix Bot</label>
        <input class="form-control" id="cfgPrefix" value="${c.prefix||'!'}" maxlength="5" placeholder="!"></div>
      <div class="form-group"><label class="form-label">Kênh Log Mod</label>
        <select class="form-control" id="cfgLog"><option value="">— Không —</option>${channelOpts(c.logChannel)}</select></div>
      <div class="form-group"><label class="form-label">Kênh Welcome</label>
        <select class="form-control" id="cfgWelcome"><option value="">— Không —</option>${channelOpts(c.welcomeChannel)}</select></div>
      <div class="form-group"><label class="form-label">Tin Nhắn Welcome</label>
        <input class="form-control" id="cfgWelcomeMsg" value="${c.welcomeMsg||''}" placeholder="Chào {user} đến {guild}!"></div>
      <div class="form-group"><label class="form-label">Kênh Leave</label>
        <select class="form-control" id="cfgLeave"><option value="">— Không —</option>${channelOpts(c.leaveChannel)}</select></div>
      <div class="form-group"><label class="form-label">Tin Nhắn Leave</label>
        <input class="form-control" id="cfgLeaveMsg" value="${c.leaveMsg||''}" placeholder="{user} đã rời {guild}!"></div>
      <div class="form-group"><label class="form-label">Kênh Đề Xuất</label>
        <select class="form-control" id="cfgSuggest"><option value="">— Không —</option>${channelOpts(c.suggestionChannel)}</select></div>
      <div class="form-group"><label class="form-label">Kênh Level Up</label>
        <select class="form-control" id="cfgLevel"><option value="">— Không —</option>${channelOpts(c.levelChannel)}</select></div>
      <div class="form-group"><label class="form-label">Role Thành Viên</label>
        <select class="form-control" id="cfgMemberRole"><option value="">— Không —</option>${roleOpts(c.memberRole)}</select></div>
      <div class="form-group"><label class="form-label">Role Mute</label>
        <select class="form-control" id="cfgMuteRole"><option value="">— Không —</option>${roleOpts(c.muteRole)}</select></div>
      
      <div style="margin:16px 0;border-top:1px solid var(--border)"></div>
      <div class="card-title" style="font-size:16px"><span class="icon">🔊</span>Temp Voice</div>
      <div class="form-group"><label class="form-label">Category Tạo Phòng</label>
        <select class="form-control" id="cfgTvCat"><option value="">— Không —</option>${channelOpts(c.tempVoiceCategory, [4])}</select></div>
      <div class="form-group"><label class="form-label">Kênh Join (Click để tạo)</label>
        <select class="form-control" id="cfgTvJoin"><option value="">— Không —</option>${channelOpts(c.tempVoiceJoinChannel, [2])}</select></div>
        
      <div style="margin:16px 0;border-top:1px solid var(--border)"></div>
      <div class="card-title" style="font-size:16px"><span class="icon">🎵</span>Integrations (TikTok / MC)</div>
      <div class="form-group"><label class="form-label">TikTok Username</label>
        <input class="form-control" id="cfgTiktokUser" value="${c.tiktokUsername||''}" placeholder="vd: stelanetwork"></div>
      <div class="form-group"><label class="form-label">TikTok Channel</label>
        <select class="form-control" id="cfgTiktokCh"><option value="">— Không —</option>${channelOpts(c.tiktokChannel)}</select></div>
      <div class="form-group"><label class="form-label">TikTok Ping Role</label>
        <select class="form-control" id="cfgTiktokRole"><option value="">— Không —</option>${roleOpts(c.tiktokRole)}</select></div>
      <div class="form-group"><label class="form-label">MC Status Channel</label>
        <select class="form-control" id="cfgMcCh"><option value="">— Không —</option>${channelOpts(c.mcAlertChannel)}</select></div>

      <button class="btn btn-primary" onclick="saveConfig()">💾 Lưu Cài Đặt</button>
    </div>
    <div class="card">
      <div class="card-header"><div class="card-title"><span class="icon">🤖</span>AutoMod & Features</div></div>
      <div class="form-switch" style="margin-bottom:10px">
        <span style="font-size:14px;font-weight:500">🛡️ AutoMod</span>
        <label class="switch"><input type="checkbox" id="cfgAutomod" ${c.automod?'checked':''}><span class="slider"></span></label></div>
      <div class="form-switch" style="margin-bottom:10px">
        <span style="font-size:14px;font-weight:500">🚫 Anti-Spam</span>
        <label class="switch"><input type="checkbox" id="cfgAntiSpam" ${c.antiSpam?'checked':''}><span class="slider"></span></label></div>
      <div class="form-switch" style="margin-bottom:10px">
        <span style="font-size:14px;font-weight:500">⭐ Hệ thống Level</span>
        <label class="switch"><input type="checkbox" id="cfgLevelEnabled" ${c.levelEnabled?'checked':''}><span class="slider"></span></label></div>
      <div style="margin:16px 0;border-top:1px solid var(--border)"></div>
      <div class="form-group"><label class="form-label">Từ khóa bị chặn (mỗi dòng)</label>
        <textarea class="form-control" id="cfgBadwords" rows="8" placeholder="badword1&#10;badword2">${(c.badwords||[]).join('\n')}</textarea></div>
      <button class="btn btn-primary" onclick="saveConfig()">💾 Lưu AutoMod</button>
    </div>
  </div>`;
}

async function saveConfig() {
  const body = {
    prefix:         document.getElementById('cfgPrefix')?.value?.trim() || '!',
    logChannel:     document.getElementById('cfgLog')?.value || null,
    welcomeChannel: document.getElementById('cfgWelcome')?.value || null,
    welcomeMsg:     document.getElementById('cfgWelcomeMsg')?.value || null,
    leaveChannel:   document.getElementById('cfgLeave')?.value || null,
    leaveMsg:       document.getElementById('cfgLeaveMsg')?.value || null,
    suggestionChannel: document.getElementById('cfgSuggest')?.value || null,
    levelChannel:   document.getElementById('cfgLevel')?.value || null,
    memberRole:     document.getElementById('cfgMemberRole')?.value || null,
    muteRole:       document.getElementById('cfgMuteRole')?.value || null,
    tempVoiceCategory: document.getElementById('cfgTvCat')?.value || null,
    tempVoiceJoinChannel: document.getElementById('cfgTvJoin')?.value || null,
    tiktokUsername: document.getElementById('cfgTiktokUser')?.value?.trim() || null,
    tiktokChannel:  document.getElementById('cfgTiktokCh')?.value || null,
    tiktokRole:     document.getElementById('cfgTiktokRole')?.value || null,
    mcAlertChannel: document.getElementById('cfgMcCh')?.value || null,
    automod:        document.getElementById('cfgAutomod')?.checked || false,
    antiSpam:       document.getElementById('cfgAntiSpam')?.checked || false,
    levelEnabled:   document.getElementById('cfgLevelEnabled')?.checked || false,
    badwords:       (document.getElementById('cfgBadwords')?.value||'').split('\n').map(s=>s.trim()).filter(Boolean)
  };
  try {
    await api.post(`/api/guild/${guildId}/config`, body);
    guildData.config = { ...guildData.config, ...body };
    toast('✅ Đã lưu cài đặt!','success');
  } catch (e) { toast('❌ Lỗi: '+e.message,'error'); }
}

let modPage = 1, modFilter = '';
async function renderModlog(el) {
  el.innerHTML = `
  <div class="card">
    <div class="card-header">
      <div class="card-title"><span class="icon">🛡️</span>Lịch Sử Moderation</div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
        <select class="form-control" id="modFilterAction" style="width:auto" onchange="modFilter=this.value;modPage=1;reloadModlog()">
          <option value="">Tất cả</option>
          <option value="BAN">BAN</option><option value="UNBAN">UNBAN</option>
          <option value="KICK">KICK</option><option value="TEMPMUTE">MUTE</option>
          <option value="WARN">WARN</option><option value="LOCKDOWN">LOCKDOWN</option>
        </select>
        <button class="btn btn-secondary btn-sm" onclick="modPage=Math.max(1,modPage-1);reloadModlog()">←</button>
        <span id="modPageInfo" style="font-size:13px;color:var(--muted);white-space:nowrap"></span>
        <button class="btn btn-secondary btn-sm" id="modNextBtn" onclick="modPage++;reloadModlog()">→</button>
      </div>
    </div>
    <div id="modlogTbl" class="loader"><div class="spinner"></div></div>
  </div>

  <div class="card" style="margin-top:16px">
    <div class="card-header">
      <div class="card-title"><span class="icon">⚠️</span>Warns Active</div>
    </div>
    <div id="warnsTbl" class="loader"><div class="spinner"></div></div>
  </div>`;
  reloadModlog();
  reloadWarns();
}

async function reloadModlog() {
  const el = document.getElementById('modlogTbl');
  showLoader(el);
  try {
    const url = `/api/guild/${guildId}/modlogs?page=${modPage}&limit=15${modFilter?'&action='+modFilter:''}`;
    const data = await api.get(url);
    document.getElementById('modPageInfo').textContent = `Trang ${data.page}/${data.pages||1} (${fmtNum(data.total)})`;
    document.getElementById('modNextBtn').disabled = modPage >= (data.pages||1);

    if (!data.data.length) { showEmpty(el,'Không có dữ liệu'); return; }
    el.innerHTML = `<div class="table-wrap"><table>
      <thead><tr><th>Action</th><th>User</th><th>Mod</th><th>Lý do</th><th>Thời gian</th></tr></thead>
      <tbody>${data.data.map(l=>`<tr>
        <td><span class="action-badge ${l.action}">${l.action}</span></td>
        <td><code style="font-size:11px">${l.userId}</code></td>
        <td><code style="font-size:11px">${l.moderatorId}</code></td>
        <td style="max-width:200px"><span style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px">${l.reason||'—'}</span></td>
        <td style="font-size:12px;color:var(--muted);white-space:nowrap">${timeAgo(l.createdAt)}</td>
      </tr>`).join('')}</tbody>
    </table></div>`;
  } catch (e) { showEmpty(el,'Lỗi tải dữ liệu',e.message); }
}

async function reloadWarns() {
  const el = document.getElementById('warnsTbl');
  if (!el) return;
  showLoader(el);
  try {
    const data = await api.get(`/api/guild/${guildId}/warns?limit=20`);
    if (!data.data.length) { showEmpty(el,'Không có warn nào'); return; }
    el.innerHTML = `<div class="table-wrap"><table>
      <thead><tr><th>ID</th><th>User</th><th>Mod</th><th>Lý do</th><th>Thời gian</th><th>Thao tác</th></tr></thead>
      <tbody>${data.data.map(w=>`<tr>
        <td><span class="badge purple">#${w.id}</span></td>
        <td><code style="font-size:11px">${w.userId}</code></td>
        <td><code style="font-size:11px">${w.moderatorId}</code></td>
        <td style="max-width:180px;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${w.reason||'—'}</td>
        <td style="font-size:12px;color:var(--muted)">${timeAgo(w.createdAt)}</td>
        <td><button class="btn btn-danger btn-sm btn-icon" onclick="removeWarn(${w.id})" title="Gỡ warn">🗑️</button></td>
      </tr>`).join('')}</tbody>
    </table></div>`;
  } catch (e) { showEmpty(el,'Lỗi',e.message); }
}

async function modAction(action, uid) {
  let reason = prompt(`Nhập lý do ${action.toUpperCase()}:`, 'Từ Dashboard');
  if (reason === null) return;
  try {
    if (action === 'mute') {
      await api.post(`/api/guild/${guildId}/members/${uid}/mute`, { reason, durationMs: 3600000 });
    } else {
      await api.post(`/api/guild/${guildId}/members/${uid}/${action}`, { reason });
    }
    toast(`✅ Đã ${action} thành công!`,'success');
  } catch(e) {
    toast('❌ ' + e.message, 'error');
  }
}

async function removeWarn(id) {
  if (!confirm(`Gỡ warn #${id}?`)) return;
  try { await api.delete(`/api/guild/${guildId}/warns/${id}`); toast('✅ Đã gỡ warn!','success'); reloadWarns(); }
  catch (e) { toast('❌ '+e.message,'error'); }
}

async function renderTickets(el) {
  el.innerHTML = `
  <div class="card">
    <div class="card-header">
      <div class="card-title"><span class="icon">🎫</span>Tickets</div>
      <div style="display:flex;gap:8px">
        <button class="btn btn-sm" style="background:var(--green-dim);color:var(--green);border:1px solid rgba(34,197,94,.3)" onclick="filterTickets('open')">🟢 Mở</button>
        <button class="btn btn-sm" style="background:var(--yellow-dim);color:var(--yellow);border:1px solid rgba(245,158,11,.3)" onclick="filterTickets('pending')">🟡 Chờ</button>
        <button class="btn btn-sm" style="background:var(--surface3);color:var(--muted);border:1px solid var(--border)" onclick="filterTickets('closed')">⚫ Đóng</button>
        <button class="btn btn-secondary btn-sm" onclick="filterTickets('')">Tất cả</button>
      </div>
    </div>
    <div id="ticketsTbl" class="loader"><div class="spinner"></div></div>
  </div>`;
  loadTickets('');
}

async function filterTickets(status) { loadTickets(status); }
async function loadTickets(status) {
  const el = document.getElementById('ticketsTbl');
  showLoader(el);
  try {
    const data = await api.get(`/api/guild/${guildId}/tickets${status?'?status='+status:''}`);
    if (!data.length) { showEmpty(el,'Không có ticket nào'); return; }
    el.innerHTML = `<div class="table-wrap"><table>
      <thead><tr><th>ID</th><th>Người tạo</th><th>Kênh</th><th>Danh mục</th><th>Trạng thái</th><th>Ngày tạo</th><th>Hành động</th></tr></thead>
      <tbody>${data.map((t,i)=>`<tr>
        <td><strong>${t.id}</strong></td>
        <td><strong style="font-size:14px;color:var(--text)">${t.username}</strong><br><code style="font-size:10px;color:var(--muted)">${t.userId}</code></td>
        <td style="font-size:12px;color:var(--muted)">${t.channelName||'—'}</td>
        <td><span class="badge blue">${t.category||'support'}</span></td>
        <td><span class="badge ${t.status==='open'?'green':t.status==='closed'?'red':'yellow'}">${t.status}</span></td>
        <td style="font-size:12px;color:var(--muted)">${fmtDate(t.createdAt)}</td>
        <td style="display:flex;gap:4px">
          ${t.transcriptUrl ? `<a href="${t.transcriptUrl}" target="_blank" class="btn btn-sm btn-secondary" style="white-space:nowrap">📄 Xem Transcript</a>` : '<span class="badge gray" style="padding:6px 10px;white-space:nowrap">Không có</span>'}
          ${t.status !== 'closed' ? `<button class="btn btn-sm" style="background:var(--red-dim);color:var(--red);border:1px solid rgba(239,68,68,.3);white-space:nowrap" onclick="closeTicket('${t.id}')">Đóng</button>` : ''}
        </td>
      </tr>`).join('')}</tbody>
    </table></div>`;
  } catch (e) { showEmpty(el,'Lỗi',e.message); }
}

async function closeTicket(ticketId) {
  if (!confirm('Bạn có chắc muốn đóng ticket này không? (Kênh chat sẽ bị xóa)')) return;
  try {
    await api.patch(`/api/guild/${guildId}/tickets/${ticketId}`, { status: 'closed' });
    toast('Đã đóng ticket thành công', 'success');
    loadTickets('');
  } catch (e) { toast('Lỗi: ' + e.message, 'error'); }
}

async function renderEconomy(el) {
  showLoader(el);
  try {
    const data = await api.get(`/api/guild/${guildId}/economy?limit=30`);
    el.innerHTML = `
    <div class="card">
      <div class="card-header"><div class="card-title"><span class="icon">💰</span>Bảng Xếp Hạng Economy</div>
        <span class="badge blue">${data.length} tài khoản</span></div>
      ${!data.length ? '<div class="empty"><div class="empty-icon">💰</div><div class="empty-text">Chưa có dữ liệu</div></div>' : `
      <div class="table-wrap"><table>
        <thead><tr><th>Hạng</th><th>User</th><th>Ví 👛</th><th>Ngân Hàng 🏦</th><th>Tổng 💎</th><th>Thao Tác</th></tr></thead>
        <tbody>${data.map((e,i)=>`<tr>
          <td><strong>${i===0?'🥇':i===1?'🥈':i===2?'🥉':'#'+(i+1)}</strong></td>
          <td><code style="font-size:11px">${e.userId}</code></td>
          <td style="color:var(--yellow);font-weight:600">${fmtNum(e.balance)} 🪙</td>
          <td style="color:var(--blue)">${fmtNum(e.bank)} 🪙</td>
          <td style="color:var(--green);font-weight:700">${fmtNum(e.balance+e.bank)} 🪙</td>
          <td style="display:flex;gap:4px">
            <button class="btn btn-success btn-sm" onclick="addCoins('${e.userId}')">➕ Tiền</button>
            <button class="btn btn-danger btn-sm" onclick="resetEco('${e.userId}')">🔄 Reset</button>
          </td>
        </tr>`).join('')}</tbody>
      </table></div>`}
    </div>`;
  } catch (e) { showEmpty(el,'Lỗi',e.message); }
}

async function addCoins(userId) {
  const a = prompt('Nhập số tiền muốn thêm (âm để trừ):');
  if (!a || isNaN(parseInt(a))) return;
  try { await api.post(`/api/guild/${guildId}/economy/${userId}/add`,{amount:parseInt(a)}); toast('✅ Đã cập nhật!','success'); reloadTab('economy'); }
  catch (e) { toast('❌ '+e.message,'error'); }
}
async function resetEco(userId) {
  if (!confirm(`Reset tài khoản ${userId}?`)) return;
  try { await api.post(`/api/guild/${guildId}/economy/${userId}/reset`,{}); toast('✅ Đã reset!','success'); reloadTab('economy'); }
  catch (e) { toast('❌ '+e.message,'error'); }
}

async function renderLevels(el) {
  showLoader(el);
  try {
    const data = await api.get(`/api/guild/${guildId}/levels?limit=30`);
    el.innerHTML = `<div class="card">
      <div class="card-header"><div class="card-title"><span class="icon">⭐</span>Bảng XP & Level</div>
        <span class="badge purple">${data.length} người dùng</span></div>
      ${!data.length ? '<div class="empty"><div class="empty-icon">⭐</div><div class="empty-text">Chưa có dữ liệu</div></div>' : `
      <div class="table-wrap"><table>
        <thead><tr><th>Hạng</th><th>User</th><th>Level</th><th>XP</th><th>Tiến Độ</th></tr></thead>
        <tbody>${data.map((u,i)=>{
          const needed = u.level*100+100;
          const pct = Math.min(Math.floor((u.xp/needed)*100),100);
          return `<tr>
            <td><strong>${i===0?'🥇':i===1?'🥈':i===2?'🥉':'#'+(i+1)}</strong></td>
            <td><code style="font-size:11px">${u.userId}</code></td>
            <td><span class="badge purple" style="font-size:12px">Lv. ${u.level}</span></td>
            <td style="font-size:13px">${fmtNum(u.xp)} / ${fmtNum(needed)}</td>
            <td style="min-width:120px">
              <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
              <div style="font-size:11px;color:var(--muted);margin-top:2px">${pct}%</div>
            </td>
          </tr>`;
        }).join('')}</tbody>
      </table></div>`}
    </div>`;
  } catch (e) { showEmpty(el,'Lỗi',e.message); }
}

function renderMembers(el) {
  el.innerHTML = `
  <div class="card">
    <div class="card-header"><div class="card-title"><span class="icon">👥</span>Tìm Kiếm Thành Viên</div></div>
    <div class="search-wrap">
      <input class="form-control" id="memberSearch" placeholder="🔍 Tìm theo tên hoặc ID..." oninput="searchMembers()">
      <button class="btn btn-primary" onclick="searchMembers()">Tìm</button>
    </div>
    <div id="memberResults"></div>
  </div>`;
  searchMembers();
}

let searchTimer;
async function searchMembers() {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(async () => {
    const q   = document.getElementById('memberSearch')?.value?.trim() || '';
    const el  = document.getElementById('memberResults');
    if (!el) return;
    showLoader(el);
    try {
      const data = await api.get(`/api/guild/${guildId}/members?q=${encodeURIComponent(q)}`);
      if (!data.length) { showEmpty(el,'Không tìm thấy thành viên'); return; }
      el.innerHTML = `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:10px;margin-top:4px">
        ${data.map(m=>`
          <div style="background:var(--surface2);border:1px solid var(--border);border-radius:var(--radius);padding:14px;display:flex;align-items:center;gap:12px">
            <img src="${m.avatar}" style="width:42px;height:42px;border-radius:50%;object-fit:cover;flex-shrink:0" onerror="this.src='https://cdn.discordapp.com/embed/avatars/0.png'">
            <div style="min-width:0;flex:1">
              <div style="font-weight:700;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${m.username}${m.bot?' <span class="badge blue" style="font-size:10px">BOT</span>':''}</div>
              <div style="font-size:11px;color:var(--muted)">${m.id}</div>
              <div style="font-size:11px;color:var(--muted);margin-top:2px">Vào: ${m.joinedAt?timeAgo(m.joinedAt):'N/A'}</div>
              <div style="margin-top:4px;flex-wrap:wrap;display:flex;gap:2px">
                ${m.roles.slice(0,4).map(r=>`<span class="tag-chip" style="background:${r.color||'#7B2FBE'}22;color:${r.color||'#c084fc'};border:1px solid ${r.color||'#7B2FBE'}44">${r.name}</span>`).join('')}
                ${m.roles.length>4?`<span class="tag-chip" style="background:var(--glass);color:var(--muted)">+${m.roles.length-4}</span>`:''}
              </div>
            </div>
          </div>`).join('')}
      </div>`;
    } catch (e) { showEmpty(el,'Lỗi',e.message); }
  }, 400);
}

function renderAR(el) {
  el.innerHTML = `
  <div class="card" style="margin-bottom:16px">
    <div class="card-header"><div class="card-title"><span class="icon">➕</span>Thêm Auto-Reply Mới</div></div>
    <div class="grid-2">
      <div class="form-group"><label class="form-label">Trigger (từ khoá)</label>
        <input class="form-control" id="arTrigger" placeholder="hello bot" maxlength="100"></div>
      <div class="form-group"><label class="form-label">Phản hồi</label>
        <input class="form-control" id="arResponse" placeholder="Xin chào! 👋" maxlength="2000"></div>
    </div>
    <button class="btn btn-primary" onclick="addAR()">➕ Thêm Trigger</button>
  </div>
  <div class="card">
    <div class="card-header"><div class="card-title"><span class="icon">🤖</span>Danh Sách Auto-Reply</div></div>
    <div id="arList" class="loader"><div class="spinner"></div></div>
  </div>`;
  reloadAR();
}

async function reloadAR() {
  const el = document.getElementById('arList');
  if (!el) return;
  showLoader(el);
  try {
    const data = await api.get(`/api/guild/${guildId}/autoresponders`);
    if (!data.length) { showEmpty(el,'Chưa có trigger nào','Thêm trigger bên trên để bắt đầu'); return; }
    el.innerHTML = `<div class="table-wrap"><table>
      <thead><tr><th>Trigger</th><th>Phản Hồi</th><th>Thêm Bởi</th><th>Thời Gian</th><th>Thao Tác</th></tr></thead>
      <tbody>${data.map(r=>`<tr>
        <td><code style="background:var(--surface3);padding:3px 8px;border-radius:4px;font-size:13px">${r.trigger}</code></td>
        <td style="max-width:220px"><span style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px">${r.response}</span></td>
        <td><code style="font-size:11px">${r.createdBy||'—'}</code></td>
        <td style="font-size:12px;color:var(--muted)">${timeAgo(r.createdAt)}</td>
        <td><button class="btn btn-danger btn-sm btn-icon" onclick="deleteAR(${r.id})" title="Xóa">🗑️</button></td>
      </tr>`).join('')}</tbody>
    </table></div>`;
  } catch (e) { showEmpty(el,'Lỗi',e.message); }
}

async function addAR() {
  const trigger  = document.getElementById('arTrigger').value.trim();
  const response = document.getElementById('arResponse').value.trim();
  if (!trigger || !response) { toast('❌ Nhập đủ trigger và phản hồi!','error'); return; }
  try {
    await api.post(`/api/guild/${guildId}/autoresponders`,{trigger,response});
    toast('✅ Đã thêm trigger!','success');
    document.getElementById('arTrigger').value = '';
    document.getElementById('arResponse').value = '';
    reloadAR();
  } catch (e) { toast('❌ '+(e.message.includes('409')||e.message.includes('already')?'Trigger đã tồn tại!':e.message),'error'); }
}

async function deleteAR(id) {
  if (!confirm(`Xóa trigger #${id}?`)) return;
  try { await api.delete(`/api/guild/${guildId}/autoresponders/${id}`); toast('✅ Đã xóa!','success'); reloadAR(); }
  catch (e) { toast('❌ '+e.message,'error'); }
}

async function renderGiveaway(el) {
  showLoader(el);
  try {
    const data = await api.get(`/api/guild/${guildId}/giveaways`);
    el.innerHTML = `<div class="card">
      <div class="card-header"><div class="card-title"><span class="icon">🎉</span>Giveaways</div>
        <span class="badge green">${data.filter(g=>!g.ended).length} đang diễn ra</span></div>
      ${!data.length ? '<div class="empty"><div class="empty-icon">🎉</div><div class="empty-text">Chưa có giveaway</div><div class="empty-sub">Dùng !giveaway để tạo</div></div>' : `
      <div class="table-wrap"><table>
        <thead><tr><th>Giải Thưởng</th><th>Người Thắng</th><th>Tham Gia</th><th>Tổ Chức Bởi</th><th>Kết Thúc</th><th>Status</th><th>Thao Tác</th></tr></thead>
        <tbody>${data.map(g=>`<tr>
          <td><strong>${g.prize}</strong></td>
          <td>${g.winnerCount}</td>
          <td><span class="badge blue">${(g.participants||[]).length} người</span></td>
          <td><code style="font-size:11px">${g.hostId}</code></td>
          <td style="font-size:12px;color:var(--muted)">${fmtDate(g.endsAt)}</td>
          <td>${g.ended?'<span class="badge gray">Kết thúc</span>':'<span class="badge green">Đang diễn ra</span>'}</td>
          <td>${g.ended ? ((g.participants||[]).length > 0 ? `<button class="btn btn-secondary btn-sm" onclick="rerollGW('${g.id}')">🔄 Reroll</button>` : '<span class="badge gray" style="opacity:0.5">Không có ai</span>') : '—'}</td>
        </tr>`).join('')}</tbody>
      </table></div>`}
    </div>`;
  } catch (e) { showEmpty(el,'Lỗi',e.message); }
}

async function rerollGW(id) {
  if (!confirm('Reroll giveaway này?')) return;
  try { 
    const r = await api.post(`/api/guild/${guildId}/giveaways/${id}/reroll`,{}); 
    toast(`Winner mới: ${r.winner}`, 'success'); 
  }
  catch (e) { 
    let msg = e.message;
    if (msg === 'No participants') msg = 'Không có người tham gia nào!';
    toast(msg, 'error'); 
  }
}

async function renderSuggest(el) {
  el.innerHTML = `
  <div class="card">
    <div class="card-header">
      <div class="card-title"><span class="icon">💡</span>Đề Xuất</div>
      <div style="display:flex;gap:6px">
        <button class="btn btn-sm" style="background:var(--yellow-dim);color:var(--yellow);border:1px solid rgba(245,158,11,.3)" onclick="loadSuggestions('PENDING')">🟡 Chờ</button>
        <button class="btn btn-sm" style="background:var(--green-dim);color:var(--green);border:1px solid rgba(34,197,94,.3)" onclick="loadSuggestions('APPROVED')">✅ Duyệt</button>
        <button class="btn btn-sm" style="background:var(--red-dim);color:var(--red);border:1px solid rgba(239,68,68,.3)" onclick="loadSuggestions('REJECTED')">❌ Từ chối</button>
        <button class="btn btn-secondary btn-sm" onclick="loadSuggestions('')">Tất cả</button>
      </div>
    </div>
    <div id="suggestTbl" class="loader"><div class="spinner"></div></div>
  </div>`;
  loadSuggestions('PENDING');
}

async function loadSuggestions(status) {
  const el = document.getElementById('suggestTbl');
  showLoader(el);
  try {
    const data = await api.get(`/api/guild/${guildId}/suggestions${status?'?status='+status:''}`);
    if (!data.length) { showEmpty(el,'Không có đề xuất nào'); return; }
    el.innerHTML = `<div class="table-wrap"><table>
      <thead><tr><th>#</th><th>Nội Dung</th><th>User</th><th>Status</th><th>Thời Gian</th><th>Thao Tác</th></tr></thead>
      <tbody>${data.map((s,i)=>`<tr>
        <td><strong>${i+1}</strong></td>
        <td style="max-width:280px"><span style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px">${s.content}</span></td>
        <td><code style="font-size:11px">${s.userId}</code></td>
        <td><span class="badge ${s.status==='APPROVED'?'green':s.status==='REJECTED'?'red':'yellow'}">${s.status}</span></td>
        <td style="font-size:12px;color:var(--muted)">${timeAgo(s.createdAt)}</td>
        <td style="display:flex;gap:4px">
          ${s.status!=='APPROVED'?`<button class="btn btn-success btn-sm" onclick="updateSuggest(${s.id},'APPROVED')">✅</button>`:''}
          ${s.status!=='REJECTED'?`<button class="btn btn-danger btn-sm" onclick="updateSuggest(${s.id},'REJECTED')">❌</button>`:''}
          ${s.status!=='PENDING'?`<button class="btn btn-secondary btn-sm" onclick="updateSuggest(${s.id},'PENDING')">🔄</button>`:''}
        </td>
      </tr>`).join('')}</tbody>
    </table></div>`;
  } catch (e) { showEmpty(el,'Lỗi',e.message); }
}

async function updateSuggest(id, status) {
  try {
    await api.patch(`/api/guild/${guildId}/suggestions/${id}`,{status});
    toast(`✅ Đã ${status==='APPROVED'?'duyệt':status==='REJECTED'?'từ chối':'reset'}!`,'success');
    reloadTab('suggest'); renderSuggest(document.getElementById('tab-suggest'));
  } catch (e) { toast('❌ '+e.message,'error'); }
}

function renderBlacklist(el) {
  el.innerHTML = `
  <div class="card" style="margin-bottom:16px">
    <div class="card-header"><div class="card-title"><span class="icon">➕</span>Thêm vào Blacklist</div></div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">User ID</label>
        <input class="form-control" id="blUID" placeholder="123456789012345678"></div>
      <div class="form-group"><label class="form-label">Lý Do</label>
        <input class="form-control" id="blReason" placeholder="Vi phạm nội quy"></div>
    </div>
    <button class="btn btn-danger" onclick="addBL()">🚫 Thêm Blacklist</button>
  </div>
  <div class="card">
    <div class="card-header"><div class="card-title"><span class="icon">🚫</span>Danh Sách Blacklist</div></div>
    <div id="blList" class="loader"><div class="spinner"></div></div>
  </div>`;
  reloadBL();
}

async function reloadBL() {
  const el = document.getElementById('blList');
  if (!el) return;
  showLoader(el);
  try {
    const data = await api.get(`/api/guild/${guildId}/blacklist`);
    if (!data.length) { showEmpty(el,'Không có ai trong blacklist'); return; }
    el.innerHTML = `<div class="table-wrap"><table>
      <thead><tr><th>User ID</th><th>Lý Do</th><th>Thêm Bởi</th><th>Thời Gian</th><th>Thao Tác</th></tr></thead>
      <tbody>${data.map(b=>`<tr>
        <td><code style="font-size:12px">${b.userId}</code></td>
        <td style="font-size:13px">${b.reason||'—'}</td>
        <td><code style="font-size:11px">${b.addedBy||'—'}</code></td>
        <td style="font-size:12px;color:var(--muted)">${timeAgo(b.createdAt)}</td>
        <td><button class="btn btn-success btn-sm" onclick="removeBL('${b.userId}')">✅ Gỡ</button></td>
      </tr>`).join('')}</tbody>
    </table></div>`;
  } catch (e) { showEmpty(el,'Lỗi',e.message); }
}

async function addBL() {
  const userId = document.getElementById('blUID').value.trim();
  const reason = document.getElementById('blReason').value.trim();
  if (!userId) { toast('❌ Nhập User ID!','error'); return; }
  try { await api.post(`/api/guild/${guildId}/blacklist`,{userId,reason}); toast('✅ Đã thêm!','success'); reloadBL(); }
  catch (e) { toast('❌ '+e.message,'error'); }
}

async function removeBL(uid) {
  if (!confirm(`Gỡ ${uid} khỏi blacklist?`)) return;
  try { await api.delete(`/api/guild/${guildId}/blacklist/${uid}`); toast('✅ Đã gỡ!','success'); reloadBL(); }
  catch (e) { toast('❌ '+e.message,'error'); }
}

function renderAnnounce(el) {
  el.innerHTML = `
  <div class="grid-2">
    <div class="card">
      <div class="card-header"><div class="card-title"><span class="icon">📢</span>Gửi Thông Báo</div></div>
      <div class="form-group"><label class="form-label">Kênh Đích</label>
        <select class="form-control" id="annChannel"><option value="">— Chọn kênh —</option>${channelOpts()}</select></div>
      <div class="form-group"><label class="form-label">Tiêu Đề (Embed)</label>
        <input class="form-control" id="annTitle" placeholder="📢 Thông báo quan trọng"></div>
      <div class="form-group"><label class="form-label">Nội Dung</label>
        <textarea class="form-control" id="annMsg" rows="6" placeholder="Nhập nội dung thông báo..."></textarea></div>
      <div class="form-group"><label class="form-label">Màu Embed</label>
        <input type="color" class="form-control" id="annColor" value="#7B2FBE" style="height:40px;padding:4px 8px"></div>
      <div class="form-switch" style="margin-bottom:16px">
        <span style="font-size:14px;font-weight:500">Gửi dạng Embed</span>
        <label class="switch"><input type="checkbox" id="annEmbed" checked><span class="slider"></span></label>
      </div>
      <button class="btn btn-primary" onclick="sendAnnounce()" style="width:100%">📢 Gửi Thông Báo</button>
    </div>
    <div class="card">
      <div class="card-header"><div class="card-title"><span class="icon">👁️</span>Xem Trước</div></div>
      <div style="background:var(--surface3);border:1px solid var(--border);border-radius:var(--radius);padding:16px;min-height:200px">
        <div style="border-left:4px solid #7B2FBE;padding-left:12px" id="previewBox">
          <div style="font-size:16px;font-weight:700;margin-bottom:8px" id="previewTitle">Tiêu đề...</div>
          <div style="font-size:14px;color:var(--text2);line-height:1.6" id="previewMsg">Nội dung...</div>
          <div style="font-size:11px;color:var(--muted);margin-top:12px">Khánh Linh • Aqua Studio</div>
        </div>
      </div>
      <div style="margin-top:16px;padding:12px;background:var(--surface3);border-radius:var(--radius-sm)">
        <div style="font-size:12px;color:var(--muted);margin-bottom:4px">📌 Hướng dẫn nhanh:</div>
        <div style="font-size:12px;color:var(--text2);line-height:1.8">
          • Chọn kênh đích trước khi gửi<br>
          • Bật embed để gửi dạng card đẹp<br>
          • Tắt embed để gửi text thường
        </div>
      </div>
    </div>
  </div>`;

  ['annTitle','annMsg','annColor'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', updatePreview);
  });
}

function updatePreview() {
  const title = document.getElementById('annTitle')?.value || 'Tiêu đề...';
  const msg   = document.getElementById('annMsg')?.value || 'Nội dung...';
  const color = document.getElementById('annColor')?.value || '#7B2FBE';
  const box   = document.getElementById('previewBox');
  if (box) box.style.borderLeftColor = color;
  const t = document.getElementById('previewTitle');
  const m = document.getElementById('previewMsg');
  if (t) t.textContent = title;
  if (m) m.textContent = msg;
}

async function sendAnnounce() {
  const channelId = document.getElementById('annChannel').value;
  const message   = document.getElementById('annMsg').value.trim();
  const title     = document.getElementById('annTitle').value.trim();
  const color     = document.getElementById('annColor').value;
  const embedMode = document.getElementById('annEmbed').checked;
  if (!channelId) { toast('❌ Chọn kênh đích!','error'); return; }
  if (!message)   { toast('❌ Nhập nội dung!','error'); return; }
  try {
    await api.post(`/api/guild/${guildId}/announce`,{channelId,message,title,color,embedMode});
    toast('✅ Đã gửi thông báo!','success');
    document.getElementById('annMsg').value = '';
    document.getElementById('annTitle').value = '';
  } catch (e) { toast('❌ '+e.message,'error'); }
}

async function renderDebt(el) {
  el.innerHTML = `<div class="loading"></div>`;
  try {
    const data = await api.get(`/api/guild/${guildId}/debts`);
    let html = `<div class="card"><div class="card-header"><div class="card-title"><span class="icon">💸</span>Danh Sách Nợ</div></div><div class="table-container"><table><thead><tr><th>Người Nợ (ID)</th><th>Người Cho Vay (ID)</th><th>Số Tiền</th><th>Lý Do</th><th>Trạng Thái</th><th>Hành Động</th></tr></thead><tbody>`;
    if (!data.length) html += `<tr><td colspan="6" style="text-align:center">Chưa có dữ liệu nợ.</td></tr>`;
    data.forEach(d => {
      html += `<tr>
        <td>${d.debtorId}</td><td>${d.creditorId}</td><td>${d.amount}</td>
        <td>${d.reason || ''}</td>
        <td><span class="badge ${d.isPaid ? 'badge-success' : 'badge-danger'}">${d.isPaid ? 'Đã Trả' : 'Chưa Trả'}</span></td>
        <td>
          ${!d.isPaid ? `<button class="btn btn-sm btn-success" onclick="payDebt('${d.id}')">Đã Trả</button>` : ''}
        </td>
      </tr>`;
    });
    html += `</tbody></table></div></div>`;
    el.innerHTML = html;
  } catch(e) { el.innerHTML = `<div class="card">Lỗi: ${e.message}</div>`; }
}
async function payDebt(id) {
  if (!confirm('Đánh dấu là đã trả nợ?')) return;
  try { await api.patch(`/api/guild/${guildId}/debts/${id}/pay`); toast('✅ Cập nhật!','success'); reloadTab('debt'); }
  catch(e) { toast('❌ '+e.message,'error'); }
}

async function renderReaction(el) {
  el.innerHTML = `<div class="loading"></div>`;
  try {
    const data = await api.get(`/api/guild/${guildId}/reaction-roles`);
    const rOpts = roles.map(r => `<option value="${r.id}">${r.name}</option>`).join('');
    let html = `
    <div class="grid-2">
      <div class="card">
        <div class="card-header"><div class="card-title">🎭 Thêm Reaction Role</div></div>
        <div class="form-group"><label class="form-label">Message ID</label><input id="rrMsgId" class="form-control"></div>
        <div class="form-group"><label class="form-label">Emoji</label><input id="rrEmoji" class="form-control" placeholder="👍"></div>
        <div class="form-group"><label class="form-label">Role</label><select id="rrRole" class="form-control"><option value="">— Chọn role —</option>${rOpts}</select></div>
        <button class="btn btn-primary" onclick="addRR()">Thêm</button>
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">📋 Danh Sách</div></div>
        <div class="table-container"><table><thead><tr><th>Message</th><th>Emoji</th><th>Role</th><th>Xóa</th></tr></thead><tbody>`;
    if(!data.length) html += `<tr><td colspan="4" style="text-align:center">Chưa có reaction role</td></tr>`;
    data.forEach(r => {
      html += `<tr><td>${r.messageId}</td><td>${r.emoji}</td><td><span class="badge" style="background:#5865F2">${r.roleId}</span></td>
      <td><button class="btn btn-sm btn-danger" onclick="delRR('${r.id}')">Xóa</button></td></tr>`;
    });
    html += `</tbody></table></div>
      </div>
    </div>`;
    el.innerHTML = html;
  } catch(e) { el.innerHTML = `<div class="card">Lỗi: ${e.message}</div>`; }
}
async function addRR() {
  const messageId = document.getElementById('rrMsgId').value.trim();
  const emoji = document.getElementById('rrEmoji').value.trim();
  const roleId = document.getElementById('rrRole').value;
  if(!messageId || !emoji || !roleId) return toast('❌ Điền đủ thông tin','error');
  try { await api.post(`/api/guild/${guildId}/reaction-roles`, {messageId, emoji, roleId}); toast('✅ Đã thêm','success'); reloadTab('reaction'); }
  catch(e){ toast('❌ '+e.message,'error'); }
}
async function delRR(id) {
  if(!confirm('Xóa?')) return;
  try { await api.delete(`/api/guild/${guildId}/reaction-roles/${id}`); toast('✅ Đã xóa','success'); reloadTab('reaction'); }
  catch(e){ toast('❌ '+e.message,'error'); }
}

async function renderAudit(el) {
  el.innerHTML = `<div class="loading"></div>`;
  try {
    const data = await api.get(`/api/guild/${guildId}/audit`);
    let logLines = '';
    if (!data.length) {
      logLines = `<div style="color:#9ca3af">[SYSTEM] Server marked as online...</div><div style="color:#9ca3af">[SYSTEM] Waiting for logs...</div>`;
    } else {
      data.reverse().forEach(r => {
        const time = new Date(r.createdAt).toLocaleTimeString('vi-VN', {hour12:false});
        logLines += `<div><span style="color:#60a5fa">[${time}]</span> <span style="color:#34d399">[${r.adminId}]</span> <span style="color:#fbbf24">${r.action}</span> <span style="color:#fff">${r.module}</span></div>`;
      });
    }

    let html = `
    <div class="card" style="padding:0; overflow:hidden; background:#1e1e24; border:1px solid #2d2d35; box-shadow:0 4px 20px rgba(0,0,0,0.5);">
      <!-- Console Header -->
      <div style="display:flex; justify-content:flex-end; padding:8px 16px; background:#2d2d35; border-bottom:1px solid #1e1e24;">
        <div style="display:flex; gap:16px; color:#9ca3af;">
          <svg style="cursor:pointer; opacity:0.7; transition:0.2s;" onmouseover="this.style.opacity=1" onmouseout="this.style.opacity=0.7" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" title="Pause"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
          <svg style="cursor:pointer; opacity:0.7; transition:0.2s;" onmouseover="this.style.opacity=1" onmouseout="this.style.opacity=0.7" onclick="copyText(document.getElementById('consoleOutput').innerText)" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" title="Copy Logs"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg>
          <svg style="cursor:pointer; opacity:0.7; transition:0.2s;" onmouseover="this.style.opacity=1" onmouseout="this.style.opacity=0.7" onclick="document.getElementById('consoleOutput').innerHTML='<div style=\\'color:#9ca3af\\'>[SYSTEM] Console cleared.</div>'" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" title="Clear Console"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
        </div>
      </div>
      
      <!-- Console Output -->
      <div id="consoleOutput" style="height:450px; overflow-y:auto; padding:16px; font-family:'Courier New', Consolas, monospace; font-size:14px; line-height:1.5; color:#e5e7eb; word-break:break-all;">
        ${logLines}
      </div>
      
      <!-- Console Input -->
      <div style="display:flex; align-items:center; border-top:1px solid #2d2d35; background:#18181c; padding:14px 16px;">
        <span style="color:#60a5fa; font-family:'Courier New', Consolas, monospace; margin-right:12px; font-weight:bold; user-select:none;">&gt;&gt;</span>
        <input type="text" id="consoleCmd" placeholder="Type a command..." style="flex:1; background:transparent; border:none; color:#e5e7eb; font-family:'Courier New', Consolas, monospace; font-size:14px; outline:none;" onkeypress="if(event.key==='Enter') sendConsole()">
        <span class="icon" style="color:#9ca3af; margin-left:12px; cursor:pointer; opacity:0.7; transition:0.2s;" onmouseover="this.style.opacity=1" onmouseout="this.style.opacity=0.7" onclick="sendConsole()" title="Send">🕒</span>
      </div>
    </div>
    
    <!-- Channel Selector -->
    <div style="margin-top:16px; display:flex; align-items:center; gap:12px; background:var(--surface); padding:16px; border-radius:8px; border:1px solid var(--border);">
      <div style="color:#9ca3af; font-size:14px; font-weight:500; white-space:nowrap;">📍 Chọn kênh đích (để gửi tin nhắn):</div>
      <select id="consoleCh" class="form-control" style="max-width:300px; margin:0; background:rgba(0,0,0,0.2); border:1px solid rgba(255,255,255,0.1);"><option value="">-- Mặc định (Log/Console) --</option>${channelOpts('', [0])}</select>
    </div>
    `;
    el.innerHTML = html;
    
    const out = document.getElementById('consoleOutput');
    if(out) out.scrollTop = out.scrollHeight;
  } catch(e) { el.innerHTML = `<div class="card" style="color:#ef4444">Lỗi: ${e.message}</div>`; }
}
async function sendConsole() {
  const command = document.getElementById('consoleCmd').value.trim();
  const channelId = document.getElementById('consoleCh').value;
  if(!command) return toast('❌ Nhập lệnh','error');
  try { await api.post(`/api/guild/${guildId}/console`, {command, channelId}); toast('✅ Đã thực thi','success'); document.getElementById('consoleCmd').value = ''; }
  catch(e){ toast('❌ '+e.message,'error'); }
}

async function renderBackup(el) {
  el.innerHTML = `<div class="loading"></div>`;
  try {
    const data = await api.get(`/api/guild/${guildId}/backups`);
    let html = `
    <div class="card">
      <div class="card-header" style="display:flex;justify-content:space-between;align-items:center">
        <div class="card-title"><span class="icon">💾</span>Quản Lý Backup Server</div>
        <button class="btn btn-primary" onclick="createBackup()">Tạo Backup Mới</button>
      </div>
      <div class="table-container"><table><thead><tr><th>ID</th><th>Nhãn</th><th>Loại</th><th>Tạo Bởi</th><th>Kích Thước</th><th>Thời Gian</th><th>Thao tác</th></tr></thead><tbody>`;
    if(!data.length) html += `<tr><td colspan="7" style="text-align:center">Chưa có bản backup nào.</td></tr>`;
    data.forEach(r => {
      html += `<tr><td>${r.id}</td><td>${r.label}</td><td>${r.type}</td><td>${r.createdBy}</td><td>${r.sizeBytes || 0} B</td><td>${new Date(r.createdAt).toLocaleString()}</td>
      <td><button class="btn" style="background:#5865F2;padding:6px 12px;font-size:12px;border:none;border-radius:4px;color:#fff;cursor:pointer;" onclick="window.open('/api/guild/${guildId}/backups/${r.id}/download')">Tải xuống</button></td></tr>`;
    });
    html += `</tbody></table></div>
    </div>
    
    <div class="card" style="margin-top:20px;">
      <div class="card-header"><div class="card-title"><span class="icon">🚀</span>Setup Server (Từ File Template)</div></div>
      <p style="color:#f87171;font-size:13px;margin-bottom:12px;">CẢNH BÁO: Hành động này sẽ XÓA SẠCH toàn bộ kênh và role hiện có trên server để khôi phục theo file Template. Rất nguy hiểm, cân nhắc trước khi làm!</p>
      <input type="file" id="templateFile" accept=".json" class="form-control" style="margin-bottom:12px">
      <button class="btn" onclick="applyTemplate()" style="background:#ef4444;padding:10px 16px;border:none;border-radius:8px;color:#fff;font-weight:600;cursor:pointer;">Áp Dụng Template</button>
    </div>
    `;
    el.innerHTML = html;
  } catch(e) { el.innerHTML = `<div class="card">Lỗi: ${e.message}</div>`; }
}

async function applyTemplate() {
  const fileInput = document.getElementById('templateFile');
  if(!fileInput.files.length) return toast('❌ Vui lòng chọn file .json', 'error');
  if(!confirm('🚨 BẠN CÓ CHẮC CHẮN MUỐN XÓA SẠCH SERVER NÀY VÀ SETUP LẠI THEO TEMPLATE? Hành động này không thể hoàn tác!')) return;
  
  toast('⏳ Đang thiết lập server (vui lòng chờ vài phút)...', 'info');
  const file = fileInput.files[0];
  const reader = new FileReader();
  reader.onload = async (e) => {
    try {
      const templateData = JSON.parse(e.target.result);
      const res = await api.post(`/api/guild/${guildId}/template/apply`, templateData);
      
      if (res.result && res.result.errors && res.result.errors.length > 0) {
        toast('⚠️ Đã setup xong nhưng có một số lỗi: ' + res.result.errors[0], 'error');
        console.error("Template Apply Errors:", res.result.errors);
      } else {
        toast('✅ Đã Setup Server thành công!', 'success');
      }
      reloadTab('backup');
    } catch (err) {
      toast('❌ Lỗi: ' + err.message, 'error');
    }
  };
  reader.readAsText(file);
}
async function createBackup() {
  toast('⏳ Đang tạo backup...', 'info');
  try { 
    await api.post(`/api/guild/${guildId}/backups`); 
    toast('✅ Đã tạo thành công','success'); 
    reloadTab('backup'); 
  }
  catch(e){ toast('❌ '+e.message,'error'); }
}

function renderWelcome(el) {
  const c = guildData.config || {};
  el.innerHTML = `
  <div class="grid-2">
    <div class="card">
      <div class="card-header"><div class="card-title"><span class="icon">🖼️</span>Cấu Hình Welcome</div></div>
      <div class="form-group"><label class="form-label">Kênh Welcome</label>
        <select class="form-control" id="welcCh"><option value="">— Không —</option>${channelOpts(c.welcomeChannel)}</select></div>
      <div class="form-group"><label class="form-label">Lời Chào (Text)</label>
        <input class="form-control" id="welcMsg" value="${c.welcomeMsg||''}" placeholder="Chào {user} đến với server!"></div>
      <div class="form-group"><label class="form-label">Background Image URL (Cho Canvas)</label>
        <input class="form-control" id="welcBg" value="${c.welcomeBg||''}" placeholder="https://example.com/bg.png"></div>
      
      <div style="margin:16px 0;border-top:1px solid var(--border)"></div>
      <div class="card-title" style="font-size:16px"><span class="icon">👋</span>Cấu Hình Leave</div>
      <div class="form-group"><label class="form-label">Kênh Leave</label>
        <select class="form-control" id="leaveCh"><option value="">— Không —</option>${channelOpts(c.leaveChannel)}</select></div>
      <div class="form-group"><label class="form-label">Lời Tạm Biệt</label>
        <input class="form-control" id="leaveMsg" value="${c.leaveMsg||''}" placeholder="{user} đã rời đi!"></div>
      
      <button class="btn btn-primary" onclick="saveWelcome()" style="width:100%;margin-top:16px">💾 Lưu Cài Đặt</button>
    </div>
    <div class="card">
      <div class="card-header"><div class="card-title">👁️ Preview Canvas</div></div>
      <div style="background:var(--surface3);border-radius:var(--radius);padding:16px;text-align:center">
        <canvas id="welcCanvas" width="700" height="250" style="width:100%;max-width:700px;border-radius:12px;background:#2b2d31;box-shadow:0 8px 16px rgba(0,0,0,0.3)"></canvas>
      </div>
      <div style="margin-top:16px;font-size:13px;color:var(--text2)">
        💡 <b>Biến:</b> <code>{user}</code> (Tên), <code>{server}</code> (Tên Server), <code>{membercount}</code> (Số thành viên).<br>
        <i>Ghi chú: Nếu thêm URL Background, bot sẽ tự vẽ ảnh canvas khi có người vào server. Preview bên trên chỉ mang tính minh họa.</i>
      </div>
    </div>
  </div>`;
  
  const canvas = document.getElementById('welcCanvas');
  const ctx = canvas.getContext('2d');
  
  const drawPreview = () => {
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const bgUrl = document.getElementById('welcBg').value.trim();
    if (bgUrl) {
      const img = new Image();
      img.crossOrigin = 'Anonymous';
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        drawTextOverlay();
      };
      img.onerror = () => {
        ctx.fillStyle = '#2b2d31';
        ctx.fillRect(0,0,canvas.width,canvas.height);
        drawTextOverlay();
      };
      img.src = bgUrl;
    } else {
      ctx.fillStyle = '#2b2d31';
      ctx.fillRect(0,0,canvas.width,canvas.height);
      drawTextOverlay();
    }
  };
  
  const drawTextOverlay = () => {
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    
    ctx.beginPath();
    ctx.arc(350, 100, 60, 0, Math.PI*2);
    ctx.fillStyle = '#7B2FBE';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WELCOME', 350, 200);
    
    ctx.font = '24px sans-serif';
    ctx.fillStyle = '#cccccc';
    ctx.fillText('User#1234 just joined the server', 350, 230);
  };
  
  drawPreview();
  document.getElementById('welcBg').addEventListener('input', drawPreview);
}

async function saveWelcome() {
  const body = {
    welcomeChannel: document.getElementById('welcCh').value || null,
    welcomeMsg:     document.getElementById('welcMsg').value.trim() || '',
    leaveChannel:   document.getElementById('leaveCh').value || null,
    leaveMsg:       document.getElementById('leaveMsg').value.trim() || '',
    welcomeBg:      document.getElementById('welcBg').value.trim() || null
  };
  try {
    await api.post(`/api/guild/${guildId}/config`, body);
    toast('✅ Đã lưu cấu hình Welcome/Leave', 'success');
  } catch(e) { toast('❌ '+e.message, 'error'); }
}

async function renderMusic(el) {
  const gid = getGuildId();
  el.innerHTML = `
    <div class="page-header"><h2>🎵 Music Dashboard</h2><button class="btn" onclick="reloadTab('music')">🔄 Làm mới</button></div>
    <div class="grid-2">
      <div class="card">
        <div class="card-header">🎶 Đang Phát</div>
        <div id="now-playing" class="card-body"><div class="empty"><div class="empty-icon">🔇</div><div class="empty-text">Không có nhạc đang phát</div></div></div>
      </div>
      <div class="card">
        <div class="card-header">🔊 Voice Info</div>
        <div id="voice-info" class="card-body"><div class="empty"><div class="empty-icon">📡</div><div class="empty-text">Bot chưa kết nối voice</div></div></div>
      </div>
    </div>
    <div class="card" style="margin-top:16px">
      <div class="card-header">📋 Hàng Chờ (Queue)</div>
      <div id="music-queue" class="card-body"></div>
    </div>`;
  try {
    const data = await api.get('/api/guild/' + gid + '/music');
    if (data.playing) {
      document.getElementById('now-playing').innerHTML = `
        <div style="display:flex;gap:16px;align-items:center">
          <img src="${data.playing.thumbnail}" style="width:120px;border-radius:8px" onerror="this.style.display='none'">
          <div>
            <div style="font-size:18px;font-weight:600;margin-bottom:8px">${data.playing.name}</div>
            <div style="color:var(--text-muted)">⏱️ ${data.playing.duration}</div>
            <div style="margin-top:12px;display:flex;gap:8px">
              <button class="btn" onclick="musicAction('pause')">⏯️</button>
              <button class="btn" onclick="musicAction('skip')">⏭️ Skip</button>
              <button class="btn btn-danger" onclick="musicAction('stop')">⏹️ Stop</button>
              <input type="range" min="0" max="100" value="${data.volume||50}" onchange="musicAction('volume',{volume:+this.value})" style="flex:1">
              <span>${data.volume||50}%</span>
            </div>
          </div>
        </div>`;
    }
    if (data.voice) {
      document.getElementById('voice-info').innerHTML = `<div><strong>📡 Kênh:</strong> ${data.voice.name}</div><div><strong>👥 Đang nghe:</strong> ${data.voice.members} người</div>`;
    }
    const queueEl = document.getElementById('music-queue');
    if (data.queue.length === 0) { showEmpty(queueEl, 'Queue trống'); }
    else { queueEl.innerHTML = '<table class="table"><thead><tr><th>#</th><th>Bài hát</th><th>Thời lượng</th></tr></thead><tbody>' + data.queue.map(s => `<tr><td>${s.index}</td><td>${s.name}</td><td>${s.duration}</td></tr>`).join('') + '</tbody></table>'; }
  } catch (e) { toast(e.message, 'error'); }
}
async function musicAction(action, body = {}) {
  try { await api.post('/api/guild/' + getGuildId() + '/music/' + action, body); toast('✅ Thành công!', 'success'); setTimeout(() => reloadTab('music'), 500); } catch (e) { toast(e.message, 'error'); }
}

async function renderShop(el) {
  const gid = getGuildId();
  el.innerHTML = `
    <div class="page-header"><h2>🛒 Shop & AI Dashboard</h2><button class="btn" onclick="reloadTab('shop')">🔄 Làm mới</button></div>
    <div class="grid-2">
      <div class="card">
        <div class="card-header">📦 Đơn Chờ Duyệt</div>
        <div id="pending-orders" class="card-body"></div>
      </div>
      <div class="card">
        <div class="card-header">💰 Top Giàu Nhất</div>
        <div id="eco-top" class="card-body"></div>
      </div>
    </div>
    <div class="card" style="margin-top:16px">
      <div class="card-header">🤖 Cấu Hình AI Chat</div>
      <div class="card-body">
        <label class="form-label">System Prompt (nội dung AI sẽ tuân theo):</label>
        <textarea id="ai-prompt" class="form-input" rows="6" placeholder="Nhập system prompt..."></textarea>
        <div style="margin-top:12px">
          <label class="form-label">Staff (Admin IDs, cách nhau bởi dấu phẩy):</label>
          <input id="ai-admins" class="form-input" placeholder="1234567890,9876543210">
          <label class="form-label" style="margin-top:8px">Moderator IDs:</label>
          <input id="ai-mods" class="form-input" placeholder="1234567890">
        </div>
        <button class="btn btn-primary" style="margin-top:12px" onclick="saveAiConfig()">💾 Lưu Cấu Hình AI</button>
      </div>
    </div>`;
  try {
    const pending = await api.get('/api/guild/' + gid + '/shop/pending');
    const box = document.getElementById('pending-orders');
    if (pending.length === 0) { showEmpty(box, 'Không có đơn chờ duyệt'); }
    else {
      box.innerHTML = pending.map(o => `
        <div class="list-item" style="display:flex;justify-content:space-between;align-items:center;padding:12px;border-bottom:1px solid var(--border)">
          <div><strong>${o.type === 'card' ? '💳 Thẻ Cào' : '🏦 Bank'}</strong> — <code>${o.orderId}</code><br><span style="color:var(--text-muted)">User: ${o.userId} • ${(o.amount||0).toLocaleString()}đ</span></div>
          <div style="display:flex;gap:6px">
            <button class="btn btn-success" onclick="shopApprove('${o.orderId}')">✅ Duyệt</button>
            <button class="btn btn-danger" onclick="shopDeny('${o.orderId}')">❌ Từ chối</button>
          </div>
        </div>`).join('');
    }
  } catch {}
  try {
    const eco = await api.get('/api/guild/' + gid + '/shop/economy-top');
    const box = document.getElementById('eco-top');
    if (!eco.leaderboard || eco.leaderboard.length === 0) { showEmpty(box, 'Chưa có dữ liệu'); }
    else {
      box.innerHTML = `<div style="margin-bottom:8px;color:var(--text-muted)">💵 Tổng coin lưu thông: <strong>${(eco.totalCirculating||0).toLocaleString()}</strong></div>` +
        '<table class="table"><thead><tr><th>#</th><th>User ID</th><th>Coin</th></tr></thead><tbody>' +
        eco.leaderboard.slice(0,20).map((r, i) => `<tr><td>${i+1}</td><td>${r.userId}</td><td>${(r.balance||0).toLocaleString()}</td></tr>`).join('') +
        '</tbody></table>';
    }
  } catch {}
  try {
    const cfg = await api.get('/api/guild/' + gid + '/shop/ai-config');
    document.getElementById('ai-prompt').value = cfg.prompt || '';
    document.getElementById('ai-admins').value = (cfg.staff?.admins || []).join(',');
    document.getElementById('ai-mods').value = (cfg.staff?.moderators || []).join(',');
  } catch {}
}
async function shopApprove(orderId) {
  if (!confirm('Duyệt đơn này?')) return;
  try { const r = await api.post('/api/guild/' + getGuildId() + '/shop/approve/' + orderId, {}); toast('✅ Đã duyệt! Cộng ' + r.coins + ' coin', 'success'); reloadTab('shop'); } catch (e) { toast(e.message, 'error'); }
}
async function shopDeny(orderId) {
  if (!confirm('Từ chối đơn này?')) return;
  try { await api.post('/api/guild/' + getGuildId() + '/shop/deny/' + orderId, {}); toast('Đã từ chối', 'info'); reloadTab('shop'); } catch (e) { toast(e.message, 'error'); }
}
async function saveAiConfig() {
  try {
    const prompt = document.getElementById('ai-prompt').value;
    const admins = document.getElementById('ai-admins').value.split(',').map(s=>s.trim()).filter(Boolean);
    const moderators = document.getElementById('ai-mods').value.split(',').map(s=>s.trim()).filter(Boolean);
    await api.post('/api/guild/' + getGuildId() + '/shop/ai-config', { prompt, staff: { admins, moderators } });
    toast('✅ Đã lưu cấu hình AI!', 'success');
  } catch (e) { toast(e.message, 'error'); }
}

async function renderPanel(el) {
  const gid = getGuildId();
  el.innerHTML = `
    <div class="page-header"><h2>📊 Panel Monitor — CelestSMP</h2><button class="btn" onclick="reloadTab('panel')">🔄 Làm mới</button></div>
    <div class="grid-2">
      <div class="card">
        <div class="card-header">🖥️ Server Stats</div>
        <div id="panel-stats" class="card-body"></div>
      </div>
      <div class="card">
        <div class="card-header">⌨️ Console</div>
        <div class="card-body">
          <div style="display:flex;gap:8px"><input id="console-cmd" class="form-input" placeholder="Nhập lệnh console..." onkeydown="if(event.key==='Enter')panelSendCmd()"><button class="btn btn-primary" onclick="panelSendCmd()">📤 Gửi</button></div>
          <div style="margin-top:12px;display:flex;gap:8px">
            <button class="btn btn-danger" onclick="panelRestart()">🔄 Restart Server</button>
          </div>
        </div>
      </div>
    </div>
    <div class="grid-2" style="margin-top:16px">
      <div class="card">
        <div class="card-header">📝 Whitelist Console</div>
        <div class="card-body">
          <div style="display:flex;gap:8px;margin-bottom:12px"><input id="wl-uid" class="form-input" placeholder="Discord User ID"><button class="btn btn-primary" onclick="panelAddWL()">➕ Thêm</button></div>
          <div id="panel-wl"></div>
        </div>
      </div>
      <div class="card">
        <div class="card-header">📜 Command Logs</div>
        <div id="panel-logs" class="card-body" style="max-height:400px;overflow-y:auto"></div>
      </div>
    </div>`;
  try {
    const data = await api.get('/api/guild/' + gid + '/panel/stats');
    const el2 = document.getElementById('panel-stats');
    if (!data.stats) { el2.innerHTML = '<div class="empty"><div class="empty-icon">📡</div><div class="empty-text">Đang chờ dữ liệu...</div><div class="empty-sub">WS: ' + (data.wsConnected ? '🟢 Connected' : '🔴 Disconnected') + '</div></div>'; }
    else {
      const s = data.stats;
      const memGB = (s.memory_bytes / (1024**3)).toFixed(2);
      const memMaxGB = (s.memory_limit_bytes / (1024**3)).toFixed(2);
      const memPct = ((s.memory_bytes / s.memory_limit_bytes) * 100).toFixed(1);
      const fmtB = (b) => { if(!b) return '0 B'; const k=1024,sz=['B','KB','MB','GB']; const i=Math.floor(Math.log(b)/Math.log(k)); return (b/Math.pow(k,i)).toFixed(1)+' '+sz[i]; };
      el2.innerHTML = `
        <div class="stat-grid">
          <div class="stat-card"><div class="stat-label">Status</div><div class="stat-value" style="color:${s.state==='running'?'#10b981':'#ef4444'}">${s.state.toUpperCase()}</div></div>
          <div class="stat-card"><div class="stat-label">CPU</div><div class="stat-value">${s.cpu_absolute.toFixed(1)}%</div></div>
          <div class="stat-card"><div class="stat-label">RAM</div><div class="stat-value">${memGB} / ${memMaxGB} GB</div><div class="stat-sub">${memPct}%</div></div>
          <div class="stat-card"><div class="stat-label">Disk</div><div class="stat-value">${fmtB(s.disk_bytes)}</div></div>
          <div class="stat-card"><div class="stat-label">Net RX</div><div class="stat-value">${fmtB(s.network?.rx_bytes)}</div></div>
          <div class="stat-card"><div class="stat-label">Net TX</div><div class="stat-value">${fmtB(s.network?.tx_bytes)}</div></div>
        </div>`;
    }
  } catch {}
  try {
    const wl = await api.get('/api/guild/' + gid + '/panel/whitelist');
    const box = document.getElementById('panel-wl');
    if (wl.length === 0) { box.innerHTML = '<span style="color:var(--text-muted)">Whitelist trống</span>'; }
    else { box.innerHTML = wl.map(id => `<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid var(--border)"><span>${id}</span><button class="btn btn-sm btn-danger" onclick="panelRemoveWL('${id}')">🗑️</button></div>`).join(''); }
  } catch {}
  try {
    const logs = await api.get('/api/guild/' + gid + '/panel/logs?limit=30');
    const box = document.getElementById('panel-logs');
    if (logs.length === 0) { showEmpty(box, 'Chưa có log'); }
    else { box.innerHTML = logs.map(l => `<div style="padding:6px 0;border-bottom:1px solid var(--border);font-size:13px"><strong>${l.user?.tag||'?'}</strong> — <code>${l.command}</code><br><span style="color:var(--text-muted)">${l.type} • ${new Date(l.timestamp).toLocaleString('vi-VN')}</span></div>`).join(''); }
  } catch {}
}
async function panelSendCmd() {
  const cmd = document.getElementById('console-cmd').value.trim();
  if (!cmd) return;
  try { await api.post('/api/guild/' + getGuildId() + '/panel/command', { command: cmd }); toast('✅ Đã gửi: ' + cmd, 'success'); document.getElementById('console-cmd').value = ''; reloadTab('panel'); } catch (e) { toast(e.message, 'error'); }
}
async function panelRestart() {
  if (!confirm('🚨 Restart server Minecraft?')) return;
  try { await api.post('/api/guild/' + getGuildId() + '/panel/restart', {}); toast('🔄 Đang restart...', 'info'); } catch (e) { toast(e.message, 'error'); }
}
async function panelAddWL() {
  const uid = document.getElementById('wl-uid').value.trim();
  if (!uid) return;
  try { await api.post('/api/guild/' + getGuildId() + '/panel/whitelist', { userId: uid }); toast('✅ Đã thêm', 'success'); document.getElementById('wl-uid').value = ''; reloadTab('panel'); } catch (e) { toast(e.message, 'error'); }
}
async function panelRemoveWL(uid) {
  if (!confirm('Xóa user này khỏi whitelist?')) return;
  try { await api.delete('/api/guild/' + getGuildId() + '/panel/whitelist/' + uid); toast('Đã xóa', 'info'); reloadTab('panel'); } catch (e) { toast(e.message, 'error'); }
}

init();
