'use strict';
const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'serverinfo',
  aliases: ['si', 'guildinfo', 'server'],
  description: '!serverinfo — Thông tin server',
  category: 'Utility',
  cooldown: 10,

  async execute(message, args, client) {
    const guild = message.guild;
    await guild.fetch();
    const textCh  = guild.channels.cache.filter(c => c.type === 0).size;
    const voiceCh = guild.channels.cache.filter(c => c.type === 2).size;
    const bots    = guild.members.cache.filter(m => m.user.bot).size;

    const embed = new EmbedBuilder()
      .setColor('#7B2FBE').setTitle(`🏠 ${guild.name}`)
      .setThumbnail(guild.iconURL({ dynamic: true, size: 256 }))
      .addFields(
        { name: '🆔 ID',            value: guild.id,                                                                        inline: true },
        { name: '👑 Owner',          value: `<@${guild.ownerId}>`,                                                           inline: true },
        { name: '📅 Tạo lúc',        value: `<t:${Math.floor(guild.createdTimestamp/1000)}:R>`,                              inline: true },
        { name: '👥 Members',        value: `**${guild.memberCount}** (Bot: ${bots})`,                                       inline: true },
        { name: '💬 Text',           value: `${textCh}`,                                                                     inline: true },
        { name: '🎙️ Voice',         value: `${voiceCh}`,                                                                    inline: true },
        { name: '🎭 Roles',          value: `${guild.roles.cache.size}`,                                                     inline: true },
        { name: '✨ Boost',          value: `Tier ${guild.premiumTier} (${guild.premiumSubscriptionCount} boosts)`,           inline: true },
        { name: '🔒 Verification',   value: guild.verificationLevel.toString(),                                              inline: true }
      )
      .setImage(guild.bannerURL({ size: 1024 }) || null)
      .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' }).setTimestamp();
    await message.reply({ embeds: [embed] });
  }
};
