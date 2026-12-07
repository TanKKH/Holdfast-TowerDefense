/* ================= the beats: the battle as a deterministic machine =================
   The battle moves in fixed beats of 1/60 s (SIM_DT) whatever the frame rate: frame() banks real time and simStep spends it a beat at a time
   (Fast is 90 beats a second). Every tap that changes the battle is a simOrder ({k, ...}, ORDERS) run with the battle's own dice (SIM.rng, seeded
   in setupLevel; rand and pick draw from it inside a beat, 01-core.js), so the same orders from the same seed give the same battle to the last
   digit: on this machine, in a replay, or on a second phone. Alone, a simOrder runs at once (between two beats, the same as at the start of the next)
   and goes into the chronicle (SIM.log); online or in a replay it waits in SIM.queue for its beat. A fingerprint is kept every second (SIM.hashes)
   so two battles can be compared. simWrap() turns a call from outside a beat (a button, a key, a test script) into a simOrder; a call from inside
   the sim (the countdown's startWave, Hob walking by himself, a palisade planted by a supply) passes straight through.
   Not orders: pause, Fast, the camera, the ring menu, the sandbox panel. The title's demo and the benchmark step by frame length. */
const SIM_DT=1/60,SIM_MAXB=8;
Object.assign(SIM,{on:false,ap:0,tick:0,nid:0,seed:0,bank:0,cap:Infinity,owner:null,queue:[],log:[],hashes:[],next:null,replay:false,queueing:false,onOrder:null,onBeat:null});
SIM.version=()=>typeof SIM_VER==='string'?SIM_VER:'dev';
/* a battle starts: the dice, the count of beats, the chronicle. SIM.next is a seed asked for by a replay or a camp; otherwise the dice are thrown */
function simStart(seed){SIM.seed=seed|0;SIM.rng=new RNG(SIM.seed);SIM.tick=0;SIM.nid=0;SIM.bank=0;SIM.queue=[];SIM.log=[];SIM.hashes=[];SIM.cap=Infinity;SIM.on=true}
{const s0=setupLevel;setupLevel=function(i,demo,ti,sandbox,vis){const seed=SIM.next!=null?SIM.next:(_MR()*0x7fffffff)|0;SIM.next=null;simStart(seed);
  /* all of setup draws from the battle's dice (event clocks, Gorrath's kin and their men); screen-only randomness such as the weather's stars
     uses vrand (03-world.js) */
  SIM.in=1;try{return s0(i,demo,ti,sandbox,vis)}finally{SIM.in=0;G.critFxAt=-9}}}

/* ---------- the step ---------- */
function simStep(raw){
  if(G.mode!=='play'||!SIM.on){update(raw*(G.mode==='bench'?Bench.rate:1)*(G.over?.35:1));return}
  /* a guest in a camp never runs past the host's last beat (SIM.cap, 0503-camp.js); far behind it, it catches up a second a frame */
  SIM.bank+=raw*G.speed*(G.over?.35:1);let n=0;const max=SIM.cap-SIM.tick>60?60:SIM_MAXB;while(SIM.bank>=SIM_DT&&n<max&&SIM.tick<SIM.cap){simBeat();SIM.bank-=SIM_DT;n++}
  /* far behind the host (a late joiner, a reload): run the rest of a second's beats without waiting for the bank so the gap closes
     (a beat gives the same result whenever it runs). Alone the cap is infinite; a chronicle (SIM.replay) keeps its own pace */
  if(isFinite(SIM.cap)&&!SIM.replay)while(SIM.cap-SIM.tick>60&&n<60&&!G.paused){simBeat();n++}
  if(n>=max)SIM.bank=0;if(SIM.tick>=SIM.cap&&SIM.bank>SIM_DT*2)SIM.bank=SIM_DT*2}
function simBeat(){applyQueued(SIM.tick);SIM.in=1;try{update(SIM_DT)}finally{SIM.in=0}SIM.tick++;
  if(SIM.tick%60===0){SIM.hashes.push(SIM.tick,simHash());if(SIM.hashes.length>2400)SIM.hashes.splice(0,2)}if(SIM.onBeat)SIM.onBeat(SIM.tick)}
/* n beats with nothing drawn (tests, catching up, replays); stops at the end of the battle */
function simRun(n){for(let i=0;i<n&&!G.paused&&G.mode==='play';i++)simBeat();return SIM.tick}
/* a test script that drives update(1/30) by hand still rolls the battle's dice */
{const u0=update;update=function(dt){if(SIM.in)return u0(dt);SIM.in=1;try{return u0(dt)}finally{SIM.in=0}}}

