'use strict';
const { EmbedBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');

module.exports = {
  name: 'trap',
  description: 'Trap system — Tạo kênh bẫy, gỡ trap channel, xem danh sách',
  usage: '!trap <create|set|remove|list|delete> [tên/kênh]',
  category: 'admin',
  permissions: [PermissionFlagsBits.Administrator],

  async execute(message, args) {
    const { guild, member } = message;

    if (!member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.reply('❌ Bạn cần quyền **Administrator**!');
    }

    const TrapChannel = require('../../models/TrapChannel');
    const GuildConfig = require('../../models/GuildConfig');
    const gc          = await GuildConfig.findOne({ where: { guildId: guild.id } });
    const logChId     = gc?.logChannel;

    const sub = (args[0] || '').toLowerCase();

    if (sub === 'create' || sub === 'tao') {
      const name = args.slice(1).join('-').replace(/\s+/g, '-') || '〢free-nitro';
      const processing = await message.reply('⏳ Đang tạo kênh bẫy...');

      const ch = await guild.channels.create({
        name,
        type: ChannelType.GuildText,
        topic: '🎁 Kênh đặc biệt — Free Nitro tại đây!',
        permissionOverwrites: [
          { id: guild.roles.everyone.id, allow: ['ViewChannel', 'SendMessages', 'ReadMessageHistory'] },
          { id: message.client.user.id,  allow: ['ViewChannel', 'SendMessages', 'ManageMessages'] }
        ]
      });

      await ch.send({
        embeds: [new EmbedBuilder()
          .setColor('#5865F2')
          .setTitle('🎉 FREE NITRO — 3 THÁNG!')
          .setDescription('Nhấn phản ứng ✅ hoặc nhắn **`claim`** để nhận Nitro miễn phí!\n\n> Số lượng có hạn — chỉ còn **3** slot!')
          .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })
          .setTimestamp()]
      }).catch(() => {});

      await TrapChannel.create({
        guildId:     guild.id,
        channelId:   ch.id,
        channelName: ch.name,
        createdBy:   member.user.id
      });

      if (logChId) {
        const logCh = guild.channels.cache.get(logChId);
        logCh?.send({ embeds: [new EmbedBuilder()
          .setColor('#FF6B35').setTitle('🪤 Trap Channel Created')
          .addFields(
            { name: 'Kênh',    value: `<#${ch.id}>`,           inline: true },
            { name: 'Tạo bởi', value: `<@${member.user.id}>`,  inline: true }
          ).setTimestamp()] }).catch(() => {});
      }

      await processing.delete().catch(() => {});
      return message.channel.send({
        embeds: [new EmbedBuilder()
          .setColor('#FF6B35')
          .setTitle('🪤 Đã Tạo Trap Channel!')
          .setDescription(`Kênh <#${ch.id}> đã sẵn sàng!\n\n**Cơ chế:**\n• Ai nhắn tin → **Softban** (xóa 1 ngày tin nhắn)\n• Khi rejoin → **Mute 24h** tự động`)
          .addFields({ name: '📌 Kênh', value: `<#${ch.id}>`, inline: true })
          .setFooter({ text: 'Khánh Linh Trap System' })]
      });
    }

    if (sub === 'set' || sub === 'dat') {
      const mention = message.mentions.channels.first();
      if (!mention) return message.reply('❌ Dùng: `!trap set #kênh`');

      const existing = await TrapChannel.findOne({ where: { channelId: mention.id } });
      if (existing) return message.reply(`⚠️ <#${mention.id}> đã là trap channel rồi!`);

      await TrapChannel.create({
        guildId: guild.id, channelId: mention.id,
        channelName: mention.name, createdBy: member.user.id
      });
      return message.reply({
        embeds: [new EmbedBuilder()
          .setColor('#FF6B35').setTitle('🪤 Đã Đặt Trap Channel')
          .setDescription(`<#${mention.id}> hiện là kênh bẫy!`)]
      });
    }

    if (sub === 'remove' || sub === 'go') {
      const mention = message.mentions.channels.first();
      if (!mention) return message.reply('❌ Dùng: `!trap remove #kênh`');

      const deleted = await TrapChannel.destroy({ where: { channelId: mention.id } });
      if (!deleted) return message.reply(`❌ <#${mention.id}> không phải trap channel!`);
      return message.reply(`✅ Đã gỡ <#${mention.id}> khỏi danh sách bẫy.`);
    }

    if (sub === 'list' || sub === 'ds') {
      const traps = await TrapChannel.findAll({ where: { guildId: guild.id, active: true } });
      if (!traps.length) return message.reply('📭 Chưa có trap channel nào.');

      const lines = traps.map((t, i) =>
        `\`${i + 1}\` <#${t.channelId}> — ${t.triggerCount} lần kích hoạt`
      ).join('\n');

      return message.reply({
        embeds: [new EmbedBuilder()
          .setColor('#FF6B35')
          .setTitle(`🪤 Trap Channels (${traps.length})`)
          .setDescription(lines)]
      });
    }

    if (sub === 'delete' || sub === 'xoa') {
      const mention = message.mentions.channels.first();
      if (!mention) return message.reply('❌ Dùng: `!trap delete #kênh`');

      await TrapChannel.destroy({ where: { channelId: mention.id } });
      await mention.delete('Trap channel removed by admin').catch(() => {});
      return message.reply('🗑️ Đã xóa trap channel hoàn toàn!');
    }

    return message.reply({
      embeds: [new EmbedBuilder()
        .setColor('#FF6B35')
        .setTitle('🪤 Trap System — Hướng Dẫn')
        .addFields(
          { name: '!trap create [tên]',    value: 'Tạo kênh bẫy mới với bait Free Nitro' },
          { name: '!trap set #kênh',        value: 'Đặt kênh có sẵn làm kênh bẫy' },
          { name: '!trap remove #kênh',     value: 'Gỡ kênh khỏi danh sách bẫy' },
          { name: '!trap list',             value: 'Xem danh sách trap channel' },
          { name: '!trap delete #kênh',     value: 'Xóa hoàn toàn kênh bẫy khỏi Discord' }
        )
        .setFooter({ text: 'Ai nhắn tin trong trap channel → Softban + Mute 24h khi rejoin' })]
    });
  }
};
