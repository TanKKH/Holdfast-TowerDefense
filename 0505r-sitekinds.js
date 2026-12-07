/* ================= the title's abilities, Warchiefs in the sandbox, build sites and uneven layouts, the boss mid-wave, Gorrath from the lava,
   the crossings' background sound, the Midge, blasts that catch flyers =================
   - The title's battle: half its towers stand at level 3 with abilities bought (one crowned, with a rank III), charged to go off within seconds.
   - The sandbox's Send enemies panel: Send a Warchief (the road's own kind; the Midge is in the list by itself).
   - Build sites: no label under the ring (its buttons covered it). A special site (high ground, blessed, cursed) has a small ? at the bottom of
     its ring: tap it for a card. The Almanac has a Build sites row: every kind, what it does, where.
   - High ground: 20% more reach. Blessed ground (a tower there hits 20% harder) and cursed ground (40% harder, but it takes twice the harm),
     one or two on each road, dressed for their land (pictures in 0505r-siteart.js).
   - The roads' sites are laid out unevenly: strongholds where many sites stand together and open stretches with few (SITES2, checked against
     the game's own roadNear/anchorsFor/inWater/sceneAt/decorBlock).
   - A wave with a boss lets the boss in half way through its other companies (BOSS_MID), so it comes among the crowd, not ahead of it.
   - Gorrath (and in the dead world what is left of him) climbs out of the Caldera's lava at the last wave: the lava bulges and bursts, he rises for 3.4 s
     (nothing touches him until the last half second), then walks onto the ring road; the pool crusts over behind him.
   - The two crossings (the Hollowing, the dawn) have a looped background sound (bgs_hollow, bgs_dawn from the sound pack; silent without it).
   - The Midge: a tiny fly, one hit kills it, but every few seconds each one buds a copy (MIDGE). Copies pay nothing. A few come on the Vale, the Dunes
     and the Caldera.
   - Blasts (kegs, shells, cannonballs, the Heart's lava, the dragon rocket) catch flyers over the spot they burst; a tower still cannot aim at one. */

/* ---------- the title's battle uses abilities ---------- */
function demoAbil(){if(typeof abOf!=='function'||(typeof Bench!=='undefined'&&Bench.on))return;let n=0;
  for(const t of G.towers){if(t.dead||t.def.temp||t.special)continue;const D=TOWERS[t.type],max=D.max||3;if(t.lvl===2&&max>=3&&n%2===0)upgradeTower(t,true,D.alt&&Math.random()<.5?'b':'a');t.buildT=1;t.pop=0;
    const A=abOf(t);if(!A)continue;n++;if(!G.crowned&&typeof crownTower==='function'&&n===2){try{crownTower(t,true)}catch(e){}}
    for(let i=0;i<2;i++){A.r[i]=t.crown&&i===0?3:1+((n+i)%2);const id=A.ids[i];if(AB_BUY[id])AB_BUY[id](t,A.s[i],A.r[i]);if(AB[id].cd)A.c[i]=.55+Math.random()*.4}}
  G.gold=0}
{const s0=setupLevel;setupLevel=function(i,demo,ti,sandbox,vis){const r=s0.apply(this,arguments);if(demo)demoAbil();return r}}

/* ---------- the sandbox: send a Warchief (05-ui.js calls sbFoesMore in the Send enemies panel) ---------- */
function sbFoesMore(add,again){const O=G.L&&typeof LONG!=='undefined'&&LONG[G.L.id],k=O&&O.mb||'brute';
  add(LT('Send a Warchief')+': '+LT(EDEF(k).name),()=>{SFX.horn();G.spawns.push({t:G.waveT,type:k,p:(Math.random()*G.L.P.length)|0,v:'m'});G.spawns.sort((a,b)=>a.t-b.t)})}

