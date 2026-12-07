/* ================= heroes you play: three skills, ranks, summons =================
   Skills: quick (Q, HEROES[k].q), big (E or 3) and paid (R, HEROES[k].r: battle gold, a quarter dearer each use, 20 s rest).
   Ranks I-III come from renown earned in the battle: +15% health and damage a rank, skills a fifth stronger.
   Summons are soldiers in G.troops with u.summon: they hold the road like the yard's men and go when their time is up.
   Nothing here owns a function: G.hb and the hero's fields are plain data so the muster roll (0501-roll.js) can write and read them.
   Orders: 0503h-heroorders.js. Pictures: 0486i-heroart.js. */

/* ---------- the kits ---------- */
Object.assign(HEROES.warden,{
  q:{name:'Shield rush',text:'Charges up to 120 along the road where you point, knocks small enemies back and holds the first one she hits.',cd:8,aim:'road'},
  r:{name:"King's banner",text:'Plants the royal banner: for 12 seconds she cannot fall, she heals 40%, and towers within 150 hit 15% harder.',cost:60}});
Object.assign(HEROES.mason,{him:true,
  q:{name:'Mallet throw',text:'Throws his mallet at an enemy within 160: 40 damage, stunned for 1.2 seconds. It flies back to him.',cd:7,aim:'foe'},
  r:{name:'Stone barricade',text:'Lays a stone wall across the road where he stands: it holds 3 enemies, has 500 health and stays until it is broken (two at most).',cost:50}});
Object.assign(HEROES.hunter,{him:true,
  q:{name:'Pinning shot',text:'Pins one enemy for 2.5 seconds. A flyer hit by it falls and must walk for 4 seconds, so towers and soldiers can hold it.',cd:7,aim:'foe'},
  r:{name:'Price on its head',text:'Marks the toughest enemy: everything in reach shoots it first and it takes 25% more. If it dies within 15 seconds you get 100 gold back (a boss: 25 seconds, 200).',cost:40}});
Object.assign(HEROES.witch,{
  q:{name:'Ember step',text:'Vanishes and steps out up to 220 along the road, leaving a ring of fire where she stood.',cd:8,aim:'road'},
  r:{name:'Phoenix',text:"A phoenix flies the whole road from your gate to the enemies' entrance and burns everything on it.",cost:90}});
HEROES.keeper={skill:{name:'The barrow opens',text:'Five barrow-wights climb out onto the road in front of him and hold it for 20 seconds.',cd:32},
  q:{name:'Grasping dead',text:'Hands burst out of the ground where you point: everything within 50 is held fast for 2 seconds.',cd:7,aim:'spot'},
  r:{name:'Wake the Barrow-king',text:'A huge armoured dead king rises for 25 seconds: he holds 4, has 1400 health and sweeps with his blade.',cost:100},
  short:'Osric',name:'Brother Osric',title:'Keeper of the Barrows',him:true,
  desc:'A tall monk who keeps the kingdom\'s old burial mounds. He rings a bronze bell, and enemies that die near him stand up again on your side for 12 seconds, pale and ghost-blue. He holds nobody himself: his dead do.',
  how:'Stand him a little behind the tower where most enemies die: every one that falls near him joins you. In the long night he takes the bodies on the ground before the dead king can raise them.',
  names:['Brother Osric'],armor:[.1],top:[66],hp:240,dmg:22,rate:1.3,speed:100,respawn:15,block:0,range:165,raise:130};
HEROES.rider={skill:{name:'Thunder dive',text:'One long dive down the road: 120 damage and a 1.5 second stun along 300 of it, and flyers are knocked down for 4 seconds.',cd:30},
  q:{name:'Talon lift',text:'Snatches an enemy on foot (not the big ones) and drops it 150 back up the road: 40 damage.',cd:7,aim:'foe'},
  r:{name:'Call the eyrie',text:'Three griffin riders sweep the whole road: 60 to everything on it, and flyers are knocked down.',cost:80},
  short:'Tamsin',name:'Tamsin Galewing',title:'Griffin knight',
  desc:'A knight of the King\'s eyrie on her griffin Gale. She flies, so she is never tied to the road, and she attacks by diving on her prey. Walkers cannot reach her up there; arrows, spears, flyers and bosses can. She holds nobody.',
  how:'Send her wherever the line breaks: drag her across the map. Talon lift throws a runner back up the road; Thunder dive clears a whole stretch of it.',
  names:['Tamsin Galewing'],armor:[.15],top:[96],hp:300,dmg:34,rate:1.4,speed:165,respawn:16,block:0,range:150,fly:true};
HKEYS.push('keeper','rider');

/* ---------- sounds: a named sound with no recording plays the fallback (fb) instead ---------- */
function hkS(n,x,fb){const ok=typeof SND!=='undefined'&&SND.play(n,x);if(!ok&&fb)fb();return 0}
{const a0=SFX.hatk,h0=SFX.hhurt,d0=SFX.hdie;
  SFX.hatk=h=>{if(h&&h.kind==='keeper'){hkS('hatk_bell',h.x,()=>a0(h));return}if(h&&h.kind==='rider'){hkS('hatk_dive',h.x,()=>a0(h));return}a0(h)};
  SFX.hhurt=h=>{if(h&&h.kind==='rider'){SND.play('thit',h.x,{vol:.7,rate:1.3});if(Math.random()<.45)SND.play('hhurt_tamsin',h.x);return}h0(h)};
  SFX.hdie=h=>{if(h&&h.kind==='rider'){hkS('hdie_tamsin',h.x,()=>d0(h));return}d0(h)}}

/* ---------- ranks, renown, prices ---------- */
const HK_STAT=[1,1.15,1.3],HK_POW=[1,1.2,1.4],HK_REST=20,HK_CAP=[3,4,5];
const hkRank=h=>Math.min(3,Math.max(1,h&&h.rank||1));
const hkPow=h=>HK_POW[hkRank(h)-1]*(1+.3*perk('h2'));
const hkCost=h=>{const R=h&&h.def.r;return R?Math.round(R.cost*(1+.25*(h.rN||0))/5)*5:0};
const hkFree=()=>!!(G.hb&&G.hb.free&&G.sandbox);
const hkAlive=e=>!!e&&!e.dead&&!e.under&&!e.pre&&!e.thru&&!e.out&&!e.hid;
/* the stage's whole bounty sets how much renown a rank needs, so a long road asks as much of the hero as a short one, relatively */
function hkNeeds(){let T=0;if(G.waves)for(const wv of G.waves)for(const g of wv){const D=EDEF(g[0]);if(D)T+=(D.gold||0)*(g[1]||1)}
  if(!T)T=900;return[0,Math.round(T*.1+30),Math.round(T*.27+90)]}
