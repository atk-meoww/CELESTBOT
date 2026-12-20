'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');

const Debt = sequelize.define('Debt', {
  id:          { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  guildId:     { type: DataTypes.STRING(30), allowNull: false },
  creditorId:  { type: DataTypes.STRING(30), allowNull: false },
  debtorId:    { type: DataTypes.STRING(30), allowNull: false },
  amount:      { type: DataTypes.BIGINT,     allowNull: false },
  description: { type: DataTypes.TEXT,       defaultValue: '' },
  status:      { type: DataTypes.ENUM('UNPAID','PAID'), defaultValue: 'UNPAID' },
  dueDate:     { type: DataTypes.DATE,       defaultValue: null }
}, { tableName: 'debts', indexes: [{ fields: ['guildId','debtorId'] }, { fields: ['guildId','creditorId'] }] });

module.exports = Debt;
