'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');

const Warn = sequelize.define('Warn', {
  id:          { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  guildId:     { type: DataTypes.STRING(30), allowNull: false },
  userId:      { type: DataTypes.STRING(30), allowNull: false },
  moderatorId: { type: DataTypes.STRING(30), allowNull: false },
  reason:      { type: DataTypes.TEXT,       defaultValue: 'Không có lý do' },
  active:      { type: DataTypes.BOOLEAN,    defaultValue: true }
}, { tableName: 'warns', indexes: [{ fields: ['guildId','userId'] }] });

module.exports = Warn;
