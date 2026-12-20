'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
module.exports = {
  name: 'verify',
  aliases: ['verify', 'xacminh2'],
  description: 'verify.verify_226',
  category: 'Utility',
  cooldown: 30,
  data: new SlashCommandBuilder().setName('verify').setDescription('✅ Xác minh boost server 1 để nhận role tại server 2').addStringOption(o => o.setName('server_id').setDescription('ID server bạn đang boost').setRequired(false)),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const actor = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    const guild = interactionOrMessage.guild;
    const boostServerId = isSlash ? interactionOrMessage.options.getString('server_id') : args[0];
    const member = await guild.members.fetch(actor.id).catch(() => null);
    if (!member) return interactionOrMessage.reply({
      embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "verify.verify_229"))]
    });
    const isBoosting = member.premiumSince !== null;
    if (isBoosting) {
      const verifyRoleId = process.env.VERIFY_BOOST_ROLE_ID || process.env.MEMBER_ROLE_ID;
      const role = verifyRoleId ? guild.roles.cache.get(verifyRoleId) : null;
      if (role && !member.roles.cache.has(role.id)) {
        try {
          await member.roles.add(role, i18n.get(lang, "verify.verify_230"));
        } catch {}
      }
      const embed = new EmbedBuilder().setColor(0xF47FFF).setTitle(i18n.get(lang, "verify.verify_231")).setDescription('**' + actor.username + i18n.get(lang, "verify.verify_232") + i18n.get(lang, "verify.verify_233") + guild.name + '**!\n' + i18n.get(lang, "verify.verify_234") + Math.floor(member.premiumSinceTimestamp / 1000) + ':R>' + (role ? i18n.get(lang, "verify.verify_235") + role.toString() : '')).setThumbnail(actor.displayAvatarURL({
        size: 256
      })).setFooter({
        text: i18n.get(lang, "verify.verify_236")
      }).setTimestamp();
      return interactionOrMessage.reply({
        embeds: [embed]
      });
    }
    if (boostServerId) {
      const otherGuild = client.guilds.cache.get(boostServerId);
      if (!otherGuild) {
        return interactionOrMessage.reply({
          embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "verify.verify_237") + boostServerId + i18n.get(lang, "verify.verify_238"))]
        });
      }
      const otherMember = await otherGuild.members.fetch(actor.id).catch(() => null);
      if (!otherMember) {
        return interactionOrMessage.reply({
          embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "verify.verify_239") + otherGuild.name + '`!')]
        });
      }
      if (otherMember.premiumSince) {
        const verifyRoleId = process.env.VERIFY_BOOST_ROLE_ID || process.env.MEMBER_ROLE_ID;
        const role = verifyRoleId ? guild.roles.cache.get(verifyRoleId) : null;
        if (role && !member.roles.cache.has(role.id)) {
          try {
            await member.roles.add(role, i18n.get(lang, "verify.verify_240") + otherGuild.name);
          } catch {}
        }
        const embed = new EmbedBuilder().setColor(0xF47FFF).setTitle(i18n.get(lang, "verify.verify_241")).setDescription('**' + actor.username + i18n.get(lang, "verify.verify_242") + i18n.get(lang, "verify.verify_243") + otherGuild.name + i18n.get(lang, "verify.verify_244") + guild.name + '**' + (role ? i18n.get(lang, "verify.verify_245") + role.toString() : '')).setThumbnail(actor.displayAvatarURL({
          size: 256
        })).setFooter({
          text: i18n.get(lang, "verify.verify_246")
        }).setTimestamp();
        return interactionOrMessage.reply({
          embeds: [embed]
        });
      } else {
        return interactionOrMessage.reply({
          embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "verify.verify_247") + otherGuild.name + '**!')]
        });
      }
    }
    const embed = new EmbedBuilder().setColor(0xFFA502).setTitle(i18n.get(lang, "verify.verify_248")).setDescription(i18n.get(lang, "verify.verify_249") + i18n.get(lang, "verify.verify_250") + i18n.get(lang, "verify.verify_251") + i18n.get(lang, "verify.verify_252") + i18n.get(lang, "verify.verify_253")).setFooter({
      text: i18n.get(lang, "verify.verify_254")
    }).setTimestamp();
    return interactionOrMessage.reply({
      embeds: [embed]
    });
  }
};