/* ---------- the fingerprint: 32 bits of everything that matters, the same on every machine that is in step ---------- */
function simHash(){let h=0x811c9dc5;const mix=v=>{v|=0;h=Math.imul(h^(v&255),16777619);h=Math.imul(h^((v>>>8)&255),16777619);h=Math.imul(h^((v>>>16)&255),16777619);h=Math.imul(h^(v>>>24),16777619)};
  const q=v=>Math.round(v*100);mix(q(G.time));mix(G.players&&G.players[0]?G.players[0].gold|0:G.gold);mix(G.lives);   /* never G.gold here: outside a beat it is this phone's purse (0505-banners.js), and the hash must be the same on every phone */mix(G.wave);mix(q(G.waveT));mix(SIM.rng?SIM.rng.s:0);mix(G.enemies.length);mix(G.towers.length);mix(G.projs.length);mix(G.fx.length);mix(G.troops.length);mix(G.corpses.length);mix(G.spawns.length);
  for(const e of G.enemies){mix(q(e.x));mix(q(e.y));mix(q(e.hp));mix(e.dead?9:e.state==='walk'?1:e.state==='attack'?2:3)}
  for(const t of G.towers){mix(t.id|0);mix(t.lvl);mix(q(t.hp));mix(q(t.cd))}
  {const _HS=G.heroes||(G.hero?[G.hero]:[]);for(const _h of _HS){if(!_h)continue;mix(q(_h.x));mix(q(_h.y));mix(q(_h.hp));mix(q(_h.skillCd))}}
  if(G.players)for(const _p of G.players){mix(_p.gold|0);if(_p.sp){mix(q(_p.sp[0]));mix(q(_p.sp[1]))}mix(_p.starR|0)}
  for(const u of G.troops){mix(q(u.x));mix(q(u.hp))}
  for(const p of G.plots)if(p.rubble>0)mix(q(p.rubble));
  return h>>>0}

/* ---------- orders ---------- */
const ORDERS={};
const towerById=id=>{for(const t of G.towers)if(t.id===id)return t;return null};
/* an order's seat: named (seat), or the camp's uid that sent it (by), or this phone's */
function orderSeat(o){if(o.seat!=null)return o.seat|0;if(o.by!=null&&G.players){const i=G.players.findIndex(p=>p.uid===o.by);if(i>=0)return i}return G.me|0}
function applyOrder(o){const f=ORDERS[o.k];if(!f)return false;SIM.ap++;const w=SIM.in,ow=SIM.owner;SIM.in=1;SIM.owner=orderSeat(o);try{return f(o)}catch(e){console.error('simOrder',o,e);return false}finally{SIM.in=w;SIM.owner=ow;SIM.ap--}}
/* a simOrder from this player: run now and logged (alone), or handed to whoever queues it (a replay, a camp) */
function simOrder(o){if(SIM.replay||SIM.queueing){if(SIM.onOrder)return SIM.onOrder(o);o.at=SIM.tick;SIM.queue.push(o);return undefined}
  o.at=SIM.tick;SIM.log.push(o);return applyOrder(o)}
function applyQueued(tick){const q=SIM.queue;if(!q.length)return;if(q.length>1)q.sort((a,b)=>a.at-b.at);while(q.length&&q[0].at<=tick){const o=q.shift();if(!SIM.replay)SIM.log.push(o);applyOrder(o)}}
/* the action functions, turned into orders when called from outside the sim. mk makes the simOrder from the call's arguments (null: not an order, let it through) */
function simWrap(name,mk){const f0=window[name];if(typeof f0!=='function'){console.warn('beats: no '+name);return}
  window[name]=function(){if(SIM.on&&G.mode==='play'&&!SIM.in&&!SIM.ap){const o=mk.apply(null,arguments);if(o)return simOrder(o)}return f0.apply(this,arguments)}}
