'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  AttachmentBuilder
} = require('discord.js');
const {
  status,
  statusBedrock
} = require('minecraft-server-util');
const https = require('https');
const http = require('http');
const dns = require('dns');
function ipLookup(ip) {
  return new Promise(resolve => {
    const url = 'http://ip-api.com/json/' + ip + '?fields=status,country,regionName,city,isp,as,query';
    http.get(url, {
      timeout: 5000
    }, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch {
          resolve(null);
        }
      });
    }).on('error', () => resolve(null));
  });
}
function resolveIp(hostname) {
  return new Promise(resolve => {
    dns.lookup(hostname, (err, address) => {
      if (err) resolve(null);else resolve(address);
    });
  });
}
const COUNTRY_FLAGS = {
  'vietnam': '🇻🇳',
  'viet nam': '🇻🇳',
  'united states': '🇺🇸',
  'usa': '🇺🇸',
  'germany': '🇩🇪',
  'france': '🇫🇷',
  'japan': '🇯🇵',
  'singapore': '🇸🇬',
  'united kingdom': '🇬🇧',
  'canada': '🇨🇦',
  'australia': '🇦🇺',
  'south korea': '🇰🇷',
  'china': '🇨🇳',
  'india': '🇮🇳',
  'brazil': '🇧🇷',
  'russia': '🇷🇺',
  'netherlands': '🇳🇱',
  'the netherlands': '🇳🇱',
  'sweden': '🇸🇪',
  'finland': '🇫🇮',
  'poland': '🇵🇱',
  'italy': '🇮🇹',
  'spain': '🇪🇸',
  'thailand': '🇹🇭',
  'indonesia': '🇮🇩',
  'malaysia': '🇲🇾',
  'philippines': '🇵🇭',
  'taiwan': '🇹🇼',
  'hong kong': '🇭🇰',
  'mexico': '🇲🇽',
  'argentina': '🇦🇷',
  'chile': '🇨🇱',
  'turkey': '🇹🇷',
  'ukraine': '🇺🇦',
  'romania': '🇷🇴',
  'czech republic': '🇨🇿',
  'czechia': '🇨🇿',
  'switzerland': '🇨🇭',
  'austria': '🇦🇹',
  'norway': '🇳🇴',
  'denmark': '🇩🇰',
  'ireland': '🇮🇪',
  'portugal': '🇵🇹',
  'belgium': '🇧🇪',
  'south africa': '🇿🇦',
  'new zealand': '🇳🇿',
  'israel': '🇮🇱',
  'egypt': '🇪🇬',
  'colombia': '🇨🇴',
  'peru': '🇵🇪',
  'bangladesh': '🇧🇩',
  'pakistan': '🇵🇰'
};
function getFlag(country) {
  if (!country) return '🌐';
  const lower = country.toLowerCase();
  return COUNTRY_FLAGS[lower] || '🏳️';
}
module.exports = {
  name: 'mcserver',
  aliases: ['mcserver', 'mcs', 'mccheck'],
  description: 'mcserver.mcserver_1210',
  category: 'Minecraft',
  cooldown: 10,
  data: new SlashCommandBuilder().setName('mcserver').setDescription('Kiểm tra thông tin chi tiết của máy chủ Minecraft.').addStringOption(o => o.setName('address').setDescription('IP hoặc domain của server (VD: hypixel.net)').setRequired(true)).addStringOption(o => o.setName('edition').setDescription('Phiên bản (mặc định: java)').setRequired(false).addChoices({
    name: 'Java Edition',
    value: 'java'
  }, {
    name: 'Bedrock Edition',
    value: 'bedrock'
  })),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const author = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    let serverAddress, edition;
    if (isSlash) {
      serverAddress = interactionOrMessage.options.getString('address');
      edition = interactionOrMessage.options.getString('edition') || 'java';
    } else {
      serverAddress = args[0];
      edition = (args[1] || 'java').toLowerCase();
    }
    if (!serverAddress) {
      const embed = new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "mcserver.mcserver_1214")).setFooter({
        text: i18n.get(lang, "mcserver.mcserver_1215")
      });
      return isSlash ? interactionOrMessage.reply({
        embeds: [embed],
        flags: 64
      }) : interactionOrMessage.reply({
        embeds: [embed]
      });
    }
    let serverIp = serverAddress;
    let serverPort = null;
    if (serverAddress.includes(':')) {
      const parts = serverAddress.split(':');
      serverIp = parts[0];
      serverPort = parseInt(parts[1]);
    }
    if (!serverPort) serverPort = edition === 'bedrock' ? 19132 : 25565;
    const loadEmbed = new EmbedBuilder().setColor(0x5865F2).setDescription(i18n.get(lang, "mcserver.mcserver_1216", {
      param0: serverIp
    })).setFooter({
      text: i18n.get(lang, "mcserver.mcserver_1217")
    });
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
      let response;
      if (edition === 'bedrock') {
        response = await statusBedrock(serverIp, serverPort, {
          timeout: 8000
        });
      } else {
        response = await status(serverIp, serverPort, {
          timeout: 8000
        });
      }
      const resolvedIp = await resolveIp(serverIp);
      const geo = resolvedIp ? await ipLookup(resolvedIp) : await ipLookup(serverIp);
      let iconFile = null;
      let thumbnailUrl = null;
      if (response.favicon) {
        try {
          const base64Data = response.favicon.split(',')[1];
          if (base64Data) {
            const buffer = Buffer.from(base64Data, 'base64');
            iconFile = new AttachmentBuilder(buffer, {
              name: 'server_icon.png'
            });
            thumbnailUrl = 'attachment://server_icon.png';
          }
        } catch {}
      }
      let motdText = '';
      if (response.motd) {
        motdText = response.motd.clean || response.motd.toString() || '';
      } else if (response.description) {
        motdText = typeof response.description === 'string' ? response.description : '';
      }
      const latency = response.roundTripLatency ?? '?';
      const online = response.players?.online ?? '?';
      const max = response.players?.max ?? '?';
      const playerPercent = typeof online === 'number' && typeof max === 'number' && max > 0 ? Math.round(online / max * 100) + '%' : '';
      const versionName = response.version?.name || response.version || 'Unknown';
      const versionProto = response.version?.protocol;
      let software = versionName;
      const softwareMatch = versionName.match(/(Paper|Spigot|Bukkit|Purpur|Leaf|Velocity|BungeeCord|Waterfall|Folia|Pufferfish|Airplane|Tuinity)/i);
      if (softwareMatch) {
        software = softwareMatch[1] + (versionProto ? ' [proto ' + versionProto + ']' : '');
      } else {
        software = versionName + (versionProto ? ' [proto ' + versionProto + ']' : '');
      }
      const connectIp = (resolvedIp || serverIp) + ':' + serverPort;
      const latencyStr = latency + 'ms';
      const playersStr = online + '/' + max + (playerPercent ? ' (' + playerPercent + ')' : '');
      const versionNum = versionName.match(/(\d+\.\d+(?:\.\d+)?)/);
      const versionClean = versionNum ? versionNum[1] : versionName;
      let desc = '';
      desc += i18n.get(lang, "mcserver.mcserver_1218") + connectIp + '`\n';
      desc += i18n.get(lang, "mcserver.mcserver_1219") + latencyStr + '\n';
      desc += i18n.get(lang, "mcserver.mcserver_1220") + playersStr + '`\n';
      desc += i18n.get(lang, "mcserver.mcserver_1221") + versionClean + '`\n';
      desc += i18n.get(lang, "mcserver.mcserver_1222") + software + '\n';
      if (geo && geo.status === 'success') {
        const flag = getFlag(geo.country);
        const location = [geo.country, geo.regionName, geo.city].filter(Boolean).join(' — ');
        desc += i18n.get(lang, "mcserver.mcserver_1223") + flag + ' ' + location + '\n';
        if (geo.isp || geo.as) {
          const asPart = geo.as ? ' (' + geo.as + ')' : '';
          desc += i18n.get(lang, "mcserver.mcserver_1224") + (geo.isp || '') + asPart + '\n';
        }
      }
      if (motdText.trim()) {
        desc += '\n```\n' + motdText.substring(0, 250) + '\n```';
      }
      const embed = new EmbedBuilder().setColor(0x00D26A).setTitle('✅ Online — ' + serverIp).setDescription(desc);
      if (thumbnailUrl) embed.setThumbnail(thumbnailUrl);
      if (response.players?.sample && response.players.sample.length > 0) {
        const playerList = response.players.sample.slice(0, 20).map(p => '`' + p.name + '`').join(', ');
        embed.addFields({
          name: i18n.get(lang, "mcserver.mcserver_1225"),
          value: playerList.substring(0, 1024),
          inline: false
        });
      }
      embed.setFooter({
        text: i18n.get(lang, "mcserver.mcserver_1226") + author.username,
        iconURL: author.displayAvatarURL()
      });
      embed.setTimestamp();
      const payload = {
        embeds: [embed],
        files: iconFile ? [iconFile] : []
      };
      if (isSlash) await interactionOrMessage.editReply(payload);else await msg.edit(payload);
    } catch (err) {
      const resolvedIp = await resolveIp(serverIp).catch(() => null);
      const geo = resolvedIp ? await ipLookup(resolvedIp) : await ipLookup(serverIp);
      let desc = i18n.get(lang, "mcserver.mcserver_1227") + serverIp + ':' + serverPort + '`\n';
      desc += '> **Edition:** ' + (edition === 'bedrock' ? 'Bedrock' : 'Java') + '\n';
      if (geo && geo.status === 'success') {
        const flag = getFlag(geo.country);
        desc += i18n.get(lang, "mcserver.mcserver_1228") + flag + ' ' + [geo.country, geo.regionName].filter(Boolean).join(' — ') + '\n';
      }
      desc += '\n';
      desc += i18n.get(lang, "mcserver.mcserver_1229");
      desc += i18n.get(lang, "mcserver.mcserver_1230");
      desc += i18n.get(lang, "mcserver.mcserver_1231");
      desc += i18n.get(lang, "mcserver.mcserver_1232") + err.message.substring(0, 200) + '`';
      const embed = new EmbedBuilder().setColor(0xFF4757).setTitle('❌ Offline — ' + serverIp).setDescription(desc).setFooter({
        text: i18n.get(lang, "mcserver.mcserver_1233") + author.username,
        iconURL: author.displayAvatarURL()
      }).setTimestamp();
      if (isSlash) await interactionOrMessage.editReply({
        embeds: [embed]
      });else await msg.edit({
        embeds: [embed]
      });
    }
  }
};