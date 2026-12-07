/* ================= ruins to repair, and a work of its own on every side stage =================
   - Every golden site (the five roads' towers, the Heart of the Mountain, the Lighthouse, and the nine works below) starts the battle as a ruin
     (plot.ruin = its tower's key). Tap it: one button, Repair, at the tower's build price; masons work on scaffolding for a few seconds (plot.fix), then
     it stands (buildTower on the plot). Lost or sold, it falls back into its ruin and can be repaired again. RUIN_ART[key](c,{t,D}) draws a ruin
     (0490l-worksart.js; drawRubble stands in for a missing one).
   - The side stages' works are towers with max 1 that stand only there (TOWERS[key].work): each acts by itself (TWIN_TICK) and has a power on a round
     button in its ring (WK[key].power, t.pwCd), aimed or not. The Sellswords' hall instead hires men, paid one by one (SELL). The Lighthouse instead
     gives a spell button while it stands: Signal the fleet (FLEET; the King's warship, drawWarship).
   Everything is hooked from here (wrapping globals); the only hooks elsewhere are a line in 05-ui.js (openBuild, openTower, the sandbox's Tools,
   the golden site's opening note) and the dark's extra lights in 0490e-sidekit.js (KIT.xlights). Names of this part start with wk/ru/WK/RU/SELL/FLEET. */
const RUIN_ART={},WK_ANCHOR={};
const wkS=(k,...a)=>{try{if(SFX[k])SFX[k](...a)}catch(e){}};

/* ---------- the works: where each stands, what it does ---------- */
const WK={
  keystone:{stage:'knock1',site:[1380,320],block:75,
    power:{name:'Seal the gates',cd:40,dur:8,text:'The rune gates close for 8 seconds. Whatever reaches a broken end waits on the brink, packed together, until they open again.'}},
  brazier:{stage:'knock2',site:[1480,580],block:85,light:300,
    power:{name:'Flare',cd:45,dur:8,text:'The fire roars up: every lamp in the halls is lit again, the whole hall is lit for 8 seconds, and everything within 300 is dazzled for a moment.'}},
  forge:{stage:'knock3',site:[1120,600],block:100,
    power:{name:'Reforge',cd:60,text:"A fallen tower of Gorrath's kin is forged again where it stood. If none has fallen, every kin tower is mended and shoots 40% faster for 12 seconds."}},
  sluice:{stage:'salt1',site:[1280,960],block:95,
    power:{name:'Open the sluice',cd:40,dur:12,text:'The sea floods the causeway for 10 seconds, tide or no tide: whoever is on it is knocked back and wades at half pace, and the rest go round by the dunes.'}},
  wrecklamp:{stage:'salt2',site:[1000,840],block:80,
    power:{name:'False light',cd:50,text:'The lamp blazes: the black ship coming in now, or else the next one that brings raiders, runs onto the rocks. Every raider aboard loses a third of their health and comes ashore dazed, and the wreck sinks.'}},
  archpost:{stage:'city1',site:[520,640],block:85,
    power:{name:'Volley',cd:30,aim:110,text:"The city's archers loose a volley wherever you choose. While the post stands, their own volleys no longer fall on your crews."}},
  sellhall:{stage:'city2',site:[1820,780],block:115,hire:true},
  trebuchet:{stage:'city3',site:[780,780],block:110,
    power:{name:'The great stone',cd:35,aim:95,text:'A great stone wherever you choose within its reach: it crushes everything there and stuns the rest, and it breaks siege engines twice as hard.'}}};
/* the Sellswords' hall: men paid one by one; they do not come back when they fall */
const SELL={max:6,kinds:{
  sellsword:{name:'Sellsword',cost:70,hp:520,armor:.4,dmg:44,rate:1,speed:85,block:2,text:'A Free Company blade with a two-handed sword: tougher than a knight, holds two at once and hits hard.'},
  xbow:{name:'Crossbowman',cost:55,hp:300,armor:.2,dmg:60,rate:1.6,speed:80,block:1,brange:230,text:'A Free Company crossbowman: heavy bolts at whatever comes within 230, flyers too. He holds one at his post.'}}};
/* Signal the fleet: the Lighthouse's spell while it stands */
const FLEET={cd:45,shots:8,r:115,dmg:70,splash:56,name:'Signal the fleet',short:'The fleet',text:"The light signals the King's warship off the shore: it fires a broadside of eight shots wherever you choose."};
/* the Lighthouse's beam: whatever it crosses is blinded 1.5 s (a boss 0.5) and stumbles on 35% slower for 2 s more, each at most once in 6 s. A turn
   takes 6 s, so a raider (about 5 s across its reach) is always swept. It leaves t.fire alone (that would squash the tower and flash its lamp) */
TOWERS.lighthouse.role='Its turning beam blinds whatever it crosses and shows it through the fog';
TOWERS.lighthouse.desc='The old light on its rock. The beam turns all night and day: whatever it crosses is blinded for a second and a half, stumbles on slowly, and can be seen through the fog. While it stands the King\'s warship lies off the shore.';
TOWERS.lighthouse.dmg=[30];
TWIN_TICK.lighthouse=(t,dt)=>{if(t.buildT<1)return;const q=t.q;q.ang=((q.ang==null?-.6:q.ang)+dt*1.05)%TAU;t.aim=q.ang;const r=reach(t),r2=r*r,a=q.ang;let n=0;
  for(const e of G.enemies){if(e.dead||e.pre||e.under)continue;const dx=e.x-t.x,dy=e.y-t.y,d=dx*dx+dy*dy;if(d>r2||d<30*30)continue;let da=Math.atan2(dy,dx)-a;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)>.15)continue;
    e.litT=5;if(G.time-(e.beamAt||-99)>6){e.beamAt=G.time;const T=e.def.boss?.5:1.5;e.stunT=Math.max(e.stunT,T);e.blindT=T;e.slowF=Math.max(e.slowF||0,.35);e.slowT=Math.max(e.slowT||0,2);hurt(e,TS(t,'dmg')*rally(t.x,t.y),'magic',true);n++;
      fx({k:'ring',x:e.x,y:aimY(e),r0:4,r1:26,life:.35,col:'255,246,200',lw:3})}}
  if(n&&G.time-(q.zap||-9)>1.2){q.zap=G.time;wkS('chime',2)}};
const RU_T={hide:5,lantern:5,obelisk:5,spire:5,font:5,lighthouse:7};
const ruTime=k=>RU_T[k]||6;
const RU_BOX={keystone:[44,140],brazier:[58,110],forge:[78,120],sluice:[80,105],wrecklamp:[50,150],archpost:[50,160],sellhall:[92,140],trebuchet:[80,140],lighthouse:[48,150]};

/* each side stage's golden site (its work's ruin), in the stage's own data */
for(const k in WK){const w=WK[k],L=typeof SIDE_BY!=='undefined'&&SIDE_BY[w.stage];if(!L)continue;L.special=[w.site[0],w.site[1],k];if(L.plots&&!L.plots.some(q=>q[2]===k))L.plots.push([w.site[0],w.site[1],k])}
/* no scenery where a work stands */
{const d0=decorBlock;decorBlock=(L,x,y,hw)=>d0(L,x,y,hw)||(!!L&&!!L.side&&!!L.special&&!!WK[L.special[2]]&&(()=>{const s=L.special,R=WK[s[2]].block+(hw||0);const dx=x-s[0],dy=y-s[1];return dx*dx/(R*R)+(dy>0?dy*dy/((95+(hw||0))*(95+(hw||0))):dy*dy/((R*1.3)*(R*1.3)))<1})())}

/* ---------- the works as towers (one level, only on their stage) ---------- */
const WK_T={
  keystone:{names:["The Warden's keystone"],role:'Binds the rune gates: whatever comes through is rune-struck',desc:'The stone that kept the clan stair. While it stands, every walker that comes out of a rune gate is slowed by 40% for 3 seconds. Its power seals the gates.',
    cost:[140],hp:[520],armor:[.25],range:[0],dmg:[0],rate:[0],top:[140],only:'The Broken Stair'},
  brazier:{names:['The clan brazier'],role:'A great fire no draft can blow out and nothing can drink',desc:'The clans kept this fire burning in the dark for a thousand years. It lights 300 all round it, always. Its power lights the whole hall.',
    cost:[130],hp:[480],armor:[.2],range:[300],dmg:[0],rate:[0],top:[120],only:'The Lamp Halls'},
  forge:{names:["Gorrath's forge"],role:"Mends Gorrath's kin, and forges a fallen one again",desc:"The kin's own forge. Every tower of Gorrath's kin within its reach mends a little every second, the only mending without masons. Its power forges a fallen kin tower again.",
    cost:[150],hp:[600],armor:[.3],range:[420],dmg:[0],rate:[0],top:[130],only:'The Door'},
  sluice:{names:['The sluice house'],role:'Floods the causeway when you choose',desc:'The old sluice gates between the salt pans and the sea. Open them and the sea runs over the causeway, tide or no tide.',
    cost:[120],hp:[500],armor:[.25],range:[0],dmg:[0],rate:[0],top:[115],only:'Saltmarsh'},
  wrecklamp:{names:["The wreckers' lamp"],role:'Dazzles raiders as they come ashore, and lures a black ship onto the rocks',desc:'The wreckers of the cove hung a false light here. While it stands, every raider who comes ashore within 650 of it is dazzled for a second. Its power wrecks a black ship: the one coming in now, or the next.',
    cost:[130],hp:[450],armor:[.2],range:[0],dmg:[0],rate:[0],top:[160],only:"Wreckers' Cove"},
  archpost:{names:["The wardens' post"],role:"Three of the city's archers, and the city's volleys where you choose",desc:"The wardens' watch tower. Three archers shoot from its gallery at whatever comes within 270, flyers too. Its power sends the city's volley where you choose.",
    cost:[140],hp:[560],armor:[.3],range:[270],dmg:[18],rate:[1.2],top:[165],only:'The Outer Wards'},
  sellhall:{names:["The sellswords' hall"],role:'Hire the Free Company, one man at a time',desc:'The Free Company drinks here between wars. Pay a man and he marches to your flag: sellswords hold the road, crossbowmen shoot. Six at most, and a man who falls is gone.',
    cost:[150],hp:[700],armor:[.3],range:[300],dmg:[0],rate:[0],top:[145],only:'The Burning Market'},
  trebuchet:{names:['The royal trebuchet'],role:'Hurls a stone at the siege engines every few seconds',desc:"The King's own engine inside the walls. Every 9 seconds it throws at a siege engine or a ram within 950, else at the thickest crowd near the gate. Its power throws a great stone where you choose.",
    cost:[170],hp:[650],armor:[.3],range:[950],dmg:[150],rate:[9],top:[150],only:"The King's Keep"}};
for(const k in WK_T)TOWERS[k]=Object.assign({up:[''],block:[0],max:1,work:true},WK_T[k]);
/* the works are stone and great timbers: high health, 10% more armor, and javelins and slung stones do 40% less to them (the Lighthouse too) */
const WK_HP={keystone:1400,brazier:1300,forge:1600,sluice:1400,wrecklamp:1500,archpost:1500,sellhall:1800,trebuchet:1600,lighthouse:1500};
for(const k in WK_HP)if(TOWERS[k]){TOWERS[k].hp=[WK_HP[k]];TOWERS[k].armor=[Math.min(.45,TOWERS[k].armor[0]+.1)]}
{const h0=hurtTower;hurtTower=function(t,amt,src,kind){if(t&&!t.hero&&(kind==='jav'||kind==='rock')&&(wkIs(t)||t.type==='lighthouse'))amt*=.6;return h0(t,amt,src,kind)}}
/* a plain stand-in for a work without its own picture (0490l-worksart.js) */
for(const k in WK_T)if(!TOWER_ART[k]){TOWER_ART[k]=DTOWER_ART[k]=function(c,l,st){const b=RU_BOX[k]||[44,120],w=b[0]*.8,h=TOWERS[k].top[0];shadow(c,w,12,1);rr(c,-w,-h*.7,w*2,h*.7,4);fs(c,'#b9ae98',OUT,2.4);poly(c,[-w-6,-h*.7,0,-h,w+6,-h*.7]);fs(c,'#8a3a3a',OUT,2.4);rr(c,-9,-26,18,26,3);fs(c,'#5a3a22',OUT,2)}}
const wkIs=t=>!!(t&&TOWERS[t.type]&&TOWERS[t.type].work);
const wkReady=t=>!!t&&!t.dead&&t.buildT>=1;
const wkOf=k=>G.towers&&G.towers.find(t=>t.type===k&&wkReady(t));