function hkRenown(h,n){if(!h||!G.hb||G.demo)return;h.renown=(h.renown||0)+n;const need=G.hb.need;while(h.rank<3&&need&&h.renown>=need[h.rank])hkRankUp(h)}
function hkRankUp(h){if(h.rank>=3)return;h.rank++;(h.rankAt=h.rankAt||[]).push((G.wave+1)+'/'+(G.waves?G.waves.length:0));const f=h.dead?1:h.hp/h.maxHp;h.maxHp=Math.round(h.hp0*HK_STAT[h.rank-1]);if(!h.dead)h.hp=Math.min(h.maxHp,h.maxHp*f+h.maxHp*.3);
  const y=h.y-(h.def.fly?60:30);fx({k:'ring',x:h.x,y:h.y,r0:10,r1:90,life:.8,col:'255,224,138',lw:6});fx({k:'flash',x:h.x,y,r:46,life:.3});
  for(let i=0;i<14;i++)part(h.x+rand(-14,14),y+rand(-20,20),rand(-60,60),rand(-120,-40),rand(.6,1),rand(3,5),'#ffe08a','star');
  text(h.rank===2?'Rank II':'Rank III',h.x,h.y-h.def.top[0]*1.12-34,'#ffe08a',24);hkS('sk_rank',h.x,()=>{SFX.upgrade();if(SFX.chime)SFX.chime(1)})}
function hkSetRank(h,r){h.rank=Math.min(3,Math.max(1,r));h.maxHp=Math.round(h.hp0*HK_STAT[h.rank-1]);h.hp=Math.min(h.hp,h.maxHp);if(!h.dead&&r>1)h.hp=h.maxHp}

/* ---------- the battle's hero state ---------- */
/* the banner and the prize live on the hero; G.hb reaches them through accessors (set again after a muster roll is read back, which replaces G.hb) */
function hkAcc(){if(!G.hb)return;for(const f of['banner','prize']){delete G.hb[f];Object.defineProperty(G.hb,f,{configurable:true,enumerable:false,get(){const h=G.hero;return h?h[f]||null:null},set(v){const h=G.hero;if(h)h[f]=v}})}}
{const s0=setupLevel;setupLevel=function(){G.hb={eid:0,fx:[],free:false,need:[0,1e9,1e9]};hkAcc();const r=s0.apply(this,arguments);G.hb.need=G.sandbox?[0,140,380]:hkNeeds();return r}}
/* every enemy gets a number, so an order can name it (a tapped enemy, online, is found again a few beats later) */
{const m0=mkEnemy;mkEnemy=function(){const e=m0.apply(this,arguments);if(e&&G.hb)e.uid=++G.hb.eid;return e}}
{const m0=makeHero;makeHero=function(L,kind){const h=m0(L,kind);Object.assign(h,{qCd:3,rCd:0,rN:0,rank:1,renown:0,hp0:h.maxHp,focus:null,focusT:0,skA:9,qA:9,atkMax:.34,
    dash:null,carry:null,dive:null,zip:null,aloft:!!h.def.fly,engT:0});
  if(h.def.fly){h.slots=[];heroStart(L,true,TMP);h.x=h.tx=TMP.x;h.y=h.ty=TMP.y-20;h.plot.anchors=[]}return h}}

/* ---------- moving: a tap (heroMove), a held finger or the keys (heroLead), an enemy to fight (heroFocus) ---------- */
/* the road point nearest (x,y) within m, with its path and distance along it */
function hkRoadAt(x,y,m){let best=null,bd=m*m;for(const p of G.L.P){const a=p.pts;for(let i=0;i<a.length;i++){const q=a[i];if(q[0]<24||q[0]>FW-24||q[1]<64||q[1]>FH-34)continue;const d=d2(q[0],q[1],x,y);if(d<bd){bd=d;best={x:q[0],y:q[1],path:p,d:i*STEP}}}}return best}
heroMove=function(x,y,quiet){const h=G.hero;if(!h||h.dead)return false;const fly=!!h.def.fly;
  if(!fly&&!quiet){const r=roadPoint(x,y,90);if(!r){SFX.deny();fx({k:'ring',x,y,r0:6,r1:24,life:.35,col:'255,120,110',lw:3});text('Heroes keep to the road',x,y-14,'#ff9b8c',16);return false}x=r.x;y=r.y}
  h.tx=clamp(x,30,FW-30);h.ty=clamp(y,fly?96:70,FH-40);h.moving=true;releaseFrom(h);h.dash=null;
  if(!quiet){h.work=null;h.focus=null;SFX.click();fx({k:'ring',x:h.tx,y:h.ty,r0:26,r1:6,life:.4,col:'140,200,255',lw:4})}return true};
/* led by hand: no sound, no ring, a walker kept to the road (the nearest road point within 120 of the finger) */
function heroLead(x,y){const h=G.hero;if(!h||h.dead||h.carry||h.zip)return false;if(!h.def.fly){const r=roadPoint(x,y,120);if(!r)return false;x=r.x;y=r.y}
  h.focus=null;h.work=null;return heroMove(x,y,true)}
function heroFocus(e){const h=G.hero;if(!h||h.dead||!hkAlive(e))return false;h.focus=e;h.focusT=0;h.work=null;h.dash=null;SFX.click();
  fx({k:'ring',x:e.x,y:e.y,r0:24,r1:6,life:.4,col:'255,110,90',lw:4});return true}

/* ---------- the hero's own update (in place of 045-extra.js's) ---------- */
updHero=function(h,dt){const D=h.def;hkFx(h,dt);
  if(h.skillCd>0)h.skillCd=Math.max(0,h.skillCd-dt);if(h.qCd>0)h.qCd=Math.max(0,h.qCd-dt);if(h.rCd>0)h.rCd=Math.max(0,h.rCd-dt);h.skA+=dt;h.qA+=dt;
  if(h.dead){h.carry=null;h.dive=null;h.zip=null;h.dash=null;h.downT-=dt;if(h.downT<=0){h.dead=false;h.hp=h.maxHp;h.x=h.tx;h.y=h.ty;h.plot.anchors=D.fly?[]:anchorsFor(G.L,h.x,h.y);h.focus=null;
      fx({k:'ring',x:h.x,y:h.y,r0:8,r1:60,life:.6,col:'140,200,255',lw:5});SFX.upgrade()}return}
  if(h.ward>0)h.ward-=dt;if(h.atkT>0)h.atkT-=dt;if(h.shakeT>0)h.shakeT-=dt;
  if(h.zip){hkZip(h,dt);return}if(h.dash){hkDash(h,dt);return}if(h.carry)hkCarry(h,dt);if(h.dive)hkDive(h,dt);
  h.aloft=!!D.fly&&!(h.dive&&h.dive.t/h.dive.T>.28&&h.dive.t/h.dive.T<.55);
  if(h.stunT>0){h.stunT-=dt;return}
  /* time in the fight is renown too */
  let near=false;for(const e of G.enemies)if(hkAlive(e)&&d2(e.x,e.y,h.x,h.y)<110*110){near=true;break}if(near){h.engT+=dt;if(h.engT>=2){h.engT-=2;hkRenown(h,1)}}
  hkChase(h,dt);
  if(h.moving){hkStep(h,dt);if(!h.carry)hkAttack(h,dt,true);return}
  if(G.time-h.lastHit>3&&h.hp<h.maxHp)h.hp=Math.min(h.maxHp,h.hp+h.maxHp*.06*dt);
  if(h.kind==='mason')masonWork(h,dt);if(h.moving)return;
  if(!h.carry)hkAttack(h,dt,false)};
