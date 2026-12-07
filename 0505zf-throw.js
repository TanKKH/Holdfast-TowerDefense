/* ================= Tamsin's throw ================= */
/* wraps hkDrop (0486h-heroes.js): what Gale carried flies 150 steps back up the road in a .6 s arc, turning over once, then takes the blow,
   the stun and the dust ring on landing. In flight it does not walk or fight; e.d is already where it lands. */
{const FLING_T=.6;
  const d0=hkDrop;
  hkDrop=function(e,dmg){
    if(!e||e.dead||!e.path)return d0(e,dmg);
    e.liftT=0;const x0=e.x,y0=e.y,gy0=y0+34-(e.def.h||30)*.8;   /* the ground under it while held (undoes hkHeld's grip offset) */
    e.d=Math.max(4,e.d-150);place(e);const x1=e.x,y1=e.y,dist=Math.hypot(x1-x0,y1-gy0);
    e.fling={x0,y0,gy0,x1,y1,t:0,T:FLING_T,H:40+dist*.12,dir:x1>=x0?1:-1,dmg:dmg||0,lift:gy0-y0};e.x=x0;e.y=gy0;e.state='walk';
    if(SFX.whoosh)SFX.whoosh()};
  /* in flight e.x, e.y follow the ground under it, so it depth-sorts like a walker; F.lift is its height */
  function flingStep(e,dt){const F=e.fling;F.t+=dt;const u=Math.min(1,F.t/F.T);
    e.x=lerp(F.x0,F.x1,u);e.y=lerp(F.gy0,F.y1,u);F.lift=(F.gy0-F.y0)*(1-u)+F.H*4*u*(1-u);e.walk=(e.walk||0)+dt*6;e.age=(e.age||0)+dt;e.t=(e.t||0)+dt;   /* updEnemy is skipped in flight; renderEnemy fades in by age */
    if(u<1)return;
    e.fling=null;place(e);e.state='walk';if(F.dmg)hurt(e,F.dmg,'phys');e.stunT=Math.max(e.stunT||0,.8);
    fx({k:'ring',x:e.x,y:e.y,r0:6,r1:34,life:.35,col:'210,190,150',lw:4});for(let i=0;i<6;i++)part(e.x+rand(-10,10),e.y,rand(-50,50),rand(-40,-10),rand(.3,.5),rand(5,8),'rgba(210,190,150,.6)','smoke');
    if(!e.dead)text('Thrown back',e.x,aimY(e)-24,'#ffe08a',14);SFX.boom()}
  /* snatched again in the air: the flight ends and Gale holds it */
  const u1=updEnemy;updEnemy=function(e,dt){if(e.fling&&!e.dead&&!(e.liftT>0)){flingStep(e,dt);return}if(e.fling)e.fling=null;return u1(e,dt)};
  /* turns once about its middle, shadow on the ground */
  const dr0=drawEnemy;drawEnemy=function(c,e){const F=e.fling;if(!F||e.dead)return dr0(c,e);
    const u=Math.min(1,F.t/F.T),mid=e.y-F.lift-(e.def.h||30)*.5;
    c.save();c.globalAlpha*=.28+.12*(1-Math.sin(u*Math.PI));c.fillStyle='#000';c.beginPath();c.ellipse(e.x,e.y,13*(1-.35*Math.sin(u*Math.PI)),4.5,0,0,Math.PI*2);c.fill();c.restore();
    c.save();c.translate(e.x,mid);c.rotate(F.dir*u*Math.PI*2);c.translate(-e.x,-mid);c.translate(0,-F.lift);dr0(c,e);c.restore()}}
