'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');

const DashboardLog = sequelize.define('DashboardLog', {
  id:        { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  action:    { type: DataTypes.STRING(100), allowNull: false },
  module:    { type: DataTypes.STRING(50),  defaultValue: 'General' },
  guildId:   { type: DataTypes.STRING(30),  allowNull: false },
  adminId:   { type: DataTypes.STRING(30),  allowNull: false },
  ip:        { type: DataTypes.STRING(60),  defaultValue: null },
  data:      { type: DataTypes.TEXT,        defaultValue: null,
    get() { try { const v = this.getDataValue('data'); return v ? JSON.parse(v) : null; } catch { return null; } },
    set(v) { this.setDataValue('data', v !== null ? JSON.stringify(v) : null); }
  }
}, { tableName: 'dashboard_logs', indexes: [{ fields: ['adminId'] }] });

module.exports = DashboardLog;
