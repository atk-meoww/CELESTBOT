const {
  EmbedBuilder,
  SlashCommandBuilder
} = require('discord.js');
const {
  isAdmin,
  loadConfig
} = require('../../../handlers/utils');
module.exports = {
  name: 'adminlist',
  enabled: true,
  description: 'adminlist.adminlist_15',
  category: 'Admin',
  prefixSupport: true,
  data: new SlashCommandBuilder().setName('adminlist').setDescription('Danh sách admin bot').setDMPermission(false),
  cooldown: 5,
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = !interactionOrMessage.content;
    const callerId = isSlash ? interactionOrMessage.user.id : interactionOrMessage.author.id;
    const cfg = loadConfig();
    if (!isAdmin(callerId)) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(cfg.colors?.error || 0xFF4757).setDescription(i18n.get(lang, "adminlist.adminlist_17")).setFooter({
          text: cfg.footer || i18n.get(lang, "adminlist.adminlist_18")
        })]
      });
    }
    const adminIDs = cfg.adminIDs || [];
    const adminMentions = adminIDs.length > 0 ? adminIDs.map(id => `<@${id}>`).join('\n') : i18n.get(lang, "adminlist.adminlist_19");
    const ownerId = process.env.OWNER_ID || cfg.ownerID;
    const ownerMention = ownerId ? `<@${ownerId}>` : i18n.get(lang, "adminlist.adminlist_20");
    const embed = new EmbedBuilder().setColor(cfg.colors?.primary || 0x7B2FBE).setTitle(i18n.get(lang, "adminlist.adminlist_21")).addFields({
      name: '👑 Owner',
      value: ownerMention,
      inline: false
    }, {
      name: `🛡️ Admins (${adminIDs.length})`,
      value: adminMentions,
      inline: false
    }).setFooter({
      text: cfg.footer || i18n.get(lang, "adminlist.adminlist_22")
    }).setTimestamp();
    interactionOrMessage.reply({
      embeds: [embed]
    });
  }
};