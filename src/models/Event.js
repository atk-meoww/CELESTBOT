'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');

const Event = sequelize.define('Event', {
  id:              { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  guildId:         { type: DataTypes.STRING(30), allowNull: false },
  title:           { type: DataTypes.STRING(200), allowNull: false },
  description:     { type: DataTypes.TEXT, defaultValue: '' },
  hostId:          { type: DataTypes.STRING(30), allowNull: false },
  channelId:       { type: DataTypes.STRING(30) },
  messageId:       { type: DataTypes.STRING(30) },
  startTime:       { type: DataTypes.DATE, allowNull: false },
  endTime:         { type: DataTypes.DATE },
  maxParticipants: { type: DataTypes.INTEGER, defaultValue: 0 },
  participants:    { type: DataTypes.TEXT, defaultValue: '[]',
    get() { try { return JSON.parse(this.getDataValue('participants') || '[]'); } catch { return []; } },
    set(v) { this.setDataValue('participants', JSON.stringify(Array.isArray(v) ? v : [])); }
  },
  status:          { type: DataTypes.STRING(20), defaultValue: 'upcoming' }
}, { tableName: 'events', indexes: [{ fields: ['guildId', 'status'] }] });

module.exports = Event;
