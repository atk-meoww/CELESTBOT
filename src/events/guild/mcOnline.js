const { status } = require('minecraft-server-util');
const { EmbedBuilder, AttachmentBuilder } = require('discord.js'); 

module.exports = {
    name: 'messageCreate',
    async execute(client, message) {
        if (message.author.bot) return;
        const content = message.content.toLowerCase().trim();
        if (content !== "!online" && content !== "online") return;

        const SERVER_IP = process.env.MC_SERVER_IP || "stelamc.xyz";
        const SERVER_PORT = parseInt(process.env.MC_SERVER_PORT) || 25565;

        const loadingMsg = await message.reply("📡 **Đang kết nối tới server...**");

        status(SERVER_IP, SERVER_PORT, { timeout: 5000 })
            .then(async (response) => {
                let iconFile = null;
                let thumbnailUrl = "https://i.imgur.com/3f3I3hQ.png";
                
                if (response.favicon) {
                    const buffer = Buffer.from(response.favicon.split(",")[1], "base64");
                    iconFile = new AttachmentBuilder(buffer, { name: "icon.png" });
                    thumbnailUrl = "attachment://icon.png";
                }
                
                const cleanMotd = response.motd.clean.replace(/```/g, '');

                const embed = new EmbedBuilder()
                    .setColor('#2FF200')
                    .setTitle(`Server Status: ${SERVER_IP}`)
                    .setThumbnail(thumbnailUrl) 
                    .addFields(
                        { name: '🟢 Trạng Thái', value: 'Online', inline: true },
                        { name: '👥 Online', value: `${response.players.online}/${response.players.max}`, inline: true },
                        { name: '⏱️ Độ trễ', value: `${response.roundTripLatency}ms`, inline: true },
                        { name: '🔧 Version', value: response.version.name || "Unknown", inline: true },
                        { name: '📝 MOTD', value: `\`\`\`text\n${cleanMotd}\n\`\`\``, inline: false }
                    )
                    .setTimestamp()
                    .setFooter({ text: 'Powered by Noctis MC', iconURL: client.user.displayAvatarURL() });

                const filesToSend = iconFile ? [iconFile] : [];

                await loadingMsg.edit({ 
                    content: null,
                    embeds: [embed],
                    files: filesToSend 
                });
            })
            .catch(async (error) => {
                console.error(error);
                const embed = new EmbedBuilder()
                    .setColor('#FF0000')
                    .setTitle(`Server Status: ${SERVER_IP}`)
                    .setDescription(`🔴 **Không thể kết nối!**\nLỗi: \`${error.message}\``);
                await loadingMsg.edit({ content: null, embeds: [embed] });
            });
    }
};
