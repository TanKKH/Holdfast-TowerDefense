/* ================= two banners: players, purses, owners =================
   a battle has G.players, one per seat: {seat, uid, name, hero (kind), up (favors), favs, kit, inv, stars..., gold, sp, ss, starR, redraw,
   fast, call, stats}. Alone there is one, made from this device's save; in a camp each device brings its own, and the sim reads the owner's
   copy instead of Save.data: perk(k) (04-game.js), the unlock tests (wonDay, heroOpen, formOpen, twinOpen, crownOpen, spellOpen, favs) and
   useItem's supplies all go through plSave(). The current owner is SIM.owner: set by applyOrder (the ordering seat, 0500-beats.js) and by the
   wrappers below for whatever a tower, hero, soldier, shot or fire does on its own turn. G.gold, G.sp, G.ss, G.starR, G.redraw and G.hero are
   accessors to the owner's copy (outside a beat: G.me's), so every place that says G.gold pays or earns the right purse. Towers carry t.owner;
   sites carry p.owner (a zone) or null (common ground); a kill pays e.hitBy, the last seat that hurt it. All heroes stand on the field
   (G.heroes) and enemies target any of them (04-game.js, 0486h). Nothing is drawn here: rings, flags and plaques are in 0506-coopui.js */
const PL_KEYS=['hero','up','favs','kit','inv','stars','legend','dstars','dleg','dstars2','dleg2','side','sideAll','dead','world','tree','diff'];
const plClone=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
/* the seat the sim is working for right now: an order's seat, a tower's owner... inside a beat with nobody named, seat 0 (the same on every phone); outside, this phone's */
function plSeat(){return SIM.owner!=null?SIM.owner:(SIM.in?0:(G.me|0))}
/* the save the sim reads: the owner's copy in a battle, this phone's save anywhere else */
let PL_END=false;   /* while UI.end runs: the live save, since that is where it writes the new stars and reads what they unlocked */
function plSave(){return G.players&&G.mode==='play'&&!PL_END?(G.players[plSeat()]||G.players[0]):Save.data}
const plMe=()=>G.players?G.players[G.me|0]||G.players[0]:null;
const plOf=seat=>G.players?G.players[seat|0]:null;
const plCount=()=>G.players?G.players.length:1;
const plCoop=()=>plCount()>1;
/* every living hero on the field, in seat order (deterministic); one entry alone */
function heroesLive(){return G.heroes?G.heroes.filter(h=>h&&!h.dead):[]}
function heroesAll(){return G.heroes||[]}
/* a seat's favor (a hero's owner, a tower's owner), not the running phone's */
function perkOf(seat,k){const p=plOf(seat);return p&&p.up&&p.up[k]?1:0}
/* a player from a save-shaped record (this phone's save, or a seat of the camp) */
function plNew(seat,src,uid,name){const b=Save.blank(),p={seat,uid:uid||null,name:name||'',gold:0,sp:[0,0],ss:[null,null],starR:0,redraw:1,fast:false,call:-1e9,omenDone:false,
    stats:{kills:0,built:0,lost:0,repairs:0,given:0,got:0,held:0,spells:0}};
  for(const k of PL_KEYS){const v=src&&src[k]!==undefined?src[k]:b[k];if(v!==undefined)p[k]=plClone(v)}
  if(!Array.isArray(p.favs))p.favs=[];if(!Array.isArray(p.kit))p.kit=Object.values(p.kit||{});if(!p.up||typeof p.up!=='object')p.up={};if(!p.inv)p.inv={};if(!p.side)p.side={};return p}
