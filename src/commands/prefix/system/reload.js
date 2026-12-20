module.exports = {
    name: 'reload',
    description: 'Reload 1 lệnh (Owner only)',
    category: 'System',
    async run(client, message, args) {
        const ownerId = process.env.OWNER_ID || 'OWNER_ID_HERE';
        if (message.author.id !== ownerId && !ownerId.includes(message.author.id)) {
            return message.reply('Bạn không có quyền.');
        }
        
        const commandName = args[0]?.toLowerCase();
        if (!commandName) return message.reply('Vui lòng cung cấp tên lệnh.');
        
        try {
            delete require.cache[require.resolve(`./${commandName}.js`)];
            const newCommand = require(`./${commandName}.js`);
            client.commands.set(newCommand.name, newCommand);
            await message.reply(`Lệnh \`${newCommand.name}\` đã được reload thành công!`);
        } catch (error) {
            console.error(error);
            await message.reply(`Đã có lỗi khi reload lệnh \`${commandName}\`:\n\`${error.message}\``);
        }
    }
};