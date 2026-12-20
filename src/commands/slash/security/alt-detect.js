const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('alt-detect')
        .setDescription('Kiểm tra tài khoản alt (mới tạo)')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addUserOption(opt => opt.setName('user').setDescription('User').setRequired(true)),
    async execute(interaction) {
        const user = interaction.options.getUser('user');
        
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

        await interaction.reply({ embeds: [embed] });
    }
};
