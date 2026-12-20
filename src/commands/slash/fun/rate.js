const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('rate')
        .setDescription('Rate someone randomly')
        .addUserOption(option => 
            option.setName('user')
                .setDescription('User to rate')
                .setRequired(false)),
    category: 'Fun',
    async execute(interaction, client) {
        const user = interaction.options.getUser('user') || interaction.user;
        const rate = Math.floor(Math.random() * 101);
        
        const embed = new EmbedBuilder()
            .setTitle('🌟 Máy Đo Độ Đẹp Trai/Xinh Gái')
            .setDescription(`Tôi đánh giá **${user.username}** là **${rate}%** đẹp trai/xinh gái!`)
            .setColor('Random')
            .setThumbnail(user.displayAvatarURL({ dynamic: true }));

        await interaction.reply({ embeds: [embed] });
    }
};
