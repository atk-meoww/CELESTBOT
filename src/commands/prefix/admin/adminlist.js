'use strict';
const { EmbedBuilder } = require('discord.js');
const { isAdmin, loadConfig } = require('../../../handlers/utils');

module.exports = {
  name: 'adminlist',
  description: 'Hiển thị danh sách admin (Chỉ Admin)',
  category: 'Admin',
  async execute(message) {
    if (!isAdmin(message.author.id)) {
      return message.reply('❌ Lệnh này chỉ dành cho Admin!');
    }

    const cfg = loadConfig();
    const adminIDs = cfg.adminIDs || [];
    
    let adminText = '';
    if (adminIDs.length === 0) {
      adminText = 'Không có admin nào được cấu hình.';
    } else {
      adminText = adminIDs.map(id => `<@${id}> (\`${id}\`)`).join('\n');
    }

    const ownerId = process.env.OWNER_ID;
    const ownerText = ownerId ? `<@${ownerId}> (\`${ownerId}\`)` : 'Không xác định';

    const embed = new EmbedBuilder()
      .setColor('#3498db')
      .setTitle('👑 Danh Sách Quản Trị Viên')
      .addFields(
        { name: 'Owner', value: ownerText },
        { name: 'Admins', value: adminText }
      )
      .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })
      .setTimestamp();
    
    await message.reply({ embeds: [embed] });
  }
};
