'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');

const Blacklist = sequelize.define('Blacklist', {
  id:       { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  userId:   { type: DataTypes.STRING(30), allowNull: false },
  guildId:  { type: DataTypes.STRING(30), allowNull: false },
  reason:   { type: DataTypes.TEXT, defaultValue: 'Không có lý do' },
  addedBy:  { type: DataTypes.STRING(30), defaultValue: null }
}, { tableName: 'blacklists', indexes: [{ unique: true, fields: ['userId','guildId'] }] });

module.exports = Blacklist;