/* ---------- build sites: high ground sees farther, blessed and cursed ground ---------- */
const HIGH_K=1.2,GROUND_K={bless:1.2,curse:1.4},CURSE_HURT=2;
{const r0=reachK;reachK=t=>r0(t)*(t&&t.plot&&t.plot.hi?HIGH_K/1.15:1)}
{const s0=spReach;spReach=function(plot,k){return s0(plot,k)*(plot&&plot.hi&&!plot.special?HIGH_K:1)}}
SITE_TEXT.hi='High ground: 20% more reach';SITE_TEXT.bless='Blessed ground: a tower here hits 20% harder';SITE_TEXT.curse='Cursed ground: a tower here hits 40% harder, but takes twice the harm';
const siteGround=q=>q&&!q.special&&!q.toll?(q.bless?'bless':q.curse?'curse':''):'';
/* the battle's plots carry the ground (the road's L.plots arrays hold it, as they hold hi) */
{const s0=setupLevel;setupLevel=function(){const r=s0.apply(this,arguments);const L=G.L;if(L&&L.plots)for(const p of G.plots){const q=L.plots.find(q=>q[0]===p.x&&q[1]===p.y);if(q){p.bless=!!q.bless;p.curse=!!q.curse}}G.mdN=0;G.lavaP=[];return r}}
/* a tower's blows on its ground: every hit the tower makes passes through critAt at its own spot; the men of a yard through troopDef */
let GR_AT=null;
function groundAt(x,y){if(!G.plots)return 1;if(!GR_AT||GR_AT.L!==G.L||GR_AT.P!==G.plots||GR_AT.n!==G.plots.length){GR_AT={L:G.L,P:G.plots,n:G.plots.length,ps:G.plots.filter(p=>p.bless||p.curse)}}
  for(const p of GR_AT.ps)if(p.tower&&!p.tower.dead&&Math.abs(p.x-x)<3&&Math.abs(p.y-y)<3)return GROUND_K[p.bless?'bless':'curse'];return 1}
{const c0=critAt;critAt=function(x,y){const v=c0(x,y);return GR_AT&&!GR_AT.ps.length&&GR_AT.L===G.L&&GR_AT.P===G.plots?v:v*groundAt(x,y)}}
{const t0=troopDef;troopDef=function(t){const d=t0(t);const g=siteGround(t&&t.plot);if(g)d.dmg*=GROUND_K[g];return d}}
{const h0=hurtTower;hurtTower=function(t,amt,src,kind){if(t&&t.plot&&t.plot.curse&&!t.hero&&!t.troop)amt*=CURSE_HURT;return h0.call(this,t,amt,src,kind)}}
/* the pictures: the base is painted into the map once, in place of the ring of stones; a little movement each frame on the ground */
{const b0=plotBase;plotBase=function(c,x,y,th,dz){const L=PB_L,q=L&&L.plots&&L.plots.find(q=>q[0]===x&&q[1]===y);
    if(q&&q.bless&&typeof siteBlessBase==='function'){siteBlessBase(c,x,y,th,dz,L.theme);return}
    if(q&&q.curse&&typeof siteCurseBase==='function'){siteCurseBase(c,x,y,th,dz,L.theme);return}return b0.apply(this,arguments)}}
{const g0=drawHordeGround;drawHordeGround=function(c,t){g0(c,t);if(typeof siteLive!=='function'||!G.plots)return;for(const p of G.plots){const k=p.bless?'bless':p.curse?'curse':'';if(k)siteLive(c,p.x,p.y,k,!!G.dead,G.L.theme,t)}}}
/* no label under the ring: the ring's buttons would cover it */
siteTag=function(){};

/* ---------- what a site is: the ? on a special site's ring, the Almanac's Build sites ---------- */
const SITE_INFO={
  wall:{name:'Wall site',text:'A ring of stones beside the road. A tower here stands in the walkers\' way: they stop at its gate and fight it, so a holder (an Ironhold, a Muster yard) keeps the road from here.'},
  back:{name:'Back site',text:'A timber deck behind the line. Walkers pass it by; only throwers, catapults and flyers reach a tower here. A place for shooters that should not be held up.'},
  hi:{name:'High ground',text:'A terrace on a hill. A tower here sees 20% farther.'},
  bless:{name:'Blessed ground',text:'Old stones that still remember a blessing. A tower here hits 20% harder (the men of a Muster yard too).'},
  curse:{name:'Cursed ground',text:'Black stones that want blood. A tower here hits 40% harder (the men of a Muster yard too), but it takes twice the harm.'},
  gold:{name:'Golden site',text:'Each road has a tower of its own, raised only here. Some start as a ruin to repair.'},
  toll:{name:'Toll site',text:'Only a Toll gate stands here: everyone who walks under its bar pays a share of their bounty.'}};
