module.exports = {
    name: 'timestamp',
    description: 'Lấy timestamp hiện tại',
    category: 'Utility',
    async run(client, message, args) {
        const unix = Math.floor(Date.now() / 1000);
        await message.reply(`Timestamp: <t:${unix}:F> (\\\`<t:${unix}:F>\\\`)`);
    }
};