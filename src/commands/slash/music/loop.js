'use strict';

const {
  SlashCommandBuilder
} = require('discord.js');
module.exports = {
  name: 'loop',
  description: 'loop.loop_1669',
  category: 'Music',
  data: new SlashCommandBuilder().setName('loop').setDescription('Lặp lại nhạc').addStringOption(opt => opt.setName('mode').setDescription('Chọn chế độ lặp').setRequired(true).addChoices({
    name: 'loop.loop_1672',
    value: '0'
  }, {
    name: 'loop.loop_1673',
    value: '1'
  }, {
    name: 'loop.loop_1674',
    value: '2'
  })),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const member = isSlash ? interactionOrMessage.member : interactionOrMessage.member;
    const voiceChannel = member?.voice?.channel;
    if (!voiceChannel) {
      return isSlash ? interactionOrMessage.reply({
        content: i18n.get(lang, "loop.loop_1675"),
        flags: 64
      }) : interactionOrMessage.reply(i18n.get(lang, "loop.loop_1676"));
    }
    const player = client.distube || client.musicPlayer;
    if (!player) return;
    const queue = player.getQueue(voiceChannel);
    if (!queue) {
      return isSlash ? interactionOrMessage.reply({
        content: i18n.get(lang, "loop.loop_1677"),
        flags: 64
      }) : interactionOrMessage.reply(i18n.get(lang, "loop.loop_1678"));
    }
    let modeValue = 0;
    if (isSlash) {
      modeValue = parseInt(interactionOrMessage.options.getString('mode'));
    } else {
      const modeStr = args[0]?.toLowerCase();
      if (['1', 'song', i18n.get(lang, "loop.loop_1679"), 'bai'].includes(modeStr)) {
        modeValue = 1;
      } else if (['2', 'queue', 'list', i18n.get(lang, "loop.loop_1680")].includes(modeStr)) {
        modeValue = 2;
      } else if (['0', 'off', i18n.get(lang, "loop.loop_1681"), 'tat'].includes(modeStr)) {
        modeValue = 0;
      } else {
        modeValue = queue.repeatMode === 0 ? 1 : queue.repeatMode === 1 ? 2 : 0;
      }
    }
    const mode = player.setRepeatMode(voiceChannel, modeValue);
    const modeStr = mode === 0 ? i18n.get(lang, "loop.loop_1682") : mode === 1 ? i18n.get(lang, "loop.loop_1683") : i18n.get(lang, "loop.loop_1684");
    const replyMsg = i18n.get(lang, "loop.loop_1685", {
      param0: modeStr
    });
    if (isSlash) {
      await interactionOrMessage.reply(replyMsg);
    } else {
      await interactionOrMessage.reply(replyMsg);
    }
  }
};