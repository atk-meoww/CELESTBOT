'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');

const Reminders = sequelize.define('Reminders', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.STRING,
    allowNull: false
  },
  guildId: {
    type: DataTypes.STRING,
    allowNull: false
  },
  channelId: {
    type: DataTypes.STRING,
    allowNull: false
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  remindAt: {
    type: DataTypes.DATE,
    allowNull: false
  }
}, {
  tableName: 'reminders',
  timestamps: true
});

module.exports = Reminders;
