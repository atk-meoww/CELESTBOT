const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('color')
        .setDescription('Xem thông tin mã màu hex')
        .addStringOption(option => option.setName('hex').setDescription('Mã hex (vd: #FF0000)').setRequired(true)),
    async execute(interaction) {
        let hex = interaction.options.getString('hex').replace('#', '');
        if (!/^[0-9A-F]{6}$/i.test(hex)) return interaction.reply({ content: 'Mã hex không hợp lệ.', ephemeral: true });
        const embed = new EmbedBuilder().setTitle(`Màu: #${hex}`).setColor(`#${hex}`).setImage(`https://singlecolorimage.com/get/${hex}/200x100`);
        await interaction.reply({ embeds: [embed] });
    }
};