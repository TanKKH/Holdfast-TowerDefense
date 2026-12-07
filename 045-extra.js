/* ================= heroes ================= */
const HERO_OFF=72,P3={x:0,y:0};
const HERO_ART={
  warden(c,a,k,t){const bob=Math.abs(Math.sin(a))*1.4,sw=swing(k),cw=Math.sin(t*3)*2+(a?Math.sin(a)*2.5:0),s=Math.sin(a)*8;
    c.beginPath();c.moveTo(-7,-41);c.lineTo(5,-41);c.quadraticCurveTo(-4,-22,-9+cw,-5);c.quadraticCurveTo(-14+cw,-10,-19+cw*1.3,-7);c.quadraticCurveTo(-13,-26,-7,-41);c.closePath();fs(c,'#23498a');
    c.strokeStyle='#e2b84d';c.lineWidth=1.6;c.beginPath();c.moveTo(-9+cw,-5);c.quadraticCurveTo(-14+cw,-10,-19+cw*1.3,-7);c.stroke();
    for(const q of[[-4,s],[4,-s]]){line(c,q[0],-17,q[0]+q[1],-2,OUT,7.6);line(c,q[0],-17,q[0]+q[1],-2,'#8f9aae',5.2);rr(c,q[0]+q[1]-4,-4.5,9.5,5.5,2);fs(c,'#4a5266',OUT,1.3);ell(c,q[0]+q[1]*.5,-10,3,3);fs(c,'#dfe4ec',OUT,1.1)}
    c.translate(0,-bob);
    poly(c,[-8.5,-25,8.5,-25,10.5,-15,-10.5,-15]);fs(c,'#2f62ad');line(c,0,-24,0,-16,'#e2b84d',1.8);line(c,-5,-24,-6,-16,'rgba(0,0,40,.25)',1.2);line(c,5,-24,6,-16,'rgba(0,0,40,.25)',1.2);
    c.beginPath();c.moveTo(-9,-42);c.lineTo(9,-42);c.lineTo(8,-25);c.lineTo(-8,-25);c.closePath();fs(c,'#d3dae5');
    poly(c,[1,-42,9,-42,8,-25,1,-25]);c.fillStyle='rgba(40,50,95,.22)';c.fill();line(c,-5.5,-39.5,-6,-28.5,'rgba(255,255,255,.8)',1.6);
    rr(c,-8.5,-28,17,4,1.5);fs(c,'#7a4a22',OUT,1.2);rr(c,-2,-28.5,4,5,1);fs(c,'#e2b84d',OUT,1);
    poly(c,[0,-39.5,3.4,-35,0,-31,-3.4,-35]);fs(c,'#e2b84d',OUT,1);
    rr(c,-3.5,-46,7,5,1.5);fs(c,'#8f9aae',OUT,1.2);
    c.beginPath();c.arc(0,-50,7.2,Math.PI,0);c.lineTo(7.2,-45.5);c.quadraticCurveTo(0,-42.5,-7.2,-45.5);c.closePath();fs(c,'#d3dae5');
    c.beginPath();c.arc(0,-50,7.2,-Math.PI*.5,0);c.lineTo(7.2,-45.5);c.quadraticCurveTo(3,-43.5,0,-43.2);c.closePath();c.fillStyle='rgba(40,50,95,.2)';c.fill();
    rr(c,-.5,-51.2,8,2.8,1);c.fillStyle='#1b1020';c.fill();line(c,2,-47.5,2,-45,'#1b1020',1);line(c,4.5,-47.5,4.5,-45.2,'#1b1020',1);
    c.beginPath();c.moveTo(0,-57);c.quadraticCurveTo(-9,-67-cw*.4,-16+cw*.5,-55);c.quadraticCurveTo(-9,-59.5,-1,-55.5);c.closePath();fs(c,'#d1483b',OUT,1.4);
    ell(c,-9.5,-40,5.2,4.2);fs(c,'#eef1f6',OUT,1.4);ell(c,9.5,-40,5.2,4.2);fs(c,'#aeb6c6',OUT,1.4);
    c.save();c.translate(10,-38);c.rotate(.45-sw*2.3);line(c,0,0,0,11,OUT,6.4);line(c,0,0,0,11,'#8f9aae',4.2);ell(c,0,12,3.2,3.2);fs(c,'#c5ccd8',OUT,1.2);
      c.translate(0,12);c.rotate(.15+sw*3.4);line(c,0,4,0,-4,'#7a4a22',3.2);poly(c,[-2.7,-5,2.7,-5,1.7,-32,0,-36,-1.7,-32]);fs(c,'#f3f6fb',OUT,1.3);line(c,0,-7,0,-32,'rgba(110,130,165,.8)',1);rr(c,-6.5,-6.5,13,3.2,1.2);fs(c,'#e2b84d',OUT,1.2);ell(c,0,5,2.3,2.3);fs(c,'#e2b84d',OUT,1);c.restore();
    c.save();c.translate(-9,-31);c.beginPath();c.moveTo(-8,-10);c.lineTo(8,-10);c.lineTo(8,1);c.quadraticCurveTo(7,10,0,15);c.quadraticCurveTo(-7,10,-8,1);c.closePath();fs(c,'#2f62ad',OUT,2.2);
      c.beginPath();c.moveTo(-5,-7);c.lineTo(5,-7);c.lineTo(5,1);c.quadraticCurveTo(4,7.5,0,11);c.quadraticCurveTo(-4,7.5,-5,1);c.closePath();c.strokeStyle='#e2b84d';c.lineWidth=1.6;c.stroke();
      poly(c,[0,-5,1.6,-1.4,5.4,-1.2,2.5,1.4,3.4,5.2,0,3.2,-3.4,5.2,-2.5,1.4,-5.4,-1.2,-1.6,-1.4]);c.fillStyle='#ffe08a';c.fill();c.restore()},
  /* Hob: short and broad, a leather apron, a hod of stone and a mallet; in the long night the hod is a spade with a lantern and he is greyer */
  mason(c,a,k,t){const bob=Math.abs(Math.sin(a))*1.2,sw=swing(k),s=Math.sin(a)*7,D=DEAD,skin=D?'#b9b3a4':'#e8bd92',coat=D?'#3f3a44':'#6b4a2a';
    c.save();c.translate(-9,-30);c.rotate(-.35);if(D){line(c,0,4,0,-26,OUT,4.4);line(c,0,4,0,-26,'#5b3a22',2.6);poly(c,[-5,-26,5,-26,4,-38,0,-41,-4,-38]);fs(c,'#8f9aae',OUT,1.3);
        c.translate(-4,-12);c.rotate(Math.sin(t*2.2)*.15);line(c,0,0,0,7,OUT,1.8);glow(c,0,13,13,'255,190,90',.5+.2*Math.sin(t*7));rr(c,-4,7,8,11,2);fs(c,'#3a3540',OUT,1.3);rr(c,-2.5,9,5,7,1);c.fillStyle='#ffd27a';c.fill()}
      else{rr(c,-4,-4,8,24,2);fs(c,'#7a4a22',OUT,1.3);poly(c,[-10,-6,10,-6,8,-20,-8,-20]);fs(c,'#6b4a3a',OUT,1.4);for(const q of[[-5,-13,4,3],[2,-12,4.4,3.2],[-1,-17,3.6,2.6]]){ell(c,q[0],q[1],q[2],q[3]);fs(c,'#9aa3b2',OUT,1.1)}}c.restore();
    for(const q of[[-4.5,s],[4.5,-s]]){line(c,q[0],-15,q[0]+q[1],-2,OUT,7.4);line(c,q[0],-15,q[0]+q[1],-2,'#4a3a2e',5);rr(c,q[0]+q[1]-4.5,-4.5,10,5.5,2);fs(c,'#2f2420',OUT,1.3)}
    c.translate(0,-bob);
    rr(c,-10.5,-34,21,21,5);fs(c,coat);
    c.beginPath();c.moveTo(-7,-33);c.lineTo(7,-33);c.lineTo(9,-14);c.quadraticCurveTo(0,-11,-9,-14);c.closePath();fs(c,D?'#5a5058':'#8c6a44',OUT,1.3);rr(c,-4,-24,8,5,1);c.fillStyle='rgba(0,0,0,.18)';c.fill();line(c,-7,-33,-9,-38,'#3b2a22',1.6);line(c,7,-33,9,-38,'#3b2a22',1.6);
    rr(c,-10.5,-20,21,3.6,1.5);fs(c,'#3b2a22',OUT,1.1);rr(c,-2,-20.5,4,4.6,1);fs(c,'#e2b84d',OUT,1);
    line(c,-9,-30,-13,-21,OUT,6.4);line(c,-9,-30,-13,-21,coat,4.2);ell(c,-13.5,-19.5,3.2,3.2);fs(c,skin,OUT,1.2);
    ell(c,0,-40,7.2,7);fs(c,skin,OUT,1.5);
    c.beginPath();c.moveTo(-7,-40);c.quadraticCurveTo(-8,-28,0,-26);c.quadraticCurveTo(8,-28,7,-40);c.quadraticCurveTo(0,-36,-7,-40);c.closePath();fs(c,D?'#7a7470':'#9a8a72',OUT,1.3);
    c.fillStyle='#1b1020';ell(c,3,-42,1,1.2);c.fill();ell(c,-2.5,-42,1,1.2);c.fill();if(D){c.fillStyle='#8fe0ff';ell(c,3,-42,.8,.9);c.fill();ell(c,-2.5,-42,.8,.9);c.fill()}
    c.beginPath();c.moveTo(-8.5,-44);c.quadraticCurveTo(-9,-51,0,-51.5);c.quadraticCurveTo(9,-51,8.5,-44);c.lineTo(10.5,-43.5);c.lineTo(-8.5,-43);c.closePath();fs(c,'#3b2a22',OUT,1.4);
    c.save();c.translate(9,-30);c.rotate(.7-sw*2.4);line(c,0,0,0,10,OUT,6.2);line(c,0,0,0,10,coat,4);ell(c,0,11,3.3,3.3);fs(c,skin,OUT,1.2);
      c.translate(0,11);c.rotate(.2+sw*2.6);line(c,0,3,0,-22,OUT,4.4);line(c,0,3,0,-22,'#7a4a22',2.6);rr(c,-7,-30,14,9,2);fs(c,D?'#4a4450':'#5b4a3a',OUT,1.5);line(c,-5,-25.5,5,-25.5,'rgba(255,255,255,.18)',1.2);c.restore()},
  hunter(c,a,k,t){const bob=Math.abs(Math.sin(a))*1.4,cw=Math.sin(t*3)*1.6+(a?Math.sin(a)*2.5:0),s=Math.sin(a)*8,rel=k>.45,pull=k>0&&!rel?Math.min(1,k*2.4)*8:0;
    c.beginPath();c.moveTo(-6,-42);c.lineTo(5,-42);c.quadraticCurveTo(-2,-24,-7+cw,-9);c.lineTo(-16+cw*1.3,-13);c.quadraticCurveTo(-12,-28,-6,-42);c.closePath();fs(c,'#2c5637');
    c.save();c.translate(-7,-36);c.rotate(-.5);rr(c,-3,-9,6,15,2);fs(c,'#7a4a22',OUT,1.3);for(const x of[-1.6,.4,2.2]){line(c,x,-9,x-.4,-14.5,'#e9e2cf',1.3);line(c,x-.4,-14.5,x-1.8,-12.5,'#d1483b',1.2)}c.restore();
    for(const q of[[-3.5,s],[3.5,-s]]){line(c,q[0],-18,q[0]+q[1],-2,OUT,6.6);line(c,q[0],-18,q[0]+q[1],-2,'#5b4630',4.4);rr(c,q[0]+q[1]-3.5,-6,8.5,6.5,2);fs(c,'#3d2c1c',OUT,1.2)}
    c.translate(0,-bob);
    poly(c,[-7,-42,7,-42,8.5,-17,-8.5,-17]);fs(c,'#3f7a48');poly(c,[1,-42,7,-42,8.5,-17,1,-17]);c.fillStyle='rgba(0,30,20,.22)';c.fill();
    line(c,-6,-41,6,-28,'#7a4a22',2.6);rr(c,-8.5,-28,17,3.8,1.5);fs(c,'#7a4a22',OUT,1.2);rr(c,-1.8,-28.4,3.6,4.6,1);fs(c,'#cfd6e0',OUT,1);
    c.strokeStyle='rgba(0,30,20,.3)';c.lineWidth=1.2;c.beginPath();c.moveTo(-8.5,-17);c.lineTo(-6,-20);c.lineTo(-3,-17);c.lineTo(0,-20);c.lineTo(3,-17);c.lineTo(6,-20);c.lineTo(8.5,-17);c.stroke();
    ell(c,1,-48,5.6,6);fs(c,'#e8bd92',OUT,1.4);c.fillStyle='#6b4526';c.beginPath();c.moveTo(4,-44);c.quadraticCurveTo(7,-43,6,-46);c.fill();
    c.beginPath();c.moveTo(-6.5,-42.5);c.quadraticCurveTo(-10,-57,1,-58);c.quadraticCurveTo(8,-57,7.5,-50);c.quadraticCurveTo(2,-54,-1,-47);c.quadraticCurveTo(-2,-44,-6.5,-42.5);c.closePath();fs(c,'#2c5637',OUT,1.5);
    c.fillStyle='#1b1020';ell(c,4.2,-48.4,.9,1.2);c.fill();line(c,2.4,-50.6,5.6,-50.2,'#6b4526',1.2);
    c.save();c.translate(3,-37);line(c,0,0,10,-1,OUT,5.6);line(c,0,0,10,-1,'#3f7a48',3.6);rr(c,6,-3.2,5,4.6,1.5);fs(c,'#7a4a22',OUT,1);
      c.translate(11,-1);c.lineCap='round';c.strokeStyle=OUT;c.lineWidth=4.6;c.beginPath();c.arc(-9,0,19,-.95,.95);c.stroke();c.strokeStyle='#9a6a38';c.lineWidth=2.6;c.stroke();
      const tx=-9+19*Math.cos(.95),ty=19*Math.sin(.95);c.strokeStyle='#f4f0e4';c.lineWidth=1;c.beginPath();c.moveTo(tx,-ty);c.lineTo(tx-pull,0);c.lineTo(tx,ty);c.stroke();
      if(!rel){line(c,tx-pull-1,0,tx-pull+19,0,'#e9e2cf',1.5);poly(c,[tx-pull+19,-2,tx-pull+24,0,tx-pull+19,2]);c.fillStyle='#dfe5ee';c.fill();line(c,tx-pull-1,0,tx-pull-9+pull*.4,2,OUT,4.6);line(c,tx-pull-1,0,tx-pull-9+pull*.4,2,'#3f7a48',2.8)}c.restore()},
  witch(c,a,k,t){const fl=Math.sin(t*2.4)*2,cw=Math.sin(t*3)*2+(a?Math.sin(a)*2:0),sw=swing(k);
    c.translate(0,-4+fl*.6);
    line(c,11,3,13,-52,OUT,4.6);line(c,11,3,13,-52,'#5b3a22',2.6);glow(c,13,-58,14+sw*14,'255,150,50',Math.min(1,.65+sw*.35));poly(c,[13,-66,17.5,-58,13,-50,8.5,-58]);fs(c,'#ffb23a',OUT,1.3);poly(c,[13,-66,13,-50,8.5,-58]);c.fillStyle='rgba(255,255,255,.4)';c.fill();
    c.beginPath();c.moveTo(-6,-42);c.lineTo(6,-42);c.quadraticCurveTo(9,-20,12+cw*.5,-1);c.quadraticCurveTo(6,3,0,-1);c.quadraticCurveTo(-6,3,-12+cw,-1);c.quadraticCurveTo(-9,-20,-6,-42);c.closePath();fs(c,'#7a2334');
    c.beginPath();c.moveTo(1,-42);c.lineTo(6,-42);c.quadraticCurveTo(9,-20,12+cw*.5,-1);c.quadraticCurveTo(6,3,1,-.6);c.closePath();c.fillStyle='rgba(30,0,30,.25)';c.fill();
    c.strokeStyle='#e2b84d';c.lineWidth=1.8;c.lineCap='round';c.beginPath();c.moveTo(-11+cw,-3);c.quadraticCurveTo(-6,1,0,-3);c.quadraticCurveTo(6,1,11+cw*.5,-3);c.stroke();line(c,0,-28,0,-4,'rgba(226,184,77,.6)',1.4);
    rr(c,-7,-30,14,4,1.5);fs(c,'#e2b84d',OUT,1.2);ell(c,0,-28,2,2);fs(c,'#ff7a2e',OUT,1);
    c.save();c.translate(-6,-38);c.rotate(.95-sw*1.7);poly(c,[-3,0,3,0,5.5,13,-5.5,13]);fs(c,'#8f2c40',OUT,1.4);ell(c,0,15,2.7,2.7);fs(c,'#e8bd92',OUT,1.1);if(sw>0)glow(c,0,18,11,'255,160,60',sw);c.restore();
    c.beginPath();c.moveTo(-5,-45);c.quadraticCurveTo(-12,-37,-9+cw*.5,-27);c.quadraticCurveTo(-5,-31,-2,-38);c.closePath();fs(c,'#e8743a',OUT,1.3);
    ell(c,1,-48,5.6,6);fs(c,'#e8bd92',OUT,1.4);c.fillStyle='#1b1020';ell(c,3.9,-48,.9,1.2);c.fill();line(c,2.4,-45,5,-45.4,'#b0503a',1.1);
    ell(c,0,-53,12.5,3.6);fs(c,'#4a1826',OUT,1.6);c.beginPath();c.moveTo(-7,-54);c.quadraticCurveTo(-3,-66,-10+cw*.5,-75);c.quadraticCurveTo(4,-69,7,-54);c.closePath();fs(c,'#7a2334',OUT,1.6);line(c,-6.6,-56.6,6.6,-56.6,'#e2b84d',2.6)}
};
/* the hero's skill as it is called in the world being shown */
const HSK=D=>DEAD&&D.dskill?D.dskill:D.skill;
function heroPortrait(kind,size){const cv2=document.createElement('canvas'),k=2;cv2.width=cv2.height=size*k;const c=cv2.getContext('2d'),s=size/(kind==='witch'?84:72);c.setTransform(k*s,0,0,k*s,size*k*.5,size*k*.95);HERO_ART[kind](c,.7,0,1);return cv2}
/* a hero who fights from range starts beside the road, out of arm's reach of whoever walks past */
function heroStart(L,ranged,o){const p=L.P[0],d0=p.len*(L.forkD?.2:.64);pathAt(p,d0,o);if(!ranged)return o;const q=P3;let best=-1;
  for(const along of[0,45,-45,90,-90]){pathAt(p,d0+along,q);for(const s of[1,-1]){const x=q.x-q.ty*HERO_OFF*s,y=q.y+q.tx*HERO_OFF*s;if(x<40||x>FW-40||y<96||y>FH-70)continue;let sc=1e9;for(const pl of L.plots)sc=Math.min(sc,d2(pl[0],pl[1],x,y));
      for(const r of L.P)for(let i=0;i<r.pts.length;i+=2){const d=d2(r.pts[i][0],r.pts[i][1],x,y);if(d<60*60)sc=Math.min(sc,d*.05)}sc=Math.min(sc,85*85);if(sc>best){best=sc;o.x=x;o.y=y}}}return o}
