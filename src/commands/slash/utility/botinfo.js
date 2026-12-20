const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('botinfo')
        .setDescription('Hiển thị thông tin chi tiết và trang web của Bot'),
    async execute(interaction, args, client) {
        const isSlash = interaction.isChatInputCommand?.() ?? false;
        
        let replyMessage;
        if (isSlash) {
            await interaction.deferReply();
        } else {
        }
        
        const currentClient = isSlash ? interaction.client : client;
        
        const embed = new EmbedBuilder()
            .setTitle('🤖 Thông Tin Khánh Linh Bots')
            .setDescription('Hệ sinh thái Discord Bot hoàn hảo với 15 Bot chuyên biệt, giúp quản lý và phát triển cộng đồng của bạn một cách toàn diện.')
            .setColor('#9d4edd')
            .setThumbnail(currentClient.user.displayAvatarURL())
            .addFields(
                { name: '👑 Developer', value: 'atk_meow', inline: true },
                { name: '📊 Máy chủ', value: `${currentClient.guilds.cache.size}`, inline: true },
                { name: '👥 Người dùng', value: `${currentClient.users.cache.size}`, inline: true },
                { name: '🌐 Trang Web Chính Thức', value: '[https://atk-meoww.github.io/Kh-nh-Linh/](https://atk-meoww.github.io/Kh-nh-Linh/)', inline: false }
            )
            .setFooter({ text: 'Khánh Linh Bots Ecosystem', iconURL: currentClient.user.displayAvatarURL() })
            .setTimestamp();

        const row = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setLabel('Truy Cập Trang Web')
                    .setURL('https://atk-meoww.github.io/Kh-nh-Linh/')
                    .setStyle(ButtonStyle.Link),
                new ButtonBuilder()
                    .setLabel('Mời Bot Chính')
                    .setURL(`https://discord.com/api/oauth2/authorize?client_id=${currentClient.user.id}&permissions=8&scope=bot%20applications.commands`)
                    .setStyle(ButtonStyle.Link)
            );
            
        if (isSlash) {
            await interaction.editReply({ embeds: [embed], components: [row] });
        } else {
            await interaction.reply({ embeds: [embed], components: [row] });
        }
    }
};
