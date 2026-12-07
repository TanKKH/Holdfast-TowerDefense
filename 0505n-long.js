/* ================= longer roads, Warchiefs, whole bosses, the toad by the road =================
   - Whole health bars: mkEnemy's last argument is the share of its health an enemy arrives with (the risen come back weaker), but callers also use it
     as a strength factor (ARMY.boss, DEAD_ARMY in 0505f, AB_LATE in 0505k). maxHp follows hp, so the bar is whole and only a real share shows as one.
   - Bosses come at full strength (ARMY.boss 1); the dead world keeps its own (dboss).
   - Longer waves: each wave comes in surges, the companies as written and then again (LONG[road].s: surges in the first, middle and last third of the
     road; k: each later surge's size; kf: a flyers' company's size in a later surge; kb: a company of big ones' (300 health and up); kv: times this
     for a company of a version (Veteran, Armored...); pause: seconds between surges; goat 0: Frostfang's goat track comes once a wave).
   - Less pay a head (LONG.pay: the share of a kill's pay in the first, middle and last third of the road; bosses pay in full).
   - Warchiefs, the mini-bosses (version 'm' on 0490t's VARIANT): one of the road's own kind, bigger, with LONG.mbHp health and a war banner: enemies
     on foot within MB.reach take MB.ward less harm and walk MB.haste faster. Pays LONG.mbGold, costs MB.lives lives if it gets through. One in each
     wave from LONG.mbFrom, two from LONG.mb2From (mbLast 0: none with the road's boss; mbTo: none after that wave).
   - The Fork's toad sits by the road (1010,360) so its 130 tongue can reach it. */

/* ---------- whole health bars ---------- */
{const m0=mkEnemy;mkEnemy=function(type,path,d,off,hpf){const A=G.dead&&G.L&&typeof ARMY!=='undefined'&&ARMY[G.L.id],sw=!!(A&&A.dboss!=null),b=sw?A.boss:0;if(sw)A.boss=A.dboss;let e;
    try{e=m0.apply(this,arguments)}finally{if(sw)A.boss=b}if(e&&e.hp>0)e.maxHp=e.hp/(hpf>0?hpf:1);return e}}

/* ---------- the toad by the road ---------- */
{const q=(LV('fen').spotsAt||[]).find(s=>s[0]==='toad'&&s.length===3);if(q){q[1]=1010;q[2]=360;LV('fen').P=null}}

/* ---------- the knobs ---------- */
const MB={reach:120,ward:.25,haste:1.15,lives:5,sc:1.4};
const LONG={
  vale:{s:[2,3,3],k:.85,kf:.85,kb:.5,pause:5,pay:[1,.75,.62],mb:'brute',mbHp:1300,mbGold:140,mbFrom:3,mb2From:6,mbLast:0},
  fen:{s:[2,3,3],k:.85,kf:.85,pause:5,pay:[1,.75,.62],mb:'shield',mbHp:1200,mbGold:140,mbFrom:3,mb2From:6},
  dunes:{s:[2,3,3],k:.85,kf:.85,pause:5,pay:[1,.75,.62],mb:'torch',mbHp:1300,mbGold:140,mbFrom:3,mb2From:6},
  frost:{s:[1,2,2],k:.85,kf:.5,goat:0,pause:12,pay:[1,1,.9],mb:'troll',mbHp:1300,mbGold:150,mbFrom:3,mb2From:99},
  ash:{s:[1,2,1],k:.7,kf:.6,pause:5,pay:[1,.9,.9],mb:'brute',mbHp:1000,mbGold:150,mbFrom:8,mb2From:99,mbTo:10,mbLast:0}};
for(const id in LONG){const A=ARMY[id];if(!A)continue;A.dboss=A.boss!=null?A.boss:1;A.boss=1}
const longOn=()=>G.L&&!G.dead&&!G.sandbox&&!isSide(G.li)?LONG[G.L.id]:null;
const longThird=i=>{const n=G.waves&&G.waves.n0||G.waves&&G.waves.length||1;return Math.min(2,Math.max(0,Math.floor(i*3/n)))};
/* the pay a head, by the third of the road the wave is in (bosses keep theirs; the dead world keeps its own) */
{const l0=lateStamp;lateStamp=function(e){const r=l0(e);const O=longOn();if(O&&!e.def.boss&&!e.def.king)e.gm=(e.gm||1)*O.pay[longThird(G.wave)];return r}}

