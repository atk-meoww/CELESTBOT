const { SlashCommandBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('reload')
        .setDescription('Reload 1 lệnh (Owner only)')
        .addStringOption(option => 
            option.setName('command')
            .setDescription('Tên lệnh cần reload')
            .setRequired(true)),
    async execute(interaction) {
        const ownerId = process.env.OWNER_ID || 'OWNER_ID_HERE';
        if (interaction.user.id !== ownerId && !ownerId.includes(interaction.user.id)) {
            return interaction.reply({ content: 'Bạn không có quyền.', ephemeral: true });
        }
        
        const commandName = interaction.options.getString('command').toLowerCase();
        
        try {
            delete require.cache[require.resolve(`./${commandName}.js`)];
            const newCommand = require(`./${commandName}.js`);
            interaction.client.commands.set(newCommand.data.name, newCommand);
            await interaction.reply(`Lệnh \`${newCommand.data.name}\` đã được reload thành công!`);
        } catch (error) {
            console.error(error);
            await interaction.reply(`Đã có lỗi khi reload lệnh \`${commandName}\`:\n\`${error.message}\``);
        }
    }
};