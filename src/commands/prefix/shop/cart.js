const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  name: 'cart',
  description: 'Thực thi lệnh cart trong Shop',
  category: 'Shop',
  async run(client, message, args) {
    try {
      const embed = new EmbedBuilder()
        .setTitle('Lệnh cart')
        .setDescription('Logic cho lệnh cart bằng prefix đã được khởi tạo.')
        .setColor('Random')
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (error) {
      console.error(error);
      await message.reply({ content: 'Đã xảy ra lỗi khi thực thi lệnh này.' });
    }
  }
};
