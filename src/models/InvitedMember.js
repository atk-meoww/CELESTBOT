const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');

const InvitedMember = sequelize.define('InvitedMember', {
  guildId: { type: DataTypes.STRING, allowNull: false, unique: 'invited_composite' },
  userId: { type: DataTypes.STRING, allowNull: false, unique: 'invited_composite' },
  inviterId: { type: DataTypes.STRING, allowNull: false },
  code: { type: DataTypes.STRING, allowNull: true },
});

module.exports = InvitedMember;
