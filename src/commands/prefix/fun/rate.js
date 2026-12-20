const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'rate',
    description: 'Rate someone randomly',
    category: 'Fun',
    async run(client, message, args) {
        const user = message.mentions.users.first() || message.author;
        const rate = Math.floor(Math.random() * 101);
        
        const embed = new EmbedBuilder()
            .setTitle('🌟 Máy Đo Độ Đẹp Trai/Xinh Gái')
            .setDescription(`Tôi đánh giá **${user.username}** là **${rate}%** đẹp trai/xinh gái!`)
            .setColor('Random')
            .setThumbnail(user.displayAvatarURL({ dynamic: true }));

        await message.reply({ embeds: [embed] });
    }
};
