const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  name: 'challenge-submit',
  description: 'Thực thi lệnh challenge-submit trong Challenge',
  category: 'Challenge',
  async run(client, message, args) {
    try {
      const embed = new EmbedBuilder()
        .setTitle('Lệnh challenge-submit')
        .setDescription('Logic cho lệnh challenge-submit bằng prefix đã được khởi tạo.')
        .setColor('Random')
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (error) {
      console.error(error);
      await message.reply({ content: 'Đã xảy ra lỗi khi thực thi lệnh này.' });
    }
  }
};
