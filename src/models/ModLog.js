'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');

const ModLog = sequelize.define('ModLog', {
  id:          { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  guildId:     { type: DataTypes.STRING(30), allowNull: false },
  userId:      { type: DataTypes.STRING(30), allowNull: false },
  moderatorId: { type: DataTypes.STRING(30), allowNull: false },
  action:      { type: DataTypes.ENUM('BAN','TEMPBAN','UNBAN','MUTE','TEMPMUTE','UNMUTE','KICK','SOFTBAN','WARN','LOCK','UNLOCK','CLEAR','NUKE','LOCKDOWN','UNLOCKDOWN','BACKUP','RESTORE'), allowNull: false },
  reason:      { type: DataTypes.TEXT,        defaultValue: 'Không có lý do' },
  duration:    { type: DataTypes.BIGINT,      defaultValue: null },
  expiresAt:   { type: DataTypes.DATE,        defaultValue: null },
  active:      { type: DataTypes.BOOLEAN,     defaultValue: true }
}, { tableName: 'mod_logs', indexes: [{ fields: ['guildId','userId'] }, { fields: ['active','expiresAt'] }] });

module.exports = ModLog;
