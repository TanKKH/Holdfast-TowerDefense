/* ================= the battlefield kit: its pictures =================
   painted into the ground once (groundUnder before the roads, groundOver after them). Drawn every frame: kitGroundLive on the ground,
   kitItems standing among the rest, kitTop over everything. Every one has a dead-world look (DEAD) */

/* ---------- into the ground ---------- */
groundUnder=(c,L,dz)=>{
  for(const h of L.hills||[]){c.save();ell(c,h.x,h.y+16,h.rx+18,h.ry+12);c.fillStyle=dz?'rgba(20,0,4,.3)':'rgba(30,40,20,.25)';c.fill();
    const th=TH(L);ell(c,h.x,h.y,h.rx,h.ry);c.fillStyle=th.blot[1];c.fill();ell(c,h.x-h.rx*.12,h.y-h.ry*.2,h.rx*.82,h.ry*.7);c.fillStyle=th.blot[2];c.fill();
    c.strokeStyle=dz?'rgba(60,10,14,.4)':'rgba(60,50,30,.35)';c.lineWidth=2;for(let i=0;i<3;i++){ell(c,h.x,h.y+i*6,h.rx*(1-i*.18),h.ry*(1-i*.2));c.stroke()}c.restore()}
  const r=L.ring;if(r){const R=rng(L.seed+5),lw=dz?['#5a0a10','#8e1418','#c8242a']:['#b8380f','#e2551c','#ff8a2a'];c.save();
    ell(c,r.cx,r.cy+16,r.rx*.72,r.ry*.68);c.fillStyle='rgba(10,5,10,.5)';c.fill();
    ell(c,r.cx,r.cy,r.rx*.69,r.ry*.65);c.fillStyle=dz?'#140608':'#1d1418';c.fill();ell(c,r.cx,r.cy,r.rx*.66,r.ry*.62);c.fillStyle='#2a1c20';c.fill();
    ell(c,r.cx,r.cy+6,r.rx*.6,r.ry*.55);c.fillStyle=lw[0];c.fill();ell(c,r.cx-14,r.cy+2,r.rx*.54,r.ry*.48);c.fillStyle=lw[1];c.fill();ell(c,r.cx-24,r.cy,r.rx*.42,r.ry*.36);c.fillStyle=lw[2];c.fill();
    c.strokeStyle=dz?'rgba(255,120,110,.45)':'rgba(255,225,140,.6)';c.lineWidth=3;c.lineCap='round';
    for(let i=0;i<34;i++){const a=R()*TAU,q=.15+R()*.75,x=r.cx+Math.cos(a)*r.rx*.55*q,y=r.cy+Math.sin(a)*r.ry*.5*q;c.beginPath();c.moveTo(x-16,y);c.quadraticCurveTo(x,y-5,x+16,y);c.stroke()}
    c.fillStyle=dz?'rgba(30,6,10,.8)':'rgba(46,26,30,.8)';for(let i=0;i<26;i++){const a=R()*TAU,q=.2+R()*.75,x=r.cx+Math.cos(a)*r.rx*.56*q,y=r.cy+Math.sin(a)*r.ry*.5*q,s=8+R()*24;
      if(Math.hypot((x-r.cx)/190,(y-r.cy)/90)<1)continue;ell(c,x,y,s,s*.45);c.fill();c.fillStyle=dz?'rgba(80,20,24,.6)':'rgba(90,70,80,.5)';ell(c,x-s*.2,y-s*.12,s*.5,s*.18);c.fill();c.fillStyle=dz?'rgba(30,6,10,.8)':'rgba(46,26,30,.8)'}
    /* the island: a basalt table with a ring of pillars */
    ell(c,r.cx,r.cy+30,190,86);c.fillStyle='rgba(15,5,8,.55)';c.fill();ell(c,r.cx,r.cy+4,178,80);c.fillStyle=dz?'#2a1418':'#3d3540';c.fill();ell(c,r.cx-10,r.cy-6,156,62);c.fillStyle=dz?'#3a1c22':'#4d4553';c.fill();
    c.strokeStyle=dz?'rgba(150,30,30,.6)':'rgba(255,150,60,.55)';c.lineWidth=2;ell(c,r.cx,r.cy+4,178,80);c.stroke();
    for(let i=0;i<10;i++){const a=i*TAU/10+.3,x=r.cx+Math.cos(a)*164,y=r.cy+Math.sin(a)*70;rr(c,x-9,y-26,18,30,3);fs(c,dz?'#3a1c22':'#4c4452',OUT,1.6);rr(c,x-9,y-26,18,6,3);c.fillStyle=dz?'#5a2a30':'#6b6070';c.fill()}
    c.restore()}};
