const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('lockdown')
        .setDescription('Khóa toàn bộ kênh văn bản')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    async execute(interaction) {
        await interaction.deferReply();
        const channels = interaction.guild.channels.cache.filter(c => c.type === ChannelType.GuildText);
        let locked = 0;
        for (const [id, channel] of channels) {
            try {
                await channel.permissionOverwrites.edit(interaction.guild.roles.everyone, { SendMessages: false });
                locked++;
            } catch (e) {}
        }
        await interaction.editReply({ embeds: [new EmbedBuilder().setColor('Red').setTitle('Lockdown').setDescription(`🔒 Đã khóa ${locked} kênh.`)] });
    }
};
