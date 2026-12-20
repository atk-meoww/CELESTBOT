'use strict';

const {
  EmbedBuilder,
  SlashCommandBuilder
} = require('discord.js');
const {
  scanPlugin
} = require('../../../utils/pluginScanner');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const axios = require('axios');
module.exports = {
  name: 'scan',
  aliases: ['scan'],
  enabled: true,
  description: 'scan.scan_159',
  category: 'Utility',
  usage: 'scan.scan_160',
  prefixSupport: true,
  data: new SlashCommandBuilder().setName('scan').setDescription('🔍 Quét file plugin Minecraft — phát hiện mã độc, backdoor, trojan').addAttachmentOption(o => o.setName('file').setDescription('Vui lòng đính kèm một tệp tin').setRequired(true)).addStringOption(o => o.setName('keyword').setDescription('Từ khóa tìm kiếm trong file (tùy chọn)').setRequired(false)),
  cooldown: 10,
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
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "scan.scan_164")).setFooter({
          text: i18n.get(lang, "scan.scan_165")
        })]
      });
    }
    if (!isSlash) {
      interactionOrMessage.delete().catch(() => {});
    }
    const loadEmbed = new EmbedBuilder().setColor(0x7B2FBE).setTitle(i18n.get(lang, "scan.scan_166")).setDescription(i18n.get(lang, "scan.scan_167") + attachment.name + '** (' + (attachment.size / 1024).toFixed(1) + ' ...').setFooter({
      text: i18n.get(lang, "scan.scan_168")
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
      const tempPath = path.join(__dirname, 'temp_' + crypto.randomBytes(4).toString('hex') + '.jar');
      try {
        const response = await axios({
          url: attachment.url,
          method: 'GET',
          responseType: 'stream',
          timeout: 30000
        });
        const writer = fs.createWriteStream(tempPath);
        response.data.pipe(writer);
        await new Promise((resolve, reject) => {
          writer.on('finish', resolve);
          writer.on('error', reject);
        });
        const scanResult = await scanPlugin(tempPath, attachment.name);
        const fileBuffer = fs.readFileSync(tempPath);
        const sha256 = crypto.createHash('sha256').update(fileBuffer).digest('hex');
        const md5 = crypto.createHash('md5').update(fileBuffer).digest('hex');
        let color = 0x00D26A;
        let verdictText = i18n.get(lang, "scan.scan_169");
        let verdictEmoji = '✅';
        if (scanResult.verdict === 'MALICIOUS') {
          color = 0xFF4757;
          verdictText = i18n.get(lang, "scan.scan_170");
          verdictEmoji = '🚫';
        } else if (scanResult.verdict === 'SUSPICIOUS') {
          color = 0xFFA502;
          verdictText = i18n.get(lang, "scan.scan_171");
          verdictEmoji = '⚠️';
        }
        const embed = new EmbedBuilder().setColor(color).setTitle(verdictEmoji + ' Scan Plugin ◇ ' + attachment.name).setDescription(i18n.get(lang, "scan.scan_172") + verdictText + '\n' + i18n.get(lang, "scan.scan_173") + (attachment.size / 1024).toFixed(1) + ' KB\n' + i18n.get(lang, "scan.scan_174") + scanResult.totalFiles + ' files\n' + i18n.get(lang, "scan.scan_175") + scanResult.filesScanned + ' (' + (scanResult.classCount || '?') + ' class · ' + (scanResult.configCount || '?') + ' configs)').setFooter({
          text: i18n.get(lang, "scan.scan_176"),
          iconURL: author.displayAvatarURL()
        }).setTimestamp();
        if (scanResult.pluginYml) {
          embed.addFields({
            name: '📄 plugin.yml',
            value: '```yml\n' + scanResult.pluginYml.substring(0, 300) + '\n```',
            inline: false
          });
        }
        if (scanResult.dangerous.length > 0) {
          embed.addFields({
            name: i18n.get(lang, "scan.scan_177") + scanResult.dangerous.length + ')',
            value: scanResult.dangerous.map(d => '• ' + d).join('\n').substring(0, 1024),
            inline: false
          });
        }
        if (scanResult.suspicious.length > 0) {
          embed.addFields({
            name: i18n.get(lang, "scan.scan_178") + scanResult.suspicious.length + ')',
            value: scanResult.suspicious.map(d => '• ' + d).join('\n').substring(0, 1024),
            inline: false
          });
        }
        if (scanResult.info.length > 0) {
          embed.addFields({
            name: i18n.get(lang, "scan.scan_179") + scanResult.info.length + ')',
            value: scanResult.info.map(d => '• ' + d).join('\n').substring(0, 1024),
            inline: false
          });
        }
        embed.addFields({
          name: '🔑 Hash',
          value: '**SHA-256:** `' + sha256.substring(0, 32) + '...`\n**MD5:** `' + md5 + '`',
          inline: false
        });
        if (scanResult.verdict === 'CLEAN') {
          embed.addFields({
            name: i18n.get(lang, "scan.scan_180"),
            value: i18n.get(lang, "scan.scan_181"),
            inline: false
          });
        }
        if (scanResult.verdict !== 'CLEAN') {
          embed.addFields({
            name: '💡 Tip',
            value: i18n.get(lang, "scan.scan_182"),
            inline: false
          });
        }
        await editReply({
          content: null,
          embeds: [embed]
        });
      } catch (err) {
        await editReply({
          content: null,
          embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "scan.scan_183") + err.message)]
        });
      } finally {
        if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
      }
      return;
    } else {
      return editReply({
        content: null,
        embeds: [new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "scan.scan_184"))]
      });
    }
  }
};