/* ================= the side stories' enemies =================
   Nine new kinds, three to each story, fighting with abilities of their own (ABIL, as 0484-horde.js's), living world only:
     The Mountain Knocks  Pale crawler (fast swarms that climb out of the dark), Lamp-eater (drinks a lit lamp dark), the Knocker (boss: the iron ring)
     The Salt Road        Corsair (goblin raiders off the ships), Harpooner (the line jerks a tower's crew off their feet), the Sea Serpent (boss: only hit while it is up)
     The Last City        Battering ram (three times as hard on the city gate), Siege tower (drops its bridge, sends raiders over the wall), the Siege Lord (boss)
   Their pictures are in 0490g-sideart.js; a kind without one borrows another's. Pose fields the art reads: drinkK (Lamp-eater), knockK, callK (Knocker),
   riseK, biteK (Serpent), dropK (Siege tower), slamK, roarK (Siege Lord). */
Object.assign(ENEMIES,{
  pale:{name:'Pale crawler',trait:'An eyeless thing from behind the door. Fast and weak, never alone, and it climbs out of the dark where you least want it.',hp:64,spd:60,dmg:8,rate:.8,gold:5,armor:0,lives:1,h:26*ES,r:11*ES,toll:1},
  snuffer:{name:'Lamp-eater',trait:'It drinks light. At a lit lamp it stops and drinks until the lamp goes out; in the dark your towers cannot see it.',hp:300,spd:28,dmg:14,rate:1.4,gold:22,armor:.15,mres:.3,lives:1,h:46*ES,r:13*ES,toll:2,abil:'snuffer'},
  knocker:{name:'The Knocker',trait:"What was knocking on Gorrath's door. Every few seconds it brings its iron ring down and every tower near it is shaken and hurt. Hurt it badly and it calls the pale ones out of the dark.",
    cry:'The door gives way',hp:3300,spd:14,dmg:85,rate:1.9,gold:300,armor:.3,mres:.25,lives:20,h:118*ES,r:30*ES,boss:true,toll:30,abil:'knocker',marks:[.5]},
  corsair:{name:'Corsair',trait:'A goblin raider off the black ships: quick, light, and many.',hp:86,spd:50,dmg:9,rate:.9,gold:6,armor:0,lives:1,h:36*ES,r:12*ES,toll:1},
  harpoon:{name:'Harpooner',trait:'Stops to throw a barbed harpoon at a tower from far off, and the line jerks its crew off their feet: the tower cannot shoot for a moment.',hp:330,spd:25,dmg:30,rate:3.4,range:220,ranged:true,gold:26,armor:.2,lives:2,h:46*ES,r:13*ES,toll:3,harpoon:true},
  serpent:{name:'The Sea Serpent',trait:'It follows the black ships along the shore. Under the water nothing can touch it; when it rises it bites the towers nearest the sea. Hit it while it is up.',
    cry:'Something huge is following the boats',hp:3400,spd:16,dmg:110,rate:2,gold:320,armor:.2,mres:.1,lives:20,h:120*ES,r:34*ES,boss:true,toll:0,abil:'serpent',swim:true},
  ram:{name:'Battering ram',trait:'A log with an iron head under a roof of wet hides: very tough, very slow, and it hits the city gate three times as hard as anything else.',hp:950,spd:17,dmg:60,rate:2.4,gold:45,armor:.45,mres:.2,lives:3,h:50*ES,r:28*ES,toll:5,ram:true},
  siegetower:{name:'Siege tower',trait:'A tower on wheels full of raiders. Every few seconds it drops its bridge and three jump out ahead of it; at a wall it stops and sends them over. Kill it far from your towers.',hp:1500,spd:12,dmg:30,rate:2,gold:70,armor:.35,mres:.2,lives:4,h:115*ES,r:30*ES,toll:6,abil:'siegetower'},
  siegelord:{name:'The Siege Lord',trait:'The ogre who wants the crown. His hammer breaks the ground and shakes every tower near it; at half health he roars, and every engine and raider near him goes at it harder and faster.',
    cry:'The Siege Lord takes the field',hp:3700,spd:16,dmg:95,rate:1.8,gold:350,armor:.35,mres:.2,lives:20,h:105*ES,r:30*ES,boss:true,toll:30,abil:'siegelord',marks:[.5]}});
