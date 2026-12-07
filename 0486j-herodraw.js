/* ================= heroes you play: how they are drawn =================
   renderHero, heroAt and heroPortrait replace 045-extra.js's. The drawings (0486i-heroart.js) get o = {rank, sk (big skill pose), q (quick skill pose),
   carry (what Tamsin holds)}. A flyer has a wider, fainter shadow, is drawn over kitItems and is tapped where she flies. Portraits are busts. */

/* the poses: how long the quick skill's pose takes to come up, and when it ends (it snaps back, so a throw is never played backwards) */
const HK_QT={warden:[.25,.42],mason:[.3,.55],hunter:[.35,.6],witch:[.35,.36],keeper:[.3,.5]};
function hkPose(h){const sk=h.skA<1.1?Math.min(1,h.skA/.7):0;let q=0,carry=false;
  if(h.kind==='rider'){const C=h.carry;if(C){if(C.grab)carry=true;else q=.4*Math.min(1,C.t/C.sw)}}
  else{const T=HK_QT[h.kind]||[.3,.5];if(h.qA<T[1])q=h.kind==='witch'?.5+.5*Math.min(1,h.qA/T[0]):Math.min(1,h.qA/T[0]);
    /* Hob is empty-handed until his mallet comes back */
    if(h.kind==='mason'&&G.hb&&G.hb.fx.some(f=>f.k==='mallet'&&f.t>=0))q=1}
  return{rank:hkRank(h),sk,q,carry}}
renderHero=function(c,h){const D=h.def,fly=!!D.fly,S=1.12;c.save();
  if(G.heroSel&&h===G.hero){c.strokeStyle='rgba(140,200,255,.95)';c.lineWidth=2.5;c.setLineDash([6,5]);c.lineDashOffset=-G.time*16;ell(c,h.x,h.y+1,fly?30:24,fly?13:11);c.stroke();c.setLineDash([]);
    if(D.range){c.strokeStyle='rgba(140,200,255,.5)';c.setLineDash([9,7]);c.beginPath();c.arc(h.x,h.y,D.range,0,TAU);c.stroke();c.setLineDash([])}}
  c.fillStyle=fly?'rgba(20,20,45,.2)':'rgba(20,20,45,.28)';ell(c,h.x,h.y+1,fly?20:14,fly?7:6);c.fill();
  let ox=0,oy=0;const V=h.dive;if(V){const u=V.t/V.T,s=u<.4?Math.sin(u/.4*Math.PI/2):Math.max(0,1-(u-.4)/.6);ox=clamp(V.ox,-70,70)*s;oy=clamp(V.oy,-20,30)*s}
  c.translate(h.x+ox+(h.shakeT>0?Math.sin(G.time*95)*1.6:0),h.y+oy);if(!fly)c.translate(0,h.moving?0:Math.sin(G.time*2.6)*.9);
  c.scale(h.face*S,S*(h.moving||fly?1:1+Math.sin(G.time*2.6)*.012));
  const k=h.atkT>0?clamp(1-h.atkT/(h.atkMax||.34),0,1):0;
  try{HERO_ART[h.kind](c,h.moving||h.dash?h.walk:0,k,G.time,hkPose(h))}catch(e){if(!hkPose.err){hkPose.err=1;console.error(e)}}
  c.restore();
  if(h.ward>0){c.strokeStyle=`rgba(255,240,180,${Math.min(1,h.ward)*.7})`;c.lineWidth=2;ell(c,h.x,h.y-(fly?52:32),fly?46:26,fly?36:40);c.stroke()}};
heroAt=function(x,y){const h=G.hero;if(!h||h.dead)return false;const top=h.def.top[0]*1.12,w=(h.def.fly?40:24)*Math.min(UIZ,1.4);return Math.abs(x-h.x)<w&&y>h.y-top-8&&y<h.y+12};
/* a bust: [the point to centre (hero units, facing right), how many units fit across] */
const HK_BUST={warden:[1,-50,40],mason:[0,-41,38],hunter:[2,-49,40],witch:[1,-53,44],keeper:[2,-53,42],rider:[10,-60,62]};
heroPortrait=function(kind,size){const cv2=document.createElement('canvas'),k=2;cv2.width=cv2.height=size*k;const c=cv2.getContext('2d'),B=HK_BUST[kind]||[0,-44,44],s=size/B[2];
  c.setTransform(k*s,0,0,k*s,size*k*.5-B[0]*k*s,size*k*.56-B[1]*k*s);try{HERO_ART[kind](c,0,0,1.3,{rank:1})}catch(e){}return cv2};