const SITE_ROADS=k=>LEVELS.filter(L=>(L.plots||[]).some(q=>k==='hi'?q.hi||(L.hills||[]).length:k==='bless'?q.bless:k==='curse'?q.curse:false)).map(L=>LT(LN(L)));
/* a small picture of a site (the Almanac, the card) */
function siteKindIcon(k,size){const cv=document.createElement('canvas'),z=2;cv.width=cv.height=size*z;const c=cv.getContext('2d'),L=LV(k==='curse'?'fen':k==='hi'?'vale':'vale'),th=TH(L),dz=!!DEAD;
  const sc=z*size/(k==='bless'||k==='curse'?150:k==='hi'?124:84);c.setTransform(sc,0,0,sc,size*z/2,size*z*(k==='bless'||k==='curse'?.6:.56));
  if((k==='bless'||k==='curse')&&typeof siteIcon==='function')siteIcon(c,k,dz,L.theme,0);
  else if(k==='back'&&typeof backDeck==='function')backDeck(c,0,0,th,dz);
  else if(k==='hi'){c.fillStyle=dz?'rgba(20,0,4,.35)':'rgba(30,40,20,.3)';ell(c,0,14,56,24);c.fill();ell(c,0,8,52,22);fs(c,dz?'#4a2c2e':'#8fae5e',OUT,2);ell(c,0,2,40,16);c.fillStyle=dz?'#5a3a3c':'#a3c06c';c.fill();plotBase(c,0,0,th,dz)}
  else if(k==='gold'){plotBase(c,0,0,th,dz);c.strokeStyle='#f4c542';c.lineWidth=3;ell(c,0,0,36,15);c.stroke()}
  else if(k==='toll'){plotBase(c,0,0,th,dz);line(c,-26,-4,-26,-30,OUT,5);line(c,-26,-4,-26,-30,'#8a6a3a',3);line(c,-26,-28,30,-22,OUT,5);line(c,-26,-28,30,-22,'#d8c070',3)}
  else plotBase(c,0,0,th,dz);
  cv.style.width=cv.style.height=size+'px';return cv}
function siteHelp(plot,M){const g=siteGround(plot),k=g||(plot.hi&&!plot.special&&!plot.toll?'hi':'');if(!k)return;const b=M.option(0,106,'<b class="sq">?</b>',null,.12);b.classList.add('mini','siteQ','sq_'+k);
  b.setAttribute('aria-label',LT(SITE_INFO[k].name));b.onclick=()=>{SFX.click();M.mark(b);G.pick=null;const I=M.info,kind=siteKind(plot);
    I.innerHTML=`<h3>${LT(SITE_INFO[k].name)}</h3><div class="role">${LT(kind==='back'?'Back site':kind==='hi'?'High ground':'Wall site')}</div><p>${LT(SITE_INFO[k].text)}</p><p class="tip">${LT('Every kind of site is in the Almanac.')}</p>`;
    const ic=siteKindIcon(k,96);ic.className='siteIc';I.insertBefore(ic,I.children[1]);I.hidden=false}}
(function(){const st=document.createElement('style');st.textContent=`
.opt.siteQ{display:grid;place-items:center;border-radius:50%}
.opt.siteQ b.sq{font:900 21px/1 "Alegreya Sans",sans-serif;color:#fff3c8;text-shadow:0 2px 0 rgba(0,0,0,.6)}
.opt.siteQ.sq_bless{background:radial-gradient(circle at 38% 30%,#ffe9a6,#a8801c 74%)}.opt.siteQ.sq_bless b.sq{color:#3a2508;text-shadow:0 1px 0 rgba(255,255,255,.5)}.opt.siteQ.sq_curse{background:radial-gradient(circle at 38% 30%,#b58cff,#3a1a5c 74%)}
.opt.siteQ.sq_hi{background:radial-gradient(circle at 38% 30%,#cfe8ff,#3a6a9a 74%)}
#info .siteIc{float:right;margin:0 0 6px 10px;border-radius:10px;background:radial-gradient(#3a437c,#161a31)}
.bookR .big.siteBig{display:grid;place-items:center}`;document.head.appendChild(st)})();
/* the Almanac: a Build sites row under the enemies, filled every time the book draws its rows */
const SITE_BOOK=['wall','back','hi','bless','curse','gold','toll'];
function siteBookRow(){const bt=document.getElementById('bookT'),be=document.getElementById('bookE');if(!bt||!be)return;let g=document.getElementById('bookX');
  if(!g){const h=document.createElement('h3');h.id='bookXH';h.textContent=LT('Build sites');g=document.createElement('div');g.className='grid';g.id='bookX';be.after(h,g)}
  else document.getElementById('bookXH').textContent=LT('Build sites');
  g.innerHTML='';for(const k of SITE_BOOK){const b=document.createElement('button');b.className='ent';b.title=LT(SITE_INFO[k].name);b.setAttribute('aria-label',b.title);b.appendChild(siteKindIcon(k,54));
    b.onclick=()=>{SFX.click();for(const o of document.querySelectorAll('#sBook .ent.on'))o.classList.remove('on');b.classList.add('on');sitePage(k)};g.appendChild(b)}}
