'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');

const SystemMonitor = sequelize.define('SystemMonitor', {
  guildId:        { type: DataTypes.STRING(30), primaryKey: true },
  mcIp:           { type: DataTypes.STRING(100), defaultValue: '' },
  alertChannelId: { type: DataTypes.STRING(30), defaultValue: '' },
  pingThreshold:  { type: DataTypes.INTEGER, defaultValue: 200 },
  isOffline:      { type: DataTypes.BOOLEAN, defaultValue: false }
}, {
  tableName: 'system_monitor'
});

module.exports = SystemMonitor;
