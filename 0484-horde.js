
/* ================= the horde: new enemies and a boss per road =================
   Six new enemies, each a harder cousin of an old one, arriving on the later roads; and a boss for every road that fights with abilities of its own:
   Grutt the Tusk-Lord (the vale), Old Croak (the fen), Khepri the Sun-Scarab (the dunes), Hrimgar the Frost Giant (the pass) and Gorrath the Warlord himself
   (the caldera). The hollowed world has the same, dead. Their art is in 0482-hordeart.js; how each one fights is ABIL[def.abil](e,dt), called from updEnemy
   (true = it is busy and does not walk this frame), with a few hooks in the old parts: hurt (wards, the ground, the last stand), updEnemy (regeneration,
   the warg's leap, the burrow), updTower (dazed and frozen towers, the giant's cold), renderEnemy and the top layer (drawHordeTop), and the boss's bar. */

/* ----- who they are ----- */
Object.assign(ENEMIES,{
  warg:{name:'Warg rider',trait:'Fast. The first time anything tries to hold it, the warg leaps clean over and runs on.',hp:170,spd:70,dmg:14,rate:.9,gold:16,armor:0,lives:1,h:40*ES,r:16*ES,toll:2,leap:1},
  troll:{name:'Cave troll',trait:'Huge and slow, and whenever nothing has hurt it for two seconds it mends fast. Keep something hitting it.',hp:900,spd:21,dmg:46,rate:1.8,gold:50,armor:.15,lives:3,h:61*ES,r:20*ES,toll:4,regen:.025},
  rune:{name:'Runeguard',trait:'Its runes drink spells, and every few seconds it raises its stone and wards everyone around it against the next blows.',hp:380,spd:27,dmg:16,rate:1.3,gold:28,armor:.35,mres:.75,lives:2,h:43*ES,r:12*ES,toll:3,ward:50,abil:'rune'},
  siege:{name:'Rockslinger',trait:'A goblin catapult. It stops to lob boulders at your towers from farther than most of them can shoot.',hp:540,spd:19,dmg:50,rate:6,range:250,ranged:true,siege:true,gold:40,armor:.3,lives:2,h:38*ES,r:22*ES,toll:4},
  drake:{name:'Ash wyvern',trait:'Flies, and breathes fire on the towers it passes over. Only arrows, bolts and hexes reach it.',hp:400,spd:40,dmg:18,rate:7,gold:42,armor:.2,fly:true,lives:2,h:30*ES,r:16*ES,breath:110,abil:'drake'},
  mole:{name:'Burrower',trait:'Every few seconds it dives under the road: down there nothing can hit it or hold it, and it moves faster.',hp:260,spd:34,dmg:18,rate:1.1,gold:22,armor:.25,lives:1,h:34*ES,r:15*ES,toll:2,burrow:1,abil:'mole'},
  tusk:{name:'Grutt the Tusk-Lord',trait:'The vale raiders\' chief on his war boar. Every few seconds the boar paws the ground and charges: whatever holds it is barged aside and hurt, and soldiers in its way are knocked flat. At half health he blows his horn and the woods empty behind him.',
    cry:'The war boar paws the ground',hp:2600,spd:19,dmg:70,rate:1.7,gold:250,armor:.2,mres:.1,lives:20,h:70*ES,r:26*ES,boss:true,toll:25,abil:'tusk',marks:[.5]},
  croak:{name:'Old Croak',trait:'A toad the size of a barn, and the witch-doctor who rides it. Its tongue snatches a soldier, or your hero, from far off; held at a tower too long, it leaps right over; and it spits Gnawlings out of the mire.',
    cry:'Something huge is coming out of the mire',hp:2800,spd:16,dmg:60,rate:1.8,gold:260,armor:.1,mres:.3,lives:20,h:68*ES,r:30*ES,boss:true,toll:25,abil:'croak',mouth:[45.4,-12.4]},
  scarab:{name:'Khepri, the Sun-Scarab',trait:'Its shell turns arrows and kegs. Twice it burrows under the sand and bursts up far down the road, shaking every tower near it so it cannot shoot for a moment, and its brood crawls out behind it. Spells and hexes work best.',
    cry:'The sand is moving',hp:2500,spd:17,dmg:66,rate:1.8,gold:270,armor:.55,mres:.1,lives:20,h:52*ES*1.3,r:30*ES*1.3,sc:1.3,boss:true,toll:25,abil:'scarab',marks:[.75,.4]},
  giant:{name:'Hrimgar the Frost Giant',trait:'He rips ice out of the road and hurls it at your strongest tower: it is hurt and frozen solid for a moment. Towers near him reload slower in the cold. At half health he stamps, and every soldier near him falls.',
    cry:'The mountain sends its giant',hp:2200,spd:15,dmg:90,rate:2,gold:300,armor:.3,mres:.2,lives:20,h:93*ES,r:24*ES,boss:true,toll:25,abil:'giant',marks:[.5]}
});
Object.assign(ENEMIES.boss,{name:'Gorrath the Warlord',trait:'The Warlord who keeps the mountain\'s door. When his hammer comes down, every tower near him shakes. Hurt him badly and he roars the whole horde into a rage; near the end his armour runs with fire, and he walks faster and shrugs off a third of every blow.',
  cry:'The Warlord comes down the mountain',hp:3000,h:88*ES,r:24*ES,abil:'gorrath',marks:[.6,.25]});
