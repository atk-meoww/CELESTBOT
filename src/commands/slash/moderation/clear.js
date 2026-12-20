'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits
} = require('discord.js');
const {
  getMember,
  sendLog
} = require('../../../handlers/utils');
const ModLog = require('../../../models/ModLog');

module.exports = {
  name: 'clear',
  aliases: ['purge', 'delete'],
  description: 'clear.clear_1391',
  category: 'Moderation',
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('clear')
    .setDescription('Xóa số lượng tin nhắn trong kênh')
    .addIntegerOption(o => o.setName('amount').setDescription('Số lượng tin nhắn (1-500)').setRequired(true).setMinValue(1).setMaxValue(500))
    .addUserOption(o => o.setName('user').setDescription('Chỉ xóa tin nhắn của user này'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .setDMPermission(false),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const actor = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    const channel = interactionOrMessage.channel;
    
    let amount, targetMember;
    
    if (isSlash) {
      amount = interactionOrMessage.options.getInteger('amount');
      targetMember = interactionOrMessage.options.getMember('user');
    } else {
      amount = parseInt(args[0]);
      if (isNaN(amount) || amount < 1 || amount > 500) return interactionOrMessage.reply(i18n.get(lang, "clear.clear_1395").replace('100', '500'));
      targetMember = args[1] ? await getMember(interactionOrMessage.guild, args[1]) : null;
    }
    
    if (isSlash) await interactionOrMessage.deferReply({
      flags: 64
    });
    
    try {
      let totalDeleted = 0;
      let lastId = null;
      let toDeleteAll = [];
      let currentFetches = 0;
      
      while (currentFetches < amount) {
        const fetchLimit = Math.min(amount - currentFetches, 100);
        const options = { limit: fetchLimit };
        if (lastId) options.before = lastId;
        
        const messages = await channel.messages.fetch(options);
        if (messages.size === 0) break;
        
        lastId = messages.last().id;
        currentFetches += messages.size;
        
        let validMsg = [...messages.values()];
        if (targetMember) validMsg = validMsg.filter(m => m.author.id === targetMember.id);
        const cutoff = Date.now() - 14 * 24 * 60 * 60 * 1000;
        validMsg = validMsg.filter(m => m.createdTimestamp >= cutoff);
        
        toDeleteAll.push(...validMsg);
      }

      if (!toDeleteAll.length) {
        const noMsgEmbed = new EmbedBuilder().setColor('#FF4757').setDescription(i18n.get(lang, "clear.clear_1396")).setFooter({
          text: i18n.get(lang, "clear.clear_1397")
        });
        return isSlash ? interactionOrMessage.editReply({
          embeds: [noMsgEmbed]
        }) : interactionOrMessage.reply({
          embeds: [noMsgEmbed]
        });
      }

      for (let i = 0; i < toDeleteAll.length; i += 100) {
        const chunk = toDeleteAll.slice(i, i + 100);
        const deleted = await channel.bulkDelete(chunk, true);
        totalDeleted += deleted.size;
      }

      await ModLog.create({
        guildId: interactionOrMessage.guild.id,
        userId: targetMember?.id || 'all',
        moderatorId: actor.id,
        action: 'CLEAR',
        reason: i18n.get(lang, "clear.clear_1398", {
          param0: totalDeleted
        })
      });
      
      const embed = new EmbedBuilder()
      .setColor('#F1C40F')
      .setDescription(`Đã clear kênh này\n\nBởi: ${actor}`);
      
      if (isSlash) {
        await interactionOrMessage.editReply({
          embeds: [embed]
        });
      } else {
        const msg = await channel.send({
          embeds: [embed]
        });
        setTimeout(() => msg.delete().catch(() => {}), 3000);
      }
    } catch (err) {
      const errMsg = {
        embeds: [new EmbedBuilder().setColor('#FF4757').setDescription(i18n.get(lang, "clear.clear_1401", {
          param0: err.message
        })).setFooter({
          text: i18n.get(lang, "clear.clear_1402")
        })]
      };
      isSlash ? interactionOrMessage.editReply(errMsg) : interactionOrMessage.reply(errMsg);
    }
  }
};