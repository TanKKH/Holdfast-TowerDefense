/* ================= the battlefield kit: how each road's own idea works =================
   Data in 0489-maps.js; pictures in 0489c-kitart.js; the edge alarms and the small map in 0489d-kitui.js.
   KIT holds the battle's own state (reset by setupLevel). Everything here hooks the core parts by wrapping a global function or through a named hook they
   call (groundUnder, groundOver, decorBlock in 03-world.js; kitPrep, kitTick, kitItems in 04-game.js). */
const KIT={closed:{},gatesOn:false,eclipseT:0,threat:null,threatT:0,ev:[],sand:null,lavaWarn:null,flare:null,choiceFx:[]};

/* ---------- a tougher horde and a fuller purse ----------
   Tower numbers stay; enemies are tougher (hpK per road) so the whole road does work, not just the first towers. Kills pay more (goldK). */
/* per-road health, tuned with a kill-zone bot: the waystone and the gates already spread the fight, so the Blackmire and the Dunes need little more;
   the Caldera's ring is long and needs more */
const HP_K={vale:1.55,fen:1.1,dunes:1.05,frost:1.35,ash:1.45},GOLD_KILL=1.3;
for(const k in HP_K){const L=LV(k);L.hpMul0=L.hpMul;L.hpMul=+(L.hpMul0*HP_K[k]).toFixed(3);L.goldK=GOLD_KILL}

/* easter eggs grow with the horde: they hurt an enemy of any wave as much (in its own health) as one of the first
   (eggK replaces the road's hpMul in their numbers, 045-extra.js) */
const eggK=()=>{const L=G.L;if(!L)return 1;return L.hpMul*(G.diff?G.diff.hp:1)*(G.mod?G.mod.hp:1)*(typeof WV==='function'&&typeof LATE!=='undefined'?1+(.07+(LATE.hp-.07)*lateRoad())*WV():1)};

/* ---------- the big ones barge through ----------
   A tower that holds one enemy (a Roost, a Kiln, a Rocket cart, a witch's hut...) does not stop a Brute, Cave troll, Runeguard, Rockslinger or boss:
   it shoulders past, the tower takes one blow and its crew is shaken for a second. Ironholds, the yard's men, a palisade and the hero still hold them */
const BIG=new Set(['brute','troll','rune','siege']);
const bigOne=e=>!!e.def.boss||BIG.has(e.type);
function barge(e,t){if(!e.barged)e.barged=new Set();if(e.barged.has(t))return;e.barged.add(t);
  hurtTower(t,e.def.dmg*.6*(1+.05*WV())*foeHit(e),e);if(t.dead)return;t.dazeT=Math.max(t.dazeT||0,1);SFX.thump();
  for(let i=0;i<9;i++)part(e.x+rand(-14,14),e.y-rand(0,8),rand(-60,60),rand(-50,-10),rand(.4,.8),rand(6,11),G.dead?'rgba(90,40,40,.6)':'rgba(214,190,150,.7)','smoke');
  text(G.dead?'Shoved aside':'Barged past',t.x,t.y-t.def.top[t.lvl-1]-8,'#ffcf8a',14)}

