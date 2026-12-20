'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');

const Level = sequelize.define('Level', {
  id:          { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  userId:      { type: DataTypes.STRING(30), allowNull: false },
  guildId:     { type: DataTypes.STRING(30), allowNull: false },
  xp:          { type: DataTypes.INTEGER, defaultValue: 0 },
  level:       { type: DataTypes.INTEGER, defaultValue: 0 },
  lastMessage: { type: DataTypes.DATE,    defaultValue: null }
}, {
  tableName: 'levels',
  indexes: [{ unique: true, fields: ['userId','guildId'] }, { fields: ['guildId','xp'] }]
});

module.exports = Level;
