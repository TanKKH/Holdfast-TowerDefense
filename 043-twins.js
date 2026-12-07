
/* ================= twins at work =================
   TWIN_TICK[type](t,dt,l,B,top) runs from updTower for the five twins. The men of the Muster yard live in G.troops and use the hero's code path (held enemies, passers-by, javelins do not reach them).
   The engines of the road are G.engine (one a road, or null): a tap opens its card, Hire arms the aim (G.cast='engine'), a spot inside the fan fires it, and the boulder rolls on as one of G.rollers.
   The Crown: one level-3 tower a battle, after the Caldera is won. crownStat bends the crowned tower's numbers; the rest of its signature is inline where the tower fires. */

/* ---------- the Drum tower's earshot ---------- */
function drumAt(x,y,key){let best=0;for(const d of G.towers){if(d.type!=='drum'||d.dead||d.buildT<1)continue;const r=reach(d);if(d2(d.x,d.y,x,y)<r*r){const v=TS(d,key);if(v>best)best=v}}return best}
let critFxAt=-9;
/* a tower in a drum's earshot lands a critical now and then: double damage, a gold flash (throttled, the obelisk asks every frame) */
function critAt(x,y){const c=drumAt(x,y,'crit');if(!c||rand()>=c)return 1;if(G.time-(G.critFxAt==null?-9:G.critFxAt)>.25){G.critFxAt=G.time;fx({k:'flash',x,y:y-30,r:26,life:.14});for(let i=0;i<4;i++)part(x+rand(-10,10),y-30,rand(-40,40),rand(-70,-20),.3,3.5,'#ffd24d','star')}return 2}

/* ---------- the Crown ---------- */
const crownOpen=()=>G.sandbox||wonDay(4);
function crownStat(t,k,v){const B=t.br==='b',ty=t.type;
  if(k==='dmg')return v*CROWN.dmg;if(k==='range')return v*CROWN.range;
  if(ty==='bastion'&&B&&k==='block')return 9;if(ty==='farm'&&!B&&k==='rake')return .2;if(ty==='farm'&&B&&k==='vault')return 2;
  if(ty==='gate'&&!B&&k==='toll')return 5;if(ty==='gate'&&B&&k==='bounty')return 1.2;
  if(ty==='well'&&B&&k==='heal')return 45;if(ty==='drum'&&!B&&k==='heal')return v*2;if(ty==='drum'&&B&&k==='crit')return .5;
  if(ty==='muster'&&!B&&k==='troops')return 5;if(ty==='muster'&&B&&k==='troops')return 3;if(ty==='gallery'&&!B&&k==='archers')return 6;
  if(ty==='flail'&&B&&k==='stun')return 2;if(ty==='loom'&&B&&k==='silk')return v;
  return v}
function crownTower(t){if(t.crown||G.crowned||t.lvl<(t.def.max||3)||G.gold<CROWN.cost)return false;G.gold-=CROWN.cost;t.crown=true;G.crowned=t;t.spent+=CROWN.cost;t.maxHp=Math.round(t.maxHp*CROWN.hp);t.hp=t.maxHp;t.pop=1;
  const nb=blockOf(t.type,t.lvl-1,t.br);while(t.slots.length<nb)t.slots.push(null);if(t.type==='muster')musterTroops(t);
  SFX.chime(0);SFX.upgrade();SFX.horn();G.shake=Math.max(G.shake,.2);fx({k:'ring',x:t.x,y:t.y-4,r0:10,r1:90,life:.7,col:'255,224,138',lw:6});for(let i=0;i<24;i++)part(t.x+rand(-26,26),t.y-rand(0,t.def.top[t.lvl-1]),rand(-40,40),rand(-110,-40),rand(.6,1.1),rand(3,5),'#ffd24d','star');
  text('Crowned',t.x,t.y-t.def.top[t.lvl-1]-20,'#ffe08a',22);return true}

/* ---------- the Muster yard: men on the road ---------- */
const TROOP_KIND=['levy','arms','knight'];
const rallyCol=t=>t.lvl===1?'#b8552f':t.lvl===2?'#2f72b3':t.br==='b'?'#4f8a3a':'#e2c25c';
/* where the flag stands: the nearest road point to the yard, or wherever the player put it. Men stand along the road around it */
function rallyDefault(t){let best=null,bd=1e18;for(const p of G.L.P){const a=p.pts;for(let i=0;i<a.length;i+=2){const d=d2(a[i][0],a[i][1],t.x,t.y);if(d<bd){bd=d;best={x:a[i][0],y:a[i][1],path:p,d:i*STEP}}}}return best}
function rallySpot(t,x,y){const R=TS(t,'range');let best=null,bd=70*70;for(const p of G.L.P){const a=p.pts;for(let i=0;i<a.length;i+=2){const d=d2(a[i][0],a[i][1],x,y);if(d<bd&&d2(a[i][0],a[i][1],t.x,t.y)<=R*R){bd=d;best={x:a[i][0],y:a[i][1],path:p,d:i*STEP}}}}return best}
function troopPost(t,i,o){const r=t.q.rally,n=t.q.troops.length,along=[0,-18,18,-36,36,-54,54][i%7],side=(i%2?1:-1)*6;pathAt(r.path,clamp(r.d+along,8,r.path.len-LEAK-8),TMP);o.x=clamp(TMP.x-TMP.ty*side,30,FW-30);o.y=clamp(TMP.y+TMP.tx*side,70,FH-40);return o}
function troopDef(t){const h=!!TS(t,'hound'),bw=!!TS(t,'bow');return{hp:Math.round(TS(t,'thp')*(1+.15*perk('b1'))),dmg:TS(t,'tdmg'),rate:TS(t,'trate'),armor:TS(t,'tarmor'),spd:TS(t,'tspd'),resp:TS(t,'resp'),block:TS(t,'tblock')||1,hound:h,bow:bw,brange:bw?TS(t,'brange'):0,kind:h?'hound':bw?'ranger':TROOP_KIND[t.lvl-1]}}
/* raise (or re-raise after an upgrade) the yard's men: they come out of the gate and walk to the flag */
function musterTroops(t){const d=troopDef(t),n=TS(t,'troops');if(!t.q.rally)t.q.rally=rallyDefault(t);
  for(const u of t.q.troops||[])troopGone(u);t.q.troops=[];
  for(let i=0;i<n;i++){const u={troop:true,hero:true,type:'troop',kind:d.kind,home:t,i,def:{top:[d.hound?26:d.bow?44:40],armor:[d.armor],short:'',respawn:d.resp,dmg:d.dmg,rate:d.rate,speed:d.spd,block:d.block,range:0,brange:d.brange},lvl:1,br:null,shot:d.bow?{aim:0,draw:0,shot:0,volley:false}:null,
      x:t.x+rand(-6,6),y:t.y+6,tx:0,ty:0,hp:d.hp,maxHp:d.hp,dead:false,downT:.3*i,buildT:1,ward:0,lastHit:-99,slots:new Array(d.block).fill(null),plot:{anchors:[]},moving:false,cd:rand(.5),atkT:0,walk:rand(TAU),face:1,shakeT:0,hunt:null,fresh:true};
    u.dead=true;t.q.troops.push(u);G.troops.push(u)}}
function troopGone(u){u.dead=true;releaseFrom(u);const i=G.troops.indexOf(u);if(i>=0)G.troops.splice(i,1)}
function troopOut(u){const t=u.home;u.dead=false;u.hp=u.maxHp;u.x=t.x+rand(-4,4);u.y=t.y+8;u.plot.anchors=[];troopPost(t,u.i,TMP);u.tx=TMP.x;u.ty=TMP.y;u.moving=true;u.hunt=null;t.fire=1;u.fresh=false;if(!u.silent)SFX.tap()}
function setRally(t,s){t.q.rally=s;for(const u of t.q.troops){if(u.dead)continue;troopPost(t,u.i,TMP);u.tx=TMP.x;u.ty=TMP.y;u.moving=true;u.hunt=null;releaseFrom(u)}fx({k:'ring',x:s.x,y:s.y,r0:26,r1:6,life:.4,col:'255,224,138',lw:4});SFX.click()}
function updTroop(u,dt){const t=u.home,D=u.def;if(t.dead){troopGone(u);return}
  if(u.dead){u.downT-=dt;if(u.downT<=0)troopOut(u);return}if(u.stunT>0){u.stunT-=dt;return}
  if(u.ward>0)u.ward-=dt;if(u.atkT>0)u.atkT-=dt;if(u.shakeT>0)u.shakeT-=dt;
  /* the yard's men heal 3% of their health a second once nothing has struck them for 4 seconds */
  if(u.hp<u.maxHp&&G.time-u.lastHit>4){u.hp=Math.min(u.maxHp,u.hp+u.maxHp*.03*dt);if(rand()<dt*1.2)part(u.x+rand(-7,7),u.y-rand(14,30),0,rand(-26,-14),rand(.5,.8),rand(2.5,3.5),'#a8f58a','plus')}
  if(u.kind==='hound')return updHound(u,dt);
  if(u.moving){const dx=u.tx-u.x,dy=u.ty-u.y,l=Math.hypot(dx,dy),s=D.speed*dt;u.walk+=s*.2;if(Math.abs(dx)>2)u.face=dx>0?1:-1;
    if(l<=s){u.x=u.tx;u.y=u.ty;u.moving=false;u.plot.anchors=anchorsFor(G.L,u.x,u.y)}else{u.x+=dx/l*s;u.y+=dy/l*s}if(u.shot){u.shot.draw=0;u.shot.volley=false}return}
  if(u.kind==='ranger')return updRanger(u,dt);
  u.cd-=dt;if(u.cd>0)return;let tg=null;for(const e of u.slots)if(e&&!e.dead&&e.state==='attack'){tg=e;break}
  if(!tg){let bd=44*44;for(const e of G.enemies){if(e.dead||e.def.fly)continue;const d=d2(e.x,e.y,u.x,u.y);if(d<bd){bd=d;tg=e}}}
  if(tg){u.cd=D.rate;u.atkT=.3;u.face=tg.x>=u.x?1:-1;hurt(tg,D.dmg*critAt(u.x,u.y),'phys');part(tg.x,aimY(tg),rand(-30,30),rand(-60,-20),.25,3.5,'#fff','star');if(rand()<.4)SFX.clang()}else u.cd=.1}
