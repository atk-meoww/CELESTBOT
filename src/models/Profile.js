'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');

const Profile = sequelize.define('Profile', {
  userId:  { type: DataTypes.STRING(30), allowNull: false },
  guildId: { type: DataTypes.STRING(30), allowNull: false },
  bio:     { type: DataTypes.STRING(200), defaultValue: '' },
  language:{ type: DataTypes.STRING(2), defaultValue: 'vi' },
  badges:  { 
    type: DataTypes.TEXT, 
    defaultValue: '[]',
    get() { 
      try { 
        return JSON.parse(this.getDataValue('badges') || '[]'); 
      } catch { 
        return []; 
      } 
    },
    set(v) { 
      this.setDataValue('badges', JSON.stringify(v)); 
    }
  }
}, { 
  tableName: 'profiles', 
  indexes: [{ unique: true, fields: ['userId','guildId'] }] 
});

module.exports = Profile;
