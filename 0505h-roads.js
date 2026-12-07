/* ================= the hero out of the wood, the road's helpers always answer a tap, the toll gate that nothing smashes and that pays on every road,
   a Caldera that presses to the end, the knights' charge that gives a troll no rest =================
     The hero        heroStart puts the hero 64% along the first road, which on Greenwood Vale is inside the wood (L.cover .585 to .745), under the
                     canopy. A start inside a cover stretch moves to just before the wood (heroD0).
     The helpers     a road's helper (the wisp bloom, the hive, the toad, the cactus, the snowman) always goes off when tapped: with nothing in reach it
                     shoots, sends its bees or flicks its tongue at the road in its reach, and rests only SPOT_DRY seconds (spotDecoys: points on the
                     road that nothing can hurt). A refused tap made it look broken.
     The toll gate   nothing breaks the bar: a Brute or a boss pays like everyone else (its toll is the biggest), and a javelin, a torch, a blast or a
                     stone only makes the keeper duck a moment, so there is nothing to mend (smash-and-mend loops cost far more than the tolls took).
                     Each enemy pays a share of its bounty (tollOf: an eighth at level 1, never less than its flat toll), so a road with a small army
                     still pays for its gate.
     The Caldera     kills pay 1.5 (ARMY.ash; the dead Caldera keeps 2.2), the strength grows .10 a wave, and from the eighth wave each company is half
                     as big again (lateN, lateFrom). At 2.2 a kill, more enemy health only bought more towers.
     The charge      the Knights' chapter charges every 10 s and throws everything at the flag 40 back. An Armored Cave troll (plate .8: a knight's
                     blow does a fifth) walked back unhurt and mended to full every time, so the wave never ended. The charge strikes what it throws
                     (two knights' blows), dents its plate for CHARGE.dent s (half the plate, shredT) and keeps a troll from mending until it is back
                     in the fight (CHARGE.nomend). */

/* ---------- the hero starts outside a wood ---------- */
function heroD0(L){const p=L.P[0];let f=L.forkD?.2:.64;
  for(const c of L.cover||[])if(c.path===0&&f>c.f0-.03&&f<c.f1+.02)f=Math.max(.05,c.f0-110/p.len);
  return p.len*f}
heroStart=function(L,ranged,o){const p=L.P[0],d0=heroD0(L);pathAt(p,d0,o);if(!ranged)return o;const q=P3;let best=-1;
  for(const along of[0,45,-45,90,-90]){pathAt(p,d0+along,q);for(const s of[1,-1]){const x=q.x-q.ty*HERO_OFF*s,y=q.y+q.tx*HERO_OFF*s;if(x<40||x>FW-40||y<96||y>FH-70)continue;let sc=1e9;for(const pl of L.plots)sc=Math.min(sc,d2(pl[0],pl[1],x,y));
      for(const r of L.P)for(let i=0;i<r.pts.length;i+=2){const d=d2(r.pts[i][0],r.pts[i][1],x,y);if(d<60*60)sc=Math.min(sc,d*.05)}sc=Math.min(sc,85*85);if(sc>best){best=sc;o.x=x;o.y=y}}}return o};

/* ---------- a road's helper always answers a tap ---------- */
const SPOT_DRY=6;
/* points on the road within reach, nearest first and spread out: what the helper aims at when nothing is there. hurt() passes over them (under) */
function spotDecoys(s,range,n){const pts=[];for(const p of G.L.P){if(p.lava)continue;const a=p.pts;for(let i=0;i<a.length;i+=3){const d=d2(a[i][0],a[i][1],s.x,s.y);if(d<range*range&&d>28*28)pts.push([d,a[i][0],a[i][1]])}}
  pts.sort((a,b)=>a[0]-b[0]);const out=[],step=Math.max(1,Math.floor(pts.length/Math.max(1,n)));
  for(let i=0;i<pts.length&&out.length<n;i+=step)out.push({x:pts[i][1],y:pts[i][2],dead:false,under:true,decoy:true,hp:1e9,maxHp:1e9,def:{fly:false,h:26,r:9},stunT:0,slowT:0,slowF:0});
  return out}
for(const k in SPOT){const S=SPOT[k],u0=S.use;if(!u0)continue;let cool=S.cool,dry=false;
  /* useSpot reads S.cool straight after use(): a shot at the empty road rests SPOT_DRY seconds, not the whole rest */
  Object.defineProperty(S,'cool',{get(){if(dry){dry=false;return Math.min(SPOT_DRY,cool)}return cool},set(v){cool=v},configurable:true,enumerable:true});
  S.use=function(s){const r=u0.call(this,s);if(r!==false)return r;const n0=spotNear;spotNear=(s2,range,n)=>spotDecoys(s2,range,n);
    try{u0.call(this,s)}finally{spotNear=n0}if(!(s.act>0))s.act=.5;dry=true;return true}}

/* ---------- the toll gate: nothing breaks the bar ---------- */
/* what one enemy pays at the bar: a share of the bounty on its head (an eighth, a quarter at the Gatehouse, a third and more at the Customs house: TS 'toll'
   1, 2, 3), never less than its flat toll (D.toll), so a road with a small army still pays for its gate */