groundOver=(c,L,dz)=>{const o={};
  for(const cv of L.cover||[]){const p=L.P[cv.path],a=cv.d0+34,b=cv.d1-26;c.save();c.lineCap='round';c.lineJoin='round';c.beginPath();for(let d=a;d<=b;d+=8){pathAt(p,d,o);d===a?c.moveTo(o.x,o.y):c.lineTo(o.x,o.y)}
    c.strokeStyle=dz?'rgba(28,8,10,.5)':'rgba(28,62,30,.45)';c.lineWidth=170;c.stroke();c.strokeStyle=dz?'rgba(18,4,6,.75)':'rgba(20,48,24,.7)';c.lineWidth=104;c.stroke();
    c.strokeStyle=dz?'rgba(90,20,20,.3)':'rgba(90,70,40,.35)';c.lineWidth=34;c.stroke();c.restore()}
  /* Beacon hill's terraces: dressed stone under the two sites */
  for(const h of L.hills||[])for(const s of h.sites){const x=s[0],y=s[1]+12;c.save();rr(c,x-40,y-6,80,22,8);fs(c,dz?'#3a2a2e':'#a69a86',null);rr(c,x-40,y-12,80,20,8);fs(c,dz?'#5a4a4e':'#c9bea8',dz?'#1a0d10':'#5e5444',2);
    c.strokeStyle=dz?'rgba(20,6,8,.5)':'rgba(80,70,50,.5)';c.lineWidth=1.4;c.beginPath();for(let i=-28;i<36;i+=13){c.moveTo(x+i,y-12);c.lineTo(x+i,y+8)}c.stroke();c.restore()}
  /* the lava's way out: a crust with fire in its cracks, from the crater's lip to the road */
  if(L.lava){const p=L.P[L.lava.path];c.save();c.lineCap='round';c.lineJoin='round';const path=()=>{c.beginPath();c.moveTo(p.pts[0][0],p.pts[0][1]);for(let i=2;i<p.pts.length;i+=2)c.lineTo(p.pts[i][0],p.pts[i][1])};
    const end=Math.ceil(p.pts.length*.42);c.save();c.beginPath();c.rect(0,0,FW,FH);c.restore();
    path();c.strokeStyle=dz?'rgba(40,6,8,.55)':'rgba(30,18,20,.5)';c.lineWidth=46;c.stroke();
    c.setLineDash([18,14]);path();c.strokeStyle=dz?'rgba(200,30,30,.55)':'rgba(255,130,40,.55)';c.lineWidth=3;c.stroke();c.setLineDash([]);
    const m=L.lava;ell(c,m.x,m.y+4,46,20);c.fillStyle=dz?'#3a0608':'#2a1418';c.fill();ell(c,m.x,m.y+2,34,14);c.fillStyle=dz?'#9c1418':'#e2551c';c.fill();ell(c,m.x-4,m.y,20,7);c.fillStyle=dz?'#ff5a4a':'#ffd36b';c.fill();c.restore()}};
decorBlock=(L,x,y)=>{const r=L.ring;if(r&&Math.hypot((x-r.cx)/(r.rx*.74),(y-r.cy)/(r.ry*.72))<1)return true;
  for(const h of L.hills||[])if(Math.hypot((x-h.x)/(h.rx+20),(y-h.y)/(h.ry+16))<1)return true;
  if(L.lava&&d2(x,y,L.P[L.lava.path].pts[0][0],L.P[L.lava.path].pts[0][1])<70*70)return true;
  if(L.gates)for(const g of L.gates)if(g.ax!=null&&(d2(x,y,g.ax,g.ay)<90*90||d2(x,y,g.bx,g.by)<90*90))return true;return false};