/* the older kinds as drawn in 0482-hordeart.js: their heights and widths for the bars, the shadows and the taps (both worlds) */
for(const [k,h,r] of [['gnaw',27,9],['sapper',36,9],['bat',20,10],['skirm',33,9],['torch',33,9],['shaman',44,10],['brute',44,15],['shield',34,11]])for(const T of[ENEMIES,ZENEMIES])Object.assign(T[k],{h:h*ES,r:r*ES});
Object.assign(ZENEMIES.gorrath,{h:93*ES*1.25,r:27*ES*1.25});
/* Gorrath keeps his own green on the caldera */
LV('ash').bossTint='#6f9d4e';
/* the hollowed world: the same, dead (the warg's rider gets up once, like a Shambler) */
const HORDE_DEAD={warg:['Bone-hound rider','Fast. The first time anything tries to hold it, the hound leaps clean over and runs on. Gets up once after it falls, unless it burned.',{rise:.4}],
  troll:['Grave troll','Stitched together from what the road gave up. Whenever nothing has hurt it for two seconds the stitches pull tight and it mends. Fire, or anything that keeps hitting it, stops that.'],
  rune:['Ward-wight','Grave runes drink spells, and every few seconds it raises its tombstone and wards the dead around it against the next blows.'],
  siege:['Skull-sling','A catapult of bones. It stops to lob burning skulls at your towers from farther than most of them can shoot.'],
  drake:['Bone drake','Flies, and breathes grave-fire on the towers it passes over. Only arrows, bolts and hexes reach it. It never gets up.'],
  mole:['Grave-worm','Every few seconds it dives under the road: down there nothing can hit it or hold it, and it moves faster.'],
  tusk:['Grutt, the Hollow Tusk','The raiders\' chief, dead on a dead boar. Every few seconds it charges: whatever holds it is barged aside, and soldiers in its way are knocked flat. At half health the horn sounds and the dead pour out behind him.'],
  croak:['Old Croak, Drowned','The toad came back bloated. Its tongue snatches a soldier or your hero from far off, it leaps over the tower that holds it too long, and it spits Shamblers out of its belly.'],
  scarab:['Khepri, the Hollow Shell','An empty shell walking. Twice it burrows and bursts up far down the road, shaking the towers near it so they cannot shoot, and its brood crawls out behind it. Spells and hexes work best.'],
  giant:['Hrimgar, the Frozen Dead','He hurls ice at your strongest tower and freezes it solid for a moment. Towers near him reload slower in the cold. At half health he stamps, and every soldier near him falls.']};
for(const k in HORDE_DEAD){const d=HORDE_DEAD[k];ZENEMIES[k]=Object.assign({},ENEMIES[k],{name:d[0],trait:d[1]},d[2]||{})}
Object.assign(ZENEMIES.boss,{h:90*ES,r:24*ES,abil:'gorrath',marks:[.6,.25]});Object.assign(ZENEMIES.gorrath,{abil:'gorrath'});
Object.assign(DBEAT,{warg:'It leaps the first thing that tries to hold it, so put a cheap hold first and a real one behind. Fire keeps the rider down.',
  troll:'Keep something hitting it all the time, or it mends. A Corpse Kiln stops the stitches for good.',rune:'Arrows and skulls, not Bloodwell bolts. Kill it first and the wards go with it.',
  siege:'It outranges most towers. A Bone cart or a Gallows Roost far forward reaches it; so does the hero.',drake:'Only Gallows Roosts, Bloodwells, the hag and the Bone ballista touch it. Put out what it lights.',
  mole:'It can only be hit when it is up. Cracks and blasts catch it as it comes out.',tusk:'Do not hold him with your best Bonehold: the charge breaks it. Hold him late, near the end of the road, and burn him.',
  croak:'Keep your soldiers away from him, or he eats them. Let him pass a cheap tower and stop him at the next.',scarab:'Bloodwell bolts and the hag go through the shell. Keep towers back from where he will surface.',
  giant:'Spread your towers: the ice goes to the strongest one. Keep soldiers away when he is at half health.'});
const HORDE_BEAT={warg:'It leaps the first thing that tries to hold it, so put a cheap hold first, a Sellsword palisade or a soldier, and the real one behind it.',
  troll:'Keep something hitting it all the time, or it mends. Burning keeps it from mending; a Crusher or a Thunder Mortar stun buys time.',
  rune:'Arrows, kegs and cracks, not Moonwell bolts or hexes. Kill it first and the wards go with it.',
  siege:'It outranges most towers. A Rocket cart or a Longbow Roost far forward reaches it, and so does your hero.',
  drake:'Only Roosts, Moonwells, the witch and the Great ballista touch it. Put out the fires it lights: Repair, a Moonwell, or Hob.',
  mole:'It can only be hit when it is up. A crack or a blast catches it as it comes out.',
  tusk:'Do not hold him with your best Ironhold: the charge breaks the hold and hurts the tower. Keep your soldiers off the road ahead of him when the boar paws the ground.',
  croak:'Keep soldiers and your hero out of his reach or he eats them. Let him leap a cheap tower and stop him at the next one.',
  scarab:'Moonwell bolts and the witch go through the shell. Keep your towers back from the road ahead, where he will burst up.',
  giant:'Spread your strength: the ice goes to your strongest tower. Pull soldiers back when he reaches half health.',
  boss:'Keep towers a little back from the road where he walks: his hammer shakes everything near him. Save Starfall for his last stand.'};

/* ----- small helpers ----- */
const holdFree=e=>{if(e.tower){if(e.slot>=0&&e.tower.slots)e.tower.slots[e.slot]=null;e.tower=null;e.slot=-1}e.state='walk';e.ex=e.ey=0};
/* a boss's brood: n of a kind, out of the ground a little behind (dd<0) or ahead of it */
function brood(type,e,dd,n,col){for(let i=0;i<n;i++){const o=mkEnemy(type,e.path,clamp(e.d+dd+rand(-16,16),2,e.path.len-LEAK-30),rand(-13,13));place(o);G.enemies.push(o);
  for(let j=0;j<4;j++)part(o.x,o.y,rand(-50,50),rand(-90,-30),rand(.3,.6),rand(2.5,4.5),col||(G.dead?pick(['#3a2c2a','#6d6a74']):pick(['#6b5640','#8a7458'])),'chunk')}
  const sk=(G.dead?'z':'')+type;if(!G.demo&&!G.sandbox&&!G.seen[sk]){G.seen[sk]=1;foeNew(type)}if(!G.demo&&Save.data&&!Save.data.seen[sk]){Save.data.seen[sk]=1;Save.store()}}
const soldiers=()=>{const o=G.troops.filter(u=>!u.dead);for(const h of heroesLive())o.push(h);return o};
function knockDown(u,dmg,st){hurtTower(u,dmg);if(u.dead)return;u.stunT=Math.max(u.stunT||0,st);releaseFrom(u);for(let i=0;i<5;i++)part(u.x,u.y-20,rand(-40,40),rand(-70,-20),.35,3.5,'#ffe14d','star')}
const towersNear=(x,y,r)=>G.towers.filter(t=>!t.dead&&t.buildT>=1&&!t.def.temp&&!gateDown(t)&&d2(t.x,t.y,x,y)<r*r);
/* the giant's cold: towers near a living Hrimgar reload a quarter slower */
function chillAt(x,y){for(const e of G.enemies)if(!e.dead&&e.def.abil==='giant'&&d2(e.x,e.y,x,y)<140*140)return .2;return 0}