/* ---------- ruins: every golden site starts as one ---------- */
/* drawn as large as the standing tower: a road's landmark 1.35 (LMS), the Heart of the Mountain 2.05 (HEART.lms) */
const ruScale=p=>p.ruin==='font'&&G.L&&G.L.ring?HEART.lms:LM[p.ruin]?LMS:1;
/* half its width and its height, for the tap, the scaffolding and the ring on the ground */
const ruBox=p=>{const b=RU_BOX[p.ruin];if(b)return b;const s=ruScale(p);return[34*s,(TOWERS[p.ruin]?TOWERS[p.ruin].top[0]/(LM[p.ruin]?LMS:1):70)*s]};
const ruCost=p=>TOWERS[p.ruin].cost[0];
function ruSetup(){if(!G.plots)return;
  for(const p of G.plots){p.ruin=null;p.fix=null;if(p.special&&p.special!=='gate'&&!p.toll&&TOWERS[p.special]){p.ruin=p.special;p.ruA=1;p.ph=rand(9)}}
  G.wk={seal:0,flare:0,sluice:0,fleet:null,fleetCd:0,shells:[],vols:[],stones:[],kin:[],x:[],lure:null};
  /* Gorrath's kin stand from the start (0490e sideReset, inside setupLevel): remember where, so the forge can forge a fallen one again */
  for(const t of G.towers)if(t.ally)G.wk.kin.push({plot:t.plot,type:t.type,lvl:t.lvl})}
{const s0=setupLevel;setupLevel=function(i,demo,ti,sandbox,vis){s0(i,demo,ti,sandbox,vis);ruSetup()}}
/* the repair: paid at once, the masons need a few seconds (twice as long in a storm, as any repair) */
function ruRepair(p){const k=p.ruin;if(!k||p.tower||p.fix||G.over||barred(k))return false;const c=ruCost(p);if(G.gold<c)return false;G.gold-=c;if(UI.bump)UI.bump('pGold');
  p.fix={t:0,T:ruTime(k)*(G.mod&&G.mod.fix||1),cost:c,ham:0};G.stats.built++;masonSnd('build',p.x);
  const b=ruBox(p);for(let i=0;i<14;i++)part(p.x+rand(-b[0],b[0]),p.y-rand(0,b[1]*.6),rand(-40,40),rand(-60,-10),rand(.5,.9),rand(6,11),'rgba(215,200,170,.75)','smoke');
  kitTell('ruin',towerIcon(k,1,56),DEAD?'Raised from its ruin':'The masons are at work','A ruin takes a few seconds to repair and cannot be hurt meanwhile. If it is lost later it falls back into its ruin, and you can repair it again.');return true}
function ruDone(p){const k=p.ruin,c=p.fix?p.fix.cost:ruCost(p);p.fix=null;const t=buildTower(p,k,true);t.spent=c;t.buildT=1;t.pop=1;t.restored=true;
  const b=ruBox(p);fx({k:'ring',x:p.x,y:p.y-2,r0:12,r1:b[0]+60,life:.6,col:'255,224,138',lw:5});
  for(let i=0;i<22;i++)part(p.x+rand(-b[0],b[0]),p.y-rand(0,b[1]*.8),rand(-50,50),rand(-110,-30),rand(.6,1.1),rand(3,5),'#ffe08a','star');
  for(let i=0;i<14;i++)part(p.x+rand(-b[0]-10,b[0]+10),p.y+rand(-6,8),rand(-60,60),rand(-40,-5),rand(.6,1.1),rand(8,14),'rgba(215,200,170,.75)','smoke');
  text(DEAD?'Raised again':'Restored',p.x,p.y-b[1]-20,'#ffe08a',20);masonSnd('restored',p.x);if(wkIs(t)||k==='lighthouse')masonSnd('horn',p.x);G.shake=Math.max(G.shake,.15);
  if(k==='lighthouse')fleetCall();return t}
/* a tower that stood on a ruin's site falls back into its ruin (lost or sold); the rubble of a lost one is the ruin itself */
{const r0=removeTower;removeTower=function(t){r0(t);const p=t&&t.plot;if(p&&p.ruin&&!p.tower){p.ruA=0;p.rubble=0;p.fix=null;if(t.type==='lighthouse')fleetGone()}}}
/* every frame: the masons, the ruin coming back into sight */
function ruTick(dt){if(!G.plots)return;for(const p of G.plots){if(!p.ruin||p.tower)continue;if(p.ruA<1)p.ruA=Math.min(1,p.ruA+dt*.8);const F=p.fix;if(!F)continue;
  F.t+=dt;F.ham-=dt;const b=ruBox(p);if(F.ham<=0){F.ham=.34;masonSnd('tap',p.x);const x=p.x+rand(-b[0]*.8,b[0]*.8),y=p.y-rand(b[1]*.15,b[1]*.75);for(let i=0;i<3;i++)part(x,y,rand(-50,50),rand(-70,-20),.3,3,'#ffe08a','star');if(rand()<.5)part(x,y,rand(-20,20),rand(-30,-10),rand(.6,1),rand(6,10),'rgba(215,200,170,.6)','smoke')}
  if(F.t>=F.T)ruDone(p)}}

/* ---------- ruins: pictures ---------- */
const RU_HAM='<svg viewBox="0 0 30 30"><path d="M7 24l9-9" stroke="#2b2130" stroke-width="6" stroke-linecap="round"/><path d="M7 24l9-9" stroke="#b57d47" stroke-width="3" stroke-linecap="round"/><path d="M13 7l10 10-3.5 3.5-4.2-4.2-2.6.9-3.4-3.4.9-2.6z" fill="#cfd6e0" stroke="#2b2130" stroke-width="1.8" stroke-linejoin="round"/></svg>';
function ruDraw(c,p,t){const k=p.ruin,s=ruScale(p),A=RUIN_ART[k],b=ruBox(p),a=Math.min(1,p.ruA==null?1:p.ruA),hov=G.hover===p||(G.sel&&G.sel.plot===p);c.save();c.translate(p.x,p.y);if(a<1)c.globalAlpha=a;
  /* the site: a ring of gold on the ground while it is pointed at or chosen */
  if(hov){const w=b[0]+16;c.strokeStyle='rgba(255,224,138,.9)';c.lineWidth=2.6;c.setLineDash([8,6]);c.lineDashOffset=-t*16;ell(c,0,3,w,w*.4);c.stroke();c.setLineDash([])}
  c.save();c.scale(s,s);try{if(A)A(c,{t:t+(p.ph||0),D:!!DEAD});else{c.scale(1.7,1.7);drawRubble(c,1)}}catch(er){if(!ruDraw.err){ruDraw.err=1;console.error(er)}}c.restore();
  /* now and then a glint of gold runs over it: it can be made whole */
  if(!p.fix&&!G.demo){const u=((t+(p.ph||0)*.7)%5.2)/.7;if(u<1){const gx=Math.sin((p.ph||0)*3.1+Math.floor((t+(p.ph||0)*.7)/5.2))*b[0]*.55,gy=-b[1]*(.25+.3*Math.abs(Math.cos((p.ph||0)*2+Math.floor(t/5.2)))),r=7*Math.sin(u*Math.PI);
      c.save();c.globalCompositeOperation='lighter';glow(c,gx,gy,16,'255,214,120',.5*Math.sin(u*Math.PI));c.strokeStyle=`rgba(255,240,190,${.9*Math.sin(u*Math.PI)})`;c.lineWidth=1.6;c.beginPath();c.moveTo(gx-r,gy);c.lineTo(gx+r,gy);c.moveTo(gx,gy-r*1.4);c.lineTo(gx,gy+r*1.4);c.stroke();c.restore()}}
  if(p.fix)ruScaffold(c,p,t,b);
  c.restore()}
/* the masons' scaffolding over a ruin being repaired, two masons with hammers, and how far along the work is */
function ruScaffold(c,p,t,b){const F=p.fix,w=b[0]+8,h=Math.max(60,b[1]*.86),u=clamp(F.t/F.T,0,1),wood=DEAD?'#8c8576':'#9a6a38',plank=DEAD?'#a59c88':'#b57d47';c.save();c.lineCap='round';
  const lv=[-h*.32,-h*.66,-h*.98];
  for(const x of[-w,w,-w*.32,w*.32]){if(Math.abs(x)<w&&h<90)continue;line(c,x,3,x,lv[2]-6,OUT,5.5);line(c,x,3,x,lv[2]-6,wood,3.2)}
  for(const y of lv){line(c,-w-4,y,w+4,y,OUT,6);line(c,-w-4,y,w+4,y,plank,3.6)}
  line(c,-w,lv[0],w*.32,lv[1],OUT,3.6);line(c,-w,lv[0],w*.32,lv[1],wood,2);line(c,w,lv[1],-w*.32,lv[2],OUT,3.6);line(c,w,lv[1],-w*.32,lv[2],wood,2);
  /* a rope and bucket on a pulley at the top */
  const py=lv[2]-6;line(c,w*.66,py,w*.66,lv[0]+Math.sin(t*1.3)*6,'#c9a46a',1.4);rr(c,w*.66-5,lv[0]+Math.sin(t*1.3)*6,10,9,2);fs(c,'#7c5228',OUT,1.3);
  /* two masons: one on the middle plank, one on the ground */
  const mason=(x,y,f,ph)=>{c.save();c.translate(x,y);c.scale(f*.62,.62);const sw=Math.sin(t*18+ph);
    line(c,-3,-10,-3,0,OUT,5);line(c,3,-10,3,0,OUT,5);line(c,-3,-10,-3,0,'#5b4a3a',3);line(c,3,-10,3,0,'#5b4a3a',3);
    rr(c,-7,-28,14,19,3);fs(c,DEAD?'#5e5866':'#a5683a',OUT,1.6);ell(c,0,-33,6,6);fs(c,DEAD?'#d8d0bc':'#f0c9a0',OUT,1.5);c.beginPath();c.arc(0,-35,6.4,Math.PI,TAU);c.closePath();fs(c,DEAD?'#3a3440':'#6b4526',OUT,1.2);
    c.save();c.translate(6,-22);c.rotate(-1.1+sw*.9);line(c,0,0,0,-14,OUT,4.4);line(c,0,0,0,-14,'#7c5228',2.4);rr(c,-6,-19,12,6,1.5);fs(c,'#cfd6e0',OUT,1.3);c.restore();c.restore()};
  mason(-w*.55,lv[1]-2,1,0);mason(w*.7,4,-1,2.1);
  /* the work done: a ring filling over the scaffolding */
  const ry=lv[2]-22;c.strokeStyle='rgba(20,16,30,.8)';c.lineWidth=7;c.beginPath();c.arc(0,ry,10,0,TAU);c.stroke();c.strokeStyle='#a8ec7f';c.lineWidth=4;c.beginPath();c.arc(0,ry,10,-Math.PI/2,-Math.PI/2+TAU*u);c.stroke();
  c.restore()}
/* standing among the rest, sorted by its foot */
{const i0=kitItems;kitItems=function(I){i0(I);if(!G.plots||G.mode==='select')return;for(const p of G.plots){if(!p.ruin||p.tower)continue;if(typeof VB!=='undefined'&&VB&&(p.x+180<VB.x||p.x-180>VB.x+VB.w||p.y+60<VB.y||p.y-260>VB.y+VB.h))continue;
    I.push({y:p.y,k:15,o:{x:p.x,y:p.y,draw:(c,t)=>ruDraw(c,p,t)}})}}}