function hkStep(h,dt){const D=h.def,dx=h.tx-h.x,dy=h.ty-h.y,l=Math.hypot(dx,dy),gal=!D.fly&&l>240&&(FW>W||FH>H),s=D.speed*dt*(gal?2:1);
  if(gal&&vrand()<dt*24)part(h.x+vrand(-10,10),h.y,vrand(-30,30),vrand(-30,-8),vrand(.3,.6),vrand(5,9),DEAD?'rgba(80,40,40,.5)':'rgba(210,190,150,.6)','smoke');
  h.walk+=s*.2;if(Math.abs(dx)>2)h.face=dx>0?1:-1;
  if(l<=s){h.x=h.tx;h.y=h.ty;h.moving=false;h.plot.anchors=D.fly?[]:anchorsFor(G.L,h.x,h.y)}else{h.x+=dx/l*s;h.y+=dy/l*s}}
/* following a tapped enemy: walk (or fly) to it and fight it until it falls; a ranged hero stops once it is in reach */
function hkChase(h,dt){const e=h.focus;if(!e)return;h.focusT+=dt;if(!hkAlive(e)||h.focusT>15||(e.def.fly&&!h.def.range&&!h.def.fly)){h.focus=null;return}
  const D=h.def,d=Math.sqrt(d2(e.x,e.y,h.x,h.y)),want=D.fly?D.range*.6:D.range?D.range*.8:26;if(d<=want){if(h.moving&&!D.fly){h.moving=false;h.plot.anchors=anchorsFor(G.L,h.x,h.y)}else if(h.moving)h.moving=false;return}
  let x=e.x,y=e.y;if(D.range&&!D.fly){const k=(d-want*.9)/d;x=h.x+(e.x-h.x)*k;y=h.y+(e.y-h.y)*k}
  if(!D.fly){const r=roadPoint(x,y,120)||roadPoint(e.x,e.y,120);if(!r){h.focus=null;return}x=r.x;y=r.y}else y-=20;   /* no road by the spot in reach: head for the foe's own road */
  if(Math.abs(h.tx-x)>4||Math.abs(h.ty-y)>4||!h.moving){h.tx=clamp(x,30,FW-30);h.ty=clamp(y,D.fly?96:70,FH-40);if(!h.moving){h.moving=true;releaseFrom(h)}}}
const hkPick=(h,r)=>{const f=h.focus;if(f&&hkAlive(f)&&d2(f.x,f.y,h.x,h.y)<=r*r&&(h.def.range||h.def.fly||!f.def.fly))return f;return null};
/* one blow, shot or dive when ready; moving, a ranged hero shoots at 70% pace and a fighter strikes what she bumps into */
function hkAttack(h,dt,moving){const D=h.def;h.cd-=dt*(1+drumAt(h.x,h.y,'haste'))*(moving?.7:1);if(h.cd>0)return;
  const dmg=D.dmg*(1+.3*perk('h2'))*(1+drumAt(h.x,h.y,'hero'))*HK_STAT[hkRank(h)-1];
  if(D.fly){const tg=hkPick(h,D.range)||findTarget(h.x,h.y,D.range,true,true,0,null,h);if(!tg){h.cd=.1;return}h.cd=D.rate;h.atkT=h.atkMax=.9;h.face=tg.x>=h.x?1:-1;h.dive={e:tg,t:0,T:.9,hit:false,dmg,ox:tg.x-h.x,oy:tg.y-h.y};SFX.hatk(h);return}
  if(D.range){const tg=hkPick(h,D.range)||findTarget(h.x,h.y,D.range,true,true,0,null,h);if(!tg){h.cd=.1;return}h.cd=D.rate;h.atkT=h.atkMax=.34;h.face=tg.x>=h.x?1:-1;const dist=Math.hypot(tg.x-h.x,tg.y-h.y);
    if(h.kind==='hunter'){h.shots++;const crit=h.shots%5===0,x0=h.x+h.face*16,y0=h.y-44;G.projs.push({k:'arrow',x0,y0,x1:tg.x,y1:aimY(tg),tgt:tg,dmg:crit?dmg*3:dmg,crit,burn:false,t:0,dur:clamp(dist/620,.1,.45),h:10,x:x0,y:y0,px:x0,py:y0})}
    else if(h.kind==='witch'){const x0=h.x+h.face*15,y0=h.y-68,y1=tg.y-(tg.def.fly?46:4);G.projs.push({k:'fball',x0,y0,x1:tg.x,y1,dmg,r:D.splash,t:0,dur:clamp(dist/340,.25,.7),h:24,x:x0,y:y0,px:x0,py:y0})}
    else hkShot('soul',h,tg,dmg,clamp(dist/420,.15,.5));
    SFX.hatk(h);return}
  let tg=hkPick(h,moving?34:56);if(!tg)for(const e of h.slots)if(e&&!e.dead&&e.state==='attack'){tg=e;break}
  if(!tg){let bd=(moving?30:56)**2;for(const e of G.enemies){if(e.dead||e.def.fly||e.pre||e.under)continue;const d=d2(e.x,e.y,h.x,h.y);if(d<bd){bd=d;tg=e}}}
  if(tg){h.cd=D.rate;h.atkT=h.atkMax=.3;h.face=tg.x>=h.x?1:-1;hurt(tg,dmg,'phys');part(tg.x,aimY(tg),rand(-30,30),rand(-60,-20),.25,4,'#fff','star');SFX.hatk(h)}else h.cd=.1}

