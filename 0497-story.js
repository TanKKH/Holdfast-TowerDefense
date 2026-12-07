/* ================= the opening story =================
   Five painted scenes for STORY in 05-ui.js (captions and timings there), Canvas 2D in the game's own style, built in depth. Static layers are painted
   once into canvases (the story canvas is 1920 x 1080 for a 1280 x 720 stage) and slid at different speeds; everything that moves is drawn each frame.
   STORY_ART.fx[i] tells the graphics pass (0496-gfx.js) each scene's grade, lights, god rays, sparks and floating points. */
const STORY_ART=(()=>{
let K=1.5;const cache={};   /* K: the story canvas's pixels a stage unit (1.5, or more on Ultra, setK); the painted layers are made again when it changes */
function layer(name,w,h,draw){let L=cache[name];if(!L){const c=document.createElement('canvas');c.width=Math.ceil(w*K);c.height=Math.ceil(h*K);const x=c.getContext('2d');x.scale(K,K);x.lineJoin='round';x.lineCap='round';draw(x,w,h);L=cache[name]={c,w,h}}return L}
const put=(c,L,x,y)=>c.drawImage(L.c,x,y,L.w,L.h);
const lin=(c,x0,y0,x1,y1,st)=>{const g=c.createLinearGradient(x0,y0,x1,y1);for(const s of st)g.addColorStop(s[0],s[1]);return g};
const vg=(c,y0,y1,st)=>lin(c,0,y0,0,y1,st);
const rad=(c,x,y,r,st,r0)=>{const g=c.createRadialGradient(x,y,r0||0,x,y,r);for(const s of st)g.addColorStop(s[0],s[1]);return g};
const wave=(seed,n)=>{const R=rng(seed),q=[];for(let i=0;i<(n||5);i++)q.push([R()*TAU,.7+R()*1.6]);return x=>{let v=0,a=0;q.forEach((p,i)=>{const f=Math.pow(2.1,i);v+=Math.sin(x*p[1]*f*.0042+p[0])/f;a+=1/f});return v/a}};
/* a cumulus: one path of overlapping circles on a flat bottom, light on top and warm or dark underneath */
function cloud(c,x,y,w,h,R,top,bot,shade){const n=Math.max(4,Math.round(w/24)),q=[];for(let i=0;i<n;i++){const t=i/(n-1),r=h*(.4+.6*Math.sin(t*Math.PI))*(.75+R()*.45);q.push([x-w/2+t*w+(R()-.5)*8,y-r*.32,r])}
  const path=dy=>{c.beginPath();for(const b of q){c.moveTo(b[0]+b[2],b[1]+dy);c.arc(b[0],b[1]+dy,b[2],0,TAU)}c.moveTo(x+w/2+h*.2,y+dy);c.ellipse(x,y+dy,w/2+h*.2,h*.26,0,0,TAU)};
  c.save();c.shadowBlur=h*.45;if(shade){c.shadowColor=shade;path(h*.2);c.fillStyle=shade;c.fill()}c.shadowColor=bot;path(0);c.fillStyle=vg(c,y-h*1.15,y+h*.3,[[0,top],[1,bot]]);c.fill();c.restore()}
/* a mountain range: peaks [x, height, half-width], each its own shape drawn tallest (farthest) first, lit from the left with the shadow
   ending on a curved spur, snow above the height snow, gullies, haze at the foot */
function range(c,x0,x1,base,peaks,col,snow,haze,R){
  const yAt=x=>{let y=0;for(const p of peaks){const d=Math.abs(x-p[0])/p[2];if(d<1){const v=p[1]*Math.pow(1-d,1.25);if(v>y)y=v}}return base-y},top=base-Math.max(...peaks.map(p=>p[1]));
  for(const p of peaks.slice().sort((a,b)=>b[1]-a[1])){const pt=base-p[1],ax=p[0]+(R()-.5)*p[2]*.12,pts=[];
    for(let i=0;i<=28;i++){const t=i/14-1,x=p[0]+t*p[2],sh=Math.pow(1-Math.abs(t),1.25),j=i&&i<28?(R()-.5)*p[1]*.05*sh+Math.sin(x*.21)*1.2:0;pts.push([x+(i===14?ax-p[0]:0),base-p[1]*sh+j])}
    const shape=()=>{c.beginPath();c.moveTo(pts[0][0],base+80);for(const q of pts)c.lineTo(q[0],q[1]);c.lineTo(pts[28][0],base+80);c.closePath()};
    shape();c.fillStyle=vg(c,pt,base+80,[[0,col[0]],[1,col[1]]]);c.fill();c.save();shape();c.clip();
    if(snow&&p[1]>snow){const sl=pt+p[1]*.32;c.beginPath();c.moveTo(p[0]-p[2],pt-30);c.lineTo(p[0]+p[2],pt-30);for(let x=p[0]+p[2];x>=p[0]-p[2];x-=7)c.lineTo(x,sl+(R()-.4)*14+Math.abs(x-p[0])*.18);c.closePath();c.fillStyle=vg(c,pt,sl+12,[[0,'#ffffff'],[1,'#e2ebf7']]);c.fill()}
    const sx=p[0]+p[2]*(.12+R()*.12);c.beginPath();c.moveTo(pts[14][0],pts[14][1]);for(let i=15;i<=28;i++)c.lineTo(pts[i][0],pts[i][1]);c.lineTo(pts[28][0],base+80);c.lineTo(sx,base+80);
    c.quadraticCurveTo(pts[14][0]+(sx-pts[14][0])*.2+p[2]*.08,pt+p[1]*.45,pts[14][0],pts[14][1]);c.closePath();c.fillStyle=col[2];c.fill();
    c.strokeStyle='rgba(255,255,255,.22)';c.lineWidth=1.6;c.beginPath();for(let i=1;i<=14;i++)i===1?c.moveTo(pts[i][0],pts[i][1]+1.5):c.lineTo(pts[i][0],pts[i][1]+1.5);c.stroke();
    c.strokeStyle=col[3];c.lineWidth=1.3;for(let j=0;j<7;j++){const gx=p[0]+(R()-.5)*p[2]*1.1;let x=gx,y=yAt(gx)+3;c.beginPath();c.moveTo(x,y);for(let k=0;k<6;k++){x+=(R()-.5)*8+(gx>p[0]?2.5:-2.5);y+=6+R()*9;c.lineTo(x,y)}c.stroke()}
    c.restore()}
  c.save();c.beginPath();c.moveTo(x0,base+80);for(let x=x0;x<=x1;x+=3)c.lineTo(x,yAt(x));c.lineTo(x1,base+80);c.closePath();c.clip();
  c.fillStyle=vg(c,top,base+80,[[0,`rgba(${haze},0)`],[.6,`rgba(${haze},.1)`],[.88,`rgba(${haze},.5)`],[1,`rgba(${haze},.9)`]]);c.fillRect(x0,top-10,x1-x0,base+90-top);c.restore();return yAt}
/* rolling ground: returns its height function */
function hills(c,x0,x1,base,amp,f,top,bot){const yAt=x=>base-amp*f(x);c.beginPath();c.moveTo(x0,base+400);for(let x=x0;x<=x1;x+=4)c.lineTo(x,yAt(x));c.lineTo(x1,base+400);c.closePath();c.fillStyle=vg(c,base-amp,base+amp*2,[[0,top],[1,bot]]);c.fill();return yAt}
function roundTree(c,x,y,s,R,dark,mid,lite){c.fillStyle='rgba(30,40,20,.25)';ell(c,x+3*s,y,9*s,3*s);c.fill();c.fillStyle='#5a3d26';c.fillRect(x-1.4*s,y-7*s,2.8*s,7*s);
  c.fillStyle=dark;ell(c,x,y-12*s,9*s,9*s);c.fill();c.fillStyle=mid;ell(c,x-2*s,y-14*s,7*s,7*s);c.fill();c.fillStyle=lite;ell(c,x-3.5*s,y-16.5*s,3.4*s,3*s);c.fill()}
function fire(c,x,y,s,t,i){const f=.75+.25*Math.sin(t*11+i*2.1),g=Math.sin(t*7+i*1.3);glow(c,x,y-18*s,50*s,'255,130,40',.5*f);
  for(const L of[[1,'#c8361a'],[.8,'#ff7a2a'],[.56,'#ffc24d'],[.3,'#fff2c0']]){const k=L[0];c.fillStyle=L[1];c.beginPath();c.moveTo(x-12*s*k,y);
    c.bezierCurveTo(x-17*s*k,y-16*s*k,x-6*s*k+g*2*s,y-(24+f*12)*s*k,x+g*4*s,y-(40+f*16)*s*k);c.bezierCurveTo(x+4*s*k,y-26*s*k,x+16*s*k,y-20*s*k,x+12*s*k,y);c.closePath();c.fill()}}
const PUFF={};function puff(col){let p=PUFF[col];if(!p){p=PUFF[col]=document.createElement('canvas');p.width=p.height=64;const x=p.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,`rgba(${col},1)`);g.addColorStop(.5,`rgba(${col},.8)`);g.addColorStop(1,`rgba(${col},0)`);x.fillStyle=g;x.fillRect(0,0,64,64)}return p}
function smoke(c,x,y,t,n,spread,rise,col,a,seed,wind){const p=puff(col);for(let i=0;i<n;i++){const ph=(t*.09+i/n+(seed||0))%1,r=(8+ph*spread)*1.4,px=x+Math.sin(i*2.3+t*.5)*ph*spread*.35+ph*ph*(wind||0),py=y-ph*rise;
  c.globalAlpha=a*(1-ph)*Math.min(1,ph*6);c.drawImage(p,px-r,py-r,r*2,r*2)}c.globalAlpha=1}
function birds(c,t,n,y0,sp,col,s){c.strokeStyle=col;c.lineWidth=1.8*s;c.lineCap='round';for(let j=0;j<n;j++){const bx=((t*sp+j*370)%(W+300))-150,by=y0+j*34+Math.sin(t*.6+j*2)*10;
  for(let i=0;i<5;i++){const x=bx-Math.abs(i-2)*14*s,y=by+(i-2)*8*s,fl=Math.sin(t*8+i*1.3+j)*3.5*s;c.beginPath();c.moveTo(x-7*s,y-fl);c.quadraticCurveTo(x-3*s,y-2*s,x,y);c.quadraticCurveTo(x+3*s,y-2*s,x+7*s,y-fl);c.stroke()}}}
/* a road as a centre line with a width at each point (Catmull-Rom through the points) */
function road(pts){const P=[];for(let i=0;i<pts.length-1;i++){const a=pts[Math.max(0,i-1)],b=pts[i],c2=pts[i+1],d=pts[Math.min(pts.length-1,i+2)];
    for(let k=0;k<16;k++){const t=k/16,t2=t*t,t3=t2*t,f=(p0,p1,p2,p3)=>.5*(2*p1+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t2+(-p0+3*p1-3*p2+p3)*t3);P.push([f(a[0],b[0],c2[0],d[0]),f(a[1],b[1],c2[1],d[1]),f(a[2],b[2],c2[2],d[2])])}}
  P.push(pts[pts.length-1]);const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  const at=s=>{const d=s*L[L.length-1];let i=1;while(i<L.length-1&&L[i]<d)i++;const u=(d-L[i-1])/(L[i]-L[i-1]||1),a=P[i-1],b=P[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return{x:a[0]+(b[0]-a[0])*u,y:a[1]+(b[1]-a[1])*u,w:a[2]+(b[2]-a[2])*u,tx:(b[0]-a[0])/l,ty:(b[1]-a[1])/l}};
  return{P,at}}
function paintRoad(c,rd,col,edge,rut){const P=rd.P,side=k=>P.map((p,i)=>{const q=P[Math.min(P.length-1,i+1)],o=P[Math.max(0,i-1)],dx=q[0]-o[0],dy=q[1]-o[1],l=Math.hypot(dx,dy)||1;return[p[0]-dy/l*p[2]*k,p[1]+dx/l*p[2]*k]});
  const strip=(k0,k1)=>{const a=side(k0),b=side(k1).reverse();c.beginPath();c.moveTo(a[0][0],a[0][1]);for(const p of a)c.lineTo(p[0],p[1]);for(const p of b)c.lineTo(p[0],p[1]);c.closePath()};
  strip(-.6,.6);c.fillStyle=edge;c.fill();strip(-.5,.5);c.fillStyle=col;c.fill();
  for(const k of[-.24,.24]){const a=side(k);c.beginPath();a.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.strokeStyle=rut;c.lineWidth=2;c.stroke()}
  const R=rng(9);for(let i=0;i<220;i++){const p=P[(R()*P.length)|0],o=(R()-.5)*p[2]*.9;c.fillStyle=R()<.5?'rgba(120,90,50,.35)':'rgba(255,250,230,.4)';ell(c,p[0]+o,p[1]+(R()-.5)*p[2]*.25,.8+p[2]*.02*R()*2,.6+p[2]*.012);c.fill()}}

/* ---------- characters and buildings the story needs ---------- */
function horse(c,walk,t){const leg=(x,ph,dark)=>{const a=Math.sin(walk+ph)*.38,kx=x+Math.sin(a)*12,ky=-18,hx=kx+Math.sin(a*1.4-.2)*10,hy=0;
    c.lineCap='round';for(const [w,col] of[[8,OUT],[5,dark?'#6a4024':'#875632']]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,-36);c.lineTo(kx,ky);c.lineTo(hx,hy-2);c.stroke()}c.fillStyle=OUT;ell(c,hx,hy-1,4,2.6);c.fill()};
  leg(-20,Math.PI,true);leg(24,0,true);
  c.beginPath();c.moveTo(-32,-50);c.quadraticCurveTo(-46,-46,-46,-22);c.quadraticCurveTo(-40,-40,-30,-44);c.closePath();fs(c,'#3a2418',OUT,2);
  ell(c,0,-44,34,15);fs(c,'#9a6638',OUT,2.6);c.fillStyle='rgba(255,230,190,.25)';ell(c,-4,-52,24,5);c.fill();
  poly(c,[22,-52,36,-82,48,-80,40,-48]);fs(c,'#9a6638',OUT,2.4);c.save();c.translate(48,-80);c.rotate(.55);ell(c,4,0,15,8);fs(c,'#9a6638',OUT,2.4);ell(c,13,1,6,6);fs(c,'#7a4c2a',OUT,1.6);c.restore();
  poly(c,[38,-88,41,-98,45,-87]);fs(c,'#7a4c2a',OUT,1.6);c.fillStyle=OUT;ell(c,50,-82,1.8,1.8);c.fill();
  c.strokeStyle='#3a2418';c.lineWidth=5;c.beginPath();c.moveTo(38,-86);c.quadraticCurveTo(28,-74,22,-54);c.stroke();
  leg(-14,Math.PI+1.4,false);leg(30,1.4,false);c.strokeStyle='#5a3418';c.lineWidth=3;c.beginPath();c.moveTo(22,-48);c.quadraticCurveTo(30,-62,40,-60);c.stroke()}
function wagon(c,roll,t){c.strokeStyle=OUT;c.lineWidth=5;c.beginPath();c.moveTo(48,-36);c.lineTo(98,-46);c.stroke();c.strokeStyle='#8a5c30';c.lineWidth=2.6;c.stroke();
  rr(c,-66,-58,118,30,4);fs(c,'#a8723e',OUT,2.6);c.strokeStyle='rgba(60,30,10,.4)';c.lineWidth=1.4;c.beginPath();for(const y of[-48,-38]){c.moveTo(-64,y);c.lineTo(50,y)}c.stroke();
  const sack=(x,y,s,col)=>{c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.moveTo(-12,0);c.quadraticCurveTo(-15,-18,-6,-24);c.lineTo(6,-24);c.quadraticCurveTo(15,-18,12,0);c.closePath();fs(c,col,OUT,2);
    c.strokeStyle='#8a6a3a';c.lineWidth=2;c.beginPath();c.moveTo(-6,-22);c.lineTo(6,-22);c.stroke();c.fillStyle='rgba(255,255,255,.25)';ell(c,-4,-12,3,6);c.fill();c.restore()};
  sack(-48,-56,1,'#e9d7a6');sack(-24,-56,1.1,'#f0e1b6');sack(2,-56,1,'#e2cd98');sack(26,-56,.95,'#efdcae');sack(-36,-74,.95,'#f3e4bd');sack(-10,-76,1,'#e6d3a2');sack(14,-73,.9,'#ead8a8');
  rr(c,34,-82,16,26,4);fs(c,'#9a6a3a',OUT,2);c.strokeStyle='#5a5a6a';c.lineWidth=2;c.beginPath();c.moveTo(34,-74);c.lineTo(50,-74);c.moveTo(34,-63);c.lineTo(50,-63);c.stroke();
  for(const x of[-40,28]){c.save();c.translate(x,-17);c.beginPath();c.arc(0,0,17,0,TAU);fs(c,'#6e4a28',OUT,3);c.rotate(roll);c.strokeStyle='#4a3018';c.lineWidth=2.4;c.beginPath();for(let i=0;i<6;i++){const a=i/6*TAU;c.moveTo(0,0);c.lineTo(Math.cos(a)*14,Math.sin(a)*14)}c.stroke();c.restore();c.beginPath();c.arc(x,-17,4,0,TAU);fs(c,'#c9a24a',OUT,1.5)}}
function windmill(c,x,y,s,t){c.save();c.translate(x,y);c.scale(s,s);poly(c,[-14,0,-9,-50,9,-50,14,0]);fs(c,'#efe2c4',OUT,2);c.fillStyle='rgba(120,90,60,.22)';poly(c,[3,0,3,-50,9,-50,14,0]);c.fill();
  poly(c,[-12,-48,0,-64,12,-48]);fs(c,'#9a4a2e',OUT,2);rr(c,-3.5,-14,7,14,3);fs(c,'#6a4428',OUT,1.4);rr(c,-3,-36,6,7,1.5);fs(c,'#4a3a5a',OUT,1.2);
  c.translate(0,-50);c.rotate(t*.9);for(let i=0;i<4;i++){c.rotate(TAU/4);c.fillStyle='#d9c79e';c.fillRect(2,-3.5,34,7);c.strokeStyle='#6a4a2a';c.lineWidth=1.2;c.strokeRect(2,-3.5,34,7);c.beginPath();for(let k=8;k<36;k+=6){c.moveTo(k,-3.5);c.lineTo(k,3.5)}c.stroke()}
  c.beginPath();c.arc(0,0,3,0,TAU);fs(c,'#6a4428',OUT,1.2);c.restore()}
function castle(c,x,y,s,t,warm){c.save();c.translate(x,y);c.scale(s,s);
  const wall=(x0,x1,h)=>{c.fillStyle=vg(c,-h,0,[[0,'#d2d5df'],[1,'#9097ad']]);c.fillRect(x0,-h,x1-x0,h);c.strokeStyle=OUT;c.lineWidth=2.4;c.strokeRect(x0,-h,x1-x0,h);
    for(let xx=x0;xx<x1-6;xx+=16){rr(c,xx,-h-9,10,10,1.5);fs(c,'#c7cbd7',OUT,2)}c.strokeStyle='rgba(40,40,70,.18)';c.lineWidth=1.2;c.beginPath();for(let yy=-h+10;yy<0;yy+=10)for(let xx=x0+((yy/10)%2?8:0);xx<x1;xx+=18){c.moveTo(xx,yy);c.lineTo(xx+12,yy)}c.stroke()};
  c.save();c.translate(0,-30);c.scale(1.25,1.25);drawTower(c,'bastion',3,{t,fire:0});c.restore();
  wall(-120,120,46);rr(c,-18,-40,36,40,16);fs(c,'#3a2a22',OUT,2.4);c.strokeStyle='rgba(200,200,220,.45)';c.lineWidth=1.6;c.beginPath();for(let xx=-12;xx<=12;xx+=6){c.moveTo(xx,-34);c.lineTo(xx,-4)}c.stroke();
  if(warm){glow(c,0,-20,40,'255,200,110',.35)}
  for(const dx of[-128,128]){c.save();c.translate(dx,4);drawTower(c,'bastion',2,{t,fire:0});c.restore()}
  for(const q of[[-128,-118,'#c43a2e'],[128,-118,'#2f5fb8'],[0,-206,'#e8574b']]){c.strokeStyle='#5a3a24';c.lineWidth=2.6;c.beginPath();c.moveTo(q[0],q[1]+26);c.lineTo(q[0],q[1]);c.stroke();flag(c,q[0]+1,q[1],t*1.3+q[0]*.01,q[2],26,15)}
  c.restore()}
function house(c,x,y,s,R,roof,wall){c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='rgba(10,5,10,.35)';ell(c,0,2,56,8);c.fill();
  rr(c,-46,-60,92,60,2);fs(c,wall,OUT,2.4);c.strokeStyle='#4a2f22';c.lineWidth=5;c.beginPath();c.moveTo(-46,-32);c.lineTo(46,-32);c.moveTo(-16,-60);c.lineTo(-16,0);c.moveTo(16,-60);c.lineTo(16,0);c.moveTo(-46,-58);c.lineTo(-16,-34);c.moveTo(46,-58);c.lineTo(16,-34);c.stroke();
  for(const wx of[-32,31]){rr(c,wx-7,-27,14,15,2);fs(c,'#ffb347',OUT,2);c.strokeStyle=OUT;c.lineWidth=1.4;c.beginPath();c.moveTo(wx,-27);c.lineTo(wx,-12);c.moveTo(wx-7,-19.5);c.lineTo(wx+7,-19.5);c.stroke()}
  rr(c,-8,-26,16,26,7);fs(c,'#5a3a26',OUT,2);
  c.beginPath();c.moveTo(-58,-56);c.quadraticCurveTo(-30,-92,0,-112);c.quadraticCurveTo(30,-92,58,-56);c.quadraticCurveTo(0,-50,-58,-56);c.closePath();fs(c,roof,OUT,2.6);
  c.strokeStyle='rgba(60,35,15,.45)';c.lineWidth=1.3;c.beginPath();for(let i=0;i<14;i++){const a=-50+i*7.5;c.moveTo(a,-56+Math.abs(a)*.02);c.lineTo(a*.35,-100+Math.abs(a)*.4)}c.stroke();
  c.strokeStyle='rgba(255,230,170,.35)';c.lineWidth=3;c.beginPath();c.moveTo(-52,-60);c.quadraticCurveTo(-28,-90,0,-108);c.stroke();
  rr(c,24,-104,12,26,2);fs(c,'#6b5a5e',OUT,2);c.restore()}

/* ---------- the fuller pictures ----------
   Still things go into the cached layers; living things are stamped from small cached pictures (pic: one per kind, frame and pixel scale), so a crowd
   costs one drawImage a figure. Everything here draws the living world. */
const SPR=new Map();let sprPX=0;const SPRCAP=24e6,W4=4*Math.PI,md=(v,p)=>((v%p)+p)%p;   /* the pictures, oldest-used first; at most SPRCAP pixels in all */
function living(f){const d0=DEAD;DEAD=false;try{return f()}finally{DEAD=d0}}
/* remap: a colour (the figure as a flat silhouette) or [dark, rim] (a silhouette lit from behind, its rim showing up and to the left) */
function sil(cv,col){const x=cv.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,cv.width,cv.height);x.globalCompositeOperation='source-over'}
function pic(c,x,y,key,s,flip,remap,box,draw){const m=c.getTransform(),px=Math.hypot(m.a,m.b)*s,lq=Math.log2(Math.max(.1,px)),q=Math.min(3.4,Math.pow(2,px<1?Math.round(lq*2)/2:Math.round(lq*4)/4)),k=key+'|'+q.toFixed(3)+'|'+(remap||'');
  let S=SPR.get(k);if(S){SPR.delete(k);SPR.set(k,S)}else{const B=box||[-58,-96,116,110],mk=()=>{const cv=document.createElement('canvas');cv.width=Math.max(1,Math.ceil(B[2]*q));cv.height=Math.max(1,Math.ceil(B[3]*q));
      const x=cv.getContext('2d');x.setTransform(q,0,0,q,-B[0]*q,-B[1]*q);x.lineJoin='round';x.lineCap='round';const r0=REMAP,d0=DEAD;REMAP=remap?()=>OUT:null;DEAD=false;try{draw(x)}finally{REMAP=r0;DEAD=d0}return cv};
    const cv=mk();if(Array.isArray(remap)){const d=mk();sil(cv,remap[1]);sil(d,remap[0]);const o=Math.max(1,q*.85);cv.getContext('2d').drawImage(d,o,o*.85)}else if(remap)sil(cv,remap);
    S={cv,B,n:cv.width*cv.height};SPR.set(k,S);sprPX+=S.n;for(const [n,o] of SPR){if(sprPX<=SPRCAP)break;SPR.delete(n);sprPX-=o.n}}
  const B=S.B;if(flip){c.save();c.translate(x,y);c.scale(-s,s);c.drawImage(S.cv,B[0],B[1],B[2],B[3]);c.restore()}else c.drawImage(S.cv,x+B[0]*s,y+B[1]*s,B[2]*s,B[3]*s)}
