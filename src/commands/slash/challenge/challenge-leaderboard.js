const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('challenge-leaderboard')
    .setDescription('challenge-leaderboard command in Challenge')
    .setDefaultMemberPermissions(PermissionFlagsBits.SendMessages),
  async execute(interaction) {
    try {
      await interaction.deferReply();
      const embed = new EmbedBuilder()
        .setTitle('Lệnh challenge-leaderboard')
        .setDescription('Logic cho lệnh challenge-leaderboard đã được khởi tạo.')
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
