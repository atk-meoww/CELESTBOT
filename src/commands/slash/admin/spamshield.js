'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits,
  ChannelType
} = require('discord.js');
const {
  isAdmin
} = require('../../../handlers/utils');
module.exports = {
  name: 'spamshield',
  aliases: ['spamshield', 'antispam'],
  description: 'spamshield.spamshield_351',
  category: 'Admin',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('spamshield').setDescription('🛡️ Hệ thống chống spam').addSubcommand(s => s.setName('setup').setDescription('🛡️ Tự động tạo kênh honeypot và kích hoạt spam shield')).addSubcommand(s => s.setName('action').setDescription('⚡ Thiết lập hình phạt khi phát hiện spam').addStringOption(o => o.setName('punishment').setDescription('Hình phạt').setRequired(true).addChoices({
    name: 'spamshield.spamshield_356',
    value: 'mute'
  }, {
    name: '👢 Kick',
    value: 'kick'
  }, {
    name: '🔨 Ban',
    value: 'ban'
  }, {
    name: 'spamshield.spamshield_357',
    value: 'warn'
  })).addIntegerOption(o => o.setName('threshold').setDescription('Số tin nhắn spam trước khi phạt (mặc định: 5)').setRequired(false)).addIntegerOption(o => o.setName('interval').setDescription('Trong bao nhiêu giây (mặc định: 5)').setRequired(false))).addSubcommand(s => s.setName('status').setDescription('📊 Xem trạng thái cấu hình hiện tại')).setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const actor = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    const guild = interactionOrMessage.guild;
    const guildId = guild.id;
    if (!isAdmin(actor.id) && !interactionOrMessage.member?.permissions.has('ManageGuild')) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "spamshield.spamshield_361")).setFooter({
          text: i18n.get(lang, "spamshield.spamshield_362")
        })],
        flags: 64
      });
    }
    if (!client._spamShield) client._spamShield = new Map();
    const sub = isSlash ? interactionOrMessage.options.getSubcommand() : (args[0] || 'status').toLowerCase();
    if (sub === 'setup') {
      const config = client._spamShield.get(guildId) || {};
      if (config.enabled) {
        return interactionOrMessage.reply({
          embeds: [new EmbedBuilder().setColor(0xFFA502).setDescription(i18n.get(lang, "spamshield.spamshield_363"))]
        });
      }
      try {
        const honeypot = await guild.channels.create({
          name: '🍯・free-nitro',
          type: ChannelType.GuildText,
          topic: i18n.get(lang, "spamshield.spamshield_364"),
          permissionOverwrites: [{
            id: guild.id,
            allow: ['ViewChannel', 'SendMessages']
          }]
        });
        config.enabled = true;
        config.honeypotId = honeypot.id;
        config.punishment = config.punishment || 'mute';
        config.threshold = config.threshold || 5;
        config.interval = config.interval || 5;
        config.setupBy = actor.id;
        config.setupAt = new Date();
        client._spamShield.set(guildId, config);
        const embed = new EmbedBuilder().setColor(0x00D26A).setTitle(i18n.get(lang, "spamshield.spamshield_365")).setDescription(i18n.get(lang, "spamshield.spamshield_366") + honeypot.toString() + '\n' + i18n.get(lang, "spamshield.spamshield_367") + config.punishment + '\n' + i18n.get(lang, "spamshield.spamshield_368") + config.threshold + i18n.get(lang, "spamshield.spamshield_369") + config.interval + i18n.get(lang, "spamshield.spamshield_370") + i18n.get(lang, "spamshield.spamshield_371") + i18n.get(lang, "spamshield.spamshield_372")).setFooter({
          text: i18n.get(lang, "spamshield.spamshield_373")
        }).setTimestamp();
        return interactionOrMessage.reply({
          embeds: [embed]
        });
      } catch (err) {
        return interactionOrMessage.reply({
          embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "spamshield.spamshield_374") + err.message + '`')]
        });
      }
    }
    if (sub === 'action') {
      const config = client._spamShield.get(guildId) || {};
      const punishment = isSlash ? interactionOrMessage.options.getString('punishment') : args[1];
      const threshold = isSlash ? interactionOrMessage.options.getInteger('threshold') || 5 : parseInt(args[2]) || 5;
      const interval = isSlash ? interactionOrMessage.options.getInteger('interval') || 5 : parseInt(args[3]) || 5;
      if (!punishment) return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "spamshield.spamshield_375"))]
      });
      config.punishment = punishment;
      config.threshold = threshold;
      config.interval = interval;
      client._spamShield.set(guildId, config);
      const punishNames = {
        mute: '🔇 Mute',
        kick: '👢 Kick',
        ban: '🔨 Ban',
        warn: i18n.get(lang, "spamshield.spamshield_376")
      };
      const embed = new EmbedBuilder().setColor(0x00D26A).setTitle(i18n.get(lang, "spamshield.spamshield_377")).addFields({
        name: i18n.get(lang, "spamshield.spamshield_378"),
        value: punishNames[punishment] || punishment,
        inline: true
      }, {
        name: i18n.get(lang, "spamshield.spamshield_379"),
        value: threshold + i18n.get(lang, "spamshield.spamshield_380"),
        inline: true
      }, {
        name: '⏱️ Trong',
        value: interval + i18n.get(lang, "spamshield.spamshield_381"),
        inline: true
      }).setFooter({
        text: i18n.get(lang, "spamshield.spamshield_382")
      }).setTimestamp();
      return interactionOrMessage.reply({
        embeds: [embed]
      });
    }
    if (sub === 'status') {
      const config = client._spamShield.get(guildId);
      if (!config || !config.enabled) {
        return interactionOrMessage.reply({
          embeds: [new EmbedBuilder().setColor(0xFFA502).setTitle(i18n.get(lang, "spamshield.spamshield_383")).setDescription(i18n.get(lang, "spamshield.spamshield_384")).setFooter({
            text: i18n.get(lang, "spamshield.spamshield_385")
          })]
        });
      }
      const punishNames = {
        mute: '🔇 Mute',
        kick: '👢 Kick',
        ban: '🔨 Ban',
        warn: i18n.get(lang, "spamshield.spamshield_386")
      };
      const honeypot = config.honeypotId ? guild.channels.cache.get(config.honeypotId) : null;
      const embed = new EmbedBuilder().setColor(0x00D26A).setTitle(i18n.get(lang, "spamshield.spamshield_387")).setDescription(i18n.get(lang, "spamshield.spamshield_388")).addFields({
        name: '🍯 Honeypot',
        value: honeypot ? honeypot.toString() : i18n.get(lang, "spamshield.spamshield_389"),
        inline: true
      }, {
        name: i18n.get(lang, "spamshield.spamshield_390"),
        value: punishNames[config.punishment] || config.punishment,
        inline: true
      }, {
        name: i18n.get(lang, "spamshield.spamshield_391"),
        value: config.threshold + ' tin / ' + config.interval + 's',
        inline: true
      }, {
        name: i18n.get(lang, "spamshield.spamshield_392"),
        value: '<@' + config.setupBy + '>',
        inline: true
      }, {
        name: i18n.get(lang, "spamshield.spamshield_393"),
        value: '<t:' + Math.floor(config.setupAt.getTime() / 1000) + ':f>',
        inline: true
      }).setFooter({
        text: i18n.get(lang, "spamshield.spamshield_394")
      }).setTimestamp();
      return interactionOrMessage.reply({
        embeds: [embed]
      });
    }
  }
};