/* ================= the two later stories: the Hollowing and the dawn =================
   Same captions and timings (STORY2 and STORY3 in 05-ui.js); each scene has its own camera move. Built with the kit of 0497-story.js (layers
   painted once at 1.5x, live things drawn each frame).
   The Hollowing: Gorrath running with the dark at his heels; the door and its guardians through a hundred years; a graveyard under a blood moon;
   a pull-back to a road with no end. The dawn: the climb home; the door shut from inside; morning sweeping a valley; a day turning to dusk until
   the mountain knocks three times. */
const STORY_ART2=(()=>{
const{K,layer,put,lin,vg,rad,wave,cloud,range,hills,roundTree,fire,smoke,puff,birds,castle}=STORY_ART.kit;
const asDead=(f)=>{const d0=DEAD;DEAD=true;try{f()}finally{DEAD=d0}},asLiving=(f)=>{const d0=DEAD;DEAD=false;try{f()}finally{DEAD=d0}};
const sil=(col,f)=>{REMAP=()=>col;try{f()}finally{REMAP=null}};
function deadTree(c,x,y,s,col,R){c.save();c.translate(x,y);c.scale(s,s);c.strokeStyle=col;c.lineCap='round';
  const br=(x0,y0,a,l,w,d)=>{const x1=x0+Math.cos(a)*l,y1=y0+Math.sin(a)*l;c.lineWidth=w;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo((x0+x1)/2+Math.sin(a*3)*l*.15,(y0+y1)/2,x1,y1);c.stroke();
    if(d>0)for(const k of[-.5,.45])br(x1,y1,a+k+(R()-.5)*.3,l*(.62+R()*.15),w*.62,d-1)};br(0,0,-Math.PI/2,46,9,4);c.restore()}
function tomb(c,x,y,s,kind,tilt){c.save();c.translate(x,y);c.rotate(tilt||0);c.scale(s,s);
  if(kind===0){c.beginPath();c.moveTo(-12,0);c.lineTo(-12,-26);c.quadraticCurveTo(0,-40,12,-26);c.lineTo(12,0);c.closePath();fs(c,'#6a6672',OUT,2);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(4,-30,8,30);line(c,-5,-22,5,-22,'#3a3440',2);line(c,0,-28,0,-12,'#3a3440',2)}
  else if(kind===1){rr(c,-3,-38,6,38,1);fs(c,'#5a4a3a',OUT,2);rr(c,-13,-30,26,6,1);fs(c,'#5a4a3a',OUT,2)}
  else{rr(c,-14,-18,28,18,3);fs(c,'#5d5862',OUT,2);c.fillStyle='rgba(255,255,255,.12)';c.fillRect(-12,-16,10,3)}
  c.restore()}
function hand(c,x,y,s,a,col){c.save();c.translate(x,y);c.scale(s,s);c.rotate(Math.sin(a)*.15);line(c,0,0,0,-18,OUT,6);line(c,0,0,0,-18,col||ROT,3.6);
  for(const d of[-.75,-.3,.12,.55,.95])line(c,0,-18,Math.sin(d+Math.sin(a*2)*.1)*8,-18-Math.cos(d)*9,OUT,3.4),line(c,0,-18,Math.sin(d+Math.sin(a*2)*.1)*8,-18-Math.cos(d)*9,ROT3,1.8);c.restore()}
function crows(c,t,n,cx,cy,rad_,s){c.fillStyle='#0a0508';for(let i=0;i<n;i++){const a=t*(.5+i*.07)+i*2.4,x=cx+Math.cos(a)*rad_*(1+i*.12),y=cy+Math.sin(a)*rad_*.35+Math.sin(t*2+i)*8,f=Math.sin(t*9+i*2)*5*s;
  c.beginPath();c.moveTo(x-10*s,y-f);c.quadraticCurveTo(x-4*s,y-2*s,x,y);c.quadraticCurveTo(x+4*s,y-2*s,x+10*s,y-f);c.quadraticCurveTo(x+3*s,y+2*s,x,y+2*s);c.quadraticCurveTo(x-3*s,y+2*s,x-10*s,y-f);c.fill()}}
function runes(c,x,y,w,h,col,a,seed){if(a<=0)return;const R=rng(seed||7);c.save();c.strokeStyle=col;c.globalAlpha=a;c.lineWidth=2.4;c.lineCap='round';
  for(let i=0;i<Math.round(h/34);i++){const ry=y+18+i*34;for(let j=0;j<Math.round(w/30);j++){const rx=x+14+j*30;c.beginPath();const k=(R()*6)|0;
    if(k===0){c.moveTo(rx,ry-9);c.lineTo(rx,ry+9);c.moveTo(rx,ry-3);c.lineTo(rx+7,ry-9)}else if(k===1){c.moveTo(rx-6,ry+9);c.lineTo(rx,ry-9);c.lineTo(rx+6,ry+9)}else if(k===2){c.moveTo(rx-6,ry-9);c.lineTo(rx+6,ry);c.lineTo(rx-6,ry+9)}
    else if(k===3){c.arc(rx,ry,7,0,TAU)}else if(k===4){c.moveTo(rx,ry-9);c.lineTo(rx,ry+9);c.moveTo(rx-6,ry-4);c.lineTo(rx+6,ry+4)}else{c.moveTo(rx-6,ry);c.lineTo(rx,ry-9);c.lineTo(rx+6,ry);c.lineTo(rx,ry+9);c.closePath()}c.stroke()}}c.restore()}
/* one leaf of the great door: carved stone, iron bands, runes */
function leaf(c,x,y,w,h,side,glowA,R){c.save();c.translate(x,y);c.fillStyle=lin(c,0,0,w,0,side<0?[[0,'#3a3a4c'],[1,'#55566c']]:[[0,'#55566c'],[1,'#3a3a4c']]);c.fillRect(0,0,w,h);c.strokeStyle=OUT;c.lineWidth=4;c.strokeRect(0,0,w,h);
  c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=2;for(let i=1;i<6;i++){c.beginPath();c.moveTo(0,i*h/6);c.lineTo(w,i*h/6+(R()-.5)*6);c.stroke()}
  for(const yy of[h*.12,h*.88]){c.fillStyle='#2a2a34';c.fillRect(0,yy-10,w,20);c.strokeStyle=OUT;c.lineWidth=2;c.strokeRect(0,yy-10,w,20);for(let i=0;i<6;i++){c.fillStyle='#8a8a9a';ell(c,10+i*(w-20)/5,yy,3.5,3.5);c.fill()}}
  rr(c,w*.12,h*.22,w*.76,h*.56,8);c.strokeStyle='rgba(0,0,0,.4)';c.lineWidth=3;c.stroke();runes(c,w*.12,h*.22,w*.76,h*.56,'#ffb15a',glowA,side>0?5:9);c.restore()}

/* =============== THE HOLLOWING =============== */
/* ---- the Hollowing's own tools (hw_) ---- */
/* crowds stamped from small pictures: each kind's frames are painted once at a pixel scale (steps of 1.41, never below the size drawn)
   and drawn as images. id = 'L:kind' living enemy, 'D:kind' dead one, 'T:kind' a king's man, 'DT:kind' a dead one; ':#rgb' after it paints a silhouette */
const hw_SPR=new Map(),hw_BOX=new Map(),hw_FN={};
function hw_fn(id){let f=hw_FN[id];if(f)return f;const[m,k,col]=id.split(':'),art=m==='L'?ENEMY_ART:m==='D'?ZOMBIE_ART:m==='T'?TROOP_ART:DTROOP_ART,dead=m==='D'||m==='DT';
  f=hw_FN[id]=(x,a,t)=>{const r0=REMAP,d0=DEAD;DEAD=dead;if(col)REMAP=col==='~'?hw_ghostCol:()=>col;try{art[k](x,a,0,t,{})}finally{REMAP=r0;DEAD=d0}};return f}
/* ':~' paints a ghost: every colour turned to a pale sea-green by its lightness (drawn additively, it glows) */
function hw_ghostCol(col){if(typeof col!=='string')return col;let r=0,g=0,b=0,a=1;if(col[0]==='#'){const h=col.length===4?col.slice(1).split('').map(v=>v+v).join(''):col.slice(1,7);r=parseInt(h.slice(0,2),16);g=parseInt(h.slice(2,4),16);b=parseInt(h.slice(4,6),16)}
  else{const m=col.match(/[\d.]+/g);if(!m)return col;r=+m[0];g=+m[1];b=+m[2];a=m[3]!==undefined?+m[3]:1}const k=clamp((.3*r+.59*g+.11*b)/255,0,1);
  return`rgba(${Math.round(60+k*150)},${Math.round(120+k*130)},${Math.round(110+k*130)},${a})`}
function hw_box(id){let b=hw_BOX.get(id);if(b)return b;const n=520,cv=document.createElement('canvas');cv.width=cv.height=n;const x=cv.getContext('2d'),f=hw_fn(id);
  for(const p of[[0,0],[1.6,.3],[3.2,.7],[4.7,1.1],[6.3,1.5],[9.4,1.8]]){x.setTransform(1,0,0,1,n/2,n*.7);x.lineJoin='round';x.lineCap='round';f(x,p[0],p[1])}
  const im=x.getImageData(0,0,n,n).data;let x0=n,y0=n,x1=0,y1=0;for(let y=0;y<n;y+=2)for(let xx=0;xx<n;xx+=2)if(im[(y*n+xx)*4+3]>10){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(y<y0)y0=y;if(y>y1)y1=y}
  b=x1<x0?[-40,-80,80,90]:[x0-n/2-4,y0-n*.7-4,x1-x0+8,y1-y0+8];hw_BOX.set(id,b);return b}
/* one figure at the origin: a walk phase (0 = standing, then t picks one of ni idle frames over two seconds), s its scale, flip faces it left.
   Pictures stop at 1.9x the story canvas's own scale and never pass 4 (memory: a crowd's near ones are at most 1.2x enlarged below Ultra) */
let hw_cap=2.85;const hw_setCap=()=>{const ic=document.getElementById('introCv');hw_cap=Math.min(4,1.9*(ic&&ic.width>=W?ic.width/W:1.5))};
function hw_stamp(c,id,a,t,s,flip,ni){ni=ni||8;const nf=10,m=c.getTransform(),px=Math.hypot(m.a,m.b)*s,q=Math.min(hw_cap,Math.pow(2,Math.ceil(Math.log2(Math.max(.2,px))*2)/2)),W4=4*Math.PI,
    fr=a?Math.floor((((a%W4)+W4)%W4)/W4*nf):nf+Math.floor((((t%2)+2)%2)/2*ni),key=id+'|'+fr+'|'+q;
  let S=hw_SPR.get(key);if(!S){const B=hw_box(id),cv=document.createElement('canvas');cv.width=Math.max(1,Math.ceil(B[2]*q));cv.height=Math.max(1,Math.ceil(B[3]*q));const x=cv.getContext('2d');
    x.setTransform(q,0,0,q,-B[0]*q,-B[1]*q);x.lineJoin='round';x.lineCap='round';hw_fn(id)(x,fr<nf?fr/nf*W4+.001:0,fr<nf?fr/nf*2:(fr-nf)/ni*2);
    const col=id.split(':')[2];if(col&&col!=='~'){x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-atop';x.fillStyle=col;x.fillRect(0,0,cv.width,cv.height)}S={cv,B};hw_SPR.set(key,S)}
  c.save();c.scale(flip?-s:s,s);c.drawImage(S.cv,S.B[0],S.B[1],S.B[2],S.B[3]);c.restore()}
function hw_fig(c,id,x,y,s,a,t,flip,ni){c.save();c.translate(x,y);hw_stamp(c,id,a,t,s,flip,ni);c.restore()}
/* a wave that repeats every L (so a layer can be laid end to end without a seam) */
function hw_pw(seed,n,L){const R=rng(seed),q=[];L=L||1600;for(let i=0;i<n;i++)q.push([2+Math.floor(R()*3)+i*i*2,R()*TAU]);return x=>{let v=0,a=0;for(const p of q){const w=1/Math.pow(p[0],.8);v+=Math.sin(x/L*TAU*p[0]+p[1])*w;a+=w}return v/a}}
/* draw f(dx) three times, a layer's width apart, so whatever crosses a wrapping layer's edge comes back on the other side */
const hw_wrap=(L,f)=>{for(const k of[-L,0,L])f(k)};
function hw_wheel(x,X,Y,r,brk,col){col=col||'#4a3424';x.save();x.translate(X,Y);x.lineCap='round';x.beginPath();x.arc(0,0,r,brk?.7:0,brk?TAU-.5:TAU);x.strokeStyle=OUT;x.lineWidth=r*.3+2.6;x.stroke();x.strokeStyle=col;x.lineWidth=r*.3;x.stroke();
  x.beginPath();for(let i=0;i<7;i++){if(brk&&i%3===1)continue;const a=i/7*TAU+.3;x.moveTo(0,0);x.lineTo(Math.cos(a)*r*.9,Math.sin(a)*r*.9)}x.strokeStyle=OUT;x.lineWidth=3.4;x.stroke();x.strokeStyle=col;x.lineWidth=1.5;x.stroke();
  ell(x,0,0,r*.22,r*.22);fs(x,'#2a2020',OUT,1.4);x.restore()}
/* a ridge tent; torn rips it, torn 2 pulls it down to a heap */
function hw_tent(x,X,Y,s,cols,torn){x.save();x.translate(X,Y);x.scale(s,s);x.fillStyle='rgba(0,0,0,.4)';ell(x,6,1,46,6);x.fill();
  if(torn>1){poly(x,[-38,0,-24,-15,-6,-21,12,-13,30,-17,42,0]);fs(x,cols[1],OUT,2);poly(x,[-32,0,-16,-11,2,-7,-2,0]);fs(x,cols[0],OUT,1.6);line(x,-8,-15,-26,-48,OUT,4.6);line(x,-8,-15,-26,-48,'#4a3424',2.4);line(x,22,-14,40,-36,OUT,4);line(x,22,-14,40,-36,'#4a3424',2);x.restore();return}
  const sg=torn?8:0;poly(x,[-30,0,-8,-46+sg,34,-42+sg*1.5,44,0]);fs(x,cols[1],OUT,2);
  poly(x,[-30,0,-8,-46+sg,14,0]);fs(x,cols[0],OUT,2);x.fillStyle='rgba(255,220,200,.08)';poly(x,[-30,0,-8,-46+sg,-14,0]);x.fill();
  poly(x,[-14,0,-8,-24+sg,-1,0]);fs(x,'#100808',OUT,1.4);x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=1.2;x.beginPath();for(const k of[.3,.6])x.moveTo(-8+42*k,-46+sg+4*k),x.lineTo(14+30*k,0);x.stroke();
  if(torn){poly(x,[14,-30,24,-27,19,-19,30,-14,21,-8,12,-15]);fs(x,'#100808',OUT,1.4);poly(x,[24,-14,36,-6,31,5,22,0]);fs(x,cols[1],OUT,1.4)}
  line(x,-8,-46+sg,-8,-55+sg,OUT,3.2);x.strokeStyle='rgba(30,16,14,.85)';x.lineWidth=1;x.beginPath();x.moveTo(-8,-48+sg);x.lineTo(-46,2);x.moveTo(34,-42+sg*1.5);x.lineTo(56,2);x.stroke();x.restore()}
/* a wrecked wagon: 0 tipped on its side with its load spilled, 1 burnt to the ribs, 2 left upright with its load broken open */
function hw_wagon(x,X,Y,s,R,kind){x.save();x.translate(X,Y);x.scale(s,s);x.fillStyle='rgba(0,0,0,.4)';ell(x,0,1,66,7);x.fill();
  if(kind===0){hw_wheel(x,-40,-11,12,true);x.save();x.translate(0,-4);x.rotate(-1.2);rr(x,-34,-48,36,96,3);fs(x,'#5a3c28',OUT,2.4);x.strokeStyle='rgba(30,16,8,.55)';x.lineWidth=1.4;x.beginPath();for(const yy of[-24,0,24]){x.moveTo(-32,yy);x.lineTo(0,yy)}x.stroke();x.restore();
    hw_wheel(x,26,-62,15,false);hw_wheel(x,-24,-66,15,true);for(let i=0;i<6;i++){const sx=34+i*9+R()*5,sy=-3-R()*4-(i%2)*6;ell(x,sx,sy,7.5,5.5);fs(x,['#8a7a5a','#7a6a4a','#6a5a40'][i%3],OUT,1.4)}
    line(x,-50,-4,-86,-14,OUT,5);line(x,-50,-4,-86,-14,'#6a4a2a',2.6)}
  else if(kind===1){rr(x,-52,-34,100,10,2);fs(x,'#241a18',OUT,2);for(let i=0;i<6;i++){const bx=-46+i*18,tx=bx-3+R()*6,ty=-56-R()*14;line(x,bx,-30,tx,ty,OUT,4.6);line(x,bx,-30,tx,ty,'#2e2220',2.6)}
    hw_wheel(x,-30,-15,15,false,'#2a201c');poly(x,[26,-2,44,-26,51,-21,35,2]);fs(x,'#2a201c',OUT,1.6);x.fillStyle='rgba(255,100,40,.5)';for(let i=0;i<7;i++){ell(x,-44+R()*88,-29+R()*4,2,1.3);x.fill()}}
  else{hw_wheel(x,-32,-16,16,false);rr(x,-58,-48,108,28,3);fs(x,'#6a4a2e',OUT,2.4);x.strokeStyle='rgba(30,16,8,.45)';x.lineWidth=1.4;x.beginPath();x.moveTo(-56,-34);x.lineTo(48,-34);x.stroke();hw_wheel(x,30,-16,16,true);
    for(const q of[[-40,-62,1],[-14,-66,1.1],[12,-60,.9]]){rr(x,q[0]-11*q[2],q[1]-6,22*q[2],20,2);fs(x,'#7a5634',OUT,1.6);line(x,q[0]-10*q[2],q[1]+3,q[0]+10*q[2],q[1]+3,'rgba(30,16,8,.5)',1.2)}
    poly(x,[18,-48,30,-62,40,-58,32,-48]);fs(x,'#7a5634',OUT,1.4);line(x,50,-30,94,-20,OUT,5);line(x,50,-30,94,-20,'#6a4a2a',2.6)}
  x.restore()}
/* Gorrath's mark: a horned skull */
function hw_sigil(x,X,Y,r,col){x.save();x.translate(X,Y);x.scale(r/10,r/10);x.fillStyle=col;x.beginPath();x.moveTo(-6,-3);x.quadraticCurveTo(-14,-6,-13,-15);x.quadraticCurveTo(-10,-9,-4,-8);x.moveTo(6,-3);x.quadraticCurveTo(14,-6,13,-15);x.quadraticCurveTo(10,-9,4,-8);x.fill();
  ell(x,0,-1,7,7);x.fill();rr(x,-4,3,8,6,2);x.fill();x.fillStyle='rgba(0,0,0,.6)';ell(x,-2.6,-1,1.9,2.2);x.fill();ell(x,2.6,-1,1.9,2.2);x.fill();x.restore()}
/* a banner hanging from a bar at (X,Y), w wide and h long; tat 0 whole .. 1 rags (a torn hem, holes you can see through, the colour gone) */
function hw_banner(x,X,Y,w,h,cols,tat,R,dev){const n=Math.max(4,Math.round(w/6)),P=[];for(let i=0;i<=n;i++){const t=i/n,cut=tat*(R()*.62+(i%2)*.22)*h;P.push([X-w/2+t*w+(R()-.5)*tat*4,Y+h-cut-(i%2||tat>.3?0:h*.1)])}
  const holes=[];for(let i=0;i<Math.round(tat*4.5);i++)holes.push([X+(R()-.5)*w*.6,Y+h*(.2+R()*.4),1.5+R()*w*.1,1.5+R()*h*.07]);
  const path=()=>{x.beginPath();x.moveTo(X-w/2,Y);x.lineTo(X+w/2,Y);for(let i=n;i>=0;i--)x.lineTo(P[i][0],P[i][1]);x.closePath();for(const o of holes){x.moveTo(o[0]+o[2],o[1]);x.ellipse(o[0],o[1],o[2],o[3],0,0,TAU)}};
  path();x.fillStyle=cols[0];x.fill('evenodd');x.save();path();x.clip('evenodd');
  x.fillStyle=lin(x,X-w/2,0,X+w/2,0,[[0,'rgba(0,0,0,.3)'],[.4,'rgba(255,255,255,.07)'],[1,'rgba(0,0,0,.35)']]);x.fillRect(X-w/2,Y,w,h);
  x.strokeStyle=cols[1];x.lineWidth=Math.max(1.4,w*.06);x.strokeRect(X-w*.36,Y+w*.1,w*.72,h*.78);if(dev)dev(x,X,Y+h*.36,w*.3);
  if(tat>0){x.fillStyle=`rgba(46,36,36,${tat*.5})`;x.fillRect(X-w/2,Y,w,h)}x.restore();path();x.strokeStyle=OUT;x.lineWidth=1.8;x.stroke();
  line(x,X-w/2-4,Y,X+w/2+4,Y,OUT,4.4);line(x,X-w/2-4,Y,X+w/2+4,Y,'#5a4030',2.2)}
/* a war banner on a pole stuck in the ground, leaning by lean (radians); snapped leaves the top on the ground */
function hw_pole(x,X,Y,h,lean,cols,tat,R,snapped){const tx=X+Math.sin(lean)*h,ty=Y-Math.cos(lean)*h;
  if(snapped){const mx=X+Math.sin(lean)*h*.45,my=Y-Math.cos(lean)*h*.45;line(x,X,Y,mx,my,OUT,6);line(x,X,Y,mx,my,'#4a3424',3.4);
    x.save();x.translate(mx+h*.5,Y-3);x.rotate(-.08);hw_banner(x,-h*.25,-20,30,22,cols,tat,R,(c,a,b,r)=>hw_sigil(c,a,b,r,cols[1]));x.restore();line(x,mx+6,Y-2,mx+h*.62,Y-12,OUT,6);line(x,mx+6,Y-2,mx+h*.62,Y-12,'#4a3424',3.4);return}
  line(x,X,Y,tx,ty,OUT,6);line(x,X,Y,tx,ty,'#4a3424',3.4);x.save();x.translate(tx,ty+8);x.rotate(lean*.6);hw_banner(x,12,0,26,h*.42,cols,tat,R,(c,a,b,r)=>hw_sigil(c,a,b,r,cols[1]));x.restore();
  poly(x,[tx-3,ty+2,tx,ty-9,tx+3,ty+2]);fs(x,'#8a8a90',OUT,1.2)}
/* a ruined house of the dead world: front gable, a side wall in shade, a roof broken open to its rafters, windows dark, boarded or lit red */
function hw_ruin(x,X,Y,s,R,o){o=o||{};x.save();x.translate(X,Y);x.scale(o.flip?-s:s,s);const w=o.w||44+R()*26,h=o.h||28+R()*18,rh=w*(.42+R()*.16),d=w*.32,
    wall=o.wall||['#4b4450','#40394a','#56505c','#4a3e3c','#3e3a3e'][(R()*5)|0],roof=o.roof||['#2e2430','#3a2a2c','#2a2a34','#3a2424'][(R()*4)|0],lit=o.lit||0,broke=o.broke==null?R():o.broke;
  x.fillStyle='rgba(0,0,0,.4)';ell(x,d*.4,2,w*.72,5);x.fill();
  poly(x,[w/2,0,w/2,-h,w/2+d,-h-d*.4,w/2+d,-d*.4]);fs(x,'#262028',OUT,1.6);
  x.beginPath();x.moveTo(-w/2,0);x.lineTo(-w/2,-h);x.lineTo(0,-h-rh);x.lineTo(w/2,-h);x.lineTo(w/2,0);x.closePath();fs(x,wall,OUT,1.8);
  x.save();x.clip();x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=1;x.beginPath();for(let yy=-6;yy>-h-rh;yy-=7){x.moveTo(-w/2,yy);x.lineTo(w/2,yy)}x.stroke();x.fillStyle='rgba(0,0,0,.18)';for(let i=0;i<5;i++){rr(x,-w/2+R()*w,-R()*h,6+R()*8,5,1);x.fill()}x.restore();
  poly(x,[0,-h-rh,w/2,-h,w/2+d,-h-d*.4,d,-h-rh-d*.4]);fs(x,roof,OUT,1.8);
  x.strokeStyle='rgba(0,0,0,.3)';x.lineWidth=1;x.beginPath();for(let k=1;k<5;k++){const t=k/5;x.moveTo(t*w/2,-h-rh+t*rh);x.lineTo(t*w/2+d,-h-rh+t*rh-d*.4)}x.stroke();
  if(broke>.4){const a=.15+R()*.2,b=a+.3+R()*.2;x.beginPath();x.moveTo(a*w/2+d*.15,-h-rh+a*rh-d*.06);x.lineTo(b*w/2+d*.1,-h-rh+b*rh-d*.04);x.lineTo(b*w/2+d*.8,-h-rh+b*rh-d*.32);x.lineTo(a*w/2+d*.75,-h-rh+a*rh-d*.3);x.closePath();fs(x,'#0c070a',OUT,1.4);
    x.strokeStyle='#3a2a24';x.lineWidth=2;x.beginPath();for(let k=0;k<3;k++){const t=a+(b-a)*(k+.5)/3;x.moveTo(t*w/2,-h-rh+t*rh);x.lineTo(t*w/2+d,-h-rh+t*rh-d*.4)}x.stroke()}
  const win=(wx,wy,ww,wh)=>{rr(x,wx,wy,ww,wh,1.5);if(R()<lit){fs(x,'#ff5a3a',OUT,1.4);x.fillStyle='rgba(255,200,150,.5)';x.fillRect(wx+1,wy+1,ww*.4,wh*.4)}else{fs(x,'#120a0e',OUT,1.4);if(R()<.5){line(x,wx-1,wy+wh*.3,wx+ww+1,wy+wh*.6,'#5a4030',1.6);line(x,wx-1,wy+wh*.75,wx+ww+1,wy+wh*.45,'#5a4030',1.6)}}};
  win(-w*.38,-h*.72,w*.2,h*.3);win(w*.18,-h*.72,w*.2,h*.3);if(rh>18)win(-w*.08,-h-rh*.55,w*.16,rh*.3);
  x.beginPath();x.moveTo(-w*.1,0);x.lineTo(-w*.1,-h*.4);x.quadraticCurveTo(0,-h*.52,w*.1,-h*.4);x.lineTo(w*.1,0);x.closePath();fs(x,'#0e080a',OUT,1.4);
  if(R()<.6){const cx=w*.3,cy=-h-rh*.4;rr(x,cx,cy-14,7,16,1);fs(x,'#332a30',OUT,1.4)}x.restore()}
/* a lantern on a post, its cage dark or lit red (the light itself is drawn live) */
function hw_lamp(x,X,Y,s,lit,flip){x.save();x.translate(X,Y);x.scale(flip?-s:s,s);line(x,0,0,0,-48,OUT,5);line(x,0,0,0,-48,'#3a2a24',2.8);line(x,0,-45,12,-48,OUT,4);line(x,0,-45,12,-48,'#3a2a24',2);line(x,-5,-30,0,-38,OUT,3);line(x,-5,-30,0,-38,'#3a2a24',1.5);
  line(x,12,-48,12,-43,'#6a6a70',1.2);rr(x,8,-43,8,11,2);fs(x,lit?'#ff6a40':'#241818',OUT,1.4);if(lit){x.fillStyle='#ffd0a0';ell(x,12,-37,1.6,2.4);x.fill()}x.restore()}
/* a crooked fence from (X0,Y0) to (X1,Y1): n bays, posts h tall; iron gives spiked railings, else split rails with gaps */
function hw_fence(x,X0,Y0,X1,Y1,n,h,R,iron,col){col=col||(iron?'#2a2830':'#3a2a24');const P=[];for(let i=0;i<=n;i++){const t=i/n;P.push([X0+(X1-X0)*t+(R()-.5)*h*.1,Y0+(Y1-Y0)*t,(R()-.5)*.3,h*(.85+R()*.3)])}
  const top=(p,f)=>[p[0]+Math.sin(p[2])*p[3]*f,p[1]-Math.cos(p[2])*p[3]*f];
  for(const f of iron?[.85,.3]:[.75,.38]){x.beginPath();for(let i=0;i<n;i++){if(!iron&&R()<.18)continue;const a=top(P[i],f),b=top(P[i+1],f);x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]+(R()-.5)*h*.12)}x.strokeStyle=OUT;x.lineWidth=h*.08+2.4;x.stroke();x.strokeStyle=col;x.lineWidth=h*.08;x.stroke()}
  x.beginPath();for(const p of P){const t=top(p,1);x.moveTo(p[0],p[1]);x.lineTo(t[0],t[1])}if(iron)for(let i=0;i<n;i++)for(let k=1;k<4;k++){const u=k/4,a=P[i],b=P[i+1],bx=a[0]+(b[0]-a[0])*u,by=a[1]+(b[1]-a[1])*u,l=h*(.8+R()*.15),g=(a[2]+b[2])/2+(R()-.5)*.15;x.moveTo(bx,by);x.lineTo(bx+Math.sin(g)*l,by-Math.cos(g)*l)}
  x.strokeStyle=OUT;x.lineWidth=(iron?h*.05:h*.11)+2.4;x.stroke();x.strokeStyle=col;x.lineWidth=iron?h*.05:h*.11;x.stroke();
  if(iron){x.fillStyle=col;for(const p of P){const t=top(p,1);poly(x,[t[0]-h*.05,t[1]+1,t[0],t[1]-h*.1,t[0]+h*.05,t[1]+1]);fs(x,col,OUT,1)}}}
/* bones lying where someone fell: a skull, ribs, long bones */
function hw_bones(x,X,Y,s,R){x.save();x.translate(X,Y);x.scale(s,s);x.rotate((R()-.5)*.6);for(let i=0;i<3;i++){const a=(R()-.5)*1.2,l=10+R()*8,bx=-8+R()*16;line(x,bx,0,bx+Math.cos(a)*l,-Math.sin(a)*l*.3,OUT,3.6);line(x,bx,0,bx+Math.cos(a)*l,-Math.sin(a)*l*.3,BONE2,2)}
  x.lineCap='round';for(let i=0;i<4;i++){x.beginPath();x.arc(4,-2,4+i*2.2,Math.PI*1.1,Math.PI*1.9);x.strokeStyle=OUT;x.lineWidth=2.8;x.stroke();x.strokeStyle=BONE2;x.lineWidth=1.3;x.stroke()}drawSkull(x,-12+R()*4,-3,.5+R()*.12);x.restore()}

/* 1: he came down it running: the camera runs with him, so the world streams past to the right.
   Each band of land is one layer 1600 wide, laid end to end */
const HW_FOOT=[[90,112],[300,96],[470,122],[690,100],[880,116],[1090,90],[1270,112],[1460,98]];   /* fires on the foothills: layer x, y */
const HW_CAMP=[[250,158],[820,160],[1390,157]];   /* the camp's fires: layer x, y */
const HW_RUN=(()=>{const R=rng(41),o=[];
  ['gnaw','skirm','gnaw','shield','warg','torch','sapper','gnaw','rune','mole','skirm'].forEach(k=>o.push({k,x0:R()*1600,v:40+R()*70,y:598+R()*13,s:.78+R()*.14,ph:R()*9}));
  ['gnaw','skirm','brute','shield','warg','shaman','troll','torch','gnaw','sapper','tusk','rune','siege','skirm','gnaw','brute'].forEach((k,i)=>o.push({k,x0:R()*1600,v:120+R()*120,y:618+R()*42,s:1.1+R()*.45,ph:R()*9,ban:i%5===1}));
  ['gnaw','warg','brute','skirm'].forEach((k,i)=>o.push({k,x0:i*420+R()*120,v:250+R()*90,y:680+R()*12,s:1.95+R()*.3,ph:R()*9}));
  return o.sort((a,b)=>a.y-b.y)})();
const hw_h1sky=()=>layer('hw_h1sky',W+40,H,x=>{const R=rng(3);x.fillStyle=vg(x,0,H,[[0,'#060205'],[.4,'#22070e'],[.68,'#5a1012'],[1,'#2a0a0c']]);x.fillRect(0,0,W+40,H);
  for(let i=0;i<70;i++){x.fillStyle=`rgba(255,220,220,${R()*.45})`;ell(x,R()*(W+40),R()*230,.9,.9);x.fill()}
  for(let i=0;i<6;i++)cloud(x,R()*(W+40),40+R()*90,280+R()*300,30+R()*18,R,'#0c0407','#240910',null);
  for(let i=0;i<9;i++)cloud(x,R()*(W+40),160+R()*170,200+R()*240,30+R()*26,R,'#1a080e','#4c1416','rgba(0,0,0,.28)');
  x.fillStyle=vg(x,340,580,[[0,'rgba(255,90,40,0)'],[.7,'rgba(255,90,40,.16)'],[1,'rgba(255,90,40,0)']]);x.fillRect(0,340,W+40,240)});
const hw_h1mtn=()=>layer('hw_h1mtn',1500,H,x=>{const R=rng(5),shape=()=>{x.beginPath();x.moveTo(700,H);x.lineTo(880,380);x.quadraticCurveTo(960,300,1000,292);x.lineTo(1060,292);x.quadraticCurveTo(1110,300,1190,380);x.lineTo(1400,H);x.closePath()};
  shape();x.fillStyle=vg(x,290,H,[[0,'#2a1820'],[1,'#120a10']]);x.fill();x.save();shape();x.clip();x.fillStyle=rad(x,1030,300,330,[[0,'rgba(255,60,40,.5)'],[1,'rgba(255,60,40,0)']]);x.fillRect(700,280,700,440);
  x.fillStyle='rgba(0,0,0,.3)';poly(x,[1052,292,1190,380,1400,H,1130,H,1118,560,1080,420]);x.fill();
  for(let i=0;i<16;i++){const X=880+R()*300,Y=330+R()*60,dx=(X-1030)*.5;x.strokeStyle='rgba(0,0,0,.32)';x.lineWidth=2.5;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+dx*.5,Y+170,X+dx*1.4,Y+380);x.stroke();x.strokeStyle='rgba(255,120,90,.08)';x.lineWidth=1.5;x.beginPath();x.moveTo(X-3,Y+4);x.quadraticCurveTo(X+dx*.5-3,Y+170,X+dx*1.4-3,Y+380);x.stroke()}
  for(let i=0;i<60;i++){const X=820+R()*460,Y=320+R()*300;x.strokeStyle='rgba(0,0,0,.4)';x.lineWidth=2;x.beginPath();x.moveTo(X-14,Y);x.quadraticCurveTo(X,Y-5,X+16,Y+2);x.stroke()}
  /* lava running down from the split */
  const flows=[[[1020,372],[996,396],[984,430],[950,456],[936,500],[900,560]],[[1040,392],[1068,414],[1076,446],[1108,470],[1124,520],[1160,580]],[[1030,428],[1016,470],[1026,520],[1000,580]]].map(P=>P.map(p=>[p[0]+(R()-.5)*14,p[1]]));
  for(const P of flows){for(const p of P)glow(x,p[0],p[1],40,'255,70,30',.2);for(const q of[[9,'rgba(40,6,6,.9)'],[4.6,'#c83a1a'],[1.8,'#ffb060']]){x.strokeStyle=q[1];x.lineWidth=q[0];x.beginPath();x.moveTo(P[0][0],P[0][1]);
    for(let i=1;i<P.length;i++)x.quadraticCurveTo(P[i-1][0],P[i-1][1],(P[i-1][0]+P[i][0])/2,(P[i-1][1]+P[i][1])/2);x.lineTo(P[P.length-1][0],P[P.length-1][1]);x.stroke()}}
  x.restore();shape();x.strokeStyle=OUT;x.lineWidth=3;x.stroke();
  for(const q of[[990,296,-1],[1070,296,1]]){poly(x,[q[0]-8,q[1]+4,q[0]+q[2]*4,q[1]-34,q[0]+q[2]*10,q[1]-20,q[0]+12,q[1]+6]);fs(x,'#1a0c12',OUT,2)}
  x.beginPath();x.moveTo(1010,292);x.lineTo(1022,340);x.lineTo(1014,380);x.lineTo(1030,430);x.lineTo(1046,380);x.lineTo(1038,340);x.lineTo(1050,292);x.closePath();x.fillStyle='#ff5a40';x.fill();x.fillStyle='#ffd0b0';x.fillRect(1026,300,8,100)});
const hw_h1ridge=()=>layer('hw_h1ridge',1600,280,x=>{const R=rng(17),f=hw_pw(21,5),g=hw_pw(23,6),jag=X=>Math.abs(Math.sin(X/1600*TAU*41))*9+Math.abs(Math.sin(X/1600*TAU*97+1))*5,
    yb=X=>124-62*f(X)-jag(X),yf=X=>196-30*g(X)-jag(X+300)*.6,edge=(y,a)=>{x.beginPath();x.moveTo(0,280);for(let X=0;X<=1600;X+=4)x.lineTo(X,y(X));x.lineTo(1600,280);x.closePath()};
  edge(yb);x.fillStyle=vg(x,40,280,[[0,'#36121a'],[.6,'#260c12'],[1,'#3a1214']]);x.fill();x.strokeStyle='rgba(255,110,80,.22)';x.lineWidth=1.6;x.beginPath();for(let X=0;X<=1600;X+=4)X?x.lineTo(X,yb(X)+1.5):x.moveTo(X,yb(X)+1.5);x.stroke();
  for(let i=0;i<10;i++){const X=R()*1600,Y=yb(X)+12+R()*44,r=24+R()*24;hw_wrap(1600,k=>glow(x,X+k,Y,r,'255,90,40',.35))}
  const hold=(X,Y,s)=>{x.save();x.translate(X,Y);x.scale(s,s);x.fillStyle='#1c080e';x.fillRect(-8,-40,16,44);poly(x,[-10,-40,-10,-49,-5,-44,-2,-51,3,-43,8,-50,10,-40]);x.fill();x.fillRect(8,-22,22,26);poly(x,[8,-22,14,-28,22,-24,30,-22]);x.fill();x.fillStyle='#ff5a3a';x.fillRect(-2,-31,3,4);x.fillRect(16,-14,3,3);x.restore()};
  for(const X of[180,760,1290]){const s=.9+R()*.4;hw_wrap(1600,k=>hold(X+k,yb(X)+6,s))}
  edge(yf);x.fillStyle=vg(x,150,280,[[0,'#28090f'],[1,'#3a1012']]);x.fill();
  for(let i=0;i<80;i++){const X=R()*1600,s=.15+R()*.13;hw_wrap(1600,k=>deadTree(x,X+k,yf(X)+5,s,'#170508',rng(i+1)))}
  x.fillStyle=vg(x,190,280,[[0,'rgba(120,20,20,0)'],[1,'rgba(120,20,20,.55)']]);x.fillRect(0,190,1600,90)});
const hw_h1foot=()=>layer('hw_h1foot',1600,260,x=>{const R=rng(31),f=hw_pw(33,5),yA=X=>128-40*f(X);
  x.beginPath();x.moveTo(0,260);for(let X=0;X<=1600;X+=4)x.lineTo(X,yA(X));x.lineTo(1600,260);x.closePath();x.fillStyle=vg(x,70,260,[[0,'#32121a'],[.5,'#22090e'],[1,'#160608']]);x.fill();
  x.strokeStyle='rgba(255,100,70,.2)';x.lineWidth=1.5;x.beginPath();for(let X=0;X<=1600;X+=4)X?x.lineTo(X,yA(X)+1.5):x.moveTo(X,yA(X)+1.5);x.stroke();
  for(const q of HW_FOOT)hw_wrap(1600,k=>{x.fillStyle=rad(x,q[0]+k,q[1],96,[[0,'rgba(255,90,30,.38)'],[1,'rgba(255,90,30,0)']]);x.fillRect(q[0]+k-96,q[1]-96,192,192)});
  const T_=[];for(let i=0;i<130;i++){const X=R()*1600;T_.push([X,yA(X)+4+R()*70,.2+R()*.2,R()<.5?'#12050a':'#1c080c',i])}T_.sort((a,b)=>a[1]-b[1]);
  for(const q of T_)hw_wrap(1600,k=>deadTree(x,q[0]+k,q[1],q[2],q[3],rng(q[4]+40)));
  /* hamlets burning on the hills */
  for(const X0 of[640,1420])for(let i=0;i<6;i++){const X=X0+i*24-60+R()*8,Y=yA(X)+16+R()*14,w=16+R()*8,h=10+R()*5,lit=R()<.6;hw_wrap(1600,k=>{const X2=X+k;x.fillStyle='#140608';x.fillRect(X2-w/2,Y-h,w,h);poly(x,[X2-w/2-2,Y-h,X2,Y-h-w*.5,X2+w/2+2,Y-h]);x.fill();
    if(lit){x.fillStyle='#ff7a30';x.fillRect(X2-2,Y-h*.6,3,3);glow(x,X2,Y-h-w*.4,22,'255,110,40',.45)}})}
  /* a stockade on fire */
  for(let i=0;i<16;i++){const X=1000+i*7,Y=yA(1000+i*7)+14,h=12+R()*6;hw_wrap(1600,k=>{line(x,X+k,Y,X+k,Y-h,'#120408',3.2)})}hw_wrap(1600,k=>glow(x,1056+k,yA(1056)-6,46,'255,100,40',.4));
  x.fillStyle=vg(x,170,260,[[0,'rgba(80,10,14,0)'],[1,'rgba(80,10,14,.5)']]);x.fillRect(0,170,1600,90)});
const hw_h1hill=()=>layer('hw_h1hill',1600,300,x=>{const R=rng(9),f=hw_pw(7,5),yA=X=>172-34*f(X);
  x.beginPath();x.moveTo(0,300);for(let X=0;X<=1600;X+=4)x.lineTo(X,yA(X));x.lineTo(1600,300);x.closePath();x.fillStyle=vg(x,130,300,[[0,'#2e151a'],[1,'#160a0e']]);x.fill();
  x.strokeStyle='rgba(255,110,80,.18)';x.lineWidth=1.6;x.beginPath();for(let X=0;X<=1600;X+=4)X?x.lineTo(X,yA(X)+1.5):x.moveTo(X,yA(X)+1.5);x.stroke();
  for(let i=0;i<40;i++){const X=R()*1600,Y=yA(X)+10+R()*80;x.fillStyle='rgba(0,0,0,.22)';ell(x,X,Y,14+R()*30,3+R()*3);x.fill()}
  /* a burnt-out watchtower, a catapult left behind, tents pulled down on the slope */
  hw_wrap(1600,k=>{const X=520+k,Y=yA(520)+10;rr(x,X-16,Y-86,32,88,2);fs(x,'#2a1c22',OUT,2.4);poly(x,[X-20,Y-86,X-20,Y-98,X-12,Y-92,X-6,Y-104,X+2,Y-94,X+10,Y-101,X+20,Y-86]);fs(x,'#2a1c22',OUT,2.2);
    x.strokeStyle='rgba(0,0,0,.3)';x.lineWidth=1.2;x.beginPath();for(let yy=Y-78;yy<Y;yy+=9){x.moveTo(X-15,yy);x.lineTo(X+15,yy)}x.stroke();rr(x,X-5,Y-64,10,16,4);fs(x,'#ff6a30',OUT,1.6);glow(x,X,Y-56,36,'255,100,40',.5);rr(x,X-6,Y-22,12,22,5);fs(x,'#0e0608',OUT,1.6)});
  hw_wrap(1600,k=>{const X=1180+k,Y=yA(1180)+12;line(x,X-30,Y,X+30,Y,OUT,7);line(x,X-30,Y,X+30,Y,'#3a2a20',4.4);for(const s of[-1,1]){line(x,X+s*20,Y,X+s*4,Y-34,OUT,6);line(x,X+s*20,Y,X+s*4,Y-34,'#3a2a20',3.6)}
    line(x,X,Y-30,X-44,Y-62,OUT,6);line(x,X,Y-30,X-44,Y-62,'#4a3424',3.6);ell(x,X-46,Y-64,8,5);fs(x,'#3a2a20',OUT,1.6);hw_wheel(x,X-24,Y-2,8,false,'#3a2a20');hw_wheel(x,X+24,Y-2,8,true,'#3a2a20')});
  for(const q of[[870,0],[930,2],[300,2]])hw_wrap(1600,k=>hw_tent(x,q[0]+k,yA(q[0])+16,.7,['#5a3a2c','#3e281e'],q[1]));
  for(let i=0;i<22;i++){const X=1300+i*9;hw_wrap(1600,k=>{line(x,X+k,yA(X)+14,X+k+(i%3-1)*2,yA(X)-14-(i%2)*6,OUT,5);line(x,X+k,yA(X)+14,X+k+(i%3-1)*2,yA(X)-14-(i%2)*6,'#3a2a20',3)})}
  const T_=[];for(let i=0;i<30;i++){const X=R()*1600;T_.push([X,yA(X)+12+R()*24,.55+R()*.5,i])}T_.sort((a,b)=>a[1]-b[1]);
  for(const q of T_)hw_wrap(1600,k=>{if(q[3]%9===4){x.save();x.translate(q[0]+k,q[1]);x.scale(1.7,1.7);DDEC.hang(x);x.restore()}else deadTree(x,q[0]+k,q[1],q[2],'#0c0608',rng(q[3]+90))})});
const hw_h1wreck=()=>layer('hw_h1wreck',1600,190,x=>{const R=rng(13),f=hw_pw(15,4),yG=X=>166+4*f(X);
  x.beginPath();x.moveTo(0,190);for(let X=0;X<=1600;X+=8)x.lineTo(X,yG(X));x.lineTo(1600,190);x.closePath();x.fillStyle='#24120e';x.fill();
  const barrel=(X,Y,s)=>{x.save();x.translate(X,Y);x.scale(s,s);rr(x,-8,-20,16,20,4);fs(x,'#5a3c26',OUT,1.8);line(x,-8,-14,8,-14,'#2a2a30',1.6);line(x,-8,-6,8,-6,'#2a2a30',1.6);x.restore()},
    crate=(X,Y,s)=>{x.save();x.translate(X,Y);x.scale(s,s);rr(x,-10,-18,20,18,1.5);fs(x,'#6a4a2e',OUT,1.8);line(x,-9,-17,9,-1,'rgba(30,16,8,.5)',1.4);line(x,9,-17,-9,-1,'rgba(30,16,8,.5)',1.4);x.restore()},
    rack=(X,Y)=>{line(x,X-14,Y,X+14,Y-30,OUT,4);line(x,X-14,Y,X+14,Y-30,'#4a3424',2);for(let i=0;i<5;i++){const bx=X-10+i*6;line(x,bx,Y,bx+10,Y-48,OUT,3);line(x,bx,Y,bx+10,Y-48,'#5a4030',1.5);poly(x,[bx+9,Y-48,bx+11,Y-56,bx+13,Y-47]);fs(x,'#8a8a90',OUT,1)}};
  const I=[];
  for(const q of[[120,0],[340,1],[570,2],[990,0],[1190,1],[1510,2]])I.push([q[0],0,.85+R()*.2,q[1],R()<.5?['#6a4a34','#4e3424']:R()<.5?['#5e2a24','#3e1c18']:['#4a4a3a','#33332a']]);
  for(const q of[[440,0],[760,1],[1080,2],[1330,0]])I.push([q[0],1,.78+R()*.1,q[1]]);
  for(const q of[[205,-.3,0],[650,.25,1],[905,-.15,0],[1260,.4,1],[1455,-.2,0]])I.push([q[0],2,q[1],q[2]]);
  for(const X of[290,705,1040,1555])I.push([X,3,R()]);for(const X of[525,1420])I.push([X,4]);for(const q of HW_CAMP)I.push([q[0],5]);
  I.sort((a,b)=>a[0]-b[0]);
  for(const it of I)hw_wrap(1600,k=>{const X=it[0]+k,Y=yG(it[0])+4,R2=rng((it[0]*7)|0);
    if(it[1]===0)hw_tent(x,X,Y,it[2],it[4],it[3]);else if(it[1]===1)hw_wagon(x,X,Y,it[2],R2,it[3]);else if(it[1]===2)hw_pole(x,X,Y,96,it[2],['#5e0c12','#c8a24a'],.55,R2,it[3]);
    else if(it[1]===3){barrel(X-14,Y,1);barrel(X+4,Y+2,.9);crate(X+20,Y,1);if(it[2]<.5){x.save();x.translate(X-2,Y-6);x.rotate(1.3);barrel(0,0,.9);x.restore()}else crate(X+8,Y-17,.8)}
    else if(it[1]===4)rack(X,Y);
    else{x.fillStyle='#120808';ell(x,X,Y-1,18,5);x.fill();for(let i=0;i<8;i++){const a=i/8*TAU;ell(x,X+Math.cos(a)*18,Y-1+Math.sin(a)*5,3.6,2.6);fs(x,'#4a3c3c',OUT,1)}line(x,X-12,Y-2,X+10,Y-6,'#2a1810',4);line(x,X-8,Y-6,X+12,Y,'#2a1810',4)}})});
const hw_h1road=()=>layer('hw_h1road',1600,200,x=>{const R=rng(4);x.fillStyle=vg(x,0,200,[[0,'#3a2a24'],[1,'#1a1210']]);x.fillRect(0,30,1600,170);x.fillStyle='#5a4436';x.fillRect(0,60,1600,70);x.strokeStyle=OUT;x.lineWidth=3;x.beginPath();x.moveTo(0,60);x.lineTo(1600,60);x.stroke();
  for(let i=0;i<120;i++){x.fillStyle=R()<.5?'rgba(20,10,8,.6)':'rgba(160,120,90,.4)';ell(x,R()*1600,64+R()*62,2+R()*4,1+R()*2);x.fill()}for(let i=0;i<40;i++){const X=R()*1600;x.strokeStyle='#0c0608';x.lineWidth=3;x.beginPath();x.moveTo(X,40);x.lineTo(X+(R()-.5)*8,30-R()*14);x.stroke()}
  x.strokeStyle='rgba(20,10,8,.32)';x.lineWidth=3;for(const yy of[84,110]){x.beginPath();for(let X=0;X<=1600;X+=10)X?x.lineTo(X,yy+Math.sin(X/1600*TAU*7)*2):x.moveTo(X,yy);x.stroke()}
  for(let i=0;i<70;i++){x.fillStyle='rgba(20,10,8,.4)';const X=R()*1600,Y=70+R()*54;ell(x,X,Y,2.6,1.4);x.fill();ell(x,X+7,Y+3,2.6,1.4);x.fill()}
  for(let i=0;i<9;i++){const X=R()*1600,Y=74+R()*50;x.fillStyle='rgba(110,8,12,.45)';ell(x,X,Y,10+R()*16,2.5+R()*2);x.fill()}
  /* what the horde dropped running */
  const items=[];for(let i=0;i<46;i++)items.push([R()*1600,70+R()*56,(R()*6)|0,R(),R()]);items.sort((a,b)=>a[1]-b[1]);
  for(const it of items)hw_wrap(1600,k=>{const X=it[0]+k,Y=it[1],v=it[3],w=it[4];
    if(it[2]===0){ell(x,X,Y,11,4.4);fs(x,['#8a2a22','#5a5a6a','#7a5a34'][(v*3)|0],OUT,1.8);ell(x,X,Y-.5,3,1.4);fs(x,'#b0a080',OUT,1)}
    else if(it[2]===1){x.beginPath();x.moveTo(X-7,Y);x.quadraticCurveTo(X-7,Y-9,X,Y-9);x.quadraticCurveTo(X+7,Y-9,X+7,Y);x.closePath();fs(x,'#6a6a78',OUT,1.6);if(v<.5){line(x,X-5,Y-7,X-11,Y-13,OUT,2.4);line(x,X+5,Y-7,X+11,Y-13,OUT,2.4)}}
    else if(it[2]===2){const a=(v-.5)*.4,l=36+w*20;line(x,X-l/2,Y,X+l/2,Y+a*l,OUT,3.6);line(x,X-l/2,Y,X+l/2,Y+a*l,'#5a4030',1.8);poly(x,[X+l/2,Y+a*l-2,X+l/2+8,Y+a*l,X+l/2,Y+a*l+2]);fs(x,'#9a9aa6',OUT,1)}
    else if(it[2]===3){for(let j=0;j<3;j++){const ax=X+j*6-6,a=-.6+v*1.2+j*.1;line(x,ax,Y,ax+Math.sin(a)*12,Y-Math.cos(a)*12,OUT,2.2);line(x,ax,Y,ax+Math.sin(a)*12,Y-Math.cos(a)*12,'#6a5040',1);ell(x,ax+Math.sin(a)*12,Y-Math.cos(a)*12,1.6,2.4);fs(x,'#c8c0b0',OUT,.8)}}
    else if(it[2]===4){ell(x,X,Y-3,8,5.5);fs(x,'#6a5a40',OUT,1.6);line(x,X-3,Y-7,X+3,Y-7,'#3a2a20',1.4)}
    else hw_bones(x,X,Y,.6,rng((X*3)|0))});
  hw_wrap(1600,k=>hw_wheel(x,980+k,100,13,true))});
const hw_h1fg=()=>layer('hw_h1fg',1600,120,x=>{const R=rng(19),f=hw_pw(29,5),yA=X=>90-12*f(X),col='#0a0406';
  x.beginPath();x.moveTo(0,120);for(let X=0;X<=1600;X+=6)x.lineTo(X,yA(X));x.lineTo(1600,120);x.closePath();x.fillStyle=col;x.fill();x.strokeStyle='rgba(255,90,60,.16)';x.lineWidth=1.4;x.beginPath();for(let X=0;X<=1600;X+=6)X?x.lineTo(X,yA(X)):x.moveTo(X,yA(X));x.stroke();
  x.strokeStyle=col;x.lineCap='round';for(let i=0;i<190;i++){const X=R()*1600,Y=yA(X)+3,l=8+R()*22,a=(R()-.35)*.8,w=1.5+R()*2;hw_wrap(1600,k=>{x.lineWidth=w;x.beginPath();x.moveTo(X+k,Y);x.quadraticCurveTo(X+k+Math.sin(a)*l*.3,Y-l*.6,X+k+Math.sin(a)*l,Y-l);x.stroke()})}
  for(let i=0;i<12;i++){const X=R()*1600,Y=yA(X)+6,a=(R()-.5)*.9,l=40+R()*44;hw_wrap(1600,k=>{line(x,X+k,Y,X+k+Math.sin(a)*l,Y-Math.cos(a)*l,col,4);poly(x,[X+k+Math.sin(a)*l-3,Y-Math.cos(a)*l,X+k+Math.sin(a)*(l+12),Y-Math.cos(a)*(l+12),X+k+Math.sin(a)*l+3,Y-Math.cos(a)*l]);x.fillStyle=col;x.fill()})}
  for(let i=0;i<16;i++){const X=R()*1600,Y=yA(X)+8,r=8+R()*16;hw_wrap(1600,k=>{x.fillStyle=col;ell(x,X+k,Y,r,r*.6);x.fill()})}
  hw_wrap(1600,k=>hw_wheel(x,420+k,yA(420)+2,18,true,'#140a0a'))});
function h1(c,u,T){const run=T*260,sh=REDUCED?0:1;hw_setCap();c.save();c.translate(Math.sin(T*31)*2*sh,Math.cos(T*27)*2*sh);
  const scr=(L,k,y)=>{const o=((run*k)%L.w)-L.w;put(c,L,o,y);put(c,L,o+L.w,y);return o};
  put(c,hw_h1sky(),-20,0);
  /* the mountain behind, split open, a pillar of red going up into a turning sky */
  const mx=760,my=300;for(let i=0;i<18;i++){const a=T*.25+i*.35,r=60+i*26,x=mx+Math.cos(a)*r,y=40+Math.sin(a)*r*.22;c.globalAlpha=.5;c.drawImage(puff('60,14,24'),x-90,y-50,180,100)}c.globalAlpha=1;
  const bw=34+Math.sin(T*9)*6;c.fillStyle=lin(c,mx-bw,0,mx+bw,0,[[0,'rgba(255,40,30,0)'],[.5,'rgba(255,90,70,.85)'],[1,'rgba(255,40,30,0)']]);c.fillRect(mx-bw,-20,bw*2,my);glow(c,mx,my-30,260,'255,40,30',.5);
  put(c,hw_h1mtn(),-270,0);
  /* far ridges, then the foothills burning */
  scr(hw_h1ridge(),.05,300);
  const fo=scr(hw_h1foot(),.13,380);
  for(const q of HW_FOOT)for(const k of[0,1600]){const x=fo+k+q[0];if(x<-80||x>W+80)continue;smoke(c,x,380+q[1]-8,T,5,46,170,'34,12,14',.55,q[0]*.013,40);fire(c,x,380+q[1],.3,T,q[0])}
  /* the dead hills racing past, the camp his horde left, the road strewn with what it dropped */
  scr(hw_h1hill(),.35,360);
  const wo=scr(hw_h1wreck(),.62,420);
  for(const q of HW_CAMP)for(const k of[0,1600]){const x=wo+k+q[0];if(x<-80||x>W+80)continue;fire(c,x,420+q[1],.42,T,q[0]);smoke(c,x,420+q[1]-16,T,4,36,120,'30,12,12',.45,q[0]*.013,50)}
  scr(hw_h1road(),1,560);
  /* speed */
  c.strokeStyle='rgba(255,200,180,.14)';c.lineWidth=2;for(let i=0;i<22;i++){const y=380+((i*53)%300),x=((i*311+run*1.6)%(W+400))-200,l=80+(i%5)*40;c.beginPath();c.moveTo(x,y);c.lineTo(x+l,y);c.stroke()}
  /* the horde running with him, every kind he had (banners and all), and Gorrath */
  const gy=640,gxp=470+Math.sin(T*1.3)*30;let drawn=false;
  for(const r of HW_RUN){if(!drawn&&r.y>gy-30){drawn=true;gorrathRun(c,gxp,gy,T)}
    const x=W+140-((((r.x0+T*r.v)%(W+280))+(W+280))%(W+280)),s=r.s;if(x<-130||x>W+130)continue;
    c.fillStyle='rgba(0,0,0,.35)';ell(c,x,r.y+2,16*s,5*s);c.fill();c.save();c.translate(x,r.y);c.rotate(-.08);hw_stamp(c,'L:'+r.k,T*(r.k==='warg'||r.k==='tusk'?11:16)+r.ph,0,s,true);c.restore();
    if(r.ban){const bx=x+5*s,by=r.y-26*s,tx=x+15*s,ty=r.y-104*s;line(c,bx,by,tx,ty,OUT,2.6*s+1.6);line(c,bx,by,tx,ty,'#5a3a24',1.6*s);flag(c,tx,ty+2,T*5+r.ph,'#6e0c12',26*s,16*s);hw_sigil(c,tx+13*s,ty+2+9.5*s+Math.sin((T*5+r.ph)*5+2.3)*1.1,4.6*s,'#1a0608')}}
  if(!drawn)gorrathRun(c,gxp,gy,T);
  /* the near verge streaming past */
  scr(hw_h1fg(),1.5,632);
  /* the dark, gaining */
  const fx_=1230-u*170,edge=y=>fx_+Math.sin(y*.018+T*2.2)*40+Math.sin(y*.05-T*1.3)*14;
  for(let i=0;i<36;i++){const y=-60+(i/35)*(H+120),r=100+((i*37)%70);c.drawImage(puff('8,2,6'),edge(y)-r*.6,y-r,r*2,r*2)}c.fillStyle='#08020a';c.fillRect(fx_+90,0,W,H);
  for(let i=0;i<6;i++){const x=fx_+90+((i*83)%170),y=90+(i*113)%(H-180)+Math.sin(T+i)*10;c.globalAlpha=.18+.12*Math.sin(T*2+i);c.fillStyle='#d8d0c0';ell(c,x,y,16,21);c.fill();c.fillStyle='#08020a';ell(c,x-6,y-4,4,5.5);c.fill();ell(c,x+6,y-4,4,5.5);c.fill();ell(c,x,y+9,3.5,5);c.fill()}c.globalAlpha=1;
  for(let i=0;i<7;i++){const y=100+i*86+Math.sin(i*3.1)*24,ext=Math.max(0,Math.sin(T*1.7+i*1.9))*46,x0=edge(y)+40,x=x0-ext-26,s=1.3+(i%3)*.35;
    c.lineCap='round';c.strokeStyle='#3a1418';c.lineWidth=7.5*s;c.beginPath();c.moveTo(x0+20,y+6);c.quadraticCurveTo((x0+x)/2,y-14*Math.sin(T*2+i),x,y);c.stroke();c.strokeStyle='#0c0408';c.lineWidth=5*s;c.stroke();
    c.save();c.translate(x,y);c.rotate(-Math.PI/2-.15+Math.sin(T*3+i)*.25);sil('#0c0408',()=>hand(c,0,0,s,T*5+i));c.restore();glow(c,x-14*s,y,10*s,'255,40,30',.25)}
  for(let i=0;i<10;i++){const x=fx_+70+((i*97)%220),y=60+(i*131)%(H-140);if(Math.sin(T*2+i*1.7)>-.7)zeye(c,x,y,3),zeye(c,x+12,y+1,3)}
  /* bats and drakes overhead, fleeing too */
  for(let i=0;i<9;i++){const x=W-(((i*233+T*320)%(W+300))-150),y=110+(i*61)%230+Math.sin(T*6+i)*16;hw_fig(c,'L:bat:#100608',x,y,1.5-(i%3)*.2,0,T*2+i,true,16)}
  for(let i=0;i<2;i++){const x=W-(((i*820+T*130)%(W+500))-250),y=70+i*80+Math.sin(T*1.4+i)*10;hw_fig(c,'L:drake:#180810',x,y,1.4-i*.3,0,T*1.2+i*.7,true,16)}
  c.restore()}
function gorrathRun(c,x,y,T){c.save();c.translate(x,y);c.fillStyle='rgba(0,0,0,.4)';ell(c,0,4,110,18);c.fill();c.scale(-4.2,4.2);c.rotate(-.18);ENEMY_ART.boss(c,T*15,0,T,{tint:'#b0483a'});c.restore();
  for(let i=0;i<6;i++){const ph=(T*2.4+i/6)%1;c.globalAlpha=(1-ph)*.6;c.drawImage(puff('120,90,70'),x+60+ph*160-30,y-20-ph*40-30,60+ph*60,60+ph*60)}c.globalAlpha=1}

/* 2: a hundred years at the door: a carved hall at the mouth of the mountain. The guardians fade from the far ones to the near ones and leave their
   bones where they stood; the banners rot and dust gathers (a new and an old picture cross-faded), the seal's runes dim, then it cracks */
function hw_stone(col){if(typeof col!=='string')return col;let r=0,g=0,b=0,a=1;if(col[0]==='#'){const h=col.length===4?col.slice(1).split('').map(v=>v+v).join(''):col.slice(1,7);r=parseInt(h.slice(0,2),16);g=parseInt(h.slice(2,4),16);b=parseInt(h.slice(4,6),16)}
  else{const m=col.match(/[\d.]+/g);if(!m)return col;r=+m[0];g=+m[1];b=+m[2];a=m[3]!==undefined?+m[3]:1}const k=Math.pow(clamp((.3*r+.59*g+.11*b)/255,0,1),.8);
  return`rgba(${Math.round(38+k*100)},${Math.round(39+k*100)},${Math.round(52+k*108)},${a})`}
/* one of his kind cut in stone: feet at (X,Y), s its size, f -1 faces left; col makes it one flat carved colour (a relief) */
function hw_statue(x,X,Y,s,f,col){x.save();x.translate(X,Y);x.scale(f*s,s);const r0=REMAP,n0=NOGLOW;REMAP=col?()=>col:hw_stone;NOGLOW=true;try{asLiving(()=>ENEMY_ART.boss(x,0,0,1.3,{}))}finally{REMAP=r0;NOGLOW=n0}x.restore()}
/* the seal's mark: an eye between horns */
function hw_eye(x,X,Y,r,col){x.save();x.translate(X,Y);x.scale(r/10,r/10);x.strokeStyle=col;x.lineWidth=2.2;x.lineCap='round';x.beginPath();x.moveTo(-9,4);x.quadraticCurveTo(-14,-6,-6,-13);x.moveTo(9,4);x.quadraticCurveTo(14,-6,6,-13);x.stroke();
  x.beginPath();x.moveTo(-8,0);x.quadraticCurveTo(0,-7,8,0);x.quadraticCurveTo(0,7,-8,0);x.stroke();x.fillStyle=col;ell(x,0,0,2.6,2.6);x.fill();x.restore()}
/* a cobweb in a corner at (X,Y), spreading from angle a0 to a1 */
function hw_web(x,X,Y,r,a0,a1){x.strokeStyle='rgba(215,212,226,.34)';x.lineWidth=1;x.beginPath();const n=6;for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;x.moveTo(X,Y);x.lineTo(X+Math.cos(a)*r,Y+Math.sin(a)*r)}
  for(let k=1;k<=4;k++){const q=r*k/4.4;for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n,m=(a+b)/2;x.moveTo(X+Math.cos(a)*q,Y+Math.sin(a)*q);x.quadraticCurveTo(X+Math.cos(m)*q*.8,Y+Math.sin(m)*q*.8,X+Math.cos(b)*q,Y+Math.sin(b)*q)}}x.stroke()}
