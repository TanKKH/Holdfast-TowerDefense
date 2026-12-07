/* ================= the War Room's battle, the Almanac of enemies, the twins after the Caldera =================
   While the War Room is open, the battle behind every screen (G) is a small real one on Greenwood Vale (the dead Vale in the dead world): one build
   site and the bend of road beside it, the chosen tower, hero (Auto on, 0505x-hauto.js) or spell, and a small company every few seconds with less
   health so it falls in sight. Only the camera is the room's: the canvas warArena copies the battle's picture round the arena after each render
   (arenaCopy). G.mode is 'war' while it runs (the sim steps as the title's does); closing the room sets it back to 'select'.
   The Almanac keeps only the enemies and the long night's rules. Twins open once the Ashen Caldera is won and are paid for only with stars from the
   Hollow world and the side stories (Save.later, Save.free in 05-ui.js; warTwinsOk in 0505u-warroom.js). */

const WA={on:false,dead:null,spec:null,key:'',cv:null,fx:0,fy:0,z:1,path:null,pi:0,d0:0,road:null,P:[],spawnT:0,castT:0,skT:0,payT:0,lostT:0,homeT:0,vol:false};
const WA_SITE=[500,450],WA_IN=330,WA_OUT=360,WA_MAX=10;
const WA_FOES=['gnaw','gnaw','gnaw','shield','skirm','torch','warg','shield'];
/* towers that reach flyers get bats in their companies too */
const WA_AIR=k=>['roost','well','loom','hide','lantern','obelisk','spire','drum','farm'].includes(k);

function arenaOn(){if(WA.on)return;WA.on=true;if(G.mode==='select'||G.mode==='title')G.mode='war';
  try{if(SFX.master){SFX.master.gain.value=.42*SFX.vol*.45;WA.vol=true}}catch(e){}}
function arenaOff(){if(!WA.on)return;WA.on=false;WA.cv=null;WA.key='';if(G.mode==='war')G.mode='select';
  if(WA.vol){WA.vol=false;try{SFX.setVol(SFX.vol)}catch(e){}}}
/* the field: set up once while the room is open (and again if the world turned) */
function arenaLevel(){const dead=!!deadWorld();if(G.warA&&WA.dead===dead&&G.L===LEVELS[0])return;
  setupLevel(0,true);G.warA=true;WA.dead=dead;G.demoIn=[];G.demoQ=[];G.demoT=1e9;WA.key='';
  WA.P=G.plots.filter(p=>!p.special&&!p.toll).sort((a,b)=>d2(a.x,a.y,WA_SITE[0],WA_SITE[1])-d2(b.x,b.y,WA_SITE[0],WA_SITE[1])).slice(0,3);
  const p=WA.P[0],r=spellRoad(p.x,p.y,220);WA.road={x:r.x,y:r.y};WA.path=r.path;WA.pi=Math.max(0,G.L.P.indexOf(r.path));WA.d0=r.d}
/* everything off the field, the ground kept */
function arenaClear(){for(const t of G.towers.slice())removeTower(t);G.towers.length=0;for(const k of['enemies','dying','projs','fx','texts','parts','troops','rollers','zaps','corpses'])if(G[k])G[k].length=0;
  G.heroes=[];if(G.hb)G.hb.fx=[];G.abx=[];G.spfx=[];if(G.zones)G.zones.length=0;G.hymnT=G.hourT=G.dirgeT=0;G.lost=null;G.ss=[null,null];G.shake=0;
  for(const p of G.plots){p.tower=null;p.rubble=0;p.grave=null}G.plots=G.plots.filter(p=>!p.wa);if(typeof Gore!=='undefined'&&Gore.reset)Gore.reset()}
function arenaTower(p,k,l,br){let t=null;try{t=buildTower(p,k,true)}catch(e){console.error(e)}if(!t)return null;const max=t.def.max||3;for(let i=0;i<l&&t.lvl<max;i++)upgradeTower(t,true,br);t.buildT=1;t.pop=0;t.mk=null;
  if(t.lvl>=3&&typeof abOf==='function'){const A=abOf(t);if(A)A.r=[2,2]}return t}
