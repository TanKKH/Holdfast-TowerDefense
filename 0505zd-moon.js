/* ================= the blood moon =================
   - pace by kind: moonPace (read by the walk in 04-game.js and preSpd in 0486-death.js) from MOON.pace, else MOON.paceAll; bosses keep their pace.
   - everything gets up (Night.death wrapped): a ground enemy that falls without fire gets up once with MOON.rise of its health.
   - graves by the road (G.mgr): each moon wave opens a few on the road's first stretch only (later ones let Shamblers past every tower), away from
     sites, water, caves and helpers; each sends up Shamblers every MOON.gGap s until empty or the moon sets. Fire (Night.burn) closes one. Places
     come from a fixed hash of road and wave, not the dice. A UI-called wave runs startWave twice (outside the beat, then inside it): G.mOpenW
     makes the graves open once.
   - a tower that falls under the moon bursts (destroyTower wrapped): MOON.burstDmg x hpMul x wave growth within MOON.burstR, half to bosses;
     its kills stay down (e.noRise) and nearby bodies are blown apart.
   - the look: Night.sky replaced, a red glow under walkers and streaks behind hurried ones (one fill each, in Night.ground), larger red eyes
     (zeye while MOONEYE; 04-game.js's drawEnemy adds 'M' to the picture key under the moon).
   deterministic: battle changes run in the sim's update and use only rand; the looks use vrand */
const MOON={rise:.35,
  pace:{gnaw:1.4,skirm:1.4,torch:1.4,brute:1,shield:1,troll:1,siege:1,sapper:1,warg:1},paceAll:1.2,
  graves:2,gravesLate:3,vigil:1,vigilLate:2,gN:2,gMax:4,gFirst:2.2,gGap:4.2,
  burstR:[0,125,135,150],burstDmg:[0,120,170,220]};
for(const k in MOON.pace)if(ZENEMIES[k])ZENEMIES[k].moonPace=MOON.pace[k];
function moonPace(D){if(!D||D.boss||D.king)return 1;return D.moonPace!=null?D.moonPace:MOON.paceAll}

/* ---------- everything gets up ---------- */
{const d0=Night.death;Night.death=function(e,reward){const D=e.def;
  if(reward&&G.dead&&G.moon&&!D.fly&&!D.swim&&!D.boss&&!D.king&&!D.rise&&!e.risen&&!e.noRise&&!this.charred(e)){
    if(D.drop)this.corpse(e,D.drop,1,1.2,true);
    this.corpse(e,e.type,MOON.rise,RISE_T);this.tell('rise');return true}
  return d0.call(this,e,reward)}}

/* ---------- graves by the road ---------- */
const mHash=(a,b)=>{let h=Math.imul(a^0x9e3779b9,0x85ebca6b)^Math.imul(b+0x632be5ab,0xc2b2ae35);h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);return(h^h>>>12)>>>0};
function moonGraveSpots(n){const L=G.L,out=[];if(!L||!L.P||n<=0)return out;
  const seed=(L.id||'').split('').reduce((s,ch)=>s*31+ch.charCodeAt(0)|0,7)+Math.max(0,G.wave)*977;
  for(const strict of[true,false]){const cand=[];
    L.P.forEach((p,pi)=>{if(p.thin||p.lava||p.noRand||!p.len)return;for(const u of[.12,.18,.24,.3,.36])for(const sg of[1,-1]){pathAt(p,p.len*u,TMP);const off=48+((u*100|0)%3)*5,x=TMP.x-TMP.ty*sg*off,y=TMP.y+TMP.tx*sg*off;
      if(x<80||x>FW-80||y<140||y>FH-90||roadNear(L,x,y).d<34||inWater(L,x,y,26))continue;
      if(G.plots.some(q=>d2(q.x,q.y,x,y)<66*66)||(L.caves||[]).some(r=>d2(r.x,r.y,x,y)<66*66)||(L.spots||[]).some(r=>d2(r.x,r.y,x,y)<56*56||d2(r.bx,r.by,x,y)<56*56))continue;
      if(strict&&L.decor&&L.decor.some(d=>d2(d.x,d.y,x,y)<30*30))continue;
      cand.push({x,y,path:p,d:p.len*u,h:mHash(seed,pi*64+(u*100|0)*2+(sg>0?1:0))})}});
    cand.sort((a,b)=>a.h-b.h);for(const c of cand){if(out.length>=n)break;if(out.some(o=>d2(o.x,o.y,c.x,c.y)<200*200))continue;out.push(c)}
    if(out.length>=n)break}
  return out}
