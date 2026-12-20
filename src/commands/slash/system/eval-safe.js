const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('eval-safe')
        .setDescription('Evaluate mã JS an toàn (Owner only)')
        .addStringOption(option => 
            option.setName('code')
            .setDescription('Mã cần thực thi')
            .setRequired(true)),
    async execute(interaction) {
        const ownerId = process.env.OWNER_ID || 'OWNER_ID_HERE';
        if (interaction.user.id !== ownerId && !ownerId.includes(interaction.user.id)) {
            return interaction.reply({ content: 'Bạn không có quyền sử dụng lệnh này.', ephemeral: true });
        }
        
        const code = interaction.options.getString('code');
        if (code.includes('process.exit') || code.includes('require("child_process")') || code.includes('require(\'child_process\')')) {
            return interaction.reply({ content: 'Mã không an toàn!', ephemeral: true });
        }

        await interaction.deferReply();
        try {
            let evaled = eval(code);
            if (typeof evaled !== "string") evaled = require("util").inspect(evaled);
            if (evaled.length > 2000) evaled = evaled.slice(0, 1990) + '...';
            
            await interaction.editReply(`\`\`\`js\n${evaled}\n\`\`\``);
        } catch (err) {
            await interaction.editReply(`\`LỖI\` \`\`\`xl\n${err}\n\`\`\``);
        }
    }
};