/* ---------- the road's own parts, prepared once with the road (kitPrep, from prepLevel) ---------- */
function kitPrep(L){const o={};
  for(const c of L.cover||[]){const p=L.P[c.path];c.d0=p.len*c.f0;c.d1=p.len*c.f1}
  /* the Old Wood's own trees stand on the road and round it; they are scenery like any other (they sway, and the dead world has its own) */
  for(const c of L.cover||[]){const p=L.P[c.path],R=rng(L.seed+991),set=DECOR_SETS[L.theme];
    for(let d=c.d0-30;d<=c.d1+20;d+=17){pathAt(p,d,o);for(let k=0;k<3;k++){const off=(R()-.5)*200,x=o.x-o.ty*off+(R()-.5)*16,y=o.y+o.tx*off+(R()-.5)*16;
        if(L.plots.some(q=>d2(q[0],q[1],x,y)<58*58)||(L.spots||[]).some(q=>d2(q.bx,q.by,x,y)<46*46)||decorBlock(L,x,y+20,24))continue;const r=R(),k2=r<.62?set[0]:set[1];
        L.decor.push({x,y:y+20,fn:k2[0],sway:k2[3],sep:30,s:1.05+R()*.35,flip:R()<.5,ph:R()*TAU,wood:true})}}}
  /* Beacon hill's terraces: their sites see farther */
  for(const h of L.hills||[])for(const s of h.sites){const q=L.plots.find(q=>d2(q[0],q[1],s[0],s[1])<30*30);if(q)q.hi=true}
  /* Frostfang's ridges of crags between the passes (kept clear of the set pieces) */
  for(const r of L.ridges||[]){const R=rng(L.seed+r[2]);for(let x=r[0];x<r[1];x+=92+R()*24){const y=r[2]+R()*40,s=.85+R()*.4;if(L.plots.some(q=>d2(q[0],q[1],x,y)<70*70)||roadNear(L,x,y).d<70||decorBlock(L,x,y,50*s))continue;L.decor.push({x,y,fn:DEC.crag,sway:0,sep:80,s,flip:R()<.5,ph:0})}}
  /* the sun gates: where they stand on their roads */
  for(const g of L.gates||[]){const pa=L.P[g.a[0]],pb=L.P[g.b[0]];g.da=pa.len*g.a[1];g.db=pb.len*g.b[1];pathAt(pa,g.da,o);g.ax=o.x;g.ay=o.y;pathAt(pb,g.db,o);g.bx=o.x;g.by=o.y}
  /* the Blackmire's waystone, at the fork */
  if(L.choose&&L.forkD){pathAt(L.P[0],L.forkD,o);L.fork={x:o.x,y:o.y,d:L.forkD};const a=L.P[0].pts,b=L.P[1].pts;let j=0;while(j<30&&d2(a[a.length-1-j][0],a[a.length-1-j][1],b[b.length-1-j][0],b[b.length-1-j][1])<36)j++;L.joinBack=j*STEP}
  /* the lava's mouth by the pocket: where path 1 starts */
  if(L.lava){const p=L.P[L.lava.path];L.lava.x=p.pts[0][0];L.lava.y=p.pts[0][1];p.lava=true}}

/* ---------- what keeps a thing from being seen or shot ----------
   e.hid: under the Old Wood's roof. No tower can pick it and no bolt can leap to it; only the Hunter's hide (the Vale's Nightfall trial) sees under the
   trees. A blast or a spell dropped blind on it still hurts it.
   e.fog: inside a bank of Mirefog; only a shooter within 80 can pick it. The Mire lantern's light clears the fog round it */
function hidAt(e){const L=G.L;if(!L.cover||e.def.fly)return false;for(const c of L.cover)if(e.path===L.P[c.path]&&e.d>c.d0+14&&e.d<c.d1-10)return true;return false}
function fogs(){const L=G.L,t=G.time;return(L.fogs||[]).map(f=>({x:f[0]+Math.sin(t*f[4]/140+f[0])*130,y:f[1]+Math.sin(t*.07+f[1])*14,rx:f[2],ry:f[3]}))}
const lanternClear=()=>G.towers.filter(t=>t.type==='lantern'&&!t.dead&&t.buildT>=1).map(t=>({x:t.x,y:t.y,r:reach(t)*1.15}));
function fogAt(x,y,F,Lc){for(const c of Lc)if(d2(c.x,c.y,x,y)<c.r*c.r)return false;for(const f of F){const dx=(x-f.x)/f.rx,dy=(y-f.y)/f.ry;if(dx*dx+dy*dy<1)return true}return false}

/* ---------- the Blackmire's choice ----------
   Three seconds before the waystone each walker takes the way with less of your fire on it (KIT.threat, redone every second: each tower's gold times the
   share of that way in its reach): a Skirmisher always, the rest four times in five. Brutes and the like take the short way; a boss the way with fewer
   Ironholds. KIT.choiceFx lights the chosen way a moment before so the player can answer */
function threatNow(){const L=G.L;if(KIT.threat&&G.time-KIT.threatT<1)return KIT.threat;const out=[0,0],iron=[0,0];
  for(let pi=0;pi<2;pi++){const p=L.P[pi],a=p.pts,i0=Math.ceil(L.forkD/STEP),i1=a.length-Math.ceil((L.joinBack||0)/STEP);let n=0;const cov=new Map();
    for(let i=i0;i<i1;i+=6){n++;for(const t of G.towers){if(t.dead||t.buildT<1||t.type==='gate'||t.type==='farm')continue;const r=reach(t)||80;if(d2(t.x,t.y,a[i][0],a[i][1])<r*r)cov.set(t,(cov.get(t)||0)+1)}}
    for(const [t,c] of cov){out[pi]+=t.spent*c/Math.max(1,n);if(t.type==='bastion')iron[pi]++}}
  KIT.threatT=G.time;return KIT.threat={w:out,iron}}
