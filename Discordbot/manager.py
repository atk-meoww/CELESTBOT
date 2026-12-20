"""
manager.py — Module quản lý bảo mật / anti-raid / anti-spam / trap channel
Import và gọi manager.setup(bot) TỪ bot.py, sau dòng builder.setup(...).

Ví dụ wiring trong bot.py:

    import manager
    manager.setup(bot)

Yêu cầu: discord.py >= 2.3 (dùng app_commands / slash commands).

Thay đổi so với bản trước:
  - Lưu trữ dữ liệu server chuyển từ guild_settings.json -> SQLite3 (guild_settings.db)
  - Sửa lỗi lệnh /sherlock: 'module' object is not callable
  - Trap channel: kiểm tra tính năng "Pause invites" của Discord trước khi tạo link mời,
    và tạo invite dùng 1 lần / hết hạn sớm thay vì invite vĩnh viễn không giới hạn
"""

import discord
from discord import app_commands
from discord.ext import commands
import json
import os
import sqlite3
import time
import re
from collections import defaultdict, deque
from datetime import timedelta
import asyncio

# ═════════════════════════════════════════════════════════════════════════════
#  CONFIG / PERSISTENCE  (SQLite3 thay cho JSON file)
# ═════════════════════════════════════════════════════════════════════════════

DB_FILE = "guild_settings.db"

DEFAULT_SETTINGS = {
    "antispamping": False,
    "antiraid": False,
    "badword": False,
    "trap_channel_id": None,
    "badword_counts": {},      # user_id (str) -> vi phạm count
    "autorespond": [],         # [{"trigger":.., "matchtype":.., "response":..}]
    # inviter_id (str) -> { invited_user_id (str) -> record }
    # record = {
    #   "account_created_at": iso str,
    #   "first_joined_at": iso str,
    #   "last_joined_at": iso str,
    #   "join_count": int,          # số lần user này join qua invite của inviter (kể cả rejoin)
    #   "in_server": bool,          # hiện có còn trong server không
    # }
    "invite_tracking": {},
}

FAKE_ACCOUNT_AGE_DAYS = 7  # account trẻ hơn số ngày này khi join -> nghi ngờ acc ảo


