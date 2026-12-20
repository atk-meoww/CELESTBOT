'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits,
  ChannelType
} = require('discord.js');
module.exports = {
  name: 'trap',
  description: 'trap.trap_2086',
  category: 'Admin',
  data: new SlashCommandBuilder().setName('trap').setDescription('Quản lý hệ thống kênh bẫy (Trap Channel)').setDefaultMemberPermissions(PermissionFlagsBits.Administrator).addSubcommand(sub => sub.setName('create').setDescription('Tạo kênh bẫy mới — ai nhắn tin sẽ bị softban + mute khi rejoin').addStringOption(opt => opt.setName('name').setDescription('Tên kênh bẫy (mặc định: 〢free-nitro)').setRequired(false)).addChannelOption(opt => opt.setName('category').setDescription('Đặt vào danh mục (category) nào').addChannelTypes(ChannelType.GuildCategory).setRequired(false))).addSubcommand(sub => sub.setName('set').setDescription('Đặt kênh có sẵn làm kênh bẫy').addChannelOption(opt => opt.setName('channel').setDescription('Kênh cần đặt làm bẫy').setRequired(true))).addSubcommand(sub => sub.setName('remove').setDescription('Gỡ kênh bẫy (không xóa kênh)').addChannelOption(opt => opt.setName('channel').setDescription('Kênh bẫy cần gỡ').setRequired(true))).addSubcommand(sub => sub.setName('list').setDescription('Xem danh sách kênh bẫy đang hoạt động')).addSubcommand(sub => sub.setName('delete').setDescription('Xóa kênh bẫy và channel Discord khỏi server').addChannelOption(opt => opt.setName('channel').setDescription('Kênh bẫy cần xóa hoàn toàn').setRequired(true))),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    const {
      guild,
      member
    } = interaction;
    if (!member.permissions.has(PermissionFlagsBits.Administrator)) {
      return interaction.reply({
        content: i18n.get(lang, "trap.trap_2098"),
        flags: 64
      });
    }
    const sub = interaction.options.getSubcommand();
    const TrapChannel = require('../../models/TrapChannel');
    const GuildConfig = require('../../models/GuildConfig');
    const gc = await GuildConfig.findOne({
      where: {
        guildId: guild.id
      }
    });
    const logChId = gc?.logChannel;
    if (sub === 'create') {
      await interaction.deferReply({
        flags: 64
      });
      const name = interaction.options.getString('name') || '〢free-nitro';
      const category = interaction.options.getChannel('category');
      const ch = await guild.channels.create({
        name,
        type: ChannelType.GuildText,
        parent: category?.id || null,
        topic: i18n.get(lang, "trap.trap_2099"),
        permissionOverwrites: [{
          id: guild.roles.everyone.id,
          allow: ['ViewChannel', 'SendMessages', 'ReadMessageHistory']
        }, {
          id: interaction.client.user.id,
          allow: ['ViewChannel', 'SendMessages', 'ManageMessages']
        }]
      });
      await ch.send({
        embeds: [new EmbedBuilder().setColor('#5865F2').setTitle(i18n.get(lang, "trap.trap_2100")).setDescription(i18n.get(lang, "trap.trap_2101")).setImage('https://i.imgur.com/wSTFkRM.png').setFooter({
          text: i18n.get(lang, "trap.trap_2102")
        }).setTimestamp()]
      }).catch(() => {});
      await TrapChannel.create({
        guildId: guild.id,
        channelId: ch.id,
        channelName: ch.name,
        createdBy: member.user.id
      });
      if (logChId) {
        const logCh = guild.channels.cache.get(logChId);
        logCh?.send({
          embeds: [new EmbedBuilder().setColor('#FF6B35').setTitle('🪤 Trap Channel Created').addFields({
            name: i18n.get(lang, "trap.trap_2103"),
            value: `<#${ch.id}> (\`${ch.name}\`)`,
            inline: true
          }, {
            name: i18n.get(lang, "trap.trap_2104"),
            value: `<@${member.user.id}>`,
            inline: true
          }).setTimestamp()]
        }).catch(() => {});
      }
      return interaction.editReply({
        embeds: [new EmbedBuilder().setColor('#FF6B35').setTitle(i18n.get(lang, "trap.trap_2105")).setDescription(i18n.get(lang, "trap.trap_2106")).addFields({
          name: i18n.get(lang, "trap.trap_2107"),
          value: `<#${ch.id}>`,
          inline: true
        }, {
          name: '🎭 Bait',
          value: 'Free Nitro embed',
          inline: true
        }).setFooter({
          text: i18n.get(lang, "trap.trap_2108")
        }).setTimestamp()]
      });
    }
    if (sub === 'set') {
      const ch = interaction.options.getChannel('channel');
      const existing = await TrapChannel.findOne({
        where: {
          channelId: ch.id
        }
      });
      if (existing) {
        return interaction.reply({
          content: i18n.get(lang, "trap.trap_2109", {
            param0: ch.id
          }),
          flags: 64
        });
      }
      await TrapChannel.create({
        guildId: guild.id,
        channelId: ch.id,
        channelName: ch.name,
        createdBy: member.user.id
      });
      return interaction.reply({
        embeds: [new EmbedBuilder().setColor('#FF6B35').setTitle(i18n.get(lang, "trap.trap_2110")).setDescription(i18n.get(lang, "trap.trap_2111", {
          param0: ch.id
        }))],
        flags: 64
      });
    }
    if (sub === 'remove') {
      const ch = interaction.options.getChannel('channel');
      const deleted = await TrapChannel.destroy({
        where: {
          channelId: ch.id
        }
      });
      if (!deleted) return interaction.reply({
        content: i18n.get(lang, "trap.trap_2112", {
          param0: ch.id
        }),
        flags: 64
      });
      return interaction.reply({
        embeds: [new EmbedBuilder().setColor('#22c55e').setTitle(i18n.get(lang, "trap.trap_2113")).setDescription(i18n.get(lang, "trap.trap_2114", {
          param0: ch.id
        }))],
        flags: 64
      });
    }
    if (sub === 'list') {
      const traps = await TrapChannel.findAll({
        where: {
          guildId: guild.id,
          active: true
        }
      });
      if (!traps.length) {
        return interaction.reply({
          content: i18n.get(lang, "trap.trap_2115"),
          flags: 64
        });
      }
      const lines = traps.map((t, i) => i18n.get(lang, "trap.trap_2116", {
        param0: i + 1,
        param1: t.channelId,
        param2: t.channelName,
        param3: t.triggerCount
      })).join('\n');
      return interaction.reply({
        embeds: [new EmbedBuilder().setColor('#FF6B35').setTitle(`🪤 Trap Channels (${traps.length})`).setDescription(lines)],
        flags: 64
      });
    }
    if (sub === 'delete') {
      await interaction.deferReply({
        flags: 64
      });
      const ch = interaction.options.getChannel('channel');
      await TrapChannel.destroy({
        where: {
          channelId: ch.id
        }
      });
      await ch.delete('Trap channel removed by admin').catch(() => {});
      return interaction.editReply({
        embeds: [new EmbedBuilder().setColor('#ef4444').setTitle(i18n.get(lang, "trap.trap_2117")).setDescription(i18n.get(lang, "trap.trap_2118"))]
      });
    }
  }
};