/* a walker: ten pictures over two strides; an idler: six over two seconds. f(c,a,t) draws the figure at the origin, feet at 0, facing right */
function walkP(c,x,y,id,f,a,s,flip,remap,box,nf){nf=nf||10;const fr=Math.floor(md(a,W4)/W4*nf);pic(c,x,y,id+'w'+nf+'.'+fr,s,flip,remap,box,g=>f(g,fr/nf*W4+.001,fr/nf*2))}
/* a silhouette lit from behind: the figure in the rim colour nudged up and left, then in the dark colour */
function rimP(c,x,y,id,f,a,s,flip,dark,rim,box){walkP(c,x,y,id,f,a,s,flip,[dark,rim],box,8)}
function idleP(c,x,y,id,f,t,s,flip,remap,box){const fr=Math.floor(md(t,2)/2*6);pic(c,x,y,id+'i'+fr,s,flip,remap,box,g=>f(g,0,fr/6*2))}
/* the game's own figures, drawn from their vector art (not the battle's low-resolution pictures) */
const EN=k=>(x,a,t)=>{const f=typeof NEW_ART!=='undefined'&&NEW_ART[k];if(f)f(x,a,0,t,{},false);else ENEMY_ART[k](x,a,0,t,{})};
const HE=k=>(x,a,t)=>HERO_ART[k](x,a,0,t),TR=k=>(x,a,t)=>TROOP_ART[k](x,a,0,t);
const EBOX=[-40,-62,86,66],TBOX=[-24,-64,52,68],FBOX=[-18,-56,36,60];   /* boxes round the figures as they walk (measured) */
/* a soft light as a stamped picture: many torches for the price of one gradient */
const GSP={};function gsp(rgb){let g=GSP[rgb];if(!g){g=GSP[rgb]=document.createElement('canvas');g.width=g.height=64;const x=g.getContext('2d'),r=x.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,`rgba(${rgb},1)`);r.addColorStop(1,`rgba(${rgb},0)`);x.fillStyle=r;x.fillRect(0,0,64,64)}return g}
function glows(c,L,rgb){if(NOGLOW||!L.length)return;const g=gsp(rgb);c.save();c.globalCompositeOperation='lighter';for(const q of L){c.globalAlpha=Math.min(1,q[3]);c.drawImage(g,q[0]-q[2],q[1]-q[2],q[2]*2,q[2]*2)}c.restore()}
/* country folk (after the city story's travellers): origin = feet, facing right, about 30 tall */
const FOLK=[{body:'#7a5a3a',hood:'#a4783e',skin:'#ecb98f',load:'sack'},{body:'#b04a3a',hood:'#f0e2c0',skin:'#ecb98f',load:'basket'},{body:'#5a6a8a',hood:'#3e4a66',skin:'#e0a880',load:'staff'},
  {body:'#2f5fb8',hood:'#c0c8d4',skin:'#ecb98f',load:'spear'},{body:'#6a7a3a',hood:'#4a5a2a',skin:'#d89a70',load:'pack'},{body:'#8a4a8a',hood:'#e8c048',skin:'#ecb98f',load:'none'},
  {body:'#3f7ab0',hood:'#f2ead8',skin:'#f0c09a',load:'basket',dress:1},{body:'#7a5a40',hood:'#5a3a22',skin:'#e0a880',load:'staff',dress:1},{body:'#c8443a',hood:'#e8c048',skin:'#ecb98f',load:'lute'},
  {body:'#4a8a5a',hood:'#d8b060',skin:'#ecb98f',load:'bundle',dress:1}];
function folk(c,kind,a,t,run){const F=FOLK[kind%FOLK.length],sw=Math.sin(a)*(run?1.7:1),bob=Math.abs(Math.cos(a))*(run?2.4:1.2);
  if(F.dress){line(c,-2,-6,-2-sw*3,0,OUT,4.2);line(c,2,-6,2+sw*3,0,OUT,4.2);line(c,-2,-6,-2-sw*3,-1,'#5a4030',2.4);line(c,2,-6,2+sw*3,-1,'#4a3424',2.4)}
  else{line(c,-2,-10,-2-sw*4,0,OUT,4.6);line(c,2,-10,2+sw*4,0,OUT,4.6);line(c,-2,-10,-2-sw*4,-1,'#5a4030',2.6);line(c,2,-10,2+sw*4,-1,'#4a3424',2.6)}
  c.save();c.translate(run?2:0,-bob);if(run)c.rotate(.14);
  if(F.load==='pack'||F.load==='bundle'){rr(c,-12,-27,9,13,3);fs(c,F.load==='bundle'?'#e8dcc0':'#8a6a3a',OUT,1.6)}
  c.beginPath();c.moveTo(-6,-22);c.quadraticCurveTo(0,-25,6,-22);if(F.dress){c.lineTo(8,-4);c.quadraticCurveTo(0,-2,-8,-4)}else{c.lineTo(7,-8);c.quadraticCurveTo(0,-6,-7,-8)}c.closePath();fs(c,F.body,OUT,1.8);
  c.fillStyle=REMAP?REMAP('rgba(0,0,0,.15)'):'rgba(0,0,0,.15)';c.fillRect(2,-22,5,F.dress?17:14);if(F.dress){c.fillStyle=REMAP?REMAP('#f2ead8'):'#f2ead8';c.fillRect(-3,-15,7,9)}
  if(run){line(c,3,-20,9,-30+sw*3,OUT,3.6);line(c,3,-20,9,-30+sw*3,F.body,2);line(c,-3,-20,-9,-28-sw*3,OUT,3.6);line(c,-3,-20,-9,-28-sw*3,F.body,2)}
  else{line(c,4,-20,6+sw*2,-12,OUT,3.6);line(c,4,-20,6+sw*2,-12,F.body,2)}
  c.beginPath();c.arc(0,-27,5,0,TAU);fs(c,F.skin,OUT,1.6);c.fillStyle=REMAP?REMAP(OUT):OUT;ell(c,2.6,-27.5,.8,1);c.fill();
  if(kind%FOLK.length===3){c.beginPath();c.arc(0,-29,5.4,Math.PI,0);fs(c,'#c0c8d4',OUT,1.4)}else{c.beginPath();c.arc(-.5,-28.5,5.6,Math.PI*1.05,-.1);c.quadraticCurveTo(-3,-26,-6,-23);c.closePath();fs(c,F.hood,OUT,1.4)}
  if(run){}else if(F.load==='sack'){c.beginPath();c.ellipse(-4,-25,6,4.5,-.4,0,TAU);fs(c,'#e9d7a6',OUT,1.6)}
  else if(F.load==='basket'){c.beginPath();c.moveTo(-1,-34);c.lineTo(9,-34);c.lineTo(8,-29);c.lineTo(0,-29);c.closePath();fs(c,'#c49a5a',OUT,1.4);c.fillStyle=REMAP?REMAP('#e85a4a'):'#e85a4a';ell(c,3,-35,1.6,1.4);c.fill();ell(c,6,-35,1.6,1.4);c.fill()}
  else if(F.load==='staff'){line(c,8,-30,9,0,OUT,3);line(c,8,-30,9,0,'#7a5432',1.6)}
  else if(F.load==='spear'){line(c,8,-44,8,0,OUT,3);line(c,8,-44,8,0,'#7a5432',1.6);poly(c,[6.4,-44,8,-50,9.6,-44]);fs(c,'#d8dde6',OUT,1)}
  else if(F.load==='lute'){c.save();c.translate(4,-15);c.rotate(-.7);line(c,0,0,14,0,OUT,3);line(c,0,0,14,0,'#7a5432',1.6);ell(c,-1,0,5,4);fs(c,'#c8903a',OUT,1.4);c.restore()}
  c.restore()}
const FOLKP=k=>(x,a,t)=>folk(x,k,a,t),RUNP=k=>(x,a,t)=>folk(x,k,a,t,1);
/* a knight on horseback (after the city story's), origin = feet, facing right */
function rider(c,a,t,col){c.save();c.scale(.5,.5);horse(c,a,t);c.restore();
  c.save();c.translate(2,-30);line(c,-2,0,4,8,OUT,4);line(c,-2,0,4,7,'#5a6070',2.4);c.beginPath();c.moveTo(-6,-14);c.lineTo(6,-14);c.lineTo(6,0);c.lineTo(-6,0);c.closePath();fs(c,col||'#2f5fb8',OUT,1.6);
  c.fillStyle='#e8c048';c.fillRect(-1.5,-13,3,12);c.beginPath();c.arc(0,-19,5,0,TAU);fs(c,'#c8ced8',OUT,1.6);c.fillStyle=OUT;c.fillRect(0,-20,5,1.4);
  line(c,4,-8,16,-40,OUT,3);line(c,4,-8,16,-40,'#7a5432',1.6);c.beginPath();c.moveTo(15.4,-38);for(let i=0;i<=4;i++){const u=i/4;c.lineTo(15.6-u*14,-38+Math.sin(t*6-u*3)*1.5*u+u*.5)}c.lineTo(15,-33);c.closePath();fs(c,'#e8c048',OUT,1);c.restore()}
const RIDERP=col=>(x,a,t)=>rider(x,a,t,col),CARTP=(x,a,t)=>{x.save();x.scale(.42,.42);x.save();x.translate(-60,0);wagon(x,a*.5,t);x.restore();x.save();x.translate(42,0);horse(x,a,t);x.restore();x.restore()};
const RBOX=[-30,-80,64,84],CBOX=[-60,-46,104,50];
/* a sheep, origin = feet, facing right, about 16 long; g 0..1 lowers the head to graze */
function sheep(c,g,dark){for(const x of[-4,-1,3,6])line(c,x,-3,x,0,OUT,2);c.beginPath();for(const b of[[-5,-7,4],[0,-8,4.6],[5,-7,4],[-2,-4,4],[3,-4,4]]){c.moveTo(b[0]+b[2],b[1]);c.arc(b[0],b[1],b[2],0,TAU)}fs(c,dark?'#5a4a44':'#f4efe2',OUT,1.4);
  c.beginPath();c.ellipse(9,-8+g*5,2.6,3.4,.5,0,TAU);fs(c,'#3a3036',OUT,1.2)}
const SHEEPP=(x,a,t)=>sheep(x,(Math.sin(t*Math.PI)+1)/2),SBOX=[-12,-16,26,18];
/* a reaper or a haymaker, f 0..1 through one swing; origin = feet, facing right */
function worker(c,f,tool,shirt){const s=Math.sin(f*TAU),bend=tool==='scythe'?.25+.15*s:.1+.25*Math.max(0,s);
  line(c,-2,-10,-4,0,OUT,4.6);line(c,2,-10,4,0,OUT,4.6);line(c,-2,-10,-4,-1,'#5a4030',2.6);line(c,2,-10,4,-1,'#4a3424',2.6);
  c.save();c.translate(0,-10);c.rotate(bend);c.beginPath();c.moveTo(-6,-12);c.quadraticCurveTo(0,-15,6,-12);c.lineTo(6,2);c.lineTo(-6,2);c.closePath();fs(c,shirt||'#e8dcc0',OUT,1.8);
  c.beginPath();c.arc(1,-17,4.6,0,TAU);fs(c,'#ecb98f',OUT,1.5);c.beginPath();c.ellipse(1,-20,7.5,2,0,0,TAU);fs(c,'#e8c870',OUT,1.2);c.beginPath();c.arc(1,-21,3.6,Math.PI,0);fs(c,'#e8c870',OUT,1.2);
  if(tool==='scythe'){c.save();c.translate(4,-8);c.rotate(.9-s*.9);line(c,0,0,0,20,OUT,3);line(c,0,0,0,20,'#8a6038',1.6);c.beginPath();c.moveTo(0,20);c.quadraticCurveTo(-10,22,-16,17);c.quadraticCurveTo(-8,20,0,18);c.closePath();fs(c,'#d8dde6',OUT,1);c.restore()}
  else if(tool==='hammer'){const k=f<.7?f/.7:1-(f-.7)/.3;c.save();c.translate(4,-8);c.rotate(-.8-k*2.2);line(c,0,0,0,16,OUT,3);line(c,0,0,0,16,'#8a6038',1.6);rr(c,-5,14,10,6,1.5);fs(c,'#7a7a8a',OUT,1.2);c.restore()}
  else{c.save();c.translate(4,-8);c.rotate(-.4-Math.max(0,s)*1.1);line(c,0,0,0,24,OUT,3);line(c,0,0,0,24,'#8a6038',1.6);line(c,-3,24,-3,30,OUT,1.4);line(c,0,24,0,30,OUT,1.4);line(c,3,24,3,30,OUT,1.4);line(c,-3,24,3,24,OUT,1.4);c.restore()}
  c.restore()}
function workP(c,x,y,id,tool,shirt,T,s,flip){const fr=Math.floor(md(T/1.6,1)*8);pic(c,x,y,'wk'+id+fr,s,flip,null,[-24,-40,48,44],g=>worker(g,fr/8,tool,shirt))}
/* a house in the city story's manner (front and a little above): base centre, width, wall height */
function chouse(x,hx,hy,w,hh,R,o){o=o||{};const d=w*(.45+R()*.2),vx=d*.35,vy=-d*.5,rh=w*(.34+R()*.18),L=hx-w/2,Rr=hx+w/2,T=hy-hh,lw=o.lw||Math.max(.8,w*.06),
  walls=o.walls||['#f6eedc','#efe2c6','#f2e6d2','#e8dccb','#f8f2e6'],roofs=o.roofs||[['#c8603a','#e88a5a','#94402a'],['#b8523a','#d8785a','#843222'],['#d27848','#f0a070','#9a4a28'],['#4a6aa8','#7a9ad0','#30487a']],
  wc=walls[(R()*walls.length)|0],rc=roofs[(R()*roofs.length)|0],gable=o.gable!=null?o.gable:R()<.45;
  x.lineWidth=lw;x.strokeStyle=OUT;
  poly(x,[Rr,hy,Rr+vx,hy+vy,Rr+vx,T+vy,Rr,T]);x.fillStyle=o.side||'#c9bfae';x.fill();x.stroke();
  if(!gable){const RL=[L+vx*.5,T+vy*.5-rh],RR=[Rr+vx*.5,T+vy*.5-rh];
    poly(x,[Rr,T,Rr+vx,T+vy,RR[0],RR[1]]);x.fillStyle=o.side||'#d8cfbe';x.fill();x.stroke();
    x.fillStyle=wc;x.fillRect(L,T,w,hh);x.strokeRect(L,T,w,hh);
    poly(x,[L-w*.06,T+lw,Rr+w*.06,T+lw,RR[0],RR[1],RL[0],RL[1]]);x.fillStyle=lin(x,0,RL[1],0,T,[[0,rc[1]],[1,rc[0]]]);x.fill();x.stroke();
    x.strokeStyle=rc[2];x.lineWidth=lw*.6;x.beginPath();for(let f=.33;f<1;f+=.33){x.moveTo(lerp(L-w*.06,RL[0],f),lerp(T,RL[1],f));x.lineTo(lerp(Rr+w*.06,RR[0],f),lerp(T,RR[1],f))}x.stroke()}
  else{const A=[hx,T-rh];poly(x,[A[0],A[1],Rr+w*.06,T+lw,Rr+w*.06+vx,T+lw+vy,A[0]+vx,A[1]+vy]);x.fillStyle=rc[2];x.fill();x.stroke();
    poly(x,[L-w*.06,T+lw,A[0],A[1],A[0]+vx,A[1]+vy,L-w*.06+vx,T+lw+vy]);x.fillStyle=rc[1];x.fill();x.stroke();
    poly(x,[L,hy,Rr,hy,Rr,T,A[0],A[1]+lw,L,T]);x.fillStyle=wc;x.fill();x.stroke();
    poly(x,[L-w*.08,T+lw*1.5,A[0],A[1]-lw,Rr+w*.08,T+lw*1.5,Rr+w*.08,T+lw*.2,A[0],A[1]-lw*2.4,L-w*.08,T+lw*.2]);x.fillStyle=rc[0];x.fill();x.stroke()}
  if(o.timber){x.strokeStyle='#6a4630';x.lineWidth=Math.max(.8,w*.05);x.beginPath();x.moveTo(L,T+hh*.45);x.lineTo(Rr,T+hh*.45);x.moveTo(L+w*.3,T);x.lineTo(L+w*.3,hy);x.moveTo(Rr-w*.3,T);x.lineTo(Rr-w*.3,hy);x.stroke()}
  const lit=o.lit,wn=w>13?2:1;for(let i=0;i<wn;i++){const wx=wn===1?hx-w*.1:L+w*(.22+i*.42),wy=T+hh*.25;x.fillStyle=lit&&R()<.8?'#ffc65a':'#4a4058';x.fillRect(wx,wy,w*.16,hh*.26)}
  if(hh>8&&R()<.6){x.fillStyle=o.door||'#6a4428';x.fillRect(hx-w*.08,hy-hh*.42,w*.16,hh*.42)}
  if(o.chim!==false&&R()<.35){const cx=hx+w*.25,cy=T-rh*.4;x.fillStyle='#9a8a7a';x.fillRect(cx,cy-w*.22,w*.12,w*.25);x.strokeStyle=OUT;x.lineWidth=lw*.8;x.strokeRect(cx,cy-w*.22,w*.12,w*.25)}
  return[hx,T-rh]}
