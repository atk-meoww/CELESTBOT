const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  name: 'hub-leave',
  description: 'Thực thi lệnh hub-leave trong Hub',
  category: 'Hub',
  async run(client, message, args) {
    try {
      const embed = new EmbedBuilder()
        .setTitle('Lệnh hub-leave')
        .setDescription('Logic cho lệnh hub-leave bằng prefix đã được khởi tạo.')
        .setColor('Random')
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (error) {
      console.error(error);
      await message.reply({ content: 'Đã xảy ra lỗi khi thực thi lệnh này.' });
    }
  }
};
