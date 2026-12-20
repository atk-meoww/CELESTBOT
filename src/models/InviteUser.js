const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');

const InviteUser = sequelize.define('InviteUser', {
  guildId: { type: DataTypes.STRING, allowNull: false, unique: 'invite_composite' },
  userId: { type: DataTypes.STRING, allowNull: false, unique: 'invite_composite' },
  regular: { type: DataTypes.INTEGER, defaultValue: 0 },
  leaves: { type: DataTypes.INTEGER, defaultValue: 0 },
  fake: { type: DataTypes.INTEGER, defaultValue: 0 },
  bonus: { type: DataTypes.INTEGER, defaultValue: 0 },
});

module.exports = InviteUser;