/* a hound runs at the enemy nearest the gate within 220 of the flag; it pulls a Sapper down where it runs, and holds anyone else where it catches them */
function updHound(u,dt){const t=u.home,D=u.def,r=t.q.rally;let e=u.slots[0];
  if(e&&(e.dead||e.tower!==u)){u.slots[0]=null;e=null}
  if(e){u.face=e.x>=u.x?1:-1;u.cd-=dt;if(u.cd<=0){u.cd=D.rate;u.atkT=.3;hurt(e,D.dmg*critAt(u.x,u.y),'phys');part(e.x,aimY(e),rand(-30,30),rand(-60,-20),.25,3.5,'#fff','star')}return}
  let h=u.hunt;if(!h||h.dead||h.tower||h.def.fly||d2(h.x,h.y,r.x,r.y)>240*240){h=null;let bd=-1;for(const o of G.enemies){if(o.dead||o.def.fly||o.tower||o.riseT>0||d2(o.x,o.y,r.x,r.y)>220*220)continue;if(G.troops.some(v=>v!==u&&v.hunt===o&&!v.dead))continue;if(o.d>bd){bd=o.d;h=o}}u.hunt=h}
  const gx=h?h.x:u.tx,gy=h?h.y:u.ty,dx=gx-u.x,dy=gy-u.y,l=Math.hypot(dx,dy),s=D.speed*dt;
  if(!h&&l<=s){u.x=u.tx;u.y=u.ty;u.moving=false;return}
  if(h&&l<22){u.moving=false;u.face=h.x>=u.x?1:-1;
    if(h.def.sap){explode(h.x,h.y-10,46,true);hurtTower(u,60,null,'sap');h.how='blast';DIE.from(h.x,h.y+8);kill(h,true);u.hunt=null;text('Pulled down',h.x,aimY(h)-10,'#ffe08a',15);return}
    if(h.state==='walk'&&!h.tower){h.tower=u;h.slot=0;h.anchor={path:h.path,d:h.d,x:h.x,y:h.y};h.state='attack';h.cd=.3;u.slots[0]=h;u.hunt=null;u.atkT=.3}return}
  u.moving=true;u.walk+=s*.22;if(Math.abs(dx)>2)u.face=dx>0?1:-1;u.x+=dx/l*s;u.y+=dy/l*s}
/* a ranger of the Rangers' lodge holds one enemy at his post like the others, but fights with the bow:
   whoever he holds first, else the one nearest the gate within his reach, flyers too. The string comes back over the last half second of his reload (u.shot.draw);
   the arrow leaves his bow (RBOW, turned about his shoulder RSHO by the aim, 0470-rangerart.js) */
function rangerShoot(u,tg,dmg,volley){const S=u.shot,f=tg.x>=u.x?1:-1;u.face=f;const sx=u.x+f*RSHO[0]*.82,sy=u.y+RSHO[1]*.82,ax=RBOW[0]-RSHO[0],ay=RBOW[1]-RSHO[1],ca=Math.cos(S.aim),sa=Math.sin(S.aim),x0=sx+f*(ax*ca-ay*sa)*.82,y0=sy+(ax*sa+ay*ca)*.82,y1=aimY(tg);
  G.projs.push({k:'arrow',x0,y0,x1:tg.x,y1,tgt:tg,dmg,crit:!!volley,quiet:true,burn:false,t:0,dur:clamp(Math.hypot(tg.x-x0,y1-y0)/620,.1,.42),h:10,x:x0,y:y0,px:x0,py:y0});S.shot=1;S.draw=0;S.volley=false}
function rangerAim(u,tg,dt){const S=u.shot,sy=u.y+RSHO[1]*.82,want=clamp(Math.atan2(aimY(tg)-sy,Math.abs(tg.x-u.x)+.01),-1.2,.6);u.face=tg.x>=u.x?1:-1;S.aim=lerp(S.aim,want,Math.min(1,dt*12))}
function updRanger(u,dt){const D=u.def,S=u.shot;if(S.shot>0)S.shot=Math.max(0,S.shot-dt*4);u.cd-=dt;
  const tg=findTarget(u.x,u.y-20,D.brange,true,true,0,null,u);
  if(!tg){S.draw=Math.max(0,S.draw-dt*3);S.aim=lerp(S.aim,0,Math.min(1,dt*3));if(u.cd<.35)u.cd=.35;return}
  rangerAim(u,tg,dt);S.draw=S.volley?Math.min(1,S.draw+dt*3):clamp(1-u.cd/.5,0,1);
  if(u.cd>0||S.volley)return;u.cd=D.rate;rangerShoot(u,tg,D.dmg*critAt(u.x,u.y),false);if(rand()<.45)SFX.shot('roost',u.x)}
/* the knights' charge: every 10 seconds, everything within 60 of the flag is thrown back. The rangers' volley: every 6 seconds they draw together and loose at once,
   each at a different enemy where there are enough, for twice the damage */
function musterTick(t,dt,l,B){const q=t.q;if(!q.troops)musterTroops(t);const ch=TS(t,'charge'),vol=TS(t,'volley');
  if(vol){q.volT=(q.volT==null?vol:q.volT)-dt;const men=q.troops.filter(u=>!u.dead&&!u.moving&&!(u.stunT>0)&&u.shot);
    if(q.volT<.6)for(const u of men)u.shot.volley=true;
    if(q.volT<=0){const used=[];let n=0;for(const u of men){const tg=findTarget(u.x,u.y-20,u.def.brange,true,true,0,used,u)||findTarget(u.x,u.y-20,u.def.brange,true,true,0,null,u);u.shot.volley=false;if(!tg)continue;used.push(tg);rangerAim(u,tg,1);rangerShoot(u,tg,u.def.dmg*2*critAt(u.x,u.y),true);u.cd=Math.max(u.cd,u.def.rate*.6);n++}
      if(n){q.volT=vol;SFX.shot('gallery',t.x);const r=q.rally;if(r)text('Volley',r.x,r.y-50,'#ffe08a',17)}else q.volT=.3}}
  if(ch){q.chT=(q.chT||0)-dt;if(q.chT<=0){let n=0;const r=q.rally;for(const e of G.enemies){if(e.dead||e.def.fly||e.def.boss&&rand()<.5)continue;if(d2(e.x,e.y,r.x,r.y)>60*60)continue;if(e.tower){if(e.slot>=0)e.tower.slots[e.slot]=null;e.tower=null;e.slot=-1}e.state='walk';e.ex=e.ey=0;e.d=Math.max(0,e.d-40);e.stunT=Math.max(e.stunT,.5);e.frozen=false;place(e);n++;if(typeof chargeHit==='function')chargeHit(e,t);part(e.x,aimY(e),rand(-40,40),rand(-80,-30),.3,4,'#fff','star')}
      if(n){q.chT=ch;for(const u of q.troops)if(!u.dead)u.atkT=.34;SFX.clang();SFX.boom();fx({k:'ring',x:r.x,y:r.y,r0:10,r1:64,life:.4,col:'255,224,138',lw:5});text('Charge',r.x,r.y-40,'#ffe08a',18)}else q.chT=.3}}}
function renderTroop(c,u){if(u.dead)return;const t=G.time;c.save();c.fillStyle='rgba(20,20,45,.26)';ell(c,u.x,u.y+1,u.kind==='hound'?12:9,u.kind==='hound'?4.5:4);c.fill();
  c.translate(u.x+(u.shakeT>0?Math.sin(t*95)*1.4:0),u.y);c.translate(0,u.moving?0:Math.sin(t*2.6+u.i)*.6);c.scale(u.face*.82,.82);
  (DEAD?DTROOP_ART:TROOP_ART)[u.kind](c,u.moving?u.walk:0,u.atkT>0?1-u.atkT/.3:0,t+u.i,u.shot);c.restore();
  if(u.hp<u.maxHp)bar(c,u.x,u.y-u.def.top[0]-8,22,u.hp/u.maxHp);
  if(u.ward>0){c.strokeStyle=`rgba(255,240,180,${Math.min(1,u.ward)*.7})`;c.lineWidth=1.6;ell(c,u.x,u.y-20,16,26);c.stroke()}}

/* ---------- the Rocket cart: a salvo that falls on a spot; the Dragonfire battery's every third salvo is one firestorm; the Great ballista drives one bolt through a line ---------- */
const angLerp=(a,b,k)=>{const d=((b-a)%TAU+TAU*1.5)%TAU-Math.PI;return a+d*k};
/* the Rocket cart's rack mouth, from the cart's foot: x toward the target (q.face), y below the top (0469-towerart.js draws the cart) */
const GMOUTH=[14,20];
function galleryTick(t,dt,l,B,top){const q=t.q;q.ph=q.ph||[0,0,0,0,0,0];const rate=TS(t,'rate');for(let i=0;i<6;i++)q.ph[i]=Math.min(1,q.ph[i]+dt/rate);
  if(TS(t,'pierce'))return ballistaTick(t,dt,top);
  const R=reach(t),tg=findTarget(t.x,t.y,R,false,true,0,null,t),oy=t.y-top+14;
  if(!tg){t.aim=lerp(t.aim,-.5+Math.sin(G.time*.8+t.ph)*.5,Math.min(1,dt*2));return}
  t.aim=Math.atan2(aimY(tg)-oy,tg.x-t.x)*.4-.3;if(t.cd>0)return;
  q.face=tg.x<t.x?-1:1;t.cd=rate;t.fire=1;SFX.shot('gallery',t.x);const n=TS(t,'archers'),ry=rally(t.x,t.y),fire=!!TS(t,'fire'),dmg=TS(t,'dmg')*(1+.12*perk('r1'))*ry,mx=t.x+GMOUTH[0]*q.face,my=t.y-top+GMOUTH[1];
  for(let i=0;i<6;i++)part(mx+rand(-6,6),my+rand(-4,4),-q.face*rand(10,40),rand(-30,-5),rand(.5,1),rand(6,11),'rgba(120,115,125,.55)','smoke');
  q.vol=(q.vol||0)+1;const storm=fire&&q.vol%3===0,spread=storm?10:TS(t,'spread');
  let px=tg.x,py=tg.y;if(tg.state==='walk'&&tg.stunT<=0){pathAt(tg.path,tg.d+tg.v*.85,TMP);px=TMP.x-TMP.ty*tg.off;py=TMP.y+TMP.tx*tg.off}
  if(storm)text('Fire rain',px,py-46,'#ffb347',16);
  for(let i=0;i<n;i++){const a=rand(TAU),s=rand(spread),ax=px+Math.cos(a)*s,ay=py+Math.sin(a)*s*.6;
    const x0=mx+rand(-4,4),y0=my+rand(-3,3);q.ph[i]=0;
    G.projs.push({k:'rain',rocket:true,x0,y0,x1:ax,y1:ay,tgt:null,dmg,fire,bod:0,patch:storm?(i===0?48:0):fire?18:0,storm,t:-i*.07,dur:.85,h:150,x:x0,y:y0,px:x0,py:y0})}}
