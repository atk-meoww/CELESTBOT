'use strict';
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder } = require('discord.js');
const Economy = require('../models/Economy');

const activeGames = new Map();

class WerewolfGame {
  constructor(client, channel, host) {
    this.client = client;
    this.channel = channel;
    this.thread = null;
    this.host = host;
    this.players = new Map();
    this.state = 'LOBBY';
    this.dayCount = 0;
    
    this.dayVotes = {};
    
    this.mayorId = null;
    this.mayorVotes = {};
    
    this.nightActions = {};
    this.wolfTarget = null;
    this.guardTarget = null;
    this.witchTarget = null;
    this.witchHealed = false;
    
    this.witchPotions = { heal: true, poison: true };
    this.lovers = [];
    this.hunterDead = null; 
    this.hunterShot = null;
  }

  addPlayer(user) {
    if (this.state !== 'LOBBY') return false;
    if (this.players.has(user.id)) return false;
    this.players.set(user.id, { user, role: null, isAlive: true });
    return true;
  }

  removePlayer(userId) {
    if (this.state !== 'LOBBY') return false;
    if (this.host.id === userId) return 'HOST';
    this.players.delete(userId);
    return true;
  }

  async start() {
    if (this.state !== 'LOBBY') return;
    const count = this.players.size;
    if (count < 4) {
      this.channel.send('❌ Cần ít nhất 4 người để bắt đầu game!');
      return;
    }

    this.state = 'STARTING';
    this.assignRoles();
    
    try {
      this.thread = await this.channel.threads.create({
        name: `🐺 Làng Ma Sói - Ván ${Date.now().toString().slice(-4)}`,
        autoArchiveDuration: 60,
        reason: 'Game Ma Sói',
      });
      await this.thread.send(`**🎭 GAME BẮT ĐẦU VỚI ${count} NGƯỜI CHƠI!**\nHãy kiểm tra tin nhắn riêng (DM) để biết vai trò của mình. Chờ 10 giây để mọi người đọc vai trò...`);
    } catch(e) {
      this.thread = this.channel;
      await this.thread.send(`**🎭 GAME BẮT ĐẦU VỚI ${count} NGƯỜI CHƠI!** (Lỗi tạo Thread, dùng kênh chính)\nHãy kiểm tra tin nhắn riêng (DM) để biết vai trò của mình...`);
    }
    
    const pArr = Array.from(this.players.values());
    for (const p of pArr) {
      try {
        await p.user.send(`🕵️ Bạn là: **${this.getRoleName(p.role)}**.\n${this.getRoleDescription(p.role)}`);
      } catch (e) {
        this.thread.send(`⚠️ Không thể DM cho <@${p.user.id}>. Vui lòng mở DM!`);
      }
    }
    
    setTimeout(() => this.startNight1(), 10000);
  }

  assignRoles() {
    const pArr = Array.from(this.players.keys());
    for (let i = pArr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pArr[i], pArr[j]] = [pArr[j], pArr[i]];
    }
    
    const c = pArr.length;
    let rolesConfig = ['WOLF', 'SEER', 'VILLAGER', 'VILLAGER']; 
    if (c >= 5) rolesConfig = ['WOLF', 'SEER', 'GUARD', 'VILLAGER', 'VILLAGER'];
    if (c >= 6) rolesConfig = ['WOLF', 'SEER', 'GUARD', 'WITCH', 'VILLAGER', 'VILLAGER'];
    if (c >= 7) rolesConfig = ['WOLF', 'SEER', 'GUARD', 'WITCH', 'HUNTER', 'VILLAGER', 'VILLAGER'];
    if (c >= 8) rolesConfig = ['WOLF', 'WOLF', 'SEER', 'GUARD', 'WITCH', 'HUNTER', 'FOOL', 'VILLAGER'];
    if (c >= 9) rolesConfig = ['WOLF', 'WOLF', 'SEER', 'GUARD', 'WITCH', 'HUNTER', 'FOOL', 'CUPID', 'VILLAGER'];
    
    while (rolesConfig.length < c) rolesConfig.push('VILLAGER');

