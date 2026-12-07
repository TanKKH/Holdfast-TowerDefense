/* ================= the Quartermaster by kind: every favor works for both towers of its kind, and a seventh banner, Stores =================
   The four tower banners are named by kind (Walls, Archers, Powder, Moonlight: ids b r k w); each favor has a twin half for the second tower of the
   pair. Stores ('f') serves the Tithe barn and the Drum tower. The rules and words (English and Chinese) are here; the shop is 05-ui.js.
   Every favor is read for the tower's own banner (fvOf: in a camp each player's favors serve that player's towers), as perk() does for a shot.
   Reload, the Crusher's reach and the broom's throw are read through TS(): for its own turn (TWIN_TICK) the tower is lent a changed copy of its table
   (fvSwap, made once and kept) and has its own back before anything else runs, so nothing is saved, rolled or sent with it. */

/* ---------- the banners: named by kind, both halves in every text, and the seventh ---------- */
{const N=(id,name)=>{TREE.find(b=>b.id===id).name=name},X=(id,s)=>{perkName(id)[1]=s};
  N('b','Walls');N('r','Archers');N('k','Powder');N('w','Moonlight');
  X('b2','Every Ironhold holds one more enemy, and a Muster yard musters one more man.');
  X('b3',"Ironholds mend themselves 1% a second, even under attack, and a Muster yard's men mend twice as fast.");
  X('b4',"Spikes from the first level, cutting twice as deep, and a Muster yard's men hit 25% harder.");
  X('b5',"Whoever stands at an Ironhold's gate hits it 25% softer, and a Muster yard's men take 25% less harm.");
  X('r1','Arrows, rockets and ballista bolts deal 12% more damage.');
  X('r2','Roosts and Rocket carts see 10% farther.');
  X('r3','Arrows and ballista bolts set what they hit burning, and rockets burn from the first level.');
  X('r4','Roosts and Rocket carts reload 15% faster.');
  X('r5','Every arrow, rocket and ballista bolt slows what it hits by a quarter for a second.');
  X('k2','Blasts are 15% wider, cracks 15% longer, and the Crusher reaches 15% farther.');
  X('k3','Blasts, cracks and the Crusher slow everything they hit.');
  X('k4','Kilns reload 15% faster, and Delving rigs strike 15% sooner.');
  X('k5','Every blast, crack and Crusher blow leaves the ground burning for 2 seconds.');
  X('w1',"Moonwells mend 30% faster, and a witch's hex grows 30% faster.");
  X('w2',"Moonwells and Witch's huts reach 12% farther.");
  X('w3',"Moonwells and Witch's huts take half damage.");
  X('w4',"Bolts slow 10% more, and a witch's hex slows its target by 10%.");
  X('w5',"Every fourth bolt, hex step or witch's bottle freezes what it hits for 0.7 seconds.");
  TREE.splice(TREE.findIndex(b=>b.id==='w')+1,0,{id:'f',name:'Stores',icon:'farm',root:['Full granary','Tithe barns pay 15% more, and Drum towers are heard 10% farther.'],paths:[
    {name:'Coin',creed:'Pay well. Stand fast.',n:[['Strongbox','Tithe barns and Drum towers take half damage.'],['Market day',"Every Tithe barn pays 25 more gold each wave, and when a wave begins every tower in a Drum tower's earshot looses at once."]]},
    {name:'Drum',creed:'Louder, and quicker.',n:[['Long roll','When a wave begins every Tithe barn pays 5% of the gold you hold, up to 100, and Drum towers are heard 15% farther.'],['Double time',"Tithe barns pay 10% more, and towers in a Drum tower's earshot reload a further 5% faster."]]}]})}

