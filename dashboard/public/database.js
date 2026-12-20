/* Khánh Linh Dashboard — Database Manager */

let dbTables = [];
let dbCurrentTable = null;
let dbCurrentPage = 1;
let dbCurrentSearch = '';

(async function init() {
  const user = await api.get('/api/me').catch(() => null);
  document.getElementById('sidebar').innerHTML = buildSidebar(user);
  setActiveNav('database');

  await loadTables();
})();

async function loadTables() {
  try {
    const data = await api.get('/api/database/tables');
    dbTables = data.tables;

    document.getElementById('dbTotalTables').textContent = dbTables.length;
    document.getElementById('dbTotalRows').textContent = fmtNum(dbTables.reduce((a, t) => a + t.count, 0));

    const list = document.getElementById('dbTableList');
    if (dbTables.length === 0) {
      list.innerHTML = '<div style="color:#9ca3af; font-size:13px; padding:10px;">Không có table nào</div>';
      return;
    }

    list.innerHTML = dbTables.map(t => `
      <div class="db-table-btn ${dbCurrentTable === t.name ? 'active' : ''}" onclick="selectTable('${t.name}')">
        <span>📄 ${t.name}</span>
        <span class="count">${fmtNum(t.count)}</span>
      </div>
    `).join('');
  } catch (e) {
    toast(e.message, 'error');
  }
}

async function selectTable(tableName) {
  dbCurrentTable = tableName;
  dbCurrentPage = 1;
  dbCurrentSearch = '';

  document.querySelectorAll('.db-table-btn').forEach(el => {
    el.classList.toggle('active', el.textContent.includes(tableName));
  });

  await loadTableData();
}

async function loadTableData() {
  const panel = document.getElementById('dbDataPanel');
  panel.innerHTML = '<div class="loader"><div class="spinner"></div></div>';

  try {
    const params = new URLSearchParams({ page: dbCurrentPage, limit: 25 });
    if (dbCurrentSearch) params.append('search', dbCurrentSearch);
    const data = await api.get('/api/database/' + dbCurrentTable + '?' + params);

    let html = `
      <div class="db-toolbar">
        <input type="text" placeholder="🔍 Tìm kiếm trong ${dbCurrentTable}..." value="${dbCurrentSearch}" 
               onkeydown="if(event.key==='Enter'){dbCurrentSearch=this.value;dbCurrentPage=1;loadTableData()}" id="dbSearchInput">
        <button class="db-btn db-btn-primary" onclick="dbCurrentSearch=document.getElementById('dbSearchInput').value;dbCurrentPage=1;loadTableData()">Tìm</button>
        <button class="db-btn" style="background:rgba(255,255,255,.05);color:#d1d5db;" onclick="openCreateModal()">➕ Thêm</button>
        <button class="db-btn db-btn-danger db-btn-sm" onclick="truncateTable()">🗑️ Xóa hết</button>
      </div>
    `;

    if (data.rows.length === 0) {
      html += '<div class="empty"><div class="empty-icon">📭</div><div class="empty-text">Không có dữ liệu</div></div>';
      panel.innerHTML = html;
      return;
    }

    html += '<div class="db-table-wrap"><table class="db-data-table"><thead><tr>';
    const cols = data.columns.filter(c => c !== 'createdAt' && c !== 'updatedAt');
    const displayCols = cols.slice(0, 8);
    displayCols.forEach(c => { html += '<th>' + c + '</th>'; });
    html += '<th>Actions</th></tr></thead><tbody>';

    data.rows.forEach(row => {
      html += '<tr>';
      displayCols.forEach(c => {
        let val = row[c];
        if (val === null || val === undefined) val = '<span style="color:#6b7280;font-style:italic;">null</span>';
        else if (typeof val === 'object') val = '<span style="color:#60a5fa;">{JSON}</span>';
        else if (typeof val === 'string' && val.length > 40) val = escapeHtml(val.substring(0, 40)) + '…';
        else val = escapeHtml(String(val));
        html += '<td title="' + escapeHtml(String(row[c] || '')) + '">' + val + '</td>';
      });
      html += `<td class="cell-actions">
        <button class="db-btn db-btn-sm" style="background:rgba(59,130,246,.2);color:#60a5fa;margin-right:4px;" onclick='openEditModal("${dbCurrentTable}", ${JSON.stringify(row.id)})'>✏️</button>
        <button class="db-btn db-btn-sm db-btn-danger" onclick='deleteRow("${dbCurrentTable}", ${JSON.stringify(row.id)})'>🗑️</button>
      </td></tr>`;
    });

    html += '</tbody></table></div>';

    html += `
      <div class="db-pagination">
        <span>Trang ${data.page} / ${data.pages} (${fmtNum(data.total)} rows)</span>
        <div style="display:flex;gap:6px;">
          <button ${data.page <= 1 ? 'disabled' : ''} onclick="dbCurrentPage--;loadTableData()">← Trước</button>
          <button ${data.page >= data.pages ? 'disabled' : ''} onclick="dbCurrentPage++;loadTableData()">Sau →</button>
        </div>
      </div>
    `;

    panel.innerHTML = html;

  } catch (e) {
    panel.innerHTML = '<div class="empty"><div class="empty-icon">❌</div><div class="empty-text">' + e.message + '</div></div>';
  }
}

