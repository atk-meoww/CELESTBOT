const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  name: 'channelstats',
  description: 'Thực thi lệnh channelstats trong Stats',
  category: 'Stats',
  async run(client, message, args) {
    try {
      const embed = new EmbedBuilder()
        .setTitle('Lệnh channelstats')
        .setDescription('Logic cho lệnh channelstats bằng prefix đã được khởi tạo.')
        .setColor('Random')
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (error) {
      console.error(error);
      await message.reply({ content: 'Đã xảy ra lỗi khi thực thi lệnh này.' });
    }
  }
};
