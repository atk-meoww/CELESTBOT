'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');
const COMMAND_CATEGORIES = {
  "<:administration:1521336460274569429> Security": ["antinuke", "antiraid", "antispam", "auditlog", "blacklist", "ip-check", "lockdown", "panic", "scanurl", "secure", "securitylog", "setup-captcha", "spamshield", "trap", "verify", "whitelist"],
  "<:bot:1510887840098156546> Automod": ["alt-detect", "badword", "bully", "unbully"],
  "<:52974moderator:1483546579754422354> Moderation": ["addrole", "ban", "clear", "kick", "lock", "massunban", "modlog", "mute", "nuke", "removerole", "slowmode", "softban", "tempban", "to", "unban", "unlock", "unlockdown", "unmute", "unwarn", "warn", "warnings"],
  "<:392749ticket:1483546478659244062> Ticket": ["close", "embed-create", "reactionrole", "setupvoice", "starboard", "tadd", "ticket", "ticketstats", "tremove", "updateticket"],
  "<:member:1521336359476793495> Welcomer": ["welcome-test"],
  "<:Media:1521336747860955297> Music": ["247", "autoplay", "clearfilter", "de", "join", "leave", "loop", "nhacapo", "nhacmax", "nhacrs", "nhacturbo", "play", "queue", "skip", "stop", "tts", "volume"],
  "<:dev:1521336263356186624> Utils": ["addadmin", "addemoji", "adminlist", "ar", "autorespond", "botstats", "changelog", "dashboard", "debug", "eval-safe", "getdb", "grant", "maintenance", "monitor", "muteping", "ping-sys", "reload", "removeadmin", "restart", "revoke", "send", "setserver", "setup", "sysinfo", "tb", "trusted-role", "uptime", "base64", "color", "dictionary", "dns", "don", "ip", "language", "math-convert", "password", "qr", "qrcode", "scan", "serverinfo", "shorten", "timer", "timestamp", "userinfo"],
  "<:booster:1510887794841485372> Giveaway": ["giveaway"],
  "<:259203rules:1483546473139540060> Help": ["help", "botinfo", "wiki"],
  "<:AronaJoy:1495014795848454266> Fun": ["8ball", "afk", "ascii", "avatar", "banner", "baucua", "blackjack", "calculator", "caption", "change-my-mind", "choose", "coinflip", "connect4", "daovang", "dare", "deepfry", "define", "dice", "drake", "editsnipe", "emojiinfo", "fact", "guess", "hangman", "hug", "joke", "lode", "masoi", "meme", "memory", "minesweeper", "noitu", "nongtrai", "numberwar", "quiz", "rate", "reaction", "remindme", "riddle", "rockpaperscissors", "roleinfo", "roulette", "rps", "ship", "slots", "snake", "snipe", "taixiu", "this-is-fine", "tictactoe", "tower", "translate", "trivia", "truth", "uno", "weather", "wordle", "bet", "crash", "higherlow", "horse", "keno", "lotto", "poker", "scratch", "sicbo", "spin", "xocdia"],
  "<:DiscordHelper:1510887909811818581> Voice": ["mcserver"],
  "<:10389dororgbspin:1531869112291299348> More": ["addcoin", "balance", "baltop", "banggia", "bank", "beg", "buy", "cart", "checkout", "company", "coupon", "crime", "daily", "deposit", "estate", "fish", "gift", "give", "hunt", "inventory", "invest", "lottery", "napbank", "napthe", "order-history", "pay", "resetcoin", "richest", "rob", "sell", "shop", "sodu", "tax", "transfer", "weekly", "wishlist", "withdraw", "work", "adventure", "battle", "boss", "craft", "dungeon", "equip", "heal", "mine", "pet", "quest", "shop-rpg", "stats-rpg", "attendance", "bio", "birthday", "confession", "couple", "demote", "divorce", "duty", "fire", "hire", "kpi", "leave-approve", "leave-request", "marry", "marrylist", "nv", "offboard", "onboard", "payroll", "profile", "promote", "rep", "report-staff", "reputation", "resign", "review", "schedule", "sherlock", "stafflist", "task-assign", "task-list", "training", "ai", "aibuild", "analyze", "build", "code-ai", "imagine", "model", "summarize", "translate-ai", "challenge", "challenge-create", "challenge-end", "challenge-join", "challenge-leaderboard", "challenge-submit", "channelstats", "event", "event-cancel", "event-create", "event-join", "event-list", "event-winner", "form", "form-create", "form-list", "form-review", "form-submit", "form-template", "messagestats", "serverstats", "stats", "userstats", "voicestats", "akiki", "button-role", "check-host", "ck", "debt", "dropdown-role", "embed-panel", "emoji-info", "hub-broadcast", "hub-create", "hub-info", "hub-invite", "hub-join", "hub-leave", "hub-list", "invite", "invites", "leaderboard", "level", "online", "panel-create", "panel-delete", "panel-edit", "panel-list", "pluginscan", "poll", "poll-quick", "prestige", "rank", "reminder", "rewards", "ss", "suggest", "tier", "tiercheck", "top", "viethoa", "xp"]
};
module.exports = {
  name: 'help',
  aliases: ['h', 'commands'],
  description: 'help.help_98',
  category: 'Utility',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('help').setDescription('Xem danh sách lệnh của Khánh Linh').addStringOption(o => o.setName('command').setDescription('Tìm lệnh cụ thể')).setDMPermission(false),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const specific = isSlash ? interactionOrMessage.options.getString('command') : args[0];
    if (specific) {
      const cmd = client.aliases.get(specific.toLowerCase()) || client.commands.get(specific.toLowerCase());
      if (!cmd) return interactionOrMessage.reply({
        embeds: [new EmbedBuilder().setColor('#FF4757').setDescription(i18n.get(lang, "help.help_101", {
          param0: specific
        })).setFooter({
          text: i18n.get(lang, "help.help_102")
        })]
      });
      const embed = new EmbedBuilder().setColor('#7B2FBE').setTitle(i18n.get(lang, "help.help_103", {
        param0: cmd.name
      })).addFields({
        name: i18n.get(lang, "help.help_104"),
        value: cmd.description || 'N/A',
        inline: false
      }, {
        name: i18n.get(lang, "help.help_105"),
        value: cmd.category || 'N/A',
        inline: true
      }, {
        name: '⏱️ Cooldown',
        value: `${cmd.cooldown || 3}s`,
        inline: true
      }, {
        name: '🔗 Aliases',
        value: cmd.aliases?.join(', ') || i18n.get(lang, "help.help_106"),
        inline: true
      }).setFooter({
        text: i18n.get(lang, "help.help_107")
      });
      return isSlash ? interactionOrMessage.reply({
        embeds: [embed]
      }) : interactionOrMessage.reply({
        embeds: [embed]
      });
    }
    const {
      ActionRowBuilder,
      StringSelectMenuBuilder,
      ComponentType
    } = require('discord.js');
    const options = Object.keys(COMMAND_CATEGORIES).map(cat => {
      const parts = cat.split(' ');
      const emoji = parts.shift();
      const labelName = parts.join(' ');
      return {
        label: labelName,
        value: cat,
        emoji: emoji,
        description: i18n.get(lang, "help.help_108", {
          param0: labelName
        }).substring(0, 100)
      };
    });
    const selectMenu = new StringSelectMenuBuilder().setCustomId('help_category_select').setPlaceholder(i18n.get(lang, "help.help_109")).addOptions(options);
    const row = new ActionRowBuilder().addComponents(selectMenu);
    const helpDesc = `
- Prefix for this server is \`/\`
- Total commands: \`${client.commands.size}\`

**Main**
<:administration:1521336460274569429> : Security
<:bot:1510887840098156546> : Automod
<:52974moderator:1483546579754422354> : Moderation
<:392749ticket:1483546478659244062> : Ticket
<:member:1521336359476793495> : Welcomer
<:Media:1521336747860955297> : Music

**Extra**
<:dev:1521336263356186624> : Utils
<:booster:1510887794841485372> : Giveaway
<:259203rules:1483546473139540060> : Help
<:AronaJoy:1495014795848454266> : Fun
<:DiscordHelper:1510887909811818581> : Voice
<:10389dororgbspin:1531869112291299348> : More
`;

    const mainEmbed = new EmbedBuilder()
      .setColor('#2B2D31')
      .setTitle(`${client.user.username}`)
      .setDescription(helpDesc)
      .setThumbnail(client.user.displayAvatarURL({ dynamic: true }))
      .setFooter({
        text: i18n.get(lang, "help.help_112", {
          param0: client.commands.size
        })
      })
      .setTimestamp();
    const response = await (isSlash ? interactionOrMessage.reply({
      embeds: [mainEmbed],
      components: [row],
      fetchReply: true
    }) : interactionOrMessage.reply({
      embeds: [mainEmbed],
      components: [row]
    }));
    const collector = response.createMessageComponentCollector({
      componentType: ComponentType.StringSelect,
      time: 120000
    });
    collector.on('collect', async i => {
      const userId = isSlash ? interactionOrMessage.user.id : interactionOrMessage.author.id;
      if (i.user.id !== userId) {
        return i.reply({
          content: i18n.get(lang, "help.help_113"),
          flags: 64
        });
      }
      const selectedCategory = i.values[0];
      const commands = COMMAND_CATEGORIES[selectedCategory];
      const categoryEmbed = new EmbedBuilder().setColor('#7B2FBE').setTitle(i18n.get(lang, "help.help_114", {
        param0: selectedCategory
      })).setDescription(commands.map(c => `\`${c}\``).join(' ')).setFooter({
        text: i18n.get(lang, "help.help_115")
      }).setTimestamp();
      await i.update({
        embeds: [categoryEmbed],
        components: [row]
      });
    });
    collector.on('end', () => {
      selectMenu.setDisabled(true);
      const disabledRow = new ActionRowBuilder().addComponents(selectMenu);
      if (isSlash) {
        interactionOrMessage.editReply({
          components: [disabledRow]
        }).catch(() => {});
      } else {
        response.edit({
          components: [disabledRow]
        }).catch(() => {});
      }
    });
  }
};