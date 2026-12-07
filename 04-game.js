/* ================= game state ================= */
const cv=$('cv'),ctx=cv.getContext('2d');
const G={mode:'title',demo:false,L:null,li:0,time:0,speed:1,paused:false,over:false,gold:0,lives:20,wave:-1,waveT:0,spawns:[],spawning:false,nextIn:null,nextMax:1,
  enemies:[],towers:[],projs:[],parts:[],fx:[],texts:[],plots:[],shake:0,flash:0,sel:null,pick:null,preview:null,cast:false,ptr:{x:-99,y:-99},hover:null,
  sp:[0,0],rule:'day',mod:null,ti:0,sandbox:false,dead:false,rev:null,corpses:[],moon:false,moonA:0,king:null,waves:null,lastWords:-99,spots:[],hero:null,heroSel:false,gateD:0,barPath:null,diff:DIFFS[1],seen:{},endT:null,demoT:0,stats:{kills:0,lost:0,built:0},told:{},boonT:0};
/* the camera: the battle can be looked at closer (CAM.z) and moved about (CAM.x, CAM.y: the point on the field at the top left of the view). camS: field to stage, camW: stage to field.
   The view is VW wide: at rest on a wide screen it starts OX left of the field, so the side strips show */
const CAM={z:1,x:0,y:0,tz:null,ax:0,ay:0},CAM_MAX=2.6;let CAM_MIN=1;
/* a road bigger than the screen is seen in part and dragged about. Zooming out (CAM.z below 1) stops once the field fills the screen edge to edge, and
   never goes past .42 / fitS (clamped to .6..1) so things stay readable on a small screen: about 0.77 on a phone held sideways */
function camLimits(){const fill=Math.max(VW/(FW+2*OX),H/FH),small=clamp(.42/(typeof fitS==='number'?fitS:1),.6,1);CAM_MIN=Math.min(1,Math.max(fill,small))}
const camPans=()=>VW/CAM.z<FW+2*OX-1||H/CAM.z<FH-1;
function camClamp(){CAM.x=clamp(CAM.x,-OX,Math.max(-OX,FW+OX-VW/CAM.z));CAM.y=clamp(CAM.y,0,Math.max(0,FH-H/CAM.z))}
function camZoom(z,sx,sy){const wx=CAM.x+sx/CAM.z,wy=CAM.y+sy/CAM.z;CAM.z=clamp(z,CAM_MIN,CAM_MAX);CAM.x=wx-sx/CAM.z;CAM.y=wy-sy/CAM.z;camClamp();World.zoom(CAM.z)}
/* a battle opens at the stage's own scale, looking at where the road comes in (L.view, or the first entrance) */
function camLook(x,y){CAM.x=x-VW/(2*CAM.z);CAM.y=y-H/(2*CAM.z);camClamp()}
function camReset(){camLimits();CAM.z=1;CAM.tz=null;const L=G.L,v=L&&(L.view||(L.entries&&L.entries[0]));if(v&&(FW>VW||FH>H))camLook(v.x!=null?v.x:v[0],v.y!=null?v.y:v[1]);else{CAM.x=-OX;CAM.y=0}camClamp();World.zoom(1,true)}
/* glide to a zoom, keeping the point of the field under (sx, sy) on the stage where it is; camTick runs it every frame, most of the way in a fifth of a second */
function camZoomTo(z,sx,sy){z=clamp(z,CAM_MIN,CAM_MAX);if(REDUCED){CAM.tz=null;camZoom(z,sx,sy);return}CAM.tz=z;CAM.ax=sx;CAM.ay=sy}
function camTick(dt){if(CAM.tz==null)return;const d=CAM.tz-CAM.z;if(Math.abs(d)<.004){camZoom(CAM.tz,CAM.ax,CAM.ay);CAM.tz=null}else camZoom(CAM.z+d*(1-Math.exp(-dt*11)),CAM.ax,CAM.ay)}
const camS=(x,y,o)=>{o=o||{};o.x=(x-CAM.x)*CAM.z;o.y=(y-CAM.y)*CAM.z;return o},camW=(x,y,o)=>{o=o||{};o.x=CAM.x+x/CAM.z;o.y=CAM.y+y/CAM.z;return o};
/* what a tower shoots first (t.mode); sappers and whatever is attacking the tower itself always come before this */
const AIM=[['First','Shoots whoever is nearest the gate.'],['Nearest','Shoots whoever is nearest the tower.'],['Toughest','Shoots whoever has the most health left.']];
/* button size: 0 normal, 1 large, 2 extra large. UIZ is the factor in use; it also widens the tap areas on the map */
const UI_Z=[1,1.3,1.6],UI_NAMES=['Normal','Large','Extra large'];let UIZ=1;
const ES=1.2;for(const k in ENEMIES){ENEMIES[k].h*=ES;ENEMIES[k].r*=ES}
const perk=k=>(plSave().up[k]?1:0);   /* the acting player's favors in a battle (0505-banners.js), this device's anywhere else */
/* a favor's tier (1 to 5), the favor it needs first, and whether its path is shut because the branch is sworn to the other one */
const perkTier=id=>+id.slice(1);
const perkName=id=>{const br=TREE.find(b=>b.id===id[0]),t=perkTier(id);return t===1?br.root:br.paths[t<=3?0:1].n[t%2===0?0:1]};
const perkNeed=id=>{const t=perkTier(id);return t===1?null:t===2||t===4?id[0]+'1':id[0]+(t-1)};
const perkSealed=id=>{const t=perkTier(id),up=Save.data.up,b=id[0];return t===1?false:t<=3?!!(up[b+'4']||up[b+'5']):!!(up[b+'2']||up[b+'3'])};
/* Rallying cry: towers near the hero hit harder */
const rally=(x,y)=>{let m=1;for(const h of heroesLive())if(perkOf(h.owner,'h4')&&d2(h.x,h.y,x,y)<150*150){m=1.1;break}return m*critAt(x,y)};
const sd=(D,l,br,k)=>l===2&&br==='b'&&D.alt&&D.alt[k]!=null?D.alt[k]:D[k][l];
const statOf=(type,l,br,k)=>sd(TOWERS[type],l,br,k);
const TS=(t,k)=>{const v=sd(t.def,t.lvl-1,t.br,k);return t.crown?crownStat(t,k,v):v};
const hpOf=(type,l,br)=>Math.round(statOf(type,l,br,'hp')*(type==='bastion'||type==='muster'?1+.15*perk('b1'):1));
const blockOf=(type,l,br)=>statOf(type,l,br,'block')+(type==='bastion'?perk('b2'):0);
const rangeFor=(type,l,br)=>statOf(type,l,br,'range')*(type==='bastion'?1:G.mod.range)*(type==='roost'?1+.1*perk('r2'):type==='well'?1+.12*perk('w2'):1);
let reachK=t=>1;   /* the battlefield kit's own: high ground, the sand front (0489b-kit.js) */
const reach=t=>rangeFor(t.type,t.lvl-1,t.br)*(t.crown?CROWN.range:1)*(t.type==='drum'||t.hero?1:1+drumAt(t.x,t.y,'boost'))*reachK(t);
const tname=t=>t.lvl===3&&t.br==='b'?ALTN(t.def):NM(t.def,t.lvl-1);
const spellCd=i=>G.sandbox?1:SPELL_CD[i]*(i===0?(1-.2*perk('s1'))*((STAR_RANK[G.starR|0]||STAR_RANK[0]).cd||1):1);
const SPELL_CD=[26,38],LEAK=52,HERO_REACH=30,PASS_DMG=.6,SLOT_A=[0,-.75,.75,-1.5,1.5,-2.2,2.2],SLOT_B=[.75,-.75,1.35,-1.35,0,2,-2];

function anchorsFor(L,x,y){const out=[];for(const p of L.P){let best=null;const a=p.pts;
    const flush=()=>{if(best){out.push({path:p,d:best.i*STEP,x:a[best.i][0],y:a[best.i][1]});best=null}};
    for(let i=0;i<a.length;i++){const d=Math.hypot(a[i][0]-x,a[i][1]-y);if(d<90){if(!best||d<best.d)best={d,i}}else flush()}flush()}return out}

function setupLevel(i,demo,ti,sandbox,vis){
  const L=LVL(i);FW=L.fw||W;FH=L.fh||H;OX=fieldOX();G.dead=L.side?false:sandbox?SBDEAD:deadWorld();deadApply(G.dead);G.rev=null;G.testRev=false;Gore.reset();prepLevel(L);edgeMarks(L);G.ti=G.dead&&!sandbox?Math.min(1,ti|0):ti|0;G.mod=sandbox||demo?trialMod(L,0,vis||'day'):G.dead?nightMod(L,G.ti):trialMod(L,G.ti);G.waves=G.dead&&!sandbox&&!demo?L.dwaves:L.waves;const rule=G.mod.vis;World.setLevel(L,rule);G.L=L;G.li=i;G.demo=!!demo;G.rule=rule;G.sandbox=!!sandbox;
  G.plots=L.plots.map(q=>({x:q[0],y:q[1],special:q[2]||null,toll:q[3]||null,hi:!!q.hi,tower:null,rubble:0,anchors:anchorsFor(L,q[0],q[1])}));
  /* a golden site that belongs to one trial only (the Hunter's hide on the Vale's Nightfall, the Rime spire on Frostfang's Blizzard; the sandbox has it always) */
  if(L.spTrials&&!sandbox&&!demo&&!L.spTrials.includes(G.dead?-1:G.ti|0))G.plots=G.plots.filter(p=>!p.special);G.lostThis=false;G.clean=true;
  Night.reset();G.enemies=[];G.dying=[];G.decals=[];G.towers=[];G.projs=[];G.parts=[];G.fx=[];G.texts=[];G.spawns=[];G.troops=[];G.rollers=[];G.zaps=[];G.engine=engineSetup(L,demo);G.crowned=null;
  G.diff=sandbox||demo?DIFFS[1]:DIFFS[Save.data.diff];G.gold=sandbox?3000:Math.round((L.gold+G.mod.gold)*G.diff.gold)+80*perk('s4');G.lives=G.mod.lives;G.wave=sandbox?0:-1;G.spots=L.spots.map(q=>Object.assign({cd:0,act:0,nudge:0},q));G.hero=!demo&&G.mod.hero?makeHero(L,Save.data.hero):null;G.barPath=null;G.heroSel=false;G.gateD=0;G.waveT=0;G.spawning=false;G.nextIn=null;G.time=0;G.sp=[0,0];G.endT=null;G.over=false;G.paused=false;G.speed=1;
  G.sel=null;G.pick=null;G.preview=null;G.cast=false;G.shake=0;G.flash=0;G.stats={kills:0,lost:0,built:0};G.boonT=0;camReset();
  if(demo)G.wave=2;   /* the title's towers, camera and horde: demoBuild, 0490y-demo.js */
}

/* ================= towers ================= */
function buildTower(plot,type,free){const D=TOWERS[type];
  const t={type,def:D,lvl:1,plot,x:plot.x,y:plot.y,hp:hpOf(type,0),maxHp:hpOf(type,0),cd:.5,fire:0,aim:-.6,tilt:0,br:null,beam:null,fixT:0,fixMax:1,fixRate:0,hamT:0,slots:new Array(blockOf(type,0)).fill(null),lastHit:-99,sp:4,healT:rand(1),
    ward:0,buildT:0,pop:0,dead:false,spent:D.cost[0],smokeT:0,shakeT:0,ph:rand(9),mode:0,burnT:0,burnN:0,scafT:0,duckT:0,brokeT:0,paid:null,life:D.temp||0,earned:0,tollAcc:0,tollT:0,q:{},crown:false};
  plot.tower=t;plot.rubble=0;plot.grave=null;G.towers.push(t);if(type==='muster')musterTroops(t);
  if(!free){G.gold-=D.cost[0];G.stats.built++;masonSnd('build',t.x);for(let i=0;i<14;i++)part(t.x+rand(-26,26),t.y+rand(-4,6),rand(-40,40),rand(-50,-10),rand(.4,.8),rand(5,10),'rgba(215,200,170,.8)','smoke')}
  return t}
function upgradeTower(t,free,br){const D=t.def,l=t.lvl;if(l>=(D.max||3))return;if(!free){G.gold-=D.cost[l];SFX.upgrade()}
  t.lvl++;if(t.lvl===3)t.br=br||'a';t.spent+=D.cost[l];t.maxHp=hpOf(t.type,l,t.br);t.hp=t.maxHp;t.pop=1;const nb=blockOf(t.type,l,t.br);while(t.slots.length<nb)t.slots.push(null);if(t.type==='muster')musterTroops(t);
  if(!free){fx({k:'ring',x:t.x,y:t.y-4,r0:10,r1:70,life:.5,col:'255,224,138',lw:4});for(let i=0;i<18;i++)part(t.x+rand(-22,22),t.y-rand(0,D.top[l]),rand(-30,30),rand(-90,-30),rand(.5,1),rand(3,5),'#ffe08a','star')}}
function releaseFrom(t){for(const e of G.enemies)if(e.tower===t){e.tower=null;e.slot=-1;if(!e.dead)e.state='walk'}t.slots.fill(null)}
function removeTower(t){t.dead=true;releaseFrom(t);if(G.crowned===t)G.crowned=null;if(t.q&&t.q.troops)for(const u of t.q.troops)troopGone(u);t.plot.tower=null;const i=G.towers.indexOf(t);if(i>=0)G.towers.splice(i,1);if(G.sel&&G.sel.tower===t)UI.closeMenu()}
function sellTower(t){G.gold+=sellValue(t);SFX.coin();for(let i=0;i<12;i++)part(t.x+rand(-22,22),t.y-rand(0,40),rand(-40,40),rand(-60,-10),rand(.4,.8),rand(5,9),'rgba(215,200,170,.8)','smoke');
  text('+'+sellValue(t),t.x,t.y-50,'#ffe08a',20);removeTower(t)}
const sellValue=t=>Math.floor(t.spent*.6);
const repairCost=t=>Math.ceil((1-t.hp/t.maxHp)*t.spent*.35);
/* towers do not mend by themselves. A Repair waits until nothing is hitting the tower, takes 2 s plus 8 for a wreck (doubled in a storm, halved with a Moonwell in reach) and puts any fire out at once. No masons in the long night */
const underAttack=t=>G.time-(t.lastMelee==null?-9:t.lastMelee)<1.5||t.slots.some(e=>e&&!e.dead&&e.state==='attack');
const wellNear=t=>G.towers.some(o=>o!==t&&o.type==='well'&&!o.dead&&o.buildT>=1&&d2(o.x,o.y,t.x,t.y)<reach(o)*reach(o));
function repairTower(t){const c=repairCost(t);if(c<=0||t.fixT>0||G.gold<c||G.dead||underAttack(t))return false;G.gold-=c;const miss=1-t.hp/t.maxHp;t.fixT=t.fixMax=(2+miss*8)*(G.mod.fix||1)*(wellNear(t)?.5:1);t.fixRate=(t.maxHp-t.hp)/t.fixT;t.beam=null;t.burnT=0;t.burnN=0;masonSnd('build',t.x);return true}
/* pitch: a torch sets a tower burning, 1% of its health a second for each torch on it (two at most). Rain and snow stop it catching; dry weather lets it burn half as long again */
function igniteTower(t,n){if(t.dead||t.hero||t.type==='gate'||t.buildT<1||t.ward>0||drumAt(t.x,t.y,'heal')>0)return;const wx=G.rule==='storm'?G.L.theme:'';if(wx==='vale'||wx==='frost'||wx==='coast'||wx==='city')return;t.burnN=Math.min(2,t.burnN+(n||1));t.burnT=Math.max(t.burnT,wx==='dunes'||wx==='ash'?10:7);
  if(!G.told.fire&&!G.demo&&!G.sandbox){G.told.fire=1;UI.toast(towerIcon(t.type,t.lvl,56),'The tower is burning','Pitch burns a tower slowly until it is put out. A Repair, a Moonwell in reach or Hob standing beside it puts the fire out; rain and snow stop it catching at all.','How it works')}}
