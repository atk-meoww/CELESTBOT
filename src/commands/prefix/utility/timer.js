module.exports = {
    name: 'timer',
    description: 'Hẹn giờ',
    category: 'Utility',
    async run(client, message, args) {
        const secs = parseInt(args[0]);
        if (isNaN(secs)) return message.reply('Vui lòng nhập số giây.');
        await message.reply(`Đã hẹn giờ ${secs} giây.`);
        setTimeout(() => message.channel.send(`<@${message.author.id}>, Hết giờ!`), secs * 1000);
    }
};