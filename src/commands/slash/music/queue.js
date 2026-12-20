'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
module.exports = {
  name: 'queue',
  description: 'queue.queue_1739',
  category: 'Music',
  data: new SlashCommandBuilder().setName('queue').setDescription('Xem danh sách các bài hát trong hàng đợi'),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const player = client.distube || client.musicPlayer;
    if (!player) {
      return isSlash ? interactionOrMessage.reply({
        content: i18n.get(lang, "queue.queue_1741"),
        flags: 64
      }) : interactionOrMessage.reply(i18n.get(lang, "queue.queue_1742"));
    }
    const queue = player.getQueue(interactionOrMessage.guild);
    if (!queue || !queue.songs.length) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor('#FF4757').setDescription(i18n.get(lang, "queue.queue_1743")).setFooter({
          text: i18n.get(lang, "queue.queue_1744")
        })]
      });
    }
    const q = queue.songs.map((song, i) => `${i === 0 ? i18n.get(lang, "queue.queue_1745") : `${i}.`} ${song.name} - \`${song.formattedDuration}\``).slice(0, 10).join('\n');
    interactionOrMessage.reply({
      embeds: [new EmbedBuilder().setColor('#00D26A').setTitle(i18n.get(lang, "queue.queue_1746")).setDescription(`${q}\n${queue.songs.length > 10 ? i18n.get(lang, "queue.queue_1747", {
        param0: queue.songs.length - 10
      }) : ''}`).setFooter({
        text: i18n.get(lang, "queue.queue_1748")
      })]
    });
  }
};