/* ---------- on the ground, every frame ---------- */
const GATE_COL={gold:['255,207,90','#ffcf5a','#ffe9a8'],teal:['94,224,208','#5ee0d0','#bff8ee'],dgold:['255,70,50','#ff4a3a','#ffb0a0'],dteal:['200,60,255','#c85aff','#ecc8ff']};
const gateCol=g=>GATE_COL[(DEAD?'d':'')+g.col];
function kitGroundLive(c,t){const L=G.L;if(!L||!L.P)return;
  for(const g of L.gates||[]){const C=gateCol(g),on=KIT.gatesOn&&KIT.eclipseT<=0;for(const [x,y,hot] of[[g.ax,g.ay,0],[g.bx,g.by,1]]){
      const a=on?.75+.25*Math.sin(t*3+x):.18,gr=c.createRadialGradient(x,y,4,x,y,62);gr.addColorStop(0,`rgba(${C[0]},${(g.flash>0?1:a)*.85})`);gr.addColorStop(1,`rgba(${C[0]},0)`);c.fillStyle=gr;ell(c,x,y,62,28);c.fill();
      if(on){c.strokeStyle=C[1];c.lineWidth=2.4;c.setLineDash([7,6]);c.lineDashOffset=(hot?1:-1)*t*30;ell(c,x,y,42,19);c.stroke();c.setLineDash([])}
      if(g.flash>0)glow(c,x,y-26,90,'255,245,220',g.flash*.8)}}
  if(L.fork){for(const f of KIT.choiceFx){const p=L.P[f.p],o={},a=Math.min(1,f.life);for(let i=0;i<4;i++){pathAt(p,L.fork.d+30+i*34+(t*40%34),o);c.save();c.translate(o.x,o.y);c.rotate(Math.atan2(o.ty,o.tx));c.globalAlpha=a*(1-i*.18);
        poly(c,[-10,-13,7,0,-10,13,-4,0]);fs(c,DEAD?'#ff6a5a':'#ffd36b',OUT,2);c.restore()}}}
  if(KIT.snow>0&&L.id==='frost'){const p=L.P[0],o={},R=rng(77);c.save();c.globalAlpha=KIT.snow;for(let d=90;d<p.len-140;d+=26){pathAt(p,d,o);const s=14+R()*14,ox=(R()-.5)*30;
      ell(c,o.x+ox,o.y+3,s*1.5,s*.6);fs(c,DEAD?'#d8b8b8':'#fbfdff',DEAD?'#6a3a40':'#9fb2c6',1.6);c.fillStyle=DEAD?'rgba(120,60,60,.3)':'rgba(160,190,220,.35)';ell(c,o.x+ox+s*.4,o.y+5,s*.8,s*.25);c.fill()}c.restore()}
  if(KIT.crack){const k=KIT.crack,a=Math.min(1,k.life);c.save();c.strokeStyle=`rgba(255,255,255,${a})`;c.lineWidth=2.2;c.lineCap='round';const R=rng(k.x|0);
    for(let i=0;i<7;i++){let x=k.x,y=k.y;c.beginPath();c.moveTo(x,y);for(let j=0;j<4;j++){x+=(R()-.5)*90;y+=(R()-.5)*36;c.lineTo(x,y)}c.stroke()}c.restore()}
  const r=L.ring;if(r){const f=KIT.flare,rum=f&&f.rumble>0?f.rumble:0;glow(c,r.cx,r.cy,r.rx*.6,DEAD?'255,40,30':'255,120,40',.18+.08*Math.sin(t*1.3)+rum*.25);
    if(f&&f.rumble>0)f.rumble-=1/60;
    for(let i=0;i<8;i++){const ph=(t*.32+i*.29)%1,x=r.cx+Math.sin(i*2.4+((t*.32+i*.29)|0))*r.rx*.45,y=r.cy+Math.cos(i*1.7)*r.ry*.38;c.strokeStyle=DEAD?`rgba(255,150,140,${1-ph})`:`rgba(255,235,150,${1-ph})`;c.lineWidth=2;ell(c,x,y,3+ph*10,(3+ph*10)*.5);c.stroke()}
    if(f)for(const b of f.blobs){if(b.t<0)continue;const u=clamp(b.t/b.T,0,1);c.strokeStyle=`rgba(255,${DEAD?60:140},40,${.5+.5*Math.sin(t*18)})`;c.lineWidth=3;c.setLineDash([6,6]);ell(c,b.x,b.y,52*(1.2-u*.2),24*(1.2-u*.2));c.stroke();c.setLineDash([]);
      c.fillStyle=`rgba(255,${DEAD?40:110},30,${.15+u*.2})`;ell(c,b.x,b.y,52,24);c.fill()}
    const w=KIT.lavaWarn;if(w&&w.t>0){w.t-=1/60;const u=1-w.t/w.T;glow(c,w.x,w.y,40+u*50,DEAD?'255,40,30':'255,150,40',.5+u*.5);G.shake=Math.max(G.shake,u*.12);
      if(Math.random()<.4)part(w.x+rand(-24,24),w.y-rand(0,6),rand(-20,20),rand(-90,-40),rand(.4,.7),rand(3,5),DEAD?'#ff5a4a':'#ffb347','dot')}}}