/* ---------- things in flight: soul bolts, Hob's mallet, Corin's pinning arrow, the phoenix, eyrie, hands, barrow, streak ---------- */
function hkShot(k,h,e,dmg,T){const x0=h.x+h.face*(k==='mallet'?10:k==='soul'?40:16),y0=h.y-(k==='mallet'?58:k==='soul'?82:44);G.hb.fx.push({k,x0,y0,e,dmg,t:k==='mallet'?-.16:0,T,x:x0,y:y0,hit:false,h})}
function hkFx(h,dt){const F=G.hb&&G.hb.fx;if(!F)return;
  for(let i=F.length-1;i>=0;i--){const f=F[i];if(f.h&&f.h!==h)continue;f.t+=dt;
    if(f.k==='soul'||f.k==='mallet'||f.k==='pin'){if(f.t<0)continue;const e=f.e;if(!f.hit){const u=Math.min(1,f.t/f.T),tx=e?e.x:f.x,ty=e?aimY(e):f.y;f.x=lerp(f.x0,tx,u);f.y=lerp(f.y0,ty,u)-Math.sin(u*Math.PI)*(f.k==='mallet'?40:f.k==='soul'?18:8);
        if(u>=1){f.hit=true;f.t=0;if(e&&!e.dead)hkLand(f,e);if(f.k!=='mallet'){F.splice(i,1);continue}}}
      else{const u=Math.min(1,f.t/.3);f.x=lerp(f.x,h.x+h.face*10,u);f.y=lerp(f.y,h.y-40,u);if(u>=1||h.dead){F.splice(i,1);continue}}continue}
    if(f.k==='phoenix'||f.k==='eyrie'){const p=f.path;if(!p){F.splice(i,1);continue}f.d+=f.v*dt;const o=pathAt(p,clamp(f.d,0,p.len),{});f.x=o.x;f.y=o.y;f.tx=o.tx;f.ty=o.ty;
      if(f.d>=-40&&f.d<=p.len+40)for(const e of G.enemies){if(!hkAlive(e)||f.hit.includes(e.uid))continue;const fy=e.def.fly?e.y-46:e.y;if(d2(e.x,fy,f.x,f.y-(e.def.fly?46:0))>48*48&&!(e.path===p&&Math.abs(e.d-f.d)<34))continue;
        f.hit.push(e.uid);if(f.k==='phoenix'){hurt(e,f.dmg,'true');e.burnT=Math.max(e.burnT||0,4);e.charT=G.time;part(e.x,aimY(e),rand(-40,40),rand(-80,-30),.5,5,'#ff9a3c','dot')}
        else{hurt(e,f.dmg,'phys');if(e.def.fly)hkGround(e,4);part(e.x,aimY(e),rand(-30,30),rand(-70,-20),.3,4,'#fff','star')}}
      if(f.d<-60){F.splice(i,1);continue}continue}
    if(f.t>=f.T){F.splice(i,1);continue}}
  /* the King's banner and the price on a head run out */
  const b=G.hb.banner;if(b){b.t+=dt;if(b.t>=b.T)G.hb.banner=null}
  const p=G.hb.prize;if(p){if(!p.prize||p.dead){G.hb.prize=null}else{p.prize.t+=dt;if(p.prize.t>=p.prize.T){text('The price runs out',p.x,aimY(p)-30,'#ffcf8a',16);p.prize=null;G.hb.prize=null}}}}
function hkLand(f,e){const h=G.hero,boss=!!e.def.boss;
  if(f.k==='soul'){hurt(e,f.dmg,'magic');part(e.x,aimY(e),rand(-30,30),rand(-50,-20),.4,4,DEAD?'#9fd0ff':'#bfe6ff','star')}
  else if(f.k==='mallet'){hurt(e,f.dmg,'phys');e.stunT=Math.max(e.stunT||0,boss?.5:1.2);SFX.clang();part(e.x,aimY(e),rand(-30,30),rand(-80,-30),.35,4,'#fff','star');text('Stunned',e.x,aimY(e)-24,'#dfe5ee',14)}
  else if(f.k==='pin'){hurt(e,f.dmg,'phys');e.stunT=Math.max(e.stunT||0,boss?1:2.5);e.pinT=boss?1:2.5;if(e.def.fly){hkGround(e,4);text('Brought down',e.x,e.y-70,'#ffe08a',15)}else text('Pinned',e.x,aimY(e)-24,'#ffe08a',14);SFX.clang()}}
/* a flyer brought down walks the road for a while: its own copy of its kind, without wings, until it takes off again */
function hkGround(e,T){if(e.gnd){e.gnd.T=Math.max(e.gnd.T,T);return}if(!e.def.fly||e.def.boss)return;e.gnd={def:e.def,T};e.def=Object.assign({},e.def,{fly:false});
  for(let i=0;i<6;i++)part(e.x+rand(-10,10),e.y-rand(0,30),rand(-40,40),rand(-60,-10),rand(.3,.6),rand(4,7),'rgba(200,190,170,.6)','smoke')}
{const u0=updEnemy;updEnemy=function(e,dt){
  if(e.gnd){e.gnd.T-=dt;if(e.gnd.T<=0){const t=e.tower;if(t){if(e.slot>=0&&t.slots)t.slots[e.slot]=null;e.tower=null;e.slot=-1;if(!e.dead)e.state='walk'}e.def=e.gnd.def;e.gnd=null}}
  if(e.pinT>0)e.pinT-=dt;if(e.liftT>0){hkHeld(e,dt);return}
  u0(e,dt)}}

/* ---------- the quick skills ---------- */
function heroQuick(x,y){const h=G.hero;if(!h||h.dead||h.qCd>0||G.paused||G.over||h.stunT>0||h.carry||h.zip||h.dash)return false;const Q=h.def.q;if(!Q)return false;
  const aim=x!=null&&y!=null&&isFinite(x)&&isFinite(y);if(!HK_Q[h.kind](h,aim?x:null,aim?y:null,hkPow(h))){SFX.deny();return false}
  h.qCd=Q.cd*(1-.25*perk('h5'));h.qA=0;hkRenown(h,3);text(Q.name,h.x,h.y-h.def.top[0]*1.12-30,'#cfe2ff',18);return true}
/* the enemy a skill aimed at (x,y) means, or the best one in reach */
function hkFoe(h,x,y,R,ok){let best=null,bs=-1e18;for(const e of G.enemies){if(!hkAlive(e)||!ok(e))continue;const dh=d2(e.x,e.y,h.x,h.y);if(dh>R*R)continue;
    const sc=x!=null?-d2(e.x,e.y,x,y):(e.d/(e.path.len||1))*1000+(e.def.fly?500:0);if(sc>bs){bs=sc;best=e}}
  if(best&&x!=null&&d2(best.x,best.y,x,y)>90*90)return null;return best}
