/* ================= fourth supply (Dragon perch), the charter's coins at the purse, the dead world's oil pot, shaded supply icons =================
   - Dragon perch (GOODS 'drake', TOWERS.drake, every save starts with one): placed on any empty build site (not a ruin or the toll's stones; in
     a split camp only your own). For DRK.life s it breathes fire over the thickest crowd in reach, flyers too: a cone 2 x DRK.half rad wide,
     true damage x the road's hpMul, burning DRK.burn s. Every DRK.volCd s it spits DRK.vol fireballs down the road at the leaders. Holds nobody.
     In the dead world it is the Bone wyrm: its kills are ash (Night.charred) and it burns bodies. Built free on the site, so it seals a grave.
   - Merchant's charter: coins pour out of the gold plaque (shown with a x2 seal and a timer bar), and each kill throws a coin to it.
   - oil pot in the dead world: its own text, burning ground as wide as the blast (64) for 5 s, bodies within 90 burn at once, and splashed
     enemies burn 3 s so what dies then stays down; bodies glow while aiming it.
   - MK_ICON: shaded supply icons, swapped into ICON once 05-ui.js has made it.
   must sit before 0500-beats.js in build.sh so the sim's useItem order wraps this one. Also touched: 04-game.js (the generic aim ring skips
   'drake'), 04995-bench.js (no temporary towers). Art: 0495n-drakeart.js (TOWER_ART.drake, DTOWER_ART.drake, dk_dragon) */

const DRK={half:.36,breath:1.2,tick:.15,burn:2,vol:5,volR:58,volDmg:60,volCd:8,first:3.5,gap:.13,life:30,site:56};
const DRAKE_TXT="A tamer's stone perch with a young fire dragon on it, raised on any empty build site. For 30 seconds it breathes fire over the thickest crowd in reach, flyers too, and every 8 seconds it rears and spits five fireballs down the road. Then the tamer whistles it home.";
const DRAKE_DTXT="A dragon's bones on a heap of skulls, a fire still burning in its ribs, raised on any empty build site. For 30 seconds it breathes fire over the thickest crowd in reach, flyers too, and every 8 seconds it spits five fireballs down the road. What it burns stays down.";
const OIL_DTXT='A clay pot of lamp oil, the cheapest fire in the long night. Whatever it kills is ash, the bodies lying where it breaks burn before they can get up, and the road burns there for 5 seconds: whatever walks through burns too.';

/* ---------- the supply, and the oil pot's words in the dead world ---------- */
GOODS.push({id:'drake',price:60,aim:true,start:1});
{const g=GOODS[GOODS.length-1];Object.defineProperty(g,'name',{get:()=>DEAD?'Bone wyrm':'Dragon perch',enumerable:true});Object.defineProperty(g,'what',{get:()=>DEAD?DRAKE_DTXT:DRAKE_TXT,enumerable:true})}
{const o=GOODS.find(g=>g.id==='oil');if(o){const w=o.what;Object.defineProperty(o,'what',{get:()=>DEAD?OIL_DTXT:w,enumerable:true,configurable:true})}}

/* ---------- the tower: temporary, free, never in a build menu ---------- */
TOWERS.drake={names:['Dragon perch'],dnames:['Bone wyrm'],role:'A dragon for thirty seconds',
  desc:'A young fire dragon on a stone perch. It breathes fire over the thickest crowd in reach, flyers too, and every 8 seconds it rears and spits five fireballs down the road. The tamer takes it home after 30 seconds.',
  ddesc:"A dragon's bones with a fire still in its ribs. It breathes fire over the thickest crowd in reach, flyers too, and every 8 seconds it spits five fireballs down the road. What it burns stays down. It goes back to its grave after 30 seconds.",
  up:[''],cost:[0],hp:[1400],armor:[.3],block:[0],range:[210],dmg:[60],rate:[.9],breath:[16],top:[104],max:1,temp:DRK.life};   /* dmg/rate is only what the card's Hit bar reads (about 67 a second to each foe in the fire); a breath's tick is 'breath' */
DWORDS.push(['Dragon perch','Bone wyrm']);
if(!TOWER_ART.drake)TOWER_ART.drake=(c,l,st)=>TOWER_ART.bastion(c,1,st);   /* until 0495n-drakeart.js is in */

/* where the fire leaves the jaws: the head turns on (24,-88) above the perch's foot, the snout 18 beyond it (the art draws it there, 0495n-drakeart.js) */
const dk_face=t=>t.q&&t.q.f||(Math.cos(t.aim)<0?-1:1);   /* q.f: which way it faces (turned with a dead zone, so a foe straight below does not flip it back and forth) */
function dk_ang(aim,f){let a=f>0?aim:Math.PI-aim;while(a>Math.PI)a-=TAU;while(a<-Math.PI)a+=TAU;return clamp(a,-.8,1.45)}
const dk_aimW=t=>{const f=dk_face(t),a=dk_ang(t.aim,f);return f>0?a:Math.PI-a};
function dk_mouth(t,o){o=o||{};const f=dk_face(t),a=dk_ang(t.aim,f);o.x=t.x+f*(24+18*Math.cos(a));o.y=t.y-88+18*Math.sin(a);return o}
const DK_M={},DK_N={};
const dk_ok=e=>!e.dead&&!e.under&&!e.pre&&!e.thru&&!e.hid&&!e.dk;
const dk_hp=()=>G.L&&G.L.hpMul||1;
/* the thickest crowd in reach: most neighbours within 60, then the furthest along */
function dk_pick(t,R){const c=[];for(const e of G.enemies){if(!dk_ok(e))continue;const d=d2(e.x,e.y,t.x,t.y);if(d>R*R||e.fog&&d>6400)continue;c.push(e)}
  let best=null,bs=-1;for(const e of c){let n=0;for(const o of c)if(d2(o.x,o.y,e.x,e.y)<3600)n++;const s=n+(e.path&&e.path.len?e.d/e.path.len:0)*.9;if(s>bs){bs=s;best=e}}return best}
function dk_turn(t,tx,ty,dt,k){const q=t.q,f0=dk_face(t);if(tx-t.x>14)q.f=1;else if(tx-t.x<-14)q.f=-1;else q.f=f0;
  const M=dk_mouth(t,DK_N),want=Math.atan2(ty-M.y,tx-M.x);let d=want-t.aim;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;
  /* turning round is a flip of the whole body, not a sweep of the head through the sky */
  if(q.f!==f0||Math.abs(d)>2.2)t.aim=want;else t.aim+=d*Math.min(1,dt*k)}
/* the volley's targets: the leaders on foot, each 40 from the last, then the road ahead of the first */
function dk_volley(t,R){const c=[];for(const e of G.enemies){if(!dk_ok(e)||e.def.fly)continue;if(d2(e.x,e.y,t.x,t.y)>R*R*1.44)continue;c.push(e)}
  if(!c.length)return[];c.sort((a,b)=>(a.path.len-a.d)-(b.path.len-b.d));const o=[];
  for(const e of c){if(o.length>=DRK.vol)break;if(o.some(p=>d2(p.x,p.y,e.x,e.y)<1600))continue;o.push({x:e.x,y:e.y-4})}
  const L=c[0];for(let k=1;o.length<DRK.vol&&k<8;k++){pathAt(L.path,Math.min(L.path.len-LEAK-20,L.d+46*k),TMP);if(d2(TMP.x,TMP.y,t.x,t.y)<R*R*1.6)o.push({x:TMP.x,y:TMP.y-4})}
  return o.slice(0,DRK.vol)}