/* the owner's fields behind the single-player names: G.gold, G.sp, G.ss, G.starR, G.redraw, G.hero (non-enumerable, so the roll packs the players and heroes instead) */
{const acc=(name,get,set)=>Object.defineProperty(G,name,{configurable:true,enumerable:false,get,set});
  const pf=(f,d)=>acc(f,()=>{const p=G.players&&(G.players[plSeat()]||G.players[0]);return p?p[f]:d},v=>{const p=G.players&&(G.players[plSeat()]||G.players[0]);if(p)p[f]=v});
  pf('gold',0);pf('sp',[0,0]);pf('ss',[null,null]);pf('starR',0);pf('redraw',0);
  acc('hero',()=>{if(!G.heroes)return null;return G.heroes[plSeat()]||null},v=>{if(!G.heroes)G.heroes=[];G.heroes[plSeat()]=v});
  /* the battle's speed: alone a number; in a camp, Fast only when every seat asked for it (the host's beat carries the result) */
  let spd=1;acc('speed',()=>{if(plCoop()&&G.mode==='play')return G.players.every(p=>p.fast)?1.5:1;return spd},v=>{if(plCoop()&&G.mode==='play'&&!SIM.in&&!SIM.ap){simOrder({k:'fast',on:v>1});return}spd=v})}
/* ---------- the battle begins: the players, their purses, their heroes, the zones ---------- */
let PL_NEXT=null;   /* the camp sets this before UI.play: [{seat, uid, name, save...}], and the zone rule */
{const s0=setupLevel;setupLevel=function(i,demo,ti,sandbox,vis){
    const list=PL_NEXT&&PL_NEXT.players;G.players=list?list.map((p,k)=>plNew(k,p.save||p,p.uid,p.name)):[plNew(0,Save.data,null,'')];G.coop={zones:PL_NEXT&&PL_NEXT.zones||'split'};G.me=list?Math.max(0,list.findIndex(p=>p.me)):0;PL_NEXT=null;
    G.heroes=[];const r=s0.apply(this,arguments);const _w=SIM.in;SIM.in=1;try{
    /* every hero on the field, each a little apart from the last; the base made seat 0's from this phone's save, so all are made again from the players */
    if(!demo&&G.mod&&G.mod.hero){const L=G.L;G.heroes=[];G.players.forEach((p,k)=>{const w=SIM.owner;SIM.owner=k;try{const h=makeHero(L,HEROES[p.hero]?p.hero:'warden');h.owner=k;if(k){const r=roadPoint(h.x+(k%2?44:-44)*(k>1?2:1),h.y,120);if(r&&!h.def.fly){h.x=h.tx=r.x;h.y=h.ty=r.y;h.plot.anchors=anchorsFor(L,h.x,h.y)}else{h.x=h.tx=h.x+(k%2?44:-44);h.y=h.ty=h.y}}G.heroes[k]=h}finally{SIM.owner=w}})}
    /* the purses: alone the road's gold; together 60% each (and Toll rights to whoever swore it); the horde is stronger with two */
    if(plCoop()){const base=G.players[0].gold-80*(G.players[0].up.s4?1:0);G.players.forEach(p=>{p.gold=sandbox?3000:Math.round(base*.6)+80*(p.up.s4?1:0)});if(G.mod&&!sandbox){G.mod.hp*=1.4}}
    plZones()}finally{SIM.in=_w}return r}}
/* sites belong to a banner: a fork, a branch each; two roads that merge, an entrance each; one road, the front half and the back half; the shared stretch
   is common ground (first to build owns the tower). Golden and toll sites are common. "free" turns the zones off */
function plZones(){const L=G.L;for(const p of G.plots)p.owner=null;if(!plCoop()||!G.coop||G.coop.zones!=='split'||!L||!L.P)return;
  const P=L.P,n=G.players.length,fork=L.forkD||0,join=L.joinBack||0;
  for(const p of G.plots){if(p.special||p.toll)continue;let best=null,bd=1e18;P.forEach((path,pi)=>{if(path.thin||path.lava)return;const a=path.pts;for(let i=0;i<a.length;i+=2){const d=d2(a[i][0],a[i][1],p.x,p.y);if(d<bd){bd=d;best={pi,d:i*STEP,len:path.len}}}});if(!best)continue;
    if(P.length>=2&&fork){p.owner=best.d<fork+40||best.d>best.len-join-40?null:best.pi%n}
    else if(P.length>=2){p.owner=best.d>best.len*.72?null:best.pi%n}
    else{const u=best.d/best.len;p.owner=u>.44&&u<.56?null:u<.5?0:1%n}}}
