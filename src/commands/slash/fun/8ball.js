const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('8ball')
        .setDescription('Ask the magic 8ball a question')
        .addStringOption(option => 
            option.setName('question')
                .setDescription('The question you want to ask')
                .setRequired(true)),
    category: 'Fun',
    async execute(interaction, client) {
        const question = interaction.options.getString('question');
        
        const responses = [
            "Chắc chắn rồi.", "Không nghi ngờ gì nữa.", "Có thể.", "Hỏi lại sau nhé.",
            "Tốt nhất là không nên biết.", "Không.", "Rất khó.", "Đừng hy vọng."
        ];
        const response = responses[Math.floor(Math.random() * responses.length)];

        const embed = new EmbedBuilder()
            .setTitle('🎱 Magic 8-Ball')
            .setColor('Random')
            .addFields(
                { name: 'Câu hỏi:', value: question },
                { name: 'Trả lời:', value: response }
            )
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};