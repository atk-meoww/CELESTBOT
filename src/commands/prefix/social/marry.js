'use strict';
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const Marriage = require('../../../models/Marriage');
const { getMember } = require('../../../handlers/utils');
const { Op } = require('sequelize');

module.exports = {
  name: 'marry',
  aliases: ['marriage', 'cauhon', 'ketdoi'],
  description: '!marry <@user> — Cầu hôn',
  category: 'Social',
  cooldown: 30,

  async execute(message, args, client) {
    if (!args[0]) return message.reply('❌ Cú pháp: `!marry <@user|UID>`');

    const targetMember = await getMember(message.guild, args[0]);
    if (!targetMember || targetMember.user.bot) return message.reply('❌ User không hợp lệ!');
    if (targetMember.id === message.author.id) return message.reply('❌ Không thể tự kết đôi với chính mình!');

    const guildId = message.guild.id;
    const existing = await Marriage.findOne({
      where: { guildId, [Op.or]: [{ user1Id: message.author.id }, { user2Id: message.author.id }, { user1Id: targetMember.id }, { user2Id: targetMember.id }] }
    });
    if (existing) {
      const who = (existing.user1Id === message.author.id || existing.user2Id === message.author.id) ? 'Bạn' : 'Người đó';
      return message.reply({ embeds: [new EmbedBuilder().setColor('#FF4757').setDescription(`❌ ${who} đã có cặp đôi rồi!`).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })] });
    }

    const acceptBtn = new ButtonBuilder().setCustomId(`marry_accept_${message.author.id}_${targetMember.id}`).setLabel('💍 Đồng ý').setStyle(ButtonStyle.Success);
    const rejectBtn = new ButtonBuilder().setCustomId(`marry_reject_${message.author.id}`).setLabel('💔 Từ chối').setStyle(ButtonStyle.Danger);

    const embed = new EmbedBuilder()
      .setColor('#ff6b9d').setTitle('💍 Lời Cầu Hôn!')
      .setDescription(`${message.author} đã gửi lời cầu hôn đến ${targetMember}! 💕\n\n${targetMember}, bạn có đồng ý không?`)
      .setFooter({ text: 'Hết hạn sau 60 giây • Bản quyền thuộc về Aqua Studio & Khánh Linh' }).setTimestamp();

    const reply = await message.reply({ embeds: [embed], components: [new ActionRowBuilder().addComponents(acceptBtn, rejectBtn)] });

    const collector = message.channel.createMessageComponentCollector({
      filter: i => (i.customId.startsWith(`marry_accept_${message.author.id}`) || i.customId.startsWith(`marry_reject_${message.author.id}`)) && i.user.id === targetMember.id,
      time: 60000, max: 1
    });

    collector.on('collect', async i => {
      if (i.customId.startsWith('marry_accept')) {
        await Marriage.create({ guildId, user1Id: message.author.id, user2Id: targetMember.id });
        await i.update({ embeds: [new EmbedBuilder().setColor('#ff6b9d').setTitle('💍 Đã Kết Đôi!').setDescription(`Chúc mừng ${message.author} và ${targetMember}! Hạnh phúc bên nhau! 🎉💕`).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' }).setTimestamp()], components: [] });
      } else {
        await i.update({ embeds: [new EmbedBuilder().setColor('#FF4757').setTitle('💔 Từ Chối').setDescription(`${targetMember} đã từ chối lời cầu hôn của ${message.author}. 😢`).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' }).setTimestamp()], components: [] });
      }
    });
    collector.on('end', (col, reason) => {
      if (reason === 'time' && reply.editable) reply.edit({ components: [] }).catch(() => {});
    });
  }
};