function dk_spit(t){const q=t.q,p=q.pts&&q.pts.shift();if(!p)return;dk_turn(t,p.x,p.y,1,99);dk_mouth(t,DK_M);
  const d=Math.hypot(p.x-DK_M.x,p.y-DK_M.y);G.projs.push({k:'fball',dr:1,x0:DK_M.x,y0:DK_M.y,x1:p.x,y1:p.y,dmg:DRK.volDmg*dk_hp(),r:DRK.volR,t:0,dur:clamp(d/430,.3,.7),h:34,x:DK_M.x,y:DK_M.y,px:DK_M.x,py:DK_M.y});
  t.fire=Math.max(t.fire,.35);for(let i=0;i<6;i++)part(DK_M.x,DK_M.y,vrand(-60,60),vrand(-70,10),vrand(.25,.45),vrand(3,6),vpick(['#fff1b0','#ffb347','#ff7a2e']),'dot')}
/* one breath tick: everything in the cone takes it and burns */
function dk_breath(t,R){const M=dk_mouth(t,DK_M),aw=dk_aimW(t),dmg=TS(t,'breath')*dk_hp()*(typeof rally==='function'?rally(t.x,t.y):1);t.fire=Math.max(t.fire,.3);
  for(const e of G.enemies){if(!dk_ok(e))continue;if(d2(e.x,e.y,t.x,t.y)>R*R*1.17)continue;const dx=e.x-M.x,dy=aimY(e)-M.y,d=Math.hypot(dx,dy);let da=Math.atan2(dy,dx)-aw;while(da>Math.PI)da-=TAU;while(da<-Math.PI)da+=TAU;
    if(Math.abs(da)>DRK.half+Math.atan2(e.def.r||8,Math.max(d,1)))continue;e.charT=G.time;hurt(e,dmg,'true',true,'fire');if(!e.dead)e.burnT=Math.max(e.burnT||0,DRK.burn)}
  if(G.dead){const L=Math.min(R*1.1,(t.q.tg&&!t.q.tg.dead?Math.hypot(t.q.tg.x-M.x,aimY(t.q.tg)-M.y)+50:R));for(const k of[.5,.78,1])Night.burn(M.x+Math.cos(aw)*L*k,M.y+Math.sin(aw)*L*k+8,10+L*k*.22,k<1)}}
TWIN_TICK.drake=(t,dt)=>{const q=t.q;if(q.land==null){q.land=1;q.sp=DRK.first;q.br=0;q.vol=0}
  if(q.land>0){q.land=Math.max(0,q.land-dt/.95);if(q.land<=0)dk_landed(t);return}
  if(q.rear>0)q.rear=Math.max(0,q.rear-dt*1.25);q.sp-=dt;const R=reach(t);
  if(q.vol>0){q.vt-=dt;if(q.vt<=0){dk_spit(t);q.vt=DRK.gap;q.vol--;if(q.vol<=0)t.cd=Math.max(t.cd,.5)}return}
  if(q.br>0){q.br-=dt;q.rt-=dt;if(q.rt<=0||!q.tg||!dk_ok(q.tg)){q.tg=dk_pick(t,R)||q.tg;q.rt=.3}
    if(q.tg&&!q.tg.dead)dk_turn(t,q.tg.x,aimY(q.tg),dt,5);q.tk-=dt;if(q.tk<=0){q.tk=DRK.tick;dk_breath(t,R)}
    if(q.br<=0){q.br=0;t.cd=TS(t,'rate')}return}
  const tg=dk_pick(t,R);if(!tg)return;dk_turn(t,tg.x,aimY(tg),dt,4);
  if(q.sp<=0){const pts=dk_volley(t,R);if(pts.length){q.pts=pts;q.vol=pts.length;q.vt=.32;q.sp=DRK.volCd;q.rear=1;if(!SND.play('sk_phoenix',t.x))SFX.thump();return}q.sp=.5}
  if(t.cd<=0){q.br=DRK.breath;q.tk=0;q.tg=tg;q.rt=.3;if(!SND.play('fire',t.x,{vol:1.1}))SFX.shot('font',t.x)}};
function dk_landed(t){G.shake=Math.max(G.shake,.25);fx({k:'ring',x:t.x,y:t.y-46,r0:10,r1:70,life:.45,col:'255,200,120',lw:4});
  for(let i=0;i<14;i++)part(t.x+vrand(-30,30),t.y-vrand(36,50),vrand(-70,70),vrand(-60,-10),vrand(.4,.8),vrand(5,9),'rgba(200,180,160,.7)','smoke');
  if(!SND.play('die_drake',t.x,{rate:1.25,vol:.8}))SFX.thump()}

/* ---------- where it can stand: the empty site nearest the tap, within 56 (a fixed reach, so both players of a camp agree) ---------- */
const dk_free=p=>!p.tower&&!p.ruin&&!p.fix&&!p.toll&&!(typeof plCoop==='function'&&plCoop()&&p.owner!=null&&p.owner!==plSeat());
function dk_site(x,y){let best=null,bd=DRK.site*DRK.site;for(const p of G.plots){if(!dk_free(p))continue;const d=d2(x,y,p.x,p.y-2);if(d<bd){bd=d;best=p}}return best}
function dk_place(p){const t=buildTower(p,'drake',true);t.spent=0;t.buildT=1;t.q.f=p.x>FW/2?-1:1;t.aim=t.q.f>0?-.35:Math.PI+.35;t.q.land=1;t.q.sp=DRK.first;t.q.br=0;t.q.vol=0;
  SFX.build();if(!SND.play('whoosh',t.x))SFX.click();fx({k:'ring',x:t.x,y:t.y-2,r0:12,r1:58,life:.4,col:'255,224,150',lw:4});
  for(let i=0;i<16;i++)part(t.x+vrand(-26,26),t.y+vrand(-4,6),vrand(-40,40),vrand(-50,-10),vrand(.4,.8),vrand(5,10),DEAD?'rgba(70,60,66,.8)':'rgba(215,200,170,.8)','smoke');
  if(!G.demo&&!G.sandbox)UI.banner(DEAD?'Bone wyrm':'Dragon perch','It breathes fire for 30 seconds');return t}

{const u0=useItem;useItem=function(id,x,y){
  if(id==='drake'){const p=dk_site(x,y);if(!p){SFX.deny();text('Only on an empty site',x,y-10,'#ff9b8c',16);return false}if(!G.sandbox&&!plSpend('drake'))return false;G.cast=false;dk_place(p);return true}
  if(id==='charter'){const n=G.parts.length,r=u0.apply(this,arguments);if(r){for(let i=G.parts.length-1;i>=n;i--)if(G.parts[i].k==='coin')G.parts.splice(i,1);mk_charterFx()}return r}
  return u0.apply(this,arguments)}}
{const l0=leaveTower;leaveTower=function(t){if(!t||t.type!=='drake')return l0.apply(this,arguments);
  text(DEAD?'Back to its grave':'Flown home',t.x,t.y-t.def.top[0]-6,'#ffd9a0',16);MK.fly.push({x:t.x,y:t.y,f:dk_face(t),t0:G.time,dead:!!DEAD});if(!SND.play('whoosh',t.x))SFX.click();
  for(let i=0;i<12;i++)part(t.x+vrand(-24,24),t.y-vrand(0,40),vrand(-40,40),vrand(-60,-10),vrand(.5,.9),vrand(6,10),DEAD?'rgba(60,50,56,.75)':'rgba(215,200,170,.7)','smoke');removeTower(t)}}
{const d0=destroyTower;destroyTower=function(t){const dk=t&&t.type==='drake',n=G.texts.length,r=d0.apply(this,arguments);
  if(dk)for(let i=n;i<G.texts.length;i++)if(G.texts[i].s==='Palisade broken')G.texts[i].s=DEAD?'The wyrm falls apart':'The dragon is down';return r}}
