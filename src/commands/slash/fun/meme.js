const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('meme')
        .setDescription('Get a random meme'),
    category: 'Fun',
    async execute(interaction, client) {
        await interaction.deferReply();
        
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

            await interaction.editReply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            await interaction.editReply("Đã có lỗi xảy ra khi tải meme. Vui lòng thử lại sau.");
        }
    }
};
