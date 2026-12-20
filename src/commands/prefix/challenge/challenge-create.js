const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  name: 'challenge-create',
  description: 'Thực thi lệnh challenge-create trong Challenge',
  category: 'Challenge',
  async run(client, message, args) {
    try {
      const embed = new EmbedBuilder()
        .setTitle('Lệnh challenge-create')
        .setDescription('Logic cho lệnh challenge-create bằng prefix đã được khởi tạo.')
        .setColor('Random')
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (error) {
      console.error(error);
      await message.reply({ content: 'Đã xảy ra lỗi khi thực thi lệnh này.' });
    }
  }
};
