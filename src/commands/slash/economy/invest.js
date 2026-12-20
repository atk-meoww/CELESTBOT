const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const Economy = require('../../../models/Economy');

module.exports = {
    category: 'economy',
    data: new SlashCommandBuilder()
        .setName('invest')
        .setDescription('Đầu tư tiền')
        .addIntegerOption(option => option.setName('amount').setDescription('Số tiền').setRequired(true)),
    async execute(interaction) {
        try {
            await interaction.deferReply();
            const amount = interaction.options.getInteger('amount');
            let eco = await Economy.findOne({ where: { userId: interaction.user.id  } });
            if(!eco) eco = new Economy({userId: interaction.user.id, money:0, bank:0});
            if(amount <= 0 || eco.money < amount) return interaction.editReply('Không đủ tiền!');
            
            eco.money -= amount;
            
            const returnPerc = Math.random() * (1.5 - 0.8) + 0.8;
            const result = Math.floor(amount * returnPerc);
            eco.money += result;
            await eco.save();
            
            const embed = new EmbedBuilder().setTitle('📈 Đầu tư').setDescription(`Bạn đã đầu tư **${amount}**.
Do thị trường biến động, bạn thu về **${result}** (~+${Math.floor(returnPerc*100-100)}%).`).setColor(result > amount ? 'Green' : 'Red');
            await interaction.editReply({ embeds: [embed] });
        } catch(e) { console.error(e); interaction.editReply('Có lỗi xảy ra!'); }
    }
};