/* ---------- who is doing what: the owner during a tower's, a hero's, a soldier's, a shot's and a fire's own turn ---------- */
function plWrap(name,ownerOf){const f0=window[name];if(typeof f0!=='function')return;window[name]=function(){const w=SIM.owner;const o=ownerOf.apply(null,arguments);if(o!=null)SIM.owner=o;try{return f0.apply(this,arguments)}finally{SIM.owner=w}}}
plWrap('updTower',t=>t.owner);plWrap('updHero',h=>h.owner);plWrap('updTroop',u=>u.owner!=null?u.owner:u.home&&u.home.owner);plWrap('updProj',p=>p.owner);plWrap('farmPay',t=>t.owner);plWrap('engineTick',e=>e.owner);
plWrap('hurtTower',t=>t.owner);plWrap('repairTower',t=>null);
/* the owner of a thing that hurts on its own turn (a fire patch, a spell's zone, the rolling boulder), for the length of one call */
function plAs(o,fn){const w=SIM.owner;if(o!=null)SIM.owner=o;try{return fn()}finally{SIM.owner=w}}
/* shots and fires remember who sent them (the arrays stamp what is pushed into them during an owner's turn) */
function plTagged(arr){const a=arr||[];a.push=function(){for(const o of arguments)if(o&&typeof o==='object'&&o.owner===undefined&&SIM.owner!=null)o.owner=SIM.owner;return Array.prototype.push.apply(this,arguments)};return a}
{const s0=setupLevel;setupLevel=function(){const r=s0.apply(this,arguments);G.projs=plTagged(G.projs);G.fx=plTagged(G.fx);if(G.zones)G.zones=plTagged(G.zones);return r}}
/* after the roll is read back, the arrays are plain again */
{const r0=ROLL.restore;ROLL.restore=function(){SIM.ap++;let r;try{r=r0.apply(this,arguments)}finally{SIM.ap--}   /* the base restore's G.speed=1 must not become a Fast order */
  if(typeof hkAcc==='function')hkAcc();   /* the hero kit's banner/prize accessors sit on G.hb, which the page replaced */
  G.projs=plTagged(G.projs);G.fx=plTagged(G.fx);if(G.zones)G.zones=plTagged(G.zones);
  /* alone, this phone's pouch, favors and favorites are the live save's (the Quartermaster may have been visited while the battle waited) */
  if(!plCoop()){const me=G.players&&G.players[G.me|0];if(me&&Save.data){if(Save.data.inv)me.inv=plClone(Save.data.inv);if(Save.data.up)me.up=plClone(Save.data.up);if(Array.isArray(Save.data.favs))me.favs=plClone(Save.data.favs)}}
  /* a page taken while the omen of two was open: this seat's own cards again (stored on the page), or the waiting line */
  if(plCoop()&&G.omenOn&&G.omenDecks){const me=G.me|0,p=G.players[me];try{if(p&&!p.omenDone)omenShow(G.omenDecks[me]||[]);else plOmenWait()}catch(e){console.error(e)}}
  else if(plCoop()){const o=document.getElementById('omen');if(o)o.hidden=true}return r}}
/* the other heroes' turns (the base update moves G.hero, which inside a beat is seat 0's) */
{const u0=update;update=function(dt){u0(dt);if(!G.players||G.mode!=='play'&&G.mode!=='bench')return;const w=SIM.in;SIM.in=1;try{
    if(G.omenOn&&plCoop()){G.omenT=(G.omenT||0)+dt;if(G.omenT>=20)plOmenAuto()}
    if(G.heroes&&G.heroes.length>1&&!G.omenOn)for(let k=1;k<G.heroes.length;k++){const h=G.heroes[k];if(h)updHero(h,dt)}}finally{SIM.in=w}}}