/* the breath, the landing and the rearing are drawn every frame; standing, it is a picture like any tower */
{const r0=renderTower;renderTower=function(c,t){if(t.type==='drake'&&(t.q.land>0||t.q.br>0||t.q.vol>0||t.q.rear>0)){c.save();c.translate(t.x,t.y);towerBody(c,t);c.restore();return}return r0.apply(this,arguments)}}

/* ---------- the oil pot in the dead world: a wider, longer fire, and the bodies around it burn at once ---------- */
{const u0=updProj;updProj=function(p,dt){const r=u0.apply(this,arguments);if(!r&&p.k==='oil'&&G.dead&&!p.mkd){p.mkd=1;mk_deadOil(p.x1,p.y1)}return r}}
function mk_deadOil(x,y){for(let i=G.fx.length-1;i>=0;i--){const f=G.fx[i];if(f.k==='fire'&&f.x===x&&f.y===y&&!f.mkd){f.mkd=1;f.r=64;f.life=f.max=5;break}}
  for(const e of G.enemies){if(e.dead)continue;if(d2(e.x,e.y,x,y+(e.def.fly?0:6))<70*70){e.burnT=Math.max(e.burnT||0,3);e.charT=G.time}}
  Night.burn(x,y,90);for(let i=0;i<10;i++){const a=vrand(TAU),s=vrand(30,90);part(x+Math.cos(a)*20,y+Math.sin(a)*10,Math.cos(a)*s,Math.sin(a)*s*.5-60,vrand(.4,.8),vrand(3,6),vpick(['#ffb347','#ff7a2e','#ffe08a']),'dot')}}

/* ---------- drawn on the field ---------- */
const MK={fly:[],coins:0,boon:false,bt:-1,tip:null,max:25,last:0};
/* the ground: the bodies while aiming oil in the dead world; the seconds a dragon has left */
function mk_ground(c,t){
  if(G.cast==='oil'&&G.dead&&G.corpses&&G.corpses.length){const px=G.ptr.x,py=G.ptr.y;c.save();c.globalCompositeOperation='lighter';
    for(const o of G.corpses){if(o.boss)continue;const inn=d2(o.x,o.y,px,py)<90*90,a=Math.min(1,(inn?1:.62)+.2*Math.sin(t*6+o.ph)),R=inn?40:32;
      c.fillStyle=dk_rad(c,o.x,o.y,0,R,[0,`rgba(255,190,90,${a})`,.45,`rgba(255,100,30,${a*.6})`,1,'rgba(255,60,20,0)']);ell(c,o.x,o.y,R,R*.55);c.fill()}
    c.globalCompositeOperation='source-over';c.lineWidth=2;for(const o of G.corpses){if(o.boss)continue;const inn=d2(o.x,o.y,px,py)<90*90;c.strokeStyle=inn?'rgba(255,220,140,.95)':'rgba(255,150,80,.6)';c.setLineDash([5,4]);c.lineDashOffset=-t*18;ell(c,o.x,o.y,inn?22:18,inn?9:7.5);c.stroke()}c.setLineDash([]);
    c.restore()}
  for(const tw of G.towers){if(tw.type!=='drake'||tw.dead||tw.q.land>0)continue;const u=clamp(tw.life/DRK.life,0,1),blink=tw.life<5&&Math.sin(t*12)<0;
    c.save();c.lineCap='round';c.strokeStyle='rgba(20,16,30,.55)';c.lineWidth=5;c.beginPath();c.ellipse(tw.x,tw.y+2,33,12,0,0,TAU);c.stroke();
    c.strokeStyle=blink?'rgba(255,120,90,.95)':'rgba(255,214,110,.95)';c.lineWidth=3;c.beginPath();c.ellipse(tw.x,tw.y+2,33,12,0,-Math.PI/2,-Math.PI/2+TAU*u);c.stroke();c.restore()}}
function dk_rad(c,x,y,r0,r1,st){const g=c.createRadialGradient(x,y,r0,x,y,r1);for(let i=0;i<st.length;i+=2)g.addColorStop(st[i],st[i+1]);return g}
/* above everything: the free sites and the ghost of the perch while aiming it, the breath, the fireballs' flame, the dragons flying home */
function mk_top(c,t){
  /* the sites a dragon can take (over the sites' own stones, which are drawn after the ground) */
  if(G.cast==='drake'){const s=dk_site(G.ptr.x,G.ptr.y);for(const p of G.plots){if(!dk_free(p))continue;const on=p===s,a=on?1:.55+.3*Math.sin(t*5+p.x*.02);
      c.save();if(on){c.fillStyle='rgba(255,200,100,.22)';ell(c,p.x,p.y,42,18);c.fill()}c.strokeStyle='rgba(30,20,10,.45)';c.lineWidth=on?6:5;ell(c,p.x,p.y,on?42:38,on?18:16);c.stroke();
      c.strokeStyle=`rgba(255,${on?232:210},${on?150:120},${a})`;c.lineWidth=on?3.4:2.6;c.setLineDash(on?[]:[8,6]);c.lineDashOffset=-t*20;c.stroke();c.setLineDash([]);c.restore()}}
  for(const tw of G.towers)if(tw.type==='drake'&&!tw.dead&&tw.q.br>0)dk_cone(c,tw,t);
  for(const p of G.projs)if(p.dr&&p.t>=0)dk_ball(c,p,t);
  if(G.cast==='drake'){const s=dk_site(G.ptr.x,G.ptr.y);if(s){c.save();c.strokeStyle='rgba(255,236,190,.55)';c.lineWidth=2;c.setLineDash([9,7]);c.lineDashOffset=-t*14;c.beginPath();c.arc(s.x,s.y,TOWERS.drake.range[0],0,TAU);c.stroke();c.setLineDash([]);
    c.translate(s.x,s.y);c.globalAlpha=.62;drawTower(c,'drake',1,{t,fire:0,aim:-.35,q:{land:0}});c.restore()}}
  for(let i=MK.fly.length-1;i>=0;i--){const f=MK.fly[i],u=(G.time-f.t0)/1.5;if(u<0||u>=1){MK.fly.splice(i,1);continue}
    if(typeof dk_flyAway==='function'){c.save();c.globalAlpha=Math.min(1,(1-u)*2.2);const d0=DEAD;DEAD=f.dead;try{dk_flyAway(c,f,u,t)}finally{DEAD=d0;c.restore()}}}}
