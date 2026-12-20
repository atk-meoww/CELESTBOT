'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');

const Bully = sequelize.define('Bully', {
  id:          { type: DataTypes.BIGINT,     primaryKey: true, autoIncrement: true },
  guildId:     { type: DataTypes.STRING(30), allowNull: false },
  userId:      { type: DataTypes.STRING(30), allowNull: false },
  moderatorId: { type: DataTypes.STRING(30), allowNull: true }
}, {
  tableName: 'bullies',
  indexes: [{ fields: ['guildId', 'userId'] }]
});

module.exports = Bully;
