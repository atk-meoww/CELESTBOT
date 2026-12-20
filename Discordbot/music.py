import discord
from discord import app_commands
from discord.ext import commands
import asyncio
import yt_dlp
import shutil
import subprocess
import platform
import tempfile
import os
import logging
from collections import deque

logger = logging.getLogger(__name__)

# ─── Config ─────────────────────────────────────────────
YDL_OPTIONS = {
    'format': 'bestaudio/best',
    'quiet': True,
    'no_warnings': True,
    'default_search': 'scsearch',
    'noplaylist': True,
}

FFMPEG_BASE = {
    'before_options': '-reconnect 1 -reconnect_streamed 1 -reconnect_delay_max 5',
    'options': '-vn',
}

SOX_PATH = shutil.which("sox") or shutil.which("sox.exe")
_PLAT_KWARGS = (
    {"creationflags": subprocess.CREATE_NO_WINDOW}
    if platform.system() == "Windows"
    else {}
)

# ─── Filter IDs ─────────────────────────────────────────
FILTER_APO = "apo"
FILTER_RS = "rs"
FILTER_TURBO = "turbo"
FILTER_MAX = "max"

FILTER_LABELS = {
    FILTER_APO: "APO",
    FILTER_RS: "RS",
    FILTER_TURBO: "TURBO",
    FILTER_MAX: "MAX",
}

# ─── FFmpeg-only filter strings ─────────────────────────
_FF_APO = (
    "aecho=0.8:0.9:1000:0.3,"
    "aecho=0.6:0.6:500:0.4,"
    "bass=g=15,"
    "volume=2.5"
)
_FF_RS = (
    "bass=g=20,"
    "treble=g=10,"
    "aecho=0.8:0.7:50:0.5,"
    "chorus=0.5:0.9:50:0.4:0.25:2,"
    "volume=3.0"
)
_FF_TURBO_FALLBACK = "bass=g=15,aecho=0.8:0.7:40:0.4,volume=3.0"
_FF_MAX_FALLBACK = "bass=g=25,aecho=0.8:0.8:50:0.5,volume=6.0"

# ─── SoX effect chains ─────────────────────────────────
_SFX_TURBO = [
    "bass", "+15",
    "reverb", "50", "50", "100", "100", "0", "0",
    "echo", "0.8", "0.7", "40", "0.4",
    "compand", "0.05,0.2", "6:-60,-40,-20", "-5", "-90", "0.2",
    "gain", "+12",
]

_SFX_MAX = [
    "bass", "+30",
    "reverb", "90", "80", "100", "100", "30", "9",
    "echo", "0.8", "0.8", "50", "0.6",
    "compand", "0.02,0.15", "6:-70,-45,-25", "-6", "-90", "0.1",
    "gain", "+18",
]

# ★ /de: absolute maximum — 3-layer bass + reverb full + dual echo +
#        heavy compand + overdrive + treble + normalize 0dB
_SFX_DE = [
    "bass", "+30",
    "bass", "+15",
    "bass", "+10",
    "treble", "+10",
    "reverb", "95", "80", "100", "100", "30", "10",
    "echo", "0.8", "0.8", "50", "0.6",
    "echo", "0.5", "0.5", "25", "0.3",
    "compand", "0.01,0.1", "6:-80,-50,-30", "-8", "-90", "0.05",
    "overdrive", "8", "40",
    "gain", "+20",
    "norm", "-0.1",
]

# ─── Paths ──────────────────────────────────────────────
LOCAL_INPUT = "to.mp3"
SOX_OUTPUT = "sox.mp3"

IDLE_TIMEOUT = 300