/* ---------- standing among the rest ---------- */
function gateStone(c,x,y,h,col,lit){shadow(c,9,4,1);c.save();c.translate(x,y);poly(c,[-9,0,-8,-h+5,-3,-h,6,-h+3,9,0]);fs(c,DEAD?'#3a2a2e':'#7a6248');poly(c,[2,0,3,-h+2,6,-h+3,9,0]);c.fillStyle='rgba(40,20,10,.35)';c.fill();
  rr(c,-2.6,-h*.62,5.2,9,2);c.fillStyle=lit?col[2]:DEAD?'#5a3a3e':'#a08a6a';c.fill();if(lit)glow(c,0,-h*.55,15,col[0],.7);c.restore()}
function kitItems(I){const L=G.L;if(!L||!L.P)return;
  for(const g of L.gates||[]){const C=gateCol(g),lit=KIT.gatesOn&&KIT.eclipseT<=0;for(const [gx,gy] of[[g.ax,g.ay],[g.bx,g.by]])for(let i=0;i<7;i++){const a=-Math.PI/2+i*TAU/7+.22,x=gx+Math.cos(a)*58,y=gy+Math.sin(a)*26,h=30+(i%3)*7;
      I.push({y,k:15,o:{x,y,draw:c=>gateStone(c,x,y,h,C,lit)}})}}
  if(L.fork){const p=L.P[0],o={};pathAt(p,L.fork.d-30,o);const x=o.x-o.ty*52,y=o.y+o.tx*52;I.push({y,k:15,o:{x,y,draw:(c,t)=>waystone(c,x,y,t)}})}}
function waystone(c,x,y,t){c.save();c.translate(x,y);shadow(c,16,5,1);poly(c,[-11,0,-12,-40,-6,-50,6,-50,12,-40,11,0]);fs(c,DEAD?'#3a2a2e':'#8d929c');poly(c,[3,0,4,-48,12,-40,11,0]);c.fillStyle='rgba(30,30,50,.25)';c.fill();
  c.strokeStyle=DEAD?'#c8242a':'#7fe0ff';c.lineWidth=2;c.lineCap='round';c.beginPath();c.moveTo(-5,-36);c.lineTo(0,-30);c.lineTo(5,-36);c.moveTo(0,-30);c.lineTo(0,-16);c.moveTo(-5,-20);c.lineTo(0,-16);c.lineTo(5,-20);c.stroke();
  const a=KIT.choiceFx.length?1:.4+.2*Math.sin(t*2);glow(c,0,-28,20,DEAD?'255,50,40':'120,220,255',a*.6);c.restore()}

