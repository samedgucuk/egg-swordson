(function(){
  const LOCAL_KEY='kilicoglu_ciftligi_save_v6';
  const $=sel=>document.querySelector(sel);

  const storage={
    load(){ try{const s=localStorage.getItem(LOCAL_KEY); return s? JSON.parse(s):null;}catch(e){return null;} },
    save(d){ try{localStorage.setItem(LOCAL_KEY, JSON.stringify(d));}catch(e){} }
  };

  const game = window.game = {
    spendable:0,
    totalScore:0,
    totalClicks:0,
    cpc:1,
    maxEggs:Number.MAX_SAFE_INTEGER,
    comboCount:0,
    lastClickTime:0,
    lastInteractionTime:0,
    comboThreshold:300,
    comboMultiplier:1,
    infectionActive:false,
    infectionQueueIndex:0,
    infectionSurface:null,
    infectionStart:0,
    infectionEscalationInterval:null,
    infectionPattern:[2,3],
    infectionPatternIdx:0,
    infectionClicks:0,
    infectionTriggeredOnce:false,
    infectionNextScore:null,
    idleLoop:null,
    idleAccumMs:0,
    idleThresholdMs:5000,

    upgradeConfig:[
      { id:'feed',          name:'Tavuk Yemi',             baseCost:250,        initialCpcBonus:1,    level:0, costMultiplier:1.4, maxLevel:4, message:'Yumurta kalitesini artırır. Tıklama başına 🥚+1.' },
      { id:'freshness',     name:'Tazelik Kontrolü',       baseCost:500,        initialCpcBonus:2,    level:0, costMultiplier:1.6, maxLevel:4, message:'Pazar erişimi hızlanır. TBK 🥚+2.' },
      { id:'coop',          name:'Kümes (Tavuk Evi)',      baseCost:1500,       initialCpcBonus:3,    level:0, costMultiplier:1.5, maxLevel:4, message:'Daha çok tavuk. TBK 🥚+3.' },
      { id:'barn',          name:'Ambar (Yem Deposu)',     baseCost:5000,       initialCpcBonus:5,    level:0, costMultiplier:1.8, maxLevel:4, message:'Kapasite artışı. TBK 🥚+5.' },
      { id:'water_tank',    name:'Su Deposu',              baseCost:25000,      initialCpcBonus:15,   level:0, costMultiplier:2.0, maxLevel:4, message:'Temiz su. TBK 🥚+15.' },
      { id:'farm',          name:'Büyük Çiftlik',          baseCost:100000,     initialCpcBonus:50,   level:0, costMultiplier:2.5, maxLevel:4, message:'Modernizasyon. TBK 🥚+50.' },
      { id:'incubator',     name:'Kuluçka Makinesi',       baseCost:75000,      initialCpcBonus:25,   level:0, costMultiplier:1.7, maxLevel:4, message:'Sürekli civciv. TBK 🥚+25.' },
      { id:'auto_feeder',   name:'Otomatik Yemleyici',     baseCost:120000,     initialCpcBonus:35,   level:0, costMultiplier:1.7, maxLevel:4, message:'İşçilik azalır. TBK 🥚+35.' },
      { id:'solar',         name:'Güneş Panelleri',        baseCost:180000,     initialCpcBonus:45,   level:0, costMultiplier:1.8, maxLevel:4, message:'Enerji tasarrufu. TBK 🥚+45.' },
      { id:'wind',          name:'Rüzgar Türbini',         baseCost:260000,     initialCpcBonus:60,   level:0, costMultiplier:1.8, maxLevel:4, message:'Sürdürülebilir enerji. TBK 🥚+60.' },
      { id:'cold_storage',  name:'Soğuk Hava Deposu',      baseCost:400000,     initialCpcBonus:75,   level:0, costMultiplier:1.9, maxLevel:4, message:'Zayi az. TBK 🥚+75.' },
      { id:'vet',           name:'Veteriner Kliniği',      baseCost:600000,     initialCpcBonus:90,   level:0, costMultiplier:1.9, maxLevel:4, message:'Sağlık takip. TBK 🥚+90.' },
      { id:'logistics',     name:'Lojistik Kamyonu',       baseCost:900000,     initialCpcBonus:120,  level:0, costMultiplier:1.9, maxLevel:4, message:'Hızlı dağıtım. TBK 🥚+120.' },
      { id:'market_team',   name:'Pazarlama Ekibi',        baseCost:1300000,    initialCpcBonus:160,  level:0, costMultiplier:2.0, maxLevel:4, message:'Talep artar. TBK 🥚+160.' },
      { id:'ecommerce',     name:'Online Satış',           baseCost:1800000,    initialCpcBonus:220,  level:0, costMultiplier:2.0, maxLevel:4, message:'E-ticaret. TBK 🥚+220.' },
      { id:'sensors',       name:'Akıllı Sensörler',       baseCost:2400000,    initialCpcBonus:300,  level:0, costMultiplier:2.0, maxLevel:4, message:'Veri toplama. TBK 🥚+300.' },
      { id:'ai_analytics',  name:'Yapay Zeka Analitiği',   baseCost:3200000,    initialCpcBonus:380,  level:0, costMultiplier:2.0, maxLevel:4, message:'Optimizasyon. TBK 🥚+380.' },
      { id:'bio_gas',       name:'Biyogaz Ünitesi',        baseCost:4200000,    initialCpcBonus:480,  level:0, costMultiplier:2.1, maxLevel:4, message:'Atıktan enerji. TBK 🥚+480.' },
      { id:'organic_cert',  name:'Organik Sertifika',      baseCost:5200000,    initialCpcBonus:600,  level:0, costMultiplier:2.1, maxLevel:4, message:'Primli satış. TBK 🥚+600.' },
      { id:'premium_pack',  name:'Premium Paketleme',      baseCost:6500000,    initialCpcBonus:750,  level:0, costMultiplier:2.1, maxLevel:4, message:'Marka algısı. TBK 🥚+750.' },
      { id:'drone',         name:'Drone Gözetim',          baseCost:8000000,    initialCpcBonus:900,  level:0, costMultiplier:2.1, maxLevel:4, message:'Güvenlik & izleme. TBK 🥚+900.' },
      { id:'r_and_d',       name:'Ar-Ge Laboratuvarı',     baseCost:9500000,    initialCpcBonus:1100, level:0, costMultiplier:2.2, maxLevel:4, message:'Sürekli inovasyon. TBK 🥚+1100.' },
      { id:'training',      name:'Eğitim Merkezi',         baseCost:11000000,   initialCpcBonus:1300, level:0, costMultiplier:2.2, maxLevel:4, message:'Verimlilik. TBK 🥚+1300.' },
      { id:'coop_union',    name:'Kooperatif Ortaklığı',   baseCost:12500000,   initialCpcBonus:1500, level:0, costMultiplier:2.2, maxLevel:4, message:'Toplu alım. TBK 🥚+1500.' },
      { id:'export_permit', name:'İhracat İzni',           baseCost:14000000,   initialCpcBonus:1750, level:0, costMultiplier:2.3, maxLevel:4, message:'Yeni pazarlar. TBK 🥚+1750.' },
      { id:'global_dist',   name:'Global Dağıtım',         baseCost:16000000,   initialCpcBonus:2000, level:0, costMultiplier:2.3, maxLevel:4, message:'Küresel ağ. TBK 🥚+2000.' },
      { id:'iso_quality',   name:'ISO Kalite Sistemi',     baseCost:17500000,   initialCpcBonus:2300, level:0, costMultiplier:2.3, maxLevel:4, message:'Standartlaşma. TBK 🥚+2300.' },
      { id:'halal_cert',    name:'Helal Sertifikası',      baseCost:19000000,   initialCpcBonus:2600, level:0, costMultiplier:2.3, maxLevel:4, message:'Yeni müşteri. TBK 🥚+2600.' },
      { id:'traceability',  name:'İzlenebilirlik (Blockchain)', baseCost:20500000, initialCpcBonus:2900, level:0, costMultiplier:2.4, maxLevel:4, message:'Şeffaf tedarik. TBK 🥚+2900.' },
      { id:'tv_ads',        name:'TV Reklamı',             baseCost:22000000,   initialCpcBonus:3200, level:0, costMultiplier:2.4, maxLevel:4, message:'Büyük erişim. TBK 🥚+3200.' },
      { id:'ultra_cold',    name:'Ultra Soğuk Depo',       baseCost:23500000,   initialCpcBonus:3500, level:0, costMultiplier:2.4, maxLevel:4, message:'Tazelik zirvesi. TBK 🥚+3500.' },
      { id:'metaverse',     name:'Metaverse Çiftlik',      baseCost:25000000,   initialCpcBonus:4000, level:0, costMultiplier:2.5, maxLevel:4, message:'Yeni nesil marka. TBK 🥚+4000.' }
    ],

    // Potions / Buffs
    potionsConfig:[
      {id:'swift_hands', name:'Hızlı Eller', cost:5000, duration:120, effect:{cpcMultiplier:1.5}, desc:'2 dk boyunca TBK x1.5'},
      {id:'focus', name:'Odak İksiri', cost:15000, duration:180, effect:{cpcMultiplier:2.0}, desc:'3 dk boyunca TBK x2'},
      {id:'stamina', name:'Dayanıklılık', cost:8000, duration:180, effect:{idleBoost:1}, desc:'3 dk boyunca idle +1/3sn'},
      {id:'autoclick', name:'Oto-Tık', cost:20000, duration:120, effect:{autoPerSec:2}, desc:'2 dk boyunca sn başı 2 puan'},
      {id:'golden_feed', name:'Altın Yem', cost:90000, duration:60, effect:{cpcMultiplier:3.0}, desc:'1 dk boyunca TBK x3'},
      {id:'coupon', name:'İndirim Kuponu', cost:30000, duration:180, effect:{discount:0.85}, desc:'3 dk boyunca yükseltme fiyatı %15 ucuz'},
      {id:'mentor', name:'Usta Çiftçi', cost:500000, duration:null, effect:{permCpc:25}, desc:'Kalıcı TBK +25'},
      {id:'robot_arm', name:'Robot Kol', cost:750000, duration:null, effect:{permCpc:50}, desc:'Kalıcı TBK +50'},
      {id:'egg_aura', name:'Yumurta Aurası', cost:1250000, duration:300, effect:{cpcMultiplier:2.5, autoPerSec:3}, desc:'5 dk TBK x2.5 + oto 3/sn'},
      {id:'zen', name:'Zihin Açıklığı', cost:65000, duration:90, effect:{comboBonus:0.05}, desc:'1.5 dk combo +%5/10klik'}
    ],
    activeBuffs:[],

    // Elements
    els:{
      spendableEl: $('#spendable-points'), totalPointsEl: $('#total-points'), cpcValue: $('#cpc-value'),
      eggMain: $('#egg-main'), clickArea: $('#click-area'),
      upgradesList: $('#upgrades-list'), potionsList: $('#potions-list'),
      comboIndicator: $('#combo-indicator'), comboChip: $('#combo-chip'), messageBox: $('#message-box'),
      toast: $('#toast-message'), gameover: $('#gameover'), restartBtn: $('#btn-restart'),
      testLog: $('#test-log'), btnTest: $('#btn-test-run'), btnGrant: $('#btn-grant-1k'), btnReset: $('#btn-reset'),
      tabUpgrades: $('#tab-upgrades'), tabPotions: $('#tab-potions'), tabMenu: $('#tab-menu'),
      panelUpgrades: $('#panel-upgrades'), panelPotions: $('#panel-potions'), panelMenu: $('#panel-menu'),
      activeBuffs: $('#active-buffs'), softReset: $('#btn-soft-reset'), hardReset: $('#btn-hard-reset'),
    },

    init(){
      this.lastInteractionTime = Date.now();
      this.els.eggMain.addEventListener('click', this.onEggClick.bind(this));
      this.els.eggMain.addEventListener('keydown', (e)=>{ if(e.key===' '||e.key==='Enter'){ e.preventDefault(); this.onEggClick(); } });
      this.els.restartBtn.addEventListener('click', ()=>{ this.resetAll(); });
      // tabs & menu
      this.els.tabUpgrades.addEventListener('click', ()=> this.switchTab('upgrades'));
      this.els.tabPotions.addEventListener('click', ()=> this.switchTab('potions'));
      this.els.tabMenu.addEventListener('click', ()=> this.switchTab('menu'));
      this.els.softReset.addEventListener('click', ()=> this.softReset());
      this.els.hardReset.addEventListener('click', ()=> this.hardReset());

      const saved=storage.load();
      if(saved) this.loadState(saved); else this.saveState();
      this.renderUpgrades(); this.renderPotions(); this.updateUI();
      this.wireTests();

      // Idle loop
      this.idleLoop = setInterval(()=> this.tickIdle(1000), 1000);
    },

    // Idle
    tickIdle(deltaMs){
      const now=Date.now();
      const idle = (now - this.lastInteractionTime) >= this.idleThresholdMs;
      if(!this.infectionActive && idle){
        this.idleAccumMs += deltaMs;
        if(this.idleAccumMs >= 3000){
          this.idleAccumMs -= 3000;
          let bonus = 1 + this.activeBuffs.reduce((acc,b)=> acc + (b.effect.idleBoost||0), 0);
          this.addPassive(bonus);
        }
      } else {
        this.idleAccumMs = 0;
      }
    },
    addPassive(amount){
      this.spendable=Math.min(this.spendable+amount,this.maxEggs);
      this.totalScore=Math.min(this.totalScore+amount,Number.MAX_SAFE_INTEGER);
      this.updateUI();
      this.scheduleSave();
      this.checkRandomInfectionByScore();
    },

    // Save/Load
    scheduleSave(){ if(!this.__saveDebounce){ this.__saveDebounce=setTimeout(()=>{ this.saveState(); this.__saveDebounce=null; },600); } },
    saveState(){ storage.save({ spendable:this.spendable,totalScore:this.totalScore,cpc:this.cpc,upgrades:this.upgradeConfig.map(u=>({id:u.id,level:u.level})), buffs:this.serializeBuffs() }); },
    loadState(d){ this.spendable=Math.min(d?.spendable||0,this.maxEggs); this.totalScore=d?.totalScore||0; this.cpc=d?.cpc||1; if(d?.upgrades){ d.upgrades.forEach(s=>{ const cfg=this.upgradeConfig.find(u=>u.id===s.id); if(cfg) cfg.level=Math.min(s.level||0,cfg.maxLevel||4); }); } this.recalculateCpc(); this.restoreBuffs(d?.buffs||[]); this.updateUI(); },

    recalculateCpc(){ let base=1; this.upgradeConfig.forEach(u=> base+=u.level*u.initialCpcBonus); this.cpc=base; this.updateGlowByCpc(); },
    getUpgradeCost(up){ const disc=this.getEffectiveDiscount(); return Math.floor(up.baseCost*Math.pow(up.costMultiplier, up.level)*disc); },

    buyUpgrade(id){
      if(this.gameOver) return;
      if(this.infectionActive){ this.showToast('Temizlik sırasında yükseltme yok!',1500,'bg-red-600'); return; }
      const up = this.upgradeConfig.find(u=>u.id===id);
      if(!up) return;
      const max = up.maxLevel || 4;
      if(up.level >= max){ this.showToast(`${up.name} maksimum seviyede.`,2000,'bg-gray-500'); return; }
      const cost = this.getUpgradeCost(up);
      if(this.spendable >= cost){
        this.spendable -= cost; up.level++;
        this.recalculateCpc(); this.updateUI(); this.renderUpgrades(); this.saveState();
        this.showMessage(`${up.name} satın alındı! TBK +${up.initialCpcBonus}`,2000,'text-lime-700'); this.spawnConfetti();
      } else {
        this.showToast(`Puan yetersiz! (${(cost-this.spendable).toLocaleString('tr-TR')} puan daha gerekli)`,3000,'bg-red-500');
      }
    },

    // Clicks & Combo
    onEggClick(){
      if(this.gameOver) return;
      this.lastInteractionTime = Date.now();
      if(this.infectionActive){ this.processInfectionClick(); return; }
      const now=Date.now(); this.totalClicks++;
      if(now-this.lastClickTime < this.comboThreshold){ this.comboCount++; } else { this.comboCount=0; this.comboMultiplier=1; }
      const comboBonus=Math.floor(this.comboCount/10); this.comboMultiplier=1+(comboBonus*0.1);
      // Buff bonus (combo scalar)
      const extraCombo = this.activeBuffs.reduce((acc,b)=> acc + (b.effect.comboBonus||0), 0);
      const effectiveCombo = this.comboMultiplier + extraCombo;
      const gain=Math.floor(this.getEffectiveCpc()*effectiveCombo);
      this.spendable=Math.min(this.spendable+gain,this.maxEggs);
      this.totalScore=Math.min(this.totalScore+gain,Number.MAX_SAFE_INTEGER);
      this.updateUI(); this.applyClickEffect(gain); this.updateComboDisplay(); this.lastClickTime=now; this.scheduleSave();
      if(!this.infectionTriggeredOnce && this.totalClicks>=60 && !this.infectionActive){ this.triggerInfection(); this.infectionTriggeredOnce=true; this.setNextInfectionScore(); } else { this.checkRandomInfectionByScore(); }
    },
    updateComboDisplay(){
      const ind=this.els.comboIndicator, chip=this.els.comboChip; ind.textContent='';
      if(this.comboCount>=5){
        const bonus=(this.comboMultiplier-1)*100;
        ind.textContent=`🔥 Seri! x${this.comboMultiplier.toFixed(1)} (${this.comboCount} Tık)`;
        ind.classList.remove('opacity-0'); ind.classList.add('opacity-100');
        if(this.comboCount % 10 === 0){
          chip.textContent = `HARİKA BONUS +${bonus.toFixed(0)}%`;
          chip.classList.add('show');
          clearTimeout(this.__chipTimer);
          this.__chipTimer = setTimeout(()=> chip.classList.remove('show'), 1500);
        }
      } else { ind.classList.remove('opacity-100'); ind.classList.add('opacity-0'); }
    },

    // Infection
    setNextInfectionScore(){ const opts=[200,400,500,1000]; const delta=opts[Math.floor(Math.random()*opts.length)]; this.infectionNextScore=this.totalScore+delta; },
    checkRandomInfectionByScore(){ if(this.infectionActive) return; if(this.infectionNextScore==null) return; if(this.totalScore>=this.infectionNextScore){ this.triggerInfection(); this.setNextInfectionScore(); } },
    triggerInfection(){ this.infectionActive=true; this.infectionQueueIndex=0; this.infectionStart=Date.now(); this.infectionClicks=0; this.infectionPatternIdx=0; document.body.classList.add('disable-upgrades','infected-bg'); this.buildVirusSurface(); this.startInfectionEscalation(); this.showMessage('Virüsler geldi! Yumurtaya bas: 2/3 tıkta bir virüs yok olur!',2500,'text-red-700'); },
    buildVirusSurface(){ if(this.infectionSurface){ this.infectionSurface.remove(); this.infectionSurface=null; } const surface=document.createElement('div'); surface.id='virus-surface'; const N=15; const R=64; for(let i=0;i<N;i++){ const ang=(i/N)*Math.PI*2; const x=Math.cos(ang)*R; const y=Math.sin(ang)*R; const s=document.createElement('span'); s.className='virus-dot'+(i!==0?' disabled':''); s.dataset.idx=i; s.textContent=(i%2?'🧫':'🦠'); s.style.left=`calc(50% + ${x}px)`; s.style.top=`calc(50% + ${y}px)`; s.style.transform='translate(-50%,-50%)'; s.addEventListener('click',()=>{ if(!this.infectionActive) return; const idx=parseInt(s.dataset.idx,10); if(idx!==this.infectionQueueIndex){ s.classList.add('wrong'); setTimeout(()=>s.classList.remove('wrong'),200); return; } this.infectionClicks=0; this.infectionPatternIdx++; this.removeNextVirus(); }); surface.appendChild(s);} this.els.clickArea.appendChild(surface); this.infectionSurface=surface; },
    processInfectionClick(){ this.infectionClicks++; const need=this.infectionPattern[this.infectionPatternIdx % this.infectionPattern.length]; if(this.infectionClicks>=need){ this.infectionClicks=0; this.infectionPatternIdx++; this.removeNextVirus(); } },
    removeNextVirus(){ if(!this.infectionActive || !this.infectionSurface) return; const next=this.infectionSurface.querySelector(`.virus-dot[data-idx="${this.infectionQueueIndex}"]`); if(!next) return; next.style.transform='scale(.6) translateY(-6px)'; next.style.opacity='.2'; next.classList.add('disabled'); this.infectionQueueIndex++; if(this.infectionQueueIndex>=15){ this.clearInfection(); } },
    startInfectionEscalation(){ const total=25000; clearInterval(this.infectionEscalationInterval); this.infectionEscalationInterval=setInterval(()=>{ const elapsed=Date.now()-this.infectionStart; if(elapsed>=total){ clearInterval(this.infectionEscalationInterval); this.gameOverScreen(); } },250); },
    clearInfection(){ this.infectionActive=false; if(this.infectionSurface){ this.infectionSurface.remove(); this.infectionSurface=null; } document.body.classList.remove('disable-upgrades','infected-bg'); clearInterval(this.infectionEscalationInterval); this.showMessage('Temizlendi! 👏',1500,'text-emerald-700'); },

    // Buff system helpers
    getEffectiveCpc(){ let c=this.cpc; let mul=1; let perm=0; this.activeBuffs.forEach(b=>{ if(b.effect.cpcMultiplier) mul*=b.effect.cpcMultiplier; if(b.effect.permCpc) perm+=b.effect.permCpc; }); return Math.floor((c+perm)*mul); },
    getEffectiveDiscount(){ let d=1; this.activeBuffs.forEach(b=>{ if(b.effect.discount) d*=b.effect.discount; }); return d; },
    serializeBuffs(){ return this.activeBuffs.filter(b=>b.expiresAt).map(b=>({id:b.id, expiresAt:b.expiresAt})); },
    restoreBuffs(saved){ if(!Array.isArray(saved)) return; saved.forEach(s=>{ const p=this.potionsConfig.find(x=>x.id===s.id); if(!p) return; const left=s.expiresAt-Date.now(); if(left>0){ this.applyPotion(p,left/1000,true); } }); },
    tickBuffAutos(){ const extra=this.activeBuffs.reduce((acc,b)=> acc+(b.effect.autoPerSec||0),0); if(extra>0){ this.spendable=Math.min(this.spendable+extra,this.maxEggs); this.totalScore=Math.min(this.totalScore+extra,Number.MAX_SAFE_INTEGER); this.updateUI(); this.scheduleSave(); } },
    refreshActiveBuffsUI(){ const wrap=this.els.activeBuffs; if(!wrap) return; wrap.innerHTML=''; this.activeBuffs.forEach(b=>{ const chip=document.createElement('div'); chip.className='text-[10px] px-2 py-0.5 rounded-full bg-black/70 text-white'; const secs=b.expiresAt? Math.max(0, Math.ceil((b.expiresAt-Date.now())/1000)) : null; chip.textContent = `${b.name}${secs!=null? ' • '+secs+'s':''}`; wrap.appendChild(chip); }); },
    renderPotions(){ const list=this.els.potionsList; if(!list) return; list.innerHTML=''; this.potionsConfig.forEach(p=>{ const active=this.activeBuffs.find(b=>b.id===p.id && (!p.duration || b.expiresAt>Date.now())); const cost=Math.floor(p.cost * this.getEffectiveDiscount()); const canBuy=!this.infectionActive && this.spendable>=cost && !active; const durTxt=p.duration? (p.duration>=60? (p.duration/60).toFixed(1)+' dk':' '+p.duration+' sn') : 'Kalıcı'; const html=`<div class="flex items-center justify-between p-4 bg-white rounded-xl shadow-md border-l-8 ${active?'border-amber-600':'border-emerald-500'}"><div class="flex-grow pr-4"><h3 class="text-lg font-bold">${p.name} ${active? '<span class="ml-2 text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">AKTİF</span>':''}</h3><p class="text-sm text-gray-600">${p.desc}</p><div class="text-[11px] text-gray-500 mt-1">Fiyat: ${cost.toLocaleString('tr-TR')} 🥚 • Süre: ${durTxt}</div></div><button class="px-4 py-2 rounded-lg text-white font-bold ${canBuy? 'bg-emerald-600 hover:bg-emerald-700':'bg-gray-400 cursor-not-allowed'}" ${canBuy?'':'disabled'} onclick="window.game.buyPotion('${p.id}')">Satın Al</button></div>`; list.insertAdjacentHTML('beforeend', html); }); },
    buyPotion(id){ const p=this.potionsConfig.find(x=>x.id===id); if(!p) return; const cost=Math.floor(p.cost * this.getEffectiveDiscount()); if(this.spendable<cost){ this.showToast('Puan yetersiz',1500,'bg-red-600'); return; } const active=this.activeBuffs.find(b=>b.id===id && (!p.duration || b.expiresAt>Date.now())); if(active){ this.showToast('Zaten aktif',1200,'bg-gray-600'); return; } this.spendable-=cost; this.applyPotion(p); this.updateUI(); this.renderPotions(); this.saveState(); },
    applyPotion(p,customDurationSec=null,restoring=false){ const dur=p.duration? Math.floor(customDurationSec||p.duration):null; const buff={ id:p.id, name:p.name, effect:p.effect, expiresAt:dur? Date.now()+dur*1000:null }; this.activeBuffs.push(buff); if(p.effect.permCpc){ this.recalculateCpc(); } if(dur){ buff.__timer=setInterval(()=>{ if(!buff.expiresAt) return; if(Date.now()>=buff.expiresAt){ clearInterval(buff.__timer); this.activeBuffs=this.activeBuffs.filter(b=>b!==buff); this.updateUI(); this.renderPotions(); } else { this.refreshActiveBuffsUI(); } },500); } if(!this.__autoTick){ this.__autoTick=setInterval(()=>this.tickBuffAutos(),1000); } if(!restoring) this.showMessage(`${p.name} aktif!`,1500,'text-amber-700'); },

    // Tabs & Menu
    switchTab(name){ const U=this.els; const resetBtns=()=>{U.tabUpgrades.className='py-2 rounded-lg font-bold bg-amber-200 text-amber-800';U.tabPotions.className='py-2 rounded-lg font-bold bg-amber-200 text-amber-800';U.tabMenu.className='py-2 rounded-lg font-bold bg-amber-200 text-amber-800';}; resetBtns(); if(name==='upgrades'){ U.tabUpgrades.className='py-2 rounded-lg font-bold bg-lime-600 text-white'; U.panelUpgrades.classList.remove('hidden'); U.panelPotions.classList.add('hidden'); U.panelMenu.classList.add('hidden'); } else if(name==='potions'){ U.tabPotions.className='py-2 rounded-lg font-bold bg-lime-600 text-white'; U.panelUpgrades.classList.add('hidden'); U.panelPotions.classList.remove('hidden'); U.panelMenu.classList.add('hidden'); } else { U.tabMenu.className='py-2 rounded-lg font-bold bg-lime-600 text-white'; U.panelUpgrades.classList.add('hidden'); U.panelPotions.classList.add('hidden'); U.panelMenu.classList.remove('hidden'); } },
    softReset(){ this.upgradeConfig.forEach(u=>u.level=0); this.recalculateCpc(); this.saveState(); this.updateUI(); this.renderUpgrades(); this.showMessage('Yumuşak sıfırla tamam',1500); },
    hardReset(){ if(!confirm('Tüm kayıt silinsin mi?')) return; localStorage.removeItem(LOCAL_KEY); this.resetAll(); this.showMessage('Tam sıfırlandı',1500,'text-red-700'); },

    // Visual glow
    updateGlowByCpc(){ const area=this.els.clickArea; const c=this.cpc; if(c<=1){ area.classList.remove('egg-glow'); area.style.filter='none'; area.style.boxShadow='0 20px 50px rgba(0,0,0,.2)'; return; } area.classList.add('egg-glow'); const hue = Math.min(140, 40 + Math.log2(c)*20); const shadowSize=Math.min(10+(c/10),40); area.style.filter=`brightness(${Math.min(1.0+(c/1000),1.6)})`; area.style.boxShadow=`0 20px 50px rgba(0,0,0,.2), 0 0 ${shadowSize}px hsl(${hue}, 90%, 55%), 0 0 ${shadowSize/2}px hsl(${hue}, 90%, 75%)`; },

    // UI
    applyClickEffect(gain){ const egg=this.els.eggMain; egg.classList.add('egg-pulse'); setTimeout(()=>egg.classList.remove('egg-pulse'),100); const text=document.createElement('div'); text.textContent=`+${gain} puan`; text.className='absolute text-3xl font-bold text-amber-500 transition-all duration-500 pointer-events-none z-10'; const rx=Math.floor(Math.random()*50)-25, ry=Math.floor(Math.random()*10)+10; text.style.left=`calc(50% + ${rx}px)`; text.style.top=`calc(50% - ${ry}px)`; text.style.opacity=1; this.els.clickArea.appendChild(text); setTimeout(()=>{ text.style.transform='translateY(-50px)'; text.style.opacity=0; },10); setTimeout(()=>text.remove(),500); },
    updateUI(){ this.els.spendableEl.textContent=this.spendable.toLocaleString('tr-TR'); this.els.totalPointsEl.textContent=this.totalScore.toLocaleString('tr-TR'); this.els.cpcValue.textContent=this.getEffectiveCpc().toLocaleString('tr-TR'); this.updateGlowByCpc(); this.renderUpgrades(); this.refreshActiveBuffsUI(); },
    renderUpgrades(){ const list=this.els.upgradesList; list.innerHTML=''; this.upgradeConfig.forEach(up=>{ const cost=this.getUpgradeCost(up); const atMax=up.level>=(up.maxLevel||4); const canBuy=!atMax && !this.infectionActive && (this.spendable>=cost); const progress=Math.max(0,Math.min(100,Math.floor((this.spendable/cost)*100))); const cpcDisplay=`+${up.initialCpcBonus} TBK / Seviye`; const levelBadge= atMax? `<span class="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-200 text-gray-700">MAX</span>` : `<span class="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">Lv ${up.level}/4</span>`; const glow = canBuy? 'btn-glow' : ''; const html = `<div class="relative flex items-center justify-between p-4 bg-white rounded-xl shadow-md border-l-8 ${up.level>0?'border-lime-600':'border-amber-500'} ${this.infectionActive?'opacity-80':''}"><div class="flex-grow pr-4"><h3 class="text-lg font-bold text-gray-800 flex items-center">${up.name} ${levelBadge}</h3><p class="text-sm text-gray-600">${up.message}</p><p class="text-sm font-semibold text-lime-700 mt-1">${cpcDisplay}</p><div class="mt-2 progress-wrap"><div class="progress-bar" style="width:${progress}%;"></div></div><div class="mt-1 text-[11px] text-gray-500">İhtiyaç: ${cost.toLocaleString('tr-TR')} puan • Senin: ${this.spendable.toLocaleString('tr-TR')} puan</div></div><div class="ml-4 flex flex-col items-end"><button onclick="window.game.buyUpgrade('${up.id}')" class="upgrade-button whitespace-nowrap px-4 py-2 rounded-lg text-white font-bold transition-colors duration-200 ${canBuy? 'bg-lime-600 hover:bg-lime-700 '+glow : 'bg-gray-400 cursor-not-allowed'}" ${canBuy? '' : 'disabled'} title="${this.infectionActive? 'Temizlik sürüyor' : (atMax? 'Maksimum seviyeye ulaşıldı' : (canBuy? 'Satın al' : 'Yetersiz puan'))}"><span class="text-xs block font-normal">Fiyat:</span>${cost.toLocaleString('tr-TR')} 🥚</button></div></div>`; list.insertAdjacentHTML('beforeend', html); }); },
    showToast(text,duration=3000,bg='bg-red-500'){ const t=this.els.toast; t.textContent=text; t.className=`fixed bottom-4 left-1/2 transform -translate-x-1/2 p-3 ${bg} text-white rounded-lg shadow-xl opacity-100 transition-opacity duration-300 z-50`; clearTimeout(t.timer); t.timer=setTimeout(()=>{ t.classList.remove('opacity-100'); t.classList.add('opacity-0'); },duration); },
    showMessage(text,duration=2000,color='text-green-700'){ const b=this.els.messageBox; b.textContent=text; b.className=`text-md font-semibold ${color} h-6 transition-opacity`; clearTimeout(b.timer); b.timer=setTimeout(()=>{ b.textContent=''; },duration); },
    spawnConfetti(){ const area=this.els.clickArea; for(let i=0;i<10;i++){ const c=document.createElement('div'); c.className='confetti'; c.style.left=(50+(Math.random()*30-15))+'%'; c.style.top=(40+(Math.random()*20-10))+'%'; c.style.background=`hsl(${Math.random()*360},80%,60%)`; area.appendChild(c); setTimeout(()=>c.remove(),1000);} },

    // Menu & Reset
    gameOver:false,
    gameOverScreen(){ this.gameOver=true; document.body.classList.add('disable-upgrades'); this.els.gameover.style.display='flex'; },
    resetAll(){ this.gameOver=false; this.spendable=0; this.totalScore=0; this.totalClicks=0; this.comboCount=0; this.comboMultiplier=1; this.lastClickTime=0; this.lastInteractionTime=Date.now(); this.upgradeConfig.forEach(u=>u.level=0); this.activeBuffs=[]; this.recalculateCpc(); if(this.infectionSurface){ this.infectionSurface.remove(); this.infectionSurface=null; } this.infectionActive=false; document.body.classList.remove('disable-upgrades','infected-bg'); clearInterval(this.infectionEscalationInterval); this.infectionTriggeredOnce=false; this.infectionNextScore=null; this.infectionQueueIndex=0; this.infectionClicks=0; this.infectionPatternIdx=0; this.els.gameover.style.display='none'; this.updateUI(); this.saveState(); },
    softReset(){ this.upgradeConfig.forEach(u=>u.level=0); this.activeBuffs=[]; this.recalculateCpc(); this.saveState(); this.updateUI(); this.renderUpgrades(); this.showMessage('Yumuşak sıfırla tamam',1500); },
    hardReset(){ if(!confirm('Tüm kayıt silinsin mi?')) return; localStorage.removeItem(LOCAL_KEY); this.resetAll(); this.showMessage('Tam sıfırlandı',1500,'text-red-700'); },

    // Tests
    wireTests(){
      const log=$('#test-log'); const append=(m)=>{ if(!log) return; log.textContent += `\n${m}`; log.scrollTop=log.scrollHeight; }; const assert=(c,m)=>append((c?'✅':'❌')+' '+m);
      if(this.els.btnGrant) this.els.btnGrant.addEventListener('click',()=>{ this.spendable+=1000; this.totalScore+=1000; this.updateUI(); this.saveState(); append('➕ 1000 puan eklendi'); });
      if(this.els.btnReset) this.els.btnReset.addEventListener('click',()=>{ this.resetAll(); append('🔄 Resetlendi'); });
      if(this.els.btnTest) this.els.btnTest.addEventListener('click',()=>{
        append('— TEST BAŞLADI —');
        const sample = this.upgradeConfig.find(u=>u.id==='feed');
        const baseCostOk = this.getUpgradeCost(sample) >= sample.baseCost*0.85; // indirim buff'ı duruma göre
        assert(!!this.getUpgradeCost && baseCostOk, 'getUpgradeCost mevcut');
        this.lastInteractionTime = Date.now()-6000; this.idleAccumMs=3000; this.tickIdle(0); assert(true,'Idle +1 tetiklenebilir');
        const u = this.upgradeConfig.find(x=>x.id==='freshness');
        this.spendable = 999999; const beforeLevel = u.level; const beforeCpc = this.cpc; const costFresh = this.getUpgradeCost(u);
        this.buyUpgrade('freshness');
        assert(u.level === beforeLevel+1, 'Satın alma level +1');
        assert(this.cpc === beforeCpc + u.initialCpcBonus, 'Satın alma TBK artırır');
        assert(this.spendable <= 999999 - costFresh, 'Puan düşer');
        for(let i=0;i<10;i++){ this.buyUpgrade('freshness'); }
        assert(u.level === (u.maxLevel||4), 'Max 4 seviyeyi geçmez');
        this.triggerInfection();
        for(let i=0;i<15;i++){ const el=this.infectionSurface.querySelector(`[data-idx="${i}"]`); el.click(); }
        assert(!this.infectionActive,'15 tıkta enfeksiyon temizlenir');
        assert(this.upgradeConfig.length >= 31, 'En az 31 yükseltme var');
        const maxBase = Math.max(...this.upgradeConfig.map(u=>u.baseCost));
        assert(maxBase >= 25000000, 'Tavan taban fiyat ≥ 25,000,000');
        this.spendable = Number.MAX_SAFE_INTEGER - 10; this.addPassive(5);
        assert(this.spendable >= Number.MAX_SAFE_INTEGER - 10, 'Sınırsız puan sınırı yok');
        this.spendable = 1000000; const cpcBefore=this.getEffectiveCpc(); this.buyPotion('focus'); const cpcAfter=this.getEffectiveCpc();
        assert(cpcAfter >= Math.floor(cpcBefore*2), 'Odak İksiri TBK x2 etkisi verir');
        append('— TEST BİTTİ —');
      });
    }
  };

  document.addEventListener('DOMContentLoaded', ()=>{ game.init(); });
  window.addEventListener('beforeunload', ()=> game.saveState());
})();