/* ----- how each one fights ----- */
const ABIL={
  /* Grutt: paw (.9 s), then charge 1.1 s at four times his pace. A hold breaks (the tower takes 120); soldiers in the way are knocked flat. At half health, the horn */
  tusk(e,dt){const D=e.def;e.cdA=(e.cdA==null?7:e.cdA)-dt;
    if(e.hornT>0){e.hornT-=dt;e.hornK=Math.sin(Math.min(1,1-e.hornT/1.5)*Math.PI);if(e.hornT<=.8&&!e.blown){e.blown=1;SFX.horn();G.shake=Math.max(G.shake,.3);text(G.dead?'The dead answer':'The woods answer',e.x,aimY(e)-50,'#ffb347',20);brood('gnaw',e,-80,6);brood('warg',e,-110,2)}if(e.hornT<=0)e.hornK=0;place(e);return true}
    if(!e.horned&&e.hp<e.maxHp*.5){e.horned=1;e.hornT=1.5;return true}
    if(e.windT>0){e.windT-=dt;e.windK=Math.min(1,(.9-e.windT)/.25);if(rand()<dt*24)part(e.x-e.face*20,e.y,-e.face*rand(20,60),rand(-40,-10),rand(.4,.7),rand(4,8),G.dead?'rgba(70,45,50,.5)':'rgba(170,150,120,.55)','smoke');
      if(e.windT<=0){e.windK=0;e.chargeT=1.1;e.hitU=new Set();SFX.thump();holdFree(e)}place(e);return true}
    if(e.chargeT>0){e.chargeT-=dt;e.chargeK=e.chargeT>.15?1:e.chargeT/.15;if(e.chargeT<=0)e.chargeK=0;const v=D.spd*4*G.mod.spd;e.d+=v*dt;e.walk+=v*dt*.2;
      if(rand()<dt*30)part(e.x-e.face*24,e.y,-e.face*rand(40,90),rand(-50,-10),rand(.3,.6),rand(5,9),G.dead?'rgba(70,45,50,.5)':'rgba(170,150,120,.55)','smoke');
      for(const u of soldiers()){if(e.hitU.has(u))continue;if(d2(u.x,u.y,e.x,e.y)<(D.r+18)*(D.r+18)){e.hitU.add(u);knockDown(u,60*(1+.05*WV()),1.5);SFX.clang()}}
      for(const t of G.towers){if(t.dead||e.hitU.has(t)||!t.plot)continue;for(const a of t.plot.anchors){if(a.path===e.path&&Math.abs(a.d-e.d)<16){e.hitU.add(t);hurtTower(t,90*(1+.05*WV()),null);t.shakeT=.4;G.shake=Math.max(G.shake,.35);SFX.boom();text('Barged',t.x,t.y-t.def.top[t.lvl-1]-16,'#ff9b8c',17);break}}}
      if(e.d>=e.path.len-LEAK){leak(e);return true}place(e);return true}
    if(e.cdA<=0){e.cdA=10;e.windT=.9;SFX.groan();return true}
    return false},
  /* Old Croak: the tongue (a soldier or the hero within 150, else a tower), a leap over the tower that has held him 3 s, Gnawlings spat out every 12 s */
  croak(e,dt){const D=e.def;e.cdT=(e.cdT==null?4:e.cdT)-dt;e.cdS=(e.cdS==null?8:e.cdS)-dt;
    if(e.hopT>0){e.hopT-=dt;e.hopK=1-e.hopT/.9;const v=125/.9;if(e.hopK>.15&&e.hopK<.85)e.d+=v*dt*1.43;if(e.hopT<=0){e.hopK=0;G.shake=Math.max(G.shake,.35);SFX.thump();fx({k:'ring',x:e.x,y:e.y+2,r0:12,r1:70,life:.4,col:G.dead?'200,80,70':'150,200,110',lw:5});for(const u of soldiers())if(d2(u.x,u.y,e.x,e.y)<70*70)knockDown(u,30,1)}
      if(e.d>=e.path.len-LEAK){leak(e);return true}place(e);return true}
    if(e.tongueT>0){e.tongueT-=dt;const u=1-e.tongueT/.9;e.tongueK=u<.2?u/.2:u<.75?1:(1-u)/.25;const T=e.tongueTg;
      if(u>=.4&&!e.licked){e.licked=1;if(T&&!T.dead){if(T.troop){hurtTower(T,9999,null,'gone');text('Swallowed',T.x,T.y-40,'#ff9b8c',18);SFX.squelch()}else if(T.hero){hurtTower(T,150*(1+.05*WV()));T.stunT=Math.max(T.stunT||0,1);releaseFrom(T);SFX.squelch()}else hurtTower(T,80*(1+.05*WV()))}}
      if(e.tongueT<=0){e.tongueK=0;e.tongueTg=null}place(e);return true}
    if(e.spitT>0){e.spitT-=dt;e.spitK=Math.sin(Math.min(1,1-e.spitT/.8)*Math.PI);if(e.spitT<=.35&&!e.spat){e.spat=1;SFX.splat();brood('gnaw',e,22,3,G.dead?'#5a0c10':'#4b6a2c')}if(e.spitT<=0)e.spitK=0;place(e);return true}
    if(e.state==='attack'){e.heldT=(e.heldT||0)+dt;if(e.heldT>3){e.heldT=0;holdFree(e);e.hopT=.9;text('Leap',e.x,aimY(e)-40,'#ffe08a',18);return true}}else e.heldT=0;
    if(e.cdT<=0){let tg=null,bd=150*150;for(const u of soldiers()){const d=d2(u.x,u.y,e.x,e.y);if(d<bd){bd=d;tg=u}}if(!tg)for(const t of towersNear(e.x,e.y,150)){const d=d2(t.x,t.y,e.x,e.y);if(d<bd){bd=d;tg=t}}
      if(tg){e.cdT=8;e.tongueT=.9;e.licked=0;e.tongueTg=tg;e.face=tg.x>=e.x?1:-1;SFX.whoosh?SFX.whoosh():SFX.arrow();return true}e.cdT=.4}
    if(e.cdS<=0){e.cdS=12;e.spitT=.8;e.spat=0;return true}
    return false},
  /* Khepri: at 75% and 40% it burrows: .6 s down, 2.6 s under the road moving on, .6 s up; coming up it dazes the towers within 110, brings 5 of its brood and mends 6% */
  scarab(e,dt){const D=e.def;e.sunK=Math.max(0,(e.sunK||0)-dt*.8);
    if(e.digT>0){e.digT-=dt;const u=3.8-e.digT;
      if(u<.6){e.dig=e.digK=u/.6;e.under=u>.45;if(rand()<dt*30)part(e.x+rand(-20,20),e.y,rand(-60,60),rand(-110,-40),rand(.4,.8),rand(2.5,4.5),G.dead?'#4a3a3a':'#e2c890','chunk')}
      else if(u<3.2){e.dig=e.digK=1;e.under=true;const v=62*G.mod.spd;e.d+=v*dt;if(rand()<dt*18)part(e.x+rand(-14,14),e.y,rand(-30,30),rand(-60,-20),rand(.3,.6),rand(2.5,4),G.dead?'#4a3a3a':'#e2c890','chunk');if(e.d>=e.path.len-LEAK){leak(e);return true}}
      else{e.under=false;e.dig=e.digK=Math.max(0,1-(u-3.2)/.6);if(!e.surfaced){e.surfaced=1;e.sunK=1;G.shake=Math.max(G.shake,.55);SFX.boom();SFX.crumble();fx({k:'ring',x:e.x,y:e.y+2,r0:16,r1:110,life:.5,col:G.dead?'255,90,70':'255,214,120',lw:6});fx({k:'smash',x:e.x,y:e.y+2,r:110,life:1.6,seed:rand(99),D:G.dead});
        for(const t of towersNear(e.x,e.y,110)){t.dazeT=Math.max(t.dazeT||0,2.2);t.shakeT=.5}for(let i=0;i<18;i++){const a=rand(TAU),s=rand(40,160);part(e.x,e.y-10,Math.cos(a)*s,Math.sin(a)*s*.6-60,rand(.4,.9),rand(3,6),G.dead?pick(['#4a3a3a','#6d6a74']):pick(['#e2c890','#c9a868','#8a7458']),'chunk')}
        brood('gnaw',e,-10,5,G.dead?'#4a3a3a':'#c9a868');e.hp=Math.min(e.maxHp,e.hp+e.maxHp*.06);text(G.dead?'It surfaces':'It bursts up',e.x,aimY(e)-50,'#ffd24d',20)}}
      if(e.digT<=0){e.dig=e.digK=0;e.under=false}place(e);return true}
    const th=[.75,.4][e.dug|0];if(th&&e.hp<e.maxHp*th){e.dug=(e.dug|0)+1;holdFree(e);e.digT=3.8;e.surfaced=0;e.sunK=1;SFX.thump();text(G.dead?'It burrows':'It burrows',e.x,aimY(e)-50,'#ffd24d',18);return true}
    return false},
  /* Hrimgar: every 9 s an ice boulder at the strongest tower within 280 (140, frozen 3 s); at half health one stamp knocks down every soldier within 120 */
  giant(e,dt){e.cdH=(e.cdH==null?5:e.cdH)-dt;
    if(e.stompT>0){e.stompT-=dt;e.stompK=Math.sin(Math.min(1,1-e.stompT/1.1)*Math.PI);if(e.stompT<=.45&&!e.stomped){e.stomped=1;G.shake=Math.max(G.shake,.7);SFX.boom();fx({k:'ring',x:e.x,y:e.y+2,r0:16,r1:120,life:.5,col:'200,235,255',lw:6});
        for(let i=0;i<16;i++){const a=rand(TAU),s=rand(40,140);part(e.x,e.y-6,Math.cos(a)*s,Math.sin(a)*s*.6-50,rand(.4,.8),rand(2.5,5),pick(['#dff6ff','#bfe6ff','#ffffff']),'chunk')}for(const u of soldiers())if(d2(u.x,u.y,e.x,e.y)<120*120)knockDown(u,40*(1+.05*WV()),2)}
      if(e.stompT<=0)e.stompK=0;place(e);return true}
    if(!e.stomping&&e.hp<e.maxHp*.5){e.stomping=1;e.stompT=1.1;return true}
    if(e.hurlT>0){e.hurlT-=dt;e.hurlK=1-e.hurlT/1.5;const t=e.hurlTg;if(t&&!t.dead)e.face=t.x>=e.x?1:-1;
      if(e.hurlK>=.7&&!e.hurled){e.hurled=1;if(t&&!t.dead){const s=ES*(e.def.sc||1),x0=e.x,y0=e.y-110*s,x1=t.x,y1=t.y-t.def.top[t.lvl-1]*.5;SFX.thump();
        G.projs.push({k:'ice',x0,y0,x1,y1,tw:t,dmg:110*(1+.05*WV()),t:0,dur:clamp(Math.hypot(x1-x0,y1-y0)/340,.45,.9),h:90,x:x0,y:y0,px:x0,py:y0,rot:0})}}
      if(e.hurlT<=0)e.hurlK=0;place(e);return true}
    if(e.cdH<=0){let best=null;for(const t of towersNear(e.x,e.y,280))if(!best||t.maxHp>best.maxHp)best=t;if(best){e.cdH=12;e.hurlT=1.5;e.hurled=0;e.hurlTg=best;return true}e.cdH=.5}
    return false},
  /* Gorrath (and the Hollow Warlord, and what wears him at the end): the hammer every 8 s when a tower is within 130 (90 to each), a roar at 60% that
     enrages everything within 220 for 8 s, and a last stand at 25% (faster, a third less damage). The dead king keeps his own call instead of the roar */
  gorrath(e,dt){const D=e.def;e.cdS=(e.cdS==null?4:e.cdS)-dt;
    if(e.yellT>0){e.yellT-=dt;e.roarK=Math.sin(Math.min(1,1-e.yellT/1.4)*Math.PI);if(e.yellT<=.75&&!e.yelled){e.yelled=1;SFX.horn();SFX.scream&&SFX.scream();G.shake=Math.max(G.shake,.5);fx({k:'ring',x:e.x,y:e.y+2,r0:20,r1:220,life:.7,col:'255,90,60',lw:6});
        let n=0;for(const o of G.enemies){if(o.dead||d2(o.x,o.y,e.x,e.y)>220*220)continue;o.rageT=8;n++}text(G.dead?'The dead rage':'Rage',e.x,aimY(e)-56,'#ff6a4a',24)}
      if(e.yellT<=0)e.roarK=0;place(e);return true}
    if(!D.king&&!e.rallied&&e.hp<e.maxHp*.6){e.rallied=1;e.yellT=1.4;return true}
    if(!D.king&&!e.last&&e.hp<e.maxHp*.25){e.last=1;e.rageK=1;G.shake=Math.max(G.shake,.4);SFX.thunder&&SFX.thunder();text('Last stand',e.x,aimY(e)-56,'#ff6a4a',24);fx({k:'flash',x:e.x,y:aimY(e),r:60,life:.25})}
    if(e.slamT>0){e.slamT-=dt;e.slamK=1-e.slamT/1.1;if(e.slamK>=.62&&!e.slammed){e.slammed=1;G.shake=Math.max(G.shake,.7);SFX.boom();const x=e.x+e.face*20,y=e.y+2;
        fx({k:'ring',x,y,r0:16,r1:130,life:.5,col:G.dead?'255,70,50':'255,150,60',lw:7});fx({k:'smash',x,y,r:130,life:2.2,seed:rand(99),D:G.dead});fx({k:'flash',x,y:y-10,r:40,life:.18});
        for(const t of towersNear(x,y,130)){hurtTower(t,90*(1+.05*WV()),null);t.shakeT=.4}for(const u of soldiers())if(d2(u.x,u.y,x,y)<90*90)knockDown(u,50,1);
        for(let i=0;i<22;i++){const a=rand(TAU),s=rand(50,170);part(x,y-6,Math.cos(a)*s,Math.sin(a)*s*.6-70,rand(.4,.9),rand(2.5,5),pick(['#ffb347','#ff7a2e','#3a3036','#ffe08a']),i%3?'dot':'chunk')}}
      if(e.slamT<=0)e.slamK=0;place(e);return true}
    if(e.cdS<=0){if(towersNear(e.x,e.y,130).length){e.cdS=8;e.slamT=1.1;e.slammed=0;return true}e.cdS=.5}
    return false},
  /* the Runeguard: every 7 s it raises its stone and wards everyone within 90 (a shield that takes the next 70 x the road's toughness, for 6 s) */
  rune(e,dt){const D=e.def;e.cdW=(e.cdW==null?rand(2,5):e.cdW)-dt;const WR=80;
    if(e.castT>0){e.castT-=dt;e.castK=Math.sin(Math.min(1,1-e.castT/.8)*Math.PI);if(e.castT<=.4&&!e.cast){e.cast=1;SFX.chime?SFX.chime(2):SFX.heal();fx({k:'ring',x:e.x,y:e.y+2,r0:10,r1:WR,life:.45,col:G.dead?'255,90,90':'120,200,255',lw:4});
        for(const o of G.enemies){if(o.dead||d2(o.x,o.y,e.x,e.y)>WR*WR)continue;o.shield=Math.max(o.shield||0,D.ward*G.L.hpMul);o.shieldT=6}}
      if(e.castT<=0)e.castK=0;place(e);return true}
    if(e.cdW<=0){e.cdW=8;e.castT=.8;e.cast=0;return true}
    return false},
  /* the Ash wyvern: every 6 s, fire on a tower within 110 below it (24, and it catches) */
  drake(e,dt){const D=e.def;e.cdB=(e.cdB==null?2:e.cdB)-dt;
    if(e.breathT>0){e.breathT-=dt;const u=1-e.breathT/.9;e.breathK=u<.25?u/.25:u<.7?1:(1-u)/.3;const t=e.breathTg;
      if(u>=.3&&!e.breathed){e.breathed=1;if(t&&!t.dead){hurtTower(t,D.dmg*(1+.05*WV()),null,'fire');igniteTower(t,1)}}if(e.breathT<=0){e.breathK=0;e.breathTg=null}return false}
    if(e.cdB<=0){let best=null,bd=D.breath*D.breath;for(const t of G.towers){if(t.dead||t.buildT<1||gateDown(t))continue;const d=d2(t.x,t.y,e.x,e.y);if(d<bd){bd=d;best=t}}if(best){e.cdB=D.rate;e.breathT=.9;e.breathed=0;e.breathTg=best;SFX.meteor?SFX.meteor():SFX.boom()}else e.cdB=.4}
    return false},
  /* the Burrower: every 9 s, .4 s down, 3 s under the road (1.6 times faster, untouchable, never held), .4 s up */
  mole(e,dt){e.cdB=(e.cdB==null?rand(3,6):e.cdB)-dt;
    if(e.digT>0){e.digT-=dt;const u=3.8-e.digT;e.dig=u<.4?u/.4:u<3.4?1:Math.max(0,(3.8-u)/.4);e.under=e.dig>.9;if(e.digT<=0){e.dig=0;e.under=false;for(let i=0;i<8;i++)part(e.x+rand(-10,10),e.y,rand(-50,50),rand(-100,-30),rand(.3,.6),rand(2.5,4.5),G.dead?'#3a2c2a':'#6b5640','chunk')}return false}
    if(e.cdB<=0&&e.state==='walk'){e.cdB=9;e.digT=3.8;for(let i=0;i<8;i++)part(e.x+rand(-10,10),e.y,rand(-50,50),rand(-100,-30),rand(.3,.6),rand(2.5,4.5),G.dead?'#3a2c2a':'#6b5640','chunk')}
    return false}
};
/* every enemy, every frame, before anything else it does: wards wear off, rage burns out, a troll mends when nothing has hurt it for two seconds */
function hordeTick(e,dt){const D=e.def;if(D.siege){e.throwK=e.throwT>0?1-e.throwT/1.1:0;e.loaded=e.throwT>0?!e.threw:e.cd<D.rate*.75}if(D.leap)e.leapK=e.leapT>0?1-e.leapT/.6:0;if(e.shieldT>0){e.shieldT-=dt;if(e.shieldT<=0)e.shield=0}if(e.rageT>0)e.rageT-=dt;if(e.leapT>0)e.leapT-=dt;
  if(D.regen){if(G.time-(e.hurtAt||-9)>2&&e.hp<e.maxHp&&!(e.burnT>0)){e.hp=Math.min(e.maxHp,e.hp+e.maxHp*D.regen*dt);e.regen=Math.min(1,(e.regen||0)+dt*3);if(rand()<dt*5)part(e.x+rand(-12,12),aimY(e)+rand(-14,10),0,-30,.7,4,G.dead?'#ff6a5a':'#8dff9f','plus')}else e.regen=Math.max(0,(e.regen||0)-dt*3)}}