const TOLL_SHARE=.12;
function tollOf(e,mul){const D=e.def,b=D.gold*(e.gm||1)*(G.L.goldK||1)*(G.mod.bounty||1);return Math.max(Math.round((D.toll||1)*mul),Math.round(b*TOLL_SHARE*mul))}
function tollPay(t,e){if(t.brokeT>0||t.duckT>0)return;const n=tollOf(e,TS(t,'toll'));G.gold+=n;t.earned+=n;t.tollAcc+=n;e.payT=Math.max(e.payT||0,.5);t.fire=1;
  part(e.x,aimY(e)-6,rand(-20,20),rand(-130,-80),.6,3,'#f4c542','coin');SFX.coin();const blood=TS(t,'blood');if(blood)hurt(e,e.maxHp*blood,'true',true)}
{const g0=gateHit;gateHit=function(t,src,kind){
  /* a Brute or a boss at the bar (04-game.js), the trebuchet's boulder rolling through (043-twins.js): the bar lifts, and an enemy pays */
  if(kind==='smash'){if(src&&src.def&&!src.dead&&!src.thru)tollPay(t,src);return}
  /* a javelin, a torch, a Sapper's blast, a boss's stone: the keeper ducks a moment (and not again for a while) */
  return g0.call(this,t,src,'jav')}}
TOWERS.gate.desc='A bar across the road itself, raised only on a toll site. Everyone on foot stops for a moment and pays an eighth of the bounty on its head, so the bigger they are the more they pay. Nothing breaks it: a javelin, a torch or a blast only makes the keeper duck for a moment.';
TOWERS.gate.ddesc='The toll keeper never left his window, and the dead still stop and pay, the big ones most. Nothing breaks it: a Spitter or a blast only makes the keeper duck for a moment.';
ENEMIES.brute.trait='Slow and tough. Its club breaks thin towers fast, and a toll gate takes a fat toll from it.';
ENGINE.treb.what=ENGINE.treb.what.replace('It smashes a toll bar or a palisade in its way.','A palisade in its way is smashed; a toll bar lifts for it.');
/* the loading tips are in 05-ui.js, read after this part */
setTimeout(()=>{if(typeof TIPS==='undefined')return;const i=TIPS.indexOf('A Toll gate stands on the road itself, on a toll site, and takes a toll from everyone who passes. Nothing knocks it down, but a Sapper blows it open for a while.');
  if(i>=0)TIPS[i]='A Toll gate stands on the road itself, on a toll site, and takes a toll from everyone who passes. Nothing breaks it, and the biggest pay the most.'},0)

/* ---------- the Caldera presses to the end ---------- */
Object.assign(ARMY.ash,{gold:1.5,dgold:2.2,grow:.1,lateN:1.5,lateFrom:7});
{const a0=armyApply;armyApply=function(){const r=a0.apply(this,arguments);
    for(const id in ARMY){const A=ARMY[id];if(!A.lateN)continue;const w=LV(id).waves;for(let i=A.lateFrom;i<w.length;i++)for(const c of w[i])if(!(ENEMIES[c[0]]&&ENEMIES[c[0]].boss))c[1]=Math.max(c[1],Math.round(c[1]*A.lateN))}
    return r};armyApply()}
/* the dead Caldera keeps its own pay (dgold 2.2 a kill): its defenses were tuned at that rate */
{const s0=setupLevel;setupLevel=function(){const r=s0.apply(this,arguments);const L=G.L,A=L&&ARMY[L.id];if(A&&A.dgold)L.goldK=G.dead?A.dgold:A.gold;return r}}

/* ---------- the knights' charge strikes, dents plate, and gives a troll no rest ---------- */
const CHARGE={hit:2,dent:6,shred:.5,nomend:3};
/* called for each enemy the charge throws (musterTick, 043-twins.js) */
function chargeHit(e,t){if(e.dead)return;const u=t.q.troops&&t.q.troops.find(v=>!v.dead);const blow=(u?u.def.dmg:TS(t,'tdmg'))*CHARGE.hit;
  const had=e.shredT>0?e.shredF||0:0;e.shredT=Math.max(e.shredT||0,CHARGE.dent);e.shredF=Math.max(had,CHARGE.shred);hurt(e,blow,'phys');if(!e.dead)e.hurtAt=G.time+CHARGE.nomend-2}

Lang.add(String.raw`
;; ---------- 0505h-roads.js ----------
A bar across the road itself, raised only on a toll site. Everyone on foot stops for a moment and pays an eighth of the bounty on its head, so the bigger they are the more they pay. Nothing breaks it: a javelin, a torch or a blast only makes the keeper duck for a moment.
一道横在大道上的栏杆，只能建在设卡点上。所有步行的敌人都要停一下，交出自己赏金的八分之一，所以个头越大交得越多。什么都弄不坏它：标枪、火把或爆炸只会让守卡人躲一会儿。

The toll keeper never left his window, and the dead still stop and pay, the big ones most. Nothing breaks it: a Spitter or a blast only makes the keeper duck for a moment.
守卡人从未离开他的窗口，亡者照样停下交钱，个头大的交得最多。什么都弄不坏它：喷吐者或爆炸只会让守卡人躲一会儿。

Slow and tough. Its club breaks thin towers fast, and a toll gate takes a fat toll from it.
又慢又硬。它的大棒能很快砸毁单薄的塔，经过收费关卡时也要交一大笔过路费。

A timber engine on the crag, wound by three of the clan. For gold it throws a boulder cut from the glacier: 260 where it lands within 60, and then it rolls 200 paces on down the road toward your gate, hitting everything it meets for 90 and throwing them back. A palisade in its way is smashed; a toll bar lifts for it. The price rises by half with every hire.
峭壁上的木制投石机，由三个氏族人上弦。付钱它就扔出一块从冰川上凿下的巨石：落点 260，范围 60，然后沿着路朝你的城门再滚 200 步，碰到的一切受 90 并被抛回去。路上的栅栏会被它撞碎；收费横杆会为它抬起。每雇一次价格涨一半。

A Toll gate stands on the road itself, on a toll site, and takes a toll from everyone who passes. Nothing breaks it, and the biggest pay the most.
收费关卡就立在大道上的设卡点，向每个过路者收过路费。什么都弄不坏它，个头越大交得越多。
`);
