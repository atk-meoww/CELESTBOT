const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  name: 'order-history',
  description: 'Thực thi lệnh order-history trong Shop',
  category: 'Shop',
  async run(client, message, args) {
    try {
      const embed = new EmbedBuilder()
        .setTitle('Lệnh order-history')
        .setDescription('Logic cho lệnh order-history bằng prefix đã được khởi tạo.')
        .setColor('Random')
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (error) {
      console.error(error);
      await message.reply({ content: 'Đã xảy ra lỗi khi thực thi lệnh này.' });
    }
  }
};
