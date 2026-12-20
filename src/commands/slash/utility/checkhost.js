'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
const axios = require('axios');
module.exports = {
  name: 'check-host',
  aliases: ['checkhost', 'ch'],
  description: 'checkhost.checkhost_1',
  category: 'Utility',
  cooldown: 15,
  data: new SlashCommandBuilder().setName('check-host').setDescription('Kiểm tra trạng thái của một trang web từ nhiều vị trí trên thế giới.').addStringOption(o => o.setName('url').setDescription('URL hoặc domain cần kiểm tra (VD: google.com)').setRequired(true)),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const author = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    let target = isSlash ? interactionOrMessage.options.getString('url') : args.join(' ');
    if (!target) {
      const embed = new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "checkhost.checkhost_4")).setFooter({
        text: i18n.get(lang, "checkhost.checkhost_5")
      });
      return isSlash ? interactionOrMessage.reply({
        embeds: [embed],
        flags: 64
      }) : interactionOrMessage.reply({
        embeds: [embed]
      });
    }
    if (!target.startsWith('http://') && !target.startsWith('https://')) {
      target = 'https://' + target;
    }
    const loadEmbed = new EmbedBuilder().setColor(0x7B2FBE).setDescription(i18n.get(lang, "checkhost.checkhost_6", {
      param0: target
    }));
    let msg;
    if (isSlash) {
      await interactionOrMessage.reply({
        embeds: [loadEmbed]
      });
    } else {
      msg = await interactionOrMessage.reply({
        embeds: [loadEmbed]
      });
    }
    try {
      const checkRes = await axios.get(`https://check-host.net/check-http`, {
        params: {
          host: target,
          max_nodes: 10
        },
        headers: {
          'Accept': 'application/json'
        },
        timeout: 10000
      });
      const requestId = checkRes.data.request_id;
      const nodes = checkRes.data.nodes;
      if (!requestId || !nodes) throw new Error(i18n.get(lang, "checkhost.checkhost_7"));
      await new Promise(r => setTimeout(r, 4000));
      const resultRes = await axios.get(`https://check-host.net/check-result/${requestId}`, {
        headers: {
          'Accept': 'application/json'
        },
        timeout: 10000
      });
      const results = resultRes.data;
      const locationFlags = {
        'us': '🇺🇸',
        'de': '🇩🇪',
        'fr': '🇫🇷',
        'gb': '🇬🇧',
        'nl': '🇳🇱',
        'ru': '🇷🇺',
        'jp': '🇯🇵',
        'sg': '🇸🇬',
        'au': '🇦🇺',
        'br': '🇧🇷',
        'ca': '🇨🇦',
        'in': '🇮🇳',
        'it': '🇮🇹',
        'tr': '🇹🇷',
        'ua': '🇺🇦',
        'pl': '🇵🇱',
        'fi': '🇫🇮',
        'ch': '🇨🇭',
        'at': '🇦🇹',
        'se': '🇸🇪',
        'hk': '🇭🇰',
        'kr': '🇰🇷',
        'tw': '🇹🇼',
        'vn': '🇻🇳',
        'th': '🇹🇭',
        'id': '🇮🇩',
        'bg': '🇧🇬',
        'cz': '🇨🇿',
        'md': '🇲🇩',
        'lt': '🇱🇹',
        'lv': '🇱🇻',
        'kz': '🇰🇿',
        'il': '🇮🇱',
        'za': '🇿🇦',
        'cl': '🇨🇱'
      };
      let onlineCount = 0;
      let offlineCount = 0;
      const lines = [];
      for (const [nodeId, nodeInfo] of Object.entries(nodes)) {
        const result = results[nodeId];
        const country = nodeId.split('.')[0] || '';
        const flag = locationFlags[country] || '🌐';
        const loc = (nodeInfo[1] || nodeInfo[0] || country).toString();
        if (!result || result === null || Array.isArray(result) && result.length === 0) {
          lines.push(i18n.get(lang, "checkhost.checkhost_8", {
            param0: flag,
            param1: loc
          }));
          continue;
        }
        const data = Array.isArray(result) ? result[0] : result;
        if (data && Array.isArray(data)) {
          const [ok, responseTime, statusMsg, statusCode] = data;
          if (ok === 1 || statusCode) {
            onlineCount++;
            const time = responseTime ? `${(responseTime * 1000).toFixed(0)}ms` : 'N/A';
            const code = statusCode || '???';
            lines.push(`${flag} **${loc}** — ✅ \`${code}\` · ${time}`);
          } else {
            offlineCount++;
            lines.push(i18n.get(lang, "checkhost.checkhost_9", {
              param0: flag,
              param1: loc
            }));
          }
        } else {
          offlineCount++;
          lines.push(i18n.get(lang, "checkhost.checkhost_10", {
            param0: flag,
            param1: loc
          }));
        }
      }
      const total = onlineCount + offlineCount;
      const percent = total > 0 ? Math.round(onlineCount / total * 100) : 0;
      const statusColor = percent >= 80 ? 0x00D26A : percent >= 50 ? 0xFFA502 : 0xFF4757;
      const embed = new EmbedBuilder().setColor(statusColor).setTitle(`🌐 Check Host — ${target}`).setDescription(i18n.get(lang, "checkhost.checkhost_11", {
        param0: percent >= 80 ? '✅ Online' : percent >= 50 ? i18n.get(lang, "checkhost.checkhost_2119") : '❌ Offline',
        param1: percent
      }) + i18n.get(lang, "checkhost.checkhost_12", {
        param0: onlineCount,
        param1: total
      }) + lines.join('\n')).setFooter({
        text: i18n.get(lang, "checkhost.checkhost_13", {
          param0: author.username
        }),
        iconURL: author.displayAvatarURL()
      }).setTimestamp();
      if (isSlash) {
        await interactionOrMessage.editReply({
          embeds: [embed]
        });
      } else {
        await msg.edit({
          embeds: [embed]
        });
      }
    } catch (err) {
      const errEmbed = new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "checkhost.checkhost_14", {
        param0: err.message
      })).setFooter({
        text: i18n.get(lang, "checkhost.checkhost_15")
      });
      if (isSlash) {
        await interactionOrMessage.editReply({
          embeds: [errEmbed]
        });
      } else {
        await msg.edit({
          embeds: [errEmbed]
        });
      }
    }
  }
};