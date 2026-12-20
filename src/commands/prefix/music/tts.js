'use strict';
const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'tts',
  aliases: ['noi', 'doc', 'speak'],
  description: '.tts <nội dung> — Chị Google đọc tin nhắn',
  category: 'Music',
  cooldown: 3,

  async execute(message, args, client) {
    const text = args.join(' ');
    if (!text) return message.reply('❌ Bạn chưa nhập nội dung cần đọc! (Ví dụ: `.tts hello`)');
    if (text.length > 200) return message.reply('❌ Văn bản quá dài! Vui lòng nhập dưới 200 ký tự để chị Google không bị hụt hơi.');

    const voiceChannel = message.member.voice.channel;
    if (!voiceChannel) return message.reply('❌ Bạn cần vào **voice channel** trước!');

    const player = client.distube || client.musicPlayer;
    if (!player) return message.reply('❌ Hệ thống nhạc chưa được khởi tạo!');

    const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&tl=vi&client=tw-ob&q=${encodeURIComponent(text)}`;

    try {
      const axios = require('axios');
      const fs = require('fs');
      const { exec } = require('child_process');
      const util = require('util');
      const crypto = require('crypto');
      const execPromise = util.promisify(exec);

      const res = await axios.get(ttsUrl, { responseType: 'arraybuffer' });
      const id = crypto.randomBytes(4).toString('hex');
      const inPath = `./tts_in_${id}.mp3`;
      const outPath = `./tts_out_${id}.mp3`;
      fs.writeFileSync(inPath, res.data);

      await execPromise(`ffmpeg -y -i ${inPath} -filter:a "atempo=1.5" ${outPath}`);

      await player.play(voiceChannel, outPath, {
        member: message.member,
        textChannel: message.channel
      });
      message.reply(`🎙️ **Chị Google đang đọc (Tốc độ 1.5x):** ${text}`);

      setTimeout(() => {
        try { if (fs.existsSync(inPath)) fs.unlinkSync(inPath); } catch (e) {}
        try { if (fs.existsSync(outPath)) fs.unlinkSync(outPath); } catch (e) {}
      }, 60000);

    } catch (err) {
      message.reply(`❌ Lỗi phát âm thanh: ${err.message}`);
    }
  }
};