function moonRise(force){if(G.demo||!G.dead||G.king)return;if(!force&&G.mOpenW===G.wave)return;G.mOpenW=G.wave;if(!G.mgr)G.mgr=[];const n=G.waves.length,late=G.wave>=Math.floor(n/2),vig=G.mod&&G.mod.moonAll;
  const k=G.sandbox?MOON.graves:vig?(late?MOON.vigilLate:MOON.vigil):(late?MOON.gravesLate:MOON.graves),cnt=Math.min(MOON.gMax,MOON.gN+Math.floor(Math.max(0,G.wave)/4));
  const S=moonGraveSpots(k);for(const s of S){G.mgr.push({x:s.x,y:s.y,path:s.path,d:s.d,n:cnt,t:MOON.gFirst,age:0,shut:0,shutT:0,ph:vrand(TAU)});
    for(let i=0;i<10;i++)part(s.x+vrand(-16,16),s.y+vrand(-5,5),vrand(-80,80),vrand(-200,-60),vrand(.5,.9),vrand(3,7),vpick(['#2b2228','#3a2c22','#5a0c10']),'chunk')}
  if(S.length){G.shake=Math.max(G.shake,.3);SFX.groan();Night.tell('mgrave')}}
function moonGravesShut(how){if(G.mgr)for(const g of G.mgr)if(!g.shut){g.shut=how;g.shutT=0;g.n=0}}
{const s0=startWave;startWave=function(){const w=G.wave,r=s0.apply(this,arguments);if(G.wave!==w&&G.dead&&G.moon)moonRise();return r}}
{const b0=Night.burn;Night.burn=function(x,y,r,quiet){const n=b0.call(this,x,y,r,quiet);
  if(G.mgr)for(const g of G.mgr){if(g.shut||d2(g.x,g.y,x,y)>(r+24)*(r+24))continue;g.shut=1;g.shutT=0;g.n=0;Gore.ash(g.x,g.y+2,24);text('Grave closed',g.x,g.y-58,'#ffb347',17);SFX.crumble()}
  return n}}
{const r0=Night.reset;Night.reset=function(){r0.apply(this,arguments);G.mgr=[];G.mRise=0;G.mWas=false;G.mOpenW=null}}
{const k0=Night.kingFalls;Night.kingFalls=function(e){moonGravesShut(2);return k0.call(this,e)}}
{const u0=Night.update;Night.update=function(dt){u0.call(this,dt);
  const was=!!G.mWas;G.mWas=!!G.moon;if(G.moon&&!was){G.mRise=2.6;if(G.sandbox)moonRise(true)}else if(!G.moon&&was)moonGravesShut(2);
  if(G.mRise>0)G.mRise=Math.max(0,G.mRise-dt);
  const M=G.mgr;if(!M||!M.length)return;
  for(let i=M.length-1;i>=0;i--){const g=M[i];g.age+=dt;if(g.shut){g.shutT+=dt;if(g.shutT>1.2)M.splice(i,1);continue}
    if(g.n<=0){g.shut=3;g.shutT=0;continue}
    if(G.hourT>0||G.endT!=null||G.over)continue;   /* the stilled hour holds the graves too */
    g.t-=dt;if(g.t>0)continue;g.t=MOON.gGap;g.n--;raise('gnaw',g.path,g.d,rand(-10,10),1,g.x+rand(-4,4),g.y+4).mg=1;SFX.rise();
    for(let j=0;j<6;j++)part(g.x+vrand(-10,10),g.y+vrand(-4,4),vrand(-60,60),vrand(-150,-50),vrand(.4,.8),vrand(3,6),vpick(['#2b2228','#3a2c22','#5a0c10']),'chunk')}}}
