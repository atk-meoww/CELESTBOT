const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    name: 'crash',
    description: 'Chơi Crash',
    category: 'gambling',
    async run(client, message, args) {
        try {
            const amount = parseInt(args[0]);
            if(!amount || isNaN(amount) || amount <= 0) return message.reply('Số tiền cược không hợp lệ!');
            let eco = await Economy.findOne({ where: { userId: message.author.id  } });
            if(!eco) eco = new Economy({userId: message.author.id, money:0, bank:0});
            if(eco.money < amount) return message.reply('Bạn không đủ tiền!');
            
            eco.money -= amount;
            await eco.save();

            const crashPoint = (Math.random() * 3 + 1).toFixed(2);
            let currentMultiplier = 1.0;
            let cashedOut = false;
            
            const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('cashout').setLabel('Cash Out').setStyle(ButtonStyle.Success));
            const embed = new EmbedBuilder().setTitle('📈 Crash').setDescription(`Hệ số: **${currentMultiplier.toFixed(2)}x**`).setColor('Yellow');
            const msg = await message.reply({ embeds: [embed], components: [row] });

            const filter = i => i.customId === 'cashout' && i.user.id === message.author.id;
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
        } catch(e) { console.error(e); message.reply('Có lỗi xảy ra!'); }
    }
};