/* ================= the Dragon perch and the Bone wyrm (the supply itself is 0495m-market.js) =================
   TOWER_ART.drake / DTOWER_ART.drake (c,l,st): origin = the perch's foot; the dragon faces right and is mirrored to face st.q.f (else st.aim). The perch's top is
   at -43; the head turns on (24,-88), the snout 18 beyond it at the head's own angle (dk_ang), which is where dk_mouth (0495m) starts the fire.
   st.q: land 1..0 (flying down onto the perch), br > 0 (breathing: jaw wide, wings up), rear 1..0 and vol > 0 (the volley: wings spread, throat lit).
   dk_flyAway(c,f,u,t) draws the dragon alone flying home (0495m-market.js calls it) */

function dk_lg(c,x0,y0,x1,y1,st){const g=c.createLinearGradient(x0,y0,x1,y1);for(let i=0;i<st.length;i+=2)g.addColorStop(st[i],st[i+1]);return g}
/* a tapering tube through P with widths W, rounded at both ends */
function dk_tube(c,P,W){const n=P.length,A=[],B=[];
  for(let i=0;i<n;i++){const a=P[i>0?i-1:0],b=P[i<n-1?i+1:n-1];let tx=b[0]-a[0],ty=b[1]-a[1];const m=Math.hypot(tx,ty)||1;tx/=m;ty/=m;const w=W[i]/2;A.push([P[i][0]+ty*w,P[i][1]-tx*w]);B.push([P[i][0]-ty*w,P[i][1]+tx*w])}
  const run=Q=>{for(let i=1;i<Q.length-1;i++)c.quadraticCurveTo(Q[i][0],Q[i][1],(Q[i][0]+Q[i+1][0])/2,(Q[i][1]+Q[i+1][1])/2);c.lineTo(Q[Q.length-1][0],Q[Q.length-1][1])};
  c.beginPath();c.moveTo(A[0][0],A[0][1]);run(A);const e=P[n-1],ae=Math.atan2(A[n-1][1]-e[1],A[n-1][0]-e[0]);c.arc(e[0],e[1],W[n-1]/2,ae,ae+Math.PI,false);
  run(B.slice().reverse());const s=P[0],as=Math.atan2(B[0][1]-s[1],B[0][0]-s[0]);c.arc(s[0],s[1],W[0]/2,as,as+Math.PI,false);c.closePath()}
/* points along one side of a tube (side 1 = the back, -1 = the belly), with the outward normal and the direction */
function dk_edge(P,W,side,cb){for(let i=0;i<P.length-1;i++){let tx=P[i+1][0]-P[i][0],ty=P[i+1][1]-P[i][1];const m=Math.hypot(tx,ty)||1;tx/=m;ty/=m;
  for(const s of[.3,.8]){const x=P[i][0]+(P[i+1][0]-P[i][0])*s,y=P[i][1]+(P[i+1][1]-P[i][1])*s,w=(W[i]+(W[i+1]-W[i])*s)/2,nx=side>0?ty:-ty,ny=side>0?-tx:tx;cb(x+nx*w,y+ny*w,nx,ny,tx,ty)}}}
const DK_TAIL=[[-12,-51],[-21,-49],[-28,-42],[-29.5,-32],[-25,-24],[-18,-20.5],[-10,-21.5]],DK_TW=[10,8.6,7.2,6,4.8,3.6,2.4];
const DK_BODY=[[-14,-51],[-5,-56.5],[4,-62],[11,-68]],DK_BW=[12,15.5,15,12.5];
const DK_NECK=[[10,-66],[13.5,-74],[17.5,-81],[22,-86.5]],DK_NW=[12,10,9,8.6];

/* ---------- the perch ---------- */
function dk_wall(c){c.beginPath();c.moveTo(-24,0);c.lineTo(-21.5,-43);c.lineTo(21.5,-43);c.lineTo(24,0);c.ellipse(0,0,24,7,0,0,Math.PI,false);c.closePath()}
function dk_rim(c,cols){c.beginPath();c.ellipse(0,-43,25.5,7.5,0,Math.PI,0,true);c.lineTo(25.5,-38.6);c.ellipse(0,-38.6,25.5,7.5,0,0,Math.PI,false);c.closePath();fs(c,dk_lg(c,-25,0,25,0,cols),OUT,2)}
function dk_courses(c,col){c.strokeStyle=col;c.lineWidth=1.2;const ys=[0,-10.5,-21.5,-32.5,-43];
  c.beginPath();for(let r=1;r<4;r++){const y=ys[r],w=24-(-y/43)*2.5;c.moveTo(w,y);c.ellipse(0,y,w,6.4,0,0,Math.PI,false)}c.stroke();
  c.beginPath();for(let r=0;r<4;r++){const yb=ys[r],yt=ys[r+1],xs=r%2?[-15,-3,9,19]:[-20,-9,3,14];for(const x of xs){const w=24-(-yb/43)*2.5,k=Math.sqrt(Math.max(0,1-(x/w)*(x/w)))*6.4;c.moveTo(x,yb+k-.6);c.lineTo(x,yt+k+.6)}}c.stroke()}