/* a church: a nave and a tower with a spire, base centre */
function church(x,cx,by,s,R,o){o=o||{};x.save();x.translate(cx,by);x.scale(s,s);chouse(x,-14,0,40,26,R,{gable:true,roofs:[o.roof||['#8a5a48','#a87a64','#5a3a2e']],walls:[o.wall||'#ece6d8'],chim:false});
  x.fillStyle=o.wall||'#ece6d8';x.fillRect(12,-46,18,46);x.strokeStyle=OUT;x.lineWidth=2;x.strokeRect(12,-46,18,46);x.fillStyle='rgba(60,50,80,.18)';x.fillRect(24,-46,6,46);
  rr(x,17,-38,8,11,4);x.fillStyle=o.lit?'#ffc65a':'#3a3450';x.fill();x.stroke();
  poly(x,[10,-46,21,-84,32,-46]);fs(x,(o.roof||['#5a6a9a'])[0],OUT,2);x.fillStyle='rgba(0,0,0,.18)';poly(x,[21,-84,32,-46,23,-46]);x.fill();
  line(x,21,-84,21,-94,OUT,2.4);line(x,17,-90,25,-90,OUT,2.4);line(x,21,-84,21,-94,'#e8c048',1.2);line(x,17,-90,25,-90,'#e8c048',1.2);x.restore()}
/* a market stall: an awning in stripes over a table of goods, base centre */
function stall(x,cx,by,w,R,col){const h=w*.62;line(x,cx-w/2+2,by,cx-w/2+2,by-h,OUT,3.4);line(x,cx+w/2-2,by,cx+w/2-2,by-h,OUT,3.4);line(x,cx-w/2+2,by,cx-w/2+2,by-h,'#8a6038',1.8);line(x,cx+w/2-2,by,cx+w/2-2,by-h,'#8a6038',1.8);
  rr(x,cx-w/2,by-h*.45,w,h*.45,1.5);fs(x,'#a8723e',OUT,1.8);const g=['#e85a4a','#f0c040','#7ac04a','#f09a3a','#c84ad0','#fff2c8'];
  for(let i=0;i<9;i++){x.fillStyle=g[(R()*g.length)|0];ell(x,cx-w/2+5+R()*(w-10),by-h*.47-R()*3,2.2,1.9);x.fill();x.strokeStyle=OUT;x.lineWidth=.8;x.stroke()}
  const n=5,ay=by-h,aw=w+6;for(let i=0;i<n;i++){const x0=cx-aw/2+i*aw/n;poly(x,[x0,ay-6,x0+aw/n,ay-6,x0+aw/n+1,ay+4,x0+aw/n/2,ay+7,x0-1,ay+4]);x.fillStyle=i%2?'#fff6e8':col;x.fill()}
  poly(x,[cx-aw/2,ay-6,cx+aw/2,ay-6,cx+aw/2+1,ay+4,cx-aw/2-1,ay+4]);x.strokeStyle=OUT;x.lineWidth=1.8;x.stroke();poly(x,[cx-aw/2+3,ay-6,cx-aw/2+8,ay-13,cx+aw/2-8,ay-13,cx+aw/2-3,ay-6]);fs(x,col,OUT,1.6)}
/* a haystack, a fence run, a barrel */
function hay(x,cx,by,s){x.beginPath();x.moveTo(cx-12*s,by);x.quadraticCurveTo(cx-13*s,by-16*s,cx,by-20*s);x.quadraticCurveTo(cx+13*s,by-16*s,cx+12*s,by);x.closePath();fs(x,'#e8c060',OUT,1.6*s);
  x.strokeStyle='rgba(150,100,30,.5)';x.lineWidth=s;x.beginPath();for(let i=-2;i<=2;i++){x.moveTo(cx+i*4*s,by-2*s);x.lineTo(cx+i*2*s,by-16*s)}x.stroke()}
function fence(x,pts,h,col){x.lineCap='round';for(const k of[0,1]){x.strokeStyle=k?(col||'#9a6a3a'):OUT;x.lineWidth=k?1.6:3.2;x.beginPath();for(let i=0;i<pts.length;i++){const p=pts[i];x.moveTo(p[0],p[1]);x.lineTo(p[0],p[1]-h)}
  for(const f of[.35,.75]){for(let i=0;i<pts.length;i++){const p=pts[i];i?x.lineTo(p[0],p[1]-h*f):x.moveTo(p[0],p[1]-h*f)}}x.stroke()}}
function barrel(x,cx,by,s){rr(x,cx-5*s,by-12*s,10*s,12*s,3*s);fs(x,'#a8723e',OUT,1.4);x.strokeStyle='#5a5a6a';x.lineWidth=1.2*s;x.beginPath();x.moveTo(cx-5*s,by-9*s);x.lineTo(cx+5*s,by-9*s);x.moveTo(cx-5*s,by-3*s);x.lineTo(cx+5*s,by-3*s);x.stroke()}
/* water with banks along a road-shaped centre line */
function paintWater(x,rd,bank,col,lite){const P=rd.P,side=k=>P.map((p,i)=>{const q=P[Math.min(P.length-1,i+1)],o=P[Math.max(0,i-1)],dx=q[0]-o[0],dy=q[1]-o[1],l=Math.hypot(dx,dy)||1;return[p[0]-dy/l*p[2]*k,p[1]+dx/l*p[2]*k]});
  const strip=(k0,k1)=>{const a=side(k0),b=side(k1).reverse();x.beginPath();x.moveTo(a[0][0],a[0][1]);for(const p of a)x.lineTo(p[0],p[1]);for(const p of b)x.lineTo(p[0],p[1]);x.closePath()};
  strip(-.72,.72);x.fillStyle=bank;x.fill();strip(-.55,.55);x.fillStyle=col;x.fill();x.strokeStyle='rgba(20,40,60,.35)';x.lineWidth=1.2;x.stroke();strip(-.55,-.1);x.fillStyle='rgba(255,255,255,.14)';x.fill();
  const a=side(-.2);x.strokeStyle=lite;x.lineWidth=1.2;x.setLineDash([6,11]);x.beginPath();a.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke();x.setLineDash([])}
/* the castle of scene 0 without its flags (they wave, so they are drawn each frame) */
function castleBody(c,t){const wall=(x0,x1,h)=>{c.fillStyle=vg(c,-h,0,[[0,'#d2d5df'],[1,'#9097ad']]);c.fillRect(x0,-h,x1-x0,h);c.strokeStyle=OUT;c.lineWidth=2.4;c.strokeRect(x0,-h,x1-x0,h);
    for(let xx=x0;xx<x1-6;xx+=16){rr(c,xx,-h-9,10,10,1.5);fs(c,'#c7cbd7',OUT,2)}c.strokeStyle='rgba(40,40,70,.18)';c.lineWidth=1.2;c.beginPath();for(let yy=-h+10;yy<0;yy+=10)for(let xx=x0+((yy/10)%2?8:0);xx<x1;xx+=18){c.moveTo(xx,yy);c.lineTo(xx+12,yy)}c.stroke()};
  c.save();c.translate(0,-30);c.scale(1.25,1.25);drawTower(c,'bastion',3,{t,fire:0});c.restore();
  wall(-120,120,46);rr(c,-18,-40,36,40,16);fs(c,'#3a2a22',OUT,2.4);c.strokeStyle='rgba(200,200,220,.45)';c.lineWidth=1.6;c.beginPath();for(let xx=-12;xx<=12;xx+=6){c.moveTo(xx,-34);c.lineTo(xx,-4)}c.stroke();
  for(const dx of[-128,128]){c.save();c.translate(dx,4);drawTower(c,'bastion',2,{t,fire:0});c.restore()}}
function castleFlags(c,x,y,s,t){for(const q of[[-128,-118,'#c43a2e'],[128,-118,'#2f5fb8'],[0,-206,'#e8574b']]){const X=x+q[0]*s,Y=y+q[1]*s;c.strokeStyle='#5a3a24';c.lineWidth=2.6*s;c.beginPath();c.moveTo(X,Y+26*s);c.lineTo(X,Y);c.stroke();c.save();c.translate(X+s,Y);c.scale(s,s);flag(c,0,0,t*1.3+q[0]*.01,q[2],26,15);c.restore()}}

/* ---------- 0: the King's Road in its golden years ----------
   A slow pan across the kingdom: the castle, its town and market, the caravan setting out, a farm, a brook, an inn; far off, the sleeping mountain. */
const RD0=road([[268,438,22],[330,470,34],[470,560,70],[640,622,104],[860,626,110],[1030,560,70],[1140,470,34],[1210,402,16],[1252,360,7]]);
/* the brook across the far meadow (under a little bridge on the road); the river along the valley and its lanes (valley layer units) */
const BRK0=road([[1004,471,3],[1036,486,7],[1066,499,10],[1094,514,12],[1122,542,14],[1150,577,17],[1176,620,20],[1196,680,24],[1210,740,26]]);
const RIV0=road([[300,197,3],[440,203,6],[600,212,8],[760,206,9],[900,212,10],[1040,221,12],[1180,230,13],[1320,241,15],[1520,254,17]]);
const LANE0=[road([[968,240,5],[880,226,5],[790,210,5],[700,200,4],[610,193,4],[480,190,3],[360,186,3]]),road([[1010,243,5],[1140,236,4],[1260,226,4],[1400,214,3],[1520,206,3]])];
const F0=wave(21,4);
/* the meadow's skyline and the top edge of the road, x -> y in stage units */
const CREST0=(()=>{const P=[[-20,420]],q=(a,b,e,n)=>{for(let i=1;i<=n;i++){const t=i/n,v=1-t;P.push([v*v*a[0]+2*v*t*b[0]+t*t*e[0],v*v*a[1]+2*v*t*b[1]+t*t*e[1]])}};
  q([-20,420],[160,340],[330,390],30);q([330,390],[520,450],[700,470+F0(700)*10],30);for(let X=706;X<=1500;X+=6)P.push([X,470+F0(X)*16+(X>1100?-(X-1100)*.12:0)]);
  return x=>{for(let i=1;i<P.length;i++)if(P[i][0]>=x){const a=P[i-1],b=P[i],t=(x-a[0])/((b[0]-a[0])||1);return a[1]+(b[1]-a[1])*t}return P[P.length-1][1]}})();
const RDTOP0=x=>{let y=1e4;for(const p of RD0.P)if(Math.abs(p[0]-x)<p[2]*.5+4)y=Math.min(y,p[1]-p[2]*.62);return y};
/* a sail boat (after the city story's), origin = waterline centre, facing right */
function boat(c,t,seed){c.save();c.translate(0,Math.sin(t*1.6+seed));c.beginPath();c.moveTo(-30,-10);c.lineTo(28,-10);c.quadraticCurveTo(36,-12,40,-20);c.quadraticCurveTo(34,0,20,2);c.lineTo(-24,2);c.quadraticCurveTo(-32,-2,-30,-10);c.closePath();fs(c,'#8a5a32',OUT,2);
  c.fillStyle='#c8a24a';c.fillRect(-26,-8,52,2.5);line(c,0,-10,0,-56,OUT,3.4);line(c,0,-10,0,-56,'#5a3a20',1.8);
  c.beginPath();c.moveTo(2,-54);c.quadraticCurveTo(26+Math.sin(t*1.3+seed)*2,-36,4,-14);c.closePath();fs(c,'#fbf6ea',OUT,1.8);c.beginPath();c.moveTo(-2,-50);c.quadraticCurveTo(-18,-34,-2,-16);c.closePath();fs(c,'#ece2cc',OUT,1.8);c.restore()}
/* who is on the road: start (0 the gate, 1 the horizon), speed (road lengths a second; + away from the castle), kind, lane. The scene lasts
   7.5 s from T = 0, so they are placed to walk off at the horizon or out of the gate, never to vanish in the meadow */
const TRAV0=[];{const R=rng(77),K=['folk','cart','folk','rider','folk','sheep','folk','folk','cart','folk'];
  for(let i=0;i<10;i++){const dir=i%2?1:-1;TRAV0.push({s0:dir>0?.75+i*.026:.8+R()*.19,v:dir*(.004+R()*.003),k:K[i],f:(R()*10)|0,lane:dir*(.18+R()*.14)})}
  TRAV0.push({s0:.008,v:.006,k:'folk',f:4,lane:.22},{s0:.045,v:.005,k:'folk',f:6,lane:-.2})}