/* a tower, a soldier, a summon is its maker's; a blow remembers the banner; a kill pays the last banner that hurt it, and counts for it */
{const b0=buildTower;buildTower=function(plot,type,free){const t=b0.apply(this,arguments);if(t&&typeof t==='object'&&t.owner==null){t.owner=plSeat();const p=plOf(t.owner);if(p&&!free)p.stats.built++}return t}}
/* a ruin's masons work for whoever paid: the repair order's seat is kept on the work (p.fix rides the roll) and the restored tower is built in its name */
if(typeof ruRepair==='function'){const r0=ruRepair;ruRepair=function(p){const ok=r0.apply(this,arguments);if(ok&&SIM.in&&p&&p.fix){p.fix.by=plSeat();const q=plOf(p.fix.by);if(q)q.stats.built++}return ok}}
plWrap('ruDone',p=>p&&p.fix&&p.fix.by!=null?p.fix.by:null);
{const m0=musterTroops;musterTroops=function(t){const r=m0.apply(this,arguments);if(t&&t.q&&t.q.troops)for(const u of t.q.troops)u.owner=t.owner;return r}}
{const s0=hkSummon;hkSummon=function(){const u=s0.apply(this,arguments);if(u&&u.owner==null)u.owner=plSeat();return u}}
{const h0=hurt;hurt=function(e,amt,kind,q,how){if(e&&SIM.owner!=null)e.hitBy=SIM.owner;return h0.call(this,e,amt,kind,q,how)}}
{const k0=kill;kill=function(e,reward){const w=SIM.owner,by=e&&e.hitBy!=null?e.hitBy:plSeat();SIM.owner=by;try{const was=e.dead;const r=k0.apply(this,arguments);if(!was&&e.dead&&reward){const p=plOf(by);if(p)p.stats.kills++}return r}finally{SIM.owner=w}}}
{const d0=destroyTower;destroyTower=function(t){const p=plOf(t.owner);if(p&&!t.def.temp)p.stats.lost++;return d0.apply(this,arguments)}}
{const r0=repairTower;repairTower=function(t){const ok=r0.apply(this,arguments);if(ok&&SIM.in){const p=plOf(plSeat());if(p)p.stats.repairs++}return ok}}   /* counted when the order is carried out, not when it is tapped */
/* the early call's bonus is split between the banners */
{const w0=startWave;startWave=function(){const s=plSeat(),p=plOf(s);if(!plCoop()||!p)return w0.apply(this,arguments);const w=G.wave,early=G.nextIn!=null&&G.wave>=0?Math.max(0,Math.ceil(G.nextIn*1.5)):0;const r=w0.apply(this,arguments);
  if(early>0&&G.wave!==w){const share=Math.floor(early/G.players.length);G.players.forEach((q,k)=>{if(k!==s)q.gold+=share});p.gold-=share*(G.players.length-1)}return r}}
/* ---------- the orders of two: whose site, whose tower, a gift, both hands on the drum and on Fast ---------- */
const plMine=(t,seat)=>t&&(t.owner==null||t.owner===seat);
function plRefuse(seat,why){if(seat===(G.me|0)&&G.mode==='play'){SFX.deny();if(typeof note==='function')note(why)}return false}
{const B=ORDERS.build;ORDERS.build=o=>{const seat=plSeat(),p=G.plots[o.p];if(plCoop()&&p&&p.owner!=null&&p.owner!==seat)return plRefuse(seat,"That site is your friend's");
    const pl=plOf(seat);if(plCoop()&&pl&&!o.f&&!p.special&&!(p.toll)&&TOWERS[o.t]&&!TOWERS[o.t].work&&typeof roleOf==='function'&&roleOf(o.t)>=0&&pl.kit.indexOf(o.t)<0&&!(typeof ROLES!=='undefined'&&ROLES.some(r=>r[0]===o.t)))return plRefuse(seat,'Not in your kit');return B(o)}}
