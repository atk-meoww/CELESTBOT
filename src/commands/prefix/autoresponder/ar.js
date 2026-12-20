'use strict';
const { EmbedBuilder } = require('discord.js');
const Autoresponder = require('../../../models/Autoresponder');
const { isAdmin } = require('../../../handlers/utils');

module.exports = {
  name: 'ar',
  aliases: ['autoresponder', 'autoresponse'],
  description: '!ar add <trigger> | <response> / !ar remove <trigger> / !ar list',
  category: 'Admin',
  cooldown: 5,

  async execute(message, args, client) {
    if (!isAdmin(message.author.id) && !message.member.permissions.has('ManageMessages'))
      return message.reply({ embeds: [new EmbedBuilder().setColor('#FF4757').setDescription('❌ Cần quyền `Manage Messages`!').setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })] });

    const sub = args[0]?.toLowerCase();
    const guildId = message.guild.id;

    if (sub === 'add') {
      const rest = args.slice(1).join(' ');
      const sepIdx = rest.indexOf('|');
      if (sepIdx === -1) return message.reply('❌ Cú pháp: `!ar add <trigger> | <response>`\n_(Dùng dấu `|` để phân cách)_');

      const trigger  = rest.slice(0, sepIdx).trim().toLowerCase();
      const response = rest.slice(sepIdx + 1).trim();
      if (!trigger || !response) return message.reply('❌ Trigger và response không được để trống!');

      try {
        await Autoresponder.create({ guildId, trigger, response, createdBy: message.author.id });
        return message.reply({ embeds: [new EmbedBuilder().setColor('#00D26A').setTitle('✅ Đã thêm trigger')
          .addFields({ name: '🔤 Trigger', value: `\`${trigger}\``, inline: true }, { name: '💬 Phản hồi', value: response.slice(0, 200), inline: true })
          .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })] });
      } catch {
        return message.reply({ embeds: [new EmbedBuilder().setColor('#FF4757').setDescription(`❌ Trigger \`${trigger}\` đã tồn tại!`).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })] });
      }
    }

    if (sub === 'remove' || sub === 'del' || sub === 'delete') {
      const trigger = args.slice(1).join(' ').toLowerCase();
      if (!trigger) return message.reply('❌ Cú pháp: `!ar remove <trigger>`');
      const deleted = await Autoresponder.destroy({ where: { guildId, trigger } });
      if (!deleted) return message.reply({ embeds: [new EmbedBuilder().setColor('#FF4757').setDescription(`❌ Trigger \`${trigger}\` không tồn tại!`).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })] });
      return message.reply({ embeds: [new EmbedBuilder().setColor('#00D26A').setDescription(`✅ Đã xóa trigger \`${trigger}\`!`).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })] });
    }

    const list = await Autoresponder.findAll({ where: { guildId }, limit: 30 });
    if (!list.length) return message.reply({ embeds: [new EmbedBuilder().setColor('#7B2FBE').setDescription('📝 Chưa có trigger nào.').setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })] });

    const lines = list.map((r, i) => `**${i+1}.** \`${r.trigger}\` → ${r.response.slice(0, 60)}${r.response.length > 60 ? '...' : ''}`).join('\n');
    return message.reply({ embeds: [new EmbedBuilder().setColor('#7B2FBE').setTitle('📝 Danh Sách Autoresponder')
      .setDescription(lines).setFooter({ text: `${list.length} triggers • Bản quyền thuộc về Aqua Studio & Khánh Linh` })] });
  }
};
