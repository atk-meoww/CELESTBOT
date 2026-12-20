const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'meme',
    description: 'Get a random meme',
    category: 'Fun',
    async run(client, message, args) {
        const msg = await message.reply("Đang tìm meme...");
        
        try {
            const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));
            const res = await fetch('https://meme-api.com/gimme');
            const data = await res.json();

            const embed = new EmbedBuilder()
                .setTitle(data.title || 'Random Meme')
                .setURL(data.postLink || 'https://reddit.com')
                .setImage(data.url)
                .setColor('Random')
                .setFooter({ text: `👍 ${data.ups} | r/${data.subreddit}` });

            await msg.edit({ content: null, embeds: [embed] });
        } catch (error) {
            console.error(error);
            await msg.edit("Đã có lỗi xảy ra khi tải meme. Vui lòng thử lại sau.");
        }
    }
};
