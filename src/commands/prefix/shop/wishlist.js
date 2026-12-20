const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  name: 'wishlist',
  description: 'Thực thi lệnh wishlist trong Shop',
  category: 'Shop',
  async run(client, message, args) {
    try {
      const embed = new EmbedBuilder()
        .setTitle('Lệnh wishlist')
        .setDescription('Logic cho lệnh wishlist bằng prefix đã được khởi tạo.')
        .setColor('Random')
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (error) {
      console.error(error);
      await message.reply({ content: 'Đã xảy ra lỗi khi thực thi lệnh này.' });
    }
  }
};
