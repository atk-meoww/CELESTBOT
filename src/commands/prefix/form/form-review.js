const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  name: 'form-review',
  description: 'Thực thi lệnh form-review trong Form',
  category: 'Form',
  async run(client, message, args) {
    try {
      const embed = new EmbedBuilder()
        .setTitle('Lệnh form-review')
        .setDescription('Logic cho lệnh form-review bằng prefix đã được khởi tạo.')
        .setColor('Random')
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (error) {
      console.error(error);
      await message.reply({ content: 'Đã xảy ra lỗi khi thực thi lệnh này.' });
    }
  }
};
