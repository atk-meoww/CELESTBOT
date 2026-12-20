const { EmbedBuilder } = require('discord.js');
const Reputation = require('../../../models/Reputation');

module.exports = {
    name: 'reputation',
    description: 'Tặng điểm uy tín cho người khác',
    category: 'Social',
    async run(client, message, args) {
        const target = message.mentions.users.first();
        if (!target) return message.reply('Vui lòng tag người bạn muốn tặng!');

        if (target.id === message.author.id) return message.reply('Bạn không thể tự tặng uy tín cho chính mình!');
        if (target.bot) return message.reply('Bạn không thể tặng uy tín cho bot!');

        let senderRep = await Reputation.findOne({ where: { userId: message.author.id  } });
        if (!senderRep) senderRep = new Reputation({ userId: message.author.id });

        const now = new Date();
        if (senderRep.lastRep && (now - senderRep.lastRep) < 24 * 60 * 60 * 1000) {
            return message.reply('Bạn đã tặng điểm uy tín hôm nay rồi. Hãy quay lại vào ngày mai!');
        }

        let targetRep = await Reputation.findOne({ where: { userId: target.id  } });
        if (!targetRep) targetRep = new Reputation({ userId: target.id });

        targetRep.rep = (targetRep.rep || 0) + 1;
        senderRep.lastRep = now;

        await targetRep.save();
        await senderRep.save();

        const embed = new EmbedBuilder()
            .setTitle('🌟 Điểm Uy Tín')
            .setDescription(`Bạn đã tặng **+1 điểm uy tín** cho ${target}!\n${target.username} hiện có **${targetRep.rep}** điểm uy tín.`)
            .setColor('Gold');

        await message.reply({ embeds: [embed] });
    }
};
