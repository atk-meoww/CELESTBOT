import discord
from discord.ext import commands, tasks
import json
import os
import asyncio

with open("token.txt", "r", encoding="utf-8") as f:
    BOT_TOKEN = f.read().strip()

BRAND_COLOR = 0x7289DA
ACCENT_CYAN = 0x00D4AA
ACCENT_ORANGE = 0xFF8C00
SUCCESS_GREEN = 0x2ECC71
ERROR_RED = 0xE74C3C
WARN_AMBER = 0xF39C12

intents = discord.Intents.default()
intents.message_content = True
intents.members = True
intents.guilds = True

bot = commands.Bot(command_prefix="!", intents=intents)

# Global storage
user_models: dict = {}
stats_channels: dict = {}

import builder  # noqa: E402
builder.setup(bot, BOT_TOKEN, user_models, stats_channels,
              BRAND_COLOR, ACCENT_CYAN, ACCENT_ORANGE,
              SUCCESS_GREEN, ERROR_RED, WARN_AMBER)

import manager
manager.setup(bot)


if __name__ == "__main__":
    async def main():
        # nạp lệnh raid (builder / manager)
        # nạp lệnh nhạc + bully
        await bot.load_extension("music")
        await bot.start(BOT_TOKEN)

    asyncio.run(main())