function makeHero(L,kind){const D=HEROES[kind];heroStart(L,false,TMP);const hp=Math.round(D.hp*(1+.3*perk('h1')));
  return{hero:true,kind,type:'hero',def:D,lvl:1,br:null,x:TMP.x,y:TMP.y,tx:TMP.x,ty:TMP.y,hp,maxHp:hp,dead:false,downT:0,buildT:1,ward:0,lastHit:-99,
    slots:new Array(D.block+perk('h3')).fill(null),plot:{anchors:anchorsFor(L,TMP.x,TMP.y)},moving:false,cd:0,atkT:0,walk:0,face:-1,shakeT:0,shots:0,skillCd:5}}
/* the nearest point of any road to (x,y) on the field, if one is within m */
function roadPoint(x,y,m){let best=null,bd=m*m;for(const p of G.L.P){const a=p.pts;for(let i=0;i<a.length;i++){const q=a[i];if(q[0]<24||q[0]>FW-24||q[1]<64||q[1]>FH-34)continue;const d=d2(q[0],q[1],x,y);if(d<bd){bd=d;best=q}}}return best?{x:best[0],y:best[1]}:null}
function heroMove(x,y,quiet){const h=G.hero;if(!h||h.dead)return false;if(!quiet){const r=roadPoint(x,y,90);if(!r){SFX.deny();fx({k:'ring',x,y,r0:6,r1:24,life:.35,col:'255,120,110',lw:3});text('Heroes keep to the road',x,y-14,'#ff9b8c',16);return false}x=r.x;y=r.y}h.tx=clamp(x,30,FW-30);h.ty=clamp(y,70,FH-40);h.moving=true;releaseFrom(h);if(!quiet){h.work=null;SFX.click();fx({k:'ring',x:h.tx,y:h.ty,r0:26,r1:6,life:.4,col:'140,200,255',lw:4})}return true}
/* Hob at work: beside a tower he mends it while nobody is on him and puts its fire out; when it is whole he walks to the most hurt tower within 120.
   In the long night he digs instead */
function masonWork(h,dt){const D=h.def;if(G.dead){masonDig(h,dt);return}
  let t=h.work;if(!t||t.dead||(t.hp>=t.maxHp&&t.burnT<=0)){t=null;let bd=120*120;for(const o of G.towers){if(o.dead||o.buildT<1||o.type==='gate'||(o.hp>=o.maxHp*.98&&o.burnT<=0))continue;const d=d2(o.x,o.y,h.x,h.y);if(d<bd){bd=d;t=o}}
    if(t&&d2(t.x,t.y,h.x,h.y)>MASON_R*MASON_R){const q=masonSpot(t);heroMove(q.x,q.y,true);h.work=t;return}}
  h.work=t;if(!t||d2(t.x,t.y,h.x,h.y)>MASON_R*MASON_R)return;
  if(G.time-h.lastHit<1||h.slots.some(e=>e&&!e.dead&&e.state==='attack'))return;
  if(t.burnT>0){t.burnT=0;t.burnN=0;text('Put out',t.x,t.y-t.def.top[t.lvl-1]-8,'#dfe5ee',15)}
  t.scafT=.4;h.face=t.x>=h.x?1:-1;if(t.hp<t.maxHp){t.hp=Math.min(t.maxHp,t.hp+t.maxHp*D.mend*dt);h.hamT=(h.hamT||0)-dt;if(h.hamT<=0){h.hamT=.5;h.atkT=.34;masonSnd('tap',h.x);part(t.x+rand(-18,18),t.y-rand(8,t.def.top[t.lvl-1]*.7),rand(-40,40),rand(-80,-30),.3,3.5,'#ffe08a','star')}
    if(t.hp>=t.maxHp){fx({k:'ring',x:t.x,y:t.y-4,r0:8,r1:54,life:.45,col:'150,240,130',lw:4});healSpark(t,6);SFX.upgrade()}}}
