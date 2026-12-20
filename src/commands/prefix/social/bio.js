const { EmbedBuilder } = require('discord.js');
const Profile = require('../../../models/Profile');

module.exports = {
    name: 'bio',
    description: 'Cập nhật tiểu sử của bạn',
    category: 'Social',
    async run(client, message, args) {
        const text = args.join(' ');
        if (!text) return message.reply('Vui lòng nhập nội dung tiểu sử!');
        
        let profile = await Profile.findOne({ where: { userId: message.author.id  } });
        if (!profile) profile = new Profile({ userId: message.author.id });

        profile.bio = text;
        await profile.save();

        const embed = new EmbedBuilder()
            .setTitle('📝 Tiểu sử cá nhân')
            .setDescription(`Đã cập nhật tiểu sử của bạn:\n\n*${text}*`)
            .setColor('Purple');

        await message.reply({ embeds: [embed] });
    }
};