/* ---------- summons ---------- */
{const r0=renderTroop;renderTroop=function(c,u){if(u.summon){hkDrawSummon(c,u);return}r0(c,u)}}
function hkPuppet(u){let p=u._pup;if(!p||p.dd!==DEAD){const D=EDEF(u.etype)||ENEMIES.gnaw;p=u._pup={type:u.etype,def:D,dd:DEAD,x:0,y:0,face:1,walk:0,atkT:0,hp:1,maxHp:1,dead:false,state:'attack',d:0,t:0,age:9,elite:false,stunT:0,burnT:0,hitT:0}}
  p.t=G.time;return p}
function hkDrawSummon(c,u){if(u.dead)return;const t=G.time,f=clamp(u.rise,0,1),D=!!DEAD,k=u.atkT>0?clamp(1-u.atkT/.4,0,1):0;c.save();
  if(f>=.55){c.fillStyle=u.kind==='wall'?'rgba(20,20,45,.3)':D?'rgba(60,110,200,.22)':'rgba(40,80,160,.2)';ell(c,u.x,u.y+1,u.kind==='king'?22:u.kind==='wall'?26:12,u.kind==='king'?8:5);c.fill()}
  c.translate(u.x,u.y);if(u.life<1)c.globalAlpha=Math.max(0,u.life);
  if(u.kind==='wall'){if(f<1&&typeof hb_wallRise==='function')hb_wallRise(c,f,t,D);else if(typeof hb_wall==='function')hb_wall(c,u.hp/u.maxHp,t,D);else hkWallStub(c,u.hp/u.maxHp,f,D)}
  else if(u.kind==='wight'){c.scale(u.face,1);if(typeof kp_wight==='function')kp_wight(c,0,k,t,f)}
  else if(u.kind==='king'){c.scale(u.face,1);if(typeof kp_king==='function')kp_king(c,0,k,t,f);else if(typeof kp_wight==='function'){c.scale(1.8,1.8);kp_wight(c,0,k,t,f)}}
  else if(u.kind==='risen'&&typeof kp_risen==='function'){const p=hkPuppet(u),E=p.def,sc=ES*(E.sc||1),art=(D?ZOMBIE_ART:ENEMY_ART)[u.etype]||ENEMY_ART.gnaw;p.atkT=u.atkT>0?u.atkT:0;
    kp_risen(c,x=>{x.save();x.scale(sc,sc);art(x,0,k,t,p);x.restore()},t,f,{h:(E.h||30)*sc/ES,r:E.r,face:u.face,eye:KP_EYE[u.etype]})}
  c.restore();
  if(u.hp<u.maxHp&&f>=1)bar(c,u.x,u.y-u.def.top[0]-10,u.kind==='king'?40:26,u.hp/u.maxHp,true)}
/* fallback while Hob's drawing is missing: a plain stone wall */
function hkWallStub(c,fr,f,D){const h=22*Math.max(.2,f);for(let r=0;r<3;r++)for(let i=0;i<4;i++){const x=-22+i*11+(r%2)*5.5,y=-(r+1)*7.4;if(-y>h)continue;rr(c,x,y,10.4,7,1.5);fs(c,D?'#4b4450':'#a39684',OUT,1.1)}}

/* ---------- the King's banner ---------- */
function hkBanner(c,b,t){const D=!!DEAD,u=b.T-b.t,al=Math.min(1,u*1.5,b.t*4);c.save();c.translate(b.x,b.y);c.globalAlpha=al;c.lineCap='round';c.lineJoin='round';
  ell(c,0,1,10,3.6);fs(c,D?'#3a3036':'#8a8070',OUT,1.2);ell(c,-3,-.4,3,1.2);c.fillStyle=D?'#5a4e54':'#b8ae9a';c.fill();
  rl_lines(c,[0,0,0,-76],OUT,4.4);rl_lines(c,[0,0,0,-76],D?'#3a2a20':'#7a4a22',2.6);rl_lines(c,[-.8,-4,-.8,-72],D?'#5a4a40':'#b07c44',.8);
  poly(c,[0,-86,3.2,-79,0,-75,-3.2,-79]);fs(c,D?'#8a8070':'#e7bf4f',OUT,1.1);
  rl_lines(c,[-1.5,-74,21,-74],OUT,3.2);rl_lines(c,[-1.5,-74,21,-74],D?'#3a2a20':'#7a4a22',1.7);rl_ells(c,[[-1.5,-74,1.6],[21,-74,1.6]],D?'#8a8070':'#e7bf4f');
  const pts=[[0,-73],[20,-73]];for(let i=1;i<=6;i++){const v=i/6;pts.push([20+Math.sin(t*3.4+v*3)*2.2*v,-73+v*34])}pts.push([10+Math.sin(t*3.4+3.6)*2.4,-30]);for(let i=5;i>=1;i--){const v=i/6;pts.push([Math.sin(t*3.4+v*3+.5)*1.2*v,-73+v*36])}
  c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(const p of pts)c.lineTo(p[0],p[1]);c.closePath();fs(c,D?'#20253c':'#2a5db0',OUT,1.3);
  c.save();c.clip();c.fillStyle=D?'rgba(0,0,0,.3)':'#1b3f7e';c.fillRect(11,-80,16,60);c.restore();
  c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(const p of pts)c.lineTo(p[0],p[1]);c.closePath();c.strokeStyle=D?'#8a8070':'#e7bf4f';c.lineWidth=1.1;c.setLineDash([2.2,1.6]);c.stroke();c.setLineDash([]);
  c.save();c.translate(10+Math.sin(t*3.4+1.8)*1,-55);const n=8;c.beginPath();for(let i=0;i<n*2;i++){const g=-Math.PI/2+i*Math.PI/n,q=i%2?2.6:6.4;c.lineTo(Math.cos(g)*q*.8,Math.sin(g)*q)}c.closePath();
  if(D){glow(c,0,0,14,'120,180,255',.5+.2*Math.sin(t*5));fs(c,'#9fd0ff',OUT,.9)}else{glow(c,0,0,14,'255,214,110',.35+.15*Math.sin(t*4));fs(c,'#ffd75a','#a8801f',.9)}c.restore();
  c.restore()}

