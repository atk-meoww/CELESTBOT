const figlet = require('figlet');

module.exports = {
    name: 'ascii',
    description: 'Convert text to ASCII art',
    category: 'Fun',
    async run(client, message, args) {
        if (!args.length) return message.reply("Vui lòng nhập văn bản cần chuyển đổi!");
        
        const text = args.join(' ');
        if (text.length > 20) {
            return message.reply('Text quá dài! Vui lòng nhập tối đa 20 ký tự.');
        }

        figlet(text, function(err, data) {
            if (err) {
                console.error(err);
                return message.reply('Đã có lỗi xảy ra!');
            }
            message.reply(`\`\`\`\n${data}\n\`\`\``);
        });
    }
};