/* ---------- whose favor: the tower's own banner (a man's yard, a bottle's witch) ---------- */
const fvOf=(o,k)=>{const P=G.players;if(o&&o.owner!=null&&P&&G.mode==='play'&&!PL_END){const p=P[o.owner]||P[0];return p&&p.up&&p.up[k]?1:0}return perk(k)};
const fvMan=u=>u&&u.troop&&u.home&&u.home.type==='muster'&&!u.summon;
const fvSlow=(e,f,s)=>{e.slowF=Math.max(e.slowT>0?e.slowF:0,f);e.slowT=Math.max(e.slowT,s)};
/* a freeze as a Hoarfrost bolt's: 0.7 s (half a second on a boss), a ring of rime */
function fvFreeze(e,s){e.stunT=Math.max(e.stunT,e.def.boss?.5:s);e.frozen=true;fx({k:'ring',x:e.x,y:e.y,r0:6,r1:24,life:.35,col:'190,235,255',lw:4});
  for(let i=0;i<5;i++)part(e.x+vrand(-8,8),aimY(e)+vrand(-8,8),vrand(-30,30),vrand(-50,-10),vrand(.4,.7),vrand(2.5,4),'#d8f6ff','star')}

/* ---------- a tower's table, lent for its turn: [key, times, plus] on every level and on the final form ---------- */
const FV_SW=Symbol('fvSwap'),FV_DEFS=new WeakMap();
function fvDef(D,mods){const id=mods.map(m=>m.join(',')).join('|');let c=FV_DEFS.get(D);if(!c)FV_DEFS.set(D,c=new Map());const o=c.get(id);
  if(o&&o.alt===D.alt&&mods.every((m,i)=>o.src[i]===D[m[0]]))return o.d;
  const f=(v,m)=>v*m[1]+(m[2]||0),d=Object.create(D);d[FV_SW]=D;
  for(const m of mods)if(Array.isArray(D[m[0]]))d[m[0]]=D[m[0]].map(v=>f(v,m));
  if(D.alt){d.alt=Object.create(D.alt);for(const m of mods)if(typeof D.alt[m[0]]==='number')d.alt[m[0]]=f(D.alt[m[0]],m)}
  c.set(id,{d,alt:D.alt,src:mods.map(m=>D[m[0]])});return d}
function fvSwap(t,mods,fn){if(!mods.length||!t.def)return fn();const d0=t.def;t.def=fvDef(d0,mods);try{return fn()}finally{t.def=d0}}

/* ---------- reach: the Rocket cart, the witch, the drum's earshot, the Crusher (its ring; its blow reads the lent table) ----------
   reachK's other wrappers never see a lent table: one of them (0489b-kit.js) takes any table of the tower's own for a road tower's talents */
{const r0=reachK;reachK=t=>{const d=t&&t.def,s=d&&d[FV_SW];let r;if(s){t.def=s;try{r=r0(t)}finally{t.def=d}}else r=r0(t);const ty=t&&t.type;
  if(ty==='gallery'){if(fvOf(t,'r2'))r*=1.1}else if(ty==='loom'){if(fvOf(t,'w2'))r*=1.12}else if(ty==='drum')r*=1+.1*fvOf(t,'f1')+.15*fvOf(t,'f4');
  else if(ty==='flail'&&t.lvl===3&&t.br==='b'&&fvOf(t,'k2'))r*=1.15;return r}}

/* ---------- Walls: the Muster yard's men ---------- */
/* one more man: the yard's table lent with one more in 'troops' while it musters (the Fourth knight's own table too; the Crown leaves the number be) */
{const m0=musterTroops;musterTroops=function(t){if(!t||t.type!=='muster'||!fvOf(t,'b2'))return m0.apply(this,arguments);return fvSwap(t,[['troops',1,1]],()=>m0.apply(this,arguments))}}
{const d0=troopDef;troopDef=function(t){const d=d0.apply(this,arguments);if(t&&t.type==='muster'&&fvOf(t,'b4'))d.dmg*=1.25;return d}}
/* their own mending (3% a second once nothing has struck them for 4 seconds, 043-twins.js updTroop) comes twice */
{const u0=updTroop;updTroop=function(u,dt){const h=fvMan(u)?u.home:null,m=h&&!h.dead&&!u.dead&&!(u.stunT>0)&&u.hp<u.maxHp&&G.time-u.lastHit>4&&fvOf(u.owner!=null?u:h,'b3');
  const r=u0.apply(this,arguments);if(m&&!u.dead&&u.hp<u.maxHp&&G.time-u.lastHit>4)u.hp=Math.min(u.maxHp,u.hp+u.maxHp*.03*dt);return r}}