/* the hall in perspective: X across (the door's wall is 800 wide), h up from the floor, q nearness (1 = the door's wall) */
const hw_P=(X,h,q)=>[640+X*q,380+(192-h)*q];
const HW_TORCH=[[120,436,.55,1],[1160,436,.55,2],[240,404,.42,3],[1040,404,.42,4]];   /* torches on the pillars: x, y, size, seed */
const HW_BAN=[[-8,62,100,320],[120,128,58,250],[240,200,40,180]];   /* banners on the pillars: x, top, width, length (mirrored on the right) */
const hw_pillar=(x,cx,yb,yt,w)=>{rr(x,cx-w/2,yt,w,yb-yt,2);x.fillStyle=lin(x,cx-w/2,0,cx+w/2,0,[[0,'#262838'],[.3,'#3a3c52'],[.55,'#30324a'],[1,'#1a1b26']]);x.fill();x.strokeStyle=OUT;x.lineWidth=3;x.stroke();
  x.strokeStyle='rgba(0,0,0,.3)';x.lineWidth=w*.035;x.beginPath();for(let i=1;i<6;i++){const fx=cx-w/2+i*w/6;x.moveTo(fx,yt+w*.42);x.lineTo(fx,yb-w*.6)}x.stroke();
  rr(x,cx-w*.6,yb-w*.32,w*1.2,w*.32,2);fs(x,'#2c2e40',OUT,2.4);rr(x,cx-w*.54,yb-w*.52,w*1.08,w*.22,2);fs(x,'#34364a',OUT,2.2);
  rr(x,cx-w*.66,yt-w*.06,w*1.32,w*.2,2);fs(x,'#36384e',OUT,2.4);rr(x,cx-w*.56,yt+w*.14,w*1.12,w*.22,2);fs(x,'#2e3044',OUT,2.2);hw_sigil(x,cx,yt+w*.27,w*.15,'#14141e');
  const by=yt+(yb-yt)*.6;rr(x,cx-w/2,by,w,w*.32,1);fs(x,'#2e3044',OUT,2);runes(x,cx-w/2,by-18+w*.16,w,36,'rgba(10,8,20,.55)',1,(cx|0)%97+3)};
