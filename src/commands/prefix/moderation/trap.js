'use strict';
const { EmbedBuilder, ChannelType, PermissionFlagsBits } = require('discord.js');

module.exports = {
  name: 'trap',
  aliases: ['trapch', 'trapchannel'],
  description: '!trap <create|set|remove|list|delete> — Quản lý kênh bẫy (Trap Channel)',
  category: 'Moderation',
  cooldown: 5,

  async execute(message, args, client) {

    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setColor('#FF4757')
          .setDescription('❌ Bạn cần quyền **Administrator** để dùng lệnh này!')
          .setFooter({ text: 'Khánh Linh Trap System' })]
      });
    }

    const sub = (args[0] || '').toLowerCase();

    if (!sub || sub === 'help') {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setColor('#FF6B35')
          .setTitle('🪤 Trap Channel — Hướng Dẫn')
          .setDescription('Hệ thống kênh bẫy tự động softban + mute khi rejoin.')
          .addFields(
            { name: '📌 Tạo kênh bẫy mới',    value: '`!trap create [tên-kênh]`',  inline: false },
            { name: '🔗 Đặt kênh có sẵn',       value: '`!trap set #kênh`',          inline: false },
            { name: '🗑️ Gỡ kênh khỏi hệ thống', value: '`!trap remove #kênh`',       inline: false },
            { name: '📋 Xem danh sách',          value: '`!trap list`',               inline: false },
            { name: '💥 Xóa hoàn toàn kênh',    value: '`!trap delete #kênh`',       inline: false }
          )
          .addFields({
            name: '⚡ Cơ chế hoạt động',
            value: '• Ai nhắn tin vào kênh bẫy → **Softban** (xóa tin nhắn 1 ngày)\n• Khi họ **rejoin** → Tự động **Mute 24 giờ**',
            inline: false
          })
          .setFooter({ text: 'Khánh Linh Trap System • !trap help' })]
      });
    }

    const TrapChannel = require('../../../models/TrapChannel');
    const GuildConfig = require('../../../models/GuildConfig');
    const { guild, author } = message;

    if (sub === 'create') {
      const name = args.slice(1).join('-') || '〢free-nitro';

      const loadMsg = await message.reply({
        embeds: [new EmbedBuilder()
          .setColor('#F59E0B')
          .setDescription('⏳ Đang tạo kênh bẫy...')
          .setFooter({ text: 'Khánh Linh Trap System' })]
      });

      let ch;
      try {
        ch = await guild.channels.create({
          name,
          type: ChannelType.GuildText,
          topic: '🎁 Kênh đặc biệt — Free Nitro tại đây!',
          permissionOverwrites: [

            {
              id: guild.roles.everyone.id,
              allow: ['ViewChannel', 'SendMessages', 'ReadMessageHistory']
            },

            {
              id: client.user.id,
              allow: ['ViewChannel', 'SendMessages', 'ManageMessages']
            }
          ]
        });
      } catch (err) {
        return loadMsg.edit({
          embeds: [new EmbedBuilder()
            .setColor('#FF4757')
            .setDescription(`❌ Không thể tạo kênh: \`${err.message}\``)
            .setFooter({ text: 'Khánh Linh Trap System' })]
        });
      }

      await ch.send({
        embeds: [new EmbedBuilder()
          .setColor('#5865F2')
          .setTitle('⚠️ CẢNH BÁO — KÊNH BẪY')
          .setDescription(
            'Đây là kênh bẫy Mr Beast, nhắn vào đây sẽ bị softban ngay lập tức do bot auto nên đừng thử'
          )
          .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })
          .setTimestamp()]
      }).catch(() => {});

      await TrapChannel.create({
        guildId:     guild.id,
        channelId:   ch.id,
        channelName: ch.name,
        createdBy:   author.id
      });

      const gc = await GuildConfig.findOne({ where: { guildId: guild.id } }).catch(() => null);
      if (gc?.logChannel) {
        const logCh = guild.channels.cache.get(gc.logChannel);
        logCh?.send({
          embeds: [new EmbedBuilder()
            .setColor('#FF6B35')
            .setTitle('🪤 Trap Channel Created')
            .addFields(
              { name: 'Kênh',    value: `<#${ch.id}> (\`${ch.name}\`)`, inline: true },
              { name: 'Tạo bởi', value: `<@${author.id}>`,              inline: true }
            )
            .setTimestamp()]
        }).catch(() => {});
      }

      return loadMsg.edit({
        embeds: [new EmbedBuilder()
          .setColor('#FF6B35')
          .setTitle('🪤 Đã Tạo Trap Channel!')
          .setDescription(
            `Kênh <#${ch.id}> đã sẵn sàng hoạt động.\n\n` +
            `**Cơ chế:**\n` +
            `• Ai nhắn tin → **Softban** (xóa tin nhắn 1 ngày)\n` +
            `• Khi rejoin → **Mute 24h** tự động`
          )
          .addFields(
            { name: '📌 Kênh', value: `<#${ch.id}>`, inline: true },
            { name: '🎭 Bait',  value: 'Cảnh báo kênh bẫy', inline: true }
          )
          .setFooter({ text: 'Khánh Linh Trap System' })
          .setTimestamp()]
      });
    }

    if (sub === 'set') {
      const ch = message.mentions.channels.first()
        || (args[1] ? guild.channels.cache.get(args[1]) : null);

      if (!ch) {
        return message.reply({
          embeds: [new EmbedBuilder()
            .setColor('#FF4757')
            .setDescription('❌ Cú pháp: `!trap set #kênh`')
            .setFooter({ text: 'Khánh Linh Trap System' })]
        });
      }

      const existing = await TrapChannel.findOne({ where: { channelId: ch.id } });
      if (existing) {
        return message.reply({
          embeds: [new EmbedBuilder()
            .setColor('#F59E0B')
            .setDescription(`⚠️ <#${ch.id}> đã là trap channel rồi!`)
            .setFooter({ text: 'Khánh Linh Trap System' })]
        });
      }

      await TrapChannel.create({
        guildId:     guild.id,
        channelId:   ch.id,
        channelName: ch.name,
        createdBy:   author.id
      });

      return message.reply({
        embeds: [new EmbedBuilder()
          .setColor('#FF6B35')
          .setTitle('🪤 Đã Đặt Trap Channel')
          .setDescription(`<#${ch.id}> hiện là kênh bẫy — ai nhắn tin sẽ bị softban & mute khi rejoin.`)
          .setFooter({ text: 'Khánh Linh Trap System' })]
      });
    }

    if (sub === 'remove') {
      const ch = message.mentions.channels.first()
        || (args[1] ? guild.channels.cache.get(args[1]) : null);

      if (!ch) {
        return message.reply({
          embeds: [new EmbedBuilder()
            .setColor('#FF4757')
            .setDescription('❌ Cú pháp: `!trap remove #kênh`')
            .setFooter({ text: 'Khánh Linh Trap System' })]
        });
      }

      const deleted = await TrapChannel.destroy({ where: { channelId: ch.id } });
      if (!deleted) {
        return message.reply({
          embeds: [new EmbedBuilder()
            .setColor('#FF4757')
            .setDescription(`❌ <#${ch.id}> không phải trap channel!`)
            .setFooter({ text: 'Khánh Linh Trap System' })]
        });
      }

      return message.reply({
        embeds: [new EmbedBuilder()
          .setColor('#22c55e')
          .setTitle('✅ Đã Gỡ Trap')
          .setDescription(`<#${ch.id}> đã được gỡ khỏi danh sách bẫy. Kênh vẫn còn tồn tại.`)
          .setFooter({ text: 'Khánh Linh Trap System' })]
      });
    }

    if (sub === 'list') {
      const traps = await TrapChannel.findAll({ where: { guildId: guild.id, active: true } });
      if (!traps.length) {
        return message.reply({
          embeds: [new EmbedBuilder()
            .setColor('#64748b')
            .setDescription('📭 Chưa có trap channel nào trong server này.')
            .setFooter({ text: 'Khánh Linh Trap System' })]
        });
      }

      const lines = traps.map((t, i) =>
        `${i + 1}. <#${t.channelId}> — \`${t.channelName}\` — **${t.triggerCount}** lần kích hoạt`
      ).join('\n');

      return message.reply({
        embeds: [new EmbedBuilder()
          .setColor('#FF6B35')
          .setTitle(`🪤 Trap Channels (${traps.length})`)
          .setDescription(lines)
          .setFooter({ text: 'Khánh Linh Trap System' })
          .setTimestamp()]
      });
    }

    if (sub === 'delete') {
      const ch = message.mentions.channels.first()
        || (args[1] ? guild.channels.cache.get(args[1]) : null);

      if (!ch) {
        return message.reply({
          embeds: [new EmbedBuilder()
            .setColor('#FF4757')
            .setDescription('❌ Cú pháp: `!trap delete #kênh`')
            .setFooter({ text: 'Khánh Linh Trap System' })]
        });
      }

      const loadMsg = await message.reply({
        embeds: [new EmbedBuilder()
          .setColor('#F59E0B')
          .setDescription('⏳ Đang xóa trap channel...')
          .setFooter({ text: 'Khánh Linh Trap System' })]
      });

      await TrapChannel.destroy({ where: { channelId: ch.id } });
      await ch.delete('Trap channel removed by admin').catch(() => {});

      return loadMsg.edit({
        embeds: [new EmbedBuilder()
          .setColor('#ef4444')
          .setTitle('🗑️ Đã Xóa Trap Channel')
          .setDescription('Kênh bẫy đã bị xóa hoàn toàn khỏi Discord.')
          .setFooter({ text: 'Khánh Linh Trap System' })
          .setTimestamp()]
      });
    }

    return message.reply({
      embeds: [new EmbedBuilder()
        .setColor('#FF4757')
        .setDescription(`❌ Subcommand không hợp lệ: \`${sub}\`\nDùng \`!trap help\` để xem hướng dẫn.`)
        .setFooter({ text: 'Khánh Linh Trap System' })]
    });
  }
};
