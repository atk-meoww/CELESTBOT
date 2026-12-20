'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');

const FormSubmission = sequelize.define('FormSubmission', {
  id:         { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  formId:     { type: DataTypes.BIGINT, allowNull: false },
  guildId:    { type: DataTypes.STRING(30), allowNull: false },
  userId:     { type: DataTypes.STRING(30), allowNull: false },
  answers:    { type: DataTypes.TEXT, defaultValue: '[]',
    get() { try { return JSON.parse(this.getDataValue('answers') || '[]'); } catch { return []; } },
    set(v) { this.setDataValue('answers', JSON.stringify(Array.isArray(v) ? v : [])); }
  },
  status:     { type: DataTypes.STRING(20), defaultValue: 'pending' },
  reviewedBy: { type: DataTypes.STRING(30) },
  reviewNote: { type: DataTypes.TEXT }
}, { tableName: 'form_submissions', indexes: [{ fields: ['formId', 'status'] }, { fields: ['guildId', 'userId'] }] });

module.exports = FormSubmission;
