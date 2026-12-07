/* ================= every road its own army =================
   Each road has a small army of its own (four kinds and its boss); later waves bring stronger versions of the same kinds rather than new kinds.
   The waves below replace the stage data and everything laid over it (0484's new kinds, 0485's longer waves and random elites, 0489's road swaps) on the
   five living roads. A company is [kind, count, gap, delay, road, burrow, version]; the version is one of VARIANT's letters:
     v  Veteran   +45% health, +20% blows, a little bigger; one silver chevron overhead and a silver ring at its feet
     a  Armored   +20% health, a quarter more armor, 12% slower; a steel shield overhead, a steel ring
     s  Swift     30% faster, 15% less health; a teal double arrow overhead, a teal ring
     c  Champion  2.2x health, +30% blows, bigger, double pay; the elites' gold ring and gold double chevron (e.elite)
   The armies: Greenwood Vale the raiders (Gnawling, Brute, Skirmisher, a few Gloomwings late; Grutt). Blackmire Fork the mire-folk (Gnawling,
   Shieldbearer, Burrower, Bone shaman; Old Croak). Cinder Dunes the fire-raiders (Skirmisher, Torchbearer, Sapper, Gloomwing; Khepri). Frostfang Pass the
   beasts (Warg rider, Cave troll, Gloomwing, Ash wyvern; Hrimgar). Ashen Caldera the Warlord's host (Brute, Runeguard, Rockslinger, Ash wyvern, and the
   Magma spawn the lava sends; Gorrath). ARMY[road] holds each road's strength (hp: the road's health factor, replacing hpMul x HP_K) and pay. */
var SPAWN_V=null;   /* the version of the enemy being spawned (startWave and updWaves in 04-game.js carry it from the company) */
const VARIANT={
  v:{name:'Veteran',hp:1.45,dmg:1.2,spd:1,armor:0,sc:1.06,gold:1.4,col:[216,221,230],dcol:[230,200,190]},
  a:{name:'Armored',hp:1.2,dmg:1,spd:.88,armor:.25,sc:1.04,gold:1.4,col:[150,175,200],dcol:[160,150,140]},
  s:{name:'Swift',hp:.85,dmg:1,spd:1.3,armor:0,sc:.97,gold:1.2,col:[110,225,205],dcol:[150,230,120]},
  c:{name:'Champion',hp:2.2,dmg:1,spd:1,armor:0,sc:1,gold:2,elite:1}};
const ARMY={
  vale:{hp:1.4,grow:.06,gold:1.3,boss:.6},fen:{hp:1.1,grow:.06,gold:1.3,boss:.6},dunes:{hp:1.45,grow:.06,gold:1.3},frost:{hp:1.1,grow:.06,gold:2.2},ash:{hp:1.4,grow:.06,gold:2.2}};
/* the version's own copy of the enemy's table (shared by kind and version, plain data so the muster roll keeps it) */
const VDEF={};
function vdef(type,k){const D=EDEF(type),V=VARIANT[k],key=(G.dead?'z':'')+type+':'+k;let g=VDEF[key];
  if(!g||g.src!==D.name){g=VDEF[key]=Object.assign({},D,{src:D.name,vk:k,name:V.elite?D.name:V.name+' '+D.name,spd:D.spd*V.spd,armor:Math.min(.8,(D.armor||0)+V.armor),sc:(D.sc||1)*V.sc});if(D.dmg)g.dmg=D.dmg*V.dmg}return g}
function applyVariant(e,k){const V=VARIANT[k];if(!V||e.def.boss||e.def.king)return;e.ver=k;e.hp*=V.hp;e.maxHp*=V.hp;e.gm=(e.gm||1)*V.gold;
  if(V.elite){e.elite=true;if(!G.told.elite&&!G.demo&&!G.sandbox&&Save.data&&!Save.data.seen.elite){G.told.elite=1;Save.data.seen.elite=1;Save.store();UI.toast(enemyPortrait(e.type,56),'Champions','A gold ring at the feet and a gold mark overhead: more than twice the health, harder blows, and double the pay.','Stronger enemy')}return}
  e.def=vdef(e.type,k);
  const seen=Save.data&&Save.data.seen;if(!G.told['v'+k]&&!G.demo&&!G.sandbox&&seen&&!seen['v'+k]){G.told['v'+k]=1;seen['v'+k]=1;Save.store();UI.toast(enemyPortrait(e.type,56),VTOLD[k][0],VTOLD[k][1],'Stronger enemy')}}