function scene0(c,u,T){const d0=DEAD;DEAD=false;try{scene0_(c,u,T)}finally{DEAD=d0}}
function scene0_(c,u,T){const pan=u*70;
  put(c,layer('s0sky',W,H,x=>{x.fillStyle=vg(x,0,H,[[0,'#3f80cf'],[.32,'#8fbfec'],[.5,'#ffe2b6'],[.6,'#ffcf96'],[1,'#e9b37a']]);x.fillRect(0,0,W,H)}),0,0);
  glow(c,330,232,330,'255,236,180',.55);glow(c,330,232,120,'255,250,220',.8);c.fillStyle='#fff8e2';ell(c,330,232,34,34);c.fill();
  const cl=layer('s0cl',2000,330,x=>{const R=rng(31);for(let i=0;i<11;i++)cloud(x,60+i*180+R()*60,80+R()*130,120+R()*170,30+R()*26,R,'#ffffff','#f3e2dc','rgba(206,180,200,.85)')});
  const cx=-((T*7)%700);c.globalAlpha=.95;put(c,cl,cx,0);put(c,cl,cx+2000,0);c.globalAlpha=1;
  /* the far mountains, a walled town on the forest ridge, the road climbing to the mountain at the edge of the world */
  put(c,layer('fs0_far',1500,420,x=>{const R=rng(5);
      range(x,0,1500,350,[[60,150,190],[260,210,230],[430,140,170],[620,190,210],[820,120,170],[990,170,200],[1190,130,180],[1400,160,200]],['#7f9dd0','#b3c6e6','rgba(50,70,140,.3)','rgba(40,60,130,.22)'],110,'255,226,190',R);
      x.beginPath();x.moveTo(1240,352);x.lineTo(1318,242);x.quadraticCurveTo(1338,232,1356,240);x.lineTo(1444,352);x.closePath();x.fillStyle=vg(x,236,352,[[0,'#8a7fa0'],[1,'#c6c4dc']]);x.fill();
      x.fillStyle='rgba(60,50,90,.25)';x.beginPath();x.moveTo(1338,236);x.lineTo(1444,352);x.lineTo(1350,352);x.closePath();x.fill();
      x.fillStyle=vg(x,240,352,[[0,'rgba(255,226,190,0)'],[1,'rgba(255,226,190,.7)']]);x.fillRect(1230,236,230,120);
      const y2=range(x,0,1500,372,[[150,74,170],[420,96,200],[700,62,160],[980,88,190],[1260,70,170]],['#5d8d72','#88ae84','rgba(20,50,50,.26)','rgba(20,50,40,.2)'],0,'255,226,190',R);
      for(let i=0;i<620;i++){const X=R()*1500,Y=y2(X)+4+R()*40;if(Y>372||(X>520&&X<610&&Y<y2(X)+16))continue;x.fillStyle=R()<.5?'#3f6e52':'#4f7f5a';x.beginPath();x.moveTo(X,Y-7-R()*4);x.lineTo(X-3.2,Y);x.lineTo(X+3.2,Y);x.closePath();x.fill()}
      /* the walled town on the ridge */
      {const by=y2(565)+9;x.fillStyle='#d9dbe8';x.fillRect(522,by-9,86,9);x.strokeStyle='rgba(60,60,100,.6)';x.lineWidth=1;x.strokeRect(522,by-9,86,9);
        for(let i=0;i<12;i++){const X=528+i*7+R()*2,h=5+R()*5;x.fillStyle='#efe6d8';x.fillRect(X-3,by-9-h,6,h);x.fillStyle=R()<.6?'#c8603a':'#4a6aa8';poly(x,[X-4,by-9-h,X,by-14-h,X+4,by-9-h]);x.fill()}
        for(const q of[[522,22],[565,34],[608,22]]){x.fillStyle='#e4e6f0';x.fillRect(q[0]-4,by-q[1],8,q[1]);x.strokeRect(q[0]-4,by-q[1],8,q[1]);x.fillStyle='#4a6aa8';poly(x,[q[0]-5.5,by-q[1],q[0],by-q[1]-10,q[0]+5.5,by-q[1]]);x.fill()}
        line(x,565,by-44,565,by-52,'#5a4a3a',1);x.fillStyle='#e8574b';poly(x,[565,by-52,573,by-50,565,by-48]);x.fill()}
      /* the road, far off, to the mountain's foot */
      x.strokeStyle='rgba(236,214,170,.85)';x.lineWidth=2.2;x.beginPath();x.moveTo(1108,374);x.quadraticCurveTo(1170,362,1214,366);x.quadraticCurveTo(1262,370,1300,352);x.stroke();
      x.fillStyle=vg(x,300,380,[[0,'rgba(255,226,190,0)'],[1,'rgba(255,226,190,.55)']]);x.fillRect(0,300,1500,80)}),-pan*.18,0);
  smoke(c,1336-pan*.18,236,T,7,26,120,'150,140,160',.35,0,30);
  /* the valley: its river, the mill and the bridge, villages and a church, orchards, pastures, people in the fields */
  const vx=-pan*.42;
  put(c,layer('fs0_vale',1500,520,x=>{const R=rng(7),f1=wave(11,5);
      const y1=hills(x,0,1500,170,26,f1,'#b8d88a','#9cc66c');
      x.save();x.beginPath();x.moveTo(0,600);for(let X=0;X<=1500;X+=4)x.lineTo(X,y1(X));x.lineTo(1500,600);x.closePath();x.clip();
      for(let i=0;i<70;i++){const X=R()*1500,Y=150+R()*190,w=60+R()*120,h=14+R()*24,sk=(R()-.5)*30;x.fillStyle=['#efd06a','#a9cf62','#d9dd7a','#d2a85a','#8fc25c','#e9b85a'][(R()*6)|0];x.globalAlpha=.85;
        x.beginPath();x.moveTo(X,Y);x.lineTo(X+w,Y+sk*.2);x.lineTo(X+w+sk,Y+h);x.lineTo(X+sk,Y+h-sk*.2);x.closePath();x.fill();x.globalAlpha=.25;x.strokeStyle='#6a8a3a';x.lineWidth=1;for(let k=4;k<w;k+=6){x.beginPath();x.moveTo(X+k,Y+sk*.2*k/w);x.lineTo(X+k+sk,Y+h-sk*.2+sk*.2*k/w);x.stroke()}}
      x.globalAlpha=1;for(let i=0;i<46;i++){let X=R()*1500,Y=160+R()*190;x.fillStyle='#456f30';for(let k=0;k<30;k++){X+=3+R()*3;Y+=(R()-.5)*2;ell(x,X,Y,3,2.6);x.fill()}}
      paintWater(x,RIV0,'#7fae5a','#72b4e2','rgba(255,250,225,.75)');
      for(const L of LANE0)paintRoad(x,L,'#ecd8a8','#c4a070','rgba(130,95,55,.25)');
      /* orchards: trees in rows */
      for(const o of[[300,214,4,3],[470,222,5,3],[1096,250,6,3],[1360,262,5,2]])for(let j=0;j<o[3];j++)for(let i=0;i<o[2];i++){const X=o[0]+i*16+j*7,Y=o[1]+j*9;roundTree(x,X,Y,.62,R,'#3a6a2a','#5a9a3a','#8ac85a');x.fillStyle='#e8503a';ell(x,X-2,Y-9,1.2,1.2);x.fill();ell(x,X+2,Y-7,1.2,1.2);x.fill()}
      /* pastures, fenced, with sheep and cattle */
      for(const p of[[690,226,96,16],[1236,252,110,14],[200,232,90,14]]){x.fillStyle='rgba(150,205,100,.6)';x.fillRect(p[0],p[1],p[2],p[3]);x.strokeStyle='rgba(110,80,50,.8)';x.lineWidth=1;x.strokeRect(p[0],p[1],p[2],p[3]);
        for(let i=0;i<9;i++){const X=p[0]+4+R()*(p[2]-8),Y=p[1]+3+R()*(p[3]-5),cow=R()<.3;x.fillStyle=cow?'#8a5a3a':'#fbf8ee';ell(x,X,Y,cow?3.2:2.4,cow?2:1.6);x.fill();x.fillStyle=cow?'#f4efe2':'#3a3036';ell(x,X+(cow?-1:2.2),Y-.6,1,.9);x.fill()}}
      /* the trees */
      const trees=[];for(let i=0;i<16;i++){const cx=R()*1500,cy=175+R()*160,n=8+R()*14;if(Math.abs(cx-990)<120)continue;for(let k=0;k<n;k++)trees.push([cx+(R()-.5)*90,cy+(R()-.5)*30,.7+R()*.5])}
      for(let i=0;i<70;i++){const X=R()*1500;trees.push([X,y1(X)+10+R()*170,.55+R()*.4])}
      for(const p of RIV0.P)if(R()<.18)trees.push([p[0]+(R()-.5)*20,p[1]+p[2]*.5+3,.5+R()*.2]);
      trees.sort((a,b)=>a[1]-b[1]);for(const q of trees)roundTree(x,q[0],q[1],q[2]*1.25,R,'#36602a','#4f8a36','#86c25a');
      for(let i=0;i<22;i++){const X=R()*1500,Y=190+R()*140;hay(x,X,Y,.36+R()*.12)}
      /* the stone bridge, the mill and its race */
      {x.save();x.translate(790,208);x.rotate(-.5);rr(x,-16,-3,32,6,2);x.fillStyle='#d6d2c8';x.fill();x.strokeStyle=OUT;x.lineWidth=1.2;x.stroke();x.beginPath();x.arc(-6,3,4,Math.PI,0);x.arc(6,3,4,Math.PI,0);x.fillStyle='#4a6a8a';x.fill();x.restore()}
      chouse(x,632,224,20,13,R,{gable:true,roofs:[['#9a5a3a','#c07a50','#6a3a24']],chim:false});x.fillStyle='#5a7a9a';x.fillRect(644,218,8,6);
      /* hamlets and a village with its church */
      const homes=[];const vil=(x0,x1,y0,n,s)=>{for(let i=0;i<n;i++){const X=x0+(x1-x0)*(i+.5)/n+(R()-.5)*6,Y=y0+(R()-.5)*6+(i%2)*4;homes.push([X,Y,s*(.9+R()*.3)])}};
      vil(560,690,196,7,12);vil(902,1082,248,11,14);vil(1150,1250,212,6,11);vil(370,410,214,2,10);vil(1300,1330,238,2,11);vil(820,840,254,1,12);vil(1418,1440,244,2,11);
      homes.sort((a,b)=>a[1]-b[1]);for(const h of homes){chouse(x,h[0],h[1],h[2],h[2]*.62,R,{lw:.9,chim:false})}
      church(x,612,198,.42,R,{roof:['#5a6a9a','#7a8aba','#3a4a7a']});church(x,1000,250,.5,R);
      /* people in the fields */
      for(let i=0;i<40;i++){const X=R()*1500,Y=180+R()*90;if(Math.abs(Y-RIV0.at(clamp((X-300)/1220,0,1)).y)<10)continue;const col=['#e8dcc0','#b04a3a','#5a6a8a','#d8b060'][i%4];x.fillStyle=col;x.fillRect(X-1.2,Y-4.6,2.4,3.6);x.fillStyle='#ecb98f';ell(x,X,Y-5.6,1.1,1.1);x.fill();x.fillStyle='#4a3424';x.fillRect(X-1,Y-1,.8,1.4);x.fillRect(X+.3,Y-1,.8,1.4)}
      x.fillStyle=vg(x,150,260,[[0,'rgba(255,226,190,.5)'],[1,'rgba(255,226,190,0)']]);x.fillRect(0,140,1500,120);x.restore()}),vx,200);
  windmill(c,860+vx,382,1.05,T);windmill(c,1112+vx,402,.62,T+.7);
  /* the mill wheel turning, boats on the river, smoke from the village */
  {c.save();c.translate(656+vx,416);c.rotate(T*1.4);c.strokeStyle=OUT;c.lineWidth=1.4;c.beginPath();for(let i=0;i<8;i++){const a=i/8*TAU;c.moveTo(0,0);c.lineTo(Math.cos(a)*8,Math.sin(a)*8)}c.stroke();c.beginPath();c.arc(0,0,8,0,TAU);c.strokeStyle='#6a4a2a';c.lineWidth=2;c.stroke();c.restore()}
  for(const b of[[.2,1],[.62,-1]]){const s=md(b[0]+T*.006*b[1],1),p=RIV0.at(.1+s*.85);pic(c,p.x+vx,p.y+200+1,'boat'+Math.floor(md(T,2)*3),.2+p.w*.012,b[1]<0,null,[-36,-60,80,66],g=>boat(g,md(T,2),3))}
  for(let i=0;i<3;i++)smoke(c,946+vx+i*52,436,T,5,10,60,'235,230,225',.4,i*.3,8);
  /* the castle's hill: the town, the market, the farm, the brook, the road and who is on it */
  const mx=-pan*.8;c.save();c.translate(mx,0);
  put(c,layer('fs0_mid',1500,420,x=>{x.translate(0,-300);const R=rng(17);
      x.beginPath();x.moveTo(-20,720);for(let X=-20;X<=1500;X+=4)x.lineTo(X,CREST0(X));x.lineTo(1500,720);x.closePath();
      x.fillStyle=vg(x,360,720,[[0,'#a9d36e'],[.5,'#86bb52'],[1,'#5f9a3c']]);x.fill();
      x.save();x.clip();
      for(let i=0;i<620;i++){const X=R()*1500,Y=430+R()*290;x.strokeStyle=R()<.5?'rgba(60,110,40,.35)':'rgba(220,245,160,.45)';x.lineWidth=1.3;x.beginPath();x.moveTo(X,Y);x.lineTo(X+(R()-.5)*3,Y-4-R()*4);x.stroke()}
      const cols=['#fff','#ffe14d','#ff9ac0','#ff7b6b','#c9a0ff'];for(let i=0;i<220;i++){x.fillStyle=cols[(R()*5)|0];ell(x,R()*1500,560+R()*160,1.6,1.4);x.fill()}
      /* the wheat field and the hay meadow in the road's bend */
      x.beginPath();x.moveTo(586,514);x.lineTo(700,509);x.lineTo(708,551);x.lineTo(596,556);x.closePath();x.fillStyle=vg(x,506,556,[[0,'#f2d26a'],[1,'#e2b44a']]);x.fill();x.strokeStyle='rgba(150,110,30,.6)';x.lineWidth=1.4;x.stroke();
      x.strokeStyle='rgba(170,120,40,.35)';x.lineWidth=1;for(let k=0;k<16;k++){const t=k/16;x.beginPath();x.moveTo(586+t*114,514-t*5);x.lineTo(596+t*112,556-t*5);x.stroke()}
      x.fillStyle='rgba(190,220,120,.7)';x.beginPath();x.moveTo(586,514);x.lineTo(626,512);x.lineTo(636,554);x.lineTo(596,556);x.closePath();x.fill();
      for(let i=0;i<6;i++){const X=598+i*7+R()*3,Y=520+i*5;x.fillStyle='#e8c060';poly(x,[X-3,Y,X,Y-9,X+3,Y]);x.fill();x.strokeStyle='rgba(120,80,20,.7)';x.lineWidth=.8;x.stroke()}
      /* the brook, before the road crosses it */
      paintWater(x,BRK0,'#6aa048','#7cc0ea','rgba(255,255,240,.8)');
      x.restore();
      /* the left meadow: an orchard with ladders and baskets */
      const orch=[];for(let j=0;j<3;j++)for(let i=0;i<7;i++){const X=20+i*44+j*18+(R()-.5)*8,Y=566+j*30+(R()-.5)*4;if(Y>640+X*.08)continue;orch.push([X,Y])}
      for(const o of orch){roundTree(x,o[0],o[1],1.45,R,'#3a6a2a','#5a9a3a','#8ac85a');x.fillStyle='#e8503a';for(let k=0;k<5;k++){ell(x,o[0]-8+R()*14,o[1]-26+R()*12,1.8,1.8);x.fill()}}
      for(const q of[[64,598],[196,628]]){x.save();x.translate(q[0],q[1]);x.rotate(.25);for(const k of[0,1]){x.strokeStyle=k?'#b08a50':OUT;x.lineWidth=k?1.6:3.2;x.beginPath();x.moveTo(-4,0);x.lineTo(-4,-30);x.moveTo(4,0);x.lineTo(4,-30);for(let y=-5;y>-30;y-=6){x.moveTo(-4,y);x.lineTo(4,y)}x.stroke()}x.restore()}
      for(const q of[[90,604],[150,636],[236,612]]){x.beginPath();x.moveTo(q[0]-6,q[1]-8);x.lineTo(q[0]+6,q[1]-8);x.lineTo(q[0]+5,q[1]);x.lineTo(q[0]-5,q[1]);x.closePath();fs(x,'#c49a5a',OUT,1.4);x.fillStyle='#e8503a';ell(x,q[0]-2,q[1]-9,1.8,1.6);x.fill();ell(x,q[0]+2,q[1]-9,1.8,1.6);x.fill()}
      /* the town on the slope above the road, its church; the left end of it behind the castle */
      const town=[];for(let row=0;row<6;row++)for(let X=346+(row%2)*15;X<700;X+=29+R()*9){const y=CREST0(X)+22+row*19+(R()-.5)*5;if(y>RDTOP0(X)-16)continue;if(X>598&&X<664&&y>CREST0(X)+30)continue;town.push([X,y,22+R()*9,13+R()*5])}
      for(let X=-6;X<120;X+=27)for(let row=0;row<2;row++)town.push([X+row*12,CREST0(X)+26+row*20,22+R()*8,13+R()*4]);
      town.sort((a,b)=>a[1]-b[1]);let ch=false;
      for(const h of town){if(!ch&&h[1]>CREST0(630)+46){church(x,628,CREST0(630)+52,.92,R);ch=true}chouse(x,h[0],h[1],h[2],h[3],R,{timber:R()<.4})}
      if(!ch)church(x,628,CREST0(630)+52,.92,R);
      /* the market at the gate, along the road */
      const mk=[[386,'#e85a4a'],[424,'#3f7ab0'],[462,'#e8a83a'],[500,'#7a5aa8'],[538,'#3a9a5a']];for(const m of mk){const by=RDTOP0(m[0])-1;stall(x,m[0],by,30,R,m[1])}
      barrel(x,366,RDTOP0(366)+2,1.1);barrel(x,375,RDTOP0(375)+4,1);barrel(x,556,RDTOP0(556),1.1);
      /* the farm: a barn and a farmhouse, the pasture fence, haystacks, a hay cart */
      chouse(x,812,548,52,30,R,{gable:true,roofs:[['#a8402e','#c8604a','#7a2a1e']],walls:['#b8643e'],side:'#8a4a2e',chim:false});rr(x,802,530,20,18,2);fs(x,'#5a3424',OUT,1.6);
      chouse(x,880,552,36,22,R,{timber:true});
      fence(x,[[904,510],[930,508],[956,506],[982,504],[1000,504]],8);fence(x,[[904,510],[906,536],[908,562]],8);
      for(const q of[[722,546,.95],[752,552,.85],[772,540,.75]])hay(x,q[0],q[1],q[2]);
      roundTree(x,960,560,1.6,R,'#36602a','#4f8a36','#86c25a');roundTree(x,560,470,1.3,R,'#36602a','#4f8a36','#86c25a');
      /* the right meadow: an inn with its sign, a well, a milestone, a big oak */
      chouse(x,1238,516,58,34,R,{gable:false,timber:true,roofs:[['#7a5aa8','#9a7ac8','#4a3a78']]});line(x,1204,500,1196,500,OUT,3);line(x,1198,500,1198,510,OUT,1.4);rr(x,1190,509,16,11,2);fs(x,'#e8c048',OUT,1.6);x.fillStyle='#8a4a2a';ell(x,1198,514,3.4,3);x.fill();
      x.save();x.translate(1290,540);rr(x,-8,-10,16,10,3);fs(x,'#a8a4a0',OUT,1.6);line(x,-7,-10,-7,-26,OUT,2.6);line(x,7,-10,7,-26,OUT,2.6);poly(x,[-11,-24,0,-32,11,-24]);fs(x,'#9a5a3a',OUT,1.6);x.restore();
      x.save();x.translate(1158,500);rr(x,-5,-16,10,16,4);fs(x,'#cfcbc4',OUT,1.6);x.fillStyle='rgba(80,60,40,.5)';x.fillRect(-3,-11,6,2);x.restore();
      roundTree(x,1330,640,2.4,R,'#36602a','#4f8a36','#86c25a');roundTree(x,1196,470,1.2,R,'#36602a','#4f8a36','#86c25a');
      /* the road, and the bridge over the brook */
      paintRoad(x,RD0,'#ecd29c','#b98d55','rgba(130,95,55,.35)');
      {let best=null;for(let s=.6;s<.95;s+=.002){const p=RD0.at(s),d=Math.hypot(p.x-1094,p.y-514);if(!best||d<best.d)best={d,p}}const p=best.p,nx=-p.ty,ny=p.tx;
        for(const k of[-.62,.62]){const ox=p.x+nx*p.w*k,oy=p.y+ny*p.w*k;x.save();x.translate(ox,oy);x.rotate(Math.atan2(p.ty,p.tx));rr(x,-20,-4.5,40,7,2.5);fs(x,'#d8d2c4',OUT,2);x.strokeStyle='rgba(90,80,70,.4)';x.lineWidth=1;x.beginPath();for(let i=-12;i<=12;i+=8){x.moveTo(i,-4);x.lineTo(i,2.5)}x.stroke();x.restore()}
        x.save();x.translate(p.x+nx*p.w*.62,p.y+ny*p.w*.62+3);x.beginPath();x.moveTo(-15,0);x.lineTo(15,0);x.lineTo(13,9);x.quadraticCurveTo(0,0,-13,9);x.closePath();fs(x,'#c8c2b4',OUT,1.6);x.restore()}}),0,300);
  /* the farm folk and the flock */
  workP(c,612,548,'a','scythe','#e8dcc0',T,1.05,false);workP(c,652,544,'b','scythe','#b04a3a',T+.5,1.05,false);workP(c,738,556,'c','fork','#5a6a8a',T+.3,1,true);
  for(let i=0;i<7;i++){const X=920+(i*29)%80,Y=520+(i*13)%40;idleP(c,X,Y,'sh',SHEEPP,T*.4+i*.7,1.25,i%2===1,null,SBOX)}
  idleP(c,1004,560,'shp',FOLKP(2),T,1.2,true,null,FBOX);
  /* the castle and the houses huddled under it */
  put(c,layer('fs0_castle',380,280,x=>{x.translate(190,250);x.scale(.82,.82);castleBody(x,0)}),230-190,452-250);castleFlags(c,230,452,.82,T);
  put(c,layer('fs0_front',260,170,x=>{x.translate(0,-400);const R=rng(29);const H0=[];for(let row=0;row<3;row++)for(let X=-8+row*13;X<215;X+=30+R()*8)H0.push([X,470+row*21+(R()-.5)*5,24+R()*8,15+R()*4]);
      H0.sort((a,b)=>a[1]-b[1]);for(const h of H0)chouse(x,h[0],h[1],h[2],h[3],R,{timber:R()<.5});
      x.save();x.translate(206,548);rr(x,-9,-8,18,8,3);fs(x,'#a8a4a0',OUT,1.6);line(x,-7,-8,-7,-22,OUT,2.4);line(x,7,-8,7,-22,OUT,2.4);poly(x,[-11,-20,0,-28,11,-20]);fs(x,'#b84a32',OUT,1.6);x.restore()}),0,400);
  for(const q of[[392,452],[486,470],[30,446]])smoke(c,q[0],q[1],T,5,10,56,'235,230,225',.38,q[0]*.01,8);
  /* the market crowd */
  for(let i=0;i<9;i++){const X=372+i*20+(i%3)*4,Y=RDTOP0(X)-(i%2)*4;idleP(c,X,Y,'m'+(i%10),FOLKP((i*4)%10),T+i*.37,1.05,i%3===0,null,FBOX)}
  /* travellers both ways, the caravan setting out */
  const list=[];for(const q of TRAV0){const s=q.s0+q.v*T,fade=Math.min(1,s/.012,(.995-s)/.012);if(fade<=0)continue;const p=RD0.at(s);list.push({q,p,fade,y:p.y})}
  const rdA=.16+u*.24;for(let i=0;i<5;i++){const s=rdA-i*.024;if(s<.03)continue;const p=RD0.at(s);list.push({car:i,s,p,y:p.y})}
  list.sort((a,b)=>a.y-b.y);
  for(const o of list){const p=o.p;
    if(o.car!=null){const i=o.car,z=p.w/80,face=p.tx>=0?1:-1;c.save();c.translate(p.x+(i?(i%2?1:-1)*p.w*.32:0),p.y+4);c.scale(z,z);c.fillStyle='rgba(30,30,20,.28)';ell(c,0,2,i?18:70,i?6:10);c.fill();c.scale(face,1);
      if(i===0){c.scale(.85,.85);c.save();c.translate(-60,0);wagon(c,T*3.2,T);c.restore();c.save();c.translate(40,0);horse(c,T*6.5,T);c.restore()}else{c.scale(1.25,1.25);HERO_ART[HKEYS[(i-1)%HKEYS.length]](c,T*6.5+i,0,T)}c.restore();continue}
    const q=o.q,z=p.w/80,x=p.x-p.ty*q.lane*p.w,y=p.y+p.tx*q.lane*p.w*.5+3,flip=(q.v>0)!==(p.tx>=0),a=T*7+q.f;c.globalAlpha=o.fade;
    c.fillStyle='rgba(30,30,20,.25)';ell(c,x,y,(q.k==='cart'?20:q.k==='rider'?12:7)*z*2.4,2.4*z*2.4);c.fill();
    if(q.k==='folk')walkP(c,x,y,'tf'+q.f,FOLKP(q.f),a,z*2.4,flip,null,FBOX);
    else if(q.k==='cart')walkP(c,x,y,'tc',CARTP,a*.9,z*2.4,flip,null,CBOX);
    else if(q.k==='rider')walkP(c,x,y,'tr'+(q.f%2),RIDERP(q.f%2?'#c43a2e':'#2f5fb8'),a,z*2.4,flip,null,RBOX);
    else{walkP(c,x,y,'tsp',FOLKP(2),a,z*2.4,flip,null,FBOX);for(let k=0;k<5;k++){const d=(flip?1:-1)*(12+k*8)*z*2.4,yy=y+((k%2)*2-1)*4*z*2.4;walkP(c,x+d,yy,'tsh',SHEEPP,a*1.3+k,z*2.2,flip,null,SBOX)}}
    c.globalAlpha=1}
  c.restore();
  birds(c,T,2,110,40,'rgba(50,50,80,.7)',1.1);
  /* the bank in front: grass, flowers, an oak bough over the corner */
  const fx=-pan*1.3;
  put(c,layer('s0fg',1500,200,x=>{const R=rng(41);for(const m of[[-20,430,1],[930,1520,-1]]){x.beginPath();x.moveTo(m[0],200);for(let X=m[0];X<=m[1];X+=8){const t=(X-m[0])/(m[1]-m[0]),e=m[2]>0?t:1-t;x.lineTo(X,70+Math.pow(e,1.8)*110+Math.sin(X*.05)*4)}x.lineTo(m[1],200);x.closePath();
        x.fillStyle=vg(x,50,200,[[0,'#5d9a3c'],[1,'#2a5222']]);x.fill();x.strokeStyle=OUT;x.lineWidth=2.4;x.stroke()}
      for(let i=0;i<420;i++){const X=R()*1500,Y=96+R()*104;if(X>360&&X<1000)continue;x.strokeStyle=R()<.5?'#3a6a2a':'#7fbf4a';x.lineWidth=2;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+(R()-.5)*8,Y-8,X+(R()-.5)*10,Y-14-R()*10);x.stroke()}
      for(let i=0;i<60;i++){const X=R()*1500,Y=110+R()*80;if(X>360&&X<1000)continue;x.fillStyle=['#fff6d0','#ffd24d','#ff9ac0','#bfefff'][i%4];for(let k=0;k<5;k++){const a=k/5*TAU;ell(x,X+Math.cos(a)*3,Y+Math.sin(a)*3,2.4,2.4);x.fill()}x.fillStyle='#ffb000';ell(x,X,Y,1.6,1.6);x.fill()}}),fx,560);
  put(c,layer('s0bough',520,380,x=>{x.strokeStyle=OUT;x.lineWidth=16;x.beginPath();x.moveTo(-10,60);x.quadraticCurveTo(160,70,300,40);x.stroke();x.strokeStyle='#6a4a2e';x.lineWidth=11;x.stroke();
      blobs(x,[[70,60,110],[220,20,96],[340,70,70],[140,190,90],[30,250,80],[300,150,60]],'#36702e');const R=rng(3);x.fillStyle='#4f8e3a';for(let i=0;i<50;i++){ell(x,R()*360,R()*250,10+R()*16,8+R()*12);x.fill()}x.fillStyle='#7fbf52';for(let i=0;i<34;i++){ell(x,R()*330,R()*200,5+R()*8,4+R()*6);x.fill()}}),-170+fx*.3+Math.sin(T*.8)*3,-170);
  for(let i=0;i<4;i++){const bx=(i*330+T*(30+i*6))%(W+100)-50,by=560+Math.sin(T*2+i*2)*30+i*22,fl=Math.abs(Math.sin(T*14+i));c.fillStyle=['#ffd24d','#ff9ac0','#fff','#bfefff'][i];ell(c,bx-3,by,4*fl+1,3);c.fill();ell(c,bx+3,by,4*fl+1,3);c.fill()}}

