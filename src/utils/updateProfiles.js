require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const { Client, GatewayIntentBits } = require('discord.js');
const fs = require('fs');
const path = require('path');

const botNames = {
  1: "𝗞𝗵𝗮𝗻𝗵 𝗟𝗶𝗻𝗵 • 𝗦𝘆𝘀𝘁𝗲𝗺",
  2: "𝗞𝗵𝗮𝗻𝗵 𝗟𝗶𝗻𝗵 • 𝗘𝗰𝗼𝗻𝗼𝗺𝘆",
  3: "𝗞𝗵𝗮𝗻𝗵 𝗟𝗶𝗻𝗵 • 𝗖𝗼𝗺𝗺𝘂𝗻𝗶𝘁𝘆",
  4: "𝗞𝗵𝗮𝗻𝗵 𝗟𝗶𝗻𝗵 • 𝗦𝗼𝗰𝗶𝗮𝗹",
  5: "𝗞𝗵𝗮𝗻𝗵 𝗟𝗶𝗻𝗵 • 𝗦𝘁𝗮𝗳𝗳",
  6: "𝗞𝗵𝗮𝗻𝗵 𝗟𝗶𝗻𝗵 • 𝗠𝘂𝘀𝗶𝗰",
  7: "𝗞𝗵𝗮𝗻𝗵 𝗟𝗶𝗻𝗵 • 𝗔𝗜",
  8: "𝗞𝗵𝗮𝗻𝗵 𝗟𝗶𝗻𝗵 • 𝗣𝗮𝗻𝗲𝗹",
  9: "𝗞𝗵𝗮𝗻𝗵 𝗟𝗶𝗻𝗵 • 𝗛𝘂𝗯",
  10: "𝗞𝗵𝗮𝗻𝗵 𝗟𝗶𝗻𝗵 • 𝗟𝗼𝗴𝗴𝗲𝗿",
  11: "𝗞𝗵𝗮𝗻𝗵 𝗟𝗶𝗻𝗵 • 𝗦𝗲𝗰𝘂𝗿𝗶𝘁𝘆",
  12: "𝗞𝗵𝗮𝗻𝗵 𝗟𝗶𝗻𝗵 • 𝗥𝗣𝗚",
  13: "𝗞𝗵𝗮𝗻𝗵 𝗟𝗶𝗻𝗵 • 𝗧𝗶𝗰𝗸𝗲𝘁",
  14: "𝗞𝗵𝗮𝗻𝗵 𝗟𝗶𝗻𝗵 • 𝗠𝗮𝗻𝗮𝗴𝗲𝗿",
  15: "𝗞𝗵𝗮𝗻𝗵 𝗟𝗶𝗻𝗵 • 𝗠𝗼𝗻𝗶𝘁𝗼𝗿",
};

async function updateBotProfile(index, token, avatarPath) {
  if (!token) return;
  
  const client = new Client({ intents: [GatewayIntentBits.Guilds] });
  
  try {
    await client.login(token);
    console.log(`[Bot ${index}] Đã đăng nhập thành công. Đang cập nhật Profile...`);
    
    const newName = botNames[index];
    
    if (client.user.username !== newName) {
      await client.user.setUsername(newName);
      console.log(`[Bot ${index}] Đã đổi tên thành: ${newName}`);
    } else {
      console.log(`[Bot ${index}] Tên đã chuẩn, bỏ qua đổi tên.`);
    }

    if (fs.existsSync(avatarPath)) {
      await client.user.setAvatar(avatarPath);
      console.log(`[Bot ${index}] Đã đổi Avatar thành công!`);
    } else {
      console.log(`[Bot ${index}] Lỗi: Không tìm thấy file ảnh ${avatarPath}`);
    }
    
    client.user.setPresence({
      activities: [{ name: 'Quản lý Hệ thống Khánh Linh', type: 3 }],
      status: 'online',
    });
    
  } catch (error) {
    if (error.code === 50035) {
       console.log(`[Bot ${index}] ⚠️ Đổi thất bại: Discord báo lỗi đổi tên quá nhanh (Rate Limit). Vui lòng thử lại sau vài giờ!`);
    } else {
       console.log(`[Bot ${index}] Lỗi cập nhật:`, error.message);
    }
  } finally {
    client.destroy();
  }
}

async function main() {
  console.log('🚀 Bắt đầu quá trình đồng bộ Profile cho 15 Bots...\n');
  
  const avatarPath = path.join(__dirname, '../../avatar.png');
  
  if (!fs.existsSync(avatarPath)) {
    console.log('❌ KHÔNG TÌM THẤY ẢNH AVATAR!');
    console.log('👉 Vui lòng upload ảnh logo "KL" vào thư mục gốc của bot và đổi tên thành "avatar.png" rồi chạy lại!');
    return;
  }

  for (let i = 1; i <= 15; i++) {
    const token = i === 1 ? process.env.TOKEN : process.env[`TOKEN_${i}`];
    await updateBotProfile(i, token, avatarPath);
    await new Promise(r => setTimeout(r, 2000));
  }
  
  console.log('\n✅ Quá trình đồng bộ hoàn tất!');
}

main();
