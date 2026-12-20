const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'restart',
    description: 'Khởi động lại bot (Owner only)',
    category: 'System',
    async run(client, message, args) {
        const ownerId = process.env.OWNER_ID || 'OWNER_ID_HERE';
        if (message.author.id !== ownerId && !ownerId.includes(message.author.id)) {
            return message.reply('Bạn không có quyền sử dụng lệnh này.');
        }
        
        const embed = new EmbedBuilder()
            .setTitle('Khởi động lại')
            .setDescription('Bot đang được khởi động lại...')
            .setColor('Red');
        
        await message.reply({ embeds: [embed] });
        
        setTimeout(() => {
            process.exit(0);
        }, 1000);
    }
};