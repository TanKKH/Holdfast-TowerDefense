/* ================= gameplay: quiet masons, ring refresh, Tamsin's eyrie =================
   Loaded after 0490n and before the beats (0500). The eyrie's riders are simulation (hkFx, inside the hero's turn), so they draw no Math.random; their
   looks use vrand(). */

/* ---------- the masons: one quiet, low voice for building and repairing ----------
   Every mason's sound goes through masonSnd: building, repairing, raising a ruin, the stone walls of the long night, Hob's own work and a toll gate's bar. */
const MASON_SND={build:['build',.45,.76],tap:['tap',.4,.74],done:['build',.36,.82],restored:['upgrade',.5,.84],horn:['wave',.45,.88]};
function masonSnd(k,x){const m=MASON_SND[k];if(!m)return;if(typeof SND!=='undefined'&&SND.play(m[0],x,{vol:m[1],rate:m[2]}))return;
  const fb=k==='tap'||k==='done'?SFX.tap:k==='restored'?SFX.upgrade:k==='horn'?SFX.horn:SFX.build;if(fb)fb()}

/* ---------- the ring follows the work ----------
   A ruin's ring becomes the tower's the moment it stands, and a chosen tower's ring is refreshed whenever its repair starts or ends, so neither keeps
   showing "Mending". */
{const d0=ruDone;ruDone=function(p){const t=d0.apply(this,arguments);
  try{if(t&&!G.demo&&!(typeof SIM!=='undefined'&&SIM.replay)&&G.sel&&G.sel.plot===p&&!G.sel.tower&&typeof UI!=='undefined'&&UI.openTower)UI.openTower(t)}catch(er){console.error(er)}return t}}
const MEND_SEEN={k:null};
setTimeout(()=>{const t0=UI.tick;UI.tick=function(){const r=t0.apply(this,arguments);
  try{const t=G.sel&&G.sel.tower,k=t?(t.id!=null?t.id:'')+'/'+(t.fixT>0?1:0)+'/'+(t.brokeT>0?1:0):null;if(k!==MEND_SEEN.k){MEND_SEEN.k=k;if(t)UI.refresh()}}catch(er){}return r}},0);

/* ---------- Tamsin's Call the eyrie: riders out of the sky ----------
   Three griffin knights of the King's eyrie come down one after another, and each dives three times on the thickest crowd anywhere on the field (not
   where another rider is about to strike, nor quite where it struck before): EYRIE.dmg to everything within EYRIE.r (a boss counts three in the crowd),
   a short stun, and flyers within EYRIE.air are knocked out of the sky. A closing ring on the ground shows where each will land.
   Each rider is an entry of G.hb.fx (k 'eyr'), plain numbers and the hero, like the other things in flight; f.z is its height above the ground, f.pk its pose. */
const EYRIE={n:3,dives:3,dmg:90,r:70,air:95,stun:.8,gap:.4,alt:340,climbT:.6,hitT:.16,offT:1};
HEROES.rider.r.text='Three griffin riders dive out of the sky, three times each, on the thickest crowds anywhere on the field: 90 to everything where they land, a short stun, and flyers are knocked down.';
HK_R.rider=function(h,pw){if(!G.enemies.some(hkAlive))return false;const d=h.face||1;
  for(let i=0;i<EYRIE.n;i++)G.hb.fx.push({k:'eyr',i,h,t:-i*EYRIE.gap,T:1e9,ph:'pick',n:0,x:h.x-d*(240+i*50),y:h.y-24*i,z:EYRIE.alt+i*24,vx:d*400,vy:0,pk:0,
    x0:0,y0:0,z0:0,tx:0,ty:0,pt:0,T1:.6,lx:null,ly:null,dmg:EYRIE.dmg*G.L.hpMul*pw,face:d,done:false});
  G.shake=Math.max(G.shake,.15);hkS('sk_eyrie',null,()=>SFX.hatk(h));return true};