function dk_perchL(c,t){
  ell(c,0,1.6,28.5,8.6);fs(c,'#8b8272',OUT,2);ell(c,-6,2.4,15,4.4);c.fillStyle='rgba(255,255,255,.08)';c.fill();
  dk_wall(c);fs(c,dk_lg(c,-24,0,24,0,[0,'#e6ddca',.4,'#c0b5a0',.75,'#9a8f7c',1,'#756b5a']),OUT,2.2);dk_courses(c,'rgba(80,66,56,.5)');
  c.strokeStyle='rgba(255,255,255,.22)';c.lineWidth=1.4;c.beginPath();for(const q of[[-21,-4,-14],[-21.5,-15,-10],[-21,-26,-15],[-20.5,-37,-12]]){c.moveTo(q[0],q[1]);c.lineTo(q[2],q[1]+1)}c.stroke();
  /* the door */
  c.beginPath();c.moveTo(-8.6,-8);c.quadraticCurveTo(-8.6,-17.8,0,-17.8);c.quadraticCurveTo(8.6,-17.8,8.6,-8);c.lineTo(8.6,6.4);c.lineTo(-8.6,6.4);c.closePath();fs(c,'#d4cab4',OUT,1.4);
  c.beginPath();c.moveTo(-6.4,6.8);c.lineTo(-6.4,-8);c.quadraticCurveTo(-6.4,-15.2,0,-15.2);c.quadraticCurveTo(6.4,-15.2,6.4,-8);c.lineTo(6.4,6.8);c.closePath();fs(c,dk_lg(c,-6,0,6,0,[0,'#6a4228',1,'#3e2616']),OUT,1.6);
  c.strokeStyle='#2a180c';c.lineWidth=1;c.beginPath();c.moveTo(-2.1,6.6);c.lineTo(-2.1,-14.4);c.moveTo(2.1,6.6);c.lineTo(2.1,-14.4);c.stroke();line(c,-6,-3.6,6,-3.6,'#5b6070',1.8);line(c,-6,-10,6,-10,'#5b6070',1.5);
  ell(c,3.8,0,1.2,1.2);fs(c,'#c9b06a',OUT,.8);
  /* the banner on the right, hung from the rim */
  const wv=y=>Math.sin(t*2.4+y*.16)*1.1*((y+38)/20);
  c.beginPath();c.moveTo(9+wv(-38),-38.2);c.lineTo(19.5+wv(-38),-38.2);c.lineTo(19.5+wv(-19),-18.5);c.lineTo(14.2+wv(-23),-22.6);c.lineTo(9+wv(-19),-18.5);c.closePath();fs(c,dk_lg(c,9,0,20,0,[0,'#d04a3c',.6,'#b7362c',1,'#86241e']),OUT,1.6);
  c.beginPath();c.moveTo(14.2+wv(-34),-34);c.quadraticCurveTo(17.6+wv(-30),-30.4,15.6+wv(-27),-26.4);c.quadraticCurveTo(14.8+wv(-28),-28.4,14+wv(-27),-26.4);c.quadraticCurveTo(11.2+wv(-29),-28.6,14.2+wv(-34),-34);c.closePath();fs(c,'#ffd36b','#8a5a10',.9);
  line(c,7.6,-38.6,20.8,-38.6,OUT,3.6);line(c,7.6,-38.6,20.8,-38.6,BRASS,1.8);
  /* the rim, its top, the merlons behind */
  dk_rim(c,[0,'#ddd3bf',.5,'#b0a48e',1,'#7a6f5e']);c.strokeStyle='rgba(70,58,48,.45)';c.lineWidth=1;c.beginPath();for(let i=1;i<9;i++){const x=-25.5+i*5.66,k=Math.sqrt(Math.max(0,1-(x/25.5)*(x/25.5)))*7.5;c.moveTo(x,-43+k);c.lineTo(x,-38.6+k)}c.stroke();
  ell(c,0,-43,25.5,7.5);fs(c,dk_lg(c,-25,-50,25,-36,[0,'#e6dece',1,'#bdb19c']),OUT,2);ell(c,0,-43,19,5.2);c.fillStyle='rgba(120,100,80,.18)';c.fill();
  for(const a of[3.5,4.15,5.27,5.92]){const x=Math.cos(a)*24,y=-43+Math.sin(a)*7;rr(c,x-3.6,y-7.4,7.2,8,1.4);fs(c,dk_lg(c,x-4,0,x+4,0,[0,'#ddd4c2',1,'#9a8e7a']),OUT,1.5)}
}
function dk_perchD(c,t,hot){
  ell(c,0,1.6,29,8.6);fs(c,'#1e181c',OUT,2);
  dk_wall(c);fs(c,dk_lg(c,-24,0,24,0,[0,'#625560',.4,'#40363d',.8,'#272026',1,'#18121a']),OUT,2.2);dk_courses(c,'rgba(0,0,0,.45)');
  /* red light in the cracks */
  const cr=[[-17,-6,-12,-13,-15,-20,-10,-27],[10,-30,14,-24,11,-17,16,-9],[-4,-34,-1,-29,-5,-24]];const k=.55+.25*Math.sin(t*3)+.3*hot;
  c.save();c.lineCap='round';c.lineJoin='round';for(const w of[3.6,1.3]){c.strokeStyle=w>2?`rgba(255,60,30,${.25*k})`:`rgba(255,150,90,${.8*k})`;c.lineWidth=w;c.beginPath();for(const q of cr){c.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)c.lineTo(q[i],q[i+1])}c.stroke()}c.restore();
  /* bones in the mortar */
  for(const q of[[-18,-17,-8,-19.5],[5,-6,14,-4],[-12,-36,-4,-34.5]]){line(c,q[0],q[1],q[2],q[3],OUT,3.6);line(c,q[0],q[1],q[2],q[3],BONE2,1.9);c.beginPath();for(const e of[[q[0],q[1]],[q[2],q[3]]]){c.moveTo(e[0]+1.9,e[1]-1.1);c.arc(e[0],e[1]-1.1,1.6,0,TAU);c.moveTo(e[0]+1.9,e[1]+1.1);c.arc(e[0],e[1]+1.1,1.6,0,TAU)}fs(c,BONE,OUT,.9)}
  /* a door into the dark, and eyes in it */
  c.beginPath();c.moveTo(-6.4,6.8);c.lineTo(-6.4,-8);c.quadraticCurveTo(-6.4,-15.2,0,-15.2);c.quadraticCurveTo(6.4,-15.2,6.4,-8);c.lineTo(6.4,6.8);c.closePath();fs(c,'#0a0507',OUT,1.6);
  const bl=Math.sin(t*.9)>.92?.15:1;c.fillStyle=`rgba(255,70,40,${.9*bl})`;c.beginPath();c.ellipse(-2.2,-5,1.1,.7*bl+.1,0,0,TAU);c.ellipse(2.2,-5,1.1,.7*bl+.1,0,0,TAU);c.fill();
  /* the black rag with a red eye */
  const wv=y=>Math.sin(t*2+y*.2)*1.3*((y+38)/20);
  c.beginPath();c.moveTo(9+wv(-38),-38.2);c.lineTo(19.5+wv(-38),-38.2);c.lineTo(20+wv(-22),-22);c.lineTo(18+wv(-17),-17);c.lineTo(16.2+wv(-21),-21);c.lineTo(14+wv(-15),-15);c.lineTo(12.2+wv(-20),-20);c.lineTo(9.6+wv(-18),-18);c.closePath();fs(c,dk_lg(c,9,0,20,0,[0,'#3a1c22',1,'#1a0c10']),OUT,1.5);
  ell(c,14.4+wv(-29),-29,3.6,2.1);fs(c,'#d0d6c4',OUT,.9);ell(c,14.4+wv(-29),-29,1.5,1.7);c.fillStyle='#c8202a';c.fill();
  line(c,7.6,-38.6,20.8,-38.6,OUT,3.4);line(c,7.6,-38.6,20.8,-38.6,'#5a3a2a',1.6);
  dk_rim(c,[0,'#55484f',.5,'#342a30',1,'#1a1418']);ell(c,0,-43,25.5,7.5);fs(c,dk_lg(c,-25,-50,25,-36,[0,'#4e4248',1,'#2a2228']),OUT,2);ell(c,0,-43,19,5.2);c.fillStyle='rgba(120,30,30,.16)';c.fill();
  /* iron spikes for merlons, a head on one */
  for(const a of[3.5,4.15,5.27,5.92]){const x=Math.cos(a)*24,y=-43+Math.sin(a)*7,h=a===4.15?16:11;c.beginPath();c.moveTo(x-2.6,y+1);c.lineTo(x,y-h);c.lineTo(x+2.6,y+1);c.closePath();fs(c,dk_lg(c,x-3,0,x+3,0,[0,'#7a6e76',1,'#3a3238']),OUT,1.3)}
  tJ_skulls(c,[[Math.cos(4.15)*24,-43+Math.sin(4.15)*7-6,.62]]);
  /* skulls heaped at its foot */
  tJ_skulls(c,[[-27.5,3.6,.7],[-20.5,6.8,.82],[-13,8.6,.74],[13.4,8.6,.76],[20.6,6.8,.84],[27.4,3.6,.68],[-24,9.4,.6],[24.2,9.4,.62]]);
}

