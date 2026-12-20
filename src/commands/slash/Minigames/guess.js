const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('guess')
        .setDescription('Chơi trò chơi guess thú vị!'),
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
        
        
        const target = Math.floor(Math.random() * 100) + 1;
        let tries = 7;
        const embed = new EmbedBuilder().setTitle('🔢 Đoán số').setDescription('Tôi đã nghĩ ra một số từ 1 đến 100. Bạn có 7 lần đoán. Hãy nhập số của bạn!').setColor('Blue');
        const reply = await interaction.editReply({ embeds: [embed] });
        
        const filter = m => m.author.id === user.id && !isNaN(m.content);
        const collector = interaction.channel.createMessageCollector({ filter, time: 60000, max: 7 });
        
        collector.on('collect', async m => {
            const guess = parseInt(m.content);
            tries--;
            if (guess === target) {
                if (eco) { eco.money += 100; await eco.save(); }
                await m.reply(`🎉 Chính xác! Bạn đã đoán đúng số ${target} và nhận được 100 tiền!`);
                collector.stop('win');
            } else if (tries === 0) {
                await m.reply(`❌ Bạn đã hết lượt! Số chính xác là ${target}.`);
            } else {
                await m.reply(`${guess > target ? '📉 Số của bạn lớn hơn' : '📈 Số của bạn nhỏ hơn'} kết quả! Bạn còn ${tries} lần thử.`);
            }
        });
    
    }
};