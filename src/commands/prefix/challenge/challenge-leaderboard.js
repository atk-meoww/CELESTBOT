const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  name: 'challenge-leaderboard',
  description: 'Thực thi lệnh challenge-leaderboard trong Challenge',
  category: 'Challenge',
  async run(client, message, args) {
    try {
      const embed = new EmbedBuilder()
        .setTitle('Lệnh challenge-leaderboard')
        .setDescription('Logic cho lệnh challenge-leaderboard bằng prefix đã được khởi tạo.')
        .setColor('Random')
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (error) {
      console.error(error);
      await message.reply({ content: 'Đã xảy ra lỗi khi thực thi lệnh này.' });
    }
  }
};