for(const k of['up','sell','aim','rally','perch','heart','talent','power','crown']){const f=ORDERS[k];if(!f)continue;ORDERS[k]=o=>{if(plCoop()){const t=towerById(o.id);if(t&&!plMine(t,plSeat()))return plRefuse(plSeat(),"That tower is your friend's")}return f(o)}}
/* a gift of gold to the other banner (the coin cart); "chip in" is a gift for a tower's next upgrade */
ORDERS.gift=o=>{const from=plSeat(),to=o.to|0;if(!plCoop()||to===from||!plOf(to))return false;const p=plOf(from),q=plOf(to),n=Math.max(0,Math.min(Math.floor(o.n|0),p.gold));if(n<=0)return plRefuse(from,'Nothing to send');
  p.gold-=n;q.gold+=n;p.stats.given+=n;q.stats.got+=n;const t=o.id!=null?towerById(o.id):null;if(t){if(!t.chips)t.chips=[];if(!t.chips.includes(from))t.chips.push(from)}const x=t?t.x:(G.heroes&&G.heroes[to]?G.heroes[to].x:FW/2),y=t?t.y-40:(G.heroes&&G.heroes[to]?G.heroes[to].y-60:100);
  text('+'+n+' '+(o.id!=null?'chipped in':'sent'),x,y,'#ffe08a',18);if(SFX.coin)SFX.coin();if(typeof plGift==='function')plGift(from,to,n,t);return true};
/* the next wave needs both hands within ten seconds; alone it is the plain call */
{const W=ORDERS.wave;ORDERS.wave=o=>{if(!plCoop())return W(o);const seat=plSeat(),p=plOf(seat);if(!p)return false;if(G.sandbox||G.spawning||G.wave>=G.waves.length-1||G.over)return false;p.call=SIM.tick;
    if(G.players.every(q=>SIM.tick-q.call<=600)){G.players.forEach(q=>q.call=-1e9);return W(o)}if(typeof plHands==='function')plHands(seat);return true}}
ORDERS.fast=o=>{const p=plOf(plSeat());if(!p)return false;p.fast=!!o.on;return true};
/* twenty seconds into the omen of two, the game chooses for whoever has not: the first card, or Starfall's rank, or nothing */
function plOmenAuto(){if(!G.omenOn||!G.players)return;const w=SIM.owner;try{G.players.forEach((p,k)=>{if(p.omenDone)return;SIM.owner=k;const deck=G.omenDecks&&G.omenDecks[k]||[],ss=p.ss||[null,null];
    if(deck.length){const s=deck[0],held=ss.findIndex(sl=>sl&&sl.id===s.id),free=ss.findIndex(sl=>!sl);if(held>=0||free>=0){omenPick(s);return}}
    if(starUpOk()){starUp();return}omenClose()})}finally{SIM.owner=w}}
