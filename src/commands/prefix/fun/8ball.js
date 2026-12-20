const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: '8ball',
    description: 'Ask the magic 8ball a question',
    category: 'Fun',
    async run(client, message, args) {
        if (!args.length) return message.reply("Vui lòng đặt một câu hỏi!");

        const question = args.join(' ');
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

        await message.reply({ embeds: [embed] });
    }
};