/* the thickest crowd: the enemy with most others round it */
function eyFoe(f){const R2=EYRIE.r*EYRIE.r,live=G.enemies.filter(hkAlive);let best=null,bs=0;
  for(const e of live){let n=0;for(const o of live)if(d2(o.x,o.y,e.x,e.y)<R2)n+=o.def.boss?3:1;
    for(const o of G.hb.fx)if(o!==f&&o.k==='eyr'&&o.ph==='dive'&&d2(o.tx,o.ty,e.x,e.y)<R2*1.5)n*=.35;
    if(f.lx!=null&&d2(f.lx,f.ly,e.x,e.y)<R2)n*=.6;
    if(n>bs){bs=n;best=e}}
  return best}
function eyOff(f){f.ph='off';f.pt=f.t;f.x0=f.x;f.y0=f.y;f.z0=f.z;f.pk=0}
function eyStrike(f){const E=EYRIE,R2=E.r*E.r,A2=E.air*E.air;
  for(const e of G.enemies){if(!hkAlive(e))continue;const d=d2(e.x,e.y,f.x,f.y);
    if(e.def.fly){if(d>A2)continue;hurt(e,f.dmg,'phys');if(!e.dead)hkGround(e,4)}
    else{if(d>R2)continue;hurt(e,f.dmg,'phys');if(!e.dead)e.stunT=Math.max(e.stunT||0,e.def.boss?.3:E.stun)}}
  f.lx=f.x;f.ly=f.y;const D=!!DEAD;
  fx({k:'ring',x:f.x,y:f.y,r0:10,r1:E.r+18,life:.4,col:D?'150,230,255':'232,242,255',lw:6});fx({k:'flash',x:f.x,y:f.y-18,r:48,life:.18,cool:true});
  for(let i=0;i<12;i++)part(f.x+vrand(-12,12),f.y-vrand(0,12),vrand(-150,150),vrand(-170,-40),vrand(.4,.8),vrand(2.4,4),vpick(D?['#cfe8ff','#9fc0e8','#ffffff']:['#ffffff','#e6edf8','#d9c49a']),'dot');
  for(let i=0;i<7;i++)part(f.x+vrand(-22,22),f.y+vrand(-4,4),vrand(-70,70),vrand(-40,-10),vrand(.6,1),vrand(8,14),D?'rgba(80,60,70,.5)':'rgba(215,200,170,.6)','smoke');
  G.shake=Math.max(G.shake,.18);hkS('hatk_dive',f.x,()=>SFX.thump())}
/* one rider: wait its turn, pick a crowd, dive (fast over the ground, the height falling ever faster), strike, climb away, and after three dives leave */
function eyTick(f,dt){const E=EYRIE;if(f.t<0)return;const ox=f.x,oy=f.y-f.z;
  if(f.ph==='pick'){if(f.n>=E.dives)eyOff(f);else{const e=eyFoe(f);if(!e)eyOff(f);else{f.ph='dive';f.pt=f.t;f.x0=f.x;f.y0=f.y;f.z0=Math.max(f.z,160);f.tx=e.x;f.ty=e.y;
      f.face=e.x>=f.x?1:-1;f.T1=clamp(Math.hypot(e.x-f.x,e.y-f.y)/1100+.35,.45,.95)}}}
  if(f.ph==='dive'){const u=Math.min(1,(f.t-f.pt)/f.T1),a=1-(1-u)*(1-u);f.x=lerp(f.x0,f.tx,a);f.y=lerp(f.y0,f.ty,a);f.z=f.z0*(1-u*u);f.pk=.3*u;
    if(u>=1){eyStrike(f);f.ph='climb';f.pt=f.t;f.x0=f.x;f.y0=f.y;f.z0=0}}
  else if(f.ph==='climb'){const s=f.t-f.pt,u=Math.min(1,s/E.climbT),a=1-(1-u)*(1-u);f.x=f.x0+f.face*170*a;f.y=f.y0-30*a;f.z=230*a;
    f.pk=s<E.hitT?.3+.2*s/E.hitT:.5+.5*Math.min(1,(s-E.hitT)/(E.climbT-E.hitT));if(u>=1){f.ph='pick';f.pk=0;f.n++}}
  else if(f.ph==='off'){const u=Math.min(1,(f.t-f.pt)/E.offT);f.x=f.x0+f.face*420*u;f.z=f.z0+520*u*u;f.pk=0;if(u>=1)f.done=true}
  if(dt>0){f.vx=(f.x-ox)/dt;f.vy=((f.y-f.z)-oy)/dt}}
