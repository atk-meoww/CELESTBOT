'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');

const Autoresponder = sequelize.define('Autoresponder', {
  id:        { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  guildId:   { type: DataTypes.STRING(30), allowNull: false },
  trigger:   { type: DataTypes.STRING(200), allowNull: false },
  response:  { type: DataTypes.TEXT, allowNull: false },
  createdBy: { type: DataTypes.STRING(30), defaultValue: null }
}, {
  tableName: 'autoresponders',
  indexes: [{ unique: true, fields: ['guildId','trigger'] }]
});

module.exports = Autoresponder;
