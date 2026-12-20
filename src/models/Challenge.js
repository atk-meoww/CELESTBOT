'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');

const Challenge = sequelize.define('Challenge', {
  id:          { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  guildId:     { type: DataTypes.STRING(30), allowNull: false },
  title:       { type: DataTypes.STRING(200), allowNull: false },
  description: { type: DataTypes.TEXT, defaultValue: '' },
  type:        { type: DataTypes.STRING(20), defaultValue: 'custom' },
  goalType:    { type: DataTypes.STRING(30), defaultValue: 'messages' },
  goalCount:   { type: DataTypes.INTEGER, defaultValue: 50 },
  rewardCoins: { type: DataTypes.INTEGER, defaultValue: 0 },
  rewardBadge: { type: DataTypes.STRING(50) },
  startDate:   { type: DataTypes.DATE, allowNull: false },
  endDate:     { type: DataTypes.DATE },
  createdBy:   { type: DataTypes.STRING(30), allowNull: false },
  status:      { type: DataTypes.STRING(20), defaultValue: 'active' }
}, { tableName: 'challenges', indexes: [{ fields: ['guildId', 'status'] }] });

module.exports = Challenge;
