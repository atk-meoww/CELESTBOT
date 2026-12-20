const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  name: 'form-create',
  description: 'Thực thi lệnh form-create trong Form',
  category: 'Form',
  async run(client, message, args) {
    try {
      const embed = new EmbedBuilder()
        .setTitle('Lệnh form-create')
        .setDescription('Logic cho lệnh form-create bằng prefix đã được khởi tạo.')
        .setColor('Random')
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (error) {
      console.error(error);
      await message.reply({ content: 'Đã xảy ra lỗi khi thực thi lệnh này.' });
    }
  }
};
