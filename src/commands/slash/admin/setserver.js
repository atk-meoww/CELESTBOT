'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
const {
  isAdmin
} = require('../../../handlers/utils');
module.exports = {
  name: 'setserver',
  aliases: ['setserver', 'mcconfig'],
  description: 'setserver.setserver_211',
  category: 'Admin',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('setserver').setDescription('Quản lý thông tin server Minecraft').addSubcommand(s => s.setName('set').setDescription('🟢 Cập nhật thông tin server MC').addStringOption(o => o.setName('ip').setDescription('IP server').setRequired(true)).addIntegerOption(o => o.setName('port').setDescription('Port (mặc định 25565)').setRequired(false)).addStringOption(o => o.setName('description').setDescription('Mô tả server').setRequired(false)).addStringOption(o => o.setName('banner').setDescription('URL banner server').setRequired(false))).addSubcommand(s => s.setName('info').setDescription('ℹ️ Xem thông tin server đã cấu hình')).addSubcommand(s => s.setName('show').setDescription('🖼️ Gửi banner server vào kênh')).addSubcommand(s => s.setName('clear').setDescription('🗑️ Xóa thông tin server MC')),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const actor = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    if (!isAdmin(actor.id)) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "setserver.setserver_219")).setFooter({
          text: i18n.get(lang, "setserver.setserver_220")
        })],
        flags: 64
      });
    }
    if (!client._mcConfig) client._mcConfig = new Map();
    const guildId = interactionOrMessage.guild.id;
    const sub = isSlash ? interactionOrMessage.options.getSubcommand() : (args[0] || 'info').toLowerCase();
    if (sub === 'set') {
      let ip, port, description, banner;
      if (isSlash) {
        ip = interactionOrMessage.options.getString('ip');
        port = interactionOrMessage.options.getInteger('port') || 25565;
        description = interactionOrMessage.options.getString('description') || '';
        banner = interactionOrMessage.options.getString('banner') || '';
      } else {
        ip = args[1];
        port = parseInt(args[2]) || 25565;
        description = args.slice(3).join(' ') || '';
        banner = '';
      }
      if (!ip) return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "setserver.setserver_221"))]
      });
      client._mcConfig.set(guildId, {
        ip,
        port,
        description,
        banner,
        updatedBy: actor.id,
        updatedAt: new Date()
      });
      const embed = new EmbedBuilder().setColor(0x00D26A).setTitle(i18n.get(lang, "setserver.setserver_222")).addFields({
        name: '🌐 IP',
        value: '`' + ip + ':' + port + '`',
        inline: true
      }, {
        name: i18n.get(lang, "setserver.setserver_223"),
        value: description || 'N/A',
        inline: true
      }).setFooter({
        text: i18n.get(lang, "setserver.setserver_224")
      }).setTimestamp();
      if (banner) embed.setImage(banner);
      return interactionOrMessage.reply({
        embeds: [embed]
      });
    }
    if (sub === 'info') {
      const config = client._mcConfig.get(guildId);
      if (!config) return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0xFFA502).setDescription(i18n.get(lang, "setserver.setserver_225")).setFooter({
          text: i18n.get(lang, "setserver.setserver_226")
        })]
      });
      const embed = new EmbedBuilder().setColor(0x3498DB).setTitle(i18n.get(lang, "setserver.setserver_227")).addFields({
        name: '🌐 IP',
        value: '`' + config.ip + ':' + config.port + '`',
        inline: true
      }, {
        name: i18n.get(lang, "setserver.setserver_228"),
        value: config.description || 'N/A',
        inline: true
      }, {
        name: i18n.get(lang, "setserver.setserver_229"),
        value: '<@' + config.updatedBy + '>',
        inline: true
      }, {
        name: i18n.get(lang, "setserver.setserver_230"),
        value: '<t:' + Math.floor(config.updatedAt.getTime() / 1000) + ':f>',
        inline: true
      }).setFooter({
        text: i18n.get(lang, "setserver.setserver_231")
      }).setTimestamp();
      if (config.banner) embed.setImage(config.banner);
      return interactionOrMessage.reply({
        embeds: [embed]
      });
    }
    if (sub === 'show') {
      const config = client._mcConfig.get(guildId);
      if (!config) return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0xFFA502).setDescription(i18n.get(lang, "setserver.setserver_232"))]
      });
      const embed = new EmbedBuilder().setColor(0x00D26A).setTitle('🎮 ' + (config.description || 'Minecraft Server')).setDescription('**IP:** `' + config.ip + ':' + config.port + i18n.get(lang, "setserver.setserver_233")).setFooter({
        text: i18n.get(lang, "setserver.setserver_234")
      }).setTimestamp();
      if (config.banner) embed.setImage(config.banner);
      return interactionOrMessage.channel.send({
        embeds: [embed]
      });
    }
    if (sub === 'clear') {
      client._mcConfig.delete(guildId);
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0x00D26A).setDescription(i18n.get(lang, "setserver.setserver_235")).setFooter({
          text: i18n.get(lang, "setserver.setserver_236")
        })]
      });
    }
  }
};