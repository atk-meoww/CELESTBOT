const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('deepfry')
        .setDescription('Tạo một meme deepfry bằng văn bản')
        .addStringOption(option => option.setName('text').setDescription('Nội dung').setRequired(true)),
    async execute(interaction) {
        let text = interaction.options.getString('text');
        
        text = text.toUpperCase().split(' ').map(word => `${word} 🅱️`).join(' ');
        text = `🔥💯 ${text} 💯🔥 😂👌`;

        const embed = new EmbedBuilder()
            .setDescription(`**${text}**`)
            .setColor('#ff0000');

        await interaction.reply({ embeds: [embed] });
    }
};