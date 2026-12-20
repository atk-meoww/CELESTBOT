'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');

const ActivityLog = sequelize.define('ActivityLog', {
  id:        { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  guildId:   { type: DataTypes.STRING(30), allowNull: false },
  userId:    { type: DataTypes.STRING(30), allowNull: false },
  type:      { type: DataTypes.STRING(20), allowNull: false },
  channelId: { type: DataTypes.STRING(30) },
  count:     { type: DataTypes.INTEGER, defaultValue: 1 },
  date:      { type: DataTypes.DATEONLY, allowNull: false }
}, { tableName: 'activity_logs', indexes: [{ fields: ['guildId', 'userId', 'date'] }, { fields: ['guildId', 'date'] }] });

module.exports = ActivityLog;
