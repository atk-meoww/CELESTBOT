'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
const {
  isAdmin
} = require('../../../handlers/utils');
module.exports = {
  name: 'muteping',
  aliases: ['muteping', 'antiping'],
  description: 'muteping.muteping_143',
  category: 'Admin',
  data: new SlashCommandBuilder().setName('muteping').setDescription('Bật/tắt chế độ cấm ping cá nhân (Ai ping bạn sẽ bị Mute 5p)'),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const actor = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    if (!isAdmin(actor.id)) {
      const msg = i18n.get(lang, "muteping.muteping_145");
      if (isSlash) {
        return interactionOrMessage.reply({
          content: msg,
          flags: 64
        });
      } else {
        const replyMsg = await interactionOrMessage.reply(msg).catch(() => null);
        if (replyMsg) setTimeout(() => replyMsg.delete().catch(() => {}), 5000);
        return;
      }
    }
    if (!client.antiPingAdmins) {
      client.antiPingAdmins = new Set();
    }
    let isEnabled = false;
    if (client.antiPingAdmins.has(actor.id)) {
      client.antiPingAdmins.delete(actor.id);
    } else {
      client.antiPingAdmins.add(actor.id);
      isEnabled = true;
    }
    const embed = new EmbedBuilder().setColor(isEnabled ? '#2FF200' : '#FF4757').setTitle(i18n.get(lang, "muteping.muteping_146")).setDescription(i18n.get(lang, "muteping.muteping_147", {
      param0: actor,
      param1: isEnabled ? 'BẬT' : 'TẮT',
      param2: isEnabled ? '⚠️ **Cảnh báo:** Từ giờ trở đi, bất cứ ai (không phải Admin) ping bạn sẽ tự động bị hệ thống khóa mõm (Mute) 5 phút và xóa tin nhắn!' : 'Mọi người hiện có thể ping bạn bình thường.'
    })).setTimestamp().setFooter({
      text: i18n.get(lang, "muteping.muteping_148"),
      iconURL: client.user.displayAvatarURL()
    });
    if (isSlash) {
      await interactionOrMessage.reply({
        embeds: [embed],
        flags: 64
      });
    } else {
      await interactionOrMessage.reply({
        embeds: [embed]
      });
    }
  }
};