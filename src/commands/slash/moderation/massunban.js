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
  fetchAllBans,
  findRecentBans
} = require('../../../utils/moderationActions');
const FOOTER = i18n.get(lang, "massunban.massunban_1432");
module.exports = {
  name: 'massunban',
  description: 'massunban.massunban_1433',
  category: 'Moderation',
  cooldown: 30,
  data: new SlashCommandBuilder().setName('massunban').setDescription('Gỡ ban hàng loạt').addSubcommand(s => s.setName('all').setDescription('Gỡ ban TOÀN BỘ user đang bị ban trong server').addStringOption(o => o.setName('reason').setDescription('Lý do gỡ ban'))).addSubcommand(s => s.setName('recent').setDescription('Gỡ ban những user bị ban trong X phút gần đây (vd: dọn sau raid)').addIntegerOption(o => o.setName('minutes').setDescription('Số phút gần đây').setRequired(true)).addStringOption(o => o.setName('reason').setDescription('Lý do gỡ ban'))).setDefaultMemberPermissions(PermissionFlagsBits.BanMembers).setDMPermission(false),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const actor = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    const guild = interactionOrMessage.guild;
    const sub = isSlash ? interactionOrMessage.options.getSubcommand() : (args[0] || '').toLowerCase();
    if (!guild) return;
    if (!isSlash && !interactionOrMessage.member.permissions.has(PermissionFlagsBits.BanMembers)) {
      return interactionOrMessage.reply(i18n.get(lang, "massunban.massunban_1440"));
    }
    const errEmbed = msg => new EmbedBuilder().setColor('#FF4757').setDescription(msg).setFooter({
      text: FOOTER
    });
    if (sub !== 'all' && sub !== 'recent') {
      return interactionOrMessage.reply({
        embeds: [errEmbed(i18n.get(lang, "massunban.massunban_1441"))]
      });
    }
    let reason, minutes;
    if (sub === 'all') {
      reason = (isSlash ? interactionOrMessage.options.getString('reason') : args.slice(1).join(' ')) || 'Mass unban';
    } else {
      minutes = isSlash ? interactionOrMessage.options.getInteger('minutes') : parseInt(args[1], 10);
      reason = (isSlash ? interactionOrMessage.options.getString('reason') : args.slice(2).join(' ')) || i18n.get(lang, "massunban.massunban_1442", {
        param0: minutes
      });
      if (!minutes || minutes <= 0) {
        return interactionOrMessage.reply({
          embeds: [errEmbed(i18n.get(lang, "massunban.massunban_1443"))]
        });
      }
    }
    if (isSlash) await interactionOrMessage.deferReply();else await interactionOrMessage.reply(sub === 'all' ? i18n.get(lang, "massunban.massunban_1444") : i18n.get(lang, "massunban.massunban_1445"));
    const bans = sub === 'all' ? await fetchAllBans(guild) : await findRecentBans(guild, minutes);
    if (!bans.length) {
      const embed = new EmbedBuilder()
      .setColor('#F1C40F')
      .setDescription(`Đã massunban ${target.user.username}\n\nNgười dùng: ${target}\nLý do: ${reason}\nBởi: ${actor}`);
      const payload = {
        embeds: [embed]
      };
      return isSlash ? interactionOrMessage.editReply(payload) : interactionOrMessage.channel.send(payload);
    }
    client._pendingMassUnban = client._pendingMassUnban || new Map();
    client._pendingMassUnban.set(actor.id, {
      guildId: guild.id,
      bans,
      reason
    });
    setTimeout(() => {
      const p = client._pendingMassUnban.get(actor.id);
      if (p && p.bans === bans) client._pendingMassUnban.delete(actor.id);
    }, 60_000);
    const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId(`massunban_confirm_${actor.id}`).setLabel(i18n.get(lang, "massunban.massunban_1448", {
      param0: bans.length
    })).setStyle(ButtonStyle.Danger), new ButtonBuilder().setCustomId('massunban_cancel').setLabel(i18n.get(lang, "massunban.massunban_1449")).setStyle(ButtonStyle.Secondary));
    const preview = bans.slice(0, 15).map(b => b.user.tag).join(', ') + (bans.length > 15 ? i18n.get(lang, "massunban.massunban_1450", {
      param0: bans.length - 15
    }) : '');
    const confirmEmbed = new EmbedBuilder().setColor('#F59E0B').setTitle(i18n.get(lang, "massunban.massunban_1451")).setDescription((sub === 'all' ? i18n.get(lang, "massunban.massunban_1452", {
      param0: bans.length
    }) : i18n.get(lang, "massunban.massunban_1453", {
      param0: bans.length,
      param1: minutes
    })) + i18n.get(lang, "massunban.massunban_1454", {
      param0: reason,
      param1: preview
    })).setFooter({
      text: i18n.get(lang, "massunban.massunban_1455", {
        param0: FOOTER
      })
    });
    const payload = {
      embeds: [confirmEmbed],
      components: [row]
    };
    isSlash ? await interactionOrMessage.editReply(payload) : await interactionOrMessage.channel.send(payload);
  }
};