/* blows: the yard's men (Shieldwall), Witch's huts (Moonshield), barns and drums (Strongbox) */
{const h0=hurtTower;hurtTower=function(t,amt,src,kind){if(t&&!t.dead){if(t.troop){if(fvMan(t)&&fvOf(t.owner!=null?t:t.home,'b5'))amt*=.75}
    else if(t.type==='loom'){if(fvOf(t,'w3'))amt*=.5}else if(t.type==='farm'||t.type==='drum'){if(fvOf(t,'f2'))amt*=.5}}
  return h0.call(this,t,amt,src,kind)}}

/* ---------- Archers: the Rocket cart and the Great ballista ---------- */
{const g0=TWIN_TICK.gallery;TWIN_TICK.gallery=function(t,dt,l,B,top){const r3=fvOf(t,'r3'),r5=fvOf(t,'r5'),n=G.projs.length;
  const r=fvSwap(t,fvOf(t,'r4')?[['rate',.85]]:[],()=>g0.call(this,t,dt,l,B,top));
  /* the shots it loosed this turn: rockets burn as the Dragonfire battery's (a burning target, a patch of fire for 3 s; its rain of fire stays its own) */
  if(r3||r5)for(let i=n;i<G.projs.length;i++){const p=G.projs[i];if(p.k==='rain'&&p.rocket){if(r3&&!p.fire){p.fire=true;p.patch=p.patch||18}if(r5)p.fvHam=1}else if(p.k==='pbolt'){if(r3)p.fvBurn=1;if(r5)p.fvHam=1}}
  return r}}
/* a rocket hits the one nearest where it lands (as rainLand looks for it) */
{const l0=rainLand;rainLand=function(p){let e=null;if(p&&p.fvHam){let bd=22*22;for(const o of G.enemies){if(o.dead||o.def.fly)continue;const d=d2(o.x,o.y,p.x1,p.y1);if(d<bd){bd=d;e=o}}}
  const r=l0.apply(this,arguments);if(e&&!e.dead)fvSlow(e,.25,1);return r}}
/* a bolt: whoever it went through this frame (p.hit keeps them in order) burns as a Pitch arrow's target, and is slowed as a Hamstring arrow's */
{const b0=pboltStep;pboltStep=function(p){if(!p||!p.hit||!p.fvBurn&&!p.fvHam)return b0.apply(this,arguments);const n0=p.hit.size,r=b0.apply(this,arguments);
  if(p.hit.size>n0){let i=0;for(const e of p.hit){if(i++<n0||e.dead)continue;if(p.fvBurn)e.burnT=Math.max(e.burnT,1.2);if(p.fvHam)fvSlow(e,.25,1)}}return r}}

/* ---------- Powder: the Delving rig and the Crusher ---------- */
{const f0=TWIN_TICK.flail;TWIN_TICK.flail=function(t,dt,l,B,top){const m=[];if(fvOf(t,'k4'))m.push(['rate',.85]);if(t.lvl===3&&t.br==='b'&&fvOf(t,'k2'))m.push(['range',1.15]);
  return fvSwap(t,m,()=>f0.call(this,t,dt,l,B,top))}}
/* one bite (the first, the Aftershock's, the crowned second): a longer crack; the cracks it lays carry the slow and the scorch */
let FV_RIG=null;
{const b0=rigBite;rigBite=function(t,o){const k2=fvOf(t,'k2'),k3=fvOf(t,'k3'),k5=fvOf(t,'k5');if(!k2&&!k3&&!k5)return b0.apply(this,arguments);
  if(k2&&o)o=Object.assign({},o,{len:o.len*1.15});const nf=G.fx.length,w=FV_RIG;FV_RIG=k3?t:null;let r;try{r=b0.call(this,t,o)}finally{FV_RIG=w}
  if(r)for(let i=nf;i<G.fx.length;i++){const f=G.fx[i];if(f.k==='quake'){if(k3)f.fvSlow=1;if(k5){f.fvScorch=1;f.fvD=f.d0}}}return r}}
