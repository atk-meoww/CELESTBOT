'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');

const Marriage = sequelize.define('Marriage', {
  id:        { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  user1Id:   { type: DataTypes.STRING(30), allowNull: false },
  user2Id:   { type: DataTypes.STRING(30), allowNull: false },
  guildId:   { type: DataTypes.STRING(30), allowNull: false },
  marriedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, { tableName: 'marriages' });

module.exports = Marriage;
