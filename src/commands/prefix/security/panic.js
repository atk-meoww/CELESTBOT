const { EmbedBuilder, PermissionFlagsBits, ChannelType, GuildVerificationLevel } = require('discord.js');

module.exports = {
    name: 'panic',
    description: 'Chế độ khẩn cấp (Lockdown + Max Verification)',
    category: 'Security',
    async run(client, message, args) {
        if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) return message.reply('Bạn không có quyền.');
        
        try {
            await message.guild.setVerificationLevel(GuildVerificationLevel.VeryHigh);
        } catch (e) {}

        const channels = message.guild.channels.cache.filter(c => c.type === ChannelType.GuildText);
        for (const [id, channel] of channels) {
            try {
                await channel.permissionOverwrites.edit(message.guild.roles.everyone, { SendMessages: false });
            } catch (e) {}
        }
        
        const admins = message.guild.members.cache.filter(m => m.permissions.has(PermissionFlagsBits.Administrator) && !m.user.bot);
        admins.forEach(admin => {
            admin.send('🚨 CHẾ ĐỘ PANIC ĐÃ ĐƯỢC KÍCH HOẠT TẠI ' + message.guild.name).catch(() => {});
        });

        message.reply({ embeds: [new EmbedBuilder().setColor('DarkRed').setTitle('PANIC MODE').setDescription('🚨 Chế độ khẩn cấp đã bật! Khóa toàn bộ kênh và tăng mức xác minh lên tối đa.')] });
    }
};