/* an arrow come down: it hits whoever stands where it lands, and a burning arrow lights the ground (one wide fire for a firestorm) */
function rainLand(p){let e=null,bd=22*22;for(const o of G.enemies){if(o.dead||o.def.fly)continue;const d=d2(o.x,o.y,p.x1,p.y1);if(d<bd){bd=d;e=o}}
  if(e){hurt(e,p.dmg*(1-e.def.armor*(1-p.bod)),'true');part(e.x,aimY(e),rand(-30,30),rand(-50,-10),.2,3,'#fff','star');if(p.fire)e.burnT=Math.max(e.burnT,p.storm?2:.8)}
  else for(let i=0;i<3;i++)part(p.x1+rand(-4,4),p.y1,rand(-20,20),rand(-30,-8),rand(.2,.4),rand(2,3.5),'rgba(200,185,150,.7)','smoke');
  if(p.patch){fx({k:'fire',x:p.x1,y:p.y1,r:p.patch,life:p.storm?4:3,tick:0});if(p.storm){fx({k:'flash',x:p.x1,y:p.y1-10,r:44,life:.16});G.shake=Math.max(G.shake,.12)}}}
/* the Great ballista turns to the toughest enemy in reach (flyers too), and when it is wound looses one bolt in a straight line on past it. q.wind is the winch, 0 just loosed, 1 ready */
function ballistaTick(t,dt,top){const q=t.q;if(!q.bal){q.bal=1;t.mode=2}const R=reach(t),rate=TS(t,'rate'),oy=t.y-top+16,tg=findTarget(t.x,t.y,R,true,true,0,null,t);
  q.wind=t.cd>0?clamp(1-t.cd/rate,0,1):1;
  if(!tg){t.aim=angLerp(t.aim,Math.PI*.5+Math.sin(G.time*.4+t.ph)*1.1,Math.min(1,dt*1.2));return}
  const want=Math.atan2(aimY(tg)-oy,tg.x-t.x);t.aim=angLerp(t.aim,want,Math.min(1,dt*9));
  /* it looses only once turned to the enemy, and the bolt goes at the enemy, not along a turn still under way */
  if(t.cd>0||Math.abs(angLerp(0,want-t.aim,1))>.06)return;
  t.aim=want;t.cd=rate;t.fire=1;q.wind=0;SFX.shot('ballista',t.x);G.shake=Math.max(G.shake,.08);
  const L=R+70,ca=Math.cos(t.aim),sa=Math.sin(t.aim),x0=t.x+ca*26,y0=oy+sa*14,x1=t.x+ca*L,y1=oy+sa*L;
  for(let i=0;i<5;i++)part(x0,y0,ca*rand(40,90)+rand(-20,20),sa*rand(40,90)-rand(10,40),rand(.2,.4),rand(2,4),'rgba(220,210,190,.7)','smoke');
  G.projs.push({k:'pbolt',x0,y0,x1,y1,dmg:TS(t,'dmg')*(1+.12*perk('r1'))*rally(t.x,t.y),bod:.5,hit:new Set(),t:0,dur:L/1100,h:0,x:x0,y:y0,px:x0,py:y0})}
/* the bolt in flight: everything within a hand of the line it covered this frame is hit once, and a walker is knocked a step back */
function pboltStep(p){const ax=p.px,ay=p.py,dx=p.x-ax,dy=p.y-ay,L2=dx*dx+dy*dy;if(L2<1)return;const L=Math.sqrt(L2);
  for(const e of G.enemies){if(e.dead||p.hit.has(e)||e.riseT>0)continue;const ex=e.x,ey=aimY(e),u=clamp(((ex-ax)*dx+(ey-ay)*dy)/L2,0,1),cx=ax+dx*u,cy=ay+dy*u,r=12+e.def.r*.6;
    if(d2(cx,cy,ex,ey)>r*r)continue;p.hit.add(e);hurt(e,p.dmg*(1-e.def.armor*(1-p.bod)),'true');
    for(let i=0;i<5;i++)part(ex,ey,dx/L*rand(40,90)+rand(-30,30),rand(-60,-10),.3,3.5,G.dead?BONE:'#fff','star');if(rand()<.5)SFX.clang();
    if(!e.dead&&!e.def.fly&&!e.def.boss&&e.state==='walk'&&!e.tower){e.d=Math.max(0,e.d-14);place(e)}}
  if(rand()<.6)part(p.x,p.y,rand(-8,8),rand(-8,8),.22,2.5,G.dead?'rgba(255,90,70,.6)':'rgba(255,255,255,.65)','dot')}

/* ---------- the Hawkeye Spire's hawk ----------
   The marksman looses one plain arrow at a time, and the hawk on the eave hunts: it flies out to its prey (a flyer first, otherwise whoever the spire aims
   at), circles over it and stoops on it every HAWK.rate seconds, clawing it for HAWK.dmg (twice that on a flyer). Harried (e.hawkT), the prey strikes towers
   and soldiers HAWK.soft softer, and the marksman's arrows at it hit twice as hard (a gold wake). With nothing in reach it flies home and the tower's art has
   it on the eave again (q.hk.out). Crowned, it stoops twice as often. */
const HAWK={dmg:30,rate:1.4,harry:2.2,soft:.4,speed:330,dbl:2,air:2};
const isHawkeye=t=>t.type==='roost'&&t.lvl===3&&t.br!=='b';
/* the eave where the art perches it (0469-towerart.js: the hawk at (31,-107), the dark world's crow at (-31,-107)); a flying bird's body is 7 above its feet */
function hawkHome(t,o){o.x=t.x+(DEAD?-31:31);o.y=t.y-114;return o}
const hawkOk=e=>e&&!e.dead&&!e.pre&&!e.thru&&!e.under&&!(e.riseT>0);
function hawkPrey(t,R){let best=null,bd=-1e9;for(const e of G.enemies){if(!e.def.fly||!hawkOk(e)||d2(e.x,e.y,t.x,t.y)>R*R)continue;if(e.d>bd){bd=e.d;best=e}}return best||findTarget(t.x,t.y,R,true,true,0,null,t)}
function hawkTick(t,dt,R){const q=t.q,h=q.hk||(q.hk=hawkHome(t,{out:false,prey:null,cd:.5,dive:0,face:DEAD?-1:1}));h.cd-=dt;if(h.dive>0)h.dive=Math.max(0,h.dive-dt*3);
  let p=h.prey;if(!hawkOk(p)||d2(p.x,p.y,t.x,t.y)>(R+30)*(R+30)||(!p.def.fly&&G.enemies.some(e=>e.def.fly&&hawkOk(e)&&d2(e.x,e.y,t.x,t.y)<R*R)))p=h.prey=hawkPrey(t,R);
  let gx,gy;if(p){const a=G.time*2.6+t.ph;gx=p.x+Math.cos(a)*22;gy=aimY(p)-30+Math.sin(a*1.4)*6;h.out=true}else{hawkHome(t,TMP);gx=TMP.x;gy=TMP.y}
  if(!h.out){h.x=gx;h.y=gy;return}
  const dx=gx-h.x,dy=gy-h.y,l=Math.hypot(dx,dy),s=HAWK.speed*dt;if(Math.abs(dx)>2)h.face=dx>0?1:-1;
  if(l<=s){h.x=gx;h.y=gy;if(!p){h.out=false;h.face=DEAD?-1:1}}else{h.x+=dx/l*s;h.y+=dy/l*s}
  if(p&&l<46&&h.cd<=0){h.cd=HAWK.rate;h.dive=1;h.face=p.x>=h.x?1:-1;hurt(p,HAWK.dmg*(p.def.fly?HAWK.air:1)*rally(t.x,t.y),'phys');p.hawkT=HAWK.harry;
    for(let i=0;i<5;i++)part(p.x+rand(-8,8),aimY(p)-rand(0,10),rand(-50,50),rand(-60,-10),rand(.5,.9),rand(2.4,3.6),DEAD?pick(['#2a2228','#1c1820']):pick(['#7a5232','#efe2c4','#5e3e24']),'chunk');SFX.play('whoosh',p.x,{rate:1.35,vol:.7})}}
/* the hawk in flight (over everything on the ground, with the flyers): circling, wings beating; stooping, it drops onto its prey with its wings folded */
function drawHawks(c){for(const t of G.towers){const h=t.q&&t.q.hk;if(!h||!h.out||!isHawkeye(t))continue;const dv=h.dive>0?Math.sin(Math.PI*(1-h.dive)):0,y=h.y+dv*24;
  c.save();c.translate(h.x,y);c.scale(1.45,1.45);tK_hdHawk(c,DEAD,0,0,h.face,true,dv>.2?-1:Math.sin(G.time*14+t.ph));c.restore()}}
/* the Almanac's reach strip (05-ui.js) has the same hawk, along its one road: S.hk; its walkers keep e.hawk while harried */
function stripHawk(S,inR,dt,near,hurt,puff,X0,Y0,K,tz){const H=S.hk||(S.hk={x:0,y:0,out:false,cd:.5,dive:0,face:DEAD?-1:1,prey:null,t:0});H.t+=dt;H.cd-=dt;if(H.dive>0)H.dive=Math.max(0,H.dive-dt*3);
  const hx=X0+(DEAD?-31:31)*tz,hy=Y0+3-114*tz;let p=H.prey;if(!p||p.dead||!near(p))p=H.prey=inR[0]||null;
  const gx=p?p.x+Math.cos(H.t*2.6)*9:hx,gy=p?Y0-34+Math.sin(H.t*3.6)*3:hy;if(p)H.out=true;if(!H.out){H.x=hx;H.y=hy;return}
  const dx=gx-H.x,dy=gy-H.y,l=Math.hypot(dx,dy),s=HAWK.speed*K*dt;if(Math.abs(dx)>1)H.face=dx>0?1:-1;
  if(l<=s){H.x=gx;H.y=gy;if(!p){H.out=false;H.face=DEAD?-1:1}}else{H.x+=dx/l*s;H.y+=dy/l*s}
  if(p&&l<20&&H.cd<=0){H.cd=HAWK.rate;H.dive=1;hurt(p,HAWK.dmg,'#e2b84d');p.hawk=HAWK.harry;puff(p.x,Y0-16,DEAD?'40,34,40':'122,82,50')}}
/* a harried enemy hits this much as hard */
const hawkSoft=e=>e&&e.hawkT>0?1-HAWK.soft:1;

/* ---------- the Delving rig: the auger bites and the road splits both ways; the Crusher drops its block on whatever is close ----------
   Every bite heaves the ground at the rig's foot (everything attacking it is hit), and on every road in reach a short crack runs from the rig to the road
   and splits there both ways, each way as far as the enemies on it go (at least half the crack's length, at most 1.6 times it). A crack is an effect
   (k 'quake'); the cracks of one bite share their list of who was hit, so nothing is hit twice. Everything the front passes over is hit once, and a spike
   of rock (a hand of the dead) bursts up behind it. The Earthsplitter's crack runs with magma: whatever stands on it while it glows burns. Crowned, the
   Earthsplitter bites twice. */
