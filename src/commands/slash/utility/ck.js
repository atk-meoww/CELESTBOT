'use strict';

const {
  EmbedBuilder,
  SlashCommandBuilder
} = require('discord.js');
const fs = require('fs');
const crypto = require('crypto');
const axios = require('axios');
module.exports = {
  name: 'ck',
  aliases: ['ck'],
  enabled: true,
  description: 'ck.ck_16',
  category: 'Utility',
  usage: 'ck.ck_17',
  prefixSupport: true,
  data: new SlashCommandBuilder().setName('ck').setDescription('🔍 Tìm kiếm từ khóa hoặc tính mã Hash bảo mật của file (txt, py, js...)').addAttachmentOption(o => o.setName('file').setDescription('Vui lòng đính kèm một tệp tin').setRequired(true)).addStringOption(o => o.setName('keyword').setDescription('Từ khóa tìm kiếm trong file (tùy chọn)').setRequired(false)),
  cooldown: 5,
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const author = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    let attachment = null;
    let keyword = '';
    if (isSlash) {
      attachment = interactionOrMessage.options.getAttachment('file');
      keyword = interactionOrMessage.options.getString('keyword') || '';
    } else {
      attachment = interactionOrMessage.attachments?.first();
      keyword = args.join(' ') || '';
    }
    if (!attachment) {
      return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "ck.ck_21")).setFooter({
          text: i18n.get(lang, "ck.ck_22")
        })]
      });
    }
    if (!isSlash) {
      interactionOrMessage.delete().catch(() => {});
    }
    const loadEmbed = new EmbedBuilder().setColor(0x7B2FBE).setTitle(i18n.get(lang, "ck.ck_23")).setDescription(i18n.get(lang, "ck.ck_24") + attachment.name + '** (' + (attachment.size / 1024).toFixed(1) + ' KB)...').setFooter({
      text: i18n.get(lang, "ck.ck_25")
    });
    let waitMsg;
    if (isSlash) {
      await interactionOrMessage.reply({
        embeds: [loadEmbed]
      });
    } else {
      waitMsg = await interactionOrMessage.channel.send({
        embeds: [loadEmbed]
      });
    }
    const editReply = async payload => {
      if (isSlash) await interactionOrMessage.editReply(payload);else await waitMsg.edit(payload);
    };
    const ext = attachment.name.split('.').pop().toLowerCase();
    const isJar = ext === 'jar' || ext === 'zip';
    if (isJar) {
      return editReply({
        content: null,
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "ck.ck_26"))]
      });
    }
    if (keyword) {
      try {
        const {
          scanFile
        } = require('../../../utils/fileScanner');
        const {
          results,
          totalLines
        } = await scanFile(attachment.url, keyword);
        const embed = new EmbedBuilder().setColor(0x7B2FBE).setTitle(i18n.get(lang, "ck.ck_27") + attachment.name).setDescription(i18n.get(lang, "ck.ck_28", {
          param0: keyword,
          param1: totalLines,
          param2: results.length
        })).setFooter({
          text: i18n.get(lang, "ck.ck_29") + author.username,
          iconURL: author.displayAvatarURL()
        }).setTimestamp();
        if (results.length === 0) {
          embed.addFields({
            name: i18n.get(lang, "ck.ck_30"),
            value: i18n.get(lang, "ck.ck_31")
          });
        } else {
          const displayResults = results.slice(0, 3);
          for (let i = 0; i < displayResults.length; i++) {
            const r = displayResults[i];
            const ctxStr = r.context.map(l => (l.n === r.lineNumber ? '> ' : '  ') + l.n + ' | ' + l.l).join('\n');
            embed.addFields({
              name: i18n.get(lang, "ck.ck_32") + r.lineNumber,
              value: '```js\n' + ctxStr + '\n```'
            });
          }
          if (results.length > 3) {
            embed.addFields({
              name: '...',
              value: i18n.get(lang, "ck.ck_33") + (results.length - 3) + i18n.get(lang, "ck.ck_34")
            });
          }
        }
        await editReply({
          content: null,
          embeds: [embed]
        });
      } catch (err) {
        await editReply({
          content: null,
          embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "ck.ck_35") + err.message)]
        });
      }
      return;
    }
    try {
      const response = await axios({
        url: attachment.url,
        method: 'GET',
        responseType: 'arraybuffer',
        timeout: 30000
      });
      const buffer = Buffer.from(response.data);
      const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');
      const md5 = crypto.createHash('md5').update(buffer).digest('hex');
      const sha1 = crypto.createHash('sha1').update(buffer).digest('hex');
      const embed = new EmbedBuilder().setColor(0x3498DB).setTitle('🔑 Hash — ' + attachment.name).setDescription(i18n.get(lang, "ck.ck_36") + (attachment.size / 1024).toFixed(2) + i18n.get(lang, "ck.ck_37") + ext + '`').addFields({
        name: 'SHA-256',
        value: '```' + sha256 + '```',
        inline: false
      }, {
        name: 'SHA-1',
        value: '```' + sha1 + '```',
        inline: false
      }, {
        name: 'MD5',
        value: '```' + md5 + '```',
        inline: false
      }).setFooter({
        text: i18n.get(lang, "ck.ck_38") + author.username,
        iconURL: author.displayAvatarURL()
      }).setTimestamp();
      await editReply({
        content: null,
        embeds: [embed]
      });
    } catch (err) {
      await editReply({
        content: null,
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "ck.ck_39") + err.message)]
      });
    }
  }
};