/* the golden ring and its rays are for a site to build on; a ruin shows itself */
{const d0=drawSpecialPlots;drawSpecialPlots=function(c,t){const hid=[];if(G.plots)for(const p of G.plots)if(p.ruin&&!p.tower&&p.special){hid.push([p,p.special]);p.special=null}try{d0(c,t)}finally{for(const q of hid)q[0].special=q[1]}}}
/* a ruin, and a wide work, can be tapped anywhere on them, not only at their foot */
{const p0=plotAt;plotAt=function(x,y){const p=p0(x,y);if(p)return p;if(!G.plots)return null;const z=Math.min(UIZ,1.25);for(const q of G.plots){if(!q.ruin||q.tower)continue;const b=ruBox(q);if(Math.abs(x-q.x)<b[0]*z+6&&y>q.y-b[1]&&y<q.y+16)return q}return null}}
{const t0=towerAt;towerAt=function(x,y){const t=t0(x,y);if(t)return t;if(!G.towers)return null;for(const o of G.towers){if(!wkIs(o)||o.dead)continue;const b=RU_BOX[o.type];if(b&&Math.abs(x-o.x)<b[0]&&y>o.y-o.def.top[0]&&y<o.y+14)return o}return null}}
/* the ring of a ruin: one button, Repair (05-ui.js openBuild calls this) */
function ruinMenu(plot,M){const k=plot.ruin,D=TOWERS[k],c=D.cost[0],F=plot.fix,hrt=k==='font'&&G.L&&G.L.ring,nm=hrt?(DEAD?'The Black Heart':'Heart of the Mountain'):NM(D,0);
  G.preview={x:plot.x,y:plot.y,r:typeof spReach==='function'?spReach(plot,k):0,r2:0};
  const ban=barred(k),pos=M.onRing(-90),b=M.option(pos[0],pos[1],`<i class="ruHam">${RU_HAM}</i>`,ban?'Barred':F?'Mending':M.price(c),0);b.prepend(towerIcon(k,1,52));if(F||ban)b.classList.add('off');else b.dataset.cost=c;b.setAttribute('aria-label',`Repair: ${nm}, ${c} gold`);
  const show=()=>{const can=G.gold>=c,sec=Math.round(ruTime(k)*(G.mod&&G.mod.fix||1));
    M.info.innerHTML=`<h3>${nm}</h3><div class="role">${F?'The masons are at work':'In ruins'}</div><p>${hrt?'Reaches the whole ring with a slow, heavy throw.':DWT(D.role)+'.'}</p><p>${TDESC(D)}</p><p class="aim">Repair: ${c} gold, ${sec} seconds of work.</p><p class="tip${F||!can||ban?' no':''}">${ban?'Not allowed under these rules':F?'The masons are at work':can?'Tap again to repair it':'Not enough gold yet'}</p>`;M.info.hidden=false};
  b.onclick=()=>{SFX.click();if(plot.fix||ban){M.nope(b);show();return}if(G.pick==='ruin'){if(ruRepair(plot))UI.closeMenu();else M.nope(b);return}G.pick='ruin';M.mark(b);show()};
  G.pick=null;show()}

/* ---------- the works at work (TWIN_TICK runs after the tower's own updTower: fire, repair, daze, the countdown t.cd) ---------- */
const wkAnc=(k,n,d)=>WK_ANCHOR[k]&&WK_ANCHOR[k][n]||d;
TWIN_TICK.keystone=(t,dt)=>{};
TWIN_TICK.brazier=(t,dt)=>{if(rand()<dt*(t.pw>0?30:6)){const f=wkAnc('brazier','fire',[0,-80]);part(t.x+f[0]+rand(-16,16),t.y+f[1]-rand(0,20),rand(-20,20),rand(-90,-40),rand(.4,.9),rand(2,3.4),pick(['#ffe07a','#ff9a3a','#ffd24d']),'dot')}};
TWIN_TICK.forge=(t,dt)=>{const q=t.q,R=reach(t),h0=q.ham||0;q.ham=(h0+dt*(t.pw>0?2.4:1.15))%1;
  if(q.ham<h0){const a=wkAnc('forge','anvil',[30,-28]);for(let i=0;i<6;i++)part(t.x+a[0],t.y+a[1],rand(-80,80),rand(-120,-30),rand(.2,.45),rand(2,3.4),pick(['#ffe07a','#ff9a3a','#fff4cf']),'dot');if(rand()<.25)wkS('clang')}
  for(const o of G.towers){if(!o.ally||o.dead||o.buildT<1||o.hp>=o.maxHp||d2(o.x,o.y,t.x,t.y)>R*R)continue;o.hp=Math.min(o.maxHp,o.hp+o.maxHp*.012*dt);if(rand()<dt*1.2)healSpark(o,1)}};
TWIN_TICK.sluice=(t,dt)=>{const q=t.q,on=G.wk&&G.wk.sluice>0;q.open=clamp((q.open||0)+(on?dt*1.4:-dt*.5),0,1);q.wheel=(q.wheel||0)+dt*(.3+(on&&q.open<1?2.6:0));
  if(q.open>.15&&rand()<dt*24*q.open){const m=wkAnc('sluice','mouth',[0,10]);part(t.x+m[0]+rand(-16,16),t.y+m[1]+rand(-4,6),rand(-40,40),rand(-90,-20),rand(.3,.6),rand(2.5,4.5),'rgba(235,250,255,.9)','dot')}};
TWIN_TICK.wrecklamp=(t,dt)=>{const s=wkWreckTarget(),l=wkAnc('wrecklamp','lamp',[20,-140]);t.aim=s?Math.atan2(s.y-90-(t.y+l[1]),s.x-(t.x+l[0])):-Math.PI/2+Math.sin(G.time*.5)*.6;
  if(G.wk.lure===t){t.pwT=Math.max(t.pwT||0,.3);if(s)wkWreck(t,s)}};
const WRECK_R=650;
TWIN_TICK.archpost=(t,dt)=>{if(t.cd>0)return;const R=reach(t),b=wkAnc('archpost','bow',[0,-130]),tg=findTarget(t.x,t.y+b[1]*.5,R,true,true,0,null,t);if(!tg){t.cd=.25;return}
  const n=t.q.arc=((t.q.arc||0)+1)%3,x0=t.x+b[0]+(n-1)*15,y0=t.y+b[1],y1=aimY(tg);t.cd=TS(t,'rate')/3;t.fire=1;t.aim=Math.atan2(y1-y0,tg.x-x0);
  G.projs.push({k:'arrow',x0,y0,x1:tg.x,y1,tgt:tg,dmg:TS(t,'dmg')*rally(t.x,t.y),crit:false,quiet:true,burn:false,t:0,dur:clamp(Math.hypot(tg.x-x0,y1-y0)/680,.12,.5),h:16,x:x0,y:y0,px:x0,py:y0});if(rand()<.35)SFX.shot('roost',t.x)};
TWIN_TICK.sellhall=(t,dt)=>{t.q.n=(t.q.troops||[]).filter(u=>!u.dead).length};
TWIN_TICK.trebuchet=(t,dt)=>{const q=t.q;if(q.arm==null)q.arm=0;
  if(q.throwT!=null){q.throwT+=dt;q.arm=clamp(q.throwT/.55,0,1);if(!q.loosed&&q.arm>=.75){q.loosed=true;wkTrebLoose(t)}if(q.throwT>=.8)q.throwT=null;return}
  /* winching the arm back down between throws (faster when the great stone waits) */
  if(q.arm>0){q.arm=Math.max(0,q.arm-dt/(q.big?.6:Math.max(1.5,TS(t,'rate')-2)));return}
  if(q.big){wkTrebThrow(t,q.big,true);q.big=null;return}
  if(t.cd>0)return;const tg=wkTrebTarget(t);if(!tg){t.cd=.5;return}wkTrebThrow(t,tg,false)};
/* the trebuchet's mark: a siege engine or a ram nearest the gate within reach, else the thickest crowd near the gate */
function wkTrebTarget(t){const R=reach(t),g=KIT.cgate;let best=null,bs=1e18;
  for(const e of G.enemies){if(e.dead||e.pre||e.under||e.def.fly||d2(e.x,e.y,t.x,t.y)>R*R)continue;if(!(e.def.ram||e.def.abil==='siegetower'))continue;const s=g?d2(e.x,e.y,g.x,g.y):-e.d;if(s<bs){bs=s;best=e}}
  if(best)return{x:best.x,y:best.y,e:best};let bn=2;for(const e of G.enemies){if(e.dead||e.pre||e.under||e.def.fly||d2(e.x,e.y,t.x,t.y)>R*R)continue;let n=0;for(const o of G.enemies)if(!o.dead&&!o.def.fly&&d2(o.x,o.y,e.x,e.y)<70*70)n++;if(n>bn||(n===bn&&best&&g&&d2(e.x,e.y,g.x,g.y)<d2(best.x,best.y,g.x,g.y))){bn=n;best=e}}
  return best?{x:best.x,y:best.y,e:best}:null}
function wkTrebThrow(t,tg,big){const q=t.q;q.throwT=0;q.loosed=false;q.tg=tg;q.isBig=big;q.face=tg.x<t.x-60?-1:1;t.cd=TS(t,'rate');t.fire=1;wkS('whoosh')}
function wkTrebLoose(t){const q=t.q,tg=q.tg;if(!tg)return;const r=wkAnc('trebuchet','release',[60,-150]),x0=t.x+r[0]*(q.face||1),y0=t.y+r[1];
  let x1=tg.x,y1=tg.y;if(tg.e&&!tg.e.dead){x1=tg.e.x;y1=tg.e.y}const D=Math.hypot(x1-x0,y1-y0),hm=G.L.hpMul||1;
  G.wk.stones.push({x0,y0,x1,y1,t:0,T:clamp(D/620,.8,1.8),h:120+D*.35,big:q.isBig,r:q.isBig?95:70,dmg:(q.isBig?300:110)*hm,spin:rand(TAU)})}
function wkStoneLand(s){const hm=G.L.hpMul||1;G.shake=Math.max(G.shake,s.big?.5:.3);wkS('thump');wkS('boom');fx({k:'smash',x:s.x1,y:s.y1,r:s.r+10,life:2,seed:rand(99),D:!!DEAD});
  fx({k:'ring',x:s.x1,y:s.y1,r0:12,r1:s.r+20,life:.45,col:'230,210,170',lw:6});
  for(let k=0;k<16;k++){const a=rand(TAU),v=rand(50,170);part(s.x1,s.y1-6,Math.cos(a)*v,Math.sin(a)*v*.6-70,rand(.4,.9),rand(3,7),pick(['#9a8f80','#c9bba0','#6d6458']),k%2?'dot':'chunk')}
  for(const e of G.enemies){if(e.dead||e.pre||e.under||e.def.fly||d2(e.x,e.y,s.x1,s.y1)>s.r*s.r)continue;const eng=e.def.ram||e.def.abil==='siegetower';hurt(e,s.dmg*(eng?2:1),'phys',0,'blast');if(!e.dead&&s.big)e.stunT=Math.max(e.stunT,e.def.boss?.5:1.5)}
  if(s.big)text('Crushed',s.x1,s.y1-60,'#ffe08a',18)}

/* ---------- powers ---------- */
function wkPower(t,x,y){const W=WK[t.type];if(!W||!W.power||t.pwCd>0||!wkReady(t)||G.over)return false;let ok=false;
  try{ok=t.type==='keystone'?wkSeal(t):t.type==='brazier'?wkFlare(t):t.type==='forge'?wkReforge(t):t.type==='sluice'?wkSluice(t):t.type==='wrecklamp'?wkFalseLight(t):t.type==='archpost'?wkVolley(t,x,y):t.type==='trebuchet'?wkTrebBig(t,x,y):false}catch(er){console.error(er);ok=false}
  if(!ok)return false;t.pwCd=G.sandbox?Math.min(5,W.power.cd):W.power.cd;t.pwT=W.power.dur||1.2;t.fire=1;return true}
const wkNone=(t,s)=>{text(s,t.x,t.y-t.def.top[0]-14,'#ff9b8c',15);return false};
/* the keystone: the rune gates shut; whatever reaches a broken end waits there */
function wkSeal(t){const L=G.L;if(!L.chain||!L.runes)return wkNone(t,'No rune gates here');G.wk.seal=WK.keystone.power.dur;wkS('chime',2);wkS('boom');G.shake=Math.max(G.shake,.25);
  for(const r of L.runes)for(const q of[r.a,r.b]){fx({k:'ring',x:q.x,y:q.y,r0:90,r1:10,life:.5,col:'255,120,170',lw:6});for(let i=0;i<8;i++)part(q.x+rand(-30,30),q.y-rand(0,40),rand(-40,40),rand(-70,-20),rand(.4,.8),rand(2.5,4),'#ffc2e0','star')}
  const r=L.runes[0];text('The gates are sealed',r.a.x,r.a.y-90,'#ffb3d6',20);kitTell('seal',towerIcon('keystone',1,56),'The gates are sealed','For a while nothing passes a rune gate: whatever reaches a broken end waits on the brink, packed together. A good moment for fire and stones.');return true}
/* hold walkers at the broken ends while the gates are sealed: each takes its place in the queue */
function wkSealQueue(){const L=G.L;for(const c of L.chain||[]){const p=L.P[c[0]],stop=p.len-LEAK-10,q=G.enemies.filter(e=>e.path===p&&!e.dead&&!e.pre&&!e.thru&&e.d>stop-320).sort((a,b)=>b.d-a.d);
    q.forEach((e,i)=>{e.sealStop=stop-Math.min(i,12)*13})}}