function sitePage(k){const R=document.getElementById('bookR');if(!R)return;R.innerHTML='';R.scrollTop=0;const big=document.createElement('div');big.className='big siteBig';big.appendChild(siteKindIcon(k,150));R.appendChild(big);
  const add=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;e.innerHTML=html;R.appendChild(e);return e};
  add('h3','',LT(SITE_INFO[k].name));add('div','role',LT('A build site'));add('p','',LT(SITE_INFO[k].text));
  if(k==='bless'||k==='curse'||k==='hi'){const r=SITE_ROADS(k);if(r.length)add('p','',LT('Found on')+': '+r.join(', ')+'.')}
  add('div','beat','<b>'+LT('Where to fight.')+'</b> '+LT('Some stretches of road have many sites close together, others hardly any. Hold where the sites gather; walkers cross the open stretches untouched.'))}
{const T=()=>{const bt=document.getElementById('bookT');if(!bt){setTimeout(T,500);return}new MutationObserver(()=>{if(!document.getElementById('bookX')||bt.children.length)siteBookRow()}).observe(bt,{childList:true})};T()}

/* ---------- the layouts: strongholds and open stretches ---------- */
const SITES2={
  vale:{"plots":[[1280,650],[1370,735],[420,300],[520,280],[340,420],[240,440],[500,450],[590,430],[600,760],[850,400],[910,470],[1060,500],[990,600],[1080,650],[1500,620],[1600,660],[1560,770],[1490,880],[1780,740]],"hills":[{"x":1325,"y":695,"rx":120,"ry":58,"sites":[[1280,650],[1370,735]]}],"bless":[[600,760]],"curse":[]},
  fen:{"plots":[[1130,120],[1240,150],[490,600],[340,520],[330,660],[610,610],[300,430],[580,710],[1460,220],[1330,320],[1260,380],[870,800],[870,960],[720,990],[750,780],[630,920],[1830,530],[1960,550],[1940,690],[1940,450],[1850,680],[1860,410],[700,200],[1560,960],[1620,250]],"hills":[{"x":1185,"y":135,"rx":110,"ry":50,"sites":[[1130,120],[1240,150]]}],"bless":[],"curse":[[490,600]]},
  dunes:{"plots":[[1240,395],[1360,970],[300,200],[450,190],[380,370],[220,400],[110,320],[260,1110],[370,1080],[330,1000],[400,1220],[160,1010],[1130,200],[1270,130],[1110,340],[1480,1160],[1560,930],[1620,1020],[1410,1220],[2050,730],[2290,620],[2290,780],[2070,870],[2280,530],[2400,830],[900,1050]],"hills":[{"x":1240,"y":400,"rx":95,"ry":45,"sites":[[1240,395]]},{"x":1360,"y":975,"rx":95,"ry":45,"sites":[[1360,970]]}],"bless":[[900,1050]],"curse":[[2050,730]]},
  frost:{"plots":[[1700,420],[1640,820],[140,490],[230,640],[150,740],[280,790],[100,880],[950,100],[870,290],[1000,300],[720,250],[700,100],[2000,420],[2150,440],[1990,320],[2150,320],[1880,540],[1950,810],[2150,820],[2050,700],[2000,920],[1820,900],[1100,960],[1230,1150],[1050,1170],[1400,1200],[1350,300],[450,520],[1300,540],[500,1150]],"hills":[{"x":1700,"y":425,"rx":95,"ry":45,"sites":[[1700,420]]},{"x":1640,"y":825,"rx":95,"ry":45,"sites":[[1640,820]]}],"bless":[],"curse":[[950,100]]},
  ash:{"plots":[[1250,1180],[480,960],[300,950],[600,1070],[380,1170],[710,940],[520,1180],[340,500],[1060,200],[1080,340],[1000,120],[1230,100],[1300,190],[1220,340],[2100,760],[1600,960],[1900,960],[2040,960],[2100,1040],[1960,1170],[1960,1260],[2120,1200],[2290,1110],[1400,1040],[1410,1180],[1150,1060],[1090,1130],[1370,1260]],"hills":[{"x":1250,"y":1185,"rx":95,"ry":45,"sites":[[1250,1180]]}],"bless":[[340,500]],"curse":[[1600,960]]}};