function flailTick(t,dt,l,B,top){const q=t.q,rate=TS(t,'rate');q.spin=(q.spin||0)+dt*(q.bite>0?4+q.bite*14:2.2);if(q.bite>0)q.bite=Math.max(0,q.bite-dt*1.8);if(q.slam>0)q.slam=Math.max(0,q.slam-dt*1.5);
  if(TS(t,'crush'))return crushTick(t,dt,rate);
  if(q.again>0){q.again-=dt;if(q.again<=0&&q.o&&rigBite(t,q.o)){q.bite=1;SFX.shot('flail',t.x)}}
  if(t.cd>0)return;
  const o={dmg:TS(t,'dmg')*(1+.15*perk('k1'))*rally(t.x,t.y),stun:TS(t,'stun'),burn:TS(t,'burn'),len:TS(t,'len')};
  if(!rigBite(t,o))return;   /* nothing on the ground in reach: it looks again next frame */
  t.cd=rate;t.fire=1;q.bite=1;SFX.shot('flail',t.x);if(!G.demo)G.shake=Math.max(G.shake,.08);
  for(let i=0;i<8;i++)part(t.x+rand(-12,12),t.y-6,rand(-50,50),rand(-110,-40),rand(.4,.7),rand(2.5,4.5),o.burn?pick(['#ffb347','#ff7a2e','#3a3036']):G.dead?pick(['#6d6a74',BONE2]):pick(['#8a7458','#6b5640','#a9a39a']),'chunk')}
const rigFoe=e=>!e.dead&&!e.def.fly&&!e.under&&!e.pre&&!e.thru&&!(e.riseT>0);
/* one bite: false if nothing on the ground is in reach */
function rigBite(t,o){const R=reach(t),R2=R*R,foes=[];for(const e of G.enemies)if(rigFoe(e)&&d2(e.x,e.y,t.x,t.y)<R2)foes.push(e);if(!foes.length)return false;
  const hit=new Set(),f0={dmg:o.dmg,stun:o.stun,hot:o.burn>0},L=o.len,roads=[];
  /* the rig's foot: whatever stands at it (its attackers) */
  let n=0;for(const e of foes)if(d2(e.x,e.y,t.x,t.y+4)<60*60){hit.add(e);quakeHit(f0,e);n++}
  fx({k:'ring',x:t.x,y:t.y+3,r0:14,r1:62,life:.35,col:o.burn?'255,150,70':G.dead?'200,120,110':'215,195,160',lw:5});
  for(let i=0;i<10;i++){const a=rand(TAU),s=rand(20,70);part(t.x+Math.cos(a)*24,t.y+4+Math.sin(a)*9,Math.cos(a)*s,Math.sin(a)*s*.4-rand(20,60),rand(.4,.7),rand(6,10),G.dead?'rgba(70,45,50,.5)':'rgba(170,150,120,.5)','smoke')}
  /* every road in reach: the point nearest the rig, and how far along it the enemies stand on either side (one road where two run together) */
  for(const p of G.L.P){const a=p.pts;let bi=-1,bd=R2;for(let i=0;i<a.length;i+=2){const k=d2(a[i][0],a[i][1],t.x,t.y);if(k<bd){bd=k;bi=i}}if(bi<0)continue;
    const rx=a[bi][0],ry=a[bi][1];if(roads.some(r=>d2(r[0],r[1],rx,ry)<44*44))continue;
    const d0=bi*STEP,span=Math.ceil(L*1.7/STEP);let lo=0,hi=0,any=false;
    for(const e of foes){let k=46*46,s=null;for(let i=Math.max(0,bi-span);i<=Math.min(a.length-1,bi+span);i+=2){const q=d2(a[i][0],a[i][1],e.x,e.y);if(q<k){k=q;s=i*STEP-d0}}if(s==null)continue;any=true;if(s<lo)lo=s;if(s>hi)hi=s}
    if(!any)continue;roads.push([rx,ry]);
    quakeLay(t,p,d0,1,clamp(hi+40,L*.5,L*1.6),o,hit,true);quakeLay(t,p,d0,-1,clamp(40-lo,L*.5,L*1.6),o,hit,false)}
  return true}
/* one crack: from the road point d0, dir +1 toward the gate or -1 back toward the entrance, len long; feed: draw the short crack from the rig to the road (the other one waits for it) */
function quakeLay(t,p,d0,dir,len,o,hit,feed){const d1=clamp(d0+dir*len,8,p.len-LEAK-8);if(Math.abs(d1-d0)<20)return;pathAt(p,d0,TMP);
  fx({k:'quake',p,d0,d1,dir,front:d0,fed:feed?0:1,wait:feed?0:.125,nofeed:!feed,sx:t.x,sy:t.y+2,rx:TMP.x,ry:TMP.y,v:760,hit,dmg:o.dmg,stun:o.stun,hot:o.burn>0,hotFor:o.burn,next:d0+dir*10,tick:0,seed:rand(99),D:G.dead,life:1.3+o.burn,pts:null})}
/* the road under the open crack, every 12 (for the magma) */
function quakeOpen(f){const out=[],lo=Math.min(f.d0,f.front),hi=Math.max(f.d0,f.front);for(let d=lo;d<=hi+.1;d+=12){pathAt(f.p,d,TMP);out.push(TMP.x,TMP.y)}return out}
function quakeStep(f,dt){if(f.wait>0){f.wait-=dt;return}if(f.fed<1){f.fed=Math.min(1,f.fed+dt*8);return}
  const prev=f.front;if((f.d1-f.front)*f.dir>0){f.front+=f.dir*f.v*dt;if((f.d1-f.front)*f.dir<0)f.front=f.d1}
  while((f.front-f.next)*f.dir>=0&&(f.d1-f.next)*f.dir>=0){pathAt(f.p,f.next,TMP);const sd=rand(-7,7),x=TMP.x-TMP.ty*sd,y=TMP.y+TMP.tx*sd;
    fx({k:'spike',x,y,life:.85,s:rand(.8,1.25),seed:rand(99),D:f.D,hot:f.hot});if(f.hot&&G.dead)f.ash=(f.ash||0)+Night.burn(x,y,26,true);
    for(let i=0;i<3;i++)part(x+rand(-6,6),y,rand(-40,40),rand(-90,-30),rand(.3,.6),rand(2,3.6),f.hot?pick(['#ffb347','#ff7a2e','#3a3036']):f.D?pick(['#6d6a74','#3a2c2a',BONE2]):pick(['#8a7458','#6b5640','#a9a39a']),'chunk');
    part(x,y-2,rand(-14,14),rand(-26,-8),rand(.5,.9),rand(6,10),f.D?'rgba(70,45,50,.5)':'rgba(170,150,120,.5)','smoke');f.next+=f.dir*rand(15,22)}
  if(f.ash&&f.front===f.d1){pathAt(f.p,(f.d0+f.d1)/2,TMP);text(f.ash>1?f.ash+' burned':'Burned',TMP.x,TMP.y-26,'#ffb347',15);f.ash=0}
  /* whatever stands where the front passed this frame (on any road that runs here, or held at a tower beside it) is hit once */
  if(prev!==f.front){const n=Math.max(1,Math.ceil(Math.abs(f.front-prev)/8));for(let k=0;k<=n;k++){pathAt(f.p,lerp(prev,f.front,k/n),TMP);const x=TMP.x,y=TMP.y;
      for(const e of G.enemies){if(!rigFoe(e)||f.hit.has(e)||d2(e.x,e.y,x,y)>40*40)continue;f.hit.add(e);quakeHit(f,e)}}}
  /* the magma burns only for hotFor seconds after the crack opens (it glows on afterwards): with a new crack every 2.2 s, burning for its whole life
     would keep everything in reach alight without a break */
  if(f.hot&&f.max-f.life<f.hotFor+.3){f.tick-=dt;if(f.tick<=0){f.tick=.25;const Q=quakeOpen(f);
    for(const e of G.enemies){if(!rigFoe(e))continue;let on=false;for(let i=0;i<Q.length;i+=2)if(d2(e.x,e.y,Q[i],Q[i+1])<34*34){on=true;break}if(!on)continue;e.burnT=Math.max(e.burnT,QBURN[1]);e.charT=G.time}}
    if(rand()<dt*14){const u=rand(),d=lerp(f.d0,f.front,u);pathAt(f.p,d,TMP);part(TMP.x+rand(-5,5),TMP.y,rand(-8,8),rand(-50,-20),rand(.3,.6),rand(2,3.5),pick(['#ffb347','#ff7a2e','#ffe08a']),'dot')}}}
/* how long the Earthsplitter's magma keeps a thing burning: [hit by the front, standing on the open crack] */
const QBURN=[.8,.4];
function quakeHit(f,e){hurt(e,f.dmg,'phys',0,f.hot?'fire':0);if(f.hot){e.charT=G.time;e.burnT=Math.max(e.burnT||0,QBURN[0])}if(e.dead)return;
  if(!e.def.boss){e.tossT=e.tossM=.42;e.stunT=Math.max(e.stunT,f.stun)}else e.stunT=Math.max(e.stunT,.12);e.frozen=false;
  for(let i=0;i<4;i++)part(e.x,aimY(e),rand(-40,40),rand(-80,-30),.3,3.5,'#fff','star');if(rand()<.5)SFX.clang()}
/* the Crusher: when anything on the ground comes within reach the block is let go and the reload starts; it spins down its screw for CRU_DROP s and
   the blow lands with it, on whatever is in reach then. It rests a moment, then winds slowly back up, easing in and out, as the reload runs. crushMove is
   shared with the Almanac: q.drop 1 let go .. 0 landed, q.lift 1 up .. 0 down, k = how much of the reload is done; true on the frame it lands. The rise is
   held to 3 a second, so an Overload that ends the reload early does not jerk the block up */
const CRU_DROP=.24;
function crushMove(q,dt,k){if(q.drop>0){q.drop=Math.max(0,q.drop-dt/CRU_DROP);const u=1-q.drop;q.lift=(q.from||0)*(1-u*u);return q.drop===0}
  const w=clamp((k-.16)/.8,0,1),e=w*w*(3-2*w);q.lift=q.lift==null||e<q.lift?e:Math.min(e,q.lift+dt*3);return false}
function crushTick(t,dt,rate){const q=t.q;if(crushMove(q,dt,t.cd>0?clamp(1-t.cd/rate,0,1):1)){crushLand(t);return}if(t.cd>0||q.drop>0)return;
  const r=TS(t,'range');if(!G.enemies.some(e=>!e.dead&&!e.def.fly&&!(e.riseT>0)&&d2(e.x,e.y,t.x,t.y-4)<r*r))return;
  t.cd=rate;q.from=q.lift;q.drop=1}