/* ---------- the layers ---------- */
{const g0=kitGroundLive;kitGroundLive=function(c,t){try{hkDrawGround(c,t)}catch(e){if(!hkDrawGround.err){hkDrawGround.err=1;console.error(e)}}return g0(c,t)}}
function hkDrawGround(c,t){const B=G.hb;if(!B||G.mode!=='play'&&G.mode!=='bench')return;const D=!!DEAD;
  const b=B.banner;if(b){const a=Math.min(1,(b.T-b.t)*1.5,b.t*4)*(.18+.06*Math.sin(t*3));c.strokeStyle=D?`rgba(140,190,255,${a})`:`rgba(255,224,138,${a})`;c.lineWidth=3;c.setLineDash([10,8]);c.lineDashOffset=-t*12;ell(c,b.x,b.y,150,150*.62);c.stroke();c.setLineDash([])}
  for(const f of B.fx){const u=f.t/f.T;
    if(f.k==='hands'){c.save();c.translate(f.x,f.y);if(typeof kp_hands==='function')kp_hands(c,u,t,D);else{c.fillStyle=`rgba(120,180,255,${.4*(1-u)})`;ell(c,0,0,50,22);c.fill()}c.restore()}
    else if(f.k==='cairn'){c.save();c.translate(f.x,f.y);if(typeof kp_cairn==='function')kp_cairn(c,u,t);else{c.strokeStyle=`rgba(150,215,255,${1-u})`;c.lineWidth=4;ell(c,0,0,20+u*50,(20+u*50)*.5);c.stroke()}c.restore()}
    else if(f.k==='step'){c.save();c.translate(f.x,f.y);if(typeof mv_ring==='function')mv_ring(c,1-u,t);else{c.strokeStyle=`rgba(255,160,60,${1-u})`;c.lineWidth=3;ell(c,0,0,10+u*36,(10+u*36)*.5);c.stroke()}c.restore()}}}
{const i0=kitItems;kitItems=function(I){i0(I);const h=G.hero;if(h&&h.def.fly)for(const it of I)if(it.o===h){it.y+=5000;break}
  const b=G.hb&&G.hb.banner;if(b)I.push({y:b.y,k:15,o:{x:b.x,y:b.y,draw:(c,t)=>hkBanner(c,b,t)}})}}
{const t0=kitTop;kitTop=function(c,t){t0(c,t);try{hkTop(c,t)}catch(e){if(!hkTop.err){hkTop.err=1;console.error(e)}}}}
function hkTop(c,t){const B=G.hb,h=G.hero;if(!B||G.mode!=='play'&&G.mode!=='bench')return;const D=!!DEAD;
  for(const f of B.fx){
    if(f.k==='soul'){if(f.hit)continue;glow(c,f.x,f.y,13,D?'120,255,200':'150,215,255',.9);ell(c,f.x,f.y,3.2,3.2);c.fillStyle=D?'#c8ffe8':'#eaf6ff';c.fill();
      for(let i=1;i<4;i++){const v=i/4;c.fillStyle=`rgba(170,220,255,${.5*(1-v)})`;ell(c,lerp(f.x,f.x0,v*.25),lerp(f.y,f.y0,v*.25),3-i*.6,3-i*.6);c.fill()}}
    else if(f.k==='mallet'){if(f.t<0)continue;c.save();c.translate(f.x,f.y);const sp=t*16;if(typeof hb_mallet==='function')hb_mallet(c,sp,D,h?hkRank(h):1);else{c.rotate(sp);rr(c,-2,-10,4,20,1.5);fs(c,'#7a4a22',OUT,1);rr(c,-6,-14,12,8,2);fs(c,'#5b4a3a',OUT,1.2)}c.restore()}
    else if(f.k==='pin'){if(f.hit)continue;c.save();c.translate(f.x,f.y);const e=f.e;c.rotate(e?Math.atan2(aimY(e)-f.y,e.x-f.x):0);if(typeof cr_pin==='function')cr_pin(c,D);else{line(c,-26,0,0,0,OUT,3.4);line(c,-26,0,0,0,'#3a2a20',1.8);poly(c,[0,0,-6,-3,-6,3]);fs(c,'#cfd6e0',OUT,1)}c.restore()}
    else if(f.k==='phoenix'&&f.d>=-50&&f.d<=f.path.len+40){c.save();c.translate(f.x,f.y-38);const sv=f.v<0?-1:1,mx=f.tx*sv,my=f.ty*sv,fl=mx<0;c.scale(fl?-1:1,1);c.rotate(Math.atan2(my,Math.abs(mx))*.6);   /* faces the way it flies (down the road backwards, gate to entrance) */
      const u=clamp(1-f.d/f.path.len,0,1);if(typeof mv_phoenix==='function')mv_phoenix(c,t,u);else{glow(c,0,0,60,'255,150,50',.9);ell(c,0,0,18,9);fs(c,'#ffb23a',OUT,1.2)}c.restore()}
    else if(f.k==='eyrie'&&f.d>=-60&&f.d<=f.path.len+60){c.save();c.fillStyle='rgba(20,20,45,.18)';ell(c,f.x,f.y+2,20,7);c.fill();c.translate(f.x,f.y-44);c.scale(f.tx<0?-1:1,1);if(typeof gr_eyrie==='function')gr_eyrie(c,t+f.i*.37,f.i);c.restore()}
    else if(f.k==='streak'){const u=f.t/f.T,dx=f.x1-f.x0,dy=f.y1-f.y0;c.save();c.translate(f.x0,f.y0);c.rotate(Math.atan2(dy,dx));if(typeof gr_streak==='function')gr_streak(c,Math.hypot(dx,dy),t,u);else{c.strokeStyle=`rgba(190,230,255,${1-u})`;c.lineWidth=5;c.beginPath();c.moveTo(0,0);c.lineTo(Math.hypot(dx,dy),0);c.stroke()}c.restore()}}
  /* the price on a head */
  const p=B.prize;if(p&&p.prize&&!p.dead){const y=(p.def.fly?p.y-46:p.y)-p.def.h*(p.elite?LATE.esc:1)-24;c.save();c.translate(p.x,y);const fr=1-p.prize.t/p.prize.T;
    if(typeof cr_mark==='function')cr_mark(c,t,fr);else{c.strokeStyle='#c8443a';c.lineWidth=3;c.beginPath();c.arc(0,0,11,-Math.PI/2,-Math.PI/2+TAU*fr);c.stroke();ell(c,0,0,7,7);fs(c,'#ffd24d',OUT,1.2)}c.restore()}
  /* the enemy the hero was sent at */
  if(h&&!h.dead&&h.focus&&!h.focus.dead){const e=h.focus,y=aimY(e),r=e.def.r+9;c.save();c.translate(e.x,y);c.rotate(t*1.6);c.strokeStyle='rgba(255,90,70,.95)';c.lineWidth=2.6;c.setLineDash([7,5]);ell(c,0,0,r,r);c.stroke();c.setLineDash([]);
    for(let i=0;i<4;i++){c.rotate(Math.PI/2);line(c,r+2,0,r+8,0,'rgba(255,90,70,.95)',2.6)}c.restore()}
  /* a quick skill dragged out of its button: where it will go */
  const A=G.hkAim;if(A&&h&&!h.dead&&h.def.q){const Q=h.def.q;c.save();c.setLineDash([8,6]);c.lineDashOffset=-t*20;c.lineWidth=3;
    if(Q.aim==='foe'){let e=null,bd=90*90;for(const o of G.enemies){if(!hkAlive(o))continue;const d=d2(o.x,o.y,A.x,A.y);if(d<bd){bd=d;e=o}}c.strokeStyle='rgba(255,224,138,.95)';if(e){const r=e.def.r+10;ell(c,e.x,aimY(e),r,r);c.stroke()}else{ell(c,A.x,A.y,14,8);c.stroke()}}
    else{const r=Q.aim==='spot'?50:18;c.strokeStyle='rgba(150,215,255,.95)';ell(c,A.x,A.y,r,r*.55);c.stroke();c.beginPath();c.moveTo(h.x,h.y-20);c.lineTo(A.x,A.y);c.strokeStyle='rgba(150,215,255,.5)';c.stroke()}
    c.restore()}}
