const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  name: 'challenge-join',
  description: 'Thực thi lệnh challenge-join trong Challenge',
  category: 'Challenge',
  async run(client, message, args) {
    try {
      const embed = new EmbedBuilder()
        .setTitle('Lệnh challenge-join')
        .setDescription('Logic cho lệnh challenge-join bằng prefix đã được khởi tạo.')
        .setColor('Random')
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (error) {
      console.error(error);
      await message.reply({ content: 'Đã xảy ra lỗi khi thực thi lệnh này.' });
    }
  }
};
