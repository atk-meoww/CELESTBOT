'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  AttachmentBuilder
} = require('discord.js');
const {
  status
} = require('minecraft-server-util');
module.exports = {
  name: 'online',
  aliases: ['mcstatus', 'server'],
  description: 'online.online_1234',
  category: 'Minecraft',
  cooldown: 10,
  data: new SlashCommandBuilder().setName('online').setDescription('Kiểm tra trạng thái server Minecraft Stela SMP'),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const SERVER_IP = process.env.MC_SERVER_IP || 'stelamc.xyz';
    const SERVER_PORT = parseInt(process.env.MC_SERVER_PORT || '25565');
    let loadingMsg;
    if (isSlash) {
      await interactionOrMessage.reply({
        content: i18n.get(lang, "online.online_1236")
      });
    } else {
      loadingMsg = await interactionOrMessage.reply({
        content: i18n.get(lang, "online.online_1237")
      });
    }
    let response;
    let isFallback = false;
    try {
      try {
        response = await status(SERVER_IP, SERVER_PORT, {
          timeout: 5000
        });
      } catch (directError) {
        const axios = require('axios');
        const fallbackRes = await axios.get(`https://api.mcsrvstat.us/3/${SERVER_IP}`);
        if (!fallbackRes.data.online) throw new Error('Server is offline (Fallback API)');
        response = {
          players: fallbackRes.data.players || {
            online: 0,
            max: 0
          },
          roundTripLatency: fallbackRes.data.debug?.ping ? 'N/A' : 'N/A',
          version: {
            name: fallbackRes.data.version?.name_clean || fallbackRes.data.version?.name || 'Unknown'
          },
          motd: {
            clean: fallbackRes.data.motd?.clean?.join('\n') || ''
          },
          favicon: fallbackRes.data.icon || null
        };
        isFallback = true;
      }
      let iconFile = null;
      let thumbnailUrl = 'https://i.imgur.com/3f3I3hQ.png';
      if (response.favicon) {
        const base64Data = response.favicon.split(',')[1];
        if (base64Data) {
          const buffer = Buffer.from(base64Data, 'base64');
          iconFile = new AttachmentBuilder(buffer, {
            name: 'icon.png'
          });
          thumbnailUrl = 'attachment://icon.png';
        }
      }
      const embed = new EmbedBuilder().setColor('#2FF200').setTitle(`🟢 Server Status: ${SERVER_IP}`).setThumbnail(thumbnailUrl).addFields({
        name: i18n.get(lang, "online.online_1238"),
        value: 'Online',
        inline: true
      }, {
        name: '👥 Online',
        value: `${response.players.online}/${response.players.max}`,
        inline: true
      }, {
        name: i18n.get(lang, "online.online_1239"),
        value: isFallback ? 'API Caching' : `${response.roundTripLatency}ms`,
        inline: true
      }, {
        name: '🔧 Version',
        value: response.version.name || 'Unknown',
        inline: true
      }, {
        name: '📝 MOTD',
        value: `\`\`\`${response.motd.clean}\`\`\``,
        inline: false
      }).setTimestamp().setFooter({
        text: i18n.get(lang, "online.online_1240"),
        iconURL: client.user.displayAvatarURL()
      });
      const filesToSend = iconFile ? [iconFile] : [];
      const payload = {
        content: null,
        embeds: [embed],
        files: filesToSend
      };
      if (isSlash) {
        await interactionOrMessage.editReply(payload);
      } else {
        await loadingMsg.edit(payload).catch(() => {});
      }
    } catch (error) {
      const embed = new EmbedBuilder().setColor('#FF0000').setTitle(`🔴 Server Status: ${SERVER_IP}`).setDescription(i18n.get(lang, "online.online_1241", {
        param0: error.message
      })).setTimestamp().setFooter({
        text: i18n.get(lang, "online.online_1242")
      });
      if (isSlash) {
        await interactionOrMessage.editReply({
          content: null,
          embeds: [embed]
        }).catch(() => {});
      } else {
        await loadingMsg.edit({
          content: null,
          embeds: [embed]
        }).catch(() => {});
      }
    }
  }
};