/* ---------- the surges ---------- */
const isBossC=c=>!!(ENEMIES[c[0]]&&ENEMIES[c[0]].boss);
function longWaves(id){const L=LV(id),O=LONG[id],w=L.waves;if(!O||!w)return;const n=w.length,out=[];
  for(let i=0;i<n;i++){const g=w[i],third=Math.min(2,Math.floor(i*3/n)),S=O.s[third],h=g.map(c=>c.slice()),foot=g.filter(c=>!isBossC(c));
    const endOf=a=>a.reduce((m,c)=>Math.max(m,c[3]+Math.max(0,c[1]-1)*c[2]),0);let end=endOf(h);const starts=[0];
    for(let j=1;j<S;j++){const t0=Math.round((end+O.pause)*10)/10;starts.push(t0);for(const c of foot){if(O.goat===0&&c[4]===2)continue;const d=c.slice(),E=ENEMIES[c[0]],fly=E&&E.fly,big=E&&E.hp>=300;d[1]=Math.max(1,Math.round(c[1]*(fly&&O.kf!=null?O.kf:big&&O.kb!=null?O.kb:O.k)*(c[6]&&O.kv!=null?O.kv:1)));d[3]=Math.round((t0+c[3])*10)/10;h.push(d);end=Math.max(end,d[3]+Math.max(0,d[1]-1)*d[2])}}
    const road=(foot.find(c=>c[4]!==2&&c[5]==null)||foot[0]||[0,0,0,0,0])[4];
    const mbOk=!(O.mbLast===0&&g.some(isBossC))&&!(i>(O.mbTo==null?n:O.mbTo));
    if(mbOk&&i>=O.mbFrom)h.push([O.mb,1,0,starts[starts.length-1]+2,road,null,'m']);
    if(mbOk&&i>=O.mb2From&&starts.length>1)h.push([O.mb,1,0,starts[starts.length-2]+2,road<0?road:(L.paths&&L.paths.length>1&&id==='dunes'?1-road:road),null,'m']);
    out.push(h)}
  out.n0=w.n0||n;L.waves=out}
{const a0=armyApply;armyApply=function(){const r=a0.apply(this,arguments);for(const id in LONG)longWaves(id);return r};armyApply()}

/* ---------- the Warchief ---------- */
VARIANT.m={name:'Warchief',hp:6,dmg:1.5,spd:1,armor:0,sc:MB.sc,gold:6,col:[235,70,55],dcol:[255,90,70]};
{const v0=vdef;vdef=function(type,k){const g=v0(type,k);if(k==='m'&&!g.mbx){const D=EDEF(type);g.mbx=1;g.lives=MB.lives;g.h=D.h*MB.sc;g.r=D.r*MB.sc;g.mini=1}return g}}
{const a0=applyVariant;applyVariant=function(e,k){if(k!=='m')return a0(e,k);const D=EDEF(e.type),O=G.L&&LONG[G.L.id],V=VARIANT.m;
    V.hp=Math.max(2,(O?O.mbHp:1300)/D.hp);V.gold=Math.max(2,(O?O.mbGold:140)/D.gold);G.told.vm=1;a0(e,k);
    const seen=Save.data&&Save.data.seen;if(!G.told.mbT&&!G.demo&&!G.sandbox&&seen&&!seen.vm){G.told.mbT=1;seen.vm=1;Save.store();
      UI.toast(enemyPortrait(e.type,56),'Warchiefs','A Warchief carries the war banner: everything on foot near it takes a quarter less harm and walks faster. Bring it down first. It pays like a small boss, and it costs 5 lives if it gets through.','Mini-boss')}}}
VTOLD.m=['Warchiefs',''];
const isMB=e=>e&&e.ver==='m'&&!e.dead;
/* the banner: who stands under it (set each step; plain numbers, so the muster roll keeps it) */
function mbStep(){let any=false;for(const m of G.enemies){if(!isMB(m)||m.pre||m.under)continue;any=true;const r2=MB.reach*MB.reach;
    for(const e of G.enemies)if(e!==m&&!e.dead&&!e.def.boss&&!e.def.fly&&e.ver!=='m'&&d2(e.x,e.y,m.x,m.y)<r2)e.banU=G.time+.25}return any}
{const u0=update;update=function(dt){const r=u0(dt);if(G.mode==='play'||G.mode==='bench')mbStep();return r}}
{const h0=hurt;hurt=function(e,amt,kind,q,how){if(e&&e.banU>G.time)amt*=1-MB.ward;return h0.call(this,e,amt,kind,q,how)}}
{const u0=updEnemy;updEnemy=function(e,dt){if(!(e.banU>G.time))return u0(e,dt);const m=G.mod.spd;G.mod.spd=m*MB.haste;try{return u0(e,dt)}finally{G.mod.spd=m}}}

/* ---------- the Warchief's pictures: a crimson ring, the banner on its back, the banner's reach on the ground ---------- */
function mbRing(c,e){const D=e.def,r=D.r+5,a=.6+.25*Math.sin(G.time*3+e.t);c.strokeStyle=`rgba(235,70,55,${a})`;c.lineWidth=2.6;ell(c,e.x,e.y+1,r,r*.42);c.stroke();
  c.strokeStyle=`rgba(255,210,90,${a*.8})`;c.lineWidth=1.4;ell(c,e.x,e.y+1,r+4,(r+4)*.42);c.stroke()}