const HK_Q={
  warden(h,x,y,pw){let tx,ty;if(x!=null){tx=x;ty=y}else{const e=hkFoe(h,null,null,170,e=>!e.def.fly);if(!e)return false;tx=e.x;ty=e.y}
    const l=Math.hypot(tx-h.x,ty-h.y)||1,k=Math.min(1,120/l),r=roadPoint(h.x+(tx-h.x)*k,h.y+(ty-h.y)*k,70);if(!r)return false;
    releaseFrom(h);h.moving=false;h.focus=null;h.dash={x0:h.x,y0:h.y,x1:r.x,y1:r.y,t:0,T:.3,hit:[],dmg:30*G.L.hpMul*pw};h.face=r.x>=h.x?1:-1;hkS('sk_rush',h.x,SFX.boom);G.shake=Math.max(G.shake,.15);return true},
  mason(h,x,y,pw){const e=x==null&&hkFoe(h,null,null,160,e=>e.state==='attack'&&!!e.tower&&!e.tower.hero)||hkFoe(h,x,y,160,e=>true);if(!e)return false;
    h.face=e.x>=h.x?1:-1;hkShot('mallet',h,e,40*G.L.hpMul*pw,clamp(Math.hypot(e.x-h.x,e.y-h.y)/480,.18,.4));hkS('sk_mallet',h.x,SFX.tap);return true},
  hunter(h,x,y,pw){const e=hkFoe(h,x,y,240,e=>true);if(!e)return false;h.face=e.x>=h.x?1:-1;h.atkT=h.atkMax=.34;
    hkShot('pin',h,e,h.def.dmg*2*pw,clamp(Math.hypot(e.x-h.x,e.y-h.y)/700,.1,.35));hkS('sk_pin',h.x,SFX.arrow);return true},
  witch(h,x,y,pw){let tx,ty;if(x!=null){const l=Math.hypot(x-h.x,y-h.y)||1,k=Math.min(1,220/l);tx=h.x+(x-h.x)*k;ty=h.y+(y-h.y)*k}
    else{let n=null,bd=220*220;for(const e of G.enemies)if(hkAlive(e)&&!e.def.fly){const d=d2(e.x,e.y,h.x,h.y);if(d<bd){bd=d;n=e}}if(!n)return false;const l=Math.sqrt(bd)||1;tx=h.x+(h.x-n.x)/l*190;ty=h.y+(h.y-n.y)/l*190}
    const r=roadPoint(tx,ty,90);if(!r)return false;const x0=h.x,y0=h.y;fx({k:'fire',x:x0,y:y0,r:42,life:3,tick:0});fx({k:'flash',x:x0,y:y0-30,r:40,life:.25});
    for(const e of G.enemies)if(hkAlive(e)&&!e.def.fly&&d2(e.x,e.y,x0,y0)<50*50){hurt(e,30*G.L.hpMul*pw,'true');e.burnT=Math.max(e.burnT||0,3)}
    for(let i=0;i<16;i++)part(x0+rand(-14,14),y0-rand(10,60),rand(-70,70),rand(-110,-20),rand(.4,.8),rand(3,5),'#ffb24a','dot');
    releaseFrom(h);h.x=h.tx=r.x;h.y=h.ty=r.y;h.moving=false;h.focus=null;h.plot.anchors=anchorsFor(G.L,h.x,h.y);G.hb.fx.push({k:'step',x:h.x,y:h.y,t:0,T:.6,h});hkS('sk_step',h.x,SFX.fire);return true},
  keeper(h,x,y,pw){let px=x,py=y;if(px!=null){const l=Math.hypot(px-h.x,py-h.y),k=l>260?260/l:1;px=h.x+(px-h.x)*k;py=h.y+(py-h.y)*k}
    else{let bn=0;for(const e of G.enemies){if(!hkAlive(e)||e.def.fly||d2(e.x,e.y,h.x,h.y)>240*240)continue;let n=0;for(const o of G.enemies)if(hkAlive(o)&&!o.def.fly&&d2(o.x,o.y,e.x,e.y)<50*50)n++;if(n>bn){bn=n;px=e.x;py=e.y}}if(!bn)return false}
    let n=0;for(const e of G.enemies)if(hkAlive(e)&&!e.def.fly&&d2(e.x,e.y,px,py)<50*50){e.stunT=Math.max(e.stunT||0,(e.def.boss?1:2)*pw/HK_POW[0]);n++}
    G.hb.fx.push({k:'hands',x:px,y:py,t:0,T:2,h});h.face=px>=h.x?1:-1;hkS('sk_hands',px,()=>SFX.chime?SFX.chime(0):SFX.tap());return true},
  rider(h,x,y,pw){const e=hkFoe(h,x,y,220,e=>!e.def.fly&&!bigOne(e));if(!e)return false;
    h.moving=false;h.focus=null;h.face=e.x>=h.x?1:-1;h.carry={e,t:0,T:1.1,sw:.24,x0:h.x,y0:h.y,grab:false,dmg:40*G.L.hpMul*pw};hkS('sk_talon',h.x,()=>SFX.hatk(h));return true}};
/* Aveline's charge: she runs through, knocking small ones back along the road */
function hkDash(h,dt){const S=h.dash;S.t+=dt;const u=Math.min(1,S.t/S.T);h.x=lerp(S.x0,S.x1,u);h.y=lerp(S.y0,S.y1,u);h.walk+=dt*30;
  if(vrand()<dt*30)part(h.x+vrand(-8,8),h.y,vrand(-30,30),vrand(-30,-8),vrand(.3,.5),vrand(5,8),DEAD?'rgba(80,40,40,.5)':'rgba(210,190,150,.6)','smoke');
  for(const e of G.enemies){if(!hkAlive(e)||e.def.fly||S.hit.includes(e.uid)||d2(e.x,e.y,h.x,h.y)>26*26)continue;S.hit.push(e.uid);hurt(e,S.dmg,'phys');
    if(!bigOne(e)&&e.path){const t=e.tower;if(t&&t!==h){if(e.slot>=0&&t.slots)t.slots[e.slot]=null;e.tower=null;e.slot=-1;e.state='walk'}e.d=Math.max(2,e.d-40);place(e);e.stunT=Math.max(e.stunT||0,.6)}
    part(e.x,aimY(e),rand(-40,40),rand(-80,-30),.3,4,'#fff','star');SFX.clang()}
  if(u>=1){h.dash=null;h.tx=h.x;h.ty=h.y;h.moving=false;h.plot.anchors=anchorsFor(G.L,h.x,h.y)}}
/* Tamsin carrying what she snatched: it hangs from Gale's talons, then is thrown back up the road */
function hkCarry(h,dt){const C=h.carry,e=C.e;C.t+=dt;if(!e||e.dead){h.carry=null;return}
  if(!C.grab){const u=Math.min(1,C.t/C.sw);h.x=lerp(C.x0,e.x,u);h.y=lerp(C.y0,e.y-14,u);if(u<1)return;if(!hkAlive(e)){h.carry=null;return}
    const t=e.tower;if(t){if(e.slot>=0&&t.slots)t.slots[e.slot]=null;e.tower=null;e.slot=-1}e.state='walk';C.grab=true;C.t=0;e.liftT=C.T;h.tx=h.x;h.ty=h.y-30;h.moving=true;return}
  if(C.t>=C.T){h.carry=null;hkDrop(e,C.dmg)}}
