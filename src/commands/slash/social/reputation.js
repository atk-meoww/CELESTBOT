const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const Reputation = require('../../../models/Reputation');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('reputation')
        .setDescription('Tặng điểm uy tín cho người khác (1 lần/ngày)')
        .addUserOption(option => option.setName('user').setDescription('Người bạn muốn tặng').setRequired(true)),
    async execute(interaction) {
        await interaction.deferReply();
        const target = interaction.options.getUser('user');

        if (target.id === interaction.user.id) return interaction.editReply('Bạn không thể tự tặng uy tín cho chính mình!');
        if (target.bot) return interaction.editReply('Bạn không thể tặng uy tín cho bot!');

        let senderRep = await Reputation.findOne({ where: { userId: interaction.user.id  } });
        if (!senderRep) senderRep = new Reputation({ userId: interaction.user.id });

        const now = new Date();
        if (senderRep.lastRep && (now - senderRep.lastRep) < 24 * 60 * 60 * 1000) {
            return interaction.editReply('Bạn đã tặng điểm uy tín hôm nay rồi. Hãy quay lại vào ngày mai!');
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

        await interaction.editReply({ embeds: [embed] });
    }
};