function healSpark(t,n){for(let i=0;i<n;i++)part(t.x+rand(-20,20),t.y-rand(6,t.def.top[t.lvl-1]),0,rand(-34,-18),rand(.5,.9),rand(3,5),'#a8f58a','plus')}
function destroyTower(t){if(!SND.play('tower_fall',t.x))SFX.crumble();G.shake=Math.max(G.shake,.5);G.lostThis=true;text(t.def.temp?'Palisade broken':'Tower lost',t.x,t.y-t.def.top[t.lvl-1],'#ff9b8c',19);
  for(let i=0;i<22;i++)part(t.x+rand(-24,24),t.y-rand(0,50),rand(-130,130),rand(-220,-40),rand(.6,1.1),rand(3,7),pick(['#9aa3b2','#7c5228','#b3bbc7','#6d6470']),'chunk');
  for(let i=0;i<12;i++)part(t.x+rand(-28,28),t.y-rand(0,30),rand(-50,50),rand(-60,-10),rand(.6,1.2),rand(8,16),'rgba(190,180,170,.75)','smoke');
  if(G.dead){Gore.wreck(t);if(!t.def.temp)Night.grave(t)}DIE.tower(t);if(!t.def.temp)G.stats.lost++;t.plot.rubble=9;removeTower(t)}
function hurtTower(t,amt,src,kind){if(t.dead||t.ward>0||t.buildT<1)return;if(t.type==='gate'){gateHit(t,src,kind);return}t.lastKind=kind||(src?'melee':'');amt*=G.diff.dmg*(1-TS(t,'armor'));if(t.type==='well'&&perk('w3'))amt*=.5;if(src&&t.type==='bastion'&&perk('b5'))amt*=.75;if(G.demo)amt*=.25;t.hp-=amt;t.lastHit=G.time;if(src)t.lastMelee=G.time;t.shakeT=.14;if(t.hero&&!t.troop)SFX.hhurt(t);else SFX.thit(t);
  if(src&&t.type==='bastion'&&(t.lvl>=2||perk('b4')))hurt(src,(6+t.lvl*2)*(perk('b4')?2:1),'phys');
  for(let i=0;i<3;i++)part(t.x+rand(-18,18),t.y-rand(8,34),rand(-50,50),rand(-90,-30),rand(.3,.5),rand(2,4),'#d9dde5','chunk');
  if(t.hp<=0){if(t.hero)heroDown(t);else if(G.demo){t.hp=t.maxHp*.5;t.ward=3}else destroyTower(t)}}
/* nothing knocks a Toll gate down. A javelin or a torch makes the keeper duck for a moment; a blast (a Sapper, a bursting Bloat) or a Brute's club breaks the bar for a while, and nothing is collected until it is mended */
function gateHit(t,src,kind){const top=t.def.top[t.lvl-1];if(kind==='jav'){if(t.duckT<=0&&t.brokeT<=0&&!(t.duckCd>0)){text('Keeper ducks',t.x,t.y-top-6,'#dfe5ee',14);t.duckT=2;t.duckCd=8}return}
  if(t.brokeT>0)return;t.brokeT=kind==='sap'?15:src&&src.def.boss?12:8;t.fire=0;SFX.crumble();G.shake=Math.max(G.shake,.25);text(kind==='sap'?'Blown open':'Bar smashed',t.x,t.y-top-6,'#ff9b8c',16);
  for(let i=0;i<10;i++)part(t.x+rand(-20,20),t.y-rand(10,30),rand(-90,90),rand(-160,-40),rand(.5,.9),rand(3,6),pick(['#f1e9d6','#c8443a','#8c5c30']),'chunk')}
/* a Toll gate whose bar lies broken is nothing to the enemy: Sappers run on past it, and nothing throws at it */
const gateDown=t=>t.type==='gate'&&t.brokeT>0;
function mendGate(t){if(t.brokeT<=0||G.gold<10)return false;G.gold-=10;t.brokeT=0;masonSnd('build',t.x);text('Bar mended',t.x,t.y-t.def.top[t.lvl-1]-6,'#ffe08a',15);return true}
function slotPos(t,e,i,o){if(t.hero){const sg=e.bx>=t.x?1:-1;o.x=t.x+sg*(24+(i>>1)*12);o.y=t.y+(i%2?9:-7);return o}const a=e.anchor;let ux=a.x-t.x,uy=a.y-t.y;const l=Math.hypot(ux,uy)||1;ux/=l;uy/=l;const ang=(uy<-.3?SLOT_B:SLOT_A)[i%7],cs=Math.cos(ang),sn=Math.sin(ang);
  const rx=ux*cs-uy*sn,ry=ux*sn+uy*cs,r=(e.def.boss?48:38)+(ry<0?-ry*24:0);o.x=t.x+rx*r;o.y=t.y+ry*r+2;return o}

/* who to shoot: sappers first, then whatever is attacking own (a tower or the hero), then by own's aim (AIM[own.mode]): nearest the gate, nearest the shooter, or the most health */
function findTarget(x,y,range,air,ground,minR,skip,own){let best=null,bp=-1,bs=1e18;const r2=range*range,m2=(minR||0)*(minR||0),mode=own&&own.mode||0;
  for(const e of G.enemies){if(e.dead||e.under||e.pre||e.thru||e===skip||(skip&&skip.length&&skip.includes(e)))continue;if(e.def.fly?!air:!ground)continue;const mine=own&&e.tower===own&&e.state!=='walk',d=d2(e.x,e.y,x,y);if(d>r2||(d<m2&&!mine))continue;
    if(e.hid&&!(own&&own.type==='hide'))continue;if((e.fog&&d>6400||e.dk)&&!mine)continue;
    const pri=e.def.sap?2:mine?1:0;if(pri<bp)continue;const sc=mode===1?d:mode===2?-e.hp:e.path.len-e.d;if(pri>bp||sc<bs){bp=pri;bs=sc;best=e}}return best}
const aimY=e=>e.y-(e.def.fly?46:e.def.h*.5);

function updTower(t,dt){
  if(t.buildT<1){t.buildT+=dt/.45;if(t.buildT>=1){fx({k:'ring',x:t.x,y:t.y,r0:14,r1:46,life:.3,col:'255,255,255',lw:3});masonSnd('done',t.x)}return}
  const D=t.def,l=t.lvl-1,B=l===2&&t.br==='b',top=D.top[l];
  t.fire=Math.max(0,t.fire-dt*(t.type==='kiln'?1.6:t.type==='farm'||t.type==='gate'?1.4:3));if(D.temp){t.life-=dt;if(t.life<=0){leaveTower(t);return}}if(t.pop>0)t.pop=Math.max(0,t.pop-dt*2.4);if(t.ward>0)t.ward-=dt;if(t.shakeT>0)t.shakeT-=dt;
  if(t.fixT>0){t.fixT-=dt;t.hp=Math.min(t.maxHp,t.hp+t.fixRate*dt);t.hamT-=dt;if(t.hamT<=0){t.hamT=.3;masonSnd('tap',t.x);part(t.x+rand(-20,20),t.y-rand(8,top*.8),rand(-40,40),rand(-80,-30),.3,3.5,'#ffe08a','star')}
    if(t.fixT<=0){t.hp=t.maxHp;fx({k:'ring',x:t.x,y:t.y-4,r0:8,r1:54,life:.45,col:'150,240,130',lw:4});healSpark(t,8);SFX.upgrade()}return}
  /* the Bulwark mends 1.5% a second once nothing has hit it for 3 seconds (3% crowned); Lime mortar mends every Ironhold 1% a second, even under attack */
  if(t.type==='bastion'&&t.hp<t.maxHp){const m=(B&&G.time-t.lastHit>3?.015:0)+(perk('b3')?.01:0);if(m)t.hp=Math.min(t.maxHp,t.hp+t.maxHp*m*dt)}
  if(t.scafT>0)t.scafT-=dt;
  if(t.burnT>0){t.burnT-=dt;t.hp-=t.maxHp*.01*t.burnN*dt;if(rand()<dt*9*t.burnN)part(t.x+rand(-14,14),t.y-rand(6,top*.7),rand(-10,10),rand(-60,-30),rand(.3,.6),rand(4,7),pick(['#ffb347','#ff7a2e','#ffe08a']),'dot');if(rand()<dt*4)part(t.x+rand(-10,10),t.y-top*.8,rand(-8,8),rand(-40,-24),rand(.9,1.4),rand(6,10),'rgba(30,26,34,.6)','smoke');
    if(t.hp<=0){t.hp=0;destroyTower(t);return}if(t.burnT<=0){t.burnT=0;t.burnN=0}}
  if(t.hp<t.maxHp*.45){t.smokeT-=dt;if(t.smokeT<=0){t.smokeT=.22;part(t.x+rand(-12,12),t.y-top*.6,rand(-8,8),rand(-40,-24),rand(.8,1.3),rand(5,9),'rgba(50,45,55,.55)','smoke')}}
  if(t.dazeT>0||t.frozT>0){if(t.dazeT>0)t.dazeT-=dt;if(t.frozT>0)t.frozT-=dt;return}
  t.cd-=dt*(t.type==='drum'?1:1+drumAt(t.x,t.y,'haste'))*(1-chillAt(t.x,t.y));
  if(t.type==='bastion'||t.type==='stake'){
    if(t.cd<=0){const r=TS(t,'range');let hit=0;for(const e of G.enemies){if(e.dead||e.def.fly||t.type==='bastion'&&IRONHOLD.held&&e.tower!==t)continue;if(d2(e.x,e.y,t.x,t.y-4)<r*r){hurt(e,TS(t,'dmg')*rally(t.x,t.y),'phys');hit++;part(e.x,e.y-e.def.h*.5,rand(-40,40),rand(-70,-20),.25,3,'#fff','star')}}
      if(hit){t.cd=TS(t,'rate');t.fire=1;fx({k:'ring',x:t.x,y:t.y-2,r0:22,r1:r,life:.28,col:'255,255,255',lw:3});SFX.shot(t.type,t.x)}else t.cd=.12}
    if(l>=2&&!B){t.sp-=dt;if(t.sp<=0){let n=0;for(const e of G.enemies){if(e.dead||e.def.fly)continue;if(d2(e.x,e.y,t.x,t.y)<92*92){e.stunT=Math.max(e.stunT,e.def.boss?.8:1.7);e.frozen=false;hurt(e,34,'true');n++}}
        if(n){t.sp=7;t.fire=1;G.shake=Math.max(G.shake,.22);fx({k:'ring',x:t.x,y:t.y-2,r0:14,r1:96,life:.5,col:'255,224,138',lw:6});fx({k:'ring',x:t.x,y:t.y-2,r0:6,r1:70,life:.4,col:'255,255,255',lw:3});SFX.shot('stomp',t.x)}else t.sp=.2}}
  }else if(t.type==='roost'){
    const R=reach(t),hk=l>=2&&!B;if(hk)hawkTick(t,dt,R);
    /* the Hawkeye's marksman shoots whatever his hawk is harrying, while it is in reach (HAWK in 043-twins.js) */
    const hp=hk&&t.q.hk.prey,tg=hp&&hawkOk(hp)&&d2(hp.x,hp.y,t.x,t.y)<R*R?hp:findTarget(t.x,t.y,R,true,true,0,null,t);
    if(tg){const oy=t.y-[46,54,62][l]-19;t.aim=Math.atan2(aimY(tg)-oy,tg.x-t.x);
      if(t.cd<=0){t.cd=TS(t,'rate')*(1-.15*perk('r4'));t.fire=1;SFX.shot('roost',t.x);const n=B?4:l>=1&&!hk?2:1,used=[],ry=rally(t.x,t.y);
        for(let i=0;i<n;i++){const g=i?(findTarget(t.x,t.y,R,true,true,0,used,t)||tg):tg;used.push(g);let dmg=TS(t,'dmg')*(1+.12*perk('r1'))*ry,crit=hk&&g.hawkT>0;
          /* each arrow leaves its own archer's bow: two on the Twinbow, four on the Volley Tower (0469-towerart.js), one marksman otherwise */
          const ox=B?[-11,11,-32,32][i%4]:l===1?[-11,11][i%2]:0,x0=t.x+ox;
          G.projs.push({k:'arrow',x0:x0+Math.cos(t.aim)*14,y0:oy+Math.sin(t.aim)*14,x1:g.x,y1:aimY(g),tgt:g,dmg,crit,quiet:hk,hawk:hk,pierce:hk,burn:!!perk('r3'),ham:!!perk('r5'),t:-i*.07,dur:clamp(Math.hypot(g.x-x0,g.y-oy)/560,.12,.5),h:14,x:x0,y:oy,px:x0,py:oy})}}}
    else t.aim=lerp(t.aim,-.5+Math.sin(G.time*.8+t.ph)*.8,Math.min(1,dt*2));
  }else if(t.type==='kiln'){
    if(l>=1){t.hamT-=dt;if(t.hamT<=0){t.hamT=.55;part(t.x+19,t.y-[34,40,46][l]-24,rand(-6,6),rand(-30,-18),rand(.8,1.4),rand(4,7),'rgba(70,65,75,.45)','smoke')}}
    const tg=findTarget(t.x,t.y,reach(t),false,true,44,null,t);
    if(tg){t.tilt=lerp(t.tilt,clamp((tg.x-t.x)/170,-.6,.6),Math.min(1,dt*8));
      if(t.cd<=0){t.cd=TS(t,'rate')*(1-.15*perk('k4'));t.fire=1;SFX.shot('kiln',t.x);const ft=.85;let px=tg.x,py=tg.y;
        if(tg.state==='walk'&&tg.stunT<=0){pathAt(tg.path,tg.d+tg.v*ft,TMP);px=TMP.x-TMP.ty*tg.off;py=TMP.y+TMP.tx*tg.off}
        const h=[34,40,46][l],mx=t.x+Math.sin(t.tilt)*30,my=t.y-h-3-Math.cos(t.tilt)*30;
        for(let kk=0,nk=1;kk<nk;kk++)G.projs.push({k:'bomb',x0:mx,y0:my,x1:px+kk*rand(-26,26),y1:py+kk*rand(-14,14),dmg:TS(t,'dmg')*(1+.15*perk('k1'))*rally(t.x,t.y),r:TS(t,'splash')*(1+.15*perk('k2')),fire:l>=2&&!B,scorch:!!perk('k5'),stun:0,slowK:!!perk('k3'),flife:4,t:-kk*.18,dur:ft,h:95,x:mx,y:my,px:mx,py:my});
        for(let i=0;i<7;i++)part(mx,my,Math.sin(t.tilt)*60+rand(-30,30),-Math.cos(t.tilt)*60+rand(-30,10),rand(.4,.8),rand(6,11),'rgba(90,85,95,.7)','smoke');
        fx({k:'flash',x:mx,y:my,r:20,life:.12})}}
  }else if(t.type==='well'){
    if(rand()<dt*1.6)part(t.x+rand(-15,15),t.y-12,0,rand(-34,-16),rand(.5,.9),rand(2,3.5),B?'#ffe9a8':G.dead?'#ff6a5a':'#bfefff','star');
    const r=reach(t),heal=TS(t,'heal')*(1+.3*perk('w1'));
    t.healT-=dt;if(t.healT<=0){t.healT=1;let any=false;const hs=G.towers.concat(heroesLive());for(const o of hs){if(o===t||o.dead||(o.hp>=o.maxHp&&!(o.burnT>0))||d2(o.x,o.y,t.x,t.y)>r*r)continue;const mh=typeof wellMend==='function'?wellMend(o,heal):heal;if(!mh&&!(o.burnT>0))continue;o.hp=Math.min(o.maxHp,o.hp+mh);healSpark(o,2);if(o.burnT>0){o.burnT-=4;if(o.burnT<=0){o.burnT=0;o.burnN=0}}
        fx({k:'beam',x0:t.x,y0:t.y-top+22,x1:o.x,y1:o.y-o.def.top[o.lvl-1]*.5,life:.45,col:B?'255,220,140':G.dead?'255,70,60':'150,245,170'});any=true}if(any)SFX.heal()}
    const tg=findTarget(t.x,t.y,r,true,true,0,null,t);
    if(tg&&t.cd<=0){t.cd=TS(t,'rate');t.fire=1;SFX.shot('well',t.x);const oy=t.y-top+22;t.shots=(t.shots||0)+1;const frost=perk('w5')&&t.shots%4===0;
      G.projs.push({k:'bolt',x0:t.x,y0:oy,x1:tg.x,y1:aimY(tg),tgt:tg,dmg:TS(t,'dmg')*rally(t.x,t.y),chain:TS(t,'chain'),slow:TS(t,'slow')+.1*perk('w4'),freeze:frost?.7:0,fr:frost?4:0,t:0,dur:clamp(Math.hypot(tg.x-t.x,tg.y-oy)/620,.1,.4),h:0,x:t.x,y:oy,px:t.x,py:oy})}
    if(l>=2&&!B){t.sp-=dt;if(t.sp<=0){let n=0;for(const e of G.enemies){if(e.dead)continue;if(d2(e.x,e.y,t.x,t.y)<r*r){e.stunT=Math.max(e.stunT,e.def.boss?.7:1.5);e.frozen=true;n++}}
        if(n){t.sp=9;t.fire=1;fx({k:'ring',x:t.x,y:t.y-4,r0:16,r1:r,life:.6,col:'170,235,255',lw:7});fx({k:'ring',x:t.x,y:t.y-4,r0:8,r1:r*.7,life:.5,col:'255,255,255',lw:3});SFX.freeze();
          for(let i=0;i<20;i++){const a=rand(TAU),q=rand(r);part(t.x+Math.cos(a)*q,t.y+Math.sin(a)*q*.9,0,rand(-30,-10),rand(.5,1),rand(3,5),'#d8f6ff','star')}}else t.sp=.25}}
  }else if(t.type==='hide'){
    const tg=findTarget(t.x,t.y,reach(t),true,true,0,null,t),oy=t.y-41*(t.lms||1);
    if(tg){t.aim=Math.atan2(aimY(tg)-oy,tg.x-t.x);if(t.cd<=0){t.cd=TS(t,'rate');t.fire=1;SFX.shot('hide',t.x);G.projs.push({k:'arrow',x0:t.x,y0:oy,x1:tg.x,y1:aimY(tg),tgt:tg,dmg:TS(t,'dmg')*rally(t.x,t.y),crit:true,quiet:true,burn:false,t:0,dur:clamp(Math.hypot(tg.x-t.x,tg.y-oy)/900,.1,.4),h:5,x:t.x,y:oy,px:t.x,py:oy})}}
    else t.aim=lerp(t.aim,Math.sin(G.time*.6+t.ph)*1.2,Math.min(1,dt*2));
  }else if(t.type==='lantern'){
    /* its light swells softly while anything is in it (q.lit, eased); the hum comes when the first one walks in, then at most every 4 seconds */
    const q=t.q;if(t.cd<=0){t.cd=TS(t,'rate');const r=reach(t);let n=0;for(const e of G.enemies){if(e.dead)continue;if(d2(e.x,e.y,t.x,t.y)<r*r){e.slowT=Math.max(e.slowT,.75);e.slowF=Math.max(e.slowF,.35);hurt(e,TS(t,'dmg')*TS(t,'rate'),'true',true,'lantern');n++;if(rand()<.3)part(e.x+rand(-6,6),aimY(e),0,rand(-30,-14),rand(.4,.7),rand(2.5,4),'#b9ff8a','dot')}}
      if(n&&(!q.n||G.time-(q.hum||-9)>4)){q.hum=G.time;SFX.shot('lantern',t.x)}q.n=n}
    q.lit=lerp(q.lit||0,q.n?1:0,Math.min(1,dt*1.6));t.fire=Math.max(t.fire,q.lit*.6);if(q.n)t._shotAt=G.time;   /* its picture keeps the working pace (renderTower) */
  }else if(t.type==='spire'){
    const tg=findTarget(t.x,t.y,reach(t),true,true,0,null,t);
    if(tg&&t.cd<=0){t.cd=TS(t,'rate');t.fire=1;SFX.shot('spire',t.x);const oy=t.y-70*(t.lms||1);G.projs.push({k:'bolt',x0:t.x,y0:oy,x1:tg.x,y1:aimY(tg),tgt:tg,dmg:TS(t,'dmg')*rally(t.x,t.y),chain:1,slow:.4,freeze:1.5,fr:46,t:0,dur:clamp(Math.hypot(tg.x-t.x,tg.y-oy)/520,.12,.45),h:0,x:t.x,y:oy,px:t.x,py:oy})}
  }else if(t.type==='font'&&t.heart){heartTick(t,dt);
  }else if(t.type==='font'){
    const tg=findTarget(t.x,t.y,reach(t),false,true,40,null,t);
    if(tg&&t.cd<=0){t.cd=TS(t,'rate');t.fire=1;SFX.shot('font',t.x);const ft=.95;let px=tg.x,py=tg.y;if(tg.state==='walk'&&tg.stunT<=0){pathAt(tg.path,tg.d+tg.v*ft,TMP);px=TMP.x-TMP.ty*tg.off;py=TMP.y+TMP.tx*tg.off}
      const fy=t.y-30*(t.lms||1);G.projs.push({k:'bomb',lava:true,x0:t.x,y0:fy,x1:px,y1:py,dmg:TS(t,'dmg')*rally(t.x,t.y),r:TS(t,'splash'),fire:true,stun:0,slowK:false,t:0,dur:ft,h:120,x:t.x,y:fy,px:t.x,py:fy})}
  }else if(t.type==='obelisk'){
    const tg=findTarget(t.x,t.y,reach(t),true,true,0,null,t);t.beam=tg;
    if(tg){tg.charT=G.time;hurt(tg,TS(t,'dmg')*dt,'true',true);t.fire=1;SFX.shot('obelisk',t.x);if(rand()<dt*24)part(tg.x+rand(-5,5),aimY(tg)+rand(-5,5),rand(-40,40),rand(-60,-10),rand(.2,.45),rand(3,5),pick(['#fff3c0','#ffd24d','#ff9a3c']),'dot')}
  }else if(TWIN_TICK[t.type]){TWIN_TICK[t.type](t,dt,l,B,top);
  }else if(t.type==='farm'){
    if(G.sandbox){t.sp-=dt;if(t.sp<=0){t.sp=30;farmPay(t)}}   /* no waves in the sandbox: the purse comes every 30 seconds instead */
  }else if(t.type==='gate'){
    /* everyone on foot who reaches the bar stops for half a second and pays once; the words wait a moment so a crowd makes one number, not twenty */
    if(t.duckT>0)t.duckT-=dt;if(t.duckCd>0)t.duckCd-=dt;if(t.brokeT>0)t.brokeT-=dt;
    const r=TS(t,'range'),mul=TS(t,'toll'),hold=TS(t,'hold'),blood=TS(t,'blood'),open=t.brokeT<=0&&t.duckT<=0;
    for(const e of G.enemies){if(e.dead||e.def.fly||(e.paid&&e.paid[t.id])||d2(e.x,e.y,t.x,t.y)>r*r)continue;(e.paid||(e.paid={}))[t.id]=1;
      if(e.type==='brute'||e.def.boss){if(t.brokeT<=0)gateHit(t,e,'smash');continue}
      if(!open)continue;const n=typeof tollOf==='function'?tollOf(e,mul):Math.round((e.def.toll||1)*mul);G.gold+=n;t.earned+=n;t.tollAcc+=n;e.payT=Math.max(e.payT,hold&&e.type==='gnaw'?1:.5);t.fire=1;
      part(e.x,aimY(e)-6,rand(-20,20),rand(-130,-80),.6,3,'#f4c542','coin');SFX.coin();if(blood)hurt(e,e.maxHp*blood,'true',true)}
    if(t.tollAcc>0){t.tollT-=dt;if(t.tollT<=0){t.tollT=.9;text('+'+t.tollAcc,t.x,t.y-top-6,'#ffe08a',14);t.tollAcc=0}}
  }
}
/* the toll house's purse when a wave begins; the Counting house adds interest on what the player is holding */
function farmPay(t){const l=t.lvl-1,rake=TS(t,'rake'),extra=rake?Math.min(rake>.1?400:200,Math.floor(G.gold*rake)):0,dbl=TS(t,'vault')&&G.clean;let n=TS(t,'pay')+extra;if(dbl)n*=TS(t,'vault')>1?3:2;G.gold+=n;t.earned+=n;t.fire=1;SFX.coin();UI.bump('pGold');
  text('+'+n+(dbl?', no tower lost':extra?' with interest':''),t.x,t.y-t.def.top[l]-14,'#ffe08a',21);fx({k:'ring',x:t.x,y:t.y-4,r0:10,r1:60,life:.5,col:'255,224,138',lw:4});
  for(let i=0;i<10;i++)part(t.x+rand(-14,14),t.y-t.def.top[l]*.6,rand(-60,60),rand(-200,-120),rand(.5,.8),3.4,'#f4c542','coin')}
