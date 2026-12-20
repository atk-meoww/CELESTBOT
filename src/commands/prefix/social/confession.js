const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'confession',
    description: 'Gửi lời thú tội ẩn danh',
    category: 'Social',
    async run(client, message, args) {
        const channelId = args[0]?.replace(/[<#>]/g, '');
        const text = args.slice(1).join(' ');

        if (!channelId || !text) return message.reply('Cú pháp: confession <#channel> <nội dung>');

        const channel = message.guild.channels.cache.get(channelId);
        if (!channel || !channel.isTextBased()) return message.reply('Vui lòng tag một kênh văn bản hợp lệ.');

        const embed = new EmbedBuilder()
            .setTitle('💌 Lời Thú Tội Ẩn Danh')
            .setDescription(text)
            .setColor('Random')
            .setTimestamp();

        try {
            await channel.send({ embeds: [embed] });
            await message.delete().catch(()=>null);
            const msg = await message.channel.send('Đã gửi confession thành công!');
            setTimeout(() => msg.delete().catch(()=>null), 3000);
        } catch (e) {
            await message.reply('Không thể gửi tin nhắn đến kênh đó.');
        }
    }
};
