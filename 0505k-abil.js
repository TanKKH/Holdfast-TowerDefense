/* ================= abilities past level 3 =================
   A level-3 tower in a final form can buy two abilities of three ranks each, priced as a share of the level-3 price (AB_RANK, AB_PR); rank III needs
   the Crown. Each ability is a piece on its tower (0505l-abilart.js) with a charge ring for the timed ones and rank gems. The answer buys them too.
   Buying is an order (abil); so is the Counting house's Borrow (borrow). Everything that changes the battle rolls the battle's dice (rand) inside the
   sim; drawing never rolls them.
   State: t.ab = {k: 'type.form', ids: [two ability ids], r: [ranks], c: [charges 0..1 of the timed ones], s: [their own state], fx: [glow after use]}.
   G.abx holds what abilities put on the field (zones, shots, the great cat), ticked after update() and drawn in three layers (ground, air, top). */

const AB_RANK=[.55,.65,.8],AB_ROM=['I','II','III'];
/* dearer at rank I where rank I already does much (another soldier, a second hawk) */
const AB_PR={fourth:[.9,.5,.6],hawk2:[.85,.55,.65],cat:[.8,.6,.75],lender:[.45,.5,.6]};
const abShare=(id,r)=>(AB_PR[id]||AB_RANK)[r];
const abPrices=(cost3,id)=>[0,1,2].map(r=>Math.round(cost3*abShare(id,r)/5)*5);
const abPrice=(t,r,i)=>Math.round(t.def.cost[2]*abShare(t.ab&&i!=null?t.ab.ids[i]:null,r)/5)*5;
const AB_FORMS={'bastion.a':['rod','bell'],'bastion.b':['banner','barbs'],'muster.a':['holy','fourth'],'muster.b':['poison','hmark'],
  'roost.a':['deadeye','hawk2'],'roost.b':['arain','cover'],'gallery.a':['drocket','seeker'],'gallery.b':['skewer','xbolt'],
  'kiln.a':['cluster','fwall'],'kiln.b':['webs','bweb'],'flail.a':['lava','after'],'flail.b':['slide','overload'],
  'well.a':['bliz','store'],'well.b':['fullmoon','burst'],'loom.a':['thunder','chain'],'loom.b':['toads','cat'],
  'farm.a':['lender','stall'],'farm.b':['streak','insure'],'drum.a':['signal','flare'],'drum.b':['rhythm','dread'],'gate.a':['ibar','skytoll'],'gate.b':['wanted','bcrown']};
/* tag: timed (a power every few seconds), attack, support, trick (something it never did), simple (plain numbers). cd: seconds a rank (timed ones).
   v: the ability's numbers a rank. col: its colour (gems, charge ring, tile) */
const AB={
  rod:{name:'Lightning rod',tag:'timed',col:'#bfe4ff',cd:[13,12,11],v:{n:[3,4,5],dmg:[70,100,130]},
    text:'Every 13/12/11 s a bolt leaps from the spire through 3/4/5 enemies nearby, 70/100/130 magic each. Plate does not help against it.'},
  bell:{name:'Storm bell',tag:'support',col:'#ffd27a',v:{dur:[2,3,4]},
    text:'When the shockwave goes off, every tower within 160 reloads 30% faster for 2/3/4 s.'},
  banner:{name:'Banner of defiance',tag:'timed',col:'#e8574b',cd:[18,15,13],
    text:'Every 18/15/13 s it raises its banner: enemies on foot within 150 leave your hero, your men and your other towers and come to the Bulwark while it has room. Skirmishers throw at it for 3 s.'},
  barbs:{name:'Barbed walls',tag:'attack',col:'#e6c76e',v:{k:[.25,.4,.55]},
    text:'Whoever strikes the walls takes 25/40/55% of the blow back.'},
  holy:{name:'Holy strike',tag:'attack',col:'#ffe9a8',v:{dmg:[60,90,120]},
    text:'Every fifth blow of a knight is a holy strike: 60/90/120 magic to everything within 40 of him.'},
  fourth:{name:'Fourth knight',tag:'simple',col:'#c9a24a',
    text:'Rank I: a fourth knight. Rank II: every knight has 20% more health. Rank III: every knight hits 20% harder.'},
  poison:{name:'Poison arrows',tag:'attack',col:'#8fdc5a',v:{dps:[8,13,18]},
    text:'Their arrows poison: 8/13/18 a second for 4 s, through any plate or charms.'},
  hmark:{name:"Hunter's mark",tag:'support',col:'#ff6b5a',v:{k:[.15,.25,.35]},
    text:'Each volley marks its targets: they take 15/25/35% more from everything for 5 s.'},
  deadeye:{name:'Deadeye',tag:'timed',col:'#ff5a4a',cd:[19,16,14],v:{dmg:[200,300,400]},
    text:'Every 19/16/14 s he takes aim at the toughest enemy in reach (a red sight glints on it first) and fires one shot of 200/300/400 that goes through plate. Bosses take half.'},
  hawk2:{name:'Two hawks',tag:'trick',col:'#d9b26a',v:{dmg:[15,25,35]},
    text:'A second hawk. Each stoop tears 15/25/35 more, and a harried flyer is 20% slower.'},
  arain:{name:'Arrow rain',tag:'timed',col:'#e6c76e',cd:[15,13,11],v:{n:[12,16,20]},
    text:'Every 15/13/11 s a cloud of 12/16/20 arrows falls on the thickest crowd in reach, 22 each, flyers too.'},
  cover:{name:'Covering fire',tag:'support',col:'#9fd2ff',v:{k:[.2,.35,.5]},
    text:'Its arrows go first at whatever is attacking a tower, your men or your hero in reach, and hit them 20/35/50% harder.'},
  drocket:{name:'Dragon rocket',tag:'timed',col:'#ff8a3a',cd:[19,16,13],v:{dmg:[180,270,360]},
    text:'Every 19/16/13 s one great rocket: 180/270/360 fire within 80, and the ground burns for 4 s.'},
  seeker:{name:'Seeker',tag:'timed',col:'#ffb04a',cd:[18,15,12],v:{dmg:[150,220,300]},
    text:'Every 18/15/12 s a seeker flies at the enemy nearest your gate, anywhere on the field, flyers too: 150/220/300, and it burns.'},
  skewer:{name:'Skewer',tag:'timed',col:'#e6c76e',cd:[18,15,13],v:{pin:[1.5,2,2.5]},
    text:'Every 18/15/13 s a barbed bolt: 100 to everything it passes, pinned where they stand for 1.5/2/2.5 s. A flyer it hits is dragged to the ground.'},
  xbolt:{name:'Powder bolt',tag:'timed',col:'#ff7a2a',cd:[20,17,14],v:{dmg:[160,240,320]},
    text:'Every 20/17/14 s a huge bolt with a powder head flies at the thickest crowd and bursts: 160/240/320 within 70, and it throws them back.'},
  cluster:{name:'Cluster kegs',tag:'timed',col:'#ff8a3a',cd:[18,15,13],v:{n:[3,4,5]},
    text:'Every 18/15/13 s it lobs a cluster: 3/4/5 more burning kegs scattered over the crowd, 60 each.'},
  fwall:{name:'Wall of fire',tag:'timed',col:'#ff7a2a',cd:[22,19,16],v:{dps:[25,35,45]},
    text:'Every 22/19/16 s it lays a line of fire across the road ahead of the crowd for 4 s: 25/35/45 a second to whatever crosses.'},
  webs:{name:'Web field',tag:'timed',col:'#e8e2d0',cd:[18,15,13],v:{life:[4,6,8]},
    text:'Every 18/15/13 s it throws 3 webs on the road around it. Whatever walks on a web is 40% slower; a web lasts 4/6/8 s.'},
  bweb:{name:'Barbed web',tag:'timed',col:'#d9604a',cd:[15,13,11],v:{life:[2.5,3,3.5],dps:[30,45,60]},
    text:'Every 15/13/11 s a red-hot barbed web lands on the thickest crowd for 2.5/3/3.5 s: 30/45/60 a second, burning, to everything on it, and slows them.'},
  lava:{name:'River of lava',tag:'attack',col:'#ff6a1a',v:{dur:[2,3,4]},
    text:'The crack stays open as lava for 2/3/4 s more: anything that walks over it burns.'},
  after:{name:'Aftershock',tag:'trick',col:'#c9a27a',v:{k:[.4,.6,.8]},
    text:'Every crack opens a second time a moment later, at 40/60/80% of the damage.'},
  slide:{name:'Rockslide',tag:'timed',col:'#9a8f80',cd:[18,15,13],v:{n:[3,4,5]},
    text:'Every 18/15/13 s it heaves 3/4/5 boulders onto the road beyond its reach, 90 each within 40, with a short stun.'},
  overload:{name:'Overload',tag:'timed',col:'#ff9a4a',cd:[24,22,20],v:{dur:[6,8,10]},
    text:'Every 24/22/20 s, as soon as something on the ground comes within its reach, the boiler overloads: the block drops at once, and it works 75% faster for 6/8/10 s.'},
  bliz:{name:'Blizzard',tag:'timed',col:'#bfe8ff',cd:[20,17,14],v:{dps:[15,25,35]},
    text:'Every 20/17/14 s a blizzard sits on the thickest crowd for 4 s: 60 wide, 50% slower and 15/25/35 a second, flyers too.'},
  store:{name:'Frost store',tag:'trick',col:'#9fe8ff',v:{n:[2,2,3],k:[.7,1,1]},
    text:'While nothing is in reach it keeps its bolts: up to 2/2/3 icicles hang over the star, and they fly with its next bolt, each at another enemy, 70/100/100% as hard.'},
  fullmoon:{name:'Full moon',tag:'timed',col:'#dfe8ff',cd:[24,20,16],
    text:'Every 24/20/16 s three lances fall at once, on the three toughest in reach.'},
  burst:{name:'Moonburst',tag:'trick',col:'#f2f6ff',v:{dmg:[100,150,200]},
    text:'When a lance kills, the light bursts: 100/150/200 magic to everything within 70.'},
  thunder:{name:'Thunderhead',tag:'timed',col:'#c9a6ff',cd:[19,16,13],v:{n:[3,4,5]},
    text:'Every 19/16/13 s the storm cloud drifts over the thickest crowd and drops 3/4/5 bolts there, 70 each.'},
  chain:{name:'Chain lightning',tag:'attack',col:'#d8c2ff',v:{n:[1,2,3]},
    text:'Her hex leaps on to 1/2/3 more enemies within 90: 50% to the first, 25% to the next.'},
  toads:{name:'Toad rain',tag:'timed',col:'#7dff7a',cd:[22,19,16],v:{s:[3,4,5]},
    text:'Every 22/19/16 s she tips her cauldron: everything on foot within 70 is a toad for 3/4/5 s (bosses are only slowed). Toads take 25% more.'},
  cat:{name:'The great cat',tag:'timed',col:'#ffe066',cd:[26,23,20],v:{life:[8,10,12],dmg:[40,60,80]},
    text:'Every 26/23/20 s she calls her cat, grown as big as a pony, onto the road for 8/10/12 s. It pounces from enemy to enemy, 40/60/80 a swipe.'},
  lender:{name:'Moneylender',tag:'trick',col:'#ffd23a',v:{g:[150,250,350]},
    text:'A Borrow button: take 150/250/350 gold at once, once a battle. The next three purses each pay back a third of it, plus 20%.'},
  stall:{name:'Market stall',tag:'support',col:'#ffd23a',v:{k:[.08,.12,.16]},
    text:'Every build, upgrade, ability and repair within 160 gives back 8/12/16% of its price.'},
  streak:{name:'Golden streak',tag:'trick',col:'#ffd23a',v:{k:[.25,.35,.5]},
    text:'Each clean wave in a row adds 25/35/50% of the purse on top of it, up to three times the purse.'},
  insure:{name:'Insurance',tag:'support',col:'#ffe08a',v:{k:[.3,.45,.6]},
    text:'When a tower falls, 30/45/60% of what it cost comes back, and the first fall each battle does not break the streak.'},
  signal:{name:'Signal fire',tag:'timed',col:'#ffb04a',cd:[24,21,18],
    text:'Every 24/21/18 s the beacon flares: every tower in its light reloads twice as fast for 3 s.'},
  flare:{name:'Flare',tag:'timed',col:'#ffcf6a',cd:[15,13,11],v:{dmg:[50,75,100]},
    text:'Every 15/13/11 s it throws a flare onto the thickest crowd in its light: 50/75/100 fire within 60, and flyers in it are dazzled, 40% slower for 2 s.'},
  rhythm:{name:'Killing rhythm',tag:'attack',col:'#ffd23a',v:{m:[2.5,2.75,3]},
    text:'Criticals in earshot hit 2.5/2.75/3 times as hard (now 2).'},
  dread:{name:'Dread drums',tag:'trick',col:'#b07ad9',v:{slow:[.08,.12,.16],soft:[.1,.15,.2]},
    text:'Enemies in earshot walk 8/12/16% slower and hit towers, men and heroes 10/15/20% softer.'},
  ibar:{name:'Iron bar',tag:'simple',col:'#9aa3b2',v:{s:[.8,1.1,1.5]},
    text:'Each payer waits 0.8/1.1/1.5 s at the bar (now 0.5).'},
  skytoll:{name:'Sky toll',tag:'trick',col:'#ffd23a',v:{k:[.5,.75,1],s:[1,1.5,2]},
    text:'Flyers over the gate pay 50/75/100% of a toll and are 30% slower for 1/1.5/2 s.'},
  wanted:{name:'Wanted!',tag:'timed',col:'#ffd23a',cd:[18,15,13],v:{m:[3,4,5]},
    text:'Every 18/15/13 s it posts the toughest enemy in reach: if it dies within 10 s it pays 3/4/5 times.'},
  bcrown:{name:'Price on a crown',tag:'trick',col:'#ffcf3a',v:{g:[100,200,300],slow:[.1,.15,.2]},
    text:'A boss that dies in reach pays 100/200/300 more gold, and bosses in reach are 10/15/20% slower.'}
};
const AB_TAG={timed:'Timed',attack:'Attack',support:'Support',trick:'New trick',simple:'Simply stronger'};
const abV=(id,k,r)=>AB[id].v[k][clamp(r,1,3)-1];
/* how often each went off (the tests read it) */
const AB_STAT={};const abN=id=>{AB_STAT[id]=(AB_STAT[id]||0)+1};