/* the answer's zones on Frostfang sit on its strongholds (zones at 20/50/80% of each way missed them; a zone on every stronghold starved
   the Muster yard kits; these five win with every kit) */
if(typeof ANSWER_FIX!=='undefined')ANSWER_FIX.frost=Object.assign({},ANSWER_FIX.frost||{},{zones:[[0,.12],[1,.1],[1,.5],[0,.6],[1,.88]]});
/* radii clamped at 0: an effect past the end of its life can ask for a negative radius, and canvas ellipse() throws on one, losing the frame */
ell=function(c,x,y,rx,ry){c.beginPath();c.ellipse(x,y,rx>0?rx:0,ry>0?ry:0,0,0,TAU)};
if(SITES2)for(const id in SITES2){const L=LV(id),S=SITES2[id];if(!L||!SITES[id])continue;const pl=S.plots.map(q=>{const a=[q[0],q[1]];if((S.bless||[]).some(b=>b[0]===q[0]&&b[1]===q[1]))a.bless=true;if((S.curse||[]).some(b=>b[0]===q[0]&&b[1]===q[1]))a.curse=true;return a});
  SITES[id].plots=S.plots;SITES[id].hills=S.hills;L.plots=pl;L.hills=S.hills;L.P=null}

/* ---------- the boss comes half way through its wave ---------- */
const BOSS_MID=.5;
{const s0=startWave;startWave=function(){const w=G.wave,r=s0.apply(this,arguments);if(G.wave!==w&&G.spawns&&G.spawns.length)bossMid();return r}}
function bossMid(){const S=G.spawns,isB=s=>{const D=EDEF(s.type);return !!(D&&D.boss)},bs=S.filter(isB),os=S.filter(s=>!isB(s));if(!bs.length||!os.length)return;
  const end=os.reduce((m,s)=>Math.max(m,s.t),0),t0=bs.reduce((m,s)=>Math.min(m,s.t),1e9),sh=end*BOSS_MID-t0;if(sh<=0)return;for(const s of bs)s.t=Math.round((s.t+sh)*10)/10;S.sort((a,b)=>a.t-b.t)}

/* ---------- Gorrath climbs out of the lava ---------- */
const LRISE={rise:3.4,safe:.5,cool:2.6,deep:14};
const LAVA_CRY={l:'He climbs out of the fire',d:'He climbs out of the black blood'};
function lavaPoint(path,r){let best=null,bd=1e9;const a=path.pts,n=a.length;for(let i=Math.floor(n*.03);i<n*.35;i+=2){const q=a[i],rim=ringRim(r,q[0],q[1]);if(rim<bd){bd=rim;best={i,x:q[0],y:q[1]}}}if(!best)return null;
  let x=best.x,y=best.y;const dx=r.cx-x,dy=r.cy-y,l=Math.hypot(dx,dy)||1;for(let s=0;s<600&&ringRim(r,x,y)>-LRISE.deep;s+=4){x=best.x+dx/l*s;y=best.y+dy/l*s}return{d:best.i*STEP,x,y}}
{const s0=spawn;spawn=function(type,pi,bi){const D=EDEF(type),L=G.L;
    const lava=D&&D.boss&&L&&L.id==='ash'&&L.ring&&typeof ringRim==='function'&&!G.demo&&bi==null&&(G.sandbox||G.waves&&G.wave===G.waves.length-1)&&!G.enemies.some(o=>!o.dead&&o.def.boss);
    if(!lava)return s0.apply(this,arguments);const c0=D.cry;D.cry=LAVA_CRY[G.dead?'d':'l'];let e;try{e=s0.apply(this,arguments)}finally{D.cry=c0}if(!e)return e;
    const q=lavaPoint(e.path,L.ring);if(!q)return e;e.pre=false;e.d=q.d;e.ex=e.ey=0;place(e);e.ex=q.x-e.bx;e.ey=q.y-e.by;e.walkIn=true;place(e);
    e.lavaT=e.lavaM=LRISE.rise;e.riseT=e.riseMax=LRISE.rise;e.under=true;e.lx=q.x;e.ly=q.y;e.burst=0;G.shake=Math.max(G.shake,.5);SFX.thump();return e}}
