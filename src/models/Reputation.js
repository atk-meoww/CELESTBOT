'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');

const Reputation = sequelize.define('Reputation', {
  id:      { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  fromId:  { type: DataTypes.STRING(30), allowNull: false },
  toId:    { type: DataTypes.STRING(30), allowNull: false },
  guildId: { type: DataTypes.STRING(30), allowNull: false },
}, { tableName: 'reputations' });

module.exports = Reputation;