/* ---------- a tower's abilities ---------- */
const AB_KINDS=['bastion','muster','roost','gallery','kiln','flail','well','loom','farm','drum','gate'];
const abKey=t=>t&&!t.dead&&!t.hero&&t.lvl>=3&&t.def&&!t.def.temp&&AB_KINDS.includes(t.type)?t.type+'.'+(t.br||'a'):null;
function abOf(t){const k=abKey(t);if(!k)return null;if(!t.ab||t.ab.k!==k)t.ab={k,ids:AB_FORMS[k].slice(),r:[0,0],c:[0,0],s:[{},{}],fx:[0,0]};return t.ab}
/* the rank of ability id on t (0: not bought) */
function abR(t,id){const A=t&&t.ab;if(!A||t.dead)return 0;const i=A.ids.indexOf(id);return i<0?0:A.r[i]}
const abCan3=t=>!!t.crown;
/* inside the battle's own step: a player's call made outside it becomes an order (0500-beats.js), and is carried out there */
const abSim=()=>!(typeof SIM!=='undefined'&&SIM.on&&G.mode==='play'&&!SIM.in&&!SIM.ap);
/* the ability's damage: the Crown's 20% and whatever else lifts the tower (the hero's Rallying cry, a drum's critical) */
const abDmg=(t,v)=>v*(t.crown?CROWN.dmg:1)*rally(t.x,t.y);
const abFoe=e=>e&&!e.dead&&!e.pre&&!e.thru&&!e.under&&!e.hid&&!e.dk&&!(e.riseT>0);
const abGround=e=>abFoe(e)&&!e.def.fly;
/* slow by k for at least s seconds, without stretching a stronger slow that is running out */
function abSlow(e,k,s){if(e.slowT>.3){e.slowF=Math.max(e.slowF,k);e.slowT=Math.max(e.slowT,s)}else{e.slowF=k;e.slowT=Math.max(e.slowT,s)}}
/* the thickest crowd within R of (x,y): the enemy with the most others within r of it (ties: the one farther along) */
function abCrowd(x,y,R,air,ground,r){r=r||60;const r2=r*r,R2=R*R;let best=null,bn=-1;
  for(const e of G.enemies){if(!abFoe(e)||(e.def.fly?!air:!ground)||d2(e.x,e.y,x,y)>R2)continue;let n=e.def.boss?2:0;for(const o of G.enemies)if(o!==e&&abFoe(o)&&(o.def.fly?air:ground)&&d2(o.x,o.y,e.x,e.y)<r2)n++;
    n+=e.d/(e.path.len||1)*.5;if(n>bn){bn=n;best=e}}return best}
function abTough(x,y,R,air,skip){let best=null,bh=0;for(const e of G.enemies){if(!abFoe(e)||(e.def.fly&&!air)||(skip&&skip.includes(e))||d2(e.x,e.y,x,y)>R*R)continue;if(e.hp>bh){bh=e.hp;best=e}}return best}
/* where a walker will be in s seconds */
function abLead(e,s,o){o=o||{};if(!e.def.fly&&e.state==='walk'&&!(e.stunT>0)&&e.path){pathAt(e.path,Math.min(e.path.len-LEAK,e.d+(e.v||0)*s),TMP);o.x=TMP.x-TMP.ty*(e.off||0);o.y=TMP.y+TMP.tx*(e.off||0)}else{o.x=e.x;o.y=e.y}return o}
const abTop=t=>t.def.top[t.lvl-1];
/* a passive one did something: its piece reacts (no count) */
function abPing(t,id){const A=t&&t.ab;if(!A)return;const i=A.ids.indexOf(id);if(i>=0&&A.fx[i]<.5){A.fx[i]=1;t._shotAt=G.time}}
function abUsed(t,i){const A=t.ab;if(!A||i<0)return;A.fx[i]=1;t._shotAt=G.time;abN(A.ids[i])}

/* ---------- buying ---------- */
function abBuy(t,i){const A=abOf(t);if(!A||t.buildT<1||(i!==0&&i!==1))return false;const r=A.r[i];if(r>=3||(r>=2&&!abCan3(t)))return false;const c=abPrice(t,r,i);if(G.gold<c)return false;
  G.gold-=c;t.spent+=c;A.r[i]=r+1;const id=A.ids[i],a=AB[id];if(r===0&&a.cd)A.c[i]=.4;if(AB_BUY[id])AB_BUY[id](t,A.s[i],r+1);
  t.pop=1;SFX.upgrade();SFX.chime(r);fx({k:'ring',x:t.x,y:t.y-4,r0:10,r1:74,life:.55,col:'255,224,138',lw:5});
  for(let k=0;k<16;k++)part(t.x+rand(-22,22),t.y-rand(0,abTop(t)),rand(-30,30),rand(-90,-30),rand(.5,1),rand(3,5),a.col,'star');
  text(a.name+' '+AB_ROM[r],t.x,t.y-abTop(t)-22,'#ffe08a',18);
  return true}
/* what buying a rank does at once */
const AB_BUY={
  fourth(t,S,r){if(!t._abOwn){t.def=Object.assign({},t.def);t._abOwn=1}const D=t.def,b=TOWERS.muster;
    D.troops=b.troops.slice();D.troops[2]=4;D.thp=b.thp.slice();if(r>=2)D.thp[2]=Math.round(b.thp[2]*1.2);D.tdmg=b.tdmg.slice();if(r>=3)D.tdmg[2]=Math.round(b.tdmg[2]*1.2);musterTroops(t)},
  hawk2(t,S){const q=t.q;if(!q.hk2)q.hk2={x:t.x+(DEAD?31:-31),y:t.y-114,out:false,prey:null,cd:1.2,dive:0,face:DEAD?1:-1}},
  overload(t,S,r){}
};
/* the Counting house's loan: once a battle; the next three purses each pay back a third, plus a fifth */
function abBorrow(t){if(!t||t.dead||G.abLoan)return false;const r=abR(t,'lender');if(!r)return false;const g=abV('lender','g',r);
  G.gold+=g;G.abLoan={n:3,each:Math.round(g*1.2/3),tw:t};SFX.coin();SFX.upgrade();text('+'+g,t.x,t.y-abTop(t)-20,'#ffe08a',22);abUsed(t,t.ab.ids.indexOf('lender'));
  for(let k=0;k<14;k++)part(t.x+rand(-14,14),t.y-abTop(t)*.6,rand(-80,80),rand(-200,-110),rand(.5,.8),3.4,'#f4c542','coin');return true}

/* ---------- the Crown, the key to rank III: it keeps its damage, reach and health ---------- */
crownStat=function(t,k,v){if(k==='dmg')return v*CROWN.dmg;if(k==='range')return v*CROWN.range;return v};
for(const k in CROWN_TEXT)CROWN_TEXT[k]={a:'Its abilities can reach rank III.',b:'Its abilities can reach rank III.'};

/* ---------- the field's things: G.abx ---------- */
function abReset(){if(typeof ANS!=='undefined')ANS.abAt=-999;G.abx=[];G.abLoan=null;G.abStreak=0;G.abIns=false;G.abW=G.wave;G.abDread=[];G.abPend=[]}
{const s0=setupLevel;setupLevel=function(){const r=s0.apply(this,arguments);abReset();return r}}
abReset();
const abAdd=o=>{G.abx.push(o);return o};

/* ---------- each tower's turn: haste before, the abilities after ---------- */
let AB_T=null;
{const u0=updTower;updTower=function(t,dt){
    const A=t.ab&&t.ab.k?t.ab:null;
    if(t.abH&&t.buildT>=1&&!(t.frozT>0)&&!(t.dazeT>0)&&!(t.fixT>0)){const h=abHaste(t);if(h)t.cd-=dt*h}
    if(!A)return u0.apply(this,arguments);
    const np=G.projs.length,nf=G.fx.length,cd0=t.cd,sp0=t.sp;AB_T=t;let r;try{r=u0.apply(this,arguments)}finally{AB_T=null}
    if(t.dead||t.buildT<1||t.lvl<3||!abKey(t))return r;
    for(let i=0;i<2;i++){if(A.fx[i]>0)A.fx[i]=Math.max(0,A.fx[i]-dt*1.5)}
    if(t.frozT>0||t.dazeT>0||t.fixT>0)return r;
    const ctx={np,nf,cd0,sp0};
    for(let i=0;i<2;i++){const rk=A.r[i];if(!rk)continue;const id=A.ids[i],a=AB[id],S=A.s[i];
      if(a.cd){A.c[i]=Math.min(1,A.c[i]+dt/a.cd[rk-1]);if(A.c[i]>=1&&AB_FIRE[id]&&AB_FIRE[id](t,S,rk,i)){A.c[i]=0;abUsed(t,i)}}
      if(AB_TICK[id])AB_TICK[id](t,S,rk,dt,ctx,i)}
    return r}}
/* extra reload a second: the Storm bell, the Signal fire, the Overload */
function abHaste(t){const h=t.abH;if(!h)return 0;let k=0;for(const key in h){if(h[key].until>G.time)k+=h[key].k;else delete h[key]}if(!k)t.abH=null;return k}
function abHasten(t,key,k,until){const h=t.abH||(t.abH={});if(!h[key]||h[key].until<until||h[key].k<k)h[key]={k,until}}

