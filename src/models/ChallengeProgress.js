'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');

const ChallengeProgress = sequelize.define('ChallengeProgress', {
  id:            { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  challengeId:   { type: DataTypes.BIGINT, allowNull: false },
  guildId:       { type: DataTypes.STRING(30), allowNull: false },
  userId:        { type: DataTypes.STRING(30), allowNull: false },
  progress:      { type: DataTypes.INTEGER, defaultValue: 0 },
  completed:     { type: DataTypes.BOOLEAN, defaultValue: false },
  claimedReward: { type: DataTypes.BOOLEAN, defaultValue: false }
}, { tableName: 'challenge_progress', indexes: [{ unique: true, fields: ['challengeId', 'userId'] }, { fields: ['guildId', 'userId'] }] });

module.exports = ChallengeProgress;