const MASON_R=110;
function masonSpot(t){const r=roadPoint(t.x,t.y,MASON_R-6);if(r)return r;let best=null,bs=-1;for(let i=0;i<8;i++){const g=i*TAU/8,x=t.x+Math.cos(g)*36,y=t.y+Math.sin(g)*22;if(x<30||x>FW-30||y<70||y>FH-40)continue;const s=roadNear(G.L,x,y).d;if(s>bs){bs=s;best={x,y}}}return best||{x:t.x+36,y:t.y}}
/* the Gravedigger: ten seconds beside a grave and the tower that fell there stands again, at its first level */
function masonDig(h,dt){let p=null;for(const q of G.plots){if(q.tower||!q.grave||!q.grave.type)continue;if(d2(q.x,q.y,h.x,h.y)<MASON_R*MASON_R){p=q;break}}
  if(!p){h.digT=0;return}if(G.time-h.lastHit<1)return;h.digT=(h.digT||0)+dt;h.face=p.x>=h.x?1:-1;if(h.hamT===undefined||(h.hamT-=dt)<=0){h.hamT=.7;h.atkT=.34;masonSnd('tap',h.x)}if(rand()<dt*6)part(p.x+rand(-10,10),p.y+rand(-4,4),rand(-40,40),rand(-90,-40),rand(.4,.7),rand(3,5),pick(['#2b2228','#3a2c22']),'chunk');
  if(h.digT>=10){h.digT=0;const ty=p.grave.type,t=buildTower(p,ty,true);t.spent=TOWERS[ty].cost[0];G.stats.built++;masonSnd('build',t.x);text('Raised again',t.x,t.y-t.def.top[0]-8,'#ffe08a',18)}}
function heroDown(h){if(h.troop){h.dead=true;h.hp=0;h.downT=h.def.respawn;h.moving=false;h.hunt=null;releaseFrom(h);SFX.tdie(h);DIE.troop(h);for(let i=0;i<3;i++)part(h.x+rand(-8,8),h.y-rand(0,20),rand(-40,40),rand(-60,-10),rand(.4,.8),rand(4,7),'rgba(200,210,230,.6)','smoke');return}
  h.dead=true;h.hp=0;h.downT=h.def.respawn*(perk('h3')?.5:1);h.moving=false;releaseFrom(h);SFX.hdie(h);text(h.def.short+' falls',h.x,h.y-70,'#ff9b8c',19);
  for(let i=0;i<12;i++)part(h.x+rand(-10,10),h.y-rand(0,30),rand(-50,50),rand(-70,-10),rand(.5,1),rand(6,11),'rgba(200,210,230,.7)','smoke')}
function heroSkill(){const h=G.hero;if(!h||h.dead||h.skillCd>0||G.paused||G.over)return false;const D=h.def,pw=1+.3*perk('h2');
  if(h.kind==='mason'){let n=0;
    if(G.dead){for(const p of G.plots){if(p.grave&&!p.tower&&p.grave.n>0&&d2(p.x,p.y,h.x,h.y)<200*200){p.grave.n=0;n++}}const cs=G.corpses;for(let i=cs.length-1;i>=0;i--){const o=cs[i];if(o.boss||d2(o.x,o.y,h.x,h.y)>200*200)continue;cs.splice(i,1);Gore.ash(o.x,o.y+2,12);n++}
      for(const t of G.towers)if(!t.dead&&d2(t.x,t.y,h.x,h.y)<160*160){t.ward=Math.max(t.ward,3);n++}if(!n){SFX.deny();return false}SFX.chime(0);SFX.oath();fx({k:'ring',x:h.x,y:h.y,r0:14,r1:200,life:.7,col:'255,236,190',lw:7})}
    else{for(const t of G.towers){if(t.dead||t.buildT<1||t.type==='gate'||d2(t.x,t.y,h.x,h.y)>160*160)continue;n++;t.hp=Math.min(t.maxHp,t.hp+t.maxHp*.35);t.ward=Math.max(t.ward,3);t.burnT=0;t.burnN=0;t.scafT=1.2;healSpark(t,10);fx({k:'ring',x:t.x,y:t.y-4,r0:8,r1:60,life:.6,col:'255,230,140',lw:5})}
      if(!n){SFX.deny();return false}SFX.build();SFX.oath();G.shake=Math.max(G.shake,.25);fx({k:'ring',x:h.x,y:h.y,r0:14,r1:160,life:.6,col:'255,224,138',lw:6})}}
  else
  if(h.kind==='warden'){h.ward=6;G.shake=Math.max(G.shake,.4);SFX.boom();SFX.clang();fx({k:'ring',x:h.x,y:h.y,r0:14,r1:120,life:.5,col:'255,224,138',lw:7});fx({k:'ring',x:h.x,y:h.y,r0:6,r1:90,life:.4,col:'255,255,255',lw:3});
    for(const e of G.enemies){if(e.dead||e.def.fly)continue;if(d2(e.x,e.y,h.x,h.y)<115*115){e.stunT=Math.max(e.stunT,e.def.boss?1:2.5);e.frozen=false;hurt(e,50*G.L.hpMul*pw,'true')}}}
  else if(h.kind==='hunter'){const list=G.enemies.filter(e=>!e.dead&&d2(e.x,e.y,h.x,h.y)<300*300).sort((a,b)=>(a.path.len-a.d)-(b.path.len-b.d)).slice(0,10);if(!list.length){SFX.deny();return false}SFX.arrow();
    list.forEach((tg,i)=>{const x0=h.x+h.face*16,y0=h.y-44;G.projs.push({k:'arrow',x0,y0,x1:tg.x,y1:aimY(tg),tgt:tg,dmg:D.dmg*3*pw,crit:true,quiet:true,burn:false,t:-i*.07,dur:clamp(Math.hypot(tg.x-h.x,tg.y-h.y)/700,.1,.45),h:16,x:x0,y:y0,px:x0,py:y0})})}
  else{const tg=findTarget(h.x,h.y,340,true,true);if(!tg){SFX.deny();return false}const x=tg.x,y=tg.y;G.projs.push({k:'meteor',x0:x+190,y0:y-560,x1:x,y1:y,dmg:110*G.L.hpMul*pw,t:0,dur:.42,h:0,x:x+190,y:y-560,px:x+190,py:y-560});fx({k:'fire',x,y,r:82,life:6.4,tick:.45})}
  h.skillCd=HSK(D).cd*(1-.25*perk('h5'));h.atkT=.34;text(HSK(D).name,h.x,h.y-h.def.top[0]-30,'#ffe08a',21);return true}
function updHero(h,dt){const D=h.def;if(h.skillCd>0)h.skillCd=Math.max(0,h.skillCd-dt);
  if(h.dead){h.downT-=dt;if(h.downT<=0){h.dead=false;h.hp=h.maxHp;h.x=h.tx;h.y=h.ty;h.plot.anchors=anchorsFor(G.L,h.x,h.y);fx({k:'ring',x:h.x,y:h.y,r0:8,r1:60,life:.6,col:'140,200,255',lw:5});SFX.upgrade()}return}
  if(h.ward>0)h.ward-=dt;if(h.atkT>0)h.atkT-=dt;if(h.shakeT>0)h.shakeT-=dt;if(h.stunT>0){h.stunT-=dt;return}
  if(h.moving){const dx=h.tx-h.x,dy=h.ty-h.y,l=Math.hypot(dx,dy),gal=l>240&&(FW>W||FH>H),s=D.speed*dt*(gal?2:1);if(gal&&rand()<dt*24)part(h.x+rand(-10,10),h.y,rand(-30,30),rand(-30,-8),rand(.3,.6),rand(5,9),DEAD?'rgba(80,40,40,.5)':'rgba(210,190,150,.6)','smoke');h.walk+=s*.2;if(Math.abs(dx)>2)h.face=dx>0?1:-1;
    if(l<=s){h.x=h.tx;h.y=h.ty;h.moving=false;h.plot.anchors=anchorsFor(G.L,h.x,h.y)}else{h.x+=dx/l*s;h.y+=dy/l*s}return}
  if(G.time-h.lastHit>3&&h.hp<h.maxHp)h.hp=Math.min(h.maxHp,h.hp+h.maxHp*.06*dt);
  if(h.kind==='mason')masonWork(h,dt);
  h.cd-=dt*(1+drumAt(h.x,h.y,'haste'));if(h.cd>0)return;const dmg=D.dmg*(1+.3*perk('h2'))*(1+drumAt(h.x,h.y,'hero'));
  if(D.range){const tg=findTarget(h.x,h.y,D.range,true,true,0,null,h);if(!tg){h.cd=.1;return}h.cd=D.rate;h.atkT=.34;h.face=tg.x>=h.x?1:-1;const dist=Math.hypot(tg.x-h.x,tg.y-h.y);
    if(h.kind==='hunter'){h.shots++;const crit=h.shots%5===0,x0=h.x+h.face*16,y0=h.y-44;G.projs.push({k:'arrow',x0,y0,x1:tg.x,y1:aimY(tg),tgt:tg,dmg:crit?dmg*3:dmg,crit,burn:false,t:0,dur:clamp(dist/620,.1,.45),h:10,x:x0,y:y0,px:x0,py:y0});SFX.hatk(h)}
    else{const x0=h.x+h.face*15,y0=h.y-68,y1=tg.y-(tg.def.fly?46:4);G.projs.push({k:'fball',x0,y0,x1:tg.x,y1,dmg,r:D.splash,t:0,dur:clamp(dist/340,.25,.7),h:24,x:x0,y:y0,px:x0,py:y0});SFX.hatk(h)}return}
  let tg=null;for(const e of h.slots)if(e&&!e.dead&&e.state==='attack'){tg=e;break}
  if(!tg){let bd=56*56;for(const e of G.enemies){if(e.dead||e.def.fly)continue;const d=d2(e.x,e.y,h.x,h.y);if(d<bd){bd=d;tg=e}}}
  if(tg){h.cd=D.rate;h.atkT=.3;h.face=tg.x>=h.x?1:-1;hurt(tg,dmg,'phys');part(tg.x,aimY(tg),rand(-30,30),rand(-60,-20),.25,4,'#fff','star');SFX.hatk(h)}else h.cd=.1
}
function renderHero(c,h){c.save();if(G.heroSel){c.strokeStyle='rgba(140,200,255,.95)';c.lineWidth=2.5;c.setLineDash([6,5]);c.lineDashOffset=-G.time*16;ell(c,h.x,h.y+1,24,11);c.stroke();c.setLineDash([]);
    if(h.def.range){c.strokeStyle='rgba(140,200,255,.5)';c.setLineDash([9,7]);c.beginPath();c.arc(h.x,h.y,h.def.range,0,TAU);c.stroke();c.setLineDash([])}}
  c.fillStyle='rgba(20,20,45,.28)';ell(c,h.x,h.y+1,14,6);c.fill();c.translate(h.x+(h.shakeT>0?Math.sin(G.time*95)*1.6:0),h.y);c.translate(0,h.moving?0:Math.sin(G.time*2.6)*.9);c.scale(h.face*1.12,1.12*(h.moving?1:1+Math.sin(G.time*2.6)*.012));
  HERO_ART[h.kind](c,h.moving?h.walk:0,h.atkT>0?1-h.atkT/.34:0,G.time);c.restore();
  if(h.ward>0){c.strokeStyle=`rgba(255,240,180,${Math.min(1,h.ward)*.7})`;c.lineWidth=2;ell(c,h.x,h.y-32,26,40);c.stroke()}}
function heroAt(x,y){const h=G.hero;return h&&!h.dead&&Math.abs(x-h.x)<24*Math.min(UIZ,1.4)&&y>h.y-78&&y<h.y+12}

/* ================= things on the map you can tap: the road's easter eggs =================
   No labels, no countdowns: each shows it is ready by moving and goes quiet while it rests.
   SPOT[kind]: cool (seconds), stand (drawn in depth order with towers and enemies; otherwise painted on the ground), h and r (the tap area),
   lit (the pool of light it throws in the dark while ready), use(s) -> false when there was nothing to do, idle(s,dt) while ready, draw(c,s,t) at the origin.
   The hollowed world has something else in each place: ddraw(c,s,t) is its picture, dtop(c,s,t) the parts that burn, drawn over the darkness */