# ─── Guild State ────────────────────────────────────────
class GuildMusicState:
    __slots__ = (
        'queue', 'current_title', 'current_track', 'voice_client',
        'text_channel', 'skip_votes', 'audio_filter',
        'is_playing', '_temp_file',
    )

    def __init__(self):
        self.queue: deque = deque()
        self.current_title: str = ""
        self.current_track: dict | None = None
        self.voice_client: discord.VoiceClient | None = None
        self.text_channel: discord.abc.Messageable | None = None
        self.skip_votes: set[int] = set()
        self.audio_filter: str | None = None
        self.is_playing: bool = False
        self._temp_file: str | None = None


def admin_only():
    async def predicate(interaction: discord.Interaction) -> bool:
        if not interaction.user.guild_permissions.administrator:
            raise app_commands.CheckFailure(
                "Chỉ admin mới có thể sử dụng lệnh này!"
            )
        return True
    return app_commands.check(predicate)


# ═══════════════════════════════════════════════════════
#  COG
# ═══════════════════════════════════════════════════════
class MusicCog(commands.Cog):
    def __init__(self, bot: commands.Bot):
        self.bot = bot
        self.states: dict[int, GuildMusicState] = {}
        self.bully_set: dict[int, set[int]] = {}
        self._idle_tasks: dict[int, asyncio.Task] = {}
        self._replaying: set[int] = set()

        if SOX_PATH:
            logger.info("SoX found: %s", SOX_PATH)
        else:
            logger.warning(
                "SoX NOT found — turbo/max/de fallback FFmpeg-only"
            )

    # ── helpers ──────────────────────────────────────────
    def _state(self, gid: int) -> GuildMusicState:
        if gid not in self.states:
            self.states[gid] = GuildMusicState()
        return self.states[gid]

    def _cleanup_temp(self, st: GuildMusicState):
        if st._temp_file:
            try:
                os.unlink(st._temp_file)
            except OSError:
                pass
            st._temp_file = None

    async def _ensure_voice(
        self, interaction: discord.Interaction
    ) -> discord.VoiceClient | None:
        if not interaction.user.voice:
            return None

        vc_channel = interaction.user.voice.channel
        st = self._state(interaction.guild_id)

        if st.voice_client and st.voice_client.is_connected():
            if st.voice_client.channel.id != vc_channel.id:
                await st.voice_client.move_to(vc_channel)
            return st.voice_client

        guild_vc = interaction.guild.voice_client
        if guild_vc and guild_vc.is_connected():
            st.voice_client = guild_vc
            if guild_vc.channel.id != vc_channel.id:
                await guild_vc.move_to(vc_channel)
            return st.voice_client

        if guild_vc and not guild_vc.is_connected():
            try:
                await guild_vc.disconnect(force=True)
            except Exception:
                pass

        try:
            st.voice_client = await asyncio.wait_for(
                vc_channel.connect(), timeout=15
            )
            return st.voice_client
        except asyncio.TimeoutError:
            logger.error("Voice connect timeout guild=%s", interaction.guild_id)
            return None
        except discord.ClientException as e:
            logger.warning("ClientException, retrying: %s", e)
            try:
                gvc = interaction.guild.voice_client
                if gvc:
                    await gvc.disconnect(force=True)
                await asyncio.sleep(1)
                st.voice_client = await asyncio.wait_for(
                    vc_channel.connect(), timeout=15
                )
                return st.voice_client
            except Exception as e2:
                logger.error("Retry failed: %s", e2)
                return None
        except Exception as e:
            logger.error("Voice error: %s", e)
            return None

    async def _search_sc(self, query: str) -> dict | None:
        loop = asyncio.get_event_loop()

        def _do():
            with yt_dlp.YoutubeDL(YDL_OPTIONS) as ydl:
                info = ydl.extract_info(query, download=False)
                if not info:
                    return None
                if 'entries' in info:
                    if not info['entries']:
                        return None
                    info = info['entries'][0]
                return {
                    'title': info.get('title', 'Unknown'),
                    'url': info.get('url'),
                    'duration': info.get('duration', 0),
                    'webpage_url': info.get('webpage_url', ''),
                }

        try:
            return await asyncio.wait_for(
                loop.run_in_executor(None, _do), timeout=30
            )
        except (asyncio.TimeoutError, Exception) as e:
            logger.error("Search error: %s", e)
            return None

    # ── Source builders ──────────────────────────────────
    def _ffmpeg_source(self, url: str, af: str | None):
        opts = FFMPEG_BASE.copy()
        if af:
            opts['options'] = f"-vn -af {af}"
        return discord.PCMVolumeTransformer(
            discord.FFmpegPCMAudio(url, **opts), volume=1.0
        )

    async def _sox_source(
        self, url: str, effects: list[str], gid: int
    ) -> discord.AudioSource:
        st = self._state(gid)
        loop = asyncio.get_event_loop()

        self._cleanup_temp(st)

        def _process():
            raw_path = tempfile.mktemp(suffix=".wav")
            out_path = tempfile.mktemp(suffix=".wav")

            try:
                r1 = subprocess.run(
                    [
                        "ffmpeg", "-y", "-loglevel", "error",
                        "-reconnect", "1",
                        "-reconnect_streamed", "1",
                        "-reconnect_delay_max", "5",
                        "-i", url, "-vn",
                        "-f", "wav", "-acodec", "pcm_s16le",
                        "-ar", "48000", "-ac", "2",
                        raw_path,
                    ],
                    capture_output=True,
                    timeout=180,
                    **_PLAT_KWARGS,
                )
                if r1.returncode != 0:
                    err = r1.stderr.decode(errors="replace")[-300:]
                    raise RuntimeError(f"FFmpeg download failed: {err}")

                cmd = [SOX_PATH, "-q", raw_path, out_path] + effects
                r2 = subprocess.run(
                    cmd,
                    capture_output=True,
                    timeout=120,
                    **_PLAT_KWARGS,
                )
                if r2.returncode != 0:
                    err = r2.stderr.decode(errors="replace")[-300:]
                    raise RuntimeError(f"SoX failed: {err}")

                try:
                    os.unlink(raw_path)
                except OSError:
                    pass

                return out_path

            except Exception:
                for p in (raw_path, out_path):
                    try:
                        os.unlink(p)
                    except OSError:
                        pass
                raise

        out_path = await asyncio.wait_for(
            loop.run_in_executor(None, _process), timeout=180
        )

        st._temp_file = out_path
        return discord.FFmpegPCMAudio(out_path, options="-vn")

    async def _make_source(
        self, url: str, filter_id: str | None, gid: int
    ):
        if filter_id == FILTER_APO:
            return self._ffmpeg_source(url, _FF_APO)
        if filter_id == FILTER_RS:
            return self._ffmpeg_source(url, _FF_RS)
        if filter_id == FILTER_TURBO:
            if SOX_PATH:
                return await self._sox_source(url, _SFX_TURBO, gid)
            return self._ffmpeg_source(url, _FF_TURBO_FALLBACK)
        if filter_id == FILTER_MAX:
            if SOX_PATH:
                return await self._sox_source(url, _SFX_MAX, gid)
            return self._ffmpeg_source(url, _FF_MAX_FALLBACK)
        return self._ffmpeg_source(url, None)

    def _after_play(self, gid: int, error: Exception | None):
        if gid in self._replaying:
            return
        st = self._state(gid)
        self._cleanup_temp(st)
        if error:
            logger.error("Playback error guild=%s: %s", gid, error)
        asyncio.run_coroutine_threadsafe(self._play_next(gid), self.bot.loop)

    async def _play_next(self, gid: int):
        st = self._state(gid)

        if not st.voice_client or not st.voice_client.is_connected():
            st.is_playing = False
            return

        if not st.queue:
            st.is_playing = False
            st.current_title = ""
            st.current_track = None
            if st.text_channel:
                await st.text_channel.send("📭 Hết nhạc trong hàng đợi!")
            return

        track = st.queue.popleft()
        st.current_title = track["title"]
        st.current_track = track
        st.skip_votes.clear()

        needs_sox = st.audio_filter in (FILTER_TURBO, FILTER_MAX) and SOX_PATH
        processing_msg = None
        if needs_sox and st.text_channel:
            processing_msg = await st.text_channel.send(
                f"⏳ Đang xử lý **{track['title']}** với SoX..."
            )

        try:
            source = await self._make_source(
                track["url"], st.audio_filter, gid
            )

            if not st.voice_client or not st.voice_client.is_connected():
                st.is_playing = False
                self._cleanup_temp(st)
                if processing_msg:
                    try:
                        await processing_msg.delete()
                    except Exception:
                        pass
                return

            st.voice_client.play(
                source,
                after=lambda err: self._after_play(gid, err),
            )
            st.is_playing = True

            if processing_msg:
                try:
                    await processing_msg.delete()
                except Exception:
                    pass

            if st.text_channel:
                embed = discord.Embed(
                    title="🎵 Đang phát",
                    description=f"**{track['title']}**",
                    color=0x7289DA,
                )
                label = FILTER_LABELS.get(st.audio_filter)
                if label:
                    embed.set_footer(text=f"🔊 Filter: {label}")
                if track.get("webpage_url"):
                    embed.add_field(name="Link", value=track["webpage_url"])
                await st.text_channel.send(embed=embed)

        except Exception as e:
            logger.error("Play error: %s", e, exc_info=True)
            self._cleanup_temp(st)
            if processing_msg:
                try:
                    await processing_msg.delete()
                except Exception:
                    pass
            if st.text_channel:
                await st.text_channel.send(f"❌ Lỗi phát nhạc: `{e}`")
            asyncio.run_coroutine_threadsafe(
                self._play_next(gid), self.bot.loop
            )

    # ── Idle auto-disconnect ─────────────────────────────
    async def _idle_disconnect(self, gid: int):
        await asyncio.sleep(IDLE_TIMEOUT)
        st = self._state(gid)
        if st.voice_client and st.voice_client.is_connected():
            channel = st.voice_client.channel
            non_bot = [m for m in channel.members if not m.bot]
            if not non_bot:
                st.queue.clear()
                st.is_playing = False
                st.current_title = ""
                st.current_track = None
                st.skip_votes.clear()
                st.audio_filter = None
                self._cleanup_temp(st)
                if st.voice_client.is_playing():
                    st.voice_client.stop()
                await st.voice_client.disconnect()
                st.voice_client = None
                if st.text_channel:
                    await st.text_channel.send(
                        "😴 Không có ai trong kênh voice 5 phút — tự rời!"
                    )
                logger.info("Auto-disconnect guild=%s", gid)
        self._idle_tasks.pop(gid, None)

    def _start_idle_timer(self, gid: int):
        self._cancel_idle_timer(gid)
        self._idle_tasks[gid] = asyncio.create_task(
            self._idle_disconnect(gid)
        )

    def _cancel_idle_timer(self, gid: int):
        task = self._idle_tasks.pop(gid, None)
        if task and not task.done():
            task.cancel()

    # ── Toggle filter + replay ───────────────────────────
    async def _toggle_filter(
        self, gid: int, target: str | None, label: str
    ) -> str:
        st = self._state(gid)

        if st.audio_filter == target:
            st.audio_filter = None
            return f"🔇 Đã **tắt** filter {label}."

        st.audio_filter = target
        msg = f"🔊 Đã kích hoạt filter **{label}**"

        if (
            st.is_playing
            and st.voice_client
            and st.voice_client.is_connected()
            and st.current_track
        ):
            track = st.current_track
            self._replaying.add(gid)
            try:
                if st.voice_client.is_playing():
                    st.voice_client.stop()
                await asyncio.sleep(0.5)

                proc_msg = None
                needs_sox = target in (FILTER_TURBO, FILTER_MAX) and SOX_PATH
                if needs_sox and st.text_channel:
                    proc_msg = await st.text_channel.send(
                        f"⏳ Đang áp dụng filter {label}..."
                    )

                source = await self._make_source(
                    track["url"], st.audio_filter, gid
                )

                if proc_msg:
                    try:
                        await proc_msg.delete()
                    except Exception:
                        pass

                if st.voice_client and st.voice_client.is_connected():
                    st.voice_client.play(
                        source,
                        after=lambda err: self._after_play(gid, err),
                    )
                    st.is_playing = True
                    logger.info("Replay OK guild=%s filter=%s", gid, label)
                else:
                    self._cleanup_temp(st)

            except Exception as e:
                logger.error("Replay error: %s", e, exc_info=True)
                self._cleanup_temp(st)
                msg += f"\n❌ Lỗi: `{e}`"
            finally:
                self._replaying.discard(gid)

        return msg

    # ═══════════════════════════════════════════════════
    #  SLASH COMMANDS
    # ═══════════════════════════════════════════════════

    @app_commands.command(
        name="play", description="Tìm và phát nhạc từ SoundCloud"
    )
    @app_commands.describe(query="Tên bài hát muốn tìm")
    async def play(self, interaction: discord.Interaction, query: str):
        await interaction.response.defer()

        if not interaction.user.voice:
            return await interaction.followup.send(
                "❌ Bạn phải vào kênh voice trước!"
            )

        st = self._state(interaction.guild_id)
        st.text_channel = interaction.channel
        self._cancel_idle_timer(interaction.guild_id)

        vc = await self._ensure_voice(interaction)
        if vc is None:
            return await interaction.followup.send(
                "❌ Không thể kết nối kênh voice!"
            )

        track = await self._search_sc(query)
        if track is None:
            return await interaction.followup.send(
                "❌ Không tìm thấy bài nào trên SoundCloud!"
            )

        st.queue.append(track)

        if not st.is_playing:
            await self._play_next(interaction.guild_id)
        else:
            await interaction.followup.send(
                f"📋 Đã thêm vào hàng đợi: **{track['title']}** "
                f"(vị trí #{len(st.queue)})"
            )

    @app_commands.command(
        name="skip", description="Bỏ phiếu skip bài hiện tại (quá bán = skip)"
    )
    async def skip(self, interaction: discord.Interaction):
        st = self._state(interaction.guild_id)

        if not st.voice_client or not st.is_playing:
            return await interaction.response.send_message(
                "❌ Không có bài nào đang phát!", ephemeral=True
            )

        if (
            not interaction.user.voice
            or interaction.user.voice.channel.id
            != st.voice_client.channel.id
        ):
            return await interaction.response.send_message(
                "❌ Bạn phải ở cùng kênh voice!", ephemeral=True
            )

        members = [
            m for m in st.voice_client.channel.members if not m.bot
        ]
        st.skip_votes.add(interaction.user.id)
        required = len(members) // 2 + 1

        if len(st.skip_votes) >= required:
            st.voice_client.stop()
            await interaction.response.send_message("⏭️ Đã skip!")
        else:
            await interaction.response.send_message(
                f"🗳️ Vote skip: **{len(st.skip_votes)}/{required}**"
            )

    @app_commands.command(
        name="stop",
        description="Dừng nhạc, xoá hàng đợi, rời kênh voice",
    )
    async def stop(self, interaction: discord.Interaction):
        st = self._state(interaction.guild_id)

        if not st.voice_client or not st.voice_client.is_connected():
            return await interaction.response.send_message(
                "❌ Bot không ở trong kênh voice!", ephemeral=True
            )

        self._cancel_idle_timer(interaction.guild_id)
        self._replaying.discard(interaction.guild_id)
        st.queue.clear()
        st.is_playing = False
        st.current_title = ""
        st.current_track = None
        st.skip_votes.clear()
        st.audio_filter = None
        self._cleanup_temp(st)
        st.voice_client.stop()
        await st.voice_client.disconnect()
        st.voice_client = None

        await interaction.response.send_message(
            "⏹️ Đã dừng nhạc và rời kênh voice!"
        )

    @app_commands.command(
        name="nhacapo",
        description="Bật/tắt filter APO (Admin only)",
    )
    @admin_only()
    async def nhacapo(self, interaction: discord.Interaction):
        await interaction.response.defer()
        msg = await self._toggle_filter(
            interaction.guild_id, FILTER_APO, "APO"
        )
        await interaction.followup.send(msg)

    @app_commands.command(
        name="nhacrs",
        description="Bật/tắt filter RS (Admin only)",
    )
    @admin_only()
    async def nhacrs(self, interaction: discord.Interaction):
        await interaction.response.defer()
        msg = await self._toggle_filter(
            interaction.guild_id, FILTER_RS, "RS"
        )
        await interaction.followup.send(msg)

    @app_commands.command(
        name="nhacturbo",
        description="Bật/tắt filter TURBO — FFmpeg + SoX (Admin only)",
    )
    @admin_only()
    async def nhacturbo(self, interaction: discord.Interaction):
        await interaction.response.defer()
        msg = await self._toggle_filter(
            interaction.guild_id, FILTER_TURBO, "TURBO"
        )
        await interaction.followup.send(msg)

    @app_commands.command(
        name="nhacmax",
        description="Bật/tắt filter MAX — FFmpeg + SoX 100% (Admin only)",
    )
    @admin_only()
    async def nhacmax(self, interaction: discord.Interaction):
        await interaction.response.defer()
        msg = await self._toggle_filter(
            interaction.guild_id, FILTER_MAX, "MAX"
        )
        await interaction.followup.send(msg)

    # ★ /de: Process to.mp3 → sox.mp3 (MAX) → stream
    @app_commands.command(
        name="de",
        description="Xử lý to.mp3 bằng SoX MAX rồi stream (Admin only)",
    )
    @admin_only()
    async def de(self, interaction: discord.Interaction):
        await interaction.response.defer()

        if not os.path.isfile(LOCAL_INPUT):
            return await interaction.followup.send(
                f"❌ Không tìm thấy `{LOCAL_INPUT}` trong thư mục bot!"
            )

        if not interaction.user.voice:
            return await interaction.followup.send(
                "❌ Bạn phải vào kênh voice trước!"
            )

        st = self._state(interaction.guild_id)
        st.text_channel = interaction.channel
        self._cancel_idle_timer(interaction.guild_id)

        vc = await self._ensure_voice(interaction)
        if vc is None:
            return await interaction.followup.send(
                "❌ Không thể kết nối kênh voice!"
            )

        gid = interaction.guild_id

        # ★ FIX: Chặn _after_play → _play_next khi stop bài cũ
        self._replaying.add(gid)

        if st.voice_client.is_playing():
            st.voice_client.stop()

        # Chờ after callback chạy xong (nó sẽ bị skip bởi _replaying)
        await asyncio.sleep(1.0)

        self._replaying.discard(gid)

        # Reset state
        st.queue.clear()
        st.audio_filter = None
        st.skip_votes.clear()

        processing_msg = await interaction.followup.send(
            "⏳ Đang xử lý **to.mp3** với SoX — MAX 100% công suất..."
        )

        loop = asyncio.get_event_loop()

        def _process():
            if not SOX_PATH:
                raise RuntimeError("SoX chưa cài!")

            abs_input = os.path.abspath(LOCAL_INPUT)
            abs_output = os.path.abspath(SOX_OUTPUT)

            if not os.path.isfile(abs_input):
                raise RuntimeError(f"File không tồn tại: {abs_input}")

            cmd = [SOX_PATH, "-q", abs_input, abs_output] + _SFX_DE

            logger.info("SoX command: %s", " ".join(cmd))

            r = subprocess.run(
                cmd,
                capture_output=True,
                timeout=300,
                **_PLAT_KWARGS,
            )
            if r.returncode != 0:
                err = r.stderr.decode(errors="replace")[-500:]
                raise RuntimeError(f"SoX failed (code {r.returncode}): {err}")

            if not os.path.isfile(abs_output):
                raise RuntimeError("SoX không tạo ra file output!")

            size = os.path.getsize(abs_output)
            if size == 0:
                raise RuntimeError("File output rỗng (0 bytes)!")

            logger.info("SoX OK: %s (%d bytes)", abs_output, size)
            return abs_output

        try:
            out_path = await asyncio.wait_for(
                loop.run_in_executor(None, _process), timeout=300
            )
        except asyncio.TimeoutError:
            return await processing_msg.edit(
                content="❌ SoX xử lý quá lâu (timeout 5 phút)!"
            )
        except Exception as e:
            logger.error("SoX processing error: %s", e, exc_info=True)
            return await processing_msg.edit(
                content=f"❌ Lỗi xử lý SoX: `{e}`"
            )

        # ★ Kiểm tra voice client vẫn kết nối
        if not st.voice_client or not st.voice_client.is_connected():
            return await processing_msg.edit(
                content="❌ Bot đã bị ngắt kết nối voice trong lúc xử lý!"
            )

        # ★ Xóa "đang xử lý" trước khi phát
        try:
            await processing_msg.delete()
        except Exception:
            pass

        try:
            # ★ FIX: Không dùng -reconnect cho local file
            source = discord.FFmpegPCMAudio(out_path, options="-vn")
            src = discord.PCMVolumeTransformer(source, volume=1.0)

            def _after_de(err):
                if err:
                    logger.error("DE playback error: %s", err)
                st.is_playing = False
                st.current_title = ""
                if st.text_channel:
                    asyncio.run_coroutine_threadsafe(
                        st.text_channel.send(
                            "📭 Đã phát xong **to.mp3** (DE MAX)"
                        ),
                        self.bot.loop,
                    )

            st.voice_client.play(src, after=_after_de)
            st.is_playing = True
            st.current_title = "to.mp3 (DE MAX)"
            st.current_track = None

            logger.info("DE playback started: %s", out_path)

            embed = discord.Embed(
                title="💥 DE MODE — MAX 100% CÔNG SUẤT",
                description=(
                    f"**{LOCAL_INPUT}** → **{SOX_OUTPUT}**\n\n"
                    "Bass +55dB (3 layers) | Treble +10dB | "
                    "Reverb full | Dual echo | Overdrive | "
                    "Brick-wall compress | Normalize 0dB"
                ),
                color=0xFF0000,
            )
            await st.text_channel.send(embed=embed)

        except Exception as e:
            logger.error("DE play error: %s", e, exc_info=True)
            if st.text_channel:
                await st.text_channel.send(f"❌ Lỗi phát: `{e}`")

    # ── /bully ───────────────────────────────────────────
    @app_commands.command(
        name="bully",
        description="Bật/tắt bully: xoá msg, gỡ emote, kick voice (Admin)",
    )
    @app_commands.describe(member="User muốn bully")
    @admin_only()
    async def bully(
        self, interaction: discord.Interaction, member: discord.Member
    ):
        gid = interaction.guild_id
        if gid not in self.bully_set:
            self.bully_set[gid] = set()

        if member.id in self.bully_set[gid]:
            self.bully_set[gid].discard(member.id)
            await interaction.response.send_message(
                f"✅ Đã ngừng bully {member.mention}."
            )
        else:
            self.bully_set[gid].add(member.id)
            await interaction.response.send_message(
                f"💀 Đã **bully** {member.mention}!\n"
                f"Tin nhắn → xoá | Emote → gỡ | Vào voice → kick. RIP 💀"
            )

    # ── /unbully ─────────────────────────────────────────
    @app_commands.command(
        name="unbully",
        description="Ngừng bully một user cụ thể (Admin only)",
    )
    @app_commands.describe(member="User muốn ngừng bully")
    @admin_only()
    async def unbully(
        self, interaction: discord.Interaction, member: discord.Member
    ):
        gid = interaction.guild_id
        if gid not in self.bully_set or member.id not in self.bully_set.get(
            gid, set()
        ):
            return await interaction.response.send_message(
                f"ℹ️ {member.mention} hiện không bị bully.",
                ephemeral=True,
            )

        self.bully_set[gid].discard(member.id)
        await interaction.response.send_message(
            f"✅ Đã ngừng bully {member.mention}."
        )

    # ═══════════════════════════════════════════════════
    #  EVENT LISTENERS
    # ═══════════════════════════════════════════════════

    @commands.Cog.listener()
    async def on_message(self, message: discord.Message):
        if not message.guild:
            return
        gid = message.guild.id
        if gid in self.bully_set and message.author.id in self.bully_set[gid]:
            try:
                await message.delete()
            except (discord.NotFound, discord.Forbidden):
                pass

    @commands.Cog.listener()
    async def on_raw_reaction_add(
        self, payload: discord.RawReactionActionEvent
    ):
        if not payload.guild_id:
            return
        gid = payload.guild_id
        if gid in self.bully_set and payload.user_id in self.bully_set[gid]:
            ch = self.bot.get_channel(payload.channel_id)
            if ch:
                try:
                    msg = await ch.fetch_message(payload.message_id)
                    await msg.remove_reaction(
                        payload.emoji,
                        discord.Object(id=payload.user_id),
                    )
                except (discord.NotFound, discord.Forbidden):
                    pass

    @commands.Cog.listener()
    async def on_voice_state_update(
        self,
        member: discord.Member,
        before: discord.VoiceState,
        after: discord.VoiceState,
    ):
        if member.bot:
            if member.id == self.bot.user.id and after.channel is None:
                gid = member.guild.id
                st = self._state(gid)
                st.voice_client = None
                st.is_playing = False
                st.current_title = ""
                st.current_track = None
                st.skip_votes.clear()
                st.audio_filter = None
                self._cleanup_temp(st)
                self._replaying.discard(gid)
                self._cancel_idle_timer(gid)
                logger.info("Bot disconnected guild=%s, cleaned", gid)
            return

        if not member.guild:
            return

        gid = member.guild.id

        if gid in self.bully_set and member.id in self.bully_set[gid]:
            if after.channel is not None:
                try:
                    await member.move_to(None)
                except (discord.Forbidden, discord.HTTPException):
                    pass

        st = self._state(gid)
        if st.voice_client and st.voice_client.is_connected():
            channel = st.voice_client.channel
            non_bot = [m for m in channel.members if not m.bot]
            if not non_bot:
                self._start_idle_timer(gid)
            else:
                self._cancel_idle_timer(gid)

    # ═══════════════════════════════════════════════════
    #  ERROR HANDLER
    # ═══════════════════════════════════════════════════

    @commands.Cog.listener()
    async def on_app_command_error(
        self,
        interaction: discord.Interaction,
        error: app_commands.AppCommandError,
    ):
        if isinstance(error, app_commands.CheckFailure):
            msg = f"🚫 {error}"
            if not interaction.response.is_done():
                await interaction.response.send_message(msg, ephemeral=True)
            else:
                await interaction.followup.send(msg, ephemeral=True)
        else:
            logger.error("Command error: %s", error, exc_info=True)
            msg = "❌ Đã xảy ra lỗi không xác định."
            if not interaction.response.is_done():
                await interaction.response.send_message(msg, ephemeral=True)
            else:
                try:
                    await interaction.followup.send(msg, ephemeral=True)
                except discord.NotFound:
                    pass


async def setup(bot: commands.Bot):
    await bot.add_cog(MusicCog(bot))