const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  name: 'voicestats',
  description: 'Thực thi lệnh voicestats trong Stats',
  category: 'Stats',
  async run(client, message, args) {
    try {
      const embed = new EmbedBuilder()
        .setTitle('Lệnh voicestats')
        .setDescription('Logic cho lệnh voicestats bằng prefix đã được khởi tạo.')
        .setColor('Random')
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (error) {
      console.error(error);
      await message.reply({ content: 'Đã xảy ra lỗi khi thực thi lệnh này.' });
    }
  }
};