/* ---------- the timed powers: true when they went off (false: armed, waiting for something to do) ---------- */
const AB_FIRE={
  rod(t,S,r){const R=170,top=abTop(t);let e=null,bd=R*R;for(const o of G.enemies){if(!abFoe(o))continue;const d=d2(o.x,o.y,t.x,t.y);if(d<bd){bd=d;e=o}}if(!e)return false;
    const hit=[],n=abV('rod','n',r),dmg=abDmg(t,abV('rod','dmg',r));let lx=t.x,ly=t.y-top-14;
    while(e&&hit.length<n){hit.push(e);boltArc(lx,ly,e.x,aimY(e));boltArc(lx,ly,e.x,aimY(e));hurt(e,dmg,'magic',0,'zap');fx({k:'flash',x:e.x,y:aimY(e),r:18,life:.14,cool:true});lx=e.x;ly=aimY(e);
      let nx=null,nd=110*110;for(const o of G.enemies){if(!abFoe(o)||hit.includes(o))continue;const d=d2(o.x,o.y,lx,ly);if(d<nd){nd=d;nx=o}}e=nx}
    SFX.zap();if(!G.demo)G.shake=Math.max(G.shake,.12);fx({k:'flash',x:t.x,y:t.y-top-14,r:26,life:.16,cool:true});return true},
  banner(t,S,r){const R=150;let n=0;
    for(const e of G.enemies){if(!abGround(e)||e.def.boss||e.def.sap||e.tower===t||d2(e.x,e.y,t.x,t.y)>R*R)continue;
      if(e.def.ranged&&!e.tower){e.abTt={tw:t,until:G.time+3};n++;continue}
      const fi=t.slots.indexOf(null);if(fi<0)continue;const a=t.plot.anchors.find(q=>q.path===e.path);if(!a)continue;
      if(e.tower){if(e.slot>=0&&e.tower.slots)e.tower.slots[e.slot]=null}e.tower=t;e.slot=fi;t.slots[fi]=e;e.anchor=a;e.state='engage';e.abTt={tw:t,until:G.time+3};n++;
      abAdd({k:'pull',x0:e.x,y0:aimY(e),e,tw:t,life:.6,max:.6})}
    if(!n)return false;SFX.horn();fx({k:'ring',x:t.x,y:t.y-4,r0:20,r1:R,life:.6,col:'232,87,75',lw:5});text('To me!',t.x,t.y-abTop(t)-20,'#ff9b8c',18);return true},
  deadeye(t,S,r){if(S.aim)return false;const R=reach(t),e=abTough(t.x,t.y,R,true);if(!e)return false;S.aim={e,T:.8};abAdd({k:'sight',tw:t,e,life:.8,max:.8});SFX.play('whoosh',t.x,{rate:.6,vol:.5});return true},
  arain(t,S,r){const R=reach(t),c=abCrowd(t.x,t.y,R,true,true,70);if(!c)return false;const crowd=G.enemies.filter(o=>abFoe(o)&&d2(o.x,o.y,c.x,c.y)<75*75),n=abV('arain','n',r),oy=t.y-abTop(t)+20,dmg=abDmg(t,22);
    for(let i=0;i<n;i++){const g=crowd[i%crowd.length],x0=t.x+rand(-30,30);G.projs.push({k:'arrow',x0,y0:oy,x1:g.x+rand(-6,6),y1:aimY(g),tgt:g,dmg,crit:false,quiet:true,burn:false,t:-i*.045,dur:.75+rand(0,.15),h:150,x:x0,y:oy,px:x0,py:oy})}
    SFX.shot('roost',t.x);SFX.shot('gallery',t.x);text('Arrow rain',c.x,c.y-50,'#ffe08a',16);return true},
  drocket(t,S,r){const R=reach(t),c=abCrowd(t.x,t.y,R,false,true,80);if(!c)return false;const p=abLead(c,1.1),top=abTop(t),x0=t.x+(t.q.face||1)*-16,y0=t.y-top+8;
    abAdd({k:'drk',x0,y0,x1:p.x,y1:p.y,x:x0,y:y0,px:x0,py:y0,t:0,dur:1.1,h:170,dmg:abDmg(t,abV('drocket','dmg',r))});SFX.shot('gallery',t.x);SFX.play('whoosh',t.x,{rate:.5,vol:.9});
    for(let i=0;i<10;i++)part(x0,y0,rand(-40,40),rand(-20,30),rand(.5,1),rand(7,12),'rgba(120,115,125,.6)','smoke');return true},
  seeker(t,S,r){const e=abFirst();if(!e)return false;const top=abTop(t),x0=t.x+(t.q.face||1)*14,y0=t.y-top+4;
    abAdd({k:'seek',x:x0,y:y0,px:x0,py:y0,a:-Math.PI/2+(t.q.face||1)*.5,v:200,e,life:9,dmg:abDmg(t,abV('seeker','dmg',r)),tw:t});SFX.play('whoosh',t.x,{rate:1.4,vol:.8});SFX.shot('gallery',t.x);return true},
  skewer(t,S,r){if(S.wait>0)return false;const R=reach(t),e=abTough(t.x,t.y,R,true);if(!e)return false;const top=abTop(t),oy=t.y-top+16,a=Math.atan2(aimY(e)-oy,e.x-t.x),L=R+70;
    t.aim=a;abAdd({k:'skew',x0:t.x+Math.cos(a)*26,y0:oy+Math.sin(a)*14,a,L,d:0,hit:new Set(),pin:abV('skewer','pin',r),dmg:abDmg(t,100),x:t.x,y:oy});SFX.shot('ballista',t.x);G.shake=Math.max(G.shake,.1);
    const o=abSib(t,'xbolt');if(o)o.wait=1.5;return true},
  xbolt(t,S,r){if(S.wait>0)return false;const R=reach(t),c=abCrowd(t.x,t.y,R,true,true,70);if(!c)return false;const p=abLead(c,.9),top=abTop(t),oy=t.y-top+16;
    abAdd({k:'xb',x0:t.x,y0:oy,x1:p.x,y1:c.def.fly?aimY(c):p.y,x:t.x,y:oy,px:t.x,py:oy,t:0,dur:.9,h:60,dmg:abDmg(t,abV('xbolt','dmg',r))});SFX.shot('ballista',t.x);
    const o=abSib(t,'skewer');if(o)o.wait=1.5;return true},
  cluster(t,S,r){const R=reach(t),c=abCrowd(t.x,t.y,R,false,true,70);if(!c)return false;const n=abV('cluster','n',r),h=[34,40,46][2],mx=t.x,my=t.y-h-16,p=abLead(c,.9);
    for(let i=0;i<n;i++){const a=i/n*TAU+rand(-.4,.4),s=i?rand(25,60):0,x1=p.x+Math.cos(a)*s,y1=p.y+Math.sin(a)*s*.6;
      G.projs.push({k:'bomb',x0:mx,y0:my,x1,y1,dmg:abDmg(t,60),r:50,fire:true,scorch:false,stun:0,slowK:false,flife:3,t:-i*.12,dur:.9+i*.04,h:120,x:mx,y:my,px:mx,py:my})}
    SFX.shot('kiln',t.x);for(let i=0;i<10;i++)part(mx,my,rand(-60,60),rand(-80,-10),rand(.4,.8),rand(6,11),'rgba(90,85,95,.7)','smoke');return true},
  fwall(t,S,r){const R=reach(t),c=abCrowd(t.x,t.y,R,false,true,70);if(!c||!c.path)return false;let lead=c;for(const o of G.enemies)if(abGround(o)&&o.path===c.path&&d2(o.x,o.y,c.x,c.y)<90*90&&o.d>lead.d)lead=o;
    pathAt(lead.path,Math.min(lead.path.len-LEAK-10,lead.d+45),TMP);const x=TMP.x,y=TMP.y,nx=-TMP.ty,ny=TMP.tx;
    abAdd({k:'fwall',x,y,nx,ny,half:38,life:4,max:4,tick:0,dps:abV('fwall','dps',r)*(t.crown?CROWN.dmg:1),seed:rand(99)});SFX.shot('kiln',t.x);SFX.play('whoosh',x,{rate:.7,vol:.7});text('Wall of fire',x,y-40,'#ffb347',16);return true},
  webs(t,S,r){const R=reach(t),pts=[];for(const p of G.L.P){if(p.thin||p.lava)continue;const a=p.pts;for(let i=0;i<a.length;i+=3){const q=a[i];if(d2(q[0],q[1],t.x,t.y)<R*R*.8)pts.push({x:q[0],y:q[1],d:i*STEP,p})}}
    if(!pts.length||!G.enemies.some(e=>abGround(e)&&d2(e.x,e.y,t.x,t.y)<(R+160)*(R+160)))return false;
    /* the three: where the enemies in reach are walking to, spread at least 70 apart */
    const want=[];for(const e of G.enemies){if(!abGround(e)||d2(e.x,e.y,t.x,t.y)>(R+160)*(R+160))continue;abLead(e,1.4,TMP3);want.push([TMP3.x,TMP3.y])}
    pts.sort((u,w)=>{const su=want.reduce((m,q)=>Math.min(m,d2(q[0],q[1],u.x,u.y)),1e12),sw=want.reduce((m,q)=>Math.min(m,d2(q[0],q[1],w.x,w.y)),1e12);return su-sw});
    const pick3=[];for(const q of pts){if(pick3.every(o=>d2(o.x,o.y,q.x,q.y)>70*70))pick3.push(q);if(pick3.length>=3)break}
    const m=fowlMouth(t.q.naim==null?-Math.PI/2:t.q.naim,TMP3),x0=t.x+m.x,y0=t.y+m.y,life=abV('webs','life',r);
    pick3.forEach((q,i)=>abAdd({k:'web',x:q.x,y:q.y,r:34,life:life+.6+i*.15,max:life+.6+i*.15,land:.5+i*.15,land0:.5+i*.15,x0,y0,seed:rand(99),slow:.4}));SFX.shot('hook',t.x);return true},
  bweb(t,S,r){const R=reach(t)*1.1,c=abCrowd(t.x,t.y,R,false,true,60);if(!c)return false;const p=abLead(c,.6),m=fowlMouth(t.q.naim==null?-Math.PI/2:t.q.naim,TMP3),life=abV('bweb','life',r);
    abAdd({k:'bweb',x:p.x,y:p.y,r:42,life:life+.5,max:life+.5,land:.5,land0:.5,x0:t.x+m.x,y0:t.y+m.y,seed:rand(99),tick:0,dps:abV('bweb','dps',r)*(t.crown?CROWN.dmg:1)});SFX.shot('hook',t.x);return true},
  slide(t,S,r){const R0=TS(t,'range'),R1=290;const far=G.enemies.filter(e=>abGround(e)&&d2(e.x,e.y,t.x,t.y)>R0*R0*.8&&d2(e.x,e.y,t.x,t.y)<R1*R1);if(!far.length)return false;
    far.sort((a,b)=>b.d/b.path.len-a.d/a.path.len);const n=abV('slide','n',r),top=abTop(t),used=[];
    for(let i=0;i<n;i++){const e=far[i%far.length],p=abLead(e,.9+i*.08),dx=used.length&&used.includes(e)?rand(-30,30):0;used.push(e);
      abAdd({k:'rock',x0:t.x+rand(-14,14),y0:t.y-top+10,x1:p.x+dx,y1:p.y+(dx?rand(-12,12):0),x:t.x,y:t.y-top,px:t.x,py:t.y-top,t:-i*.12,dur:.9+i*.05,h:140,rot:rand(TAU),dmg:abDmg(t,90)})}
    SFX.thump();G.shake=Math.max(G.shake,.15);return true},
  overload(t,S,r){const R=TS(t,'range');if(!G.enemies.some(e=>abGround(e)&&d2(e.x,e.y,t.x,t.y-4)<R*R))return false;const d=abV('overload','dur',r);abHasten(t,'over',.75,G.time+d);t.cd=Math.min(t.cd,.05);S.until=G.time+d;
    text('Overload',t.x,t.y-abTop(t)-20,'#ffb347',18);SFX.play('whoosh',t.x,{rate:.4,vol:.8});for(let i=0;i<14;i++)part(t.x+rand(-20,20),t.y-abTop(t)*.7,rand(-40,40),rand(-90,-40),rand(.6,1.1),rand(7,12),'rgba(230,230,235,.6)','smoke');return true},
  bliz(t,S,r){const R=reach(t),c=abCrowd(t.x,t.y,R,true,true,60);if(!c)return false;
    abAdd({k:'bliz',x:c.x,y:c.def.fly?c.y+0:c.y,r:60,life:4.4,max:4.4,tick:0,dps:abV('bliz','dps',r)*(t.crown?CROWN.dmg:1),seed:rand(99)});SFX.freeze();return true},
  fullmoon(t,S,r){const R=reach(t),got=[];for(let k=0;k<3;k++){const e=abTough(t.x,t.y,R,true,got);if(!e)break;got.push(e)}if(!got.length)return false;
    got.forEach((e,k)=>abAdd({k:'lancefall',e,tw:t,t:-k*.18}));text('Full moon',t.x,t.y-abTop(t)-22,'#e6eeff',18);return true},
  thunder(t,S,r){const R=reach(t),c=abCrowd(t.x,t.y,R,true,true,60);if(!c)return false;const top=abTop(t);
    abAdd({k:'cloud',x:t.x,y:t.y-top-30,x0:t.x,y0:t.y-top-30,tx:c.x,ty:c.y,e:c,t:0,n:abV('thunder','n',r),drop:0,life:3.2,max:3.2,dmg:abDmg(t,70),seed:rand(99)});SFX.play('whoosh',t.x,{rate:.5,vol:.6});return true},
  toads(t,S,r){const q=t.q;if(q.gx==null)return false;const cx=q.gx,cy=q.gy,R=TS(t,'wr')||180;const c=(q.tgt&&abGround(q.tgt)&&d2(q.tgt.x,q.tgt.y,cx,cy)<R*R)?q.tgt:abCrowd(cx,cy,R,false,true,60);if(!c)return false;
    const s=abV('toads','s',r);let n=0;for(const e of G.enemies){if(!abGround(e)||d2(e.x,e.y,c.x,c.y)>70*70)continue;n++;
      if(e.def.boss){abSlow(e,.4,s);continue}e.stunT=Math.max(e.stunT,s);e.frozen=false;e.toadT=Math.max(e.toadT||0,s);e.abTd=G.time+s;if(e.tower&&e.slot>=0&&e.tower.slots){e.tower.slots[e.slot]=null;e.tower=null;e.slot=-1;e.state='walk'}}
    abAdd({k:'tdrop',x:c.x,y:c.y,x0:q.gx,y0:q.gy-(q.alt||80),life:.9,max:.9,seed:rand(99)});text(DEAD?'Rats!':'Toads!',c.x,c.y-50,'#b8ff9a',18);SFX.shatter();SFX.freeze();return n>0},
  cat(t,S,r){if(G.abx.some(o=>o.k==='cat'&&o.tw===t))return false;const q=t.q,cx=q.gx!=null?q.gx:t.x,cy=q.gy!=null?q.gy:t.y;let e=null,bd=260*260;
    for(const o of G.enemies){if(!abGround(o))continue;const d=d2(o.x,o.y,cx,cy);if(d<bd){bd=d;e=o}}if(!e)return false;
    abAdd({k:'cat',tw:t,x:cx,y:cy,face:e.x>=cx?1:-1,life:abV('cat','life',r),max:abV('cat','life',r),cd:.3,e:null,jump:null,swipe:0,dmg:abDmg(t,abV('cat','dmg',r)),pose:'land',seed:rand(99)});
    fx({k:'ring',x:cx,y:cy,r0:6,r1:60,life:.5,col:'255,224,102',lw:4});for(let i=0;i<16;i++)part(cx+rand(-20,20),cy-rand(0,30),rand(-50,50),rand(-60,-10),rand(.6,1),rand(7,12),'rgba(60,40,80,.6)','smoke');
    text('The great cat',cx,cy-60,'#ffe066',18);SFX.play('whoosh',cx,{rate:.8,vol:.8});return true},
  signal(t,S,r){const R=reach(t);if(!G.enemies.some(e=>abFoe(e)&&d2(e.x,e.y,t.x,t.y)<(R+80)*(R+80)))return false;let n=0;
    for(const o of G.towers){if(o===t||o.dead||o.buildT<1||d2(o.x,o.y,t.x,t.y)>R*R)continue;abHasten(o,'signal',1,G.time+3);o.abSig=G.time+3;n++}
    fx({k:'ring',x:t.x,y:t.y-4,r0:16,r1:R,life:.8,col:'255,176,74',lw:6});fx({k:'flash',x:t.x,y:t.y-abTop(t)-10,r:44,life:.3});text('Signal fire',t.x,t.y-abTop(t)-24,'#ffcf8a',18);SFX.horn();return true},
  flare(t,S,r){const R=reach(t),c=abCrowd(t.x,t.y,R,true,true,60);if(!c)return false;const top=abTop(t),p=abLead(c,.8);
    abAdd({k:'flare',x0:t.x+10,y0:t.y-top-6,x1:p.x,y1:c.def.fly?aimY(c):p.y,x:t.x,y:t.y-top,px:t.x,py:t.y-top,t:0,dur:.8,h:110,dmg:abDmg(t,abV('flare','dmg',r))});SFX.play('whoosh',t.x,{rate:1.6,vol:.6});return true},
  wanted(t,S,r){const R=TS(t,'brange')||175,e=abTough(t.x,t.y,R,true,G.enemies.filter(o=>o.abWt&&o.abWt.until>G.time));if(!e)return false;
    e.abWt={until:G.time+10,m:abV('wanted','m',r),tw:t};text('Wanted',e.x,aimY(e)-34,'#ffd23a',18);SFX.chime(2);return true}
};
/* the other ability of the same tower, if it is id */
function abSib(t,id){const A=t.ab;const i=A.ids.indexOf(id);return i>=0&&A.r[i]?A.s[i]:null}
/* the enemy nearest a gate, anywhere */
function abFirst(){let best=null,bl=1e12;for(const e of G.enemies){if(!abFoe(e)||!e.path)continue;const l=e.path.len-e.d;if(l<bl){bl=l;best=e}}return best}