const SIDE_FOES=['pale','snuffer','knocker','corsair','harpoon','serpent','ram','siegetower','siegelord'];
for(const k of SIDE_FOES)ZENEMIES[k]=Object.assign({},ENEMIES[k]);
BIG.add('ram');BIG.add('siegetower');
/* how to beat each one, and the Magma spawn (05-ui.js folds HORDE_BEAT into the Almanac's BEAT) */
Object.assign(HORDE_BEAT,{magma:'Kill it before it reaches a tower, and keep a Moonwell or Hob near the crater to put out what it lights.',
  pale:'A Powder Kiln or a Thunder Mortar where the road leaves the dark. They are weak, but there are always more.',snuffer:'Kill it on its way to the lamp; while it drinks it stands still, so drop a blast on it.',
  knocker:'Keep your towers a step back from the road where it walks: its ring shakes everything near it. Save your spells for when it calls the pale ones.',
  corsair:'Kegs and Kilns where the boats land: they come ashore in crowds.',harpoon:'Hold it at an Ironhold before it has a tower in reach, or out-range it with a Longbow Roost.',
  serpent:'Put strong towers that reach far near the shore, and fire everything while it is up. Under the water nothing touches it.',
  ram:'Moonwell bolts and the witch go through the hides. Kill it before it reaches the gate.',siegetower:'Kill it far out, before it reaches your towers or the wall: every bridge it drops brings three more.',
  siegelord:'Spread your towers along the road: the hammer shakes whatever is near him. Kill the engines first, or his roar sends them in faster.'});
for(const k of SIDE_FOES)DBEAT[k]=HORDE_BEAT[k];DBEAT.magma=DBEAT.magma||HORDE_BEAT.magma;

/* put an enemy on a road partway along (out of the dark, out of a door, off a siege bridge), with the first-time card */
function sideSpawnAt(type,pi,d,col){const L=G.L,p=L.P[pi];if(!p)return null;const D=EDEF(type),e=mkEnemy(type,p,clamp(d,2,p.len-LEAK-30),D.fly?rand(-18,18):rand(-13,13));lateStamp(e);place(e);G.enemies.push(e);
  const sk=(G.dead?'z':'')+type;if(!G.demo&&!G.sandbox&&!G.seen[sk]){G.seen[sk]=1;foeNew(type)}if(!G.demo&&Save.data&&!Save.data.seen[sk]){Save.data.seen[sk]=1;Save.store()}
  if(col)for(let j=0;j<5;j++)part(e.x+rand(-8,8),e.y,rand(-50,50),rand(-90,-30),rand(.3,.6),rand(2.5,4.5),col,'chunk');return e}

