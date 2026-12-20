const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'eval-safe',
    description: 'Evaluate mã JS an toàn (Owner only)',
    category: 'System',
    async run(client, message, args) {
        const ownerId = process.env.OWNER_ID || 'OWNER_ID_HERE';
        if (message.author.id !== ownerId && !ownerId.includes(message.author.id)) {
            return message.reply('Bạn không có quyền sử dụng lệnh này.');
        }
        
        const code = args.join(' ');
        if (!code) return message.reply('Vui lòng cung cấp mã cần thực thi.');

        if (code.includes('process.exit') || code.includes('require("child_process")') || code.includes('require(\'child_process\')')) {
            return message.reply('Mã không an toàn!');
        }

        try {
            let evaled = eval(code);
            if (typeof evaled !== "string") evaled = require("util").inspect(evaled);
            if (evaled.length > 2000) evaled = evaled.slice(0, 1990) + '...';
            
            await message.reply(`\`\`\`js\n${evaled}\n\`\`\``);
        } catch (err) {
            await message.reply(`\`LỖI\` \`\`\`xl\n${err}\n\`\`\``);
        }
    }
};