/* how fast it walks now, beyond the road's own rules */
const hordePace=e=>(e.rageT>0?1.3:1)*(e.last?1.3:1)*(e.under?1.6:1)*(e.leapT>0?2.2:1);
/* the warg's leap: the first hold it meets, it clears */
function hordeLeap(e){if(!e.def.leap||e.leapt||(e.state!=='engage'&&e.state!=='attack'))return;e.leapt=true;holdFree(e);e.leapT=.6;text('Leap',e.x,aimY(e)-30,'#ffe08a',16);SFX.arrow()}

/* ----- the ice boulder, the dazed and frozen towers ----- */
function rockLand(p){const t=p.tw;SFX.boom();G.shake=Math.max(G.shake,.18);fx({k:'flash',x:p.x1,y:p.y1,r:22,life:.12});
  for(let i=0;i<10;i++){const a=rand(TAU),s=rand(30,120);part(p.x1,p.y1,Math.cos(a)*s,Math.sin(a)*s*.6-50,rand(.4,.8),rand(2.5,5),G.dead?pick(['#ffb347','#ff7a2e',BONE]):pick(['#9a97a3','#8a7458','#c9b48a']),'chunk')}
  if(t&&!t.dead)hurtTower(t,p.dmg,null,'rock')}
function iceLand(p){const t=p.tw;SFX.shatter();SFX.boom();G.shake=Math.max(G.shake,.3);fx({k:'flash',x:p.x1,y:p.y1,r:30,life:.14,cool:true});
  for(let i=0;i<14;i++){const a=rand(TAU),s=rand(40,140);part(p.x1,p.y1,Math.cos(a)*s,Math.sin(a)*s*.6-50,rand(.4,.8),rand(2.5,5),pick(['#dff6ff','#bfe6ff','#ffffff','#8fc6ef']),'chunk')}
  if(t&&!t.dead){hurtTower(t,p.dmg,null,'ice');if(!t.dead){t.frozT=2;text(G.dead?'Frozen':'Frozen',t.x,t.y-t.def.top[t.lvl-1]-16,'#bfefff',17)}}}