/* ---------- over everything: the fog, the sand, the crater's flying fire ---------- */
const FOGSPR=new Map();
function fogSprite(i,f){const key=i+(DEAD?'d':'l');let s=FOGSPR.get(key);if(s)return s;s=document.createElement('canvas');const w=f[2]*2+80,h=f[3]*2+60;s.width=w;s.height=h;const x=s.getContext('2d'),R=rng(i*7+3);
  for(let k=0;k<9;k++){const a=R()*TAU,px=w/2+Math.cos(a)*f[2]*.45*R(),py=h/2+Math.sin(a)*f[3]*.4*R(),r=f[2]*(.4+R()*.25),g=x.createRadialGradient(px,py,r*.1,px,py,r);
    const col=DEAD?'150,120,125':'222,236,228';g.addColorStop(0,`rgba(${col},.44)`);g.addColorStop(.6,`rgba(${col},.27)`);g.addColorStop(1,`rgba(${col},0)`);x.fillStyle=g;x.save();x.translate(px,py);x.scale(1,f[3]/f[2]*1.2);x.beginPath();x.arc(0,0,r,0,TAU);x.restore();x.fill()}
  FOGSPR.set(key,s);return s}
function kitTop(c,t){const L=G.L;if(!L||!L.P)return;
  if(L.fogs&&KIT.F){const Lc=KIT.LC||[];c.save();if(Lc.length){c.beginPath();c.rect(VB.x,VB.y,VB.w,VB.h);for(const q of Lc){c.moveTo(q.x+q.r,q.y);c.ellipse(q.x,q.y,q.r,q.r*.66,0,0,TAU)}c.clip('evenodd')}
    KIT.F.forEach((f,i)=>{const d=L.fogs[i],s=fogSprite(i,d);c.drawImage(s,f.x-s.width/2,f.y-s.height/2)});c.restore();
    for(const q of Lc){c.strokeStyle=DEAD?'rgba(255,90,80,.25)':'rgba(190,255,150,.25)';c.lineWidth=2;c.setLineDash([5,9]);c.lineDashOffset=-t*10;ell(c,q.x,q.y,q.r,q.r*.66);c.stroke();c.setLineDash([])}}
  const S=KIT.sand;if(S){const g=c.createLinearGradient(S.x-230,0,S.x+230,0),col=DEAD?'160,140,130':'214,170,96';g.addColorStop(0,`rgba(${col},0)`);g.addColorStop(.35,`rgba(${col},.42)`);g.addColorStop(.65,`rgba(${col},.42)`);g.addColorStop(1,`rgba(${col},0)`);
    c.fillStyle=g;c.fillRect(S.x-230,VB.y,460,VB.h);c.strokeStyle=DEAD?'rgba(230,210,200,.35)':'rgba(255,240,200,.45)';c.lineWidth=1.6;c.lineCap='round';c.beginPath();
    for(let i=0;i<40;i++){const x=S.x-200+((i*53+t*260)%400),y=WY(i*91.7);c.moveTo(x,y);c.lineTo(x+26,y-2)}c.stroke()}
  const f=KIT.flare,r=L.ring;if(f&&r)for(const b of f.blobs){if(b.t<0)continue;const u=clamp(b.t/b.T,0,1),x=lerp(b.x0,b.x,u),y=lerp(b.y0,b.y,u)-Math.sin(u*Math.PI)*260;
    glow(c,x,y,26,DEAD?'255,40,30':'255,150,50',.9);ell(c,x,y,8,8);fs(c,DEAD?'#5a0a0e':'#4a2c24',OUT,1.5);c.fillStyle=DEAD?'#ff4a3a':'#ffb347';ell(c,x-2,y-2,3.5,3.5);c.fill();if(Math.random()<.5)part(x,y,rand(-15,15),rand(-10,20),.4,4,DEAD?'#ff6a5a':'#ff9a3c','dot')}}
/* the small sun beside a wave's skull when that wave opens the gates (drawn in the skull's own place and scale) */
function kitWaveSun(c,t){const L=G.L;if(!L||!L.gates||!gateWave(G.wave+1))return;c.save();c.translate(22,-20);glow(c,0,0,18,DEAD?'255,60,40':'255,210,100',.8);
  c.strokeStyle=DEAD?'#ff6a5a':'#ffcf5a';c.lineWidth=2.4;c.lineCap='round';for(let i=0;i<8;i++){const a=i*TAU/8+t;c.beginPath();c.moveTo(Math.cos(a)*9,Math.sin(a)*9);c.lineTo(Math.cos(a)*14,Math.sin(a)*14);c.stroke()}
  ell(c,0,0,7,7);fs(c,DEAD?'#c8242a':'#ffcf5a',OUT,2);c.restore()}

