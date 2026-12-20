'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');

const Suggestion = sequelize.define('Suggestion', {
  id:        { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  guildId:   { type: DataTypes.STRING(30), allowNull: false },
  userId:    { type: DataTypes.STRING(30), allowNull: false },
  content:   { type: DataTypes.TEXT,       allowNull: false },
  status:    { type: DataTypes.ENUM('PENDING','APPROVED','REJECTED'), defaultValue: 'PENDING' },
  messageId: { type: DataTypes.STRING(30), defaultValue: null },
  channelId: { type: DataTypes.STRING(30), defaultValue: null },
  staffNote: { type: DataTypes.TEXT,       defaultValue: null },
  handledBy: { type: DataTypes.STRING(30), defaultValue: null }
}, { tableName: 'suggestions' });

module.exports = Suggestion;