function chooseWay(e){const L=G.L,T=threatNow(),w=T.w;let p;
  if(e.def.boss)p=T.iron[0]<=T.iron[1]?0:1;else if(bigOne(e))p=L.P[1].len<=L.P[0].len?1:0;
  else{const safe=w[0]<=w[1]?0:1;p=e.type==='skirm'||rand()<.7?safe:1-safe}
  kitTell('choose',enemyPortrait(e.type,56),'The horde chooses','At the waystone every enemy takes the way you left weaker. Watch which way lights up, and do not leave either one bare.');
  e.path=L.P[p];e.chose=true;const f=KIT.choiceFx.find(q=>q.p===p);if(f)f.life=1.4;else KIT.choiceFx.push({p,life:1.4})}

/* ---------- the sun gates ----------
   A wave that opens them shows a small sun beside its skull (kitWaveSun). About two in five of its walkers (not flyers, not bosses) step into the gate on
   their road and out of its twin near the end of the other road. The Sun obelisk's power here is Eclipse: both gates shut for 20 s, anyone in a ring stunned */
const gateWave=i=>{const n=G.waves?G.waves.length:0;return i>=1&&(i%2===1||i===n-1)};
function gateTry(e){const L=G.L;if(!KIT.gatesOn||KIT.eclipseT>0||!e.gateGo||e.ported)return;
  for(const g of L.gates){const pa=L.P[g.a[0]];if(e.path!==pa||e.d<g.da||e.d>g.da+26)continue;const pb=L.P[g.b[0]];
    if(e.tower){if(e.slot>=0&&e.tower.slots)e.tower.slots[e.slot]=null;e.tower=null;e.slot=-1}e.state='walk';e.path=pb;e.d=g.db+6;e.ported=true;e.stunT=Math.max(e.stunT,.35);e.ex=e.ey=0;place(e);
    g.flash=1;SFX.chime(3);kitTell('gate',enemyPortrait(e.type,56),DEAD?'The bone gates':'The sun gates','A wave with a sun beside its skull opens the gates: some walkers step out near the end of the other road, behind half your towers. The obelisk can shut them for a while.');for(const q of[[g.ax,g.ay],[g.bx,g.by]]){fx({k:'ring',x:q[0],y:q[1],r0:8,r1:80,life:.45,col:g.col==='gold'?'255,220,120':'120,240,220',lw:4});
      for(let i=0;i<10;i++)part(q[0]+rand(-30,30),q[1]-rand(0,40),rand(-30,30),rand(-80,-30),rand(.4,.8),rand(2.5,4),g.col==='gold'?'#ffe9a8':'#bff8ee','star')}return}}

/* ---------- Frostfang: the avalanche shuts the high pass ----------
   The bell (rung by the player when it glints, or by the wind: KIT events) buries the high pass: everything on it, towers too, is hurt and frozen for 2 s,
   and the pass stays shut until the next wave; whatever was still to come that way goes round by the valley road */
function bury(s){const L=G.L,p=L.P[0],o={};let n=0;s.act=1.4;SFX.boom();SFX.freeze();if(G.dead)SFX.toll();G.shake=Math.max(G.shake,.6);
  text(G.dead?'The red snow comes down':'Avalanche',s.x,s.y-50,'#fff',22);KIT.closed[0]=true;KIT.snow=1;kitTell('bury',towerIcon('roost',1,56),'The high pass is buried','Until the next wave everything comes round by the valley road. The snow froze the towers beside the pass too.');
  for(const e of G.enemies){if(e.dead||e.path!==p||e.def.fly||e.d<60||e.d>p.len-LEAK)continue;hurt(e,70*eggK()+e.maxHp*.12,'true',0,'ice');if(!e.dead){e.stunT=Math.max(e.stunT,e.def.boss?1:2);e.frozen=true}n++}
  for(const t of G.towers){if(t.dead||t.type==='gate')continue;for(let d=60;d<p.len-120;d+=40){pathAt(p,d,o);if(d2(o.x,o.y,t.x,t.y)<85*85){t.frozT=Math.max(t.frozT||0,3);break}}}
  for(let d=60;d<p.len-120;d+=14){pathAt(p,d,o);for(let i=0;i<2;i++)part(o.x+rand(-34,34),o.y+rand(-22,22),rand(-50,10),rand(10,70),rand(.7,1.5),rand(10,20),G.dead?'rgba(255,200,200,.85)':'rgba(255,255,255,.9)','smoke')}
  return true}

/* ---------- Ashen Caldera: the Heart, the lava's mouth, the crater's fire ----------
   The Heart of the Mountain is the Magma font on the ring's golden site, drawn twice as large: it reaches the whole ring, throws a heavy glob every 6 s
   (three times a font's, wider, the ground burning after) and can be told where to throw (Throw here: t.q.aimAt) */