/* ----- how each one fights ----- */
Object.assign(ABIL,{
  /* the Lamp-eater: a lit lamp within 90 and nothing holding it: it stops and drinks (4.5 s for a full lamp) until the lamp goes out */
  snuffer(e,dt){const K=KIT.lamps;if(!K||!K.length)return false;
    if(e.drinkL){const l=e.drinkL;if(!l.lit||e.stunT>0){if(l.eater===e)l.eater=null;e.drinkL=null;return false}
      e.drinkK=Math.min(1,(e.drinkK||0)+dt*3);l.fuel-=dt/4.5;l.eater=e;
      if(rand()<dt*18){const u=rand();part(lerp(l.x,e.x,u),lerp(l.y-58,aimY(e),u),rand(-8,8),rand(-8,8),rand(.3,.5),rand(2.5,4),'#ffd27a','dot')}
      if(l.fuel<=0){l.lit=false;l.fuel=0;l.eater=null;e.drinkL=null;SFX.hum();text('The lamp goes out',l.x,l.y-84,'#ffcf8a',16);for(let i=0;i<10;i++)part(l.x+rand(-8,8),l.y-60,rand(-20,20),rand(-50,-20),rand(.6,1.1),rand(6,10),'rgba(60,50,70,.6)','smoke')}
      place(e);return true}
    if(e.drinkK>0)e.drinkK=Math.max(0,e.drinkK-dt*3);
    if(e.state!=='walk'||e.stunT>0)return false;
    for(const l of K){if(!l.lit||l.eater)continue;if(d2(l.x,l.y,e.x,e.y)<90*90){e.drinkL=l;l.eater=e;
      kitTell('snuff',enemyPortrait('snuffer',56),'The Lamp-eater drinks','It stops at a lit lamp and drinks it dark. While it drinks it does not move: drop a blast on it, and light the lamp again after.');return true}}
    return false},
  /* the Knocker: every 9 s with a tower within 170, the ring comes down (95 to every tower within 160, shaken 2 s; soldiers within 110 knocked flat); at half
     health it calls: six pale ones out of the ground behind it and six more out of the door */
  knocker(e,dt){e.cdK=(e.cdK==null?5:e.cdK)-dt;
    if(e.callT>0){e.callT-=dt;e.callK=Math.sin(Math.min(1,1-e.callT/1.8)*Math.PI);
      if(e.callT<=.9&&!e.called){e.called=1;SFX.horn();G.shake=Math.max(G.shake,.4);fx({k:'ring',x:e.x,y:e.y,r0:20,r1:260,life:.7,col:'170,120,255',lw:6});text('It calls the pale ones',e.x,aimY(e)-64,'#c9a8ff',22);
        brood('pale',e,-50,6,'#3a3048');for(let i=0;i<6;i++)G.spawns.push({t:G.waveT+i*.35,type:'pale',p:0,ld:0,sh:0});G.spawns.sort((a,b)=>a.t-b.t)}
      if(e.callT<=0)e.callK=0;place(e);return true}
    if(!e.calling&&e.hp<e.maxHp*.5){e.calling=1;e.callT=1.8;e.called=0;return true}
    if(e.knockT>0){e.knockT-=dt;const u=1-e.knockT/1.3;e.knockK=u<.6?u/.6*.5:u<.72?.5+(u-.6)/.12*.5:u<.9?1:Math.max(0,(1-u)/.1);
      if(u>=.72&&!e.knocked){e.knocked=1;const x=e.x+e.face*30,y=e.y+2;G.shake=Math.max(G.shake,.7);SFX.boom();SFX.crumble();
        fx({k:'ring',x,y,r0:16,r1:160,life:.55,col:'170,120,255',lw:7});fx({k:'smash',x,y,r:140,life:2,seed:rand(99),D:false});fx({k:'flash',x,y:y-10,r:40,life:.18});
        for(const t of towersNear(x,y,160)){hurtTower(t,95*(1+.05*WV()),null);t.shakeT=.4;t.dazeT=Math.max(t.dazeT||0,2)}for(const u2 of soldiers())if(d2(u2.x,u2.y,x,y)<110*110)knockDown(u2,45,1.2);
        for(let i=0;i<20;i++){const a=rand(TAU),s=rand(50,170);part(x,y-6,Math.cos(a)*s,Math.sin(a)*s*.6-70,rand(.4,.9),rand(2.5,5),pick(['#8a7f96','#5b5266','#c9a8ff']),i%3?'dot':'chunk')}}
      if(e.knockT<=0)e.knockK=0;place(e);return true}
    if(e.cdK<=0){if(towersNear(e.x,e.y,170).length){e.cdK=9;e.knockT=1.3;e.knocked=0;SFX.groan();return true}e.cdK=.5}
    return false},
  /* the Sea Serpent: under the water (nothing can touch it, it swims 60% faster) for 5-7 s, then it rises (1.1 s), stays up 6 s biting the nearest tower
     within 320 every 1.8 s (its full damage, shaken 1.5 s), and sinks again */
  serpent(e,dt){if(e.ph==null){e.ph='under';e.phT=4;e.under=true;e.riseK=0}e.phT-=dt;
    if(e.ph==='under'){e.under=true;e.riseK=Math.max(0,(e.riseK||0)-dt*2);if(rand()<dt*12)part(e.x+rand(-30,30),e.y+rand(-4,4),rand(-20,20),rand(-30,-8),rand(.4,.8),rand(3,6),'rgba(230,248,255,.8)','smoke');
      if(e.phT<=0&&e.d>160&&e.d<e.path.len-LEAK-120){e.ph='rise';e.phT=1.1;SFX.squelch();G.shake=Math.max(G.shake,.25);for(let i=0;i<16;i++)part(e.x+rand(-30,30),e.y,rand(-60,60),rand(-160,-60),rand(.5,.9),rand(3,6),pick(['#e6f6ff','#9fd8ee','#ffffff']),'dot')}
      return false}
    if(e.ph==='rise'){e.under=false;e.riseK=Math.min(1,1-e.phT/1.1);if(e.phT<=0){e.ph='up';e.phT=6;e.biteCd=.5;text('The serpent rises',e.x,e.y-150,'#bff0ff',20);
        kitTell('serpent',enemyPortrait('serpent',56),'The Sea Serpent','Under the water nothing can touch it. When it rises it bites the towers nearest the sea: fire everything at it then.')}place(e);return true}
    if(e.ph==='up'){e.riseK=1;e.biteCd-=dt;
      if(e.biteT>0){e.biteT-=dt;const u=1-e.biteT/.8;e.biteK=u<.5?u/.5:Math.max(0,1-(u-.5)/.5);
        if(u>=.5&&!e.bit){e.bit=1;const t=e.biteTg;if(t&&!t.dead){hurtTower(t,e.def.dmg*(1+.05*WV())*foeHit(e),e);t.shakeT=.4;t.dazeT=Math.max(t.dazeT||0,1.5);SFX.boom();G.shake=Math.max(G.shake,.3);
          for(let i=0;i<12;i++)part(t.x+rand(-20,20),t.y-rand(0,40),rand(-60,60),rand(-120,-40),rand(.4,.8),rand(3,5),pick(['#e6f6ff','#9fd8ee']),'dot')}}
        if(e.biteT<=0){e.biteK=0;e.biteTg=null}}
      else if(e.biteCd<=0){let best=null,bd=320*320;for(const t of towersNear(e.x,e.y,320)){const d=d2(t.x,t.y,e.x,e.y);if(d<bd){bd=d;best=t}}if(best){e.biteTg=best;e.biteT=.8;e.bit=0;e.biteCd=1.8}else e.biteCd=.4}
      if(e.phT<=0&&!(e.biteT>0)){e.ph='sink';e.phT=.9}place(e);return true}
    if(e.ph==='sink'){e.riseK=Math.max(0,e.phT/.9);if(e.phT<=0){e.ph='under';e.phT=rand(5,7);e.under=true;SFX.squelch()}place(e);return true}
    return false},
  /* the Siege tower: every 10 s it stops, drops its bridge and three corsairs jump out ahead; at the city wall (the gate still standing) it stays, bridge
     down, and two go over the wall every 6 s until it is burned */
  siegetower(e,dt){const L=G.L,cg=KIT.cgate,pi=L.P.indexOf(e.path);
    if(cg&&!cg.dead&&e.path.gateD!=null&&e.d>=e.path.gateD-110&&e.d<e.path.gateD){e.dropK=Math.min(1,(e.dropK||0)+dt*1.2);e.cdB=(e.cdB==null?1.5:e.cdB)-dt;
      if(e.cdB<=0&&e.dropK>=1){e.cdB=6;for(let i=0;i<2;i++)sideSpawnAt('corsair',pi,e.path.gateD+70+i*22,'#6b5640');SFX.thump();text('Over the wall',e.x,e.y-150,'#ffcf8a',18);
        kitTell('wall',enemyPortrait('siegetower',56),'Over the wall','A siege tower that reaches the wall stays there and sends raiders over it until it burns. Kill it before it gets there.')}
      place(e);return true}
    e.cdB=(e.cdB==null?7:e.cdB)-dt;
    if(e.dropT>0){e.dropT-=dt;const u=1-e.dropT/2;e.dropK=u<.3?u/.3:u<.75?1:Math.max(0,(1-u)/.25);
      if(u>=.4&&!e.dropped){e.dropped=1;for(let i=0;i<3;i++)sideSpawnAt('corsair',pi,e.d+44+i*16,'#6b5640');SFX.thump()}if(e.dropT<=0)e.dropK=0;place(e);return true}
    if(e.dropK>0)e.dropK=Math.max(0,e.dropK-dt);
    if(e.cdB<=0&&e.state==='walk'&&e.d>150&&e.d<e.path.len-LEAK-200){e.cdB=10;e.dropT=2;e.dropped=0;return true}
    return false},
  /* the Siege Lord: the hammer every 8 s with a tower within 140 (100 to each, shaken; soldiers within 90 knocked flat); at half health the roar: everything
     within 300 rages for 8 s (faster, harder), engines too */
  siegelord(e,dt){e.cdS=(e.cdS==null?4:e.cdS)-dt;
    if(e.yellT>0){e.yellT-=dt;e.roarK=Math.sin(Math.min(1,1-e.yellT/1.4)*Math.PI);
      if(e.yellT<=.75&&!e.yelled){e.yelled=1;SFX.horn();G.shake=Math.max(G.shake,.5);fx({k:'ring',x:e.x,y:e.y+2,r0:20,r1:300,life:.7,col:'255,90,60',lw:6});
        for(const o of G.enemies){if(o.dead||d2(o.x,o.y,e.x,e.y)>300*300)continue;o.rageT=8}text('For the crown',e.x,aimY(e)-60,'#ff6a4a',24)}
      if(e.yellT<=0)e.roarK=0;place(e);return true}
    if(!e.rallied&&e.hp<e.maxHp*.5){e.rallied=1;e.yellT=1.4;return true}
    if(e.slamT>0){e.slamT-=dt;e.slamK=Math.min(1,1-e.slamT/1.1);if(e.slamK>=.62&&!e.slammed){e.slammed=1;G.shake=Math.max(G.shake,.7);SFX.boom();const x=e.x+e.face*24,y=e.y+2;
        fx({k:'ring',x,y,r0:16,r1:140,life:.5,col:'255,150,60',lw:7});fx({k:'smash',x,y,r:140,life:2.2,seed:rand(99),D:false});fx({k:'flash',x,y:y-10,r:40,life:.18});
        for(const t of towersNear(x,y,140)){hurtTower(t,100*(1+.05*WV()),null);t.shakeT=.4}for(const u of soldiers())if(d2(u.x,u.y,x,y)<90*90)knockDown(u,55,1);
        for(let i=0;i<22;i++){const a=rand(TAU),s=rand(50,170);part(x,y-6,Math.cos(a)*s,Math.sin(a)*s*.6-70,rand(.4,.9),rand(2.5,5),pick(['#ffb347','#8a7458','#3a3036','#c9a868']),i%3?'dot':'chunk')}}
      if(e.slamT<=0)e.slamK=0;place(e);return true}
    if(e.cdS<=0){if(towersNear(e.x,e.y,140).length){e.cdS=8;e.slamT=1.1;e.slammed=0;return true}e.cdS=.5}
    return false}});