/* the toll gate stands on the road itself: a toll site made where the road bends by the arena */
function arenaToll(){const r=WA.road;pathAt(WA.path,WA.d0,TMP);const q={x:Math.round(TMP.x),y:Math.round(TMP.y),path:WA.pi,d:WA.d0,a:Math.atan2(TMP.ty,TMP.tx)};
  const p={x:q.x,y:q.y,special:'gate',toll:q,hi:false,tower:null,rubble:0,anchors:anchorsFor(G.L,q.x,q.y),wa:1};G.plots.push(p);return p}
/* what the room shows: {k:'tower',type,l,br} | {k:'hero',kind,rank} | {k:'spell',id,rank} */
function arenaShow(s){arenaOn();arenaLevel();const key=JSON.stringify(s);if(key===WA.key)return;WA.key=key;WA.spec=s;arenaClear();
  const [p0,p1,p2]=WA.P,r=WA.road;let fx=r.x,fy=r.y-30,z=1.2;WA.spawnT=.2;WA.castT=2.4;WA.skT=7;WA.payT=3;WA.lostT=0;WA.homeT=0;
  if(s.k==='tower'){const D=TOWERS[s.type];if(!D)return;
    const t=s.type==='gate'?arenaTower(arenaToll(),'gate',s.l,s.br):arenaTower(p0,s.type,s.l,s.br);
    /* a tower that never kills by itself gets a Roost beside it (the drum also a kiln: it beats for the towers round it) */
    if(['drum','farm','gate','spire'].includes(s.type)){arenaTower(p1,'roost',1,'a');if(s.type==='drum')arenaTower(p2,'kiln',1,'a')}
    const R=(s.br==='b'&&D.alt&&D.alt.range)||(D.range&&D.range[s.l])||160;z=clamp(400/(R*1.5+90),.7,1.3);
    fx=t&&s.type!=='gate'?lerp(t.x,r.x,.42):r.x;fy=(t&&s.type!=='gate'?lerp(t.y,r.y,.42):r.y)-30}
  else if(s.k==='hero'){if(!HEROES[s.kind])return;const h=makeHero(G.L,s.kind);G.hero=h;h.x=h.tx=r.x;h.y=h.ty=r.y-(h.def.fly?36:0);h.plot.anchors=h.def.fly?[]:anchorsFor(G.L,h.x,h.y);
    if(typeof hkSetRank==='function')hkSetRank(h,s.rank||1);h.hp=h.maxHp;h.auto=true;h.autoT=0;h.qCd=1.2;h.skillCd=2.5;h.rCd=6;
    if(s.kind==='mason'){const t=arenaTower(p0,'roost',1,'a');if(t)t.hp=t.maxHp*.45}fx=r.x;fy=r.y-44;z=1.25}
  else if(s.k==='spell'){if(!SPELL_BY[s.id])return;arenaTower(p0,'roost',0,'a');arenaTower(p1,'kiln',0,'a');WA.castT=0;WA.ph={st:0,T:2.5};if(s.id==='phoenix'){arenaTower(p2,'well',1,'a');WA.lostT=2}
    if(typeof spellsReset==='function'&&!G.spfx)spellsReset();G.ss=[{id:s.id,rank:s.rank||1,cd:0},null];fx=(p0.x+p1.x+r.x*2)/4;fy=(p0.y+p1.y+r.y*2)/4-26;z=1.05}
  WA.fx=fx;WA.fy=fy;WA.z=z;CAM.tz=null;CAM.z=clamp(z,CAM_MIN,CAM_MAX);World.zoom(CAM.z);camLook(fx,fy)}
function arenaMount(c){WA.cv=c;try{arenaCopy()}catch(e){}}