const HEART={range:1150,rate:1.75,dmg:3,splash:82,lms:2.05};
function heartAim(t,x,y){t.q.aimAt={x,y};SFX.click();text(G.dead?'There':'Throw here',x,y-14,'#ffcf8a',16);fx({k:'ring',x,y,r0:6,r1:60,life:.5,col:'255,170,60',lw:3})}
function heartTick(t,dt){if(t.cd>0)return;const A=t.q.aimAt;let px,py;
  if(A){px=A.x;py=A.y}else{const tg=findTarget(t.x,t.y,reach(t),false,true,60,null,t);if(!tg)return;px=tg.x;py=tg.y;if(tg.state==='walk'&&tg.stunT<=0){pathAt(tg.path,tg.d+tg.v*1.5,TMP);px=TMP.x-TMP.ty*tg.off;py=TMP.y+TMP.tx*tg.off}}
  t.cd=TS(t,'rate');t.fire=1;SFX.shot('font',t.x);G.shake=Math.max(G.shake,.15);const fy=t.y-30*(t.lms||1);
  G.projs.push({k:'bomb',lava:true,heart:true,x0:t.x,y0:fy,x1:px,y1:py,dmg:TS(t,'dmg')*rally(t.x,t.y),r:TS(t,'splash'),fire:true,flife:4,stun:.4,slowK:false,t:0,dur:1.5,h:300,x:t.x,y:fy,px:t.x,py:fy,src:t})}

/* the lava's mouth: from the third wave, while a wave is coming, the crater's south lip sometimes glows for 3 s and two to four Magma spawn climb out
   and run the short way past the pocket to the road.
   The crater's bad turn: it rumbles for 2 s and spits three to five lava blobs at towers near its rim; each lands on the ring of fire that marked it,
   burns the tower and hurts whatever is next to it */
function lavaSpawn(n){const L=G.L;kitTell('lava',enemyPortrait('magma',56),DEAD?'Out of the blood':'Out of the crater',(DEAD?'Ichor spawn':'Magma spawn')+' climb out by the pocket and run for the road. What they hit starts to burn.');for(let i=0;i<n;i++)G.spawns.push({t:G.waveT+i*.8,type:'magma',p:L.lava.path,ld:0,sh:0});G.spawns.sort((a,b)=>a.t-b.t)}
function craterFlare(){const L=G.L,r=L.ring;const near=G.towers.filter(t=>!t.dead&&t.buildT>=1&&t.type!=='gate'&&!t.heart&&ringRim(r,t.x,t.y)<230);
  if(!near.length)return false;kitTell('flare',towerIcon('kiln',1,56),'The crater spits fire','Towers near the crater\'s rim are hit where the rings of fire mark the ground. Build back from the rim, or keep a Moonwell near.');const n=Math.min(near.length,3+(rand()*3|0));for(let i=0;i<n;i++){const t=near[(rand()*near.length)|0],x=t.x+rand(-18,18),y=t.y+rand(-8,8);
    KIT.flare.blobs.push({x,y,t:-.25*i,T:1.6,x0:r.cx+rand(-r.rx*.4,r.rx*.4),y0:r.cy+rand(-r.ry*.3,r.ry*.3)})}return true}
/* how far a point is outside the crater's lava (its rim is 0.66 of the ring) */
function ringRim(r,x,y){const dx=(x-r.cx)/(r.rx*.66),dy=(y-r.cy)/(r.ry*.62),q=Math.hypot(dx,dy);return(q-1)*Math.min(r.rx*.66,r.ry*.62)}
function flareTick(dt){const F=KIT.flare;if(!F)return;for(let i=F.blobs.length-1;i>=0;i--){const b=F.blobs[i];b.t+=dt;if(b.t<b.T)continue;F.blobs.splice(i,1);
    explode(b.x,b.y,58,true);fx({k:'fire',x:b.x,y:b.y,r:46,life:3,tick:0});G.shake=Math.max(G.shake,.25);
    for(const t of G.towers){if(t.dead||t.type==='gate'||d2(t.x,t.y,b.x,b.y)>58*58)continue;hurtTower(t,t.maxHp*.09,null,'fire');igniteTower(t,1)}
    for(const e of G.enemies){if(e.dead||e.def.fly||d2(e.x,e.y,b.x,b.y)>58*58)continue;hurt(e,50*eggK(),'true',0,'blast');e.burnT=Math.max(e.burnT,1.5)}}}

