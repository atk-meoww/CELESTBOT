'use strict';
const { EmbedBuilder, SlashCommandBuilder } = require('discord.js');
const axios = require('axios');

function createActionCommand(actionName, actionConfig) {
  const description = `${actionConfig.description} một ai đó ${actionConfig.emoji}`;
  
  async function execute(client, messageOrInteraction, targetUser) {
    const isInteraction = !!messageOrInteraction.commandName;
    const author = isInteraction ? messageOrInteraction.user : messageOrInteraction.author;
    
    if (!targetUser) {
      const msg = `Bạn cần tag một người để ${actionConfig.description}!`;
      if (isInteraction) return messageOrInteraction.reply({ content: msg, flags: 64 });
      return messageOrInteraction.reply({ content: msg });
    }
    
    if (targetUser.id === author.id) {
      const msg = `Bạn không thể tự ${actionConfig.description} chính mình!`;
      if (isInteraction) return messageOrInteraction.reply({ content: msg, flags: 64 });
      return messageOrInteraction.reply({ content: msg });
    }

    try {
      if (isInteraction) await messageOrInteraction.deferReply();
      
      let imageUrl = '';
      const sources = [
        `https://nekos.life/api/v2/img/${actionName}`,
        `https://purrbot.site/api/img/sfw/${actionName}/gif`,
        `https://api.waifu.pics/sfw/${actionName}`,
        `https://nekos.best/api/v2/${actionName}`
      ];
      
      for (const url of sources) {
        try {
          const res = await axios.get(url, { timeout: 3000 });
          if (res.data.url) {
            imageUrl = res.data.url; break;
          } else if (res.data.link) {
            imageUrl = res.data.link; break;
          } else if (res.data.results && res.data.results[0]?.url) {
            imageUrl = res.data.results[0].url; break;
          }
        } catch (e) {}
      }
      
      if (!imageUrl) {
        imageUrl = 'https://media.giphy.com/media/3o7aCSPqXE5C6T8tBC/giphy.gif';
      }

      const embed = new EmbedBuilder()
        .setColor('#7B2FBE')
        .setDescription(`**${author.username}** ${actionConfig.description} **${targetUser.username}** ${actionConfig.emoji}`)
        .setImage(imageUrl)
        .setFooter({ text: 'Bản quyền thuộc về Aqua Studio & Khánh Linh' })
        .setTimestamp();
        
      if (isInteraction) {
        return messageOrInteraction.editReply({ embeds: [embed] });
      } else {
        return messageOrInteraction.reply({ embeds: [embed] });
      }
    } catch (err) {
      console.error(`[ActionFactory] Error in ${actionName}:`, err.message);
      const msg = 'Có lỗi xảy ra khi thực hiện hành động này.';
      if (isInteraction) return messageOrInteraction.editReply?.({ content: msg }).catch(() => {});
      return messageOrInteraction.reply?.({ content: msg }).catch(() => {});
    }
  }

  return {
    prefix: {
      name: actionName,
      description,
      async execute(message, args, client) {
        const target = message.mentions.users.first();
        return execute(client, message, target);
      }
    },
    slash: {
      category: 'Action',
      data: new SlashCommandBuilder()
        .setName(actionName)
        .setDescription(description)
        .addUserOption(opt => opt.setName('user').setDescription('Người bạn muốn tương tác').setRequired(true)),
      async execute(interaction, args, client) {
        const target = interaction.options.getUser('user');
        return execute(client, interaction, target);
      }
    }
  };
}

module.exports = { createActionCommand };
