const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  name: 'challenge-end',
  description: 'Thực thi lệnh challenge-end trong Challenge',
  category: 'Challenge',
  async run(client, message, args) {
    try {
      const embed = new EmbedBuilder()
        .setTitle('Lệnh challenge-end')
        .setDescription('Logic cho lệnh challenge-end bằng prefix đã được khởi tạo.')
        .setColor('Random')
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (error) {
      console.error(error);
      await message.reply({ content: 'Đã xảy ra lỗi khi thực thi lệnh này.' });
    }
  }
};