function crushLand(t){const q=t.q,r=TS(t,'range'),hits=[];for(const e of G.enemies){if(e.dead||e.def.fly||e.riseT>0)continue;if(d2(e.x,e.y,t.x,t.y-4)<r*r)hits.push(e)}
  t.fire=1;q.slam=1;const dmg=TS(t,'dmg')*(1+.15*perk('k1'))*rally(t.x,t.y),stun=TS(t,'stun');
  DIE.from(t.x,t.y-4);for(const e of hits){hurt(e,dmg,'phys',0,'crush');if(e.dead)continue;if(e.tower&&e.tower!==t){if(e.slot>=0)e.tower.slots[e.slot]=null;e.tower=null;e.slot=-1;e.state='walk';e.ex=e.ey=0}
    e.stunT=Math.max(e.stunT,e.def.boss?.5:stun);e.frozen=false;if(!e.def.boss)e.tossT=e.tossM=.3;place(e);part(e.x,aimY(e),rand(-40,40),rand(-80,-30),.3,4,'#fff','star')}
  G.shake=Math.max(G.shake,.35);SFX.shot('crusher',t.x);   fx({k:'ring',x:t.x,y:t.y+2,r0:16,r1:r,life:.45,col:G.dead?'255,90,70':'255,240,210',lw:6});fx({k:'smash',x:t.x,y:t.y+2,r,life:1.6,seed:rand(99),D:G.dead});
  for(let i=0;i<14;i++){const a=rand(TAU),s=rand(30,110);part(t.x+Math.cos(a)*20,t.y+Math.sin(a)*8,Math.cos(a)*s,Math.sin(a)*s*.5-rand(30,90),rand(.4,.8),rand(3,6),G.dead?pick(['#6d6a74',BONE2,'#3a2c2a']):pick(['#9a97a3','#8a7458','#c9b48a']),'chunk')}
  for(let i=0;i<10;i++){const a=rand(TAU);part(t.x+Math.cos(a)*30,t.y+Math.sin(a)*12,Math.cos(a)*40,Math.sin(a)*14-10,rand(.6,1),rand(8,13),G.dead?'rgba(70,45,50,.5)':'rgba(200,185,160,.55)','smoke')}}
/* the crack on the ground: a jagged split that opens behind the front, wider in places, with heaved earth along its lips; it closes as it fades and the
   Earthsplitter's glows with magma (laid out once, the first time it is drawn: points with the road's normal and a width) */
function quakePts(f){let s=f.seed;const rnd=()=>{s=(s*9301+49297)%233280;return s/233280};const P=[],B=[],F=[];let o=0;
  for(let i=0;i<=6;i++){const u=i/6;F.push([lerp(f.sx,f.rx,u)+(i&&i<6?(rnd()-.5)*8:0),lerp(f.sy,f.ry,u)+(i&&i<6?(rnd()-.5)*5:0)])}
  const n=Math.max(2,Math.ceil(Math.abs(f.d1-f.d0)/7));for(let i=0;i<=n;i++){const d=lerp(f.d0,f.d1,i/n);pathAt(f.p,d,TMP);o=clamp(o+(rnd()-.5)*6,-8,8);const nx=-TMP.ty,ny=TMP.tx,x=TMP.x+nx*o,y=TMP.y+ny*o;P.push([x,y,d,nx,ny,.45+rnd()*.9]);
    if(i%4===2){const sd=rnd()<.5?-1:1,l=9+rnd()*14,ang=Math.atan2(TMP.ty,TMP.tx)+sd*(1.1+rnd()*.6),mx=x+Math.cos(ang)*l*.55,my=y+Math.sin(ang)*l*.4;B.push([x,y,mx+(rnd()-.5)*5,my,x+Math.cos(ang)*l,y+Math.sin(ang)*l*.55,d])}}
  f.pts=P;f.br=B;f.feed=F}
function drawQuake(c,f,t){if(!f.pts)quakePts(f);const a=Math.min(1,f.life/.6),hot=f.hot,gA=hot?.65+.25*Math.sin(t*9+f.seed):0,fr=(f.front-f.d0)*f.dir;
  const P=[];for(const p of f.pts){if((p[2]-f.d0)*f.dir>fr+.5)break;P.push(p)}
  const path=(L)=>{c.beginPath();c.moveTo(L[0][0],L[0][1]);for(let i=1;i<L.length;i++)c.lineTo(L[i][0],L[i][1])};
  c.save();c.lineJoin='round';c.lineCap='round';
  const fd=f.feed.slice(0,Math.max(2,Math.ceil(f.fed*f.feed.length)));if(!f.nofeed){path(fd);c.strokeStyle=f.D?`rgba(40,14,18,${.4*a})`:`rgba(90,65,40,${.4*a})`;c.lineWidth=6;c.stroke();c.strokeStyle=hot?`rgba(60,14,4,${a})`:f.D?`rgba(20,4,8,${.9*a})`:`rgba(28,18,14,${.85*a})`;c.lineWidth=2.4;c.stroke()}
  if(P.length>1){const Lt=[],Rt=[],C=[];for(const p of P){const k=(p[2]-f.d0)*f.dir,h=4.6*p[5]*Math.min(1,(fr-k)/36+.15,k/12+.3)*Math.max(.2,a);Lt.push([p[0]+p[3]*h,p[1]+p[4]*h]);Rt.push([p[0]-p[3]*h,p[1]-p[4]*h]);C.push([p[0],p[1]])}
    /* heaved earth along both lips */
    path(C);c.strokeStyle=f.D?`rgba(45,16,20,${.38*a})`:`rgba(95,70,45,${.38*a})`;c.lineWidth=17;c.stroke();
    /* side cracks */
    c.strokeStyle=f.D?`rgba(20,4,8,${.75*a})`:`rgba(30,20,15,${.7*a})`;c.lineWidth=1.8;c.beginPath();for(const b of f.br){if((b[6]-f.d0)*f.dir>fr)break;c.moveTo(b[0],b[1]);c.quadraticCurveTo(b[2],b[3],b[4],b[5])}c.stroke();
    /* the split itself */
    c.beginPath();c.moveTo(Lt[0][0],Lt[0][1]);for(let i=1;i<Lt.length;i++)c.lineTo(Lt[i][0],Lt[i][1]);for(let i=Rt.length-1;i>=0;i--)c.lineTo(Rt[i][0],Rt[i][1]);c.closePath();
    c.fillStyle=hot?`rgba(70,16,4,${a})`:f.D?`rgba(16,3,8,${a})`:`rgba(24,15,12,${a})`;c.fill();c.strokeStyle=f.D?`rgba(10,2,4,${.7*a})`:`rgba(43,33,48,${.6*a})`;c.lineWidth=1.2;c.stroke();
    /* the lit far lip */
    path(Lt.map(q=>[q[0],q[1]-1.2]));c.strokeStyle=f.D?`rgba(150,70,70,${.35*a})`:`rgba(235,215,175,${.55*a})`;c.lineWidth=1.3;c.stroke();
    if(hot){c.globalCompositeOperation='lighter';path(C);c.strokeStyle=`rgba(255,90,20,${.2*gA*a})`;c.lineWidth=16;c.stroke();c.strokeStyle=`rgba(255,${f.D?80:130},30,${gA*a})`;c.lineWidth=3.6;c.stroke();c.strokeStyle=`rgba(255,230,150,${gA*a})`;c.lineWidth=1.3;c.stroke();
      if(!f.nofeed){path(fd);c.strokeStyle=`rgba(255,120,40,${gA*a*.8})`;c.lineWidth=2;c.stroke()}}}
  c.restore()}
/* a spike of rock bursting up where the front passed (basalt with fire in its seams on the Earthsplitter; in the dark, a hand of the dead clawing up) */
function drawSpike(c,f,t){const u=1-f.life/f.max,rise=u<.14?ease.out(u/.14):u<.55?1:Math.max(0,1-(u-.55)/.45),h=17*f.s*rise;if(h<.5)return;let s=f.seed;const rnd=()=>{s=(s*9301+49297)%233280;return s/233280};
  c.save();c.translate(f.x,f.y);c.fillStyle=`rgba(30,20,20,${.35*Math.min(1,rise*2)})`;ell(c,0,1,9*f.s,3.4*f.s);c.fill();
  if(f.D){const sw=Math.sin(t*14+f.seed)*.15*rise;c.rotate(sw);line(c,0,2,0,-h*.75,OUT,4.6);line(c,0,2,0,-h*.75,f.hot?'#5a3a30':BONE,3);c.translate(0,-h*.75);ell(c,0,0,3,2.6);fs(c,f.hot?'#5a3a30':BONE,OUT,1);
    for(let i=0;i<4;i++){const g=-Math.PI/2+(i-1.5)*.45,cl=.5+.5*Math.sin(t*10+i+f.seed);const x1=Math.cos(g)*5,y1=Math.sin(g)*5,x2=x1+Math.cos(g+cl*.7)*3.5,y2=y1+Math.sin(g+cl*.7)*3.5;line(c,0,0,x1,y1,OUT,2.4);line(c,x1,y1,x2,y2,OUT,2.2);line(c,0,0,x1,y1,f.hot?'#7a5040':BONE,1.2);line(c,x1,y1,x2,y2,f.hot?'#7a5040':BONE,1.1)}
    if(f.hot)glow(c,0,0,12,'255,90,40',.6*rise);c.restore();return}
  for(let k=0;k<3;k++){const ox=(k-1)*5*f.s+(rnd()-.5)*2,hh=h*(k===1?1:.55+rnd()*.25),ww=(k===1?5:3.6)*f.s,lean=(rnd()-.5)*4;
    poly(c,[ox-ww,1,ox-ww*.4,-hh*.55,ox+lean,-hh,ox+ww*.5,-hh*.45,ox+ww,1]);fs(c,f.hot?'#3a3036':'#8a8378',OUT,1.2);
    poly(c,[ox+lean,-hh,ox+ww*.5,-hh*.45,ox+ww,1,ox+ww*.1,1]);c.fillStyle=f.hot?'rgba(0,0,0,.25)':'rgba(40,30,25,.25)';c.fill();
    line(c,ox-ww*.5,-hh*.2,ox+lean*.6,-hh*.85,f.hot?`rgba(255,140,50,${.9*rise})`:'rgba(255,255,255,.35)',f.hot?1.4:1.1)}
  if(f.hot)glow(c,0,-h*.4,14,'255,120,40',.55*rise);c.restore()}
/* the Crusher's mark: a shallow dent and cracks running out from the block */
function drawSmash(c,f){const a=Math.min(1,f.life/.6);let s=f.seed;const rnd=()=>{s=(s*9301+49297)%233280;return s/233280};c.save();
  c.fillStyle=f.D?`rgba(40,8,12,${.35*a})`:`rgba(50,35,25,${.3*a})`;ell(c,f.x,f.y,f.r*.42,f.r*.16);c.fill();c.strokeStyle=f.D?`rgba(30,6,10,${.7*a})`:`rgba(40,28,20,${.6*a})`;c.lineWidth=2;c.lineCap='round';c.beginPath();
  for(let i=0;i<9;i++){const g=i*TAU/9+rnd()*.4,r1=f.r*(.55+rnd()*.35);let x=f.x+Math.cos(g)*f.r*.3,y=f.y+Math.sin(g)*f.r*.11;c.moveTo(x,y);for(let k=1;k<=3;k++){const rr_=f.r*.3+(r1-f.r*.3)*k/3,gg=g+(rnd()-.5)*.35;x=f.x+Math.cos(gg)*rr_;y=f.y+Math.sin(gg)*rr_*.38;c.lineTo(x,y)}}c.stroke();c.restore()}

