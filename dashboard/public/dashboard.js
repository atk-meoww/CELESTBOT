
let user = null;
let chartCpu, chartRam, chartNet;
const maxPoints = 30;

function formatBytes(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024, sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function initCharts() {
  if (typeof Chart === 'undefined') return;
  const commonOptions = {
    responsive: true, maintainAspectRatio: false, animation: { duration: 0 },
    plugins: { legend: { display: false }, tooltip: { enabled: false } },
    scales: { x: { display: false }, y: { display: false, min: 0 } },
    elements: { point: { radius: 0 } }, interaction: { mode: 'index', intersect: false }
  };

  const ctxCpu = document.getElementById('chartCpu')?.getContext('2d');
  if (ctxCpu) chartCpu = new Chart(ctxCpu, {
    type: 'line',
    data: { labels: Array(maxPoints).fill(''), datasets: [{ data: Array(maxPoints).fill(0), borderColor: '#3b82f6', borderWidth: 2, tension: 0.4 }] },
    options: { ...commonOptions, scales: { y: { ...commonOptions.scales.y, max: 100 } } }
  });

  const ctxRam = document.getElementById('chartRam')?.getContext('2d');
  if (ctxRam) chartRam = new Chart(ctxRam, {
    type: 'line',
    data: { labels: Array(maxPoints).fill(''), datasets: [{ data: Array(maxPoints).fill(0), borderColor: '#8b5cf6', backgroundColor: 'rgba(139,92,246,0.2)', borderWidth: 2, fill: true, tension: 0.4 }] },
    options: { ...commonOptions }
  });

  const ctxNet = document.getElementById('chartNet')?.getContext('2d');
  if (ctxNet) chartNet = new Chart(ctxNet, {
    type: 'line',
    data: { labels: Array(maxPoints).fill(''), datasets: [
      { data: Array(maxPoints).fill(0), borderColor: '#3b82f6', backgroundColor: 'rgba(59,130,246,0.3)', borderWidth: 2, fill: true, tension: 0.4 },
      { data: Array(maxPoints).fill(0), borderColor: '#60a5fa', backgroundColor: 'rgba(96,165,250,0.3)', borderWidth: 2, fill: true, tension: 0.4 }
    ] },
    options: { ...commonOptions }
  });
}

function updateChart(chart, val1, val2) {
  if (!chart) return;
  const ds1 = chart.data.datasets[0].data;
  ds1.push(val1); ds1.shift();
  if (val2 !== undefined) {
    const ds2 = chart.data.datasets[1].data;
    ds2.push(val2); ds2.shift();
  }
  chart.update();
}

function setupPower() {
  const req = async (action) => {
    try {
      const res = await api.post('/api/power', { action });
      if (typeof window.showToast === 'function') showToast(res.message, res.success ? 'success' : 'error');
      else alert(res.message);
    } catch(e) {
      if (typeof window.showToast === 'function') showToast(e.message, 'error');
      else alert(e.message);
    }
  };
  document.getElementById('btnStart')?.addEventListener('click', () => req('start'));
  document.getElementById('btnRestart')?.addEventListener('click', () => {
    if (confirm('Khởi động lại kết nối Discord Bot?')) req('restart');
  });
  document.getElementById('btnStop')?.addEventListener('click', () => {
    if (confirm('CẢNH BÁO: Tắt Bot sẽ làm tắt luôn giao diện web này! Bạn phải mở lại bằng tay. Bạn có chắc không?')) req('stop');
  });
}

async function init() {
  try {
    const data = await api.get('/auth/user');
    user = data.user;
    if (!user) return location.href = '/login';
  } catch (e) {
    location.href = '/login';
    return;
  }

  document.getElementById('sidebar').innerHTML = buildSidebar(user, null);
  setActiveNav('overview');

  initCharts();
  setupPower();

  if (typeof io !== 'undefined') {
    try {
      const socket = io();
      socket.on('stats', s => {
        const elGuilds = document.getElementById('sGuilds'); if(elGuilds) elGuilds.textContent = fmtNum(s.guilds);
        const elUsers = document.getElementById('sUsers'); if(elUsers) elUsers.textContent = fmtNum(s.users);
        const elUptime = document.getElementById('sUptime'); if(elUptime) elUptime.textContent = fmtTime(s.uptime * 1000);
        const elPing = document.getElementById('sPing'); if(elPing) elPing.textContent = (s.ping ?? -1) + 'ms';
        
        const elPingText = document.getElementById('pingText'); if(elPingText) elPingText.textContent = (s.ping ?? -1);
        const elStatusText = document.getElementById('statusText'); if(elStatusText) elStatusText.textContent = s.status === 'online' ? 'Online' : 'Offline';
        
        if (s.sys) {
          const elSysCpu = document.getElementById('sysCpu'); if (elSysCpu) elSysCpu.textContent = s.sys.cpu + '%';
          const elSysRam = document.getElementById('sysRam'); if (elSysRam) elSysRam.textContent = s.sys.ram;
          const elSysRamMax = document.getElementById('sysRamMax'); if (elSysRamMax) elSysRamMax.textContent = '/ ' + s.sys.ramMax;
          
          if (typeof chartCpu !== 'undefined') updateChart(chartCpu, parseFloat(s.sys.cpu));
          
          const ramVal = parseFloat(s.sys.ram) || 0;
          const ramMax = parseFloat(s.sys.ramMax) || 1;
          if (chartRam) {
            chartRam.options.scales.y.max = ramMax;
            updateChart(chartRam, ramVal);
          }

          if (s.sys.netRx !== undefined) {
            const rx = s.sys.netRx, tx = s.sys.netTx;
            const elRx = document.getElementById('netRx');
            const elTx = document.getElementById('netTx');
            if (elRx) elRx.textContent = formatBytes(rx) + '/s';
            if (elTx) elTx.textContent = formatBytes(tx) + '/s';
            updateChart(chartNet, rx, tx);
          }
        }
      });
    } catch {}
  }

  try {
    const stats = await api.get('/api/stats');
    document.getElementById('sWarns').textContent   = fmtNum(stats.totalWarns);
    document.getElementById('sTickets').textContent = fmtNum(stats.openTickets);
    document.getElementById('sEco').textContent     = fmtNum(stats.totalEco);
  } catch {}

  loadGuilds();
}

async function loadGuilds() {
  const el = document.getElementById('guildList');
  try {
    const guilds = await api.get('/api/guilds');
    if (!guilds.length) {
      el.className = '';
      showEmpty(el, 'Không có server nào', 'Bot chưa được mời vào server nào bạn quản lý');
      return;
    }
    el.className = '';
    el.innerHTML = `
    <div class="guild-grid">
      ${guilds.map(g => `
        <a href="/guild/${g.id}" class="guild-card-link">
          <div class="guild-card-item">
            <img class="guild-card-icon"
              src="${g.icon || 'https://cdn.discordapp.com/embed/avatars/0.png'}"
              onerror="this.src='https://cdn.discordapp.com/embed/avatars/0.png'" alt="">
            <div class="guild-card-info">
              <div class="guild-card-name">${g.name}</div>
              <div class="guild-card-meta">👥 ${fmtNum(g.memberCount)} members</div>
            </div>
            <span class="guild-card-arrow">→</span>
          </div>
        </a>`).join('')}
    </div>`;
  } catch (e) {
    el.className = '';
    showEmpty(el, 'Lỗi tải server', e.message);
  }
}

init();