/* a grave torn open beside the road: a ragged crack, the stone pushed up out of it, the red lights for what is still inside */
function drawMoonGrave(c,t,g){const op=clamp(g.age/.8,0,1),sh=g.shut?clamp(1-g.shutT/1.2,0,1):1;if(sh<=0)return;c.save();c.translate(g.x,g.y);c.globalAlpha=sh;
  if(!g.shut||g.shut!==1)glow(c,0,0,64*op,'255,30,20',.5*op*(.8+.2*Math.sin(t*3+g.ph)));
  c.beginPath();for(let i=0;i<14;i++){const a=i/14*TAU,r=(32+8*Math.sin(i*2.3+g.ph)+4*Math.sin(i*5.1+g.ph*2))*op;const x=Math.cos(a)*r,y=Math.sin(a)*r*.42+3;i?c.lineTo(x,y):c.moveTo(x,y)}c.closePath();
  c.fillStyle=g.shut===1?'rgba(30,20,24,.85)':'rgba(10,2,4,.85)';c.fill();c.strokeStyle='rgba(60,40,36,.9)';c.lineWidth=2;c.stroke();
  for(let i=0;i<4;i++){const a=g.ph+i*1.7,l=(16+9*Math.sin(i*3.3+g.ph))*op;line(c,Math.cos(a)*24*op,Math.sin(a)*10*op+3,Math.cos(a)*(24*op+l),Math.sin(a)*(10*op+l*.42)+3,'rgba(14,4,6,.8)',1.6)}
  const s=1.05*ease.back(op);c.translate(0,g.shut>1?(1-sh)*18:0);c.scale(s,s*(g.shut>1?sh:1));drawGrave(c,t,g.shut?0:g.n,g.ph);c.restore()}
{const k0=kitItems;kitItems=function(I){k0(I);if(!G.dead||!G.mgr||!G.mgr.length)return;for(const g of G.mgr)I.push({y:g.y-1,k:15,o:{x:g.x,y:g.y,draw:(c,tm)=>drawMoonGrave(c,tm,g)}})}}

/* ---------- a tower that falls under the moon bursts in blood ---------- */
function moonBurst(t){const l=clamp(t.lvl|0,1,3),R=MOON.burstR[l],dm=MOON.burstDmg[l]*(G.L.hpMul||1)*(1+.07*Math.max(0,G.wave)),y=t.y-20;
  for(const e of G.enemies.slice()){if(e.dead||e.pre||e.under||e.thru||e.hid||e.out)continue;if(d2(e.x,e.y,t.x,t.y)>R*R)continue;
    const b=e.def.boss||e.def.king,nr=e.noRise;if(!b)e.noRise=true;hurt(e,dm*(b?.5:1),'true',true,'blast');if(!e.dead)e.noRise=nr}
  const cs=G.corpses;if(cs)for(let i=cs.length-1;i>=0;i--){const o=cs[i];if(o.boss||d2(o.x,o.y,t.x,t.y)>R*R)continue;cs.splice(i,1);Gore.splat(o.x,o.y+2,11)}
  G.shake=Math.max(G.shake,.75);SFX.boom();SFX.splat();SFX.squelch();
  fx({k:'flash',x:t.x,y,r:R*.8,life:.22});fx({k:'ring',x:t.x,y:t.y+2,r0:20,r1:R,life:.5,col:'200,16,20',lw:14});fx({k:'ring',x:t.x,y:t.y+2,r0:10,r1:R*.75,life:.35,col:'255,120,100',lw:5});
  Gore.spray(t.x,y,28,340);for(let i=0;i<16;i++){const a=vrand(TAU),q=vrand(.2,1)*R;Gore.splat(t.x+Math.cos(a)*q,t.y+Math.sin(a)*q*.45,vrand(4,10))}
  for(let i=0;i<10;i++)Gore.chunk(t.x+vrand(-20,20),y-vrand(0,30),t.y+vrand(-20,26),i%3?'gib':'bone',vrand(3.5,6));
  text('Blood burst',t.x,t.y-t.def.top[l-1]-30,'#ff6a5a',21);Night.tell('mburst')}
{const t0=destroyTower;destroyTower=function(t){if(G.dead&&G.moon&&!G.demo&&!t.dead&&!t.hero&&!t.troop&&!t.def.temp&&t.type!=='gate')moonBurst(t);return t0.apply(this,arguments)}}

