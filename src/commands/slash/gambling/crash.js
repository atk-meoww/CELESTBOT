const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    category: 'gambling',
    data: new SlashCommandBuilder()
        .setName('crash')
        .setDescription('Chơi Crash')
        .addIntegerOption(option => option.setName('amount').setDescription('Số tiền cược').setRequired(true)),
    async execute(interaction) {
        try {
            await interaction.deferReply();
            const amount = interaction.options.getInteger('amount');
            let eco = await Economy.findOne({ where: { userId: interaction.user.id  } });
            if(!eco) eco = new Economy({userId: interaction.user.id, money:0, bank:0});
            if(amount <= 0 || eco.money < amount) return interaction.editReply('Tiền cược không hợp lệ hoặc bạn không đủ tiền!');
            
            eco.money -= amount;
            await eco.save();

            const crashPoint = (Math.random() * 3 + 1).toFixed(2);
            let currentMultiplier = 1.0;
            let cashedOut = false;
            
            const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('cashout').setLabel('Cash Out').setStyle(ButtonStyle.Success));
            const embed = new EmbedBuilder().setTitle('📈 Crash').setDescription(`Hệ số: **${currentMultiplier.toFixed(2)}x**`).setColor('Yellow');
            const msg = await interaction.editReply({ embeds: [embed], components: [row] });

            const filter = i => i.customId === 'cashout' && i.user.id === interaction.user.id;
            const collector = msg.createMessageComponentCollector({ filter, time: 5000 });

            collector.on('collect', async i => {
                cashedOut = true;
                collector.stop();
                const winAmount = Math.floor(amount * currentMultiplier);
                eco.money += winAmount;
                await eco.save();
                embed.setDescription(`Bạn đã chốt lời ở **${currentMultiplier.toFixed(2)}x** và nhận **${winAmount}** tiền!`).setColor('Green');
                await i.update({ embeds: [embed], components: [] });
            });

            collector.on('end', async collected => {
                if(!cashedOut) {
                    embed.setDescription(`Thuyền đã chìm ở **${crashPoint}x**. Bạn đã mất **${amount}** tiền!`).setColor('Red');
                    await msg.edit({ embeds: [embed], components: [] }).catch(()=>{});
                }
            });

            const interval = setInterval(() => {
                if(cashedOut || currentMultiplier >= crashPoint) {
                    clearInterval(interval);
                } else {
                    currentMultiplier += 0.2;
                    if(currentMultiplier >= crashPoint) {
                        if(!cashedOut) collector.stop();
                    } else {
                        embed.setDescription(`Hệ số: **${currentMultiplier.toFixed(2)}x**`);
                        msg.edit({ embeds: [embed], components: [row] }).catch(()=>{});
                    }
                }
            }, 1000);
        } catch(e) { console.error(e); interaction.editReply('Có lỗi xảy ra!'); }
    }
};