/* the brazier: every lamp lit, the whole hall lit for a while, the nearest dazzled */
function wkFlare(t){const R=WK.brazier.light;G.wk.flare=WK.brazier.power.dur;for(const l of KIT.lamps||[]){l.lit=true;l.fuel=1;l.flash=1;l.warnT=0}
  for(const e of G.enemies){if(e.dead||e.pre||d2(e.x,e.y,t.x,t.y)>R*R)continue;e.stunT=Math.max(e.stunT,e.def.boss?.4:1.2);part(e.x,aimY(e),0,-30,.5,4,'#fff4cf','star')}
  const f=wkAnc('brazier','fire',[0,-80]);fx({k:'flash',x:t.x+f[0],y:t.y+f[1],r:160,life:.35});fx({k:'ring',x:t.x,y:t.y,r0:20,r1:R,life:.7,col:'255,214,120',lw:7});wkS('star');wkS('boom');G.shake=Math.max(G.shake,.2);
  text('The halls are lit',t.x,t.y-t.def.top[0]-24,'#ffe08a',20);return true}
/* the forge: a fallen kin tower forged again, or every kin tower mended and red-hot */
function wkReforge(t){const W=G.wk,fall=W.kin.filter(k=>!k.plot.tower||!k.plot.tower.ally).filter(k=>!k.plot.tower);
  if(fall.length){const k=fall.sort((a,b)=>d2(a.plot.x,a.plot.y,t.x,t.y)-d2(b.plot.x,b.plot.y,t.x,t.y))[0],n=buildTower(k.plot,k.type,true);for(let l=1;l<k.lvl;l++)upgradeTower(n,true);n.ally=true;n.spent=0;n.buildT=1;n.pop=1;
    fx({k:'ring',x:n.x,y:n.y-4,r0:10,r1:90,life:.6,col:'255,170,90',lw:6});for(let i=0;i<26;i++)part(n.x+rand(-26,26),n.y-rand(0,60),rand(-60,60),rand(-130,-40),rand(.5,1),rand(2.5,4),pick(['#ffe07a','#ff9a3a']),'dot');
    text('Forged again',n.x,n.y-n.def.top[n.lvl-1]-16,'#ffcf8a',20);wkS('clang');wkS('upgrade');return true}
  const kin=G.towers.filter(o=>o.ally&&!o.dead);if(!kin.length)return wkNone(t,"None of Gorrath's kin stand");
  for(const o of kin){o.hp=o.maxHp;o.forgeT=12;healSpark(o,6);fx({k:'ring',x:o.x,y:o.y-4,r0:8,r1:60,life:.5,col:'255,170,90',lw:4})}text('Red-hot',t.x,t.y-t.def.top[0]-20,'#ffcf8a',20);wkS('clang');wkS('upgrade');return true}
/* the sluice house: open the sluice and flood the causeway */
/* the sea comes in at the tide's own pace; the surge that knocks walkers back comes when the water reaches the causeway (G.wk.surge, wkSurge in wkTick).
   12 s open, so the causeway stays drowned about 10 */
function wkSluice(t){const L=G.L;if(!L.tide)return wkNone(t,'No causeway here');G.wk.sluice=WK.sluice.power.dur;KIT.tideOn=true;G.wk.surge=true;
  wkS('squelch');wkS('boom');G.shake=Math.max(G.shake,.25);text('The sluice gates open',t.x,t.y-t.def.top[0]-24,'#bff0ff',20);
  kitTell('sluice',towerIcon('sluice',1,56),'The sluice is open','For a while the sea runs over the causeway: whoever is on it wades at half pace, and the rest go round by the dunes.');return true}
function wkSurge(){const L=G.L;if(!L||!L.tide)return;const p=L.P[L.tide.path];for(const e of G.enemies){if(e.dead||e.pre||e.def.fly||e.path!==p||e.d<L.tide.d0||e.d>L.tide.d1)continue;e.stunT=Math.max(e.stunT,1);if(e.state==='walk'){e.d=Math.max(2,e.d-50);place(e)}hurt(e,30*eggK(),'true',0,'ice')}
  wkS('squelch');G.shake=Math.max(G.shake,.15)}
/* the wreckers' lamp: the black ship with most aboard (still coming in, or landing) runs onto the rocks */
function wkWreckTarget(){let best=null,bn=0;for(const s of KIT.ships||[]){if(s.wreck||!(s.st==='in'||s.st==='moor'||s.st==='land'))continue;const n=s.q.filter(e=>!e.dead).length;if(n>bn){bn=n;best=s}}return best}
function wkFalseLight(t){const s=wkWreckTarget();if(!s){G.wk.lure=t;text('The lamp waits for the next ship',t.x,t.y-t.def.top[0]-24,'#ffcf8a',18);wkS('chime',1);
    kitTell('lure',towerIcon('wrecklamp',1,56),'The false light is lit','No black ship is coming in yet. The lamp burns on and the next ship that brings raiders runs onto the rocks.');return true}
  return wkWreck(t,s)}
function wkWreck(t,s){G.wk.lure=null;s.wreck=true;s.wreckT=0;let n=0;
  for(const e of s.q){if(e.dead)continue;e.wreckDaze=true;n++}   /* aboard nothing can touch them (hurt skips e.pre): the rocks hurt them as they come ashore */
  wkS('crumble');wkS('boom');G.shake=Math.max(G.shake,.3);text('Onto the rocks!',s.x,s.y-200,'#ffcf8a',22);
  for(let i=0;i<24;i++)part(s.x+rand(-150,150),s.y-rand(10,60),rand(-80,80),rand(-160,-40),rand(.5,1),rand(3,6),pick(['#7a5a3a','#5a3a22','#e6f6ff']),i%3?'chunk':'dot');
  kitTell('wreck',towerIcon('wrecklamp',1,56),'Onto the rocks','The false light brings a black ship onto the rocks: the raiders still aboard are hurt and come ashore dazed, and the wreck goes down once they are off.');return true}
/* the wardens' post: a volley wherever it is aimed (no crews are hurt by it) */
function wkVolley(t,x,y){const b=wkAnc('archpost','bow',[0,-130]);G.wk.vols.push({x,y,sx:t.x+b[0],sy:t.y+b[1],t:-.55,r:WK.archpost.power.aim,seed:(x*7+y*13)|0});t.q.vol=1;wkS('arrow');return true}
function wkVolLand(v){const hm=G.L.hpMul||1;wkS('arrow');for(const e of G.enemies){if(e.dead||e.pre||e.under||d2(e.x,e.y,v.x,v.y)>v.r*v.r)continue;hurt(e,70*hm,'phys',0,'arrow');if(!e.dead){e.slowF=Math.max(e.slowF,.3);e.slowT=Math.max(e.slowT,2)}part(e.x,aimY(e),rand(-30,30),rand(-60,-20),.3,3,'#fff','star')}}
/* the trebuchet's great stone: where it is aimed, within reach */
function wkTrebBig(t,x,y){const R=reach(t);if(d2(x,y,t.x,t.y)>R*R){text('Out of reach',x,y-10,'#ff9b8c',16);return false}t.q.big={x,y,e:null};text('A great stone!',t.x,t.y-t.def.top[0]-24,'#ffe08a',18);return true}

/* ---------- the Sellswords' hall: hiring ---------- */
const sellMen=t=>(t.q.troops||[]).filter(u=>!u.dead);
function sellHire(t,kind){const K=SELL.kinds[kind];if(!K||!wkReady(t))return false;const men=t.q.troops||(t.q.troops=[]);if(men.length>=SELL.max||G.gold<K.cost)return false;
  G.gold-=K.cost;if(UI.bump)UI.bump('pGold');if(!t.q.rally)t.q.rally=rallyDefault(t);const used=new Set(men.map(u=>u.i));let i=0;while(used.has(i))i++;
  const u={troop:true,hero:true,type:'troop',kind,sell:true,home:t,i,def:{top:[kind==='xbow'?46:50],armor:[K.armor],short:'',respawn:1e9,dmg:K.dmg,rate:K.rate,speed:K.speed,block:K.block,range:0,brange:K.brange||0},lvl:1,br:null,
    shot:kind==='xbow'?{aim:0,draw:0,shot:0,volley:false}:null,x:t.x,y:t.y+6,tx:0,ty:0,hp:K.hp,maxHp:K.hp,dead:true,downT:0,buildT:1,ward:0,lastHit:-99,slots:new Array(K.block).fill(null),plot:{anchors:[]},moving:false,cd:rand(.5),atkT:0,walk:rand(TAU),face:1,shakeT:0,hunt:null,fresh:false,silent:true};
  men.push(u);G.troops.push(u);troopOut(u);const d=wkAnc('sellhall','door',[0,-2]);u.x=t.x+d[0]+rand(-4,4);u.y=t.y+d[1]+6;t.fire=1;wkS('coin');wkS('tap');
  text('Hired',t.x,t.y-t.def.top[0]-14,'#ffe08a',16);kitTell('sell',sellIcon(kind,56),'The Free Company','Each man is paid once, when he is hired, and marches to the flag. Six at most. A man who falls is gone: hire another. Tap the hall, then the flag, to move them.');return true}
/* a hired man who falls is gone for good: his place in the company is free again */
{const h0=heroDown;heroDown=function(h){if(h&&h.sell){h0(h);const t=h.home;troopGone(h);if(t&&t.q.troops){const i=t.q.troops.indexOf(h);if(i>=0)t.q.troops.splice(i,1)}return}return h0(h)}}
/* the crossbowman fights with the Rangers' code (his own picture) */
{const u0=updTroop;updTroop=function(u,dt){if(u.kind==='xbow'){u.kind='ranger';try{u0(u,dt)}finally{u.kind='xbow'}return}return u0(u,dt)}}
if(!TROOP_ART.sellsword)TROOP_ART.sellsword=TROOP_ART.knight;if(!TROOP_ART.xbow)TROOP_ART.xbow=TROOP_ART.ranger;
if(!DTROOP_ART.sellsword)DTROOP_ART.sellsword=DTROOP_ART.knight;if(!DTROOP_ART.xbow)DTROOP_ART.xbow=DTROOP_ART.ranger;
function sellIcon(kind,size){const S=size||52,cv2=document.createElement('canvas');cv2.width=cv2.height=S*2;const c=cv2.getContext('2d');c.scale(S*2/52,S*2/52);c.translate(26,46);c.scale(.9,.9);c.lineJoin='round';c.lineCap='round';
  try{TROOP_ART[kind](c,0,0,0,{aim:-.2,draw:1,shot:0,volley:false})}catch(e){}cv2.style.width=cv2.style.height=S+'px';return cv2}

/* ---------- Signal the fleet: the King's warship off the Lighthouse's shore ---------- */
const fleetLH=()=>G.towers&&G.towers.find(t=>t.type==='lighthouse'&&wkReady(t));
function fleetCall(){const L=G.L;if(!L||!L.sea||G.mode==='select')return;let f=G.wk.fleet;if(f&&f.st!=='out')return;const lh=fleetLH(),xs=clamp(lh?lh.x:FW/2,280,FW-280),y=(L.sea.y||FH-120)+140,x0=FW+OX+380;
  f=G.wk.fleet={st:'in',x:x0,x0,xs,y,f:-1,t:0,k:0,T:clamp(Math.abs(x0-xs)/170,3,9),sail:1,guns:[0,0,0,0,0,0,0,0],smoke:0,salvo:null,ph:rand(9),sig:0};
  if(!G.demo&&G.mode!=='bench'&&!G.sandbox)text("The King's fleet answers the light",lh?lh.x:xs,(lh?lh.y:y)-190,'#cfe8ff',20)}