/* ---------- the battle's turn: companies, the hero's paid skill, the spell, the barn's pay ---------- */
function arenaHpK(){const s=WA.spec;return s.k==='tower'?[.3,.45,.62][Math.min(2,s.l)]:s.k==='hero'?.45+.1*(s.rank||1):1.1}
function arenaGroup(){const s=WA.spec,air=s.k==='tower'?WA_AIR(s.type):s.k==='hero'?!!(HEROES[s.kind].range||HEROES[s.kind].fly):['wrath','gale','doom','hour','hymn'].includes(s.id);
  const u=Math.random();let ty,n;if(air&&u<.25){ty='bat';n=2+(Math.random()*2|0)}else if(u<.36){ty='brute';n=1}else{ty=WA_FOES[(Math.random()*WA_FOES.length)|0];n=2+(Math.random()*3|0)}
  const k=arenaHpK();for(let i=0;i<n;i++){let e=null;try{e=spawn(ty,WA.pi)}catch(er){}if(!e)continue;e.pre=false;e.path=WA.path;e.d=Math.max(0,WA.d0-WA_IN-i*28);place(e);e.hp=e.maxHp=Math.max(20,Math.round(e.def.hp*k))}}
const waAlive=e=>!e.dead&&!e.out;
function arenaTick(dt){const s=WA.spec;if(!s||!G.warA)return;camLook(WA.fx,WA.fy);
  let n=0;for(const e of G.enemies){if(!waAlive(e))continue;n++;if(e.path===WA.path&&e.d>WA.d0+WA_OUT){if(e.tower&&e.slot>=0)e.tower.slots[e.slot]=null;e.tower=null;e.dead=true;e.out=true;e.outDone=true;e.deadT=1}}
  WA.spawnT-=dt;if(WA.spawnT<=0){WA.spawnT=s.k==='hero'?2.8:s.k==='spell'?2.4:3.4;if(n<WA_MAX)arenaGroup()}
  const near=G.enemies.filter(e=>waAlive(e)&&d2(e.x,e.y,WA.fx,WA.fy)<(s.k==='spell'?250:280)**2);   /* a spell waits until they are well inside the window */
  if(s.k==='hero'){const h=G.hero;if(!h)return;if(h.dead)h.downT=Math.min(h.downT,1.6);h.qCd=Math.min(h.qCd,4.5);h.skillCd=Math.min(h.skillCd,8);
    WA.skT-=dt;if(WA.skT<=0&&!h.dead&&near.length>=2){WA.skT=14;arenaSkill('r',true)}
    /* back to the bend soon after a rush, a step, a dive or a chase takes the hero out of the window */
    const far=d2(h.x,h.y,WA.road.x,WA.road.y)>(h.def.fly?110:80)**2;WA.homeT=far&&!h.moving&&!h.dash&&!h.zip&&!h.carry&&!h.dive?WA.homeT+dt:0;
    if(WA.homeT>1.3&&!h.dead){WA.homeT=0;releaseFrom(h);h.focus=null;h.tx=WA.road.x;h.ty=WA.road.y-(h.def.fly?36:0);h.moving=true}}
  else if(s.k==='spell'){const sl=G.ss&&G.ss[0];if(!sl)return;sl.cd=0;
    if(s.id==='phoenix'){arenaPhoenix(dt);return}
    /* once enemies are inside a tower's reach, every 5 s */
    WA.castT-=dt;if(WA.castT>0)return;const close=near.filter(e=>G.towers.some(t=>!t.dead&&t.type!=='levy'&&d2(e.x,e.y,t.x,t.y)<(reach(t)+20)**2));if(!close.length)return;
    if(s.id==='arms'&&G.towers.some(t=>t.type==='levy'&&!t.dead))return;   /* one levy at a time: a new one only once the last has gone (no "Only on open road") */
    const at=arenaAim(s.id,close);if(at&&castSpell(0,at[0],at[1]))WA.castT=5;else WA.castT=.4}
  else if(s.k==='tower'&&s.type==='farm'){WA.payT-=dt;if(WA.payT<=0){WA.payT=6;const t=G.towers.find(t=>t.type==='farm');if(t){try{farmPay(t)}catch(e){}}}}}