function hkHeld(e,dt){const h=(G.heroes||[]).find(x=>x&&x.carry&&x.carry.e===e)||G.hero;e.liftT-=dt;if(!h||h.dead||!h.carry||h.carry.e!==e){e.liftT=0;hkDrop(e,0);return}
  const g=typeof gr_grip==='function'?gr_grip(h.moving?h.walk:0,G.time,{carry:true}):HK_GRIP;e.x=h.x+h.face*g[0]*1.12;e.y=h.y+g[1]*1.12+(e.def.h||30)*.8;e.walk=(e.walk||0)+dt*3;if(e.liftT<=0)e.liftT=.01}
const HK_GRIP=[10,-30];
function hkDrop(e,dmg){e.liftT=0;if(e.dead)return;if(e.path){e.d=Math.max(4,e.d-150);place(e)}e.state='walk';if(dmg)hurt(e,dmg,'phys');e.stunT=Math.max(e.stunT||0,.8);
  fx({k:'ring',x:e.x,y:e.y,r0:6,r1:34,life:.35,col:'210,190,150',lw:4});for(let i=0;i<6;i++)part(e.x+rand(-10,10),e.y,rand(-50,50),rand(-40,-10),rand(.3,.5),rand(5,8),'rgba(210,190,150,.6)','smoke');
  if(!e.dead)text('Thrown back',e.x,aimY(e)-24,'#ffe08a',14);SFX.boom()}
/* a dive: the strike lands a little before the middle of it */
function hkDive(h,dt){const V=h.dive;V.t+=dt;const e=V.e;if(e&&!e.dead){V.ox=e.x-h.x;V.oy=e.y-h.y}if(!V.hit&&V.t>=V.T*.4){V.hit=true;if(e&&!e.dead&&hkAlive(e)){hurt(e,V.dmg,'phys');part(e.x,aimY(e),rand(-30,30),rand(-60,-20),.3,4,'#fff','star');SFX.clang()}}
  if(V.t>=V.T)h.dive=null}
/* Thunder dive: she flies down the streak */
function hkZip(h,dt){const Z=h.zip;Z.t+=dt;const u=Math.min(1,Z.t/Z.T);h.x=lerp(Z.x0,Z.x1,u);h.y=lerp(Z.y0,Z.y1,u);if(u>=1){h.zip=null;h.tx=h.x;h.ty=h.y;h.moving=false}}

/* ---------- the paid skills ---------- */
function heroPaid(){const h=G.hero;if(!h||h.dead||G.paused||G.over||h.rCd>0||h.carry||h.zip)return false;const R=h.def.r;if(!R)return false;const cost=hkFree()?0:hkCost(h);
  if(G.gold<cost){SFX.deny();text('Not enough gold',h.x,h.y-h.def.top[0]*1.12-30,'#ff9b8c',17);return false}
  if(!HK_R[h.kind](h,hkPow(h))){SFX.deny();return false}
  G.gold-=cost;h.rN=(h.rN||0)+1;h.rCd=HK_REST;h.skA=0;hkRenown(h,6);if(cost)text('-'+cost,h.x+26,h.y-h.def.top[0]*1.12-8,'#ffe08a',17);
  text(R.name,h.x,h.y-h.def.top[0]*1.12-30,'#ffd27a',20);if(SFX.coin)SFX.coin();return true}
const HK_R={
  warden(h,pw){G.hb.banner={x:h.x,y:h.y,t:0,T:12*(pw>1.3?1.2:1)};h.hp=Math.min(h.maxHp,h.hp+h.maxHp*.4);healSpark(h,10);fx({k:'ring',x:h.x,y:h.y,r0:14,r1:150,life:.8,col:'255,224,138',lw:6});hkS('sk_banner',h.x,SFX.oath);return true},
  mason(h,pw){const r=hkRoadAt(h.x,h.y,90);if(!r)return false;const walls=G.troops.filter(u=>u.summon&&u.kind==='wall');if(walls.length>=2)hkGone(walls[0],'crumble');
    hkSummon('wall',r.x,r.y,{hp:500*pw,block:3,dmg:0,life:1e9,top:30,face:h.face});hkS('sk_wall',r.x,SFX.build);return true},
  hunter(h,pw){let best=null;for(const e of G.enemies)if(hkAlive(e)&&(!best||e.hp>best.hp))best=e;if(!best)return false;const old=G.hb.prize;if(old&&old.prize)old.prize=null;
    const b=!!best.def.boss;best.prize={t:0,T:b?25:15,pay:b?200:100,by:h.owner!=null?h.owner:plSeat()};G.hb.prize=best;text('A price on its head',best.x,aimY(best)-34,'#ffcf5a',17);hkS('sk_bounty',best.x,SFX.arrow);return true},
  witch(h,pw){for(const p of G.L.P)G.hb.fx.push({k:'phoenix',path:p,d:p.len+30,v:-520,t:0,T:99,hit:[],dmg:90*G.L.hpMul*pw,x:0,y:0,tx:1,ty:0,h});G.shake=Math.max(G.shake,.2);hkS('sk_phoenix',null,SFX.fire);return true},
  keeper(h,pw){const r=hkFront(h,26);if(!r)return false;hkSummon('king',r.x,r.y,{hp:1400*pw,block:4,dmg:45*G.L.hpMul*pw,rate:1.5,life:25,top:84,sweep:50,face:hkFaceIn(r.tx)});G.shake=Math.max(G.shake,.3);hkS('sk_king',r.x,SFX.boom);return true},
  rider(h,pw){G.L.P.forEach(p=>{for(let i=0;i<3;i++)G.hb.fx.push({k:'eyrie',path:p,d:p.len+60+i*70,v:-620,i,t:0,T:99,hit:[],dmg:60*G.L.hpMul*pw,x:0,y:0,tx:1,ty:0,h})});hkS('sk_eyrie',null,()=>SFX.hatk(h));return true}};
/* the road point a little in front of a hero (toward the enemies: down the road's distance), on the nearest road */
const hkFaceIn=tx=>tx>0?-1:1;
function hkFront(h,ahead){const r=hkRoadAt(h.x,h.y,140);if(!r)return null;const o=pathAt(r.path,clamp(r.d-ahead,8,r.path.len-8),{});return{x:o.x,y:o.y,path:r.path,d:clamp(r.d-ahead,8,r.path.len-8),tx:o.tx,ty:o.ty}}