/* the Bounty hall's price on heads: the best bonus of any hall whose reach covers the spot */
function bountyAt(x,y){let b=0;for(const t of G.towers){if(t.type!=='gate'||t.dead||t.buildT<1)continue;const q=TS(t,'bounty');if(q>b){const r=TS(t,'brange');if(d2(t.x,t.y,x,y)<r*r)b=q}}return b}
/* the sellswords' palisade: planted on the road itself, on a fake build site, and gone after its time */
function stakeSpot(x,y){let best=null,bd=70*70;for(const p of G.L.P){const a=p.pts;for(let i=0;i<a.length;i+=2){const d=d2(a[i][0],a[i][1],x,y);if(d<bd){bd=d;best={x:a[i][0],y:a[i][1],d:i*STEP,path:p}}}}
  if(!best||best.d<120||best.d>best.path.len-LEAK-40)return null;for(const t of G.towers)if(d2(t.x,t.y,best.x,best.y)<44*44)return null;return best}
function plantStake(x,y){const s=stakeSpot(x,y);if(!s)return false;const plot={x:s.x,y:s.y,special:null,tower:null,rubble:0,anchors:anchorsFor(G.L,s.x,s.y)},t=buildTower(plot,'stake',true);t.spent=0;SFX.build();
  for(let i=0;i<14;i++)part(t.x+rand(-26,26),t.y+rand(-4,6),rand(-40,40),rand(-50,-10),rand(.4,.8),rand(5,10),'rgba(160,120,80,.8)','smoke');return true}
function leaveTower(t){text('Paid and gone',t.x,t.y-t.def.top[0]-6,'#dfe5ee',16);for(let i=0;i<10;i++)part(t.x+rand(-22,22),t.y-rand(0,30),rand(-40,40),rand(-60,-10),rand(.5,.9),rand(6,10),'rgba(215,200,170,.7)','smoke');removeTower(t)}

/* ================= enemies ================= */
/* hpf: the share of its health it arrives with (the risen come back weaker) */
function mkEnemy(type,path,d,off,hpf){const D=EDEF(type),L=G.L,mul=L.hpMul*G.diff.hp*G.mod.hp*(1+(D.boss?.07:.07+(LATE.hp-.07)*lateRoad())*WV())*(G.demo?3.8:1);
  return{type,def:D,path,d,v:D.spd,off,x:0,y:0,ex:0,ey:0,hp:D.hp*mul*(hpf||1),maxHp:D.hp*mul,state:'walk',tower:null,slot:-1,anchor:null,
    cd:rand(.3,.9),atkT:0,throwT:0,slowT:0,slowF:0,stunT:0,frozen:false,burnT:0,payT:0,walk:rand(TAU),face:1,dead:false,deadT:0,hitT:0,t:rand(10),healT:rand(1.5,3),tint:L.bossTint}}
function spawn(type,pi,bi){if(pi<0)pi=(rand()*G.L.P.length)|0;const D=EDEF(type),L=G.L,e=mkEnemy(type,L.P[pi],0,D.boss?0:D.fly?rand(-18,18):rand(-13,13));
  if(bi!=null&&L.caves[bi]){const cv_=L.caves[bi];e.path=L.P[cv_.path];e.d=cv_.d+rand(-8,8);e.ex=cv_.x-cv_.rx;e.ey=cv_.y-cv_.ry;SFX.thump();for(let i=0;i<8;i++)part(cv_.x+rand(-12,12),cv_.y+rand(-6,6),rand(-70,70),rand(-150,-50),rand(.4,.8),rand(3,6),pick(['#5b4636','#3a2c22','#8a7a66']),'chunk')}
  else{const pd=preDist(e.path,D);if(pd>0){e.d=-pd;e.pre=true;e.preV=preSpd(D)}}
  lateStamp(e);place(e);G.enemies.push(e);
  const sk=(G.dead?'z':'')+type;if(!G.demo&&!G.sandbox&&!G.seen[sk]){G.seen[sk]=1;foeNew(type)}
  if(!G.demo&&Save.data&&!Save.data.seen[sk]){Save.data.seen[sk]=1;Save.store()}   /* the Almanac opens its page from now on */
  if(D.king){G.king=e;SFX.toll()}
  if(D.boss&&!G.demo&&!G.sandbox){G.shake=.6;SFX.boss(e);UI.banner(D.name,D.king?'The mountain is wearing him':D.cry||'The ground shakes')}
  return e}
function place(e){if(e.d<0||e.d>e.path.len)pathOut(e.path,e.d,TMP);else pathAt(e.path,e.d,TMP);e.bx=TMP.x-TMP.ty*e.off;e.by=TMP.y+TMP.tx*e.off;e.x=e.bx+e.ex;e.y=e.by+e.ey;if(e.state==='walk'&&Math.abs(TMP.tx)>.18)e.face=TMP.tx>0?1:-1}
function hurt(e,amt,kind,q,how){if(e.dead||e.under||e.pre||e.thru)return;if(kind==='phys')amt*=1-e.def.armor*(e.shredT>0?1-e.shredF:1);else if(kind==='magic')amt*=1-(e.def.mres||0);if(e.last)amt*=.7;if(e.shield>0){const a=Math.min(e.shield,amt);e.shield-=a;amt-=a;if(a>0&&!q&&rand()<.4)part(e.x+rand(-8,8),aimY(e)+rand(-8,8),rand(-30,30),rand(-40,-10),.3,2.5,G.dead?'#ff9a9a':'#bfe6ff','star')}e.hurtAt=G.time;e.hp-=amt;if(!q){e.hitT=.12;if(G.dead)Gore.bleed(e);if(kind==='phys')SFX.ehit(e)}if(e.hp<=0){e.how=how||howOf(e,kind);kill(e,true)}}
function kill(e,reward){if(e.dead)return;e.dead=true;e.deadT=0;const held=e.tower;if(e.tower){if(e.slot>=0)e.tower.slots[e.slot]=null;e.tower=null}
  if(reward&&G.dead&&held&&!held.hero&&!held.dead&&held.hp<held.maxHp&&e.slot>=0){held.hp=Math.min(held.maxHp,held.hp+held.maxHp*.03);part(held.x+rand(-12,12),held.y-rand(10,30),0,rand(-30,-14),.6,4,'#ff5a4a','plus')}
  if(!e.how)e.how=howOf(e);
  if(G.dead){const n0=G.corpses.length,nb=Night.death(e,reward);Gore.kill(e,true);DIE.enemy(e,G.corpses.length>n0?G.corpses[G.corpses.length-1]:null,nb)}else{if(reward&&e.def.boss)lastWords(e);DIE.enemy(e,null,false)}
  if(reward){const gg=Math.max(1,Math.round(e.def.gold*(e.gm||1)*(G.L.goldK||1)*G.mod.bounty*(e.risen?.3:1)*(1+bountyAt(e.x,e.y))*(G.boonT>0?2:1)));G.gold+=gg;G.stats.kills++;text('+'+gg,e.x,aimY(e)-14,'#ffe08a',e.def.boss?26:16);SFX.edie(e);
    for(let i=0;i<(e.def.boss?8:2);i++)part(e.x+rand(-5,5),aimY(e),rand(-45,45),rand(-190,-110),rand(.5,.75),3.4,'#f4c542','coin');
    if(e.def.boss){G.shake=.7;SFX.boom()}}}