function dk_cone(c,tw,t){const q=tw.q,M=dk_mouth(tw,DK_M),aw=dk_aimW(tw),R=reach(tw),tg=q.tg&&!q.tg.dead?q.tg:null,full=Math.min(R*1.1,tg?Math.hypot(tg.x-M.x,aimY(tg)-M.y)+55:R),
    k=Math.min(1,(DRK.breath-q.br)/.12)*Math.min(1,q.br/.18),L=Math.max(70,full*(.35+.65*Math.min(1,(DRK.breath-q.br)/.2))),h=DRK.half,D=!!G.dead,ca=Math.cos(aw),sa=Math.sin(aw);
  const wedge=(r0,hh,wob,n)=>{c.beginPath();c.moveTo(M.x,M.y);for(let i=0;i<=n;i++){const u=i/n,a=aw-hh+2*hh*u,r=r0*(1-wob+wob*Math.sin(t*26+i*1.9)*Math.sin(u*Math.PI));c.lineTo(M.x+Math.cos(a)*r,M.y+Math.sin(a)*r)}c.closePath()};
  c.save();c.globalAlpha=k;
  /* the body of the fire, in plain paint so it reads on grass and snow alike */
  c.fillStyle=dk_rad(c,M.x,M.y,2,L,D?[0,'rgba(255,224,160,.95)',.22,'rgba(255,128,40,.88)',.6,'rgba(200,40,24,.62)',1,'rgba(90,10,10,0)']:[0,'rgba(255,246,200,.95)',.22,'rgba(255,170,50,.9)',.6,'rgba(232,74,28,.62)',1,'rgba(160,30,12,0)']);
  wedge(L,h,.18,12);c.fill();
  /* puffs of flame rolling out along it, bigger and redder as they go */
  for(let i=0;i<9;i++){const u=(t*2.8+i/9)%1,off=Math.sin(i*2.7+t*5)*h*.55,a=aw+off,r=8+u*L*.92,x=M.x+Math.cos(a)*r,y=M.y+Math.sin(a)*r,rad=3+u*L*Math.tan(h)*.62;
    c.globalAlpha=k*(1-u)*.85;c.fillStyle=u<.25?'#fff1b8':u<.5?(D?'#ff9a3c':'#ffb347'):u<.75?(D?'#e8452a':'#ff7a2e'):(D?'#8a1a14':'#d8401c');ell(c,x,y,rad,rad*.8);c.fill()}
  /* the white-hot core, added light */
  c.globalAlpha=k;c.globalCompositeOperation='lighter';c.fillStyle=dk_rad(c,M.x,M.y,0,L*.6,[0,'rgba(255,255,235,.85)',.45,'rgba(255,220,140,.4)',1,'rgba(255,150,60,0)']);wedge(L*.6,h*.4,.14,8);c.fill();
  c.fillStyle=dk_rad(c,M.x+ca*L*.85,M.y+sa*L*.85,0,L*.35,[0,D?'rgba(255,110,50,.35)':'rgba(255,170,70,.35)',1,'rgba(255,90,30,0)']);ell(c,M.x+ca*L*.85,M.y+sa*L*.85,L*.35,L*.25);c.fill();
  c.restore();
  /* sparks and a little smoke ride the breath (the visual stream) */
  if(vrand()<.8){const a=aw+vrand(-h,h)*.8,s=vrand(300,460);part(M.x+ca*6,M.y+sa*6,Math.cos(a)*s,Math.sin(a)*s,vrand(.2,.36)*(L/R),vrand(3,5.5),vpick(D?['#ffe0a0','#ff9a3c','#ff5a2e']:['#fff3c0','#ffd36b','#ff9a3c']),'dot')}
  if(vrand()<.15)part(M.x+ca*L*.85,M.y+sa*L*.85,vrand(-20,20),vrand(-50,-25),vrand(.6,1),vrand(7,11),'rgba(60,50,56,.45)','smoke')}
function dk_ball(c,p,t){const vx=p.x-p.px,vy=p.y-p.py,m=Math.hypot(vx,vy)||1,ux=vx/m,uy=vy/m;c.save();c.globalCompositeOperation='lighter';
  c.fillStyle=dk_rad(c,p.x,p.y,0,26,[0,'rgba(255,250,220,.95)',.3,'rgba(255,190,80,.7)',1,'rgba(255,90,30,0)']);ell(c,p.x,p.y,26,26);c.fill();
  c.fillStyle='rgba(255,150,60,.55)';c.beginPath();c.moveTo(p.x-uy*8,p.y+ux*8);c.lineTo(p.x-ux*34,p.y-uy*34);c.lineTo(p.x+uy*8,p.y-ux*8);c.closePath();c.fill();c.restore();
  ell(c,p.x,p.y,6.5,6.5);fs(c,'#fff6d0','#ff8a2e',1.6)}
{const g0=drawHordeGround;drawHordeGround=function(c,t){g0.apply(this,arguments);try{mk_ground(c,t)}catch(er){if(!mk_ground.err){mk_ground.err=1;console.error(er)}}}}
{const t0=drawHordeTop;drawHordeTop=function(c,t){t0.apply(this,arguments);try{mk_top(c,t)}catch(er){if(!mk_top.err){mk_top.err=1;console.error(er)}}}}

/* ---------- the charter: the purse shows it, and the kills pay into it ---------- */
const MK_CSS=`
#pGold.mkBoon{position:relative;border-color:#fff1a8;color:#fffdf4;text-shadow:0 0 2px #4a2c00,0 0 2px #4a2c00,0 1px 0 #4a2c00,0 0 9px rgba(90,50,0,.9);
  background:linear-gradient(105deg,#6e4404 0%,#a8700e 30%,#e8b432 44%,#fff3b8 50%,#e8b432 56%,#a8700e 70%,#6e4404 100%);background-size:300% 100%;
  animation:mkShine 1.7s linear infinite;box-shadow:0 0 0 3px #b8860b,0 0 22px 4px rgba(255,214,90,.75),0 3px 0 rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.6)}
#pGold.mkBoon span::after{content:none!important}
@keyframes mkShine{from{background-position:115% 0}to{background-position:-15% 0}}
#pGold .mkX2{position:absolute;right:-18px;top:-15px;width:34px;height:34px;display:grid;place-items:center;border-radius:50%;
  background:radial-gradient(circle at 35% 30%,#ff8a78,#c8202a 55%,#7a0c12);border:2px solid #4a0a0e;box-shadow:0 2px 0 rgba(0,0,0,.4),inset 0 0 0 2px rgba(255,190,170,.35);
  font:900 15px/1 "Alegreya Sans","PingFang SC","Microsoft YaHei",sans-serif;color:#fff3d6;text-shadow:0 1px 0 #4a0a0e;animation:mkSeal 1.1s ease-in-out infinite;pointer-events:none}
@keyframes mkSeal{0%,100%{transform:rotate(-8deg) scale(1)}50%{transform:rotate(6deg) scale(1.1)}}
#pGold .mkBar{position:absolute;left:10px;right:12px;bottom:3px;height:5px;border-radius:3px;background:rgba(60,30,0,.55);overflow:hidden;pointer-events:none}
#pGold .mkBar i{position:absolute;left:0;top:0;bottom:0;width:calc(var(--bt,1)*100%);border-radius:3px;background:linear-gradient(90deg,#fffbe6,#ffd24d);box-shadow:0 0 6px #fff1a8}
#pGold.mkLow .mkBar i{background:linear-gradient(90deg,#ffd0c0,#ff6a4a);animation:mkBlink .5s steps(2) infinite}
@keyframes mkBlink{50%{opacity:.35}}
#pGold.mkEnd{animation:mkEnd .5s ease-out}
@keyframes mkEnd{0%{box-shadow:0 0 0 3px #b8860b,0 0 30px 8px rgba(255,214,90,.9)}100%{box-shadow:0 3px 0 rgba(0,0,0,.35)}}
#hud .items{width:240px}   /* four supplies in one row */
#hud>.mkCoin{position:absolute;left:0;top:0;width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:50%;pointer-events:none;z-index:40;will-change:transform,opacity;
  background:radial-gradient(circle at 34% 30%,#fffbe0 0,#ffe27a 22%,#f4c542 48%,#c8901c 78%,#7a5207 100%);border:2px solid #6b4a08;box-shadow:0 0 8px rgba(255,220,110,.85)}
#hud>.mkCoin::after{content:"";position:absolute;inset:4px;border-radius:50%;border:1.5px solid rgba(122,82,7,.75)}`;
{const s=document.createElement('style');s.id='mkCss';s.textContent=MK_CSS;document.head.appendChild(s)}
/* screen points -> HUD pixels (VW x H; on an upright phone the whole stage is turned a quarter, as in stagePoint). The canvas can be larger
   than the HUD during a CSS-eased camera move, so a field point goes through the canvas's own box first */
