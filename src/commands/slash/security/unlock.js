const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('unlock')
        .setDescription('Mở khóa toàn bộ kênh văn bản')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    async execute(interaction) {
        await interaction.deferReply();
        const channels = interaction.guild.channels.cache.filter(c => c.type === ChannelType.GuildText);
        let unlocked = 0;
        for (const [id, channel] of channels) {
            try {
                await channel.permissionOverwrites.edit(interaction.guild.roles.everyone, { SendMessages: null });
                unlocked++;
            } catch (e) {}
        }
        await interaction.editReply({ embeds: [new EmbedBuilder().setColor('Green').setTitle('Unlock').setDescription(`🔓 Đã mở khóa ${unlocked} kênh.`)] });
    }
};