/* Phoenix ash (the Wraith keep in the dead world) is once a road, and a raised ghost falls for good: so the room builds the Moonwell afresh each time round.
   0 standing (2.5 s, then it falls), 1 fallen (1.6 s, then the spell), 2 risen (5 s, then round again) */
function arenaPhoenix(dt){const P=WA.P[2],S=WA.ph||(WA.ph={st:0,T:2.5});if(!P)return;const w=G.towers.find(t=>t.plot===P&&!t.dead);S.T-=dt;if(S.T>0)return;
  const fresh=()=>{P.rubble=0;P.grave=null;G.lost=null;const t=arenaTower(P,'well',1,'a');if(t)t.buildT=0;S.st=0;S.T=3};
  if(S.st===0){if(w){destroyTower(w);S.st=1;S.T=1.6}else fresh()}
  else if(S.st===1){if(G.lost&&!P.tower){G.ss[0].cd=0;if(castSpell(0,0,0)){S.st=2;S.T=5;return}}fresh()}
  else{if(w){S.st=0;S.T=0}else fresh()}}
/* where a spell goes: the thickest knot on foot, the front of the company, the toughest one, or nowhere in particular */
function arenaAim(id,near){const S=SPELL_BY[id];if(!S)return null;if(S.aim==='none')return near.length>=2||id==='hymn'?[0,0]:null;
  const foot=near.filter(e=>!e.def.fly);
  if(id==='doom'){let b=null;for(const e of near)if(!b||e.hp>b.hp)b=e;return b?[b.x,b.def.fly?b.y-46:b.y-b.def.h*.5]:null}
  if(id==='thorn'){let b=null,bn=0;for(const e of foot){let k=0;for(const o of foot)if(d2(o.x,o.y,e.x,e.y)<70*70)k++;if(k>bn){bn=k;b=e}}return b?[b.x,b.y]:null}
  let lead=null;for(const e of(foot.length?foot:near))if(e.path===WA.path&&(!lead||e.d>lead.d))lead=e;if(!lead)return null;
  if(id==='arms'){for(const k of[46,90,0,140,-40]){pathAt(WA.path,clamp(lead.d+k,0,WA.path.len-80),TMP);if(stakeSpot(TMP.x,TMP.y))return[TMP.x,TMP.y]}return null}
  return[lead.x,lead.y]}
/* a hero's skill now: the War Room's Q, E and R icons, and R every so often by itself (no gold) */
function arenaSkill(key,quiet){const h=G.hero;if(!WA.on||!WA.spec||WA.spec.k!=='hero'||!h||h.dead)return false;const mute=fn=>typeof haQuiet==='function'?haQuiet(fn):!!fn();
  if(key==='q'){h.qCd=0;return mute(()=>heroQuick(null,null))}
  if(key==='e'){h.skillCd=0;return mute(()=>heroSkill())}
  if(key==='r'&&h.def.r&&typeof HK_R!=='undefined'){let ok=false;try{ok=HK_R[h.kind](h,hkPow(h))}catch(e){}if(ok){h.rCd=HK_REST;h.skA=0;text(h.def.r.name,h.x,h.y-h.def.top[0]*1.12-30,'#ffd27a',20)}else if(!quiet)SFX.deny();return ok}
  return false}