/* ---------- the look ---------- */
let MOONEYE=false;
{const z0=zeye;zeye=function(c,x,y,r){if(!MOONEYE)return z0(c,x,y,r);glow(c,x,y,r*6,'255,24,16',.9);z0(c,x,y,r*1.45)}}
{const r0=renderEnemy;renderEnemy=function(c,e){const m=MOONEYE;MOONEYE=!!(G.dead&&G.moon&&!e.dead);try{return r0(c,e)}finally{MOONEYE=m}}}
Night.sky=function(c,t,a){const R=G.mRise>0&&!REDUCED?G.mRise/2.6:0;
  c.fillStyle=`rgba(140,4,12,${.22*a+.14*R})`;c.fillRect(VB.x,VB.y,VB.w,VB.h);
  const cx=VB.x+VB.w/2,cy=VB.y+VB.h/2,v=c.createRadialGradient(cx,cy,Math.min(VB.w,VB.h)*.32,cx,cy,Math.max(VB.w,VB.h)*.7);v.addColorStop(0,'rgba(40,0,4,0)');v.addColorStop(1,`rgba(40,0,4,${.55*a})`);c.fillStyle=v;c.fillRect(VB.x,VB.y,VB.w,VB.h);
  const zs=VB.w/(VW+80),mx=VB.x+40*zs+(VB.w-80*zs)*.7,my=VB.y+40*zs+lerp(-210,6,ease.out(a))*zs;   /* the moon keeps its size on the screen when the view closes in */
  if(!REDUCED){c.save();c.globalCompositeOperation='lighter';for(let i=0;i<5;i++){const g=1.05+i*.26+Math.sin(t*.25+i)*.06,l=980*zs;c.beginPath();c.moveTo(mx,my);c.lineTo(mx+Math.cos(g-.07)*l,my+Math.sin(g-.07)*l);c.lineTo(mx+Math.cos(g+.07)*l,my+Math.sin(g+.07)*l);c.closePath();c.fillStyle=`rgba(255,40,30,${(.06+.08*R)*a})`;c.fill()}
    if(R>0){c.strokeStyle=`rgba(255,50,36,${R*.4})`;c.lineWidth=(5+14*R)*zs;c.beginPath();c.arc(mx,my,140*zs+(1-R)*Math.max(VB.w,VB.h),0,TAU);c.stroke()}c.restore()}
  moonDisc(c,mx,my,128*zs*(1+.06*R),t,a)};
{const g0=Night.ground;Night.ground=function(c,t){g0.call(this,c,t);const a=G.moonA||0;if(a<.03)return;const E=G.enemies;
  c.save();c.globalCompositeOperation='lighter';c.beginPath();
  for(const e of E){if(e.dead||e.hid||e.def.fly||e.def.swim||e.pre||e.under||e.riseT>0)continue;const r=e.def.r*1.35;c.moveTo(e.x+r,e.y+1);c.ellipse(e.x,e.y+1,r,r*.44,0,0,TAU)}
  c.fillStyle=`rgba(190,16,14,${.3*a})`;c.fill();
  c.beginPath();for(const e of E){if(e.dead||e.hid||e.def.fly||e.def.swim||e.pre||e.under||e.riseT>0||e.state!=='walk'||!(e.v>0)||moonPace(e.def)<=1.25||!e.path)continue;
    pathAt(e.path,clamp(e.d,0,e.path.len),TMP);const r=e.def.r,an=Math.atan2(TMP.ty,TMP.tx);for(const q of[[1.5,1.25,.36],[2.9,.9,.26]]){const x=e.x-TMP.tx*r*q[0],y=e.y-TMP.ty*r*q[0];c.moveTo(x+Math.cos(an)*r*q[1],y+Math.sin(an)*r*q[1]);c.ellipse(x,y,r*q[1],r*q[2],an,0,TAU)}}
  c.fillStyle=`rgba(255,36,26,${.2*a})`;c.fill();c.restore()}}

/* ---------- what the night's rules say ---------- */
{const R=NRULES.find(r=>r.id==='moon');if(R){R.short='Every third wave. Everything that falls without fire gets up, graves open beside the road, and a tower that falls bursts in blood.';
  R.long=['Every third wave on the dead road is fought under a blood moon. While it is up, everything that falls without fire gets up once more with a third of its health, Bloats, Coffin-bearers and Grave trolls too. Bosses and flyers do not. Bodies get up in half the time.',
    'When the moon rises, graves crack open beside the road and send up Shamblers until the moon sets. Fire on a grave closes it: a Kiln shell, Starfall, an Oil pot or a lava vent.',
    'The moon does not hurry everyone. Shamblers, Spitters and Pyre-bearers run 40% faster, and a red streak trails behind them. Bloats, Coffin-bearers, Grave trolls, Skull-slings, Screamers, Bone-hound riders and the bosses keep their pace. The rest walk 20% faster.',
    'A tower that falls under the moon bursts in blood. It hurts everything near it hard, and what the burst kills stays down. It still leaves a grave.',
    'The moon sets when the wave is cleared, and the graves by the road close with it. The next-wave box warns you when one is coming.'];
  R.beat='Bring fire to a blood moon: burn what falls and close the graves by the road. Keep Starfall for the moonrise, and do not send a moon wave early unless the road is empty.'}}
