const { EmbedBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');

module.exports = {
    name: 'unlock',
    description: 'Mở khóa toàn bộ kênh văn bản',
    category: 'Security',
    async run(client, message, args) {
        if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) return message.reply('Bạn không có quyền.');
        const channels = message.guild.channels.cache.filter(c => c.type === ChannelType.GuildText);
        let unlocked = 0;
        for (const [id, channel] of channels) {
            try {
                await channel.permissionOverwrites.edit(message.guild.roles.everyone, { SendMessages: null });
                unlocked++;
            } catch (e) {}
        }
        message.reply({ embeds: [new EmbedBuilder().setColor('Green').setTitle('Unlock').setDescription(`🔓 Đã mở khóa ${unlocked} kênh.`)] });
    }
};
