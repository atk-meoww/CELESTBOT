const { EmbedBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');

module.exports = {
    name: 'lockdown',
    description: 'Khóa toàn bộ kênh văn bản',
    category: 'Security',
    async run(client, message, args) {
        if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) return message.reply('Bạn không có quyền.');
        const channels = message.guild.channels.cache.filter(c => c.type === ChannelType.GuildText);
        let locked = 0;
        for (const [id, channel] of channels) {
            try {
                await channel.permissionOverwrites.edit(message.guild.roles.everyone, { SendMessages: false });
                locked++;
            } catch (e) {}
        }
        message.reply({ embeds: [new EmbedBuilder().setColor('Red').setTitle('Lockdown').setDescription(`🔒 Đã khóa ${locked} kênh.`)] });
    }
};
