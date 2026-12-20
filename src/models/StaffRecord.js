const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');
const StaffRecord = sequelize.define('StaffRecord', {
  id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  guildId: { type: DataTypes.STRING(30), allowNull: false },
  userId: { type: DataTypes.STRING(30), allowNull: false },
  role: { type: DataTypes.STRING(100), defaultValue: 'Staff' },
  hiredAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  totalDutyMinutes: { type: DataTypes.INTEGER, defaultValue: 0 },
  dutyStartedAt: { type: DataTypes.DATE, defaultValue: null },
  isOnDuty: { type: DataTypes.BOOLEAN, defaultValue: false },
  kpiScore: { type: DataTypes.FLOAT, defaultValue: 0 },
  warnings: { type: DataTypes.INTEGER, defaultValue: 0 },
  leaveBalance: { type: DataTypes.INTEGER, defaultValue: 12 },
  notes: { type: DataTypes.TEXT, defaultValue: '' }
}, { tableName: 'staff_records' });
module.exports = StaffRecord;
