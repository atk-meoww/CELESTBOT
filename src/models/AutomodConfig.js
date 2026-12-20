'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');

const AutomodConfig = sequelize.define('AutomodConfig', {
  id:              { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  guildId:         { type: DataTypes.STRING(30), allowNull: false, unique: true },
  badwords:        { type: DataTypes.TEXT, defaultValue: '[]',
    get() { try { return JSON.parse(this.getDataValue('badwords') || '[]'); } catch { return []; } },
    set(v) { this.setDataValue('badwords', JSON.stringify(Array.isArray(v) ? v : [])); }
  },
  badwordsEnabled: { type: DataTypes.BOOLEAN, defaultValue: true },
  exemptRoles:     { type: DataTypes.TEXT, defaultValue: '[]',
    get() { try { return JSON.parse(this.getDataValue('exemptRoles') || '[]'); } catch { return []; } },
    set(v) { this.setDataValue('exemptRoles', JSON.stringify(Array.isArray(v) ? v : [])); }
  },
  exemptChannels:  { type: DataTypes.TEXT, defaultValue: '[]',
    get() { try { return JSON.parse(this.getDataValue('exemptChannels') || '[]'); } catch { return []; } },
    set(v) { this.setDataValue('exemptChannels', JSON.stringify(Array.isArray(v) ? v : [])); }
  },

  antiSpam: { type: DataTypes.TEXT, defaultValue: JSON.stringify({ enabled: false, threshold: 5, window: 5000, action: 'warn' }),
    get() { try { return JSON.parse(this.getDataValue('antiSpam')); } catch { return { enabled: false, threshold: 5, window: 5000, action: 'warn' }; } },
    set(v) { this.setDataValue('antiSpam', JSON.stringify(v)); }
  },

  antiRaid: { type: DataTypes.TEXT, defaultValue: JSON.stringify({ enabled: false, threshold: 10, window: 10000, action: 'lockdown', autoBackup: true }),
    get() { try { return JSON.parse(this.getDataValue('antiRaid')); } catch { return { enabled: false, threshold: 10, window: 10000, action: 'lockdown', autoBackup: true }; } },
    set(v) { this.setDataValue('antiRaid', JSON.stringify(v)); }
  },
  antiScam: { type: DataTypes.TEXT, defaultValue: JSON.stringify({ enabled: false, patterns: [], action: 'softban' }),
    get() { try { return JSON.parse(this.getDataValue('antiScam')); } catch { return { enabled: false, patterns: [], action: 'softban' }; } },
    set(v) { this.setDataValue('antiScam', JSON.stringify(v)); }
  },
  antiGhostPing: { type: DataTypes.BOOLEAN, defaultValue: true },

  antiLink: { type: DataTypes.TEXT, defaultValue: JSON.stringify({ enabled: false, exemptRoles: [], exemptChannels: [] }),
    get() { try { return JSON.parse(this.getDataValue('antiLink')); } catch { return { enabled: false, exemptRoles: [], exemptChannels: [] }; } },
    set(v) { this.setDataValue('antiLink', JSON.stringify(v)); }
  }
}, { tableName: 'automod_configs' });

module.exports = AutomodConfig;