const spotReady=s=>s.cd<=0,spotU=s=>1-Math.max(0,s.cd)/SPOT[s.kind].cool;   /* u: how far the rest has gone, 0 just used, 1 ready */
function spotNear(s,range,n,air){const out=[];for(const e of G.enemies){if(e.dead||(e.def.fly&&!air))continue;const d=d2(e.x,e.y,s.x,s.y);if(d<range*range)out.push([d,e])}out.sort((a,b)=>a[0]-b[0]);return out.slice(0,n).map(q=>q[1])}
/* a few small shots at the enemies nearest the thing; returns how many it fired */
function spotShots(s,top,range,n,dmg,col,glow,o){const es=spotNear(s,range,n,o&&o.air);es.forEach((e,i)=>{const x0=s.x,y0=s.y-top;G.projs.push({k:'pellet',x0,y0,x1:e.x,y1:aimY(e),tgt:e,dmg:dmg*eggK(),col,glow,trail:o&&o.trail,r:o&&o.r||3,slow:o&&o.slow||0,slowT:o&&o.slowT||1.5,t:-i*.08,dur:clamp(Math.hypot(e.x-x0,aimY(e)-y0)/420,.15,.5),h:o&&o.h!=null?o.h:18,x:x0,y:y0,px:x0,py:y0})});return es.length}
const sbone=(c,x0,y0,x1,y1,w)=>{line(c,x0,y0,x1,y1,OUT,w+2.2);line(c,x0,y0,x1,y1,BONE,w)};
const spark=(c,x,y,s,col)=>{c.fillStyle=col;poly(c,[x,y-s,x+s*.3,y-s*.3,x+s,y,x+s*.3,y+s*.3,x,y+s,x-s*.3,y+s*.3,x-s,y,x-s*.3,y-s*.3]);c.fill()};
function heartPath(c,x,y,s){c.beginPath();c.moveTo(x,y+s*1.05);c.bezierCurveTo(x-s*1.7,y-s*.1,x-s*.9,y-s*1.35,x,y-s*.45);c.bezierCurveTo(x+s*.9,y-s*1.35,x+s*1.7,y-s*.1,x,y+s*1.05);c.closePath()}
/* a corpse candle: a small cold flame that leans and flickers */
function wispFlame(c,x,y,s,rgb,t){const f=Math.sin(t*9+x)*.2,h=s*(2+.35*Math.sin(t*13+x*2));glow(c,x,y-s*.7,s*3.6,rgb,.8);c.beginPath();c.moveTo(x-s*.7,y);c.quadraticCurveTo(x-s*.95,y-h*.5,x+f*s*3,y-h);c.quadraticCurveTo(x+s*.95,y-h*.5,x+s*.7,y);c.quadraticCurveTo(x,y+s*.7,x-s*.7,y);c.closePath();c.fillStyle=`rgba(${rgb},.9)`;c.fill();c.fillStyle='rgba(255,255,255,.85)';ell(c,x,y-s*.3,s*.32,s*.55);c.fill()}
const SPOT={
  /* Greenwood Vale: wisp blooms loose their light as star bolts; the hive sends its bees after the nearest four.
     Hangman's Vale: watchers grow on the graves and open an eye; flies come out of the gibbet */
  flower:{cool:20,stand:true,h:52,r:32,lit:92,
    use(s){const d=G.dead;if(!spotShots(s,d?45:58,160,6,18,d?'#ff5a4a':'#f4fdff',d?'255,60,40':'150,220,255',{slow:.3,r:3.2,air:true,trail:d?'#ff9b8c':'#bfefff'}))return false;s.act=.6;SFX.zap();if(d)SFX.squelch();else SFX.chime(2);
      fx({k:'ring',x:s.x,y:s.y-(d?45:58),r0:4,r1:36,life:.35,col:d?'255,70,50':'170,230,255',lw:3});return true},
    idle(s,dt){if(rand()<dt*2.2)part(s.x+rand(-12,12),s.y-rand(30,58),rand(-6,6),rand(-26,-12),rand(.6,1),rand(1.6,2.6),G.dead?'#ff7a5a':'#dff6ff','star')},
    /* a spiral stem, five glass petals that open as its light comes back, and the light: a small bright thing over the cup with three sparks circling it */
    draw(c,s,t){const rd=spotReady(s),u=spotU(s),fl=s.act>0?s.act/.6:0,op=rd?1:Math.max(fl,Math.max(0,(u-.7)/.3)*.85),sway=Math.sin(t*1.8+s.x)*(rd?.09:.04),orb=rd?1:u*u*.85;
      shadow(c,13,4,1);c.lineCap='round';
      for(const sg of[-1,1]){c.beginPath();c.moveTo(sg*2,-3);c.quadraticCurveTo(sg*17,-6,sg*14,-17);c.quadraticCurveTo(sg*12,-22,sg*9,-18);c.strokeStyle=OUT;c.lineWidth=4.2;c.stroke();c.strokeStyle='#3fae8f';c.lineWidth=2.2;c.stroke();
        c.save();c.translate(sg*8,-6);c.rotate(sg*.45);ell(c,0,0,8,3.4);fs(c,'#2f9c8a',OUT,1.5);c.fillStyle='rgba(190,255,235,.55)';ell(c,-1,-.8,4.6,1.1);c.fill();c.restore()}
      c.save();c.rotate(sway);c.lineCap='round';
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-8,-11,8,-21,0,-33);c.strokeStyle=OUT;c.lineWidth=5.4;c.stroke();c.strokeStyle='#3fae8f';c.lineWidth=3.2;c.stroke();
      c.translate(0,-33);if(rd||fl>0)glow(c,0,-9,22+fl*14,'150,120,255',.28+fl*.5);
      for(const i of[0,4,1,3,2]){c.save();c.rotate((i-2)*(.13+op*.42));c.beginPath();c.moveTo(0,1);c.quadraticCurveTo(-6,-8,0,-18);c.quadraticCurveTo(6,-8,0,1);c.closePath();const g=c.createLinearGradient(0,0,0,-18);g.addColorStop(0,'#6c4be0');g.addColorStop(.6,'#a98cff');g.addColorStop(1,'#9ff3ff');fs(c,g,OUT,1.4);line(c,0,-3,0,-13,'rgba(255,255,255,.5)',1);c.restore()}
      ell(c,0,1,4.4,3.2);fs(c,'#2f9c8a',OUT,1.4);
      const oy=-25-(rd?Math.sin(t*2.6+s.x)*2.5:0);
      if(orb>.06){glow(c,0,oy,(11+3*Math.sin(t*4))*orb+3,'170,235,255',.45+.45*orb);c.fillStyle='#f4fdff';ell(c,0,oy,4.4*orb,4.4*orb);c.fill();c.strokeStyle='rgba(150,220,255,.9)';c.lineWidth=1.2;ell(c,0,oy,5.8*orb,5.8*orb);c.stroke()}
      if(rd)for(let i=0;i<3;i++){const a=t*2.4+i*TAU/3;spark(c,Math.cos(a)*13,oy+Math.sin(a)*5,2.2+.8*Math.sin(t*5+i),'#fff7c0')}
      else{for(let i=0;i<3;i++){const ph=(t*.45+i/3)%1,a=i*2.1+t*.3,q=20*(1-ph);c.globalAlpha=ph*.9;c.fillStyle='#bfefff';ell(c,Math.cos(a)*q,oy+Math.sin(a)*q*.6,1.5,1.5);c.fill()}c.globalAlpha=1}
      c.restore()},
    /* a stalk of vertebrae out of a grave, six bone claws, and inside them one eye that opens when it is ready and looks about */
    ddraw(c,s,t){const rd=spotReady(s),u=spotU(s),fl=s.act>0?s.act/.6:0,op=rd?1:Math.max(fl,Math.max(0,(u-.85)/.15)*.4),sway=Math.sin(t*1.4+s.x)*.06;
      c.fillStyle='rgba(20,10,14,.45)';ell(c,0,2,18,6);c.fill();ell(c,0,0,15,5.5);fs(c,'#2b2228',OUT,1.5);sbone(c,-11,0,-5,-2,1.8);ell(c,9,-1,2.6,2);fs(c,BONE2,OUT,1);
      c.save();c.rotate(sway);for(let i=0;i<5;i++){ell(c,Math.sin(i*1.3+t*.8)*1.6,-5-i*6.2,3.9-i*.3,2.8);fs(c,i%2?BONE2:BONE,OUT,1.3)}
      c.translate(0,-38);
      const claw=(a,sg,col)=>{c.save();c.rotate(a);c.beginPath();c.moveTo(-sg*2.6,2);c.quadraticCurveTo(-sg*5.5,-10,sg*3,-17);c.quadraticCurveTo(-sg*.8,-9,sg*2.2,2);c.closePath();fs(c,col,OUT,1.4);c.restore()},k=.25+.75*op;
      claw(-1.25*k,1,BONE2);claw(1.25*k,-1,BONE2);claw(-.55*k,1,BONE);claw(.55*k,-1,BONE);
      const ex=Math.sin(t*.9+s.x)*2.2,ey=Math.cos(t*1.3)*1.2,bl=(t*.31+s.x*.017)%1<.05;ell(c,0,-7,8,7.6);
      if(rd&&!bl){fs(c,'#efe6d2',OUT,1.6);c.strokeStyle='rgba(200,30,36,.7)';c.lineWidth=.8;c.beginPath();for(const q of[[-7,-9,-3,-8],[6.5,-4,3,-6],[-5,-2,-2.5,-5]]){c.moveTo(q[0],q[1]);c.lineTo(q[2],q[3])}c.stroke();
        ell(c,ex,-7+ey,4,4);fs(c,'#e2531a','#4a060a',1.2);ell(c,ex,-7+ey,1.2,3.3);fs(c,'#120a0e',null);c.fillStyle='rgba(255,255,255,.8)';ell(c,ex-1.6,-8.6+ey,.9,.9);c.fill()}
      else{fs(c,ROT2,OUT,1.6);line(c,-6,-6,6,-6,'#1b0b0e',1.4);for(const x of[-4,-1,2,5])line(c,x,-8,x-.6,-4,'#1b0b0e',1)}
      claw(-(.12+op*1.75),1,BONE);claw(.12+op*1.75,-1,BONE);c.restore()},
    dtop(c,s,t){if(!spotReady(s)&&!(s.act>0))return;glow(c,0,-45,19+2*Math.sin(t*5+s.x),'255,70,40',.3);glow(c,Math.sin(t*.9+s.x)*2.2,-45+Math.cos(t*1.3)*1.2,4.5,'255,120,60',.5)}},
  hive:{cool:28,stand:true,h:70,r:34,lit:100,use(s){const es=spotNear(s,170,4,true);if(!es.length)return false;fx({k:'swarm',tgts:es,life:5,tick:0,dmg:2.2*eggK(),ph:rand(TAU),x:s.x,y:s.y});s.act=1;SFX.hum();return true},
    /* a hanging tree, an iron cage on a rope, a skull in the cage; when the flies are out there is a green light behind its eyes */
    ddraw(c,s,t){const rd=spotReady(s),u=spotU(s),sw=Math.sin(t*1.5+s.x)*(rd?.1:.035);shadow(c,20,7,1);c.lineCap='round';const br=(a,b,x,y,w)=>{line(c,a,b,x,y,OUT,w+2.4);line(c,a,b,x,y,'#3a2e36',w)};
      br(4,0,5,-34,6.5);br(5,-34,-4,-58,4);br(5,-34,18,-52,3.2);br(-4,-58,-25,-55,3);br(-4,-58,3,-70,2.2);br(18,-52,25,-62,2);br(5,-20,15,-28,2.4);
      c.fillStyle='rgba(120,10,14,.6)';ell(c,-24,1,7,2.4);c.fill();
      c.save();c.translate(-24,-54);c.rotate(sw);line(c,0,0,0,7,OUT,2.6);line(c,0,0,0,7,'#b89360',1.2);poly(c,[-6.4,10,0,5,6.4,10]);fs(c,'#3a3540',OUT,1.3);line(c,0,10,0,30,'#4a4450',1.3);
      drawSkull(c,0,20,.6);if(rd){c.fillStyle='#9dff7a';ell(c,-2.2,19.1,1.4,1.6);c.fill();ell(c,2.2,19.1,1.4,1.6);c.fill()}
      c.lineCap='round';c.beginPath();for(const x of[-6,-3,3,6]){c.moveTo(x,10);c.quadraticCurveTo(x*1.45,20,x*.9,30)}c.strokeStyle=OUT;c.lineWidth=2.6;c.stroke();c.strokeStyle='#5a5460';c.lineWidth=1.2;c.stroke();
      for(const q of[[13.5,7.4],[26.5,7]]){line(c,-q[1],q[0],q[1],q[0],OUT,2.6);line(c,-q[1],q[0],q[1],q[0],'#5a5460',1.2)}rr(c,-6,29,12,3,1.2);fs(c,'#3a3540',OUT,1.3);drip(c,2,32,4+2*Math.sin(t*1.7+s.x),1.2);c.restore();
      const n=rd?7:u>.6?2:0;for(let i=0;i<n;i++){const a=t*5.2+i*.9,bx=-24+Math.cos(a)*(11+i*2.3),by=-34+Math.sin(a*1.3+i)*11;c.fillStyle='#120a0e';ell(c,bx,by,1.7,1.3);c.fill();c.fillStyle='rgba(220,230,255,.5)';ell(c,bx,by-1.4,1.6,.7);c.fill()}},
    dtop(c,s,t){if(!spotReady(s))return;glow(c,-24,-35,16+2*Math.sin(t*4+s.x),'140,255,90',.5);for(let i=0;i<7;i++){const a=t*5.2+i*.9;glow(c,-24+Math.cos(a)*(11+i*2.3),-34+Math.sin(a*1.3+i)*11,3.4,'170,255,120',.55)}},
    draw(c,s,t){const rd=spotReady(s),u=spotU(s);shadow(c,20,7,1);rr(c,-4,-26,8,27,2);fs(c,'#7a5230');blobs(c,[[0,-50,19],[-14,-38,13],[14,-37,13]],'#3f8f3a');c.fillStyle='#58a946';for(const b of[[-6,-56,8],[10,-43,6]]){ell(c,b[0],b[1],b[2],b[2]);c.fill()}
      line(c,-10,-40,-24,-34,OUT,4.6);line(c,-10,-40,-24,-34,'#7a5230',2.6);c.save();c.translate(-24,-33);c.rotate(rd?Math.sin(t*1.7)*.06:0);line(c,0,0,0,5,OUT,2);
      for(const q of[[6,9,4.5],[11,8,5.5],[16,7,5],[20.5,5,3.6]]){ell(c,0,q[0],q[1],q[2]);fs(c,'#e2b84d','#8c5c30',1.6)}ell(c,0,15,2.4,2.8);fs(c,'#3b2a22',null);
      if(!rd&&u>.6)for(let i=0;i<2;i++){const a=t*5+i*3;ell(c,Math.cos(a)*6,13+Math.sin(a*1.4)*3,1.6,1.1);fs(c,'#ffd24d',OUT,.9)}c.restore();
      if(rd)for(let i=0;i<5;i++){const a=t*4.2+i*1.26,bx=-24+Math.cos(a)*(14+i*2),by=-22+Math.sin(a*1.3+i)*9;ell(c,bx,by,2.4,1.7);fs(c,'#ffd24d',OUT,1);line(c,bx-1.2,by,bx+1.2,by,'#2b2130',1)}}},
  /* Blackmire Fork: the toad swallows anything small enough, or lashes what is not; the gas in the mud bursts */
  toad:{cool:24,stand:true,h:30,r:34,lit:92,use(s){const es=spotNear(s,130,1,false);if(!es.length)return false;const e=es[0];s.act=.5;fx({k:'tongue',x0:s.x,y0:s.y-19,x1:e.x,y1:aimY(e),life:.3,col:G.dead?'#b3262a':'#f277a0'});
      if(e.hp<=100*eggK()&&!e.def.boss){e.how='gone';kill(e,true);text(G.dead?'Swallowed':'Gulp',s.x,s.y-44,G.dead?'#ff5a4a':'#9be85a',18);SFX.squelch()}else{hurt(e,45*eggK(),'true');e.stunT=Math.max(e.stunT,1);e.frozen=false;SFX.thump()}return true},
    /* what is left of a toad: rot, ribs, a mouth full of teeth, and a throat that swells with the last ones it ate */
    ddraw(c,s,t){const rd=spotReady(s),u=spotU(s),puff=rd?1+.2*Math.sin(t*3.2):.5+u*.25,gp=s.act>0?1:0;
      c.fillStyle='rgba(120,10,14,.55)';ell(c,3,3,24,6);c.fill();
      for(const sg of[-1,1]){ell(c,sg*18,-3,8,5);fs(c,ROT2);for(const k of[-1,0,1]){line(c,sg*20+k*3,-1.5,sg*23+k*4.5,2,OUT,2.8);line(c,sg*20+k*3,-1.5,sg*23+k*4.5,2,BONE,1.3)}}
      ell(c,0,-11,19,13);fs(c,ROT);c.fillStyle='rgba(40,50,30,.35)';for(const q of[[-9,-17,3.4],[-3,-12,2.2],[-12,-8,2.6]]){ell(c,q[0],q[1],q[2],q[2]*.7);c.fill()}
      ell(c,11,-12,5.6,7);fs(c,GORE,OUT,1.2);for(const y of[-16,-12,-8])line(c,7,y,15,y+1.2,BONE,1.7);
      ell(c,-2,-4.5,12,5.2*puff+1);fs(c,rd?'#3f7a45':'#39443a','#16241a',1.4);
      if(rd){c.globalAlpha=.75;drawSkull(c,-6+Math.sin(t*2.1)*2.4,-4.5+Math.cos(t*1.7),.2);drawSkull(c,2.5+Math.cos(t*1.6)*2.4,-4+Math.sin(t*2.3),.17);c.globalAlpha=1}
      ell(c,0,-22,14.5,8.5);fs(c,ROT);
      c.beginPath();c.moveTo(-12,-22-gp*1.5);c.quadraticCurveTo(0,-15+gp*4,12,-22-gp*1.5);c.quadraticCurveTo(0,-19-gp,-12,-22-gp*1.5);c.closePath();fs(c,'#120a0e',OUT,1.3);
      c.fillStyle=BONE;for(let x=-8.5;x<=8.6;x+=3.4){const y=-21.4+(1-(x/12)*(x/12))*1.9;poly(c,[x-1.3,y-.4,x+1.3,y-.4,x,y+2.9]);c.fill()}
      for(const sg of[-1,1]){const x=sg*7.5;ell(c,x,-28,5.4,4.8);fs(c,ROT);ell(c,x,-28,3.3,3.2);fs(c,'#120a0e',null);if(rd){c.fillStyle='#ff3b2f';ell(c,x,-28,1.7,1.7);c.fill();c.fillStyle='#ffd9c9';ell(c,x+.5,-28.5,.6,.6);c.fill()}else{line(c,x-2.4,-29.8,x+2.4,-26.2,BONE2,1.1);line(c,x-2.4,-26.2,x+2.4,-29.8,BONE2,1.1)}}
      drip(c,-9,-18,3+2*Math.sin(t*2+1),1.2)},
    dtop(c,s,t){if(!spotReady(s))return;const p=.5+.5*Math.sin(t*3.2);glow(c,-2,-5,15+p*6,'120,255,120',.35+p*.25);for(const sg of[-1,1])glow(c,sg*7.5,-28,7,'255,40,30',.85)},
    draw(c,s,t){const rd=spotReady(s),u=spotU(s),puff=rd?1+.18*Math.sin(t*3.6):1;shadow(c,22,7,1);
      for(const sg of[-1,1]){ell(c,sg*18,-3,8,5);fs(c,'#4f9e3f');ell(c,sg*20,-1,4,2.5);fs(c,'#3a7f32',null)}
      ell(c,0,-11,19,13);fs(c,'#5fae48');ell(c,0,-5,13,5*puff+1);fs(c,'#d8e9a8','#3a7f32',1.4);c.fillStyle='rgba(30,80,30,.3)';for(const q of[[-8,-18,3],[6,-20,2.4],[-2,-12,2]]){ell(c,q[0],q[1],q[2],q[2]*.7);c.fill()}
      ell(c,0,-22,13,7);fs(c,'#5fae48');line(c,-7,-19,7,-19,'#2b2130',1.6);
      for(const sg of[-1,1]){ell(c,sg*7,-27,5.2,4.6);fs(c,'#5fae48');if(rd){ell(c,sg*7,-27,3.4,3.4);fs(c,'#ffd24d',OUT,1.2);ell(c,sg*7+.6,-27,1.3,2.4);fs(c,'#2b2130',null)}else line(c,sg*7-3,-27,sg*7+3,-26,'#2b2130',1.5)}
      if(!rd&&u<.9){const z=(t*.6)%1;c.globalAlpha=1-z;c.font='800 11px "Alegreya Sans","PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif';c.textAlign='center';c.fillStyle='#fff';c.fillText('z',12+z*8,-34-z*16);c.globalAlpha=1}}},
  gas:{cool:24,stand:false,h:0,r:30,lit:84,use(s){for(const e of G.enemies){if(e.dead||e.def.fly||d2(e.x,e.y,s.x,s.y)>75*75)continue;hurt(e,36*eggK(),'true',0,'gas');e.slowF=Math.max(e.slowT>0?e.slowF:0,.5);e.slowT=Math.max(e.slowT,3)}
      s.act=.6;SFX.squelch();fx({k:'ring',x:s.x,y:s.y,r0:10,r1:80,life:.5,col:'170,255,110',lw:6});for(let i=0;i<18;i++){const a=rand(TAU),q=rand(30,120);part(s.x,s.y,Math.cos(a)*q,Math.sin(a)*q*.5-50,rand(.3,.7),rand(3,6),pick(['#b9ff8a','#5fbf4a','#dfffb0']),'dot')}return true},
    /* blood standing in the road, a skull and three fingers in it; when it is ready, three corpse candles burn over it */
    ddraw(c,s,t){const rd=spotReady(s),u=spotU(s);c.fillStyle='rgba(50,5,9,.8)';ell(c,0,0,27,12.5);c.fill();c.fillStyle='rgba(156,15,20,.65)';ell(c,-3,-1,19,8);c.fill();c.fillStyle='rgba(255,120,110,.25)';ell(c,-8,-3,7,2);c.fill();
      drawSkull(c,10,-1,.4);for(const q of[[-13,-6,-.5],[-10.5,-8,-.15],[-8,-7,.25]]){c.save();c.translate(q[0],1);c.rotate(q[2]);line(c,0,0,0,q[1],OUT,2.8);line(c,0,0,0,q[1],ROT3,1.4);c.restore()}
      if(rd||u>.7){const n=rd?5:2;c.lineWidth=1.4;for(let i=0;i<n;i++){const ph=(((t*.9+i*.37)%1)+1)%1,g=i*2.4,bx=Math.cos(g)*13*(.4+(i%3)/3),by=Math.sin(g)*5*(.4+(i%3)/3);c.strokeStyle=`rgba(255,150,140,${1-ph})`;ell(c,bx,by-ph*4,1.5+ph*4.5,(1.5+ph*4.5)*.6);c.stroke()}}},
    dtop(c,s,t){if(!spotReady(s))return;for(const q of[[-10,-9,3.4,0],[4,-13,4.2,1.7],[14,-7,2.8,3.1]])wispFlame(c,q[0]+Math.sin(t*1.3+q[3])*2.5,q[1]+Math.sin(t*2+q[3])*2,q[2],'130,255,150',t+q[3])},
    draw(c,s,t){const rd=spotReady(s),u=spotU(s);c.fillStyle='rgba(35,30,25,.55)';ell(c,0,0,26,12);c.fill();c.fillStyle='rgba(60,70,35,.5)';ell(c,-3,-1,19,8);c.fill();
      if(rd||u>.7){const n=rd?6:2;if(rd)glow(c,0,0,30,'150,255,90',.25+.1*Math.sin(t*2));c.lineWidth=1.5;for(let i=0;i<n;i++){const ph=(((t*1.1+i*.37)%1)+1)%1,g=i*2.4,bx=Math.cos(g)*14*(.4+(i%3)/3),by=Math.sin(g)*5*(.4+(i%3)/3);c.strokeStyle=`rgba(200,255,150,${1-ph})`;ell(c,bx,by-ph*6,1.5+ph*5,(1.5+ph*5)*.6);c.stroke()}}}},
  /* Cinder Dunes: cactus blooms shoot spines; the sandworm throws everything on the road back a few steps */
  cactus:{cool:20,stand:true,h:48,r:30,lit:90,use(s){const d=G.dead;if(!spotShots(s,d?46:40,150,6,20,'#e9e2cf',d?'255,70,50':'255,240,200',{r:2.4,h:10,air:true,trail:d?'#ff9b8c':null}))return false;s.act=.5;SFX.arrow();if(d)SFX.heart();return true},
    /* an arm out of the sand. Ready, the hand is open and a heart beats over the palm; resting, it is a fist */
    ddraw(c,s,t){const rd=spotReady(s),u=spotU(s),fl=s.act>0?s.act/.5:0,op=rd?1:Math.max(fl,Math.max(0,(u-.8)/.2)*.5),beat=1+.16*Math.max(0,Math.sin(t*5.5))+.1*Math.max(0,Math.sin(t*5.5-1.2));
      c.fillStyle='rgba(20,10,14,.4)';ell(c,0,2,15,5);c.fill();ell(c,0,0,12,4.4);fs(c,'#2b2228',OUT,1.4);
      sbone(c,-2.6,0,-2.2,-21,2.4);sbone(c,2.6,0,2.2,-21,2.4);for(const x of[-2.4,2.4]){ell(c,x,-21.5,2.6,2.2);fs(c,BONE,OUT,1.1)}
      for(const q of[[-3.4,-24.5],[0,-25],[3.4,-24.5],[-1.8,-27.5],[1.8,-27.5]]){ell(c,q[0],q[1],2.1,1.7);fs(c,BONE2,OUT,1)}
      for(const x of[-4.8,-1.6,1.6,4.8])sbone(c,x*.75,-29,x,-37,2);
      const fing=(bx,by,a,l1,l2,bend)=>{c.save();c.translate(bx,by);c.rotate(a);sbone(c,0,0,0,-l1,1.9);c.translate(0,-l1);c.rotate(bend);ell(c,0,0,1.9,1.9);fs(c,BONE,OUT,1);sbone(c,0,-1,0,-l2,1.6);poly(c,[-1.3,-l2,1.3,-l2,0,-l2-3.4]);fs(c,BONE2,OUT,1);c.restore()},cl=1-op;
      fing(-5.6,-31,-1.45+cl*.9,6,5,cl*1.9);fing(-4.8,-37,-.75+cl*.55,8,7,cl*2.5);fing(-1.6,-37,-.26+cl*.19,9,7.5,cl*2.6);fing(1.6,-37,.26-cl*.19,9,7.5,-cl*2.6);fing(4.8,-37,.75-cl*.55,8,6.5,-cl*2.5);
      if(op>.3){const hs=4.8*beat*Math.min(1,(op-.3)/.5);heartPath(c,0,-49,hs);fs(c,MEAT2,GORE,1.4);c.fillStyle='rgba(255,170,150,.5)';ell(c,-hs*.45,-49-hs*.4,hs*.28,hs*.2);c.fill();drip(c,0,-49+hs,2.5+1.5*Math.sin(t*2.2+s.x),1.2)}},
    dtop(c,s,t){const fl=s.act>0;if(!spotReady(s)&&!fl)return;const beat=1+.25*Math.max(0,Math.sin(t*5.5));glow(c,0,-49,14*beat,'255,60,40',.6)},
    draw(c,s,t){const rd=spotReady(s),u=spotU(s),g='#5f9f55';shadow(c,14,5,1);c.lineCap='round';c.lineJoin='round';
      const arm=(p)=>{c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[2],p[3]);c.lineTo(p[4],p[5]);c.strokeStyle=OUT;c.lineWidth=11;c.stroke();c.strokeStyle=g;c.lineWidth=7.4;c.stroke()};
      arm([-4,-18,-15,-18,-15,-30]);arm([4,-26,14,-26,14,-36]);rr(c,-6.5,-44,13,45,6.5);fs(c,g);
      c.strokeStyle='rgba(255,255,255,.3)';c.lineWidth=1.5;c.beginPath();c.moveTo(-2,-40);c.lineTo(-2,-4);c.stroke();c.strokeStyle='rgba(20,60,20,.3)';c.beginPath();c.moveTo(3,-40);c.lineTo(3,-4);c.stroke();
      c.strokeStyle='#f4f0e4';c.lineWidth=1;c.beginPath();for(let y=-38;y<-6;y+=7)for(const x of[-5.5,5.5]){c.moveTo(x,y);c.lineTo(x+(x<0?-3:3),y-2)}c.stroke();
      const op=rd?1:u;c.save();c.translate(0,-45);if(rd){const k=1+.06*Math.sin(t*3);glow(c,0,-2,14,'255,150,200',.4+.2*Math.sin(t*3));c.scale(k,k)}c.scale(op,op);
      for(let i=0;i<5;i++){c.save();c.rotate(i*TAU/5-Math.PI/2);ell(c,4.5,0,5,2.6);fs(c,'#f277a0',OUT,1.3);c.restore()}ell(c,0,0,2.6,2.6);fs(c,'#ffd24d',OUT,1);c.restore()}},
  worm:{cool:32,stand:true,h:20,r:34,lit:92,idle(s,dt){if(rand()<dt*9)part(s.x+rand(-16,16),s.y-2,rand(-10,10),rand(-30,-10),rand(.3,.6),rand(2,3.5),G.dead?'#ff6a4a':'#e8c98a','dot')},use(s){for(const e of G.enemies){if(e.dead||e.def.fly||d2(e.x,e.y,s.x,s.y)>95*95)continue;DIE.from(s.x,s.y);hurt(e,40*eggK(),'true',0,'blast');if(e.dead)continue;if(e.tower){if(e.slot>=0)e.tower.slots[e.slot]=null;e.tower=null;e.slot=-1}e.state='walk';e.ex=e.ey=0;e.d=Math.max(0,e.d-90);e.stunT=Math.max(e.stunT,.6);e.frozen=false;place(e);part(e.x,aimY(e),rand(-40,40),rand(-80,-30),.3,4,'#fff','star')}
      s.act=1.1;SFX.boom();G.shake=Math.max(G.shake,.4);fx({k:'ring',x:s.x,y:s.y,r0:12,r1:100,life:.5,col:G.dead?'255,90,70':'230,200,140',lw:7});for(let i=0;i<22;i++)part(s.x+rand(-12,12),s.y,rand(-90,90),rand(-260,-120),rand(.5,.9),rand(4,8),pick(G.dead?[BONE,BONE2,'#3a2a2e']:['#e8c98a','#c9a25a','#a8823f']),'chunk');return true},
    /* a heap of skulls with something red under it; what comes up is a spine with a horned skull on the end */
    ddraw(c,s,t){const rd=spotReady(s),hv=rd?1+.14*Math.sin(t*3+s.x):1,k=s.act>0?Math.sin(s.act/1.1*Math.PI):0;
      c.save();c.scale(1,hv);ell(c,0,0,25,9.5);fs(c,'#2b2228',OUT,1.6);c.restore();
      if(rd){c.strokeStyle=`rgba(255,70,40,${.5+.4*Math.sin(t*3+s.x)})`;c.lineWidth=1.6;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(-15,1);c.lineTo(-6,-2);c.lineTo(-1,2);c.lineTo(7,-1);c.lineTo(16,2);c.stroke()}
      drawSkull(c,-12,-4*hv,.48);drawSkull(c,11,-3*hv,.42);sbone(c,-3,-5*hv,6,-7*hv,1.8);sbone(c,-5,4,3,5,1.6);
      if(k>0){const Hh=74*k,P=u=>[2*(1-u)*u*-7+u*u*9,-(2*(1-u)*u*.6+u*u)*Hh];
        for(let i=0;i<=8;i++){const q=P(i/8),w=7.4-i*.3;for(const sg of[-1,1]){line(c,q[0]+sg*w*.6,q[1],q[0]+sg*(w+6),q[1]+3.5,OUT,3.2);line(c,q[0]+sg*w*.6,q[1],q[0]+sg*(w+6),q[1]+3.5,BONE2,1.6)}ell(c,q[0],q[1],w,4.2);fs(c,i%2?BONE2:BONE,OUT,1.4)}
        const hd=P(1);c.save();c.translate(hd[0],hd[1]-7);c.rotate(.25);for(const sg of[-1,1]){poly(c,[sg*5,-8,sg*13,-18,sg*8.5,-5]);fs(c,BONE2,OUT,1.2)}poly(c,[-6,8,6,8,4.5,15,0,12.5,-4.5,15]);fs(c,BONE,OUT,1.3);drawSkull(c,0,0,1.15);
        c.fillStyle='#ff3b2f';ell(c,-4.1,-1.7,1.8,2.1);c.fill();ell(c,4.1,-1.7,1.8,2.1);c.fill();c.restore()}},
    dtop(c,s,t){const k=s.act>0?Math.sin(s.act/1.1*Math.PI):0;if(spotReady(s))glow(c,0,-2,24,'255,50,30',.3+.2*Math.sin(t*3+s.x));if(k>0)glow(c,9,-74*k-9,22,'255,50,30',.75*k)},
    draw(c,s,t){const rd=spotReady(s),hv=rd?1+.12*Math.sin(t*3+s.x):1,k=s.act>0?Math.sin(s.act/1.1*Math.PI):0;
      c.save();c.scale(1,hv);ell(c,0,0,24,9);fs(c,'#d9b06a','#8c6a3a',1.6);ell(c,-4,-2,13,4);c.fillStyle='rgba(255,240,200,.4)';c.fill();c.restore();
      if(k>0){const H=70*k;c.strokeStyle=OUT;c.lineWidth=20;c.lineCap='round';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-6,-H*.6,8,-H);c.stroke();c.strokeStyle='#b8865a';c.lineWidth=15;c.stroke();
        c.strokeStyle='rgba(60,30,10,.35)';c.lineWidth=2;c.beginPath();for(let i=1;i<5;i++){const y=-H*i/5;c.moveTo(-9+i,y);c.lineTo(9+i,y)}c.stroke();
        c.save();c.translate(8,-H);ell(c,0,0,11,9);fs(c,'#b8865a');ell(c,0,1,7,5);fs(c,'#5a1a20','#2b2130',1.5);c.fillStyle='#f4f0e4';for(let i=0;i<6;i++){const a=i*TAU/6;poly(c,[Math.cos(a)*7,Math.sin(a)*5,Math.cos(a+.3)*4,Math.sin(a+.3)*3,Math.cos(a-.3)*4,Math.sin(a-.3)*3]);c.fill()}c.restore()}}},
  /* Frostfang Pass: the bell on the mountain, and a snowman who throws when he has a snowball */
  bell:{cool:50,stand:true,h:40,r:34,lit:95,use(s){s.act=1.4;SFX.boom();SFX.freeze();if(G.dead)SFX.toll();G.shake=Math.max(G.shake,.5);const p=G.L.P[s.path];text('Avalanche',s.x,s.y-50,'#fff',22);
      for(const e of G.enemies){if(e.dead||e.path!==p||e.def.fly||e.d<s.d0||e.d>s.d1)continue;hurt(e,70*eggK(),'true',0,'ice');e.slowT=5;e.slowF=.6}
      for(let d=s.d0;d<s.d1;d+=12){pathAt(p,d,TMP);for(let i=0;i<3;i++)part(TMP.x+rand(-34,34),TMP.y+rand(-22,22),rand(-50,10),rand(10,70),rand(.7,1.5),rand(10,20),'rgba(255,255,255,.9)','smoke')}return true},
    /* a black bell between two posts with skulls on them. Ready, it swings by itself and the mark on it burns; resting, it is under red ice */
    ddraw(c,s,t){const rd=spotReady(s);shadow(c,16,5,1);
      for(const sg of[-1,1]){line(c,sg*10,0,sg*7,-36,OUT,5.4);line(c,sg*10,0,sg*7,-36,'#231c22',3.2)}rr(c,-14,-40,28,6,2);fs(c,'#2a2228');
      drawSkull(c,-12,-45,.42);drawSkull(c,12,-45,.42);drip(c,-9,-34,4,1.2);drip(c,10,-34,6,1.2);
      c.save();c.translate(0,-34);c.rotate(s.act>0?Math.sin(t*26)*.3:rd?Math.sin(t*1.6)*.12:0);line(c,0,0,0,3,'#b89360',1.6);
      c.beginPath();c.moveTo(-8,22);c.quadraticCurveTo(-8,4,0,3);c.quadraticCurveTo(8,4,8,22);c.closePath();fs(c,'#1c1820',OUT,1.8);c.fillStyle='rgba(255,255,255,.12)';ell(c,-3.5,11,1.6,5);c.fill();
      c.strokeStyle=rd||s.act>0?'#ff5a4a':'#5a1a20';c.lineWidth=1.5;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(0,8);c.lineTo(0,19);c.moveTo(-3.6,11.5);c.lineTo(0,8);c.lineTo(3.6,11.5);c.moveTo(-3.6,17.5);c.lineTo(0,14.5);c.lineTo(3.6,17.5);c.stroke();
      line(c,0,21,0,25,OUT,3.2);line(c,0,21,0,25,BONE,1.6);ell(c,0,26.5,2.5,2.5);fs(c,BONE,OUT,1.1);
      if(!rd&&!(s.act>0)){c.beginPath();c.moveTo(-8,8);c.quadraticCurveTo(-3,0,0,3);c.quadraticCurveTo(4,-1,8,8);c.quadraticCurveTo(3,10,0,8);c.quadraticCurveTo(-3,10,-8,8);c.closePath();fs(c,'#d9c0c4','#8e5a60',1.2)}c.restore()},
    dtop(c,s,t){if(!spotReady(s)&&!(s.act>0))return;const p=.5+.5*Math.sin(t*2.4);glow(c,0,-21,20+p*6,'255,60,50',.3+p*.25);glow(c,0,-21,7,'255,120,100',.7)},
    draw(c,s,t){const rd=spotReady(s);shadow(c,16,5,1);line(c,-10,0,-7,-34,OUT,5);line(c,-10,0,-7,-34,'#7c5228',3);line(c,10,0,7,-34,OUT,5);line(c,10,0,7,-34,'#7c5228',3);rr(c,-13,-38,26,6,2);fs(c,'#8c5c30');
      c.save();c.translate(0,-33);c.rotate(s.act>0?Math.sin(t*26)*.3:rd?Math.sin(t*1.6)*.07:0);c.beginPath();c.moveTo(-7,19);c.quadraticCurveTo(-7,3,0,2);c.quadraticCurveTo(7,3,7,19);c.closePath();fs(c,rd?'#e2b84d':'#b9985a');ell(c,0,21,2.4,2.4);fs(c,'#8c5c30',OUT,1.2);
      if(!rd&&!(s.act>0)){c.beginPath();c.moveTo(-7,6);c.quadraticCurveTo(-3,-1,0,2);c.quadraticCurveTo(4,-2,7,6);c.quadraticCurveTo(3,8,0,6);c.quadraticCurveTo(-3,8,-7,6);c.closePath();fs(c,'#fff','#c8d8e8',1.2)}c.restore();
      if(rd){const k=(t*.9+s.x*.01)%1;if(k<.3)glow(c,5,-28,7*Math.sin(k/.3*Math.PI),'255,255,230',Math.sin(k/.3*Math.PI))}}},
  snowman:{cool:22,stand:true,h:52,r:32,lit:92,use(s){const d=G.dead;if(!spotShots(s,d?50:38,180,5,20,d?BONE:'#ffffff',d?'120,210,255':'220,240,255',{slow:.4,slowT:1.5,r:d?4.4:4,h:20,air:true,trail:d?'#8fe0ff':null}))return false;s.act=.5;SFX.freeze();return true},
    /* somebody the snow kept: a skull under a crown of ice, ribs showing. Ready: a light in his skull and a frozen head in his hand */
    ddraw(c,s,t){const rd=spotReady(s),bob=rd?Math.abs(Math.sin(t*3))*1.5:0,th=s.act>0?Math.sin(s.act/.5*Math.PI):0;shadow(c,15,5,1);
      c.fillStyle='rgba(120,10,14,.5)';ell(c,3,2,16,4.5);c.fill();
      ell(c,0,-10,12.5,11);fs(c,'#c9cdd6');c.fillStyle='rgba(156,15,20,.6)';ell(c,-4,-5,5.5,3.2);c.fill();ell(c,6,-13,3,2);c.fill();drip(c,-4,-3,4,1.4);
      ell(c,0,-27,9.4,8.8);fs(c,'#d5d9e1');ell(c,0,-27,5.6,5.8);fs(c,'#1b0b0e',OUT,1.2);line(c,0,-32,0,-22,BONE2,1.5);for(const y of[-30.5,-27,-23.5]){line(c,-4.8,y+.8,0,y,BONE,1.6);line(c,4.8,y+.8,0,y,BONE,1.6)}
      sbone(c,-8.5,-29,-19,-35,1.6);for(const q of[[-24,-39],[-25,-35],[-23,-32]])line(c,-19,-35,q[0],q[1],BONE,1.2);
      const ax=rd?13-th*6:18,ay=rd?-47+th*10:-34;sbone(c,8.5,-29,ax,ay,1.6);
      if(rd&&!(s.act>0)){ell(c,ax+1,ay-5,5.4,5.4);fs(c,'rgba(170,225,255,.8)','#6fb6e0',1.3);drawSkull(c,ax+1,ay-4.6,.3);c.fillStyle='rgba(255,255,255,.7)';ell(c,ax-1,ay-7.4,1.4,.9);c.fill()}
      c.save();c.translate(0,-41-bob);c.rotate(rd?Math.sin(t*2)*.07:.3);for(const q of[[-5,5],[-1.5,8],[2,6],[5.5,4]]){poly(c,[q[0]-1.7,-6,q[0]+1.7,-6,q[0],-7-q[1]]);fs(c,'#bfe9ff','#5f9fc8',1)}
      drawSkull(c,0,0,.8);if(rd){c.fillStyle='#8fe0ff';ell(c,-2.9,-1.2,1.6,1.9);c.fill();ell(c,2.9,-1.2,1.6,1.9);c.fill()}c.restore()},
    dtop(c,s,t){if(!spotReady(s))return;const bob=Math.abs(Math.sin(t*3))*1.5,f=.7+.3*Math.sin(t*9);for(const sg of[-1,1])glow(c,sg*2.9,-42.2-bob,5.2,'120,210,255',f*.8);if(!(s.act>0))glow(c,14,-52,11,'120,210,255',.45)},
    draw(c,s,t){const rd=spotReady(s),bob=rd?Math.abs(Math.sin(t*3))*2:0,th=s.act>0?Math.sin(s.act/.5*Math.PI):0;c.translate(0,-bob);shadow(c,15,5,1+bob);
      ell(c,0,-10,12,11);fs(c,'#fff');ell(c,0,-27,9,8.5);fs(c,'#fff');ell(c,0,-41,6.5,6.5);fs(c,'#fff');
      rr(c,-8,-36,16,4,2);fs(c,'#c8443a',OUT,1.3);rr(c,3,-35,4,10,1.5);fs(c,'#c8443a',OUT,1.3);
      c.fillStyle=OUT;ell(c,-2,-43,1,1);c.fill();ell(c,2.5,-43,1,1);c.fill();ell(c,0,-27,1.2,1.2);c.fill();ell(c,0,-21,1.2,1.2);c.fill();
      poly(c,[0,-41,8,-39.5,0,-39]);fs(c,'#f08a3c',OUT,1);if(rd){c.strokeStyle=OUT;c.lineWidth=1.2;c.beginPath();c.arc(0,-38.5,2.6,.2,Math.PI-.2);c.stroke()}
      line(c,-8,-29,-17,-36,'#6d5a52',1.8);const ax=rd?12-th*6:17,ay=rd?-47+th*10:-35;line(c,8,-29,ax,ay,'#6d5a52',1.8);if(rd&&!(s.act>0)){ell(c,ax+1,ay-3,4.2,4.2);fs(c,'#fff','#c8d8e8',1.2)}
      rr(c,-5,-53,10,7,1);fs(c,'#33242a',OUT,1.3);rr(c,-8,-47,16,2.5,1);fs(c,'#33242a',OUT,1.2)}},
  /* Ashen Caldera: the vents glow when they are ready */
  vent:{cool:24,stand:false,h:0,r:30,lit:100,idle(s,dt){if(rand()<dt*8)part(s.x+rand(-10,10),s.y-2,rand(-15,15),rand(-60,-30),rand(.3,.6),rand(2,4),pick(G.dead?['#ff5a3a','#ff9b6a']:['#ffb347','#ff7a2e']),'dot')},use(s){s.act=1;explode(s.x,s.y,76);fx({k:'fire',x:s.x,y:s.y,r:62,life:3.2,tick:0});
      for(let i=0;i<16;i++)part(s.x+rand(-10,10),s.y,rand(-60,60),rand(-420,-180),rand(.5,1),rand(5,9),pick(['#ffb347','#ff7a2e','#ffe08a']),'chunk');
      for(const e of G.enemies){if(e.dead||e.def.fly)continue;if(d2(e.x,e.y,s.x,s.y)<80*80){e.charT=G.time;hurt(e,60*eggK(),'true');e.burnT=Math.max(e.burnT,2.5)}}return true},
    draw(c,s,t){const rd=spotReady(s),u=spotU(s),a=s.act>0?1:rd?.6+.3*Math.sin(t*3+s.x):u*.25;c.fillStyle='rgba(20,14,18,.55)';ell(c,0,0,24,12);c.fill();glow(c,0,0,30+(s.act>0?40:0),'255,130,40',a);
      c.fillStyle=`rgba(255,${120+80*a|0},${40+50*a|0},${.35+a*.65})`;ell(c,0,0,13,6);c.fill();c.strokeStyle='rgba(20,14,18,.8)';c.lineWidth=3;ell(c,0,0,19,9);c.stroke();
},
    /* a mouth in the road: gums, two rows of teeth and a throat. It breathes while it is ready and shuts its teeth while it rests */
    ddraw(c,s,t){const rd=spotReady(s),u=spotU(s),op=s.act>0?1:rd?.7+.3*Math.sin(t*2.2+s.x):.08+u*.1,a=s.act>0?1:rd?.6+.3*Math.sin(t*3+s.x):0,ry=8.2*op+.9;
      c.fillStyle='rgba(20,8,10,.6)';ell(c,0,1,27,13.5);c.fill();ell(c,0,0,23.5,11.5);fs(c,MEAT,GORE,1.6);c.fillStyle='rgba(255,150,140,.18)';ell(c,-7,-7,9,2.2);c.fill();
      ell(c,0,0,17.5,ry);fs(c,'#120a0e',null);if(a>0){c.fillStyle=`rgba(255,${80+70*a|0},40,${a*.85})`;ell(c,0,1,11*Math.min(1,op+.2),5*op);c.fill()}
      for(let i=0;i<7;i++){const x=-15+i*5,yy=Math.sqrt(Math.max(0,1-(x/17.5)*(x/17.5)))*ry;poly(c,[x-2.1,-yy-.6,x+2.1,-yy-.6,x,-yy+4.2+op*1.5]);fs(c,BONE,OUT,1)}
      for(let i=0;i<6;i++){const x=-12.5+i*5,yy=Math.sqrt(Math.max(0,1-(x/17.5)*(x/17.5)))*ry;poly(c,[x-2.1,yy+.6,x+2.1,yy+.6,x,yy-4.2-op*1.5]);fs(c,BONE2,OUT,1)}},
    dtop(c,s,t){if(!spotReady(s)&&!(s.act>0))return;const a=s.act>0?1:.6+.3*Math.sin(t*3+s.x);glow(c,0,0,30+(s.act>0?40:0),'255,70,30',a*.8)}}
};
/* a tap on something resting, or with nothing to do, only makes it twitch */
function useSpot(s){const S=SPOT[s.kind];if(s.cd>0||S.use(s)===false){s.nudge=.45;SFX.deny();return}s.cd=S.cool}
function spotAt(x,y){if(G.demo)return null;for(const s of G.spots){const S=SPOT[s.kind],r=S.r*UIZ;if(d2(x,y,s.x,s.y-S.h*.5)<r*r)return s}return null}
function drawSpot(c,s,t){const S=SPOT[s.kind];c.save();c.translate(s.x+(s.nudge>0?Math.sin(t*60)*2:0),s.y);(DEAD&&S.ddraw||S.draw)(c,s,t);c.restore()}
function drawSpotTop(c,s,t){const S=SPOT[s.kind];if(!S.dtop)return;c.save();c.translate(s.x,s.y);S.dtop(c,s,t);c.restore()}
function drawSpotsGround(c,t){const L=G.L;
  L.caves.forEach((cv_,i)=>{const soon=!G.demo&&G.spawns.some(q=>q.b===i&&q.t-G.waveT<2.4),a=soon?.6+.4*Math.sin(t*14):0;
    c.fillStyle='rgba(20,14,18,.35)';ell(c,cv_.x,cv_.y+3,30,15);c.fill();c.fillStyle='#6b6258';c.strokeStyle=OUT;c.lineWidth=1.6;for(let j=0;j<9;j++){const g=j*TAU/9+.4;ell(c,cv_.x+Math.cos(g)*25,cv_.y+Math.sin(g)*12,6,4.5);c.fill();c.stroke()}
    ell(c,cv_.x,cv_.y,21,10);fs(c,'#150f14',OUT,2);if(soon){glow(c,cv_.x,cv_.y,44,'255,70,50',a*.8);if(Math.random()<.4)part(cv_.x+rand(-18,18),cv_.y+rand(-6,6),rand(-20,20),rand(-70,-30),rand(.3,.6),rand(3,5),'#5b4636','chunk')}});
  for(const s of G.spots)if(!SPOT[s.kind].stand)drawSpot(c,s,t)}