/* ---------- the Magma spawn: what climbs out of the crater ----------
   a crusted lump of fire on stubby legs; dead world: the Ichor spawn, a black clot with bones in it */
ENEMIES.magma={name:'Magma spawn',trait:'Climbs out of the crater and runs for the road. What it hits starts to burn, and it bursts into burning ground when it dies.',hp:150,spd:44,dmg:12,rate:1.1,gold:10,armor:.1,lives:1,h:32*ES,r:12*ES,toll:1};
ZENEMIES.magma=Object.assign({},ENEMIES.magma,{name:'Ichor spawn',trait:"A clot of the mountain's black blood with bones stuck in it. It crawls out of the crater, sets alight what it hits and bursts into burning gore when it dies."});
function MAGMA_ART(c,a,k,t,P,D){const sw=Math.sin(a*2)*6,bob=Math.abs(Math.sin(a*2))*1.6,lunge=k>0?Math.sin(k*Math.PI):0,by=-21-bob,crust=D?'#2a0e12':'#3b2c2e',hot=D?['#8e1418','#ff3a3a','#ffb0a0']:['#e2551c','#ff9a2a','#ffe08a'];
  c.lineCap='round';for(const [x,s] of[[-6,sw],[6,-sw]]){line(c,x,-11-bob*.5,x+s*.7,-1,OUT,8);line(c,x,-11-bob*.5,x+s*.7,-1,crust,5.4);c.fillStyle=hot[0];ell(c,x+s*.7,-1.5,3,1.5);c.fill()}
  if(!NOGLOW)glow(c,0,by,24,D?'255,40,30':'255,140,40',.4+.15*Math.sin(t*6));
  c.beginPath();c.moveTo(-13,by+6);c.quadraticCurveTo(-16,by-8,-8,by-13);c.quadraticCurveTo(0,by-18,8,by-13);c.quadraticCurveTo(16,by-7,13,by+6);c.quadraticCurveTo(0,by+13,-13,by+6);c.closePath();fs(c,crust,OUT,2.4);
  c.beginPath();c.moveTo(-9,by-9);c.quadraticCurveTo(0,by-16+Math.sin(t*5)*1.5,9,by-9);c.quadraticCurveTo(0,by-4,-9,by-9);c.closePath();c.fillStyle=hot[1];c.fill();c.fillStyle=hot[2];ell(c,-1,by-10,4,1.6);c.fill();
  c.strokeStyle=hot[1];c.lineWidth=2;c.beginPath();c.moveTo(-10,by+2);c.lineTo(-5,by-2);c.lineTo(-7,by+5);c.moveTo(8,by+3);c.lineTo(4,by-1);c.lineTo(10,by-4);c.moveTo(-1,by+6);c.lineTo(1,by+1);c.stroke();
  c.fillStyle=hot[2];ell(c,3,by-3,2.6,1.4);c.fill();ell(c,8.5,by-4,2.2,1.3);c.fill();
  if(D){c.fillStyle=BONE;ell(c,-8,by+1,2.4,1.4);c.fill();line(c,9,by+6,13,by+1,BONE,1.6)}
  const ax=11+lunge*9,ay=by+2-lunge*3;ell(c,ax,ay,5.5,5);fs(c,crust,OUT,1.8);c.fillStyle=hot[1];ell(c,ax+1,ay-1,2.4,2);c.fill();
  if(!NOGLOW){const ph=(t*1.4)%1;c.fillStyle=hot[1];ell(c,-4,by+10+ph*10,1.6,2.2);c.fill()}}
ENEMY_ART.magma=sprArt('magma',false,MAGMA_ART);ZOMBIE_ART.magma=sprArt('magma',true,MAGMA_ART);NEW_ART.magma=MAGMA_ART;
/* it burns what it hits, and leaves fire where it falls */
{const h0=hurtTower;hurtTower=function(t,amt,src,kind){h0(t,amt,src,kind);if(src&&src.type==='magma'&&!t.dead&&!t.hero&&rand()<.35)igniteTower(t,1)}}
{const k0=kill;kill=function(e,reward){const was=e.dead;k0(e,reward);if(!was&&e.type==='magma'&&!G.demo)fx({k:'fire',x:e.x,y:e.y,r:36,life:2.2,tick:0})}}