/* ---------- the witch (key 'loom'): one hex held on one enemy, growing ---------- */
/* the hex's colour by its step: green, then violet, then a white-hot pink (in the hollowed world, green to blood red) */
const HEXC=['120,255,150','140,245,190','160,215,255','180,170,255','200,135,255','222,115,245','242,120,225','255,150,235','255,215,250'],
  DHEXC=['150,255,110','175,240,90','200,215,80','225,180,70','240,140,60','250,100,55','255,70,50','255,45,45','255,190,170'];
const hexCol=n=>(DEAD?DHEXC:HEXC)[clamp(Math.round(n),0,8)];
/* where she stands on her tower (x, y, size): the hut's porch, the tower's balcony; the staff's tip is the hex's source */
const HEXW=[null,[15,-28,.62],[0,-64,.6],[0,-74,.64]];
function hexSource(t,o){const q=t.q;if(TS(t,'fly')&&q.gx!=null){o.x=q.gx+(q.wf||1)*12.8;o.y=q.gy-q.alt+Math.sin(G.time*2.2+t.ph)*3-11.2;return o}
  const w=HEXW[Math.min(3,t.lvl)],f=q.face||1;o.x=t.x+w[0]+11*w[2]*f;o.y=t.y+w[1]-58*w[2];return o}
const HS={x:0,y:0};
function loomTick(t,dt,l,B,top){const q=t.q,fly=TS(t,'fly'),silk=TS(t,'silk');if(q.aim0!==(fly?2:1)){q.aim0=fly?2:1;t.mode=fly?0:2}   /* the hex witch starts on Toughest (a single-target tower), the Broom witch on First */q.spin=(q.spin||0)+dt*(t.fire>0?10:4);if(q.beamT>0)q.beamT-=dt;if(q.throwT>0)q.throwT-=dt;if(fly)q.brew=q.throwT>0?0:clamp(1-t.cd/1.1,0,1);
  let cx=t.x,cy=t.y,R;if(fly){witchFly(t,dt,top);cx=q.gx;cy=q.gy;R=TS(t,'wr')*(1+drumAt(cx,cy,'boost'))}else{R=reach(t);q.away=false}
  /* she keeps the enemy she holds while it stays in reach (on Toughest she would otherwise jump to whoever has more health left after every tick, and the hex
     would start again each time); a Sapper, or something hammering at her own tower, makes her let go */
  const pr=e=>e?e.def.sap?2:e.tower===t&&e.state!=='walk'?1:0:-1,old=q.tgt,keep=old&&!old.dead&&!old.under&&!old.pre&&!old.thru&&!(old.riseT>0)&&d2(old.x,old.y,cx,cy)<=R*R,nt=findTarget(cx,cy,R,true,true,0,null,t),tg=keep&&pr(nt)<=pr(old)?old:nt;
  if(q.tgt&&q.tgt!==tg){if(!silk&&q.tgt.loomN)q.tgt.loomN=0;q.tgt=null}
  q.charge=tg?lerp(q.charge||0,tg.loomN||0,Math.min(1,dt*10)):Math.max(0,(q.charge||0)-dt*5);
  if(!tg)return;q.tgt=tg;q.beamT=.2;if(!fly)q.face=lerp(q.face||1,tg.x>=t.x?1:-1,Math.min(1,dt*8));
  if(t.cd>0)return;t.cd=TS(t,'rate');t.fire=1;q.shots=(q.shots||0)+1;
  if(fly){q.throwT=.55;q.brew=0;throwPotion(t,tg,TS(t,'dmg')*rally(cx,cy));return}
  if(q.shots%5===1)SFX.shot('loom',t.x);
  hexHit(tg,TS(t,'dmg')*(1+TS(t,'ramp')*(tg.loomN||0))*rally(cx,cy),t)}
/* the Broom witch on the wing: to the spot she was sent (q.perch), or round and round over her own tower. gx,gy is the ground under her, alt how high she flies;
   spd how fast she is going (it streams her cape back and leans her in), fs her facing turning over smoothly, and a trail of the hex's colour off the straw */
function witchFly(t,dt,top){const q=t.q;q.away=true;if(q.gx==null){q.gx=t.x;q.gy=t.y+4;q.alt=top-30;q.wf=1;q.fs=1;q.spd=0}
  const p=q.perch,hx=p?p.x+Math.cos(G.time*1.3+t.ph)*10:t.x+Math.cos(G.time*.9+t.ph)*20,hy=p?p.y+Math.sin(G.time*1.3+t.ph)*5:t.y+4+Math.sin(G.time*.9+t.ph)*8,ox=q.gx,oy=q.gy;
  const dx=hx-q.gx,dy=hy-q.gy,l=Math.hypot(dx,dy),s=(l>60?190:110)*dt;if(l>s){q.gx+=dx/l*s;q.gy+=dy/l*s}else{q.gx=hx;q.gy=hy}
  if(dt>0)q.spd=lerp(q.spd||0,Math.hypot(q.gx-ox,q.gy-oy)/dt,Math.min(1,dt*4));
  q.wf=q.tgt&&!q.tgt.dead&&q.beamT>0?(q.tgt.x>=q.gx?1:-1):Math.abs(dx)>2?(dx>0?1:-1):(q.wf||1);q.fs=q.wf;   /* she turns over at once, never squeezed flat in between */
  q.alt=lerp(q.alt,p?66:top-30,Math.min(1,dt*1.6));
  if(rand()<dt*(5+q.spd*.1)){const b=Math.sin(G.time*2.2+t.ph)*3;part(q.gx-q.fs*42,q.gy-q.alt+b+3,-q.fs*rand(10,30),rand(-12,12),rand(.4,.8),rand(1.6,3),`rgb(${hexCol(q.charge||0)})`,'star')}}
/* her bottles: flung from the hand at the end of the throw, they arc onto the enemy and burst over everything within the splash, taking the hex a step further on each */
function throwPotion(t,tg,dmg){const q=t.q,f=q.fs<0?-1:1,b=Math.sin(G.time*2.2+t.ph)*3,h=WTHROW[2],x0=q.gx+f*h[0]*.8,y0=q.gy-q.alt+b+h[1]*.8,x1=tg.x,y1=aimY(tg),d=Math.hypot(x1-x0,y1-y0);
  G.projs.push({k:'potion',x0,y0,x1,y1,tgt:tg,dmg,tw:t,r:TS(t,'pot')||34,ramp:TS(t,'ramp')||.2,t:-.2,dur:clamp(d/300,.3,.75),h:24+d*.08,x:x0,y:y0,px:x0,py:y0,rot:rand(TAU)});SFX.shot('potion',t.x)}
function potionLand(p){const x=p.x1,y=p.y1,e=p.tgt,gy=e?e.y:y,col=hexCol(e&&!e.dead?e.loomN|0:0);SFX.shatter();
  fx({k:'ring',x,y:gy+2,r0:6,r1:p.r,life:.35,col,lw:4});fx({k:'flash',x,y,r:20,life:.12});
  for(const o of G.enemies){if(o.dead||o.riseT>0)continue;if(d2(o.x,aimY(o),x,y)>p.r*p.r)continue;hexHit(o,p.dmg*(1+(p.ramp||.2)*(o.loomN||0)),p.tw,2)}
  for(let i=0;i<12;i++){const a=rand(TAU),s=rand(30,110);part(x,y,Math.cos(a)*s,Math.sin(a)*s*.7-40,rand(.3,.6),rand(2,3.5),`rgb(${col})`,'dot')}
  for(let i=0;i<4;i++)part(x+rand(-10,10),y+rand(-6,6),rand(-15,15),rand(-30,-10),rand(.6,1),rand(7,11),DEAD?'rgba(130,50,40,.45)':'rgba(150,255,170,.4)','smoke')}
/* send her: anywhere inside the tower's reach */
function perchSpot(t,x,y){const R=reach(t);if(d2(x,y,t.x,t.y)>R*R)return null;return{x:clamp(x,30,FW-30),y:clamp(y,90,FH-40)}}
function setPerch(t,s){t.q.perch=s;fx({k:'ring',x:s.x,y:s.y,r0:30,r1:6,life:.45,col:'200,150,255',lw:4});SFX.click();SFX.zap()}
/* one tick of the hex: damage, a step more (up to eight), and at the eighth: the Storm spire's lightning, or the Broom witch's toad */
function hexHit(e,dmg,L,steps){hurt(e,dmg,'magic',0,'hex');if(rand()<.35)part(e.x+rand(-5,5),aimY(e)+rand(-5,5),rand(-30,30),rand(-50,-15),.3,2.5,`rgb(${hexCol(e.loomN|0)})`,'star');if(e.dead)return;
  e.loomN=Math.min(8,(e.loomN||0)+(steps||1));e.loomT=3;if(!L||L.dead)return;const silk=TS(L,'silk'),snap=TS(L,'snap');
  if(silk){e.slowT=Math.max(e.slowT,.6);e.slowF=Math.max(e.slowF,.05*e.loomN);
    if(e.loomN>=8){e.loomN=0;const hold=e.def.boss?.5:1.5;e.stunT=Math.max(e.stunT,hold);e.frozen=false;SFX.freeze();
      for(let i=0;i<14;i++)part(e.x+rand(-10,10),aimY(e)+rand(-10,10),rand(-50,50),rand(-70,-10),rand(.4,.8),rand(4,8),DEAD?'rgba(120,150,90,.7)':'rgba(170,255,170,.75)','smoke');
      if(!e.def.boss&&!e.def.fly){e.toadT=hold;text(DEAD?'Rat':'Toad',e.x,aimY(e)-18,'#b8ff9a',16)}else{e.webT=hold;text('Hexed',e.x,aimY(e)-18,'#e6c8ff',15)}}}
  else if(snap&&e.loomN>=8){e.loomN=0;SFX.shatter();SFX.boom();G.shake=Math.max(G.shake,.25);(G.zaps||(G.zaps=[])).push({x:e.x,y:aimY(e),gy:e.y,born:G.time,seed:rand(99)});
    fx({k:'flash',x:e.x,y:aimY(e),r:60,life:.2});fx({k:'ring',x:e.x,y:e.y+3,r0:10,r1:80,life:.45,col:DEAD?'255,70,50':'210,170,255',lw:5});
    for(const o of G.enemies){if(o.dead||d2(o.x,o.y,e.x,e.y)>80*80)continue;o.charT=G.time;hurt(o,snap,'magic',0,'snap')}
    for(let i=0;i<12;i++){const a=rand(TAU),s=rand(40,140);part(e.x,aimY(e),Math.cos(a)*s,Math.sin(a)*s*.6-40,rand(.3,.6),rand(2.5,4.5),pick(DEAD?['#ff6a4a','#ffb347','#fff']:['#d9b8ff','#ffffff','#9fe8ff']),'star')}}}