/* the base hkFx moves every entry's clock (f.t) and drops unknown kinds only when t passes T; the riders are moved here, after it */
{const f0=hkFx;hkFx=function(h,dt){f0(h,dt);const F=G.hb&&G.hb.fx;if(!F)return;
  for(let i=F.length-1;i>=0;i--){const f=F[i];if(f.k!=='eyr'||(f.h&&f.h!==h))continue;eyTick(f,dt);if(f.done)F.splice(i,1)}}}

/* the riders: the dive pose of Tamsin's own griffin (gr_pose's k: the wings fold back .3, the strike .3-.5, the climb .5-1) in the eyrie's colours,
   pitched along its flight; its shadow grows and darkens as it comes down; the plunge leaves wind lines */
function eyPose(c,t,i,k){i=((i|0)%3+3)%3;
  if(!(k>0)||typeof gr_pose!=='function'||typeof gr_draw!=='function'||typeof gr_epal!=='function'){if(typeof gr_eyrie==='function')gr_eyrie(c,t,i);return}
  const P=gr_epal(i,!!DEAD),Q=gr_pose(1,clamp(k,0,1),t+i*.31,0,0,false);Q.x=0;Q.y=0;Q.drop=0;gr_draw(c,P,Q,t,2,{eyrie:true})}
function eyDraw(c,f,t){if(f.t<0)return;const D=!!DEAD,lo=clamp(1-f.z/380,0,1);
  if(f.ph==='dive'){const u=clamp((f.t-f.pt)/f.T1,0,1),r=EYRIE.r*(1.25-.45*u);c.save();c.strokeStyle=`rgba(${D?'150,230,255':'235,245,255'},${(.3+.55*u).toFixed(3)})`;
    c.lineWidth=2.4;c.setLineDash([9,6]);c.lineDashOffset=-t*40;ell(c,f.tx,f.ty,r,r*.42);c.stroke();c.setLineDash([]);c.restore()}
  c.fillStyle=`rgba(20,20,45,${(.05+.2*lo).toFixed(3)})`;ell(c,f.x,f.y+2,8+16*lo,(8+16*lo)*.36);c.fill();
  c.save();c.translate(f.x,f.y-44-f.z);c.scale(f.face<0?-1:1,1);c.rotate(clamp(Math.atan2(f.vy,Math.abs(f.vx)+1),-1,1.2)*.45);
  if(f.pk>0&&Math.hypot(f.vx,f.vy)>350){c.beginPath();for(let j=0;j<4;j++){const y=-20+j*9,x0=-34-j*3-((t*120+j*23)%14),l=18+((j*7+f.i*5)%3)*6;c.moveTo(x0,y);c.lineTo(x0-l,y+1)}
    c.strokeStyle=D?'rgba(150,210,255,.4)':'rgba(255,255,255,.55)';c.lineWidth=1.5;c.lineCap='round';c.stroke()}
  eyPose(c,t,f.i,f.pk);c.restore()}
{const t0=hkTop;hkTop=function(c,t){t0(c,t);const B=G.hb;if(!B||G.mode!=='play'&&G.mode!=='bench')return;for(const f of B.fx)if(f.k==='eyr')eyDraw(c,f,t)}}

Lang.add(String.raw`
Three griffin riders dive out of the sky, three times each, on the thickest crowds anywhere on the field: 90 to everything where they land, a short stun, and flyers are knocked down.
三名狮鹫骑士从天而降，每人俯冲三次，扑向场上任何地方最密集的敌群：落点的一切受到 90 伤害并被短暂击晕，飞行敌人被打落。
`);
