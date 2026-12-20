'use strict';
require('dotenv').config();
const { Sequelize } = require('sequelize');
const path = require('path');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '..', '..', 'database.sqlite'),
  logging: false,
  define: {
    timestamps: true
  }
});

async function connectDB() {
  try {
    await sequelize.authenticate();
    console.log('✅ SQLite connected successfully (Local Database)');

    const fs = require('fs');
    const modelsPath = path.join(__dirname, '..', 'models');
    fs.readdirSync(modelsPath).forEach(file => {
      if (file.endsWith('.js')) {
        require(path.join(modelsPath, file));
      }
    });

    try {
      const [arIndexes] = await sequelize.query("PRAGMA index_list(autoresponders)");
      const hasBadArIndex = arIndexes && arIndexes.some(i => i.name === 'sqlite_autoindex_autoresponders_1');
      if (hasBadArIndex) {
        console.log("🛠️  Migrating autoresponders table...");
        await sequelize.query("DROP INDEX IF EXISTS autoresponders_guild_id_trigger;");
        await sequelize.query("ALTER TABLE autoresponders RENAME TO autoresponders_old;");
        await sequelize.query(`CREATE TABLE IF NOT EXISTS "autoresponders" (
          "id" INTEGER PRIMARY KEY AUTOINCREMENT,
          "guildId" VARCHAR(30) NOT NULL,
          "trigger" VARCHAR(200) NOT NULL,
          "response" TEXT NOT NULL,
          "createdBy" VARCHAR(30) DEFAULT NULL,
          "createdAt" DATETIME NOT NULL,
          "updatedAt" DATETIME NOT NULL
        );`);
        await sequelize.query(`CREATE UNIQUE INDEX "autoresponders_guild_id_trigger" ON "autoresponders" ("guildId", "trigger");`);
        await sequelize.query(`INSERT INTO autoresponders ("id", "guildId", "trigger", "response", "createdBy", "createdAt", "updatedAt") 
                SELECT "id", "guildId", "trigger", "response", "createdBy", "createdAt", "updatedAt" FROM autoresponders_old;`);
        await sequelize.query("DROP TABLE autoresponders_old;");
        console.log("✅ Autoresponders table migrated successfully!");
      }

      const [blIndexes] = await sequelize.query("PRAGMA index_list(blacklists)");
      const hasBadBlIndex = blIndexes && blIndexes.some(i => i.name === 'sqlite_autoindex_blacklists_1');
      if (hasBadBlIndex) {
        console.log("🛠️  Migrating blacklists table...");
        await sequelize.query("DROP INDEX IF EXISTS blacklists_user_id_guild_id;");
        await sequelize.query("ALTER TABLE blacklists RENAME TO blacklists_old;");
        await sequelize.query(`CREATE TABLE IF NOT EXISTS "blacklists" (
          "id" INTEGER PRIMARY KEY AUTOINCREMENT,
          "userId" VARCHAR(30) NOT NULL,
          "guildId" VARCHAR(30) NOT NULL,
          "reason" TEXT DEFAULT 'Không có lý do',
          "addedBy" VARCHAR(30) DEFAULT NULL,
          "createdAt" DATETIME NOT NULL,
          "updatedAt" DATETIME NOT NULL
        );`);
        await sequelize.query(`CREATE UNIQUE INDEX "blacklists_user_id_guild_id" ON "blacklists" ("userId", "guildId");`);
        await sequelize.query(`INSERT INTO blacklists ("id", "userId", "guildId", "reason", "addedBy", "createdAt", "updatedAt") 
                SELECT "id", "userId", "guildId", "reason", "addedBy", "createdAt", "updatedAt" FROM blacklists_old;`);
        await sequelize.query("DROP TABLE blacklists_old;");
        console.log("✅ Blacklists table migrated successfully!");
      }

      const [iuIndexes] = await sequelize.query("PRAGMA index_list(InviteUsers)").catch(() => [[]]);
      const hasBadIuIndex = iuIndexes && iuIndexes.some(i => i.name === 'sqlite_autoindex_InviteUsers_1');
      if (hasBadIuIndex) {
        console.log("🛠️  Migrating InviteUsers table...");
        await sequelize.query("DROP INDEX IF EXISTS InviteUsers_guildId_userId;").catch(()=>{});
        await sequelize.query("ALTER TABLE InviteUsers RENAME TO InviteUsers_old;");
        await sequelize.query(`CREATE TABLE IF NOT EXISTS "InviteUsers" (
          "id" INTEGER PRIMARY KEY AUTOINCREMENT,
          "guildId" VARCHAR(255) NOT NULL,
          "userId" VARCHAR(255) NOT NULL,
          "regular" INTEGER DEFAULT 0,
          "leaves" INTEGER DEFAULT 0,
          "fake" INTEGER DEFAULT 0,
          "bonus" INTEGER DEFAULT 0,
          "createdAt" DATETIME NOT NULL,
          "updatedAt" DATETIME NOT NULL
        );`);
        await sequelize.query(`CREATE UNIQUE INDEX "InviteUsers_guildId_userId" ON "InviteUsers" ("guildId", "userId");`);
        await sequelize.query(`INSERT INTO InviteUsers ("id", "guildId", "userId", "regular", "leaves", "fake", "bonus", "createdAt", "updatedAt") 
                SELECT "id", "guildId", "userId", "regular", "leaves", "fake", "bonus", "createdAt", "updatedAt" FROM InviteUsers_old;`);
        await sequelize.query("DROP TABLE InviteUsers_old;");
        console.log("✅ InviteUsers table migrated successfully!");
      }

    } catch (e) {
      console.error("Migration error (can be ignored if table doesn't exist yet):", e.message);
    }

    await sequelize.sync({ alter: true });
    console.log('✅ All tables synced to database.sqlite');
  } catch (err) {
    console.error('❌ SQLite connection error:', err);
    process.exit(1);
  }
}

module.exports = { sequelize, connectDB };