/* ---------- every turn, after the tower's own ---------- */
const AB_TICK={
  /* the shockwave went off this turn: its t.sp jumped up */
  bell(t,S,r,dt,X){if(t.sp>X.sp0+1){const d=abV('bell','dur',r);let n=0;for(const o of G.towers){if(o===t||o.dead||o.buildT<1||d2(o.x,o.y,t.x,t.y)>160*160)continue;abHasten(o,'bell',.3,G.time+d);n++}
      abUsed(t,1);fx({k:'ring',x:t.x,y:t.y-abTop(t)*.6,r0:10,r1:160,life:.7,col:'255,210,122',lw:3});if(n)SFX.chime(1)}},
  deadeye(t,S,r,dt){const A=S.aim;if(!A)return;A.T-=dt;const e=A.e;if(!abFoe(e)||d2(e.x,e.y,t.x,t.y)>(reach(t)+40)*(reach(t)+40)){S.aim=null;const i=t.ab.ids.indexOf('deadeye');t.ab.c[i]=.85;return}
    t.aim=Math.atan2(aimY(e)-(t.y-abTop(t)),e.x-t.x);if(A.T>0)return;S.aim=null;
    const top=abTop(t),dmg=abDmg(t,abV('deadeye','dmg',r))*(e.def.boss?.5:1);abAdd({k:'tracer',x0:t.x,y0:t.y-top-8,x1:e.x,y1:aimY(e),life:.35,max:.35});
    hurt(e,dmg,'true',false,'shot');SFX.shot('ballista',t.x);SFX.ehit&&SFX.ehit(e);fx({k:'flash',x:e.x,y:aimY(e),r:30,life:.16});text(String(Math.round(dmg)),e.x,aimY(e)-24,'#ff8a7a',20);
    for(let i=0;i<8;i++)part(e.x,aimY(e),rand(-60,60),rand(-80,-10),rand(.3,.5),rand(2.5,4),'#fff','star')},
  hawk2(t,S,r,dt){const q=t.q;if(q.hk2)abHawk2(t,dt,reach(t));
    /* each hawk's stoop this turn (its dive is 1 the turn it strikes) tears more; a harried flyer is slower */
    for(const h of[q.hk,q.hk2]){if(!h)continue;if(h.dive===1&&h._ab!==G.time&&hawkOk(h.prey)){h._ab=G.time;abN('hawk2');abPing(t,'hawk2');hurt(h.prey,abDmg(t,abV('hawk2','dmg',r)),'phys')}if(hawkOk(h.prey)&&h.prey.def.fly&&h.prey.hawkT>0)abSlow(h.prey,.2,.3)}},
  cover(t,S,r,dt,X){const k=abV('cover','k',r);for(let i=X.np;i<G.projs.length;i++){const p=G.projs[i];if(p.k==='arrow'&&p.tgt&&!p.abCv&&abAttacking(p.tgt)){p.dmg*=1+k;p.abCv=1;abN('cover');abPing(t,'cover')}}},
  skewer(t,S,r,dt){if(S.wait>0)S.wait-=dt},xbolt(t,S,r,dt){if(S.wait>0)S.wait-=dt},
  holy(){},fourth(){},poison(){},hmark(){},barbs(){},
  lava(t,S,r,dt,X){const d=abV('lava','dur',r);for(let i=X.nf;i<G.fx.length;i++){const f=G.fx[i];if(f.k==='quake'&&f.hot&&!f.abLv){f.abLv=1;abN('lava');abPing(t,'lava');f.hotFor+=d;f.life+=d;if(f.max!=null)f.max+=d}}},
  /* a bite of its own (not the aftershock): t.cd was set again this turn */
  after(t,S,r,dt,X){if(t.cd>X.cd0+.05&&!(t.q.again>0)){abN('after');abPing(t,'after');const k=abV('after','k',r);t.q.again=.8;t.q.o={dmg:TS(t,'dmg')*(1+.15*perk('k1'))*rally(t.x,t.y)*k,stun:TS(t,'stun'),burn:TS(t,'burn'),len:TS(t,'len')*.85}}},
  overload(t,S,r,dt){if(S.until>G.time&&rand()<dt*10)part(t.x+rand(-14,14),t.y-abTop(t)*.75,rand(-20,20),rand(-70,-30),rand(.5,.9),rand(6,10),'rgba(235,235,240,.55)','smoke')},
  /* nothing in reach: a bolt is kept instead of loosed (one a reload); the turn it looses again, the kept ones go with it */
  store(t,S,r,dt,X){const n=abV('store','n',r);S.n=S.n||0;const q=t.q;q.abStM=n;q.abStN=S.n;
    let mine=null;for(let i=X.np;i<G.projs.length;i++){const p=G.projs[i];if(p.k==='bolt'&&Math.abs(p.x0-t.x)<2){mine=p;break}}
    if(mine&&S.n>0){const used=[mine.tgt],R=reach(t),k=abV('store','k',r);for(let j=0;j<S.n;j++){const g=findTarget(t.x,t.y,R,true,true,0,used,t)||mine.tgt;used.push(g);
        G.projs.push(Object.assign({},mine,{tgt:g,x1:g.x,y1:aimY(g),dmg:mine.dmg*k,t:-(j+1)*.09,x:mine.x0,y:mine.y0,px:mine.x0,py:mine.y0}))}
      S.n=0;q.abStN=0;q.abStGo=G.time;abUsed(t,t.ab.ids.indexOf('store'));SFX.shatter();return}
    if(S.n<n&&t.cd<=0&&!findTarget(t.x,t.y,reach(t),true,true,0,null,t)){S.n++;q.abStN=S.n;q.abStAt=G.time;t.cd=TS(t,'rate');SFX.freeze();fx({k:'ring',x:t.x,y:t.y-abTop(t)+22,r0:6,r1:34,life:.35,col:'190,235,255',lw:3});for(let k=0;k<6;k++)part(t.x+rand(-20,20),t.y-abTop(t)+22+rand(-6,6),rand(-20,20),rand(-40,-10),rand(.4,.7),rand(2,3.4),'#dff6ff','star')}},
  burst(){},chain(){},
  stall(t,S,r){},streak(){},insure(){},lender(){},rhythm(){},
  dread(t,S,r){G.abDread.push(t)},
  bcrown(t,S,r){const R=TS(t,'brange')||175,k=abV('bcrown','slow',r);for(const e of G.enemies)if(e.def.boss&&abFoe(e)&&d2(e.x,e.y,t.x,t.y)<R*R)abSlow(e,k,.3)},
  ibar(t,S,r){const R=TS(t,'range'),s=abV('ibar','s',r);for(const e of G.enemies){if(e.dead||e.def.fly||!(e.paid&&e.paid[t.id])||(e.abBar&&e.abBar[t.id])||d2(e.x,e.y,t.x,t.y)>R*R*1.4)continue;(e.abBar||(e.abBar={}))[t.id]=1;if(e.payT>0){e.payT=Math.max(e.payT,s);abN('ibar');abPing(t,'ibar')}}},
  skytoll(t,S,r){const k=abV('skytoll','k',r),s=abV('skytoll','s',r),mul=TS(t,'toll');for(const e of G.enemies){if(!abFoe(e)||!e.def.fly||(e.abSky&&e.abSky[t.id])||d2(e.x,e.y,t.x,t.y)>48*48)continue;(e.abSky||(e.abSky={}))[t.id]=1;
      const n=Math.max(1,Math.round((typeof tollOf==='function'?tollOf(e,mul):(e.def.toll||1)*mul)*k));G.gold+=n;t.earned+=n;t.tollAcc+=n;abSlow(e,.3,s);t.fire=1;abUsed(t,t.ab.ids.indexOf('skytoll'));
      for(let i=0;i<3;i++)part(e.x,aimY(e)-6,rand(-30,30),rand(-130,-80),.6,3,'#f4c542','coin');SFX.coin()}}
};
/* attacking a tower, one of the men or a hero */
const abAttacking=e=>e&&!e.dead&&e.tower&&(e.state==='attack'||e.state==='engage');

/* ---------- the second hawk: as the first (hawkTick), from the other eave, after other prey when there is any ---------- */
function abHawk2(t,dt,R){const q=t.q,h=q.hk2,one=q.hk&&q.hk.prey;h.cd-=dt;if(h.dive>0)h.dive=Math.max(0,h.dive-dt*3);
  let p=h.prey;if(!hawkOk(p)||d2(p.x,p.y,t.x,t.y)>(R+30)*(R+30)||(p===one&&G.enemies.some(e=>e!==one&&hawkOk(e)&&d2(e.x,e.y,t.x,t.y)<R*R))){
    let best=null,bd=-1e9;for(const e of G.enemies){if(!hawkOk(e)||e===one||d2(e.x,e.y,t.x,t.y)>R*R)continue;const s=(e.def.fly?1e6:0)+e.d;if(s>bd){bd=s;best=e}}p=h.prey=best||(hawkOk(one)?one:null)}
  const hx=t.x+(DEAD?31:-31),hy=t.y-114;let gx,gy;if(p){const a=G.time*2.3+t.ph+2;gx=p.x+Math.cos(a)*22;gy=aimY(p)-30+Math.sin(a*1.4)*6;h.out=true}else{gx=hx;gy=hy}
  if(!h.out){h.x=gx;h.y=gy;return}
  const dx=gx-h.x,dy=gy-h.y,l=Math.hypot(dx,dy),s=HAWK.speed*dt;if(Math.abs(dx)>2)h.face=dx>0?1:-1;
  if(l<=s){h.x=gx;h.y=gy;if(!p){h.out=false;h.face=DEAD?1:-1}}else{h.x+=dx/l*s;h.y+=dy/l*s}
  if(p&&l<46&&h.cd<=0){h.cd=HAWK.rate;h.dive=1;h.face=p.x>=h.x?1:-1;hurt(p,HAWK.dmg*(p.def.fly?HAWK.air:1)*rally(t.x,t.y),'phys');p.hawkT=HAWK.harry;
    for(let i=0;i<5;i++)part(p.x+rand(-8,8),aimY(p)-rand(0,10),rand(-50,50),rand(-60,-10),rand(.5,.9),rand(2.4,3.6),DEAD?pick(['#2a2228','#1c1820']):pick(['#7a5232','#efe2c4','#5e3e24']),'chunk');SFX.play('whoosh',p.x,{rate:1.5,vol:.6})}}
{const d0=drawHawks;drawHawks=function(c){d0(c);for(const t of G.towers){const h=t.q&&t.q.hk2;if(!h||!h.out||t.dead||!isHawkeye(t)||!abR(t,'hawk2'))continue;const dv=h.dive>0?Math.sin(Math.PI*(1-h.dive)):0;
    c.save();c.translate(h.x,h.y+dv*24);c.scale(1.3,1.3);tK_hdHawk(c,DEAD,0,0,h.face,true,dv>.2?-1:Math.sin(G.time*14+t.ph+1.3));c.restore()}abDrawAir(c)}}

/* ---------- hooks into the battle's own rules ---------- */
/* damage taken: a Hunter's mark, a toad of the Toad rain */
{const h0=hurt;hurt=function(e,amt,kind,q,how){if(e.abMk&&e.abMk.until>G.time)amt*=1+e.abMk.k;if(e.abTd>G.time&&e.toadT>0)amt*=1.25;
    if(AB_LT&&!e.dead){h0(e,amt,kind,q,how);if(e.dead)abBurst(AB_LT,e);return}return h0(e,amt,kind,q,how)}}
/* the Moonlance's own lance: a kill bursts (Moonburst) */
let AB_LT=null;
{const l0=lanceTick;lanceTick=function(t,dt){if(!abR(t,'burst'))return l0(t,dt);AB_LT=t;try{return l0(t,dt)}finally{AB_LT=null}}}
function abBurst(t,e){const r=abR(t,'burst');if(!r)return;const dmg=abDmg(t,abV('burst','dmg',r)),x=e.x,y=e.y;AB_LT=null;
  fx({k:'ring',x,y:y+2,r0:8,r1:70,life:.5,col:'230,240,255',lw:5});fx({k:'flash',x,y:aimY(e),r:50,life:.2,cool:true});SFX.shatter();
  for(const o of G.enemies){if(!abFoe(o)||d2(o.x,o.y,x,y)>70*70)continue;hurt(o,dmg,'magic',0,'zap')}
  for(let i=0;i<14;i++){const a=rand(TAU),s=rand(40,140);part(x,aimY(e),Math.cos(a)*s,Math.sin(a)*s*.6-30,rand(.3,.6),rand(2.5,4.5),pick(['#ffffff','#e6eeff','#bcd0ff']),'star')}abUsed(t,t.ab.ids.indexOf('burst'))}
/* blows on a tower, a man or a hero: Barbed walls strike back; Dread drums soften the blow */
{const t0=hurtTower;hurtTower=function(t,amt,src,kind){if(src&&!src.hero&&src.def&&!src.troop){const k=abDreadAt(src.x,src.y);if(k){amt*=1-k;abN('dread')}}
    const r=t0.call(this,t,amt,src,kind);if(src&&!src.hero&&!src.troop&&src.def&&!src.dead&&t&&t.ab&&!t.dead){const b=abR(t,'barbs');if(b){abN('barbs');abPing(t,'barbs');hurt(src,amt*abV('barbs','k',b),'phys',true,'thorns');if(rand()<.5)part(src.x,aimY(src),rand(-30,30),rand(-50,-10),.25,3,'#e6c76e','star')}}return r}}
