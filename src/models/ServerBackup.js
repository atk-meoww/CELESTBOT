'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');

/**
 * ServerBackup — lưu snapshot cấu trúc server (role, kênh, quyền, permission
 * overwrites) để khôi phục khi bị raid/nuke.
 *
 * `data` chứa toàn bộ snapshot dạng JSON (xem backupService.js#snapshotGuild).
 * Dùng LONGTEXT vì server lớn (nhiều kênh/role) có thể vượt quá giới hạn
 * 64KB của TEXT thường trên MySQL.
 */
const ServerBackup = sequelize.define('ServerBackup', {
  id:           { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  guildId:      { type: DataTypes.STRING(30), allowNull: false },
  label:        { type: DataTypes.STRING(150), defaultValue: 'Backup' },
  type:         { type: DataTypes.ENUM('manual', 'auto_raid', 'scheduled'), defaultValue: 'manual' },
  createdBy:    { type: DataTypes.STRING(30), defaultValue: 'system' },
  roleCount:    { type: DataTypes.INTEGER, defaultValue: 0 },
  channelCount: { type: DataTypes.INTEGER, defaultValue: 0 },
  data:         { type: DataTypes.TEXT('long'), allowNull: false }
}, {
  tableName: 'server_backups',
  indexes: [
    { fields: ['guildId'] },
    { fields: ['guildId', 'createdAt'] }
  ]
});

module.exports = ServerBackup;