/* whatever a crack (or the heave at the rig's foot) throws up: the Concussion's slow, 40% for 1.6 s (it starts when the toss is over) */
{const q0=quakeHit;quakeHit=function(f,e){const r=q0.apply(this,arguments);if((f&&f.fvSlow||FV_RIG)&&e&&!e.dead)fvSlow(e,.4,1.6);return r}}
/* Scorch: where the crack's front has passed, the ground burns for 2 s (a patch of the kiln's burning ground, 30 round, every 56 along the crack) */
{const s0=quakeStep;quakeStep=function(f,dt){const r=s0.apply(this,arguments);
  if(f&&f.fvScorch)while((f.front-f.fvD)*f.dir>=28){f.fvD+=f.dir*56;const d=f.fvD-f.dir*28;pathAt(f.p,d,TMP);const o={k:'fire',x:TMP.x,y:TMP.y,r:30,life:2,tick:0};if(f.owner!=null)o.owner=f.owner;fx(o)}
  return r}}
/* the block lands: who it hit is slowed, and the ground under it burns (the blow's own reach is the lent table's) */
{const c0=crushLand;crushLand=function(t){const k3=fvOf(t,'k3'),k5=fvOf(t,'k5');if(!k3&&!k5)return c0.apply(this,arguments);const R=TS(t,'range'),hits=[];
  if(k3)for(const e of G.enemies){if(e.dead||e.def.fly||e.riseT>0)continue;if(d2(e.x,e.y,t.x,t.y-4)<R*R)hits.push(e)}
  const r=c0.apply(this,arguments);for(const e of hits)if(!e.dead)fvSlow(e,.4,1.6);if(k5)fx({k:'fire',x:t.x,y:t.y+2,r:R*.6,life:2,tick:0});return r}}

/* ---------- Moonlight: the witch ---------- */
{const l0=TWIN_TICK.loom;TWIN_TICK.loom=function(t,dt,l,B,top){const m=[];if(fvOf(t,'w1'))m.push(['rate',1/1.3]);if(fvOf(t,'w2'))m.push(['wr',1.12]);
  return fvSwap(t,m,()=>l0.call(this,t,dt,l,B,top))}}
/* a step of the hex (the witch's beam, a bottle's burst): Deep cold slows, Hoarfrost freezes on the hex's 4th and 8th step (the bottles count apart) */
{const x0=hexHit;hexHit=function(e,dmg,L,steps){if(!e||e.dead||!L||L.dead||L.type!=='loom')return x0.apply(this,arguments);
  const w4=fvOf(L,'w4'),silk=TS(L,'silk'),w5=!silk&&fvOf(L,'w5');if(!w4&&!w5)return x0.apply(this,arguments);
  const n0=e.loomN||0,s=n0<8?n0+1:0,r=x0.apply(this,arguments);if(e.dead)return r;
  if(w4)fvSlow(e,silk?Math.min(.9,.05*(e.loomN||0)+.1):.1,.6);if(w5&&s&&s%4===0)fvFreeze(e,.7);return r}}
{const p0=potionLand;potionLand=function(p){const t=p&&p.tw;let fr=false;if(t&&t.type==='loom'&&fvOf(t,'w5')){const q=t.q;q.fvPot=(q.fvPot||0)+1;fr=q.fvPot%4===0}
  const r=p0.apply(this,arguments);
  if(fr){const x=p.x1,y=p.y1;for(const o of G.enemies){if(o.dead||o.riseT>0||d2(o.x,aimY(o),x,y)>p.r*p.r)continue;fvFreeze(o,.7)}fx({k:'ring',x,y:y+2,r0:8,r1:p.r,life:.4,col:'190,235,255',lw:4})}
  return r}}

