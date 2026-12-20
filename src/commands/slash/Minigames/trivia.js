const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('trivia')
        .setDescription('Chơi trò chơi trivia thú vị!'),
    async execute(interaction) {
        await interaction.deferReply();
        const user = interaction.user;
        
        let eco = null;
        try {
            if (Economy && typeof Economy.findOne === 'function') {
                eco = await Economy.findOne({ where: { userId: user.id  } });
                if (!eco) eco = new Economy({ userId: user.id, money: 1000 });
            }
        } catch(e) {
            console.log("Economy model not ready");
        }
        
        
        const embed = new EmbedBuilder()
            .setTitle('🎮 Trivia')
            .setDescription('Trò chơi trivia đang trong giai đoạn phát triển!\nHãy chờ bản cập nhật sắp tới.')
            .setColor('Random');
        if (eco) {
            embed.setFooter({ text: `Tiền của bạn: ${eco.money}` });
            await eco.save();
        }
        await interaction.editReply({ embeds: [embed] });

    }
};