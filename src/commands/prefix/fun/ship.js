const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'ship',
    description: 'Ship two users',
    category: 'Fun',
    async run(client, message, args) {
        const user1 = message.mentions.users.first();
        if (!user1) return message.reply("Bạn cần tag ít nhất 1 người để ship!");
        
        let user2 = message.mentions.users.at(1);
        if (!user2) user2 = message.author;
        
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

        await message.reply({ embeds: [embed] });
    }
};