/* ---------- Stores: the Tithe barn's purse, the Drum tower ---------- */
/* the purse as farmPay paid it (a Treasury's doubled one too), more by Full granary and Double time; then Market day's 25 and Long roll's interest
   on what was held before the purse came. One number goes up: the purse's own words say the whole */
{const p0=farmPay;farmPay=function(t){if(!t||t.type!=='farm')return p0.apply(this,arguments);const f1=fvOf(t,'f1'),f3=fvOf(t,'f3'),f4=fvOf(t,'f4'),f5=fvOf(t,'f5');
  if(!f1&&!f3&&!f4&&!f5)return p0.apply(this,arguments);
  return plAs(t.owner,()=>{const held=G.gold,nt=G.texts.length,r=p0.apply(this,arguments),n=G.gold-held,it=f4?Math.min(100,Math.floor(Math.max(0,held)*.05)):0,x=Math.round(n*(.15*f1+.1*f5))+25*f3+it;
    if(x>0){G.gold+=x;t.earned+=x;const T=G.texts[nt];if(T&&/^\+\d+/.test(T.s))T.s=T.s.replace(/^\+\d+/,'+'+(n+x))+(it&&T.s.indexOf(' ')<0?' with interest':'')}
    return r})}}
/* Double time: towers in a favored drum's earshot reload a further 5% faster */
{const d0=drumAt;drumAt=function(x,y,key){const v=d0.apply(this,arguments);if(key!=='haste')return v;
  for(const d of G.towers){if(d.type!=='drum'||d.dead||d.buildT<1||!fvOf(d,'f5'))continue;const r=reach(d);if(d2(d.x,d.y,x,y)<r*r)return v+.05}return v}}
/* Market day: when a wave begins, every favored drum beats the War drum's volley (the War drum beats its own) */
{const v0=drumVolley;drumVolley=function(){const r=v0.apply(this,arguments);
  for(const d of G.towers){if(d.type!=='drum'||d.dead||d.buildT<1||TS(d,'volley')||!fvOf(d,'f3'))continue;const R=reach(d);
    for(const o of G.towers)if(o!==d&&!o.dead&&d2(o.x,o.y,d.x,d.y)<R*R)o.cd=Math.min(o.cd,0);d.fire=1;fx({k:'ring',x:d.x,y:d.y-2,r0:16,r1:R,life:.6,col:'255,120,90',lw:5})}
  return r}}