function drawSpecialPlots(c,t){if(G.demo)return;
  /* a toll site: two milestones either side of the road and a line between them, waiting for a gate */
  for(const p of G.plots)if(p.toll&&!p.tower){const q=p.toll,nx=-Math.sin(q.a),ny=Math.cos(q.a),a=.5+.3*Math.sin(t*3+p.x),hov=G.hover===p;c.strokeStyle=`rgba(255,210,80,${.45+a*.5})`;c.lineWidth=hov?3.5:2.5;c.setLineDash([6,6]);c.lineDashOffset=-t*18;c.beginPath();c.moveTo(p.x-nx*24,p.y-ny*24);c.lineTo(p.x+nx*24,p.y+ny*24);c.stroke();c.setLineDash([]);
    for(const s of[-1,1]){const x=p.x+nx*24*s,y=p.y+ny*24*s;glow(c,x,y-6,18,'255,200,90',a*.6);rr(c,x-4,y-14,8,14,2);fs(c,DEAD?BONE:'#cfd3da',OUT,1.3);ell(c,x,y-16,4,4);fs(c,'#f4c542','#7a5207',1.2)}
    if(hov){c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=2;ell(c,p.x,p.y,34,15);c.stroke()}}
  for(const p of G.plots)if(p.special&&p.special!=='gate'&&!p.tower){const a=.5+.3*Math.sin(t*3);glow(c,p.x,p.y,40,'255,200,90',a*.7);c.strokeStyle=`rgba(255,210,80,${.6+a*.4})`;c.lineWidth=3;ell(c,p.x,p.y,34,15);c.stroke();
    c.lineWidth=2;for(let i=0;i<8;i++){const g=i*TAU/8+t*.5;c.beginPath();c.moveTo(p.x+Math.cos(g)*38,p.y+Math.sin(g)*17);c.lineTo(p.x+Math.cos(g)*46,p.y+Math.sin(g)*21);c.stroke()}}}