function fleetGone(){const f=G.wk&&G.wk.fleet;if(!f||f.st==='out')return;f.st='out';f.t=0;f.k=0;f.x0b=f.x;f.x1=f.x<FW/2?-OX-380:FW+OX+380;f.f=f.x1<f.x?-1:1;f.salvo=null}
const fleetReady=()=>{const f=G.wk&&G.wk.fleet;return!!f&&f.st==='moor'&&!f.salvo&&!!fleetLH()&&(G.wk.fleetCd||0)<=0};
function fleetFire(x,y){if(!fleetReady())return false;const f=G.wk.fleet,lh=fleetLH();G.wk.fleetCd=G.sandbox?3:FLEET.cd;f.salvo={t:0,x,y,n:0};if(lh){lh.q.sig=1.4;lh.fire=1}wkS('horn');return true}
function fleetTick(dt){const f=G.wk.fleet;if(G.wk.fleetCd>0)G.wk.fleetCd-=dt;
  const lh=fleetLH();if(lh&&lh.q.sig>0)lh.q.sig-=dt;if(lh&&(!f||f.st==='out'))fleetCall();if(!G.wk.fleet)return;const F=G.wk.fleet;F.t+=dt;
  if(F.st==='in'){F.k=Math.min(1,F.k+dt/F.T);const e=1-(1-F.k)*(1-F.k);F.x=lerp(F.x0,F.xs,e);F.sail=clamp((1-F.k)/.25,0,1);if(F.k>=1){F.st='moor';F.t=0;F.auto=4;wkS('squelch');kitTell('fleet',towerIcon('lighthouse',1,56),"The King's warship","While the Lighthouse stands, the King's warship lies off the shore and fires at the thickest crowd it can reach every 10 seconds. Tap The fleet, then a spot, and it fires a broadside of eight there.")}}
  else if(F.st==='out'){F.k=Math.min(1,F.k+dt/6);F.x=lerp(F.x0b,F.x1,F.k*F.k);F.sail=Math.min(1,F.k*4);if(F.k>=1)G.wk.fleet=null;return}
  for(let i=0;i<8;i++)if(F.guns[i]>0)F.guns[i]=Math.max(0,F.guns[i]-dt*2.2);F.smoke=Math.max(0,F.smoke-dt*.12);
  if(F.st==='moor'&&!F.salvo&&fleetLH()){F.auto=(F.auto==null?4:F.auto)-dt;if(F.auto<=0){F.auto=1;let best=null,bn=0;for(const e of G.enemies){if(e.dead||e.pre||e.under||e.def.fly||d2(e.x,e.y,F.x,F.y)>1050*1050)continue;let n=0;for(const o of G.enemies)if(!o.dead&&!o.def.fly&&d2(o.x,o.y,e.x,e.y)<70*70)n++;if(n>bn){bn=n;best=e}}
      if(best){F.auto=10;const i=(rand()*8)|0,g=(WK_ANCHOR.warship&&WK_ANCHOR.warship.guns&&WK_ANCHOR.warship.guns[i])||[-120+i*34,-70],gx=F.x+g[0]*(F.f||1),gy=F.y+g[1],D=Math.hypot(best.x-gx,best.y-gy);F.guns[i]=1;F.smoke=Math.min(1,F.smoke+.15);
        G.wk.shells.push({x0:gx,y0:gy,x1:best.x+rand(-14,14),y1:best.y+rand(-8,8),t:0,T:clamp(D/950,.6,1.5),h:90+D*.3});wkS('boom');for(let k=0;k<4;k++)part(gx+rand(-8,8),gy-rand(0,10),rand(-20,20),rand(-50,-20),rand(.8,1.4),rand(8,13),'rgba(235,235,240,.7)','smoke')}}}
  const S=F.salvo;if(S){S.t+=dt;while(S.n<FLEET.shots&&S.t>=.55+S.n*.13){const i=S.n++,g=(WK_ANCHOR.warship&&WK_ANCHOR.warship.guns&&WK_ANCHOR.warship.guns[i])||[-120+i*34,-70],gx=F.x+g[0]*(F.f||1),gy=F.y+g[1];
      F.guns[i]=1;F.smoke=Math.min(1,F.smoke+.18);const a=rand(TAU),q=Math.sqrt(rand())*FLEET.r,x1=S.x+Math.cos(a)*q,y1=S.y+Math.sin(a)*q*.62,D=Math.hypot(x1-gx,y1-gy);
      G.wk.shells.push({x0:gx,y0:gy,x1,y1,t:0,T:clamp(D/950,.6,1.5),h:90+D*.3});wkS('boom');for(let k=0;k<5;k++)part(gx+rand(-8,8),gy-rand(0,10),rand(-20,20),rand(-50,-20),rand(.8,1.4),rand(8,13),'rgba(235,235,240,.7)','smoke')}
    if(S.n>=FLEET.shots&&S.t>.55+FLEET.shots*.13+.4)F.salvo=null}}
function wkShellLand(s){const hm=G.L.hpMul||1;explode(s.x1,s.y1,FLEET.splash,true);for(let k=0;k<10;k++){const a=rand(TAU),v=rand(40,140);part(s.x1,s.y1-4,Math.cos(a)*v,Math.sin(a)*v*.6-60,rand(.4,.8),rand(3,6),pick(['#e8d6a6','#c9b48a','#8a7458']),'dot')}
  for(const e of G.enemies){if(e.dead||e.pre||e.under||d2(e.x,e.y,s.x1,s.y1)>FLEET.splash*FLEET.splash)continue;hurt(e,FLEET.dmg*hm,'phys',0,'blast');if(!e.dead&&!e.def.boss){e.stunT=Math.max(e.stunT,.4);if(e.state==='walk'&&!e.def.fly){e.d=Math.max(2,e.d-14);place(e)}}}}

/* ---------- every frame ---------- */
function wkTick(dt){const W=G.wk;if(!W)return;ruTick(dt);
  for(const t of G.towers){if(!wkIs(t))continue;if(t.pwCd>0)t.pwCd-=dt;if(t.pwT>0)t.pwT-=dt;t.pw=t.pwT>0?1:Math.max(0,(t.pw||0)-dt*2);if(t.q.vol>0)t.q.vol-=dt*1.5;
    if(G.demo&&t.type==='sellhall'&&!t.q.demoHired){t.q.demoHired=1;const g=G.gold;G.gold=1e6;sellHire(t,'sellsword');sellHire(t,'sellsword');sellHire(t,'xbow');G.gold=g}}
  for(const t of G.towers)if(t.forgeT>0){t.forgeT-=dt;if(rand()<dt*10)part(t.x+rand(-16,16),t.y-rand(10,t.def.top[t.lvl-1]),rand(-15,15),rand(-60,-25),rand(.3,.6),rand(2,3.2),pick(['#ffb347','#ff7a2e','#ffe07a']),'dot')}
  if(W.seal>0){W.seal-=dt;wkSealQueue();if(W.seal<=0){for(const e of G.enemies)e.sealStop=null;const r=G.L.runes&&G.L.runes[0];if(r)text('The gates open again',r.a.x,r.a.y-90,'#d9c8ff',18);wkS('chime',1)}}
  if(W.flare>0)W.flare-=dt;
  if(W.sluice>0){W.sluice-=dt;KIT.tideOn=true;if(W.surge&&KIT.tideK>=.6){W.surge=false;wkSurge()}if(W.sluice<=0){KIT.tideOn=typeof tideWave==='function'&&G.wave>=0&&tideWave(G.wave);const s=wkOf('sluice');if(s)text('The sluice gates close',s.x,s.y-s.def.top[0]-20,'#cfe8ff',17)}}
  fleetTick(dt);
  for(let i=W.shells.length-1;i>=0;i--){const s=W.shells[i];s.t+=dt;if(s.t>=s.T){W.shells.splice(i,1);wkShellLand(s)}}
  for(let i=W.stones.length-1;i>=0;i--){const s=W.stones[i];s.t+=dt;if(s.t>=s.T){W.stones.splice(i,1);wkStoneLand(s)}}
  for(let i=W.vols.length-1;i>=0;i--){const v=W.vols[i],was=v.t;v.t+=dt;if(was<.55&&v.t>=.55)wkVolLand(v);if(v.t>=2.6)W.vols.splice(i,1)}
  /* a wrecked black ship goes down once its raiders are off (it never sails again) */
  for(const s of KIT.ships||[]){if(!s.wreck)continue;s.wreckT=(s.wreckT||0)+dt;
    if(s.st==='land'&&!s.q.some(e=>!e.dead)){s.wkE=(s.wkE||0)+dt;if(s.wkE>2.5){s.st='sink';s.t=0;s.sinkT=0}}else if(s.st==='turn'){s.st='sink';s.t=0;s.sinkT=0}
    if(s.st==='sink'){s.sinkT+=dt;s.plank=Math.max(0,(s.plank||0)-dt*2);s.oar=0;if(rand()<dt*8)part(s.x+rand(-150,150),s.y-rand(0,20),rand(-10,10),rand(-40,-10),rand(.5,1),rand(3,6),'rgba(230,248,255,.8)','dot');if(s.sinkT>=3.4)s.gone=true}}
  /* the dark's extra light: the brazier, and the whole hall while it flares */
  W.x.length=0;const bz=wkOf('brazier');if(bz){const f=wkAnc('brazier','fire',[0,-80]);W.x.push([bz.x+f[0],bz.y+f[1]+40,WK.brazier.light*(1+.03*Math.sin(G.time*9)),.97]);if(W.flare>0)W.x.push([bz.x,bz.y,2800,.92*Math.min(1,W.flare/1.5,(WK.brazier.power.dur-W.flare)/.4+.2)])}
  KIT.xlights=W.x}
{const u0=update;update=function(dt){u0(dt);if(G.L&&!G.omenOn&&!G.paused&&G.mode!=='select'&&G.wk)wkTick(dt)}}
/* walkers: held at a sealed broken end; lit up while the hall flares; dazed off a wreck */
{const u0=updEnemy;updEnemy=function(e,dt){const W=G.wk;
  if(W&&W.seal>0&&e.sealStop!=null&&!e.dead&&e.state==='walk'&&e.d>=e.sealStop-1){e.d=Math.min(e.d,e.sealStop);e.payT=Math.max(e.payT||0,.06)}
  if(e.aboard)e.wkShip=1;else if(e.wkShip===1&&!e.pre&&!e.dead){e.wkShip=2;const lm=wkOf('wrecklamp');if(lm&&d2(e.x,e.y,lm.x,lm.y)<WRECK_R*WRECK_R&&!e.wreckDaze){e.stunT=Math.max(e.stunT,e.def.boss?.3:1);e.blindT=e.def.boss?.3:1;lm.fire=Math.max(lm.fire,.6)}}
  if(e.blindT>0)e.blindT-=dt;
  if(e.wreckDaze&&!e.pre&&!e.aboard&&!e.dead){e.blindT=2;text('-'+Math.round(e.maxHp*(e.def.boss?.12:.33)),e.x,aimY(e)-16,'#ff9b8c',15);e.wreckDaze=false;hurt(e,e.maxHp*(e.def.boss?.12:.33),'true',true,'wreck');if(!e.dead){e.stunT=Math.max(e.stunT,2);for(let i=0;i<4;i++)part(e.x+rand(-8,8),aimY(e)-rand(0,10),rand(-20,20),rand(-40,-10),.6,3.5,'#e6f6ff','star')}}
  u0(e,dt);if(W&&W.flare>0&&!e.dead)e.dk=false;
  if(e.runeT>0){e.runeT-=dt;if(rand()<dt*10)part(e.x+rand(-8,8),aimY(e)+rand(-8,8),0,rand(-30,-10),rand(.3,.6),rand(2,3),'#c9a8ff','star')}}}
/* the keystone binds the gates: whatever comes through is rune-struck */
{const c0=chainPort;chainPort=function(e,j){c0(e,j);const k=wkOf('keystone');if(!k||e.dead)return;e.slowF=Math.max(e.slowF||0,.4);e.slowT=Math.max(e.slowT||0,3);e.runeT=3;k.fire=1}}
/* the brazier's light counts as light in the Lamp Halls (whom a tower can pick) */
{const l0=sideLights;sideLights=function(){l0();const W=G.wk;if(!W)return;for(const q of W.x)KIT.lights.push([q[0],q[1],q[2]*q[2]])}}
/* a new wave does not shut an open sluice */
{const s0=startWave;startWave=function(){s0.apply(this,arguments);if(G.wk&&G.wk.sluice>0)KIT.tideOn=true}}
/* the forge's red heat: kin towers shoot 40% faster (through the drum's own haste) */
{const d0=drumAt;drumAt=function(x,y,key){let v=d0(x,y,key);if(key==='haste'&&G.towers)for(const o of G.towers)if(o.forgeT>0&&o.x===x&&o.y===y){v+=.4;break}return v}}
/* while the wardens' post stands, the city's own volleys do not daze your crews */
{const v0=volleyTick;volleyTick=function(dt){const keep=wkOf('archpost')?G.towers.map(t=>t.dazeT||0):null;v0(dt);if(keep)G.towers.forEach((t,i)=>{if(i<keep.length)t.dazeT=keep[i]})}}
/* a wrecked ship lists, and goes down */
{const s0=shipItem;shipItem=function(c,s,t){if(!s.wreck)return s0(c,s,t);const u=Math.min(1,(s.wreckT||0)/.6),sk=s.st==='sink'?Math.min(1,s.sinkT/3.2):0;c.save();
  if(sk>0){c.beginPath();c.rect(s.x-400,s.y-700,800,700+9);c.clip()}c.translate(s.x,s.y+sk*sk*170);c.rotate(-.07*u*(s.f||1)-.05*sk);c.translate(-s.x,-s.y);s0(c,s,t);c.restore();
  if(sk>0){c.save();c.strokeStyle=`rgba(255,255,255,${.6*(1-sk*.6)})`;c.lineWidth=2;for(let i=0;i<5;i++){const x=s.x+(i-2)*60+Math.sin(t*2+i)*8;c.beginPath();c.ellipse(x,s.y+6,26+sk*20,6,0,0,TAU);c.stroke()}c.restore()}}}