/* ---------- 1: the mountain wakes ----------
   The mountain at the end of the road: ash plume, lava, the horde coming down switchback trails, the forest burning, Gorrath rising against the glow. */
const VX=520,VY=150;   /* the crater */
const LAVA=[[[VX-30,VY+6],[VX-58,VY+50],[VX-50,VY+96],[VX-84,VY+150],[VX-76,VY+204],[VX-128,VY+262],[VX-150,VY+340]],[[VX+24,VY+6],[VX+54,VY+60],[VX+46,VY+120],[VX+86,VY+176],[VX+80,VY+232],[VX+134,VY+290],[VX+176,VY+350]],[[VX-4,VY+8],[VX-16,VY+80],[VX+8,VY+150],[VX-10,VY+230],[VX+14,VY+300],[VX+2,VY+352]]];
const pathTo=(x,p)=>{x.beginPath();x.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length-1;i++)x.quadraticCurveTo(p[i][0],p[i][1],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);const e=p[p.length-1];x.lineTo(e[0],e[1])};
/* the trails the horde comes down by, crater to foot, clear of the lava */
const TRL1=[[[470,168],[440,208],[420,250],[398,300],[388,350],[350,400],[330,450],[300,510],[270,560]],[[452,190],[392,236],[356,290],[300,340],[250,400],[200,460],[150,520],[96,566]],
  [[596,176],[630,214],[600,250],[690,298],[650,344],[760,398],[712,448],[840,506],[796,556]],[[606,184],[625,200],[668,240],[720,290],[765,340],[810,390],[858,440],[915,500],[975,556]]].map(P=>{const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));return{P,L,len:L[L.length-1]}});
function trailAt(t,f){const d=f*t.len;let i=1;while(i<t.L.length-1&&t.L[i]<d)i++;const a=t.P[i-1],b=t.P[i],k=(d-t.L[i-1])/((t.L[i]-t.L[i-1])||1);return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,b[0]-a[0]]}
const HORDE1=['gnaw','brute','skirm','gnaw','torch','shield','gnaw','warg','gnaw','sapper','skirm','brute','gnaw'];
/* the burning forest at the mountain's foot: where it burns hardest */
const BURN1=[[40,548,.8],[150,560,1],[262,550,.9],[388,566,1.1],[1012,564,1.1],[1118,552,.9],[1236,562,1],[548,576,.8],[860,574,.9]];
/* a pine as a silhouette with a lit rim */
function pine(x,X,Y,h,col,rim){const n=4,top=Y-h,ty=i=>top+(i+1)*h*.23,tw=i=>h*(.13+i*.1);x.beginPath();x.moveTo(X,top);for(let i=0;i<n;i++){x.lineTo(X+tw(i),ty(i));x.lineTo(X+tw(i)*.45,ty(i)-h*.04)}x.lineTo(X+tw(n-1)*.5,Y);x.lineTo(X-tw(n-1)*.5,Y);for(let i=n-1;i>=0;i--){x.lineTo(X-tw(i)*.45,ty(i)-h*.04);x.lineTo(X-tw(i),ty(i))}x.closePath();
  x.fillStyle=col;x.fill();if(rim){x.strokeStyle=rim;x.lineWidth=1.4;x.beginPath();x.moveTo(X,top);for(let i=0;i<n;i++){x.lineTo(X-tw(i),ty(i))}x.stroke()}}
/* a war banner of the horde on a pole, waving: black, a red band, a red horned skull mark */
function warBanner(c,x,y,h,t,s,a){c.globalAlpha=a;line(c,x,y,x,y-h,'#120a0c',2.6*s);const w=16*s,hh=24*s;c.beginPath();for(let i=0;i<=4;i++){const v=i/4;c.lineTo(x+Math.sin(t*3+v*3)*1.5*s*v,y-h+v*hh)}c.lineTo(x+w*.5+Math.sin(t*3+3)*1.5*s,y-h+hh*1.25);for(let i=4;i>=0;i--){const v=i/4;c.lineTo(x+w+Math.sin(t*3+v*3+.4)*1.5*s*v,y-h+v*hh)}c.closePath();c.fillStyle='#1a0c10';c.fill();
  c.fillStyle='#a8281c';c.fillRect(x+1,y-h+hh*.18,w-1,2.2*s);c.beginPath();c.arc(x+w*.5,y-h+hh*.62,3.4*s,0,TAU);c.fill();c.globalAlpha=1}
let gor=null;
function scene1(c,u,T){const d0=DEAD;DEAD=false;try{scene1_(c,u,T)}finally{DEAD=d0}}
function scene1_(c,u,T){const sh=u>.18?Math.min(1,(u-.18)*2.5):0;c.save();if(sh&&!REDUCED)c.translate(Math.sin(T*47)*3.5*sh,Math.cos(T*53)*2.5*sh);
  put(c,layer('s1sky',W+40,H+40,x=>{x.fillStyle=vg(x,0,H,[[0,'#07040a'],[.45,'#2a0c14'],[.75,'#6a1a12'],[1,'#3a0e0e']]);x.fillRect(0,0,W+40,H+40)}),-20,-20);
  const cl=layer('s1clouds',1800,360,x=>{const R=rng(13);for(let i=0;i<16;i++)cloud(x,R()*1800,60+R()*220,180+R()*260,40+R()*40,R,'rgba(40,24,34,.95)','rgba(150,50,30,.9)')});
  const cx=-((T*10)%900);put(c,cl,cx,-30);put(c,cl,cx+1800,-30);
  /* wyverns wheeling in the ash, far off */
  for(let i=0;i<4;i++){const ph=md(T*.035+i*.27,1),x=1380-ph*1600,y=70+i*42+Math.sin(T*.9+i*2)*16,s=.55+(i%2)*.2;pic(c,x,y,'dr'+Math.floor(md(T*2.8+i*.3,1)*8),s,true,'#1a0a10',[-60,-50,120,90],g=>EN('drake')(g,0,Math.floor(md(T*2.8+i*.3,1)*8)/8/2.8))}
  /* the ranges, then the nearer ridges with the watchtower burning on the left */
  put(c,layer('s1far',W+40,420,x=>{const R=rng(8);range(x,0,W+40,330,[[90,120,200],[300,90,160],[880,110,180],[1100,140,220],[1290,90,150]],['#2a1622','#3a1a1e','rgba(0,0,0,.3)','rgba(0,0,0,.2)'],0,'120,36,24',R)}),-20,160);
  put(c,layer('fs1_ridge',W+40,300,x=>{x.translate(20,-380);const R=rng(26);
      for(const r of[[[-30,520],[40,478],[120,452],[190,470],[260,520],[300,560]],[[930,560],[1010,500],[1090,470],[1170,486],[1250,456],[1320,470]]]){x.beginPath();x.moveTo(r[0][0],680);for(const p of r)x.lineTo(p[0],p[1]);x.lineTo(r[r.length-1][0],680);x.closePath();
        x.fillStyle=vg(x,440,680,[[0,'#2c1620'],[1,'#160c12']]);x.fill();x.strokeStyle='rgba(255,120,60,.55)';x.lineWidth=2;x.beginPath();r.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke();
        for(let i=0;i<90;i++){const k=R()*(r.length-1),j=k|0,f=k-j,X=r[j][0]+(r[j+1][0]-r[j][0])*f,Y=r[j][1]+(r[j+1][1]-r[j][1])*f+4+R()*60;pine(x,X,Y,12+R()*16,'#120a0e',R()<.4?'rgba(255,110,50,.6)':null)}}
      /* the watchtower on the left ridge, its roof gone, burning */
      x.save();x.translate(122,456);rr(x,-14,-64,28,64,2);x.fillStyle=vg(x,-64,0,[[0,'#5a4448'],[1,'#2a1e22']]);x.fill();x.strokeStyle=OUT;x.lineWidth=2;x.stroke();
      for(let i=0;i<4;i++){rr(x,-16+i*9,-72,6,9,1);fs(x,'#4a3a3e',OUT,1.6)}x.fillStyle='#ffb04a';rr(x,-4,-46,8,12,4);x.fill();x.fillStyle='#1a1014';poly(x,[8,-72,18,-50,14,-30,10,-60]);x.fill();x.restore();
      x.save();x.translate(1186,476);rr(x,-30,-40,60,40,2);x.fillStyle=vg(x,-40,0,[[0,'#4a383c'],[1,'#241a1e']]);x.fill();x.strokeStyle=OUT;x.lineWidth=2;x.stroke();rr(x,-10,-70,22,32,2);x.fillStyle='#3a2c30';x.fill();x.stroke();
      for(let i=0;i<3;i++){rr(x,-11+i*8,-77,5,8,1);fs(x,'#3a2c30',OUT,1.4)}for(const wx of[-20,18]){x.fillStyle='#ffa040';rr(x,wx-4,-28,8,10,3);x.fill()}x.fillStyle='#120a0c';poly(x,[-30,-40,-18,-52,-4,-40]);x.fill();x.restore()}),-20,380);
  /* the watchtower and the keep on the ridges, burning */
  fire(c,122,388,.9,T,40);smoke(c,122,370,T,6,40,200,'34,18,22',.45,.6,40);fire(c,1186,404,.8,T,44);smoke(c,1186,388,T,6,40,200,'34,18,22',.45,.2,40);
  glow(c,VX,VY-40,520+Math.sin(T*3)*40,'255,90,30',.32+u*.25);
  /* the plume: billows rising and widening, lit from below */
  for(let i=0;i<34;i++){const ph=(T*.07+i/34)%1,r=26+ph*170,x=VX+Math.sin(i*2.7+T*.3)*ph*90+ph*ph*160,y=VY-10-ph*480,lit=1-ph;
    c.fillStyle=`rgb(${30+lit*90|0},${18+lit*28|0},${26+lit*10|0})`;c.globalAlpha=Math.min(1,ph*8)*(1-ph*.35);c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
    c.fillStyle=`rgba(255,${110+lit*60|0},40,${.35*lit})`;c.beginPath();c.arc(x,y+r*.4,r*.7,0,TAU);c.fill()}c.globalAlpha=1;
  const bolt=(T*1.7)%3.4;if(bolt<.18&&!REDUCED){const R=rng((T*1.7/3.4|0)+5);let x=VX+80+R()*120,y=VY-380;c.strokeStyle='rgba(220,230,255,.95)';c.lineWidth=2.6;c.beginPath();c.moveTo(x,y);for(let k=0;k<7;k++){x+=(R()-.5)*50;y+=26+R()*22;c.lineTo(x,y)}c.stroke();glow(c,x,y-90,220,'200,210,255',.35*(1-bolt/.18))}
  /* the mountain, its trails worn into the flanks */
  put(c,layer('fs1_volc',W+40,640,x=>{const R=rng(19);x.translate(20,0);
      const prof=[[VX-560,640],[VX-420,520],[VX-300,380],[VX-190,250],[VX-90,170],[VX-60,VY+8],[VX+56,VY+6],[VX+96,180],[VX+200,262],[VX+320,390],[VX+450,520],[VX+600,640]];
      const shape=()=>{x.beginPath();x.moveTo(prof[0][0],prof[0][1]);for(let i=1;i<prof.length;i++){const a=prof[i-1],b=prof[i];for(let k=1;k<=6;k++){const t=k/6;x.lineTo(a[0]+(b[0]-a[0])*t+(k<6?(R()-.5)*10:0),a[1]+(b[1]-a[1])*t+(k<6?(R()-.5)*8:0))}}x.closePath()};
      shape();x.fillStyle=vg(x,VY,640,[[0,'#3a2a34'],[.5,'#2a1c26'],[1,'#160e14']]);x.fill();x.save();x.clip();
      x.fillStyle=rad(x,VX-120,VY+120,520,[[0,'rgba(255,120,50,.42)'],[.5,'rgba(200,60,30,.16)'],[1,'rgba(0,0,0,0)']]);x.fillRect(VX-600,VY,1200,600);
      x.fillStyle='rgba(0,0,0,.32)';x.beginPath();x.moveTo(VX+20,VY);x.lineTo(VX+620,640);x.lineTo(VX+120,640);x.lineTo(VX,VY+60);x.closePath();x.fill();
      for(let i=0;i<120;i++){const t=R(),side=R()<.5?-1:1,y=VY+40+t*470,w=60+t*470,X=VX+side*R()*w*.9;x.strokeStyle=R()<.6?'rgba(0,0,0,.35)':'rgba(255,170,120,.16)';x.lineWidth=1.2+R()*1.6;
        x.beginPath();x.moveTo(X,y);x.quadraticCurveTo(X+side*(8+R()*20),y+10+R()*16,X+side*(4+R()*30),y+24+R()*30);x.stroke()}
      for(let i=0;i<70;i++){const t=.15+R()*.85,y=VY+40+t*470,X=VX+(R()-.5)*(60+t*470)*1.6,w=14+R()*30;x.strokeStyle='rgba(8,4,8,.5)';x.lineWidth=3;x.beginPath();x.moveTo(X-w,y+2);x.quadraticCurveTo(X,y-4-R()*4,X+w,y+3);x.stroke();
        x.strokeStyle=X<VX?'rgba(255,150,90,.3)':'rgba(255,170,130,.12)';x.lineWidth=1.4;x.beginPath();x.moveTo(X-w,y-1);x.quadraticCurveTo(X,y-7,X+w*.7,y-1);x.stroke()}
      /* the trails: worn tracks, rocks along them */
      for(const t of TRL1){x.lineJoin='round';x.strokeStyle='rgba(10,4,8,.7)';x.lineWidth=9;x.beginPath();t.P.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke();x.strokeStyle='rgba(120,70,60,.55)';x.lineWidth=4;x.stroke();
        x.strokeStyle='rgba(255,150,90,.25)';x.lineWidth=1.2;x.beginPath();t.P.forEach((p,i)=>i?x.lineTo(p[0],p[1]-3):x.moveTo(p[0],p[1]-3));x.stroke();
        for(let i=0;i<14;i++){const p=trailAt(t,R());x.fillStyle='#1a1014';ell(x,p[0]+(R()-.5)*14,p[1]+4,2+R()*2.5,1.4+R()*1.4);x.fill()}}
      /* dead trees on the lower slopes */
      x.strokeStyle='#100a0c';x.lineCap='round';for(let i=0;i<26;i++){const t=.55+R()*.4,y=VY+40+t*470,X=VX+(R()-.5)*(60+t*470)*1.5;if(LAVA.some(p=>p.some(q=>Math.hypot(q[0]-X,q[1]-y)<30)))continue;const h=10+R()*14;x.lineWidth=2;x.beginPath();x.moveTo(X,y);x.lineTo(X+1,y-h);x.moveTo(X,y-h*.5);x.lineTo(X-h*.35,y-h*.8);x.moveTo(X+1,y-h*.7);x.lineTo(X+h*.3,y-h);x.stroke()}
      for(const p of LAVA){pathTo(x,p);x.strokeStyle='#100810';x.lineWidth=20;x.stroke();x.strokeStyle='#8a2414';x.lineWidth=13;x.stroke();x.strokeStyle='#e4521e';x.lineWidth=8;x.stroke();x.strokeStyle='#ffb04a';x.lineWidth=3.5;x.stroke();
        const e=p[p.length-1];x.fillStyle=rad(x,e[0],e[1]+6,46,[[0,'rgba(255,170,70,.9)'],[.5,'rgba(230,80,30,.6)'],[1,'rgba(120,20,10,0)']]);ell(x,e[0],e[1]+6,46,14);x.fill()}
      x.restore();shape();x.strokeStyle=OUT;x.lineWidth=3;x.stroke();
      x.fillStyle=rad(x,VX-2,VY+4,64,[[0,'#fff2b0'],[.4,'#ffb23a'],[1,'#d9481c']]);ell(x,VX-2,VY+4,60,12);x.fill();x.strokeStyle=OUT;x.lineWidth=2.6;x.stroke()}),-20,0);
  for(const p of LAVA){pathTo(c,p);c.setLineDash([10,30]);c.lineDashOffset=-T*40;c.strokeStyle='rgba(255,236,160,.95)';c.lineWidth=3;c.stroke();c.setLineDash([])}
  /* lava fountain and bombs */
  for(let i=0;i<26;i++){const ph=(T*.6+i*.137)%1,dir=Math.sin(i*12.9),x=VX+dir*ph*(80+i*7),y=VY-ph*260+ph*ph*300;glow(c,x,y,10,'255,170,60',1-ph);c.fillStyle=`rgba(255,${200+((1-ph)*55)|0},120,${1-ph})`;ell(c,x,y,2.6,2.6);c.fill()}
  for(let i=0;i<4;i++){const ph=(T*.34+i*.25)%1,dir=i%2?1:-1,x=VX+dir*ph*(240+i*60),y=VY-ph*330+ph*ph*520;c.strokeStyle='rgba(255,140,50,.5)';c.lineWidth=5;c.beginPath();for(let k=0;k<8;k++){const q=Math.max(0,ph-k*.012);c.lineTo(VX+dir*q*(240+i*60),VY-q*330+q*q*520)}c.stroke();glow(c,x,y,24,'255,150,50',.8);c.fillStyle='#ffe6a0';ell(c,x,y,4.5,4.5);c.fill()}
  /* the horde pouring down the trails, torches lit, war banners up */
  const tor=[];for(let j=0;j<TRL1.length;j++){const tr=TRL1[j],n=13;for(let i=0;i<n;i++){const f=md(T*.045+i/n+j*.13,1),p=trailAt(tr,f),s=.3+f*.5,a=Math.min(1,f*14),k=HORDE1[(i+j*3)%HORDE1.length],x=p[0]+((i*7)%5-2)*3*s,y=p[1]+2;
    c.globalAlpha=a;rimP(c,x,y,'h1'+k,EN(k),T*6+i*1.7,s,p[2]<0,'#1a0c10','#e8642a',EBOX);c.globalAlpha=1;
    if(i%3===0)tor.push([x+10*s,y-34*s,8+12*s,.85*a]);if(i%5===2)warBanner(c,x-6*s,y-6*s,74*s,T+i,s*1.1,a)}}
  /* crawling out over the crater's rim */
  for(let i=0;i<7;i++){const f=md(T*.08+i/7,1),x=VX-50+i*16,y=VY+2-Math.sin(f*Math.PI)*6,s=.22;c.globalAlpha=Math.min(1,Math.sin(f*Math.PI)*3);walkP(c,x,y,'h1gnaw',EN('gnaw'),T*6+i,s,i%2===0,'#1a0c10',EBOX);c.globalAlpha=1}
  glows(c,tor,'255,150,50');
  /* bats out of the plume */
  for(let i=0;i<16;i++){const ph=(T*.13+i/16)%1,a=i*2.4,x=VX+Math.cos(a)*ph*700+ph*200,y=VY-200-Math.sin(a*1.3)*ph*160-ph*60,s=.5+ph*1.4,fr=Math.floor(md(T*13.5+i*.37,1)*8);pic(c,x,y,'bt'+fr,s,false,'#140810',[-40,-30,80,50],g=>EN('bat')(g,0,fr/8/9))}
  /* Gorrath, rising against the glow */
  const al=clamp((u-.28)*2.6,0,1);if(al>0){const gs=Math.ceil(600*K);if(!gor||gor.width!==gs){gor=document.createElement('canvas');gor.width=gor.height=gs}const g=gor.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,gs,gs);g.setTransform(K,0,0,K,0,0);
    for(const q of[[-6,-5,'#ff8a3a'],[0,0,'#140a0e']]){REMAP=()=>q[2];try{g.save();g.translate(300+q[0],560+q[1]);g.scale(-6,6);ENEMY_ART.boss(g,T*1.4,0,T,{tint:q[2]});g.restore()}finally{REMAP=null}}
    const X0=760,Y0=60+(1-ease.out(al))*170,bob=Math.abs(Math.sin(T*1.4))*2.4*6;c.save();c.globalAlpha=al;c.drawImage(gor,0,0,gs,gs,X0,Y0,600,600);c.restore();
    for(const ex of[294,246]){glow(c,X0+ex,Y0+188-bob,26,'255,90,40',al);c.fillStyle=`rgba(255,226,150,${al})`;ell(c,X0+ex,Y0+188-bob,5,3);c.fill()}}
  /* the forest at the foot, burning */
  put(c,layer('fs1_forest',W+40,170,x=>{x.translate(20,-500);const R=rng(33);x.fillStyle=vg(x,540,670,[[0,'rgba(140,50,30,0)'],[.35,'rgba(120,44,30,.85)'],[.7,'#3a1a18'],[1,'#160c0e']]);x.fillRect(-20,540,W+40,130);
      for(let row=0;row<3;row++)for(let X=-20;X<W+20;X+=11+R()*12){const Y=536+row*13+R()*12,h=(22+R()*24)*(1+row*.2),burnt=R()<.1;const near=BURN1.some(b=>Math.abs(b[0]-X)<26&&Math.abs(b[1]-Y)<30);
        if(burnt||near){x.strokeStyle='#0e080a';x.lineWidth=3;x.beginPath();x.moveTo(X,Y);x.lineTo(X,Y-h*.8);x.moveTo(X,Y-h*.5);x.lineTo(X-h*.22,Y-h*.72);x.moveTo(X,Y-h*.36);x.lineTo(X+h*.24,Y-h*.56);x.stroke()}
        else pine(x,X,Y,h,['#2a141a','#1c0e14','#100a0c'][row],'rgba(255,120,60,'+(.3+R()*.45).toFixed(2)+')')}
      for(const b of BURN1){x.fillStyle=rad(x,b[0],b[1]-10,90*b[2],[[0,'rgba(255,150,60,.45)'],[1,'rgba(255,90,30,0)']]);x.fillRect(b[0]-100*b[2],b[1]-100*b[2],200*b[2],200*b[2])}}),-20,500);
  for(let i=0;i<BURN1.length;i++){const b=BURN1[i];fire(c,b[0]-14*b[2],b[1],b[2]*.9,T,i*3);fire(c,b[0]+12*b[2],b[1]+4,b[2]*.7,T,i*3+1);if(i%2===0)smoke(c,b[0],b[1]-40*b[2],T,6,60,240,'34,18,22',.5,i*.13,50)}
  /* the near ridge, the road's cracked end and its milestone */
  put(c,layer('fs1_fg',W+60,220,x=>{const R=rng(4),top=X=>{const n=Math.max(0,1-Math.abs(X-648)/120);return 70+Math.sin(X*.011)*30+Math.sin(X*.037)*12+n*n*(3-2*n)*30};
      x.beginPath();x.moveTo(-10,220);for(let X=-10;X<=W+70;X+=12)x.lineTo(X,top(X)+R()*6);x.lineTo(W+70,220);x.closePath();x.fillStyle=vg(x,40,220,[[0,'#1c1016'],[1,'#0a0508']]);x.fill();x.strokeStyle=OUT;x.lineWidth=3;x.stroke();
      /* the road */
      x.beginPath();x.moveTo(470,222);x.quadraticCurveTo(560,150,622,top(622)+4);x.lineTo(670,top(670)+4);x.quadraticCurveTo(720,150,820,222);x.closePath();x.fillStyle=vg(x,100,220,[[0,'#3a2a2c'],[1,'#241618']]);x.fill();x.strokeStyle=OUT;x.lineWidth=2.4;x.stroke();
      x.save();x.clip();for(let i=0;i<160;i++){const Y=100+R()*120,k=(Y-100)/120,X=646+(R()-.5)*(50+k*330);x.strokeStyle='rgba(10,4,6,.6)';x.lineWidth=1.2;rr(x,X-4-k*6,Y-2-k*2,8+k*12,4+k*4,2);x.stroke()}
        x.strokeStyle='rgba(255,120,40,.85)';x.lineWidth=2;for(let i=0;i<5;i++){let X=560+i*50+R()*20,Y=120+R()*30;x.beginPath();x.moveTo(X,Y);for(let k=0;k<4;k++){X+=(R()-.5)*30;Y+=12+R()*10;x.lineTo(X,Y)}x.stroke()}x.restore();
      x.strokeStyle='rgba(255,120,40,.9)';x.lineWidth=2.2;for(let i=0;i<9;i++){let X=60+i*150+R()*60,Y=110+R()*40;if(X>440&&X<840)continue;x.beginPath();x.moveTo(X,Y);for(let k=0;k<4;k++){X+=(R()-.5)*40;Y+=12+R()*14;x.lineTo(X,Y)}x.stroke()}
      for(let i=0;i<6;i++){const X=100+i*240+R()*80,Y=86+R()*20;if(X>420&&X<860)continue;x.strokeStyle='#120a0e';x.lineWidth=5;x.beginPath();x.moveTo(X,Y);x.lineTo(X+4,Y-60);x.moveTo(X+2,Y-30);x.lineTo(X-18,Y-48);x.moveTo(X+3,Y-44);x.lineTo(X+20,Y-62);x.stroke()}
      /* the milestone, split, its crown still on it; the toll post fallen across the verge */
      x.save();x.translate(470,150);x.rotate(-.12);x.beginPath();x.moveTo(-14,0);x.lineTo(-14,-34);x.quadraticCurveTo(0,-48,14,-34);x.lineTo(14,0);x.closePath();fs(x,'#5a4a50',OUT,2.4);
      x.strokeStyle='rgba(255,130,50,.9)';x.lineWidth=1.6;x.beginPath();x.moveTo(2,-42);x.lineTo(-3,-28);x.lineTo(3,-18);x.lineTo(-2,0);x.stroke();
      x.beginPath();x.moveTo(-7,-24);x.lineTo(-8,-31);x.lineTo(-4,-28);x.lineTo(0,-33);x.lineTo(4,-28);x.lineTo(8,-31);x.lineTo(7,-24);x.closePath();x.fillStyle='#8a7a5a';x.fill();x.restore();
      x.save();x.translate(842,170);x.rotate(.32);for(let i=0;i<6;i++){x.fillStyle=i%2?'#7a6a62':'#7a2a22';x.fillRect(-60+i*20,-4,20,8)}x.strokeStyle=OUT;x.lineWidth=2;x.strokeRect(-60,-4,120,8);x.restore();
      x.fillStyle='#120a0e';rr(x,900,136,10,52,2);x.fill()}),-30,500);
  /* the vanguard, come through onto the road */
  const vt=[];for(let i=0;i<4;i++){const f=md(T*.05+i/4,1),y=lerp(594,700,f*f),s=lerp(.42,1.05,f*f),x=lerp(646,600+i*30,f)+((i%2)*2-1)*f*40,a=Math.min(1,f*8,(1-f)*6),k=['gnaw','brute','torch','skirm'][i];
    c.globalAlpha=a;rimP(c,x,y,'h1'+k,EN(k),T*6+i*2,s,i%2===0,'#1a0c10','#e8642a',EBOX);c.globalAlpha=1;vt.push([x+10*s,y-34*s,10+14*s,.85*a])}
  glows(c,vt,'255,150,50');
  /* ash falling */
  c.fillStyle='rgba(210,190,180,.5)';c.beginPath();for(let i=0;i<70;i++){const x=md(i*97.3+T*(14+(i%5)*3),W+40)-20,y=md(i*53.7+T*(30+(i%7)*4),H+20)-10;c.rect(x,y,2,2)}c.fill();
  c.restore()}