/* ---------- the living road: things that act by themselves ----------
   Each road keeps a few clocks (KIT.ev, set up in kitReset from EVENTS[road]). An event waits for its wave (from), then fires every few seconds (every: min,
   max), only while a wave is on the road; it warns first (warn seconds: something to see), then acts. None of them is only good for the player */
const EVENTS={
  /* Greenwood Vale: the hive gets angry by itself (or when a blast lands near it) and the bees sting everything round it, enemies and your crews */
  vale:[{id:'hive',from:2,every:[55,85],warn:2,ok:()=>spotOf('hive'),
    act(){const s=spotOf('hive');const es=spotNear(s,170,6,true);if(es.length)fx({k:'swarm',tgts:es,life:5,tick:0,dmg:2.6*eggK(),ph:rand(TAU),x:s.x,y:s.y});s.act=1;SFX.hum();
      let n=0;for(const t of G.towers){if(t.dead||t.type==='gate'||d2(t.x,t.y,s.x,s.y)>150*150)continue;t.dazeT=Math.max(t.dazeT||0,2.5);n++;for(let i=0;i<5;i++)part(t.x+rand(-14,14),t.y-rand(20,50),rand(-30,30),rand(-30,10),rand(.6,1),2.6,'#ffd24d','dot')}
      text(G.dead?'The flies are out':'The bees are out',s.x,s.y-80,'#ffd24d',18)}}],
  /* Blackmire: the toad wakes hungry and eats the nearest thing on foot, yours too (a soldier is swallowed; the hero is spat out, hurt); the bog gas bursts */
  fen:[{id:'toad',from:2,every:[45,70],warn:1.5,ok:()=>spotOf('toad'),act(){toadMeal(spotOf('toad'))}},
       {id:'gas',from:3,every:[40,60],warn:1.6,ok:()=>G.spots.some(s=>s.kind==='gas'),act(){const gs=G.spots.filter(s=>s.kind==='gas'),s=pick(gs);s.act=1;SFX.squelch();
         for(const e of G.enemies){if(e.dead||e.def.fly||d2(e.x,e.y,s.x,s.y)>80*80)continue;hurt(e,30*eggK(),'true',0,'gas');e.slowF=Math.max(e.slowT>0?e.slowF:0,.5);e.slowT=Math.max(e.slowT,3)}
         for(const t of G.towers){if(t.dead||t.type==='gate'||d2(t.x,t.y,s.x,s.y)>110*110)continue;t.dazeT=Math.max(t.dazeT||0,2)}
         for(let i=0;i<18;i++)part(s.x+rand(-40,40),s.y+rand(-14,14),rand(-20,20),rand(-50,-15),rand(.8,1.4),rand(10,18),G.dead?'rgba(150,40,40,.5)':'rgba(170,210,110,.55)','smoke');text(G.dead?'The blood boils':'Bog gas',s.x,s.y-30,'#c9e68a',17)}}],
  /* Cinder Dunes: a sand front crosses the map: towers in it see half as far, enemies in it walk a fifth slower */
  dunes:[{id:'sand',from:2,every:[70,100],warn:3,ok:()=>true,act(){KIT.sand={x:-500,v:120};text(G.dead?'A storm of bone dust':'A sand front is coming',CAM.x+VW/(2*CAM.z),CAM.y+120/CAM.z,'#ffe2a8',20)}}],
  /* Frostfang: the wind rings the bell; the lake's ice cracks under the goat track */
  frost:[{id:'bell',from:3,every:[65,95],warn:2.4,ok:()=>spotOf('bell')&&!KIT.closed[0],act(){const s=spotOf('bell');s.cd=SPOT.bell.cool;bury(s)}},
         {id:'ice',from:2,every:[45,70],warn:1.8,ok:()=>G.L.water,act(){iceCrack()}}],
  /* Ashen Caldera: things climb out of the lava; the crater spits fire at the towers near its rim */
  ash:[{id:'lava',from:2,every:[22,36],warn:3,ok:()=>G.spawning,act(){lavaSpawn(2+(rand()*(1+Math.min(2,G.wave/4))|0))}},
       {id:'flare',from:3,every:[38,58],warn:2,ok:()=>true,act(){if(!craterFlare())text('The crater rumbles',G.L.ring.cx,G.L.ring.cy-60,'#ffb27a',18)}}]
};
const spotOf=k=>G.spots.find(s=>s.kind===k);
function toadMeal(s){if(!s)return;const all=[];for(const e of G.enemies)if(!e.dead&&!e.def.fly&&!e.def.boss)all.push([d2(e.x,e.y,s.x,s.y),e]);
  for(const u of G.troops)if(!u.dead)all.push([d2(u.x,u.y,s.x,s.y)*.8,u]);for(const h of heroesLive())all.push([d2(h.x,h.y,s.x,s.y)*.8,h]);
  all.sort((a,b)=>a[0]-b[0]);const q=all[0];if(!q||q[0]>140*140){text('The toad yawns',s.x,s.y-44,'#9be85a',15);return}const v=q[1];s.act=.5;s.cd=Math.max(s.cd,8);
  fx({k:'tongue',x0:s.x,y0:s.y-19,x1:v.x,y1:v.y-14,life:.3,col:G.dead?'#b3262a':'#f277a0'});SFX.squelch();
  if(v.troop){v.how='gone';hurtTower(v,9999,null,'gone');text(G.dead?'Swallowed one of yours':'Gulp! One of yours',s.x,s.y-44,'#ff9b8c',17)}
  else if(v.hero){hurtTower(v,v.maxHp*.25,null,'gone');if(!v.dead){v.stunT=2;v.frozT=0}text(G.dead?'It spits your hero out':'The toad spits your hero out',s.x,s.y-44,'#ff9b8c',17)}
  else if(v.hp>160*eggK()){hurt(v,45*eggK(),'true');v.stunT=Math.max(v.stunT,1);v.frozen=false;SFX.thump()}
  else{v.how='gone';kill(v,true);text(G.dead?'Swallowed':'Gulp',s.x,s.y-44,G.dead?'#ff5a4a':'#9be85a',18)}}