/* ---------- the big skills (in place of 045-extra.js's heroSkill) ---------- */
heroSkill=function(){const h=G.hero;if(!h||h.dead||h.skillCd>0||G.paused||G.over||h.carry||h.zip||h.dash)return false;const D=h.def,pw=hkPow(h);
  if(h.kind==='mason'){let n=0;
    if(G.dead){for(const p of G.plots){if(p.grave&&!p.tower&&p.grave.n>0&&d2(p.x,p.y,h.x,h.y)<200*200){p.grave.n=0;n++}}const cs=G.corpses;for(let i=cs.length-1;i>=0;i--){const o=cs[i];if(o.boss||d2(o.x,o.y,h.x,h.y)>200*200)continue;cs.splice(i,1);Gore.ash(o.x,o.y+2,12);n++}
      for(const t of G.towers)if(!t.dead&&d2(t.x,t.y,h.x,h.y)<160*160){t.ward=Math.max(t.ward,3);n++}if(!n){SFX.deny();return false}SFX.chime(0);SFX.oath();fx({k:'ring',x:h.x,y:h.y,r0:14,r1:200,life:.7,col:'255,236,190',lw:7})}
    else{for(const t of G.towers){if(t.dead||t.buildT<1||t.type==='gate'||d2(t.x,t.y,h.x,h.y)>160*160)continue;n++;t.hp=Math.min(t.maxHp,t.hp+t.maxHp*.35*pw);t.ward=Math.max(t.ward,3);t.burnT=0;t.burnN=0;t.scafT=1.2;healSpark(t,10);fx({k:'ring',x:t.x,y:t.y-4,r0:8,r1:60,life:.6,col:'255,230,140',lw:5})}
      for(const u of G.troops)if(u.summon&&u.kind==='wall'&&!u.dead&&d2(u.x,u.y,h.x,h.y)<160*160){u.hp=Math.min(u.maxHp,u.hp+u.maxHp*.35*pw);n++}
      if(!n){SFX.deny();return false}SFX.build();SFX.oath();G.shake=Math.max(G.shake,.25);fx({k:'ring',x:h.x,y:h.y,r0:14,r1:160,life:.6,col:'255,224,138',lw:6})}}
  else if(h.kind==='warden'){h.ward=6;G.shake=Math.max(G.shake,.4);SFX.boom();SFX.clang();const R=115*(pw>1.3?1.2:1);fx({k:'ring',x:h.x,y:h.y,r0:14,r1:R+5,life:.5,col:'255,224,138',lw:7});fx({k:'ring',x:h.x,y:h.y,r0:6,r1:90,life:.4,col:'255,255,255',lw:3});
    for(const e of G.enemies){if(e.dead||e.def.fly)continue;if(d2(e.x,e.y,h.x,h.y)<R*R){e.stunT=Math.max(e.stunT,e.def.boss?1:2.5);e.frozen=false;hurt(e,50*G.L.hpMul*pw,'true')}}}
  else if(h.kind==='hunter'){const list=G.enemies.filter(e=>!e.dead&&d2(e.x,e.y,h.x,h.y)<300*300).sort((a,b)=>(a.path.len-a.d)-(b.path.len-b.d)).slice(0,Math.round(10*(pw>1.3?1.3:1)));if(!list.length){SFX.deny();return false}SFX.arrow();
    list.forEach((tg,i)=>{const x0=h.x+h.face*16,y0=h.y-44;G.projs.push({k:'arrow',x0,y0,x1:tg.x,y1:aimY(tg),tgt:tg,dmg:D.dmg*3*pw,crit:true,quiet:true,burn:false,t:-i*.07,dur:clamp(Math.hypot(tg.x-h.x,tg.y-h.y)/700,.1,.45),h:16,x:x0,y:y0,px:x0,py:y0})})}
  else if(h.kind==='witch'){const tg=findTarget(h.x,h.y,340,true,true);if(!tg){SFX.deny();return false}const x=tg.x,y=tg.y;G.projs.push({k:'meteor',x0:x+190,y0:y-560,x1:x,y1:y,dmg:110*G.L.hpMul*pw,t:0,dur:.42,h:0,x:x+190,y:y-560,px:x+190,py:y-560});fx({k:'fire',x,y,r:82*(pw>1.3?1.15:1),life:6.4,tick:.45})}
  else if(h.kind==='keeper'){const a=hkRoadAt(h.x,h.y,150);if(!a){SFX.deny();return false}const p=a.path,d0=clamp(a.d-34,10,p.len-10),n=pw>1.3?6:5;
    for(let i=0;i<n;i++){const d=clamp(d0-i*20,8,p.len-8),o=pathAt(p,d,{}),s=(i%2?1:-1)*10;hkSummon('wight',clamp(o.x-o.ty*s,30,FW-30),clamp(o.y+o.tx*s,70,FH-40),{hp:160*pw,block:1,dmg:14*G.L.hpMul*pw,rate:.9,life:20,top:46,rise:-i*.12,face:hkFaceIn(o.tx)})}
    const m=pathAt(p,d0-30,{});G.hb.fx.push({k:'cairn',x:m.x,y:m.y,t:0,T:1,h});G.shake=Math.max(G.shake,.3);hkS('sk_barrow',m.x,()=>{SFX.boom();SFX.chime&&SFX.chime(0)})}
  else if(h.kind==='rider'){let tg=null,bd=-1;for(const e of G.enemies)if(hkAlive(e)&&e.path&&d2(e.x,e.y,h.x,h.y)<420*420&&e.d>bd){bd=e.d;tg=e}if(!tg){SFX.deny();return false}
    const p=tg.path,d1=clamp(tg.d+60,0,p.len),d0=clamp(d1-300,0,p.len),a=pathAt(p,d1,{}),b=pathAt(p,d0,{});
    for(const e of G.enemies){if(!hkAlive(e))continue;const on=e.path===p&&e.d>=d0-12&&e.d<=d1+12;if(!on)continue;hurt(e,120*G.L.hpMul*pw,'true');e.stunT=Math.max(e.stunT||0,e.def.boss?.75:1.5);if(e.def.fly)hkGround(e,4)}
    G.hb.fx.push({k:'streak',x0:a.x,y0:a.y-12,x1:b.x,y1:b.y-12,t:0,T:.9,h});h.zip={x0:h.x,y0:h.y,x1:b.x,y1:b.y-24,t:0,T:.35};h.face=b.x>=h.x?1:-1;h.focus=null;G.shake=Math.max(G.shake,.35);hkS('sk_thunder',h.x,()=>{SFX.boom();if(SFX.zap)SFX.zap()})}
  h.skillCd=HSK(D).cd*(1-.25*perk('h5'));h.atkT=h.atkMax=.34;h.skA=0;hkRenown(h,8);text(HSK(D).name,h.x,h.y-h.def.top[0]*1.12-30,'#ffe08a',21);return true};

