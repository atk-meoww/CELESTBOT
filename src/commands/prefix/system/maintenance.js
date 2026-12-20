module.exports = {
    name: 'maintenance',
    description: 'Bật/tắt chế độ bảo trì (Owner only)',
    category: 'System',
    async run(client, message, args) {
        const ownerId = process.env.OWNER_ID || 'OWNER_ID_HERE';
        if (message.author.id !== ownerId && !ownerId.includes(message.author.id)) {
            return message.reply('Bạn không có quyền.');
        }
        
        global.maintenanceMode = !global.maintenanceMode;
        
        await message.reply(`Chế độ bảo trì đã được **${global.maintenanceMode ? 'BẬT' : 'TẮT'}**.`);
    }
};