function abDreadAt(x,y){let k=0,by=null;for(const d of G.abDread){if(d.dead)continue;const R=reach(d);if(d2(d.x,d.y,x,y)<R*R){const v=abV('dread','soft',abR(d,'dread'));if(v>k){k=v;by=d}}}if(by)abPing(by,'dread');return k}
/* thrown things: a skirmisher under the banner throws at the Bulwark; Dread drums soften what is thrown from their earshot */
{const j0=javelin;javelin=function(e,t){if(e.abTt&&e.abTt.until>G.time&&!e.abTt.tw.dead)t=e.abTt.tw;const n=G.projs.length;j0(e,t);const k=abDreadAt(e.x,e.y);if(k)for(let i=n;i<G.projs.length;i++)G.projs[i].dmg*=1-k}}
/* a knight's blow (atkT .3, set only when he swings): every fifth is a holy strike */
{const t0=updTroop;updTroop=function(u,dt){const a0=u.atkT;const r=t0(u,dt);
    if(u.kind==='knight'&&u.atkT===.3&&!(a0>=.29)){const h=u.home,rk=abR(h,'holy');if(rk){u.abN=(u.abN||0)+1;if(u.abN%5===0){const dmg=abDmg(h,abV('holy','dmg',rk));
      for(const e of G.enemies){if(!abFoe(e)||d2(e.x,e.y,u.x,u.y)>40*40)continue;hurt(e,dmg,'magic',0,'holy')}fx({k:'ring',x:u.x,y:u.y,r0:6,r1:44,life:.4,col:'255,233,168',lw:5});fx({k:'flash',x:u.x,y:u.y-22,r:30,life:.18});
      for(let i=0;i<8;i++)part(u.x+rand(-8,8),u.y-rand(10,34),rand(-40,40),rand(-80,-30),rand(.4,.7),rand(3,4.5),'#ffe9a8','star');SFX.chime(2);abUsed(h,h.ab.ids.indexOf('holy'))}}}return r}}
/* the rangers: poison on the arrow; a volley marks */
{const r0=rangerShoot;rangerShoot=function(u,tg,dmg,volley){const n=G.projs.length;r0(u,tg,dmg,volley);const h=u.home,p=G.projs[n];if(!p||!h||!h.ab)return;
    const ps=abR(h,'poison'),mk=volley?abR(h,'hmark'):0;if(ps||mk){if(ps){abN('poison');abPing(h,'poison')}if(mk){abN('hmark');abPing(h,'hmark')}p.abPs=ps?abV('poison','dps',ps)*(h.crown?CROWN.dmg:1):0;p.abMk=mk?abV('hmark','k',mk):0}}}
{const p0=updProj;updProj=function(p,dt){const r=p0(p,dt);if(!r&&(p.abPs||p.abMk)){const e=p.tgt;if(e&&!e.dead){if(p.abPs)e.abPs={dps:p.abPs,until:G.time+4};if(p.abMk){e.abMk={k:p.abMk,until:G.time+5};text('Marked',e.x,aimY(e)-26,'#ff8a7a',14)}}}return r}}
/* the Storm spire's hex leaps on */
{const x0=hexHit;hexHit=function(e,dmg,L,steps){const r=x0(e,dmg,L,steps);const n=L&&L.type==='loom'&&L.br!=='b'?abR(L,'chain'):0;if(!n)return r;
    const hit=[e];let lx=e.x,ly=aimY(e),k=.5;for(let j=0;j<n;j++){let best=null,bd=90*90;for(const o of G.enemies){if(!abFoe(o)||hit.includes(o))continue;const d=d2(o.x,o.y,lx,ly);if(d<bd){bd=d;best=o}}if(!best)break;
      abN('chain');abPing(L,'chain');hit.push(best);if(rand()<.5)boltArc(lx,ly,best.x,aimY(best));hurt(best,dmg*k,'magic',true,'zap');lx=best.x;ly=aimY(best);k=.25}
    return r}}
/* criticals in a War drum's earshot */
{const c0=critAt;critAt=function(x,y){const r=c0(x,y);if(r!==2)return r;let m=2;for(const d of G.towers){if(d.type!=='drum'||d.dead||d.br!=='b')continue;const k=abR(d,'rhythm');if(!k)continue;const R=reach(d);if(d2(d.x,d.y,x,y)<R*R&&abV('rhythm','m',k)>m){m=abV('rhythm','m',k);abPing(d,'rhythm')}}if(m>2)abN('rhythm');return m}}
/* Covering fire: a Volley Tower looks first for whatever is attacking something of yours */
{const f0=findTarget;findTarget=function(x,y,range,air,ground,minR,skip,own){if(own&&own.ab&&own.type==='roost'&&abR(own,'cover')){let best=null,bp=-1;const r2=range*range;
      for(const e of G.enemies){if(!abFoe(e)||!abAttacking(e)||(e.def.fly?!air:!ground)||(skip&&skip.includes(e))||d2(e.x,e.y,x,y)>r2)continue;const pr=e.d/(e.path.len||1);if(pr>bp){bp=pr;best=e}}
      if(best)return best}return f0.apply(this,arguments)}}
/* gold: Wanted! and Price on a crown */
{const k0=kill;kill=function(e,reward){if(e.dead)return k0(e,reward);const g0=G.gold;const r=k0(e,reward);if(!reward||G.demo)return r;const gg=G.gold-g0;let extra=0;
    if(e.abWt&&e.abWt.until>G.time){extra+=Math.round(gg*(e.abWt.m-1));text('Wanted x'+e.abWt.m,e.x,aimY(e)-40,'#ffd23a',20);if(!e.abWt.tw.dead)abUsed(e.abWt.tw,0)}
    if(e.def.boss)for(const t of G.towers){if(t.type!=='gate'||t.dead)continue;const k=abR(t,'bcrown');if(!k)continue;const R=TS(t,'brange')||175;if(d2(e.x,e.y,t.x,t.y)<R*R){extra+=abV('bcrown','g',k);abUsed(t,1);break}}
    if(extra>0){G.gold+=extra;text('+'+extra,e.x,aimY(e)-60,'#ffe08a',22);for(let i=0;i<10;i++)part(e.x+rand(-6,6),aimY(e),rand(-60,60),rand(-200,-110),rand(.5,.8),3.4,'#f4c542','coin');SFX.coin()}return r}}
/* Insurance: a fallen tower pays back part of its cost; the first fall of the battle keeps the wave clean */
{const d0=destroyTower;destroyTower=function(t){let k=0;if(!t.def.temp&&!G.demo)for(const o of G.towers){if(o===t||o.dead||o.type!=='farm')continue;const r=abR(o,'insure');if(r&&abV('insure','k',r)>k){k=abV('insure','k',r);abPing(o,'insure')}}
    const back=k?Math.round(t.spent*k):0,x=t.x,y=t.y-abTop(t);const r=d0(t);
    if(back){abN('insure');G.gold+=back;text('Insured +'+back,x,y-20,'#ffe08a',19);SFX.coin();if(!G.abIns){G.abIns=true;G.lostThis=false}}return r}}
/* the Market stall gives back part of a repair's price (builds, upgrades and abilities: abSpent below) */
{const r0=repairTower;repairTower=function(t){const c=repairCost(t),r=r0.apply(this,arguments);if(r===true&&abSim()){const k=abStall(t);if(k&&c>0){const b=Math.round(c*k);G.gold+=b;text('+'+b,t.x,t.y-abTop(t)-10,'#ffe08a',15)}}return r}}
function abStall(t){let k=0,by=null;for(const o of G.towers){if(o.type!=='farm'||o.dead||o.br==='b')continue;const r=abR(o,'stall');if(r&&d2(o.x,o.y,t.x,t.y)<160*160&&abV('stall','k',r)>k){k=abV('stall','k',r);by=o}}if(by)abPing(by,'stall');return k}

/* ---------- after the battle's step: the field's things, the waves' gold, the slow drums ---------- */
{const u0=update;update=function(dt){const r=u0(dt);if(G.mode==='play'||G.mode==='bench'||G.demo)abStep(dt);return r}}
function abStep(dt){if(!G.abx)abReset();
  /* the first level-3 tower a player stands: a word about the tiles beside the Crown (once) */
  if(!G.told.abil&&!G.demo&&!G.sandbox&&!G.ansRun&&Save.data&&Save.data.seen&&!Save.data.seen.abil){const t=G.towers.find(o=>abKey(o)&&o.buildT>=1);if(t){G.told.abil=1;Save.data.seen.abil=1;Save.store();
    UI.toast(towerIcon(t.type,3,56,t.br),'Abilities','A level-3 tower can now buy two abilities: tap it, and they are the tiles on either side of the Crown. Three ranks each; rank III is only for the crowned tower.','New')}}
  /* a wave began: the loan's payments, the Golden streak */
  if(G.wave!==G.abW){const w0=G.abW;G.abW=G.wave;if(G.wave>(w0==null?-1:w0)&&G.wave>=0)abWave()}
  /* the Market stall: what a tower cost more since last time (a build, an upgrade, an ability) */
  if(G.towers.some(t=>t.type==='farm'&&t.ab&&abR(t,'stall')))for(const t of G.towers){if(t.dead||t.hero)continue;if(t._abSp==null){t._abSp=t.buildT>=1&&!t.pop?t.spent:0}
    if(t.spent>t._abSp){const k=abStall(t),d=t.spent-t._abSp;t._abSp=t.spent;if(k&&!G.demo){const b=Math.round(d*k);if(b>0){abN('stall');G.gold+=b;text('+'+b,t.x,t.y-abTop(t)-4,'#ffe08a',14)}}}}
  else for(const t of G.towers)t._abSp=t.spent;
  /* poison, and the Dread drums' slow */
  for(const e of G.enemies){if(e.dead)continue;const P=e.abPs;if(P){if(P.until<=G.time)e.abPs=null;else{hurt(e,P.dps*dt,'true',true,'poison');if(rand()<dt*5)part(e.x+rand(-6,6),aimY(e)-rand(0,8),rand(-8,8),rand(-30,-12),rand(.4,.7),rand(2.5,3.5),'#8fdc5a','dot')}}}
  if(G.abDread.length){for(const e of G.enemies){if(!abFoe(e))continue;let k=0;for(const d of G.abDread){if(d.dead)continue;const R=reach(d);if(d2(d.x,d.y,e.x,e.y)<R*R)k=Math.max(k,abV('dread','slow',abR(d,'dread')))}if(k){abSlow(e,k,.3);e.abDr=G.time+.3}}}
  if(G.towers.some(t=>t.type==='gate'&&t.br==='b'&&abR(t,'bcrown')))for(const e of G.enemies)if(e.def.boss&&e.slowT>0)abN('bcrown_slow');
  G.abDread.length=0;
  for(let i=G.abx.length-1;i>=0;i--){const o=G.abx[i];if(AB_STEP[o.k](o,dt)===false)G.abx.splice(i,1)}}
function abWave(){const L=G.abLoan;if(L&&L.n>0){const p=Math.min(Math.max(0,Math.floor(G.gold)),L.each);G.gold-=p;L.n--;const tw=L.tw;if(tw&&!tw.dead)text('Repaid -'+p,tw.x,tw.y-abTop(tw)-6,'#ffb0a0',16);if(L.n<=0)G.abLoan.n=0}
  /* the streak: startWave has just set G.clean (no tower lost in the wave before) */
  if(G.wave>0){G.abStreak=G.clean?G.abStreak+1:0}
  for(const t of G.towers){if(t.dead||t.type!=='farm'||t.br!=='b')continue;const r=abR(t,'streak');if(!r||!G.abStreak)continue;const b=Math.round(TS(t,'pay')*Math.min(3,G.abStreak*abV('streak','k',r)));
    if(b>0){G.gold+=b;t.earned+=b;text('Streak '+G.abStreak+' +'+b,t.x,t.y-abTop(t)-26,'#ffe08a',17);abUsed(t,0)}}}