Lang.add(String.raw`
;; the Quartermaster by kind (0505t-favorkinds.js): banners, the Stores banner, every favor's text with both halves
Walls
城墙

Archers
弓手

Powder
火药

Moonlight
月光

Stores
仓储

Coin
钱财

Pay well. Stand fast.
钱给足。站得稳。

Drum
鼓点

Louder, and quicker.
更响，更快。

Full granary
满仓

Strongbox
铁钱箱

Market day
集市日

Long roll
长鼓点

Double time
急行军

Every Ironhold holds one more enemy, and a Muster yard musters one more man.
每座铁堡多阻挡一个敌人，每座征兵场多召集一名士兵。

Ironholds mend themselves 1% a second, even under attack, and a Muster yard's men mend twice as fast.
铁堡每秒自我修复 1%，受攻击时也不停；征兵场的士兵恢复速度翻倍。

Spikes from the first level, cutting twice as deep, and a Muster yard's men hit 25% harder.
一级就有尖刺，而且割得加倍深；征兵场的士兵伤害提高 25%。

Whoever stands at an Ironhold's gate hits it 25% softer, and a Muster yard's men take 25% less harm.
站在铁堡门前的敌人对它的伤害降低 25%；征兵场的士兵受到的伤害降低 25%。

Arrows, rockets and ballista bolts deal 12% more damage.
箭矢、火箭和巨弩弩箭的伤害提高 12%。

Roosts and Rocket carts see 10% farther.
哨塔和火箭车视野增加 10%。

Arrows and ballista bolts set what they hit burning, and rockets burn from the first level.
箭矢和巨弩弩箭会点燃命中的目标，火箭从一级起就带火。

Roosts and Rocket carts reload 15% faster.
哨塔和火箭车装填加快 15%。

Every arrow, rocket and ballista bolt slows what it hits by a quarter for a second.
每支箭、每枚火箭和每支巨弩弩箭都使命中的目标减速四分之一，持续一秒。

Blasts are 15% wider, cracks 15% longer, and the Crusher reaches 15% farther.
爆炸范围扩大 15%，裂缝延长 15%，碾石机的范围扩大 15%。

Blasts, cracks and the Crusher slow everything they hit.
爆炸、裂缝和碾石机会让命中的一切减速。

Kilns reload 15% faster, and Delving rigs strike 15% sooner.
火药窑装填加快 15%，掘地钻架出击提前 15%。

;; the dead world's words: 'Gravedigger' alone is the mason's dead name, so the line is given whole
Kilns reload 15% faster, and Gravedigger's rigs strike 15% sooner.
尸窑装填加快 15%，掘墓钻架出击提前 15%。

Every blast, crack and Crusher blow leaves the ground burning for 2 seconds.
每次爆炸、裂缝和碾石机的重击都让地面燃烧 2 秒。

Moonwells mend 30% faster, and a witch's hex grows 30% faster.
月井修复加快 30%，女巫的咒术增长加快 30%。

Moonwells and Witch's huts reach 12% farther.
月井和女巫小屋射程增加 12%。

Moonwells and Witch's huts take half damage.
月井和女巫小屋受到的伤害减半。

Bolts slow 10% more, and a witch's hex slows its target by 10%.
闪电的减速效果提高 10%，女巫的咒术使目标减速 10%。

Every fourth bolt, hex step or witch's bottle freezes what it hits for 0.7 seconds.
每第四道闪电、每第四级咒术、每第四个女巫药瓶都会冻结目标 0.7 秒。

Tithe barns pay 15% more, and Drum towers are heard 10% farther.
什一仓多付 15%，鼓楼的鼓声传远 10%。

Tithe barns and Drum towers take half damage.
什一仓和鼓楼受到的伤害减半。

Every Tithe barn pays 25 more gold each wave, and when a wave begins every tower in a Drum tower's earshot looses at once.
每座什一仓每波多付 25 金币；每波开始时，听得见鼓声的每座塔都立刻齐射。

When a wave begins every Tithe barn pays 5% of the gold you hold, up to 100, and Drum towers are heard 15% farther.
每波开始时，每座什一仓按你手上金币的 5% 付息，最多 100；鼓楼的鼓声传远 15%。

Tithe barns pay 10% more, and towers in a Drum tower's earshot reload a further 5% faster.
什一仓多付 10%；听得见鼓声的塔装填再加快 5%。
`);

/* ---------- the tower card's and the Almanac's bars: what the twin halves add (measures, 05-ui.js), this phone's favors ---------- */
function fvMeasure(type,l,br,o){const m=k=>o.find(q=>q.k===k),mul=(k,x)=>{const q=m(k);if(q&&x!==1)q.eff*=x},alt=l===2&&br==='b';
  if(type==='muster'){const n=m('men');if(n)n.eff+=perk('b2');mul('hit',(1+.25*perk('b4'))*(n&&n.raw?n.eff/n.raw:1))}
  else if(type==='gallery'){if(perk('r4')){mul('speed',.85);mul('hit',1/.85)}mul('reach',1+.1*perk('r2'))}
  else if(type==='flail'){if(perk('k4')){mul('speed',.85);mul('hit',1/.85)}if(alt)mul('reach',1+.15*perk('k2'))}
  else if(type==='loom'){if(perk('w1')){mul('speed',1/1.3);mul('hit',1.3)}mul('reach',1+.12*perk('w2'))}
  else if(type==='drum'){mul('reach',1+.1*perk('f1')+.15*perk('f4'));const h=m('haste');if(h)h.eff+=.05*perk('f5')}
  else if(type==='farm'){const p=m('purse');if(p)p.eff=Math.round(p.eff*(1+.15*perk('f1')+.1*perk('f5')))+25*perk('f3')}}
