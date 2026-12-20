'use strict';
const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'ip',
  aliases: ['server', 'mcip', 'connect'],
  description: '!ip — Xem địa chỉ server Minecraft',
  category: 'Minecraft',
  cooldown: 5,

  async execute(message, args, client) {
    const host    = process.env.MC_SERVER_IP || 'stelamc.xyz';
    const altHost = process.env.MC_SERVER_IP_ALT || 'stelasmp.online';
    const port    = process.env.MC_SERVER_PORT || '25565';
    const version = process.env.MC_VERSION || '1.21.x';

    const embed = new EmbedBuilder()
      .setColor('#00D26A').setTitle('🌐 Stela SMP — Địa Chỉ Server')
      .addFields(
        { name: '🔗 IP',         value: `\`${host}\``,   inline: true },
        { name: '🔗 IP Phụ',     value: `\`${altHost}\``, inline: true },
        { name: '🔌 Port',       value: `\`${port}\``,   inline: true },
        { name: '📦 Version',    value: version,          inline: true }
      )
      .setThumbnail('https://api.mcsrvstat.us/icon/' + host)
      .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh | Chúc bạn chơi vui!' }).setTimestamp();
    await message.reply({ embeds: [embed] });
  }
};
