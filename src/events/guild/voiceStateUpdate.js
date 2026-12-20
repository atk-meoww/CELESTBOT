'use strict';
const { ChannelType, PermissionFlagsBits } = require('discord.js');
const GuildConfig = require('../../models/GuildConfig');

module.exports = {
  name: 'voiceStateUpdate',
  async execute(client, oldState, newState) {
    if (!newState.member || newState.member.user?.bot) return;

    const clientId = client.user.id;

    if (clientId === process.env.CLIENT_ID_10) {
      try {
        const GuildConfigModel = require('../../models/GuildConfig');
        const gc = await GuildConfigModel.findOne({ where: { guildId: newState.guild.id } });
        if (gc?.logChannel) {
          const logChannel = newState.guild.channels.cache.get(gc.logChannel);
          if (logChannel) {
            const { EmbedBuilder } = require('discord.js');
            const logEmbed = new EmbedBuilder().setTimestamp();
            if (!oldState.channelId && newState.channelId) {
              logEmbed.setColor(0x00FF00).setTitle('🎙️ Vào kênh thoại')
                .setDescription(`<@${newState.member.id}> đã tham gia kênh <#${newState.channelId}>`);
            } else if (oldState.channelId && !newState.channelId) {
              logEmbed.setColor(0xFF0000).setTitle('🎙️ Rời kênh thoại')
                .setDescription(`<@${newState.member.id}> đã rời kênh <#${oldState.channelId}>`);
            } else if (oldState.channelId && newState.channelId && oldState.channelId !== newState.channelId) {
              logEmbed.setColor(0xFFA500).setTitle('🎙️ Chuyển kênh thoại')
                .setDescription(`<@${newState.member.id}> chuyển từ <#${oldState.channelId}> sang <#${newState.channelId}>`);
            } else {
              return;
            }
            await logChannel.send({ embeds: [logEmbed] }).catch(() => {});
          }
        }
      } catch {}
      return;
    }

    if (clientId === process.env.CLIENT_ID_9) {
      try {
        const guildId = newState.guild?.id || oldState.guild?.id;
        if (!guildId) return;
        const gc = await GuildConfig.findOne({ where: { guildId } });
        
        const guild  = newState.guild || oldState.guild;
        const member = newState.member || oldState.member;

        if (oldState.channelId) {
          const oldCh = guild.channels.cache.get(oldState.channelId);
          if (oldCh && oldCh.members.size === 0) {
            const isTempInDb = gc?.tempVoiceChannels?.includes(oldState.channelId);
            const parent = oldCh.parent;
            const isVoiceRoomCategory = parent && parent.name.toUpperCase().includes('VOICE ROOMS');
            const isJoinChannel = gc && gc.tempVoiceJoinChannel === oldState.channelId;

            if ((isTempInDb || isVoiceRoomCategory) && !isJoinChannel) {
              await oldCh.delete().catch(() => {});
              if (isTempInDb && gc) {
                const tempArr = gc.tempVoiceChannels || [];
                gc.tempVoiceChannels = tempArr.filter(id => id !== oldState.channelId);
                await gc.save();
              }
            }
          }
        }

        if (gc && gc.tempVoiceJoinChannel && newState.channelId === gc.tempVoiceJoinChannel) {
          const category = gc.tempVoiceCategory ? guild.channels.cache.get(gc.tempVoiceCategory) : null;
          const ch = await guild.channels.create({
            name: `🔊 Phòng của ${member.displayName}`,
            type: ChannelType.GuildVoice,
            parent: category?.id,
            permissionOverwrites: [
              { id: guild.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.Connect] },
              { id: member.id, allow: [PermissionFlagsBits.ManageChannels, PermissionFlagsBits.MoveMembers] }
            ]
          });
          await member.voice.setChannel(ch).catch(() => {});
          if (gc) {
            const tempArr = gc.tempVoiceChannels || [];
            tempArr.push(ch.id);
            gc.tempVoiceChannels = tempArr;
            gc.changed('tempVoiceChannels', true);
            await gc.save();
          }
        }
      } catch (e) {
          console.error('[Bot9 Voice] Error:', e);
      }
      return;
    }

    if (clientId === (process.env.CLIENT_ID_3 || process.env.CLIENT_ID)) {
      try {
        const Bully = require('../../models/Bully');
        if (newState.channelId) {
          const isBullied = await Bully.findOne({ where: { guildId: newState.guild.id, userId: newState.member.id } });
          if (isBullied) {
            await newState.disconnect();
          }
        }
      } catch (e) {}
    }
  }
};
