'use strict';
const { EmbedBuilder } = require('discord.js');
const { getMember } = require('../../../handlers/utils');

module.exports = {
  name: 'hug',
  aliases: ['om', 'cuddle'],
  description: '!hug <@user> — Ôm một người',
  category: 'Fun',
  cooldown: 5,

  async execute(message, args, client) {
    if (!args[0]) return message.reply('❌ Cú pháp: `!hug <@user|UID>`');
    const target = await getMember(message.guild, args[0]);
    if (!target) return message.reply('❌ Không tìm thấy user!');

    const GIFS = [
      'https://media.giphy.com/media/3M4NpbLCTxBqU/giphy.gif',
      'https://media.giphy.com/media/lrr9rHuoJOE0w/giphy.gif',
      'https://media.giphy.com/media/PHZ7v9tfQu0o0/giphy.gif',
      'https://media.giphy.com/media/od5H3PmEG5EVq/giphy.gif',
    ];
    const gif = GIFS[Math.floor(Math.random() * GIFS.length)];

    const embed = new EmbedBuilder()
      .setColor('#ff6b9d').setTitle('🤗 Ôm!')
      .setDescription(`${message.author} đã ôm ${target}! 💕`)
      .setImage(gif)
      .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' }).setTimestamp();
    await message.reply({ embeds: [embed] });
  }
};
