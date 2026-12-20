'use strict';

const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { exec } = require('child_process');

module.exports = {
  name: 'sherlock',
  description: 'Tra cứu thông tin một username trên 400+ mạng xã hội (OSINT)',
  category: 'Social',
  data: new SlashCommandBuilder()
    .setName('sherlock')
    .setDescription('Tra cứu username trên 400+ mạng xã hội (dùng Sherlock)')
    .addStringOption(opt => 
      opt.setName('username')
         .setDescription('Username cần điều tra')
         .setRequired(true)
         .setMaxLength(50)
    )
    .addBooleanOption(opt =>
      opt.setName('nsfw')
         .setDescription('Bao gồm các trang web NSFW (18+)')
         .setRequired(false)
    ),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    
    await interaction.deferReply();
    
    const username = interaction.options.getString('username');
    const nsfw = interaction.options.getBoolean('nsfw') || false;
    
    let command = `python -m sherlock "${username}" --print-found`;

    exec(command, { timeout: 120000 }, (error, stdout, stderr) => {
      if (error) {
        if (stderr.includes('No module named sherlock') || error.code === 127 || stderr.includes('not found')) {
          return interaction.followup.send({
            content: "❌ **Chưa cài đặt thư viện!**\nSếp (hoặc Admin) cần mở Terminal trên máy chủ và chạy lệnh sau để cài Sherlock:\n```bash\npip install sherlock-project\n```"
          });
        }
        
        if (error.killed) {
           return interaction.followup.send("⏳ Quá trình quét mất quá nhiều thời gian (hơn 2 phút). Vui lòng thử lại sau.");
        }
        
        return interaction.followup.send(`❌ Lỗi khi chạy Sherlock: \`${error.message}\``);
      }

      const lines = stdout.split('\n').map(l => l.trim()).filter(l => l.length > 0);
      const foundSites = [];
      
      for (const line of lines) {
        if (line.includes('[+]')) {
          const parts = line.split(': ');
          if (parts.length >= 2) {
            const siteName = parts[0].replace('[+]', '').trim();
            const siteUrl = parts.slice(1).join(':').trim();
            foundSites.push(`**${siteName}**: [Link](${siteUrl})`);
          }
        }
      }

      if (foundSites.length === 0) {
        return interaction.followup.send(`🔍 Không tìm thấy tài khoản nào với username **${username}**.`);
      }

      const displaySites = foundSites.slice(0, 50);
      
      const embed = new EmbedBuilder()
        .setColor('#2ECC71')
        .setTitle(`🕵️ Kết quả Sherlock cho \`${username}\``)
        .setDescription(displaySites.join('\n'))
        .setTimestamp()
        .setFooter({ text: `Đã tìm thấy ${foundSites.length} tài khoản${foundSites.length > 50 ? ' (chỉ hiển thị 50)' : ''}` });
        
      interaction.followup.send({ embeds: [embed] });
    });
  }
};