/* ---------- the Sun obelisk's Eclipse ----------
   the sky dims, a black sun hangs over the obelisk and a line of light runs to each gate as it shuts;
   a small dark sun stays over the obelisk while the gates are shut */
{const t0=kitTop;kitTop=function(c,t){t0(c,t);const L=G.L;if(L&&L.gates&&KIT.eclipseT>0)eclipseTop(c,t,L)}}
function eclipseTop(c,t,L){const ob=G.towers.find(o=>o.type==='obelisk'&&!o.dead);if(!ob)return;const ss=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
  const e=20-KIT.eclipseT,top=ob.def.top[(ob.lvl||1)-1]||110,ox=ob.x,oy=ob.y-top-64,D=G.dead,big=ss(e/.35)*(1-ss((e-2.3)/.9)),end=Math.min(1,KIT.eclipseT),
    GOLD=D?'255,90,60':'255,214,120';
  c.save();
  if(big>0){c.fillStyle=`rgba(${D?'30,4,8':'28,16,6'},${.3*big})`;c.fillRect(VB.x,VB.y,VB.w,VB.h);glow(c,ob.x,ob.y-top*.55,150,GOLD,.55*big)}
  /* the light running out to each gate, and a ring where it shuts */
  if(e<1.9){const a=Math.min(1,e/.2)*(1-ss((e-1)/.9)),k=ss(e/.55),x0=ob.x,y0=ob.y-top*.8;c.globalCompositeOperation='lighter';c.lineCap='round';
    for(const g of L.gates)for(const [x,y] of[[g.ax,g.ay],[g.bx,g.by]]){const ex=x0+(x-x0)*k,ey=y0+(y-30-y0)*k;
      c.strokeStyle=`rgba(${GOLD},${.35*a})`;c.lineWidth=12*a+2;c.beginPath();c.moveTo(x0,y0);c.lineTo(ex,ey);c.stroke();
      c.strokeStyle=`rgba(255,250,225,${.8*a})`;c.lineWidth=3*a+.5;c.stroke();glow(c,ex,ey,34,GOLD,.9*a);
      if(k>=.98){c.strokeStyle=`rgba(${GOLD},${.8*a})`;c.lineWidth=3;const r=26+(e-.55)*60;ell(c,x,y-6,r,r*.45);c.stroke()}}
    c.globalCompositeOperation='source-over'}
  /* the black sun and its corona */
  const r=20+12*big,al=(.45+.55*big)*end;c.globalCompositeOperation='lighter';glow(c,ox,oy,r*3.2,GOLD,.5*al);
  for(let i=0;i<16;i++){const a=i*TAU/16+t*.25,l=r*(1.3+.35*Math.sin(t*3+i*1.7)+.4*big);c.strokeStyle=`rgba(${GOLD},${.55*al})`;c.lineWidth=2.2;c.beginPath();c.moveTo(ox+Math.cos(a)*r*1.02,oy+Math.sin(a)*r*1.02);c.lineTo(ox+Math.cos(a)*l,oy+Math.sin(a)*l);c.stroke()}
  ell(c,ox,oy,r*1.06,r*1.06);c.fillStyle=`rgba(${GOLD},${.9*al})`;c.fill();c.globalCompositeOperation='source-over';
  const mx=ox-r*2.2*(1-ss(e/.8));c.save();ell(c,ox,oy,r*1.1,r*1.1);c.clip();ell(c,mx,oy,r,r);c.fillStyle=D?`rgba(24,4,8,${end})`:`rgba(26,18,10,${end})`;c.fill();c.restore();
  ell(c,ox,oy,r,r);c.strokeStyle=`rgba(255,250,225,${.7*al})`;c.lineWidth=1.6;c.stroke();
  /* the diamond ring, the moment it closes */
  const dr=Math.max(0,1-Math.abs(e-.82)/.3);if(dr>0){c.globalCompositeOperation='lighter';glow(c,ox+r*.72,oy-r*.7,30*dr+10,'255,255,240',dr);c.globalCompositeOperation='source-over'}
  c.restore()}