function lavaStep(dt){for(const e of G.enemies){if(!(e.lavaT>0))continue;if(e.dead){e.lavaT=0;continue}e.lavaT-=dt;e.under=e.lavaT>LRISE.safe;const u=1-e.lavaT/e.lavaM,x=e.lx,y=e.ly;
    if(!e.burst&&u>.2){e.burst=1;G.shake=1;SFX.boom();SFX.play('fire',x);fx({k:'flash',x,y:y-20,r:90,life:.25});fx({k:'ring',x,y:y+2,r0:14,r1:130,life:.6,col:G.dead?'255,50,40':'255,150,50',lw:6});fx({k:'fire',x,y,r:60,life:3.5,tick:0});
      for(let i=0;i<26;i++){const a=rand(TAU),s=rand(60,230);part(x,y-6,Math.cos(a)*s,Math.sin(a)*s*.5-rand(80,200),rand(.5,1.1),rand(3,7),G.dead?pick(['#8e1418','#ff3a3a','#2a0e12']):pick(['#ff9a2a','#ffe08a','#e2551c','#3b2c2e']),i%3?'dot':'chunk')}}
    if(u>.2&&rand()<dt*14)part(x+rand(-30,30),y-rand(0,10),rand(-20,20),rand(-120,-50),rand(.4,.8),rand(2.5,4.5),G.dead?'#ff4a3a':'#ffb347','dot');
    if(e.lavaT<=0){e.lavaT=0;e.under=false;G.lavaP.push({x,y,t:0});SFX.boss(e)}}
  for(let i=G.lavaP.length-1;i>=0;i--){const p=G.lavaP[i];p.t+=dt;if(p.t>LRISE.cool)G.lavaP.splice(i,1)}}
{const u0=update;update=function(dt){const r=u0(dt);if(G.lavaP&&(G.mode==='play'||G.mode==='bench'))lavaStep(dt);return r}}
function lavaPoolDraw(c,x,y,u,cool,t){if(typeof lavaRisePool==='function'){lavaRisePool(c,x,y,u,cool,!!G.dead,t);return}
  const a=1-cool,g=Math.min(1,u*4);c.save();c.globalAlpha=a;ell(c,x,y,40*g+10,17*g+4);c.fillStyle=G.dead?'#5a0d12':'#e2551c';c.fill();ell(c,x,y,26*g+6,10*g+3);c.fillStyle=G.dead?'#ff3a3a':'#ffd36b';c.fill();c.restore()}
{const g0=drawHordeGround;drawHordeGround=function(c,t){g0(c,t);if(!G.lavaP)return;for(const e of G.enemies)if(e.lavaT>0&&!e.dead)lavaPoolDraw(c,e.lx,e.ly,1-e.lavaT/e.lavaM,0,t);for(const p of G.lavaP)lavaPoolDraw(c,p.x,p.y,1,p.t/LRISE.cool,t)}}
/* while he rises: his picture lowered into the pool and cut at its surface, the near lip of the pool over him */
{const r0=renderEnemy;renderEnemy=function(c,e){if(!(e.lavaT>0)||e.dead)return r0(c,e);const u=1-e.lavaT/e.lavaM,show=clamp((u-.2)/.8,0,1);if(show<=0)return;
    const D=e.def,sy=(1-show)*(1-show)*D.h*ES*1.25,rt=e.riseT,y0=e.y;c.save();c.beginPath();c.rect(e.x-260,e.y-460,520,458);c.clip();e.riseT=0;e.y=y0+sy;try{r0(c,e)}finally{e.y=y0;e.riseT=rt;c.restore()}
    if(typeof lavaRiseFront==='function')lavaRiseFront(c,e.x,e.y,u,!!G.dead,G.time)}}

/* ---------- the crossings' background sound ---------- */
const BGS={vol:{bgs_hollow:1.5,bgs_dawn:1.4},
cur:null,bufs:{},want:null,iv:0};
function bgsBuf(n,cb){if(BGS.bufs[n])return cb(BGS.bufs[n]);const a=SFX.ac;if(!a||typeof SFX_FILES==='undefined'||!SFX_FILES[n])return;let ab;
  try{const s=atob(SFX_FILES[n]),u=new Uint8Array(s.length);for(let j=0;j<s.length;j++)u[j]=s.charCodeAt(j);ab=u.buffer}catch(e){return}
  try{const p=a.decodeAudioData(ab,b=>{BGS.bufs[n]=b;cb(b)},()=>{});if(p&&p.catch)p.catch(()=>{})}catch(e){}}
