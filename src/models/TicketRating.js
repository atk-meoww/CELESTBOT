'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');

const TicketRating = sequelize.define('TicketRating', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  guildId: { type: DataTypes.STRING(30), allowNull: false },
  ticketName: { type: DataTypes.STRING(100), allowNull: false },
  userId: { type: DataTypes.STRING(30), allowNull: false },
  rating: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1, max: 5 } }
}, { tableName: 'ticket_ratings' });

module.exports = TicketRating;