const AB_STEP={
  pull(o,dt){o.life-=dt;return o.life>0},
  sight(o,dt){o.life-=dt;return o.life>0&&abFoe(o.e)},
  tracer(o,dt){o.life-=dt;return o.life>0},
  /* the dragon rocket: an arc, then a blast and burning ground */
  drk(o,dt){o.t+=dt;const u=Math.min(1,o.t/o.dur);o.px=o.x;o.py=o.y;o.x=lerp(o.x0,o.x1,u);o.y=lerp(o.y0,o.y1,u)-Math.sin(u*Math.PI)*o.h;
    if(rand()<.9)part(o.x,o.y,rand(-15,15),rand(-15,15),rand(.4,.8),rand(5,9),'rgba(110,105,115,.55)','smoke');if(rand()<.7)part(o.x,o.y,rand(-20,20),rand(-20,20),.25,4,pick(['#ffb347','#ff7a2e']),'dot');
    if(u<1)return true;explode(o.x1,o.y1,80);G.shake=Math.max(G.shake,.4);fx({k:'fire',x:o.x1,y:o.y1,r:64,life:4,tick:0});
    for(const e of G.enemies){if(!abGround(e))continue;const d=Math.sqrt(d2(e.x,e.y,o.x1,o.y1));if(d<80){e.charT=G.time;DIE.from(o.x1,o.y1);hurt(e,o.dmg*(1-.35*d/80),'magic',0,'fire');e.burnT=Math.max(e.burnT,1.5)}}return false},
  /* the seeker: turns toward its prey (the one nearest the gate when it went up, or the next); it never loses it */
  seek(o,dt){o.life-=dt;if(!abFoe(o.e))o.e=abFirst();const e=o.e;o.px=o.x;o.py=o.y;
    if(e){const ty=aimY(e),want=Math.atan2(ty-o.y,e.x-o.x);let da=want-o.a;while(da>Math.PI)da-=TAU;while(da<-Math.PI)da+=TAU;o.a+=clamp(da,-dt*5.5,dt*5.5)}
    o.v=Math.min(560,o.v+dt*700);o.x+=Math.cos(o.a)*o.v*dt;o.y+=Math.sin(o.a)*o.v*dt;
    if(rand()<.8)part(o.x,o.y,rand(-10,10),rand(-10,10),rand(.4,.7),rand(4,7),'rgba(150,145,155,.5)','smoke');
    if(e&&d2(o.x,o.y,e.x,aimY(e))<18*18){hurt(e,o.dmg,'magic',0,'fire');e.burnT=Math.max(e.burnT||0,3);e.charT=G.time;fx({k:'flash',x:e.x,y:aimY(e),r:34,life:.16});fx({k:'ring',x:e.x,y:aimY(e)+4,r0:6,r1:40,life:.3,col:'255,170,70',lw:4});SFX.boom();
      for(let i=0;i<10;i++){const a=rand(TAU),s=rand(40,120);part(e.x,aimY(e),Math.cos(a)*s,Math.sin(a)*s*.6-30,rand(.3,.5),rand(3,5),pick(['#ffd36b','#ff9a3c','#ff7a2e']),'dot')}return false}
    return o.life>0&&!!e},
  /* the barbed bolt: everything near the line it covers is hit once and pinned; a flyer is dragged down */
  skew(o,dt){const d1=Math.min(o.L,o.d+1100*dt),ca=Math.cos(o.a),sa=Math.sin(o.a);
    for(const e of G.enemies){if(!abFoe(e)||o.hit.has(e))continue;const ex=e.x,ey=aimY(e),rx=ex-o.x0,ry=ey-o.y0,along=rx*ca+ry*sa;if(along<o.d-10||along>d1+10)continue;if(Math.abs(-rx*sa+ry*ca)>18)continue;
      o.hit.add(e);hurt(e,o.dmg,'phys',0,'bolt');if(e.dead)continue;if(e.def.fly){if(typeof pinFlyer==='function')pinFlyer(e,o.pin,null,'skewer')}else if(typeof tangle==='function')tangle(e,o.pin);else e.stunT=Math.max(e.stunT,o.pin);
      part(ex,ey,rand(-30,30),rand(-50,-10),.3,3,'#fff','star')}
    o.d=d1;return o.d<o.L},
  /* the powder bolt: a flat arc, then a burst that throws walkers back */
  xb(o,dt){o.t+=dt;const u=Math.min(1,o.t/o.dur);o.px=o.x;o.py=o.y;o.x=lerp(o.x0,o.x1,u);o.y=lerp(o.y0,o.y1,u)-Math.sin(u*Math.PI)*o.h;if(rand()<.6)part(o.x,o.y,rand(-8,8),rand(-8,8),.3,3,pick(['#ffb347','#ffe08a']),'dot');
    if(u<1)return true;explode(o.x1,o.y1,70);G.shake=Math.max(G.shake,.35);
    for(const e of G.enemies){if(!abFoe(e))continue;const ey=e.def.fly?aimY(e):e.y,d=Math.sqrt(d2(e.x,ey,o.x1,o.y1));if(d>70)continue;DIE.from(o.x1,o.y1);hurt(e,o.dmg*(1-.4*d/70),'phys',0,'blast');
      if(!e.dead&&!e.def.fly&&!e.def.boss&&e.state==='walk'){e.d=Math.max(0,e.d-28);e.stunT=Math.max(e.stunT,.35);e.frozen=false;place(e)}}return false},
  /* a line of fire across the road */
  fwall(o,dt){o.life-=dt;o.tick-=dt;if(o.tick<=0){o.tick=.25;for(const e of G.enemies){if(!abGround(e))continue;const rx=e.x-o.x,ry=e.y-o.y,along=rx*o.nx+ry*o.ny,off=Math.abs(rx*o.ny-ry*o.nx);if(Math.abs(along)>o.half||off>16)continue;
        e.charT=G.time;hurt(e,o.dps*.25,'magic',true,'fire');e.burnT=Math.max(e.burnT,.6)}}
    if(rand()<dt*30){const s=rand(-o.half,o.half);part(o.x+o.nx*s,o.y+o.ny*s,rand(-8,8),rand(-70,-35),rand(.3,.6),rand(4,8),pick(['#ffb347','#ff7a2e','#ffe08a']),'dot')}return o.life>0},
  web(o,dt){o.life-=dt;if(o.land>0){o.land-=dt;return true}for(const e of G.enemies){if(!abGround(e)||d2(e.x,e.y,o.x,o.y)>o.r*o.r)continue;abSlow(e,o.slow,.25);e.abWb=G.time+.25}return o.life>0},
  bweb(o,dt){o.life-=dt;if(o.land>0){o.land-=dt;return true}o.tick-=dt;const on=o.tick<=0;if(on)o.tick=.25;
    for(const e of G.enemies){if(!abGround(e)||d2(e.x,e.y,o.x,o.y)>o.r*o.r)continue;abSlow(e,.2,.25);e.abWb=G.time+.25;if(on){hurt(e,o.dps*.25,'phys',true,'fire');e.abHot=G.time+.4;if(rand()<.6)part(e.x+rand(-6,6),e.y-rand(2,14),rand(-14,14),rand(-60,-25),rand(.35,.6),rand(2,3.2),rand()<.5?'#ffb347':'#ff5a2a','dot')}}return o.life>0},
  rock(o,dt){o.t+=dt;if(o.t<0)return true;const u=Math.min(1,o.t/o.dur);o.px=o.x;o.py=o.y;o.x=lerp(o.x0,o.x1,u);o.y=lerp(o.y0,o.y1,u)-Math.sin(u*Math.PI)*o.h;o.rot+=dt*7;
    if(u<1)return true;SFX.thump();fx({k:'ring',x:o.x1,y:o.y1+3,r0:8,r1:46,life:.35,col:G.dead?'255,120,60':'215,200,170',lw:4});G.shake=Math.max(G.shake,.15);
    for(let i=0;i<8;i++){const a=rand(TAU),s=rand(30,90);part(o.x1,o.y1,Math.cos(a)*s,Math.sin(a)*s*.5-rand(30,70),rand(.4,.7),rand(3,5),G.dead?pick(['#6d6a74',BONE2]):pick(['#9a97a3','#8a7458']),'chunk')}
    for(const e of G.enemies){if(!abGround(e)||d2(e.x,e.y,o.x1,o.y1)>40*40)continue;DIE.from(o.x1,o.y1);hurt(e,o.dmg,'phys',0,'crush');if(!e.dead){e.stunT=Math.max(e.stunT,e.def.boss?.2:.5);e.frozen=false}}return false},
  bliz(o,dt){o.life-=dt;o.tick-=dt;const on=o.tick<=0;if(on)o.tick=.25;
    if(o.life<4)for(const e of G.enemies){if(!abFoe(e)||d2(e.x,e.y,o.x,o.y)>o.r*o.r)continue;abSlow(e,.5,.3);if(on){hurt(e,o.dps*.25,'magic',true,'ice')}}
    if(rand()<dt*24){const a=rand(TAU),q=rand(o.r);part(o.x+Math.cos(a)*q,o.y+Math.sin(a)*q*.6-rand(30,70),rand(-30,10),rand(20,50),rand(.6,1),rand(2,3.5),'#ffffff','dot')}return o.life>0},
  /* a lance of Full moon: as the Moonlance's own (lanceTick in 0490v-forms.js), and its kill can burst */
  lancefall(o,dt){o.t+=dt;if(o.t<0)return true;const t=o.tw,e=o.e;if(!abFoe(e)||t.dead)return false;fx({k:'lance',x:e.x,y:e.y,life:.6});if(!SFX.play('shot_well',e.x,{rate:.6,vol:1}))SFX.zap();
    const dmg=LANCE.dmg*rally(t.x,t.y)*(t.crown?CROWN.dmg:1)*(1-(e.def.mres||0)*(1-LANCE.pierce));if(abR(t,'burst'))AB_LT=t;try{hurt(e,dmg,'true',false,'zap')}finally{AB_LT=null}return false},
  /* the thunderhead: drifts to the crowd, drops its bolts one by one, and thins away */
  cloud(o,dt){o.t+=dt;o.life-=dt;const e=o.e;if(abFoe(e)){o.tx=lerp(o.tx,e.x,Math.min(1,dt*3));o.ty=lerp(o.ty,e.y,Math.min(1,dt*3))}const u=Math.min(1,o.t/.6);o.x=lerp(o.x0,o.tx,ease.out(u));o.y=lerp(o.y0,o.ty-150,ease.out(u));
    if(u>=1&&o.drop<o.n){o.dt2=(o.dt2||0)-dt;if(o.dt2<=0){o.dt2=.28;o.drop++;const near=G.enemies.filter(q=>abFoe(q)&&d2(q.x,q.y,o.tx,o.ty)<70*70),g=near.length?near[(rand()*near.length)|0]:null,x=g?g.x:o.tx+rand(-30,30),y=g?g.y:o.ty+rand(-14,14);
        (G.zaps||(G.zaps=[])).push({x,y:g?aimY(g):y-10,gy:y,born:G.time,seed:rand(99)});SFX.zap();fx({k:'flash',x,y:y-20,r:34,life:.14,cool:true});
        for(const q of G.enemies){if(!abFoe(q)||d2(q.x,q.y,x,y)>32*32)continue;q.charT=G.time;hurt(q,o.dmg,'magic',0,'snap')}}}
    return o.life>0},
  tdrop(o,dt){o.life-=dt;if(rand()<dt*30)part(o.x+rand(-40,40),o.y-rand(0,60),rand(-10,10),rand(20,60),rand(.3,.5),rand(3,5),G.dead?'#9ac46a':'#7dff7a','dot');return o.life>0},
  /* the great cat: leaps onto the nearest enemy on foot, swipes, leaps again; it fears nothing and nothing can hurt it */
  cat(o,dt){o.life-=dt;if(o.life<=0){for(let i=0;i<14;i++)part(o.x+rand(-18,18),o.y-rand(0,34),rand(-40,40),rand(-50,-10),rand(.6,1),rand(7,12),'rgba(60,40,80,.6)','smoke');return false}
    if(o.swipe>0)o.swipe=Math.max(0,o.swipe-dt*3);
    if(o.jump){const J=o.jump;J.t+=dt;const u=Math.min(1,J.t/J.dur);o.x=lerp(J.x0,J.x1,u);o.y=lerp(J.y0,J.y1,u);o.hy=Math.sin(u*Math.PI)*J.h;o.pose='leap';if(u>=1){o.jump=null;o.hy=0;o.pose='land';o.cd=Math.min(o.cd,.15)}return true}
    o.cd-=dt;const e=o.e;
    if(abGround(e)&&d2(e.x,e.y,o.x,o.y)<30*30){o.face=e.x>=o.x?1:-1;o.pose='fight';if(o.cd<=0){o.cd=.8;o.swipe=1;hurt(e,o.dmg,'phys',0,'claw');SFX.play('whoosh',o.x,{rate:1.8,vol:.5});
        for(let i=0;i<4;i++)part(e.x+rand(-6,6),aimY(e)-rand(0,8),rand(-50,50),rand(-60,-10),.3,3,'#fff','star');if(!e.dead&&!e.def.boss)e.stunT=Math.max(e.stunT,.25)}return true}
    let best=null,bd=170*170;for(const q of G.enemies){if(!abGround(q))continue;const d=d2(q.x,q.y,o.x,o.y);if(d<bd){bd=d;best=q}}o.e=best;
    if(best&&o.cd<=0){const sx=best.x>=o.x?-1:1;o.jump={x0:o.x,y0:o.y,x1:best.x+sx*20,y1:best.y+2,t:0,dur:clamp(Math.sqrt(bd)/420,.18,.42),h:clamp(Math.sqrt(bd)*.25,12,40)};o.face=best.x>=o.x?1:-1;return true}
    if(!best){o.pose='sit'}return true},
  flare(o,dt){o.t+=dt;const u=Math.min(1,o.t/o.dur);o.px=o.x;o.py=o.y;o.x=lerp(o.x0,o.x1,u);o.y=lerp(o.y0,o.y1,u)-Math.sin(u*Math.PI)*o.h;if(rand()<.9)part(o.x,o.y,rand(-30,30),rand(-30,20),rand(.2,.4),rand(2,3.5),pick(['#fff3c0','#ffd36b','#ffffff']),'star');
    if(u<1)return true;fx({k:'flash',x:o.x1,y:o.y1,r:70,life:.3});fx({k:'ring',x:o.x1,y:o.y1+3,r0:8,r1:60,life:.4,col:'255,207,106',lw:5});SFX.thump();
    for(const e of G.enemies){if(!abFoe(e))continue;const ey=e.def.fly?aimY(e):e.y;if(d2(e.x,ey,o.x1,o.y1)>60*60)continue;e.charT=G.time;hurt(e,o.dmg,'magic',0,'fire');if(e.def.fly&&!e.dead){abSlow(e,.4,2);e.abDz=G.time+2}}
    for(let i=0;i<16;i++){const a=rand(TAU),s=rand(40,160);part(o.x1,o.y1,Math.cos(a)*s,Math.sin(a)*s*.6-40,rand(.3,.6),rand(2.5,4),pick(['#fff3c0','#ffd36b','#ffffff']),'star')}return false}
};

