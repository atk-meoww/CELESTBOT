'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');

const TrapChannel = sequelize.define('TrapChannel', {
  id:          { type: DataTypes.BIGINT,     primaryKey: true, autoIncrement: true },
  guildId:     { type: DataTypes.STRING(30), allowNull: false },
  channelId:   { type: DataTypes.STRING(30), allowNull: false, unique: true },
  channelName: { type: DataTypes.STRING(100),defaultValue: 'trap' },
  createdBy:   { type: DataTypes.STRING(30), defaultValue: null },

  triggerCount:{ type: DataTypes.INTEGER,    defaultValue: 0 },
  active:      { type: DataTypes.BOOLEAN,    defaultValue: true }
}, {
  tableName: 'trap_channels',
  indexes: [{ fields: ['guildId'] }, { fields: ['channelId'] }]
});

module.exports = TrapChannel;
