const { EmbedBuilder } = require('discord.js');
const Profile = require('../../../models/Profile');

module.exports = {
    name: 'birthday',
    description: 'Cập nhật ngày sinh',
    category: 'Social',
    async run(client, message, args) {
        const date = args[0];
        if (!date) return message.reply('Vui lòng nhập ngày sinh. VD: 25/12/2000');

        let profile = await Profile.findOne({ where: { userId: message.author.id  } });
        if (!profile) profile = new Profile({ userId: message.author.id });

        profile.birthday = date;
        await profile.save();

        const embed = new EmbedBuilder()
            .setTitle('🎂 Ngày sinh nhật')
            .setDescription(`Đã cập nhật ngày sinh của bạn thành: **${date}**`)
            .setColor('Blue');

        await message.reply({ embeds: [embed] });
    }
};