/* ---------- drawing ---------- */
const AB_PH=(o,k)=>((o.seed||0)*13.7+k*7.1)%TAU;
/* the ground: webs, the fire walls' base, the blizzard's ground, the charge rings and rank gems at the towers' feet */
{const g0=drawHordeGround;drawHordeGround=function(c,t){g0(c,t);abDrawGround(c,t)}}
function abDrawGround(c,t){if(!G.abx)return;
  for(const o of G.abx){
    if(o.k==='web'||o.k==='bweb'){if(o.land>0)continue;const a=Math.min(1,o.life/.5),bw=o.k==='bweb';
      if(typeof ABIL_ART!=='undefined'&&ABIL_ART.webGround)ABIL_ART.webGround(c,o.x,o.y,o.r,a,bw,G.time,DEAD,o.seed);
      else{c.save();c.globalAlpha=a*.85;c.strokeStyle=bw?'#d9604a':'#f2eee2';c.lineWidth=1.4;for(let i=0;i<8;i++){const q=i/8*TAU;c.beginPath();c.moveTo(o.x,o.y);c.lineTo(o.x+Math.cos(q)*o.r,o.y+Math.sin(q)*o.r*.55);c.stroke()}
        for(let k=1;k<=3;k++){c.beginPath();c.ellipse(o.x,o.y,o.r*k/3,o.r*k/3*.55,0,0,TAU);c.stroke()}c.restore()}}
    else if(o.k==='fwall'){const a=Math.min(1,o.life/.6);c.save();c.globalAlpha=a*.5;c.strokeStyle='#ff7a2a';c.lineWidth=16;c.lineCap='round';c.beginPath();c.moveTo(o.x-o.nx*o.half,o.y-o.ny*o.half);c.lineTo(o.x+o.nx*o.half,o.y+o.ny*o.half);c.stroke();
      c.globalAlpha=a*.6;c.strokeStyle='#ffe08a';c.lineWidth=5;c.stroke();c.restore()}
    else if(o.k==='bliz'){const a=Math.min(1,o.life/.6,(o.max-o.life)/.4);c.save();c.globalAlpha=a*.35;c.fillStyle='#e8f6ff';ell(c,o.x,o.y,o.r,o.r*.55);c.fill();c.globalAlpha=a*.55;c.strokeStyle='#ffffff';c.lineWidth=2;c.setLineDash([6,8]);c.lineDashOffset=-G.time*30;ell(c,o.x,o.y,o.r,o.r*.55);c.stroke();c.setLineDash([]);c.restore()}}
  /* charge rings (the timed ones) and the rank gems */
  for(const tw of G.towers){const A=tw.ab;if(!A||tw.dead||(!A.r[0]&&!A.r[1]))continue;abDrawFoot(c,tw,A)}}
function abDrawFoot(c,tw,A){const x=tw.x,y=tw.y+4,rx=32,ry=12;c.save();c.lineCap='round';
  for(let i=0;i<2;i++){if(!A.r[i])continue;const a=AB[A.ids[i]];const a0=i?-Math.PI/2+.12:Math.PI/2+.12,span=Math.PI-.24;
    if(a.cd){c.strokeStyle='rgba(20,16,30,.55)';c.lineWidth=4.5;c.beginPath();c.ellipse(x,y,rx,ry,0,a0,a0+span);c.stroke();const f=A.c[i],full=f>=1;
      c.strokeStyle=a.col;c.globalAlpha=full?.65+.35*Math.sin(G.time*6+i):.85;c.lineWidth=full?3.2:2.4;c.beginPath();c.ellipse(x,y,rx,ry,0,i?a0+span*(1-f):a0,i?a0+span:a0+span*f);c.stroke();c.globalAlpha=1}
    /* the gems: three a side, lit by rank; the third is a little crown until the tower is crowned */
    for(let g=0;g<3;g++){const gx=x+(i?1:-1)*(12+g*8),gy=y+ry+3;const lit=A.r[i]>g;
      if(g===2&&!tw.crown&&!lit){c.fillStyle='rgba(20,16,30,.6)';poly(c,[gx-3.4,gy+2,gx-3.4,gy-2,gx-1.7,gy,gx,gy-3,gx+1.7,gy,gx+3.4,gy-2,gx+3.4,gy+2]);c.fill();continue}
      poly(c,[gx,gy-3.6,gx+3,gy,gx,gy+3.6,gx-3,gy]);c.fillStyle=lit?a.col:'rgba(20,16,30,.55)';c.fill();c.strokeStyle='rgba(20,16,30,.9)';c.lineWidth=1.1;c.stroke()}}
  c.restore()}
/* in the air (after the flyers): the shots, the clouds, the sights */
function abDrawAir(c){if(!G.abx)return;const tm=G.time;
  for(const o of G.abx){
    if(o.k==='drk'){const a=Math.atan2(o.y-o.py,o.x-o.px);c.save();c.translate(o.x,o.y);c.rotate(a);glow(c,-10,0,22,'255,150,60',.8);if(typeof ABIL_ART!=='undefined'&&ABIL_ART.dragonRocket)ABIL_ART.dragonRocket(c,tm,DEAD);else{rr(c,-16,-4,26,8,3);fs(c,'#a8402a',OUT,1.4);poly(c,[10,-5,18,0,10,5]);fs(c,'#e2c25c',OUT,1.2)}c.restore()}
    else if(o.k==='seek'){c.save();c.translate(o.x,o.y);c.rotate(o.a);glow(c,-8,0,14,'255,170,70',.8);if(typeof ABIL_ART!=='undefined'&&ABIL_ART.seekerShot)ABIL_ART.seekerShot(c,tm,DEAD);else{rr(c,-10,-3,18,6,2);fs(c,'#cfd6e0',OUT,1.2);poly(c,[8,-3,13,0,8,3]);fs(c,'#e8574b',OUT,1)}c.restore()}
    else if(o.k==='skew'){const x=o.x0+Math.cos(o.a)*o.d,y=o.y0+Math.sin(o.a)*o.d;c.save();c.translate(x,y);c.rotate(o.a);c.scale(1.35,1.35);drawPBolt(c,DEAD);c.strokeStyle='#2b2130';c.lineWidth=1.6;for(const s of[-1,1]){c.beginPath();c.moveTo(-8,0);c.lineTo(-14,s*6);c.moveTo(-2,0);c.lineTo(-8,s*6);c.stroke()}c.restore()}
    else if(o.k==='xb'){const a=Math.atan2(o.y-o.py,o.x-o.px);c.save();c.translate(o.x,o.y);c.rotate(a);c.scale(1.5,1.5);drawPBolt(c,DEAD);ell(c,9,0,5,4.4);fs(c,'#3a3036',OUT,1.3);c.fillStyle='#ffb347';ell(c,13,-3,1.8,1.8);c.fill();c.restore()}
    else if(o.k==='rock'){if(o.t<0)continue;const u=o.t/o.dur,sy=lerp(o.y0+30,o.y1,u);c.fillStyle='rgba(20,20,45,.22)';ell(c,o.x,sy,10,4);c.fill();c.save();c.translate(o.x,o.y);c.scale(.6,.6);drawBoulder(c,0,0,o.rot,DEAD);c.restore()}
    else if(o.k==='flare'){glow(c,o.x,o.y,26,'255,220,140',.95);c.fillStyle='#fffbe8';ell(c,o.x,o.y,3.6,3.6);c.fill()}
    else if(o.k==='sight'){const t=o.tw,e=o.e;if(!abFoe(e))continue;const u=1-o.life/o.max,ex=e.x,ey=aimY(e);c.save();c.globalAlpha=.35+.5*u;c.strokeStyle='#ff3a2a';c.lineWidth=1.2;c.setLineDash([5,5]);c.beginPath();c.moveTo(t.x,t.y-abTop(t)-8);c.lineTo(ex,ey);c.stroke();c.setLineDash([]);
      const r=16-10*u;c.lineWidth=2;c.beginPath();c.arc(ex,ey,r,0,TAU);c.moveTo(ex-r-5,ey);c.lineTo(ex-r+3,ey);c.moveTo(ex+r-3,ey);c.lineTo(ex+r+5,ey);c.moveTo(ex,ey-r-5);c.lineTo(ex,ey-r+3);c.moveTo(ex,ey+r-3);c.lineTo(ex,ey+r+5);c.stroke();glow(c,ex,ey,8,'255,60,40',.6);c.restore()}
    else if(o.k==='tracer'){const u=o.life/o.max;c.save();c.lineCap='round';c.strokeStyle=`rgba(255,120,90,${u*.7})`;c.lineWidth=6;c.beginPath();c.moveTo(o.x0,o.y0);c.lineTo(o.x1,o.y1);c.stroke();c.strokeStyle=`rgba(255,255,240,${u})`;c.lineWidth=2;c.stroke();c.restore()}
    else if(o.k==='pull'){const t=o.tw,e=o.e,u=o.life/o.max;if(!e||e.dead)continue;c.save();c.strokeStyle=`rgba(232,87,75,${u*.8})`;c.lineWidth=2.5;c.setLineDash([4,5]);c.beginPath();c.moveTo(t.x,t.y-abTop(t)*.8);c.lineTo(e.x,aimY(e));c.stroke();c.setLineDash([]);c.restore()}
    else if(o.k==='cloud'){const a=Math.min(1,o.life/.6,o.t/.3);if(typeof ABIL_ART!=='undefined'&&ABIL_ART.stormCloud)ABIL_ART.stormCloud(c,o.x,o.y,a,tm,DEAD,o.seed);else{c.save();c.globalAlpha=a*.9;for(let i=0;i<5;i++){c.fillStyle=i%2?'#4a4560':'#5d5878';ell(c,o.x+(i-2)*16,o.y+Math.sin(tm*2+i)*3,22,13);c.fill()}c.restore()}}
    else if(o.k==='bliz'){const a=Math.min(1,o.life/.6,(o.max-o.life)/.4);if(typeof ABIL_ART!=='undefined'&&ABIL_ART.snowCloud)ABIL_ART.snowCloud(c,o.x,o.y-90,a,tm,DEAD,o.seed);else{c.save();c.globalAlpha=a*.85;for(let i=0;i<4;i++){c.fillStyle='#e8f2ff';ell(c,o.x+(i-1.5)*18,o.y-90+Math.sin(tm*2+i)*3,22,12);c.fill()}c.restore()}}
    else if(o.k==='tdrop'){const u=1-o.life/o.max;c.save();c.globalAlpha=1-u;c.strokeStyle=DEAD?'#9ac46a':'#7dff7a';c.lineWidth=3;ell(c,o.x,o.y,20+60*u,(20+60*u)*.55);c.stroke();c.restore()}
    else if(o.k==='fwall'){const a=Math.min(1,o.life/.6);if(typeof ABIL_ART!=='undefined'&&ABIL_ART.fireWall)ABIL_ART.fireWall(c,o,a,tm,DEAD);else{c.save();c.globalAlpha=a;for(let i=0;i<9;i++){const s=(i/8-.5)*2*o.half,x=o.x+o.nx*s,y=o.y+o.ny*s,h=16+8*Math.sin(tm*9+i*1.7);c.fillStyle='rgba(255,140,40,.8)';poly(c,[x-6,y,x,y-h,x+6,y]);c.fill();c.fillStyle='rgba(255,230,140,.9)';poly(c,[x-3,y,x,y-h*.55,x+3,y]);c.fill()}c.restore()}}
    else if((o.k==='web'||o.k==='bweb')&&o.land>0){const u=clamp(1-o.land/(o.land0||.5),0,1);const x=lerp(o.x0,o.x,u),y=lerp(o.y0,o.y,u)-Math.sin(u*Math.PI)*70;if(o.k==='bweb')glow(c,x,y,16,'255,90,40',.8);c.fillStyle=o.k==='bweb'?'#ff6a2a':'#f2eee2';ell(c,x,y,6,6);c.fill();c.strokeStyle='rgba(20,16,30,.6)';c.lineWidth=1;c.stroke()}}
  /* the second hawk perched, and a Signal fire's flames over the towers it lit */
  for(const tw of G.towers){if(tw.abSig>G.time){const top=abTop(tw),a=Math.min(1,(tw.abSig-G.time)*2);c.save();c.globalAlpha=a;for(let i=0;i<3;i++){const x=tw.x-8+i*8,h=8+3*Math.sin(G.time*12+i*2);c.fillStyle='#ff9a3c';poly(c,[x-3,tw.y-top-12,x,tw.y-top-12-h,x+3,tw.y-top-12]);c.fill()}c.restore()}}}
/* the depth-sorted ones (the great cat) */
/* (the item is made each frame: the muster roll keeps no functions, so the cat on the field holds none) */
{const k0=kitItems;kitItems=function(I){k0(I);if(G.abx)for(const o of G.abx)if(o.k==='cat')I.push({y:o.y,k:15,o:{x:o.x,y:o.y,draw:(c,tm)=>abDrawCat(c,o,tm)}})}}
function abDrawCat(c,o,tm){const a=Math.min(1,o.life/.5,(o.max-o.life)/.3);c.save();c.globalAlpha=a;c.fillStyle='rgba(20,20,45,.28)';ell(c,o.x,o.y+1,22,7);c.fill();c.translate(o.x,o.y-(o.hy||0));
  if(typeof ABIL_ART!=='undefined'&&ABIL_ART.bigCat)ABIL_ART.bigCat(c,o.face,o.pose,o.swipe||0,tm,DEAD);
  else{c.scale(o.face,1);ell(c,0,-18,24,13);fs(c,'#1a1420',OUT,2);ell(c,20,-30,10,9);fs(c,'#1a1420',OUT,2);c.fillStyle='#ffe066';ell(c,23,-32,2,2);c.fill()}c.restore()}
