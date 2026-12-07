/* ================= the roads' set pieces =================
   SCENE_ART: the big pieces of each road's landscape, one section per road (fen, vale, ash, frost, dunes). Placed and painted by 0489s-scenery.js. */
var SCENE_ART=window.SCENE_ART||(window.SCENE_ART={});

/* ---------------- fen: the Blackmire Fork ---------------- */
/* the Blackmire Fork's (fen) big set pieces, for SCENE_ART.
   stilthut  a marsh witch's hut on stilts over a small dark pool (dead: a hut of bones and stitched hide over a blood pool)
   willow    a giant hollow swamp willow, its roots in a pool (dead: grey and bare, hung with rags)
   ruin      a sunken watchtower standing in the pond (dead: blood water, skull carvings)
   stones    a ring of mossy standing stones, one fallen, a trilithon, an altar (dead: blood runes, skulls)
   Each: draw(c,D,R) the static picture, live(c,t,D,q) what moves. Origin = the middle of the base on the ground. live reads no q fields.
   Helpers are prefixed rd3_. */
var SCENE_ART=window.SCENE_ART||(window.SCENE_ART={});

/* ---------- small helpers ---------- */
function rd3_pt(c,p){c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath()}
function rd3_fl(c,p,col){c.beginPath();rd3_pt(c,p);c.fillStyle=col;c.fill()}
function rd3_pg(c,p,col,lw){poly(c,p);fs(c,col,OUT,lw||2.2)}
function rd3_sg(c,s,col,lw){c.beginPath();for(let i=0;i<s.length;i+=4){c.moveTo(s[i],s[i+1]);c.lineTo(s[i+2],s[i+3])}c.strokeStyle=col;c.lineWidth=lw;c.lineCap='round';c.lineJoin='round';c.stroke()}
function rd3_bm(c,s,col,w,o){rd3_sg(c,s,OUT,w+(o||2.6));rd3_sg(c,s,col,w)}
function rd3_pl(c,p,col,w,o){for(const k of[0,1]){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.strokeStyle=k?col:OUT;c.lineWidth=k?w:w+(o==null?2.6:o);c.lineCap='round';c.lineJoin='round';c.stroke()}}
function rd3_dt(c,L,col){c.beginPath();for(const e of L){c.moveTo(e[0]+e[2],e[1]);c.ellipse(e[0],e[1],e[2],e[3]||e[2],e[4]||0,0,TAU)}c.fillStyle=col;c.fill()}
/* stroke the whole path dark and wide, then fill: a cluster with one outline round it */
function rd3_sf(c,col,lw){c.lineJoin='round';c.lineCap='round';c.strokeStyle=OUT;c.lineWidth=lw;c.stroke();c.fillStyle=col;c.fill()}
/* points along a quadratic curve with a width: [x,y,w,...] */
function rd3_qp(x0,y0,cx,cy,x1,y1,w0,w1,n){const o=[];n=n||10;for(let i=0;i<=n;i++){const u=i/n,v=1-u;o.push(v*v*x0+2*v*u*cx+u*u*x1,v*v*y0+2*v*u*cy+u*u*y1,w0+(w1-w0)*u)}return o}
/* a tapered limb along [x,y,w,...] */
function rd3_tpath(c,P){const n=P.length/3,A=[],B=[];for(let i=0;i<n;i++){const a=Math.max(0,i-1),b=Math.min(n-1,i+1);let dx=P[b*3]-P[a*3],dy=P[b*3+1]-P[a*3+1];const d=Math.hypot(dx,dy)||1,w=P[i*3+2]/2;dx/=d;dy/=d;
    A.push(P[i*3]-dy*w,P[i*3+1]+dx*w);B.push(P[i*3]+dy*w,P[i*3+1]-dx*w)}
  c.moveTo(A[0],A[1]);for(let i=2;i<A.length;i+=2)c.lineTo(A[i],A[i+1]);for(let i=B.length-2;i>=0;i-=2)c.lineTo(B[i],B[i+1]);c.closePath()}
function rd3_tp(c,P,col,lw){c.beginPath();rd3_tpath(c,P);fs(c,col,OUT,lw||2.2)}
function rd3_qc(c,x0,y0,cx,cy,x1,y1,col,w,o){for(const k of[0,1]){if(!k&&o===0)continue;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(cx,cy,x1,y1);c.strokeStyle=k?col:OUT;c.lineWidth=k?w:w+(o||2.4);c.lineCap='round';c.stroke()}}

/* grass tufts at the foot of things: blades outlined as one clump */
function rd3_tuft(c,x,y,s,col,hi){c.beginPath();for(const b of[[-4,-8,-5],[-2,-13,-3],[0,-15,0],[2,-12,3],[4,-8,6],[-1,-10,-1]]){const bx=x+b[0]*s,tx=x+(b[0]+b[2])*s,ty=y+b[1]*s,w=1.25*s;
    c.moveTo(bx-w,y+.5);c.quadraticCurveTo(bx-w*.4+b[2]*s*.15,y+b[1]*s*.55,tx,ty);c.quadraticCurveTo(bx+w*.5+b[2]*s*.2,y+b[1]*s*.5,bx+w,y+.5);c.closePath()}
  rd3_sf(c,col,2.2*Math.min(1,s));if(hi)rd3_sg(c,[x-s,y-1,x-2.6*s,y-9*s,x+.6*s,y-2,x+.4*s,y-11*s],hi,.9*s)}
/* reeds: blades and two or three cattails */
function rd3_reeds(c,x,y,s,P,R,n){n=n||7;const B=[];for(let i=0;i<n;i++){const u=(i-(n-1)/2)/((n-1)/2||1);B.push([u*8*s+(R()-.5)*3*s,(24+R()*22)*s*(1-Math.abs(u)*.35),u*12*s+(R()-.5)*8*s])}
  const heads=[B[Math.floor(n*.3)],B[Math.floor(n*.6)]];
  c.beginPath();for(const q of heads){c.moveTo(x+q[0],y);c.quadraticCurveTo(x+q[0]+q[2]*.1,y-q[1]*.7,x+q[0]+q[2]*.25,y-q[1]*1.25)}c.strokeStyle=OUT;c.lineWidth=3.4*s;c.stroke();c.strokeStyle=P.reedD;c.lineWidth=1.4*s;c.stroke();
  for(const q of heads){const hx=x+q[0]+q[2]*.22,hy=y-q[1]*1.12;rr(c,hx-2.4*s,hy-6*s,4.8*s,12*s,2.4*s);fs(c,P.cat,OUT,1.4*s);rd3_sg(c,[hx-1*s,hy-4.5*s,hx-1*s,hy+3*s],P.catL,1*s)}
  c.beginPath();for(const q of B){const w=1.7*s;c.moveTo(x+q[0]-w,y+1);c.quadraticCurveTo(x+q[0]+q[2]*.25-w*.3,y-q[1]*.65,x+q[0]+q[2],y-q[1]);c.quadraticCurveTo(x+q[0]+q[2]*.25+w*.8,y-q[1]*.55,x+q[0]+w,y+1);c.closePath()}
  rd3_sf(c,P.reed,2.4*s);c.beginPath();for(const q of B)if(q[2]<0){c.moveTo(x+q[0],y-2);c.quadraticCurveTo(x+q[0]+q[2]*.2,y-q[1]*.6,x+q[0]+q[2]*.9,y-q[1]*.92)}c.strokeStyle=P.reedL;c.lineWidth=.9*s;c.stroke()}
/* a lily pad (with a flower, sometimes) */
function rd3_lily(c,x,y,r,P,fl){c.save();c.translate(x,y);c.scale(1,.5);c.beginPath();c.moveTo(0,0);c.arc(0,0,r,.35,TAU-.15);c.closePath();c.restore();fs(c,P.pad,P.padO,1.4);
  c.beginPath();for(const a of[.9,1.9,2.9,3.9,4.9,5.7]){c.moveTo(x,y);c.lineTo(x+Math.cos(a)*r*.8,y+Math.sin(a)*r*.4)}c.strokeStyle=P.padL;c.lineWidth=.8;c.stroke();
  if(fl){for(let i=0;i<6;i++){const a=i/6*TAU;c.save();c.translate(x-r*.2+Math.cos(a)*2.6,y-3+Math.sin(a)*1.2);c.rotate(a);ell(c,1.6,0,3.2,1.6);c.restore();fs(c,P.flw,OUT,.9)}ell(c,x-r*.2,y-3.6,1.8,1.4);c.fillStyle=P.flwC;c.fill()}}
/* a red toadstool (or the dead's pale one) */
function rd3_shroom(c,x,y,s,cap,dot){rr(c,x-2.4*s,y-10*s,4.8*s,10.5*s,2*s);fs(c,'#efe6d2',OUT,1.3);c.beginPath();c.moveTo(x-10*s,y-9*s);c.quadraticCurveTo(x-9*s,y-21*s,x,y-21*s);c.quadraticCurveTo(x+9*s,y-21*s,x+10*s,y-9*s);c.quadraticCurveTo(x,y-7*s,x-10*s,y-9*s);c.closePath();fs(c,cap,OUT,1.5);
  rd3_dt(c,[[x-4*s,y-15*s,2*s,1.5*s],[x+3*s,y-17.5*s,1.5*s,1.2*s],[x+5.5*s,y-12.5*s,1.3*s,1*s]],dot);c.beginPath();c.moveTo(x-7*s,y-13*s);c.quadraticCurveTo(x-5*s,y-19*s,x,y-19.5*s);c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1.2*s;c.stroke()}
/* pebbles in a little heap */
function rd3_peb(c,L,col,hi){for(const q of L){ell(c,q[0],q[1],q[2],q[2]*.62);fs(c,col,OUT,1.1)}rd3_dt(c,L.map(q=>[q[0]-q[2]*.3,q[1]-q[2]*.25,q[2]*.45,q[2]*.22]),hi)}
/* a pool: a mud halo, the bank, dark water, the lighter middle, the far bank's shade, glints */
function rd3_pool(c,x,y,rx,ry,P,R){c.fillStyle=P.halo;ell(c,x+3,y+3,rx+14,ry+9);c.fill();
  c.beginPath();for(let i=0;i<=40;i++){const a=i/40*TAU,k=1+Math.sin(a*5+1.3)*.025+Math.sin(a*9)*.015;c.lineTo(x+Math.cos(a)*(rx+10)*k,y+Math.sin(a)*(ry+8)*k)}c.closePath();c.fillStyle=P.bank;c.fill();
  c.beginPath();c.ellipse(x,y+1,rx+9,ry+7,0,.1,Math.PI-.1);c.strokeStyle=P.bankL;c.lineWidth=2.4;c.stroke();
  ell(c,x,y,rx,ry);c.fillStyle=P.w0;c.fill();c.save();ell(c,x,y,rx,ry);c.clip();
  ell(c,x-rx*.05,y+ry*.16,rx*.84,ry*.74);c.fillStyle=P.w1;c.fill();ell(c,x-rx*.1,y+ry*.3,rx*.5,ry*.4);c.fillStyle=P.w2;c.fill();
  c.fillStyle=P.wSh;ell(c,x,y-ry*.98,rx*1.08,ry*.5);c.fill();
  c.restore();c.beginPath();c.ellipse(x,y,rx,ry,0,Math.PI+.15,TAU-.15);c.strokeStyle=P.wEdge;c.lineWidth=2;c.stroke()}
function rd3_glints(c,L,col){c.beginPath();for(const q of L){c.moveTo(q[0]-q[2],q[1]);c.quadraticCurveTo(q[0],q[1]-1.6,q[0]+q[2],q[1])}c.strokeStyle=col;c.lineWidth=1.3;c.lineCap='round';c.stroke()}
/* a ring on water */
function rd3_ring(c,x,y,r,col,lw){c.beginPath();c.ellipse(x,y,r,r*.36,0,0,TAU);c.strokeStyle=col;c.lineWidth=lw||1.2;c.stroke()}

/* ======================= 1. the stilt hut ======================= */
function rd3_hutPal(D){return D?{
    halo:'rgba(20,6,8,.35)',bank:'#2a1a1a',bankL:'#3d2a28',w0:'#2c0406',w1:'#4a060a',w2:'#5e0a0e',wSh:'rgba(10,0,2,.45)',wEdge:'rgba(0,0,0,.4)',wHi:'rgba(255,110,100,.4)',wHi2:'rgba(255,110,100,.2)',uw:'rgba(150,100,90,',ref:'rgba(0,0,0,.35)',
    st:'#c9c0a6',stL:'#e2dac2',stD:'#958c78',dk:'#4a403a',dkL:'#5e534b',dkD:'#2e2824',
    wall:'#a8887a',wallL:'#c0a08e',wallD:'#7e6256',wallS:'#6a5048',patch:['#9c7a6a','#b8987c','#8e7470','#a88c80'],seam:'#4a1c1c',
    th:'#8a6a5c',thL:'#a6846f',thD:'#5e4640',thS:'#6e5248',moss:'#4e4a3c',mossL:'#686050',
    glow:'255,50,30',glass:'#ff4a33',glassL:'#ffc0a8',frame:'#3a2a26',door:'#3e302c',doorL:'#56443e',iron:'#6a6470',
    pot:'#2a262e',potL:'#4a4450',brew:'#a3151a',brewL:'#e0453a',fire:'#ff4a2a',
    chim:'#5d5560',chimL:'#787080',chimD:'#3a343c',reed:'#5a5446',reedL:'#7a7262',reedD:'#3e3a30',cat:'#3a2a26',catL:'#5a4038',
    pad:'#4a4c3e',padO:'#1e1a18',padL:'rgba(20,20,10,.4)',flw:'#d8d0bc',flwC:'#9c0f14',
    rope:'#7a6a58',boat:'#5a524c',boatL:'#706860',boatD:'#3a3430',boatIn:'#2e2824',tuft:'#3a4434',tuftH:'rgba(150,140,110,.4)',rock:'#5d5560',rockL:'#7a7280',herb:'#3a3a2e',
    shroom:'#c8bfae',shroomD:'#9c0f14'}:{
    halo:'rgba(40,52,28,.3)',bank:'#3e4a2c',bankL:'#5a6638',w0:'#203e36',w1:'#2c5246',w2:'#346052',wSh:'rgba(10,25,20,.4)',wEdge:'rgba(10,20,15,.45)',wHi:'rgba(190,235,210,.55)',wHi2:'rgba(190,235,210,.25)',uw:'rgba(80,90,62,',ref:'rgba(10,20,18,.35)',
    st:'#6e5440',stL:'#8c6c50',stD:'#4c3a2c',dk:'#8a6a4c',dkL:'#a8875f',dkD:'#5e4632',
    wall:'#8b7158',wallL:'#a58a6c',wallD:'#5e4a3a',wallS:'#6e5844',patch:['#7d6650','#9a7f62','#6f5b48','#a08868'],seam:'#3e2e22',
    th:'#b49a56',thL:'#d2b974',thD:'#8a7238',thS:'#9c8446',moss:'#5f8a46',mossL:'#7fa95a',
    glow:'255,200,90',glass:'#ffd56a',glassL:'#fff3b8',frame:'#4e3a2a',door:'#5c4230',doorL:'#74563e',iron:'#4a4650',
    pot:'#34303a',potL:'#5a5664',brew:'#8fd84a',brewL:'#cdf47c',fire:'#ff9a3c',
    chim:'#8c8478',chimL:'#aaa294',chimD:'#686056',reed:'#6f9a4c',reedL:'#9cc46a',reedD:'#4e6e36',cat:'#2a2430',catL:'#4a4252',
    pad:'#5f9a4c',padO:'#2f5a34',padL:'rgba(30,70,30,.5)',flw:'#f6c1d8',flwC:'#ffe27a',
    rope:'#b8955e',boat:'#8a6240',boatL:'#a87c52',boatD:'#6a4a30',boatIn:'#5a3e28',tuft:'#4e7a3e',tuftH:'rgba(200,230,140,.45)',rock:'#8f9298',rockL:'#b4b7bd',herb:'#6f9a4c',
    shroom:'#c8443a',shroomD:'#fff'}}
/* the hut leans: x shifts right as it rises above the deck */
function rd3_lean(x,y){return[x-.06*(y+80),y]}
function rd3_stilthut(c,D,R){const P=rd3_hutPal(D);c.lineCap='round';c.lineJoin='round';
  /* ground shadow, the pool and its bank */
  c.fillStyle='rgba(20,20,45,.2)';ell(c,6,28,160,46);c.fill();
  rd3_pool(c,0,24,150,40,P,R);
  /* the hut's reflection and the deck's shade on the water */
  c.save();ell(c,0,24,150,40);c.clip();c.fillStyle=P.ref;rd3_fl(c,[-140,22,74,40,116,18,-100,6],P.ref);ell(c,-10,26,120,16);c.fill();
  c.fillStyle=D?'rgba(255,40,30,.12)':'rgba(255,215,120,.16)';ell(c,44,52,10,4);c.fill();ell(c,44,60,6,2.4);c.fill();c.restore();
  /* back stilts (darker), with rings where they meet the water */
  const FS=[-136,-70,-4,64],BS=FS.map(x=>x+40);
  for(const x of BS){rd3_ring(c,x,18,10,P.wHi,1);rd3_pg(c,[x-5,-92,x+5,-92,x+5.5,18,x-5.5,18],P.stD,2.2);if(!D)rd3_fl(c,[x-4.5,6,x+4.5,6,x+5,18,x-5,18],'rgba(60,90,50,.6)')}
  rd3_bm(c,[BS[0],-40,BS[1],0,BS[2],-40,BS[3],0],P.stD,3.2);
  /* the deck: its underside beams, top, front fascia */
  rd3_pg(c,[-142,-76,72,-76,112,-96,-102,-96],P.dk,2.6);
  {const s=[];for(let i=1;i<14;i++){const u=i/14;s.push(-142+214*u,-76,-102+214*u,-96)}rd3_sg(c,s,P.dkD,1.1);const h=[];for(let i=0;i<14;i++){const u=(i+.3)/14;h.push(-141+214*u,-77,-138+214*u,-79)}rd3_sg(c,h,P.dkL,1.2)}
  rd3_fl(c,[-142,-76,72,-76,76,-78,-138,-78],'rgba(255,240,200,.15)');
  rr(c,-146,-78,222,9,2);fs(c,P.dkD,OUT,2.4);rd3_sg(c,[-142,-75,72,-75],P.dk,1.4);
  rd3_dt(c,FS.map(x=>[x,-73.5,1.4]),P.iron);
  if(!D){for(const q of[[-118,14],[-96,9],[-40,16],[-22,10],[24,13],[44,8]]){rd3_tp(c,[q[0],-70,4,q[0]+1.5,-70+q[1]*.5,3,q[0]-.5,-70+q[1],.6],'#7a9a5e',1.2)}}
  else{for(const q of[[-110,7],[-30,10],[30,6],[50,9]])drip(c,q[0],-70,q[1],1.3)}
  /* front stilts and braces */
  for(const x of FS){rd3_ring(c,x,38,13,P.wHi,1.3);rd3_ring(c,x,38,20,D?'rgba(255,110,100,.18)':'rgba(190,235,210,.22)',1);
    if(D){/* a long bone: shaft and knuckled ends */
      rd3_pg(c,[x-4.5,-70,x+4.5,-70,x+5,36,x-5,36],P.st,2.4);rd3_fl(c,[x+1,-68,x+4.5,-68,x+5,36,x+1.4,36],P.stD);rd3_sg(c,[x-2.4,-60,x-2.4,30],P.stL,1.4);
      for(const yy of[-64]){ell(c,x-4,yy,5,5);fs(c,P.st,OUT,1.8);ell(c,x+4,yy,5,5);fs(c,P.st,OUT,1.8)}rd3_dt(c,[[x-5,-65.5,1.6,1.3]],P.stL);
      rd3_sg(c,[x-2,-20,x+1,-14,x+1,-14,x-1,-8],'rgba(80,60,50,.6)',.9)}
    else{rd3_pg(c,[x-5.5,-70,x+5.5,-70,x+6,36,x-6,36],P.st,2.4);rd3_fl(c,[x+1.5,-70,x+5.5,-70,x+6,36,x+2,36],P.stD);rd3_sg(c,[x-3,-64,x-3,30],P.stL,1.5);
      rd3_sg(c,[x-1,-44,x+3,-40,x-2,-12,x+2,-6,x+1,10,x+4,14],'rgba(40,25,15,.5)',.9);rd3_dt(c,[[x+1,-30,1.6,2.2]],'rgba(40,25,15,.55)');
      rd3_fl(c,[x-5.6,18,x+5.6,18,x+6,36,x-6,36],'rgba(70,100,50,.75)');rd3_dt(c,[[x-3,20,2,3],[x+2,24,1.6,2.6]],'rgba(110,150,70,.7)')}}
  for(const x of FS)rd3_ghost(c,x-6,x+6,36,2.2,P,()=>c.rect(x-6,30,12,30),12);
  if(D){for(const b of[[-70,-60,-4,8],[-4,-60,-70,8],[-4,-56,64,4]]){rd3_bm(c,b,P.st,3.4);rd3_dt(c,[[b[0],b[1],3.4],[b[2],b[3],3.4]],P.st)}}
  else rd3_bm(c,[-70,-60,-4,8,-4,-60,-70,8,-4,-56,64,4,-136,-50,-70,-12],P.st,3.2);
  /* a wicker fish trap hanging under the deck (a cage with a skull in the dark) */
  {const x=30,y=-30;rd3_sg(c,[x,-70,x,y-12],P.rope,1.2);if(D){rr(c,x-9,y-12,18,22,3);c.strokeStyle=OUT;c.lineWidth=3.4;c.stroke();drawSkull(c,x,y,.55);rr(c,x-9,y-12,18,22,3);c.strokeStyle='#6a6470';c.lineWidth=1.6;c.stroke();rd3_sg(c,[x-3,y-12,x-3,y+10,x+3,y-12,x+3,y+10],'#6a6470',1.4);drip(c,x+2,y+10,6,1.2)}
    else{c.beginPath();c.moveTo(x-5,y-12);c.quadraticCurveTo(x-11,y,x-6,y+12);c.lineTo(x+6,y+12);c.quadraticCurveTo(x+11,y,x+5,y-12);c.closePath();fs(c,'#b8955e',OUT,2);rd3_sg(c,[x-9,y-4,x+9,y-4,x-9,y+3,x+9,y+3,x-7,y+9,x+7,y+9],'rgba(110,70,30,.6)',1);rd3_sg(c,[x-2,y-12,x-3,y+12,x+2,y-12,x+3,y+12],'rgba(110,70,30,.45)',.9);ell(c,x,y-12,5,1.6);fs(c,'#8a6a3a',OUT,1.2)}}
  /* the hut, leaning */
  c.save();c.translate(0,-80);c.transform(1,0,-.06,1,0,0);c.translate(0,80);
  const xl=-34,xr=64,yb=-80,ye=-158,xa=15,ya=-222,vx=36,vy=-18,k=(ye-ya)/((xr-xl)/2),yo=ya-12*Math.sqrt(1+k*k),yE=ye+8,dx=(yE-yo)/k,xol=xa-dx,xor=xa+dx;
  /* side wall in shade */
  rd3_pg(c,[xr,yb,xr+vx,yb+vy,xr+vx,ye+vy,xr,ye],P.wallS,2.4);
  if(D){rd3_fl(c,[xr+6,yb-10,xr+28,yb-21,xr+30,yb-50,xr+8,yb-40],P.wallD);rd3_sg(c,[xr+6,yb-10,xr+28,yb-21,xr+28,yb-21,xr+30,yb-50,xr+30,yb-50,xr+8,yb-40],P.seam,1);
    {const s=[];for(let i=0;i<7;i++){const u=(i+.5)/7,x=xr+6+22*u,y=yb-10-11*u;s.push(x-1,y-2,x+1,y+2)}rd3_sg(c,s,P.seam,.9)}
    rd3_bm(c,[xr+vx*.5,yb+vy*.5,xr+vx*.5,ye+vy*.5],P.stD,2.6)}
  else{const s=[];for(let i=1;i<5;i++){const x=xr+vx*i/5,y=vy*i/5;s.push(x,yb+y,x,ye+y)}rd3_sg(c,s,'rgba(30,20,12,.45)',1.1);rd3_bm(c,[xr,yb-36,xr+vx,yb-36+vy],P.wallD,2.2)}
  {const wx=xr+15,wy=-130;poly(c,[wx,wy,wx+11,wy-5.5,wx+11,wy+9,wx,wy+14.5]);fs(c,D?'#5a0a0c':'#6a5020',OUT,1.6);if(!D){rd3_fl(c,[wx+1.5,wy+1.5,wx+9.5,wy-2.5,wx+9.5,wy+7.5,wx+1.5,wy+11.5],'rgba(255,210,110,.75)')}else rd3_fl(c,[wx+1.5,wy+1.5,wx+9.5,wy-2.5,wx+9.5,wy+7.5,wx+1.5,wy+11.5],'rgba(255,60,40,.6)');rd3_sg(c,[wx+5.5,wy-2.6,wx+5.5,wy+11.6],P.frame,1.4)}
  /* the roof's side, thatched (or hide), patched */
  const rs=[xa,yo,xa+vx,yo+vy,xor+vx,yE+vy,xor,yE];
  c.beginPath();c.moveTo(xa,yo);c.lineTo(xa+vx,yo+vy);c.lineTo(xor+vx,yE+vy);for(let i=1;i<=9;i++){const u=i/9;c.lineTo(xor+vx*(1-u),yE+vy*(1-u)+(i%2?3.4:0))}c.closePath();fs(c,P.thS,OUT,2.8);
  c.save();c.beginPath();rd3_pt(c,rs);c.clip();
  if(D){rd3_fl(c,[xa+14,yo-2,xa+30,yo-10,xa+46,yo+30,xa+30,yo+40],P.th);rd3_fl(c,[xa+40,yo+40,xa+70,yo+26,xa+80,yo+60,xa+50,yo+70],P.thD);
    const s=[];for(const sm of[[xa+14,yo-2,xa+30,yo+40],[xa+30,yo-10,xa+46,yo+30],[xa+40,yo+40,xa+50,yo+70],[xa+70,yo+26,xa+80,yo+60]]){const n=8;for(let i=0;i<n;i++){const u=(i+.5)/n,x=sm[0]+(sm[2]-sm[0])*u,y=sm[1]+(sm[3]-sm[1])*u;s.push(x-2,y-1,x+2,y+1)}s.push(sm[0],sm[1],sm[2],sm[3])}rd3_sg(c,s,P.seam,1)}
  else{const s=[];for(let i=1;i<8;i++){const u=i/8;s.push(xa+(xor-xa)*u,yo+(yE-yo)*u,xa+vx+(xor-xa)*u,yo+vy+(yE-yo)*u)}rd3_sg(c,s,'rgba(110,80,25,.55)',1.2);
    const h=[];for(let i=0;i<40;i++){const u=R(),a=R(),x=xa+(xor-xa)*a+vx*u,y=yo+(yE-yo)*a+vy*u;h.push(x,y,x+3.4,y+4.4)}rd3_sg(c,h,'rgba(255,240,180,.55)',1);
    const d=[];for(let i=0;i<30;i++){const u=R(),a=R(),x=xa+(xor-xa)*a+vx*u,y=yo+(yE-yo)*a+vy*u;d.push(x,y,x+3,y+4)}rd3_sg(c,d,'rgba(90,60,20,.45)',1);
    /* a patch of newer straw, a nailed plank */
    rd3_pg(c,[xa+22,yo+18,xa+40,yo+9,xa+52,yo+30,xa+34,yo+39],'#cbb066',1.6);rd3_sg(c,[xa+26,yo+22,xa+38,yo+15,xa+30,yo+28,xa+43,yo+21,xa+34,yo+34,xa+47,yo+27],'rgba(140,100,30,.6)',1);
    rd3_pg(c,[xa+52,yo+52,xa+78,yo+39,xa+81,yo+46,xa+55,yo+59],'#7a5a3e',1.6);rd3_dt(c,[[xa+56,yo+53,1.1],[xa+76,yo+43,1.1]],'#3a3440')}
  /* moss along the ridge */
  {const L=[];for(let i=0;i<7;i++){const u=i/6;L.push([xa+vx*u+2,yo+vy*u+5,6-u*2,4])}c.beginPath();for(const q of L){c.moveTo(q[0]+q[2],q[1]);c.ellipse(q[0],q[1],q[2],q[3],0,0,TAU)}rd3_sf(c,P.moss,2.4);rd3_dt(c,L.map(q=>[q[0]-1.5,q[1]-1.5,q[2]*.5,q[3]*.4]),P.mossL)}
  c.restore();
  /* the chimney: crooked stones (stacked with skulls in the dark) rising out of the thatch, a pot on top */
  {const C=[[76,-180],[72,-210],[79,-236],[75,-254]];ell(c,77,-182,15,6);c.fillStyle='rgba(30,20,10,.35)';c.fill();
    for(let i=0;i<3;i++){const a=C[i],b=C[i+1];rd3_pg(c,[a[0]-10,a[1],a[0]+10,a[1],b[0]+10,b[1],b[0]-10,b[1]],P.chim,2.4);rd3_fl(c,[a[0]+4,a[1],a[0]+10,a[1],b[0]+10,b[1],b[0]+4,b[1]],P.chimD);
      const s=[];for(let j=1;j<4;j++){const u=j/4,x0=a[0]+(b[0]-a[0])*u,y0=a[1]+(b[1]-a[1])*u;s.push(x0-9,y0,x0+9,y0);const ox=(j%2?-3:4);s.push(x0+ox,y0,x0+ox,y0-(a[1]-b[1])/4)}rd3_sg(c,s,'rgba(30,25,30,.45)',1);
      rd3_sg(c,[a[0]-7,a[1]-3,b[0]-7,b[1]+3],P.chimL,1.6);if(D)drawSkull(c,(a[0]+b[0])/2-1,(a[1]+b[1])/2+1,.48)}
    rr(c,62,-260,26,8,2.5);fs(c,P.chimD,OUT,2.2);rr(c,66,-268,18,9,3);fs(c,P.chimL,OUT,2);ell(c,75,-268,7,2.2);c.fillStyle='#1a1418';c.fill();
    if(!D){rd3_dt(c,[[69,-200,3,2],[82,-228,2.6,1.8]],P.moss);rd3_dt(c,[[64,-262,1.4],[86,-258,1.4]],'rgba(20,20,20,.5)')}
    /* the thatch (hide) gathered round its foot */
    c.beginPath();for(let i=0;i<7;i++){const x=63+i*4.4,y=-178+Math.sin(i*1.7)*1.5;c.moveTo(x-3,y+3);c.quadraticCurveTo(x,y-7,x+3,y+3);c.closePath()}rd3_sf(c,P.th,2.2);
    if(!D)rd3_sg(c,[66,-176,68,-181,74,-175,76,-181,82,-176,84,-180],'rgba(110,80,25,.6)',1)}
  /* front gable wall */
  rd3_pg(c,[xl,yb,xr,yb,xr,ye,xa,ya,xl,ye],P.wall,2.6);
  c.save();c.beginPath();rd3_pt(c,[xl,yb,xr,yb,xr,ye,xa,ya,xl,ye]);c.clip();
  if(D){/* stitched hide patches over a bone frame */
    const pt=[[xl-2,yb-34,10,yb-30,6,ye-6,xl-2,ye-4],[10,yb-30,xr+2,yb-36,xr+2,ye-2,8,ye-8],[xl-2,yb+2,26,yb+2,22,yb-34,xl-2,yb-36],[22,yb+2,xr+2,yb+2,xr+2,yb-38,20,yb-32],[xa-30,ye-6,xa+28,ye-4,xa+6,ya-4,xa-6,ya]];
    pt.forEach((p,i)=>{rd3_fl(c,p,P.patch[i%4]);c.beginPath();rd3_pt(c,p);c.strokeStyle=P.seam;c.lineWidth=1.2;c.stroke();
      const s=[];for(let j=0;j<p.length;j+=2){const ax=p[j],ay=p[j+1],bx=p[(j+2)%p.length],by=p[(j+3)%p.length],L=Math.hypot(bx-ax,by-ay),n=Math.floor(L/7),nx=-(by-ay)/L*2.2,ny=(bx-ax)/L*2.2;for(let m=1;m<n;m++){const u=m/n,x=ax+(bx-ax)*u,y=ay+(by-ay)*u;s.push(x-nx,y-ny,x+nx,y+ny)}}rd3_sg(c,s,P.seam,1)});
    rd3_dt(c,[[xl+8,yb-56,3,2],[xr-10,yb-20,2.4,1.6],[xa+8,ye-28,2,1.4]],'rgba(110,60,50,.5)');
    rd3_bm(c,[xl+3,yb,xl+3,ye,xr-3,yb,xr-3,ye,xl,ye+2,xr,ye+2],P.st,3.4);rd3_dt(c,[[xl+3,ye+2,4],[xr-3,ye+2,4],[xl+3,yb-2,4],[xr-3,yb-2,4]],P.st)}
  else{const s=[],h=[];let x=xl+2;while(x<xr-2){const w=9+R()*4;x+=w;if(x>=xr-3)break;s.push(x,yb,x+(R()-.5)*1.5,ya-10);h.push(x+1.4,yb-3,x+1.4,ye+4)}rd3_sg(c,s,'rgba(40,25,15,.55)',1.1);rd3_sg(c,h,'rgba(255,230,190,.2)',1.2);
    rd3_dt(c,[[xl+12,yb-50,1.6,2.4],[xr-14,yb-18,1.4,2],[xa-6,ye-24,1.6,2.2],[xa+16,ye-6,1.3,1.9]],'rgba(40,25,15,.5)');
    rd3_fl(c,[xl,yb,xr,yb,xr,yb-14,xl,yb-9],'rgba(60,90,50,.35)');rd3_dt(c,[[xl+6,yb-4,6,3],[xr-12,yb-5,5,2.6],[xl+28,yb-3,4,2]],'rgba(95,138,70,.7)');
    rd3_bm(c,[xl,yb-38,xr,yb-42],P.wallD,2.4);rd3_dt(c,[[xl+4,yb-38.4,1],[xr-4,yb-41.6,1]],P.iron);
    rd3_pg(c,[xr-24,ye+14,xr-4,ye+8,xr-3,ye+14,xr-23,ye+20],P.patch[3],1.4);rd3_dt(c,[[xr-21,ye+15,.9],[xr-6,ye+11,.9]],P.iron)}
  c.restore();
  /* the door, crooked, arched */
  {const x0=-24,x1=2,top=-132;c.beginPath();c.moveTo(x0,yb);c.lineTo(x0+1,top+12);c.quadraticCurveTo(x0+2,top-1,(x0+x1)/2+1,top-1);c.quadraticCurveTo(x1+1,top,x1,top+12);c.lineTo(x1+1,yb);c.closePath();fs(c,P.door,OUT,2.4);
    c.save();c.clip();rd3_sg(c,[x0+7,yb,x0+7,top,x0+14,yb,x0+14,top,x0+20,yb,x0+20,top],'rgba(20,10,5,.5)',1.1);rd3_sg(c,[x0+2,yb-4,x0+2,top+8],P.doorL,1.4);rd3_bm(c,[x0,yb-12,x1,yb-12,x0,top+14,x1,top+14],P.iron,1.6,1.6);c.restore();
    ell(c,x1-5,yb-28,2,2);fs(c,D?'#8a8f98':'#c9a24a',OUT,1.1);
    if(D)drawSkull(c,(x0+x1)/2+1,top+5,.5);else{c.beginPath();c.arc((x0+x1)/2+1,top+6,4.6,.2,Math.PI-.2,true);c.strokeStyle=OUT;c.lineWidth=3.6;c.stroke();c.strokeStyle='#9aa0a8';c.lineWidth=1.8;c.stroke()}
    /* a step stone */
    rr(c,x0-3,yb-1,x1-x0+7,5,2);fs(c,P.dkD,OUT,1.6)}
  /* the round window with its glow */
  {const wx=40,wy=-120,r=15;glow(c,wx,wy,r*2.4,P.glow,D?.45:.4);ell(c,wx,wy,r+3.4,r+3.4);fs(c,P.frame,OUT,2.4);ell(c,wx,wy,r,r);c.fillStyle=P.glass;c.fill();
    const g=c.createRadialGradient(wx-3,wy-3,1,wx,wy,r);g.addColorStop(0,P.glassL);g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;ell(c,wx,wy,r,r);c.fill();
    rd3_bm(c,[wx-r,wy,wx+r,wy,wx,wy-r,wx,wy+r],P.frame,2,1.4);
    if(!D){/* a little silhouette of bottles inside */rd3_fl(c,[wx+4,wy+12,wx+4,wy+4,wx+6,wy+2,wx+6,wy-1,wx+8,wy-1,wx+8,wy+2,wx+10,wy+4,wx+10,wy+12],'rgba(90,60,30,.55)')}
    else{/* a face in the window */rd3_dt(c,[[wx-5,wy+5,2.2,1.6],[wx+5,wy+5,2.2,1.6]],'#fff1d0')}
    /* shelf with bottles under it */
    rr(c,wx-20,wy+22,40,4.4,1.4);fs(c,P.dkD,OUT,1.6);rd3_bm(c,[wx-15,wy+26,wx-11,wy+32,wx+15,wy+26,wx+11,wy+32],P.dkD,1.2,1.2);
    const B=D?[[wx-13,'#6e0a0e',8],[wx-4,'#4a4450',10],[wx+6,'#b8b09a',7],[wx+14,'#6e0a0e',6]]:[[wx-13,'#6fc04a',8],[wx-4,'#9a64c8',10],[wx+6,'#e0a04a',7],[wx+14,'#5aa0c8',6]];
    for(const b of B){rr(c,b[0]-3,wy+22-b[2],6,b[2],2);fs(c,b[1],OUT,1.2);rr(c,b[0]-1.2,wy+19-b[2],2.4,3.4,.8);fs(c,'#8a6a4a',OUT,.9);rd3_sg(c,[b[0]-1.5,wy+20-b[2]*.8,b[0]-1.5,wy+20],'rgba(255,255,255,.55)',.9)}}
  /* the bones over the gable: an antlered deer skull (a horned man's skull in the dark) */
  {const sx=xa,sy=ye-30;if(D){rd3_bm(c,[sx-16,sy-6,sx-6,sy-2,sx+16,sy-6,sx+6,sy-2],P.st,2.6);rd3_dt(c,[[sx-17,sy-7,3],[sx+17,sy-7,3]],P.st);drawSkull(c,sx,sy,.9);glow(c,sx-3.2,sy-1.4,6,'255,40,30',.8);rd3_dt(c,[[sx-3.2,sy-1.4,1.3],[sx+3.2,sy-1.4,1.3]],'#ff3b2f')}
    else{for(const s of[-1,1]){rd3_pl(c,[sx+s*4,sy-6,sx+s*12,sy-16,sx+s*16,sy-28],'#efe6d2',2.4,2.2);rd3_pl(c,[sx+s*12,sy-16,sx+s*20,sy-18],'#efe6d2',2,2.2);rd3_pl(c,[sx+s*14,sy-23,sx+s*9,sy-30],'#efe6d2',1.8,2.2)}
      c.beginPath();c.moveTo(sx-7,sy-6);c.quadraticCurveTo(sx,sy-11,sx+7,sy-6);c.lineTo(sx+3,sy+8);c.quadraticCurveTo(sx,sy+10,sx-3,sy+8);c.closePath();fs(c,'#efe6d2',OUT,1.8);rd3_dt(c,[[sx-3,sy-3,1.8,2],[sx+3,sy-3,1.8,2],[sx-1,sy+6,.7],[sx+1,sy+6,.7]],OUT)}}
  /* the gable's thatch (or hide) edge */
  c.beginPath();c.moveTo(xol,yE);c.lineTo(xa,yo);c.lineTo(xor,yE);c.lineTo(xr+2,ye+1);c.lineTo(xa,ya);c.lineTo(xl-2,ye+1);c.closePath();fs(c,P.th,OUT,2.8);
  {const s=[];for(let i=1;i<9;i++){const u=i/9;s.push(xa+(xol-xa)*u,yo+(yE-yo)*u,xa+(xl-xa)*u,ya+(ye-ya)*u,xa+(xor-xa)*u,yo+(yE-yo)*u,xa+(xr-xa)*u,ya+(ye-ya)*u)}rd3_sg(c,s,D?P.seam:'rgba(110,80,25,.6)',D?1:1.1);
    if(!D){c.beginPath();for(let i=0;i<14;i++){const u=i/13,x=xol+(xa-xol)*u;c.moveTo(x,yE+(yo-yE)*u);c.lineTo(x-1.4,yE+(yo-yE)*u+3.6)}for(let i=1;i<14;i++){const u=i/13,x=xa+(xor-xa)*u;c.moveTo(x,yo+(yE-yo)*u);c.lineTo(x+1.4,yo+(yE-yo)*u+3.6)}c.strokeStyle=P.thD;c.lineWidth=1.3;c.stroke();
      rd3_sg(c,[xa-6,yo+8,xa-40,yo+50,xa+6,yo+8,xa+40,yo+50],'rgba(255,245,200,.5)',1.2)}
    else{rd3_sg(c,[xa-6,yo+10,xa-40,yo+52],P.thL,1.3);rd3_dt(c,[[xa-30,yo+42,2.2,1.6],[xa+34,yo+48,1.8,1.4]],'#2a1a18');
      /* bones crossed at the ridge */rd3_bm(c,[xa-12,yo-14,xa+10,yo+6,xa+12,yo-14,xa-10,yo+6],P.st,3);rd3_dt(c,[[xa-12,yo-14,3.4],[xa+12,yo-14,3.4]],P.st)}}
  /* moss and a tuft of grass growing on the thatch */
  if(!D){c.beginPath();for(const q of[[xol+10,yE-10,7,3.6],[xol+20,yE-20,5,3],[xor-12,yE-12,6,3.4]]){c.moveTo(q[0]+q[2],q[1]);c.ellipse(q[0],q[1],q[2],q[3],-.6,0,TAU)}rd3_sf(c,P.moss,2.2);rd3_tuft(c,xa+2,yo+2,.7,P.tuft,P.tuftH)}
  c.restore();
  /* the drying rack on the porch: a post, a crossbar under the eave, herbs, garlic, bones, a lantern */
  rd3_bm(c,[-140,-76,-141,-150,-104,-96,-104,-152],P.st,4);rd3_bm(c,[-148,-146,-52,-152],P.st,3.2);rd3_bm(c,[-110,-150,-100,-150],P.rope,1.4,1.4);
  {const H=[[-132,14,'herb'],[-120,22,D?'skull':'bone'],[-108,10,'herb'],[-80,18,'garlic'],[-66,26,D?'rag':'herb'],[-58,12,'lamp']];
    for(const h of H){const x=h[0],y0=-149+(x+140)*-.055,y1=y0+h[1];rd3_sg(c,[x,y0,x,y1],P.rope,1);
      if(h[2]==='herb'){if(D){rd3_pg(c,[x-4,y1,x+4,y1,x+2,y1+16,x-1,y1+20,x-3,y1+14],'#2e2a30',1.4);rd3_dt(c,[[x+1,y1+8,1.2]],'#4a3f3a')}else{c.beginPath();for(const a of[-.5,-.2,.1,.4]){c.moveTo(x,y1);c.quadraticCurveTo(x+Math.sin(a)*8,y1+8,x+Math.sin(a)*10,y1+16)}c.strokeStyle=OUT;c.lineWidth=3.6;c.stroke();c.strokeStyle=P.herb;c.lineWidth=2;c.stroke();rd3_dt(c,[[x-3,y1+12,2],[x+3,y1+14,2],[x,y1+16,2]],'#8ab85a');rr(c,x-2,y1-1,4,4,1);fs(c,'#b8955e',OUT,1)}}
      else if(h[2]==='garlic'){for(const q of[[0,4],[-3,10],[3,10],[0,16]]){ell(c,x+q[0],y1+q[1],3.4,3.6);fs(c,D?'#a89e86':'#f2ead6',OUT,1.2);rd3_sg(c,[x+q[0],y1+q[1]-3,x+q[0],y1+q[1]+3],'rgba(150,120,100,.6)',.7)}}
      else if(h[2]==='bone'){rd3_bm(c,[x-4,y1+2,x+4,y1+12],'#efe6d2',2.4,2);rd3_dt(c,[[x-5,y1+1,2.4],[x-3,y1+3,2.4],[x+3,y1+11,2.4],[x+5,y1+13,2.4]],'#efe6d2');rd3_bm(c,[x+4,y1+2,x-3,y1+14],'#efe6d2',2,2)}
      else if(h[2]==='skull'){drawSkull(c,x,y1+7,.62);rd3_bm(c,[x-3,y1+14,x-3,y1+22,x+3,y1+14,x+4,y1+20],P.st,1.4,1.4)}
      else if(h[2]==='rag'){rd3_pg(c,[x-6,y1,x+6,y1,x+5,y1+12,x+2,y1+20,x,y1+14,x-3,y1+22,x-5,y1+12],'#2e2a30',1.4)}
      else if(h[2]==='lamp'){rr(c,x-4,y1,8,11,2);fs(c,P.iron,OUT,1.4);rr(c,x-2.6,y1+2,5.2,7,1.4);c.fillStyle=D?'#ff5a3a':'#ffd56a';c.fill();rr(c,x-3,y1-3,6,3,1);fs(c,P.iron,OUT,1.2)}}}
  /* the cauldron on a hearth slab, a few embers */
  {const x=-98,y=-84;rr(c,x-22,y-2,44,8,3);fs(c,P.chimD,OUT,2);rd3_dt(c,[[x-10,y-1,3,1.6],[x+6,y,3.4,1.8]],P.fire);rd3_dt(c,[[x-2,y,2,1.2]],D?'#ffb0a0':'#ffe08a');
    for(const s of[-1,1])rd3_bm(c,[x+s*12,y-6,x+s*15,y+1],P.pot,2.6);
    c.beginPath();c.moveTo(x-20,y-27);c.quadraticCurveTo(x-24,y-6,x-8,y-3);c.lineTo(x+8,y-3);c.quadraticCurveTo(x+24,y-6,x+20,y-27);c.closePath();fs(c,P.pot,OUT,2.6);
    c.beginPath();c.moveTo(x-16,y-22);c.quadraticCurveTo(x-18,y-10,x-8,y-7);c.strokeStyle=P.potL;c.lineWidth=2.4;c.stroke();
    ell(c,x,y-27,21,6.4);fs(c,P.potL,OUT,2.4);ell(c,x,y-27,17,4.6);c.fillStyle=P.brew;c.fill();ell(c,x-4,y-28,9,2);c.fillStyle=P.brewL;c.fill();
    rd3_dt(c,[[x+7,y-27,2.2,1.4],[x-9,y-26,1.6,1],[x+2,y-25,1.2,.8]],P.brewL);
    for(const s of[-1,1]){c.beginPath();c.arc(x+s*21,y-22,3.4,0,TAU);c.strokeStyle=OUT;c.lineWidth=3.4;c.stroke();c.strokeStyle=P.potL;c.lineWidth=1.6;c.stroke()}
    /* drips of brew down the side */rd3_sg(c,[x+12,y-23,x+12,y-17],P.brew,2);
    /* a ladle */rd3_bm(c,[x+10,y-30,x+22,y-46],D?P.st:'#a8875f',2,2)}
  /* a broom leaning on the post */
  {rd3_bm(c,[-150,-78,-134,-148],D?P.st:'#9a7a52',2.6);c.beginPath();c.moveTo(-156,-77);c.lineTo(-150,-98);c.lineTo(-144,-96);c.lineTo(-144,-76);c.closePath();fs(c,D?'#5a5040':'#c8a85a',OUT,1.8);rd3_sg(c,[-153,-79,-149,-94,-150,-78,-147,-95,-147,-78,-145,-95],D?'rgba(30,20,20,.5)':'rgba(120,85,30,.6)',.9);rd3_bm(c,[-151,-95,-143,-94],P.rope,1.6,1.6)}
  /* the cat on the deck's edge, tail hanging */
  {const x=-46,y=-80;rd3_qc(c,x+6,y+2,x+16,y+12,x+10,y+22,P.cat,3.4);c.beginPath();c.moveTo(x-8,y+1);c.quadraticCurveTo(x-10,y-16,x,y-17);c.quadraticCurveTo(x+9,y-16,x+8,y+1);c.closePath();fs(c,P.cat,OUT,2);
    ell(c,x,y-21,7.4,6.4);fs(c,P.cat,OUT,2);rd3_pg(c,[x-6.6,y-23,x-6,y-31,x-2,y-26],P.cat,1.6);rd3_pg(c,[x+6.6,y-23,x+6,y-31,x+2,y-26],P.cat,1.6);
    rd3_dt(c,[[x-2.8,y-21.5,1.8,1.5],[x+2.8,y-21.5,1.8,1.5]],D?'#ff3b2f':'#ffe14d');rd3_dt(c,[[x-2.6,y-21.5,.5,1.2],[x+3,y-21.5,.5,1.2]],OUT);rd3_sg(c,[x-5,y-12,x-3,y-2],P.catL,1.4);
    if(D)rd3_sg(c,[x-3,y-10,x+3,y-10,x-3,y-6,x+3,y-6],'#b8b09a',1)}
  /* the ladder down to the water */
  {const L=[-122,-78,-128,42],Rr=[-106,-78,-110,44];rd3_bm(c,L.concat(Rr),D?P.stD:'#8a6a4c',2.4);const s=[];for(let i=1;i<9;i++){const u=i/9.4;s.push(L[0]+(L[2]-L[0])*u,L[1]+(L[3]-L[1])*u,Rr[0]+(Rr[2]-Rr[0])*u,Rr[1]+(Rr[3]-Rr[1])*u)}rd3_bm(c,s,D?P.st:'#a8875f',1.8,2.2);
    rd3_ring(c,-118,43,14,P.wHi,1.2);if(!D)rd3_fl(c,[-129,30,-109,30,-110,44,-128,44],'rgba(60,90,50,.6)')}
  /* the rowing boat, tied to the stilt */
  {c.save();c.translate(-54,52);c.rotate(-.08);const hull=()=>{c.beginPath();c.moveTo(-40,-9);c.quadraticCurveTo(-36,6,-4,8);c.quadraticCurveTo(30,8,42,-11);c.quadraticCurveTo(0,-4,-40,-9);c.closePath()};
    rd3_ring(c,0,4,46,P.wHi,1.2);hull();fs(c,P.boat,OUT,2.6);c.save();hull();c.clip();c.fillStyle=P.boatD;c.beginPath();c.moveTo(-42,0);c.quadraticCurveTo(0,10,44,-4);c.lineTo(44,12);c.lineTo(-42,12);c.closePath();c.fill();
    rd3_sg(c,[-38,-4,40,-6,-34,1,36,-1],'rgba(30,15,5,.4)',1);if(!D){c.fillStyle='#4f7a8a';c.beginPath();c.moveTo(-41,-8);c.quadraticCurveTo(0,-3,43,-10);c.lineTo(43,-6);c.quadraticCurveTo(0,1,-41,-4);c.closePath();c.fill()}c.restore();
    const inn=()=>{c.beginPath();c.moveTo(-40,-9);c.quadraticCurveTo(0,-20,42,-11);c.quadraticCurveTo(0,-4,-40,-9);c.closePath()};inn();fs(c,P.boatIn,OUT,2);
    rd3_bm(c,[-14,-15,-12,-6,12,-15,14,-6],P.boatL,3);rd3_sg(c,[-38,-10,0,-19,0,-19,40,-12],P.boatL,1.4);
    if(D){/* holes and a hand of bones over the side */rd3_dt(c,[[-20,0,3.4,2.6],[18,-1,2.6,2]],'#1a1012');rd3_bm(c,[26,-12,30,-2,30,-2,26,4,30,-2,33,3],P.st,1.4,1.6)}
    else{/* oars and a net bundle */rd3_bm(c,[-30,-16,26,-7],'#c49a62',2);rd3_dt(c,[[-2,-11,6,3]],'#a8955e');rd3_sg(c,[-6,-12,2,-10,-4,-9,2,-13],'rgba(90,70,40,.6)',.8)}
    c.restore();rd3_qc(c,-14,40,-6,30,-1,12,P.rope,1.4,1.8)}
  /* lily pads, reeds and tufts round the pool */
  rd3_lily(c,92,48,12,P,!D);rd3_lily(c,112,36,9,P,false);rd3_lily(c,-2,62,10,P,false);rd3_lily(c,30,58,7,P,!D);
  if(D){drawSkull(c,72,56,.6);rd3_ring(c,72,60,9,P.wHi,1)}
  else{const fx=96,fy=46;for(const sx of[-1,1])rd3_bm(c,[fx+sx*4,fy,fx+sx*7,fy+1.5],'#4e8a3a',1.6,1.6);ell(c,fx,fy-3,6,4.4);fs(c,'#5fa048',OUT,1.6);ell(c,fx,fy-1.4,3.6,2);c.fillStyle='#c8e090';c.fill();
    for(const sx of[-1,1]){ell(c,fx+sx*2.8,fy-7,2.2,2.2);fs(c,'#5fa048',OUT,1.2);rd3_dt(c,[[fx+sx*2.8,fy-7.2,1.1]],'#1e1a18')}rd3_sg(c,[fx-2,fy-4,fx+2,fy-4],'#2e4a22',.8)}
  rd3_reeds(c,-138,30,1.05,P,R,7);rd3_reeds(c,138,22,1,P,R,6);rd3_reeds(c,-96,72,.8,P,R,5);rd3_reeds(c,118,64,.9,P,R,6);
  for(const q of[[-154,40,1],[148,44,.9],[-120,76,.8],[60,76,.9],[-30,77,.7],[156,10,.7]])rd3_tuft(c,q[0],q[1],q[2],P.tuft,P.tuftH);
  rd3_peb(c,[[-70,72,5],[-62,74,3.4],[84,72,4.4],[150,30,4]],P.rock,P.rockL);
  for(const q of[[-158,52,.8],[-150,56,.6],[132,70,.75]])rd3_shroom(c,q[0],q[1],q[2],P.shroom,P.shroomD);
  rd3_glints(c,[[20,40,8],[-30,58,6],[70,30,5],[110,52,6]],P.wHi)}
function rd3_stilthutLive(c,t,D){
  /* window flicker */
  const p=rd3_lean(40,-120),f=.5+.25*Math.sin(t*7.3)+.15*Math.sin(t*17.1+1);glow(c,p[0],p[1],34+f*6,D?'255,40,20':'255,190,80',.18+f*.18);
  /* chimney smoke: puffs rising and drifting */
  const s=rd3_lean(75,-270);for(let i=0;i<5;i++){const u=((t*.22+i/5)%1),x=s[0]+Math.sin(u*5+i)*6+u*26,y=s[1]-u*70,r=5+u*13,a=(1-u)*(u<.12?u/.12:1);
    if(D){c.fillStyle=`rgba(40,30,34,${a*.55})`;ell(c,x,y,r,r*.8);c.fill();c.fillStyle=`rgba(255,80,40,${a*.9})`;ell(c,x+Math.sin(t*3+i)*r*.4,y+2,1.3,1.3);c.fill()}
    else{c.fillStyle=`rgba(150,190,140,${a*.5})`;ell(c,x,y,r,r*.8);c.fill();c.fillStyle=`rgba(210,240,190,${a*.4})`;ell(c,x-r*.3,y-r*.25,r*.5,r*.4);c.fill()}}
  /* a bubble in the cauldron that swells and pops, steam */
  const x=-98,y=-111,u=(t*.8)%1;if(u<.75){const r=1.5+u*5;ell(c,x+3,y,r,r*.8);c.fillStyle=D?'#c81e24':'#a8e85a';c.fill();c.strokeStyle=OUT;c.lineWidth=1;c.stroke();c.fillStyle='rgba(255,255,255,.7)';ell(c,x+3-r*.3,y-r*.35,r*.3,r*.22);c.fill()}
  else{const k=(u-.75)/.25;c.strokeStyle=D?`rgba(255,120,100,${1-k})`:`rgba(220,255,170,${1-k})`;c.lineWidth=1.2;c.beginPath();c.ellipse(x+3,y,4+k*8,2+k*3,0,0,TAU);c.stroke()}
  for(let i=0;i<2;i++){const v=(t*.5+i*.5)%1;c.fillStyle=D?`rgba(120,40,40,${(1-v)*.35})`:`rgba(200,255,170,${(1-v)*.35})`;ell(c,x-4+i*8+Math.sin(t*2+i)*3,y-6-v*26,4+v*6,3+v*4);c.fill()}}
SCENE_ART.stilthut={box:[-170,-280,170,80],foot:[150,70],draw(c,D,R){c.save();rd3_stilthut(c,!!D,R||rng(31));c.restore()},live(c,t,D,q){c.save();rd3_stilthutLive(c,t,!!D);c.restore()}};

/* ======================= 2. the hollow willow ======================= */
function rd3_wilPal(D){return D?{
    halo:'rgba(20,6,8,.35)',bank:'#2a1a1a',bankL:'#3d2a28',w0:'#2c0406',w1:'#4a060a',w2:'#5e0a0e',wSh:'rgba(10,0,2,.45)',wEdge:'rgba(0,0,0,.4)',wHi:'rgba(255,110,100,.4)',
    bark:'#5e5654',barkL:'#7a7270',barkD:'#3e3836',barkF:'rgba(20,14,16,.55)',hol:'#140a0c',
    twig:'#5a524e',twigL:'#787070',moss:'#7a7a6a',mossD:'#4a4a40',rag:'#2a2428',ragL:'#3e363a',
    reed:'#5a5446',reedL:'#7a7262',reedD:'#3e3a30',cat:'#3a2a26',catL:'#5a4038',pad:'#4a4c3e',padO:'#1e1a18',padL:'rgba(20,20,10,.4)',flw:'#d8d0bc',flwC:'#9c0f14',
    tuft:'#3a4434',tuftH:'rgba(150,140,110,.4)',rock:'#5d5560',rockL:'#7a7280',fern:'#4a4c3e',fernL:'#5e5e4c',shroom:'#c8bfae',shroomD:'#9c0f14'}:{
    halo:'rgba(40,52,28,.3)',bank:'#3e4a2c',bankL:'#5a6638',w0:'#203e36',w1:'#2c5246',w2:'#346052',wSh:'rgba(10,25,20,.4)',wEdge:'rgba(10,20,15,.45)',wHi:'rgba(190,235,210,.55)',
    bark:'#6e5a48',barkL:'#8e7660',barkD:'#4a3c30',barkF:'rgba(30,20,12,.5)',hol:'#1a120e',
    leaf0:'#2f5236',leaf1:'#3f6c42',leaf2:'#4f844a',leaf3:'#629a52',leafH:'#86ba66',
    moss:'#b4bf96',mossD:'#7d8a64',
    reed:'#6f9a4c',reedL:'#9cc46a',reedD:'#4e6e36',cat:'#6b4526',catL:'#8c6040',pad:'#5f9a4c',padO:'#2f5a34',padL:'rgba(30,70,30,.5)',flw:'#f6c1d8',flwC:'#ffe27a',
    tuft:'#4e7a3e',tuftH:'rgba(200,230,140,.45)',rock:'#8f9298',rockL:'#b4b7bd',fern:'#4f8a44',fernL:'#78b05c',shroom:'#c8443a',shroomD:'#fff'}}
/* a hanging curtain of willow leaves: a chain of little leaves down a gently bending line, added to the current path */
function rd3_curtain(c,x,y,len,bend,sz){const n=Math.max(3,Math.round(len/(6.2*sz)));for(let j=0;j<=n;j++){const u=j/n,px=x+bend*u*u+Math.sin(u*6+x)*1.4,py=y+len*u,s=j%2?-1:1,w=sz*(1-u*.35);
    c.moveTo(px+s*2.6*w+2.4*w,py);c.ellipse(px+s*2.6*w,py,2.4*w,6.6*w,s*.5,0,TAU)}
  c.moveTo(x+bend+2*sz,y+len+5*sz);c.ellipse(x+bend,y+len+5*sz,2*sz,6*sz,0,0,TAU)}
/* a willow whip with no leaves (the dead tree): a thin hanging line */
function rd3_whip(c,x,y,len,bend){c.moveTo(x,y);c.quadraticCurveTo(x+bend*.3,y+len*.5,x+bend,y+len)}
/* a wisp of hanging moss */
function rd3_wisp(c,x,y,len,col,colD){c.beginPath();for(let k=0;k<4;k++){const ox=(k-1.5)*2.4,L=len*(1-Math.abs(k-1.5)*.2),wv=Math.sin(k*2.1+x)*4;rd3_tpath(c,rd3_qp(x+ox,y,x+ox+wv,y+L*.55,x+ox*1.6-wv*.4,y+L,3.4,.3,8))}
  rd3_sf(c,col,2);c.beginPath();for(let k=0;k<4;k++){const ox=(k-1.5)*2.4,L=len*(1-Math.abs(k-1.5)*.2),wv=Math.sin(k*2.1+x)*4;c.moveTo(x+ox+.6,y+2);c.quadraticCurveTo(x+ox+wv+.6,y+L*.55,x+ox*1.6-wv*.4,y+L*.92)}c.strokeStyle=colD;c.lineWidth=.8;c.stroke()}
/* the trunk's outline: base flare, the split into two great limbs */
const rd3_TRUNK=[-60,10,-50,-20,-42,-60,-38,-100,-46,-132,-70,-168,-96,-204,-112,-228,-96,-236,-74,-212,-44,-176,-14,-150,0,-146,12,-162,40,-204,58,-238,76,-232,62,-198,40,-150,36,-116,38,-70,46,-26,60,10];
const rd3_HOLLOW=[-24,6,-26,-20,-20,-52,-10,-74,-2,-82,6,-72,14,-48,18,-20,18,6];
function rd3_willow(c,D,R){const P=rd3_wilPal(D);c.lineCap='round';c.lineJoin='round';
  c.fillStyle='rgba(20,20,45,.22)';ell(c,10,22,146,34);c.fill();
  /* the canopy's shade on the ground */
  if(!D){c.fillStyle='rgba(20,40,30,.18)';ell(c,0,18,186,38);c.fill()}
  rd3_pool(c,0,18,112,28,P,R);
  /* back curtains (or bare whips) hanging behind the trunk */
  if(!D){c.beginPath();for(let x=-166;x<=166;x+=12){const top=-196+Math.abs(x)*.12-6*Math.sin(x*.07),len=(Math.abs(x)>60?150:104)+R()*40-Math.abs(x)*.12;rd3_curtain(c,x,top,len,(x>0?1:-1)*(3+R()*6),1)}rd3_sf(c,P.leaf0,3);
    c.beginPath();for(let x=-160;x<=160;x+=26){const top=-190+Math.abs(x)*.1,len=100+R()*40;rd3_curtain(c,x+6,top+10,len,(x>0?1:-1)*5,.8)}c.fillStyle='rgba(20,40,30,.35)';c.fill()}
  else{c.beginPath();for(let x=-160;x<=160;x+=9){const top=-200+Math.abs(x)*.15+R()*10,len=90+R()*70;rd3_whip(c,x,top,len,(R()-.5)*14)}c.strokeStyle=OUT;c.lineWidth=2.6;c.stroke();c.strokeStyle=P.barkD;c.lineWidth=1.2;c.stroke()}
  /* roots: arching out of the trunk and down into the water and mud */
  const roots=[[-46,-6,-92,-30,-118,24,22,7],[-30,2,-44,20,-64,40,17,6],[42,-6,86,-28,112,20,22,7],[28,4,40,26,50,44,16,6],[-58,-4,-110,-16,-140,10,13,4],[54,-4,104,-18,138,6,13,4],[-8,8,-10,30,-18,46,12,5]];
  for(const r of roots){const pts=rd3_qp(r[0],r[1],r[2],r[3],r[4],r[5],r[6],r[7],12);rd3_tp(c,pts,P.bark,2.8);
    c.beginPath();for(let i=0;i<pts.length-3;i+=3){const w=pts[i+2]*.25;c.moveTo(pts[i]-w,pts[i+1]-w);c.lineTo(pts[i+3]-w,pts[i+4]-w)}c.strokeStyle=P.barkL;c.lineWidth=1.6;c.stroke();
    rd3_ring(c,r[4],r[5]+1,r[7]*1.6+4,P.wHi,1.1);if(!D)rd3_dt(c,[[r[4]-1,r[5]-3,r[7]*.7,r[7]*.5]],'rgba(70,110,60,.7)')}
  /* the trunk */
  poly(c,rd3_TRUNK);fs(c,P.bark,OUT,3.6);
  c.save();poly(c,rd3_TRUNK);c.clip();
  /* light from the upper left, shade on the right */
  rd3_fl(c,[10,20,60,20,46,-26,38,-70,36,-116,40,-150,70,-200,90,-240,50,-240,24,-160,16,-110,14,-60],P.barkD);
  rd3_fl(c,[-60,10,-50,-20,-42,-60,-38,-100,-46,-132,-74,-170,-100,-210,-90,-212,-62,-176,-34,-140,-28,-100,-34,-60,-42,-20,-48,10],P.barkL);
  /* fissures in the bark */
  {const F=[[-44,0,-36,-60,-30,-110,-50,-150],[-30,-10,-26,-70,-20,-120,-24,-148],[26,-6,24,-60,22,-100,30,-140],[36,0,32,-50,30,-90,44,-170],[-12,-100,-6,-130,4,-148,20,-176],[-60,-170,-80,-196,-90,-214,-100,-228],[48,-186,56,-210,60,-226,66,-236]];
    c.beginPath();for(const f of F){c.moveTo(f[0],f[1]);c.bezierCurveTo(f[2],f[3],f[4],f[5],f[6],f[7])}c.strokeStyle=P.barkF;c.lineWidth=2.4;c.stroke();
    c.beginPath();for(const f of F){c.moveTo(f[0]-3,f[1]);c.bezierCurveTo(f[2]-3,f[3],f[4]-3,f[5],f[6]-3,f[7])}c.strokeStyle='rgba(255,240,210,.14)';c.lineWidth=1.4;c.stroke();
    const sh=[];for(let i=0;i<26;i++){const x=-50+R()*96,y=-140+R()*140;sh.push(x,y,x+(R()-.5)*2,y-6-R()*8)}rd3_sg(c,sh,P.barkF,1.1)}
  /* the split: a dark cleft from the crotch down toward the hollow */
  c.beginPath();c.moveTo(0,-146);c.quadraticCurveTo(-6,-118,-2,-90);c.quadraticCurveTo(4,-118,0,-146);c.closePath();c.fillStyle=P.hol;c.fill();
  c.restore();
  /* knots and burls */
  for(const k of[[-30,-120,7,5],[30,-96,6,4.6],[-34,-40,5,4]]){ell(c,k[0],k[1],k[2],k[3]);fs(c,P.barkL,OUT,2);ell(c,k[0]+1,k[1]+.6,k[2]*.5,k[3]*.45);c.fillStyle=P.barkD;c.fill()}
  /* the hollow */
  poly(c,rd3_HOLLOW.map((v,i)=>i%2?v+1:v*1.18));fs(c,P.barkL,OUT,2.4);
  poly(c,rd3_HOLLOW);fs(c,P.hol,OUT,2.6);
  c.save();poly(c,rd3_HOLLOW);c.clip();const g=c.createRadialGradient(-2,-10,2,-2,-20,60);g.addColorStop(0,D?'rgba(90,10,14,.6)':'rgba(40,70,60,.7)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(-30,-90,50,100);
  rd3_fl(c,[-26,6,-26,-20,-20,-52,-12,-70,-14,-40,-16,-10,-14,6],'rgba(0,0,0,.4)');c.restore();
  if(!D){/* little glowing toadstools inside */glow(c,0,-6,26,'110,240,210',.45);for(const q of[[-8,2,.5],[0,0,.65],[8,3,.45]]){c.save();c.translate(q[0],q[1]);c.scale(q[2],q[2]);rr(c,-2.4,-10,4.8,10.5,2);fs(c,'#d8f2e8',OUT,1.4);c.beginPath();c.moveTo(-9,-9);c.quadraticCurveTo(-8,-19,0,-19);c.quadraticCurveTo(8,-19,9,-9);c.closePath();fs(c,'#7af0d0',OUT,1.6);c.restore()}}
  else{/* eyes in the dark */glow(c,-2,-34,22,'255,30,20',.5);for(const q of[[-8,-36],[4,-36]]){c.fillStyle='#ff3b2f';c.beginPath();c.moveTo(q[0]-3.4,q[1]);c.quadraticCurveTo(q[0],q[1]-3,q[0]+3.4,q[1]);c.quadraticCurveTo(q[0],q[1]+1.6,q[0]-3.4,q[1]);c.fill()}rd3_dt(c,[[-7.5,-36,.8],[4.5,-36,.8]],'#ffe0d0');drawSkull(c,-12,2,.5);rd3_bm(c,[0,4,14,0],'#e6dfc8',1.6,1.6)}
  /* the lip of the hollow: bark curling round it */
  c.beginPath();c.moveTo(-24,6);c.lineTo(-26,-20);c.lineTo(-20,-52);c.lineTo(-10,-74);c.lineTo(-2,-82);c.strokeStyle=P.barkL;c.lineWidth=3;c.stroke();
  /* moss at the trunk's foot */
  if(!D){c.beginPath();for(const q of[[-52,4,10,4],[-38,8,8,3.4],[40,6,10,4],[54,2,7,3],[-46,-30,5,6],[42,-40,4,7]]){c.moveTo(q[0]+q[2],q[1]);c.ellipse(q[0],q[1],q[2],q[3],0,0,TAU)}rd3_sf(c,'#5f8a46',2.2);rd3_dt(c,[[-54,2,4,1.6],[38,4,4,1.6]],'#7fa95a')}
  /* the crown and the front curtains (or bare branches, rags) */
  if(!D){const B=[[-121,-216,48,36],[-65,-252,54,40],[0,-262,58,34],[61,-254,52,40],[119,-220,48,36],[-148,-178,34,26],[148,-180,34,26],[-34,-226,50,30],[35,-228,50,30],[-93,-190,38,24],[93,-192,38,24],[0,-216,44,26]];
    c.beginPath();for(const b of B){c.moveTo(b[0]+b[2],b[1]);c.ellipse(b[0],b[1],b[2],b[3],0,0,TAU)}rd3_sf(c,P.leaf1,4.4);
    /* volume: a darker underside, then lit lobes on the upper left of each blob, leaf clusters, glints */
    c.save();c.beginPath();for(const b of B){c.moveTo(b[0]+b[2],b[1]);c.ellipse(b[0],b[1],b[2],b[3],0,0,TAU)}c.clip();
    c.beginPath();for(const b of B){c.moveTo(b[0]+b[2]*.95,b[1]+b[3]*.25);c.ellipse(b[0]+3,b[1]+b[3]*.45,b[2]*.95,b[3]*.55,0,0,TAU)}c.fillStyle='rgba(25,50,32,.45)';c.fill();
    const lobe=(col,k,rk,n,a0,a1,dy)=>{c.beginPath();for(const b of B)for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/(n-1),x=b[0]+Math.cos(a)*b[2]*k,y=b[1]+Math.sin(a)*b[3]*k+dy,r=b[2]*rk;c.moveTo(x+r,y);c.ellipse(x,y,r,r*.78,0,0,TAU)}c.fillStyle=col;c.fill()};
    lobe(P.leaf2,.42,.36,5,Math.PI*1.05,Math.PI*1.85,-2);lobe(P.leaf3,.5,.2,4,Math.PI*1.12,Math.PI*1.7,-4);lobe(P.leafH,.62,.08,3,Math.PI*1.2,Math.PI*1.55,-4);
    /* leaf ticks */
    c.beginPath();for(const b of B)for(let i=0;i<8;i++){const x=b[0]+(R()-.5)*b[2]*1.4,y=b[1]+(R()-.3)*b[3]*1.2;c.moveTo(x-3,y-2);c.lineTo(x,y+1);c.lineTo(x+3,y-2)}c.strokeStyle='rgba(20,45,28,.45)';c.lineWidth=1.2;c.stroke();
    c.restore();
    /* the front curtains, mid and light, leaving the trunk in view */
    c.beginPath();for(const sg of[-1,1])for(let a=46;a<=172;a+=10+R()*6){if(R()<.14)continue;const x=sg*a,top=-196+a*.08+R()*10,len=96+R()*70+(a-46)*.3;rd3_curtain(c,x,top,len,sg*(2+R()*7),1)}
    for(let x=-36;x<=36;x+=12){rd3_curtain(c,x,-212,36+R()*26,0,1)}rd3_sf(c,P.leaf2,3);
    c.beginPath();for(const sg of[-1,1])for(let a=56;a<=168;a+=22+R()*10){rd3_curtain(c,sg*a,-182+R()*12,70+R()*60,sg*5,.75)}c.fillStyle=P.leaf3;c.fill();
    c.beginPath();for(const sg of[-1,1])for(let a=66;a<=160;a+=40+R()*10){rd3_curtain(c,sg*a,-172+R()*10,40+R()*34,sg*4,.55)}c.fillStyle=P.leafH;c.fill();
    /* hanging moss */
    for(const q of[[-120,-178,60],[-84,-170,46],[-56,-196,38],[74,-176,52],[112,-170,64],[150,-158,40],[20,-206,30],[-16,-208,26]])rd3_wisp(c,q[0],q[1],q[2],P.moss,P.mossD)}
  else{/* bare limbs reaching out and drooping: branches, whips, grey moss, black rags, a skull on a cord */
    const Bs=[[-104,-228,-140,-276,-176,-212,9],[-96,-210,-60,-280,-10,-248,7],[66,-236,90,-286,150,-230,9],[58,-220,30,-290,-8,-262,6],[-80,-190,-150,-220,-186,-150,6],[50,-200,120,-236,180,-160,6],[0,-150,-8,-230,30,-296,6]];
    for(const b of Bs){rd3_tp(c,rd3_qp(b[0],b[1],b[2],b[3],b[4],b[5],b[6],1.4,12),P.bark,2.4)}
    c.beginPath();for(const b of Bs)for(let i=2;i<12;i++){const u=i/12,v=1-u,x=v*v*b[0]+2*v*u*b[2]+u*u*b[4],y=v*v*b[1]+2*v*u*b[3]+u*u*b[5];rd3_whip(c,x,y,40+R()*90+(1-u)*30,(R()-.5)*16)}
    c.strokeStyle=OUT;c.lineWidth=3;c.stroke();c.strokeStyle=P.twig;c.lineWidth=1.4;c.stroke();
    for(const q of[[-150,-226,50],[-40,-250,40],[120,-238,56],[10,-262,34],[150,-196,40],[-170,-176,36]])rd3_wisp(c,q[0],q[1],q[2],P.moss,P.mossD);
    for(const q of[[-130,-236,16,30],[100,-246,14,36],[-30,-240,12,24],[164,-186,12,28],[-176,-170,10,22]]){const x=q[0],y=q[1],w=q[2],h=q[3];
      c.beginPath();c.moveTo(x-w*.5,y);c.lineTo(x+w*.5,y+2);c.lineTo(x+w*.6,y+h*.6);c.lineTo(x+w*.3,y+h);c.lineTo(x+w*.1,y+h*.7);c.lineTo(x-w*.2,y+h*.95);c.lineTo(x-w*.35,y+h*.6);c.lineTo(x-w*.6,y+h*.8);c.closePath();fs(c,P.rag,OUT,1.6);
      rd3_sg(c,[x-w*.2,y+3,x-w*.25,y+h*.7,x+w*.2,y+4,x+w*.25,y+h*.8],P.ragL,1)}
    rd3_sg(c,[66,-232,66,-196],'#7a6a58',1.2);drawSkull(c,66,-188,.7);glow(c,66,-189,10,'255,40,30',.6);rd3_dt(c,[[63.5,-189,1.2],[68.5,-189,1.2]],'#ff3b2f')}
  /* the ground round the pool: ferns, toadstools, reeds, lily pads, stones */
  rd3_lily(c,-70,36,10,P,!D);rd3_lily(c,74,38,8,P,false);rd3_lily(c,6,46,9,P,!D);
  if(D){drawSkull(c,-90,38,.55);rd3_bm(c,[60,40,76,34],'#e6dfc8',1.8,1.6)}
  rd3_reeds(c,-120,22,1,P,R,7);rd3_reeds(c,118,26,.95,P,R,6);rd3_reeds(c,-40,52,.7,P,R,5);
  for(const q of[[-150,36,1],[150,34,.9],[-100,54,.8],[96,54,.8],[0,58,.7],[170,16,.7],[-176,14,.8]])rd3_tuft(c,q[0],q[1],q[2],P.tuft,P.tuftH);
  for(const f of[[-160,26,1],[160,28,-1]]){c.beginPath();for(let i=0;i<5;i++){const a=-Math.PI/2+(i-2)*.42*f[2],L=20+(2-Math.abs(i-2))*6;rd3_tpath(c,rd3_qp(f[0],f[1],f[0]+Math.cos(a)*L*.6,f[1]+Math.sin(a)*L*.9,f[0]+Math.cos(a)*L,f[1]+Math.sin(a)*L*.5,4,.8,6))}rd3_sf(c,P.fern,2.2);
    rd3_sg(c,[f[0],f[1],f[0]-6*f[2],f[1]-18],P.fernL,1.2)}
  rd3_peb(c,[[-136,48,5],[-128,52,3.4],[132,44,4.4],[60,56,3.4]],P.rock,P.rockL);
  for(const q of[[-84,50,.8],[-74,54,.6],[90,52,.7],[142,8,.6]])rd3_shroom(c,q[0],q[1],q[2],P.shroom,P.shroomD);
  rd3_glints(c,[[-30,30,8],[40,34,6],[-80,24,5]],P.wHi)}
/* fireflies: drifting, blinking */
const rd3_FLY=[[-120,-120],[-60,-60],[-20,-150],[30,-40],[80,-110],[130,-70],[-150,-40],[150,-140],[0,-90],[-90,-160]];
function rd3_willowLive(c,t,D){c.save();c.globalCompositeOperation='lighter';
  for(let i=0;i<rd3_FLY.length;i++){const f=rd3_FLY[i],x=f[0]+Math.sin(t*.45+i*1.7)*26+Math.sin(t*1.3+i)*5,y=f[1]+Math.sin(t*.33+i*2.3)*16+Math.cos(t*.9+i)*5,b=Math.max(0,Math.sin(t*1.6+i*2.1)),a=b*b;
    if(a<.02)continue;c.fillStyle=D?`rgba(255,60,30,${a*.22})`:`rgba(200,255,90,${a*.22})`;ell(c,x,y,8,8);c.fill();c.fillStyle=D?`rgba(255,120,90,${a})`:`rgba(240,255,170,${a})`;ell(c,x,y,1.9,1.9);c.fill()}
  c.restore()}
SCENE_ART.willow={box:[-190,-300,190,60],foot:[80,35],draw(c,D,R){c.save();rd3_willow(c,!!D,R||rng(37));c.restore()},live(c,t,D,q){rd3_willowLive(c,t,!!D)}};

/* ======================= 3. the sunken watchtower ======================= */
function rd3_ruinPal(D){return D?{
    wa:'rgba(60,4,8,',uw:'rgba(120,60,62,',wHi:'rgba(255,120,110,.45)',wHi2:'rgba(255,120,110,.25)',ref:'rgba(20,0,2,.35)',deep:'rgba(20,0,2,',
    st:'#7a727c',stL:'#948c96',stD:'#55505a',stS:'#46404a',stT:'#a29aa4',in:'#3a323c',inL:'#4e4650',mort:'rgba(20,14,20,.5)',
    ivy:'#4a4438',ivyL:'#5e5646',vine:'#3a3028',moss:'#4e4a3c',mossL:'#686050',slime:'rgba(60,40,40,.7)',
    bell:'#5a2a22',bellL:'#8a4030',bellD:'#3a1612',wood:'#3e342e',woodL:'#544840',
    reed:'#5a5446',reedL:'#7a7262',reedD:'#3e3a30',cat:'#3a2a26',catL:'#5a4038',pad:'#4a4c3e',padO:'#1e1a18',padL:'rgba(20,20,10,.4)',flw:'#d8d0bc',flwC:'#9c0f14',
    tuft:'#3a4434',tuftH:'rgba(150,140,110,.4)',win:'#140a0c'}:{
    wa:'rgba(40,82,70,',uw:'rgba(140,160,150,',wHi:'rgba(200,240,220,.6)',wHi2:'rgba(200,240,220,.3)',ref:'rgba(15,35,30,.3)',deep:'rgba(15,35,30,',
    st:'#9a9a94',stL:'#b8b8b0',stD:'#73746e',stS:'#5e605c',stT:'#c8c8be',in:'#5a5c58',inL:'#72746e',mort:'rgba(40,40,45,.45)',
    ivy:'#3f6c42',ivyL:'#5f9a50',vine:'#4a3a2a',moss:'#5f8a46',mossL:'#7fa95a',slime:'rgba(60,100,60,.7)',
    bell:'#8a5a2a',bellL:'#b07a3a',bellD:'#5a3a1a',wood:'#6a5038',woodL:'#86684a',
    reed:'#6f9a4c',reedL:'#9cc46a',reedD:'#4e6e36',cat:'#6b4526',catL:'#8c6040',pad:'#5f9a4c',padO:'#2f5a34',padL:'rgba(30,70,30,.5)',flw:'#f6c1d8',flwC:'#ffe27a',
    tuft:'#4e7a3e',tuftH:'rgba(200,230,140,.45)',win:'#1e2224'}}
/* stone courses on a cylinder: rows of blocks curving round it */
function rd3_courses(c,r,y0,y1,rh,P,R){const s=[],h=[];let row=0;for(let y=y1;y>y0;y-=rh,row++){const yy=y-rh;
    for(let i=0;i<=16;i++){const a=-Math.PI/2+i/16*Math.PI;s.push(Math.sin(a)*r,y+Math.cos(a)*r*.3,Math.sin(a+Math.PI/16)*r,y+Math.cos(a+Math.PI/16)*r*.3)}
    for(let a=-1.4+(row%2)*.35;a<1.45;a+=.7){const x=Math.sin(a)*r,dy=Math.cos(a)*r*.3;s.push(x,y+dy,x,yy+dy);h.push(x+1.2,y+dy-1.5,x+1.2,yy+dy+2)}}
  rd3_sg(c,s,P.mort,1.2);rd3_sg(c,h,'rgba(255,255,240,.18)',1)}
/* things standing in water: rd3_clipUp clips to above the waterline (a front half-ellipse from (x0,yw) to (x1,yw), sagging ry);
   rd3_ghost then draws the drowned part as a fading, water-tinted shape, and the bright line where it meets the water */
function rd3_clipUp(c,x0,x1,yw,ry){const cx=(x0+x1)/2,rx=(x1-x0)/2;c.save();c.beginPath();c.moveTo(x0-400,yw-700);c.lineTo(x1+400,yw-700);c.lineTo(x1+400,yw);c.lineTo(x1+1,yw);c.ellipse(cx,yw,rx+1,ry,0,0,Math.PI,false);c.lineTo(x0-400,yw);c.closePath();c.clip()}
function rd3_ghost(c,x0,x1,yw,ry,P,shape,depth){const cx=(x0+x1)/2,rx=(x1-x0)/2;c.save();c.beginPath();c.moveTo(x0-1,yw);c.ellipse(cx,yw,rx+1,ry,0,Math.PI,0,true);c.lineTo(x1+1,yw+ry+depth);c.lineTo(x0-1,yw+ry+depth);c.closePath();c.clip();
  c.beginPath();shape();const g=c.createLinearGradient(0,yw,0,yw+ry+depth);g.addColorStop(0,P.uw+'.6)');g.addColorStop(1,P.uw+'0)');c.fillStyle=g;c.fill();
  c.strokeStyle=P.uw+'.25)';c.lineWidth=1;c.beginPath();for(const k of[.35,.7]){c.moveTo(x0,yw+ry*.2+depth*k);c.quadraticCurveTo(cx,yw+ry+depth*k,x1,yw+ry*.2+depth*k)}c.stroke();c.restore();
  c.beginPath();c.ellipse(cx,yw,rx+1.5,ry,0,Math.PI*.98,Math.PI*.02,true);c.strokeStyle=P.wHi;c.lineWidth=2;c.lineCap='round';c.stroke();
  c.beginPath();c.ellipse(cx,yw+2.5,rx+5,ry+2,0,Math.PI*.85,Math.PI*.15,true);c.strokeStyle=P.wHi2;c.lineWidth=1.2;c.stroke()}
/* a stone block sticking out of the water, its foot drowned */
function rd3_block(c,x,y,w,h,a,P){c.save();c.translate(x,y);c.rotate(a);const yw=-h*.3;rd3_clipUp(c,-w/2,w/2,yw,3);
  rd3_pg(c,[-w/2,4,-w/2,-h,w*.2,-h-3,w/2,-h+2,w/2,4],P.st,2);rd3_fl(c,[-w/2+2,-h+1,w*.2,-h-2,w/2-2,-h+3,w*.1,-h+4],P.stT);rd3_fl(c,[w*.2,4,w*.25,-h,w/2,-h+2,w/2,4],P.stD);
  rd3_dt(c,[[-w*.2,-h+1,w*.22,2.4]],P.moss);c.restore();rd3_ghost(c,-w/2,w/2,yw,3,P,()=>c.rect(-w/2,yw-4,w,30),10);c.restore()}
const rd3_TW={x:-38,y:8,r:46,a:-.09};
function rd3_ruin(c,D,R){const P=rd3_ruinPal(D);c.lineCap='round';c.lineJoin='round';
  /* the deep water round the foot, soft-edged so it melts into the pond */
  {c.save();c.scale(1,.3);const g=c.createRadialGradient(-10,10/.3,10,-10,10/.3,136);g.addColorStop(0,P.deep+'.5)');g.addColorStop(.8,P.deep+'.08)');g.addColorStop(1,P.deep+'0)');c.fillStyle=g;c.beginPath();c.arc(-10,10/.3,136,0,TAU);c.fill();c.restore()}
  /* reflections */
  c.fillStyle=P.ref;for(let i=0;i<6;i++){const y=14+i*6;c.beginPath();c.ellipse(-36+Math.sin(i)*3,y,38-i*4,2.4,0,0,TAU);c.fill();c.beginPath();c.ellipse(92+Math.cos(i)*3,y+2,34-i*4,2,0,0,TAU);c.fill()}
  /* far rubble, behind */
  rd3_block(c,-118,4,20,12,.2,P);rd3_block(c,134,-2,18,10,-.3,P);
  /* ---- the arch, half sunk, leaning a little ---- */
  c.save();c.translate(92,10);c.rotate(.06);
  const AX=34,AW=18,AY=-80;
  for(const s of[-1,1]){const x=s*AX;rd3_clipUp(c,x-AW/2,x+AW/2,6,4);rd3_pg(c,[x-AW/2,24,x-AW/2,AY,x+AW/2,AY,x+AW/2,24],P.st,2.6);rd3_fl(c,[x+AW/2-6,24,x+AW/2-6,AY,x+AW/2,AY,x+AW/2,24],P.stD);rd3_fl(c,[x-AW/2,24,x-AW/2,AY,x-AW/2+4,AY,x-AW/2+4,24],P.stL);
    const s2=[];for(let y=12;y>AY;y-=14)s2.push(x-AW/2,y,x+AW/2,y);for(let y=12,i=0;y>AY;y-=14,i++)s2.push(x+(i%2?-2:3),y,x+(i%2?-2:3),y-14);rd3_sg(c,s2,P.mort,1.1);
    c.fillStyle=P.slime;c.fillRect(x-AW/2,-4,AW,12);c.restore();rd3_ghost(c,x-AW/2,x+AW/2,6,4,P,()=>c.rect(x-AW/2,0,AW,40),16)}
  /* voussoirs round the arch */
  {const ro=AX+AW/2,ri=AX-AW/2,n=9;for(let i=0;i<n;i++){const a0=Math.PI+i/n*Math.PI,a1=Math.PI+(i+1)/n*Math.PI,br=i===n-1?.6:1;
      const p=[Math.cos(a0)*ri,AY+Math.sin(a0)*ri*.95,Math.cos(a0)*ro,AY+Math.sin(a0)*ro*.95,Math.cos(a1)*ro*br+(1-br)*Math.cos(a1)*ri,AY+Math.sin(a1)*ro*.95*br+(1-br)*Math.sin(a1)*ri,Math.cos(a1)*ri,AY+Math.sin(a1)*ri*.95];
      rd3_pg(c,p,i===4?P.stT:(i%2?P.st:P.stL),2.2)}
    c.beginPath();c.arc(0,AY,ro+.5,Math.PI*1.05,Math.PI*1.45);c.strokeStyle='rgba(255,255,240,.3)';c.lineWidth=1.6;c.stroke()}
  /* a skull carved on the keystone (dead), a mason's mark (living) */
  if(D){drawSkull(c,0,AY-31,.52)}else{rd3_sg(c,[-3,AY-36,3,AY-36,0,AY-39,0,AY-33],'rgba(60,60,60,.6)',1.2)}
  /* the bell's iron bracket under the keystone */
  rd3_bm(c,[-6,AY-AX+AW/2+2,6,AY-AX+AW/2+2,0,AY-AX+AW/2+2,0,AY-AX+AW/2+8],'#4a4650',2.4,2);
  /* moss and ivy draped over the arch */
  rd3_dt(c,[[-AX-6,AY-10,8,4],[-AX+4,AY-26,7,3.4],[-12,AY-AX-4,8,3]],P.moss);
  {c.beginPath();for(const v of[[-AX-8,AY-4,40],[-AX+6,AY-20,26],[-AX-10,AY+20,22],[AX+8,AY-6,30]])for(let j=0;j<v[2];j+=7){const x=v[0]+Math.sin(j*.3)*3,y=v[1]+j;c.moveTo(x+4.5,y);c.ellipse(x,y,4.5,3.4,j*.7,0,TAU)}rd3_sf(c,P.ivy,2.4);
    c.beginPath();for(const v of[[-AX-8,AY-4,40],[-AX+6,AY-20,26],[AX+8,AY-6,30]])for(let j=0;j<v[2];j+=7){const x=v[0]+Math.sin(j*.3)*3-1,y=v[1]+j-1;c.moveTo(x+2,y);c.ellipse(x,y,2,1.4,0,0,TAU)}c.fillStyle=P.ivyL;c.fill()}
  /* the drowned feet of the pillars */
  c.restore();
  /* ---- the tower ---- */
  c.save();c.translate(rd3_TW.x,rd3_TW.y);c.rotate(rd3_TW.a);const r=rd3_TW.r;
  /* the back wall's inside, seen over the broken front */
  const BK=[-r,-150,-r+8,-170,-r+20,-172,-r+22,-186,-r+34,-186,-r+36,-174,-6,-178,4,-164,18,-168,r-6,-150,r,-138];
  poly(c,BK.concat([r,-120,-r,-120]));fs(c,P.in,OUT,2.8);rd3_fl(c,[-r+4,-150,-r+10,-166,-r+20,-168,-r+22,-180,-r+32,-180,-r+34,-170,-6,-172,-6,-130,-r+4,-130],P.inL);
  rd3_courses(c,r*.9,-180,-124,11,{mort:'rgba(0,0,0,.35)'},R);
  /* the body, cut at the waterline */
  rd3_clipUp(c,-r,r,4,13);
  const FR=[r,-138,r-8,-128,r-14,-132,22,-118,10,-124,0,-112,-14,-126,-24,-136,-r+8,-142,-r,-150];
  c.beginPath();c.moveTo(-r,30);c.lineTo(-r,-150);for(let i=FR.length-2;i>=0;i-=2)c.lineTo(FR[i],FR[i+1]);c.lineTo(r,30);c.closePath();fs(c,P.st,OUT,3.4);
  c.save();c.beginPath();c.moveTo(-r,30);c.lineTo(-r,-150);for(let i=FR.length-2;i>=0;i-=2)c.lineTo(FR[i],FR[i+1]);c.lineTo(r,30);c.closePath();c.clip();
  c.fillStyle=P.stL;c.fillRect(-r,-200,r*.45,240);c.fillStyle=P.stD;c.fillRect(r*.35,-200,r*.65,240);c.fillStyle=P.stS;c.fillRect(r*.75,-200,r*.3,240);
  c.fillStyle='rgba(255,255,240,.18)';c.fillRect(-r+3,-200,4,240);
  rd3_courses(c,r,-160,30,13,P,R);
  /* single stones lighter or darker, a few fallen out */
  for(let i=0;i<9;i++){const yy=-150+R()*150,xx=-r+6+R()*(2*r-16),ww=10+R()*8;rd3_fl(c,[xx,yy,xx+ww,yy,xx+ww,yy-11,xx,yy-11],i%2?'rgba(255,255,240,.16)':'rgba(30,30,40,.14)')}
  for(const q of[[-30,-28],[26,-108],[34,-12]]){rr(c,q[0],q[1],12,9,1.5);fs(c,P.in,OUT,1.6);rd3_fl(c,[q[0]+1,q[1]+8,q[0]+11,q[1]+8,q[0]+11,q[1]+5,q[0]+1,q[1]+5],P.inL)}
  /* broken edge's rim, lit */
  c.beginPath();c.moveTo(FR[FR.length-2],FR[FR.length-1]);for(let i=FR.length-4;i>=0;i-=2)c.lineTo(FR[i],FR[i+1]);c.strokeStyle=P.stT;c.lineWidth=5;c.stroke();
  /* cracks */
  rd3_sg(c,[8,-118,4,-100,4,-100,10,-88,10,-88,6,-74,-30,-60,-24,-48,-24,-48,-28,-36,30,-20,24,-8],'rgba(20,15,20,.6)',1.6);
  /* a slime and moss band at the waterline */
  c.fillStyle=P.slime;c.beginPath();c.moveTo(-r,-6);for(let i=0;i<=12;i++){const x=-r+i/12*2*r;c.lineTo(x,-8-Math.abs(Math.sin(i*1.7))*7+Math.cos(i/12*Math.PI-Math.PI/2)*0)}c.lineTo(r,30);c.lineTo(-r,30);c.closePath();c.fill();
  c.restore();
  /* windows: an arched one with its sill, an arrow slit, the old door drowned to its arch */
  {const wx=-6,wy=-84;c.beginPath();c.moveTo(wx-9,wy+16);c.lineTo(wx-9,wy-4);c.arc(wx,wy-4,9,Math.PI,0);c.lineTo(wx+9,wy+16);c.closePath();fs(c,P.stT,OUT,2.4);
    c.beginPath();c.moveTo(wx-6,wy+15);c.lineTo(wx-6,wy-4);c.arc(wx,wy-4,6,Math.PI,0);c.lineTo(wx+6,wy+15);c.closePath();fs(c,P.win,OUT,1.6);rr(c,wx-11,wy+15,22,4,1.4);fs(c,P.stL,OUT,1.6);
    if(D){glow(c,wx,wy+2,16,'255,30,20',.6);rd3_dt(c,[[wx-2.4,wy+2,1.4,1],[wx+2.4,wy+2,1.4,1]],'#ff3b2f')}
    rr(c,18,-58,6,20,2.5);fs(c,P.win,OUT,1.8);rr(c,15,-60,12,3,1);fs(c,P.stL,OUT,1.2);
    c.beginPath();c.moveTo(-30,14);c.lineTo(-30,-6);c.arc(-18,-6,12,Math.PI,0);c.lineTo(-6,14);c.closePath();fs(c,P.win,OUT,2.2);c.beginPath();c.arc(-18,-6,15,Math.PI*1.02,Math.PI*1.98);c.strokeStyle=P.stT;c.lineWidth=3.4;c.stroke()}
  /* skull carvings (dead) or a worn crest (living) */
  if(D){c.save();c.translate(-22,-122);c.scale(1.3,1.3);drawSkull(c,0,0,1);c.restore();c.fillStyle='rgba(20,10,10,.45)';ell(c,-22,-121,10,10);c.fill();c.save();c.translate(-22,-122);c.scale(1.3,1.3);drawSkull(c,0,0,1);c.restore();
    drawSkull(c,26,-96,.62);drip(c,-22,-110,10,1.4);drip(c,26,-90,7,1.2)}
  else{ell(c,-22,-122,10,10);fs(c,P.st,OUT,2);ell(c,-22,-122,7,7);c.strokeStyle='rgba(40,40,45,.45)';c.lineWidth=1.2;c.stroke();c.beginPath();for(let i=0;i<4;i++){const a=i*Math.PI/2+.4;c.moveTo(-22+Math.cos(a)*2,-122+Math.sin(a)*2);c.lineTo(-22+Math.cos(a)*6,-122+Math.sin(a)*6)}c.moveTo(-20,-122);c.arc(-22,-122,2,0,TAU);c.strokeStyle='rgba(40,40,45,.5)';c.stroke();c.beginPath();c.arc(-22,-122,9.4,Math.PI*1.1,Math.PI*1.6);c.strokeStyle='rgba(255,255,240,.45)';c.lineWidth=1.4;c.stroke()}
  /* ivy climbing the left and spilling over the broken top */
  {const V=[[-r+4,10,-r+8,-40,-r+2,-90,-r+10,-140],[-r+14,-6,-r+24,-40,-r+16,-70,-r+26,-100],[r-6,-130,r-2,-100,r-10,-80,r-4,-50]];
    c.beginPath();for(const v of V){c.moveTo(v[0],v[1]);c.bezierCurveTo(v[2],v[3],v[4],v[5],v[6],v[7])}c.strokeStyle=OUT;c.lineWidth=3.2;c.stroke();c.strokeStyle=P.vine;c.lineWidth=1.6;c.stroke();
    const L=[];for(const v of V)for(let i=0;i<=18;i++){const u=i/18,q=1-u,x=q*q*q*v[0]+3*q*q*u*v[2]+3*q*u*u*v[4]+u*u*u*v[6],y=q*q*q*v[1]+3*q*q*u*v[3]+3*q*u*u*v[5]+u*u*u*v[7],o=Math.sin(i*2.7+v[0])*5;if(D&&i%3)continue;L.push([x+o,y,3.6,2.6,i*1.3]);if(!D&&i%3===1)L.push([x-o*.6,y+3,3,2.2,i])}
    for(const q of[[-r+12,-146],[-r+18,-150],[-r+26,-146],[-r+32,-142],[-r+4,-150],[-r+8,-140],[-8,-122],[0,-117],[6,-112],[r-12,-134],[r-6,-136],[r-16,-128],[-r+2,-128],[-r+6,-118]])L.push([q[0],q[1],3.8,2.8,q[0]*.3]);
    for(let j=0;j<5;j++)L.push([-4+j*2,-112+j*6,3.4,2.4,j]);
    c.beginPath();for(const q of L){c.moveTo(q[0]+q[2],q[1]);c.ellipse(q[0],q[1],q[2],q[3],q[4],0,TAU)}rd3_sf(c,P.ivy,2.4);
    c.beginPath();for(const q of L){c.moveTo(q[0]+q[2]*.5-1,q[1]-1);c.ellipse(q[0]-1,q[1]-1,q[2]*.5,q[3]*.4,q[4],0,TAU)}c.fillStyle=P.ivyL;c.fill()}
  /* a broken beam and a sapling (a snag with a skull in the dark) on the top */
  rd3_bm(c,[r-20,-128,r+18,-150],P.wood,5);rd3_sg(c,[r-18,-130,r+14,-149],P.woodL,1.6);
  if(D){rd3_pl(c,[-r+26,-178,-r+25,-196],'#3a3236',3);rd3_pl(c,[-r+25,-188,-r+14,-196],'#3a3236',2);rd3_pl(c,[-r+25,-186,-r+34,-192],'#3a3236',1.6);drawSkull(c,-r+25,-198,.5);glow(c,-r+25,-199,8,'255,40,30',.6)}
  else{rd3_pl(c,[-r+28,-178,-r+26,-188],'#6a5038',2.4);c.beginPath();for(const q of[[-r+19,-191,8,6],[-r+33,-192,8,6],[-r+26,-199,8,5.5]]){c.moveTo(q[0]+q[2],q[1]);c.ellipse(q[0],q[1],q[2],q[3],0,0,TAU)}rd3_sf(c,'#4f8a44',2.4);rd3_dt(c,[[-r+22,-195,3.6,2.2],[-r+30,-197,2.6,1.8]],'#78b05c');
    rd3_tuft(c,-r+6,-150,.8,'#4e7a3e','rgba(200,230,140,.45)');rd3_tuft(c,r-10,-136,.7,'#4e7a3e','rgba(200,230,140,.45)')}
  c.restore();
  /* the drowned foot */
  rd3_ghost(c,-r,r,4,13,P,()=>c.rect(-r,-4,2*r,80),14);
  c.restore();
  /* rings round the tower's foot, rubble, lily pads, reeds */
  rd3_ring(c,-36,16,58,P.wHi2,1.4);
  rd3_block(c,-96,26,26,16,-.25,P);rd3_block(c,-74,36,16,10,.3,P);rd3_block(c,36,34,22,13,.15,P);rd3_block(c,126,24,16,10,.4,P);
  if(D){/* ribs out of the water, a floating skull */for(const x of[10,18,26]){rd3_qc(c,x,40,x-4,28,x+4,24,'#e6dfc8',2.4,2.2)}drawSkull(c,-120,36,.6);rd3_ring(c,-120,40,10,P.wHi,1)}
  else{/* a heron on the rubble */const hx=-96,hy=6;rd3_bm(c,[hx-2,hy,hx-1,hy-16,hx+3,hy,hx+2,hy-14],'#d8a040',1.2,1.8);ell(c,hx,hy-22,11,7);fs(c,'#c8ccd4',OUT,2);rd3_fl(c,[hx+4,hy-26,hx+12,hy-22,hx+6,hy-17],'#8a92a0');
    rd3_qc(c,hx-6,hy-26,hx-12,hy-34,hx-6,hy-40,'#dfe2e8',3.4,2.4);ell(c,hx-5,hy-42,4,3.4);fs(c,'#e8ebef',OUT,1.6);rd3_fl(c,[hx-8,hy-44,hx+2,hy-46,hx-4,hy-43],'#3a3e48');rd3_pg(c,[hx-8,hy-42,hx-20,hy-40,hx-8,hy-40],'#e0a83a',1.2);rd3_dt(c,[[hx-6,hy-42.6,.8]],OUT)}
  rd3_lily(c,-132,24,10,P,!D);rd3_lily(c,-58,40,9,P,false);rd3_lily(c,70,38,11,P,!D);rd3_lily(c,112,34,8,P,false);rd3_lily(c,-10,42,7,P,false);
  rd3_reeds(c,-128,12,.95,P,R,7);rd3_reeds(c,132,12,.85,P,R,6);rd3_reeds(c,50,20,.6,P,R,5);
  rd3_glints(c,[[-70,30,7],[10,30,6],[110,28,8],[-120,30,5]],P.wHi)}
function rd3_ruinLive(c,t,D){const col=D?'255,120,110':'200,240,220';
  /* rings spreading slowly from the tower's foot and the arch's */
  for(let i=0;i<3;i++){const u=(t*.18+i/3)%1;c.strokeStyle=`rgba(${col},${(1-u)*.5})`;c.lineWidth=1.4;c.beginPath();c.ellipse(-38,14,50+u*60,(50+u*60)*.3,0,0,TAU);c.stroke()}
  {const u=(t*.18+.5)%1;c.strokeStyle=`rgba(${col},${(1-u)*.4})`;c.lineWidth=1.2;c.beginPath();c.ellipse(92,18,46+u*40,(46+u*40)*.28,0,0,TAU);c.stroke()}
  /* the bell, swaying under the keystone */
  c.save();c.translate(92,10);c.rotate(.06);c.translate(0,-80-34+9+8);c.rotate(Math.sin(t*1.3)*.22);
  const B=D?['#5a2a22','#8a4030','#3a1612']:['#8a5a2a','#b07a3a','#5a3a1a'];
  rd3_bm(c,[0,0,0,5],'#4a4650',2,2);
  c.beginPath();c.moveTo(-5,5);c.quadraticCurveTo(-6,5,-7,10);c.quadraticCurveTo(-8,20,-13,25);c.lineTo(13,25);c.quadraticCurveTo(8,20,7,10);c.quadraticCurveTo(6,5,5,5);c.closePath();fs(c,B[0],OUT,2.2);
  c.beginPath();c.moveTo(-4,8);c.quadraticCurveTo(-6,18,-9,23);c.lineTo(-5,23);c.quadraticCurveTo(-3,16,-2,8);c.closePath();c.fillStyle=B[1];c.fill();
  rr(c,-14,23,28,4,2);fs(c,B[2],OUT,1.6);ell(c,Math.sin(t*1.3-.6)*3,29,2.6,2.6);fs(c,B[2],OUT,1.2);
  c.fillStyle=D?'rgba(120,20,10,.7)':'rgba(70,140,110,.7)';ell(c,4,14,2.4,3.4);c.fill();ell(c,-2,20,1.6,2);c.fill();
  c.restore()}
SCENE_ART.ruin={box:[-150,-200,150,50],foot:[130,45],draw(c,D,R){c.save();rd3_ruin(c,!!D,R||rng(41));c.restore()},live(c,t,D,q){c.save();rd3_ruinLive(c,t,!!D);c.restore()}};

/* ======================= 4. the standing stones ======================= */
function rd3_stPal(D){return D?{
    st:'#6d6670',stL:'#857e88',stD:'#4e4852',stT:'#958e98',crack:'rgba(20,10,20,.55)',lich:'#8a8270',lich2:'#6e6a5c',moss:'#3e4236',mossL:'#545848',
    rune:'#8e1b1f',runeL:'#c81e24',glow:'255,40,30',ring:'rgba(110,8,12,.35)',
    tuft:'#3a4434',tuftH:'rgba(150,140,110,.4)',fern:'#4a4c3e',fernL:'#5e5e4c',shroom:'#c8bfae',shroomD:'#9c0f14',rock:'#5d5560',rockL:'#7a7280',
    worn:'rgba(20,10,12,.25)',wornL:'rgba(120,100,90,.12)'}:{
    st:'#8d9198',stL:'#aab0b6',stD:'#6a6e76',stT:'#bfc4c8',crack:'rgba(30,30,45,.5)',lich:'#c9cf8a',lich2:'#a4b878',moss:'#5f8a46',mossL:'#7fa95a',
    rune:'#2e5a52',runeL:'#9ff5d8',glow:'110,255,200',ring:'rgba(150,255,220,.16)',
    tuft:'#4e7a3e',tuftH:'rgba(200,230,140,.45)',fern:'#4f8a44',fernL:'#78b05c',shroom:'#c8443a',shroomD:'#fff',rock:'#8f9298',rockL:'#b4b7bd',
    worn:'rgba(60,50,30,.18)',wornL:'rgba(200,220,150,.12)'}}
/* the ring: x, base y, width, height, lean, rune kind (-1 none), shape (0 rounded, 1 slanted, 2 broken/flat) */
const rd3_STONES=[[-118,-34,36,74,-.06,0,0],[-34,-46,32,84,.02,-1,2],[34,-46,32,86,-.02,1,2],[118,-32,32,68,.07,2,1],[-164,8,32,58,-.1,-1,1],[164,10,30,54,.14,3,0],[-104,54,36,46,.05,4,0],[22,68,30,28,-.04,-1,2]];
/* where a stone's rune sits (its front face, a little above the middle) */
function rd3_runeAt(s){const y=-s[3]*.52;return[s[0]-y*s[4],s[1]+y]}
function rd3_glyph(c,x,y,k,sz){c.beginPath();const S=sz;
  if(k===0){c.moveTo(x,y-9*S);c.lineTo(x,y+9*S);c.moveTo(x,y-3*S);c.lineTo(x-5*S,y-8*S);c.moveTo(x,y-3*S);c.lineTo(x+5*S,y-8*S);c.moveTo(x-4*S,y+6*S);c.lineTo(x+4*S,y+6*S)}
  else if(k===1){c.moveTo(x,y-9*S);c.lineTo(x+6*S,y);c.lineTo(x,y+9*S);c.lineTo(x-6*S,y);c.closePath();c.moveTo(x+1.4*S,y);c.arc(x,y,1.4*S,0,TAU)}
  else if(k===2){for(let i=0;i<=24;i++){const a=i/24*TAU*1.6,r=1+i*.32*S;i?c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r):c.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}}
  else if(k===3){c.moveTo(x,y+9*S);c.lineTo(x,y-9*S);c.lineTo(x-5*S,y-4*S);c.moveTo(x,y-9*S);c.lineTo(x+5*S,y-4*S);c.moveTo(x-4*S,y+2*S);c.lineTo(x+4*S,y+2*S)}
  else{c.moveTo(x-6*S,y-6*S);c.lineTo(x+6*S,y+6*S);c.moveTo(x+6*S,y-6*S);c.lineTo(x-6*S,y+6*S);c.moveTo(x,y-9*S);c.lineTo(x,y+9*S)}}
/* a smooth closed outline through the midpoints of a polygon's edges (rounded corners) */
function rd3_smooth(c,p){const n=p.length/2,m=i=>[(p[(i%n)*2]+p[((i+1)%n)*2])/2,(p[(i%n)*2+1]+p[((i+1)%n)*2+1])/2];c.beginPath();let q=m(0);c.moveTo(q[0],q[1]);for(let i=1;i<=n;i++){q=m(i);c.quadraticCurveTo(p[(i%n)*2],p[(i%n)*2+1],q[0],q[1])}c.closePath()}
/* a standing stone's outline in three runs: up the left side, across the top, down the right; kinds 0 rounded, 1 slanted, 2 broken; it tapers a little */
function rd3_stoneShape(w,h,k){const L=-w/2,Rr=w/2;let l,t,r;
  if(k===1){l=[L,2,L-1.5,-h*.4,L+1,-h*.8];t=[L+1,-h*.8,L+w*.14,-h+4,L+w*.34,-h,w*.06,-h+5,Rr-w*.16,-h+13,Rr,-h+21];r=[Rr,-h+21,Rr+2,-h*.45,Rr+.5,-h*.2,Rr,2]}
  else if(k===2){l=[L,2,L-1,-h*.5,L,-h+6];t=[L,-h+6,-w*.26,-h,-w*.06,-h+8,w*.14,-h+2,w*.3,-h+9,Rr,-h+4];r=[Rr,-h+4,Rr+1,-h*.5,Rr,2]}
  else{l=[L,2,L-2,-h*.35,L-.5,-h*.68];t=[L-.5,-h*.68,L+w*.06,-h+10,L+w*.24,-h+2,w*.04,-h,Rr-w*.24,-h+2.5,Rr-w*.07,-h+10,Rr+.5,-h*.72];r=[Rr+.5,-h*.72,Rr+2,-h*.42,Rr+1,-h*.18,Rr,2]}
  const tap=a=>{for(let i=0;i<a.length;i+=2)a[i]*=1-.14*Math.min(1,Math.max(0,-a[i+1]/h));return a};
  return[tap(l),tap(t),tap(r)]}
function rd3_stone(c,s,P,R,D){const x=s[0],y=s[1],w=s[2],h=s[3],ln=s[4],k=s[6],d=w*.3,dy=-w*.13;
  c.save();c.translate(x,y);c.transform(1,0,-ln,1,0,0);
  c.fillStyle='rgba(20,20,45,.28)';ell(c,d*.5+3,2,w*.66+d*.5,6.5);c.fill();
  const S=rd3_stoneShape(w,h,k),l=S[0],t=S[1],r=S[2],off=a=>{const o=[];for(let i=a.length-2;i>=0;i-=2)o.push(a[i]+d,a[i+1]+dy);return o};
  /* side, top, front */
  rd3_smooth(c,r.concat(off(r)));fs(c,P.stD,OUT,2.6);
  rd3_smooth(c,t.concat(off(t)));fs(c,P.stT,OUT,2.4);
  const F=l.concat(t.slice(2),r.slice(2));rd3_smooth(c,F);fs(c,P.st,OUT,3);
  c.save();rd3_smooth(c,F);c.clip();
  rd3_fl(c,[-w/2-4,6,-w/2-4,-h-6,-w*.2,-h-6,-w*.26,6],P.stL);rd3_fl(c,[w*.26,6,w*.22,-h-6,w/2+4,-h-6,w/2+4,6],'rgba(40,40,70,.2)');
  c.beginPath();c.moveTo(t[0],t[1]+2);for(let i=2;i<t.length;i+=2)c.lineTo(t[i],t[i+1]+2);c.strokeStyle='rgba(255,255,245,.35)';c.lineWidth=2.4;c.stroke();
  /* grain, cracks, chips, lichen */
  c.beginPath();for(let i=0;i<3;i++){const yy=-h*(.2+i*.25+R()*.08);c.moveTo(-w/2,yy);c.quadraticCurveTo(0,yy+(R()-.5)*6,w/2,yy+(R()-.5)*4)}c.strokeStyle='rgba(30,30,50,.14)';c.lineWidth=1.6;c.stroke();
  {const cx=(R()-.5)*w*.4,cy=-h*(.55+R()*.25);rd3_sg(c,[cx,cy,cx+3,cy+h*.12,cx+3,cy+h*.12,cx-2,cy+h*.22,cx+3,cy+h*.12,cx+w*.2,cy+h*.18],P.crack,1.3);
    rd3_sg(c,[cx-1,cy+1,cx+2,cy+h*.12],'rgba(255,255,245,.3)',.8)}
  rd3_fl(c,[-w/2+1,-h*.42,-w/2+5,-h*.4,-w/2+1,-h*.34],'rgba(255,255,245,.4)');
  for(let j=0;j<2;j++){const lx=(R()-.5)*w*.6,ly=-h*(.15+R()*.6),L=[];for(let i=0;i<5;i++)L.push([lx+(R()-.5)*8,ly+(R()-.5)*7,.9+R()*1.8,(.9+R()*1.6)*.75]);rd3_dt(c,L,P.lich);rd3_dt(c,L.map(q=>[q[0]+.8,q[1]+.6,q[2]*.5,q[3]*.5]),P.lich2)}
  c.restore();
  /* moss draped over the top, at the foot, a strand or two hanging */
  {c.beginPath();for(let i=0;i<t.length-2;i+=2){if(R()<.3)continue;const mx=(t[i]+t[i+2])/2,my=(t[i+1]+t[i+3])/2+2;c.moveTo(mx+w*.13,my);c.ellipse(mx,my,w*.13,3.4,0,0,TAU)}
    for(const q of[[-w*.3,-3,w*.3,5],[w*.22,-2,w*.24,4]]){c.moveTo(q[0]+q[2],q[1]);c.ellipse(q[0],q[1],q[2],q[3],0,0,TAU)}rd3_sf(c,P.moss,2.2);
    rd3_dt(c,[[t[2]+2,t[3]+1,w*.08,1.4],[-w*.34,-5,w*.12,1.5]],P.mossL);
    if(!D){c.beginPath();const hx=t[4],hy=t[5]+3;for(let j=0;j<3;j++){c.moveTo(hx+2.4,hy+j*5);c.ellipse(hx+Math.sin(j)*1.2,hy+j*5,2.4-j*.4,3,0,0,TAU)}rd3_sf(c,P.moss,1.8)}}
  /* the rune: a carved groove; the glow is the live part */
  if(s[5]>=0){const ry=-h*.52;rd3_glyph(c,0,ry,s[5],w/34);c.strokeStyle='rgba(20,20,30,.6)';c.lineWidth=3.2;c.lineCap='round';c.lineJoin='round';c.stroke();rd3_glyph(c,0,ry,s[5],w/34);c.strokeStyle=P.rune;c.lineWidth=1.6;c.stroke();
    if(D){drip(c,0,ry+9*w/34,8,1.3);drip(c,-4*w/34,ry+7*w/34,5,1.1)}}
  c.restore();
  rd3_tuft(c,x-w*.45,y+3,.8,P.tuft,P.tuftH);rd3_tuft(c,x+w*.5,y+4,.65,P.tuft,P.tuftH)}
function rd3_stones(c,D,R){const P=rd3_stPal(D);c.lineCap='round';c.lineJoin='round';
  /* a worn ring of ground, lighter inside */
  c.fillStyle=P.worn;ell(c,0,10,176,64);c.fill();c.fillStyle=P.wornL;ell(c,0,10,150,52);c.fill();
  c.strokeStyle=P.ring;c.lineWidth=3;c.beginPath();c.ellipse(0,10,96,32,0,0,TAU);c.stroke();
  /* wildflowers in the grass (blood spatter in the dark) */
  if(!D){const cols=['#f6f0ff','#ffe14d','#c9a0ff','#f6c1d8'];for(let i=0;i<46;i++){const a=R()*TAU,q=.25+R()*.75,fx=Math.cos(a)*170*q,fy=10+Math.sin(a)*60*q;if(Math.abs(fx)<40&&Math.abs(fy-6)<18)continue;const z=1.1+R()*.8;c.fillStyle=cols[i%4];c.beginPath();for(let j=0;j<4;j++){const b=j*TAU/4;c.moveTo(fx+Math.cos(b)*z+z*.7,fy+Math.sin(b)*z*.8);c.ellipse(fx+Math.cos(b)*z,fy+Math.sin(b)*z*.8,z*.7,z*.6,0,0,TAU)}c.fill();c.fillStyle='#e8a03a';ell(c,fx,fy,z*.4,z*.35);c.fill()}}
  else{for(let i=0;i<9;i++){const a=R()*TAU,q=.3+R()*.6;bloodPool(c,Math.cos(a)*150*q,10+Math.sin(a)*52*q,4+R()*8,R,.55)}}
  /* a fairy ring of little toadstools round the altar (bone candles and blood drops in the dark) */
  for(let i=0;i<18;i++){const a=i/18*TAU+.1,fx=Math.cos(a)*64,fy=8+Math.sin(a)*22;if(Math.sin(a)<-.1&&i%2)continue;
    if(D){if(i%3===0){rr(c,fx-1.6,fy-6,3.2,6,1);fs(c,'#d8d0bc',OUT,1);c.fillStyle='#ff4a2a';ell(c,fx,fy-7.6,1.2,2);c.fill()}else{c.fillStyle='rgba(120,10,14,.75)';ell(c,fx,fy,2.4,1.2);c.fill()}}
    else{const z=.3+((i*7)%5)*.04;c.save();c.translate(fx,fy);c.scale(z,z);rr(c,-2.4,-10,4.8,10.5,2);fs(c,'#f2ead6',OUT,2.4);c.beginPath();c.moveTo(-9,-9);c.quadraticCurveTo(-8,-18,0,-18);c.quadraticCurveTo(8,-18,9,-9);c.quadraticCurveTo(0,-7,-9,-9);c.closePath();fs(c,'#d9b98a',OUT,2.6);c.restore()}}
  /* stones from the back to the front, the altar in the middle */
  const S=rd3_STONES.slice().sort((a,b)=>a[1]-b[1]);
  const lintel=()=>{rd3_smooth(c,[-56,-126,-10,-129,54,-130,62,-136,10,-136,-48,-133]);fs(c,P.stT,OUT,2.4);rd3_smooth(c,[-57,-125,-20,-128,20,-129,55,-130,56,-116,10,-115,-30,-113,-56,-112]);fs(c,P.st,OUT,3);rd3_pg(c,[54,-130,62,-136,63,-122,55,-116],P.stD,2.4);
    rd3_fl(c,[-54,-124,-20,-125,-20,-116,-54,-114],P.stL);rd3_sg(c,[-10,-125,-6,-117,20,-128,24,-120],P.crack,1.3);
    c.beginPath();for(const q of[[-40,-130,12,3.4],[-16,-132,9,3],[30,-134,10,3],[-52,-120,3,6]]){c.moveTo(q[0]+q[2],q[1]);c.ellipse(q[0],q[1],q[2],q[3],0,0,TAU)}rd3_sf(c,P.moss,2.2);
    if(!D)for(const v of[[-46,-114,22],[-30,-113,14],[40,-116,18]]){c.beginPath();for(let j=0;j<v[2];j+=5){c.moveTo(v[0]+3,v[1]+j);c.ellipse(v[0]+Math.sin(j)*1.5,v[1]+j,3,2.4,0,0,TAU)}rd3_sf(c,'#4f8a44',2)}
    else{for(const q of[[-30,-112],[12,-114]]){rd3_sg(c,[q[0],q[1],q[0],q[1]+12],'#6a5a48',1);drawSkull(c,q[0],q[1]+18,.5)}}};
  let altarDone=false,lintelDone=false;
  for(const s of S){if(!altarDone&&s[1]>8){altarDone=true;rd3_altar(c,P,R,D)}rd3_stone(c,s,P,R,D);if(!lintelDone&&s[0]===34){lintelDone=true;lintel()}}
  /* the fallen stone, lying broken in two in the grass */
  {c.save();c.translate(100,58);c.rotate(-.06);c.fillStyle='rgba(20,20,45,.25)';ell(c,6,2,58,7);c.fill();
    rd3_smooth(c,[-42,-22,-34,-32,-12,-35,12,-34,17,-27,10,-17,4,-24,-20,-26]);fs(c,P.stT,OUT,2.4);
    poly(c,[10,2,10,-17,17,-27,19,-14,17,-2]);fs(c,P.stD,OUT,2.2);rd3_sg(c,[12,-12,16,-18,13,-6,17,-9],'rgba(20,20,30,.3)',1);
    rd3_smooth(c,[-46,2,-49,-10,-43,-22,-20,-26,4,-25,10,-16,10,2]);fs(c,P.st,OUT,3);
    rd3_smooth(c,[22,-19,28,-28,48,-29,55,-21,51,-10,45,-21]);fs(c,P.stT,OUT,2.2);
    poly(c,[48,3,51,-10,55,-21,57,-8,55,2]);fs(c,P.stD,OUT,2);
    poly(c,[18,3,17,-12,22,-20,45,-21,51,-10,49,3]);fs(c,P.st,OUT,2.8);
    c.save();rd3_smooth(c,[-46,2,-49,-10,-43,-22,-20,-26,4,-25,10,-16,10,2]);c.clip();rd3_fl(c,[-50,4,-50,-30,-30,-30,-34,4],P.stL);c.restore();
    rd3_fl(c,[19,1,18.4,-11,22.4,-18,26,-18,24,1],P.stL);
    rd3_sg(c,[-20,-22,-14,-12,-14,-12,-18,-3,30,-18,34,-7],P.crack,1.2);rd3_dt(c,[[-30,-12,2,1.4],[-27,-9,1.4,1],[36,-12,1.6,1.2]],P.lich);
    rd3_glyph(c,-6,-12,2,.5);c.strokeStyle='rgba(20,20,30,.5)';c.lineWidth=2.6;c.stroke();rd3_glyph(c,-6,-12,2,.5);c.strokeStyle=P.rune;c.lineWidth=1.3;c.stroke();
    c.beginPath();for(const q of[[-30,-31,10,3],[-4,-33,10,3],[36,-27,8,2.6],[-46,-4,5,5],[2,0,8,3]]){c.moveTo(q[0]+q[2],q[1]);c.ellipse(q[0],q[1],q[2],q[3],0,0,TAU)}rd3_sf(c,P.moss,2);
    rd3_peb(c,[[13,4,3],[60,2,2.6],[-52,3,2.4]],P.st,P.stT);
    c.restore();for(const q of[[52,60,1],[78,62,.8],[118,62,.9],[150,54,.8]])rd3_tuft(c,q[0],q[1],q[2],P.tuft,P.tuftH)}
  /* toadstools in clumps, a fairy ring (bones and skulls in the dark), ferns, pebbles */
  for(const q of[[-140,30,.8],[-130,34,.6],[140,36,.75],[60,24,.55],[-60,22,.5],[-150,-20,.6],[150,-8,.55],[-86,-30,.5],[92,-24,.5]])rd3_shroom(c,q[0],q[1],q[2],P.shroom,P.shroomD);
  if(D){for(const q of[[-150,40,.7],[-80,70,.6],[150,30,.65],[-20,-40,.5],[70,74,.55]])drawSkull(c,q[0],q[1],q[2]);for(const b of[[-50,72,-34,68],[124,72,140,76],[-176,30,-166,40]])rd3_bm(c,b,'#e6dfc8',2,2)}
  for(const f of[[-182,24,1],[182,30,-1],[-60,80,1]]){c.beginPath();for(let i=0;i<5;i++){const a=-Math.PI/2+(i-2)*.42*f[2],L=18+(2-Math.abs(i-2))*6;rd3_tpath(c,rd3_qp(f[0],f[1],f[0]+Math.cos(a)*L*.6,f[1]+Math.sin(a)*L*.9,f[0]+Math.cos(a)*L,f[1]+Math.sin(a)*L*.5,4,.8,6))}rd3_sf(c,P.fern,2.2);rd3_sg(c,[f[0],f[1],f[0]-6*f[2],f[1]-16],P.fernL,1.2)}
  for(const q of[[-180,50,1],[176,58,.9],[-130,78,.8],[30,86,.8],[-20,84,.7],[90,82,.8],[-190,0,.7],[190,-10,.7],[-70,-50,.7],[80,-50,.7]])rd3_tuft(c,q[0],q[1],q[2],P.tuft,P.tuftH);
  rd3_peb(c,[[-40,80,4],[-32,82,3],[60,82,4],[-170,64,4.4],[170,40,3.6]],P.rock,P.rockL)}
function rd3_altar(c,P,R,D){/* a low flat stone in the middle, a rune circle cut in it */
  rd3_pg(c,[-34,8,-30,-6,30,-8,36,6],P.stT,2.6);rd3_pg(c,[-34,8,36,6,35,18,-33,20],P.st,2.8);rd3_fl(c,[-33,9,-12,8,-12,19,-33,20],P.stL);
  c.beginPath();c.ellipse(1,0,22,5.4,0,0,TAU);c.strokeStyle='rgba(20,20,30,.5)';c.lineWidth=2.6;c.stroke();c.beginPath();c.ellipse(1,0,22,5.4,0,0,TAU);c.strokeStyle=P.rune;c.lineWidth=1.3;c.stroke();
  rd3_sg(c,[-10,-1,-6,1,6,-2,10,0,-2,2,2,-3],P.rune,1.2);
  if(D){drawSkull(c,-4,-8,.7);drawSkull(c,10,-6,.55);c.fillStyle='rgba(110,8,12,.7)';ell(c,14,1,9,2.6);c.fill();drip(c,20,8,8,1.4);drip(c,-24,9,6,1.2);
    for(const x of[-24,26]){rr(c,x-2.4,-12,4.8,10,1.4);fs(c,'#d8d0bc',OUT,1.2);ell(c,x,-15,2,3.4);c.fillStyle='#ff4a2a';c.fill()}}
  else{/* offerings: a bowl, flowers */ell(c,-14,-3,7,2.4);fs(c,'#8a6a4a',OUT,1.4);ell(c,-14,-3.6,5,1.4);c.fillStyle='#c8443a';c.fill();for(const q of[[14,-2],[18,0],[10,1]]){ell(c,q[0],q[1],2,1.4);fs(c,'#f6c1d8',OUT,.9)}}}
function rd3_stonesLive(c,t,D){const rgb=rd3_stPal(D).glow,lite=D?'#ff5a4a':'#c8fff0';
  for(let i=0;i<rd3_STONES.length;i++){const s=rd3_STONES[i];if(s[5]<0)continue;const p=rd3_runeAt(s),k=.5+.5*Math.sin(t*1.7+i*1.9),a=.15+.35*k*k;
    if(a>.18)glow(c,p[0],p[1],18+k*6,rgb,a);c.save();c.globalAlpha=.25+.6*k*k;c.translate(s[0],s[1]);c.transform(1,0,-s[4],1,0,0);rd3_glyph(c,0,-s[3]*.52,s[5],s[2]/34);c.strokeStyle=lite;c.lineWidth=1.3;c.lineCap='round';c.lineJoin='round';c.stroke();c.restore()}
  const k=.5+.5*Math.sin(t*1.1);glow(c,1,0,30,rgb,.12+.2*k);c.strokeStyle=D?`rgba(255,70,50,${.2+.4*k})`:`rgba(170,255,225,${.2+.4*k})`;c.lineWidth=1.2;c.beginPath();c.ellipse(1,0,22,5.4,0,0,TAU);c.stroke()}
SCENE_ART.stones={box:[-200,-150,200,90],foot:[180,80],draw(c,D,R){c.save();rd3_stones(c,!!D,R||rng(43));c.restore()},live(c,t,D,q){c.save();rd3_stonesLive(c,t,!!D);c.restore()}};

/* ---------------- vale: Greenwood Vale ---------------- */
/* ================= Greenwood Vale: the road's big set pieces =================
   Four landmarks as SCENE_ART entries: the static picture (draw) is painted once into the ground picture, what moves is drawn every frame on top
   of it (live). Each has its dead-world look (D true).
     windmill  a stone tower mill on a knoll, a farmhouse, sheep. live: the sails turn round windmill.hub, chimney smoke, the sheep graze.
     fields    a patchwork of crops, hedges, a stone wall, a path and a scarecrow (live: his coat and straw flap).
     falls     the river comes in over a cliff as a waterfall into a foam pool and leaves it straight down from the origin, 50 wide like
               the game's river. live: falling streaks, foam rings, mist.
     bigoak    the Vale's ancient oak with a rope swing and birds (dead: the hanging tree, its cages and nooses sway).
   live(c,t,D,q) reads q.ph (a phase in seconds, default 0) so that two copies do not move in step. Helpers are named rd2_*. */
var SCENE_ART=window.SCENE_ART||(window.SCENE_ART={});

/* ---------- small helpers (colours pass through REMAP like fs/line/blobs do) ---------- */
function rd2_k(col){return REMAP&&typeof col==='string'?REMAP(col):col}
function rd2_f(c,col){c.fillStyle=rd2_k(col);c.fill()}
function rd2_s(c,col,lw){c.strokeStyle=rd2_k(col);c.lineWidth=lw;c.lineCap='round';c.lineJoin='round';c.stroke()}
function rd2_pp(c,p){c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath()}
function rd2_poly(c,p,col,lw){poly(c,p);fs(c,col,OUT,lw||2)}
function rd2_fill(c,p,col){c.beginPath();rd2_pp(c,p);rd2_f(c,col)}
function rd2_segs(c,s,col,lw){c.beginPath();for(let i=0;i<s.length;i+=4){c.moveTo(s[i],s[i+1]);c.lineTo(s[i+2],s[i+3])}rd2_s(c,col,lw)}
function rd2_beams(c,s,col,w){rd2_segs(c,s,OUT,w+2.4);rd2_segs(c,s,col,w)}
function rd2_el(c,e){c.moveTo(e[0]+(e[2]*Math.cos(e[4]||0)),e[1]+(e[2]*Math.sin(e[4]||0)));c.ellipse(e[0],e[1],e[2],e[3]||e[2],e[4]||0,0,TAU)}
function rd2_dots(c,L,col){c.beginPath();for(const e of L)rd2_el(c,e);rd2_f(c,col)}
function rd2_odots(c,L,col,lw){c.beginPath();for(const e of L)rd2_el(c,e);rd2_s(c,OUT,(lw||1.3)*2);rd2_f(c,col)}
function rd2_rrp(c,x,y,w,h,r){c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath()}
function rd2_raw(f){const r=REMAP;REMAP=null;try{f()}finally{REMAP=r}}
function rd2_rgba(col,a){col=rd2_k(col);if(col[0]==='#'){const h=col.slice(1);return`rgba(${parseInt(h.slice(0,2),16)},${parseInt(h.slice(2,4),16)},${parseInt(h.slice(4,6),16)},${a})`}
  const m=col.match(/[\d.]+/g);return`rgba(${m[0]},${m[1]},${m[2]},${a*(m[3]==null?1:+m[3])})`}
function rd2_lg(c,x0,y0,x1,y1,st){const g=c.createLinearGradient(x0,y0,x1,y1);for(let i=0;i<st.length;i+=2)g.addColorStop(st[i],rd2_k(st[i+1]));return g}
/* a soft spot that fades to nothing at its edge */
function rd2_soft(c,x,y,rx,ry,col,a){c.save();c.translate(x,y);c.scale(1,ry/rx);const g=c.createRadialGradient(0,0,0,0,0,rx);g.addColorStop(0,rd2_rgba(col,a));g.addColorStop(.55,rd2_rgba(col,a*.62));g.addColorStop(1,rd2_rgba(col,0));c.fillStyle=g;c.beginPath();c.arc(0,0,rx,0,TAU);c.fill();c.restore()}
function rd2_sm(u){u=u<0?0:u>1?1:u;return u*u*(3-2*u)}
/* grass tufts [x,y,size]: dark blades, then lighter ones in front (colours are used as given) */
function rd2_tufts(c,L,dark,lite){c.lineCap='round';c.lineJoin='round';c.beginPath();for(const q of L){const x=q[0],y=q[1],s=q[2];c.moveTo(x-s*.62,y-s*.78);c.quadraticCurveTo(x-s*.2,y-s*.2,x,y);c.quadraticCurveTo(x-.2,y-s*.6,x+s*.12,y-s*1.25);c.moveTo(x,y);c.quadraticCurveTo(x+s*.32,y-s*.4,x+s*.66,y-s*.74)}
  c.strokeStyle=dark;c.lineWidth=1.8;c.stroke();c.beginPath();for(const q of L){const x=q[0]-.6,y=q[1]-.5,s=q[2]*.82;c.moveTo(x-s*.5,y-s*.82);c.quadraticCurveTo(x-s*.16,y-s*.25,x,y);c.moveTo(x+.4,y);c.quadraticCurveTo(x+.2,y-s*.6,x+s*.1,y-s*1.12)}c.strokeStyle=lite;c.lineWidth=1;c.stroke()}
/* little meadow flowers [x,y,size] of one colour, with a yellow eye */
function rd2_flowers(c,L,col){c.beginPath();for(const q of L){const s=q[2];for(let i=0;i<4;i++){const a=i*Math.PI/2+.4;rd2_el(c,[q[0]+Math.cos(a)*s*.62,q[1]+Math.sin(a)*s*.42,s*.55,s*.42])}}c.fillStyle=col;c.fill();
  c.beginPath();for(const q of L)rd2_el(c,[q[0],q[1],q[2]*.35]);c.fillStyle='#ffd23a';c.fill()}
/* points along a cubic bezier */
function rd2_bez(p0,p1,p2,p3,n){const o=[];for(let i=0;i<=n;i++){const u=i/n,v=1-u;o.push([v*v*v*p0[0]+3*v*v*u*p1[0]+3*v*u*u*p2[0]+u*u*u*p3[0],v*v*v*p0[1]+3*v*v*u*p1[1]+3*v*u*u*p2[1]+u*u*u*p3[1]])}return o}
/* a smooth line through points (Catmull-Rom), n steps a span */
function rd2_spline(P,n){const o=[];for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];
    for(let j=0;j<n;j++){const u=j/n,u2=u*u,u3=u2*u;o.push([.5*(2*b[0]+(-a[0]+c[0])*u+(2*a[0]-5*b[0]+4*c[0]-d[0])*u2+(-a[0]+3*b[0]-3*c[0]+d[0])*u3),.5*(2*b[1]+(-a[1]+c[1])*u+(2*a[1]-5*b[1]+4*c[1]-d[1])*u2+(-a[1]+3*b[1]-3*c[1]+d[1])*u3)])}}
  o.push(P[P.length-1].slice());return o}
/* a ribbon along a line of points, w(u) wide: returns the outline polygon */
function rd2_ribbon(L,w){const l=[],r=[];for(let i=0;i<L.length;i++){const a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,h=w(i/(L.length-1))/2;
    l.push(L[i][0]-dy/d*h,L[i][1]+dx/d*h);r.unshift(L[i][1]-dx/d*h);r.unshift(L[i][0]+dy/d*h)}return l.concat(r)}
/* scalloped tile rows on a roof quad: A eave left, B eave right, C ridge right, D ridge left */
function rd2_tiles(c,A,B,C,D,rows,cols,dark,lite){const lp=(a,b,u)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u],dx=A[0]-D[0],dy=A[1]-D[1],l=Math.hypot(dx,dy),sg=l/rows*.42,nx=dx/l*sg,ny=dy/l*sg;
  c.save();c.beginPath();rd2_pp(c,[A[0],A[1],B[0],B[1],C[0],C[1],D[0],D[1]]);c.clip();
  for(const k of[0,1]){c.beginPath();for(let i=1;i<=rows;i++){const u=i/rows,p0=lp(D,A,u),p1=lp(C,B,u),o=k?-1.2:0,ox=dx/l*o,oy=dy/l*o,sh=(i%2)*.5;
      c.moveTo(p0[0]+ox,p0[1]+oy);for(let j=-1;j<cols;j++){const a=Math.max(0,(j+sh)/cols),b=Math.min(1,(j+1+sh)/cols);if(b<=a)continue;const q=lp(p0,p1,b),m=lp(p0,p1,(a+b)/2);
        c.quadraticCurveTo(m[0]+nx+ox,m[1]+ny+oy,q[0]+ox,q[1]+oy)}}
    rd2_s(c,k?lite:dark,k?.9:1.25)}
  c.beginPath();for(let i=0;i<rows;i++){const u0=i/rows,u1=(i+1)/rows,sh=((i+1)%2)*.5;for(let j=0;j<=cols;j++){const v=(j+sh)/cols;if(v<=0||v>=1)continue;const a=lp(lp(D,C,v),lp(A,B,v),u0+.12/rows),b=lp(lp(D,C,v),lp(A,B,v),u1-.25/rows);c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1])}}
  rd2_s(c,dark,.8);c.restore()}
/* a small window: x,y its top left; o.sh shutter colour, o.box flower colour, o.dark (burnt out), o.arch */
function rd2_win(c,x,y,w,h,o){o=o||{};const fr=o.fr||'#5e3b24',P=g=>{c.beginPath();if(o.arch){c.moveTo(x-g,y+h+g);c.lineTo(x-g,y+w/2);c.arc(x+w/2,y+w/2,w/2+g,Math.PI,0);c.lineTo(x+w+g,y+h+g);c.closePath()}else rr(c,x-g,y-g,w+2*g,h+2*g,g>0?1.1:.4)};
  if(o.sh){for(const s of[-1,1]){const sw=w*.46,sx=s<0?x-2.6-sw:x+w+2.6,tl=o.dark&&s>0?.5:0;c.save();c.translate(sx+sw/2,y+h/2);c.rotate(tl);rr(c,-sw/2,-h/2-.6,sw,h+1.2,.6);fs(c,o.sh,OUT,1.1);
    rd2_segs(c,[-sw/2+1,-h*.17,sw/2-1,-h*.17,-sw/2+1,h*.17,sw/2-1,h*.17],'rgba(0,0,0,.22)',.7);c.restore()}}
  P(1.8);fs(c,fr,OUT,1.3);P(0);rd2_f(c,o.dark?'#16100f':'#56708e');
  c.save();P(0);c.clip();if(o.dark){c.fillStyle='rgba(120,20,16,.35)';c.fillRect(x,y+h*.6,w,h*.4)}else{c.fillStyle=rd2_k('rgba(30,45,70,.35)');c.fillRect(x,y,w,h*.3);c.fillStyle=rd2_k('rgba(225,240,255,.5)');c.beginPath();c.moveTo(x,y+h*.75);c.lineTo(x+w*.62,y-1);c.lineTo(x+w*.92,y-1);c.lineTo(x,y+h*1.08);c.closePath();c.fill()}c.restore();
  if(!o.dark)rd2_segs(c,[x+w/2,y+(o.arch?1:0),x+w/2,y+h,x,y+h*.52,x+w,y+h*.52],fr,1.1);
  else{c.beginPath();c.moveTo(x+w*.5,y);c.lineTo(x+w*.4,y+h*.35);c.lineTo(x+w*.62,y+h*.3);c.moveTo(x,y+h*.5);c.lineTo(x+w*.3,y+h*.6);rd2_s(c,'#4a3a30',1)}
  rr(c,x-2.6,y+h+1.3,w+5.2,2.4,.6);fs(c,o.sill||'#d8cfbd',OUT,1);
  if(o.box&&!o.dark){rr(c,x-2,y+h+3.6,w+4,4,1);fs(c,'#8a5a32',OUT,1);const L=[],F=[];for(let i=0;i<=4;i++){const fx=x-1.2+i*(w+2.4)/4,fy=y+h+3.2-(i%2)*1.1;L.push([fx,fy,2.1,1.7]);if(i%2===0)F.push([fx+.3,fy-1.2,1.3])}
    rd2_dots(c,L.map(q=>[q[0],q[1]+.3,q[2]+.7,q[3]+.6]),OUT);rd2_dots(c,L,'#4f9e3f');rd2_dots(c,F,o.box);rd2_dots(c,F.map(q=>[q[0]-.3,q[1]-.3,.5]),'#fff2a8')}}
/* a little eye that glows red in the dark */
function rd2_eye(c,x,y,r){glow(c,x,y,r*3.4,'255,40,30',.8);c.fillStyle='#ff3b2f';ell(c,x,y,r,r*.8);c.fill();c.fillStyle='#ffd9c9';ell(c,x+r*.25,y-r*.2,r*.35,r*.35);c.fill()}
function rd2_drip(c,x,y,len,w){w=w||1.3;c.strokeStyle='#8e1418';c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x,y+len);c.stroke();c.fillStyle='#8e1418';ell(c,x,y+len+.8,w*.8,w*1.1);c.fill()}
/* a crow standing, s its size (1 = about 9 tall), dir 1 looks right */
function rd2_crow(c,x,y,s,dir,ey){c.save();c.translate(x,y);c.scale(s*dir,s);
  line(c,-1,0,-1.6,-3,OUT,1.4);line(c,1.4,0,1,-3,OUT,1.4);
  c.beginPath();c.moveTo(-7,-5);c.quadraticCurveTo(-3,-9.5,3,-7.5);c.quadraticCurveTo(5.5,-6,5,-4);c.quadraticCurveTo(1,-1.6,-3,-3.2);c.lineTo(-9.5,-2.2);c.closePath();c.fillStyle='#17131a';c.fill();c.strokeStyle=OUT;c.lineWidth=1.1;c.stroke();
  ell(c,4.6,-8.6,2.6,2.4);c.fillStyle='#17131a';c.fill();c.stroke();poly(c,[6.6,-9.2,10,-8.4,6.8,-7.6]);c.fillStyle='#8a8f98';c.fill();c.lineWidth=.7;c.stroke();
  c.fillStyle=ey||'#ff3b2f';ell(c,5.2,-9.1,.6,.6);c.fill();c.strokeStyle='rgba(120,120,150,.45)';c.lineWidth=.8;c.beginPath();c.moveTo(-4,-6);c.quadraticCurveTo(0,-8,3,-6.6);c.stroke();c.restore()}
/* crows flying: [x,y,size,flap 0..1,dir] in one path */
function rd2_flyers(c,L){c.beginPath();for(const b of L){const x=b[0],y=b[1],s=b[2],f=Math.sin(b[3]*TAU),d=b[4]||1;
    c.moveTo(x-9*s,y-3*s-f*5*s);c.quadraticCurveTo(x-4*s,y-2*s-f*2*s,x-1*s,y);c.quadraticCurveTo(x+d*2.6*s,y-1.2*s,x+d*4.2*s,y+.6*s);c.quadraticCurveTo(x+d*1.6*s,y+1.6*s,x+1*s,y+.6*s);
    c.quadraticCurveTo(x+4*s,y-2*s-f*2*s,x+9*s,y-3*s-f*5*s);c.quadraticCurveTo(x+4*s,y+.4*s,x,y+1.6*s);c.quadraticCurveTo(x-4*s,y+.4*s,x-9*s,y-3*s-f*5*s);c.closePath()}
  c.fillStyle='#17131a';c.fill();c.strokeStyle=OUT;c.lineWidth=1;c.stroke()}
/* the vale's ground round a piece's foot: a soft dark bed, colour spots, tufts and flowers so that the base melts into the field */
function rd2_bed(c,T,R,D,cx,cy,rx,ry,nT){rd2_raw(()=>{
  rd2_soft(c,cx,cy,rx,ry,D?'#0e080a':'#1f3512',.2);
  for(let i=0;i<9;i++){const a=R()*TAU,q=.35+R()*.7,x=cx+Math.cos(a)*rx*q,y=cy+Math.sin(a)*ry*q,r=18+R()*34;rd2_soft(c,x,y,r,r*.45,T.blot[(R()*4)|0],.5)}
  const L=[];for(let i=0;i<nT;i++){const a=R()*TAU,q=.5+R()*.6;L.push([cx+Math.cos(a)*rx*q,cy+Math.sin(a)*ry*q,3.5+R()*4])}
  rd2_tufts(c,L,D?'rgba(18,14,14,.55)':'rgba(40,96,30,.6)',D?'rgba(112,104,84,.6)':'rgba(196,236,124,.75)');
  if(!D){const F=[[],[],[]];for(let i=0;i<nT*.4;i++){const a=R()*TAU,q=.45+R()*.6;F[i%3].push([cx+Math.cos(a)*rx*q,cy+Math.sin(a)*ry*q,1.6+R()*1.2])}
    rd2_flowers(c,F[0],'#fff');rd2_flowers(c,F[1],'#ffe14d');rd2_flowers(c,F[2],'#ff9ac0')}
  else{c.fillStyle='rgba(120,10,14,.4)';for(let i=0;i<5;i++){const a=R()*TAU,q=.5+R()*.5;ell(c,cx+Math.cos(a)*rx*q,cy+Math.sin(a)*ry*q,4+R()*6,1.6+R()*2);c.fill()}}})}
/* pebbles [x,y,r] with a lit top */
function rd2_pebbles(c,L,col,hi){rd2_odots(c,L.map(q=>[q[0],q[1],q[2],q[2]*.7]),col,1);rd2_dots(c,L.map(q=>[q[0]-q[2]*.25,q[1]-q[2]*.25,q[2]*.5,q[2]*.3]),hi)}

/* ================= 1. the windmill farm ================= */
const rd2_MILL={cx:-60,yb:-34,yt:-156,wb:38,wt:27,hub:[-60,-182],chim:[93,-80],
  sheep:[[-122,40,1,0],[-82,52,-1,2.1],[-50,30,1,4.3]]};
/* the knoll's top line */
function rd2_knollTop(c){c.moveTo(-198,46);c.bezierCurveTo(-178,8,-140,-38,-62,-41);c.bezierCurveTo(-4,-44,48,-14,98,42)}
function rd2_knoll(c,T,R,D){rd2_raw(()=>{
  const shape=()=>{c.beginPath();rd2_knollTop(c);c.lineTo(98,60);c.lineTo(-198,60);c.closePath()};
  shape();c.fillStyle=(()=>{const g=c.createLinearGradient(0,-44,0,56);g.addColorStop(0,D?'#625e4b':'#a6d864');g.addColorStop(.35,T.blot[0]);g.addColorStop(.72,rd2_rgba(T.g0,.9));g.addColorStop(1,rd2_rgba(T.g0,0));return g})();c.fill();
  c.save();shape();c.clip();
  rd2_soft(c,-118,-14,90,34,D?'#6b6652':'#c2ea7e',.55);rd2_soft(c,40,12,90,46,T.blot[1],.6);rd2_soft(c,70,30,50,30,T.blot[1],.5);
  /* contour hummocks */
  c.beginPath();for(const q of[[-150,0,30],[-100,-16,36],[-30,-20,26],[10,-4,30],[40,14,26],[-170,26,24],[-60,10,40],[-120,22,30]]){c.moveTo(q[0]-q[2],q[1]+4);c.quadraticCurveTo(q[0],q[1]-5,q[0]+q[2],q[1]+4)}
  c.strokeStyle=D?'rgba(20,18,14,.35)':'rgba(50,110,34,.4)';c.lineWidth=2;c.lineCap='round';c.stroke();
  c.beginPath();for(const q of[[-150,0,30],[-100,-16,36],[-30,-20,26],[-60,10,40]]){c.moveTo(q[0]-q[2]*.8,q[1]+1);c.quadraticCurveTo(q[0]-q[2]*.2,q[1]-4.5,q[0]+q[2]*.3,q[1]-1)}c.strokeStyle=D?'rgba(130,124,100,.35)':'rgba(214,246,150,.55)';c.lineWidth=1.4;c.stroke();
  c.restore();
  /* the top line, fading out where the knoll meets the field; a lit rim on the left slope */
  c.beginPath();rd2_knollTop(c);const g=c.createLinearGradient(-198,0,98,0);g.addColorStop(0,'rgba(43,33,48,0)');g.addColorStop(.14,'rgba(43,33,48,.7)');g.addColorStop(.82,'rgba(43,33,48,.7)');g.addColorStop(1,'rgba(43,33,48,0)');
  c.strokeStyle=g;c.lineWidth=2.6;c.lineCap='round';c.stroke();
  c.beginPath();c.moveTo(-176,16);c.bezierCurveTo(-160,-6,-130,-34,-64,-37);c.strokeStyle=D?'rgba(140,132,108,.5)':'rgba(222,250,160,.7)';c.lineWidth=2;c.stroke();
  /* grass, flowers and stones on the knoll */
  const top=rd2_bez([-198,46],[-178,8],[-140,-38],[-62,-41],24).concat(rd2_bez([-62,-41],[-4,-44],[48,-14],[98,42],24)),yAt=x=>{for(let i=1;i<top.length;i++)if(top[i][0]>=x){const a=top[i-1],b=top[i];return a[1]+(b[1]-a[1])*(x-a[0])/((b[0]-a[0])||1)}return 46};
  const L=[],F=[[],[],[]];for(let i=0;i<120;i++){const x=-185+R()*270,y0=yAt(x)+5,y=y0+R()*(48-y0);if(y>50)continue;L.push([x,y,3+R()*3.5]);if(R()<.35)F[i%3].push([x+3,y-1,1.5+R()])}
  rd2_tufts(c,L,D?'rgba(20,16,14,.5)':'rgba(46,104,32,.55)',D?'rgba(120,112,90,.55)':'rgba(200,240,128,.75)');
  if(!D){rd2_flowers(c,F[0],'#fff');rd2_flowers(c,F[1],'#ffe14d');rd2_flowers(c,F[2],'#c9a6ff')}
  const S=[[-150,6,4],[-136,10,2.6],[-24,-6,3.4],[20,10,2.4],[-104,24,3]];rd2_pebbles(c,S,D?'#6d6470':'#a6a9b2',D?'#8a8290':'#d0d3da')})}
/* the dirt path from the mill door down to the yard */
function rd2_millPath(c,T,R,D){rd2_raw(()=>{const L=rd2_spline([[-60,-28],[-46,-12],[-12,2],[30,18],[62,40],[80,56]],8),P=rd2_ribbon(L,u=>7+u*10);
  c.beginPath();rd2_pp(c,P);c.fillStyle=T.road;c.fill();c.strokeStyle=rd2_rgba(T.edge,.55);c.lineWidth=1.8;c.stroke();
  rd2_soft(c,74,52,46,18,T.road,.9);rd2_soft(c,96,56,30,12,T.roadHi,.5);
  c.beginPath();for(let i=2;i<L.length-1;i+=2){const p=L[i],w=2+i*.2;c.moveTo(p[0]-w,p[1]-.5);c.lineTo(p[0]+w*.6,p[1]-.8)}c.strokeStyle=T.roadHi;c.lineWidth=1.4;c.lineCap='round';c.stroke();
  const S=[];for(let i=0;i<14;i++){const p=L[(R()*L.length)|0];S.push([p[0]+(R()-.5)*10,p[1]+(R()-.5)*4,.9+R()*1.1])}for(let i=0;i<10;i++)S.push([60+R()*44,46+R()*16,.9+R()*1.2]);
  rd2_pebbles(c,S,D?'#5d5560':'#b3a58a',D?'#8a8290':'#efe2c0')})}

/* the tower: stone courses round a tapering drum, a gallery, an arched door, the wooden cap */
function rd2_tower(c,D,R){const M=rd2_MILL,cx=M.cx,yb=M.yb,yt=M.yt,wb=M.wb,wt=M.wt,H=yb-yt,W=y=>wb+(wt-wb)*(yb-y)/H,sg=w=>w*.2,
    yC=(x,y)=>{const w=W(y),u=(x-cx)/w;return y+sg(w)*(1-u*u)};
  const body=()=>{c.beginPath();c.moveTo(cx-wb,yb);c.lineTo(cx-wt,yt);c.lineTo(cx+wt,yt);c.lineTo(cx+wb,yb);c.quadraticCurveTo(cx,yb+sg(wb)*2,cx-wb,yb);c.closePath()};
  rd2_raw(()=>{rd2_soft(c,cx+10,yb+8,wb+30,13,D?'#080406':'#18300e',.45)});
  /* the gallery's far half, seen past the tower's sides */
  const gy=-102,gx=54,gr=11.5;
  {const P=[];for(let i=0;i<=16;i++){const a=Math.PI+i/16*Math.PI;P.push([cx+Math.cos(a)*gx,gy+Math.sin(a)*gr])}
    c.beginPath();for(const p of P){c.moveTo(p[0],p[1]);c.lineTo(p[0],p[1]-13)}rd2_s(c,OUT,3.4);rd2_s(c,'#7a5230',1.4);
    c.beginPath();P.forEach((p,i)=>i?c.lineTo(p[0],p[1]-13):c.moveTo(p[0],p[1]-13));rd2_s(c,OUT,3.6);rd2_s(c,'#8a5a32',1.8)}
  c.beginPath();c.ellipse(cx,gy,gx,gr,0,0,TAU);fs(c,'#9a6a3c',OUT,2);
  /* the drum */
  body();c.fillStyle=rd2_lg(c,cx-wb,0,cx+wb,0,[0,'#e6dccb',.28,'#d6cbb7',.6,'#bdb29e',.86,'#9c917f',1,'#8a7f6e']);c.fill();
  c.save();body();c.clip();
  {const cs=[];for(let y=yb-8;y>yt+2;y-=8.6)cs.push(y);cs.push(yt);
    const tint=[],dk=[],hi=[],jn=[];let prev=yb+1;
    cs.forEach((y,i)=>{const w=W(y),n=9,off=(i%2)*.5;for(let j=-1;j<n;j++){const a0=-Math.PI/2+Math.PI*Math.max(0,(j+off))/n,a1=-Math.PI/2+Math.PI*Math.min(n,(j+1+off))/n;if(a1<=a0)continue;
        const x0=cx+Math.sin(a0)*w,x1=cx+Math.sin(a1)*w,r=R();
        if(r<.22)tint.push([x0,yC(x0,prev),x1,yC(x1,prev),x1,yC(x1,y),x0,yC(x0,y)]);else if(r<.38)dk.push([x0,yC(x0,prev),x1,yC(x1,prev),x1,yC(x1,y),x0,yC(x0,y)]);
        if(a0>-Math.PI/2+.01)jn.push(x0,yC(x0,y),x0,yC(x0,prev));if(R()<.45&&x1<cx+w*.3)hi.push(x0+1.2,yC(x0+1.2,y)+1.3,x1-1.2,yC(x1-1.2,y)+1.3)}
      prev=y});
    c.beginPath();for(const q of tint)rd2_pp(c,q);rd2_f(c,'rgba(255,250,236,.26)');c.beginPath();for(const q of dk)rd2_pp(c,q);rd2_f(c,'rgba(70,56,46,.16)');
    c.beginPath();for(const y of cs){const w=W(y);c.moveTo(cx-w-2,y);c.quadraticCurveTo(cx,y+sg(w)*2,cx+w+2,y)}rd2_s(c,'rgba(78,62,52,.55)',1.2);
    rd2_segs(c,jn,'rgba(78,62,52,.5)',1.1);rd2_segs(c,hi,'rgba(255,252,240,.6)',1.1);
    /* weather streaks, moss low down and under the gallery */
    c.beginPath();for(const q of[[-30,-80,30],[-3,-74,26],[18,-120,24],[-14,-126,18]]){c.moveTo(cx+q[0],q[1]);c.lineTo(cx+q[0]+1,q[1]+q[2])}rd2_s(c,'rgba(90,80,70,.18)',3);
    rd2_raw(()=>{rd2_soft(c,cx-20,yb-2,26,10,D?'#3a3a2c':'#5f8f3a',.6);rd2_soft(c,cx+22,yb-4,20,9,D?'#3a3a2c':'#5f8f3a',.5);rd2_soft(c,cx+10,gy+12,40,6,'#2a2018',.25)});
    c.fillStyle=rd2_k('rgba(40,30,30,.18)');c.fillRect(cx+wb*.55,yt,wb,H+12)}
  c.restore();
  body();rd2_s(c,OUT,3.2);
  /* a plinth of rough big stones */
  {const st=[];for(let i=0;i<7;i++){const u=-1+i/3,x=cx+u*wb*.92,y=yC(x,yb)-3;st.push([x,y+1,7+R()*2.5,5.2+R()])}
    rd2_odots(c,st,'#b8ad99',1.3);rd2_dots(c,st.map(q=>[q[0]-2,q[1]-2,q[2]*.55,q[3]*.4]),'#d9cfbd');rd2_dots(c,st.map(q=>[q[0]+2.5,q[1]+1.6,q[2]*.45,q[3]*.35]),'rgba(70,56,46,.25)')}
  /* the door: an arch of dressed stone, plank leaves, iron straps, a step */
  {const dx=cx-8,dw=16,dh=25,dy=yC(cx,yb)-2;
    c.beginPath();c.moveTo(dx-5,dy);c.lineTo(dx-5,dy-dh+dw/2);c.arc(dx+dw/2,dy-dh+dw/2,dw/2+5,Math.PI,0);c.lineTo(dx+dw+5,dy);c.closePath();fs(c,'#d9cfbd',OUT,2);
    {const s=[];for(let i=0;i<=6;i++){const a=Math.PI+i*Math.PI/6,cxa=dx+dw/2,cya=dy-dh+dw/2;s.push(cxa+Math.cos(a)*dw/2,cya+Math.sin(a)*dw/2,cxa+Math.cos(a)*(dw/2+5),cya+Math.sin(a)*(dw/2+5))}rd2_segs(c,s,'rgba(78,62,52,.6)',1)}
    c.beginPath();c.moveTo(dx,dy);c.lineTo(dx,dy-dh+dw/2);c.arc(dx+dw/2,dy-dh+dw/2,dw/2,Math.PI,0);c.lineTo(dx+dw,dy);c.closePath();
    if(D){fs(c,'#120c0e',OUT,1.6);rd2_raw(()=>{c.save();c.translate(dx+dw*.3,dy-dh*.45);c.rotate(-.5);rr(c,-2,-12,6,24,1);fs(c,'#3a2a22',OUT,1.2);c.restore();rd2_eye(c,dx+dw*.55,dy-dh*.5,1.1);rd2_eye(c,dx+dw*.8,dy-dh*.52,1.1)})}
    else{fs(c,'#8a5530',OUT,1.6);c.save();c.clip();rd2_segs(c,[dx+4,dy,dx+4,dy-dh,dx+8,dy,dx+8,dy-dh,dx+12,dy,dx+12,dy-dh],'rgba(50,25,10,.4)',1);c.fillStyle='rgba(40,20,10,.25)';c.fillRect(dx+dw*.55,dy-dh,dw,dh);c.restore();
      rd2_segs(c,[dx+1,dy-6,dx+dw*.7,dy-6,dx+1,dy-17,dx+dw*.7,dy-17],'#4a4650',1.6);rd2_dots(c,[[dx+dw*.78,dy-11,1.1]],'#d9b45a')}
    rr(c,dx-9,dy-1,dw+18,5,2);fs(c,'#c9bfae',OUT,1.6);rr(c,dx-6,dy+3,dw+12,4,2);fs(c,'#b3a894',OUT,1.4)}
  /* small windows up the drum */
  rd2_win(c,cx-8,-82,8,11,{arch:1,dark:D,fr:'#c9bfae',sill:'#c9bfae'});rd2_win(c,cx+6,-134,7,10,{arch:1,dark:D,fr:'#c9bfae',sill:'#c9bfae'});
  /* ivy up the lit side */
  if(!D){const L=[],Hh=[],R2=rng(77);for(let i=0;i<46;i++){const u=R2(),y=yb-4-u*58-R2()*6,x=cx-W(y)+3+R2()*10*(1-u*.5);L.push([x,y,2.3,1.8,R2()]);if(R2()<.45)Hh.push([x-.6,y-.6,1.1,.8])}
    c.beginPath();c.moveTo(cx-wb+4,yb);c.quadraticCurveTo(cx-wb+8,yb-30,cx-wb+10,yb-60);c.moveTo(cx-wb+6,yb-20);c.lineTo(cx-wb+14,yb-34);rd2_s(c,'#4a6a2a',1.2);
    rd2_dots(c,L.map(q=>[q[0]+.3,q[1]+.4,q[2]+.8,q[3]+.7,q[4]]),OUT);rd2_dots(c,L,'#3f8a3a');rd2_dots(c,Hh,'#6fbf55')}
  /* the gallery's near half: struts, boards, posts and rail */
  {const ix=W(gy),iy=sg(ix);
    {const s=[];for(const a of[.35,1.05,2.1,2.8]){const ox=cx+Math.cos(a)*(gx-4),oy=gy+Math.sin(a)*(gr-1)+3,tx=cx+Math.cos(a)*(ix+1),ty=gy+Math.sin(a)*iy*.9+20;s.push(ox,oy,tx,ty)}rd2_beams(c,s,'#6b4526',2.2)}
    c.beginPath();c.ellipse(cx,gy,gx,gr,0,0,Math.PI,false);c.ellipse(cx,gy+4,gx,gr,0,Math.PI,0,true);c.closePath();fs(c,'#6b4526',OUT,2);
    c.beginPath();c.ellipse(cx,gy,gx,gr,0,0,Math.PI,false);c.ellipse(cx,gy,ix,iy*1.6,0,Math.PI,0,true);c.closePath();fs(c,'#a8733f',OUT,2);
    {const s=[];for(let i=1;i<10;i++){const a=i/10*Math.PI;s.push(cx+Math.cos(a)*ix,gy+Math.sin(a)*iy*1.6,cx+Math.cos(a)*gx,gy+Math.sin(a)*gr)}rd2_segs(c,s,'rgba(60,35,15,.4)',.9)}
    const P=[];for(let i=0;i<=12;i++){const a=i/12*Math.PI;P.push([cx+Math.cos(a)*gx,gy+Math.sin(a)*gr])}
    const brk=D?[4,5,9]:[];
    c.beginPath();P.forEach((p,i)=>{if(brk.indexOf(i)<0){c.moveTo(p[0],p[1]-1);c.lineTo(p[0],p[1]-14)}});rd2_s(c,OUT,3.6);rd2_s(c,'#8a5a32',1.6);
    c.beginPath();P.forEach((p,i)=>{if(D&&(i===4||i===5||i===9)){c.moveTo(p[0],p[1]-14);return}i?c.lineTo(p[0],p[1]-14):c.moveTo(p[0],p[1]-14)});rd2_s(c,OUT,4);rd2_s(c,'#a8733f',2);
    c.beginPath();P.forEach((p,i)=>{if(D&&i>=4&&i<=6){c.moveTo(p[0],p[1]-7);return}i?c.lineTo(p[0],p[1]-7):c.moveTo(p[0],p[1]-7)});rd2_s(c,OUT,2.6);rd2_s(c,'#8a5a32',1);
    if(D){/* a broken board hangs from the gallery */c.save();c.translate(cx+8,gy+gr);c.rotate(.9);rr(c,-2,0,4.5,22,1);fs(c,'#6b4526',OUT,1.3);c.restore()}}
  /* the cap: a curb, a boat-shaped shingled hood, the windshaft's socket, a vane */
  {const cT=-206;c.beginPath();c.ellipse(cx,yt,wt+6,6.5,0,0,TAU);fs(c,'#5e3b24',OUT,2.4);
    const cap=()=>{c.beginPath();c.moveTo(cx-37,yt-1);c.bezierCurveTo(cx-40,yt-28,cx-24,cT,cx,cT);c.bezierCurveTo(cx+24,cT,cx+40,yt-28,cx+37,yt-1);c.quadraticCurveTo(cx,yt+8,cx-37,yt-1);c.closePath()};
    cap();c.fillStyle=rd2_lg(c,cx-38,0,cx+38,0,[0,'#c38a52',.35,'#a8733f',.75,'#7d5230',1,'#5e3b24']);c.fill();
    c.save();cap();c.clip();
    for(const k of[0,1]){c.beginPath();for(let r=0;r<8;r++){const y=yt+2-r*6.4,w=37-r*r*.42;for(let x=cx-w-6+(r%2)*3.2;x<cx+w+6;x+=6.4){c.moveTo(x,y-(k?1.2:0));c.quadraticCurveTo(x+3.2,y+2.2-(k?1.2:0),x+6.4,y-(k?1.2:0))}}rd2_s(c,k?'rgba(240,200,150,.4)':'rgba(60,32,14,.55)',k?.8:1.2)}
    if(D){c.beginPath();c.moveTo(cx+8,yt-30);c.lineTo(cx+16,cT+8);c.lineTo(cx+26,cT+14);c.lineTo(cx+34,yt-20);c.lineTo(cx+22,yt-14);c.lineTo(cx+18,yt-24);c.closePath();rd2_f(c,'#120c0e');
      rd2_segs(c,[cx+12,yt-28,cx+20,cT+10,cx+20,yt-16,cx+28,cT+16,cx+14,yt-22,cx+30,yt-22],'#2b2026',2)}
    c.restore();cap();rd2_s(c,OUT,3);
    c.beginPath();c.moveTo(cx-30,yt-20);c.quadraticCurveTo(cx-26,cT+10,cx-6,cT+3);rd2_s(c,'rgba(255,225,180,.45)',2);
    ell(c,M.hub[0],M.hub[1],10,10);fs(c,'#3d2a1e',OUT,2);ell(c,M.hub[0],M.hub[1],6,6);rd2_f(c,'#1e1418');
    line(c,cx,cT+1,cx+(D?4:0),cT-16,OUT,3.6);line(c,cx,cT+1,cx+(D?4:0),cT-16,'#4a4650',1.6);ell(c,cx,cT-1,3.4,3);fs(c,'#7a5230',OUT,1.4);
    if(!D){poly(c,[cx-11,cT-15,cx+9,cT-15,cx+12,cT-17,cx+9,cT-19,cx-11,cT-19,cx-8,cT-17]);fs(c,'#4a4650',OUT,1.1);poly(c,[cx+6,cT-17,cx+14,cT-22,cx+15,cT-17,cx+14,cT-12]);fs(c,'#c9603f',OUT,1)}
    else{poly(c,[cx+4,cT-16,cx+14,cT-10,cx+12,cT-8,cx+3,cT-14]);fs(c,'#4a4650',OUT,1.1)}}}

/* the farmhouse: white plaster and dark timber, a red tiled roof, its gable end in shade, a chimney */
function rd2_house(c,D,R){const xl=46,xr=136,yg=32,ye=-6,vx=24,vy=-14,hr=34,ry=ye+vy/2-hr,PL='#f3ece0',PLS='#d2c6b0',BM='#5e3b24',RF='#c9603f',RF2='#8e3a26',ST='#bdb5a6';
  rd2_raw(()=>{c.fillStyle=D?'rgba(8,4,6,.35)':'rgba(24,46,16,.3)';c.beginPath();rd2_pp(c,[xl-8,yg+6,xr+6,yg+6,xr+vx+14,yg+vy+4,xr+vx+8,yg+vy-6,xl+vx-8,yg+vy-6]);c.fill()});
  /* the gable end, going back */
  rd2_poly(c,[xr,yg,xr+vx,yg+vy,xr+vx,ye+vy,xr+vx/2,ry+1,xr,ye],PLS,2);
  rd2_poly(c,[xr,yg,xr+vx,yg+vy,xr+vx,yg+vy-9,xr,yg-9],'#a39a8a',1.8);
  {const s=[];for(let i=1;i<3;i++){const y=yg-i*3;s.push(xr+1,y,xr+vx-1,y+vy)}rd2_segs(c,s,'rgba(60,50,50,.35)',.8)}
  rd2_beams(c,[xr+vx,yg+vy-9,xr+vx,ye+vy,xr+vx*.5,yg+vy*.5-9,xr+vx*.5,ry+2,xr,ye,xr+vx,ye+vy,xr+3,ye-2,xr+vx/2,ry+6,xr+vx-3,ye+vy-2,xr+vx/2,ry+6],BM,2);
  rd2_win(c,xr+5.5,ye+vy*.25-5,7,9,{dark:D,fr:BM});
  /* a stack of logs against it */
  {const L=[];for(let r=0;r<3;r++)for(let i=0;i<4-r;i++){const u=(i+r*.5+.6)/4.6;L.push([xr+u*vx,yg+u*vy-4-r*5.2,2.6,2.6])}rd2_odots(c,L,'#a8733f',1);rd2_dots(c,L.map(q=>[q[0],q[1],1.3,1.3]),'#d9b07a');
    rd2_segs(c,[xr+2,yg-1,xr+vx-2,yg+vy+1],OUT,1)}
  /* the roof's front slope */
  const A=[xl-7,ye+4],B=[xr+3,ye+4],C=[xr+vx/2+3,ry-2],Dd=[xl+vx/2-7,ry-2];
  rd2_poly(c,[A[0],A[1],B[0],B[1],C[0],C[1],Dd[0],Dd[1]],D?'#3a2c2a':RF,2.4);
  if(!D){rd2_tiles(c,A,B,C,Dd,7,13,'rgba(90,25,12,.55)','rgba(255,190,150,.4)');rd2_fill(c,[Dd[0],Dd[1],C[0],C[1],C[0]-1,C[1]+7,Dd[0]+1,Dd[1]+7],'rgba(255,230,200,.18)');
    rd2_fill(c,[A[0],A[1],B[0],B[1],B[0]-1,B[1]-5,A[0]+1,A[1]-5],'rgba(90,25,12,.25)');
    /* moss on the tiles */rd2_raw(()=>{rd2_soft(c,70,-14,14,4,'#6f8f3a',.5);rd2_soft(c,118,-28,10,3,'#6f8f3a',.4)})}
  else{/* burnt through: charred rafters over the dark inside, a patch of tiles left low down, the ridge broken */
    c.save();c.beginPath();rd2_pp(c,[A[0],A[1],B[0],B[1],C[0],C[1],Dd[0],Dd[1]]);c.clip();c.fillStyle='#120c0e';c.fill();
    rd2_raw(()=>{rd2_soft(c,96,-18,40,16,'#7a1410',.5)});
    const ts=[A[0],A[1],A[0]+44,A[1],A[0]+52,A[1]-9,A[0]+36,A[1]-16,A[0]+20,A[1]-22,A[0]+8,A[1]-14];rd2_poly(c,ts,'#5a3a34',1.6);
    c.save();c.beginPath();rd2_pp(c,ts);c.clip();rd2_tiles(c,A,B,C,Dd,7,13,'rgba(20,10,10,.6)','rgba(150,120,110,.3)');c.restore();
    const s=[];for(let i=0;i<8;i++){const u=(i+.5)/8,x0=A[0]+(B[0]-A[0])*u,y0=A[1],x1=Dd[0]+(C[0]-Dd[0])*u,y1=Dd[1];if(i===4||i===5)s.push(x0,y0,x0+(x1-x0)*.45,y0+(y1-y0)*.45+4);else s.push(x0,y0,x1,y1)}
    rd2_segs(c,s,OUT,4.4);rd2_segs(c,s,'#2a1e1c',2.4);rd2_segs(c,[A[0]+4,A[1]-16,B[0]-4,B[1]-16],OUT,3.6);rd2_segs(c,[A[0]+4,A[1]-16,B[0]-4,B[1]-16],'#2a1e1c',2);
    c.restore();c.beginPath();rd2_pp(c,[A[0],A[1],B[0],B[1],C[0],C[1],Dd[0],Dd[1]]);rd2_s(c,OUT,2.4)}
  /* the gable's barge boards and the ridge */
  rd2_beams(c,[B[0],B[1],C[0],C[1],C[0],C[1],xr+vx+4,ye+vy+4],D?'#2a1e1c':RF2,2.6);
  if(!D)rd2_beams(c,[Dd[0],Dd[1]-.6,C[0],C[1]-.6],RF2,3.4);else rd2_beams(c,[Dd[0],Dd[1]-.6,Dd[0]+40,Dd[1]+5,Dd[0]+52,Dd[1]+2,C[0],C[1]-.6],'#2a1e1c',3);
  /* the chimney, standing on the ridge */
  {const x=rd2_MILL.chim[0],yb2=ry+2,h=24,w=11,d=5;rd2_poly(c,[x+w/2,yb2-h,x+w/2+d,yb2-h-3,x+w/2+d,yb2-3,x+w/2,yb2],'#7b3a2a',1.4);rr(c,x-w/2,yb2-h,w,h+2,.8);fs(c,D?'#4a3a36':'#a5523d',OUT,1.6);
    {const s=[];for(let y=yb2-h+4;y<yb2;y+=3.6)s.push(x-w/2+.8,y,x+w/2-.8,y);rd2_segs(c,s,'rgba(60,25,15,.35)',.8)}
    rr(c,x-w/2-1.8,yb2-h-3,w+3.6+d,4,1);fs(c,'#8f8790',OUT,1.3);ell(c,x+d*.4,yb2-h-3.2,w*.32,1.4);rd2_f(c,'#2b2130');
    if(D)rd2_raw(()=>{rd2_soft(c,x,yb2-h-2,10,6,'#1a0c0c',.6)})}
  /* the front: a stone plinth, then plaster between the timbers */
  rd2_poly(c,[xl,yg,xr,yg,xr,yg-9,xl,yg-9],ST,2);{const s=[];for(let x=xl+7;x<xr;x+=9)s.push(x,yg,x,yg-4.5,x+4.5,yg-4.5,x+4.5,yg-9);s.push(xl+1,yg-4.5,xr-1,yg-4.5);rd2_segs(c,s,'rgba(60,50,50,.35)',.9)}
  rd2_poly(c,[xl,yg-9,xr,yg-9,xr,ye,xl,ye],PL,2);
  c.save();c.beginPath();rd2_pp(c,[xl,yg-9,xr,yg-9,xr,ye,xl,ye]);c.clip();c.fillStyle=rd2_k('rgba(70,45,25,.18)');c.fillRect(xl,ye,xr-xl,5);
  if(D)rd2_raw(()=>{for(const q of[[xl+14,ye+2,12,22],[xl+46,ye+2,12,22],[xr-8,ye+4,14,26]]){const g=c.createLinearGradient(0,q[1]+q[3],0,q[1]);g.addColorStop(0,'rgba(20,14,16,0)');g.addColorStop(1,'rgba(20,14,16,.75)');c.fillStyle=g;c.fillRect(q[0]-q[2]/2,q[1],q[2],q[3])}});
  c.restore();
  rd2_beams(c,[xl,yg-9,xl,ye,xr,yg-9,xr,ye,xl+31,yg-9,xl+31,ye,xl+62,yg-9,xl+62,ye,xl,ye+1,xr,ye+1,xl,yg-9,xr,yg-9,xl,8,xl+62,8,xl+2,yg-10,xl+12,8,xl+29,yg-10,xl+19,8,xl+33,yg-10,xl+43,8,xl+60,yg-10,xl+50,8],D?'#2a1e1c':BM,2.2);
  rd2_win(c,xl+10.5,-3,10,9,{sh:'#5b7f4e',box:'#e8574b',dark:D,fr:BM});rd2_win(c,xl+41.5,-3,10,9,{sh:'#5b7f4e',box:'#ff9ac0',dark:D,fr:BM});rd2_win(c,xl+71,-3,9,8,{dark:D,fr:BM});
  /* the door under a little hood, a bench, a lantern */
  {const dx=xl+66,dw=14,dh=24;rr(c,dx-2,yg-dh-2,dw+4,dh+2,1);fs(c,BM,OUT,1.6);rr(c,dx,yg-dh,dw,dh,.6);
    if(D){fs(c,'#120c0e',OUT,1.2);rd2_raw(()=>{rd2_soft(c,dx+dw/2,yg-8,10,10,'#7a1410',.45);c.save();c.translate(dx+dw,yg-dh);c.rotate(.35);rr(c,-1,0,7,dh-2,.6);fs(c,'#3a2a22',OUT,1.2);c.restore()})}
    else{fs(c,'#8a5530',OUT,1.2);rd2_segs(c,[dx+3.5,yg,dx+3.5,yg-dh,dx+7,yg,dx+7,yg-dh,dx+10.5,yg,dx+10.5,yg-dh],'rgba(50,25,10,.4)',.9);rd2_segs(c,[dx+1,yg-6,dx+10,yg-6,dx+1,yg-17,dx+10,yg-17],'#4a4650',1.4);rd2_dots(c,[[dx+11.4,yg-12,1]],'#d9b45a')}
    rd2_poly(c,[dx-5,yg-dh-3,dx+dw+5,yg-dh-3,dx+dw+8,yg-dh+2,dx-8,yg-dh+2],D?'#2a1e1c':RF,1.6);rd2_beams(c,[dx-6,yg-dh+2,dx-3,yg-dh+7,dx+dw+6,yg-dh+2,dx+dw+3,yg-dh+7],BM,1.4);
    rr(c,dx-7,yg+1,dw+14,3.6,1.2);fs(c,'#c9bfae',OUT,1.4);
    if(!D){rr(c,xl+40,yg-8,18,3,1);fs(c,'#a8733f',OUT,1.3);rd2_beams(c,[xl+42,yg-5,xl+42,yg,xl+56,yg-5,xl+56,yg],'#7a5230',1.2);
      rr(c,xl+3,yg-9,10,9,2);fs(c,'#b86a3e',OUT,1.3);rd2_odots(c,[[xl+6,yg-11,3],[xl+10,yg-12,3],[xl+8,yg-15,2.6]],'#4f9e3f',.9);rd2_dots(c,[[xl+5.6,yg-13,1.1],[xl+10,yg-14,1.1],[xl+8,yg-17,1]],'#ffe14d')}}
  /* an apple tree beside the gable (a bare snag in the dead world) */
}

/* hay: a stack with a pole, two square bales */
function rd2_haystack(c,x,y,D){rd2_raw(()=>rd2_soft(c,x+4,y+2,26,7,D?'#080406':'#1d3010',.4));
  const P=()=>{c.beginPath();c.moveTo(x-19,y);c.bezierCurveTo(x-22,y-22,x-11,y-38,x,y-40);c.bezierCurveTo(x+11,y-38,x+22,y-22,x+19,y);c.quadraticCurveTo(x,y+5,x-19,y);c.closePath()};
  line(c,x+1,y-38,x+3,y-54,OUT,4);line(c,x+1,y-38,x+3,y-54,'#7a5230',2);
  P();c.fillStyle=rd2_lg(c,x-20,0,x+20,0,[0,'#f7dc8a',.45,'#e7c25a',1,'#b88a30']);c.fill();
  c.save();P();c.clip();const R2=rng(31);c.beginPath();for(let i=0;i<60;i++){const u=R2()*2-1,v=R2(),px=x+u*18*(1-v*.55),py=y-v*38+2;c.moveTo(px,py);c.lineTo(px+(R2()-.5)*4,py-4-R2()*3)}rd2_s(c,'rgba(140,96,30,.55)',.9);
  c.beginPath();for(let i=0;i<40;i++){const u=R2()*2-1,v=R2(),px=x+u*16*(1-v*.55)-3,py=y-v*36;c.moveTo(px,py);c.lineTo(px+(R2()-.5)*3,py-3-R2()*3)}rd2_s(c,'rgba(255,245,200,.6)',.8);
  c.beginPath();c.moveTo(x-22,y-16);c.quadraticCurveTo(x,y-10,x+22,y-16);rd2_s(c,'rgba(110,70,30,.6)',1.4);c.restore();
  P();rd2_s(c,OUT,2.4);if(D){c.fillStyle='rgba(30,20,20,.5)';P();c.fill()}
  c.beginPath();c.moveTo(x-19,y);c.lineTo(x-23,y+2);c.moveTo(x+19,y);c.lineTo(x+24,y+1);c.moveTo(x-10,y+3);c.lineTo(x-12,y+5);rd2_s(c,'#c09335',1.2)}
function rd2_bale(c,x,y,w,h,d,D){rd2_raw(()=>rd2_soft(c,x+w/2+d*.5,y+1,w*.8,4,D?'#080406':'#1d3010',.4));
  rd2_poly(c,[x+w,y,x+w+d,y-d*.6,x+w+d,y-h-d*.6,x+w,y-h],'#c09335',1.6);rd2_poly(c,[x,y-h,x+w,y-h,x+w+d,y-h-d*.6,x+d,y-h-d*.6],'#f2d78a',1.6);rd2_poly(c,[x,y,x+w,y,x+w,y-h,x,y-h],'#e2bd58',1.8);
  const R2=rng(x*7+y|0);c.beginPath();for(let i=0;i<18;i++){const px=x+1+R2()*(w-2),py=y-1-R2()*(h-2);c.moveTo(px,py);c.lineTo(px+(R2()-.5)*3,py-2.5)}rd2_s(c,'rgba(140,96,30,.6)',.8);
  rd2_segs(c,[x+w*.3,y,x+w*.3,y-h,x+w*.7,y,x+w*.7,y-h,x+w*.3,y-h,x+w*.3+d,y-h-d*.6,x+w*.7,y-h,x+w*.7+d,y-h-d*.6],'#7a5230',1);
  if(D){c.fillStyle='rgba(30,20,20,.45)';c.fillRect(x,y-h,w,h)}}
/* a hay cart with a spoked wheel, its shafts down on the ground */
function rd2_cart(c,x,y,D){rd2_raw(()=>rd2_soft(c,x,y+2,34,7,D?'#080406':'#1d3010',.4));const WD='#a8733f',WS='#7a5230';
  rd2_beams(c,[x+16,y-12,x+40,y+2,x+12,y-8,x+38,y+5],WS,2.4);
  rd2_poly(c,[x-22,y-12,x+18,y-12,x+18,y-22,x-22,y-22],WD,1.8);rd2_poly(c,[x-22,y-22,x+18,y-22,x+24,y-26,x-16,y-26],'#c99258',1.6);rd2_poly(c,[x+18,y-12,x+24,y-16,x+24,y-26,x+18,y-22],WS,1.6);
  rd2_segs(c,[x-22,y-17,x+18,y-17,x-12,y-12,x-12,y-22,x+2,y-12,x+2,y-22],'rgba(60,30,10,.45)',.9);
  if(!D){c.beginPath();c.moveTo(x-20,y-24);c.bezierCurveTo(x-20,y-36,x-6,y-42,x+2,y-40);c.bezierCurveTo(x+14,y-42,x+24,y-34,x+22,y-25);c.closePath();fs(c,'#e7c25a',OUT,1.8);
    c.beginPath();for(let i=0;i<16;i++){const px=x-16+i*2.4,py=y-30-Math.sin(i/16*Math.PI)*8;c.moveTo(px,py);c.lineTo(px+1.5,py-3.4)}rd2_s(c,'rgba(140,96,30,.6)',.9);c.beginPath();for(let i=0;i<10;i++){const px=x-12+i*3,py=y-33-Math.sin(i/10*Math.PI)*6;c.moveTo(px,py);c.lineTo(px-1,py-2.6)}rd2_s(c,'rgba(255,245,200,.7)',.8);
    line(c,x+6,y-40,x+16,y-58,OUT,3);line(c,x+6,y-40,x+16,y-58,WS,1.4);rd2_segs(c,[x+14,y-56,x+15,y-64,x+16,y-57,x+18,y-64,x+18,y-58,x+21,y-63],'#8a8f98',1)}
  else{c.beginPath();c.moveTo(x-20,y-24);c.quadraticCurveTo(x-4,y-32,x+20,y-25);c.closePath();fs(c,'#4a3a2a',OUT,1.4)}
  const wx=x-8,wy=y-8,wr=D?0:10;
  if(!D){ell(c,wx,wy,wr,wr);fs(c,'#7a5230',OUT,2.2);ell(c,wx,wy,wr-2.6,wr-2.6);rd2_s(c,'#a8733f',1.6);{const s=[];for(let i=0;i<8;i++){const a=i/8*TAU;s.push(wx,wy,wx+Math.cos(a)*(wr-2),wy+Math.sin(a)*(wr-2))}rd2_segs(c,s,OUT,2.4);rd2_segs(c,s,'#c99258',1.1)}ell(c,wx,wy,2.6,2.6);fs(c,'#4a4650',OUT,1.1)}
  else{c.save();c.translate(wx-14,y+2);c.scale(1,.38);ell(c,0,0,10,10);fs(c,'#3a2a22',OUT,2.6);{const s=[];for(let i=0;i<8;i++){if(i===3)continue;const a=i/8*TAU;s.push(0,0,Math.cos(a)*8,Math.sin(a)*8)}rd2_segs(c,s,'#2a1e1c',2)}c.restore();rd2_beams(c,[x-12,y-12,x-4,y+1],'#3a2a22',2)}}
/* the well: a stone drum under a little roof, a winch, a bucket */
function rd2_well(c,x,y,D){rd2_raw(()=>rd2_soft(c,x+3,y+2,26,7,D?'#080406':'#1d3010',.45));const ST='#bdb5a6',WD='#7a5230';
  rd2_beams(c,[x-15,y-6,x-15,y-46,x+15,y-6,x+15,y-46],WD,2.6);
  c.beginPath();c.moveTo(x-17,y-16);c.lineTo(x-17,y);c.quadraticCurveTo(x,y+8,x+17,y);c.lineTo(x+17,y-16);c.closePath();c.fillStyle=rd2_lg(c,x-17,0,x+17,0,[0,'#d6cebe',.6,ST,1,'#8f877a']);c.fill();rd2_s(c,OUT,2);
  c.beginPath();for(let k=1;k<3;k++){const yy=y-16+k*5.4;c.moveTo(x-17,yy);c.quadraticCurveTo(x,yy+8,x+17,yy)}rd2_s(c,'rgba(60,50,50,.4)',.9);
  {const s=[];for(let k=0;k<3;k++){const yy=y-16+k*5.4;for(let i=0;i<5;i++){const u=-.9+(i+(k%2)*.5)*.42;if(u>.95)continue;const xx=x+u*17;s.push(xx,yy+8*(1-u*u)*.5+.5,xx,yy+5.4+8*(1-u*u)*.5)}}rd2_segs(c,s,'rgba(60,50,50,.35)',.9)}
  ell(c,x,y-16,17,6);fs(c,'#cfc7b8',OUT,2);ell(c,x,y-15.4,13,4.2);rd2_f(c,D?'#5a0a0e':'#2a3a4a');if(!D){c.fillStyle=rd2_k('rgba(120,190,230,.5)');ell(c,x-2,y-15,7,1.6);c.fill()}
  rd2_beams(c,[x-17,y-38,x+17,y-38],WD,2.4);ell(c,x,y-38,4,3);fs(c,'#8a5a32',OUT,1.2);line(c,x+2,y-36,x+2,y-24,'#c8a46a',1.2);rr(c,x-1.5,y-25,7,6,1.4);fs(c,D?'#4a3a30':'#8a5a32',OUT,1.2);
  if(D){rd2_drip(c,x+4,y-19,3,1);drawSkull(c,x-9,y-21,.36)}
  rd2_poly(c,[x-24,y-42,x,y-58,x+24,y-42,x+20,y-40,x,y-52,x-20,y-40],D?'#3a2c2a':rd2_RFW,1.8);
  rd2_tiles(c,[x-22,y-41],[x+22,y-41],[x+2,y-56],[x-2,y-56],3,6,'rgba(90,25,12,.5)','rgba(255,190,150,.35)')}
const rd2_RFW='#b0683e';
/* sheep standing (the heads are in live) */
function rd2_sheepBody(c,x,y,d){rd2_raw(()=>{c.fillStyle='rgba(24,46,16,.32)';ell(c,x,y+9,14,3.6);c.fill()});
  rd2_beams(c,[x-7*d,y+2,x-7.6*d,y+9,x-3*d,y+3,x-3*d,y+9.6,x+5*d,y+2,x+5.4*d,y+9,x+8*d,y+2,x+8.6*d,y+9.4],'#3d3438',1.8);
  const B=[[-7,-2,6,5.4],[-1,-4.5,6.6,6],[6,-2.5,6,5.4],[-3,1,7.4,5],[4,1,6.4,5],[9,-4,4,3.6]].map(q=>[x+q[0]*d,y+q[1],q[2],q[3]]);
  rd2_odots(c,B,'#efe9dc',1.3);rd2_dots(c,B.map(q=>[q[0]+1.4,q[1]+1.6,q[2]*.7,q[3]*.6]),'#d4ccbd');rd2_dots(c,B.slice(0,3).map(q=>[q[0]-1.6,q[1]-2,q[2]*.55,q[3]*.42]),'#fffdf6');
  c.beginPath();for(const q of B){c.moveTo(q[0]-2,q[1]);c.arc(q[0]-1,q[1],1.4,Math.PI,0)}rd2_s(c,'rgba(150,140,120,.45)',.7)}
function rd2_sheepHead(c,x,y,d,g){/* g 0 head up .. 1 grazing */const hx=x+11*d+g*2*d,hy=y-6+g*9;return[hx,hy]}
/* a sheep's bones */
function rd2_sheepBones(c,x,y,d){c.fillStyle='rgba(110,8,12,.4)';ell(c,x,y+6,15,3.6);c.fill();
  c.lineCap='round';for(let i=0;i<5;i++){const xx=x-8*d+i*3.6*d;c.beginPath();c.moveTo(xx,y+5);c.quadraticCurveTo(xx-1.4*d,y-4,xx+2.6*d,y-6);c.strokeStyle=OUT;c.lineWidth=3.6;c.stroke();c.strokeStyle=i%2?BONE2:BONE;c.lineWidth=1.9;c.stroke()}
  line(c,x-11*d,y-5,x+9*d,y-6,OUT,4);line(c,x-11*d,y-5,x+9*d,y-6,BONE,2.2);line(c,x-14*d,y+5,x-9*d,y+1,OUT,3);line(c,x-14*d,y+5,x-9*d,y+1,BONE2,1.5);
  c.save();c.translate(x+14*d,y+1);c.scale(d*.5,.42);c.rotate(.6);drawSkull(c,0,0,1);c.restore();rd2_drip(c,x+2,y-1,3,1)}
/* a post-and-rail fence along a line of corner points */
function rd2_fence(c,P,D,skip){const posts=[],rails=[];for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/22));
    for(let j=0;j<n;j++){const u=j/n,x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u;posts.push([x,y])}}posts.push(P[P.length-1]);
  for(let i=0;i<posts.length-1;i++){if(skip&&skip.indexOf(i)>=0)continue;const a=posts[i],b=posts[i+1];rails.push(a[0],a[1]-11,b[0],b[1]-11,a[0],a[1]-5,b[0],b[1]-5)}
  rd2_beams(c,rails,'#a8733f',1.8);rd2_segs(c,rails.map((v,i)=>i%2?v-.7:v),'rgba(255,230,180,.45)',.6);
  const ps=[];posts.forEach((p,i)=>{const tilt=D&&i%3===1?2.5:0;ps.push(p[0],p[1]+1,p[0]+tilt,p[1]-15)});rd2_beams(c,ps,'#8a5a32',2.8);
  c.beginPath();for(const p of posts){c.moveTo(p[0]-1.6,p[1]-15.4);c.lineTo(p[0]+1.6,p[1]-15.4)}rd2_s(c,'#c99258',1);return posts}

function rd2_windmillDraw(c,D,R){const T=D?DTHEMES.vale:THEMES.vale,old=REMAP;c.save();
  try{if(D)REMAP=deadCol;
    rd2_bed(c,T,R,D,-10,30,192,52,80);
    /* an apple tree behind the house */
    if(!D){rd2_raw(()=>rd2_soft(c,176,6,22,6,'#1d3010',.4));rr(c,172,-30,7,38,2);fs(c,'#7a5230');blobs(c,[[176,-48,20],[160,-38,14],[190,-36,14],[176,-30,15]],'#3f8f3a');
      rd2_dots(c,[[170,-55,10],[158,-42,6],[186,-44,7]],'#58a946');rd2_dots(c,[[167,-58,4],[156,-44,3],[183,-48,3.4]],'#7cc55c');rd2_odots(c,[[166,-40,2.2],[182,-50,2.2],[190,-32,2.2],[174,-30,2.1],[158,-34,2],[178,-42,2.2]],'#e8483b',.8);
      rd2_odots(c,[[184,8,2],[166,10,2]],'#e8483b',.8)}
    else{c.lineCap='round';const br=(a,b,x,y,w)=>{line(c,a,b,x,y,OUT,w+2.4);line(c,a,b,x,y,'#2a2228',w)};br(176,8,177,-30,6);br(177,-30,162,-50,3.4);br(177,-30,192,-52,3.6);br(177,-18,190,-28,2.6);br(162,-50,156,-60,2);br(192,-52,190,-64,2);br(170,-40,160,-36,2)}
    rd2_knoll(c,T,R,D);rd2_millPath(c,T,R,D);
    rd2_tower(c,D,R);
    rd2_haystack(c,14,8,D);
    rd2_house(c,D,R);
    /* the paddock */
    const back=[[-168,26],[-100,18],[-40,10]],front=[[-152,64],[-100,68],[-28,54],[-40,10]];
    rd2_raw(()=>{c.beginPath();rd2_pp(c,[-168,26,-40,10,-28,54,-100,68,-152,64]);c.fillStyle=D?'rgba(30,26,22,.25)':'rgba(170,220,100,.25)';c.fill()});
    rd2_fence(c,[[-152,64],[-168,26],[-100,18],[-40,10]],D);
    if(!D)for(const s of rd2_MILL.sheep)rd2_sheepBody(c,s[0],s[1],s[2]);
    else{rd2_sheepBones(c,-118,42,1);rd2_sheepBones(c,-60,34,-1);drawSkull(c,-86,54,.5)}
    rd2_fence(c,front.slice(0,3).concat([[-28,54]]),D,D?[1]:null);rd2_fence(c,[[-28,54],[-40,10]],D);
    rd2_bale(c,-12,32,16,10,8,D);rd2_bale(c,-20,42,16,10,8,D);rd2_bale(c,-2,48,16,10,8,D);
    rd2_well(c,36,68,D);
    if(!D)rd2_cart(c,150,60,D);else{c.save();c.translate(112,70);c.scale(1,.38);ell(c,0,0,10,10);fs(c,'#3a2a22',OUT,2.6);{const s=[];for(let i=0;i<8;i++){if(i===3)continue;const a=i/8*TAU;s.push(0,0,Math.cos(a)*8,Math.sin(a)*8)}rd2_segs(c,s,'#2a1e1c',2)}c.restore()}
    if(!D){/* hens about the yard */for(const h of[[70,50,1],[84,62,-1],[104,46,1],[118,58,-1]]){const x=h[0],y=h[1],d=h[2];rd2_raw(()=>{c.fillStyle='rgba(24,46,16,.3)';ell(c,x,y+.5,5,1.6);c.fill()});
        c.save();c.translate(x,y);c.scale(d,1);line(c,-1,-2,-1.4,0,'#e7a23a',1);line(c,1.2,-2,1.4,0,'#e7a23a',1);poly(c,[-4,-6,-7.4,-9,-6,-4.6]);fs(c,'#f4f0e6',OUT,1);ell(c,-.4,-4.6,4.4,3.2);fs(c,'#f4f0e6',OUT,1.1);
        ell(c,3.2,-7.6,2.2,2.2);fs(c,'#f4f0e6',OUT,1);poly(c,[2.4,-9.4,3.2,-11,4,-9.6]);rd2_f(c,'#d8402e');poly(c,[5.2,-8,7,-7.4,5.2,-6.8]);rd2_f(c,'#e7a23a');rd2_dots(c,[[3.8,-8,.5]],'#1a1210');c.restore()}}
    else{rd2_raw(()=>{/* the family's graves under the dead tree */for(const g of[[134,50,.14],[158,58,-.1],[182,46,.06]]){const x=g[0],y=g[1];c.fillStyle='#2b2228';ell(c,x,y,11,3.6);c.fill();c.fillStyle='#4a3e3a';ell(c,x,y-1,9,2.6);c.fill();
        c.save();c.translate(x,y);c.rotate(g[2]);line(c,0,0,0,-22,OUT,5.4);line(c,0,0,0,-22,'#4a3424',3.2);line(c,-7,-15,7,-15,OUT,5);line(c,-7,-15,7,-15,'#4a3424',2.8);c.restore()}
      drawSkull(c,146,62,.42);
      /* a body hanged from the gallery */const hx=-26,hy=-96;line(c,hx,hy-10,hx,hy+8,'#8a7a5a',1.3);ell(c,hx+.4,hy+11,3.6,4);fs(c,ROT,OUT,1.2);c.fillStyle='#1b0b0e';ell(c,hx-.8,hy+10.6,.8,1);c.fill();ell(c,hx+1.6,hy+10.4,.8,1);c.fill();
      poly(c,[hx-3,hy+14.6,hx+3.4,hy+14.6,hx+3.8,hy+26,hx-3.4,hy+26]);fs(c,RAG,OUT,1.1);c.lineCap='round';for(const q of[[-2.6,16,-4.4,24],[3,16,4.8,24],[-1.4,26,-1.8,34],[1.6,26,2,33]]){line(c,hx+q[0],hy+q[1],hx+q[2],hy+q[3],OUT,3);line(c,hx+q[0],hy+q[1],hx+q[2],hy+q[3],ROT2,1.5)}rd2_drip(c,hx-1.8,hy+34,4,1)})}
    if(D){rd2_raw(()=>{rd2_crow(c,-168,12,1,1);rd2_crow(c,-41,-6,1,-1);rd2_crow(c,108,-50,1.1,-1);rd2_crow(c,-62,-206,.9,1);rd2_crow(c,-110,-110,.9,-1)})}
  }finally{REMAP=old;c.restore()}}

/* the sails: four lattice sails (torn, one snapped, in the dead world); a turn round the hub */
function rd2_sails(c,t,D,ph){const h=rd2_MILL.hub,hx=h[0],hy=h[1],a0=-(t+ph)*(D?.16:.5)-.35,L=106;
  const P=(a,r,s)=>{const ca=Math.cos(a),sa=Math.sin(a);return[hx+ca*r-sa*s,hy+sa*r+ca*s]};
  const len=i=>D&&i===2?52:L,bars=[],frame=[],cloth=[],rag=[],fold=[];
  for(let i=0;i<4;i++){const a=a0+i*Math.PI/2,Ln=len(i);
    const q=(r,s)=>P(a,r,s),push=(arr,A,B)=>arr.push(A[0],A[1],B[0],B[1]);
    push(frame,q(20,24),q(Math.min(Ln,L),24));push(frame,q(20,3),q(20,24));if(Ln===L)push(frame,q(L,3),q(L,24));
    for(let r=28;r<Ln-2;r+=8.6){if(D&&((i*7+r)%5<1.2))continue;push(bars,q(r,3),q(r,D&&(i+r)%3<1?13:24))}
    push(frame,q(20,-5),q(Ln,-5));
    if(!D){cloth.push([q(25,4),q(86,4),q(86,23),q(25,23)]);fold.push(...q(30,10),...q(84,10),...q(30,17),...q(84,17))}
    else if(i!==2){const k=i===0?1:i===1?.6:.85;cloth.push([q(26,4),q(26+40*k,4),q(30+32*k,10),q(22+46*k,13),q(30+30*k,18),q(26+24*k,23),q(26,23)]);
      rag.push(...q(26+40*k,4),...q(26+40*k+8,4+Math.sin(t*3+i)*4+8),...q(22+46*k,13),...q(22+46*k+10,13+Math.sin(t*2.6+i)*4+6))}}
  c.save();
  if(!D){c.beginPath();for(const C of cloth){c.moveTo(C[0][0],C[0][1]);for(let j=1;j<C.length;j++)c.lineTo(C[j][0],C[j][1]);c.closePath()}c.fillStyle='#f0e4c6';c.fill()}
  rd2_segs(c,bars,OUT,3.2);rd2_segs(c,bars,D?'#6e5e54':'#b07c48',1.5);
  rd2_segs(c,frame,OUT,4.4);rd2_segs(c,frame,D?'#6a5a50':'#a8733f',2.4);
  if(!D){c.beginPath();for(const C of cloth){c.moveTo(C[0][0],C[0][1]);for(let j=1;j<C.length;j++)c.lineTo(C[j][0],C[j][1]);c.closePath()}c.fillStyle='rgba(240,228,198,.82)';c.fill();c.strokeStyle=OUT;c.lineWidth=1.4;c.stroke();
    rd2_segs(c,fold,'rgba(170,140,95,.55)',1);rd2_segs(c,bars,'rgba(150,120,80,.3)',1)}
  else{c.beginPath();for(const C of cloth){c.moveTo(C[0][0],C[0][1]);for(let j=1;j<C.length;j++)c.lineTo(C[j][0],C[j][1]);c.closePath()}c.fillStyle='#857670';c.fill();c.strokeStyle=OUT;c.lineWidth=1.3;c.stroke();
    rd2_segs(c,rag,OUT,3.2);rd2_segs(c,rag,'#857670',1.6);rd2_segs(c,bars.slice(0,24),'rgba(40,20,20,.35)',1)}
  /* the whips and stocks */
  {const s=[];for(let i=0;i<4;i++){const a=a0+i*Math.PI/2,A=P(a,0,0),B=P(a,len(i),0);s.push(A[0],A[1],B[0],B[1])}rd2_segs(c,s,OUT,7);rd2_segs(c,s,D?'#5a4a44':'#8a5a32',4.4);
    const hl=[];for(let i=0;i<4;i++){const a=a0+i*Math.PI/2,A=P(a,10,-1.2),B=P(a,len(i)-4,-1.2);hl.push(A[0],A[1],B[0],B[1])}rd2_segs(c,hl,D?'rgba(120,100,90,.35)':'rgba(230,180,120,.6)',1.1);
    if(D){const e=P(a0+Math.PI,len(2),0);c.beginPath();c.moveTo(e[0]-4,e[1]-3);c.lineTo(e[0]+3,e[1]+4);c.lineTo(e[0]+5,e[1]-2);rd2_s(c,'#4a3a30',2)}}
  ell(c,hx,hy,8.5,8.5);c.fillStyle=D?'#3a3438':'#5a5560';c.fill();c.strokeStyle=OUT;c.lineWidth=2;c.stroke();ell(c,hx-1.6,hy-1.6,4,4);c.fillStyle=D?'#5a4a48':'#8a8590';c.fill();
  c.restore()}
function rd2_windmillLive(c,t,D,q){const ph=+(q&&q.ph)||0,T=t+ph;c.save();
  rd2_sails(c,t,D,ph);
  const ch=rd2_MILL.chim;
  if(!D){for(let i=0;i<5;i++){const u=(T*.22+i/5)%1,x=ch[0]+u*34+Math.sin(u*6+i)*3,y=ch[1]-u*64,r=3.5+u*11;c.fillStyle=`rgba(236,236,242,${(1-u)*.55*Math.min(1,u*6)})`;ell(c,x,y,r,r*.85);c.fill()}
    /* the sheep graze: heads go down and come up */
    const H=[],E=[];for(const s of rd2_MILL.sheep){const g=rd2_sm((Math.sin(T*.55+s[3])+.3)*1.4),d=s[2],hx=s[0]+11*d+g*2*d,hy=s[1]-6+g*8;H.push([hx,hy,4.2,5.2,d*(.5+g*.5)]);E.push([hx-3.4*d,hy-3.8+g,2.4,1.2,-d*.5],[hx+2.6*d,hy-3.6+g,2.2,1.1,d*.6])}
    c.beginPath();for(const e of E)rd2_el(c,e);c.fillStyle='#3d3438';c.fill();c.strokeStyle=OUT;c.lineWidth=1;c.stroke();
    c.beginPath();for(const e of H)rd2_el(c,e);c.strokeStyle=OUT;c.lineWidth=2.2;c.stroke();c.fillStyle='#3d3438';c.fill();
    c.beginPath();for(const e of H)rd2_el(c,[e[0]-.6*Math.sign(e[4]),e[1]-4,3.2,2.2]);c.fillStyle='#f4f0e6';c.fill();
    c.beginPath();for(const e of H)rd2_el(c,[e[0]+1.3*Math.sign(e[4]),e[1]-.6,.8,.8]);c.fillStyle='#fff';c.fill()}
  else{/* embers out of the burnt roof, crows round the mill */
    {const E=[];for(let i=0;i<7;i++){const u=(T*.3+i/7)%1;E.push([96+Math.sin(i*2.3)*24+u*18+Math.sin(T*2+i)*3,-14-u*70,(1-u)*Math.min(1,u*5),i])}
      c.beginPath();for(const e of E)if(e[2]>.25)rd2_el(c,[e[0],e[1],4.5*e[2]+1.5]);c.fillStyle='rgba(255,70,30,.22)';c.fill();for(const e of E){c.fillStyle=`rgba(255,${120+e[3]*12},60,${e[2]})`;c.fillRect(e[0]-1,e[1]-1,2,2)}}
    for(let i=0;i<3;i++){const u=(T*.6+i*1.4)%3;c.fillStyle=`rgba(40,26,26,${.25*(1-u/3)})`;ell(c,92+u*12,-30-u*22,6+u*5,5+u*4);c.fill()}
    const F=[];for(let i=0;i<3;i++){const a=T*.5+i*2.1,r=70+i*14;F.push([-60+Math.cos(a)*r,-230+Math.sin(a)*r*.32,.9,(T*1.6+i*.3)%1,Math.sin(a)<0?1:-1])}rd2_flyers(c,F)}
  c.restore()}
SCENE_ART.windmill={box:[-200,-300,200,80],foot:[180,75],hub:rd2_MILL.hub.slice(),
  draw(c,D,R){rd2_windmillDraw(c,!!D,R||rng(11))},
  live(c,t,D,q){rd2_windmillLive(c,t,!!D,q)}};

/* ================= 2. the fields ================= */
const rd2_FLD={
  out:[-222,-6,-196,-74,-120,-108,-10,-116,100,-112,190,-84,224,-14,206,58,130,98,10,108,-110,100,-196,62],
  wheat:[-222,-6,-196,-74,-120,-108,-10,-116,36,-116,20,-74,0,-28,-24,14],
  plough:[-222,-6,-24,14,-44,62,-62,108,-110,100,-196,62],
  lav:[36,-116,100,-112,190,-84,204,-58,110,-80,28,-94],
  cab:[28,-94,110,-80,204,-58,224,-14,214,32,100,14,-10,-4,2,-28,20,-74],
  pump:[-10,-4,80,10,64,104,10,108,-62,108,-44,62,-24,14],
  green:[80,10,214,32,206,58,130,98,64,104],
  path:[[-60,108],[-44,62],[-22,16],[2,-28],[20,-74],[34,-114]],
  scare:[-98,-44]};
function rd2_inP(P,x,y){let k=false;for(let i=0,j=P.length-2;i<P.length;j=i,i+=2){const xi=P[i],yi=P[i+1],xj=P[j],yj=P[j+1];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)k=!k}return k}
function rd2_clip(c,P){c.save();c.beginPath();rd2_pp(c,P);c.clip()}
/* rows across a field: y = y0 + k*x + b*(x/200)^2, every gap */
function rd2_rowY(y0,k,b,x){return y0+k*x+b*(x/200)*(x/200)}
/* points inside polygon P along rows, at least m in from its edge */
function rd2_rowPts(P,k,b,gap,step,R,jit,m){const o=[];let r=0;for(let y0=-260;y0<260;y0+=gap,r++){for(let x=-240+(r%2)*step*.5;x<240;x+=step){const xx=x+(R()-.5)*jit,yy=rd2_rowY(y0,k,b,xx)+(R()-.5)*jit*.4;
    if(rd2_inP(P,xx,yy)&&rd2_inP(P,xx-m,yy)&&rd2_inP(P,xx+m,yy)&&rd2_inP(P,xx,yy-m*.6)&&rd2_inP(P,xx,yy+m*.6))o.push([xx,yy,r])}}return o}
function rd2_rowLines(c,k,b,gap,dy){c.beginPath();for(let y0=-260;y0<260;y0+=gap){c.moveTo(-240,rd2_rowY(y0,k,b,-240)+dy);for(let x=-220;x<=240;x+=20)c.lineTo(x,rd2_rowY(y0,k,b,x)+dy)}}
/* a hedge along a line of points: leafy blobs with flowers and berries (dead: black brambles) */
function rd2_hedge(c,L,D,R,h){h=h||1;const B=[];for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/6.5));for(let j=0;j<n;j++){const u=j/n;B.push([a[0]+(b[0]-a[0])*u+(R()-.5)*3,a[1]+(b[1]-a[1])*u-5*h-R()*3*h,(5.5+R()*2.6)*h])}}
  rd2_raw(()=>{c.beginPath();c.moveTo(L[0][0],L[0][1]+2);for(const p of L)c.lineTo(p[0],p[1]+2);c.strokeStyle=D?'rgba(8,4,6,.35)':'rgba(20,50,16,.3)';c.lineWidth=12*h;c.lineCap='round';c.lineJoin='round';c.stroke()});
  if(!D){rd2_odots(c,B.map(q=>[q[0],q[1],q[2],q[2]*.85]),'#3d7a34',1.6);rd2_dots(c,B.map(q=>[q[0]-1.4,q[1]-2,q[2]*.72,q[2]*.55]),'#4f9442');rd2_dots(c,B.filter((q,i)=>i%2===0).map(q=>[q[0]-2.4,q[1]-3.6,q[2]*.4,q[2]*.3]),'#78bd57');
    c.beginPath();for(const q of B){c.moveTo(q[0]-q[2]*.7,q[1]+q[2]*.3);c.quadraticCurveTo(q[0],q[1]+q[2]*.7,q[0]+q[2]*.7,q[1]+q[2]*.3)}rd2_s(c,'rgba(20,60,20,.3)',1);
    const F=[],Br=[];for(const q of B){if(R()<.3)F.push([q[0]+(R()-.5)*q[2],q[1]+(R()-.6)*q[2],1.1]);if(R()<.18)Br.push([q[0]+(R()-.5)*q[2],q[1]+(R()-.2)*q[2],1.2])}rd2_dots(c,F,'#fffaf0');rd2_dots(c,Br,'#d8402e')}
  else{rd2_odots(c,B.map(q=>[q[0],q[1]+1,q[2]*.8,q[2]*.6]),'#2c2620',1.2);
    c.beginPath();for(const q of B){const a=-1.2-R()*.8,l=q[2]*1.6;c.moveTo(q[0],q[1]+2);c.quadraticCurveTo(q[0]+Math.cos(a)*l*.5+3,q[1]+Math.sin(a)*l*.5,q[0]+Math.cos(a)*l,q[1]+Math.sin(a)*l);if(R()<.5){const b2=a+1.6;c.moveTo(q[0]+1,q[1]);c.lineTo(q[0]+Math.cos(b2)*l*.8,q[1]+Math.sin(b2)*l*.8-2)}}
    rd2_s(c,OUT,2.6);rd2_s(c,'#3a2e2a',1.2);c.beginPath();for(const q of B){if(R()<.5){const x=q[0]+(R()-.5)*q[2],y=q[1]-q[2]*.6;c.moveTo(x,y);c.lineTo(x+1.6,y-1.4)}}rd2_s(c,'#1a1214',1);
    rd2_dots(c,B.filter((q,i)=>i%5===2).map(q=>[q[0]+1,q[1]-2,1.6,1]),'#6e5a3e')}}
/* a dry-stone wall along a line: two courses and a cap of rounded stones, moss */
function rd2_wall(c,L,D,R){const S=[];for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1],d=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let s=0;s<d;){const w=7+R()*5,u=(s+w/2)/d;S.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,w,R()]);s+=w+.4}}
  rd2_raw(()=>{c.beginPath();c.moveTo(L[0][0],L[0][1]+3);for(const p of L)c.lineTo(p[0],p[1]+3);c.strokeStyle=D?'rgba(8,4,6,.35)':'rgba(20,40,16,.3)';c.lineWidth=10;c.lineCap='round';c.stroke()});
  const cols=D?['#6e6670','#5e5660','#7a727c','#565058']:['#b9b2a4','#a9a294','#c6bfb1','#9f988c'];
  for(const row of[0,1]){const T=[];for(let i=0;i<S.length;i++){const q=S[i],x=q[0]+(row?q[2]*.45:0),y=q[1]-row*5.6,w=q[2]*(row?.9:1);if(row&&i===S.length-1)continue;T.push([x,y,w,q[3]])}
    for(let k=0;k<4;k++){c.beginPath();for(const q of T)if(((q[3]*4)|0)===k)rd2_rrp(c,q[0]-q[2]/2,q[1]-5.6,q[2],6,2.4);fs(c,cols[k],OUT,1.3)}
    c.beginPath();for(const q of T){c.moveTo(q[0]-q[2]/2+2,q[1]-4.6);c.lineTo(q[0]+q[2]/2-2.5,q[1]-4.6)}rd2_s(c,'rgba(255,252,240,.5)',1)}
  {const M=[];for(const q of S)if(q[3]<.4)M.push([q[0]+(q[3]-.2)*10,q[1]-11.4,3+q[3]*4,1.6]);rd2_dots(c,M,D?'#5a5446':'#6f9a40');rd2_dots(c,M.map(q=>[q[0]-1,q[1]-.6,q[2]*.5,.8]),D?'#6e6656':'#9cc65a')}
  if(D){c.fillStyle='rgba(120,10,14,.55)';for(const q of S)if(q[3]>.82){ell(c,q[0],q[1]-6,3,1.6);c.fill();rd2_drip(c,q[0],q[1]-5,3,1)}}}

function rd2_fieldsDraw(c,D,R){const T=D?DTHEMES.vale:THEMES.vale,F=rd2_FLD,old=REMAP;c.save();
  try{
  rd2_bed(c,T,R,D,0,4,232,112,40);
  rd2_raw(()=>{c.beginPath();rd2_pp(c,F.out);c.fillStyle=D?'rgba(10,6,8,.25)':'rgba(30,60,20,.18)';c.save();c.translate(0,3);c.fill();c.restore()});
  /* --- wheat (dead: blighted black stalks) --- */
  rd2_clip(c,F.wheat);{const k=.07,b=6,gap=6.4;c.fillStyle=D?'#4a443a':'#d6a843';c.fillRect(-240,-130,300,160);
    rd2_raw(()=>{rd2_soft(c,-120,-70,80,30,D?'#2a2622':'#f3d27a',.6);rd2_soft(c,-30,-60,60,24,D?'#1a1614':'#b8862e',.5);rd2_soft(c,-160,-20,60,20,D?'#5a5244':'#f3d27a',.4)});
    rd2_rowLines(c,k,b,gap,1.8);rd2_s(c,D?'#2a2522':'#a87a2a',4.2);rd2_rowLines(c,k,b,gap,0);rd2_s(c,D?'#585044':'#e8c35a',3.4);
    const E=rd2_rowPts(F.wheat,k,b,gap,3.1,R,1.2,0);
    if(!D){rd2_dots(c,E.map(q=>[q[0],q[1]-2.4,1.25,2.5,.3]),'#f7df8f');rd2_dots(c,E.filter((q,i)=>i%3===0).map(q=>[q[0]+.6,q[1]-1.4,1,1.8,.3]),'#c99433');
      c.beginPath();for(const q of E)if(R()<.25){c.moveTo(q[0]+.8,q[1]-4.6);c.lineTo(q[0]+2.4,q[1]-7)}rd2_s(c,'rgba(250,236,180,.8)',.6);
      const Pp=E.filter(()=>R()<.012).map(q=>[q[0],q[1]-3,1.8,1.5]);rd2_dots(c,Pp,'#d8302a');rd2_dots(c,Pp.map(q=>[q[0],q[1],.6]),'#2b2130')}
    else{c.beginPath();for(const q of E)if(R()<.4){const a=(R()-.5)*1.4,l=4+R()*5;c.moveTo(q[0],q[1]);c.lineTo(q[0]+Math.sin(a)*l,q[1]-Math.cos(a)*l)}rd2_s(c,'#17121a',1);
      rd2_dots(c,E.filter(()=>R()<.25).map(q=>[q[0],q[1]-2,1,1.8,.3]),'#6e6352');
      rd2_raw(()=>{for(const q of[[-150,-60,26],[-60,-90,20],[-90,-14,22],[-10,-60,14]])rd2_soft(c,q[0],q[1],q[2],q[2]*.45,'#0e0a0c',.55)})}
    /* the near end is cut: stubble and stooks */
    const cut=[-222,-6,-200,-68,-176,-78,-150,-2];c.save();c.beginPath();rd2_pp(c,cut);c.clip();c.fillStyle=D?'#3e3a32':'#e2c27a';c.fillRect(-230,-90,90,100);
    rd2_raw(()=>{rd2_soft(c,-186,-40,30,30,D?'#2a2622':'#f0d690',.6)});c.beginPath();for(let i=0;i<260;i++){const x=-222+R()*74,y=-80+R()*80;c.moveTo(x,y);c.lineTo(x+.4,y-2.2)}rd2_s(c,D?'#1e1a16':'#b88f3a',.9);
    c.beginPath();for(let i=0;i<120;i++){const x=-222+R()*74,y=-80+R()*80;c.moveTo(x,y);c.lineTo(x-.3,y-1.8)}rd2_s(c,D?'#5a5246':'#fff0c0',.7);c.restore();
    c.beginPath();rd2_pp(c,cut.slice(4).concat([-150,-2]));c.moveTo(-176,-78);c.lineTo(-150,-2);rd2_s(c,D?'rgba(10,6,8,.4)':'rgba(140,96,30,.55)',1.4);
    for(const q of[[-196,-34],[-178,-16],[-172,-50]]){const x=q[0],y=q[1];rd2_raw(()=>{c.fillStyle=D?'rgba(8,4,6,.35)':'rgba(90,60,20,.35)';ell(c,x+3,y+1,11,3);c.fill()});
      for(const a of[-.45,.45,-.15,.15]){c.save();c.translate(x,y);c.rotate(a*.7);c.beginPath();c.moveTo(-3,0);c.lineTo(-2.4,-16);c.quadraticCurveTo(0,-21,2.4,-16);c.lineTo(3,0);c.closePath();fs(c,a<0?(D?'#4a4236':'#e7c25a'):(D?'#3a342c':'#d4a840'),OUT,1.3);
        c.beginPath();c.moveTo(-1,-15);c.lineTo(-1.4,-19);c.moveTo(1,-15);c.lineTo(1.6,-19.6);rd2_s(c,D?'#5a5246':'#f7df8f',1);c.restore()}
      rd2_segs(c,[x-4,y-8,x+4,y-8],'#7a5230',1.6)}
    c.restore()}
  /* --- ploughed earth (dead: bones turned up, blood in the furrows) --- */
  rd2_clip(c,F.plough);{const k=.1,b=-8,gap=6;c.fillStyle=D?'#4a3e38':'#8f5f3a';c.fillRect(-240,-20,240,140);
    rd2_raw(()=>{rd2_soft(c,-140,40,70,26,D?'#3a2e2a':'#a8744a',.6);rd2_soft(c,-80,80,50,16,D?'#2a201e':'#6e4628',.5)});
    rd2_rowLines(c,k,b,gap,1.4);rd2_s(c,D?'#2a201e':'#62391f',2.6);rd2_rowLines(c,k,b,gap,-1.2);rd2_s(c,D?'#62544c':'#b47e50',1.6);
    const Cl=rd2_rowPts(F.plough,k,b,gap,9,R,6,0);rd2_dots(c,Cl.map(q=>[q[0],q[1]-.6,1.6+R(),1.1]),D?'#5a4c44':'#a3714a');rd2_dots(c,Cl.filter((q,i)=>i%2).map(q=>[q[0]-.6,q[1]-1.2,.9,.6]),D?'#7a6a60':'#c99566');
    /* a plough left in the furrows */
    {const x=-128,y=70;rd2_raw(()=>{c.fillStyle='rgba(40,20,10,.35)';ell(c,x+6,y+2,22,4);c.fill()});rd2_beams(c,[x-14,y-1,x+22,y-4,x+18,y-4,x+30,y-20,x+24,y-3,x+34,y-17],D?'#3a2a22':'#8a5a32',2.2);
      poly(c,[x-18,y+1,x-8,y-4,x-6,y+1]);fs(c,D?'#5a5560':'#8a8f98',OUT,1.2);rd2_segs(c,[x+30,y-20,x+34,y-17],D?'#4a3a30':'#c99258',2)}
    if(!D)rd2_raw(()=>{rd2_crow(c,-170,36,.9,1,'#1a1210');rd2_crow(c,-150,52,.85,-1,'#1a1210');rd2_crow(c,-96,40,.9,1,'#1a1210')});
    if(D){rd2_raw(()=>{c.fillStyle='rgba(110,8,12,.6)';for(const q of[[-150,28,14],[-96,64,10],[-120,86,8],[-180,40,6]]){ell(c,q[0],q[1],q[2],q[2]*.3);c.fill()}
      for(const q of[[-140,52,.7],[-80,84,.6]])drawSkull(c,q[0],q[1],q[2]);c.lineCap='round';for(const q of[[-176,20],[-110,40],[-70,96],[-150,80]]){line(c,q[0],q[1],q[0]+9,q[1]-2,OUT,3.4);line(c,q[0],q[1],q[0]+9,q[1]-2,BONE,1.7)}})}
    c.restore()}
  /* --- lavender strip (dead: withered) --- */
  rd2_clip(c,F.lav);{c.fillStyle=D?'#3e3832':'#6f7a44';c.fillRect(20,-120,200,70);const k=.205,b=0,gap=8.5;
    rd2_rowLines(c,k,b,gap,2);rd2_s(c,D?'#2a2420':'#56603a',3);
    const L=rd2_rowPts(F.lav,k,b,gap,8,R,1.5,2.5);
    if(!D){rd2_odots(c,L.map(q=>[q[0],q[1]-2.6,4.6,3.6]),'#7a5cb4',1.2);rd2_dots(c,L.map(q=>[q[0]-1,q[1]-3.6,3.2,2.4]),'#9b7fd6');
      c.beginPath();for(const q of L)for(let j=-1;j<=1;j++){c.moveTo(q[0]+j*2.2,q[1]-4);c.lineTo(q[0]+j*3.2,q[1]-8.6)}rd2_s(c,'#6a4ea0',1);
      rd2_dots(c,L.flatMap(q=>[[q[0]-2.4,q[1]-7.6,.9,1.5],[q[0]+.6,q[1]-8.6,.9,1.5],[q[0]+3,q[1]-7.4,.9,1.4]]),'#c8b0f4');
      c.beginPath();for(const q of L){c.moveTo(q[0]-3.4,q[1]-.6);c.lineTo(q[0]-4.6,q[1]-3);c.moveTo(q[0]+3.4,q[1]-.6);c.lineTo(q[0]+4.6,q[1]-3)}rd2_s(c,'#4f7a3a',1)}
    else{c.beginPath();for(const q of L)for(let j=-1;j<=1;j++){c.moveTo(q[0]+j*1.6,q[1]);c.lineTo(q[0]+j*3+(R()-.5)*2,q[1]-6-R()*3)}rd2_s(c,OUT,2.2);rd2_s(c,'#5d5248',1);
      rd2_dots(c,L.filter(()=>R()<.6).map(q=>[q[0]+(R()-.5)*4,q[1]-7,1,1.4]),'#7a6e78')}
    c.restore()}
  /* --- cabbages (dead: rotten heads, and skulls among them) --- */
  rd2_clip(c,F.cab);{const k=.16,b=0,gap=12.5;c.fillStyle=D?'#3e342e':'#7f5c3a';c.fillRect(-20,-110,250,150);
    rd2_rowLines(c,k,b,gap,3);rd2_s(c,D?'#2a221e':'#62452a',5);rd2_rowLines(c,k,b,gap,-3.4);rd2_s(c,D?'#544840':'#9a7550',2);
    const P=rd2_rowPts(F.cab,k,b,gap,13,R,2,6.4),sk=D?P.filter((q,i)=>i%9===4):[],P2=D?P.filter((q,i)=>i%9!==4):P;
    const Lf=[];for(const q of P2)for(let j=0;j<5;j++){const a=-Math.PI+j*Math.PI/4+(R()-.5)*.3;Lf.push([q[0]+Math.cos(a)*4.6,q[1]-2+Math.sin(a)*2.4+1.2,3.6,2.2,a])}
    rd2_odots(c,Lf,D?'#4e4a46':'#4f8f4a',1.1);rd2_odots(c,P2.map(q=>[q[0],q[1]-3.2,4.4,3.8]),D?'#6a6058':'#8fc86e',1.2);
    rd2_dots(c,P2.map(q=>[q[0]-1.2,q[1]-4.6,2.4,1.7]),D?'#7e7268':'#c4eba0');
    c.beginPath();for(const q of P2){c.moveTo(q[0]-2.6,q[1]-1.8);c.quadraticCurveTo(q[0],q[1]-4.8,q[0]+2.8,q[1]-2.4)}rd2_s(c,D?'rgba(30,20,20,.5)':'rgba(40,100,40,.55)',.8);
    if(D){rd2_dots(c,P2.filter((q,i)=>i%2===0).map(q=>[q[0]+1.4,q[1]-3,1.4,1]),'#2a1e22');rd2_raw(()=>{for(const q of sk)drawSkull(c,q[0],q[1]-4,.46)})}
    c.restore()}
  /* --- pumpkins among their vines (dead: rotten, a few carved and glowing) --- */
  rd2_clip(c,F.pump);{c.fillStyle=D?'#3c3a2e':'#6f8f3e';c.fillRect(-70,-10,160,125);
    rd2_raw(()=>{rd2_soft(c,10,50,60,30,D?'#2a261e':'#5d7f34',.6);rd2_soft(c,30,90,40,14,D?'#4a4636':'#8aa84a',.5)});
    c.beginPath();for(let i=0;i<16;i++){let x=-40+R()*110,y=0+R()*100;c.moveTo(x,y);for(let j=0;j<4;j++){const nx=x+(R()-.3)*22,ny=y+(R()-.5)*10;c.quadraticCurveTo((x+nx)/2+(R()-.5)*8,(y+ny)/2-5,nx,ny);x=nx;y=ny}}rd2_s(c,D?'#1e1a16':'#3d6a2a',1.4);
    const Lv=[];for(let i=0;i<30;i++){const x=-44+R()*116,y=2+R()*100;if(rd2_inP(F.pump,x,y))Lv.push([x,y,4.2+R()*2.4,3+R()*1.6,(R()-.5)*.8])}
    rd2_odots(c,Lv,D?'#3a3a2c':'#4a8a3a',1.1);rd2_dots(c,Lv.map(q=>[q[0]-1,q[1]-1,q[2]*.55,q[3]*.5,q[4]]),D?'#4a4836':'#66aa4c');
    c.beginPath();for(const q of Lv){c.moveTo(q[0]-q[2]*.6,q[1]);c.lineTo(q[0]+q[2]*.6,q[1]);c.moveTo(q[0],q[1]);c.lineTo(q[0]-1.6,q[1]-q[3]*.6)}rd2_s(c,D?'rgba(20,16,12,.5)':'rgba(30,80,30,.5)',.7);
    const Pk=[[-26,30,8],[4,22,6.4],[30,40,9],[-8,58,7],[22,70,6],[50,62,8.4],[-30,84,6.6],[8,92,8],[44,94,6]];
    rd2_raw(()=>{c.fillStyle=D?'rgba(8,4,6,.35)':'rgba(30,50,16,.35)';for(const p of Pk){ell(c,p[0]+1,p[1]+p[2]*.5,p[2]*1.05,p[2]*.32);c.fill()}});
    for(const p of Pk){const x=p[0],y=p[1],r=p[2];ell(c,x,y-r*.55,r,r*.68);fs(c,D?'#7a4a2a':'#e8862a',OUT,1.5);
      c.beginPath();for(const u of[-.55,0,.55]){c.moveTo(x+u*r*.4,y-r*1.18);c.quadraticCurveTo(x+u*r*1.25,y-r*.55,x+u*r*.4,y+r*.1)}rd2_s(c,D?'#4a2a1a':'#b8561a',1);
      ell(c,x-r*.4,y-r*.8,r*.24,r*.16);rd2_f(c,D?'#8a5a3a':'#ffb560');line(c,x,y-r*1.2,x+1.4,y-r*1.55,OUT,2.8);line(c,x,y-r*1.2,x+1.4,y-r*1.55,D?'#3a3020':'#5e7a2a',1.4)}
    if(D){rd2_raw(()=>{for(const p of[Pk[2],Pk[5],Pk[7]]){const x=p[0],y=p[1]-p[2]*.55,r=p[2];glow(c,x,y,r*2.2,'255,40,30',.5);c.fillStyle='#ff3b2f';poly(c,[x-r*.55,y-r*.2,x-r*.2,y-r*.38,x-r*.25,y-r*.05]);c.fill();poly(c,[x+r*.55,y-r*.2,x+r*.2,y-r*.38,x+r*.25,y-r*.05]);c.fill();
        c.beginPath();c.moveTo(x-r*.5,y+r*.12);c.lineTo(x-r*.25,y+r*.3);c.lineTo(x,y+r*.15);c.lineTo(x+r*.25,y+r*.3);c.lineTo(x+r*.5,y+r*.12);c.lineTo(x+r*.25,y+r*.42);c.lineTo(x-r*.25,y+r*.42);c.closePath();c.fill()}
      for(const p of[Pk[0],Pk[3],Pk[6]]){c.fillStyle='rgba(30,20,10,.6)';ell(c,p[0]+p[2]*.3,p[1]-p[2]*.4,p[2]*.4,p[2]*.25);c.fill()}})}
    c.restore()}
  /* --- young barley in rows (dead: brown stubble) --- */
  rd2_clip(c,F.green);{const k=.16,b=0,gap=6.6;c.fillStyle=D?'#4a4034':'#8a6a44';c.fillRect(60,0,170,110);
    rd2_rowLines(c,k,b,gap,1.6);rd2_s(c,D?'#30281e':'#6e5232',2.4);
    const S=rd2_rowPts(F.green,k,b,gap,3.4,R,1,0);c.beginPath();for(const q of S){c.moveTo(q[0]-1.6,q[1]-3.4);c.lineTo(q[0],q[1]);c.lineTo(q[0]+1.8,q[1]-3.6);c.moveTo(q[0],q[1]);c.lineTo(q[0]+.2,q[1]-4.4)}
    rd2_s(c,D?'#5a4c3a':'#5aa83e',1.3);if(!D){c.beginPath();for(const q of S)if(R()<.5){c.moveTo(q[0]-.6,q[1]-1.4);c.lineTo(q[0]-1.6,q[1]-3.4)}rd2_s(c,'#a6e070',.8)}
    rd2_raw(()=>{rd2_soft(c,150,50,50,20,D?'#2a241c':'#a8d868',.35)});c.restore()}
  /* --- edges between the fields, a verge round the outside, the wall, the hedges, the path --- */
  rd2_raw(()=>{c.lineJoin='round';for(const P of[F.wheat,F.plough,F.lav,F.cab,F.pump,F.green]){c.beginPath();rd2_pp(c,P);c.strokeStyle=D?'rgba(10,6,8,.45)':'rgba(70,50,20,.4)';c.lineWidth=1.6;c.stroke()}});
  /* a ragged grass margin round the outside, so the fields sit in the meadow */
  rd2_raw(()=>{const L=[],G=[];for(let i=0;i<F.out.length;i+=2){const a=[F.out[i],F.out[i+1]],b=[F.out[(i+2)%F.out.length],F.out[(i+3)%F.out.length]],n=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/7);
      for(let j=0;j<n;j++){const u=j/n,x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u;G.push([x+(R()-.5)*4,y+(R()-.5)*4,4+R()*5,2.6+R()*2.6]);if(R()<.75)L.push([x+(R()-.5)*8,y+(R()-.5)*6+2,3.5+R()*3.5])}}
    for(let k=0;k<3;k++){c.beginPath();for(const g of G.filter((q,i)=>i%3===k))rd2_el(c,[g[0],g[1]+k*.6,g[2],g[3]]);c.fillStyle=[T.blot[2],T.g0,T.blot[0]][k];c.fill()}
    rd2_tufts(c,L,D?'rgba(18,14,14,.6)':'rgba(40,96,30,.65)',D?'rgba(112,104,84,.65)':'rgba(196,236,124,.8)')});
  rd2_wall(c,[[-224,-4],[-150,4],[-80,9],[-30,14]],D,R);
  rd2_hedge(c,[[30,-92],[110,-78],[204,-56]],D,R);
  rd2_hedge(c,[[-6,-2],[100,16],[212,34]],D,R);
  rd2_hedge(c,[[80,12],[72,58],[64,102]],D,R,.8);
  rd2_hedge(c,[[-196,-72],[-120,-106],[-12,-114]],D,R,.8);
  rd2_raw(()=>{const L=rd2_spline(F.path,8),P=rd2_ribbon(L,u=>4+Math.sin(u*Math.PI)*11);c.beginPath();rd2_pp(c,P);c.fillStyle=T.road;c.fill();c.strokeStyle=rd2_rgba(T.edge,.55);c.lineWidth=1.6;c.stroke();
    c.beginPath();for(let i=3;i<L.length-3;i+=2){const p=L[i];c.moveTo(p[0]-2,p[1]+.4);c.lineTo(p[0]+1.6,p[1]-.2)}c.strokeStyle=T.roadHi;c.lineWidth=1.4;c.stroke();
    const S=[];for(let i=0;i<18;i++){const p=L[(4+R()*(L.length-8))|0];S.push([p[0]+(R()-.5)*8,p[1]+(R()-.5)*3,.9+R()])}rd2_pebbles(c,S,D?'#5d5560':'#b3a58a',D?'#8a8290':'#efe2c0');
    const Tf=[];for(let i=2;i<L.length-2;i+=3){const p=L[i];Tf.push([p[0]+(R()<.5?-1:1)*(6+R()*3),p[1]+1,3+R()*2])}rd2_tufts(c,Tf,D?'rgba(18,14,14,.6)':'rgba(40,96,30,.65)',D?'rgba(112,104,84,.65)':'rgba(196,236,124,.8)')});
  /* a stile over the wall where the path meets it */
  rd2_beams(c,[-34,16,-34,-4,-20,18,-20,-2,-38,6,-16,8],'#8a5a32',2.2);
  /* trees in the hedgerows */
  for(const q of[[198,30,1],[-192,-58,.82]]){const x=q[0],y=q[1],s=q[2];c.save();c.translate(x,y);c.scale(s,s);
    if(!D){rd2_raw(()=>rd2_soft(c,3,1,26,7,'#1d3010',.45));rr(c,-4,-24,8,25,2);fs(c,'#7a5230');blobs(c,[[0,-50,20],[-15,-36,14],[15,-35,15],[0,-31,15]],'#3f8f3a');rd2_dots(c,[[-6,-56,10],[-17,-40,7],[9,-43,8]],'#58a946');rd2_dots(c,[[-9,-60,4],[-19,-43,3],[6,-47,3.5]],'#7cc55c')}
    else{rd2_raw(()=>rd2_soft(c,3,1,20,6,'#080406',.45));c.lineCap='round';const br=(a,b,x2,y2,w)=>{line(c,a,b,x2,y2,OUT,w+2.4);line(c,a,b,x2,y2,'#2a2228',w)};br(0,0,1,-30,6);br(1,-30,-12,-48,3.4);br(1,-30,14,-46,3.4);br(1,-18,15,-27,2.4);br(-12,-48,-18,-54,2);br(14,-46,12,-58,2);rd2_raw(()=>rd2_crow(c,13,-46,.9,-1))}
    c.restore()}
  /* the scarecrow (his coat-tails and straw flap in live) */
  {const x=F.scare[0],y=F.scare[1];rd2_raw(()=>rd2_soft(c,x+4,y+1,16,4,D?'#080406':'#3a2a10',.5));
    line(c,x,y+1,x,y-60,OUT,5.2);line(c,x,y+1,x,y-60,'#8a5a32',3);line(c,x-21,y-41,x+21,y-43,OUT,4.6);line(c,x-21,y-41,x+21,y-43,'#8a5a32',2.4);
    const CO=D?'#2e2a30':'#5b6fa8',CO2=D?'#1e1a20':'#45578a';
    c.beginPath();c.moveTo(x-11,y-44);c.lineTo(x-19,y-44);c.lineTo(x-20,y-37);c.lineTo(x-10,y-36);c.lineTo(x-11,y-17);c.lineTo(x+11,y-17);c.lineTo(x+10,y-36);c.lineTo(x+20,y-38);c.lineTo(x+19,y-46);c.lineTo(x+11,y-46);c.quadraticCurveTo(x,y-49,x-11,y-44);c.closePath();fs(c,CO,OUT,2);
    rd2_fill(c,[x+3,y-46,x+11,y-46,x+10,y-17,x+4,y-17],CO2);rd2_segs(c,[x,y-45,x,y-18,x-10,y-28,x+10,y-28],D?'#3a2e2a':'#c99258',1.6);
    rr(c,x-8,y-34,6,6,1);fs(c,D?'#4a3a30':'#c8443a',OUT,1);rr(c,x+3,y-25,6,5,1);fs(c,D?'#3a3030':'#e7c25a',OUT,1);rd2_segs(c,[x-7,y-33,x-3,y-29,x-3,y-33,x-7,y-29],'rgba(0,0,0,.4)',.6);
    if(!D){ell(c,x,y-52,7,7.6);fs(c,'#e2c894',OUT,1.8);rd2_segs(c,[x-3.6,y-54.4,x-1.4,y-52.2,x-1.4,y-54.4,x-3.6,y-52.2,x+1.4,y-54.4,x+3.6,y-52.2,x+3.6,y-54.4,x+1.4,y-52.2],'#3a2a22',1);
      c.beginPath();c.moveTo(x-3.4,y-48.6);c.quadraticCurveTo(x,y-46.6,x+3.4,y-48.6);rd2_s(c,'#3a2a22',.9);rd2_segs(c,[x-2,y-49.4,x-2,y-47.6,x,y-49,x,y-47.2,x+2,y-49.4,x+2,y-47.6],'#3a2a22',.6);
      ell(c,x,y-58.5,14,3.6);fs(c,'#e7c25a',OUT,1.6);c.beginPath();c.moveTo(x-7,y-58.5);c.quadraticCurveTo(x-7,y-67,x,y-67);c.quadraticCurveTo(x+7,y-67,x+7,y-58.5);c.closePath();fs(c,'#e7c25a',OUT,1.6);
      rd2_fill(c,[x-7,y-61.5,x+7,y-61.5,x+7,y-59.4,x-7,y-59.4],'#c8443a');c.beginPath();c.moveTo(x-12,y-59);c.lineTo(x+12,y-59);rd2_s(c,'rgba(140,96,30,.5)',.8)}
    else{rd2_raw(()=>{c.save();c.translate(x,y-52);c.scale(.62,.66);drawSkull(c,0,0,1);c.restore();rd2_eye(c,x-2.2,y-53,.9);rd2_eye(c,x+2.2,y-53,.9);
      ell(c,x+1,y-59,12,3);fs(c,'#2e2a30',OUT,1.4);c.beginPath();c.moveTo(x-6,y-59);c.lineTo(x-4,y-67);c.lineTo(x+5,y-68);c.lineTo(x+6,y-59);c.closePath();fs(c,'#2e2a30',OUT,1.4);
      rd2_crow(c,x-17,y-44,1,1);rd2_crow(c,x+18,y-46,.9,-1);rd2_drip(c,x+1,y-46,4,1)})}}
  if(D)rd2_raw(()=>{rd2_crow(c,-150,30,1,1);rd2_crow(c,120,-8,1,-1);rd2_crow(c,40,60,.9,1);rd2_crow(c,-40,-80,1,-1)});
  }finally{REMAP=old;c.restore()}}
function rd2_fieldsLive(c,t,D,q){const ph=+(q&&q.ph)||0,T=t+ph,x=rd2_FLD.scare[0],y=rd2_FLD.scare[1],w=Math.sin(T*2.2),w2=Math.sin(T*3.1+1);c.save();
  /* coat tails flap below the hem */
  c.beginPath();for(let i=0;i<4;i++){const x0=x-10+i*5.4,f=Math.sin(T*3+i*1.3)*2.6+w*1.6,L=7+(i%2)*3;c.moveTo(x0,y-18);c.lineTo(x0+5,y-18);c.lineTo(x0+4+f,y-18+L);c.lineTo(x0+2.4+f*.8,y-18+L-2.6);c.lineTo(x0+1+f,y-18+L+.6);c.closePath()}
  c.fillStyle=D?'#24202a':'#45578a';c.fill();c.strokeStyle=OUT;c.lineWidth=1.3;c.stroke();
  /* straw out of the cuffs and the collar */
  const S=[];for(const s of[[-20,-40.5,-1],[20,-42,1]])for(let i=0;i<5;i++){const a=(s[2]<0?Math.PI:0)+(i-2)*.28+w2*.18*s[2],l=5+(i%2)*2.4;S.push([x+s[0],y+s[1],x+s[0]+Math.cos(a)*l,y+s[1]+Math.sin(a)*l+1.5])}
  for(let i=0;i<5;i++){const a=-Math.PI/2+(i-2)*.45+w*.12,l=4+(i%2)*2;S.push([x+(i-2)*2,y-45,x+(i-2)*2+Math.cos(a)*l,y-45+Math.sin(a)*l*.6+1])}
  c.beginPath();for(const s of S){c.moveTo(s[0],s[1]);c.lineTo(s[2],s[3])}c.strokeStyle=OUT;c.lineWidth=2.4;c.lineCap='round';c.stroke();c.strokeStyle=D?'#6e6352':'#f2d27a';c.lineWidth=1.2;c.stroke();
  if(!D){/* the hat's ribbon end */c.beginPath();c.moveTo(x+7,y-60.5);c.quadraticCurveTo(x+11,y-60+w2*1.5,x+15+w*1.4,y-58+w2*2);c.lineTo(x+14+w*1.4,y-56.4+w2*2);c.quadraticCurveTo(x+10,y-58.6,x+7,y-59.4);c.closePath();c.fillStyle='#c8443a';c.fill();c.strokeStyle=OUT;c.lineWidth=1;c.stroke()}
  else{const F=[];for(let i=0;i<4;i++){const a=T*.7+i*1.57,r=46+i*9;F.push([x+30+Math.cos(a)*r,y-90+Math.sin(a)*r*.3,.85,(T*1.7+i*.27)%1,Math.sin(a)<0?1:-1])}rd2_flyers(c,F)}
  c.restore()}
SCENE_ART.fields={box:[-230,-120,230,110],foot:[210,100],
  draw(c,D,R){rd2_fieldsDraw(c,!!D,R||rng(12))},
  live(c,t,D,q){rd2_fieldsLive(c,t,!!D,q)}};

/* ================= 3. the falls ================= */
const rd2_FAL={
  lip:[[-252,-4],[-234,-40],[-208,-92],[-168,-136],[-112,-160],[-52,-170],[0,-172],[52,-170],[112,-160],[168,-136],[208,-92],[234,-40],[252,-4]],
  base:[[-252,-2],[-212,-12],[-162,-26],[-112,-38],[-70,-44],[70,-44],[112,-38],[162,-26],[212,-12],[252,-2]],
  pool:[0,-10,98,32],
  back:[[-248,-212,-30,-2],[-220,-158,-96,-12],[-176,-114,-142,-24],[-130,-72,-178,-36],[-86,-28,-208,-44,1],[28,86,-208,-44,1],[72,132,-180,-36],[118,180,-144,-24],[160,222,-98,-12],[212,248,-34,-2]],
  front:[[-236,-190,-26,6],[-158,-102,-74,-14],[-112,-58,-100,-26],[56,108,-96,-26],[98,154,-70,-14],[188,236,-24,6]]};
function rd2_at(P,x){if(x<=P[0][0])return P[0][1];for(let i=1;i<P.length;i++)if(P[i][0]>=x){const a=P[i-1],b=P[i];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])}return P[P.length-1][1]}
/* a fern clump: arching fronds with toothed edges and a pale midrib; dead ones are brown and curled at the tip */
function rd2_fern(c,x,y,s,D,R){if(D&&REMAP){rd2_raw(()=>rd2_fern(c,x,y,s,D,R));return}const Fr=[];for(let i=0;i<5;i++){const a=-Math.PI/2+(i-2)*.46+(R()-.5)*.14,l=(15+R()*6)*s*(1-Math.abs(i-2)*.1);Fr.push([a,l])}
  Fr.sort((p,q)=>Math.abs(q[0]+Math.PI/2)-Math.abs(p[0]+Math.PI/2));
  for(const f of Fr){const a=f[0],l=f[1],sd=Math.sign(a+Math.PI/2)||1,cx=x+Math.cos(a)*l*.55,cy=y+Math.sin(a)*l*.62,ex=x+Math.cos(a)*l*.95+sd*l*.12,ey=y+Math.sin(a)*l*.55+l*.16,P=[],Q=[],M=[];
    for(let k=0;k<=10;k++){const u=k/10,v=1-u,px=v*v*x+2*v*u*cx+u*u*ex,py=v*v*y+2*v*u*cy+u*u*ey,dx=2*v*(cx-x)+2*u*(ex-cx),dy=2*v*(cy-y)+2*u*(ey-cy),d=Math.hypot(dx,dy)||1,w=s*3.8*Math.pow(Math.sin(Math.PI*Math.min(1,u*1.08)),.75)*(k%2?.55:1)*(D&&u>.7?.4:1);
      P.push(px-dy/d*w,py+dx/d*w);Q.unshift(py-dx/d*w);Q.unshift(px+dy/d*w);M.push(px,py)}
    poly(c,P.concat(Q));fs(c,D?'#6e5a40':'#4c963a',OUT,1.1);
    c.beginPath();c.moveTo(M[0],M[1]);for(let i=2;i<M.length;i+=2)c.lineTo(M[i],M[i+1]);rd2_s(c,D?'#8a7456':'#86c95e',.9);
    if(D){c.beginPath();c.arc(ex+sd*1.6,ey-1,2.2*s,0,Math.PI*1.6);rd2_s(c,OUT,2.2);c.beginPath();c.arc(ex+sd*1.6,ey-1,2.2*s,0,Math.PI*1.6);rd2_s(c,'#6e5a40',1)}}}
/* one rock mass of the cliff: an irregular top, a lit left facet and a shaded right one, strata and cracks, a grassy top unless it runs off the picture */
function rd2_mass(c,m,R,D,T){const x0=m[0],x1=m[1],top=m[2],bot=m[3],w=x1-x0,n=2+((w/22)|0),Tp=[],lean=(R()-.5)*8,tilt=m[4]?0:(R()-.5)*18;
  for(let i=0;i<=n;i++){const u=i/n;Tp.push([x0+lean*(1-u)+u*w+(i>0&&i<n?(R()-.5)*8:0),top+tilt*(u-.5)+(i===0||i===n?7+R()*9:(R()-.5)*8)])}
  const P=[x0-2,bot];for(const p of Tp)P.push(p[0],p[1]);P.push(x1+2,bot);
  poly(c,P);c.fillStyle=rd2_lg(c,0,top,0,bot,[0,'#b4a998',.5,'#9d9282',1,'#7d7366']);c.fill();
  c.save();poly(c,P);c.clip();
  const xr=x0+w*(.42+R()*.16),sl=(R()-.5)*12;rd2_fill(c,[xr,top-30,x1+12,top-30,x1+12,bot+4,xr+sl,bot+4],'rgba(58,44,40,.3)');
  rd2_fill(c,[x0-4,top-30,x0+6+lean*.5,top-30,x0+5,bot+4,x0-4,bot+4],'rgba(255,250,236,.2)');
  c.beginPath();c.moveTo(Tp[0][0],Tp[0][1]+3.4);for(const p of Tp)c.lineTo(p[0],p[1]+3.4);rd2_s(c,'#d6ccb9',5);
  const st=[],hl=[];for(let y=top+16+R()*6;y<bot-6;y+=15+R()*9){const y2=y+(R()-.5)*6;st.push([x0-4,y,(x0+x1)/2,y+(R()-.5)*7,x1+4,y2]);}
  c.beginPath();for(const q of st){c.moveTo(q[0],q[1]);c.quadraticCurveTo(q[2],q[3],q[4],q[5])}rd2_s(c,'rgba(56,42,38,.5)',1.3);
  c.beginPath();for(const q of st){c.moveTo(q[0],q[1]+2);c.quadraticCurveTo(q[2],q[3]+2,xr,q[5]*.5+q[1]*.5+2)}rd2_s(c,'rgba(255,250,236,.3)',1.1);
  c.beginPath();for(let i=0;i<1+(w>44?1:0);i++){let x=x0+w*(.2+R()*.6),y=top+8+R()*14;c.moveTo(x,y);for(let j=0;j<4;j++){x+=(R()-.5)*7;y+=6+R()*9;c.lineTo(x,y)}}rd2_s(c,'rgba(43,33,48,.6)',1.2);
  const pk=[];for(let i=0;i<w/6;i++)pk.push([x0+R()*w,top+8+R()*(bot-top-8),.8+R()*1.3,.6+R()*.7]);rd2_dots(c,pk,'rgba(56,42,38,.35)');
  c.restore();c.beginPath();c.moveTo(P[0],P[1]);for(let i=2;i<P.length;i+=2)c.lineTo(P[i],P[i+1]);rd2_s(c,OUT,2.8);
  rd2_raw(()=>{const Tf=[];for(const q of st)if(R()<.55){const u=.15+R()*.6;Tf.push([q[0]+(q[4]-q[0])*u,q[1]+(q[5]-q[1])*u+1,2.6+R()*2.4])}rd2_tufts(c,Tf,D?'rgba(18,14,14,.7)':'rgba(40,96,30,.8)',D?'rgba(112,104,84,.7)':'rgba(170,220,110,.9)')});
  if(!m[4]){rd2_raw(()=>{const G=[],Tf=[];for(let i=0;i<Tp.length-1;i++){const a=Tp[i],b=Tp[i+1],k=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/5));for(let j=0;j<k;j++){const u=j/k;G.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u+1,3.6+R()*3,2.4+R()*1.6]);if(R()<.5)Tf.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u+2,3+R()*3])}}
    c.beginPath();for(const g of G)rd2_el(c,[g[0],g[1]+2,g[2]+1.2,g[3]+1]);c.fillStyle=D?'#120c0e':'#2b4a1e';c.fill();
    c.beginPath();for(const g of G)rd2_el(c,g);c.fillStyle=T.blot[2];c.fill();c.beginPath();for(const g of G)rd2_el(c,[g[0]-1,g[1]-1.1,g[2]*.6,g[3]*.5]);c.fillStyle=T.blot[3];c.fill();
    rd2_tufts(c,Tf,D?'rgba(18,14,14,.7)':'rgba(40,96,30,.75)',D?'rgba(112,104,84,.7)':'rgba(196,236,124,.85)')})}
  return Tp}
function rd2_fallsDraw(c,D,R){const T=D?DTHEMES.vale:THEMES.vale,F=rd2_FAL,old=REMAP,lip=x=>rd2_at(F.lip,x),base=x=>rd2_at(F.base,x);c.save();
  try{if(D)REMAP=deadCol;
  rd2_bed(c,T,R,D,0,0,250,50,40);
  /* the plateau above the lip, and the river on it running to the edge */
  rd2_raw(()=>{rd2_soft(c,-200,-150,70,40,T.blot[2],.5);rd2_soft(c,200,-150,70,40,T.blot[0],.5);
    const P={pts:[[0,-206],[0,-166]]};strokeRoad(c,P,66,'rgba(40,70,30,.25)',3);strokeRoad(c,P,62,T.bank);strokeRoad(c,P,50,T.w0);strokeRoad(c,P,30,T.w1);c.globalAlpha=.5;strokeRoad(c,P,12,D?'#d42a2a':'#9fdaf5');c.globalAlpha=1});
  /* the cliff: rock masses, stepping down at the ends; the two beside the water run off the top of the picture */
  rd2_raw(()=>{c.beginPath();c.moveTo(-252,0);for(let x=-252;x<=252;x+=12)c.lineTo(x,base(x)+6);c.lineTo(252,-200);c.lineTo(-252,-200);c.closePath();c.fillStyle=D?'rgba(8,4,6,.18)':'rgba(30,50,20,.12)'});
  const back=F.back;
  const order=[0,9,1,8,2,7,3,6,4,5],Tops={};for(const i of order)Tops[i]=rd2_mass(c,back[i],R,D,T);
  /* the wet dark notch behind the falling water, moss in the damp */
  rd2_raw(()=>{c.beginPath();c.moveTo(-40,-176);c.lineTo(40,-176);c.lineTo(50,-38);c.lineTo(-50,-38);c.closePath();const g=c.createLinearGradient(-50,0,50,0);g.addColorStop(0,'rgba(30,26,30,0)');g.addColorStop(.22,D?'rgba(30,8,10,.7)':'rgba(30,38,48,.7)');g.addColorStop(.78,D?'rgba(30,8,10,.7)':'rgba(30,38,48,.7)');g.addColorStop(1,'rgba(30,26,30,0)');c.fillStyle=g;c.fill();
    const mc=D?'#4a4636':'#5e8f38',mc2=D?'#5e5846':'#86bb52';for(const q of[[-48,-120,14,40],[48,-116,14,40],[-62,-60,20,10],[62,-58,20,10],[-150,-110,14,6],[146,-104,16,6]])rd2_soft(c,q[0],q[1],q[2],q[3],mc,.7);
    c.beginPath();for(let i=0;i<60;i++){const s=R()<.5?-1:1,x=s*(34+R()*30),y=-180+R()*130;rd2_el(c,[x,y,1.3+R()*1.5,1+R()])}c.fillStyle=mc2;c.fill()});
  /* ivy down the faces (dead: dry strands) */
  rd2_raw(()=>{for(const x0 of[-196,-150,-118,-96,-60,52,70,100,140,186]){const mi=back.findIndex(m=>x0>m[0]+4&&x0<m[1]-4),m=back[mi];if(!m)continue;let x=x0,y=m[4]?-200:m[2]+6;const L=12+R()*(m[4]?90:34);c.beginPath();c.moveTo(x,y);const lv=[];
      for(let j=0;j<L;j+=4){x+=Math.sin(j*.4+x0)*1.2;y+=4;c.lineTo(x,y);lv.push([x+(j%8?2.2:-2.2),y,2.3,1.6,j%8?.5:-.5])}
      c.strokeStyle=D?'#3a2e26':'#3d6a2a';c.lineWidth=1.2;c.stroke();if(!D){c.beginPath();for(const v of lv)rd2_el(c,v);c.fillStyle='#4f9a3a';c.fill();c.strokeStyle='rgba(43,33,48,.6)';c.lineWidth=.7;c.stroke()}}});
  /* a fir and bushes on the lower steps (dead: a snag and crows) */
  if(!D){c.save();c.translate(-238,-40);rr(c,-3,-12,6,13,1.5);fs(c,'#6b4526');for(let i=0;i<3;i++){const y=-10-i*15,w=16-i*3.6;poly(c,[-w,y,0,y-26,w,y]);fs(c,'#2f7d4f');poly(c,[2,y,0,y-26,w,y]);c.fillStyle='rgba(0,30,40,.2)';c.fill()}c.restore();
    blobs(c,[[-196,-104,8],[-184,-110,9],[-172,-104,7]],'#3f8f3a');rd2_dots(c,[[-188,-114,5],[-178,-108,3.4]],'#58a946');rd2_odots(c,[[-190,-106,1.4],[-178,-104,1.4],[-182,-112,1.4]],'#e8574b',.6);
    blobs(c,[[178,-108,8],[190,-114,9],[202,-106,7]],'#4a9a3e');rd2_dots(c,[[186,-118,4.4],[198,-110,3]],'#6fbb50')}
  else{c.lineCap='round';const br=(a,b,x,y,w)=>{line(c,a,b,x,y,OUT,w+2.4);line(c,a,b,x,y,'#2a2228',w)};br(-238,-40,-237,-70,4.6);br(-237,-70,-248,-84,2.6);br(-237,-70,-226,-86,2.6);br(-237,-56,-228,-62,2);
    rd2_raw(()=>{rd2_crow(c,-227,-86,.9,1);rd2_crow(c,190,-104,1,-1)})}
  /* the waterfall: water bending over the lip, falling in sheets */
  const W0=T.w0,W1=T.w1,PALE=D?'#d42a2a':'#d8f2ff',fall=()=>{c.beginPath();c.moveTo(-28,-176);c.bezierCurveTo(-30,-168,-34,-160,-33,-140);c.lineTo(-37,-40);c.lineTo(37,-40);c.lineTo(33,-140);c.bezierCurveTo(34,-160,30,-168,28,-176);c.closePath()};
  rd2_raw(()=>{fall();c.fillStyle=(()=>{const g=c.createLinearGradient(0,-176,0,-40);g.addColorStop(0,W1);g.addColorStop(.12,W1);g.addColorStop(.3,W0);g.addColorStop(.85,W0);g.addColorStop(1,W1);return g})();c.fill();
    c.save();fall();c.clip();
    c.beginPath();for(const x of[-26,-17,-9,-1,7,15,24]){const w=x%2?2.2:3.6;c.moveTo(x,-168);c.lineTo(x*1.1,-42)}c.strokeStyle=rd2_rgba(W1,.85);c.lineWidth=3.2;c.stroke();
    c.beginPath();for(const x of[-21,-12,-4,4,11,20,29]){c.moveTo(x,-160);c.lineTo(x*1.12,-42)}c.strokeStyle=rd2_rgba(PALE,D?.35:.55);c.lineWidth=1.3;c.stroke();
    c.beginPath();for(const x of[-30,-24,30,24])c.moveTo(x,-150),c.lineTo(x*1.1,-42);c.strokeStyle=D?'rgba(40,0,4,.45)':'rgba(20,70,120,.35)';c.lineWidth=3;c.stroke();
    c.beginPath();c.moveTo(-28,-172);c.bezierCurveTo(-30,-166,-31,-160,-31,-154);c.lineTo(31,-154);c.bezierCurveTo(31,-160,30,-166,28,-172);c.closePath();c.fillStyle=rd2_rgba(PALE,D?.3:.5);c.fill();
    rd2_soft(c,0,-48,40,14,D?'#e8b0b0':'#ffffff',.7);c.restore();
    fall();c.strokeStyle=OUT;c.lineWidth=2.6;c.lineJoin='round';c.stroke();
    /* the river's lip where it tips over */
    c.beginPath();c.moveTo(-29,-176);c.quadraticCurveTo(0,-170,29,-176);c.strokeStyle=rd2_rgba(PALE,.85);c.lineWidth=2;c.stroke()});
  /* lower masses standing out in front of the cliff */
  for(const m of F.front)rd2_mass(c,m,R,D,T);
  /* where the rock meets the meadow: scree, grass and soft shade instead of a hard foot */
  rd2_raw(()=>{const bot=x=>{let y=-60;for(const m of F.back.concat(F.front))if(x>=m[0]-1&&x<=m[1]+1)y=Math.max(y,m[3]);return y},G=[],Tf=[],S=[];
    for(let x=-250;x<=250;x+=5){if(Math.abs(x)<56)continue;const y=bot(x);G.push([x+(R()-.5)*4,y+(R()-.5)*3,5+R()*5,2.6+R()*2]);if(R()<.7)Tf.push([x+(R()-.5)*5,y+2+R()*4,3.5+R()*3.5]);if(R()<.5)S.push([x+(R()-.5)*6,y+1+R()*6,1.2+R()*2.2])}
    rd2_soft(c,-170,-4,90,16,D?'#080406':'#1d3010',.35);rd2_soft(c,170,-4,90,16,D?'#080406':'#1d3010',.35);
    for(let k=0;k<3;k++){c.beginPath();for(const g of G.filter((q,i)=>i%3===k))rd2_el(c,[g[0],g[1]+k,g[2],g[3]]);c.fillStyle=[T.blot[1],T.g0,T.blot[0]][k];c.fill()}
    rd2_pebbles(c,S,D?'#6d6470':'#9a9284',D?'#8a8290':'#c9c1b3');
    rd2_tufts(c,Tf,D?'rgba(18,14,14,.7)':'rgba(40,96,30,.75)',D?'rgba(112,104,84,.7)':'rgba(196,236,124,.85)')});
  /* boulders at the cliff's foot, either side of the pool */
  const boulder=(x,y,r,s)=>{const P=[];for(let i=0;i<9;i++){const a=Math.PI+i/8*Math.PI,rr2=r*(.82+((i*37+s)%10)/40);P.push(x+Math.cos(a)*rr2*1.15,y+Math.sin(a)*rr2*.9)}P.push(x+r*1.1,y+r*.25,x-r*1.1,y+r*.25);
    poly(c,P);fs(c,'#988d7e',OUT,2.2);poly(c,[P[0]+2,P[1]-1,P[2],P[3],P[4],P[5],P[6],P[7],P[8],P[9],x,y-r*.3]);rd2_f(c,'#b9af9f');poly(c,[P[10],P[11],P[12],P[13],P[14],P[15],P[16]-1,P[17]+1,x+r*1.05,y+r*.22,x+r*.3,y-r*.2]);rd2_f(c,'rgba(60,46,40,.25)');
    c.beginPath();c.moveTo(P[4]+2,P[5]+2.4);c.quadraticCurveTo(x-r*.2,y-r*.75,P[8]-1,P[9]+2.6);rd2_s(c,'rgba(255,250,236,.5)',1.2)};
  rd2_raw(()=>{rd2_soft(c,-130,-28,70,14,D?'#080406':'#1d3010',.5);rd2_soft(c,130,-28,70,14,D?'#080406':'#1d3010',.5)});
  for(const b of[[-210,-8,10,1],[-176,-20,14,2],[-148,-26,11,3],[-120,-30,16,4],[214,-8,9,5],[180,-18,13,6],[150,-24,12,7],[122,-30,15,8]])boulder(b[0],b[1],b[2],b[3]);
  /* the pool */
  const pl=F.pool,pool=()=>{c.beginPath();c.ellipse(pl[0],pl[1],pl[2],pl[3],0,0,TAU)};
  rd2_raw(()=>{c.beginPath();c.ellipse(pl[0],pl[1]+3,pl[2]+8,pl[3]+7,0,0,TAU);c.fillStyle=T.bank;c.fill();c.strokeStyle='rgba(43,33,48,.4)';c.lineWidth=1.6;c.stroke();
    /* the river leaving it, straight down, the same as the game's river */
    const P={pts:[[0,-4],[0,64]]};c.save();c.beginPath();c.rect(-60,-40,120,100);c.clip();strokeRoad(c,P,66,'rgba(40,70,30,.25)',3);strokeRoad(c,P,62,T.bank);strokeRoad(c,P,50,T.w0);strokeRoad(c,P,30,T.w1);c.globalAlpha=.5;strokeRoad(c,P,12,D?'#d42a2a':'#9fdaf5');c.globalAlpha=1;c.restore();
    pool();c.fillStyle=T.w0;c.fill();c.save();pool();c.clip();c.beginPath();c.ellipse(-4,-2,pl[2]*.74,pl[3]*.62,0,0,TAU);c.fillStyle=T.w1;c.fill();
    c.beginPath();c.moveTo(-15,40);c.lineTo(-15,4);c.quadraticCurveTo(0,-4,15,4);c.lineTo(15,40);c.closePath();c.fillStyle=T.w1;c.fill();
    c.globalAlpha=.5;c.fillStyle=D?'#d42a2a':'#9fdaf5';c.fillRect(-6,0,12,40);c.globalAlpha=1;
    c.beginPath();c.ellipse(0,pl[1]-pl[3]+4,pl[2]*.9,8,0,0,TAU);c.fillStyle=D?'rgba(20,0,4,.4)':'rgba(20,60,110,.35)';c.fill();
    c.strokeStyle=rd2_rgba(PALE,D?.4:.6);c.lineWidth=1.4;c.lineCap='round';c.beginPath();for(const q of[[-62,-2,14],[54,-4,12],[-40,10,10],[38,12,12],[-70,10,8],[70,8,9]]){c.moveTo(q[0]-q[2],q[1]);c.quadraticCurveTo(q[0],q[1]-3,q[0]+q[2],q[1])}c.stroke();c.restore();
    pool();c.strokeStyle='rgba(43,33,48,.55)';c.lineWidth=2;c.stroke();
    /* foam where the water lands */
    const Fm=[];for(let i=0;i<22;i++){const a=R()*Math.PI,r=R();Fm.push([Math.cos(a)*(14+r*34),-38+Math.sin(a)*(4+r*10),4+R()*5,3+R()*2.4])}
    c.beginPath();for(const f of Fm)rd2_el(c,f);c.strokeStyle=rd2_rgba(OUT,.5);c.lineWidth=2;c.stroke();c.fillStyle=D?'#c26a6e':'#e9f6fb';c.fill();
    c.beginPath();for(const f of Fm)rd2_el(c,[f[0]-1,f[1]-1,f[2]*.6,f[3]*.5]);c.fillStyle=D?'#e6a8a8':'#ffffff';c.fill();
    c.beginPath();for(const f of Fm)rd2_el(c,[f[0]+1.4,f[1]+1.2,f[2]*.4,f[3]*.3]);c.fillStyle=D?'rgba(120,20,26,.4)':'rgba(140,200,230,.6)';c.fill()});
  /* rocks round the pool's rim, open where the river runs out */
  for(const b of[[-92,-16,12,11],[-80,4,10,12],[-62,18,11,13],[-44,30,9,14],[-104,-2,8,15],[92,-14,13,16],[82,6,10,17],[64,20,11,18],[46,32,9,19],[104,0,8,20],[-36,46,6,21],[38,48,6,22]])boulder(b[0],b[1],b[2],b[3]);
  /* stepping stones in the pool, ferns and reeds about the rim */
  for(const b of[[-58,-6,5,23],[60,-2,4.6,24]])boulder(b[0],b[1],b[2],b[3]);
  for(const f of[[-108,-34,1.1],[-136,-34,.9],[110,-34,1.1],[140,-30,.9],[-98,8,.9],[100,10,.9],[-52,40,.8],[54,42,.8],[-188,-16,.8],[190,-14,.8],[-74,-72,.8],[74,-70,.8],[-150,-96,.7],[150,-90,.7]])rd2_fern(c,f[0],f[1],f[2],D,R);
  if(!D){c.lineCap='round';for(const q of[[-112,-14],[-118,-8],[114,-12],[120,-6]]){line(c,q[0],q[1],q[0]-1,q[1]-20,OUT,3.4);line(c,q[0],q[1],q[0]-1,q[1]-20,'#6f9a4c',1.6);rr(c,q[0]-3,q[1]-26,4,9,2);fs(c,'#6b4526',OUT,1.1)}
    rd2_odots(c,[[-30,8,4.6,2.2],[-24,12,3.4,1.6],[28,6,4.2,2]],'#5aa848',.8);rd2_dots(c,[[-30,7.6,1.4,.8]],'#f6c1d8')}
  else{rd2_raw(()=>{/* bones in the blood */const rib=(x,y,s)=>{c.lineCap='round';for(let i=0;i<4;i++){const xx=x+(i-1.5)*5*s;c.beginPath();c.moveTo(xx,y);c.quadraticCurveTo(xx-2*s,y-8*s,xx+3*s,y-10*s);c.strokeStyle=OUT;c.lineWidth=3.6*s;c.stroke();c.strokeStyle=i%2?BONE2:BONE;c.lineWidth=2*s;c.stroke()}line(c,x-11*s,y-9*s,x+11*s,y-10*s,OUT,4*s);line(c,x-11*s,y-9*s,x+11*s,y-10*s,BONE,2.2*s)};
      rib(-40,-2,1);rib(52,6,.8);drawSkull(c,24,-12,.55);drawSkull(c,-66,8,.5);drawSkull(c,-12,20,.45);c.lineCap='round';for(const q of[[8,-4,18,-6],[-80,-10,-70,-14],[70,-18,80,-14]]){line(c,q[0],q[1],q[2],q[3],OUT,3.4);line(c,q[0],q[1],q[2],q[3],BONE,1.7)}
      drawSkull(c,-120,-46,.5);drawSkull(c,132,-42,.48);rd2_crow(c,-92,-28,1,1);rd2_crow(c,94,-26,1,-1);
      c.fillStyle='rgba(120,10,14,.5)';for(const q of[[-150,-70,10],[160,-70,12],[-90,-110,8],[100,-120,9]]){ell(c,q[0],q[1],q[2]*.5,q[2]);c.fill()}
      for(const x of[-140,-100,110,150])rd2_drip(c,x,rd2_at(F.lip,x)+4,10+((x*7)%9+9)%9,1.4)})}
  /* mist at the foot of the fall (and a rainbow in the living world) */
  rd2_raw(()=>{rd2_soft(c,0,-46,70,22,D?'#d07070':'#ffffff',D?.22:.38);rd2_soft(c,-30,-62,36,18,D?'#c06060':'#ffffff',.2);rd2_soft(c,34,-58,34,16,D?'#c06060':'#ffffff',.2);
    if(!D){c.save();c.globalAlpha=.22;c.lineWidth=3;const cols=['#ff5a5a','#ffb54a','#fff36a','#7ee06a','#5ab4ff','#9a7aff'];cols.forEach((col,i)=>{c.beginPath();c.arc(48,-14,58-i*3,Math.PI*1.12,Math.PI*1.62);c.strokeStyle=col;c.stroke()});c.restore()}});
  }finally{REMAP=old;c.restore()}}
function rd2_fallsLive(c,t,D,q){const ph=+(q&&q.ph)||0,T=t+ph,pl=rd2_FAL.pool;c.save();c.lineCap='round';
  /* sheets of water sliding down the fall */
  c.save();c.beginPath();c.moveTo(-30,-172);c.lineTo(30,-172);c.lineTo(37,-40);c.lineTo(-37,-40);c.closePath();c.clip();
  c.beginPath();for(let i=0;i<14;i++){const x=-27+i*4.15,sp=150+(i*37%5)*14,y=-176+((T*sp+i*53)%170),l=14+(i*13%3)*8;c.moveTo(x*(1+(y+176)/1300),y);c.lineTo(x*(1+(y+l+176)/1300),y+l)}c.strokeStyle=D?'rgba(255,120,110,.45)':'rgba(255,255,255,.62)';c.lineWidth=1.8;c.stroke();
  c.beginPath();for(let i=0;i<9;i++){const x=-24+i*6.1,y=-176+((T*120+i*71)%170);c.moveTo(x,y);c.lineTo(x*1.05,y+26)}c.strokeStyle=D?'rgba(60,0,6,.35)':'rgba(30,90,150,.3)';c.lineWidth=2.6;c.stroke();c.restore();
  /* foam boiling, rings going out over the pool */
  c.save();c.beginPath();c.ellipse(pl[0],pl[1],pl[2]-2,pl[3]-2,0,0,TAU);c.rect(-25,0,50,60);c.clip();
  for(let i=0;i<3;i++){const u=((T*.45+i/3)%1),rx=26+u*62,ry=7+u*18;c.beginPath();c.ellipse(0,-34+u*20,rx,ry,0,0,Math.PI);c.strokeStyle=D?`rgba(230,140,140,${(1-u)*.5})`:`rgba(255,255,255,${(1-u)*.6})`;c.lineWidth=1.6;c.stroke()}
  c.beginPath();for(let i=0;i<4;i++){const u=((T*.7+i/4)%1),y=6+u*52;c.moveTo(-8,y);c.lineTo(0,y+4);c.lineTo(8,y)}c.strokeStyle=D?'rgba(255,120,110,.4)':'rgba(255,255,255,.55)';c.lineWidth=1.4;c.stroke();c.restore();
  c.beginPath();for(let i=0;i<9;i++){const a=i/9*Math.PI,b=Math.sin(T*5+i*2.1);rd2_el(c,[Math.cos(a)*(18+(i%3)*10),-38+Math.sin(a)*(5+(i%2)*4)-b*1.2,3+b*1.2,2.2+b])}c.fillStyle=D?'#e6a8a8':'#ffffff';c.fill();
  /* spray and mist drifting up */
  c.beginPath();for(let i=0;i<10;i++){const u=(T*.9+i/10)%1,a=Math.PI*(1.1+.8*((i*.37)%1)),r=10+u*40;rd2_el(c,[Math.cos(a)*r,-40+Math.sin(a)*r*.7+u*u*30,1.1,1.1])}c.fillStyle=D?'rgba(255,150,140,.6)':'rgba(255,255,255,.75)';c.fill();
  for(let i=0;i<4;i++){const u=(T*.18+i/4)%1,x=(i%2?1:-1)*(10+u*36),y=-46-u*46;c.fillStyle=D?`rgba(200,90,90,${.16*Math.sin(u*Math.PI)})`:`rgba(255,255,255,${.24*Math.sin(u*Math.PI)})`;ell(c,x,y,16+u*16,9+u*8);c.fill()}
  c.restore()}
SCENE_ART.falls={box:[-260,-200,260,60],foot:[230,60],
  draw(c,D,R){rd2_fallsDraw(c,!!D,R||rng(13))},
  live(c,t,D,q){rd2_fallsLive(c,t,!!D,q)}};

/* ================= 4. the ancient oak ================= */
/* limbs are quadratic curves [x0,y0, cx,cy, x1,y1, width at the trunk, width at the end] */
const rd2_OAK={
  limbs:[[-12,-118,-60,-168,-126,-212,22,7],[-2,-122,-14,-188,6,-244,20,6],[10,-118,56,-166,114,-206,20,7],[14,-102,62,-124,132,-146,17,6],[-14,-98,-64,-120,-124,-132,16,6]],
  roots:[[-20,-16,-46,-24,-84,22,16,3],[-8,-8,-22,18,-42,38,14,3],[14,-12,40,-14,76,26,15,3],[4,-4,10,24,20,38,12,3],[-24,-24,-62,-20,-100,2,10,2.4],[20,-22,58,-24,96,4,10,2.4]],
  /* leaf masses [x,y,r]: the far ones, then the near ones */
  back:[[-118,-194,42],[118,-198,42],[-60,-244,44],[60,-246,42],[0,-252,38],[-134,-168,28],[138,-178,26]],
  front:[[-86,-208,44],[84,-212,44],[-34,-228,46],[34,-232,46],[0,-196,42],[-126,-158,26]],
  swing:[[58,-114],[80,-120]],swingLen:96,hole:[8,-64]};
function rd2_q(L,u){const v=1-u;return[v*v*L[0]+2*v*u*L[2]+u*u*L[4],v*v*L[1]+2*v*u*L[3]+u*u*L[5]]}
/* the outline of a tapering bough along a quadratic curve */
function rd2_tube(L,n){n=n||10;const A=[],B=[];for(let i=0;i<=n;i++){const u=i/n,v=1-u,p=rd2_q(L,u),dx=2*v*(L[2]-L[0])+2*u*(L[4]-L[2]),dy=2*v*(L[3]-L[1])+2*u*(L[5]-L[3]),d=Math.hypot(dx,dy)||1,w=(L[6]+(L[7]-L[6])*u)/2;
    A.push(p[0]-dy/d*w,p[1]+dx/d*w);B.unshift(p[1]-dx/d*w);B.unshift(p[0]+dy/d*w)}return A.concat(B)}
/* where the dead tree's things hang from: [x,y, kind 0 cage 1 hanged man 2 empty noose, length] */
const rd2_HANG=[[...rd2_q(rd2_OAK.limbs[3],.82),0,30],[...rd2_q(rd2_OAK.limbs[4],.72),1,40],[...rd2_q(rd2_OAK.limbs[0],.86),0,24],[...rd2_q(rd2_OAK.limbs[2],.62),2,34],[...rd2_q(rd2_OAK.limbs[0],.42),2,26]];
/* a leaf mass: a cauliflower of round clumps, shaded from the upper left */
function rd2_leafMass(c,m,pal,R){const x=m[0],y=m[1],r=m[2],C=[[x,y,r*.82]];for(let k=0;k<7;k++){const a=Math.PI*(1.0+k/6),rr2=r*(.36+((k*7+3)%5)*.03);C.push([x+Math.cos(a)*r*.64,y+Math.sin(a)*r*.56,rr2])}
  C.push([x-r*.48,y+r*.34,r*.44],[x+r*.46,y+r*.36,r*.42],[x,y+r*.42,r*.4]);
  const path=()=>{c.beginPath();for(const q of C)rd2_el(c,[q[0],q[1],q[2]])};
  path();rd2_s(c,OUT,3.4);rd2_f(c,pal[0]);
  c.save();path();c.clip();
  c.beginPath();for(const q of C)rd2_el(c,[q[0]-q[2]*.16,q[1]-q[2]*.2,q[2]*.8]);rd2_f(c,pal[1]);
  c.beginPath();rd2_el(c,[x+r*.36,y+r*.62,r*1.05,r*.55]);rd2_f(c,pal[3]);
  c.beginPath();for(const q of C.slice(1,6))rd2_el(c,[q[0]-q[2]*.28,q[1]-q[2]*.3,q[2]*.5]);rd2_el(c,[x-r*.3,y-r*.3,r*.42]);rd2_f(c,pal[2]);
  c.beginPath();for(const q of C.slice(1,5))rd2_el(c,[q[0]-q[2]*.4,q[1]-q[2]*.45,q[2]*.22]);rd2_f(c,pal[4]);
  /* leaves: little scallops and flecks */
  c.beginPath();for(let i=0;i<r*.9;i++){const a=R()*TAU,d=Math.sqrt(R())*r*.95,lx=x+Math.cos(a)*d,ly=y+Math.sin(a)*d*.9,s=2+R()*1.6;c.moveTo(lx-s,ly);c.quadraticCurveTo(lx,ly+s*1.1,lx+s,ly)}rd2_s(c,pal[3],1.1);
  const Fk=[];for(let i=0;i<r*.6;i++){const a=Math.PI*(1+R()*.9),d=(.3+R()*.65)*r,lx=x+Math.cos(a)*d*.9-r*.1,ly=y+Math.sin(a)*d*.8-r*.05;Fk.push([lx,ly,1.4+R()*.8,1+R()*.5,R()])}rd2_dots(c,Fk,pal[4]);
  c.restore();return C}
function rd2_oakDraw(c,D,R){const T=D?DTHEMES.vale:THEMES.vale,O=rd2_OAK,old=REMAP;c.save();
  try{
  rd2_bed(c,T,R,D,0,14,120,34,46);
  rd2_raw(()=>{rd2_soft(c,8,6,150,30,D?'#060304':'#16280c',.3);rd2_soft(c,0,8,70,18,D?'#060304':'#16280c',.3)});
  /* rocks the roots climb over */
  const rock=(x,y,w,h,s)=>{const P=[];for(let i=0;i<10;i++){const a=Math.PI+i/9*Math.PI,k=.84+((i*37+s)%9)/36;P.push(x+Math.cos(a)*w*k,y+Math.sin(a)*h*k)}P.push(x+w*.98,y+h*.22,x-w*.98,y+h*.22);
    poly(c,P);fs(c,'#989ca8',OUT,2.2);poly(c,[P[0]+2,P[1]-1,P[2],P[3],P[4],P[5],P[6],P[7],P[8],P[9],x-w*.1,y-h*.25]);rd2_f(c,'#bcc0ca');
    poly(c,[P[12],P[13],P[14],P[15],P[16],P[17],P[18]-1,P[19]+1,x+w*.95,y+h*.2,x+w*.25,y-h*.1]);rd2_f(c,'rgba(30,30,60,.2)');
    rd2_raw(()=>rd2_soft(c,x-w*.2,y-h*.55,w*.5,h*.25,D?'#4a4636':'#5e9a3a',.75))};
  rock(-48,12,26,20,1);rock(-82,28,10,7,2);rock(26,20,13,9,3);rock(94,30,8,6,4);rock(-14,34,7,5,5);
  /* trunk, roots and the low boughs: outlines first so that they grow out of each other */
  const Tk=()=>{c.moveTo(-42,-2);c.bezierCurveTo(-29,-22,-37,-50,-28,-74);c.bezierCurveTo(-21,-94,-36,-112,-30,-132);c.quadraticCurveTo(0,-140,28,-132);c.bezierCurveTo(33,-112,19,-96,26,-74);c.bezierCurveTo(33,-50,25,-24,42,-2);c.quadraticCurveTo(0,10,-42,-2);c.closePath()};
  const RT=O.roots.map(L=>rd2_tube(L)),LB=O.limbs.map(L=>rd2_tube(L)),low=[3,4],wood=D?['#3e3236','#554548','#2a2024']:['#7a5230','#9c6c40','#553621'];
  c.beginPath();Tk();for(const P of RT)rd2_pp(c,P);for(const P of LB)rd2_pp(c,P);rd2_s(c,OUT,6);
  c.beginPath();Tk();rd2_f(c,wood[0]);for(const P of RT.concat(LB)){c.beginPath();rd2_pp(c,P);rd2_f(c,wood[0])}
  /* light on the boughs' upper sides, shade on the trunk's right */
  c.beginPath();for(const L of O.roots.concat(O.limbs)){const n=8;for(let i=1;i<n;i++){const u=i/n,p=rd2_q(L,u),w=(L[6]+(L[7]-L[6])*u)/2;i===1?c.moveTo(p[0]-w*.3,p[1]-w*.55):c.lineTo(p[0]-w*.3,p[1]-w*.55)}}rd2_s(c,wood[1],2.2);
  for(const L of O.roots.concat(O.limbs)){c.beginPath();const n=8;for(let i=1;i<n;i++){const u=i/n,p=rd2_q(L,u),w=(L[6]+(L[7]-L[6])*u)/2;i===1?c.moveTo(p[0]+w*.28,p[1]+w*.5):c.lineTo(p[0]+w*.28,p[1]+w*.5)}rd2_s(c,'rgba(30,14,6,.32)',Math.max(1.5,L[6]*.32))}
  c.save();c.beginPath();Tk();c.clip();c.fillStyle=rd2_lg(c,-34,0,34,0,[0,'rgba(255,220,170,.22)',.35,'rgba(255,220,170,0)',.6,'rgba(30,14,6,0)',1,'rgba(30,14,6,.42)']);c.fillRect(-46,-110,92,122);c.globalAlpha=.55;c.fillRect(-46,-122,92,12);c.globalAlpha=.25;c.fillRect(-46,-134,92,12);c.globalAlpha=1;
  {const s=[];for(const x0 of[-32,-22,-12,-2,8,18,28]){let x=x0,y=-2;s.push(x,y);for(let j=0;j<8;j++){x+=Math.sin(j*1.3+x0)*2.2-x0*.012;y-=j===7?6:15.4;s.push(x,y)}}c.beginPath();for(let i=0;i<7;i++){const o=i*18;c.moveTo(s[o],s[o+1]);for(let j=1;j<9;j++)c.lineTo(s[o+j*2],s[o+j*2+1])}rd2_s(c,'rgba(40,20,8,.5)',1.5);
    c.beginPath();for(let i=0;i<7;i++){const o=i*18;c.moveTo(s[o]-2.4,s[o+1]-8);for(let j=1;j<9;j++)c.lineTo(s[o+j*2]-2.4,s[o+j*2+1]-8)}rd2_s(c,'rgba(230,180,120,.22)',1)}
  rd2_raw(()=>{rd2_soft(c,-18,-6,22,10,D?'#3a3a2c':'#4f8a34',.45)});{const M=[];for(let i=0;i<26;i++){const y=-4-R()*R()*40,x=-36+R()*18+(-y)*.1;M.push([x,y,1.2+R()*1.6,1+R()])}rd2_dots(c,M,D?'#4a4836':'#5e9a3a');rd2_dots(c,M.filter((q,i)=>i%2).map(q=>[q[0]-.5,q[1]-.5,q[2]*.5,q[3]*.5]),D?'#5e5a46':'#86c25a')}
  c.restore();c.beginPath();Tk();rd2_s(c,'rgba(43,33,48,.0)',1);
  /* burls and the hollow (an owl looks out; in the dead world, red eyes) */
  rd2_odots(c,[[-27,-92,6,5],[24,-40,5,6],[-30,-30,4,5]],wood[0],1.2);rd2_dots(c,[[-29,-94,3,2.4],[22,-42,2.4,3],[-31,-32,2,2.4]],wood[1]);
  {const h=O.hole;ell(c,h[0],h[1],9,12.5);fs(c,wood[1],OUT,2);ell(c,h[0]+.6,h[1]+1,6,9.4);rd2_f(c,'#1a1210');
    if(!D){rd2_odots(c,[[h[0]-2.4,h[1]-1,2.4],[h[0]+3,h[1]-1,2.4]],'#ffd23a',.6);rd2_dots(c,[[h[0]-2.1,h[1]-.8,1.1],[h[0]+3.3,h[1]-.8,1.1]],'#1a1210');poly(c,[h[0]-.4,h[1]+1.4,h[0]+1.2,h[1]+1.4,h[0]+.4,h[1]+3.2]);fs(c,'#e7a23a',OUT,.6);
      poly(c,[h[0]-5.4,h[1]-4,h[0]-4.6,h[1]-7.6,h[0]-2.6,h[1]-4.4]);rd2_f(c,'#6b4a34');poly(c,[h[0]+6,h[1]-4,h[0]+5.4,h[1]-7.6,h[0]+3.4,h[1]-4.4]);rd2_f(c,'#6b4a34')}
    else rd2_raw(()=>{rd2_eye(c,h[0]-2.2,h[1],1.4);rd2_eye(c,h[0]+3.2,h[1],1.4)})}
  /* the crown (dead: bare black limbs that twist to points) */
  if(!D){const PB=['#2f6e32','#3a8238','#4f9a42','#245a2a','#6ab452'],PF=['#3a8a38','#4ea443','#6cbd52','#2c6a2e','#a2dc74'];
    for(const m of O.back)rd2_leafMass(c,m,PB,R);
    /* the upper boughs seen through the gaps */
    c.beginPath();for(const s of[[-60,-170,-78,-196],[56,-166,74,-190],[-8,-190,-24,-214],[2,-200,18,-222]]){c.moveTo(s[0],s[1]);c.lineTo(s[2],s[3])}rd2_s(c,OUT,5);rd2_s(c,'#6b4526',2.6);
    for(const m of O.front)rd2_leafMass(c,m,PF,R);
    /* a dark underside where the crown hangs over the boughs */
    c.beginPath();for(const m of O.front.concat(O.back))if(m[1]>-215)rd2_el(c,[m[0]+4,m[1]+m[2]*.62,m[2]*.7,m[2]*.16]);rd2_f(c,'rgba(20,50,20,.25)');
    /* acorns, birds on the boughs */
    rd2_odots(c,[[-98,-170,1.8,2.2],[-60,-186,1.8,2.2],[102,-176,1.8,2.2],[40,-196,1.8,2.2],[-12,-170,1.8,2.2]],'#b8823e',.7);
    for(const b of[[-92,-123,1,'#5a84c8'],[114,-141,-1,'#c8603e']]){const x=b[0],y=b[1],d=b[2];c.save();c.translate(x,y);c.scale(d,1);
      poly(c,[-7,-4,-11,-2,-7,-1]);fs(c,'#3d3438',OUT,.9);ell(c,-1,-4.4,6,4);fs(c,b[3],OUT,1.1);ell(c,4,-8,3.4,3.2);fs(c,b[3],OUT,1.1);ell(c,0,-3,3.4,2.2);rd2_f(c,'#f2e6d4');
      poly(c,[6.8,-8.4,9.6,-7.6,6.8,-6.8]);fs(c,'#e7a23a',OUT,.6);rd2_dots(c,[[5,-8.6,.7]],'#1a1210');rd2_segs(c,[-1,-1,-1.6,1,2,-1,2.4,1],'#5a4030',.8);c.restore()}}
  else{const S=[];const twig=(x,y,a,l,w,d)=>{const n=3;let px=x,py=y;for(let i=1;i<=n;i++){const aa=a+(R()-.5)*.5,nx=px+Math.cos(aa)*l/n,ny=py+Math.sin(aa)*l/n;if(Math.abs(nx)>164||ny<-294)return;S.push([px,py,nx,ny,w*(1-.18*i)]);px=nx;py=ny}
      if(d>0){const k=2+(R()<.4?1:0);for(let j=0;j<k;j++)twig(px,py,a+(j-(k-1)/2)*(.55+R()*.3)-.08,l*(.6+R()*.15),w*.62,d-1)}};
    for(const L of O.limbs){const e=rd2_q(L,1),p=rd2_q(L,.92),a=Math.atan2(e[1]-p[1],e[0]-p[0]);twig(e[0],e[1],a-.1,34,L[7],2);twig(e[0],e[1],a-.9,26,L[7]*.8,1);const m=rd2_q(L,.5);twig(m[0],m[1],a-1.1,30,L[6]*.32,2)}
    twig(-2,-122,-1.9,40,7,2);twig(6,-124,-1.2,38,6,2);
    const ws=[...new Set(S.map(s=>Math.round(s[4]*2)/2))].sort((a,b)=>b-a);
    for(const w of ws){c.beginPath();for(const s of S)if(Math.round(s[4]*2)/2===w){c.moveTo(s[0],s[1]);c.lineTo(s[2],s[3])}rd2_s(c,OUT,Math.max(1,w)+2.4)}
    for(const w of ws){c.beginPath();for(const s of S)if(Math.round(s[4]*2)/2===w){c.moveTo(s[0],s[1]);c.lineTo(s[2],s[3])}rd2_s(c,'#3e3236',Math.max(.8,w))}
    c.beginPath();for(const L of O.limbs){const n=8;for(let i=1;i<n;i++){const u=i/n,p=rd2_q(L,u),w=(L[6]+(L[7]-L[6])*u)/2;i===1?c.moveTo(p[0]-w*.3,p[1]-w*.55):c.lineTo(p[0]-w*.3,p[1]-w*.55)}}rd2_s(c,'#5a4a4e',1.6);
    /* where the ropes and chains are tied */
    rd2_raw(()=>{for(const h of rd2_HANG){if(h[2]===0){ell(c,h[0],h[1]+1,3,2);c.fillStyle='#5a5560';c.fill()}else{ell(c,h[0],h[1]+1,3.4,2.2);c.fillStyle='#8a7a5a';c.fill();c.strokeStyle=OUT;c.lineWidth=.8;c.stroke()}}
      rd2_crow(c,-60,-178,1,1);rd2_crow(c,24,-242,.9,-1);rd2_crow(c,108,-200,1,-1);rd2_crow(c,-134,-214,.9,1);rd2_crow(c,40,-152,1,1);
      /* bones and a dark stain below the hanged */
      const hm=rd2_HANG[1];c.fillStyle='rgba(110,8,12,.6)';ell(c,hm[0]+2,26,18,5);c.fill();c.fillStyle='rgba(60,4,8,.5)';ell(c,hm[0]+4,27,9,2.6);c.fill();
      drawSkull(c,hm[0]-8,22,.55);drawSkull(c,64,30,.5);drawSkull(c,-26,40,.45);c.lineCap='round';for(const q of[[hm[0]+4,30,hm[0]+16,28],[50,38,62,40],[100,24,110,20],[-60,36,-50,40]]){line(c,q[0],q[1],q[2],q[3],OUT,3.6);line(c,q[0],q[1],q[2],q[3],BONE,1.8)}})}
  /* mushrooms and the swing's worn patch (living); rubble of bones (dead) */
  if(!D){rd2_raw(()=>{rd2_soft(c,69,10,22,6,'#7a5c34',.5)});
    for(const q of[[-30,24,1],[-24,28,.75],[40,28,.8],[-62,4,.7]]){const x=q[0],y=q[1],s=q[2];rr(c,x-1.8*s,y-7*s,3.6*s,7*s,1.5);fs(c,'#efe6d2',OUT,1.1);c.beginPath();c.moveTo(x-6*s,y-6*s);c.quadraticCurveTo(x-5*s,y-13*s,x,y-13*s);c.quadraticCurveTo(x+5*s,y-13*s,x+6*s,y-6*s);c.closePath();fs(c,'#c8443a',OUT,1.2);rd2_dots(c,[[x-2*s,y-10*s,1.2*s,1],[x+2*s,y-11*s,1*s,.8]],'#fff')}}
  }finally{REMAP=old;c.restore()}}
function rd2_oakLive(c,t,D,q){const ph=+(q&&q.ph)||0,T=t+ph,O=rd2_OAK;c.save();c.lineCap='round';c.lineJoin='round';
  if(!D){/* the swing */const a=Math.sin(T*1.3)*.07,s0=O.swing[0],s1=O.swing[1],L=O.swingLen,e0=[s0[0]+Math.sin(a)*L,s0[1]+Math.cos(a)*L],e1=[s1[0]+Math.sin(a)*(L-6),s1[1]+Math.cos(a)*(L-6)];
    c.beginPath();c.moveTo(s0[0],s0[1]);c.lineTo(e0[0],e0[1]);c.moveTo(s1[0],s1[1]);c.lineTo(e1[0],e1[1]);c.strokeStyle=OUT;c.lineWidth=3;c.stroke();c.strokeStyle='#d9c08a';c.lineWidth=1.4;c.stroke();
    c.beginPath();c.moveTo(e0[0]-4,e0[1]);c.lineTo(e1[0]+4,e1[1]);c.lineTo(e1[0]+4,e1[1]+4);c.lineTo(e0[0]-4,e0[1]+4);c.closePath();c.fillStyle='#a8733f';c.fill();c.strokeStyle=OUT;c.lineWidth=1.6;c.stroke();
    c.beginPath();c.moveTo(e0[0]-3,e0[1]+1.2);c.lineTo(e1[0]+3,e1[1]+1.2);c.strokeStyle='rgba(255,220,170,.5)';c.lineWidth=1;c.stroke();
    /* a robin hops about the roots and pecks */
    const cyc=T*.5,k=Math.floor(cyc),u=cyc-k,hop=u<.25?Math.sin(u/.25*Math.PI)*6:0,X=[-8,14,30,4],x0=X[k%4],x1=X[(k+1)%4],bx=u<.25?x0+(x1-x0)*u/.25:x1,dir=x1>=x0?1:-1,peck=u>.4&&u<.9?Math.max(0,Math.sin((u-.4)*TAU*3)):0,by=42-hop;
    c.save();c.translate(bx,by);c.scale(dir,1);c.beginPath();c.moveTo(-6,-4);c.lineTo(-10,-2);c.lineTo(-6,-1);c.closePath();c.fillStyle='#4a3a30';c.fill();c.strokeStyle=OUT;c.lineWidth=.9;c.stroke();
    c.beginPath();c.ellipse(-1,-4.4,5.4,3.8,0,0,TAU);c.fillStyle='#7a5a40';c.fill();c.stroke();c.beginPath();c.ellipse(3.2,-7.4+peck*3,3,2.8,0,0,TAU);c.fillStyle='#7a5a40';c.fill();c.stroke();
    c.beginPath();c.ellipse(1.6,-3.6,2.8,2.2,0,0,TAU);c.fillStyle='#e8642e';c.fill();c.beginPath();c.moveTo(5.8,-7.8+peck*3);c.lineTo(8.4,-7+peck*3.4);c.lineTo(5.8,-6.6+peck*3);c.closePath();c.fillStyle='#e7a23a';c.fill();
    c.fillStyle='#1a1210';c.fillRect(3.6,-8.6+peck*3,1.1,1.1);c.beginPath();c.moveTo(-1,-1);c.lineTo(-1.4,1+hop*.05);c.moveTo(1.4,-1);c.lineTo(1.8,1);c.strokeStyle='#5a4030';c.lineWidth=.8;c.stroke();c.restore();
    /* leaves catching the light as the wind moves them */
    c.beginPath();for(let i=0;i<10;i++){const m=O.front[i%O.front.length],a=Math.PI*(1.1+((i*.37)%.7)),d=m[2]*(.55+(i%3)*.12),w=Math.sin(T*1.7+i*1.9);rd2_el(c,[m[0]+Math.cos(a)*d+w*1.2,m[1]+Math.sin(a)*d*.8+Math.cos(T*1.3+i)*.8,2.4+w*.6,1.6])}
    c.fillStyle=`rgba(190,240,140,${.35+.15*Math.sin(T*.9)})`;c.fill()}
  else{/* cages and nooses swing on their chains and ropes */
    for(let i=0;i<rd2_HANG.length;i++){const h=rd2_HANG[i],a=Math.sin(T*(.9+i*.13)+i*1.7)*(h[2]===1?.05:.08),L=h[3],ex=h[0]+Math.sin(a)*L,ey=h[1]+Math.cos(a)*L;
      c.beginPath();c.moveTo(h[0],h[1]);c.lineTo(ex,ey);c.strokeStyle=OUT;c.lineWidth=h[2]?2.8:3.2;c.stroke();c.strokeStyle=h[2]?'#8a7a5a':'#6a6670';c.lineWidth=h[2]?1.3:1.5;if(!h[2])c.setLineDash([2.4,1.6]);c.stroke();c.setLineDash([]);
      c.save();c.translate(ex,ey);c.rotate(-a);
      if(h[2]===0){const w=h[3]>26?11:9,hh=h[3]>26?26:20;c.beginPath();c.moveTo(-w*.4,0);c.lineTo(w*.4,0);c.lineTo(w,6);c.lineTo(w,hh);c.lineTo(-w,hh);c.lineTo(-w,6);c.closePath();c.fillStyle='rgba(20,12,14,.35)';c.fill();
        if(h[3]>26){c.save();c.translate(0,11);c.scale(.5,.5);drawSkull(c,0,0,1);c.restore();c.beginPath();c.moveTo(-3,16);c.lineTo(-4,hh-2);c.moveTo(3,16);c.lineTo(4,hh-2);c.moveTo(-5,19);c.lineTo(5,19);c.moveTo(-5,22);c.lineTo(5,22);c.strokeStyle='#e6dfc8';c.lineWidth=1.3;c.stroke()}
        c.beginPath();c.moveTo(-w*.4,0);c.lineTo(w*.4,0);c.lineTo(w,6);c.lineTo(w,hh);c.lineTo(-w,hh);c.lineTo(-w,6);c.closePath();for(const x of[-w*.5,0,w*.5]){c.moveTo(x*.5,0);c.lineTo(x,6);c.lineTo(x,hh)}c.moveTo(-w,hh*.55);c.lineTo(w,hh*.55);
        c.strokeStyle=OUT;c.lineWidth=3;c.stroke();c.strokeStyle='#6a6670';c.lineWidth=1.4;c.stroke();c.beginPath();c.moveTo(-1.6,-1);c.lineTo(1.6,-1);c.lineTo(0,-3);c.closePath();c.fillStyle='#6a6670';c.fill()}
      else if(h[2]===1){/* the hanged man */c.beginPath();c.ellipse(0,1,2.6,1.6,0,0,TAU);c.strokeStyle='#8a7a5a';c.lineWidth=1.3;c.stroke();
        c.beginPath();c.ellipse(.6,5,4.4,4.8,.15,0,TAU);c.fillStyle=ROT;c.fill();c.strokeStyle=OUT;c.lineWidth=1.3;c.stroke();c.fillStyle='#1b0b0e';c.beginPath();c.ellipse(-.8,4.6,1,1.2,0,0,TAU);c.ellipse(2.2,4.4,1,1.2,0,0,TAU);c.fill();
        c.beginPath();c.moveTo(-3.4,8.6);c.lineTo(3.8,8.6);c.lineTo(4.4,22);c.lineTo(-3.8,22);c.closePath();c.fillStyle=RAG;c.fill();c.stroke();
        c.beginPath();c.moveTo(-3,10);c.lineTo(-5.4,20);c.moveTo(3.4,10);c.lineTo(5.6,20);c.moveTo(-1.6,22);c.lineTo(-2.2,33);c.moveTo(1.8,22);c.lineTo(2.4,32);c.strokeStyle=OUT;c.lineWidth=3.4;c.stroke();c.strokeStyle=ROT2;c.lineWidth=1.8;c.stroke();
        c.beginPath();c.moveTo(-2.2,33);c.lineTo(-2.2,37);c.strokeStyle='#9c0f14';c.lineWidth=1.1;c.stroke()}
      else{c.beginPath();c.ellipse(0,4,3.4,4.4,0,0,TAU);c.strokeStyle=OUT;c.lineWidth=2.8;c.stroke();c.strokeStyle='#8a7a5a';c.lineWidth=1.3;c.stroke()}
      c.restore()}
    const F=[];for(let i=0;i<3;i++){const a=T*.45+i*2.1,r=110+i*16;F.push([Math.cos(a)*r,-250+Math.sin(a)*r*.25,.9,(T*1.5+i*.31)%1,Math.sin(a)<0?1:-1])}rd2_flyers(c,F)}
  c.restore()}
SCENE_ART.bigoak={box:[-170,-300,170,50],foot:[70,32],
  draw(c,D,R){rd2_oakDraw(c,!!D,R||rng(14))},
  live(c,t,D,q){rd2_oakLive(c,t,!!D,q)}};

/* ---------------- ash: the Ashen Caldera ---------------- */
/* ================= the Ashen Caldera's set pieces =================
   Big landmarks for the volcanic road, drawn in code like DEC/SIDE_DEC (origin = the middle of the base on the ground, up is -y):
   SCENE_ART.volcano   a smoking secondary cone: fluted flanks, lava channels, a glowing crater lip, steam vents, cooled black rivers at its foot
   SCENE_ART.lavafall  a basalt cliff with molten rock pouring over its lip into a glowing pool that runs off as a crusting stream
   SCENE_ART.forge     a ruined dwarven forge cut into an outcrop: a carved bearded face whose mouth is the furnace, anvil, bellows, slag, chains
   SCENE_ART.shards    a cluster of giant obsidian shards, glossy purple-blue, magma cracks at the base
   SCENE_ART.columns   a basalt causeway: hexagonal columns at many heights, ash on their tops, steam in the joints
   Every piece has its dead-world look (D): blood for lava, bone-white ash, red smoke and embers, skulls, bones, cages.
   Only SCENE_ART is public; every helper here starts with rd5_. Nothing runs at load except definitions. */
var SCENE_ART=window.SCENE_ART||(window.SCENE_ART={});

/* ---------- palettes: living and dead ---------- */
function rd5_pal(D){return D?{dead:1,
    rk:['#110b0e','#1b1418','#271d22','#34282e','#45373d','#5a4a50'],
    ob:['#0d080b','#170f14','#21161c','#2e2028'],obh:'rgba(236,206,196,.42)',obb:'rgba(214,64,64,.4)',
    cr:['#0f0709','#1b0c0f','#2a1618','#3d2225'],
    lv:['#3a0508','#5c0a10','#8e0f14','#b3181d','#d42a2a','#ff7a68'],lr:'220,30,30',lr2:'255,96,80',
    ash:['#8f8774','#c2baa2','#e6dfc8'],smoke:'74,20,22',smoke2:'128,44,42',
    sul:['#3e4636','#56614a','#7d8a6a'],gr:['#2a2228','#17121a','#352a32','#40343c','#221a22'],
    met:['#2c2428','#45393e','#6a5c60'],wood:['#2a1c18','#3d2a22','#54392c'],ember:['#ff4a3a','#ff9a8a']}
  :{rk:['#19131d','#231c28','#2e2634','#3b3242','#4b4152','#665a6a'],
    ob:['#14101b','#1f1828','#2a2136','#3a2f4a'],obh:'rgba(214,192,255,.6)',obb:'rgba(120,150,255,.45)',
    cr:['#17101a','#231920','#33252d','#46363f'],
    lv:['#7a1d08','#b8380f','#e2551c','#ff8a2a','#ffb23a','#ffe9a6'],lr:'255,120,40',lr2:'255,200,90',
    ash:['#6f6774','#968e99','#b3abb6'],smoke:'60,53,64',smoke2:'110,102,112',
    sul:['#9c8424','#d2b83e','#f1e07c'],gr:['#4d4553','#352e3b','#5d5463','#6b6070','#463e4c'],
    met:['#2f2c38','#4c4a5a','#7d7b8e'],wood:['#3c2a20','#5a3e2c','#7a573c'],ember:['#ff9a3c','#ffe08a']}}

/* ---------- small tools ---------- */
function rd5_h(i){const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function rd5_bz(a,b,d,e,t){const u=1-t;return u*u*u*a+3*u*u*t*b+3*u*t*t*d+t*t*t*e}
/* a smooth path through points (closed, or open when open is true) */
function rd5_sm(c,p,open){const n=p.length>>1;c.beginPath();
  if(open){c.moveTo(p[0],p[1]);for(let i=1;i<n-1;i++)c.quadraticCurveTo(p[2*i],p[2*i+1],(p[2*i]+p[2*i+2])/2,(p[2*i+1]+p[2*i+3])/2);c.lineTo(p[2*n-2],p[2*n-1]);return}
  const mx=i=>(p[2*(i%n)]+p[2*((i+1)%n)])/2,my=i=>(p[2*(i%n)+1]+p[2*((i+1)%n)+1])/2;
  c.moveTo(mx(n-1),my(n-1));for(let i=0;i<n;i++)c.quadraticCurveTo(p[2*i],p[2*i+1],mx(i),my(i));c.closePath()}
/* a band of changing width along a centre line, as a polygon */
function rd5_ribbon(p,w0,w1){const n=p.length>>1,L=[],Q=[];
  for(let i=0;i<n;i++){const a=Math.max(0,i-1),b=Math.min(n-1,i+1);let tx=p[2*b]-p[2*a],ty=p[2*b+1]-p[2*a+1];const l=Math.hypot(tx,ty)||1;tx/=l;ty/=l;
    const w=(w0+(w1-w0)*i/(n-1))/2;L.push(p[2*i]-ty*w,p[2*i+1]+tx*w);Q.unshift(p[2*i]+ty*w,p[2*i+1]-tx*w)}
  return L.concat(Q)}
/* the same with a width per point (ws), times mul plus add */
function rd5_ribw(p,ws,mul,add){const n=p.length>>1,L=[],Q=[];
  for(let i=0;i<n;i++){const a=Math.max(0,i-1),b=Math.min(n-1,i+1);let tx=p[2*b]-p[2*a],ty=p[2*b+1]-p[2*a+1];const l=Math.hypot(tx,ty)||1;tx/=l;ty/=l;
    const w=(ws[i]*mul+add)/2;L.push(p[2*i]-ty*w,p[2*i+1]+tx*w);Q.unshift(p[2*i]+ty*w,p[2*i+1]-tx*w)}
  return L.concat(Q)}
function rd5_line(c,p){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])}
function rd5_st(c,col,lw){c.strokeStyle=col;c.lineWidth=lw;c.stroke()}
function rd5_fl(c,col){c.fillStyle=col;c.fill()}
/* a soft round shadow */
function rd5_soft(c,x,y,rx,ry,a,rgb){rgb=rgb||'14,9,18';c.save();c.translate(x,y);c.scale(1,ry/rx);const g=c.createRadialGradient(0,0,0,0,0,rx);
  g.addColorStop(0,`rgba(${rgb},${a})`);g.addColorStop(.55,`rgba(${rgb},${a*.7})`);g.addColorStop(1,`rgba(${rgb},0)`);c.fillStyle=g;c.beginPath();c.arc(0,0,rx,0,TAU);c.fill();c.restore()}
/* never let a REMAP from outside recolour these pictures, and leave the context as it was */
function rd5_guard(c,f){const m=REMAP;REMAP=null;c.save();try{f()}finally{c.restore();REMAP=m}}
/* a pebble: an uneven stone with a lit top */
function rd5_peb(c,R,x,y,s,col,hi,lw){const n=5+(R()*3|0),p=[];for(let i=0;i<n;i++){const a=i/n*TAU+R()*.6,r=s*(.72+R()*.4);p.push(x+Math.cos(a)*r,y+Math.sin(a)*r*.66)}
  poly(c,p);fs(c,col,OUT,lw||1.3);c.fillStyle=hi;ell(c,x-s*.22,y-s*.26,s*.46,s*.2);c.fill()}
/* pebbles in an elliptical band, back ones first; keep(x,y) can refuse a place */
function rd5_scree(c,R,P,cx,cy,rx,ry,n,s0,s1,inner,keep){const L=[];
  for(let i=0;i<n;i++){const a=R()*TAU,q=inner+(1-inner)*Math.sqrt(R()),x=cx+Math.cos(a)*rx*q,y=cy+Math.sin(a)*ry*q;if(keep&&!keep(x,y))continue;L.push([x,y,s0+(s1-s0)*R()*R()])}
  L.sort((a,b)=>a[1]-b[1]);
  for(const q of L){c.fillStyle='rgba(12,8,16,.32)';ell(c,q[0]+q[2]*.25,q[1]+q[2]*.4,q[2]*1.1,q[2]*.45);c.fill();
    const k=R();rd5_peb(c,R,q[0],q[1],q[2],k<.3?P.rk[2]:k<.75?P.rk[3]:P.rk[4],k<.3?P.rk[3]:k<.75?P.rk[4]:P.rk[5],q[2]>5?1.6:1.1)}}
/* ash and dust lying against a base so it sits in the ground */
function rd5_drift(c,R,P,list){for(const d of list){const x=d[0],y=d[1],rx=d[2],ry=d[3];
    c.beginPath();c.moveTo(x-rx,y+ry*.35);c.quadraticCurveTo(x-rx*.6,y-ry*.9,x,y-ry);c.quadraticCurveTo(x+rx*.6,y-ry*.9,x+rx,y+ry*.35);c.quadraticCurveTo(x,y+ry*.8,x-rx,y+ry*.35);c.closePath();
    c.fillStyle=P.gr[4];c.fill();
    c.beginPath();c.moveTo(x-rx*.8,y-ry*.05);c.quadraticCurveTo(x-rx*.45,y-ry*.85,x+rx*.15,y-ry*.88);c.strokeStyle=P.gr[3];c.lineWidth=1.6;c.stroke();
    c.fillStyle=P.ash[1];for(let i=0;i<3;i++){ell(c,x+(R()-.5)*rx*1.2,y-ry*.3+(R()-.2)*ry*.6,1+R()*1.2,.7+R()*.6);c.fill()}}}
/* ash speckles over a region */
function rd5_speck(c,R,P,cx,cy,rx,ry,n){for(let i=0;i<n;i++){const a=R()*TAU,q=Math.sqrt(R()),x=cx+Math.cos(a)*rx*q,y=cy+Math.sin(a)*ry*q;
    c.fillStyle=R()<.6?'rgba(16,10,20,.45)':P.ash[2];ell(c,x,y,1+R()*2,.7+R()*1.2);c.fill()}}
/* a glowing crack in the ground: a dark slit with fire in it; returns its points */
function rd5_crack(c,R,P,x,y,len,ang,lw,squash){const pts=[x,y];let a=ang,px=x,py=y;const n=4+(R()*3|0);
  for(let i=0;i<n;i++){a+=(R()-.5)*1.1;px+=Math.cos(a)*len/n;py+=Math.sin(a)*len/n*(squash||.6);pts.push(px,py)}
  c.lineCap='round';c.lineJoin='round';rd5_line(c,pts);rd5_st(c,'rgba(10,4,8,.7)',lw*2.4);rd5_st(c,P.lv[2],lw*1.2);rd5_st(c,P.lv[4],lw*.6);return pts}
/* a chunky boulder with a lit top and a shaded side */
function rd5_boulder(c,R,P,x,y,s,lw,dk){const j=()=>(R()-.5)*s*.16;
  const p=[x-s+j(),y+j(),x-s*.86+j(),y-s*.5+j(),x-s*.42+j(),y-s*.88+j(),x+s*.28+j(),y-s*.84+j(),x+s*.86+j(),y-s*.42+j(),x+s+j(),y+j(),x+s*.45,y+s*.24,x-s*.5,y+s*.22];
  poly(c,p);fs(c,P.rk[dk?2:3],OUT,lw||2);
  poly(c,[p[2],p[3],p[4],p[5],p[6],p[7],x+s*.12,y-s*.46,x-s*.46,y-s*.3]);rd5_fl(c,P.rk[dk?3:4]);
  poly(c,[x+s*.12,y-s*.46,p[6],p[7],p[8],p[9],p[10],p[11],p[12],p[13],x+s*.1,y+s*.1]);rd5_fl(c,'rgba(10,6,16,.32)');
  c.beginPath();c.moveTo(p[4]+s*.1,p[5]+s*.12);c.lineTo(x-s*.18,y-s*.48);c.lineTo(x-s*.36,y-s*.32);rd5_st(c,P.rk[5],1.1);
  c.beginPath();c.moveTo(x+s*.12,y-s*.46);c.lineTo(x+s*.1,y+s*.1);rd5_st(c,'rgba(10,6,16,.35)',1.2)}
/* a few obsidian splinters at a foot */
function rd5_obs(c,P,x,y,s,flip){c.save();c.translate(x,y);c.scale(flip?-s:s,s);
  poly(c,[-14,0,-9,-26,-3,-14,-1,0]);fs(c,P.ob[1],OUT,1.8/s);poly(c,[-3,0,3,-40,11,-14,10,0]);fs(c,P.ob[3],OUT,1.8/s);poly(c,[6,0,13,-18,18,0]);fs(c,P.ob[0],OUT,1.8/s);
  c.fillStyle=P.obh;poly(c,[1,-5,3,-35,5,-14]);c.fill();poly(c,[-10,-5,-9,-21,-7,-10]);c.fill();c.fillStyle=P.obb;poly(c,[8,-14,3,-35,10,-15]);c.fill();c.restore()}
/* a charred tree (living) or a dead snag with a hanging skull (dead) */
function rd5_char(c,P,D,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.lineCap='round';const W=1/s;
  const br=(a,b,x1,y1,w)=>{line(c,a,b,x1,y1,OUT,w+2.6*W);line(c,a,b,x1,y1,D?'#231a1e':'#2a2228',w)};
  br(0,0,2,-28,5.5);br(2,-28,-9,-44,3);br(2,-28,12,-41,3);br(1,-16,-11,-25,2.4);br(12,-41,16,-50,2);br(-9,-44,-8,-53,2);br(-11,-25,-15,-31,1.6);
  if(D){line(c,13,-40,13,-30,'#b89360',1);drawSkull(c,13,-26,.42);c.fillStyle='rgba(120,10,14,.55)';ell(c,0,1,9,2.6);c.fill()}
  else{glow(c,1,-8,8,'255,130,40',.55);c.fillStyle='#ff9a3c';ell(c,1,-8,1.6,3);c.fill();c.fillStyle='#ffd27a';ell(c,1,-8.5,.7,1.4);c.fill()}
  c.restore()}
/* a long bone with knobs */
function rd5_bone(c,x,y,len,a,col,w){w=w||2.6;const dx=Math.cos(a)*len/2,dy=Math.sin(a)*len/2;c.lineCap='round';
  line(c,x-dx,y-dy,x+dx,y+dy,OUT,w+2.2);for(const s of[-1,1]){c.fillStyle=OUT;ell(c,x+s*dx,y+s*dy,w*.95+1,w*.95+1);c.fill()}
  line(c,x-dx,y-dy,x+dx,y+dy,col,w);c.fillStyle=col;for(const s of[-1,1]){ell(c,x+s*dx-dy*.12,y+s*dy+dx*.12,w*.7,w*.7);c.fill();ell(c,x+s*dx+dy*.12,y+s*dy-dx*.12,w*.7,w*.7);c.fill()}}
/* a ribcage half sunk in the ground */
function rd5_ribs(c,x,y,s,flip){c.save();c.translate(x,y);c.scale(flip?-s:s,s);c.fillStyle='rgba(110,10,14,.45)';ell(c,0,3,26,5);c.fill();c.lineCap='round';
  for(let i=0;i<5;i++){const xx=-20+i*9,hh=24-Math.abs(i-2)*4;for(const sd of[-1,1]){c.beginPath();c.moveTo(xx,1);c.quadraticCurveTo(xx+sd*2,-hh,xx+sd*8+2,-hh-3);c.strokeStyle=OUT;c.lineWidth=5.4/s;c.stroke();c.strokeStyle=i%2?BONE2:BONE;c.lineWidth=3.2/s;c.stroke()}}
  line(c,-24,0,24,-2,OUT,6/s);line(c,-24,0,24,-2,BONE,3.8/s);drawSkull(c,30,-7,1.1);c.restore()}
/* a puff of smoke or steam (used in live) */
function rd5_puff(c,x,y,r,rgb,a){c.fillStyle=`rgba(${rgb},${a})`;ell(c,x,y,r,r*.82);c.fill()}


/* ================= 1. the volcano ================= */
/* its surface: u -1..1 across the front (left edge to right edge), s 0..1 from the crater lip down to the foot */
function rd5_vT(u){u=clamp(u,-1,1);return[66*u,-240+16.5*Math.sqrt(1-u*u)]}
function rd5_vB(u){const v=clamp(u,-1,1);return[274*u,16+22*Math.sqrt(1-v*v)]}
function rd5_vpt(u,s){const T=rd5_vT(u),B=rd5_vB(u),dx=B[0]-T[0],dy=B[1]-T[1];
  return[rd5_bz(T[0],T[0]+.223*dx,T[0]+.65*dx,B[0],s),rd5_bz(T[1],T[1]+.406*dy,T[1]+.93*dy,B[1],s)]}
let rd5_VS=null,rd5_VC=null;
/* the outline: a lumpy left flank, a jagged back rim, a right flank with a shoulder (a little vent of its own), the curved foot */
function rd5_vsil(){if(rd5_VS)return rd5_VS;const R=rng(51),p=[];
  for(let i=0;i<=16;i++){const s=1-i/16,q=rd5_vpt(-1,s),j=i>0&&i<16?R()*7:0,b=s>.62&&s<.86?Math.sin((s-.62)/.24*Math.PI)*9:0;p.push(q[0]-j-b-Math.sin(s*Math.PI)*6,q[1]-j*.3)}
  for(let i=1;i<12;i++){const a=Math.PI+i/12*Math.PI,r=1+(i%2?.05:-.02)+R()*.04;p.push(Math.cos(a)*66*r,-241.5+Math.sin(a)*17.5*r-(i%2?3+R()*4:0))}
  for(let i=0;i<=16;i++){const s=i/16,q=rd5_vpt(1,s),b=s>.36&&s<.72?Math.sin((s-.36)/.36*Math.PI)*24:0,j=i>0&&i<16?R()*6:0;p.push(q[0]+j+b+Math.sin(s*Math.PI)*5,q[1]-b*.55)}
  for(let i=1;i<12;i++){const q=rd5_vB(1-i/6);p.push(q[0],q[1]+(R()-.5)*3)}
  return rd5_VS=p}
/* the lava channels: centre line p, width ws, hot (still running) or not */
function rd5_vchan(){if(rd5_VC)return rd5_VC;const out=[];
  const mk=(u0,u1,s0,s1,w0,w1,ph,amp,hot)=>{const p=[],ws=[],n=24,at=f=>[u0+(u1-u0)*f+amp*Math.sin(f*7.5+ph)*Math.min(1,f*3),s0+(s1-s0)*f];
    for(let i=0;i<=n;i++){const f=i/n,[u,s]=at(f);let q;
      if(s>1){const q1=rd5_vpt(u,1),q0=rd5_vpt(u,.96);q=[q1[0]+(q1[0]-q0[0])*(s-1)*25,q1[1]+(q1[1]-q0[1])*(s-1)*25]}else q=rd5_vpt(u,s);
      p.push(q[0],q[1]);ws.push(w0+(w1-w0)*Math.pow(f,1.4)+(w0+w1)*.13*Math.sin(f*13+ph*2)*f)}
    const o={p,ws,hot,at};out.push(o);return o};
  const A=mk(-.1,-.5,.03,1.08,7,26,1.3,.09,1),fa=A.at(.42);
  mk(fa[0],-.13,fa[1],1.05,9,15,2.8,.05,1);
  mk(.24,.45,.03,1.06,6,20,2.1,.08,1);
  mk(.6,.74,.09,.6,5,9,3.1,.04,0);
  mk(.06,.0,.07,.36,4,7,.6,.03,0);
  return rd5_VC=out}
/* a crag sticking out of a slope: lit top, shaded right, cracks */
function rd5_crag(c,R,P,x,y,w,h,dk){const j=()=>(R()-.5)*w*.14;
  const T=[x-w,y,x-w*.88+j(),y-h*.55,x-w*.55+j(),y-h*.82,x-w*.18+j(),y-h,x+w*.26+j(),y-h*.86,x+w*.62+j(),y-h*.6,x+w*.95,y-h*.22,x+w,y];
  poly(c,T.concat([x+w*.5,y+h*.14,x-w*.5,y+h*.12]));fs(c,P.rk[dk?2:3],OUT,2);
  poly(c,[T[2],T[3],T[4],T[5],T[6],T[7],T[8],T[9],T[10],T[11],T[10]-w*.06,T[11]+h*.2,T[8],T[9]+h*.24,T[6]+w*.04,T[7]+h*.28,T[4]+w*.1,T[5]+h*.24,T[2]+w*.1,T[3]+h*.16]);rd5_fl(c,P.rk[dk?3:5]);
  poly(c,[x+w*.2,y-h*.62,T[10]-w*.06,T[11]+h*.2,T[12],T[13],T[14],T[15],x+w*.5,y+h*.14,x+w*.18,y+h*.12]);rd5_fl(c,'rgba(10,6,16,.36)');
  for(let i=0;i<3;i++){const xx=x-w*.62+i*w*.46+j();line(c,xx,y-h*.58+j()*.5,xx+j()*.4,y-h*.06,'rgba(10,6,16,.5)',1.3)}
  line(c,T[4]+w*.06,T[5]+h*.06,T[6]+w*.02,T[7]+h*.08,P.rk[5],1.2)}

function rd5_volcano(c,D,R){const P=rd5_pal(D);c.lineJoin='round';c.lineCap='round';
  /* scorched ground and the cone's shadow */
  rd5_soft(c,8,20,284,46,.55);
  rd5_soft(c,0,26,240,34,.35,D?'40,4,8':'20,10,14');
  /* the cone */
  const S=rd5_vsil();rd5_sm(c,S);fs(c,P.rk[2],null);
  c.save();rd5_sm(c,S);c.clip();
  const N=10,us=[];for(let k=0;k<=2*N;k++)us.push(-1.16+2.32*k/(2*N)+(k>0&&k<2*N?(R()-.5)*.07:0));
  for(let k=0;k<2*N;k++){const ua=us[k],ub=us[k+1],um=(ua+ub)/2,b=.56-.5*um+(k%2?-.09:.07),col=P.rk[clamp(Math.round(1+b*4),1,5)];
    const p=[];for(let i=0;i<=10;i++){const q=rd5_vpt(ua,i/10);p.push(q[0],q[1])}for(let i=10;i>=0;i--){const q=rd5_vpt(ub,i/10);p.push(q[0],q[1]+(i===10?14:0))}
    poly(c,p);rd5_fl(c,col)}
  /* gullies (dark) and ridge crests (lit) */
  for(let k=1;k<2*N;k++){const p=[];for(let i=1;i<=10;i++){const q=rd5_vpt(us[k]+Math.sin(i*1.3+k)*.014,.07+i*.093);p.push(q[0],q[1])}
    rd5_sm(c,p,true);if(k%2)rd5_st(c,us[k]<.3?'rgba(255,236,220,.12)':'rgba(255,236,220,.05)',1.4);else rd5_st(c,'rgba(12,6,18,.45)',2.2)}
  /* rock texture: little ledges, a dark lip under a lit edge */
  for(let i=0;i<190;i++){const u=-1.05+R()*2.1,s=.1+R()*.88,q=rd5_vpt(u,s),q2=rd5_vpt(u+.04,s);const dx=q2[0]-q[0],dy=q2[1]-q[1],l=Math.hypot(dx,dy)||1,len=3+R()*7*(.4+s);
    const ex=dx/l*len,ey=dy/l*len;c.beginPath();c.moveTo(q[0]-ex,q[1]-ey);c.quadraticCurveTo(q[0],q[1]+2.2,q[0]+ex,q[1]+ey);rd5_st(c,'rgba(10,5,16,.4)',1.5);
    c.beginPath();c.moveTo(q[0]-ex*.8,q[1]-ey*.8-1.9);c.quadraticCurveTo(q[0],q[1]+.1,q[0]+ex*.5,q[1]+ey*.5-1.9);rd5_st(c,u<.25?'rgba(255,236,220,.15)':'rgba(255,236,220,.06)',1.1)}
  /* old flow layers across the flanks, broken by the gullies */
  for(const sy of[.34,.5,.64,.77,.88]){c.beginPath();let pen=false;
    for(let u=-1.12;u<=1.12;u+=.035){const q=rd5_vpt(u,sy+Math.sin(u*9+sy*20)*.014);if(R()<.16){pen=false;continue}pen?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]);pen=true}
    rd5_st(c,'rgba(12,6,18,.32)',2.4);c.translate(0,-2.2);rd5_st(c,'rgba(255,240,230,.07)',1.2);c.translate(0,2.2)}
  /* ash on the upper slopes, running down the gullies */
  {const p=[];for(let u=-1.15;u<=1.151;u+=.115){const q=rd5_vpt(u,0);p.push(q[0],q[1]-6)}
    for(let i=0;i<=22;i++){const u=1.15-i*.1045,dr=i%2?.06+R()*.05:.14+R()*.13,q=rd5_vpt(u,.16+dr);p.push(q[0],q[1])}
    c.globalAlpha=D?.4:.3;rd5_sm(c,p);rd5_fl(c,P.ash[D?1:2]);c.globalAlpha=1;
    c.globalAlpha=D?.3:.2;for(let i=0;i<18;i++){const u=-1+R()*2,s=.22+R()*.3,q=rd5_vpt(u,s),q2=rd5_vpt(u+.015,s+.06+R()*.1);line(c,q[0],q[1],q2[0],q2[1],P.ash[2],1.6+R()*2)}c.globalAlpha=1}
  /* the steep rim wall under the lip, cracked */
  {const p=[];for(let u=-1.1;u<=1.101;u+=.1){const q=rd5_vpt(u,0);p.push(q[0],q[1]-2)}const bot=[];
    for(let u=1.1;u>=-1.101;u-=.1){const q=rd5_vpt(u,.05+R()*.05);bot.push(q[0],q[1])}
    rd5_sm(c,p.concat(bot));rd5_fl(c,D?'rgba(30,10,14,.55)':'rgba(16,10,22,.5)');
    for(let u=-1;u<=1;u+=.09+R()*.05){const a=rd5_vpt(u,.005),b=rd5_vpt(u+.01,.06+R()*.05);line(c,a[0],a[1],b[0],b[1],'rgba(8,4,12,.55)',1.4);
      const a2=rd5_vpt(u-.03,.012);line(c,a2[0],a2[1],a2[0]+(b[0]-a[0])*.6,a2[1]+(b[1]-a[1])*.6,u<.2?'rgba(255,236,220,.16)':'rgba(255,236,220,.05)',1.1)}}
  /* light from the left, shade to the right and at the foot */
  {let g=c.createLinearGradient(-120,0,290,0);g.addColorStop(0,'rgba(10,5,18,0)');g.addColorStop(1,'rgba(10,5,18,.42)');c.fillStyle=g;c.fillRect(-300,-300,600,370);
    g=c.createLinearGradient(0,-50,0,42);g.addColorStop(0,'rgba(10,5,18,0)');g.addColorStop(1,'rgba(10,5,18,.34)');c.fillStyle=g;c.fillRect(-300,-50,600,120);
    g=c.createLinearGradient(-280,0,-140,0);g.addColorStop(0,'rgba(255,236,220,.1)');g.addColorStop(1,'rgba(255,236,220,0)');c.fillStyle=g;c.fillRect(-300,-300,160,370)}
  c.restore();
  rd5_sm(c,S);rd5_st(c,OUT,4);
  /* crags on the flanks */
  for(const q of[[-.78,.58,26,24,0],[-.5,.84,20,16,0],[.62,.8,22,18,1],[.86,.62,18,20,1],[-.32,.46,14,12,0],[.08,.88,16,12,0]]){const p=rd5_vpt(q[0],q[1]);rd5_crag(c,R,P,p[0],p[1],q[2],q[3],q[4])}
  /* steam vents: a dark mouth in a crust of sulphur */
  const vents=[[-.6,.42,1],[.74,.36,.8],[.36,.7,.9]];
  for(const v of vents){const q=rd5_vpt(v[0],v[1]),x=q[0],y=q[1],s=v[2];
    for(const b of[[-7,1,7,3.2],[7,1.4,8,3.4],[0,3,9,3.2],[-2,-2.4,7,2.6]]){c.beginPath();const bx=x+b[0]*s,by=y+b[1]*s,rx=b[2]*s,ry=b[3]*s;
      for(let i=0;i<9;i++){const a=i/9*TAU,r=.8+R()*.3;c.lineTo(bx+Math.cos(a)*rx*r,by+Math.sin(a)*ry*r)}c.closePath();fs(c,P.sul[0],OUT,1.1)}
    c.fillStyle=P.sul[1];for(const b of[[-7,0,4,1.6],[7,.4,4.6,1.7],[-2,-3.2,4.4,1.3],[2,3,4,1.2]]){ell(c,x+b[0]*s,y+b[1]*s,b[2]*s,b[3]*s);c.fill()}
    c.fillStyle=P.sul[2];ell(c,x-8*s,y-.6,1.5*s,.8*s);c.fill();ell(c,x+6*s,y-.4,1.2*s,.6*s);c.fill();
    ell(c,x,y,5.5*s,2.4*s);fs(c,P.cr[0],OUT,1.4);c.fillStyle=D?'rgba(200,40,40,.4)':'rgba(255,170,80,.3)';ell(c,x,y+.6,3*s,1*s);c.fill()}
  /* the shoulder's own little vent */
  {const x=184,y=-90;rd5_crag(c,R,P,x-4,y+10,26,12,1);ell(c,x,y+2,15,4.6);fs(c,P.cr[0],OUT,2);ell(c,x-1,y+3,9,2.4);rd5_fl(c,D?'#5c0a10':'#7a2a10');glow(c,x,y,22,P.lr,.35);
    c.beginPath();c.ellipse(x,y+2,15,4.6,0,.1,Math.PI-.1);rd5_st(c,P.rk[4],2)}
  /* boulders on the lower flanks, kept off the channels */
  const ch=rd5_vchan(),near=(x,y,m)=>{for(const k of ch)for(let i=0;i<k.p.length;i+=2)if(Math.abs(k.p[i]-x)<m&&Math.abs(k.p[i+1]-y)<m*.7)return true;return false};
  {const L=[];for(let i=0;i<60&&L.length<9;i++){const u=-.95+R()*1.9,s=.5+R()*.42,q=rd5_vpt(u,s),sz=7+R()*9*s;if(near(q[0],q[1],sz+16))continue;L.push([q[0],q[1],sz])}
    L.sort((a,b)=>a[1]-b[1]);for(const q of L){c.fillStyle='rgba(10,6,16,.35)';ell(c,q[0]+3,q[1]+2,q[2]*1.1,q[2]*.35);c.fill();rd5_boulder(c,R,P,q[0],q[1],q[2],1.8,q[0]>60)}}
  /* the lava channels: a crusted levee lit by the lava, the lava, its hot core, crust floes on the cooling ends */
  for(const k of ch){const lev=rd5_ribw(k.p,k.ws,1,10);rd5_sm(c,lev);fs(c,P.cr[2],OUT,2.2);
    c.save();rd5_sm(c,lev);c.clip();c.translate(-2.5,-2);rd5_sm(c,rd5_ribw(k.p,k.ws,1,6));rd5_st(c,P.cr[3],2);c.translate(2.5,2);
    rd5_sm(c,rd5_ribw(k.p,k.ws,1,4));rd5_st(c,k.hot?(D?'rgba(200,40,40,.5)':'rgba(255,140,50,.5)'):'rgba(255,120,40,.15)',2.4);c.restore();
    rd5_sm(c,rd5_ribw(k.p,k.ws,1,0));fs(c,k.hot?P.lv[2]:P.lv[1],OUT,1.2);
    rd5_sm(c,rd5_ribw(k.p,k.ws,.5,-1));rd5_fl(c,k.hot?P.lv[4]:P.lv[3]);
    if(k.hot){rd5_sm(c,k.p,true);rd5_st(c,P.lv[5],1.5)}
    for(let i=4;i<k.p.length;i+=6)glow(c,k.p[i],k.p[i+1],k.hot?28:16,P.lr,k.hot?.3:.18);
    const n=k.p.length>>1;for(let i=Math.floor(n*(k.hot?.62:.45));i<n;i+=1){if(R()<.35)continue;const w=k.ws[i]*.3,x=k.p[2*i]+(R()-.5)*w*1.4,y=k.p[2*i+1]+(R()-.5)*w*.6;
      poly(c,[x-w,y,x-w*.4,y-w*.5,x+w*.6,y-w*.42,x+w,y+w*.1,x+w*.2,y+w*.5,x-w*.6,y+w*.4]);fs(c,P.cr[1],OUT,1);c.fillStyle=P.cr[3];ell(c,x-w*.2,y-w*.2,w*.4,w*.14);c.fill()}}
  /* the cooled rivers on the ground below the channel mouths: black ropy crust with a little fire left in it */
  const flows=[[[-146,44,-186,50,-226,54,-262,55,-284,53],32,18],[[128,44,170,50,212,54,250,55,280,53],30,16],[[-42,47,-58,52,-82,56,-106,57],26,14],[[-250,30,-266,37,-276,43],22,12],[[248,26,264,33,276,39],20,11]];
  for(const f of flows){const rb=rd5_ribbon(f[0],f[1],f[2]);rd5_sm(c,rb);fs(c,P.cr[1],OUT,2.4);
    rd5_sm(c,rd5_ribbon(f[0],f[1]*.6,f[2]*.48));rd5_fl(c,P.cr[2]);
    const p=f[0],n=p.length>>1;
    for(let i=1;i<n;i++){const x=p[2*i],y=p[2*i+1],tx=x-p[2*i-2],ty=y-p[2*i-1],l=Math.hypot(tx,ty),ux=tx/l,uy=ty/l,w=(f[1]+(f[2]-f[1])*i/(n-1))*.34;
      for(const k of[-.66,-.33,0]){const cx=x+ux*l*k,cy=y+uy*l*k;c.beginPath();c.moveTo(cx+uy*w,cy-ux*w);c.quadraticCurveTo(cx+ux*w*.6,cy+uy*w*.6,cx-uy*w,cy+ux*w);rd5_st(c,P.cr[3],1.3)}}
    for(let i=0;i<2;i++){const k=1+(R()*(n-2)|0);rd5_crack(c,R,P,p[2*k]+(R()-.5)*10,p[2*k+1]+(R()-.5)*3,12+R()*10,(R()<.5?0:Math.PI)+(R()-.5)*.6,1,.4)}}
  /* where the hot channels reach the ground: a glowing tongue breaking into crust */
  for(const k of ch){if(!k.hot)continue;const n=k.p.length>>1,x=k.p[2*n-2],y=k.p[2*n-1]+2,w=k.ws[n-1]*.75;
    ell(c,x,y,w,w*.36);fs(c,P.lv[2],OUT,1.6);ell(c,x-w*.15,y-w*.04,w*.6,w*.2);rd5_fl(c,P.lv[4]);glow(c,x,y-2,Math.min(w*1.5,66-y),P.lr,.4);
    for(let i=0;i<4;i++){const a=R()*TAU,xx=x+Math.cos(a)*w*.6,yy=y+Math.sin(a)*w*.2,s=w*.18+R()*w*.1;poly(c,[xx-s,yy,xx-s*.3,yy-s*.5,xx+s*.7,yy-s*.3,xx+s,yy+s*.2,xx,yy+s*.5]);fs(c,P.cr[1],OUT,1)}}
  /* the crater: its throat, lava lighting the far wall, the lip */
  ell(c,0,-241.5,64,16);fs(c,P.cr[0],OUT,3);
  c.save();ell(c,0,-241.5,63,15);c.clip();
  {const g=c.createLinearGradient(0,-257,0,-230);g.addColorStop(0,P.cr[0]);g.addColorStop(.5,P.lv[0]);g.addColorStop(1,P.lv[2]);c.fillStyle=g;c.fillRect(-66,-258,132,32)}
  for(let i=0;i<5;i++){c.beginPath();c.ellipse(0,-247+i*2.6,60-i*3,9,0,Math.PI*1.08,Math.PI*1.92);rd5_st(c,'rgba(10,4,8,.35)',1.2)}
  for(let i=0;i<9;i++){const x=-50+i*12+(R()-.5)*5;line(c,x,-254+Math.abs(x)*.08,x+(R()-.5)*4,-244,'rgba(10,4,8,.4)',1.2)}
  ell(c,0,-232,54,8.5);rd5_fl(c,P.lv[3]);ell(c,-5,-233,40,5.5);rd5_fl(c,P.lv[4]);ell(c,-9,-233.6,22,2.8);rd5_fl(c,P.lv[5]);
  for(const q of[[-32,-231,6],[24,-232,8],[40,-230,5],[-14,-229,4]]){poly(c,[q[0]-q[2],q[1],q[0]-q[2]*.3,q[1]-q[2]*.3,q[0]+q[2],q[1]-q[2]*.15,q[0]+q[2]*.4,q[1]+q[2]*.3]);fs(c,P.cr[1],OUT,1)}
  c.restore();
  glow(c,0,-242,56,P.lr,.55);glow(c,-6,-236,40,P.lr2,.45);
  /* the rim: broken teeth of rock round the back (their inner faces lit by the lava), a lit lip along the front with notches where lava spills */
  for(let i=0;i<10;i++){const a=Math.PI*1.06+i/9*Math.PI*.88,x=Math.cos(a)*62,y=-241.5+Math.sin(a)*15,h=4+R()*8,w=5+R()*5;
    poly(c,[x-w,y+2,x-w*.4,y-h,x+w*.1,y-h*.75,x+w*.3,y-h*.85,x+w,y+2]);fs(c,P.rk[3],OUT,1.6);poly(c,[x-w*.4,y-h,x+w*.1,y-h*.75,x+w*.6,y+1,x-w*.1,y+1]);rd5_fl(c,D?'rgba(220,40,40,.2)':'rgba(255,140,60,.34)');
    line(c,x-w*.8,y+1,x-w*.4,y-h+1,P.rk[5],1.1)}
  c.beginPath();c.ellipse(0,-241.5,64,16,0,.05,Math.PI-.05);rd5_st(c,P.rk[5],3.2);
  c.beginPath();c.ellipse(0,-240.5,60,13.5,0,.25,Math.PI-.25);rd5_st(c,D?'rgba(220,50,50,.3)':'rgba(255,150,60,.5)',1.6);
  for(let i=0;i<9;i++){const a=.18+i/8*(Math.PI-.36),x=Math.cos(a)*65,y=-241.5+Math.sin(a)*16.5,w=5+R()*5;if(Math.abs(x+6)<9||Math.abs(x-16)<8)continue;
    poly(c,[x-w,y+1,x-w*.5,y-3-R()*3,x+w*.4,y-2-R()*3,x+w,y+2,x,y+4]);fs(c,P.rk[4],OUT,1.4);c.fillStyle=P.rk[5];ell(c,x-w*.2,y-1.5,w*.45,1.2);c.fill()}
  for(const x of[-6,16]){ell(c,x,-226,6,2.6);rd5_fl(c,P.lv[4]);glow(c,x,-226,16,P.lr2,.5)}
  /* ash and scree heaped against the foot so the cone grows out of the ground; kept off the rivers */
  const onFlow=(x,y)=>{for(const f of flows){const p=f[0];for(let i=0;i<p.length;i+=2)if(Math.abs(p[i]-x)<f[1]*.55&&Math.abs(p[i+1]-y)<f[1]*.3)return true}return false};
  {const L=[];for(let u=-1;u<=1.01;u+=.08+R()*.05){const q=rd5_vB(u),x=q[0]+(R()-.5)*10,y=q[1]+2+R()*4;if(onFlow(x,y))continue;L.push([x,y,Math.min(20+R()*16,292-Math.abs(x)),7+R()*5])}rd5_drift(c,R,P,L)}
  rd5_scree(c,R,P,0,28,276,32,110,2.2,8,.6,(x,y)=>{const u=x/274;return Math.abs(u)<=1.04&&y>rd5_vB(u)[1]-22&&!onFlow(x,y)});
  rd5_speck(c,R,P,0,40,270,24,60);
  /* things at the foot */
  rd5_obs(c,P,-226,40,1.1,false);rd5_obs(c,P,196,50,.85,true);rd5_obs(c,P,-6,60,.6,false);
  rd5_boulder(c,R,P,-200,44,15,2,false);rd5_boulder(c,R,P,230,40,17,2,true);rd5_boulder(c,R,P,60,58,10,1.8,false);rd5_boulder(c,R,P,-122,60,8,1.6,false);
  rd5_char(c,P,D,-264,26,1.2);rd5_char(c,P,D,248,34,1);rd5_char(c,P,D,156,58,.85);
  if(D){/* the dead world: bones on the ash, skulls on the slopes, a beast's ribs at the foot, heads on stakes */
    rd5_ribs(c,-168,58,.85,false);rd5_ribs(c,96,60,.7,true);
    for(const q of[[-64,58,.75],[-78,55,.6],[206,48,.7],[-110,-24,.55],[96,-104,.5],[-150,-2,.6],[160,-10,.6],[-30,-150,.5],[30,-60,.5]])drawSkull(c,q[0],q[1],q[2]);
    for(const q of[[-90,61,20,.3],[150,56,18,-.4],[-246,58,16,.2],[262,56,14,-.6],[26,61,14,.1]])rd5_bone(c,q[0],q[1],q[2],q[3],BONE2,2.4);
    for(const q of[[-240,22],[268,24]]){line(c,q[0],q[1],q[0]+2,q[1]-46,OUT,5);line(c,q[0],q[1],q[0]+2,q[1]-46,'#3a2a1c',2.8);drawSkull(c,q[0]+2,q[1]-50,.62);drip(c,q[0]+2,q[1]-43,6,1.2)}
    for(const q of[[-44,-214],[24,-206],[-60,-184],[52,-180]]){c.fillStyle='rgba(150,16,20,.5)';ell(c,q[0],q[1],3,6);c.fill()}}
}
function rd5_volcanoLive(c,t,D,q){const P=rd5_pal(D);t+=(q&&q.ph)||0;
  /* the channels: a slow glow pulse running down, and crust floes riding the lava */
  c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
  for(const k of rd5_vchan()){if(!k.hot)continue;rd5_sm(c,k.p,true);c.setLineDash([22,46]);c.lineDashOffset=-t*26;c.strokeStyle=`rgba(${P.lr2},${.22+.14*Math.sin(t*2.3)})`;c.lineWidth=k.ws[8]*.9;c.stroke()}
  c.setLineDash([]);c.restore();
  for(const k of rd5_vchan()){if(!k.hot)continue;const n=k.p.length>>1;for(let j=0;j<3;j++){const f=((t*.07+j/3+k.p[0]*.01)%1+1)%1,fi=f*(n-1),i=fi|0,e=fi-i,x=k.p[2*i]+(k.p[2*i+2]-k.p[2*i])*e,y=k.p[2*i+1]+(k.p[2*i+3]-k.p[2*i+1])*e,w=(k.ws[i]*.22+1.2)*(f<.1?f*10:1);
    c.fillStyle=P.cr[1];poly(c,[x-w,y,x-w*.3,y-w*.5,x+w*.7,y-w*.3,x+w,y+w*.2,x,y+w*.45]);c.fill()}}
  const pu=.5+.5*Math.sin(t*1.7)*Math.sin(t*.63+1);glow(c,0,-244,100,P.lr,.16+.22*pu);
  /* the plume: one soft column leaning away, and billows rolling up it (lit on the left, shaded on the right), hot near the crater */
  {const L=[],Rr=[],m=12;for(let i=0;i<=m;i++){const f=i/m,y=-240-f*250,x=f*f*96+Math.sin(f*5-t*.9)*8,w=14+f*76+Math.sin(f*9-t*1.6)*6*f;L.push(x-w+Math.sin(f*13-t*2.1)*5*f,y);Rr.unshift(x+w*.85+Math.sin(f*11-t*1.7+2)*6*f,y)}
    const g=c.createLinearGradient(0,-238,50,-500);g.addColorStop(0,D?'rgba(130,28,26,0)':'rgba(130,88,70,0)');g.addColorStop(.06,D?'rgba(120,26,24,.8)':'rgba(120,84,70,.78)');g.addColorStop(.24,D?'rgba(66,16,18,.78)':'rgba(64,56,70,.76)');g.addColorStop(.7,D?'rgba(58,16,18,.42)':'rgba(70,62,76,.42)');g.addColorStop(1,D?'rgba(58,16,18,0)':'rgba(70,62,76,0)');
    rd5_sm(c,L.concat(Rr));c.fillStyle=g;c.fill()}
  const m=7;for(let i=0;i<m;i++){const f=(t*.085+i/m)%1,y=-256-f*232,cx=f*f*96+Math.sin(f*5-t*.9)*8,w=14+f*76,a=Math.min(1,f*6)*Math.pow(1-f,1.1)*.72,hot=Math.max(0,1-f*3.2);
    for(const sd of[-1,1]){const r=(11+f*40)*(sd<0?1:.88),x=cx+sd*w*.4+Math.sin(i*2.1+sd)*4,yy=y+sd*7;
      rd5_puff(c,x,yy,r,sd<0?(D?`${92+hot*90|0},${26+hot*14|0},26`:`${96+hot*90|0},${88+hot*30|0},${100-hot*30|0}`):(D?'50,12,14':'50,44,58'),a*.75);
      rd5_puff(c,x-r*.3,yy-r*.32,r*.5,D?`${160+hot*70|0},${62+hot*20|0},56`:`${156+hot*60|0},${148+hot*10|0},${160-hot*50|0}`,a*.55)}}
  /* embers flung up and falling back */
  c.save();c.globalCompositeOperation='lighter';for(let i=0;i<7;i++){const f=(t*.45+rd5_h(i)*7.3)%1,vx=(rd5_h(i+20)-.5)*120,vy=180+rd5_h(i+40)*160,x=-6+(rd5_h(i+60)-.5)*50+vx*f,y=-244-vy*f+150*f*f,a=f<.85?1:(1-f)/.15;
    c.fillStyle=`rgba(${P.lr},${.5*a})`;ell(c,x,y,3.6,3.6);c.fill();c.fillStyle=P.ember[1];c.globalAlpha=a;ell(c,x,y,1.4,1.4);c.fill();c.globalAlpha=1}c.restore();
  /* the vents breathe steam (white) or red vapour (dead) */
  for(const v of[[-.6,.42],[.74,.36],[.36,.7]]){const qq=rd5_vpt(v[0],v[1]);for(let j=0;j<1;j++){const f=(t*.3+v[0]+1)%1;
    rd5_puff(c,qq[0]+Math.sin(f*5+v[1]*9)*5+f*14,qq[1]-4-f*46,5+f*14,D?'150,60,60':'226,222,230',(1-f)*Math.min(1,f*6)*.42)}}
  {const f=(t*.3)%1;rd5_puff(c,184+f*16,-92-f*50,7+f*16,D?'120,40,40':'120,112,124',(1-f)*Math.min(1,f*6)*.5)}
}
SCENE_ART.volcano={box:[-300,-300,300,70],foot:[270,70],
  draw(c,D,R){rd5_guard(c,()=>rd5_volcano(c,D,R||rng(5)))},
  live(c,t,D,q){rd5_guard(c,()=>rd5_volcanoLive(c,t,D,q))}};

/* ================= 2. the lava fall ================= */
/* a crag of the cliff: a slanted, jagged front face (broad buttresses split by deep cracks, strata) under a lit top shelf */
function rd5_block(c,R,P,x0,x1,yb,h,d,lit,opt){opt=opt||{};const j=s=>(R()-.5)*s;
  const tl=opt.tl==null?h*.22:opt.tl,tr=opt.tr==null?h*.22:opt.tr,n=Math.max(4,Math.round((x1-x0)/16)),edge=[],pk=opt.peak==null?.35:opt.peak;
  for(let i=0;i<=n;i++){const f=i/n,x=x0+tl+(x1-tr-x0-tl)*f,bump=Math.exp(-(((f-pk)*3.2)**2))*h*.14;
    const y=yb-h+(opt.slope||0)*f*h-bump+(i>0&&i<n?j(h*.09)+(i%3===1?h*.05:0):h*.06);edge.push(x,y)}
  const L=[x0,yb,x0+tl*.45+j(5),yb-h*.42,x0+tl*.8+j(4),yb-h*.75],Rt=[x1-tr*.8+j(4),yb-h*.75,x1-tr*.45+j(5),yb-h*.42,x1,yb],bot=[];
  for(let i=1;i<6;i++){const f=i/6;bot.push(x1-(x1-x0)*f,yb+Math.sin(f*Math.PI)*5)}
  const face=L.concat(edge,Rt,bot);
  const back=[];for(let i=edge.length-2;i>=0;i-=2){const f=i/(edge.length-2);back.push(edge[i]+(.5-f)*d*.6+j(5),edge[i+1]-d*(.7+R()*.5))}
  const top=edge.concat(back);
  /* the face */
  rd5_sm(c,face);fs(c,P.rk[2],null);c.save();rd5_sm(c,face);c.clip();
  /* ledged strata: bands lit on their upper lip, shaded under it, broken by short cracks and leaning planes */
  {const lv=[0,.26+j(.06),.52+j(.06),.78+j(.05),1.08],stp=[0,1,2,3,4].map(k=>k&&k<4?[[x0+(x1-x0)*(.15+R()*.3),j(14)],[x0+(x1-x0)*(.55+R()*.3),j(14)]]:[]),
      by=(k,x)=>{let y=yb-h-6+h*lv[k]+Math.sin(x*.045+k*2.1)*3+Math.sin(x*.13+k)*1.5;for(const q of stp[k])if(x>q[0])y+=q[1];return y};
    for(let k=0;k<4;k++){const top=[],bot=[];for(let x=x0-4;x<=x1+4;x+=8){top.push(x,by(k,x));bot.unshift(x,by(k+1,x))}
      const f0=(k*.13),b0=clamp(lit+.18-f0,0,1);poly(c,top.concat(bot));rd5_fl(c,P.rk[clamp(Math.round(1.6+b0*3.2),1,5)]);
      let x=x0-4;while(x<x1){const w=26+R()*40,xr=Math.min(x1+4,x+w),f=(x+w/2-x0)/(x1-x0),b=clamp(lit+.1-f*.5-f0,0,1);
        if(R()<.7){const sl=j(10);poly(c,[x+w*.5+sl,by(k,x+w*.5),xr,by(k,xr),xr,by(k+1,xr),x+w*.5-sl,by(k+1,x+w*.5)]);rd5_fl(c,`rgba(8,4,14,${.08+(1-b)*.18})`)}
        if(R()<.55){const cx=xr+j(4),cy=by(k,cx)+4;line(c,cx,cy,cx+j(4),by(k+1,cx)-3,'rgba(8,4,14,.5)',1.5);line(c,cx-1.6,cy+2,cx-1.6+j(2),cy+8+R()*8,`rgba(255,236,220,${b>.4?.12:.05})`,1)}
        x=xr}
      for(const q of stp[k+1]){const ya=by(k,q[0]+4),yb2=by(k+1,q[0]+4)+Math.abs(q[1]);line(c,q[0]+1,ya+3,q[0]+j(3),yb2,'rgba(8,4,14,.6)',2);line(c,q[0]-1.4,ya+5,q[0]-1.4,ya+5+(yb2-ya)*.6,'rgba(255,236,220,.12)',1.1)}
      const ln=[];for(let x=x0-4;x<=x1+4;x+=8)ln.push(x,by(k+1,x));
      if(k<3){rd5_line(c,ln);rd5_st(c,'rgba(8,4,14,.55)',3);c.translate(0,2.6);rd5_line(c,ln);rd5_st(c,`rgba(255,236,220,${.1+lit*.1})`,1.6);c.translate(0,-2.6);
        for(let i=0;i<ln.length;i+=6)if(R()<.5){c.fillStyle=R()<.6?P.ash[1]:P.rk[4];ell(c,ln[i]+j(6),ln[i+1]+4,2+R()*4,1.1);c.fill()}}
      {const g=c.createLinearGradient(0,by(k,x0),0,by(k+1,x0));g.addColorStop(0,'rgba(255,236,220,.06)');g.addColorStop(.25,'rgba(8,4,14,0)');g.addColorStop(1,'rgba(8,4,14,.22)');poly(c,top.concat(bot));c.fillStyle=g;c.fill()}}}
  {const g=c.createLinearGradient(0,yb-h*.5,0,yb+6);g.addColorStop(0,'rgba(10,5,16,0)');g.addColorStop(1,'rgba(10,5,16,.3)');c.fillStyle=g;c.fillRect(x0-4,yb-h,x1-x0+8,h+12)}
  if(opt.glowX!=null)glow(c,opt.glowX,yb-h*.5,h*.7,P.lr,P.dead?.3:.4);
  c.restore();rd5_sm(c,face);rd5_st(c,OUT,3);
  /* the shelf on top */
  rd5_sm(c,top);fs(c,P.rk[lit>.5?5:4],OUT,2.6);
  c.save();rd5_sm(c,top);c.clip();{const g=c.createLinearGradient(x0,0,x1,0);g.addColorStop(0,'rgba(255,236,220,.08)');g.addColorStop(1,'rgba(10,5,16,.3)');c.fillStyle=g;c.fillRect(x0-d,yb-h-d*3,x1-x0+d*2,d*4)}
  for(let i=0;i<(x1-x0)/9;i++){const k=2*(R()*(edge.length/2-1)|0),x=edge[k]+R()*16,y=edge[k+1]-3-R()*(d-6);c.fillStyle=R()<.5?P.ash[1]:P.rk[3];ell(c,x,y,2+R()*5,1+R()*1.4);c.fill()}
  for(let i=0;i<3;i++){const k=2*(1+R()*(edge.length/2-3)|0);line(c,edge[k],edge[k+1]-1,edge[k]+j(10),edge[k+1]-d*.6,'rgba(8,4,14,.4)',1.2)}
  c.restore();
  rd5_sm(c,edge,true);rd5_st(c,P.rk[5],1.8);
  return{edge,top,face}}
/* the falling sheet: edges from the lip down to the pool */
const rd5_FX0=-32,rd5_FX1=6,rd5_FY0=-134,rd5_FY1=-10;
function rd5_fallX(f,side){return side<0?rd5_FX0-11*f*f+Math.sin(f*11)*1.8:rd5_FX1+12*f*f+Math.sin(f*9+1)*1.8}
function rd5_fallBand(a,b,m){const p=[],q=[];for(let i=0;i<=m;i++){const f=i/m,xl=rd5_fallX(f,-1),xr=rd5_fallX(f,1),y=rd5_FY0+(rd5_FY1-rd5_FY0)*f,w=Math.sin(f*8+a*9)*1.4;p.push(xl+(xr-xl)*a+w,y);q.unshift(xl+(xr-xl)*b+w,y)}return p.concat(q)}
const rd5_SC=[52,12,84,22,110,32,128,44,152,56,180,66];
const rd5_RV=[-10,-154,-11,-148,-12,-141,-13,-134];

function rd5_lavafall(c,D,R){const P=rd5_pal(D);c.lineJoin='round';c.lineCap='round';
  rd5_soft(c,0,8,212,60,.5);rd5_soft(c,-10,4,130,34,.3,D?'60,4,8':'60,20,10');
  /* the cliff: a middle block carrying the river, two tall crags either side */
  rd5_block(c,R,P,-84,52,-18,116,18,.5,{tl:10,tr:10,peak:9,glowX:-12});
  /* on the middle shelf: a pool of lava filling the notch and spilling over the lip */
  {ell(c,-13,-140,26,6);fs(c,P.cr[1],OUT,2);ell(c,-13,-139.5,21,4.4);fs(c,P.lv[3],null);ell(c,-15,-140,13,2.4);rd5_fl(c,P.lv[4]);ell(c,-17,-140.4,6,1.1);rd5_fl(c,P.lv[5]);
    for(const q of[[-28,-141,3.4],[1,-142,3]]){poly(c,[q[0]-q[2],q[1],q[0],q[1]-q[2]*.5,q[0]+q[2],q[1],q[0],q[1]+q[2]*.4]);fs(c,P.cr[2],OUT,1)}
    glow(c,-13,-140,30,P.lr2,.45)}
  rd5_block(c,R,P,22,206,-10,118,20,.3,{slope:.12,peak:.3,glowX:0});
  rd5_block(c,R,P,-210,-30,-6,126,18,.75,{peak:.5,glowX:-30});
  /* a thin trickle down the left crag, half cooled, and fire in the cracks round the fall */
  {const p=[-118,-150,-121,-128,-117,-104,-122,-80,-119,-56,-123,-30,-121,-10];rd5_sm(c,p,true);rd5_st(c,OUT,6);rd5_st(c,P.cr[2],4);rd5_sm(c,p.slice(0,8),true);rd5_st(c,P.lv[2],2.6);rd5_st(c,P.lv[4],1);
    ell(c,-121,-8,9,3.2);fs(c,P.cr[1],OUT,1.4);ell(c,-121,-8.5,5,1.6);rd5_fl(c,P.lv[3]);glow(c,-119,-110,22,P.lr,.3)}
  for(const q of[[-56,-30,18,1.3],[26,-28,16,1.6]])rd5_crack(c,R,P,q[0],q[1],q[2],q[3],1.1,.9);
  /* the pool at the foot: a crust rim, lava in bands, floes */
  const PX=-10,PY=4;ell(c,PX,PY+3,100,28);fs(c,P.cr[1],OUT,2.6);ell(c,PX,PY,90,23);fs(c,P.lv[1],OUT,1.6);
  ell(c,PX-2,PY-1,78,18);rd5_fl(c,P.lv[2]);ell(c,PX-6,PY-3,58,12);rd5_fl(c,P.lv[3]);ell(c,PX-10,PY-6,36,7);rd5_fl(c,P.lv[4]);
  c.save();ell(c,PX,PY,90,23);c.clip();
  for(let i=0;i<4;i++){c.beginPath();c.ellipse(PX-4,PY-8,30+i*16,6+i*4.4,0,.15,Math.PI-.15);rd5_st(c,i%2?P.lv[4]:P.lv[1],1.4)}
  for(const q of[[-78,6,9],[52,6,10],[-60,14,6],[24,16,8],[-92,-4,6],[-30,18,5],[70,0,6]]){const x=PX+q[0],y=PY+q[1],w=q[2];poly(c,[x-w,y,x-w*.5,y-w*.4,x+w*.5,y-w*.4,x+w,y,x+w*.4,y+w*.36,x-w*.6,y+w*.32]);fs(c,P.cr[1],OUT,1.1);c.fillStyle=P.cr[3];ell(c,x-w*.2,y-w*.16,w*.4,w*.12);c.fill()}
  c.restore();
  glow(c,PX,PY-4,80,P.lr,.42);
  /* the stream running off: a black crusted river; lava shows at the pool's mouth and in a web of cracks, cooled lobes at its end */
  {const n=rd5_SC.length>>1,lobes=[[0,0,24,9],[1,2,26,10],[2,-4,24,9],[3,6,22,9],[4,-2,24,9],[5,4,24,9],[5,-16,14,6],[4,16,12,5]];
    for(const e of lobes){const x=rd5_SC[2*e[0]],y=rd5_SC[2*e[0]+1];ell(c,x+e[1],y+3,e[2],e[3]);fs(c,P.cr[1],OUT,2.2)}
    for(const e of lobes){const x=rd5_SC[2*e[0]],y=rd5_SC[2*e[0]+1];ell(c,x+e[1],y+3,e[2]-2.2,e[3]-1.6);rd5_fl(c,P.cr[1]);ell(c,x+e[1]-e[2]*.25,y+3-e[3]*.35,e[2]*.5,e[3]*.25);rd5_fl(c,P.cr[2])}
    const mo=[rd5_SC[0]-12,rd5_SC[1]-3,rd5_SC[0]+6,rd5_SC[1]+2,rd5_SC[2]-4,rd5_SC[3]+1];
    rd5_sm(c,rd5_ribbon(mo,30,14));rd5_fl(c,P.lv[2]);rd5_sm(c,rd5_ribbon(mo,14,5));rd5_fl(c,P.lv[4]);
    const cl=[];for(let i=0;i<n;i++)cl.push(rd5_SC[2*i]+(i?(R()-.5)*8:0),rd5_SC[2*i+1]+3+(i?(R()-.5)*4:0));
    c.lineCap='round';c.lineJoin='round';rd5_line(c,cl);rd5_st(c,'rgba(10,4,8,.7)',7);rd5_st(c,P.lv[2],3.6);rd5_st(c,P.lv[4],1.4);
    for(let i=1;i<n;i++)for(const sd of[-1,1]){if(R()<.3)continue;const x=cl[2*i]+(R()-.5)*6,y=cl[2*i+1];const p=[x,y,x+sd*(6+R()*6),y+sd*(3+R()*3),x+sd*(10+R()*8),y+sd*(2+R()*5)];rd5_line(c,p);rd5_st(c,'rgba(10,4,8,.6)',4);rd5_st(c,P.lv[3],1.8)}
    for(let i=0;i<40;i++){const f=.12+R()*.88,k=Math.min(n-2,Math.floor(f*(n-1))),e=f*(n-1)-k,x=rd5_SC[2*k]+(rd5_SC[2*k+2]-rd5_SC[2*k])*e,y=rd5_SC[2*k+1]+(rd5_SC[2*k+3]-rd5_SC[2*k+1])*e;
      const w=(3.5+f*5)*(.7+R()*.5),xx=x+(R()<.5?-1:1)*(7+R()*12),yy=y+3+(R()-.5)*8;
      poly(c,[xx-w,yy,xx-w*.5,yy-w*.45,xx+w*.5,yy-w*.4,xx+w,yy+w*.05,xx+w*.4,yy+w*.4,xx-w*.6,yy+w*.36]);fs(c,P.cr[2],OUT,1);c.fillStyle=P.cr[3];ell(c,xx-w*.2,yy-w*.18,w*.42,w*.12);c.fill()}
    rd5_crack(c,R,P,rd5_SC[10]+6,rd5_SC[11]+6,14,2.9,.9,.4)}
  glow(c,90,22,40,P.lr,.28);
  /* the falling sheet: cooler edges, a hot core in vertical bands, crust flecks carried down, a bright roll at the lip */
  {const m=12,L=[],Rr=[];for(let i=0;i<=m;i++){const f=i/m,y=rd5_FY0+(rd5_FY1-rd5_FY0)*f;L.push(rd5_fallX(f,-1),y);Rr.unshift(rd5_fallX(f,1),y)}
    const sh=L.concat(Rr);poly(c,sh);fs(c,P.lv[2],OUT,2.4);c.save();poly(c,sh);c.clip();
    poly(c,rd5_fallBand(-.05,.1,m));rd5_fl(c,P.lv[1]);poly(c,rd5_fallBand(.88,1.05,m));rd5_fl(c,P.lv[0]);
    poly(c,rd5_fallBand(.2,.76,m));rd5_fl(c,P.lv[3]);poly(c,rd5_fallBand(.3,.62,m));rd5_fl(c,P.lv[4]);poly(c,rd5_fallBand(.4,.5,m));rd5_fl(c,P.lv[5]);
    for(let k=0;k<8;k++){const a=.08+R()*.84,f0=R()*.6,f1=f0+.2+R()*.3,p=[];for(let i=0;i<=5;i++){const f=Math.min(1,f0+(f1-f0)*i/5),xl=rd5_fallX(f,-1),xr=rd5_fallX(f,1);p.push(xl+(xr-xl)*a+Math.sin(f*10+k)*1.2,rd5_FY0+(rd5_FY1-rd5_FY0)*f)}
      rd5_sm(c,p,true);rd5_st(c,k%2?P.lv[5]:P.lv[1],k%2?1.3:1.7)}
    for(let k=0;k<5;k++){const f=R(),a=R(),xl=rd5_fallX(f,-1),xr=rd5_fallX(f,1);c.fillStyle=P.lv[0];ell(c,xl+(xr-xl)*a,rd5_FY0+(rd5_FY1-rd5_FY0)*f,1+R(),3+R()*3);c.fill()}
    c.restore();
    c.beginPath();c.moveTo(rd5_FX0+3,rd5_FY0+2);c.quadraticCurveTo((rd5_FX0+rd5_FX1)/2,rd5_FY0-3,rd5_FX1-3,rd5_FY0+2);rd5_st(c,P.lv[5],2.4)}
  /* the notch's lips overlap the top of the fall */
  rd5_boulder(c,R,P,rd5_FX0-8,rd5_FY0+9,13,2.2,false);rd5_boulder(c,R,P,rd5_FX1+9,rd5_FY0+11,12,2.2,true);
  c.fillStyle=P.dead?'rgba(220,40,40,.32)':'rgba(255,150,60,.4)';ell(c,rd5_FX0+3,rd5_FY0+6,3,6);c.fill();ell(c,rd5_FX1-2,rd5_FY0+8,3,6);c.fill();
  glow(c,-14,-80,46,P.lr2,.3);
  /* the splash where it lands */
  {const x=-14,y=-8;for(const b of[[-30,2,13,7],[-14,-3,15,9],[4,0,14,8],[20,3,10,6],[-40,5,8,4.4],[30,5,7,4]]){ell(c,x+b[0],y+b[1],b[2],b[3]);fs(c,P.lv[3],OUT,1.4)}
    for(const b of[[-24,-1,8,4],[-10,-6,9,5],[6,-3,8,4]]){c.fillStyle=P.lv[4];ell(c,x+b[0],y+b[1],b[2],b[3]);c.fill()}
    c.fillStyle=P.lv[5];for(const b of[[-12,-8,5,2.2],[3,-5,4,1.8],[-26,-3,4,1.6]]){ell(c,x+b[0],y+b[1],b[2],b[3]);c.fill()}
    for(const d of[[-52,-14,2.6],[-44,-24,2],[24,-20,2.4],[36,-10,2],[-6,-26,2.2]]){ell(c,x+d[0],y+d[1],d[2],d[2]);fs(c,P.lv[4],OUT,1)}
    glow(c,x,y,40,P.lr2,.5)}
  /* low crags in front framing the pool */
  rd5_block(c,R,P,-214,-110,26,50,12,.7,{peak:.4});
  rd5_block(c,R,P,142,214,18,42,12,.3,{slope:.2,peak:.3});
  /* rocks on the rim, scree and ash at the feet so it all sits in the ground */
  for(const q of[[-104,0,10,0],[-100,16,8,0],[80,-4,9,1],[-70,26,7,0],[30,30,6,0],[-122,28,7,0],[122,8,8,1]]){c.fillStyle='rgba(10,6,16,.35)';ell(c,q[0]+3,q[1]+2,q[2]*1.1,q[2]*.35);c.fill();rd5_boulder(c,R,P,q[0],q[1],q[2],1.7,q[3])}
  const inPool=(x,y)=>((x-PX)/104)**2+((y-PY)/30)**2<1,onSt=(x,y)=>{for(let i=0;i<rd5_SC.length;i+=2)if(Math.abs(rd5_SC[i]-x)<32&&Math.abs(rd5_SC[i+1]-y)<18)return true;return false};
  rd5_drift(c,R,P,[[-192,30,24,9],[-150,32,26,9],[-112,36,20,8],[132,26,22,8],[186,24,22,8],[200,34,12,5],[-60,38,18,6],[40,40,16,6]]);
  rd5_scree(c,R,P,0,24,222,62,80,2,7.5,.4,(x,y)=>!inPool(x,y)&&!onSt(x,y)&&(y>22||Math.abs(x)>110));
  rd5_speck(c,R,P,0,34,210,46,50);
  rd5_obs(c,P,-140,40,.75,false);rd5_obs(c,P,206,42,.6,true);rd5_char(c,P,D,-150,-146,.6);rd5_char(c,P,D,132,-126,.8);rd5_char(c,P,D,-196,-22,.7);
  if(D){/* the dead world: skulls in the blood, a cage over the fall, bones on the rim, blood running down the face */
    for(const q of[[-58,6,.62],[34,10,.55],[-34,16,.5],[118,40,.55],[-80,0,.5]])drawSkull(c,q[0],q[1],q[2]);
    rd5_ribs(c,154,62,.6,true);for(const q of[[-112,26,18,.4],[96,28,16,-.3],[-160,42,16,.1],[180,46,14,-.5]])rd5_bone(c,q[0],q[1],q[2],q[3],BONE2,2.4);
    for(const q of[[-176,-150],[-130,-152],[-90,-150],[70,-134],[110,-130],[150,-122],[-196,-22],[176,-30]]){c.strokeStyle='rgba(120,10,14,.7)';c.lineWidth=2.4;c.beginPath();c.moveTo(q[0],q[1]+4);c.lineTo(q[0]+1,q[1]+20+R()*26);c.stroke();c.fillStyle='rgba(120,10,14,.7)';ell(c,q[0]+1,q[1]+4,3,1.4);c.fill()}
    /* a gibbet on the top with a cage over the fall */
    line(c,40,-142,40,-176,OUT,6);line(c,40,-142,40,-176,'#3a2a1c',3.6);line(c,42,-174,-6,-174,OUT,6);line(c,42,-174,-6,-174,'#3a2a1c',3.6);line(c,40,-160,28,-174,'#3a2a1c',2.4);
    line(c,-2,-174,-2,-168,'#8a8f98',1.4);c.strokeStyle=OUT;c.lineWidth=2.6;c.beginPath();c.moveTo(-10,-168);c.lineTo(6,-168);c.lineTo(7,-146);c.lineTo(-11,-146);c.closePath();c.stroke();
    drawSkull(c,-2,-160,.5);rr(c,-5,-156,6,8,2);fs(c,RAG,OUT,1);c.strokeStyle='#8a8f98';c.lineWidth=1.3;c.beginPath();for(const x of[-10,-5,0,5]){c.moveTo(x,-168);c.lineTo(x+.4,-146)}c.moveTo(-10,-157);c.lineTo(6,-157);c.stroke();drip(c,-2,-146,5,1.2)}
}
function rd5_lavafallLive(c,t,D,q){const P=rd5_pal(D);t+=(q&&q.ph)||0;
  const H=rd5_FY1-rd5_FY0,m=8;
  c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
  /* the sheet shimmers; streaks race down it */
  c.globalAlpha=.12+.1*Math.sin(t*3.1);poly(c,rd5_fallBand(.05,.95,m));c.fillStyle=`rgb(${P.lr2})`;c.fill();c.globalAlpha=1;
  for(let k=0;k<4;k++){const a=.18+k*.21;c.beginPath();for(let i=0;i<=m;i++){const f=i/m,x=rd5_fallX(f,-1)+(rd5_fallX(f,1)-rd5_fallX(f,-1))*a+Math.sin(f*9+k)*1.2,y=rd5_FY0+H*f;i?c.lineTo(x,y):c.moveTo(x,y)}
    c.setLineDash([10+k*4,18+k*5]);c.lineDashOffset=-t*(130+k*30);c.strokeStyle=`rgba(${P.lr2},.5)`;c.lineWidth=k===1||k===2?2.6:1.8;c.stroke()}
  /* the river on top and the stream below, flowing */
  c.setLineDash([8,14]);rd5_line(c,rd5_RV);c.lineDashOffset=-t*24;c.strokeStyle=`rgba(${P.lr2},.5)`;c.lineWidth=4;c.stroke();
  c.setLineDash([6,16]);const lp=[];for(let i=0;i<rd5_SC.length;i+=2)lp.push(rd5_SC[i],rd5_SC[i+1]+3);rd5_line(c,lp);c.lineDashOffset=-t*14;c.strokeStyle=`rgba(${P.lr2},${.18+.14*Math.sin(t*1.8)})`;c.lineWidth=2.4;c.stroke();c.setLineDash([]);
  /* rings spreading from the foot of the fall */
  for(let k=0;k<2;k++){const f=(t*.5+k*.5)%1;c.beginPath();c.ellipse(-12,-2,20+f*64,5+f*15,0,0,TAU);c.strokeStyle=`rgba(${P.lr2},${.4*(1-f)})`;c.lineWidth=2;c.stroke()}
  /* sparks thrown up */
  for(let i=0;i<8;i++){const f=(t*.8+rd5_h(i+3)*5)%1,vx=(rd5_h(i+9)-.5)*110,x=-14+vx*f,y=-12-(70+rd5_h(i+5)*60)*f+90*f*f,a=1-f;c.fillStyle=`rgba(${P.lr2},${a})`;ell(c,x,y,1.8,1.8);c.fill()}
  c.restore();
  /* crust flecks carried down the fall */
  c.fillStyle=P.lv[1];for(let i=0;i<4;i++){const f=(t*.9+rd5_h(i+70))%1,a=.15+rd5_h(i+71)*.7,x=rd5_fallX(f,-1)+(rd5_fallX(f,1)-rd5_fallX(f,-1))*a,y=rd5_FY0+H*f;ell(c,x,y,1.2,3+f*3);c.fill()}
  const pu=.5+.5*Math.sin(t*2.1);glow(c,-12,-4,60,P.lr,.14+.16*pu);
  /* bubbles swelling and bursting in the pool */
  for(let i=0;i<4;i++){const f=(t*.55+rd5_h(i+30))%1,x=-80+rd5_h(i+31)*130,y=-2+rd5_h(i+32)*14,r=1.5+f*5;
    if(f<.85){ell(c,x,y,r,r*.6);c.fillStyle=P.lv[4];c.fill();c.strokeStyle=P.lv[1];c.lineWidth=1;c.stroke();c.fillStyle=P.lv[5];ell(c,x-r*.3,y-r*.25,r*.35,r*.2);c.fill()}
    else{const g=(f-.85)/.15;c.strokeStyle=`rgba(${P.lr2},${1-g})`;c.lineWidth=1.4;ell(c,x,y,r+g*6,(r+g*6)*.5);c.stroke()}}
  /* drops thrown out of the splash */
  for(let i=0;i<5;i++){const f=(t*1.1+rd5_h(i+50))%1,vx=(rd5_h(i+51)-.5)*80,x=-14+vx*f,y=-12-50*f+70*f*f;c.fillStyle=P.lv[4];ell(c,x,y,2.4,2);c.fill()}
  /* smoke and heat over the pool */
  for(let i=0;i<3;i++){const f=(t*.16+i/3)%1,x0=i===1?60:-80;rd5_puff(c,x0+Math.sin(f*4+i)*10+f*18,-6-f*90,8+f*24,D?'110,30,30':'90,82,96',Math.min(1,f*6)*(1-f)*.3)}
}
SCENE_ART.lavafall={box:[-220,-180,220,90],foot:[200,80],
  draw(c,D,R){rd5_guard(c,()=>rd5_lavafall(c,D,R||rng(5)))},
  live(c,t,D,q){rd5_guard(c,()=>rd5_lavafallLive(c,t,D,q))}};

/* ================= 3. the ruined dwarven forge ================= */
/* a hanging chain along a sagging curve; returns the curve's point at f */
function rd5_chain(c,x0,y0,x1,y1,sag,col,hi){const cx=(x0+x1)/2,cy=Math.max(y0,y1)+sag,pt=f=>{const u=1-f;return[u*u*x0+2*u*f*cx+f*f*x1,u*u*y0+2*u*f*cy+f*f*y1]};
  const len=Math.hypot(x1-x0,y1-y0)+sag*.9,n=Math.max(3,Math.round(len/6.5));
  for(let i=0;i<n;i++){const a=pt(i/n),b=pt((i+1)/n),mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,ang=Math.atan2(b[1]-a[1],b[0]-a[0]);c.save();c.translate(mx,my);c.rotate(ang);
    if(i%2){c.beginPath();c.ellipse(0,0,4.6,2.6,0,0,TAU);c.strokeStyle=OUT;c.lineWidth=3.2;c.stroke();c.strokeStyle=col;c.lineWidth=1.5;c.stroke()}
    else{line(c,-4,0,4,0,OUT,3.4);line(c,-4,0,4,0,hi,1.4)}c.restore()}
  return pt}
/* a gibbet cage with a skeleton (dead world) */
function rd5_cage(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);
  line(c,0,-8,0,0,'#8a8f98',1.6);c.strokeStyle=OUT;c.lineWidth=3.4;c.beginPath();c.moveTo(-9,0);c.lineTo(9,0);c.lineTo(10,30);c.lineTo(-10,30);c.closePath();c.stroke();
  c.fillStyle='rgba(20,10,14,.45)';c.fill();drawSkull(c,0,9,.55);rr(c,-3.5,13,7,10,2.5);fs(c,RAG,OUT,1.1);line(c,-2,23,-3,29,BONE,1.4);line(c,2,23,3,29,BONE,1.4);line(c,-3,15,-8,24,BONE,1.3);
  c.strokeStyle='#8a8f98';c.lineWidth=1.6;c.beginPath();for(const xx of[-9,-4.5,0,4.5,9]){c.moveTo(xx,0);c.lineTo(xx*1.1,30)}c.moveTo(-9.5,15);c.lineTo(9.5,15);c.moveTo(-9,0);c.lineTo(9,0);c.moveTo(-10,30);c.lineTo(10,30);c.stroke();
  drip(c,1,30,6,1.2);c.restore()}
/* a war hammer, head at the top, rotated by a */
function rd5_hammer(c,x,y,len,a,P,s){s=s||1;c.save();c.translate(x,y);c.rotate(a);line(c,0,0,0,-len,OUT,6*s);line(c,0,0,0,-len,P.wood[1],3.6*s);line(c,-.8*s,-2,-.8*s,-len+4,P.wood[2],1.2*s);
  for(const yy of[-len*.15,-len*.3])line(c,-2.2*s,yy,2.2*s,yy,P.met[2],1.6*s);
  rr(c,-12*s,-len-12*s,24*s,13*s,2.5*s);fs(c,P.met[1],OUT,2);rr(c,-12*s,-len-12*s,24*s,4.5*s,2*s);rd5_fl(c,P.met[2]);rr(c,-14*s,-len-10.5*s,3*s,10*s,1*s);fs(c,P.met[0],OUT,1.4);rr(c,11*s,-len-10.5*s,3*s,10*s,1*s);fs(c,P.met[0],OUT,1.4);
  c.restore()}

/* a flame tongue: a teardrop that leans and licks */
function rd5_flame(c,x,y,w,h,lean){c.beginPath();c.moveTo(x-w,y);c.bezierCurveTo(x-w*1.05,y-h*.42,x-w*.25+lean*.5,y-h*.62,x+lean,y-h);c.bezierCurveTo(x+w*.35+lean*.4,y-h*.62,x+w*1.05,y-h*.38,x+w,y);c.quadraticCurveTo(x,y+w*.35,x-w,y);c.closePath()}
function rd5_forge(c,D,R){const P=rd5_pal(D),ST=D?['#2a2024','#3a2e33','#4c3e44','#62525a','#7a6a70']:['#3a3240','#4c4352','#5f5566','#776c7e','#93889a'],
  BR=D?['#3e2c24','#5e4434','#7a5a44']:['#7a4e24','#b07a3a','#e0ae62'],FIRE=D?['#3a0508','#8e0f14','#ff3b2f','#ffb4a4']:['#9a2a08','#e2551c','#ffb23a','#fff0b0'];
  c.lineJoin='round';c.lineCap='round';
  rd5_soft(c,0,16,202,46,.55);rd5_soft(c,0,8,90,30,.35,D?'60,4,8':'70,30,10');
  /* the raw outcrop the face is cut into */
  rd5_block(c,R,P,-204,-50,0,150,18,.75,{peak:.35});
  rd5_block(c,R,P,46,204,2,136,18,.3,{peak:.6,slope:.06});
  {const back=[-120,-150,-100,-196,-60,-226,-20,-238,30,-236,70,-214,104,-186,120,-150,90,-20,-90,-20];rd5_sm(c,back);fs(c,P.rk[3],OUT,3);
    c.save();rd5_sm(c,back);c.clip();for(let i=0;i<10;i++){const x=-110+i*24+(R()-.5)*8;line(c,x,-240,x+(R()-.5)*20,-20,'rgba(8,4,14,.4)',1.6)}
    {const g=c.createLinearGradient(-120,0,120,0);g.addColorStop(0,'rgba(255,236,220,.1)');g.addColorStop(1,'rgba(8,4,14,.4)');c.fillStyle=g;c.fillRect(-130,-240,260,230)}c.restore()}
  /* ---- the carved face ---- */
  /* beard: two braids each side running down to the ground, banded in bronze */
  for(const sd of[-1,1]){const o=[sd*44,-104,sd*70,-122,sd*96,-112,sd*104,-70,sd*102,-20,sd*98,10,sd*46,10];rd5_sm(c,o);fs(c,ST[sd<0?2:1],OUT,2.6);
    for(const b of[[66,22,-100,6],[90,18,-92,4]]){const bx=sd*b[0],w=b[1];
      for(let y=b[2];y<b[3];y+=11){c.beginPath();c.moveTo(bx-w/2,y);c.quadraticCurveTo(bx,y+9,bx+w/2,y);rd5_st(c,'rgba(8,4,14,.5)',1.6);c.beginPath();c.moveTo(bx-w/2+2,y-2);c.quadraticCurveTo(bx,y+6,bx+w/2-2,y-2);rd5_st(c,`rgba(255,236,220,${sd<0?.16:.07})`,1.1)}
      for(const yy of[-50,-6]){rr(c,bx-w/2-1.5,yy,w+3,7,2);fs(c,BR[1],OUT,1.6);line(c,bx-w/2+1,yy+2,bx+w/2-1,yy+2,BR[2],1.2)}
      line(c,bx-w/2,-100,bx-w/2-1,4,'rgba(8,4,14,.45)',1.4)}}
  /* the furnace mouth: an arch under the moustache, the fire inside */
  const arch=()=>{c.beginPath();c.moveTo(-44,-8);c.lineTo(-44,-60);c.arc(0,-60,44,Math.PI,0);c.lineTo(44,-8);c.closePath()};
  arch();fs(c,'#140a0c',OUT,3);c.save();arch();c.clip();
  {const g=c.createLinearGradient(0,-104,0,-8);g.addColorStop(0,'#140a0c');g.addColorStop(.45,FIRE[0]);g.addColorStop(1,FIRE[1]);c.fillStyle=g;c.fillRect(-46,-106,92,100)}
  for(let i=0;i<5;i++){c.beginPath();c.arc(0,-60,38-i*7,Math.PI*1.1,Math.PI*1.9);rd5_st(c,'rgba(8,4,8,.35)',1.4)}
  for(const f of[[-24,-8,13,26,-2],[0,-8,17,36,2],[24,-8,12,24,3]]){rd5_flame(c,f[0],f[1],f[2],f[3],f[4]);rd5_fl(c,FIRE[1]);rd5_flame(c,f[0],f[1],f[2]*.62,f[3]*.66,f[4]*.6);rd5_fl(c,FIRE[2]);rd5_flame(c,f[0],f[1],f[2]*.3,f[3]*.34,0);rd5_fl(c,FIRE[3])}
  for(let i=0;i<16;i++){const x=-38+R()*76,y=-10-R()*8,r=3+R()*4;ell(c,x,y,r,r*.7);fs(c,R()<.5?FIRE[1]:FIRE[0],OUT,1);c.fillStyle=FIRE[2];ell(c,x-r*.2,y-r*.2,r*.4,r*.25);c.fill()}
  c.restore();
  glow(c,0,-40,70,P.lr,.5);glow(c,0,-20,40,P.lr2,.45);
  /* the arch's stones: voussoirs round the mouth with a keystone */
  for(let i=0;i<=8;i++){const a=Math.PI+i/8*Math.PI,x0=Math.cos(a)*44,y0=-60+Math.sin(a)*44,x1=Math.cos(a)*56,y1=-60+Math.sin(a)*56,a2=a+Math.PI/8.5,
      p=[x0,y0,x1,y1,Math.cos(a2)*56,-60+Math.sin(a2)*56,Math.cos(a2)*44,-60+Math.sin(a2)*44];if(i===8)continue;
    poly(c,p);fs(c,ST[i<4?3:2],OUT,1.8);line(c,x0+(x1-x0)*.2,y0+(y1-y0)*.2,x0+(x1-x0)*.8,y0+(y1-y0)*.8,'rgba(255,236,220,.12)',1)}
  for(const sd of[-1,1]){rr(c,sd>0?44:-56,-60,12,52,2);fs(c,ST[sd<0?3:2],OUT,1.8);for(const yy of[-46,-30])line(c,sd>0?44:-56,yy,sd>0?56:-44,yy,'rgba(8,4,14,.5)',1.4)}
  poly(c,[-10,-118,10,-118,8,-100,-8,-100]);fs(c,ST[4],OUT,2);line(c,-5,-112,5,-112,'rgba(8,4,14,.5)',1.2);
  /* the moustache sweeping over the arch */
  for(const sd of[-1,1]){const p=[0,-124,sd*30,-128,sd*62,-118,sd*80,-100,sd*84,-80,sd*72,-90,sd*58,-104,sd*30,-108,0,-110];rd5_sm(c,p);fs(c,ST[sd<0?4:2],OUT,2.4);
    for(let k=0;k<4;k++){c.beginPath();c.moveTo(sd*(6+k*4),-120+k*2.5);c.quadraticCurveTo(sd*(40+k*4),-122+k*3,sd*(72-k*3),-96+k*2);rd5_st(c,'rgba(8,4,14,.42)',1.3)}
    c.beginPath();c.moveTo(sd*8,-122);c.quadraticCurveTo(sd*40,-126,sd*66,-112);rd5_st(c,`rgba(255,236,220,${sd<0?.25:.1})`,1.4)}
  /* cheeks, nose, brow, eyes */
  for(const sd of[-1,1]){const p=[sd*40,-168,sd*76,-170,sd*92,-140,sd*90,-118,sd*62,-118,sd*30,-128];rd5_sm(c,p);fs(c,ST[sd<0?3:2],OUT,2.2);
    c.beginPath();c.moveTo(sd*60,-136);c.quadraticCurveTo(sd*74,-128,sd*82,-134);rd5_st(c,'rgba(8,4,14,.4)',1.4)}
  for(const sd of[-1,1]){ell(c,sd*33,-150,18,9);fs(c,'#120a0e',OUT,2.2);
    c.beginPath();c.moveTo(sd*12,-160);c.quadraticCurveTo(sd*34,-170,sd*56,-158);c.lineTo(sd*54,-152);c.quadraticCurveTo(sd*34,-162,sd*14,-154);c.closePath();fs(c,ST[sd<0?4:3],OUT,1.8);
    if(D){zeye(c,sd*33,-149,2.6)}else{glow(c,sd*33,-149,16,P.lr,.55);c.fillStyle=FIRE[2];ell(c,sd*33,-149,5,2.6);c.fill();c.fillStyle=FIRE[3];ell(c,sd*32,-149.6,2,1.1);c.fill()}}
  {const n=[-7,-166,7,-166,13,-138,22,-124,12,-114,0,-118,-12,-114,-22,-124,-13,-138];rd5_sm(c,n);fs(c,ST[3],OUT,2.4);
    poly(c,[-7,-164,-1,-164,-4,-138,-16,-122,-11,-118,-18,-124,-12,-138]);rd5_fl(c,ST[4]);poly(c,[3,-164,7,-164,13,-138,20,-124,12,-116,8,-122]);rd5_fl(c,ST[1]);
    c.fillStyle='#120a0e';ell(c,-8,-119,4,2);c.fill();ell(c,8,-119,4,2);c.fill()}
  /* the helmet: a dome with a crest, a brow band with runes and rivets, one horn whole and one broken */
  {const dome=()=>{c.beginPath();c.moveTo(-86,-176);c.bezierCurveTo(-82,-214,-46,-232,0,-232);c.bezierCurveTo(46,-232,82,-214,86,-176);c.closePath()};
    dome();fs(c,ST[2],OUT,3);c.save();dome();c.clip();
    c.beginPath();c.moveTo(-86,-176);c.bezierCurveTo(-82,-214,-46,-232,0,-232);c.lineTo(-10,-176);c.closePath();rd5_fl(c,ST[3]);
    c.beginPath();c.ellipse(-40,-206,22,9,-.5,0,TAU);rd5_fl(c,'rgba(255,236,220,.12)');
    poly(c,[-9,-240,9,-240,9,-176,-9,-176]);rd5_fl(c,ST[3]);poly(c,[-9,-240,0,-240,0,-176,-9,-176]);rd5_fl(c,ST[4]);line(c,9,-232,9,-176,OUT,1.6);line(c,-9,-232,-9,-176,OUT,1.6);
    c.beginPath();c.moveTo(24,-232);c.lineTo(30,-212);c.lineTo(24,-200);c.lineTo(34,-184);c.lineTo(30,-176);rd5_st(c,'rgba(8,4,14,.7)',2);c.translate(-1.6,0);rd5_st(c,'rgba(255,236,220,.12)',1);c.restore()}
  rr(c,-92,-184,184,16,4);fs(c,ST[3],OUT,2.4);rr(c,-92,-184,184,5,3);rd5_fl(c,ST[4]);
  c.strokeStyle='rgba(8,4,14,.6)';c.lineWidth=1.4;c.beginPath();for(let i=0;i<8;i++){const x=-74+i*20;if(Math.abs(x+6)<12)continue;c.moveTo(x,-179);c.lineTo(x+4,-172);c.lineTo(x+8,-179);c.moveTo(x+4,-179);c.lineTo(x+4,-172)}c.stroke();
  for(const x of[-84,-12,12,84]){c.fillStyle=BR[1];ell(c,x,-176,2.6,2.6);c.fill();c.strokeStyle=OUT;c.lineWidth=1;c.stroke()}
  {c.beginPath();c.moveTo(-84,-194);c.quadraticCurveTo(-118,-198,-132,-234);c.quadraticCurveTo(-108,-214,-86,-172);c.closePath();fs(c,ST[3],OUT,2.4);c.beginPath();c.moveTo(-90,-190);c.quadraticCurveTo(-116,-196,-128,-226);rd5_st(c,'rgba(255,236,220,.22)',1.6);for(const f of[.3,.55]){const x=-86-44*f,y=-186-40*f*f;line(c,x-4,y-6,x+6,y+6,'rgba(8,4,14,.45)',1.4)}
    poly(c,[88,-186,104,-194,110,-188,106,-180,96,-176,90,-176]);fs(c,ST[2],OUT,2.2);poly(c,[104,-194,110,-188,106,-180]);rd5_fl(c,ST[1]);
    for(const q of[[118,-150,6],[128,-140,4]]){ell(c,q[0],q[1],q[2],q[2]*.7);fs(c,ST[2],OUT,1.4)}}
  /* rings in the helmet's sides; chains swing from them to the pillars */
  for(const sd of[-1,1]){c.beginPath();c.arc(sd*96,-166,6,0,TAU);c.strokeStyle=OUT;c.lineWidth=4.4;c.stroke();c.strokeStyle=P.met[2];c.lineWidth=2;c.stroke()}
  /* the hearth before the mouth: a worn threshold slab and a step below it */
  {c.beginPath();c.ellipse(0,14,82,16,0,0,Math.PI);c.lineTo(-82,9);c.ellipse(0,9,82,16,0,Math.PI,0,true);c.closePath();fs(c,ST[1],OUT,2.4);c.beginPath();c.ellipse(0,9,82,16,0,0,TAU);fs(c,ST[2],OUT,2.4);
    for(let i=0;i<6;i++){const a=.25+i*.5;line(c,Math.cos(a)*82,9+Math.sin(a)*16,Math.cos(a)*58,9+Math.sin(a)*11,'rgba(8,4,14,.35)',1.2)}
    c.beginPath();c.ellipse(0,-1,58,11,0,0,Math.PI);c.lineTo(-58,-5);c.ellipse(0,-5,58,11,0,Math.PI,0,true);c.closePath();fs(c,ST[1],OUT,2.2);c.beginPath();c.ellipse(0,-5,58,11,0,0,TAU);fs(c,ST[3],OUT,2.2);
    c.save();c.beginPath();c.ellipse(0,-5,58,11,0,0,TAU);c.clip();glow(c,0,-14,50,P.lr,.55);for(let i=0;i<5;i++){c.fillStyle='rgba(8,4,14,.25)';ell(c,-40+R()*80,-6+R()*8,3+R()*6,1+R()*1.2);c.fill()}c.restore();
    c.beginPath();c.ellipse(0,-5,58,11,0,Math.PI*1.05,Math.PI*1.6);rd5_st(c,'rgba(255,236,220,.18)',1.4)}
  /* shade: under the brow band and the moustache, and the fire's light from below */
  c.save();c.globalAlpha=.35;line(c,-80,-166,80,-166,'#0c060e',4);c.globalAlpha=1;c.restore();
  glow(c,0,-100,56,P.lr,.28);for(const sd of[-1,1])glow(c,sd*50,-50,30,P.lr,.25);
  /* broken pillars: a tall one on the left, a stump on the right with its drum fallen */
  const pillar=(x,yb,h,w,brk)=>{rr(c,x-w/2-7,yb-12,w+14,14,2);fs(c,ST[2],OUT,2.2);rr(c,x-w/2-7,yb-12,w+14,4,2);rd5_fl(c,ST[3]);
    const top=[];for(let i=0;i<=6;i++)top.push(x-w/2+w*i/6,yb-12-h+(i%2?brk:0)+(R()-.5)*brk);
    poly(c,[x-w/2,yb-12].concat(top,[x+w/2,yb-12]));fs(c,ST[2],OUT,2.6);
    poly(c,[x-w/2,yb-12].concat(top.slice(0,6),[x-w/6,yb-12]));rd5_fl(c,ST[3]);poly(c,[x-w/2,yb-12].concat(top.slice(0,2),[x-w/3,yb-12]));rd5_fl(c,ST[4]);
    poly(c,[x+w/6,yb-12].concat(top.slice(8),[x+w/2,yb-12]));rd5_fl(c,ST[1]);
    for(let y=yb-12-30;y>yb-12-h+brk;y-=30){line(c,x-w/2,y,x+w/2,y,'rgba(8,4,14,.55)',1.6);line(c,x-w/2,y-2,x+w/2,y-2,'rgba(255,236,220,.12)',1)}
    for(let i=1;i<4;i++)line(c,x-w/2+w*i/4,yb-14,x-w/2+w*i/4,yb-10-h+brk*1.4,'rgba(8,4,14,.25)',1.2);
    rr(c,x-w/2-2,yb-12-h*.55,w+4,8,2);fs(c,BR[1],OUT,1.6);line(c,x-w/2,yb-12-h*.55+2.5,x+w/2,yb-12-h*.55+2.5,BR[2],1.2);
    c.strokeStyle='rgba(8,4,14,.6)';c.lineWidth=1.3;c.beginPath();for(let i=0;i<3;i++){const yy=yb-12-h*.38-i*10;c.moveTo(x-6,yy);c.lineTo(x,yy-6);c.lineTo(x+6,yy)}c.stroke();
    return top};
  const pl=pillar(-160,30,168,34,10),pr=pillar(164,26,94,34,12);
  /* chains: from the helmet rings to the pillars, one snapped and dangling */
  const ch1=rd5_chain(c,-96,-166,-150,-150,26,P.met[2],P.met[1]);
  rd5_chain(c,96,-166,138,-120,20,P.met[2],P.met[1]);
  for(const q of[[-150,-150]]){c.beginPath();c.arc(q[0],q[1],5,0,TAU);c.strokeStyle=OUT;c.lineWidth=4;c.stroke();c.strokeStyle=P.met[2];c.lineWidth=1.8;c.stroke()}
  /* the fallen drum and capital */
  {const x=126,y=54;c.beginPath();c.ellipse(x+20,y-12,10,16,0,0,TAU);fs(c,ST[2],OUT,2);poly(c,[x-20,y-28,x+20,y-28,x+20,y+4,x-20,y+4]);fs(c,ST[3],OUT,2.2);
    c.beginPath();c.ellipse(x-20,y-12,10,16,0,0,TAU);fs(c,ST[4],OUT,2);c.beginPath();c.ellipse(x-20,y-12,5,9,0,0,TAU);rd5_st(c,'rgba(8,4,14,.4)',1.2);
    line(c,x-10,y-28,x+18,y-28,'rgba(255,236,220,.2)',1.4);for(let i=0;i<3;i++)line(c,x-14,y-20+i*8,x+18,y-20+i*8,'rgba(8,4,14,.25)',1.1)}
  /* the anvil on its block, a hammer leaning on it, tongs, ingots */
  {const x=86,y=44;rd5_soft(c,x,y+4,46,10,.4);
    poly(c,[x-24,y,x-22,y-26,x+22,y-26,x+24,y]);fs(c,ST[2],OUT,2.4);poly(c,[x-22,y-26,x+22,y-26,x+20,y-32,x-20,y-32]);fs(c,ST[4],OUT,2);line(c,x-22,y-16,x+22,y-16,'rgba(8,4,14,.35)',1.2);
    const A=[x-40,y-50,x-24,y-52,x+30,y-52,x+34,y-44,x+14,y-42,x+10,y-36,x+18,y-32,x-16,y-32,x-10,y-36,x-14,y-42,x-30,y-44];poly(c,A);fs(c,P.met[1],OUT,2.6);
    poly(c,[x-40,y-50,x-24,y-52,x+30,y-52,x+33,y-48,x-28,y-47]);rd5_fl(c,P.met[2]);poly(c,[x+14,y-42,x+34,y-44,x+30,y-52,x+33,y-48]);rd5_fl(c,P.met[0]);
    line(c,x-22,y-50.5,x+24,y-50.5,D?'#9a8a8e':'#c8c6d6',1.2);c.fillStyle=OUT;rr(c,x+16,y-51,5,3,1);c.fill();
    if(!D){glow(c,x+4,y-52,16,'255,160,80',.35)}else{c.fillStyle='rgba(140,12,16,.8)';ell(c,x-6,y-51,9,2);c.fill();drip(c,x+2,y-46,7,1.3);drawSkull(c,x+6,y-60,.6)}
    rd5_hammer(c,x+30,y+2,48,.42,P,1.1);
    line(c,x-34,y+6,x-28,y-34,OUT,4);line(c,x-34,y+6,x-28,y-34,P.met[1],2);line(c,x-30,y+6,x-26,y-34,OUT,4);line(c,x-30,y+6,x-26,y-34,P.met[2],2);
    for(const q of[[x+56,y+16],[x+68,y+14],[x+62,y+8]]){poly(c,[q[0]-8,q[1],q[0]-6,q[1]-4,q[0]+6,q[1]-4,q[0]+8,q[1]]);fs(c,BR[1],OUT,1.4);line(c,q[0]-5,q[1]-3,q[0]+5,q[1]-3,BR[2],1)}}
  /* the bellows by the mouth, its nose to the fire */
  {const x=-112,y=30;c.save();c.translate(x,y);c.rotate(-.1);
    rd5_soft(c,0,8,44,8,.35);
    c.beginPath();c.moveTo(-38,4);c.quadraticCurveTo(-8,14,30,6);c.lineTo(30,2);c.quadraticCurveTo(-8,6,-40,-2);c.closePath();fs(c,P.wood[0],OUT,2.2);
    for(let i=0;i<5;i++){const xx=-30+i*12,t0=-14+i*2.2,b0=6-i*.6;c.beginPath();c.moveTo(xx,t0);c.quadraticCurveTo(xx+7,(t0+b0)/2,xx,b0);rd5_st(c,OUT,3);rd5_st(c,D?'#4a3a34':'#8a6446',1.8)}
    c.beginPath();c.moveTo(-42,-10);c.quadraticCurveTo(-8,-30,30,-4);c.lineTo(30,0);c.quadraticCurveTo(-8,-20,-42,-4);c.closePath();fs(c,P.wood[1],OUT,2.4);
    c.beginPath();c.moveTo(-38,-11);c.quadraticCurveTo(-8,-29,24,-7);rd5_st(c,P.wood[2],1.6);
    for(const q of[[-26,-17],[-2,-19],[18,-10]]){c.fillStyle=P.met[2];ell(c,q[0],q[1],1.8,1.8);c.fill()}
    poly(c,[28,-5,54,0,54,4,28,4]);fs(c,P.met[1],OUT,2);line(c,30,-2,52,1,P.met[2],1.2);
    line(c,-42,-7,-60,-16,OUT,5);line(c,-42,-7,-60,-16,P.wood[1],2.8);line(c,-40,2,-60,6,OUT,5);line(c,-40,2,-60,6,P.wood[1],2.8);
    c.restore()}
  /* the slag heap: glassy lumps with fire in them, scraps of iron */
  {const L=[];for(let i=0;i<20;i++){const a=R()*Math.PI,r=R();L.push([-150+Math.cos(a)*36*r*1.2,52-Math.sin(a)*22*r,5+R()*7])}L.sort((a,b)=>a[1]-b[1]);
    rd5_soft(c,-150,56,48,12,.4);
    for(const q of L){const x=q[0],y=q[1],s=q[2],p=[];for(let k=0;k<6;k++){const a=k/6*TAU+R()*.5;p.push(x+Math.cos(a)*s*(.8+R()*.3),y+Math.sin(a)*s*.62)}
      poly(c,p);fs(c,R()<.5?P.ob[1]:P.ob[2],OUT,1.3);c.fillStyle=P.obh;ell(c,x-s*.3,y-s*.3,s*.35,s*.14);c.fill();if(R()<.35){c.fillStyle=FIRE[2];ell(c,x+s*.2,y+s*.1,s*.25,s*.15);c.fill()}}
    line(c,-176,50,-150,42,OUT,4);line(c,-176,50,-150,42,P.met[1],2);line(c,-130,54,-118,40,OUT,4);line(c,-130,54,-118,40,P.met[2],2);glow(c,-150,44,22,P.lr,.25)}
  /* a broken shield against the left pillar */
  {const x=-190,y=40;c.beginPath();c.arc(x,y-14,16,.3,TAU-.9);c.lineTo(x+4,y-14);c.closePath();fs(c,D?'#3a2a26':'#6a4a32',OUT,2.2);c.beginPath();c.arc(x,y-14,11,.3,TAU-.9);rd5_st(c,BR[1],2.4);
    c.beginPath();c.arc(x,y-14,4.6,0,TAU);fs(c,BR[1],OUT,1.4);c.fillStyle=BR[2];ell(c,x-1.4,y-15.6,1.6,1.2);c.fill()}
  /* rubble, ash, scree so it all sits in the ground */
  rd5_drift(c,R,P,[[-188,32,18,8],[-120,46,22,8],[186,30,20,8],[40,54,20,7],[-60,52,18,6],[150,56,16,6]]);
  rd5_scree(c,R,P,0,34,196,30,70,2,7,.4,(x,y)=>Math.abs(x)>110||y>34);
  for(const q of[[-196,48,10,0],[188,46,11,1],[-60,40,8,0],[46,58,6,0],[178,58,7,1]]){c.fillStyle='rgba(10,6,16,.35)';ell(c,q[0]+3,q[1]+2,q[2]*1.1,q[2]*.35);c.fill();rd5_boulder(c,R,P,q[0],q[1],q[2],1.7,q[3])}
  rd5_speck(c,R,P,0,40,200,30,50);rd5_obs(c,P,200,52,.6,true);
  if(D){/* the dead world: skulls in the slag and on the pillar, cages swinging from the chains, blood from the mouth */
    for(const q of[[-162,40,.7],[-140,46,.62],[-150,32,.66],[-120,52,.55],[-176,50,.5]])drawSkull(c,q[0],q[1],q[2]);
    drawSkull(c,-160,pl[7]-8,.75);drawSkull(c,-150,pl[11]-6,.6);
    {const p=ch1(.5);line(c,p[0],p[1],p[0],p[1]+10,'#8a8f98',1.5);rd5_cage(c,p[0],p[1]+16,.95)}
    line(c,120,-136,120,-110,'#8a8f98',1.5);rd5_cage(c,120,-102,.85);
    for(const x of[-36,-18,6,26,38]){drip(c,x,-104+Math.abs(x)*.2,8+R()*10,1.6)}
    for(const q of[[-84,60,18,.3],[60,64,16,-.2],[-30,62,14,.6]])rd5_bone(c,q[0],q[1],q[2],q[3],BONE2,2.4);
    c.fillStyle='rgba(120,10,14,.5)';ell(c,0,0,40,6);c.fill()}
}
function rd5_forgeLive(c,t,D,q){const P=rd5_pal(D),FIRE=D?['#3a0508','#8e0f14','#ff3b2f','#ffb4a4']:['#9a2a08','#e2551c','#ffb23a','#fff0b0'];t+=(q&&q.ph)||0;
  const pu=.5+.5*Math.sin(t*2.2)*Math.sin(t*1.3+.7);
  glow(c,0,-30,90,P.lr,.18+.24*pu);
  /* flames licking inside the mouth */
  c.save();c.beginPath();c.moveTo(-44,-8);c.lineTo(-44,-60);c.arc(0,-60,44,Math.PI,0);c.lineTo(44,-8);c.closePath();c.clip();
  for(let i=0;i<4;i++){const x=-27+i*18,h=30+12*Math.sin(t*6+i*1.9)+7*Math.sin(t*9.3+i),w=10+Math.sin(t*4+i)*1.5,lean=Math.sin(t*3+i*2)*5;
    rd5_flame(c,x,-6,w,h,lean);c.fillStyle=FIRE[2];c.fill();rd5_flame(c,x,-6,w*.5,h*.6,lean*.6);c.fillStyle=FIRE[3];c.fill()}
  c.globalAlpha=1;c.restore();
  /* the eyes smoulder */
  c.save();c.globalCompositeOperation='lighter';for(const sd of[-1,1]){c.fillStyle=`rgba(${P.lr},${.25+.3*pu})`;ell(c,sd*33,-149,9,4.6);c.fill()}
  /* embers rising out of the mouth */
  for(let i=0;i<10;i++){const f=(t*.38+rd5_h(i+80)*3.3)%1,sd=rd5_h(i+81)<.5?-1:1,x=sd*(10+rd5_h(i+82)*26+f*f*90)+Math.sin(f*7+i)*6,y=-24-f*96+f*f*10,a=f<.1?f*10:1-f;
    c.fillStyle=`rgba(${P.lr},${.4*a})`;ell(c,x,y,3,3);c.fill();c.fillStyle=P.ember[1];c.globalAlpha=a;ell(c,x,y,1.2,1.2);c.fill();c.globalAlpha=1}
  c.restore();
  /* smoke curling out over the moustache */
  for(let i=0;i<3;i++){const f=(t*.14+i/3)%1;rd5_puff(c,Math.sin(f*4+i)*12+f*36,-110-f*140,10+f*26,D?'90,24,26':'70,62,76',Math.min(1,f*5)*(1-f)*.45)}
}
SCENE_ART.forge={box:[-210,-240,210,70],foot:[190,65],
  draw(c,D,R){rd5_guard(c,()=>rd5_forge(c,D,R||rng(5)))},
  live(c,t,D,q){rd5_guard(c,()=>rd5_forgeLive(c,t,D,q))}};

/* ================= 4. the obsidian shards ================= */
/* each shard: base x, base y, height, width, lean (radians), tip offset (0..1 across) */
const rd5_SH=[[-64,-12,92,26,-.5,.3],[66,-10,82,24,.58,.7],[-6,-8,206,50,.07,.42],[-40,-2,150,38,-.3,.35],[38,-4,132,36,.36,.62],[-74,14,40,18,-.7,.3],[80,14,34,16,.7,.7],[-22,18,62,24,-.18,.4],[22,22,48,22,.28,.6],[52,30,22,12,.4,.6],[-48,30,26,13,-.4,.4]];
let rd5_SCK=null;
/* the magma cracks round the base (fixed positions, so live can pulse them) */
function rd5_shCracks(){if(rd5_SCK)return rd5_SCK;const R=rng(71),out=[];
  for(const q of[[-104,30,32,.1],[-74,38,30,-.1],[-36,38,34,.05],[4,40,30,-.05],[60,38,30,.1],[94,30,22,-.3]]){const pts=[q[0],q[1]];let x=q[0],y=q[1];
    for(let i=0;i<7;i++){const a=q[3]+(i%2?.7:-.7)*(.5+R()*.6);x+=Math.cos(a)*q[2]/7;y+=Math.sin(a)*q[2]/7*.5;pts.push(x,y)}out.push(pts);
    const k=2*(2+(R()*3|0)),bx=pts[k],by=pts[k+1];out.push([bx,by,bx+4+R()*4,by+(R()<.5?-4:4),bx+8+R()*5,by+(R()-.5)*6])}
  return rd5_SCK=out}
function rd5_shard(c,P,D,s,R,big){const bx=s[0],by=s[1],h=s[2],w=s[3],lean=s[4],tf=s[5];
  const tx=bx+Math.sin(lean)*h,ty=by-Math.cos(lean)*h,ux=Math.cos(lean),uy=Math.sin(lean),
    bl=[bx-ux*w/2,by-uy*w/2],br=[bx+ux*w/2,by+uy*w/2],rb=[bx-ux*w*(.5-tf)*.9+ux*w*.04,by-uy*w*(.5-tf)*.9+2],
    ml=[bl[0]+(tx-bl[0])*.55-ux*w*.08,bl[1]+(ty-bl[1])*.55-uy*w*.08],mr=[br[0]+(tx-br[0])*.5+ux*w*.06,br[1]+(ty-br[1])*.5+uy*w*.06],
    ch=[tx-ux*w*.16+Math.sin(lean)*h*.08,ty+Math.cos(lean)*h*.08];
  const out=[bl[0],bl[1],ml[0],ml[1],ch[0],ch[1],tx,ty,mr[0],mr[1],br[0],br[1]];
  poly(c,out);fs(c,P.ob[1],null);
  /* the lit left face with a glossy gradient, the dark right face, a sliver of rim light */
  {const g=c.createLinearGradient(bl[0],bl[1],tx,ty);g.addColorStop(0,P.ob[2]);g.addColorStop(.55,P.ob[3]);g.addColorStop(1,D?'#5a4048':'#6a5a8a');
    poly(c,[bl[0],bl[1],ml[0],ml[1],ch[0],ch[1],tx,ty,rb[0],rb[1]]);c.fillStyle=g;c.fill()}
  poly(c,[rb[0],rb[1],tx,ty,mr[0],mr[1],br[0],br[1]]);rd5_fl(c,P.ob[0]);
  {const k=[rb[0]+(br[0]-rb[0])*.62,rb[1]+(br[1]-rb[1])*.62];poly(c,[k[0],k[1],tx+(mr[0]-tx)*.25,ty+(mr[1]-ty)*.25,mr[0],mr[1],br[0],br[1]]);rd5_fl(c,P.ob[1])}
  poly(c,[ml[0],ml[1],ch[0],ch[1],tx,ty]);rd5_fl(c,D?'#6a5258':'#7d6ea0');
  /* glints: a bright streak along the ridge, a blue edge on the right, curved ripples of the fracture */
  c.lineCap='round';line(c,rb[0]+(tx-rb[0])*.08,rb[1]+(ty-rb[1])*.08,rb[0]+(tx-rb[0])*.92,rb[1]+(ty-rb[1])*.92,P.obh,big?2.2:1.5);
  line(c,mr[0]+(br[0]-mr[0])*.1,mr[1]+(br[1]-mr[1])*.1,tx+(mr[0]-tx)*.1,ty+(mr[1]-ty)*.1,P.obb,big?2.4:1.6);
  for(let i=0;i<(big?5:2);i++){const f=.15+i*.16+R()*.05,ax=bl[0]+(tx-bl[0])*f,ay=bl[1]+(ty-bl[1])*f,bx2=rb[0]+(tx-rb[0])*f,by2=rb[1]+(ty-rb[1])*f;
    c.beginPath();c.moveTo(ax+1,ay);c.quadraticCurveTo((ax+bx2)/2+ux*2-uy*0,(ay+by2)/2-6,bx2-1,by2);rd5_st(c,D?'rgba(236,206,196,.16)':'rgba(214,192,255,.22)',1.1)}
  for(let i=0;i<(big?3:1);i++){const f=.2+i*.25+R()*.05,ax=rb[0]+(tx-rb[0])*f,ay=rb[1]+(ty-rb[1])*f,bx2=br[0]+(mr[0]-br[0])*f*1.6,by2=br[1]+(mr[1]-br[1])*f*1.6;
    c.beginPath();c.moveTo(ax+1,ay);c.quadraticCurveTo((ax+bx2)/2,(ay+by2)/2-5,bx2-1,by2);rd5_st(c,'rgba(120,150,255,.14)',1)}
  if(big){const sx=rb[0]+(tx-rb[0])*.7-ux*3,sy=rb[1]+(ty-rb[1])*.7;c.fillStyle='#fff';poly(c,[sx,sy-6,sx+1.2,sy-1.2,sx+6,sy,sx+1.2,sy+1.2,sx,sy+6,sx-1.2,sy+1.2,sx-6,sy,sx-1.2,sy-1.2]);c.fill()}
  /* the fire under it lights its foot */
  {const g=c.createLinearGradient(bx,by,bx,by-Math.min(34,h*.4));g.addColorStop(0,D?'rgba(200,30,30,.4)':'rgba(255,120,40,.38)');g.addColorStop(1,'rgba(255,120,40,0)');poly(c,out);c.fillStyle=g;c.fill()}
  poly(c,out);rd5_st(c,OUT,big?3:2.2);
  return{tx,ty,rb}}
function rd5_shards(c,D,R){const P=rd5_pal(D);c.lineJoin='round';c.lineCap='round';
  rd5_soft(c,0,12,114,32,.55);rd5_soft(c,0,14,90,26,.35,D?'60,4,8':'70,26,10');
  /* the mound they burst out of: cracked black rock */
  {const m=[-104,22,-96,4,-70,-12,-30,-20,20,-20,64,-14,96,2,106,22,80,36,30,42,-30,42,-80,36];rd5_sm(c,m);fs(c,P.rk[2],OUT,2.6);
    c.save();rd5_sm(c,m);c.clip();{const g=c.createLinearGradient(-100,0,100,0);g.addColorStop(0,'rgba(255,236,220,.1)');g.addColorStop(1,'rgba(8,4,14,.35)');c.fillStyle=g;c.fillRect(-110,-30,220,80)}
    for(let i=0;i<30;i++){const x=-96+R()*192,y=-14+R()*52;line(c,x,y,x+4+R()*8,y+(R()-.5)*2,'rgba(8,4,14,.45)',1.2);line(c,x+1,y-1.6,x+3+R()*5,y-1.6,'rgba(255,236,220,.08)',1)}
    c.restore()}
  for(const p of rd5_shCracks()){const br=p.length<10;rd5_line(c,p);rd5_st(c,`rgba(${P.lr},.25)`,br?5:8);rd5_st(c,'rgba(8,3,6,.85)',br?3:4);rd5_st(c,P.lv[2],br?1.4:2);rd5_st(c,P.lv[4],br?.6:.9)}
  glow(c,0,14,34,P.lr,.32);
  /* the shards, back to front */
  const L=rd5_SH.slice().sort((a,b)=>a[1]-b[1]);for(const s of L)rd5_shard(c,P,D,s,R,s[2]>120);
  /* fragments, ash and scree at the foot */
  rd5_drift(c,R,P,[[-100,34,16,7],[98,32,16,7],[-60,42,18,5],[50,42,16,5]]);
  for(const q of[[-96,46,.5,0],[86,48,.45,1],[-18,48,.36,0],[34,48,.34,1]])rd5_obs(c,P,q[0],q[1],q[2],q[3]);
  rd5_scree(c,R,P,0,24,112,20,40,1.8,5,.6,(x,y)=>y>26||Math.abs(x)>96);rd5_speck(c,R,P,0,30,106,12,30);
  for(const q of[[-106,30],[104,26]]){c.fillStyle='rgba(10,6,16,.35)';ell(c,q[0]+3,q[1]+2,8,3);c.fill();rd5_boulder(c,R,P,q[0],q[1],7,1.6,q[0]>0)}
  if(D){/* the dead world: a skeleton slumped against the big shard, blood down the glass, skulls in the fragments */
    c.fillStyle='rgba(120,10,14,.8)';poly(c,[-10,-150,-6,-150,-4,-70,-8,-40,-12,-60]);c.fill();drip(c,-8,-40,8,1.5);poly(c,[34,-80,38,-82,40,-40,36,-30]);c.fill();
    rd5_ribs(c,-58,40,.6,false);drawSkull(c,40,36,.62);drawSkull(c,-90,42,.55);drawSkull(c,88,40,.5);
    for(const q of[[16,42,16,.2],[-20,43,14,-.4],[70,42,12,.5]])rd5_bone(c,q[0],q[1],q[2],q[3],BONE2,2.2);
    /* a skull spiked on a small shard's tip */
    {const sh=rd5_SH[7],tx=sh[0]+Math.sin(sh[4])*sh[2],ty=sh[1]-Math.cos(sh[4])*sh[2];drawSkull(c,tx+1,ty+9,.62);poly(c,[tx-2,ty+4,tx,ty-2,tx+2.4,ty+4]);fs(c,P.ob[3],OUT,1.2);drip(c,tx+1,ty+14,7,1.3)}}
}
function rd5_shardsLive(c,t,D,q){const P=rd5_pal(D);t+=(q&&q.ph)||0;const pu=.5+.5*Math.sin(t*1.9);
  c.save();c.globalCompositeOperation='lighter';c.lineCap='round';c.lineJoin='round';
  /* the cracks breathe */
  for(const p of rd5_shCracks()){rd5_line(c,p);c.strokeStyle=`rgba(${P.lr2},${.12+.32*pu})`;c.lineWidth=p.length<10?1.6:2.4;c.stroke()}
  /* a glint climbing the big shard */
  {const s=rd5_SH[2],f=(t*.22)%1,lean=s[4],h=s[2],tx=s[0]+Math.sin(lean)*h,ty=s[1]-Math.cos(lean)*h,x0=s[0]-6,y0=s[1],x=x0+(tx-x0)*f,y=y0+(ty-y0)*f,a=Math.sin(f*Math.PI)*.7;
    c.strokeStyle=`rgba(230,215,255,${a})`;c.lineWidth=3;c.beginPath();c.moveTo(x-(tx-x0)*.06,y-(ty-y0)*.06);c.lineTo(x+(tx-x0)*.06,y+(ty-y0)*.06);c.stroke()}
  /* heat specks rising from the cracks */
  for(let i=0;i<5;i++){const f=(t*.3+rd5_h(i+90))%1,x=-80+rd5_h(i+91)*160+Math.sin(f*6+i)*6,y=24-f*90;c.fillStyle=`rgba(${P.lr2},${(1-f)*.8})`;ell(c,x,y,1.4,1.4);c.fill()}
  c.restore();glow(c,0,20,60,P.lr,.1+.18*pu)}
SCENE_ART.shards={box:[-120,-220,120,50],foot:[100,45],
  draw(c,D,R){rd5_guard(c,()=>rd5_shards(c,D,R||rng(5)))},
  live(c,t,D,q){rd5_guard(c,()=>rd5_shardsLive(c,t,D,q))}};

/* ================= 5. the basalt columns ================= */
/* each column: centre x, base y, height, radius (a hexagon with points left and right, squashed for the view) */
const rd5_CL=(()=>{const o=[],R=rng(83);
  const rows=[[-26,[[-62,124],[-22,140],[18,126],[58,100]]],[-12,[[-102,86],[-82,112],[-42,118],[-2,110],[38,104],[78,82],[112,62]]],
    [4,[[-122,56],[-62,84],[-22,74],[18,86],[58,66],[98,52],[132,36]]],[20,[[-102,36],[-42,48],[-2,40],[38,46],[78,32],[116,24]]],[34,[[-72,20],[-22,24],[18,16],[58,20],[-128,14],[100,12]]]];
  for(const r of rows)for(const q of r[1])o.push([q[0]+(R()-.5)*4,r[0]+(R()-.5)*3,q[1]*(.92+R()*.12),19+R()*3,R()]);
  return o})();
/* the steam's sources: joints between the columns, and two vents glowing at the foot */
const rd5_CST=[[-44,-104],[38,-128],[78,-62],[-92,-54]],rd5_CVN=[[-46,40],[78,38]];
function rd5_col(c,P,D,x,yb,h,r,k,R){const sq=.5,s3=.866,yt=yb-h,hx=[];for(let i=0;i<6;i++){const a=i*Math.PI/3;hx.push(x+Math.cos(a)*r,yt+Math.sin(a)*r*sq)}
  const lit=clamp(.62-x/260,0,1),C=P.rk,cl=clamp(Math.round(2+lit*3),2,5);
  /* the three faces we see: left (lit), front, right (shaded) */
  const F=(i0,i1,col)=>{poly(c,[hx[2*i0],hx[2*i0+1],hx[2*i1],hx[2*i1+1],hx[2*i1],hx[2*i1+1]+h,hx[2*i0],hx[2*i0+1]+h]);fs(c,col,OUT,2.2)};
  F(3,2,C[cl]);poly(c,[hx[6],hx[7],hx[4],hx[5],hx[4],hx[5]+h,hx[6],hx[7]+h]);rd5_fl(c,'rgba(255,236,220,'+(.07+lit*.12)+')');F(2,1,C[cl-1]);F(1,0,C[Math.max(0,cl-2)]);poly(c,[hx[2],hx[3],hx[0],hx[1],hx[0],hx[1]+h,hx[2],hx[3]+h]);rd5_fl(c,'rgba(8,4,14,.34)');
  /* cross joints, a vertical crack, wear on the edges */
  const nj=1+(h/45|0);for(let j=0;j<nj;j++){const f=.2+R()*.7,yy=h*f;
    c.beginPath();c.moveTo(hx[6],hx[7]+yy);c.lineTo(hx[4],hx[5]+yy+(R()-.5)*2);c.lineTo(hx[2],hx[3]+yy+(R()-.5)*2);c.lineTo(hx[0],hx[1]+yy);rd5_st(c,'rgba(8,4,14,.55)',1.5);
    c.beginPath();c.moveTo(hx[6]+1,hx[7]+yy-1.6);c.lineTo(hx[4],hx[5]+yy-1.6);rd5_st(c,'rgba(255,236,220,.13)',1)}
  if(R()<.6){const xx=hx[4]+(hx[2]-hx[4])*(.3+R()*.4),y0=hx[5]+h*R()*.4;line(c,xx,y0,xx+(R()-.5)*4,y0+12+R()*20,'rgba(8,4,14,.45)',1.2)}
  line(c,hx[4]+1,hx[5]+2,hx[4]+1,hx[5]+h-2,'rgba(255,236,220,.12)',1.2);
  {const g=c.createLinearGradient(0,yb-Math.min(40,h),0,yb+r*sq);g.addColorStop(0,'rgba(8,4,14,0)');g.addColorStop(1,'rgba(8,4,14,.4)');poly(c,[hx[6],hx[7],hx[4],hx[5],hx[2],hx[3],hx[0],hx[1],hx[0],hx[1]+h,hx[2],hx[3]+h,hx[4],hx[5]+h,hx[6],hx[7]+h]);c.fillStyle=g;c.fill()}
  if(D){/* the dead world: dark stains running down from the top */
    for(let i=0;i<2;i++){const f=.15+R()*.7,xa=hx[6]+(hx[0]-hx[6])*f,ya=yt+Math.abs(f-.5)*-r*sq+r*sq*.9,len=14+R()*h*.6;c.fillStyle=R()<.5?'rgba(110,10,14,.55)':'rgba(16,6,8,.5)';
      c.beginPath();c.moveTo(xa-3,ya);c.lineTo(xa+3,ya);c.lineTo(xa+1.5,ya+len);c.quadraticCurveTo(xa,ya+len+4,xa-1.5,ya+len);c.closePath();c.fill()}}
  /* the top: a hexagon dusted with ash, chipped */
  poly(c,hx);fs(c,lit>.45?(D?'#6e5e64':'#7e7288'):C[Math.min(5,cl+1)],OUT,2.2);
  poly(c,[hx[6],hx[7],hx[8],hx[9],hx[10],hx[11],hx[0],hx[1],x+r*.2,yt+r*sq*.2,x-r*.4,yt+r*sq*.15]);rd5_fl(c,'rgba(255,236,220,.1)');
  {const ir=.62;poly(c,[x+(hx[0]-x)*ir,yt+(hx[1]-yt)*ir,x+(hx[2]-x)*ir,yt+(hx[3]-yt)*ir,x+(hx[4]-x)*ir,yt+(hx[5]-yt)*ir,x+(hx[6]-x)*ir,yt+(hx[7]-yt)*ir,x+(hx[8]-x)*ir,yt+(hx[9]-yt)*ir,x+(hx[10]-x)*ir,yt+(hx[11]-yt)*ir]);rd5_fl(c,'rgba(8,4,14,.12)')}
  line(c,hx[6]+2,hx[7],hx[8]+1,hx[9]+1,'rgba(255,236,220,.25)',1.3);line(c,hx[8]+1,hx[9]+1,hx[10]-1,hx[11]+1,'rgba(255,236,220,.18)',1.2);
  if(k<.7){const ac=D?'rgba(226,218,196,':'rgba(176,168,182,';for(let i=0;i<3+(k*4|0);i++){c.fillStyle=ac+(.35+R()*.25)+')';const ax=x+(R()-.6)*r*1.1,ay=yt+(R()-.5)*r*sq*.9;
      c.beginPath();c.ellipse(ax,ay,r*(.12+R()*.22),r*sq*(.08+R()*.14),(R()-.5)*.6,0,TAU);c.fill()}}
  if(R()<.45){const i=R()<.5?0:3,ex=hx[2*i],ey=hx[2*i+1],sd=i?-1:1;poly(c,[ex,ey,ex-sd*r*.3,ey-r*sq*.25,ex-sd*r*.34,ey+r*sq*.3,ex,ey+6]);fs(c,C[Math.max(1,cl-1)],OUT,1.4)}
  if(k>.3&&k<.55){rd5_peb(c,R,x+r*.25,yt+r*sq*.1,3.4,C[3],C[5],1.1);rd5_peb(c,R,x-r*.2,yt+r*sq*.3,2.4,C[2],C[4],1)}
  if(D&&R()<.3){c.fillStyle='rgba(120,10,14,.75)';ell(c,x+r*.1,yt+r*sq*.15,r*.45,r*sq*.3);c.fill()}
  return hx}
function rd5_columns(c,D,R){const P=rd5_pal(D);c.lineJoin='round';c.lineCap='round';
  rd5_soft(c,0,14,152,38,.55);
  /* the ground they stand on: a low bed of broken basalt */
  {const m=[-150,26,-140,4,-100,-22,-40,-36,30,-36,96,-24,146,0,156,26,120,44,40,52,-40,52,-120,44];rd5_sm(c,m);fs(c,P.rk[2],OUT,2.4)}
  /* the columns, back to front */
  const L=rd5_CL.slice().sort((a,b)=>a[1]-b[1]);const tops=[];
  for(const q of L){const hx=rd5_col(c,P,D,q[0],q[1],q[2],q[3],q[4],R);tops.push([q[0],q[1]-q[2],q[3],q[2]])}
  /* fallen pieces and rubble, ash drifted against the feet */
  for(const q of[[-138,40,16,.4],[134,40,14,-.3],[-30,52,12,.2]]){c.save();c.translate(q[0],q[1]);c.rotate(q[3]);const r=q[2]*.6;
    poly(c,[-q[2],-r,q[2],-r,q[2],r*.5,-q[2],r*.5]);fs(c,P.rk[3],OUT,2);c.beginPath();c.ellipse(q[2],-r*.25,r*.5,r*.75,0,0,TAU);fs(c,P.rk[4],OUT,1.6);
    line(c,-q[2]+2,-r+2,q[2]-2,-r+2,'rgba(255,236,220,.14)',1.2);c.restore()}
  rd5_drift(c,R,P,[[-136,44,18,8],[-80,48,24,7],[0,50,28,6],[80,48,24,7],[134,42,18,7],[-110,30,16,6],[118,30,16,6]]);
  rd5_scree(c,R,P,0,38,148,16,50,2,5.5,.3,(x,y)=>y>36);rd5_speck(c,R,P,0,44,150,12,30);
  /* steam rising from the joints: their mouths glow faintly */
  for(const v of rd5_CVN){ell(c,v[0],v[1],9,3);fs(c,'#140a0c',OUT,1.6);ell(c,v[0],v[1]+.4,6,1.6);rd5_fl(c,P.lv[3]);c.fillStyle=P.lv[5];ell(c,v[0]-1,v[1],2.6,.7);c.fill();glow(c,v[0],v[1]-4,16,P.lr,.45);
    for(const sd of[-1,1])rd5_crack(c,R,P,v[0]+sd*8,v[1]+1,12+R()*8,sd<0?Math.PI:0,.9,.4)}
  if(D){/* the dead world: skulls on the tops, bones in the rubble, a head on a stake */
    const tp=tops.slice().sort((a,b)=>a[1]-b[1]);for(const k of[0,3,8]){const q=tp[k];if(q)drawSkull(c,q[0]+2,q[1]-4,.62)}
    for(const q of[[-60,52,16,.3],[50,52,14,-.4],[118,50,14,.1]])rd5_bone(c,q[0],q[1],q[2],q[3],BONE2,2.2);
    drawSkull(c,-104,46,.6);line(c,146,52,148,6,OUT,5);line(c,146,52,148,6,'#3a2a1c',2.8);drawSkull(c,148,2,.62);drip(c,148,9,6,1.2)}
  else{rd5_char(c,P,D,-138,30,.8);rd5_obs(c,P,140,52,.55,true)}
}
function rd5_columnsLive(c,t,D,q){const P=rd5_pal(D);t+=(q&&q.ph)||0;
  for(const v of rd5_CVN){glow(c,v[0],v[1]-4,22,P.lr,.12+.18*(.5+.5*Math.sin(t*2.4+v[0])));const f=(t*.3+v[0]*.01+5)%1;rd5_puff(c,v[0]+f*10,v[1]-6-f*50,4+f*12,D?'150,60,60':'226,222,230',Math.min(1,f*5)*(1-f)*.45)}
  for(let i=0;i<rd5_CST.length;i++){const s=rd5_CST[i];for(let j=0;j<2;j++){const f=(t*.22+j*.5+i*.27)%1;
    {const x=s[0]+Math.sin(f*5+i*2)*6+f*16,y=s[1]-4-f*70,r=4+f*15,a=Math.min(1,f*5)*(1-f),col=D?'150,60,60':'230,226,236';rd5_puff(c,x,y,r*1.5,col,a*.14);rd5_puff(c,x-r*.15,y-r*.1,r*.8,col,a*.26)}}}}
SCENE_ART.columns={box:[-160,-180,160,60],foot:[140,55],
  draw(c,D,R){rd5_guard(c,()=>rd5_columns(c,D,R||rng(5)))},
  live(c,t,D,q){rd5_guard(c,()=>rd5_columnsLive(c,t,D,q))}};

/* ---------------- frost: Frostfang Pass ---------------- */
/* ==========================================================================
   Frostfang Pass: the road's big set pieces
   SCENE_ART entries, each painted once into the ground picture (draw) with a light overlay drawn every frame (live):
     peaks1, peaks2  a snowy range along the top edge of the field (peaks2: a dome, a spire and a glacier between them). Static.
     longhouse       a mountain clan's longhouse under a snowy turf roof. live: smoke from the roof, the torch's flame.
     icefall         a frozen waterfall over a dark cliff. live: a glint on the ice.
     mammoth         a woolly mammoth frozen in a block of clear ice. Static.
     crystals        a cluster of giant hexagonal ice crystals in the snow. live: glints.
   Each has its dead-world look (D). Helpers are named rd4_*. Nothing runs at load.
   ========================================================================== */
var SCENE_ART=window.SCENE_ART||(window.SCENE_ART={});

/* the road's colours: [living, dead] */
const rd4_PAL=[
 {sn:'#ffffff',sn1:'#eef4f9',sn2:'#cddcec',sn3:'#a9bfd6',snA:'rgba(132,164,204,.42)',snL:'#8ea7c0',g0:'#f1f6fa',g1:'#cddcea',
  rk0:'#a1adc1',rk0b:'#93a0b6',rk1:'#7d8aa1',rk2:'#58637f',rk2b:'#505a76',rk3:'#424b66',rk4:'#323850',
  far:'#c3cfde',far2:'#afbdd0',farS:'#f2f7fb',
  pn:'#2f6e60',pn1:'#3f8a74',pn2:'#24564b',tr:'#5a4030',pv:[['#2f6e60','#24564b','#3f8a74'],['#285f53','#1d473f','#367a66'],['#377a62','#29604d','#4c977b']],hz:'#7fa3a6',hz1:'#9bbcbd',hz2:'#6b8f99',hzO:'#56717f',
  sc:'#bcc6d4',st:['#a3adbd','#8a95a8','#c3cbd7','#7a859b'],
  mist:'236,243,250',
  i0:'#f4fcff',i1:'#cfeefb',i2:'#a6dbf1',i3:'#78bde2',i4:'#4a90c2',i5:'#2c5e8c',ig:'200,240,255',
  bone:'#e6dfc8',bone2:'#b8b09a'},
 {sn:'#c3bdc1',sn1:'#b0a9af',sn2:'#958e96',sn3:'#7b737d',snA:'rgba(60,46,60,.36)',snL:'#5c5460',g0:'#a9a6aa',g1:'#7f7b82',
  rk0:'#8e777b',rk0b:'#81696e',rk1:'#725c62',rk2:'#5a454c',rk2b:'#503e45',rk3:'#3e2e35',rk4:'#291e24',
  far:'#8a7d82',far2:'#77696f',farS:'#aaa2a7',
  pn:'#3a3036',pn1:'#4b4046',pn2:'#241c21',tr:'#2a2228',hz:'#6a5f65',hz1:'#7a6f75',hz2:'#5a4f55',hzO:'#3a3036',
  sc:'#8d8389',st:['#7a6e74','#5f5359','#9a9096','#4d4248'],
  mist:'128,102,108',
  i0:'#ffd2c8',i1:'#e3807a',i2:'#c23a3e',i3:'#952026',i4:'#62101a',i5:'#3a0810',ig:'255,90,80',
  bone:'#e6dfc8',bone2:'#b8b09a'}];

/* the foothills' rock, a little darker than the far peaks' */
const rd4_NEAR=[{rk0:'#8693ab',rk0b:'#7a88a1',rk1:'#6b7890',rk2:'#525d77',rk2b:'#4a546e',rk3:'#3c4560'},{rk0:'#7e686d',rk0b:'#735e63',rk1:'#655157',rk2:'#4e3c43',rk2b:'#46353c',rk3:'#35272d'}];

/* ---------- small drawing helpers ---------- */
function rd4_k(col){return REMAP&&typeof col==='string'?REMAP(col):col}
function rd4_pts(c,p){c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath()}
function rd4_fill(c,p,col){c.beginPath();rd4_pts(c,p);c.fillStyle=rd4_k(col);c.fill()}
function rd4_poly(c,p,col,lw,st){poly(c,p);fs(c,col,st===undefined?OUT:st,lw||2)}
function rd4_ring(c,p,lw){poly(c,p);c.strokeStyle=rd4_k(OUT);c.lineWidth=lw;c.lineJoin='round';c.stroke()}
function rd4_open(c,p,col,lw){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.strokeStyle=rd4_k(col);c.lineWidth=lw;c.lineCap='round';c.lineJoin='round';c.stroke()}
function rd4_segs(c,s,col,lw){if(!s.length)return;c.beginPath();for(let i=0;i<s.length;i+=4){c.moveTo(s[i],s[i+1]);c.lineTo(s[i+2],s[i+3])}c.strokeStyle=rd4_k(col);c.lineWidth=lw;c.lineCap='round';c.stroke()}
function rd4_beam(c,s,col,w){rd4_segs(c,s,OUT,w+2.4);rd4_segs(c,s,col,w)}
function rd4_dots(c,L,col){if(!L.length)return;c.beginPath();for(const e of L){const r=e[4]||0;c.moveTo(e[0]+Math.cos(r)*e[2],e[1]+Math.sin(r)*e[2]);c.ellipse(e[0],e[1],e[2],e[3]||e[2],r,0,TAU)}c.fillStyle=rd4_k(col);c.fill()}
function rd4_spark(c,x,y,r,col){c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r*.7,y);c.quadraticCurveTo(x,y,x,y+r);c.quadraticCurveTo(x,y,x-r*.7,y);c.quadraticCurveTo(x,y,x,y-r);c.closePath();c.fillStyle=rd4_k(col);c.fill()}
/* a closed / open path smoothed through its points */
function rd4_sm(c,p){const n=p.length>>1;c.beginPath();c.moveTo((p[2*n-2]+p[0])/2,(p[2*n-1]+p[1])/2);for(let i=0;i<n;i++){const j=(i+1)%n;c.quadraticCurveTo(p[2*i],p[2*i+1],(p[2*i]+p[2*j])/2,(p[2*i+1]+p[2*j+1])/2)}c.closePath()}
function rd4_smo(c,p){const n=p.length>>1;c.beginPath();c.moveTo(p[0],p[1]);for(let i=1;i<n-1;i++)c.quadraticCurveTo(p[2*i],p[2*i+1],(p[2*i]+p[2*i+2])/2,(p[2*i+1]+p[2*i+3])/2);c.lineTo(p[2*n-2],p[2*n-1])}
/* the point a fraction v along a polyline (by its points, not its length) */
function rd4_at(p,v){const n=p.length/2-1,f=clamp(v,0,1)*n,i=Math.min(n-1,f|0),u=f-i;return[p[i*2]+(p[i*2+2]-p[i*2])*u,p[i*2+1]+(p[i*2+3]-p[i*2+1])*u]}
/* the height of a silhouette (left foot .. summit .. right foot) at x, null outside it */
function rd4_ry(s,x){for(let i=0;i<s.length-2;i+=2){const x0=s[i],x1=s[i+2];if((x>=x0&&x<=x1)||(x>=x1&&x<=x0)){const u=(x-x0)/((x1-x0)||1);return s[i+1]+(s[i+3]-s[i+1])*u}}return null}
function rd4_lg(c,x0,y0,x1,y1,st){const g=c.createLinearGradient(x0,y0,x1,y1);for(const s of st)g.addColorStop(s[0],rd4_k(s[1]));return g}

/* a snowy pine (s=1: about 88 high, 44 wide); hz: far and hazy */
function rd4_pine(c,x,y,s,P,hz,vr){c.save();c.translate(x,y);c.scale(s,s);const V=!hz&&P.pv&&P.pv[vr|0];
  const ol=hz?P.hzO:OUT,lw=hz?1.5:2,g=hz?P.hz:V?V[0]:P.pn,gd=hz?P.hz2:V?V[1]:P.pn2,gl=hz?P.hz1:V?V[2]:P.pn1;
  c.fillStyle=rd4_k(hz?'rgba(70,90,130,.1)':'rgba(40,50,90,.22)');ell(c,4,1,19,5);c.fill();
  rr(c,-3,-14,6,15,1.5);fs(c,P.tr,ol,lw);
  for(let i=0;i<4;i++){const y0=-9-i*15.5,w=22-i*4.6,top=y0-25-(i===3?7:0),sy=y0-5;
    c.beginPath();c.moveTo(0,top);c.lineTo(-w,y0+2);c.lineTo(-w*.64,y0-1.5);c.lineTo(-w*.36,y0+2.6);c.lineTo(-w*.08,y0-1);c.lineTo(w*.22,y0+2.6);c.lineTo(w*.52,y0-1.2);c.lineTo(w,y0+2);c.closePath();fs(c,g,ol,lw);
    c.beginPath();c.moveTo(0,top);c.lineTo(w*.1,y0);c.lineTo(w*.22,y0+2.6);c.lineTo(w*.52,y0-1.2);c.lineTo(w,y0+2);c.closePath();c.fillStyle=rd4_k(gd);c.fill();
    c.beginPath();c.moveTo(-1,top+4);c.lineTo(-w*.82,y0+.6);c.lineTo(-w*.58,y0-1.2);c.closePath();c.fillStyle=rd4_k(gl);c.fill();
    c.beginPath();c.moveTo(0,top-.6);c.lineTo(-w*.8,sy+1.2);c.quadraticCurveTo(-w*.62,sy-3.6,-w*.42,sy+.6);c.quadraticCurveTo(-w*.2,sy-4.6,w*.02,sy-.4);c.quadraticCurveTo(w*.26,sy-5,w*.46,sy-.2);c.quadraticCurveTo(w*.64,sy-4,w*.82,sy+1.2);c.closePath();fs(c,P.sn,ol,lw*.62);
    c.beginPath();c.moveTo(0,top);c.lineTo(w*.05,sy-2.4);c.quadraticCurveTo(w*.26,sy-5,w*.46,sy-.2);c.quadraticCurveTo(w*.64,sy-4,w*.82,sy+1.2);c.closePath();c.fillStyle=rd4_k(P.sn2);c.fill()}
  c.restore()}
/* a dead pine: a grey snag, its branches broken and hanging */
function rd4_snag(c,x,y,s,P,R,hz){c.save();c.translate(x,y);c.scale(s,s);const ol=hz?P.hzO:OUT,col=hz?P.hz:P.pn1,h=66+R()*20,ln=(R()-.5)*8;
  c.fillStyle=rd4_k('rgba(30,18,24,.25)');ell(c,3,1,14,4);c.fill();c.lineCap='round';
  for(let i=0;i<7;i++){const yy=-16-i*(h-24)/7,sd=i%2?1:-1,len=(17-i*1.8)*(.55+R()*.6),x0=ln*(-yy/h),x1=x0+sd*len,y1=yy+len*.42+2,br=R()<.3;
    c.beginPath();c.moveTo(x0,yy);c.quadraticCurveTo(x0+sd*len*.5,yy-3,br?x0+sd*len*.6:x1,br?yy+1:y1);c.strokeStyle=rd4_k(ol);c.lineWidth=4.4;c.stroke();c.strokeStyle=rd4_k(col);c.lineWidth=2.1;c.stroke();
    if(!br&&R()<.6){c.beginPath();c.moveTo(x0+sd*len*.6,yy+1);c.lineTo(x0+sd*len*.75,yy+len*.5+4);c.strokeStyle=rd4_k(ol);c.lineWidth=3;c.stroke();c.strokeStyle=rd4_k(col);c.lineWidth=1.2;c.stroke()}
    if(R()<.45){ell(c,x0+sd*len*.45,yy-1.5,3.4,1.6);fs(c,P.sn,ol,.9)}}
  poly(c,[-4.6,0,-2.6,-h*.5,ln-1.2,-h,ln+.6,-h-4,ln+1.4,-h+1,2.8,-h*.5,4.6,0]);fs(c,col,ol,2);
  poly(c,[1,0,1,-h*.5,ln+.5,-h+2,ln+1.4,-h+1,2.8,-h*.5,4.6,0]);c.fillStyle=rd4_k('rgba(10,4,8,.35)');c.fill();
  c.restore()}
/* a boulder with a snow cap */
function rd4_rock(c,x,y,r,P,R,snow){const j=()=>.86+R()*.28;
  const p=[x-r*1.05,y+1,x-r*j(),y-r*.42*j(),x-r*.62*j(),y-r*.86*j(),x-r*.08,y-r*j(),x+r*.5*j(),y-r*.82*j(),x+r*.96*j(),y-r*.38*j(),x+r*1.05,y+1];
  c.fillStyle=rd4_k('rgba(40,50,90,.2)');ell(c,x+r*.25,y+2,r*1.3,r*.32);c.fill();
  rd4_poly(c,p,P.rk1,r>14?2.4:1.7);
  rd4_fill(c,[p[0],p[1],p[2],p[3],p[4],p[5],p[6],p[7],x-r*.1,y-r*.4,x-r*.3,y+1],P.rk0);
  rd4_fill(c,[p[6],p[7],p[8],p[9],p[10],p[11],p[12],p[13],x+r*.25,y+1,x+r*.12,y-r*.45],P.rk2);
  rd4_segs(c,[x-r*.5,y-r*.3,x-r*.15,y-r*.1,x+r*.35,y-r*.55,x+r*.5,y-r*.15],'rgba(34,26,48,.45)',1.1);
  if(snow){const a=[p[2],p[3]-1,p[4],p[5]-1.4,p[6],p[7]-1.6,p[8],p[9]-1.4,p[10],p[11]-1];c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);
    const n=4;for(let i=n;i>=0;i--){const u=i/n,xx=lerp(a[8],a[0],1-u),yy=lerp(a[9],a[1],1-u)+r*.18+(i%2?r*.12:0);c.quadraticCurveTo(xx+r*.08,yy+r*.12,xx,yy)}
    c.closePath();fs(c,P.sn,OUT,r>14?1.6:1.2);
    c.beginPath();c.moveTo(p[6]+r*.15,p[7]+r*.05);c.lineTo(a[6],a[7]);c.lineTo(a[8],a[9]);c.quadraticCurveTo(a[8]-r*.1,a[9]+r*.3,p[6]+r*.25,p[7]+r*.25);c.closePath();c.fillStyle=rd4_k(P.sn2);c.fill()}
  return p}
/* a soft drift of snow that fades into the ground */
function rd4_drift(c,x,y,rx,ry,P){
  c.beginPath();c.moveTo(x-rx,y);c.bezierCurveTo(x-rx*.55,y-ry*1.25,x+rx*.25,y-ry*1.4,x+rx,y);c.quadraticCurveTo(x,y+ry*.3,x-rx,y);c.closePath();c.fillStyle=rd4_k(P.g0);c.fill();
  c.beginPath();c.moveTo(x+rx*.1,y-ry*.9);c.bezierCurveTo(x+rx*.55,y-ry*.85,x+rx*.82,y-ry*.4,x+rx,y);c.quadraticCurveTo(x+rx*.5,y+ry*.22,x,y+ry*.12);c.quadraticCurveTo(x+rx*.4,y-ry*.3,x+rx*.1,y-ry*.9);c.closePath();c.fillStyle=rd4_k(P.snA);c.fill();
  c.beginPath();c.moveTo(x-rx*.7,y-ry*.45);c.bezierCurveTo(x-rx*.42,y-ry*1.02,x-rx*.05,y-ry*1.12,x+rx*.3,y-ry*.98);c.strokeStyle=rd4_k(P.sn);c.lineWidth=2.2;c.lineCap='round';c.stroke();
  c.beginPath();c.moveTo(x-rx*.9,y-ry*.12);c.bezierCurveTo(x-rx*.55,y-ry*1.2,x+rx*.25,y-ry*1.36,x+rx*.94,y-ry*.08);c.strokeStyle=rd4_k(P.snL);c.lineWidth=1.5;c.stroke()}
/* a bone with knobbly ends */
function rd4_bone(c,x,y,len,a,col,w){w=w||2.6;c.save();c.translate(x,y);c.rotate(a);const h=len/2;c.lineCap='round';
  c.beginPath();c.moveTo(-h,0);c.lineTo(h,0);c.strokeStyle=rd4_k(OUT);c.lineWidth=w+2.2;c.stroke();
  for(const s of[-1,1]){ell(c,s*h,-w*.42,w*.6,w*.6);fs(c,col,OUT,1);ell(c,s*h,w*.42,w*.6,w*.6);fs(c,col,OUT,1)}
  c.beginPath();c.moveTo(-h,0);c.lineTo(h,0);c.strokeStyle=rd4_k(col);c.lineWidth=w;c.stroke();c.restore()}
/* a patch of bones in the snow: a skull, some long bones, a dark stain */
function rd4_bones(c,x,y,s,P,R){c.save();c.translate(x,y);c.scale(s,s);c.fillStyle=rd4_k('rgba(100,10,14,.45)');ell(c,0,1,16,4.4);c.fill();
  for(let i=0;i<3;i++)rd4_bone(c,-10+i*8+R()*3,(R()-.5)*4,10+R()*6,(R()-.5)*1.4,i%2?P.bone2:P.bone,2.2);drawSkull(c,6+R()*4,-4,.62);c.restore()}
/* rows of icicles hanging under an edge from x0 to x1 at y */
function rd4_icicles(c,x0,x1,y,len,P,R,lw){const dx=x1-x0,n=Math.max(1,Math.round(Math.abs(dx)/5));c.beginPath();
  for(let i=0;i<n;i++){const u=(i+.2+R()*.6)/n,x=x0+dx*u,l=len*(.3+R()*.9),w=1.3+R()*1.4;c.moveTo(x-w,y-1);c.lineTo(x,y+l);c.lineTo(x+w,y-1);c.closePath()}
  c.fillStyle=rd4_k(P.i1);c.fill();c.strokeStyle=rd4_k(OUT);c.lineWidth=lw||1;c.lineJoin='round';c.stroke()}

/* ================= the mountains ================= */
/* one peak: summit (x,y), half widths wl/wr down to its foot at by, sp: the front spur's lean, sn: the snowline (fraction of its height),
   cv: how concave its sides are, ribs: rock ribs per face. Returns its silhouette (left foot .. summit .. right foot). */
function rd4_peak(c,P,D,o){if(o.dk)P=Object.assign({},P,rd4_NEAR[D?1:0]);
  const R=rng(o.seed),x=o.x,y=o.y,by=o.by,H=by-y,cv=o.cv||1.7,sn=o.sn||.34,m=o.dome?1:o.ribs||4,big=H>160,N=26;
  const ridge=(sd,w)=>{const p=[x,y];for(let i=1;i<=7;i++){const u=i/7,j=i<7?1:0;p.push(x+sd*w*u+j*(R()-.5)*w*.07,y+H*(o.dome?Math.pow(u,o.dome):1-Math.pow(1-u,cv))+j*(R()-.5)*H*.07)}return p};
  const A=ridge(-1,o.wl),B=ridge(1,o.wr),S=[x,y];
  for(let i=1;i<=6;i++){const v=i/6;S.push(x+(o.sp||0)*v+(i<6?(R()-.5)*12:0),y+H*v)}
  const F=[[A,S],[S,B]],pt=(f,a,v)=>{const p=rd4_at(F[f][0],v),q=rd4_at(F[f][1],v);return[p[0]+(q[0]-p[0])*a,p[1]+(q[1]-p[1])*a]};
  const rib=[[],[]];for(let f=0;f<2;f++)for(let k=1;k<m;k++)rib[f].push({a:k/m+(R()-.5)*.5/m,ph:R()*6,amp:.03+R()*.04,t:sn*(.3+R()*.8),g:.12+R()*.24,blk:R()});
  const bd=(f,k,v)=>{if(k<=0)return 0;if(k>=m)return 1;const r=rib[f][k-1];return r.a+Math.sin(v*5+r.ph)*r.amp*v};
  const strip=(f,a0,a1,v0,v1,col)=>{const p=[];for(let j=0;j<=10;j++){const v=v0+(v1-v0)*j/10,q=pt(f,a0(v),v);p.push(q[0],q[1])}for(let j=10;j>=0;j--){const v=v0+(v1-v0)*j/10,q=pt(f,a1(v),v);p.push(q[0],q[1])}rd4_fill(c,p,col)};
  const sil=[];for(let i=A.length-2;i>=0;i-=2)sil.push(A[i],A[i+1]);for(let i=2;i<B.length;i+=2)sil.push(B[i],B[i+1]);
  rd4_fill(c,sil,P.rk1);
  /* the faces in facets: lit on the left of the spur, shaded on the right; each facet darkens toward its gully */
  const tone=[[P.rk0,P.rk0b],[P.rk2,P.rk2b]];
  for(let f=0;f<2;f++)for(let k=0;k<m;k++){strip(f,v=>bd(f,k,v),v=>bd(f,k+1,v),0,1,tone[f][k%2]);strip(f,v=>lerp(bd(f,k,v),bd(f,k+1,v),.62),v=>bd(f,k+1,v),.04,1,f?'rgba(20,16,44,.16)':'rgba(30,26,64,.16)');
    strip(f,v=>bd(f,k,v),v=>lerp(bd(f,k,v),bd(f,k+1,v),.18),.08,1,f?'rgba(255,255,255,.05)':'rgba(255,255,255,.12)')}
  /* the base darkens a little (it stands in the cold air of the valley) */
  {const g=rd4_lg(c,0,by-H*.45,0,by,[[0,'rgba(40,50,90,0)'],[1,D?'rgba(30,16,22,.3)':'rgba(60,76,120,.22)']]);c.save();c.beginPath();rd4_pts(c,sil);c.clip();c.fillStyle=g;c.fillRect(x-o.wl-4,by-H*.45,o.wl+o.wr+8,H*.45+2);c.restore()}
  /* plates of rock, each lit along its top and dark along its bottom and right */
  {const np=Math.round((o.wl+o.wr)*H/(o.dome?1100:480)),lt=[],dk=[],ln=[],hl=[],tl=o.tilt||-.18;
    for(let i=0;i<np;i++){const f=R()<.5?0:1,a=.05+R()*.9,v=.1+R()*.88,q=pt(f,a,v),w=(7+R()*16)*(.5+v*.7),h=w*(.35+R()*.45),sk=(R()-.5)*.6;
      const Q=[q[0],q[1],q[0]+w,q[1]+w*tl*.5+sk*4,q[0]+w*.92+sk*3,q[1]+h+w*tl*.5,q[0]-sk*2,q[1]+h];(R()<.5?lt:dk).push(Q);ln.push(Q[2],Q[3],Q[4],Q[5],Q[4],Q[5],Q[6],Q[7]);hl.push(Q[0],Q[1],Q[2],Q[3])}
    c.save();c.beginPath();rd4_pts(c,sil);c.clip();
    c.beginPath();for(const Q of lt)rd4_pts(c,Q);c.fillStyle=rd4_k('rgba(255,255,255,.1)');c.fill();c.beginPath();for(const Q of dk)rd4_pts(c,Q);c.fillStyle=rd4_k('rgba(20,16,50,.14)');c.fill();
    rd4_segs(c,ln,'rgba(28,22,50,.5)',1.1);rd4_segs(c,hl,'rgba(255,255,255,.24)',1);c.restore()}
  /* snowline per face, deeper in the gullies */
  const vs=[[],[]];for(let f=0;f<2;f++){const ph=R()*6;for(let i=0;i<=N;i++){const a=i/N;let v=sn*(1+.16*Math.sin(a*8+ph))+(i%2?.02:-.012);for(const r of rib[f])v+=r.t*Math.exp(-Math.pow((a-r.a)/.05,2));vs[f].push(v)}}
  vs[0][0]=sn*.82;vs[1][N]=sn*.82;vs[0][N]=vs[1][0]=sn*1.04;
  const vAt=(f,a)=>vs[f][clamp(Math.round(a*N),0,N)];
  /* strata with snow on their ledges, cracks */
  const tilt=o.tilt||-.18,ns=Math.round((o.wl+o.wr)*H/700),sg=[],l0=[],l1=[],ck=[];
  for(let i=0;i<ns;i++){const f=R()<.55?0:1,a=.03+R()*.94,v=.08+R()*.9;if(v<vAt(f,a)+.02)continue;const q=pt(f,a,v),len=(5+R()*15)*(.45+v*.8),an=tilt+(R()-.5)*.3;
    sg.push(q[0],q[1],q[0]+Math.cos(an)*len,q[1]+Math.sin(an)*len);if(R()<.3)(f?l1:l0).push(q[0]+.6,q[1]-1.8,q[0]+Math.cos(an)*len*.72,q[1]+Math.sin(an)*len*.72-1.8);
    if(R()<.18){let cx=q[0]+len*.4,cy=q[1]+1;const p=[cx,cy];for(let j=0;j<3;j++){cx+=(R()-.5)*7;cy+=5+R()*7;p.push(cx,cy)}ck.push(p)}}
  rd4_segs(c,sg,'rgba(32,26,52,.42)',1.3);rd4_segs(c,l0,P.sn,1.6);rd4_segs(c,l1,P.sn2,1.5);
  for(const p of ck)rd4_open(c,p,'rgba(30,24,48,.42)',1.1);
  /* gullies: a dark crease, a tongue of snow down it */
  for(let f=0;f<2;f++)for(let k=1;k<m;k++){const r=rib[f][k-1],v0=vAt(f,r.a)-.03,ve=Math.min(.94,v0+r.g),p=[];
    for(let j=0;j<=9;j++){const v=v0+(.98-v0)*j/9,q=pt(f,bd(f,k,v),v);p.push(q[0],q[1])}rd4_open(c,p,'rgba(30,24,52,.5)',1.5);
    if(D&&r.blk<.7){const Lp=[],Rp=[];for(let j=0;j<=8;j++){const v=v0+(Math.min(.97,v0+.55)-v0)*j/8,q=pt(f,bd(f,k,v),v),w=(j<2?j*1.6:3.6-j*.3)+1;Lp.push(q[0]-w*.4,q[1]);Rp.unshift(q[0]+w,q[1])}rd4_fill(c,Lp.concat(Rp),'rgba(16,8,12,.62)')}
    if(r.blk>.75)continue;const Lp=[],Rp=[];for(let j=0;j<=8;j++){const v=v0+(ve-v0)*j/8,q=pt(f,bd(f,k,v)-.004,v),w=(1-j/8)*(big?3.4:2.6)+.4;Lp.push(q[0]-w,q[1]);Rp.unshift(q[0]+w*.8,q[1])}
    const p2=Lp.concat(Rp);rd4_fill(c,p2,f?P.sn2:P.sn);rd4_open(c,Rp,'rgba(43,33,48,.55)',1)}
  /* the snow cap, white on the lit face, blue-grey on the shaded one */
  const cap=[[],[]],edge=[[],[]];
  for(let f=0;f<2;f++){const p=[x,y];for(let j=1;j<=6;j++){const q=pt(f,0,vs[f][0]*j/6);p.push(q[0],q[1])}
    for(let i=1;i<=N;i++){const q=pt(f,i/N,vs[f][i]);p.push(q[0],q[1]);edge[f].push(q[0],q[1])}
    for(let j=5;j>=1;j--){const q=pt(f,1,vs[f][N]*j/6);p.push(q[0],q[1])}cap[f]=p;rd4_fill(c,p,f?P.sn2:P.sn)}
  c.save();c.beginPath();rd4_pts(c,cap[0]);rd4_pts(c,cap[1]);c.clip();
  if(!o.dome)for(let f=0;f<2;f++)for(let k=0;k<m;k++){strip(f,v=>lerp(bd(f,k,v),bd(f,k+1,v),.6),v=>bd(f,k+1,v),.02,1,f?'rgba(70,90,130,.22)':P.snA);if(f)strip(f,v=>bd(f,k,v),v=>lerp(bd(f,k,v),bd(f,k+1,v),.22),.02,1,'rgba(255,255,255,.28)')}
  {const w=[];for(let i=0;i<Math.round(H/14);i++){const f=R()<.6?0:1,a=.1+R()*.8,v=R()*vAt(f,a)*.9,q=pt(f,a,v),l=4+R()*9;w.push(q[0],q[1],q[0]+l,q[1]+l*tilt*.6)}rd4_segs(c,w,'rgba(120,150,190,.45)',1)}
  c.restore();
  for(let f=0;f<2;f++){edge[f].unshift(...pt(f,0,vs[f][0]));rd4_open(c,edge[f],'rgba(43,33,48,.8)',big?1.7:1.4)}
  /* rocks poking through the snow */
  for(let i=0;i<Math.round(H/45);i++){const f=R()<.5?0:1,a=.15+R()*.7,v=vAt(f,a)*(.35+R()*.45),q=pt(f,a,v),s=2.2+R()*3.4;
    rd4_poly(c,[q[0]-s,q[1]+s*.4,q[0]-s*.3,q[1]-s*.6,q[0]+s*.6,q[1]-s*.3,q[0]+s,q[1]+s*.5],f?P.rk2:P.rk1,1.1);rd4_fill(c,[q[0]-s*.9,q[1]+s*.1,q[0]-s*.3,q[1]-s*.6,q[0]+s*.6,q[1]-s*.3,q[0]+s*.3,q[1]-s*.05],P.sn)}
  /* the spur's crease in the snow, a light rim along the lit ridge, the silhouette */
  if(!o.dome){const p=[];for(let j=0;j<=6;j++){const v=.02+(.66-.02)*j/6,q=pt(0,1,v);p.push(q[0],q[1])}rd4_open(c,p,D?'rgba(40,30,40,.35)':'rgba(110,140,185,.6)',1.3)}
  else for(let i=0;i<4;i++){const f=i%2,a=.2+R()*.6,v=vAt(f,a)*(.5+R()*.4),q=pt(f,a,v);rd4_rock(c,q[0],q[1],5+R()*7,P,R,true)}
  {const p=[];for(let j=0;j<=10;j++){const v=.03+.9*j/10,q=pt(0,.025,v);p.push(q[0]+1.5,q[1]+1)}rd4_open(c,p,'rgba(255,255,255,.4)',1.6)}
  rd4_open(c,sil,OUT,big?4:3)
  return sil}

/* a far range behind, pale with distance */
function rd4_far(c,P,o){const R=rng(o.seed),p=[o.x0-30,o.by+20],pk=[];let x=o.x0;
  while(x<o.x1-30){x+=28+R()*44;const yp=o.top+R()*o.var;p.push(x,yp);pk.push([x,yp]);x+=24+R()*40;p.push(Math.min(x,o.x1),o.top+o.var*.7+20+R()*40)}
  p.push(o.x1+30,o.by+20);rd4_poly(c,p,P.far,1.6,P.far2);
  for(let i=0;i<pk.length;i++){const q=pk[i],w=16+R()*14,h=20+R()*18;rd4_fill(c,[q[0],q[1]+1,q[0]+w*.9,q[1]+h*1.2,q[0]+w*.3,q[1]+h*1.6,q[0],q[1]+h*1.1],P.far2);
    rd4_fill(c,[q[0],q[1]+.5,q[0]-w*.9,q[1]+h,q[0]-w*.5,q[1]+h*.8,q[0]-w*.25,q[1]+h*1.25,q[0]+w*.05,q[1]+h*.85,q[0]+w*.35,q[1]+h*1.1,q[0]+w*.6,q[1]+h*.75],P.farS)}}

/* a glacier pouring down between two peaks: L, R its edges from the top down; ends in an ice cliff */
function rd4_glacier(c,P,D,g){const R=rng(g.seed),L=g.L,Rr=g.R,n=L.length/2;
  const at=(u,a)=>{const f=clamp(u,0,1)*(n-1),i=Math.min(n-2,f|0),k=f-i,xl=lerp(L[i*2],L[i*2+2],k),yl=lerp(L[i*2+1],L[i*2+3],k),xr=lerp(Rr[i*2],Rr[i*2+2],k),yr=lerp(Rr[i*2+1],Rr[i*2+3],k);return[lerp(xl,xr,a),lerp(yl,yr,a)]};
  const band=(a0,a1,u0,u1,col)=>{const p=[];for(let j=0;j<=12;j++){const q=at(lerp(u0,u1,j/12),typeof a0==='function'?a0(lerp(u0,u1,j/12)):a0);p.push(q[0],q[1])}for(let j=12;j>=0;j--){const q=at(lerp(u0,u1,j/12),typeof a1==='function'?a1(lerp(u0,u1,j/12)):a1);p.push(q[0],q[1])}rd4_fill(c,p,col)};
  const body=L.slice();for(let i=Rr.length-2;i>=0;i-=2)body.push(Rr[i],Rr[i+1]);
  /* snow at its head turning to ice as it comes down */
  c.fillStyle=rd4_lg(c,0,L[1],0,L[L.length-1],[[0,P.sn],[.3,P.sn1],[.55,P.i1],[1,P.i2]]);c.beginPath();rd4_pts(c,body);c.fill();
  c.save();c.beginPath();rd4_pts(c,body);c.clip();
  band(.6,1,0,1,D?'rgba(60,0,10,.22)':'rgba(40,90,150,.2)');
  /* the rubble along its edges and the dark stripe of rubble down its middle */
  band(0,.07,.1,1,D?'rgba(40,24,30,.5)':'rgba(70,76,100,.45)');band(.93,1,.1,1,D?'rgba(40,24,30,.5)':'rgba(70,76,100,.45)');
  {const d=[];for(let i=0;i<70;i++){const u=.12+R()*.86,side=R(),a=side<.4?R()*.08:side>.8?.92+R()*.08:.47+Math.sin(u*7)*.04+(R()-.5)*.035,q=at(u,a),r=.7+R()*1.6*(.4+u);d.push([q[0],q[1],r,r*.7])}rd4_dots(c,d,P.rk3)}
  /* crevasses bowed downhill, each a dark slot with a lit lip, in its lower part */
  for(let k=0;k<9;k++){const u=.4+k*.065+(R()-.5)*.02;for(let s=0;s<2;s++){const a=.1+R()*.3+s*.42,b=a+.14+R()*.16;if(b>.92)continue;const p0=at(u,a),p1=at(u,b),w=p1[0]-p0[0],sag=3+w*.12;
      c.beginPath();c.moveTo(p0[0],p0[1]);c.quadraticCurveTo((p0[0]+p1[0])/2,(p0[1]+p1[1])/2+sag,p1[0],p1[1]);c.quadraticCurveTo((p0[0]+p1[0])/2,(p0[1]+p1[1])/2+sag+2.6,p0[0],p0[1]);c.fillStyle=rd4_k(P.i5);c.fill();
      c.beginPath();c.moveTo(p0[0],p0[1]-1.2);c.quadraticCurveTo((p0[0]+p1[0])/2,(p0[1]+p1[1])/2+sag-1.2,p1[0],p1[1]-1.2);c.strokeStyle=rd4_k(P.i0);c.lineWidth=1.2;c.stroke()}}
  /* flow lines in the snow of its head */
  {const s=[];for(let k=0;k<6;k++){const a=.15+k*.14,p=[];for(let j=0;j<=6;j++){const q=at(j/6*.45,a+Math.sin(j*.9+k)*.02);p.push(q[0],q[1])}rd4_open(c,p,D?'rgba(70,50,60,.35)':'rgba(130,165,205,.45)',1)}}
  c.restore();
  /* the snout: a cliff of blue ice, seracs, icicles */
  const xl=L[L.length-2],yl=L[L.length-1],xr=Rr[Rr.length-2],yr=Rr[Rr.length-1],h=g.h||24,sp=[];
  for(let i=0;i<=10;i++){const u=i/10;sp.push(lerp(xl,xr,u),lerp(yl,yr,u)+Math.sin(u*Math.PI)*8-(i%2?3:0))}
  const cl=sp.slice();for(let i=10;i>=0;i--)cl.push(sp[i*2]+(R()-.5)*3,sp[i*2+1]+h-(i%3)*3);
  rd4_poly(c,cl,P.i3,2.4);
  {const s=[];for(let i=1;i<10;i++)s.push(sp[i*2]+(R()-.5)*2,sp[i*2+1]+2,sp[i*2]+(R()-.5)*3,sp[i*2+1]+h-4);rd4_segs(c,s,P.i4,1.4);const t=[];for(let i=1;i<10;i+=2)t.push(sp[i*2]-2,sp[i*2+1]+3,sp[i*2]-2.5,sp[i*2+1]+h*.6);rd4_segs(c,t,P.i1,1.4)}
  rd4_open(c,sp,P.i0,2.2);rd4_icicles(c,xl+6,xr-6,yl+h-2,7,P,R,.9);
  rd4_open(c,L.slice(2),OUT,2.6);rd4_open(c,Rr.slice(2),OUT,2.6)}

/* the range: far range, peaks, mist at their feet, foothills, forest, boulders and drifts */
function rd4_range(c,D,o){const P=rd4_PAL[D?1:0],R=rng(o.seed),e=x=>60*Math.sqrt(Math.max(0,1-Math.pow(x/408,2)));
  rd4_far(c,P,o.far);
  const sils=[];for(const k of o.peaks)sils.push(rd4_peak(c,P,D,k));
  if(o.glacier)rd4_glacier(c,P,D,o.glacier);
  /* mist about the peaks' feet, kept inside their shapes */
  c.save();c.beginPath();for(const s of sils)rd4_pts(c,s);if(o.glacier){const g=o.glacier,b=g.L.slice();for(let i=g.R.length-2;i>=0;i-=2)b.push(g.R[i],g.R[i+1]);rd4_pts(c,b)}c.clip();
  {const y=o.mist;c.fillStyle=rd4_lg(c,0,y-80,0,y+30,[[0,`rgba(${P.mist},0)`],[.6,`rgba(${P.mist},.32)`],[1,`rgba(${P.mist},.5)`]]);c.fillRect(-420,y-80,840,200);
    c.fillStyle=rd4_k(`rgba(${P.mist},.14)`);for(let x=-400;x<400;x+=34+R()*30){ell(c,x,y-34+(R()-.5)*20,30+R()*34,7+R()*6);c.fill()}}
  c.restore();
  /* foothills with pines on their lower slopes */
  const hs=[];for(const k of o.hills.slice().sort((a,b)=>a.y-b.y))hs.push(rd4_peak(c,P,D,k));
  const T=[];for(const s of hs){for(let i=0;i<12;i++){const x=s[0]+R()*(s[s.length-2]-s[0]),ry=rd4_ry(s,x);if(ry==null||ry>-60)continue;const y=lerp(ry,-40,.55+R()*.45);if(y>-46||y<ry+20)continue;if(D&&R()<.5)continue;T.push([x,y,.3+R()*.12,1,0])}}
  /* a snowfield the forest stands in */
  {const p=[-418,-14];for(let x=-410;x<=410;x+=20)p.push(x,-34+Math.sin(x*.021+o.seed)*8+Math.sin(x*.057)*4);p.push(418,-14,418,e(418)+2);for(let x=410;x>=-410;x-=20)p.push(x,e(x)-2);
    c.beginPath();rd4_pts(c,p);c.fillStyle=rd4_lg(c,0,-46,0,58,[[0,P.sn1],[.55,P.g0],[1,D?'rgba(169,166,170,.6)':'rgba(241,246,250,.6)']]);c.fill();
    }
  if(o.stream)rd4_stream(c,P,D,o.stream,R);
  /* the forest at the feet: rows from the back (small, hazy) to the front */
  const gap=(x,y)=>{for(const s of o.clear)if(Math.hypot(x-s[0],(y-s[1])*1.8)<s[2])return true;
    if(o.stream){const p=o.stream.pts;for(let i=0;i<p.length-2;i+=2){const ax=p[i],ay=p[i+1],bx=p[i+2],by=p[i+3],l2=(bx-ax)**2+(by-ay)**2,u=clamp(((x-ax)*(bx-ax)+(y-ay)*(by-ay))/l2,0,1);if(Math.hypot(x-ax-(bx-ax)*u,y-ay-(by-ay)*u)<30)return true}}
    for(const b of o.rocks)if(Math.hypot(x-b[0],(y-b[1])*1.6)<b[2]*1.3+8)return true;return false};
  const dens=(x,y)=>.5+.3*Math.sin(x*.019+o.seed)+.25*Math.sin(x*.047-y*.05+o.seed*1.7);
  for(let r=0;r<6;r++){const y0=-48+r*13,s0=.56+r*.07;for(let x=-405+R()*20;x<405;x+=(10+30*s0)*(.55+R()*.6)){const y=y0+(R()-.5)*10,d=dens(x,y);
    if(y<o.top(x)||y>e(x)-22-(1-d)*20||gap(x,y)||R()>d+.2)continue;if(D&&R()<.45)continue;T.push([x,y,s0*(.82+R()*.36)*(R()<.08?1.3:1),r<2?1:0,0,(R()*3)|0])}}
  for(const b of o.rocks)T.push([b[0],b[1],b[2],0,1]);
  for(const s of o.clear){T.push([s[0],s[1],s[2]*.3,0,1]);for(let i=0;i<4;i++){const a=R()*TAU,d=s[2]*(.35+R()*.4);T.push([s[0]+Math.cos(a)*d,s[1]+Math.sin(a)*d*.4,s[2]*(.1+R()*.1),0,1])}}
  T.sort((a,b)=>a[1]-b[1]);
  for(const s of o.clear){const d=[];for(let i=0;i<22;i++){const a=R()*TAU,r=s[2]*Math.sqrt(R())*.9;d.push([s[0]+Math.cos(a)*r,s[1]+Math.sin(a)*r*.45,1+R()*2.2,.8+R()*1.2])}rd4_dots(c,d.map(q=>[q[0]+.6,q[1]+.6,q[2]+.8,q[3]+.7]),OUT);rd4_dots(c,d,P.st[1]);rd4_dots(c,d.map(q=>[q[0]-q[2]*.3,q[1]-q[3]*.4,q[2]*.5,q[3]*.4]),P.sn)}
  for(const t of T){if(t[4]){rd4_rock(c,t[0],t[1],t[2],P,R,true);continue}if(D)rd4_snag(c,t[0],t[1],t[2]*.95,P,R,t[3]);else rd4_pine(c,t[0],t[1],t[2],P,t[3],t[5])}
  /* drifts along the front, tracks, and in the dead world bones */
  for(let x=-380;x<=380;x+=46+R()*22){const y=e(x)-5-R()*4;rd4_drift(c,x,y,26+R()*24,8+R()*5,P)}
  if(!D){c.fillStyle=rd4_k('rgba(110,140,180,.45)');let x=o.track[0],y=o.track[1];for(let i=0;i<16;i++){x+=11;y+=Math.sin(i*.7)*2.4;ell(c,x,y+(i%2?2.5:-2.5),1.6,1.1);c.fill()}}
  else{for(const b of o.bones)rd4_bones(c,b[0],b[1],b[2],P,R);
    const rb=o.ribcage;c.save();c.translate(rb[0],rb[1]);c.scale(rb[2],rb[2]);c.fillStyle='rgba(90,10,14,.45)';ell(c,0,2,34,6);c.fill();c.lineCap='round';
    for(let i=0;i<6;i++){const x=-22+i*9,hh=26-Math.abs(i-2.5)*4;for(const s of[-1,1]){c.beginPath();c.moveTo(x,0);c.quadraticCurveTo(x+s*2,-hh,x+s*8+3,-hh-4);c.strokeStyle=OUT;c.lineWidth=6;c.stroke();c.strokeStyle=i%2?P.bone2:P.bone;c.lineWidth=3.6;c.stroke()}}
    rd4_bone(c,0,-1,58,-.04,P.bone,4);c.save();c.translate(36,-6);c.scale(1.4,1.4);drawSkull(c,0,0,1);c.restore();poly(c,[42,-16,52,-30,46,-14]);fs(c,P.bone2,OUT,1.2);c.restore()}}

/* a frozen stream from the glacier's snout down through the forest */
function rd4_stream(c,P,D,s,R){const p=s.pts;c.lineCap='round';c.lineJoin='round';
  rd4_smo(c,p);c.strokeStyle=rd4_k(P.sn);c.lineWidth=s.w+14;c.stroke();rd4_smo(c,p);c.strokeStyle=rd4_k(OUT);c.lineWidth=s.w+3.4;c.stroke();
  rd4_smo(c,p);c.strokeStyle=rd4_k(P.i2);c.lineWidth=s.w;c.stroke();
  c.save();c.translate(-3,-1);rd4_smo(c,p);c.strokeStyle=rd4_k(P.i1);c.lineWidth=s.w*.45;c.stroke();c.restore();
  const n=p.length/2;for(let i=0;i<n-1;i++){const x0=p[i*2],y0=p[i*2+1],x1=p[i*2+2],y1=p[i*2+3];for(let k=0;k<3;k++){const u=R(),x=lerp(x0,x1,u),y=lerp(y0,y1,u);
    rd4_segs(c,[x-4,y,x+3,y-.5],P.i0,1.4);if(R()<.5)rd4_dots(c,[[x+(R()-.5)*s.w*.6,y+3,3+R()*4,1.4+R()]],P.sn)}}
  for(let i=1;i<n-1;i+=1){const x=p[i*2],y=p[i*2+1];rd4_rock(c,x+(i%2?1:-1)*(s.w*.5+9),y+4,5+R()*4,P,R,true)}}

/* ================= the longhouse ================= */
function rd4_hpal(D){const P=rd4_PAL[D?1:0],k=D?deadCol:(x=>x);
  return Object.assign({},P,{wd:k('#8a5a34'),wdL:k('#a8743f'),wdD:k('#5e3b24'),wdDD:k('#43281a'),cv:k('#b98a52'),cvL:k('#d7a868'),turf:k('#6e7a3c'),turfD:k('#4e5a2c'),turfL:k('#90a04c'),
    st:k('#9aa3b2'),stD:k('#757f92'),red:k('#c8443a'),blue:k('#3a6fc0'),gold:k('#e2b84d'),cream:k('#f1e6c8'),green:k('#4f8a5a'),ink:k('#2b2130'),iron:k('#4d566b'),ironL:k('#9aa2b4'),
    furB:k('#7a4a2c'),furB2:k('#56321c'),furW:k('#ece6da'),furW2:k('#bdb5a8'),furG:k('#8f8a86'),furG2:k('#66615f'),furR:k('#b8662e'),furR2:k('#8a4620')})}
const rd4_HX=(X,z,h)=>[X+z*80,18-h-z*40];
function rd4_house(c,D){const P=rd4_hpal(D),R=rng(911),X=rd4_HX;
  const sag=Xv=>D?26*Math.exp(-Math.pow((Xv-48)/26,2)):0;
  /* ground shadow */
  c.fillStyle=rd4_k('rgba(40,50,90,.16)');ell(c,8,14,200,44);c.fill();rd4_fill(c,[-170,26,92,26,178,-22,170,-30,-84,-30],'rgba(40,50,90,.2)');
  /* the gable end: planks, a vent, an elk skull (a man's skull in the dead world) */
  const gw=[80,18,160,-22,160,-82,120,-152,80,-42];
  rd4_poly(c,gw,P.wdD,2.6);
  {const s=[];for(let i=1;i<10;i++){const u=i/10,x=80+u*80,y=18-u*40,top=u<.5?-42-u*2*110:-152+(u-.5)*2*70;s.push(x,y-1,x,top+2)}rd4_segs(c,s,'rgba(20,10,6,.45)',1.2);
    const s2=[];for(let i=1;i<10;i+=2){const u=i/10+.025,x=80+u*80,y=18-u*40,top=u<.5?-42-u*2*110:-152+(u-.5)*2*70;s2.push(x,y-2,x,top+4)}rd4_segs(c,s2,'rgba(255,220,170,.12)',1)}
  rd4_fill(c,[80,-42,160,-82,160,-74,80,-34],'rgba(10,6,14,.35)');
  rd4_beam(c,[82,16,82,-40,158,-21,158,-80,82,-42,158,-81],P.wdDD,2.4);
  rd4_poly(c,[112,-112,128,-112,120,-128],'#1e1416',1.4);
  if(!D){c.save();c.translate(121,-92);rd4_beam(c,[-2,-6,-14,-18,-14,-18,-22,-17,-14,-18,-15,-27,-8,-12,-12,-24,2,-6,14,-18,14,-18,22,-17,14,-18,15,-27,8,-12,12,-24],P.cvL,2);
    c.beginPath();c.moveTo(-6,-8);c.quadraticCurveTo(0,-14,6,-8);c.lineTo(3,8);c.quadraticCurveTo(0,11,-3,8);c.closePath();fs(c,P.bone,OUT,1.4);rd4_dots(c,[[-2.6,-4,1.5,2],[2.6,-4,1.5,2]],OUT);c.restore()}
  else{c.save();c.translate(121,-94);drawSkull(c,0,0,.9);c.restore();glow(c,118,-95,7,'255,40,30',.6);glow(c,124,-95,7,'255,40,30',.6);rd4_dots(c,[[117.8,-95.4,1,1],[124.2,-95.4,1,1]],'#ff3b2f')}
  /* the long wall: staves over a stone footing */
  rd4_poly(c,[-150,18,80,18,80,-42,-150,-42],P.wd,2.6);
  {const s=[],h=[];for(let x=-143;x<80;x+=7.5){s.push(x,16,x,-41);h.push(x+2.4,14,x+2.4,-40)}rd4_segs(c,s,'rgba(40,20,8,.45)',1.2);rd4_segs(c,h,'rgba(255,220,170,.16)',1.1);
    const k=[];for(let i=0;i<40;i++){const x=-146+R()*222,y=-36+R()*48;k.push(x,y,x+(R()-.5)*1.6,y+2+R()*4)}rd4_segs(c,k,'rgba(40,20,8,.35)',.9)}
  for(let x=-148;x<80;x+=9){const w=7+R()*3;ell(c,x+w/2,15,w*.62,4);fs(c,R()<.5?P.st:P.stD,OUT,1.1)}
  rd4_fill(c,[-150,-42,80,-42,80,-18,-150,-24],'rgba(14,8,20,.32)');
  rd4_beam(c,[-150,-40,80,-40],P.wdDD,3);
  for(const x of[-150,-94,30,80]){rr(c,x-4.5,-42,9,60,2);fs(c,P.wdD,OUT,1.8);rd4_segs(c,[x-2.4,-38,x-2.4,14],'rgba(255,220,170,.2)',1.2);rd4_segs(c,[x-3.6,-30,x+3.6,-27,x-3.6,-25,x+3.6,-22],'rgba(255,220,170,.22)',1)}
  /* the door: carved posts, a lintel, an iron-bound door, a step; the torch's bracket */
  rr(c,-41,-27,6,45,1.5);fs(c,P.cv,OUT,1.8);rr(c,-7,-27,6,45,1.5);fs(c,P.cv,OUT,1.8);
  {const s=[];for(let y=-22;y<14;y+=7)s.push(-41,y,-35,y+3.5,-7,y,-1,y+3.5);rd4_segs(c,s,'rgba(60,30,10,.55)',1.1)}
  rr(c,-45,-33,48,8,2);fs(c,P.cv,OUT,2);rd4_segs(c,[-41,-29,-33,-31,-33,-31,-25,-28,-25,-28,-17,-31,-17,-31,-9,-28,-9,-28,-1,-30],'rgba(60,30,10,.6)',1.2);
  if(!D){rr(c,-35,-25,28,43,1);fs(c,P.wdD,OUT,1.8);rd4_segs(c,[-28,-24,-28,17,-21,-24,-21,17,-14,-24,-14,17],'rgba(20,10,4,.5)',1.1);
    rd4_beam(c,[-34,-14,-8,-14,-34,8,-8,8],P.iron,1.6);rd4_dots(c,[[-31,-14,.9],[-24,-14,.9],[-17,-14,.9],[-11,-14,.9],[-31,8,.9],[-24,8,.9],[-17,8,.9],[-11,8,.9]],P.ironL);
    c.beginPath();c.arc(-12,-3,3,0,TAU);c.strokeStyle=rd4_k(OUT);c.lineWidth=2.6;c.stroke();c.strokeStyle=rd4_k(P.ironL);c.lineWidth=1.2;c.stroke()}
  else{rr(c,-35,-25,28,43,1);fs(c,'#140608',OUT,1.8);c.fillStyle=rd4_lg(c,0,18,0,-25,[[0,'rgba(200,30,30,.95)'],[.5,'rgba(120,12,16,.7)'],[1,'rgba(40,4,8,0)']]);rr(c,-34,-24,26,41,1);c.fill();
    rd4_dots(c,[[-26,-6,1.4,1.6],[-18,-6,1.4,1.6]],'#ff3b2f');glow(c,-22,-6,10,'255,40,30',.5);
    c.save();c.translate(-35,18);c.rotate(-.12);rr(c,-14,-42,15,42,1);fs(c,P.wdD,OUT,1.8);rd4_segs(c,[-9,-40,-9,-2,-4,-40,-4,-2],'rgba(20,10,4,.5)',1);rd4_beam(c,[-13,-30,0,-30,-13,-10,0,-10],P.iron,1.4);c.restore();
    rd4_segs(c,[-22,-18,-18,-6,-19,-18,-15,-6,-16,-18,-12,-6],'rgba(255,255,255,.18)',1)}
  rd4_poly(c,[-48,18,4,18,8,26,-52,26],P.stD,1.6);rd4_segs(c,[-46,20,2,20],'rgba(255,255,255,.3)',1.2);
  rd4_beam(c,[2,-14,9,-14,9,-14,9,-22],P.iron,1.6);
  /* round shields along the wall */
  const SH=[[P.red,P.cream,0],[P.blue,P.gold,1],[P.cream,P.ink,2],[P.green,P.gold,3],[P.blue,P.cream,0],[P.gold,P.red,1]];
  [-118,-92,-66,18,44,68].forEach((x,i)=>{const y=-10,r=10.5,s=SH[i],bk=D&&(i===1||i===4);c.save();c.translate(x,y);
    if(bk){c.beginPath();c.moveTo(0,-r);c.arc(0,0,r,-Math.PI/2,Math.PI*.62);c.lineTo(2,3);c.lineTo(-1,-2);c.lineTo(1,-6);c.closePath();fs(c,s[0],OUT,1.8)}
    else{ell(c,0,0,r,r);fs(c,s[0],OUT,1.8);c.save();ell(c,0,0,r-1,r-1);c.clip();c.fillStyle=rd4_k(s[1]);
      if(s[2]===0){c.fillRect(-r,-r,r,2*r)}else if(s[2]===1){c.fillRect(-r,-r,r,r);c.fillRect(0,0,r,r)}else if(s[2]===2){c.beginPath();for(let k=0;k<3;k++){const a=k*TAU/3;c.moveTo(0,0);c.arc(0,0,r,a,a+.7);c.closePath()}c.fill()}else{c.fillRect(-r,-2.4,2*r,4.8);c.fillRect(-2.4,-r,4.8,2*r)}c.restore()}
    c.beginPath();c.arc(0,0,r-.8,0,TAU);c.strokeStyle=rd4_k('rgba(60,40,30,.5)');c.lineWidth=1.4;c.stroke();ell(c,0,0,3,3);fs(c,P.ironL,OUT,1.2);rd4_dots(c,[[-.8,-.9,1,.8]],'rgba(255,255,255,.8)');
    c.fillStyle=rd4_k('rgba(255,255,255,.22)');c.beginPath();c.arc(0,0,r-2,Math.PI*1.05,Math.PI*1.45);c.arc(0,0,r-5,Math.PI*1.45,Math.PI*1.05,true);c.closePath();c.fill();
    if(D)rd4_segs(c,[-4,-7,-1,-2,-1,-2,-5,3],OUT,1);c.restore()});
  /* the roof: eaves, turf, the snow's thick slab, its lumps, the smoke hole, the ridge */
  const ex0=-166,ex1=80,ey=-34,rg=[];for(let X=-158;X<=88;X+=8)rg.push(X+40,-152+sag(X));
  rd4_poly(c,[ex0-2,ey+2,ex1+2,ey+2,ex1+2,ey+9,ex0-2,ey+9],P.wdD,1.8);
  {const s=[];for(let x=ex0+6;x<ex1;x+=12)s.push(x,ey+3,x,ey+8);rd4_segs(c,s,'rgba(20,10,4,.5)',1.2)}
  const turf=[ex0-4,ey+3,ex1+4,ey+3];for(let i=rg.length-2;i>=0;i-=2)turf.push(rg[i],rg[i+1]-2);
  rd4_poly(c,turf,P.turf,2.4);
  const sn=[];{const n=26;for(let i=0;i<=n;i++){const u=i/n,x=lerp(ex0-6,ex1+6,u);sn.push(x,ey+1+(i%2?5.5:2)+(R()<.25?3:0))}}
  const top=[];for(let i=rg.length-2;i>=0;i-=2)top.push(rg[i],rg[i+1]-7);
  const slab=[];for(let i=sn.length-2;i>=0;i-=2)slab.push(sn[i],sn[i+1]);slab.reverse();
  {const p=[];for(let i=0;i<sn.length;i+=2)p.push(sn[i],sn[i+1]);for(let i=0;i<top.length;i+=2)p.push(top[i],top[i+1]);
    c.beginPath();c.moveTo(p[0],p[1]);for(let i=0;i<=26;i++){const x=sn[i*2],y=sn[i*2+1];if(i===0)c.moveTo(x,y);else{const px=sn[i*2-2],py=sn[i*2-1];c.quadraticCurveTo((px+x)/2,Math.max(py,y)+4,x,y)}}
    for(let i=0;i<top.length;i+=2)c.lineTo(top[i],top[i+1]);c.closePath();
    c.fillStyle=rd4_lg(c,-160,-160,120,ey,D?[[0,P.sn],[.7,P.sn1],[1,P.sn2]]:[[0,'#f4f8fc'],[.5,'#e4edf6'],[1,'#d2e0ee']]);c.fill();c.strokeStyle=rd4_k(OUT);c.lineWidth=2.6;c.lineJoin='round';c.stroke()}
  /* turf where the snow has slid off: patches at the eave and up by the ridge */
  for(const q of[[-128,-42,18,7],[-40,-43,13,6],[52,-42,15,6.5],[-74,-140,20,6],[70,-143,15,5]]){if(D&&q[0]>40&&q[1]<-100)continue;const x=q[0],y=q[1],w=q[2],h=q[3],p=[];
    for(let i=0;i<10;i++){const a=i/10*TAU,r=1+(R()-.5)*.35;p.push(x+Math.cos(a)*w*r,y+Math.sin(a)*h*r)}
    rd4_sm(c,p);fs(c,P.turfD,OUT,1.4);rd4_dots(c,[[x-w*.08,y-h*.2,w*.78,h*.58]],P.turf);rd4_dots(c,[[x-w*.38,y-h*.38,w*.3,h*.24]],P.turfL);
    const g=[];for(let i=0;i<9;i++){const xx=x-w*.85+i*w*.21;g.push(xx,y-h*.3+(R()-.5)*2,xx+(R()-.5)*3,y-h-1-R()*4)}rd4_segs(c,g,P.turfL,1);
    rd4_dots(c,[[x+w*.3,y+h*.2,w*.22,h*.18]],P.wdD)}
  /* lumps of snow: each with its blue shadow under the right */
  for(const q of[[-120,-70,26,10],[-70,-96,30,11],[-10,-64,34,11],[40,-100,26,10],[70,-60,24,9],[-150,-112,14,8],[100,-124,14,7],[-40,-128,22,7]]){if(D&&q[0]>20&&q[0]<110)continue;const x=q[0],y=q[1],w=q[2],h=q[3];
    c.beginPath();c.moveTo(x-w,y+h*.5);c.quadraticCurveTo(x-w*.5,y-h,x+w*.2,y-h*.8);c.quadraticCurveTo(x+w,y-h*.4,x+w,y+h*.5);c.closePath();c.fillStyle=rd4_k(P.sn);c.fill();
    c.beginPath();c.moveTo(x+w*.2,y-h*.8);c.quadraticCurveTo(x+w,y-h*.4,x+w,y+h*.5);c.quadraticCurveTo(x+w*.2,y+h*.7,x-w*.4,y+h*.5);c.quadraticCurveTo(x+w*.4,y+h*.2,x+w*.2,y-h*.8);c.closePath();c.fillStyle=rd4_k(P.snA);c.fill();
    c.beginPath();c.moveTo(x-w*.75,y+h*.1);c.quadraticCurveTo(x-w*.4,y-h*.75,x+w*.1,y-h*.7);c.strokeStyle=rd4_k('rgba(255,255,255,.9)');c.lineWidth=1.6;c.stroke()}
  {const s=[];for(let i=0;i<16;i++){const x=-150+R()*230,y=-140+R()*90;s.push(x,y,x+8+R()*12,y+1.5)}rd4_segs(c,s,'rgba(140,165,200,.45)',1.1)}
  /* the blanket of snow in layers over the turf's rows, the turf showing in a few places along them */
  for(let k=1;k<5;k++){const y=lerp(-152,-34,k/5),u=(y+152)/118,xl=lerp(-118,-166,u)+3,xr=lerp(128,80,u)-3,p=[],q=[],t=[];
    for(let i=0;i<=14;i++){const x=lerp(xl,xr,i/14),yy=y+Math.sin(i*1.7+k)*1.8;if(D&&Math.abs(x-48)<46&&y<-56){if(p.length>3){rd4_open(c,q,P.snA,5.5);rd4_open(c,p,'rgba(255,255,255,.95)',3)}p.length=0;q.length=0;continue}p.push(x,yy);q.push(x,yy+4)}
    if(p.length>3){rd4_open(c,q,P.snA,5.5);rd4_open(c,p,'rgba(255,255,255,.95)',3)}
    for(let i=0;i<3;i++){const x=lerp(xl+20,xr-20,(i+R()*.6)/3),yy=y+2.4;if(D&&Math.abs(x-48)<60)continue;rd4_segs(c,[x,yy,x+8+R()*8,yy+.5],P.turfD,2.2);rd4_segs(c,[x+2,yy-2,x+3,yy-5,x+6,yy-2,x+7,yy-5],P.turf,1)}}
  /* the eave: a lip of snow over the turf's edge, grass hanging, icicles */
  {const s=[];for(let x=ex0;x<ex1;x+=3.2)if(R()<.6)s.push(x,ey+4,x+(R()-.5)*2,ey+7+R()*4);rd4_segs(c,s,P.turfD,1.1)}
  rd4_icicles(c,ex0+4,ex1-4,ey+8,12,P,R,1);
  /* the collapse in the dead world: a hole into the red-lit hall, broken rafters */
  if(D){const hp=[38,-140,52,-128,64,-134,76,-118,98,-122,104,-104,114,-92,108,-74,94,-66,96,-52,78,-50,64,-58,46,-54,34,-66,22,-62,18,-82,8,-96,20,-112,14,-126,28,-130];
    rd4_poly(c,hp,'#140709',2.6);c.save();c.beginPath();rd4_pts(c,hp);c.clip();c.fillStyle=rd4_lg(c,0,-50,0,-130,[[0,'rgba(190,28,30,.9)'],[.5,'rgba(110,10,14,.55)'],[1,'rgba(30,4,8,0)']]);c.fillRect(0,-142,120,94);
      rd4_beam(c,[10,-70,100,-98,30,-60,70,-128,60,-56,104,-80],'#2a1a16',3.2);c.restore();
    rd4_beam(c,[44,-132,30,-160,72,-122,84,-162,98,-118,118,-146,60,-62,40,-78],'#3a2a22',3.4);rd4_segs(c,[30,-160,27,-166,30,-160,34,-165,84,-162,82,-168,118,-146,124,-150],'#3a2a22',1.6);
    rd4_dots(c,[[30,-158,4,2],[84,-160,4.5,2],[116,-145,4,1.8]],P.sn);
    for(const q of[[36,-128,8,4,-.4],[98,-120,9,4,.5],[30,-66,10,4,.2],[90,-62,10,4,-.2]]){c.save();c.translate(q[0],q[1]);c.rotate(q[4]);rr(c,-q[2],-q[3],q[2]*2,q[3]*2,2);fs(c,P.sn,OUT,1.4);c.restore()}
    glow(c,62,-86,40,'255,40,30',.35)}
  /* the smoke hole: a little gabled louvre on the ridge, soot on the snow */
  {const x=30,y=-146+sag(-10);c.fillStyle=rd4_k(D?'rgba(30,20,22,.3)':'rgba(90,80,80,.16)');ell(c,x,y+4,18,5);c.fill();
    rd4_poly(c,[x-13,y-2,x+13,y-2,x+13,y-20,x-13,y-20],P.wdD,1.8);rd4_poly(c,[x+13,y-2,x+19,y-6,x+19,y-23,x+13,y-20],P.wdDD,1.5);
    rd4_poly(c,[x-9,y-6,x+9,y-6,x+9,y-15,x-9,y-15],'#1c1214',1.2);if(!D)glow(c,x,y-10,12,'255,150,60',.35);else glow(c,x,y-10,12,'255,40,30',.45);
    rd4_poly(c,[x-17,y-19,x+16,y-19,x+22,y-23,x+1,y-36,x-1,y-36],P.sn,1.8);rd4_fill(c,[x,y-35,x+21,y-23,x+16,y-20],P.sn2)}
  /* the ridge: a rounded crest of snow, then the gable's edge: turf and snow seen end on, carved barge boards */
  {const p=[];for(let i=0;i<top.length;i+=2)p.push(top[i]+(i?0:-4),top[i+1]+4);rd4_open(c,p,'rgba(255,255,255,.95)',2)}
  {const b=[80,-36,128,-157,176,-84,176,-74,128,-143,80,-24];rd4_poly(c,b,P.turfD,2.2);
    rd4_poly(c,[78,-37,128,-160,178,-86,178,-80,128,-150,82,-30],D?P.sn1:P.sn2,2);
    rd4_beam(c,[83,-22,128,-145,173,-72,128,-145],P.cv,4.2);rd4_segs(c,[86,-27,90,-34,94,-40,98,-50,104,-63,108,-74,114,-90,118,-101,140,-125,146,-115,152,-108,158,-97,164,-88,168,-80],P.red,1.6);
    rd4_icicles(c,140,172,-74,8,P,R,.9)}
  /* the dragon heads where the boards cross, one at each end of the ridge */
  const dragon=(x,y,dir)=>{c.save();c.translate(x,y);c.scale(dir,1);c.lineCap='round';
    c.beginPath();c.moveTo(-4,4);c.bezierCurveTo(-12,-6,-8,-20,4,-26);c.strokeStyle=rd4_k(OUT);c.lineWidth=8.6;c.stroke();c.strokeStyle=rd4_k(P.cv);c.lineWidth=5.6;c.stroke();
    c.beginPath();c.moveTo(-6,3);c.bezierCurveTo(-13,-6,-10,-19,1,-25);c.strokeStyle=rd4_k(P.cvL);c.lineWidth=1.6;c.stroke();
    c.beginPath();c.moveTo(4,4);c.bezierCurveTo(14,-2,14,-12,8,-14);c.bezierCurveTo(4,-15,3,-10,7,-9);c.strokeStyle=rd4_k(OUT);c.lineWidth=6.6;c.stroke();c.strokeStyle=rd4_k(P.cv);c.lineWidth=3.8;c.stroke();
    poly(c,[0,-30,8,-34,22,-33,30,-28,29,-25,16,-25,8,-21,1,-23]);fs(c,P.cv,OUT,1.9);
    poly(c,[8,-21,16,-23,26,-20,27,-17,15,-16,6,-17]);fs(c,P.cvL,OUT,1.6);
    poly(c,[13,-24.6,28,-24.4,26,-21,14,-21.6]);c.fillStyle=rd4_k(D?'#ff3b2f':P.red);c.fill();
    rd4_segs(c,[16,-25,17,-23,20,-25,21,-23,24,-25,25,-23,18,-20.8,19,-22.4,22,-20.4,23,-22],P.cream,1);
    poly(c,[2,-31,-4,-41,-10,-42,-6,-37,-3,-30]);fs(c,P.cv,OUT,1.5);poly(c,[5,-33,2,-43,-2,-45,0,-39,1,-32]);fs(c,P.cvL,OUT,1.3);
    ell(c,9,-29.4,2.4,1.8);fs(c,D?'#ff3b2f':P.gold,OUT,1);if(D)glow(c,9,-29.4,6,'255,40,30',.7);
    rd4_segs(c,[18,-31.5,24,-30],P.red,1.2);
    c.beginPath();c.moveTo(-9,-10);c.quadraticCurveTo(-8,-18,-2,-23);c.lineTo(1,-21);c.quadraticCurveTo(-5,-16,-6,-9);c.closePath();fs(c,P.sn,OUT,1.1);
    poly(c,[4,-33,14,-35,22,-34,14,-32.5]);c.fillStyle=rd4_k(P.sn);c.fill();c.restore()};
  dragon(128,-150,1);dragon(-118,-150,-1);
  {const x=-62,y=-160;c.save();c.translate(x,y);rd4_beam(c,[-1,0,-2,-5,2,0,2,-5],'#3a3036',.8);poly(c,[6,-9,16,-6,15,-3,5,-6]);fs(c,'#1e1a22',OUT,1.2);ell(c,0,-10,8,5.4);fs(c,'#26212b',OUT,1.6);
    ell(c,-7,-16,4.2,4);fs(c,'#26212b',OUT,1.5);poly(c,[-10,-17,-16,-15,-10,-14.4]);fs(c,'#6a6872',OUT,1);c.beginPath();c.moveTo(-3,-12);c.quadraticCurveTo(3,-15,9,-10);c.strokeStyle=rd4_k('rgba(120,130,170,.6)');c.lineWidth=1.2;c.stroke();
    rd4_dots(c,[[-8,-17,1.1,1.1]],D?'#ff3b2f':'#fff');if(D)glow(c,-8,-17,5,'255,40,30',.7);c.restore()}
  rd4_segs(c,[-171,-36,-121,-158],OUT,9.4);rd4_segs(c,[-171,-36,-121,-158],P.sn,6.4);rd4_segs(c,[-169,-40,-123,-152],D?P.sn2:'#dfe9f3',2);
  rd4_beam(c,[-166,-30,-122,-148],P.cv,4);rd4_segs(c,[-163,-38,-158,-50,-152,-66,-146,-82,-140,-98,-134,-114,-128,-130],P.red,1.6);
  /* firewood under a lean-to at the left end, a chopping block with its axe */
  {const x0=-166,x1=-122,y0=26,y1=-6;rd4_poly(c,[x1,y0,x1+16,y0-8,x1+16,y1-8,x1,y1],P.wdD,1.8);
    {const s=[];for(let y=y0-4;y>y1;y-=6)s.push(x1+1,y,x1+15,y-8);rd4_segs(c,s,'rgba(20,10,4,.5)',1)}
    rd4_poly(c,[x0,y0,x1,y0,x1,y1,x0,y1],P.wdDD,1.8);
    for(let r=0;r<5;r++)for(let k=0;k<6;k++){const x=x0+4+k*7.4+(r%2?3.4:0),y=y0-4-r*6.6;if(x>x1-3)continue;ell(c,x,y,3.7,3.4);fs(c,R()<.5?P.cv:P.cvL,OUT,1.1);c.beginPath();c.arc(x-.3,y-.2,1.6,0,TAU);c.strokeStyle=rd4_k('rgba(110,60,20,.55)');c.lineWidth=.8;c.stroke()}
    rd4_poly(c,[x0-4,y1+1,x1+2,y1+1,x1+20,y1-9,x0+12,y1-9],P.wd,1.8);
    c.beginPath();c.moveTo(x0-6,y1+2);c.quadraticCurveTo(x0+4,y1-14,x0+20,y1-10);c.quadraticCurveTo(x1,y1-18,x1+22,y1-10);c.lineTo(x1+20,y1-6);c.quadraticCurveTo(x1-4,y1+4,x0-6,y1+3);c.closePath();fs(c,P.sn,OUT,1.6);
    rd4_icicles(c,x0-2,x1-2,y1+2,6,P,R,.8);
    ell(c,-110,36,9,4);fs(c,P.wd,OUT,1.5);rr(c,-119,26,18,10,2);fs(c,P.wd,OUT,1.5);ell(c,-110,26,9,4);fs(c,P.cvL,OUT,1.4);c.beginPath();c.arc(-110,26,4,0,TAU);c.strokeStyle=rd4_k('rgba(110,60,20,.5)');c.lineWidth=.8;c.stroke();
    rd4_beam(c,[-108,26,-96,8],P.cv,2);rd4_poly(c,[-99,8,-91,4,-90,13,-95,13],P.ironL,1.2);
    if(!D)rd4_dots(c,[[-120,24,4,2],[-102,32,3,1.5]],P.sn)}
  /* the rack of furs at the right */
  {const xa=136,xb=196,yb=34,yt=-26;
    rd4_beam(c,[xa-8,yb,xa+6,yt-6,xa+8,yb-2,xa-6,yt-6,xb-8,yb-4,xb+6,yt-8,xb+8,yb-6,xb-6,yt-8],P.wdD,2.4);
    rd4_beam(c,[xa-6,yt+1,xb+4,yt-1],P.wd,3);
    const fur=(x,w,len,c1,c2,leg)=>{c.beginPath();c.moveTo(x-w,yt);c.lineTo(x+w,yt);c.lineTo(x+w*1.1,yt+len*.3);if(leg){c.lineTo(x+w*1.5,yt+len*.42);c.lineTo(x+w*1.2,yt+len*.5)}
      c.lineTo(x+w*.9,yt+len*.92);c.lineTo(x+w*.4,yt+len);c.lineTo(x,yt+len*.9);c.lineTo(x-w*.4,yt+len);c.lineTo(x-w*.9,yt+len*.92);if(leg){c.lineTo(x-w*1.2,yt+len*.5);c.lineTo(x-w*1.5,yt+len*.42)}c.lineTo(x-w*1.1,yt+len*.3);c.closePath();fs(c,c1,OUT,1.7);
      c.beginPath();c.moveTo(x+w*.2,yt+1);c.lineTo(x+w,yt+1);c.lineTo(x+w*1.05,yt+len*.3);c.lineTo(x+w*.85,yt+len*.9);c.lineTo(x+w*.4,yt+len*.97);c.quadraticCurveTo(x+w*.5,yt+len*.5,x+w*.2,yt+1);c.closePath();c.fillStyle=rd4_k(c2);c.fill();
      const s=[];for(let i=0;i<14;i++){const a=(R()-.5)*w*1.6,b=yt+4+R()*len*.85;s.push(x+a,b,x+a+(R()-.5)*1.5,b+3+R()*3)}rd4_segs(c,s,c2,1)};
    fur(150,9,40,P.furB,P.furB2,1);fur(170,8,34,P.furW,P.furW2,1);fur(188,6,28,P.furR,P.furR2,0);
    rd4_dots(c,[[150,yt-1,9,2.6],[170,yt-2,8,2.4],[188,yt-2,6.5,2.2]],P.sn);rd4_segs(c,[142,yt-2.6,158,yt-2.8,163,yt-3.6,177,yt-3.6],P.snL,1)}
  /* the totem pole: a bear, a man, the thunderbird on top */
  {const x=-188,yb=42,yt=-120;c.fillStyle=rd4_k('rgba(40,50,90,.22)');ell(c,x+6,yb+2,22,6);c.fill();
    rr(c,x-10,yt,20,yb-yt,4);fs(c,P.cv,OUT,2.4);rd4_fill(c,[x+3,yt+4,x+10,yt+4,x+10,yb,x+3,yb],'rgba(60,30,10,.28)');rd4_segs(c,[x-6,yt+8,x-6,yb-4],'rgba(255,230,180,.35)',1.4);
    /* bear */
    ell(c,x,10,13,14);fs(c,P.cv,OUT,2);ell(c,x-10,-1,4,4);fs(c,P.ink,OUT,1.2);ell(c,x+10,-1,4,4);fs(c,P.ink,OUT,1.2);
    ell(c,x-5,6,3.4,2.6);fs(c,P.cream,OUT,1);ell(c,x+5,6,3.4,2.6);fs(c,P.cream,OUT,1);rd4_dots(c,[[x-5,6,1.4],[x+5,6,1.4]],D?'#ff3b2f':P.ink);
    ell(c,x,14,6,4.4);fs(c,P.red,OUT,1.4);rd4_poly(c,[x-7,19,x+7,19,x+5,25,x-5,25],P.ink,1.2);rd4_segs(c,[x-4,19,x-4,22,x,19,x,22,x+4,19,x+4,22],P.cream,1.2);
    /* man */
    rd4_poly(c,[x-12,-12,x+12,-12,x+11,-46,x-11,-46],P.blue,1.8);ell(c,x,-30,8,9);fs(c,P.cv,OUT,1.6);
    rd4_dots(c,[[x-3.4,-32,2,1.4],[x+3.4,-32,2,1.4]],P.ink);rd4_segs(c,[x-4,-25,x+4,-25],P.red,1.6);rd4_segs(c,[x-12,-16,x+12,-16,x-12,-42,x+12,-42],P.gold,1.4);
    rd4_poly(c,[x-14,-12,x-20,-6,x-17,-26,x-12,-28],P.cv,1.4);rd4_poly(c,[x+14,-12,x+20,-6,x+17,-26,x+12,-28],P.cv,1.4);
    /* thunderbird */
    const wing=sd=>{c.beginPath();c.moveTo(x+sd*8,-82);c.lineTo(x+sd*21,-96);c.lineTo(x+sd*21,-86);c.lineTo(x+sd*18,-82);c.lineTo(x+sd*20,-76);c.lineTo(x+sd*16,-72);c.lineTo(x+sd*17,-66);c.lineTo(x+sd*8,-66);c.closePath();fs(c,D&&sd>0?P.wdDD:P.red,OUT,1.8);
      rd4_segs(c,[x+sd*11,-80,x+sd*18,-88,x+sd*11,-74,x+sd*17,-78,x+sd*11,-69,x+sd*15,-70],P.ink,1.1);rd4_fill(c,[x+sd*8,-83,x+sd*21,-97,x+sd*20,-93,x+sd*9,-80],P.sn)};
    if(D){wing(-1);rd4_beam(c,[x+8,-80,x+16,-76],P.wdDD,2)}else{wing(-1);wing(1)}
    rd4_poly(c,[x-10,-56,x+10,-56,x+10,-96,x-10,-96],P.cv,1.8);ell(c,x,-102,11,9);fs(c,P.cv,OUT,1.8);
    rd4_poly(c,[x-2,-100,x+12,-98,x+4,-90,x-1,-94],P.gold,1.4);rd4_dots(c,[[x-4,-104,2.4,2.4]],P.cream);rd4_dots(c,[[x-4,-104,1.2,1.2]],D?'#ff3b2f':P.ink);
    rd4_segs(c,[x-9,-62,x+9,-62,x-9,-70,x+9,-70],P.blue,1.8);
    c.beginPath();c.moveTo(x-12,-104);c.quadraticCurveTo(x-6,-115,x+5,-112);c.quadraticCurveTo(x+12,-110,x+11,-104);c.quadraticCurveTo(x,-108,x-12,-104);c.closePath();fs(c,P.sn,OUT,1.4);
    if(D){c.save();c.translate(x,-108);drawSkull(c,0,-10,.8);c.restore();rd4_beam(c,[x,-112,x,-124],P.wdDD,1.6);for(const q of[[x-14,-36,.62],[x+15,-2,.6]]){drawSkull(c,q[0],q[1],q[2])}rd4_segs(c,[x-14,-28,x-14,-20,x+15,6,x+15,12],'#9c0f14',1.3);
      glow(c,x-5,6,6,'255,40,30',.6);glow(c,x+5,6,6,'255,40,30',.6);glow(c,x-4,-104,6,'255,40,30',.6)}
    rd4_drift(c,x+2,yb+3,22,7,P)}
  /* banners: blue for the clan; in the dead world black rags with a red hand */
  const banner=(x,yb,ht,col)=>{rd4_beam(c,[x,yb,x,yb-ht],P.wdDD,2.4);rd4_beam(c,[x-1,yb-ht+4,x+22,yb-ht+4],P.wdDD,1.8);
    c.beginPath();c.moveTo(x+1,yb-ht+5);c.lineTo(x+21,yb-ht+5);c.lineTo(x+21,yb-ht+40);c.lineTo(x+17,yb-ht+34);c.lineTo(x+14,yb-ht+44);c.lineTo(x+10,yb-ht+36);c.lineTo(x+6,yb-ht+46);c.lineTo(x+3,yb-ht+37);c.lineTo(x+1,yb-ht+40);c.closePath();fs(c,col,OUT,1.6);
    if(D){rd4_dots(c,[[x+11,yb-ht+20,4,4.6]],'#8e1418');rd4_segs(c,[x+8,yb-ht+16,x+7,yb-ht+11,x+10,yb-ht+15,x+10,yb-ht+10,x+12,yb-ht+15,x+13,yb-ht+10,x+14,yb-ht+17,x+16,yb-ht+13,x+11,yb-ht+24,x+11,yb-ht+31],'#8e1418',1.6)}
    else{rd4_poly(c,[x+11,yb-ht+12,x+16,yb-ht+20,x+11,yb-ht+28,x+6,yb-ht+20],P.gold,1.1);rd4_dots(c,[[x+11,yb-ht+20,1.6]],P.blue)}
    rd4_dots(c,[[x+11,yb-ht+4,12,2.2]],P.sn)};
  if(D){banner(-60,36,92,'#17121a');banner(100,40,96,'#17121a')}
  /* snow drifts along the footing and about the door, a trodden path, bones and blood in the dead world */
  rd4_drift(c,-150,24,26,7,P);rd4_drift(c,-75,24,30,6,P);rd4_drift(c,52,24,30,7,P);rd4_drift(c,118,8,34,8,P);rd4_drift(c,176,-10,24,7,P);rd4_drift(c,98,34,24,7,P);
  rd4_drift(c,-140,52,30,7,P);rd4_drift(c,140,52,34,8,P);rd4_drift(c,-50,58,26,6,P);rd4_drift(c,40,60,30,6,P);
  {c.fillStyle=rd4_k(D?'rgba(70,40,48,.35)':'rgba(130,160,200,.35)');rd4_sm(c,[-46,27,4,27,10,40,-2,58,-34,60,-52,42]);c.fill();
    const s=[];for(let i=0;i<10;i++){const x=-34+(i%2)*14+(R()-.5)*4,y=32+i*3;s.push([x,y,2.2,1.3])}rd4_dots(c,s,D?'rgba(40,20,26,.45)':'rgba(100,130,170,.5)')}
  if(D){c.fillStyle='rgba(120,10,14,.55)';rd4_sm(c,[-30,26,-14,26,-8,40,-22,52,-30,40]);c.fill();c.fillStyle='rgba(80,6,10,.6)';ell(c,-20,48,9,3);c.fill();
    rd4_bones(c,-82,44,.9,P,R);rd4_bones(c,74,48,.85,P,R);rd4_bones(c,160,50,.7,P,R);drawSkull(c,-136,38,.7);drawSkull(c,-12,50,.6)}
}
SCENE_ART.longhouse={box:[-210,-200,210,70],foot:[190,65],
  draw(c,D,R){rd4_house(c,!!D)},
  live(c,t,D,q){
    /* smoke from the roof's hole (dark, with embers, in the dead world; and from the fallen roof) */
    const P=rd4_PAL[D?1:0];
    for(let i=0;i<6;i++){const u=(t*.16+i/6)%1,x=30+u*34+Math.sin(t*.9+i*1.7)*5*u,y=-186-u*96,r=5+u*15,a=(u<.15?u/.15:1)*(1-u)*(D?.55:.6);
      c.fillStyle=D?`rgba(46,34,38,${a})`:`rgba(226,232,240,${a})`;ell(c,x,y,r,r*.82);c.fill();c.fillStyle=D?`rgba(30,20,24,${a*.6})`:`rgba(190,202,218,${a*.55})`;ell(c,x+r*.25,y+r*.2,r*.6,r*.45);c.fill()}
    if(D){for(let i=0;i<5;i++){const u=(t*.22+i/5)%1,x=60+Math.sin(i*2.1+t*1.3)*18+u*14,y=-80-u*90;c.fillStyle=`rgba(40,28,32,${.45*(1-u)})`;ell(c,x,y,6+u*14,(6+u*14)*.8);c.fill()}
      for(let i=0;i<7;i++){const u=(t*.4+i/7)%1,x=50+((i*37)%40)+Math.sin(t*3+i)*6,y=-90-u*70;c.fillStyle=`rgba(255,${80+i*10},50,${1-u})`;ell(c,x,y,1.4,1.4);c.fill()}
      glow(c,-21,0,24,'255,40,30',.32+.14*Math.sin(t*2.3))}
    /* the torch */
    const f=.75+.25*Math.sin(t*13)*Math.sin(t*4.1),x=9,y=-24;
    line(c,x,y+8,x,y-1,OUT,3.4);line(c,x,y+8,x,y-1,'#6b4526',1.8);ell(c,x,y-1,2.6,2.2);fs(c,'#3a2a22',OUT,1);
    glow(c,x,y-6,22,D?'255,40,30':'255,150,60',.45*f+.15);
    c.fillStyle=D?'#c81e24':'#ff9a3c';c.beginPath();c.moveTo(x-3.4,y-2);c.quadraticCurveTo(x-5,y-9,x-1,y-13-f*4);c.quadraticCurveTo(x,y-9,x+2,y-12-f*3);c.quadraticCurveTo(x+5,y-7,x+3.4,y-2);c.closePath();c.fill();
    c.fillStyle=D?'#ff6a5a':'#ffe08a';c.beginPath();c.moveTo(x-1.8,y-2);c.quadraticCurveTo(x-2,y-7,x,y-9-f*2);c.quadraticCurveTo(x+2,y-6,x+1.8,y-2);c.closePath();c.fill()}};

/* ================= the frozen waterfall ================= */
/* the ice's columns: [x at the lip, x at the foot, width, from, to (0..1 down the fall), phase, layer, ends in a point] */
const rd4_ICOL=[[-26,-70,16,0,1,1.1,0,0],[-8,-40,18,0,1,2.4,0,0],[12,-6,18,0,1,.4,0,0],[26,30,16,0,1,3.1,0,0],[30,62,18,0,1,1.9,0,0],[-30,-82,12,0,.86,4.2,0,1],
  [-22,-58,15,.02,1,2.7,1,0],[-6,-28,14,.02,.78,.9,1,1],[6,-12,16,.02,1,3.6,1,0],[18,14,13,.02,.66,5.1,1,1],[24,40,16,.02,1,1.4,1,0],[32,72,12,.06,.9,4.4,1,1],[-30,-76,10,.06,.58,2.2,1,1],[0,4,9,.04,.5,.2,1,1]];
const rd4_IY0=-236,rd4_IY1=6;
function rd4_icx(q,v){return lerp(q[0],q[1],Math.pow(v,1.25))}
const rd4_ICEROCK=[{rk0:'#7f849c',rk0b:'#73788f',rk1:'#646880',rk2:'#52546b',rk2b:'#4a4c62',rk3:'#38394e',rk4:'#26273a'},{rk0:'#5e5258',rk0b:'#554a50',rk1:'#4a4046',rk2:'#3e353b',rk2b:'#372f35',rk3:'#2a2328',rk4:'#1c161a'}];
function rd4_icefall(c,D){const P=Object.assign({},rd4_PAL[D?1:0],rd4_ICEROCK[D?1:0]),R=rng(77),Y=v=>rd4_IY0+v*(rd4_IY1-rd4_IY0);
  c.fillStyle=rd4_k('rgba(40,50,90,.18)');ell(c,0,30,172,32);c.fill();
  /* the cliff: a lit buttress on the left, the dark wet recess behind the fall, a shaded buttress on the right */
  const cliff=[-168,36,-172,-40,-170,-120,-164,-186,-156,-226,-146,-238,-136,-258,-126,-240,-112,-244,-100,-254,-78,-244,-56,-248,-38,-236,36,-238,54,-244,76,-236,98,-240,118,-224,136,-214,150,-196,160,-176,166,-140,170,-80,172,0,168,36];
  rd4_poly(c,cliff,P.rk2,3.4);
  const lb=[-168,36,-172,-40,-170,-120,-164,-186,-156,-226,-146,-238,-136,-258,-126,-240,-112,-244,-100,-254,-78,-244,-56,-248,-38,-236,-50,-196,-70,-150,-86,-92,-92,-30,-98,36];
  const rec=[-98,36,-92,-30,-86,-92,-70,-150,-50,-196,-38,-236,36,-238,52,-198,70,-150,88,-92,96,-30,102,36];
  const rb=[102,36,96,-30,88,-92,70,-150,52,-198,36,-238,54,-244,76,-236,98,-240,118,-224,136,-214,150,-196,160,-176,166,-140,170,-80,172,0,168,36];
  rd4_fill(c,lb,P.rk1);rd4_fill(c,rec,P.rk3);rd4_fill(c,rb,P.rk2);
  /* the crag in slabs: tall staggered blocks, each lit on its left and shaded on its right, snow and icicles on the ledges */
  const crag=(reg,x0,x1,y0,lit)=>{c.save();c.beginPath();rd4_pts(c,reg);c.clip();const tones=lit?[P.rk0,P.rk0b,P.rk1]:[P.rk1,P.rk2,P.rk2b];
    for(let x=x0;x<x1;){const w=15+R()*20;let y=y0-R()*34;while(y<40){const h=30+R()*54,j=()=>(R()-.5)*5,q=[x+j(),y+j(),x+w+j(),y+3+j(),x+w-2+j(),y+h+j(),x+1+j(),y+h+2+j()];
        rd4_fill(c,q,tones[(R()*3)|0]);rd4_fill(c,[q[0],q[1],q[0]+w*.3,q[1]+1,q[6]+w*.25,q[7],q[6],q[7]],lit?'rgba(255,255,255,.14)':'rgba(255,255,255,.06)');
        rd4_fill(c,[q[2]-w*.3,q[3],q[2],q[3],q[4],q[5],q[4]-w*.3,q[5]],'rgba(18,14,40,.24)');rd4_open(c,[q[2],q[3],q[4],q[5],q[6],q[7]],'rgba(24,18,40,.55)',1.3);
        if(R()<.4){const yy=q[1]+h*(.3+R()*.4);rd4_open(c,[q[0]+w*.2,yy,q[0]+w*.45,yy+5,q[0]+w*.4,yy+11],'rgba(24,18,40,.45)',1)}
        if(R()<.55){rd4_open(c,[q[0]+1,q[1]-1,q[2]-1,q[3]-1],lit?P.sn:P.sn2,3.2);if(R()<.55)rd4_icicles(c,q[0]+2,q[2]-2,q[1]+1,7,P,R,.8)}else rd4_open(c,[q[0],q[1],q[2],q[3]],'rgba(255,255,255,.3)',1.1);
        y+=h+2}x+=w}c.restore()};
  crag(lb,-178,-30,-256,1);crag(rb,30,178,-260,0);
  /* the recess: wet streaks and glazed ice on the rock */
  {const s=[];for(let i=0;i<26;i++){const x=-80+R()*160,y=-220+R()*230;s.push(x,y,x+(R()-.5)*3,y+12+R()*26)}rd4_segs(c,s,'rgba(14,10,24,.4)',1.4);
    for(let i=0;i<9;i++){const x=-84+R()*168,y=-200+R()*200;rd4_fill(c,[x-5,y,x+5,y-2,x+7,y+20,x-3,y+24],D?'rgba(150,30,36,.35)':'rgba(140,200,235,.35)')}}
  rd4_open(c,[-38,-236,-50,-196,-70,-150,-86,-92,-92,-30,-98,36],'rgba(20,14,30,.6)',2);rd4_open(c,[36,-238,52,-198,70,-150,88,-92,96,-30,102,36],'rgba(20,14,30,.6)',2);
  if(D){const s=[];for(let i=0;i<12;i++){const x=-160+R()*320,y=-230+R()*120;if(Math.abs(x)<60)continue;s.push(x,y,x+(R()-.5)*6,y+40+R()*60)}rd4_segs(c,s,'rgba(16,8,12,.55)',3)}
  rd4_ring(c,cliff,3.4);
  /* the falls: back columns, front columns, each with its bulges, rings and lit edge */
  const column=q=>{const back=!q[6],v0=q[3],v1=q[4],n=18,L=[],Rr=[];
    for(let j=0;j<=n;j++){const v=v0+(v1-v0)*j/n,y=Y(v),cx=rd4_icx(q,v),bul=1+.2*Math.sin(v*24+q[5])+.12*Math.sin(v*47+q[5]*2),tp=q[7]&&j>n-5?(n-j)/5:1,w=q[2]*bul*tp*(.85+v*.35);L.push(cx-w/2,y);Rr.unshift(cx+w/2*(1+.08*Math.sin(v*31+q[5])),y)}
    if(q[7])L.push(rd4_icx(q,v1)+.5,Y(v1)+8);
    const p=L.concat(Rr);rd4_poly(c,p,back?P.i3:P.i2,1.7);
    const sh=[],hi=[];for(let j=0;j<=n;j++){sh.push(Rr[(n-j)*2]-1.6,Rr[(n-j)*2+1]);hi.push(lerp(L[j*2],Rr[(n-j)*2],.28),L[j*2+1])}
    rd4_open(c,sh,back?P.i4:P.i3,2.6);rd4_open(c,hi,back?P.i2:P.i0,back?1.6:2.2);
    const rg=[];for(let j=1;j<n;j+=2){const xl=L[j*2],xr=Rr[(n-j)*2],y=L[j*2+1];rg.push(xl+1,y,xr-1,y+3)}rd4_segs(c,rg,back?'rgba(30,70,120,.35)':'rgba(255,255,255,.4)',1);};
  for(const q of rd4_ICOL)if(!q[6])column(q);for(const q of rd4_ICOL)if(q[6])column(q);
  /* the lip where it pours over, frozen in a bulge */
    {const p=[-46,-234,-38,-246,-22,-244,-8,-250,10,-246,26,-250,40,-242,46,-232];for(let i=0;i<=12;i++){const u=i/12,x=lerp(44,-44,u);p.push(x,-226+(i%2?9:0)+Math.sin(u*9)*2)}
    rd4_sm(c,p);fs(c,P.i1,OUT,2);rd4_fill(c,[10,-246,26,-250,40,-242,44,-232,30,-226,18,-232],P.i2);rd4_open(c,[-36,-240,-20,-243,-6,-246,10,-243],P.i0,2.2);
    rd4_dots(c,[[-24,-247,9,2.6],[14,-249,8,2.4]],P.sn);rd4_icicles(c,-40,40,-224,12,P,R,1)}
  /* snow on the cliff top, overhanging, with icicles */
  const cap=(pts,shade)=>{const n=pts.length/2,p=[];for(let i=0;i<n;i++)p.push(pts[i*2],pts[i*2+1]-6);for(let i=n-1;i>=0;i--)p.push(pts[i*2]+(R()-.5)*3,pts[i*2+1]+8+(i%2?6:0)+R()*4);
    rd4_sm(c,p);fs(c,shade?P.sn2:P.sn,OUT,2);const h=[];for(let i=0;i<n;i++)h.push(pts[i*2],pts[i*2+1]-4);rd4_open(c,h,'rgba(255,255,255,.9)',1.6);
    for(let i=0;i<n-1;i++)rd4_icicles(c,pts[i*2],pts[i*2+2],pts[i*2+1]+10,9,P,R,.9)};
  cap([-166,-180,-156,-226,-146,-238,-138,-252,-126,-240,-112,-244,-100,-252,-78,-243,-56,-246,-42,-238],0);cap([42,-240,54,-244,76,-236,98,-240,118,-224,136,-214,150,-196,160,-176],1);
  /* where it lands: a mound of ice, then the frozen pool and its banks */
  rd4_fill(c,[-174,36,174,36,170,62,-170,62],'rgba(0,0,0,0)');
  c.beginPath();c.ellipse(0,34,156,25,0,0,TAU);c.fillStyle=rd4_k(P.sn);c.fill();c.strokeStyle=rd4_k(P.snL);c.lineWidth=1.6;c.stroke();
  c.beginPath();c.ellipse(0,32,140,19,0,0,TAU);c.fillStyle=rd4_k(P.i2);c.fill();c.strokeStyle=rd4_k(OUT);c.lineWidth=2;c.stroke();
  c.save();c.beginPath();c.ellipse(0,32,140,19,0,0,TAU);c.clip();
  rd4_dots(c,[[-60,30,60,12],[50,36,46,9]],P.i3);rd4_dots(c,[[-70,27,40,7],[60,34,28,5]],P.i4);rd4_dots(c,[[-100,26,30,6],[96,28,30,7],[-10,40,40,6]],P.i1);
  rd4_dots(c,[[-120,30,14,4],[120,34,12,4],[30,24,10,3],[-40,40,14,3]],P.sn);
  {const s=[];for(let i=0;i<9;i++){const x=-110+R()*220,y=24+R()*16;s.push(x,y,x+10+R()*20,y)}rd4_segs(c,s,'rgba(255,255,255,.7)',1.4);
    const k=[];const cx=40,cy=34;for(let i=0;i<7;i++){const a=i/7*TAU+.3;let x=cx,y=cy;for(let j=0;j<3;j++){const nx=x+Math.cos(a+(R()-.5)*.6)*(9+R()*10),ny=y+Math.sin(a+(R()-.5)*.6)*(3+R()*3);k.push(x,y,nx,ny);x=nx;y=ny}}
    rd4_segs(c,k,P.i5,1.2);c.translate(.6,-.8);rd4_segs(c,k,'rgba(255,255,255,.65)',.8)}
  c.restore();
  /* the frozen splash at its foot: a mound of ice ridged with drips, lumps and snow on it */
  {const p=[-102,28,-94,14,-84,8,-74,0,-64,2,-52,-6,-40,-3,-28,-11,-16,-6,-4,-13,8,-8,20,-12,32,-5,44,-8,56,-1,68,2,80,8,92,16,102,28];
    const top=()=>{c.moveTo(p[0],p[1]);for(let i=2;i<p.length-2;i+=2)c.quadraticCurveTo(p[i],p[i+1],(p[i]+p[i+2])/2,(p[i+1]+p[i+3])/2);c.lineTo(p[p.length-2],p[p.length-1])};
    c.beginPath();top();c.quadraticCurveTo(0,38,p[0],p[1]);c.closePath();c.fillStyle=rd4_lg(c,0,-20,0,30,[[0,P.i0],[.45,P.i1],[1,P.i2]]);c.fill();c.strokeStyle=rd4_k(OUT);c.lineWidth=2.2;c.lineJoin='round';c.stroke();
    c.save();c.beginPath();top();c.quadraticCurveTo(0,38,p[0],p[1]);c.closePath();c.clip();
    const d1=[],d2=[];for(let x=-92;x<96;x+=7+R()*5){const yt=rd4_ry(p,x)||0,l=10+R()*18;(R()<.5?d1:d2).push(x,yt+2,x+(R()-.5)*2,yt+2+l)}rd4_segs(c,d1,P.i0,2.2);rd4_segs(c,d2,P.i3,1.6);
    rd4_dots(c,[[40,22,60,10],[70,14,30,10]],D?'rgba(60,0,10,.3)':'rgba(60,120,180,.28)');c.restore();
    rd4_open(c,[-80,4,-60,-3,-40,-6,-20,-9,0,-11,20,-9,40,-6],'rgba(255,255,255,.9)',2);
    rd4_dots(c,[[-52,-7,7,2],[-28,-12,7,2.2],[-4,-14,8,2.2],[20,-13,7,2],[44,-9,6,1.8]],P.sn)}
  /* frozen in the dead pool: bones and a skull under the ice */
  if(D){rd4_bone(c,-96,30,18,.3,'rgba(220,200,190,.6)',2);rd4_bone(c,86,38,16,-.4,'rgba(220,200,190,.6)',2);c.globalAlpha=.75;drawSkull(c,-30,34,.7);c.globalAlpha=1;
    drawSkull(c,-120,48,.62);rd4_bones(c,118,52,.75,P,R)}
  /* rocks and pines at the sides, drifts */
  rd4_rock(c,-130,46,15,P,R,true);rd4_rock(c,136,48,13,P,R,true);rd4_rock(c,-104,52,8,P,R,true);rd4_rock(c,112,54,7,P,R,true);
  if(D){rd4_snag(c,-152,30,.95,P,R);rd4_snag(c,150,26,.85,P,R);rd4_snag(c,-138,10,.6,P,R,1)}
  else{rd4_pine(c,-152,30,.92,P);rd4_pine(c,151,28,.82,P);rd4_pine(c,-136,8,.58,P);rd4_pine(c,160,4,.5,P)}
  rd4_drift(c,-120,58,34,7,P);rd4_drift(c,110,58,36,7,P);rd4_drift(c,-10,60,40,5,P)}
SCENE_ART.icefall={box:[-170,-260,170,60],foot:[150,55],
  draw(c,D,R){rd4_icefall(c,!!D)},
  live(c,t,D,q){const P=rd4_PAL[D?1:0],T=t*.13,k=Math.floor(T)%5,u=T-Math.floor(T),Q=rd4_ICOL[[1,8,3,10,6][k]],v=.06+u*.84,x=rd4_icx(Q,v)-Q[2]*.15,y=rd4_IY0+v*(rd4_IY1-rd4_IY0),a=Math.sin(u*Math.PI);
    glow(c,x,y,18,P.ig,.55*a);rd4_spark(c,x,y,3+a*7,`rgba(255,255,255,${.95*a})`);c.strokeStyle=`rgba(255,255,255,${.6*a})`;c.lineWidth=1;c.beginPath();c.moveTo(x-6*a,y-6*a);c.lineTo(x+6*a,y+6*a);c.moveTo(x+6*a,y-6*a);c.lineTo(x-6*a,y+6*a);c.stroke();
    const u2=(t*.07+.5)%1,a2=Math.sin(u2*Math.PI),x2=-110+u2*220,y2=30+Math.sin(u2*5)*4;glow(c,x2,y2,12,P.ig,.45*a2);rd4_spark(c,x2,y2,2+a2*4.5,`rgba(255,255,255,${.9*a2})`)}};

/* ================= the mammoth in the ice ================= */
/* the mammoth, side on, facing left, feet at y=0 */
function rd4_mam(c,D,R){const H='#7a4426',H2='#5a301b',H3='#9c5a32',H4='#b8733f',SK='#6b4030',IV='#f0e4c6',IV2='#cdbb90';
  const tusk=(x0,y0,c1x,c1y,c2x,c2y,x1,y1,w0,col,col2)=>{const n=16,L=[],Rr=[];for(let i=0;i<=n;i++){const u=i/n,m=1-u,x=m*m*m*x0+3*m*m*u*c1x+3*m*u*u*c2x+u*u*u*x1,y=m*m*m*y0+3*m*m*u*c1y+3*m*u*u*c2y+u*u*u*y1,
      dx=3*m*m*(c1x-x0)+6*m*u*(c2x-c1x)+3*u*u*(x1-c2x),dy=3*m*m*(c1y-y0)+6*m*u*(c2y-c1y)+3*u*u*(y1-c2y),l=Math.hypot(dx,dy)||1,w=w0*(1-u*.82);L.push(x-dy/l*w/2,y+dx/l*w/2);Rr.unshift(x+dy/l*w/2,y-dx/l*w/2)}
    rd4_poly(c,L.concat(Rr),col,2.2);rd4_open(c,Rr.slice(0,Rr.length-6),col2,w0*.25);const s=[];for(let i=3;i<n;i+=3)s.push(L[i*2],L[i*2+1],Rr[(n-i)*2],Rr[(n-i)*2+1]);rd4_segs(c,s,'rgba(120,100,60,.35)',1)};
  /* the far legs and tusk */
  rd4_poly(c,[-46,-60,-18,-60,-17,-4,-20,0,-44,0,-47,-4],H2,2);rd4_poly(c,[56,-62,84,-62,83,-4,80,0,58,0,55,-4],H2,2);
  tusk(-92,-90,-112,-40,-160,-40,-152,-94,9,'#ddd0ae',IV2);
  /* the body's hair */
  const body=[-100,-96,-108,-118,-98,-142,-76,-158,-52,-156,-38,-149,-22,-153,10,-140,45,-127,78,-115,96,-97,103,-72,97,-46,78,-38,40,-36,0,-32,-40,-36,-70,-42,-88,-60,-96,-80];
  rd4_sm(c,body);fs(c,H,OUT,2.6);
  c.save();rd4_sm(c,body);c.clip();
  rd4_dots(c,[[30,-60,90,34],[-60,-70,40,26]],H2);rd4_dots(c,[[-40,-140,40,16,-.2],[20,-128,50,12,-.25],[-80,-140,20,12]],H3);
  {const s1=[],s2=[],s3=[];for(let i=0;i<150;i++){const x=-110+R()*215,y=-160+R()*130,l=6+R()*10,b=(R()-.5)*4;(i%3===0?s1:i%3===1?s2:s3).push([x,y,l,b])}
    for(const [L,col,w] of[[s1,H2,1.5],[s2,H3,1.3],[s3,H4,1]]){c.beginPath();for(const q of L){c.moveTo(q[0],q[1]);c.quadraticCurveTo(q[0]+q[3],q[1]+q[2]*.5,q[0]+q[3]*.4,q[1]+q[2])}c.strokeStyle=rd4_k(col);c.lineWidth=w;c.lineCap='round';c.stroke()}}
  c.restore();
  /* the long fringe of hair under the belly and over the legs */
  {const p=[];for(let x=-86;x<=96;x+=7){const y=x<-60?-50:x>80?-44:-36;p.push(x-3,y-6,x,y+8+((x*7)%5),x+3,y-6)}c.beginPath();for(let i=0;i<p.length;i+=6){c.moveTo(p[i],p[i+1]);c.lineTo(p[i+2],p[i+3]);c.lineTo(p[i+4],p[i+5])}c.fillStyle=rd4_k(H2);c.fill();c.strokeStyle=rd4_k(OUT);c.lineWidth=1.3;c.lineJoin='round';c.stroke()}
  /* the near legs: columns of hair down to round feet with nails */
  const leg=(x0,x1,yt,col)=>{rd4_poly(c,[x0,yt,x1,yt,x1+1,-6,x1-2,0,x0+2,0,x0-1,-6],col,2.2);const s=[];for(let i=0;i<8;i++){const x=lerp(x0+3,x1-3,i/7),y=yt+6+(i%3)*5;s.push(x,y,x+(i%2?1:-1),y+14)}rd4_segs(c,s,H2,1.4);
    rd4_segs(c,[x0+2,yt+14,x0+3,-10],'rgba(255,200,150,.25)',1.4);rd4_dots(c,[[x0+6,-1.5,3,1.8],[(x0+x1)/2,-1,3.2,1.8],[x1-6,-1.5,3,1.8]],IV2);
    c.beginPath();for(let x=x0-1;x<x1+1;x+=4.4){c.moveTo(x,yt+2);c.lineTo(x+2.2,yt+12+((x*3)%5));c.lineTo(x+4.4,yt+2)}c.fillStyle=rd4_k(H);c.fill();c.strokeStyle=rd4_k(OUT);c.lineWidth=1.1;c.stroke()};
  leg(-82,-50,-56,H);leg(52,88,-58,H);
  /* the head: an ear, a closed eye, the trunk curled, the near tusk */
  c.beginPath();c.moveTo(-50,-130);c.quadraticCurveTo(-64,-132,-64,-116);c.quadraticCurveTo(-62,-104,-50,-106);c.closePath();fs(c,H2,'rgba(43,33,48,.6)',1.2);rd4_segs(c,[-60,-126,-61,-110,-55,-128,-56,-108],H3,1.1);
  c.beginPath();c.moveTo(-96,-116);c.quadraticCurveTo(-90,-112,-84,-116);c.strokeStyle=rd4_k(OUT);c.lineWidth=1.8;c.stroke();rd4_segs(c,[-93,-114,-94,-111,-89,-113,-89,-110],OUT,1);
  {const p=[-108,-104,-118,-80,-120,-50,-112,-26,-100,-16,-90,-20,-90,-28,-98,-28,-104,-40,-104,-62,-96,-88];rd4_sm(c,p);fs(c,SK,OUT,2.2);
    const s=[];for(let i=0;i<9;i++){const y=-92+i*8,x=-115+Math.min(4,i*.6);s.push(x,y,x+12,y+1.5)}rd4_segs(c,s,'rgba(40,20,10,.45)',1.1);rd4_segs(c,[-114,-80,-116,-50],'rgba(255,200,160,.25)',1.6)}
  tusk(-98,-84,-122,-34,-176,-38,-160,-102,11,IV,IV2);
  rd4_segs(c,[-100,-148,-82,-155,-60,-156,-40,-150],'rgba(255,220,180,.3)',2)}
/* the mammoth's bones, same pose */
function rd4_mamskel(c,R){const B='#e6dfc8',B2='#b8b09a',B3='#8a8270';
  const bone=(s,w,col)=>{rd4_segs(c,s,OUT,w+2.4);rd4_segs(c,s,col||B,w)};
  /* the far legs and tusk */
  bone([-36,-100,-40,-60,-40,-60,-34,-6,64,-96,62,-52,62,-52,68,-6],4,B3);
  {c.beginPath();c.moveTo(-92,-90);c.bezierCurveTo(-112,-40,-160,-40,-152,-94);c.strokeStyle=rd4_k(OUT);c.lineWidth=9;c.lineCap='round';c.stroke();c.strokeStyle=rd4_k(B2);c.lineWidth=6;c.stroke()}
  /* ribs */
  for(let i=0;i<10;i++){const x=-34+i*9.4,yt=-140+i*2.6-(i<3?6:0),hh=58-Math.abs(i-3.5)*4;c.beginPath();c.moveTo(x,yt);c.quadraticCurveTo(x-12,yt+hh*.55,x-4,yt+hh);c.strokeStyle=rd4_k(OUT);c.lineWidth=5.6;c.stroke();c.strokeStyle=rd4_k(i%2?B2:B);c.lineWidth=3.2;c.stroke()}
  /* the spine: vertebrae with tall spines over the shoulder */
  for(let i=0;i<22;i++){const u=i/21,x=-48+u*150,y=-148+u*58+Math.sin(u*Math.PI)*-8,sp=u<.4?16-u*30:4;bone([x,y,x-2,y-sp],2,B2);ell(c,x,y,3.6,3);fs(c,B,OUT,1.2)}
  /* shoulder blade and hip */
  rd4_poly(c,[-50,-140,-28,-138,-44,-96,-54,-100],B,1.8);rd4_segs(c,[-46,-134,-46,-104],B3,1.2);
  rd4_poly(c,[58,-110,86,-112,92,-92,74,-84,60,-92],B,1.8);ell(c,72,-98,4,3.4);fs(c,B3,OUT,1);
  /* the tail */
  for(let i=0;i<6;i++){ell(c,104+i*3,-86+i*7,2.4-i*.2,2-i*.2);fs(c,B2,OUT,1)}
  /* near legs */
  bone([-46,-100,-58,-56,-58,-56,-56,-8,70,-96,74,-54,74,-54,70,-8],5.4,B);
  for(const q of[[-56,-56],[74,-54]]){ell(c,q[0],q[1],5,4.4);fs(c,B,OUT,1.4)}
  for(const q of[[-66,-3],[60,-3]])for(let k=0;k<4;k++){ell(c,q[0]+k*6,q[1],3,2.2);fs(c,k%2?B2:B,OUT,1)}
  /* the skull: a high dome, the eye socket, the nose high on the brow, the jaw */
  const sk=[-108,-96,-112,-122,-100,-146,-78,-160,-54,-154,-44,-136,-52,-114,-70,-100,-88,-86];rd4_sm(c,sk);fs(c,B,OUT,2.4);
  c.save();rd4_sm(c,sk);c.clip();rd4_dots(c,[[-58,-128,22,30]],'rgba(120,100,70,.25)');c.restore();
  rd4_dots(c,[[-80,-118,8,7],[-102,-130,5,4],[-64,-140,4,6]],'#2a1416');rd4_dots(c,[[-80,-118,2,2]],'#ff3b2f');
  rd4_poly(c,[-96,-84,-74,-80,-66,-92,-60,-74,-80,-66,-96,-74],B2,1.8);
  {c.beginPath();c.moveTo(-98,-84);c.bezierCurveTo(-122,-34,-176,-38,-160,-102);c.strokeStyle=rd4_k(OUT);c.lineWidth=12;c.stroke();c.strokeStyle=rd4_k(B);c.lineWidth=8.4;c.stroke();
    c.beginPath();c.moveTo(-104,-68);c.bezierCurveTo(-124,-36,-168,-42,-158,-90);c.strokeStyle=rd4_k(B2);c.lineWidth=2.4;c.stroke();rd4_segs(c,[-140,-48,-136,-56,-136,-56,-140,-62],OUT,1)}}
function rd4_mammoth(c,D){const P=rd4_PAL[D?1:0],R=rng(303);
  c.fillStyle=rd4_k('rgba(40,50,90,.2)');ell(c,4,6,198,30);c.fill();
  /* the block and its faces */
  const F={all:[-176,4,-188,-50,-182,-112,-156,-152,-104,-174,-10,-180,80,-178,138,-164,172,-128,188,-66,182,-10,150,8,30,12,-100,10],
    top:[-156,-152,-104,-174,-10,-180,80,-178,138,-164,112,-150,20,-156,-70,-156,-128,-142],
    left:[-176,4,-188,-50,-182,-112,-156,-152,-128,-142,-146,-96,-150,-30,-130,8,-100,10],
    right:[138,-164,172,-128,188,-66,182,-10,150,8,140,4,152,-58,144,-120,112,-150],
    ml:[-128,-142,-70,-156,20,-156,10,-80,30,12,-100,10,-130,8,-150,-30,-146,-96],
    mr:[20,-156,112,-150,144,-120,152,-58,140,4,30,12,10,-80]};
  c.fillStyle=rd4_lg(c,-180,-180,180,10,D?[[0,P.i3],[.55,P.i4],[1,P.i5]]:[[0,P.i2],[.5,P.i3],[1,P.i4]]);poly(c,F.all);c.fill();
  /* what is in it, once per face, each face bending the light its own way */
  const inside=(clip,dx,dy,sx,sy,k)=>{c.save();poly(c,clip);c.clip();c.translate(dx,dy);c.transform(sx,0,k,sy,0,0);c.translate(24,0);c.scale(.9,.9);if(D)rd4_mamskel(c,R);else rd4_mam(c,D,rng(304));c.restore()};
  inside(F.ml,0,0,1,1,0);inside(F.mr,5,-3,.98,1.02,-.04);inside(F.left,-7,5,1.05,1.02,.06);inside(F.right,9,-4,.96,1.04,-.07);inside(F.top,3,-8,1.02,.92,0);
  /* the spears' heads inside */
  const spears=[[-166,-118,-199,-150,1],[166,-100,199,-136,1],[44,-170,56,-189,1]];
  for(const s of spears){const dx=s[0]-s[2],dy=s[1]-s[3],l=Math.hypot(dx,dy),ux=dx/l,uy=dy/l;rd4_beam(c,[s[0],s[1],s[0]+ux*14,s[1]+uy*14],D?'#3a2a22':'#6b4526',2.4);
    rd4_poly(c,[s[0]+ux*12-uy*4,s[1]+uy*12+ux*4,s[0]+ux*28,s[1]+uy*28,s[0]+ux*12+uy*4,s[1]+uy*12-ux*4],D?'#5a5056':'#8a95a8',1.2)}
  /* the ice over it: each face its own tint, sheen, bubbles, cracks */
  const tint=D?[['rgba(160,40,46,.26)',F.ml],['rgba(130,24,32,.34)',F.mr],['rgba(220,110,110,.44)',F.left],['rgba(90,10,20,.52)',F.right],['rgba(230,150,150,.52)',F.top]]
    :[['rgba(196,234,250,.12)',F.ml],['rgba(150,204,238,.2)',F.mr],['rgba(232,250,255,.5)',F.left],['rgba(60,120,185,.46)',F.right],['rgba(236,250,255,.62)',F.top]];
  for(const q of tint)rd4_fill(c,q[1],q[0]);
  c.save();poly(c,F.all);c.clip();
  for(const b of[[-150,-180,34],[-70,-180,20],[30,-180,46],[120,-180,16]])rd4_fill(c,[b[0],b[1],b[0]+b[2],b[1],b[0]+b[2]-110,b[1]+200,b[0]-110,b[1]+200],'rgba(255,255,255,.12)');
  {c.strokeStyle=rd4_k('rgba(255,255,255,.75)');c.lineWidth=.9;for(let i=0;i<40;i++){const x=-160+R()*330,y=-160+R()*160,r=.8+R()*2.4;ell(c,x,y,r,r);c.stroke()}}
  for(const k of[[-110,-140,[-100,-118,-114,-96,-102,-74,-108,-52]],[70,0,[80,-22,72,-44,88,-62,82,-84]],[130,-140,[136,-118,126,-96,134,-74]],[-166,-30,[-146,-40,-132,-26,-114,-34]],[-20,-150,[-12,-132,-24,-118,-16,-104]]]){const p=[k[0],k[1]].concat(k[2]);
    const q=[];for(let i=p.length-2;i>=0;i-=2)q.push(p[i]+6,p[i+1]+2);rd4_fill(c,p.concat(q),'rgba(255,255,255,.2)');
    rd4_open(c,p,D?'#3a0810':'#2c5e8c',1.4);c.save();c.translate(1,-1);rd4_open(c,p,'rgba(255,255,255,.85)',1);c.restore()}
  c.restore();
  /* the faces' edges, bright where the light catches them */
  rd4_open(c,[-128,-142,-70,-156,20,-156,112,-150],'rgba(255,255,255,.9)',2.2);rd4_open(c,[-128,-142,-146,-96,-150,-30,-130,8],'rgba(255,255,255,.8)',1.8);
  rd4_open(c,[20,-156,10,-80,30,12],'rgba(255,255,255,.5)',1.4);rd4_open(c,[112,-150,144,-120,152,-58,140,4],D?'rgba(255,170,170,.45)':'rgba(220,245,255,.65)',1.6);
  rd4_open(c,[-174,-6,-184,-50,-178,-112,-154,-148],'rgba(255,255,255,.95)',2.6);
  rd4_ring(c,F.all,3.6);
  /* snow on the top, hanging over the front, icicles */
  {const p=[-162,-152,-150,-168,-104,-182,-40,-186,10,-187,80,-186,140,-170,152,-160,132,-156,110,-152,84,-156,56,-153,20,-158,-12,-155,-44,-159,-76,-156,-104,-153,-128,-146,-150,-150];
    rd4_sm(c,p);fs(c,P.sn,OUT,2.2);rd4_fill(c,[70,-184,120,-178,150,-164,150,-156,124,-152,96,-166],P.sn2);
    c.beginPath();c.moveTo(-136,-170);c.quadraticCurveTo(-60,-188,10,-183);c.strokeStyle=rd4_k('rgba(255,255,255,.95)');c.lineWidth=2;c.stroke();
    rd4_icicles(c,-126,112,-152,10,P,R,.9)}
  /* the clan's spears: shafts, bindings, feathers (black rags in the dead world) */
  for(const s of spears){const dx=s[2]-s[0],dy=s[3]-s[1],l=Math.hypot(dx,dy),nx=-dy/l,ny=dx/l,ex=s[2],ey=s[3];rd4_beam(c,[s[0],s[1],ex,ey],D?'#3a2a22':'#8a5a34',2.6);rd4_segs(c,[s[0]+dx*.1,s[1]+dy*.1-1,s[0]+dx*.9,s[1]+dy*.9-1],'rgba(255,230,190,.3)',1);
    rd4_beam(c,[s[0]+dx*.6,s[1]+dy*.6,s[0]+dx*.7,s[1]+dy*.7],D?'#2a2228':'#c8443a',3.4);
    if(D){c.beginPath();c.moveTo(ex-dx*.08,ey-dy*.08);c.lineTo(ex-dx*.1+nx*9+4,ey-dy*.1+ny*9+12);c.lineTo(ex-dx*.16+nx*4,ey-dy*.16+ny*4+16);c.lineTo(ex-dx*.2,ey-dy*.2+8);c.closePath();fs(c,'#17121a',OUT,1.2)}
    else for(const sd of[-1,1])rd4_poly(c,[ex-dx*.04,ey-dy*.04,ex-dx*.08+nx*sd*6,ey-dy*.08+ny*sd*6,ex-dx*.2+nx*sd*5,ey-dy*.2+ny*sd*5,ex-dx*.16,ey-dy*.16],sd>0?'#f1e6c8':'#3a6fc0',1);
    if(s[4])rd4_dots(c,[[s[0]+dx*.04,s[1]+dy*.04-2,5,2]],P.sn)}
  /* chips of ice broken off, drifts piled against the foot, in the dead world bones */
  const chip=(x,y,r,a)=>{c.save();c.translate(x,y);c.rotate(a);rd4_poly(c,[-r,0,-r*.7,-r*.8,r*.2,-r,r,-r*.3,r*.8,0],P.i2,1.5);rd4_fill(c,[-r*.7,-r*.8,r*.2,-r,0,-r*.4,-r*.6,-r*.2],P.i0);rd4_fill(c,[r*.2,-r,r,-r*.3,r*.8,0,r*.1,0,0,-r*.4],P.i3);c.restore()};
  rd4_drift(c,-170,10,40,14,P);rd4_drift(c,172,10,38,13,P);rd4_drift(c,-90,14,50,12,P);rd4_drift(c,70,14,60,12,P);rd4_drift(c,0,18,40,8,P);
  chip(-150,34,9,.2);chip(-138,40,5,-.3);chip(160,32,8,-.2);chip(96,42,6,.4);chip(-60,46,5,0);
  rd4_drift(c,-140,44,36,8,P);rd4_drift(c,130,48,40,8,P);
  rd4_rock(c,-188,30,10,P,R,true);rd4_rock(c,188,36,9,P,R,true);
  if(D){rd4_bones(c,-60,42,.9,P,R);rd4_bones(c,100,52,.8,P,R);c.fillStyle='rgba(110,8,12,.45)';ell(c,20,32,30,6);c.fill();drawSkull(c,30,30,.7)}
  else{const s=[];for(let i=0;i<8;i++)s.push([-30+i*12,46+Math.sin(i)*2+(i%2?2:-2),1.8,1.2]);rd4_dots(c,s,'rgba(110,140,180,.45)');rd4_beam(c,[-124,52,-80,36],'#8a5a34',2);rd4_poly(c,[-80,36,-68,30,-74,40],'#8a95a8',1)}}
SCENE_ART.mammoth={box:[-200,-190,200,60],foot:[180,55],draw(c,D,R){rd4_mammoth(c,!!D)}};

/* ================= the ice crystals ================= */
/* one crystal: a six-sided prism with a pointed end, grown from (x,y) at angle a from upright, length L, width w */
function rd4_prism(c,x,y,L,w,a,P,D){c.save();c.translate(x,y);c.rotate(a);const h=w/2,q=w*.22,tl=w*.95,bl=-L+tl,ch=w*.14,lw=w>40?2.8:w>26?2.2:1.7;
  const C=D?{l:'#b8434a',f:'#8a2830',r:'#561620',tl:'#e88a88',tf:'#b24a50',tr:'#7a2028',e:'rgba(30,6,10,.55)',hi:'rgba(255,190,180,.7)',bk:'rgba(255,170,160,.3)'}
    :{l:'#e2f6fe',f:'#acdcf2',r:'#70b0d8',tl:'#ffffff',tf:'#d4f1fd',tr:'#8fc6e6',e:'rgba(46,96,150,.6)',hi:'rgba(255,255,255,.85)',bk:'rgba(255,255,255,.4)'};
  rd4_fill(c,[-h,6,-q,8,-q,bl,-h,bl+ch],C.l);rd4_fill(c,[-q,8,q,8,q,bl,-q,bl],C.f);rd4_fill(c,[q,8,h,6,h,bl+ch,q,bl],C.r);
  rd4_fill(c,[-h,bl+ch,-q,bl,0,-L],C.tl);rd4_fill(c,[-q,bl,q,bl,0,-L],C.tf);rd4_fill(c,[q,bl,h,bl+ch,0,-L],C.tr);
  /* see-through: the back edges show faintly, a frosted glow at the root */
  rd4_open(c,[-h,bl+ch,0,bl+ch*2.2,h,bl+ch],C.bk,1);rd4_segs(c,[0,6,0,bl+ch*2.2],C.bk,1);
  c.fillStyle=rd4_lg(c,0,8,0,bl*.5,[[0,D?'rgba(255,120,110,.45)':'rgba(255,255,255,.75)'],[1,'rgba(255,255,255,0)']]);poly(c,[-h,6,h,6,h,bl*.5,-h,bl*.5]);c.fill();
  rd4_segs(c,[-q*.45,2,-q*.45,bl+2],C.hi,Math.max(1.2,w*.07));rd4_segs(c,[-h*.75,0,-h*.75,bl+ch+3],C.hi,Math.max(1,w*.04));rd4_segs(c,[q+(h-q)*.5,0,q+(h-q)*.5,bl+ch+4],D?'rgba(255,120,110,.25)':'rgba(255,255,255,.3)',1);
  {const R=rng((L*7+w*13)|0),s=[];for(let i=0;i<Math.round(L/30);i++){const yy=bl+6+R()*(-bl-14),xx=-q+R()*q*2;s.push(xx,yy,xx+(R()-.5)*w*.3,yy+4+R()*8)}rd4_segs(c,s,C.hi,1)}
  rd4_segs(c,[-q,8,-q,bl,q,8,q,bl],C.e,1.2);rd4_open(c,[-h,bl+ch,-q,bl,q,bl,h,bl+ch],C.e,1.2);rd4_segs(c,[-q,bl,0,-L,q,bl,0,-L],C.e,1);
  rd4_ring(c,[-h,6,-h,bl+ch,0,-L,h,bl+ch,h,6],lw);
  c.restore()}
const rd4_XTAL=[[38,-6,146,44,.34,0],[-40,-8,124,40,-.36,0],[10,-14,112,34,.08,0],[2,-2,212,58,-.05,1],[-54,0,134,46,-.44,1],[50,2,148,48,.38,1],[-74,16,58,26,-.78,2],[70,18,54,24,.86,2],[-24,20,52,24,-.24,2],[24,22,44,22,.34,2]];
function rd4_crystals(c,D){const P=rd4_PAL[D?1:0],R=rng(515);
  c.fillStyle=rd4_k('rgba(40,50,90,.2)');ell(c,4,10,112,22);c.fill();
  glow(c,0,-80,120,D?'200,30,30':'170,230,255',.25);
  for(const q of rd4_XTAL)if(q[5]===0)rd4_prism(c,q[0],q[1],q[2],q[3],q[4],P,D);
  for(const q of rd4_XTAL)if(q[5]===1)rd4_prism(c,q[0],q[1],q[2],q[3],q[4],P,D);
  /* the snow they grow from: a mound heaped about their roots, shaded under the right, rocks in it */
  const mound=(p,yb)=>{c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length-2;i+=2)c.quadraticCurveTo(p[i],p[i+1],(p[i]+p[i+2])/2,(p[i+1]+p[i+3])/2);c.lineTo(p[p.length-2],p[p.length-1]);
    c.quadraticCurveTo(0,yb,p[0],p[1]);c.closePath();c.fillStyle=rd4_k(P.sn);c.fill();
    c.save();c.clip();c.fillStyle=rd4_lg(c,0,yb-40,0,yb,[[0,'rgba(0,0,0,0)'],[1,P.snA]]);c.fillRect(-130,yb-60,260,70);c.fillStyle=rd4_k(P.snA);ell(c,p[p.length-2]-30,yb-8,50,18);c.fill();c.restore();
    c.beginPath();c.moveTo((p[2]+p[4])/2,(p[3]+p[5])/2);for(let i=4;i<p.length-4;i+=2)c.quadraticCurveTo(p[i],p[i+1],(p[i]+p[i+2])/2,(p[i+1]+p[i+3])/2);c.strokeStyle=rd4_k(OUT);c.lineWidth=2;c.stroke()};
  mound([-116,30,-108,14,-92,6,-78,-2,-62,-6,-46,-2,-30,-12,-10,-16,10,-14,28,-8,44,-6,62,-2,80,2,98,10,110,18,118,32],38);
  rd4_open(c,[-100,12,-86,4,-70,-3,-52,-4,-34,-11,-14,-14],'rgba(255,255,255,.95)',2.2);
  rd4_rock(c,-86,22,7,P,R,true);rd4_rock(c,40,18,6,P,R,true);
  for(const q of rd4_XTAL)if(q[5]===2)rd4_prism(c,q[0],q[1],q[2],q[3],q[4],P,D);
  /* snow heaped over the roots of the small ones, little clusters standing out in the snow */
  for(const q of[[-74,22,15,6],[70,24,15,6],[-24,26,13,5],[24,28,12,5]]){c.beginPath();c.moveTo(q[0]-q[2],q[1]+1);c.quadraticCurveTo(q[0]-q[2]*.6,q[1]-q[3]*1.3,q[0],q[1]-q[3]);c.quadraticCurveTo(q[0]+q[2]*.6,q[1]-q[3]*1.2,q[0]+q[2],q[1]+1);c.closePath();c.fillStyle=rd4_k(P.sn);c.fill();
    c.beginPath();c.moveTo(q[0]-q[2]*.9,q[1]);c.quadraticCurveTo(q[0]-q[2]*.6,q[1]-q[3]*1.3,q[0],q[1]-q[3]);c.quadraticCurveTo(q[0]+q[2]*.6,q[1]-q[3]*1.2,q[0]+q[2]*.9,q[1]);c.strokeStyle=rd4_k(P.snL);c.lineWidth=1.3;c.stroke();
    c.fillStyle=rd4_k(P.snA);ell(c,q[0]+q[2]*.35,q[1]-q[3]*.1,q[2]*.5,q[3]*.45);c.fill()}
  for(const g of[[-104,34,1],[104,36,-1],[-46,40,1]]){const x=g[0],y=g[1],k=g[2];rd4_prism(c,x-5*k,y,20,9,-.35*k,P,D);rd4_prism(c,x+4*k,y+1,14,8,.3*k,P,D);rd4_prism(c,x,y+2,26,10,-.05*k,P,D);
    c.beginPath();c.moveTo(x-16,y+4);c.quadraticCurveTo(x,y-4,x+16,y+4);c.quadraticCurveTo(x,y+8,x-16,y+4);c.closePath();c.fillStyle=rd4_k(P.sn);c.fill();c.strokeStyle=rd4_k(P.snL);c.lineWidth=1.1;c.stroke()}
  if(D){rd4_bones(c,-60,46,.8,P,R);drawSkull(c,36,38,.66);c.fillStyle='rgba(120,10,14,.5)';ell(c,0,30,30,5);c.fill();glow(c,0,-20,50,'255,40,30',.3)}
  rd4_drift(c,-90,46,30,6,P);rd4_drift(c,84,48,30,6,P)}
/* the glints: where the light catches the facets */
const rd4_XG=[[-6,-196,0],[-90,-104,1.7],[92,-118,3.1],[30,-128,4.4],[-40,-60,5.6],[60,-64,.9],[-80,4,2.5],[76,-8,3.8]];
SCENE_ART.crystals={box:[-120,-220,120,50],foot:[100,45],
  draw(c,D,R){rd4_crystals(c,!!D)},
  live(c,t,D,q){const P=rd4_PAL[D?1:0];for(const g of rd4_XG){const a=Math.pow(Math.max(0,Math.sin(t*1.3+g[2]*1.7)),8);if(a<.03)continue;
    glow(c,g[0],g[1],14,P.ig,.6*a);rd4_spark(c,g[0],g[1],2+a*8,`rgba(255,255,255,${a})`);rd4_spark(c,g[0],g[1],1+a*3,D?`rgba(255,200,190,${a})`:`rgba(255,255,255,${a})`)}
    const u=(t*.09)%1,y=-200+u*220,a=Math.sin(u*Math.PI)*.18;c.fillStyle=D?`rgba(255,120,110,${a})`:`rgba(255,255,255,${a})`;c.beginPath();c.moveTo(-40,y);c.lineTo(40,y-30);c.lineTo(40,y-22);c.lineTo(-40,y+8);c.closePath();c.fill()}};

/* ================= the two ranges ================= */
const rd4_RANGE1={seed:101,mist:-150,far:{x0:-300,x1:300,by:-100,top:-268,var:46,seed:31},
  peaks:[{x:-40,y:-318,wl:250,wr:225,by:-50,sp:22,sn:.25,cv:1.6,ribs:5,seed:11,tilt:-.2},{x:208,y:-262,wl:176,wr:200,by:-44,sp:-12,sn:.24,cv:1.6,ribs:4,seed:12,tilt:-.15},
    {x:-252,y:-238,wl:168,wr:168,by:-38,sp:16,sn:.24,cv:1.55,ribs:4,seed:13,tilt:-.22},{x:352,y:-186,wl:110,wr:68,by:-14,sp:8,sn:.26,cv:1.5,ribs:3,seed:14}],
  hills:[{x:-328,y:-112,wl:90,wr:124,by:0,sn:.3,ribs:3,seed:21,dk:1,dome:1.45},{x:-150,y:-126,wl:128,wr:120,by:0,sn:.3,ribs:4,seed:22,dk:1,dome:1.5},{x:50,y:-110,wl:118,wr:128,by:0,sn:.3,ribs:4,seed:25,dk:1,dome:1.45},
    {x:240,y:-128,wl:128,wr:118,by:0,sn:.3,ribs:4,seed:23,dk:1,dome:1.5},{x:382,y:-98,wl:82,wr:38,by:0,sn:.3,ribs:3,seed:26,dk:1,dome:1.4}],
  top:x=>-50+Math.sin(x*.02)*6,clear:[[-130,8,60],[176,4,56]],rocks:[[-262,30,14],[-200,40,10],[-30,46,16],[66,44,12],[250,34,15],[322,22,10]],
  track:[-120,52],bones:[[-262,46,.9],[-60,50,.8],[120,48,.85],[300,30,.7]],ribcage:[230,48,.9]};
const rd4_RANGE2={seed:202,mist:-150,far:{x0:-300,x1:300,by:-100,top:-276,var:40,seed:37},
  peaks:[{x:-50,y:-206,wl:165,wr:165,by:-40,sp:4,sn:.62,cv:1.1,ribs:3,seed:44},{x:126,y:-322,wl:190,wr:170,by:-48,sp:8,sn:.24,cv:2,ribs:5,seed:41,tilt:-.26},{x:-212,y:-252,wl:208,wr:200,by:-44,sp:26,sn:.3,cv:1.25,ribs:5,seed:42,tilt:-.12},
    {x:338,y:-208,wl:128,wr:82,by:-18,sp:-6,sn:.26,cv:1.6,ribs:3,seed:43}],
  glacier:{seed:61,h:22,L:[-57,-196,-62,-180,-74,-160,-90,-138,-103,-116,-108,-98],R:[-43,-196,-36,-180,-24,-160,-9,-138,2,-116,8,-98]},
  hills:[{x:-330,y:-114,wl:88,wr:120,by:0,sn:.3,ribs:3,seed:51,dk:1,dome:1.45},{x:-196,y:-122,wl:110,wr:84,by:0,sn:.3,ribs:3,seed:52,dk:1,dome:1.5},{x:92,y:-118,wl:96,wr:120,by:0,sn:.3,ribs:4,seed:53,dk:1,dome:1.45},
    {x:268,y:-128,wl:120,wr:110,by:0,sn:.3,ribs:4,seed:54,dk:1,dome:1.5},{x:384,y:-96,wl:70,wr:36,by:0,sn:.3,ribs:3,seed:55,dk:1,dome:1.4}],
  top:x=>-50+Math.sin(x*.017+1)*6,stream:{w:9,pts:[-48,-76,-30,-58,-58,-36,-34,-12,-60,14,-42,44]},clear:[[-280,10,54],[146,6,58]],rocks:[[-120,36,14],[30,44,12],[-330,18,11],[120,40,15],[300,30,12]],
  track:[60,50],bones:[[-200,48,.85],[20,50,.8],[150,46,.9],[330,26,.7]],ribcage:[-140,50,.9]};
SCENE_ART.peaks1={box:[-420,-330,420,60],foot:[400,60],draw(c,D,R){rd4_range(c,!!D,rd4_RANGE1)}};
SCENE_ART.peaks2={box:[-420,-330,420,60],foot:[400,60],draw(c,D,R){rd4_range(c,!!D,rd4_RANGE2)}};

/* ---------------- dunes: Cinder Dunes ---------------- */
/* ================= Cinder Dunes: the road's big set pieces =================
   SCENE_ART.mesa     the great mesa between the caravan roads, the marksman's nest on its plateau. live: the flag and the marksman (reads q.aim,
                      q.warn, q.fire). SCENE_ART.mesa.nest = where his gun rests; SCENE_ART.mesa.muzzle(q) = the muzzle tip for that q (the
                      same pose the drawing uses), relative to the mesa's origin.
   SCENE_ART.butte    a hoodoo with a balanced cap rock and a vulture's nest (live: the vulture)
   SCENE_ART.arch     a natural sandstone arch (live, dead world only: a cage swinging from the span)
   SCENE_ART.skeleton the bones of a giant sand beast (live: a lizard on the skull; dead: crows and the skull's red eye)
   SCENE_ART.camp     a caravan camp: striped pavilions, camels, a cooking fire, a lantern (live: camels, fire, smoke, lantern)
   SCENE_ART.dune1/2  a crescent dune and a long ridge dune, painted flat into the ground (no live)
   Each has its dead-world look (D). Every helper here is prefixed rd1_. Uses the game's globals (ell, rr, line, blobs, glow, drawSkull, rng, clamp,
   THEMES, DTHEMES, and zeye/drip from 046-dead.js). */
var SCENE_ART=window.SCENE_ART||(window.SCENE_ART={});

/* ---------- small path helpers ---------- */
function rd1_mv(c,a){c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1])}
function rd1_poly(c,a){c.beginPath();rd1_mv(c,a);c.closePath()}
function rd1_pl(c,a){c.beginPath();rd1_mv(c,a)}
function rd1_f(c,col){c.fillStyle=col;c.fill()}
function rd1_s(c,col,lw){c.strokeStyle=col;c.lineWidth=lw;c.lineCap='round';c.lineJoin='round';c.stroke()}
function rd1_fo(c,col,lw){c.fillStyle=col;c.fill();c.strokeStyle=OUT;c.lineWidth=lw||2;c.lineJoin='round';c.stroke()}
/* a closed path through the points with rounded corners (k: 0 sharp .. .5 smooth) */
function rd1_round(c,a,k){const n=a.length>>1,m=a.length;c.beginPath();
  for(let i=0;i<n;i++){const x=a[2*i],y=a[2*i+1],px=a[(2*i-2+m)%m],py=a[(2*i-1+m)%m],nx=a[(2*i+2)%m],ny=a[(2*i+3)%m];
    const ax=x+(px-x)*k,ay=y+(py-y)*k,bx=x+(nx-x)*k,by=y+(ny-y)*k;if(i===0)c.moveTo(ax,ay);else c.lineTo(ax,ay);c.quadraticCurveTo(x,y,bx,by)}c.closePath()}
/* an open smooth line through points (midpoint quadratics) */
function rd1_curve(c,a){c.beginPath();c.moveTo(a[0],a[1]);const n=a.length>>1;if(n<3){c.lineTo(a[2],a[3]);return}
  for(let i=1;i<n-1;i++){const x=a[2*i],y=a[2*i+1],mx=(x+a[2*i+2])/2,my=(y+a[2*i+3])/2;c.quadraticCurveTo(x,y,mx,my)}c.lineTo(a[2*n-2],a[2*n-1])}
/* an outlined tube along a polyline */
function rd1_tube(c,a,col,w,ow){c.lineCap='round';c.lineJoin='round';rd1_pl(c,a);c.strokeStyle=OUT;c.lineWidth=w+(ow||2.4);c.stroke();c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function rd1_segs(c,s,col,lw){c.beginPath();for(let i=0;i<s.length;i+=4){c.moveTo(s[i],s[i+1]);c.lineTo(s[i+2],s[i+3])}rd1_s(c,col,lw)}
function rd1_dots(c,L,col){c.beginPath();for(const e of L){c.moveTo(e[0]+e[2],e[1]);c.ellipse(e[0],e[1],e[2],e[3]||e[2],0,0,TAU)}c.fillStyle=col;c.fill()}
function rd1_sm(u){u=u<0?0:u>1?1:u;return u*u*(3-2*u)}
function rd1_th(D){const T=D?(typeof DTHEMES!=='undefined'&&DTHEMES.dunes):(typeof THEMES!=='undefined'&&THEMES.dunes);
  return T||(D?{g0:'#8c8474',g1:'#6b6257',blot:['#9c9484','#5d554b','#7d7566','#a8a090']}:{g0:'#efcc85',g1:'#dca85c',blot:['#f7dc9c','#cf9650','#e9be74','#fbe6ad']})}
function rd1_star(c,x,y,r,col){c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r*.7,y);c.quadraticCurveTo(x,y,x,y+r);c.quadraticCurveTo(x,y,x-r*.7,y);c.quadraticCurveTo(x,y,x,y-r);c.closePath();c.fillStyle=col;c.fill()}

/* ---------- shared small props ---------- */
/* a boulder sitting on the ground at (x,y): C={b,l,d} */
function rd1_boulder(c,x,y,w,h,C,R,lw){const j=()=>R()-.5;
  const P=[x-w,y+1,x-w*(.97+j()*.1),y-h*(.4+j()*.16),x-w*(.6+j()*.14),y-h*(.88+j()*.1),x+w*(j()*.3),y-h,x+w*(.58+j()*.12),y-h*(.84+j()*.12),x+w*(.98+j()*.06),y-h*(.36+j()*.16),x+w*.9,y+1];
  c.fillStyle='rgba(70,35,15,.2)';ell(c,x+w*.3,y+1.5,w*1.2,Math.max(3,h*.24));c.fill();
  rd1_round(c,P,.3);rd1_f(c,C.b);c.save();c.clip();
  c.beginPath();c.ellipse(x-w*.3,y-h*.98,w*.95,h*.52,-.12,0,TAU);rd1_f(c,C.l);
  c.beginPath();c.ellipse(x+w*1.02,y-h*.15,w*.62,h*1.15,0,0,TAU);rd1_f(c,C.d);
  if(w>9){c.beginPath();c.moveTo(x-w*.1,y-h*.92);c.lineTo(x+w*.05,y-h*.6);c.lineTo(x-w*.12,y-h*.35);c.moveTo(x+w*.38,y-h*.75);c.lineTo(x+w*.5,y-h*.45);rd1_s(c,'rgba(60,25,15,.45)',1.1)}
  c.restore();rd1_round(c,P,.3);rd1_s(c,OUT,lw||2)}
/* a heap of sand banked against something, soft at its edges */
function rd1_mound(c,x,y,w,h,T,R){const path=()=>{c.beginPath();c.moveTo(x-w,y+2);c.quadraticCurveTo(x-w*.55,y-h*1.15,x-w*.05,y-h);c.quadraticCurveTo(x+w*.6,y-h*.9,x+w,y+2);c.quadraticCurveTo(x,y+h*.3,x-w,y+2);c.closePath()};
  rd1_soft(c,path,T.blot[2],6);path();c.fillStyle=T.blot[2];c.fill();c.save();c.clip();
  c.beginPath();c.ellipse(x-w*.3,y-h*.85,w*.6,h*.45,-.1,0,TAU);c.fillStyle=T.blot[3];c.fill();c.beginPath();c.ellipse(x+w*.75,y-h*.1,w*.45,h*.9,0,0,TAU);c.fillStyle=T.blot[1];c.globalAlpha=.45;c.fill();c.globalAlpha=1;
  c.beginPath();for(let k=0;k<3;k++){const yy=y-h*(.25+k*.22);c.moveTo(x-w*(.7-k*.15),yy);c.quadraticCurveTo(x,yy-3,x+w*(.6-k*.12),yy+1)}c.strokeStyle='rgba(150,100,45,.28)';c.lineWidth=1;c.stroke();c.restore();
  const L=[];for(let i=0;i<Math.round(w/6);i++)L.push([x+(R()-.5)*w*1.6,y-R()*h*.8,.7+R()*1.2]);rd1_dots(c,L,'rgba(120,70,30,.4)')}
/* a low wind-shaped drift of sand that seats things in the ground */
function rd1_drift(c,x,y,w,h,T,flip){const s=flip?-1:1;
  c.beginPath();c.moveTo(x-w*s,y+1);c.quadraticCurveTo(x-w*.35*s,y-h*1.25,x+w*.25*s,y-h);c.quadraticCurveTo(x+w*.7*s,y-h*.75,x+w*s,y+1);c.quadraticCurveTo(x,y+h*.35,x-w*s,y+1);c.closePath();
  c.fillStyle=T.blot[2];c.fill();
  c.beginPath();c.moveTo(x-w*.8*s,y);c.quadraticCurveTo(x-w*.3*s,y-h*1.08,x+w*.25*s,y-h*.9);c.quadraticCurveTo(x-w*.1*s,y-h*.45,x-w*.8*s,y);c.closePath();c.fillStyle=T.blot[3];c.fill();
  c.beginPath();c.moveTo(x-w*.5*s,y-h*.35);c.quadraticCurveTo(x,y-h*.75,x+w*.5*s,y-h*.45);c.strokeStyle='rgba(150,100,45,.3)';c.lineWidth=1;c.stroke()}
function rd1_tuft(c,x,y,s,col,col2){c.lineCap='round';c.beginPath();for(let j=-3;j<=3;j++){c.moveTo(x+j*.6*s,y);c.quadraticCurveTo(x+j*1.2*s,y-5*s,x+j*2.3*s,y-(7.5-Math.abs(j)*.9)*s)}
  c.strokeStyle=col;c.lineWidth=1.5*Math.min(1.4,s);c.stroke();c.beginPath();for(const j of[-2,1,3]){c.moveTo(x+j*.5*s,y);c.quadraticCurveTo(x+j*.9*s,y-4*s,x+j*1.6*s,y-6*s)}c.strokeStyle=col2;c.lineWidth=1.1;c.stroke()}
function rd1_pebs(c,L,col,hi){for(const p of L){ell(c,p[0],p[1],p[2],p[2]*.7);rd1_f(c,col);c.strokeStyle='rgba(43,33,48,.55)';c.lineWidth=1;c.stroke()}if(hi)rd1_dots(c,L.map(p=>[p[0]-p[2]*.3,p[1]-p[2]*.3,p[2]*.38,p[2]*.24]),hi)}
/* a saguaro (dead: a dried husk with its ribs showing) */
function rd1_saguaro(c,x,y,s,D,arms){c.save();c.translate(x,y);c.scale(s,s);const g=D?'#6e6458':'#5f9f55',gl=D?'#8a8070':'#7dbb68',gd=D?'#463e38':'#3f7a42';
  c.fillStyle='rgba(60,30,10,.22)';ell(c,3,1,13,4);c.fill();c.lineCap='round';c.lineJoin='round';
  const arm=p=>{c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[2],p[3]);c.quadraticCurveTo(p[4],p[3],p[4],p[5]);c.lineTo(p[4],p[6]);c.strokeStyle=OUT;c.lineWidth=11.5;c.stroke();c.strokeStyle=g;c.lineWidth=7.6;c.stroke();
    c.beginPath();c.moveTo(p[4]-1.6,p[5]);c.lineTo(p[4]-1.6,p[6]+1);c.strokeStyle=gl;c.lineWidth=1.6;c.stroke()};
  if(arms&1)arm([-4,-17,-11,-17,-15,-22,-33]);if(arms&2)arm([4,-25,10,-25,14,-30,-40]);
  if(D){arm([4,-28,9,-28,14,-26,-16])}
  rr(c,-6.5,-46,13,47,6.5);rd1_f(c,g);c.save();c.clip();rr(c,1.5,-46,6,47,3);rd1_f(c,gd);rr(c,-5.5,-46,3.4,47,1.7);rd1_f(c,gl);c.restore();
  rr(c,-6.5,-46,13,47,6.5);rd1_s(c,OUT,2);
  c.beginPath();for(const xx of[-2.4,1,4]){c.moveTo(xx,-42);c.lineTo(xx,-3)}rd1_s(c,D?'rgba(30,20,20,.55)':'rgba(20,60,25,.35)',1.1);
  if(D){c.beginPath();c.moveTo(-3,-30);c.lineTo(3,-34);c.moveTo(-3,-20);c.lineTo(3,-24);rd1_s(c,'#2a2026',1.2);drawSkull(c,0,-50,.42)}
  else{ell(c,0,-47,3.4,2.8);rd1_fo(c,'#f277a0',1.2);rd1_dots(c,[[-1,-48,1.1]],'#ffd0e0');
    c.beginPath();for(let i=0;i<7;i++){const yy=-40+i*6;c.moveTo(-6.5,yy);c.lineTo(-8.5,yy-1.2);c.moveTo(6.5,yy+2);c.lineTo(8.5,yy+.8)}rd1_s(c,'rgba(255,250,220,.8)',.7)}
  c.restore()}
/* a prickly pear: flat pads (dead: shrivelled grey pads) */
function rd1_pear(c,x,y,s,D){c.save();c.translate(x,y);c.scale(s,s);const g=D?'#706658':'#6aa95a',gl=D?'#8c8272':'#8fc76e',gd=D?'#4a4038':'#4a8a48';
  c.fillStyle='rgba(60,30,10,.22)';ell(c,2,1,15,4);c.fill();
  for(const p of[[-7,-9,6,9,-.35],[7,-10,6.5,9.5,.3],[0,-19,7,10,.05],[-9,-24,5,7.5,-.5],[9,-27,5.5,8,.45]]){c.beginPath();c.ellipse(p[0],p[1],p[2],p[3],p[4],0,TAU);rd1_f(c,g);
    c.save();c.clip();c.beginPath();c.ellipse(p[0]+p[2]*.55,p[1]+p[3]*.3,p[2]*.7,p[3]*.9,p[4],0,TAU);rd1_f(c,gd);c.beginPath();c.ellipse(p[0]-p[2]*.45,p[1]-p[3]*.35,p[2]*.38,p[3]*.5,p[4],0,TAU);rd1_f(c,gl);c.restore();
    c.beginPath();c.ellipse(p[0],p[1],p[2],p[3],p[4],0,TAU);rd1_s(c,OUT,1.8);
    rd1_dots(c,[[p[0]-2,p[1]-2,.6],[p[0]+2,p[1]+1,.6],[p[0],p[1]+4,.6],[p[0]-1,p[1]-6,.6]],D?'#2a2026':'#f4f0c8')}
  if(!D){for(const q of[[0,-29],[-10,-31],[10,-35]]){ell(c,q[0],q[1],2.4,2);rd1_fo(c,'#e2405a',1)}}else{rd1_dots(c,[[0,-29,1.6],[10,-35,1.4]],'#6e0a0e')}
  c.restore()}
/* a dry desert brush (dead: black thorns) */
function rd1_brush(c,x,y,s,D,R){c.save();c.translate(x,y);c.scale(s,s);
  c.fillStyle='rgba(60,30,10,.2)';ell(c,2,1,15,4);c.fill();
  const tw=D?'#2a2026':'#7a5a3c';c.lineCap='round';c.beginPath();
  for(let i=0;i<9;i++){const a=-Math.PI/2+(i-4)*.28+(R()-.5)*.2,L=12+R()*8;c.moveTo(0,0);const mx=Math.cos(a)*L*.5,my=Math.sin(a)*L*.5;c.quadraticCurveTo(mx*1.2,my,Math.cos(a)*L,Math.sin(a)*L*.85);
    c.moveTo(mx,my);c.lineTo(mx+Math.cos(a-.6)*5,my+Math.sin(a-.6)*5)}
  c.strokeStyle=OUT;c.lineWidth=3;c.stroke();c.strokeStyle=tw;c.lineWidth=1.4;c.stroke();
  if(!D){const L=[];for(let i=0;i<12;i++){const a=-Math.PI/2+(R()-.5)*2.4,r=7+R()*9;L.push([Math.cos(a)*r,Math.sin(a)*r*.85-2,2.6+R()*1.6])}
    blobs(c,L.map(b=>[b[0],b[1],b[2]]),'#9aa064');rd1_dots(c,L.map(b=>[b[0]-.8,b[1]-.9,b[2]*.55]),'#bfc282');rd1_dots(c,L.slice(0,4).map(b=>[b[0]+.6,b[1]-.4,.9]),'#e9d77a')}
  else{rd1_dots(c,[[-6,-12,1.3],[5,-15,1.2],[1,-8,1]],'#9c0f14');c.beginPath();for(let i=0;i<8;i++){const a=R()*TAU,r=6+R()*8,px=Math.cos(a)*r,py=-Math.abs(Math.sin(a))*r*.9-3;c.moveTo(px,py);c.lineTo(px+2,py-2.4)}rd1_s(c,'#1a1418',1)}
  c.restore()}
/* a gnarled dead tree, bleached (dead world: black, with a red knot-eye) */
function rd1_snag(c,x,y,s,D){c.save();c.translate(x,y);c.scale(s,s);const W=D?'#2e252b':'#a38c74',WL=D?'#4a3c42':'#c7b298',WD=D?'#1b1418':'#7a6450';
  c.fillStyle='rgba(60,30,10,.22)';ell(c,6,1,20,5);c.fill();
  const br=(a,w)=>{rd1_tube(c,a,W,w,2.6)};
  br([0,0,2,-14,-2,-30,3,-44],8);br([-1,-26,-12,-36,-20,-38,-27,-48],4.2);br([2,-38,14,-46,20,-58],3.6);br([3,-44,2,-58,-4,-64],3);br([-12,-36,-14,-46],2.4);br([14,-46,24,-46,30,-42],2.2);br([0,-12,10,-18,16,-16],3);
  c.beginPath();c.moveTo(-2,-2);c.lineTo(-1,-16);c.lineTo(-4,-30);c.moveTo(-14,-36);c.lineTo(-24,-45);c.moveTo(4,-40);c.lineTo(13,-48);rd1_s(c,WL,1.5);
  c.beginPath();c.moveTo(2.5,-2);c.lineTo(3.5,-14);c.lineTo(0,-28);rd1_s(c,WD,1.4);
  rd1_tube(c,[-9,1,-5,-3,0,-2],W,3.5,2.4);rd1_tube(c,[6,1,4,-4,1,-3],W,3,2.4);
  if(D){c.fillStyle='#120a0e';ell(c,1,-20,2.4,3.4);c.fill();c.fillStyle='#ff3b2f';ell(c,1.3,-20.4,1,1);c.fill();
    line(c,20,-58,20,-50,'#5a4a3a',.9);c.save();c.translate(20,-46);rr(c,-2.6,-3.4,5.2,8,2);rd1_fo(c,'#1d1418',1);c.restore()}
  c.restore()}

/* =========================================================================================
   THE GREAT MESA
   A butte drawn as a curved cliff: every point is (theta round the footprint, height h). Rim at h=H, cliff foot at HF,
   then a talus apron down to the ground.
   ========================================================================================= */
const rd1_M={H:198,HF:62,HB:142,RXt:258,RYt:90,RXf:274,RYf:98,RXg:330,RYg:128};
const rd1_GUL=[0,.2,.38,.66,.84,1.1,1.36,1.55,1.82,2.04,2.36,2.56,2.84,3.0,Math.PI];
/* each gully: [width, top h, bottom h]: some start under the caprock, some die out above the foot; two are deep clefts */
const rd1_GD=[null,[1,196,58],[.7,176,96],[1.8,199,54],[.8,199,112],[1.1,199,58],[.7,188,120],[1,199,58],[1.25,199,56],[.8,170,70],[1,199,58],[.8,172,72],[1.8,199,54],[.7,160,58]];
/* the strata, bottom up: [h0,h1,living colour,dead colour,hard]; the bench on the right is the top of the band ending at HB */
const rd1_ST=[[62,76,'#ae5e3b','#5e2426',0],[76,90,'#cc7f4a','#7a3a34',1],[90,100,'#b7663f','#64282a',0],[100,116,'#dfa673','#8e766a',1],[116,128,'#cd8450','#7d4038',0],
  [128,142,'#e3b27c','#8a7064',1],[142,156,'#c06f40','#5e2428',0],[156,170,'#d38a4f','#76382f',1],[170,182,'#b5633c','#561e22',0],[182,198,'#e2ae76','#86685e',1]];
function rd1_hard(h){for(const s of rd1_ST)if(h>=s[0]&&h<s[1])return h>=182?.014:s[4]?.007:-.006;return 0}
function rd1_rc(th){const t=Math.atan2(Math.sin(th),Math.cos(th));
  let r=1+.045*Math.sin(2*t+.5)+.03*Math.sin(t+1)+.03*Math.sin(3*t+2.1)+.018*Math.sin(5*t+.9)+.008*Math.sin(11*t+.3);
  if(t>0&&t<Math.PI){const G=rd1_GUL;for(let i=0;i<G.length-1;i++)if(t>=G[i]&&t<G[i+1]){r+=.02*Math.sin(Math.PI*(t-G[i])/(G[i+1]-G[i]))*Math.min(1,Math.sin(t)*3);break}
    for(let i=1;i<G.length-1;i++){const d=(t-G[i])/(.022*rd1_GD[i][0]);r-=.016*rd1_GD[i][0]*Math.exp(-d*d)}}
  return r}
function rd1_rg(th){return 1+.03*Math.sin(4*th+2)+.02*Math.sin(9*th+1)+.014*Math.sin(17*th)+.01*Math.sin(29*th+1)}
/* the right side of the upper cliff stands back: a bench at HB */
function rd1_ins(th){const t=Math.atan2(Math.sin(th),Math.cos(th));if(t<-1.6||t>1.04)return 0;return .1*rd1_sm((t+1.6)/.5)*(1-rd1_sm((t-.66)/.36))}
function rd1_mp(th,h,full){const M=rd1_M;let RX,RY,r;
  if(h>=M.HF){const u=(h-M.HF)/(M.H-M.HF);RX=M.RXf+(M.RXt-M.RXf)*u;RY=M.RYf+(M.RYt-M.RYf)*u;r=rd1_rc(th)+rd1_hard(h)-(h>M.HB&&!full?rd1_ins(th):0)}
  else{const u=Math.pow(Math.max(0,h)/M.HF,.7);RX=M.RXg+(M.RXf-M.RXg)*u;RY=M.RYg+(M.RYf-M.RYg)*u;r=rd1_rc(th)*u+rd1_rg(th)*(1-u)}
  return[RX*r*Math.cos(th),RY*r*Math.sin(th)-h]}
/* points along the face from (t0,h0) to (t1,h1); h0 may be a function of theta */
function rd1_mrun(t0,h0,t1,h1,n,out,full){out=out||[];for(let i=0;i<=n;i++){const u=i/n,th=t0+(t1-t0)*u,p=rd1_mp(th,typeof h0==='function'?h0(th):h0+(h1-h0)*u,full);out.push(p[0],p[1])}return out}
function rd1_mquad(c,a,b,hA,hB){const n=Math.max(4,Math.ceil(Math.abs(b-a)/.02)),P=[],fA=typeof hA==='function'?hA:()=>hA,fB=typeof hB==='function'?hB:()=>hB;rd1_mrun(a,fA,b,0,n,P);const Q=[];rd1_mrun(a,fB,b,0,n,Q);
  for(let i=Q.length-2;i>=0;i-=2)P.push(Q[i],Q[i+1]);rd1_poly(c,P)}
function rd1_bandH(i,th){const s=rd1_ST[i];if(s[0]===rd1_M.HB||!i)return s[0];return s[0]+2.2*Math.sin(th*3+i*1.7)+1.3*Math.sin(th*8+i*2.3)}

function rd1_mesaPal(D){return D?{
  top:'#86766b',topL:'#9c8c80',topD:'#6c5d55',lip:'#b3a294',apron:'#76665d',apronL:'#8c7c70',apronD:'#5a4a44',gully:'#3a1618',gullyL:'#5a2426',
  ab:['#7e6e64','#6a4a44','#5e3a38','#74584e','#5a3434'],
  rock:{b:'#7a5a52',l:'#94766c',d:'#56363a'},rock2:{b:'#6a3a36',l:'#86524a',d:'#4a2224'},path:'#a89a8c',pathD:'#4a3434',wood:'#4a3a32',rope:'#8a7a62',
  cloth:'#1e171b',cloth2:'#3a2c30',sand:'#b8a898',bag:'#6a5e52',bagL:'#857868',jar:'#6a3a30',keg:'#3e3034',hoop:'#6a6470',tuft:['#4a3c34','#6a5a4a']}
 :{top:'#e9c58a',topL:'#f5dba6',topD:'#d6aa6a',lip:'#fbe9bf',apron:'#d9a466',apronL:'#ebc184',apronD:'#bd8048',gully:'#7a3826',gullyL:'#a8582f',
  ab:['#e6b77a','#c98a58','#b9744a','#d39a62','#b06440'],
  rock:{b:'#d0905a',l:'#eab47a',d:'#a5623a'},rock2:{b:'#c27a4a',l:'#dd9d66',d:'#94522f'},path:'#f2d9a2',pathD:'#8a4a2c',wood:'#8a5a34',rope:'#c9a66a',
  cloth:'#c8443a',cloth2:'#f1e4c4',sand:'#f2d49a',bag:'#c9b07a',bagL:'#e2cd98',jar:'#c46a3c',keg:'#8a5a34',hoop:'#5a5560',tuft:['#a69a52','#c9b96a']}}

function rd1_mesa(c,D,R){const M=rd1_M,P=rd1_mesaPal(D),T=rd1_th(D),PI=Math.PI,mp=rd1_mp,G=rd1_GUL;
  c.lineJoin='round';c.lineCap='round';
  /* ---- the shadow it throws ---- */
  c.fillStyle=D?'rgba(30,10,14,.2)':'rgba(120,60,20,.14)';ell(c,26,22,330,120);c.fill();ell(c,36,30,318,112);c.fill();
  /* ---- the pedestal: a talus slope of softer, banded rock, cut by runnels ---- */
  const ground=[],foot=[];for(let i=0;i<=140;i++){const th=-.62+i/140*(PI+1.24);const g=mp(th,0),f=mp(th,M.HF);ground.push(g[0],g[1]);foot.push(f[0],f[1])}
  const apron=ground.slice();for(let i=foot.length-2;i>=0;i-=2)apron.push(foot[i],foot[i+1]);
  rd1_poly(c,apron);rd1_f(c,P.apron);c.save();c.clip();
  {const hb=[0,10,22,34,46,56,M.HF+6];for(let k=1;k<hb.length-1;k++){const wob=th=>hb[k]+1.6*Math.sin(th*7+k*2)+1*Math.sin(th*17+k);const wob2=th=>hb[k+1]+1.6*Math.sin(th*7+k*2+2)+1*Math.sin(th*17+k+1);
    rd1_mquad(c,-.7,PI+.7,wob,k+1<hb.length-1?wob2:M.HF+6);rd1_f(c,P.ab[k-1])}}
  /* light from the upper left */
  {const sect=(a,b,col,al)=>{rd1_mquad(c,a,b,-6,M.HF+6);c.globalAlpha=al;rd1_f(c,col);c.globalAlpha=1};
    sect(1.9,PI+.8,P.apronL,.35);sect(2.4,PI+.8,P.apronL,.3);sect(-.8,1.2,P.apronD,.28);sect(-.8,.75,P.apronD,.35);sect(-.8,.35,D?'#3a2426':'#9a5a34',.3)}
  /* runnels: a dark channel with a lit ridge on its left, wandering down the slope */
  for(let i=0;i<34;i++){const th=-.45+R()*(PI+.9),h0=M.HF-2-R()*30,h1=Math.max(0,h0-10-R()*22),w=(R()-.5)*.06,P1=[],P2=[];
    for(let k=0;k<=8;k++){const u=k/8,t=th+w*u+Math.sin(u*5+i)*.008,h=h0+(h1-h0)*u,p=mp(t,h),q=mp(t-.006,h);P1.push(p[0],p[1]);P2.push(q[0]-1.2,q[1])}
    rd1_curve(c,P2);rd1_s(c,D?'rgba(190,170,160,.2)':'rgba(255,236,196,.38)',1.4+R());rd1_curve(c,P1);rd1_s(c,D?'rgba(25,8,10,.3)':'rgba(120,55,25,.3)',1.2+R()*1.2)}
  {const L=[],L2=[];for(let i=0;i<190;i++){const th=-.4+R()*(PI+.8),h=R()*M.HF*.95,p=mp(th,h);(R()<.6?L:L2).push([p[0],p[1],.8+R()*1.8,.6+R()*1.2])}
    rd1_dots(c,L,D?'rgba(40,20,22,.45)':'rgba(130,65,30,.45)');rd1_dots(c,L2,D?'rgba(220,210,200,.35)':'rgba(255,240,205,.55)')}
  /* the cliff throws a little shade on the top of the slope */
  rd1_mquad(c,-.7,PI+.7,M.HF-9,M.HF+4);rd1_f(c,D?'rgba(20,4,8,.25)':'rgba(110,45,25,.2)');
  c.restore();
  /* ---- the cliff: a lower face, and an upper face that stands back on the right ---- */
  const Lp=[];rd1_mrun(0,M.HB,PI,M.HB,90,Lp,1);rd1_mrun(PI,M.HB,PI,M.HF,30,Lp,1);rd1_mrun(PI,M.HF,0,M.HF,90,Lp,1);rd1_mrun(0,M.HF,0,M.HB,30,Lp,1);
  const Up=[];rd1_mrun(0,M.H,PI,M.H,90,Up);rd1_mrun(PI,M.H,PI,M.HB+.01,20,Up);rd1_mrun(PI,M.HB+.01,0,M.HB+.01,90,Up);rd1_mrun(0,M.HB+.01,0,M.H,20,Up);
  c.beginPath();rd1_mv(c,Lp);c.closePath();rd1_mv(c,Up);c.closePath();rd1_f(c,D?rd1_ST[4][3]:rd1_ST[4][2]);
  c.save();c.beginPath();rd1_mv(c,Lp);c.closePath();rd1_mv(c,Up);c.closePath();c.clip();rd1_face(c,D,P,rng(4242));c.restore();
  /* the bench: the flat top of the lower cliff where the upper one stands back (hidden behind the upper face where it is) */
  {const bo=[],bi=[];for(let i=0;i<=60;i++){const th=-.8+i/60*1.88;const o=mp(th,M.HB,1),n=mp(th,M.HB+.01);bo.push(o[0],o[1]);bi.push(n[0],n[1])}
    const B=bo.slice();for(let i=bi.length-2;i>=0;i-=2)B.push(bi[i],bi[i+1]);
    c.save();c.beginPath();c.rect(-400,-400,800,600);rd1_mv(c,Up);c.closePath();c.clip('evenodd');
    rd1_poly(c,B);rd1_f(c,P.top);c.save();c.clip();
    const bi2=bi.map((v,i)=>i&1?v+5:v);rd1_pl(c,bi2);rd1_s(c,D?'rgba(20,6,8,.28)':'rgba(150,75,30,.3)',9);
    const bo2=bo.map((v,i)=>i&1?v-2.6:v);rd1_pl(c,bo2);rd1_s(c,P.lip,3);
    {const L=[];for(let i=0;i<24;i++){const th=-.5+R()*1.3,u=R(),o=mp(th,M.HB,1),n=mp(th,M.HB+.01);L.push([o[0]+(n[0]-o[0])*u,o[1]+(n[1]-o[1])*u-1,.8+R()*1.6])}rd1_dots(c,L,D?'rgba(40,20,22,.45)':'rgba(150,80,35,.45)')}
    c.restore();rd1_pl(c,bo);rd1_s(c,OUT,3.2);c.restore();
    rd1_pl(c,bi);rd1_s(c,D?'rgba(20,6,8,.5)':'rgba(90,35,20,.5)',1.6)}
  /* the outline of the cliff's sides */
  {const L=[];rd1_mrun(PI,M.H,PI,M.HF-2,40,L);rd1_pl(c,L);rd1_s(c,OUT,3.6);const Rr=[];rd1_mrun(0,M.HB,0,M.HF-2,30,Rr,1);rd1_pl(c,Rr);rd1_s(c,OUT,3.6);
    const Ru=[];rd1_mrun(0,M.H,0,M.HB+.01,20,Ru);rd1_pl(c,Ru);rd1_s(c,OUT,3.4);
    const F=[];rd1_mrun(-.05,M.HF,PI+.05,M.HF,90,F,1);rd1_pl(c,F);rd1_s(c,D?'rgba(20,6,8,.5)':'rgba(90,40,25,.45)',2)}
  /* ---- talus cones under the gullies, spilling onto the slope ---- */
  for(let i=1;i<G.length-1;i++){const g=G[i],gd=rd1_GD[i];if(Math.sin(g)<.25||gd[2]>80)continue;const s=gd[0],top=mp(g,M.HF+14+s*8+R()*8,1),l=mp(g-.05-.03*s,-2),r=mp(g+.05+.03*s,-2),ml=mp(g-.035*s,M.HF*.5),mr=mp(g+.035*s,M.HF*.5);
    const fan=()=>{c.beginPath();c.moveTo(top[0],top[1]);c.bezierCurveTo(ml[0]-4,ml[1]-6,l[0]-6,l[1]-10,l[0],l[1]);c.quadraticCurveTo((l[0]+r[0])/2,(l[1]+r[1])/2+9,r[0],r[1]);c.bezierCurveTo(r[0]+6,r[1]-10,mr[0]+4,mr[1]-6,top[0],top[1]);c.closePath()};fan();
    rd1_f(c,D?'#7c6a60':'#dca76a');c.save();c.clip();c.beginPath();c.moveTo(top[0],top[1]);c.lineTo(l[0]-4,l[1]);c.lineTo((l[0]+r[0])/2-2,(l[1]+r[1])/2+8);c.closePath();rd1_f(c,D?'rgba(200,180,170,.12)':'rgba(255,236,196,.28)');
    c.beginPath();c.moveTo(top[0],top[1]);c.lineTo(r[0]+4,r[1]);c.lineTo((l[0]+r[0])/2+4,(l[1]+r[1])/2+8);c.closePath();rd1_f(c,D?'rgba(40,16,18,.3)':'rgba(150,75,35,.3)');
    const L=[];for(let k=0;k<18;k++){const u=Math.sqrt(R()),v=(R()-.5)*u;L.push([top[0]+(((l[0]+r[0])/2)-top[0])*u+v*(r[0]-l[0])*.9,top[1]+(((l[1]+r[1])/2)-top[1])*u+v*(r[1]-l[1]),.8+R()*1.7])}
    rd1_dots(c,L,D?'rgba(40,16,18,.6)':'rgba(130,60,30,.55)');rd1_dots(c,L.slice(0,8).map(e=>[e[0]-.5,e[1]-.6,e[2]*.5]),D?'rgba(220,210,200,.4)':'rgba(255,240,205,.7)');c.restore();
    fan();rd1_s(c,D?'rgba(20,6,8,.3)':'rgba(110,50,25,.28)',1.2);
    if(s>1.2){for(let k=0;k<3;k++){const u=.45+k*.18,p=[top[0]+((l[0]+r[0])/2-top[0])*u+(k-1)*8,top[1]+((l[1]+r[1])/2-top[1])*u];rd1_boulder(c,p[0],p[1],5+R()*3,4+R()*2,P.rock,R,1.4)}}}
  /* rubble along the foot of the cliff */
  for(const th of[.3,1.0,1.25,2.2,2.5,2.95]){const p=mp(th,M.HF-4,1);for(let k=0;k<3;k++)rd1_boulder(c,p[0]+(k-1)*9+R()*4,p[1]+2+R()*4,3.5+R()*3.5,3+R()*2.5,k&1?P.rock2:P.rock,R,1.3)}
  /* ---- the plateau ---- */
  const rim=[];for(let i=0;i<=260;i++){const p=mp(i/260*TAU,M.H);rim.push(p[0],p[1])}
  rd1_poly(c,rim);rd1_f(c,P.top);c.save();c.clip();
  c.fillStyle=P.topD;c.globalAlpha=.5;ell(c,110,-252,190,46);c.fill();ell(c,190,-210,70,50);c.fill();c.globalAlpha=1;
  for(let i=0;i<30;i++){const x=-230+R()*460,y=-278+R()*165;if(((x)/250)**2+((y+198)/86)**2>1)continue;c.fillStyle=R()<.5?P.topL:P.topD;c.globalAlpha=.3+R()*.3;ell(c,x,y,14+R()*36,5+R()*10);c.fill()}c.globalAlpha=1;
  /* bare rock slabs showing through the sand */
  for(const q of[[-150,-180,44,12],[80,-170,36,9],[-20,-226,40,11],[150,-262,30,8],[-210,-232,26,8],[30,-268,26,7]]){rd1_round(c,[q[0]-q[2],q[1],q[0]-q[2]*.6,q[1]-q[3],q[0]+q[2]*.5,q[1]-q[3]*.9,q[0]+q[2],q[1]-q[3]*.1,q[0]+q[2]*.6,q[1]+q[3]*.6,q[0]-q[2]*.7,q[1]+q[3]*.5],.35);
    rd1_f(c,D?'#7a5a52':'#dba468');c.strokeStyle=D?'rgba(20,6,8,.4)':'rgba(140,70,30,.4)';c.lineWidth=1.4;c.stroke();
    c.beginPath();c.moveTo(q[0]-q[2]*.5,q[1]-q[3]*.6);c.lineTo(q[0]+q[2]*.4,q[1]-q[3]*.6);rd1_s(c,D?'rgba(200,180,170,.3)':'rgba(255,240,205,.6)',1.4);
    c.beginPath();c.moveTo(q[0]-q[2]*.1,q[1]-q[3]*.8);c.lineTo(q[0],q[1]+q[3]*.3);c.lineTo(q[0]+q[2]*.3,q[1]+q[3]*.5);rd1_s(c,D?'rgba(20,6,8,.4)':'rgba(130,60,25,.4)',1)}
  c.beginPath();for(let i=0;i<50;i++){const x=-220+R()*440,y=-272+R()*150;if(((x)/240)**2+((y+198)/82)**2>1)continue;const w=8+R()*14;c.moveTo(x-w,y);c.quadraticCurveTo(x,y-3,x+w,y)}rd1_s(c,D?'rgba(40,20,22,.3)':'rgba(170,110,50,.3)',1.1);
  c.beginPath();for(let i=0;i<22;i++){const x=-200+R()*400,y=-262+R()*140;const w=6+R()*10;c.moveTo(x-w,y-1);c.quadraticCurveTo(x,y-4,x+w,y-1)}rd1_s(c,D?'rgba(200,190,180,.25)':'rgba(255,245,215,.55)',1);
  for(let i=0;i<10;i++){const x=-200+R()*400,y=-262+R()*130;const P2=[x,y];let px=x,py=y;for(let k=0;k<4;k++){px+=(R()-.5)*22;py+=(R()-.3)*8;P2.push(px,py)}rd1_pl(c,P2);rd1_s(c,D?'rgba(20,6,8,.4)':'rgba(130,70,30,.35)',1.2)}
  {const L=[];for(let i=0;i<=130;i++){const th=.05+i/130*(PI-.1),p=mp(th,M.H);L.push(p[0],p[1]-3.2)}rd1_pl(c,L);rd1_s(c,P.lip,4);
   const B=[];for(let i=0;i<=80;i++){const th=PI+.2+i/80*(PI-.4),p=mp(th,M.H);B.push(p[0]*.985,p[1]+4)}rd1_pl(c,B);rd1_s(c,D?'rgba(20,6,8,.25)':'rgba(140,70,30,.22)',6)}
  c.restore();rd1_poly(c,rim);rd1_s(c,OUT,3.6);
  /* gully heads bite into the rim */
  for(let i=1;i<G.length-1;i++){const gd=rd1_GD[i];if(gd[1]<198)continue;const a=mp(G[i]-.026*gd[0],M.H),b=mp(G[i]+.026*gd[0],M.H),m=mp(G[i],M.H-3);
    c.beginPath();c.moveTo(a[0],a[1]);c.quadraticCurveTo(m[0],m[1]-4,b[0],b[1]);c.lineTo(m[0],m[1]+2);c.closePath();rd1_f(c,P.gully);c.beginPath();c.moveTo(a[0],a[1]);c.quadraticCurveTo(m[0],m[1]-4,b[0],b[1]);rd1_s(c,OUT,2)}
  for(const q of[[.3,10],[2.72,9],[1.98,7],[.74,8],[2.2,6]]){const p=mp(q[0],M.H),w=q[1];rd1_round(c,[p[0]-w,p[1]-3,p[0]-w*.7,p[1]-w*.75,p[0]+w*.6,p[1]-w*.8,p[0]+w,p[1]-2,p[0]+w*.8,p[1]+3,p[0]-w*.8,p[1]+3],.25);rd1_fo(c,P.top,2);
    c.beginPath();c.moveTo(p[0]-w*.6,p[1]-w*.55);c.lineTo(p[0]+w*.5,p[1]-w*.6);rd1_s(c,P.lip,1.6);c.beginPath();c.moveTo(p[0]+w*.4,p[1]-w*.5);c.lineTo(p[0]+w*.1,p[1]+2);rd1_s(c,'rgba(43,33,48,.5)',1.1)}
  /* ---- the climbing path: a trail up the slope, three ledges cut in the face, then the rope ladder ---- */
  {const tr=[];for(let i=0;i<=16;i++){const u=i/16,th=2.3-u*.3+Math.sin(u*PI)*.06,h=u*(M.HF+2);const p=mp(th,h);tr.push(p[0],p[1])}
    rd1_curve(c,tr);rd1_s(c,D?'rgba(30,10,12,.35)':'rgba(140,70,30,.35)',9);rd1_curve(c,tr);rd1_s(c,P.path,5.5);
    const st=[];for(let i=1;i<16;i+=2){st.push([tr[2*i]+4.5,tr[2*i+1]+1,1.6],[tr[2*i]-4.5,tr[2*i+1]-.5,1.4])}rd1_pebs(c,st,P.rock.b,P.rock.l);
    const legs=[[2.0,M.HF+1,1.5,92],[1.5,92,1.9,122],[1.9,122,1.6,152]];
    for(const L of legs){const pts=rd1_mrun(L[0],L[1],L[2],L[3],24);
      const sh=pts.map((v,i)=>i&1?v+4.5:v);rd1_pl(c,sh);rd1_s(c,D?'rgba(10,0,4,.5)':'rgba(70,25,15,.45)',5);
      rd1_pl(c,pts);rd1_s(c,OUT,6.5);rd1_pl(c,pts);rd1_s(c,P.path,4);const hi=pts.map((v,i)=>i&1?v-1.3:v);rd1_pl(c,hi);rd1_s(c,D?'rgba(220,210,200,.35)':'rgba(255,248,225,.75)',1.2);
      for(const g of G){const u=(g-L[0])/(L[2]-L[0]);if(u<=.02||u>=.98)continue;const p=mp(g,L[1]+(L[3]-L[1])*u);rr(c,p[0]-6.5,p[1]-2.4,13,4.4,1);rd1_fo(c,P.wood,1.2);
        c.beginPath();c.moveTo(p[0]-2.2,p[1]-2.2);c.lineTo(p[0]-2.2,p[1]+1.8);c.moveTo(p[0]+2.2,p[1]-2.2);c.lineTo(p[0]+2.2,p[1]+1.8);rd1_s(c,'rgba(43,33,48,.55)',.8)}}
    for(const q of[[1.5,92],[1.9,122]]){const p=mp(q[0],q[1]),ox=q[0]<1.7?-7:7;rd1_pebs(c,[[p[0]+ox,p[1]-1,2.6],[p[0]+ox,p[1]-4.4,1.9],[p[0]+ox,p[1]-7,1.3]],P.rock.b,P.rock.l)}
    const a=mp(1.6,152),b=mp(1.6,M.H);const x0=a[0]-4.2,x1=a[0]+4.2,y0=a[1],y1=b[1]-2;
    c.beginPath();c.moveTo(x0,y1);c.quadraticCurveTo(x0-1.2,(y0+y1)/2,x0+.3,y0);c.moveTo(x1,y1);c.quadraticCurveTo(x1-1.2,(y0+y1)/2,x1+.3,y0);rd1_s(c,OUT,3.4);rd1_s(c,P.rope,1.6);
    c.beginPath();for(let y=y0-3;y>y1+2;y-=5){const k=Math.sin((y-y0)/(y1-y0)*PI)*-1.1;c.moveTo(x0+k+.3,y);c.lineTo(x1+k+.3,y+.4)}rd1_s(c,OUT,3);rd1_s(c,D?'#cfc6b0':P.wood,1.6);
    for(const x of[x0-1,x1+1]){rd1_tube(c,[x,b[1]-1,x+(x<a[0]?-1:1),b[1]-9],P.wood,2.4,2)}}
  /* plants on the ledges and the bench */
  {const at=(th,h)=>mp(th,h);let p=at(2.95,116.4);rd1_saguaro(c,p[0],p[1],.62,D,1);p=at(.46,170.6);rd1_pear(c,p[0],p[1],.55,D);p=at(1.22,142.6);rd1_brush(c,p[0],p[1],.55,D,R);
   p=at(2.7,100.6);rd1_brush(c,p[0],p[1],.45,D,R);p=at(.24,90.6);rd1_brush(c,p[0]-2,p[1],.42,D,R);
   for(const q of[[2.25,142.6,.9],[.95,90.6,.8],[2.42,170.6,.7],[1.7,116.4,.7]]){p=at(q[0],q[1]);rd1_tuft(c,p[0],p[1],q[2],P.tuft[0],P.tuft[1])}
   const bm=(th,u)=>{const o=mp(th,M.HB,1),n=mp(th,M.HB+.01);return[o[0]+(n[0]-o[0])*u,o[1]+(n[1]-o[1])*u]};
   p=bm(.3,.45);rd1_saguaro(c,p[0],p[1],.58,D,2);p=bm(.62,.4);rd1_brush(c,p[0],p[1],.5,D,R);p=bm(.05,.5);rd1_boulder(c,p[0],p[1],7,6,P.rock,R,1.6);p=bm(.48,.55);rd1_tuft(c,p[0],p[1],.8,P.tuft[0],P.tuft[1])}
  /* ---- the spire that broke away on the left ---- */
  rd1_hoodoo(c,-290,52,rd1_SPIRE,D,R,.62);
  /* ---- fallen boulders and scree at the base ---- */
  {const RK=[[-246,74,26,23,0],[-212,96,17,14,1],[226,64,34,30,0],[150,104,20,16,1],[282,18,22,19,1],[-118,120,13,10,0],[64,124,10,8,1],[-48,126,8,6,0],[188,98,12,9,0],[-170,108,11,8,1],[318,40,9,7,0],[-334,74,10,8,0],[96,120,7,5,0],[-268,104,9,7,1]];
    for(const q of RK){const C=q[4]?P.rock2:P.rock;rd1_boulder(c,q[0],q[1],q[2],q[3],C,R,q[2]>15?2.4:1.8);if(D&&q[2]>15)drawSkull(c,q[0]+q[2]*.7,q[1]+2,.42)}}
  /* ---- blend the base into the dunes ---- */
  for(const q of[[-196,112,40,9,0],[-30,132,52,9,1],[110,124,40,8,0],[262,78,34,8,1],[-322,92,26,7,0],[322,10,24,6,1],[-90,128,26,6,0],[190,120,26,6,1],[-262,118,22,5,1]])rd1_drift(c,q[0],q[1],q[2],q[3],T,q[4]);
  for(let i=0;i<16;i++){const th=-.3+R()*(PI+.6),p=mp(th,0);const k=1+R()*.18;rd1_tuft(c,clamp(p[0]*k,-338,338),Math.min(138,p[1]*k+4+R()*8),.7+R()*.5,P.tuft[0],P.tuft[1])}
  {const L=[];for(let i=0;i<40;i++){const th=-.3+R()*(PI+.6),p=mp(th,0),k=1+R()*.15;L.push([clamp(p[0]*k,-352,352),Math.min(144,p[1]*k+2+R()*10),.8+R()*1.6])}rd1_pebs(c,L,P.rock.b,P.rock.l)}
  if(D){for(const q of[[-150,126,.55],[30,138,.5],[250,100,.5],[-290,112,.48]])drawSkull(c,q[0],q[1],q[2]);
    for(const q of[[-80,134,.3],[170,126,-.4],[300,62,.2]]){c.save();c.translate(q[0],q[1]);c.rotate(q[2]);c.beginPath();c.moveTo(-9,0);c.lineTo(9,0);rd1_s(c,OUT,4.4);rd1_s(c,'#e6dfc8',2.4);rd1_dots(c,[[-9,-1.3,1.8],[-9,1.3,1.8],[9,-1.3,1.8],[9,1.3,1.8]],'#e6dfc8');c.restore()}}
  /* ---- on the plateau: the tor at the back, the dead tree, plants, rocks ---- */
  rd1_tor(c,-140,-240,D,P,R);
  rd1_snag(c,160,-228,1.05,D);
  rd1_saguaro(c,-58,-238,.9,D,3);rd1_saguaro(c,196,-182,.66,D,2);rd1_pear(c,-196,-172,.75,D);
  rd1_brush(c,96,-254,.7,D,R);rd1_brush(c,-228,-216,.6,D,R);rd1_brush(c,120,-164,.62,D,R);rd1_brush(c,-112,-146,.55,D,R);
  {const L=[[-30,-264,3],[62,-216,2.4],[-170,-198,2.6],[150,-190,2],[226,-214,2.2],[-90,-180,2],[0,-202,1.8],[-210,-240,2.4],[40,-248,2],[110,-234,1.6]];rd1_pebs(c,L,P.rock.b,P.rock.l)}
  rd1_boulder(c,-12,-252,14,11,P.rock,R,2);rd1_boulder(c,74,-192,10,8,P.rock2,R,1.8);rd1_boulder(c,-160,-160,11,8,P.rock,R,1.8);rd1_boulder(c,-174,-152,6,5,P.rock2,R,1.4);
  for(const q of[[-80,-216],[40,-178],[180,-252],[-240,-190],[-130,-270]])rd1_tuft(c,q[0],q[1],.8,P.tuft[0],P.tuft[1]);
  if(D){drawSkull(c,-40,-198,.5);drawSkull(c,190,-200,.45);c.fillStyle='rgba(110,8,12,.4)';ell(c,30,-152,40,10);c.fill();ell(c,-150,-212,26,7);c.fill()}
  rd1_nest(c,D,P,R)}

/* the face's paint, drawn inside its clip */
function rd1_face(c,D,P,R){const M=rd1_M,PI=Math.PI,mp=rd1_mp,G=rd1_GUL;
  for(let i=0;i<rd1_ST.length;i++){const s=rd1_ST[i];rd1_mquad(c,-.1,PI+.1,th=>rd1_bandH(i,th),i<rd1_ST.length-1?th=>rd1_bandH(i+1,th):M.H+4);rd1_f(c,D?s[3]:s[2])}
  for(let i=0;i<rd1_ST.length;i++){const s=rd1_ST[i];if(s[1]-s[0]<12)continue;const hm=th=>(rd1_bandH(i,th)+(i<rd1_ST.length-1?rd1_bandH(i+1,th):M.H))/2+Math.sin(th*11+i)*1.2;
    for(let k=0;k<5;k++){const a=R()*PI,b=a+.15+R()*.5;rd1_pl(c,rd1_mrun(a,hm,b,0,12));rd1_s(c,D?'rgba(30,8,10,.3)':'rgba(120,60,25,.28)',1)}}
  /* columns: each lit on its left, shaded on its right; the whole face darker to the right */
  const top=()=>M.H+4,bot=()=>M.HF-4;
  for(let i=0;i<G.length-1;i++){const a=G[i],b=G[i+1],m=(a+b)/2,lit=-Math.cos(m)*.97-Math.sin(m)*.25;
    if(lit<-.15){rd1_mquad(c,a,b,bot,top);c.fillStyle=D?`rgba(20,0,6,${Math.min(.42,(-lit-.15)*.5)})`:`rgba(90,25,20,${Math.min(.36,(-lit-.15)*.45)})`;c.fill()}
    if(lit>.3){rd1_mquad(c,a,b,bot,top);c.fillStyle=D?`rgba(220,190,180,${(lit-.3)*.16})`:`rgba(255,240,200,${(lit-.3)*.3})`;c.fill()}
    const w=b-a;rd1_mquad(c,a+w*.04,a+w*.28,bot,top);c.fillStyle=D?'rgba(220,190,180,.1)':'rgba(255,240,205,.2)';c.fill();
    rd1_mquad(c,a+w*.74,b,bot,top);c.fillStyle=D?'rgba(20,0,6,.18)':'rgba(100,35,20,.16)';c.fill();
    /* fine vertical fluting */
    for(let k=0;k<6;k++){const th=a+w*(.1+R()*.8),h0=M.HF+R()*60,h1=h0+30+R()*90;rd1_pl(c,rd1_mrun(th,h0,th+(R()-.5)*.01,Math.min(M.H-4,h1),8));rd1_s(c,R()<.5?(D?'rgba(20,0,6,.2)':'rgba(110,45,25,.18)'):(D?'rgba(220,190,180,.12)':'rgba(255,235,195,.22)'),1+R()*1.6)}}
  /* the caprock overhangs: a shadow band under it */
  rd1_mquad(c,-.1,PI+.1,th=>rd1_bandH(8,th)+1,th=>rd1_bandH(9,th));c.fillStyle=D?'rgba(10,0,4,.3)':'rgba(80,25,20,.26)';c.fill();
  rd1_mquad(c,-.1,PI+.1,th=>rd1_bandH(9,th)-3,th=>rd1_bandH(9,th));c.fillStyle=D?'rgba(10,0,4,.4)':'rgba(70,20,15,.38)';c.fill();
  /* ledges: the top of every hard band catches the light, a shadow under its lip */
  for(let i=1;i<rd1_ST.length-1;i++){if(!rd1_ST[i][4])continue;let a=-.05;while(a<PI){const b=Math.min(PI+.05,a+.25+R()*.6);
      rd1_pl(c,rd1_mrun(a,th=>rd1_bandH(i+1,th)-.2,b,0,14,null,1));rd1_s(c,D?'rgba(210,190,180,.4)':'rgba(255,240,205,.65)',1.6);
      rd1_pl(c,rd1_mrun(a,th=>rd1_bandH(i+1,th)-2.8,b,0,14,null,1));rd1_s(c,D?'rgba(15,0,5,.45)':'rgba(90,30,20,.4)',2.2);a=b+.04+R()*.2}}
  /* gullies: a dark chute with a lit right wall, narrow at the head, wider below */
  for(let i=1;i<G.length-1;i++){const g=G[i],gd=rd1_GD[i],w0=.02*gd[0]+R()*.006,hT=Math.min(M.H+2,gd[1]),hB=gd[2];
    const wf=h=>{const u=(h-hB)/(hT-hB);return w0*(.3+.7*Math.sqrt(Math.max(0,Math.sin(Math.PI*Math.min(1,u*.85+.12)))))*(1+.3*Math.sin(h*.23+i*2))};
    const L=[],Rr=[];for(let h=hT;h>=hB;h-=3.5){const p=mp(g-wf(h)+Math.sin(h*.13+i)*.004,h);L.push(p[0],p[1])}
    for(let h=hB;h<=hT;h+=3.5){const p=mp(g+wf(h)+Math.sin(h*.13+i)*.004,h);Rr.push(p[0],p[1])}
    rd1_poly(c,L.concat(Rr));rd1_f(c,P.gully);
    const Rl=[];for(let h=hB;h<=hT;h+=3.5){const p=mp(g+wf(h)*.1,h);Rl.push(p[0],p[1])}const Rw=[];for(let h=hT;h>=hB;h-=3.5){const p=mp(g+wf(h)*.95,h);Rw.push(p[0],p[1])}
    rd1_poly(c,Rl.concat(Rw));rd1_f(c,P.gullyL);
    if(gd[0]>1.5){const Rd=[];for(let h=hB;h<=hT;h+=3.5){const p=mp(g-wf(h)*.6,h);Rd.push(p[0],p[1])}const Rd2=[];for(let h=hT;h>=hB;h-=3.5){const p=mp(g-wf(h)*.05,h);Rd2.push(p[0],p[1])}rd1_poly(c,Rd.concat(Rd2));rd1_f(c,D?'#1c0608':'#5a2418')}
    rd1_pl(c,L);rd1_s(c,D?'rgba(10,0,4,.7)':'rgba(60,20,20,.65)',1.6);
    if(gd[0]>.9){const p=mp(g+wf(120)*.3,105+R()*35);ell(c,p[0],p[1],3.4,2.6);rd1_fo(c,P.rock.b,1.2)}}
  /* desert varnish (dead: old blood) running down from the rim */
  for(let i=0;i<28;i++){const th=.15+R()*(PI-.3),len=20+R()*70,w=1.5+R()*4;const a=mp(th,M.H-14),b=mp(th+(R()-.5)*.01,M.H-14-len);
    c.beginPath();c.moveTo(a[0]-w,a[1]);c.lineTo(a[0]+w,a[1]);c.lineTo(b[0]+.5,b[1]);c.lineTo(b[0]-.5,b[1]);c.closePath();rd1_f(c,D?'rgba(110,8,12,.32)':'rgba(70,30,20,.13)')}
  if(D){for(let i=0;i<9;i++){const th=.4+R()*(PI-.8),a=mp(th,M.H-16),len=14+R()*36;drip(c,a[0],a[1],len,1.6+R())}}
  for(let i=0;i<40;i++){const th=.12+R()*(PI-.24),h0=M.HF+8+R()*(M.H-M.HF-24),len=8+R()*24;const P2=[];for(let k=0;k<=4;k++){const p=mp(th+(R()-.5)*.012,h0-len*k/4);P2.push(p[0],p[1])}
    rd1_pl(c,P2);rd1_s(c,D?'rgba(15,0,5,.5)':'rgba(80,30,20,.42)',1.1)}
  /* wind-carved hollows */
  for(const q of[[2.72,136,9],[.97,104,10],[1.22,164,7],[2.2,150,8],[.52,150,8],[2.46,128,5],[.29,120,6],[1.03,150,5],[2.93,92,6],[1.24,92,5]]){const p=mp(q[0],q[1]),s=q[2]*Math.max(.35,Math.sin(q[0]));
    c.beginPath();c.ellipse(p[0],p[1],s,q[2]*.72,0,0,TAU);rd1_f(c,D?'#2a0e10':'#7e3a26');c.beginPath();c.ellipse(p[0]+s*.15,p[1]-q[2]*.12,s*.75,q[2]*.5,0,0,TAU);rd1_f(c,D?'#160608':'#5e2a1e');
    c.beginPath();c.ellipse(p[0],p[1]+q[2]*.1,s,q[2]*.62,0,.15*PI,.85*PI);rd1_s(c,D?'rgba(200,170,160,.35)':'rgba(255,230,190,.55)',1.4);
    c.beginPath();c.ellipse(p[0],p[1],s,q[2]*.72,0,PI*1.05,PI*1.95);rd1_s(c,'rgba(43,33,48,.55)',1.3)}
  /* the alcove at the foot, under an overhang: the hermit's old shelter */
  {const A=[];rd1_mrun(.66,66,1.04,66,10,A);rd1_mrun(1.04,66,.98,86,4,A);rd1_mrun(.98,88,.72,90,8,A);rd1_mrun(.72,90,.66,66,4,A);rd1_round(c,A,.25);rd1_f(c,D?'#1a080a':'#5a2618');
    const B=[];rd1_mrun(.7,66,1,66,10,B);rd1_mrun(1,66,.94,82,4,B);rd1_mrun(.94,82,.74,84,8,B);rd1_poly(c,B);rd1_f(c,D?'#0e0406':'#3e180f');
    rd1_round(c,A,.25);rd1_s(c,OUT,2);const lip=[];rd1_mrun(.64,92,1.06,88,12,lip);rd1_pl(c,lip);rd1_s(c,D?'rgba(210,190,180,.45)':'rgba(255,235,195,.7)',2);
    const p=mp(.8,67),q=mp(.9,67);rr(c,p[0]-5,p[1]-6,10,6,2);rd1_fo(c,D?'#3a2c30':'#9a3a34',1.2);c.beginPath();c.moveTo(q[0]-3,q[1]);c.quadraticCurveTo(q[0]-5,q[1]-6,q[0],q[1]-8);c.quadraticCurveTo(q[0]+5,q[1]-6,q[0]+3,q[1]);c.closePath();rd1_fo(c,D?'#6a3a30':'#c46a3c',1.2)}
  /* carved glyphs on a smooth lit panel (dead: daubed in blood) */
  {const pan=[];rd1_mrun(2.39,68,2.54,68,8,pan);rd1_mrun(2.54,68,2.54,112,4,pan);rd1_mrun(2.54,112,2.39,112,8,pan);rd1_round(c,pan,.3);rd1_f(c,D?'rgba(170,150,140,.25)':'rgba(255,235,195,.3)');
    const gl=(fn)=>{c.save();fn(D?'#7a0e12':'rgba(90,35,20,.78)');c.restore();if(!D){c.save();c.translate(.8,1);fn('rgba(255,235,200,.45)');c.restore()}};
    const at=(th,h)=>mp(th,h);
    gl((col)=>{const p=at(2.42,98);c.beginPath();for(let k=0;k<22;k++){const a=k*.55,r=.4+k*.26;const x=p[0]+Math.cos(a)*r,y=p[1]+Math.sin(a)*r;k?c.lineTo(x,y):c.moveTo(x,y)}rd1_s(c,col,1.4)});
    gl((col)=>{const p=at(2.5,96);c.beginPath();c.arc(p[0],p[1],3.4,0,TAU);for(let k=0;k<8;k++){const a=k*PI/4;c.moveTo(p[0]+Math.cos(a)*5,p[1]+Math.sin(a)*5);c.lineTo(p[0]+Math.cos(a)*7.4,p[1]+Math.sin(a)*7.4)}rd1_s(c,col,1.3)});
    gl((col)=>{const p=at(2.43,80);c.beginPath();c.moveTo(p[0]-6,p[1]);c.lineTo(p[0]+5,p[1]);c.moveTo(p[0]-4,p[1]);c.lineTo(p[0]-5,p[1]+5);c.moveTo(p[0]-2,p[1]);c.lineTo(p[0]-1.6,p[1]+5);c.moveTo(p[0]+2,p[1]);c.lineTo(p[0]+2.6,p[1]+5);c.moveTo(p[0]+4,p[1]);c.lineTo(p[0]+4.6,p[1]+5);
      c.moveTo(p[0]+5,p[1]);c.lineTo(p[0]+7,p[1]-3);c.moveTo(p[0]+7,p[1]-3);c.quadraticCurveTo(p[0]+4,p[1]-9,p[0]+1,p[1]-7);c.moveTo(p[0]+7,p[1]-3);c.quadraticCurveTo(p[0]+9,p[1]-9,p[0]+6,p[1]-11);rd1_s(c,col,1.3)});
    gl((col)=>{const p=at(2.51,80);c.beginPath();c.arc(p[0],p[1]-6,1.8,0,TAU);c.moveTo(p[0],p[1]-4);c.lineTo(p[0],p[1]+2);c.lineTo(p[0]-2.4,p[1]+6);c.moveTo(p[0],p[1]+2);c.lineTo(p[0]+2.4,p[1]+6);c.moveTo(p[0]-3,p[1]-2);c.lineTo(p[0]+3.6,p[1]-3.4);
      c.moveTo(p[0]+3.6,p[1]-7);c.quadraticCurveTo(p[0]+6.5,p[1]-3.4,p[0]+3.6,p[1]+.2);c.moveTo(p[0]+3.6,p[1]-7);c.lineTo(p[0]+3.6,p[1]+.2);rd1_s(c,col,1.2)});
    gl((col)=>{const p=at(2.465,72);c.beginPath();for(let k=0;k<6;k++){c.moveTo(p[0]-8+k*3.2,p[1]);c.lineTo(p[0]-8+k*3.2+1.6,p[1]-2.4);c.lineTo(p[0]-8+k*3.2+3.2,p[1])}rd1_s(c,col,1.1)});
    if(D){const p=at(2.465,106);c.save();c.globalAlpha=.85;for(const q of[[-5,0],[5,1]]){ell(c,p[0]+q[0],p[1]+q[1],2.6,3);rd1_f(c,'#7a0e12');c.beginPath();for(let k=0;k<4;k++){c.moveTo(p[0]+q[0]-2+k*1.4,p[1]+q[1]-2);c.lineTo(p[0]+q[0]-2.8+k*1.9,p[1]+q[1]-6)}rd1_s(c,'#7a0e12',1.1)}c.restore()}}
  /* dead: bones locked in the strata */
  if(D){for(let i=0;i<50;i++){const band=R()<.5?3:5,s=rd1_ST[band],th=.1+R()*(PI-.2),h=s[0]+2+R()*(s[1]-s[0]-4),p=mp(th,h),a=(R()-.5)*1.2,L=3+R()*6;
      if(R()<.2){c.save();c.translate(p[0],p[1]);c.rotate(a);drawSkull(c,0,0,.26+R()*.12);c.restore();continue}
      c.save();c.translate(p[0],p[1]);c.rotate(a);c.beginPath();c.moveTo(-L,0);c.lineTo(L,0);rd1_s(c,'rgba(43,33,48,.7)',3.2);rd1_s(c,R()<.5?'#e6dfc8':'#b8b09a',1.8);rd1_dots(c,[[-L,-.9,1.2],[-L,.9,1.2],[L,-.9,1.2],[L,.9,1.2]],'#e6dfc8');c.restore()}
    for(let i=0;i<8;i++){const th=.3+R()*(PI-.6),p=mp(th,M.HF+10+R()*100);c.save();c.translate(p[0],p[1]);for(let k=0;k<4;k++){c.beginPath();c.moveTo(-6,k*2.4-3);c.quadraticCurveTo(0,k*2.4-6,6,k*2.4-3);rd1_s(c,'rgba(230,223,200,.6)',1.1)}c.restore()}}}

/* a hoodoo: a banded column with necks and bulges and a hard cap; prof = [[h,halfwidth],...] from the foot up, cap = [h0,h1,halfwidth,tilt] */
const rd1_SPIRE={prof:[[0,40],[14,30],[30,23],[46,25],[64,19],[82,21],[100,15],[112,13]],cap:[112,128,22,-.08],talus:[58,20],bands:[0,14,30,46,64,82,100,112]};
function rd1_hoodoo(c,x,y,S,D,R,lw){const pr=S.prof,cap=S.cap,PI=Math.PI;c.save();c.translate(x,y);c.lineJoin='round';c.lineCap='round';
  const Lc=D?['#62302e','#74403a','#5a2a2c','#7e6058','#64302e','#76463e','#5e2a2a','#7e6058']:['#bd6c40','#cc8150','#b4643c','#d69a66','#c27648','#d1905a','#b5653d','#d9a06a'];
  const sh=D?'rgba(20,0,6,':'rgba(100,35,20,',li=D?'rgba(220,190,180,':'rgba(255,240,205,';
  const wAt=h=>{for(let i=0;i<pr.length-1;i++)if(h<=pr[i+1][0]){const u=(h-pr[i][0])/(pr[i+1][0]-pr[i][0]),s=u*u*(3-2*u);return pr[i][1]+(pr[i+1][1]-pr[i][1])*s}return pr[pr.length-1][1]};
  const H=pr[pr.length-1][0],lean=S.lean||0,xo=h=>lean*Math.sin(h/H*PI*.85);
  const nl=h=>1+.05*Math.sin(h*.06+1)+.03*Math.sin(h*.13+2),nr=h=>1+.045*Math.sin(h*.055+2.4)+.03*Math.sin(h*.12+1);
  const X=(u,h)=>xo(h)+u*wAt(h)*(u<0?nl(h):nr(h));
  c.fillStyle=D?'rgba(30,10,14,.25)':'rgba(120,60,20,.2)';ell(c,S.talus[0]*.15,4,S.talus[0],S.talus[1]*1.1);c.fill();
  /* the column */
  const body=[];for(let h=0;h<=H;h+=2)body.push(X(-1,h),-h);for(let h=H;h>=0;h-=2)body.push(X(1,h),-h);
  rd1_poly(c,body);rd1_f(c,Lc[0]);c.save();c.clip();
  const bd=S.bands;for(let i=0;i<bd.length-1;i++){const h0=bd[i],h1=bd[i+1],w0=wAt(h0)*1.3,w1=wAt(h1)*1.3,a=xo(h0),b=xo(h1);c.beginPath();c.moveTo(a-w0,-h0);c.quadraticCurveTo(a,-h0+w0*.36,a+w0,-h0);c.lineTo(b+w1,-h1);c.quadraticCurveTo(b,-h1+w1*.36,b-w1,-h1);c.closePath();rd1_f(c,Lc[i%Lc.length])}
  const strip=(a,b,col)=>{c.beginPath();for(let h=-2;h<=H+2;h+=3)c.lineTo(X(a,h),-h);for(let h=H+2;h>=-2;h-=3)c.lineTo(X(b,h),-h);c.closePath();rd1_f(c,col)};
  strip(-1.2,-.45,li+'.26)');strip(-1.2,-.8,li+'.14)');strip(.2,1.2,sh+'.2)');strip(.56,1.2,sh+'.22)');strip(.9,1.2,li+'.08)');
  /* fluting: grooves that follow the bulges */
  for(let k=0;k<16;k++){const u=-.85+R()*1.7,h0=R()*H*.8,h1=Math.min(H,h0+25+R()*70);c.beginPath();for(let h=h0;h<=h1;h+=3)c.lineTo(X(u,h),-h);rd1_s(c,R()<.55?sh+(.18+R()*.12)+')':li+(.16+R()*.14)+')',.9+R()*1.3)}
  /* ledges where a hard band juts over a softer one: a lit lip on the light side, its shadow under it */
  for(let i=1;i<bd.length-1;i++){const h=bd[i];if(wAt(h+6)>=wAt(h-6))continue;const w=wAt(h),a=xo(h);c.beginPath();c.moveTo(a-w*1.02,-h);c.quadraticCurveTo(a-w*.4,-h+w*.32,a+w*.25,-h+w*.3);rd1_s(c,li+'.6)',1.4);
    c.beginPath();c.moveTo(a-w,-h+2.4);c.quadraticCurveTo(a,-h+w*.36+2.4,a+w,-h+2.4);rd1_s(c,sh+'.32)',2)}
  for(let i=0;i<8;i++){const u=(R()-.5)*1.4,h0=R()*H*.9,len=8+R()*18;c.beginPath();c.moveTo(X(u,h0),-h0);c.lineTo(X(u,h0)+(R()-.5)*3,-h0-len*.5);c.lineTo(X(u,h0)+(R()-.5)*2,-h0-len);rd1_s(c,sh+'.45)',1)}
  if(D)for(let i=0;i<6;i++){const h=10+R()*(H-20),xx=X((R()-.5)*1.2,h);c.save();c.translate(xx,-h);c.rotate((R()-.5));c.beginPath();c.moveTo(-3,0);c.lineTo(3,0);rd1_s(c,OUT,3);rd1_s(c,'#e6dfc8',1.6);c.restore()}
  c.restore();const sideL=[],sideR=[];for(let h=0;h<=H;h+=2){sideL.push(X(-1,h),-h);sideR.push(X(1,h),-h)}rd1_pl(c,sideL);rd1_s(c,OUT,(lw||1)*3.2);rd1_pl(c,sideR);rd1_s(c,OUT,(lw||1)*3.2);
  /* rubble heaped round its foot */
  {const T=rd1_th(D),C={b:D?'#7a5a52':'#d0905a',l:D?'#94766c':'#eab47a',d:D?'#56363a':'#a5623a'},w0=pr[0][1];
    c.beginPath();c.moveTo(-w0*1.5,3);c.quadraticCurveTo(-w0*1.1,-pr[1][0]*.7,-w0*.75,-pr[1][0]*.4);c.lineTo(w0*.75,-pr[1][0]*.4);c.quadraticCurveTo(w0*1.1,-pr[1][0]*.7,w0*1.6,3);c.quadraticCurveTo(0,10,-w0*1.5,3);c.closePath();rd1_f(c,D?'#76665d':'#d9a466');
    c.beginPath();c.moveTo(w0*.3,-pr[1][0]*.4);c.lineTo(w0*.75,-pr[1][0]*.4);c.quadraticCurveTo(w0*1.1,-pr[1][0]*.7,w0*1.6,3);c.quadraticCurveTo(w0*.8,7,w0*.4,6);c.closePath();rd1_f(c,D?'rgba(20,4,8,.25)':'rgba(150,80,40,.3)');
    rd1_boulder(c,-w0*.9,2,w0*.32,w0*.26,C,R,1.6);rd1_boulder(c,w0*.8,4,w0*.38,w0*.3,C,R,1.8);rd1_boulder(c,-w0*.2,6,w0*.22,w0*.18,C,R,1.4);rd1_boulder(c,w0*1.35,3,w0*.18,w0*.15,C,R,1.3);
    rd1_drift(c,-w0*1.05,6,w0*.65,w0*.2,T,0);rd1_drift(c,w0*.4,9,w0*.9,w0*.18,T,1);
    const L=[];for(let i=0;i<14;i++)L.push([(R()-.5)*w0*3,2+R()*8,.8+R()*1.4]);rd1_pebs(c,L,C.b,C.l)}
  /* the cap rock: a harder slab, a little tilted */
  c.save();c.translate(xo(H),-cap[0]);c.rotate(cap[3]);const cw=cap[2],ch=cap[1]-cap[0];
  const cp=[-cw,-1,-cw*1.04,-ch*.55,-cw*.82,-ch,cw*.7,-ch*1.05,cw*1.02,-ch*.62,cw*.96,0,cw*.4,3,-cw*.5,3];
  rd1_round(c,cp,.25);rd1_f(c,D?'#5e3a36':'#b9784a');c.save();c.clip();
  c.beginPath();c.ellipse(-cw*.1,-ch*1.02,cw*1.05,ch*.42,0,0,TAU);rd1_f(c,D?'#8a6a62':'#e8b67c');c.beginPath();c.ellipse(-cw*.35,-ch*1.05,cw*.5,ch*.2,0,0,TAU);rd1_f(c,D?'#9c8076':'#f6d29c');
  c.beginPath();c.moveTo(cw*.35,3);c.lineTo(cw*1.1,0);c.lineTo(cw*1.1,-ch*.62);c.lineTo(cw*.5,-ch*.6);c.closePath();rd1_f(c,sh+'.3)');
  c.beginPath();c.moveTo(-cw,-ch*.3);c.lineTo(cw,-ch*.32);rd1_s(c,sh+'.35)',1.2);c.beginPath();c.moveTo(-cw*.3,-ch*.6);c.lineTo(-cw*.2,-ch*.1);rd1_s(c,sh+'.4)',1);c.restore();
  rd1_round(c,cp,.25);rd1_s(c,OUT,(lw||1)*3);
  c.beginPath();c.moveTo(-cw*.75,2);c.quadraticCurveTo(0,6,cw*.8,2);rd1_s(c,sh+'.35)',2.4);
  c.restore();c.restore();return wAt}

/* a low tor at the back of the plateau: a small step of harder stone with a split block */
function rd1_tor(c,x,y,D,P,R){const w=76,h=26,ry=18;
  c.fillStyle=D?'rgba(20,6,8,.25)':'rgba(110,55,20,.2)';ell(c,x+10,y+4,w+10,ry+6);c.fill();
  const rr2=a=>1+.07*Math.sin(a*3+1)+.05*Math.sin(a*7+.4)+.025*Math.sin(a*13);
  const F=[];for(let i=0;i<=24;i++){const a=i/24*Math.PI,r=rr2(a);F.push(x+Math.cos(a)*w*r,y+Math.sin(a)*ry*r)}
  for(let i=24;i>=0;i--){const a=i/24*Math.PI,r=rr2(a)-.06+.04*Math.sin(a*9);F.push(x+Math.cos(a)*w*r,y+Math.sin(a)*ry*r-h)}
  rd1_poly(c,F);rd1_f(c,D?'#6a3a36':'#cf8f55');c.save();c.clip();
  for(let k=1;k<3;k++){c.beginPath();for(let i=0;i<=24;i++){const a=i/24*Math.PI;const xx=x+Math.cos(a)*w*rr2(a),yy=y+Math.sin(a)*ry*rr2(a)-h*k/3+Math.sin(a*7+k)*1.2;i?c.lineTo(xx,yy):c.moveTo(xx,yy)}rd1_s(c,D?'rgba(20,6,8,.4)':'rgba(120,50,25,.4)',1.4)}
  c.beginPath();c.moveTo(x+w*.15,y+ry*2);c.lineTo(x+w*1.2,y+ry*2);c.lineTo(x+w*1.2,y-h-ry);c.lineTo(x+w*.15,y-h-ry);c.closePath();rd1_f(c,D?'rgba(20,0,6,.3)':'rgba(100,35,20,.28)');
  c.beginPath();c.moveTo(x-w*1.2,y+ry*2);c.lineTo(x-w*.55,y+ry*2);c.lineTo(x-w*.55,y-h-ry);c.lineTo(x-w*1.2,y-h-ry);c.closePath();rd1_f(c,D?'rgba(220,190,180,.12)':'rgba(255,240,205,.25)');
  for(const t of[.3,.55,.8,1.3,2.1,2.5,2.8]){const xx=x+Math.cos(t)*w*rr2(t),yy=y+Math.sin(t)*ry*rr2(t);c.beginPath();c.moveTo(xx,yy-h+2);c.lineTo(xx+1,yy-2);rd1_s(c,D?'rgba(20,6,8,.45)':'rgba(110,45,25,.4)',1.2)}
  c.restore();rd1_poly(c,F);rd1_s(c,OUT,2.4);
  const T=[];for(let i=0;i<=48;i++){const a=i/48*TAU,r=rr2(a)-.06+.04*Math.sin(a*9);T.push(x+Math.cos(a)*w*r,y+Math.sin(a)*ry*r-h)}rd1_poly(c,T);rd1_f(c,D?'#8a6a62':'#eec58c');
  c.save();c.clip();c.fillStyle=D?'rgba(200,180,170,.25)':'rgba(255,245,215,.5)';ell(c,x-w*.3,y-h-ry*.3,w*.5,ry*.4);c.fill();c.fillStyle=D?'rgba(20,6,8,.2)':'rgba(150,80,30,.2)';ell(c,x+w*.5,y-h-ry*.2,w*.5,ry*.6);c.fill();
  c.beginPath();c.moveTo(x+w*.1,y-h-ry);c.lineTo(x+w*.18,y-h-ry*.2);c.lineTo(x+w*.08,y-h+ry);rd1_s(c,'rgba(43,33,48,.6)',1.6);c.restore();
  rd1_poly(c,T);rd1_s(c,OUT,2.4);
  rd1_boulder(c,x-w*.35,y-h-2,14,12,P.rock,R,2);rd1_boulder(c,x+w*.52,y-h+4,9,8,P.rock2,R,1.8);
  rd1_brush(c,x+24,y-h-4,.5,D,R);rd1_pebs(c,[[x-50,y-h-2,2.2],[x-12,y-h+6,1.6],[x+w+6,y+6,2]],P.rock.b,P.rock.l)}

/* the nest: ring centre, the gun rest */
const rd1_NC=[20,-127],rd1_NRX=46,rd1_NRY=18;
/* the front sandbags right before the marksman: drawn in the picture and again over him every frame */
const rd1_BAGS=[[.62,0],[.98,1],[1.34,0],[1.7,1]];
function rd1_bag(c,ang,k,D,lite){const x=rd1_NC[0]+Math.cos(ang)*rd1_NRX,y=rd1_NC[1]+Math.sin(ang)*rd1_NRY,w=11+k*1.5,h=6.4;
  rr(c,x-w/2,y-h-1,w,h+1.5,3.2);rd1_fo(c,D?'#5e544a':'#c9b07a',1.6);rr(c,x-w/2+1.5,y-h-.4,w-4,2.2,1.1);rd1_f(c,D?'#7a6e60':'#e4d09e');
  if(!lite){c.beginPath();c.moveTo(x-w/2+3,y-h-1);c.lineTo(x-w/2+3,y+.5);c.moveTo(x+w/2-3,y-h-1);c.lineTo(x+w/2-3,y+.5);rd1_s(c,D?'rgba(20,10,12,.55)':'rgba(110,80,40,.5)',.9)}}


/* the nest: a ring of stones and sandbags (dead: skulls and rags), an awning, a jar, kegs, the flagpole */
function rd1_nest(c,D,P,R){const N=rd1_NC,rx=rd1_NRX,ry=rd1_NRY,PI=Math.PI;
  c.fillStyle=D?'rgba(30,10,14,.3)':'rgba(120,60,20,.22)';ell(c,N[0]+4,N[1]+4,rx+10,ry+6);c.fill();
  c.fillStyle=D?'#6e5e56':'#d9b072';ell(c,N[0],N[1],rx-2,ry-2);c.fill();c.fillStyle=D?'#5e4e48':'#c99d5e';ell(c,N[0]+6,N[1]+2,rx-14,ry-7);c.fill();
  if(!D){rr(c,N[0]-16,N[1]-6,28,11,2);rd1_f(c,'#9a3a34');rr(c,N[0]-14,N[1]-4.5,24,8,1.5);rd1_s(c,'#e9c46a',1);c.beginPath();for(let x=N[0]-12;x<N[0]+10;x+=4){c.moveTo(x,N[1]-4.5);c.lineTo(x+2,N[1]+3.5)}rd1_s(c,'rgba(240,220,170,.5)',.8)}
  else{rr(c,N[0]-16,N[1]-6,28,11,2);rd1_f(c,'#3a2c30');c.fillStyle='rgba(110,8,12,.6)';ell(c,N[0]-2,N[1],9,3.4);c.fill()}
  /* the back of the ring */
  const back=[];for(let i=0;i<15;i++){const a=PI+.05+i/14*(PI-.1);back.push([N[0]+Math.cos(a)*rx,N[1]+Math.sin(a)*ry,a])}
  for(const s of back){if(D){if(((s[2]*10)|0)%3===0){rr(c,s[0]-5,s[1]-6,10,7,3);rd1_fo(c,R()<.5?'#2e252b':'#4a3f3a',1.3)}else drawSkull(c,s[0],s[1]-4,.44)}
    else{const w=5+R()*2;rd1_round(c,[s[0]-w,s[1]+1,s[0]-w*.8,s[1]-6,s[0]+w*.6,s[1]-7,s[0]+w,s[1]],.35);rd1_fo(c,R()<.5?P.rock.b:P.rock2.b,1.4);ell(c,s[0]-1,s[1]-5,w*.55,1.6);rd1_f(c,P.rock.l)}}
  /* the flagpole (the cloth is live) */
  rd1_tube(c,[58,-136,58,-186],D?'#cfc6b0':'#7a5230',2.4,2.2);if(D)drawSkull(c,58,-189,.38);else{ell(c,58,-187,2.2,2.2);rd1_fo(c,'#e2c25c',1)}
  c.fillStyle='rgba(40,20,10,.3)';ell(c,58,-135,4,1.6);c.fill();
  /* the awning on four poles over the back-left, the jar and kegs in its shade */
  const ax0=-24,ax1=12,ay0=-142,ay1=-123,ah=30;
  c.fillStyle=D?'rgba(10,0,4,.3)':'rgba(110,50,20,.28)';rr(c,ax0-2,ay0+2,ax1-ax0+8,ay1-ay0,4);c.fill();
  for(const q of[[ax0+1,ay0],[ax1-1,ay0]])rd1_tube(c,[q[0],q[1],q[0],q[1]-ah-2],D?'#b8b09a':'#7a5230',2,2);
  /* the jar and the kegs */
  {const jx=-14,jy=-128;c.fillStyle='rgba(40,20,10,.3)';ell(c,jx+2,jy+1,7,2.4);c.fill();c.beginPath();c.moveTo(jx-3,jy);c.quadraticCurveTo(jx-8,jy-6,jx-4.5,jy-12);c.lineTo(jx-2.6,jy-15);c.lineTo(jx+2.6,jy-15);c.lineTo(jx+4.5,jy-12);c.quadraticCurveTo(jx+8,jy-6,jx+3,jy);c.closePath();rd1_fo(c,P.jar,1.5);
   c.beginPath();c.moveTo(jx-5.2,jy-10);c.quadraticCurveTo(jx-6.4,jy-5,jx-3.4,jy-1.5);rd1_s(c,D?'rgba(200,170,160,.35)':'rgba(255,220,180,.6)',1.3);
   c.beginPath();c.moveTo(jx-5.4,jy-8);c.quadraticCurveTo(jx,jy-6.6,jx+5.4,jy-8);rd1_s(c,D?'#2a2026':'#f1e4c4',1.4);ell(c,jx,jy-15,3.2,1.2);rd1_fo(c,D?'#3a2c30':'#d9cfb2',1);
   if(D){c.beginPath();c.moveTo(jx+1,jy-14);c.lineTo(jx+3,jy-9);c.lineTo(jx+1.6,jy-5);rd1_s(c,'#120a0e',1);drip(c,jx+4,jy-6,4,1)}}
  const keg=(x,y,s)=>{rr(c,x-4.6*s,y-11*s,9.2*s,11*s,3*s);rd1_fo(c,P.keg,1.4);ell(c,x,y-11*s,4.6*s,1.8*s);rd1_fo(c,D?'#5a4a44':'#b07a48',1.2);
    c.beginPath();c.moveTo(x-4.6*s,y-8*s);c.lineTo(x+4.6*s,y-8*s);c.moveTo(x-4.6*s,y-3*s);c.lineTo(x+4.6*s,y-3*s);rd1_s(c,P.hoop,1.2);c.beginPath();c.moveTo(x-2.4*s,y-10*s);c.lineTo(x-2.4*s,y-1*s);rd1_s(c,D?'rgba(200,170,160,.25)':'rgba(255,220,170,.35)',1)};
  keg(-2,-130,.95);keg(4,-125,.9);keg(-22,-128,.85);
  if(!D){c.fillStyle='#2b2130';ell(c,4,-135,1.2,.6);c.fill()}
  {const sx=6,sy=-134;c.beginPath();c.moveTo(sx-6,sy);c.lineTo(sx+8,sy-3);rd1_s(c,OUT,3.2);rd1_s(c,D?'#b8b09a':'#7a5230',1.4)}
  /* the awning's cloth: striped (dead: a black rag, torn) */
  for(const q of[[ax0+3,ay1],[ax1-3,ay1]])rd1_tube(c,[q[0],q[1],q[0],q[1]-ah],D?'#b8b09a':'#7a5230',2,2);
  {const Y0=ay0-ah-2,Y1=ay1-ah;const cl=[ax0-3,Y0,ax1+3,Y0,ax1+5,Y1,ax0-5,Y1];
   if(!D){rd1_poly(c,cl);rd1_f(c,P.cloth2);c.save();c.clip();for(let k=0;k<6;k++){const x=ax0-6+k*8;rd1_poly(c,[x,Y0,x+4.2,Y0,x+5.2,Y1,x+1,Y1]);rd1_f(c,P.cloth)}c.fillStyle='rgba(120,50,30,.18)';c.fillRect(ax0-6,Y0,60,6);c.restore();rd1_poly(c,cl);rd1_s(c,OUT,1.6);
     c.beginPath();c.moveTo(ax0-5,Y1);for(let i=0;i<=8;i++){const x=ax0-5+i*(ax1-ax0+10)/8;c.quadraticCurveTo(x-(ax1-ax0+10)/16,Y1+5,x,Y1)}c.lineTo(ax0-5,Y1);rd1_f(c,P.cloth);
     c.beginPath();c.moveTo(ax0-5,Y1);for(let i=1;i<=8;i++){const x=ax0-5+i*(ax1-ax0+10)/8;c.quadraticCurveTo(x-(ax1-ax0+10)/16,Y1+5,x,Y1)}rd1_s(c,OUT,1.3);
     rd1_dots(c,[[ax0-5,Y1+.5,1.3],[ax1+5,Y1+.5,1.3]],'#e2c25c')}
   else{c.beginPath();c.moveTo(ax0-2,Y0+2);c.lineTo(ax0+6,Y0-1);c.lineTo(ax1-4,Y0+1);c.lineTo(ax1+3,Y0-1);c.lineTo(ax1+5,Y1);c.lineTo(ax1+2,Y1+9);c.lineTo(ax1-2,Y1+2);c.lineTo(ax1-8,Y1+12);c.lineTo(ax1-12,Y1+3);c.lineTo(ax0+14,Y1+6);c.lineTo(ax0+9,Y1+1);c.lineTo(ax0+4,Y1+10);c.lineTo(ax0,Y1+2);c.lineTo(ax0-5,Y1+5);c.closePath();rd1_fo(c,'#2a2024',1.5);
     c.beginPath();c.moveTo(ax0+2,Y0+4);c.quadraticCurveTo(ax0+14,Y0+9,ax0+8,Y1+4);c.moveTo(ax1-6,Y0+3);c.quadraticCurveTo(ax1-12,Y0+12,ax1-8,Y1+8);rd1_s(c,'#3e3236',2);
     for(const h of[[ax0+12,Y0+7,3.4,2.4],[ax1-5,Y0+11,2.6,1.8],[ax0+4,Y1-3,2,1.4]]){ell(c,h[0],h[1],h[2],h[3]);rd1_f(c,'#6e5e56')}
     c.beginPath();c.moveTo(ax0-1,Y0+1);c.lineTo(ax1+1,Y0+1);rd1_s(c,OUT,3.4);rd1_s(c,'#d8cfb6',1.6);drawSkull(c,ax0+(ax1-ax0)/2,Y0-2,.34);drip(c,ax1-8,Y1+12,4,1);drip(c,ax0+4,Y1+10,3,.9)}}
  /* the front of the ring: stones, and the sandbags the marksman rests on */
  const front=[];for(let i=0;i<15;i++){const a=.05+i/14*(PI-.1);front.push([N[0]+Math.cos(a)*rx,N[1]+Math.sin(a)*ry,a])}
  for(const s of front){if(s[2]>.45&&s[2]<1.9)continue;if(s[2]>2.0&&s[2]<2.35)continue;
    if(D){if(((s[2]*10)|0)%3===0){rr(c,s[0]-5,s[1]-6,10,7,3);rd1_fo(c,'#4a3f3a',1.3)}else drawSkull(c,s[0],s[1]-4,.46)}
    else{const w=5.5+R()*2;rd1_round(c,[s[0]-w,s[1]+1,s[0]-w*.8,s[1]-6.5,s[0]+w*.6,s[1]-7.5,s[0]+w,s[1]],.35);rd1_fo(c,R()<.5?P.rock.b:P.rock2.b,1.5);ell(c,s[0]-1,s[1]-5.5,w*.55,1.7);rd1_f(c,P.rock.l)}}
  for(const b of rd1_BAGS)rd1_bag(c,b[0],b[1],D);
  if(D){for(const q of[[N[0]-rx+6,N[1]+4],[N[0]+rx-4,N[1]+6]])drawSkull(c,q[0],q[1],.5)}}

/* ----- the marksman: pose shared by the drawing and muzzle() ----- */
/* k: 0 at ease (the gun lies on its rest, pointing down a little), 1 holding it to his shoulder. Aiming above the level he lifts the gun off the rest:
   its butt stays at his shoulder behind the wall (ox,oy moves the gun's rest point) */
function rd1_pose(q){const aim=+q.aim||0,f=Math.cos(aim)<0?-1:1;let a=f>0?aim:Math.PI-aim;a=Math.atan2(Math.sin(a),Math.cos(a));
  const fire=clamp(+q.fire||0,0,1),warn=clamp(+q.warn||0,0,1),kick=fire*fire*fire,k=rd1_sm(Math.max(warn*2.2,fire*3)),ai=Math.max(a,.3),
    ga=ai+(a-ai)*k-kick*.16,dx=Math.cos(ga),dy=Math.sin(ga),u=rd1_sm((.3-dy)/.55);
  return{f,a,ga,k,back:kick*3.4,fire,warn,ox:u*(-12+dx*15.5),oy:u*(-14+dy*15.5)}}
const rd1_GUNF=25,rd1_MS=1.22;
function rd1_marksman(c,t,D,q){const g=rd1_pose(q),N=SCENE_ART.mesa.nest,PI=Math.PI;
  const k=g.k,dx=Math.cos(g.ga),dy=Math.sin(g.ga),px=-dy,py=dx,b=g.back;
  const U=(u,v)=>[g.ox+dx*(u-b)+px*v,g.oy+dy*(u-b)+py*v];
  /* idle shifting: every few seconds he settles a little differently */
  const cyc=t%7.3,sh=rd1_sm((cyc-5.6)/.5)-rd1_sm((cyc-6.6)/.5),lean=Math.sin(t*.9)*.5+sh*1.6,br=Math.sin(t*1.7)*.35;
  const C=D?{coat:'#2e262c',coatL:'#463a40',coatD:'#1a1418',wrap:'#4a3f3a',wrapL:'#6a5c54',skin:'#e6dfc8',sash:'#6e0a0e',strap:'#3a2c22',wood:'#d8cfb6',woodD:'#a89e86',iron:'#6a6470',brass:'#b8b09a'}
    :{coat:'#46507a',coatL:'#5f6b98',coatD:'#323a5c',wrap:'#efe5c8',wrapL:'#fffaf0',skin:'#b5784e',sash:'#b8433a',strap:'#6a4426',wood:'#8a5030',woodD:'#62361f',iron:'#3c3a44',brass:'#e2b54a'};
  c.save();c.translate(N[0],N[1]);c.scale(g.f*rd1_MS,rd1_MS);c.lineJoin='round';c.lineCap='round';
  /* where the body is: idle sits up behind the gun with the spyglass, aiming puts the butt to his shoulder */
  const bt=U(-15.5,-1.2),Si=[-13+lean,-15+br],Sa=[bt[0],bt[1]];
  const S=[Si[0]+(Sa[0]-Si[0])*k,Si[1]+(Sa[1]-Si[1])*k];
  const hipA=[S[0]-5-3*Math.max(0,dy),Math.min(2,S[1]+13-2*Math.max(0,dy))],hipI=[-16+lean*.5,0];const Hp=[hipI[0]+(hipA[0]-hipI[0])*k,hipI[1]+(hipA[1]-hipI[1])*k];
  const hdA=U(-11.5,-5.6),hdI=[S[0]+2.2,S[1]-6.4];const Hd=[hdI[0]+(hdA[0]-hdI[0])*k,hdI[1]+(hdA[1]-hdI[1])*k];
  /* the head-wrap's tail streaming behind */
  {const w=Math.sin(t*6.5),w2=Math.sin(t*6.5+1.4);c.beginPath();c.moveTo(Hd[0]-2,Hd[1]-2.6);c.quadraticCurveTo(Hd[0]-8,Hd[1]-3+w,Hd[0]-13,Hd[1]+1+w2*1.6);c.lineTo(Hd[0]-11.6,Hd[1]+3.4+w2*1.4);c.quadraticCurveTo(Hd[0]-7,Hd[1]+.6+w*.6,Hd[0]-2.4,Hd[1]+1.4);c.closePath();rd1_fo(c,D?'#2e2528':C.wrap,1.3);
    if(D){c.beginPath();c.moveTo(Hd[0]-13,Hd[1]+1+w2*1.6);c.lineTo(Hd[0]-15,Hd[1]+3+w2);rd1_s(c,'#2e2528',1)}}
  /* back arm: hand at the wrist of the stock */
  {const hw=U(-10.5,2),E=[S[0]-1.5+(hw[0]-S[0])*.3,S[1]+7.5];const h2=[S[0]+(hw[0]-S[0])*k+(-3)*(1-k),S[1]+(hw[1]-S[1])*k+9*(1-k)];
    rd1_tube(c,[S[0]-1,S[1]+2,E[0],E[1],h2[0],h2[1]],C.coatD,3.8,2.2);ell(c,h2[0],h2[1],1.8,1.8);rd1_fo(c,C.skin,1)}
  /* the coat */
  {const ux=S[0]-Hp[0],uy=S[1]-Hp[1],L=Math.hypot(ux,uy)||1,nx=-uy/L,ny=ux/L;
    const P=[Hp[0]-nx*6.4,Hp[1]-ny*6.4+2,Hp[0]+nx*6,Hp[1]+ny*6+2,S[0]+nx*4.2,S[1]+ny*4.2,S[0]+ux/L*1.6,S[1]+uy/L*1.6,S[0]-nx*4.2,S[1]-ny*4.2];
    rd1_round(c,P,.28);rd1_f(c,C.coat);c.save();c.clip();c.beginPath();c.moveTo(Hp[0]+nx*1.5,Hp[1]+ny*1.5+3);c.lineTo(Hp[0]+nx*7,Hp[1]+ny*7+3);c.lineTo(S[0]+nx*5,S[1]+ny*5);c.lineTo(S[0]+nx*1,S[1]+ny*1);c.closePath();rd1_f(c,C.coatD);
    c.beginPath();c.moveTo(Hp[0]-nx*6,Hp[1]-ny*6+2);c.lineTo(S[0]-nx*4,S[1]-ny*4);c.lineTo(S[0]-nx*1.6,S[1]-ny*1.6);c.lineTo(Hp[0]-nx*3,Hp[1]-ny*3+2);c.closePath();rd1_f(c,C.coatL);
    c.beginPath();c.moveTo(S[0]-nx*4,S[1]-ny*4+1);c.lineTo(Hp[0]+nx*6,Hp[1]+ny*6);rd1_s(c,C.strap,2.2);
    const m=[Hp[0]+ux*.22,Hp[1]+uy*.22];c.beginPath();c.moveTo(m[0]-nx*7,m[1]-ny*7);c.lineTo(m[0]+nx*7,m[1]+ny*7);rd1_s(c,C.sash,2.6);c.restore();
    rd1_round(c,P,.28);rd1_s(c,OUT,1.7)}
  /* the head: a wrapped turban-cloth, the face turned to the gun (dead: a skull in rags) */
  {ell(c,Hd[0],Hd[1],4.9,4.7);rd1_fo(c,C.wrap,1.6);
    c.beginPath();c.moveTo(Hd[0]+.5,Hd[1]-1.4);c.quadraticCurveTo(Hd[0]+5.4,Hd[1]-1.6,Hd[0]+5.4,Hd[1]+2);c.quadraticCurveTo(Hd[0]+4.4,Hd[1]+4.6,Hd[0]+1.2,Hd[1]+4.4);c.closePath();rd1_fo(c,C.skin,1.1);
    if(D){rd1_dots(c,[[Hd[0]+3.2,Hd[1]+.5,1.15,1.2]],'#120a0e');zeye(c,Hd[0]+3.3,Hd[1]+.5,.55);c.beginPath();c.moveTo(Hd[0]+2.4,Hd[1]+3.4);c.lineTo(Hd[0]+4.6,Hd[1]+3.2);rd1_s(c,'#120a0e',.8)}
    else{c.beginPath();c.moveTo(Hd[0]+2.2,Hd[1]+.2);c.lineTo(Hd[0]+4.6,Hd[1]+.1);rd1_s(c,'#2b2130',1.1);c.beginPath();c.moveTo(Hd[0]+1.2,Hd[1]+2.8);c.quadraticCurveTo(Hd[0]+3.6,Hd[1]+6.6,Hd[0]+5.2,Hd[1]+2.6);c.closePath();rd1_fo(c,'#d8d2c6',1)}
    c.beginPath();c.moveTo(Hd[0]-4.4,Hd[1]-1.6);c.quadraticCurveTo(Hd[0],Hd[1]-3.6,Hd[0]+4.8,Hd[1]-1.4);rd1_s(c,D?'rgba(20,10,12,.6)':'rgba(170,150,110,.7)',1.1);
    c.beginPath();c.moveTo(Hd[0]-3.6,Hd[1]-3);c.quadraticCurveTo(Hd[0]-1,Hd[1]-4.6,Hd[0]+2,Hd[1]-4.2);rd1_s(c,C.wrapL,1.2)}
  /* the front sandbags hide his knees */
  c.restore();for(const bg of(g.f>0?rd1_BAGS.slice(2):rd1_BAGS.slice(0,2)))rd1_bag(c,bg[0],bg[1],D,1);c.save();c.translate(N[0],N[1]);c.scale(g.f*rd1_MS,rd1_MS);c.lineJoin='round';c.lineCap='round';
  /* the forked rest */
  c.beginPath();c.moveTo(0,8);c.lineTo(0,1.2);c.moveTo(-2.3,-1.6);c.lineTo(0,1.2);c.lineTo(2.3,-1.6);rd1_s(c,OUT,3.8);rd1_s(c,D?'#b8b09a':'#7a5230',1.6);
  /* the jezail: long barrel, banded; a curved, dropping butt */
  {const brl=[U(-6,-.4),U(rd1_GUNF,-.4)];c.beginPath();c.moveTo(brl[0][0],brl[0][1]);c.lineTo(brl[1][0],brl[1][1]);rd1_s(c,OUT,4.2);rd1_s(c,C.iron,2);
    const m0=U(rd1_GUNF-1.6,-.4),m1=U(rd1_GUNF+.4,-.4);c.beginPath();c.moveTo(m0[0],m0[1]);c.lineTo(m1[0],m1[1]);rd1_s(c,OUT,5);rd1_s(c,C.iron,3);
    const W=[[-9,-1.2],[-12,-1.5],[-15.6,-1.3],[-18,1.4],[-18.6,5.8],[-17,8],[-15.2,6.4],[-14,2.6],[-11,1.4],[-9,1.6],[-6,1.2],[6,1.3],[7.5,.4],[7.5,-.6],[-6,-.4]];
    const WP=[];for(const w of W){const p=U(w[0],w[1]);WP.push(p[0],p[1])}rd1_round(c,WP,.18);rd1_fo(c,C.wood,1.4);
    const sh=[];for(const w of[[-15,4.5],[-17.2,6.6],[-17.6,2],[-12,1],[6,.9]]){const p=U(w[0],w[1]);sh.push(p[0],p[1])}rd1_pl(c,sh);rd1_s(c,C.woodD,1.1);
    const bands=[];for(const u of[-3,2.5,9,15,21]){const a=U(u,-1.6),e=U(u,1.2);bands.push(a[0],a[1],e[0],e[1])}rd1_segs(c,bands,OUT,2.4);rd1_segs(c,bands,C.brass,1.2);
    rd1_dots(c,[[-16.4,4.4],[-13.4,.5],[-8,.2],[-3,0]].map(w=>{const p=U(w[0],w[1]);return[p[0],p[1],.7]}),D?'#e6dfc8':'#f4e6b8');
    /* the matchlock's serpentine and its smouldering match (dead: a red coal) */
    const s0=U(-8.4,-1.4),s1=U(-7,-3.6);c.beginPath();c.moveTo(s0[0],s0[1]);c.quadraticCurveTo(s0[0]-1.5,s1[1],s1[0],s1[1]);rd1_s(c,OUT,2.4);rd1_s(c,C.brass,1.1);
    const pulse=.6+.4*Math.sin(t*9);glow(c,s1[0],s1[1],4,D?'255,40,30':'255,150,60',.45*pulse);rd1_dots(c,[[s1[0],s1[1],.9]],D?'#ff3b2f':'#ffb04a')}
  /* front arm: idle it holds the spyglass to his eye, aiming it cradles the fore-end */
  if(k<.5){const sa=.35+.22*Math.sin(t*.43)+sh*.15,e=[Hd[0]+3.6,Hd[1]+.2],ex=Math.cos(sa),ey=Math.sin(sa);
    const s0=[e[0]+ex*1,e[1]+ey*1],s1=[e[0]+ex*11,e[1]+ey*11],mid=[e[0]+ex*6,e[1]+ey*6];
    rd1_tube(c,[S[0]+1.5,S[1]+2,S[0]+5,S[1]+7,mid[0],mid[1]+1.5],C.coat,3.6,2.2);
    c.beginPath();c.moveTo(s0[0],s0[1]);c.lineTo(mid[0],mid[1]);rd1_s(c,OUT,4.4);rd1_s(c,C.brass,2.6);c.beginPath();c.moveTo(mid[0],mid[1]);c.lineTo(s1[0],s1[1]);rd1_s(c,OUT,3.6);rd1_s(c,D?'#8a8070':'#c9a04a',1.8);
    c.beginPath();c.moveTo(mid[0]-ey*1.3,mid[1]+ex*1.3);c.lineTo(mid[0]+ey*1.3,mid[1]-ex*1.3);rd1_s(c,'#2b2130',1);
    ell(c,mid[0],mid[1]+1.2,1.9,1.9);rd1_fo(c,C.skin,1);
    const gl=Math.max(0,Math.sin(t*1.3))**12;if(gl>.05){glow(c,s1[0],s1[1],6,D?'255,60,40':'255,250,220',gl*.8);rd1_star(c,s1[0],s1[1],2+gl*3,D?'#ff6a5a':'#fffbe8')}}
  else{const hf=U(-1.5,1.8),E=[(S[0]+hf[0])/2+2,(S[1]+hf[1])/2+4];rd1_tube(c,[S[0]+1.5,S[1]+1.5,E[0],E[1],hf[0],hf[1]],C.coat,3.6,2.2);ell(c,hf[0],hf[1],1.9,1.9);rd1_fo(c,C.skin,1)}
  /* taking aim: a glint running along the barrel, a star at the sight */
  const M=U(rd1_GUNF+.6,-.4);
  if(g.warn>0){const w=g.warn,fl=.75+.25*Math.sin(t*40);const a0=U(-2,-1.4),a1=U(rd1_GUNF,-1.4);c.beginPath();c.moveTo(a0[0],a0[1]);c.lineTo(a0[0]+(a1[0]-a0[0])*Math.min(1,w*1.3),a0[1]+(a1[1]-a0[1])*Math.min(1,w*1.3));
    rd1_s(c,D?`rgba(255,80,60,${.9*w})`:`rgba(255,255,235,${.9*w})`,1.3);const sp=U(rd1_GUNF-1,-1.8);glow(c,sp[0],sp[1],6+w*14,D?'255,40,30':'255,245,200',.8*w*fl);
    rd1_star(c,sp[0],sp[1],2.5+w*6.5*fl,D?'#ff4a3a':'#fffdf0');c.save();c.translate(sp[0],sp[1]);c.rotate(PI/4);rd1_star(c,0,0,1.5+w*3.5*fl,D?'#ffb0a0':'#fffdf0');c.restore()}
  /* fired: the flash, then smoke drifting off */
  if(g.fire>0){const F=g.fire;if(F>.5){const s=(F-.5)*2;glow(c,M[0],M[1],10+s*16,D?'255,50,30':'255,200,90',.9*s);
      const tip=[M[0]+dx*(7+s*9),M[1]+dy*(7+s*9)];c.beginPath();c.moveTo(M[0]+px*2.4,M[1]+py*2.4);c.lineTo(M[0]+dx*4+px*5*s,M[1]+dy*4+py*5*s);c.lineTo(tip[0],tip[1]);c.lineTo(M[0]+dx*4-px*5*s,M[1]+dy*4-py*5*s);c.lineTo(M[0]-px*2.4,M[1]-py*2.4);c.closePath();rd1_f(c,D?'#c81e24':'#ffa23a');
      c.beginPath();c.moveTo(M[0]+px*1.2,M[1]+py*1.2);c.lineTo(M[0]+dx*(4+s*5),M[1]+dy*(4+s*5));c.lineTo(M[0]-px*1.2,M[1]-py*1.2);c.closePath();rd1_f(c,D?'#ff7a5a':'#fff4c0')}
    const u=1-F;for(let i=0;i<3;i++){const r=2.4+u*(5+i*2.2),al=Math.max(0,(1-u)*(.6-i*.14));if(al<=.01)continue;const sx=M[0]+dx*(2+i*3.6+u*(5+i*3))+(-u*5)*g.f,sy=M[1]+dy*(2+i*3.6+u*(5+i*3))-u*(9+i*3);
      ell(c,sx,sy,r,r*.85);rd1_f(c,D?`rgba(40,10,14,${al})`:`rgba(238,232,220,${al})`);if(!i){ell(c,sx-r*.3,sy-r*.3,r*.55,r*.45);rd1_f(c,D?`rgba(150,20,24,${al*.8})`:`rgba(255,255,250,${al*.7})`)}}}
  c.restore()}

/* the flag on the nest (dead: a black rag) */
function rd1_mflag(c,t,D){const x=58,y=-185;c.lineJoin='round';
  if(!D){const n=7,L=26,H=13;c.beginPath();for(let i=0;i<=n;i++){const u=i/n;c.lineTo(x+u*L,y+Math.sin(t*5.5-u*4)*2.6*u+u*H*.45)}for(let i=n;i>=0;i--){const u=i/n;c.lineTo(x+u*L*.98,y+H-u*H*.5+Math.sin(t*5.5-u*4+.5)*2.6*u)}c.closePath();rd1_fo(c,'#c8443a',1.5);
    c.beginPath();for(let i=0;i<=n;i++){const u=i/n;c.lineTo(x+u*L*.9,y+H*.5+u*H*.0+Math.sin(t*5.5-u*4+.25)*2.6*u)}rd1_s(c,'#f1e4c4',2.2)}
  else{const n=6,L=22,H=12;c.beginPath();for(let i=0;i<=n;i++){const u=i/n;c.lineTo(x+u*L,y+Math.sin(t*3.5-u*3)*2*u)}c.lineTo(x+L-2,y+H*.6+Math.sin(t*3.5)*2);c.lineTo(x+L*.7,y+H*.4+Math.sin(t*3.5-1)*2);c.lineTo(x+L*.6,y+H+Math.sin(t*3.5-1.4)*2);c.lineTo(x+L*.35,y+H*.6);c.lineTo(x+L*.22,y+H+1);c.lineTo(x,y+H);c.closePath();rd1_fo(c,'#1a1418',1.4);
    c.fillStyle='rgba(120,10,14,.6)';ell(c,x+6,y+5,2.6,2);c.fill()}}

SCENE_ART.mesa={box:[-360,-340,360,150],foot:[320,135],nest:[36,-115],
  draw(c,D,R){rd1_mesa(c,!!D,R||Math.random)},
  live(c,t,D,q){q=q||{};rd1_mflag(c,t,!!D);rd1_marksman(c,t,!!D,q)},
  muzzle(q){const g=rd1_pose(q||{}),N=SCENE_ART.mesa.nest,u=rd1_GUNF+.6-g.back,c=Math.cos(g.ga),s=Math.sin(g.ga);return[N[0]+g.f*(g.ox+c*u+s*.4)*rd1_MS,N[1]+(g.oy+s*u-c*.4)*rd1_MS]}};

/* ---------- a Catmull-Rom line through points (open or closed), as a dense flat array ---------- */
function rd1_spl(P,n,closed){const out=[],m=P.length>>1;const g=i=>{if(closed)i=(i%m+m)%m;else i=Math.max(0,Math.min(m-1,i));return[P[2*i],P[2*i+1]]};
  const segs=closed?m:m-1;for(let i=0;i<segs;i++){const p0=g(i-1),p1=g(i),p2=g(i+1),p3=g(i+2);for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;
    const f=(a,b,c2,d)=>.5*(2*b+(-a+c2)*t+(2*a-5*b+4*c2-d)*t2+(-a+3*b-3*c2+d)*t3);out.push(f(p0[0],p1[0],p2[0],p3[0]),f(p0[1],p1[1],p2[1],p3[1]))}}
  if(!closed){const e=g(m-1);out.push(e[0],e[1])}return out}

/* =========================================================================================
   THE BUTTE: a tall hoodoo with a balanced cap and a vulture's nest
   ========================================================================================= */
const rd1_BUTTE={lean:7,prof:[[0,62],[16,49],[34,41],[52,45],[72,37],[92,33],[110,38],[128,31],[146,27],[164,30],[182,23],[198,18],[206,17]],cap:[206,232,44,.06],talus:[96,26],
  bands:[0,16,34,52,72,92,110,128,146,164,182,198,206]};
const rd1_VN=[2,-234];
function rd1_butte(c,D,R){const T=rd1_th(D);c.lineJoin='round';c.lineCap='round';
  c.fillStyle=D?'rgba(30,10,14,.18)':'rgba(120,60,20,.13)';ell(c,16,14,96,32);c.fill();
  const wAt=rd1_hoodoo(c,0,0,rd1_BUTTE,D,R,1);
  /* pockets the wind has dug, a crack up the neck */
  for(const q of[[-.4,62,9,5],[.32,104,7,4.2],[-.3,142,6,3.6],[.42,36,6,3.8]]){const x=7*Math.sin(q[1]/206*Math.PI*.85)+q[0]*wAt(q[1]),y=-q[1],w=q[2],h=q[3];
    c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);rd1_f(c,D?'#3a1416':'#9a4e2c');c.beginPath();c.ellipse(x+w*.15,y-h*.2,w*.78,h*.62,0,0,TAU);rd1_f(c,D?'#220a0c':'#7a3820');
    c.beginPath();c.ellipse(x+w*.22,y-h*.3,w*.5,h*.36,0,0,TAU);rd1_f(c,D?'#14060a':'#5e2a18');
    c.beginPath();c.ellipse(x,y+h*.12,w,h*.8,0,.12*Math.PI,.88*Math.PI);rd1_s(c,D?'rgba(200,170,160,.4)':'rgba(255,232,195,.7)',1.5);c.beginPath();c.ellipse(x,y,w,h,0,Math.PI*1.05,Math.PI*1.95);rd1_s(c,'rgba(43,33,48,.5)',1.2)}
  c.beginPath();c.moveTo(6,-150);c.lineTo(3,-162);c.lineTo(7,-176);c.lineTo(4,-190);c.lineTo(6,-200);rd1_s(c,'rgba(43,33,48,.5)',1.4);
  /* what the bird leaves: white streaks down the cap and the neck (dead: blood) */
  for(const q of[[-28,-213,13,3],[-10,-209,20,3.6],[12,-211,9,2.6],[28,-215,15,3]]){c.beginPath();c.moveTo(q[0]-q[3],q[1]);c.quadraticCurveTo(q[0]-q[3]*.4,q[1]+q[2]*.6,q[0]-.3,q[1]+q[2]);c.quadraticCurveTo(q[0]+1.6,q[1]+q[2]*.9,q[0]+.8,q[1]+q[2]*.5);c.quadraticCurveTo(q[0]+q[3]*.8,q[1]+q[2]*.3,q[0]+q[3],q[1]);c.closePath();
    rd1_f(c,D?'rgba(130,10,14,.85)':'rgba(250,248,240,.85)');rd1_dots(c,[[q[0]-.3,q[1]+q[2]+1.2,1]],D?'rgba(130,10,14,.85)':'rgba(250,248,240,.85)')}
  if(D){drip(c,-14,-170,8,1.3);drip(c,26,-186,6,1.2)}
  /* the nest: a wide ring of sticks on the cap (dead: bones and a skull among them) */
  {const x=rd1_VN[0],y=rd1_VN[1]+2;c.fillStyle='rgba(40,20,10,.35)';ell(c,x+2,y+2,24,8);c.fill();
    ell(c,x,y,22,7.5);rd1_fo(c,D?'#3a2e2a':'#7a5a3a',2);ell(c,x,y-1.5,14,4.4);rd1_f(c,D?'#1e1618':'#4a3424');
    c.beginPath();for(let i=0;i<34;i++){const a=R()*TAU,r=13+R()*9,xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r*.36,b=a+Math.PI/2+(R()-.5)*.9,L=5+R()*6;c.moveTo(xx-Math.cos(b)*L,yy-Math.sin(b)*L*.4);c.lineTo(xx+Math.cos(b)*L,yy+Math.sin(b)*L*.4)}
    rd1_s(c,OUT,2.4);rd1_s(c,D?'#5a4a40':'#a37a4c',1.3);
    c.beginPath();for(let i=0;i<14;i++){const a=R()*TAU,r=16+R()*8,xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r*.36;c.moveTo(xx,yy);c.lineTo(xx+(R()-.5)*10,yy+(R()-.3)*4)}rd1_s(c,D?'#7a6a5a':'#c9a06a',1);
    if(D){c.save();c.translate(x+12,y-1);c.rotate(.3);c.beginPath();c.moveTo(-6,0);c.lineTo(6,0);rd1_s(c,OUT,3.6);rd1_s(c,'#e6dfc8',2);c.restore();drawSkull(c,x-14,y-2,.42)}
    else{c.beginPath();c.moveTo(x+14,y-1);c.quadraticCurveTo(x+20,y-3,x+24,y+1);rd1_s(c,'#3a2e2a',1.6);rd1_dots(c,[[x+8,y+1.5,2.2,1.6]],'#f1ead8')}}
  /* the foot: drifts and tufts */
  rd1_drift(c,-58,22,34,7,T,0);rd1_drift(c,52,26,30,6,T,1);
  for(const q of[[-84,18],[70,8],[-20,30],[94,24]])rd1_tuft(c,q[0],q[1],.8,D?'#4a3c34':'#a69a52',D?'#6a5a4a':'#c9b96a');
  if(D){drawSkull(c,30,30,.5);c.fillStyle='rgba(110,8,12,.45)';ell(c,-10,26,20,5);c.fill()}else rd1_saguaro(c,-76,26,.55,D,1)}

/* the vulture on its nest: shifts its weight, looks about, now and then opens its wings (dead: a carrion bird's bones) */
function rd1_vulture(c,t,D,x,y){const cyc=(t+3)%12,sp=rd1_sm((cyc-8)/.6)*(1-rd1_sm((cyc-10.4)/.6)),fl=sp*Math.sin((cyc-8)*4.2);
  const sw=Math.sin(t*.8)*1.1+(rd1_sm(((t*.7)%5-3.8)/.3)-rd1_sm(((t*.7)%5-4.5)/.3))*1.6,hl=clamp(Math.sin(t*.37+1)*3,-1,1),bob=Math.abs(Math.sin(t*1.3))*.6;
  const C=D?{b:'#1e1a1c',w:'#2a2226',wl:'#4a4044',ruff:'#3a3034',head:'#e6dfc8',beak:'#b8b09a'}:{b:'#4a3a32',w:'#3a2e2a',wl:'#7a6450',ruff:'#efe6d6',head:'#d98a7a',beak:'#ece0bc'};
  c.save();c.translate(x+sw*.4,y);c.scale(1.45,1.45);c.lineJoin='round';c.lineCap='round';
  /* the wings open: broad, fingered */
  if(sp>.02){for(const s of[-1,1]){const W=10+34*sp,up=-12-20*sp-fl*8;c.beginPath();c.moveTo(s*4,-13);c.quadraticCurveTo(s*(W*.45),up-6,s*W,up+2);
      for(let k=0;k<5;k++){const fx=s*(W-k*3.4),fy=up+4+k*3.2;c.lineTo(fx+s*3,fy+3);c.lineTo(fx-s*.5,fy+1.4)}c.quadraticCurveTo(s*(W*.4),-4,s*4,-6);c.closePath();
      if(D){rd1_s(c,OUT,1);c.globalAlpha=.85;rd1_f(c,C.w);c.globalAlpha=1;c.beginPath();c.moveTo(s*4,-12);c.lineTo(s*W*.5,up-1);c.lineTo(s*W,up+2);rd1_s(c,OUT,3);rd1_s(c,'#e6dfc8',1.5)}
      else{rd1_fo(c,C.w,1.6);c.beginPath();c.moveTo(s*6,-11);c.quadraticCurveTo(s*W*.45,up-3,s*(W-6),up+4);rd1_s(c,C.wl,2.2)}}}
  /* tail */
  c.beginPath();c.moveTo(-5,-6);c.lineTo(-13,-1);c.lineTo(-11,1.6);c.lineTo(-2,-3);c.closePath();rd1_fo(c,D?'#e6dfc8':C.w,1.3);
  /* feet */
  c.beginPath();c.moveTo(-2,-4);c.lineTo(-3,0);c.moveTo(3,-4);c.lineTo(4,0);rd1_s(c,OUT,2.4);rd1_s(c,D?'#b8b09a':'#9a8c80',1.2);
  if(D){/* ribs and spine */c.beginPath();c.ellipse(0,-11-bob,8,7,-.2,0,TAU);rd1_s(c,OUT,1.6);c.beginPath();for(let k=0;k<4;k++){c.moveTo(-6+k*3,-16-bob);c.quadraticCurveTo(-7+k*3.6,-10-bob,-4+k*3,-5-bob)}rd1_s(c,OUT,2.6);rd1_s(c,'#e6dfc8',1.2);
    c.beginPath();c.moveTo(-8,-15-bob);c.quadraticCurveTo(0,-20-bob,6,-15-bob);rd1_s(c,OUT,3);rd1_s(c,'#e6dfc8',1.6);
    if(sp<.5){c.beginPath();c.moveTo(5,-16-bob);c.lineTo(-6,-14-bob);c.lineTo(-11,-6);rd1_s(c,OUT,3);rd1_s(c,'#d8cfb6',1.4);c.beginPath();c.moveTo(-4,-14);c.lineTo(-8,-6);c.lineTo(-5,-7);c.lineTo(-9,-1);rd1_s(c,'#2a2226',1.6)}}
  else{/* the body, hunched */c.beginPath();c.moveTo(-9,-6);c.quadraticCurveTo(-11,-18-bob,-1,-21-bob);c.quadraticCurveTo(9,-20-bob,8,-10);c.quadraticCurveTo(6,-3,-2,-3);c.closePath();rd1_fo(c,C.b,1.7);
    if(sp<.5){c.beginPath();c.moveTo(-10,-8);c.quadraticCurveTo(-9,-19-bob,0,-19-bob);c.quadraticCurveTo(6,-14,3,-6);c.quadraticCurveTo(-4,-2,-10,-8);c.closePath();rd1_fo(c,C.w,1.4);
      c.beginPath();for(let k=0;k<4;k++){c.moveTo(-8+k*2.6,-9+k*.6);c.lineTo(-6+k*2.6,-5+k*.3)}rd1_s(c,C.wl,1.1);c.beginPath();c.moveTo(-7,-16-bob);c.quadraticCurveTo(-2,-18-bob,2,-15-bob);rd1_s(c,C.wl,1.2)}}
  /* the ruff, the bare neck, the head turning */
  const nx=hl*3.4,ny=-24-bob-sp*2;
  if(!D){ell(c,1,-20-bob,6.6,3.6);rd1_fo(c,C.ruff,1.4);rd1_dots(c,[[-1,-21-bob,2.4,1.2]],'#fffaf0')}
  c.beginPath();c.moveTo(1,-20-bob);c.quadraticCurveTo(1+nx*.2,ny+2,nx,ny);rd1_s(c,OUT,D?2.6:3.8);rd1_s(c,D?'#e6dfc8':C.head,D?1.2:2.2);
  if(D){rd1_dots(c,[[nx*.3+1,-21-bob,.9],[nx*.6+.5,ny+3,.9]],'#e6dfc8')}
  {const d=hl>=0?1:-1;ell(c,nx,ny-1,3.4,3);rd1_fo(c,C.head,1.4);c.beginPath();c.moveTo(nx+d*2.4,ny-2.2);c.quadraticCurveTo(nx+d*7,ny-2.4,nx+d*6.6,ny+1.4);c.lineTo(nx+d*5.6,ny+.6);c.lineTo(nx+d*2.6,ny+.6);c.closePath();rd1_fo(c,C.beak,1.1);
    rd1_dots(c,[[nx+d*6.4,ny+.8,.7]],'#2b2130');
    if(D){c.fillStyle='#120a0e';ell(c,nx+d*.6,ny-1.4,1.2,1.2);c.fill();zeye(c,nx+d*.7,ny-1.4,.6)}else rd1_dots(c,[[nx+d*.8,ny-1.6,.8]],'#2b2130')}
  c.restore()}

SCENE_ART.butte={box:[-120,-280,120,70],foot:[95,45],
  draw(c,D,R){rd1_butte(c,!!D,R||Math.random)},
  live(c,t,D){rd1_vulture(c,t,!!D,rd1_VN[0],rd1_VN[1])}};

/* =========================================================================================
   THE ARCH: a sandstone arch, drawn as its front face pushed back (the top and the lit inner wall show)
   ========================================================================================= */
function rd1_archShape(){const out=rd1_spl([-158,2,-157,-30,-151,-62,-148,-94,-138,-120,-116,-146,-84,-164,-44,-175,-4,-179,34,-175,64,-164,88,-145,101,-120,107,-92,112,-62,120,-30,130,2],6,false);
  const inn=rd1_spl([78,2,74,-26,67,-54,58,-80,42,-104,18,-121,-10,-127,-38,-122,-60,-105,-74,-82,-81,-54,-86,-26,-92,2],6,false);
  const P=out.concat(inn);for(let i=2;i<P.length-2;i+=2){if(P[i+1]>1)continue;const x=P[i],y=P[i+1],k=Math.sin(x*.09+y*.05)*1.6+Math.sin(x*.21-y*.13)*.9;P[i]+=k*.6;P[i+1]+=k*.5}return P}
function rd1_arch(c,D,R){const T=rd1_th(D),P=rd1_archShape(),n=P.length>>1,dx=-8,dy=-15;c.lineJoin='round';c.lineCap='round';
  const Cl=D?{top:'#9a7a70',lit:'#8a5a50',mid:'#6a3a36',dark:'#4a2224'}:{top:'#f1c98e',lit:'#e2a86c',mid:'#cd8752',dark:'#9e5a36'};
  /* the shadow on the sand, and the shade under the span */
  c.fillStyle=D?'rgba(30,10,14,.2)':'rgba(120,60,20,.15)';ell(c,14,10,156,40);c.fill();
  c.fillStyle=D?'rgba(20,4,8,.25)':'rgba(130,70,30,.2)';ell(c,0,-6,70,14);c.fill();ell(c,8,-2,54,9);c.fill();
  /* the pushed-back sides: outline first, then each strip shaded by where it faces */
  const quad=i=>{const j=(i+1)%n,x0=P[2*i],y0=P[2*i+1],x1=P[2*j],y1=P[2*j+1];rd1_poly(c,[x0,y0,x1,y1,x1+dx,y1+dy,x0+dx,y0+dy])};
  for(let i=0;i<n;i++){quad(i);c.strokeStyle=OUT;c.lineWidth=4.4;c.stroke()}
  for(let i=0;i<n;i++){const j=(i+1)%n,ex=P[2*j]-P[2*i],ey=P[2*j+1]-P[2*i+1],L=Math.hypot(ex,ey)||1,nx=ey/L,ny=-ex/L,b=-.55*nx-.85*ny;
    quad(i);c.fillStyle=b>.55?Cl.top:b>.1?Cl.lit:b>-.3?Cl.mid:Cl.dark;c.fill();c.strokeStyle=c.fillStyle;c.lineWidth=1;c.stroke()}
  /* the top: streaks of light */
  {const top=[];for(let i=0;i<n;i++){const j=(i+1)%n,ex=P[2*j]-P[2*i],ey=P[2*j+1]-P[2*i+1];if(ey/Math.hypot(ex,ey)<.3&&ex>0&&P[2*i+1]<-120)top.push(P[2*i]+dx*.5,P[2*i+1]+dy*.5)}
    if(top.length>4){rd1_pl(c,top);rd1_s(c,D?'rgba(220,200,190,.3)':'rgba(255,248,220,.55)',3)}}
  /* the front face */
  rd1_poly(c,P);rd1_f(c,Cl.mid);c.save();c.clip();
  const bands=[[-210,-182,D?'#7e4a40':'#dea06a'],[-182,-166,D?'#5e2a2a':'#c47a48'],[-166,-140,D?'#86685e':'#e8b47e'],[-140,-118,D?'#6a3432':'#cf8a54'],[-118,-96,D?'#7a4a42':'#dc9c64'],[-96,-72,D?'#5a2628':'#be7044'],
    [-72,-50,D?'#8a6a60':'#e3aa72'],[-50,-28,D?'#64302e':'#c97e4c'],[-28,4,D?'#5a2a2a':'#b8693f']];
  for(const b of bands){c.beginPath();c.moveTo(-170,b[0]);for(let x=-170;x<=170;x+=10)c.lineTo(x,b[0]+Math.sin(x*.03+b[0])*2);for(let x=170;x>=-170;x-=10)c.lineTo(x,b[1]+Math.sin(x*.03+b[1])*2);c.closePath();rd1_f(c,b[2])}
  for(const b of bands.slice(1)){let x=-165;while(x<165){const L=20+R()*60,y=b[0];c.beginPath();for(let xx=x;xx<=x+L;xx+=8)c.lineTo(xx,y+Math.sin(xx*.03+y)*2-.6);rd1_s(c,D?'rgba(220,200,190,.3)':'rgba(255,240,205,.55)',1.4);
      c.beginPath();for(let xx=x;xx<=x+L;xx+=8)c.lineTo(xx,y+Math.sin(xx*.03+y)*2+2);rd1_s(c,D?'rgba(15,0,5,.3)':'rgba(100,35,20,.28)',1.8);x+=L+10+R()*30}}
  /* cross-bedding: sets of slanting lines inside the bands */
  for(let k=0;k<10;k++){const x0=-150+R()*290,y0=-190+R()*180,sl=(R()<.5?-1:1)*(.3+R()*.3);c.beginPath();for(let j=0;j<5;j++){const yy=y0+j*3.2;c.moveTo(x0,yy);c.quadraticCurveTo(x0+10,yy+sl*8,x0+22,yy+sl*14)}rd1_s(c,D?'rgba(20,4,8,.3)':'rgba(120,55,25,.28)',1)}
  /* light and shade: lit on the upper left, shaded on the right leg, dark round the opening and at the ground */
  c.fillStyle=D?'rgba(220,190,180,.12)':'rgba(255,240,205,.22)';c.beginPath();c.moveTo(-160,-210);c.lineTo(-20,-210);c.lineTo(-110,10);c.lineTo(-160,10);c.closePath();c.fill();
  c.fillStyle=D?'rgba(20,0,6,.26)':'rgba(110,40,20,.22)';c.beginPath();c.moveTo(90,-200);c.lineTo(160,-200);c.lineTo(160,10);c.lineTo(80,10);c.closePath();c.fill();
  const inn=[];for(let i=0;i<P.length;i+=2)if(P[i+1]<1&&P[i]>-93&&P[i]<79&&P[i+1]>-130&&Math.hypot(P[i],(P[i+1]+10)*1.05)<128)inn.push(P[i],P[i+1]);
  rd1_pl(c,inn);rd1_s(c,D?'rgba(10,0,4,.35)':'rgba(90,30,15,.3)',16);rd1_pl(c,inn);rd1_s(c,D?'rgba(10,0,4,.3)':'rgba(90,30,15,.25)',7);
  c.fillStyle=D?'rgba(10,0,4,.3)':'rgba(90,30,15,.22)';c.fillRect(-170,-12,340,20);
  rd1_poly(c,P);rd1_s(c,D?'rgba(10,0,4,.16)':'rgba(90,30,15,.14)',18);rd1_poly(c,P);rd1_s(c,D?'rgba(10,0,4,.14)':'rgba(90,30,15,.12)',8);
  /* streaks of varnish (dead: blood) from the top of the span */
  for(let i=0;i<16;i++){const x=-130+R()*250,y0=-200+Math.abs(x)*.2+R()*10,len=20+R()*50,w=1.5+R()*3;c.beginPath();c.moveTo(x-w,y0);c.lineTo(x+w,y0);c.lineTo(x+.4,y0+len);c.lineTo(x-.4,y0+len);c.closePath();rd1_f(c,D?'rgba(120,8,12,.35)':'rgba(80,30,20,.14)')}
  if(D)for(const q of[[-40,-196,30],[22,-196,22],[-104,-170,40],[96,-168,26]])drip(c,q[0],q[1],q[2],1.6);
  /* cracks and wind-holes */
  for(let i=0;i<14;i++){let x=-150+R()*290,y=-195+R()*190;const L=[x,y];for(let k=0;k<4;k++){x+=(R()-.5)*8;y+=5+R()*8;L.push(x,y)}rd1_pl(c,L);rd1_s(c,D?'rgba(15,0,5,.5)':'rgba(80,30,20,.45)',1.1)}
  for(const q of[[-122,-100,11,7],[96,-66,8,6],[-112,-34,7,4.5]]){c.beginPath();c.ellipse(q[0],q[1],q[2],q[3],0,0,TAU);rd1_f(c,D?'#3a1416':'#9a4e2c');c.beginPath();c.ellipse(q[0]+q[2]*.15,q[1]-q[3]*.2,q[2]*.78,q[3]*.62,0,0,TAU);rd1_f(c,D?'#220a0c':'#7a3820');
    c.beginPath();c.ellipse(q[0]+q[2]*.22,q[1]-q[3]*.3,q[2]*.5,q[3]*.36,0,0,TAU);rd1_f(c,D?'#14060a':'#5e2a18');
    c.beginPath();c.ellipse(q[0],q[1]+q[3]*.12,q[2],q[3]*.8,0,.12*Math.PI,.88*Math.PI);rd1_s(c,D?'rgba(200,170,160,.4)':'rgba(255,232,195,.7)',1.6);
    c.beginPath();c.ellipse(q[0],q[1],q[2],q[3],0,Math.PI*1.05,Math.PI*1.95);rd1_s(c,'rgba(43,33,48,.5)',1.3)}
  if(D){for(let i=0;i<22;i++){const x=-145+R()*280,y=-190+R()*180;c.save();c.translate(x,y);c.rotate((R()-.5)*1.4);if(R()<.2)drawSkull(c,0,0,.3);else{c.beginPath();c.moveTo(-4,0);c.lineTo(4,0);rd1_s(c,'rgba(43,33,48,.7)',3);rd1_s(c,'#e6dfc8',1.6)}c.restore()}}
  c.restore();
  rd1_poly(c,P);rd1_s(c,OUT,3);
  /* the edge of the top catches the light */
  {const L=[];for(let i=0;i<P.length;i+=2)if(P[i+1]<-140&&P[i]>-120&&P[i]<80&&i<P.length/2)L.push(P[i],P[i+1]+2.4);rd1_pl(c,L);rd1_s(c,D?'rgba(220,200,190,.4)':'rgba(255,245,215,.7)',2)}
  /* on top: a little brush and stones */
  rd1_brush(c,-70,-176,.45,D,R);rd1_pebs(c,[[16,-186,2],[30,-184,1.4],[-30,-186,1.6]],D?'#7a5a52':'#d0905a',D?'#94766c':'#eab47a');
  /* the sand piled against the legs, inside and out */
  const C={b:D?'#7a5a52':'#d0905a',l:D?'#94766c':'#eab47a',d:D?'#56363a':'#a5623a'};
  rd1_mound(c,-120,8,42,17,T,R);rd1_mound(c,104,8,40,15,T,R);rd1_mound(c,-14,10,64,8,T,R);
  for(const q of[[-150,12,13,11,0],[-100,14,10,8,1],[-128,16,7,5,0],[-158,18,6,5,1],[86,14,12,9,1],[128,13,9,7,0],[108,18,6,4,0],[-40,12,6,4,1]])rd1_boulder(c,q[0],q[1],q[2],q[3],q[4]?{b:D?'#6a3a36':'#c27a4a',l:D?'#86524a':'#dd9d66',d:D?'#4a2224':'#94522f'}:{b:D?'#7a5a52':'#d0905a',l:D?'#94766c':'#eab47a',d:D?'#56363a':'#a5623a'},R,1.5);
  rd1_drift(c,-118,22,22,5,T,1);rd1_drift(c,110,22,18,5,T,0);
  rd1_boulder(c,-130,22,14,11,C,R,2);rd1_boulder(c,118,26,10,8,C,R,1.8);rd1_boulder(c,-10,8,7,5,C,R,1.5);rd1_boulder(c,156,14,6,5,C,R,1.4);
  for(const q of[[-96,16],[84,18],[30,14],[-150,24]])rd1_tuft(c,q[0],q[1],.8,D?'#4a3c34':'#a69a52',D?'#6a5a4a':'#c9b96a');
  {const L=[];for(let i=0;i<22;i++)L.push([-160+R()*320,6+R()*26,.8+R()*1.4]);rd1_pebs(c,L,C.b,C.l)}
  if(D){drawSkull(c,-40,14,.5);drawSkull(c,94,20,.45);c.fillStyle='rgba(110,8,12,.45)';ell(c,0,4,26,5);c.fill()}
  else{rd1_saguaro(c,-150,26,.6,D,2);rd1_pear(c,140,30,.55,D)}}
/* the dead arch: a cage hangs from the span on two chains and turns a little */
function rd1_archLive(c,t,D){if(!D)return;const sw=Math.sin(t*.9)*.08,x=-8,y=-126;
  c.save();c.translate(x,y);c.rotate(sw);c.lineCap='round';
  c.beginPath();c.moveTo(-8,-1);c.lineTo(-6,40);c.moveTo(8,-1);c.lineTo(6,40);c.strokeStyle='#5a5560';c.lineWidth=1.6;c.setLineDash([2.4,1.6]);c.stroke();c.setLineDash([]);
  c.beginPath();c.moveTo(-12,40);c.lineTo(12,40);c.lineTo(13,74);c.lineTo(-13,74);c.closePath();rd1_s(c,OUT,3.2);
  drawSkull(c,0,52,.5);rr(c,-4,57,8,10,2);rd1_fo(c,'#2e2a30',1);line(c,-2,67,-3,73,'#e6dfc8',1.4);line(c,2,67,3,73,'#e6dfc8',1.4);zeye(c,-1.8,51.5,.55);
  c.beginPath();for(const xx of[-12,-6,0,6,12]){c.moveTo(xx,40);c.lineTo(xx*1.08,74)}c.moveTo(-12.5,57);c.lineTo(12.5,57);rd1_s(c,'#6a6470',1.5);
  c.beginPath();c.moveTo(-13,74);c.quadraticCurveTo(0,79,13,74);rd1_s(c,OUT,3);rd1_s(c,'#6a6470',1.5);
  drip(c,4,76,4+Math.sin(t*2)*1.2,1.1);c.restore()}

SCENE_ART.arch={box:[-170,-200,170,60],foot:[150,50],
  draw(c,D,R){rd1_arch(c,!!D,R||Math.random)},
  live(c,t,D){rd1_archLive(c,t,!!D)}};

/* a tapered tube along a cubic curve: {P: outline, L/R: the two sides, C: centre} */
function rd1_taper(P0,P1,P2,P3,w0,w1,n){const L=[],Rr=[],C=[];
  for(let i=0;i<=n;i++){const t=i/n,u=1-t,x=u*u*u*P0[0]+3*u*u*t*P1[0]+3*u*t*t*P2[0]+t*t*t*P3[0],y=u*u*u*P0[1]+3*u*u*t*P1[1]+3*u*t*t*P2[1]+t*t*t*P3[1];
    const dx=3*u*u*(P1[0]-P0[0])+6*u*t*(P2[0]-P1[0])+3*t*t*(P3[0]-P2[0]),dy=3*u*u*(P1[1]-P0[1])+6*u*t*(P2[1]-P1[1])+3*t*t*(P3[1]-P2[1]),d=Math.hypot(dx,dy)||1,
      w=(w0+(w1-w0)*Math.pow(t,.8))/2;L.push(x-dy/d*w,y+dx/d*w);Rr.push(x+dy/d*w,y-dx/d*w);C.push(x,y)}
  const P=L.slice();for(let i=Rr.length-2;i>=0;i-=2)P.push(Rr[i],Rr[i+1]);return{P,L,R:Rr,C}}
/* a soft-edged fill (blurred through a far-off shadow), for things that melt into the sand */
function rd1_soft(c,path,col,blur){const m=c.getTransform(),O=4000;c.save();c.shadowColor=col;c.shadowBlur=blur*Math.hypot(m.a,m.b);c.shadowOffsetX=O*m.a;c.shadowOffsetY=O*m.b;
  c.translate(-O,0);path();c.fillStyle=col;c.fill();c.restore()}

/* =========================================================================================
   THE SKELETON: the bones of a giant sand beast, half buried
   ========================================================================================= */
const rd1_RIBS=[[-112,126],[-82,140],[-52,138],[-22,128],[8,114],[38,98],[66,80],[92,62],[116,44]];
function rd1_rib(i){const q=rd1_RIBS[i],x=q[0],h=q[1],y0=-2+x*.02;return rd1_taper([x,y0],[x-.1*h,y0-.8*h],[x+.27*h,y0-1.1*h],[x+.44*h,y0-.7*h],9.5*Math.min(1,h/110)+3,2.4,22)}
function rd1_bone(c,T,B,hiW){rd1_poly(c,T.P);rd1_f(c,B.b);c.save();c.clip();rd1_pl(c,T.L);rd1_s(c,B.d,hiW*1.1);rd1_pl(c,T.R);rd1_s(c,B.l,hiW*.55);c.restore();rd1_poly(c,T.P);rd1_s(c,OUT,2.2)}
function rd1_skel(c,D,R){const T=rd1_th(D),B=D?{b:'#d6cab0',l:'#f0e8d4',d:'#a49678',k:'#7a6c56'}:{b:'#ece2c8',l:'#fffaee',d:'#c6b692',k:'#a8987a'};c.lineJoin='round';c.lineCap='round';
  /* the long drift over where the body lies */
  c.fillStyle=D?'rgba(30,10,14,.16)':'rgba(120,60,20,.12)';ell(c,20,14,200,44);c.fill();
  const mound=()=>{c.beginPath();c.moveTo(-170,10);c.bezierCurveTo(-150,-26,-40,-30,60,-20);c.bezierCurveTo(140,-14,204,-12,218,6);c.bezierCurveTo(196,30,60,34,-40,30);c.bezierCurveTo(-120,28,-170,24,-170,10);c.closePath()};
  rd1_soft(c,mound,T.blot[2],10);mound();c.fillStyle=T.blot[0];c.globalAlpha=.55;c.fill();c.globalAlpha=1;
  c.beginPath();c.moveTo(-150,-2);c.bezierCurveTo(-120,-22,-30,-24,60,-16);c.bezierCurveTo(130,-10,190,-8,214,0);c.bezierCurveTo(150,-2,60,-6,-150,-2);c.closePath();c.fillStyle=T.blot[3];c.globalAlpha=.7;c.fill();c.globalAlpha=1;
  c.beginPath();for(let i=0;i<16;i++){const x=-140+i*22+R()*8,y=10+R()*12;c.moveTo(x-12,y);c.quadraticCurveTo(x,y-3,x+12,y)}rd1_s(c,D?'rgba(40,20,22,.25)':'rgba(170,110,50,.3)',1.1);
  if(D){c.fillStyle='rgba(110,8,12,.45)';ell(c,-20,14,70,10);c.fill();ell(c,120,12,40,7);c.fill();c.fillStyle='rgba(70,4,8,.4)';ell(c,-40,16,34,5);c.fill()}
  /* the far horn, behind everything */
  {const H=rd1_taper([-136,-60],[-130,-92],[-104,-112],[-84,-104],10,2.2,16);rd1_poly(c,H.P);rd1_fo(c,D?'#9a8c70':'#bfae88',2)}
  /* the backbone: knobs half sunk in the sand */
  for(let x=-120;x<=214;x+=13){const s=Math.max(.35,1-(x+120)/420),y=-2+x*.02;
    rd1_poly(c,[x-2*s,y-6*s,x+5*s,y-15*s,x+7*s,y-13*s,x+4*s,y-5*s]);rd1_fo(c,B.d,1.4);ell(c,x,y-3*s,7*s,5*s);rd1_fo(c,B.b,1.6);ell(c,x-1.6*s,y-5*s,3*s,1.6*s);rd1_f(c,B.l)}
  /* the ribs, tail end first */
  for(let i=rd1_RIBS.length-1;i>=0;i--){const T2=rd1_rib(i);rd1_bone(c,T2,B,5);
    const C=T2.C,k=Math.floor(C.length*.3/2)*2;c.beginPath();c.moveTo(C[k]+1,C[k+1]);c.lineTo(C[k]+4,C[k+1]+3);c.lineTo(C[k]+2,C[k+1]+7);rd1_s(c,B.k,1);
    if(i%3===1){const m=Math.floor(C.length*.62/2)*2;c.beginPath();c.moveTo(C[m]-3,C[m+1]-2);c.lineTo(C[m]+2,C[m+1]+2);rd1_s(c,OUT,1.4)}
    if(D&&i%2===0){const m=Math.floor(C.length*.2/2)*2;c.beginPath();c.moveTo(C[m]-5,C[m+1]);c.quadraticCurveTo(C[m],C[m+1]-6,C[m]+5,C[m+1]+2);c.lineTo(C[m]+2,C[m+1]+6);c.closePath();rd1_fo(c,'#8e1b1f',1.2);drip(c,C[m]+1,C[m+1]+5,6,1.2)}
    /* sand heaped against its foot */
    const x=rd1_RIBS[i][0];rd1_drift(c,x-4,4+x*.02,16+rd1_RIBS[i][1]*.05,5,T,i&1)}
  /* the tail, dwindling into the sand */
  for(let k=0;k<6;k++){const x=150+k*13,s=.6-k*.07,y=4+k*1.2;ell(c,x,y,7*s+2,4*s+1.4);rd1_fo(c,B.b,1.3);ell(c,x-1,y-1.4,3*s+1,1.2);rd1_f(c,B.l)}
  rd1_drift(c,200,10,22,5,T,1);
  /* other bones: a broken rib and a great leg bone in front */
  {const T3=rd1_taper([-60,30],[-30,22],[10,24],[34,34],6,3,12);rd1_bone(c,T3,B,3);c.beginPath();c.moveTo(34,34);c.lineTo(38,30);c.lineTo(36,36);rd1_s(c,OUT,1.4)}
  {c.save();c.translate(130,34);c.rotate(-.12);rr(c,-26,-4,52,8,4);rd1_fo(c,B.b,2);for(const s of[-1,1]){ell(c,s*26,-3,6,5);rd1_fo(c,B.b,1.8);ell(c,s*26,4,5,4);rd1_fo(c,B.b,1.8)}
    c.beginPath();c.moveTo(-20,-2);c.lineTo(20,-2);rd1_s(c,B.l,1.6);c.restore();rd1_drift(c,150,40,20,5,T,0)}
  /* the skull: long, horned, lying on its side */
  rd1_skull(c,D,B,R);
  /* the drifts round it, tufts, stones */
  rd1_drift(c,-196,14,30,7,T,0);rd1_drift(c,-120,24,30,6,T,1);rd1_drift(c,60,28,40,6,T,0);rd1_drift(c,-10,30,26,5,T,1);
  for(const q of[[-210,24],[-80,34],[96,30],[186,22],[-150,30],[20,36]])rd1_tuft(c,q[0],q[1],.85,D?'#4a3c34':'#a69a52',D?'#6a5a4a':'#c9b96a');
  {const L=[];for(let i=0;i<20;i++)L.push([-200+R()*410,14+R()*28,.8+R()*1.5]);rd1_pebs(c,L,D?'#7a5a52':'#d0905a',D?'#94766c':'#eab47a')}
  if(D){drawSkull(c,-90,40,.5);drawSkull(c,70,44,.45)}else{rd1_brush(c,-96,40,.5,D,R);rd1_saguaro(c,196,30,.5,D,1)}}
const rd1_EYE=[-150,-40];
function rd1_skull(c,D,B,R){c.lineJoin='round';
  /* the lower jaw, mostly buried */
  c.beginPath();c.moveTo(-132,-6);c.quadraticCurveTo(-170,-2,-216,-10);c.lineTo(-218,-4);c.quadraticCurveTo(-170,6,-130,4);c.closePath();rd1_fo(c,B.d,2);
  for(let k=0;k<8;k++){const x=-206+k*9;rd1_poly(c,[x-2.4,-8,x,-15,x+2.4,-8]);rd1_fo(c,B.l,1)}
  /* the head */
  const S=[-112,-30,-114,-50,-126,-64,-146,-66,-166,-58,-196,-42,-220,-30,-226,-22,-222,-16,-200,-16,-160,-12,-128,-8,-114,-16];
  rd1_round(c,S,.32);rd1_f(c,B.b);c.save();c.clip();
  c.beginPath();c.ellipse(-150,-62,46,12,-.15,0,TAU);rd1_f(c,B.l);c.beginPath();c.moveTo(-228,-18);c.lineTo(-120,-10);c.lineTo(-110,-2);c.lineTo(-228,-4);c.closePath();rd1_f(c,B.d);
  c.beginPath();c.moveTo(-112,-60);c.lineTo(-104,-60);c.lineTo(-104,0);c.lineTo(-124,0);c.closePath();rd1_f(c,'rgba(120,100,70,.35)');c.restore();
  rd1_round(c,S,.32);rd1_s(c,OUT,2.6);
  /* teeth of the upper jaw */
  for(let k=0;k<9;k++){const x=-216+k*10,y=-16+k*.4;rd1_poly(c,[x-2.6,y-1,x+.6,y+7-Math.abs(k-4)*.3,x+2.8,y-1]);rd1_fo(c,B.l,1.1)}
  /* the eye, the nose, the hole behind the cheek */
  ell(c,rd1_EYE[0],rd1_EYE[1],11,9);rd1_fo(c,'#2b1e1c',2);ell(c,rd1_EYE[0]+2,rd1_EYE[1]+1,7,5.4);rd1_f(c,'#120a0c');
  c.beginPath();c.ellipse(rd1_EYE[0],rd1_EYE[1]-1,13,10,0,Math.PI*1.1,Math.PI*1.9);rd1_s(c,B.l,2.4);
  c.beginPath();c.moveTo(-214,-30);c.quadraticCurveTo(-204,-36,-194,-34);c.quadraticCurveTo(-202,-30,-214,-30);c.closePath();rd1_fo(c,'#2b1e1c',1.4);
  rd1_round(c,[-128,-50,-121,-53,-118,-42,-124,-38],.4);rd1_fo(c,'#4a3a30',1.3);
  c.beginPath();c.moveTo(-166,-26);c.quadraticCurveTo(-148,-22,-128,-26);rd1_s(c,B.k,2);
  c.beginPath();c.moveTo(-182,-50);c.lineTo(-176,-42);c.lineTo(-180,-34);c.moveTo(-136,-58);c.lineTo(-140,-50);c.moveTo(-200,-26);c.lineTo(-190,-22);rd1_s(c,B.k,1.1);
  /* the near horn: a great ridged sweep back over the neck */
  const H=rd1_taper([-134,-58],[-128,-104],[-86,-136],[-58,-118],16,3,22);rd1_poly(c,H.P);rd1_f(c,D?'#cbbf9f':'#e2d4ae');c.save();c.clip();rd1_pl(c,H.L);rd1_s(c,D?'#8a7c60':'#b4a27a',7);rd1_pl(c,H.R);rd1_s(c,B.l,3);
  for(let k=1;k<10;k++){const i=k*2*2,a=[H.L[i],H.L[i+1]],b=[H.R[i],H.R[i+1]];c.beginPath();c.moveTo(a[0],a[1]);c.quadraticCurveTo((a[0]+b[0])/2+2,(a[1]+b[1])/2+2,b[0],b[1]);rd1_s(c,D?'rgba(90,70,50,.55)':'rgba(140,115,80,.55)',1.2)}c.restore();
  rd1_poly(c,H.P);rd1_s(c,OUT,2.4);
  if(D){c.fillStyle='rgba(142,27,31,.75)';ell(c,-178,-40,8,5);c.fill();ell(c,-136,-20,6,4);c.fill();drip(c,-176,-36,8,1.4);drip(c,-200,-16,6,1.2);
    c.beginPath();c.moveTo(-126,-62);c.quadraticCurveTo(-118,-70,-112,-60);c.lineTo(-116,-52);c.closePath();rd1_fo(c,'#8e1b1f',1.2)}
  /* sand against the jaw */
  rd1_drift(c,-176,0,40,6,rd1_th(D),1)}
/* living: a lizard basking on the skull, doing push-ups; dead: crows on the ribs and a red eye */
function rd1_skelLive(c,t,D){
  if(!D){const x=-158,y=-60,pu=Math.max(0,Math.sin(t*5))*(Math.sin(t*.7)>.5?1:0),turn=Math.sin(t*.5)>0?1:-1;c.save();c.translate(x,y);c.lineCap='round';
    c.beginPath();c.moveTo(-6,0);c.quadraticCurveTo(-14,1,-18,-2);rd1_s(c,OUT,3);rd1_s(c,'#b8783c',1.4);
    c.beginPath();c.moveTo(-3,0);c.lineTo(-5,3);c.moveTo(3,-1-pu);c.lineTo(5,2);rd1_s(c,OUT,2.2);rd1_s(c,'#b8783c',1);
    ell(c,0,-1-pu*.7,6,2.3);rd1_fo(c,'#c98846',1.2);ell(c,6.5*turn*.8+1.5,-2.2-pu,3,2);rd1_fo(c,'#c98846',1.1);rd1_dots(c,[[7.5*turn*.8+1.5,-2.8-pu,.6]],'#2b2130');
    rd1_dots(c,[[-2,-1.8-pu*.7,.8],[1,-2-pu*.7,.7],[-4,-1.4,.7]],'#e9b06a');c.restore();return}
  /* the eye */
  const p=.65+.35*Math.sin(t*2.2);glow(c,rd1_EYE[0]+2,rd1_EYE[1]+1,18,'255,40,30',.55*p);rd1_dots(c,[[rd1_EYE[0]+2,rd1_EYE[1]+1,2.6*p+1]],'#ff3b2f');rd1_dots(c,[[rd1_EYE[0]+2.6,rd1_EYE[1]+.4,.9]],'#ffd9c9');
  /* crows */
  const perch=[];for(const i of[1,4]){const T2=rd1_rib(i),C=T2.C,m=Math.floor(C.length*.52/2)*2;perch.push([C[m],C[m+1]-3])}perch.push([-142,-68]);
  perch.forEach((q,i)=>{const ph=t*1.1+i*2.3,peck=Math.max(0,Math.sin(ph*3))*(Math.sin(ph*.5)>0?1:0),hop=Math.max(0,Math.sin(ph*.9))>.97?2:0,d=Math.sin(ph*.31)>0?1:-1,fl=Math.max(0,Math.sin(ph*.7))>.95?1:0;
    c.save();c.translate(q[0],q[1]-hop);c.scale(d,1);c.lineCap='round';
    c.beginPath();c.moveTo(-4,-3);c.lineTo(-10,-1);c.lineTo(-9,1);c.lineTo(-3,-1);c.closePath();rd1_fo(c,'#17131a',1);
    c.beginPath();c.moveTo(-1,-2);c.lineTo(-1.6,1);c.moveTo(1.4,-2);c.lineTo(1.6,1);rd1_s(c,'#3a3438',1);
    ell(c,0,-4,5.4,3.4);rd1_fo(c,'#1d181f',1.3);if(fl){c.beginPath();c.moveTo(-1,-6);c.lineTo(-6,-13);c.lineTo(2,-7);c.closePath();rd1_fo(c,'#2a2430',1)}
    const hx=4.4,hy=-6+peck*4;ell(c,hx,hy,2.6,2.3);rd1_fo(c,'#1d181f',1.2);c.beginPath();c.moveTo(hx+2,hy-1);c.lineTo(hx+5.6,hy+.6+peck);c.lineTo(hx+2,hy+1);c.closePath();rd1_fo(c,'#5a5560',.9);
    rd1_dots(c,[[hx+.8,hy-.6,.7]],'#ff3b2f');c.restore()})}
SCENE_ART.skeleton={box:[-230,-160,230,70],foot:[200,60],
  draw(c,D,R){rd1_skel(c,!!D,R||Math.random)},
  live(c,t,D){rd1_skelLive(c,t,!!D)}};

/* =========================================================================================
   THE CARAVAN CAMP
   ========================================================================================= */
/* a round striped pavilion: a wall, a conical roof with a scalloped valance, a finial; x,y = its centre on the ground.
   K = [wall, wall stripe, roof, roof stripe, trim]; open: the door's flaps are tied back and the inside shows (dead: black and torn) */
function rd1_pav(c,x,y,R,hw,hr,K,open,D,Rn){const PI=Math.PI,ry=R*.42,Re=R*1.12,rye=Re*.42,yt=y-hw,ya=yt-hr,N=14;c.lineJoin='round';c.lineCap='round';
  const B=th=>[x+Math.cos(th)*R,y+Math.sin(th)*ry],W=th=>[x+Math.cos(th)*R,yt+Math.sin(th)*ry],E=th=>[x+Math.cos(th)*Re,yt+3+Math.sin(th)*rye];
  const arc=(f,a,b,n,out)=>{for(let i=0;i<=n;i++){const p=f(a+(b-a)*i/n);out.push(p[0],p[1])}return out};
  c.fillStyle=D?'rgba(20,6,10,.3)':'rgba(110,60,20,.24)';ell(c,x+8,y+3,R+14,ry+6);c.fill();
  /* ropes to the back stakes */
  c.beginPath();for(const a of[-.5,PI+.5]){const p=E(a);c.moveTo(p[0],p[1]);c.lineTo(x+Math.cos(a)*(Re+20),y+Math.sin(a)*(rye+8))}rd1_s(c,D?'#5a4a40':'#8a6a44',1);
  /* the wall */
  const wall=arc(B,0,PI,24,[]);arc(W,PI,0,24,wall);rd1_poly(c,wall);rd1_f(c,K[0]);c.save();c.clip();
  for(let k=0;k<N;k+=2){const a=k/N*PI,b=(k+1)/N*PI,q=arc(B,a,b,4,[]);arc(W,b,a,4,q);rd1_poly(c,q);rd1_f(c,K[1])}
  {const q=arc(B,0,.95,10,[]);arc(W,.95,0,10,q);rd1_poly(c,q);rd1_f(c,D?'rgba(0,0,0,.3)':'rgba(60,20,30,.22)');const q2=arc(B,0,.45,6,[]);arc(W,.45,0,6,q2);rd1_poly(c,q2);rd1_f(c,D?'rgba(0,0,0,.2)':'rgba(60,20,30,.16)');
   const q3=arc(B,2.3,PI,8,[]);arc(W,PI,2.3,8,q3);rd1_poly(c,q3);rd1_f(c,D?'rgba(200,190,190,.06)':'rgba(255,250,230,.16)')}
  if(D){for(let k=0;k<4;k++){const a=.4+Rn()*2.3,p=W(a),h=6+Rn()*14;c.beginPath();c.moveTo(p[0]-3,p[1]+4+Rn()*8);c.lineTo(p[0]+4,p[1]+6);c.lineTo(p[0]+2,p[1]+6+h);c.lineTo(p[0]-4,p[1]+4+h*.7);c.closePath();rd1_f(c,'#0e080a')}}
  /* the doorway */
  if(open){const a0=PI/2-.26,a1=PI/2+.34,dl=B(a1),dr=B(a0),tl=W(a1),tr=W(a0),top=[(tl[0]+tr[0])/2,(tl[1]+tr[1])/2+4];
    c.beginPath();c.moveTo(dl[0],dl[1]);c.lineTo(tl[0],tl[1]+5);c.quadraticCurveTo(top[0],top[1]-6,tr[0],tr[1]+5);c.lineTo(dr[0],dr[1]);c.closePath();rd1_f(c,D?'#0e080a':'#3a2220');
    c.beginPath();c.moveTo(dl[0]+3,dl[1]);c.lineTo(dl[0]+8,dl[1]-hw*.32);c.lineTo(dr[0]-8,dr[1]-hw*.32);c.lineTo(dr[0]-3,dr[1]);c.closePath();rd1_f(c,D?'#2a1418':'#a8423a');
    c.beginPath();c.moveTo(dl[0]+7,dl[1]-1.5);c.lineTo(dl[0]+10,dl[1]-hw*.26);c.lineTo(dr[0]-10,dr[1]-hw*.26);c.lineTo(dr[0]-7,dr[1]-1.5);c.closePath();rd1_s(c,D?'#5a4a40':'#e9c46a',1);
    const mx=(dl[0]+dr[0])/2,my=(dl[1]+dr[1])/2;
    if(!D){ell(c,mx-10,my-hw*.36,6,4.4);rd1_fo(c,'#2f6f9a',1.2);ell(c,mx+9,my-hw*.4,5.6,4);rd1_fo(c,'#e2c25c',1.2);
      c.beginPath();c.moveTo(mx+2,my-4);c.quadraticCurveTo(mx-3,my-12,mx+1,my-17);c.lineTo(mx+5,my-17);c.quadraticCurveTo(mx+9,my-12,mx+4,my-4);c.closePath();rd1_fo(c,'#c46a3c',1.2);ell(c,mx+3,my-17,2.6,1);rd1_fo(c,'#8a4a2a',.9);
      glow(c,mx,my-hw*.5,14,'255,190,100',.35);c.beginPath();c.moveTo(mx-1,my-hw*.62);c.lineTo(mx-1,my-hw*.5);rd1_s(c,'#3c3a44',.8);ell(c,mx-1,my-hw*.46,2.2,2.6);rd1_fo(c,'#e2b54a',1)}
    else{drawSkull(c,mx,my-hw*.36,.5);c.fillStyle='rgba(110,8,12,.6)';ell(c,mx+3,my-3,12,2.6);c.fill()}
    for(const s of[-1,1]){const p=s<0?dl:dr,q=s<0?tl:tr;c.beginPath();c.moveTo(q[0],q[1]+4);c.quadraticCurveTo(p[0]-s*2,(p[1]+q[1])/2,p[0]+s*5,p[1]);c.lineTo(p[0]+s*12,p[1]-1);c.quadraticCurveTo(p[0]+s*6,p[1]-hw*.5,q[0]+s*8,q[1]+6);c.closePath();rd1_fo(c,K[s<0?1:0],1.4);
      c.beginPath();c.moveTo(p[0]+s*4,p[1]-hw*.42);c.lineTo(p[0]+s*10,p[1]-hw*.36);rd1_s(c,D?'#5a4a40':K[4],1.8)}}
  c.restore();rd1_poly(c,wall);rd1_s(c,OUT,2);
  /* the roof: wedges from the finial to the eaves */
  const a0=-.16,a1=PI+.16,roof=[x,ya];arc(E,a0,a1,30,roof);rd1_poly(c,roof);rd1_f(c,K[2]);c.save();c.clip();
  for(let k=0;k<N+2;k+=2){const a=a0+k/(N+2)*(a1-a0),b=a0+(k+1)/(N+2)*(a1-a0),q=[x,ya];arc(E,a,b,4,q);rd1_poly(c,q);rd1_f(c,K[3])}
  {const q=[x,ya];arc(E,a0,.9,10,q);rd1_poly(c,q);rd1_f(c,D?'rgba(0,0,0,.28)':'rgba(60,20,30,.2)');const q2=[x,ya];arc(E,2.3,a1,8,q2);rd1_poly(c,q2);rd1_f(c,D?'rgba(200,190,190,.06)':'rgba(255,250,230,.18)')}
  if(D){for(let k=0;k<3;k++){const a=.5+Rn()*2,u=.35+Rn()*.4,p=E(a),px=x+(p[0]-x)*u,py=ya+(p[1]-ya)*u;c.beginPath();c.moveTo(px-4,py-3);c.lineTo(px+4,py-4);c.lineTo(px+5,py+3);c.lineTo(px-2,py+5);c.closePath();rd1_f(c,'#0e080a')}}
  c.restore();rd1_poly(c,roof);rd1_s(c,OUT,2.2);
  /* the valance */
  {const n=12;for(let k=0;k<n;k++){const a=.04+k/n*(PI-.08),b=.04+(k+1)/n*(PI-.08),p=E(a),q=E(b),m=E((a+b)/2),dp=D?(k%3===1?11:k%2?8:5):7;
    c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.quadraticCurveTo(m[0],m[1]+dp*1.4,p[0],p[1]);c.closePath();rd1_fo(c,k%2?K[4]:K[3],1.2);
    if(!D)rd1_dots(c,[[m[0],m[1]+dp*.8,1.2]],K[4])}}
  /* the finial and its little flag */
  rd1_tube(c,[x,ya+2,x,ya-12],D?'#d8cfb6':'#7a5230',1.8,2);if(D)drawSkull(c,x,ya-15,.36);else{ell(c,x,ya-13,2.4,2.4);rd1_fo(c,'#e2c25c',1);c.beginPath();c.moveTo(x,ya-11);c.lineTo(x+11,ya-8);c.lineTo(x,ya-5);c.closePath();rd1_fo(c,K[3],1)}
  /* ropes and stakes in front */
  for(const a of[.35,PI-.35,1.2]){const p=E(a),gx=x+Math.cos(a)*(Re+16),gy=y+Math.sin(a)*(rye+10);c.beginPath();c.moveTo(p[0],p[1]+4);c.lineTo(gx,gy);rd1_s(c,D?'#5a4a40':'#8a6a44',1.1);rd1_tube(c,[gx,gy+2,gx+1,gy-4],D?'#5a4a40':'#7a5230',1.6,1.6)}}
/* the front stones of the fire ring, one path (drawn again over the flames every frame) */
function rd1_ring(c,x,y,D){c.beginPath();for(let k=0;k<9;k++){const a=k/8*Math.PI,cx=x+Math.cos(a)*19,cy=y+Math.sin(a)*6.4+1;c.moveTo(cx+4.4,cy);c.ellipse(cx,cy,4.4,3.2,0,0,TAU)}rd1_fo(c,D?'#6a5a54':'#b8aa9a',1.3)}
/* a crate in three-quarter view */
function rd1_crate(c,x,y,w,h,D){const d=w*.42,W=D?'#5a4a40':'#b07a48',WL=D?'#6e5e52':'#cc955c',WD=D?'#3e3230':'#8a5a34';
  rd1_poly(c,[x+w,y,x+w+d*.5,y-d*.5,x+w+d*.5,y-h-d*.5,x+w,y-h]);rd1_fo(c,WD,1.6);rd1_poly(c,[x,y-h,x+w,y-h,x+w+d*.5,y-h-d*.5,x+d*.5,y-h-d*.5]);rd1_fo(c,WL,1.6);
  rr(c,x,y-h,w,h,1);rd1_fo(c,W,1.8);c.beginPath();c.moveTo(x+2,y-2);c.lineTo(x+w-2,y-h+2);c.moveTo(x,y-h/2);c.lineTo(x+w,y-h/2);rd1_s(c,'rgba(43,33,48,.45)',1.1);
  c.beginPath();c.moveTo(x+1.6,y-h+1.6);c.lineTo(x+w*.6,y-h+1.6);rd1_s(c,D?'rgba(200,180,170,.2)':'rgba(255,230,190,.4)',1)}
/* a camel lying down: the body (the neck, head and tail move, see rd1_camelLive); dead: its bones */
function rd1_camel(c,x,y,s,D,R){c.save();c.translate(x,y);c.scale(s,1);c.lineJoin='round';c.lineCap='round';
  c.fillStyle=D?'rgba(20,6,10,.3)':'rgba(110,60,20,.25)';ell(c,0,2,40,8);c.fill();
  if(D){const B={b:'#d6cab0',l:'#f0e8d4',d:'#a49678'};c.fillStyle='rgba(110,8,12,.35)';ell(c,0,3,34,6);c.fill();
    for(let k=0;k<6;k++){const xx=-18+k*7,hh=18-Math.abs(k-2.5)*2.4;c.beginPath();c.moveTo(xx,0);c.quadraticCurveTo(xx-2,-hh,xx+5,-hh-2);rd1_s(c,OUT,4.6);rd1_s(c,k%2?B.d:B.b,2.6)}
    c.beginPath();c.moveTo(-28,-6);c.quadraticCurveTo(-4,-26,22,-12);rd1_s(c,OUT,5);rd1_s(c,B.b,3);ell(c,-28,-6,7,5);rd1_fo(c,B.b,1.6);ell(c,-29,-7,2.4,1.6);rd1_f(c,'#2b1e1c');
    for(const q of[[-30,0,-40,4],[-24,2,-14,6],[16,0,26,5],[10,2,2,6]]){c.beginPath();c.moveTo(q[0],q[1]);c.lineTo(q[2],q[3]);rd1_s(c,OUT,4);rd1_s(c,B.b,2.2)}
    for(let k=0;k<6;k++){const xx=22+k*4.4,yy=-12+k*.6;ell(c,xx,yy,2.6,2.2);rd1_fo(c,B.b,1.1)}
    c.save();c.translate(50,-7);c.rotate(.2);c.beginPath();c.moveTo(-6,-4);c.quadraticCurveTo(4,-6,10,-2);c.lineTo(9,2);c.quadraticCurveTo(0,3,-6,3);c.closePath();rd1_fo(c,B.b,1.6);ell(c,-2,-1,2.4,2);rd1_f(c,'#2b1e1c');c.restore();
    c.beginPath();c.moveTo(-14,-16);c.lineTo(-4,-22);c.lineTo(8,-18);c.lineTo(4,-10);c.lineTo(-8,-8);c.closePath();rd1_fo(c,'#2a2026',1.2);c.restore();return}
  const K={b:'#c9965a',l:'#e2b678',d:'#9e6e3c'};
  /* the folded legs */
  c.beginPath();c.moveTo(-30,-2);c.quadraticCurveTo(-38,2,-30,4);c.lineTo(-18,4);rd1_s(c,OUT,6.4);rd1_s(c,K.d,4);
  c.beginPath();c.moveTo(14,-2);c.lineTo(28,4);c.lineTo(34,2);rd1_s(c,OUT,6.4);rd1_s(c,K.d,4);ell(c,28,3,3.6,3);rd1_fo(c,K.d,1.3);
  /* the body and hump */
  const P=[-34,-4,-36,-16,-26,-26,-10,-36,2,-34,14,-24,26,-16,30,-6,24,2,-28,2];rd1_round(c,P,.36);rd1_f(c,K.b);c.save();c.clip();
  c.beginPath();c.ellipse(-12,-34,22,9,-.25,0,TAU);rd1_f(c,K.l);c.beginPath();c.ellipse(10,4,30,12,0,0,TAU);rd1_f(c,K.d);c.restore();rd1_round(c,P,.36);rd1_s(c,OUT,2.2);
  /* the saddle cloth over the hump, a saddlebag */
  c.beginPath();c.moveTo(-22,-26);c.quadraticCurveTo(-8,-40,8,-28);c.lineTo(12,-12);c.quadraticCurveTo(-6,-6,-22,-12);c.closePath();rd1_fo(c,'#b8433a',1.6);
  c.save();c.clip();for(let k=0;k<3;k++){c.beginPath();c.moveTo(-24,-24+k*5.5);c.quadraticCurveTo(-6,-36+k*5,12,-25+k*5);rd1_s(c,k===1?'#2f5f8a':'#e9c46a',1.8)}c.restore();
  for(let k=0;k<6;k++){const xx=-20+k*6;c.beginPath();c.moveTo(xx,-11-Math.sin(k)*1);c.lineTo(xx,-7);rd1_s(c,'#e9c46a',1.4)}
  rr(c,-6,-18,14,12,3);rd1_fo(c,'#8a5a34',1.4);c.beginPath();c.moveTo(-6,-14);c.quadraticCurveTo(1,-10,8,-14);rd1_s(c,'#5a3a20',1.2);rd1_dots(c,[[1,-11,1.1]],'#e2c25c');
  c.restore()}
/* camels' heads chew and bob, tails flick */
function rd1_camelLive(c,t,x,y,s,ph){c.save();c.translate(x,y);c.scale(s,1);c.lineJoin='round';c.lineCap='round';const K={b:'#c9965a',l:'#e2b678',d:'#9e6e3c'};
  const cy=(t+ph)%9,up=rd1_sm((cy-5)/.6)-rd1_sm((cy-7.5)/.6),bob=Math.sin((t+ph)*1.3)*1.2-up*6,ch=Math.sin((t+ph)*7)*.9,fl=Math.max(0,Math.sin((t+ph)*2.4))**8;
  /* tail */
  c.beginPath();c.moveTo(-34,-14);c.quadraticCurveTo(-42-fl*4,-10,-40-fl*6,-2+fl*-3);rd1_s(c,OUT,3);rd1_s(c,K.d,1.4);ell(c,-40-fl*6,-1-fl*3,1.8,2.6);rd1_fo(c,'#5a3a20',1);
  /* neck and head */
  const hx=44+up*2,hy=-38+bob;c.beginPath();c.moveTo(18,-22);c.bezierCurveTo(30,-20,30,hy+16,hx-6,hy+2);rd1_s(c,OUT,10.4);rd1_s(c,K.b,7.6);
  c.beginPath();c.moveTo(20,-20);c.bezierCurveTo(28,-16,32,hy+20,hx-4,hy+6);rd1_s(c,K.d,2.4);
  c.save();c.translate(hx,hy);c.rotate(.15+bob*.02);c.beginPath();c.moveTo(-8,-5);c.quadraticCurveTo(0,-8,8,-4);c.quadraticCurveTo(12,-2,12,1);c.lineTo(10,3+ch*.6);c.quadraticCurveTo(2,5,-6,3);c.closePath();rd1_fo(c,K.b,1.8);
  c.beginPath();c.moveTo(4,1.2);c.quadraticCurveTo(8,2.6+ch,11,2+ch*.8);rd1_s(c,K.d,1.2);c.beginPath();c.moveTo(-6,-5);c.lineTo(-9,-9);c.lineTo(-4,-6);rd1_fo(c,K.d,1.1);
  rd1_dots(c,[[0,-3,1.1]],'#2b2130');c.beginPath();c.moveTo(-1.5,-4.6);c.lineTo(1.5,-4.4);rd1_s(c,'#2b2130',.8);rd1_dots(c,[[10.4,-1,.7]],'#2b2130');
  c.beginPath();c.moveTo(-4,-4);c.lineTo(-4,3);c.moveTo(-4,-1);c.lineTo(6,-1);rd1_s(c,'#b8433a',1);c.restore();
  c.restore()}
/* the cooking fire: flames, smoke and the pot's steam (dead: a green corpse-fire with a red heart) */
function rd1_fire(c,t,x,y,D){c.save();c.translate(x,y);c.lineCap='round';
  const f=k=>.75+.25*Math.sin(t*(9+k*2.3)+k*1.7);glow(c,0,-6,30,D?'90,255,120':'255,160,60',.45+.12*Math.sin(t*11));
  for(let k=0;k<4;k++){const ox=(k-1.5)*4.2,h=(12+((k*7)%5)*2)*f(k),sw=Math.sin(t*6+k)*1.6;c.beginPath();c.moveTo(ox-4,0);c.quadraticCurveTo(ox-4,-h*.5,ox+sw,-h);c.quadraticCurveTo(ox+4,-h*.5,ox+4,0);c.closePath();rd1_f(c,D?(k%2?'#3fbf5a':'#58e07a'):(k%2?'#ff7a2a':'#ff9a3a'))}
  for(let k=0;k<3;k++){const ox=(k-1)*4,h=(7+k%2*2)*f(k+4);c.beginPath();c.moveTo(ox-2.4,0);c.quadraticCurveTo(ox-2,-h*.6,ox,-h);c.quadraticCurveTo(ox+2,-h*.6,ox+2.4,0);c.closePath();rd1_f(c,D?'#ff3b2f':'#ffe27a')}
  for(let k=0;k<4;k++){const u=((t*.5+k*.25)%1),sx=Math.sin(t*2+k*2)*3+u*6;rd1_dots(c,[[sx,-10-u*30,1.1*(1-u)+.3]],D?'rgba(255,90,70,'+(1-u)+')':'rgba(255,220,120,'+(1-u)+')')}
  for(let k=0;k<3;k++){const u=((t*.22+k/3)%1),r=4+u*10,sx=u*14+Math.sin(t+k)*2,sy=-26-u*46;ell(c,sx,sy,r,r*.8);rd1_f(c,D?`rgba(40,60,40,${.35*(1-u)})`:`rgba(230,225,215,${.4*(1-u)})`)}
  c.restore()}
const rd1_CAMP={tentB:[22,-50],fire:[-6,30],camel1:[-122,48],camel2:[124,54],lamp:[-66,-4]};
function rd1_camp(c,D,R){const T=rd1_th(D);c.lineJoin='round';c.lineCap='round';
  /* the trampled ground */
  const yard=()=>{c.beginPath();c.ellipse(0,10,158,44,0,0,TAU)};rd1_soft(c,yard,D?'rgba(70,60,52,.55)':'rgba(190,140,80,.38)',12);
  c.beginPath();for(let i=0;i<40;i++){const x=-150+R()*300,y=-10+R()*56;c.moveTo(x+2.4,y);c.ellipse(x,y,2.4,1.3,0,0,TAU)}c.fillStyle=D?'rgba(30,20,20,.3)':'rgba(140,90,40,.3)';c.fill();
  /* the rug laid out before the open tent */
  {const x=24,y=-26;rd1_poly(c,[x-36,y+14,x+32,y+14,x+40,y-2,x-28,y-2]);rd1_fo(c,D?'#3a2026':'#a8323a',1.6);rd1_poly(c,[x-30,y+11,x+28,y+11,x+34,y+1,x-24,y+1]);rd1_s(c,D?'#5a4a40':'#e9c46a',1.4);
    rd1_poly(c,[x-8,y+9,x+6,y+9,x+10,y+3,x-4,y+3]);rd1_f(c,D?'#2a1418':'#2f5f8a');c.beginPath();for(let k=0;k<12;k++){c.moveTo(x-36+k*6,y+14);c.lineTo(x-37+k*6,y+17)}rd1_s(c,D?'#5a4a40':'#e9c46a',1)}
  /* tents, back to front */
  const KB=D?['#2a2226','#1c1418','#1c1418','#2c2428','#5e1a1e']:['#f1e6c8','#2f6f9a','#2a6390','#f1e6c8','#e2b54a'],KA=D?['#2c2428','#1e161a','#1e161a','#30262a','#5e1a1e']:['#f1e6c8','#b8433a','#b0402f','#f1e6c8','#e2b54a'],
    KC=D?['#282024','#1a1418','#1a1418','#2a2226','#5e1a1e']:['#f1e6c8','#c98a2a','#c4852a','#f1e6c8','#8a4a2a'];
  rd1_pav(c,22,-64,52,30,46,KB,true,D,R);
  rd1_pav(c,130,-34,36,22,38,KC,false,D,R);
  rd1_pav(c,-104,-30,46,28,44,KA,false,D,R);
  /* crates, bags, jars by the tents */
  rd1_crate(c,-50,-4,20,16,D);rd1_crate(c,-46,-20,14,12,D);rd1_crate(c,70,-6,18,14,D);
  {const x=-38,y=-24;c.beginPath();c.moveTo(x-12,y+2);c.quadraticCurveTo(x-14,y+12,x-8,y+14);c.lineTo(x+2,y+14);c.quadraticCurveTo(x+6,y+10,x+2,y+2);c.closePath();rd1_fo(c,D?'#3a2c26':'#8a5a34',1.4);
    c.beginPath();c.moveTo(x-12,y+3);c.quadraticCurveTo(x-5,y+8,x+2,y+3);rd1_s(c,D?'#2a1e1a':'#6a4426',1.4);rd1_dots(c,[[x-5,y+8,1.2]],D?'#6a6470':'#e2c25c')}
  for(const q of[[86,-2,1],[92,4,.8],[60,6,.75]]){const x=q[0],y=q[1],s=q[2];c.beginPath();c.moveTo(x-4*s,y);c.quadraticCurveTo(x-9*s,y-7*s,x-4*s,y-13*s);c.lineTo(x-2.6*s,y-16*s);c.lineTo(x+2.6*s,y-16*s);c.lineTo(x+4*s,y-13*s);c.quadraticCurveTo(x+9*s,y-7*s,x+4*s,y);c.closePath();rd1_fo(c,D?'#5a3430':'#c46a3c',1.4);
    c.beginPath();c.moveTo(x-6*s,y-9*s);c.quadraticCurveTo(x-6.6*s,y-4*s,x-3.4*s,y-1.5*s);rd1_s(c,D?'rgba(200,170,160,.3)':'rgba(255,220,180,.6)',1.2)}
  {const x=150,y=4;for(let k=0;k<2;k++){c.save();c.translate(x+k*4,y-k*7);rr(c,-14,-5,28,9,4.5);rd1_fo(c,k?(D?'#2a1e22':'#2f6f9a'):(D?'#3a2226':'#a8323a'),1.5);ell(c,14,-.5,3.5,4.4);rd1_fo(c,k?(D?'#3a2c30':'#24577a'):(D?'#4a2a2c':'#8a2a24'),1.2);c.beginPath();c.moveTo(-6,-5);c.lineTo(-6,4);c.moveTo(4,-5);c.lineTo(4,4);rd1_s(c,D?'#5a4a40':'#e9c46a',1.2);c.restore()}}
  /* the tethering post and its lantern (the light is live) */
  {const[x,y]=rd1_CAMP.lamp;rd1_tube(c,[x-6,44,x-6,y-18],D?'#4a3a32':'#7a5230',3.2,2.2);rd1_tube(c,[x-10,y-14,x+4,y-16],D?'#4a3a32':'#7a5230',2.2,2);
    c.beginPath();c.moveTo(x+2,y-15);c.lineTo(x+2,y-10);rd1_s(c,'#3c3a44',1);rr(c,x-3,y-10,10,11,2);rd1_fo(c,D?'#2a2026':'#3c3a44',1.4);rr(c,x-1.4,y-8,6.8,7,1.4);rd1_f(c,D?'#5a1a1a':'#ffd36b');
    c.beginPath();c.moveTo(x-4,y-10);c.lineTo(x+2,y-14);c.lineTo(x+8,y-10);c.closePath();rd1_fo(c,D?'#2a2026':'#3c3a44',1.2);
    c.beginPath();c.moveTo(x-6,30);c.quadraticCurveTo(x-24,40,x-32,28);rd1_s(c,D?'#5a4a40':'#c9a66a',1.2);c.fillStyle='rgba(40,20,10,.3)';ell(c,x-6,45,6,2);c.fill()}
  /* the fire's ring of stones, the logs, the tripod and pot */
  {const[x,y]=rd1_CAMP.fire;c.fillStyle=D?'rgba(10,20,10,.35)':'rgba(40,20,10,.35)';ell(c,x,y,20,7);c.fill();
    for(let k=0;k<9;k++){const a=Math.PI+k/8*Math.PI;ell(c,x+Math.cos(a)*19,y+Math.sin(a)*6.4,4.2,3);rd1_fo(c,D?'#5a4a44':'#a89a8c',1.3)}
    c.beginPath();c.moveTo(x-12,y+2);c.lineTo(x+10,y-3);c.moveTo(x-10,y-3);c.lineTo(x+12,y+2);rd1_s(c,OUT,5);rd1_s(c,D?'#2a2026':'#5a3a24',3);rd1_dots(c,[[x+12,y+2,1.6],[x+10,y-3,1.4]],D?'#3fbf5a':'#ff8a2e');
    rd1_tube(c,[x-16,y+4,x,y-28],D?'#cfc6b0':'#6a4426',2,2);rd1_tube(c,[x+16,y+4,x,y-28],D?'#cfc6b0':'#6a4426',2,2);
    c.beginPath();c.moveTo(x,y-28);c.lineTo(x,y-18);rd1_s(c,'#3c3a44',1.2);
    c.beginPath();c.moveTo(x-8,y-18);c.quadraticCurveTo(x-9,y-8,x,y-7);c.quadraticCurveTo(x+9,y-8,x+8,y-18);c.closePath();rd1_fo(c,D?'#1e1a1c':'#3c3a44',1.6);ell(c,x,y-18,8,2.4);rd1_fo(c,D?'#2a3a2a':'#5a5560',1.3);
    if(D)drawSkull(c,x+1,y-20,.36);
    rd1_ring(c,x,y,D)}
  /* the camels' bodies */
  rd1_camel(c,rd1_CAMP.camel1[0],rd1_CAMP.camel1[1],1,D,R);rd1_camel(c,rd1_CAMP.camel2[0],rd1_CAMP.camel2[1],-1,D,R);
  /* drifts and odds at the edge */
  rd1_drift(c,-166,40,18,5,T,0);rd1_drift(c,168,30,16,5,T,1);rd1_drift(c,40,58,30,5,T,0);
  for(const q of[[-160,58],[164,62],[-30,60],[100,36]])rd1_tuft(c,q[0],q[1],.8,D?'#4a3c34':'#a69a52',D?'#6a5a4a':'#c9b96a');
  if(D){drawSkull(c,44,44,.45);drawSkull(c,-70,58,.4)}}
function rd1_campLive(c,t,D){const L=rd1_CAMP;
  /* the lantern */
  {const[x,y]=L.lamp,f=.8+.2*Math.sin(t*13)+.1*Math.sin(t*7.3);glow(c,x+2,y-5,26*f,D?'255,40,30':'255,190,90',.45*f);rd1_dots(c,[[x+2,y-4.5,1.8*f]],D?'#ff3b2f':'#fff2b0')}
  rd1_fire(c,t,L.fire[0],L.fire[1]-1,D);
  {const[x,y]=L.fire;c.beginPath();c.moveTo(x-8,y-18);c.quadraticCurveTo(x-9,y-8,x,y-7);c.quadraticCurveTo(x+9,y-8,x+8,y-18);c.closePath();rd1_fo(c,D?'#1e1a1c':'#3c3a44',1.6);ell(c,x,y-18,8,2.4);rd1_fo(c,D?'#2a3a2a':'#5a5560',1.3);
    if(D){drawSkull(c,x+1,y-20,.36);glow(c,x,y-20,10,'90,255,120',.3)}else{for(let k=0;k<2;k++){const u=((t*.4+k*.5)%1);ell(c,x-2+k*4+Math.sin(t*2+k)*2,y-22-u*16,2.6+u*4,2+u*3);rd1_f(c,`rgba(255,255,255,${.45*(1-u)})`)}}
    rd1_ring(c,x,y,D)}
  if(!D){rd1_camelLive(c,t,L.camel1[0],L.camel1[1],1,0);rd1_camelLive(c,t,L.camel2[0],L.camel2[1],-1,3.7)}}
SCENE_ART.camp={box:[-190,-170,190,70],foot:[170,65],
  draw(c,D,R){rd1_camp(c,!!D,R||Math.random)},
  live(c,t,D){rd1_campLive(c,t,!!D)}};

/* =========================================================================================
   THE DUNES: big wind-shaped hills painted into the ground; a crisp crest, a lit windward side, a shaded slip face
   ========================================================================================= */
function rd1_dunePal(D){return D?{base:'#8a8272',base0:'rgba(138,130,114,0)',lit:'#a29a8a',hi:'#c2baaa',lee:'#6a6256',lee2:'#565046',rip:'rgba(50,42,40,.26)',ripL:'rgba(220,214,200,.35)',sh:'rgba(30,20,22,.32)'}
  :{base:'#e6bd78',base0:'rgba(230,189,120,0)',lit:'#f3d595',hi:'#fdebbd',lee:'#cf934f',lee2:'#bb7c3f',rip:'rgba(165,105,45,.24)',ripL:'rgba(255,250,225,.5)',sh:'rgba(150,90,30,.22)'}}
/* bones half buried in an ash dune */
function rd1_duneBones(c,L){for(const q of L){const x=q[0],y=q[1],k=q[2];
  if(k===0){c.save();c.translate(x,y);c.rotate(q[3]||0);for(let i=0;i<4;i++){c.beginPath();c.moveTo(-9+i*6,0);c.quadraticCurveTo(-10+i*6,-12,-4+i*6,-14);rd1_s(c,OUT,4.2);rd1_s(c,i%2?'#b8b09a':'#e6dfc8',2.4)}c.restore()}
  else if(k===1)drawSkull(c,x,y,q[3]||.5);
  else{c.save();c.translate(x,y);c.rotate(q[3]||0);c.beginPath();c.moveTo(-10,0);c.lineTo(10,0);rd1_s(c,OUT,4.4);rd1_s(c,'#e6dfc8',2.4);rd1_dots(c,[[10,-1.4,2],[10,1.4,2]],'#e6dfc8');c.restore()}
  c.fillStyle='rgba(138,130,114,.95)';c.beginPath();c.ellipse(x,y+2.5,13,3.4,0,0,TAU);c.fill();c.fillStyle='rgba(194,186,170,.6)';c.beginPath();c.ellipse(x-2,y+1.4,8,1.4,0,0,TAU);c.fill()}}
/* S: crest, back, front (left/back-horn end to right/front-horn end), lit:'back'|'front', hl:[x,y,r] the light's centre, lg:[x0,y0,x1,y1] across the slip face */
function rd1_dune(c,D,R,S){const T=rd1_th(D),K=rd1_dunePal(D);c.lineJoin='round';c.lineCap='round';
  const crest=rd1_spl(S.crest,8,false),back=rd1_spl(S.back,8,false),front=rd1_spl(S.front,8,false);
  const rev=a=>{const o=[];for(let i=a.length-2;i>=0;i-=2)o.push(a[i],a[i+1]);return o};
  const whole=back.concat(rev(front)),litO=S.lit==='back'?back:front,leeO=S.lit==='back'?front:back;
  const litP=S.lit==='back'?back.concat(rev(crest)):crest.concat(rev(front)),leeP=S.lit==='back'?crest.concat(rev(front)):back.concat(rev(crest));
  /* a shadow on the downwind side, then the body melting into the sand */
  rd1_soft(c,()=>rd1_poly(c,leeP.map((v,i)=>i&1?v+8:v+14)),K.sh,16);
  rd1_soft(c,()=>rd1_poly(c,whole),K.base,14);
  /* the windward side: brightest near the crest, back to the sand at its foot */
  rd1_poly(c,litP);{const g=c.createRadialGradient(S.hl[0],S.hl[1],0,S.hl[0],S.hl[1],S.hl[2]);g.addColorStop(0,K.hi);g.addColorStop(.3,K.lit);g.addColorStop(.75,K.base);g.addColorStop(1,K.base0);c.fillStyle=g;c.fill()}
  /* ripples lying along the crest */
  const along=(u,dy)=>{const P=[],n=crest.length>>1,m=litO.length>>1;for(let i=0;i<n;i++){const j=Math.min(m-1,Math.round(i/(n-1)*(m-1)));P.push(crest[2*i]+(litO[2*j]-crest[2*i])*u,crest[2*i+1]+(litO[2*j+1]-crest[2*i+1])*u+dy+Math.sin(i*.7+u*20)*1.2)}return P};
  c.save();rd1_poly(c,litP);c.clip();
  for(let k=0;k<S.rip;k++){const u=.1+k*(.82/S.rip),a=1-u*.8;c.setLineDash([22+k*3,10+k*2]);c.lineDashOffset=k*9;
    rd1_curve(c,along(u,0));rd1_s(c,K.rip.replace(/[\d.]+\)$/,m=>(parseFloat(m)*a).toFixed(3)+')'),1.3);rd1_curve(c,along(u,-1.5));rd1_s(c,K.ripL.replace(/[\d.]+\)$/,m=>(parseFloat(m)*a).toFixed(3)+')'),1)}
  c.setLineDash([]);c.restore();
  /* the slip face: dark under the crest, easing out to the sand */
  rd1_poly(c,leeP);rd1_f(c,K.lee);c.save();rd1_poly(c,leeP);c.clip();
  rd1_pl(c,leeO);c.globalAlpha=.55;rd1_s(c,K.base,26);c.globalAlpha=.8;rd1_s(c,K.base,12);c.globalAlpha=1;rd1_pl(c,crest);rd1_s(c,K.lee2,9);
  if(S.lit==='back')for(let i=6;i<crest.length-6;i+=10+((i*7)%8)){const x=crest[i],y=crest[i+1],dx=S.lit==='back'?1:0,dy=S.lit==='back'?.3:-1,L=10+(i%7)*2;
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+dx*L*.5+1.5,y+dy*L*.5+1,x+dx*L,y+dy*L);rd1_s(c,D?'rgba(30,24,22,.28)':'rgba(130,70,25,.26)',2.2)}
  c.restore();
  /* the crest: a crisp lit edge with the slip face's shade behind it */
  rd1_pl(c,crest);rd1_s(c,D?'rgba(40,30,30,.4)':'rgba(140,75,25,.38)',3.2);
  const sgn=S.lit==='back'?-1:1;rd1_pl(c,crest.map((v,i)=>i&1?v+sgn*1.3:v-(S.lit==='back'?1.3:0)));rd1_s(c,K.hi,1.8);
  /* tufts and stones in the hollows at its foot, plants on it (dead: bones half out of the ash) */
  for(const q of S.tufts)rd1_tuft(c,q[0],q[1],.8,D?'#4a3c34':'#a69a52',D?'#6a5a4a':'#c9b96a');
  {const L=[];for(let i=0;i<10;i++){const j=(2*Math.floor(R()*(whole.length>>1)));L.push([whole[j]+(R()-.5)*20,whole[j+1]+(R()-.3)*10,.8+R()*1.3])}rd1_pebs(c,L,D?'#7a6a60':'#d0a060',D?'#94866c':'#eec58a')}
  if(D)rd1_duneBones(c,S.bones);else for(const q of S.plants)q[2]?rd1_brush(c,q[0],q[1],.5,D,R):rd1_saguaro(c,q[0],q[1],.55,D,1)}
/* a crescent dune: the horns trail downwind to the right, the slip face inside the crescent */
const rd1_DUNE1={lit:'back',hl:[20,-50,250],rip:6,
  crest:[176,-46,140,-58,100,-66,64,-60,42,-42,40,-18,58,4,96,18,136,26,180,30],
  back:[176,-46,150,-64,90,-84,0,-92,-100,-82,-190,-52,-246,-14,-244,14,-170,29,-70,34,30,36,110,34,160,33,180,30],
  front:[176,-46,154,-44,126,-36,106,-22,102,-6,116,8,146,20,180,30],
  tufts:[[-244,14],[-140,40],[0,44],[200,38],[150,-36],[-60,42]],plants:[[-190,28,1],[150,-38,0],[70,38,1]],
  bones:[[-150,10,0,.15],[-80,-40,1,.5],[110,0,2,.35],[180,30,1,.45],[-200,6,2,-.3],[0,20,0,-.1]]};
/* a long ridge dune with a wandering crest: the windward side faces us, the slip face is a dark lip behind the crest */
const rd1_DUNE2={lit:'front',hl:[60,-50,280],rip:6,
  crest:[-254,4,-190,-14,-120,-30,-60,-40,-10,-44,40,-52,90,-66,140,-78,184,-68,226,-38,256,-4],
  back:[-254,4,-194,-21,-124,-40,-62,-52,-10,-58,42,-67,94,-84,144,-96,190,-84,232,-50,256,-4],
  front:[-254,4,-206,18,-140,27,-70,30,0,27,62,31,126,32,190,26,236,13,256,-4],
  tufts:[[-226,22],[-110,36],[0,38],[110,40],[214,28],[-30,-80]],plants:[[-170,30,1],[40,34,0],[180,32,1]],
  bones:[[-150,10,0,-.1],[-60,22,2,.3],[40,8,1,.5],[150,16,0,.15],[210,12,1,.42],[90,-60,1,.4]]};
SCENE_ART.dune1={box:[-280,-110,280,50],foot:[250,45],draw(c,D,R){rd1_dune(c,!!D,R||Math.random,rd1_DUNE1)}};
SCENE_ART.dune2={box:[-280,-110,280,50],foot:[250,45],draw(c,D,R){rd1_dune(c,!!D,R||Math.random,rd1_DUNE2)}};