const hw_h2hall=()=>layer('hw_h2hall',W,H,x=>{const R=rng(12),P=hw_P;
  /* the vault running back over the hall: courses converging on the door's wall, ribs springing from the pillars */
  x.fillStyle=vg(x,0,H,[[0,'#0a0a12'],[.3,'#15151f'],[1,'#0c0c12']]);x.fillRect(0,0,W,H);
  x.strokeStyle='rgba(0,0,0,.4)';x.lineWidth=1.5;for(let k=0;k<18;k++){const q=1.04+k*.065;x.beginPath();x.ellipse(640,380-208*q,400*q,170*q,0,Math.PI,TAU);x.stroke()}
  x.strokeStyle='rgba(150,160,210,.05)';x.lineWidth=1.2;for(let k=0;k<18;k++){const q=1.07+k*.065;x.beginPath();x.ellipse(640,380-208*q,400*q,170*q,0,Math.PI,TAU);x.stroke()}
  for(const s of[-1,1]){poly(x,[640+s*400,572,640+s*400,172,640+s*1200,-244,640+s*1200,956]);x.fillStyle='#13131c';x.fill()}
  for(const q of[1.62,1.3]){x.beginPath();x.ellipse(640,380-208*q,400*q,170*q,0,Math.PI,TAU);x.strokeStyle=OUT;x.lineWidth=16*q;x.stroke();x.strokeStyle='#2e3042';x.lineWidth=12*q;x.stroke();x.strokeStyle='rgba(170,180,230,.1)';x.lineWidth=3*q;x.stroke()}
  for(const s of[-1,1]){line(x,640+s*400,172,640+s*1200,-244,OUT,14);line(x,640+s*400,172,640+s*1200,-244,'#2a2b3c',10)}
  /* the door's wall: courses of great blocks, cracks, the warmth of the braziers on it */
  const fw=()=>{x.beginPath();x.moveTo(240,572);x.lineTo(240,172);x.ellipse(640,172,400,170,0,Math.PI,TAU);x.lineTo(1040,572);x.closePath()};
  fw();x.fillStyle=vg(x,0,572,[[0,'#272939'],[.6,'#20212f'],[1,'#191a25']]);x.fill();x.save();fw();x.clip();
  x.strokeStyle='rgba(0,0,0,.32)';x.lineWidth=1.6;x.beginPath();for(let y=572,i=0;y>0;y-=24,i++){x.moveTo(240,y);x.lineTo(1040,y);for(let X=240+(i%2)*28;X<1040;X+=56){x.moveTo(X,y);x.lineTo(X,y-24)}}x.stroke();
  x.strokeStyle='rgba(170,180,230,.06)';x.lineWidth=1.2;x.beginPath();for(let y=572;y>0;y-=24){x.moveTo(240,y-22);x.lineTo(1040,y-22)}x.stroke();
  for(let i=0;i<50;i++){const X=250+R()*780,Y=20+R()*540;x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=1+R()*1.5;x.beginPath();x.moveTo(X,Y);x.lineTo(X+(R()-.5)*30,Y+R()*24);x.stroke()}
  x.fillStyle=rad(x,640,420,440,[[0,'rgba(255,170,90,.08)'],[1,'rgba(255,170,90,0)']]);x.fillRect(240,0,800,572);x.restore();
  x.beginPath();x.ellipse(640,172,400,170,0,Math.PI,TAU);x.strokeStyle=OUT;x.lineWidth=18;x.stroke();x.strokeStyle='#30324a';x.lineWidth=13;x.stroke();x.strokeStyle='rgba(170,180,230,.12)';x.lineWidth=3;x.stroke();
  x.strokeStyle=OUT;x.lineWidth=2;x.beginPath();for(let i=1;i<16;i++){const a=Math.PI+i/16*Math.PI,ca=Math.cos(a),sa=Math.sin(a);x.moveTo(640+ca*393,172+sa*163);x.lineTo(640+ca*407,172+sa*177)}x.stroke();
  rr(x,624,-6,32,26,3);fs(x,'#383a50',OUT,2.4);hw_sigil(x,640,8,8,'#16161f');
  /* on each side of the door: a frieze of his kind marching to it, a gallery of the older guardians, and a great niche with one in stone */
  for(const s of[-1,1]){const cx=640+s*300,fx0=s<0?276:874,fx1=s<0?406:1004;
    rr(x,fx0,198,fx1-fx0,26,2);fs(x,'#2c2e40',OUT,2.4);for(let i=0;i<4;i++){const X=fx0+20+i*31;hw_statue(x,X+1.2,222,.22,-s,'#13131b');hw_statue(x,X,221,.22,-s,'#4a4c64')}
    for(const k of[-1,1]){const gx=cx+k*36,gy=186;x.beginPath();x.moveTo(gx-21,gy);x.lineTo(gx-21,gy-58);x.arc(gx,gy-58,21,Math.PI,0);x.lineTo(gx+21,gy);x.closePath();x.fillStyle='#0e0e16';x.fill();x.strokeStyle=OUT;x.lineWidth=2.4;x.stroke();
      hw_statue(x,gx,gy-4,.58,-s,null);rr(x,gx-25,gy-4,50,9,2);fs(x,'#30324a',OUT,2)}
    x.beginPath();x.moveTo(cx-64,500);x.lineTo(cx-64,302);x.ellipse(cx,302,64,52,0,Math.PI,TAU);x.lineTo(cx+64,500);x.closePath();x.fillStyle=vg(x,250,500,[[0,'#0b0b13'],[1,'#181926']]);x.fill();x.strokeStyle=OUT;x.lineWidth=3;x.stroke();
    x.strokeStyle='rgba(120,130,170,.13)';x.lineWidth=2;x.beginPath();for(let i=1;i<8;i++){const a=Math.PI+i/8*Math.PI;x.moveTo(cx,302);x.lineTo(cx+Math.cos(a)*58,302+Math.sin(a)*46)}x.stroke();
    x.beginPath();x.moveTo(cx-72,500);x.lineTo(cx-72,302);x.ellipse(cx,302,72,60,0,Math.PI,TAU);x.lineTo(cx+72,500);x.strokeStyle=OUT;x.lineWidth=8;x.stroke();x.strokeStyle='#34364c';x.lineWidth=4.5;x.stroke();
    rr(x,cx-62,496,124,76,3);fs(x,'#2c2e42',OUT,2.6);rr(x,cx-70,488,140,12,2);fs(x,'#36384e',OUT,2.4);runes(x,cx-52,512,104,40,'rgba(10,8,20,.6)',1,s<0?14:15);
    x.fillStyle='rgba(0,0,0,.35)';ell(x,cx,490,54,7);x.fill();hw_statue(x,cx,492,1.72,-s,null)}
  /* the portal: archivolts stepping in to the door, jamb shafts, a tympanum carved with the seal's eye */
  for(const q of[[66,'#24263a'],[44,'#2c2e44'],[22,'#34364e']]){const o=q[0];x.beginPath();x.moveTo(470-o,572);x.lineTo(470-o,190);x.ellipse(640,190,170+o,80+o*1.1,0,Math.PI,TAU);x.lineTo(810+o,572);x.closePath();fs(x,q[1],OUT,3);
    x.strokeStyle='rgba(170,180,230,.08)';x.lineWidth=2;x.beginPath();x.ellipse(640,190,167+o,77+o*1.1,0,Math.PI*1.04,Math.PI*1.5);x.stroke()}
  x.strokeStyle=OUT;x.lineWidth=2.2;x.beginPath();for(let i=1;i<17;i++){const a=Math.PI+i/17*Math.PI,ca=Math.cos(a),sa=Math.sin(a);x.moveTo(640+ca*214,190+sa*128);x.lineTo(640+ca*236,190+sa*152.6)}x.stroke();
  for(let i=0;i<8;i++){const a=Math.PI+(i+.5)/8*Math.PI;x.save();x.translate(640+Math.cos(a)*203,190+Math.sin(a)*116);x.rotate(a+Math.PI/2);hw_eye(x,0,0,5,'rgba(10,8,20,.6)');x.restore()}
  x.beginPath();x.moveTo(470,572);x.lineTo(470,190);x.ellipse(640,190,170,80,0,Math.PI,TAU);x.lineTo(810,572);x.closePath();x.fillStyle='#0a0910';x.fill();
  x.save();x.beginPath();x.ellipse(640,190,166,76,0,Math.PI,TAU);x.closePath();x.fillStyle=vg(x,114,190,[[0,'#2c2e42'],[1,'#22243a']]);x.fill();x.clip();
  x.strokeStyle='rgba(10,8,20,.55)';x.lineWidth=2;x.beginPath();for(let i=0;i<11;i++){const a=Math.PI+(i+.5)/11*Math.PI;x.moveTo(640+Math.cos(a)*50,182+Math.sin(a)*26);x.lineTo(640+Math.cos(a)*170,190+Math.sin(a)*80)}x.stroke();
  hw_eye(x,640,166,30,'#14141e');x.restore();line(x,472,190,808,190,OUT,4);
  for(const jx of[456,824]){rr(x,jx-8,190,16,382,4);fs(x,'#3a3c54',OUT,2.4);rr(x,jx-12,180,24,12,2);fs(x,'#30324a',OUT,2);x.strokeStyle='rgba(0,0,0,.3)';x.lineWidth=1.5;x.beginPath();for(let y=214;y<560;y+=24){x.moveTo(jx-8,y);x.lineTo(jx+8,y-8)}x.stroke()}
  /* the floor: great flags in perspective, a carpet up the middle, three steps to the door */
  x.beginPath();x.moveTo(240,572);x.lineTo(1040,572);x.lineTo(1840,956);x.lineTo(-560,956);x.closePath();x.fillStyle=vg(x,572,H,[[0,'#1c1c28'],[1,'#34323e']]);x.fill();
  x.strokeStyle='rgba(0,0,0,.36)';x.lineWidth=1.6;x.beginPath();for(let X=-400;X<=400;X+=50){const a=P(X,0,1),b=P(X,0,2.4);x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1])}for(let q=1.06;q<2.4;q*=1.09){const a=P(-400,0,q),b=P(400,0,q);x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1])}x.stroke();
  for(let i=0;i<40;i++){const q=1+R()*1.3,p=P((R()-.5)*780,0,q);x.fillStyle='rgba(0,0,0,.18)';ell(x,p[0],p[1],(6+R()*14)*q,(1.5+R()*2)*q);x.fill()}
  const cp=(X0,X1)=>{const a=P(X0,0,1.02),b=P(X1,0,1.02),c2=P(X1,0,2.4),d=P(X0,0,2.4);poly(x,[a[0],a[1],b[0],b[1],c2[0],c2[1],d[0],d[1]])};
  cp(-100,100);x.fillStyle=vg(x,575,H,[[0,'#4a1216'],[1,'#6a181c']]);x.fill();cp(-100,100);x.strokeStyle=OUT;x.lineWidth=2;x.stroke();cp(-80,80);x.strokeStyle='#a07a34';x.lineWidth=2.2;x.stroke();
  for(let q=1.1;q<2.3;q*=1.12){const p=P(0,0,q);x.save();x.translate(p[0],p[1]);x.scale(q,q*.35);poly(x,[-24,0,0,-14,24,0,0,14]);x.strokeStyle='#a07a34';x.lineWidth=2.4;x.stroke();x.restore()}
  for(let i=0;i<3;i++){const y=560+i*9,w=380+i*70;rr(x,640-w/2,y,w,10,2);fs(x,i%2?'#2a2a38':'#30303e',OUT,2);x.fillStyle='rgba(200,200,255,.08)';x.fillRect(640-w/2+3,y+1,w-6,2)}
  /* the colonnades, near pillars last; iron cups for the torches */
  for(const s of[-1,1]){hw_pillar(x,640+s*400,572,172,68);hw_pillar(x,640+s*520,630,110,88);hw_pillar(x,640+s*648,691,43,110)}
  for(const t of HW_TORCH){line(x,t[0],t[1]+4,t[0],t[1]+22,OUT,4);line(x,t[0],t[1]+4,t[0],t[1]+22,'#3a3a44',2);poly(x,[t[0]-9,t[1]-4,t[0]+9,t[1]-4,t[0]+5,t[1]+6,t[0]-5,t[1]+6]);fs(x,'#3a3a44',OUT,2);x.fillStyle='#120808';ell(x,t[0],t[1]-4,8,2.4);x.fill()}});
/* the banners on the pillars when they were new: the left side's, laid again mirrored on the right */
const hw_h2new=()=>layer('hw_h2new',330,330,x=>{x.translate(62,-58);const R=rng(43);for(const b of HW_BAN)hw_banner(x,b[0],b[1],b[2],b[3],['#7a1418','#c8a24a'],0,R,(c,a,y,r)=>hw_eye(c,a,y,r,'#c8a24a'))});
/* a hundred years on: the banners rags, the carpet rotted, dust drifted, stones fallen from the vault, cobwebs in every corner */
const hw_h2old=()=>layer('hw_h2old',W,H,x=>{const R=rng(45),P=hw_P;
  const cp=(X0,X1,q0,q1)=>{const a=P(X0,0,q0),b=P(X1,0,q0),c2=P(X1,0,q1),d=P(X0,0,q1);poly(x,[a[0],a[1],b[0],b[1],c2[0],c2[1],d[0],d[1]])};
  cp(-100,100,1.02,2.4);x.fillStyle='rgba(30,20,22,.72)';x.fill();
  for(let i=0;i<9;i++){const q=1.1+R()*1.2,p=P((R()-.5)*170,0,q),w=(14+R()*30)*q,h=(3+R()*4)*q;x.fillStyle='#24232f';ell(x,p[0],p[1],w,h);x.fill();x.strokeStyle='rgba(90,30,30,.6)';x.lineWidth=1.4;x.stroke()}
  x.fillStyle='rgba(150,148,160,.12)';for(let i=0;i<30;i++){const q=1+R()*1.4,p=P((R()<.5?-1:1)*(300+R()*100),0,q);ell(x,p[0],p[1],(20+R()*30)*q,(3+R()*3)*q);x.fill()}
  x.fillStyle='rgba(160,158,170,.16)';for(let i=0;i<3;i++){const y=560+i*9,w=380+i*70;x.fillRect(640-w/2+4,y,w-8,2.5)}for(const cx of[340,940]){x.fillRect(cx-68,488,136,3);x.fillRect(cx-60,496,120,2)}
  x.strokeStyle='rgba(0,0,0,.5)';x.lineWidth=2;for(let i=0;i<9;i++){let X=260+R()*760,Y=60+R()*300;if(X>440&&X<840&&Y>110)continue;x.beginPath();x.moveTo(X,Y);for(let k=0;k<6;k++){X+=(R()-.5)*26;Y+=10+R()*14;x.lineTo(X,Y)}x.stroke()}
  for(let i=0;i<22;i++){const q=1+R()*1.1,p=P((R()<.5?-1:1)*(200+R()*200),0,q),w=(8+R()*12)*q;x.save();x.translate(p[0],p[1]);x.rotate((R()-.5)*.6);rr(x,-w/2,-w*.6,w,w*.6,2);fs(x,R()<.5?'#2e3044':'#34364a',OUT,1.8);x.restore()}
  for(const s of[-1,1])for(const b of HW_BAN){const X=s<0?b[0]:W-b[0];hw_banner(x,X,b[1],b[2],b[3],['#3e1a1e','#6a5c3a'],.85,R,(c,a,y,r)=>hw_eye(c,a,y,r,'#6a5c3a'))}
  for(const s of[-1,1]){const m=k=>640+s*k;
    hw_web(x,m(434),190,40,s<0?0:Math.PI/2,s<0?Math.PI/2:Math.PI);hw_web(x,m(150),190,34,s<0?0:Math.PI/2,s<0?Math.PI/2:Math.PI);
    hw_web(x,m(366),180,46,s<0?0:Math.PI/2,s<0?Math.PI/2:Math.PI);hw_web(x,m(366),186,32,s<0?Math.PI/2:0,s<0?Math.PI:Math.PI/2);
    hw_web(x,m(374),180,40,s<0?Math.PI/2:0,s<0?Math.PI:Math.PI/2);hw_web(x,m(476),116,30,s<0?0:Math.PI/2,s<0?Math.PI/2:Math.PI);
    hw_web(x,m(436),300,52,s<0?-.2:Math.PI/2,s<0?Math.PI/2:Math.PI+.2);hw_web(x,m(236),300,52,s<0?Math.PI/2:-.2,s<0?Math.PI+.2:Math.PI/2);
    hw_web(x,m(150),498,30,s<0?Math.PI:-Math.PI/2,s<0?Math.PI*1.5:0)}});
/* what is left of a guardian where he stood: his hammer fallen across, the great bones, the horned helm on its side */
const hw_h2rem=v=>layer('hw_h2rem'+v,300,130,x=>{x.scale(2.5,2.5);x.translate(60,44);const R=rng(60+v);x.fillStyle='rgba(0,0,0,.4)';ell(x,0,2,50,7);x.fill();
  for(const q of v?[[-36,-3,-10,-1],[-4,-2,26,-8],[8,0,34,2]]:[[-30,-2,-4,-9],[-6,-1,22,-4],[14,-1,30,-12]]){line(x,q[0],q[1],q[2],q[3],OUT,6);line(x,q[0],q[1],q[2],q[3],BONE2,3.6);for(const e of[[q[0],q[1]],[q[2],q[3]]]){ell(x,e[0],e[1],2.6,2.6);fs(x,BONE2,OUT,1.2)}}
  x.lineCap='round';for(let i=0;i<5;i++){x.beginPath();x.arc((v?4:-12)+i*5,-2,9,Math.PI*1.12,Math.PI*1.82);x.strokeStyle=OUT;x.lineWidth=4.2;x.stroke();x.strokeStyle=BONE2;x.lineWidth=2.2;x.stroke()}
  if(v){/* a cleaver and a broken round shield */line(x,-40,-4,-2,-14,OUT,6);line(x,-40,-4,-2,-14,'#4a3a30',3.6);poly(x,[-4,-22,14,-26,16,-10,-2,-8]);fs(x,'#5a5a66',OUT,2);
    x.beginPath();x.ellipse(30,-8,15,9,-.3,.4,TAU-.6);x.lineTo(30,-8);x.closePath();fs(x,'#4a3a34',OUT,2.2);ell(x,30,-8,4,3);fs(x,'#6a6a74',OUT,1.2)}
  else{line(x,-46,-1,30,-16,OUT,7);line(x,-46,-1,30,-16,'#4a3a30',4.2);x.save();x.translate(32,-17);x.rotate(-.2);rr(x,-10,-14,22,26,3);fs(x,'#4a4a56',OUT,2.4);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(3,-12,7,22);ell(x,1,-1,3,3);fs(x,'#6a6a78',OUT,1);x.restore()}
  x.save();x.translate(v?-14:-26,v?-6:-7);x.rotate(v?.5:-.6);x.beginPath();x.arc(0,0,11,Math.PI,0);x.closePath();fs(x,'#55525e',OUT,2);line(x,-11,0,11,0,'#3a3842',2);
  for(const s of[-1,1]){x.beginPath();x.moveTo(s*9,-5);x.quadraticCurveTo(s*20,-8,s*18,-22);x.quadraticCurveTo(s*14,-12,s*6,-9);x.closePath();fs(x,BONE2,OUT,1.6)}x.restore();
  drawSkull(x,v?-34:6,v?-6:-9,v?.95:1.1);for(let i=0;i<3;i++){ell(x,-20+R()*40,-1,2.4,1.6);fs(x,BONE2,OUT,1)}
  x.globalCompositeOperation='source-atop';x.fillStyle='rgba(34,30,40,.42)';x.fillRect(-60,-44,120,52)});
const DG=[];for(let i=0;i<5;i++)for(const s of[-1,1])DG.push({s,i,z:i/4});   /* z 0 near the door, 1 near us */
function h2(c,u,T){const z=1+u*.14;if(hw_SPR.size)hw_SPR.clear();   /* the run's crowd pictures (about 27 MB) are let go once it is over */
  c.save();c.translate(W/2,H*.46);c.scale(z,z);c.translate(-W/2,-H*.46);
  const R=rng(31),age=clamp(u/.78,0,1),cr=clamp((u-.78)/.22,0,1),ag=age*age*(3-2*age);
  put(c,hw_h2hall(),0,0);
  if(ag<.995){const L=hw_h2new();c.globalAlpha=1-ag;put(c,L,-62,58);c.save();c.translate(W,0);c.scale(-1,1);put(c,L,-62,58);c.restore();c.globalAlpha=1}
  for(const t of HW_TORCH)fire(c,t[0],t[1],t[2]*(1-age*.45),T,t[3]);
  /* the door, its runes dimming as the years pass, then the crack */
  leaf(c,490,190,150,370,-1,(1-age)*.9+.1,R);leaf(c,640,190,150,370,1,(1-age)*.9+.1,rng(32));
  if(cr>0){c.save();c.strokeStyle=`rgba(255,${120-cr*60|0},80,${cr})`;c.lineWidth=3+cr*4;c.beginPath();c.moveTo(640,190);let y=190;while(y<560){y+=20;c.lineTo(640+Math.sin(y*.3)*4*cr,y)}c.stroke();
    for(const b of[[640,260,-1],[640,400,1],[640,480,-1]]){c.beginPath();c.moveTo(b[0],b[1]);let x=b[0],yy=b[1];for(let k=0;k<5;k++){x+=b[2]*(12+k*6)*cr;yy+=(Math.sin(k*3)*14);c.lineTo(x,yy)}c.stroke()}
    glow(c,640,380,200*cr,'255,40,30',.6*cr);c.restore();for(let i=0;i<10;i++){const ph=(T*.8+i*.1)%1;c.fillStyle=`rgba(120,110,120,${(1-ph)*cr})`;ell(c,560+i*16,170+ph*400,2.5,2.5);c.fill()}}
  /* ...and the hall a hundred years on: rags, rot, dust, fallen stones, cobwebs */
  if(ag>.005){c.globalAlpha=ag;put(c,hw_h2old(),0,0);c.globalAlpha=1}
  for(let i=0;i<18;i++){const ph=(T*.05+i*.137)%1,x=200+((i*137)%880)+Math.sin(T*.4+i)*24,y=90+ph*480;c.fillStyle=`rgba(230,210,180,${.3*Math.sin(ph*Math.PI)})`;ell(c,x,y,1.6,1.6);c.fill()}
  /* the guardians of his kind, fading from the far ones to the near ones; what is left of each stays where he stood, his brazier cold */
  const order=DG.slice().sort((a,b)=>a.z-b.z),REM=[hw_h2rem(0),hw_h2rem(1)];
  for(const g of order){const gone=clamp((age-(g.i/5))*5,0,1),a=1-gone;
    const x=640+g.s*(190+g.z*290),y=560+g.z*140,s=1.4+g.z*1.9;
    if(g.s<0){const bx=640-(140+g.z*240),by=y-6;rr(c,bx-12*s/2,by-30*s/2,24*s/2,30*s/2,3);fs(c,'#2a2a34',OUT,2);if(a>.2)fire(c,bx,by-30*s/2,s*.45*a,T,g.i);const bx2=640+(140+g.z*240);rr(c,bx2-12*s/2,by-30*s/2,24*s/2,30*s/2,3);fs(c,'#2a2a34',OUT,2);if(a>.2)fire(c,bx2,by-30*s/2,s*.45*a,T,g.i+9)}
    if(gone>0){const k=s*.62;c.save();c.globalAlpha=gone;c.translate(x,y);c.scale(-g.s,1);c.drawImage(REM[(g.i+(g.s>0?1:0))%2].c,-60*k,-44*k,120*k,52*k);c.restore()}
    if(a<=0)continue;
    c.save();c.globalAlpha=a;c.translate(x,y);c.fillStyle='rgba(0,0,0,.4)';ell(c,0,2,22*s,6*s);c.fill();c.scale(-g.s*s,s);
    sil(gone>0?'#3a4060':'#2a2030',()=>ENEMY_ART.boss(c,0,0,T*.2+g.i,{tint:'#2a2030'}));c.restore();
    if(a>.3){glow(c,x-g.s*4*s,y-60*s,6*s,'255,190,90',.6*a)}
    if(gone>0&&gone<1){for(let i=0;i<6;i++){const ph=(gone+i*.1)%1;c.fillStyle=`rgba(150,170,220,${(1-ph)*.5})`;ell(c,x+(i-3)*8*s,y-ph*90*s,2*s,2*s);c.fill()}}}
  c.restore();
  const yr=Math.round(lerp(1,100,age));c.save();c.font='700 26px "Grenze Gotisch",serif';c.textAlign='left';c.fillStyle=`rgba(230,220,200,${.55*(1-cr)})`;c.fillText('Year '+yr,40,60);c.restore()}

/* 3: the door is open: first the whole King's Road rots outward from the mountain (the world map, living and dead, under a spreading
   ring of red and black smoke), then the view dives onto the road and the dead climb out of it */
const DOOR=()=>{const v=WMAP.geo.volc;return[v[0]+3,v[1]-186]};
function tcam(a){const n=NODES[2];if(a<.78){const e=ease.out(clamp(a/.6,0,1)),z=lerp(.86,.56,e),cx=lerp(1640,1200,e),cy=lerp(560,690,e);return{x:cx-W/2/z,y:cy-H/2/z,z}}const k=(a-.78)/.22,z=.56*Math.pow(8,k*k),e=ease.out(k),cx=lerp(1200,n[0],e),cy=lerp(690,n[1]-20,e);return{x:cx-W/2/z,y:cy-H/2/z,z}}
const ROT_R=a=>{const t=clamp((a-.04)/.74,0,1);return 2900*t*t*(3-2*t)};
function ring(c,R,T){const d=DOOR();c.beginPath();for(let i=0;i<=90;i++){const th=i/90*TAU,r=R*(1+.07*Math.sin(th*7+T*1.6)+.04*Math.sin(th*13-T*2.4)+.025*Math.sin(th*23+T*3));const x=d[0]+Math.cos(th)*r,y=d[1]+Math.sin(th)*r*.78;i?c.lineTo(x,y):c.moveTo(x,y)}c.closePath()}
function rot(c,a,T){WMAP.ready();const cm=tcam(a),R=ROT_R(a),d0=DEAD,view=[cm.x,cm.y,cm.x+W/cm.z,cm.y+H/cm.z],dd=DOOR();
  c.fillStyle='#0a0406';c.fillRect(0,0,W,H);c.save();c.scale(cm.z,cm.z);c.translate(-cm.x,-cm.y);
  try{DEAD=false;WMAP.draw(c,T,{base:WMAP.alt(false),view,calm:true,weather:false});
    if(R>0){c.save();ring(c,R,T);c.clip();DEAD=true;WMAP.draw(c,T,{base:WMAP.alt(true),view,calm:true,weather:false});c.restore()}}finally{DEAD=d0}
  /* the door's pillar of red */
  const bw=26+Math.sin(T*9)*5;c.fillStyle=lin(c,dd[0]-bw,0,dd[0]+bw,0,[[0,'rgba(255,40,30,0)'],[.5,'rgba(255,90,70,.85)'],[1,'rgba(255,40,30,0)']]);c.fillRect(dd[0]-bw,dd[1]-900,bw*2,900);glow(c,dd[0],dd[1],200,'255,40,30',.6);
  /* the edge: smoke, fire and a hot line, spreading */
  if(R>0&&R<2900){const s=1/cm.z;ring(c,R,T);c.lineJoin='round';for(const q of[[110,'rgba(40,2,8,.45)'],[50,'rgba(150,16,22,.45)'],[18,'rgba(255,70,50,.65)'],[4,'rgba(255,210,180,.95)']]){c.strokeStyle=q[1];c.lineWidth=q[0]*s;c.stroke()}
    for(let i=0;i<60;i++){const th=i/60*TAU+T*.05,r=R*(1+.07*Math.sin(th*7+T*1.6)+.04*Math.sin(th*13-T*2.4)),x=dd[0]+Math.cos(th)*(r+30),y=dd[1]+Math.sin(th)*(r+30)*.78,pr=(70+((i*37)%50))*s*(1+.2*Math.sin(T*2+i));
      if(x<view[0]-pr||x>view[2]+pr||y<view[1]-pr||y>view[3]+pr)continue;c.globalAlpha=.8;c.drawImage(puff('16,4,8'),x-pr,y-pr*.8,pr*2,pr*1.6);c.globalAlpha=1;if(i%3===0)glow(c,x-Math.cos(th)*40,y-Math.sin(th)*30,24*s,'255,60,30',.6)}}
  c.restore();
  if(a>.84)hw_redwash(c,clamp((a-.84)/.16,0,1)*.72)}
/* the turn from the map to the graveyard goes through red, but never all the way: both pictures show through, darker at the edges */
function hw_redwash(c,a){if(a<=0)return;c.fillStyle=rad(c,640,360,780,[[0,`rgba(120,8,12,${a*.62})`],[.6,`rgba(100,4,10,${a*.85})`],[1,`rgba(50,0,6,${Math.min(1,a*1.3)})`]]);c.fillRect(-20,-20,W+40,H+40)}
function h3(c,u,T){if(u<.5){rot(c,u/.5,T);return}graves(c,(u-.5)/.5,T);hw_redwash(c,clamp(1-(u-.5)/.08,0,1)*.72)}
/* everything that ever died on the King's Road is getting back up */
const RISERS=[];{const R=rng(77);for(let i=0;i<20;i++){const d=R();RISERS.push({x:60+R()*1160,d,y:470+d*210,s:1.2+d*1.8,t0:.08+R()*.62,type:['gnaw','brute','gnaw','skirm','shield','gnaw','torch','shaman'][i%8],f:R()<.5?1:-1})}RISERS.sort((a,b)=>a.y-b.y)}
/* a ruined chapel, side on: its nave running back to the right with buttresses and pointed windows (some lit), the roof fallen in at
   the far end, a gable with a rose window and a broken door toward us, a bell tower whose spire has snapped */
function hw_chapel(x,X,Y,s,R){x.save();x.translate(X,Y);x.scale(s,s);x.fillStyle='rgba(0,0,0,.4)';ell(x,20,2,150,10);x.fill();const st='#4a4452',rf='#2a2230';
  poly(x,[-20,0,-20,-70,150,-70,150,0]);fs(x,st,OUT,2.4);x.strokeStyle='rgba(0,0,0,.22)';x.lineWidth=1;x.beginPath();for(let y=-8;y>-70;y-=8){x.moveTo(-20,y);x.lineTo(150,y)}x.stroke();
  poly(x,[-28,-68,-6,-112,140,-112,158,-68]);fs(x,rf,OUT,2.4);x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=1.2;x.beginPath();for(let k=1;k<6;k++){const t=k/6;x.moveTo(-28+22*t,-68-44*t);x.lineTo(158-18*t,-68-44*t)}x.stroke();
  poly(x,[82,-112,96,-90,90,-74,120,-70,136,-82,140,-112]);fs(x,'#0c070a',OUT,1.8);x.strokeStyle='#3a2a24';x.lineWidth=2.6;x.beginPath();for(const rx of[94,108,122,134]){x.moveTo(rx,-112);x.lineTo(rx+10,-70)}x.stroke();
  for(const bx of[18,62,106]){poly(x,[bx-6,0,bx-6,-60,bx+1,-74,bx+8,-60,bx+8,0]);fs(x,'#3a3442',OUT,1.8)}
  for(const q of[[40,1],[84,0],[128,1]]){const wx=q[0];x.beginPath();x.moveTo(wx-8,-16);x.lineTo(wx-8,-42);x.quadraticCurveTo(wx-8,-54,wx,-58);x.quadraticCurveTo(wx+8,-54,wx+8,-42);x.lineTo(wx+8,-16);x.closePath();fs(x,q[1]?'#c8341e':'#120a10',OUT,1.8);
    line(x,wx,-56,wx,-16,OUT,1.4);line(x,wx-8,-38,wx+8,-38,OUT,1.4);if(q[1])glow(x,wx,-36,34,'255,70,40',.35)}
  poly(x,[-74,0,-74,-72,-47,-116,-20,-72,-20,0]);fs(x,'#544e5e',OUT,2.4);x.strokeStyle='rgba(0,0,0,.22)';x.lineWidth=1;x.beginPath();for(let y=-8;y>-72;y-=8){x.moveTo(-74,y);x.lineTo(-20,y)}x.stroke();
  ell(x,-47,-82,11,11);fs(x,'#b02a1c',OUT,2);x.strokeStyle=OUT;x.lineWidth=1.3;x.beginPath();for(let i=0;i<6;i++){const a=i/6*TAU;x.moveTo(-47,-82);x.lineTo(-47+Math.cos(a)*11,-82+Math.sin(a)*11)}x.stroke();glow(x,-47,-82,26,'255,70,40',.3);
  x.beginPath();x.moveTo(-58,0);x.lineTo(-58,-26);x.quadraticCurveTo(-58,-38,-47,-42);x.quadraticCurveTo(-36,-38,-36,-26);x.lineTo(-36,0);x.closePath();fs(x,'#0c070a',OUT,2);poly(x,[-58,0,-58,-24,-64,-20,-66,2]);fs(x,'#4a3424',OUT,1.4);
  rr(x,-112,-150,36,150,1);fs(x,'#4e4858',OUT,2.4);x.strokeStyle='rgba(0,0,0,.22)';x.lineWidth=1;x.beginPath();for(let y=-10;y>-150;y-=9){x.moveTo(-112,y);x.lineTo(-76,y)}x.stroke();
  x.beginPath();x.moveTo(-102,-110);x.lineTo(-102,-128);x.quadraticCurveTo(-102,-138,-94,-141);x.quadraticCurveTo(-86,-138,-86,-128);x.lineTo(-86,-110);x.closePath();fs(x,'#0c070a',OUT,1.6);x.beginPath();x.arc(-94,-118,5,Math.PI,0);x.lineTo(-89,-114);x.lineTo(-99,-114);x.closePath();fs(x,'#5a4a30',OUT,1.2);
  poly(x,[-116,-150,-100,-186,-97,-178,-92,-194,-88,-172,-72,-150]);fs(x,rf,OUT,2.2);rr(x,-116,-154,44,6,1);fs(x,'#5a5466',OUT,1.6);
  for(let i=0;i<9;i++){const bx=-120+R()*280,w=4+R()*7;rr(x,bx,-w*.7,w,w*.7,1);fs(x,'#3e3846',OUT,1.2)}x.restore()}