function iceCrack(){const L=G.L,w=L.water,o={};SFX.shatter();G.shake=Math.max(G.shake,.2);let n=0;
  for(const e of G.enemies){if(e.dead||e.def.fly||!inWater(L,e.x,e.y,-6))continue;hurt(e,e.maxHp*.25,'true',0,'ice');if(!e.dead){e.stunT=Math.max(e.stunT,2);e.frozen=true}n++}
  for(const t of G.towers){if(t.dead||t.type==='gate')continue;const dx=(t.x-w.x)/(w.rx+70),dy=(t.y-w.y)/(w.ry+70);if(dx*dx+dy*dy<1)t.frozT=Math.max(t.frozT||0,2.5)}
  KIT.crack={x:w.x+rand(-w.rx*.5,w.rx*.5),y:w.y+rand(-w.ry*.3,w.ry*.3),life:2.5};text(G.dead?'The ice screams':'The ice cracks',w.x,w.y-w.ry-10,'#dff6ff',18)}

/* the first time each of these happens in a battle, a toast says what it was */
function kitTell(id,icon,title,txt){if(G.demo||G.sandbox||G.told['k_'+id])return;G.told['k_'+id]=1;UI.toast(icon,title,txt,'How it works')}
{const b0=barge;barge=function(e,t){const was=e.barged&&e.barged.has(t);b0(e,t);if(!was)kitTell('barge',enemyPortrait(e.type,56),'Barged past','Brutes, trolls, Runeguards, Rockslingers and bosses do not stop for a tower that holds one. Only an Ironhold, soldiers, a palisade or your hero can hold them.')}}
{const t0=trialLines;trialLines=function(L,ti){const o=t0(L,ti);if(L.spTrials&&L.spTrials.includes(ti)&&L.special){const k=L.special[2];o.unshift(k==='hide'?"The Hunter's hide stands at the wood's edge: the only eye that sees under the trees":k==='spire'?'The Rime spire stands on the ridge between the passes':'A road tower stands on its golden site')}return o}}
/* ---------- the battle's own state ---------- */
function kitReset(){const L=G.L;KIT.closed={};KIT.gatesOn=false;KIT.eclipseT=0;KIT.threat=null;KIT.sand=null;KIT.flare={blobs:[]};KIT.choiceFx=[];KIT.crack=null;KIT.snow=0;
  KIT.ev=(EVENTS[L.id]||[]).filter(d=>!G.demo||d.any).map(d=>({d,clock:rand(d.every[0],d.every[1])*.6,warn:0}));
  for(const g of L.gates||[])g.flash=0}
