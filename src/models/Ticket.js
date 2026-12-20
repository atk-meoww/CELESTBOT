'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');

const Ticket = sequelize.define('Ticket', {
  id:           { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  guildId:      { type: DataTypes.STRING(30), allowNull: false },
  channelId:    { type: DataTypes.STRING(30), allowNull: false, unique: true },
  userId:       { type: DataTypes.STRING(30), allowNull: false },
  category:     { type: DataTypes.STRING(100), defaultValue: 'General' },
  status:       { type: DataTypes.ENUM('open','closed','pending','resolved'), defaultValue: 'open' },
  lastActivity: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  closedAt:     { type: DataTypes.DATE, defaultValue: null },
  transcriptUrl:{ type: DataTypes.TEXT, defaultValue: null }
}, {
  tableName: 'tickets',
  indexes: [{ fields: ['guildId','userId','status'] }]
});

module.exports = Ticket;