/* a tomb-house: steps, columns, a pediment with a skull; its door dark, or ajar with red light inside */
function hw_tombhouse(x,X,Y,s,lit){x.save();x.translate(X,Y);x.scale(s,s);x.fillStyle='rgba(0,0,0,.4)';ell(x,0,2,66,8);x.fill();
  rr(x,-58,-8,116,8,1);fs(x,'#3a3644',OUT,2);rr(x,-52,-15,104,8,1);fs(x,'#443e4e',OUT,2);rr(x,-44,-72,88,58,1);fs(x,'#4a4454',OUT,2.2);
  rr(x,-11,-58,22,44,2);fs(x,lit?'#3a0a0c':'#0c080a',OUT,2);if(lit){poly(x,[-11,-15,-1,-15,-5,-58,-11,-58]);x.fillStyle='#c8301e';x.fill();glow(x,-6,-34,34,'255,60,40',.45)}
  for(const cx of[-36,-22,22,36]){rr(x,cx-4.5,-71,9,57,2);fs(x,'#5c5668',OUT,1.6);x.fillStyle='rgba(0,0,0,.2)';x.fillRect(cx+1,-69,3,53)}
  rr(x,-50,-84,100,13,1);fs(x,'#544e60',OUT,2);poly(x,[-54,-84,0,-108,54,-84]);fs(x,'#4a4454',OUT,2.2);drawSkull(x,0,-93,.5);
  for(const ux of[-48,48]){ell(x,ux,-90,4.5,5.5);fs(x,'#5a5466',OUT,1.4);rr(x,ux-3,-86,6,3,1);fs(x,'#5a5466',OUT,1)}
  x.strokeStyle='rgba(0,0,0,.45)';x.lineWidth=1.4;x.beginPath();x.moveTo(-30,-72);x.lineTo(-26,-60);x.lineTo(-31,-48);x.moveTo(28,-84);x.lineTo(24,-74);x.stroke();x.restore()}
/* an open grave: the pit, the heap thrown out of it, the spade left in it */
function hw_pit(x,X,Y,s,f){x.save();x.translate(X,Y);x.scale(f*s,s);poly(x,[-16,-4,14,-6,18,4,-14,6]);fs(x,'#070304',OUT,1.6);x.fillStyle='rgba(255,40,30,.25)';ell(x,0,1,10,2.5);x.fill();
  x.beginPath();x.moveTo(16,4);x.quadraticCurveTo(28,-14,42,4);x.closePath();fs(x,'#3a2620',OUT,1.6);line(x,30,-6,38,-30,OUT,3.4);line(x,30,-6,38,-30,'#5a4030',1.8);poly(x,[26,-2,28,-10,34,-8,32,0]);fs(x,'#6a6a74',OUT,1.2);x.restore()}
/* a churchyard under a rising blood moon: a ruined chapel, tomb-houses, rows of graves inside an iron fence, the road out through its gate */
const HW_H3LAMP=[[640,424],[566,428],[714,428]];   /* the gate's lanterns (live light) */
const hw_h3sky=()=>layer('hw_h3sky',W,H,x=>{const R=rng(8);x.fillStyle=vg(x,0,H,[[0,'#08030a'],[.5,'#1e0812'],[.7,'#4a0c12'],[1,'#120608']]);x.fillRect(0,0,W,H);
  for(let i=0;i<150;i++){x.fillStyle=`rgba(255,230,230,${R()*.6})`;ell(x,R()*W,Math.pow(R(),1.4)*360,.9,.9);x.fill()}
  for(let i=0;i<7;i++)cloud(x,R()*W,60+R()*170,240+R()*260,18+R()*14,R,'#12060c','#3a0e14',null)});
const hw_h3far=()=>layer('hw_h3far',W,H,x=>{const R=rng(2),K_=STORY_ART.kit;
  range(x,0,W,440,[[200,80,200],[640,150,220],[1050,90,200]],['#1e0e16','#2a1218','rgba(0,0,0,.35)','rgba(0,0,0,.2)'],0,'90,14,18',R);x.fillStyle='#ff4a3a';x.beginPath();x.moveTo(632,292);x.lineTo(648,292);x.lineTo(644,340);x.lineTo(636,340);x.closePath();x.fill();
  /* the far country: low hills, a dead village on the left, a dead orchard on the right, the road running off past its toll houses */
  const f=wave(5,4);hills(x,0,W,462,14,f,'#22101a','#1a0c12');
  for(let i=0;i<9;i++){const X=150+i*34+R()*12,Y=458-14*f(X)+6+R()*8;hw_ruin(x,X,Y,.3+R()*.12,R,{lit:.35})}
  for(let r=0;r<4;r++)for(let X=790+r*8;X<1260;X+=20+r*5){const Y=446+r*8-10*f(X)+R()*3;deadTree(x,X+R()*6,Y,.1+r*.035,r<2?'#1c0a10':'#140608',rng((X*3+r)|0))}
  const rd=K_.road([[640,492,40],[608,476,24],[630,462,14],[670,453,9],[702,447,6],[676,441,3.5],[642,437,2]]);K_.paintRoad(x,rd,'#3e2c28','#1e1216','rgba(20,10,8,.35)');
  hw_ruin(x,585,470,.42,R,{lit:1,w:46});hw_ruin(x,724,450,.3,R,{lit:1,w:44,flip:true});
  line(x,612,472,612,458,OUT,2.6);line(x,612,458,632,446,OUT,3.4);line(x,612,458,632,446,'#a8a090',1.6);line(x,620,453,624,451,'#8a1a14',2.2);
  x.save();x.translate(760,452);x.scale(.5,.5);DDEC.cage(x);x.restore();
  x.fillStyle=vg(x,420,486,[[0,'rgba(90,14,18,0)'],[.6,'rgba(90,14,18,.3)'],[1,'rgba(40,8,12,.5)']]);x.fillRect(0,420,W,66)});
const hw_h3mid=()=>layer('hw_h3mid',W,450,x=>{x.translate(0,-270);const R=rng(77);
  /* the churchyard's ground and the road through it */
  x.beginPath();x.moveTo(0,H);x.lineTo(0,484);for(let X=0;X<=W;X+=10)x.lineTo(X,480+Math.sin(X*.01)*4+Math.sin(X*.037)*2);x.lineTo(W,H);x.closePath();x.fillStyle=vg(x,476,H,[[0,'#21101a'],[1,'#0e070a']]);x.fill();
  x.beginPath();x.moveTo(612,486);x.lineTo(668,486);x.lineTo(1000,H);x.lineTo(280,H);x.closePath();x.fillStyle=vg(x,486,H,[[0,'#3a2a26'],[1,'#5a4236']]);x.fill();x.strokeStyle='rgba(0,0,0,.4)';x.lineWidth=2;x.stroke();
  for(let i=0;i<60;i++){const t=R(),y=490+t*t*230,w=28+t*t*330;x.fillStyle=R()<.5?'rgba(20,10,8,.4)':'rgba(150,110,90,.25)';ell(x,640+(R()-.5)*w*1.8,y,1.5+t*4,1+t*2);x.fill()}
  for(let i=0;i<8;i++){const X=R()*W,Y=500+R()*210;x.fillStyle='rgba(110,8,12,.45)';ell(x,X,Y,20+R()*30,5+R()*5);x.fill()}
  /* the iron fence round it, broken in places, and the gate over the road with its lanterns */
  hw_fence(x,-10,494,572,490,15,30,R,true);hw_fence(x,708,490,1290,496,15,30,R,true);
  for(const q of[[572,1],[708,-1]]){rr(x,q[0]-12,436,24,58,2);fs(x,'#4a4454',OUT,2.2);rr(x,q[0]-15,430,30,9,2);fs(x,'#5a5466',OUT,2);drawSkull(x,q[0],424,.7);x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=1;x.beginPath();for(let y=446;y<494;y+=9){x.moveTo(q[0]-12,y);x.lineTo(q[0]+12,y)}x.stroke()}
  x.beginPath();x.moveTo(578,436);x.quadraticCurveTo(640,378,702,436);x.strokeStyle=OUT;x.lineWidth=7;x.stroke();x.strokeStyle='#2c2a32';x.lineWidth=3.6;x.stroke();
  x.beginPath();x.moveTo(586,444);x.quadraticCurveTo(640,396,694,444);x.strokeStyle=OUT;x.lineWidth=5;x.stroke();x.strokeStyle='#2c2a32';x.lineWidth=2.4;x.stroke();
  for(let i=1;i<8;i++){const t=i/8,ax=(1-t)*(1-t)*578+2*(1-t)*t*640+t*t*702,ay=(1-t)*(1-t)*436+2*(1-t)*t*378+t*t*436,bx=(1-t)*(1-t)*586+2*(1-t)*t*640+t*t*694,by=(1-t)*(1-t)*444+2*(1-t)*t*396+t*t*444;line(x,ax,ay,bx,by,'#2c2a32',2)}
  line(x,640,407,640,416,'#5a5a64',1.4);rr(x,634,416,12,15,2);fs(x,'#ff6a40',OUT,1.6);for(const lx of[566,714]){rr(x,lx-5,428,10,8,2);fs(x,'#ff6a40',OUT,1.4)}
  /* the chapel, the tomb-houses, a few dead trees */
  deadTree(x,430,505,.85,'#120608',rng(81));deadTree(x,812,500,.95,'#120608',rng(82));deadTree(x,1252,505,.7,'#120608',rng(83));
  hw_chapel(x,214,520,1,R);hw_tombhouse(x,1006,508,.82,1);hw_tombhouse(x,1162,534,1.05,0);
  x.save();x.translate(890,512);x.scale(1.2,1.2);DDEC.cage(x);x.restore();
  /* graves, rows on rows of them, and the ones already open */
  const G=[];for(let i=0;i<150;i++){const d=R(),y=498+d*d*226,xx=R()*W,s=.45+d*d*1.55,hw=Math.abs(xx-640);if(hw<52+d*d*330)continue;
    if(xx>80&&xx<350&&y<532)continue;if(xx>920&&xx<1230&&y<548)continue;G.push([xx,y,s,(R()*7)|0,(R()-.5)*.42])}G.sort((a,b)=>a[1]-b[1]);
  for(const q of G){if(q[3]<3)tomb(x,q[0],q[1],q[2],q[3],q[4]);else if(q[3]===3){x.save();x.translate(q[0],q[1]);x.scale(q[2]*.9,q[2]*.9);DDEC.grave(x);x.restore()}
    else if(q[3]===4){x.save();x.translate(q[0],q[1]);x.scale(q[2]*.9,q[2]*.9);DDEC.cross(x);x.restore()}else if(q[3]===5)hw_pit(x,q[0],q[1],q[2]*.9,q[4]<0?-1:1);else tomb(x,q[0],q[1],q[2]*1.15,0,q[4]*.5)}
  x.save();x.translate(170,560);x.rotate(-.3);x.strokeStyle='#2a1a14';x.lineWidth=6;x.beginPath();x.moveTo(0,0);x.lineTo(0,-110);x.stroke();x.fillStyle='#5a0c10';x.beginPath();x.moveTo(3,-108);x.lineTo(60,-96);x.lineTo(44,-78);x.lineTo(62,-62);x.lineTo(3,-66);x.closePath();x.fill();x.restore()});
const hw_h3fg=()=>layer('hw_h3fg',W,330,x=>{x.translate(0,-390);const R=rng(5);deadTree(x,1150,720,2.4,'#060204',R);
  x.strokeStyle='#060204';x.lineWidth=7;for(let i=0;i<6;i++){const X=20+i*46;x.beginPath();x.moveTo(X,H+10);x.lineTo(X+(i%2?4:-3),H-100-(i%3)*14);x.stroke()}x.lineWidth=5;x.beginPath();x.moveTo(0,H-70);x.lineTo(260,H-50);x.moveTo(0,H-30);x.lineTo(270,H-20);x.stroke();
  tomb(x,350,742,2.6,0,-.16);tomb(x,930,746,2.2,1,.12);x.save();x.translate(470,736);x.scale(1.7,1.7);DDEC.skulls(x);x.restore();hw_lamp(x,1046,736,2.1,true);
  x.fillStyle='#060204';for(let i=0;i<70;i++){const X=R()*W,l=8+R()*18,a=(R()-.4)*.7;x.strokeStyle='#060204';x.lineWidth=2;x.beginPath();x.moveTo(X,H+2);x.quadraticCurveTo(X+Math.sin(a)*l*.3,H-l*.6,X+Math.sin(a)*l,H-l);x.stroke()}});
function graves(c,u,T){const my=lerp(560,250,ease.out(clamp(u*1.25,0,1)));
  put(c,hw_h3sky(),0,0);
  moonDisc(c,880,my,150,T,1);
  for(let i=0;i<5;i++){const x=((i*330+T*14)%(W+600))-300,y=my-80+i*50;c.globalAlpha=.75;c.drawImage(puff('20,6,12'),x-200,y-40,400,80)}c.globalAlpha=1;
  /* the open mountain far off, its beam */
  c.fillStyle=lin(c,620,0,660,0,[[0,'rgba(255,40,30,0)'],[.5,'rgba(255,70,50,.7)'],[1,'rgba(255,40,30,0)']]);c.fillRect(610,0,60,420);
  put(c,hw_h3far(),0,0);
  for(let i=0;i<4;i++){const x=((i*420+T*9)%(W+700))-350;c.globalAlpha=.4;c.drawImage(puff('70,14,20'),x-260,452-30,520,60)}c.globalAlpha=1;
  put(c,hw_h3mid(),0,270);
  for(const q of HW_H3LAMP)glow(c,q[0],q[1],16+2*Math.sin(T*7+q[0]),'255,110,60',.7);
  /* the ground splits and they climb out */
  for(const r of RISERS){const p=clamp((u-r.t0)/.3,0,1);if(p<=0)continue;const crack=Math.min(1,p*4);
    glow(c,r.x,r.y,30*r.s*crack,'255,40,30',.45*crack);c.fillStyle='#050203';ell(c,r.x,r.y,18*r.s*crack,5*r.s*crack);c.fill();
    if(p<.35)hand(c,r.x+6*r.s,r.y,r.s*.9,T*6+r.x,ROT);
    const rise=ease.out(clamp((p-.2)/.8,0,1));if(rise<=0)continue;
    c.save();c.beginPath();c.rect(r.x-90*r.s,r.y-200*r.s,180*r.s,200*r.s+2);c.clip();c.translate(r.x,r.y+(1-rise)*60*r.s);c.rotate((1-rise)*.4*r.f);c.scale(r.s*r.f,r.s);
    asDead(()=>ZOMBIE_ART[r.type](c,rise>=1?T*3+r.x:0,0,T+r.x));c.restore();
    if(rise<1){for(let i=0;i<4;i++){const ph=(rise*2+i*.25)%1;c.fillStyle=`rgba(60,40,30,${1-ph})`;ell(c,r.x+(i-1.5)*10*r.s,r.y-ph*30*r.s,2.5*r.s,2.5*r.s);c.fill()}}}
  /* mist along the graves, and wisps of the dead going up */
  for(let i=0;i<5;i++){const x=((i*360-T*12)%(W+700)+W+700)%(W+700)-350,y=600+(i%3)*40;c.globalAlpha=.22;c.drawImage(puff('80,30,40'),x-300,y-40,600,80)}c.globalAlpha=1;
  for(let i=0;i<14;i++){const ph=(T*.12+i*.071)%1,x=80+(i*89)%1120+Math.sin(T+i)*20,y=700-ph*520;glow(c,x,y,18,'150,255,170',.35*(1-ph)*Math.min(1,ph*5))}
  /* the near graves, the lantern, the dead tree with its crows */
  put(c,hw_h3fg(),0,390);glow(c,1071,659,22+3*Math.sin(T*6),'255,110,60',.7);
  crows(c,T,6,1150,420,120,1.2)}

/* 4: the towers still stand, and the road has no end: pull back from the bone towers to the whole road under a blood moon */
const hw_r4=t=>[640+Math.sin(t*9)*lerp(260,10,t),lerp(H+20,232,Math.pow(t,.7)),lerp(170,3,Math.pow(t,.6))];   /* the road at t (0 here .. 1 the horizon): x, y, half its width */
const hw_onRoad=(X,Y,r)=>{for(let t=0;t<=1;t+=.004){const p=hw_r4(t);if(Math.abs(p[1]-Y+r*.4)<r*.6+3&&Math.abs(p[0]-X)<p[2]+r)return true}return false};
const HW_LAMP4=[];for(let i=0;i<16;i++){const p=hw_r4((i+.5)/16),s=.18+p[2]/170*.9;HW_LAMP4.push([p[0]+p[2]+6,p[1]-8*p[2]/170-4,s,6+p[2]*.12])}   /* the road's lanterns: cage x, y, post size, glow */
const HW_PITS=[[318,672],[536,694],[748,676],[968,694]];
/* draw f into a scratch canvas and lay it down as one colour (a far silhouette of something with its own colours) */
function hw_flat(x,X,Y,w,h,s,col,f){const k=s*K*1.2,cv=document.createElement('canvas');cv.width=Math.ceil(w*k);cv.height=Math.ceil(h*k);const q=cv.getContext('2d');q.scale(k,k);q.translate(w/2,h);q.lineJoin='round';q.lineCap='round';f(q);
  q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-atop';q.fillStyle=col;q.fillRect(0,0,cv.width,cv.height);x.drawImage(cv,X-w/2*s,Y-h*s,w*s,h*s)}
const hw_h4sky=()=>layer('hw_h4sky',W,H,x=>{const R=rng(6);x.fillStyle=vg(x,0,H,[[0,'#06020a'],[.45,'#1e0814'],[.62,'#5a1418'],[.7,'#2a0a10'],[1,'#0a0406']]);x.fillRect(0,0,W,H);
  for(let i=0;i<140;i++){x.fillStyle=`rgba(255,230,230,${R()*.5})`;ell(x,R()*W,Math.pow(R(),1.3)*280,.8,.8);x.fill()}
  for(let i=0;i<5;i++)cloud(x,R()*W,40+R()*90,300+R()*300,22+R()*14,R,'#0c0408','#2c0a12',null);
  for(let i=0;i<8;i++)cloud(x,R()*W,150+R()*120,200+R()*260,22+R()*20,R,'#160810','#561418','rgba(0,0,0,.3)')});
const hw_h4land=()=>layer('hw_h4land',W,H,x=>{const R=rng(14);
  range(x,0,W,300,[[120,90,190],[400,60,150],[640,120,170],[880,70,160],[1150,100,200]],['#24101a','#30141c','rgba(0,0,0,.35)','rgba(0,0,0,.2)'],0,'90,16,20',R);
  x.fillStyle='#ff5a40';x.beginPath();x.moveTo(634,186);x.lineTo(646,186);x.lineTo(643,222);x.lineTo(637,222);x.closePath();x.fill();
  hills(x,0,W,330,18,wave(330,4),'#1e0e14','#1e0e14');
  /* the King's castle, dead, black on its far hill */
  hw_flat(x,1062,338,330,330,.5,'#14070c',q=>asDead(()=>castle(q,0,-10,1,0,false)));for(const q of[[1046,298],[1074,306],[1030,318],[1094,320],[1062,262]]){x.fillStyle='#ff4a34';x.fillRect(q[0],q[1],2.4,3.2)}glow(x,1062,300,50,'255,60,40',.25);
  hills(x,0,W,380,26,wave(380,4),'#180b10','#180b10');
  /* towns on the far hills */
  for(let i=0;i<26;i++){const X=R()<.5?90+R()*380:830+R()*360,Y=388+R()*40,s=.2+(Y-388)/40*.12;if(hw_onRoad(X,Y,40*s))continue;hw_ruin(x,X,Y,s,R,{lit:.3})}
  hills(x,0,W,440,30,wave(440,4),'#120809','#120809');
  /* the road: an S that never reaches anywhere */
  const P=[];for(let i=0;i<=60;i++)P.push(hw_r4(i/60));
  x.beginPath();P.forEach((p,i)=>i?x.lineTo(p[0]-p[2],p[1]):x.moveTo(p[0]-p[2],p[1]));for(let i=P.length-1;i>=0;i--)x.lineTo(P[i][0]+P[i][2],P[i][1]);x.closePath();x.fillStyle=vg(x,230,H,[[0,'#3a2a2a'],[1,'#6a5040']]);x.fill();
  x.strokeStyle='rgba(0,0,0,.4)';x.lineWidth=1.6;for(const k of[-1,1]){x.beginPath();P.forEach((p,i)=>i?x.lineTo(p[0]+k*p[2],p[1]):x.moveTo(p[0]+k*p[2],p[1]));x.stroke()}
  x.strokeStyle='rgba(110,8,12,.5)';x.lineWidth=2;x.setLineDash([4,14]);x.beginPath();P.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke();x.setLineDash([]);
  for(let i=0;i<120;i++){const t=R(),p=hw_r4(t);x.fillStyle=R()<.5?'rgba(20,10,8,.35)':'rgba(150,110,90,.25)';ell(x,p[0]+(R()-.5)*p[2]*1.6,p[1],.6+p[2]*.03,.4+p[2]*.015);x.fill()}
  /* the dead town along the road: houses, the road's tombs, its lanterns, gibbets, and the ghosts gathered in its streets */
  const I=[];for(let i=4;i<58;i+=3){const p=P[i];for(const s of[-1,1])I.push([p[1],0,p[0]+s*(p[2]+12*p[2]/170+4),.25+p[2]/170*1.2,(i+s)%3,(R()-.5)*.3])}
  for(let i=0;i<90;i++){const t=.22+R()*.6,p=hw_r4(t),side=R()<.5?-1:1,sc=.2+p[2]/170*1.05,X=p[0]+side*(p[2]+(24+R()*90)*sc),Y=p[1]+(R()-.5)*8;if(Y>554||hw_onRoad(X,Y,36*sc))continue;I.push([Y,1,X,sc,side])}
  for(const q of HW_LAMP4)if(q[1]+37.5*q[2]<556)I.push([q[1]+37.5*q[2],2,q[0]-12*q[2],q[2]]);
  for(const t of[.33,.47,.62,.76]){const p=hw_r4(t),s=.3+p[2]/170*1.4,side=t===.47||t===.76?1:-1;I.push([p[1],3,p[0]+side*(p[2]+16*s),s,side])}
  for(const q of[[.36,-1],[.55,1]]){const p=hw_r4(q[0]),s=.2+p[2]/170*1.05;for(let k=0;k<9;k++){const X=p[0]+q[1]*(p[2]+(30+(k%3)*18)*s*1.4),Y=p[1]-4+Math.floor(k/3)*5*s*2;I.push([Y,4,X,s*1.1,k])}}
  I.sort((a,b)=>a[0]-b[0]);
  for(const it of I){if(it[1]===0)tomb(x,it[2],it[0],it[3],it[4],it[5]);else if(it[1]===1)hw_ruin(x,it[2],it[0],it[3],R,{lit:.4,flip:it[4]<0});else if(it[1]===2)hw_lamp(x,it[2],it[0],it[3],true);
    else if(it[1]===3){x.save();x.translate(it[2],it[0]);x.scale(it[3]*it[4],it[3]);DDEC.cage(x);x.restore()}
    else{x.save();x.globalAlpha=.34;x.globalCompositeOperation='lighter';hw_fig(x,['DT:levy:~','DT:arms:~','DT:knight:~','DT:ranger:~'][it[4]%4],it[2],it[0],it[3],0,it[4]*.3,it[4]%2>0);x.restore()}}
  x.fillStyle=vg(x,300,520,[[0,'rgba(80,10,16,0)'],[.5,'rgba(80,10,16,.25)'],[1,'rgba(80,10,16,0)']]);x.fillRect(0,300,W,220);
  /* the ridge the towers stand on */
  x.beginPath();x.moveTo(0,H);x.lineTo(0,600);x.quadraticCurveTo(320,560,640,566);x.quadraticCurveTo(960,560,W,600);x.lineTo(W,H);x.closePath();x.fillStyle=vg(x,556,H,[[0,'#24141a'],[1,'#0c0608']]);x.fill();x.strokeStyle=OUT;x.lineWidth=3;x.stroke()});
/* on the ridge: walls of bones between the towers, gibbets, the near lanterns, the pits the dead come up from */
const hw_h4near=()=>layer('hw_h4near',W,240,x=>{x.translate(0,-480);const R=rng(15);
  const wall=(X0,X1,Y,h)=>{x.fillStyle='rgba(0,0,0,.4)';ell(x,(X0+X1)/2,Y+2,(X1-X0)/2+6,6);x.fill();
    for(let X=X0+6;X<X1;X+=16+R()*8){poly(x,[X-3,Y-h+1,X+(R()-.5)*4,Y-h-8-R()*10,X+3,Y-h+1]);fs(x,BONE2,OUT,1.3)}
    rr(x,X0,Y-h,X1-X0,h,3);fs(x,'#2e262c',OUT,2.4);x.save();rr(x,X0,Y-h,X1-X0,h,3);x.clip();
    for(let r=0;r<3;r++)for(let X=X0+5+(r%2)*5;X<X1;X+=10){if(R()<.45)drawSkull(x,X,Y-5-r*(h/3),.48);else{line(x,X-4,Y-4-r*(h/3),X+4,Y-6-r*(h/3),OUT,4);line(x,X-4,Y-4-r*(h/3),X+4,Y-6-r*(h/3),BONE2,2.2)}}
    x.fillStyle=vg(x,Y-h,Y,[[0,'rgba(40,8,14,.25)'],[1,'rgba(30,6,10,.6)']]);x.fillRect(X0,Y-h,X1-X0,h);x.restore()};
  for(const q of[[-10,150],[262,360],[480,582],[700,802],[918,1020],[1140,1290]]){const Y=598+Math.abs((q[0]+q[1])/2-640)*.03;wall(q[0],q[1],Y,28)}
  for(const q of[[410,598,1.5,1],[1030,600,1.6,-1]]){x.save();x.translate(q[0],q[1]);x.scale(q[2]*q[3],q[2]);DDEC.cage(x);x.restore()}
  for(const q of[[156,604],[1124,604]]){x.save();x.translate(q[0],q[1]);x.scale(1.4,1.4);DDEC.heads(x);x.restore()}
  for(const q of HW_LAMP4)if(q[1]+37.5*q[2]>=556)hw_lamp(x,q[0]-12*q[2],q[1]+37.5*q[2],q[2],true);
  for(const p of HW_PITS){x.fillStyle='rgba(0,0,0,.45)';ell(x,p[0],p[1]+3,58,15);x.fill();x.beginPath();x.ellipse(p[0],p[1],48,13,0,0,TAU);fs(x,'#3a2422',OUT,2.4);x.beginPath();x.ellipse(p[0],p[1]+1,40,10,0,0,TAU);x.fillStyle='#070203';x.fill();
    x.fillStyle=rad(x,p[0],p[1]+2,40,[[0,'rgba(200,30,20,.55)'],[1,'rgba(200,30,20,0)']]);ell(x,p[0],p[1]+1,40,10);x.fill();
    for(let i=0;i<7;i++){const a=R()*TAU;hw_bones(x,p[0]+Math.cos(a)*50,p[1]+Math.sin(a)*14+4,.55,R)}x.save();x.translate(p[0]+(R()<.5?-58:58),p[1]+6);x.scale(1.2,1.2);DDEC.spikes(x);x.restore()}});
function h4(c,u,T){const z=lerp(1.75,1,ease.out(u)),fx_=640,fy=560;hw_setCap();c.save();c.translate(fx_,fy);c.scale(z,z);c.translate(-fx_,-fy+lerp(-40,0,u));
  put(c,hw_h4sky(),0,0);
  moonDisc(c,260,150,90,T,1);
  for(let i=0;i<4;i++){const x=((i*400+T*11)%(W+700))-350,y=120+i*38;c.globalAlpha=.55;c.drawImage(puff('22,6,12'),x-220,y-30,440,60)}c.globalAlpha=1;
  put(c,hw_h4land(),0,0);
  /* lanterns along the road, and the dead walking it with the ghosts of the King's men */
  for(let i=0;i<16;i++){const q=HW_LAMP4[i];glow(c,q[0],q[1],q[3],'255,60,40',.7+.3*Math.sin(T*3+i))}
  for(let i=0;i<14;i++){const t=((i/14)+T*.012)%1,p=hw_r4(t),s=lerp(1.3,.08,Math.pow(t,.6));if(t<.18)continue;hw_fig(c,'D:'+['gnaw','brute','skirm','shield','torch','gnaw','shaman'][i%7],p[0]+(i%2?1:-1)*s*20,p[1],s,T*3+i,0,true)}
  c.globalCompositeOperation='lighter';for(let i=0;i<12;i++){const t=((i/12)+.04+T*.009)%1,p=hw_r4(t),s=lerp(1.3,.08,Math.pow(t,.6));if(t<.2)continue;c.globalAlpha=.4*Math.min(1,(t-.2)*8)*(.8+.2*Math.sin(T*2+i));hw_fig(c,['DT:levy:~','DT:arms:~','DT:knight:~','DT:ranger:~'][i%4],p[0]+(i%2?-1:1)*s*34,p[1],s,T*2.2+i,0,true)}c.globalCompositeOperation='source-over';c.globalAlpha=1;
  put(c,hw_h4near(),0,480);
  for(let i=0;i<HW_PITS.length;i++){const p=HW_PITS[i];glow(c,p[0],p[1],46,'255,40,30',.28+.1*Math.sin(T*2.3+i));for(const k of[-1,1])hand(c,p[0]+k*16+i*3,p[1]+4,1.15,T*3+i*2+k,ROT)}
  /* the five towers, bone and worse */
  ORDER.forEach((k,i)=>{const x=200+i*220,y=590+Math.abs(i-2)*10;c.save();c.translate(x,y);c.fillStyle='rgba(0,0,0,.45)';ell(c,0,4,64,14);c.fill();c.scale(2.05,2.05);asDead(()=>drawTower(c,k,3,{t:T+i,fire:0,aim:-.5,tilt:.25,br:'a'}));c.restore()});
  crows(c,T,7,640,330,260,1);c.restore()}

/* =============== THE DAWN =============== */
/* Still things are painted once into layers (dw_ names); the dead at the mountain's foot and the old keepers' ghosts are stamped from small
   cached pictures (dw_stamp); only living things are drawn each frame. */
/* ---------- the dawn's helpers ---------- */
/* a figure stamped from a small cached picture: one per id, frame and pixel scale (scales rounded to steps of about 15%) */
const DW_SPR={};let dw_sprN=0;
function dw_stamp(c,id,fr,draw,s,flip,box){const m=c.getTransform(),px=Math.hypot(m.a,m.b)*s,q=Math.pow(2,Math.round(Math.log2(Math.max(.1,px))*5)/5),key=id+'|'+fr+'|'+q.toFixed(3);
  let S=DW_SPR[key];if(!S){if(dw_sprN>300){for(const k in DW_SPR)delete DW_SPR[k];dw_sprN=0}const B=box||[-34,-66,82,74],cv=document.createElement('canvas');cv.width=Math.max(1,Math.ceil(B[2]*q));cv.height=Math.max(1,Math.ceil(B[3]*q));
    const x=cv.getContext('2d');x.setTransform(q,0,0,q,-B[0]*q,-B[1]*q);x.lineJoin='round';x.lineCap='round';const d0=DEAD,r0=REMAP,n0=NOGLOW;try{draw(x,fr)}finally{DEAD=d0;REMAP=r0;NOGLOW=n0}S=DW_SPR[key]={cv,B};dw_sprN++}
  c.save();c.scale(flip?-s:s,s);c.drawImage(S.cv,S.B[0],S.B[1],S.B[2],S.B[3]);c.restore()}
/* the dead (an idle loop of 8 pictures) and the ghosts of the old keepers (6) */
const DW_ZP=TAU/3;
function dw_dead(c,type,s,flip,t){const fr=Math.floor((((t%DW_ZP)+DW_ZP)%DW_ZP)/DW_ZP*8)%8;dw_stamp(c,'z'+type,fr,(x,f)=>{DEAD=true;ZOMBIE_ART[type](x,0,0,f/8*DW_ZP)},s,flip)}
function dw_ghost(c,s,flip,t){const fr=Math.floor((((t%TAU)+TAU)%TAU)/TAU*6)%6;dw_stamp(c,'gk',fr,(x,f)=>{REMAP=()=>'#8aa0d8';x.globalAlpha=.42;ENEMY_ART.boss(x,0,0,f/6*TAU,{tint:'#8aa0d8'})},s,flip,[-40,-102,102,108])}
/* folk of the valley (after the city story's travellers): origin = feet, facing right, about 30 tall; pose 1 points up and ahead, 2 waves */
const DW_FOLK=[{body:'#7a5a3a',hood:'#a4783e',skin:'#ecb98f',load:'sack'},{body:'#b04a3a',hood:'#f0e2c0',skin:'#ecb98f',load:'basket'},{body:'#5a6a8a',hood:'#3e4a66',skin:'#e0a880',load:'staff'},
  {body:'#2f5fb8',hood:'#c0c8d4',skin:'#ecb98f',load:'spear'},{body:'#6a7a3a',hood:'#4a5a2a',skin:'#d89a70',load:'pack'},{body:'#8a4a8a',hood:'#e8c048',skin:'#ecb98f',load:'none'},
  {body:'#c07a3a',hood:'#f4ead2',skin:'#e8b088',load:'none'},{body:'#3a6a5a',hood:'#9a4a3a',skin:'#d89a70',load:'basket'}];
function dw_folk(c,kind,a,t,pose){const F=DW_FOLK[kind%DW_FOLK.length],sw=pose?0:Math.sin(a),bob=pose?0:Math.abs(Math.cos(a))*1.2;
  line(c,-2,-10,-2-sw*4,0,OUT,4.6);line(c,2,-10,2+sw*4,0,OUT,4.6);line(c,-2,-10,-2-sw*4,-1,'#5a4030',2.6);line(c,2,-10,2+sw*4,-1,'#4a3424',2.6);
  c.save();c.translate(0,-bob);
  if(F.load==='pack'){rr(c,-11,-26,8,12,2);fs(c,'#8a6a3a',OUT,1.6)}
  c.beginPath();c.moveTo(-6,-22);c.quadraticCurveTo(0,-25,6,-22);c.lineTo(7,-8);c.quadraticCurveTo(0,-6,-7,-8);c.closePath();fs(c,F.body,OUT,1.8);c.fillStyle='rgba(0,0,0,.15)';c.fillRect(2,-22,5,14);
  if(pose===1){line(c,4,-20,13,-33,OUT,3.6);line(c,4,-20,13,-33,F.body,2);c.fillStyle=F.skin;ell(c,13.5,-34,1.8,1.8);c.fill()}
  else if(pose===2){const w=Math.sin(t*9)*3;line(c,4,-20,9+w,-35,OUT,3.6);line(c,4,-20,9+w,-35,F.body,2);c.fillStyle=F.skin;ell(c,9+w,-36,2,2);c.fill()}
  else{line(c,4,-20,6+sw*2,-12,OUT,3.6);line(c,4,-20,6+sw*2,-12,F.body,2)}
  c.beginPath();c.arc(0,-27,5,0,TAU);fs(c,F.skin,OUT,1.6);c.fillStyle=OUT;ell(c,2.6,pose===1?-28.5:-27.5,.8,1);c.fill();
  if(kind%DW_FOLK.length===3){c.beginPath();c.arc(0,-29,5.4,Math.PI,0);fs(c,'#c0c8d4',OUT,1.4)}else{c.beginPath();c.arc(-.5,-28.5,5.6,Math.PI*1.05,-.1);c.quadraticCurveTo(-3,-26,-6,-23);c.closePath();fs(c,F.hood,OUT,1.4)}
  if(F.load==='sack'){c.beginPath();c.ellipse(-4,-25,6,4.5,-.4,0,TAU);fs(c,'#e9d7a6',OUT,1.6)}
  else if(F.load==='basket'&&!pose){c.beginPath();c.moveTo(-1,-34);c.lineTo(9,-34);c.lineTo(8,-29);c.lineTo(0,-29);c.closePath();fs(c,'#c49a5a',OUT,1.4);c.fillStyle='#e85a4a';ell(c,3,-35,1.6,1.4);c.fill();ell(c,6,-35,1.6,1.4);c.fill()}
  else if(F.load==='staff'){line(c,-8,-30,-9,0,OUT,3);line(c,-8,-30,-9,0,'#7a5432',1.6)}
  else if(F.load==='spear'){line(c,-8,-44,-8,0,OUT,3);line(c,-8,-44,-8,0,'#7a5432',1.6);poly(c,[-9.6,-44,-8,-50,-6.4,-44]);fs(c,'#d8dde6',OUT,1)}
  c.restore()}
/* a walker or a stander (few enough to draw as they are) */
function dw_walker(c,kind,a,s,flip){c.save();c.scale(flip?-s:s,s);dw_folk(c,kind,a,0,0);c.restore()}
function dw_stander(c,kind,pose,t,s,flip){c.save();c.scale(flip?-s:s,s);dw_folk(c,kind,0,t,pose);c.restore()}
/* many small glows at once: one cached soft dot per colour, added with 'lighter' (a gradient a glow is slow when there are dozens) */
const DW_GL={};function dw_glowDot(rgb){let p=DW_GL[rgb];if(!p){p=DW_GL[rgb]=document.createElement('canvas');p.width=p.height=64;const x=p.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,`rgba(${rgb},1)`);g.addColorStop(1,`rgba(${rgb},0)`);x.fillStyle=g;x.fillRect(0,0,64,64)}return p}
function dw_glows(c,rgb,list){if(NOGLOW)return;const p=dw_glowDot(rgb);c.save();c.globalCompositeOperation='lighter';for(const q of list){if(q[3]<=0)continue;c.globalAlpha=Math.min(1,q[3]);c.drawImage(p,q[0]-q[2],q[1]-q[2],q[2]*2,q[2]*2)}c.restore()}
/* stone: any colour turned to its lightness on a stone ramp (base rgb, gain rgb) */
const dw_stoneF=(b,g)=>col=>{if(typeof col!=='string')return col;let r=0,gg=0,bb=0,a=1;if(col[0]==='#'){const h=col.length===4?col.slice(1).split('').map(v=>v+v).join(''):col.slice(1,7);r=parseInt(h.slice(0,2),16);gg=parseInt(h.slice(2,4),16);bb=parseInt(h.slice(4,6),16)}
  else{const m=col.match(/[\d.]+/g);if(!m)return col;r=+m[0];gg=+m[1];bb=+m[2];a=m[3]!==undefined?+m[3]:1}const k=Math.pow(clamp((.3*r+.59*gg+.11*bb)/255,0,1),.8);
  return`rgba(${Math.round(b[0]+k*g[0])},${Math.round(b[1]+k*g[1])},${Math.round(b[2]+k*g[2])},${a})`};