/* the steps of the hex on an enemy: motes going round it, more and brighter as it grows; the hold on a hexed flyer or boss */
function drawThreads(c,e,t){const n=e.loomN||0;if(!n&&!(e.webT>0))return;const y=aimY(e);
  if(e.webT>0){c.strokeStyle=`rgba(${hexCol(8)},.85)`;c.lineWidth=1.6;for(let i=0;i<3;i++){c.beginPath();c.ellipse(e.x,y,e.def.r+8,e.def.h*.35+4,t*.9+i*TAU/3,0,TAU);c.stroke()}}
  const col=hexCol(n);for(let i=0;i<n;i++){const g=i*TAU/8-t*(2+n*.25),x=e.x+Math.cos(g)*(e.def.r+6),yy=y+Math.sin(g)*5-i*.4;glow(c,x,yy,4+n*.6,col,.55);c.fillStyle=`rgba(${col},.95)`;
    c.save();c.translate(x,yy);c.rotate(g);c.fillRect(-1.6,-1.6,3.2,3.2);c.restore()}}
/* the hex itself, from the staff to the enemy. It is a stream, not a beam (the Sun obelisk's is a straight bar of light): it arcs up off the staff and down on
   the enemy, braided of two strands (three from the third step, four from the sixth), twisting faster, with motes running down it, thin and green at first and
   white-hot pink at eight. The Broom witch throws bottles instead (throwPotion) and is drawn here on the wing; the Storm spire's lightning too */
function drawHexBeams(c,t){for(const tw of G.towers){if(tw.type!=='loom'||tw.dead)continue;const q=tw.q;
    if(TS(tw,'fly')){if(q.gx!=null)drawBroomWitch(c,tw,t);continue}
    const e=q.tgt;if(!(q.beamT>0)||!e||e.dead)continue;hexSource(tw,HS);const n=q.charge||0,col=hexCol(n),x0=HS.x,y0=HS.y,x1=e.x,y1=aimY(e),dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;
    const cx=(x0+x1)/2,cy=(y0+y1)/2-Math.min(70,L*.28),B=(u,o,O)=>{const a=(1-u)*(1-u),b=2*u*(1-u),d=u*u;O[0]=a*x0+b*cx+d*x1+nx*o;O[1]=a*y0+b*cy+d*y1+ny*o;return O},Q=[0,0];
    const m=n>=6?4:n>=3?3:2,amp=2.6+n*.55,spd=7+n*1.3,steps=18;
    c.save();c.lineCap='round';c.lineJoin='round';c.globalCompositeOperation='lighter';
    c.strokeStyle=`rgba(${col},${.1+n*.02})`;c.lineWidth=7+n*1.3;c.beginPath();for(let i=0;i<=steps;i++){B(i/steps,0,Q);i?c.lineTo(Q[0],Q[1]):c.moveTo(Q[0],Q[1])}c.stroke();
    for(let k=0;k<m;k++){c.strokeStyle=`rgba(${col},${.62+n*.03})`;c.lineWidth=1.1+n*.13;c.beginPath();for(let i=0;i<=steps;i++){const u=i/steps,o=Math.sin(u*Math.PI*3.2-t*spd+k*TAU/m)*amp*Math.sin(u*Math.PI);B(u,o,Q);i?c.lineTo(Q[0],Q[1]):c.moveTo(Q[0],Q[1])}c.stroke()}
    if(n>=5){c.strokeStyle=`rgba(255,255,255,${(n-4)*.16})`;c.lineWidth=1;c.beginPath();for(let i=0;i<=steps;i++){B(i/steps,0,Q);i?c.lineTo(Q[0],Q[1]):c.moveTo(Q[0],Q[1])}c.stroke()}
    const M=4+Math.round(n);for(let i=0;i<M;i++){const u=(t*(.8+n*.09)+i/M)%1;B(u,Math.sin(u*9+i*2.3+t*3)*amp*.6*Math.sin(u*Math.PI),Q);const s=1.6+n*.17,tw_=t*6+i;
      c.fillStyle=`rgba(${col},.95)`;c.save();c.translate(Q[0],Q[1]);c.rotate(tw_);poly(c,[0,-s*1.8,s*.45,-s*.45,s*1.8,0,s*.45,s*.45,0,s*1.8,-s*.45,s*.45,-s*1.8,0,-s*.45,-s*.45]);c.fill();c.fillStyle='rgba(255,255,255,.9)';ell(c,0,0,s*.4,s*.4);c.fill();c.restore()}
    c.restore();glow(c,x0,y0,7+n*1.6,col,.6);glow(c,x1,y1,9+n*1.8,col,.5);if(Math.random()<.3+n*.06)part(x1+rand(-6,6),y1+rand(-6,6),rand(-30,30),rand(-50,-10),.25,2+n*.25,`rgb(${col})`,'star')}
  if(G.zaps&&G.zaps.length){G.zaps=G.zaps.filter(z=>G.time-z.born<.45);for(const z of G.zaps)drawZap(c,z,G.time-z.born)}}
function drawZap(c,z,age){const a=1-age/.45,top=z.y-320,col=DEAD?'255,90,70':'215,185,255';let s=z.seed;const rnd=()=>{s=(s*9301+49297)%233280;return s/233280-.5};
  c.save();c.lineCap='round';c.lineJoin='round';const pts=[[z.x+rnd()*40,top]];for(let i=1;i<=9;i++)pts.push([z.x+rnd()*(i<9?44:4),lerp(top,z.y,i/9)]);
  const path=()=>{c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(const p of pts)c.lineTo(p[0],p[1]);c.stroke()};
  c.strokeStyle=`rgba(${col},${.35*a})`;c.lineWidth=14;path();c.strokeStyle=`rgba(${col},${.9*a})`;c.lineWidth=5;path();c.strokeStyle=`rgba(255,255,255,${a})`;c.lineWidth=2;path();
  for(let k=3;k<8;k+=2){const p=pts[k];c.strokeStyle=`rgba(${col},${.7*a})`;c.lineWidth=2;c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[0]+rnd()*60,p[1]+20+Math.abs(rnd())*30);c.stroke()}
  glow(c,z.x,z.gy,70,col,.7*a);c.restore()}
/* the Broom witch on the wing: she bobs, noses up as she rises, leans in when she goes fast, and turns over quickly when she changes her way */
function drawBroomWitch(c,tw,t){const q=tw.q,ph=t*2.2+tw.ph,b=Math.sin(ph)*3,x=q.gx,y=q.gy,sp=clamp((q.spd||0)/190,0,1),fs_=q.fs==null?(q.wf||1):q.fs,sg=fs_<0?-1:1;
  c.save();c.fillStyle=`rgba(20,20,45,${q.perch?.22:.12})`;ell(c,x,y+2,16,6);c.fill();c.translate(x,y-q.alt+b);c.rotate(sg*(Math.cos(ph)*.07+sp*.1));c.scale(sg*Math.max(.12,Math.abs(fs_))*.8,.8);
  (DEAD?DWITCH_FLY:WITCH_FLY)(c,t+tw.ph,q.charge||0,0,{sp,th:q.throwT>0?1-q.throwT/.55:0,br:q.brew||0});c.restore()}

/* ---------- the Drum tower: the beat, and the hearth ---------- */
function drumTick(t,dt,l,B,top){const q=t.q;q.beat=.5+.5*Math.sin(G.time*(B?6:4)+t.ph);q.ring=(q.ring||0)-dt;const r=reach(t);
  if(q.ring<=0){q.ring=4;t.fire=1;fx({k:'ring',x:t.x,y:t.y-2,r0:16,r1:r,life:.9,col:'255,224,138',lw:3});fx({k:'ring',x:t.x,y:t.y-2,r0:8,r1:r*.7,life:.7,col:'255,255,255',lw:2});if(!G.demo)SFX.shot('drum',t.x)}
  const heal=TS(t,'heal');if(!heal)return;t.healT-=dt;if(t.healT>0)return;t.healT=1;let any=false;const hs=G.towers.concat(heroesLive());
  for(const o of hs){if(o===t||o.dead||o.type==='gate'||(o.hp>=o.maxHp&&!(o.burnT>0))||d2(o.x,o.y,t.x,t.y)>r*r)continue;o.hp=Math.min(o.maxHp,o.hp+heal);healSpark(o,2);if(o.burnT>0){o.burnT=0;o.burnN=0}
    fx({k:'beam',x0:t.x,y0:t.y-top-30,x1:o.x,y1:o.y-o.def.top[o.lvl-1]*.5,life:.45,col:'255,200,120'});any=true}if(any)SFX.heal()}
/* when a wave begins, a War drum's towers all loose at once */
function drumVolley(){for(const d of G.towers){if(d.type!=='drum'||d.dead||d.buildT<1||!TS(d,'volley'))continue;const r=reach(d);for(const o of G.towers)if(o!==d&&!o.dead&&d2(o.x,o.y,d.x,d.y)<r*r)o.cd=Math.min(o.cd,0);d.fire=1;fx({k:'ring',x:d.x,y:d.y-2,r0:16,r1:r,life:.6,col:'255,120,90',lw:5})}}

const TWIN_TICK={muster:musterTick,gallery:galleryTick,flail:flailTick,loom:loomTick,drum:drumTick};

/* ---------- the engines of the road ---------- */
function engineSetup(L,demo){const E=L.engine;if(!E)return null;const D=ENGINE[E.kind];return{kind:E.kind,def:D,x:E.x,y:E.y,r:E.r||D.r,price:D.price,hires:0,reload:0,flashT:0,armT:-1,volley:[],target:null,demo:!!demo,q:{arm:.95,loaded:true,wind:0,flash:[0,0,0],load:0}}}
const engineName=E=>DEAD?E.def.dname:E.def.name,engineWhat=E=>DEAD?E.def.dwhat:E.def.what;
function engineAt(x,y){const E=G.engine;if(!E||E.demo)return false;return Math.abs(x-E.x)<46*Math.min(UIZ,1.4)&&y>E.y-E.def.h-20&&y<E.y+24}
const inFan=(x,y)=>{const E=G.engine;return E&&d2(x,y,E.x,E.y)<E.r*E.r};
function armTip(E,a){const px=E.x+6,py=E.y-30-46;return{x:px+Math.cos(a)*64,y:py+Math.sin(a)*64}}
const engineSpot=(x,y)=>roadPoint(x,y,46);
function engineTry(x,y){const E=G.engine;if(!E)return;
  if(!inFan(x,y)){E.flashT=.5;SFX.deny();text('Out of reach',x,y-10,'#ff9b8c',16);return}
  const r=engineSpot(x,y);if(!r||!inFan(r.x,r.y)){SFX.deny();fx({k:'ring',x,y,r0:6,r1:28,life:.35,col:'255,120,110',lw:3});text('Only on the road',x,y-10,'#ff9b8c',16);return}x=r.x;y=r.y;
  if(E.reload>0){SFX.deny();text('Reloading',E.x,E.y-E.def.h-26,'#dfe5ee',16);return}
  if(G.gold<E.price){SFX.deny();text('Not enough gold',x,y-10,'#ff9b8c',16);return}
  engineFire(E,x,y);G.cast=false}