function leak(e){G.lives=Math.max(0,G.lives-(G.demo||G.sandbox?0:e.def.lives));e.dead=true;e.deadT=0;e.out=true;e.how='gone';if(!G.demo)G.flash=1;if(!G.demo){SFX.leak();UI.bump('pLives')}
  if(G.lives<=0&&!G.over&&!G.demo){G.over=true;G.endT=1.4;SFX.lose()}}
function tryEngage(e){
  for(const t of G.towers){if(t.dead||t.buildT<1||gateDown(t))continue;const an=t.plot.anchors;
    for(const a of an){if(a.path!==e.path||e.d<a.d-30||e.d>a.d+18)continue;
      if(e.def.sap){e.tower=t;e.anchor=a;e.slot=-1;e.state='engage';return}
      if(t.slots.length===1&&bigOne(e)){barge(e,t);break}
      const i=t.slots.indexOf(null);if(i<0)continue;t.slots[i]=e;e.tower=t;e.slot=i;e.anchor=a;e.state='engage';
      if(!G.told.block&&!G.demo&&!G.sandbox&&G.li===0){G.told.block=1;UI.toast(towerIcon(t.type,t.lvl,56),'Held at the gate','Enemies stop to break the tower in their way. Watch its health bar, and repair or reinforce before it falls.','How it works')}
      return}}
  for(const u of G.troops){if(u.dead||u.moving||u.kind==='hound'||e.def.sap)continue;for(const a of u.plot.anchors){if(a.path!==e.path||e.d<a.d-30||e.d>a.d+18)continue;const i=u.slots.indexOf(null);if(i<0)break;u.slots[i]=e;e.tower=u;e.slot=i;e.anchor=a;e.state='engage';return}}
  if(!e.def.sap)for(const h of heroesLive()){if(h.moving)continue;for(const a of h.plot.anchors){if(a.path!==e.path||e.d<a.d-30||e.d>a.d+18)continue;const i=h.slots.indexOf(null);if(i<0)break;h.slots[i]=e;e.tower=h;e.slot=i;e.anchor=a;e.state='engage';return}}}
function nearestTower(x,y,r){let best=null,bd=r*r;for(const t of G.towers){if(t.dead||t.buildT<1||gateDown(t))continue;const d=d2(t.x,t.y,x,y);if(d<bd){bd=d;best=t}}for(const h of heroesLive()){const d=d2(h.x,h.y,x,y);if(d<bd){bd=d;best=h}}return best}
const P2={x:0,y:0};
function updEnemy(e,dt){
  e.t+=dt;e.age=(e.age||0)+dt;if(e.hitT>0)e.hitT-=dt;if(e.dead){e.deadT+=dt;if(e.out)walkOut(e,dt);return}
  if(e.pre){e.d+=e.preV*dt;e.walk+=e.preV*dt*.2;if(e.d>=0)e.pre=false;place(e);return}   /* still coming in through the side strip: nothing touches it yet */
  if(e.thru){if(e.d<e.path.len-LEAK){e.thru=false}else{const v=Math.max(14,e.v||e.def.spd*G.mod.spd),k=Math.exp(-6*dt);e.d+=v*dt;e.walk+=v*dt*.2;e.ex*=k;e.ey*=k;e.state='walk';place(e);if(e.d>=leakD(e.path))leak(e);return}}   /* past the field's end, walking on to the exit posts in the side strip: nothing touches it any more */
  if(e.burnT>0){e.burnT-=dt;e.charT=G.time;hurt(e,16*dt,'true',true);if(e.dead)return;if(rand()<dt*8)part(e.x+rand(-6,6),e.y-rand(4,e.def.h),0,rand(-50,-25),rand(.3,.5),rand(3,5),pick(['#ffb347','#ff7a2e']),'dot')}
  if(e.atkT>0)e.atkT-=dt;if(e.tossT>0)e.tossT-=dt;if(e.hawkT>0)e.hawkT-=dt;if(e.shredT>0)e.shredT-=dt;if(e.loomT>0){e.loomT-=dt;if(e.loomT<=0)e.loomN=0}if(e.webT>0)e.webT-=dt;if(e.toadT>0){e.toadT-=dt;if(e.toadT<=0)for(let i=0;i<8;i++)part(e.x+rand(-8,8),e.y-rand(4,20),rand(-30,30),rand(-50,-10),rand(.3,.6),rand(4,7),G.dead?'rgba(120,150,90,.7)':'rgba(170,255,170,.75)','smoke')}
  if(e.bleedT>0){e.bleedT-=dt;hurt(e,6*dt,'true',true);if(e.dead)return;if(rand()<dt*6)part(e.x+rand(-5,5),aimY(e),rand(-10,10),rand(20,50),.4,2.5,'#c81e24','dot')}
  hordeTick(e,dt);if(e.dead)return;
  if(e.riseT>0||e.roarT>0){if(e.riseT>0)e.riseT-=dt;else e.roarT-=dt;place(e);return}   /* still climbing out of the ground, or standing to call the rest */
  if(e.stunT>0){e.stunT-=dt;place(e);return}
  if(e.slowT>0)e.slowT-=dt;
  const D=e.def;let zm=1;if(!D.fly)for(const z of e.path.zones)if(e.d>z.d0&&e.d<z.d1){zm=z.mul;break}const v=D.spd*G.mod.spd*zm*(e.slowT>0?1-e.slowF:1)*(G.moon?moonPace(D):1)*hordePace(e);e.v=v;e.zm=zm;
  if(D.heal){e.healT-=dt;if(e.healT<=0){e.healT=2.6;let n=0;for(const o of G.enemies){if(o===e||o.dead||o.hp>=o.maxHp||d2(o.x,o.y,e.x,e.y)>105*105)continue;o.hp=Math.min(o.maxHp,o.hp+D.heal*G.L.hpMul);n++;part(o.x,aimY(o)-8,0,-30,.7,4,'#8dff9f','plus')}
      if(n){e.atkT=.5;fx({k:'ring',x:e.x,y:e.y,r0:8,r1:105,life:.5,col:'140,255,160',lw:3})}}}
  if(D.call)Night.call(e,dt);
  if(D.abil&&ABIL[D.abil](e,dt))return;
  if(e.state==='walk'){
    if(e.payT>0){e.payT-=dt;place(e);return}   /* stopped at a toll bar */
    /* got up off the road (out of a grave, or where its body fell): it walks back onto the road first, at its own pace, instead of sliding there */
    if(e.walkIn){const l=Math.hypot(e.ex,e.ey),s=Math.max(v,24)*dt;if(l>s+1){e.ex-=e.ex/l*s;e.ey-=e.ey/l*s;e.walk+=s*.2;place(e);if(Math.abs(e.ex)>1)e.face=e.ex>0?-1:1;return}e.ex=e.ey=0;e.walkIn=false}
    const k=Math.exp(-6*dt);e.ex*=k;e.ey*=k;
    if(D.ranged){e.cd-=dt;if(e.throwT>0){e.throwT-=dt;if(e.throwT<=(D.siege?.62:.22)&&!e.threw){e.threw=true;const t=e.aimT;if(t&&!t.dead)javelin(e,t)}place(e);return}
      if(e.cd<=0){const t=nearestTower(e.x,e.y,D.range);if(t){e.cd=D.rate;e.throwT=D.siege?1.1:.45;e.atkT=D.siege?1.1:.45;e.threw=false;e.aimT=t;e.face=t.x>e.x?1:-1;place(e);return}e.cd=.3}}
    let h=null;if(D.dmg&&!D.ranged&&!D.sap&&!D.fly){const rr_=D.r+HERO_REACH;let bd=rr_*rr_;for(const H of heroesLive()){if(H.aloft)continue;const d=d2(e.x,e.y,H.x,H.y);if(d<bd){bd=d;h=H}}for(const u of G.troops){if(u.dead)continue;const d=d2(e.x,e.y,u.x,u.y);if(d<bd){bd=d;h=u}}}if(h||e.swing>0){const near=!!h;
      if(e.swing>0){e.swing-=dt;if(e.swing<=0&&near){hurtTower(h,D.dmg*PASS_DMG*(1+.05*WV())*foeHit(e),e);part(h.x+rand(-6,6),h.y-rand(20,44),rand(-40,40),rand(-70,-20),.25,3.5,'#fff','star')}}
      else if(near){e.cd-=dt;if(e.cd<=0){e.cd=D.rate;e.atkT=.4;e.swing=.2}}}
    e.d+=v*dt;e.walk+=v*dt*.2;
    if(e.d>=e.path.len-LEAK){if(e.d>=leakD(e.path)){leak(e);return}e.thru=true;place(e);return}
    if(!D.fly&&!e.under&&!(e.leapT>0)){tryEngage(e);hordeLeap(e)}
    place(e);
  }else{
    const t=e.tower;if(!t||t.dead||gateDown(t)){e.tower=null;e.state='walk';place(e);return}
    place(e);
    if(e.state==='engage'){
      if(D.sap){P2.x=t.x+(e.anchor.x-t.x)*.4;P2.y=t.y+(e.anchor.y-t.y)*.4}else slotPos(t,e,e.slot,P2);
      const dx=P2.x-e.x,dy=P2.y-e.y,l=Math.hypot(dx,dy),s=Math.max(v,30)*1.5*dt;e.walk+=s*.22;e.face=t.x>e.x?1:-1;
      if(l<=s+1){e.ex=P2.x-e.bx;e.ey=P2.y-e.by;
        if(D.sap){hurtTower(t,D.dmg*(1+.06*WV())*foeHit(e),null,'sap');explode(e.x,e.y-10,46,true);e.how='blast';DIE.from(t.x,t.y);kill(e,false);return}
        e.state='attack';e.cd=.25}
      else{e.ex+=dx/l*s;e.ey+=dy/l*s}
      place(e);
    }else{
      e.face=t.x>e.x?1:-1;e.cd-=dt;
      if(e.cd<=0){e.cd=D.rate;e.atkT=.4;if(D.ranged)javelin(e,t);else{e.pend=.2}}
      if(e.pend>0){e.pend-=dt;if(e.pend<=0){hurtTower(t,D.dmg*(1+.05*WV())*(e.rageT>0?1.3:1)*foeHit(e),e);if(D.boss){G.shake=Math.max(G.shake,.3);fx({k:'ring',x:t.x,y:t.y,r0:10,r1:50,life:.3,col:'255,255,255',lw:4})}}}
    }
  }
}
function javelin(e,t){const ty=t.y-t.def.top[t.lvl-1]*.45;if(e.def.siege){const x0=e.x+e.face*10,y0=e.y-44;G.projs.push({k:'rock',x0,y0,x1:t.x,y1:ty,tw:t,dmg:e.def.dmg*(1+.05*WV())*foeHit(e),t:0,dur:clamp(Math.hypot(t.x-e.x,ty-e.y)/260,.5,1.1),h:110,x:x0,y:y0,px:x0,py:y0,rot:0});SFX.thump();return}G.projs.push({k:'jav',torch:!!e.def.torch,x0:e.x+e.face*6,y0:e.y-26,x1:t.x,y1:ty,tw:t,dmg:e.def.dmg*(1+.05*WV())*foeHit(e),t:0,dur:clamp(Math.hypot(t.x-e.x,ty-e.y)/330,.2,.6),h:22,x:e.x,y:e.y-26,px:e.x,py:e.y-26})}

/* ================= projectiles & effects ================= */
const PCAP=[180,280,400,520],PBAT=new Map();
function part(x,y,vx,vy,life,size,col,k){if(G.parts.length>PCAP[GFX.lv|0])return;G.parts.push({x,y,vx,vy,life,max:life,size,col,k:k||'dot',rot:vrand(TAU)})}
function fx(o){o.max=o.life;G.fx.push(o)}
function text(s,x,y,col,size){G.texts.push({s,x,y,col,size:size||16,life:1.1})}
function explode(x,y,r,small){SFX.boom();if(G.dead&&!small)Night.burn(x,y,r);G.shake=Math.max(G.shake,small?.2:.3);fx({k:'flash',x,y,r:r*.9,life:.16});fx({k:'ring',x,y:y+4,r0:r*.3,r1:r,life:.3,col:'255,220,150',lw:5});fx({k:'scorch',x,y:y+4,r:r*.62,life:5});
  for(let i=0;i<12;i++){const a=rand(TAU),s=rand(60,190);part(x,y,Math.cos(a)*s,Math.sin(a)*s*.7-50,rand(.25,.5),rand(4,8),pick(['#ffd36b','#ff9a3c','#fff3c0']),'dot')}
  for(let i=0;i<7;i++)part(x+rand(-r*.4,r*.4),y+rand(-8,8),rand(-30,30),rand(-70,-25),rand(.6,1.1),rand(9,16),'rgba(70,65,75,.6)','smoke')}