/* ---------- summons: soldiers of the hero's that stand where they rose, hold the road, fight, and go when their time is up ---------- */
const HK_HOME={dead:false,q:{},x:0,y:0,type:'summon',lvl:1,def:{top:[0]}};
function hkSummon(kind,x,y,o){const block=o.block||0,u={troop:true,hero:true,summon:true,type:'troop',kind,home:HK_HOME,i:0,etype:o.etype||null,
    def:{top:[o.top||44],armor:[o.armor||0],short:'',respawn:0,dmg:o.dmg||0,rate:o.rate||1,speed:0,block,range:0,brange:0},lvl:1,br:null,shot:null,
    x,y,tx:x,ty:y,hp:Math.round(o.hp),maxHp:Math.round(o.hp),dead:false,downT:0,buildT:1,ward:0,lastHit:-99,slots:new Array(block).fill(null),plot:{anchors:[]},moving:false,
    cd:.6,atkT:0,walk:0,face:o.face||1,shakeT:0,hunt:null,life:o.life,rise:o.rise||0,sweep:o.sweep||0,big:!!o.big};
  G.troops.push(u);return u}
function hkGone(u,how){if(u.dead&&!G.troops.includes(u))return;u.dead=true;releaseFrom(u);const i=G.troops.indexOf(u);if(i>=0)G.troops.splice(i,1);
  const blue=u.kind!=='wall';for(let i=0;i<(u.kind==='king'?16:8);i++)part(u.x+rand(-12,12),u.y-rand(0,u.def.top[0]),rand(-30,30),rand(-70,-20),rand(.5,1),rand(4,8),blue?(DEAD?'rgba(140,190,255,.55)':'rgba(170,215,255,.6)'):'rgba(170,160,150,.7)',blue?'smoke':'chunk');
  if(how==='crumble'||u.kind==='wall')SFX.crumble?SFX.crumble():SFX.tap()}
{const u0=updTroop;updTroop=function(u,dt){if(u.summon){hkSummonTick(u,dt);return}u0(u,dt)}}
{const d0=heroDown;heroDown=function(h){if(h&&h.summon){hkGone(h,'die');return}const mine=h&&h.owner!=null&&(G.heroes||[]).includes(h);
  if(mine&&h.banner&&!h.dead){h.hp=1;h.ward=Math.max(h.ward,.5);text('She stands',h.x,h.y-80,'#ffe08a',16);return}
  if(mine){h.carry=null;h.focus=null;h.dive=null;h.zip=null;h.dash=null}return d0(h)}}
function hkSummonTick(u,dt){u.life-=dt;if(u.life<=0){hkGone(u,'fade');return}if(u.rise<1){u.rise=Math.min(1,u.rise+dt/.9);if(u.rise<.55)return}
  if(!u.anch){u.anch=1;u.plot.anchors=anchorsFor(G.L,u.x,u.y)}
  if(u.stunT>0){u.stunT-=dt;return}if(u.atkT>0)u.atkT-=dt;if(u.shakeT>0)u.shakeT-=dt;const D=u.def;if(!D.dmg)return;
  u.cd-=dt;if(u.cd>0)return;let tg=null;for(const e of u.slots)if(e&&!e.dead&&e.state==='attack'){tg=e;break}
  const reachR=u.kind==='king'?56:44;if(!tg){let bd=reachR*reachR;for(const e of G.enemies){if(!hkAlive(e)||e.def.fly)continue;const d=d2(e.x,e.y,u.x,u.y);if(d<bd){bd=d;tg=e}}}
  if(!tg){u.cd=.12;return}u.cd=D.rate;u.atkT=.4;u.face=tg.x>=u.x?1:-1;hurt(tg,D.dmg,'phys');part(tg.x,aimY(tg),rand(-30,30),rand(-60,-20),.25,3.5,DEAD?'#9fd0ff':'#cfe8ff','star');
  if(u.sweep)for(const e of G.enemies){if(e===tg||!hkAlive(e)||e.def.fly)continue;if(d2(e.x,e.y,u.x+u.face*20,u.y)<u.sweep*u.sweep)hurt(e,D.dmg*.6,'phys')}
  if(rand()<.35)SFX.clang()}

/* ---------- deaths: renown, Osric's Risen, the price paid ---------- */
{const k0=kill;kill=function(e,reward){const was=e.dead,nc=G.corpses?G.corpses.length:0;k0(e,reward);if(was||!e.dead||!G.hb||G.demo)return;
  if(e.prize){const P=e.prize;e.prize=null;const hh=(G.heroes||[]).find(x=>x&&x.prize===e);if(hh)hh.prize=null;if(reward&&P.t<P.T){const w=SIM.owner;if(P.by!=null)SIM.owner=P.by;G.gold+=P.pay;SIM.owner=w;text('+'+P.pay+' bounty',e.x,aimY(e)-40,'#ffd24d',22);if(SFX.coin)SFX.coin()}}
  if(!reward)return;for(const h of(G.heroes||[G.hero])){if(!h||h.dead)continue;const d=d2(e.x,e.y,h.x,h.y);if(d<150*150)hkRenown(h,Math.max(1,e.def.gold||1));
  /* Osric: the fallen rise for him (not bosses, flyers, or what was swallowed or blown apart); in the long night he takes the body first */
  if(h.kind==='keeper'&&d<h.def.raise*h.def.raise&&!e.def.boss&&!e.def.fly&&e.how!=='gone'&&e.how!=='blast'){const n=G.troops.filter(u=>u.summon&&u.kind==='risen'&&u.owner===h.owner).length;
    if(n<HK_CAP[hkRank(h)-1]){hkS('sk_risen',e.x);if(G.dead&&G.corpses&&G.corpses.length>nc)G.corpses.splice(nc,1);const w=SIM.owner;SIM.owner=h.owner;const pw=hkPow(h),big=bigOne(e);
      hkSummon('risen',e.x,e.y,{etype:e.type,hp:clamp(e.maxHp*.4,60,900)*pw/HK_POW[0],block:big?2:1,dmg:Math.max(8,e.def.dmg||8)*G.L.hpMul*.8*pw,rate:e.def.rate||1,life:12,top:e.def.h||30,face:e.path?hkFaceIn(pathAt(e.path,clamp(e.d,0,e.path.len),{}).tx):-1,big});SIM.owner=w;return}}}}}

/* ---------- the banner and the bounty work on everyone ---------- */
{const c0=critAt;critAt=function(x,y){const v=c0(x,y),b=G.hb&&G.hb.banner;return b&&d2(b.x,b.y,x,y)<150*150?v*1.15:v}}
{const h0=hurt;hurt=function(e,amt,kind,q,how){if(e&&e.prize)amt*=1.25;return h0.call(this,e,amt,kind,q,how)}}
{const f0=findTarget;findTarget=function(x,y,range,air,ground,minR,skip,own){const p=G.hb&&(G.heroes?(G.heroes.find(h=>h&&h.prize)||{}).prize:G.hb.prize);
  if(p&&p.prize&&hkAlive(p)&&(p.def.fly?air:ground)&&!(e=>e===skip||(skip&&skip.length&&skip.includes(e)))(p)){const d=d2(p.x,p.y,x,y);if(d<=range*range&&d>=(minR||0)**2&&!(p.fog&&d>6400)&&!p.dk)return p}
  return f0.apply(this,arguments)}}