const simId=t=>t&&t.id!=null?t.id:null;
ORDERS.build=o=>{const p=G.plots[o.p],D=TOWERS[o.t];if(!p||p.tower||!D)return false;if(p.special&&o.t!==p.special)return false;if(!o.f&&(barred(o.t)||G.gold<D.cost[0]))return false;return buildTower(p,o.t,!!o.f)};
ORDERS.up=o=>{const t=towerById(o.id);if(!t||t.dead)return false;const D=t.def;if(t.lvl>=(D.max||3))return false;if(!o.f&&G.gold<D.cost[t.lvl])return false;upgradeTower(t,!!o.f,o.br||null);return true};
ORDERS.sell=o=>{const t=towerById(o.id);if(!t||t.dead)return false;sellTower(t);return true};
ORDERS.repair=o=>{const t=towerById(o.id);return !!(t&&!t.dead&&repairTower(t))};
ORDERS.mend=o=>{const t=towerById(o.id);return !!(t&&!t.dead&&mendGate(t))};
ORDERS.crown=o=>{const t=towerById(o.id);return !!(t&&!t.dead&&crownTower(t))};
ORDERS.aim=o=>{const t=towerById(o.id);if(!t)return false;t.mode=(o.m|0)%AIM.length;return true};
ORDERS.rally=o=>{const t=towerById(o.id);if(!t||t.dead)return false;const s=rallySpot(t,o.x,o.y);if(!s)return false;setRally(t,s);return true};
ORDERS.perch=o=>{const t=towerById(o.id);if(!t||t.dead)return false;if(o.home){t.q.perch=null;return true}const s=perchSpot(t,o.x,o.y);if(!s)return false;setPerch(t,s);return true};
ORDERS.heart=o=>{const t=towerById(o.id);if(!t||t.dead)return false;if(o.free){t.q.aimAt=null;return true}heartAim(t,o.x,o.y);return true};
ORDERS.talent=o=>{const t=towerById(o.id);return !!(t&&!t.dead&&buyTalent(t,o.c))};
ORDERS.power=o=>{const t=towerById(o.id);return !!(t&&!t.dead&&lmPower(t))};
ORDERS.engine=o=>{if(!G.engine)return false;engineTry(o.x,o.y);return true};
ORDERS.spot=o=>{const s=G.spots[o.i];if(!s)return false;useSpot(s);return true};
ORDERS.lamp=o=>{const l=KIT.lamps&&KIT.lamps[o.i];if(!l)return false;lampTap(l);return true};
ORDERS.star=o=>{if(G.sp[0]>0)return false;castStar(o.x,o.y);return true};
ORDERS.oath=o=>{if(G.sp[1]>0)return false;return !!castOath()};
ORDERS.spell=o=>!!castSpell(o.i,o.x,o.y);
ORDERS.item=o=>!!useItem(o.id,o.x,o.y);
ORDERS.hero=o=>!!heroMove(o.x,o.y,!!o.q);
ORDERS.skill=o=>!!heroSkill();
ORDERS.wave=o=>{startWave();return true};
ORDERS.omen=o=>{const s=SPELL_BY[o.id];if(!s||!G.omenOn)return false;omenPick(s);return true};
ORDERS.omenStar=o=>{if(!G.omenOn)return false;starUp();return true};
ORDERS.omenRedraw=o=>{if(!G.omenOn||!(G.redraw>0))return false;omenRedraw();return true};
ORDERS.omenSwap=o=>{const s=SPELL_BY[o.id];if(!s||!G.omenOn)return false;omenSwap(o.i,s);return true};
ORDERS.omenKeep=o=>{omenClose();return true};
simWrap('buildTower',(p,t,f)=>{const i=G.plots.indexOf(p);return i<0?null:{k:'build',p:i,t,f:f?1:0}});
simWrap('upgradeTower',(t,f,br)=>simId(t)==null?null:{k:'up',id:t.id,f:f?1:0,br:br||null});
simWrap('sellTower',t=>simId(t)==null?null:{k:'sell',id:t.id});
simWrap('repairTower',t=>simId(t)==null?null:{k:'repair',id:t.id});
simWrap('mendGate',t=>simId(t)==null?null:{k:'mend',id:t.id});
simWrap('crownTower',t=>simId(t)==null?null:{k:'crown',id:t.id});
simWrap('setRally',(t,s)=>simId(t)==null||!s?null:{k:'rally',id:t.id,x:s.x,y:s.y});
simWrap('setPerch',(t,s)=>simId(t)==null||!s?null:{k:'perch',id:t.id,x:s.x,y:s.y});
simWrap('heartAim',(t,x,y)=>simId(t)==null?null:{k:'heart',id:t.id,x,y});
simWrap('buyTalent',(t,c)=>simId(t)==null?null:{k:'talent',id:t.id,c});
simWrap('lmPower',t=>simId(t)==null?null:{k:'power',id:t.id});
simWrap('engineTry',(x,y)=>({k:'engine',x,y}));
simWrap('useSpot',s=>{const i=G.spots.indexOf(s);return i<0?null:{k:'spot',i}});
simWrap('lampTap',l=>{const i=KIT.lamps?KIT.lamps.indexOf(l):-1;return i<0?null:{k:'lamp',i}});
simWrap('castStar',(x,y)=>({k:'star',x,y}));
simWrap('castOath',()=>({k:'oath'}));
simWrap('castSpell',(i,x,y)=>({k:'spell',i,x,y}));
simWrap('useItem',(id,x,y)=>({k:'item',id,x,y}));
simWrap('heroMove',(x,y,q)=>({k:'hero',x,y,q:q?1:0}));
simWrap('heroSkill',()=>({k:'skill'}));
simWrap('startWave',()=>({k:'wave'}));
simWrap('omenPick',s=>s?{k:'omen',id:s.id}:null);
simWrap('starUp',()=>({k:'omenStar'}));
simWrap('omenRedraw',()=>({k:'omenRedraw'}));
simWrap('omenSwap',(i,s)=>s?{k:'omenSwap',i,id:s.id}:null);
simWrap('omenClose',()=>({k:'omenKeep'}));
/* three taps that set tower state directly from 05-ui.js, routed through orders: the witch called home, the heart's free aim, the next aim mode */
function perchHome(t){if(SIM.on&&G.mode==='play'&&!SIM.in&&!SIM.ap&&t.id!=null)return simOrder({k:'perch',id:t.id,home:1});t.q.perch=null;return true}
function heartFree(t){if(SIM.on&&G.mode==='play'&&!SIM.in&&!SIM.ap&&t.id!=null)return simOrder({k:'heart',id:t.id,free:1});t.q.aimAt=null;return true}
function aimNext(t){const m=(t.mode+1)%AIM.length;if(SIM.on&&G.mode==='play'&&!SIM.in&&!SIM.ap&&t.id!=null)return simOrder({k:'aim',id:t.id,m});t.mode=m;return true}
/* every tower gets a number of its own (orders name towers by it; the roll keeps it) */
{const b0=buildTower;buildTower=function(){const t=b0.apply(this,arguments);if(t&&typeof t==='object'&&t.id==null)t.id=++SIM.nid;return t}}
/* what the sim says to the player is not part of the battle: a toast's art must not touch the dice */
/* UI comes last in the build (05-ui.js), so its hooks wait until the script has run */
queueMicrotask(()=>{for(const k of['toast','banner','hint','bump','inspect'])if(typeof UI[k]==='function'){const f=UI[k];UI[k]=function(){const w=SIM.in;SIM.in=0;try{return f.apply(this,arguments)}finally{SIM.in=w}}}
  const e0=UI.end;UI.end=function(won){try{chronicleKeep()}catch(e){}return e0.apply(this,arguments)}});

