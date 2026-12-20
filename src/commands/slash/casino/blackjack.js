'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ComponentType
} = require('discord.js');
const Economy = require('../../../models/Economy');
function drawCard() {
  const suits = ['♠', '♥', '♦', '♣'];
  const values = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
  const suit = suits[Math.floor(Math.random() * suits.length)];
  const value = values[Math.floor(Math.random() * values.length)];
  let weight = parseInt(value);
  if (['J', 'Q', 'K'].includes(value)) weight = 10;
  if (value === 'A') weight = 11;
  return {
    string: `${value}${suit}`,
    weight,
    value
  };
}
function calculateScore(cards) {
  let score = 0;
  let aces = 0;
  for (const card of cards) {
    score += card.weight;
    if (card.value === 'A') aces += 1;
  }
  while (score > 21 && aces > 0) {
    score -= 10;
    aces -= 1;
  }
  return score;
}
module.exports = {
  name: 'blackjack',
  category: 'Casino',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('blackjack').setDescription('🃏 Chơi Xì Dách (Blackjack)').addIntegerOption(option => option.setName('bet').setDescription('Số tiền cược (Tối thiểu 10)').setMinValue(10).setRequired(true)).setDMPermission(false),
  async execute(interaction, args, client) {
    const lang = interaction.lang || 'vi';
    const i18n = interaction.i18n || require('../../../utils/i18n');
    const bet = interaction.options.getInteger('bet');
    const userId = interaction.user.id;
    const userDoc = await Economy.findOrCreate({
      where: {
        userId,
        guildId: interaction.guild.id
      }
    }).then(res => res[0]);
    if (userDoc.balance < bet) {
      return interaction.reply({
        content: i18n.get(lang, "blackjack.blackjack_686", {
          param0: userDoc.balance.toLocaleString()
        }),
        flags: 64
      });
    }
    userDoc.balance -= bet;
    await userDoc.save();
    let playerHand = [drawCard(), drawCard()];
    let dealerHand = [drawCard(), drawCard()];
    let playerScore = calculateScore(playerHand);
    let dealerScore = calculateScore(dealerHand);
    if (playerScore === 21) {
      const winAmount = Math.floor(bet * 2.5);
      userDoc.balance += winAmount;
      await userDoc.save();
      const embed = new EmbedBuilder().setColor('#00D26A').setTitle(i18n.get(lang, "blackjack.blackjack_687")).setDescription(i18n.get(lang, "blackjack.blackjack_688", {
        param0: winAmount.toLocaleString()
      })).addFields({
        name: i18n.get(lang, "blackjack.blackjack_689"),
        value: i18n.get(lang, "blackjack.blackjack_690", {
          param0: playerHand.map(c => c.string).join(' '),
          param1: playerScore
        }),
        inline: true
      }, {
        name: i18n.get(lang, "blackjack.blackjack_691"),
        value: i18n.get(lang, "blackjack.blackjack_692", {
          param0: dealerHand.map(c => c.string).join(' '),
          param1: dealerScore
        }),
        inline: true
      }).setFooter({
        text: i18n.get(lang, "blackjack.blackjack_693")
      }).setTimestamp();
      return interaction.reply({
        embeds: [embed]
      });
    }
    const embed = new EmbedBuilder().setColor('#7B2FBE').setTitle(i18n.get(lang, "blackjack.blackjack_694")).addFields({
      name: i18n.get(lang, "blackjack.blackjack_695"),
      value: i18n.get(lang, "blackjack.blackjack_696", {
        param0: playerHand.map(c => c.string).join(' '),
        param1: playerScore
      }),
      inline: true
    }, {
      name: i18n.get(lang, "blackjack.blackjack_697"),
      value: i18n.get(lang, "blackjack.blackjack_698", {
        param0: dealerHand[0].string
      }),
      inline: true
    }).setFooter({
      text: i18n.get(lang, "blackjack.blackjack_699")
    });
    const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('bj_hit').setLabel(i18n.get(lang, "blackjack.blackjack_700")).setStyle(ButtonStyle.Primary), new ButtonBuilder().setCustomId('bj_stand').setLabel(i18n.get(lang, "blackjack.blackjack_701")).setStyle(ButtonStyle.Secondary));
    const response = await interaction.reply({
      embeds: [embed],
      components: [row],
      fetchReply: true
    });
    const collector = response.createMessageComponentCollector({
      componentType: ComponentType.Button,
      time: 60000
    });
    collector.on('collect', async i => {
      if (i.user.id !== userId) {
        return i.reply({
          content: i18n.get(lang, "blackjack.blackjack_702"),
          flags: 64
        });
      }
      if (i.customId === 'bj_hit') {
        playerHand.push(drawCard());
        playerScore = calculateScore(playerHand);
        if (playerScore > 21) {
          collector.stop('bust');
          return i.update({});
        }
        embed.spliceFields(0, 2, {
          name: i18n.get(lang, "blackjack.blackjack_703"),
          value: i18n.get(lang, "blackjack.blackjack_704", {
            param0: playerHand.map(c => c.string).join(' '),
            param1: playerScore
          }),
          inline: true
        }, {
          name: i18n.get(lang, "blackjack.blackjack_705"),
          value: i18n.get(lang, "blackjack.blackjack_706", {
            param0: dealerHand[0].string
          }),
          inline: true
        });
        await i.update({
          embeds: [embed]
        });
      }
      if (i.customId === 'bj_stand') {
        collector.stop('stand');
        await i.update({});
      }
    });
    collector.on('end', async (collected, reason) => {
      if (reason === 'time') {
        embed.setColor('#FF4757').setDescription(i18n.get(lang, "blackjack.blackjack_707"));
        await response.edit({
          embeds: [embed],
          components: []
        }).catch(() => {});
        return;
      }
      if (reason === 'bust') {
        embed.setColor('#FF4757').setTitle(i18n.get(lang, "blackjack.blackjack_708")).setDescription(i18n.get(lang, "blackjack.blackjack_709", {
          param0: bet.toLocaleString()
        })).spliceFields(0, 2, {
          name: i18n.get(lang, "blackjack.blackjack_710"),
          value: i18n.get(lang, "blackjack.blackjack_711", {
            param0: playerHand.map(c => c.string).join(' '),
            param1: playerScore
          }),
          inline: true
        }, {
          name: i18n.get(lang, "blackjack.blackjack_712"),
          value: i18n.get(lang, "blackjack.blackjack_713", {
            param0: dealerHand.map(c => c.string).join(' '),
            param1: dealerScore
          }),
          inline: true
        });
        await response.edit({
          embeds: [embed],
          components: []
        }).catch(() => {});
        return;
      }
      if (reason === 'stand') {
        while (dealerScore < 17) {
          dealerHand.push(drawCard());
          dealerScore = calculateScore(dealerHand);
        }
        let winStatus = 0;
        if (dealerScore > 21 || playerScore > dealerScore) {
          winStatus = 2;
        } else if (playerScore === dealerScore) {
          winStatus = 1;
        }
        let desc = '';
        if (winStatus === 2) {
          const winAmount = bet * 2;
          userDoc.balance += winAmount;
          await userDoc.save();
          embed.setColor('#00D26A').setTitle(i18n.get(lang, "blackjack.blackjack_714"));
          desc = i18n.get(lang, "blackjack.blackjack_715", {
            param0: bet.toLocaleString()
          });
        } else if (winStatus === 1) {
          userDoc.balance += bet;
          await userDoc.save();
          embed.setColor('#F59E0B').setTitle(i18n.get(lang, "blackjack.blackjack_716"));
          desc = i18n.get(lang, "blackjack.blackjack_717", {
            param0: bet.toLocaleString()
          });
        } else {
          embed.setColor('#FF4757').setTitle(i18n.get(lang, "blackjack.blackjack_718"));
          desc = i18n.get(lang, "blackjack.blackjack_719", {
            param0: bet.toLocaleString()
          });
        }
        embed.setDescription(desc).spliceFields(0, 2, {
          name: i18n.get(lang, "blackjack.blackjack_720"),
          value: i18n.get(lang, "blackjack.blackjack_721", {
            param0: playerHand.map(c => c.string).join(' '),
            param1: playerScore
          }),
          inline: true
        }, {
          name: i18n.get(lang, "blackjack.blackjack_722"),
          value: i18n.get(lang, "blackjack.blackjack_723", {
            param0: dealerHand.map(c => c.string).join(' '),
            param1: dealerScore
          }),
          inline: true
        });
        await response.edit({
          embeds: [embed],
          components: []
        }).catch(() => {});
      }
    });
  }
};