/* a statue cut from a sprite, painted into x: feet at X,Y, scale s; lit by a light at L.x,L.y (rgb L.warm), shadowed on the far side */
let dw_scr=null;
function dw_statue(x,X,Y,s,flip,box,draw,stone,L){const m=x.getTransform(),px=Math.hypot(m.a,m.b)*s,w=Math.ceil(box[2]*px),h=Math.ceil(box[3]*px);if(w<2||h<2)return;
  if(!dw_scr||dw_scr.width<w||dw_scr.height<h){dw_scr=document.createElement('canvas');dw_scr.width=Math.max(w,64);dw_scr.height=Math.max(h,64)}
  const q=dw_scr.getContext('2d');q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-over';q.globalAlpha=1;q.clearRect(0,0,dw_scr.width,dw_scr.height);
  q.setTransform(flip?-px:px,0,0,px,flip?(box[0]+box[2])*px:-box[0]*px,-box[1]*px);q.lineJoin='round';q.lineCap='round';
  const n0=NOGLOW,r0=REMAP,d0=DEAD;NOGLOW=true;REMAP=stone;try{draw(q)}finally{NOGLOW=n0;REMAP=r0;DEAD=d0}
  q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-atop';
  const left=X+(flip?-(box[0]+box[2]):box[0])*s,top=Y+box[1]*s;
  if(L){const cx=left+box[2]*s/2,cy=top+box[3]*s/2;let dx=L.x-cx,dy=L.y-cy;const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;const r=Math.max(w,h)*.5,g=q.createLinearGradient(w/2-dx*r,h/2-dy*r,w/2+dx*r,h/2+dy*r);
    g.addColorStop(0,`rgba(${L.dark},${L.da})`);g.addColorStop(.55,`rgba(${L.dark},${L.da*.3})`);g.addColorStop(1,`rgba(${L.warm},${L.wa})`);q.fillStyle=g;q.fillRect(0,0,w,h)}
  q.globalCompositeOperation='source-over';x.drawImage(dw_scr,0,0,w,h,left,top,box[2]*s,box[3]*s)}
/* a rock: an outlined lump lit from the upper left */
function dw_rock(x,X,Y,w,h,R,col,lite,dark,lw){const n=7,p=[];for(let i=0;i<n;i++){const a=Math.PI+i/(n-1)*Math.PI,r=.78+R()*.32;p.push([X+Math.cos(a)*w*r,Y+Math.sin(a)*h*r*(i===0||i===n-1?.1:1)])}
  const P=()=>{x.beginPath();x.moveTo(p[0][0],Y);for(const q of p)x.lineTo(q[0],q[1]);x.lineTo(p[n-1][0],Y);x.closePath()};
  P();x.fillStyle=col;x.fill();x.save();P();x.clip();x.fillStyle=dark;x.beginPath();x.moveTo(X+w*.1,Y);x.lineTo(X+w*.35,Y-h*1.1);x.lineTo(X+w*1.2,Y-h*1.1);x.lineTo(X+w*1.2,Y+2);x.closePath();x.fill();
  x.fillStyle=lite;x.beginPath();x.moveTo(p[1][0],p[1][1]);x.lineTo(p[2][0],p[2][1]);x.lineTo(p[3][0],p[3][1]);x.lineTo(p[3][0],p[3][1]+h*.3);x.lineTo(p[1][0]+w*.2,p[1][1]+h*.35);x.closePath();x.fill();x.restore();
  P();x.strokeStyle=OUT;x.lineWidth=lw||2;x.stroke()}
/* runes: path pieces only (so a whole row strokes at once) */
const DW_RN=[[[0,-1,0,1],[0,-1,.7,-.35],[0,-.25,.7,.4]],[[-.4,-1,-.4,1],[-.4,-1,.5,-.5],[.5,-.5,-.4,0],[-.4,0,.5,1]],[[0,-1,.6,0],[.6,0,0,1],[0,1,-.6,0],[-.6,0,0,-1]],[[0,-1,0,1],[0,-.2,-.6,-1],[0,-.2,.6,-1]],
  [[-.6,-1,.6,1],[.6,-1,-.6,1]],[[-.6,1,0,-1],[0,-1,.6,1],[-.3,.2,.3,.2]],[[0,-1,0,1],[0,-1,-.6,-.4],[0,-1,.6,-.4]],[[-.4,-1,-.4,1],[-.4,-1,.4,-.5],[.4,-.5,-.4,0],[-.4,0,.4,.5],[.4,.5,-.4,1]]];
function dw_rune(c,k,x,y,s){for(const g of DW_RN[k%DW_RN.length]){c.moveTo(x+g[0]*s,y+g[1]*s);c.lineTo(x+g[2]*s,y+g[3]*s)}}
/* a house seen from the front and a little above (after the city story's): base centre, width, wall height; o.ruin breaks it,
   o.win collects its window rectangles (for the lights at dusk) */
function dw_house(x,hx,hy,w,hh,R,o){o=o||{};const d=w*(.45+R()*.2),vx=d*.35,vy=-d*.5,rh=w*(.34+R()*.18),L=hx-w/2,Rr=hx+w/2,T=hy-hh,lw=o.lw||Math.max(.8,w*.06),ruin=o.ruin,
  walls=o.walls||(ruin?['#5e504e','#54484a','#62544e','#4a4040']:['#f6eedc','#efe2c6','#f2e6d2','#e8dccb','#f8f2e6']),
  roofs=o.roofs||(ruin?[['#4a3436','#5e4446','#2e2022'],['#3e3032','#52403e','#241a1c']]:[['#c8603a','#e88a5a','#94402a'],['#b8523a','#d8785a','#843222'],['#d27848','#f0a070','#9a4a28'],['#4a6aa8','#7a9ad0','#30487a']]),
  wc=walls[(R()*walls.length)|0],rc=roofs[(R()*roofs.length)|0],gable=R()<.45,side=o.side||(ruin?'#4e4442':'#c9bfae'),side2=ruin?'#5a4e4c':'#d8cfbe';
  x.lineWidth=lw;x.strokeStyle=OUT;
  poly(x,[Rr,hy,Rr+vx,hy+vy,Rr+vx,T+vy,Rr,T]);x.fillStyle=side;x.fill();x.stroke();
  if(!gable){const RL=[L+vx*.5,T+vy*.5-rh],RR=[Rr+vx*.5,T+vy*.5-rh];
    poly(x,[Rr,T,Rr+vx,T+vy,RR[0],RR[1]]);x.fillStyle=side2;x.fill();x.stroke();
    x.fillStyle=wc;x.fillRect(L,T,w,hh);x.strokeRect(L,T,w,hh);
    poly(x,[L-w*.06,T+lw,Rr+w*.06,T+lw,RR[0],RR[1],RL[0],RL[1]]);x.fillStyle=lin(x,0,RL[1],0,T,[[0,rc[1]],[1,rc[0]]]);x.fill();x.stroke();
    x.strokeStyle=rc[2];x.lineWidth=lw*.6;x.beginPath();for(let f=.33;f<1;f+=.33){x.moveTo(lerp(L-w*.06,RL[0],f),lerp(T,RL[1],f));x.lineTo(lerp(Rr+w*.06,RR[0],f),lerp(T,RR[1],f))}x.stroke()}
  else{const A=[hx,T-rh];poly(x,[A[0],A[1],Rr+w*.06,T+lw,Rr+w*.06+vx,T+lw+vy,A[0]+vx,A[1]+vy]);x.fillStyle=rc[2];x.fill();x.stroke();
    poly(x,[L-w*.06,T+lw,A[0],A[1],A[0]+vx,A[1]+vy,L-w*.06+vx,T+lw+vy]);x.fillStyle=rc[1];x.fill();x.stroke();
    poly(x,[L,hy,Rr,hy,Rr,T,A[0],A[1]+lw,L,T]);x.fillStyle=wc;x.fill();x.stroke();
    poly(x,[L-w*.08,T+lw*1.5,A[0],A[1]-lw,Rr+w*.08,T+lw*1.5,Rr+w*.08,T+lw*.2,A[0],A[1]-lw*2.4,L-w*.08,T+lw*.2]);x.fillStyle=rc[0];x.fill();x.stroke()}
  const wn=w>13?2:1;for(let i=0;i<wn;i++){const wx=wn===1?hx-w*.1:L+w*(.22+i*.42),wy=T+hh*.25;x.fillStyle=ruin?'#140a0c':'#4a4058';x.fillRect(wx,wy,w*.16,hh*.26);if(o.win&&!ruin)o.win.push([wx,wy,w*.16,hh*.26])}
  if(hh>8&&R()<.6||o.door){x.fillStyle=ruin?'#100808':(o.doorCol||'#6a4428');x.fillRect(hx-w*.08,hy-hh*.42,w*.16,hh*.42)}
  const ch=R()<.4;if(ch&&!ruin){const cx=hx+w*.25,cy=T-rh*.4;x.fillStyle='#9a8a7a';x.fillRect(cx,cy-w*.22,w*.12,w*.25);x.strokeStyle=OUT;x.lineWidth=lw*.8;x.strokeRect(cx,cy-w*.22,w*.12,w*.25);if(o.smoke)o.smoke.push([cx+w*.06,cy-w*.22])}
  if(ruin){/* a hole in the roof, bare rafters, soot over the windows, a broken corner (its own rng, so a ruined row stays in step with the living one) */
    const Q=rng(((hx*31+hy*17)|0)+3);
    const X=hx+(Q()-.5)*w*.3,Y=T-rh*.42,r=w*(.16+Q()*.1);x.beginPath();for(let i=0;i<9;i++){const a=i/9*TAU,k=.6+Q()*.5;x.lineTo(X+Math.cos(a)*r*k,Y+Math.sin(a)*r*.6*k)}x.closePath();x.fillStyle='#120a0c';x.fill();
    x.strokeStyle='#3a2a22';x.lineWidth=lw*.9;x.beginPath();for(let i=-1;i<=1;i++){x.moveTo(X+i*r*.5-r*.2,Y-r*.5);x.lineTo(X+i*r*.5+r*.2,Y+r*.5)}x.stroke();
    x.fillStyle='rgba(10,4,6,.45)';for(let i=0;i<wn;i++){const wx=wn===1?hx-w*.1:L+w*(.22+i*.42);x.beginPath();x.moveTo(wx-w*.02,T+hh*.25);x.quadraticCurveTo(wx+w*.08,T-hh*.1,wx+w*.18,T+hh*.25);x.fill()}
    x.fillStyle='#120a0c';poly(x,[Rr-w*.22,T-1,Rr+1,T-1,Rr+1,T+hh*.35]);x.fill()}}
/* 1: back up the mountain: the camera climbs with him (the world is 1280 x 1400; the view slides from y 680 up to y 130) */
const PATH1=[[200,1300],[560,1220],[300,1120],[700,1040],[420,930],[820,850],[560,740],[860,660],[640,560]];
function pAt(t){const n=PATH1.length-1,k=t*n,i=Math.min(n-1,k|0),f=k-i,a=PATH1[i],b=PATH1[i+1];return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]}
const d1cam=u=>clamp(pAt(clamp(u*1.02,0,1))[1]-430,0,680);
const dw_d1off=cy=>(cy-680)*.45;   /* the far valley slides at a little under half the mountain's speed */
/* the mountain's outline from its left foot round to its right foot, made craggy once */
const DW1M=(()=>{const P=[[40,1400],[100,1330],[160,1290],[200,1210],[235,1130],[262,1060],[300,1000],[345,930],[375,860],[420,790],[455,720],[500,650],[548,585],[590,522],[612,494],[640,482],[668,490],[700,508],[748,548],[800,585],[862,622],[908,668],[940,720],[968,800],[990,880],[1010,960],[1045,1040],[1075,1120],[1110,1210],[1140,1290],[1200,1340],[1260,1400]],R=rng(19),Q=[];
  for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);Q.push(a);if(a[1]>=1395&&b[1]>=1395)continue;for(const f of[.33,.66]){const j=(R()-.5)*14;Q.push([a[0]+dx*f-dy/l*j,a[1]+dy*f+dx/l*j])}}Q.push(P[P.length-1]);return Q})();
function dw_pathD(X,Y){let d=1e9;for(let i=0;i<PATH1.length-1;i++){const a=PATH1[i],b=PATH1[i+1],dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((X-a[0])*dx+(Y-a[1])*dy)/(dx*dx+dy*dy),0,1);d=Math.min(d,Math.hypot(X-a[0]-dx*t,Y-a[1]-dy*t))}return d}
function dw_inM(X,Y){let ins=false;const P=DW1M;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>Y)!==(b[1]>Y)&&X<(b[0]-a[0])*(Y-a[1])/(b[1]-a[1])+a[0])ins=!ins}return ins}
const dw_keeperStone=dw_stoneF([38,28,36],[118,96,108]),DW1L={x:220,y:330,warm:'255,120,110',wa:.32,dark:'12,2,10',da:.55};
function dw_d1skyP(x){const R=rng(4);x.fillStyle=vg(x,0,1400,[[0,'#07030c'],[.28,'#150814'],[.55,'#2a0b15'],[.74,'#461219'],[.86,'#33101a'],[1,'#16070c']]);x.fillRect(0,0,W,1400);
  for(let i=0;i<300;i++){const Y=R()*1050;x.fillStyle=`rgba(255,230,230,${R()*.65*(1-Y/1150)})`;ell(x,R()*W,Y,.5+R()*.7,.5+R()*.7);x.fill()}
  x.fillStyle=rad(x,220,330,520,[[0,'rgba(140,20,30,.22)'],[1,'rgba(140,20,30,0)']]);x.fillRect(0,0,W,900);
  /* banks of ash, lit red from below */
  for(const q of[[1010,170,380,62],[1170,400,300,50],[70,600,300,46],[1130,760,360,58],[40,930,280,44],[470,96,220,36],[880,330,220,34]])cloud(x,q[0],q[1],q[2],q[3],R,'#1c0c16','#4e1822','rgba(8,0,6,.55)')}
function dw_d1ashP(x){const R=rng(8);for(let i=0;i<9;i++){const X=60+i*180+R()*60,Y=60+R()*110,w=180+R()*200;for(let k=0;k<5;k++){x.globalAlpha=.3+R()*.2;x.drawImage(puff(R()<.5?'96,34,44':'52,18,28'),X+(k-2)*w*.22-w*.3,Y-14+R()*10,w*.6,30+R()*24)}}x.globalAlpha=1}
const DW1LAN=[],DW1FIRE=[[200,640],[1100,690],[30,700],[1230,520],[170,470]];   /* the camps of the dead in the valley (far-layer coordinates) */
function dw_d1farP(x){const R=rng(21),K=STORY_ART.kit;DW1LAN.length=0;
  /* the ranges across the valley */
  range(x,-40,W+40,420,[[60,170,190],[270,120,150],[470,212,230],[720,150,180],[930,200,220],[1150,140,170],[1310,180,200]],['#3a1828','#22101a','rgba(8,0,8,.35)','rgba(8,0,8,.3)'],0,'110,26,36',R);
  range(x,-40,W+40,444,[[140,72,160],[420,60,140],[700,84,170],[980,66,150],[1240,76,160]],['#2a1220','#1a0a14','rgba(0,0,0,.3)','rgba(0,0,0,.25)'],0,'96,22,32',R);
  /* the dead plain */
  x.fillStyle=vg(x,420,760,[[0,'#5e2028'],[.12,'#40161e'],[.5,'#2a0e16'],[1,'#16070c']]);x.fillRect(0,420,W,340);
  for(let i=0;i<110;i++){const y=426+Math.pow(R(),1.4)*320,d=(y-420)/340,X=R()*W,w=18+d*170,h=3+d*24,sk=(R()-.5)*w*.4;x.globalAlpha=.55+R()*.3;x.fillStyle=['#3c1a1e','#2c1218','#48201e','#341816','#3a1414'][(R()*5)|0];
    poly(x,[X,y,X+w,y+sk*.1,X+w+sk,y+h,X+sk,y+h-sk*.1]);x.fill()}x.globalAlpha=1;
  /* a river of dark water winding out of the right */
  const rv=K.road([[1320,700,34],[1190,640,24],[1210,560,14],[1090,500,9],[1130,460,5],[1040,436,3]]);{const P=rv.P;x.lineCap='round';for(const q of[[1.25,'#1a0a0e'],[1,'#4a0e16'],[.45,'#6a1820']]){x.strokeStyle=q[1];for(let i=1;i<P.length;i++){x.lineWidth=P[i][2]*q[0];x.beginPath();x.moveTo(P[i-1][0],P[i-1][1]);x.lineTo(P[i][0],P[i][1]);x.stroke()}}}
  /* the King's Road and a branch, with their lanterns */
  const rds=[K.road([[-40,770,54],[80,680,34],[210,600,20],[150,530,12],[250,480,7],[330,450,4],[430,430,2]]),K.road([[1330,780,40],[1240,700,26],[1110,610,15],[1180,540,9],[1080,480,5],[980,446,2]])];
  for(const rd of rds){K.paintRoad(x,rd,'#6a4a44','#3a2224','rgba(0,0,0,.25)');for(let s=.04;s<.9;s+=.075){const p=rd.at(s),sd=s*13%2<1?1:-1,lx=p.x-p.ty*p.w*.75*sd,ly=p.y+p.tx*p.w*.75*sd,h=4+p.w*.7;line(x,lx,ly,lx,ly-h,'#140a0c',Math.max(1,p.w*.07));
    x.fillStyle='#ffb060';ell(x,lx,ly-h,Math.max(.8,p.w*.07),Math.max(.8,p.w*.07));x.fill();DW1LAN.push([lx,ly-h,R()*6,Math.max(1.4,p.w*.12)])}}
  /* ruined hamlets, broken towers, dead woods, graveyards, the camps of the dead */
  for(const h of[[150,520,9],[60,620,14],[1190,566,11],[1236,476,7],[300,470,5],[1010,500,7],[110,452,5],[1260,640,15]]){for(let i=0;i<4;i++)dw_house(x,h[0]+(i-1.5)*h[2]*1.35,h[1]+(R()-.5)*h[2]*.5+(i%2)*h[2]*.3,h[2],h[2]*.6,R,{ruin:true,lw:Math.max(.5,h[2]*.06)})}
  for(const t of[[250,560,1],[1060,540,.9],[40,500,.7],[1200,470,.6]]){const s=t[2];x.save();x.translate(t[0],t[1]);x.scale(s,s);poly(x,[-7,0,-6,-30,-2,-36,2,-30,4,-38,7,-32,8,0]);fs(x,'#2a1418',OUT,1.4);x.fillStyle='#ff6a3a';x.fillRect(-1.5,-24,3,4);x.restore()}
  for(let i=0;i<18;i++){const cx=R()*W,cy=436+R()*250,d=(cy-420)/340;if(cx>360&&cx<930)continue;const n=4+R()*8;for(let k=0;k<n;k++)deadTree(x,cx+(R()-.5)*60*(1+d),cy+(R()-.5)*12,.1+d*.32,'#12060a',R)}
  for(const g of[[90,560],[1150,600],[330,500]])for(let k=0;k<10;k++){const X=g[0]+(k%5)*7+(R()-.5)*3,Y=g[1]+((k/5)|0)*5;x.fillStyle='#4a3838';x.fillRect(X,Y-4,2.4,4);x.fillRect(X-1,Y-3,4.4,1.2)}
  for(const f of DW1FIRE){x.fillStyle='rgba(255,120,50,.85)';ell(x,f[0],f[1],1.6,1.2);x.fill();x.globalAlpha=.25;x.drawImage(puff('60,30,30'),f[0]-14,f[1]-46,28,44);x.globalAlpha=1;DW1LAN.push([f[0],f[1]-1,R()*6,2.4])}
  /* mist lying in the valley */
  for(let i=0;i<14;i++){const X=R()*W,Y=440+R()*220;x.globalAlpha=.16;x.drawImage(puff('130,40,50'),X-160,Y-14,320,28)}x.globalAlpha=1;
  x.fillStyle=vg(x,400,470,[[0,'rgba(120,30,40,0)'],[.5,'rgba(120,30,40,.35)'],[1,'rgba(120,30,40,0)']]);x.fillRect(0,400,W,70)}
/* the old keepers cut in stone, cairns, broken watchposts, torn banners along the stair */
function dw_cairn(x,X,Y,s,R){for(const q of[[0,0,14,6],[-3,-9,11,5],[2,-17,9,4.5],[-1,-24,7,4],[1,-30,4.5,3.4]]){ell(x,X+q[0]*s,Y+q[1]*s,q[2]*s,q[3]*s);fs(x,R()<.5?'#5a4650':'#4c3a44',OUT,1.6);x.fillStyle='rgba(255,150,140,.2)';ell(x,X+(q[0]-q[2]*.35)*s,Y+(q[1]-q[3]*.4)*s,q[2]*.4*s,q[3]*.3*s);x.fill()}}
function dw_banner(x,X,Y,s,R,col){x.save();x.translate(X,Y);x.scale(s,s);x.rotate((R()-.5)*.3);line(x,0,2,0,-66,OUT,4.6);line(x,0,2,0,-66,'#5a4030',2.4);line(x,-6,-62,24,-62,OUT,3.4);line(x,-6,-62,24,-62,'#5a4030',1.6);
  x.beginPath();x.moveTo(-4,-61);x.lineTo(22,-61);x.lineTo(20,-44);x.lineTo(23,-30);x.lineTo(15,-35);x.lineTo(11,-22);x.lineTo(6,-33);x.lineTo(-1,-27);x.lineTo(-4,-40);x.closePath();fs(x,col||'#5e1a20',OUT,1.8);
  x.strokeStyle='rgba(220,170,90,.55)';x.lineWidth=1.4;x.beginPath();x.arc(10,-48,4.5,Math.PI,0);x.moveTo(5.5,-48);x.lineTo(5.5,-41);x.moveTo(14.5,-48);x.lineTo(14.5,-41);x.stroke();x.fillStyle='rgba(0,0,0,.35)';ell(x,15,-44,2.4,3);x.fill();x.restore()}
function dw_watch(x,X,Y,s,R){x.save();x.translate(X,Y);x.scale(s,s);const P=()=>{x.beginPath();x.moveTo(-26,0);x.lineTo(-24,-50);x.lineTo(-17,-58);x.lineTo(-9,-51);x.lineTo(-2,-66);x.lineTo(6,-57);x.lineTo(13,-62);x.lineTo(24,-55);x.lineTo(26,0);x.closePath()};
  x.fillStyle='rgba(0,0,0,.4)';ell(x,4,1,34,6);x.fill();P();x.fillStyle=lin(x,-26,0,26,0,[[0,'#6a5260'],[.5,'#4e3a46'],[1,'#2e2028']]);x.fill();x.save();P();x.clip();
  x.strokeStyle='rgba(10,4,8,.45)';x.lineWidth=1.2;x.beginPath();for(let y=-8,r=0;y>-66;y-=8,r++){x.moveTo(-26,y);x.lineTo(26,y);for(let k=-26+(r%2)*7;k<26;k+=14){x.moveTo(k,y);x.lineTo(k,y+8)}}x.stroke();x.restore();P();x.strokeStyle=OUT;x.lineWidth=2.4;x.stroke();
  x.beginPath();x.moveTo(-7,0);x.lineTo(-7,-16);x.quadraticCurveTo(0,-24,7,-16);x.lineTo(7,0);x.closePath();fs(x,'#120808',OUT,1.6);rr(x,-3,-42,6,12,2);x.fillStyle='#120808';x.fill();
  for(const b of[[-34,-2,8,5],[30,-1,9,6],[38,-3,6,4],[-24,2,6,4]]){rr(x,b[0]-b[2]/2,b[1]-b[3],b[2],b[3],1.5);fs(x,'#4e3a46',OUT,1.4)}
  /* a cold brazier and its last coal */
  line(x,32,0,32,-30,OUT,3.4);line(x,32,0,32,-30,'#3a2a2a',1.8);x.beginPath();x.moveTo(24,-34);x.lineTo(40,-34);x.lineTo(36,-28);x.lineTo(28,-28);x.closePath();fs(x,'#2e2224',OUT,1.6);x.fillStyle='#c83a2a';ell(x,33,-35,2.4,1.2);x.fill();x.restore()}
function dw_skulls(x,X,Y,s){for(const q of[[0,0,.5],[-8,3,.42],[7,4,.44],[-3,-6,.4]])drawSkull(x,X+q[0]*s,Y+q[1]*s,q[2]*s)}
const DW1D=[['cairn',602,1212,1],['banner',532,1206,.95],['watch',338,1098,1],['skulls',380,1116,1],['keeper',748,1034,.92,1],['cairn',668,1030,.8],['keeper',380,924,.86,0],['skulls',460,926,.9],
  ['watch',876,836,.86],['banner',790,842,.85],['keeper',522,734,.76,0],['cairn',600,734,.7],['banner',884,652,.8],['cairn',828,654,.6],['keeper',574,572,.6,0],['keeper',706,572,.6,1]];
