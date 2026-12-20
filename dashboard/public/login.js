
if (new URLSearchParams(window.location.search).get('error')) {
  document.getElementById('errorBadge').style.display = 'block';
}

async function localLogin() {
  const u = document.getElementById('username').value.trim();
  const p = document.getElementById('password').value.trim();
  if(!u || !p) return;
  try {
    const res = await fetch('/auth/local', { 
      method: 'POST', 
      headers: {'Content-Type': 'application/json'}, 
      body: JSON.stringify({username: u, password: p}) 
    });
    const data = await res.json();
    if (data.success) {
      window.location.href = '/dashboard';
    } else {
      document.getElementById('errorBadge').innerText = '❌ Sai tài khoản hoặc mật khẩu!';
      document.getElementById('errorBadge').style.display = 'block';
    }
  } catch(e) {
    document.getElementById('errorBadge').innerText = '❌ Lỗi kết nối!';
    document.getElementById('errorBadge').style.display = 'block';
  }
}
const wrap   = document.getElementById('particles');
const COLORS = ['rgba(123,47,190,.55)','rgba(88,101,242,.55)','rgba(168,85,247,.4)'];
for (let i = 0; i < 22; i++) {
  const el = document.createElement('div');
  const sz = Math.random() * 5 + 2;
  el.className = 'particle';
  el.style.cssText = [
    `width:${sz}px`, `height:${sz}px`,
    `left:${Math.random() * 100}%`,
    `background:${COLORS[i % COLORS.length]}`,
    `animation-duration:${Math.random() * 14 + 8}s`,
    `animation-delay:-${Math.random() * 10}s`
  ].join(';');
  wrap.appendChild(el);
}