/* ---------- 2: village after village ----------
   Down a village street at night: burning houses, the church, the broken toll house, the horde coming up the road, villagers fleeing. */
const VPx=640,VPy=372;
const hpos=(side,z)=>{const d=1-z,e=d*d;return{x:VPx+side*(60+e*560),y:VPy+6+e*330,s:.22+e*1.55}};
/* the houses: side, depth (0 near, 1 far), burning, behind the front row */
const HOUSES=[];{const R=rng(61);for(const side of[-1,1])for(let z=side>0?.05:.09;z<.95;z+=.06+R()*.035){if(side>0&&z>.24&&z<.4)continue;if(R()<.12)continue;HOUSES.push({side,z,burn:R()<.62,back:0,r:(R()*3)|0,w:(R()*3)|0})}
  for(const side of[-1,1])for(let z=.3;z<.96;z+=.09+R()*.05){if(side<0&&z>.5&&z<.62)continue;HOUSES.push({side,z,burn:R()<.5,back:1,r:(R()*3)|0,w:(R()*3)|0})}
  HOUSES.sort((a,b)=>b.z-a.z||b.back-a.back)}
const hplace=h=>{const p=hpos(h.side,h.z);return h.back?{x:p.x+h.side*120*p.s,y:p.y-26*p.s,s:p.s*.86}:p};
const CHURCH2=hpos(-1,.56),MILL2=[262,334];
const FIRES=[];   /* each fire's light for the graphics pass: x, y, size (one a burning building) */
/* a flame without its glow (the glows are stamped together) */
function flame(c,x,y,s,t,i){const f=.75+.25*Math.sin(t*11+i*2.1),g=Math.sin(t*7+i*1.3);
  for(const L of[[1,'#c8361a'],[.8,'#ff7a2a'],[.56,'#ffc24d'],[.3,'#fff2c0']]){const k=L[0];c.fillStyle=L[1];c.beginPath();c.moveTo(x-12*s*k,y);
    c.bezierCurveTo(x-17*s*k,y-16*s*k,x-6*s*k+g*2*s,y-(24+f*12)*s*k,x+g*4*s,y-(40+f*16)*s*k);c.bezierCurveTo(x+4*s*k,y-26*s*k,x+16*s*k,y-20*s*k,x+12*s*k,y);c.closePath();c.fill()}}
/* the windmill at night: the same mill, its sails turning slow, its cap afire */
function nightMill(c,x,y,s,t){c.save();c.translate(x,y);c.scale(s,s);poly(c,[-14,0,-9,-50,9,-50,14,0]);fs(c,'#4a3a40',OUT,2);c.fillStyle='rgba(255,140,60,.35)';poly(c,[-14,0,-9,-50,-3,-50,-6,0]);c.fill();
  poly(c,[-12,-48,0,-64,12,-48]);fs(c,'#2a1a1e',OUT,2);rr(c,-3,-36,6,7,1.5);fs(c,'#ffb04a',OUT,1.2);
  c.translate(0,-50);c.rotate(t*.35);for(let i=0;i<4;i++){c.rotate(TAU/4);c.strokeStyle=OUT;c.lineWidth=3;c.beginPath();c.moveTo(2,0);c.lineTo(36,0);c.stroke();if(i!==1){c.fillStyle=i===3?'rgba(60,30,30,.9)':'#3a2c30';c.fillRect(8,-3.5,26,7);c.strokeStyle='#1a0e10';c.lineWidth=1;c.strokeRect(8,-3.5,26,7)}}
  c.beginPath();c.arc(0,0,3,0,TAU);fs(c,'#2a1a1e',OUT,1.2);c.restore()}
function scene2(c,u,T){const d0=DEAD;DEAD=false;try{scene2_(c,u,T)}finally{DEAD=d0}}
function scene2_(c,u,T){
  put(c,layer('fs2_sky',W,H,x=>{x.fillStyle=vg(x,0,H,[[0,'#0d0710'],[.38,'#2a0f18'],[.52,'#7a2a16'],[.56,'#3a1416'],[1,'#120a0c']]);x.fillRect(0,0,W,H);const R=rng(2);
      for(let i=0;i<70;i++){x.fillStyle=`rgba(255,240,220,${.2+R()*.5})`;ell(x,R()*W,R()*200,.9,.9);x.fill()}
      range(x,0,W,VPy+10,[[120,60,170],[330,40,140],[520,70,160],[800,50,170],[1000,80,190],[1200,50,150]],['#2a1420','#3a1a1e','rgba(0,0,0,.25)','rgba(0,0,0,.2)'],0,'150,50,26',R);
      /* other villages burning on the far slopes */
      for(const v of[[96,VPy-6,7],[210,VPy-16,5],[438,VPy-22,6],[930,VPy-18,6],[1080,VPy-8,8],[1210,VPy-2,5]]){x.fillStyle=rad(x,v[0],v[1],70,[[0,'rgba(255,120,40,.5)'],[1,'rgba(255,90,30,0)']]);x.fillRect(v[0]-70,v[1]-70,140,140);
        for(let i=0;i<v[2];i++){const X=v[0]+(i-v[2]/2)*9+R()*3,Y=v[1]+R()*4;x.fillStyle='#1a0c10';x.fillRect(X-3.5,Y-5,7,5);poly(x,[X-4.5,Y-4,X,Y-9,X+4.5,Y-4]);x.fill();if(R()<.6){x.fillStyle='#ffb04a';poly(x,[X-2,Y-8,X,Y-14-R()*4,X+2,Y-8]);x.fill()}}}
      /* the hill with the windmill */
      x.beginPath();x.moveTo(120,VPy+12);x.quadraticCurveTo(220,MILL2[1]-6,300,MILL2[1]+2);x.quadraticCurveTo(380,MILL2[1]+8,460,VPy+12);x.closePath();x.fillStyle='#1e0e14';x.fill();x.strokeStyle='rgba(255,120,60,.4)';x.lineWidth=1.6;x.stroke()}),0,0);
  /* the smoke of it all, a low roof lit from beneath, drifting */
  const sm=layer('fs2_smoke',1800,300,x=>{const R=rng(71);for(let i=0;i<15;i++)cloud(x,R()*1800,90+R()*150,200+R()*260,34+R()*30,R,'rgba(46,22,30,.92)','rgba(170,62,36,.85)','rgba(20,8,14,.5)')});
  const sx=-((T*6)%1800);c.globalAlpha=.9;put(c,sm,sx,-20);put(c,sm,sx+1800,-20);c.globalAlpha=1;
  for(const q of[[200,VPy-20],[470,VPy-30],[960,VPy-24],[1160,VPy-14]]){glow(c,q[0],q[1],110+Math.sin(T*2+q[0])*12,'255,110,30',.35);smoke(c,q[0],q[1]-10,T,10,60,300,'50,26,30',.55,q[0]*.001,50)}
  nightMill(c,MILL2[0],MILL2[1],1.05,T);flame(c,MILL2[0]-2,MILL2[1]-58,.75,T,51);flame(c,MILL2[0]+18,MILL2[1]-74,.45,T,52);smoke(c,MILL2[0],MILL2[1]-80,T,7,40,220,'34,18,22',.5,.4,40);
  /* the street, the houses along it and behind them, the church, the toll house */
  put(c,layer('fs2_vil',W,H,x=>{const R=rng(23);
      x.beginPath();x.moveTo(0,H);x.lineTo(0,VPy+30);x.lineTo(W,VPy+30);x.lineTo(W,H);x.closePath();x.fillStyle=vg(x,VPy,H,[[0,'#2a1a16'],[1,'#3a261c']]);x.fill();
      /* gardens and fences between the houses */
      for(let i=0;i<60;i++){const side=R()<.5?-1:1,z=R()*.9,p=hpos(side,z),X=p.x+side*(R()*80-20)*p.s,Y=p.y+4*p.s;x.fillStyle=R()<.5?'rgba(60,40,24,.6)':'rgba(70,56,30,.6)';ell(x,X,Y,26*p.s,6*p.s);x.fill()}
      x.beginPath();x.moveTo(VPx-10,VPy+6);x.lineTo(VPx+10,VPy+6);x.lineTo(1000,H);x.lineTo(280,H);x.closePath();x.fillStyle=vg(x,VPy,H,[[0,'#5a4030'],[1,'#8a6a4a']]);x.fill();
      for(let i=0;i<180;i++){const d=Math.sqrt(R()),y=VPy+8+d*d*(H-VPy),hw=10+d*d*360,X=VPx+(R()-.5)*hw*2;x.fillStyle=R()<.5?'rgba(30,20,14,.4)':'rgba(220,180,130,.25)';ell(x,X,y,1+d*3,.6+d*1.6);x.fill()}
      /* cart ruts and things dropped in the flight */
      x.strokeStyle='rgba(40,26,18,.5)';x.lineWidth=2;for(const k of[-.35,.35]){x.beginPath();x.moveTo(VPx+k*8,VPy+8);x.lineTo(VPx+k*600,H);x.stroke()}
      for(let i=0;i<16;i++){const d=.35+R()*.6,e=d*d,y=VPy+8+e*(H-VPy),X=VPx+(R()-.5)*(10+e*330)*1.8,s=.3+e*1.4;if(R()<.5){x.save();x.translate(X,y);x.rotate((R()-.5)*1.4);rr(x,-8*s,-5*s,16*s,10*s,2*s);fs(x,'#6a4a2a',OUT,1.4);x.restore()}else{x.beginPath();x.ellipse(X,y-3*s,6*s,4*s,R()*3,0,TAU);fs(x,'#c8b48a',OUT,1.2)}}
      let church=false;
      for(const h of HOUSES){if(!church&&h.z<.56){x.save();x.translate(CHURCH2.x-150*CHURCH2.s,CHURCH2.y-30*CHURCH2.s);x.scale(CHURCH2.s*2.6,CHURCH2.s*2.6);
          chouse(x,-14,0,40,26,R,{gable:true,roofs:[['#5a4048','#7a5a62','#3a2830']],walls:['#b8b0a8'],chim:false,lit:true});x.fillStyle='#b8b0a8';x.fillRect(12,-46,18,46);x.strokeStyle=OUT;x.lineWidth=2;x.strokeRect(12,-46,18,46);
          rr(x,17,-38,8,11,4);x.fillStyle='#ffb04a';x.fill();x.stroke();poly(x,[10,-46,21,-80,32,-46]);fs(x,'#3a2830',OUT,2);x.fillStyle='#120a0c';poly(x,[21,-80,26,-62,22,-58,24,-50,18,-56]);x.fill();x.restore();church=true}
        const p=hplace(h);house(x,p.x,p.y,p.s,R,['#9a6b35','#a5763c','#8a5f30'][h.r],['#d4bf94','#c9b388','#ddc9a0'][h.w])}
      /* the toll house: a stone tower, its booth, its barrier broken across the road */
      {const p=hpos(1,.32);x.save();x.translate(p.x+70*p.s,p.y);x.scale(p.s*1.1,p.s*1.1);
        rr(x,40,-60,56,60,2);fs(x,'#8a7a6a',OUT,2.4);poly(x,[34,-58,68,-86,102,-58]);fs(x,'#5a3a2a',OUT,2.4);rr(x,58,-44,16,22,6);fs(x,'#ffb347',OUT,2);
        rr(x,-30,-150,60,150,3);x.fillStyle=vg(x,-150,0,[[0,'#b9bccb'],[1,'#7d8296']]);x.fill();x.strokeStyle=OUT;x.lineWidth=2.6;x.stroke();
        for(let i=0;i<4;i++){rr(x,-32+i*17,-162,12,13,1.5);fs(x,'#aeb2c2',OUT,2)}rr(x,-10,-110,20,26,8);fs(x,'#ffb347',OUT,2);rr(x,-12,-44,24,44,10);fs(x,'#3a2a22',OUT,2);
        x.save();x.translate(-34,-40);x.rotate(.38);for(let i=0;i<4;i++){x.fillStyle=i%2?'#e8e2d6':'#c43a2e';x.fillRect(-i*28-28,-5,28,10)}x.strokeStyle=OUT;x.lineWidth=2;x.strokeRect(-112,-5,112,10);x.restore();
        x.save();x.translate(-190,-4);x.rotate(-.08);for(let i=0;i<4;i++){x.fillStyle=i%2?'#e8e2d6':'#c43a2e';x.fillRect(i*28,-5,28,10)}x.strokeStyle=OUT;x.lineWidth=2;x.strokeRect(0,-5,112,10);x.restore();
        rr(x,-204,-40,12,40,2);fs(x,'#5a4a3e',OUT,2);x.restore()}
      /* night over it all, warm where the fires are */
      x.globalCompositeOperation='source-atop';x.fillStyle='rgba(16,8,30,.5)';x.fillRect(0,0,W,H);
      for(const h of HOUSES){if(!h.burn)continue;const p=hplace(h);x.fillStyle=rad(x,p.x,p.y-90*p.s,200*p.s,[[0,'rgba(255,140,50,.5)'],[1,'rgba(255,140,50,0)']]);x.fillRect(p.x-240*p.s,p.y-300*p.s,480*p.s,360*p.s)}
      x.fillStyle=rad(x,CHURCH2.x-120*CHURCH2.s,CHURCH2.y-120*CHURCH2.s,260*CHURCH2.s,[[0,'rgba(255,140,50,.45)'],[1,'rgba(255,140,50,0)']]);x.fillRect(0,0,W,H);
      x.globalCompositeOperation='source-over'}),0,0);
  /* smoke going up in columns behind the flames */
  for(let i=0;i<HOUSES.length;i+=3){const h=HOUSES[i];if(!h.burn)continue;const p=hplace(h);smoke(c,p.x,p.y-150*p.s,T,8,70*p.s+20,360*p.s+120,'62,38,38',.42,i*.17,60*p.s)}
  smoke(c,150,620,T,9,60,300,'40,24,26',.55,.3,40);
  /* fires: on the burning houses, the church spire, the toll tower */
  FIRES.length=0;const fg=[];
  HOUSES.forEach((h,i)=>{if(!h.burn)return;const p=hplace(h),s=p.s,n=s>.6?3:s>.32?2:1;FIRES.push([p.x,p.y-80*s,s*(n>1?1.2:1)]);for(let k=0;k<n;k++){const off=n===1?0:(k/(n-1)-.5)*52,fx=p.x+off*s,fy=p.y-(86-Math.abs(off)*.7)*s;flame(c,fx,fy,s*1.15,T,i*3+k);fg.push([fx,fy-18*s,50*s,n>1?.32:.45])}});
  {const s=CHURCH2.s*2.6,fx=CHURCH2.x-150*CHURCH2.s+21*s+3*s,fy=CHURCH2.y-30*CHURCH2.s-66*s;FIRES.push([fx,fy,s*.5]);flame(c,fx,fy,s*.55,T,77);fg.push([fx,fy-10,30*s,.6])}
  {const p=hpos(1,.32),x0=p.x+70*p.s,y0=p.y-170*p.s*1.1;flame(c,x0,y0,p.s*1.6,T,17);FIRES.push([x0,y0,p.s*1.4]);fg.push([x0,y0-28*p.s,80*p.s,.5]);
    const bx=p.x+70*p.s-150*p.s*1.1,by=p.y-4*p.s*1.1;flame(c,bx,by,p.s*.6,T,18);fg.push([bx,by-10,30*p.s,.5])}
  glows(c,fg,'255,130,40');
  /* the horde coming up the road, the villagers fleeing along the house fronts */
  const N=46,list=[],tor=[];for(let i=0;i<N;i++){const d=((i*.6180339)%1+T*.035+u*.02)%1,lane=((i*7)%9)/4-1;list.push({d,lane,i,h:1})}
  for(let i=0;i<14;i++){const side=i%2?1:-1,d=md(T*.05+i*.137+.3,1)*.9+.25;list.push({d,side,i,v:1})}
  for(let i=0;i<2;i++){const d=md(T*.045+i*.5+.1,1)*.85+.3;list.push({d,side:i?1:-1,i,cart:1})}
  list.sort((a,b)=>a.d-b.d);
  for(const m of list){const e=m.d*m.d,y=VPy+8+e*(H-VPy+40);if(y>H+80)continue;
    if(m.h){const hw=8+e*330,x=VPx+m.lane*hw*.78,s=.2+e*2.1,k=['gnaw','brute','shield','skirm','torch','gnaw','sapper','shaman'][m.i%8],a=Math.min(1,m.d*12);c.globalAlpha=a;
      if(m.d<.6)rimP(c,x,y,'h2'+k,EN(k),T*7+m.i,s,m.lane>=0,'#24121a','#d8602a',EBOX);
      else{c.save();c.translate(x,y);c.scale(s*(m.lane<0?1:-1),s);ENEMY_ART[k](c,T*7+m.i,0,T+m.i,{});c.restore()}
      c.globalAlpha=1;if(m.i%4===0)tor.push([x+10*s,y-36*s,14+18*e,.8*a]);if(m.i%7===3)warBanner(c,x-8*s,y-6*s,90*s,T+m.i,s*1.2,a);continue}
    const off=27+400*e,s=(.22+e*1.55)*1.15,x=VPx+m.side*off,a=Math.min(1,(m.d-.25)*10);c.globalAlpha=a;
    if(m.cart)walkP(c,x,y,'c2',CARTP,T*12+m.i,s*1.5,m.side<0,null,CBOX,8);else walkP(c,x,y,'r2'+(m.i%5),RUNP([1,4,6,9,2][m.i%5]),T*11+m.i*1.3,s,m.side<0,null,FBOX,8);c.globalAlpha=1}
  glows(c,tor,'255,150,50');
  for(let i=0;i<9;i++){const x=((i*211+T*110)%(W+200))-100,y=90+(i*53)%170+Math.sin(T*3+i)*14,fr=Math.floor(md(T*13.5+i*.37,1)*8);pic(c,x,y,'bt'+fr,1.6,false,'#140810',[-40,-30,80,50],g=>EN('bat')(g,0,fr/8/9))}
  /* a burning cart and a broken fence in the corners */
  put(c,layer('s2fg',W,200,x=>{const R=rng(6);x.fillStyle='#0e0809';x.beginPath();x.moveTo(0,200);x.lineTo(0,120);x.quadraticCurveTo(140,90,300,150);x.lineTo(300,200);x.closePath();x.fill();
      x.beginPath();x.moveTo(W,200);x.lineTo(W,110);x.quadraticCurveTo(1120,80,980,160);x.lineTo(980,200);x.closePath();x.fill();
      x.strokeStyle='#0e0809';x.lineWidth=7;for(let i=0;i<5;i++){const X=1010+i*55,Y=150-i*10;x.beginPath();x.moveTo(X,Y);x.lineTo(X+(i%2?6:-4),Y-80+R()*20);x.stroke()}x.lineWidth=5;x.beginPath();x.moveTo(1000,100);x.lineTo(1260,60);x.moveTo(1010,130);x.lineTo(1200,108);x.stroke();
      x.save();x.translate(150,130);x.rotate(-.2);x.fillStyle='#160c0c';x.fillRect(-70,-40,140,30);x.beginPath();x.arc(-40,-6,24,0,TAU);x.arc(46,-6,24,0,TAU);x.fill();x.restore()}),0,560);
  fire(c,140,668,1.6,T,40);fire(c,170,662,1.2,T,41)}