/* over everything: the marks on the enemies */
{const x0=drawExtrasTop;drawExtrasTop=function(c,t){x0(c,t);abDrawTop(c,t)}}
function abDrawTop(c,t){if(!G.abx)return;for(const e of G.enemies){if(e.dead||e.hid||e.dk)continue;const mk=e.abMk&&e.abMk.until>G.time,wt=e.abWt&&e.abWt.until>G.time;if(!mk&&!wt&&!(e.abPs&&e.abPs.until>G.time)&&!(e.abDr>G.time)&&!(e.abDz>G.time))continue;
    const y=(e.def.fly?e.y-46:e.y)-e.def.h*(e.elite?LATE.esc:1)-(e.hp<e.maxHp?24:16);
    if(wt){if(typeof ABIL_ART!=='undefined'&&ABIL_ART.wantedMark)ABIL_ART.wantedMark(c,e.x,y-10,t,e.abWt.until-G.time,DEAD);else{c.save();c.translate(e.x,y-10);c.rotate(Math.sin(t*3)*.08);rr(c,-8,-10,16,18,1.5);fs(c,'#efe2c4',OUT,1.3);c.fillStyle='#7a2a20';c.font='800 8px sans-serif';c.textAlign='center';c.fillText('$',0,2);c.restore()}}
    else if(mk){c.save();c.strokeStyle='#ff6b5a';c.lineWidth=2;const r=7+Math.sin(t*6)*1.2;c.beginPath();c.arc(e.x,y,r,0,TAU);c.moveTo(e.x-r-3,y);c.lineTo(e.x+r+3,y);c.moveTo(e.x,y-r-3);c.lineTo(e.x,y+r+3);c.stroke();c.restore()}
    else if(e.abPs&&e.abPs.until>G.time){c.fillStyle='#8fdc5a';c.strokeStyle='rgba(20,16,30,.85)';c.lineWidth=1.2;const b=Math.sin(t*5+e.x)*1.5;c.beginPath();c.moveTo(e.x,y-6+b);c.quadraticCurveTo(e.x+4.5,y+b,e.x,y+3+b);c.quadraticCurveTo(e.x-4.5,y+b,e.x,y-6+b);c.fill();c.stroke()}
    else if(e.abDz>G.time){c.save();c.strokeStyle='#ffe9a8';c.lineWidth=1.6;for(let i=0;i<3;i++){const q=t*5+i*2.1;c.beginPath();c.arc(e.x+Math.cos(q)*9,y+Math.sin(q)*3,2.4,0,TAU);c.stroke()}c.restore()}}}

/* ---------- the pieces on the towers (0505l-abilart.js draws them; a plain gem when it has none) ---------- */
{const b0=towerBody;towerBody=function(c,t){b0(c,t);const A=t.ab;if(!A||t.dead||t.buildT<1||(!A.r[0]&&!A.r[1])||t.lvl<3)return;const top=abTop(t);
    for(let i=0;i<2;i++){if(!A.r[i])continue;const id=A.ids[i];if(typeof ABIL_ART!=='undefined'&&ABIL_ART[id]){c.save();try{ABIL_ART[id](c,t,A.r[i],top,G.time+t.ph,DEAD,A.fx[i],A.c[i],A.s[i])}finally{c.restore()}}
      else{const x=(i?1:-1)*22,y=-top*.55;glow(c,x,y,10,'255,224,138',.3+.4*A.fx[i]);poly(c,[x,y-6,x+5,y,x,y+6,x-5,y]);fs(c,AB[id].col,OUT,1.4)}}}}
/* the Broom witch carries her pieces on the broom */
{const w0=drawBroomWitch;drawBroomWitch=function(c,tw,t){w0(c,tw,t);const A=tw.ab;if(!A||tw.dead)return;const q=tw.q;if(q.gx==null)return;const b=Math.sin(t*2.2+tw.ph)*3,x=q.gx,y=q.gy-(q.alt||0)+b,f=(q.fs==null?(q.wf||1):q.fs)<0?-1:1;
    for(let i=0;i<2;i++){const id=A.ids[i];if(!A.r[i]||typeof ABIL_ART==='undefined'||!ABIL_ART[id+'Broom'])continue;c.save();try{ABIL_ART[id+'Broom'](c,x,y,f,A.r[i],t,DEAD,A.fx[i],A.c[i])}finally{c.restore()}}}}

/* ---------- the ring: an ability tile on each side of the Crown ---------- */
(()=>{const st=document.createElement('style');st.textContent=`#menu .opt.abt{width:54px;height:54px;margin:-27px 0 0 -27px;border-radius:14px}
#menu .opt.abt canvas{width:46px;height:46px;transform:translate(-50%,-50%)}
#menu .opt.abt .pips{position:absolute;left:50%;top:-9px;transform:translateX(-50%);display:flex;gap:3px;pointer-events:none}
#menu .opt.abt .pips i{display:block;width:9px;height:9px;border-radius:50%;background:#140f19;border:1.5px solid #7a5f35;box-shadow:0 1px 0 rgba(0,0,0,.5)}
#menu .opt.abt .pips i.f{background:var(--ac,#ffd84a);border-color:#2b2130}
#menu .opt.abt .pips i.k{width:12px;height:9px;border-radius:2px;background:transparent;border:0;box-shadow:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 9'%3E%3Cpath d='M1 8V2l2.5 2.4L6 .8l2.5 3.6L11 2v6z' fill='%23140f19' stroke='%237a5f35' stroke-width='1.2'/%3E%3C/svg%3E")}
#menu .opt.abt.max .pr{color:#c9e8a8}`;document.head.appendChild(st)})();
const AB_ICON={};
/* the tile's picture: the ability's piece, from 0505l-abilart.js (ABIL_ICON), drawn once */
function abIcon(id){if(AB_ICON[id])return AB_ICON[id];const cv=document.createElement('canvas');cv.width=cv.height=92;const c=cv.getContext('2d');c.setTransform(2,0,0,2,46,46);
  try{if(typeof ABIL_ICON!=='undefined'&&ABIL_ICON[id])ABIL_ICON[id](c,DEAD);else{c.font='800 22px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=AB[id].col;c.fillText({timed:'⏱',attack:'⚔',support:'⛨',trick:'✦',simple:'▲'}[AB[id].tag],0,1)}}catch(err){}
  return AB_ICON[id]=cv.toDataURL()}
function abilMenu(t,M){const A=abOf(t);if(!A)return;
  for(let i=0;i<2;i++){const id=A.ids[i],a=AB[id],r=A.r[i],p=M.onRing(i?-45:-135),max=r>=3,lock=r===2&&!t.crown,c=max?0:abPrice(t,r,i);
    const b=M.option(p[0],p[1],`<canvas width="92" height="92"></canvas><span class="pips">${[0,1,2].map(g=>`<i class="${r>g?'f':g===2&&!t.crown?'k':''}"></i>`).join('')}</span>`,max?'MAX':lock?'♛':M.price(c),.02+i*.03);
    b.classList.add('abt');b.style.setProperty('--ac',a.col);if(max)b.classList.add('max');else if(!lock)b.dataset.cost=c;else b.classList.add('off');b.setAttribute('aria-label',a.name);
    const img=new Image();img.onload=()=>{const cv=b.querySelector('canvas');if(cv)cv.getContext('2d').drawImage(img,0,0)};img.src=abIcon(id);
    const key='ab'+i,info=()=>{const nx=Math.min(3,r+1),can=!max&&!lock&&G.gold>=c,ch=a.cd&&r?(A.c[i]>=1?' Ready.':' Charging.'):'';
      M.info.innerHTML=`<h3>${a.name}</h3><div class="role">${LT(AB_TAG[a.tag])} · ${r?LT('Rank '+AB_ROM[r-1]+' of III'):LT('Not bought yet')}${ch?LT(ch):''}</div><p>${a.text}</p>`+
        (max?`<p class="aim">${LT('Every rank bought.')}</p>`:lock?`<p class="aim">${LT('Rank III is for the crowned tower: crown it first (the middle tile).')}</p>`:`<p class="tip${can?'':' no'}">${can?LT('Tap again to buy rank '+AB_ROM[nx-1]):LT('Not enough gold yet')}</p>`);M.info.hidden=false};
    b.onclick=()=>{SFX.click();if(max||lock){G.pick=key;M.mark(b);info();if(lock)M.nope(b);return}if(G.pick===key){if(abBuy(t,i)){M.openTower(t)}else M.nope(b);return}G.pick=key;M.mark(b);info()}}
  /* the Counting house's Borrow */
  const lr=abR(t,'lender');if(lr){const p=[M.R,0],g=abV('lender','g',lr),b=M.option(p[0],p[1],'<svg viewBox="0 0 40 40"><circle cx="20" cy="22" r="11" fill="#ffd24d" stroke="#2b2130" stroke-width="2.4"/><path d="M20 15v14M16 18h6a3 3 0 010 6h-4a3 3 0 000 6h6" fill="none" stroke="#7a5207" stroke-width="2.2" stroke-linecap="round"/></svg>',G.abLoan?LT('Owed'):'+'+g,.09);
    b.classList.add('round');b.setAttribute('aria-label','Borrow');if(G.abLoan)b.classList.add('off');
    b.onclick=()=>{SFX.click();const show=()=>{M.info.innerHTML=`<h3>${LT('Borrow')}</h3><div class="role">${G.abLoan?LT('Once a battle, and it is borrowed'):LT('Take '+g+' gold now')}</div><p>${G.abLoan?LT('The purses are paying it back: '+G.abLoan.n+' to go.'):LT('The next three purses each pay back '+Math.round(g*1.2/3)+' gold.')}</p>${G.abLoan?'':`<p class="tip">${LT('Tap again to borrow')}</p>`}`;M.info.hidden=false};
      if(G.abLoan){G.pick='borrow';M.mark(b);show();M.nope(b);return}if(G.pick==='borrow'){if(abBorrow(t))M.openTower(t);else M.nope(b);return}G.pick='borrow';M.mark(b);show()}}}

/* Test > Unlock everything shows the first-time words again (0505g-cards.js) */
if(typeof ncReset==='function'){const n0=ncReset;ncReset=function(){n0();const s=Save.data&&Save.data.seen;if(s&&s.abil){delete s.abil;Save.store()}}}

/* ---------- the Almanac: each final form's two abilities, under the levels ---------- */
function abilInfo(R,sel){if(!AB_KINDS.includes(sel))return;const D=TOWERS[sel],d=document.createElement('div');d.className='abInfo';let h=`<h4>${LT('Abilities: a level-3 tower buys them in battle, from its ring')}</h4>`;
  for(const br of['a','b']){if(D.alt&&!formOpen(sel,br))continue;const k=sel+'.'+br,ids=AB_FORMS[k];if(!ids)continue;const nm=br==='b'&&D.alt?ALTN(D):NM(D,2);
    h+=`<div class="abf"><b class="abn">${nm}</b>`+ids.map(id=>{const a=AB[id],pr=abPrices(D.cost[2],id);return `<div class="abr"><img src="${abIcon(id)}" alt=""><div><b>${a.name}</b> <i class="abt2" style="--ac:${a.col}">${LT(AB_TAG[a.tag])}</i><br>${a.text}<br><em>${LT('Ranks')}: ${pr[0]} / ${pr[1]} / ${pr[2]} ${LT('gold')} · ${LT('rank III only on the crowned tower')}</em></div></div>`}).join('')+'</div>'}
  d.innerHTML=h;R.appendChild(d)}
(()=>{const st=document.createElement('style');st.textContent=`.abInfo h4{margin:16px 0 6px;font-size:19px;color:#ffe08a}.abInfo .abf{border-top:1px solid #333a6c;padding:6px 0}.abInfo .abn{display:block;margin:4px 0;font-size:16px;color:#ffe9b0}
.abInfo .abr{display:grid;grid-template-columns:52px 1fr;gap:10px;align-items:start;padding:6px 0;font-size:15px;line-height:1.35}.abInfo .abr img{width:48px;height:48px;border-radius:12px;background:#211a29;border:2px solid #7a5f35}
.abInfo .abt2{font-style:normal;font-size:12px;font-weight:800;padding:1px 7px;border-radius:999px;background:rgba(0,0,0,.35);color:var(--ac);border:1px solid var(--ac)}.abInfo em{font-style:normal;color:#b9b0c8;font-size:13px}body.dead .abInfo h4{color:#ff9b8c}`;document.head.appendChild(st)})();

/* ---------- orders (the camp, the answer, the chronicle) ---------- */
ORDERS.abil=o=>{const t=towerById(o.id);return !!(t&&!t.dead&&abBuy(t,o.i|0))};
ORDERS.borrow=o=>{const t=towerById(o.id);return !!(t&&!t.dead&&abBorrow(t))};
simWrap('abBuy',(t,i)=>simId(t)==null?null:{k:'abil',id:t.id,i:i|0});
simWrap('abBorrow',t=>simId(t)==null?null:{k:'borrow',id:t.id});

/* ---------- the answer buys abilities with the gold its plan does not need ---------- */
/* order: the first ability's rank I, the second's, then rank II of each (never rank III: the answer plays before the Caldera is won) */
function abAnsTick(){const P=ANS.plan;if(!P||G.wave<0||SIM.tick%30)return;const nx=P.steps[ANS.i],need=ANS.abGreedy||!nx||nx.w>G.wave+1?0:ansCost(nx)+40;
  if(SIM.tick-(ANS.abAt||-999)<90)return;let best=null,bc=1e9;
  for(const t of G.towers){const A=abOf(t);if(!A||t.buildT<1)continue;for(let i=0;i<2;i++){if(A.ids[i]==='lender')continue;const r=A.r[i];if(r>=2)continue;const c=abPrice(t,r,i)+r*1000+i*10;if(c<bc){bc=c;best=[t,i]}}}
  if(!best)return;const [t,i]=best,c=abPrice(t,t.ab.r[i],i);if(G.gold<c+need)return;ANS.abAt=SIM.tick;if(ansOrder({k:'abil',id:t.id,i}))ansSay(LT(AB[t.ab.ids[i]].name)+' '+AB_ROM[t.ab.r[i]-1]+' · '+LT(NM(t.def,t.lvl-1)))}
{const a0=ansTick;ansTick=function(){a0();if(ANS.plan&&!G.omenOn)abAnsTick()}}

/* ---------- the last third of each road is tougher ---------- */
/* the last third's health per road: the most each takes while the answer bot keeps its lives (Frostfang and the Dunes could not take more) */
const AB_LATE={vale:1.15,fen:1.2,dunes:1,frost:1,ash:1.2};
{const m0=mkEnemy;mkEnemy=function(type,path,d,off,hpf){const L=G.L,n=G.waves?G.waves.length:0,k=L&&!L.side&&!G.dead&&!G.demo&&!G.sandbox&&n>2&&G.wave>=Math.ceil(n*2/3)-1?AB_LATE[L.id]||1:1;return m0(type,path,d,off,k!==1?(hpf||1)*k:hpf)}}