/* a small picture of a road tower or an easter egg, ready, for the toasts and the stage sheet */
function spotIcon(kind,size){const cv2=document.createElement('canvas');cv2.width=cv2.height=size*2;const c=cv2.getContext('2d');
  if(TOWERS[kind]){c.setTransform(2,0,0,2,size,size);c.translate(0,size*.42);c.scale(size/110,size/110);drawTower(c,kind,1,{t:1,fire:.3});return cv2}
  const gr=!SPOT[kind].stand;c.setTransform(2,0,0,2,size,gr?size:size*.95);c.scale(size/(gr?60:76),size/(gr?60:76));const q={kind,x:0,y:0,cd:0,act:0,nudge:0,path:0};drawSpot(c,q,1);if(DEAD)drawSpotTop(c,q,1);return cv2}
function drawExtrasTop(c,t){drawEngineTop(c,t);drawHexBeams(c,t);drawDrumNotes(c,t);
  if(G.heroSel&&G.hero&&!G.hero.dead&&G.ptr){const r=roadPoint(G.ptr.x,G.ptr.y,90);c.setLineDash([6,5]);c.lineDashOffset=-t*20;c.lineWidth=2.5;if(r){c.strokeStyle='rgba(140,200,255,.9)';ell(c,r.x,r.y,15,6);c.stroke();c.setLineDash([]);line(c,r.x,r.y,r.x,r.y-22,'rgba(223,229,238,.8)',2)}else{c.strokeStyle='rgba(255,120,110,.85)';ell(c,G.ptr.x,G.ptr.y,12,5);c.stroke()}c.setLineDash([])}for(const e of G.enemies)if(!e.dead&&((e.loomN|0)>0||e.webT>0))drawThreads(c,e,t);
  for(const tw of G.towers)if(tw.type==='obelisk'&&tw.beam&&!tw.beam.dead){const e=tw.beam,x0=tw.x,y0=tw.y-57*(tw.lms||1),x1=e.x,y1=aimY(e);c.lineCap='round';c.strokeStyle='rgba(255,170,60,.35)';c.lineWidth=11+Math.sin(t*30)*2;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();
      c.strokeStyle='rgba(255,225,140,.85)';c.lineWidth=5;c.stroke();c.strokeStyle='#fff';c.lineWidth=1.8;c.stroke();glow(c,x1,y1,18,'255,200,90',.9)}
  const h=G.hero;if(h){if(!h.dead&&h.hp<h.maxHp)bar(c,h.x,h.y-h.def.top[0]-22,40,h.hp/h.maxHp,true);
    if(h.moving||h.dead){c.strokeStyle='rgba(140,200,255,.9)';c.lineWidth=2.5;ell(c,h.tx,h.ty,14,6);c.stroke();line(c,h.tx,h.ty,h.tx,h.ty-24,'#dfe5ee',2);flag(c,h.tx,h.ty-24,t,'#2f72b3',14,8)}}
  for(const q of G.spots)if(G.rev?G.rev.isDead(q.x,q.y):DEAD)drawSpotTop(c,q,t);   /* what burns in the dark */
  if(G.demo)return;
  if(!G.sandbox&&!G.spawning&&!G.over&&G.wave<G.waves.length-1)for(const g of G.waves[G.wave+1])if(g[5]!=null){const cv_=G.L.caves[g[5]];c.save();c.translate(cv_.x,cv_.y-26);const pu=1+.08*Math.sin(t*5);c.scale(pu,pu);ell(c,0,0,15,15);fs(c,'#b7362c','#2b2130',2);drawSkull(c,0,-.5,.75);c.restore()}
  const ie=G.inspect;if(ie&&!ie.dead){c.strokeStyle='rgba(255,224,138,.95)';c.lineWidth=2.5;c.setLineDash([5,4]);c.lineDashOffset=-t*14;ell(c,ie.x,ie.y+1,ie.def.r+7,(ie.def.r+7)*.45);c.stroke();c.setLineDash([])}
}

