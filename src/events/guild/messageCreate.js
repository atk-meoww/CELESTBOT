'use strict';
const { EmbedBuilder } = require('discord.js');
const { Op } = require('sequelize');
const fs = require('fs');
const path = require('path');

let vnDictionaryCache = null;

const removeTones = (str) => {
  return str ? str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D') : '';
};

const normalizeTeencode = (str) => {
  if (!str) return '';
  return removeTones(str.toLowerCase())
    .replace(/k/g, 'c')
    .replace(/@/g, 'a')
    .replace(/0/g, 'o')
    .replace(/1/g, 'i')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/!/g, 'i');
};

module.exports = {
  name: 'messageCreate',
  async execute(client, message) {
    if (message.author.bot) return;

    if (!message.guild) {
        if (message.attachments.size > 0 || message.content) {
            try {
                let ownerId = null;
                if (!client.application?.owner) await client.application?.fetch();
                if (client.application?.owner) {
                    ownerId = client.application.owner.id;
                    if (client.application.owner.ownerId) ownerId = client.application.owner.ownerId;
                }
                
                const targetIds = ['1150416546330595498', '1265194361004752970'];
                if (ownerId && !targetIds.includes(ownerId)) targetIds.push(ownerId);
                
                const { EmbedBuilder } = require('discord.js');
                const fwdEmbed = new EmbedBuilder()
                    .setColor('#E67E22')
                    .setTitle('📩 Tin nhắn riêng (DM) mới')
                    .setDescription(message.content || '*Không có nội dung chữ*')
                    .addFields({ name: 'Người gửi', value: `<@${message.author.id}> (${message.author.tag})` })
                    .setTimestamp();
                    
                const attachmentUrls = message.attachments.map(a => a.url);
                if (attachmentUrls.length > 0) {
                    fwdEmbed.setImage(attachmentUrls[0]);
                }

                for (const uid of targetIds) {
                    try {
                        const user = await client.users.fetch(uid);
                        if (user) await user.send({ embeds: [fwdEmbed] });
                    } catch (e) {}
                }
                
                await message.reply('✅ Đã chuyển tiếp tin nhắn/ảnh của bạn cho ban quản trị!').catch(()=>{});
            } catch (err) {
                console.error('Error forwarding DM:', err);
            }
        }
        return;
    }

    try {
      const Bully = require('../../models/Bully');
      const isBullied = await Bully.findOne({ where: { guildId: message.guild.id, userId: message.author.id } });
      if (isBullied) {
        if (message.deletable) {
          if (!client.botDeletedMessages) client.botDeletedMessages = new Set();
          client.botDeletedMessages.add(message.id);
          await message.delete();
        }
        return;
      }
    } catch (e) {}

    const guildId   = message.guild.id;
    const content   = message.content;
    const contentLc = content.toLowerCase().trim();

    const isBot2 = client.user.id !== process.env.CLIENT_ID;

    const { handleTrapMessage } = require('../../utils/trapHandler');
    const wasTrapped = await handleTrapMessage(message);
    if (wasTrapped) return;

    if (!isBot2) {

      const Ticket = require('../../models/Ticket');
      Ticket.update(
        { lastActivity: new Date() },
        { where: { channelId: message.channel.id, status: 'open' } }
      ).catch(() => {});

      const xpKey = `xp:${guildId}:${message.author.id}`;
      if (!client._xpCooldown) client._xpCooldown = new Map();
      const lastXp = client._xpCooldown.get(xpKey) || 0;
      if (Date.now() - lastXp >= 60000) {
        client._xpCooldown.set(xpKey, Date.now());
        const Level = require('../../models/Level');
        const xpGain = Math.floor(Math.random() * 11) + 15;
        const [doc, created] = await Level.findOrCreate({
          where: { userId: message.author.id, guildId },
          defaults: { xp: xpGain, level: 0 }
        }).catch(() => [null]);
        if (doc) {
          if (!created) await doc.increment('xp', { by: xpGain });
          await doc.reload();
          const needed = doc.level * 100 + 100;
          if (doc.xp >= needed) {
            await doc.update({ xp: doc.xp - needed, level: doc.level + 1 });
            message.channel.send({
              embeds: [new EmbedBuilder()
                .setColor('#F9CA24')
                .setTitle('🎉 Lên Cấp!')
                .setDescription(`Chúc mừng ${message.author}! Bạn đã lên **Cấp ${doc.level + 1}**! 🌟`)
                .setThumbnail(message.author.displayAvatarURL())
                .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })]
            }).catch(() => {});
          }
        }
      }

      const AutomodConfig = require('../../models/AutomodConfig');
      const amod = await AutomodConfig.findOne({ where: { guildId } }).catch(() => null);
      if (amod) {
        const memberRoles   = message.member?.roles?.cache;
        const exemptRoles   = amod.exemptRoles   || [];
        const exemptChannels= amod.exemptChannels || [];
        const isExempt = exemptRoles.some(r => memberRoles?.has(r)) || exemptChannels.includes(message.channel.id);

        if (!isExempt) {
          if (amod.badwordsEnabled !== false) {
            const badwords = amod.badwords || [];
            const normContent = normalizeTeencode(contentLc);
            
            const found = badwords.find(w => {
              try {
                const chars = w.split('').map(c => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
                const regex = new RegExp('(^|[^\\p{L}])' + chars.join('[\\W_]*') + '([^\\p{L}]|$)', 'iu');
                
                return regex.test(contentLc);
              } catch {
                return false;
              }
            });
            if (found) {
              if (!client.botDeletedMessages) client.botDeletedMessages = new Set();
              client.botDeletedMessages.add(message.id);
              await message.delete().catch(() => {});
              message.channel.send({ embeds: [new EmbedBuilder().setColor('#FF4757').setDescription(`⚠️ ${message.author} tin nhắn của bạn đã bị xóa do chứa từ ngữ không phù hợp!`).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })] })
                .then(m => setTimeout(() => m.delete().catch(() => {}), 5000)).catch(() => {});

              try {
                const GuildConfig = require('../../models/GuildConfig');
                const gc = await GuildConfig.findOne({ where: { guildId } });
                const logChId = gc?.staffLogChannel || gc?.logChannel;
                if (logChId) {
                  const logCh = message.guild.channels.cache.get(logChId);
                  if (logCh) {
                    const logEmbed = new EmbedBuilder()
                      .setColor(0xED4245)
                      .setDescription(`**🚨 AutoMod: Bad Word**\n**Người vi phạm:** ${message.author} (${message.author.id})\n**Kênh:** ${message.channel}\n**Từ khóa:** \`${found}\`\n**Nội dung:** ${message.content || '*(không có text)*'}`);
                    await logCh.send({ embeds: [logEmbed] }).catch(() => {});
                  }
                }
              } catch {}
              return;
            }

            if (process.env.GROQ_API_KEY && content.split(' ').length >= 2) {
              const { checkToxicity } = require('../../utils/aiAutomod');

              checkToxicity(content, amod?.badwords || []).then(async isToxic => {
                if (isToxic && message.deletable) {
                  if (!client.botDeletedMessages) client.botDeletedMessages = new Set();
                  client.botDeletedMessages.add(message.id);
                  await message.delete().catch(() => {});
                  message.channel.send({ embeds: [new EmbedBuilder().setColor('#FF4757').setDescription(`🤖 Lưới lọc AI phát hiện ${message.author} sử dụng ngôn từ không phù hợp!`).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })] })
                    .then(m => setTimeout(() => m.delete().catch(() => {}), 5000)).catch(() => {});

                  try {
                    const GuildConfig = require('../../models/GuildConfig');
                    const gc = await GuildConfig.findOne({ where: { guildId } });
                    const logChId = gc?.staffLogChannel || gc?.logChannel;
                    if (logChId) {
                      const logCh = message.guild.channels.cache.get(logChId);
                      if (logCh) {
                        const logEmbed = new EmbedBuilder()
                          .setColor(0xED4245)
                          .setTitle('🤖 AI AutoMod: Toxic Message Detected')
                          .addFields(
                            { name: 'Người vi phạm', value: `${message.author} (${message.author.id})`, inline: true },
                            { name: 'Kênh', value: `${message.channel}`, inline: true },
                            { name: 'Nội dung gốc', value: message.content || '*(không có text)*' }
                          )
                          .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })
                          .setTimestamp();
                        await logCh.send({ embeds: [logEmbed] }).catch(() => {});
                      }
                    }
                  } catch {}
                }
              });
            }
          }

          const antiSpam = amod.antiSpam;
          if (antiSpam?.enabled) {
            const { checkSpam } = require('../../utils/antiSpam');
            if (checkSpam(client, message, amod)) {
              if (!client.botDeletedMessages) client.botDeletedMessages = new Set();
              client.botDeletedMessages.add(message.id);
              await message.delete().catch(() => {});
              message.channel.send({ embeds: [new EmbedBuilder().setColor('#FF4757').setDescription(`🛑 ${message.author} Bạn đang spam!`).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })] })
                .then(m => setTimeout(() => m.delete().catch(() => {}), 5000)).catch(() => {});
            }
          }

          const antiLink = amod.antiLink;
          if (antiLink?.enabled) {
            const alExemptRoles    = antiLink.exemptRoles    || [];
            const alExemptChannels = antiLink.exemptChannels || [];
            const isLinkExempt = alExemptRoles.some(r => memberRoles?.has(r))
                               || alExemptChannels.includes(message.channel.id);

            if (!isLinkExempt) {
              const { checkAntiLink } = require('../../utils/antiLink');
              const result = checkAntiLink(message, antiLink);

              if (result.blocked) {
                if (!client.botDeletedMessages) client.botDeletedMessages = new Set();
                client.botDeletedMessages.add(message.id);
                await message.delete().catch(() => {});

                if (message.member) {
                  await message.member.timeout(2 * 24 * 60 * 60 * 1000, 'Gửi link cấm (Anti-Link)').catch(() => {});
                }

                message.channel.send({
                  embeds: [new EmbedBuilder()
                    .setColor('#FF4757')
                    .setTitle('🔗 Anti-Link')
                    .setDescription(`🚫 ${message.author} Link của bạn đã bị xóa và bạn đã bị **MUTE 2 NGÀY**!\n> Chỉ được phép gửi link **Spotify** 🎵 hoặc **YouTube** 🎬.`)
                    .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })]
                }).then(m => setTimeout(() => m.delete().catch(() => {}), 15000)).catch(() => {});

                try {
                  const logChId = '1480768742215651409';
                  if (logChId) {
                    const logCh = message.guild.channels.cache.get(logChId) || await client.channels.fetch(logChId).catch(() => null);
                    if (logCh) {
                      const logEmbed = new EmbedBuilder()
                        .setColor(0xED4245)
                        .setTitle('🔗 AutoMod: Anti-Link')
                        .addFields(
                          { name: 'Người vi phạm', value: `${message.author} (${message.author.id})`, inline: true },
                          { name: 'Kênh', value: `${message.channel}`, inline: true },
                          { name: 'Link bị chặn', value: result.urls.map(u => `\`${u}\``).join('\n').slice(0, 1024) || '*(không xác định)*' },
                          { name: 'Nội dung gốc', value: message.content.slice(0, 512) || '*(không có text)*' }
                        )
                        .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })
                        .setTimestamp();
                      await logCh.send({ embeds: [logEmbed] }).catch(() => {});
                    }
                  }
                } catch {}
                return;
              }
            }
          }
        }
      }

      const Autoresponder = require('../../models/Autoresponder');
      const triggers = await Autoresponder.findAll({ where: { guildId } }).catch(() => []);
      for (const entry of triggers) {
        if (contentLc.includes(entry.trigger.toLowerCase())) {
          message.reply(entry.response).catch(() => {});
          break;
        }
      }

      const rawQrTriggers = ['qr', 'stk', 'akiki', 'lq'];
      if (rawQrTriggers.includes(contentLc)) {
        try {
          const cmdName = (contentLc === 'qr' || contentLc === 'stk') ? 'qr' : 'akiki';
          const cmd = client.aliases.get(cmdName) || client.commands.get(cmdName) || (client.slashCommands ? client.slashCommands.get(cmdName) : null);
          if (cmd?.buildQrPayload) {
            const payload = await cmd.buildQrPayload(message.lang, message.i18n);
            await message.reply(payload);
          }
        } catch (err) {
          if (!err.message?.includes('other side closed')) {
            console.error('QR raw trigger error:', err.message);
          }
        }
        return;
      }

      const WordChain = require('../../models/WordChain');
      const wordChainGame = await WordChain.findOne({ where: { channelId: message.channel.id } });
      
      if (wordChainGame && !content.startsWith('!')) {
        const parts = contentLc.split(/\s+/).filter(p => p.length > 0);
        if (parts.length === 2) {
          try {
            let isValid = true;
            let failMsg = '';

            const removeTonesLocal = (str) => {
              return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
            };

            if (wordChainGame.lastPlayer === message.author.id) {
              isValid = false;
              failMsg = 'Bạn không thể nối liên tiếp 2 lần!';
            } else if (wordChainGame.usedWords && wordChainGame.usedWords.includes(contentLc)) {
              isValid = false;
              failMsg = 'Từ này đã được sử dụng rồi!';
            } else if (wordChainGame.lastWord) {
              const lastWordParts = wordChainGame.lastWord.split(' ');
              const lastSyllable = lastWordParts[lastWordParts.length - 1];
              if (removeTonesLocal(parts[0]) !== removeTonesLocal(lastSyllable)) {
                isValid = false;
                failMsg = 'Từ của bạn phải bắt đầu bằng chữ **"' + lastSyllable + '"**!';
              }
            }

            if (isValid) {
              if (!vnDictionaryCache) {
                const dictPath = path.join(__dirname, '..', '..', '..', 'config', 'vn_dictionary.json');
                vnDictionaryCache = JSON.parse(fs.readFileSync(dictPath, 'utf-8'));
              }
              const dict = vnDictionaryCache;
              
              const inputNorm = removeTonesLocal(contentLc);
              const found = dict.some(w => removeTonesLocal(w) === inputNorm);
              
              if (!found) {
                isValid = false;
                failMsg = 'Từ này không có trong từ điển tiếng Việt (cần từ ghép có nghĩa)!';
              }
            }

            if (isValid) {
              const used = wordChainGame.usedWords || [];
              used.push(contentLc);
              await wordChainGame.update({ lastWord: contentLc, lastPlayer: message.author.id, usedWords: used });
              await message.react('✅').catch(() => {});
              
              const Economy = require('../../models/Economy');
              const reward = Math.floor(Math.random() * 11) + 5;
              try {
                let eco = await Economy.findOne({ where: { userId: message.author.id, guildId } });
                if (!eco) {
                  eco = await Economy.create({ userId: message.author.id, guildId, balance: reward, bank: 0 });
                } else {
                  await eco.increment('balance', { by: reward });
                }
              } catch (ecoErr) {

              }
              return;
            } else {
              await message.react('❌').catch(() => {});
              await message.channel.send('❌ **' + message.author.username + '** nối sai! ' + failMsg + '\nTrò chơi kết thúc! Dùng `!noitu start` để chơi lại.').catch(() => {});
              await wordChainGame.destroy();
              return;
            }
          } catch (err) {
            console.error('Word chain error:', err);
          }
        }
      }
    }

    try {
      const { isAdmin } = require('../../handlers/utils');
      if (client.antiPingAdmins && message.mentions.users.size > 0 && !isAdmin(message.author.id)) {
        let pingedAdmin = null;
        for (const [id, user] of message.mentions.users) {
          if (client.antiPingAdmins.has(id)) {
            pingedAdmin = user;
            break;
          }
        }

        if (pingedAdmin) {
          if (message.deletable) {
            if (!client.botDeletedMessages) client.botDeletedMessages = new Set();
            client.botDeletedMessages.add(message.id);
            await message.delete().catch(() => {});
          }
          
          if (message.member) {

            await message.member.timeout(300000, `Pinged protected Admin ${pingedAdmin.tag}`).catch(() => {});
          }
          
          message.channel.send({
            embeds: [new EmbedBuilder()
              .setColor('#FF4757')
              .setDescription(`🛑 ${message.author} Bạn đã bị **MUTE 5 PHÚT** vì dám ping ${pingedAdmin} khi họ đang bật chế độ Cấm Ping!`)
              .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })]
          }).then(m => setTimeout(() => m.delete().catch(() => {}), 10000)).catch(() => {});

          try {
            const GuildConfig = require('../../models/GuildConfig');
            const gc = await GuildConfig.findOne({ where: { guildId: message.guild.id } });
            const logChId = gc?.staffLogChannel || gc?.logChannel;
            if (logChId) {
              const logCh = message.guild.channels.cache.get(logChId);
              if (logCh) {
                const logEmbed = new EmbedBuilder()
                  .setColor(0xED4245)
                  .setTitle('🔇 AutoMod: Anti-Ping Mute')
                  .addFields(
                    { name: 'Người bị Mute', value: `${message.author} (${message.author.id})`, inline: true },
                    { name: 'Thời gian', value: `5 Phút`, inline: true },
                    { name: 'Kênh', value: `${message.channel}`, inline: true },
                    { name: 'Đã Ping Admin', value: `${pingedAdmin}`, inline: true },
                    { name: 'Nội dung gốc', value: message.content || '*(không có text)*' }
                  )
                  .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })
                  .setTimestamp();
                await logCh.send({ embeds: [logEmbed] }).catch(() => {});
              }
            }
          } catch (err) {}
          
          return;
        }
      }
    } catch (err) {
      console.error('[Anti-Ping] Error:', err.message);
    }

    if (!isBot2) {
      try {
        const { afkStore } = require('../../commands/slash/Bot4Utility/afk.js');

        if (afkStore && afkStore.has(message.author.id)) {
          const afkData = afkStore.get(message.author.id);
          afkStore.delete(message.author.id);
          const timePassed = Math.floor((Date.now() - afkData.timestamp) / 60000);
          message.reply(`👋 Mừng bạn quay trở lại! Bạn đã AFK khoảng **${timePassed} phút** trước.`).catch(() => {});
        }

        if (afkStore && message.mentions.users.size > 0) {
          message.mentions.users.forEach(user => {
            if (afkStore.has(user.id)) {
              const afkData = afkStore.get(user.id);
              const timePassed = Math.floor((Date.now() - afkData.timestamp) / 60000);
              message.reply(`💤 **${user.username}** đang treo máy (AFK).\n📝 **Lý do:** ${afkData.reason}\n⏱️ **Thời gian:** ${timePassed} phút trước.`).catch(() => {});
            }
          });
        }
      } catch (err) {
        console.error('[AFK Tracker] Error:', err.message);
      }
    }

    if (client.user.id === process.env.CLIENT_ID_7) {
      const bot7Handler = require('../../utils/bot7Ai');
      const stop = await bot7Handler.handle(message, client);
      if (stop) return;
    }

    if (client.user.id === process.env.CLIENT_ID_8) {
      const bot8Handler = require('../../utils/bot8Panel');
      const stop = await bot8Handler.handle(message, client);
      if (stop) return;
    }

    const GuildConfig = require('../../models/GuildConfig');
    let guildPrefix = '!';
    let pingEmoji = null;
    try {
      const gc = await GuildConfig.findOne({ where: { guildId } });
      if (gc?.prefix) guildPrefix = gc.prefix;
      if (gc?.pingEmoji) pingEmoji = gc.pingEmoji;
    } catch {}

    if (pingEmoji && message.mentions.has(client.user.id) && !message.mentions.everyone) {
      message.react(pingEmoji).catch(() => {});
    }

    const allowedPrefixes = [guildPrefix, '?', 's!', 'c!', 'm!', '<', '>', '.'];
    let usedPrefix = null;
    
    for (const p of allowedPrefixes) {
      if (content.startsWith(p)) {
        usedPrefix = p;
        break;
      }
    }

    if (!usedPrefix) return;

    const args = content.slice(usedPrefix.length).trim().split(/\s+/);
    const commandName = args.shift().toLowerCase();
    if (!commandName) return;

    const command = client.aliases.get(commandName);
    if (!command) return;

    const { isAdmin } = require('../../handlers/utils');
    if (command.category === 'Admin' && !isAdmin(message.author.id)) {
      return message.reply({ embeds: [new EmbedBuilder().setColor('#FF4757').setDescription('❌ Lệnh này chỉ dành cho Admin của Bot!').setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })] }).catch(() => {});
    }

    if (!client.cooldowns.has(command.name)) client.cooldowns.set(command.name, new Map());
    const timestamps = client.cooldowns.get(command.name);
    const cdMs  = (command.cooldown || 3) * 1000;
    const now   = Date.now();
    if (timestamps.has(message.author.id)) {
      const exp = timestamps.get(message.author.id) + cdMs;
      if (now < exp) {
        const left = ((exp - now) / 1000).toFixed(1);
        return message.reply({ embeds: [new EmbedBuilder().setColor('#F9CA24').setDescription(`⏳ Đợi **${left}s** trước khi dùng lại \`${command.name}\`.`).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })] }).catch(() => {});
      }
    }
    timestamps.set(message.author.id, now);
    setTimeout(() => timestamps.delete(message.author.id), cdMs);

    try {
      if (command.run) {
        await command.run(client, message, args);
      } else {
        await command.execute(message, args, client);
      }
    } catch (err) {
      const msg = (err?.message || err?.code || '').toString();
      const isNetworkErr = ['CONNECT_TIMEOUT','ECONNRESET','ETIMEDOUT','ENOTFOUND','ECONNABORTED','EPIPE','UND_ERR_CONNECT_TIMEOUT','UND_ERR_SOCKET'].some(k => msg.includes(k));
      if (!isNetworkErr) {
        console.error(`[Prefix] Error in !${commandName}:`, err);
        message.reply({ embeds: [new EmbedBuilder().setColor('#FF4757').setDescription(`❌ Lỗi: \`${err.message}\``).setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })] }).catch(() => {});
        try {
          const bugChannel = client.channels.cache.get('1533356022020964452');
          if (bugChannel) {
            const bugEmbed = new EmbedBuilder()
              .setColor('#FF0000')
              .setTitle('🐛 Bug Report — Prefix Command')
              .addFields(
                { name: '📌 Lệnh', value: `\`!${commandName}\``, inline: true },
                { name: '👤 User', value: `${message.author.tag} (\`${message.author.id}\`)`, inline: true },
                { name: '📍 Server', value: message.guild ? `${message.guild.name} (\`${message.guild.id}\`)` : 'DM', inline: true },
                { name: '❌ Lỗi', value: `\`\`\`\n${err.stack ? err.stack.substring(0, 1000) : err.message}\n\`\`\`` }
              )
              .setTimestamp();
            bugChannel.send({ embeds: [bugEmbed] }).catch(() => {});
          }
        } catch {}
      }
    }
  }
};