/* ---------- the dragon ---------- */
function dk_wing(c,x,y,sp,rot,far,D,t){c.save();c.translate(x,y);c.rotate(rot+(far?-.2:0));const s1=(.56+.44*sp)*(far?.9:1),s2=(.72+.28*sp)*(far?.94:1);c.scale(s1,s2);
  const E=[-12,-17],Wr=[-24,-27],T=[[-11,-51],[-34,-47],[-51,-31],[-53,-10]],B=[-16,8];
  c.beginPath();c.moveTo(0,0);c.lineTo(E[0],E[1]);c.lineTo(Wr[0],Wr[1]);c.lineTo(T[0][0],T[0][1]);
  if(D){/* torn: a ragged trailing edge */const pts=T.concat([B]);for(let i=1;i<pts.length;i++){const p=pts[i-1],n=pts[i];for(let j=1;j<=4;j++){const u=j/4,mx=p[0]+(n[0]-p[0])*u,my=p[1]+(n[1]-p[1])*u,pull=Math.sin(u*Math.PI)*(.3+.12*Math.sin(i*7.3+j*3.1)),jx=(j%2?3:-2)*(1-u);c.lineTo(mx+(Wr[0]-mx)*pull+jx,my+(Wr[1]-my)*pull+(j%2?2:-1))}}}
  else{for(let i=1;i<T.length;i++){const p=T[i-1],n=T[i],mx=(p[0]+n[0])/2,my=(p[1]+n[1])/2;c.quadraticCurveTo(mx+(Wr[0]-mx)*.3,my+(Wr[1]-my)*.3,n[0],n[1])}
    const p=T[T.length-1],mx=(p[0]+B[0])/2,my=(p[1]+B[1])/2;c.quadraticCurveTo(mx+(Wr[0]-mx)*.2+4,my+(Wr[1]-my)*.2,B[0],B[1])}
  c.closePath();
  if(D)fs(c,dk_lg(c,-50,-45,0,0,[0,far?'rgba(26,14,20,.92)':'rgba(40,22,30,.94)',1,far?'rgba(46,22,30,.92)':'rgba(72,32,40,.94)']),OUT,1.5);
  else{const g=c.createRadialGradient(Wr[0],Wr[1],2,Wr[0],Wr[1],56);g.addColorStop(0,far?'#b8434a':'#e9705e');g.addColorStop(.5,far?'#8a2832':'#bb3a40');g.addColorStop(1,far?'#4e121c':'#6e1a26');fs(c,g,OUT,1.8);
    c.strokeStyle=far?'rgba(255,170,150,.12)':'rgba(255,190,160,.26)';c.lineWidth=1;c.beginPath();for(let i=0;i<T.length-1;i++){const m=[(T[i][0]+T[i+1][0])/2,(T[i][1]+T[i+1][1])/2];c.moveTo(Wr[0],Wr[1]);c.quadraticCurveTo((Wr[0]+m[0])/2+2,(Wr[1]+m[1])/2,m[0]*.92+Wr[0]*.08,m[1]*.92+Wr[1]*.08)}c.stroke()}
  if(D){c.strokeStyle='rgba(150,90,90,.35)';c.lineWidth=1;c.beginPath();c.moveTo(-30,-36);c.lineTo(-36,-24);c.lineTo(-33,-18);c.moveTo(-40,-14);c.lineTo(-30,-6);c.stroke()}
  const bc=D?(far?BONE2:BONE):(far?'#5a141a':'#7a2024'),bone=(x0,y0,x1,y1,w)=>{line(c,x0,y0,x1,y1,OUT,w+2.2);line(c,x0,y0,x1,y1,bc,w)};
  bone(0,0,E[0],E[1],D?3.2:4.4);bone(E[0],E[1],Wr[0],Wr[1],D?2.8:3.8);for(const p of T)bone(Wr[0],Wr[1],p[0],p[1],D?1.7:2.1);
  if(D){c.beginPath();for(const p of[E,Wr]){c.moveTo(p[0]+2.4,p[1]);c.arc(p[0],p[1],2.4,0,TAU)}fs(c,BONE,OUT,1)}
  c.beginPath();c.moveTo(Wr[0]-1.5,Wr[1]-.5);c.lineTo(Wr[0]+2,Wr[1]-8);c.lineTo(Wr[0]+3.4,Wr[1]-1);c.closePath();fs(c,D?BONE:'#f6eedc',OUT,1.1);
  c.restore()}