/* ---------- pictures over the field: shells, stones, volleys, the sealed gates, the signal, the aim ---------- */
function wkTop(c,t){const W=G.wk;if(!W||!G.L)return;c.save();c.lineCap='round';c.lineJoin='round';
  /* the sealed rune gates: a turning seal of rose light at each end */
  if(W.seal>0&&G.L.runes){const a=Math.min(1,W.seal/.5,(WK.keystone.power.dur-W.seal)/.3+.3);for(const r of G.L.runes)for(const q of[r.a,r.b]){c.save();c.translate(q.x,q.y-30);c.globalAlpha=a;
      glow(c,0,0,70,'255,110,170',.45);c.rotate(t*1.4);c.strokeStyle='rgba(255,170,210,.95)';c.lineWidth=3;c.beginPath();c.arc(0,0,38,0,TAU);c.stroke();c.setLineDash([6,8]);c.beginPath();c.arc(0,0,48,0,TAU);c.stroke();c.setLineDash([]);
      for(let i=0;i<6;i++){c.save();c.rotate(i*TAU/6);c.beginPath();if(typeof sx5_rune==='function')sx5_rune(c,i,0,-43,.55);c.strokeStyle='#fff0f7';c.lineWidth=1.6;c.stroke();c.restore()}
      c.rotate(-t*2.8);poly(c,[0,-14,6,-4,4,10,-4,10,-6,-4]);fs(c,'rgba(255,200,225,.9)',OUT,1.6);c.restore()}}
  /* blinded by the Lighthouse's beam or dazzled by the wreckers' lamp: a fading flash, three stars turning over the head */
  for(const e of G.enemies){if(!(e.blindT>0)||e.dead||e.hid)continue;const u=Math.min(1,e.blindT/.4),hy=aimY(e)-(e.def.fly?6:e.def.h*.55)-6;c.save();c.globalAlpha=u;
    if(e.blindT>1.1){c.save();c.globalCompositeOperation='lighter';glow(c,e.x,aimY(e),22,'255,246,200',.5*(e.blindT-1.1)/.4);c.restore()}
    for(let i=0;i<3;i++){const a=t*5+i*TAU/3,x=e.x+Math.cos(a)*11,y=hy+Math.sin(a)*3.5;c.save();c.translate(x,y);c.rotate(t*3);poly(c,[0,-4.5,1.3,-1.3,4.5,0,1.3,1.3,0,4.5,-1.3,1.3,-4.5,0,-1.3,-1.3]);fs(c,'#fff2b0',OUT,1.1);c.restore()}c.restore()}
  /* the city's volley where you sent it: the arrows go up from the post, then fall on the spot */
  for(const v of W.vols){const R=rng(v.seed);if(v.t<0){const u=1+v.t/.55;c.strokeStyle='rgba(60,40,30,.9)';c.lineWidth=2;for(let i=0;i<14;i++){const x=v.sx+(R()-.5)*40,y=v.sy-u*(260+R()*120);c.beginPath();c.moveTo(x,y);c.lineTo(x+(R()-.5)*4,y+16);c.stroke()}}
    else if(v.t<.6){const u=v.t/.55;c.strokeStyle='rgba(60,40,30,.9)';c.lineWidth=2;for(let i=0;i<30;i++){const ph=R()*.35,k=clamp((u-ph)/(1-ph),0,1),x=v.x+(R()-.5)*v.r*1.8,y=v.y+(R()-.5)*v.r*.8-lerp(420,0,k);if(k<=0||k>=1)continue;c.beginPath();c.moveTo(x-3,y-16);c.lineTo(x,y);c.stroke()}}
    else{const a=Math.max(0,1-(v.t-1.6));if(a>0){c.globalAlpha=a;c.strokeStyle='#5a3a22';c.lineWidth=1.6;for(let i=0;i<22;i++){const x=v.x+(R()-.5)*v.r*1.7,y=v.y+(R()-.5)*v.r*.75;c.beginPath();c.moveTo(x,y);c.lineTo(x-3,y-11);c.stroke();ell(c,x-3.5,y-12,1.6,1.6);c.fillStyle='#e8e0d0';c.fill()}c.globalAlpha=1}}}
  /* stones from the trebuchet and the warship's shot: a ball high in an arc, its shadow on the ground under it */
  const arc=(s,big,col)=>{const u=s.t/s.T,x=lerp(s.x0,s.x1,u),gy=lerp(s.y0,s.y1,u),y=gy-s.h*4*u*(1-u),r=big;c.fillStyle='rgba(20,20,45,.22)';ell(c,lerp(s.x0,s.x1,u),lerp(s.y0+40,s.y1,u),r*1.1,r*.45);c.fill();
    c.save();c.translate(x,y);c.rotate((s.spin||0)+t*6);c.beginPath();c.arc(0,0,r,0,TAU);fs(c,col,OUT,2);c.fillStyle='rgba(255,255,255,.25)';ell(c,-r*.35,-r*.35,r*.35,r*.3);c.fill();c.restore()};
  for(const s of W.stones)arc(s,s.big?15:10,'#8f8678');for(const s of W.shells){arc(s,6,'#2f2f36');const u=s.t/s.T;if(u<.25){c.fillStyle=`rgba(230,230,235,${.5*(1-u*4)})`;ell(c,s.x0,s.y0-10,10+u*40,8+u*20);c.fill()}}
  /* the Lighthouse signals the ship: three flashes along a beam */
  const lh=fleetLH(),F=W.fleet;if(lh&&F&&lh.q.sig>0){const k=lh.q.sig,on=Math.sin(k*Math.PI*3/1.4*2)>0,x0=lh.x,y0=lh.y-140;if(on){c.save();c.globalCompositeOperation='lighter';const g=c.createLinearGradient(x0,y0,F.x,F.y-120);g.addColorStop(0,'rgba(255,245,200,.85)');g.addColorStop(1,'rgba(255,245,200,0)');c.strokeStyle=g;c.lineWidth=16;c.beginPath();c.moveTo(x0,y0);c.lineTo(F.x,F.y-120);c.stroke();glow(c,x0,y0,46,'255,245,200',.9);c.restore()}}
  /* aiming a power or the fleet */
  if(G.cast==='wkAim'||G.cast==='wkFleet'){const tw=W.aimT,r=G.cast==='wkFleet'?FLEET.r:tw&&WK[tw.type]&&WK[tw.type].power?WK[tw.type].power.aim||90:90,far=tw&&tw.type==='trebuchet'&&d2(G.ptr.x,G.ptr.y,tw.x,tw.y)>reach(tw)**2;
    if(tw&&tw.type==='trebuchet'){c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=2;c.setLineDash([9,7]);c.lineDashOffset=-t*14;c.beginPath();c.arc(tw.x,tw.y,reach(tw),0,TAU);c.stroke();c.setLineDash([])}
    c.fillStyle=far?'rgba(255,80,60,.14)':G.cast==='wkFleet'?'rgba(140,200,255,.16)':'rgba(255,220,140,.16)';c.strokeStyle=far?'rgba(255,120,110,.95)':G.cast==='wkFleet'?'rgba(200,230,255,.95)':'rgba(255,230,160,.95)';c.lineWidth=2.6;c.setLineDash([10,7]);c.lineDashOffset=-t*30;ell(c,G.ptr.x,G.ptr.y,r,r*.6);c.fill();c.stroke();c.setLineDash([]);
    c.lineWidth=2;c.beginPath();c.moveTo(G.ptr.x-12,G.ptr.y);c.lineTo(G.ptr.x+12,G.ptr.y);c.moveTo(G.ptr.x,G.ptr.y-8);c.lineTo(G.ptr.x,G.ptr.y+8);c.stroke()}
  c.restore()}
{const d0=drawHordeTop;drawHordeTop=function(c,t){d0(c,t);try{wkTop(c,t)}catch(er){if(!wkTop.err){wkTop.err=1;console.error(er)}}}}
/* the warship among the rest (sorted by its far rail, as the black ships are), the hall's rally flag */
{const i0=kitItems;kitItems=function(I){i0(I);const W=G.wk;if(!W||G.mode==='select')return;const F=W.fleet;
  if(F&&typeof drawWarship==='function'&&!(typeof VB!=='undefined'&&VB&&(F.x+300<VB.x||F.x-300>VB.x+VB.w)))I.push({y:F.y-82,k:15,o:{x:F.x,y:F.y-82,draw:(c,t)=>fleetDraw(c,F,t)}});
  for(const tw of G.towers)if(tw.type==='sellhall'&&!tw.dead&&tw.q.rally&&(sellMen(tw).length||G.cast==='rally'&&G.sel&&G.sel.tower===tw))I.push({y:tw.q.rally.y,k:15,o:{x:tw.q.rally.x,y:tw.q.rally.y,draw:(c,t)=>{c.save();c.translate(tw.q.rally.x,tw.q.rally.y);drawRally(c,t,'#c9a227',G.cast==='rally'&&G.sel&&G.sel.tower===tw);c.restore()}}})}}
function fleetDraw(c,F,t){const moving=F.st==='in'||F.st==='out',bob=Math.sin(t*1.2+F.ph)*1.8;c.save();c.translate(F.x,F.y);
  if(moving){c.save();c.scale(-F.f,1);c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=2.4;c.beginPath();for(let j=0;j<8;j++){const u=((j/8)+t*.5)%1,x=170+u*190,w=11-u*6;c.moveTo(x-w,4);c.quadraticCurveTo(x,2,x+w,4)}c.stroke();c.restore()}
  c.fillStyle='rgba(8,24,44,.3)';ell(c,0,7,186,14);c.fill();c.translate(0,bob);try{drawWarship(c,t,{f:F.f,sail:F.sail,fire:F.guns,smoke:F.smoke})}catch(er){if(!fleetDraw.err){fleetDraw.err=1;console.error(er)}}c.restore()}

/* ---------- the ring: a work's power, the hall's men (05-ui.js openTower calls this) ---------- */
const WK_ICON={
  keystone:'<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="13" fill="#3a2a5a" stroke="#2b2130" stroke-width="2.4"/><path d="M20 10a5 5 0 0 1 3 9l2 11h-10l2-11a5 5 0 0 1 3-9z" fill="#e2d4ff" stroke="#2b2130" stroke-width="1.8" stroke-linejoin="round"/><circle cx="20" cy="20" r="16" fill="none" stroke="#ff9ac8" stroke-width="2" stroke-dasharray="4 4"/></svg>',
  brazier:'<svg viewBox="0 0 40 40"><path d="M8 22h24l-4 8H12z" fill="#b5803a" stroke="#2b2130" stroke-width="2.2" stroke-linejoin="round"/><path d="M20 4c4 6 9 8 6 15-2 4-10 4-12 0-3-7 4-8 6-15z" fill="#ffb347" stroke="#2b2130" stroke-width="2" stroke-linejoin="round"/><path d="M20 11c2 3 4 5 2 8-1 2-3 2-4 0-1-3 1-5 2-8z" fill="#fff4cf"/></svg>',
  forge:'<svg viewBox="0 0 40 40"><path d="M8 26h22l-2 5H12z" fill="#5e5866" stroke="#2b2130" stroke-width="2.2" stroke-linejoin="round"/><path d="M11 20h18l-3 6H14z" fill="#8f96a3" stroke="#2b2130" stroke-width="2" stroke-linejoin="round"/><path d="M27 6l6 6-9 9-3-3 1-3-3-3z" fill="#cfd6e0" stroke="#2b2130" stroke-width="1.8" stroke-linejoin="round"/><circle cx="14" cy="15" r="2" fill="#ffb347"/><circle cx="19" cy="11" r="1.5" fill="#ffe07a"/></svg>',
  sluice:'<svg viewBox="0 0 40 40"><rect x="7" y="9" width="26" height="12" rx="2" fill="#8a7458" stroke="#2b2130" stroke-width="2"/><circle cx="20" cy="9" r="5" fill="none" stroke="#2b2130" stroke-width="3"/><circle cx="20" cy="9" r="5" fill="none" stroke="#c9b48a" stroke-width="1.6"/><path d="M9 22c3 6 6 10 11 10s8-4 11-10" fill="#9fd8ee" stroke="#2b2130" stroke-width="2"/><path d="M14 26c2 2 4 3 6 3" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>',
  wrecklamp:'<svg viewBox="0 0 40 40"><path d="M10 6v28" stroke="#2b2130" stroke-width="4.5" stroke-linecap="round"/><path d="M10 6v28" stroke="#8a6a40" stroke-width="2.2"/><path d="M10 8h16" stroke="#2b2130" stroke-width="3.5" stroke-linecap="round"/><rect x="21" y="12" width="10" height="13" rx="2" fill="#ffcf5a" stroke="#2b2130" stroke-width="2"/><path d="M31 18l7-4M31 20l8 1M31 22l7 5" stroke="#ff9a3a" stroke-width="2" stroke-linecap="round"/></svg>',
  archpost:'<svg viewBox="0 0 40 40"><path d="M6 30c8-10 18-10 28 0" fill="none" stroke="#2b2130" stroke-width="4.5"/><path d="M6 30c8-10 18-10 28 0" fill="none" stroke="#c9a46a" stroke-width="2.2"/><path d="M12 6l3 14M20 4v15M28 6l-3 14" stroke="#2b2130" stroke-width="3" stroke-linecap="round"/><path d="M12 6l3 14M20 4v15M28 6l-3 14" stroke="#e8e0d0" stroke-width="1.4" stroke-linecap="round"/></svg>',
  trebuchet:'<svg viewBox="0 0 40 40"><path d="M8 33l8-18 8 18" fill="none" stroke="#2b2130" stroke-width="4.5" stroke-linejoin="round"/><path d="M8 33l8-18 8 18" fill="none" stroke="#3a6ab0" stroke-width="2.2" stroke-linejoin="round"/><path d="M6 24L32 8" stroke="#2b2130" stroke-width="4" stroke-linecap="round"/><path d="M6 24L32 8" stroke="#c9a46a" stroke-width="2" stroke-linecap="round"/><circle cx="33" cy="9" r="4.5" fill="#8f8678" stroke="#2b2130" stroke-width="2"/></svg>'};
