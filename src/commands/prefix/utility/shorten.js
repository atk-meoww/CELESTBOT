module.exports = {
    name: 'shorten',
    description: 'Rút gọn link (Minh họa)',
    category: 'Utility',
    async run(client, message, args) {
        const url = args[0];
        if (!url) return message.reply('Vui lòng nhập URL.');
        await message.reply(`Đã rút gọn (Minh họa): <${url}>`);
    }
};