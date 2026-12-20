'use strict';

const i18n = require('../../../utils/i18n');
const lang = 'vi';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} = require('discord.js');
const {
  createBackup,
  listBackups,
  getBackup,
  deleteBackup,
  pruneOldBackups
} = require('../../../utils/backupService');
const {
  sendLog
} = require('../../../handlers/utils');
const FOOTER = i18n.get(lang, "backup.backup_1309");
const typeLabel = t => ({
  manual: i18n.get(lang, "backup.backup_1310"),
  auto_raid: i18n.get(lang, "backup.backup_1311"),
  scheduled: i18n.get(lang, "backup.backup_1312")
})[t] || t;
module.exports = {
  name: 'backup',
  description: 'backup.backup_1313',
  category: 'Moderation',
  cooldown: 10,
  data: new SlashCommandBuilder().setName('backup').setDescription('Sao lưu & khôi phục cấu trúc server').addSubcommand(s => s.setName('create').setDescription('Tạo bản sao lưu mới ngay bây giờ').addStringOption(o => o.setName('label').setDescription('Tên gợi nhớ cho bản backup này'))).addSubcommand(s => s.setName('list').setDescription('Xem danh sách các bản backup gần đây')).addSubcommand(s => s.setName('restore').setDescription('Khôi phục role/kênh bị thiếu từ 1 bản backup').addIntegerOption(o => o.setName('id').setDescription('ID bản backup (xem qua /backup list)').setRequired(true))).addSubcommand(s => s.setName('delete').setDescription('Xóa 1 bản backup').addIntegerOption(o => o.setName('id').setDescription('ID bản backup cần xóa').setRequired(true))).setDefaultMemberPermissions(PermissionFlagsBits.Administrator).setDMPermission(false),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const actor = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    const guild = interactionOrMessage.guild;
    const sub = isSlash ? interactionOrMessage.options.getSubcommand() : (args[0] || '').toLowerCase();
    if (!guild) return;
    if (!isSlash && !interactionOrMessage.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return interactionOrMessage.reply(i18n.get(lang, "backup.backup_1322"));
    }
    const errEmbed = msg => new EmbedBuilder().setColor('#FF4757').setDescription(msg).setFooter({
      text: FOOTER
    });
    if (sub === 'create') {
      const label = (isSlash ? interactionOrMessage.options.getString('label') : args.slice(1).join(' ')) || i18n.get(lang, "backup.backup_1323");
      if (isSlash) await interactionOrMessage.deferReply();else await interactionOrMessage.reply(i18n.get(lang, "backup.backup_1324"));
      try {
        const backup = await createBackup(guild, {
          label,
          type: 'manual',
          createdBy: actor.id
        });
        await pruneOldBackups(guild.id, 10);
        const embed = new EmbedBuilder()
      .setColor('#F1C40F')
      .setDescription(`Đã backup ${target.user.username}\n\nNgười dùng: ${target}\nLý do: ${reason}\nBởi: ${actor}`);
        isSlash ? await interactionOrMessage.editReply({
          embeds: [embed]
        }) : await interactionOrMessage.channel.send({
          embeds: [embed]
        });
        await sendLog(client, embed);
      } catch (e) {
        const payload = {
          embeds: [errEmbed(i18n.get(lang, "backup.backup_1329", {
            param0: e.message
          }))]
        };
        isSlash ? await interactionOrMessage.editReply(payload) : await interactionOrMessage.channel.send(payload);
      }
      return;
    }
    if (sub === 'list') {
      const backups = await listBackups(guild.id, 10);
      if (!backups.length) {
        return interactionOrMessage.reply({
          embeds: [errEmbed(i18n.get(lang, "backup.backup_1330"))]
        });
      }
      const embed = new EmbedBuilder()
      .setColor('#F1C40F')
      .setDescription(`Đã backup ${target.user.username}\n\nNgười dùng: ${target}\nLý do: ${reason}\nBởi: ${actor}`);
      return interactionOrMessage.reply({
        embeds: [embed]
      });
    }
    if (sub === 'restore') {
      const id = isSlash ? interactionOrMessage.options.getInteger('id') : parseInt(args[1], 10);
      if (!id) return interactionOrMessage.reply({
        embeds: [errEmbed(i18n.get(lang, "backup.backup_1334"))]
      });
      const backup = await getBackup(guild.id, id);
      if (!backup) return interactionOrMessage.reply({
        embeds: [errEmbed(i18n.get(lang, "backup.backup_1335"))]
      });
      const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId(`backup_restore_confirm_${backup.id}_${actor.id}`).setLabel(i18n.get(lang, "backup.backup_1336")).setStyle(ButtonStyle.Success), new ButtonBuilder().setCustomId('backup_restore_cancel').setLabel(i18n.get(lang, "backup.backup_1337")).setStyle(ButtonStyle.Secondary));
      const confirmEmbed = new EmbedBuilder().setColor('#F59E0B').setTitle(i18n.get(lang, "backup.backup_1338")).setDescription(i18n.get(lang, "backup.backup_1339", {
        param0: backup.id,
        param1: backup.label
      }) + i18n.get(lang, "backup.backup_1340", {
        param0: backup.roleCount,
        param1: backup.channelCount,
        param2: Math.floor(new Date(backup.createdAt).getTime() / 1000)
      }) + i18n.get(lang, "backup.backup_1341") + i18n.get(lang, "backup.backup_1342")).setFooter({
        text: FOOTER
      });
      const reply = isSlash ? await interactionOrMessage.reply({
        embeds: [confirmEmbed],
        components: [row],
        fetchReply: true
      }) : await interactionOrMessage.reply({
        embeds: [confirmEmbed],
        components: [row]
      });
      const collector = interactionOrMessage.channel.createMessageComponentCollector({
        filter: i => i.customId === 'backup_restore_cancel' && i.user.id === actor.id,
        time: 30000,
        max: 1
      });
      collector.on('collect', async i => {
        await i.update({
          embeds: [new EmbedBuilder().setColor('#00D26A').setDescription(i18n.get(lang, "backup.backup_1343")).setFooter({
            text: FOOTER
          })],
          components: []
        });
      });
      collector.on('end', collected => {
        if (!collected.size && reply?.editable) reply.edit({
          components: []
        }).catch(() => {});
      });
      return;
    }
    if (sub === 'delete') {
      const id = isSlash ? interactionOrMessage.options.getInteger('id') : parseInt(args[1], 10);
      if (!id) return interactionOrMessage.reply({
        embeds: [errEmbed(i18n.get(lang, "backup.backup_1344"))]
      });
      const deleted = await deleteBackup(guild.id, id);
      const embed = deleted ? new EmbedBuilder().setColor('#00D26A').setDescription(i18n.get(lang, "backup.backup_1345", {
        param0: id
      })).setFooter({
        text: FOOTER
      }) : errEmbed(i18n.get(lang, "backup.backup_1346"));
      return interactionOrMessage.reply({
        embeds: [embed]
      });
    }
    return interactionOrMessage.reply({
      embeds: [errEmbed(i18n.get(lang, "backup.backup_1347"))]
    });
  }
};