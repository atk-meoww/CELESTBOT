const { REST, Routes } = require('discord.js');

module.exports = {
  name: 'guildCreate',
  once: false,
  async execute(client, guild) {
    console.log(`[Auto-Deploy] Bot vừa tham gia server mới: ${guild.name} (${guild.id})`);
    
    let guildSlash = [];
    client.commands.forEach((cmd) => {
      if (cmd.data && typeof cmd.data.toJSON === 'function') {
        const json = cmd.data.toJSON();
        if (client.commands.size > 100 && (cmd.category === 'Action' || cmd.category === 'Economy' || cmd.category === 'Gambling')) {
          guildSlash.push(json);
        }
      }
    });

    if (guildSlash.length > 0) {
      try {
        const rest = new REST({ version: '10' }).setToken(client.token);
        await rest.put(Routes.applicationGuildCommands(client.user.id, guild.id), { body: guildSlash });
        console.log(`✅ [Auto-Deploy] Đã cập nhật thành công ${guildSlash.length} lệnh Slash GUILD cho server mới: ${guild.name}!`);
      } catch (err) {
        console.error(`❌ [Auto-Deploy] Lỗi khi cập nhật lệnh Slash cho server mới ${guild.name}:`, err.message);
      }
    }
  }
};
