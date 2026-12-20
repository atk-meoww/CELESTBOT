module.exports = {
    name: 'reminder',
    description: 'Đặt lời nhắc',
    category: 'Utility',
    async run(client, message, args) {
        const mins = parseInt(args[0]);
        const msg = args.slice(1).join(' ');
        if (isNaN(mins) || !msg) return message.reply('Cú pháp: reminder <phút> <lời nhắc>');
        await message.reply(`Sẽ nhắc bạn sau ${mins} phút.`);
        setTimeout(() => message.author.send(`Lời nhắc: ${msg}`).catch(() => {}), mins * 60000);
    }
};