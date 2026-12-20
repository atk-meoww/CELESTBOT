const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    name: 'alt-detect',
    description: 'Kiểm tra tài khoản alt (mới tạo)',
    category: 'Security',
    async run(client, message, args) {
        if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) return message.reply('Bạn không có quyền.');
        const user = message.mentions.users.first();
        if (!user) return message.reply('Vui lòng tag user.');
        
        const accountAgeDays = Math.floor((Date.now() - user.createdTimestamp) / (1000 * 60 * 60 * 24));
        const isSuspicious = accountAgeDays < 7;
        
        const embed = new EmbedBuilder()
            .setTitle('Alt Detect')
            .setThumbnail(user.displayAvatarURL())
            .addFields(
                { name: 'User', value: `<@${user.id}>` },
                { name: 'Ngày tạo', value: `<t:${Math.floor(user.createdTimestamp / 1000)}:R>` },
                { name: 'Đáng ngờ?', value: isSuspicious ? 'CÓ 🚨 (< 7 ngày)' : 'KHÔNG ✅' }
            )
            .setColor(isSuspicious ? 'Red' : 'Green');

        message.reply({ embeds: [embed] });
    }
};
