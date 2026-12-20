const { createCanvas } = require('@napi-rs/canvas');

function generateCaptchaCode(length = 6) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

function generateCaptchaImage(code) {
  const canvas = createCanvas(300, 100);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#2b2d31';
  ctx.fillRect(0, 0, 300, 100);

  for (let i = 0; i < 10; i++) {
    ctx.strokeStyle = `rgba(${Math.random() * 255},${Math.random() * 255},${Math.random() * 255}, 0.5)`;
    ctx.lineWidth = Math.random() * 3 + 1;
    ctx.beginPath();
    ctx.moveTo(Math.random() * 300, Math.random() * 100);
    ctx.lineTo(Math.random() * 300, Math.random() * 100);
    ctx.stroke();
  }

  for (let i = 0; i < 50; i++) {
    ctx.fillStyle = `rgba(${Math.random() * 255},${Math.random() * 255},${Math.random() * 255}, 0.5)`;
    ctx.beginPath();
    ctx.arc(Math.random() * 300, Math.random() * 100, Math.random() * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.font = 'bold 45px Arial';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let i = 0; i < code.length; i++) {
    ctx.save();
    ctx.translate(40 + (i * 45), 50);
    const rotation = (Math.random() - 0.5) * 0.4;
    ctx.rotate(rotation);
    ctx.fillText(code[i], 0, 0);
    ctx.restore();
  }

  return canvas.toBuffer('image/png');
}

module.exports = { generateCaptchaCode, generateCaptchaImage };