function drawIceRock(c,x,y,rot,D){c.save();c.translate(x,y);c.rotate(rot);glow(c,0,0,18,D?'150,200,255':'190,235,255',.5);poly(c,[-11,-3,-6,-10,4,-11,11,-4,10,6,2,11,-8,8]);fs(c,D?'#9ab3c8':'#cfeeff',OUT,1.6);
  poly(c,[-6,-10,4,-11,11,-4,2,-2]);c.fillStyle='rgba(255,255,255,.55)';c.fill();line(c,-4,2,4,6,'rgba(90,150,200,.7)',1.4);c.restore()}
/* over a tower that cannot shoot: a block of ice round it, or stars going round its top */
function drawTowerSpell(c,t){const top=t.def.top[t.lvl-1];if(t.frozT>0){const a=Math.min(1,t.frozT*2);c.save();c.globalAlpha=a*.55;rr(c,-30,-top-6,60,top+10,8);c.fillStyle='#bfe8ff';c.fill();c.globalAlpha=a;c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=2;c.stroke();
    c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=1.5;c.beginPath();c.moveTo(-22,-top*.2);c.lineTo(-10,-top*.6);c.moveTo(14,-top*.4);c.lineTo(22,-top*.8);c.stroke();c.restore()}
  if(t.dazeT>0){const g=G.time*7;for(let i=0;i<3;i++){const a=g+i*TAU/3,x=Math.cos(a)*16,y=-top-12+Math.sin(a)*4;c.fillStyle='#ffe14d';poly(c,[x,y-4,x+1.5,y-1.5,x+4,y,x+1.5,y+1.5,x,y+4,x-1.5,y+1.5,x-4,y,x-1.5,y-1.5]);fs(c,'#ffe14d',OUT,1)}}}