function dk_head(c,a,open,D,t,hot){c.save();c.translate(24,-88);c.rotate(a);
  /* horns, behind */
  c.beginPath();c.moveTo(-5.4,-5);c.bezierCurveTo(-9.6,-11.4,-15.6,-14.4,-22,-13.2);c.bezierCurveTo(-16.6,-11,-12.4,-8,-8.6,-1.6);c.closePath();
  c.moveTo(-1.4,-7.6);c.bezierCurveTo(-4.6,-14.4,-8.6,-18.6,-14.6,-20.4);c.bezierCurveTo(-10.4,-16.4,-7.4,-12.2,-4.6,-4.4);c.closePath();
  fs(c,D?dk_lg(c,-20,-18,-4,-4,[0,'#2e2420',1,'#6a5a48']):dk_lg(c,-20,-18,-4,-4,[0,'#fff8e4',.55,'#e2d2a8',1,'#a8966c']),OUT,1.4);
  c.strokeStyle=D?'rgba(20,10,10,.6)':'rgba(120,100,60,.55)';c.lineWidth=.9;c.beginPath();for(const q of[[-12,-12.6,-11,-9.4],[-16,-13.4,-15.4,-11],[-8,-15.6,-6.4,-13],[-11,-18,-9.4,-16]]){c.moveTo(q[0],q[1]);c.lineTo(q[2],q[3])}c.stroke();
  /* the mouth's inside, then the jaw */
  const ja=open*.55,lx=-3+Math.cos(ja)*20.5,ly=2.2+Math.sin(ja)*20.5;
  if(open>.04){c.beginPath();c.moveTo(-2.6,2.2);c.lineTo(19.2,1.4);c.lineTo(lx,ly);c.closePath();c.fillStyle=hot>0?(D?'#ff8a40':'#ffd36b'):'#4a0c10';c.fill();if(hot>0)glow(c,13,4.5,20,D?'255,120,50':'255,210,110',.85*hot)}
  c.save();c.translate(-3,2.2);c.rotate(ja);
  c.beginPath();c.moveTo(0,-.6);c.bezierCurveTo(6,-.2,13,0,20.6,.2);c.lineTo(20,2.8);c.bezierCurveTo(13,4.6,5,5,.4,4);c.bezierCurveTo(-2.2,3.4,-2.8,1.2,0,-.6);c.closePath();
  fs(c,D?dk_lg(c,0,-1,0,5,[0,'#e8e0c8',1,'#a89e86']):dk_lg(c,0,-1,0,5,[0,'#f2c477',1,'#c47a38']),OUT,1.5);
  if(open>.04||D){c.beginPath();for(const x of D?[5,8.5,12,15.5,18.5]:[8,12,16]){c.moveTo(x-1.2,-.1);c.lineTo(x,-2.4);c.lineTo(x+1.2,-.1)}fs(c,'#fffaf0',OUT,.7)}
  c.restore();
  /* the head */
  c.beginPath();c.moveTo(-8.6,-1);c.bezierCurveTo(-8.6,-7.6,-3,-10.6,3,-10.1);c.bezierCurveTo(8,-9.7,11.6,-7.5,14.6,-5.3);c.bezierCurveTo(16.9,-3.9,19.1,-2.3,19.7,.2);c.lineTo(19.5,1.7);
  c.bezierCurveTo(13,2.1,6,2.3,-1,3.1);c.bezierCurveTo(-5.4,3.5,-8.6,2.5,-8.6,-1);c.closePath();
  fs(c,D?dk_lg(c,-8,-10,8,3,[0,'#f4eedb',.6,'#d8d0b8',1,'#9c947e']):dk_lg(c,-8,-10,8,3,[0,'#f06a4e',.5,'#c63b2f',1,'#86221e']),OUT,2);
  if(D){/* a skull: the socket burns, the nose is a hole, cracks */
    ell(c,4.6,-5.2,3.6,2.8);c.fillStyle='#1b0b0e';c.fill();glow(c,4.8,-5.2,9,'255,90,40',.7+.3*hot);ell(c,5,-5.2,1.4,1.2);c.fillStyle='#ff9a5a';c.fill();
    c.beginPath();c.moveTo(14.4,-3.6);c.lineTo(17.4,-2.4);c.lineTo(14.6,-1.2);c.closePath();c.fillStyle='#1b0b0e';c.fill();
    c.strokeStyle='rgba(60,40,30,.6)';c.lineWidth=.9;c.beginPath();c.moveTo(-4,-8);c.lineTo(-2,-5);c.lineTo(-3.6,-2.6);c.moveTo(9,-8.6);c.lineTo(10,-6);c.stroke();
    c.beginPath();for(const x of[4,7.5,11,14.5,17.4]){c.moveTo(x-1.2,2.3);c.lineTo(x,4.6);c.lineTo(x+1.2,2.2)}fs(c,'#fffaf0',OUT,.7)}
  else{c.strokeStyle='rgba(255,170,140,.75)';c.lineWidth=1.3;c.beginPath();c.moveTo(1,-9.2);c.quadraticCurveTo(9,-8.6,16,-4);c.stroke();
    c.beginPath();c.moveTo(-1,-7.8);c.quadraticCurveTo(4,-11,9.6,-7.4);c.strokeStyle=OUT;c.lineWidth=2.4;c.stroke();
    ell(c,4.8,-5.6,2.9,2);fs(c,'#ffd84a',OUT,1.1);ell(c,5.2,-5.6,.65,1.6);c.fillStyle='#2b0a06';c.fill();glow(c,4.8,-5.6,7,'255,210,80',.45);
    ell(c,16.6,-2.8,1.3,.75);c.fillStyle=OUT;c.fill();
    if(open>.04){c.beginPath();for(const x of[7,10.5,14,17]){c.moveTo(x-1.1,2.1);c.lineTo(x,4.4);c.lineTo(x+1.1,1.9)}fs(c,'#fffaf0',OUT,.7)}
    /* a curl of smoke from the nostril when it rests */
    else{const u=(t*.7)%1;c.fillStyle=`rgba(200,190,190,${.35*(1-u)})`;ell(c,18+u*3,-5-u*9,1.6+u*2.4,1.6+u*2.4);c.fill()}}
  c.beginPath();c.moveTo(-6.6,1.6);c.lineTo(-14,3.6);c.lineTo(-7.2,4.4);c.closePath();c.moveTo(-4.2,3.4);c.lineTo(-10.4,7.6);c.lineTo(-2.6,5.4);c.closePath();fs(c,D?BONE2:'#8a2420',OUT,1.1);
  c.restore()}
