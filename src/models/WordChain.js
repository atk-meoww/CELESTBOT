'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');

const WordChain = sequelize.define('WordChain', {
  channelId:  { type: DataTypes.STRING(30), primaryKey: true },
  guildId:    { type: DataTypes.STRING(30), allowNull: false },
  lastWord:   { type: DataTypes.STRING(100), defaultValue: null },
  lastPlayer: { type: DataTypes.STRING(30), defaultValue: null },
  usedWords:  { 
    type: DataTypes.TEXT, 
    defaultValue: '[]',
    get() {
      try { return JSON.parse(this.getDataValue('usedWords') || '[]'); }
      catch { return []; }
    },
    set(val) {
      this.setDataValue('usedWords', JSON.stringify(val));
    }
  }
}, { tableName: 'word_chains' });

module.exports = WordChain;