/* ----- drawn over the battle: wards, tongues, breath; under it: the giant's cold, the burrowers' mounds ----- */
function drawHordeGround(c,t){for(const e of G.enemies){if(e.dead)continue;const D=e.def;
    if(D.abil==='giant'){const a=.5+.2*Math.sin(t*2);c.save();c.globalCompositeOperation='lighter';c.fillStyle=`rgba(150,210,255,${.08*a})`;ell(c,e.x,e.y,140,140*.5);c.fill();c.restore();c.strokeStyle=`rgba(210,240,255,${.35*a})`;c.lineWidth=2;c.setLineDash([6,8]);c.lineDashOffset=-t*10;ell(c,e.x,e.y,140,140*.5);c.stroke();c.setLineDash([])}
    if(e.under){const w=D.r*1.4,bob=Math.sin(t*14+e.x)*1.5;c.fillStyle=G.dead?'#3a2c2a':'#7a5a3c';ell(c,e.x,e.y-2+bob*.3,w,w*.42);c.fill();c.strokeStyle=OUT;c.lineWidth=1.4;c.stroke();
      c.fillStyle=G.dead?'#57505c':'#9a7a54';for(let i=0;i<4;i++){ell(c,e.x+Math.cos(i*1.7+t*3)*w*.5,e.y-4+Math.sin(i*2.1)*2-Math.abs(bob),2.6,2);c.fill()}
      if(rand()<.2)part(e.x+rand(-w,w),e.y-2,rand(-20,20),rand(-40,-10),.4,2.5,G.dead?'#3a2c2a':'#6b5640','chunk')}}}