const FLEET_ICON='<svg viewBox="0 0 40 40"><path d="M5 25h30l-5 7H10z" fill="#2c5aa0" stroke="#2b2130" stroke-width="2.2" stroke-linejoin="round"/><path d="M20 5v20" stroke="#2b2130" stroke-width="2.6"/><path d="M21 6c7 3 9 9 8 15h-8z" fill="#f4f1e6" stroke="#2b2130" stroke-width="1.8" stroke-linejoin="round"/><path d="M19 8c-6 3-8 8-7 13h7z" fill="#f4f1e6" stroke="#2b2130" stroke-width="1.8" stroke-linejoin="round"/><path d="M24 11v8M21 15h7" stroke="#2c5aa0" stroke-width="1.6"/><path d="M11 25l-6-6M17 25l-3-8" stroke="#ffcf5a" stroke-width="2" stroke-linecap="round"/></svg>';
function worksMenu(t,M){const W=WK[t.type];if(!W)return;
  if(W.power){const P=W.power,pp=M.onRing(130),pb=M.option(pp[0],pp[1],WK_ICON[t.type]||'',t.pwCd>0?Math.ceil(t.pwCd)+'s':'Ready',.09);pb.classList.add('round');pb.id='optWk';pb.setAttribute('aria-label',P.name);if(t.pwCd>0)pb.classList.add('off');
    pb.onclick=()=>{SFX.click();if(G.pick==='wkpow'){if(t.pwCd>0){M.nope(pb);return}if(P.aim){wkAimStart(t);return}if(wkPower(t))M.openTower(t);else M.nope(pb);return}G.pick='wkpow';M.mark(pb);
      M.info.innerHTML=`<h3>${P.name}</h3><div class="role">Power, ready again ${P.cd} seconds after use</div><p>${P.text}</p><p class="tip${t.pwCd>0?' no':''}">${t.pwCd>0?'Ready in '+Math.ceil(t.pwCd)+' seconds':P.aim?'Tap again, then tap where':'Tap again to use it'}</p>`;M.info.hidden=false}}
  if(W.hire){const full=sellMen(t).length>=SELL.max;
    for(const [dx,kind] of [[-1,'sellsword'],[1,'xbow']]){const K=SELL.kinds[kind],p=M.onRing(dx<0?-124:-56),key='hire'+kind,b=M.option(p[0],p[1],'',M.price(K.cost),0);b.prepend(sellIcon(kind,52));b.dataset.cost=K.cost;if(full)b.classList.add('off');b.setAttribute('aria-label','Hire: '+K.name+', '+K.cost+' gold');
      const show=()=>{const n=sellMen(t).length,can=G.gold>=K.cost;M.info.innerHTML=`<h3>${K.name}</h3><div class="role">${K.cost} gold a man, ${n} of ${SELL.max} hired</div><p>${K.text}</p><p class="aim">${K.hp} health, ${Math.round(K.armor*100)}% armor, ${K.dmg} a ${kind==='xbow'?'bolt':'blow'}. A man who falls is gone.</p><p class="tip${n>=SELL.max||!can?' no':''}">${n>=SELL.max?'The company is full: six men':can?'Tap again to hire one':'Not enough gold yet'}</p>`;M.info.hidden=false};
      b.onclick=()=>{SFX.click();if(G.pick===key){if(sellHire(t,kind)){show();for(const o of M.menu.children)if(o.dataset&&o.dataset.cost&&sellMen(t).length>=SELL.max)o.classList.add('off')}else{M.nope(b);show()}return}G.pick=key;M.mark(b);show()}}
    const rp=M.onRing(0),fb=M.option(rp[0],rp[1],ICON.rally,null,.09);fb.classList.add('round');fb.title='Rally';fb.setAttribute('aria-label','Rally');
    fb.onclick=()=>{SFX.click();if(!t.q.rally)t.q.rally=rallyDefault(t);G.cast='rally';G.pick='rally';M.menu.innerHTML='';M.info.hidden=true;const r=t.q.rally,dx=r?t.x-r.x:0,dy=r?t.y-r.y:-1,l=Math.hypot(dx,dy)||1;
      const cb=M.option(Math.round(dx/l*60),Math.round(dy/l*44)-26,ICON.cancel,null,0);cb.classList.add('round','mini');cb.setAttribute('aria-label','Cancel');cb.onclick=()=>{SFX.click();UI.closeMenu()}}}}
/* the power's countdown on its button while the ring is open */
setInterval(()=>{const b=document.getElementById('optWk'),t=G.sel&&G.sel.tower;if(!b||!wkIs(t))return;const pr=b.querySelector('.pr');if(pr)pr.textContent=t.pwCd>0?Math.ceil(t.pwCd)+'s':'Ready';b.classList.toggle('off',t.pwCd>0)},250);
/* an aimed power: the ring closes, the next tap on the field is where */
function wkAimStart(t){UI.closeMenu();G.wk.aimT=t;G.cast='wkAim';G.heroSel=false}
/* the tap that says where: an aimed power or the fleet (before the game's own tap, which would take it for a supply) */
{const t0=tap;tap=function(p,ev){if(G.cast!=='wkAim'&&G.cast!=='wkFleet')return t0(p,ev);const k=G.cast;G.cast=false;if(ev&&ev.button===2)return;
  if(k==='wkFleet'){if(fleetFire(p.x,p.y)===false)SFX.deny();return}const t=G.wk&&G.wk.aimT;if(!t||!wkReady(t)||wkPower(t,p.x,p.y)===false)SFX.deny()}}
/* with 0500-beats.js present, repairing, a power, hiring and the fleet are orders, carried out on the battle's own beat and dice */
setTimeout(()=>{if(typeof simWrap!=='function'||typeof ORDERS==='undefined')return;
  ORDERS.ruin=o=>{const p=G.plots[o.p];return!!(p&&ruRepair(p))};
  ORDERS.wkpow=o=>{const t=towerById(o.id);return!!(t&&!t.dead&&wkPower(t,o.x,o.y))};
  ORDERS.hire=o=>{const t=towerById(o.id);return!!(t&&!t.dead&&sellHire(t,o.kind))};
  ORDERS.fleet=o=>!!fleetFire(o.x,o.y);
  simWrap('ruRepair',p=>{const i=G.plots.indexOf(p);return i<0?null:{k:'ruin',p:i}});
  simWrap('wkPower',(t,x,y)=>simId(t)==null?null:{k:'wkpow',id:t.id,x:x==null?null:x,y:y==null?null:y});
  simWrap('sellHire',(t,kind)=>simId(t)==null?null:{k:'hire',id:t.id,kind});
  simWrap('fleetFire',(x,y)=>({k:'fleet',x,y}))},0);

/* ---------- the spell button: Signal the fleet (only where a Lighthouse stands; usable while it stands and the warship lies off the shore) ---------- */
function fleetHud(){const hud=document.getElementById('hud'),box=document.getElementById('sp1');if(!hud||!box)return;let b=document.getElementById('spF');const on=G.mode==='play'&&!!G.L&&!!G.L.special&&G.L.special[2]==='lighthouse'&&!G.demo;
  if(!b){if(!on)return;b=document.createElement('button');b.className='spell';b.id='spF';b.innerHTML=`<span class="art" style="background:radial-gradient(circle at 40% 30%,#cfe8ff,#1d4f8a 75%)">${FLEET_ICON}<i class="cd"></i></span><span class="secs"></span><span class="nm">${FLEET.short}</span>`;b.setAttribute('aria-label',FLEET.name+': '+FLEET.text);
    b.onclick=()=>{if(G.paused||G.over||G.omenOn)return;if(!fleetReady()){SFX.deny();const lh=fleetLH();if(!lh){const p=G.plots.find(q=>q.ruin==='lighthouse');if(p)text('Repair the Lighthouse first',p.x,p.y-170,'#ff9b8c',17)}return}SFX.click();if(UI.closeMenu)UI.closeMenu();G.heroSel=false;G.cast=G.cast==='wkFleet'?false:'wkFleet'}}
  const last=['sp3','sp2'].map(id=>document.getElementById(id)).find(e=>e&&!e.hidden)||box;if(b.previousElementSibling!==last)last.after(b);
  b.hidden=!on;if(!on)return;const lh=fleetLH(),F=G.wk&&G.wk.fleet,cd=G.wk?G.wk.fleetCd||0:0,ready=fleetReady();
  b.classList.toggle('ready',ready);b.classList.toggle('used',!lh);b.classList.toggle('armed',G.cast==='wkFleet');b.querySelector('.secs').textContent=ready||!lh||cd<=0?'':Math.ceil(cd);
  const cdi=b.querySelector('.cd');if(cdi)cdi.style.setProperty('--p',!lh?'0%':cd<=0?'100%':(1-cd/FLEET.cd)*100+'%');
  const n=(G.ss||[]).filter(Boolean).length+1;hud.style.setProperty('--spn',n)}
/* the tip under the stage while aiming (a tip of its own, beside the game's) */
function wkTip(){let e=document.getElementById('wkTip');const ct=document.getElementById('castTip');if(!ct)return;if(!e){e=ct.cloneNode(false);e.id='wkTip';e.hidden=true;ct.after(e)}
  const tw=G.wk&&G.wk.aimT,tx=G.cast==='wkFleet'?"Pick a spot for the King's warship to fire on. Press Esc to cancel.":G.cast==='wkAim'&&tw&&WK[tw.type]?'Pick a spot for '+WK[tw.type].power.name+(tw.type==='trebuchet'?', within its reach':'')+'. Press Esc to cancel.':'';
  e.hidden=!tx;if(tx&&e.textContent!==tx)e.textContent=tx}
setTimeout(()=>{const t0=UI.tick;UI.tick=function(){t0.apply(this,arguments);try{fleetHud();wkTip()}catch(er){if(!wkTip.err){wkTip.err=1;console.error(er)}}}},0);
document.addEventListener('keydown',ev=>{if(G.mode!=='play'||ev.repeat||G.paused)return;if(ev.key==='6'){const b=document.getElementById('spF');if(b&&!b.hidden)b.click()}});

/* ---------- the sandbox's Tools (05-ui.js sandboxUI calls this) ---------- */
function worksSandbox(add,again){if(!G.plots)return;const ruins=G.plots.filter(p=>p.ruin&&!p.tower),up=G.plots.filter(p=>p.ruin&&p.tower);
  if(ruins.length)add('Ruins: repair at once',()=>{SFX.click();for(const p of ruins){if(!p.fix)p.fix={t:0,T:0,cost:ruCost(p),ham:0};ruDone(p)}UI.closeMenu();again()});
  if(up.length)add('Ruins: knock them down',()=>{SFX.click();for(const p of up)if(p.tower)destroyTower(p.tower);UI.closeMenu();again()});
  const ws=G.towers.filter(t=>wkIs(t)&&WK[t.type]&&WK[t.type].power);if(ws.length)add('Powers: ready now',()=>{SFX.click();for(const t of ws)t.pwCd=0;if(G.wk)G.wk.fleetCd=0});
  else if(fleetLH())add('Signal the fleet: ready now',()=>{SFX.click();G.wk.fleetCd=0})}