/* ---------- the window: the part of the battle's picture round the arena, every frame it is drawn ---------- */
function arenaCopy(){const c=WA.cv;if(!c||!c.isConnected)return;const w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;const k=cv.width/VW,pw=Math.max(1,Math.round(w*k)),ph=Math.max(1,Math.round(h*k));
  if(c.width!==pw||c.height!==ph){c.width=pw;c.height=ph}const s=camS(WA.fx,WA.fy),sx=clamp(Math.round((s.x-w/2)*k),0,Math.max(0,cv.width-pw)),sy=clamp(Math.round((s.y-h/2)*k),0,Math.max(0,cv.height-ph));
  const x=c.getContext('2d');x.globalCompositeOperation='copy';x.drawImage(cv,sx,sy,Math.min(pw,cv.width),Math.min(ph,cv.height),0,0,pw,ph);x.globalCompositeOperation='source-over'}
{const r0=render;render=function(){r0.apply(this,arguments);if(WA.on&&WA.cv){try{arenaCopy()}catch(e){}}}}
{const u0=update;update=function(dt){u0(dt);if(WA.on&&G.mode==='war'){try{arenaTick(dt)}catch(e){if(!arenaTick.err){arenaTick.err=1;console.error(e)}}}}}
/* any other battle (the title's, a road) is not the room's */
{const s0=setupLevel;setupLevel=function(){G.warA=false;return s0.apply(this,arguments)}}
/* the hero's pictures on the ground and over it are drawn only in a battle (0486j-herodraw.js): the room's hero is one */
for(const nm of['hkDrawGround','hkTop']){const f0=window[nm];if(typeof f0!=='function')continue;window[nm]=function(){if(G.mode!=='war')return f0.apply(this,arguments);G.mode='bench';try{return f0.apply(this,arguments)}finally{G.mode='war'}}}

/* ---------- the Almanac: the enemies and the rules of the long night ---------- */
const almFirst=()=>{const ks=Object.keys(DEAD?ZENEMIES:ENEMIES);return ks.find(k=>UI.known&&UI.known(k))||ks[0]};
const ALM_OLD='Towers appear here once their road is open, heroes once they are unlocked, and enemies once you have faced them.';
function almTrim(){const bt=$('bookT'),bs=$('bookS');if(!bt)return;for(const p of document.querySelectorAll('#bookR .lead'))if(p.textContent===ALM_OLD||p.textContent===LT(ALM_OLD))p.textContent='Enemies appear here once you have faced them.';bt.hidden=true;if(bt.previousElementSibling&&bt.previousElementSibling.tagName==='H3')bt.previousElementSibling.hidden=true;if(bs)bs.hidden=true;const sh=$('bookSH');if(sh)sh.hidden=true;
  if(!$('almWar')){const d=document.createElement('div');d.id='almWar';d.innerHTML='<span>Towers, heroes and spells are in the War Room.</span>';const b=document.createElement('button');b.className='btn sm';b.textContent='War Room ›';
    b.onclick=()=>{SFX.click();UI.go(()=>warOpen(null,null))};d.appendChild(b);bt.parentNode.insertBefore(d,bt.parentNode.firstChild)}}

/* ---------- once everything is loaded ---------- */
queueMicrotask(()=>{if(typeof UI==='undefined')return;
  /* the War Room's window: the battle runs while the room shows */
  const sw=$('sWar');if(sw)new MutationObserver(()=>{if(sw.hidden)arenaOff()}).observe(sw,{attributes:true,attributeFilter:['hidden']});
  const b0=UI.book;UI.book=function(sel){if(sel&&(TOWERS[sel]||HEROES[sel]||SPELL_BY[sel]))sel=almFirst();const r=b0.call(this,sel);
    if(!document.querySelector('#bookE .ent.on,#bookN .ent.on'))b0.call(this,almFirst());almTrim();return r};
  /* the map's plaque: every star won (the War Room's says what is left for twins) */
  const s0=UI.select;UI.select=function(){const r=s0.apply(this,arguments);const b=$('balStars');if(b){b.innerHTML=ICON.starOn.replace('<svg','<svg class="ic"')+`<span>${Save.earned()}</span>`;b.title=LT('Stars won')}return r};
  /* older saves: twins already opened stay open and cost nothing (d.tw2 marks the save as moved over) */
  const d=Save.data;if(d&&!d.tw2){if(d.tw)for(const k in d.tw)d.tw[k]=0;d.tw2=true;Save.store()}});
{const st=document.createElement('style');st.textContent=`
#almWar{display:flex;align-items:center;gap:10px;margin:0 0 12px;padding:8px 10px;border-radius:12px;background:#161a31;border:2px solid #c9a24a;font-size:14px;font-weight:700;color:#e6e2d4;line-height:1.25}
#almWar span{flex:1}#almWar .btn{flex:none}
body.dead #almWar{background:#16070a;border-color:#ff5a4a}`;document.head.appendChild(st)}