function drawHordeTop(c,t){for(const e of G.enemies){if(e.dead)continue;const D=e.def,s=ES*(D.sc||1)/ES;
    if(e.shield>0&&!e.under){const y=aimY(e),r=Math.max(D.r+6,D.h*.42),a=Math.min(1,e.shieldT||1);c.save();c.globalCompositeOperation='lighter';c.fillStyle=`rgba(${G.dead?'255,90,90':'120,200,255'},${.12*a})`;ell(c,e.x,y,r,r*1.1);c.fill();
      c.strokeStyle=`rgba(${G.dead?'255,140,140':'170,225,255'},${.55*a})`;c.lineWidth=1.6;ell(c,e.x,y,r,r*1.1);c.stroke();for(let i=0;i<3;i++){const g=t*2+i*TAU/3;c.fillStyle=`rgba(${G.dead?'255,170,170':'210,240,255'},${.8*a})`;ell(c,e.x+Math.cos(g)*r,y+Math.sin(g)*r*1.1,1.8,1.8);c.fill()}c.restore()}
    if(e.rageT>0||e.last){const y=aimY(e),a=e.last?1:Math.min(1,e.rageT);glow(c,e.x,y,D.r*2.2,'255,70,40',.25*a);if(Math.random()<.2*a)part(e.x+rand(-D.r,D.r),y+rand(-10,10),0,rand(-50,-20),.4,rand(2,3.5),'#ff6a4a','dot')}
    if(e.tongueK>0&&e.tongueTg&&!e.tongueTg.dead){const T=e.tongueTg,sc=ES*(D.sc||1),mx=e.x+e.face*(D.mouth?D.mouth[0]:30)*sc,my=e.y+(D.mouth?D.mouth[1]:-24)*sc,tx=T.x,ty=T.y-(T.def.top?T.def.top[T.lvl-1]*.4:20),k=e.tongueK,ex=lerp(mx,tx,k),ey=lerp(my,ty,k)-Math.sin(k*Math.PI)*16;
      c.save();c.lineCap='round';c.strokeStyle=OUT;c.lineWidth=8;c.beginPath();c.moveTo(mx,my);c.quadraticCurveTo((mx+ex)/2,(my+ey)/2-20*k,ex,ey);c.stroke();c.strokeStyle=G.dead?'#a04a5a':'#f277a0';c.lineWidth=5;c.stroke();ell(c,ex,ey,5,5);fs(c,G.dead?'#a04a5a':'#f277a0',OUT,1.3);c.restore()}
    if(e.breathK>0&&e.breathTg&&!e.breathTg.dead){const T=e.breathTg,sc=ES*(D.sc||1),mx=e.x+e.face*30*sc,my=e.y-46+5*sc,tx=T.x,ty=T.y-T.def.top[T.lvl-1]*.6,k=e.breathK,n=10;
      c.save();c.globalCompositeOperation='lighter';for(let i=0;i<n;i++){const u=((t*3+i/n)%1)*k,x=lerp(mx,tx,u)+Math.sin(t*20+i)*4*u,y=lerp(my,ty,u)+Math.cos(t*17+i)*3*u,r=4+u*14;
        const col=G.dead?`rgba(140,255,120,${.5*(1-u*.6)})`:`rgba(255,${150-u*70|0},40,${.55*(1-u*.6)})`;c.fillStyle=col;ell(c,x,y,r,r);c.fill()}c.restore();glow(c,tx,ty,30*k,G.dead?'140,255,120':'255,140,50',.5*k)}}}

/* ----- the boss's bar, across the top of the screen: its face, its name, its health, and marks where it will do something ----- */
let bossFace=null,bossFaceK='';
function drawBossBar(c){let b=null;for(const e of G.enemies)if(!e.dead&&e.def.boss&&!e.def.king){if(!b||e.hp/e.maxHp<b.hp/b.maxHp)b=e}if(!b||G.demo)return;
  const k=(DEAD?'d':'l')+b.type;if(bossFaceK!==k){bossFaceK=k;bossFace=enemyPortrait(b.type,44)}const D=b.def,f=clamp(b.hp/b.maxHp,0,1),w=420,x=VW/2-w/2+26,y=118,dz=G.dead;
  c.save();c.setTransform(World.k,0,0,World.k,0,0);rr(c,x-62,y-24,w+80,50,12);c.fillStyle=dz?'rgba(14,4,6,.88)':'rgba(16,14,30,.88)';c.fill();c.strokeStyle=dz?'#6e0a0e':'#8a6c3c';c.lineWidth=2.4;c.stroke();
  ell(c,x-34,y+1,23,23);c.fillStyle=dz?'#2a0a0e':'#2a2140';c.fill();c.strokeStyle=dz?'#9c0f14':'#c9a24a';c.lineWidth=2.2;c.stroke();c.save();ell(c,x-34,y+1,21,21);c.clip();c.drawImage(bossFace,x-56,y-22,44,44);c.restore();
  c.font='800 21px "Grenze Gotisch",Georgia,"Noto Serif SC","Songti SC","Microsoft YaHei",serif';c.textAlign='left';c.fillStyle=dz?BONE:'#ffe08a';c.fillText(D.name,x,y-4);
  const busy=b.chargeT>0||b.windT>0?'Charging':b.under?'Under the ground':b.hurlT>0?'Hurling ice':b.slamT>0?'Hammer':b.tongueT>0?'Tongue':b.hopT>0?'Leaping':b.yellT>0||b.hornT>0||b.stompT>0||b.spitT>0?'Calling':b.last?'Last stand':'';
  if(busy){c.font='700 13px "Alegreya Sans","PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif';c.textAlign='right';c.fillStyle='#ffb3a0';c.fillText(busy,x+w,y-5)}
  rr(c,x,y+3,w,12,5);c.fillStyle='#0c0710';c.fill();if(f>0){rr(c,x,y+3,Math.max(10,w*f),12,5);const g=c.createLinearGradient(x,0,x+w,0);g.addColorStop(0,dz?'#6e0a0e':'#7a1a10');g.addColorStop(1,dz?'#ff3b2f':'#ff7a3c');c.fillStyle=g;c.fill();c.fillStyle='rgba(255,255,255,.25)';rr(c,x+2,y+4,Math.max(6,w*f-4),3,1.5);c.fill()}
  for(const m of D.marks||[]){const mx=x+w*m;c.fillStyle=f>m?(dz?BONE:'#ffe08a'):'rgba(255,255,255,.25)';c.beginPath();c.moveTo(mx,y+2);c.lineTo(mx+4,y-3);c.lineTo(mx-4,y-3);c.closePath();c.fill();c.fillRect(mx-1,y+3,2,12)}
  c.restore()}

