const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, ChannelType, GuildVerificationLevel } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('panic')
        .setDescription('Chế độ khẩn cấp (Lockdown + Max Verification)')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    async execute(interaction) {
        await interaction.deferReply();
        
        try {
            await interaction.guild.setVerificationLevel(GuildVerificationLevel.VeryHigh);
        } catch (e) {}

        const channels = interaction.guild.channels.cache.filter(c => c.type === ChannelType.GuildText);
        for (const [id, channel] of channels) {
            try {
                await channel.permissionOverwrites.edit(interaction.guild.roles.everyone, { SendMessages: false });
            } catch (e) {}
        }
        
        const admins = interaction.guild.members.cache.filter(m => m.permissions.has(PermissionFlagsBits.Administrator) && !m.user.bot);
        admins.forEach(admin => {
            admin.send('🚨 CHẾ ĐỘ PANIC ĐÃ ĐƯỢC KÍCH HOẠT TẠI ' + interaction.guild.name).catch(() => {});
        });

        await interaction.editReply({ embeds: [new EmbedBuilder().setColor('DarkRed').setTitle('PANIC MODE').setDescription('🚨 Chế độ khẩn cấp đã bật! Khóa toàn bộ kênh và tăng mức xác minh lên tối đa.')] });
    }
};