/* ---------- looks ---------- */
(()=>{const st=document.createElement('style');st.textContent=`.opt .ruHam{position:absolute;right:-2px;top:-2px;width:24px;height:24px;pointer-events:none;filter:drop-shadow(0 1px 1px rgba(0,0,0,.5))}.opt .ruHam svg{width:100%;height:100%}
#spF .art svg{width:70%;height:70%}`;document.head.appendChild(st)})();

/* ---------- Chinese text ---------- */
Lang.add(String.raw`
;; ---------- ruins ----------
In ruins
已成废墟

The masons are at work
石匠正在施工

Raised from its ruin
从废墟中重新立起

A ruin takes a few seconds to repair and cannot be hurt meanwhile. If it is lost later it falls back into its ruin, and you can repair it again.
修复废墟需要几秒钟，期间它不会受到伤害。以后若被摧毁，它会重新变回废墟，你可以再次修复。

Raised again
再次立起

Restored
修复完成

Repair: 120 gold, 6 seconds of work.
修复：120金币，需要施工6秒。

Repair: {}, 120 gold
修复：{}，120金币

Tap again to repair it
再点一次进行修复

It lies in ruins on its golden site: tap it to repair it.
它在金色地基上已成废墟：点它进行修复。

Ruins: repair at once
废墟：立刻修复

Ruins: knock them down
废墟：全部推倒

Powers: ready now
能力：立即就绪

Signal the fleet: ready now
召唤舰队：立即就绪

;; ---------- the works ----------
The Warden's keystone
守门符石

Binds the rune gates: whatever comes through is rune-struck
束缚符门：穿门而出的敌人会被符文击中

The stone that kept the clan stair. While it stands, every walker that comes out of a rune gate is slowed by 40% for 3 seconds. Its power seals the gates.
守护氏族阶梯的符石。只要它立着，每个从符门出来的敌人都会减速40%，持续3秒。它的能力可以封印符门。

The clan brazier
氏族火盆

A great fire no draft can blow out and nothing can drink
一团风吹不灭、谁也吞不掉的大火

The clans kept this fire burning in the dark for a thousand years. It lights 300 all round it, always. Its power lights the whole hall.
氏族在黑暗中让这团火燃烧了一千年。它始终照亮周围300的范围。它的能力可以照亮整座大厅。

Gorrath's forge
戈拉斯熔炉

Mends Gorrath's kin, and forges a fallen one again
修复戈拉斯族人之塔，并重铸倒下的塔

The kin's own forge. Every tower of Gorrath's kin within its reach mends a little every second, the only mending without masons. Its power forges a fallen kin tower again.
族人自己的熔炉。范围内每座戈拉斯族人之塔每秒都会修复一点，这是唯一不需要石匠的修复。它的能力可以重铸倒下的族人之塔。

The sluice house
水闸屋

Floods the causeway when you choose
在你选定的时候淹没堤道

The old sluice gates between the salt pans and the sea. Open them and the sea runs over the causeway, tide or no tide.
盐田与大海之间的旧水闸。打开它，不论潮汐，海水都会漫过堤道。

The wreckers' lamp
诱船灯

Lures a black ship onto the rocks
把黑船引上礁石

The wreckers of the cove hung a false light here to bring ships onto the rocks. Light it again for the black ships.
海湾的诱船贼曾在这里挂起假灯，把船引上礁石。为黑船再把它点亮吧。

The wardens' post
城卫哨楼

Three of the city's archers, and the city's volleys where you choose
三名城中弓箭手，还能让全城齐射落在你选定之处

The wardens' watch tower. Three archers shoot from its gallery at whatever comes within 270, flyers too. Its power sends the city's volley where you choose.
城卫的瞭望塔。三名弓箭手从回廊上射击270范围内的敌人，也能射飞行敌人。它的能力可以让全城齐射落在你选定之处。

The sellswords' hall
佣兵会馆

Hire the Free Company, one man at a time
一个一个地雇佣自由佣兵团

The Free Company drinks here between wars. Pay a man and he marches to your flag: sellswords hold the road, crossbowmen shoot. Six at most, and a man who falls is gone.
自由佣兵团在两场战争之间在这里喝酒。付钱雇一个人，他就会走到你的旗下：剑士守住道路，弩手射击。最多六人，倒下的人就没了。

The royal trebuchet
王家投石机

Hurls a stone at the siege engines every few seconds
每隔几秒向攻城器械投出石块

The King's own engine inside the walls. Every 9 seconds it throws at a siege engine or a ram within 950, else at the thickest crowd near the gate. Its power throws a great stone where you choose.
国王自己的投石机，立在城墙之内。每9秒向950范围内的攻城器械或攻城槌投石，没有则投向城门附近最密集的敌群。它的能力可以在你选定之处投下巨石。

;; ---------- their powers ----------
Seal the gates
封印符门

The rune gates close for 8 seconds. Whatever reaches a broken end waits on the brink, packed together, until they open again.
符门关闭8秒。走到断口的敌人只能挤在崖边等待，直到符门再次开启。

Flare
烈焰冲天

The fire roars up: every lamp in the halls is lit again, the whole hall is lit for 8 seconds, and everything within 300 is dazzled for a moment.
火焰冲天而起：大厅里的每一盏灯重新点亮，整座大厅被照亮8秒，300范围内的敌人一时目眩。

Reforge
重铸

A fallen tower of Gorrath's kin is forged again where it stood. If none has fallen, every kin tower is mended and shoots 40% faster for 12 seconds.
在原地重铸一座倒下的戈拉斯族人之塔。若没有倒下的，则所有族人之塔修复完好，并在12秒内射速提高40%。

Open the sluice
开闸放水

The sea floods the causeway for 10 seconds, tide or no tide: whoever is on it is knocked back and wades at half pace, and the rest go round by the dunes.
不论潮汐，海水漫过堤道10秒：堤上的敌人被冲退，只能以一半速度涉水，其余敌人绕道沙丘。

False light
假灯诱船

The lamp lures a black ship onto the rocks: every raider still aboard loses a third of their health and comes ashore dazed, and the wreck sinks.
灯光把一艘黑船引上礁石：船上的每个劫掠者失去三分之一的生命，上岸时晕头转向，破船随后沉没。

Volley
齐射

The city's archers loose a volley wherever you choose. While the post stands, their own volleys no longer fall on your crews.
城中弓箭手向你选定之处齐射。哨楼立着时，他们自己的齐射不会再落到你的塔兵头上。

The great stone
巨石

A great stone wherever you choose within its reach: it crushes everything there and stuns the rest, and it breaks siege engines twice as hard.
在射程内你选定之处投下一块巨石：砸碎那里的一切，震晕其余敌人，对攻城器械伤害加倍。

Tap again, then tap where
再点一次，然后点选地点

Pick a spot for {}. Press Esc to cancel.
为{}选一个地点。按Esc取消。

Pick a spot for {}, within its reach. Press Esc to cancel.
在射程内为{}选一个地点。按Esc取消。

No rune gates here
这里没有符门

The gates are sealed
符门已封印

For a while nothing passes a rune gate: whatever reaches a broken end waits on the brink, packed together. A good moment for fire and stones.
一段时间内什么都穿不过符门：走到断口的敌人只能挤在崖边等待。这正是用火和石头的好时机。

The gates open again
符门重新打开

The halls are lit
大厅被照亮了

Forged again
重铸完成

None of Gorrath's kin stand
戈拉斯的族人之塔一座也没剩下

Red-hot
烧得通红

No causeway here
这里没有堤道

The sluice gates open
水闸打开了

The sluice gates close
水闸关上了

The sluice is open
水闸已开

For a while the sea runs over the causeway: whoever is on it wades at half pace, and the rest go round by the dunes.
一段时间内海水漫过堤道：堤上的敌人只能以一半速度涉水，其余敌人绕道沙丘。

No ship with raiders aboard
没有载着劫掠者的船

Onto the rocks!
撞上礁石了！

Onto the rocks
撞上礁石

The false light brings a black ship onto the rocks: the raiders still aboard are hurt and come ashore dazed, and the wreck goes down once they are off.
假灯把一艘黑船引上礁石：船上的劫掠者受伤，上岸时晕头转向，等他们都下了船，破船就会沉没。

A great stone!
巨石来了！

Crushed
砸碎

;; ---------- the Free Company ----------
Sellsword
佣兵剑士

A Free Company blade with a two-handed sword: tougher than a knight, holds two at once and hits hard.
自由佣兵团的双手剑客：比骑士更耐打，一次拦住两个敌人，出手很重。

Crossbowman
佣兵弩手

A Free Company crossbowman: heavy bolts at whatever comes within 230, flyers too. He holds one at his post.
自由佣兵团的弩手：向230范围内的敌人射出重弩箭，也能射飞行敌人。他在岗位上拦住一个敌人。

70 gold a man, 2 of 6 hired
每人70金币，已雇2/6

520 health, 40% armor, 44 a blow. A man who falls is gone.
520生命，40%护甲，每击44。倒下的人就没了。

300 health, 20% armor, 60 a bolt. A man who falls is gone.
300生命，20%护甲，每箭60。倒下的人就没了。

The company is full: six men
佣兵已满：六个人

Tap again to hire one
再点一次雇一个人

Hire: {}, 70 gold
雇佣：{}，70金币

Hired
已雇佣

The Free Company
自由佣兵团

Each man is paid once, when he is hired, and marches to the flag. Six at most. A man who falls is gone: hire another. Tap the hall, then the flag, to move them.
每个人在雇佣时付一次钱，然后走到旗下。最多六人。倒下的人就没了：再雇一个。点会馆，再点旗帜，可以调动他们。

;; ---------- Signal the fleet ----------
Signal the fleet
召唤舰队

The fleet
舰队

The light signals the King's warship off the shore: it fires a broadside of eight shots wherever you choose.
灯塔向近海的国王战舰发出信号：战舰向你选定之处齐射八炮。

Signal the fleet: The light signals the King's warship off the shore: it fires a broadside of eight shots wherever you choose.
召唤舰队：灯塔向近海的国王战舰发出信号：战舰向你选定之处齐射八炮。

The King's fleet answers the light
国王的舰队回应了灯光

Repair the Lighthouse first
先修复灯塔

Pick a spot for the King's warship to fire on. Press Esc to cancel.
选一个地点让国王战舰开炮。按Esc取消。

;; ---------- the lamp on the rocks ----------
The lamp blazes: the black ship coming in now, or else the next one that brings raiders, runs onto the rocks. Every raider aboard loses a third of their health and comes ashore dazed, and the wreck sinks.
灯火大亮：正在驶来的黑船，或者下一艘载着劫掠者的黑船，会撞上礁石。船上的每个劫掠者失去三分之一的生命，上岸时晕头转向，破船随后沉没。

Dazzles raiders as they come ashore, and lures a black ship onto the rocks
晃晕上岸的劫掠者，并把黑船引上礁石

The wreckers of the cove hung a false light here. While it stands, every raider who comes ashore within 650 of it is dazzled for a second. Its power wrecks a black ship: the one coming in now, or the next.
海湾的诱船贼曾在这里挂起假灯。只要它立着，在它650范围内上岸的每个劫掠者都会被晃晕一秒。它的能力会让一艘黑船触礁：正在驶来的那艘，或者下一艘。

The lamp waits for the next ship
灯火等着下一艘船

The false light is lit
假灯已点亮

No black ship is coming in yet. The lamp burns on and the next ship that brings raiders runs onto the rocks.
还没有黑船驶来。灯会一直亮着，下一艘载着劫掠者的船会撞上礁石。

Its turning beam blinds whatever it crosses and shows it through the fog
旋转的光束会晃瞎扫过的敌人，并让它们在雾中显形

The old light on its rock. The beam turns all night and day: whatever it crosses is blinded for a second and a half, stumbles on slowly, and can be seen through the fog. While it stands the King's warship lies off the shore.
礁石上的古老灯塔。光束日夜旋转：扫过的敌人会失明一秒半，之后跌跌撞撞地慢慢走，在雾中也能被看见。只要灯塔立着，国王的战舰就停在近海。

The King's warship
国王的战舰

While the Lighthouse stands, the King's warship lies off the shore and fires at the thickest crowd it can reach every 10 seconds. Tap The fleet, then a spot, and it fires a broadside of eight there.
只要灯塔立着，国王的战舰就停在近海，每10秒向它够得着的最密集的敌群开一炮。点“舰队”，再点一个地点，它就向那里齐射八炮。
`);