const mk_rot=()=>document.body.classList.contains('rot');
function mk_toHud(cx,cy){const r=document.getElementById('hud').getBoundingClientRect();if(mk_rot())return{x:(cy-r.top)/r.height*VW,y:(r.right-cx)/r.width*H};return{x:(cx-r.left)/r.width*VW,y:(cy-r.top)/r.height*H}}
function mk_hudPt(x,y){const s=camS(x,y),r=document.getElementById('cv').getBoundingClientRect();
  return mk_rot()?mk_toHud(r.right-s.y/H*r.width,r.top+s.x/VW*r.height):mk_toHud(r.left+s.x/VW*r.width,r.top+s.y/H*r.height)}
function mk_purse(){const e=document.getElementById('pGold');if(!e)return null;const r=e.getBoundingClientRect();if(!r.width)return null;
  /* the coin icon at the plaque's start (its left end, or its top when turned) */
  return mk_rot()?mk_toHud(r.left+r.width/2,r.top+r.height*.2):mk_toHud(r.left+r.width*.2,r.top+r.height/2)}
function mk_coin(x0,y0,x1,y1,delay,dur,lift,mid){const hud=document.getElementById('hud');if(!hud||hud.hidden||MK.coins>=14)return;const e=document.createElement('i');e.className='mkCoin';hud.appendChild(e);MK.coins++;
  const mx=mid?mid.x:(x0+x1)/2+(x0-x1)*.08,my=mid?mid.y:Math.min(y0,y1)-(lift==null?70:lift),T=(x,y,s,r)=>`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s}) rotateY(${r}deg)`;
  const a=e.animate([{transform:T(x0,y0,.55,0),opacity:0},{transform:T(x0,y0-6,.95,60),opacity:1,offset:.12},{transform:T(mx,my,1.05,240),opacity:1,offset:.5},{transform:T(x1,y1,.7,540),opacity:1}],{duration:dur||720,delay:delay||0,easing:'cubic-bezier(.45,.05,.65,1)',fill:'both'});
  const done=()=>{if(!e.parentNode)return;e.remove();MK.coins--;if(UI.bump)UI.bump('pGold')};a.onfinish=done;a.oncancel=done;setTimeout(done,(delay||0)+(dur||720)+400)}
/* a kill under the charter: the gold number bigger and brighter, sparks, and a coin to the purse */
function mk_killCoin(x,y,n){const P=mk_purse();if(!P||document.hidden)return;const s=mk_hudPt(x,y);for(let i=0;i<n;i++)mk_coin(s.x+i*6,s.y-i*4,P.x,P.y,i*70,640+i*30)}
/* the charter is opened: coins spring out of the purse and fall back in */
function mk_charterFx(){const P=mk_purse();if(!P)return;for(let i=0;i<12;i++){const a=Math.PI*(.04+.5*i/11)+vrand(-.08,.08),r=vrand(80,170);mk_coin(P.x,P.y,P.x+vrand(-6,6),P.y,i*50,760+vrand(0,180),0,{x:P.x+Math.cos(a)*r,y:P.y+Math.sin(a)*r})}MK.max=Math.max(25,G.boonT||25)}
{const k0=kill;kill=function(e,reward){const on=!!reward&&G.boonT>0&&e&&!e.dead,n=G.texts.length,g0=G.gold;const r=k0.apply(this,arguments);
  if(on&&G.gold>g0&&!G.demo){for(let i=n;i<G.texts.length;i++){const x=G.texts[i];if(/^\+\d+$/.test(x.s)){x.col='#fff3a6';x.size=Math.round(x.size*1.45);x.y-=6;x.life=1.3}}
    const y=aimY(e);for(let i=0;i<7;i++)part(e.x+vrand(-8,8),y+vrand(-8,8),vrand(-80,80),vrand(-130,-40),vrand(.4,.75),vrand(2.4,3.8),vpick(['#ffe08a','#fff6c8','#f4c542']),'star');
    try{mk_killCoin(e.x,y,e.def.boss?5:e.elite?2:1)}catch(er){}}
  return r}}
function mk_purseTick(){const pg=document.getElementById('pGold');if(!pg)return;const on=G.mode==='play'&&G.boonT>0&&!G.demo;
  if(on!==MK.boon){MK.boon=on;pg.classList.toggle('mkBoon',on);pg.classList.remove('mkEnd');
    if(on){if(!pg.querySelector('.mkX2')){const s=document.createElement('b');s.className='mkX2';s.textContent='×2';s.setAttribute('translate','no');pg.appendChild(s);const b=document.createElement('b');b.className='mkBar';b.innerHTML='<i></i>';pg.appendChild(b)}}
    else{pg.querySelectorAll('.mkX2,.mkBar').forEach(x=>x.remove());pg.classList.remove('mkLow');if(G.mode==='play'){void pg.offsetWidth;pg.classList.add('mkEnd')}MK.max=25}}
  if(on){const u=Math.round(clamp(G.boonT/Math.max(MK.max,G.boonT),0,1)*200)/200;if(u!==MK.bt){MK.bt=u;pg.style.setProperty('--bt',u)}pg.classList.toggle('mkLow',G.boonT<5)}}
/* the tip while aiming the dragon */
function mk_tip(){const ct=document.getElementById('castTip');if(!ct)return;if(G.cast!=='drake'){MK.tip=null;return}const tx='Tap an empty build site for the '+(DEAD?'Bone wyrm':'Dragon perch')+'. Press Esc to cancel.';
  if(MK.tip!==tx){MK.tip=tx;ct.textContent=tx;ct.hidden=false}}
setTimeout(()=>{const t0=UI.tick;UI.tick=function(){const r=t0.apply(this,arguments);try{mk_purseTick();mk_tip()}catch(er){if(!mk_purseTick.err){mk_purseTick.err=1;console.error(er)}}return r};
  if(typeof ICON==='object')Object.assign(ICON,MK_ICON);
  /* a new save starts with one of each supply it does not list (Save.load gives an existing save one) */
  const gift=d=>{if(d&&d.inv)for(const g of GOODS)if(d.inv[g.id]==null)d.inv[g.id]=g.start||1;return d};
  if(typeof Save==='object'&&Save){gift(Save.data);if(typeof Save.blank==='function'){const b0=Save.blank;Save.blank=function(){return gift(b0.apply(this,arguments))}}}},0);