function kitTick(dt){const L=G.L;if(!L)return;if(KIT.eclipseT>0)KIT.eclipseT-=dt;for(let i=KIT.choiceFx.length-1;i>=0;i--){KIT.choiceFx[i].life-=dt;if(KIT.choiceFx[i].life<=0)KIT.choiceFx.splice(i,1)}
  for(const g of L.gates||[])if(g.flash>0)g.flash-=dt*2;if(KIT.crack){KIT.crack.life-=dt;if(KIT.crack.life<=0)KIT.crack=null}if(KIT.snow>0&&!KIT.closed[0])KIT.snow=Math.max(0,KIT.snow-dt*.5);
  if(KIT.sand){KIT.sand.x+=KIT.sand.v*dt;if(KIT.sand.x>FW+500)KIT.sand=null}
  flareTick(dt);
  /* events run only while a wave is on the road, never in the sandbox or the title's battle; those marked any (the Dunes' marksman) also run there,
     whenever enemies are on the road */
  if(G.over)return;const free=G.sandbox||G.demo,live=G.spawning||G.enemies.some(e=>!e.dead);
  for(const q of KIT.ev){if(free&&!q.d.any)continue;if((!free&&G.wave+1<q.d.from)||!live)continue;if(q.warn>0){q.warn-=dt;if(q.warn<=0){q.d.act();q.clock=rand(q.d.every[0],q.d.every[1])}continue}
    q.clock-=dt;if(q.clock<=0){if(q.d.ok()){q.warn=q.d.warn;kitWarn(q)}else q.clock=6}}}
/* the moment before: something to see where it will happen */
function kitWarn(q){const id=q.d.id,L=G.L;if(id==='hive'||id==='toad'||id==='bell'){const s=spotOf(id);if(s){s.nudge=q.d.warn;s.warnT=q.d.warn}if(id==='bell')SFX.chime(1)}
  else if(id==='lava'){KIT.lavaWarn={x:L.lava.x,y:L.lava.y,t:q.d.warn,T:q.d.warn};SFX.thump()}
  else if(id==='flare'){KIT.flare.rumble=q.d.warn;G.shake=Math.max(G.shake,.15);SFX.boom()}
  else if(id==='ice'){SFX.freeze()}else if(id==='gas'){for(const s of G.spots)if(s.kind==='gas')s.warnT=q.d.warn}}

/* ---------- hooks into the core parts ---------- */
/* reach: Beacon hill's terraces see 15% farther; the sand front halves what a tower in it can see */
/* a tower with its own copy of the table (a road tower's talents, the Heart) reaches as far as its copy says; reach() reads the shared table */
reachK=t=>{let r=1;const B=TOWERS[t.type];if(t.def&&B&&t.def!==B&&t.def.range&&B.range){const a=TS(t,'range'),b=statOf(t.type,t.lvl-1,t.br,'range');if(a&&b)r*=a/b}if(t.plot&&t.plot.hi)r*=1.15;const S=KIT.sand;if(S&&t.x>S.x-170&&t.x<S.x+170)r*=.5;return r};
/* spawn: a road taken at random is a full road (not the goat track, not the lava's mouth); the high pass, once buried, sends its walkers round by the valley;
   on the dunes, a wave that opens the gates marks two walkers in five to take them */
{const s0=spawn;spawn=function(type,pi,bi){const L=G.L;if(pi<0){const ok=L.P.map((p,i)=>i).filter(i=>!L.P[i].thin&&!L.P[i].lava);pi=ok[(rand()*ok.length)|0]}
  if(KIT.closed[pi]&&bi==null)pi=1;const e=s0(type,pi,bi);if(L.gates&&KIT.gatesOn&&!e.def.fly&&!e.def.boss&&rand()<.28)e.gateGo=true;return e}}
