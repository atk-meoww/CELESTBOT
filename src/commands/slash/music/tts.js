'use strict';

const {
  SlashCommandBuilder
} = require('discord.js');
module.exports = {
  name: 'tts',
  description: 'tts.tts_1773',
  category: 'Music',
  data: new SlashCommandBuilder().setName('tts').setDescription('Chị Google đọc tin nhắn').addStringOption(opt => opt.setName('text').setDescription('Nội dung cần đọc').setRequired(true)),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const text = isSlash ? interactionOrMessage.options.getString('text') : args.join(' ');
    if (!text) {
      return isSlash ? interactionOrMessage.reply({
        content: i18n.get(lang, "tts.tts_1776"),
        flags: 64
      }) : interactionOrMessage.reply(i18n.get(lang, "tts.tts_1777"));
    }
    if (text.length > 200) {
      return isSlash ? interactionOrMessage.reply({
        content: i18n.get(lang, "tts.tts_1778"),
        flags: 64
      }) : interactionOrMessage.reply(i18n.get(lang, "tts.tts_1779"));
    }
    const member = isSlash ? interactionOrMessage.member : interactionOrMessage.member;
    const voiceChannel = member?.voice?.channel;
    if (!voiceChannel) {
      return isSlash ? interactionOrMessage.reply({
        content: i18n.get(lang, "tts.tts_1780"),
        flags: 64
      }) : interactionOrMessage.reply(i18n.get(lang, "tts.tts_1781"));
    }
    const player = client.distube || client.musicPlayer;
    if (!player) {
      return isSlash ? interactionOrMessage.reply({
        content: i18n.get(lang, "tts.tts_1782"),
        flags: 64
      }) : interactionOrMessage.reply(i18n.get(lang, "tts.tts_1783"));
    }
    const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&tl=vi&client=tw-ob&q=${encodeURIComponent(text)}`;
    if (isSlash) await interactionOrMessage.deferReply();
    try {
      const axios = require('axios');
      const fs = require('fs');
      const {
        exec
      } = require('child_process');
      const util = require('util');
      const crypto = require('crypto');
      const execPromise = util.promisify(exec);
      const res = await axios.get(ttsUrl, {
        responseType: 'arraybuffer'
      });
      const id = crypto.randomBytes(4).toString('hex');
      const inPath = `./tts_in_${id}.mp3`;
      const outPath = `./tts_out_${id}.mp3`;
      fs.writeFileSync(inPath, res.data);
      await execPromise(`ffmpeg -y -i ${inPath} -filter:a "atempo=1.5" ${outPath}`);
      await player.play(voiceChannel, outPath, {
        member: member,
        textChannel: interactionOrMessage.channel
      });
      const msgReply = i18n.get(lang, "tts.tts_1784", {
        param0: text
      });
      if (isSlash) {
        interactionOrMessage.editReply(msgReply);
      } else {
        interactionOrMessage.reply(msgReply);
      }
      setTimeout(() => {
        try {
          if (fs.existsSync(inPath)) fs.unlinkSync(inPath);
        } catch (e) {}
        try {
          if (fs.existsSync(outPath)) fs.unlinkSync(outPath);
        } catch (e) {}
      }, 60000);
    } catch (err) {
      if (isSlash) {
        interactionOrMessage.editReply(i18n.get(lang, "tts.tts_1785", {
          param0: err.message
        }));
      } else {
        interactionOrMessage.reply(i18n.get(lang, "tts.tts_1786", {
          param0: err.message
        }));
      }
    }
  }
};