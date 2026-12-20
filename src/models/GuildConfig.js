'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');

const GuildConfig = sequelize.define('GuildConfig', {
  id:                  { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  guildId:             { type: DataTypes.STRING(30), allowNull: false, unique: true },
  prefix:              { type: DataTypes.STRING(10),  defaultValue: '!' },
  language:            { type: DataTypes.STRING(2),   defaultValue: 'vi' },
  welcomeChannel:      { type: DataTypes.STRING(30),  defaultValue: null },
  welcomeMsg:          { type: DataTypes.STRING(300), defaultValue: null },
  welcomeBg:           { type: DataTypes.STRING(300), defaultValue: null },
  leaveChannel:        { type: DataTypes.STRING(30),  defaultValue: null },
  leaveMsg:            { type: DataTypes.STRING(300), defaultValue: null },
  logChannel:          { type: DataTypes.STRING(30),  defaultValue: null },
  ticketLogChannel:    { type: DataTypes.STRING(30),  defaultValue: null },
  announceChannel:     { type: DataTypes.STRING(30),  defaultValue: null },
  memberRoleId:        { type: DataTypes.STRING(30),  defaultValue: null },
  boostRoleId:         { type: DataTypes.STRING(30),  defaultValue: null },
  staffLogChannel:     { type: DataTypes.STRING(30),  defaultValue: null },
  suggestionChannel:   { type: DataTypes.STRING(30),  defaultValue: null },
  tiktokUsername:      { type: DataTypes.STRING(100), defaultValue: null },
  tiktokChannel:       { type: DataTypes.STRING(30),  defaultValue: null },
  tiktokRole:          { type: DataTypes.STRING(30),  defaultValue: null },
  lastTiktokVideo:     { type: DataTypes.STRING(300), defaultValue: null },
  mcAlertChannel:      { type: DataTypes.STRING(30),  defaultValue: null },
  mcLastStatus:        { type: DataTypes.STRING(10),  defaultValue: 'online' },
  tempVoiceCategory:   { type: DataTypes.STRING(30),  defaultValue: null },
  tempVoiceJoinChannel:{ type: DataTypes.STRING(30),  defaultValue: null },
  captchaRoleId:       { type: DataTypes.STRING(30),  defaultValue: null },
  captchaEnabled:      { type: DataTypes.BOOLEAN,     defaultValue: false },
  music247:            { type: DataTypes.BOOLEAN,     defaultValue: false },
  pingEmoji:           { type: DataTypes.STRING(100), defaultValue: null },

  lockdownChannels:    { type: DataTypes.TEXT, defaultValue: '[]', get() { try { return JSON.parse(this.getDataValue('lockdownChannels') || '[]'); } catch { return []; } }, set(v) { this.setDataValue('lockdownChannels', JSON.stringify(Array.isArray(v) ? v : [])); } },
  tempVoiceChannels:   { type: DataTypes.TEXT, defaultValue: '[]', get() { try { return JSON.parse(this.getDataValue('tempVoiceChannels') || '[]'); } catch { return []; } }, set(v) { this.setDataValue('tempVoiceChannels', JSON.stringify(Array.isArray(v) ? v : [])); } },
  warnEscalation:      { type: DataTypes.TEXT, defaultValue: JSON.stringify([{count:3,action:'mute',duration:3600000},{count:5,action:'mute',duration:86400000}]), get() { try { return JSON.parse(this.getDataValue('warnEscalation') || '[]'); } catch { return []; } }, set(v) { this.setDataValue('warnEscalation', JSON.stringify(v)); } },
  reactionRoles:       { type: DataTypes.TEXT, defaultValue: '[]', get() { try { return JSON.parse(this.getDataValue('reactionRoles') || '[]'); } catch { return []; } }, set(v) { this.setDataValue('reactionRoles', JSON.stringify(v)); } },
  disabledCommands:    { type: DataTypes.TEXT, defaultValue: '[]', get() { try { return JSON.parse(this.getDataValue('disabledCommands') || '[]'); } catch { return []; } }, set(v) { this.setDataValue('disabledCommands', JSON.stringify(Array.isArray(v) ? v : [])); } }
}, { tableName: 'guild_configs' });

module.exports = GuildConfig;