/* the harpoon's line: the tower it strikes cannot shoot for 1.2 seconds (04-game.js marks the shot) */
{const j0=javelin;javelin=function(e,t){j0(e,t);if(e.def.harpoon){const p=G.projs[G.projs.length-1];if(p&&p.k==='jav'&&p.tw===t)p.harp=true}}}
/* the ram hits the city gate three times as hard (the gate's own code, 0490e-sidekit.js, reads def.ram) */

/* the Almanac's moving picture of each one shows its ability (the pose for a moment q of its loop) */
{const p0=hordePose;hordePose=function(k,t){const q=t%6,bump=(a,b)=>q>a&&q<b?Math.sin((q-a)/(b-a)*Math.PI):0,ramp=(a,b)=>q>a&&q<b?(q-a)/(b-a):0;
  switch(k){case'snuffer':return{drinkK:bump(1.5,4)};case'knocker':return{knockK:ramp(.8,2.2),callK:bump(3.2,4.8)};case'serpent':return{riseK:q<1?0:q<2?q-1:q<4.5?1:Math.max(0,5.4-q),biteK:bump(2.6,3.4)};
    case'siegetower':return{dropK:bump(1.5,4.2)};case'siegelord':return{slamK:ramp(.8,1.9),roarK:bump(2.8,4.2)}}return p0(k,t)}}

/* ----- fallback pictures borrowed from other kinds (0490g-sideart.js replaces these) ----- */
for(const [k,f] of [['pale','gnaw'],['snuffer','shaman'],['knocker','troll'],['corsair','skirm'],['harpoon','brute'],['serpent','croak'],['ram','siege'],['siegetower','siege'],['siegelord','boss']]){
  if(!ENEMY_ART[k])ENEMY_ART[k]=ENEMY_ART[f];if(!ZOMBIE_ART[k])ZOMBIE_ART[k]=ZOMBIE_ART[f]}
/* a pose only an ability gives is drawn live, not from the picture cache */
{const s0=sprLive;sprLive=function(e){return s0(e)||e.drinkK>0||e.dropK>0}}
