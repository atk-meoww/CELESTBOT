const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('form-list')
    .setDescription('form-list command in Form')
    .setDefaultMemberPermissions(PermissionFlagsBits.SendMessages),
  async execute(interaction) {
    try {
      await interaction.deferReply();
      const embed = new EmbedBuilder()
        .setTitle('Lệnh form-list')
        .setDescription('Logic cho lệnh form-list đã được khởi tạo.')
        .setColor('Random')
        .setTimestamp();
      await interaction.editReply({ embeds: [embed] });
    } catch (error) {
      console.error(error);
      if (interaction.deferred || interaction.replied) {
        await interaction.editReply({ content: 'Đã xảy ra lỗi khi thực thi lệnh này.' });
      } else {
        await interaction.reply({ content: 'Đã xảy ra lỗi khi thực thi lệnh này.', ephemeral: true });
      }
    }
  }
};
