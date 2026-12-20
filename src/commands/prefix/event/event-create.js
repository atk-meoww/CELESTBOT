const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  name: 'event-create',
  description: 'Thực thi lệnh event-create trong Event',
  category: 'Event',
  async run(client, message, args) {
    try {
      const embed = new EmbedBuilder()
        .setTitle('Lệnh event-create')
        .setDescription('Logic cho lệnh event-create bằng prefix đã được khởi tạo.')
        .setColor('Random')
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (error) {
      console.error(error);
      await message.reply({ content: 'Đã xảy ra lỗi khi thực thi lệnh này.' });
    }
  }
};