/* each enemy, every frame: is it under the trees, in the fog, at the waystone, at a gate, in the sand */
function kitEnemy(e){const L=G.L;if(e.dead||e.pre)return;e.hid=L.cover?hidAt(e):false;
  if(e.hid&&rand()<.04)part(e.x+rand(-12,12),e.y-rand(40,70),rand(-20,20),rand(-30,10),rand(.6,1.1),rand(2.5,4),G.dead?'#7a5048':pick(['#5d9a38','#9bd05c','#3f8f3a']),'dot');
  if(L.fogs)e.fog=!e.def.fly&&fogAt(e.x,e.y,KIT.F||[],KIT.LC||[]);
  if(e.hid)kitTell('wood',towerIcon('roost',1,56),DEAD?'Under the hanging trees':'Under the trees','No tower can see under the wood. Hit them before they go in, and wait for them where it ends. The Hunter\'s hide is the only eye that sees in there.');
  if(L.fork&&!e.chose&&!e.def.fly&&(e.path===L.P[0]||e.path===L.P[1])&&e.d>L.fork.d-Math.max(60,(e.v||e.def.spd)*3)&&e.d<L.fork.d)chooseWay(e);
  if(L.gates)gateTry(e);
  if(KIT.sand&&!e.def.fly&&e.x>KIT.sand.x-170&&e.x<KIT.sand.x+170){e.slowF=Math.max(e.slowT>0?e.slowF:0,.2);e.slowT=Math.max(e.slowT,.2)}}
{const u0=updEnemy;updEnemy=function(e,dt){u0(e,dt);if(G.L&&!G.demo)kitEnemy(e)}}
{const u0=update;update=function(dt){if(G.L&&G.L.fogs){KIT.F=fogs();KIT.LC=lanternClear()}u0(dt);if(G.L)kitTick(dt)}}
/* the waves: the pass opens again, the gates decide */
{const s0=startWave;startWave=function(){const w0=G.wave;s0();if(G.wave!==w0){KIT.closed={};if(G.L&&G.L.gates)KIT.gatesOn=gateWave(G.wave)}}}
/* a road's setup: the kit's state, the Heart */
{const s0=setupLevel;setupLevel=function(i,demo,ti,sandbox,vis){s0(i,demo,ti,sandbox,vis);kitReset();if(G.sandbox&&G.L.gates)KIT.gatesOn=true}}
{const b0=buildTower;buildTower=function(plot,type,free){const t=b0(plot,type,free);if(type==='font'&&G.L&&G.L.ring&&plot.special){t.heart=true;t.lms=HEART.lms;lmDef(t)}
  else if(G.L&&G.L.spRange&&plot.special===type){t.spR=G.L.spRange;lmDef(t)}return t}}
/* a road tower on its golden site may reach farther than its table says (L.spRange: the Rime spire on Frostfang's ridge); the circle shown while choosing
   it on the site says so too, and so does the Heart's */
function spReach(plot,k){const L=G.L,B=TOWERS[k],r=rangeFor(k,0);if(!L||!plot||plot.special!==k||!B.range)return r;
  if(k==='font'&&L.ring)return r*HEART.range/B.range[0];if(L.spRange)return r*L.spRange/B.range[0];return r}
{const l0=lmDef;lmDef=function(t){l0(t);if(t.heart){const D=t.def;D.names=['Heart of the Mountain'];D.dnames=['The Black Heart'];D.role='Reaches the whole ring with a slow, heavy throw';
    D.desc="The mountain's own fire, on its island in the crater. It throws a heavy glob anywhere on the ring and the ground burns after it. Tell it where to throw, or let it pick.";D.ddesc="The mountain's black blood, beating on its island. It throws a heavy clot anywhere on the ring and the ground burns after it. Tell it where to throw, or let it pick.";D.range=D.range.map(()=>HEART.range);D.rate=D.rate.map(v=>v*HEART.rate);D.dmg=D.dmg.map(v=>v*HEART.dmg);D.splash=D.splash.map(()=>HEART.splash)}
  else if(t.spR){const B=TOWERS[t.type];t.def.range=t.def.range.map(v=>v*t.spR/B.range[0])}}}
/* the Sun obelisk on the dunes: its power shuts the gates (Eclipse) instead of the flare */
{const p0=lmPower;lmPower=function(t){if(t.type==='obelisk'&&G.L&&G.L.gates&&isLM(t)){if(t.pwCd>0||t.buildT<1)return false;KIT.eclipseT=20;SFX.star();G.shake=Math.max(G.shake,.3);
    for(const g of G.L.gates){for(const [x,y] of[[g.ax,g.ay],[g.bx,g.by]])for(const e of G.enemies){if(e.dead||d2(e.x,e.y,x,y)>70*70)continue;e.stunT=Math.max(e.stunT,2)}}
    text(G.dead?'The gates are shut':'Eclipse: the gates are shut',t.x,t.y-t.def.top[0]-10,'#ffe9a8',18);t.pwT=1.5;t.pwCd=LM.obelisk.power.cd;t.fire=1;return true}return p0(t)}}
/* the bell rung by hand buries the high pass too */
{const u0=SPOT.bell.use;SPOT.bell.use=function(s){if(G.L&&G.L.id==='frost'&&s.path===0){if(KIT.closed[0])return false;return bury(s)}return u0.call(this,s)}}
/* a blast landing near the hive makes it angry at once */
{const e0=explode;explode=function(x,y,r,small){e0(x,y,r,small);if(G.L&&G.L.id==='vale'&&!G.demo&&!G.sandbox){const s=spotOf('hive');if(s&&d2(s.x,s.y,x,y)<120*120){const q=KIT.ev.find(q=>q.d.id==='hive');if(q&&q.warn<=0&&q.clock>3)q.clock=Math.min(q.clock,.5)}}}}