const VTOLD={v:['Veterans','A silver ring and a silver mark overhead: the same enemy, tougher and hitting harder.'],
  a:['Armored','A steel ring and a shield overhead: a quarter more armor and a little slower. Magic and fire go through armor.'],
  s:['Swift','A teal ring and a double arrow overhead: much faster, a little frailer. Hold them before they run past.']};
/* the version stays with the enemy as it walks on (no random elites: a company is a version or it is not) */
LATE.elite=0;
/* the Ash wyvern: 300 health (at 400 a Caldera kill zone of four level-2 towers brought down none of six at wave 5) */
ENEMIES.drake.hp=300;if(typeof ZENEMIES!=='undefined'&&ZENEMIES.drake)ZENEMIES.drake.hp=300;
/* the Warg rider leaps the first wall; any faster than 62 it runs past a whole kill zone before the second can hold it */
ENEMIES.warg.spd=62;if(typeof ZENEMIES!=='undefined'&&ZENEMIES.warg)ZENEMIES.warg.spd=62;
/* a road's boss that gets through costs half the lives, so one slip on the last wave does not lose the road; Gorrath, the last, still costs them all */
for(const k of['tusk','croak','scarab','giant']){ENEMIES[k].lives=10;if(typeof ZENEMIES!=='undefined'&&ZENEMIES[k])ZENEMIES[k].lives=10}
/* Old Croak spits three Gnawlings every 18 s, not the base ability's 12 (about forty by the end, the late ones already past every tower) */
{const c0=ABIL.croak;ABIL.croak=function(e,dt){const r=c0(e,dt);if(e.spitT>0&&!e.spat18){e.spat18=1;e.cdS=18}if(!(e.spitT>0))e.spat18=0;return r}}
{const s0=lateStamp;lateStamp=function(e){s0(e);if(SPAWN_V)applyVariant(e,SPAWN_V)};}
/* a flyer hauled down (0490q-hook.js) becomes a walker's copy of its own version's table, and gets that back when it flies again */
{const g0=gdef;gdef=function(e){if(!e.ver)return g0(e);const D=vdef(e.type,e.ver),k=(G.dead?'z':'')+e.type+':'+e.ver+':g';let g=GDEF[k];if(!g||g.src!==D.name)g=GDEF[k]=Object.assign({},D,{fly:false,abil:null,breath:0,dmg:D.dmg||6,rate:D.rate>3||!D.rate?1.4:D.rate,toll:0,src:D.name});return g};
  const u0=unpin;unpin=function(e){u0(e);if(e.ver&&VARIANT[e.ver]&&!VARIANT[e.ver].elite)e.def=vdef(e.type,e.ver)};
  const k0=kill;kill=function(e,reward){if(e&&e.ver&&!e.pin&&VARIANT[e.ver]&&!VARIANT[e.ver].elite&&e.def.fly===false&&EDEF(e.type).fly)e.def=vdef(e.type,e.ver);return k0.apply(this,arguments)};}
/* the marks: a coloured ring under its feet, a small sign over its head (drawn in the enemy's own picture, so a stamped crowd costs nothing more) */
function variantRing(c,e){const V=VARIANT[e.ver],D=e.def,r=D.r+4,col=G.dead?V.dcol:V.col,a=.5+.18*Math.sin(G.time*2.2+e.t);c.strokeStyle=`rgba(${col},${a})`;c.lineWidth=2;ell(c,e.x,e.y+1,r,r*.42);c.stroke()}
function variantMark(c,e){const V=VARIANT[e.ver],D=e.def,col=`rgb(${G.dead?V.dcol:V.col})`,x=e.x,y=(D.fly?e.y-46:e.y)-D.h*(D.sc||1)-(e.hp<e.maxHp?17:9);c.lineCap='round';c.lineJoin='round';c.beginPath();
  if(e.ver==='v'){c.moveTo(x-5,y+3);c.lineTo(x,y-1.5);c.lineTo(x+5,y+3)}
  else if(e.ver==='a'){c.moveTo(x-4.5,y-3);c.lineTo(x+4.5,y-3);c.lineTo(x+4,y+1.5);c.quadraticCurveTo(x+2,y+5,x,y+6);c.quadraticCurveTo(x-2,y+5,x-4,y+1.5);c.closePath()}
  else{c.moveTo(x-6,y-3);c.lineTo(x-1.5,y+1);c.lineTo(x-6,y+5);c.moveTo(x,y-3);c.lineTo(x+4.5,y+1);c.lineTo(x,y+5)}
  c.strokeStyle='rgba(20,16,30,.9)';c.lineWidth=4;c.stroke();if(e.ver==='a'){c.fillStyle=col;c.fill()}else{c.strokeStyle=col;c.lineWidth=2;c.stroke()}}
{const r0=renderEnemy;renderEnemy=function(c,e){const V=e.ver&&VARIANT[e.ver];if(!V||V.elite||e.dead)return r0(c,e);if(!e.def.fly&&!e.pin)variantRing(c,e);r0(c,e);variantMark(c,e)};}
/* the wave's company card (the skull's preview, the sandbox's list) says which version is coming */
const vName=(k,v)=>v&&VARIANT[v]&&!VARIANT[v].elite?VARIANT[v].name+' '+EDEF(k).name:v==='c'?'Champion '+EDEF(k).name:EDEF(k).name;

