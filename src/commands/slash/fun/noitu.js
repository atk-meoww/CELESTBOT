'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits
} = require('discord.js');
const WordChain = require('../../../models/WordChain');
module.exports = {
  name: 'noitu',
  description: 'noitu.noitu_1105',
  category: 'Fun',
  aliases: ['wordchain'],
  cooldown: 5,
  data: new SlashCommandBuilder().setName('noitu').setDescription('Bắt đầu hoặc kết thúc trò chơi Nối Từ').addStringOption(o => o.setName('action').setDescription('Bắt đầu / Kết thúc').setRequired(true).addChoices({
    name: 'noitu.noitu_1108',
    value: 'start'
  }, {
    name: 'noitu.noitu_1109',
    value: 'stop'
  })),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const channelId = isSlash ? interactionOrMessage.channelId : interactionOrMessage.channel.id;
    const guildId = isSlash ? interactionOrMessage.guildId : interactionOrMessage.guild.id;
    let action = 'start';
    if (isSlash) {
      action = interactionOrMessage.options.getString('action');
    } else {
      if (args[0] && args[0].toLowerCase() === 'stop') action = 'stop';
    }
    if (action === 'stop') {
      if (!interactionOrMessage.member.permissions.has(PermissionFlagsBits.ManageChannels)) {
        return interactionOrMessage.reply(i18n.get(lang, "noitu.noitu_1110"));
      }
      const deleted = await WordChain.destroy({
        where: {
          channelId
        }
      });
      if (deleted) return interactionOrMessage.reply(i18n.get(lang, "noitu.noitu_1111"));
      return interactionOrMessage.reply(i18n.get(lang, "noitu.noitu_1112"));
    }
    const fs = require('fs');
    const path = require('path');
    let startingWord = i18n.get(lang, "noitu.noitu_1113");
    try {
      const dictPath = path.join(__dirname, '..', '..', '..', '..', 'config', 'vn_dictionary.json');
      const dict = JSON.parse(fs.readFileSync(dictPath, 'utf-8'));
      if (dict && dict.length > 0) {
        startingWord = dict[Math.floor(Math.random() * dict.length)];
      }
    } catch {}
    const [game, created] = await WordChain.findOrCreate({
      where: {
        channelId
      },
      defaults: {
        guildId,
        lastWord: startingWord,
        lastPlayer: client.user.id,
        usedWords: [startingWord]
      }
    });
    if (!created) {
      return interactionOrMessage.reply(i18n.get(lang, "noitu.noitu_1114"));
    }
    const nextWord = startingWord.split(' ')[1];
    const lastSyllable = startingWord.split(' ').pop();
    const embed = new EmbedBuilder().setColor('#FF9F43').setTitle(i18n.get(lang, "noitu.noitu_1115")).setDescription(i18n.get(lang, "noitu.noitu_1116", {
      param0: startingWord,
      param1: lastSyllable
    })).setFooter({
      text: i18n.get(lang, "noitu.noitu_1117")
    });
    await interactionOrMessage.reply({
      embeds: [embed]
    });
  }
};