'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');

const ServerStats = sequelize.define('ServerStats', {
  guildId: {
    type: DataTypes.STRING(20),
    allowNull: false,
    primaryKey: true,
  },
  categoryId: {
    type: DataTypes.STRING(20),
    allowNull: true,
  },
  memberChId: {
    type: DataTypes.STRING(20),
    allowNull: true,
  },
  botChId: {
    type: DataTypes.STRING(20),
    allowNull: true,
  },
  boosterChId: {
    type: DataTypes.STRING(20),
    allowNull: true,
  },
  channelChId: {
    type: DataTypes.STRING(20),
    allowNull: true,
  }
}, {
  tableName: 'server_stats',
  timestamps: false
});

module.exports = ServerStats;