function bgsPlay(n){bgsStop(.8);BGS.want=n;if(SFX.muted)return;bgsBuf(n,b=>{const a=SFX.ac;if(BGS.want!==n||!a||a.state!=='running'||!SFX.master)return;const src=a.createBufferSource(),g=a.createGain(),t=a.currentTime;src.buffer=b;src.loop=true;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(BGS.vol[n]||.7,t+2);src.connect(g);g.connect(SFX.master);src.start();BGS.cur={n,src,g};
    clearInterval(BGS.iv);BGS.iv=setInterval(()=>{const vis=id=>{const s=document.getElementById(id);return s&&!s.hidden};if(!vis('sEnd')&&!vis('sRev')&&!vis('sDawn'))bgsStop(3)},400)})}
function bgsGain(k,s){const c=BGS.cur,a=SFX.ac;if(!c||!a)return;const t=a.currentTime;try{c.g.gain.cancelScheduledValues(t);c.g.gain.setValueAtTime(c.g.gain.value,t);c.g.gain.linearRampToValueAtTime((BGS.vol[c.n]||.7)*k,t+s)}catch(e){}}
function bgsStop(s){BGS.want=null;clearInterval(BGS.iv);const c=BGS.cur,a=SFX.ac;if(!c||!a)return;BGS.cur=null;const t=a.currentTime;try{c.g.gain.cancelScheduledValues(t);c.g.gain.setValueAtTime(c.g.gain.value,t);c.g.gain.linearRampToValueAtTime(0,t+s);c.src.stop(t+s+.05)}catch(e){}}
function revAt(rv,t,fn){const q=rv.q;let i=q.findIndex(e=>e[0]>t);if(i<0)i=q.length;q.splice(i,0,[t,fn])}
for(const k of['start','dawn']){const f0=Rev[k];Rev[k]=function(){const r=f0.apply(this,arguments);const rv=G.rev;if(rv&&rv.q)revAt(rv,2.4,()=>bgsPlay(k==='dawn'?'bgs_dawn':'bgs_hollow'));return r}}
{const t0=Rev.title;Rev.title=function(){const r=t0.apply(this,arguments);bgsGain(.6,3);return r}}

/* ---------- the Midge ---------- */
const MIDGE={every:5,jit:1.5,fam:4,all:24,last:.85};
ENEMIES.midge={name:'Midge',trait:'A tiny biting fly: one hit kills it. Every few seconds each one buds another, so a few become a cloud. Only the first ones pay.',hp:1,spd:50,gold:5,fly:true,armor:0,lives:1,h:14,r:6,toll:0,abil:'midge'};
if(typeof ZENEMIES!=='undefined')ZENEMIES.midge=Object.assign({},ENEMIES.midge,{name:'Carrion fly',trait:'A fat fly off the dead. One hit kills it. Every few seconds each one buds another, so a few become a cloud. Only the first ones pay.'});
HORDE_BEAT.midge='Kill them while they are few: towers that hit many at once (a Volley Tower, a Moonwell\'s leaping bolt, a Kiln\'s keg bursting under them) clear a cloud.';if(typeof DBEAT!=='undefined')DBEAT.midge=HORDE_BEAT.midge;
ABIL.midge=function(e,dt){if(e.fam==null)e.fam=++G.mdN;if(e.bud==null)e.bud=MIDGE.every+rand(-MIDGE.jit,MIDGE.jit);e.bud-=dt;
  if(e.bud<=0&&!e.pre&&e.path&&e.d>0&&e.d<e.path.len*MIDGE.last){e.bud=MIDGE.every+rand(-MIDGE.jit,MIDGE.jit);let f=0,a=0;for(const o of G.enemies)if(!o.dead&&o.type==='midge'){a++;if(o.fam===e.fam)f++}
    if(f<MIDGE.fam&&a<MIDGE.all){const c=mkEnemy('midge',e.path,Math.max(1,e.d-rand(6,16)),clamp(e.off+rand(-12,12),-20,20));c.clone=true;c.fam=e.fam;c.gm=0;c.bud=MIDGE.every+rand(0,MIDGE.jit);c.age=0;lateStamp(c);c.gm=0;place(c);G.enemies.push(c);
      for(let i=0;i<4;i++)part(c.x+rand(-5,5),c.y-46+rand(-5,5),rand(-30,30),rand(-30,10),rand(.25,.45),rand(2,3),G.dead?'#c9d08a':'#f2e6a0','dot')}}
  return false};
