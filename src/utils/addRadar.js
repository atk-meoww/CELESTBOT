const { sequelize } = require('./db');
const SystemMonitor = require('../models/SystemMonitor');

async function main() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();

    await SystemMonitor.upsert({
      guildId: '1502912907862605864',
      mcIp: '103.161.119.134:25464',
      alertChannelId: '1502912907862605864',
      pingThreshold: 200,
      isOffline: false
    });

    console.log('✅ Thêm thành công Radar cho Minecraft Server 103.161.119.134:25464 !');
  } catch (error) {
    console.error('Lỗi:', error);
  } finally {
    await sequelize.close();
  }
}

main();
