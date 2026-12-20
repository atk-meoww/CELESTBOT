'use strict';
const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'guildMemberAdd',
  async execute(client, member) {
    if (client.user.id !== (process.env.CLIENT_ID_3 || process.env.CLIENT_ID)) return;
    const { guild } = member;
    const guildId   = guild.id;
    try {

      const Blacklist = require('../../models/Blacklist');
      const bl = await Blacklist.findOne({ where: { guildId, userId: member.id } });
      if (bl) {
        await member.ban({ reason: `Auto-ban: Blacklisted (${bl.reason})` }).catch(() => null);
        return;
      }

      const GuildConfig   = require('../../models/GuildConfig');
      const AutomodConfig = require('../../models/AutomodConfig');
      const { checkRaid } = require('../../utils/antiRaid');
      const { PermissionFlagsBits } = require('discord.js');

      const gc   = await GuildConfig.findOne({ where: { guildId } });
      const amod = await AutomodConfig.findOne({ where: { guildId } });

      const { handleTrapRejoin } = require('../../utils/trapHandler');
      await handleTrapRejoin(member);

      if (gc?.memberRoleId) {
        const role = guild.roles.cache.get(gc.memberRoleId);
        if (role) await member.roles.add(role).catch(() => {});
      }

      const antiRaid = amod?.antiRaid;
      if (antiRaid?.enabled) {
        const isRaid = checkRaid(client, member, amod);
        if (isRaid) {
          const action = antiRaid.action || 'alert';

          if (antiRaid.autoBackup !== false) {
            try {
              const { createBackup, pruneOldBackups } = require('../../utils/backupService');
              await createBackup(guild, {
                label: `Tự động — phát hiện raid lúc ${new Date().toLocaleString('vi-VN')}`,
                type: 'auto_raid',
                createdBy: 'system'
              });
              await pruneOldBackups(guildId, 10);
            } catch (e) {
              console.error('[AntiRaid] Auto-backup error:', e.message);
            }
          }
          if (action === 'lockdown') {
            const tChannels = guild.channels.cache.filter(c => c.type === 0);
            const locked = [];
            for (const [, ch] of tChannels) {
              try {
                await ch.permissionOverwrites.edit(guild.id, { SendMessages: false });
                locked.push(ch.id);
              } catch {}
            }
            if (locked.length && gc) {
              const existing = gc.lockdownChannels || [];
              gc.lockdownChannels = [...new Set([...existing, ...locked])];
              await gc.save();
            }
          } else if (action === 'kick') {
            await member.kick('Anti-Raid').catch(() => {});
          }
          const logChId = process.env.ANTI_RAID_LOG_CHANNEL || process.env.STAFF_LOG_CHANNEL || gc?.staffLogChannel;
          if (logChId) {
            const logCh = guild.channels.cache.get(logChId);
            logCh?.send({ embeds: [new EmbedBuilder().setColor('#FF4757').setTitle('🚨 RAID DETECTED!').setDescription(`Join hàng loạt tại **${guild.name}**! Action: \`${action}\``).setTimestamp().setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })] }).catch(() => {});
          }
        }
      }

      const welcomeChId = gc?.welcomeChannel || process.env.WELCOME_CHANNEL_ID;
      if (welcomeChId) {
        const ch = guild.channels.cache.get(welcomeChId);
        if (ch) {
          try {
            const { AttachmentBuilder } = require('discord.js');
            const { createCanvas, loadImage } = require('@napi-rs/canvas');
            const path = require('path');

            const canvas = createCanvas(800, 250);
            const ctx = canvas.getContext('2d');

            const bgPath = path.join(__dirname, '../../assets/welcome/bg.png');
            const bg = await loadImage(bgPath).catch(() => null);
            if (bg) {
              ctx.drawImage(bg, 0, 0, canvas.width, canvas.height);
            } else {
              ctx.fillStyle = '#7B2FBE';
              ctx.fillRect(0, 0, canvas.width, canvas.height);
            }

            const avatarUrl = member.user.displayAvatarURL({ extension: 'png', size: 256 });
            const avatar = await loadImage(avatarUrl).catch(() => null);
            if (avatar) {
              ctx.save();
              ctx.beginPath();
              ctx.arc(125, 125, 80, 0, Math.PI * 2, true);
              ctx.closePath();
              ctx.clip();
              ctx.drawImage(avatar, 45, 45, 160, 160);
              ctx.restore();
              
              ctx.beginPath();
              ctx.arc(125, 125, 80, 0, Math.PI * 2, true);
              ctx.strokeStyle = '#FFFFFF';
              ctx.lineWidth = 5;
              ctx.stroke();
            }

            ctx.fillStyle = '#FFFFFF';
            ctx.font = 'bold 36px sans-serif';
            ctx.fillText(`WELCOME`, 230, 90);

            ctx.font = 'bold 42px sans-serif';
            ctx.fillText(member.user.username, 230, 140);

            ctx.font = '24px sans-serif';
            ctx.fillText(`Thành viên thứ #${guild.memberCount}`, 230, 180);

            const attachment = new AttachmentBuilder(await canvas.encode('png'), { name: 'welcome.png' });
            
            let inviterId = null;
            let usedInvite = null;
            let invStats = null;
            if (client.inviteCache) {
              const cachedInvites = client.inviteCache.get(guildId);
              if (cachedInvites) {
                try {
                  const newInvites = await guild.invites.fetch();
                  for (const inv of newInvites.values()) {
                    const oldUses = cachedInvites.get(inv.code) || 0;
                    if (inv.uses > oldUses) {
                      inviterId = inv.inviter?.id;
                      usedInvite = inv;
                      cachedInvites.set(inv.code, inv.uses);
                      break;
                    }
                  }
                } catch(e) {}
              }
            }

            let inviteDesc = '';
            if (inviterId) {
              const InviteUser = require('../../models/InviteUser');
              const InvitedMember = require('../../models/InvitedMember');
              
              await InvitedMember.create({ guildId, userId: member.id, inviterId, code: usedInvite.code });
              const [invUser] = await InviteUser.findOrCreate({ where: { guildId, userId: inviterId } });
              
              const ageInDays = (Date.now() - member.user.createdTimestamp) / (1000 * 60 * 60 * 24);
              if (ageInDays < 3) invUser.fake += 1;
              else invUser.regular += 1;
              
              await invUser.save();
              invStats = invUser;
              inviteDesc = `\nĐược mời bởi: <@${inviterId}> (Tổng: **${invUser.regular + invUser.bonus - invUser.leaves}** invite(s))`;
            }

            await ch.send({
              files: [attachment],
              embeds: [new EmbedBuilder()
                .setColor('#7B2FBE')
                .setTitle('🎉 Chào Mừng Thành Viên Mới!')
                .setDescription(`Chào mừng **${member.user.tag}** đến với **${guild.name}**!\nBạn là thành viên thứ **${guild.memberCount}**! 🥳${inviteDesc}`)
                .setImage('attachment://welcome.png')
                .addFields(
                  { name: '📅 Tham gia lúc',  value: `<t:${Math.floor(Date.now() / 1000)}:F>`,                  inline: true },
                  { name: '🗓️ Tài khoản tạo', value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`, inline: true }
                )
                .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })
                .setTimestamp()]
            }).catch(() => {});
          } catch (e) {
            console.error('[Welcome Canvas Error]', e);
          }
        }
      }
    } catch (err) {
      console.error('[guildMemberAdd] Error:', err.message);
    }
  }
};