function dk_dragon(c,st,D,fly){const t=st.t||0,q=st.q||{},aim=st.aim==null?-.35:st.aim,f=q.f||(Math.cos(aim)<0?-1:1),a=dk_ang(aim,f),land=fly?0:(q.land||0),
    br=q.br>0,vol=q.vol>0,rear=Math.max(q.rear||0,vol?1:0),hot=br?1:vol?.7:0,open=br?.82+.18*Math.sin(t*31):vol?.7:rear>0?.45*rear:0;
  c.save();c.scale(f,1);c.lineJoin='round';c.lineCap='round';
  if(!fly){c.fillStyle=`rgba(30,20,30,${.3*(1-land)})`;ell(c,-2,-44,20*(1-land*.5),4.6);c.fill()}
  if(land>0){const u=land*land;c.translate(-56*u,-175*u)}
  let sp,ro;if(fly||land>0){sp=1;ro=Math.sin(t*15)*.6-.12}else if(br){sp=.85;ro=-.2+Math.sin(t*9)*.05}else if(rear>0){sp=1;ro=-.38-Math.sin(t*12)*.08}else{sp=.36+.05*Math.sin(t*1.6);ro=Math.sin(t*1.6)*.04}
  dk_wing(c,7,-72,sp,ro,true,D,t);
  /* the tail over the rim */
  const sw=Math.sin(t*1.8)*2.2,TP=DK_TAIL.map((p,i)=>i>=4?[p[0]+sw*(i-3)*.4,p[1]]:p);
  if(D){for(let i=0;i<TP.length-1;i++)for(const s of[0,.5]){const x=TP[i][0]+(TP[i+1][0]-TP[i][0])*s,y=TP[i][1]+(TP[i+1][1]-TP[i][1])*s,w=(DK_TW[i]+(DK_TW[i+1]-DK_TW[i])*s)*.36;c.beginPath();c.ellipse(x,y,w+.6,w,Math.atan2(TP[i+1][1]-TP[i][1],TP[i+1][0]-TP[i][0]),0,TAU);fs(c,BONE,OUT,1.1)}}
  else{dk_tube(c,TP,DK_TW);fs(c,dk_lg(c,-30,-50,-10,-20,[0,'#d4473a',.6,'#a92e28',1,'#7a1e1c']),OUT,2);dk_edge(TP,DK_TW,-1,(x,y,nx,ny,tx,ty)=>{line(c,x-nx*1.4,y-ny*1.4,x-nx*1.4+tx*2.4,y-ny*1.4+ty*2.4,'rgba(255,200,120,.45)',1.2)})}
  {const e=TP[TP.length-1];c.save();c.translate(e[0],e[1]);c.rotate(.12);c.beginPath();c.moveTo(-1.5,0);c.lineTo(3.8,-4.6);c.lineTo(9.4,0);c.lineTo(3.8,4.6);c.closePath();fs(c,D?BONE2:'#8a2420',OUT,1.4);c.restore()}
  dk_wing(c,1,-68,sp,ro+.06,false,D,t);
  /* the haunch and the hind foot */
  if(D){line(c,-12,-52,-5,-49,OUT,5);line(c,-12,-52,-5,-49,BONE,3);line(c,-5,-49,-1,-45.6,OUT,4.4);line(c,-5,-49,-1,-45.6,BONE2,2.4);c.beginPath();c.arc(-5,-49,2.2,0,TAU);fs(c,BONE,OUT,1)}
  else{c.save();c.translate(-7,-52.4);c.rotate(-.35);ell(c,0,0,10.6,8.6);fs(c,dk_lg(c,-8,-8,8,8,[0,'#e8604a',.6,'#b23428',1,'#7e2220']),OUT,2);c.strokeStyle='rgba(255,170,140,.5)';c.lineWidth=1.2;c.beginPath();c.arc(0,0,6.4,3.6,4.9);c.stroke();c.restore();
    ell(c,-1,-45.6,6.4,2.7);fs(c,'#a92e28',OUT,1.6)}
  c.beginPath();for(const x of[3,5.6,8.2]){c.moveTo(x-1.4,-46.6);c.lineTo(x+2.2,-44.4);c.lineTo(x-.2,-44.8)}fs(c,D?BONE:'#f6eedc',OUT,.9);
  /* the body */
  if(D){dk_tube(c,DK_BODY,DK_BW);c.fillStyle='rgba(18,8,12,.62)';c.fill();
    const hx=1.5,hy=-59.5,pk=.62+.22*Math.sin(t*4)+.4*hot;glow(c,hx,hy,15+5*hot,'255,100,40',.75*pk);c.beginPath();c.ellipse(hx,hy,3.6+hot,2.8+hot*.6,0,0,TAU);c.fillStyle=`rgba(255,${170+60*hot|0},90,${.85*pk})`;c.fill();
    const top=[],bot=[];dk_edge(DK_BODY,DK_BW,1,(x,y)=>top.push([x,y]));dk_edge(DK_BODY,DK_BW,-1,(x,y)=>bot.push([x,y]));
    for(let i=0;i<top.length;i++){const p=top[i],b=bot[i],cx=(p[0]+b[0])/2+4,cy=(p[1]+b[1])/2+1;c.beginPath();c.moveTo(p[0],p[1]);c.quadraticCurveTo(cx,cy,b[0],b[1]);c.strokeStyle=OUT;c.lineWidth=3.4;c.stroke();c.strokeStyle=i%2?BONE2:BONE;c.lineWidth=1.8;c.stroke()}
    c.beginPath();c.moveTo(bot[0][0],bot[0][1]);for(const b of bot)c.lineTo(b[0],b[1]);c.strokeStyle=OUT;c.lineWidth=3;c.stroke();c.strokeStyle=BONE2;c.lineWidth=1.5;c.stroke();
    for(const p of top){c.beginPath();c.ellipse(p[0],p[1],2.6,2,0,0,TAU);fs(c,BONE,OUT,1)}}
  else{dk_tube(c,DK_BODY,DK_BW);fs(c,dk_lg(c,-6,-70,8,-50,[0,'#9e2a24',.42,'#c63b2f',.74,'#e08a4c',1,'#f2c477']),OUT,2.2);
    dk_edge(DK_BODY,DK_BW,-1,(x,y,nx,ny,tx,ty)=>{c.beginPath();c.moveTo(x-nx*1+tx*3,y-ny*1+ty*3);c.quadraticCurveTo(x-nx*4,y-ny*4,x-nx*1-tx*3,y-ny*1-ty*3);c.strokeStyle='rgba(150,80,30,.55)';c.lineWidth=1.1;c.stroke()});
    c.strokeStyle='rgba(255,180,150,.45)';c.lineWidth=1.4;c.beginPath();c.moveTo(-10,-57.5);c.quadraticCurveTo(-2,-62.5,6,-66.5);c.stroke()}
  /* the neck, the throat lit before a volley */
  if(D){for(let i=0;i<DK_NECK.length-1;i++)for(const s of[0,.5]){const x=DK_NECK[i][0]+(DK_NECK[i+1][0]-DK_NECK[i][0])*s,y=DK_NECK[i][1]+(DK_NECK[i+1][1]-DK_NECK[i][1])*s;c.beginPath();c.ellipse(x,y,3.2,2.6,Math.atan2(DK_NECK[i+1][1]-DK_NECK[i][1],DK_NECK[i+1][0]-DK_NECK[i][0]),0,TAU);fs(c,i%2?BONE2:BONE,OUT,1.1)}}
  else{dk_tube(c,DK_NECK,DK_NW);fs(c,dk_lg(c,8,-80,24,-70,[0,'#a32c26',.48,'#c63b2f',.76,'#e39a52',1,'#f2c477']),OUT,2);
    dk_edge(DK_NECK,DK_NW,-1,(x,y,nx,ny,tx,ty)=>line(c,x-nx*1.2+tx*2.2,y-ny*1.2+ty*2.2,x-nx*1.2-tx*2.2,y-ny*1.2-ty*2.2,'rgba(150,80,30,.6)',1.1))}
  if(rear>0&&!D)glow(c,17,-77,14,'255,170,60',.7*rear);
  /* spines down the back */
  {const sp=[];dk_edge(DK_BODY,DK_BW,1,(x,y,nx,ny,tx,ty)=>sp.push([x,y,nx,ny,tx,ty]));dk_edge(DK_NECK,DK_NW,1,(x,y,nx,ny,tx,ty)=>sp.push([x,y,nx,ny,tx,ty]));
    c.beginPath();sp.forEach((p,i)=>{if(i===0)return;const h=D?2.6:3.8+Math.sin(i)*.6,[x,y,nx,ny,tx,ty]=p;c.moveTo(x-tx*2,y-ty*2);c.lineTo(x+nx*h-tx*2.6,y+ny*h-ty*2.6);c.lineTo(x+tx*1.6,y+ty*1.6)});fs(c,D?BONE2:'#7a1e1c',OUT,1)}
  /* the foreleg */
  if(D){line(c,7,-60,11,-53,OUT,4.6);line(c,7,-60,11,-53,BONE,2.6);line(c,11,-53,13.4,-47.4,OUT,4);line(c,11,-53,13.4,-47.4,BONE2,2.2);c.beginPath();c.arc(11,-53,2,0,TAU);fs(c,BONE,OUT,1)}
  else{dk_tube(c,[[7,-60],[10.6,-54],[13,-48.4]],[7.4,5.8,4.8]);fs(c,dk_lg(c,6,-60,14,-48,[0,'#d4473a',1,'#962a24']),OUT,1.8)}
  ell(c,15,-46.2,4.6,2.2);fs(c,D?BONE2:'#a92e28',OUT,1.4);c.beginPath();for(const x of[16.6,19.2]){c.moveTo(x-1.2,-47.2);c.lineTo(x+2.4,-44.8);c.lineTo(x-.4,-45.2)}fs(c,D?BONE:'#f6eedc',OUT,.9);
  dk_head(c,a,open,D,t,hot);
  c.restore();
  /* the chain from the rim's ring to the foreleg (slack while it flies down) */
  if(!fly){const ax=f*13.4,ay=-38.4,bx=land>0?ax:f*14.6,by=land>0?-30:-47.6,n=4;c.save();c.strokeStyle=OUT;c.lineWidth=3;ell(c,ax,ay,2.6,2.2);c.stroke();c.strokeStyle=D?'#8a5a3a':'#8a92a2';c.lineWidth=1.4;c.stroke();
    for(let i=0;i<n;i++){const u=(i+.5)/n,x=ax+(bx-ax)*u+(land>0?Math.sin(u*Math.PI)*f*3:0),y=ay+(by-ay)*u;c.beginPath();if(i%2)c.ellipse(x,y,.9,1.8,0,0,TAU);else c.ellipse(x,y,1.8,1.1,0,0,TAU);c.strokeStyle=OUT;c.lineWidth=2.6;c.stroke();c.strokeStyle=D?'#8a5a3a':'#9aa2b2';c.lineWidth=1.2;c.stroke()}c.restore()}}
/* flying home: the dragon alone, up and away the way it faced */
function dk_flyAway(c,f,u,t){c.translate(f.x+f.f*(u*u*260+u*30),f.y-u*u*300-u*30);const s=1-u*.25;c.scale(s,s);dk_dragon(c,{t,aim:f.f>0?-.55:Math.PI+.55,q:{f:f.f}},DEAD,true)}
TOWER_ART.drake=function(c,l,st){const t=st.t||0;c.save();dk_perchL(c,t);dk_dragon(c,st,false,false);c.restore()};
DTOWER_ART.drake=function(c,l,st){const t=st.t||0,q=st.q||{};c.save();dk_perchD(c,t,q.br>0?1:0);dk_dragon(c,st,true,false);c.restore()};
