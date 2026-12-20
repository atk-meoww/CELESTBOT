'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');

const Economy = sequelize.define('Economy', {
  id:        { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  userId:    { type: DataTypes.STRING(30), allowNull: false },
  guildId:   { type: DataTypes.STRING(30), allowNull: false },
  balance:   { type: DataTypes.BIGINT, defaultValue: 0 },
  bank:      { type: DataTypes.BIGINT, defaultValue: 0 },
  lastDaily: { type: DataTypes.DATE, defaultValue: null },
  lastWork:  { type: DataTypes.DATE, defaultValue: null },
  streak:    { type: DataTypes.INTEGER, defaultValue: 0 },
  inventory: { type: DataTypes.TEXT, defaultValue: '[]',
    get() { try { return JSON.parse(this.getDataValue('inventory') || '[]'); } catch { return []; } },
    set(v) { this.setDataValue('inventory', JSON.stringify(Array.isArray(v) ? v : [])); }
  }
}, {
  tableName: 'economy',
  indexes: [{ unique: true, fields: ['userId','guildId'] }]
});

module.exports = Economy;