/* ---------- the waves ---------- */
const AW=(k,n,gap,at,road,v,b)=>[k,n,gap,at,road==null?0:road,b==null?null:b,v||null];
const ARMY_WAVES={
  /* Greenwood Vale: one road. Raiders: Gnawlings in crowds, Brutes that break towers, Skirmishers that throw from the road; a few Gloomwings late */
  vale:[
    [AW('gnaw',10,1.5,0)],
    [AW('gnaw',12,1.2,0),AW('skirm',4,2.2,8)],
    [AW('brute',3,4,0),AW('gnaw',10,1.1,4)],
    [AW('skirm',6,1.8,0),AW('gnaw',10,.9,6,0,'s')],
    [AW('gnaw',12,1,0),AW('bat',6,1.6,8)],
    [AW('brute',4,3.6,0,0,'v'),AW('skirm',6,1.7,4),AW('bat',4,1.8,14)],
    [AW('gnaw',14,.9,0,0,'v'),AW('brute',3,3.6,6),AW('bat',6,1.5,12)],
    [AW('tusk',1,0,10),AW('brute',3,3.4,0),AW('gnaw',12,.9,4,0,'s'),AW('bat',5,1.6,18,0,'v'),AW('skirm',4,1.8,22,0,'v')]],
  /* Blackmire Fork: one road in, the horde picks its way (road -1). The mire-folk: Gnawlings, Shieldbearers, Burrowers, Bone shamans; no flyers */
  fen:[
    [AW('gnaw',12,1.3,0,-1)],
    [AW('shield',4,2.6,0,-1),AW('gnaw',8,1.1,6,-1)],
    [AW('mole',4,2.6,0,-1),AW('gnaw',10,1,5,-1)],
    [AW('shield',6,2.2,0,-1),AW('shaman',2,5,4,-1)],
    [AW('gnaw',14,.9,0,-1,'s'),AW('mole',5,2.4,6,-1)],
    [AW('shield',6,2.2,0,-1,'v'),AW('shaman',3,4.5,4,-1),AW('gnaw',10,1,10,-1)],
    [AW('mole',6,2.2,0,-1,'a'),AW('gnaw',14,.9,6,-1)],
    [AW('shield',7,2,0,-1,'a'),AW('shaman',3,4,5,-1,'v'),AW('mole',4,2.4,12,-1)],
    [AW('croak',1,0,8,-1),AW('shield',4,2.6,0,-1,'v'),AW('gnaw',8,1,4,-1),AW('shaman',2,4,14,-1),AW('mole',3,2.6,20,-1,'s')]],
  /* Cinder Dunes: two caravan roads (0 north, 1 south). Fire-raiders: Skirmishers, Torchbearers, Sappers, Gloomwings */
  dunes:[
    [AW('skirm',5,2,0,0),AW('skirm',5,2,3,1)],
    [AW('torch',4,2.4,0,0),AW('skirm',6,1.8,4,1)],
    [AW('sapper',5,2,0,1),AW('skirm',6,1.8,2,0)],
    [AW('bat',7,1.4,0,0),AW('torch',5,2.2,4,1)],
    [AW('skirm',8,1.5,0,0,'v'),AW('skirm',6,1.6,2,1),AW('sapper',4,2,12,0)],
    [AW('torch',6,2,0,1,'v'),AW('bat',7,1.4,5,0),AW('sapper',5,1.8,10,1)],
    [AW('sapper',8,1.4,0,0,'s'),AW('skirm',7,1.6,3,1,'a')],
    [AW('bat',10,1.2,0,1,'v'),AW('torch',6,2,4,0),AW('sapper',5,1.8,12,1)],
    [AW('scarab',1,0,10,0),AW('torch',6,2,0,1,'v'),AW('skirm',8,1.5,3,0,'a'),AW('bat',8,1.3,14,1),AW('sapper',5,1.7,20,0,'s')]],
  /* Frostfang Pass: the high pass (0), the valley (1), the goat track (2, light and fast only). Beasts: Warg riders, Cave trolls, Gloomwings, Ash wyverns */
  frost:[
    [AW('bat',6,1.8,0,0),AW('warg',2,4,6,1)],
    [AW('warg',3,3,0,1),AW('warg',2,3,4,0),AW('bat',4,1.8,8,1)],
    [AW('troll',1,0,0,1),AW('bat',6,1.6,3,0),AW('warg',2,2.4,8,2)],
    [AW('drake',1,0,0,0),AW('bat',6,1.5,3,1),AW('warg',2,2.6,6,2)],
    [AW('warg',6,2,0,1),AW('troll',1,0,4,0),AW('bat',4,1.6,8,0)],
    [AW('troll',2,6,0,1,'v'),AW('bat',8,1.4,4,0),AW('warg',2,2.4,10,2)],
    [AW('drake',2,5,0,1),AW('warg',6,1.6,2,0,'v'),AW('warg',2,2.6,8,2)],
    [AW('troll',3,6,0,0,'a'),AW('bat',9,1.3,3,1,'v'),AW('drake',2,6,10,0)],
    [AW('warg',8,1.4,0,1,'v'),AW('drake',3,5,4,0),AW('troll',2,7,8,1,'a'),AW('warg',2,2.4,10,2,'v')],
    [AW('giant',1,0,12,1),AW('troll',2,6,0,0,'v'),AW('drake',3,5,4,1),AW('bat',10,1.2,8,0,'v'),AW('warg',6,1.4,16,1,'s')]],
  /* Ashen Caldera: one ring road (0); the Magma spawn come from the lava by themselves (0489b-kit.js). The Warlord's host: Brutes, Runeguards, Rockslingers,
     Ash wyverns. The last wave's second company climbs out of the far side of the ring (burrow 0) */
  ash:[
    [AW('brute',4,4,0)],
    [AW('brute',4,3.6,0),AW('rune',2,5,6)],
    [AW('drake',2,6,0),AW('brute',4,3.4,4)],
    [AW('siege',2,8,0),AW('rune',3,4.5,4)],
    [AW('brute',5,3.2,0,0,'v'),AW('drake',2,6,8)],
    [AW('rune',4,4,0),AW('siege',2,8,4),AW('brute',3,3.6,10)],
    [AW('drake',3,5,0),AW('brute',5,3.2,4,0,'a')],
    [AW('siege',3,7,0,0,'v'),AW('rune',4,4,4),AW('brute',3,3.4,12)],
    [AW('brute',7,2.6,0,0,'s'),AW('drake',2,6,6)],
    [AW('rune',5,3.6,0,0,'v'),AW('siege',2,8,4),AW('drake',2,6,10)],
    [AW('brute',6,3,0,0,'a'),AW('brute',2,6,6,0,'c'),AW('drake',4,4.5,8),AW('siege',2,8,14,0,'v')],
    [AW('boss',1,0,10),AW('brute',6,3,0,0,'v'),AW('rune',4,4,6,0,'a',0),AW('drake',3,5,14),AW('siege',2,8,20)]]};
function armyApply(){for(const id in ARMY_WAVES){const L=LV(id),A=ARMY[id],w=ARMY_WAVES[id].map(g=>g.map(c=>c.slice()));w.n0=w.length;L.waves=w;L.hpMul=A.hp;L.goldK=A.gold}}
armyApply();
/* the strength grows by the road's own step a wave; kills pay in full (the base game's falling pay suits a horde of hundreds) */
{const grow=()=>{const A=G.L&&ARMY[G.L.id];return A&&!G.dead&&!isSide(G.li)?A:null};
  const m0=mkEnemy;mkEnemy=function(type,path,d,off,hpf){const A=grow();if(!A)return m0(type,path,d,off,hpf);if(A.boss&&EDEF(type).boss)hpf=(hpf||1)*A.boss;const h=LATE.hp,r=LATE.road[G.li];LATE.hp=A.grow;LATE.road[G.li]=1;try{return m0(type,path,d,off,hpf)}finally{LATE.hp=h;LATE.road[G.li]=r}};
  const l0=lateStamp;lateStamp=function(e){const A=grow();if(!A)return l0(e);const g=LATE.gold;LATE.gold=0;try{return l0(e)}finally{LATE.gold=g}};}