/* ================= music: one track at a time, looped sample-exactly ================= */
/* six tracks (044-tracks.js): main, map, battle, and main_n, map_n, battle_n for the hollowed world, played at rate 1; a track with no _n version
   is slowed instead. They are stored scrambled; trackBytes unscrambles one when it is wanted. Each loops on its own bar grid */
const Music=(()=>{let want=null,cur=null,on=true,src=null,g=null,tok=0,playing=null,rate=1,hold=false,night=false;const cache=new Map(),keep=(navigator.deviceMemory||4)>=8?2:1;
  const bytes=n=>trackBytes(n);
  const nope=new Set(),pick=n=>{n=n&&night&&TRACK_PAK[n+'_n']?n+'_n':n;return n&&nope.has(n)?null:n},slow=n=>night&&!/_n$/.test(n||'')?.8:1;   /* the hollowed world's own version, or the same track slowed */
  function stop(){playing=null;tok++;if(src){try{src.stop()}catch(e){}try{src.disconnect()}catch(e){}src=null}cur=null}
  /* each track is stored as its opening, one pass of the loop and a moment of the next: [second the loop comes back in at (about), seconds one pass lasts].
     The join is made that far apart inside the music, where the two passes are the same sound; what comes before plays once, when the track starts */
  const LOOP=TRACK_LOOP;   /* written with the tracks (044-tracks.js) */
  /* more bass: everything under the first number (Hz) is lifted by the second (dB). 0 dB is the music as supplied */
  const BASS=[200,4];
  function begin(ac,b){if(src){try{src.stop()}catch(e){}}const d=b.getChannelData(0),sr=b.sampleRate,lim=Math.min(d.length,(sr*.2)|0);let i=0;
    while(i<lim&&Math.abs(d[i])<.0015)i++;   /* skip only the encoder's silent padding so the music starts at once */
    const [at,len]=LOOP[cur],L=Math.round(len*sr),d1=b.getChannelData(b.numberOfChannels-1);let ls=Math.round(at*sr),be=1e9;   /* come back in where the two passes agree best in the next fifth of a second, so the join does not click */
    for(let p=ls,e=p+(sr/5|0);p<e;p++){let m=0;for(let q=-8;q<8;q++){const x=d[p+q]-d[p+L+q],y=d1[p+q]-d1[p+L+q];m+=x*x+y*y}if(m<be){be=m;ls=p}}
    src=ac.createBufferSource();src.buffer=b;rate=slow(cur);src.playbackRate.value=rate;src.loop=true;src.loopStart=ls/sr;src.loopEnd=(ls+L)/sr;if(!g){const o=ac.createGain();o.gain.value=.42;o.connect(ac.destination);g=ac.createBiquadFilter();g.type='lowshelf';g.frequency.value=BASS[0];g.gain.value=BASS[1];g.connect(o)}src.connect(g);src.start(0,i/sr);playing=cur}
  function play(n){const ac=SFX.ac;if(!ac||ac.state!=='running')return;const my=++tok;cur=n;if(cache.has(n)){begin(ac,cache.get(n));return}
    ac.decodeAudioData(bytes(n),b=>{cache.set(n,b);while(cache.size>keep){const k=[...cache.keys()].find(x=>x!==n);cache.delete(k)}if(my===tok)begin(ac,b)},()=>{nope.add(n);if(my===tok)cur=null})}   /* a browser that cannot decode it (Opus on an old iPhone) gets no music, not a decode every half second */
  function sync(){const t=on&&!SFX.muted&&!hold?pick(want):null;if(t===cur)return;stop();if(t)play(t)}
  setInterval(sync,500);
  return{start(n){want=n;hold=false;sync()},   /* a screen asking for music ends any hold (else leaving the dawn scene early would leave the music silent) */
    setOn(v){on=v;sync()},get on(){return on},get loop(){return src?[src.loopStart,src.loopEnd,playing]:null},
    /* the hollowed world plays a track's _n version, or the same track slowed (which drops its pitch); hold(true) is silence until hold(false) */
    setDead(v){night=!!v;rate=slow(cur);if(src)src.playbackRate.value=rate;sync()},hold(v){hold=!!v;sync()},
    /* true once the wanted track is audible, or when nothing is going to play */
    ready(){const t=on&&!SFX.muted&&!hold?pick(want):null;return !t||!SFX.ac||SFX.ac.state!=='running'||playing===t}};
})();