/* ---------- 3: the dark is one march from the castle ---------- */
function scene3(c,u,T){const z=1.1,ox=-W/2+30-u*60;c.save();c.translate(W/2,H/2);c.scale(z,z);c.translate(ox,-H/2);WMAP.ready();
  c.save();c.scale(1/MSC,1/MSC);c.translate(-MCX,-MCY);const d0=DEAD;DEAD=false;WMAP.draw(c,T,{base:d0?WMAP.alt(false):undefined,view:[MCX-60,MCY-60,MCX+1280*MSC+60,MCY+720*MSC+60]});DEAD=d0;c.restore();
  const e=W*(1.08-u*.86),fx=y=>e+Math.sin(y*.016+T*1.1)*34+Math.sin(y*.047-T*1.7)*14;
  NODES.forEach((n,i)=>{const x=(n[0]-MCX)/MSC,y=(n[1]-MCY)/MSC;if(x>fx(y)-80)fire(c,x,y+6,1.9,T,i)});
  /* the dark: a soft, breathing front, then black */
  for(let k=5;k>=0;k--){c.fillStyle=`rgba(18,4,10,${k?.16:.86})`;c.beginPath();c.moveTo(W+120,-60);for(let y=-60;y<=H+60;y+=12)c.lineTo(fx(y)-k*26+Math.sin(y*.09+T*2+k)*6*k,y);c.lineTo(W+120,H+60);c.closePath();c.fill()}
  c.strokeStyle='rgba(10,2,6,.75)';c.lineCap='round';for(let i=0;i<9;i++){const y0=40+i*78,x0=fx(y0)-6,len=40+((i*37)%50)+Math.sin(T*1.3+i)*18;c.lineWidth=10;c.beginPath();c.moveTo(x0,y0);c.bezierCurveTo(x0-len*.4,y0-14,x0-len*.7,y0+18+Math.sin(T+i)*8,x0-len,y0+4);c.stroke();c.lineWidth=4;c.stroke()}
  for(let i=0;i<22;i++){const x=fx(0)+60+((i*137)%Math.max(60,W-fx(0))),y=60+(i*97)%(H-120);if(x<fx(y)+30)continue;const bl=Math.sin(T*1.6+i*2.3)>-.75?1:0;if(bl){glow(c,x,y,10,'255,40,30',.85);glow(c,x+12,y+1,10,'255,40,30',.85);c.fillStyle='#ffb0a0';ell(c,x,y,1.6,1.2);c.fill();ell(c,x+12,y+1,1.6,1.2);c.fill()}}
  glow(c,1190,90,240+Math.sin(T*2)*20,'255,50,30',.35);
  glow(c,78,520,170+Math.sin(T*2.4)*14,'255,220,130',.55);c.restore()}

/* ---------- 4: raise the towers, hold the road ----------
   Dawn under the castle walls: masons and a crane on the wall, the army mustering, the towers rising, the road running off toward the dark. */