/* ---------- the four supplies' icons: shaded, glazed and lit (one set of gradients for every copy, in a hidden sheet) ---------- */
{const d=document.createElementNS('http://www.w3.org/2000/svg','svg');d.setAttribute('width','0');d.setAttribute('height','0');d.setAttribute('aria-hidden','true');d.style.cssText='position:absolute;width:0;height:0;overflow:hidden';
  d.innerHTML=`<defs>
<radialGradient id="mkPot" cx="36%" cy="34%" r="70%"><stop offset="0" stop-color="#ffd7a0"/><stop offset=".28" stop-color="#e09a58"/><stop offset=".7" stop-color="#a65a28"/><stop offset="1" stop-color="#5e2c12"/></radialGradient>
<linearGradient id="mkNeck" x1="0" x2="1"><stop offset="0" stop-color="#d9995c"/><stop offset=".5" stop-color="#b06a34"/><stop offset="1" stop-color="#6e3818"/></linearGradient>
<linearGradient id="mkFlame" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#d8401c"/><stop offset=".35" stop-color="#ff7a2e"/><stop offset=".7" stop-color="#ffc04a"/><stop offset="1" stop-color="#fff3b0"/></linearGradient>
<radialGradient id="mkHalo"><stop offset="0" stop-color="#ffd36b" stop-opacity=".75"/><stop offset="1" stop-color="#ff7a2e" stop-opacity="0"/></radialGradient>
<linearGradient id="mkOilD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a6a2a"/><stop offset="1" stop-color="#2e1e0e"/></linearGradient>
<linearGradient id="mkWood" x1="0" x2="1"><stop offset="0" stop-color="#e2b07a"/><stop offset=".45" stop-color="#b57d47"/><stop offset="1" stop-color="#6e4422"/></linearGradient>
<linearGradient id="mkSteel" x1="0" x2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#cdd6e2"/><stop offset="1" stop-color="#6c7788"/></linearGradient>
<radialGradient id="mkShield" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#e05a48"/><stop offset=".6" stop-color="#a8302a"/><stop offset="1" stop-color="#5e1414"/></radialGradient>
<radialGradient id="mkGold" cx="34%" cy="30%" r="75%"><stop offset="0" stop-color="#fffbe0"/><stop offset=".25" stop-color="#ffe27a"/><stop offset=".6" stop-color="#e2a92a"/><stop offset="1" stop-color="#8a5a08"/></radialGradient>
<linearGradient id="mkParch" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset=".6" stop-color="#f1e2c0"/><stop offset="1" stop-color="#d4bc8c"/></linearGradient>
<linearGradient id="mkRoll" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6e0"/><stop offset=".5" stop-color="#e6d0a0"/><stop offset="1" stop-color="#a8885a"/></linearGradient>
<radialGradient id="mkWax" cx="36%" cy="32%" r="72%"><stop offset="0" stop-color="#ff8a78"/><stop offset=".5" stop-color="#c8202a"/><stop offset="1" stop-color="#6a0a10"/></radialGradient>
<linearGradient id="mkScale" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f06a4e"/><stop offset=".45" stop-color="#c63b2f"/><stop offset="1" stop-color="#6e1a18"/></linearGradient>
<linearGradient id="mkBelly" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe2a0"/><stop offset="1" stop-color="#d08a3e"/></linearGradient>
<linearGradient id="mkHorn" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff8e4"/><stop offset=".6" stop-color="#e2d2a8"/><stop offset="1" stop-color="#9a8a64"/></linearGradient>
<linearGradient id="mkJet" x1="0" x2="1"><stop offset="0" stop-color="#fffbe0"/><stop offset=".3" stop-color="#ffd36b"/><stop offset=".7" stop-color="#ff8a2e"/><stop offset="1" stop-color="#e8401c" stop-opacity=".2"/></linearGradient>
<radialGradient id="mkEye"><stop offset="0" stop-color="#fffbd0"/><stop offset=".5" stop-color="#ffd84a"/><stop offset="1" stop-color="#e88a10"/></radialGradient>
</defs>`;(document.body||document.documentElement).appendChild(d)}
const MK_ICON={
  oil:`<svg viewBox="0 0 48 48"><ellipse cx="24" cy="44.6" rx="14.5" ry="2.6" fill="#000" opacity=".3"/><circle cx="24" cy="9" r="10" fill="url(#mkHalo)"/>
<path d="M16.4 19.4C10 22.2 6.8 27 6.8 32.6 6.8 39.6 14.4 44 24 44s17.2-4.4 17.2-11.4c0-5.6-3.2-10.4-9.6-13.2z" fill="url(#mkPot)" stroke="#2b2130" stroke-width="2" stroke-linejoin="round"/>
<path d="M8.2 30.6c4.2 2.5 9.6 3.7 15.8 3.7s11.6-1.2 15.8-3.7" fill="none" stroke="#5a2a10" stroke-width="3" opacity=".55" stroke-linecap="round"/><path d="M8.4 31.4c4.2 2.4 9.6 3.6 15.6 3.6s11.4-1.2 15.6-3.6" fill="none" stroke="#f3c48a" stroke-width="1" opacity=".75" stroke-linecap="round"/>
<path d="M11.6 37.4c3.4 2 7.6 3 12.4 3s9-1 12.4-3" fill="none" stroke="#5a2a10" stroke-width="1.4" opacity=".45" stroke-linecap="round"/>
<path d="M17.2 13.6h13.6l1.4 6.6H15.8z" fill="url(#mkNeck)" stroke="#2b2130" stroke-width="2" stroke-linejoin="round"/><ellipse cx="24" cy="13.6" rx="7.4" ry="2.3" fill="#5a2c12" stroke="#2b2130" stroke-width="1.7"/>
<path d="M15.4 20.4c2.7 1.5 5.6 2.2 8.6 2.2s5.9-.7 8.6-2.2" fill="none" stroke="#2b2130" stroke-width="3.8" stroke-linecap="round"/><path d="M15.4 20.4c2.7 1.5 5.6 2.2 8.6 2.2s5.9-.7 8.6-2.2" fill="none" stroke="#e8c27a" stroke-width="2" stroke-dasharray="2.2 1.3" stroke-linecap="round"/>
<path d="M12 28.4c.6-3.2 2.8-5.6 5.8-6.9" stroke="#fff0d6" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".85"/><ellipse cx="13.8" cy="34" rx="1.9" ry="3.4" fill="#fff0d6" opacity=".3"/>
<path d="M32.4 22.6c1.5 2.1 2.3 3.7 2.3 5a2.3 2.3 0 0 1-4.6 0c0-1.3.8-2.9 2.3-5z" fill="url(#mkOilD)" stroke="#2b2130" stroke-width="1.2"/><circle cx="31.7" cy="27.6" r=".7" fill="#fff" opacity=".7"/>
<path d="M21 13.2c-.5-2.5.6-4.2 3-4.8 2.4.6 3.5 2.3 3 4.8z" fill="#efe2c4" stroke="#2b2130" stroke-width="1.4" stroke-linejoin="round"/>
<path d="M24 .8c4.8 4.2 7.6 7.8 6.8 12-.6 3.2-3.4 4.9-6.8 4.9s-6.2-1.7-6.8-4.9c-.6-3 .9-5.4 2.8-7.2.2 1.9 1.1 3 2.4 3.4.2-3.4.4-5.8 1.6-8.2z" fill="url(#mkFlame)" stroke="#7a2a10" stroke-width="1.2" stroke-linejoin="round"/>
<path d="M24 8c1.9 1.9 3 3.6 2.6 5.5-.3 1.4-1.3 2.1-2.6 2.1s-2.3-.7-2.6-2.1c-.3-1.7.6-3.4 2.6-5.5z" fill="#fff8d6"/></svg>`,
  camp:`<svg viewBox="0 0 48 48"><ellipse cx="24" cy="44.8" rx="18" ry="2.4" fill="#000" opacity=".3"/>
<g stroke="#2b2130" stroke-width="1.8" stroke-linejoin="round"><path d="M6.5 43V17l3.6-6.2 3.6 6.2v26z" fill="url(#mkWood)"/><path d="M34.3 43V17l3.6-6.2 3.6 6.2v26z" fill="url(#mkWood)"/><path d="M20.4 43V13.2l3.6-6.6 3.6 6.6V43z" fill="url(#mkWood)"/></g>
<path d="M8.4 20l1.6-2.8M36.2 20l1.6-2.8M22.3 16.4l1.6-3" stroke="#fff0d6" stroke-width="1.2" stroke-linecap="round" opacity=".7"/>
<path d="M4.6 31.6h38.8" stroke="#2b2130" stroke-width="4.6" stroke-linecap="round"/><path d="M4.6 31.6h38.8" stroke="#c99a5a" stroke-width="2.4" stroke-linecap="round"/><path d="M5.6 30.8h36.8" stroke="#f0d09a" stroke-width=".8" stroke-linecap="round"/>
<g stroke-linecap="round"><path d="M8.6 42.4 37.6 8.2" stroke="#2b2130" stroke-width="4.2"/><path d="M8.6 42.4 37.6 8.2" stroke="#8c5c30" stroke-width="2.3"/><path d="M39.4 42.4 10.4 8.2" stroke="#2b2130" stroke-width="4.2"/><path d="M39.4 42.4 10.4 8.2" stroke="#8c5c30" stroke-width="2.3"/></g>
<g transform="translate(37.6 8.2) rotate(40.4)"><path d="M0-9.5C3.4-5 3.6-1.2 1.4 2.4H-1.4C-3.6-1.2-3.4-5 0-9.5z" fill="url(#mkSteel)" stroke="#2b2130" stroke-width="1.4" stroke-linejoin="round"/><path d="M0-8V1.6" stroke="#8a94a6" stroke-width=".9"/><path d="M-2.2 3.4h4.4" stroke="#2b2130" stroke-width="2.6" stroke-linecap="round"/></g>
<g transform="translate(10.4 8.2) rotate(-40.4)"><path d="M0-9.5C3.4-5 3.6-1.2 1.4 2.4H-1.4C-3.6-1.2-3.4-5 0-9.5z" fill="url(#mkSteel)" stroke="#2b2130" stroke-width="1.4" stroke-linejoin="round"/><path d="M0-8V1.6" stroke="#8a94a6" stroke-width=".9"/><path d="M-2.2 3.4h4.4" stroke="#2b2130" stroke-width="2.6" stroke-linecap="round"/></g>
<circle cx="24" cy="31" r="11.4" fill="url(#mkShield)" stroke="#2b2130" stroke-width="2.2"/><circle cx="24" cy="31" r="9" fill="none" stroke="#cfd6e0" stroke-width="1.8"/><circle cx="24" cy="31" r="9" fill="none" stroke="#2b2130" stroke-width=".6" opacity=".6"/>
<path d="M24 22v18M15 31h18" stroke="#5e1414" stroke-width="1.2" opacity=".55"/><g fill="#e8eef6" stroke="#2b2130" stroke-width=".6"><circle cx="24" cy="22.6" r="1"/><circle cx="24" cy="39.4" r="1"/><circle cx="15.6" cy="31" r="1"/><circle cx="32.4" cy="31" r="1"/></g>
<circle cx="24" cy="31" r="4.4" fill="url(#mkGold)" stroke="#6b4a08" stroke-width="1.4"/><circle cx="24" cy="31" r="2.1" fill="none" stroke="#8a5a08" stroke-width=".9"/>
<path d="M16.6 26.6a9.6 9.6 0 0 1 5.6-4.6" stroke="#ffd0c4" stroke-width="1.8" stroke-linecap="round" fill="none" opacity=".8"/></svg>`,
  charter:`<svg viewBox="0 0 48 48"><ellipse cx="25" cy="45" rx="17" ry="2.3" fill="#000" opacity=".3"/>
<path d="M10.4 9.4h24.4v24.2c0 1.6-1 2.6-2.6 2.6H13c-1.6 0-2.6-1-2.6-2.6z" fill="url(#mkParch)" stroke="#2b2130" stroke-width="2" stroke-linejoin="round"/>
<path d="M8 8.6a3.3 3.3 0 0 1 3.3-3.3h24a3.3 3.3 0 0 1 0 6.6h-24A3.3 3.3 0 0 1 8 8.6z" fill="url(#mkRoll)" stroke="#2b2130" stroke-width="2"/><ellipse cx="11.3" cy="8.6" rx="1.6" ry="2.4" fill="#a8885a" stroke="#2b2130" stroke-width="1.2"/>
<path d="M14.6 15.6h15.6M14.6 19.6h15.6M14.6 23.6h11" stroke="#8c5c30" stroke-width="1.7" stroke-linecap="round" opacity=".8"/><path d="M14.6 15.6c1.2-1.4 2.6-1.4 3.6 0" stroke="#c8202a" stroke-width="1.4" fill="none" stroke-linecap="round"/>
<path d="M12.4 29.4l-3.2 12.4 4.4-2.6 2.6 3.6 2.2-12.4z" fill="#b8282e" stroke="#2b2130" stroke-width="1.4" stroke-linejoin="round"/><path d="M18.4 29.6l1.2 12 2.6-3.6 4.2 2.4-3.6-12.2z" fill="#9a1e24" stroke="#2b2130" stroke-width="1.4" stroke-linejoin="round"/>
<circle cx="17.6" cy="29.8" r="6.6" fill="url(#mkWax)" stroke="#5a0f14" stroke-width="1.6"/><path d="M14.4 31.4l1-4.2 2.2 2.4 2.2-2.4 1 4.2z" fill="#ffb8a8" stroke="#7a0c12" stroke-width=".8" stroke-linejoin="round" opacity=".9"/><path d="M13.8 27.4a4.6 4.6 0 0 1 3-2.6" stroke="#ffd0c4" stroke-width="1.2" stroke-linecap="round" fill="none"/>
<ellipse cx="33.6" cy="41.2" rx="9.6" ry="3.4" fill="#8a5a08" stroke="#2b2130" stroke-width="1.6"/><ellipse cx="33.6" cy="39.6" rx="9.6" ry="3.4" fill="url(#mkGold)" stroke="#2b2130" stroke-width="1.6"/>
<circle cx="29.4" cy="30.2" r="7.6" fill="url(#mkGold)" stroke="#2b2130" stroke-width="1.8"/><circle cx="29.4" cy="30.2" r="5" fill="none" stroke="#a8791a" stroke-width="1.3"/><path d="M27 27.4a4 4 0 0 1 3.6-1.4" stroke="#fffbe0" stroke-width="1.4" stroke-linecap="round" fill="none"/>
<circle cx="37.8" cy="32.2" r="7.6" fill="url(#mkGold)" stroke="#2b2130" stroke-width="1.8"/><circle cx="37.8" cy="32.2" r="5" fill="none" stroke="#a8791a" stroke-width="1.3"/><path d="M35.4 29.4a4 4 0 0 1 3.6-1.4" stroke="#fffbe0" stroke-width="1.4" stroke-linecap="round" fill="none"/>
<path d="M44 21.6l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1z" fill="#fff6c8"/><path d="M24.6 36.6l.7 1.5 1.5.7-1.5.7-.7 1.5-.7-1.5-1.5-.7 1.5-.7z" fill="#fff6c8"/></svg>`,
  drake:`<svg viewBox="0 0 48 48"><ellipse cx="22" cy="45" rx="17" ry="2.3" fill="#000" opacity=".3"/>
<path d="M26.6 27.6C32 24.4 38.6 22.4 46.6 24c-3.6 1.6-3.2 3.4.6 5.4-4.4 1.6-2.4 3.6.2 5.6-7.2 1.2-13.6-.6-20.2-4.2z" fill="url(#mkJet)" stroke="#a8301a" stroke-width="1" stroke-linejoin="round"/><path d="M28 29c4-1.6 8.6-2.2 13-1.4-2.6 1-2.2 2 .2 3-4.4.6-8.8.2-13.2-1.6z" fill="#fffbe0" opacity=".9"/>
<path d="M3.4 46.6C4 37 8.4 30.4 15.4 27.6l7.6 7.2c-5.2 2.4-8.4 6.4-9.6 11.8z" fill="url(#mkScale)" stroke="#2b2130" stroke-width="2" stroke-linejoin="round"/><path d="M13.4 46.6c1.2-5.4 4.4-9.4 9.6-11.8l-2.6-2.6c-5.4 2.6-9 7.4-10.4 14.4z" fill="url(#mkBelly)" stroke="#2b2130" stroke-width="1.2" stroke-linejoin="round"/>
<path d="M14.2 41.4l3.4-1.2M16 38.4l3.2-1.4M18.4 35.6l3-1.4" stroke="#a8682a" stroke-width="1" stroke-linecap="round"/>
<path d="M6.8 31.2l-4.4-1.6 3-2.6M8.8 28.2l-3.6-3.4 3.8-1.2" fill="#c63b2f" stroke="#2b2130" stroke-width="1.4" stroke-linejoin="round"/>
<path d="M11.6 15.8C7.4 11.4 5.2 7 5.8 1.6c2.8 4.4 6.6 7.8 10.8 10.4z" fill="url(#mkHorn)" stroke="#2b2130" stroke-width="1.6" stroke-linejoin="round"/><path d="M16.4 12.2c-.8-4.8.4-8.8 3.6-11.6.2 4.2 1 7.8 2.6 10.8z" fill="url(#mkHorn)" stroke="#2b2130" stroke-width="1.6" stroke-linejoin="round"/>
<path d="M30.2 26.6c-4.4 3.4-10.4 4.2-15.6 2.4-.8 1.6-1.2 3.4-.8 5.2 6.2 1.6 12.6.2 17.2-3.8z" fill="#e8a85a" stroke="#2b2130" stroke-width="1.6" stroke-linejoin="round"/><path d="M18.4 31.2l1.2-2.2 1 2.6 1.4-2.8.8 2.8 1.6-3 .6 2.8" fill="none" stroke="#fff8e8" stroke-width="1.2" stroke-linejoin="round"/>
<path d="M8.6 24.4C8 16.6 13.4 11 20.6 11.4c4.6.2 8 2.2 10.6 5.6l4.6 5.6c.8 1-.2 2.2-1.6 2.2-2.6 0-4 .6-5 1.6-4 2.6-10.6 3.4-16 1.6-2.4-.6-4.4-1.6-4.6-3.6z" fill="url(#mkScale)" stroke="#2b2130" stroke-width="2" stroke-linejoin="round"/>
<path d="M14.4 27.4c5.2 1.2 10.6.6 14.6-1.8" fill="none" stroke="#7a1e1a" stroke-width="1.4" stroke-linecap="round"/><path d="M27.8 25.6l.8 2.6 1-2.4M24.2 26.8l.8 2.4 1-2.4M20.6 27.4l.8 2.2 1-2.2" fill="#fff8e8" stroke="#2b2130" stroke-width=".8" stroke-linejoin="round"/>
<path d="M12.6 17.8c3-3.8 8.4-4.6 12.4-2.2" fill="none" stroke="#ff9a7a" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>
<path d="M16.4 19.6c2.2-2 5.8-2.4 8.4-.8" fill="none" stroke="#2b2130" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="20.8" cy="21.4" rx="3.2" ry="2.2" fill="url(#mkEye)" stroke="#2b2130" stroke-width="1.2"/><ellipse cx="21.2" cy="21.4" rx=".8" ry="1.8" fill="#2b0a06"/>
<ellipse cx="32.4" cy="20.2" rx="1.3" ry=".8" fill="#2b2130" transform="rotate(30 32.4 20.2)"/><circle cx="34" cy="17.4" r="1.4" fill="#cfc6c0" opacity=".5"/><circle cx="35.6" cy="15.2" r="1" fill="#cfc6c0" opacity=".35"/></svg>`};