/* pings and phrases: ids only, carried like orders so both phones show them at the same beat; they touch nothing in the battle (0506-coopui.js draws them) */
ORDERS.ping=o=>{if(typeof plPing==='function')plPing(o.w?-1:plSeat(),o.i|0,+o.x||0,+o.y||0,o.w?String(o.w):null);return true};   /* a watcher's (o.w, its name) has no seat */
ORDERS.say=o=>{if(typeof plSay==='function')plSay(o.w?-1:plSeat(),o.i|0,o.w?String(o.w):null);return true};
simWrap('plGiftSend',(to,n,id)=>({k:'gift',to,n,id:id==null?null:id}));
function plGiftSend(to,n,id){return ORDERS.gift({to,n,id})}
/* ---------- the omen of two: each seat its own cards; the battle waits for both ---------- */
{const o0=omenOpen;omenOpen=function(){if(!plCoop())return o0.apply(this,arguments);const w=SIM.owner;G.omenDecks=[];G.omenT=0;
    /* every seat's deck in seat order on the dice; a seat with nothing to choose is done already (decided the same way on both phones) */
    G.players.forEach((p,k)=>{SIM.owner=k;G.omenDecks[k]=omenDeck();p.omenDone=!G.omenDecks[k].length&&!starUpOk()});SIM.owner=w;
    if(G.players.every(p=>p.omenDone))return;G.omenOn=true;G.cast=false;UI.closeMenu&&UI.closeMenu();SFX.chime&&SFX.chime();
    /* this phone's own cards, under its own seat (whoever's hand started the wave) */
    const me=G.me|0,w2=SIM.owner;SIM.owner=me;try{if(G.players[me].omenDone)plOmenWait();else omenShow(G.omenDecks[me]||[])}finally{SIM.owner=w2}}}
{const s0=omenShow;omenShow=function(deck){if(plCoop()&&G.omenDecks&&SIM.in)G.omenDecks[plSeat()]=deck;   /* a redrawn deck is kept on both phones (the game may have to choose from it) */
    if(plCoop()&&plSeat()!==(G.me|0)&&SIM.in)return;return s0.apply(this,arguments)}}
/* a seat that has chosen cannot choose again; a friend's pick with full hands changes nothing on my screen (their swap or keep comes as its own order) */
const plOmenDone=()=>plCoop()&&SIM.in&&G.omenOn&&(plOf(plSeat())||{}).omenDone;
{const p0=omenPick;omenPick=function(s){if(plOmenDone())return false;if(!plCoop()||!SIM.in||plSeat()===(G.me|0))return p0.apply(this,arguments);
    const ss=G.ss,held=ss.findIndex(sl=>sl&&sl.id===s.id);if(held>=0){ss[held].rank=2;ss[held].cd=0;return omenClose()}const free=ss.findIndex(sl=>!sl);if(free>=0){ss[free]={id:s.id,rank:1,cd:0};return omenClose()}return undefined}}
for(const nm of['omenSwap','starUp','omenRedraw']){const f0=window[nm];if(typeof f0==='function')window[nm]=function(){if(plOmenDone())return false;return f0.apply(this,arguments)}}
{const c0=omenClose;omenClose=function(){if(!plCoop()||!G.omenOn||!SIM.in)return c0.apply(this,arguments);   /* a tap goes through c0 (the order's maker); the seat logic runs when the order is carried out */
    const s=plSeat(),p=plOf(s);if(p)p.omenDone=true;
    if(G.players.every(q=>q.omenDone))return c0.apply(this,arguments);if(s===(G.me|0))plOmenWait();return undefined}}
function plOmenWait(){const o=document.getElementById('omen');if(!o)return;o.hidden=false;o.innerHTML=`<div class="om"><h2>Your choice is made</h2><p>Waiting for your friend to choose…</p><div class="cards"></div><div class="row"></div></div>`}
/* ---------- supplies are the owner's (useItem reads plSave().inv; this phone's save is spent only for its own seat) ---------- */
function plSpend(id){const p=plSave();if(!p.inv||!(p.inv[id]>0))return false;p.inv[id]--;if(G.players&&plSeat()===(G.me|0)&&Save.data.inv&&Save.data.inv[id]>0){Save.data.inv[id]--;Save.store()}return true}
queueMicrotask(()=>{const e0=UI.end;UI.end=function(){PL_END=true;try{return e0.apply(this,arguments)}finally{PL_END=false}}});
if(typeof Lang!=='undefined'&&Lang.add)Lang.add(String.raw`
;; two banners (0505-banners.js)
That site is your friend's
那块地是朋友的

That tower is your friend's
那座塔是朋友的

Not in your kit
不在你的装备里

Nothing to send
没有可送的

chipped in
凑了

sent
送出

+50 sent
已送出 +50

+30 chipped in
已凑 +30

Your choice is made
你已经选好

Waiting for your friend to choose…
等朋友选择……
`);
