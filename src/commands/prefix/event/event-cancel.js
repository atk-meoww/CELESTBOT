const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  name: 'event-cancel',
  description: 'Thực thi lệnh event-cancel trong Event',
  category: 'Event',
  async run(client, message, args) {
    try {
      const embed = new EmbedBuilder()
        .setTitle('Lệnh event-cancel')
        .setDescription('Logic cho lệnh event-cancel bằng prefix đã được khởi tạo.')
        .setColor('Random')
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (error) {
      console.error(error);
      await message.reply({ content: 'Đã xảy ra lỗi khi thực thi lệnh này.' });
    }
  }
};
