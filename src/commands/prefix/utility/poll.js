'use strict';
const { EmbedBuilder } = require('discord.js');

const numberEmojis = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟'];

module.exports = {
  name: 'poll',
  description: 'Tạo một cuộc bình chọn',
  category: 'Utility',
  async execute(message, args) {
    if (!args.length) {
      return message.reply('❌ Cú pháp: `!poll <Câu hỏi> | <Lựa chọn 1> | <Lựa chọn 2> | ...` (tối đa 10 lựa chọn)');
    }

    const input = args.join(' ').split('|').map(s => s.trim()).filter(s => s.length > 0);
    const question = input[0];
    const options = input.slice(1);

    if (options.length === 0) {
      return message.reply('❌ Bạn phải cung cấp ít nhất 1 lựa chọn! `!poll <Câu hỏi> | <Lựa chọn 1>`');
    }
    if (options.length > 10) {
      return message.reply('❌ Chỉ hỗ trợ tối đa 10 lựa chọn!');
    }

    let description = '';
    for (let i = 0; i < options.length; i++) {
      description += `${numberEmojis[i]} ${options[i]}\n`;
    }

    const embed = new EmbedBuilder()
      .setColor('#3498db')
      .setTitle('📊 ' + question)
      .setDescription(description)
      .setFooter({ text: `Người tạo: ${message.author.tag} • Bản quyền thuộc về Aqua Studio & Khánh Linh` })
      .setTimestamp();

    const pollMessage = await message.channel.send({ embeds: [embed] });

    for (let i = 0; i < options.length; i++) {
      await pollMessage.react(numberEmojis[i]);
    }

    if (message.deletable) {
      await message.delete().catch(() => {});
    }
  }
};
