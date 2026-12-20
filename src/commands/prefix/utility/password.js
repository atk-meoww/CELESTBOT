module.exports = {
    name: 'password',
    description: 'Tạo mật khẩu ngẫu nhiên',
    category: 'Utility',
    async run(client, message, args) {
        let length = parseInt(args[0]) || 12;
        if (length < 8) length = 8;
        if (length > 32) length = 32;
        const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
        let pass = '';
        for (let i = 0; i < length; i++) pass += chars.charAt(Math.floor(Math.random() * chars.length));
        try {
            await message.author.send(`Mật khẩu ngẫu nhiên của bạn: ${pass}`);
            await message.reply('Đã gửi mật khẩu qua DM.');
        } catch {
            await message.reply('Không thể DM bạn.');
        }
    }
};