function boltArc(x0,y0,x1,y1){const pts=[x0,y0],n=6;for(let i=1;i<n;i++){const u=i/n;pts.push(lerp(x0,x1,u)+rand(-8,8),lerp(y0,y1,u)+rand(-8,8))}pts.push(x1,y1);fx({k:'bolt',pts,life:.2})}
function updProj(p,dt){
  p.t+=dt;if(p.t<0)return true;
  if(p.tgt&&!p.tgt.dead){p.x1=p.tgt.x;p.y1=aimY(p.tgt)}else if(p.tw&&p.tw.hero&&!p.tw.dead){p.x1=p.tw.x;p.y1=p.tw.y-p.tw.def.top[0]*.45}
  const u=Math.min(1,p.t/p.dur);p.px=p.x;p.py=p.y;p.x=lerp(p.x0,p.x1,u);p.y=lerp(p.y0,p.y1,u)-Math.sin(u*Math.PI)*p.h;
  if(p.k==='bolt'&&rand()<.8)part(p.x,p.y,rand(-20,20),rand(-20,20),.25,3,G.dead&&!p.freeze?'#ff6a5a':'#bfefff','dot');
  if(p.k==='fball')part(p.x+rand(-3,3),p.y+rand(-3,3),rand(-15,15),rand(-25,5),rand(.2,.4),rand(3,6),pick(['#ffb347','#ff7a2e']),'dot');
  if(p.k==='bomb'&&rand()<.5)part(p.x,p.y,0,-10,.4,4,'rgba(80,75,85,.5)','smoke');
  if(p.k==='boulder'){p.rot=(p.rot||0)+dt*6;if(rand()<.5)part(p.x+rand(-6,6),p.y+rand(-6,6),rand(-10,10),rand(-10,10),.3,3,G.dead?'#ff9a3c':'#fff','dot')}
  if(p.k==='pellet'&&p.trail&&rand()<.7)part(p.x,p.y,rand(-12,12),rand(-12,12),.3,2.6,p.trail,'star');
  if(p.k==='oil'&&rand()<.7)part(p.x+rand(-3,3),p.y-4,rand(-10,10),rand(-30,-5),rand(.2,.4),rand(3,5),pick(['#ffb347','#ff7a2e']),'dot');
  if(p.k==='jav'&&p.torch&&rand()<.6)part(p.x+rand(-3,3),p.y-3,rand(-10,10),rand(-30,-5),rand(.2,.4),rand(2.5,4.5),pick(['#ffb347','#ff7a2e']),'dot');
  if(p.k==='meteor')for(let i=0;i<2;i++)part(p.x+rand(-6,6),p.y+rand(-6,6),rand(-20,20),rand(-40,0),rand(.3,.6),rand(5,10),pick(['#ffb347','#ff7a2e','#ffe08a']),'dot');
  if(p.k==='star')for(let i=0;i<2;i++)part(p.x+rand(-5,5),p.y+rand(-5,5),rand(-14,14),rand(-30,10),rand(.3,.6),rand(2,3.6),pick(['#ffffff','#dff6ff','#9fd8ff']),'star');
  if(p.k==='pbolt')pboltStep(p);if(p.k==='rock'||p.k==='ice')p.rot+=dt*(p.k==='ice'?5:7);if(p.k==='potion'){p.rot+=dt*11;if(rand()<.5)part(p.x,p.y,rand(-10,10),rand(-18,4),.3,2.2,`rgb(${hexCol(p.tgt&&!p.tgt.dead?p.tgt.loomN|0:0)})`,'star')}
  if(u<1)return true;
  if(p.k==='rain'){rainLand(p)}else if(p.k==='pbolt'){}else if(p.k==='ice'){iceLand(p)}else if(p.k==='rock'){rockLand(p)}else if(p.k==='potion'){potionLand(p)}else if(p.k==='boulder'){boulderLand(p)}
  else if(p.k==='arrow'){const e=p.tgt;if(e&&!e.dead){hurt(e,p.dmg*(p.hawk&&e.hawkT>0?HAWK.dbl:1)*(p.pierce?hawkPierce(e):1),p.pierce?'true':'phys');if(p.pierce)SFX.ehit(e);part(e.x,aimY(e),rand(-30,30),rand(-50,-10),.2,3,'#fff','star');if(p.burn)e.burnT=Math.max(e.burnT,1.2);if(p.ham){e.slowF=Math.max(e.slowT>0?e.slowF:0,.25);e.slowT=Math.max(e.slowT,1)}if(p.crit&&!p.quiet)text('Crit',e.x,aimY(e)-16,'#ffd24d',15)}}
  else if(p.k==='bomb'){explode(p.x1,p.y1,p.r);for(const e of G.enemies){if(e.dead||e.def.fly)continue;const d=Math.sqrt(d2(e.x,e.y,p.x1,p.y1));if(d<p.r){e.charT=G.time;DIE.from(p.x1,p.y1);hurt(e,p.dmg*(1-.4*d/p.r),'phys',0,'blast');if(p.fire||p.scorch)e.burnT=Math.max(e.burnT,1);if(p.stun){e.stunT=Math.max(e.stunT,e.def.boss?.4:p.stun);e.frozen=false}if(p.slowK){e.slowT=1.6;e.slowF=Math.max(e.slowF,.4)}}}
    if(p.fire||p.scorch)fx({k:'fire',x:p.x1,y:p.y1,r:p.r*.8,life:p.fire?(p.flife||4):2,tick:0})}
  else if(p.k==='bolt'){let e=p.tgt;if(e&&!e.dead){const hitSet=[e];let dmg=p.dmg,lx=p.x1,ly=p.y1;hurt(e,dmg,'magic',0,p.freeze?'ice':'zap');if(p.freeze){fx({k:'ring',x:e.x,y:e.y,r0:6,r1:p.fr,life:.35,col:'190,235,255',lw:4});for(const o of G.enemies)if(!o.dead&&d2(o.x,o.y,e.x,e.y)<p.fr*p.fr){o.stunT=Math.max(o.stunT,o.def.boss?.5:p.freeze);o.frozen=true}}e.slowT=1.6;e.slowF=Math.max(e.slowT>0?e.slowF:0,p.slow);fx({k:'flash',x:lx,y:ly,r:14,life:.12,cool:true});
      for(let i=1;i<p.chain;i++){let best=null,bd=95*95;for(const o of G.enemies){if(o.dead||o.hid||o.dk||hitSet.includes(o))continue;const d=d2(o.x,o.y,e.x,e.y);if(d<bd){bd=d;best=o}}
        if(!best)break;dmg*=.7;boltArc(lx,ly,best.x,aimY(best));hurt(best,dmg,'magic',0,'zap');best.slowT=1.6;best.slowF=Math.max(best.slowF,p.slow);hitSet.push(best);e=best;lx=best.x;ly=aimY(best)}}}
  else if(p.k==='oil'){SFX.shatter();explode(p.x1,p.y1,62);for(const e of G.enemies){if(e.dead)continue;if(d2(e.x,e.y,p.x1,p.y1+(e.def.fly?0:6))<62*62){e.charT=G.time;hurt(e,p.dmg,'true');e.burnT=Math.max(e.burnT,1.2)}}fx({k:'fire',x:p.x1,y:p.y1,r:46,life:3,tick:0})}
  else if(p.k==='fball'){SFX.thump();if(G.dead)Night.burn(p.x1,p.y1,p.r);fx({k:'flash',x:p.x1,y:p.y1,r:p.r*.8,life:.18});fx({k:'ring',x:p.x1,y:p.y1+3,r0:8,r1:p.r,life:.3,col:'255,170,70',lw:4});for(let i=0;i<8;i++){const a=rand(TAU),q=rand(40,130);part(p.x1,p.y1,Math.cos(a)*q,Math.sin(a)*q*.6-40,rand(.25,.5),rand(3,6),pick(['#ffd36b','#ff9a3c','#ff7a2e']),'dot')}
    for(const e of G.enemies){if(e.dead)continue;if(d2(e.x,e.y,p.x1,p.y1+(e.def.fly?0:6))<p.r*p.r){e.charT=G.time;hurt(e,p.dmg,'magic');e.burnT=Math.max(e.burnT,1.6)}}}
  else if(p.k==='jav'){if(p.tw&&!p.tw.dead){hurtTower(p.tw,p.dmg,null,'jav');if(p.torch&&!p.tw.hero)igniteTower(p.tw,1);if(p.harp&&!p.tw.dead&&!p.tw.hero)p.tw.dazeT=Math.max(p.tw.dazeT||0,1.2)}}
  else if(p.k==='pellet'){const e=p.tgt;if(e&&!e.dead){hurt(e,p.dmg,'true');if(p.slow){e.slowF=Math.max(e.slowT>0?e.slowF:0,p.slow);e.slowT=Math.max(e.slowT,p.slowT)}for(let i=0;i<3;i++)part(e.x+rand(-4,4),aimY(e),rand(-30,30),rand(-50,-10),.25,2.5,p.col,'dot')}}

  else if(p.k==='star'){SFX.star();if(p.comet)SFX.meteor();if(G.dead)Night.burn(p.x1,p.y1,p.r);G.shake=Math.max(G.shake,p.comet?.6:.3);const SC=starCol(p.ci);if(p.fire)fx({k:'fire',cool:true,ci:p.ci,x:p.x1,y:p.y1+3,r:p.r*.8,life:3,tick:0,dps:p.fire*G.L.hpMul});fx({k:'flash',x:p.x1,y:p.y1,r:p.r*.9,life:.2,cool:true,ci:p.ci});fx({k:'ring',x:p.x1,y:p.y1+3,r0:8,r1:p.r*1.3,life:.5,col:SC.tail,lw:5});fx({k:'ring',x:p.x1,y:p.y1+3,r0:4,r1:p.r*.8,life:.35,col:'255,255,255',lw:3});fx({k:'starglow',ci:p.ci,x:p.x1,y:p.y1+3,r:p.r*.9,life:1.6});
    for(let i=0;i<14;i++){const a=rand(TAU),s=rand(40,150);part(p.x1,p.y1,Math.cos(a)*s,Math.sin(a)*s*.6-60,rand(.4,.8),rand(2.5,4.5),pick(SC.p),'star')}
    for(const e of G.enemies){if(e.dead)continue;if(d2(e.x,e.y,p.x1,p.y1+(e.def.fly?0:4))<p.r*p.r){e.charT=G.time;hurt(e,p.dmg,'true',0,'ice');if(!e.dead){e.stunT=Math.max(e.stunT,e.def.boss?(p.comet?.7:.5):(p.comet?1.6:1));e.frozen=false}}}}
  else if(p.k==='meteor'){SFX.meteor();explode(p.x1,p.y1,66);G.shake=Math.max(G.shake,.45);for(const e of G.enemies){if(e.dead)continue;if(d2(e.x,e.y,p.x1,p.y1)<66*66){e.charT=G.time;DIE.from(p.x1,p.y1);hurt(e,p.dmg,'true',0,'blast');e.burnT=Math.max(e.burnT,2)}}}
  return false}
/* Starfall: a cold star (three with Three stars, five with Starfield) falls where the player points. True damage, a moment of dazzle, no fire.
   With Starfield the ground keeps the light for a while and slows whoever crosses it. The dead do not get up from under starlight */
/* an omen can raise Starfall's rank, three times at most (G.starR, 0487-spells.js). From II there are twice as many stars, each a bit weaker, and each
   rank has its colour (STAR_COL: I ice blue, II gold, III violet, IV aurora green), so a cast shows its rank at a glance.
   Each rank: mul (stars, times the favors' 1/3/5), dmg (a star's damage, times), fire (starfire left on the ground for 3 s, a second times the road's
   health factor, on top of the burn), comet (a great comet falls first, that many first-rank stars' damage, half as wide again, stuns 1.6 s), cd (recharge) */
const STAR_RANK=[{dmg:1,mul:1},{dmg:.75,mul:2},{dmg:.85,mul:2,fire:3},{dmg:.95,mul:2,fire:3,comet:1.5,cd:.8}];
const STAR_COL=[{glow:'190,230,255',core:'#bfefff',tail:'220,240,255',p:['#ffffff','#dff6ff','#9fd8ff'],lc:[.55,.8,1]},
  {glow:'255,212,105',core:'#ffd24d',tail:'255,234,165',p:['#fff6cf','#ffe08a','#ffc23a'],lc:[1,.82,.4]},
  {glow:'212,150,255',core:'#d39bff',tail:'232,205,255',p:['#ffffff','#ead6ff','#bf85ff'],lc:[.78,.5,1]},
  {glow:'110,255,205',core:'#6ff5c8',tail:'185,255,232',p:['#ffffff','#c8fff0','#5ee8bd'],lc:[.4,1,.78]}];
const starCol=i=>STAR_COL[i|0]||STAR_COL[0];
function castStar(x,y){G.sp[0]=spellCd(0);G.cast=false;const ri=G.starR|0,R=STAR_RANK[ri]||STAR_RANK[0],n=(perk('s3')?5:perk('s2')?3:1)*(R.mul||1),r=perk('s2')?70:60,base=80*G.L.hpMul,dmg=base*R.dmg,sp=n>6?78:n>3?60:46,st=n>6?.07:n>3?.1:.14,t0=R.comet?.42:0;
  if(R.comet)G.projs.push({k:'star',comet:true,ci:ri,x0:x+70,y0:y-700,x1:x,y1:y,dmg:base*R.comet,r:r*1.5,t:0,dur:.55,h:0,x:x+70,y:y-700,px:x+70,py:y-700});
  for(let i=0;i<n;i++){const tx=x+(i?rand(-sp,sp):0),ty=y+(i?rand(-sp*.65,sp*.65):0);G.projs.push({k:'star',ci:ri,fire:R.fire||0,x0:tx+40,y0:ty-620,x1:tx,y1:ty,dmg,r,t:-t0-i*st,dur:.5,h:0,x:tx+40,y:ty-620,px:tx+40,py:ty-620})}
  if(perk('s3'))fx({k:'starfield',x,y,r:84,life:4,tick:0})}
function castOath(){if(!G.towers.length)return false;G.sp[1]=spellCd(1);SFX.oath();
  for(const t of G.towers.concat(heroesLive())){t.hp=Math.min(t.maxHp,t.hp+t.maxHp*(.5+.2*perk('s5')));t.ward=4.5+2*perk('s5');healSpark(t,10);fx({k:'ring',x:t.x,y:t.y-4,r0:8,r1:60,life:.6,col:'255,230,140',lw:5})}return true}

function useItem(id,x,y){if(id==='camp'&&!stakeSpot(x,y)){SFX.deny();return false}if(!G.sandbox){if(!plSpend(id))return false}   /* the acting player's supplies (0505-banners.js) */
  const cx=CAM.x+VW/(2*CAM.z),cy=CAM.y+H/(2*CAM.z);   /* the middle of what the player is looking at (stage units over the zoom: the view) */
  if(id==='oil'){G.cast=false;G.projs.push({k:'oil',x0:x+30,y0:y-380,x1:x,y1:y,dmg:70*G.L.hpMul,t:0,dur:.45,h:0,x:x+30,y:y-380,px:x+30,py:y-380})}
  else if(id==='charter'){G.boonT=25;SFX.coin();SFX.upgrade();UI.bump('pGold');UI.banner("Merchant's charter",'Every kill pays double for 25 seconds');for(let i=0;i<16;i++)part(cx+rand(-60,60),cy-20,rand(-60,60),rand(-200,-100),rand(.6,.9),3.4,'#f4c542','coin')}
  else if(id==='camp'){G.cast=false;plantStake(x,y)}
  return true}

/* ================= waves ================= */
function waveSummary(i){const w=G.waves[i];if(!w)return[];const m={};for(const g of w)m[g[0]]=(m[g[0]]||0)+g[1];return Object.keys(m).map(k=>[k,m[k]])}
function wavePaths(i){const w=G.waves[i],s={};if(w)for(const g of w){if(g[5]!=null)continue;if(g[4]<0)G.L.P.forEach((p,k)=>{if(!p.thin&&!p.lava&&!p.noRand)s[k]=1});else s[g[4]]=1}return s}
function startWave(){if(G.sandbox||G.spawning||G.wave>=G.waves.length-1||G.over)return;drumVolley();
  if(G.nextIn!=null&&G.wave>=0){const b=Math.ceil(G.nextIn*1.5);if(b>0){G.gold+=b;const en=G.L.entries[0];text('+'+b+' early',en.x,en.y-34,'#ffe08a',20);SFX.coin()}}
  G.wave++;G.moon=Night.isMoon(G.wave);G.nextIn=null;G.waveT=0;G.spawning=true;G.spawns=[];
  for(const g of G.waves[G.wave])for(let i=0;i<g[1];i++)G.spawns.push({t:g[3]+i*g[2],type:g[0],p:g[4],b:g[5],v:g[6]||null});   /* g[6]: the company's version, Veteran and so on (0490t-armies.js) */
  G.spawns.sort((a,b)=>a.t-b.t);SFX.wave();G.clean=!G.lostThis;G.lostThis=false;for(const t of G.towers)if(t.type==='farm'&&!t.dead&&t.buildT>=1)farmPay(t);
  const last=G.wave===G.waves.length-1;if(G.moon){SFX.toll();Night.tell('moon')}
  UI.banner(G.moon?(last?'The last moon':'Blood moon'):last?'Final wave':'Wave '+(G.wave+1),G.moon?'Everything that falls gets up. Burn them':last?(G.dead?'Everything the road ever buried':'Everything they have left'):'of '+G.waves.length);UI.onWave()}
function updWaves(dt){
  if(G.demo)demoTick(dt);
  G.waveT+=dt;
  spawnPlan();for(let i=0;i<G.spawns.length;){const s=G.spawns[i];if(s.t>G.waveT+PRE_MAX)break;if(s.t+s.sh-s.ld<=G.waveT){G.spawns.splice(i,1);SPAWN_V=s.v||null;try{spawn(s.type,s.p<0&&s.pr!=null?s.pr:s.p,s.b)}finally{SPAWN_V=null}}else i++}
  if(G.demo||G.sandbox)return;
  if(G.spawning&&!G.spawns.length&&!G.enemies.some(e=>e.pre)){G.spawning=false;if(G.wave<G.waves.length-1){G.nextIn=G.nextMax=24}}
  if(G.nextIn!=null&&G.wave>=0){G.nextIn-=dt;if(G.nextIn<=0){G.nextIn=null;startWave()}}
  /* won: nothing left walking, nothing left that is going to get up. If someone has just said their last words, the win screen waits for them */
  if(!G.over&&G.endT==null&&G.wave===G.waves.length-1&&!G.spawning&&!G.spawns.length&&!G.enemies.some(e=>!e.out)&&!G.corpses.length){G.endT=Math.max(1.6,4.3-(G.time-G.lastWords));G.won=true}
}

