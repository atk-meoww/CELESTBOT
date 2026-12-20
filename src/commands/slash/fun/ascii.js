const { SlashCommandBuilder } = require('discord.js');
const figlet = require('figlet');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ascii')
        .setDescription('Convert text to ASCII art')
        .addStringOption(option => 
            option.setName('text')
                .setDescription('Text to convert')
                .setRequired(true)),
    category: 'Fun',
    async execute(interaction, client) {
        const text = interaction.options.getString('text');
        
        if (text.length > 20) {
            return interaction.reply({ content: 'Text quá dài! Vui lòng nhập tối đa 20 ký tự.', ephemeral: true });
        }

        figlet(text, function(err, data) {
            if (err) {
                console.error(err);
                return interaction.reply({ content: 'Đã có lỗi xảy ra!', ephemeral: true });
            }
            interaction.reply(`\`\`\`\n${data}\n\`\`\``);
        });
    }
};
