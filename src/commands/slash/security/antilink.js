'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits,
} = require('discord.js');
const AutomodConfig = require('../../../models/AutomodConfig');

module.exports = {
  category: 'Security',
  data: new SlashCommandBuilder()
    .setName('antilink')
    .setDescription('Chống spam link — chỉ cho phép Spotify 🎵 & YouTube 🎬')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)

    .addSubcommand(sub =>
      sub
        .setName('on')
        .setDescription('Bật chế độ chống link')
    )
    .addSubcommand(sub =>
      sub
        .setName('off')
        .setDescription('Tắt chế độ chống link')
    )
    .addSubcommand(sub =>
      sub
        .setName('status')
        .setDescription('Xem trạng thái hiện tại của Anti-Link')
    )
    .addSubcommand(sub =>
      sub
        .setName('exempt-channel')
        .setDescription('Thêm / xóa kênh được miễn kiểm tra link')
        .addChannelOption(opt =>
          opt
            .setName('channel')
            .setDescription('Kênh muốn thêm / xóa khỏi danh sách miễn')
            .setRequired(true)
        )
    )
    .addSubcommand(sub =>
      sub
        .setName('exempt-role')
        .setDescription('Thêm / xóa role được miễn kiểm tra link')
        .addRoleOption(opt =>
          opt
            .setName('role')
            .setDescription('Role muốn thêm / xóa khỏi danh sách miễn')
            .setRequired(true)
        )
    ),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    const guildId = interaction.guildId;
    const sub     = interaction.options.getSubcommand();

    let [amod] = await AutomodConfig.findOrCreate({
      where:    { guildId },
      defaults: { guildId },
    });

    let cfg = amod.antiLink || { enabled: false, exemptRoles: [], exemptChannels: [] };

    const ok = (desc) =>
      new EmbedBuilder()
        .setColor('#2ECC71')
        .setTitle('🔗 Anti-Link')
        .setDescription(desc)
        .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })
        .setTimestamp();

    const info = (desc) =>
      new EmbedBuilder()
        .setColor('#3498DB')
        .setTitle('🔗 Anti-Link — Trạng thái')
        .setDescription(desc)
        .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })
        .setTimestamp();

    if (sub === 'on') {
      cfg.enabled = true;
      amod.antiLink = cfg;
      await amod.save();
      return interaction.editReply({
        embeds: [ok('✅ Đã **BẬT** chế độ Anti-Link.\nChỉ link **Spotify** 🎵 & **YouTube** 🎬 mới được phép gửi.')],
      });
    }

    if (sub === 'off') {
      cfg.enabled = false;
      amod.antiLink = cfg;
      await amod.save();
      return interaction.editReply({
        embeds: [ok('❌ Đã **TẮT** chế độ Anti-Link.')],
      });
    }

    if (sub === 'status') {
      const exRoles    = (cfg.exemptRoles    || []).map(r => `<@&${r}>`).join(', ')    || '*(không có)*';
      const exChannels = (cfg.exemptChannels || []).map(c => `<#${c}>`).join(', ')     || '*(không có)*';

      const statusEmbed = info(
        `**Trạng thái:** ${cfg.enabled ? '🟢 Bật' : '🔴 Tắt'}\n\n` +
        `**Link được phép:**\n> 🎵 Spotify — \`open.spotify.com\`\n> 🎬 YouTube — \`youtube.com\` / \`youtu.be\`\n\n` +
        `**Kênh được miễn:** ${exChannels}\n` +
        `**Role được miễn:** ${exRoles}`
      );
      return interaction.editReply({ embeds: [statusEmbed] });
    }

    if (sub === 'exempt-channel') {
      const ch = interaction.options.getChannel('channel');
      const channels = cfg.exemptChannels || [];
      const idx = channels.indexOf(ch.id);

      if (idx === -1) {
        channels.push(ch.id);
        cfg.exemptChannels = channels;
        amod.antiLink = cfg;
        await amod.save();
        return interaction.editReply({
          embeds: [ok(`➕ Đã thêm ${ch} vào danh sách **kênh miễn** Anti-Link.`)],
        });
      } else {
        channels.splice(idx, 1);
        cfg.exemptChannels = channels;
        amod.antiLink = cfg;
        await amod.save();
        return interaction.editReply({
          embeds: [ok(`➖ Đã xóa ${ch} khỏi danh sách **kênh miễn** Anti-Link.`)],
        });
      }
    }

    if (sub === 'exempt-role') {
      const role = interaction.options.getRole('role');
      const roles = cfg.exemptRoles || [];
      const idx = roles.indexOf(role.id);

      if (idx === -1) {
        roles.push(role.id);
        cfg.exemptRoles = roles;
        amod.antiLink = cfg;
        await amod.save();
        return interaction.editReply({
          embeds: [ok(`➕ Đã thêm ${role} vào danh sách **role miễn** Anti-Link.`)],
        });
      } else {
        roles.splice(idx, 1);
        cfg.exemptRoles = roles;
        amod.antiLink = cfg;
        await amod.save();
        return interaction.editReply({
          embeds: [ok(`➖ Đã xóa ${role} khỏi danh sách **role miễn** Anti-Link.`)],
        });
      }
    }
  },
};