/* ---------- the chronicle: a battle as a seed and its orders, a few KB ---------- */
function chronicle(){return{v:1,sim:SIM.version(),seed:SIM.seed,li:G.li,ti:G.ti,sb:!!G.sandbox,rule:G.rule,dead:!!G.dead,hero:G.hero?G.hero.kind:(Save.data.hero||null),diff:DIFFS.indexOf(G.diff),kit:(Save.data.kit||[]).slice(),favs:(Save.data.favs||[]).slice(),up:Object.assign({},Save.data.up),
  tick:SIM.tick,orders:SIM.log.map(o=>Object.assign({},o)),hashes:SIM.hashes.slice(),end:G.won||G.over?{won:!!G.won&&!G.over,lives:G.lives,gold:G.gold,wave:G.wave}:null,at:Date.now()}}
/* play a chronicle back with nothing drawn: the same seed, the same orders at the same beats. Returns the fingerprints to compare with the record's */
function simReplay(ch,max){if(ch.sim!==SIM.version()&&ch.sim!=='dev')return{err:'version '+ch.sim+' is not '+SIM.version()};
  if(ch.sb&&typeof SBDEAD!=='undefined')SBDEAD=!!ch.dead;else if(!!ch.dead!==!!deadWorld())return{err:'world'};
  const hero=Save.data.hero;if(ch.hero)Save.data.hero=ch.hero;SIM.next=ch.seed;UI.play(ch.li,ch.ti,ch.sb,ch.rule);Save.data.hero=hero;
  SIM.replay=true;SIM.queue=ch.orders.map(o=>Object.assign({},o));const lim=max||Math.max(ch.tick|0,60)+1;
  try{while(SIM.tick<lim&&!G.paused)simBeat()}finally{SIM.replay=false}
  return{tick:SIM.tick,hashes:SIM.hashes.slice(),hash:simHash(),won:!!G.won&&!G.over,over:!!G.over,lives:G.lives,gold:G.gold,wave:G.wave,queued:SIM.queue.length}}
/* the last twenty chronicles are kept in localStorage (the end screen writes one; 0507-watch.js plays them) */
function chronicleKeep(){if(G.demo||G.sandbox||SIM.replay||!SIM.log.length)return;try{const k='holdfast.chron',a=JSON.parse(localStorage.getItem(k)||'[]');a.push(chronicle());while(a.length>20)a.shift();localStorage.setItem(k,JSON.stringify(a))}catch(e){}}
