const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('hunt')
        .setDescription('Chơi trò chơi hunt thú vị!'),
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
        
        
        const monsters = ['🦇 Dơi', '🐺 Sói', '🐻 Gấu', '🐲 Rồng'];
        const monster = monsters[Math.floor(Math.random() * monsters.length)];
        const damage = Math.floor(Math.random() * 50) + 10;
        const reward = Math.floor(Math.random() * 200) + 50;
        
        if (eco) { eco.money += reward; await eco.save(); }
        
        const embed = new EmbedBuilder()
            .setTitle('⚔️ Đi Săn')
            .setDescription(`Bạn đã tấn công ${monster} và gây ra ${damage} sát thương!\nBạn nhận được ${reward} tiền!`)
            .setColor('DarkRed');
            
        await interaction.editReply({ embeds: [embed] });
    
    }
};