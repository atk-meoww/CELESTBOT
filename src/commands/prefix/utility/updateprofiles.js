const { EmbedBuilder } = require('discord.js');
const { Client, GatewayIntentBits } = require('discord.js');
const fs = require('fs');
const path = require('path');

const botNames = {
  1: "Nguyễn Khánh Linh",
  2: "Khánh Linh Economy",
  3: "Khanh Linh MC",
  4: "Khánh Linh Fun",
  5: "Khanh Linh Staff",
  6: "Khanh Linh Music",
  7: "Khánh Linh AI & Shop",
  8: "Khanh Linh Panel",
  9: "Khanh Linh Hub",
  10: "Khánh Linh Vault",
  11: "Khánh Linh Security",
  12: "Khánh Linh Entertainment",
  13: "Khánh Linh Ticket",
  14: "Khánh Linh Manager",
  15: "Khanh Linh Radar",
};

module.exports = {
  name: 'updateprofiles',
  category: 'Utility',
  description: 'Cập nhật avatar và tên cho 15 bot',
  async run(client, message, args) {
    if (!message.member.permissions.has('Administrator')) {
      return message.reply('Chỉ Quản trị viên (Administrator) mới có thể dùng lệnh này!');
    }

    const avatarPath = path.join(__dirname, '../../../../avatar.png');
    if (!fs.existsSync(avatarPath)) {
      return message.reply('❌ Lỗi: Không tìm thấy file `avatar.png` ở thư mục gốc của Bot!');
    }

    const msg = await message.reply('🚀 Đang bắt đầu đồng bộ Profile cho 15 Bots... Hãy kiên nhẫn chờ nhé!');

    (async () => {
      let logs = '';
      for (let i = 1; i <= 15; i++) {
        const token = i === 1 ? process.env.TOKEN : process.env[`TOKEN_${i}`];
        if (!token) continue;

        const tempClient = new Client({ intents: [GatewayIntentBits.Guilds] });
        try {
          await tempClient.login(token);
          const newName = botNames[i];
          
          if (tempClient.user.username !== newName) {
            await tempClient.user.setUsername(newName);
          }
          await tempClient.user.setAvatar(avatarPath);
          
          tempClient.user.setPresence({
            activities: [{ name: 'Quản lý Hệ thống Khánh Linh', type: 3 }],
            status: 'online',
          });
          
          logs += `✅ Bot ${i}: Done!\n`;
        } catch (error) {
          logs += `❌ Bot ${i}: Lỗi (${error.code === 50035 ? 'Rate Limit' : error.message})\n`;
        } finally {
          tempClient.destroy();
        }
        
        await new Promise(r => setTimeout(r, 2000));
      }
      
      const embed = new EmbedBuilder()
        .setTitle('✅ ĐỒNG BỘ HOÀN TẤT')
        .setDescription('```\n' + logs + '\n```')
        .setColor('Green');
        
      message.channel.send({ content: `<@${message.author.id}> Đã xong!`, embeds: [embed] });
    })();
  }
};