/* ---------- Chinese ---------- */
Lang.add(String.raw`
;; the fourth supply, the charter at the purse, the oil pot in the long night (0495m-market.js)
Dragon perch
驯龙台

Bone wyrm
骨龙

A dragon for thirty seconds
三十秒的巨龙

A tamer's stone perch with a young fire dragon on it, raised on any empty build site. For 30 seconds it breathes fire over the thickest crowd in reach, flyers too, and every 8 seconds it rears and spits five fireballs down the road. Then the tamer whistles it home.
驯龙人的石台，上面蹲着一头年轻的火龙，可放在任意空的建造点。30 秒内它朝射程内敌人最密的地方喷火，飞行敌人也能烧到；每 8 秒它会人立而起，朝大道吐出五颗火球。之后驯龙人吹声口哨把它唤回家。

A dragon's bones on a heap of skulls, a fire still burning in its ribs, raised on any empty build site. For 30 seconds it breathes fire over the thickest crowd in reach, flyers too, and every 8 seconds it spits five fireballs down the road. What it burns stays down.
一堆头骨上蹲着一副龙骨，肋骨间的火还没熄灭，可放在任意空的建造点。30 秒内它朝射程内敌人最密的地方喷火，飞行敌人也能烧到；每 8 秒它朝大道吐出五颗火球。被它烧死的再也爬不起来。

A young fire dragon on a stone perch. It breathes fire over the thickest crowd in reach, flyers too, and every 8 seconds it rears and spits five fireballs down the road. The tamer takes it home after 30 seconds.
石台上的年轻火龙。它朝射程内敌人最密的地方喷火，飞行敌人也能烧到；每 8 秒它会人立而起，朝大道吐出五颗火球。30 秒后驯龙人会把它带回家。

A dragon's bones with a fire still in its ribs. It breathes fire over the thickest crowd in reach, flyers too, and every 8 seconds it spits five fireballs down the road. What it burns stays down. It goes back to its grave after 30 seconds.
肋骨间还燃着火的龙骨。它朝射程内敌人最密的地方喷火，飞行敌人也能烧到；每 8 秒它朝大道吐出五颗火球。被它烧死的再也爬不起来。30 秒后它回到坟里去。

A clay pot of lamp oil, the cheapest fire in the long night. Whatever it kills is ash, the bodies lying where it breaks burn before they can get up, and the road burns there for 5 seconds: whatever walks through burns too.
一陶罐灯油，长夜里最便宜的火。被它烧死的都化成灰；罐子摔碎的地方，地上躺着的尸体会在爬起来之前烧掉；那里的路面燃烧 5 秒，走过去的也会着火。

Only on an empty site
只能放在空的建造点

Tap an empty build site for the {}. Press Esc to cancel.
点一个空的建造点放下{}。按Esc取消。

It breathes fire for 30 seconds
它会喷火 30 秒

Flown home
飞回家了

Back to its grave
回到坟里去了

The dragon is down
巨龙倒下了

The wyrm falls apart
骨龙散架了
`);