function engineFire(E,x,y){G.gold-=E.price;E.owner=typeof plSeat==='function'?plSeat():0;   /* the hirer's shots are the hirer's (0505-banners.js) */SFX.coin();text('-'+E.price,E.x,E.y-E.def.h-30,'#ffe08a',20);E.hires++;E.price=Math.round(E.price*1.5/5)*5;E.reload=E.def.reload;E.target={x,y};UI.bump('pGold');
  if(E.kind==='barge'){for(let k=0;k<3;k++)E.volley.push({t:k*1,k,x:x+rand(-8,8),y:y+rand(-6,6)});E.q.load=1}
  else{E.armT=0;E.q.loaded=true}}
function engineTick(E,dt){const q=E.q;if(E.reload>0)E.reload=Math.max(0,E.reload-dt);if(E.flashT>0)E.flashT-=dt;if(q.load>0)q.load=Math.max(0,q.load-dt*.6);for(let k=0;k<3;k++)if(q.flash[k]>0)q.flash[k]=Math.max(0,q.flash[k]-dt*5);
  for(const v of E.volley){v.t-=dt;if(v.t<=0&&!v.gone){v.gone=true;q.flash[v.k]=1;SFX.thump();G.shake=Math.max(G.shake,.15);const bk=E.kind==='barge'?BARGE.k:1,mx=E.x,my=E.y+(-26+v.k*18)*bk;   /* the barge is drawn BARGE.k larger (0505c-siege.js) */
      for(let i=0;i<7;i++)part(mx+rand(-4,4),my-12,rand(-40,40),rand(-70,-20),rand(.4,.8),rand(6,10),'rgba(90,85,95,.7)','smoke');fx({k:'flash',x:mx,y:my-14,r:24,life:.12});
      G.projs.push({k:'bomb',x0:mx,y0:my-14,x1:v.x,y1:v.y,dmg:110*G.L.hpMul,r:70,fire:false,scorch:false,stun:.5,slowK:false,t:0,dur:.95,h:150,x:mx,y:my-14,px:mx,py:my-14})}}
  E.volley=E.volley.filter(v=>!v.gone);
  if(E.armT>=0){const was=E.armT;E.armT+=dt;
    if(E.armT<.5){const u=E.armT/.5,e=u*u*(3-2*u);q.arm=lerp(.95,-2.35,e)}
    if(was<.38&&E.armT>=.38){q.loaded=false;const tip=armTip(E,q.arm),tg=E.target;SFX.thump();for(let i=0;i<8;i++)part(tip.x,tip.y,rand(-30,30),rand(-50,0),rand(.3,.6),rand(2,4),'#fff','dot');
      G.projs.push({k:'boulder',x0:tip.x,y0:tip.y,x1:tg.x,y1:tg.y,dmg:260*G.L.hpMul,t:0,dur:1.2,h:230,x:tip.x,y:tip.y,px:tip.x,py:tip.y,rot:0})}
    if(E.armT>=.5&&E.armT<1.2)q.arm=-2.35;
    if(E.armT>=1.2){const u=clamp((E.armT-1.2)/(E.def.reload-1.4),0,1);q.arm=lerp(-2.35,.95,u);q.wind+=dt*5;if(u>=1){E.armT=-1;q.loaded=true}}}}
function boulderLand(p){const x=p.x1,y=p.y1;SFX.boom();if(G.dead)Night.burn(x,y,60);G.shake=Math.max(G.shake,.45);fx({k:'flash',x,y,r:40,life:.14});fx({k:'ring',x,y:y+3,r0:14,r1:60,life:.4,col:G.dead?'255,120,60':'220,240,255',lw:5});
  for(let i=0;i<18;i++){const a=rand(TAU),s=rand(40,170);part(x,y,Math.cos(a)*s,Math.sin(a)*s*.6-60,rand(.4,.9),rand(3,7),G.dead?pick(['#ffb347','#ff7a2e',BONE]):pick(['#fff','#dcecf8','#bcd6ea']),'dot')}
  for(const e of G.enemies){if(e.dead||e.def.fly)continue;if(d2(e.x,e.y,x,y)<60*60){e.charT=G.dead?G.time:e.charT;DIE.from(x,y);hurt(e,p.dmg,'phys',0,'blast');if(!e.dead){e.stunT=Math.max(e.stunT,e.def.boss?.4:1);e.frozen=false}}}
  let bp=null,bd=1e18,bdd=0;for(const q of G.L.P){const a=q.pts;for(let i=0;i<a.length;i+=2){const d=d2(a[i][0],a[i][1],x,y);if(d<bd){bd=d;bp=q;bdd=i*STEP}}}
  if(bp&&bd<60*60)G.rollers.push({path:bp,d:bdd,left:200,rot:0,hit:new Set(),x,y,owner:typeof SIM!=='undefined'?SIM.owner:null})}
/* the boulder rolling on down the road: everything it meets is hit and thrown back; a toll bar or a palisade in its way is smashed */
function rollersTick(dt){for(const r of G.rollers){const p=r.path;r.d+=150*dt;r.left-=150*dt;r.rot+=dt*8;pathAt(p,r.d,TMP);r.x=TMP.x;r.y=TMP.y;
    if(rand()<dt*24)part(r.x+rand(-8,8),r.y+2,rand(-20,20),rand(-30,-5),rand(.4,.8),rand(2,5),G.dead?pick(['#ffb347','#ff7a2e']):'#fff','dot');
    for(const e of G.enemies){if(e.dead||e.def.fly||e.path!==p||r.hit.has(e)||Math.abs(e.d-r.d)>18)continue;r.hit.add(e);e.charT=G.dead?G.time:e.charT;plAs(r.owner,()=>hurt(e,90*G.L.hpMul,'true',0,'crush'));if(e.dead)continue;
      if(e.tower){if(e.slot>=0)e.tower.slots[e.slot]=null;e.tower=null;e.slot=-1}e.state='walk';e.ex=e.ey=0;e.d=Math.max(0,e.d-60);e.stunT=Math.max(e.stunT,e.def.boss?.3:.7);e.frozen=false;place(e);part(e.x,aimY(e),rand(-40,40),rand(-80,-30),.3,4,'#fff','star')}
    for(const t of G.towers){if(t.dead||r.hit.has(t))continue;if(t.type==='gate'&&t.plot.toll&&t.plot.toll.path===G.L.P.indexOf(p)&&Math.abs(t.plot.toll.d-r.d)<24){r.hit.add(t);gateHit(t,null,'smash')}
      else if(t.def.temp&&d2(t.x,t.y,r.x,r.y)<30*30){r.hit.add(t);destroyTower(t)}}
    if(r.left<=0||r.d>=p.len-10){r.done=true;SFX.crumble();for(let i=0;i<12;i++)part(r.x+rand(-8,8),r.y-6,rand(-70,70),rand(-90,-20),rand(.4,.8),rand(3,6),G.dead?pick([BONE,BONE2,'#3a2a2e']):pick(['#c9d8e6','#eef6fb','#9fb4c8']),'chunk')}}
  G.rollers=G.rollers.filter(r=>!r.done)}
function drawRoller(c,r){c.save();c.translate(r.x,r.y);c.fillStyle='rgba(20,20,45,.3)';ell(c,0,2,16,7);c.fill();drawBoulder(c,0,-12,r.rot,DEAD);c.restore()}
function drawEngine(c,E,t){c.save();c.translate(E.x,E.y);(DEAD?DENGINE_ART[E.kind]:ENGINE_ART[E.kind])(c,E.q,t+E.x*.01);c.restore()}
/* the fan on the ground while the card is open or the aim is armed, the reload bar, the engine's own light in the dark */
function drawEngineFan(c,t){const E=G.engine;if(!E||E.demo)return;const open=G.cast==='engine'||(G.sel&&G.sel.engine);
  if(open||E.flashT>0){c.save();c.globalAlpha=G.cast==='engine'?.2:.12;c.fillStyle='#fff3c0';c.beginPath();c.arc(E.x,E.y,E.r,0,TAU);c.fill();c.globalAlpha=1;c.setLineDash([12,9]);c.lineDashOffset=-t*20;c.strokeStyle=E.flashT>0?'rgba(255,106,90,.95)':'rgba(255,243,192,.9)';c.lineWidth=E.flashT>0?5:3;c.beginPath();c.arc(E.x,E.y,E.r,0,TAU);c.stroke();c.setLineDash([]);c.restore()}
  if(G.cast==='engine'){const sp=engineSpot(G.ptr.x,G.ptr.y),ok=!!sp&&inFan(G.ptr.x,G.ptr.y)&&inFan(sp.x,sp.y),ax=ok?sp.x:G.ptr.x,ay=ok?sp.y:G.ptr.y,rr_=E.kind==='barge'?70:60;c.fillStyle=ok?'rgba(255,220,120,.18)':'rgba(255,80,60,.15)';c.strokeStyle=ok?'rgba(255,230,150,.95)':'rgba(255,120,110,.9)';c.lineWidth=2.5;c.setLineDash([8,6]);c.lineDashOffset=-t*30;ell(c,ax,ay,rr_,rr_*.62);c.fill();c.stroke();c.setLineDash([])}}
function drawEngineTop(c,t){const E=G.engine;if(!E||E.demo)return;const y=E.y-E.def.h-14;
  if(E.reload>0){const f=1-E.reload/E.def.reload;rr(c,E.x-30,y-5,60,9,4);fs(c,'rgba(20,16,30,.85)',null);rr(c,E.x-28,y-3,56*f,5,2.5);fs(c,'#ffe08a',null)}
  if(G.sel&&G.sel.engine&&E.reload<=0){const pu=.5+.5*Math.sin(t*3);c.strokeStyle=`rgba(255,255,255,${.5+.4*pu})`;c.lineWidth=2.5;ell(c,E.x,E.y+2,44,18);c.stroke()}}
/* a small picture of the engine for its card and the toast */
function engineIcon(kind,size){const cv2=document.createElement('canvas');cv2.width=cv2.height=size*2;const c=cv2.getContext('2d');c.setTransform(2,0,0,2,size,size*(kind==='barge'?1.05:1.3));c.scale(size/110,size/110);(DEAD?DENGINE_ART[kind]:ENGINE_ART[kind])(c,{arm:.95,loaded:true,wind:0,flash:[0,0,0],load:0},1);return cv2}
