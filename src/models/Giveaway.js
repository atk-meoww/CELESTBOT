'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');

const Giveaway = sequelize.define('Giveaway', {
  id:           { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  guildId:      { type: DataTypes.STRING(30), allowNull: false },
  channelId:    { type: DataTypes.STRING(30), allowNull: false },
  messageId:    { type: DataTypes.STRING(30), allowNull: false, unique: true },
  prize:        { type: DataTypes.STRING(500), allowNull: false },
  winnerCount:  { type: DataTypes.INTEGER, defaultValue: 1 },
  duration:     { type: DataTypes.BIGINT, allowNull: false },
  endsAt:       { type: DataTypes.DATE,   allowNull: false },
  hostId:       { type: DataTypes.STRING(30), allowNull: false },
  ended:        { type: DataTypes.BOOLEAN, defaultValue: false },
  participants: { type: DataTypes.TEXT, defaultValue: '[]',
    get() { try { return JSON.parse(this.getDataValue('participants') || '[]'); } catch { return []; } },
    set(v) { this.setDataValue('participants', JSON.stringify(Array.isArray(v) ? v : [])); }
  },
  winners:      { type: DataTypes.TEXT, defaultValue: '[]',
    get() { try { return JSON.parse(this.getDataValue('winners') || '[]'); } catch { return []; } },
    set(v) { this.setDataValue('winners', JSON.stringify(Array.isArray(v) ? v : [])); }
  }
}, { tableName: 'giveaways', indexes: [{ fields: ['ended','endsAt'] }] });

module.exports = Giveaway;