    for (let i = 0; i < c; i++) {
      this.players.get(pArr[i]).role = rolesConfig[i];
    }
  }

  getRoleName(role) {
    switch (role) {
      case 'WOLF': return '🐺 Ma Sói';
      case 'SEER': return '🔮 Tiên Tri';
      case 'GUARD': return '🛡️ Bảo Vệ';
      case 'WITCH': return '🧙‍♀️ Phù Thủy';
      case 'HUNTER': return '🏹 Thợ Săn';
      case 'CUPID': return '💘 Thần Tình Yêu';
      case 'FOOL': return '🤡 Kẻ Ngốc';
      case 'VILLAGER': return '🧑 Dân Làng';
      default: return role;
    }
  }

  getRoleDescription(role) {
    switch (role) {
      case 'WOLF': return 'Nhiệm vụ: Tiêu diệt hết làng. Ban đêm, chọn 1 con mồi để cắn.';
      case 'SEER': return 'Nhiệm vụ: Tìm ra Ma Sói. Ban đêm, soi vai trò của 1 người.';
      case 'GUARD': return 'Nhiệm vụ: Bảo vệ dân. Ban đêm, chọn 1 người để bảo vệ.';
      case 'WITCH': return 'Nhiệm vụ: Cứu người hoặc hạ độc. Có 1 bình Cứu và 1 bình Độc.';
      case 'HUNTER': return 'Nhiệm vụ: Sống sót. Nếu bị chết, bạn có 30 giây để bắn chết 1 người đi cùng.';
      case 'CUPID': return 'Nhiệm vụ: Đêm 1 ghép đôi 2 người. Nếu 1 người chết, người kia chết theo.';
      case 'FOOL': return 'Nhiệm vụ: Thắng ngay lập tức nếu bị dân làng Vote treo cổ vào ban ngày!';
      case 'VILLAGER': return 'Nhiệm vụ: Tìm và treo cổ Ma Sói vào ban ngày.';
      default: return '';
    }
  }

  async startNight1() {
    this.state = 'NIGHT_1';
    this.dayCount++;
    this.nightActions = {};
    
    this.thread.send(`\n🌙 **ĐÊM THỨ ${this.dayCount} BUÔNG XUỐNG**\nMọi người đi ngủ. Các vai trò đặc biệt vui lòng kiểm tra DM. (Có 30 giây)`);

    const alivePlayers = Array.from(this.players.values()).filter(p => p.isAlive);
    const options = alivePlayers.map(p => ({ label: p.user.username, value: p.user.id }));
    const optionsWithNone = [...options, { label: 'Bỏ qua (Không chọn)', value: 'skip' }];

    for (const p of alivePlayers) {
      if (['WOLF', 'SEER', 'GUARD'].includes(p.role) || (p.role === 'CUPID' && this.dayCount === 1)) {
        
        let selectMenu = new StringSelectMenuBuilder()
          .setCustomId('night_action')
          .setPlaceholder(`Chọn mục tiêu của bạn...`)
          .addOptions(p.role === 'CUPID' ? options : optionsWithNone);
          
        if (p.role === 'CUPID') {
          selectMenu.setMinValues(2).setMaxValues(2);
        }
        
        const row = new ActionRowBuilder().addComponents(selectMenu);
        
        try {
          let extraInfo = '';
          if (p.role === 'WOLF') {
            const mates = alivePlayers.filter(ap => ap.role === 'WOLF' && ap.user.id !== p.user.id);
            if (mates.length > 0) extraInfo = `\n🐺 Đồng đội sói của bạn: ${mates.map(w => w.user.username).join(', ')}`;
          }
          
          let content = `🌙 **ĐÊM THỨ ${this.dayCount}**\nHiện tại còn **${alivePlayers.length}** người sống sót.${extraInfo}\nBạn muốn dùng kỹ năng lên ai?`;
          if (p.role === 'CUPID') content = `💘 Đêm đầu tiên, hãy chọn 2 người để ghép đôi!`;
          
          const msg = await p.user.send({ content, components: [row] });
          
          const filter = i => i.customId === 'night_action' && i.user.id === p.user.id;
          const collector = msg.createMessageComponentCollector({ filter, time: 30000 });
          
          collector.on('collect', async i => {
            if (p.role === 'CUPID') {
              this.nightActions[p.user.id] = { role: p.role, targets: i.values };
              await i.reply(`✅ Đã ghép đôi <@${i.values[0]}> và <@${i.values[1]}>.`);
            } else {
              this.nightActions[p.user.id] = { role: p.role, target: i.values[0] };
              if (i.values[0] === 'skip') await i.reply(`✅ Đã bỏ qua lượt.`);
              else await i.reply(`✅ Đã ghi nhận lên <@${i.values[0]}>.`);
            }
            row.components[0].setDisabled(true);
            await msg.edit({ components: [row] }).catch(()=>{});
          });
        } catch (e) {
          console.error(`Cannot DM ${p.user.username}`);
        }
      }
    }

    setTimeout(() => this.processNight1(), 30000);
  }

  async processNight1() {
    this.wolfTarget = null;
    this.guardTarget = null;
    let wolfVotes = {};
    
    for (const [userId, action] of Object.entries(this.nightActions)) {
      if (action.role === 'WOLF' && action.target !== 'skip') {
        wolfVotes[action.target] = (wolfVotes[action.target] || 0) + 1;
      } else if (action.role === 'GUARD' && action.target !== 'skip') {
        this.guardTarget = action.target;
      } else if (action.role === 'SEER' && action.target !== 'skip') {
        const targetP = this.players.get(action.target);
        const isWolf = targetP.role === 'WOLF';
        try {
          const seerUser = this.players.get(userId).user;
          await seerUser.send(`🔮 Người bạn soi (<@${action.target}>) **${isWolf ? 'LÀ MA SÓI' : 'KHÔNG PHẢI MA SÓI'}**!`);
        } catch(e) {}
      } else if (action.role === 'CUPID' && this.dayCount === 1) {
        this.lovers = action.targets;
        try {
          const p1 = this.players.get(action.targets[0]);
          const p2 = this.players.get(action.targets[1]);
          await p1.user.send(`💘 Mũi tên tình yêu đã bắn! Bạn được ghép đôi với <@${p2.user.id}>. Cả hai cùng sống hoặc cùng chết!`);
          await p2.user.send(`💘 Mũi tên tình yêu đã bắn! Bạn được ghép đôi với <@${p1.user.id}>. Cả hai cùng sống hoặc cùng chết!`);
        } catch(e) {}
      }
    }

    let maxVotes = 0;
    for (const [target, votes] of Object.entries(wolfVotes)) {
      if (votes > maxVotes) { maxVotes = votes; this.wolfTarget = target; }
    }

    const witchPlayer = Array.from(this.players.values()).find(p => p.role === 'WITCH' && p.isAlive);
    if (witchPlayer && (this.witchPotions.heal || this.witchPotions.poison)) {
      this.startNight2(witchPlayer);
    } else {
      this.endNight();
    }
  }

  async startNight2(witchPlayer) {
    this.state = 'NIGHT_2';
    this.witchTarget = null;
    this.witchHealed = false;
    
    let wolfMsg = this.wolfTarget ? `Sói đã cắn <@${this.wolfTarget}>.` : `Sói không cắn ai hoặc không ai chết.`;
    
    const components = [];
    
    if (this.witchPotions.heal && this.wolfTarget) {
      const row1 = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('witch_heal').setLabel('Dùng bình CỨU').setStyle(ButtonStyle.Success),
        new ButtonBuilder().setCustomId('witch_skip_heal').setLabel('Không Cứu').setStyle(ButtonStyle.Secondary)
      );
      components.push(row1);
    }

    if (this.witchPotions.poison) {
      const alivePlayers = Array.from(this.players.values()).filter(p => p.isAlive);
      const options = alivePlayers.map(p => ({ label: p.user.username, value: p.user.id }));
      options.push({ label: 'Không hạ độc', value: 'skip' });
      
      const row2 = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId('witch_poison')
          .setPlaceholder('Dùng bình ĐỘC lên ai?')
          .addOptions(options)
      );
      components.push(row2);
    }

    if (components.length > 0) {
      try {
        const msg = await witchPlayer.user.send({ content: `🧙‍♀️ **PHÙ THỦY THỨC DẬY**\n${wolfMsg}\nBạn có 25 giây quyết định!`, components });
        
        const filter = i => i.user.id === witchPlayer.user.id;
        const collector = msg.createMessageComponentCollector({ filter, time: 25000 });
        
        collector.on('collect', async i => {
          if (i.customId === 'witch_heal') {
            this.witchHealed = true;
            this.witchPotions.heal = false;
            await i.reply(`✅ Đã CỨU <@${this.wolfTarget}>.`);
          } else if (i.customId === 'witch_skip_heal') {
            await i.reply(`✅ Đã bỏ qua bình cứu.`);
          } else if (i.customId === 'witch_poison') {
            const target = i.values[0];
            if (target !== 'skip') {
              this.witchTarget = target;
              this.witchPotions.poison = false;
              await i.reply(`☠️ Đã ném bình ĐỘC vào <@${target}>.`);
            } else {
              await i.reply(`✅ Đã bỏ qua bình độc.`);
            }
          }
        });
      } catch (e) {
        console.error('Cannot DM witch');
      }
    }
    
    setTimeout(() => this.endNight(), 25000);
  }

  async endNight() {
    this.state = 'END_NIGHT';
    let deadIds = new Set();
    
    if (this.wolfTarget) {
      if (this.wolfTarget !== this.guardTarget && !this.witchHealed) {
        deadIds.add(this.wolfTarget);
      }
    }
    
    if (this.witchTarget) {
      deadIds.add(this.witchTarget);
    }
    
    this.thread.send(`\n☀️ **TRỜI SÁNG RỒI!**`);
    
    let newDeadAdded;
    do {
      newDeadAdded = false;
      for (const d of deadIds) {
        if (this.lovers.includes(d)) {
          const other = this.lovers.find(l => l !== d);
          if (other && !deadIds.has(other)) {
            deadIds.add(other);
            newDeadAdded = true;
          }
        }
      }
    } while (newDeadAdded);

    if (deadIds.size > 0) {
      this.thread.send(`💀 Đêm qua, **${deadIds.size}** người đã phải bỏ mạng:\n` + Array.from(deadIds).map(id => `<@${id}>`).join('\n'));
    } else {
      this.thread.send(`🎉 Đêm qua, trộm vía không có ai chết!`);
    }

    for (const id of deadIds) {
      const p = this.players.get(id);
      if (p) p.isAlive = false;
    }

    if (await this.checkWinCondition()) return;

    let mayorDied = deadIds.has(this.mayorId);
    let hunterDiedId = Array.from(deadIds).find(id => {
       const p = this.players.get(id);
       return p && p.role === 'HUNTER';
    });
    
    if (mayorDied) {
       this.startMayorSuccession('NIGHT', hunterDiedId);
    } else if (hunterDiedId) {
       this.hunterDead = this.players.get(hunterDiedId);
       this.startHunterRevenge('NIGHT');
    } else {
       if (this.dayCount === 1 && !this.mayorId) this.startMayorElection();
       else this.startDay();
    }
  }
  
  async startMayorElection() {
    this.state = 'MAYOR_ELECTION';
    this.mayorVotes = {};
    
    const alivePlayers = Array.from(this.players.values()).filter(p => p.isAlive);
    const options = alivePlayers.map(p => ({ label: p.user.username, value: p.user.id }));
    
    const row = new ActionRowBuilder().addComponents(
      new StringSelectMenuBuilder()
        .setCustomId('mayor_vote')
        .setPlaceholder('Bầu ai làm Trưởng Làng?')
        .addOptions(options)
    );
    
    const msg = await this.thread.send({ 
      content: `\n👑 **BẦU CỬ TRƯỞNG LÀNG**\nTrước khi thảo luận treo cổ, làng có 30 giây để bầu Trưởng Làng (Phiếu của Trưởng Làng x2).`, 
      components: [row] 
    });
    
    const filter = i => this.players.has(i.user.id) && this.players.get(i.user.id).isAlive;
    const collector = msg.createMessageComponentCollector({ filter, time: 30000 });
    
    collector.on('collect', async i => {
      this.mayorVotes[i.user.id] = i.values[0];
      await i.reply({ content: `✅ Đã ghi nhận phiếu bầu Trưởng Làng của bạn.`, ephemeral: true });
      if (Object.keys(this.mayorVotes).length >= alivePlayers.length) {
        collector.stop('ALL_VOTED');
      }
    });
    
    collector.on('end', () => {
      row.components[0].setDisabled(true);
      msg.edit({ components: [row] }).catch(()=>{});
      this.processMayorElection();
    });
  }
  
  processMayorElection() {
    let voteCounts = {};
    for (const target of Object.values(this.mayorVotes)) {
      voteCounts[target] = (voteCounts[target] || 0) + 1;
    }
    
    let maxVotes = 0;
    let electedId = null;
    let tie = false;
    
    for (const [target, votes] of Object.entries(voteCounts)) {
      if (votes > maxVotes) {
        maxVotes = votes;
        electedId = target;
        tie = false;
      } else if (votes === maxVotes) {
        tie = true; 
      }
    }
    
    if (tie && electedId) {
      const tiedIds = Object.keys(voteCounts).filter(k => voteCounts[k] === maxVotes);
      electedId = tiedIds[Math.floor(Math.random() * tiedIds.length)];
    }
    
    if (!electedId) {
       const alive = Array.from(this.players.values()).filter(p=>p.isAlive);
       electedId = alive[Math.floor(Math.random() * alive.length)].user.id;
    }
    
    this.mayorId = electedId;
    this.thread.send(`👑 <@${this.mayorId}> đã được bầu làm **Trưởng Làng**!`);
    this.startDay();
  }
  
  async startMayorSuccession(source, pendingHunterDiedId) {
    this.state = 'MAYOR_SUCCESSION';
    const oldMayor = this.players.get(this.mayorId);
    this.thread.send(`👑 Trưởng làng <@${this.mayorId}> đã chết! Trưởng làng có 20s để chọn người kế nhiệm qua tin nhắn DM!`);
    
    const alivePlayers = Array.from(this.players.values()).filter(p => p.isAlive);
    const options = alivePlayers.map(p => ({ label: p.user.username, value: p.user.id }));
    
    const row = new ActionRowBuilder().addComponents(
      new StringSelectMenuBuilder()
        .setCustomId('mayor_succession')
        .setPlaceholder('Chọn người kế nhiệm')
        .addOptions(options)
    );
    
    let nextMayor = null;
    
    try {
      const msg = await oldMayor.user.send({ content: `👑 Bạn có 20s để trao lại huy hiệu Trưởng Làng:`, components: [row] });
      const filter = i => i.user.id === oldMayor.user.id;
      const collector = msg.createMessageComponentCollector({ filter, time: 20000 });
      
      collector.on('collect', async i => {
        nextMayor = i.values[0];
        await i.reply(`✅ Đã trao lại huy hiệu cho <@${nextMayor}>.`);
        row.components[0].setDisabled(true);
        await msg.edit({ components: [row] }).catch(()=>{});
        collector.stop('DONE');
      });
      
      collector.on('end', () => {
        if (!nextMayor) {
           const alive = Array.from(this.players.values()).filter(p=>p.isAlive);
           nextMayor = alive[Math.floor(Math.random() * alive.length)].user.id;
        }
        this.mayorId = nextMayor;
        this.thread.send(`👑 <@${this.mayorId}> đã được chỉ định làm **Trưởng Làng** mới!`);
        
        if (pendingHunterDiedId) {
           this.hunterDead = this.players.get(pendingHunterDiedId);
           this.startHunterRevenge(source);
        } else {
           if (source === 'NIGHT') {
             if (this.dayCount === 1 && !this.mayorId) this.startMayorElection();
             else this.startDay();
           } else {
             this.thread.send('Mọi người chuẩn bị về giường ngủ...');
             setTimeout(() => this.startNight1(), 5000);
           }
        }
      });
    } catch(e) {
      const alive = Array.from(this.players.values()).filter(p=>p.isAlive);
      this.mayorId = alive[Math.floor(Math.random() * alive.length)].user.id;
      this.thread.send(`👑 Do không liên lạc được, <@${this.mayorId}> tự động kế nhiệm làm **Trưởng Làng**!`);
      if (pendingHunterDiedId) {
         this.hunterDead = this.players.get(pendingHunterDiedId);
         this.startHunterRevenge(source);
      } else {
         if (source === 'NIGHT') {
           if (this.dayCount === 1 && !this.mayorId) this.startMayorElection();
           else this.startDay();
         } else {
           this.thread.send('Mọi người chuẩn bị về giường ngủ...');
           setTimeout(() => this.startNight1(), 5000);
         }
      }
    }
  }

  async startHunterRevenge(source) {
    this.state = 'HUNTER';
    this.thread.send(`🏹 **<@${this.hunterDead.user.id}>** là **Thợ Săn** vừa gục ngã! Trước khi tắt thở, Thợ Săn có 30 giây để kéo 1 người chết chùm! (Hãy kiểm tra DM)`);
    
    const alivePlayers = Array.from(this.players.values()).filter(p => p.isAlive);
    const options = alivePlayers.map(p => ({ label: p.user.username, value: p.user.id }));
    options.push({ label: 'Không bắn ai', value: 'skip' });
    
    const row = new ActionRowBuilder().addComponents(
      new StringSelectMenuBuilder()
        .setCustomId('hunter_shoot')
        .setPlaceholder('Bóp cò vào ai?')
        .addOptions(options)
    );
    
    this.hunterShot = null;
    try {
      const msg = await this.hunterDead.user.send({ content: `🏹 Bạn có 30 giây để trả thù! Chọn 1 người chết chung:`, components: [row] });
      const filter = i => i.user.id === this.hunterDead.user.id;
      const collector = msg.createMessageComponentCollector({ filter, time: 30000 });
      
      collector.on('collect', async i => {
        if (i.values[0] !== 'skip') {
          this.hunterShot = i.values[0];
          await i.reply(`💥 Đoàng! Đã bắn <@${this.hunterShot}>.`);
        } else {
          await i.reply(`✅ Bạn quyết định nhắm mắt xuôi tay.`);
        }
        row.components[0].setDisabled(true);
        await msg.edit({ components: [row] }).catch(()=>{});
        collector.stop('DONE');
      });
      
      collector.on('end', () => {
         this.processHunterRevenge(source);
      });
    } catch(e) {
      this.processHunterRevenge(source);
    }
  }

  async processHunterRevenge(source) {
    let pendingMayorSuccession = false;
    
    if (this.hunterShot) {
      this.thread.send(`💥 ĐOÀNG! Thợ Săn đã dùng chút sức tàn bắn chết **<@${this.hunterShot}>**!`);
      const target = this.players.get(this.hunterShot);
      if (target) {
        target.isAlive = false;
        if (this.hunterShot === this.mayorId) pendingMayorSuccession = true;
        
        if (this.lovers.includes(this.hunterShot)) {
          const other = this.lovers.find(l => l !== this.hunterShot);
          if (other) {
            const p2 = this.players.get(other);
            if (p2 && p2.isAlive) {
              p2.isAlive = false;
              if (other === this.mayorId) pendingMayorSuccession = true;
              this.thread.send(`💔 Tiếng súng nổ ra... <@${other}> không chịu nổi cú sốc mất người yêu nên cũng đã tự vẫn!`);
            }
          }
        }
      }
    } else {
      this.thread.send(`🏹 Thợ Săn nhắm mắt xuôi tay mà không nổ phát súng nào.`);
    }
    
    this.hunterDead = null; 
    if (await this.checkWinCondition()) return;
    
    if (pendingMayorSuccession) {
      this.startMayorSuccession(source, null);
    } else {
      if (source === 'NIGHT') {
         if (this.dayCount === 1 && !this.mayorId) this.startMayorElection();
         else this.startDay();
      }
      else {
         this.thread.send('Mọi người chuẩn bị về giường ngủ...');
         setTimeout(() => this.startNight1(), 5000);
      }
    }
  }

  async startDay() {
    this.state = 'DAY';
    this.dayVotes = {};
    
    const alivePlayers = Array.from(this.players.values()).filter(p => p.isAlive);
    const aliveMentions = alivePlayers.map(p => `<@${p.user.id}>`).join(', ');
    
    const options = alivePlayers.map(p => ({ label: p.user.username, value: p.user.id }));
    options.push({ label: 'Bỏ qua (Skip)', value: 'skip' });
    
    const row = new ActionRowBuilder().addComponents(
      new StringSelectMenuBuilder()
        .setCustomId('day_vote')
        .setPlaceholder('Bỏ phiếu treo cổ ai?')
        .addOptions(options)
    );
    
    const msg = await this.thread.send({ 
      content: `\n🗣️ Những người còn sống: ${aliveMentions}\nLàng có 90 giây để thảo luận và vote treo cổ bằng Menu bên dưới.\n*(Trưởng làng <@${this.mayorId}> có 2 phiếu)*`, 
      components: [row] 
    });
    
    const filter = i => this.players.has(i.user.id) && this.players.get(i.user.id).isAlive;
    const collector = msg.createMessageComponentCollector({ filter, time: 90000 });
    
    collector.on('collect', async i => {
      this.dayVotes[i.user.id] = i.values[0];
      await i.reply({ content: `✅ Đã ghi nhận phiếu bầu của bạn.`, ephemeral: true });
      if (Object.keys(this.dayVotes).length >= alivePlayers.length) {
        collector.stop('ALL_VOTED');
      }
    });
    
    collector.on('end', () => {
      row.components[0].setDisabled(true);
      msg.edit({ components: [row] }).catch(()=>{});
      this.processDayResults();
    });
  }
  
  async processDayResults() {
    this.state = 'PROCESSING_DAY';
    
    let voteCounts = {};
    for (const [voter, target] of Object.entries(this.dayVotes)) {
      let weight = (voter === this.mayorId) ? 2 : 1;
      voteCounts[target] = (voteCounts[target] || 0) + weight;
    }
    
    let maxVotes = 0;
    let lynchedId = null;
    let tie = false;
    
    for (const [target, votes] of Object.entries(voteCounts)) {
      if (votes > maxVotes) {
        maxVotes = votes;
        lynchedId = target;
        tie = false;
      } else if (votes === maxVotes) {
        tie = true;
      }
    }
    
    let msgText = `⚖️ KẾT QUẢ VOTE:\n`;
    for(const [t, v] of Object.entries(voteCounts)) {
      msgText += `- <@${t === 'skip' ? 'Bỏ qua' : t}>: ${v} phiếu\n`;
    }
    this.thread.send(msgText);
    
    if (tie || lynchedId === 'skip' || !lynchedId) {
      this.thread.send(`⚖️ Làng quyết định **KHÔNG TREO CỔ** ai hôm nay.`);
      if (await this.checkWinCondition()) return;
      this.thread.send('Mọi người chuẩn bị về giường ngủ...');
      setTimeout(() => this.startNight1(), 5000);
    } else {
      const lynched = this.players.get(lynchedId);
      lynched.isAlive = false;
      this.thread.send(`⚖️ Làng đã phán quyết treo cổ **<@${lynched.user.id}>**!\nVai trò của người này là: **${this.getRoleName(lynched.role)}**.`);
      
      let pendingMayorSuccession = (lynchedId === this.mayorId);
      let pendingHunterRevenge = (lynched.role === 'HUNTER');
      
      if (this.lovers.includes(lynchedId)) {
        const other = this.lovers.find(l => l !== lynchedId);
        if (other) {
          const p2 = this.players.get(other);
          if (p2 && p2.isAlive) {
            p2.isAlive = false;
            if (other === this.mayorId) pendingMayorSuccession = true;
            if (p2.role === 'HUNTER') pendingHunterRevenge = true;
            this.thread.send(`💔 <@${other}> không chịu nổi cú sốc nhìn người yêu bị treo cổ nên cũng đã tự vẫn!`);
          }
        }
      }

      if (lynched.role === 'FOOL') {
        this.thread.send(`🤡 **Á HÁ HÁ HÁ HÁ!** Các ngươi đã bị lừa!\n<@${lynched.user.id}> chính là **Kẻ Ngốc**. Kẻ Ngốc đã thành công dụ Làng treo cổ mình!`);
        await this.triggerEndGame('FOOL', [lynched]);
        return;
      }

      if (await this.checkWinCondition()) return;

      if (pendingMayorSuccession) {
        this.startMayorSuccession('DAY', pendingHunterRevenge ? lynched.user.id : null);
      } else if (pendingHunterRevenge) {
        this.hunterDead = lynched;
        this.startHunterRevenge('DAY');
      } else {
        this.thread.send('Mọi người chuẩn bị về giường ngủ...');
        setTimeout(() => this.startNight1(), 5000);
      }
    }
  }

  async triggerEndGame(winTeam, winnersArr) {
    this.state = 'ENDED';
    let msg = '';
    if (winTeam === 'VILLAGER') msg = '🎉 **DÂN LÀNG CHIẾN THẮNG!** Sói đã bị tiêu diệt hết!';
    else if (winTeam === 'WOLF') msg = '🐺 **MA SÓI CHIẾN THẮNG!** Bầy sói đã thâu tóm ngôi làng!';
    else if (winTeam === 'LOVERS') msg = '💘 **TÌNH YÊU CHIẾN THẮNG!** Cặp đôi đã đánh bại tất cả để sống sót cùng nhau!';
    else if (winTeam === 'FOOL') msg = '🤡 **KẺ NGỐC CHIẾN THẮNG!** Một pha lừa đảo ngoạn mục!';

    msg += '\n\n**Thành viên phe thắng (Thưởng 3000 🪙):**\n' + winnersArr.map(p => `- <@${p.user.id}> (${this.getRoleName(p.role)})`).join('\n');
    this.thread.send(msg);
    this.channel.send(`**Trò chơi Ma Sói đã kết thúc!** Xem kết quả trong Thread <#${this.thread.id}>.`);
    
    if (this.thread.id !== this.channel.id) {
       setTimeout(() => this.thread.setArchived(true).catch(()=>{}), 10000);
    }
    
    for (const p of winnersArr) {
      try {
        const [doc] = await Economy.findOrCreate({ where: { userId: p.user.id, guildId: this.channel.guild.id }, defaults: { balance: 0, bank: 0 } });
        doc.balance += 3000;
        await doc.save();
      } catch(e) {}
    }
    activeGames.delete(this.channel.id);
  }

  async checkWinCondition() {
    const alive = Array.from(this.players.values()).filter(p => p.isAlive);
    const wolves = alive.filter(p => p.role === 'WOLF').length;
    const villagers = alive.length - wolves;
    
    if (alive.length === 2 && this.lovers.length === 2) {
      const [l1, l2] = this.lovers;
      if (alive.some(p => p.user.id === l1) && alive.some(p => p.user.id === l2)) {
        await this.triggerEndGame('LOVERS', alive);
        return true;
      }
    }

    let winTeam = null;
    if (wolves === 0) winTeam = 'VILLAGER';
    else if (wolves >= villagers) winTeam = 'WOLF';
    
    if (winTeam) {
      const winners = Array.from(this.players.values()).filter(p => {
        if (winTeam === 'WOLF' && p.role === 'WOLF') return true;
        if (winTeam === 'VILLAGER' && p.role !== 'WOLF' && p.role !== 'FOOL') return true;
        return false;
      });
      await this.triggerEndGame(winTeam, winners);
      return true;
    }
    return false;
  }
}

module.exports = {
  activeGames,
  WerewolfGame
};