/* the road that leaves the gate and goes off to the right, over the crest (stage units) */
const RD4=road([[860,420,14],[930,432,16],[1010,444,18],[1090,452,19],[1170,460,20],[1250,468,21],[1330,474,22]]);
const SUN4=u=>lerp(360,300,ease.out(u));
/* the ranks: x, y, scale, kind, facing */
const RANKS4=[];{const R=rng(88);for(const g of[[34,500,4,3,1],[1124,500,4,3,-1]])for(let r=0;r<g[3];r++)for(let i=0;i<g[2];i++){const s=1.15+r*.2;RANKS4.push([g[0]+i*34*s/1.2+r*(g[4]>0?6:-6),g[1]+r*36,s,r===0?'knight':r===1?'arms':'levy',g[4],R()*2])}RANKS4.sort((a,b)=>a[1]-b[1])}
function scene4(c,u,T){const d0=DEAD;DEAD=false;try{scene4_(c,u,T)}finally{DEAD=d0}}
function scene4_(c,u,T){const sy=SUN4(u);
  put(c,layer('s4sky',W,H,x=>{x.fillStyle=vg(x,0,H,[[0,'#16204a'],[.3,'#3d3f78'],[.48,'#b45f6a'],[.58,'#f39a5c'],[.66,'#ffd38a'],[1,'#ffe4b0']]);x.fillRect(0,0,W,H);const R=rng(44);
      for(let i=0;i<60;i++){x.fillStyle=`rgba(255,255,255,${(.2+R()*.6)*(1-i/60)})`;ell(x,R()*W,R()*170,1,1);x.fill()}
      for(let i=0;i<7;i++)cloud(x,R()*W,140+R()*130,180+R()*200,22+R()*18,R,'rgba(255,190,150,.85)','rgba(120,70,110,.85)')}),0,0);
  /* the dark on the right horizon, where the road goes */
  put(c,layer('fs4_dark',W,480,x=>{const R=rng(46);x.fillStyle=lin(x,820,0,W,0,[[0,'rgba(30,10,24,0)'],[.55,'rgba(36,12,26,.55)'],[1,'rgba(24,6,16,.88)']]);x.fillRect(0,0,W,480);
      for(let i=0;i<6;i++)cloud(x,1000+R()*320,100+R()*200,200+R()*160,30+R()*20,R,'rgba(40,16,30,.95)','rgba(150,40,40,.8)','rgba(10,4,10,.5)')}),0,0);
  glow(c,640,sy,620,'255,220,150',.55);glow(c,640,sy,150,'255,250,220',.85);c.fillStyle='#fff6d6';ell(c,640,sy,52,52);c.fill();
  put(c,layer('s4far',W,460,x=>{const R=rng(14);range(x,0,W,380,[[80,120,200],[300,90,170],[520,60,140],[760,80,160],[960,130,200],[1180,100,170]],['#6a5a8a','#a07a9a','rgba(40,30,70,.3)','rgba(40,30,70,.2)'],100,'255,190,140',R);
      x.beginPath();x.moveTo(1080,380);x.lineTo(1142,300);x.quadraticCurveTo(1156,292,1170,298);x.lineTo(1240,380);x.closePath();x.fillStyle='#4a3a5a';x.fill()}),0,0);
  glow(c,1156,296,60+Math.sin(T*2)*8,'255,80,40',.5);smoke(c,1156,292,T,8,30,140,'90,60,80',.4,0,40);
  /* the plains beyond, the road running off into the dark, villages there already burning */
  put(c,layer('fs4_vale',W,140,x=>{x.translate(0,-370);const R=rng(15);x.fillStyle=vg(x,376,510,[[0,'#8a7a8a'],[1,'#6a6a6a']]);x.fillRect(0,376,W,134);
      for(let i=0;i<50;i++){const X=R()*W,Y=384+R()*80,w=40+R()*80;x.fillStyle=['rgba(180,150,110,.35)','rgba(120,140,90,.35)','rgba(160,130,90,.3)'][i%3];x.fillRect(X,Y,w,6+R()*8)}
      for(let i=0;i<70;i++){const X=R()*W,Y=384+R()*90;x.fillStyle='rgba(50,60,50,.6)';ell(x,X,Y,3+R()*3,2.4+R()*2);x.fill()}
      x.strokeStyle='rgba(230,200,150,.85)';x.lineWidth=3;x.beginPath();x.moveTo(1290,476);x.quadraticCurveTo(1230,440,1190,430);x.quadraticCurveTo(1130,418,1170,404);x.quadraticCurveTo(1200,394,1166,384);x.stroke();
      for(const v of[[1110,404],[1214,396],[1062,420]]){x.fillStyle='#2a1a22';for(let i=0;i<3;i++){x.fillRect(v[0]+i*7-10,v[1]-4,6,4);poly(x,[v[0]+i*7-11,v[1]-3,v[0]+i*7-7,v[1]-7,v[0]+i*7-3,v[1]-3]);x.fill()}x.fillStyle='rgba(255,140,60,.9)';ell(x,v[0],v[1]-6,2.4,3.4);x.fill()}
      x.fillStyle=lin(x,880,0,W,0,[[0,'rgba(30,10,24,0)'],[.6,'rgba(36,12,26,.5)'],[1,'rgba(24,6,16,.85)']]);x.fillRect(0,376,W,134);
      x.fillStyle=vg(x,376,420,[[0,'rgba(255,200,150,.35)'],[1,'rgba(255,200,150,0)']]);x.fillRect(0,376,880,44)}),0,370);
  for(const v of[[1110,398],[1214,390],[1062,414]]){glow(c,v[0],v[1],22+Math.sin(T*5+v[0])*4,'255,110,40',.6)}
  /* the town and the keep behind the walls, the sun behind them */
  put(c,layer('fs4_town',W,320,x=>{const R=rng(52),P={wall:'#8a809a',wallL:'#b8a8b8',wallD:'#6a6080',wallDD:'#4e4866',roof:'#5a4a78',roofL:'#8a6a98',roofD:'#3a2e58',gold:'#ecc24c'};
      /* the houses climbing behind the wall */
      const H4=[];for(let row=0;row<3;row++)for(let X=150+row*14;X<1000;X+=24+R()*12){if(X>566&&X<714&&row>0)continue;H4.push([X,322-row*13+(R()-.5)*4,20+R()*10,12+R()*5])}
      for(const h of H4)chouse(x,h[0],h[1],h[2],h[3],R,{walls:['#b8a8b8','#a898ac','#c4b2bc'],roofs:[['#7a4a5a','#a86a72','#4e2e40'],['#5a4a78','#8a6a98','#3a2e58'],['#8a5a4a','#b47a62','#5a3a30']],side:'#7a6a84',lit:true,chim:false});
      /* the keep, its towers, the church */
      const tw=(cx,by,r,h,roof)=>{x.beginPath();x.moveTo(cx-r,by-h);x.lineTo(cx-r,by);x.lineTo(cx+r,by);x.lineTo(cx+r,by-h);x.closePath();x.fillStyle=lin(x,cx-r,0,cx+r,0,[[0,P.wallL],[.35,P.wall],[1,P.wallDD]]);x.fill();x.strokeStyle=OUT;x.lineWidth=2;x.stroke();
        for(let i=0;i<4;i++){rr(x,cx-r-2+i*(2*r+4)/4,by-h-7,(2*r+4)/4-2,8,1);fs(x,P.wallD,OUT,1.6)}for(const f of[.3,.6])if(h*f>14){rr(x,cx-3,by-h+h*f,6,9,3);x.fillStyle='#ffc65a';x.fill()}
        if(roof){poly(x,[cx-r-4,by-h-7,cx,by-h-7-r*2.6,cx+r+4,by-h-7]);x.fillStyle=lin(x,cx-r,0,cx+r,0,[[0,P.roofL],[.4,P.roof],[1,P.roofD]]);x.fill();x.strokeStyle=OUT;x.lineWidth=2;x.stroke()}};
      x.fillStyle=lin(x,280,0,420,0,[[0,P.wallL],[.4,P.wall],[1,P.wallDD]]);x.fillRect(282,196,128,110);x.strokeStyle=OUT;x.lineWidth=2.4;x.strokeRect(282,196,128,110);for(let i=0;i<8;i++){rr(x,280+i*16.4,188,11,10,1.5);fs(x,P.wallD,OUT,1.6)}
      for(const wx of[312,346,380]){rr(x,wx-5,226,10,18,5);x.fillStyle='#ffc65a';x.fill();x.strokeStyle=OUT;x.lineWidth=1.4;x.stroke()}
      tw(282,306,20,150,1);tw(410,306,20,140,1);tw(346,196,16,60,1);tw(520,318,14,76,1);tw(760,318,14,84,1);
      x.fillStyle=P.wall;x.fillRect(860,250,26,70);x.strokeStyle=OUT;x.lineWidth=2;x.strokeRect(860,250,26,70);poly(x,[856,250,873,190,890,250]);x.fillStyle=P.roofD;x.fill();x.stroke();line(x,873,190,873,178,OUT,2.4);line(x,868,184,878,184,OUT,2.4);
      x.fillStyle='rgba(255,200,140,.28)';for(const q of[[282,156],[410,166],[346,136]]){x.fillRect(q[0]-20,q[1],6,150)}
      x.fillStyle=vg(x,180,320,[[0,'rgba(255,190,140,0)'],[1,'rgba(255,190,140,.22)']]);x.globalCompositeOperation='source-atop';x.fillRect(0,0,W,320);x.globalCompositeOperation='source-over'}),0,0);
  for(const q of[[282,96,'#2f5fb8'],[410,108,'#c43a2e'],[346,82,'#e8c048']]){line(c,q[0],q[1]+20,q[0],q[1]-6,OUT,2.4);flag(c,q[0]+1,q[1]-6,T*1.4+q[0]*.01,q[2],22,13)}
  /* sentries on the walk, behind the merlons */
  for(const q of[[262,-1],[392,1],[620,-1],[700,1],[940,-1]])idleP(c,q[0],305,'sn',TR('levy'),T+q[0]*.01,.62,q[1]<0,null,TBOX);
  /* the walls, their gate, banners hung on them, the scaffold */
  put(c,layer('fs4_wall',W,200,x=>{const R=rng(3);x.translate(0,-250);
      x.fillStyle=vg(x,306,390,[[0,'#8a8aa8'],[1,'#5a5a78']]);x.fillRect(150,306,850,84);x.strokeStyle=OUT;x.lineWidth=3;x.strokeRect(150,306,850,84);for(let X=150;X<996;X+=26){rr(x,X,292,16,16,2);fs(x,'#7c7c9a',OUT,2.2)}
      x.strokeStyle='rgba(30,30,60,.25)';x.lineWidth=1.4;for(let y=316;y<390;y+=14){x.beginPath();for(let X=150+((y/14)%2?13:0);X<1000;X+=26){x.moveTo(X,y);x.lineTo(X+18,y)}x.stroke()}
      x.fillStyle=lin(x,0,0,W,0,[[0,'rgba(255,190,120,0)'],[.5,'rgba(255,200,130,.35)'],[1,'rgba(255,190,120,0)']]);x.fillRect(150,292,850,20);
      /* the gatehouse where the road comes in */
      for(const gx of[828,892]){rr(x,gx-18,276,36,114,2);x.fillStyle=lin(x,gx-18,0,gx+18,0,[[0,'#a8a8c4'],[1,'#6a6a88']]);x.fill();x.strokeStyle=OUT;x.lineWidth=2.4;x.stroke();for(let i=0;i<3;i++){rr(x,gx-20+i*14,266,10,12,1.5);fs(x,'#8a8aa8',OUT,2)}rr(x,gx-4,300,8,14,4);x.fillStyle='#ffc65a';x.fill()}
      x.beginPath();x.moveTo(842,390);x.lineTo(842,346);x.arc(860,346,18,Math.PI,0);x.lineTo(878,390);x.closePath();x.fillStyle='#ffcf7a';x.fill();x.strokeStyle=OUT;x.lineWidth=2.4;x.stroke();x.fillStyle='rgba(255,240,200,.6)';x.fillRect(846,360,28,30);
      x.strokeStyle='#5a5a6a';x.lineWidth=2;x.beginPath();for(let i=1;i<5;i++){x.moveTo(842+i*7.2,328);x.lineTo(842+i*7.2,338)}x.stroke();
      /* the corner tower where the wall ends */
      x.beginPath();x.moveTo(976,282);x.lineTo(976,392);x.ellipse(1000,392,24,7,0,Math.PI,0,true);x.lineTo(1024,282);x.closePath();x.fillStyle=lin(x,976,0,1024,0,[[0,'#b4b4cc'],[.4,'#8a8aa8'],[1,'#5a5a78']]);x.fill();x.strokeStyle=OUT;x.lineWidth=2.4;x.stroke();
      for(let i=0;i<4;i++){rr(x,972+i*13,270,9,13,1.5);fs(x,'#8a8aa8',OUT,2)}rr(x,994,312,10,16,5);x.fillStyle='#ffc65a';x.fill();
      /* banners hung down the wall */
      for(const b of[[345,'#c43a2e'],[548,'#2f5fb8'],[730,'#c43a2e'],[948,'#2f5fb8']]){x.beginPath();x.moveTo(b[0]-12,308);x.lineTo(b[0]+12,308);x.lineTo(b[0]+12,366);x.lineTo(b[0],358);x.lineTo(b[0]-12,366);x.closePath();x.fillStyle=b[1];x.fill();x.strokeStyle=OUT;x.lineWidth=2;x.stroke();
        x.strokeStyle='#e8c048';x.lineWidth=2;x.beginPath();x.moveTo(b[0]-8,312);x.lineTo(b[0]-8,358);x.moveTo(b[0]+8,312);x.lineTo(b[0]+8,358);x.stroke();x.fillStyle='#e8c048';ell(x,b[0],330,5,5);x.fill()}
      /* the scaffold against the wall, stones piled at its foot */
      for(const k of[0,1]){x.strokeStyle=k?'#b08a50':OUT;x.lineWidth=k?2.4:4.6;x.beginPath();for(const px of[470,505,540,575]){x.moveTo(px,392);x.lineTo(px,300)}for(const py of[384,350,316]){x.moveTo(466,py);x.lineTo(580,py)}x.moveTo(470,384);x.lineTo(505,350);x.moveTo(540,350);x.lineTo(575,316);x.stroke()}
      for(const py of[350,316]){rr(x,464,py-5,120,6,2);fs(x,'#c89a5a',OUT,1.6)}
      for(let i=0;i<7;i++){const X=590+(i%4)*14,Y=392-Math.floor(i/4)*10;rr(x,X-6,Y-10,13,10,1.5);fs(x,'#c4c0cc',OUT,1.4)}
      /* the treadwheel crane on the walk */
      x.save();x.translate(522,292);line(x,-12,0,0,-40,OUT,4);line(x,12,0,0,-40,OUT,4);line(x,-12,0,0,-40,'#9a6a3a',2.2);line(x,12,0,0,-40,'#9a6a3a',2.2);line(x,0,-40,40,-70,OUT,5);line(x,0,-40,40,-70,'#9a6a3a',3);x.restore()}),0,250);
  /* the crane at work: its wheel turning, a block going up and down */
  {const h=Math.sin(T*.9)*.5+.5,by=388-h*76;c.save();c.translate(522,272);c.rotate(T*1.4);c.strokeStyle=OUT;c.lineWidth=2;c.beginPath();c.arc(0,0,14,0,TAU);c.stroke();c.beginPath();for(let i=0;i<6;i++){const a=i/6*TAU;c.moveTo(0,0);c.lineTo(Math.cos(a)*14,Math.sin(a)*14)}c.stroke();c.restore();
    line(c,562,222,562,by-10,'#4a3a2a',1.4);rr(c,554,by-10,16,11,1.5);fs(c,'#c4c0cc',OUT,1.4)}
  workP(c,488,345,'m1','hammer','#c87a3a',T,.9,false);workP(c,556,311,'m2','hammer','#5a6a8a',T+.6,.9,true);
  /* the wall's flags */
  for(const q of[[300,'#c43a2e'],[616,'#2f5fb8'],[760,'#e8574b'],[980,'#3a8a4a']]){c.strokeStyle='#4a3424';c.lineWidth=3;c.beginPath();c.moveTo(q[0],292);c.lineTo(q[0],246);c.stroke();flag(c,q[0]+1,246,T*1.4+q[0]*.01,q[1],34,20)}
  put(c,layer('fs4_bast',200,260,x=>{x.translate(100,240);x.scale(1.6,1.6);drawTower(x,'bastion',3,{t:0,fire:0})}),160-100,390-240);
  /* the hill they stand on, the road off to the right, tents and stores */
  put(c,layer('fs4_hill',W,360,x=>{const R=rng(8);x.beginPath();x.moveTo(-10,360);x.lineTo(-10,120);x.quadraticCurveTo(320,40,640,50);x.quadraticCurveTo(960,40,1290,120);x.lineTo(1290,360);x.closePath();
      x.fillStyle=vg(x,40,360,[[0,'#7fb05a'],[.4,'#4f8a3c'],[1,'#25452a']]);x.fill();x.strokeStyle=OUT;x.lineWidth=3;x.stroke();
      x.fillStyle=lin(x,0,0,W,0,[[0,'rgba(255,200,120,0)'],[.5,'rgba(255,210,140,.35)'],[1,'rgba(255,200,120,0)']]);x.fillRect(0,40,W,60);
      for(let i=0;i<600;i++){const X=R()*W,Y=70+R()*290;x.strokeStyle=R()<.5?'rgba(30,60,30,.4)':'rgba(200,240,150,.35)';x.lineWidth=1.4;x.beginPath();x.moveTo(X,Y);x.lineTo(X+(R()-.5)*3,Y-5-R()*5);x.stroke()}
      x.save();x.translate(0,-360);paintRoad(x,RD4,'#d8bc8a','#9a7a50','rgba(110,80,50,.3)');x.restore();
      x.beginPath();x.moveTo(560,360);x.quadraticCurveTo(700,200,860,60);x.lineTo(880,58);x.quadraticCurveTo(760,200,760,360);x.closePath();x.fillStyle=vg(x,60,360,[[0,'#b39a72'],[1,'#e2c592']]);x.fill();
      /* tents on the flanks, stores, the masons' stone */
      for(const t of[[100,112,.95,'#e8dcc0','#c43a2e'],[1222,106,.8,'#d8c8a8','#2f5fb8'],[1134,114,.85,'#e8dcc0','#c43a2e']]){x.save();x.translate(t[0],t[1]);x.scale(t[2],t[2]);
        x.beginPath();x.moveTo(-34,0);x.lineTo(-26,-30);x.lineTo(0,-46);x.lineTo(26,-30);x.lineTo(34,0);x.closePath();x.fillStyle=t[3];x.fill();x.strokeStyle=OUT;x.lineWidth=2.4;x.stroke();
        x.fillStyle=t[4];x.beginPath();x.moveTo(-26,-30);x.lineTo(0,-46);x.lineTo(26,-30);x.quadraticCurveTo(0,-24,-26,-30);x.closePath();x.fill();x.stroke();poly(x,[-8,0,0,-26,8,0]);x.fillStyle='#4a3a2e';x.fill();x.stroke();line(x,0,-46,0,-62,OUT,2.4);x.restore()}
      for(let i=0;i<4;i++){barrel(x,16+i*13,132+(i%2)*3,1.3)}for(let i=0;i<3;i++){rr(x,1240+i*15,124-(i%2)*6,14,12,1.5);fs(x,'#a8723e',OUT,1.6)}}),0,360);
  for(const q of[[100,413,'#c43a2e'],[1222,416,'#2f5fb8'],[1134,421,'#c43a2e']])flag(c,q[0]+1,q[1],T*1.5+q[0]*.01,q[2],16,9);
  /* the column marching off down the road, a supply cart with them */
  for(let i=0;i<9;i++){const s=md(.02+i*.075+T*.006,1);if(s>.98)continue;const p=RD4.at(s),z=.7+p.w*.012,a=Math.min(1,s/.03,(.98-s)/.04);c.globalAlpha=a;
    if(i===4)walkP(c,p.x,p.y+2,'c4',CARTP,T*6+i,z*1.1,false,null,CBOX);else walkP(c,p.x,p.y+2,'mc'+(i%3),TR(['levy','arms','levy'][i%3]),T*6+i,z*.62,false,null,TBOX);c.globalAlpha=1}
  ORDER.forEach((k,i)=>{const a=clamp(u*5-i*.45,0,1);if(a<=0)return;const x=240+i*200,y=460+(1-ease.back(a))*-60;c.save();c.globalAlpha=Math.min(1,a*1.6);c.fillStyle='rgba(20,20,45,.3)';ell(c,x,462,60*a,16*a);c.fill();
    c.translate(x,y);c.scale(2,2);drawTower(c,k,3,{t:T,fire:0,aim:-.5,tilt:.25,br:'a'});c.restore();if(a<1)glow(c,x,450,90,'255,230,160',.6*(1-a))});
  /* the muster in ranks, a captain riding before each */
  for(const r of RANKS4)idleP(c,r[0],r[1],'rk'+r[3],TR(r[3]),T*.7+r[5],r[2],r[4]<0,null,TBOX);
  walkP(c,206,600,'cap',RIDERP('#2f5fb8'),0,1.5,false,null,RBOX);walkP(c,1090,600,'cap2',RIDERP('#c43a2e'),0,1.5,true,null,RBOX);
  HKEYS.forEach((k,i)=>{const a=clamp(u*5-2-i*.4,0,1);if(a<=0)return;const x=640-(HKEYS.length-1)*85+i*170;c.save();c.globalAlpha=a;c.translate(x,622+(1-a)*30);c.fillStyle='rgba(20,20,45,.35)';ell(c,0,2,38,13);c.fill();c.scale(2.5,2.5);HERO_ART[k](c,0,0,T);c.restore()});
  /* in front: grass and flowers at the edges, the stores for the towers, a supply wagon unhitched */
  put(c,layer('fs4_fg',W,170,x=>{x.translate(0,-550);const R=rng(91);
      for(let i=0;i<260;i++){const X=R()*W,Y=600+R()*120;if(X>300&&X<980)continue;x.strokeStyle=R()<.5?'#2e5a26':'#6aa844';x.lineWidth=2;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+(R()-.5)*8,Y-8,X+(R()-.5)*10,Y-12-R()*10);x.stroke()}
      for(let i=0;i<40;i++){const X=R()*W,Y=620+R()*90;if(X>300&&X<980)continue;x.fillStyle=['#fff6d0','#ffd24d','#ff9ac0','#bfefff'][i%4];for(let k=0;k<5;k++){const a=k/5*TAU;ell(x,X+Math.cos(a)*2.6,Y+Math.sin(a)*2.6,2,2);x.fill()}x.fillStyle='#ffb000';ell(x,X,Y,1.3,1.3);x.fill()}
      /* stores: crates, sacks, a rack of spears, a shield */
      for(const q of[[96,676,1.2],[128,684,1.1],[110,656,1.05]]){rr(x,q[0]-14*q[2],q[1]-24*q[2],28*q[2],24*q[2],2);fs(x,'#a8723e',OUT,2);x.strokeStyle='rgba(60,30,10,.5)';x.lineWidth=1.6;x.beginPath();x.moveTo(q[0]-14*q[2],q[1]-12*q[2]);x.lineTo(q[0]+14*q[2],q[1]-12*q[2]);x.moveTo(q[0]-14*q[2],q[1]-24*q[2]);x.lineTo(q[0]+14*q[2],q[1]);x.stroke()}
      for(const q of[[164,690],[184,694],[172,676]]){x.beginPath();x.moveTo(q[0]-11,q[1]);x.quadraticCurveTo(q[0]-14,q[1]-18,q[0]-5,q[1]-22);x.lineTo(q[0]+5,q[1]-22);x.quadraticCurveTo(q[0]+14,q[1]-18,q[0]+11,q[1]);x.closePath();fs(x,'#e9d7a6',OUT,1.8)}
      x.save();x.translate(240,700);for(let i=0;i<5;i++){line(x,-24+i*12,0,-30+i*12,-78,OUT,4);line(x,-24+i*12,0,-30+i*12,-78,'#8a6038',2.2);poly(x,[-33+i*12,-78,-30+i*12,-90,-27+i*12,-78]);fs(x,'#d8dde6',OUT,1.2)}line(x,-34,-30,30,-30,OUT,5);line(x,-34,-30,30,-30,'#8a6038',3);x.restore();
      x.save();x.translate(206,706);x.rotate(-.2);x.beginPath();x.moveTo(-14,-34);x.lineTo(14,-34);x.lineTo(14,-12);x.quadraticCurveTo(0,4,-14,-12);x.closePath();fs(x,'#2f5fb8',OUT,2);x.fillStyle='#e8c048';x.fillRect(-2,-32,4,30);x.fillRect(-12,-24,24,4);x.restore();
      x.save();x.translate(1110,700);x.scale(.72,.72);wagon(x,0,0);x.restore();barrel(x,1186,706,1.6);barrel(x,1204,712,1.5)}),0,550);
  for(const q of[[40,'#c43a2e',1],[1240,'#2f5fb8',-1]]){c.strokeStyle='#3a2818';c.lineWidth=6;c.beginPath();c.moveTo(q[0],H+10);c.lineTo(q[0],380);c.stroke();c.save();c.translate(q[0],384);c.scale(q[2],1);flag(c,1,0,T*1.2,q[1],86,54);c.restore()}
  birds(c,T,2,150,46,'rgba(40,30,60,.75)',1);
  /* specks wheeling over the mountain */
  c.strokeStyle='rgba(20,8,16,.8)';c.lineWidth=1.4;c.beginPath();for(let i=0;i<7;i++){const a=T*.8+i*.9,x=1156+Math.cos(a)*(40+i*8),y=250+Math.sin(a*1.3)*18-i*4,f=Math.sin(T*9+i)*2;c.moveTo(x-4,y-f);c.lineTo(x,y);c.lineTo(x+4,y-f)}c.stroke()}

/* ---------- what the graphics pass adds to each scene ---------- */
const L=GFX.look,A=GFX.AMB;
const fx=[
  {look:()=>L('vale',{lift:[.01,.012,.03],gain:[1.05,1,.92],sat:1.1,con:.2,vig:.32,fog:[1,.9,.78],fa:.06,sh:[1,.88,.6],sa:.12,thr:.8,cloud:.12,sun:1}),sun:[.55,1],
    ray:()=>({x:330,y:232,a:.07,c:[1,.9,.66],r:1000}),amb:Object.assign({},A.motes,{n:.7})},
  {look:()=>L('dead',{lift:[.03,0,.012],gain:[1.08,.92,.84],sat:1.05,con:.3,vig:.5,fog:[.25,.08,.06],fa:.1,thr:.55,dark:.7,wat:1,glint:[1,.7,.5]}),
    lights:(li,u,t)=>{li(VX,VY,420,GFX.FIRE,.7+.1*Math.sin(t*3),.6);for(const p of LAVA)for(const q of p)li(q[0],q[1],90,GFX.FIRE,.35,.3);li(VX-140,520,300,GFX.FIRE,.25,.2);
      for(const b of BURN1)li(b[0],b[1]-20,150*b[2],GFX.FIRE,.45+.06*Math.sin(t*5+b[0]),.4);li(122,380,140,GFX.FIRE,.5,.4);li(1186,396,130,GFX.FIRE,.45,.4)},
    ray:()=>({x:VX,y:VY,a:.2,c:[1,.42,.16],r:1000}),amb:A.embers,shake:u=>u>.18&&!REDUCED?Math.min(.3,(u-.18)*.4):0,
    sparks:(S,u,t)=>{if(S.dt<=0)return;const n=S.cnt(70*S.m*S.dt);for(let i=0;i<n;i++)S.spark(VX+S.R(-24,24),VY,S.R(-140,140),S.R(-420,-160),S.R(.9,1.8),S.R(2,4.5),420,[1,.6,.2],.4);S.embers(VX,VY+260,300,120,26*S.m,S.dt,[1,.5,.15],110);S.embers(640,556,660,26,30*S.m,S.dt,[1,.55,.18],130)}},
  {look:()=>L('dead',{lift:[.02,0,.03],gain:[1.08,.95,.85],sat:1.04,con:.3,vig:.5,fog:[.3,.14,.12],fa:.14,thr:.68,dark:.8,glint:[1,.7,.5],wat:1}),
    lights:(li,u,t)=>{FIRES.forEach((f,i)=>li(f[0],f[1]-20*f[2],150*f[2]+50,GFX.FIRE,.36+.05*Math.sin(t*6+i),.4));li(150,650,220,GFX.FIRE,.55,.5);li(MILL2[0],MILL2[1]-60,130,GFX.FIRE,.45,.4)},
    amb:A.embers,sparks:(S,u,t)=>{for(const f of FIRES)S.embers(f[0],f[1]-20*f[2],22*f[2],8*f[2],8*S.m,S.dt,[1,.55,.18],140*f[2]+40);S.embers(150,640,40,14,10*S.m,S.dt,[1,.55,.18],150)}},
  {look:u=>L('map',{dark:.25+u*.45,vig:.42,sat:1.02,cloud:.1}),cam:u=>{const Z=1.1/MSC;return{x:MCX+MSC*(W/2-30+u*60)-W/2/Z,y:MCY+MSC*H/2-H/2/Z,z:Z}},
    mask:()=>({key:'map',draw:GFX.mapWater,ms:[MW/W,MH/H]}),
    lights:(li,u,t)=>{const g=WMAP.geo;li(g.castle[0],g.castle[1]-60,380,GFX.WARM,.5,0);const e=MCX+MSC*W*(1.08-u*.86);NODES.forEach((n,i)=>{if(n[0]>e-120)li(n[0],n[1],160,GFX.FIRE,.55,.3)});li(g.volc[0],g.volc[1]-180,380,GFX.RED,.4,0)},
    amb:A.motes},
  {look:()=>L('vale',{lift:[.03,.015,.05],gain:[1.06,.98,.92],sat:1.08,con:.24,vig:.38,fog:[1,.85,.75],fa:.05,sa:0,thr:.72,cloud:0,sun:0}),
    ray:u=>({x:640,y:lerp(360,300,ease.out(u)),a:.11,c:[1,.86,.6],r:1200}),amb:A.motes,
    lights:(li,u,t)=>{ORDER.forEach((k,i)=>{const a=clamp(u*5-i*.45,0,1);if(a>0&&a<1)li(240+i*200,440,160,GFX.GOLD,.6*(1-a),0)});li(860,368,90,GFX.WARM,.35,0);
      li(1156,300,150,GFX.FIRE,.4+.08*Math.sin(t*2),.2);for(const v of[[1110,398],[1214,390],[1062,414]])li(v[0],v[1],60,GFX.FIRE,.4,.2)},
    sparks:(()=>{let pu=0;return(S,u)=>{if(u<pu)pu=0;ORDER.forEach((k,i)=>{const w=(1+i*.45)/5;if(pu<w&&u>=w)for(let j=0;j<46*S.m;j++){const a=S.R(Math.PI*1.05,Math.PI*1.95),s=S.R(60,240);S.spark(240+i*200+S.R(-30,30),462,Math.cos(a)*s,Math.sin(a)*s*.6,S.R(.5,1.2),S.R(1.6,3.6),300,[1,.86,.5],1.6)}});pu=u}})()}];
function strokePath2(x,pts,w){x.strokeStyle='#ff0000';x.lineWidth=w;x.beginPath();x.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)x.lineTo(pts[i][0],pts[i][1]);x.stroke()}
return{setK(k){if(Math.abs(k-K)>.01){K=k;for(const n in cache)delete cache[n]}},scenes:[scene0,scene1,scene2,scene3,scene4],fx,kit:{K,layer,put,lin,vg,rad,wave,cloud,range,hills,roundTree,fire,smoke,puff,birds,road,paintRoad,horse,wagon,windmill,castle,house}}})();
