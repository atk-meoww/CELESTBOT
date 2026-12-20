'use strict';
const GuildConfig = require('../../models/GuildConfig');

module.exports = {
  name: 'guildMemberUpdate',
  async execute(client, oldMember, newMember) {
    try {
      const wasBoosting = !!oldMember.premiumSince;
      const isBoosting  = !!newMember.premiumSince;
      if (wasBoosting === isBoosting) return;
      if (!newMember.guild) return;

      const gc = await GuildConfig.findOne({ where: { guildId: newMember.guild.id } });
      const role = gc?.boostRoleId ? newMember.guild.roles.cache.get(gc.boostRoleId) : null;

      if (!wasBoosting && isBoosting) {
        if (role) {
          await newMember.roles.add(role).catch(() => {});
        }

        const { EmbedBuilder } = require('discord.js');
        const channelId = process.env.ANNOUNCE_CHANNEL_ID || '1458471748889743371';
        const channel = newMember.guild.channels.cache.get(channelId) || newMember.guild.systemChannel;
        
        if (channel) {
          const boostGifs = [
            'https://media.giphy.com/media/1n4hb483dZ1rW/giphy.gif',
            'https://media.giphy.com/media/zP7wBma8hW3hS/giphy.gif',
            'https://media1.tenor.com/m/o6oI1J96Jb8AAAAC/anime-cheer.gif',
            'https://media1.tenor.com/m/6y4V5N1gRhcAAAAd/anime-cheering.gif'
          ];
          const randomGif = boostGifs[Math.floor(Math.random() * boostGifs.length)];
          const totalBoosts = newMember.guild.premiumSubscriptionCount || 0;
          
          const embed = new EmbedBuilder()
            .setColor('#FF73FA')
            .setTitle('🚀 MỘT ĐẠI GIA VỪA BOOST SERVER! 🚀')
            .setDescription(`Cảm ơn siêu cấp VIP pro <@${newMember.id}> đã thả Boost cho server!\n\n💖 Server hiện tại đang có **${totalBoosts} Boost**!`)
            .setImage(randomGif)
            .setTimestamp()
            .setFooter({ text: 'Cảm tạ đại gia 🙏', iconURL: newMember.user.displayAvatarURL() });
            
          await channel.send({ content: `<@${newMember.id}>`, embeds: [embed] }).catch(() => {});
        }
      } else if (wasBoosting && !isBoosting) {
        if (role) {
          await newMember.roles.remove(role).catch(() => {});
        }
      }
    } catch {}
  }
};
