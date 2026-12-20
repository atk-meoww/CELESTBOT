'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');

const TrapLog = sequelize.define('TrapLog', {
  id:          { type: DataTypes.BIGINT,     primaryKey: true, autoIncrement: true },
  guildId:     { type: DataTypes.STRING(30), allowNull: false },
  userId:      { type: DataTypes.STRING(30), allowNull: false },
  channelId:   { type: DataTypes.STRING(30), defaultValue: null },

  status:      { type: DataTypes.ENUM('pending','muted','done'), defaultValue: 'pending' },
  muteUntil:   { type: DataTypes.DATE,       defaultValue: null },
  softbannedAt:{ type: DataTypes.DATE,       defaultValue: null }
}, {
  tableName: 'trap_logs',
  indexes: [
    { fields: ['guildId', 'userId'] },
    { fields: ['status'] }
  ]
});

module.exports = TrapLog;