def _get_db_connection() -> sqlite3.Connection:
    """
    Mở một connection SQLite mới cho mỗi thao tác.
    Với quy mô 1 bot chạy trên vài chục/vài trăm server, việc mở connection
    ngắn hạn kiểu này đơn giản và an toàn hơn là giữ 1 connection dùng chung
    xuyên suốt (tránh lỗi 'database is locked' khi nhiều task async chạy).
    Nếu bot của bạn scale lên rất lớn, cân nhắc chuyển sang aiosqlite.
    """
    conn = sqlite3.connect(DB_FILE)
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS guild_settings (
            guild_id TEXT PRIMARY KEY,
            data     TEXT NOT NULL
        )
        """
    )
    return conn


def load_settings() -> dict:
    """Đọc toàn bộ settings của tất cả guild từ SQLite vào 1 dict trong RAM."""
    result: dict = {}
    conn = _get_db_connection()
    try:
        cur = conn.execute("SELECT guild_id, data FROM guild_settings")
        for guild_id, data in cur.fetchall():
            try:
                result[guild_id] = json.loads(data)
            except json.JSONDecodeError:
                continue
    finally:
        conn.close()
    return result


def save_settings(data: dict) -> None:
    """Ghi đè toàn bộ settings (dict guild_id -> settings) xuống SQLite."""
    conn = _get_db_connection()
    try:
        with conn:
            for guild_id, settings in data.items():
                conn.execute(
                    """
                    INSERT INTO guild_settings (guild_id, data) VALUES (?, ?)
                    ON CONFLICT(guild_id) DO UPDATE SET data = excluded.data
                    """,
                    (str(guild_id), json.dumps(settings, ensure_ascii=False)),
                )
    finally:
        conn.close()


def save_guild_settings(guild_id: int, settings: dict) -> None:
    """Ghi (upsert) settings của MỘT guild — rẻ hơn save_settings() khi chỉ 1 server đổi."""
    conn = _get_db_connection()
    try:
        with conn:
            conn.execute(
                """
                INSERT INTO guild_settings (guild_id, data) VALUES (?, ?)
                ON CONFLICT(guild_id) DO UPDATE SET data = excluded.data
                """,
                (str(guild_id), json.dumps(settings, ensure_ascii=False)),
            )
    finally:
        conn.close()


guild_settings: dict = load_settings()


def get_settings(guild_id: int) -> dict:
    gid = str(guild_id)
    if gid not in guild_settings:
        guild_settings[gid] = json.loads(json.dumps(DEFAULT_SETTINGS))
        save_guild_settings(gid, guild_settings[gid])
    return guild_settings[gid]


def persist(guild_id: int | None = None) -> None:
    """
    Lưu settings xuống SQLite.
    - persist(guild_id): chỉ ghi 1 guild (nhanh, nên dùng khi biết guild nào vừa đổi).
    - persist(): ghi lại toàn bộ (giữ để tương thích với code cũ gọi persist() không tham số).
    """
    if guild_id is not None:
        save_guild_settings(guild_id, guild_settings[str(guild_id)])
    else:
        save_settings(guild_settings)


# ═════════════════════════════════════════════════════════════════════════════
#  BADWORD LIST (mở rộng thoải mái trong file badwords.json nếu muốn)
#  Đây là danh sách cơ bản mang tính minh hoạ — admin nên tự bổ sung thêm.
# ═════════════════════════════════════════════════════════════════════════════

BADWORDS = {
    # ---- English: core profanity + common variants ----
    "fuck", "fucker", "fucking", "fuckin", "motherfucker", "fck", "fuk",
    "shit", "bullshit", "shitty", "sht",
    "bitch", "biatch", "b1tch",
    "asshole", "ass hole", "arsehole",
    "cunt", "c*nt",
    "whore", "slut", "hoe",
    "dick", "dickhead", "d1ck",
    "pussy", "p*ssy",
    "bastard",
    "retard", "retarded",
    "faggot", "fag", "f*ggot",
    "nigger", "nigga", "n1gger",
    "twat", "wanker", "prick",
    "cock", "cocksucker",
    # ---- Vietnamese / teencode: nhóm "đm - địt" ----
    "dm", "đm", "dmm", "đmm", "dcm", "đcm", "dkm", "đkm",
    "địt", "dit me", "địt mẹ", "đjt", "djt",
    "đụ", "du me", "đụ mẹ", "duma",
    # ---- nhóm "cặc - lồn - buồi" ----
    "cặc", "cac", "lồn", "lon", "buồi", "buoi", "loz", "lozz",
    "vãi lồn", "vai lon", "vl", "vcl", "vcđ", "vlon",
    # ---- nhóm chửi tục khác ----
    "cc", "clm", "cmm", "clgt", "sml", "smell", "ml", "đĩ", "di me",
    "đĩ mẹ", "con đĩ", "thằng đĩ",
    "đéo", "deo", "đé0",
    # ---- nhóm mắng/miệt thị ----
    "ngu", "óc chó", "oc cho", "óc lợn", "oc lon", "não chó", "não phẳng",
    "đồ chó", "thằng chó", "con chó", "chó chết", "cho chet",
    "súc vật", "suc vat", "đồ súc vật",
    "thằng khốn", "con khốn", "khốn nạn", "khon nan",
    "đĩ điếm", "điếm", "diem",
    "mất dạy", "mat day", "vô học", "vo hoc",
    "ngu như bò", "ngu như chó", "óc bã đậu",
    # ---- viết tắt hay dùng để né lọc ----
    "d.m", "d*m", "đ.m", "c.c", "l.n", "b.o.i",
}

WORD_BOUNDARY_RE_CACHE: dict[str, re.Pattern] = {}


def contains_badword(content: str) -> bool:
    lowered = content.lower()
    for word in BADWORDS:
        pat = WORD_BOUNDARY_RE_CACHE.get(word)
        if pat is None:
            pat = re.compile(r"(?<![\wÀ-ỹ])" + re.escape(word) + r"(?![\wÀ-ỹ])", re.IGNORECASE)
            WORD_BOUNDARY_RE_CACHE[word] = pat
        if pat.search(lowered):
            return True
    return False


# ═════════════════════════════════════════════════════════════════════════════
#  RUNTIME TRACKING (in-memory, reset khi bot restart)
# ═════════════════════════════════════════════════════════════════════════════

# antispamping: đếm số lần user mention @everyone/@here hoặc role trong window
EVERYONE_MENTION_LOG: dict[int, deque] = defaultdict(deque)   # user_id -> timestamps
ROLE_MENTION_LOG: dict[int, deque] = defaultdict(deque)       # user_id -> timestamps
MENTION_WINDOW_SECONDS = 30
EVERYONE_MENTION_LIMIT = 3    # > 3 lần
ROLE_MENTION_LIMIT = 4        # > 4 lần

# antiraid: đếm tần suất gửi tin nhắn / dùng slash command
MESSAGE_LOG: dict[int, deque] = defaultdict(deque)     # user_id -> timestamps
INTERACTION_LOG: dict[int, deque] = defaultdict(deque)  # user_id -> timestamps
RAID_WINDOW_SECONDS = 8
RAID_MESSAGE_LIMIT = 5        # > 5 lần trong window -> kick

# invite tracking: cache uses hiện tại của mỗi invite để tính diff khi có join
# guild_id -> { invite_code -> uses }
INVITE_USE_CACHE: dict[int, dict[str, int]] = defaultdict(dict)


def _trim(dq: deque, window: float):
    now = time.time()
    while dq and now - dq[0] > window:
        dq.popleft()


# ═════════════════════════════════════════════════════════════════════════════
#  SETUP
# ═════════════════════════════════════════════════════════════════════════════

def setup(bot: commands.Bot):

    tree = bot.tree

    # ─────────────────────────────────────────────────────────────────────
    #  /trap — tạo kênh bẫy "general"
    # ─────────────────────────────────────────────────────────────────────

    @tree.command(name="trap", description="Tạo kênh bẫy #general (softban ngay khi có người nhắn vào)")
    @app_commands.checks.has_permissions(administrator=True)
    async def trap_cmd(interaction: discord.Interaction):
        guild = interaction.guild
        if guild is None:
            return await interaction.response.send_message("Lệnh này chỉ dùng trong server.", ephemeral=True)

        await interaction.response.defer(ephemeral=True)

        overwrites = {
            guild.default_role: discord.PermissionOverwrite(
                view_channel=True,
                send_messages=True,
                read_message_history=True,
            ),
            guild.me: discord.PermissionOverwrite(
                view_channel=True,
                send_messages=True,
                manage_messages=True,
                ban_members=True,
                create_instant_invite=True,
            ),
        }

        channel = await guild.create_text_channel(
            name="general",
            overwrites=overwrites,
            reason="Tạo kênh bẫy (trap channel) chống raid",
        )

        settings = get_settings(guild.id)
        settings["trap_channel_id"] = channel.id
        persist(guild.id)

        warn_embed = discord.Embed(
            title="⚠️ CẢNH BÁO — KÊNH BẪY",
            description=(
                "Đây là kênh bẫy Mr Beast, nhắn vào đây sẽ bị softban ngay lập tức "
                "do bot auto nên đừng thử"
            ),
            color=0xE74C3C,
        )
        await channel.send(embed=warn_embed)

        warning = ""
        if "INVITES_DISABLED" in guild.features:
            warning = (
                "\n⚠️ Lưu ý: server này đang bật **Pause invites** (Safety Setup), "
                "nên link mời khi softban sẽ không hoạt động cho tới khi admin tắt tính năng đó."
            )

        await interaction.followup.send(f"Đã tạo kênh bẫy {channel.mention}.{warning}", ephemeral=True)

    # ─────────────────────────────────────────────────────────────────────
    #  /secure <option> <on/off>
    # ─────────────────────────────────────────────────────────────────────

    @tree.command(name="secure", description="Bật/tắt các tính năng bảo mật của server")
    @app_commands.describe(option="Tính năng cần chỉnh", mode="Bật hoặc tắt")
    @app_commands.choices(
        option=[
            app_commands.Choice(name="antispamping", value="antispamping"),
            app_commands.Choice(name="antiraid", value="antiraid"),
            app_commands.Choice(name="badword", value="badword"),
        ],
        mode=[
            app_commands.Choice(name="on", value="on"),
            app_commands.Choice(name="off", value="off"),
        ],
    )
    @app_commands.checks.has_permissions(manage_guild=True)
    async def secure_cmd(interaction: discord.Interaction, option: app_commands.Choice[str], mode: app_commands.Choice[str]):
        guild = interaction.guild
        if guild is None:
            return await interaction.response.send_message("Lệnh này chỉ dùng trong server.", ephemeral=True)

        settings = get_settings(guild.id)
        settings[option.value] = (mode.value == "on")
        persist(guild.id)

        state_text = "✅ BẬT" if mode.value == "on" else "❌ TẮT"
        await interaction.response.send_message(
            f"Đã {state_text} tính năng **{option.value}** cho server này.",
            ephemeral=True,
        )

    # ─────────────────────────────────────────────────────────────────────
    #  /invites <user>
    # ─────────────────────────────────────────────────────────────────────

    @tree.command(name="invites", description="Xem chi tiết invite của một thành viên: thật/ảo/đã out/rejoin")
    @app_commands.describe(user="Người cần kiểm tra")
    async def invites_cmd(interaction: discord.Interaction, user: discord.Member):
        guild = interaction.guild
        if guild is None:
            return await interaction.response.send_message("Lệnh này chỉ dùng trong server.", ephemeral=True)

        await interaction.response.defer()

        try:
            invites = await guild.invites()
        except discord.Forbidden:
            return await interaction.followup.send(
                "Bot thiếu quyền `Manage Server` để xem danh sách invite.", ephemeral=True
            )

        user_invites = [inv for inv in invites if inv.inviter and inv.inviter.id == user.id]
        raw_total_uses = sum(inv.uses or 0 for inv in user_invites)

        settings = get_settings(guild.id)
        bucket = settings["invite_tracking"].get(str(user.id), {})

        now = discord.utils.utcnow()
        real_count = 0
        fake_count = 0
        left_count = 0
        rejoin_padding = 0  # số lượt "join thêm" từ user đã join trước đó (không tính là invite mới)

        for _, rec in bucket.items():
            join_count = rec.get("join_count", 1)
            if join_count > 1:
                rejoin_padding += (join_count - 1)

            in_server = rec.get("in_server", True)
            if not in_server:
                left_count += 1
                continue

            try:
                created_at = discord.utils.parse_time(rec["account_created_at"]) if isinstance(rec["account_created_at"], str) else None
            except Exception:
                created_at = None

            # fallback parse ISO
            if created_at is None:
                from datetime import datetime
                try:
                    created_at = datetime.fromisoformat(rec["account_created_at"])
                except Exception:
                    created_at = None

            is_new_account = False
            if created_at is not None:
                # đảm bảo cùng timezone-awareness
                if created_at.tzinfo is None:
                    created_at = created_at.replace(tzinfo=now.tzinfo)
                age_days = (now - created_at).total_seconds() / 86400
                is_new_account = age_days < FAKE_ACCOUNT_AGE_DAYS

            if is_new_account:
                fake_count += 1
            else:
                real_count += 1

        embed = discord.Embed(
            title=f"📨 Invites của {user.display_name}",
            color=0x00D4AA,
        )
        embed.add_field(name="Tổng lượt dùng (Discord uses)", value=str(raw_total_uses), inline=True)
        embed.add_field(name="Số link đang tạo", value=str(len(user_invites)), inline=True)
        embed.add_field(name="\u200b", value="\u200b", inline=True)

        embed.add_field(
            name="✅ Invite thật",
            value=f"{real_count} (còn trong server, acc ≥ {FAKE_ACCOUNT_AGE_DAYS} ngày tuổi)",
            inline=False,
        )
        embed.add_field(
            name="🚩 Invite nghi ảo (acc mới)",
            value=f"{fake_count} (acc tạo < {FAKE_ACCOUNT_AGE_DAYS} ngày trước khi join)",
            inline=False,
        )
        embed.add_field(
            name="🚪 Đã rời server",
            value=str(left_count),
            inline=False,
        )
        embed.add_field(
            name="🔁 Nghi invite clone / spam out-vào-lại",
            value=(
                f"{rejoin_padding} lượt join lặp lại từ cùng 1 người "
                "(không tính thêm vào invite thật)"
            ),
            inline=False,
        )

        if user_invites:
            top = sorted(user_invites, key=lambda i: i.uses or 0, reverse=True)[:5]
            lines = [f"`{inv.code}` — {inv.uses or 0} lượt" for inv in top]
            embed.add_field(name="Top links", value="\n".join(lines), inline=False)

        embed.set_footer(
            text="Lưu ý: số liệu 'thật/ảo/rejoin' chỉ tính từ khi bot được bật tracking, "
            "không hồi cứu được lịch sử trước đó."
        )

        await interaction.followup.send(embed=embed)

    # ─────────────────────────────────────────────────────────────────────
    #  /autorespond <response> <matchtype> <trigger>
    # ─────────────────────────────────────────────────────────────────────

    @tree.command(name="autorespond", description="Thêm quy tắc tự động trả lời theo từ khoá")
    @app_commands.describe(
        response="Nội dung bot sẽ trả lời",
        matchtype="Kiểu khớp từ khoá",
        trigger="Từ khoá kích hoạt",
    )
    @app_commands.choices(
        matchtype=[
            app_commands.Choice(name="bắt đầu bằng (startswith)", value="startswith"),
            app_commands.Choice(name="kết thúc bằng (endswith)", value="endswith"),
            app_commands.Choice(name="có chứa (contains)", value="contains"),
        ]
    )
    @app_commands.checks.has_permissions(manage_guild=True)
    async def autorespond_cmd(
        interaction: discord.Interaction,
        response: str,
        matchtype: app_commands.Choice[str],
        trigger: str,
    ):
        guild = interaction.guild
        if guild is None:
            return await interaction.response.send_message("Lệnh này chỉ dùng trong server.", ephemeral=True)

        settings = get_settings(guild.id)
        settings["autorespond"].append({
            "trigger": trigger.lower(),
            "matchtype": matchtype.value,
            "response": response,
        })
        persist(guild.id)

        await interaction.response.send_message(
            f"Đã thêm autorespond: `{matchtype.value}` → `{trigger}` ⟶ `{response}`",
            ephemeral=True,
        )

    # ─────────────────────────────────────────────────────────────────────
    #  EVENT: on_message — trap channel, antispamping, antiraid, badword,
    #  autorespond
    # ─────────────────────────────────────────────────────────────────────

    async def on_message_manager(message: discord.Message):
        if message.guild is None or message.author.bot:
            return

        guild = message.guild
        settings = get_settings(guild.id)
        member = message.author

        # ---- TRAP CHANNEL ----
        trap_id = settings.get("trap_channel_id")
        if trap_id and message.channel.id == trap_id:
            try:
                await message.delete()
            except discord.HTTPException:
                pass

            # Nếu server đang bật "Pause invites" (Safety Setup) thì MỌI invite
            # (kể cả cái vừa tạo) sẽ hiện "Invite Invalid" khi bấm vào.
            # Việc antiraid/trap ban nhiều người liên tiếp cũng có thể khiến
            # Discord tự động bật tính năng này để chống raid.
            invite_link = None
            invites_paused = "INVITES_DISABLED" in guild.features

            if not invites_paused:
                try:
                    invite = await message.channel.create_invite(
                        max_age=600,       # hết hạn sau 10 phút thay vì vĩnh viễn
                        max_uses=1,        # dùng được đúng 1 lần
                        unique=True,
                        reason="Trap channel softban",
                    )
                    invite_link = invite.url
                except (discord.Forbidden, discord.HTTPException):
                    invite_link = None

            try:
                if invite_link:
                    await member.send(
                        "Bạn vừa nhắn vào kênh bẫy nên đã bị softban khỏi server. "
                        f"Bạn có thể quay lại bằng link: {invite_link}"
                    )
                elif invites_paused:
                    await member.send(
                        "Bạn vừa nhắn vào kênh bẫy nên đã bị softban khỏi server. "
                        "Server hiện đang tạm khoá link mời (invite paused), vui lòng liên hệ "
                        "admin để được mời lại thủ công."
                    )
                else:
                    await member.send(
                        "Bạn vừa nhắn vào kênh bẫy nên đã bị softban khỏi server. "
                        "Bot không tạo được link mời (thiếu quyền hoặc lỗi Discord), "
                        "vui lòng liên hệ admin để được mời lại."
                    )
            except discord.HTTPException:
                pass  # DM đóng

            try:
                await guild.ban(member, reason="Nhắn vào kênh bẫy (trap channel)", delete_message_seconds=0)
            except discord.HTTPException:
                pass
            else:
                try:
                    await guild.unban(member, reason="Softban - trap channel")
                except discord.HTTPException:
                    pass

            return  # không cần xử lý thêm cho message này

        # ---- ANTISPAMPING (mass @everyone / role mention) ----
        if settings.get("antispamping"):
            now = time.time()

            if message.mention_everyone:
                dq = EVERYONE_MENTION_LOG[member.id]
                dq.append(now)
                _trim(dq, MENTION_WINDOW_SECONDS)
                if len(dq) > EVERYONE_MENTION_LIMIT:
                    await _punish_spammer(guild, member, "spam @everyone/@here")
                    dq.clear()
                    return

            if message.role_mentions:
                dq = ROLE_MENTION_LOG[member.id]
                dq.append(now)
                _trim(dq, MENTION_WINDOW_SECONDS)
                if len(dq) > ROLE_MENTION_LIMIT:
                    await _punish_spammer(guild, member, "spam tag role")
                    dq.clear()
                    return

        # ---- ANTIRAID (message flood) ----
        if settings.get("antiraid"):
            dq = MESSAGE_LOG[member.id]
            dq.append(time.time())
            _trim(dq, RAID_WINDOW_SECONDS)
            if len(dq) > RAID_MESSAGE_LIMIT:
                await _kick_raider(guild, member, "spam chat liên tục (antiraid)")
                dq.clear()
                return

        # ---- BADWORD FILTER ----
        if settings.get("badword") and contains_badword(message.content):
            try:
                await message.delete()
            except discord.HTTPException:
                pass

            counts = settings["badword_counts"]
            uid = str(member.id)
            counts[uid] = counts.get(uid, 0) + 1
            n = counts[uid]
            persist(guild.id)

            try:
                await member.send(
                    f"⚠️ Tin nhắn của bạn tại **{guild.name}** chứa từ ngữ không phù hợp và đã bị xoá. "
                    f"Đây là vi phạm thứ **{n}** của bạn."
                )
            except discord.HTTPException:
                pass

            timeout_map = {3: 5 * 60, 5: 30 * 60, 8: 2 * 60 * 60, 10: 24 * 60 * 60}
            if n in timeout_map:
                try:
                    await member.timeout(
                        timedelta(seconds=timeout_map[n]),
                        reason=f"Badword vi phạm lần thứ {n}",
                    )
                    try:
                        await member.send(
                            f"⏱️ Bạn đã bị timeout do vi phạm badword {n} lần."
                        )
                    except discord.HTTPException:
                        pass
                except discord.HTTPException:
                    pass
            return

        # ---- AUTORESPOND ----
        content_lower = message.content.lower()
        for rule in settings.get("autorespond", []):
            trig = rule["trigger"]
            mtype = rule["matchtype"]
            matched = (
                (mtype == "startswith" and content_lower.startswith(trig))
                or (mtype == "endswith" and content_lower.endswith(trig))
                or (mtype == "contains" and trig in content_lower)
            )
            if matched:
                await message.channel.send(rule["response"])
                break

    bot.add_listener(on_message_manager, "on_message")

    # ─────────────────────────────────────────────────────────────────────
    #  EVENT: on_interaction — bắt spam slash command (antiraid áp dụng cả
    #  với user apps / user-installed commands, không chỉ guild command)
    # ─────────────────────────────────────────────────────────────────────

    async def on_interaction_manager(interaction: discord.Interaction):
        if interaction.type != discord.InteractionType.application_command:
            return
        if interaction.guild is None or interaction.user is None:
            return

        settings = get_settings(interaction.guild.id)
        if not settings.get("antiraid"):
            return

        member = interaction.guild.get_member(interaction.user.id)
        if member is None or member.bot:
            return

        dq = INTERACTION_LOG[member.id]
        dq.append(time.time())
        _trim(dq, RAID_WINDOW_SECONDS)
        if len(dq) > RAID_MESSAGE_LIMIT:
            await _kick_raider(interaction.guild, member, "spam slash command (antiraid)")
            dq.clear()

    bot.add_listener(on_interaction_manager, "on_interaction")

    # ─────────────────────────────────────────────────────────────────────
    #  INVITE TRACKING: cache uses, phát hiện ai mời, real/fake/rejoin
    # ─────────────────────────────────────────────────────────────────────

    async def _cache_guild_invites(guild: discord.Guild):
        try:
            invites = await guild.invites()
        except discord.HTTPException:
            return
        INVITE_USE_CACHE[guild.id] = {inv.code: (inv.uses or 0) for inv in invites}

    async def on_ready_manager():
        for g in bot.guilds:
            await _cache_guild_invites(g)

    bot.add_listener(on_ready_manager, "on_ready")

    async def on_invite_create_manager(invite: discord.Invite):
        if invite.guild is None:
            return
        INVITE_USE_CACHE[invite.guild.id][invite.code] = invite.uses or 0

    bot.add_listener(on_invite_create_manager, "on_invite_create")

    async def on_invite_delete_manager(invite: discord.Invite):
        if invite.guild is None:
            return
        INVITE_USE_CACHE[invite.guild.id].pop(invite.code, None)

    bot.add_listener(on_invite_delete_manager, "on_invite_delete")

    async def on_member_join_manager(member: discord.Member):
        guild = member.guild
        try:
            current_invites = await guild.invites()
        except discord.HTTPException:
            return

        cache = INVITE_USE_CACHE[guild.id]
        used_invite = None
        for inv in current_invites:
            prev_uses = cache.get(inv.code, 0)
            if (inv.uses or 0) > prev_uses:
                used_invite = inv
                break

        # cập nhật lại cache dù có tìm ra invite hay không
        INVITE_USE_CACHE[guild.id] = {inv.code: (inv.uses or 0) for inv in current_invites}

        if used_invite is None or used_invite.inviter is None:
            return  # có thể là vanity URL hoặc không xác định được

        settings = get_settings(guild.id)
        tracking = settings["invite_tracking"]
        inviter_id = str(used_invite.inviter.id)
        invited_id = str(member.id)

        bucket = tracking.setdefault(inviter_id, {})
        now_iso = discord.utils.utcnow().isoformat()

        if invited_id in bucket:
            # user này đã từng join qua invite của người này trước đây -> rejoin
            record = bucket[invited_id]
            record["join_count"] = record.get("join_count", 1) + 1
            record["last_joined_at"] = now_iso
            record["in_server"] = True
        else:
            bucket[invited_id] = {
                "account_created_at": member.created_at.isoformat(),
                "first_joined_at": now_iso,
                "last_joined_at": now_iso,
                "join_count": 1,
                "in_server": True,
            }
        persist(guild.id)

    bot.add_listener(on_member_join_manager, "on_member_join")

    async def on_member_remove_manager(member: discord.Member):
        guild = member.guild
        settings = get_settings(guild.id)
        tracking = settings["invite_tracking"]
        invited_id = str(member.id)

        for bucket in tracking.values():
            if invited_id in bucket:
                bucket[invited_id]["in_server"] = False
        persist(guild.id)

    bot.add_listener(on_member_remove_manager, "on_member_remove")

    # ─────────────────────────────────────────────────────────────────────
    #  /sherlock – Tra cứu username trên các nền tảng xã hội (dùng Sherlock)
    # ─────────────────────────────────────────────────────────────────────
    try:
        # sherlock_project.sherlock LÀ MỘT MODULE, không phải hàm.
        # Hàm thật nằm bên trong: sherlock_project.sherlock.sherlock
        from sherlock_project.sherlock import sherlock as sherlock_run
        from sherlock_project.notify import QueryNotify
        from sherlock_project.result import QueryStatus
        from sherlock_project.sites import SitesInformation
        SHERLOCK_AVAILABLE = True
    except ImportError:
        SHERLOCK_AVAILABLE = False

    def _run_sherlock_sync(username: str, include_nsfw: bool, timeout_seconds: int) -> dict:
        """
        Chạy sherlock ĐỒNG BỘ (blocking) — luôn gọi hàm này qua
        loop.run_in_executor(...) để không chặn event loop của bot.

        Trả về: dict {tên_site: url} chỉ gồm các site được xác nhận CLAIMED.
        """
        sites = SitesInformation(data_file_path=None)  # dùng data.json có sẵn trong package
        site_data = {site.name: site.information for site in sites}

        if not include_nsfw:
            site_data = {
                name: info for name, info in site_data.items()
                if not info.get("isNSFW")
            }

        class _SilentNotify(QueryNotify):
            """Notifier câm — sherlock cần 1 object notify, nhưng ta không cần in ra console."""
            def start(self, message=None):
                pass

            def update(self, result):
                pass

            def finish(self, message=None):
                pass

        notify = _SilentNotify()

        raw_results = sherlock_run(
            username,
            site_data,
            notify,
            timeout=timeout_seconds,
        )

        found = {}
        for site, data in raw_results.items():
            status = data.get("status")
            if status is not None and status.status == QueryStatus.CLAIMED:
                found[site] = data.get("url_user")
        return found

    @tree.command(
        name="sherlock",
        description="Tra cứu username trên 400+ mạng xã hội (dùng Sherlock)"
    )
    @app_commands.describe(
        username="Tên người dùng cần tìm",
        include_nsfw="Bao gồm các trang NSFW hay không",
        timeout_seconds="Thời gian chờ tối đa cho mỗi yêu cầu (giây)"
    )
    async def sherlock_cmd(
        interaction: discord.Interaction,
        username: str,
        include_nsfw: bool = False,
        timeout_seconds: int = 30
    ):
        if not SHERLOCK_AVAILABLE:
            await interaction.response.send_message(
                "❌ Lệnh này cần thư viện `sherlock-project`. "
                "Vui lòng yêu cầu admin cài đặt bằng lệnh:\n```pip install sherlock-project```",
                ephemeral=True,
            )
            return

        await interaction.response.defer(ephemeral=True)

        loop = asyncio.get_event_loop()
        try:
            found = await loop.run_in_executor(
                None,
                lambda: _run_sherlock_sync(username, include_nsfw, timeout_seconds),
            )
        except Exception as e:
            await interaction.followup.send(
                f"❌ Lỗi khi chạy Sherlock: {e}\n"
                "(Nếu lỗi liên quan tới import/class không tồn tại, có thể phiên bản "
                "`sherlock-project` đã cài khác cấu trúc — chạy `pip show sherlock-project` "
                "để kiểm tra version rồi báo lại.)",
                ephemeral=True
            )
            return

        if not found:
            await interaction.followup.send(
                f"🔍 Không tìm thấy tài khoản **{username}** trên nền tảng nào.",
                ephemeral=True
            )
            return

        embed = discord.Embed(
            title=f"Kết quả Sherlock cho `{username}`",
            color=0x7289DA,
            description=f"Tìm thấy trên {len(found)} nền tảng."
        )
        items = list(found.items())[:50]   # giới hạn 50 kết quả đầu
        chunk_size = 10
        for i in range(0, len(items), chunk_size):
            lines = []
            for site, url in items[i:i + chunk_size]:
                lines.append(f"[{site}]({url})")
            embed.add_field(
                name=f"Trang {i + 1}-{min(i + chunk_size, len(items))}",
                value="\n".join(lines),
                inline=False
            )

        if len(found) > 50:
            embed.set_footer(text=f"Chỉ hiển thị 50/{len(found)} kết quả. Dùng Sherlock trực tiếp để xem đầy đủ.")

        await interaction.followup.send(embed=embed, ephemeral=True)


# ═════════════════════════════════════════════════════════════════════════════
#  HELPERS
# ═════════════════════════════════════════════════════════════════════════════

async def _punish_spammer(guild: discord.Guild, member: discord.Member, reason: str):
    """Timeout ngắn cho hành vi spam mention — tránh xoá nhầm khi false-positive."""
    try:
        await member.timeout(timedelta(minutes=10), reason=reason)
    except discord.HTTPException:
        pass
    try:
        await member.send(f"Bạn đã bị timeout 10 phút tại **{guild.name}** vì {reason}.")
    except discord.HTTPException:
        pass


async def _kick_raider(guild: discord.Guild, member: discord.Member, reason: str):
    try:
        await member.send(f"Bạn đã bị kick khỏi **{guild.name}** vì {reason}.")
    except discord.HTTPException:
        pass
    try:
        await guild.kick(member, reason=reason)
    except discord.HTTPException:
        pass