if(typeof NEW_ART!=='undefined'&&typeof MIDGE_ART==='function'){NEW_ART.midge=MIDGE_ART;ENEMY_ART.midge=sprArt('midge',false,MIDGE_ART);ZOMBIE_ART.midge=sprArt('midge',true,MIDGE_ART)}
else{ENEMY_ART.midge=ENEMY_ART.bat;ZOMBIE_ART.midge=ZOMBIE_ART.bat}
/* a copy pays nothing (and says so with no coin) */
{const k0=kill;kill=function(e,reward){if(e&&e.clone&&reward&&!e.dead){if(rand()<.5)SFX.play('die_bug',e.x,{rate:1.5,vol:.5});return k0.call(this,e,false)}return k0.apply(this,arguments)}}
{const e0=SFX.edie;SFX.edie=e=>{if(e&&e.type==='midge'){if(!SFX.play('die_bug',e.x,{rate:1.5,vol:.6}))e0(e);return}return e0(e)}}
/* where they come: a few, now and then, on the roads that have flyers already (not the last wave) */
const MIDGE_WAVES={vale:[[5,3],[7,3]],dunes:[[3,3],[5,3],[7,4]],ash:[[4,3],[6,3],[8,4]]};
for(const id in MIDGE_WAVES){const W=ARMY_WAVES[id];if(!W)continue;for(const [i,n] of MIDGE_WAVES[id]){const w=W[i];if(!w||i>=W.length-1)continue;const road=(w.find(c=>c[5]==null)||w[0])[4];const at=w.reduce((m,c)=>Math.max(m,c[3]),0)*.5+4;w.push(AW('midge',n,.7,Math.round(at),road))}}
armyApply();

/* ---------- blasts catch flyers over the spot ---------- */
function blastAir(x,y,R,dmg,p,kind){let n=0;for(const e of G.enemies){if(e.dead||!e.def.fly||e.pre||e.under||e.thru||e.hid||e.dk||e.riseT>0)continue;const d=Math.sqrt(d2(e.x,e.y,x,y));if(d>=R)continue;
    hurt(e,dmg*(1-.4*d/R),kind||'phys',0,'blast');n++;if(!e.dead&&p&&(p.fire||p.scorch))e.burnT=Math.max(e.burnT,1);part(e.x,aimY(e),rand(-30,30),rand(-50,-10),.3,3,'#ffd36b','dot')}
  if(n&&!G.told.bfly&&!G.demo&&!G.sandbox&&!G.ansRun&&Save.data&&Save.data.seen&&!Save.data.seen.bfly){G.told.bfly=1;Save.data.seen.bfly=1;Save.store();
    UI.toast(towerIcon('kiln',1,56),'Blasts catch flyers','A keg, a shell or a rocket that bursts under a flyer hurts it too. A Kiln still cannot aim at one: it throws at the walkers below.','How it works')}return n}
{const p0=updProj;updProj=function(p,dt){const r=p0(p,dt);if(!r&&p.k==='bomb'&&p.r>0)blastAir(p.x1,p.y1,p.r,p.dmg,p);return r}}
if(typeof AB_STEP!=='undefined'&&AB_STEP.drk){const d0=AB_STEP.drk;AB_STEP.drk=function(o,dt){const r=d0(o,dt);if(r===false)blastAir(o.x1,o.y1,80,o.dmg*.82,{fire:1},'magic');return r}}
/* the words that said only arrows and bolts reach the sky */
ENEMIES.bat.trait='Flies over your towers: walls cannot hold it. Arrows, bolts, hexes, nets and blasts beneath it reach it.';ENEMIES.drake.trait='Flies, and breathes fire on the towers it passes over. Arrows, bolts, hexes, nets and blasts beneath it reach it.';
if(typeof ZENEMIES!=='undefined'){if(ZENEMIES.bat)ZENEMIES.bat.trait='Bone and a little skin. Flies over your towers: walls cannot hold it. Arrows, bolts, hexes, nets and blasts beneath it reach it.';if(ZENEMIES.drake)ZENEMIES.drake.trait='Flies, and breathes grave-fire on the towers it passes over. Arrows, bolts, hexes, nets and blasts beneath it reach it. It never gets up.'}
