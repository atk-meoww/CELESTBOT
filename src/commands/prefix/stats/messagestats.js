const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  name: 'messagestats',
  description: 'Thực thi lệnh messagestats trong Stats',
  category: 'Stats',
  async run(client, message, args) {
    try {
      const embed = new EmbedBuilder()
        .setTitle('Lệnh messagestats')
        .setDescription('Logic cho lệnh messagestats bằng prefix đã được khởi tạo.')
        .setColor('Random')
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (error) {
      console.error(error);
      await message.reply({ content: 'Đã xảy ra lỗi khi thực thi lệnh này.' });
    }
  }
};