/* ----- the roads: the new kinds arrive on the later roads, and every road ends with its own boss (both worlds). Groups are [kind, count, gap, delay, road] ----- */
(()=>{const add=(id,night,wi,...gs)=>{const w=(night?LV(id).dwaves:LV(id).waves)[wi];if(w)for(const g of gs)w.push(g)};
  const swap=(id,night,wi,from,to,cnt,gap)=>{const w=(night?LV(id).dwaves:LV(id).waves)[wi];if(!w)return;const g=w.find(g=>g[0]===from);if(!g)return;if(cnt==null){g[0]=to;return}const take=Math.min(g[1],Math.round(g[1]*.5));g[1]-=take;w.push([to,cnt,gap||3,g[3]+1,g[4]])};
  const last=(id,night,key,second)=>{const ws=night?LV(id).dwaves:LV(id).waves,w=ws[ws.length-1];let n=0;for(const g of w)if(g[0]==='boss'){if(n===0)g[0]=key;else if(second)g.splice(0,3,...second);n++}};
  /* the vale: Grutt; warg riders at the end */
  last('vale',0,'tusk');add('vale',0,5,['warg',3,1.4,9,0]);add('vale',0,6,['warg',4,1.2,10,0]);
  last('vale',1,'tusk');add('vale',1,6,['warg',3,1.4,9,0]);
  /* the fen: Old Croak; burrowers in the mire, a Runeguard or two, wargs */
  last('fen',0,'croak');add('fen',0,3,['mole',3,2.2,5,0]);add('fen',0,5,['mole',4,2,6,1]);add('fen',0,6,['rune',2,4,8,1]);add('fen',0,7,['warg',5,1,8,0]);
  last('fen',1,'croak');add('fen',1,5,['mole',3,2.2,5,0]);add('fen',1,7,['rune',2,4,8,0]);
  /* the dunes: Khepri; burrowers, the first Rockslingers, Runeguards, wargs */
  last('dunes',0,'scarab');add('dunes',0,4,['mole',5,1.6,6,1]);add('dunes',0,5,['siege',1,0,10,1]);add('dunes',0,6,['rune',3,3,6,0]);add('dunes',0,7,['siege',2,6,12,0],['warg',6,1,10,1]);
  last('dunes',1,'scarab');add('dunes',1,4,['mole',4,1.8,6,0]);add('dunes',1,5,['siege',1,0,10,0]);add('dunes',1,7,['rune',2,4,6,0]);
  /* the pass: Hrimgar; trolls where the Brutes were, wyverns among the bats, Rockslingers, Runeguards */
  last('frost',0,'giant');swap('frost',0,4,'bat','drake',1,4);add('frost',0,4,['troll',1,0,10,0]);swap('frost',0,6,'brute','troll',1,6);add('frost',0,7,['drake',2,3,8,0],['rune',2,3,4,1]);swap('frost',0,8,'brute','troll',2,5);add('frost',0,8,['siege',1,0,8,0]);
  last('frost',1,'giant');add('frost',1,4,['troll',1,0,8,0]);add('frost',1,6,['drake',1,0,6,0]);add('frost',1,8,['troll',1,0,6,0]);
  /* the caldera: Gorrath, with three trolls on the other road; half way, a pair of trolls in place of a second Warlord; everything new, from the middle on */
  { const ws=LV('ash').waves;for(const g of ws[6])if(g[0]==='boss')g.splice(0,3,'troll',2,4)}
  last('ash',0,'boss',['troll',3,3]);add('ash',0,5,['siege',1,0,6,1]);swap('ash',0,5,'shield','rune',2,3);
  add('ash',0,7,['mole',4,1.4,5,0]);swap('ash',0,8,'bat','drake',3,2.5);swap('ash',0,9,'brute','troll',3,4);add('ash',0,9,['siege',2,5,8,0]);add('ash',0,10,['warg',8,.7,4,1]);
  add('ash',1,5,['troll',1,0,4,0]);add('ash',1,7,['drake',3,3,6,0]);add('ash',1,9,['siege',2,6,8,0]);add('ash',1,10,['warg',6,1,4,0])})();
/* the Almanac's big picture shows each one's moves in turn */
function hordePose(k,t){const q=t%6,bump=(a,b)=>q>a&&q<b?Math.sin((q-a)/(b-a)*Math.PI):0,ramp=(a,b)=>q>a&&q<b?(q-a)/(b-a):0;
  switch(k){case'tusk':return{windK:bump(.8,1.8),chargeK:q>1.8&&q<2.9?1:0,hornK:bump(4,5.4)};case'croak':return{tongueK:bump(.8,1.8),hopK:ramp(2.6,3.5),spitK:bump(4.2,5.2)};
    case'scarab':return{digK:bump(1,2.6),sunK:bump(3.4,4.8)};case'giant':return{hurlK:ramp(1,2.5),stompK:bump(3.8,4.9)};case'boss':case'gorrath':return{slamK:ramp(.8,1.9),roarK:bump(2.8,4.2),rageK:q>4.6?1:0};
    case'rune':return{castK:bump(2,3)};case'siege':return{throwK:ramp(2,3.1),loaded:q<2||q>4.6};case'drake':return{breathK:bump(2,3)};case'warg':return{leapK:ramp(3.2,3.8)};case'troll':return{regen:bump(3,5.2)};case'mole':return{dig:bump(3,4.5)}}return{}}
/* fallback: a kind with no art of its own (0482-hordeart.js) borrows an old one's */
for(const [k,f] of [['warg','gnaw'],['troll','brute'],['rune','shield'],['siege','brute'],['drake','bat'],['mole','gnaw'],['tusk','boss'],['croak','boss'],['scarab','boss'],['giant','boss']]){if(!ENEMY_ART[k])ENEMY_ART[k]=ENEMY_ART[f];if(!ZOMBIE_ART[k])ZOMBIE_ART[k]=ZOMBIE_ART[f]}
