'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');

const GuildForm = sequelize.define('GuildForm', {
  id:            { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  guildId:       { type: DataTypes.STRING(30), allowNull: false },
  name:          { type: DataTypes.STRING(100), allowNull: false },
  description:   { type: DataTypes.TEXT, defaultValue: '' },
  questions:     { type: DataTypes.TEXT, defaultValue: '[]',
    get() { try { return JSON.parse(this.getDataValue('questions') || '[]'); } catch { return []; } },
    set(v) { this.setDataValue('questions', JSON.stringify(Array.isArray(v) ? v : [])); }
  },
  logChannelId:  { type: DataTypes.STRING(30) },
  roleOnApprove: { type: DataTypes.STRING(30) },
  status:        { type: DataTypes.STRING(20), defaultValue: 'open' },
  createdBy:     { type: DataTypes.STRING(30), allowNull: false }
}, { tableName: 'guild_forms', indexes: [{ fields: ['guildId', 'status'] }] });

module.exports = GuildForm;
