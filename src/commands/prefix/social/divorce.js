'use strict';
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const Marriage = require('../../../models/Marriage');
const { Op } = require('sequelize');

module.exports = {
  name: 'divorce',
  aliases: ['lyhon', 'cachoi'],
  description: '!divorce — Ly hôn với cặp đôi của bạn',
  category: 'Social',
  cooldown: 30,

  async execute(message, args, client) {
    const guildId = message.guild.id;
    const marriage = await Marriage.findOne({
      where: { guildId, [Op.or]: [{ user1Id: message.author.id }, { user2Id: message.author.id }] }
    });
    if (!marriage) return message.reply({ embeds: [new EmbedBuilder().setColor('#FF4757').setDescription('❌ Bạn chưa có cặp đôi nào!').setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })] });

    const partnerId = marriage.user1Id === message.author.id ? marriage.user2Id : marriage.user1Id;

    const confirmBtn = new ButtonBuilder().setCustomId(`divorce_confirm_${message.author.id}`).setLabel('💔 Xác nhận ly hôn').setStyle(ButtonStyle.Danger);
    const cancelBtn  = new ButtonBuilder().setCustomId(`divorce_cancel_${message.author.id}`).setLabel('❌ Hủy').setStyle(ButtonStyle.Secondary);

    const embed = new EmbedBuilder()
      .setColor('#FF4757').setTitle('💔 Xác Nhận Ly Hôn')
      .setDescription(`Bạn có chắc muốn **ly hôn** với <@${partnerId}>?`)
      .setFooter({ text: '30 giây để xác nhận • Bản quyền thuộc về Aqua Studio & Khánh Linh' });

    const reply = await message.reply({ embeds: [embed], components: [new ActionRowBuilder().addComponents(confirmBtn, cancelBtn)] });

    const collector = message.channel.createMessageComponentCollector({
      filter: i => i.customId.includes(message.author.id) && i.user.id === message.author.id,
      time: 30000, max: 1
    });

    collector.on('collect', async i => {
      if (i.customId.startsWith('divorce_confirm')) {
        await marriage.destroy();
        try {
          const partner = await message.guild.members.fetch(partnerId);
          await partner.send({ embeds: [new EmbedBuilder().setColor('#FF4757').setTitle('💔 Ly Hôn').setDescription(`${message.author.tag} đã ly hôn với bạn. 😢`).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' }).setTimestamp()] });
        } catch {}
        await i.update({ embeds: [new EmbedBuilder().setColor('#FF4757').setTitle('💔 Đã Ly Hôn').setDescription(`Bạn và <@${partnerId}> đã ly hôn.`).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' }).setTimestamp()], components: [] });
      } else {
        await i.update({ embeds: [new EmbedBuilder().setColor('#00D26A').setDescription('✅ Đã hủy ly hôn.').setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })], components: [] });
      }
    });
    collector.on('end', (col, reason) => {
      if (reason === 'time' && reply.editable) reply.edit({ components: [] }).catch(() => {});
    });
  }
};