function mbBanner(c,e){const D=e.def,f=e.face||1,px=e.x-f*D.r*.55,y0=e.y-D.h*.3,ty=e.y-D.h-34,t=G.time*3.2+e.t,w1=Math.sin(t)*3.5,w2=Math.sin(t+1.2)*5,bx=-f;c.lineCap='round';c.lineJoin='round';
  line(c,px,y0,px,ty-6,OUT,6);line(c,px,y0,px,ty-6,'#7a5230',3.2);line(c,px-5,ty+1,px+5,ty+1,OUT,4.4);line(c,px-5,ty+1,px+5,ty+1,'#c99a3c',2.2);c.fillStyle='#ffd24d';ell(c,px,ty-7,3.4,3.4);c.fill();
  c.beginPath();c.moveTo(px,ty+1);c.lineTo(px+bx*34+w1,ty+3+w1*.3);c.lineTo(px+bx*25+w2,ty+15);c.lineTo(px+bx*35+w2,ty+29+w2*.3);c.lineTo(px,ty+26);c.closePath();
  fs(c,G.dead?'#5a0d12':'#b3262a',OUT,2);c.strokeStyle='#e8b54a';c.lineWidth=1.2;c.stroke();
  const cx=px+bx*12+w1*.4,cy=ty+13.5;c.fillStyle='#ffd24d';c.beginPath();c.moveTo(cx,cy-7);c.lineTo(cx+5.5,cy);c.lineTo(cx,cy+7);c.lineTo(cx-5.5,cy);c.closePath();c.fill();c.strokeStyle=OUT;c.lineWidth=1.2;c.stroke()}
{const r0=renderEnemy;renderEnemy=function(c,e){if(e.ver!=='m'||e.dead||e.hid)return r0(c,e);const ea=edgeA(e);if(ea<=.01)return;
    c.save();if(ea<1)c.globalAlpha=ea;mbRing(c,e);mbBanner(c,e);c.restore();const v=e.ver;e.ver=null;try{r0(c,e)}finally{e.ver=v}}}
{const g0=drawHordeGround;drawHordeGround=function(c,t){g0(c,t);for(const e of G.enemies){if(!isMB(e)||e.hid||e.pre)continue;const R=MB.reach,a=.13+.05*Math.sin(t*2.4+e.t);
    c.fillStyle=`rgba(235,70,55,${a*.45})`;ell(c,e.x,e.y,R,R*.42);c.fill();c.strokeStyle=`rgba(255,120,90,${a*2})`;c.lineWidth=1.6;ell(c,e.x,e.y,R,R*.42);c.stroke()}}}

/* ---------- the answer rebuilds what falls ----------
   It remembers what stood on each of its sites (the highest level and form) and, after its next step, rebuilds a fallen tower on its rubble with the
   gold its plan's next step does not need. An order lands at the next beat, so one rebuild order a second at most (two upgrades could land on one tower). */
{const s0=ansStart;ansStart=function(){ANS.reb=null;ANS.rebAt=-999;return s0.apply(this,arguments)}}
function ansRebuild(){if(!ANS.plan||G.omenOn||SIM.tick%6||SIM.tick-(ANS.rebAt||-999)<60)return;const R=ANS.reb||(ANS.reb={}),nx=ANS.plan.steps[ANS.i],need=nx&&nx.w<=Math.max(G.wave,0)?ansCost(nx):0;
  for(const t of G.towers){if(t.dead||t.def.temp||t.hero||t.ally||!t.plot||t.type==='stake')continue;const i=G.plots.indexOf(t.plot);if(i<0)continue;const w=R[i];
    R[i]=w&&w.t===t.type?{t:w.t,l:Math.max(w.l,t.lvl),b:t.br||w.b}:{t:t.type,l:t.lvl,b:t.br||null}}
  for(const k in R){const p=G.plots[k],w=R[k];if(!p||!TOWERS[w.t])continue;const t=p.tower;
    if(!t){const c=TOWERS[w.t].cost[0];if(G.gold>=c+need&&!barred(w.t)){ANS.rebAt=SIM.tick;ansOrder({k:'build',p:+k,t:w.t});ansSay(LT('Rebuild')+' · '+LT(NM(TOWERS[w.t],0)))}return}
    if(t.type===w.t&&t.lvl<w.l&&t.buildT>=1){if(G.gold>=t.def.cost[t.lvl]+need){ANS.rebAt=SIM.tick;ansOrder({k:'up',id:t.id,br:t.lvl===2?w.b||'a':null})}return}}}
{const a0=ansTick;ansTick=function(){const r=a0.apply(this,arguments);ansRebuild();return r}}