function escapeHtml(s) {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

async function deleteRow(table, id) {
  if (!confirm('Xóa row #' + id + '?')) return;
  try {
    await api.delete('/api/database/' + table + '/' + id);
    toast('Đã xóa row #' + id, 'success');
    loadTableData();
    loadTables();
  } catch (e) { toast(e.message, 'error'); }
}

async function truncateTable() {
  if (!confirm('⚠️ XÓA TẤT CẢ dữ liệu trong ' + dbCurrentTable + '?')) return;
  if (!confirm('🚨 KHÔNG THỂ HOÀN TÁC! Bạn chắc chắn?')) return;
  try {
    await api.delete('/api/database/' + dbCurrentTable + '/truncate/all');
    toast('Đã xóa toàn bộ ' + dbCurrentTable, 'success');
    loadTableData();
    loadTables();
  } catch (e) { toast(e.message, 'error'); }
}

async function openEditModal(table, id) {
  const data = await api.get('/api/database/' + table + '?page=1&limit=1000');
  const row = data.rows.find(r => r.id === id);
  if (!row) return toast('Không tìm thấy row', 'error');

  const cols = data.columns.filter(c => c !== 'createdAt' && c !== 'updatedAt');

  let html = `<div class="db-modal-overlay" id="dbModal" onclick="if(event.target===this)this.remove()">
    <div class="db-modal">
      <h3>✏️ Sửa ${table} #${id}</h3>`;

  cols.forEach(c => {
    const val = row[c] === null ? '' : (typeof row[c] === 'object' ? JSON.stringify(row[c], null, 2) : String(row[c]));
    const isLong = val.length > 60;
    const isId = c === 'id';
    html += `<div class="db-modal-field">
      <label>${c}${isId ? ' (read-only)' : ''}</label>
      ${isLong ?
        `<textarea id="dbField_${c}" ${isId ? 'disabled' : ''}>${escapeHtml(val)}</textarea>` :
        `<input type="text" id="dbField_${c}" value="${escapeHtml(val)}" ${isId ? 'disabled' : ''}>`
      }
    </div>`;
  });

  html += `<div class="db-modal-actions">
      <button class="db-btn" style="background:rgba(255,255,255,.05);color:#d1d5db;" onclick="document.getElementById('dbModal').remove()">Hủy</button>
      <button class="db-btn db-btn-primary" onclick="saveEdit('${table}', ${JSON.stringify(id)})">💾 Lưu</button>
    </div></div></div>`;

  document.body.insertAdjacentHTML('beforeend', html);
}

async function saveEdit(table, id) {
  const modal = document.getElementById('dbModal');
  const data = await api.get('/api/database/' + table + '?page=1&limit=1');
  const cols = data.columns.filter(c => c !== 'id' && c !== 'createdAt' && c !== 'updatedAt');

  const body = {};
  cols.forEach(c => {
    const el = document.getElementById('dbField_' + c);
    if (el) body[c] = el.value || null;
  });

  try {
    await api.patch('/api/database/' + table + '/' + id, body);
    toast('Đã cập nhật row #' + id, 'success');
    modal.remove();
    loadTableData();
  } catch (e) { toast(e.message, 'error'); }
}

async function openCreateModal() {
  if (!dbCurrentTable) return;
  const data = await api.get('/api/database/' + dbCurrentTable + '?page=1&limit=1');
  const cols = data.columns.filter(c => c !== 'id' && c !== 'createdAt' && c !== 'updatedAt');

  let html = `<div class="db-modal-overlay" id="dbModal" onclick="if(event.target===this)this.remove()">
    <div class="db-modal">
      <h3>➕ Thêm row mới vào ${dbCurrentTable}</h3>`;

  cols.forEach(c => {
    html += `<div class="db-modal-field">
      <label>${c}</label>
      <input type="text" id="dbNewField_${c}" placeholder="${c}">
    </div>`;
  });

  html += `<div class="db-modal-actions">
      <button class="db-btn" style="background:rgba(255,255,255,.05);color:#d1d5db;" onclick="document.getElementById('dbModal').remove()">Hủy</button>
      <button class="db-btn db-btn-primary" onclick="saveCreate()">➕ Tạo</button>
    </div></div></div>`;

  document.body.insertAdjacentHTML('beforeend', html);
}

async function saveCreate() {
  const modal = document.getElementById('dbModal');
  const data = await api.get('/api/database/' + dbCurrentTable + '?page=1&limit=1');
  const cols = data.columns.filter(c => c !== 'id' && c !== 'createdAt' && c !== 'updatedAt');

  const body = {};
  cols.forEach(c => {
    const el = document.getElementById('dbNewField_' + c);
    if (el && el.value) body[c] = el.value;
  });

  try {
    await api.post('/api/database/' + dbCurrentTable, body);
    toast('Đã tạo row mới!', 'success');
    modal.remove();
    loadTableData();
    loadTables();
  } catch (e) { toast(e.message, 'error'); }
}
