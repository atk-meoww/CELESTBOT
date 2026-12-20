'use strict';
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const Giveaway = require('../../../models/Giveaway');
const { parseDuration } = require('../../../utils/parseDuration');
const { isAdmin } = require('../../../handlers/utils');

module.exports = {
  name: 'giveaway',
  aliases: ['gw', 'ga'],
  description: '!giveaway <thời gian> <số người thắng> <giải thưởng>\nVD: !giveaway 1h 1 Nitro Boost',
  category: 'Admin',
  cooldown: 10,

  async execute(message, args, client) {
    if (!isAdmin(message.author.id) && !message.member.permissions.has('ManageGuild'))
      return message.reply({ embeds: [new EmbedBuilder().setColor('#FF4757').setDescription('❌ Bạn cần quyền **Manage Server**!').setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })] });

    if (args.length < 3) return message.reply('❌ Cú pháp: `!giveaway <thời gian> <số người> <giải thưởng>`\nVD: `!giveaway 1h 1 Nitro Boost`');

    const durationStr  = args[0];
    const winnerCount  = parseInt(args[1]) || 1;
    const prize        = args.slice(2).join(' ');

    let durationMs;
    try { durationMs = parseDuration(durationStr); }
    catch (e) { return message.reply(`❌ ${e.message}`); }

    const endsAt = new Date(Date.now() + durationMs);

    const embed = new EmbedBuilder()
      .setColor('#F9CA24').setTitle('🎉 GIVEAWAY!')
      .setDescription(`**${prize}**`)
      .addFields(
        { name: '⏱️ Kết thúc lúc',   value: `<t:${Math.floor(endsAt.getTime()/1000)}:R>`, inline: true },
        { name: '🏆 Số người thắng',  value: `${winnerCount}`,                              inline: true },
        { name: '👤 Tổ chức bởi',     value: message.author.toString(),                     inline: true },
        { name: '👥 Tham gia',        value: '0 người',                                     inline: true }
      )
      .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' }).setTimestamp(endsAt);

    await message.delete().catch(() => {});

    const enterBtn = new ButtonBuilder().setStyle(ButtonStyle.Primary).setLabel('🎉 Tham Gia').setCustomId('TEMP');
    const msg = await message.channel.send({ embeds: [embed], components: [new ActionRowBuilder().addComponents(enterBtn)] });

    const realBtn = new ButtonBuilder().setStyle(ButtonStyle.Primary).setLabel('🎉 Tham Gia').setCustomId(`giveaway_enter_${msg.id}`);
    await msg.edit({ components: [new ActionRowBuilder().addComponents(realBtn)] });

    await Giveaway.create({
      guildId: message.guild.id, channelId: message.channel.id, messageId: msg.id,
      prize, winnerCount, duration: durationMs, endsAt, hostId: message.author.id,
      ended: false, participants: [], winners: []
    });
  }
};