function dw_d1mtnP(x){const R=rng(9),P=DW1M,shape=()=>{x.beginPath();x.moveTo(P[0][0],P[0][1]);for(const p of P)x.lineTo(p[0],p[1]);x.closePath()};
  shape();x.fillStyle=vg(x,480,1400,[[0,'#5a3c4a'],[.45,'#3c2834'],[1,'#1e1218']]);x.fill();x.save();shape();x.clip();
  x.fillStyle=lin(x,0,0,W,0,[[0,'rgba(255,110,110,.22)'],[.42,'rgba(255,110,110,.06)'],[.6,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.3)']]);x.fillRect(0,470,W,930);
  x.fillStyle=rad(x,640,520,420,[[0,'rgba(255,70,50,.3)'],[1,'rgba(255,70,50,0)']]);x.fillRect(200,470,880,500);
  /* the shadowed side, behind a spur from the summit */
  x.beginPath();x.moveTo(652,486);x.quadraticCurveTo(690,760,770,1000);x.quadraticCurveTo(820,1200,800,1400);x.lineTo(1300,1400);x.lineTo(1300,470);x.closePath();x.fillStyle='rgba(18,6,14,.4)';x.fill();
  /* scree */
  for(let i=0;i<700;i++){const X=R()*W,Y=490+R()*910;if(!dw_inM(X,Y)||dw_pathD(X,Y)<14)continue;x.fillStyle=R()<.5?'rgba(0,0,0,.28)':'rgba(255,160,150,.1)';ell(x,X,Y,1+R()*2.4,.8+R()*1.4);x.fill()}
  /* ledges: a lit lip, a dark face, cracks */
  for(let i=0;i<46;i++){const Y=520+R()*860,X0=R()*W-80,len=70+R()*240,X1=X0+len,h=7+R()*18,n=Math.max(3,(len/14)|0),pts=[],lit=X0+len/2<660;
    for(let k=0;k<=n;k++)pts.push([lerp(X0,X1,k/n),Y+(R()-.5)*6+(k===0||k===n?4:0)]);
    x.beginPath();x.moveTo(pts[0][0],pts[0][1]);for(const p of pts)x.lineTo(p[0],p[1]);for(let k=n;k>=0;k--)x.lineTo(pts[k][0]+(R()-.5)*4,pts[k][1]+h*(k===0||k===n?.3:.75+R()*.45));x.closePath();x.fillStyle=lit?'rgba(16,4,10,.42)':'rgba(8,2,6,.5)';x.fill();
    x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=1.2;x.beginPath();for(let k=1;k<n;k+=2){x.moveTo(pts[k][0],pts[k][1]+2);x.lineTo(pts[k][0]+(R()-.5)*3,pts[k][1]+h*.75)}x.stroke();
    x.beginPath();pts.forEach((p,k)=>k?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.strokeStyle=OUT;x.lineWidth=2;x.stroke();x.strokeStyle=lit?'rgba(255,150,140,.34)':'rgba(255,150,140,.13)';x.lineWidth=1.5;x.beginPath();pts.forEach((p,k)=>k?x.lineTo(p[0],p[1]-1.6):x.moveTo(p[0],p[1]-1.6));x.stroke()}
  /* gullies */
  x.lineCap='round';for(let i=0;i<22;i++){let X=R()*W,Y=500+R()*700;if(!dw_inM(X,Y))continue;x.strokeStyle='rgba(10,2,8,.45)';x.lineWidth=2+R()*2;x.beginPath();x.moveTo(X,Y);for(let k=0;k<7;k++){X+=(R()-.5)*14+(X>640?3:-3);Y+=14+R()*18;x.lineTo(X,Y)}x.stroke()}
  /* boulders off the stair */
  for(let i=0;i<70;i++){const X=R()*W,Y=520+R()*860,w=6+R()*20;if(!dw_inM(X,Y-w)||dw_pathD(X,Y)<w+16)continue;dw_rock(x,X,Y,w,w*(.6+R()*.4),R,X<660?'#58404c':'#40303a',X<660?'rgba(255,150,140,.22)':'rgba(255,150,140,.08)','rgba(0,0,0,.3)',1.8)}
  /* dead trees clinging on */
  for(let i=0;i<16;i++){const X=R()*W,Y=560+R()*780;if(!dw_inM(X,Y-30)||dw_pathD(X,Y)<26)continue;deadTree(x,X,Y,.5+R()*.4,'#1c0c12',R)}
  /* the stair: its wall, its walk, its steps, the stones of its wall */
  const pl=(lw,col,dy)=>{x.beginPath();PATH1.forEach((p,i)=>i?x.lineTo(p[0],p[1]+dy):x.moveTo(p[0],p[1]+dy));x.strokeStyle=col;x.lineWidth=lw;x.stroke()};
  x.lineJoin='round';pl(28,OUT,9);pl(24,'#2a1820',9);pl(22,OUT,0);pl(18,'#6a5048',0);pl(10,'#806456',-1.5);
  x.strokeStyle='rgba(30,14,18,.5)';x.lineWidth=1.6;x.beginPath();for(let i=0;i<PATH1.length-1;i++){const a=PATH1[i],b=PATH1[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),tx=(b[0]-a[0])/L,ty=(b[1]-a[1])/L;for(let s=12;s<L-8;s+=12){const px=a[0]+tx*s,py=a[1]+ty*s;x.moveTo(px-ty*8,py+tx*8-1);x.lineTo(px+ty*8,py-tx*8-1)}}x.stroke();
  x.strokeStyle='rgba(0,0,0,.45)';x.lineWidth=1.1;x.beginPath();for(let i=0;i<PATH1.length-1;i++){const a=PATH1[i],b=PATH1[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),tx=(b[0]-a[0])/L,ty=(b[1]-a[1])/L;for(let s=4;s<L;s+=11){const px=a[0]+tx*s,py=a[1]+ty*s+12;x.moveTo(px,py);x.lineTo(px,py+8)}x.moveTo(a[0],a[1]+15);x.lineTo(b[0],b[1]+15)}x.stroke();
  x.restore();
  /* the outline, its moonlit rim */
  shape();x.strokeStyle=OUT;x.lineWidth=4;x.stroke();x.strokeStyle='rgba(255,140,130,.3)';x.lineWidth=2;x.beginPath();for(let i=0;i<P.length;i++){const p=P[i];if(p[0]>640)break;i?x.lineTo(p[0]+2.5,p[1]+1.5):x.moveTo(p[0]+2.5,p[1]+1.5)}x.stroke();
  /* along the stair */
  for(const d of DW1D){const X=d[1],Y=d[2],s=d[3];if(d[0]==='cairn')dw_cairn(x,X,Y,s,R);else if(d[0]==='banner')dw_banner(x,X,Y,s,R);else if(d[0]==='watch')dw_watch(x,X,Y,s,R);else if(d[0]==='skulls')dw_skulls(x,X,Y,s);
    else{x.fillStyle='rgba(0,0,0,.4)';ell(x,X,Y+1,26*s,6*s);x.fill();rr(x,X-22*s,Y-12*s,44*s,13*s,3);fs(x,'#5a4450',OUT,2);x.fillStyle='rgba(255,150,140,.18)';x.fillRect(X-20*s,Y-11*s,40*s,2.5*s);
      dw_statue(x,X,Y-11*s,s*.95,!!d[4],[-40,-102,102,108],q=>ENEMY_ART.boss(q,0,0,1.2,{}),dw_keeperStone,DW1L)}}
  /* the gate at the summit, open */
  poly(x,[562,590,572,470,600,448,680,448,708,470,718,590]);fs(x,'#5a424e',OUT,3);x.fillStyle='rgba(0,0,0,.28)';poly(x,[680,448,708,470,718,590,690,590]);x.fill();
  for(let i=0;i<3;i++){rr(x,586-i*9,563+i*8,108+i*18,9,2);fs(x,i%2?'#644c58':'#6e5662',OUT,2);x.fillStyle='rgba(255,170,150,.25)';x.fillRect(589-i*9,564+i*8,102+i*18,2)}
  for(const px of[588,692]){rr(x,px-8,476,16,90,3);fs(x,'#6a5260',OUT,2.4);rr(x,px-11,470,22,10,2);fs(x,'#7a6270',OUT,2);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(px+2,481,5,82)}
  rr(x,574,456,132,16,3);fs(x,'#76606c',OUT,2.6);x.strokeStyle='rgba(20,8,14,.6)';x.lineWidth=1.6;x.beginPath();for(let i=0;i<8;i++)dw_rune(x,i*3+1,592+i*14,464,4);x.stroke();
  rr(x,600,480,80,84,6);x.fillStyle=lin(x,0,480,0,564,[[0,'#ff8a64'],[.45,'#ff4a3a'],[1,'#b81a22']]);x.fill();x.strokeStyle=OUT;x.lineWidth=3;x.stroke();x.fillStyle='rgba(255,220,190,.75)';x.fillRect(633,492,14,72);
  poly(x,[602,484,618,492,618,558,602,562]);fs(x,'#2a2230',OUT,1.6);poly(x,[678,484,662,492,662,558,678,562]);fs(x,'#2a2230',OUT,1.6)}
/* the near ridge at the foot, where the dead stand */
function dw_d1fgP(x){const R=rng(33);x.translate(0,-1230);const top=X=>1288+Math.sin(X*.011)*9+Math.sin(X*.037+1)*5-(X<110?(110-X)*.5:0)-(X>1170?(X-1170)*.5:0);
  const sh=()=>{x.beginPath();x.moveTo(-10,1410);for(let X=-10;X<=W+10;X+=8)x.lineTo(X,top(X));x.lineTo(W+10,1410);x.closePath()};
  sh();x.fillStyle=vg(x,1260,1400,[[0,'#40283a'],[.4,'#2a1824'],[1,'#120a0e']]);x.fill();x.save();sh();x.clip();
  x.strokeStyle='rgba(120,90,80,.35)';x.lineWidth=12;x.beginPath();x.moveTo(200,1296);x.quadraticCurveTo(190,1350,150,1410);x.stroke();x.strokeStyle='rgba(150,110,96,.3)';x.lineWidth=6;x.stroke();
  for(let i=0;i<30;i++){const X=R()*W,Y=1300+R()*110,w=8+R()*22;dw_rock(x,X,Y,w,w*.6,R,'#3a2632','rgba(255,150,140,.12)','rgba(0,0,0,.3)',1.8)}
  for(let i=0;i<140;i++){const X=R()*W,Y=top(X)+2+R()*100;x.strokeStyle=R()<.5?'#2a1a14':'#4a3426';x.lineWidth=1.2;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+(R()-.5)*4,Y-5,X+(R()-.5)*8,Y-8-R()*6);x.stroke()}
  for(let i=0;i<12;i++){const X=R()*W,Y=1310+R()*80;x.save();x.translate(X,Y);x.rotate((R()-.5)*1.2);line(x,0,0,0,-26,OUT,3.2);line(x,0,0,0,-26,'#4a3428',1.6);if(R()<.5){poly(x,[-2,-26,0,-32,2,-26]);fs(x,'#8a8a96',OUT,1)}x.restore()}
  for(let i=0;i<8;i++){const X=R()*W,Y=1316+R()*70;drawSkull(x,X,Y,.45+R()*.2)}
  for(let i=0;i<5;i++){const X=R()*W,Y=1320+R()*60;x.save();x.translate(X,Y);x.rotate((R()-.5)*.8);ell(x,0,0,11,8);fs(x,R()<.5?'#5a3a2a':'#3a3a48',OUT,1.6);x.strokeStyle='rgba(0,0,0,.3)';x.lineWidth=1.4;x.beginPath();x.moveTo(-6,-4);x.lineTo(6,4);x.stroke();x.restore()}
  x.restore();sh();x.strokeStyle=OUT;x.lineWidth=3.5;x.stroke();x.strokeStyle='rgba(255,140,130,.2)';x.lineWidth=1.6;x.beginPath();for(let X=-10;X<=W+10;X+=8)X<-9?x.moveTo(X,top(X)+2):x.lineTo(X,top(X)+2);x.stroke()}
const DW1Z=[];{const R=rng(41);for(let i=0;i<16;i++)DW1Z.push({x:40+i*80+(i%3)*14,y:1330+(i%2)*30,s:1.2,k:['gnaw','skirm','brute','shield'][i%4]});for(let i=0;i<12;i++)DW1Z.push({x:90+i*100+R()*40,y:1306+R()*8,s:.9,k:['gnaw','torch','skirm','shaman','brute'][i%5]});DW1Z.sort((a,b)=>a.y-b.y)}
function d1(c,u,T){const cy=d1cam(u),off=dw_d1off(cy);c.save();c.translate(0,-cy);
  put(c,layer('dw_d1sky',W,1400,dw_d1skyP),0,0);
  moonDisc(c,220,330,110,T,.9);
  {const A=layer('dw_d1ash',1600,220,dw_d1ashP);for(const q of[[250,7,.85],[560,12,.6]]){const ox=-((T*q[1]+q[0])%1600);c.globalAlpha=q[2];put(c,A,ox,q[0]+off*.3);put(c,A,ox+1600,q[0]+off*.3)}c.globalAlpha=1}
  put(c,layer('dw_d1far',W,760,dw_d1farP),0,640+off);
  dw_glows(c,'255,140,60',DW1LAN.map(q=>{const f=.55+.45*Math.sin(T*6+q[2])*Math.sin(T*2.3+q[2]*2);return[q[0],640+off+q[1],q[3]*(3.4+f*1.6),.3+.3*f]}));
  put(c,layer('dw_d1mtn',W,1400,dw_d1mtnP),0,0);
  glow(c,640,520,220+Math.sin(T*2)*20,'255,40,30',.55);
  /* the ones who kept it before him, remembered along the way */
  for(let i=1;i<7;i++){const t=i/7,p=pAt(t),seen=clamp((u*1.05-t+.12)*6,0,1);if(seen<=0)continue;c.save();c.globalAlpha=seen;c.translate(p[0]+40,p[1]-4);dw_ghost(c,1.3,true,T*.3+i);c.restore();dw_glows(c,'140,170,255',[[p[0]+40,p[1]-60,40,.25*seen]])}
  /* the dead at the foot, watching him go */
  if(cy>500){put(c,layer('dw_d1fg',W,170,dw_d1fgP),0,1230);for(const z of DW1Z){c.save();c.translate(z.x,z.y);dw_dead(c,z.k,z.s,z.x<640,T+z.x*.01);c.restore()}}
  /* Gorrath, climbing */
  const p=pAt(clamp(u*1.02,0,1)),q=pAt(clamp(u*1.02+.01,0,1)),f=q[0]>=p[0]?1:-1;c.save();c.translate(p[0],p[1]);c.fillStyle='rgba(0,0,0,.4)';ell(c,0,3,30,8);c.fill();c.scale(1.45*f,1.45);asDead(()=>ZOMBIE_ART.gorrath(c,T*3.2,0,T));c.restore();
  /* crows, and ash coming down */
  crows(c,T,6,640,430,210,1);crows(c,T*1.1+3,5,960,1040,130,.8);
  c.fillStyle='rgba(200,170,170,.5)';c.beginPath();for(let i=0;i<46;i++){const ph=((T*.05+i*.0217)%1),X=((i*197.3+T*(10+i%5*3))%(W+40))-20+Math.sin(T*1.5+i)*6,Y=cy-20+ph*760;c.moveTo(X+1.3,Y);c.ellipse(X,Y,1.3,1.1,0,0,TAU)}c.fill();
  c.restore()}
/* 2: he shut it from the inside: the mountain's carved mouth seen from outside (the stage is shown at 1.45x round 640,375, so only
   x 199-1081, y 116-613 is seen; the hall is painted for that window at the zoom it is shown at) */
const DW2={x:185,y:104,w:910,h:522,z:1.45},DW2B=[[372,598],[908,598]];
const dw_d2stone=dw_stoneF([28,25,40],[132,124,148]),DW2L={x:640,y:330,warm:'255,170,130',wa:.3,dark:'6,4,14',da:.6};
const DW2R=(()=>{const q=[];for(let i=0;i<17;i++)q.push([i*5+2,468+i*21.5,170,6.5]);for(let j=0;j<11;j++){q.push([j*3+1,479,214+j*31,5]);q.push([j*3+4,801,214+j*31,5])}return q.map(r=>{r.push(Math.hypot(r[1]-640,(r[2]-380)*1.4));return r})})();
function dw_chain(x,x0,y0,x1,y1,sag,n,col){const P=t=>[lerp(x0,x1,t),lerp(y0,y1,t)+Math.sin(t*Math.PI)*sag];for(let i=0;i<=n;i++){const t=i/n,p=P(t),q=P(t+.01),a=Math.atan2(q[1]-p[1],q[0]-p[0]);
  x.save();x.translate(p[0],p[1]);x.rotate(a);x.beginPath();i%2?x.ellipse(0,0,4.5,1.6,0,0,TAU):x.ellipse(0,0,5,3.2,0,0,TAU);x.strokeStyle=OUT;x.lineWidth=3.4;x.stroke();x.strokeStyle=col;x.lineWidth=1.6;x.stroke();x.restore()}}
function dw_d2hallP(x){const R=rng(12),S='#2a2636',SL='#3a3548',SD='#1a1724';
  /* the mountain's rock */
  x.fillStyle=vg(x,104,626,[[0,'#120f1a'],[.55,'#1c1826'],[1,'#0c0a12']]);x.fillRect(185,104,910,522);
  for(let i=0;i<60;i++){const X=185+R()*910,Y=104+R()*440,w=20+R()*60;x.strokeStyle='rgba(0,0,0,.4)';x.lineWidth=2;x.beginPath();x.moveTo(X-w,Y);x.quadraticCurveTo(X,Y-4,X+w,Y+3);x.stroke();x.strokeStyle='rgba(170,150,210,.07)';x.lineWidth=1.2;x.beginPath();x.moveTo(X-w,Y-2);x.quadraticCurveTo(X,Y-6,X+w*.6,Y-2);x.stroke()}
  /* the cut face: coursed blocks from niche to niche */
  x.fillStyle=S;x.fillRect(200,104,880,450);x.save();x.beginPath();x.rect(200,104,880,450);x.clip();
  for(let y=104,r=0;y<554;y+=34,r++)for(let X=200-(r%2)*44;X<1080;X+=88){const w=88-2,h=32;rr(x,X+1,y+1,w,h,3);x.fillStyle=R()<.5?'#2c2838':'#282434';x.fill();x.fillStyle='rgba(190,170,230,.07)';x.fillRect(X+3,y+2,w-6,3);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(X+3,y+h-4,w-6,3)}
  x.strokeStyle='rgba(0,0,0,.4)';x.lineWidth=1.4;for(let i=0;i<26;i++){let X=200+R()*880,Y=104+R()*420;x.beginPath();x.moveTo(X,Y);for(let k=0;k<4;k++){X+=(R()-.5)*20;Y+=8+R()*14;x.lineTo(X,Y)}x.stroke()}x.restore();
  /* two niches for the keepers */
  for(const nx of[300,980]){x.beginPath();x.moveTo(nx-92,548);x.lineTo(nx-92,236);x.arc(nx,236,92,Math.PI,0);x.lineTo(nx+92,548);x.closePath();x.fillStyle=vg(x,140,548,[[0,'#0a080e'],[.6,'#16121e'],[1,'#1e1a28']]);x.fill();x.save();x.clip();x.strokeStyle='rgba(150,130,190,.08)';x.lineWidth=2;x.beginPath();for(let k=0;k<9;k++){const a=Math.PI+(k+.5)/9*Math.PI;x.moveTo(nx,236);x.lineTo(nx+Math.cos(a)*90,236+Math.sin(a)*90)}for(let k=-3;k<=3;k++){x.moveTo(nx+k*24,250);x.lineTo(nx+k*24,548)}x.stroke();x.restore();x.strokeStyle=OUT;x.lineWidth=3;x.stroke();
    for(let i=0;i<11;i++){const a=Math.PI+i/10*Math.PI;x.save();x.translate(nx+Math.cos(a)*104,236+Math.sin(a)*104);x.rotate(a+Math.PI/2);rr(x,-11,-13,22,26,3);fs(x,i===5?SL:S,OUT,2.2);x.restore()}
    for(let j=0;j<9;j++)for(const sx of[-1,1]){rr(x,nx+sx*104-11,240+j*34,22,32,3);fs(x,j%2?S:SD,OUT,2)}}
  /* the keepers, cut from the rock, lit from the door */
  for(const g of[[300,486,0],[980,486,1]]){x.fillStyle='rgba(0,0,0,.45)';ell(x,g[0],g[1]+4,90,12);x.fill();rr(x,g[0]-84,g[1]-4,168,60,4);fs(x,SL,OUT,2.6);x.fillStyle='rgba(190,170,230,.12)';x.fillRect(g[0]-80,g[1]-1,160,4);
    x.strokeStyle='rgba(10,6,20,.55)';x.lineWidth=1.8;x.beginPath();for(let i=0;i<7;i++)dw_rune(x,i*2+g[2],g[0]-54+i*18,g[1]+28,5.5);x.stroke();
    dw_statue(x,g[0]-(g[2]?-24:24),g[1]-4,2.55,!!g[2],[-40,-102,102,108],q=>ENEMY_ART.boss(q,0,0,1.6,{}),dw_d2stone,DW2L)}
  /* the pillars either side of the door, the lintel, the frieze of keepers above */
  for(const px of[440,840]){const w=58;x.fillStyle=lin(x,px-w/2,0,px+w/2,0,[[0,'#4a4460'],[.3,'#3a3550'],[1,'#1e1a2a']]);x.fillRect(px-w/2,150,w,400);x.strokeStyle=OUT;x.lineWidth=3;x.strokeRect(px-w/2,150,w,400);
    x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=2;x.beginPath();for(let k=-2;k<=2;k++){x.moveTo(px+k*10,186);x.lineTo(px+k*10,520)}x.stroke();x.strokeStyle='rgba(200,180,240,.1)';x.lineWidth=1.4;x.beginPath();for(let k=-2;k<=2;k++){x.moveTo(px+k*10-3,186);x.lineTo(px+k*10-3,520)}x.stroke();
    rr(x,px-40,150,80,30,4);fs(x,'#443e58',OUT,2.6);rr(x,px-34,176,68,12,3);fs(x,'#3a3550',OUT,2.2);rr(x,px-38,520,76,34,4);fs(x,'#3e3852',OUT,2.6);rr(x,px-44,546,88,12,3);fs(x,'#36304a',OUT,2.2)}
  rr(x,412,148,456,44,5);fs(x,'#3e3852',OUT,3);x.fillStyle='rgba(200,180,240,.12)';x.fillRect(416,151,448,4);x.fillStyle='rgba(0,0,0,.3)';x.fillRect(416,184,448,5);
  rr(x,430,104,420,46,4);fs(x,'#24202f',OUT,2.6);
  for(let i=0;i<7;i++){const fx_=470+i*57,f=i<3?0:i>3?1:2;if(f===2){x.save();x.translate(fx_,128);x.strokeStyle='rgba(10,6,20,.7)';x.lineWidth=2.4;x.beginPath();x.arc(0,8,16,Math.PI,0);x.lineTo(16,22);x.moveTo(-16,8);x.lineTo(-16,22);x.moveTo(0,-8);x.lineTo(0,22);x.stroke();x.restore();continue}
    dw_statue(x,fx_,148,.4,!!f,[-40,-102,102,108],q=>ENEMY_ART.boss(q,0,0,1.6+i,{}),dw_d2stone,{x:640,y:300,warm:'255,170,130',wa:.2,dark:'6,4,14',da:.5})}
  /* the door's frame, its jambs, carved runes (they light with the seal) */
  for(const jx of[468,790]){x.fillStyle=lin(x,jx,0,jx+22,0,[[0,'#3e3852'],[1,'#2a2638']]);x.fillRect(jx,186,22,376);x.strokeStyle=OUT;x.lineWidth=2.4;x.strokeRect(jx,186,22,376)}
  x.strokeStyle='rgba(8,4,16,.75)';x.lineWidth=2.2;x.beginPath();for(const r of DW2R)dw_rune(x,r[0],r[1],r[2],r[3]);x.stroke();
  x.fillStyle='#07050c';x.fillRect(490,190,300,370);
  /* the banners on the pillars, old and torn */
  for(const bx of[440,840]){const w=50,y0=188,y1=410;x.beginPath();x.moveTo(bx-w/2,y0);x.lineTo(bx+w/2,y0);x.lineTo(bx+w/2,y1-10);x.lineTo(bx+w*.32,y1+6);x.lineTo(bx+w*.12,y1-14);x.lineTo(bx-w*.05,y1+10);x.lineTo(bx-w*.22,y1-8);x.lineTo(bx-w/2,y1+2);x.closePath();
    x.fillStyle=lin(x,bx-w/2,0,bx+w/2,0,[[0,'#6a1e26'],[.45,'#541820'],[1,'#3a1016']]);x.fill();x.strokeStyle=OUT;x.lineWidth=2.4;x.stroke();
    x.save();x.clip();x.strokeStyle='rgba(220,170,90,.55)';x.lineWidth=2.4;x.strokeRect(bx-w/2+5,y0+4,w-10,y1-y0-30);x.fillStyle='rgba(0,0,0,.18)';for(let k=0;k<3;k++)x.fillRect(bx-w/2+8+k*15,y0,5,y1-y0);x.fillStyle='#0a0408';ell(x,bx+8,y0+140,5,7);x.fill();ell(x,bx-12,y0+190,4,3);x.fill();x.restore();
    x.strokeStyle='rgba(230,180,100,.8)';x.lineWidth=2.6;x.beginPath();x.arc(bx,y0+70,12,Math.PI,0);x.lineTo(bx+12,y0+90);x.moveTo(bx-12,y0+70);x.lineTo(bx-12,y0+90);x.moveTo(bx,y0+60);x.lineTo(bx,y0+90);x.stroke();
    line(x,bx-w/2-6,y0-2,bx+w/2+6,y0-2,OUT,5);line(x,bx-w/2-6,y0-2,bx+w/2+6,y0-2,'#5a4030',2.6)}
  /* chains hanging from above the niches */
  dw_chain(x,200,112,412,160,40,22,'#6a6478');dw_chain(x,868,160,1080,112,40,22,'#6a6478');
  /* the forecourt: flagstones, the steps up to the door */
  x.fillStyle=vg(x,548,626,[[0,'#2a2638'],[1,'#121018']]);x.fillRect(185,548,910,78);x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=1.4;x.beginPath();for(let i=-8;i<=8;i++){x.moveTo(640+i*40,548);x.lineTo(640+i*95,626)}for(const y of[566,588,612]){x.moveTo(185,y);x.lineTo(1095,y)}x.stroke();
  for(let i=0;i<3;i++){const w=330+i*70,y=558+i*20;rr(x,640-w/2,y,w,20,3);fs(x,i%2?'#36304a':'#3e3852',OUT,2.4);x.fillStyle='rgba(200,180,240,.14)';x.fillRect(644-w/2,y+2,w-8,3);x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=1.2;x.beginPath();for(let k=1;k<6;k++){const X=640-w/2+k*w/6+(R()-.5)*10;x.moveTo(X,y+3);x.lineTo(X,y+18)}x.stroke()}
  /* the braziers, cold and cracked */
  for(const b of DW2B){const bx=b[0],by=b[1];x.fillStyle='rgba(0,0,0,.4)';ell(x,bx,by+4,34,6);x.fill();for(const l of[[-24,0],[24,0],[0,8]]){line(x,bx,by-56,bx+l[0],by+l[1],OUT,6);line(x,bx,by-56,bx+l[0],by+l[1],'#3a3444',3.2)}
    x.beginPath();x.moveTo(bx-38,by-74);x.lineTo(bx+38,by-74);x.lineTo(bx+22,by-52);x.lineTo(bx-22,by-52);x.closePath();fs(x,'#3a3444',OUT,3);x.fillStyle='rgba(200,180,240,.14)';x.fillRect(bx-30,by-70,60,3);x.fillStyle='#16121c';ell(x,bx,by-74,37,6);x.fill();x.fillStyle='rgba(120,110,120,.5)';ell(x,bx-5,by-75,22,3.4);x.fill();
    x.strokeStyle=OUT;x.lineWidth=2;x.beginPath();x.moveTo(bx+10,by-74);x.lineTo(bx+5,by-64);x.lineTo(bx+11,by-56);x.stroke();for(const sx of[-1,1]){x.beginPath();x.arc(bx+sx*40,by-70,5,0,TAU);x.strokeStyle=OUT;x.lineWidth=3.4;x.stroke();x.strokeStyle='#5a5468';x.lineWidth=1.6;x.stroke()}}
  /* rubble: fallen blocks, a broken drum of a pillar, bones and broken arms */
  for(let i=0;i<22;i++){const sd=i%2?1:-1,X=sd<0?200+R()*230:850+R()*230,Y=556+R()*66,w=8+R()*20;if(Math.abs(X-640)<200)continue;dw_rock(x,X,Y,w,w*.7,R,'#34304a','rgba(200,180,240,.16)','rgba(0,0,0,.3)',2)}
  for(const d of[[262,596,1],[1012,604,-1]]){x.save();x.translate(d[0],d[1]);x.rotate(.12*d[2]);rr(x,-40,-24,80,26,3);x.fillStyle=lin(x,0,-24,0,2,[[0,'#4a4460'],[1,'#2a2638']]);x.fill();x.strokeStyle=OUT;x.lineWidth=2.4;x.stroke();
    x.strokeStyle='rgba(0,0,0,.3)';x.lineWidth=1.6;x.beginPath();for(let k=-30;k<=30;k+=12){x.moveTo(k,-22);x.lineTo(k,0)}x.stroke();ell(x,40*d[2],-11,8,13);fs(x,'#4a4460',OUT,2.2);x.restore()}
  for(const s_ of[[236,620,.8],[318,612,.65],[1050,618,.75],[936,624,.6],[560,620,.55]])drawSkull(x,s_[0],s_[1],s_[2]);
  for(const sp of[[210,590,-.5],[1070,586,.6],[350,618,.9]]){x.save();x.translate(sp[0],sp[1]);x.rotate(sp[2]);line(x,0,0,0,-60,OUT,4);line(x,0,0,0,-60,'#5a4030',2.2);poly(x,[-3,-60,0,-70,3,-60]);fs(x,'#8a8a96',OUT,1.2);x.restore()}
  x.save();x.translate(1000,618);x.rotate(-.3);ell(x,0,0,20,12);fs(x,'#4a3428',OUT,2.4);ell(x,0,0,6,4);fs(x,'#8a8a96',OUT,1.4);x.restore();
  /* the dark at the edges */
  x.fillStyle=lin(x,185,0,1095,0,[[0,'rgba(4,2,8,.55)'],[.16,'rgba(4,2,8,0)'],[.84,'rgba(4,2,8,0)'],[1,'rgba(4,2,8,.55)']]);x.fillRect(185,104,910,522)}
/* inside: red, the hall going back, a stair up into the mountain */
function dw_d2inP(x){x.fillStyle=rad(x,150,170,320,[[0,'#ff8a5a'],[.3,'#d8302a'],[.75,'#6a0a10'],[1,'#2a0406']]);x.fillRect(0,0,300,370);
  for(let i=4;i>=0;i--){const w=34-i*5,h=370-i*44,xL=8+i*24,xR=292-i*24-w,a=.9-i*.13;x.fillStyle=`rgba(46,4,10,${a})`;x.fillRect(xL,370-h,w,h);x.fillRect(xR,370-h,w,h);x.fillStyle=`rgba(255,120,90,${.12+i*.03})`;x.fillRect(xL+w-4,370-h,3,h);x.fillRect(xR,370-h,3,h)}
  for(let i=0;i<7;i++){x.fillStyle=`rgba(70,8,12,${.75-i*.08})`;x.fillRect(80+i*7,330-i*20,140-i*14,12)}
  x.fillStyle=vg(x,280,370,[[0,'rgba(30,2,6,0)'],[1,'rgba(30,2,6,.85)']]);x.fillRect(0,280,300,90)}
function d2(c,u,T){const cl=clamp(u/.7,0,1),gap=138*Math.pow(1-cl,1.4),after=clamp((u-.72)/.28,0,1),sh=REDUCED?0:Math.max(0,1-Math.abs(u-.72)*14)*12,Z=1.45;
  c.save();c.translate(Math.sin(T*41)*sh,Math.cos(T*37)*sh);c.translate(640,375);c.scale(Z,Z);c.translate(-640,-375);
  {const L=layer('dw_d2hall',DW2.w*DW2.z,DW2.h*DW2.z,x=>{x.scale(DW2.z,DW2.z);x.translate(-DW2.x,-DW2.y);dw_d2hallP(x)});c.drawImage(L.c,DW2.x,DW2.y,DW2.w,DW2.h)}
  /* inside: red, and him, pushing */
  if(gap>1){c.save();c.beginPath();c.rect(640-gap,190,gap*2,370);c.clip();const IN=layer('dw_d2in',300*Z,370*Z,x=>{x.scale(Z,Z);dw_d2inP(x)});c.drawImage(IN.c,490,190,300,370);
    c.save();c.translate(640+gap*.25,560);c.scale(-2.3,2.3);c.rotate(-.25);REMAP=()=>'#14060a';NOGLOW=true;try{ZOMBIE_ART.gorrath(c,T*1.6,0,T)}finally{REMAP=null;NOGLOW=false}c.restore();
    zeye(c,640+gap*.25-10,560-62*2.3+4,2.6);zeye(c,640+gap*.25-22,560-62*2.3+4,2.6);c.restore()}
  /* the two leaves, swinging in */
  leaf(c,490,190,150-gap,370,-1,after,rng(31));leaf(c,640+gap,190,150-gap,370,1,after,rng(32));
  for(const x of[565-gap/2,715+gap/2]){c.strokeStyle=OUT;c.lineWidth=5;ell(c,x,380,11*(1-gap/150),12);c.stroke();c.strokeStyle='#8a8a9a';c.lineWidth=2.6;c.stroke()}
  if(gap>1)for(let i=0;i<8;i++){const ph=(T*.9+i*.125)%1;c.fillStyle=`rgba(130,120,130,${(1-ph)*.7})`;ell(c,520+i*34,190+ph*370,1.8,1.8);c.fill()}
  /* the seal takes: the seam, then the runes of the lintel and the jambs, outward from it */
  if(after>0){c.save();c.strokeStyle=`rgba(255,215,140,${after})`;c.lineWidth=2.4;c.beginPath();c.moveTo(640,190);c.lineTo(640,560);c.stroke();glow(c,640,380,220*after,'255,210,130',.35*after);
    c.lineCap='round';for(let b=0;b<4;b++){const a=clamp(after*1.6-b*.18,0,1);if(a<=0)continue;c.beginPath();for(const r of DW2R)if(Math.min(3,(r[4]/110)|0)===b)dw_rune(c,r[0],r[1],r[2],r[3]);c.strokeStyle=`rgba(255,160,70,${.35*a})`;c.lineWidth=5;c.stroke();c.strokeStyle=`rgba(255,232,170,${a})`;c.lineWidth=2;c.stroke()}c.restore()}
  /* the braziers: a coal each while it is open, lit again by the seal */
  DW2B.forEach((b,i)=>{const k=clamp((after-.08-i*.1)/.45,0,1);if(k>0)fire(c,b[0],b[1]-76,1.05*ease.out(k)+.05,T,i);else glow(c,b[0],b[1]-78,22,'255,70,30',.3+.15*Math.sin(T*3+i*2))});
  if(u>.7&&u<.92){const k=clamp((u-.7)/.22,0,1);for(let i=0;i<30;i++){const a=(i*2.4)%TAU,d=k*(60+(i*37)%150);c.globalAlpha=(1-k)*.85;c.drawImage(puff('130,120,130'),640+Math.cos(a)*d*1.3-24,375+Math.sin(a)*d*.9+k*40-24,48,48)}c.globalAlpha=1}
  /* dust shaken down from the lintel by the slam */
  if(u>.7){const k=(u-.7)/.3,R=rng(5);for(let i=0;i<26;i++){const q=k*1.6-R()*.3;if(q<0||q>1)continue;c.fillStyle=`rgba(150,140,160,${(1-q)*.8})`;ell(c,430+R()*420,150+q*q*380+R()*20,1.2+R()*1.6,1.2+R()*1.6);c.fill()}}
  c.restore();if(after>0){c.fillStyle=lin(c,0,0,W,0,[[0,`rgba(255,200,140,${.22*after})`],[.45,'rgba(255,200,140,0)']]);c.fillRect(0,0,W,H)}}
/* 3: where morning touched, the dead lay down: one valley painted twice, living and ruined, the line of morning crossing it.
   Every group of things draws from its own seeded rng, so the two paintings put the same farm, mill, village and toll house in the same place. */
const SLEEP=[];{const R=rng(63);for(let i=0;i<14;i++){const d=R();SLEEP.push({x:120+i*80+R()*30,y:520+d*150,s:1.3+d*1.3,type:['gnaw','brute','skirm','shield','torch','gnaw','shaman'][i%7]})}SLEEP.sort((a,b)=>a.y-b.y)}
const DW3RD=STORY_ART.kit.road([[560,770,120],[598,690,92],[640,620,66],[700,560,46],[790,505,30],[890,462,20],[990,430,12],[1064,414,6]]);
/* the houses whose folk come out when the light reaches them: x, y, width, wall height, kind of folk, which way, how far */
const DW3HOME=[[150,652,96,58,1,-1,46],[300,524,46,30,6,-1,26],[640,546,44,28,5,-1,30],[812,548,42,27,2,1,28],[722,505,34,22,7,-1,20],[884,508,32,21,0,1,18],[730,612,48,30,3,-1,0]];
const DW3SMK=[];
function dw_minicastle(x,X,Y,s,dead){x.save();x.translate(X,Y);x.scale(s,s);const wl=dead?'#4a3a40':'#eeeaf2',wd=dead?'#2e2228':'#b8b4c8',rf=dead?'#2a1a1e':'#4a6ab0';
  const tw=(cx,h,r,broken)=>{x.fillStyle=lin(x,cx-r,0,cx+r,0,[[0,wl],[1,wd]]);x.beginPath();x.moveTo(cx-r,0);x.lineTo(cx-r,-h);if(broken){x.lineTo(cx-r*.4,-h+6);x.lineTo(cx,-h-4);x.lineTo(cx+r*.5,-h+8)}x.lineTo(cx+r,-h);x.lineTo(cx+r,0);x.closePath();x.fill();x.strokeStyle=OUT;x.lineWidth=2;x.stroke();
    if(!broken){poly(x,[cx-r-3,-h,cx,-h-r*2.4,cx+r+3,-h]);fs(x,rf,OUT,2);line(x,cx,-h-r*2.4,cx,-h-r*2.4-12,OUT,1.6);if(!dead){poly(x,[cx,-h-r*2.4-12,cx+10,-h-r*2.4-9,cx,-h-r*2.4-6]);fs(x,'#e8574b',OUT,1)}}
    x.fillStyle=dead?'#ff4a2a':'#3a3450';x.fillRect(cx-2,-h*.6,4,7)};
  x.fillStyle=lin(x,-70,0,70,0,[[0,wl],[1,wd]]);x.fillRect(-64,-26,128,26);x.strokeStyle=OUT;x.lineWidth=2;x.strokeRect(-64,-26,128,26);for(let i=-62;i<62;i+=10){if(dead&&(i===-22||i===18||i===28))continue;x.fillStyle=wl;x.fillRect(i,-31,6,6);x.strokeRect(i,-31,6,6)}
  tw(-64,48,10,dead);tw(64,44,10,false);tw(0,72,15,dead);tw(-28,54,9,false);tw(30,58,9,dead);x.fillStyle=dead?'#1a0c10':'#5a4038';rr(x,-8,-18,16,18,7);x.fill();x.restore()}
function dw_church(x,X,Y,s,dead){x.save();x.translate(X,Y);x.scale(s,s);const wl=dead?'#6e605e':'#f4ecde',wd=dead?'#4a3e3e':'#d6cbb8',rf=dead?['#3e3032','#2a1e20']:['#7a8aa8','#56668a'];
  poly(x,[-30,0,-30,-34,30,-34,30,0]);fs(x,wl,OUT,2.2);poly(x,[-34,-32,0,-56,34,-32]);fs(x,rf[0],OUT,2.2);x.fillStyle=dead?'#140a0c':'#4a4058';for(const wx of[-18,-4,10]){rr(x,wx,-26,7,13,3);x.fill()}
  if(dead){x.fillStyle='#120a0c';poly(x,[6,-46,20,-40,26,-34,14,-36]);x.fill()}
  x.fillStyle=lin(x,24,0,46,0,[[0,wl],[1,wd]]);x.fillRect(24,dead?-64:-74,22,dead?64:74);x.strokeStyle=OUT;x.lineWidth=2.2;x.strokeRect(24,dead?-64:-74,22,dead?64:74);
  if(!dead){poly(x,[22,-74,35,-118,48,-74]);fs(x,rf[1],OUT,2.2);line(x,35,-118,35,-128,OUT,2.4);line(x,31,-124,39,-124,OUT,2.4);rr(x,30,-64,10,12,5);x.fillStyle='#3a3048';x.fill();x.fillStyle='#c8a04a';ell(x,35,-56,3,3);x.fill()}
  else{poly(x,[22,-64,28,-72,34,-66,40,-76,48,-64]);fs(x,'#4a3e3e',OUT,2);rr(x,30,-56,10,12,5);x.fillStyle='#140a0c';x.fill();for(const b of[[56,-2,8,5],[64,0,6,4],[16,0,7,5]]){rr(x,b[0]-b[2]/2,b[1]-b[3],b[2],b[3],1.5);fs(x,'#5a4c4a',OUT,1.4)}}
  x.fillStyle=dead?'#100808':'#6a4428';rr(x,-6,-16,12,16,6);x.fill();x.restore()}
function dw_mill(x,X,Y,s){/* the broken mill of the dead valley */x.save();x.translate(X,Y);x.scale(s,s);poly(x,[-14,0,-9,-50,9,-50,14,0]);fs(x,'#6a5c58',OUT,2);x.fillStyle='rgba(0,0,0,.25)';poly(x,[3,0,3,-50,9,-50,14,0]);x.fill();
  poly(x,[-12,-48,-4,-60,2,-54,12,-48]);fs(x,'#3a2a2a',OUT,2);rr(x,-3.5,-14,7,14,3);fs(x,'#140a0c',OUT,1.4);x.translate(0,-50);for(const a of[.5,2.3]){x.save();x.rotate(a);x.fillStyle='#4a3c34';x.fillRect(2,-3,a>2?14:30,6);x.strokeStyle=OUT;x.lineWidth=1.2;x.strokeRect(2,-3,a>2?14:30,6);x.restore()}
  x.beginPath();x.arc(0,0,3,0,TAU);fs(x,'#3a2a22',OUT,1.2);x.restore()}
function dw_stack(x,X,Y,s,dead){x.save();x.translate(X,Y);x.scale(s,s);x.fillStyle='rgba(30,20,10,.25)';ell(x,3,1,16,4);x.fill();x.beginPath();x.moveTo(-14,0);x.quadraticCurveTo(-15,-20,0,-26);x.quadraticCurveTo(15,-20,14,0);x.closePath();fs(x,dead?'#3a2a24':'#e8c460',OUT,1.8);
  x.strokeStyle=dead?'rgba(0,0,0,.3)':'rgba(150,100,30,.45)';x.lineWidth=1.2;x.beginPath();for(let i=-8;i<=8;i+=4){x.moveTo(i,-2);x.lineTo(i*.6,-20)}x.stroke();x.restore()}
function dw_vale(x,dead){const K=STORY_ART.kit,v=(a,b)=>dead?b:a;if(!dead)DW3SMK.length=0;
  /* the sky */
  if(!dead){x.fillStyle=vg(x,0,H,[[0,'#4a74b8'],[.38,'#f4a77a'],[.52,'#ffd89a'],[1,'#ffe8c0']]);x.fillRect(0,0,W,H);x.fillStyle=rad(x,140,330,500,[[0,'rgba(255,240,200,.9)'],[.2,'rgba(255,220,150,.45)'],[1,'rgba(255,220,150,0)']]);x.fillRect(0,0,W,H);x.fillStyle='#fff6da';ell(x,140,330,40,40);x.fill()}
  else{x.fillStyle=vg(x,0,H,[[0,'#0c050e'],[.34,'#26091a'],[.52,'#4a1420'],[1,'#1e080e']]);x.fillRect(0,0,W,H);const Rs=rng(2);for(let i=0;i<160;i++){x.fillStyle=`rgba(255,220,220,${Rs()*.6})`;ell(x,Rs()*W,Rs()*300,.8,.8);x.fill()}moonDisc(x,1090,140,54,0,.85)}
  {const Rc=rng(5);for(const q of[[420,110,230,40],[760,70,270,44],[1100,190,240,40],[250,200,190,30],[960,270,200,30],[560,250,170,26]])cloud(x,q[0],q[1],q[2],q[3],Rc,v('#fff4e6','#22101a'),v('#f8c8a8','#4a1620'),v('rgba(214,150,170,.7)','rgba(6,0,4,.55)'))}
  /* the mountains, the far hills with their woods and a castle */
  range(x,0,W,370,[[160,90,180],[420,120,200],[700,80,170],[960,110,190],[1200,90,170]],v(['#7a8ac0','#a8b4d8','rgba(40,50,110,.3)','rgba(40,50,110,.2)'],['#3a1a2a','#24101a','rgba(0,0,0,.35)','rgba(0,0,0,.3)']),v(100,0),v('255,210,170','100,24,34'),rng(61));
  const y1=hills(x,0,W,428,30,wave(31,4),v('#a6cc72','#4a2a2e'),v('#6a9a48','#2e1a1e'));
  {const Rw=rng(7);for(let i=0;i<340;i++){const X=Rw()*W,Y=y1(X)+2+Rw()*34,s=.5+Rw()*.4,a=Rw();if(Y>468)continue;if(!dead){x.fillStyle=a<.5?'#4a7a3a':'#5e8e46';ell(x,X,Y-4*s,4.4*s,4.6*s);x.fill();x.fillStyle='rgba(255,240,190,.3)';ell(x,X-1.4*s,Y-6*s,1.8*s,1.6*s);x.fill()}else{x.strokeStyle='#1e0c10';x.lineWidth=1;x.beginPath();x.moveTo(X,Y);x.lineTo(X,Y-8*s);x.moveTo(X,Y-5*s);x.lineTo(X-3*s,Y-8*s);x.moveTo(X,Y-6*s);x.lineTo(X+3*s,Y-9*s);x.stroke()}}}
  dw_minicastle(x,1150,y1(1150)+6,.62,dead);dw_minicastle(x,250,y1(250)+4,.34,dead);
  /* the valley floor: fields in perspective, hedges */
  hills(x,0,W,500,20,wave(32,4),v('#94c664','#4a2c2a'),v('#5f9a3c','#26141a'));
  x.fillStyle=v('#86b852','#3a2024');x.fillRect(0,540,W,H-540);
  {const Rf=rng(17),cols=v(['#efd06a','#a9cf62','#d9dd7a','#d2a85a','#8fc25c','#e9b85a','#c4d878'],['#5a3a30','#4a3028','#6a4436','#3e2a26','#55382e','#4a3430','#5e4030']);
    for(let i=0;i<150;i++){const y=446+Math.pow(Rf(),1.3)*230,d=(y-440)/280,X=Rf()*1360-40,w=26+d*190,h=4+d*40,sk=(Rf()-.5)*w*.4,ci=(Rf()*7)|0;x.fillStyle=cols[ci];x.globalAlpha=.8;
      x.beginPath();x.moveTo(X,y);x.lineTo(X+w,y+sk*.1);x.lineTo(X+w+sk,y+h);x.lineTo(X+sk,y+h-sk*.1);x.closePath();x.fill();x.globalAlpha=.24;x.strokeStyle=v('#6a8a3a','#1a0c0c');x.lineWidth=1;for(let k=4;k<w;k+=5+d*6){x.beginPath();x.moveTo(X+k,y+sk*.1*k/w);x.lineTo(X+k+sk,y+h-sk*.1+sk*.1*k/w);x.stroke()}}x.globalAlpha=1}
  {const Rh=rng(23);for(let i=0;i<34;i++){let X=Rh()*1280,Y=452+Math.pow(Rh(),1.4)*200;const d=(Y-440)/280,n=20+Rh()*12;for(let k=0;k<n;k++){X+=(2+Rh()*2)*(1+d*3);Y+=(Rh()-.5)*1.4;const r=1.5+d*3.6;if(!dead){x.fillStyle=k%3?'#4f7f34':'#5e9040';ell(x,X,Y,r,r*.8);x.fill()}else if(k%2){x.strokeStyle='#1e0e10';x.lineWidth=1;x.beginPath();x.moveTo(X,Y);x.lineTo(X+(k%4?1:-1)*r,Y-r*1.6);x.stroke()}}}}
  /* the King's Road, its fences */
  K.paintRoad(x,DW3RD,v('#ecd29c','#5a4038'),v('#b98d55','#2e1e1c'),v('rgba(130,95,55,.3)','rgba(0,0,0,.3)'));
  {const Rp=rng(29);for(const sd of[-1,1])for(let s=.02;s<.5;s+=.03){const p=DW3RD.at(s),ox=-p.ty*p.w*.68*sd,oy=p.tx*p.w*.68*sd,h=4+p.w*.16,br=Rp()<.35;if(dead&&br)continue;line(x,p.x+ox,p.y+oy,p.x+ox,p.y+oy-h,OUT,Math.max(1.4,p.w*.05));line(x,p.x+ox,p.y+oy,p.x+ox,p.y+oy-h,v('#8a6a44','#3a2a24'),Math.max(.8,p.w*.03));
    const q=DW3RD.at(s+.03);if(!(dead&&Rp()<.5))line(x,p.x+ox,p.y+oy-h*.6,q.x-q.ty*q.w*.68*sd,q.y+q.tx*q.w*.68*sd-(4+q.w*.16)*.6,v('#8a6a44','#3a2a24'),Math.max(.8,p.w*.025))}}
  /* the farm on the left: house, barn, stacks; the orchard on the right */
  const Rb=rng(41);dw_house(x,300,524,46,30,Rb,{ruin:dead,smoke:DW3SMK,door:1});dw_house(x,374,532,58,36,Rb,{ruin:dead,walls:dead?null:['#b84a3a'],roofs:dead?null:[['#7a5a3a','#9a7a50','#5a3a22']],door:1});
  for(const st of[[228,560,1],[256,568,1.1],[424,578,1.15],[452,586,1.2],[200,574,1]])dw_stack(x,st[0],st[1],st[2],dead);
  {const Ro=rng(43);for(let r=0;r<4;r++)for(let k=0;k<7;k++){const X=1010+k*30+r*14,Y=520+r*20,s=.7+r*.12;if(!dead){roundTree(x,X,Y,s,Ro,'#36602a','#4f8a36','#86c25a');x.fillStyle='#e04a3a';ell(x,X-3*s,Y-12*s,1.3*s,1.3*s);x.fill();ell(x,X+3*s,Y-15*s,1.3*s,1.3*s);x.fill()}else{Ro();Ro();deadTree(x,X,Y,.32*s,'#1a0a0e',rng(r*9+k))}}}
  if(dead)dw_mill(x,480,470,.75);
  /* the village on the road and its church */
  {const Rv=rng(47);for(const h of[[1008,456,18,12],[872,456,20,13],[956,478,24,16],[806,474,26,17],[722,505,34,22],[884,508,32,21],[640,546,44,28],[812,548,42,27]]){dw_house(x,h[0],h[1],h[2],h[3],Rv,{ruin:dead,smoke:DW3SMK,door:1})}}
  dw_church(x,950,522,.85,dead);
  /* the toll house and its post (the bar itself is drawn each frame on the living side) */
  dw_house(x,730,612,48,30,rng(53),{ruin:dead,door:1,walls:dead?null:['#e8dccb'],roofs:dead?null:[['#5a6a8a','#7a8aaa','#3a4a6a']]});
  line(x,692,606,692,578,OUT,5);line(x,692,606,692,578,v('#d8d0c0','#4a3e3a'),2.8);x.fillStyle=v('#c83a2a','#3a2020');x.fillRect(689,584,6,5);
  if(dead){x.save();x.translate(640,622);x.rotate(.22);for(let i=0;i<5;i++){x.fillStyle=i%2?'#4a2a28':'#5a4a46';x.fillRect(i*12-30,-2.5,12,5)}x.strokeStyle=OUT;x.lineWidth=1.2;x.strokeRect(-30,-2.5,60,5);x.restore()}
  else{line(x,700,560,700,592,OUT,2.4);rr(x,695,552,10,10,2);fs(x,'#ffd27a',OUT,1.4)}
  /* the near cottage with its garden, the well, the barn on the right */
  dw_house(x,150,652,96,58,rng(59),{ruin:dead,smoke:DW3SMK,door:1,lw:2.2});
  {const Rg=rng(67);for(let i=0;i<12;i++){const X=60+i*18,lean=dead?(Rg()-.5)*.6:0;if(dead&&Rg()<.3)continue;x.save();x.translate(X,684);x.rotate(lean);line(x,0,0,0,-16,OUT,3.2);line(x,0,0,0,-16,v('#a07a4a','#3a2a24'),1.8);x.restore();if(i<11&&!(dead&&i%3===1)){line(x,X,676,X+18,676,v('#a07a4a','#3a2a24'),2);line(x,X,670,X+18,670,v('#a07a4a','#3a2a24'),2)}}}
  x.save();x.translate(320,664);ell(x,0,0,18,6);fs(x,v('#9a96a8','#4a3e40'),OUT,2);x.fillStyle=v('#5a7aa8','#3a0a10');ell(x,0,-1,12,3.4);x.fill();if(!dead){line(x,-15,0,-15,-30,OUT,3);line(x,15,0,15,-30,OUT,3);poly(x,[-22,-28,0,-42,22,-28]);fs(x,'#b8523a',OUT,2)}else{line(x,-15,0,-13,-20,OUT,3);poly(x,[-14,-20,-4,-26,-8,-18]);fs(x,'#3a2a24',OUT,1.4)}x.restore();
  dw_house(x,1150,672,112,64,rng(71),{ruin:dead,walls:dead?null:['#b84a3a'],roofs:dead?null:[['#7a5a3a','#9a7a50','#5a3a22']],door:1,lw:2.2});
  /* trees */
  {const Rt=rng(73);for(const t of[[40,600,2.2],[92,616,1.7],[1240,612,2.3],[1196,600,1.6],[560,520,1],[420,505,.9],[1080,480,.8],[340,470,.7],[600,470,.7],[980,600,1.6],[470,640,1.5]]){if(!dead)roundTree(x,t[0],t[1],t[2],Rt,'#36602a','#4f8a36','#86c25a');else{Rt();Rt();deadTree(x,t[0],t[1],t[2]*.55,'#1a0a0e',rng(t[0]))}}}
  /* mist on the valley floor */
  {const Rm=rng(79),pf=puff(v('255,244,222','120,30,40'));for(let i=0;i<12;i++){const X=Rm()*W,Y=450+Rm()*90;x.globalAlpha=v(.22,.2);x.drawImage(pf,X-150,Y-14,300,28)}x.globalAlpha=1}
  /* flowers in the meadow, or bones, graves and blood */
  if(!dead){const R2=rng(5);for(let i=0;i<520;i++){const X=R2()*W,Y=560+R2()*160;if(Math.abs(X-(640-(Y-620)*.6))<40+(Y-560)*.4)continue;x.fillStyle=['#fff6d0','#ffd24d','#ff9ac0','#bfefff','#ffffff'][i%5];ell(x,X,Y,1.4+(Y-560)*.008,1.4+(Y-560)*.008);x.fill()}}
  else{const R3=rng(83);for(let i=0;i<34;i++){x.fillStyle='rgba(110,8,12,.55)';ell(x,R3()*W,500+R3()*220,14+R3()*22,4+R3()*5);x.fill()}for(let i=0;i<16;i++){const X=R3()*W,Y=580+R3()*130;if(Math.abs(X-640)<80)continue;tomb(x,X,Y,.5+R3()*.4,(R3()*3)|0,(R3()-.5)*.5)}for(let i=0;i<22;i++)drawSkull(x,R3()*W,560+R3()*150,.35+R3()*.25);
    x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='multiply';x.fillStyle=vg(x,0,x.canvas.height,[[0,'#8a6a7a'],[.55,'#c08a8a'],[1,'#9a6a6a']]);x.fillRect(0,0,x.canvas.width,x.canvas.height);x.restore();x.fillStyle='rgba(30,0,6,.14)';x.fillRect(0,0,W,H)}}
function d3(c,u,T){const e=lerp(-120,W+260,u),fxl=y=>e-(y-H/2)*.35+Math.sin(y*.02+T*2)*16;
  put(c,layer('dw_d3dead',W,H,x=>dw_vale(x,true)),0,0);
  crows(c,T,6,1090,250,120,.8);
  /* the living valley, where the light has been */
  c.save();c.beginPath();c.moveTo(-60,-40);for(let y=-40;y<=H+40;y+=20)c.lineTo(fxl(y),y);c.lineTo(-60,H+40);c.closePath();c.clip();put(c,layer('dw_d3live',W,H,x=>dw_vale(x,false)),0,0);
  if(e>380)STORY_ART.kit.windmill(c,480,470,.75,T);
  for(const s of DW3SMK)if(fxl(s[1])>s[0]+20)smoke(c,s[0],s[1],T,5,12,56,'250,246,240',.45,s[0]*.013,10);
  /* the toll bar goes up */
  {const k=clamp((fxl(606)-700)/160,0,1);c.save();c.translate(692,598);c.rotate(1.25*k*k*(3-2*k));for(let i=0;i<5;i++){c.fillStyle=i%2?'#c83a2a':'#f4ece0';c.fillRect(-i*13-13,-3,13,6)}c.strokeStyle=OUT;c.lineWidth=1.4;c.strokeRect(-65,-3,65,6);c.restore()}
  /* folk come out where the light reaches */
  DW3HOME.forEach((h,i)=>{const k=(fxl(h[1])-h[0])/150;if(k<=0)return;const w=Math.min(1,k),s=h[2]/80+.12,x=h[0]+h[2]*.08*h[5]+h[5]*h[6]*w,y=h[1]+2;c.save();c.translate(x,y);
    if(k<1&&h[6])dw_walker(c,h[4],T*7+i*3,s,h[5]<0);else dw_stander(c,h[4],h[6]?2:0,T+i*.7,s,h[5]<0);c.restore()});
  /* the first cart rolls once the light is on it */
  {const k=clamp((fxl(700)-560)/400,0,1),p=DW3RD.at(.04+k*.2),z=p.w/120;c.save();c.translate(p.x+18,p.y);c.scale(-z*.62,z*.62);c.save();c.translate(-60,0);STORY_ART.kit.wagon(c,k*30,T);c.restore();c.translate(42,0);STORY_ART.kit.horse(c,k*40,T);c.restore()}
  birds(c,T,2,140,50,'rgba(40,40,60,.6)',1);
  c.restore();
  /* the dead: standing in the dark, lying down in the light, flowers where they lay */
  for(const z of SLEEP){const lit=fxl(z.y)-z.x,k=clamp(lit/120,0,1);c.save();c.translate(z.x,z.y);
    if(k<=0){c.scale(z.s,z.s);asDead(()=>ZOMBIE_ART[z.type](c,0,0,T+z.x))}
    else{c.globalAlpha=1-clamp((k-.5)*2,0,1);if(c.globalAlpha>0){c.rotate(k*1.35);c.translate(0,k*10);c.scale(z.s,z.s);asDead(()=>ZOMBIE_ART[z.type](c,0,0,T+z.x))}}c.restore();
    if(k>.3){const g=clamp((k-.3)*1.6,0,1);for(let i=0;i<5;i++){const fx2=z.x-16*z.s+i*8*z.s,fy=z.y+((i*7)%5);c.strokeStyle='#4f8a36';c.lineWidth=1.6;c.beginPath();c.moveTo(fx2,fy);c.lineTo(fx2,fy-10*g*z.s*.6);c.stroke();c.fillStyle=['#fff6d0','#ffd24d','#ff9ac0','#bfefff','#fff'][i];ell(c,fx2,fy-10*g*z.s*.6,2.4*g*z.s*.6,2.4*g*z.s*.6);c.fill()}}}
  /* the line of morning */
  c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(fxl(-40),-40);for(let y=-16;y<=H+40;y+=20)c.lineTo(fxl(y),y);c.save();c.strokeStyle='rgba(255,236,190,.35)';c.lineWidth=16;c.stroke();c.strokeStyle='rgba(255,248,225,.85)';c.lineWidth=5;c.stroke();c.restore();
  /* its glow: one band across the line's mean slant, lit across with a gradient (cheaper than a blur and as soft) */
  {const n=[1/1.06,.35/1.06],a=e,b=H/2,g=c.createLinearGradient(a-n[0]*130,b-n[1]*130,a+n[0]*130,b+n[1]*130);g.addColorStop(0,'rgba(255,214,130,0)');g.addColorStop(.38,'rgba(255,214,130,.2)');g.addColorStop(.5,'rgba(255,236,180,.42)');g.addColorStop(.62,'rgba(255,214,130,.2)');g.addColorStop(1,'rgba(255,214,130,0)');
    c.save();c.globalCompositeOperation='lighter';c.fillStyle=g;c.beginPath();c.moveTo(fxl(-60)-160,-60);c.lineTo(fxl(-60)+160,-60);c.lineTo(fxl(H+60)+160,H+60);c.lineTo(fxl(H+60)-160,H+60);c.closePath();c.fill();c.restore()}}
/* 4: the road holds, but some nights the mountain knocks: a day turning to dusk, the camera drifting toward the mountain.
   Four depths slide at 0.15 (clouds), 0.3 (ranges, the mountain), 0.5 (the farmland and its river) and 0.7 (the town, the road, the towers) */
const DW4RD=STORY_ART.kit.road([[-30,694,60],[200,622,46],[400,588,38],[600,567,32],[800,551,27],[1000,536,23],[1200,520,19],[1350,492,15],[1520,458,10]]);
const DW4RV=STORY_ART.kit.road([[738,452,8],[728,492,11],[714,532,16],[716,566,20],[748,610,26],[800,660,32],[846,740,40]]);
const DW4BR=(()=>{let b=0,d=1e9;for(let s=0;s<1;s+=.002){const e=Math.abs(DW4RD.at(s).x-716);if(e<d){d=e;b=s}}return b})(),DW4WIN={land:[],town:[]},DW4SMK=[],DW4LAMP=[];
function dw_stall(x,X,Y,s,c1,c2,R){x.save();x.translate(X,Y);x.scale(s,s);for(const px of[-20,20]){line(x,px,0,px,-30,OUT,3.4);line(x,px,0,px,-30,'#7a5432',1.8)}
  rr(x,-24,-14,48,14,2);fs(x,'#a07446',OUT,2);for(let i=0;i<7;i++){x.fillStyle=['#e84a3a','#f0c040','#7ac04a','#e88a3a','#c04a8a'][(R()*5)|0];ell(x,-18+i*6,-15,2.6,2.2);x.fill()}
  x.beginPath();x.moveTo(-28,-28);x.lineTo(28,-28);x.lineTo(24,-40);x.lineTo(-24,-40);x.closePath();x.fillStyle=c1;x.fill();x.save();x.clip();x.fillStyle=c2;for(let k=-24;k<28;k+=12)x.fillRect(k,-42,6,16);x.restore();x.strokeStyle=OUT;x.lineWidth=2;x.stroke();
  x.beginPath();for(let k=0;k<7;k++){const xx=-28+k*56/6;x.moveTo(xx,-28);x.arc(xx+4.6,-28,4.6,Math.PI,0,true)}x.fillStyle=c1;x.fill();x.strokeStyle=OUT;x.lineWidth=1.4;x.stroke();x.restore()}
function dw_sheep(x,X,Y,s,f){x.save();x.translate(X,Y);x.scale(s*f,s);line(x,-4,0,-4,-5,OUT,2);line(x,4,0,4,-5,OUT,2);ell(x,0,-8,8,5.5);fs(x,'#f4f0e6',OUT,1.6);ell(x,7,-10,3,2.6);fs(x,'#3a3036',OUT,1.2);x.restore()}
function dw_d4farP(x){const R=rng(11);
  range(x,0,1500,360,[[100,110,190],[360,150,210],[620,100,170],[880,130,190],[1150,90,170]],['#8fa6d4','#b8c8e6','rgba(50,70,140,.3)','rgba(40,60,130,.22)'],120,'255,226,190',R);
  const y=hills(x,0,1500,412,16,wave(21,4),'#7f9ec0','#6a8aa8');
  for(let i=0;i<620;i++){const X=R()*1500,Y=y(X)+3+R()*40;if(Y>452)continue;x.fillStyle=R()<.5?'#5a7a8e':'#4e6e86';x.beginPath();x.moveTo(X,Y-8-R()*5);x.lineTo(X-3.4,Y);x.lineTo(X+3.4,Y);x.closePath();x.fill()}
  x.fillStyle=vg(x,380,460,[[0,'rgba(255,226,190,0)'],[1,'rgba(255,226,190,.55)']]);x.fillRect(0,380,1500,80)}
function dw_d4mtnP(x){const R=rng(13),Q=[[0,420],[40,372],[70,350],[96,322],[118,300],[140,268],[160,244],[178,210],[196,188],[214,164],[232,150],[250,138],[264,128],[280,134],[294,126],[308,132],[326,144],[346,158],[366,182],[388,200],[410,226],[436,250],[458,280],[488,306],[520,336],[556,374],[600,420]];
  const P=()=>{x.beginPath();x.moveTo(Q[0][0],Q[0][1]);for(const q of Q)x.lineTo(q[0],q[1]);x.closePath()};
  P();x.fillStyle=vg(x,126,420,[[0,'#56466a'],[.6,'#6e5e84'],[1,'#8e80a2']]);x.fill();x.save();P();x.clip();
  /* lit faces on the left of each spur, shadow on the right of the summit */
  x.fillStyle='rgba(30,20,50,.34)';x.beginPath();x.moveTo(286,130);x.quadraticCurveTo(330,260,380,420);x.lineTo(600,420);x.lineTo(600,120);x.closePath();x.fill();
  for(const f of[[150,262,60,150],[214,166,40,120],[90,330,40,90],[400,214,40,100]]){x.fillStyle='rgba(255,230,240,.12)';x.beginPath();x.moveTo(f[0],f[1]);x.lineTo(f[0]-f[2],f[1]+f[3]);x.lineTo(f[0]-f[2]*.2,f[1]+f[3]);x.closePath();x.fill()}
  for(let i=0;i<40;i++){const Y=150+R()*260,X0=60+R()*480-(Y-150)*.1,len=24+R()*80,h=4+R()*9;x.fillStyle='rgba(24,14,40,.32)';x.beginPath();x.moveTo(X0,Y);x.lineTo(X0+len,Y+(R()-.5)*4);x.lineTo(X0+len-4,Y+h);x.lineTo(X0+4,Y+h*.8);x.closePath();x.fill();x.strokeStyle='rgba(255,240,245,.22)';x.lineWidth=1.2;x.beginPath();x.moveTo(X0,Y-.8);x.lineTo(X0+len,Y-.8);x.stroke()}
  x.strokeStyle='rgba(24,14,40,.4)';x.lineWidth=1.4;for(let j=0;j<16;j++){let X=120+R()*360,Y=170+R()*80;x.beginPath();x.moveTo(X,Y);for(let k=0;k<7;k++){X+=(R()-.5)*8+(X>285?2:-2);Y+=10+R()*14;x.lineTo(X,Y)}x.stroke()}
  for(let i=0;i<18;i++){const X=80+R()*440,Y=200+R()*200;if(Y<Math.abs(X-280)*.9+130)continue;x.fillStyle=R()<.5?'#4a3c5c':'#5a4c6c';x.beginPath();x.moveTo(X-6,Y);x.lineTo(X-3,Y-7-R()*5);x.lineTo(X+4,Y-6-R()*4);x.lineTo(X+7,Y);x.closePath();x.fill()}
  /* the old stair up to the door, its cairns, a broken watchpost on the shoulder */
  const ZZ=[[200,420],[330,382],[214,334],[338,292],[236,250],[326,214],[280,180]];x.strokeStyle='rgba(30,20,44,.5)';x.lineWidth=4.4;x.beginPath();ZZ.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke();x.strokeStyle='rgba(214,196,206,.55)';x.lineWidth=2.4;x.stroke();
  for(const p of ZZ.slice(1,6)){x.fillStyle='#3a2e4a';ell(x,p[0]+7,p[1]-3,3,2);x.fill();ell(x,p[0]+7,p[1]-6,2,1.6);x.fill()}
  poly(x,[392,214,393,194,398,190,402,196,405,188,410,214]);fs(x,'#4a3e5a',OUT,1.4);poly(x,[150,286,151,270,155,266,158,272,161,264,165,286]);fs(x,'#4a3e5a',OUT,1.2);
  x.fillStyle=vg(x,330,420,[[0,'rgba(255,226,190,0)'],[1,'rgba(255,226,190,.35)']]);x.fillRect(0,330,600,90);x.restore();
  P();x.strokeStyle=OUT;x.lineWidth=2.4;x.stroke();x.strokeStyle='rgba(255,236,240,.3)';x.lineWidth=1.4;x.beginPath();for(let i=1;i<13;i++)i===1?x.moveTo(Q[i][0]+1.5,Q[i][1]+1.5):x.lineTo(Q[i][0]+1.5,Q[i][1]+1.5);x.stroke();
  /* the door: shut, a seam of red */
  x.beginPath();x.moveTo(266,180);x.lineTo(266,160);x.arc(280,160,14,Math.PI,0);x.lineTo(294,180);x.closePath();fs(x,'#241a30',OUT,2);x.strokeStyle='rgba(120,100,140,.8)';x.lineWidth=2;x.beginPath();x.arc(280,160,18,Math.PI,0);x.stroke();
  x.strokeStyle='rgba(255,90,70,.65)';x.lineWidth=1.2;x.beginPath();x.moveTo(280,148);x.lineTo(280,180);x.stroke();
  for(let i=0;i<4;i++){x.globalAlpha=.32;x.drawImage(puff('235,228,240'),150+i*80+R()*20,96+R()*40,120,34)}x.globalAlpha=1}
function dw_d4midP(x){const R=rng(15),K=STORY_ART.kit;x.translate(0,-360);
  hills(x,0,1600,418,14,wave(23,4),'#a8d070','#7aaa4a');x.fillStyle='#7aaa4a';x.fillRect(0,470,1600,110);
  for(let i=0;i<150;i++){const yy=412+Math.pow(R(),1.2)*150,d=(yy-405)/160,X=R()*1640-40,w=20+d*90,h=3+d*14,sk=(R()-.5)*w*.4;x.fillStyle=['#efd06a','#a9cf62','#d9dd7a','#d2a85a','#8fc25c','#e9b85a','#c4d878'][(R()*7)|0];x.globalAlpha=.8;poly(x,[X,yy,X+w,yy+sk*.1,X+w+sk,yy+h,X+sk,yy+h-sk*.1]);x.fill()}x.globalAlpha=1;
  for(let i=0;i<40;i++){let X=R()*1600,Y=414+Math.pow(R(),1.3)*140;const d=(Y-405)/160;x.fillStyle='#4f7f34';for(let k=0;k<20;k++){X+=(2+R()*2)*(1+d*2);Y+=(R()-.5)*1.2;ell(x,X,Y,1.3+d*2.2,1.1+d*1.8);x.fill()}}
  /* the river, out of the hills under the mountain */
  const rv=K.road([[1620,398,6],[1400,410,8],[1180,430,10],[1000,428,11],[860,446,12],[760,452,13],[640,470,14],[480,476,15],[300,500,17],[120,520,19],[-40,540,21]]);
  {const P=rv.P;for(const q of[[1.5,'#6a8a4a'],[1,'#5f9fd2'],[.4,'#8ac0ea']]){x.strokeStyle=q[1];for(let i=1;i<P.length;i++){x.lineWidth=P[i][2]*q[0];x.beginPath();x.moveTo(P[i-1][0],P[i-1][1]);x.lineTo(P[i][0],P[i][1]);x.stroke()}}
    x.strokeStyle='rgba(255,250,220,.6)';x.lineWidth=1;x.setLineDash([5,9]);x.beginPath();P.forEach((p,i)=>i?x.lineTo(p[0],p[1]-1):x.moveTo(p[0],p[1]-1));x.stroke();x.setLineDash([])}
  for(const b of[[440,480],[1060,428]]){x.save();x.translate(b[0],b[1]);rr(x,-14,-3,28,6,2);fs(x,'#c8c4d4',OUT,1.2);x.beginPath();x.arc(0,3,5,Math.PI,0);x.fillStyle='#4a6a8a';x.fill();x.restore()}
  /* farms, a village and its church, orchards */
  for(const f of[[180,470,10],[330,452,8],[600,438,8],[840,430,7],[1240,424,7],[1420,418,6],[1000,452,9],[100,500,12]])for(let i=0;i<3;i++)dw_house(x,f[0]+(i-1)*f[2]*1.3,f[1]-i*f[2]*.12,f[2]*(.9+R()*.3),f[2]*.62,R,{lw:Math.max(.6,f[2]*.06)});
  x.save();x.translate(1110,446);x.scale(.32,.32);x.fillStyle='#f0e8da';x.fillRect(-26,-30,52,30);x.strokeStyle=OUT;x.lineWidth=4;x.strokeRect(-26,-30,52,30);poly(x,[-30,-30,0,-50,30,-30]);fs(x,'#7a8aa8',OUT,4);x.fillStyle='#f0e8da';x.fillRect(22,-70,20,70);x.strokeRect(22,-70,20,70);poly(x,[20,-70,32,-110,44,-70]);fs(x,'#56668a',OUT,4);x.restore();
  for(let i=0;i<160;i++){const X=R()*1600,Y=420+Math.pow(R(),1.2)*120,d=(Y-405)/160;roundTree(x,X,Y,.35+d*.6,R,'#36602a','#4f8a36','#86c25a')}
  x.fillStyle=vg(x,400,470,[[0,'rgba(255,230,190,.5)'],[1,'rgba(255,230,190,0)']]);x.fillRect(0,400,1600,70)}
function dw_d4landP(x){const R=rng(17),K=STORY_ART.kit;x.translate(0,-360);DW4WIN.land.length=0;DW4SMK.length=0;DW4LAMP.length=0;
  const gy=X=>478-X*.034+Math.sin(X*.006+1)*10+Math.sin(X*.017)*4;
  x.beginPath();x.moveTo(-10,730);for(let X=-10;X<=1510;X+=6)x.lineTo(X,gy(X));x.lineTo(1510,730);x.closePath();x.fillStyle=vg(x,420,720,[[0,'#a2d26a'],[.4,'#8cc256'],[1,'#5e9a3a']]);x.fill();
  x.strokeStyle='rgba(60,100,40,.35)';x.lineWidth=2;x.beginPath();for(let X=-10;X<=1510;X+=6)X<-9?x.moveTo(X,gy(X)):x.lineTo(X,gy(X));x.stroke();
  for(let i=0;i<120;i++){const y=gy(0)-30+Math.pow(R(),1.1)*260,X=R()*1540-20;if(y<gy(X)+4)continue;const d=(y-430)/290,w=30+d*170,h=5+d*36,sk=(R()-.5)*w*.4;x.fillStyle=['#efd06a','#a9cf62','#d9dd7a','#d2a85a','#8fc25c','#e9b85a','#c4d878'][(R()*7)|0];x.globalAlpha=.7;poly(x,[X,y,X+w,y+sk*.1,X+w+sk,y+h,X+sk,y+h-sk*.1]);x.fill();
    x.globalAlpha=.2;x.strokeStyle='#6a8a3a';x.lineWidth=1;for(let k=4;k<w;k+=6+d*6){x.beginPath();x.moveTo(X+k,y+sk*.1*k/w);x.lineTo(X+k+sk,y+h-sk*.1+sk*.1*k/w);x.stroke()}}x.globalAlpha=1;
  for(let i=0;i<30;i++){let X=R()*1500,Y=gy(X)+8+Math.pow(R(),1.3)*220;const d=(Y-430)/290;x.fillStyle='#4f7f34';for(let k=0;k<22;k++){X+=(2+R()*2)*(1+d*3);Y+=(R()-.5)*1.4;ell(x,X,Y,1.6+d*4,1.3+d*3);x.fill()}}
  /* the river coming down under the road, its bridge */
  {const P=DW4RV.P;for(const q of[[1.5,'#5a8a3e'],[1,'#5f9fd2'],[.45,'#8ac0ea']]){x.strokeStyle=q[1];x.lineCap='round';for(let i=1;i<P.length;i++){x.lineWidth=P[i][2]*q[0];x.beginPath();x.moveTo(P[i-1][0],P[i-1][1]);x.lineTo(P[i][0],P[i][1]);x.stroke()}}}
  /* the road */
  K.paintRoad(x,DW4RD,'#ecd29c','#b98d55','rgba(130,95,55,.3)');
  {const a=DW4RD.at(DW4BR-.022),b=DW4RD.at(DW4BR+.022);for(const sd of[-1,1]){const p1=[a.x-a.ty*a.w*.62*sd,a.y+a.tx*a.w*.62*sd],p2=[b.x-b.ty*b.w*.62*sd,b.y+b.tx*b.w*.62*sd];line(x,p1[0],p1[1],p2[0],p2[1],OUT,7);line(x,p1[0],p1[1],p2[0],p2[1],'#c8c4d4',4.4);line(x,p1[0],p1[1]-1.4,p2[0],p2[1]-1.4,'#e8e4f0',1.4)}
    x.beginPath();x.arc((a.x+b.x)/2+4,(a.y+b.y)/2+a.w*.62+6,8,Math.PI,0);x.fillStyle='#3a5a7a';x.fill();x.strokeStyle=OUT;x.lineWidth=1.6;x.stroke()}
  /* walls, milestones and lamps along it */
  for(let s=.05;s<.98;s+=.065){const p=DW4RD.at(s),sd=1,lx=p.x-p.ty*p.w*.7*sd,ly=p.y+p.tx*p.w*.7*sd,h=10+p.w*.5;if(Math.abs(s-DW4BR)<.04)continue;line(x,lx,ly,lx,ly-h,OUT,Math.max(2,p.w*.07));line(x,lx,ly,lx,ly-h,'#4a4050',Math.max(1,p.w*.04));rr(x,lx-p.w*.06,ly-h-p.w*.1,p.w*.12,p.w*.12,1);fs(x,'#ffe2a0',OUT,1.2);DW4LAMP.push([lx,ly-h-p.w*.04,p.w])}
  for(let s=.1;s<.95;s+=.16){const p=DW4RD.at(s),lx=p.x+p.ty*p.w*.68,ly=p.y-p.tx*p.w*.68;rr(x,lx-p.w*.06,ly-p.w*.22,p.w*.12,p.w*.22,p.w*.05);fs(x,'#d8d4e0',OUT,1.2)}
  /* the town round the castle: behind it on the hill, a church */
  for(const h of[[-6,506,30,20],[24,496,26,17],[318,504,30,20],[352,496,26,17],[386,508,28,18]])dw_house(x,h[0],h[1],h[2],h[3],R,{win:DW4WIN.land,smoke:DW4SMK,door:1});
  x.save();x.translate(340,476);x.scale(.5,.5);x.fillStyle='#f4ecde';x.fillRect(-30,-34,60,34);x.strokeStyle=OUT;x.lineWidth=3;x.strokeRect(-30,-34,60,34);poly(x,[-34,-32,0,-56,34,-32]);fs(x,'#7a8aa8',OUT,3);x.fillStyle='#f4ecde';x.fillRect(24,-74,22,74);x.strokeRect(24,-74,22,74);poly(x,[22,-74,35,-118,48,-74]);fs(x,'#56668a',OUT,3);line(x,35,-118,35,-130,OUT,3);line(x,30,-125,40,-125,OUT,3);x.fillStyle='#4a4058';rr(x,30,-64,10,12,5);x.fill();x.restore();DW4WIN.land.push([354,445,5,6]);
  /* farms on the right: houses, a barn, stacks, an orchard, a flock */
  for(const h of[[1250,612,56,34],[1318,620,64,40],[1060,640,44,28]])dw_house(x,h[0],h[1],h[2],h[3],R,{win:DW4WIN.land,smoke:DW4SMK,door:1,walls:h[2]===64?['#b84a3a']:null,roofs:h[2]===64?[['#7a5a3a','#9a7a50','#5a3a22']]:null});
  for(const st of[[1180,640,1.2],[1206,648,1.3],[1390,660,1.4],[1420,668,1.5]])dw_stack(x,st[0],st[1],st[2],false);
  for(let r=0;r<3;r++)for(let k=0;k<6;k++){const X=1360+k*24+r*10,Y=560+r*18,s=.7+r*.1;roundTree(x,X,Y,s,R,'#36602a','#4f8a36','#86c25a');x.fillStyle='#e04a3a';ell(x,X-3*s,Y-12*s,1.2*s,1.2*s);x.fill()}
  for(let i=0;i<14;i++)dw_sheep(x,920+R()*200,610+R()*60,.9+R()*.3,R()<.5?1:-1);
  /* trees, near and far; a fence along the near side of the road */
  const trees=[];for(let i=0;i<90;i++){const X=R()*1500,y=gy(X)+4+Math.pow(R(),1.2)*250,d=(y-430)/290;if(Math.abs(y-(DW4RD.at(clamp((X+30)/1550,0,1)).y))<36)continue;if(X<300&&y<540)continue;trees.push([X,y,.6+d*1.5])}
  for(const t of[[460,470],[520,462],[790,452],[860,448],[700,452],[760,446]])trees.push([t[0],t[1],.8]);
  trees.sort((a,b)=>a[1]-b[1]);for(const t of trees)roundTree(x,t[0],t[1],t[2],R,'#36602a','#4f8a36','#86c25a');
  for(let s=.0;s<.6;s+=.025){const p=DW4RD.at(s),q=DW4RD.at(s+.025),o=p.w*.8,oq=q.w*.8;if(Math.abs(s-DW4BR)<.04)continue;const a=[p.x+p.ty*o,p.y-p.tx*o+p.w*.9],b=[q.x+q.ty*oq,q.y-q.tx*oq+q.w*.9];line(x,a[0],a[1],a[0],a[1]-p.w*.3,OUT,2.4);line(x,a[0],a[1],a[0],a[1]-p.w*.3,'#9a7448',1.4);line(x,a[0],a[1]-p.w*.22,b[0],b[1]-q.w*.22,'#9a7448',1.6)}
  for(let i=0;i<260;i++){const X=R()*1500,Y=640+R()*80;x.fillStyle=['#fff6d0','#ffd24d','#ff9ac0','#bfefff'][i%4];ell(x,X,Y,1.6,1.6);x.fill()}}
/* in front of the castle: the market and the nearest houses (drawn after the castle) */
function dw_d4townP(x){const R=rng(19);x.translate(0,-500);DW4WIN.town.length=0;
  x.fillStyle='rgba(200,170,120,.55)';ell(x,250,566,130,26);x.fill();x.strokeStyle='rgba(150,110,70,.4)';x.lineWidth=1.2;for(let i=0;i<30;i++){const X=140+R()*220,Y=550+R()*32;x.beginPath();x.moveTo(X,Y);x.lineTo(X+6,Y);x.stroke()}
  dw_stall(x,170,566,.9,'#e84a3a','#f4ece0',R);dw_stall(x,232,558,.85,'#3a6ab8','#f4ece0',R);dw_stall(x,300,566,.9,'#e8b83a','#f4ece0',R);dw_stall(x,360,580,.95,'#4a9a5a','#f4ece0',R);
  for(const b of[[200,580],[268,584],[330,590]]){rr(x,b[0]-6,b[1]-12,12,12,3);fs(x,'#9a6a3a',OUT,1.6);line(x,b[0]-6,b[1]-8,b[0]+6,b[1]-8,'#5a5a6a',1.2)}
  for(const b of[[214,586],[288,590]]){rr(x,b[0]-8,b[1]-10,16,10,1.5);fs(x,'#b08a50',OUT,1.6)}
  x.save();x.translate(250,548);rr(x,-4,-26,8,26,2);fs(x,'#d8d4e0',OUT,1.6);rr(x,-10,-20,20,5,2);fs(x,'#d8d4e0',OUT,1.6);rr(x,-9,0,18,5,2);fs(x,'#c8c4d4',OUT,1.6);x.restore();
  for(const h of[[20,600,52,34],[86,588,40,26],[-24,592,40,26]])dw_house(x,h[0],h[1],h[2],h[3],R,{win:DW4WIN.town,door:1,lw:2})}
function dw_d4lit(c,list){c.fillStyle='rgba(255,200,110,.3)';c.beginPath();for(const w of list){c.moveTo(w[0]+w[2]*2.3,w[1]+w[3]/2);c.ellipse(w[0]+w[2]/2,w[1]+w[3]/2,w[2]*1.8,w[3]*1.6,0,0,TAU)}c.fill();c.fillStyle='#ffc65a';for(const w of list)c.fillRect(w[0],w[1],w[2],w[3])}
const DW4CROWD=[[150,592,0,1],[186,600,5,-1],[218,596,1,1],[262,600,6,1],[300,602,2,-1],[334,606,7,1],[120,600,4,1]];
const DW4TRAV=[];{const R=rng(5);for(let i=0;i<12;i++)DW4TRAV.push({ph:i/12+R()*.05,dir:i%3===0?-1:1,kind:i===4?6:(R()*8)|0,sp:.01+R()*.008,lane:R()-.5})}
function d4(c,u,T){const pan=u*150,dusk=clamp((u-.3)/.5,0,1),kn=u>.74?(u-.74)/.26:-1;let shk=0;
  if(kn>=0)for(let i=0;i<3;i++){const t0=i*.22,p=(kn-t0)/.1;if(p>0&&p<1)shk=Math.max(shk,1-p)}
  c.save();if(!REDUCED&&shk)c.translate(Math.sin(T*60)*shk*3,0);
  const sky=vg(c,0,H,[[0,lerpCol('#5d9be0','#1c1a40',dusk)],[.45,lerpCol('#a9cdf0','#8a4a6a',dusk)],[.6,lerpCol('#ffe2b6','#f08a5a',dusk)],[1,lerpCol('#f2c48a','#5a3040',dusk)]]);c.fillStyle=sky;c.fillRect(0,0,W,H);
  if(dusk>.3){c.fillStyle=`rgba(255,255,255,${(dusk-.3)*.8})`;const R=rng(3);for(let i=0;i<60;i++){ell(c,R()*W,R()*260,.9,.9);c.fill()}}
  /* the sun going down behind the far range */
  {const sx=300-pan*.15,sy=lerp(250,420,dusk);dw_glows(c,dusk<.5?'255,240,200':'255,154,90',[[sx,sy,260,.36]]);c.fillStyle=lerpCol('#fff6da','#ffb070',dusk);ell(c,sx,sy,34,34);c.fill()}
  /* clouds, white by day and rose at dusk */
  {const ox=-((pan*.15+T*3)%1800),A=layer('dw_d4cl',1800,260,x=>{const R=rng(33);for(let i=0;i<11;i++)cloud(x,60+i*165+R()*60,60+R()*120,120+R()*170,24+R()*22,R,'#ffffff','#f2e2da','rgba(200,180,200,.7)')}),B=layer('dw_d4cl2',1800,260,x=>{const R=rng(33);for(let i=0;i<11;i++)cloud(x,60+i*165+R()*60,60+R()*120,120+R()*170,24+R()*22,R,'#ffd0b8','#e0708a','rgba(120,60,110,.7)')});
    c.globalAlpha=.92*(1-dusk);put(c,A,ox,0);put(c,A,ox+1800,0);if(dusk>0){c.globalAlpha=.92*dusk;put(c,B,ox,0);put(c,B,ox+1800,0)}c.globalAlpha=1}
  c.save();c.translate(-pan*.3,0);
  put(c,layer('dw_d4far',1500,460,dw_d4farP),0,0);
  /* the mountain, quiet... until it knocks */
  const kx=1170,ky=300;put(c,layer('dw_d4mtn',600,420,dw_d4mtnP),kx-280,ky-150);
  if(kn>=0)for(let i=0;i<3;i++){const p=(kn-i*.22)/.18;if(p>0&&p<1){glow(c,kx,ky+10,140*p+40,'255,40,30',.7*(1-p));c.strokeStyle=`rgba(255,90,70,${(1-p)*.8})`;c.lineWidth=3;ell(c,kx,ky+20,60+p*160,(60+p*160)*.3);c.stroke()}}
  c.restore();
  /* the farmland and its river, its mills */
  c.save();c.translate(-pan*.5,0);put(c,layer('dw_d4mid',1600,220,dw_d4midP),0,360);STORY_ART.kit.windmill(c,560,440,.5,T);STORY_ART.kit.windmill(c,1010,432,.45,T+2);STORY_ART.kit.windmill(c,240,462,.55,T+1);
  if(dusk>.45){const a=(dusk-.45)*1.4;dw_glows(c,'255,190,100',[[180,466],[330,448],[600,434],[840,426],[1000,448],[100,496],[1240,420]].map(f=>[f[0],f[1],7,.8*Math.min(1,a)]))}c.restore();
  c.save();c.translate(-pan*.7,0);
  put(c,layer('dw_d4land',1500,360,dw_d4landP),0,360);
  for(let i=0;i<9;i++){const s=((i/9+T*.02)%1),p=DW4RV.at(.15+s*.8);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=1.4;c.beginPath();c.moveTo(p.x-p.w*.2,p.y);c.lineTo(p.x+p.w*.15,p.y+1);c.stroke()}
  for(const s of DW4SMK)smoke(c,s[0],s[1],T,5,10,50,'250,246,240',.4,s[0]*.01,8);
  castle(c,170,520,1,T,dusk>.4);
  put(c,layer('dw_d4town',460,160,dw_d4townP),0,500);
  ORDER.forEach((k,i)=>{const x=430+i*190,y=560-i*28;c.save();c.translate(x,y);c.scale(1.15,1.15);asLiving(()=>drawTower(c,k,3,{t:T+i,fire:0,aim:-.5,tilt:.25,br:'a'}));c.restore()});
  /* travellers on the road again */
  const list=[];for(const q of DW4TRAV){const s=((q.ph+T*q.sp*q.dir)%1+1)%1,p=DW4RD.at(.03+s*.94);list.push({q,p,s})}
  {const t=(.15+u*.08)%1;list.push({hero:0,p:{x:lerp(260,1100,t),y:lerp(640,560,t)-Math.sin(t*3)*20,w:46}});for(let i=1;i<3;i++){const t2=(.15+i*.12+u*.08)%1;list.push({hero:i,p:{x:lerp(260,1100,t2),y:lerp(640,560,t2)-Math.sin(t2*3)*20,w:40}})}}
  list.sort((a,b)=>a.p.y-b.p.y);
  for(const o of list){const p=o.p;c.save();if(o.hero!==undefined){const s=lerp(.9,.5,(p.x-260)/840);c.translate(p.x,p.y);c.scale(s,s);if(o.hero===0){STORY_ART.kit.wagon(c,T*3,T);c.translate(100,0);STORY_ART.kit.horse(c,T*6,T)}else HERO_ART[HKEYS[o.hero]](c,T*6+o.hero,0,T);c.restore();continue}
    const q=o.q,z=Math.min(p.w/40,1.1),x=p.x-p.ty*q.lane*p.w*.5,y=p.y+p.tx*q.lane*p.w*.25,fade=Math.min(1,o.s/.04,(1-o.s)/.04);c.globalAlpha=fade;c.translate(x,y);c.fillStyle='rgba(40,30,20,.22)';ell(c,0,1,(q.kind===6?30:8)*z,2.4*z);c.fill();
    if(q.kind===6){c.scale(z*.36*q.dir,z*.36);c.save();c.translate(-60,0);STORY_ART.kit.wagon(c,T*3,T);c.restore();c.translate(42,0);STORY_ART.kit.horse(c,T*6.5,T)}
    else dw_walker(c,q.kind,T*7+q.ph*20,z,q.dir<0);c.restore()}
  /* the market: busy by day; when the mountain knocks, everyone turns to look */
  DW4CROWD.forEach((m,i)=>{c.save();c.translate(m[0],m[1]);const look=kn>=0&&kn>i*.025;dw_stander(c,m[2],look?(i%3?1:0):(i%4===1?2:0),T+i*.6,.95,look?false:m[3]<0);c.restore()});
  c.restore();
  /* the birds take off at the first knock */
  if(kn>=0){for(let i=0;i<9;i++){const p=clamp(kn*1.6-i*.03,0,1);if(p<=0)continue;const x=900+i*30-p*500,y=420-p*300+Math.sin(T*10+i)*6;c.strokeStyle='rgba(30,30,50,.8)';c.lineWidth=1.8;const f=Math.sin(T*16+i)*4;c.beginPath();c.moveTo(x-7,y-f);c.quadraticCurveTo(x-3,y-2,x,y);c.quadraticCurveTo(x+3,y-2,x+7,y-f);c.stroke()}}
  else birds(c,T,1,170,40,'rgba(40,40,60,.5)',.8);
  if(dusk>0){c.fillStyle=`rgba(40,20,60,${dusk*.28})`;c.fillRect(0,0,W,H)}
  /* the windows and the road's lamps come on */
  if(dusk>.35){const a=Math.min(1,(dusk-.35)*2);c.save();c.translate(-pan*.7,0);c.globalAlpha=a;dw_d4lit(c,DW4WIN.land);dw_d4lit(c,DW4WIN.town);c.globalAlpha=1;
    dw_glows(c,'255,200,110',DW4LAMP.map(l=>[l[0],l[1],l[2]*.7+8,.55*a]));c.restore()}
  c.restore()}
function lerpCol(a,b,t){const p=s=>[parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)],x=p(a),y=p(b);return`rgb(${x.map((v,i)=>Math.round(v+(y[i]-v)*t)).join(',')})`}

/* ---------- what the graphics pass adds ---------- */
const L=GFX.look,A=GFX.AMB;
const fx2=[
  {look:()=>L('dead',{gain:[1.08,.92,.86],sat:.95,con:.32,vig:.5,fa:.08,thr:.6,dark:.8}),ray:()=>({x:760,y:260,a:.1,c:[1,.25,.18],r:800}),amb:A.ash,shake:()=>REDUCED?0:.12,
    lights:(li,u,t)=>{li(760,300,320,GFX.RED,.6,0);li(760,80,260,GFX.RED,.45,0);const run=t*260,fo=((run*.13)%1600)-1600,wo=((run*.62)%1600)-1600;   /* the burning foothills and the camp's fires, streaming past */
      for(const q of HW_FOOT)for(const k of[0,1600]){const x=fo+k+q[0];if(x>-60&&x<W+60)li(x,370+q[1],80,GFX.FIRE,.4,.2)}
      for(const q of HW_CAMP)for(const k of[0,1600]){const x=wo+k+q[0];if(x>-60&&x<W+60)li(x,410+q[1],120,GFX.FIRE,.5,.2)}},sparks:(S)=>{S.embers(760,300,20,10,30*S.m,S.dt,[1,.3,.2],260)}},
  {look:u=>L('dead',{lift:[.01,.012,.03],gain:[1-.04*u,.98-.06*u,1.04-.14*u],sat:.85,con:.3,vig:.55,fog:[.2,.2,.28],fa:.1,thr:.6,dark:.85}),
    lights:(li,u,t)=>{const age=clamp(u/.78,0,1);DG.forEach(g=>{if(g.s>0)return;const gone=clamp((age-(g.i/5))*5,0,1);if(gone>=1)return;const y=560+g.z*140-6,s=1.4+g.z*1.9;for(const sx of[-1,1])li(640+sx*(140+g.z*240),y-15*s,130+g.z*90,GFX.FIRE,.5*(1-gone),.2)});
      for(const q of HW_TORCH)li(q[0],q[1]-22,150,GFX.FIRE,.45*(1-age*.45),.2);   /* the torches on the pillars */
      const cr=clamp((u-.78)/.22,0,1);if(cr>0)li(640,380,360,GFX.RED,.8*cr,0);li(640,380,240,[1,.7,.4],.3*(1-age),0)},
    ray:u=>{const cr=clamp((u-.78)/.22,0,1);return cr>0?{x:640,y:380,a:.22*cr,c:[1,.3,.2],r:900}:null},amb:{v:[2,8],w:10,tw:0,s:2,a:[.7,.7,.8],b:[.5,.5,.6],al:.35,n:.5},
    sparks:(S,u)=>{const cr=clamp((u-.78)/.22,0,1);if(cr>0&&S.dt>0){const n=S.cnt(20*cr*S.m*S.dt);for(let i=0;i<n;i++)S.spark(640+S.R(-6,6),S.R(200,540),S.R(-40,40),S.R(-20,20),S.R(.4,1),S.R(1.5,3),200,[1,.4,.25],1)}}},
  (()=>{const gv=u=>(u-.5)/.5,G2={look:()=>L('dead',{gain:[1.1,.9,.88],sat:.9,con:.34,vig:.5,fa:.14,thr:.55,dark:.85}),ray:u=>({x:880,y:lerp(560,250,ease.out(clamp(u*1.25,0,1))),a:.09,c:[1,.22,.16],r:1000}),amb:A.ash,
    lights:(li,u)=>{li(880,lerp(560,250,ease.out(clamp(u*1.25,0,1))),420,GFX.RED,.4,0);li(640,300,200,GFX.RED,.4,0);
      for(const q of HW_H3LAMP)li(q[0],q[1],90,GFX.FIRE,.45,.1);li(1071,659,140,GFX.FIRE,.5,.1);for(const q of[[254,484],[342,484],[167,438],[1001,480]])li(q[0],q[1],70,GFX.RED,.4,0);   /* lanterns, the chapel's windows, the open tomb */for(const r of RISERS){const p=clamp((u-r.t0)/.3,0,1);if(p>0)li(r.x,r.y,60*r.s,GFX.RED,.5*Math.min(1,p*4)*(1-p*.5),.1)}},
    sparks:(()=>{const fired=new Set();return(S,u)=>{if(u<.05)fired.clear();for(const r of RISERS){const p=(u-r.t0)/.3;if(p>.2&&!fired.has(r)){fired.add(r);for(let i=0;i<26*S.m;i++){const a=S.R(Math.PI*1.1,Math.PI*1.9),s=S.R(60,200)*r.s*.6;S.spark(r.x,r.y,Math.cos(a)*s,Math.sin(a)*s,S.R(.4,.9),S.R(1.5,3)*r.s*.6,400,[.45,.3,.22],1.5)}}}}})()};return{
    look:u=>u<.5?L('map',{dark:.35+u*.9,vig:.5,sat:.95,con:.28,cloud:.08,thr:.6,gain:[1.04+u*.1,.98-u*.1,.96-u*.12]}):G2.look(gv(u)),
    cam:u=>u<.5?tcam(u/.5):null,mask:u=>u<.5?{key:'map',draw:GFX.mapWater,ms:[MW/W,MH/H]}:null,
    ray:(u,t)=>u<.5?(()=>{const d=DOOR();return{x:d[0],y:d[1],a:.12,c:[1,.25,.18],r:1500}})():G2.ray(gv(u)),
    lights:(li,u,t)=>{if(u>=.5){G2.lights(li,gv(u),t);return}const a=u/.5,R=ROT_R(a),d=DOOR();li(d[0],d[1],420,GFX.RED,.6,0);if(R>0&&R<2900)for(let i=0;i<24;i++){const th=i/24*TAU;li(d[0]+Math.cos(th)*R,d[1]+Math.sin(th)*R*.78,260,GFX.RED,.55,.4)}},
    amb:GFX.AMB.ash,
    sparks:(S,u,t)=>{if(u>=.5){G2.sparks(S,gv(u),t);return}const R=ROT_R(u/.5),d=DOOR();if(R<=0||R>=2900||S.dt<=0)return;const n=S.cnt(160*S.m*S.dt);for(let i=0;i<n;i++){const th=S.R(0,TAU);S.spark(d[0]+Math.cos(th)*R,d[1]+Math.sin(th)*R*.78,Math.cos(th)*S.R(20,90),-S.R(40,160),S.R(.6,1.4),S.R(3,6),-20,[1,.35,.18],.5)}}}})(),
  {look:()=>L('dead',{sat:.8,con:.36,vig:.55,fa:.18,thr:.55,dark:.9}),cam:u=>{const z=lerp(1.75,1,ease.out(u));return{x:640-640/z,y:560-560/z-lerp(-40,0,u),z}},
    ray:()=>({x:640,y:204,a:.14,c:[1,.25,.18],r:700}),amb:A.ash,
    lights:(li,u,t)=>{ORDER.forEach((k,i)=>li(200+i*220,520,170,GFX.RED,.45,0));li(640,204,200,GFX.RED,.5,0);li(260,150,260,GFX.RED,.3,0);
      for(let i=0;i<16;i+=2){const q=HW_LAMP4[i];li(q[0],q[1],30+q[3]*3,GFX.FIRE,.35,0)}for(const p of HW_PITS)li(p[0],p[1],110,GFX.RED,.4,0)}}];   /* the road's lanterns, the pits */
const fx3=[
  {look:()=>L('dead',{gain:[1.04,.92,.96],sat:.82,con:.3,vig:.5,fa:.1,thr:.58,dark:.85}),cam:u=>({x:0,y:d1cam(u),z:1}),ray:u=>({x:640,y:520,a:.08,c:[1,.3,.22],r:800}),amb:A.ash,
    lights:(li,u)=>{li(640,520,300,GFX.RED,.6,0);for(let i=1;i<7;i++){const t=i/7,p=pAt(t),seen=clamp((u*1.05-t+.12)*6,0,1);if(seen>0)li(p[0]+40,p[1]-50,120,[.6,.7,1],.4*seen,0)}
      const off=dw_d1off(d1cam(u));for(const f of DW1FIRE)li(f[0],640+off+f[1],70,GFX.FIRE,.35,.3)}},
  {look:u=>{const a=clamp((u-.72)/.28,0,1);return L('dead',{gain:[1.06+.02*a,.92+.06*a,.9],sat:.9,con:.3,vig:.5,fa:.06,thr:.6,dark:.8-.3*a})},cam:()=>({x:640-640/1.45,y:375-375/1.45,z:1.45}),
    lights:(li,u)=>{const cl=clamp(u/.7,0,1),gap=138*Math.pow(1-cl,1.4),a=clamp((u-.72)/.28,0,1);if(gap>2)li(640,380,140+gap*2,GFX.RED,.8*gap/138+.1,0);if(a>0)li(640,380,300,[1,.82,.5],.5*a,0);
      DW2B.forEach((b,i)=>{const k=clamp((a-.08-i*.1)/.45,0,1);if(k>0)li(b[0],b[1]-90,190,GFX.FIRE,.6*k,.25)})},
    ray:u=>{const cl=clamp(u/.7,0,1),gap=138*Math.pow(1-cl,1.4);return gap>3?{x:640,y:380,a:.16*gap/138,c:[1,.3,.2],r:600}:{x:400,y:375,a:.1*clamp((u-.72)/.28,0,1),c:[1,.85,.6],r:900}},
    shake:u=>REDUCED?0:Math.max(0,1-Math.abs(u-.72)*14)*.4,
    sparks:(()=>{let done=false;return(S,u)=>{if(u<.6)done=false;if(!done&&u>=.71){done=true;for(let i=0;i<120*S.m;i++){const a=S.R(0,TAU),s=S.R(60,300);S.spark(640+S.R(-4,4),S.R(195,555),Math.cos(a)*s,Math.sin(a)*s*.5,S.R(.5,1.3),S.R(1.6,3.6),300,i%3?[.75,.7,.7]:[1,.85,.5],2)}}}})()},
  {look:u=>L('vale',{lift:[.02,.012,.03],gain:[1.05,1,.92],sat:1.08,con:.24,vig:.38,fa:.06,fog:[1,.9,.8],sa:.1,thr:.74,cloud:0,sun:1}),sun:[-.6,1],
    ray:u=>({x:lerp(-120,W+260,u)-0,y:360,a:.12,c:[1,.9,.66],r:900}),amb:Object.assign({},A.motes,{n:.8}),
    lights:(li,u,t)=>{const e=lerp(-120,W+260,u);for(let y=60;y<H;y+=160)li(e-(y-H/2)*.35,y,180,[1,.86,.55],.45,0)},
    sparks:(()=>{const done=new Set();return(S,u,t)=>{if(u<.05)done.clear();const e=lerp(-120,W+260,u);for(const z of SLEEP){const lit=e-(z.y-H/2)*.35-z.x;if(lit>40&&!done.has(z)){done.add(z);for(let i=0;i<30*S.m;i++)S.spark(z.x+S.R(-20,20)*z.s,z.y-S.R(0,40)*z.s,S.R(-30,30),S.R(-90,-30),S.R(.8,1.8),S.R(1.6,3.2),-20,i%2?[1,.95,.7]:[.8,1,.7],1.2)}}}})()},
  {look:u=>{const d=clamp((u-.3)/.5,0,1);return L('vale',{lift:[.01+.02*d,.012,.02+.05*d],gain:[1.04,1-.04*d,.94+.06*d],sat:1.06,con:.22,vig:.3+.15*d,fa:.05,sa:.1*(1-d),thr:.74-.1*d,cloud:.12*(1-d),sun:1-d,dark:d*.6})},
    lights:(li,u,t)=>{const d=clamp((u-.3)/.5,0,1),kn=u>.74?(u-.74)/.26:-1,pan=u*150,o=pan*.7;if(d>.4){ORDER.forEach((k,i)=>li(430+i*190-o,500-i*28,90,GFX.WARM,.5*(d-.4),0));li(170-o,480,160,GFX.WARM,.5*(d-.4),0);li(250-o,570,150,GFX.WARM,.45*(d-.4),0);
        DW4LAMP.forEach((l,i)=>{if(i%2===0)li(l[0]-o,l[1],50+l[2],GFX.WARM,.5*(d-.4),.15)})}
      if(kn>=0)for(let i=0;i<3;i++){const p=(kn-i*.22)/.18;if(p>0&&p<1)li(1170-pan*.3,310,300,GFX.RED,.9*(1-p),0)}},
    amb:Object.assign({},A.motes,{n:.6}),shake:u=>{const kn=u>.74?(u-.74)/.26:-1;let s=0;if(kn>=0)for(let i=0;i<3;i++){const p=(kn-i*.22)/.1;if(p>0&&p<1)s=Math.max(s,1-p)}return REDUCED?0:s*.25}}];
return{dead:{scenes:[h1,h2,h3,h4],fx:fx2},dawn:{scenes:[d1,d2,d3,d4],fx:fx3}}})();
Lang.add(String.raw`
;; ---------- the Hollowing story: the years at the door ----------
Year 1
第1年
`);
