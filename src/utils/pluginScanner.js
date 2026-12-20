'use strict';
const AdmZip = require('adm-zip');

const DANGEROUS = [
  { re: /Runtime\.getRuntime\(\)\.exec|new ProcessBuilder/, desc: 'Thực thi lệnh hệ thống (Runtime.exec / ProcessBuilder)' },
  { re: /new java\.net\.Socket\(|new ServerSocket\(/, desc: 'Kết nối socket mạng không rõ mục đích' },
  { re: /URLClassLoader|ClassLoader\.loadClass/, desc: 'Tải class động qua URLClassLoader' },
  { re: /System\.exit\(|Runtime\.halt\(/, desc: 'Tắt JVM đột ngột' },
  { re: /java\.lang\.reflect\.Method.*\.invoke\(null/, desc: 'Reflection invoke với null context' },
  { re: /\.delete\(\).*\.delete\(\)|deleteRecursively|FileUtils\.deleteDirectory/, desc: 'Xóa file/thư mục hàng loạt (File Destroyer)' },
  { re: /rm\s+-rf|del\s+\/[sfq]/i, desc: 'Lệnh xóa file hệ thống (rm -rf / del)' },
];

const SUSPICIOUS = [
  { re: /Base64\.getDecoder\(\)\.decode|Base64\.decode\(/, desc: 'Giải mã Base64 (có thể ẩn payload)' },
  { re: /\/bin\/sh|\/bin\/bash|cmd\.exe/, desc: 'Chuỗi đường dẫn shell' },
  { re: /Bukkit\.getServer\(\)\.dispatchCommand/, desc: 'Dispatch command server bằng code' },
  { re: /new URL\(.*\)\.openConnection/, desc: 'Mở kết nối HTTP/HTTPS không rõ' },
  { re: /obf\.|a\.a\.|b\.b\./, desc: 'Tên class/method bị obfuscate (a.a.a pattern)' },
  { re: /discord\.com\/api\/webhooks|discordapp\.com\/api\/webhooks/, desc: '🪝 Discord Webhook URL (có thể là Webhook Stealer)' },
  { re: /stratum\+tcp|xmrig|coinhive|cryptonight/i, desc: '⛏️ Crypto Mining (nghi ngờ đào coin)' },
  { re: /getAddress\(\)\.getHostAddress.*new URL|iplogger|grabify|ipinfo\.io/i, desc: '📍 IP Logger (thu thập IP người chơi)' },
  { re: /javax\.crypto|AES|DES|Cipher\.getInstance/i, desc: '🔐 Mã hóa/Giải mã dữ liệu (có thể ẩn payload)' },
  { re: /Thread\.sleep\(\d{5,}\)|TimeUnit\.HOURS/i, desc: '⏰ Delay lâu bất thường (delayed payload)' },
];

const INFO_PATTERNS = [
  { re: /new java\.io\.File\(|FileWriter|FileReader/, desc: 'Thao tác file I/O' },
  { re: /java\.net\.InetAddress|java\.net\.HttpURLConnection/, desc: 'Kết nối mạng thông thường' },
  { re: /java\.sql\./, desc: 'Kết nối database SQL' },
  { re: /PluginManager|getServer\(\)\.getPluginManager/, desc: 'Quản lý plugin khác' },
  { re: /BungeeCord|Velocity|Waterfall/, desc: 'Tương tác với Proxy server' },
];

async function scanPlugin(filePath, originalName) {
  const result = {
    name: originalName,
    dangerous: [],
    suspicious: [],
    info: [],
    filesScanned: 0,
    totalFiles: 0,
    classCount: 0,
    configCount: 0,
    pluginYml: null,
    verdict: 'CLEAN'
  };

  let zip;
  try {
    zip = new AdmZip(filePath);
  } catch (e) {
    throw new Error('Không thể đọc file JAR. Đảm bảo file hợp lệ.');
  }

  const entries = zip.getEntries();
  result.totalFiles = entries.length;

  for (const entry of entries) {
    if (entry.isDirectory) continue;
    const name = entry.entryName;

    if (name === 'plugin.yml' || name === 'bungee.yml') {
      try {
        result.pluginYml = entry.getData().toString('utf-8').substring(0, 500);
      } catch {}
    }

    if (!name.endsWith('.class') && !name.endsWith('.java') && !name.endsWith('.properties') && !name.endsWith('.yml')) continue;

    if (name.endsWith('.class')) result.classCount++;
    else result.configCount++;

    result.filesScanned++;
    let content;
    try {
      content = entry.getData().toString('latin1');
    } catch { continue; }

    for (const { re, desc } of DANGEROUS) {
      re.lastIndex = 0;
      if (re.test(content) && !result.dangerous.includes(desc)) result.dangerous.push(desc);
    }
    for (const { re, desc } of SUSPICIOUS) {
      re.lastIndex = 0;
      if (re.test(content) && !result.suspicious.includes(desc)) result.suspicious.push(desc);
    }
    for (const { re, desc } of INFO_PATTERNS) {
      re.lastIndex = 0;
      if (re.test(content) && !result.info.includes(desc)) result.info.push(desc);
    }
  }

  if (result.dangerous.length > 0) result.verdict = 'MALICIOUS';
  else if (result.suspicious.length > 0) result.verdict = 'SUSPICIOUS';

  return result;
}

module.exports = { scanPlugin };
