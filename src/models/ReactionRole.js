'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');

const ReactionRole = sequelize.define('ReactionRole', {
  id:        { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  guildId:   { type: DataTypes.STRING(30), allowNull: false },
  messageId: { type: DataTypes.STRING(30), allowNull: false },
  emoji:     { type: DataTypes.STRING(100), allowNull: false },
  roleId:    { type: DataTypes.STRING(30), allowNull: false }
}, {
  tableName: 'reaction_roles',
  indexes: [{ unique: true, fields: ['messageId', 'emoji'] }]
});

module.exports = ReactionRole;
