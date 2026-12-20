const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ship')
        .setDescription('Ship two users')
        .addUserOption(option => 
            option.setName('user1')
                .setDescription('First user')
                .setRequired(true))
        .addUserOption(option => 
            option.setName('user2')
                .setDescription('Second user')
                .setRequired(false)),
    category: 'Fun',
    async execute(interaction, client) {
        const user1 = interaction.options.getUser('user1');
        const user2 = interaction.options.getUser('user2') || interaction.user;
        
        const loveMeter = Math.floor(Math.random() * 101);
        let heart = "";
        
        if (loveMeter < 25) heart = "💔 Khóc thành dòng sông...";
        else if (loveMeter < 50) heart = "❤️‍🩹 Vẫn còn hy vọng!";
        else if (loveMeter < 75) heart = "💖 Rất hợp nhau!";
        else heart = "💞 Chân ái của đời nhau!";

        const embed = new EmbedBuilder()
            .setTitle('💘 Máy Đo Tình Yêu')
            .setDescription(`Tỉ lệ hợp nhau của **${user1.username}** và **${user2.username}** là: **${loveMeter}%**\n\n${heart}`)
            .setColor('#ff007f');

        await interaction.reply({ embeds: [embed] });
    }
};