/* ================= frame update ================= */
function update(dt){
  G.time+=dt;if(G.shake>0)G.shake=Math.max(0,G.shake-dt*1.6);if(G.flash>0)G.flash=Math.max(0,G.flash-dt*2);if(G.boonT>0)G.boonT=Math.max(0,G.boonT-dt);
  if(G.hero)updHero(G.hero,dt);for(const u of G.troops.slice())updTroop(u,dt);if(G.engine)engineTick(G.engine,dt);for(const q of G.spots){if(q.cd>0)q.cd-=dt;else{const S=SPOT[q.kind];if(S.idle)S.idle(q,dt)}if(q.act>0)q.act-=dt;if(q.nudge>0)q.nudge-=dt}
  if(!G.over)updWaves(dt);
  for(const _p of(G.players||[])){if(!_p.sp)continue;for(let i=0;i<2;i++)if(_p.sp[i]>0)_p.sp[i]=Math.max(0,_p.sp[i]-dt)}
  for(const p of G.plots)if(p.rubble>0)p.rubble-=dt;
  for(const t of G.towers.slice())updTower(t,dt);
  for(const e of G.enemies)updEnemy(e,dt);
  for(let i=G.enemies.length-1;i>=0;i--){const e=G.enemies[i];if(e.dead&&(e.out?e.outDone:e.deadT>.5))G.enemies.splice(i,1)}
  DIE.tick(dt);
  for(let i=G.projs.length-1;i>=0;i--)if(!updProj(G.projs[i],dt))G.projs.splice(i,1);rollersTick(dt);
  if(G.dead)Night.update(dt);
  updFx(dt);
  if(G.endT!=null){G.endT-=dt;if(G.endT<=0){G.endT=null;UI.end(!!G.won&&!G.over);G.won=false}}
}
/* effects, particles and floating words; the reveal runs these by themselves while the battle is paused */
function updFx(dt){
  if(G.dead)Gore.age(dt);
  for(let i=G.fx.length-1;i>=0;i--){const f=G.fx[i];f.life-=dt;
    if(f.k==='fire'){f.tick-=dt;if(f.tick<=0){f.tick=.25;if(G.dead)Night.burn(f.x,f.y,f.r);for(const e of G.enemies){if(!e.dead&&!e.def.fly&&d2(e.x,e.y,f.x,f.y)<f.r*f.r){e.burnT=Math.max(e.burnT,.6);if(f.dps)plAs(f.owner,()=>hurt(e,f.dps*.25,'true',true,'fire'))}}}
      if(rand()<dt*26){const a=rand(TAU),q=rand(f.r);part(f.x+Math.cos(a)*q,f.y+Math.sin(a)*q*.6,rand(-8,8),rand(-60,-30),rand(.3,.6),rand(4,8),pick(f.cool?starCol(f.ci).p:['#ffb347','#ff7a2e','#ffe08a']),'dot')}}

    else if(f.k==='starfield'){f.tick-=dt;if(f.tick<=0){f.tick=.25;for(const e of G.enemies){if(!e.dead&&!e.def.fly&&d2(e.x,e.y,f.x,f.y)<f.r*f.r){e.slowF=Math.max(e.slowT>0?e.slowF:0,.4);e.slowT=Math.max(e.slowT,.5)}}}
      if(rand()<dt*14){const a=rand(TAU),q=rand(f.r);part(f.x+Math.cos(a)*q,f.y+Math.sin(a)*q*.6,0,rand(-40,-16),rand(.4,.8),rand(2,3.5),pick(['#ffffff','#dff6ff','#9fd8ff']),'star')}}
    else if(f.k==='quake')quakeStep(f,dt);
    else if(f.k==='swarm'){if(f.tick<=0){f.tick=.25;for(const e of f.tgts){if(e.dead)continue;plAs(f.owner,()=>hurt(e,f.dmg,'true',true));e.slowF=Math.max(e.slowT>0?e.slowF:0,.3);e.slowT=Math.max(e.slowT,.4)}}}
    if(f.life<=0)G.fx.splice(i,1)}
  for(let i=G.parts.length-1;i>=0;i--){const p=G.parts[i];p.life-=dt;if(p.life<=0){G.parts.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;
    if(p.k==='gib'||p.k==='bone'){p.vy+=560*dt;p.rot+=dt*10;if(p.vy>0&&p.y>=p.gy){Gore.land(p);p.life=0}}
    else if(p.k==='chunk'||p.k==='coin'){p.vy+=520*dt;p.rot+=dt*9}else if(p.k==='dot'){p.vy+=160*dt}else if(p.k==='ash'){p.vy-=14*dt;p.vx+=Math.sin(p.rot+p.life*7)*60*dt;p.vx*=.985;p.vy*=.985}else if(p.k==='drop'){p.vy+=620*dt}else if(p.k==='smoke'){p.vx*=.97;p.vy*=.97}}
  for(let i=G.texts.length-1;i>=0;i--){const t=G.texts[i];t.life-=dt;t.y-=28*dt;if(t.life<=0)G.texts.splice(i,1)}
}

/* ================= render ================= */
const ITEMS=[];
/* pictures. Chrome tessellates each outlined curve of the art on the CPU, one by one, and a crowded battle has about 2,500 shapes a frame: that, not the
   game logic, limits the frame rate. So below Ultra, anything drawn from many shapes is drawn into its own small canvas (o._pc) and that picture is
   stamped each frame where the thing now stands: towers, a boss and any enemy in a pose only an ability gives (sprLive; the rest are already sprites), the
   hero, soldiers, the engine, the road's features and the gateposts. A picture is redrawn TPS times a second by graphics level (Classic 20, Medium 30,
   High 60), at once when its look (key: level, form, Crown, world, facing...) or the zoom changes, and for a tower also as it fires.
   Ultra draws everything live every frame as the full-quality reference (Adreno GPUs draw live far better than Intel ones). A tower being built or popping,
   and the hero while selected, are live. Boxes (left, up, right, down from the thing's foot) are measured with room to spare.
   Pictures use willReadFrequently (a CPU canvas): Chrome draws small outlined shapes there two to three times faster than it tessellates them for the
   GPU, which then only has to stamp them */
const TPS=[20,30,60,0];
/* the pictures' pace follows the screen (on a 120 Hz screen, 9.2 ms of work just over one 8.3 ms refresh would halve the rate).
   base: the screen's refresh, the shortest median of 15 frames seen since the page opened (the title and the map are light, so they run at the screen's rate).
   When a frame's own work (kept as a moving average) no longer fits in 85% of it, the pictures are redrawn less often, down to PFLOOR a second
   (Classic 10, Medium 15, High 30); with room to spare they come back up to TPS. Enemies, arrows and the camera still move every frame.
   hz() hears every frame the screen shows, tick() only the frames drawn (Settings > Frame rate, FR in 04995-bench.js, may skip some),
   and a frame's budget is the time until the next drawn frame: 33 ms at 30 a second, 17 ms at 60, the screen's own at Max */
const PFLOOR=[10,15,30,0],PACE={k:1,w:0,base:1e9,iv:new Float32Array(15),n:0,
  hz(iv){if(iv>2&&iv<100){this.iv[this.n++%15]=iv;if(this.n>=15&&this.n%5===0){const m=Float32Array.from(this.iv).sort()[7];if(m<this.base)this.base=Math.max(6.5,m)}}},
  tick(work){const f=FR.fps(),b=Math.min(Math.max(this.base,f?1000/f:0),33.4)*.85;if(G.mode!=='play'&&G.mode!=='bench'||G.paused)return;this.w+=(Math.min(work,b*2)-this.w)*.08;   /* one long frame (a road being set up) counts as two budgets at most */if(this.w>b)this.k=Math.max(0,this.k-.02);else if(this.w<b*.65)this.k=Math.min(1,this.k+.005)}};
/* at Frame rate 30 (Save battery) the pictures keep to their floor too */
const picRate=()=>{const lv=GFX.lv|0,t=TPS[lv];return t?PFLOOR[lv]+(t-PFLOOR[lv])*(FR.fps()===30?0:PACE.k):0};
/* fn(c,o) draws o where it stands, as usual; the picture is drawn with o's foot at (L,T) and stamped on whole screen pixels, so it is as sharp as drawn live.
   dx moves the stamp (a tower shaking). Returns true when the picture was drawn again */
function stamp(c,o,box,key,force,fn,dx,slow){const rate=picRate()/(slow||1),kz=World.k*CAM.z,s=Math.min(kz,3);let P=o._pc,re=false;
  if(!P||Math.abs(P.s-s)>s*.02||P.key!==key||force||G.time-P.at>=1/rate||G.time<P.at){re=true;
    if(!P)P=o._pc={cv:document.createElement('canvas'),at:G.time-Math.random()/rate};
    const L=Math.ceil(box[0]*s),T=Math.ceil(box[1]*s),w=L+Math.ceil(box[2]*s),h=T+Math.ceil(box[3]*s),cv2=P.cv;if(cv2.width!==w||cv2.height!==h){cv2.width=w;cv2.height=h}
    const x=cv2.getContext('2d',{willReadFrequently:true});x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.clearRect(0,0,w,h);x.setTransform(s,0,0,s,L-o.x*s,T-o.y*s);fn(x,o);
    if(G.time-P.at>=1/rate||G.time<P.at)P.at=G.time;Object.assign(P,{s,L,T,w,h,key})}
  const f=kz/P.s;c.drawImage(P.cv,CAM.x+(Math.round((o.x-CAM.x)*kz)-P.L*f)/kz+(dx||0),CAM.y+(Math.round((o.y-CAM.y)*kz)-P.T*f)/kz,P.w/P.s,P.h/P.s);return re}
/* draw o live (Ultra, another canvas, or live asked for) or as its picture */
function pic(c,o,fn,box,key,live){if(live||c!==ctx||!picRate())fn(c,o);else stamp(c,o,box,key,false,fn,0)}
const towerPic=(x,t)=>{const sh=t.shakeT;t.shakeT=0;x.save();x.translate(t.x,t.y);towerBody(x,t);x.restore();t.shakeT=sh};
function renderTower(c,t){if(c!==ctx||!picRate()||t.buildT<1||t.pop>0){c.save();c.translate(t.x,t.y);towerBody(c,t);c.restore();return}
  const P=t._pc,shot=!!P&&(t.fire>(P.fire||0)+.25||t.q.drop>0);if(shot||!P)t._shotAt=G.time;   /* the Crusher's block falling is drawn every frame */
  if(stamp(c,t,[110,t.def.top[t.lvl-1]+130,110,50],t.lvl+(t.br||'')+(t.crown?'c':'')+(DEAD?'d':'')+(t.tal?t.tal.join(''):'')+(t.pw>0?'p':''),shot,towerPic,t.shakeT>0?Math.sin(G.time*95)*1.8:0,G.time-t._shotAt>1.5&&t.shakeT<=0&&!(t.burnT>0)&&!(t.q.lift<1)?3:1))t._pc.fire=t.fire}
function drawEnemy(c,e){if(c===ctx&&picRate()&&sprLive(e)){const b=e.def.boss;stamp(c,e,b?[175,215,175,50]:[115,165,115,40],e.type+(DEAD?'d':'l')+e.face+(e.toadT>0?'t':'')+(e.dead?'x':'')+(e.elite?'E':'')+(G.moon&&G.dead?'M':''),false,renderEnemy,0)}else renderEnemy(c,e)}
function towerBody(c,t){const l=t.lvl;c.save();let sx=1,sy=1;
  if(t.buildT<1){const b=ease.back(clamp(t.buildT,0,1));sy=Math.max(.02,b);sx=.7+.3*b}
  if(t.pop>0){const p=Math.sin(t.pop*Math.PI);sy*=1+p*.16;sx*=1-p*.07}
  if(t.fire>0&&t.type!=='kiln'&&t.type!=='obelisk'){sy*=1-t.fire*.045;sx*=1+t.fire*.03}
  if(t.shakeT>0)c.translate(Math.sin(G.time*95)*1.8,0);
  /* a standing tower's still parts come from their own pictures (tw_still in 0469-towerart.js): TWC names the look, TWS0 is the scale before the squash */
  const still=t.buildT>=1&&!(t.pop>0),lms=t.lms||1;if(still){TWC=t.type+'/'+l+'/'+(l>=3?t.br||'a':'')+'/'+(DEAD?1:0)+(t.plot.toll?'/'+t.plot.toll.a.toFixed(3):'')+(t.tal?'/'+t.tal.join(''):'');TWS0=Math.hypot(c.getTransform().a,c.getTransform().b)*lms;TWT=t.def.top[l-1]/lms}
  c.scale(sx,sy);if(lms!==1){c.save();c.scale(lms,lms)}   /* a road's landmark is drawn larger (0488-landmarks.js) */
  try{drawTower(c,t.type,l,{t:G.time+t.ph,fire:t.fire,aim:t.aim,tilt:t.tilt,br:t.br,a:t.plot.toll?t.plot.toll.a:undefined,broke:t.brokeT>0,duck:t.duckT>0,q:t.q,tal:t.tal,pw:t.pw})}finally{TWC=null;if(lms!==1)c.restore()}if(t.crown)drawCrown(c,t.def.top[l-1],G.time+t.ph);if(t.frozT>0||t.dazeT>0)drawTowerSpell(c,t);
  if(t.burnT>0){const tp=t.def.top[l-1];[[-13,-tp*.3],[11,-tp*.55],[0,-tp*.82]].slice(0,t.burnN).forEach((q,i)=>towerFlame(c,q[0],q[1],.9,G.time+t.ph,i))}
  if(t.fixT>0||t.scafT>0){const tp=t.def.top[l-1],hw=Math.sin(G.time*21);for(const x of[-34,34]){line(c,x,2,x,-tp*.82,OUT,5.5);line(c,x,2,x,-tp*.82,'#9a6a38',3.2)}for(const y of[-tp*.3,-tp*.64]){line(c,-37,y,37,y,OUT,5.5);line(c,-37,y,37,y,'#b57d47',3.2)}line(c,-34,-tp*.3,34,-tp*.64,'#7c5228',2);
    c.save();c.translate(24,-tp*.64-5);c.rotate(-.7+hw*.55);line(c,0,0,0,-15,OUT,4.6);line(c,0,0,0,-15,'#7c5228',2.6);rr(c,-7,-21,14,7,1.5);fs(c,'#cfd6e0',OUT,1.4);c.restore();
    if(t.fixT>0){c.strokeStyle='rgba(20,16,30,.8)';c.lineWidth=7;c.lineCap='round';c.beginPath();c.arc(0,-tp-24,9,0,TAU);c.stroke();c.strokeStyle='#a8ec7f';c.lineWidth=4;c.beginPath();c.arc(0,-tp-24,9,-Math.PI/2,-Math.PI/2+TAU*(1-t.fixT/t.fixMax));c.stroke()}}
  if(t.ward>0){const top=t.def.top[l-1],a=Math.min(1,t.ward)*(.5+.15*Math.sin(G.time*8));c.save();c.globalCompositeOperation='lighter';
    const g=c.createRadialGradient(0,-top*.45,top*.2,0,-top*.45,top*.75);g.addColorStop(0,'rgba(255,230,140,0)');g.addColorStop(.8,`rgba(255,230,140,${a*.5})`);g.addColorStop(1,'rgba(255,230,140,0)');c.fillStyle=g;ell(c,0,-top*.45,top*.62,top*.75);c.fill();c.restore();
    c.strokeStyle=`rgba(255,240,180,${a})`;c.lineWidth=2;ell(c,0,-top*.45,top*.52,top*.66);c.stroke()}
  c.restore()}
/* out in a side strip (a wide screen) the road's walkers fade in from the edge of sight instead of appearing on the spot */
let SHADE=false;
const edgeA=e=>{const m=e.def.r+30;return e.x<-OX?clamp(1+(e.x+OX)/m,0,1):e.x>FW+OX?clamp(1-(e.x-FW-OX)/m,0,1):1};
function renderEnemy(c,e){if(e.dead&&!e.out)return;   /* the dead are drawn by the death module (0486-death.js) */
  const D=e.def,fly=D.fly,ea=edgeA(e);if(ea<=.01)return;c.save();if(ea<1)c.globalAlpha=ea;
  if(!fly&&!D.swim&&(!e.dead||e.out)&&!SHADE){c.fillStyle='rgba(20,20,45,.24)';ell(c,e.x,e.y+1,D.r,D.r*.42);c.fill()}
  if(e.elite&&!e.dead&&!fly)eliteRing(c,e);
  c.translate(e.x,fly?e.y-46+Math.sin(e.t*3)*4:e.y-(e.tossT>0?Math.sin(Math.PI*(1-e.tossT/(e.tossM||.42)))*15:0)-(e.leapT>0?Math.sin(Math.PI*(1-e.leapT/.6))*30:0));
  let sx=1,sy=1,al=1;const age=e.age||0,sc=ES*(D.sc||1)*(e.elite?LATE.esc:1),ru=e.riseT>0?e.riseT/e.riseMax:0;
  if(e.dig>0&&!e.dead){c.fillStyle=G.dead?'#2a1c1c':'#4a3a2c';ell(c,0,2,D.r+6,(D.r+6)*.42);c.fill();c.beginPath();c.rect(-220,-340,440,341);c.clip();c.translate(0,e.dig*D.h*1.05)}
  if(ru>0){c.fillStyle='#231c22';ell(c,0,2,D.r+8,(D.r+8)*.42);c.fill();c.beginPath();c.rect(-110,-260,220,261);c.clip();c.translate(0,ru*ru*D.h*1.1);c.rotate(ru*.4*e.face)}
  if(age<.28){const u=age/.28;al=u;sx=sy=.55+.45*ease.back(u)}
  const hs=e.hitT>0?e.hitT/.12:0,k=ru>0?.5:e.atkT>0?1-e.atkT/(D.ranged&&e.state==='walk'?.45:.4):0,lunge=k>0&&!D.ranged&&!D.heal?Math.sin(k*Math.PI)*5:0,
    wa=e.state==='attack'||e.stunT>0?0:e.walk,wob=wa?Math.sin(e.walk*2)*.035:Math.sin(e.t*4)*.012;
  c.globalAlpha=al*ea;c.translate(e.face*lunge,0);c.scale(e.face*sc*sx*(1+hs*.14-wob),sc*sy*(1-hs*.1+wob));
  const art=e.toadT>0&&!e.dead?TOAD_ART:(G.dead?ZOMBIE_ART:ENEMY_ART)[e.type];SPR_ON=true;c.save();art(c,wa,k,e.t,e);c.restore();
  if(hs>0&&!e.dead){c.globalCompositeOperation='lighter';c.globalAlpha=hs*.6*ea;art(c,wa,k,e.t,e)}SPR_ON=false;
  c.restore();
  if(e.dead)return;
  if(e.elite)eliteMark(c,e);
  const hy=fly?e.y-46:e.y;
  if(e.stunT>0&&!(e.toadT>0)){if(e.frozen){c.fillStyle='rgba(185,235,255,.55)';c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=1.5;rr(c,e.x-D.r-3,hy-D.h-2,D.r*2+6,D.h+5,5);c.fill();c.stroke()}
    else for(let i=0;i<3;i++){const a=G.time*6+i*TAU/3;c.fillStyle='#ffe14d';poly(c,[e.x+Math.cos(a)*9,hy-D.h-5+Math.sin(a)*3-3,e.x+Math.cos(a)*9+2.4,hy-D.h-5+Math.sin(a)*3,e.x+Math.cos(a)*9,hy-D.h-2+Math.sin(a)*3,e.x+Math.cos(a)*9-2.4,hy-D.h-5+Math.sin(a)*3]);c.fill()}}
  if(e.zm&&e.zm<1&&!fly){c.fillStyle='rgba(60,40,24,.5)';ell(c,e.x,e.y+2,D.r+3,(D.r+3)*.4);c.fill()}
  if(e.slowT>0&&e.stunT<=0){c.fillStyle='rgba(150,225,255,.55)';ell(c,e.x,e.y+1,D.r+2,(D.r+2)*.42);c.fill()}
}
/* the battle's health bars are queued and drawn together: one fill for every backing and one per colour, instead of two fills a bar */
const BARQ=[];function barQ(x,y,w,f,boss){BARQ.push(x,y,w,f,boss?1:0)}
function rrp(c,x,y,w,h,r){r=Math.min(r,w/2,h/2);c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function barFlush(c){const q=BARQ;if(!q.length)return;c.beginPath();for(let i=0;i<q.length;i+=5)rrp(c,q[i]-q[i+2]/2-1.5,q[i+1]-1.5,q[i+2]+3,(q[i+4]?6:4)+3,2.5);c.fillStyle='rgba(20,16,30,.85)';c.fill();
  for(const b of[[.5,9,'#7bd24f'],[.25,.5,'#f4c542'],[-9,.25,'#e8574b']]){let any=false;c.beginPath();for(let i=0;i<q.length;i+=5){const f=q[i+3];if(f>b[0]&&f<=b[1]){any=true;rrp(c,q[i]-q[i+2]/2,q[i+1],Math.max(1,q[i+2]*f),q[i+4]?6:4,1.5)}}if(any){c.fillStyle=b[2];c.fill()}}q.length=0}
function bar(c,x,y,w,f,boss){const h=boss?6:4;c.fillStyle='rgba(20,16,30,.85)';rr(c,x-w/2-1.5,y-1.5,w+3,h+3,2.5);c.fill();c.fillStyle=f>.5?'#7bd24f':f>.25?'#f4c542':'#e8574b';rr(c,x-w/2,y,Math.max(1,w*f),h,1.5);c.fill()}
function render(){
  const c=ctx,k=World.k,t=G.time,L=G.L,z=CAM.z;c.setTransform(k*z,0,0,k*z,-CAM.x*k*z,-CAM.y*k*z);
  VB.x=CAM.x-40;VB.y=CAM.y-40;VB.w=VW/z+80;VB.h=H/z+80;
  if(G.shake>0&&!REDUCED)c.translate(rand(-1,1)*G.shake*9,rand(-1,1)*G.shake*9);
  const rv=G.rev,sw=rv?(x,y)=>{DEAD=rv.isDead(x,y)}:null;
  World.drawGround(c);if(rv&&rv.bg2){c.save();rv.path(c);c.clip();c.drawImage(rv.bg2,-rv.ox,0,FW+2*rv.ox,FH);c.restore()}
  World.ground(c,t);
  if(G.dead){if(rv&&rv.dawn&&!rv.done){c.save();rv.deadPath(c);c.clip();c.drawImage(Gore.cv,0,0,FW,FH);c.restore()}else c.drawImage(Gore.cv,0,0,FW,FH);Night.ground(c,t)}
  else if(L.id==='ash'&&!G.demo)omen(c,t);
  drawSpotsGround(c,t);DIE.ground(c,t);kitGroundLive(c,t);
  let th=TH(L);
  /* ground effects */
  for(const f of G.fx){if(f.k==='scorch'){c.fillStyle=`rgba(30,22,28,${.4*Math.min(1,f.life/2)})`;ell(c,f.x,f.y,f.r,f.r*.5);c.fill()}
    else if(f.k==='quake')drawQuake(c,f,t);else if(f.k==='smash')drawSmash(c,f);
    else if(f.k==='fire'){const a=Math.min(1,f.life);c.fillStyle=f.cool?`rgba(${starCol(f.ci).glow},${.3*a})`:`rgba(255,120,30,${.28*a})`;ell(c,f.x,f.y,f.r,f.r*.6);c.fill();c.fillStyle=f.cool?`rgba(235,248,255,${.34*a})`:`rgba(255,210,90,${.3*a})`;ell(c,f.x,f.y,f.r*.6,f.r*.36);c.fill()}
    else if(f.k==='starfield'||f.k==='starglow'){const a=Math.min(1,f.life)*(f.k==='starglow'?.5:.8+.2*Math.sin(t*5));c.fillStyle=`rgba(${f.ci?starCol(f.ci).glow:'160,215,255'},${.22*a})`;ell(c,f.x,f.y,f.r,f.r*.55);c.fill();c.fillStyle=`rgba(230,245,255,${.3*a})`;ell(c,f.x,f.y,f.r*.55,f.r*.3);c.fill();
      if(f.k==='starfield'){c.strokeStyle=`rgba(220,240,255,${.5*a})`;c.lineWidth=1.5;c.setLineDash([3,7]);c.lineDashOffset=-t*20;ell(c,f.x,f.y,f.r,f.r*.55);c.stroke();c.setLineDash([])}}
}
  /* build sites */
  for(const p of G.plots){if(p.toll)continue;   /* the stones are in the ground (plotBase) */
    if(!p.tower&&p.rubble<=0&&!G.demo){const hov=G.hover===p||(G.sel&&G.sel.plot===p),pu=.5+.5*Math.sin(t*3+p.x);c.strokeStyle=hov?'#fff':`rgba(255,255,255,${.45+.3*pu})`;c.lineWidth=hov?3.6:3;c.lineCap='round';c.beginPath();c.moveTo(p.x-7,p.y);c.lineTo(p.x+7,p.y);c.moveTo(p.x,p.y-5);c.lineTo(p.x,p.y+5);c.stroke();
      if(hov){c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=2;ell(c,p.x,p.y,34,15);c.stroke()}}}
  drawSpecialPlots(c,t);drawEngineFan(c,t);drawHordeGround(c,t);
  for(const f of G.fx)if(f.k==='ring'){const u=1-f.life/f.max,r=lerp(f.r0,f.r1,ease.out(u));c.strokeStyle=`rgba(${f.col},${(1-u)*.9})`;c.lineWidth=f.lw*(1-u*.5);ell(c,f.x,f.y,r,r*.62);c.stroke()}
  /* range preview */
  const pv=G.preview;if(pv){c.fillStyle='rgba(255,255,255,.1)';c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=2;c.setLineDash([9,7]);c.lineDashOffset=-t*14;c.beginPath();c.arc(pv.x,pv.y,pv.r,0,TAU);c.fill();c.stroke();c.setLineDash([]);
    if(pv.r2){c.strokeStyle='rgba(150,245,170,.8)';c.setLineDash([4,6]);c.beginPath();c.arc(pv.x,pv.y,pv.r2,0,TAU);c.stroke();c.setLineDash([])}}
  if(G.cast==='rally'&&G.sel&&G.sel.tower){const tw=G.sel.tower,s=rallySpot(tw,G.ptr.x,G.ptr.y);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=2;c.setLineDash([9,7]);c.lineDashOffset=-t*14;c.beginPath();c.arc(tw.x,tw.y,TS(tw,'range'),0,TAU);c.stroke();c.setLineDash([]);if(s){c.save();c.translate(s.x,s.y);c.globalAlpha=.75;drawRally(c,t,rallyCol(tw),true);c.restore()}}
  else if(G.cast==='perch'&&G.sel&&G.sel.tower){const tw=G.sel.tower,ok=!!perchSpot(tw,G.ptr.x,G.ptr.y),wr=TS(tw,'wr');c.strokeStyle='rgba(220,190,255,.6)';c.lineWidth=2;c.setLineDash([9,7]);c.lineDashOffset=-t*14;c.beginPath();c.arc(tw.x,tw.y,reach(tw),0,TAU);c.stroke();
     c.fillStyle=ok?'rgba(200,150,255,.12)':'rgba(255,80,60,.12)';c.strokeStyle=ok?'rgba(220,190,255,.9)':'rgba(255,120,110,.9)';c.beginPath();c.ellipse(G.ptr.x,G.ptr.y,wr,wr*.62,0,0,TAU);c.fill();c.stroke();c.setLineDash([])}
else if(G.cast==='engine'||G.cast==='drake'){}   /* the Dragon perch draws its own (0495m-market.js) */
  else if(G.cast==='heartaim'){c.fillStyle='rgba(255,140,40,.16)';c.strokeStyle='rgba(255,190,110,.95)';c.lineWidth=2.5;c.setLineDash([10,7]);c.lineDashOffset=-t*30;ell(c,G.ptr.x,G.ptr.y,HEART.splash,HEART.splash*.6);c.fill();c.stroke();c.setLineDash([])}
  else if(G.cast==='camp'){const s=stakeSpot(G.ptr.x,G.ptr.y),x=s?s.x:G.ptr.x,y=s?s.y:G.ptr.y;c.fillStyle=s?'rgba(255,220,120,.18)':'rgba(255,80,60,.15)';c.strokeStyle=s?'rgba(255,230,150,.95)':'rgba(255,120,110,.9)';c.lineWidth=2.5;c.setLineDash([8,6]);c.lineDashOffset=-t*30;ell(c,x,y,36,16);c.fill();c.stroke();c.setLineDash([]);
    if(s){c.save();c.translate(x,y);c.globalAlpha=.6;drawTower(c,'stake',1,{t,fire:0});c.restore()}}
  else if(G.cast&&G.cast!=='spA'&&G.cast!=='spB'){const st=G.cast==='star',big=G.cast==='oil'?.78:st?(perk('s2')?.95:.82):1;c.fillStyle=st?'rgba(150,210,255,.18)':'rgba(255,120,40,.2)';c.strokeStyle=st?'rgba(225,240,255,.95)':'rgba(255,220,150,.95)';c.lineWidth=2.5;c.setLineDash([10,7]);c.lineDashOffset=-t*30;ell(c,G.ptr.x,G.ptr.y,82*big,56*big);c.fill();c.stroke();c.setLineDash([])}
  /* the crowd's shadows, two fills for all of them (renderEnemy leaves its own out while SHADE is on) */
  c.beginPath();for(const e of G.enemies)if(e.def.fly&&(!e.dead||e.out)&&edgeA(e)>.5){c.moveTo(e.x+9,e.y+2);c.ellipse(e.x,e.y+2,9,4,0,0,TAU)}c.fillStyle='rgba(20,20,45,.2)';c.fill();
  c.beginPath();for(const e of G.enemies)if(!e.def.fly&&!e.def.swim&&!e.hid&&(!e.dead||e.out)&&edgeA(e)>.5){const r=e.def.r;c.moveTo(e.x+r,e.y+1);c.ellipse(e.x,e.y+1,r,r*.42,0,0,TAU)}c.fillStyle='rgba(20,20,45,.24)';c.fill();SHADE=true;
  /* depth-sorted things */
  ITEMS.length=0;
  for(const d of L.decor)ITEMS.push({y:d.y,k:0,o:d});if(World.ox)for(const d of marginDecor(L,World.ox))ITEMS.push({y:d.y,k:0,o:d});
  for(const p of G.plots)if(!p.tower){if(p.grave)ITEMS.push({y:p.y-1,k:7,o:p});else if(p.rubble>0)ITEMS.push({y:p.y-1,k:4,o:p})}
  for(const tw of G.towers)ITEMS.push({y:tw.y,k:1,o:tw});for(const f of G.fx)if(f.k==='spike')ITEMS.push({y:f.y,k:13,o:f});
  for(const e of G.enemies)if(!e.def.fly&&(!e.dead||e.out))ITEMS.push({y:e.y,k:2,o:e});for(const o of G.dying)ITEMS.push({y:o.y,k:14,o});
  for(const q of L.posts)ITEMS.push({y:q.y,k:3,o:q});
  for(const h of heroesLive())ITEMS.push({y:h.y,k:5,o:h});for(const u of G.troops)if(!u.dead)ITEMS.push({y:u.y,k:11,o:u});if(G.engine)ITEMS.push({y:G.engine.y+(G.engine.def.zy||8),k:9,o:G.engine});for(const rl of G.rollers)ITEMS.push({y:rl.y+2,k:10,o:rl});for(const tw of G.towers)if(tw.type==='muster'&&tw.q.rally)ITEMS.push({y:tw.q.rally.y,k:12,o:tw.q.rally,tw});
  for(const s of G.spots)if(SPOT[s.kind].stand)ITEMS.push({y:s.y,k:8,o:s});kitItems(ITEMS);
  if(rv)for(const a of rv.actors)ITEMS.push({y:a.y,k:6,o:a});
  ITEMS.sort((a,b)=>a.y-b.y);
  /* looking closer: what is out of sight is not drawn (things stand up to about 320 above their foot and 50 below it) */
  const cz=CAM.z>1.02||camPans(),vx0=CAM.x-130,vx1=CAM.x+VW/CAM.z+130,vy0=CAM.y-60,vy1=CAM.y+H/CAM.z+330,seen=o=>!cz||o.x>vx0&&o.x<vx1&&o.y>vy0&&o.y<vy1;
  for(const it of ITEMS){const o=it.o;if(it.k<3&&!seen(o))continue;if(sw)sw(o.x,o.y);
    if(it.k===6){Rev.actor(c,o);continue}if(it.k===14){DIE.draw(c,o);continue}if(it.k===15){o.draw(c,t);continue}
    if(it.k===9){pic(c,o,(x,E)=>drawEngine(x,E,t),o.def.box||[110,150,110,60],'e'+(DEAD?'d':'l'));continue}if(it.k===10){drawRoller(c,o);continue}if(it.k===11){pic(c,o,renderTroop,[75,95,75,25],'u'+o.kind+(DEAD?'d':'l')+o.face);continue}if(it.k===12){c.save();c.translate(o.x,o.y);drawRally(c,t,rallyCol(it.tw),G.cast==='rally'&&G.sel&&G.sel.tower===it.tw);c.restore();continue}
    if(it.k===8){pic(c,o,(x,s)=>drawSpot(x,s,t),[75,105,75,25],'s'+(DEAD?'d':'l'),o.nudge>0);continue}if(it.k===13){drawSpike(c,o,t);continue}
    if(it.k===7){if(DEAD){c.save();c.translate(o.x,o.y);drawGrave(c,t,o.grave.n,o.grave.ph);c.restore()}continue}
    if(it.k===0)World.drawDecor(c,o,t);else if(it.k===1)renderTower(c,o);else if(it.k===2){if(!o.hid)drawEnemy(c,o)}
    else if(it.k===3)pic(c,o,(x,q)=>{x.save();x.translate(q.x,q.y);drawGatepost(x,t+q.x);x.restore()},[60,150,60,30],'g'+(DEAD?'d':'l'));
    else if(it.k===5)pic(c,o,renderHero,[95,135,95,30],'h'+o.kind+(DEAD?'d':'l')+o.face,G.heroSel);
    else{c.save();c.translate(o.x,o.y);drawRubble(c,Math.min(1,o.rubble/2));c.restore()}}
  if(sw)DEAD=G.dead;
  for(const e of G.enemies)if(e.def.fly&&(!e.dead||e.out)&&seen(e))drawEnemy(c,e);
  drawHawks(c);
  SHADE=false;
  if(rv)Rev.over(c,t);
  /* projectiles */
  for(const p of G.projs){if(p.t<0)continue;const a=Math.atan2(p.y-p.py,p.x-p.px);
    if(p.k==='arrow'||p.k==='jav'||p.k==='rain'){c.save();c.translate(p.x,p.y);c.rotate(a);(p.rocket&&SHOT_ART.rocket||SHOT_ART.arrow)(c,p,G.dead);c.restore()}   /* the shots' look is in 0469-towerart.js (SHOT_ART) */
    else if(p.k==='potion'){const u=p.t/p.dur,sy=lerp(p.y0+40,p.y1+(p.tgt&&p.tgt.def.fly?46:p.tgt?p.tgt.def.h*.5:0),u);c.fillStyle='rgba(20,20,45,.18)';ell(c,p.x,sy,5,2);c.fill();c.save();c.translate(p.x,p.y);drawPotion(c,hexCol(p.tgt&&!p.tgt.dead?p.tgt.loomN|0:0),G.dead,p.rot);c.restore()}
    else if(p.k==='ice'||p.k==='rock'){const u=p.t/p.dur,sy=lerp(p.y0+40,p.y1+20,u);c.fillStyle='rgba(20,20,45,.22)';ell(c,p.x,sy,9,3.5);c.fill();if(p.k==='ice')drawIceRock(c,p.x,p.y,p.rot,G.dead);else{c.save();c.translate(p.x,p.y);c.scale(.55,.55);drawBoulder(c,0,0,p.rot,G.dead);c.restore()}}
    else if(p.k==='pbolt'){c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(p.y1-p.y0,p.x1-p.x0));drawPBolt(c,G.dead);c.restore()}
    else if(p.k==='boulder'){const u=p.t/p.dur,sy=lerp(p.y0+20,p.y1,u);c.fillStyle='rgba(20,20,45,.25)';ell(c,p.x,sy,12,5);c.fill();drawBoulder(c,p.x,p.y,p.rot||0,G.dead)}
    else if(p.k==='bomb'){const u=p.t/p.dur,sy=lerp(p.y0+20,p.y1,u);c.fillStyle='rgba(20,20,45,.2)';ell(c,p.x,sy,7,3);c.fill();c.save();c.translate(p.x,p.y);SHOT_ART.bomb(c,p,G.dead);c.restore()}
    else if(p.k==='oil'){glow(c,p.x,p.y-6,16,'255,170,60',.9);c.save();c.translate(p.x,p.y);c.rotate(p.t*7);rr(c,-6,-5,12,11,4);fs(c,'#b57d47');rr(c,-4,-9,8,5,1.5);fs(c,'#8c5c30',OUT,1.3);c.restore()}
    else if(p.k==='fball'){glow(c,p.x,p.y,20,'255,150,50',.95);c.fillStyle='#fff3c0';ell(c,p.x,p.y,4.5,4.5);c.fill()}
    else if(p.k==='pellet'){glow(c,p.x,p.y,9,p.glow,.7);ell(c,p.x,p.y,p.r,p.r);fs(c,p.col,OUT,1.1)}
    else if(p.k==='bolt'){c.save();c.translate(p.x,p.y);SHOT_ART.bolt(c,p,G.dead);c.restore()}
    else if(p.k==='star'){const cs=p.comet?1.9:1,SC=starCol(p.ci);glow(c,p.x,p.y,38*cs,SC.glow,.95);c.save();c.translate(p.x,p.y);c.scale(cs,cs);c.rotate(a);c.fillStyle=`rgba(${SC.tail},.72)`;poly(c,[-90,0,-6,-5,-6,5]);c.fill();c.rotate(-a+p.t*9);c.fillStyle='#fff';poly(c,[0,-13,3.2,-3.2,13,0,3.2,3.2,0,13,-3.2,3.2,-13,0,-3.2,-3.2]);c.fill();c.fillStyle=SC.core;ell(c,0,0,4,4);c.fill();c.restore()}
    else if(p.k==='meteor'){glow(c,p.x,p.y,40,'255,150,60',.9);c.save();c.translate(p.x,p.y);c.rotate(a);c.fillStyle='rgba(255,170,70,.75)';poly(c,[-70,0,-4,-11,-4,11]);c.fill();c.restore();ell(c,p.x,p.y,11,11);fs(c,'#4a2c24');c.fillStyle='#ffb347';ell(c,p.x-3,p.y-3,4,4);c.fill()}}
  /* particles. The round ones (sparks, dots, smoke: most of them) are gathered by colour and by how faded they are, in eight steps, and each group is one fill */
  const PB=PBAT;PB.clear();const pb=(col,u,x,y,r)=>{const k=col+'|'+Math.max(1,Math.round(u*8));let a=PB.get(k);if(!a)PB.set(k,a=[]);a.push(x,y,r)};
  for(const p of G.parts){const u=p.life/p.max;
    if(p.k==='smoke')pb(p.col,u,p.x,p.y,p.size*(1.6-u*.6));
    else if(p.k==='gib'){c.globalAlpha=1;c.save();c.translate(p.x,p.y);c.rotate(p.rot);ell(c,0,0,p.size,p.size*.62);fs(c,p.col,'#3a0709',1.2);c.fillStyle='rgba(255,160,150,.45)';ell(c,-p.size*.25,-p.size*.15,p.size*.35,p.size*.2);c.fill();c.restore()}
    else if(p.k==='bone'){c.globalAlpha=1;c.save();c.translate(p.x,p.y);c.rotate(p.rot);line(c,-p.size,0,p.size,0,OUT,3.4);line(c,-p.size,0,p.size,0,BONE,1.8);c.restore()}
    else if(p.k==='chunk'){c.globalAlpha=Math.min(1,u*2);c.save();c.translate(p.x,p.y);c.rotate(p.rot);c.fillStyle=p.col;c.fillRect(-p.size/2,-p.size/2,p.size,p.size);c.strokeStyle=OUT;c.lineWidth=1;c.strokeRect(-p.size/2,-p.size/2,p.size,p.size);c.restore()}
    else if(p.k==='coin'){c.globalAlpha=Math.min(1,u*3);const w=Math.abs(Math.cos(p.rot))*p.size+.6;ell(c,p.x,p.y,w,p.size);fs(c,p.col,'#7a5207',1.2)}
    else if(p.k==='star'){c.globalAlpha=u;c.fillStyle=p.col;const s=p.size*(.5+u);poly(c,[p.x,p.y-s,p.x+s*.3,p.y-s*.3,p.x+s,p.y,p.x+s*.3,p.y+s*.3,p.x,p.y+s,p.x-s*.3,p.y+s*.3,p.x-s,p.y,p.x-s*.3,p.y-s*.3]);c.fill()}
    else if(p.k==='plus'){c.globalAlpha=u;c.strokeStyle=p.col;c.lineWidth=2.2;c.lineCap='round';c.beginPath();c.moveTo(p.x-p.size,p.y);c.lineTo(p.x+p.size,p.y);c.moveTo(p.x,p.y-p.size);c.lineTo(p.x,p.y+p.size);c.stroke()}
    else pb(p.col,u,p.x,p.y,p.size*u)}
  for(const [k,a] of PB){const i=k.lastIndexOf('|');c.globalAlpha=+k.slice(i+1)/8;c.fillStyle=k.slice(0,i);c.beginPath();for(let j=0;j<a.length;j+=3){const r=Math.max(0,a[j+2]);c.moveTo(a[j]+r,a[j+1]);c.arc(a[j],a[j+1],r,0,TAU)}c.fill()}
  c.globalAlpha=1;
  for(const f of G.fx){const u=f.life/f.max;
    if(f.k==='bolt'){c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(f.pts[0],f.pts[1]);for(let i=2;i<f.pts.length;i+=2)c.lineTo(f.pts[i],f.pts[i+1]);c.strokeStyle=G.dead?`rgba(255,60,50,${u*.6})`:`rgba(120,200,255,${u*.6})`;c.lineWidth=7;c.stroke();c.strokeStyle=`rgba(255,255,255,${u})`;c.lineWidth=2.4;c.stroke()}
    else if(f.k==='beam'){c.lineCap='round';c.strokeStyle=`rgba(${f.col},${u*.5})`;c.lineWidth=6;c.beginPath();c.moveTo(f.x0,f.y0);c.lineTo(f.x1,f.y1);c.stroke();c.strokeStyle=`rgba(255,255,255,${u*.8})`;c.lineWidth=1.6;c.stroke()}
    else if(f.k==='fall'){c.save();c.globalAlpha=u;c.translate(f.x+Math.sin(u*46)*2.5,f.y+(1-u)*8);c.scale(1+(1-u)*.18,Math.max(.05,u));drawTower(c,f.type,f.lvl,{t:1,fire:0,br:f.br});c.restore()}
    else if(f.k==='flash')glow(c,f.x,f.y,f.r*(1.6-u*.6),f.cool?'190,235,255':'255,225,150',u)
    else if(f.k==='swarm'){for(const e of f.tgts){if(e.dead)continue;for(let i=0;i<5;i++){const a=t*9+i*1.26+f.ph,bx=e.x+Math.cos(a)*(9+i*2.2),by=aimY(e)+Math.sin(a*1.3+i)*7;if(G.dead){glow(c,bx,by,5,'150,255,100',.6);c.fillStyle='#120a0e';ell(c,bx,by,1.9,1.4);c.fill()}else{ell(c,bx,by,2.3,1.6);fs(c,'#ffd24d',OUT,1);line(c,bx-1.2,by-.2,bx+1.2,by-.2,'#2b2130',1)}}}}
    else if(f.k==='tongue'){c.lineCap='round';c.strokeStyle=OUT;c.lineWidth=7;c.beginPath();c.moveTo(f.x0,f.y0);c.lineTo(f.x1,f.y1);c.stroke();c.strokeStyle=f.col||'#f277a0';c.lineWidth=4;c.stroke();ell(c,f.x1,f.y1,4,4);fs(c,f.col||'#f277a0',OUT,1.2)}}
  const half=rv&&rv.dawn&&!rv.done;   /* the dawn: the night's sky and its ash only on the side the light has not reached */
  if(half){c.save();rv.deadPath(c);c.clip();World.sky(c,t);c.restore()}else World.sky(c,t);if(rv)Rev.sky(c,t);
  /* health bars */
  kitTop(c,t);
  for(const e of G.enemies)if(!e.dead&&!e.hid&&!e.dk&&e.hp<e.maxHp)barQ(e.x,(e.def.fly?e.y-46:e.y)-e.def.h*(e.elite?LATE.esc:1)-9,e.def.boss?56:clamp(e.def.r*2.2,18,34),e.hp/e.maxHp,e.def.boss);
  for(const tw of G.towers)if(tw.hp<tw.maxHp&&tw.buildT>=1)barQ(tw.x,tw.y-tw.def.top[tw.lvl-1]-10,44,tw.hp/tw.maxHp,true);
  barFlush(c);
  drawExtrasTop(c,t);drawHordeTop(c,t);if(G.dead)Night.hud(c,t);drawBossBar(c);
  /* floating words */
  c.textAlign='center';c.lineJoin='round';
  for(const x of G.texts){c.globalAlpha=Math.min(1,x.life*2);c.font=`800 ${x.size*(1+Math.max(0,x.life-.95)*3.5)|0}px "Alegreya Sans","PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif`;c.strokeStyle='rgba(20,16,30,.9)';c.lineWidth=4;c.strokeText(x.s,x.x,x.y);c.fillStyle=x.col;c.fillText(x.s,x.x,x.y)}
  c.globalAlpha=1;drawSay(c);
  if(half){c.save();rv.deadPath(c);c.clip();World.weather(c,t);c.restore()}else World.weather(c,t);
  /* where the next wave comes from */
  if(!G.demo&&!G.sandbox&&!G.spawning&&!G.over&&G.wave<G.waves.length-1){const ps=wavePaths(G.wave+1);
    L.entries.forEach((en,i)=>{if(!ps[i])return;const pu=(1+.07*Math.sin(t*5))*UIZ,hov=d2(G.ptr.x,G.ptr.y,en.x,en.y)<900*UIZ*UIZ;c.save();c.translate(en.x,en.y);c.scale(pu,pu);
      c.fillStyle='rgba(20,16,30,.35)';ell(c,0,4,25,25);c.fill();ell(c,0,0,24,24);fs(c,hov?'#e8574b':'#b7362c','#2b2130',2.5);
      if(G.nextIn!=null){c.strokeStyle='#ffe08a';c.lineWidth=4.5;c.lineCap='butt';c.beginPath();c.arc(0,0,24,-Math.PI/2,-Math.PI/2+TAU*(G.nextIn/G.nextMax));c.stroke()}
      drawSkull(c,0,-1,1.15);kitWaveSun(c,t);c.restore()})}
  kitScreen(c,t);
  if(G.flash>0){c.save();c.setTransform(k,0,0,k,0,0);const a=G.flash*.45,g=c.createRadialGradient(VW/2,H/2,H*.3,VW/2,H/2,H*.9);g.addColorStop(0,'rgba(220,40,30,0)');g.addColorStop(1,`rgba(220,40,30,${a})`);c.fillStyle=g;c.fillRect(-20,-20,VW+40,H+40);c.restore()}
}