NTELL.moon[2]='Every third wave. Everything that falls without fire gets up once more, and graves open beside the road. Burn them.';
NTELL.mgrave=[()=>ruleIcon('grave',56),'Graves by the road','The blood moon opens graves beside the road. Each sends up Shamblers until the moon sets. Fire on a grave closes it.'];
NTELL.mburst=[()=>ruleIcon('moon',56),'The tower burst','Under the blood moon a falling tower bursts in blood. It hurts everything near it, and what it kills stays down.'];

Lang.add(String.raw`
;; the blood moon (0505zd-moon.js)
Everything that falls gets up. Burn them
倒下的都会爬起来。烧掉它们

Everything that falls gets up, and graves open by the road
倒下的都会爬起来，路边还会裂开坟墓

Every third wave. Everything that falls without fire gets up, graves open beside the road, and a tower that falls bursts in blood.
每逢第三波。没被火烧死的都会爬起来，路边会裂开坟墓，倒下的塔会血肉横飞地炸开。

Every third wave on the dead road is fought under a blood moon. While it is up, everything that falls without fire gets up once more with a third of its health, Bloats, Coffin-bearers and Grave trolls too. Bosses and flyers do not. Bodies get up in half the time.
亡者大道上每逢第三波都在血月下开战。血月当空时，没被火烧死的敌人都会再爬起来一次，带着三分之一的血量，胀尸、抬棺者和墓穴巨魔也一样。首领和飞行的不会。尸体爬起的时间减半。

When the moon rises, graves crack open beside the road and send up Shamblers until the moon sets. Fire on a grave closes it: a Kiln shell, Starfall, an Oil pot or a lava vent.
血月升起时，路边会裂开几座坟墓，不停放出行尸，直到月亮落下。用火烧坟墓就能封住它：尸窑的炮弹、星落、油罐或熔岩口都行。

The moon does not hurry everyone. Shamblers, Spitters and Pyre-bearers run 40% faster, and a red streak trails behind them. Bloats, Coffin-bearers, Grave trolls, Skull-slings, Screamers, Bone-hound riders and the bosses keep their pace. The rest walk 20% faster.
血月并不催促所有敌人。行尸、喷吐者和殉火者跑快 40%，身后拖着一道红影。胀尸、抬棺者、墓穴巨魔、颅骨投石车、尖啸者、骨犬骑手和首领速度不变。其余的走快 20%。

A tower that falls under the moon bursts in blood. It hurts everything near it hard, and what the burst kills stays down. It still leaves a grave.
在血月下倒塌的塔会血肉横飞地炸开，重创附近的一切，被它炸死的不会再爬起来。原地照样会留下坟墓。

The moon sets when the wave is cleared, and the graves by the road close with it. The next-wave box warns you when one is coming.
这一波清完，月亮就落下，路边的坟墓也随之合上。下一波的提示框会预告血月将至。

Bring fire to a blood moon: burn what falls and close the graves by the road. Keep Starfall for the moonrise, and do not send a moon wave early unless the road is empty.
血月来时要带火：烧掉倒下的，封住路边的坟墓。星落留到月升时用；除非路上已空，否则别提前放出血月那一波。

Every third wave. Everything that falls without fire gets up once more, and graves open beside the road. Burn them.
每逢第三波。没被火烧死的都会再爬起来一次，路边还会裂开坟墓。烧掉它们。

Graves by the road
路边的坟墓

The blood moon opens graves beside the road. Each sends up Shamblers until the moon sets. Fire on a grave closes it.
血月在路边裂开了坟墓。每一座都会不停放出行尸，直到月亮落下。用火烧坟墓就能封住它。

The tower burst
塔炸开了

Under the blood moon a falling tower bursts in blood. It hurts everything near it, and what it kills stays down.
血月下倒塌的塔会血肉横飞地炸开，伤到附近的一切，被它炸死的不会再爬起来。

Blood burst
血爆

Grave closed
坟墓已封
`);
