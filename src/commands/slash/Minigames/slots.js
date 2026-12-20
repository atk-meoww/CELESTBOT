const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('slots')
        .setDescription('Chơi trò chơi slots thú vị!'),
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
        
        
        const emojis = ['🍒', '🍋', '🍇', '🍉', '⭐', '💎'];
        const r1 = emojis[Math.floor(Math.random() * emojis.length)];
        const r2 = emojis[Math.floor(Math.random() * emojis.length)];
        const r3 = emojis[Math.floor(Math.random() * emojis.length)];
        
        let reward = 0;
        let msg = 'Rất tiếc, bạn không trúng gì!';
        if (r1 === r2 && r2 === r3) { reward = 500; msg = '🎉 Jackpot! Bạn nhận được 500 tiền!'; }
        else if (r1 === r2 || r2 === r3 || r1 === r3) { reward = 100; msg = '👏 Bạn nhận được 100 tiền!'; }
        
        if (eco && reward > 0) { eco.money += reward; await eco.save(); }
        
        const embed = new EmbedBuilder()
            .setTitle('🎰 Máy Đánh Bạc')
            .setDescription(`**[ ${r1} | ${r2} | ${r3} ]**\n\n${msg}`)
            .setColor('Gold');
            
        await interaction.editReply({ embeds: [embed] });
    
    }
};