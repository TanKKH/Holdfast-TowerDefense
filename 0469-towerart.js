/* ================= tower art: the first towers, their shots and the spells =================
   Each part sets TOWER_ART.<key> and DTOWER_ART.<key> (the dead world has its own design, not a recolour); helpers carry the part's prefix (tA_, tB_, ... sH_).
   Anchors the game relies on: the Roost's bow at (0,-(h+19)) along st.aim (the Twinbow's and Volley Tower's archers at +-11 and +-32, see roost in
   04-game.js), the Kiln's mortar pivot (0,-h-3) with the muzzle 30 along st.tilt and the chimney at (19,-h-21), the Moonwell's crystal at (0,-top+22),
   the hide's crossbow at (0,-41), the obelisk's eye (0,-57), the spire (0,-70), the font (0,-30).
   SHOT_ART is called with the canvas already moved to the shot (and turned along its flight for arrows; an arrow's tip is at the origin). */

/* ---------- still parts: what never moves is drawn once ----------
   tw_still(c,id,fn) wraps a run of drawing that does not depend on st.t, fire or aim, called at the top level of the look (canvas at the tower's foot).
   While TWC names the look (towerBody sets it for a standing tower), the run is drawn once into a picture per look, zoom and quarter pixel and stamped
   after that (a tower squashing as it fires stretches the picture a little); otherwise (Almanac, icons, stories, a tower going up) it is drawn directly.
   At most TW_NEW new pictures a frame (the rest draw live); the oldest are dropped beyond TW_PX pixels. While the zoom glides the nearest picture is
   stretched to fit; the exact one is made once the zoom has stood still for 0.3 s. A whole tower costs about 1.2 ms to draw. */
let TWC=null,TWS0=1,TWT=60,TWN=0,TWF=-1,TWX=null;const TWM=new Map(),TWZ=new Map(),TWL=new Map(),TW_NEW=3,TW_PX=16e6,TWB={px:0};
function tw_still(c,id,fn){c.save();try{if(!TWC||!tw_hit(c,id,fn))fn(c)}finally{c.restore()}}
function tw_hit(c,id,fn){const m=c.getTransform();if(m.b||m.c)return false;const s=TWS0;if(!(s>0)||Math.abs(m.a/s-1)>.12||Math.abs(m.d/s-1)>.12)return false;
  const qx=Math.round((m.e-Math.floor(m.e))*4)/4,qy=Math.round((m.f-Math.floor(m.f))*4)/4,key=TWC+'|'+id+'|'+s.toFixed(3)+'|'+qx+'|'+qy;let P=TWM.get(key);
  if(P){TWM.delete(key);TWM.set(key,P)}
  else{const now=performance.now(),base=TWC+'|'+id,z=TWZ.get(TWC),near=TWL.get(base);let settled=true;if(!z||Math.abs(z[0]-s)>1e-4){TWZ.set(TWC,[s,now]);settled=false}else if(now-z[1]<300)settled=false;
    /* while the zoom glides, the nearest picture (within 25%) is stretched to fit; the exact one is made once the zoom has stood still for 0.3 s */
    if(!settled&&near&&Math.abs(near.s/s-1)<.25){P=near}
    else{if(now-TWF>10){TWF=now;TWN=0}if(TWN>=TW_NEW)return false;TWN++;
    const px=Math.ceil(110*s)+1,py=Math.ceil((TWT+130)*s)+1,w=px+Math.ceil(110*s)+2,h=py+Math.ceil(50*s)+2,ox=px+qx,oy=py+qy;
    if(!TWX){TWX=document.createElement('canvas')}if(TWX.width<w||TWX.height<h){TWX.width=Math.max(TWX.width,w);TWX.height=Math.max(TWX.height,h)}
    const x=TWX.getContext('2d',{willReadFrequently:true});x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.clearRect(0,0,w,h);
    x.lineCap=c.lineCap;x.lineJoin=c.lineJoin;x.lineWidth=c.lineWidth;x.miterLimit=c.miterLimit;x.fillStyle=c.fillStyle;x.strokeStyle=c.strokeStyle;x.setTransform(s,0,0,s,ox,oy);
    x.save();try{fn(x)}finally{x.restore()}
    const im=x.getImageData(0,0,w,h),d=im.data;let x0=w,y0=h,x1=-1,y1=-1;for(let yy=0;yy<h;yy++){const r=yy*w*4;for(let xx=0;xx<w;xx++)if(d[r+xx*4+3]){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(yy<y0)y0=yy;if(yy>y1)y1=yy}}
    P={cv:null,x0:0,y0:0,ox,oy,n:0,s,base};if(x1>=x0){const cw=x1-x0+1,chh=y1-y0+1,cv=document.createElement('canvas');cv.width=cw;cv.height=chh;cv.getContext('2d',{willReadFrequently:true}).putImageData(im,-x0,-y0,x0,y0,cw,chh);P.cv=cv;P.x0=x0;P.y0=y0;P.n=cw*chh}
    TWM.set(key,P);TWL.set(base,P);TWB.px+=P.n;while(TWB.px>TW_PX&&TWM.size>1){const k0=TWM.keys().next().value,o=TWM.get(k0);TWB.px-=o.n;TWM.delete(k0);if(TWL.get(o.base)===o)TWL.delete(o.base)}}}
  if(P.cv){/* the picture lives on the processor; drawn as it is onto Ultra's canvas too (a copy on the GPU measured 4x slower on Ultra) */
    const src=P.cv;if(Math.abs(m.a-P.s)<1e-6&&Math.abs(m.d-P.s)<1e-6){c.setTransform(1,0,0,1,0,0);c.drawImage(src,Math.round(m.e-P.ox)+P.x0,Math.round(m.f-P.oy)+P.y0)}   /* on whole pixels: at most 1/8 px from where it would be drawn live */
    else{c.transform(1/P.s,0,0,1/P.s,-P.ox/P.s,-P.oy/P.s);c.drawImage(src,P.x0,P.y0)}}return true}

/* ---------- the Ironhold (bastion): Ironhold, Spiked Ironhold, Thunder Keep, Bulwark; Bonehold, Ossuary ---------- */
/* TOWER_ART.bastion: L1 Ironhold, L2 Spiked Ironhold, L3a Thunder Keep, L3b Bulwark; DTOWER_ART.bastion: Bonehold, Spiked Bonehold, Screaming Keep, Ossuary.
   Origin = the centre of the foot, y up is negative. st.fire = the pulse at the gate: the portcullis slams down, spikes jab, the gong is struck.
   Still runs (tw_still) depend only on level, form and world; flags, banners, guards, portcullis, fangs, spikes, gong, fire and glows are live between them. */

var tA_LK={st:'#aab3c1',st1:'#c9d0da',st2:'#858fa3',st3:'#6a7489',st4:'#565f73',mor:'rgba(38,30,50,.34)',hi:'rgba(255,255,255,.3)',dk:'rgba(40,40,90,.12)',lt:'rgba(255,255,255,.13)',
  wood:'#9a6438',wood2:'#6a4024',iron:'#4b505f',iron2:'#2e313b',steel:'#dfe4eb',gold:'#f0c95c',gold2:'#b8862a',red:'#c8443a',red2:'#8c2a26',blue:'#3274bb',blue2:'#1d4579',skin:'#f0c9a0'};
function tA_h(n){const s=Math.sin(n*12.9898+78.233)*43758.5453;return s-Math.floor(s)}

/* dressed stone clipped to a polygon: staggered blocks, a lit top-left bevel on each, a few darker and lighter blocks (4 draws) */
function tA_stones(c,clip,x0,x1,yb,yt,rh,bw,ph,P){P=P||tA_LK;c.save();poly(c,clip);c.clip();
  const M=new Path2D(),H=new Path2D(),D=new Path2D(),L=new Path2D();let r=0;
  for(let y=yb;y>yt;y-=rh,r++){M.moveTo(x0,y);M.lineTo(x1,y);let x=x0-tA_h(r*1.7+ph)*bw,i=0;
    while(x<x1){const w=bw*(.72+.56*tA_h(r*7.1+i*3.3+ph)),k=tA_h(r*5.3+i*9.7+ph*2.1);
      M.moveTo(x+w,y);M.lineTo(x+w,y-rh);H.moveTo(x+1.3,y-1.6);H.lineTo(x+1.3,y-rh+1.2);H.lineTo(x+w-1.6,y-rh+1.2);
      if(k<.17)D.rect(x,y-rh,w,rh);else if(k>.85)L.rect(x,y-rh,w,rh);x+=w;i++}}
  c.fillStyle=P.dk;c.fill(D);c.fillStyle=P.lt;c.fill(L);c.lineCap='butt';c.lineWidth=1;c.strokeStyle=P.hi;c.stroke(H);c.lineWidth=1.2;c.strokeStyle=P.mor;c.stroke(M);c.restore()}

/* a crenellated parapet as one outline: the strip from py up to my, merlons up to mt. Returns the merlons' left edges (and .m, their width) */
function tA_cren(c,x0,x1,py,my,mt,n,fill,lw,jag){const span=x1-x0,m=span/(n+.7*(n-1)),g=.7*m,L=[];c.beginPath();c.moveTo(x0,py);
  for(let i=0;i<n;i++){const a=x0+i*(m+g);L.push(a);c.lineTo(a,i?my:py);if(jag){c.lineTo(a,mt+jag*tA_h(i+.3));c.lineTo(a+m*.38,mt+jag*tA_h(i+.7)*.5-1);c.lineTo(a+m*.6,mt+jag*(.6+tA_h(i+1.3)));c.lineTo(a+m,mt+jag*tA_h(i+1.9))}else{c.lineTo(a,mt);c.lineTo(a+m,mt)}c.lineTo(a+m,i<n-1?my:py)}c.lineTo(x1,py);c.closePath();fs(c,fill,OUT,lw||1.8);L.m=m;L.g=g;return L}
/* the merlons' left edges without drawing them (for what the live parts hang on them) */
function tA_crenX(x0,x1,n){const m=(x1-x0)/(n+.7*(n-1)),g=.7*m,L=[];for(let i=0;i<n;i++)L.push(x0+i*(m+g));L.m=m;L.g=g;return L}
/* light on the merlons' lit edges, shade on their right sides and the strip's right end */
function tA_crenLight(c,L,x0,x1,py,my,mt,hi,sh){const m=L.m;c.beginPath();for(const a of L){c.moveTo(a+1.2,my-.5);c.lineTo(a+1.2,mt+1.3);c.lineTo(a+m-1.2,mt+1.3)}c.moveTo(x0+1.2,py-1.2);c.lineTo(x1-1.2,py-1.2);
  c.strokeStyle=hi;c.lineWidth=1.1;c.lineCap='butt';c.stroke();c.beginPath();for(const a of L)c.rect(a+m*.62,mt+.8,m*.38-.8,my-mt-.6);c.rect(x0+(x1-x0)*.62,my+.6,(x1-x0)*.38-.8,py-my-1.2);c.fillStyle=sh;c.fill()}

/* the gate in three runs: oak door with iron straps (still), portcullis that slams down on fire (live), voussoirs, keystone and step (still) */
function tA_gateP_(c,gw,gh){c.beginPath();c.moveTo(-gw,0);c.lineTo(-gw,-gh);c.arc(0,-gh,gw,Math.PI,0);c.lineTo(gw,0);c.closePath()}
function tA_gateA(c,gw,gh,o){const top=-gh-gw;
  tA_gateP_(c,gw,gh);fs(c,o.door,OUT,2);c.save();tA_gateP_(c,gw,gh);c.clip();
  c.beginPath();for(let k=-2;k<=2;k++){const x=k*gw/3;c.moveTo(x,0);c.lineTo(x,top)}c.strokeStyle='rgba(40,18,8,.5)';c.lineWidth=1;c.stroke();
  c.beginPath();for(const y of[-4,-gh+.5]){c.moveTo(-gw,y);c.lineTo(gw,y)}c.strokeStyle=o.strap;c.lineWidth=2.4;c.stroke();
  c.fillStyle=o.rivet;c.beginPath();for(const y of[-4,-gh+.5])for(let x=-gw+2.2;x<gw-1;x+=3.4){c.moveTo(x+.75,y);c.arc(x,y,.75,0,TAU)}c.fill();
  c.beginPath();c.arc(0,-gh,gw,Math.PI,0);c.arc(0,-gh+5,gw,0,Math.PI,true);c.closePath();c.rect(gw-3.4,top,3.4,-top);c.fillStyle='rgba(20,10,20,.42)';c.fill();c.restore()}
function tA_gateL(c,gw,gh,f,o){const top=-gh-gw;c.save();tA_gateP_(c,gw,gh);c.clip();
  const yb=lerp(top+(gh+gw)*o.rest,0,Math.min(1,f*1.5));c.beginPath();for(let x=-gw+2.6;x<gw-1;x+=4.2){c.moveTo(x,yb);c.lineTo(x,top-4)}for(let y=yb-3;y>top;y-=5){c.moveTo(-gw,y);c.lineTo(gw,y)}
  c.lineCap='butt';c.strokeStyle=OUT;c.lineWidth=2.8;c.stroke();c.strokeStyle=o.port;c.lineWidth=1.3;c.stroke();
  c.beginPath();for(let x=-gw+2.6;x<gw-1;x+=4.2){c.moveTo(x-1.4,yb);c.lineTo(x+1.4,yb);c.lineTo(x,yb+o.tooth)}fs(c,o.teeth,OUT,1);c.restore()}
function tA_gateB(c,gw,gh,o){const top=-gh-gw,R=gw+3;
  c.beginPath();c.moveTo(-R,0);c.lineTo(-R,-gh);c.arc(0,-gh,R,Math.PI,0);c.lineTo(R,0);c.lineCap='butt';c.strokeStyle=OUT;c.lineWidth=7.4;c.stroke();c.strokeStyle=o.ring;c.lineWidth=4.6;c.stroke();
  c.beginPath();for(let k=1;k<7;k++){const a=Math.PI+k*Math.PI/7;c.moveTo(Math.cos(a)*(R-2.3),-gh+Math.sin(a)*(R-2.3));c.lineTo(Math.cos(a)*(R+2.3),-gh+Math.sin(a)*(R+2.3))}
  for(let y=-4.5;y>-gh;y-=4.8)for(const s of[-1,1]){c.moveTo(s*(R-2.3),y);c.lineTo(s*(R+2.3),y)}c.strokeStyle='rgba(38,30,50,.5)';c.lineWidth=1.1;c.stroke();
  c.beginPath();c.arc(0,-gh,R+1,Math.PI*1.08,Math.PI*1.45);c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=1.1;c.stroke();
  poly(c,[-3.2,top-5.6,3.2,top-5.6,2.2,top+.6,-2.2,top+.6]);fs(c,o.key,OUT,1.4);
  rr(c,-R-2,-2.2,2*R+4,3.6,1.2);fs(c,o.step,OUT,1.4)}

/* a heater shield: trim, field, a device (a gold tower, a bolt, a chevron), the shade side */
function tA_shield(c,x,y,s,field,trim,dev){c.save();c.translate(x,y);c.scale(s,s);const P=k=>{c.beginPath();c.moveTo(-7*k,-8*k);c.lineTo(7*k,-8*k);c.lineTo(7*k,-.5*k);c.quadraticCurveTo(6.5*k,6*k,0,10*k);c.quadraticCurveTo(-6.5*k,6*k,-7*k,-.5*k);c.closePath()};
  P(1);fs(c,trim,OUT,1.8);P(.76);c.fillStyle=field;c.fill();
  c.save();c.translate(0,.6);c.scale(.74,.74);c.fillStyle=dev[0];c.beginPath();if(dev[1]==='bolt'){c.moveTo(1.6,-6);c.lineTo(-3,1);c.lineTo(.2,1);c.lineTo(-1.6,7);c.lineTo(3.2,-.6);c.lineTo(0,-.6);c.lineTo(1.6,-6)}
  else if(dev[1]==='tower'){c.moveTo(-3.6,5);c.lineTo(-3.6,-3);c.lineTo(-4.4,-3);c.lineTo(-4.4,-6);c.lineTo(-2.4,-6);c.lineTo(-2.4,-4.6);c.lineTo(-.9,-4.6);c.lineTo(-.9,-6);c.lineTo(.9,-6);c.lineTo(.9,-4.6);c.lineTo(2.4,-4.6);c.lineTo(2.4,-6);c.lineTo(4.4,-6);c.lineTo(4.4,-3);c.lineTo(3.6,-3);c.lineTo(3.6,5);c.closePath()}
  else{c.moveTo(-5.3,2.2);c.lineTo(0,-3.4);c.lineTo(5.3,2.2);c.lineTo(5.3,5.4);c.lineTo(0,-.2);c.lineTo(-5.3,5.4);c.closePath()}c.fill();c.restore();
  c.beginPath();c.moveTo(.4,-6.1);c.lineTo(5.3,-6.1);c.lineTo(5.3,-.4);c.quadraticCurveTo(4.9,4.6,.4,7.6);c.closePath();c.fillStyle='rgba(20,10,30,.2)';c.fill();c.restore()}

/* a soldier on the wall-walk behind the parapet (y = the parapet's top): his spear (still), himself breathing and looking about (live) */
function tA_spear(c,x,y,D){c.save();c.translate(x,y);line(c,6.5,6,8,-24,OUT,3.4);line(c,6.5,6,8,-24,D?BONE2:'#8a6236',1.7);poly(c,[6.2,-23,9.8,-23,8.4,-31.5]);fs(c,D?BONE:tA_LK.steel,OUT,1.1);c.restore()}
function tA_guard(c,x,y,t,tab,helm,D){const b=Math.sin(t*2.3)*.7,lk=clamp(Math.sin(t*.55)*3,-1,1);c.save();c.translate(x,y);
  rr(c,-6.2,-7+b,12.4,12,3.2);fs(c,tab,OUT,1.5);
  if(D){ell(c,lk*.6,-11.6+b*1.2,4.3,4.5);fs(c,BONE,OUT,1.3);c.fillStyle='#1b0b0e';ell(c,lk*1.6-1.6,-11.8+b*1.2,1.1,1.3);c.fill();zeye(c,lk*1.6+1.6,-11.8+b*1.2,.85)}
  else{ell(c,lk*.5,-11.4+b*1.2,4.2,4.3);fs(c,tA_LK.skin,OUT,1.3);c.fillStyle=OUT;ell(c,lk*2+.6,-11+b*1.2,.75,.9);c.fill()}
  c.beginPath();c.arc(0,-12.6+b*1.2,4.9,Math.PI,0);c.lineTo(7.6,-12.2+b*1.2);c.quadraticCurveTo(0,-10.4+b*1.2,-7.6,-12.2+b*1.2);c.closePath();fs(c,helm,OUT,1.3);
  c.fillStyle='rgba(255,255,255,.6)';ell(c,-2,-15.4+b*1.2,1.6,.9);c.fill();c.restore()}

/* a wall torch: the iron bracket and cup (still), the flame flickering with t (live) */
function tA_torchA(c,x,y){line(c,x-3,y+4,x,y-1,OUT,3.6);line(c,x-3,y+4,x,y-1,'#3a3540',1.8);rr(c,x-2.6,y-4.6,5.2,4.4,1.4);fs(c,'#3a3540',OUT,1.3)}
function tA_torchL(c,x,y,t,rgb,core,mid){const f=.72+.28*Math.sin(t*11.3)*Math.sin(t*3.7+1.3);glow(c,x,y-8,12+f*3,rgb,.3*f+.12);
  c.fillStyle=mid;c.beginPath();c.moveTo(x-3.2,y-4.4);c.quadraticCurveTo(x-4,y-9,x-.6,y-13-f*3);c.quadraticCurveTo(x+.6,y-9.5,x+1.8,y-12-f*2);c.quadraticCurveTo(x+4,y-8,x+3.2,y-4.4);c.closePath();c.fill();
  c.fillStyle=core;c.beginPath();c.moveTo(x-1.6,y-4.4);c.quadraticCurveTo(x-1.8,y-7.5,x,y-9.5-f*1.5);c.quadraticCurveTo(x+1.8,y-7.5,x+1.6,y-4.4);c.closePath();c.fill()}

/* dust kicked up at the foot when the gate slams */
function tA_dust(c,f,gw,col){if(!(f>0))return;f=Math.min(1,f);const u=1-f;   /* f above 1 once made a negative radius (a page error in the title's battle) */
  c.fillStyle=`rgba(${col},${.6*f})`;c.beginPath();
  for(const s of[-1,1])for(let i=0;i<3;i++){const x=s*(gw+5+i*7+u*12),y=-2-i*1.6-u*6,r=3.2+i*1.1+u*4;c.moveTo(x+r,y);c.ellipse(x,y,r,r*.7,0,0,TAU)}c.fill()}

/* grass tufts and a couple of fallen stones at the foot */
function tA_foot(c,w,D){c.beginPath();for(const q of[[-w+1,0],[-w+6,1],[w-4,1],[w,0]]){const x=q[0],y=q[1];c.moveTo(x-3,y);c.lineTo(x-2,y-4);c.moveTo(x,y);c.lineTo(x,y-5.5);c.moveTo(x+2.5,y);c.lineTo(x+3.5,y-3.8)}
  c.strokeStyle=D?'#5a5040':'#557f34';c.lineWidth=1.4;c.lineCap='round';c.stroke();c.beginPath();c.ellipse(w-5,2.5,3.2,2,0,0,TAU);c.moveTo(-w+11.4,3);c.ellipse(-w+9,3,2.4,1.6,0,0,TAU);fs(c,D?'#4a4450':'#9aa2b0',OUT,1.2)}

/* a flag: the pole and its gold knob (still), the cloth (live) */
function tA_pole(c,x,y0,y1,pole){line(c,x,y0,x,y1,OUT,3.2);line(c,x,y0,x,y1,pole||'#5a4a42',1.6)}
function tA_knob(c,x,y1){ell(c,x,y1-1,2,2);fs(c,tA_LK.gold,OUT,1.1)}

function tA_live(c,l,st){const t=st.t||0,f=st.fire||0,K=tA_LK,T=l>=3;
  const G=[null,[33,30,8,28.5,26.5,39,4,9.5,10],[34,31,9,29.5,28,46,5,10,12],[34,31.5,11,28.5,26.5,64,5,11.5,14]][l];
  const pb=G[0],pt=G[1],ph=G[2],wb=G[3],wt=G[4],H=G[5],n=G[6],gw=G[7],gh=G[8],sx=wt+2.5,py=-H-4.5,my=-H-9,mt=-H-16,top=-gh-gw;
  const xAt=y=>lerp(wb,wt,(-y-ph)/(H-ph)),L=tA_crenX(-sx,sx,n),m=L.m,gx=-sx+(n-1)*(m+L.g)-L.g/2,fx=-sx+4,fy=mt-(l>1?22:19),gy=-H-27,fyy=-H-42,hit=Math.min(1,f*1.6),tx=s=>s*(sx+1);
  const GO={door:K.wood,strap:K.iron2,rivet:'#a8aebb',port:'#59606f',teeth:K.steel,tooth:3.2,rest:.3,ring:T?'#69728a':'#b3bcc8',key:T?K.gold:K.st1,step:K.st2};
  /* still: the far parapet, a step higher and in shade; the pennant's pole and the guard's spear (L1, L2), or the gong's frame (L3) */
  tw_still(c,'back',c=>{tA_cren(c,-sx,sx,my+2,my-3,mt-3,n,K.st3,1.6);
    if(!T){tA_pole(c,fx,my,fy);tA_spear(c,gx,my+1,false)}
    else{c.beginPath();for(const s of[-1,1]){c.moveTo(s*16,my);c.lineTo(s*16,fyy-3)}c.moveTo(-19.5,fyy+2);c.lineTo(19.5,fyy+2);c.lineCap='round';c.strokeStyle=OUT;c.lineWidth=6.2;c.stroke();c.strokeStyle='#5d4b44';c.lineWidth=3.8;c.stroke();
      c.beginPath();for(const s of[-1,1]){c.moveTo(s*19.5+2.6,fyy+2);c.arc(s*19.5,fyy+2,2.6,0,TAU);c.moveTo(s*16+2.8,fyy-4);c.arc(s*16,fyy-4,2.8,0,TAU)}fs(c,K.gold,OUT,1.2);
      c.beginPath();c.moveTo(-5,fyy+3);c.lineTo(-4,gy-10);c.moveTo(5,fyy+3);c.lineTo(4,gy-10);c.strokeStyle='#3a3540';c.lineWidth=1.4;c.stroke()}});
  /* live: the pennant and the guard (L1, L2); the gong, its striker and the motes of lightning (L3) */
  if(!T){flag(c,fx,fy+1,t,K.red,l>1?19:16,l>1?10:9);tA_guard(c,gx,my+1,t+.7,K.red2,'#aab3c1')}
  else{const sh=hit*Math.sin(t*60)*1.2;c.save();c.translate(sh,0);
    const gx_=-4+Math.sin(t*.8)*1.5,gg=c.createRadialGradient(gx_,gy-4,1,0,gy,12.5);gg.addColorStop(0,'#ffe9a8');gg.addColorStop(.45,'#d79a3e');gg.addColorStop(1,'#8a5420');ell(c,0,gy,12,12);fs(c,gg,OUT,2);
    c.beginPath();c.arc(0,gy,9,0,TAU);c.moveTo(3.4,gy);c.arc(0,gy,3.4,0,TAU);c.strokeStyle='rgba(90,50,10,.6)';c.lineWidth=1.1;c.stroke();
    const pu=.55+.45*Math.sin(t*2.6),rn=.5+.35*pu+hit*.6;glow(c,0,gy,17+hit*20,'140,215,255',.3*pu+hit*.7);
    c.beginPath();for(let i=0;i<8;i++){const a=i*TAU/8+.2,x=Math.cos(a)*6.2,y=gy+Math.sin(a)*6.2;if(i%2){c.moveTo(x-1.1,y-1.1);c.lineTo(x+1.1,y+1.1);c.moveTo(x+1.1,y-1.1);c.lineTo(x,y)}else{c.moveTo(x,y-1.4);c.lineTo(x,y+1.4);c.lineTo(x+1.2,y+.6)}}
    c.strokeStyle=`rgba(200,245,255,${rn})`;c.lineWidth=1.2;c.lineCap='round';c.stroke();
    if(hit>0){c.fillStyle=`rgba(255,255,240,${.75*hit})`;ell(c,0,gy,12,12);c.fill()}c.restore();
    const a=lerp(.5+Math.sin(t*1.3)*.04,-.32,hit),hx=10+Math.sin(a)*15,hy=fyy+2+Math.cos(a)*15;line(c,10,fyy+2,hx,hy,OUT,3.6);line(c,10,fyy+2,hx,hy,'#8a6236',1.8);
    c.save();c.translate(hx,hy);c.rotate(-a);rr(c,-4.5,-3,9,6,2);fs(c,'#7a4a2a',OUT,1.3);c.restore();
    c.fillStyle=`rgba(210,245,255,${.55+.35*pu})`;c.beginPath();for(let i=0;i<5;i++){const a=t*(.9+i*.13)+i*1.3,rr_=14+3*Math.sin(t*1.7+i),x=Math.cos(a)*rr_,y=gy+Math.sin(a)*rr_*.8,q=.7+.5*Math.sin(t*5+i*2);c.moveTo(x+q,y);c.arc(x,y,q,0,TAU)}c.fill()}
  /* still: (L3) the corner turrets with slate cones and copper rods; the wall, the battered plinth, the machicolations, the parapet, the door */
  tw_still(c,'walls',c=>{if(!T)tA_knob(c,fx,fy);
    if(T){c.lineCap='round';c.beginPath();for(const s of[-1,1]){const x=tx(s);c.moveTo(x-6.5,mt-5);c.lineTo(x-6.5,-H+3);c.lineTo(x-1.6,-H+10);c.lineTo(x+1.6,-H+10);c.lineTo(x+6.5,-H+3);c.lineTo(x+6.5,mt-5);c.closePath()}fs(c,K.st,OUT,1.8);
      c.beginPath();for(const s of[-1,1]){const x=tx(s);c.moveTo(x+1.5,mt-5);c.lineTo(x+6.5,mt-5);c.lineTo(x+6.5,-H+3);c.lineTo(x+1.6,-H+10);c.closePath();c.moveTo(x-6.5,-H+3);c.lineTo(x+6.5,-H+3);c.lineTo(x+6.5,-H+1.4);c.lineTo(x-6.5,-H+1.4);c.closePath();c.moveTo(x-1,-H-2);c.lineTo(x+1,-H-2);c.lineTo(x+1,-H-8);c.lineTo(x-1,-H-8)}c.fillStyle='rgba(40,40,90,.2)';c.fill();
      c.beginPath();for(const s of[-1,1]){const x=tx(s);c.moveTo(x-8.5,mt-4);c.lineTo(x+8.5,mt-4);c.lineTo(x,mt-26);c.closePath()}fs(c,'#4a5068',OUT,1.8);
      c.beginPath();for(const s of[-1,1]){const x=tx(s);c.moveTo(x,mt-26);c.lineTo(x+8.5,mt-4);c.lineTo(x+1.5,mt-4);c.closePath()}c.fillStyle='rgba(10,10,40,.3)';c.fill();
      c.beginPath();for(const s of[-1,1]){const x=tx(s);for(let k=1;k<4;k++){const y=mt-4-k*5.5,w=8.5*(1-k*5.5/22);c.moveTo(x-w,y);c.lineTo(x+w,y)}}c.strokeStyle='rgba(255,255,255,.22)';c.lineWidth=1;c.stroke();
      c.beginPath();for(const s of[-1,1]){const x=tx(s);c.rect(x-7,mt-7,14,3)}fs(c,K.gold,OUT,1.3);
      c.beginPath();for(const s of[-1,1]){const x=tx(s);c.moveTo(x,mt-26);c.lineTo(x,mt-36)}c.strokeStyle=OUT;c.lineWidth=3;c.stroke();c.strokeStyle='#d9884a';c.lineWidth=1.5;c.stroke()}
    const wall=[-wb,-ph+.5,wb,-ph+.5,wt,-H,-wt,-H],wg=c.createLinearGradient(-wb,0,wb,0);wg.addColorStop(0,K.st1);wg.addColorStop(.42,K.st);wg.addColorStop(1,K.st2);
    poly(c,wall);fs(c,wg,OUT,2);tA_stones(c,wall,-wb,wb,-ph,-H,T?6:5.6,T?11:10.5,l*3.1);
    poly(c,[7,-ph,wb,-ph,wt,-H,7,-H]);c.fillStyle='rgba(40,40,95,.12)';c.fill();c.fillStyle='rgba(30,25,45,.28)';c.fillRect(-wt,-H,2*wt,3.5);
    const pl=[-pb,1,pb,1,pt,-ph,-pt,-ph];poly(c,pl);fs(c,wg,OUT,2);tA_stones(c,pl,-pb,pb,1,-ph,ph/2+.3,12,l*5.3);line(c,-pt+1,-ph+1.3,pt-1,-ph+1.3,'rgba(255,255,255,.45)',1.2);
    c.fillStyle='#2b2130';c.fillRect(-wt,-H,2*wt,3.4);c.beginPath();for(let x=-wt+.5;x<wt-2;x+=5.6)c.rect(x,-H-.5,3.4,4.2);fs(c,T?K.gold2:K.st2,OUT,1.2);
    rr(c,-sx,-H-4.6,2*sx,4.8,1.2);fs(c,T?K.gold:K.st1,OUT,1.6);
    tA_cren(c,-sx,sx,py,my,mt,n,K.st,1.8);tA_crenLight(c,L,-sx,sx,py,my,mt,K.hi,'rgba(40,40,95,.16)');
    if(T){c.beginPath();for(const a of L)c.rect(a-.6,mt-2.6,m+1.2,3.2);fs(c,K.gold,OUT,1.3)}
    tA_gateA(c,gw,gh,GO)});
  /* live: stored lightning crackling from the rods down to the gong (L3); the portcullis */
  if(T){const zap=Math.sin(t*5.3)+Math.sin(t*8.9+1)+hit*3;if(zap>.7){const k=Math.floor(t*14);c.beginPath();for(const s of[-1,1]){if(hit<.2&&tA_h(k+s)<.4)continue;let x=tx(s),y=mt-36;c.moveTo(x,y);for(let i=1;i<=4;i++){const u=i/4;x=lerp(tx(s),s*8,u)+(i<4?(tA_h(k+i*3+s)-.5)*6:0);y=lerp(mt-36,gy-6,u)+(i<4?(tA_h(k*1.3+i+s)-.5)*5:0);c.lineTo(x,y)}}
    c.lineCap='round';c.strokeStyle='rgba(150,220,255,.5)';c.lineWidth=3.4;c.lineJoin='round';c.stroke();c.strokeStyle='#f4fdff';c.lineWidth=1.2;c.stroke()}}
  tA_gateL(c,gw,gh,f,GO);
  /* still: the voussoirs and keystone; the slits and the arms that do not move (the L1 shield, the L2 banner's rod); the torch's bracket */
  tw_still(c,'gate',c=>{tA_gateB(c,gw,gh,GO);
    if(!T){const y=-H*.6;c.beginPath();for(const s of[-1,1]){const x=s*(wt-7);c.rect(x-1.3,y-6,2.6,12);c.rect(x-3,y-1,6,2.2)}c.fillStyle='#2b2130';c.fill();
      c.beginPath();for(const s of[-1,1]){const x=s*(wt-7);c.moveTo(x-2.2,y+6.6);c.lineTo(x+2.2,y+6.6)}c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=1.2;c.stroke();
      if(l===1)tA_shield(c,0,top-13,.72,K.red,K.gold,[K.gold,'tower']);else{const y0=-H+.5;line(c,-9,y0,9,y0,OUT,3);line(c,-9,y0,9,y0,K.gold2,1.6)}
      tA_torchA(c,-gw-9,-gh+1)}});
  /* live: the runes on the voussoirs (L3), the banners that sway */
  if(T){const pu=.55+.45*Math.sin(t*2.6);glow(c,0,top+3,18+hit*12,'140,215,255',.25+.2*pu+hit*.5);
    c.beginPath();for(let k=0;k<7;k++){const a=Math.PI+(k+.5)*Math.PI/7,R=gw+3,x=Math.cos(a)*R,y=-gh+Math.sin(a)*R;c.moveTo(x-1,y-1.3);c.lineTo(x+1,y);c.lineTo(x-1,y+1.3)}
    for(const s of[-1,1])for(const y of[-3,-8]){const x=s*(gw+3);c.moveTo(x,y-1.4);c.lineTo(x,y+1.4);c.moveTo(x-1.2,y-.4);c.lineTo(x+1.2,y-.4)}
    c.strokeStyle=`rgba(190,245,255,${.6+.3*pu+hit*.4})`;c.lineWidth=1.2;c.lineCap='round';c.stroke()}
  if(l===2){const sw=Math.sin(t*1.7)*1.2,y0=-H+.5,y1=top-6;
    const BP=()=>{c.beginPath();c.moveTo(-7,y0+1);c.lineTo(7,y0+1);c.lineTo(7+sw*.4,y1);c.lineTo(sw,y1-4);c.lineTo(-7+sw*.4,y1);c.closePath()};c.save();c.translate(1.8,1.6);BP();c.fillStyle='rgba(25,20,50,.25)';c.fill();c.restore();BP();fs(c,K.red,OUT,1.6);
    c.beginPath();c.moveTo(-4.8,y0+3);c.lineTo(4.8,y0+3);c.lineTo(4.8+sw*.4,y1-2.4);c.lineTo(sw,y1-6);c.lineTo(-4.8+sw*.4,y1-2.4);c.closePath();c.strokeStyle=K.gold;c.lineWidth=1;c.stroke();tA_shield(c,sw*.4,(y0+y1)/2-1,.5,K.red2,K.gold,[K.gold,'tower'])}
  else if(T){const sw=Math.sin(t*1.5)*1.2,BP=()=>{c.beginPath();for(const s of[-1,1]){const x=s*20,y0=-H+1,y1=-H+28;c.moveTo(x-5.5,y0);c.lineTo(x+5.5,y0);c.lineTo(x+5.5+sw*.3,y1);c.lineTo(x+sw*.6,y1-4.5);c.lineTo(x-5.5+sw*.3,y1);c.closePath()}};c.save();c.translate(1.8,1.6);BP();c.fillStyle='rgba(25,20,50,.25)';c.fill();c.restore();BP();fs(c,K.red,OUT,1.6);
    c.beginPath();for(const s of[-1,1]){const x=s*20+sw*.3,y0=-H+3,y1=-H+25.5;c.moveTo(x-3.6,y0);c.lineTo(x+3.6,y0);c.lineTo(x+3.6,y1);c.lineTo(x,y1-3);c.lineTo(x-3.6,y1);c.closePath()}c.strokeStyle=K.gold;c.lineWidth=1;c.stroke();
    c.beginPath();for(const s of[-1,1]){const x=s*20+sw*.3,y=-H+13;c.moveTo(x+1.4,y-6.5);c.lineTo(x-2.6,y+.5);c.lineTo(x,y+.5);c.lineTo(x-1.4,y+6.5);c.lineTo(x+2.8,y-1);c.lineTo(x+.2,y-1);c.closePath()}c.fillStyle=K.gold;c.fill()}
  if(!T)tA_torchL(c,-gw-9,-gh+1,t,'255,170,70','#fff1b0','#ffa63d');
  /* still: the banners' rods and the thunder shield (L3); the iron-shod corners (L2); the ivy (L1); the foot */
  tw_still(c,'front',c=>{
    if(T){line(c,-27,-H+1,-13,-H+1,K.gold2,2.2);line(c,13,-H+1,27,-H+1,K.gold2,2.2);tA_shield(c,0,top-14,1,K.red,K.gold,[K.gold,'bolt'])}
    if(l===2){c.beginPath();for(const s of[-1,1]){c.moveTo(s*wb,-ph);c.lineTo(s*(wb-4.5),-ph);c.lineTo(s*(wt-4.5),-H);c.lineTo(s*wt,-H);c.closePath()}fs(c,K.iron,OUT,1.5);
      c.fillStyle='#c3c9d4';c.beginPath();for(const s of[-1,1])for(let y=-ph-4;y>-H+2;y-=6.5){const x=s*(xAt(y)-2.2);c.moveTo(x+.8,y);c.arc(x,y,.8,0,TAU)}c.fill()}
    if(l===1){const I=[[28.5,-3,3.4,2.6],[24.5,-5,3,2.4],[27,-8.5,2.8,2.3],[29.6,-9,2.2,1.9],[24.8,-11.5,2.4,2],[27.4,-14.5,2.3,2],[23.6,-17.5,2,1.8],[26.4,-20.5,2.1,1.8],[21.6,-22.4,1.7,1.5],[24.8,-25.8,1.8,1.6],[27.6,-27.5,1.6,1.4],[20.2,-27.6,1.4,1.3]];c.lineCap='round';c.beginPath();c.moveTo(27,-1);c.quadraticCurveTo(23,-12,26,-19);c.quadraticCurveTo(28,-24,25,-29);c.moveTo(25.6,-18);c.quadraticCurveTo(21,-20,20,-28);c.strokeStyle='#3d6b2c';c.lineWidth=1.1;c.stroke();c.beginPath();for(const b of I){c.moveTo(b[0]+b[2],b[1]);c.ellipse(b[0],b[1],b[2],b[3],0,0,TAU)}
      c.strokeStyle=OUT;c.lineWidth=2.4;c.lineJoin='round';c.stroke();c.fillStyle='#4f8a3a';c.fill();c.beginPath();for(const b of I){c.moveTo(b[0]-b[2]*.2+b[2]*.45,b[1]-b[3]*.3);c.ellipse(b[0]-b[2]*.2,b[1]-b[3]*.3,b[2]*.45,b[3]*.4,0,0,TAU)}c.fillStyle='#78b552';c.fill()}
    tA_foot(c,pb-2,false)});
  /* live: L2's spikes, which jab on fire; the dust */
  if(l===2){const e=f*7;c.beginPath();for(const s of[-1,1]){for(const y of[-16,-28,-40]){const x=xAt(y);c.moveTo(s*(x-1),y-3.2);c.lineTo(s*(x+9+e),y-.4);c.lineTo(s*(x-1),y+2.6);c.closePath()}
      for(const x of[21,26.5]){c.moveTo(s*(x-2.2),-ph+.5);c.lineTo(s*(x+2.2),-ph+.5);c.lineTo(s*(x+1.2+e*.3),-ph-7-e*.8);c.closePath()}}
    for(const a of L){c.moveTo(a+m/2-2,mt);c.lineTo(a+m/2+2,mt);c.lineTo(a+m/2,mt-5-e*.4);c.closePath()}fs(c,K.steel,OUT,1.3);
    c.beginPath();for(const s of[-1,1])for(const y of[-16,-28,-40]){const x=xAt(y);c.moveTo(s*(x+1),y-2.4);c.lineTo(s*(x+7+e),y-.7)}c.lineCap='round';c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=.9;c.stroke()}
  tA_dust(c,f,gw,'215,200,170')}

/* the Bulwark: drum towers flank the gate, shields on the wall between, the keep behind with the blue banner, a mason on a scaffold, a block on the hoist */
function tA_bulwark(c,st){const t=st.t||0,f=st.fire||0,K=tA_LK,gw=9,gh=11.5,cx=24,r=10.5;
  const kH=70,kw=24,ks=26.5,kpy=-kH-4.5,kmy=-kH-9,kmt=-kH-16,fx=-ks+5,fy=kmt-20,px=17,py=-74;
  const GO={door:K.wood,strap:K.iron2,rivet:'#a8aebb',port:'#59606f',teeth:K.steel,tooth:3.2,rest:.3,ring:'#b3bcc8',key:K.blue,step:K.st2};
  /* still: the keep behind (far parapet, the flag's pole, wall, blue band, merlons) and the scaffold's poles */
  tw_still(c,'keep',c=>{tA_cren(c,-ks,ks,kmy+2,kmy-3,kmt-3,5,K.st4,1.6);tA_pole(c,fx,kmy,fy);
    const kwall=[-kw,-30,kw,-30,kw-1,-kH,-kw+1,-kH],kg=c.createLinearGradient(-kw,0,kw,0);kg.addColorStop(0,'#b8c0cc');kg.addColorStop(.45,'#9aa4b5');kg.addColorStop(1,'#778196');
    poly(c,kwall);fs(c,kg,OUT,2);tA_stones(c,kwall,-kw,kw,-30,-kH,6,10.5,7.7);
    c.fillStyle='#2b2130';c.fillRect(-kw+1,-kH,2*kw-2,3.4);c.beginPath();for(let x=-kw+1.5;x<kw-3;x+=5.6)c.rect(x,-kH-.5,3.4,4.2);fs(c,K.st2,OUT,1.2);rr(c,-ks,-kH-4.6,2*ks,4.8,1.2);fs(c,K.blue,OUT,1.6);
    const KL=tA_cren(c,-ks,ks,kpy,kmy,kmt,5,'#a3adbd',1.8);tA_crenLight(c,KL,-ks,ks,kpy,kmy,kmt,K.hi,'rgba(40,40,95,.16)');
    c.beginPath();for(const x of[11,23]){c.moveTo(x,-52);c.lineTo(x,-92)}c.moveTo(11,-58);c.lineTo(23,-72);c.moveTo(16,-94);c.lineTo(35,-94);c.lineCap='round';c.strokeStyle=OUT;c.lineWidth=4.2;c.stroke();c.strokeStyle='#a87a4a';c.lineWidth=2.3;c.stroke()});
  /* live: the flag, the blue banner with the gold tower, the hoist's rope and the block going up */
  flag(c,fx,fy+1,t,K.blue,21,11);
  {const sw=Math.sin(t*1.4)*1.1,x=-1,y0=-kH+.5,y1=-44,BP=()=>{c.beginPath();c.moveTo(x-7.5,y0);c.lineTo(x+7.5,y0);c.lineTo(x+7.5+sw*.4,y1);c.lineTo(x+sw,y1-4.5);c.lineTo(x-7.5+sw*.4,y1);c.closePath()};c.save();c.translate(1.8,1.6);BP();c.fillStyle='rgba(25,20,50,.25)';c.fill();c.restore();BP();fs(c,K.blue,OUT,1.6);
    c.beginPath();c.moveTo(x-5.2,y0+2.5);c.lineTo(x+5.2,y0+2.5);c.lineTo(x+5.2+sw*.4,y1-2.4);c.lineTo(x+sw,y1-6.5);c.lineTo(x-5.2+sw*.4,y1-2.4);c.closePath();c.strokeStyle=K.gold;c.lineWidth=1.1;c.stroke();
    c.save();c.translate(x+sw*.25,-58);c.scale(1.05,1.05);c.beginPath();c.moveTo(-3.6,5);c.lineTo(-3.6,-3);c.lineTo(-4.4,-3);c.lineTo(-4.4,-6);c.lineTo(-2.4,-6);c.lineTo(-2.4,-4.6);c.lineTo(-.9,-4.6);c.lineTo(-.9,-6);c.lineTo(.9,-6);c.lineTo(.9,-4.6);c.lineTo(2.4,-4.6);c.lineTo(2.4,-6);c.lineTo(4.4,-6);c.lineTo(4.4,-3);c.lineTo(3.6,-3);c.lineTo(3.6,5);c.closePath();c.fillStyle=K.gold;c.fill();c.restore()}
  const hy=-62-((Math.sin(t*.7)+1)*.5)*18;c.beginPath();c.moveTo(33,-93);c.lineTo(33,hy-6);c.lineCap='round';c.strokeStyle='#d9c48a';c.lineWidth=1.1;c.stroke();rr(c,29,hy-6,8,6.5,1.2);fs(c,'#d2d8e1',OUT,1.3);
  /* still: the plank, the mason (all but his hammer arm), the fresh block in the keep */
  tw_still(c,'mason',c=>{tA_knob(c,fx,fy);c.lineCap='round';c.beginPath();c.moveTo(7,py);c.lineTo(27,py);c.strokeStyle=OUT;c.lineWidth=4.2;c.stroke();c.strokeStyle='#c49a62';c.lineWidth=2.4;c.stroke();
    rr(c,px-4.5,py-12,9,11,2.6);fs(c,'#7a5a3a',OUT,1.3);ell(c,px,py-15.5,3.8,3.8);fs(c,K.skin,OUT,1.2);c.beginPath();c.arc(px,py-16.3,4.2,Math.PI,0);c.closePath();fs(c,'#c8a050',OUT,1.1);
    c.fillStyle='rgba(255,255,255,.5)';c.fillRect(3.5,-68,5,4.5)});
  /* live: his arm and hammer, the chips flying */
  {const hm=Math.max(0,Math.sin(t*5.5)),ax=px-4-hm*3,ay=py-8-hm*6;line(c,px-2,py-9,ax,ay,OUT,3.2);line(c,px-2,py-9,ax,ay,K.skin,1.6);c.save();c.translate(ax,ay);c.rotate(-.9-hm*.8);line(c,0,0,0,-6,'#6a4024',1.6);rr(c,-2.4,-8,4.8,2.6,.8);fs(c,'#5a6070',OUT,.9);c.restore();
    if(hm>.9){c.fillStyle='#fff4c0';c.beginPath();for(let i=0;i<3;i++){const a=-2.6+i*.55,x=px-9+Math.cos(a)*3,y=py-10+Math.sin(a)*3;c.moveTo(x+.8,y);c.arc(x,y,.8,0,TAU)}c.fill()}}
  /* still: the gate wall and its shields, the drum towers, the glacis, the door */
  tw_still(c,'front',c=>{
    const gwall=[-15,-6,15,-6,15,-32,-15,-32],gg=c.createLinearGradient(-34,0,34,0);gg.addColorStop(0,K.st1);gg.addColorStop(.5,K.st);gg.addColorStop(1,K.st2);
    poly(c,gwall);fs(c,gg,OUT,2);tA_stones(c,gwall,-15,15,-6,-32,5.6,10,2.2);
    c.fillStyle='#2b2130';c.fillRect(-15,-32,30,3);rr(c,-16,-36,32,4.4,1.2);fs(c,K.st1,OUT,1.5);
    const GL=tA_cren(c,-15,15,-36,-39.5,-46,3,K.st,1.8);
    for(let i=0;i<3;i++){const x=GL[i]+GL.m/2;tA_shield(c,x,-39,i===1?.8:.7,K.blue,i===1?K.gold:'#dfe4eb',i===1?[K.gold,'chev']:['#dfe4eb','chev'])}
    const dh=56,dg=c.createLinearGradient(-r,0,r,0);dg.addColorStop(0,'#a9b2c1');dg.addColorStop(.3,'#d3dae3');dg.addColorStop(.75,'#939db1');dg.addColorStop(1,'#717b90');
    const drum=x=>{c.moveTo(x-r,-dh);c.lineTo(x-r,-6);c.ellipse(x,-6,r,2.8,0,Math.PI,0,true);c.lineTo(x+r,-dh);c.closePath()};
    for(const s of[-1,1]){c.save();c.translate(s*cx,0);c.beginPath();drum(0);c.fillStyle=dg;c.fill();c.restore()}
    c.beginPath();for(const s of[-1,1]){const x0=s*cx;for(let y=-11.6,k=0;y>-dh+1;y-=5.8,k++){c.moveTo(x0+r,y);c.ellipse(x0,y,r,2.8,0,0,Math.PI);for(let j=0;j<4;j++){const a=.45+j*.75+(k%2)*.37;if(a>2.95)continue;const x=x0+Math.cos(a)*r,yy=y+Math.sin(a)*2.8;c.moveTo(x,yy);c.lineTo(x,yy+5.8)}}}
    c.lineCap='round';c.strokeStyle=K.mor;c.lineWidth=1.15;c.stroke();
    c.beginPath();for(const s of[-1,1])drum(s*cx);c.strokeStyle=OUT;c.lineWidth=2;c.stroke();
    c.beginPath();for(const s of[-1,1]){c.rect(s*cx-1.4,-40,2.8,10);c.rect(s*cx-3,-36,6,2.2)}c.fillStyle='#2b2130';c.fill();
    const R2=r+2.6,y0=-dh+2;c.beginPath();for(const s of[-1,1]){const x=s*cx;c.moveTo(x-r,y0);c.lineTo(x-R2,y0-5.5);c.lineTo(x+R2,y0-5.5);c.lineTo(x+r,y0);c.ellipse(x,y0,r,2.4,0,0,Math.PI)}fs(c,K.st2,OUT,1.5);
    c.beginPath();for(const s of[-1,1]){const x=s*cx;for(let k=-3;k<=3;k++){const xx=x+k*r*.27;c.moveTo(xx,y0+2.4*Math.cos(k*.42)-.5);c.lineTo(xx+(xx-x)*.15,y0-5)}}c.strokeStyle='rgba(38,30,50,.45)';c.lineWidth=1;c.stroke();
    const y1=y0-5,y2=y1-4.5,y3=y1-9;c.beginPath();for(const s of[-1,1]){const x=s*cx;c.moveTo(x-R2,y1);for(const q of[[-1,-.5],[-.24,.24],[.5,1]]){c.lineTo(x+q[0]*R2,y1);c.lineTo(x+q[0]*R2,y3);c.lineTo(x+q[1]*R2,y3);c.lineTo(x+q[1]*R2,y1)}c.lineTo(x+R2,y1);c.lineTo(x+R2,y2);c.lineTo(x-R2,y2);c.closePath()}
    fs(c,'#b9c1cd',OUT,1.6);c.beginPath();for(const s of[-1,1]){const x=s*cx;for(const q of[[-1,-.5],[-.24,.24],[.5,1]])c.rect(x+q[0]*R2-.5,y3-2,(q[1]-q[0])*R2+1,2.6)}fs(c,K.blue,OUT,1.2);
    c.beginPath();for(const s of[-1,1]){const x=s*cx;c.rect(x+.5*R2+.8,y3+.6,.5*R2-1.6,y2-y3-.6);c.rect(x+R2*.3,y2+.4,R2*.7-.8,y1-y2-.8)}c.fillStyle='rgba(40,40,95,.2)';c.fill();
    const gl=[-34,1,34,1,32,-6,-32,-6];poly(c,gl);fs(c,gg,OUT,2);tA_stones(c,gl,-34,34,1,-6,3.5,12,4.4);
    tA_gateA(c,gw,gh,GO)});
  /* live: the portcullis */
  tA_gateL(c,gw,gh,f,GO);
  /* still: the voussoirs, the torches' brackets, the foot */
  tw_still(c,'gate',c=>{tA_gateB(c,gw,gh,GO);for(const s of[-1,1])tA_torchA(c,s*19.5,-15);tA_foot(c,32,false)});
  /* live: the torches' flames, the dust */
  for(const s of[-1,1])tA_torchL(c,s*19.5,-15,t+s*.9,'255,170,70','#fff1b0','#ffa63d');
  tA_dust(c,f,gw,'215,200,170')}

/* ----- the hollowed world: black stone set with skulls, bone, rags, blood, and their own light ----- */
var tA_DK={st:'#4c4453',st1:'#655c6d',st2:'#383140',st3:'#252029',mor:'rgba(8,0,12,.55)',hi:'rgba(255,235,230,.13)',dk:'rgba(0,0,0,.22)',lt:'rgba(255,220,220,.07)',iron:'#26222c',rag:'#6e0d12',rag2:'#3a0d10',hide:'#b89a80'};
/* skulls in one batch: [[x,y,k]] (k = scale of a 9-wide skull); burn = indices of skulls whose eyes burn (ecol) */
function tA_skulls(c,L,col,burn,ecol){if(!L.length)return;c.beginPath();for(const q of L){const x=q[0],y=q[1],k=q[2],a=Math.PI*.85;c.moveTo(x+Math.cos(a)*9*k,y-2*k+Math.sin(a)*9*k);c.arc(x,y-2*k,9*k,a,Math.PI*.15);c.lineTo(x+5*k,y+8*k);c.lineTo(x-5*k,y+8*k);c.closePath()}fs(c,col||BONE,OUT,1.2);
  c.beginPath();for(const q of L){const x=q[0],y=q[1],k=q[2];c.moveTo(x-1*k,y-1.5*k);c.ellipse(x-3.6*k,y-1.5*k,2.6*k,3*k,0,0,TAU);c.moveTo(x+6.2*k,y-1.5*k);c.ellipse(x+3.6*k,y-1.5*k,2.6*k,3*k,0,0,TAU);c.moveTo(x,y+2*k);c.lineTo(x-1.4*k,y+5*k);c.lineTo(x+1.4*k,y+5*k);c.closePath()}c.fillStyle='#1b0b0e';c.fill();
  if(L.some(q=>q[2]>=.42)){c.beginPath();for(const q of L){if(q[2]<.42)continue;const x=q[0],y=q[1],k=q[2];for(const d of[-2,0,2]){c.moveTo(x+d*k,y+6*k);c.lineTo(x+d*k,y+8*k)}}c.strokeStyle=OUT;c.lineWidth=.9;c.lineCap='butt';c.stroke()}
  if(burn&&burn.length){c.beginPath();for(const i of burn){const q=L[i],x=q[0],y=q[1],k=q[2];for(const s of[-1,1]){c.moveTo(x+s*3.6*k+1.3*k,y-1.3*k);c.arc(x+s*3.6*k,y-1.3*k,1.3*k,0,TAU)}}c.fillStyle=ecol||'#ff3b2f';c.fill()}}
/* long bones in one batch: [[x0,y0,x1,y1]], all w wide, knuckled at both ends */
function tA_bones(c,L,w,col){if(!L.length)return;c.beginPath();for(const b of L){c.moveTo(b[0],b[1]);c.lineTo(b[2],b[3])}c.lineCap='round';c.strokeStyle=OUT;c.lineWidth=w+2.4;c.stroke();c.strokeStyle=col||BONE2;c.lineWidth=w;c.stroke();
  c.beginPath();for(const b of L){const a=Math.atan2(b[3]-b[1],b[2]-b[0]),nx=-Math.sin(a)*w*.42,ny=Math.cos(a)*w*.42;for(const p of[[b[0],b[1]],[b[2],b[3]]])for(const s of[-1,1]){const x=p[0]+nx*s,y=p[1]+ny*s;c.moveTo(x+w*.55,y);c.arc(x,y,w*.55,0,TAU)}}fs(c,BONE,OUT,1)}
/* blood running from (x,y), len long, swelling and shrinking a little: one stroke and one fill for all */
function tA_drips(c,L,t){c.beginPath();for(const d of L){const n=d[2]*(.75+.25*Math.sin(t*1.3+d[0]*.7));c.moveTo(d[0],d[1]);c.lineTo(d[0],d[1]+n)}c.strokeStyle='#9c0f14';c.lineWidth=1.5;c.lineCap='round';c.stroke();
  c.beginPath();for(const d of L){const n=d[2]*(.75+.25*Math.sin(t*1.3+d[0]*.7))+1;c.moveTo(d[0]+1.3,d[1]+n);c.ellipse(d[0],d[1]+n,1.3,1.7,0,0,TAU)}c.fillStyle='#b3161c';c.fill()}
/* a torn rag on a pole, waving, its end in tatters */
function tA_rag(c,x,y,t,col,w,h){c.beginPath();const n=6;for(let i=0;i<=n;i++){const u=i/n;c.lineTo(x+u*w,y+Math.sin(t*4.2+u*4)*2.2*u)}
  for(let i=n;i>=0;i--){const u=i/n;c.lineTo(x+u*w-(i%2?2.5:0),y+h-u*2+Math.sin(t*4.2+u*4+.6)*2.2*u+(i%2?-3*u:2*u))}c.closePath();fs(c,col,OUT,1.4)}
/* the jaw, in three runs: the dark mouth (still); the burning throat and the fangs that bite down on fire (live); the ring of vertebrae and the step (still) */
function tA_jawA(c,gw,gh){tA_gateP_(c,gw,gh);fs(c,'#120507',OUT,2)}
function tA_jawL(c,gw,gh,f,t,o){const top=-gh-gw,pu=.5+.5*Math.sin(t*2.4);c.save();tA_gateP_(c,gw,gh);c.clip();
  c.fillStyle=`rgba(${o.rgb},${.55+.25*pu+f*.3})`;ell(c,0,1,gw*.95,gh*.75);c.fill();
  c.fillStyle=o.core;ell(c,0,1.5,gw*.5,gh*.3);c.fill();
  const yb=lerp(top+(gh+gw)*.5,-2.5,Math.min(1,f*1.5));c.beginPath();for(let x=-gw+2.2,i=0;x<gw-1;x+=3.5,i++){const tip=yb+(i%2?-2.5:1.5);c.moveTo(x-1.7,top-3);c.lineTo(x+1.7,top-3);c.lineTo(x+.4,tip);c.lineTo(x-.2,tip+.3);c.closePath()}
  for(let x=-gw+3.5,i=0;x<gw-2;x+=4.2,i++){c.moveTo(x-1.6,.5);c.lineTo(x+1.6,.5);c.lineTo(x,-4-(i%2)*1.6);c.closePath()}fs(c,BONE,OUT,1);c.restore();
  glow(c,0,-gh*.5,gw*2+f*10,o.rgb,.35+.2*pu+f*.4)}
function tA_jawB(c,gw,gh,o){const R=gw+3;
  c.beginPath();c.moveTo(-R,0);c.lineTo(-R,-gh);c.arc(0,-gh,R,Math.PI,0);c.lineTo(R,0);c.lineCap='butt';c.strokeStyle=OUT;c.lineWidth=7.6;c.stroke();c.strokeStyle=o.ring;c.lineWidth=4.8;c.stroke();
  c.beginPath();for(let k=1;k<10;k++){const a=Math.PI+k*Math.PI/10;c.moveTo(Math.cos(a)*(R-2.4),-gh+Math.sin(a)*(R-2.4));c.lineTo(Math.cos(a)*(R+2.4),-gh+Math.sin(a)*(R+2.4))}
  for(let y=-3.2;y>-gh;y-=3.2)for(const s of[-1,1]){c.moveTo(s*(R-2.4),y);c.lineTo(s*(R+2.4),y)}c.strokeStyle='rgba(30,10,20,.7)';c.lineWidth=1;c.stroke();
  rr(c,-R-2,-2.2,2*R+4,3.6,1.2);fs(c,tA_DK.st2,OUT,1.4)}

function tA_dead(c,l,st){const t=st.t||0,f=st.fire||0,D=tA_DK,T=l>=3,pu=.5+.5*Math.sin(t*2.4),hit=Math.min(1,f*1.6),EM='255,60,40';
  const G=[null,[33,30,8,28.5,26.5,39,4,9.5,10],[34,31,9,29.5,28,46,5,10,12],[34,31.5,11,28.5,26.5,64,5,11.5,14]][l];
  const pb=G[0],pt=G[1],ph=G[2],wb=G[3],wt=G[4],H=G[5],n=G[6],gw=G[7],gh=G[8],sx=wt+2.5,py=-H-4.5,my=-H-9,mt=-H-16,top=-gh-gw;
  const xAt=y=>lerp(wb,wt,(-y-ph)/(H-ph)),L=tA_crenX(-sx,sx,n),m=L.m,gx=-sx+(n-1)*(m+L.g)-L.g/2,fx=-sx+4,fy=mt-(l>1?22:19),gy=-H-27,fyy=-H-42,tx=s=>s*(sx+1),e=f*7,JO={rgb:EM,core:'#ffb070',ring:BONE2};
  /* the skulls that never move (one batch, drawn late as before) and the drips */
  const S=[],burn=[];if(!T)S.push([fx,fy-3,.3]);for(let x=-wt+3.6;x<wt-2;x+=7)S.push([x,-H+2.4,.3]);if(l===1)for(const q of L)S.push([q+m/2,mt-1.5,.3]);
  if(l===1){S.push([0,top-7.5,.56]);burn.push(S.length-1)}if(!T){const y=-H*.6;for(const s of[-1,1]){S.push([s*(wt-7),y,.42]);burn.push(S.length-1)}}
  const dr=[];for(let x=-wt+7,i=0;x<wt-3;x+=7,i++)if(i%3===(T?1:0)&&Math.abs(x)>6)dr.push([x+(i%3)*.8,-H+5.5,2.5+tA_h(i+l)*4]);
  /* still: the stain, the far parapet; the rag's pole and the guard's spear (L1, L2), or the gong's frame of long bones (L3) */
  tw_still(c,'back',c=>{c.fillStyle='rgba(120,10,16,.35)';ell(c,0,0,37,10);c.fill();tA_cren(c,-sx,sx,my+2,my-3,mt-3,n,'#342d39',1.6,3);
    if(!T){line(c,fx,my,fx,fy,OUT,3.2);line(c,fx,my,fx,fy,'#2a2530',1.6);tA_spear(c,gx,my+1,true)}
    else{tA_bones(c,[[-16.5,my,-16.5,fyy-1],[16.5,my,16.5,fyy-1],[-20,fyy+2,20,fyy+2]],2.8,BONE2);
      c.beginPath();c.moveTo(-5,fyy+3);c.lineTo(-4,gy-10);c.moveTo(5,fyy+3);c.lineTo(4,gy-10);c.strokeStyle='#6b5a4a';c.lineWidth=1.3;c.stroke()}});
  /* live: the rag and the skeleton guard (L1, L2); the skin gong with its sigil of blood, the femur that strikes it, the sparks (L3) */
  if(!T){tA_rag(c,fx,fy+1,t,D.rag,l>1?19:16,l>1?11:10);tA_guard(c,gx,my+1,t+.7,D.rag2,'#5a5050',true)}
  else{const sh=hit*Math.sin(t*60)*1.2,a=lerp(.5+Math.sin(t*1.3)*.04,-.32,hit),hx=10+Math.sin(a)*15,hy=fyy+2+Math.cos(a)*15;
    c.save();c.translate(sh,0);const gg=c.createRadialGradient(-3,gy-3,1,0,gy,12.5);gg.addColorStop(0,'#e3cbb0');gg.addColorStop(.6,'#b08c70');gg.addColorStop(1,'#6e5040');ell(c,0,gy,12,12);fs(c,gg,OUT,2);
    c.beginPath();for(let i=0;i<14;i++){const q=i*TAU/14;c.moveTo(Math.cos(q)*9.6,gy+Math.sin(q)*9.6);c.lineTo(Math.cos(q)*12,gy+Math.sin(q)*12)}c.lineCap='round';c.strokeStyle='#3a2a22';c.lineWidth=1;c.stroke();
    glow(c,0,gy,16+hit*20,EM,.3+.25*pu+hit*.6);c.beginPath();c.arc(0,gy,6.5,0,TAU);c.moveTo(0,gy-6.5);c.lineTo(5.6,gy+3.2);c.lineTo(-5.6,gy+3.2);c.closePath();c.moveTo(1.8,gy+.6);c.arc(0,gy+.6,1.8,0,TAU);
    c.strokeStyle=`rgba(255,${60+hit*150|0},${40+hit*100|0},${.65+.3*pu})`;c.lineWidth=1.5;c.lineCap='round';c.stroke();
    if(hit>0){c.fillStyle=`rgba(255,120,90,${.55*hit})`;ell(c,0,gy,12,12);c.fill()}c.restore();
    tA_bones(c,[[10,fyy+2,hx,hy]],2.6,BONE);
    c.fillStyle=`rgba(255,110,80,${.55+.35*pu})`;c.beginPath();for(let i=0;i<5;i++){const a=-t*(.8+i*.13)+i*1.3,rr_=14+3*Math.sin(t*1.7+i),x=Math.cos(a)*rr_,y=gy+Math.sin(a)*rr_*.8,q=.7+.5*Math.sin(t*5+i*2);c.moveTo(x+q,y);c.arc(x,y,q,0,TAU)}c.fill()}
  /* still: (L3) the black turrets with bone spires; the wall, the plinth, the band on its skulls, the parapet, the dark mouth */
  tw_still(c,'walls',c=>{
    if(T){c.beginPath();for(const s of[-1,1]){const x=tx(s);c.moveTo(x-6.5,mt-5);c.lineTo(x-6.5,-H+3);c.lineTo(x-1.6,-H+10);c.lineTo(x+1.6,-H+10);c.lineTo(x+6.5,-H+3);c.lineTo(x+6.5,mt-5);c.closePath()}fs(c,D.st,OUT,1.8);
      c.beginPath();for(const s of[-1,1]){const x=tx(s);c.moveTo(x+1.5,mt-5);c.lineTo(x+6.5,mt-5);c.lineTo(x+6.5,-H+3);c.lineTo(x+1.6,-H+10);c.closePath();c.rect(x-1,-H-8,2,6)}c.fillStyle='rgba(0,0,0,.28)';c.fill();
      c.beginPath();for(const s of[-1,1]){const x=tx(s);c.moveTo(x-9,mt-4);c.quadraticCurveTo(x-3,mt-12,x,mt-28);c.quadraticCurveTo(x+3,mt-12,x+9,mt-4);c.closePath()}fs(c,'#3b3243',OUT,1.8);
      c.beginPath();for(const s of[-1,1]){const x=tx(s);c.moveTo(x-6.6,mt-6);c.quadraticCurveTo(x-2.4,mt-12,x-.6,mt-24);c.moveTo(x+1.5,mt-6);c.quadraticCurveTo(x+2,mt-14,x+.4,mt-24)}c.lineCap='round';c.strokeStyle='rgba(255,120,100,.35)';c.lineWidth=1.1;c.stroke();
      c.beginPath();for(const s of[-1,1]){const x=tx(s);c.rect(x-7,mt-7,14,3)}fs(c,'#6e0d12',OUT,1.3);
      tA_bones(c,[[tx(-1),mt-27,tx(-1),mt-38],[tx(1),mt-27,tx(1),mt-38]],2,BONE)}
    const wall=[-wb,-ph+.5,wb,-ph+.5,wt,-H,-wt,-H],wg=c.createLinearGradient(-wb,0,wb,0);wg.addColorStop(0,D.st1);wg.addColorStop(.42,D.st);wg.addColorStop(1,D.st2);
    poly(c,wall);fs(c,wg,OUT,2);tA_stones(c,wall,-wb,wb,-ph,-H,T?6:5.6,T?11:10.5,l*3.1,D);
    poly(c,[7,-ph,wb,-ph,wt,-H,7,-H]);c.fillStyle='rgba(0,0,0,.16)';c.fill();
    const pl=[-pb,1,pb,1,pt,-ph,-pt,-ph];poly(c,pl);fs(c,wg,OUT,2);tA_stones(c,pl,-pb,pb,1,-ph,ph/2+.3,12,l*5.3,D);
    c.fillStyle='#120507';c.fillRect(-wt,-H,2*wt,4);rr(c,-sx,-H-4.6,2*sx,4.8,1.2);fs(c,T?'#5e0a0e':D.st1,OUT,1.6);
    tA_cren(c,-sx,sx,py,my,mt,n,D.st,1.8,3);tA_crenLight(c,L,-sx,sx,py,my,mt,D.hi,'rgba(0,0,0,.22)');
    tA_jawA(c,gw,gh)});
  /* live: red lightning from the spires (L3); the throat and the fangs */
  if(T){const zap=Math.sin(t*5.3)+Math.sin(t*8.9+1)+hit*3;if(zap>.7){const k=Math.floor(t*14);c.beginPath();for(const s of[-1,1]){if(hit<.2&&tA_h(k+s)<.4)continue;let x=tx(s),y=mt-38;c.moveTo(x,y);for(let i=1;i<=4;i++){const u=i/4;x=lerp(tx(s),s*8,u)+(i<4?(tA_h(k+i*3+s)-.5)*6:0);y=lerp(mt-38,gy-6,u)+(i<4?(tA_h(k*1.3+i+s)-.5)*5:0);c.lineTo(x,y)}}
    c.lineCap='round';c.strokeStyle='rgba(255,60,40,.45)';c.lineWidth=3.4;c.lineJoin='round';c.stroke();c.strokeStyle='#ffd0c0';c.lineWidth=1.2;c.stroke()}}
  tA_jawL(c,gw,gh,f,t,JO);
  /* still: the ring of vertebrae; the hide banner's rod (L2) */
  tw_still(c,'jaw',c=>{tA_jawB(c,gw,gh,JO);if(l===2){const y0=-H+.5;line(c,-10,y0,10,y0,OUT,3);line(c,-10,y0,10,y0,BONE2,1.6)}});
  /* live: the runes (L3); the banners that sway; the glow of the skull windows (L1, L2) */
  if(T){c.beginPath();for(let k=0;k<7;k++){const a=Math.PI+(k+.5)*Math.PI/7,R=gw+3,x=Math.cos(a)*R,y=-gh+Math.sin(a)*R;c.moveTo(x-1,y-1.3);c.lineTo(x+1,y);c.lineTo(x-1,y+1.3)}
    c.strokeStyle=`rgba(255,80,60,${.6+.3*pu+hit*.4})`;c.lineWidth=1.2;c.lineCap='round';c.stroke()}
  if(l===2){const sw=Math.sin(t*1.7)*1.2,y0=-H+.5,y1=top-6;
    c.beginPath();c.moveTo(-7,y0+1);c.lineTo(7,y0+1);c.lineTo(7+sw*.4,y1);c.lineTo(4+sw,y1-3);c.lineTo(1+sw,y1+1);c.lineTo(-3+sw,y1-3);c.lineTo(-7+sw*.4,y1);c.closePath();fs(c,D.hide,OUT,1.6);
    c.beginPath();c.moveTo(-4.5,y0+3);c.lineTo(-3.5,y1-2);c.moveTo(3.8,y0+2);c.lineTo(4.6,y1-3);for(let y=y0+5;y<y1-3;y+=3.4){c.moveTo(-5.5,y);c.lineTo(-2.5,y+.8);c.moveTo(2.8,y+.6);c.lineTo(5.8,y)}c.lineCap='round';c.strokeStyle='#5a3a2a';c.lineWidth=.9;c.stroke();
    const ey=(y0+y1)/2-1;c.beginPath();c.moveTo(sw*.4-5,ey);c.quadraticCurveTo(sw*.4,ey-4.4,sw*.4+5,ey);c.quadraticCurveTo(sw*.4,ey+4.4,sw*.4-5,ey);fs(c,'#8e1b1f',OUT,1);c.fillStyle='#ffb070';ell(c,sw*.4,ey,1.6,2.2);c.fill();dr.push([sw*.4-1,ey+3.4,5],[sw*.4+2.5,ey+2.6,3])}
  else if(T){const sw=Math.sin(t*1.5)*1.2;c.beginPath();for(const s of[-1,1]){const x=s*20,y0=-H+1,y1=-H+28;c.moveTo(x-5.5,y0);c.lineTo(x+5.5,y0);c.lineTo(x+5.5+sw*.3,y1-2);c.lineTo(x+3+sw*.5,y1+1);c.lineTo(x+1+sw*.6,y1-5);c.lineTo(x-2+sw*.5,y1+.5);c.lineTo(x-5.5+sw*.3,y1-3);c.closePath()}fs(c,D.rag,OUT,1.6);
    c.beginPath();for(const s of[-1,1]){const x=s*20+sw*.3,y=-H+9;for(const d of[-2.6,0,2.6]){c.moveTo(x+d-1.6,y);c.lineTo(x+d+1.2,y+11)}}c.strokeStyle=BONE2;c.lineWidth=1.4;c.lineCap='round';c.stroke()}
  if(!T){const y=-H*.6;for(const s of[-1,1])glow(c,s*(wt-7),y-1,9+3*pu,EM,.35+.2*pu)}
  /* still: (L3) the banners' rods and the face's sockets; (L2) the black iron on the corners */
  if(T)tw_still(c,'face',c=>{line(c,-27,-H+1,-13,-H+1,BONE2,2.2);line(c,13,-H+1,27,-H+1,BONE2,2.2);
    const ey=top-13;c.beginPath();for(const s of[-1,1]){c.moveTo(s*3,ey-3);c.quadraticCurveTo(s*9,ey-7.5,s*12,ey-1);c.quadraticCurveTo(s*9,ey+5,s*3.5,ey+3);c.closePath()}fs(c,'#120507',OUT,1.6)});
  if(l===2)tw_still(c,'iron',c=>{c.beginPath();for(const s of[-1,1]){c.moveTo(s*wb,-ph);c.lineTo(s*(wb-4.5),-ph);c.lineTo(s*(wt-4.5),-H);c.lineTo(s*wt,-H);c.closePath()}fs(c,D.iron,OUT,1.5)});
  /* live: the burning eyes of the face (L3); the horns that jab and the impaled skulls' stakes (L2) */
  if(T){const ey=top-13;glow(c,0,ey,22+hit*14,EM,.35+.25*pu+hit*.5);c.fillStyle=`rgb(255,${90+pu*60+hit*100|0},${60+hit*120|0})`;c.beginPath();for(const s of[-1,1]){c.moveTo(s*7.5+2.2,ey);c.ellipse(s*7.5,ey,2.2,2.6,0,0,TAU)}c.fill()}
  const SM=[];
  if(l===2){c.beginPath();for(const s of[-1,1])for(const y of[-16,-28,-40]){const x=xAt(y);c.moveTo(s*(x-1),y-3.4);c.quadraticCurveTo(s*(x+6+e*.6),y-3.5,s*(x+11+e),y-7-e*.3);c.quadraticCurveTo(s*(x+5+e*.5),y+.5,s*(x-1),y+2.8);c.closePath()}
    for(const a of L){c.moveTo(a+m/2-2,mt+1);c.lineTo(a+m/2+2,mt+1);c.lineTo(a+m/2,mt-6-e*.4);c.closePath()}fs(c,BONE,OUT,1.3);
    c.beginPath();for(const s of[-1,1]){c.moveTo(s*23,-ph+1);c.lineTo(s*(24+e*.3),-ph-15-e);SM.push([s*(23.8+e*.25),-ph-8-e*.6,.36])}c.lineCap='round';c.strokeStyle=OUT;c.lineWidth=3;c.stroke();c.strokeStyle='#3a3540';c.lineWidth=1.5;c.stroke();
    dr.push([-23.6,-ph-5,4],[24,-ph-5.5,5])}
  /* still: the face's brows (L3), the skulls that never move, the bones on the ground */
  tw_still(c,'skulls',c=>{if(T){const ey=top-13;c.beginPath();for(const s of[-1,1]){c.moveTo(s*2.4,ey-6);c.lineTo(s*12.5,ey-9.5)}c.lineCap='round';c.strokeStyle=OUT;c.lineWidth=2.2;c.stroke()}
    tA_skulls(c,S,BONE,burn);tA_bones(c,[[-pb+2,2,-pb+11,-.5],[pb-12,3,pb-3,1.5]],1.8,BONE2)});
  /* live: the impaled skulls (they jab with the stakes), the blood, the embers rising from the jaw, the dust */
  tA_skulls(c,SM,BONE);tA_drips(c,dr,t);
  c.fillStyle=`rgba(255,${120+pu*60|0},60,.85)`;c.beginPath();for(let i=0;i<4;i++){const u=(t*.45+i*.25)%1,x=Math.sin(t*1.7+i*2.1)*gw*.7,y=-gh*.5-u*(gh+gw+12),r=1.2*(1-u)+.3;c.moveTo(x+r,y);c.arc(x,y,r,0,TAU)}c.fill();
  tA_dust(c,f,gw,'150,40,40')}
/* the Ossuary (the dead Bulwark): skull-walled drum towers, coffins for shields, a green-burning jaw, a skeleton mason setting skulls, a net of skulls on the hoist */
function tA_ossuary(c,st){const t=st.t||0,f=st.fire||0,D=tA_DK,gw=9,gh=11.5,cx=24,r=10.5,pu=.5+.5*Math.sin(t*2.1),GR='120,255,150',JO={rgb:GR,core:'#e0ffd8',ring:BONE2};
  const kH=70,kw=24,ks=26.5,kpy=-kH-4.5,kmy=-kH-9,kmt=-kH-16,fx=-ks+5,fy=kmt-20,px=17,py=-74,dh=56,R2=r+2.6,y0=-dh+2,y1=y0-5,y2=y1-4.5,y3=y1-9;
  /* the skulls that never move, in one late batch: the finial, the keep's niches, the mason's head, the fresh skull, the towers', the keystone */
  const S=[],burn=[];S.push([fx,fy-3,.3]);for(let x=-kw+4;x<kw-2;x+=6.8)S.push([x,-kH+2.4,.3]);S.push([px,py-15.5,.42]);burn.push(S.length-1);S.push([4.5,-66,.34]);burn.push(S.length-1);
  for(const s of[-1,1])for(let k=0;k<4;k++){const y=-17.5-k*12.6;if(y<-dh+5)continue;for(let j=0;j<3;j++){const a=.75+j*.8+(k%2)*.4;if(a>2.6)continue;S.push([s*cx+Math.cos(a)*r*.78,y+Math.sin(a)*2.2,.4*(.55+.45*Math.sin(a))]);if(k===2&&j===1)burn.push(S.length-1)}}
  S.push([0,-gh-gw-6,.5]);burn.push(S.length-1);
  /* still: the stain, the keep (far parapet, the rag's pole, wall, band, merlons) */
  tw_still(c,'keep',c=>{c.fillStyle='rgba(40,90,50,.3)';ell(c,0,0,38,10);c.fill();tA_cren(c,-ks,ks,kmy+2,kmy-3,kmt-3,5,'#342d39',1.6,3);
    line(c,fx,kmy,fx,fy,OUT,3.2);line(c,fx,kmy,fx,fy,'#2a2530',1.6);
    const kwall=[-kw,-30,kw,-30,kw-1,-kH,-kw+1,-kH],kg=c.createLinearGradient(-kw,0,kw,0);kg.addColorStop(0,'#5a5262');kg.addColorStop(.45,'#463e4e');kg.addColorStop(1,'#2f2936');
    poly(c,kwall);fs(c,kg,OUT,2);tA_stones(c,kwall,-kw,kw,-30,-kH,6,10.5,7.7,D);
    c.fillStyle='#120507';c.fillRect(-kw+1,-kH,2*kw-2,4);rr(c,-ks,-kH-4.6,2*ks,4.8,1.2);fs(c,D.st1,OUT,1.6);
    const KL=tA_cren(c,-ks,ks,kpy,kmy,kmt,5,D.st,1.8,3);tA_crenLight(c,KL,-ks,ks,kpy,kmy,kmt,D.hi,'rgba(0,0,0,.22)')});
  /* live: the green rags, the scaffold of long bones with the mason's arm (one batch, as it moves), the hoist's rope */
  tA_rag(c,fx,fy+1,t,'#2f5a3a',21,11);
  const sw=Math.sin(t*1.4)*1.1,hy=-62-((Math.sin(t*.7)+1)*.5)*18,hm=Math.max(0,Math.sin(t*5.5));
  {const x=-1,y0_=-kH+5,y1_=-44;c.beginPath();c.moveTo(x-6,y0_);c.lineTo(x+6,y0_);c.lineTo(x+6+sw*.4,y1_-1);c.lineTo(x+3+sw*.6,y1_+2);c.lineTo(x+1+sw,y1_-4);c.lineTo(x-2+sw*.6,y1_+1);c.lineTo(x-6+sw*.4,y1_-2);c.closePath();fs(c,'#2f5a3a',OUT,1.6)}
  const ax=px-4-hm*3,ay=py-8-hm*6;tA_bones(c,[[11,-52,11,-92],[23,-52,23,-92],[11,-58,23,-72],[16,-94,35,-94],[px-2,py-9,ax,ay]],2.4,BONE2);
  c.beginPath();c.moveTo(33,-93);c.lineTo(33,hy-6);c.lineCap='round';c.strokeStyle='#8a7a5a';c.lineWidth=1.1;c.stroke();
  /* still: the plank and the mason's body */
  tw_still(c,'mason',c=>{c.lineCap='round';c.beginPath();c.moveTo(7,py);c.lineTo(27,py);c.strokeStyle=OUT;c.lineWidth=4.2;c.stroke();c.strokeStyle='#4a3424';c.lineWidth=2.4;c.stroke();
    rr(c,px-4.5,py-12,9,11,2.6);fs(c,D.rag,OUT,1.3);c.beginPath();for(const y of[-9,-6.5,-4])c.moveTo(px-2.5,py+y),c.lineTo(px+2.5,py+y);c.strokeStyle=BONE2;c.lineWidth=1;c.stroke()});
  /* live: the mason's mallet, the chips of green light */
  {c.save();c.translate(ax,ay);c.rotate(-.9-hm*.8);line(c,0,0,0,-6,BONE2,1.6);rr(c,-2.6,-8.4,5.2,3,1);fs(c,BONE,OUT,.9);c.restore();
    if(hm>.9){c.fillStyle='#d8ffd0';c.beginPath();for(let i=0;i<3;i++){const a=-2.6+i*.55,x=px-9+Math.cos(a)*3,y=py-10+Math.sin(a)*3;c.moveTo(x+.8,y);c.arc(x,y,.8,0,TAU)}c.fill()}}
  /* still: the gate wall with its coffins, the drum towers walled with skulls between courses of bone ends, the guard's spear */
  tw_still(c,'front',c=>{
    const gwall=[-15,-6,15,-6,15,-32,-15,-32],gg=c.createLinearGradient(-34,0,34,0);gg.addColorStop(0,D.st1);gg.addColorStop(.5,D.st);gg.addColorStop(1,D.st2);
    poly(c,gwall);fs(c,gg,OUT,2);tA_stones(c,gwall,-15,15,-6,-32,5.6,10,2.2,D);
    c.fillStyle='#120507';c.fillRect(-15,-32,30,3);rr(c,-16,-36,32,4.4,1.2);fs(c,D.st1,OUT,1.5);
    const GL=tA_cren(c,-15,15,-36,-39.5,-46,3,D.st,1.8,2);
    c.beginPath();for(let i=0;i<3;i++){const x=GL[i]+GL.m/2,y=-40,k=i===1?1.1:1;c.moveTo(x-3*k,y-7*k);c.lineTo(x+3*k,y-7*k);c.lineTo(x+4.6*k,y-3*k);c.lineTo(x+2.6*k,y+8*k);c.lineTo(x-2.6*k,y+8*k);c.lineTo(x-4.6*k,y-3*k);c.closePath()}fs(c,'#4a3424',OUT,1.6);
    c.beginPath();for(let i=0;i<3;i++){const x=GL[i]+GL.m/2,y=-40,k=i===1?1.1:1;c.moveTo(x,y-5*k);c.lineTo(x,y+5.5*k);c.moveTo(x-2.6*k,y-2*k);c.lineTo(x+2.6*k,y-2*k)}c.strokeStyle=BONE;c.lineWidth=1.5;c.lineCap='round';c.stroke();
    const dg=c.createLinearGradient(-r,0,r,0);dg.addColorStop(0,'#4a4252');dg.addColorStop(.32,'#615868');dg.addColorStop(.78,'#3a3340');dg.addColorStop(1,'#29232e');
    const drum=x=>{c.moveTo(x-r,-dh);c.lineTo(x-r,-6);c.ellipse(x,-6,r,2.8,0,Math.PI,0,true);c.lineTo(x+r,-dh);c.closePath()};
    for(const s of[-1,1]){c.save();c.translate(s*cx,0);c.beginPath();drum(0);c.fillStyle=dg;c.fill();c.restore()}
    c.beginPath();for(const s of[-1,1])drum(s*cx);c.strokeStyle=OUT;c.lineWidth=2;c.stroke();
    c.beginPath();for(const s of[-1,1])for(let k=0;k<4;k++){const y=-10.5-k*12.6;for(let j=0;j<6;j++){const a=.32+j*.5+(k%2)*.25;if(a>2.85)continue;const x=s*cx+Math.cos(a)*r*.92,yy=y+Math.sin(a)*2.6,rr_=1.4*(.55+.45*Math.sin(a));c.moveTo(x+rr_,yy);c.arc(x,yy,rr_,0,TAU)}}fs(c,BONE2,OUT,.8);
    tA_spear(c,-cx-1,y2+1,true)});
  /* live: the skeleton on the left tower, behind its crown */
  tA_guard(c,-cx-1,y2+1,t+1.9,D.rag2,'#5a5050',true);
  /* still: the towers' jagged crowns, the glacis, the dark mouth */
  tw_still(c,'crowns',c=>{c.beginPath();for(const s of[-1,1]){const x=s*cx;c.moveTo(x-r,y0);c.lineTo(x-R2,y0-5.5);c.lineTo(x+R2,y0-5.5);c.lineTo(x+r,y0);c.ellipse(x,y0,r,2.4,0,0,Math.PI)}fs(c,D.st2,OUT,1.5);
    c.beginPath();for(const s of[-1,1]){const x=s*cx;c.moveTo(x-R2,y1);for(const q of[[-1,-.5],[-.24,.24],[.5,1]]){c.lineTo(x+q[0]*R2,y1);c.lineTo(x+q[0]*R2,y3+tA_h(q[0]+s)*2);c.lineTo(x+(q[0]+q[1])*R2/2,y3-2);c.lineTo(x+q[1]*R2,y3+tA_h(q[1]+s)*2);c.lineTo(x+q[1]*R2,y1)}c.lineTo(x+R2,y1);c.lineTo(x+R2,y2);c.lineTo(x-R2,y2);c.closePath()}fs(c,D.st,OUT,1.6);
    c.beginPath();for(const s of[-1,1]){const x=s*cx;c.rect(x+.5*R2+.8,y3+.6,.5*R2-1.6,y2-y3-.6);c.rect(x+R2*.3,y2+.4,R2*.7-.8,y1-y2-.8)}c.fillStyle='rgba(0,0,0,.28)';c.fill();
    const gg=c.createLinearGradient(-34,0,34,0);gg.addColorStop(0,D.st1);gg.addColorStop(.5,D.st);gg.addColorStop(1,D.st2);
    const gl=[-34,1,34,1,32,-6,-32,-6];poly(c,gl);fs(c,gg,OUT,2);tA_stones(c,gl,-34,34,1,-6,3.5,12,4.4,D);tA_jawA(c,gw,gh)});
  /* live: the green throat and the fangs */
  tA_jawL(c,gw,gh,f,t,JO);
  /* still: the ring of vertebrae, the skulls that never move, the torches' brackets, the bones on the ground */
  tw_still(c,'skulls',c=>{tA_jawB(c,gw,gh,JO);tA_skulls(c,S,BONE,burn,'#9dff9a');for(const s of[-1,1])tA_torchA(c,s*19.5,-15);tA_bones(c,[[-32,2,-23,-.5],[22,3,31,1.5]],1.8,BONE2)});
  /* live: the skulls that move (the one sewn to the swaying rag, the net on the hoist), the green flames, the blood, the motes, the dust */
  tA_skulls(c,[[-1+sw*.3,-57,.42],[31.5,hy+.5,.3],[34.5,hy+.5,.3],[33,hy-3,.3]],BONE,[0],'#9dff9a');
  for(const s of[-1,1])tA_torchL(c,s*19.5,-15,t+s*.9,GR,'#e8ffe0','#5fe07a');
  tA_drips(c,[[-8,-31,3],[7,-31,4],[-20,-69,4],[14,-69,3]],t);
  c.fillStyle=`rgba(170,255,170,${.6+.3*pu})`;c.beginPath();for(let i=0;i<5;i++){const u=(t*.4+i*.2)%1,x=Math.sin(t*1.3+i*2.1)*gw*.8+(i%2?-cx:0)*(i>2?1:0),y=-gh*.5-u*(gh+gw+14),rr_=1.2*(1-u)+.3;c.moveTo(x+rr_,y);c.arc(x,y,rr_,0,TAU)}c.fill();
  tA_dust(c,f,gw,'90,140,90')}

TOWER_ART.bastion=function(c,l,st){st=st||{};c.save();try{if(l>=3&&st.br==='b')tA_bulwark(c,st);else tA_live(c,l,st)}finally{c.restore()}};
DTOWER_ART.bastion=function(c,l,st){st=st||{};c.save();try{if(l>=3&&st.br==='b')tA_ossuary(c,st);else tA_dead(c,l,st)}finally{c.restore()}};

/* ---------- the Longbow Roost (roost): Longbow, Twinbow, Hawkeye Spire, Volley Tower; Gallows Roost, Bonethrower ---------- */
/* TOWER_ART.roost / DTOWER_ART.roost. Origin = the centre of the foot, y up is negative; l = 1..3, st.br 'b' = the Volley Tower (dead: the Bonethrower).
   L1 Longbow, L2 Twinbow (two archers), L3a Hawkeye Spire (a marksman and a hawk), L3b Volley Tower (four archers); dead: the Gallows Roost and Hangman's Spire.
   The middle archer's bow is held at (0,-(h+19)), h = 46/54/62: the game looses the arrow 14 px along st.aim from there. Archers face st.aim (mirrored when it
   points left), lean out when it points down, loose on st.fire = 1 and draw again as it falls. All archers are drawn together part by part (every hood in one
   path, every bow in another), so four cost little more than one. */

function tB_k(col){return REMAP&&typeof col==='string'?REMAP(col):col}
function tB_F(c,col){c.fillStyle=tB_k(col);c.fill()}
function tB_S(c,col,w){c.strokeStyle=tB_k(col);c.lineWidth=w;c.stroke()}
/* straight segments [x0,y0,x1,y1, ...] as one path */
function tB_segs(c,L){c.beginPath();for(let i=0;i<L.length;i+=4){c.moveTo(L[i],L[i+1]);c.lineTo(L[i+2],L[i+3])}}
/* timber (or bone) members in one go: outline, wood, and a lit edge on the upper-left side. List each member bottom to top or left to right */
function tB_beams(c,L,w,col,hi){tB_segs(c,L);tB_S(c,OUT,w+2.6);tB_S(c,col,w);
  if(hi){c.beginPath();for(let i=0;i<L.length;i+=4){const dx=L[i+2]-L[i],dy=L[i+3]-L[i+1],d=Math.hypot(dx,dy)||1,ox=dy/d*w*.27,oy=-dx/d*w*.27;
    c.moveTo(L[i]+dx*.1+ox,L[i+1]+dy*.1+oy);c.lineTo(L[i+2]-dx*.1+ox,L[i+3]-dy*.1+oy)}tB_S(c,hi,Math.max(.8,w*.28))}}
/* a dressed stone face: trapezoid from y0 (half width w0) up to y1 (half width w1), coursed, some blocks lighter or darker, right side in shade */
function tB_wall(c,y0,y1,w0,w1,step,K,dead){poly(c,[-w0,y0,w0,y0,w1,y1,-w1,y1]);fs(c,K.st,OUT,2);
  const lit=new Path2D(),dim=new Path2D(),m=new Path2D();let r=0;
  for(let y=y0;y>y1+.5;y-=step,r++){const yt=Math.max(y1,y-step),u=(y0-(y+yt)/2)/(y0-y1),w=lerp(w0,w1,u)-.8;if(yt>y1+.5){m.moveTo(-w,yt);m.lineTo(w,yt)}
    let x0=-w,k=0;const bw=step*1.7;for(let x=-w+((r%2)?bw*.5:bw*.95);;x+=bw,k++){const xe=Math.min(x,w);const tone=(r*5+k*3+(dead?1:0))%7;
      if(tone===0)lit.rect(x0+.7,yt+.7,xe-x0-1.4,y-yt-1.4);else if(tone===3)dim.rect(x0+.7,yt+.7,xe-x0-1.4,y-yt-1.4);if(x>=w)break;m.moveTo(x,y);m.lineTo(x,yt);x0=x}}
  c.fillStyle=tB_k(K.stL);c.fill(lit);c.fillStyle=tB_k(K.st2);c.fill(dim);
  poly(c,[w0*.3,y0,w0,y0,w1,y1,w1*.3,y1]);tB_F(c,K.shade);c.strokeStyle=tB_k(K.mort);c.lineWidth=1.2;c.stroke(m)}
/* skulls, all in one path: [x,y,s] */
function tB_skulls(c,S){c.beginPath();for(const q of S){const x=q[0],y=q[1],s=q[2];c.moveTo(x+2.4*s,y+3.4*s);c.arc(x,y-s,4*s,.75,Math.PI-.75,true);c.lineTo(x-2.4*s,y+3.4*s);c.closePath()}fs(c,BONE,OUT,1.1);
  c.beginPath();for(const q of S){const x=q[0],y=q[1],s=q[2];c.moveTo(x-.4*s,y-.9*s);c.ellipse(x-1.6*s,y-.9*s,1.2*s,1.4*s,0,0,TAU);c.moveTo(x+2.8*s,y-.9*s);c.ellipse(x+1.6*s,y-.9*s,1.2*s,1.4*s,0,0,TAU);
    c.moveTo(x,y+.8*s);c.lineTo(x-.7*s,y+2.2*s);c.lineTo(x+.7*s,y+2.2*s);c.closePath()}tB_F(c,'#1b0b0e')}
/* blood running off an edge: [x,y,len] */
function tB_drips(c,L,t){c.beginPath();for(let i=0;i<L.length;i++){const q=L[i],n=q[2]+1.5*Math.sin(t*1.7+(q.length>3?q[3]:i)*2.1);c.moveTo(q[0],q[1]);c.lineTo(q[0],q[1]+n)}tB_S(c,'#9c0f14',1.5);
  c.beginPath();for(let i=0;i<L.length;i++){const q=L[i],n=q[2]+1.5*Math.sin(t*1.7+(q.length>3?q[3]:i)*2.1);c.moveTo(q[0]+1.3,q[1]+n+1);c.ellipse(q[0],q[1]+n+1,1.3,1.7,0,0,TAU)}tB_F(c,'#9c0f14')}
/* flags of one colour in one go, each the same shape as flag(): [x,y,t,len,ht] */
function tB_flags(c,F,col){c.beginPath();for(const f of F){const x=f[0],y=f[1],t=f[2],len=f[3],ht=f[4],n=6;for(let i=0;i<=n;i++){const u=i/n;if(i)c.lineTo(x+u*len,y+Math.sin(t*5+u*4)*2.2*u);else c.moveTo(x,y)}
  for(let i=n;i>=0;i--){const u=i/n;c.lineTo(x+u*len,y+ht-u*2+Math.sin(t*5+u*4+.6)*2.2*u)}c.closePath()}fs(c,col,OUT,1.5)}
/* a scalloped valance under an eave from x0 to x1 at y: n scallops of depth d */
function tB_valance(c,x0,x1,y,n,d,col,trim){c.beginPath();c.moveTo(x0,y-1.5);c.lineTo(x1,y-1.5);const w=(x1-x0)/n;for(let i=n;i>0;i--){const xa=x0+i*w,xb=xa-w;c.lineTo(xa,y+1);c.quadraticCurveTo((xa+xb)/2,y+1+d*2,xb,y+1)}c.closePath();fs(c,col,OUT,1.4);
  if(trim){c.beginPath();c.moveTo(x0+1,y+.2);c.lineTo(x1-1,y+.2);tB_S(c,trim,1.4)}}

function tB_pal(l,A,B,D){
  const cl=D?(A?['#4a1a22','#2e0e14','#6e2a32']:B?['#5e0a0e','#3c0508','#83191c']:['#4a2228','#2e1418','#74343c']):
           (A?['#2f72b3','#1f4f86','#5c9be0']:B?['#b8443a','#852c25','#dd6c5c']:['#3f8f4a','#2b6a36','#64b26c']);
  return D?{wd:'#5f5047',wd2:'#4a3e37',wd3:'#352b26',wdD:'#262022',wdL:B?'#a87262':'#8e9e7c',st:'#57505c',st2:'#423b47',stL:'#6d6672',shade:'rgba(0,0,0,.3)',mort:'rgba(0,0,0,.45)',
     rope:'#b89360',iron:'#2a2228',ironL:'#6a6070',cl:cl[0],cl2:cl[1],clL:cl[2],trim:A?'#8a7a5a':B?BONE2:'#7a0e12',skin:BONE,leather:'#3a2a1c',fletch:'#9c0f14',fletchA:'#1c1820',
     steel:BONE2,shaft:BONE,string:'#c2545a',bow:BONE,bowL:'#fffaf0',tunic:RAG2,sleeve:BONE2,brace:BONE2,braceL:BONE,grass:'#3a3036',plank:'#3a2a1c'}
   :{wd:'#b57d47',wd2:'#8c5c30',wd3:'#6b4a2a',wdD:'#5a3d24',wdL:'#dcaa70',st:'#aab2be',st2:'#8f99aa',stL:'#cfd5de',shade:'rgba(40,40,90,.17)',mort:'rgba(43,33,48,.3)',
     rope:'#dcc68c',iron:'#4d566b',ironL:'#9aa3b2',cl:cl[0],cl2:cl[1],clL:cl[2],trim:A?'#f2d16b':B?'#efe6cf':'#e2b84d',skin:'#f0c9a0',leather:'#7a4a22',fletch:B?'#f3ecd9':'#d9544a',fletchA:A?'#f2d16b':'#f3ecd9',
     steel:'#d3dae5',shaft:'#c99a5c',string:'rgba(250,244,228,.85)',bow:A?'#4a2a14':'#6b3f1c',bowL:A?'#a8743c':'#a8703c',tunic:cl[0],sleeve:cl[0],brace:'#8c5c30',braceL:'#b07a44',grass:'#6f9a3a',plank:'#b57d47'}}

/* the archers at xs (bow hand pivot at y = P), drawn together. pass 0: quiver, body, head (behind the parapet); pass 1: arms, bow, arrow */
function tB_squad(c,xs,P,st,pass,K,D,o){
  const t=st.t||0,fire=clamp(st.fire||0,0,1),aim0=st.aim==null?-.35:(+st.aim||0),n=xs.length;
  /* each archer of a squad picks its own enemy: a slight fan about st.aim, drifting a little */
  const R=xs.map((x,i)=>{const aim=aim0+(n>1?((i-(n-1)/2)/(n-1))*(n>2?.34:.16)+Math.sin(t*.8+i*1.7)*.04:0),L=Math.cos(aim)<0;let a=L?Math.PI-aim:aim;a=clamp(Math.atan2(Math.sin(a),Math.cos(a)),-1.45,1.45);
    const ln=clamp(a*.3,-.2,.42);return{sx:L?-1:1,ca:Math.cos(a),sa:Math.sin(a),cl:Math.cos(ln),sl:Math.sin(ln)}});
  const rel=fire>.55,pull=rel?0:1-fire/.55,BL=o.big?14.5:o.small?11.5:12.5,gx=12,tx=gx-lerp(2,5,pull),ru=rel?(fire-.55)/.45:0;
  const nx=rel?tx:lerp(tx-.6,-3.4,pull),nv=rel?Math.sin(fire*70)*ru*1.6:0,hx=rel?lerp(tx-1,-8,ru):nx,hy=rel?-1.8*ru:0;
  const bob=i=>Math.sin(t*2.3+i*1.9)*.45,HF_=(i,x,y)=>{const r=R[i];return[x*r.cl-(y-10)*r.sl,10+x*r.sl+(y-10)*r.cl]},AF_=(i,u,v)=>{const r=R[i];return[u*r.ca-v*r.sa,u*r.sa+v*r.ca]};
  const W=(i,p,b)=>[xs[i]+R[i].sx*p[0],P+p[1]+(b||0)],M=p=>c.moveTo(p[0],p[1]),Ln=p=>c.lineTo(p[0],p[1]),Q=(q,p)=>c.quadraticCurveTo(q[0],q[1],p[0],p[1]);
  const hd=i=>{const p=HF_(i,-.6,-9.4),b=bob(i);return[p[0],p[1]+R[i].sa*.8+b]},Hp=(i,x,y)=>{const h=hd(i);return W(i,[h[0]+x,h[1]+y])};
  if(pass===0){
    /* the quiver on the back, its feathers over the shoulder */
    c.beginPath();for(let i=0;i<n;i++){const b=bob(i);M(W(i,HF_(i,-4.8,-5.6),b));Ln(W(i,HF_(i,-7.8,7),b))}tB_S(c,OUT,6.4);tB_S(c,K.leather,4.4);
    c.beginPath();for(let i=0;i<n;i++){const b=bob(i),q=W(i,HF_(i,-4.8,-5.6),b);for(const f of[[-3.2,-10.6],[-5.3,-11.2],[-7.4,-9.8]]){M(q);Ln(W(i,HF_(i,f[0],f[1]),b))}}tB_S(c,K.fletch,2.3);
    /* the body, and the quiver's strap across it (ribs in the dark) */
    c.beginPath();for(let i=0;i<n;i++){const b=bob(i),p=(x,y)=>W(i,HF_(i,x,y),b);M(p(-6,12));Ln(p(-6,.6));Q(p(-6,-3.9),p(-1.6,-3.9));Ln(p(1.6,-3.9));Q(p(6.2,-3.9),p(6.2,.6));Ln(p(6.2,12));c.closePath()}fs(c,K.tunic,OUT,1.5);
    c.beginPath();for(let i=0;i<n;i++){const b=bob(i);if(D){for(const y of[-.5,2,4.5]){M(W(i,HF_(i,-3.6,y),b));Ln(W(i,HF_(i,3.8,y-.6),b))}}else{M(W(i,HF_(i,-4.4,-2.8),b));Ln(W(i,HF_(i,5.4,8),b))}}tB_S(c,D?BONE2:K.leather,D?1.3:1.9);
    /* the head: a face (a skull in the dark) under a hood with a long tail, or under a kettle hat on the Volley Tower */
    c.beginPath();for(let i=0;i<n;i++){const f=Hp(i,1,.3);c.moveTo(f[0]+4.3,f[1]);c.ellipse(f[0],f[1],4.3,4.3,0,0,TAU);
      if(D){M(Hp(i,-.4,2.6));Ln(Hp(i,4.9,2.3));Ln(Hp(i,4.5,5.2));Ln(Hp(i,0,5.2));c.closePath()}else{M(Hp(i,4.4,-1.3));Ln(Hp(i,6.4,1.1));Ln(Hp(i,4.2,1.8));c.closePath()}}
    tB_S(c,OUT,2.8);tB_F(c,K.skin);
    if(o.hat){c.beginPath();for(let i=0;i<n;i++){M(Hp(i,-5.2,-2.4));Q(Hp(i,-5,-9.6),Hp(i,.4,-9.6));Q(Hp(i,5.6,-9.6),Hp(i,5.6,-2.4));Ln(Hp(i,8,-1.4));Q(Hp(i,.4,-4.4),Hp(i,-7.6,-1.4));c.closePath()}fs(c,D?'#5a4a40':'#b8c0cc',OUT,1.4);
      c.beginPath();for(let i=0;i<n;i++){M(Hp(i,-3.4,-4));Q(Hp(i,-3,-8),Hp(i,.4,-8.4))}tB_S(c,D?'#7a6a5a':'#eef2f7',1.3)}
    else{c.beginPath();for(let i=0;i<n;i++){const sw=Math.sin(t*2.1+i*1.3)*.7;M(Hp(i,3.2,-3.9));Q(Hp(i,.6,-8.3),Hp(i,-4.7,-3.7));Q(Hp(i,-7.8,-3.2),Hp(i,-10.8,.8+sw));
        if(D){Ln(Hp(i,-8.6,1.4));Ln(Hp(i,-9.4,3.2+sw));Ln(Hp(i,-6.4,1.8))}else Q(Hp(i,-6.8,.4),Hp(i,-5.1,3.6));
        const b=bob(i);Ln(W(i,HF_(i,-7.2,1.2),b));if(D){for(let k=1;k<=5;k++)Ln(W(i,HF_(i,-7.2+k*2.9,1.2+(k%2?2.6:0)),b))}else Q(W(i,HF_(i,0,4.6),b),W(i,HF_(i,7.4,1.4),b));
        Ln(Hp(i,3.1,4.6));Q(Hp(i,-1.9,3.9),Hp(i,-1.7,-.3));Q(Hp(i,-1.3,-3.8),Hp(i,3.2,-3.9));c.closePath()}fs(c,K.cl,OUT,1.4);
      c.beginPath();for(let i=0;i<n;i++){M(Hp(i,2.2,-5));Q(Hp(i,-.2,-7.3),Hp(i,-3.9,-4.9))}tB_S(c,K.clL,1.3);
      if(o.big){c.beginPath();for(let i=0;i<n;i++){const f=Math.sin(t*2.6)*.6;M(Hp(i,-3,-5.6));Q(Hp(i,-5.4,-12+f),Hp(i,-11.4,-12.6+f));Q(Hp(i,-7.4,-9),Hp(i,-3,-5.6));c.closePath()}fs(c,D?BONE2:'#f6f1e2',OUT,1.1)}
      if(o.trim){c.beginPath();for(let i=0;i<n;i++){M(Hp(i,3.1,4.6));Q(Hp(i,-1.9,3.9),Hp(i,-1.7,-.3));Q(Hp(i,-1.3,-3.8),Hp(i,3.2,-3.9))}tB_S(c,o.trim,1.3)}}
    /* the eye: a dot looking down the arrow (an empty socket with a red coal in the dark) */
    c.beginPath();for(let i=0;i<n;i++){const e=Hp(i,3,-.7+R[i].sa*.5);c.moveTo(e[0]+(D?1.5:.9),e[1]);c.ellipse(e[0],e[1],D?1.5:.9,D?1.7:1.1,0,0,TAU);if(D){M(Hp(i,4.6,.6));Ln(Hp(i,4,2));Ln(Hp(i,5.2,2));c.closePath()}}tB_F(c,D?'#1b0b0e':'#2b2130');
    if(D){c.beginPath();for(let i=0;i<n;i++){const e=Hp(i,3.2,-.7+R[i].sa*.5);c.moveTo(e[0]+.85,e[1]);c.ellipse(e[0],e[1],.85,.85,0,0,TAU)}tB_F(c,'#ff3b2f');
      if(!NOGLOW){c.save();c.globalCompositeOperation='lighter';c.beginPath();for(let i=0;i<n;i++){const e=Hp(i,3.2,-.7+R[i].sa*.5);c.moveTo(e[0]+3,e[1]);c.ellipse(e[0],e[1],3,3,0,0,TAU)}tB_F(c,'rgba(255,50,30,.32)');c.restore()}}
    return}
  /* pass 1: the arms (the bow arm out to the grip, the draw arm folded back to the string), the bow, the string, the arrow, the hands */
  c.beginPath();for(let i=0;i<n;i++){const b=bob(i);M(W(i,HF_(i,2.4,-2.6),b));Ln(W(i,AF_(i,gx-1.2,0)));M(W(i,HF_(i,-3,-2.4),b));Ln(W(i,AF_(i,hx-6.6,hy-1.6)));Ln(W(i,AF_(i,hx-.4,hy)))}
  tB_S(c,OUT,D?3.8:4.8);tB_S(c,K.sleeve,D?1.8:2.8);
  c.beginPath();for(let i=0;i<n;i++){M(W(i,AF_(i,tx,-BL)));Q(W(i,AF_(i,gx+2.6,-BL*.5)),W(i,AF_(i,gx,0)));Q(W(i,AF_(i,gx+2.6,BL*.5)),W(i,AF_(i,tx,BL)))}tB_S(c,OUT,4.4);tB_S(c,K.bow,2.4);tB_S(c,K.bowL,.8);
  if(o.gold){c.beginPath();for(let i=0;i<n;i++)for(const s of[-1,1]){M(W(i,AF_(i,tx+.3,s*BL)));Ln(W(i,AF_(i,tx+1.6,s*(BL-3.2))))}tB_S(c,o.gold,2.4)}
  c.beginPath();for(let i=0;i<n;i++){M(W(i,AF_(i,tx,-BL)));Ln(W(i,AF_(i,nx,nv)));Ln(W(i,AF_(i,tx,BL)))}tB_S(c,K.string,.9);
  if(!rel){c.beginPath();for(let i=0;i<n;i++){M(W(i,AF_(i,nx,0)));Ln(W(i,AF_(i,nx+20,0)))}tB_S(c,OUT,2.9);tB_S(c,K.shaft,1.4);
    c.beginPath();for(let i=0;i<n;i++){M(W(i,AF_(i,nx+19.2,-2.1)));Ln(W(i,AF_(i,nx+24.8,0)));Ln(W(i,AF_(i,nx+19.2,2.1)));c.closePath()}fs(c,K.steel,OUT,.9);
    c.beginPath();for(let i=0;i<n;i++)for(const s of[-1,1]){M(W(i,AF_(i,nx+.4,0)));Ln(W(i,AF_(i,nx+3.2,s*2.5)));Ln(W(i,AF_(i,nx+7.2,s*2.5)));Ln(W(i,AF_(i,nx+5.8,0)));c.closePath()}tB_F(c,K.fletchA)}
  if(fire>.6){c.beginPath();for(let i=0;i<n;i++){M(W(i,AF_(i,gx+4,0)));Ln(W(i,AF_(i,gx+6+18*fire,0)))}tB_S(c,D?`rgba(255,90,70,${(fire-.6)*1.8})`:o.gleam?`rgba(255,226,130,${(fire-.6)*2})`:`rgba(255,255,255,${(fire-.6)*1.8})`,o.gleam?2:1.6)}
  c.beginPath();for(let i=0;i<n;i++)for(const p of[AF_(i,gx-.4,0),AF_(i,hx,hy)]){const w=W(i,p);c.moveTo(w[0]+2,w[1]);c.ellipse(w[0],w[1],2,2,0,0,TAU)}fs(c,K.skin,OUT,1);
  /* the marksman's arrow: one in three strikes true, and it gleams gold now and then */
  if(o.gleam&&!rel){const g=Math.pow(Math.max(0,Math.sin(st.t*.9)),40);if(g>.05){const p=W(0,AF_(0,nx+23,0));glow(c,p[0],p[1],7,D?'120,255,140':'255,220,120',.8*g);
    c.fillStyle=tB_k(D?'#c8ffb0':'#fff6cf');c.beginPath();c.moveTo(p[0],p[1]-6*g);c.lineTo(p[0]+1.2,p[1]-1.2);c.lineTo(p[0]+6*g,p[1]);c.lineTo(p[0]+1.2,p[1]+1.2);c.lineTo(p[0],p[1]+6*g);c.lineTo(p[0]-1.2,p[1]+1.2);c.lineTo(p[0]-6*g,p[1]);c.lineTo(p[0]-1.2,p[1]-1.2);c.closePath();c.fill()}}
}

/* a bird on a perch, feet at (x,y): the hawk (living) or a carrion crow (dark); it looks about and now and then rouses and beats its wings */
function tB_bird(c,x,y,t,s,f,D){c.save();c.translate(x,y);c.scale(f*s,s);const fl=Math.pow(Math.max(0,Math.sin(t*1.15)),6),look=Math.sin(t*.6)>.2?1:-1;
  const body=D?'#211c24':'#8a5a32',wing=D?'#141118':'#5e3c22',belly=D?'#2e2830':'#efe0c0';
  c.beginPath();c.moveTo(-1.6,-2);c.lineTo(-5.2,4.6);c.lineTo(-2.2,5.4);c.lineTo(.6,-.6);c.closePath();c.moveTo(4.2,-6);c.ellipse(0,-6,4.2,6,-.25,0,TAU);c.moveTo(4.6,-12);c.ellipse(1.4,-12.4,3.1,2.9,0,0,TAU);tB_S(c,OUT,2.6);tB_F(c,body);
  c.beginPath();c.ellipse(1.4,-5,2.4,4.2,-.25,0,TAU);tB_F(c,belly);
  c.beginPath();c.moveTo(look>0?3.8:-1,-13);c.lineTo(look>0?6.6:-3.8,-11.6);c.lineTo(look>0?3.8:-1,-10.6);c.closePath();tB_F(c,D?BONE2:'#e2b84d');
  c.beginPath();const ex=look>0?2.6:.2;c.ellipse(ex,-12.8,.9,.9,0,0,TAU);tB_F(c,D?'#ff3b2f':'#1b1020');
  /* the near wing: folded along the back, or raised in a beat */
  c.save();c.translate(-.6,-9);c.rotate(fl*2.5);c.beginPath();c.moveTo(1.2,0);c.quadraticCurveTo(-3.6,1,-5.4,9.4+fl*2);c.lineTo(-3.2,8.2);c.lineTo(-2.6,10+fl*2);c.quadraticCurveTo(2.6,5,1.2,0);c.closePath();fs(c,wing,OUT,1.1);c.restore();
  c.beginPath();c.moveTo(-1,-.6);c.lineTo(-1.6,1.2);c.moveTo(1.4,-.6);c.lineTo(1.6,1.2);tB_S(c,D?BONE2:'#e2b84d',1.2);c.restore()}

/* a hanged man on a rope, swinging (the dark only) */
function tB_hanged(c,x,y0,len,ph,t,s){c.save();c.translate(x,y0);c.rotate(Math.sin(t*1.5+ph)*.13);line(c,0,0,0,len,'#b89360',1.3);c.translate(0,len);c.scale(s,s);
  c.beginPath();c.moveTo(-1.6,16);c.lineTo(-2.2,23);c.moveTo(1.6,16);c.lineTo(2.1,22);tB_S(c,OUT,3.2);tB_S(c,ROT2,1.7);
  rr(c,-3.4,5.6,6.8,11,2.5);fs(c,RAG,OUT,1.2);ell(c,.4,3,3.3,3.5);fs(c,ROT,OUT,1.2);c.beginPath();c.ellipse(1.5,2.6,.8,.9,0,0,TAU);tB_F(c,'#1b0b0e');c.restore()}

function tB_roost(c,l,st,D){
  const t=st.t||0,B=l>=3&&st.br==='b',A=l>=3&&!B,K=tB_pal(l,A,B,D);
  const h=[0,46,54,62][l],dk=-h-8,db=dk+9,P=-h-19,rt=P+5.5;
  const G=l===1?{pb:23,pt:20,ph:10,lb:17,lt:12.5,lw:4.4,dw:26}:l===2?{pb:25,pt:22,ph:14,lb:19,lt:13.5,lw:5,dw:29}:A?{pb:20,pt:16.5,ph:47,lb:14,lt:13,lw:5,dw:29}:{pb:31,pt:28,ph:36,lb:24,lt:22,lw:6,dw:44};
  const xs=l===2?[-11,11]:B?[-32,-11,11,32]:[0],o={hat:B,small:B,trim:A?K.trim:null,big:A,gold:A?(D?BONE:'#f2d16b'):null,gleam:A};
  const pw=G.dw-1,ey=l===2?-98:A?-106:-112,px=l===2?25:A?24.5:41,tx_=B?[-12,12]:[-11],ty=-15,sl=B?[[-21,-21],[21,-21]]:[[0,-31]];
  c.save();c.lineCap='round';c.lineJoin='round';
  /* ===== still: the ground, the footing or stone storey, the legs and bracing, the ladder, the deck ===== */
  tw_still(c,'base',c=>{c.lineCap='round';c.lineJoin='round';
  /* ----- the ground: tufts of grass (blood and bones in the dark) ----- */
  if(D){c.beginPath();c.ellipse(2,0,Math.min(G.pb+6,33),9,0,0,TAU);tB_F(c,'rgba(110,8,14,.42)');
    tB_segs(c,[Math.max(-G.pb-5,-31),2,-G.pb+3,-1, G.pb-2,3,Math.min(G.pb+6,31),1]);tB_S(c,OUT,3.6);tB_S(c,BONE2,2)}
  else{c.beginPath();for(const g of[[Math.max(-G.pb-1,-29),1],[G.pb-2,2],[-G.pb+9,3],[Math.min(G.pb+3,29),-1]]){c.moveTo(g[0]-4,g[1]);c.lineTo(g[0]-2.6,g[1]-5);c.lineTo(g[0]-1,g[1]-1);c.lineTo(g[0]+.4,g[1]-7);c.lineTo(g[0]+1.6,g[1]-1);c.lineTo(g[0]+3.4,g[1]-4.6);c.lineTo(g[0]+4.2,g[1]);c.closePath()}tB_F(c,K.grass)}
  /* ----- the back legs ----- */
  tB_beams(c,[-G.lb+6,-G.ph,-G.lt+3.5,db, G.lb-6,-G.ph,G.lt-3.5,db],G.lw-1.2,K.wdD);
  if(l>=2)tB_beams(c,[-G.lb+6,-G.ph-4,G.lt-3.5,db-2],G.lw*.5,K.wdD);
  /* ----- the footing, or the stone storey ----- */
  tB_wall(c,1,-G.ph,G.pb,G.pt,l>=3?7:5.5,K,D);
  rr(c,-G.pt-2,-G.ph-3.5,2*G.pt+4,4.5,1.6);fs(c,K.stL,OUT,1.5);
  if(l>=3){/* a door with iron straps, arrow slits, corbels under the cornice */
    const dw=B?7.5:6,dh=B?20:17;c.beginPath();c.moveTo(-dw,1);c.lineTo(-dw,-dh+dw);c.quadraticCurveTo(-dw,-dh,0,-dh);c.quadraticCurveTo(dw,-dh,dw,-dh+dw);c.lineTo(dw,1);c.closePath();fs(c,D?'#1b1216':'#5b3a22',OUT,1.7);
    tB_segs(c,[-dw+1,-5,dw-1,-5, -dw+1,-dh+7,dw-1,-dh+7]);if(B)c.moveTo(0,0),c.lineTo(0,-dh+1);tB_S(c,D?'#57505c':K.iron,1.5);
    c.beginPath();for(const q of sl){rr(c,q[0]-1.8,q[1]-5,3.6,10,1.6)}fs(c,D?'#0e0608':'#2b2130',OUT,1);
    if(D){c.beginPath();for(const q of sl){c.moveTo(q[0]+.9,q[1]-1);c.ellipse(q[0],q[1]-1,.9,.9,0,0,TAU)}tB_F(c,'#ff3b2f');if(!NOGLOW){c.save();c.globalCompositeOperation='lighter';c.beginPath();for(const q of sl){c.moveTo(q[0]+3.4,q[1]-1);c.ellipse(q[0],q[1]-1,3.4,4,0,0,TAU)}tB_F(c,'rgba(255,40,30,.28)');c.restore()}}
    else{/* the torches' sticks and brackets (their flames are live) */
      tB_segs(c,[].concat(...tx_.map(x=>[x+Math.sign(x)*1.5,ty+4,x,ty-2])));tB_S(c,OUT,3.2);tB_S(c,'#5b3a22',1.6);
      c.beginPath();for(const x of tx_){c.rect(x-2.2,ty+3,4.4,2)}tB_F(c,K.iron)}
    c.beginPath();const cx=B?[-22,-11,0,11,22]:[-12,0,12];for(const x of cx){c.moveTo(x-3,-G.ph-3.5);c.lineTo(x+3,-G.ph-3.5);c.lineTo(x+1.5,-G.ph+1.5);c.lineTo(x-1.5,-G.ph+1.5);c.closePath()}fs(c,K.st2,OUT,1.1);
    if(D){tB_skulls(c,B?[[-24,-7,.55],[24,-9,.55],[-13,-29,.5],[13,-30,.5]]:[[-13,-8,.55],[13,-10,.5],[-9,-31,.48]])}}
  else if(D)tB_skulls(c,l===1?[[-11,-3,.55],[2,-4,.55],[13,-2,.5]]:[[-14,-3,.55],[-2,-5,.6],[11,-4,.55],[19,-9,.45]]);
  /* ----- the front legs, the bracing ----- */
  const y0=-G.ph-3,leg=[-G.lb,y0,-G.lt,db, G.lb,y0,G.lt,db],lx=(s,y)=>s*lerp(G.lb,G.lt,(y0-y)/(y0-db));
  if(l===2){/* the boarded lower stage with its door */
    const yb=y0,yt=-33;poly(c,[lx(-1,yb),yb,lx(1,yb),yb,lx(1,yt),yt,lx(-1,yt),yt]);fs(c,K.plank,OUT,1.5);
    c.beginPath();for(let x=-15;x<16;x+=4.4){c.moveTo(x,yb-1);c.lineTo(x*.95,yt+1)}tB_S(c,D?'rgba(0,0,0,.45)':'rgba(70,40,15,.38)',1.1);
    poly(c,[4,yb,lx(1,yb),yb,lx(1,yt),yt,4,yt]);tB_F(c,'rgba(40,20,5,.16)');
    c.beginPath();c.moveTo(-5,yb);c.lineTo(-5,yb-9);c.quadraticCurveTo(-5,yb-14,0,yb-14);c.quadraticCurveTo(5,yb-14,5,yb-9);c.lineTo(5,yb);c.closePath();fs(c,D?'#0e0608':'#3b2a22',OUT,1.5);
    if(D){c.save();c.globalCompositeOperation='lighter';c.beginPath();c.ellipse(0,yb-5,4,5,0,0,TAU);tB_F(c,'rgba(120,255,120,.18)');c.restore()}
    else{tB_segs(c,[-4.6,yb-4,4.6,yb-4, -4.6,yb-10,4.6,yb-10]);tB_S(c,K.iron,1.4)}}
  tB_beams(c,leg,G.lw,K.wd,K.wdL);
  c.beginPath();for(let i=0;i<leg.length;i+=4){const dx=leg[i+2]-leg[i],dy=leg[i+3]-leg[i+1];for(const q of[[.12,.55,.22],[.5,.88,.05]]){c.moveTo(leg[i]+dx*q[0]+G.lw*q[2],leg[i+1]+dy*q[0]);c.lineTo(leg[i]+dx*q[1]+G.lw*q[2],leg[i+1]+dy*q[1])}}tB_S(c,D?'rgba(0,0,0,.4)':'rgba(70,35,10,.4)',.9);
  const br=l===1?[[-15,-13,11.5,-42],[15,-13,-11.5,-42]]:l===2?[[-15.6,-35,12.6,-51],[15.6,-35,-12.6,-51]]:A?[[-13.5,-52,-21,-60],[13.5,-52,21,-60]]:[[-22,-42,20,-59],[22,-42,-20,-59]];
  const girt=l===1?[-15,-28,15,-28]:l===2?[lx(-1,-33),-33,lx(1,-33),-33]:A?[]:[-23,-51,23,-51];
  if(D){tB_beams(c,[].concat(...br),l>=3?3.4:2.8,BONE2,BONE);c.beginPath();for(const b of br)for(const e of[0,2]){const x=b[e],y=b[e+1];c.moveTo(x+2,y);c.ellipse(x,y,2,2,0,0,TAU)}fs(c,BONE,OUT,1);tB_beams(c,girt,2.6,K.wd2)}
  else tB_beams(c,[].concat(...br,girt),l>=3?3.2:2.7,K.brace,K.braceL);
  /* rope lashings where the members cross (iron bands from the second level) */
  c.beginPath();const cxy=A?[]:[[0,(br[0][1]+br[0][3])/2]];for(const p of cxy)for(let k=-1;k<=1;k++){c.moveTo(p[0]-2.4+k*1.6,p[1]-2.6);c.lineTo(p[0]-.6+k*1.6,p[1]+2.6)}tB_S(c,K.rope,1.2);
  if(l>=2){c.beginPath();for(const y of l===2?[-24,-45]:A?[-56]:[-48,-58])for(const s of[-1,1]){const x=lx(s,y);c.rect(x-3.4,y-1.8,6.8,3.6)}fs(c,K.iron,OUT,1);
    c.beginPath();for(const y of l===2?[-24,-45]:A?[-56]:[-48,-58])for(const s of[-1,1]){const x=lx(s,y);c.moveTo(x+.8,y);c.ellipse(x,y,.8,.8,0,0,TAU)}tB_F(c,K.ironL)}
  if(B){/* the struts that carry the wide deck */
    tB_beams(c,[-25,-41,-40,db-1, 25,-41,40,db-1],D?3.4:4,D?BONE2:K.wd2,D?BONE:K.wdL);c.beginPath();for(const s of[-1,1]){c.rect(s*25-3.6,-43,7.2,4)}fs(c,K.iron,OUT,1)}
  /* L1: a practice butt with arrows in it (a skull on a stake, feathered with arrows, in the dark) */
  if(l===1){c.save();c.translate(27,2.5);tB_segs(c,[-4,1,-1.5,-11, 4,1,1.5,-11]);tB_S(c,OUT,3.4);tB_S(c,K.wd2,1.6);
    if(D){tB_segs(c,[0,1,0,-15]);tB_S(c,OUT,3.4);tB_S(c,K.wd3,1.8);tB_skulls(c,[[0,-16,.7]]);tB_segs(c,[1,-17,-7,-21, -1,-14,-8,-13]);tB_S(c,BONE,1.2)}
    else{ell(c,0,-12,6.4,6.6);fs(c,'#e9dcae',OUT,1.6);c.beginPath();c.ellipse(0,-12,4.2,4.4,0,0,TAU);c.moveTo(1.6,-12);c.ellipse(0,-12,1.6,1.7,0,0,TAU);tB_S(c,'#c8443a',1.6);
      tB_segs(c,[1,-13,-7,-17, -2,-10,-9,-9]);tB_S(c,'#6b3f1c',1.2);c.beginPath();c.moveTo(-7,-17);c.lineTo(-9.5,-19.5);c.moveTo(-9,-9);c.lineTo(-12,-9.6);tB_S(c,'#f3ecd9',2)}c.restore()}
  /* L1: the ladder up the left side */
  if(l===1){tB_beams(c,[-31.5,1,-21.5,-49, -26,1,-16,-49],1.7,K.wd2);c.beginPath();for(let y=-4;y>-46;y-=6.2){const u=(1-y)/50;c.moveTo(-31.5+u*10,y);c.lineTo(-26+u*10,y)}tB_S(c,OUT,2.8);tB_S(c,D?BONE2:K.wd,1.3)}
  /* ----- the deck ----- */
  rr(c,-G.lt-2,db-1,2*G.lt+4,3.5,1.5);tB_F(c,'rgba(0,0,0,.2)');
  rr(c,-G.dw,dk,2*G.dw,9,2);fs(c,K.wd2,OUT,1.7);rr(c,-G.dw+1,dk+.8,2*G.dw-2,2.2,1);tB_F(c,K.wdL);
  const ne=Math.round(G.dw/7),bex=[];for(let i=0;i<=ne;i++)bex.push(-G.dw+4+i*(2*G.dw-8)/ne);
  if(D)tB_skulls(c,bex.map(x=>[x,dk+5,.5]));else{c.beginPath();for(const x of bex){c.moveTo(x+1.9,dk+5.6);c.ellipse(x,dk+5.6,1.9,1.9,0,0,TAU)}fs(c,K.wd3,OUT,.9)}
  });
  /* ===== live: the lit window and the torch flames (living), the blood running (dark), the swinging lantern ===== */
  if(l>=3&&!D){if(A){const w=sl[sl.length-1],f=.75+.25*Math.sin(t*2.3);glow(c,w[0],w[1],10,'255,200,100',.35*f);rr(c,w[0]-1.1,w[1]-3.8,2.2,7.6,1.1);tB_F(c,'#ffd27a')}
    c.beginPath();for(let k=0;k<tx_.length;k++){const x=tx_[k],fl=.7+.3*Math.sin(t*11+k*2)*Math.sin(t*3.7+k);c.moveTo(x-2.4,ty-2);c.quadraticCurveTo(x-3,ty-7,x-.4,ty-10-fl*3);c.quadraticCurveTo(x+.6,ty-6,x+1.6,ty-8-fl*2);c.quadraticCurveTo(x+3,ty-5,x+2.4,ty-2);c.closePath()}tB_F(c,'#ffb347');
    for(let k=0;k<tx_.length;k++){const fl=.7+.3*Math.sin(t*11+k*2)*Math.sin(t*3.7+k);glow(c,tx_[k],ty-6,13,'255,170,70',.45*fl+.15)}}
  if(D){const dd=l===1?[[-15,db,7],[6,db,10],[18,db,5]]:B?[[-34,db,8],[-12,db,11],[14,db,6],[33,db,9]]:[[-18,db,8],[-4,db,12],[13,db,6]];
    tB_drips(c,(l>=3?(B?[[-17,-15,6,0],[17,-15,8,1]]:[[-5,-17,6,0],[4,-17,9,1]]):[]).concat(dd.map((q,i)=>[q[0],q[1],q[2],i])),t)}
  /* a lantern hung under the deck (green fire in the dark) */
  if(l<3){const lx2=l===1?G.dw-5:-G.dw+5,ly=db+1,f=.85+.15*Math.sin(t*5)*Math.sin(t*2.3);c.save();c.translate(lx2,ly);c.rotate(Math.sin(t*1.6)*.12);line(c,0,0,0,5,OUT,1.3);
    rr(c,-3,5,6,8,2);fs(c,D?'#1c1820':'#3f3b47',OUT,1.2);rr(c,-1.8,6.6,3.6,5,1);tB_F(c,D?'#9cff7a':'#ffe08a');rr(c,-3.6,4.2,7.2,2,1);fs(c,D?'#2a2228':'#5b3a22',OUT,.9);c.restore();
    glow(c,lx2,ly+9,D?26:18,D?'120,255,120':'255,200,100',(D?.5:.4)*f)}
  /* ===== still: the roof posts, the shade under the roof, the back rail, the roof ===== */
  tw_still(c,'roof',c=>{c.lineCap='round';c.lineJoin='round';
  if(l>=2&&!B)tB_beams(c,[-px,rt,-px+.6,ey+2, px,rt,px-.6,ey+2],l===2?2.8:3.2,K.wd3,K.wd2);
  if(l>=2){const bp=B?36:px-5,ry=B?-112:ey;tB_beams(c,[-bp,P-1,-bp,ry, bp,P-1,bp,ry],1.6,K.wdD);
    c.beginPath();c.moveTo(-px+1,ry);c.lineTo(px-1,ry);c.lineTo(bp,ry+9);c.lineTo(-bp,ry+9);c.closePath();tB_F(c,D?'rgba(0,0,0,.35)':'rgba(40,25,10,.22)')}
  tB_beams(c,[-pw+3,P-1.5,pw-3,P-1.5],1.8,K.wd3);
  /* ----- the roof ----- */
  if(l===2){
    let g=K.cl;if(!REMAP){g=c.createLinearGradient(-34,0,34,0);g.addColorStop(0,K.clL);g.addColorStop(.45,K.cl);g.addColorStop(1,K.cl2)}
    if(D){c.beginPath();c.moveTo(-34,ey);c.lineTo(0,-121);c.lineTo(34,ey);for(let i=8;i>0;i--){const x=-34+i*8.5;c.lineTo(x-3,ey+(i%2?7:2));c.lineTo(x-6,ey+(i%3?1:5))}c.closePath();fs(c,g,OUT,1.8);
      c.beginPath();for(const q of[[-12,-108,2.2,1.6],[10,-104,2.8,1.8],[3,-114,1.6,1.2]]){c.moveTo(q[0]+q[2],q[1]);c.ellipse(q[0],q[1],q[2],q[3],0,0,TAU)}tB_F(c,'#0e0608');
      tB_segs(c,[0,-121,-14,ey, 0,-121,14,ey]);tB_S(c,BONE2,1.4)}
    else{poly(c,[-34,ey,0,-121,34,ey]);fs(c,g,OUT,1.8);tB_segs(c,[0,-121,-22,ey, 0,-121,-9,ey, 0,-121,4,ey, 0,-121,17,ey]);tB_S(c,'rgba(20,50,25,.35)',1.1);
      tB_valance(c,-34,34,ey,8,2.6,K.cl2,K.trim)}
    ell(c,0,-122,2.8,2.8);fs(c,D?BONE:K.trim,OUT,1.3);tB_beams(c,[0,-123,0,-140],1.4,K.wd3)}
  else if(A){/* the Hawkeye's spire: tall, blue, banded with gold; a gold eagle on the point (a bone spike and a skull in the dark) */
    const ap=-150;let g=K.cl;if(!REMAP){g=c.createLinearGradient(-32,0,32,0);g.addColorStop(0,K.clL);g.addColorStop(.42,K.cl);g.addColorStop(1,K.cl2)}
    c.beginPath();c.moveTo(-32,ey);c.quadraticCurveTo(-8,ey-8,0,ap);c.quadraticCurveTo(8,ey-8,32,ey);if(D){for(let i=7;i>0;i--){const x=-32+i*8;c.lineTo(x-2.5,ey+(i%2?6:1.5))}}c.closePath();fs(c,g,OUT,1.9);
    tB_segs(c,[0,ap,-20,ey-1, 0,ap,-8,ey-3, 0,ap,7,ey-3, 0,ap,19,ey-1]);tB_S(c,D?'rgba(0,0,0,.4)':'rgba(10,30,70,.3)',1.1);
    c.beginPath();c.moveTo(-12.3,-121);c.quadraticCurveTo(0,-117,12.3,-121);c.moveTo(-5.2,-134);c.quadraticCurveTo(0,-132,5.2,-134);tB_S(c,OUT,4);tB_S(c,K.trim,2.2);
    if(D){c.beginPath();c.ellipse(-11,-114,2.4,1.6,0,0,TAU);c.moveTo(10,-118);c.ellipse(8,-118,2,1.4,0,0,TAU);tB_F(c,'#0e0608')}
    else tB_valance(c,-32,32,ey,8,2.6,K.cl2,K.trim);
    if(D){tB_beams(c,[0,ap,0,ap-16],1.6,BONE2);tB_skulls(c,[[0,ap-18,.62]])}
    else{ell(c,0,ap-1,2.8,2.8);fs(c,'#f2d16b',OUT,1.3);
      poly(c,[0,-152,-2.4,-155,-3.4,-158.5,-9,-160,-13.5,-167.5,-8.6,-165,-7.4,-168.4,-4.6,-163,-2,-164,-1.4,-167.4,1.4,-168.6,4,-166.8,1.9,-165.8,2,-164,4.6,-163,7.4,-168.4,8.6,-165,13.5,-167.5,9,-160,3.4,-158.5,2.4,-155]);fs(c,'#f2d16b',OUT,1.3);
      tB_segs(c,[-8.6,-163.6,-4,-160.6, 8.6,-163.6,4,-160.6]);tB_S(c,'#b8862a',1)}}
  else if(B){/* the Volley Tower's canopy: broad, striped red and cream (torn hides on a frame of ribs in the dark) */
    const rg=-134,re=20;
    if(D){poly(c,[-46,ey,-re,rg,re,rg,46,ey]);fs(c,'#2a2228',OUT,1.8);c.beginPath();for(let i=0;i<=8;i++){const u=i/8;c.moveTo(lerp(-46,46,u),ey);c.quadraticCurveTo(lerp(-30,30,u),rg+6,lerp(-re,re,u),rg)}tB_S(c,OUT,3.4);tB_S(c,BONE2,1.6);
      c.beginPath();for(const q of[[-30,-118,8,-126,-14,-128],[6,-122,26,-117,16,-127]]){c.moveTo(q[0],q[1]);c.quadraticCurveTo(q[2],q[3],q[4],q[5]);c.lineTo(q[4]+4,q[5]+9);c.closePath()}fs(c,'#5e0a0e',OUT,1.1)}
    else{poly(c,[-46,ey,-re,rg,re,rg,46,ey]);fs(c,'#efe6cf',OUT,1.8);c.beginPath();for(let i=0;i<8;i+=2){const u0=i/8,u1=(i+1)/8;c.moveTo(lerp(-46,46,u0),ey);c.lineTo(lerp(-re,re,u0),rg);c.lineTo(lerp(-re,re,u1),rg);c.lineTo(lerp(-46,46,u1),ey);c.closePath()}tB_F(c,K.cl);
      poly(c,[12,ey,re-4,rg,re,rg,46,ey]);tB_F(c,'rgba(60,20,30,.22)');
      tB_valance(c,-46,46,ey,10,2.6,K.cl,K.trim)}
    tB_segs(c,[-re,rg,re,rg]);tB_S(c,OUT,3.4);tB_S(c,D?BONE2:K.wd2,1.6);ell(c,-re,rg,2.6,2.6);ell(c,re,rg,2.6,2.6);c.beginPath();c.moveTo(-re+2.6,rg);c.ellipse(-re,rg,2.6,2.6,0,0,TAU);c.moveTo(re+2.6,rg);c.ellipse(re,rg,2.6,2.6,0,0,TAU);fs(c,D?BONE:'#e2b84d',OUT,1.2)}
  });
  /* ===== live: the archers, behind the parapet ===== */
  tB_squad(c,xs,P,st,0,K,D,o);
  /* ===== still: the parapet (and the Volley Tower's shields) ===== */
  tw_still(c,'front',c=>{c.lineCap='round';c.lineJoin='round';
  rr(c,-pw,rt,2*pw,dk-rt+1,1.5);fs(c,K.wd,OUT,1.5);
  c.beginPath();for(let x=-pw+5;x<pw-2;x+=5){c.moveTo(x,rt+1.5);c.lineTo(x,dk)}tB_S(c,D?'rgba(0,0,0,.45)':'rgba(70,40,15,.35)',1.1);
  rr(c,pw*.35,rt,pw*.65,dk-rt+1,1);tB_F(c,'rgba(40,20,5,.14)');
  rr(c,-pw-2,rt-2.4,2*pw+4,3.8,1.5);fs(c,A&&!D?'#f2d16b':D?BONE2:K.wdL,OUT,1.3);
  c.beginPath();for(const s of[-1,1]){c.rect(s*pw-2.4,rt-6,4.8,dk-rt+6.5)}fs(c,K.wd2,OUT,1.3);
  c.beginPath();for(const s of[-1,1]){c.moveTo(s*pw-3.4,rt-6);c.lineTo(s*pw,rt-9.4);c.lineTo(s*pw+3.4,rt-6);c.closePath()}fs(c,D?BONE2:K.wd3,OUT,1.1);
  if(B){c.beginPath();for(const x of xs){c.moveTo(x-6.4,rt+1);c.lineTo(x+6.4,rt+1);c.lineTo(x+6.4,dk+4);c.quadraticCurveTo(x+6,db+4,x,db+7);c.quadraticCurveTo(x-6,db+4,x-6.4,dk+4);c.closePath()}fs(c,D?'#3a3038':K.cl,OUT,1.5);
    if(D)tB_skulls(c,xs.map(x=>[x,dk+2.5,.55]));
    else{c.beginPath();for(const x of xs){c.moveTo(x-5,dk-1);c.lineTo(x,dk+4);c.lineTo(x+5,dk-1)}tB_S(c,'#efe6cf',2.2);c.beginPath();for(const x of xs){c.moveTo(x+2,rt+2);c.lineTo(x+6.4,rt+2);c.lineTo(x+6.4,dk+4);c.quadraticCurveTo(x+6,db+4,x+2,db+6.4);c.closePath()}tB_F(c,'rgba(60,10,10,.2)')}}
  });
  /* ===== live: the banners swaying from the deck; then still, the rods they hang from ===== */
  const sw=Math.sin(t*1.9)*1.2,bx=l===2?[-14,14]:[0],bw=l===2?6:A?8:7,bt=dk-.5,bb=db+(l===2?12:A?19:15);
  if(!B){
    c.beginPath();for(const x of bx){c.moveTo(x-bw,bt);c.lineTo(x+bw,bt);c.lineTo(x+bw+sw*.3,bb-5);if(D){c.lineTo(x+bw*.4+sw,bb-8);c.lineTo(x+sw*.6,bb);c.lineTo(x-bw*.5+sw,bb-6)}else c.lineTo(x+sw,bb);c.lineTo(x-bw+sw*.3,bb-5);c.closePath()}fs(c,K.cl,OUT,1.4);
    c.beginPath();for(const x of bx){c.moveTo(x+1.5,bt+1);c.lineTo(x+bw,bt+1);c.lineTo(x+bw+sw*.3,bb-5);c.lineTo(x+1.5+sw,bb-1.5);c.closePath()}tB_F(c,'rgba(0,0,0,.17)');
    if(A&&!D){c.beginPath();c.moveTo(-bw+2,bt+2);c.lineTo(-bw+2+sw*.3,bb-6);c.lineTo(sw,bb-2.4);c.lineTo(bw-2+sw*.3,bb-6);c.lineTo(bw-2,bt+2);tB_S(c,K.trim,1.3)}
    if(D)tB_skulls(c,bx.map(x=>[x+sw*.4,bt+(A?9:7.5),A?.62:.5]));
    else if(A){const y=bt+9,e=sw*.4;poly(c,[e,y-3.4,3.2+e,y-.4,6.4+e,y-2.2,4.8+e,y+1.8,e,y+6.8,-4.8+e,y+1.8,-6.4+e,y-2.2,-3.2+e,y-.4]);fs(c,K.trim,OUT,1.1)}
    else{c.beginPath();for(const x of bx){const y=bt+8,e=x+sw*.4;c.moveTo(e-3.2,y+3.6);c.lineTo(e+2.6,y-2.6);c.moveTo(e+3.2,y+3.6);c.lineTo(e-2.6,y-2.6);
        for(const s_ of[-1,1]){c.moveTo(e+s_*3.2,y+3.6);c.lineTo(e+s_*4.8,y+3.2);c.moveTo(e+s_*3.2,y+3.6);c.lineTo(e+s_*2.8,y+5.2)}}tB_S(c,K.trim,1.3);
      c.beginPath();for(const x of bx){const y=bt+8,e=x+sw*.4;for(const s_ of[-1,1]){c.moveTo(e+s_*4.6,y-4.6);c.lineTo(e+s_*1.4,y-3.6);c.lineTo(e+s_*3.6,y-1.4);c.closePath()}}tB_F(c,K.trim)}
    tw_still(c,'rods',c=>{c.lineCap='round';c.lineJoin='round';tB_beams(c,[].concat(...bx.map(x=>[x-bw-1.8,bt,x+bw+1.8,bt])),1.7,K.wd3)})}
  /* ===== live: the archers' arms, bows and arrows, in front of everything ===== */
  tB_squad(c,xs,P,st,1,K,D,o);
  /* ===== still: the pennant pole, the gallows, the masts and the arrows ready by them ===== */
  if(l===1||(l===2&&D)||(A&&D)||B)tw_still(c,'top',c=>{c.lineCap='round';c.lineJoin='round';
    if(l===1){if(D){tB_beams(c,[pw,rt-4,pw,-h-44, pw-1,-h-44,pw+12,-h-44, pw,-h-34,pw+7,-h-43.5],2,K.wd2);
        c.beginPath();const cr=[pw+2,-h-46];c.ellipse(cr[0],cr[1]-3,3,2.4,-.3,0,TAU);c.moveTo(cr[0]+4.6,cr[1]-6);c.ellipse(cr[0]+2.6,cr[1]-6,2,1.8,0,0,TAU);tB_F(c,'#141118');
        c.beginPath();c.moveTo(cr[0]+4.2,cr[1]-6.8);c.lineTo(cr[0]+7,cr[1]-5.6);c.lineTo(cr[0]+4.2,cr[1]-5.2);tB_F(c,BONE2)}
      else tB_beams(c,[pw,rt-6,pw,-h-44],1.5,K.wd3)}
    else if(l===2)tB_beams(c,[-px,ey+4,-px-11,ey+4, px,ey+4,px+11,ey+4],2,K.wd2);
    else if(A)tB_beams(c,[22,-111,40,-117],2,K.wd2);
    else{tB_beams(c,[-pw-3,dk+2,-pw-3,-158, pw+3,dk+2,pw+3,-158],1.8,D?BONE2:K.wd3,D?BONE:null);ell(c,-pw-3,-159,2.2,2.2);fs(c,D?BONE:'#e2b84d',OUT,1.1);ell(c,pw+3,-159,2.2,2.2);fs(c,D?BONE:'#e2b84d',OUT,1.1);
      if(!D){c.beginPath();for(const s of[-1,1]){const bx=s*(pw-3);for(const d of[-2.4,0,2.4]){c.moveTo(bx+d,rt-1);c.lineTo(bx+d*1.8,rt-13)}}tB_S(c,OUT,2.6);tB_S(c,K.shaft,1.2);
        c.beginPath();for(const s of[-1,1]){const bx=s*(pw-3);for(const d of[-2.4,0,2.4]){c.moveTo(bx+d*1.8-1.4,rt-13);c.lineTo(bx+d*1.8,rt-17);c.lineTo(bx+d*1.8+1.4,rt-13);c.closePath()}}tB_F(c,'#f3ecd9')}}
  });
  /* ===== live: flags, the hanged, the gibbet cage, the hawk or the crow, the braziers ===== */
  if(l===1){if(D)tB_hanged(c,pw+10.5,-h-43,6,0,t,.8);else flag(c,pw,-h-44,t,K.cl,15,8)}
  if(l===2){if(D){tB_hanged(c,-px-9.5,ey+5,7,0,t,.8);tB_hanged(c,px+9.5,ey+5,10,2.2,t,.75)}flag(c,0,-140,t,D?'#5e0a0e':K.cl,15,8)}
  /* the bird leaves the eave while it hunts (HAWK in 043-twins.js draws it in flight) */
  const out=!!(st.q&&st.q.hk&&st.q.hk.out);
  if(A){if(D){/* a gibbet cage on its arm off the spire, a corpse-light in it, a crow on the eave */
      c.save();c.translate(39,-116);c.rotate(Math.sin(t*1.2)*.08);line(c,0,0,0,6,'#8a7a6a',1.2);const f=.7+.3*Math.sin(t*6.3)*Math.sin(t*2.1);
      glow(c,0,16,20,'120,255,120',.45+.25*f);c.beginPath();c.ellipse(0,15,3.4,4,0,0,TAU);tB_F(c,`rgba(170,255,150,${.55+.35*f})`);tB_skulls(c,[[0,14,.5]]);
      c.beginPath();c.moveTo(-5,8);c.quadraticCurveTo(0,4,5,8);c.lineTo(5,22);c.lineTo(-5,22);c.closePath();for(const x of[-2.5,0,2.5]){c.moveTo(x,6.4);c.lineTo(x,22)}c.moveTo(-5,15);c.lineTo(5,15);tB_S(c,OUT,2.2);tB_S(c,'#6a6070',1);c.restore();
      if(!out)tB_bird(c,-31,-107,t,.9,-1,true)}
    else if(!out)tB_bird(c,31,-107,t,.9,1,false)}
  if(B){tB_flags(c,[[-pw-3,-158,t,19,10],[pw+3,-158,t+1.3,19,10]],D?'#7a0e12':K.cl);
    if(D)for(const s of[-1,1]){const bx=s*(pw+3),by=dk-2,f=.7+.3*Math.sin(t*11+s)*Math.sin(t*3.7);glow(c,bx,by-12,22,'255,90,40',.45*f+.25);
      c.fillStyle=tB_k(`rgba(255,${110+f*70|0},40,.95)`);c.beginPath();c.moveTo(bx-5,by-3);c.quadraticCurveTo(bx-6,by-11,bx-1,by-16-f*4);c.quadraticCurveTo(bx+1,by-10,bx+3,by-14-f*3);c.quadraticCurveTo(bx+6,by-9,bx+5,by-3);c.closePath();c.fill()}}
  /* ===== still: what sits over them: the pole's knob, the braziers' bowls ===== */
  if((l===1&&!D)||(B&&D))tw_still(c,'cap',c=>{c.lineCap='round';c.lineJoin='round';
    if(l===1){ell(c,pw,-h-45,2,2);fs(c,K.trim,OUT,1)}
    else{c.beginPath();for(const s of[-1,1]){const bx=s*(pw+3);c.moveTo(bx-6,dk-4);c.lineTo(bx+6,dk-4);c.lineTo(bx+4,dk+1);c.lineTo(bx-4,dk+1);c.closePath()}fs(c,'#2a2228',OUT,1.3);tB_skulls(c,[[-pw-3,dk-5,.42],[pw+3,dk-5,.42]])}});
  c.restore()}
TOWER_ART.roost=function(c,l,st){tB_roost(c,l,st,false)};
DTOWER_ART.roost=function(c,l,st){tB_roost(c,l,st,true)};

/* ---------- the Powder Kiln (kiln): Powder, Shrapnel, Wildfire Foundry, Thunder Mortar; Corpse Kiln, Skull Mortar ---------- */
/* TOWER_ART.kiln and DTOWER_ART.kiln. Origin = the centre of the foot, y up is negative. st = {t, fire (1 -> 0 over .6 s), tilt (-0.6..0.6, 0 = up), br}.
   Anchors: the mortar turns on (0,-h-3), h = 34/40/46, its muzzle 30 px out along st.tilt; the chimney's top is at (19,-h-20) (smoke from (19,-h-24)).
   Living: Powder Kiln (1), Shrapnel Kiln (2), Wildfire Foundry (3a), Thunder Mortar (3b); the next keg (a shell on 3b) shows in the bore.
   Dead: Corpse Kiln (1), Charnel Kiln (2), Pyre Foundry (3a), Skull Mortar (3b). */
function tC_fl(t){return .7+.3*Math.sin(t*11)*Math.sin(t*3.7)}
/* a rounded rect / a dot added to the current path (no beginPath) so many can share one fill */
function tC_rp(c,x,y,w,h,r){c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function tC_dot(c,x,y,r){c.moveTo(x+r,y);c.arc(x,y,r,0,TAU)}
/* the kiln's body: a squat round oven, a little bulged, seen from above the front */
function tC_bodyPath(c,h,Rb,Rt){c.beginPath();c.moveTo(-Rt,-h);c.quadraticCurveTo(-Rb-2,-h*.42,-Rb,0);c.ellipse(0,0,Rb,Rb*.24,0,Math.PI,0,true);c.quadraticCurveTo(Rb+2,-h*.42,Rt,-h);c.closePath()}
function tC_R(u,Rb,Rt){return lerp(Rb,Rt,u)+u*(1-u)*8}
/* a point on the round face: angle a (0 = facing us), height u (0 foot, 1 top) */
function tC_pt(a,u,h,Rb,Rt){const R=tC_R(u,Rb,Rt);return [R*Math.sin(a),-h*u+R*.24*Math.cos(a)]}
/* the stones of the face: field stones (mode 0), dressed blocks (1), riveted plates (2); returns them for the highlights */
function tC_stones(c,h,Rb,Rt,rows,da,mode,skip){const out=[];
  for(let j=0;j<rows;j++){const u0=j/rows,u1=(j+1)/rows,off=(j%2)*.5;
    for(let i=-7;i<=7;i++){let a0=(i-.5+off)*da,a1=(i+.5+off)*da;if(a1<-1.62||a0>1.62)continue;a0=Math.max(a0,-1.62);a1=Math.min(a1,1.62);
      if(skip&&skip(i,j))continue;
      const v=Math.sin(i*2.7+j*1.9);
      if(mode===0){const um=(u0+u1)/2,p0=tC_pt(a0,um,h,Rb,Rt),p1=tC_pt(a1,um,h,Rb,Rt),pm=tC_pt((a0+a1)/2,um,h,Rb,Rt),rx=Math.abs(p1[0]-p0[0])/2-.7,ry=h/rows/2-.7+v*.3;
        if(rx<1)continue;const x=pm[0]+v*.4,y=pm[1]+v*.5;c.moveTo(x+rx,y);c.ellipse(x,y,rx,ry,0,0,TAU);out.push([x,y,rx,ry,(a0+a1)/2])}
      else{const g=mode===2?.025:.04,gu=(mode===2?.4:.7)/h,q=[tC_pt(a0+g,u0+gu,h,Rb,Rt),tC_pt(a1-g,u0+gu,h,Rb,Rt),tC_pt(a1-g,u1-gu,h,Rb,Rt),tC_pt(a0+g,u1-gu,h,Rb,Rt)];
        c.moveTo(q[0][0],q[0][1]);c.lineTo(q[1][0],q[1][1]);c.lineTo(q[2][0],q[2][1]);c.lineTo(q[3][0],q[3][1]);c.closePath();out.push([q,(a0+a1)/2])}}}
  return out}
function tC_archPath(c,x,yb,w,hh){c.beginPath();c.moveTo(x-w,yb);c.lineTo(x-w,yb-hh+w);c.arc(x,yb-hh+w,w,Math.PI,0);c.lineTo(x+w,yb);c.closePath()}
/* a hoop around the body at height u */
function tC_hoopPath(c,u,h,Rb,Rt,pad){const R=tC_R(u,Rb,Rt)+(pad||0),y=-h*u;c.moveTo(-R,y);c.quadraticCurveTo(0,y+2*R*.24,R,y)}
/* skulls, many in one go: [x,y,r] each, the cranium, the jaw, the holes */
function tC_skulls(c,list,col){c.beginPath();for(const s of list){const[x,y,r]=s;tC_dot(c,x,y,r);tC_rp(c,x-r*.55,y+r*.45,r*1.1,r*.75,r*.25)}fs(c,col||BONE,OUT,1.1);
  c.fillStyle='#1b0b0e';c.beginPath();for(const s of list){const[x,y,r]=s;c.moveTo(x-r*.1,y);c.ellipse(x-r*.4,y+r*.05,r*.28,r*.32,0,0,TAU);c.moveTo(x+r*.68,y);c.ellipse(x+r*.4,y+r*.05,r*.28,r*.32,0,0,TAU);c.moveTo(x,y+r*.4);c.lineTo(x-r*.12,y+r*.62);c.lineTo(x+r*.12,y+r*.62);c.closePath()}c.fill()}

function tC_pal(l,B,D){const A=l>=3&&!B;
  if(!D)return{
    gap:l===1?'#5a4b45':A?'#2a2129':B?'#26303f':'#5a5266',
    st:l===1?['#ab9886','#c9b7a2','#9a8775','#62544d']:A?['#6e626b','#857881','#574c56','#2f2730']:B?['#93a9c0','#bcd0e3','#6f88a3','#34445a']:['#b5adb9','#d4cdd6','#a199a8','#625a6c'],
    foot:l===1?['#6c5d55','#998878']:A?['#3a3039','#5d515b']:B?['#3f5068','#7d93ab']:['#7a7286','#aaa2b2'],
    rimT:l===1?'#b3a291':A?'#6a5e68':B?'#a7bdd3':'#c9c2cc',rimS:l===1?'#7d6c62':A?'#433a44':B?'#566e88':'#8a8295',
    brick:A?'#a24f33':'#b8603f',brickHi:'rgba(255,220,190,.4)',door:'#3f4352',hole:'#24110f',
    barrel:B?['#a9c8e6','#56799f','#22344d']:A?['#7a7086','#45404f','#221e29']:['#8d8a9c','#514e5e','#26232e'],
    ring:A?'#d9a63a':B?'#5d7fa6':l>=2?'#6f6b79':'#615d6d',
    band:A?'#d9a63a':B?'#86bde3':'#4f5566',rivet:A?'#7a5207':'#2b2130',
    cheek:l===1?'#8c5c30':A?'#3d3846':B?'#3f5a7a':'#4d566b',boss:A?'#e2b84d':B?'#cfe6f7':'#8d97a8',
    coat:l===1?'#8c5a34':A?'#9a3b2a':B?'#2b4f80':'#2f72b3',fireRGB:'255,140,40',
    flame:['#ffa040','#ffe08a'],coal:'#c8441f',smoke:'225,220,225',flash:B?['150,210,255','#8fd0ff','#ffffff']:['255,190,90','#ffb347','#fff3c4']};
  return{
    gap:'#141016',
    st:l===1?['#5a4f59','#6f636d','#463c47','#221c24']:A?['#5a3e40','#714d4f','#452d30','#211416']:B?['#46504a','#5a665d','#353d37','#171c19']:['#5c525d','#71666f','#463e48','#201b22'],
    foot:B?['#1f2420','#343b35']:['#221b23','#3a3139'],
    rimT:A?'#4f3a3c':B?'#465048':'#4e444e',rimS:A?'#2c1d1f':B?'#252b26':'#2a232b',
    brick:BONE2,brickHi:'rgba(255,255,255,.35)',door:'#221b22',hole:'#12060a',
    barrel:B?['#5b625c','#2c312e','#101312']:['#5e5560','#332c35','#141015'],
    ring:l>=3?(B?BONE2:'#8e1b1f'):BONE2,band:l>=3?(B?BONE2:MEAT):'#3a333b',rivet:BONE,
    cheek:'#2a2229',boss:BONE,coat:RAG,fireRGB:B?'110,255,120':'255,70,30',
    flame:B?['rgba(110,255,110,.92)','#e6ffd2']:['rgba(255,80,35,.95)','#ffc28a'],coal:B?'#2f8a3a':'#b3261a',smoke:B?'70,95,70':'40,30,38',flash:B?['120,255,120','#6dff5a','#eaffd8']:['255,80,30','#ff5a24','#ffd2a0']}}

/* ---------------- props ---------------- */
/* a powder keg */
function tC_keg(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);
  c.beginPath();c.moveTo(-4.2,0);c.quadraticCurveTo(-5.8,-5.5,-4.2,-11);c.lineTo(4.2,-11);c.quadraticCurveTo(5.8,-5.5,4.2,0);c.ellipse(0,0,4.2,1.5,0,0,Math.PI);c.closePath();fs(c,'#a8723f',OUT,1.4);
  c.beginPath();c.moveTo(1.2,-10.6);c.lineTo(1.6,1.2);c.lineTo(4.2,0);c.quadraticCurveTo(5.8,-5.5,4.2,-11);c.closePath();c.fillStyle='rgba(60,30,10,.28)';c.fill();
  c.beginPath();for(const yy of[-2.2,-8.8]){c.moveTo(-5.1,yy);c.quadraticCurveTo(0,yy+2.4,5.1,yy)}c.strokeStyle=OUT;c.lineWidth=2.6;c.stroke();c.strokeStyle='#5d6678';c.lineWidth=1.3;c.stroke();
  ell(c,0,-11,4.2,1.5);fs(c,'#c48d55',OUT,1.1);
  c.strokeStyle='#2b2130';c.lineWidth=1.1;c.beginPath();c.moveTo(-1.6,-6.8);c.lineTo(1.6,-4);c.moveTo(1.6,-6.8);c.lineTo(-1.6,-4);c.stroke();
  c.restore()}
/* round shot stacked in a little pyramid */
function tC_shot(c,x,y,r,n,col){const b=n>=3?[[x-r,y],[x+r,y],[x,y-r*1.55]]:[[x,y]];if(n>=6)b.unshift([x-2*r,y+.5],[x+2*r,y+.5]);
  c.beginPath();for(const p of b)tC_dot(c,p[0],p[1],r);fs(c,col,OUT,1.2);c.fillStyle='rgba(255,255,255,.4)';c.beginPath();for(const p of b)tC_dot(c,p[0]-r*.35,p[1]-r*.35,r*.3);c.fill()}
/* a crate of scrap iron and nails, the shrapnel */
function tC_crate(c,x,y){poly(c,[x-6,y-8,x+6,y-8,x+9,y-11,x-3,y-11]);fs(c,'#6b4a2a',OUT,1.2);
  c.fillStyle='#5d6678';c.beginPath();for(const q of[[-4,-9,-2,-15,1,-10],[0,-10,3,-16,4,-10],[3,-9,7,-13,7,-10],[-2,-9,0,-13,2,-9]]){c.moveTo(x+q[0],y+q[1]);c.lineTo(x+q[2],y+q[3]);c.lineTo(x+q[4],y+q[5]);c.closePath()}fs(c,'#7d8696',OUT,1);
  c.beginPath();tC_rp(c,x-6,y-8,12,9,1);fs(c,'#a8713c',OUT,1.3);
  c.strokeStyle='rgba(60,30,10,.5)';c.lineWidth=.9;c.beginPath();c.moveTo(x-6,y-4);c.lineTo(x+6,y-4);c.moveTo(x-5,y-7.6);c.lineTo(x+5,y+.6);c.stroke();
  poly(c,[x+6,y-8,x+9,y-11,x+9,y-2,x+6,y+1]);fs(c,'#7c5228',OUT,1.2)}
/* a corpse in a shroud, roped, lying at angle a (in the dark it is the kiln's fuel) */
function tC_corpse(c,x,y,a,L,hand){c.save();c.translate(x,y);c.rotate(a);
  c.beginPath();c.moveTo(-L/2,-1);c.quadraticCurveTo(-L/2-1.5,-7.5,-L/2+5,-7.5);c.quadraticCurveTo(-L/2+8,-7.6,-L/2+9,-6);c.lineTo(L/2-4,-6);c.quadraticCurveTo(L/2+1,-5.5,L/2,-.5);c.quadraticCurveTo(0,1.8,-L/2,-1);c.closePath();fs(c,'#8f846e',OUT,1.4);
  c.fillStyle='rgba(30,20,20,.3)';c.beginPath();c.moveTo(-L/2+1,-1);c.quadraticCurveTo(0,1.4,L/2-1,-.6);c.lineTo(L/2-1,-2.6);c.quadraticCurveTo(0,-.6,-L/2+1,-2.6);c.closePath();c.fill();
  c.fillStyle='rgba(142,27,31,.55)';ell(c,L*.1,-3,3.4,1.8);c.fill();
  if(!hand){c.fillStyle='#2a1c1c';ell(c,-L/2+4.2,-3.8,3.4,3);c.fill();tC_skulls(c,[[-L/2+4.4,-4.4,2.4]],BONE2)}
  c.strokeStyle='#4a3a26';c.lineWidth=1.2;c.beginPath();for(const u of[-.2,.08,.32]){c.moveTo(u*L-1,-6.8);c.lineTo(u*L+.6,.8)}c.stroke();
  if(hand){line(c,L/2-1,-2,L/2+3,1.5,OUT,3);line(c,L/2-1,-2,L/2+3,1.5,ROT3,1.6);c.strokeStyle=OUT;c.lineWidth=2.2;c.beginPath();for(const q of[[4.5,3.6],[3.4,4.2],[2.2,3.8]]){c.moveTo(L/2+3,1.5);c.lineTo(L/2+q[0],q[1])}c.stroke();c.strokeStyle=BONE2;c.lineWidth=1;c.stroke()}
  c.restore()}
/* the gunner: a stout bearded man with a linstock facing the kiln, breathing and flinching when it fires (dark: a hooded skeleton stoker with a torch) */
/* his legs and boots (bony shins in the dark), in his own frame; while he stands still (fire = 0) they are a still picture */
function tC_legs(c,D){
  if(D){c.beginPath();c.moveTo(-2.3,-8);c.lineTo(-2.8,-.5);c.moveTo(2.2,-8);c.lineTo(2.6,-.5);c.strokeStyle=OUT;c.lineWidth=3.2;c.lineCap='round';c.stroke();c.strokeStyle=BONE2;c.lineWidth=1.6;c.stroke();
    c.fillStyle=BONE2;c.beginPath();tC_rp(c,-5,-1.6,3.6,1.8,.8);tC_rp(c,1.2,-1.6,3.6,1.8,.8);c.fill()}
  else{c.beginPath();tC_rp(c,-4.2,-8,3.6,8,1.4);tC_rp(c,.6,-8,3.6,8,1.4);fs(c,'#4a3f4f',OUT,1.3);
    c.fillStyle='#2b2130';c.beginPath();tC_rp(c,-5.4,-2.6,4.6,2.8,1.1);tC_rp(c,.2,-2.6,4.4,2.8,1.1);c.fill()}
}
function tC_gunner(c,x,y,s,t,fire,P,hat,D,glowOn,legsDone){c.save();c.translate(x,y);c.scale(s,s);c.rotate(fire*.12);
  const br=Math.sin(t*2.2)*.45;
  if(!legsDone)tC_legs(c,D);
  c.translate(0,-br);
  if(D){poly(c,[-5.6,-19,5.6,-19,6.6,-6,4.4,-8.4,2.6,-5.2,.4,-8,-2,-5.4,-4.2,-8.2,-6.6,-6]);fs(c,P.coat,OUT,1.4);
    c.strokeStyle=BONE;c.lineWidth=1.1;c.beginPath();for(const y of[-16.4,-14.4,-12.4]){c.moveTo(-3.4,y);c.quadraticCurveTo(-.6,y+1.2,2.2,y)}c.moveTo(-.6,-17.6);c.lineTo(-.6,-11);c.stroke()}
  else{rr(c,-5.8,-19,11.6,12,4);fs(c,P.coat,OUT,1.5);
    c.beginPath();c.moveTo(1.5,-18.6);c.lineTo(5.4,-17);c.lineTo(5.6,-8);c.lineTo(1.5,-7.4);c.closePath();c.fillStyle='rgba(20,10,30,.22)';c.fill();
    line(c,-5.6,-10,5.6,-10,'#3b2a22',1.8)}
  /* the linstock (the torch) in his near hand */
  const sx=-8.5,ex=-6.2,ey=D?-25:-27;line(c,sx,1,ex,ey,OUT,3);line(c,sx,1,ex,ey,D?'#4a3424':'#7c5228',1.5);
  line(c,-2.5,-16,-7,-13,OUT,3.6);line(c,-2.5,-16,-7,-13,D?BONE2:P.coat,D?1.4:2);ell(c,-7.4,-12.8,1.9,1.9);fs(c,D?BONE2:'#f0c9a0',OUT,1);
  if(D){const f=.7+.3*Math.sin(t*13+1);if(glowOn)glow(c,ex,ey-5,14,P.fireRGB,.55*f+.2);rr(c,ex-2,ey-1.5,4,3.5,1);fs(c,'#3a2a2a',OUT,1);
    c.fillStyle=P.flame[0];c.beginPath();c.moveTo(ex-3,ey-1);c.quadraticCurveTo(ex-4,ey-6,ex-1+Math.sin(t*7)*1.2,ey-10-f*3);c.quadraticCurveTo(ex+.6,ey-6,ex+1.6,ey-8-f*2);c.quadraticCurveTo(ex+3.6,ey-4,ex+3,ey-1);c.closePath();c.fill();
    c.fillStyle=P.flame[1];c.beginPath();c.moveTo(ex-1.6,ey-1);c.quadraticCurveTo(ex-1.6,ey-4,ex,ey-6-f*1.6);c.quadraticCurveTo(ex+1.6,ey-4,ex+1.6,ey-1);c.closePath();c.fill()}
  else{c.strokeStyle='#d9c48a';c.lineWidth=1.1;c.beginPath();c.moveTo(ex,ey);c.quadraticCurveTo(ex-3,ey-2,ex-2,ey-4.5);c.stroke();
    const em=.6+.4*Math.sin(t*6.3);if(glowOn)glow(c,ex-2,ey-4.5,7,'255,150,60',.5+.3*em);c.fillStyle=`rgb(255,${170+em*70|0},90)`;ell(c,ex-2,ey-4.6,1.3,1.3);c.fill();
    c.strokeStyle='rgba(200,195,205,.45)';c.lineWidth=1;c.beginPath();c.moveTo(ex-2,ey-6);c.bezierCurveTo(ex-5+Math.sin(t*1.7)*2,ey-10,ex+1,ey-13,ex-2+Math.sin(t*1.3)*2.5,ey-18);c.stroke()}
  /* the head */
  if(D){ell(c,-.6,-22.6,4.3,4.4);fs(c,BONE,OUT,1.3);rr(c,-4.4,-19.6,5.4,3,1);fs(c,BONE2,OUT,1);c.fillStyle='#1b0b0e';c.beginPath();c.ellipse(-2.8,-22.6,1.3,1.5,0,0,TAU);c.moveTo(1.1,-22.6);c.ellipse(.2,-22.6,1.1,1.4,0,0,TAU);c.fill();
    c.fillStyle='#ff3b2f';c.beginPath();tC_dot(c,-2.8,-22.4,.6);tC_dot(c,.2,-22.4,.5);c.fill();
    c.beginPath();c.moveTo(-5.2,-21);c.quadraticCurveTo(-6,-28.5,.4,-28.6);c.quadraticCurveTo(6.4,-28,5.4,-19);c.lineTo(3.4,-20.6);c.quadraticCurveTo(3.6,-26,-.2,-26.6);c.quadraticCurveTo(-4,-26.4,-4.4,-21.6);c.closePath();fs(c,RAG2,OUT,1.2)}
  else{ell(c,-.4,-23.2,4.6,4.6);fs(c,'#f0c9a0',OUT,1.4);
    c.beginPath();c.moveTo(-5.2,-21.8);c.quadraticCurveTo(-6.2,-16,-1.8,-15.4);c.quadraticCurveTo(2.6,-16,3.4,-20.4);c.quadraticCurveTo(.6,-19.6,-.8,-21.2);c.quadraticCurveTo(-3,-20.6,-5.2,-21.8);fs(c,hat[2],OUT,1.1);
    ell(c,-5,-22.6,1.6,1.35);fs(c,'#e8a882',OUT,.9);c.fillStyle='#1b1020';ell(c,-3.1,-23.9,.75,.9);c.fill();
    c.beginPath();c.arc(-.2,-25.8,4.9,Math.PI*1.02,Math.PI*1.98);c.closePath();
    if(hat[0]==='cap'){c.moveTo(-7.6,-26);c.lineTo(4.4,-26);c.lineTo(4,-24.8);c.lineTo(-8,-24.8);c.closePath()}
    else{c.moveTo(-.4,-30.4);c.quadraticCurveTo(3.2,-32.4,5,-29);c.quadraticCurveTo(2,-29.8,-.4,-29);c.closePath();c.moveTo(-8,-25.8);c.quadraticCurveTo(-.2,-23.4,7.2,-25.8);c.quadraticCurveTo(-.2,-27.4,-8,-25.8);c.closePath()}
    fs(c,hat[1],OUT,1.2)}
  c.restore()}
/* a chimney stack whose cap top is at yt */
function tC_chimney(c,x,yt,yb,w,kind,t,D){const iron=kind==='iron'||kind==='steel'||kind==='diron',col=kind==='steel'?'#4f6b8c':kind==='iron'?'#3c3644':kind==='diron'?'#342b35':D?'#4a3f4b':'#a85a3d',x0=x-w/2;
  rr(c,x0,yt+3,w,yb-yt-3,1.5);fs(c,col,OUT,1.8);
  c.fillStyle=iron?'rgba(10,10,30,.35)':'rgba(30,10,20,.32)';c.fillRect(x+w*.12,yt+4,w*.38-1,yb-yt-5);
  c.strokeStyle=iron?'rgba(255,255,255,.18)':D?'rgba(0,0,0,.55)':'rgba(43,33,48,.4)';c.lineWidth=iron?1.4:.9;c.beginPath();
  if(iron){c.moveTo(x0+2,yt+5);c.lineTo(x0+2,yb-2)}else{let r=0;for(let y=yt+8;y<yb-1;y+=4.2,r++){c.moveTo(x0+.8,y);c.lineTo(x0+w-.8,y);const bx=x0+(r%2?w*.5:w*.25);c.moveTo(bx,y);c.lineTo(bx,y-4.2)}}c.stroke();
  if(iron){c.beginPath();for(const yy of[yt+9,yt+16])tC_rp(c,x0-1,yy,w+2,3,1.2);fs(c,kind==='steel'?'#8fc2e6':kind==='diron'?BONE2:'#d9a63a',OUT,1.2)}
  else if(kind==='brick2'){rr(c,x0-1,yt+10,w+2,3.2,1);fs(c,D?'#3d3540':'#c9c2cc',OUT,1.2)}
  rr(c,x0-1.8,yt,w+3.6,4.2,1.5);fs(c,kind==='steel'?'#7fa4c8':iron?'#2c2833':D?'#1b161c':'#6e5d55',OUT,1.5);
  ell(c,x,yt+.6,w/2-.4,1.3);c.fillStyle='#1a1116';c.fill()}
/* flames out of the stack tops: [x,y,halfwidth,height] */
function tC_stackFire(c,list,t,col,col2){const f=.7+.3*Math.sin(t*9+1)*Math.sin(t*4.1);c.fillStyle=col;c.beginPath();
  for(const q of list){c.moveTo(q[0]-q[2],q[1]);c.quadraticCurveTo(q[0]-q[2]-1,q[1]-q[3]*.6,q[0]-1+Math.sin(t*6+q[0])*1,q[1]-q[3]-f*3);c.quadraticCurveTo(q[0]+1,q[1]-q[3]*.5,q[0]+2,q[1]-q[3]*.8-f*2);c.quadraticCurveTo(q[0]+q[2]+1,q[1]-q[3]*.3,q[0]+q[2],q[1]);c.closePath()}c.fill();c.fillStyle=col2;c.beginPath();for(const q of list){c.moveTo(q[0]-q[2]*.5,q[1]);c.quadraticCurveTo(q[0]-q[2]*.5,q[1]-q[3]*.4,q[0],q[1]-q[3]*.55-f*1.6);c.quadraticCurveTo(q[0]+q[2]*.5,q[1]-q[3]*.4,q[0]+q[2]*.5,q[1]);c.closePath()}c.fill();return f}

/* the fire mouth: brick arch (vertebrae in the dark), fire, iron door (ribcage grate in the dark), in four runs:
   the light it spills (live), arch and hole (still), fire (live), teeth, grate or door (still) */
function tC_mouthSpill(c,yb,mw,fl,fire,D,B){c.fillStyle=D?`rgba(255,${B?200:60},${B?90:30},${.14+.08*fl+fire*.12})`:`rgba(255,${170+fl*40|0},90,${.2+.1*fl+fire*.12})`;ell(c,0,yb+4,mw+11,4.5);c.fill();}
function tC_mouthBack(c,l,yb,mw,mh,P){const cy=yb-mh+mw,r1=mw+4.4;
  c.beginPath();const n=l>=2?7:5;for(let i=0;i<n;i++){const a0=Math.PI+i*Math.PI/n+.05,a1=Math.PI+(i+1)*Math.PI/n-.05;c.moveTo(Math.cos(a0)*mw,cy+Math.sin(a0)*mw);c.arc(0,cy,mw,a0,a1);c.lineTo(Math.cos(a1)*r1,cy+Math.sin(a1)*r1);c.arc(0,cy,r1,a1,a0,true);c.closePath()}
  const jh=(yb-cy)/2;for(const s of[-1,1])for(let j=0;j<2;j++){const y=yb-j*jh;c.moveTo(s*mw,y);c.lineTo(s*r1,y);c.lineTo(s*r1,y-jh+.7);c.lineTo(s*mw,y-jh+.7);c.closePath()}
  fs(c,P.brick,OUT,1.2);
  c.strokeStyle=P.brickHi;c.lineWidth=1;c.beginPath();c.arc(0,cy,r1-1,Math.PI*1.08,Math.PI*1.45);c.stroke();
  tC_archPath(c,0,yb,mw,mh);fs(c,P.hole,OUT,1.6);}
function tC_mouthFire(c,yb,mw,mh,fl,fire,t,P,D){
  const f=fl+fire*.4;glow(c,0,yb-mh*(D?.7:.4),mh*(D?1.9:1.25)+fire*5,P.fireRGB,(D?.3:.34)*fl+.18+fire*.15);
  c.fillStyle=P.coal;c.beginPath();for(let i=0;i<5;i++)tC_dot(c,-mw+2+i*(mw*2-4)/4,yb-1.5-(i%2)*1.2,1.9);c.fill();
  c.fillStyle=P.flame[0];c.beginPath();c.moveTo(-mw+1.5,yb-1);c.quadraticCurveTo(-mw+1,yb-mh*.5,-2+Math.sin(t*6)*1.5,yb-mh*.62-f*3);c.quadraticCurveTo(0,yb-mh*.38,3,yb-mh*.55-f*2);c.quadraticCurveTo(mw-1,yb-mh*.3,mw-1.5,yb-1);c.closePath();c.fill();
  c.fillStyle=P.flame[1];c.beginPath();c.moveTo(-mw*.5,yb-1);c.quadraticCurveTo(-mw*.5,yb-mh*.3,Math.sin(t*7)*1,yb-mh*.42-f*2);c.quadraticCurveTo(mw*.5,yb-mh*.26,mw*.5,yb-1);c.closePath();c.fill();}
function tC_mouthFront(c,l,yb,mw,mh,P,D,A){const cy=yb-mh+mw;
  if(D){/* fangs down from the arch and up from the sill */
    c.beginPath();for(let i=0;i<5;i++){const x=-mw+2.2+i*(mw*2-4.4)/4,y0=cy-Math.sqrt(Math.max(0,mw*mw-x*x))+.6,len=(i===1||i===3)?4.6:3.2;c.moveTo(x-1.5,y0);c.lineTo(x+1.5,y0);c.lineTo(x,y0+len);c.closePath()}
    for(const x of[-mw+3,-1.6,mw-3]){c.moveTo(x-1.4,yb);c.lineTo(x+1.4,yb);c.lineTo(x,yb-3.2);c.closePath()}fs(c,BONE,OUT,.9);
    if(l>=2){c.beginPath();const top=cy-mw+1.5;c.moveTo(0,top);c.lineTo(0,yb-.5);for(let k=0;k<3;k++){const y=top+2.4+k*(yb-top-4)/3;for(const s of[-1,1]){c.moveTo(0,y);c.quadraticCurveTo(s*mw*.85,y-1.6,s*(mw-.4),y+3.6)}}
      c.strokeStyle=OUT;c.lineWidth=3.2;c.stroke();c.strokeStyle=BONE2;c.lineWidth=1.6;c.stroke()}}
  else if(l>=2){const x0=mw+.5,x1=mw+6.5;c.beginPath();c.moveTo(x0,yb+.5);c.lineTo(x1,yb+2.5);c.lineTo(x1,cy-1.5);c.quadraticCurveTo((x0+x1)/2,cy-mw*.85,x0,cy-mw*.5);c.closePath();fs(c,P.door,OUT,1.3);
    c.fillStyle=A?'#e2b84d':'#8d97a8';c.beginPath();tC_dot(c,x0+3,yb-2,.8);tC_dot(c,x0+3,cy+1,.8);tC_dot(c,x1-1.4,(yb+cy)/2,1.1);c.fill()}}

/* the front half of the rim, over the breech */
function tC_lip(c,h,RX,RY,ri,riy,P,l,B,D){
  c.beginPath();c.ellipse(0,-h+3.5,RX,RY,0,0,Math.PI);c.lineTo(-RX,-h);c.ellipse(0,-h,RX,RY,0,Math.PI,0,true);c.closePath();fs(c,P.rimS,OUT,1.6);
  c.beginPath();c.ellipse(0,-h,RX,RY,0,0,Math.PI);c.lineTo(-ri,-h);c.ellipse(0,-h,ri,riy,0,Math.PI,0,true);c.closePath();fs(c,P.rimT,OUT,1.4);
  c.strokeStyle=D?'rgba(0,0,0,.5)':'rgba(43,33,48,.4)';c.lineWidth=.9;c.beginPath();for(const a of[.35,.85,1.35,1.85,2.35,2.8]){c.moveTo(Math.cos(a)*ri,-h+Math.sin(a)*riy);c.lineTo(Math.cos(a)*RX,-h+Math.sin(a)*RY);c.lineTo(Math.cos(a)*RX,-h+3.5+Math.sin(a)*RY)}c.stroke();
  if(l>=3||(D&&l>=2)){c.beginPath();c.ellipse(0,-h+3.5,RX,RY,0,.15,Math.PI-.15);c.strokeStyle=OUT;c.lineWidth=3.6;c.stroke();c.strokeStyle=P.band;c.lineWidth=1.8;c.stroke()}
  if(D&&l>=2){/* bone thorns along the lip */c.beginPath();for(const a of[.3,.75,1.2,1.94,2.39,2.84]){const x=Math.cos(a)*RX,y=-h+3.5+Math.sin(a)*RY;c.moveTo(x-1.6,y);c.lineTo(x+1.6,y);c.lineTo(x+Math.cos(a)*3,y+4.4);c.closePath()}fs(c,BONE,OUT,.9)}}

/* the mortar: barrel along st.tilt from the pivot (0,-h-3), muzzle 30 out; the bed's cheek and the trunnion boss in front */
function tC_barrel(c,l,st,P,D,B,h){const A=l>=3&&!B,bw=[0,8.5,10,11.2][l]-(B?.6:0),rc=(st.fire||0)*6,L=B?32:30,t=st.t||0;
  c.save();c.translate(0,-h-3);c.rotate(st.tilt||0);
  c.save();c.translate(0,rc);
  const g=c.createLinearGradient(-bw-3,0,bw+3,0);g.addColorStop(0,P.barrel[0]);g.addColorStop(.32,P.barrel[1]);g.addColorStop(1,P.barrel[2]);
  if(B){/* the Thunder Mortar: a long chase and a heavy reinforced breech */
    c.beginPath();c.moveTo(-bw+1.6,-L+5);c.lineTo(-bw+.8,-12);c.lineTo(-bw-2.6,-11);c.lineTo(-bw-2.6,6);c.quadraticCurveTo(-bw-2.6,12,0,12);c.quadraticCurveTo(bw+2.6,12,bw+2.6,6);c.lineTo(bw+2.6,-11);c.lineTo(bw-.8,-12);c.lineTo(bw-1.6,-L+5);c.closePath();fs(c,g,OUT,2);
    c.strokeStyle='rgba(0,0,0,.3)';c.lineWidth=1;c.beginPath();c.moveTo(-bw-2,-5);c.lineTo(bw+2,-5);c.stroke();
    rr(c,-bw-3.4,-13.6,2*bw+6.8,3.8,1.6);fs(c,P.ring,OUT,1.4);
    c.fillStyle=D?BONE2:'#cfe6f7';c.beginPath();for(const y of[-8.6,-1.6])for(const x of[-bw-.6,bw+.6])tC_dot(c,x,y,.95);c.fill()}
  else{c.beginPath();c.moveTo(-bw+1,-L+5);c.lineTo(-bw+2,2);c.quadraticCurveTo(-bw+2,8,0,8);c.quadraticCurveTo(bw-2,8,bw-2,2);c.lineTo(bw-1,-L+5);c.closePath();fs(c,g,OUT,2)}
  /* the bands: one at the trunnion, more as it grows */
  const bands=l===1?[-6]:A?[-7,-17]:B?[-16.5,-23]:[-6,-16];
  c.beginPath();for(const y of bands)tC_rp(c,-bw+.2,y-1.8,2*bw-.4,3.6,1.4);fs(c,P.ring,OUT,1.3);
  if(B&&!D){const p=.55+.45*Math.sin(t*4.2);c.fillStyle=`rgba(${150+p*90|0},${225+p*30|0},255,${.75+.25*p})`;c.beginPath();for(const y of bands)tC_rp(c,-bw+1.4,y-.7,2*bw-2.8,1.4,.7);c.fill()}
  if(D&&B){/* vertebrae on the chase */c.beginPath();for(const y of[-19.8,-26]){c.moveTo(-bw-1.6,y);c.lineTo(-bw+1,y-1.6);c.lineTo(-bw+1,y+1.6);c.closePath();c.moveTo(bw+1.6,y);c.lineTo(bw-1,y-1.6);c.lineTo(bw-1,y+1.6);c.closePath()}fs(c,BONE2,OUT,1)}
  c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=.9;c.beginPath();for(const y of bands){c.moveTo(-bw+2,y-1);c.lineTo(-bw*.2,y-1)}c.stroke();
  if(l>=2){const hy=B?-20:-11;c.beginPath();for(const s of[-1,1]){c.moveTo(s*(bw-.4),hy-2.4);c.quadraticCurveTo(s*(bw+4.2),hy-2.4,s*(bw+3.6),hy+1.4);c.lineTo(s*(bw-.6),hy+1.6)}c.strokeStyle=OUT;c.lineWidth=3;c.stroke();c.strokeStyle=D?BONE2:P.ring;c.lineWidth=1.4;c.stroke()}
  /* the swelled muzzle and the bore */
  rr(c,-bw-1.6,-L-1,2*bw+3.2,6.5,3);fs(c,P.ring,OUT,1.6);
  ell(c,0,-L-1,bw,2.7);fs(c,'#140e14',OUT,1.3);
  if(A||(st.fire||0)>.2){c.fillStyle=A?(D?'rgba(255,60,30,.85)':'rgba(255,140,40,.85)'):'rgba(255,200,120,.6)';ell(c,0,-L-.6,bw-2.4,1.3);c.fill()}
  if(!D&&(st.fire||0)<.45){const k=1-(st.fire||0)/.45,kw=bw-3.4,ky=-L-1-(B?2.2:3.2)*k;c.save();c.beginPath();c.moveTo(-bw-6,-L-1);c.lineTo(-bw-6,-L-16);c.lineTo(bw+6,-L-16);c.lineTo(bw,-L-1);c.ellipse(0,-L-1,bw,2.7,0,0,Math.PI);c.closePath();c.clip();
    if(B){const sw=kw-1;c.beginPath();c.moveTo(-sw,-L+2);c.lineTo(-sw,ky+1.4);c.quadraticCurveTo(-sw*.75,ky-2.6,0,ky-3.8*k);c.quadraticCurveTo(sw*.75,ky-2.6,sw,ky+1.4);c.lineTo(sw,-L+2);c.closePath();fs(c,'#3a4658',OUT,1.3);c.fillStyle=`rgba(160,225,255,${.75+.25*Math.sin(t*5)})`;c.beginPath();tC_rp(c,-sw+.5,ky+1.2,2*sw-1,1.7,.8);tC_dot(c,0,ky-2.8*k,1);c.fill()}
    else{rr(c,-kw,ky,2*kw,8,2);fs(c,'#a8723f',OUT,1.3);line(c,-kw+.6,ky+2.6,kw-.6,ky+2.6,A?'#d9a63a':'#5d6678',1.3);ell(c,0,ky,kw,1.6);fs(c,'#c48d55',OUT,1.1);
      c.strokeStyle='#d9c48a';c.lineWidth=1;c.beginPath();c.moveTo(1.5,ky-.6);c.quadraticCurveTo(3.4,ky-3,2.4,ky-4.6);c.stroke();const sp=.6+.4*Math.sin(t*17);c.fillStyle=`rgb(255,${190+sp*60|0},90)`;ell(c,2.4,ky-4.8,.9+sp*.5,.9+sp*.5);c.fill()}
    c.restore()}
  c.strokeStyle=D?'rgba(255,200,190,.16)':'rgba(255,255,255,.3)';c.lineWidth=1.6;c.beginPath();c.moveTo(-bw+3.4,-L+7);c.lineTo(-bw+3.8,-6);c.stroke();
  if(D){/* bone or blood bands bound round the barrel */c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=1;c.beginPath();c.moveTo(bw-3.5,-L+6);c.lineTo(bw-3.2,-4);c.stroke()}
  if(D&&B&&(st.fire||0)<.5){/* a skull in the mouth, burning green, the next shot */
    const k=1-Math.max(0,st.fire||0)*2,f=.7+.3*Math.sin(t*10);c.fillStyle='rgba(110,255,110,.9)';c.beginPath();c.moveTo(-5,-L-3);c.quadraticCurveTo(-6,-L-10,-2+Math.sin(t*7),-L-14-f*3);c.quadraticCurveTo(0,-L-9,2,-L-12-f*2);c.quadraticCurveTo(6,-L-8,5,-L-3);c.closePath();c.fill();
    tC_skulls(c,[[0,-L-4,3.6*k+.4]]);c.fillStyle='#7dff6a';c.beginPath();tC_dot(c,-1.4,-L-3.8,.7);tC_dot(c,1.4,-L-3.8,.7);c.fill()}
  c.restore();c.restore();
}
/* the bed's cheek and the trunnion boss in front of the barrel's foot: still */
function tC_cheek(c,l,P,D,B,h){const bw=[0,8.5,10,11.2][l]-(B?.6:0);
  c.save();c.translate(0,-h-3);
  const cw=bw+(B?4.4:1.5),ct=B?-3.6:-6.4;c.beginPath();c.moveTo(-cw,8);c.lineTo(-cw+2,ct+6.4);c.quadraticCurveTo(-6,ct+.4,0,ct);c.quadraticCurveTo(6,ct+.4,cw-2,ct+6.4);c.lineTo(cw,8);c.closePath();fs(c,P.cheek,OUT,1.6);
  c.beginPath();c.moveTo(2,ct+.4);c.quadraticCurveTo(6,ct+.8,cw-2,ct+6.4);c.lineTo(cw,8);c.lineTo(2,8);c.closePath();c.fillStyle='rgba(20,10,30,.25)';c.fill();
  if(l===1&&!D){c.strokeStyle='rgba(50,25,10,.45)';c.lineWidth=.9;c.beginPath();c.moveTo(-cw+3,3);c.quadraticCurveTo(-3,1,-2,-4);c.moveTo(cw-3,4);c.quadraticCurveTo(4,2,3,-3);c.stroke()}
  else{c.fillStyle=P.boss;c.beginPath();tC_dot(c,-cw+2.4,5,.9);tC_dot(c,cw-2.4,5,.9);c.fill()}
  if(D)tC_skulls(c,[[0,-.4,3.5]]);
  else{ell(c,0,0,3.6,3.6);fs(c,l>=3?P.boss:'#5d6678',OUT,1.4);c.fillStyle='rgba(255,255,255,.55)';ell(c,-1,-1,1.2,1.2);c.fill()}
  c.restore()}

/* the muzzle flash and the smoke ring, on the muzzle wherever the recoil has put it */
function tC_flash(c,st,h,P,B,D){const fire=st.fire||0;if(fire<=0)return;
  c.save();c.translate(0,-h-3);c.rotate(st.tilt||0);c.translate(0,-(B?33:31)+fire*6);
  const u=1-fire;
  c.fillStyle=`rgba(${P.smoke},${.6*fire})`;c.beginPath();for(let i=0;i<3;i++){const a=i-1,r=3+u*6;tC_dot(c,a*(2+u*8),-6-u*16-Math.abs(a)*2*(1-u),r)}tC_dot(c,0,-10-u*24,2+u*5);c.fill();
  if(fire>.5){const k=(fire-.5)/.5;glow(c,0,-4,8+10*k,P.flash[0],.6*k);
    c.fillStyle=P.flash[1];c.beginPath();c.moveTo(-7,0);for(let i=0;i<7;i++){const a=-Math.PI/2+(i-3)*.32,r=(i%2?7:14)*(.55+.45*k);c.lineTo(Math.cos(a)*r*.75,Math.sin(a)*r)}c.lineTo(7,0);c.closePath();c.fill();
    if(B&&!D){c.strokeStyle='#e8f6ff';c.lineWidth=1.2;c.beginPath();for(let i=0;i<4;i++){const a=-Math.PI/2+(i-1.5)*.9,r0=8,r1=13+5*k;c.moveTo(Math.cos(a)*r0,Math.sin(a)*r0-2);c.lineTo(Math.cos(a+.25)*(r0+r1)/2,Math.sin(a+.25)*(r0+r1)/2-2);c.lineTo(Math.cos(a)*r1,Math.sin(a)*r1-2)}c.stroke()}
    c.fillStyle=P.flash[2];c.beginPath();c.moveTo(-4.5,0);c.quadraticCurveTo(-4,-6*k-2,0,-9*k-2);c.quadraticCurveTo(4,-6*k-2,4.5,0);c.closePath();c.fill()}
  c.restore()}

/* the foundry's tap: a clay spout out of the kiln's flank and a stream of fire falling to the ground (blood-fire in the dark) */
function tC_tapStill(c,h,Rb,Rt,D){const p=tC_pt(-.78,.3,h,Rb,Rt),x=p[0],y=p[1],col=D?['rgba(255,50,30,.95)','#ffb08a']:['rgba(255,150,40,.95)','#fff1b8'];
  ell(c,x+.4,y-.4,3.6,3.2);fs(c,'#1a0c0c',OUT,1.3);c.fillStyle=col[0];ell(c,x+.4,y,2.2,1.8);c.fill();
  poly(c,[x+1,y-1.6,x-8,y+.6,x-8.6,y+3.4,x+1,y+1.8]);fs(c,D?BONE2:'#9a5a36',OUT,1.3);c.fillStyle=col[0];c.beginPath();c.moveTo(x,y-.4);c.lineTo(x-7.6,y+1.4);c.lineTo(x-7.8,y+2.4);c.lineTo(x,y+.8);c.closePath();c.fill();}
function tC_tapLive(c,h,Rb,Rt,t,D){const p=tC_pt(-.78,.3,h,Rb,Rt),x=p[0],y=p[1],col=D?['rgba(255,50,30,.95)','#ffb08a']:['rgba(255,150,40,.95)','#fff1b8'],w=Math.sin(t*6)*.5;
  const ex=x-9.5,ey=Rb*.24+3;c.beginPath();c.moveTo(x-8,y+1.6);c.quadraticCurveTo(x-10.5+w,y+4,ex+w,ey);c.strokeStyle=col[0];c.lineWidth=3.2;c.lineCap='round';c.stroke();c.strokeStyle=col[1];c.lineWidth=1.2;c.stroke();
  glow(c,ex,ey-3,11,D?'255,50,30':'255,150,50',.4);}
/* gold ingots stacked at the foot */
function tC_ingots(c,x,y){c.beginPath();for(const q of[[x-4,y],[x+4,y],[x,y-3.4]]){c.moveTo(q[0]-4,q[1]);c.lineTo(q[0]+4,q[1]);c.lineTo(q[0]+3,q[1]-3.2);c.lineTo(q[0]-3,q[1]-3.2);c.closePath()}fs(c,'#e2b84d','#7a5207',1.2);
  c.strokeStyle='rgba(255,250,220,.8)';c.lineWidth=.9;c.beginPath();for(const q of[[x-4,y],[x+4,y],[x,y-3.4]]){c.moveTo(q[0]-2.4,q[1]-2.6);c.lineTo(q[0]+1.6,q[1]-2.6)}c.stroke()}
/* burning ground in front of the mouth: a pool fed by the channel, little fires on it */
function tC_burn(c,yb,t,D){const f2=.7+.3*Math.sin(t*8+2);c.fillStyle=D?`rgba(200,30,20,${.5+.1*f2})`:`rgba(255,${120+f2*50|0},40,.55)`;c.beginPath();c.ellipse(-2,yb+6,15,3.6,0,0,TAU);c.moveTo(-15,yb+5);c.ellipse(-21,yb+4.6,6.5,2.6,-.2,0,TAU);c.fill();
  c.fillStyle=D?'rgba(255,90,40,.95)':`rgba(255,${170+f2*60|0},70,.95)`;c.beginPath();for(const q of[[-11,yb+6,2.6,5.5],[-3,yb+7,3.4,8],[5,yb+6,2.8,6],[-21,yb+4.6,2.2,4.5]]){const k=q[3]*(.75+.3*Math.sin(t*9+q[0]));c.moveTo(q[0]-q[2],q[1]);c.quadraticCurveTo(q[0]-q[2],q[1]-k*.6,q[0]+Math.sin(t*7+q[0])*.8,q[1]-k);c.quadraticCurveTo(q[0]+q[2],q[1]-k*.6,q[0]+q[2],q[1]);c.closePath()}c.fill();
  c.fillStyle=D?'#ffb08a':'#fff1b8';c.beginPath();for(const q of[[-3,yb+7,1.6,4],[5,yb+6,1.2,3]]){const k=q[3]*(.8+.25*Math.sin(t*11+q[0]));c.moveTo(q[0]-q[2],q[1]);c.quadraticCurveTo(q[0],q[1]-k*1.2,q[0]+q[2],q[1]);c.closePath()}c.fill()}
/* wildfire pots: round clay bellies with burning rag wicks */
function tC_potsStill(c,x,y){const ps=[[x,y,4],[x-6,y+2,3.4]];c.beginPath();for(const p of ps)tC_dot(c,p[0],p[1]-p[2],p[2]);fs(c,'#9a5a36',OUT,1.3);
  c.beginPath();for(const p of ps)tC_rp(c,p[0]-1.6,p[1]-p[2]*2-1.6,3.2,2.2,.8);fs(c,'#7a4026',OUT,1);
  c.strokeStyle='#e2b84d';c.lineWidth=1;c.beginPath();for(const p of ps){c.moveTo(p[0]-p[2]+1,p[1]-p[2]);c.quadraticCurveTo(p[0],p[1]-p[2]+1.6,p[0]+p[2]-1,p[1]-p[2])}c.stroke();}
function tC_potsLive(c,x,y,t){const ps=[[x,y,4],[x-6,y+2,3.4]];
  const f=.6+.4*Math.sin(t*12);c.fillStyle=`rgba(255,${170+f*60|0},60,.95)`;c.beginPath();for(const p of ps){const yy=p[1]-p[2]*2-1.6;c.moveTo(p[0]-1.4,yy);c.quadraticCurveTo(p[0]-1,yy-3-f*1.6,p[0]+.4,yy-4.4-f*1.6);c.quadraticCurveTo(p[0]+1.2,yy-2,p[0]+1.4,yy);c.closePath()}c.fill()}
/* the lightning mast and the storm jars (dark: a spine mast, a balefire in a skull cage, burning skulls); an arc jumps to the barrel's rings
   now and then and on every shot. Still: pole, coil and ball (spine, hanging skulls, top skull); live: glow and arc (balefire) */
function tC_mastStill(c,x,y,h,D){const mt=-h-36;
  line(c,x,y-4,x,mt+6,OUT,4.2);line(c,x,y-4,x,mt+6,D?'#3a2a2a':'#4f6b8c',2.4);
  if(D){c.beginPath();for(let i=0;i<8;i++){const yy=mt+12+i*4;c.moveTo(x+2.6,yy);c.ellipse(x,yy,2.6,1.5,0,0,TAU)}fs(c,BONE2,OUT,1);
    c.strokeStyle=OUT;c.lineWidth=1.2;c.beginPath();for(const q of[[-8,mt+14],[7,mt+18]]){c.moveTo(x,q[1]-4);c.lineTo(x+q[0],q[1])}c.stroke();
    tC_skulls(c,[[x-8,mt+17,2.8],[x+7,mt+21,2.6]]);return}
  c.beginPath();for(let i=0;i<8;i++){const yy=mt+11+i*2.2;c.moveTo(x-3.4,yy);c.lineTo(x+3.4,yy+1.3)}c.strokeStyle=OUT;c.lineWidth=2.4;c.stroke();c.strokeStyle='#d08a4a';c.lineWidth=1.2;c.stroke();
  c.beginPath();for(const yy of[mt+33,mt+38])c.ellipse(x,yy,3.6,1.6,0,0,TAU);fs(c,'#efe6d6',OUT,1);
  ell(c,x,mt+3,4.6,4.6);fs(c,'#d08a4a',OUT,1.5);c.fillStyle='rgba(255,255,255,.6)';ell(c,x-1.5,mt+1.5,1.4,1.4);c.fill()}
function tC_mastLive(c,x,y,h,t,st,D){const p=.6+.4*Math.sin(t*3.1),mt=-h-36,fire=st.fire||0;
  if(D){const f=.7+.3*Math.sin(t*9);glow(c,x,mt,16+p*5+fire*8,'110,255,120',.45+.25*p);
    c.fillStyle='rgba(110,255,110,.9)';c.beginPath();c.moveTo(x-4.6,mt+3);c.quadraticCurveTo(x-6,mt-5,x-1+Math.sin(t*6),mt-10-f*4);c.quadraticCurveTo(x+.6,mt-4,x+2.6,mt-8-f*3);c.quadraticCurveTo(x+6,mt-2,x+4.6,mt+3);c.closePath();c.fill();return}
  const on=(Math.sin(t*4.3)+Math.sin(t*2.9+1)>.9)||fire>.15;
  glow(c,x,mt+3,8+p*3+(on?6:0),'130,200,255',.3+.15*p);
  if(on){const tl=st.tilt||0,rc=fire*6,bx0=-10.4,by0=-15.5+rc,bx=Math.cos(tl)*bx0-Math.sin(tl)*by0,by=-h-3+Math.sin(tl)*bx0+Math.cos(tl)*by0,ax=x+3.6,ay=mt+4,seg=6,ph=Math.floor(t*14);c.beginPath();c.moveTo(ax,ay);
    for(let i=1;i<seg;i++){const u=i/seg;c.lineTo(lerp(ax,bx,u)+Math.sin(ph*1.7+i*2.3)*3,lerp(ay,by,u)+Math.cos(ph*2.1+i*1.9)*3)}c.lineTo(bx,by);
    c.strokeStyle='rgba(140,200,255,.55)';c.lineWidth=3.2;c.stroke();c.strokeStyle='#f2fbff';c.lineWidth=1.1;c.stroke()}}
function tC_mastTop(c,x,h){const mt=-h-36;tC_skulls(c,[[x,mt+2,4.4]]);c.fillStyle='#7dff6a';c.beginPath();tC_dot(c,x-1.8,mt+2.3,.9);tC_dot(c,x+1.8,mt+2.3,.9);c.fill()}
/* the jars: the glass, rims, caps and wire are still; the stored storm inside pulses (live) */
function tC_jarsStill(c,x,y,mx){const J=[[x,y,5.2,11],[x+9,y+2,4.4,9]];
  c.beginPath();for(const j of J)tC_rp(c,j[0]-j[2],j[1]-j[3],j[2]*2,j[3],2.4);c.fillStyle='rgba(200,230,255,.5)';c.fill();
  c.beginPath();for(const j of J)tC_rp(c,j[0]-j[2],j[1]-j[3],j[2]*2,j[3],2.4);c.strokeStyle=OUT;c.lineWidth=1.4;c.stroke();
  c.beginPath();tC_rp(c,x-5.8,y-12.6,11.6,2.8,1);tC_rp(c,x+4,y-8.6,10,2.6,1);fs(c,'#b8743c',OUT,1.1);
  c.strokeStyle='#d08a4a';c.lineWidth=1.1;c.beginPath();c.moveTo(x,y-12.6);c.lineTo(x,y-15);c.moveTo(x+9,y-8.6);c.lineTo(x+9,y-11.5);c.quadraticCurveTo(x+4,y-17,x,y-15);c.quadraticCurveTo(mx+2,y-16,mx,y-20);c.stroke()}
function tC_jarsLive(c,x,y,t){const p=.6+.4*Math.sin(t*3.1),J=[[x,y,5.2,11],[x+9,y+2,4.4,9]];
  c.fillStyle=`rgba(${120+p*80|0},${200+p*40|0},255,.92)`;c.beginPath();for(const j of J)tC_rp(c,j[0]-j[2]+1.2,j[1]-j[3]*.62,j[2]*2-2.4,j[3]*.62-1.2,1.6);c.fill();
  c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=1;c.beginPath();c.moveTo(x-3.4,y-8.5);c.lineTo(x-3.4,y-3);c.moveTo(x+6.2,y-5);c.lineTo(x+6.2,y-1);c.stroke()}

/* still parts go through tw_still (in battle drawn once into a picture); without it they are simply drawn */
function tC_still(c,id,fn){if(typeof tw_still==='function')tw_still(c,id,fn);else{c.save();try{fn(c)}finally{c.restore()}}}

/* ---------------- the kiln ----------------
   Runs back to front: still body (stacks, flag pole, footing, walls); live flag, stack fires, smoke, heat cracks, spilled light; still front (hoops, sockets,
   arch, hole); live eyes, fire, drips; still rim (teeth, grate or door); live heat, sparks, barrel; still base (cheek, lip, props); live tap stream, burning
   ground, mast arc, jar light; still foot (ingots, pots, skulls); live flames, gunner, flash. Each still run depends only on l, st.br and the world. */
function tC_draw(c,l,st,D){
  const t=st.t||0,fire=st.fire||0,B=l>=3&&st.br==='b',A=l>=3&&!B,h=[0,34,40,46][l]||34,fl=tC_fl(t);
  const Rb=[0,25,27,28][l]+(B?1:0),Rt=B?Rb-3.5:[0,20,21.5,22.5][l],P=tC_pal(l,B,D);
  const yb=Rb*.24-1,mw=[0,8,9,10][l]-(B?.5:0),mh=[0,15,17,19][l],RX=Rt+(B?4.5:3.5),RY=RX*.24,ri=Rt-(B?3.5:4.5),riy=ri*.24;
  c.lineCap='round';c.lineJoin='round';
  /* still: the foundry's second stack, the flag pole, the chimney at the back right (its cap at (19,-h-21)), the footing, the body */
  tC_still(c,'body',c=>{
    if(A){tC_chimney(c,-19,-h-12,-h+6,8,D?'diron':'iron',0,D)}
    if(l===2){if(D){line(c,-17,-h+2,-17,-h-30,OUT,3.2);line(c,-17,-h+2,-17,-h-30,BONE2,1.8);tC_skulls(c,[[-17,-h-31,2.6]])}
      else{line(c,-17,-h+2,-17,-h-28,OUT,2.6);line(c,-17,-h+2,-17,-h-28,'#7c5228',1.3);ell(c,-17,-h-29,1.8,1.8);fs(c,'#e2b84d',OUT,1)}}
    tC_chimney(c,19,-h-21,-h+8,l===1?8:9,l===1?'brick':A?(D?'diron':'iron'):B?(D?'diron':'steel'):'brick2',0,D);
    if(D&&l===2)tC_skulls(c,[[19,-h-10,3.4]]);
    ell(c,0,3,Rb+4.5,(Rb+4.5)*.24+1.6);fs(c,P.foot[0],OUT,1.8);
    ell(c,0,.5,Rb+4,(Rb+4)*.24+1);fs(c,P.foot[1],OUT,1.4);
    tC_bodyPath(c,h,Rb,Rt);c.fillStyle=P.gap;c.fill();
    c.save();tC_bodyPath(c,h,Rb,Rt);c.clip();
    const g=c.createLinearGradient(-Rb,0,Rb,0);g.addColorStop(0,P.st[0]);g.addColorStop(.26,P.st[1]);g.addColorStop(.62,P.st[2]);g.addColorStop(1,P.st[3]);
    const rows=l===1?5:B?3:l===2?6:7,da=l===1?.36:B?.62:.3,mode=l===1?0:B?2:1;
    const sk=D?(l===1?[[-3,2],[3,3],[-2,4]]:B?[[-2,1],[2,2]]:[[-4,2],[4,3],[-2,5],[3,5]]):[];
    c.beginPath();const S=tC_stones(c,h,Rb,Rt,rows,da,mode,(i,j)=>sk.some(q=>q[0]===i&&q[1]===j));c.fillStyle=g;c.fill();c.strokeStyle=D?'rgba(0,0,0,.5)':'rgba(43,33,48,.35)';c.lineWidth=.8;c.stroke();
    c.beginPath();for(const s of S){if(s[s.length-1]>.5)continue;if(mode===0){const a=Math.PI*1.08;c.moveTo(s[0]+Math.cos(a)*s[2],s[1]+Math.sin(a)*s[3]);c.ellipse(s[0],s[1],s[2],s[3],0,a,Math.PI*1.6)}else{const q=s[0];c.moveTo(q[3][0]+.6,q[3][1]+.6);c.lineTo(q[2][0]-.6,q[2][1]+.6)}}
    c.strokeStyle=D?'rgba(220,200,230,.18)':B?'rgba(235,245,255,.55)':'rgba(255,250,240,.38)';c.lineWidth=B?1.1:1;c.stroke();
    if(B){c.fillStyle=D?BONE2:'#22324a';c.beginPath();for(const s of S){const q=s[0];if(Math.abs(s[1])<1.35)for(const k of[0,1,2,3])tC_dot(c,lerp(q[k][0],q[(k+2)%4][0],.12),lerp(q[k][1],q[(k+2)%4][1],.12),.8)}c.fill()}
    if(D&&sk.length){const off=j=>(j%2)*.5;tC_skulls(c,sk.map(q=>{const p=tC_pt((q[0]+off(q[1]))*da,(q[1]+.5)/rows,h,Rb,Rt);return[p[0],p[1]-1,Math.min(4,h/rows*.42)]}),BONE2)}
    /* soot over the mouth and under the rim */
    c.fillStyle=D?'rgba(0,0,0,.35)':'rgba(28,18,24,.32)';c.beginPath();c.moveTo(-10,-12);c.bezierCurveTo(-14,-h*.6,-6,-h+2,0,-h);c.bezierCurveTo(7,-h+2,13,-h*.6,10,-12);c.closePath();c.fill();
    c.fillStyle='rgba(28,18,30,.3)';c.beginPath();c.ellipse(0,-h+1,Rt+3,Rt*.24+4,0,0,TAU);c.fill();
    if(D){tC_bodyPath(c,h,Rb,Rt);c.strokeStyle=B?'rgba(150,255,170,.22)':'rgba(255,120,90,.22)';c.lineWidth=4;c.stroke()}
    c.restore();
    tC_bodyPath(c,h,Rb,Rt);c.strokeStyle=OUT;c.lineWidth=2;c.lineJoin='round';c.stroke()});
  /* live: the flag, the fires on the foundry's stacks, embers or smoke, the heat cracks, the light the mouth spills */
  if(l===2){if(D)flag(c,-17,-h-27,t,'#5e0a0e',15,9);else flag(c,-17,-h-28,t,'#c8443a',15,8)}
  if(A){const f=tC_stackFire(c,[[19,-h-21,4.2,9],[-19,-h-12,3.6,7]],t,D?'rgba(255,60,30,.95)':'rgba(255,150,40,.95)',D?'rgba(255,190,140,.9)':'rgba(255,236,160,.9)');glow(c,19,-h-27,11,D?'255,60,30':'255,150,50',.3+.12*f)}
  else if(D){c.fillStyle='rgba(255,70,30,.85)';c.beginPath();for(let i=0;i<3;i++){const u=(t*.6+i/3)%1;tC_dot(c,19+Math.sin(t*2+i*2)*3*u,-h-23-u*16,1.1*(1-u)+.3)}c.fill()}
  else if(l===1){for(let i=0;i<3;i++){const u=(t*.32+i/3)%1;c.fillStyle=`rgba(90,85,95,${.26*(1-u)})`;ell(c,19+Math.sin(t*.9+i*2)*2+u*4,-h-25-u*22,3+u*5,2.6+u*4);c.fill()}}
  if(A){c.save();tC_bodyPath(c,h,Rb,Rt);c.clip();const p=.55+.45*Math.sin(t*2.3);c.strokeStyle=D?`rgba(255,${40+p*50|0},30,${.6+.4*p})`:`rgba(255,${120+p*80|0},40,${.55+.4*p})`;c.lineWidth=1.5;c.beginPath();
    c.moveTo(-21,-6);c.lineTo(-17,-12);c.lineTo(-19,-17);c.lineTo(-15,-24);c.moveTo(16,-5);c.lineTo(19,-13);c.lineTo(15,-19);c.lineTo(18,-27);c.lineTo(15,-33);c.moveTo(-8,-h+6);c.lineTo(-11,-h+12);c.lineTo(-9,-h+16);c.stroke();c.restore()}
  tC_mouthSpill(c,yb,mw,fl,fire,D,B);
  /* still: the hoops, the sockets and brows of the dead kiln's face, the arch and the hole of the mouth */
  tC_still(c,'front',c=>{
    if(l>=2){c.beginPath();const us=B?[.36,.7]:A?[.3,.62]:[.3,.72];for(const u of us)tC_hoopPath(c,u,h,Rb,Rt,.6);c.strokeStyle=OUT;c.lineWidth=5.6;c.stroke();c.strokeStyle=P.band;c.lineWidth=3.2;c.stroke();
      c.beginPath();for(const u of us){const R=tC_R(u,Rb,Rt)+.6,y=-h*u;c.moveTo(-R+2,y-.6);c.quadraticCurveTo(-R*.5,y+R*.24*.9,0,y+R*.24*1.05-.6)}c.strokeStyle=D?'rgba(255,255,255,.2)':'rgba(255,255,255,.45)';c.lineWidth=1;c.stroke();
      if(D&&!A){c.beginPath();for(const u of us)for(const a of[-1.15,-.55,.55,1.15]){const p=tC_pt(a,u,h,Rb+.6,Rt+.6),dx=Math.sin(a)*3.4;c.moveTo(p[0]-1.4,p[1]-1);c.lineTo(p[0]+1.4,p[1]+1);c.lineTo(p[0]+dx,p[1]+2.6);c.closePath()}fs(c,BONE,OUT,.8)}
      else{c.fillStyle=P.rivet;c.beginPath();for(const u of us)for(const a of[-1.2,-.6,.6,1.2]){const p=tC_pt(a,u,h,Rb+.6,Rt+.6);tC_dot(c,p[0],p[1],.9)}c.fill()}}
    if(D){const ey=yb-mh-6,ex=mw*.7+1;c.beginPath();c.ellipse(-ex,ey,3.6,3.2,.25,0,TAU);c.moveTo(ex+3.6,ey);c.ellipse(ex,ey,3.6,3.2,-.25,0,TAU);fs(c,'#0d0508',OUT,1.3);
      c.strokeStyle=BONE2;c.lineWidth=1.3;c.beginPath();c.moveTo(-ex-4,ey-3.6);c.quadraticCurveTo(-ex,ey-5.6,-ex+3.6,ey-3);c.moveTo(ex+4,ey-3.6);c.quadraticCurveTo(ex,ey-5.6,ex-3.6,ey-3);c.stroke()}
    tC_mouthBack(c,l,yb,mw,mh,P)});
  /* live: the burning eyes, the fire in the mouth, the drips */
  if(D){const ey=yb-mh-6,ex=mw*.7+1;c.fillStyle=B?`rgb(${120+fl*60|0},255,${110+fl*40|0})`:`rgb(255,${70+fl*60|0},40)`;c.beginPath();tC_dot(c,-ex+.3,ey+.5,1.5+fl*.4);tC_dot(c,ex-.3,ey+.5,1.5+fl*.4);c.fill()}
  tC_mouthFire(c,yb,mw,mh,fl,fire,t,P,D);
  if(D){drip(c,-13,-h+4,6+Math.sin(t*1.3)*2,1.5);drip(c,8,-h+5,4+Math.sin(t*1.7+1)*2,1.3);if(l>=2)drip(c,-3,-h+5,9+Math.sin(t*1.1+2)*2,1.6)}
  /* still: the teeth and the ribcage grate, or the door; the back half of the rim */
  tC_still(c,'rim',c=>{tC_mouthFront(c,l,yb,mw,mh,P,D,A);
    ell(c,0,-h+3.5,RX,RY);fs(c,P.rimS,OUT,1.8);ell(c,0,-h,RX,RY);fs(c,P.rimT,OUT,1.6);ell(c,0,-h,ri,riy);fs(c,'#1d1418',OUT,1.2);
    if(B){c.fillStyle=D?BONE2:'#22324a';c.beginPath();for(let i=0;i<12;i++){const a=Math.PI+.2+i*.25;if(a>TAU-.1)break;tC_dot(c,Math.cos(a)*(RX-2),-h+Math.sin(a)*(RY-.8),.8)}c.fill()}});
  /* live: the heat down in the rim, sparks rising, the barrel on its tilt with its recoil */
  c.fillStyle=D?(B?`rgba(80,255,90,${.3+.15*fl})`:`rgba(255,40,20,${.35+.2*fl})`):`rgba(255,${90+fl*50|0},30,${.35+.2*fl+fire*.3})`;ell(c,0,-h+1.2,ri-3,riy-1.6);c.fill();
  c.fillStyle=D?(B?'rgba(140,255,140,.9)':'rgba(255,80,40,.9)'):'rgba(255,190,90,.9)';c.beginPath();for(let i=0;i<3;i++){const u=(t*.55+i/3+l*.13)%1;tC_dot(c,(i-1)*7+Math.sin(t*2.3+i*2)*3,-h-2-u*20,1*(1-u)+.35)}c.fill();
  tC_barrel(c,l,st,P,D,B,h);
  /* still: the bed's cheek, the lip of the rim over the breech, and what stands round the foot */
  tC_still(c,'base',c=>{tC_cheek(c,l,P,D,B,h);tC_lip(c,h,RX,RY,ri,riy,P,l,B,D);
    if(B){c.fillStyle=D?BONE2:'#22324a';c.beginPath();for(let i=0;i<9;i++){const a=.25+i*.33;tC_dot(c,Math.cos(a)*(RX-1.6),-h+1.8+Math.sin(a)*RY,.8)}c.fill()}
    if(A)tC_tapStill(c,h,Rb,Rt,D);
    else if(B){tC_mastStill(c,-30,6,h,D);if(!D)tC_jarsStill(c,-22,9,-30)}
    else if(D){tC_corpse(c,-24,2,-.25,19,false);tC_corpse(c,-23,9,.12,18,l>=2);tC_skulls(c,l>=2?[[-13,11,3],[-8,12,2.8],[-10.5,8,2.8]]:[[-12,11,3],[-7,12,2.6]])}
    else{tC_keg(c,-25,-1,1);if(l>=2){tC_crate(c,-27,9)}else tC_keg(c,-29.5,5,.9);tC_shot(c,-15,11,2.6,l>=2?6:3,'#3f3b47')}});
  /* live: the tap's stream and the burning ground; the mast's glow and arc (the balefire); the light in the jars */
  if(A){tC_tapLive(c,h,Rb,Rt,t,D);tC_burn(c,yb,t,D)}
  else if(B){tC_mastLive(c,-30,6,h,t,st,D);if(!D)tC_jarsLive(c,-22,9,t)}
  /* still: the ingots and the pots (the corpse and skulls), the skull atop the spine and the pile of skulls */
  if(A||(B&&D))tC_still(c,'foot',c=>{
    if(A){if(D){tC_corpse(c,-23.5,9,.12,17,true);tC_skulls(c,[[15,10,3],[10,11,2.6]])}else{tC_ingots(c,-25.5,9.5);tC_potsStill(c,16,11)}}
    else{tC_mastTop(c,-30,h);tC_skulls(c,[[-27,6,3.4],[-20,8,3.2],[-23.5,2,3.2],[-14,9,2.8]])}});
  /* live: the wicks, the green fire on the skulls, the gunner, the shot */
  if(A&&!D)tC_potsLive(c,16,11,t);
  if(B&&D){const f=.7+.3*Math.sin(t*9);c.fillStyle='rgba(110,255,110,.85)';c.beginPath();for(const q of[[-23.5,-1,2.8,7],[-20,5,2.4,5],[-14,6,2,4]]){c.moveTo(q[0]-q[2],q[1]);c.quadraticCurveTo(q[0]-q[2],q[1]-q[3]*.6,q[0]+Math.sin(t*7+q[0]),q[1]-q[3]-f*2);c.quadraticCurveTo(q[0]+q[2],q[1]-q[3]*.6,q[0]+q[2],q[1]);c.closePath()}c.fill()}
  if(fire===0)tC_still(c,'legs',c=>{c.translate(27,7);c.scale(.95,.95);tC_legs(c,D)});
  tC_gunner(c,27,7,.95,t,fire,P,l===1?['cap','#6b4a2a','#c8743a']:A?['helm','#e2b84d','#b0b0b0']:B?['helm','#8fc2e6','#d9c48a']:['helm','#b3bbc7','#c8743a'],D,!A&&!(B&&D),fire===0);
  tC_flash(c,st,h,P,B,D)}

TOWER_ART.kiln=function(c,l,st){c.save();try{tC_draw(c,l,st||{},false)}finally{c.restore()}};
DTOWER_ART.kiln=function(c,l,st){c.save();try{tC_draw(c,l,st||{},true)}finally{c.restore()}};

/* ---------- the Moonwell (well): Moonwell, Tidewell, Winter Star, Dawnwell; Bloodwell, Last Light ---------- */
/* a stone well with a crystal floating over its water. L1 Moonwell, L2 Tidewell, L3a Winter Star, L3b Dawnwell; dead: Bloodwell (a heart over blood)
   and Last Light (a pale flame in a broken sun). The crystal / heart / flame is at (0,-top+22) = (0,-44), (0,-58), (0,-70), bobbing a little.
   Stone, timber, bone and props are tw_still runs; the crystal, heart, flame, shards, rings, shimmer and glows stay live. */
function tD_V(){}/* the well's fixed numbers: K the squash of round things seen from above, PAL the palettes, HEART the hearts */
tD_V.K=.36;
/* the visible body of an upright cylinder of radius R from yb (bottom centre) to yt (top centre) */
function tD_cyl(c,R,yb,yt){const ry=R*tD_V.K;c.beginPath();c.moveTo(-R,yt);c.lineTo(-R,yb);c.ellipse(0,yb,R,ry,0,Math.PI,0,true);c.lineTo(R,yt);c.ellipse(0,yt,R,ry,0,0,Math.PI,true);c.closePath()}
/* several polygons in one path */
function tD_P(c,L){c.beginPath();for(const p of L){c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath()}}
/* courses and joints of dressed stone on a cylinder (added to the current path) */
function tD_mortar(c,R,yb,yt,step){const ry=R*tD_V.K;let r=0;for(let y=yb;y>yt+.5;y-=step,r++){const y1=Math.max(y-step,yt);if(y1>yt+.5){c.moveTo(R,y1);c.ellipse(0,y1,R,ry,0,0,Math.PI)}
  for(let a=.3+(r%2)*.33;a<Math.PI-.12;a+=.66){const x=R*Math.cos(a),s=ry*Math.sin(a);c.moveTo(x,y+s);c.lineTo(x,y1+s)}}}
/* a few stones of the cylinder picked out (added as a new path) */
function tD_blocks(c,R,yb,yt,step,k){const ry=R*tD_V.K;c.beginPath();let r=0;for(let y=yb;y>yt+.5;y-=step,r++){const y1=Math.max(y-step,yt);let i=0;
  for(let a=.3+(r%2)*.33-.66;a<Math.PI;a+=.66,i++){if((r*3+i*5+k)%4)continue;const a0=Math.max(a,.03),a1=Math.min(a+.66,Math.PI-.03);if(a1<=a0)continue;
    const x0=R*Math.cos(a0),s0=ry*Math.sin(a0),x1=R*Math.cos(a1),s1=ry*Math.sin(a1);c.moveTo(x0+.6,y+s0-.6);c.lineTo(x1-.6,y+s1-.6);c.lineTo(x1-.6,y1+s1+.6);c.lineTo(x0+.6,y1+s0+.6);c.closePath()}}}
/* the drum of the well, lit from the left */
function tD_drum(c,R,yb,yt,P,k){const g=c.createLinearGradient(-R,0,R,0);g.addColorStop(0,P.g[0]);g.addColorStop(.42,P.g[1]);g.addColorStop(1,P.g[2]);
  tD_cyl(c,R,yb,yt);fs(c,g,OUT,2);tD_blocks(c,R,yb,yt,P.step,k||0);c.fillStyle=P.blk;c.fill();
  c.beginPath();tD_mortar(c,R,yb,yt,P.step);c.strokeStyle=P.mort;c.lineWidth=1.2;c.stroke()}
/* the rim: a band of slabs, its top, the dark shaft and the water in it */
function tD_rim(c,R,yt,P){const Rr=R+2.6,rb=yt+2.6,ri=R-3,K=tD_V.K;
  tD_cyl(c,Rr,rb,yt);fs(c,P.band,OUT,1.8);ell(c,0,yt,Rr,Rr*K);fs(c,P.top,OUT,1.1);
  ell(c,0,yt,ri,ri*K);c.fillStyle=P.inner;c.fill();ell(c,0,yt+1.2,ri-1,ri*K-1.2);c.fillStyle=P.liq;c.fill();
  c.beginPath();for(let i=0;i<11;i++){const a=i*TAU/11+.25,co=Math.cos(a),si=Math.sin(a);c.moveTo(ri*co,yt+ri*K*si);c.lineTo(Rr*co,yt+Rr*K*si);if(si>.05){c.lineTo(Rr*co,rb+Rr*K*si)}}
  c.strokeStyle=P.mort;c.lineWidth=1.1;c.stroke()}
/* light on the water: two glints and the rings spreading */
function tD_shine(c,R,yt,t,col,amp){const ri=R-4.2,yw=yt+1.2,sh=Math.sin(t*1.7)*ri*.22;c.strokeStyle=col;c.lineWidth=1.3;c.lineCap='round';c.beginPath();
  c.moveTo(-ri*.6+sh,yw-1.2);c.lineTo(-ri*.25+sh,yw-1.2);c.moveTo(ri*.12-sh,yw+1.6);c.lineTo(ri*.42-sh,yw+1.6);
  for(let k=0;k<2;k++){const u=(t*.5+k*.5)%1,r=2+u*(ri-3)*(amp||1);c.moveTo(r,yw);c.ellipse(0,yw,r,r*tD_V.K,0,0,TAU)}c.stroke()}
/* a four-pointed glint (path only) */
function tD_star4(c,x,y,r,r2){c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r2,y-r2);c.lineTo(x+r,y);c.lineTo(x+r2,y+r2);c.lineTo(x,y+r);c.lineTo(x-r2,y+r2);c.lineTo(x-r,y);c.lineTo(x-r2,y-r2);c.closePath()}
/* the crystal: a long faceted gem that turns slowly (the front ridge travels across it) */
function tD_gem(c,y,w,h,t,fire,G){const xr=Math.sin(t*1.3)*w*.55,yu=y-h*.4,yl=y+h*.3;
  const g=c.createLinearGradient(0,y-h,0,y+h);g.addColorStop(0,G[0]);g.addColorStop(.5,G[1]);g.addColorStop(1,G[2]);
  poly(c,[0,y-h,w,yu,w*.82,yl,0,y+h,-w*.82,yl,-w,yu]);fs(c,g,OUT,1.8);
  c.fillStyle=`rgba(255,255,255,${.5+fire*.4})`;poly(c,[0,y-h,xr,yu,-w,yu]);c.fill();
  c.fillStyle=`rgba(255,255,255,${.2+fire*.5})`;poly(c,[-w,yu,xr,yu,xr*.82,yl,-w*.82,yl]);c.fill();
  c.fillStyle=G[3];poly(c,[xr,yu,w,yu,w*.82,yl,0,y+h,xr*.82,yl]);c.fill();
  c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=.9;c.beginPath();c.moveTo(0,y-h);c.lineTo(xr,yu);c.lineTo(xr*.82,yl);c.lineTo(0,y+h);c.moveTo(-w,yu);c.lineTo(w,yu);c.moveTo(-w*.82,yl);c.lineTo(w*.82,yl);c.stroke();
  const tw=.5+.5*Math.sin(t*3.1);tD_star4(c,-w*.42,yu-h*.12,2+tw*2.2+fire*4,.7);c.fillStyle='#fff';c.fill()}
/* a flare round the crystal as a bolt leaves */
function tD_flare(c,y,fire,r,col){if(fire<=.02)return;tD_star4(c,0,y,r*(.6+fire*.7),1.6);c.fillStyle=`rgba(${col},${fire*.85})`;c.fill()}
/* rising motes (one path) */
function tD_motes(c,n,yb,yt,sp,t,col,r){c.fillStyle=col;c.beginPath();for(let i=0;i<n;i++){const u=(t*.42+i/n)%1,x=Math.sin(i*2.3+t*1.1)*sp*(1-u*.6),y=yb+(yt-yb)*u,s=r*(1-u*.55);c.moveTo(x+s,y);c.arc(x,y,s,0,TAU)}c.fill()}
/* a crescent moon, horns to the right */
function tD_moon(c,x,y,r,fill){c.beginPath();c.arc(x,y,r,Math.PI*.33,Math.PI*1.67,false);c.arc(x+r*.55,y-r*.08,r*.8,Math.PI*1.42,Math.PI*.58,true);c.closePath();fs(c,fill,OUT,1.3)}
/* skulls, all in three calls */
function tD_skulls(c,L,bone){c.beginPath();for(const q of L){const x=q[0],y=q[1],s=q[2];c.moveTo(x+9*s*Math.cos(Math.PI*.85),y-2*s+9*s*Math.sin(Math.PI*.85));c.arc(x,y-2*s,9*s,Math.PI*.85,Math.PI*.15);c.lineTo(x+5*s,y+8*s);c.lineTo(x-5*s,y+8*s);c.closePath()}
  fs(c,bone||BONE,OUT,1.3);c.fillStyle='#1b0b0e';c.beginPath();for(const q of L){const x=q[0],y=q[1],s=q[2];c.moveTo(x-1,y-1.5*s);c.ellipse(x-3.6*s,y-1.5*s,2.6*s,3*s,0,0,TAU);c.moveTo(x+6.2*s,y-1.5*s);c.ellipse(x+3.6*s,y-1.5*s,2.6*s,3*s,0,0,TAU);c.moveTo(x,y+2*s);c.lineTo(x-1.4*s,y+5*s);c.lineTo(x+1.4*s,y+5*s);c.closePath()}c.fill()}
/* an ice or bone spike from p0 to the tip p1, w wide; adds to the path (bodies) */
function tD_spike(c,x0,y0,x1,y1,w,face){const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,nx=-uy*w/2,ny=ux*w/2,sx=x1-ux*w*1.2,sy=y1-uy*w*1.2;
  if(face===1){c.moveTo(x0-nx,y0-ny);c.lineTo(x0,y0);c.lineTo(x1,y1);c.lineTo(sx-nx,sy-ny);c.closePath()}
  else if(face===2){c.moveTo(x0,y0);c.lineTo(x1,y1);c.lineTo(x0,y0)}
  else{c.moveTo(x0-nx,y0-ny);c.lineTo(x0+nx,y0+ny);c.lineTo(sx+nx,sy+ny);c.lineTo(x1,y1);c.lineTo(sx-nx,sy-ny);c.closePath()}}
function tD_spikes(c,L,fill,lite,edge){c.beginPath();for(const s of L)tD_spike(c,s[0],s[1],s[2],s[3],s[4]);fs(c,fill,OUT,1.5);
  c.beginPath();for(const s of L)tD_spike(c,s[0],s[1],s[2],s[3],s[4],1);c.fillStyle=lite;c.fill();
  c.beginPath();for(const s of L)tD_spike(c,s[0],s[1],s[2],s[3],s[4],2);c.strokeStyle=edge;c.lineWidth=1;c.stroke()}
/* an eight-pointed star (path), long points up/down/sides, short ones on the diagonals */
function tD_star8(c,x,y,up,dn,sd,dg,ir){const R=[up,dg,sd,dg,dn,dg,sd,dg];c.beginPath();for(let i=0;i<8;i++){const a=-Math.PI/2+i*Math.PI/4,b=a+Math.PI/8;c.lineTo(x+Math.cos(a)*R[i],y+Math.sin(a)*R[i]);c.lineTo(x+Math.cos(b)*ir,y+Math.sin(b)*ir)}c.closePath()}
function tD_star8shade(c,x,y,up,dn,sd,dg,ir){const R=[up,dg,sd,dg,dn,dg,sd,dg];c.beginPath();for(let i=0;i<8;i++){const a=-Math.PI/2+i*Math.PI/4,b=a+Math.PI/8;c.moveTo(x,y);c.lineTo(x+Math.cos(a)*R[i],y+Math.sin(a)*R[i]);c.lineTo(x+Math.cos(b)*ir,y+Math.sin(b)*ir);c.closePath()}}
/* a heart (dead world): vessels on top, shading, the coronary veins; s = size with the beat in it */
function tD_heart(c,x,y,s,rot,P){const co=Math.cos(rot),si=Math.sin(rot),X=(a,b)=>a*co-b*si,Y=(a,b)=>a*si+b*co,
  M=(a,b)=>c.moveTo(X(a,b),Y(a,b)),L=(a,b)=>c.lineTo(X(a,b),Y(a,b)),Q=(a,b,d,e)=>c.quadraticCurveTo(X(a,b),Y(a,b),X(d,e),Y(d,e)),Cb=(a,b,d,e,f,g)=>c.bezierCurveTo(X(a,b),Y(a,b),X(d,e),Y(d,e),X(f,g),Y(f,g)),
  E=(a,b,rx,ry,r0)=>{c.moveTo(X(a,b)+rx*Math.cos(rot+r0),Y(a,b)+rx*Math.sin(rot+r0));c.ellipse(X(a,b),Y(a,b),rx,ry,rot+r0,0,TAU)};
  c.save();c.translate(x,y);c.scale(s,s);
  c.beginPath();M(-1,-8);Q(-2,-18,5,-19);Q(11,-19,10,-12);M(-5,-7);Q(-9,-12,-9,-17);M(7,-6);L(9,-13);M(3,-18);L(2,-23);M(7,-18.5);L(8,-22.5);
  c.lineCap='round';c.strokeStyle=OUT;c.lineWidth=6.4;c.stroke();c.strokeStyle=P.ves;c.lineWidth=4.2;c.stroke();
  c.fillStyle='#2a0508';c.beginPath();for(const q of[[-9,-17],[2,-23],[8,-22.5],[10,-12]])E(q[0],q[1],1.6,1.1,0);c.fill();
  c.beginPath();M(0,-8);Cb(-5,-15,-14,-9,-11,0);Cb(-9,7,-3,10,1,15);Cb(5,9,11,6,12,-1);Cb(14,-10,5,-14,0,-8);c.closePath();fs(c,P.body,OUT,1.6);
  c.beginPath();M(1,15);Cb(5,9,11,6,12,-1);Cb(13,-6,9,-10,5,-10);Cb(7,-2,5,7,1,15);c.closePath();c.fillStyle=P.shade;c.fill();
  c.fillStyle=P.fat;c.beginPath();M(-7,-8);c.ellipse(X(-4,-8),Y(-4,-8),3,1.6,rot-.3,0,TAU);M(8,-6);c.ellipse(X(6,-6.5),Y(6,-6.5),2.4,1.4,rot+.4,0,TAU);c.fill();
  c.strokeStyle=P.vein;c.lineWidth=1.1;c.beginPath();M(-1,-6);Q(2,0,-1,7);M(.5,-1);L(6,2);M(-.6,3);L(-5,5);c.stroke();
  c.strokeStyle=P.hi;c.lineWidth=1.4;c.beginPath();M(-7.5,-5);Q(-9.5,0,-6.5,4);c.stroke();c.restore()}
/* blood drips (two calls for all) */
function tD_drips(c,L,t){c.strokeStyle='#9c0f14';c.lineWidth=1.5;c.lineCap='round';c.beginPath();for(let i=0;i<L.length;i++){const q=L[i],n=q[2]+Math.sin(t*1.6+i*1.7)*q[2]*.35;c.moveTo(q[0],q[1]);c.lineTo(q[0],q[1]+n)}c.stroke();
  c.fillStyle='#9c0f14';c.beginPath();for(let i=0;i<L.length;i++){const q=L[i],n=q[2]+Math.sin(t*1.6+i*1.7)*q[2]*.35;c.moveTo(q[0]+1.3,q[1]+n+1);c.ellipse(q[0],q[1]+n+1,1.3,1.7,0,0,TAU)}c.fill()}

/* palettes */
tD_V.PAL={
  moon:{g:['#e2e3f0','#a9abc8','#5f618a'],blk:'rgba(255,255,255,.13)',mort:'rgba(43,33,80,.34)',step:4.6,band:'#a4a6c2',top:'#dcdeeb',inner:'#29264a',liq:'#4cc4f0',hi:'rgba(235,252,255,.8)',
    gem:['#f6efff','#a98bf5','#4fc6f2','rgba(30,16,90,.3)'],glow:'150,210,255',wglow:'90,200,255'},
  frost:{g:['#bcd2ea','#6d8cba','#33507f'],blk:'rgba(255,255,255,.18)',mort:'rgba(20,35,80,.35)',step:4.7,band:'#9db6d7',top:'#f4faff',inner:'#1f3a5e',liq:'#bfe9fb',hi:'rgba(255,255,255,.9)',glow:'170,230,255',wglow:'150,225,255'},
  dawn:{g:['#fffaf0','#e2d6c0','#a99476'],blk:'rgba(255,240,200,.25)',mort:'rgba(120,85,40,.3)',step:4.7,band:'#e0ac44',top:'#fff6e2',inner:'#5a3a18',liq:'#ffcc55',hi:'rgba(255,255,235,.85)',
    gem:['#fffbe0','#ffc04a','#ff7a2e','rgba(120,40,0,.25)'],glow:'255,205,110',wglow:'255,190,80'},
  blood:{g:['#5d5664','#3a3441','#1b1720'],blk:'rgba(0,0,0,.22)',mort:'rgba(0,0,0,.45)',step:4.6,band:'#3e3844',top:'#5c5562',inner:'#12080c',liq:'#8a0d13',hi:'rgba(255,120,110,.6)'},
  rime:{g:['#6b7182','#3f4352','#1c1f28'],blk:'rgba(190,225,255,.16)',mort:'rgba(0,0,0,.45)',step:4.7,band:'#4a5060',top:'#c7d8e6',inner:'#12080c',liq:'#5e0b10',hi:'rgba(220,240,255,.7)'},
  ash:{g:['#7c7680','#4d4853','#221e27'],blk:'rgba(0,0,0,.2)',mort:'rgba(0,0,0,.42)',step:4.7,band:'#57515d',top:'#857f8a',inner:'#100a0c',liq:'#3a0a0e',hi:'rgba(255,230,160,.55)'}};
tD_V.HEART={body:'#b3151a',shade:'rgba(60,0,10,.32)',fat:'#d9c27a',vein:'#4a060a',hi:'rgba(255,160,150,.75)',ves:'#9c1a20'};
tD_V.ICED={body:'#9a1419',shade:'rgba(20,0,30,.35)',fat:'#c9d2c0',vein:'#3a0508',hi:'rgba(220,240,255,.8)',ves:'#7a1a24'};

/* ================= the living world =================
   Still: ground, plinth, drum, rim, gable, posts, bucket, pillars, arch, ice spires, the sun's disc and ring. Live: crystal and glow, shards, rings,
   shimmer, overflow and spiral, motes, the Dawnwell's wings and rays. */
TOWER_ART.well=function(c,l,st){c.save();c.lineCap='round';c.lineJoin='round';
  const t=st.t||0,fire=st.fire||0,B=l>=3&&st.br==='b',W=l>=3&&!B,bob=Math.sin(t*2.2)*2,cy=[0,-44,-58,-70][l]+bob,P=l<3?tD_V.PAL.moon:W?tD_V.PAL.frost:tD_V.PAL.dawn,K=tD_V.K;
  const R=[0,20,23,25][l],yb=[0,-4,-8,-9.5][l],yt=[0,-17,-24,-28][l],c0=[0,-44,-58,-70][l],BEAM=[-R*.55,yt+1,R*.55,yt+1,4,c0,-4,c0];
  /* ---- still: the ground, the plinth, the drum, the rim ---- */
  tw_still(c,'base',X=>{
    if(l===1){ell(X,0,-3,30,10.6);fs(X,'#aaa596',OUT,1.6);X.beginPath();for(const a of[.25,.8,1.35,1.9,2.5,2.95,3.5,5.95]){X.moveTo(21.5*Math.cos(a),-4+7.8*Math.sin(a));X.lineTo(29.5*Math.cos(a+.08),-3+10.4*Math.sin(a+.08))}X.strokeStyle='rgba(43,33,48,.35)';X.lineWidth=1.2;X.stroke()}
    else if(l===2){tD_cyl(X,30,-3,-8);fs(X,'#9d9cb6',OUT,2);ell(X,0,-8,30,10.8);fs(X,'#c4c3d8',OUT,1.1)}
    else{if(W){X.fillStyle='rgba(240,250,255,.35)';ell(X,0,0,37,12.5);X.fill()}
      const s1=W?'#6a86b2':'#ded2bb',s2=W?'#e6f1fa':'#f3ebdc';tD_cyl(X,33,-1,-5);fs(X,s1,OUT,2);ell(X,0,-5,33,11.9);fs(X,s2,OUT,1.1);tD_cyl(X,29,-5,-9.5);fs(X,s1,OUT,1.8);ell(X,0,-9.5,29,10.4);fs(X,s2,OUT,1.1);
      if(W){X.fillStyle='#f8fdff';X.beginPath();for(const q of[[33,-5],[29,-9.5]]){const r=q[0],y=q[1];X.moveTo(-r,y);X.ellipse(0,y,r,r*K,0,Math.PI,0,true);for(let i=0;i<=12;i++){const a=i/12*Math.PI;X.lineTo(r*Math.cos(a),y+r*K*Math.sin(a)+1.6+Math.sin(i*2.1)*1.1)}}X.fill()}
      else{X.strokeStyle='#e2b84d';X.lineWidth=1.6;X.beginPath();for(const q of[[33,-2.6],[29,-7.1]]){X.moveTo(q[0],q[1]);X.ellipse(0,q[1],q[0],q[0]*K,0,0,Math.PI)}X.stroke()}}
    if(l===2){/* the overflow pool on the plinth */X.fillStyle='rgba(110,205,245,.85)';ell(X,0,1.6,11,2.6);X.fill()}
    tD_drum(X,R,yb,yt+2.6,P,l);
    if(W){X.fillStyle='rgba(240,250,255,.7)';X.beginPath();for(const q of[[-18,-14,5],[-6,-11,4],[10,-17,4.5],[19,-12,3.5],[-12,-21,3]]){X.moveTo(q[0]+q[2],q[1]);X.ellipse(q[0],q[1],q[2],q[2]*.45,0,0,TAU)}X.fill()}
    if(B){X.beginPath();X.ellipse(0,-18,R,R*K,0,0,Math.PI);X.strokeStyle=OUT;X.lineWidth=4.6;X.stroke();X.strokeStyle='#e2b84d';X.lineWidth=2.6;X.stroke();
      /* vines and lilies: it mends; a sun on the band */
      X.beginPath();X.moveTo(-23,yb+4);X.quadraticCurveTo(-14,-14,-20,-22);X.quadraticCurveTo(-24,-28,-17,-30);X.moveTo(14,yb+6);X.quadraticCurveTo(22,-14,17,-22);X.strokeStyle=OUT;X.lineWidth=3;X.stroke();X.strokeStyle='#4e9a3c';X.lineWidth=1.6;X.stroke();
      X.beginPath();for(const q of[[-19,-9,-.6],[-17.5,-16,.7],[-21.5,-22,-.9],[-19,-28.5,.4],[17,-6,.6],[19.5,-14,-.5],[17,-20,.8]]){X.moveTo(q[0],q[1]);X.quadraticCurveTo(q[0]+Math.cos(q[2])*5,q[1]-4+Math.sin(q[2])*2,q[0]+Math.cos(q[2])*8,q[1]-1+Math.sin(q[2])*4);X.quadraticCurveTo(q[0]+Math.cos(q[2])*3,q[1]+2,q[0],q[1])}fs(X,'#79c95a',OUT,1);
      X.beginPath();for(let i=0;i<8;i++){const a=i*TAU/8,co=Math.cos(a),si=Math.sin(a);X.moveTo(co*3.6-si*1.4,-8+si*3.6+co*1.4);X.lineTo(co*7.4,-8+si*7.4);X.lineTo(co*3.6+si*1.4,-8+si*3.6-co*1.4)}X.moveTo(4.4,-8);X.arc(0,-8,4.4,0,TAU);fs(X,'#f0b93e',OUT,1.1);
      X.beginPath();for(const q of[[-27,0,-1],[27,1,1]]){for(const a of[-.5,0,.5]){const x0=q[0],y0=q[1];X.moveTo(x0,y0);X.quadraticCurveTo(x0+Math.sin(a)*5-2*q[2],y0-4,x0+Math.sin(a)*7,y0-8+Math.abs(a)*2);X.quadraticCurveTo(x0+Math.sin(a)*3+2*q[2],y0-3,x0,y0)}}fs(X,'#79c95a',OUT,1);
      X.beginPath();for(const q of[[-28,-7],[-24.5,-5],[28,-6],[24.5,-4.5]]){X.moveTo(q[0],q[1]-2.6);X.lineTo(q[0]+1.6,q[1]+.5);X.lineTo(q[0],q[1]+1.2);X.lineTo(q[0]-1.6,q[1]+.5);X.closePath()}fs(X,'#fff8f0',OUT,.8);
      X.fillStyle='#fff6e8';X.beginPath();for(const q of[[-18,-12],[16.5,-10],[-20,-25]]){X.moveTo(q[0]+1.6,q[1]);X.arc(q[0],q[1],1.6,0,TAU)}X.fill()}
    tD_rim(X,R,yt,P);{
      if(W){/* the water is frozen: cracks in the ice and icicles off the lip */X.strokeStyle='rgba(255,255,255,.95)';X.lineWidth=1;X.beginPath();X.moveTo(-14,yt);X.lineTo(-5,yt+1.5);X.lineTo(2,yt-1);X.lineTo(12,yt+1);X.moveTo(-5,yt+1.5);X.lineTo(-8,yt+4.5);X.moveTo(2,yt-1);X.lineTo(5,yt-4);X.stroke();
        X.beginPath();for(let i=0;i<11;i++){const a=.2+i*(Math.PI-.4)/10,x0=(R+2.6)*Math.cos(a),y0=yt+2.6+(R+2.6)*K*Math.sin(a),n=3+((i*7)%4)*1.6+(i===5?3:0);X.moveTo(x0-1.8,y0-.5);X.lineTo(x0,y0+n);X.lineTo(x0+1.8,y0-.5)}fs(X,'#e2f6ff',OUT,1)}}});
  if(l===2){/* live: the water spilling over the lip, from just under its outline */const yl=yt+2.6+(R+2.6)*K,y0=yl+.9;c.beginPath();c.moveTo(-4.5,y0);for(let i=0;i<=6;i++){const u=i/6;c.lineTo(-4.5-u*1.8+Math.sin(t*6+u*7)*.7,y0+u*(1.6-y0))}
      for(let i=6;i>=0;i--){const u=i/6;c.lineTo(4.5+u*1.8+Math.sin(t*6+u*7+2)*.7,y0+u*(1.6-y0))}c.closePath();c.fillStyle='rgba(120,215,250,.88)';c.fill();
    c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=1.1;c.beginPath();for(const x of[-2.5,0.5,3]){const o=(t*14+x*5)%6;c.moveTo(x,y0+o);c.lineTo(x+.3,y0+o+4)}c.moveTo(-9,1.6);c.quadraticCurveTo(-5,-.6,-1,1.2);c.moveTo(1.5,.6);c.quadraticCurveTo(5,-1,8.5,1.4);c.stroke()}
  if(!W)tD_shine(c,R,yt,t,P.hi,1);
  glow(c,0,yt+1,R+4,P.wglow,W?.18:.3);
  /* ---- the frame ---- */
  if(l===1){/* still: a timber gable on two posts, a crescent on top, moss, a bucket; live: the bluebird on the eave */
    tw_still(c,'frame',X=>{
      poly(X,[-30,-55,0,-68,30,-55]);X.fillStyle='#3a3358';X.fill();
      X.beginPath();for(const s of[-1,1])X.rect(s*21-2.6,-61,5.2,46);fs(X,'#b57d47',OUT,1.6);
      X.fillStyle='rgba(70,35,10,.3)';X.beginPath();for(const s of[-1,1])X.rect(s*21+.6,-61,2,46);X.fill();
      X.strokeStyle='rgba(80,45,15,.55)';X.lineWidth=.9;X.beginPath();for(const s of[-1,1]){X.moveTo(s*21-1,-58);X.lineTo(s*21-1.2,-40);X.moveTo(s*21-.6,-34);X.lineTo(s*21-.9,-20)}X.stroke();
      X.beginPath();for(const s of[-1,1]){X.moveTo(s*21,-49);X.lineTo(s*12.5,-62.5)}X.lineCap='round';X.strokeStyle=OUT;X.lineWidth=3.6;X.stroke();X.strokeStyle='#9a6a38';X.lineWidth=1.9;X.stroke();
      X.beginPath();X.moveTo(23.6,-41);X.lineTo(28.5,-41);X.lineTo(28.5,-35);X.lineTo(31.5,-35);X.strokeStyle=OUT;X.lineWidth=3.4;X.lineCap='round';X.lineJoin='round';X.stroke();X.strokeStyle='#8d93a8';X.lineWidth=1.7;X.stroke();
      tD_P(X,[[-32,-54,0,-68,0,-77,-32,-63],[0,-68,32,-54,32,-63,0,-77]]);fs(X,'#6d72a8',OUT,1.6);
      poly(X,[0,-68,32,-54,32,-63,0,-77]);X.fillStyle='rgba(20,15,50,.3)';X.fill();
      X.strokeStyle='rgba(25,20,60,.45)';X.lineWidth=1;X.beginPath();for(const k of[3,6]){X.moveTo(-32,-54-k);X.lineTo(0,-68-k);X.lineTo(32,-54-k)}for(let i=1;i<8;i++){const u=i/8,x0=-32+u*32,y0=-54-u*14,o=(i%2)*3;X.moveTo(x0,y0-o);X.lineTo(x0,y0-o-3);X.moveTo(-x0,y0-o);X.lineTo(-x0,y0-o-3)}X.stroke();
      line(X,0,-68,0,-77,OUT,3.6);line(X,0,-68,0,-77,'#9a9ed0',1.8);
      X.beginPath();X.moveTo(-33,-53);X.lineTo(0,-68.5);X.lineTo(33,-53);X.strokeStyle=OUT;X.lineWidth=5.4;X.lineJoin='round';X.stroke();X.strokeStyle='#8c5c30';X.lineWidth=3.2;X.stroke();
      line(X,0,-69,0,-74,OUT,2.2);tD_moon(X,-1,-79,5.2,'#f4ecc0');
      X.fillStyle='#7aa84e';X.beginPath();for(const q of[[-19,-17.5,3.2,1.5],[-15.5,-21.2,2.6,1.2],[-21.5,-14.4,2,1.4],[17,-21.6,2.2,1]]){X.moveTo(q[0]+q[2],q[1]);X.ellipse(q[0],q[1],q[2],q[3],0,0,TAU)}X.fill();
      poly(X,[-33,-7,-22,-7,-23,3,-32,3]);fs(X,'#b57d47',OUT,1.5);X.strokeStyle='#4d566b';X.lineWidth=1.5;X.beginPath();X.moveTo(-32.6,-4.3);X.lineTo(-22.4,-4.3);X.moveTo(-32.2,.4);X.lineTo(-22.8,.4);X.stroke();
      ell(X,-27.5,-7,5.5,1.9);fs(X,'#4cc4f0',OUT,1.1);
      X.beginPath();for(const q of[[-17,1.6,3.2],[-13,3.4,2.4],[12,3.6,2.6],[16.5,1.8,3]]){X.moveTo(q[0]-q[2],q[1]);X.arc(q[0],q[1],q[2],Math.PI,0)}fs(X,'#6f9a45',OUT,1.1);
      X.strokeStyle='#4f7a2e';X.lineWidth=1.2;X.beginPath();for(const q of[[27,6],[30,4],[-18,8],[5,9]]){X.moveTo(q[0]-2,q[1]);X.lineTo(q[0]-3,q[1]-4);X.moveTo(q[0],q[1]);X.lineTo(q[0],q[1]-5);X.moveTo(q[0]+2,q[1]);X.lineTo(q[0]+3.5,q[1]-3.5)}X.stroke();X.beginPath();X.moveTo(-32.5,-7);X.quadraticCurveTo(-27.5,-15,-22.5,-7);X.strokeStyle=OUT;X.lineWidth=1.2;X.stroke();
      /* a bluebird on the eave */X.beginPath();X.ellipse(-23.6,-62.6,3.5,2.5,-.15,0,TAU);X.moveTo(-24.9,-64.9);X.arc(-26.8,-64.9,1.9,0,TAU);X.moveTo(-20.6,-63);X.lineTo(-17,-65.2);X.lineTo(-17.6,-62.2);X.closePath();fs(X,'#4f7fd0',OUT,1);
      X.fillStyle='#f0a030';X.beginPath();X.moveTo(-28.5,-65.4);X.lineTo(-30.8,-64.6);X.lineTo(-28.5,-64);X.closePath();X.moveTo(-23,-61.4);X.ellipse(-24.6,-61.6,1.8,1.1,0,0,TAU);X.fill();
      X.fillStyle=`rgba(${P.glow},.13)`;poly(X,BEAM);X.fill()})}
  else if(l===2){/* still: two pillars and an arch; live: the carved waves ripple, the seaweed sways; still: keystone, crescent, starfish and shell */
    tw_still(c,'arch',X=>{
      X.beginPath();for(const s of[-1,1])X.rect(s*27-3.6,-63,7.2,54);fs(X,'#c6c8dc',OUT,1.6);
      X.fillStyle='rgba(40,30,90,.24)';X.beginPath();for(const s of[-1,1])X.rect(s*27+.9,-63,2.7,54);X.fill();
      X.beginPath();for(const s of[-1,1]){X.rect(s*27-5.4,-14,10.8,5.5);X.rect(s*27-5.8,-68,11.6,5.5)}fs(X,'#d9dbea',OUT,1.4);
      X.beginPath();X.ellipse(0,-67,31.5,22,0,Math.PI,0);X.ellipse(0,-67,23,14,0,0,Math.PI,true);X.closePath();fs(X,'#bfc1d8',OUT,1.8);
      X.beginPath();X.ellipse(0,-67,31.5,22,0,Math.PI*1.5,0);X.ellipse(0,-67,23,14,0,0,Math.PI*1.5,true);X.closePath();X.fillStyle='rgba(40,30,90,.2)';X.fill();
      X.strokeStyle='rgba(43,33,80,.38)';X.lineWidth=1.1;X.beginPath();for(let i=1;i<9;i++){const a=Math.PI+i*Math.PI/9,co=Math.cos(a),si=Math.sin(a);if(i===4||i===5)continue;X.moveTo(23*co,-67+14*si);X.lineTo(31.5*co,-67+22*si)}
        for(const s of[-1,1])for(let y=-20;y>-62;y-=8.5){X.moveTo(s*27-3.6,y);X.lineTo(s*27+3.6,y)}X.stroke();
      X.strokeStyle='#5aa9d6';X.lineWidth=1.3;X.beginPath();for(let i=0;i<=24;i++){const a=Math.PI+i*Math.PI/24,w=Math.sin(i*1.9)*1.3;const x0=(27.2+w)*Math.cos(a),y0=-67+(18+w)*Math.sin(a);i?X.lineTo(x0,y0):X.moveTo(x0,y0)}X.stroke();
      X.beginPath();for(const s of[-1,1])for(const k of[0,1]){const x0=s*(21.5-k*4.5),y0=-71.5-k*3.6,len=11+k*6;X.moveTo(x0,y0);for(let i=1;i<=5;i++){const u=i/5;X.lineTo(x0+Math.sin(u*3+k*2+s)*1.7*u,y0+len*u)}}
      X.lineCap='round';X.strokeStyle=OUT;X.lineWidth=3;X.stroke();X.strokeStyle='#3fa07a';X.lineWidth=1.6;X.stroke();
      poly(X,[-5,-80,5,-80,6.5,-90,-6.5,-90]);fs(X,'#d9dbea',OUT,1.5);tD_moon(X,-1,-95,5,'#f4ecc0');
      X.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5+.3,r=i%2?1.4:3.6;X.lineTo(-21+Math.cos(a)*r,-1.6+Math.sin(a)*r*.75)}X.closePath();fs(X,'#f08a5a',OUT,.9);
      X.beginPath();X.moveTo(18,0);X.lineTo(15,-3.5);X.quadraticCurveTo(18.5,-6.5,22,-3.5);X.closePath();fs(X,'#f6e2d0',OUT,.9)});
    /* the water climbs to the crystal */
    c.lineCap='round';c.beginPath();for(const ph of[0,Math.PI]){for(let i=0;i<=14;i++){const u=i/14,y=yt-1+(cy+12-yt)*u,x=Math.sin(u*7+t*4+ph)*(5-u*2.5);i?c.lineTo(x,y):c.moveTo(x,y)}}
    c.strokeStyle='rgba(110,205,255,.5)';c.lineWidth=4.6;c.stroke();c.strokeStyle='rgba(240,252,255,.9)';c.lineWidth=1.2;c.stroke()}
  else if(W){/* still: ice spires grow from the back of the rim */
    tw_still(c,'spires',X=>{tD_spikes(X,[[-9,-35,-21,-99,9],[10,-35,22,-95,9]],'#9fd6f3','rgba(255,255,255,.7)','rgba(255,255,255,.9)');X.fillStyle=`rgba(${P.glow},.13)`;poly(X,BEAM);X.fill()})}
  else{/* live: the wings beat slowly and the rays fan; still: the sun's disc and ring over their roots, and the beam under the crystal */
    const fl=Math.sin(t*1.6)*.08;c.beginPath();for(const s of[-1,1]){c.save();c.translate(s*20,-70);c.scale(s,1);c.rotate(-fl);c.moveTo(0,-6);c.quadraticCurveTo(8,-16,20,-19);c.quadraticCurveTo(28,-20,32,-16);
      const F=[[32,-16],[29.5,-10],[25.5,-5],[19.5,-1],[12.5,2],[5,4],[0,5]];for(let i=1;i<F.length;i++){const a=F[i-1],b=F[i];c.quadraticCurveTo((a[0]+b[0])/2+2.2,(a[1]+b[1])/2+2.6,b[0],b[1])}c.closePath();c.restore()}fs(c,'#fff4dc',OUT,1.5);
    c.beginPath();for(const s of[-1,1]){c.save();c.translate(s*20,-70);c.scale(s,1);c.rotate(-fl);c.moveTo(0,-6);c.quadraticCurveTo(8,-16,20,-19);c.quadraticCurveTo(25,-19.5,27,-16.5);
      const F=[[27,-16.5],[22,-12],[16,-8.5],[10,-5.5],[4,-3.5],[0,-2]];for(let i=1;i<F.length;i++){const a=F[i-1],b=F[i];c.quadraticCurveTo((a[0]+b[0])/2+1.2,(a[1]+b[1])/2+1.8,b[0],b[1])}c.closePath();c.restore()}fs(c,'#efbd48',OUT,1.1);
    c.beginPath();for(const s of[-1,1]){c.save();c.translate(s*20,-70);c.scale(s,1);c.rotate(-fl);for(const q of[[22,-12,29.5,-10],[16,-8.5,25.5,-5],[10,-5.5,19.5,-1],[4,-3.5,12.5,2]]){c.moveTo(q[0],q[1]);c.lineTo(q[2],q[3])}c.restore()}c.strokeStyle='rgba(170,115,30,.7)';c.lineWidth=1;c.stroke();
    c.beginPath();for(let i=0;i<9;i++){const a=-Math.PI+.55+i*(Math.PI-1.1)/8,r1=(i%2?29:35)+Math.sin(t*2.4+i)*1.2,co=Math.cos(a),si=Math.sin(a);c.moveTo(co*23.5-si*3,-70+si*23.5+co*3);c.lineTo(co*r1,-70+si*r1);c.lineTo(co*23.5+si*3,-70+si*23.5-co*3);c.closePath()}fs(c,'#ffd768',OUT,1.2);
    tw_still(c,'sun',X=>{X.fillStyle='rgba(255,236,170,.4)';ell(X,0,-70,19,19);X.fill();
      X.beginPath();X.arc(0,-70,23.5,0,TAU);X.moveTo(18.5,-70);X.arc(0,-70,18.5,0,TAU,true);fs(X,'#e9b03e',OUT,1.6);
      X.strokeStyle='rgba(255,250,210,.9)';X.lineWidth=1.4;X.beginPath();X.arc(0,-70,21,Math.PI*1.05,Math.PI*1.55);X.stroke();
      X.fillStyle=`rgba(${P.glow},.13)`;poly(X,BEAM);X.fill()})}
  /* ---- live: the crystal, a column of light from the water, motes, the glow, the gem, the shards ---- */
  if(l===2){c.fillStyle=`rgba(${P.glow},${.13+fire*.2})`;poly(c,[-R*.55,yt+1,R*.55,yt+1,4,cy,-4,cy]);c.fill()}
  else if(fire>.01){c.fillStyle=`rgba(${P.glow},${fire*.2/.87})`;poly(c,BEAM);c.fill()}
  const SQ=W&&st.q&&st.q.abStM&&typeof abStoreShards==='function'?st.q:null;   /* the Frost store's slots (0505l-abilart.js) */
  const nS=l===2?2:W?3:0,oR=W?31:20,oY=W?8.5:6,shards=back=>{if(SQ)return abStoreShards(c,SQ,t,cy,back);let n=0;c.beginPath();for(let i=0;i<nS;i++){const a=t*1.7+i*TAU/nS,sn=Math.sin(a);if((sn<0)===back){const x=Math.cos(a)*oR,y=cy+sn*oY;c.moveTo(x,y-6);c.lineTo(x+2.8,y);c.lineTo(x,y+6);c.lineTo(x-2.8,y);c.closePath();n++}}if(n)fs(c,W?'#e6f8ff':'#c9f3ff',OUT,1.2)};shards(true);
  if(W){c.save();c.strokeStyle='rgba(225,248,255,.9)';c.lineWidth=2;c.setLineDash([6,6]);c.lineDashOffset=-t*16;c.beginPath();c.ellipse(0,cy,31,8.5,0,Math.PI,TAU);c.stroke();c.restore()}
  glow(c,0,cy,(W?40:B?38:[0,28,33][l])*(1+fire*.35),P.glow,.5+fire*.45);
  if(W){/* the star of ice */const sc=1+fire*.12+Math.sin(t*2.6)*.03;
    const g=c.createRadialGradient(-2,cy-3,1,0,cy,23);g.addColorStop(0,'#ffffff');g.addColorStop(.38,'#d4f3ff');g.addColorStop(1,'#4fa6e6');
    tD_star8(c,0,cy,26*sc,20*sc,20*sc,12*sc,8.5);fs(c,g,OUT,1.7);tD_star8shade(c,0,cy,26*sc,20*sc,20*sc,12*sc,8.5);c.fillStyle='rgba(30,100,200,.32)';c.fill();
    c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=.9;c.beginPath();for(let i=0;i<8;i++){const a=-Math.PI/2+i*Math.PI/4,r=[26,12,20,12,20,12,20,12][i]*sc;c.moveTo(0,cy);c.lineTo(Math.cos(a)*r,cy+Math.sin(a)*r)}c.stroke();
    tD_star4(c,0,cy,5+fire*3,1.6);c.fillStyle='#fff';c.fill()}
  else if(B){tD_gem(c,cy,10.5,16,t,fire,P.gem)}
  else tD_gem(c,cy,[0,7.5,9,10][l],[0,11,14,16][l],t,fire,P.gem);
  tD_flare(c,cy,fire,W?34:28,'255,255,255');
  shards(false);
  if(W){c.save();c.strokeStyle='rgba(225,248,255,.9)';c.lineWidth=2;c.setLineDash([6,6]);c.lineDashOffset=-t*16;c.beginPath();c.ellipse(0,cy,31,8.5,0,0,Math.PI);c.stroke();c.restore();
    /* still: ice at the sides and in front; live: snow in the air */
    tw_still(c,'front',X=>tD_spikes(X,[[-24,-27,-38,-64,7.5],[25,-27,38,-60,7],[-29,-4,-37,-21,5],[30,-3,36,-16,4.5]],'#9fd6f3','rgba(255,255,255,.7)','rgba(255,255,255,.9)'));
    c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=1;c.beginPath();for(let i=0;i<7;i++){const u=(t*.18+i/7)%1,x=Math.sin(i*2.7+t*.8)*30,y=-104+u*96,r=1.6;c.moveTo(x-r,y);c.lineTo(x+r,y);c.moveTo(x,y-r);c.lineTo(x,y+r)}c.stroke()}
  if(B){/* six sparks run round the ring */c.beginPath();for(let i=0;i<6;i++){const a=t*.9+i*TAU/6,x=Math.cos(a)*21,y=-70+Math.sin(a)*21;c.moveTo(x,y-4.2);c.lineTo(x+1.1,y-1.1);c.lineTo(x+4.2,y);c.lineTo(x+1.1,y+1.1);c.lineTo(x,y+4.2);c.lineTo(x-1.1,y+1.1);c.lineTo(x-4.2,y);c.lineTo(x-1.1,y-1.1);c.closePath()}fs(c,'#ffffff','#b8650f',.9)}
  tD_motes(c,l>=3?6:4,yt,cy+8,R*.5,t,W?'rgba(255,255,255,.9)':B?'rgba(255,240,170,.9)':'rgba(220,245,255,.9)',1.5);
  c.restore()};

/* ================= the dead world =================
   Still: blood on the ground, plinth, skulls, drum, rim, bone posts, rotten gable, vertebrae, rib arch, tusks, bone arms, black sun and rays, candles.
   Live: the heart (or the last flame), veins, glow, eyes, rings, shimmer and drips in the basin. */
DTOWER_ART.well=function(c,l,st){c.save();c.lineCap='round';c.lineJoin='round';
  const t=st.t||0,fire=st.fire||0,B=l>=3&&st.br==='b',W=l>=3&&!B,bob=Math.sin(t*2.2)*2,cy=[0,-44,-58,-70][l]+bob,P=l<3?tD_V.PAL.blood:W?tD_V.PAL.rime:tD_V.PAL.ash,K=tD_V.K;
  const R=[0,20,23,25][l],yb=[0,-4,-8,-9.5][l],yt=[0,-17,-24,-28][l];
  const beat=W?Math.pow(Math.max(0,Math.sin(t*2.1)),8):Math.pow(Math.max(0,Math.sin(t*4.2)),6)+.6*Math.pow(Math.max(0,Math.sin(t*4.2-1)),6);
  /* ---- still: blood on the ground, the plinth, bones, the drum, the rim ---- */
  tw_still(c,'base',X=>{
    X.fillStyle=W?'rgba(170,200,230,.22)':'rgba(120,8,16,.5)';X.beginPath();X.ellipse(2,1,32,10,0,0,TAU);X.fill();
    if(l===1){ell(X,0,-3,29,10.2);fs(X,'#3a3440',OUT,1.6)}
    else if(l===2){tD_cyl(X,30,-3,-8);fs(X,'#2e2933',OUT,2);ell(X,0,-8,30,10.8);fs(X,'#433c48',OUT,1.1)}
    else{const s1=W?'#353a46':'#4a4550',s2=W?'#aebfd0':'#6a6470';tD_cyl(X,33,-1,-5);fs(X,s1,OUT,2);ell(X,0,-5,33,11.9);fs(X,s2,OUT,1.1);tD_cyl(X,29,-5,-9.5);fs(X,s1,OUT,1.8);ell(X,0,-9.5,29,10.4);fs(X,s2,OUT,1.1)}
    if(l>=2)tD_skulls(X,l===2?[[-22,0,.45],[21,1,.42]]:[[-24,0,.48],[24,1,.46],[-8,4,.4]],W?'#d8dde0':BONE);
    else{line(X,-33,4,-22,7,OUT,4);line(X,-33,4,-22,7,BONE,2.2);tD_skulls(X,[[25,3,.45]])}
    if(l===2){X.fillStyle='#8a0d13';ell(X,0,1.6,11,2.6);X.fill()}
    tD_drum(X,R,yb,yt+2.6,P,l+1);
    if(W){X.fillStyle='rgba(200,230,255,.55)';X.beginPath();for(const q of[[-18,-14,5],[-6,-11,4],[10,-17,4.5],[19,-12,3.5],[-12,-21,3]]){X.moveTo(q[0]+q[2],q[1]);X.ellipse(q[0],q[1],q[2],q[2]*.45,0,0,TAU)}X.fill()}
    if(l===1)tD_skulls(X,[[0,-9,.42]]);
    if(B){X.strokeStyle='rgba(0,0,0,.6)';X.lineWidth=1.2;X.beginPath();X.moveTo(-12,yb+5);X.lineTo(-9,-14);X.lineTo(-13,-20);X.moveTo(14,yb+6);X.lineTo(11,-12);X.lineTo(15,-17);X.stroke()}
    tD_rim(X,R,yt,P);{
      if(W){X.strokeStyle='rgba(220,240,255,.8)';X.lineWidth=1;X.beginPath();X.moveTo(-14,yt);X.lineTo(-5,yt+1.5);X.lineTo(2,yt-1);X.lineTo(12,yt+1);X.moveTo(-5,yt+1.5);X.lineTo(-8,yt+4.5);X.stroke();
        X.beginPath();for(let i=0;i<11;i++){const a=.2+i*(Math.PI-.4)/10,x0=(R+2.6)*Math.cos(a),y0=yt+2.6+(R+2.6)*K*Math.sin(a),n=3+((i*7)%4)*1.6+(i===5?3:0);X.moveTo(x0-1.8,y0-.5);X.lineTo(x0,y0+n);X.lineTo(x0+1.8,y0-.5)}fs(X,'#8e1b1f',OUT,1)}}});
  if(l===2){const yl=yt+2.6+(R+2.6)*K,y0=yl+.9;c.beginPath();c.moveTo(-4.5,y0);for(let i=0;i<=6;i++){const u=i/6;c.lineTo(-4.5-u*1.8+Math.sin(t*5+u*7)*.7,y0+u*(1.6-y0))}
      for(let i=6;i>=0;i--){const u=i/6;c.lineTo(4.5+u*1.8+Math.sin(t*5+u*7+2)*.7,y0+u*(1.6-y0))}c.closePath();c.fillStyle='#9c0f14';c.fill();
    c.strokeStyle='rgba(255,110,100,.6)';c.lineWidth=1;c.beginPath();for(const x of[-2.5,1.5]){const o=(t*10+x*5)%6;c.moveTo(x,y0+o);c.lineTo(x+.3,y0+o+4)}c.stroke()}
  if(!W){tD_shine(c,R,yt,t,P.hi,1);tD_drips(c,l===1?[[-15,yt+6,5],[8,yt+8,7],[17,yt+5,4]]:B?[[-12,yt+8,6],[15,yt+7,5]]:[[-17,yt+6,6],[-8,yt+8,4],[12,yt+8,8],[20,yt+5,4]],t)}
  glow(c,0,yt+1,R+6,B?'255,210,120':'255,40,40',B?.22:.4+beat*.2);
  /* ---- the frame ---- */
  if(l===1){/* still: a gable of rotten boards on two thigh bones, blood off the eaves, a rag, a skull on top, a crow */
    tw_still(c,'frame',X=>{
      poly(X,[-30,-55,0,-68,30,-55]);X.fillStyle='#1a0d10';X.fill();
      X.beginPath();for(const s of[-1,1]){X.moveTo(s*21,-17);X.lineTo(s*21,-59)}X.lineCap='round';X.strokeStyle=OUT;X.lineWidth=7.4;X.stroke();X.strokeStyle=BONE;X.lineWidth=4.6;X.stroke();
      X.strokeStyle=BONE2;X.lineWidth=1.4;X.beginPath();for(const s of[-1,1]){X.moveTo(s*21+1.4,-22);X.lineTo(s*21+1.4,-55)}X.stroke();
      X.beginPath();for(const s of[-1,1])for(const y of[-18,-58])for(const d of[-2.2,2.2]){X.moveTo(s*21+d+2.8,y);X.arc(s*21+d,y,2.8,0,TAU)}fs(X,BONE,OUT,1.2);
      tD_P(X,[[-32,-54,0,-68,0,-77,-32,-63],[0,-68,32,-54,32,-63,0,-77]]);fs(X,'#4a3424',OUT,1.6);
      poly(X,[0,-68,32,-54,32,-63,0,-77]);X.fillStyle='rgba(0,0,0,.3)';X.fill();
      X.fillStyle='#120a0c';tD_P(X,[[-20,-61,-12,-65,-11,-70,-18,-67],[10,-64,17,-61,18,-65,12,-68]]);X.fill();
      X.strokeStyle='rgba(0,0,0,.5)';X.lineWidth=1;X.beginPath();for(const k of[3,6]){X.moveTo(-32,-54-k);X.lineTo(-22,-59-k);X.moveTo(-8,-64-k);X.lineTo(0,-68-k);X.lineTo(8,-64-k);X.moveTo(20,-60-k);X.lineTo(32,-54-k)}X.stroke();
      X.beginPath();X.moveTo(-33,-53);X.lineTo(0,-68.5);X.lineTo(33,-53);X.strokeStyle=OUT;X.lineWidth=5.4;X.lineJoin='round';X.stroke();X.strokeStyle='#5a4030';X.lineWidth=3.2;X.stroke();
      X.strokeStyle='rgba(255,90,70,.45)';X.lineWidth=1;X.beginPath();X.moveTo(-30,-55.6);X.lineTo(-1,-69.4);X.moveTo(1,-69.4);X.lineTo(30,-55.6);X.stroke();
      tD_drips(X,[[-24,-56,4],[19,-58,5],[28,-54,3]],0);
      X.beginPath();X.moveTo(-31,-54);X.lineTo(-25,-57);X.quadraticCurveTo(-24,-48,-26,-40);X.lineTo(-28,-43);X.lineTo(-29,-39);X.quadraticCurveTo(-31,-47,-31,-54);X.closePath();fs(X,RAG,OUT,1.2);
      tD_skulls(X,[[0,-74,.5]]);
      /* the crow on the right eave */X.beginPath();X.moveTo(25,-58);X.quadraticCurveTo(28,-66,33,-63);X.lineTo(35,-66);X.lineTo(38.5,-64.5);X.lineTo(35.5,-62.5);X.quadraticCurveTo(35,-58,30,-57);X.lineTo(24,-55);X.closePath();fs(X,'#1c1820',OUT,1.2);
      X.fillStyle='#ff3b2f';ell(X,35.6,-64.6,.8,.8);X.fill()})}
  else if(l===2){/* still: columns of vertebrae and an arch of ribs, a horned skull on top; live: the blood climbs to the heart */
    tw_still(c,'ribs',X=>{
      X.beginPath();for(const s of[-1,1])for(let y=-12;y>-64;y-=5.6){X.moveTo(s*27+5.2,y);X.ellipse(s*27,y,5.2,2.9,0,0,TAU)}fs(X,BONE,OUT,1.2);
      X.strokeStyle=BONE2;X.lineWidth=1.2;X.beginPath();for(const s of[-1,1])for(let y=-12;y>-64;y-=5.6){X.moveTo(s*27-3,y+1.3);X.lineTo(s*27+4,y+1.3)}X.stroke();
      X.beginPath();for(const s of[-1,1]){X.moveTo(s*27,-64);X.quadraticCurveTo(s*31,-90,s*3,-89);X.moveTo(s*25,-60);X.quadraticCurveTo(s*25,-81,s*7,-82);X.moveTo(s*28,-52);X.quadraticCurveTo(s*38,-60,s*36,-72)}
      X.lineCap='round';X.strokeStyle=OUT;X.lineWidth=6;X.stroke();X.strokeStyle=BONE;X.lineWidth=3.8;X.stroke();
      X.beginPath();for(const s of[-1,1]){X.moveTo(s*6,-93);X.quadraticCurveTo(s*14,-98,s*13,-106)}X.strokeStyle=OUT;X.lineWidth=4.4;X.stroke();X.strokeStyle=BONE2;X.lineWidth=2.4;X.stroke();
      tD_skulls(X,[[0,-90,.62]]);X.fillStyle='#ff3b2f';X.beginPath();X.moveTo(-1,-91);X.ellipse(-2.2,-91,1.2,1.3,0,0,TAU);X.moveTo(3.4,-91);X.ellipse(2.2,-91,1.2,1.3,0,0,TAU);X.fill()});
    c.lineCap='round';c.beginPath();for(const ph of[0,Math.PI]){for(let i=0;i<=14;i++){const u=i/14,y=yt-1+(cy+10-yt)*u,x=Math.sin(u*7+t*4+ph)*(5-u*2.5);i?c.lineTo(x,y):c.moveTo(x,y)}}
    c.strokeStyle='rgba(60,0,8,.8)';c.lineWidth=4;c.stroke();c.strokeStyle='#c4232a';c.lineWidth=2;c.stroke()}
  else if(W){/* still: tusks of bone, rimed with frost */
    tw_still(c,'tusks',X=>tD_tusks(X,[[-11,-33,-15,-102,7.5,-14],[11,-33,16,-98,7.5,14]],true))}
  else{/* still: two bone arms out of the basin and the black disc; live: the pale corona; still: the broken rays, the ring, the fingers on it */
    tw_still(c,'arms',X=>{
      X.beginPath();for(const s of[-1,1]){X.moveTo(s*9,yt+1);X.lineTo(s*25,-46);X.lineTo(s*23,-64)}X.lineCap='round';X.lineJoin='round';X.strokeStyle=OUT;X.lineWidth=6;X.stroke();X.strokeStyle=BONE;X.lineWidth=3.6;X.stroke();
      X.beginPath();for(const s of[-1,1]){X.moveTo(s*25+2.6,-46);X.arc(s*25,-46,2.6,0,TAU)}fs(X,BONE,OUT,1.1);
      X.fillStyle='rgba(20,14,20,.82)';ell(X,0,-70,20.5,20.5);X.fill()});
    c.strokeStyle=`rgba(255,222,150,${.45+.15*Math.sin(t*3.1)})`;c.lineWidth=1.8;ell(c,0,-70,19,19);c.stroke();
    tw_still(c,'sun',X=>{
      X.beginPath();for(let i=0;i<12;i++){if(i===2||i===7)continue;const a=i*TAU/12-.05,r1=i===4||i===10?29:i%2?31:37,bent=i===8?.25:0,co=Math.cos(a),si=Math.sin(a),ce=Math.cos(a+bent),se=Math.sin(a+bent);X.moveTo(co*25.5-si*3,-70+si*25.5+co*3);X.lineTo(ce*r1,-70+se*r1);X.lineTo(co*25.5+si*3,-70+si*25.5-co*3);X.closePath()}fs(X,'#3a333d',OUT,1.2);X.strokeStyle='rgba(240,205,130,.55)';X.lineWidth=1;X.stroke();
      X.beginPath();X.arc(0,-70,25.5,-.35,Math.PI*1.72);X.arc(0,-70,20.5,Math.PI*1.72,-.35,true);X.closePath();fs(X,'#2d2832',OUT,1.6);
      X.strokeStyle='#8a6a3a';X.lineWidth=1.2;X.beginPath();X.arc(0,-70,23,Math.PI*1.05,Math.PI*1.5);X.moveTo(-23,-62);X.lineTo(-19,-60);X.stroke();
      X.beginPath();for(const s of[-1,1])for(const d of[-3,0,3]){X.moveTo(s*23,-64+d*.4);X.quadraticCurveTo(s*(20.5-d*.2),-69+d,s*(18.5),-66+d)}X.strokeStyle=OUT;X.lineWidth=2.8;X.stroke();X.strokeStyle=BONE;X.lineWidth=1.4;X.stroke()})}
  /* ---- live: the heart (or the last flame) ---- */
  if(!B){c.beginPath();for(const s of[-1,1]){c.moveTo(s*2,cy+8);c.bezierCurveTo(s*6+Math.sin(t*2+s)*3,cy+18,s*-3,yt-8,s*4,yt+1)}c.lineCap='round';c.strokeStyle=OUT;c.lineWidth=3.6;c.stroke();c.strokeStyle='#7a0e12';c.lineWidth=1.9;c.stroke()}
  if(l===2){for(let i=0;i<2;i++){const a=t*1.3+i*Math.PI,sn=Math.sin(a);if(sn<0)tD_eye(c,Math.cos(a)*21,cy+sn*6,t+i)}}
  if(W){c.save();c.strokeStyle='rgba(200,235,255,.8)';c.lineWidth=2;c.setLineDash([3,7]);c.lineDashOffset=-t*14;c.beginPath();c.ellipse(0,cy,31,8.5,0,Math.PI,TAU);c.stroke();c.restore()}
  if(B){/* a dying pale-gold flame */const fl=.78+.22*Math.sin(t*9)*Math.sin(t*3.3)-.12*Math.max(0,Math.sin(t*.9)),lean=Math.sin(t*2.3)*2;
    glow(c,0,cy,30*fl*(1+fire*.4),'255,225,150',.4+fire*.4);
    c.fillStyle='rgba(245,225,150,.85)';c.beginPath();c.moveTo(-6*fl,cy+6);c.quadraticCurveTo(-8*fl,cy-3,lean,cy-20*fl-fire*5);c.quadraticCurveTo(8*fl,cy-3,6*fl,cy+6);c.quadraticCurveTo(0,cy+10,-6*fl,cy+6);c.closePath();c.fill();
    c.fillStyle='#fffbe8';c.beginPath();c.moveTo(-3*fl,cy+5);c.quadraticCurveTo(-3.5*fl,cy-1,lean*.6,cy-8*fl);c.quadraticCurveTo(3.5*fl,cy-1,3*fl,cy+5);c.quadraticCurveTo(0,cy+7,-3*fl,cy+5);c.closePath();c.fill();
    c.strokeStyle='rgba(150,140,150,.45)';c.lineWidth=1.4;c.beginPath();c.moveTo(lean,cy-18);c.bezierCurveTo(lean+5,cy-24,lean-4,cy-30,lean+2+Math.sin(t*1.5)*3,cy-38);c.stroke();
    /* moths */c.fillStyle='rgba(225,215,190,.9)';c.beginPath();for(let i=0;i<3;i++){const a=t*(1.6+i*.3)+i*2.1,x=Math.cos(a)*(13+i*3),y=cy+Math.sin(a*1.3)*8-2,f=Math.abs(Math.sin(t*22+i))*2.6+.6;c.moveTo(x,y);c.lineTo(x-3.2,y-f);c.lineTo(x-1.4,y+1.2);c.closePath();c.moveTo(x,y);c.lineTo(x+3.2,y-f);c.lineTo(x+1.4,y+1.2);c.closePath()}c.fill()}
  else{glow(c,0,cy,(W?30:[0,24,28][l])*(1+beat*.25+fire*.35),'255,40,40',.45+beat*.3+fire*.35);
    const hs=W?.86*(1+beat*.06+fire*.07):[0,.8,.95,1.05][l]*(1+beat*.13+fire*.18);tD_heart(c,0,cy,hs,-.15,W?tD_V.ICED:tD_V.HEART);
    if(W){/* the ice it is frozen in */const w=16,h=27,yu=cy-h*.45,yl=cy+h*.35;poly(c,[0,cy-h,w,yu,w*.85,yl,0,cy+h,-w*.85,yl,-w,yu]);c.fillStyle='rgba(175,220,255,.1)';c.fill();c.strokeStyle='rgba(225,245,255,.95)';c.lineWidth=1.6;c.lineJoin='round';c.stroke();
      c.fillStyle='rgba(235,250,255,.22)';poly(c,[0,cy-h,-w,yu,-w*.85,yl,-w*.55,yl,-w*.6,yu]);c.fill();c.strokeStyle='rgba(225,245,255,.6)';c.lineWidth=.9;c.beginPath();c.moveTo(0,cy-h);c.lineTo(3,yu);c.lineTo(2.5,yl);c.lineTo(0,cy+h);c.moveTo(-w,yu);c.lineTo(w,yu);c.stroke();glow(c,0,cy,26,'170,220,255',.16)}
    else tD_drips(c,[[1,cy+14*hs,3+beat*4]],t)}
  if(fire>.02){c.fillStyle=`rgba(${B?'255,240,190':'255,90,80'},${fire*.8})`;tD_star4(c,0,cy,(B?26:24)*(.6+fire*.7),1.5);c.fill()}
  if(l===2){for(let i=0;i<2;i++){const a=t*1.3+i*Math.PI,sn=Math.sin(a);if(sn>=0)tD_eye(c,Math.cos(a)*21,cy+sn*6,t+i)}}
  if(W){c.save();c.strokeStyle='rgba(200,235,255,.8)';c.lineWidth=2;c.setLineDash([3,7]);c.lineDashOffset=-t*14;c.beginPath();c.ellipse(0,cy,31,8.5,0,0,Math.PI);c.stroke();c.restore();
    /* still: the side tusks in front; live: frost in the air */
    tw_still(c,'front',X=>tD_tusks(X,[[-25,-27,-37,-64,7,-6],[26,-27,37,-61,6.5,6]],false));
    c.strokeStyle='rgba(220,240,255,.9)';c.lineWidth=1;c.beginPath();for(let i=0;i<6;i++){const u=(t*.18+i/6)%1,x=Math.sin(i*2.7+t*.8)*30,y=-102+u*94,r=1.4;c.moveTo(x-r,y);c.lineTo(x+r,y);c.moveTo(x,y-r);c.lineTo(x,y+r)}c.stroke()}
  if(B){/* still: candles on the lip; live: their guttering flames */const CD=[[-18,-21,7],[19,-22,5],[-24,-30,5]];
    tw_still(c,'candles',X=>{X.beginPath();for(const q of CD)X.rect(q[0]-2,q[1]-q[2],4,q[2]);fs(X,'#e8dfc2',OUT,1.1)});
    c.fillStyle='#ffe9a0';c.beginPath();for(const q of CD){const x=q[0],y=q[1]-q[2],f=1+.3*Math.sin(t*11+x);c.moveTo(x-1.3,y-.5);c.quadraticCurveTo(x,y-5*f,x+1.3,y-.5);c.closePath()}c.fill()}
  tD_motes(c,l>=3?5:4,yt,cy+6,R*.5,t,B?'rgba(255,230,160,.8)':W?'rgba(220,240,255,.8)':'rgba(255,90,70,.85)',1.4);
  c.restore()};
/* an eyeball that watches about (dead Tidewell) */
function tD_eye(c,x,y,t){const lx=Math.cos(t*.9)*1.4;ell(c,x,y,4.4,4.4);fs(c,'#f3ecd9',OUT,1.2);c.fillStyle='#b3151a';ell(c,x+lx,y+.6,2.3,2.3);c.fill();c.fillStyle='#120a0e';ell(c,x+lx,y+.6,1,1);c.fill()}
/* bone tusks, frost on their lit edge (the back pair also carries a shade line) */
function tD_tusks(c,L,shade){c.beginPath();for(const q of L){const x0=q[0],y0=q[1],x1=q[2],y1=q[3],w=q[4],bx=q[5];c.moveTo(x0-w/2,y0);c.quadraticCurveTo(x0-w/2+bx,(y0+y1)/2,x1,y1);c.quadraticCurveTo(x0+w/2+bx*.8,(y0+y1)/2,x0+w/2,y0);c.closePath()}fs(c,BONE,OUT,1.5);
  c.strokeStyle='rgba(210,238,255,.9)';c.lineWidth=1.6;c.beginPath();for(const q of L){c.moveTo(q[0]-q[4]/2+q[5]*.45,(q[1]+q[3])/2);c.quadraticCurveTo(q[0]-q[4]/2+q[5]*.75,(q[1]*.3+q[3]*.7),q[2],q[3]+1)}c.stroke();
  if(shade){c.strokeStyle=BONE2;c.lineWidth=1.3;c.beginPath();for(const q of L){c.moveTo(q[0]+q[4]*.3,q[1]-2);c.quadraticCurveTo(q[0]+q[4]*.3+q[5]*.8,(q[1]+q[3])/2,q[2]+1,q[3]+6)}c.stroke()}}

/* ---------- the Tithe barn (farm): barn, hall, Counting house, Treasury; Bone tithe, Blood vault ---------- */
/* TOWER_ART.farm and DTOWER_ART.farm. Origin = the centre of the foot, y up is negative; light from the upper left, the right side in shade.
   Seen three-quarters: the front gable and the right side wall going back (V). L1 Tithe barn, L2 Tithe hall, L3a Counting house, L3b Treasury;
   dead: Bone tithe, Bone hall, Reckoning house, Blood vault. st.fire (1 as it pays, falling over .7 s): doors swing open and coins leap out,
   the sack goes up, the bell rings, the balance tips, the vault door opens and the guard lifts his halberd.
   What never moves is drawn in tw_still runs; doors, coins, sack, bell, vane, hen, glints, balance, fire, banners and guard stay live.
   No top-level constants: the part may be loaded over a build that already defines this art. */
function tE_pts(c,p){c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath()}
function tE_polys(c,L,fill,stroke,lw){c.beginPath();for(const p of L)tE_pts(c,p);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw||1.5;c.lineJoin='round';c.stroke()}}
function tE_ells(c,L,fill,stroke,lw){c.beginPath();for(const e of L){c.moveTo(e[0]+e[2],e[1]);c.ellipse(e[0],e[1],e[2],e[3]||e[2],0,0,TAU)}if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw||1.2;c.stroke()}}
function tE_segs(c,s,col,lw){c.beginPath();for(let i=0;i<s.length;i+=4){c.moveTo(s[i],s[i+1]);c.lineTo(s[i+2],s[i+3])}c.strokeStyle=col;c.lineWidth=lw;c.lineCap='round';c.stroke()}
function tE_beams(c,s,col,w){tE_segs(c,s,OUT,w+2.4);tE_segs(c,s,col,w)}
function tE_shade(c,p,col){c.beginPath();tE_pts(c,p);c.fillStyle=col;c.fill()}
function tE_stars(c,L,col){c.beginPath();for(const s of L){const x=s[0],y=s[1],r=s[2];if(r<=.3)continue;c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r,y);c.quadraticCurveTo(x,y,x,y+r);c.quadraticCurveTo(x,y,x-r,y);c.quadraticCurveTo(x,y,x,y-r);c.closePath()}c.fillStyle=col;c.fill()}
/* skulls, any number, in three calls: [x,y,scale] */
function tE_skulls(c,L,col){c.beginPath();for(const k of L){const x=k[0],y=k[1],s=k[2];c.moveTo(x+Math.cos(Math.PI*.85)*9*s,y-2*s+Math.sin(Math.PI*.85)*9*s);c.arc(x,y-2*s,9*s,Math.PI*.85,Math.PI*.15);c.lineTo(x+5*s,y+8*s);c.lineTo(x-5*s,y+8*s);c.closePath()}fs(c,col||BONE,OUT,1.3);
  c.beginPath();for(const k of L){const x=k[0],y=k[1],s=k[2];for(const e of[-3.6,3.6]){c.moveTo(x+e*s+2.6*s,y-1.5*s);c.ellipse(x+e*s,y-1.5*s,2.6*s,3*s,0,0,TAU)}c.moveTo(x,y+2*s);c.lineTo(x-1.4*s,y+5*s);c.lineTo(x+1.4*s,y+5*s);c.closePath()}c.fillStyle='#1b0b0e';c.fill()}
/* a sack standing on (x,y): w wide, h tall, k leans the neck */
function tE_sackP(c,x,y,w,h,k){c.moveTo(x-w*.5,y);c.quadraticCurveTo(x-w*.68+k,y-h*.55,x-w*.24+k,y-h*.82);c.lineTo(x-w*.36+k*1.2,y-h);c.lineTo(x-w*.06+k*1.2,y-h*.9);c.lineTo(x+w*.14+k*1.2,y-h*1.04);c.lineTo(x+w*.22+k,y-h*.84);
  c.quadraticCurveTo(x+w*.68+k,y-h*.55,x+w*.5,y);c.quadraticCurveTo(x,y+h*.12,x-w*.5,y);c.closePath()}
function tE_sacks(c,L,col,sh,tie){c.beginPath();for(const s of L)tE_sackP(c,s[0],s[1],s[2],s[3],s[4]||0);fs(c,col,OUT,1.4);
  c.beginPath();for(const s of L){const x=s[0],y=s[1],w=s[2],h=s[3],k=s[4]||0;c.moveTo(x+w*.1+k,y-h*.8);c.quadraticCurveTo(x+w*.36+k,y-h*.42,x+w*.14,y+h*.07);c.quadraticCurveTo(x+w*.36,y+h*.06,x+w*.5,y);c.quadraticCurveTo(x+w*.68+k,y-h*.55,x+w*.22+k,y-h*.84);c.closePath()}c.fillStyle=sh;c.fill();
  const tl=[];for(const s of L){const x=s[0],y=s[1],w=s[2],h=s[3],k=s[4]||0;tl.push(x-w*.27+k,y-h*.79,x+w*.25+k,y-h*.81)}tE_segs(c,tl,tie,1.6)}
/* coins leaping out of (x,y) as it pays: f is st.fire */
function tE_burst(c,x,y,f,n,t,spread,col){if(f<=.02)return;const u=.3+.7*(1-f);c.save();c.globalAlpha=Math.min(1,f*3);c.beginPath();
  for(let i=0;i<n;i++){const r1=((i*53+7)%23)/23,r2=((i*31+11)%19)/19,a=(i/(n-1)-.5)*spread+(r1-.5)*.4,px=x+Math.sin(a)*(26+r1*22)*u,py=y-(22+r2*20)*4*u*(1-u)*1.15-6*u,ry=.7+2.3*Math.abs(Math.cos(t*11+i*1.9));c.moveTo(px+2.9,py);c.ellipse(px,py,2.9,ry,0,0,TAU)}
  fs(c,col||'#f4c542',OUT,1.1);c.restore()}
/* a still part (tw_still), drawn with the round caps and joins the art was made with */
function tE_still(c,id,fn){tw_still(c,id,x=>{x.lineCap='round';x.lineJoin='round';fn(x)})}
/* still pieces queue up (RQ.s) and go out as one picture (RQ.f(id)) before each live part; what each id holds depends only on level, form and world.
   Pieces that are still only while nothing is paid (shut doors, a chest at rest, a guard at ease) join ids ending in 'i'; while paying the run goes out
   under an id ending in 'p' and those pieces are drawn live */
function tE_runs(c){const Q=[];return{s(fn){Q.push(fn)},f(id){if(!Q.length)return;const L=Q.splice(0,Q.length);tE_still(c,id,x=>{for(const g of L){x.save();g(x);x.restore()}})}}}
/* a small chest, lid thrown back on a heap of gold (a little coffin in the dark); up lifts the lid as it pays. Still while not paying, glint live */
function tE_chestBody(c,x,y,s,up,D){c.save();c.translate(x,y);c.scale(s,s);
  poly(c,D?[-8,-9,8,-9,6,-16-up*3,-6,-16-up*3]:[-8,-9,8,-9,7,-15-up*3,-7,-15-up*3]);fs(c,D?'#1c1418':'#6b4526',OUT,1.3);
  c.beginPath();c.moveTo(-7.5,-8.5);c.quadraticCurveTo(-4,-14-up*2,1,-13-up*2);c.quadraticCurveTo(5,-13,7.5,-8.5);c.closePath();fs(c,'#f4c542',OUT,1.1);
  c.strokeStyle='#7a5207';c.lineWidth=.8;c.beginPath();c.moveTo(-1.4,-10.5);c.arc(-3,-10.5,1.6,0,TAU);c.moveTo(4.6,-10);c.arc(3,-10,1.6,0,TAU);c.stroke();
  if(D)poly(c,[-8.5,-9,8.5,-9,7,0,-7,0]);else rr(c,-8.5,-9,17,9.5,1.5);fs(c,D?'#2a1f19':'#a8713c',OUT,1.4);
  tE_segs(c,[-5,-8.6,-5,0,5,-8.6,5,0],OUT,3);tE_segs(c,[-5,-8.6,-5,0,5,-8.6,5,0],D?BONE2:'#5d6678',1.6);
  if(D){tE_skulls(c,[[0,-4.6,.3]])}else{rr(c,-1.8,-7.5,3.6,3.6,.8);fs(c,'#f4c542',OUT,.9)}c.restore()}
function tE_glint(c,x,y,s,t,up){c.save();c.translate(x,y);c.scale(s,s);tE_stars(c,[[2.5,-13.5,1+1.6*Math.max(0,Math.sin(t*2.3))+up*2]],'#fffbe0');c.restore()}
function tE_chest(c,id,x,y,s,t,f,D){const up=Math.min(1,f*1.7);if(up===0)tE_still(c,id,q=>tE_chestBody(q,x,y,s,0,D));else tE_chestBody(c,x,y,s,up,D);tE_glint(c,x,y,s,t,up)}
/* a hen pecking (a bone-bird in the dark), facing left: legs, body and wing (still unless she hops), then her pecking head (live) */
function tE_birdBody(c,x,y,D,hop,sc){c.save();c.translate(x,y-hop);if(sc)c.scale(sc,sc);const body=D?BONE2:'#f3ecd9';
  tE_segs(c,[-.5,-4,-1,0,2,-4,2.6,0],D?'#8a8f9a':'#e0912f',1.1);
  c.beginPath();c.moveTo(-4.5,-6);c.quadraticCurveTo(-4,-2.2,1,-2.6);c.quadraticCurveTo(5.5,-3,6,-6.5);c.lineTo(8.6,-11);c.lineTo(5,-9.4);c.quadraticCurveTo(1,-9.6,-2.5,-8.6);c.closePath();fs(c,body,OUT,1.1);
  if(D)tE_segs(c,[-1.5,-8.4,-1,-3.6,1,-8.6,1.6,-3.4,3.4,-8.2,3.8,-4],'#2a2228',1);else tE_segs(c,[0,-6.6,4.2,-5.6],'#cfc3a2',1.1);c.restore()}
function tE_birdHead(c,x,y,t,D,hop,sc){c.save();c.translate(x,y-hop);if(sc)c.scale(sc,sc);const pk=Math.pow(Math.max(0,Math.sin(t*2.4)),3),body=D?BONE2:'#f3ecd9';
  c.translate(-3.2,-8);c.rotate(-pk*.9);ell(c,-1.4,-2.2,2.6,2.6);fs(c,body,OUT,1.1);
  if(!D){c.beginPath();c.moveTo(-3.2,-4.2);c.quadraticCurveTo(-2,-6.8,-.4,-4.4);c.closePath();c.fillStyle='#d1483b';c.fill()}
  poly(c,[-3.6,-2.8,-6.4,-1.9,-3.6,-1]);c.fillStyle=D?'#cfc6ad':'#e0912f';c.fill();c.fillStyle=D?'#ff3b2f':OUT;ell(c,-2.1,-2.7,.7,.7);c.fill();c.restore()}
/* ---------- levels 1 and 2: the barn and the hall ----------
   Still: yard, walls, roof, ridge, cupola, front, verge, hatch, hoist, shut doors, lintel or arch, props. Live between them: light in the roof's hole, bell,
   doves, vane, sack, opening doors, seam of light, chest glint, hen, sign, lanterns, drips, coins. */
function tE_barn(c,st,D,L2){const t=st.t,f=st.fire||0,op=Math.min(1,f*1.7),RQ=tE_runs(c);
  const xl=L2?-26:-24,xr=L2?12:10,ye=L2?-36:-24,ya=L2?-58:-44,vx=L2?16:14,vy=L2?-7:-6,th=L2?5:6,sf=L2?-20:0;
  const xa=(xl+xr)/2,half=(xr-xl)/2,k=(ye-ya)/half,yo=ya-th*Math.sqrt(1+k*k),yE=ye+1,dx=(yE-yo)/k,xol=xa-dx,xor=xa+dx,vk=vy/vx;
  const W=D?'#3e2e24':'#b57d47',W2=D?'#2a1f19':'#8c5c30',WS=D?'#2c211b':'#93633a',BM=D?'#cfc6ad':'#6b4526',PL=D?'#5d554a':'#efe2c0',PLS=D?'#433c35':'#cdbd96',ST=D?'#4b4450':'#b8b2a4',STS=D?'#38323d':'#938d80';
  const RF=L2?(D?'#3a2e30':'#b5553e'):(D?'#564c3e':'#d9b45a'),RF2=L2?(D?'#241a1e':'#7e3324'):(D?'#3a3229':'#b0893a'),LG=D?'120,255,120':'255,205,100';
  const P=[xa,yo],R=[xa+vx,yo+vy],E=[xor,yE],B=[xor+vx,yE+vy],H=(u,a)=>[lerp(P[0],E[0],u)+vx*a,lerp(P[1],E[1],u)+vy*a],mx=lerp(P[0],R[0],.55),my=lerp(P[1],R[1],.55);
  const by=L2?-40:-46,dw=L2?9:8,dh=L2?10:18;
  /* still: the yard, the side wall going back, the roof's right slope (and the hole in it, in the dark) */
  RQ.s(c=>{
    c.fillStyle=D?'rgba(105,10,16,.42)':'rgba(150,118,62,.36)';ell(c,0,-2,37,13);c.fill();
    tE_segs(c,[-15,7,-10,6.2,5,8.4,10,7.2,13,9,16,6.4,-33,3,-29,4.2,33,0,30,2],D?'rgba(214,204,176,.55)':'rgba(240,212,120,.95)',1.1);
    if(!L2){poly(c,[xr,0,xr+vx,vy,xr+vx,ye+vy,xr,ye]);fs(c,WS);const s=[];for(let i=1;i<4;i++){const x=xr+vx*i/4,y=vy*i/4;s.push(x,y-1,x,ye+y+1)}tE_segs(c,s,D?'rgba(0,0,0,.5)':'rgba(60,30,8,.4)',1.1);tE_beams(c,[xr+vx,vy,xr+vx,ye+vy+1],BM,2.8)}
    else{poly(c,[xr,0,xr+vx,vy,xr+vx,sf+vy,xr,sf]);fs(c,STS);poly(c,[xr,sf,xr+vx,sf+vy,xr+vx,ye+vy,xr,ye]);fs(c,PLS);
      const s=[];for(const y of[-5,-10,-15])s.push(xr,y,xr+vx,y+vy);for(let r=0;r<4;r++)for(const a of(r%2?[.3,.7]:[.12,.52,.9]))s.push(xr+vx*a,-r*5+vy*a,xr+vx*a,-r*5-5+vy*a);tE_segs(c,s,'rgba(30,25,35,.35)',1);
      const wx=xr+vx*.5,wy=-28+vy*.5;poly(c,[wx-3,wy-4-3*vk,wx+3,wy-4+3*vk,wx+3,wy+4+3*vk,wx-3,wy+4-3*vk]);fs(c,D?'#7fe06a':'#ffd27a',OUT,1.3);
      tE_beams(c,[xr+vx,sf+vy,xr+vx,ye+vy,xr,sf,xr+vx,sf+vy,xr,ye,xr+vx,ye+vy,wx,wy-4,wx,wy+4],BM,2)}
    tE_shade(c,[xr,ye-1,xr+vx,ye+vy-1,xr+vx,ye+vy+6,xr,ye+6],'rgba(20,10,5,.24)');
    c.beginPath();c.moveTo(P[0],P[1]);c.lineTo(R[0],R[1]);c.lineTo(B[0],B[1]);if(!L2){for(let i=1;i<=8;i++){const u=i/8;c.lineTo(lerp(B[0],E[0],u),lerp(B[1],E[1],u)+(i%2?2.6:0))}}else c.lineTo(E[0],E[1]);c.closePath();fs(c,RF);
    {const s=[];if(!L2){for(let i=1;i<7;i++){const u=i/7;s.push(lerp(P[0],R[0],u)+.5,lerp(P[1],R[1],u)+1,lerp(E[0],B[0],u),lerp(E[1],B[1],u)+1)}for(const u of[.36,.7]){const x=lerp(P[0],E[0],u),y=lerp(P[1],E[1],u);s.push(x,y,x+vx,y+vy)}}
      else{const n=7;for(let i=1;i<=n;i++){const u=i/n,x=lerp(P[0],E[0],u),y=lerp(P[1],E[1],u),u0=(i-1)/n;if(i<n)s.push(x,y,x+vx,y+vy);for(let j=0;j<4;j++){const a=(j+.4+(i%2)*.5)/4.6;s.push(lerp(P[0],E[0],u0)+vx*a,lerp(P[1],E[1],u0)+vy*a,x+vx*a,y+vy*a)}}}
      tE_segs(c,s,L2?(D?'rgba(0,0,0,.5)':'rgba(80,25,12,.5)'):(D?'rgba(0,0,0,.45)':'rgba(140,95,25,.6)'),1.1);
      if(!L2){const h=[];for(let i=0;i<9;i++){const u=(i+.5)/9,a=.12+((i*5)%7)/9;h.push(lerp(P[0],E[0],a)+vx*u,lerp(P[1],E[1],a)+vy*u,lerp(P[0],E[0],a+.2)+vx*u,lerp(P[1],E[1],a+.2)+vy*u)}tE_segs(c,h,D?'rgba(200,190,160,.18)':'rgba(255,240,180,.75)',1)}}
    tE_shade(c,[P[0],P[1],R[0],R[1],lerp(R[0],B[0],.18),lerp(R[1],B[1],.18),lerp(P[0],E[0],.18),lerp(P[1],E[1],.18)],D?'rgba(255,255,255,.05)':'rgba(255,245,210,.24)');
    if(D){poly(c,[...H(.3,.38),...H(.38,.62),...H(.56,.74),...H(.74,.56),...H(.66,.3),...H(.47,.22)]);fs(c,'#120a0e',OUT,1.2)}});
  /* live: corpse-light leaking from the hole */
  if(D){RQ.f('a');const g=H(.52,.48);glow(c,g[0],g[1],L2?12:11,'120,255,120',.45+.2*Math.sin(t*3.1))}
  /* still: the rib rafters over the hole, the ridge, the cupola's body (L2) */
  RQ.s(c=>{
    if(D){const s=[];for(const a of[.43,.6]){const p0=H(.28,a),p1=H(.74,a);s.push(p0[0],p0[1],p1[0],p1[1])}tE_beams(c,s,BONE2,1.5)}
    line(c,P[0],P[1]-.5,R[0],R[1]-.5,OUT,5.4);line(c,P[0],P[1]-.5,R[0],R[1]-.5,RF2,3.2);
    if(L2){c.translate(mx,my);rr(c,-5,-10,10,11,1.5);fs(c,D?'#2a1f19':W);rr(c,-3,-8.6,6,7.2,2.6);c.fillStyle='#2b1d16';c.fill()}});
  /* live: the light in the cupola (dark), its bell: it rings as it pays (in the light world drawn after the front, which it does not touch) */
  const bell=()=>{c.save();c.translate(mx,my-8);c.rotate(Math.sin(t*20)*op*.7);c.beginPath();c.moveTo(-2.6,5);c.quadraticCurveTo(-2.6,-.4,0,-.6);c.quadraticCurveTo(2.6,-.4,2.6,5);c.closePath();fs(c,D?BONE2:'#f4c542',OUT,1);c.restore()};
  if(L2&&D){RQ.f('b');glow(c,mx,my-5,10,'120,255,120',.7);bell()}
  /* still: cupola cap and spike (a skull in the dark); the front: planks (L1, rotten in the dark) or stone and plaster (L2);
     the frame (long bones in the dark), the verge, the loft hatch and the hoist */
  RQ.s(c=>{
    if(L2){c.save();c.translate(mx,my);poly(c,[-7.5,-9.5,7.5,-9.5,0,-19]);fs(c,RF);poly(c,[0,-9.5,7.5,-9.5,0,-19]);c.fillStyle='rgba(40,10,10,.25)';c.fill();line(c,0,-19,0,-27,OUT,1.8);if(D)tE_skulls(c,[[0,-28,.38]]);c.restore()}
    if(!L2){poly(c,[xl,0,xr,0,xr,ye,xa,ya,xl,ye]);fs(c,W);const s=[],pv=[];let i=0;for(let x=xl+3.4;x<xr-1;x+=3.4,i++){const top=ye-(x<xa?(x-xl):(xr-x))*k;s.push(x,-.8,x,top+1.2);if(i%3===1){const t2=ye-(x+3.4<xa?(x+3.4-xl):(xr-x-3.4))*k;pv.push([x,0,x+3.4,0,x+3.4,Math.max(t2,top),x,Math.max(t2,top)])}}
      tE_polys(c,pv,D?'rgba(0,0,0,.18)':'rgba(90,50,15,.12)');tE_segs(c,s,D?'rgba(0,0,0,.55)':'rgba(70,35,10,.38)',1);
      tE_segs(c,[-21.5,-8,-21.5,-14,-11.5,-22,-11.5,-30,4,-6,4,-11,-1.5,-27,-1.5,-33,7.5,-17,7.5,-21],D?'rgba(255,255,255,.08)':'rgba(255,230,180,.35)',.9);
      if(D){tE_polys(c,[[-20.6,-2,-17.6,-2,-17.6,-17,-19,-13,-20.6,-19],[3.4,-3,6.2,-3,6.2,-15,4.8,-12,3.4,-16]],'#0e0608');tE_segs(c,[-19.1,-4,-19.1,-12,4.8,-5,4.8,-11],'rgba(120,255,120,.75)',1)}}
    else{poly(c,[xl,0,xr,0,xr,sf,xl,sf]);fs(c,ST);const s=[];for(const y of[-5,-10,-15])s.push(xl+1,y,xr-1,y);for(let r=0;r<4;r++)for(let x=xl+4+(r%2)*4;x<xr-2;x+=8)s.push(x,-r*5,x,-r*5-5);tE_segs(c,s,'rgba(40,35,45,.38)',1);
      tE_segs(c,[xl+1,-4,xr-1,-4,xl+1,-9,xr-1,-9,xl+1,-14,xr-1,-14],D?'rgba(255,255,255,.06)':'rgba(255,255,255,.28)',.8);
      poly(c,[xl,sf,xr,sf,xr,ye,xa,ya,xl,ye]);fs(c,PL);
      if(D){tE_segs(c,[-22,-24,-22,-30,8,-23,8,-27,-11,-40,-11,-44],'rgba(120,10,14,.55)',2.4)}}
    if(!L2){tE_polys(c,[[xl-1,1,xr+1,1,xr+1,-4,xl-1,-4],[xr+1,1,xr+vx+1,vy+1,xr+vx+1,vy-4,xr+1,-4]],ST,OUT,1.3);
      tE_segs(c,[xl+4,1,xl+4,-4,xl+11,1,xl+11,-4,xr-4,1,xr-4,-4,xr+5,1+vk*4,xr+5,-4+vk*4,xr+10,1+vk*9,xr+10,-4+vk*9],'rgba(40,30,40,.45)',1);tE_shade(c,[xr+1,1,xr+vx+1,vy+1,xr+vx+1,vy-4,xr+1,-4],'rgba(30,20,40,.25)')}
    const bs=L2?[xl,sf,xl,ye,xr,sf,xr,ye,-17,sf,-17,ye,3,sf,3,ye,xl,sf,xr,sf,xl,ye,xr,ye,xl+1,sf-1,-17,ye+3,xr-1,sf-1,3,ye+3,xa,ye,xa,ya+3,xa,ya+10,xa-9,ye,xa,ya+10,xa+9,ye]:[xl,0,xl,ye,xr,0,xr,ye,xl,ye,xr,ye];
    tE_beams(c,bs,BM,L2?2.4:2.8);
    if(D)tE_ells(c,L2?[[xl,ye,2.2],[xr,ye,2.2],[xl,sf,2.2],[xr,sf,2.2],[-17,ye,1.8],[3,ye,1.8]]:[[xl,ye,2.4],[xr,ye,2.4]],BONE,OUT,1);
    tE_shade(c,[xl,ye,xa,ya,xr,ye,xr,ye+3.4,xa,ya+4,xl,ye+3.4],'rgba(30,15,5,.22)');
    poly(c,[xol,yE,xa,yo,xor,yE,xr,ye,xa,ya,xl,ye]);fs(c,L2?W2:RF);tE_shade(c,[xa,yo,xor,yE,xr,ye,xa,ya],'rgba(70,40,10,.16)');
    {const s=[];if(!L2){for(let i=1;i<6;i++){const u=i/6;s.push(lerp(xa,xol,u),lerp(yo,yE,u),lerp(xa,xl,u),lerp(ya,ye,u),lerp(xa,xor,u),lerp(yo,yE,u),lerp(xa,xr,u),lerp(ya,ye,u))}tE_segs(c,s,D?'rgba(0,0,0,.4)':'rgba(140,95,25,.6)',1.1)}
      else tE_segs(c,[xol+2.5,yE-1.6,xa,yo+1.8,xa,yo+1.8,xor-2.5,yE-1.6],D?'rgba(255,255,255,.08)':'rgba(255,220,170,.4)',1)}
    const hy=L2?-22:-28,hh=L2?11:9,hw=L2?12:10;rr(c,xa-hw/2,hy-hh,hw,hh,1);fs(c,D?'#0e0608':'#3a2a20',OUT,1.4);
    poly(c,[xa+hw/2,hy-hh,xa+hw/2+3.6,hy-hh+1.4,xa+hw/2+3.6,hy+1.4,xa+hw/2,hy]);fs(c,W2,OUT,1.1);
    poly(c,[xa-2.6,by-2.6,xa+2.6,by-2.6,xa+1.4,by-5.4,xa-3.8,by-5.4]);fs(c,W,OUT,1.1);rr(c,xa-2.6,by-2.6,5.2,5.2,1);fs(c,W2,OUT,1.2);ell(c,xa,by+5,2.3,2.3);fs(c,D?BONE2:'#8d97a8',OUT,1.1)});
  /* the doors: shut they are still, with a live seam of light; as it pays they swing open on a heap of the tithe and its light */
  const doors=(c,op)=>{const a=op*1.25,L=[],br=[];for(const s of[-1,1]){const xh=xa+s*dw,xf=xh-s*dw*Math.cos(a),dd=dw*Math.sin(a)*.45;L.push([xh,0,xh,-dh,xf,-dh+dd,xf,dd]);br.push(xh,-dh*.2,xf,-dh*.2+dd,xh,-dh*.8,xf,-dh*.8+dd,xh,-dh*.25,xf,-dh*.75+dd)}
    tE_polys(c,[L[0]],D?'#3a2a20':'#a8743f',OUT,1.4);tE_polys(c,[L[1]],D?'#2a1e17':'#8a5c32',OUT,1.4);tE_segs(c,br,D?'#1a120e':'#5b3a22',1.5)};
  if(op===0)RQ.s(c=>{doors(c,0);line(c,xa,-dh+1,xa,-1,D?'#8dff7a':'#ffd76a',1.3);if(D&&!L2)glow(c,xa,-dh*.5,12,LG,.5)});
  RQ.f(op===0?'ci':'cp');
  if(op===0){if(D&&L2)glow(c,xa,-dh*.5,12,LG,.5)}
  else{c.beginPath();c.rect(xa-dw,-dh,2*dw,dh);c.fillStyle=D?'#0e0608':'#2a1a12';c.fill();glow(c,xa,-dh*.4,11+op*8,LG,.7*op);
    c.beginPath();c.moveTo(xa-dw+1,0);c.quadraticCurveTo(xa-dw*.4,-dh*.6,xa+1,-dh*.5);c.quadraticCurveTo(xa+dw*.6,-dh*.42,xa+dw-1,0);c.closePath();fs(c,'#f4c542',OUT,1.1);doors(c,op)}
  /* live: the bell (light world), doves wheeling round the cupola, the gilt vane turning */
  if(L2&&!D){bell();c.save();c.translate(mx,my);const s=[];for(let i=0;i<2;i++){const g=t*1.1+i*2.6,x=Math.cos(g)*15,y=-24+Math.sin(g)*4-i*3,w=Math.sin(t*9+i)*1.6;s.push(x-3,y-1-w,x,y,x,y,x+3,y-1-w)}tE_segs(c,s,'#f7f3e8',1.3);
    const cw=Math.cos(t*.45);line(c,-6*cw,-25,6*cw,-25,'#c99a32',1.6);poly(c,[6*cw,-25,3*cw,-27.4,3*cw,-22.6]);fs(c,'#f4c542',OUT,.8);ell(c,0,-27.5,1.6,1.6);fs(c,'#f4c542',OUT,.8);c.restore()}
  /* live: the sack on its rope (a shroud in the dark): it sways, and goes up as it pays */
  {const sy=(L2?-21:-22)-op*6,rt=by+7.2,sh=D?13:9.5;c.save();c.translate(xa,rt);c.rotate(Math.sin(t*1.6)*.05);line(c,0,0,0,sy-rt-sh+1,D?'#8a6a50':'#d9c48a',1.2);
    tE_sacks(c,[[0,sy-rt,D?7:9,sh,0]],D?'#9a917e':'#d8c49a',D?'rgba(40,10,10,.35)':'rgba(90,60,20,.25)',D?'#5a4030':'#a8823f');if(D){tE_segs(c,[-1.6,sy-rt-4,1.2,sy-rt-2,-1.4,sy-rt-7.6,1.6,sy-rt-6.6],'rgba(150,15,20,.85)',1.6);drip(c,1,sy-rt+1,3+Math.sin(t*2)*1.5,1.2)}c.restore()}
  /* still: arch (L2) or lintel (L1) over the doors, then windows, sign bracket, barrel (L2), the tithe at its foot (L1) */
  RQ.s(c=>{
    if(L2){c.beginPath();c.arc(xa,-dh,dw+1.6,Math.PI,0);c.strokeStyle=OUT;c.lineWidth=5.6;c.stroke();c.strokeStyle=D?'#5d5866':'#d9d3c4';c.lineWidth=3.2;c.stroke();
      c.beginPath();c.arc(xa,-dh,dw,Math.PI,0);c.closePath();fs(c,W2,OUT,1.2);ell(c,xa,-dh-4,2.8,2.8);fs(c,D?MEAT2:'#f4c542',OUT,1);
      tE_polys(c,[[-23.5,-15,-18.5,-15,-18.5,-8,-23.5,-8],[4.5,-15,9.5,-15,9.5,-8,4.5,-8]],D?'#7fe06a':'#ffd27a',OUT,1.3);tE_segs(c,[-21,-15,-21,-8,7,-15,7,-8,-23.5,-11.5,-18.5,-11.5,4.5,-11.5,9.5,-11.5],OUT,1);
      tE_beams(c,[xl,-31,xl-8,-31],W2,1.8);
      rr(c,-34,-13,10,13,3);fs(c,W);tE_segs(c,[-33.6,-10,-24.4,-10,-33.6,-3,-24.4,-3],OUT,1.8);ell(c,-29,-13,5,1.7);fs(c,D?MEAT:W2,OUT,1.1);tE_shade(c,[-28,-12,-24,-12,-24,-1,-28,-1],'rgba(40,20,5,.22)')}
    else{line(c,xa-dw-2,-dh-1.4,xa+dw+2,-dh-1.4,OUT,4.4);line(c,xa-dw-2,-dh-1.4,xa+dw+2,-dh-1.4,W2,2.4);if(D)tE_skulls(c,[[xa,-dh-6,.42]]);
      if(D){tE_beams(c,[-33,1,-22,-3,-30,-6,-20,2],BONE,1.8);tE_skulls(c,[[-29,-5,.5],[-21.5,-6,.46],[-25.5,-11,.46]]);tE_skulls(c,[[-27.5,1,.56],[-19.5,2,.46]]);
        c.save();c.translate(7,0);c.rotate(.12);line(c,0,1,0,-26,OUT,3.2);line(c,0,1,0,-26,'#5a4a3c',1.6);c.beginPath();c.moveTo(0,-26);c.quadraticCurveTo(-10,-30,-16,-22);c.quadraticCurveTo(-9,-26,-1,-23);c.closePath();fs(c,'#8a8f9a',OUT,1.1);c.restore()}
      else{tE_sacks(c,[[-29,-1,10,11,0],[-21,-2,9,10,.5]],'#d8c49a','rgba(110,75,30,.28)','#a8823f');tE_sacks(c,[[-25.5,4,11,12,-.5]],'#e3d2a8','rgba(110,75,30,.28)','#a8823f');
        tE_segs(c,[5.2,0,4,-15,6,0,6.4,-16,7,0,8.6,-15,6.2,-4,2.2,-17,6.2,-4,10,-16.5],'#c9a24a',1.1);tE_ells(c,[[4,-16.5,1.3,2.6],[6.4,-17.6,1.3,2.6],[8.6,-16.5,1.3,2.6],[2.2,-18.5,1.2,2.4],[10,-18,1.2,2.4]],'#e9c860',OUT,.8);line(c,4.6,-6,8,-6,'#8c5c30',2)}
      tE_ells(c,[[-15,4.6,1,.7],[-13,6.2,1,.7],[-17.5,7,1,.7],[-11,4,1,.7],[22,8,1,.7],[24.5,6.6,1,.7]],D?'#9a1418':'#e9c860');
      tE_beams(c,[xl,-22,xl-8,-22],W2,1.8)}});
  if(L2){/* live: blood down the barrel (dark); still: sacks (skulls) and hand-cart (death-cart); live: swinging sign, lantern (dark) */
    if(D){RQ.f('d');drip(c,-26,-12,5+Math.sin(t*1.7)*1.5,1.3)}
    RQ.s(c=>{
      if(D)tE_skulls(c,[[-25,0,.55],[-17.5,2,.46]]);else tE_sacks(c,[[-25.5,4,10,11,.3],[-18.5,5,8,8,-.2]],'#e3d2a8','rgba(110,75,30,.28)','#a8823f');
      c.translate(24,0);tE_beams(c,[-11,-11,-21,-2],W2,1.8);rr(c,-11,-15,21,6,1.5);fs(c,W);tE_segs(c,[-10,-12,9,-12],'rgba(60,30,8,.45)',1);
      if(D){rr(c,-9,-21,17,7,3.5);fs(c,'#9a917e');tE_segs(c,[-5,-21,-5,-14,1,-21,1,-14,5,-21,5,-14],'#5a4030',1.2);tE_segs(c,[-2,-18,3,-17],'rgba(150,15,20,.8)',2);tE_skulls(c,[[-4,-23,.42],[4.5,-22,.38]]);drip(c,8,-10,4,1.1)}
      else tE_sacks(c,[[-6,-14,8,9,-.3],[1.5,-15,9,10,0],[7.5,-14,7,8,.4]],'#d8c49a','rgba(110,75,30,.28)','#a8823f');
      ell(c,0,-5,6.5,6.5);fs(c,D?'#2a1f19':'#6b4526',OUT,1.6);const sa=[];for(let i=0;i<3;i++){const g=i*Math.PI/3+.3;sa.push(Math.cos(g)*5,-5+Math.sin(g)*5,-Math.cos(g)*5,-5-Math.sin(g)*5)}tE_segs(c,sa,D?BONE2:'#b57d47',1.4);ell(c,0,-5,1.8,1.8);fs(c,D?BONE:'#8d97a8',OUT,.9)});
    RQ.f('e');c.save();c.translate(xl-6,-31);c.rotate(Math.sin(t*1.5)*.08);tE_segs(c,[-3,0,-3,2.6,3,0,3,2.6],OUT,1);
    if(D){tE_skulls(c,[[0,6,.5]])}else{rr(c,-5,2.4,10,9,1.5);fs(c,W2,OUT,1.3);ell(c,0,6.9,3,3);fs(c,'#f4c542','#7a5207',1.1)}c.restore();
    if(D){c.save();c.translate(xr+2,-30);c.rotate(Math.sin(t*1.7)*.1);line(c,0,0,0,4,OUT,1.2);glow(c,0,8,13,'120,255,120',.7);rr(c,-2.4,4,4.8,6,1.4);fs(c,'#1c1820',OUT,1);c.fillStyle='#b8ff9a';ell(c,0,7,1.1,1.8);c.fill();c.restore()}}
  else{/* live: the chest's lid as it pays and its glint, the hen (a bone-bird), the coin sign swinging (a green lantern in the dark) */
    if(op===0)RQ.s(c=>{tE_chestBody(c,15.5,3.5,1.06,0,D);tE_birdBody(c,28,7,D,0,.88)});RQ.f(op===0?'di':'dp');if(op>0){tE_chestBody(c,15.5,3.5,1.06,op,D);tE_birdBody(c,28,7,D,op*3,.88)}
    tE_glint(c,15.5,3.5,1.06,t,op);tE_birdHead(c,28,7,t,D,op*3,.88);
    c.save();c.translate(xl-6,-22);c.rotate(Math.sin(t*1.5)*.08);
    if(D){line(c,0,0,0,3,OUT,1.2);glow(c,0,8,13,'120,255,120',.6+.15*Math.sin(t*5.3));rr(c,-2.6,3,5.2,7,1.6);fs(c,'#1c1820',OUT,1.1);c.fillStyle='#b8ff9a';ell(c,0,6.6,1.2,2);c.fill()}
    else{tE_segs(c,[-3,0,-3,2.6,3,0,3,2.6],OUT,1);rr(c,-5,2.4,10,8.6,1.5);fs(c,W2,OUT,1.3);ell(c,0,6.7,2.9,2.9);fs(c,'#f4c542','#7a5207',1.1)}c.restore()}
  RQ.f('z');tE_burst(c,xa,-dh*.5,f,7,t,1.5,'#f4c542')}

/* ---------- L3a: the Counting house (the Reckoning house) ----------
   Still: house, coin, windows, clerk's body and head, counter, awning, steps, money bags. Live: the roving red eye, coin flash, window light,
   the clerk's counting hands, green candle, balance, chest lid, coins. */
function tE_count(c,st,D){const t=st.t,f=st.fire||0,op=Math.min(1,f*1.7),RQ=tE_runs(c),xa=-6,vx=16,vy=-7,vk=vy/vx,cy=-64,pu=.5+.5*Math.sin(t*2.6);
  const S=D?'#3e3844':'#b3b8c2',S2=D?'#2c2730':'#8d93a0',SL=D?'#26222c':'#5f6b85',SL2=D?'#16121a':'#3f475c',TR=D?BONE2:'#e2c25c';
  RQ.s(c=>{
    c.fillStyle=D?'rgba(105,10,16,.42)':'rgba(120,115,100,.32)';ell(c,0,-2,37,13);c.fill();
    /* the slate roof behind the gable */
    const P=[-4,-80],E=[16,-47];poly(c,[P[0],P[1],P[0]+vx,P[1]+vy,E[0]+vx,E[1]+vy,E[0],E[1]]);fs(c,SL);
    {const s=[],n=8;for(let i=1;i<=n;i++){const u=i/n,x=lerp(P[0],E[0],u),y=lerp(P[1],E[1],u),u0=(i-1)/n;if(i<n)s.push(x,y,x+vx,y+vy);for(let j=0;j<3;j++){const a=(j+.5+(i%2)*.5)/3.5;s.push(lerp(P[0],E[0],u0)+vx*a,lerp(P[1],E[1],u0)+vy*a,x+vx*a,y+vy*a)}}tE_segs(c,s,D?'rgba(0,0,0,.5)':'rgba(25,30,50,.5)',1)}
    tE_shade(c,[P[0],P[1],P[0]+vx,P[1]+vy,lerp(P[0],E[0],.2)+vx,lerp(P[1],E[1],.2)+vy,lerp(P[0],E[0],.2),lerp(P[1],E[1],.2)],D?'rgba(255,255,255,.05)':'rgba(255,255,255,.18)');
    line(c,P[0],P[1],P[0]+vx,P[1]+vy,OUT,4.6);line(c,P[0],P[1],P[0]+vx,P[1]+vy,SL2,2.6);
    /* the side wall, a tall window in it */
    poly(c,[14,0,14+vx,vy,14+vx,-48+vy,14,-48]);fs(c,S2);
    {const s=[];for(let y=-6;y>-48;y-=6)s.push(14,y,14+vx,y+vy);tE_segs(c,s,'rgba(20,20,35,.32)',1)}
    {const wx=22,wy=-26+8*vk;poly(c,[wx-2.6,wy+6-2.6*vk,wx+2.6,wy+6+2.6*vk,wx+2.6,wy-6+2.6*vk,wx,wy-9,wx-2.6,wy-6-2.6*vk]);fs(c,D?'#7fe06a':'#9fc6e0',OUT,1.3)}
    /* the front, stepped up into the gable */
    poly(c,[-26,0,14,0,14,-55,10,-55,10,-62,6,-62,6,-69,2,-69,2,-76,-2,-76,-2,-82,-10,-82,-10,-76,-14,-76,-14,-69,-18,-69,-18,-62,-22,-62,-22,-55,-26,-55]);fs(c,S);
    {const ext=y=>{if(y>=-55)return[-26,14];const j=Math.ceil((-55-y)/7);return[-26+4*j,14-4*j]},s=[],h=[];let r=0;
      for(let y=-6;y>-82;y-=6,r++){const e=ext(y);s.push(e[0]+.6,y,e[1]-.6,y);h.push(e[0]+1,y+1.1,e[1]-1,y+1.1);const e2=ext(y-5.5);for(let x=e2[0]+(r%2?4.5:9);x<e2[1]-2;x+=9)s.push(x,y,x,y-6)}
      tE_segs(c,s,D?'rgba(0,0,0,.45)':'rgba(40,42,60,.32)',1);tE_segs(c,h,D?'rgba(255,255,255,.05)':'rgba(255,255,255,.3)',.8)}
    {const L=[];for(let i=0;i<8;i++){const y=-i*6,w=i%2?3.6:6.4;L.push([-26,y,-26+w,y,-26+w,y-6,-26,y-6],[14-w,y,14,y,14,y-6,14-w,y-6])}tE_polys(c,L,D?'#4b4450':'#cfd3da','rgba(40,42,60,.45)',.9)}
    tE_polys(c,[[-27,1.4,15,1.4,15,-3.4,-27,-3.4],[15,1.4,15+vx,1.4+vy,15+vx,-3.4+vy,15,-3.4]],D?'#2a2530':'#8d93a0',OUT,1.2);
    tE_shade(c,[-26,-45.6,14,-45.6,14+vx,-45.6+vy,14+vx,-42.6+vy,14,-42.6,-26,-42.6],'rgba(20,20,40,.2)');
    /* a string course at the eaves, copings on the steps (bone and skulls in the dark) */
    tE_polys(c,[[-27.5,-49,15.5,-49,15.5,-45.6,-27.5,-45.6],[15.5,-45.6,15.5+vx,-45.6+vy,15.5+vx,-49+vy,15.5,-49]],TR,OUT,1.2);
    {const cp=[[-26,-22,-55],[-22,-18,-62],[-18,-14,-69],[-14,-10,-76],[-10,-2,-82],[-2,2,-76],[2,6,-69],[6,10,-62],[10,14,-55]],L=[];for(const q of cp)L.push([q[0]-1,q[2]+.6,q[1]+1,q[2]+.6,q[1]+1,q[2]-2.4,q[0]-1,q[2]-2.4]);tE_polys(c,L,TR,OUT,1.1)}
    if(D)tE_skulls(c,[[-24,-60,.36],[12,-60,.36],[-16,-74,.32],[4,-74,.32]])});
  /* live: the red eye in the gable, looking about (dark); the coin's flash as it pays */
  RQ.f('a');
  if(D){glow(c,xa,cy,16+f*10,'255,40,30',.55+.25*pu+f*.3);ell(c,xa,cy,8,5.6);fs(c,'#2a0a0e',OUT,1.6);ell(c,xa,cy,5,5);c.fillStyle='#d8261f';c.fill();c.fillStyle='#120406';ell(c,xa+Math.sin(t*.7)*1.6,cy,1.3,4);c.fill();c.fillStyle='#ffd9c9';ell(c,xa-2,cy-2,1,1);c.fill()}
  else if(f>0)glow(c,xa,cy,11+f*9,'255,215,110',.6*f);
  /* still: the gold coin in the gable, the upper windows */
  RQ.s(c=>{
    if(!D){ell(c,xa,cy,7.6,7.6);fs(c,'#f4c542','#7a5207',1.8);c.beginPath();c.arc(xa,cy,5.2,0,TAU);c.moveTo(xa-3,cy+2);c.lineTo(xa-3,cy-1.6);c.lineTo(xa-1.5,cy);c.lineTo(xa,cy-2.4);c.lineTo(xa+1.5,cy);c.lineTo(xa+3,cy-1.6);c.lineTo(xa+3,cy+2);c.closePath();c.strokeStyle='#7a5207';c.lineWidth=1.1;c.stroke()}
    const L=[];c.beginPath();for(const x of[-16,4]){c.moveTo(x-3.6,-32);c.lineTo(x-3.6,-39.5);c.arc(x,-39.5,3.6,Math.PI,0);c.lineTo(x+3.6,-32);c.closePath();L.push(x,-32,x,-43,x-3.6,-37,x+3.6,-37)}fs(c,D?'#7fe06a':'#9fc6e0',OUT,1.4);tE_segs(c,L,OUT,1);
    tE_segs(c,[-18.4,-34,-17.6,-38.5,1.6,-34,2.4,-38.5],'rgba(255,255,255,.75)',1);tE_segs(c,[-20.5,-31,-11.5,-31,-.5,-31,8.5,-31],D?BONE2:'#d9dde4',1.6)});
  /* live: the green light of the windows (dark) */
  if(D){RQ.f('b');glow(c,xa,-38,22,'120,255,120',.35)}
  /* still: the counter's opening, the clerk (a skeleton) behind it */
  RQ.s(c=>{
    rr(c,-18,-26,24,18,1);fs(c,D?'#120a0e':'#3a2a2a',OUT,1.6);tE_segs(c,[-17,-19,5,-19],D?'#2a1f19':'#5b3a22',1.6);
    c.beginPath();c.moveTo(-12,-9);c.quadraticCurveTo(-12.5,-18,-6,-18.5);c.quadraticCurveTo(.5,-18,0,-9);c.closePath();fs(c,D?RAG2:'#2f4a6a',OUT,1.3);
    if(D)tE_skulls(c,[[-6,-21.5,.38]]);
    else{tE_segs(c,[-8,-17.6,-4,-17.6],'#efe6cf',1.6);ell(c,-6,-21.5,3.4,3.6);fs(c,'#f0c9a0',OUT,1.2);c.beginPath();c.moveTo(-9.6,-22.4);c.quadraticCurveTo(-6,-27.5,-2.4,-22.4);c.closePath();fs(c,'#8e2b22',OUT,1.1);c.fillStyle=OUT;ell(c,-4.9,-21.6,.7,.8);c.fill()}});
  /* live: the coin's glint, the clerk's hands counting (thrown up as it pays) */
  RQ.f('c');if(!D)tE_stars(c,[[xa-3.4,cy-3.6,1.2+pu*1.4]],'#fffbe0');
  {const hb=Math.sin(t*4.2)*1.2,up=op*4;tE_ells(c,[[-9.5,-11-up+hb*.3,D?1.6:1.7],[-2.5,-11-up-hb,D?1.6:1.7]],D?BONE:'#f0c9a0',OUT,.9)}
  /* still: the counter, the ledger, the stacks of coin */
  RQ.s(c=>{
    rr(c,-19,-10.5,26,3,1);fs(c,D?'#2a1f19':'#8c5c30',OUT,1.3);
    poly(c,[-10,-10.6,-6,-11.4,-2,-10.6,-2,-12,-6,-12.8,-10,-12]);fs(c,D?'#cfc6ad':'#f3ecd9',OUT,.9);
    const L=[];for(const q of[[-15,4],[2,3],[4.6,2]])for(let i=0;i<q[1];i++)L.push([q[0]-2.2,-10.6-i*1.5,q[0]+2.2,-10.6-i*1.5,q[0]+2.2,-12-i*1.5,q[0]-2.2,-12-i*1.5]);tE_polys(c,L,'#f4c542',OUT,.8)});
  /* live: the green candle (dark) */
  if(D){RQ.f('d');glow(c,-13,-17,12,'120,255,120',.7+.2*Math.sin(t*7));rr(c,-14,-14,2,3.4,.6);fs(c,'#cfc6ad',OUT,.7);c.fillStyle='#b8ff9a';ell(c,-13,-15.8,1,1.8);c.fill()}
  /* still: the awning (rags), the sill, the step, the post of the balance, the money bags (bloody sacks) */
  RQ.s(c=>{
    c.beginPath();c.moveTo(-20,-31);c.lineTo(8,-31);c.lineTo(10,-24.5);const n=6;for(let i=0;i<n;i++){const x0=10-i*32/n,x1=x0-32/n;c.quadraticCurveTo((x0+x1)/2,D?-20+((i*7)%3)*2:-21.5,x1,-24.5)}c.closePath();fs(c,D?RAG:'#efe6cf',OUT,1.3);
    if(!D){const L=[];for(let i=0;i<7;i+=2){const a=i/7,b=(i+1)/7;L.push([lerp(-20,8,a),-31,lerp(-20,8,b),-31,lerp(-22,10,b),-24.5,lerp(-22,10,a),-24.5])}tE_polys(c,L,'#2f72b3')}else tE_segs(c,[-14,-29,-15,-21,-2,-29,-2,-22,6,-29,7,-23],'rgba(0,0,0,.35)',1.2);
    rr(c,-20,-8,28,2.6,1);fs(c,D?'#5d5866':'#d9dde4',OUT,1.1);
    poly(c,[-23,1,11,1,10,-2,-22,-2]);fs(c,D?'#4b4450':'#c9cdd5',OUT,1.1);if(D){drip(c,-14,-5.6,4,1.2);drip(c,3,-5.6,3,1.1)}
    line(c,xa,-82,xa,-99,OUT,3.6);line(c,xa,-82,xa,-99,D?BONE2:'#c99a32',1.8);
    tE_sacks(c,[[29.5,1,8,9,.3],[22,4,10,10.5,-.3]],D?RAG:'#9a6a3a',D?'rgba(0,0,0,.3)':'rgba(60,30,8,.3)',D?'#8a6a50':'#f4c542');
    if(D)tE_segs(c,[20,-2,24,-5,28,-1,30,-4],'rgba(160,20,24,.8)',1.6);else{ell(c,21.5,-3,2.6,2.6);fs(c,'#f4c542','#7a5207',1)}});
  if(op===0)RQ.s(c=>tE_chestBody(c,-27,3,1,0,D));RQ.f(op===0?'ei':'ep');if(op>0)tE_chestBody(c,-27,3,1,op,D);tE_glint(c,-27,3,1,t,op);
  /* live: the balance on the top, coins against a weight (against a heart in the dark); it sways, and tips as it pays */
  {const sx=xa,y0=-97,ang=Math.sin(t*1.3)*.07+(D?.16:0)+(f>0?Math.sin(t*15)*.3*f+.18*f:0),ca=Math.cos(ang),sa=Math.sin(ang);
    const lx=sx-11*ca,ly=y0-11*sa,rx=sx+11*ca,ry=y0+11*sa;line(c,lx,ly,rx,ry,OUT,3.6);line(c,lx,ly,rx,ry,D?BONE2:'#f4c542',1.8);
    tE_segs(c,[lx,ly,lx-4.4,ly+8,lx,ly,lx+4.4,ly+8,rx,ry,rx-4.4,ry+8,rx,ry,rx+4.4,ry+8],D?'#8a6a50':'#7a5207',.9);
    c.beginPath();for(const p of[[lx,ly+8],[rx,ry+8]]){c.moveTo(p[0]-5,p[1]);c.quadraticCurveTo(p[0],p[1]+5,p[0]+5,p[1]);c.closePath()}c.moveTo(lx-3,ly+8);c.quadraticCurveTo(lx,ly+4,lx+3,ly+8);c.closePath();fs(c,D?'#8a8f9a':'#f4c542',OUT,1.1);
    if(D){c.beginPath();c.moveTo(rx,ry+8);c.bezierCurveTo(rx-5,ry+4,rx-3,ry+1,rx,ry+3.4);c.bezierCurveTo(rx+3,ry+1,rx+5,ry+4,rx,ry+8);fs(c,MEAT2,OUT,1);drip(c,rx,ry+10,3+Math.sin(t*2)*1.2,1)}else{rr(c,rx-2.2,ry+3.6,4.4,4,1);fs(c,'#6d6a74',OUT,.9)}
    ell(c,sx,-100,2.2,2.2);fs(c,D?BONE:'#f4c542',OUT,1)}
  RQ.f('z');tE_burst(c,-6,-14,f,7,t,1.6,'#f4c542')}

/* ---------- L3b: the Treasury (the Blood vault) ----------
   Still: strongroom, dome, crown, front, merlons, fire bowls, banner emblems, door ring, shut door, step, strongboxes, guard's feet, halberd at ease.
   Live: crown light, fire, banners, door wheel, opening door, blood, seam light, chest lid, guard breathing, coins. */
function tE_vault(c,st,D){const t=st.t,f=st.fire||0,op=Math.min(1,f*1.7),RQ=tE_runs(c),xl=-30,xr=12,vx=18,vy=-8,vk=vy/vx,dc=-9,dy=-20;
  const S=D?'#36303c':'#a39eaf',S2=D?'#26212b':'#7c778c',TR=D?BONE2:'#e2c25c',mx=(xl+xr+vx)/2,my=-50+vy/2,ty=my-6-16;
  RQ.s(c=>{
    c.fillStyle=D?'rgba(105,10,16,.45)':'rgba(120,110,100,.32)';ell(c,0,-2,38,13);c.fill();
    /* the side wall with a barred window */
    poly(c,[xr,0,xr+vx,vy,xr+vx,-48+vy,xr,-48]);fs(c,S2);
    {const s=[];for(let y=-8;y>-46;y-=8)s.push(xr,y,xr+vx,y+vy);for(let r=0;r<5;r++)for(const a of(r%2?[.33,.8]:[.55]))s.push(xr+vx*a,-r*8+vy*a,xr+vx*a,-r*8-8+vy*a);tE_segs(c,s,'rgba(20,15,30,.38)',1.1)}
    {const wx=21,wy=-30+9*vk;poly(c,[wx-3,wy-5-3*vk,wx+3,wy-5+3*vk,wx+3,wy+5+3*vk,wx-3,wy+5-3*vk]);fs(c,D?'#3a0608':'#1b1020',OUT,1.3);if(D){c.fillStyle='rgba(255,60,40,.6)';c.fill()}tE_segs(c,[wx-1,wy-5-vk,wx-1,wy+5-vk,wx+1.2,wy-5+vk*1.2,wx+1.2,wy+5+vk*1.2],D?'#8a8f9a':'#4d566b',1.2)}
    /* the leads of the roof, and the dome at their middle: gilt with a crown (black with ribs of bone and a crown of iron in the dark) */
    poly(c,[xl,-46,xr,-46,xr+vx,-46+vy,xl+vx,-46+vy]);fs(c,D?'#1a161e':'#4a4656',OUT,1.4);
    const rx=14,b=my-6;c.beginPath();c.moveTo(mx-rx,my);c.lineTo(mx-rx,b);c.ellipse(mx,b,rx,4,0,Math.PI,0,true);c.lineTo(mx+rx,my);c.ellipse(mx,my,rx,4,0,0,Math.PI);c.closePath();fs(c,D?'#2a2530':'#bdb8c8');
    tE_segs(c,[mx-9,my+2.4,mx-9,b+3,mx-3,my+3.8,mx-3,b+4,mx+3,my+3.8,mx+3,b+4,mx+9,my+2.4,mx+9,b+3],D?'#0e0608':'#7c778c',1.6);
    const g=c.createLinearGradient(mx-rx,0,mx+rx,0);g.addColorStop(0,D?'#3a3440':'#ffe9a0');g.addColorStop(.45,D?'#2a2530':'#f2c84a');g.addColorStop(1,D?'#16121a':'#b8862a');
    c.beginPath();c.moveTo(mx-rx,b);c.bezierCurveTo(mx-rx,b-21,mx+rx,b-21,mx+rx,b);c.ellipse(mx,b,rx,4,0,0,Math.PI);c.closePath();fs(c,g,OUT,1.8);
    c.beginPath();for(const a of[-.62,-.22,.22,.62]){c.moveTo(mx+a*rx*1.1,b+4*Math.sqrt(1-a*a*1.2));c.quadraticCurveTo(mx+a*rx*1.05,b-12,mx+a*3,b-15.4)}c.strokeStyle=D?BONE2:'#b8862a';c.lineWidth=1.3;c.stroke();
    if(!D)tE_segs(c,[mx-9,b-4,mx-6,b-11],'rgba(255,255,255,.7)',1.6);
    rr(c,mx-3,ty-6,6,6,1);fs(c,D?'#2a2530':'#bdb8c8',OUT,1.2);
    poly(c,[mx-6,ty-6,mx-6,ty-12,mx-3,ty-9,mx,ty-14,mx+3,ty-9,mx+6,ty-12,mx+6,ty-6]);fs(c,D?'#3a3540':'#f4c542',OUT,1.3);
    if(!D)tE_ells(c,[[mx,ty-8.6,1.3],[mx-6,ty-12.6,1],[mx+6,ty-12.6,1]],'#e8574b')});
  /* still: the front with its merlons, great rusticated blocks; the side merlons, the gilt band (bone) along the top */
  RQ.s(c=>{
    poly(c,[xl,0,xr,0,xr,-54,6,-54,6,-48,3,-48,3,-54,-3,-54,-3,-48,-6,-48,-6,-54,-12,-54,-12,-48,-15,-48,-15,-54,-21,-54,-21,-48,-24,-48,-24,-54,xl,-54]);fs(c,S);
    {const s=[],h=[];let r=0;for(let y=-7.5;y>-46;y-=7.5,r++){s.push(xl+.6,y,xr-.6,y);h.push(xl+1,y+1.2,xr-1,y+1.2);for(let x=xl+(r%2?6:12);x<xr-2;x+=12)s.push(x,y,x,y+7.5)}tE_segs(c,s,D?'rgba(0,0,0,.5)':'rgba(30,25,45,.4)',1.1);tE_segs(c,h,D?'rgba(255,255,255,.05)':'rgba(255,255,255,.32)',.9)}
    tE_polys(c,[[xr,-48,xr+vx*.3,-48+vy*.3,xr+vx*.3,-54+vy*.3,xr,-54],[xr+vx*.55,-48+vy*.55,xr+vx*.8,-48+vy*.8,xr+vx*.8,-54+vy*.8,xr+vx*.55,-54+vy*.55],[xr+vx*.92,-48+vy*.92,xr+vx,-48+vy,xr+vx,-54+vy,xr+vx*.92,-54+vy*.92]],S2,OUT,1.4);
    tE_polys(c,[[xl-1,-44,xr+1,-44,xr+1,-47.4,xl-1,-47.4],[xr+1,-44,xr+1+vx,-44+vy,xr+1+vx,-47.4+vy,xr+1,-47.4]],TR,OUT,1.1);
    if(D)tE_skulls(c,[[-9,-57,.36]])});
  /* live: red light in the crown (dark), fire in the corner bowls (corpse-fire in the dark), banners stirring (clear of the bowls and fire) */
  RQ.f('a');if(D){glow(c,mx,ty-9,9,'255,40,30',.8);tE_ells(c,[[mx,ty-8.6,1.3]],'#ff3b2f')}
  {const fl=.7+.3*Math.sin(t*11)*Math.sin(t*3.7);for(const x of[-27,9])glow(c,x,-62,14,D?'120,255,120':'255,150,50',.45*fl+.25);
    c.beginPath();for(const x of[-27,9]){const g=x*.7;c.moveTo(x-3.4,-58.6);c.quadraticCurveTo(x-4,-64,x-1+Math.sin(t*7+g),-68-fl*3);c.quadraticCurveTo(x,-63.6,x+1.4,-66.6-fl*2.4);c.quadraticCurveTo(x+4,-63,x+3.4,-58.6);c.closePath()}c.fillStyle=D?`rgba(140,255,120,${.8+fl*.15})`:`rgba(255,${140+fl*60|0},50,.95)`;c.fill();
    c.beginPath();for(const x of[-27,9]){c.moveTo(x-1.8,-58.6);c.quadraticCurveTo(x-1.6,-62,x,-64-fl*1.6);c.quadraticCurveTo(x+1.6,-62,x+1.8,-58.6);c.closePath()}c.fillStyle=D?'#eaffd8':'#ffe08a';c.fill()}
  /* live: the banners either side of the door stirring: red (rags) */
  {const L=[];for(const x of[-26.5,8.5]){const sw=Math.sin(t*1.8+x)*1.2;if(D)L.push([x-3.6,-44,x+3.6,-44,x+3.6+sw,-31,x+2+sw,-33,x+.6+sw,-29,x-1+sw,-33.5,x-3.6+sw,-30]);else L.push([x-3.6,-44,x+3.6,-44,x+3.6+sw,-30,x+sw,-33,x-3.6+sw,-30])}tE_polys(c,L,D?'#5e0a0e':'#b7362c',OUT,1.3);
    tE_shade(c,[8.5,-44,12.1,-44,12.1+Math.sin(t*1.8+8.5)*1.2,-30,8.5+Math.sin(t*1.8+8.5)*1.2,-33],'rgba(40,0,10,.25)')}
  /* still: the bowls (a skull in each, in the dark) */
  RQ.s(c=>{const L=[];for(const x of[-27,9])L.push([x-4,-58.6,x+4,-58.6,x+2.6,-54,x-2.6,-54]);tE_polys(c,L,D?'#2a2530':'#3f3b47',OUT,1.2);if(D)tE_skulls(c,[[-27,-56.6,.26],[9,-56.6,.26]])});
  /* still: the banners' gold coins (skulls); the vault door's stone ring, the dark behind */
  RQ.s(c=>{
    if(D)tE_skulls(c,[[-26.5,-39,.3],[8.5,-39,.3]]);else tE_ells(c,[[-26.5,-38.5,2.3],[8.5,-38.5,2.3]],'#f4c542','#7a5207',1);
    ell(c,dc,dy,16.5,16.5);fs(c,D?'#4b4450':'#cfcad8',OUT,1.8);
    {const s=[];for(let i=0;i<12;i++){const g=i*TAU/12+.26;s.push(dc+Math.cos(g)*12.8,dy+Math.sin(g)*12.8,dc+Math.cos(g)*16.3,dy+Math.sin(g)*16.3)}tE_segs(c,s,'rgba(30,25,45,.45)',1.1)}
    ell(c,dc,dy,12.6,12.6);fs(c,D?'#1a0508':'#1b1020',null)});
  /* the round iron door on its hinge: shut it is still, and its wheel rocks; as it pays it swings open on the gold */
  const a=op*1.3,drx=Math.max(.5,12.6*Math.cos(a)),cx=dc+12.6-drx,ed=12.6*Math.sin(a)*.42;
  const disc=c=>{c.save();c.translate(cx,dy);c.scale(drx/12.6,1);ell(c,0,0,12.6,12.6);fs(c,D?'#2a2630':'#5d6678',OUT,2);
    c.beginPath();c.arc(0,0,11.2,0,TAU);c.strokeStyle=D?'#c81e24':'#e2b84d';c.lineWidth=D?1.8:2.2;c.stroke();
    const L=[];for(let i=0;i<12;i++){const g=i*TAU/12;L.push([Math.cos(g)*9,Math.sin(g)*9,.95])}tE_ells(c,L,D?BONE2:'#c5ccd8');c.restore()};
  if(op===0)RQ.s(disc);RQ.f(op===0?'bi':'bp');
  if(op>0){glow(c,dc,dy+3,14+op*14,D?'255,50,40':'255,205,100',.9*op);c.beginPath();c.moveTo(dc-10,dy+7.6);c.quadraticCurveTo(dc-4,dy-3,dc+2,dy-1);c.quadraticCurveTo(dc+7,dy+1,dc+10,dy+7.6);c.closePath();fs(c,'#f4c542',OUT,1.1);
    if(ed>.5){c.beginPath();c.ellipse(cx+ed*.2,dy+ed,drx,12.6,0,0,TAU);fs(c,D?'#16121a':'#3a3f4f',OUT,1.4)}disc(c)}
  {c.save();c.translate(cx,dy);c.scale(drx/12.6,1);const wr=Math.sin(t*.6)*.25+op*2.4,s=[];for(let i=0;i<4;i++){const g=wr+i*Math.PI/4;s.push(Math.cos(g)*6.4,Math.sin(g)*6.4,-Math.cos(g)*6.4,-Math.sin(g)*6.4)}tE_segs(c,s,OUT,3.2);tE_segs(c,s,D?BONE:'#f4c542',1.6);
    if(D)tE_skulls(c,[[0,-.6,.36]]);else{ell(c,0,0,2.6,2.6);fs(c,'#f4c542',OUT,1)}c.restore()}
  if(D){c.fillStyle=MEAT;c.beginPath();c.ellipse(dc-1,dy+16,10+Math.sin(t*.8)*.6,2.6,0,0,TAU);c.fill();drip(c,dc-4,dy+10,3+Math.sin(t*1.9)*1.5,1.3);drip(c,dc+3,dy+11,2+Math.sin(t*2.3+1)*1.2,1.1);
    c.beginPath();c.arc(dc,dy,12.9,0,TAU);c.strokeStyle=`rgba(255,${50+Math.sin(t*3)*20|0},40,${.55+.25*Math.sin(t*3)})`;c.lineWidth=1.4;c.stroke();if(op===0)glow(c,dc,dy,22,'255,40,30',.35+.15*Math.sin(t*3))}
  /* still: the step, the strongboxes at the left: a great chest, padlocked (chained shut in the dark) */
  RQ.s(c=>{
    poly(c,[dc-15,1,dc+15,1,dc+13,-3,dc-13,-3]);fs(c,D?'#4b4450':'#cfcad8',OUT,1.2);
    rr(c,-34,-10,17,10.5,1.5);fs(c,D?'#2a1f19':'#7c5228',OUT,1.5);tE_segs(c,[-30,-9.6,-30,0,-21,-9.6,-21,0,-33.6,-6.6,-17.4,-6.6],OUT,2.8);tE_segs(c,[-30,-9.6,-30,0,-21,-9.6,-21,0,-33.6,-6.6,-17.4,-6.6],D?'#57505c':'#5d6678',1.4);
    if(D){c.setLineDash([2.2,1.4]);tE_segs(c,[-34,-2,-17,-9,-34,-9,-17,-2],'#8a8f9a',1.4);c.setLineDash([]);tE_skulls(c,[[-25.5,-5,.34]])}
    else{rr(c,-27.6,-6,4.2,4.4,1);fs(c,'#f4c542',OUT,.9);c.beginPath();c.arc(-25.5,-6.2,1.6,Math.PI,0);c.strokeStyle=OUT;c.lineWidth=1;c.stroke()}});
  /* the guard by the door: a halberdier in red (a wight in black). Still: spilled coins, feet, halberd at ease; live: halberd lifting, body breathing */
  const gx=20,gy=3,hx=6.4;
  RQ.s(c=>{tE_ells(c,[[-14,2.6,2.4,1.2],[-11,4.4,2.4,1.2],[13,3,2.4,1.2]],'#f4c542',OUT,.9);c.translate(gx,gy);tE_beams(c,[-2.4,-8,-2.6,-1,2.4,-8,2.8,-1],D?'#57505c':'#5f6679',2.6);tE_ells(c,[[-3,-.6,2.6,1.4],[3.2,-.6,2.6,1.4]],D?'#1a161e':'#3a2a1c',OUT,.9)});
  const halberd=(c,sal)=>{c.save();c.translate(gx+hx,gy-14-sal*5);c.rotate(-sal*.35);line(c,0,10,0,-26,OUT,3.4);line(c,0,10,0,-26,D?'#3a2a1c':'#8c5c30',1.7);
    c.beginPath();c.moveTo(0,-19);c.lineTo(6,-21.5);c.quadraticCurveTo(7.6,-17,6,-12.5);c.lineTo(0,-15);c.closePath();c.moveTo(0,-15);c.lineTo(-3.6,-17);c.lineTo(0,-19);c.moveTo(-1,-26);c.lineTo(0,-32);c.lineTo(1,-26);fs(c,D?'#9a9fab':'#dfe5ee',OUT,1.1);
    if(D)drip(c,5,-12.5,3,1.1);c.restore()};
  /* his body and arms (still while he stands easy), then his head and helmet, live, breathing */
  const body=(c,sal)=>{const hy=-14-sal*5;c.save();c.translate(gx,gy);
    c.beginPath();c.moveTo(-5,-8);c.lineTo(-5.4,-18);c.quadraticCurveTo(0,-21,5.4,-18);c.lineTo(5,-8);c.closePath();fs(c,D?'#6d6a7a':'#8f9aae',OUT,1.4);
    c.beginPath();c.moveTo(-3.4,-19);c.lineTo(3.4,-19);c.lineTo(3.8,-6.4);c.lineTo(0,-5);c.lineTo(-3.8,-6.4);c.closePath();fs(c,D?'#5e0a0e':'#c8443a',OUT,1.1);
    if(D)tE_skulls(c,[[0,-13,.26]]);else tE_ells(c,[[0,-12.6,1.7]],'#f4c542','#7a5207',.8);
    tE_beams(c,[4.6,-17,hx+.4,hy+2.2,-4.6,-17,-6,-10],D?'#6d6a7a':'#8f9aae',2.4);c.restore()};
  /* the small chest on the strongbox, the halberd and the body: still while he stands easy and nothing is paid; then the chest's glint */
  if(op===0)RQ.s(c=>{tE_chestBody(c,-25.5,-10,.82,0,D);halberd(c,0);body(c,0)});RQ.f(op===0?'ci':'cp');if(op>0){tE_chestBody(c,-25.5,-10,.82,op,D);halberd(c,op);body(c,op)}
  tE_glint(c,-25.5,-10,.82,t,op);
  {const br=Math.sin(t*2.1)*.5;c.save();c.translate(gx,gy-br*.4);
    if(D){tE_skulls(c,[[0,-22,.42]]);tE_ells(c,[[1.5,-22.6,.95],[-1.5,-22.6,.7]],'#ff3b2f')}else{ell(c,0,-22.4,3.5,3.7);fs(c,'#f0c9a0',OUT,1.2);tE_ells(c,[[-1.2,-22.4,.6,.7],[1.4,-22.4,.6,.7]],OUT)}
    c.beginPath();c.ellipse(0,-25,6,1.7,0,0,TAU);c.moveTo(-3.6,-25.4);c.quadraticCurveTo(0,-30.5,3.6,-25.4);c.closePath();fs(c,D?'#57505c':'#c5ccd8',OUT,1.1);
    c.restore()}
  RQ.f('z');tE_burst(c,dc,dy,f,8,t,1.9,'#f4c542')}

function tE_farm(c,l,st,D){c.save();c.lineCap='round';c.lineJoin='round';try{if(l<=1)tE_barn(c,st,D,false);else if(l===2)tE_barn(c,st,D,true);else if(st.br==='b')tE_vault(c,st,D);else tE_count(c,st,D)}finally{c.restore()}}
TOWER_ART.farm=(c,l,st)=>tE_farm(c,l,st,false);
DTOWER_ART.farm=(c,l,st)=>tE_farm(c,l,st,true);

/* ---------- the Toll gate (gate), on the road itself: Toll gate, Gatehouse, Customs house, Bounty post; Grave toll, Head price ---------- */
/* TOWER_ART.gate / DTOWER_ART.gate. The gate stands ON the road: st.a = the road's direction, the posts stand across it at +-24 along the normal
   (-sin a, cos a). What spans the road (threshold, bar, arch or beam) is drawn in the road's own frame so it reads at any angle; the bar swings up from the
   left post (up to 1.15 rad with st.fire) and st.broke leaves it smashed on the road. Posts, booth and keeper are billboards facing the viewer; the booth
   stands outside the road beyond the left post (slid so it never hides the pivot), drawn behind or in front by which side is up the screen.
   st.duck = the keeper hides. The gate draws its own shadow. L1 Toll gate, L2 Gatehouse, L3a Customs house, L3b Bounty post; dead: Grave toll,
   Grave gate, Charnel customs, Head price. */

/* the road's frame: P(g,s,h) = the screen point g along the road, s across it, h up; U(g,x,h) the same with x measured from the left post p1 toward p2.
   p1 = the left post (the pivot), p2 the other, u = unit p1 -> p2, bk = the way along the road that goes up the screen (behind the bar), bt = the booth's foot */
function tF_geo(st){const a=st.a==null?Math.PI/2:st.a,dx=Math.cos(a),dy=Math.sin(a),nx=-dy,ny=dx,sg=nx<0?1:-1,bk=dy>=0?-1:1;
  const P=(g,s,h)=>[g*dx+s*nx,g*dy+s*ny-(h||0)],U=(g,x,h)=>P(g,sg*(24-x),h);
  return {a,dx,dy,nx,ny,sg,bk,P,U,p1:P(0,sg*24,0),p2:P(0,-sg*24,0),ux:-sg*nx,uy:-sg*ny,bt:P(-16*dx,sg*43,0)}}
/* an outlined beam */
function tF_beam(c,x0,y0,x1,y1,col,w){line(c,x0,y0,x1,y1,OUT,w+2.6);line(c,x0,y0,x1,y1,col,w)}
/* a polygon in the road's frame: pts = [g,s,h, g,s,h, ...] (U's x when ux is set) */
function tF_poly3(c,G,pts,useU){const F=useU?G.U:G.P;c.beginPath();for(let i=0;i<pts.length;i+=3){const p=F(pts[i],pts[i+1],pts[i+2]);i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])}c.closePath()}
/* a cheap skull (3 draws, 4 with eyes): cranium and jaw, sockets, nose and teeth */
function tF_skull(c,x,y,s,col,eyes){c.save();c.translate(x,y);c.scale(s,s);
  c.beginPath();c.moveTo(-5,3);c.quadraticCurveTo(-7.4,-1,-6.6,-4.6);c.quadraticCurveTo(-5.4,-9,0,-9.2);c.quadraticCurveTo(5.4,-9,6.6,-4.6);c.quadraticCurveTo(7.4,-1,5,3);c.lineTo(3.6,6.4);c.lineTo(-3.6,6.4);c.closePath();
  fs(c,col||'#f2ead4',OUT,Math.min(2.6,1.2/s));
  c.beginPath();c.ellipse(-2.6,-1.6,2,2.3,.25,0,TAU);c.moveTo(4.6,-1.6);c.ellipse(2.6,-1.6,2,2.3,-.25,0,TAU);c.moveTo(0,1.4);c.lineTo(-1.1,3.6);c.lineTo(1.1,3.6);c.closePath();
  c.rect(-2.9,4.4,1,2);c.rect(-.5,4.4,1,2.2);c.rect(1.9,4.4,1,2);c.fillStyle='#24161c';c.fill();
  if(eyes){c.fillStyle=eyes;c.beginPath();c.arc(-2.5,-1.4,1,0,TAU);c.moveTo(3.5,-1.4);c.arc(2.5,-1.4,1,0,TAU);c.fill()}
  c.restore()}
/* the keeper's window: draw the figure clipped to the opening */
function tF_win(c,x,y,w,h,fn){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();fn();c.restore()}

/* ---------- the ground: the threshold across the road, the shadows ---------- */
function tF_ground(c,G,l,B,D,th,broke,part){const P=G.P,stone=l>=2&&!B;
  if(part==='g'){
  if(D){/* grave dirt soaked dark, a bloody smear where they pay */
    tF_poly3(c,G,[-7,-27,0,-6,27,0,7,26,0,6,-26,0]);c.fillStyle=stone?'#3d3540':'#2e2226';c.fill();
    c.beginPath();if(stone){for(const s of[-16,-6,6,16]){const a=P(-6,s+1,0),b=P(6,s-1,0);c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1])}const a=P(0,-26,0),b=P(0,26,0);c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1])}
    else for(let s=-21;s<=21;s+=7){const a=P(-6,s,0),b=P(6,s+1,0);c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1])}c.strokeStyle='rgba(0,0,0,.55)';c.lineWidth=1.1;c.stroke();
    const m=P(1,-G.sg*4,0);c.fillStyle='rgba(130,12,18,.6)';c.beginPath();c.ellipse(m[0],m[1],13,5,G.a+Math.PI/2,0,TAU);c.moveTo(m[0]+14,m[1]+6);c.ellipse(m[0]+9,m[1]+6,5,2.2,0,0,TAU);c.fill()}
  else if(stone){tF_poly3(c,G,[-6,-26,0,-6,26,0,6,26,0,6,-26,0]);fs(c,'#c9c0ac','rgba(43,33,48,.4)',1.1);
    c.beginPath();for(const s of[-17,-8,1,10,19]){const a=P(-6,s,0),b=P(0,s+1.5,0),e=P(6,s-1,0);c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.moveTo(b[0],b[1]);c.lineTo(e[0],e[1])}const a=P(0,-26,0),b=P(0,26,0);c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);
    c.strokeStyle='rgba(43,33,48,.3)';c.lineWidth=1;c.stroke()}
  else if(B){tF_poly3(c,G,[-6,-26,0,-6,26,0,6,26,0,6,-26,0]);fs(c,'#8a6440','rgba(43,33,48,.5)',1.1);
    c.beginPath();for(let s=-19;s<=19;s+=6.5){const a=P(-6,s,0),b=P(6,s,0);c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1])}c.strokeStyle='rgba(40,20,8,.5)';c.lineWidth=1;c.stroke()}
  else{/* a line of half-buried flat stones across the road */
    tF_poly3(c,G,[-5,-25,0,-5,25,0,5,25,0,5,-25,0]);c.fillStyle='rgba(110,78,40,.16)';c.fill();
    c.beginPath();for(const q of[[-1,-19,3.4],[1,-11.5,3],[-1,-4,3.6],[1,4,3],[-.5,11.5,3.4],[1,19,3]]){const p=P(q[0],q[1],0);c.moveTo(p[0]+q[2],p[1]);c.ellipse(p[0],p[1],q[2],q[2]*.62,0,0,TAU)}fs(c,'#c7bda6','rgba(43,33,48,.45)',1)}
  /* shadows: the posts, the booth (one path, so they never double), and the bar's shadow on the road */
  c.beginPath();for(const p of[G.p1,G.p2]){const r=l>=2?10:7.5;c.moveTo(p[0]+2+r,p[1]+1.5);c.ellipse(p[0]+2,p[1]+1.5,r,3.6,0,0,TAU)}
  const br=l>=3?20:l>=2?18:15;c.moveTo(G.bt[0]+3+br,G.bt[1]+1.5);c.ellipse(G.bt[0]+3,G.bt[1]+1.5,br,5,0,0,TAU);
  c.fillStyle=D?'rgba(0,0,0,.4)':'rgba(20,20,45,.24)';c.fill();
  /* tufts of grass round the feet (dry weeds in the dark) */
  c.beginPath();const tuft=(x,y,k)=>{for(let i=-2;i<=2;i++){c.moveTo(x+i*1.3,y);c.quadraticCurveTo(x+i*1.6,y-2.4*k,x+i*2.4+(i>0?.6:-.6),y-(4.4-Math.abs(i)*.9)*k)}};
  for(const p of[G.p1,G.p2]){tuft(p[0]-6.5,p[1]+1.2,1);tuft(p[0]+7,p[1]+2,.8)}tuft(G.bt[0]-13,G.bt[1]+1,1);tuft(G.bt[0]+14,G.bt[1]+1.6,.9);
  c.strokeStyle=D?'#5a5040':'#4f7d34';c.lineWidth=1.1;c.lineCap='round';c.stroke()}
  if(part==='s'&&!broke){const ca=Math.cos(th),sa=Math.sin(th),hh=26+52*sa;
    c.strokeStyle=D?'rgba(0,0,0,.32)':'rgba(20,20,45,.15)';c.lineWidth=4.5;c.lineCap='round';c.beginPath();c.moveTo(G.p1[0]+5.7,G.p1[1]+2.6);c.lineTo(G.p1[0]+52*ca*G.ux+hh*.22,G.p1[1]+52*ca*G.uy+hh*.1);c.stroke()}}

/* ---------- the bar ---------- */
/* the striped bar: pivot on p1 at 26 up, swung up by th; a short arm behind the pivot carries the counterweight. The dead's is a long bone with a skull */
function tF_bar(c,G,th,l,B,D,t){const px=G.p1[0],py=G.p1[1]-26,ca=Math.cos(th),sa=Math.sin(th),L=52;
  const tx=px+L*ca*G.ux,ty=py+L*ca*G.uy-L*sa,kx=px-10*ca*G.ux,ky=py-10*ca*G.uy+10*sa;
  const vx=(tx-px)/L,vy=(ty-py)/L,vl=Math.hypot(vx,vy)||1;let ox=-vy/vl,oy=vx/vl;if(ox+oy>0){ox=-ox;oy=-oy}
  /* the counterweight hangs under the short arm: a roped stone, an iron weight, a sack of stones; a net of skulls in the dark */
  line(c,kx,ky,kx,ky+5.5,OUT,1.4);
  if(D){c.beginPath();c.arc(kx,ky+10,5.6,0,TAU);fs(c,'#2a2228',OUT,1.3);tF_skull(c,kx-1.8,ky+9.6,.36,BONE2);tF_skull(c,kx+2.2,ky+11.4,.34,BONE);c.strokeStyle='rgba(200,190,160,.5)';c.lineWidth=.8;c.beginPath();c.moveTo(kx-5,ky+8);c.lineTo(kx+5,ky+13);c.moveTo(kx-5,ky+13);c.lineTo(kx+5,ky+8);c.stroke()}
  else if(l>=2&&!B){rr(c,kx-4.5,ky+5,9,8,2);fs(c,'#4d566b',OUT,1.4);line(c,kx-2.6,ky+7,kx-2.6,ky+11,'rgba(255,255,255,.35)',1.2)}
  else{ell(c,kx,ky+9.5,5,4.6);fs(c,B?'#8a6a4a':'#9a9286',OUT,1.4);c.strokeStyle='rgba(43,33,48,.55)';c.lineWidth=.9;c.beginPath();c.moveTo(kx-4.4,ky+8);c.lineTo(kx+4.4,ky+11);c.moveTo(kx-4.4,ky+11);c.lineTo(kx+4.4,ky+8);c.stroke()}
  c.save();c.lineCap='round';c.lineJoin='round';
  c.beginPath();c.moveTo(kx,ky);c.lineTo(tx,ty);c.strokeStyle=OUT;c.lineWidth=6.8;c.stroke();c.strokeStyle=D?'#d8cfb4':'#f3ecdc';c.lineWidth=4.3;c.stroke();
  /* the stripes (rag bindings, black with old blood, in the dark) */
  c.lineCap='butt';c.beginPath();for(let s=7;s<L-6;s+=12){c.moveTo(px+vx*s,py+vy*s);c.lineTo(px+vx*(s+6),py+vy*(s+6))}c.strokeStyle=D?'#6e1014':'#c8443a';c.lineWidth=D?4.8:4.3;c.stroke();
  c.lineCap='round';
  c.beginPath();c.moveTo(px+vx*3+ox*1.3,py+vy*3+oy*1.3);c.lineTo(tx-vx*3+ox*1.3,ty-vy*3+oy*1.3);c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=1.1;c.stroke();
  c.beginPath();c.moveTo(px+vx*3-ox*1.4,py+vy*3-oy*1.4);c.lineTo(tx-vx*3-ox*1.4,ty-vy*3-oy*1.4);c.strokeStyle='rgba(60,20,30,.3)';c.lineWidth=1.2;c.stroke();
  if(!D){c.beginPath();c.moveTo(tx-vx*4,ty-vy*4);c.lineTo(tx,ty);c.strokeStyle='#4d566b';c.lineWidth=4.6;c.stroke()}
  c.restore();
  if(D){/* the knuckle of the bone, and a skull on its end */ell(c,tx,ty,3.4,3);fs(c,'#d8cfb4',OUT,1.2);tF_skull(c,tx+vx*3,ty+vy*3-2,.42,BONE,'#ff4a30')}
  /* the pivot */
  ell(c,px,py,3.4,3.4);fs(c,D?'#2a2228':'#4d566b',OUT,1.4);c.fillStyle=D?'#9c1418':'#c0c8d3';ell(c,px-.8,py-.8,1.1,1.1);c.fill();
  return [tx,ty]}
/* the bar smashed: a stub hangs from the pivot, the rest lies on the road, splinters */
function tF_broke(c,G,l,B,D){const P=G.P,px=G.p1[0],py=G.p1[1]-26,sg=G.sg,wh=D?'#d8cfb4':'#f3ecdc',rd=D?'#6e1014':'#c8443a';
  const sx=px+15*.75*G.ux,sy=py+15*.75*G.uy+15*.62;
  c.save();c.lineCap='round';
  c.beginPath();c.moveTo(px,py);c.lineTo(sx,sy);c.strokeStyle=OUT;c.lineWidth=6.8;c.stroke();c.strokeStyle=wh;c.lineWidth=4.3;c.stroke();
  c.lineCap='butt';c.beginPath();c.moveTo(px+(sx-px)*.45,py+(sy-py)*.45);c.lineTo(px+(sx-px)*.85,py+(sy-py)*.85);c.strokeStyle=rd;c.lineWidth=4.3;c.stroke();c.restore();
  poly(c,[sx-2.4,sy-1,sx+1.6,sy+3.4,sx+.4,sy+.6,sx+3.2,sy+1.4]);fs(c,wh,OUT,1);
  ell(c,px,py,3.4,3.4);fs(c,D?'#2a2228':'#4d566b',OUT,1.4);
  /* the long piece on the road, and a short one */
  const a=P(4,-sg*2,2),b=P(9,-sg*30,2),e=P(-5,-sg*14,1.5),f=P(-9,-sg*25,1.5);
  c.save();c.lineCap='round';c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.moveTo(e[0],e[1]);c.lineTo(f[0],f[1]);c.strokeStyle=OUT;c.lineWidth=6.6;c.stroke();c.strokeStyle=wh;c.lineWidth=4.1;c.stroke();
  c.lineCap='butt';c.beginPath();for(const q of[[a,b],[e,f]]){const mx=(q[0][0]+q[1][0])/2,my=(q[0][1]+q[1][1])/2,dx=(q[1][0]-q[0][0])*.15,dy=(q[1][1]-q[0][1])*.15;c.moveTo(mx-dx,my-dy);c.lineTo(mx+dx,my+dy)}c.strokeStyle=rd;c.lineWidth=4.1;c.stroke();c.restore();
  if(D)tF_skull(c,b[0]+2,b[1]-2,.42,BONE,'#ff4a30');
  /* splinters */
  c.strokeStyle=D?BONE2:'#d8c8a0';c.lineWidth=1.3;c.lineCap='round';c.beginPath();for(const q of[[0,-sg*8,4,2],[7,-sg*20,-3,3],[-2,-sg*33,4,-1],[-7,-sg*4,-3,-2]]){const p=P(q[0],q[1],0);c.moveTo(p[0],p[1]);c.lineTo(p[0]+q[2],p[1]+q[3])}c.stroke()}
/* the cradle on the far post that the bar rests in, and the strap over it while it is down */
function tF_cradle(c,G,D,front,th){const r=G.U(0,48,26);
  if(!front){c.beginPath();c.moveTo(r[0]-4,r[1]-3);c.lineTo(r[0]-4,r[1]+1.5);c.quadraticCurveTo(r[0],r[1]+5.4,r[0]+4,r[1]+1.5);c.lineTo(r[0]+4,r[1]-3);c.strokeStyle=OUT;c.lineWidth=3.6;c.lineCap='round';c.stroke();c.strokeStyle=D?'#57505c':'#6b7488';c.lineWidth=1.8;c.stroke();return}
  if(th>.12)return;let px=-G.uy,py=G.ux;const k=Math.hypot(px,py)||1;px/=k;py/=k;if(Math.abs(py)<.3){px=0;py=1}
  tF_beam(c,r[0]-px*4.2,r[1]-py*4.2,r[0]+px*4.2,r[1]+py*4.2,D?'#57505c':'#4d566b',1.6)}

/* ---------- the posts (billboards) ---------- */
/* a timber post: hewn square, grain, a pointed cap; the pivot post carries an iron band. Rotten and bound with bone in the dark */
function tF_timber(c,x,y,h,w,col,D,piv){c.save();c.translate(x,y);
  poly(c,[-w-3,1,-w-1.5,-3,-w+1,-2,w-1,-2.5,w+1.6,-3.4,w+3,1]);fs(c,D?'#2e2830':'#a29a8a',OUT,1.2);
  rr(c,-w,-h,2*w,h,1.2);fs(c,col);c.fillStyle='rgba(30,15,5,.3)';c.fillRect(w*.25,-h+1,w*.75-1,h-2);
  c.strokeStyle=D?'rgba(0,0,0,.5)':'rgba(70,40,15,.55)';c.lineWidth=.9;c.beginPath();c.moveTo(-w*.45,-3);c.lineTo(-w*.4,-h+5);c.moveTo(w*.05,-6);c.quadraticCurveTo(w*.3,-h*.5,w*.05,-h+3);c.moveTo(-w*.7,-h*.55);c.lineTo(-w*.2,-h*.55-2);
  if(D){c.moveTo(-w,-h*.3);c.lineTo(-w*.3,-h*.36);c.lineTo(-w*.1,-h*.28)}c.stroke();
  c.strokeStyle=D?'rgba(255,255,255,.07)':'rgba(255,230,190,.35)';c.lineWidth=1;c.beginPath();c.moveTo(-w+1,-2);c.lineTo(-w+1,-h+2);c.stroke();
  if(D){/* a jagged rotten top */poly(c,[-w-.5,-h+1,-w*.4,-h-3.5,0,-h-.5,w*.5,-h-5,w+.5,-h+1]);fs(c,'#2b1c12',OUT,1.2)}
  else{poly(c,[-w-1,-h+.5,w+1,-h+.5,0,-h-4.5]);fs(c,'#6b4423',OUT,1.3)}
  if(piv){rr(c,-w-.8,-h*.42,2*w+1.6,3,1);fs(c,D?'#2a2228':'#4d566b',OUT,1)}
  if(D){/* long bones lashed across it */c.strokeStyle=OUT;c.lineWidth=3.2;c.lineCap='round';c.beginPath();c.moveTo(-w-1.5,-h*.5);c.lineTo(w+1.5,-h*.36);c.moveTo(-w-1,-h*.34);c.lineTo(w+1,-h*.52);c.stroke();c.strokeStyle=BONE;c.lineWidth=1.6;c.stroke();
    if(piv)tF_skull(c,0,-h-5,.5,BONE,'#ff4a30')}
  c.restore()}
/* a stone pillar: plinth, coursed blocks, a cap; a gold ball for the customs house. Tomb stone in the dark */
function tF_pillar(c,x,y,h,w,D,big){const gold=big&&!D;c.save();c.translate(x,y);const st=D?'#5a5262':'#b3bac5';
  rr(c,-w-2,-7,2*w+4,7,1.5);fs(c,D?'#3a333e':'#959dab',OUT,1.4);
  rr(c,-w,-h,2*w,h-6,1);fs(c,st,OUT,1.6);c.fillStyle=D?'rgba(0,0,0,.3)':'rgba(45,45,95,.2)';c.fillRect(w*.3,-h+1,w*.7-1,h-8);
  c.strokeStyle=D?'rgba(0,0,0,.5)':'rgba(43,33,48,.32)';c.lineWidth=1.1;c.beginPath();let r=0;for(let yy=-13;yy>-h+3;yy-=7,r++){c.moveTo(-w+1,yy);c.lineTo(w-1,yy);const jx=(r%2?-w*.25:w*.35);c.moveTo(jx,yy);c.lineTo(jx,yy+7)}
  if(D){c.moveTo(-w*.4,-h+4);c.lineTo(w*.1,-h+10);c.lineTo(-w*.2,-h+15);c.lineTo(w*.3,-h+21)}c.stroke();
  c.strokeStyle=D?'rgba(200,220,210,.22)':'rgba(255,255,255,.5)';c.lineWidth=1.2;c.beginPath();c.moveTo(-w+1.2,-8);c.lineTo(-w+1.2,-h+2);c.stroke();
  rr(c,-w-2.4,-h-4,2*w+4.8,5,1.5);fs(c,D?'#57505c':'#cdd3dc',OUT,1.4);
  if(gold){poly(c,[-w,-h-4,w,-h-4,w*.5,-h-8,-w*.5,-h-8]);fs(c,'#a8862e',OUT,1.2);ell(c,0,-h-10.6,3.3,3.3);fs(c,'#f0c64a',OUT,1.3);c.fillStyle='#fff6c8';ell(c,-1,-h-11.8,1.1,1.1);c.fill()}
  else if(!D){poly(c,[-w-1,-h-4,w+1,-h-4,0,-h-11]);fs(c,'#8d97a8',OUT,1.3);poly(c,[1,-h-4,w+1,-h-4,0,-h-11]);c.fillStyle='rgba(45,45,95,.22)';c.fill()}
  else tF_skull(c,0,-h-8.4,.6,BONE,big?'#ff4a30':null)
  c.restore()}
/* a rough log post with a pike and a skull on top (the Bounty post); a rotting head in the dark */
function tF_log(c,x,y,h,D,t,ph){c.save();c.translate(x,y);
  poly(c,[-7,1,-5.5,-3,-2,-2,3,-2.6,6,-3.2,7.4,1]);fs(c,D?'#2e2830':'#8a8070',OUT,1.2);
  rr(c,-4.6,-h,9.2,h,3);fs(c,D?'#2b1f1a':'#6b4a32');c.fillStyle='rgba(20,10,5,.3)';c.fillRect(1.2,-h+2,3,h-3);
  c.strokeStyle=D?'rgba(0,0,0,.5)':'rgba(40,22,10,.6)';c.lineWidth=1;c.beginPath();c.moveTo(-2.4,-4);c.quadraticCurveTo(-3,-h*.5,-2,-h+4);c.moveTo(.6,-8);c.lineTo(1,-h*.6);c.moveTo(2.6,-h*.45);c.lineTo(2.2,-h+3);c.stroke();
  /* rope lashings */
  c.strokeStyle=D?'#7a6a52':'#c9a86a';c.lineWidth=1.3;c.beginPath();for(const yy of[-h*.3,-h*.3-2.4,-h+5,-h+7.4]){c.moveTo(-4.6,yy);c.lineTo(4.6,yy-1.2)}c.stroke();
  /* the pike and what is on it */
  line(c,0,-h+1,0,-h-15,OUT,2.8);line(c,0,-h+1,0,-h-15,D?'#3d3540':'#8d97a8',1.3);
  if(D){c.save();c.translate(0,-h-12);
    /* a rotting head: grey-green skin, lank hair, an open jaw, one ember eye */
    c.beginPath();c.moveTo(-4.6,-1);c.quadraticCurveTo(-5.4,-8.6,0,-8.8);c.quadraticCurveTo(5.4,-8.6,4.8,-1);c.quadraticCurveTo(4.2,4.4,0,5);c.quadraticCurveTo(-4,4.4,-4.6,-1);c.closePath();fs(c,ROT,OUT,1.3);
    c.strokeStyle='#1c1820';c.lineWidth=1.5;c.beginPath();c.moveTo(-4.6,-4);c.quadraticCurveTo(-6.4,1,-5.4,6);c.moveTo(-2,-8.4);c.quadraticCurveTo(-4.4,-3,-3.6,2);c.moveTo(4.4,-5);c.quadraticCurveTo(6,0,5.2,4.6);c.stroke();
    c.fillStyle='#1b0b0e';c.beginPath();c.ellipse(-1.8,-3,1.3,1.1,0,0,TAU);c.moveTo(3,-3);c.ellipse(1.9,-3,1.1,1.1,0,0,TAU);c.moveTo(-1.6,1.2);c.lineTo(1.8,1.2);c.lineTo(.8,3.6);c.lineTo(-.8,3.6);c.closePath();c.fill();
    c.fillStyle='#ff4a30';c.beginPath();c.arc(1.9,-3,.6,0,TAU);c.fill();drip(c,.6,4.4,3,1);c.restore()}
  else{poly(c,[-1.6,-h-14,1.6,-h-14,0,-h-19]);fs(c,'#cdd3dc',OUT,1);tF_skull(c,0,-h-11,.55)}
  c.restore()}

/* ---------- the arch over the road (L2, L3a): a slab in the road's frame, a little behind the bar ---------- */
/* returns the screen point on its top, in the middle (where an emblem or the scale stands) and its crown's underside (where a lantern hangs) */
function tF_archPts(G,l){const g0=G.bk*2.5,big=l>=3,H0=big?35:32,HC=big?44:40,HT=big?53:48,gm=g0+G.bk*3.5;return {top:G.U(gm,24,HT),crown:G.U(g0,24,HC),key:G.U(g0,24,(HC+HT)/2-1)}}
function tF_arch(c,G,l,D){const g0=G.bk*2.5,T=7,big=l>=3,w=6.5,H0=big?35:32,HC=big?44:40,HT=big?53:48;
  /* the top, seen from above */
  const A=G.U(g0,w,HT),B2=G.U(g0,48-w,HT),C=G.U(g0+G.bk*T,48-w,HT),E=G.U(g0+G.bk*T,w,HT);poly(c,[A[0],A[1],B2[0],B2[1],C[0],C[1],E[0],E[1]]);fs(c,D?'#6a626e':'#cbd1d9',OUT,1.4);
  /* the face, sheared into the gate's plane */
  const o=G.U(g0,0,0);c.save();c.transform(G.ux,G.uy,0,1,o[0],o[1]);
  const yc=-2*HC+H0;c.beginPath();c.moveTo(w,-HT);c.lineTo(48-w,-HT);c.lineTo(48-w,-H0);c.quadraticCurveTo(24,yc,w,-H0);c.closePath();fs(c,D?'#4b4450':'#aab2be',OUT,1.6);
  /* the voussoirs round the opening, the courses above */
  c.strokeStyle=D?'rgba(0,0,0,.5)':'rgba(43,33,48,.34)';c.lineWidth=1.1;c.beginPath();c.moveTo(w,-H0-5.5);c.quadraticCurveTo(24,yc-5.5,48-w,-H0-5.5);
  for(let i=1;i<8;i++){const u=i/8,x=(1-u)*(1-u)*w+2*u*(1-u)*24+u*u*(48-w),y=(1-u)*(1-u)*-H0+2*u*(1-u)*yc+u*u*-H0;if(Math.abs(u-.5)<.07)continue;c.moveTo(x,y);c.lineTo(x+(x-24)*.12,y-5.6)}
  for(let y=-H0-8;y>-HT+2;y-=5.5){c.moveTo(w,y);c.lineTo(48-w,y)}c.stroke();
  c.fillStyle=D?'rgba(0,0,0,.28)':'rgba(45,45,95,.16)';c.beginPath();c.moveTo(w,-H0);c.quadraticCurveTo(24,yc,48-w,-H0);c.lineTo(48-w,-H0-2.2);c.quadraticCurveTo(24,yc-2.2,w,-H0-2.2);c.closePath();c.fill();
  /* the keystone (gold on the customs house) */
  poly(c,[20.5,-HC+.8,27.5,-HC+.8,28.6,-HT-1.6,19.4,-HT-1.6]);fs(c,big?(D?'#6a5a32':'#e2b84d'):(D?'#57505c':'#cdd3dc'),OUT,1.3);
  c.restore();
}

/* ---------- the keeper in his window (billboard; origin = the window's sill middle) ---------- */
/* hat: 'felt' | 'kettle' | 'chaperon' | 'brim' */
function tF_keeper(c,t,hat,coat,duck,D){const b=Math.sin(t*2.2)*.4;
  if(duck){/* only the crown of his hat over the sill, and his fingers on it */
    c.fillStyle=D?'#1c1820':hat==='kettle'?'#9aa4b5':hat==='chaperon'?'#a3262a':hat==='brim'?'#3a2a22':'#5a4632';ell(c,0,-1.2,4.4,2.4);c.fill();c.strokeStyle=OUT;c.lineWidth=1;c.stroke();
    c.fillStyle=D?BONE2:'#eec39a';c.beginPath();for(const x of[-4.4,-2.8,2.8,4.4]){c.moveTo(x+.8,-.4);c.ellipse(x,-.4,.8,1,0,0,TAU)}c.fill();return}
  /* shoulders and coat */
  rr(c,-5.2,-4.6+b,10.4,5,2.4);fs(c,coat,OUT,1.2);
  /* the head */
  const hy=-8.2+b;ell(c,0,hy,3.6,3.7);fs(c,D?BONE:'#eec39a',OUT,1.2);
  if(D){c.fillStyle='#1b0b0e';c.beginPath();c.ellipse(-1.4,hy-.2,1.1,1.3,0,0,TAU);c.moveTo(2.5,hy-.2);c.ellipse(1.4,hy-.2,1.1,1.3,0,0,TAU);c.moveTo(-.5,hy+1.2);c.lineTo(.5,hy+1.2);c.lineTo(0,hy+.4);c.closePath();c.fill();
    c.fillStyle='#ff3b2f';c.beginPath();c.arc(-1.4,hy-.2,.55,0,TAU);c.moveTo(1.95,hy-.2);c.arc(1.4,hy-.2,.55,0,TAU);c.fill();c.strokeStyle=OUT;c.lineWidth=.7;c.beginPath();c.moveTo(-1.6,hy+2.3);c.lineTo(1.6,hy+2.3);for(const x of[-1,0,1]){c.moveTo(x,hy+1.8);c.lineTo(x,hy+2.8)}c.stroke()}
  else{const bl=Math.sin(t*.9)>.96;c.fillStyle='#1b1020';c.beginPath();if(bl){c.rect(-2.1,hy-.3,1.4,.5);c.rect(.7,hy-.3,1.4,.5)}else{c.ellipse(-1.4,hy-.2,.62,.8,0,0,TAU);c.moveTo(2,hy-.2);c.ellipse(1.4,hy-.2,.62,.8,0,0,TAU)}c.fill();
    c.strokeStyle='#5a3a24';c.lineWidth=1.1;c.beginPath();c.moveTo(-2.2,hy+1.7);c.quadraticCurveTo(0,hy+.9,2.2,hy+1.7);c.stroke()}
  /* the hat */
  if(hat==='kettle'){c.beginPath();c.moveTo(-5.6,hy-1.6);c.quadraticCurveTo(0,hy-.4,5.6,hy-1.6);c.lineTo(3.4,hy-3);c.quadraticCurveTo(3.4,hy-6.6,0,hy-6.8);c.quadraticCurveTo(-3.4,hy-6.6,-3.4,hy-3);c.closePath();fs(c,D?'#3d3540':'#9aa4b5',OUT,1.2)}
  else if(hat==='chaperon'){c.beginPath();c.moveTo(-4.4,hy-1.2);c.quadraticCurveTo(-5.6,hy-6,-1,hy-6.6);c.quadraticCurveTo(5,hy-7.4,6.4,hy-3.6);c.quadraticCurveTo(4,hy-3.4,4.2,hy-1.2);c.closePath();fs(c,D?'#5e0a0e':'#a3262a',OUT,1.2)}
  else if(hat==='brim'){c.beginPath();c.ellipse(0,hy-2.4,6.6,1.7,0,0,TAU);c.moveTo(-3.4,hy-2.6);c.lineTo(-2.8,hy-6.4);c.quadraticCurveTo(0,hy-7.4,2.8,hy-6.4);c.lineTo(3.4,hy-2.6);fs(c,D?'#1c1820':'#3a2a22',OUT,1.1)}
  else{c.beginPath();c.moveTo(-5,hy-2);c.quadraticCurveTo(0,hy-3.2,5,hy-2);c.lineTo(3,hy-3.2);c.quadraticCurveTo(2.4,hy-6.6,0,hy-6.6);c.quadraticCurveTo(-2.6,hy-6.6,-3,hy-3.2);c.closePath();fs(c,D?'#2a2228':'#5a4632',OUT,1.2)}}
/* his arm out to the road with the coin (drawn outside the window's clip). rx,ry = the way to the road */
function tF_reach(c,reach,rx,ry,coat,D){if(reach<=.05)return;const L=3+reach*7,ex=rx*L,ey=-2.4+ry*L*.6;line(c,rx*2.5,-2.6,ex,ey,OUT,3.6);line(c,rx*2.5,-2.6,ex,ey,coat,2);ell(c,ex,ey,1.6,1.6);fs(c,D?BONE2:'#eec39a',OUT,.9);
  if(!D){ell(c,ex,ey-2.4,2,2);fs(c,'#f4c542','#7a5207',1);glow(c,ex,ey-2.4,8+reach*5,'255,215,110',.7*reach)}else{ell(c,ex,ey-2.4,1.9,1.9);fs(c,'#a8923a','#3a2a12',1)}}

/* ---------- the booths (billboards; origin = the booth's foot; the road is toward rx,ry) ---------- */
/* L1: a plank hut with a thatched roof, a lantern, the coin sign, a strongbox */
function tF_booth1(c,t,st,rx,ry,fire,p){if(p==='a'){
  rr(c,6,-6,9,6,1.2);fs(c,'#7a4a26',OUT,1.2);line(c,6.5,-3.4,14.5,-3.4,'#4d566b',1.2);c.fillStyle='#f4c542';c.fillRect(9.7,-4.6,1.6,2);
  rr(c,-11,-21,22,21,1.5);fs(c,'#b57d47');
  c.fillStyle='rgba(40,20,5,.22)';c.fillRect(4,-20,6.4,19.4);
  c.strokeStyle='rgba(70,40,15,.5)';c.lineWidth=1;c.beginPath();for(const x of[-7,-3,1,5,8.5]){c.moveTo(x,-.8);c.lineTo(x,-20)}c.stroke();
  rr(c,-11.6,-3,23.2,3,1);fs(c,'#8a8070',OUT,1.1);
  c.beginPath();c.rect(-10.6,-17.5,3.4,10);c.rect(5.2,-17.5,3.4,10);fs(c,'#4f7a3a',OUT,1.1);
  rr(c,-7,-17.5,12,10,1.5);fs(c,'#2c1d18',OUT,1.4)}if(p==='K'){glow(c,-1,-12,9,'255,190,90',.38+.08*Math.sin(t*7.3));
  tF_win(c,-7,-17.5,12,10,()=>{c.translate(-1,-7.5);tF_keeper(c,t,'felt','#4f7a3a',st.duck,false)});
  if(!st.duck){c.save();c.translate(-1,-7.5);tF_reach(c,fire,rx,ry,'#4f7a3a',false);c.restore()}
  }if(p==='b'){rr(c,-8.4,-8.6,14.8,2.6,1);fs(c,'#8c5c30',OUT,1.1);
  c.beginPath();c.moveTo(-15.5,-18.5);c.quadraticCurveTo(-7,-20.5,0,-19.8);c.quadraticCurveTo(8,-20.5,15.5,-18.5);c.lineTo(8,-33);c.quadraticCurveTo(0,-35.5,-8,-33);c.closePath();fs(c,'#d9ae55');
  c.fillStyle='rgba(120,70,10,.22)';c.beginPath();c.moveTo(3,-19.6);c.quadraticCurveTo(9,-20.3,15.5,-18.5);c.lineTo(8,-33);c.lineTo(3,-34);c.closePath();c.fill();
  c.strokeStyle='rgba(130,85,20,.6)';c.lineWidth=.9;c.beginPath();for(let i=-6;i<=6;i++){c.moveTo(i*2.3,-20.4);c.lineTo(i*1.2,-33.4+Math.abs(i)*.15)}c.moveTo(-12,-23);c.quadraticCurveTo(0,-25,12,-23);c.moveTo(-10,-28);c.quadraticCurveTo(0,-30,10,-28);c.stroke();
  line(c,-8,-33.4,8,-33.4,OUT,3);line(c,-8,-33.4,8,-33.4,'#a8823f',1.6);
  line(c,11,-17,15,-17,OUT,2.4);line(c,11,-17,15,-17,'#4d566b',1.2);line(c,-11,-15,-16,-15,OUT,2.4);line(c,-11,-15,-16,-15,'#5b3a22',1.2)}
  if(p==='L'){c.save();c.translate(15,-17);c.rotate(Math.sin(t*1.7)*.06);line(c,0,0,0,2,OUT,1);rr(c,-2.4,2,4.8,6,1.2);fs(c,'#ffd27a',OUT,1.2);line(c,-2.4,4.8,2.4,4.8,OUT,.8);c.restore();
  glow(c,15,-12,13,'255,190,90',.45+.12*Math.sin(t*5.1));
  c.save();c.translate(-16,-15);c.rotate(Math.sin(t*1.8)*.14+fire*Math.sin(t*20)*.2);line(c,0,0,0,2.4,OUT,1);ell(c,0,6.4,4,4);fs(c,'#f4c542','#7a5207',1.4);ell(c,0,6.4,2,2);c.strokeStyle='#b8860b';c.lineWidth=1;c.stroke();c.restore()}}
/* L2: a stone guardhouse with a slate roof, a chimney, a blue pennant, a door and a lantern */
function tF_booth2(c,t,st,rx,ry,fire,p){if(p==='a'){
  rr(c,-13,-26,26,26,1.5);fs(c,'#b6bcc6');c.fillStyle='rgba(45,45,95,.18)';c.fillRect(5,-25,7.4,24.4);
  c.strokeStyle='rgba(43,33,48,.3)';c.lineWidth=1.1;c.beginPath();let r=0;for(let y=-6.5;y>-25;y-=6.5,r++){c.moveTo(-12.4,y);c.lineTo(12.4,y);for(let x=-9+(r%2)*4.5;x<12;x+=9){c.moveTo(x,y);c.lineTo(x,y+6.5)}}c.stroke();
  rr(c,-14,-4,28,4,1);fs(c,'#8d97a8',OUT,1.2);
  /* the door, arched, iron-studded */
  c.beginPath();c.moveTo(-11,-.5);c.lineTo(-11,-12);c.arc(-7,-12,4,Math.PI,0);c.lineTo(-3,-.5);c.closePath();fs(c,'#6b4423',OUT,1.3);
  c.strokeStyle='rgba(30,15,5,.6)';c.lineWidth=.9;c.beginPath();c.moveTo(-7,-1);c.lineTo(-7,-15.6);c.moveTo(-11,-5);c.lineTo(-3,-5);c.moveTo(-11,-10.5);c.lineTo(-3,-10.5);c.stroke();
  /* the window and the guard */
  rr(c,0,-20.5,10,11,1.5);fs(c,'#2c1d18',OUT,1.4)}if(p==='K'){glow(c,5,-15,9,'255,190,90',.35+.08*Math.sin(t*6.1));
  tF_win(c,0,-20.5,10,11,()=>{c.translate(5,-9.5);tF_keeper(c,t,'kettle','#2f5f9a',st.duck,false)});
  if(!st.duck){c.save();c.translate(5,-9.5);tF_reach(c,fire,rx,ry,'#2f5f9a',false);c.restore()}
  }if(p==='b'){rr(c,-1,-10.5,12,2.6,1);fs(c,'#8d97a8',OUT,1.1);
  /* the chimney and its smoke */
  rr(c,6,-45,6.5,12,1);fs(c,'#a3aab6',OUT,1.3);rr(c,5.2,-47,8.1,3,1);fs(c,'#7c8698',OUT,1.1);
  /* the slate roof */
  poly(c,[-17.5,-24.5,17.5,-24.5,10,-39.5,-10,-39.5]);fs(c,'#5f6b85');poly(c,[3,-24.5,17.5,-24.5,10,-39.5,3,-39.5]);c.fillStyle='rgba(20,20,50,.2)';c.fill();
  c.strokeStyle='rgba(20,20,40,.35)';c.lineWidth=1;c.beginPath();for(const y of[-29.5,-34.5]){const k=(y+24.5)/-15;c.moveTo(-17.5+k*7.5,y);c.lineTo(17.5-k*7.5,y)}for(let i=-4;i<=4;i++){c.moveTo(i*4,-24.5);c.lineTo(i*2.3,-39.5)}c.stroke();
  line(c,-10,-39.5,10,-39.5,OUT,3.2);line(c,-10,-39.5,10,-39.5,'#4a5266',1.8);
  line(c,-6,-39.5,-6,-55,OUT,2.4);line(c,-6,-39.5,-6,-55,'#5b3a22',1.2);
  /* the lantern by the door */
  line(c,-13,-17,-16.5,-17,OUT,2.4);line(c,-13,-17,-16.5,-17,'#4d566b',1.2);rr(c,-19,-16,5,6.4,1.3);fs(c,'#ffd27a',OUT,1.2)}
  if(p==='L'){c.fillStyle='rgba(235,235,240,.5)';c.beginPath();for(let i=0;i<3;i++){const u=(t*.45+i/3)%1;c.moveTo(9+u*7+Math.sin(t*2+i)*1.5+2.4+u*3,-50-u*16);c.arc(9+u*7+Math.sin(t*2+i)*1.5,-50-u*16,2.4+u*3,0,TAU)}c.fill();
    flag(c,-6,-55,t,'#2f72b3',13,7);glow(c,-16.5,-13,12,'255,190,90',.45+.12*Math.sin(t*5.7))}}
/* L3a: the customs house: stone below, timber-framed above, red tiles and a gold coin on top, a counter under an awning, coin chests */
function tF_booth3(c,t,st,rx,ry,fire,p){if(p==='a'){
  /* coin chests at the foot */
  for(const q of[[12,0],[-19,1]]){rr(c,q[0],q[1]-6.5,9,6.5,1.2);fs(c,'#7a4a26',OUT,1.2)}
  c.strokeStyle='#e2b84d';c.lineWidth=1.3;c.beginPath();for(const q of[[12,0],[-19,1]]){c.moveTo(q[0]+.6,q[1]-3.8);c.lineTo(q[0]+8.4,q[1]-3.8);c.moveTo(q[0]+2.4,q[1]-6.3);c.lineTo(q[0]+2.4,q[1]-.3);c.moveTo(q[0]+6.6,q[1]-6.3);c.lineTo(q[0]+6.6,q[1]-.3)}c.stroke();
  ell(c,16.5,-8,3.6,1.5);fs(c,'#f4c542','#7a5207',1);
  /* the ground floor */
  rr(c,-15,-21,30,21,1.5);fs(c,'#b6bcc6');c.fillStyle='rgba(45,45,95,.18)';c.fillRect(6,-20,8.4,19.4);
  c.strokeStyle='rgba(43,33,48,.3)';c.lineWidth=1.1;c.beginPath();let r=0;for(let y=-6.5;y>-20;y-=6.5,r++){c.moveTo(-14.4,y);c.lineTo(14.4,y);for(let x=-10+(r%2)*4.5;x<14;x+=9){c.moveTo(x,y);c.lineTo(x,y+6.5)}}c.stroke();
  rr(c,-16,-4,32,4,1);fs(c,'#8d97a8',OUT,1.2);
  /* the counter window, the officer, coins on the counter */
  rr(c,-12,-17,16,10.5,1.2);fs(c,'#2c1d18',OUT,1.4)}if(p==='K'){glow(c,-4,-12,10,'255,200,100',.4+.08*Math.sin(t*5.3));
  tF_win(c,-12,-17,16,10.5,()=>{c.translate(-4,-6.5);tF_keeper(c,t,'chaperon','#7a2a4a',st.duck,false);c.fillStyle='#e8bd92';c.fillRect(1.5,-6.6+Math.sin(t*2.2)*.4,2.6,.9)});
  if(!st.duck){c.save();c.translate(-4,-6.5);tF_reach(c,fire,rx,ry,'#7a2a4a',false);c.restore()}
  }if(p==='b'){rr(c,-13.5,-7.5,19,2.8,1);fs(c,'#8c5c30',OUT,1.1);
  c.fillStyle='#f4c542';c.strokeStyle='#7a5207';c.lineWidth=.9;c.beginPath();for(const q of[[-11.5,3],[-8.6,2],[1.2,4]])for(let k=0;k<q[1];k++)c.rect(q[0],-8.6-k*1.4,2.6,1.3);c.fill();c.stroke();
  /* the awning, red and gold */
  poly(c,[-14,-19,6,-19,8.5,-15.2,-16.5,-15.2]);fs(c,'#b8392f',OUT,1.3);c.fillStyle='#f0c64a';c.beginPath();for(let i=0;i<4;i++){const x=-13+i*5.4;c.moveTo(x,-19);c.lineTo(x+2.7,-19);c.lineTo(x+2.7-.6,-15.2);c.lineTo(x-.6-.8,-15.2);c.closePath()}c.fill();
  /* the door */
  rr(c,7,-14,6,14,1);fs(c,'#6b4423',OUT,1.2);
  /* the upper storey, timber-framed, a lit window */
  rr(c,-16.5,-37,33,16.5,1);fs(c,'#efe2c2');c.fillStyle='rgba(90,60,20,.16)';c.fillRect(6,-36.4,9.8,15.4);
  c.strokeStyle='#6b4423';c.lineWidth=2;c.beginPath();c.moveTo(-16,-29);c.lineTo(16,-29);for(const x of[-10,-1,8]){c.moveTo(x,-36.6);c.lineTo(x,-21)}c.moveTo(-10,-29);c.lineTo(-1,-36.6);c.moveTo(8,-29);c.lineTo(16,-36.4);c.stroke();
  rr(c,-7.4,-34.5,5,4.8,1);fs(c,'#ffd27a',OUT,1.1)}if(p==='W')glow(c,-4.9,-32,8,'255,200,100',.35+.1*Math.sin(t*3.3));
  if(p==='c'){rr(c,-17.5,-22.2,35,2.6,1);fs(c,'#5b3a22',OUT,1.2);
  /* the tile roof and the coin on its ridge */
  poly(c,[-20.5,-36,20.5,-36,12,-52,-12,-52]);fs(c,'#a8483a');poly(c,[4,-36,20.5,-36,12,-52,4,-52]);c.fillStyle='rgba(60,10,10,.22)';c.fill();
  c.strokeStyle='rgba(60,10,10,.42)';c.lineWidth=1;c.beginPath();for(const y of[-40,-44,-48]){const k=(y+36)/-16;c.moveTo(-20.5+k*8.5,y);c.lineTo(20.5-k*8.5,y)}for(let i=-5;i<=5;i++){c.moveTo(i*3.8,-36);c.lineTo(i*2.2,-52)}c.stroke();
  line(c,-12,-52,12,-52,OUT,3.2);line(c,-12,-52,12,-52,'#e2b84d',1.8);
  line(c,0,-52,0,-58,OUT,2.4);line(c,0,-52,0,-58,'#a8862e',1.2);ell(c,0,-61.5,4.2,4.2);fs(c,'#f0c64a',OUT,1.4);ell(c,0,-61.5,2.2,2.2);c.strokeStyle='#b8860b';c.lineWidth=1;c.stroke()}
  /* a glint that runs over the coin */
  const g=(t*.7)%1;if(p==='G'&&g<.25){c.fillStyle='rgba(255,255,255,.9)';c.beginPath();const gx=-2+g*16,gy=-63+g*4;c.moveTo(gx,gy-2.4);c.lineTo(gx+.6,gy);c.lineTo(gx,gy+2.4);c.lineTo(gx-.6,gy);c.closePath();c.moveTo(gx-2.4,gy);c.lineTo(gx,gy+.6);c.lineTo(gx+2.4,gy);c.lineTo(gx,gy-.6);c.closePath();c.fill()}}
/* L3b: the bounty shack: rough dark planks, oxblood shingles, posters on the wall, a horned skull over the door, a torch, a sack of gold */
function tF_booth4(c,t,st,rx,ry,fire,p){if(p==='a'){
  /* the sack of bounty gold */
  c.beginPath();c.moveTo(11,0);c.quadraticCurveTo(9.5,-6.5,13.5,-8);c.lineTo(15.5,-8);c.quadraticCurveTo(19.5,-6.5,18,0);c.closePath();fs(c,'#b89360',OUT,1.2);line(c,12.6,-7,16.4,-7.4,'#7a4a26',1.3);ell(c,14.5,-9.2,2.2,1.3);fs(c,'#f4c542','#7a5207',.9);
  /* the walls */
  rr(c,-14,-24,28,24,1);fs(c,'#6b4a3a');c.fillStyle='rgba(20,8,5,.25)';c.fillRect(5,-23.4,8.4,23);
  c.strokeStyle='rgba(25,12,8,.55)';c.lineWidth=1;c.beginPath();for(const x of[-10,-5.6,-1,3.6,8.2]){c.moveTo(x,-.8);c.lineTo(x+.4,-23.4)}c.stroke();
  /* the door: a hide hung across it */
  rr(c,-12,-15,8,15,1);fs(c,'#1e1412',OUT,1.3);c.beginPath();c.moveTo(-12,-15);c.lineTo(-4,-15);c.lineTo(-4.4,-6);c.quadraticCurveTo(-8,-3,-11.4,-7);c.closePath();fs(c,'#a07a50',OUT,1.1);
  /* posters on the wall (a skull drawn on one, a red price on each) */
  c.beginPath();c.rect(4,-21.5,7,8.6);c.rect(-2.4,-8.8,6.4,7.4);fs(c,'#ecdcb4',OUT,1);
  c.strokeStyle='#b52a26';c.lineWidth=1.1;c.beginPath();c.moveTo(5,-14.4);c.lineTo(10,-14.4);c.moveTo(-1.6,-2.8);c.lineTo(3.2,-2.8);c.stroke();
  c.fillStyle='#3a2a22';c.beginPath();c.arc(7.5,-18.6,1.8,0,TAU);c.rect(6.6,-17.4,1.8,1.4);c.moveTo(.8,-6.8);c.arc(.8,-6.8,1.5,0,TAU);c.fill();
  /* the window and the hunter */
  rr(c,-2,-21.5,5.4,9.5,1);fs(c,'#1e1412',OUT,1.2);
  /* the roof: oxblood shingles, ragged */
  poly(c,[-18,-22.5,18,-22.5,8,-38,-8,-38]);fs(c,'#6a2c2c');poly(c,[3,-22.5,18,-22.5,8,-38,3,-38]);c.fillStyle='rgba(20,0,0,.25)';c.fill();
  c.strokeStyle='rgba(20,0,0,.45)';c.lineWidth=1;c.beginPath();for(const y of[-27.5,-32.5]){const k=(y+22.5)/-15.5;c.moveTo(-18+k*10,y);c.lineTo(18-k*10,y)}for(let i=-5;i<=5;i++){c.moveTo(i*3.4,-22.5);c.lineTo(i*3.4+.5,-24.6)}c.stroke();
  line(c,-8,-38,8,-38,OUT,3);line(c,-8,-38,8,-38,'#3a1a1c',1.6);
  /* a horned skull over the door */
  c.strokeStyle=OUT;c.lineWidth=3;c.beginPath();c.moveTo(-10.6,-18.6);c.quadraticCurveTo(-15,-20,-15.4,-24.4);c.moveTo(-5.4,-18.6);c.quadraticCurveTo(-1,-20,-.6,-24.4);c.stroke();c.strokeStyle='#e6dcc0';c.lineWidth=1.5;c.stroke();
  tF_skull(c,-8,-17.6,.5);
  /* the torch */
  line(c,-14,-12,-17.5,-18,OUT,3);line(c,-14,-12,-17.5,-18,'#5b3a22',1.6)}
  if(p==='T'){const f=.7+.3*Math.sin(t*11)*Math.sin(t*3.7);glow(c,-18,-22,14,'255,140,40',.45*f+.2);
  c.fillStyle='#ff9a3c';c.beginPath();c.moveTo(-15.6,-18.5);c.quadraticCurveTo(-15,-23,-18.4,-25.5-f*2);c.quadraticCurveTo(-19,-22,-20.4,-20);c.quadraticCurveTo(-19.6,-18,-15.6,-18.5);c.fill();
  c.fillStyle='#ffe08a';c.beginPath();c.moveTo(-16.4,-18.8);c.quadraticCurveTo(-16.4,-21.6,-18,-23-f);c.quadraticCurveTo(-18.8,-20.6,-19,-19.2);c.closePath();c.fill()}
  /* the hunter at a hatch in the roof's gable: wide brim, red scarf */
  if(p==='b'){rr(c,-5,-36.5,10,9,1);fs(c,'#1e1412',OUT,1.2);glow(c,0,-32,8,'255,160,70',.3)}if(p==='K'){
  tF_win(c,-5,-36.5,10,9,()=>{c.translate(0,-27.5);tF_keeper(c,t,'brim','#8a2a26',st.duck,false)});
  if(!st.duck){c.save();c.translate(0,-27.5);tF_reach(c,fire,rx,ry,'#8a2a26',false);c.restore()}
  }if(p==='c'){rr(c,-6,-28.4,12,2.2,1);fs(c,'#4a3020',OUT,1);poly(c,[-7.6,-35.6,7.6,-35.6,0,-42]);fs(c,'#6a2c2c',OUT,1.3)}}

/* ---------- the arch's crown: a lantern (L2), the great scale (L3a); the bounty board (L3b) ---------- */
function tF_lantern(c,x,y,t,D){const sw=Math.sin(t*1.6)*.08;c.save();c.translate(x,y);c.rotate(sw);line(c,0,0,0,3.5,OUT,1.2);
  rr(c,-2.6,3.5,5.2,6.6,1.4);fs(c,D?'#9cffb0':'#ffd27a',OUT,1.3);line(c,-3.2,3.6,3.2,3.6,OUT,1.6);line(c,0,3.8,0,10,'rgba(43,33,48,.7)',.8);c.restore();
  glow(c,x,y+7,D?13:10,D?'110,255,150':'255,195,95',(D?.5:.32)+.1*Math.sin(t*5.3))}
function tF_scale(c,x,y,t,fire,D,part){const tilt=Math.sin(t*1.2)*.07+fire*.3,brass=D?'#7a6a3a':'#d9ac3c',dk=D?'#4a3f26':'#9a7420';
  if(part==='base'){rr(c,x-5,y-3,10,4,1);fs(c,dk,OUT,1.2);
  line(c,x,y-2,x,y-25,OUT,3.6);line(c,x,y-2,x,y-25,brass,1.8);return}
  c.save();c.translate(x,y-25);c.rotate(tilt);
  line(c,-14,0,14,0,OUT,3.8);line(c,-14,0,14,0,brass,2);
  c.restore();
  const ex=13*Math.cos(tilt),ey=13*Math.sin(tilt),lx=x-ex,ly=y-25-ey,rx2=x+ex,ry2=y-25+ey;
  /* chains and pans */
  c.strokeStyle=OUT;c.lineWidth=.9;c.beginPath();for(const p of[[lx,ly],[rx2,ry2]]){c.moveTo(p[0],p[1]);c.lineTo(p[0]-4.6,p[1]+10);c.moveTo(p[0],p[1]);c.lineTo(p[0]+4.6,p[1]+10)}c.stroke();
  /* what is weighed: coins against a sack of goods (a heart against gold in the dark) */
  if(D){ell(c,lx,ly+7.6,3.4,3.2);fs(c,MEAT2,OUT,1.1);glow(c,lx,ly+7,10,'255,40,30',.55+.2*Math.sin(t*4));drip(c,lx,ly+10.4,3+Math.sin(t*3),1)}
  else{c.beginPath();c.moveTo(lx-3,ly+10);c.quadraticCurveTo(lx-3.6,ly+4,lx-1,ly+3.4);c.lineTo(lx+1,ly+3.4);c.quadraticCurveTo(lx+3.6,ly+4,lx+3,ly+10);c.closePath();fs(c,'#c9a46a',OUT,1.1)}
  c.fillStyle=D?'#a8923a':'#f4c542';c.strokeStyle=D?'#4a3f26':'#7a5207';c.lineWidth=.8;c.beginPath();for(let k=0;k<3;k++)c.rect(rx2-2.6+k*.4,ry2+8.4-k*1.5,5.2,1.4);c.fill();c.stroke();
  c.beginPath();for(const p of[[lx,ly],[rx2,ry2]]){c.moveTo(p[0]-5.6,p[1]+10);c.quadraticCurveTo(p[0],p[1]+15,p[0]+5.6,p[1]+10);c.closePath()}fs(c,brass,OUT,1.2);
  /* the finial */
  ell(c,x,y-27.4,2.6,2.6);fs(c,brass,OUT,1.2);if(!D){c.fillStyle='#fff6c8';ell(c,x-.8,y-28.2,.9,.9);c.fill()}}
function tF_board(c,x,y,t,D){c.save();c.translate(x,y);
  c.strokeStyle=D?'#7a6a52':'#c9a86a';c.lineWidth=1.1;c.beginPath();c.moveTo(-9,0);c.lineTo(-10,3.5);c.moveTo(9,0);c.lineTo(10,3.5);c.stroke();
  rr(c,-13,3.5,26,15,1.5);fs(c,D?'#2b1f1a':'#6b4a32',OUT,1.6);c.strokeStyle=D?'rgba(0,0,0,.5)':'rgba(30,15,8,.5)';c.lineWidth=.9;c.beginPath();c.moveTo(-12.4,8.5);c.lineTo(12.4,8.5);c.moveTo(-12.4,13.5);c.lineTo(12.4,13.5);c.stroke();
  /* three wanted posters */
  c.beginPath();c.rect(-11.4,5,7,11.4);c.rect(-3.4,4.6,7,12);c.rect(4.6,5.4,6.8,11);fs(c,D?'#b8ac8c':'#efe0b8',OUT,.9);
  c.fillStyle=D?'#2a1a1a':'#3a2a22';c.beginPath();for(const q of[[-7.9,9.4],[.1,9.2],[8,9.8]]){c.moveTo(q[0]+2,q[1]);c.arc(q[0],q[1],2,0,TAU);c.rect(q[0]-1.1,q[1]+1.4,2.2,1.2)}c.fill();
  c.strokeStyle=D?'#8e1b1f':'#b52a26';c.lineWidth=1.2;c.beginPath();for(const q of[[-7.9,14.2],[.1,14.6],[8,14.2]]){c.moveTo(q[0]-2.4,q[1]);c.lineTo(q[0]+2.4,q[1])}if(D){c.moveTo(-10.6,6);c.lineTo(-5,15.6);c.moveTo(-5,6);c.lineTo(-10.6,15.6)}c.stroke();
  if(D){c.fillStyle='rgba(150,15,20,.7)';c.beginPath();c.ellipse(5.6,12.6,2.2,2.8,.3,0,TAU);c.fill();drip(c,6,15,3,1)}
  c.restore()}

/* ---------- the gate, both worlds ---------- */
/* the gate is a list of layers in depth order. A still layer depends only on l, br, the world and the road's angle (part of the picture's key);
   runs of still layers are drawn once (tw_still), live ones every time. The resting bar (fire 0, not broken) never changes, so it is still too. */
function tF_run(c,L){const still=typeof tw_still==='function'?tw_still:(c,id,fn)=>{c.save();try{fn(c)}finally{c.restore()}};let i=0;
  while(i<L.length){if(L[i][0]){const run=[];let id='';while(i<L.length&&L[i][0]){run.push(L[i][2]);id+=(id?'+':'')+L[i][1];i++}
      still(c,id,x=>{for(const f of run){x.save();x.lineCap='round';x.lineJoin='round';f(x);x.restore()}})}
    else{const f=L[i][2];c.save();c.lineCap='round';c.lineJoin='round';f(c);c.restore();i++}}}
function tF_gate(c,l,st,D){const t=st.t||0,B=l>=3&&st.br==='b',G=tF_geo(st),broke=!!st.broke,fire=broke?0:clamp(st.fire||0,0,1),th=fire*1.15,idle=!broke&&th===0;
  const behind=G.bt[1]<0,rx=G.ux,ry=G.uy,L=[],S=(id,f)=>L.push([1,id,f]),V=(id,f)=>L.push([0,id,f]),k=B?3:l-1;
  /* the booth in its parts, in order: lower case still, upper case live (the keeper and his window's light, flames, lanterns, smoke, a crow) */
  const parts=(D?['aKbLc','aKbRc','aKbGcW','aFbKc']:['aKbL','aKbL','aKbWcG','aTbKc'])[k];
  const booth=()=>{for(const p of parts){const f=x=>{x.translate(G.bt[0],G.bt[1]);if(D)tF_dbooth(x,l,B,t,st,rx,ry,fire,p);else[tF_booth1,tF_booth2,tF_booth3,tF_booth4][k](x,t,st,rx,ry,fire,p)};(p===p.toLowerCase()?S:V)('b'+p,f)}};
  S('gnd',x=>tF_ground(x,G,l,B,D,th,broke,'g'));(idle?S:V)('bsh',x=>tF_ground(x,G,l,B,D,th,broke,'s'));
  if(behind)booth();
  const far1=G.p1[1]<G.p2[1]-.01,ps=far1?[[G.p1,1],[G.p2,0]]:[[G.p2,0],[G.p1,1]];
  const post=(q,id)=>{const p=q[0];S(id,x=>{if(l===1)tF_timber(x,p[0],p[1],q[1]?36:32,q[1]?4.8:4.3,D?'#3a2a1c':'#8c5c30',D,q[1]);else if(B)tF_log(x,p[0],p[1],50,D,t,q[1]*2);else tF_pillar(x,p[0],p[1],l>=3?53:48,6.5,D,l>=3)});
    /* the ember eye of the head on the pike glows and fades */
    if(B&&D)V(id+'e',x=>glow(x,p[0]+1.9,p[1]-65,6.5,'255,40,30',.55+.2*Math.sin(t*3+q[1]*2)))};
  post(ps[0],'pf');
  /* what spans the road above the bar */
  if(l>=2&&!B){const A=tF_archPts(G,l);
    S('arch',x=>{tF_arch(x,G,l,D);if(l>=3)tF_scale(x,A.top[0],A.top[1],t,fire,D,'base');else if(D)tF_skull(x,A.key[0],A.key[1]+.6,.5,BONE,'#9cffd8');else{ell(x,A.key[0],A.key[1],3.6,3.6);fs(x,'#f0c64a',OUT,1.3);x.strokeStyle='#b8860b';x.lineWidth=1;ell(x,A.key[0],A.key[1],1.8,1.8);x.stroke()}});
    if(l>=3)V('scale',x=>tF_scale(x,A.top[0],A.top[1],t,fire,D,'top'));
    V('lan',x=>{tF_lantern(x,A.crown[0],A.crown[1],t,D);if(D&&l===2)tF_crow(x,A.top[0]+5,A.top[1]+.5,t,2.2,-1)})}
  if(B)S('beam',x=>{const a=G.U(G.bk*2.5,-4,47),b=G.U(G.bk*2.5,52,47),m=G.U(G.bk*2.5,24,47);tF_beam(x,a[0],a[1],b[0],b[1],D?'#2b1f1a':'#6b4a32',5);
    x.strokeStyle=D?'rgba(0,0,0,.5)':'rgba(30,15,8,.5)';x.lineWidth=1;x.beginPath();x.moveTo(a[0]+1,a[1]-1);x.lineTo(b[0]+1,b[1]-1);x.stroke();tF_board(x,m[0],m[1]+1,t,D)});
  post(ps[1],'pn');
  S('crb',x=>tF_cradle(x,G,D,false,th));
  if(broke)V('bar',x=>tF_broke(x,G,l,B,D));else(idle?S:V)('bar',x=>tF_bar(x,G,th,l,B,D,t));
  if(th<=.12)(idle?S:V)('crf',x=>tF_cradle(x,G,D,true,th));
  if(!behind)booth();
  tF_run(c,L)}

/* ---------- the dead world ---------- */
/* a crow on a perch (origin = its feet), bobbing and turning its head */
function tF_crow(c,x,y,t,ph,f){const k=Math.sin(t*1.7+ph),peck=Math.max(0,Math.sin(t*.9+ph*2))>.92?2:0;c.save();c.translate(x,y);c.scale(f||1,1);
  c.beginPath();c.moveTo(-5.6,-2.6);c.quadraticCurveTo(-3,-7.6,2,-6.4);c.quadraticCurveTo(4.2,-9.6+peck,6.6,-8+peck);c.quadraticCurveTo(7.6,-5.6+peck,5,-4.6);c.quadraticCurveTo(4,-1,0,-.6);c.lineTo(-7.6,1.2);c.closePath();fs(c,'#15121a',OUT,1);
  poly(c,[6.6,-8.2+peck,9.6,-7.2+peck+k*.4,6.6,-6.6+peck]);c.fillStyle='#4a4250';c.fill();c.fillStyle='#ff4a30';ell(c,5.2,-7.6+peck,.7,.7);c.fill();
  c.strokeStyle='#15121a';c.lineWidth=1;c.beginPath();c.moveTo(-1,-.6);c.lineTo(-1.4,1.2);c.moveTo(1.2,-.8);c.lineTo(1.2,1.2);c.stroke();c.restore()}
/* the dead booths: an upright coffin, a mausoleum, the charnel house, the butcher's shack */
function tF_dbooth(c,l,B,t,st,rx,ry,fire,p){const duck=st.duck;
  if(l===1){/* Grave toll: the keeper never left his coffin. The lid leans beside it, a lantern of green fire on a nail, a grave cross on top */
    if(p==='a'){    c.save();c.translate(-13,0);c.rotate(-.16);poly(c,[-5,0,5,0,8,-20,5.4,-30,-5.4,-30,-8,-20]);fs(c,'#4a3828',OUT,1.4);c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=1;c.beginPath();c.moveTo(-4,-6);c.lineTo(4,-6.4);c.moveTo(-5,-22);c.lineTo(5,-22.6);c.stroke();c.restore();
    poly(c,[-7.5,0,7.5,0,12,-24,8,-37,-8,-37,-12,-24]);fs(c,'#6a5440');poly(c,[2,0,7.5,0,12,-24,8,-37,2,-37]);c.fillStyle='rgba(0,0,0,.3)';c.fill();
    c.strokeStyle='rgba(0,0,0,.55)';c.lineWidth=1;c.beginPath();for(const x of[-4,0,4]){c.moveTo(x*1.4,-1);c.lineTo(x*1.9,-24);c.lineTo(x*1.6,-36)}c.moveTo(-9.4,-14);c.lineTo(-5,-17);c.lineTo(-6,-21);c.stroke();
    c.strokeStyle='#9a8a68';c.lineWidth=1.4;c.beginPath();c.moveTo(-7,-3);c.lineTo(7,-3);c.moveTo(-11,-24);c.lineTo(11,-24);c.moveTo(-11.6,-23);c.lineTo(-7.6,-2);c.stroke();
    rr(c,-6.4,-31,12.8,10.5,2);fs(c,'#0e0608',OUT,1.4);glow(c,0,-26,10,'110,255,150',.32)}if(p==='K'){
    tF_win(c,-6.4,-31,12.8,10.5,()=>{c.translate(0,-20.5);tF_keeper(c,t,'felt',RAG,duck,true)});
    if(!duck){c.save();c.translate(0,-20.5);tF_reach(c,fire,rx,ry,RAG,true);c.restore()}
    /* the grave cross on top, a crow on it */
    }if(p==='b'){tF_beam(c,0,-37,0,-49,'#4a3828',2.4);tF_beam(c,-4.6,-45,4.6,-45,'#4a3828',2.2);line(c,9.6,-20,14,-21,OUT,2.2)}if(p==='L'){tF_crow(c,-.6,-49,t,0,1);
    /* the lantern of green fire */
    c.save();c.translate(14,-21);c.rotate(Math.sin(t*1.6)*.08);line(c,0,0,0,2,OUT,1);rr(c,-2.4,2,4.8,6.2,1.2);fs(c,'#9cffb0',OUT,1.2);c.restore();glow(c,14,-16,14,'110,255,150',.5+.15*Math.sin(t*4.3))}
    /* bones and a skull at its foot */
    if(p==='c'){    c.strokeStyle=OUT;c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(7,1);c.lineTo(15,-2);c.moveTo(-14,2);c.lineTo(-7,3);c.stroke();c.strokeStyle=BONE;c.lineWidth=1.5;c.stroke();
    tF_skull(c,12,-4,.42,BONE2)}return}
  if(l===2){/* Grave gate: a mausoleum, the keeper behind its bars, two leaning headstones */
    if(p==='a'){    c.beginPath();c.moveTo(13,0);c.lineTo(13.6,-8);c.quadraticCurveTo(16.6,-12,19.6,-7.4);c.lineTo(20,0);c.closePath();c.moveTo(-21,1);c.lineTo(-22,-7);c.quadraticCurveTo(-19,-11.4,-15.6,-7.6);c.lineTo(-15,1);c.closePath();fs(c,'#57505c',OUT,1.3);
    c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=1;c.beginPath();c.moveTo(15.2,-6);c.lineTo(18.4,-6.4);c.moveTo(16.8,-8.6);c.lineTo(16.8,-3);c.moveTo(-20,-6.4);c.lineTo(-17,-3);c.stroke();
    rr(c,-15,-4,30,4,1);fs(c,'#3a333e',OUT,1.2);
    rr(c,-13,-25,26,21.5,1);fs(c,'#5a5262');c.fillStyle='rgba(0,0,0,.3)';c.fillRect(5,-24.4,7.4,20);
    c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=1;c.beginPath();for(const y of[-11,-18]){c.moveTo(-12.4,y);c.lineTo(12.4,y)}c.moveTo(-9,-25);c.lineTo(-7,-19);c.lineTo(-9.6,-14);c.stroke();
    /* the barred doorway, the keeper behind it */
    c.beginPath();c.moveTo(-6,-4);c.lineTo(-6,-15);c.arc(0,-15,6,Math.PI,0);c.lineTo(6,-4);c.closePath();fs(c,'#0b0508',OUT,1.4)}if(p==='K'){glow(c,0,-12,12,'120,230,200',.32+.1*Math.sin(t*3.1));
    c.save();c.beginPath();c.moveTo(-6,-4);c.lineTo(-6,-15);c.arc(0,-15,6,Math.PI,0);c.lineTo(6,-4);c.closePath();c.clip();c.translate(0,-6);tF_keeper(c,t,'kettle',RAG,duck,true);c.restore();
    }if(p==='b'){c.strokeStyle='#2a2228';c.lineWidth=1.4;c.beginPath();for(const x of[-3.4,0,3.4]){c.moveTo(x,-4);c.lineTo(x,-20.6+Math.abs(x)*.5)}c.moveTo(-6,-11);c.lineTo(6,-11);c.stroke()}
    if(p==='R'&&!duck&&fire>.05){c.save();c.translate(0,-6);tF_reach(c,fire,rx,ry,RAG,true);c.restore()}
    /* the columns, the pediment with a skull */
    if(p==='c'){    for(const x of[-10,10]){rr(c,x-2,-24,4,20,1);fs(c,'#766e7c',OUT,1.1)}
    rr(c,-15,-27.5,30,3.5,1);fs(c,'#6a626e',OUT,1.3);poly(c,[-14,-27.5,14,-27.5,0,-38]);fs(c,'#5a5262',OUT,1.4);tF_skull(c,0,-31.6,.42,BONE2,'#9cffd8');
    /* dead ivy over it */
    c.strokeStyle='#2a3a2a';c.lineWidth=1.4;c.beginPath();c.moveTo(-13,-26);c.quadraticCurveTo(-15,-18,-12.6,-10);c.moveTo(-13,-22);c.lineTo(-15.4,-20);c.moveTo(12,-27);c.quadraticCurveTo(14.6,-22,13.4,-17);c.stroke()}return}
  if(!B){/* Charnel customs: a house walled with skulls, red light at the counter, the officer's ledger in bone */
    if(p==='a'){    for(const q of[[12,0],[-19,1]]){rr(c,q[0],q[1]-6.5,9,6.5,1.2);fs(c,'#2b1f1a',OUT,1.2)}
    c.strokeStyle='#6a5a32';c.lineWidth=1.3;c.beginPath();for(const q of[[12,0],[-19,1]]){c.moveTo(q[0]+.6,q[1]-3.8);c.lineTo(q[0]+8.4,q[1]-3.8)}c.stroke();
    c.strokeStyle=OUT;c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(13,-7);c.lineTo(19,-9.5);c.moveTo(-18,-6);c.lineTo(-12,-8.4);c.stroke();c.strokeStyle=BONE;c.lineWidth=1.5;c.stroke();
    rr(c,-15,-37,30,37,1.5);fs(c,'#3d3540');c.fillStyle='rgba(0,0,0,.3)';c.fillRect(6,-36.4,8.4,36);
    /* an ossuary wall: a row of skulls under the eave, a course of bone ends, skulls again under the counter */
    const S=[];for(let i=0;i<6;i++)S.push([-12.5+i*5,-32.4]);for(const x of[-11.6,-6.6,-1.6,3.4])S.push([x,-5.4]);
    c.beginPath();for(const q of S){c.moveTo(q[0]+2.3,q[1]);c.arc(q[0],q[1],2.3,0,TAU);c.rect(q[0]-1.3,q[1]+1.4,2.6,1.4)}fs(c,BONE2,OUT,.9);
    c.fillStyle='#1b0b0e';c.beginPath();for(const q of S){c.rect(q[0]-1.5,q[1]-.6,1.2,1.3);c.rect(q[0]+.3,q[1]-.6,1.2,1.3)}c.fill();
    c.beginPath();for(let i=0;i<10;i++){const x=-13.5+i*3;c.moveTo(x+1.3,-27.6);c.arc(x,-27.6,1.3,0,TAU)}fs(c,BONE,OUT,.8);
    /* the counter window, red-lit, the officer */
    rr(c,-12,-23,16,12,1.2);fs(c,'#14060a',OUT,1.4)}if(p==='K'){glow(c,-4,-17,14,'255,40,30',.45+.12*Math.sin(t*3.7));
    tF_win(c,-12,-23,16,12,()=>{c.translate(-4,-11);tF_keeper(c,t,'chaperon',RAG2,duck,true)});
    if(!duck){c.save();c.translate(-4,-11);tF_reach(c,fire,rx,ry,RAG2,true);c.restore()}
    }if(p==='b'){rr(c,-13.5,-12,19,2.8,1);fs(c,'#3a2a1c',OUT,1.1);c.fillStyle='#a8923a';c.fillRect(-11,-14,2.4,2);c.fillRect(-1.6,-13.6,2.4,1.6);
    /* the door, a skull with a candle in it over the door, the roof, a skull on the ridge */
    rr(c,6.5,-15,6.5,15,1);fs(c,'#1e1412',OUT,1.2)}if(p==='G')glow(c,9.8,-19.4,10,'255,90,40',.45+.12*Math.sin(t*6.1));if(p==='c'){tF_skull(c,9.8,-19.4,.36,BONE,'#ffb050');
    poly(c,[-20,-36,20,-36,11,-52,-11,-52]);fs(c,'#2a2228');poly(c,[4,-36,20,-36,11,-52,4,-52]);c.fillStyle='rgba(0,0,0,.25)';c.fill();
    c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=1;c.beginPath();for(const y of[-40,-44,-48]){const k=(y+36)/-16;c.moveTo(-20+k*9,y);c.lineTo(20-k*9,y)}c.stroke();
    line(c,-11,-52,11,-52,OUT,3);line(c,-11,-52,11,-52,'#3d3540',1.6);tF_skull(c,0,-57,.62,BONE,'#ff4a30')}if(p==='W')tF_crow(c,13,-50,t,1.3,-1);return}
  /* Head price: the butcher's shack, heads on its hooks, a brazier of embers, bloody posters */
  const f=.7+.3*Math.sin(t*9)*Math.sin(t*3.3);if(p==='a'){line(c,11,0,14,-8,OUT,2.2);line(c,19,0,16,-8,OUT,2.2);rr(c,9.5,-12,11,5,1.5);fs(c,'#2a2228',OUT,1.3)}if(p==='F'){glow(c,15,-14,16,'255,60,30',.42*f+.25);
  c.fillStyle='#ff5a2a';c.beginPath();c.moveTo(10.6,-12);c.quadraticCurveTo(11,-16,13.4,-17-f*2);c.quadraticCurveTo(14.4,-14,16,-16.6-f*2.4);c.quadraticCurveTo(19.4,-14,19.4,-12);c.closePath();c.fill()}if(p==='b'){
  rr(c,-14,-24,28,24,1);fs(c,'#2b1f1a');c.fillStyle='rgba(0,0,0,.3)';c.fillRect(5,-23.4,8.4,23);
  c.strokeStyle='rgba(0,0,0,.6)';c.lineWidth=1;c.beginPath();for(const x of[-10,-5.6,-1,3.6,8.2]){c.moveTo(x,-.8);c.lineTo(x+.4,-23.4)}c.stroke();
  /* the chopping block and its cleaver */
  rr(c,-19,-6,7,6,1.5);fs(c,'#4a3424',OUT,1.2);poly(c,[-16.4,-6,-15.4,-12,-11.6,-11.4,-12.8,-6.2]);fs(c,'#8d97a8',OUT,1);line(c,-16,-11.6,-18,-15.4,OUT,2.4);
  /* posters with bloody hands */
  c.beginPath();c.rect(4,-21.5,7,8.6);c.rect(-2.4,-9,6.4,7.4);fs(c,'#b8ac8c',OUT,1);
  c.fillStyle='#8e1b1f';c.beginPath();c.ellipse(7.5,-17,2,2.4,0,0,TAU);for(let i=0;i<4;i++){c.rect(5.8+i*1.05,-21.4,.8,2.6)}c.ellipse(.8,-5.6,1.8,2,0,0,TAU);c.fill();drip(c,8,-14.6,3,1);
  /* the doorway, the ghoul at the hatch */
  rr(c,-12,-15,8,15,1);fs(c,'#0e0608',OUT,1.3);c.fillStyle='#ff3b2f';c.beginPath();c.arc(-9.4,-9,.8,0,TAU);c.moveTo(-5.8,-9);c.arc(-6.6,-9,.8,0,TAU);c.fill();
  poly(c,[-18,-22.5,18,-22.5,8,-38,-8,-38]);fs(c,'#2e1416');c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=1;c.beginPath();for(let i=-5;i<=5;i++){c.moveTo(i*3.4,-22.5);c.lineTo(i*3.4+.5,-25.4)}c.moveTo(-12,-28);c.lineTo(12,-28);c.stroke();
  rr(c,-5,-36.5,10,9,1);fs(c,'#0e0608',OUT,1.2)}if(p==='K'){glow(c,0,-32,8,'255,60,40',.35);
  tF_win(c,-5,-36.5,10,9,()=>{c.translate(0,-27.5);tF_keeper(c,t,'brim',RAG,duck,true)});
  if(!duck){c.save();c.translate(0,-27.5);tF_reach(c,fire,rx,ry,RAG,true);c.restore()}
  }if(p==='c'){rr(c,-6,-28.4,12,2.2,1);fs(c,'#2b1f1a',OUT,1);
  /* the hooks under the eave, a head on each */
  line(c,-17,-23,-17,-14,'#8d8a92',1.2);line(c,17,-23,17,-15,'#8d8a92',1.2);
  for(const q of[[-17,-12,0],[17,-13,1.7]]){c.save();c.translate(q[0],q[1]);c.beginPath();c.moveTo(-3.4,-1);c.quadraticCurveTo(-3.8,-6,0,-6);c.quadraticCurveTo(3.8,-6,3.4,-1);c.quadraticCurveTo(3,3,0,3.4);c.quadraticCurveTo(-3,3,-3.4,-1);c.closePath();fs(c,ROT,OUT,1.1);
    c.fillStyle='#1b0b0e';c.beginPath();c.rect(-2.2,-2.4,1.4,1);c.rect(.8,-2.4,1.4,1);c.rect(-1,.8,2,1.2);c.fill();drip(c,0,3.4,2.4,.9);c.restore()}}}

/* one save around the whole gate, so line caps, joins and styles come back as they were */
TOWER_ART.gate=function(c,l,st){c.save();try{tF_gate(c,l,st||{},false)}finally{c.restore()}};
DTOWER_ART.gate=function(c,l,st){c.save();try{tF_gate(c,l,st||{},true)}finally{c.restore()}};

/* ---------- the roads' landmarks (hide, lantern, obelisk, spire, font; drawn 1.35x by the game) with talents (st.tal) and power (st.pw), the Sellsword palisade (stake), the Glacier wall (icewall); each with its own dead form ---------- */
/* origin = the centre of the foot on the ground, y up is negative, light from the upper left. Anchors: the hide's crossbow at (0,-41) aiming along
   st.aim, the obelisk's eye at (0,-57), the spire's bolt from (0,-70), the font's lava from (0,-30). */

/* small tools */
function tG_f(c,col){c.fillStyle=col;c.fill()}
function tG_s(c,col,lw){c.strokeStyle=col;c.lineWidth=lw;c.stroke()}
/* several beams of one colour: an outline pass and a colour pass (two draws for the lot) */
function tG_bars(c,L,w,col){c.beginPath();for(const b of L){c.moveTo(b[0],b[1]);c.lineTo(b[2],b[3])}c.lineCap='round';tG_s(c,OUT,w+2.6);tG_s(c,col,w)}
/* leafy or rounded clumps as one path: the outline first, then the fill, so only the outside edge shows */
function tG_blobs(c,L,fill,lw){c.beginPath();for(const b of L){c.moveTo(b[0]+b[2],b[1]);c.ellipse(b[0],b[1],b[2],b[3]||b[2],0,0,TAU)}tG_s(c,OUT,lw||3);tG_f(c,fill)}
function tG_dots(c,L,col){c.beginPath();for(const b of L){c.moveTo(b[0]+b[2],b[1]);c.ellipse(b[0],b[1],b[2],b[3]||b[2],0,0,TAU)}tG_f(c,col)}
/* a leaf (or a blade of anything) from (x0,y0) to (x1,y1), w wide: adds to the path */
function tG_leaf(c,x0,y0,x1,y1,w){const mx=(x0+x1)/2,my=(y0+y1)/2,dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,nx=-dy/l*w,ny=dx/l*w;c.moveTo(x0,y0);c.quadraticCurveTo(mx+nx,my+ny,x1,y1);c.quadraticCurveTo(mx-nx,my-ny,x0,y0)}
/* a cheap skull (three draws) */
function tG_skull(c,x,y,s,col){c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.arc(0,-2,6,Math.PI*.78,Math.PI*.22);c.lineTo(3.2,5.4);c.lineTo(-3.2,5.4);c.closePath();fs(c,col||BONE,OUT,1.3/s);
  c.beginPath();c.ellipse(-2.3,-1.3,1.7,2,0,0,TAU);c.moveTo(4,-1.3);c.ellipse(2.3,-1.3,1.7,2,0,0,TAU);c.moveTo(0,1.3);c.lineTo(-.9,3.2);c.lineTo(.9,3.2);c.closePath();tG_f(c,'#1b0b0e');c.restore()}
/* a crystal (or an icicle of bone) standing at (x,y), leaning rot: three facets lit left to right, an outline, a glint down the lit edge */
function tG_crystal(c,x,y,len,w,rot,C,shk){const sh=len*(shk||.8);c.save();c.translate(x,y);c.rotate(rot);
  poly(c,[-w,0,-w*.86,-sh,0,-len,-w*.18,-sh,-w*.24,0]);tG_f(c,C[0]);
  poly(c,[-w*.24,0,-w*.18,-sh,0,-len,w*.34,-sh,w*.4,0]);tG_f(c,C[1]);
  poly(c,[w*.4,0,w*.34,-sh,0,-len,w*.86,-sh,w,0]);tG_f(c,C[2]);
  c.beginPath();c.moveTo(-w,0);c.lineTo(-w*.86,-sh);c.lineTo(0,-len);c.lineTo(w*.86,-sh);c.lineTo(w,0);c.moveTo(-w*.18,-sh);c.lineTo(0,-len);c.lineTo(w*.34,-sh);c.lineJoin='round';tG_s(c,OUT,1.5);
  c.beginPath();c.moveTo(-w*.62,-len*.12);c.lineTo(-w*.55,-sh*.92);c.moveTo(-w*.1,-sh*.95);c.lineTo(-w*.02,-len*.93);tG_s(c,C[3],1.1);c.restore()}


/* ================= the road landmarks' talents and powers =================
   st.tal = the talents chosen so far (['a'], ['a','b'], ['b','b','a']: ranks 1, 2, 3), each adding its own piece in its own place so any mix reads;
   st.pw = 0..1 the power working (1 while it works, fading after). Still parts that change with a talent carry the talents in their id. */
/* the three ranks' choices as letters ('' while not bought), and the power's strength */
function tK_T(st){const T=Array.isArray(st.tal)?st.tal:[];return[T[0]==='a'||T[0]==='b'?T[0]:'',T[1]==='a'||T[1]==='b'?T[1]:'',T[2]==='a'||T[2]==='b'?T[2]:'']}
function tK_pw(st){return clamp(+st.pw||0,0,1)}
/* small crystals (or bone spikes) as three batched draws for the lot: [x, y, length, half width, lean]; C = [lit face, shade face, outline] */
function tK_spikes(c,L,C,lw){const pts=q=>{const x=q[0],y=q[1],l=q[2],w=q[3],a=q[4]||0,s=Math.sin(a),k=Math.cos(a);return[x-w*k,y-w*s,x+s*l,y-k*l,x+w*k,y+w*s,x+s*l*.18,y-k*l*.18]};
  c.beginPath();for(const q of L){const p=pts(q);c.moveTo(p[0],p[1]);c.lineTo(p[2],p[3]);c.lineTo(p[6],p[7]);c.closePath()}tG_f(c,C[0]);
  c.beginPath();for(const q of L){const p=pts(q);c.moveTo(p[6],p[7]);c.lineTo(p[2],p[3]);c.lineTo(p[4],p[5]);c.closePath()}tG_f(c,C[1]);
  c.beginPath();for(const q of L){const p=pts(q);c.moveTo(p[0],p[1]);c.lineTo(p[2],p[3]);c.lineTo(p[4],p[5])}c.lineJoin='round';tG_s(c,C[2]||OUT,lw||1.3)}
/* flame tongues as one path: [x, y, height, width]; flick by t */
function tK_flames(c,L,t,col,k){c.beginPath();for(let i=0;i<L.length;i++){const q=L[i],h=q[2]*(k||1)*(.8+.25*Math.sin(t*11+i*2.3)),w=q[3]*(k||1),sw=Math.sin(t*7+i*1.7)*w*.5;
  c.moveTo(q[0]-w,q[1]);c.quadraticCurveTo(q[0]-w*.9,q[1]-h*.5,q[0]+sw,q[1]-h);c.quadraticCurveTo(q[0]+w*.9,q[1]-h*.5,q[0]+w,q[1]);c.closePath()}tG_f(c,col)}
/* a rising, wavering line (heat haze, steam, a spore trail) added to the path */
function tK_wave(c,x,y0,y1,amp,ph){c.moveTo(x,y0);const n=4,d=(y1-y0)/n;for(let i=0;i<n;i++){c.quadraticCurveTo(x+(i%2?-amp:amp)*Math.sin(ph),y0+d*(i+.5),x,y0+d*(i+1))}}
/* ---------------- the Sun obelisk / the Black obelisk ---------------- */
/* carved signs, added to the current path: an ankh, a bird, water, an eye, the sun, a reed */
function tG_glyph(c,k,x,y){
  if(k===0){c.moveTo(x+1.1,y-2.4);c.ellipse(x,y-2.4,1.1,1.4,0,0,TAU);c.moveTo(x-1.9,y-.6);c.lineTo(x+1.9,y-.6);c.moveTo(x,y-1);c.lineTo(x,y+2.4)}
  if(k===1){c.moveTo(x-1.9,y+1.4);c.quadraticCurveTo(x-1,y-1.8,x+.6,y-1.5);c.lineTo(x+2,y-.8);c.moveTo(x-.5,y+.3);c.lineTo(x+1.3,y+.3);c.moveTo(x,y+.5);c.lineTo(x,y+2.3)}
  if(k===2){c.moveTo(x-2.2,y);c.lineTo(x-1.1,y-1.1);c.lineTo(x,y);c.lineTo(x+1.1,y-1.1);c.lineTo(x+2.2,y);c.moveTo(x-2.2,y+1.8);c.lineTo(x-1.1,y+.7);c.lineTo(x,y+1.8);c.lineTo(x+1.1,y+.7);c.lineTo(x+2.2,y+1.8)}
  if(k===3){c.moveTo(x-2.2,y);c.quadraticCurveTo(x,y-1.9,x+2.2,y);c.quadraticCurveTo(x,y+1.5,x-2.2,y);c.moveTo(x-.4,y+1);c.lineTo(x-1,y+2.5)}
  if(k===4){c.moveTo(x+1.3,y-.6);c.arc(x,y-.6,1.3,0,TAU);c.moveTo(x-2.1,y+1.8);c.lineTo(x+2.1,y+1.8)}
  if(k===5){c.moveTo(x,y+2.4);c.lineTo(x,y-2.2);c.quadraticCurveTo(x+1.8,y-2.4,x+1.3,y-.6)}}
function tG_obelisk(c,st,D){const t=st.t,fire=clamp(st.fire||0,0,1),p=.5+.5*Math.sin(t*3),ey=-57,LC=D?'255,70,40':'255,205,100';
  /* talents: R1 a Prism on the cap / b Focus lens before the eye; R2 a Sunstroke (a mirrored sun dish, heat haze) / b Scorch (burning stones
     round the base); R3 a Noon (a sun on a gold mast) / b Gilded (the shaft sheathed in gold, coins at its foot). Power: Solar flare. */
  const TT=tK_T(st),r1=TT[0],r2=TT[1],r3=TT[2],pw=tK_pw(st),hot=Math.max(fire,pw),gild=r3==='b',crow=D&&r1!=='a'&&r3!=='a',tip=r1==='a'?-124:-103;
  c.lineJoin='round';c.lineCap='round';
  const S0=D?'#2e2833':'#d3ae72',S1=D?'#3a333f':'#e0c28a',S2=D?'#463e4c':'#ebd3a0',SH=D?'rgba(0,0,0,.35)':'rgba(130,78,22,.24)';
  const SF=gild?(D?'#8a6a2c':'#f7c840'):D?'#38313f':'#f0d9a6',SR=gild?(D?'#4a3416':'#b47614'):D?'#1e1924':'#c0915a';
  const PF=gild?(D?'#b08a3a':'#ffe9a0'):D?'#4f454c':'#f4d470',PR=gild?(D?'#6a4a1c':'#d9a636'):D?'#2a2228':'#c99a32';
  if(r2==='a')tK_obDish(c,D);
  tw_still(c,'body'+(gild?'g':'')+(r2==='b'?'s':'')+(crow?'c':''),c=>{
  /* the ground: sand blown up round the plinth (blood soaked into it in the dark) */
  c.fillStyle=D?'rgba(110,12,16,.5)':'rgba(240,214,158,.8)';ell(c,0,-1,39,13);c.fill();
  if(r2==='b')tK_obScorch(c,D,0);
  /* the steps, a flight up the middle */
  poly(c,[-34,0,34,0,32,-8,-32,-8]);fs(c,S0,OUT,1.8);poly(c,[-27,-8,27,-8,25,-16,-25,-16]);fs(c,S1,OUT,1.6);
  c.beginPath();c.rect(-7,-7.4,14,7);c.rect(-6,-15.4,12,7);tG_f(c,D?'#3f3844':'#ead2a0');
  c.beginPath();c.moveTo(15,0);c.lineTo(34,0);c.lineTo(32,-8);c.lineTo(15,-8);c.closePath();c.moveTo(12,-8);c.lineTo(27,-8);c.lineTo(25,-16);c.lineTo(12,-16);c.closePath();tG_f(c,SH);
  c.beginPath();for(const x of[-23,-13,13,23]){c.moveTo(x,-1);c.lineTo(x,-7)}for(const x of[-16,16]){c.moveTo(x,-9);c.lineTo(x,-15)}c.moveTo(-7,-1);c.lineTo(-7,-7.4);c.moveTo(7,-1);c.lineTo(7,-7.4);c.moveTo(-6,-9);c.lineTo(-6,-15.4);c.moveTo(6,-9);c.lineTo(6,-15.4);
    for(const y of[-2.6,-5.2,-10.6,-13.2]){const w=y<-8?6:7;c.moveTo(-w,y);c.lineTo(w,y)}c.moveTo(-28,-4);c.lineTo(-25,-5.6);c.lineTo(-26,-7.6);c.moveTo(20,-12);c.lineTo(22,-14);tG_s(c,D?'rgba(0,0,0,.5)':'rgba(110,65,20,.38)',1.1);
  c.beginPath();c.moveTo(-31,-6.6);c.lineTo(30,-6.6);c.moveTo(-24,-14.6);c.lineTo(23,-14.6);tG_s(c,D?'rgba(255,110,80,.16)':'rgba(255,250,230,.8)',1.2);
  /* the die it stands on: a lapis panel with the winged sun (a niche with a skull in it in the dark) */
  rr(c,-17,-32,34,16,1.5);fs(c,S2,OUT,1.6);poly(c,[7,-32,17,-32,17,-16,7,-16]);tG_f(c,SH);line(c,-15.6,-30.6,15.6,-30.6,D?'rgba(255,110,80,.16)':'rgba(255,250,230,.8)',1.1);
  if(!D){rr(c,-11.5,-29.5,23,10.5,3.2);fs(c,'#2f5f9a',OUT,1.1);c.beginPath();c.ellipse(0,-24.3,2.5,2.5,0,0,TAU);c.moveTo(-2.4,-25);c.quadraticCurveTo(-6.4,-28.4,-9.6,-25.8);c.quadraticCurveTo(-6.4,-23.6,-2.4,-23.4);c.moveTo(2.4,-25);c.quadraticCurveTo(6.4,-28.4,9.6,-25.8);c.quadraticCurveTo(6.4,-23.6,2.4,-23.4);tG_f(c,'#f2d16b')}
  else{rr(c,-8,-31,16,13.5,6);fs(c,'#0e0608',OUT,1.2);tG_skull(c,0,-24.2,.62,BONE2);tG_dots(c,[[-1.45,-25,.75],[1.45,-25,.75]],'#ff4a2a')}
  if(!D){
    /* ripples in the sand, a few stones */
    c.beginPath();c.moveTo(-41,3);c.quadraticCurveTo(-37,1,-33,3);c.moveTo(-38,7);c.quadraticCurveTo(-33,5,-28,7.4);c.moveTo(33,4);c.quadraticCurveTo(37,2,41,4);c.moveTo(26,8);c.quadraticCurveTo(31,6,36,8.4);c.moveTo(-14,9);c.quadraticCurveTo(-9,7.4,-4,9.4);tG_s(c,'rgba(170,120,60,.45)',1.1);
    c.beginPath();c.moveTo(-36.4,4.8);c.ellipse(-38,4.8,1.6,1.1,0,0,TAU);c.moveTo(39.6,6);c.ellipse(38,6,1.6,1.1,0,0,TAU);c.moveTo(14.2,9);c.ellipse(13,9,1.2,.8,0,0,TAU);fs(c,'#c9a46a',OUT,.9);
    /* two painted pillars with lotus heads; striped linen hanging from them; bronze mirrors in gold rims, turned to the eye */
    c.beginPath();for(const s of[-1,1])c.rect(s*30-3.4,-42,6.8,34);fs(c,'#ead3a0',OUT,1.4);
    c.beginPath();for(const s of[-1,1])c.rect(s*30+.9,-42,2.5,2);tG_f(c,'rgba(130,80,25,.22)');
    c.beginPath();for(const s of[-1,1]){const x=s*30;c.moveTo(x-7.4,-48.5);c.quadraticCurveTo(x-5,-43,x-3.4,-42);c.lineTo(x+3.4,-42);c.quadraticCurveTo(x+5,-43,x+7.4,-48.5);c.quadraticCurveTo(x+3.6,-46.6,x,-48.8);c.quadraticCurveTo(x-3.6,-46.6,x-7.4,-48.5);c.closePath()}fs(c,'#3f9a85',OUT,1.3);
    c.beginPath();for(const s of[-1,1]){const x=s*30;c.moveTo(x-5.6,-46);c.lineTo(x-2.4,-43.2);c.moveTo(x,-48);c.lineTo(x,-43);c.moveTo(x+5.6,-46);c.lineTo(x+2.4,-43.2)}tG_s(c,'#f2d16b',1);
    c.beginPath();for(const s of[-1,1]){c.moveTo(s*30+5.4,-55.5);c.ellipse(s*30,-55.5,5.4,8,s*.32,0,TAU)}fs(c,'#e2b84d',OUT,1.6);
    c.beginPath();for(const s of[-1,1]){c.moveTo(s*30+3.6,-55.5);c.ellipse(s*30,-55.5,3.6,6.1,s*.32,0,TAU)}tG_f(c,'#ffdf94');
    c.beginPath();for(const s of[-1,1]){c.moveTo(s*30-1.6,-60);c.quadraticCurveTo(s*30-2.6,-56,s*30-1,-51.6)}tG_s(c,'rgba(255,255,255,.85)',1.2)
  }else{
    /* bones and blood on the steps, skulls heaped; two pikes with heads on them */
    c.beginPath();c.ellipse(-13,-8.4,7,1.4,0,0,TAU);c.moveTo(23,-16.3);c.ellipse(18,-16.3,5,1.2,0,0,TAU);c.moveTo(16,.2);c.ellipse(8,.4,9,2,0,0,TAU);tG_f(c,'rgba(140,10,16,.85)');
    tG_bars(c,[[-31,-3,-22,-5],[21,-11,28,-13],[-9,-18,-3,-17]],1.6,BONE);
    tG_skull(c,-21,-19,.62,BONE2);tG_skull(c,21,-19.6,.56,BONE2);tG_skull(c,-37,-1,.6,BONE2);
    c.beginPath();for(const s of[-1,1]){c.moveTo(s*28,-6);c.lineTo(s*27,-50)}c.lineCap='round';tG_s(c,OUT,5.6);tG_s(c,'#3a2a1c',3);
    for(const s of[-1,1])tG_skull(c,s*27,-48.5,.8,BONE);
    c.beginPath();for(const s of[-1,1]){c.moveTo(s*27-1.6,-52);c.lineTo(s*27,-59);c.lineTo(s*27+1.6,-52)}fs(c,BONE2,OUT,1);
    drip(c,-10,-8,5,1.3);drip(c,16,-16,4,1.2);
  }
  if(D){
    c.beginPath();for(const s of[-1,1]){c.moveTo(s*26,-42);c.quadraticCurveTo(s*18,-35,s*11,-44)}tG_s(c,OUT,3.2);c.setLineDash([2.2,1.4]);tG_s(c,'#7d7680',1.8);c.setLineDash([])
  }
  /* the shaft: one stone, the front face lit, the right in shade */
  poly(c,[-12,-32,12,-32,8.5,-86,-8.5,-86]);tG_f(c,SF);poly(c,[12,-32,16.5,-35,12,-88.5,8.5,-86]);tG_f(c,SR);
  line(c,-10.9,-34,-7.8,-84,D?'rgba(180,160,210,.4)':'rgba(255,252,236,.9)',1.6);
  /* the gold and lapis bands, the gold cap (rusted iron in the dark) */
  c.beginPath();c.moveTo(-8.5,-86);c.lineTo(8.5,-86);c.lineTo(1.8,-103);c.closePath();c.moveTo(-8.8,-83);c.lineTo(8.8,-83);c.lineTo(8.5,-86);c.lineTo(-8.5,-86);c.closePath();c.moveTo(-12,-32);c.lineTo(12,-32);c.lineTo(11.8,-35);c.lineTo(-11.8,-35);c.closePath();tG_f(c,PF);
  c.beginPath();c.moveTo(8.5,-86);c.lineTo(12,-88.5);c.lineTo(1.8,-103);c.closePath();c.moveTo(8.8,-83);c.lineTo(12.3,-85.5);c.lineTo(12,-88.5);c.lineTo(8.5,-86);c.closePath();c.moveTo(12,-32);c.lineTo(16.5,-35);c.lineTo(16.3,-38);c.lineTo(11.8,-35);c.closePath();tG_f(c,PR);
  c.beginPath();c.moveTo(-9.1,-80.4);c.lineTo(9.1,-80.4);c.lineTo(8.8,-83);c.lineTo(-8.8,-83);c.closePath();c.moveTo(-11.8,-35);c.lineTo(11.8,-35);c.lineTo(11.6,-37);c.lineTo(-11.6,-37);c.closePath();tG_f(c,D?'#5a1418':'#2f5f9a');
  if(!D){
  const GL=[[-5.6,-41,0],[5.6,-41,2],[-5.6,-46.6,1],[5.6,-46.6,3],[-4.2,-73.6,4],[4.2,-73.6,5],[0,-77.4,2]];
  c.beginPath();for(const g of GL)tG_glyph(c,g[2],g[0],g[1]);c.moveTo(0,-38.4);c.lineTo(0,-46);c.moveTo(-8.4,-38.4);c.lineTo(-8.4,-48);c.moveTo(8.4,-38.4);c.lineTo(8.4,-48);
  tG_s(c,'rgba(120,75,30,.75)',1.1);
  c.beginPath();c.moveTo(-11.4,-52);c.lineTo(-8.8,-53.6);c.lineTo(-9.4,-56.4);c.moveTo(15.4,-48);c.lineTo(13.4,-51);c.lineTo(14,-54);c.moveTo(-9.8,-66);c.lineTo(-8,-67.5);c.moveTo(10.6,-38);c.lineTo(9.2,-40);tG_s(c,'rgba(110,65,25,.55)',1);
  }
  c.beginPath();c.moveTo(-12,-32);c.lineTo(-8.5,-86);c.lineTo(1.8,-103);c.lineTo(12,-88.5);c.lineTo(16.5,-35);c.lineTo(12,-32);c.closePath();c.moveTo(12,-32);c.lineTo(8.5,-86);c.lineTo(1.8,-103);c.moveTo(-8.5,-86);c.lineTo(8.5,-86);c.lineTo(12,-88.5);tG_s(c,OUT,1.9);
  c.beginPath();c.moveTo(-8.8,-83);c.lineTo(8.8,-83);c.lineTo(12.3,-85.5);c.moveTo(-9.1,-80.4);c.lineTo(9.1,-80.4);c.lineTo(12.6,-83);c.moveTo(-11.8,-35);c.lineTo(11.8,-35);c.lineTo(16.3,-38);c.moveTo(-11.6,-37);c.lineTo(11.6,-37);tG_s(c,OUT,.9);
  if(!D){line(c,-7.4,-87.2,1,-101,'#fffbe0',1.4);}else if(crow){poly(c,[.6,-102,3,-102,1.8,-110]);fs(c,'#57505c',OUT,1);
    c.beginPath();c.moveTo(-3.4,-106);c.quadraticCurveTo(-8.6,-104,-9.6,-102);c.lineTo(-3.4,-104);c.closePath();c.moveTo(5.2,-107.5);c.ellipse(1.2,-107.5,4,3,-.2,0,TAU);fs(c,'#141018',OUT,1.1);line(c,.6,-104.5,1.6,-103.4,OUT,1)}
  });
  tK_obAfter(c,D,r1,r2,r3,t,hot,pw,tip);
  if(!D){
    if(hot>0){c.beginPath();for(const s of[-1,1]){c.moveTo(s*30+3.6,-55.5);c.ellipse(s*30,-55.5,3.6,6.1,s*.32,0,TAU)}tG_f(c,'#fffbe6');
      c.beginPath();for(const s of[-1,1]){c.moveTo(s*30-1.6,-60);c.quadraticCurveTo(s*30-2.6,-56,s*30-1,-51.6)}tG_s(c,'rgba(255,255,255,.85)',1.2)}
    /* the striped linen on the pillars, stirring */
    c.beginPath();for(const s of[-1,1]){const x=s*30,w=Math.sin(t*2.6+s)*1.4;c.moveTo(x-4.4,-40);c.lineTo(x+4.4,-40);c.lineTo(x+4.6+w,-22);c.lineTo(x+w,-25);c.lineTo(x-4.2+w,-22);c.closePath()}fs(c,'#2f5f9a',OUT,1.2);
    c.beginPath();for(const s of[-1,1]){const x=s*30,w=Math.sin(t*2.6+s)*1.4;c.moveTo(x-4.4,-36);c.lineTo(x+4.4,-36);c.lineTo(x+4.4+w*.3,-34);c.lineTo(x-4.4+w*.3,-34);c.closePath();c.moveTo(x-4.3+w*.6,-29.4);c.lineTo(x+4.5+w*.6,-29.4);c.lineTo(x+4.5+w*.7,-27.6);c.lineTo(x-4.3+w*.7,-27.6);c.closePath()}tG_f(c,'#f2d16b');
  }else{
    c.beginPath();for(const s of[-1,1]){const x=s*27,w=Math.sin(t*2.2+s)*1.5;c.moveTo(x-3,-44);c.quadraticCurveTo(x-6+w,-35,x-4+w*1.4,-26);c.lineTo(x-1.4+w,-31);c.lineTo(x+.6+w,-24);c.lineTo(x+3,-44);c.closePath()}fs(c,'#5e0a0e',OUT,1.1);
  }
  if(D){line(c,14.6,-38,11.4,-82,`rgba(255,70,40,${.3+.25*p+hot*.4})`,1.4);
  const GL=[[-5.6,-41,0],[5.6,-41,2],[-5.6,-46.6,1],[5.6,-46.6,3],[-4.2,-73.6,4],[4.2,-73.6,5],[0,-77.4,2]];
  c.beginPath();for(const g of GL)tG_glyph(c,g[2],g[0],g[1]);c.moveTo(0,-38.4);c.lineTo(0,-46);c.moveTo(-8.4,-38.4);c.lineTo(-8.4,-48);c.moveTo(8.4,-38.4);c.lineTo(8.4,-48);
  
  c.moveTo(-11.4,-52);c.lineTo(-8.8,-53.6);c.lineTo(-9.4,-56.4);c.moveTo(15.4,-48);c.lineTo(13.4,-51);c.lineTo(14,-54);c.moveTo(-9.8,-66);c.lineTo(-8,-67.5);c.moveTo(10.6,-38);c.lineTo(9.2,-40);tG_s(c,`rgba(255,${80+60*p|0},40,${.55+.3*p+hot*.15})`,1.1)}
  if(!D){if(hot>0){const GL=[[-5.6,-41,0],[5.6,-41,2],[-5.6,-46.6,1],[5.6,-46.6,3],[-4.2,-73.6,4],[4.2,-73.6,5],[0,-77.4,2]];c.beginPath();for(const g of GL)tG_glyph(c,g[2],g[0],g[1]);c.moveTo(0,-38.4);c.lineTo(0,-46);c.moveTo(-8.4,-38.4);c.lineTo(-8.4,-48);c.moveTo(8.4,-38.4);c.lineTo(8.4,-48);tG_s(c,`rgba(255,236,150,${hot*.9})`,1.2)}
    const g=.5+.5*Math.sin(t*1.7),Y=tip;c.beginPath();c.moveTo(1.8,Y-5-g*2);c.lineTo(2.6,Y-.8);c.lineTo(6.3+g*2,Y);c.lineTo(2.6,Y+.8);c.lineTo(1.8,Y+5-g*2);c.lineTo(1,Y+.8);c.lineTo(-2.7-g*2,Y);c.lineTo(1,Y-.8);c.closePath();tG_f(c,`rgba(255,255,240,${.5+.5*g})`)}
  /* light gathered from the mirrors (blood drawn out of the heads) into the eye */
  c.beginPath();if(D){c.moveTo(-26,-48);c.lineTo(-6,ey+1);c.moveTo(26,-48);c.lineTo(6,ey+1)}else{c.moveTo(-28,-55.5);c.lineTo(-6,ey);c.moveTo(28,-55.5);c.lineTo(6,ey)}
  tG_s(c,D?`rgba(255,50,40,${.22+.15*p+hot*.55})`:`rgba(255,238,170,${.22+.14*p+hot*.6})`,2+hot*1.6);if(hot>.2&&!D)tG_s(c,`rgba(255,255,255,${hot*.9})`,.9);
  /* the sun disc and its rays (iron thorns in the dark), and the eye */
  const rays=(c,R1,hot,t,p)=>{c.beginPath();for(let i=0;i<12;i++){const g=i*TAU/12+(D?0:t*.15+fire*t*1.2)+pw*t*2.4,R2=(D?14:10.6)+(i%2?0:2.2)+hot*3.4+(D?0:p*.7),w=D?.09:.15;c.moveTo(Math.cos(g-w)*R1,ey+Math.sin(g-w)*R1);c.lineTo(Math.cos(g)*R2,ey+Math.sin(g)*R2);c.lineTo(Math.cos(g+w)*R1,ey+Math.sin(g+w)*R1);c.closePath()}fs(c,D?'#5a5462':'#f2c94c',OUT,1.1)};
  if(!D)rays(c,8.6,hot,t,p);
  tw_still(c,'disc',c=>{
  if(D)rays(c,8.6,0,0,0);
  ell(c,0,ey,9,9);fs(c,D?'#2a2228':'#e2b84d',OUT,1.6);ell(c,0,ey,6.8,6.8);tG_f(c,D?'#120a0e':'#a8741f');
  if(D)tG_dots(c,[[0,ey-7.8,.75],[6.8,ey-3.9,.75],[6.8,ey+3.9,.75],[0,ey+7.8,.75],[-6.8,ey+3.9,.75],[-6.8,ey-3.9,.75]],'#8a8290');
  else{c.beginPath();c.arc(0,ey,8.2,Math.PI*1.05,Math.PI*1.55);tG_s(c,'rgba(255,250,220,.9)',1.2)}
  });
  if(D&&hot>0)rays(c,9.3,hot,t,p);
  glow(c,0,ey,15+fire*18+p*3+pw*12,LC,.42+.2*p+fire*.5+pw*.2);
  tw_still(c,'eye',c=>{
  c.beginPath();c.moveTo(-5.8,ey);c.quadraticCurveTo(0,ey-5.6,5.8,ey);c.quadraticCurveTo(0,ey+4.8,-5.8,ey);c.closePath();fs(c,D?'#ff5a2a':'#fff6d8',OUT,1.1);
  if(D){ell(c,0,ey,2.9,2.9);tG_f(c,'#ffc04a');ell(c,0,ey,.85,3.4);tG_f(c,'#1b0508')}
  else{ell(c,0,ey,3,3);tG_f(c,'#ff8a2e');ell(c,0,ey,1.3,1.3);tG_f(c,'#7a2a10');ell(c,-1,ey-1,.9,.9);tG_f(c,'#fff')}
  });
  if(hot>0){if(D){ell(c,0,ey,2.9,2.9);tG_f(c,hot>.3?'#fff0c0':'#ffc04a');ell(c,0,ey,.85-hot*.3,3.4);tG_f(c,'#1b0508')}
  else if(hot>.3){ell(c,0,ey,3,3);tG_f(c,'#fffbe8');ell(c,0,ey,1.3,1.3);tG_f(c,'#ffe08a');ell(c,-1,ey-1,.9,.9);tG_f(c,'#fff')}}
  /* motes of sun (embers) drifting up; while it burns they stream into the eye */
  c.beginPath();for(let i=0;i<7;i++){const u=(t*.28+i/7)%1,g=i*2.4,ix=Math.sin(g+u*2)*(15+i*2.2),iy=-12-u*86,u2=(t*1.4+i/7)%1,r2=32*(1-u2),g2=i*TAU/7+u2*1.6,x=lerp(ix,Math.cos(g2)*r2,hot),y=lerp(iy,ey+Math.sin(g2)*r2*.8,hot),r=(1-u)*1.2+.5;c.moveTo(x+r,y);c.ellipse(x,y,r,r,0,0,TAU)}
  tG_f(c,D?'rgba(255,110,60,.85)':'rgba(255,244,180,.95)');
  if(r1==='b')tK_obLens(c,D,ey);
  if(pw>0)tK_obFlare(c,D,ey,t,pw,r3==='a');
  if(crow){/* the crow's head, nodding */const nod=Math.max(0,Math.sin(t*1.3))*1.2;c.beginPath();c.moveTo(6.6,-111+nod);c.ellipse(4.2,-111+nod,2.3,2.1,0,0,TAU);fs(c,'#141018',OUT,1.1);
    poly(c,[6,-111.6+nod,9.6,-110.6+nod,6,-110+nod]);tG_f(c,'#57505c');zeye(c,4.8,-111.6+nod,.55)}}

/* ---------------- the obelisk's talents and Solar flare ---------------- */
/* R2 a Sunstroke: a mirrored sun dish set behind the shaft (a black iron dish, bloodied, in the dark), drawn before the body */
function tK_obDish(c,D){tw_still(c,'dish',c=>{const y=-61;
  ell(c,0,y,25,25);fs(c,D?'#2a2228':'#e2b84d',OUT,1.8);
  const g=c.createRadialGradient(-6,y-7,2,0,y,22);g.addColorStop(0,D?'#b02a24':'#fffdf0');g.addColorStop(.55,D?'#5a161a':'#e4eaf2');g.addColorStop(1,D?'#1c0a0e':'#9eabbf');c.fillStyle=g;ell(c,0,y,21.6,21.6);c.fill();
  c.beginPath();c.moveTo(14.5,y);c.arc(0,y,14.5,0,TAU);for(let i=0;i<16;i++){const a=i*TAU/16;c.moveTo(Math.cos(a)*14.5,y+Math.sin(a)*14.5);c.lineTo(Math.cos(a)*21.6,y+Math.sin(a)*21.6)}tG_s(c,D?'rgba(255,90,60,.5)':'rgba(110,120,145,.55)',.9);
  c.beginPath();c.arc(0,y,18,Math.PI*1.06,Math.PI*1.46);tG_s(c,D?'rgba(255,120,90,.55)':'#ffffff',2.2);
  const S=[];for(let i=0;i<12;i++){const a=i*TAU/12+.26;S.push([Math.cos(a)*23.3,y+Math.sin(a)*23.3,1])}tG_dots(c,S,D?'#8a8290':'#fff1b0');
  if(D){c.beginPath();for(const a of[.5,2.3,3.9]){const x=Math.cos(a)*24,yy=y+Math.sin(a)*24;c.moveTo(x,yy);c.quadraticCurveTo(x+3,yy+3,x+1,yy+6)}tG_s(c,'#8a8290',1.3)}})}
/* R2 b Scorch: blackened stones round the base, burning (skulls among them in the dark); front=0 inside the body: the burnt sand and the stones behind */
function tK_obStones(c,L,D){c.beginPath();for(const q of L){const x=q[0],y=q[1],r=q[2];c.moveTo(x-r,y);c.lineTo(x-r*.8,y-r*.6);c.lineTo(x-r*.2,y-r*.85);c.lineTo(x+r*.6,y-r*.7);c.lineTo(x+r,y-r*.1);c.lineTo(x+r*.7,y+r*.35);c.lineTo(x-r*.6,y+r*.4);c.closePath()}fs(c,D?'#1c161c':'#2c2428',OUT,1.3);
  c.beginPath();for(const q of L){const x=q[0],y=q[1],r=q[2];c.moveTo(x-r*.5,y-r*.5);c.lineTo(x,y-r*.1);c.lineTo(x+r*.2,y+r*.3);c.moveTo(x,y-r*.1);c.lineTo(x+r*.6,y-r*.4)}tG_s(c,D?'#ff4a2a':'#ff8a2e',1.1);
  c.beginPath();for(const q of L){const x=q[0],y=q[1],r=q[2];c.moveTo(x-r*.75,y-r*.55);c.lineTo(x-r*.2,y-r*.8);c.lineTo(x+r*.4,y-r*.68)}tG_s(c,'rgba(190,180,175,.6)',1)}
function tK_obScorch(c,D,front){
  if(!front){c.beginPath();for(const q of[[-38,2,11,4],[37,1,12,4.4],[-16,10,10,3],[17,10,11,3.2],[0,-4,30,6]]){c.moveTo(q[0]+q[2],q[1]);c.ellipse(q[0],q[1],q[2],q[3],0,0,TAU)}tG_f(c,D?'rgba(10,4,6,.55)':'rgba(45,30,25,.42)');
    tK_obStones(c,[[-38,-7,5.4],[39,-8,5.6]],D);return}
  tw_still(c,'scorch',c=>{tK_obStones(c,D?[[-44,3,5.6],[-7,13,4.6],[34,9,5.6]]:[[-44,3,5.6],[-34,9.5,4.8],[-7,13,4.6],[8,13.4,4.4],[34,9,5.6],[45,3,4.8]],D);
    if(D){tG_skull(c,-34,7,.55,BONE2);tG_skull(c,8,11,.5,BONE2);tG_skull(c,45,1,.5,BONE2)}})}
/* the stones' (and skulls') flames, live */
function tK_obFlames(c,D,t,pw){const L=[[-38,-10,9,2.6],[39,-11,9,2.6],[-44,-.5,10,2.8],[-34,5.5,8,2.2],[-7,9.8,8,2.2],[8,10,8,2.2],[34,5.5,10,2.6],[45,0,8,2.2]],k=1+pw*.9;
  c.save();c.globalCompositeOperation='lighter';tK_flames(c,L,t,D?'rgba(230,50,10,.8)':'rgba(255,110,20,.85)',k);tK_flames(c,L,t+.3,D?'rgba(255,180,60,.8)':'rgba(255,230,140,.9)',k*.55);c.restore()}
/* everything after the body that a talent adds: the scorched stones in front, the coins, the prism, the noon sun's mast; the haze */
function tK_obAfter(c,D,r1,r2,r3,t,hot,pw,tip){
  if(r2==='b'){tK_obScorch(c,D,1);tK_obFlames(c,D,t,pw)}
  if(r2==='a'){/* heat haze rising off the steps, a shine running round the dish */
    c.beginPath();for(let i=0;i<5;i++){const x=[-24,-15,15,24,-31][i],u=(t*.7+i*.37)%1;tK_wave(c,x+(i%2?1:-1)*u*2,-16-u*10,-40-u*18,1.6,t*3+i)}tG_s(c,D?'rgba(255,90,60,.3)':'rgba(255,255,255,.42)',1.2);
    const a=t*.9;c.beginPath();c.arc(0,-61,22.6,a,a+.7);c.moveTo(Math.cos(a+3.2)*22.6,-61+Math.sin(a+3.2)*22.6);c.arc(0,-61,22.6,a+3.2,a+3.6);tG_s(c,D?`rgba(255,80,50,${.5+.4*pw})`:`rgba(255,255,240,${.7+.3*pw})`,1.6+pw*1.4)}
  if(r3==='b'){tw_still(c,'coins',c=>{
    /* heaps of coin at the foot, coins spilt on the steps; gems; in the dark gold teeth, a skull, blood among them */
    const H=[[-21,8,10,8],[22,8.6,9,7]];c.beginPath();for(const h of H){c.moveTo(h[0]-h[2],h[1]);c.quadraticCurveTo(h[0]-h[2]*.7,h[1]-h[3],h[0],h[1]-h[3]);c.quadraticCurveTo(h[0]+h[2]*.7,h[1]-h[3],h[0]+h[2],h[1]);c.closePath()}fs(c,D?'#b08a3a':'#f2c94c',OUT,1.4);
    const C=[[-26,5],[-21,1.5],[-16,5.5],[-23,2],[18,5.6],[23,2.6],[27,6.6],[21,6],[-11,10.5],[13,11],[0,14],[-14,-9],[10,-9.4],[-20,-17],[19,-17],[-4,-17],[5,-1]];
    c.beginPath();for(const q of C){c.moveTo(q[0]+2.2,q[1]);c.ellipse(q[0],q[1],2.2,1.1,0,0,TAU)}fs(c,D?'#c8a04a':'#ffe58a',D?'#5a3a18':'#b8862a',.8);
    tG_dots(c,[[-22,.2,.6],[19,4.6,.6],[-12,9.6,.5],[-24,1.3,.5]],D?'#ffd0a0':'#ffffff');
    if(!D){tG_dots(c,[[-17,3.8,1.4,1],[25,4.8,1.3,.9]],'#d1483b');tG_dots(c,[[-25,6.4,1.2,.9],[18,7.6,1.2,.9]],'#3f8ad8')}
    else{tG_skull(c,-29,7,.5,BONE2);c.beginPath();for(const q of[[20,3],[24,5],[-18,2]]){c.moveTo(q[0]-.8,q[1]);c.lineTo(q[0],q[1]-1.8);c.lineTo(q[0]+.8,q[1])}fs(c,BONE,OUT,.7);tG_dots(c,[[-20,11,4,1.1],[24,11,3,1]],'rgba(140,10,16,.85)')}})
    /* a glint hopping over the gold */
    const k=Math.floor(t*1.3)%5,u=(t*1.3)%1,P=[[-21,1],[22,2.5],[-11,9],[-20,-17],[27,5]][k],a=Math.sin(u*Math.PI)*3.2;c.beginPath();c.moveTo(P[0],P[1]-a);c.lineTo(P[0]+.5,P[1]-.5);c.lineTo(P[0]+a,P[1]);c.lineTo(P[0]+.5,P[1]+.5);c.lineTo(P[0],P[1]+a);c.lineTo(P[0]-.5,P[1]+.5);c.lineTo(P[0]-a,P[1]);c.lineTo(P[0]-.5,P[1]-.5);c.closePath();tG_f(c,D?'#ffd0a0':'#ffffff')}
  if(r1==='a'){tw_still(c,'prism',c=>{
    /* a crystal prism held in gold claws on the cap (a blood crystal in iron claws in the dark) */
    tG_crystal(c,1.8,-104,21,5,0,D?['#ff9a8a','#c8202a','#5a0a10','rgba(255,210,200,.85)']:['#ffffff','#cdeeff','#a9b6ff','rgba(255,255,255,.95)'],.72);
    c.beginPath();for(const s of[-1,1]){c.moveTo(1.8+s*1.6,-101);c.quadraticCurveTo(1.8+s*6.4,-103,1.8+s*5.4,-109)}c.moveTo(1.8,-101);c.lineTo(1.8,-108);tG_s(c,OUT,3.2);tG_s(c,D?'#57505c':'#f2c94c',1.6);
    ell(c,1.8,-102.6,4.2,1.6);fs(c,D?'#3a3540':'#e2b84d',OUT,1)});
    /* the light it splits (a red throb in the dark) */
    if(!D){const a=.35+.25*Math.sin(t*2.1)+pw*.4;c.save();c.globalCompositeOperation='lighter';const R=['255,80,80','255,230,90','90,170,255'];for(let i=0;i<3;i++){c.beginPath();c.moveTo(4,-114);c.lineTo(17+i*1.4,-124+i*4.2);c.moveTo(-.4,-114);c.lineTo(-13-i*1.4,-121+i*4.2);tG_s(c,`rgba(${R[i]},${a})`,1.5)}c.restore()}
    else{c.beginPath();c.moveTo(1.8,-108);c.lineTo(1.8,-121);tG_s(c,`rgba(255,90,60,${.45+.3*Math.sin(t*2.6)+pw*.4})`,1.6)}}
  if(r3==='a'){const sy=-157,sx=1.8;
    tw_still(c,'mast',c=>{
      /* the gold mast and its stays (an iron mast hung with chains in the dark) */
      c.beginPath();c.moveTo(-8.5,-86);c.lineTo(sx,-140);c.lineTo(12,-88.5);tG_s(c,OUT,2.2);tG_s(c,D?'#57505c':'#e2b84d',1);
      tG_bars(c,[[sx,tip,sx,sy+10]],2.4,D?'#3a3540':'#f2c94c');line(c,sx-.6,tip-2,sx-.6,sy+12,D?'rgba(255,120,90,.3)':'rgba(255,255,230,.8)',.8);
      c.beginPath();c.ellipse(sx,tip-1,3.4,1.4,0,0,TAU);c.moveTo(sx+3,-140);c.ellipse(sx,-140,3,1.2,0,0,TAU);fs(c,D?'#2a2228':'#e2b84d',OUT,1);
      if(D){c.beginPath();c.moveTo(sx,-136);c.quadraticCurveTo(sx-7,-128,sx-9,-117);c.moveTo(sx,-132);c.quadraticCurveTo(sx+8,-124,sx+10,-112);tG_s(c,OUT,2.8);c.setLineDash([2,1.3]);tG_s(c,'#7d7680',1.5);c.setLineDash([]);tG_skull(c,sx+10,-109,.45,BONE2)}});
    /* its rays turning (iron thorns round a black sun in the dark), faster in a flare */
    const sp=t*.3+pw*t*2.6,ex=pw*5;c.beginPath();for(let i=0;i<16;i++){const g=i*TAU/16+sp,R2=(i%2?16:20.5)+ex+(D?2:0),w=D?.07:.11,R1=10;c.moveTo(sx+Math.cos(g-w)*R1,sy+Math.sin(g-w)*R1);c.lineTo(sx+Math.cos(g)*R2,sy+Math.sin(g)*R2);c.lineTo(sx+Math.cos(g+w)*R1,sy+Math.sin(g+w)*R1);c.closePath()}fs(c,D?'#3a3040':'#f6c94c',OUT,1.1);
    glow(c,sx,sy,26+pw*18+Math.sin(t*2)*2,D?'255,40,30':'255,215,110',D?.45+.3*pw:.5+.35*pw);
    tw_still(c,'sun',c=>{
      if(!D){ell(c,sx,sy,11.5,11.5);fs(c,'#f2c94c',OUT,1.7);ell(c,sx,sy,8.8,8.8);tG_f(c,'#ffe58a');ell(c,sx-1.2,sy-1.4,5,5);tG_f(c,'#fff6d4');
        c.beginPath();c.arc(sx-3,sy-.6,1.6,Math.PI*1.1,Math.PI*1.9);c.moveTo(sx+4.6,sy-.6);c.arc(sx+3,sy-.6,1.6,Math.PI*1.1,Math.PI*1.9);c.moveTo(sx-2.4,sy+3);c.quadraticCurveTo(sx,sy+5,sx+2.4,sy+3);tG_s(c,'#b07a1a',1.1);
        c.beginPath();c.arc(sx,sy,10.3,Math.PI*1.05,Math.PI*1.5);tG_s(c,'#ffffff',1.1)}
      else{ell(c,sx,sy,11.5,11.5);fs(c,'#0b0609',OUT,1.7);c.beginPath();c.arc(sx,sy,9.6,0,TAU);tG_s(c,'#c81e24',1.6);c.beginPath();c.arc(sx,sy,11.2,Math.PI*1.1,Math.PI*1.6);tG_s(c,'rgba(255,160,120,.6)',1.1);
        c.beginPath();c.moveTo(sx-5,sy);c.quadraticCurveTo(sx,sy-3.6,sx+5,sy);c.quadraticCurveTo(sx,sy+3.2,sx-5,sy);tG_f(c,'#ff4a2a');ell(c,sx,sy,.9,2.6);tG_f(c,'#1b0508')}})}}
/* R1 b Focus: a gold lens ring before the eye, clamped to the shaft (an iron ring of teeth round a red glass in the dark) */
function tK_obLens(c,D,ey){tw_still(c,'lens',c=>{
  ell(c,0,ey,11.4,11.4);tG_f(c,D?'rgba(255,50,30,.16)':'rgba(205,240,255,.26)');
  c.beginPath();for(const a of[.79,2.36,3.93,5.5]){const k=Math.cos(a),s=Math.sin(a);c.moveTo(k*11-s*1.8,ey+s*11+k*1.8);c.lineTo(k*15.4-s*1.4,ey+s*15.4+k*1.4);c.lineTo(k*15.4+s*1.4,ey+s*15.4-k*1.4);c.lineTo(k*11+s*1.8,ey+s*11-k*1.8);c.closePath()}fs(c,D?'#3a3540':'#e2b84d',OUT,1.1);
  c.beginPath();c.arc(0,ey,12.2,0,TAU);tG_s(c,OUT,5);tG_s(c,D?'#4a4250':'#f2c94c',3);
  if(D){c.beginPath();for(let i=0;i<10;i++){const a=i*TAU/10+.3,k=Math.cos(a),s=Math.sin(a);c.moveTo(k*11-s*1.3,ey+s*11+k*1.3);c.lineTo(k*7.6,ey+s*7.6);c.lineTo(k*11+s*1.3,ey+s*11-k*1.3);c.closePath()}fs(c,BONE,OUT,.8)}
  else{c.beginPath();c.arc(0,ey,12.2,Math.PI*1.05,Math.PI*1.5);tG_s(c,'#fff6c8',1.2);c.beginPath();c.moveTo(-6.6,ey-4.4);c.quadraticCurveTo(-4.6,ey-7.4,-1.2,ey-8.2);tG_s(c,'rgba(255,255,255,.8)',1.3);tG_dots(c,[[0,ey-12.2,1.6],[0,ey+12.2,1.4]],'#d1483b')}})}
/* Solar flare: rays thrown out all round the eye, a ring of light breaking from it again and again, a great glow */
function tK_obFlare(c,D,ey,t,pw,noon){c.save();c.globalCompositeOperation='lighter';const sp=t*.5;
  c.beginPath();for(let i=0;i<18;i++){const g=i*TAU/18+sp,R2=(i%2?40:58)*(.55+.45*pw)+Math.sin(t*9+i)*3,w=.075;c.moveTo(Math.cos(g-w)*11,ey+Math.sin(g-w)*11);c.lineTo(Math.cos(g)*R2,ey+Math.sin(g)*R2*.92);c.lineTo(Math.cos(g+w)*11,ey+Math.sin(g+w)*11);c.closePath()}
  tG_f(c,D?`rgba(255,70,30,${.4*pw})`:`rgba(255,240,170,${.42*pw})`);
  const u=(t*1.7)%1;c.beginPath();c.ellipse(0,ey,14+u*44,(14+u*44)*.9,0,0,TAU);tG_s(c,D?`rgba(255,110,70,${pw*(1-u)*.9})`:`rgba(255,250,215,${pw*(1-u)})`,2.6*(1-u)+.6);c.restore();
  glow(c,0,ey,50*pw,D?'255,60,30':'255,225,140',.3*pw)}
/* ---------------- the Hunter's hide / the Butcher's blind ---------------- */
/* still (tw_still): the stand, the screen, the roof and what hangs from it; live: the poacher, his crossbow, the lantern's light */
function tG_hide(c,st,D){const t=st.t,fire=clamp(st.fire||0,0,1),aim=st.aim==null?-.3:st.aim,ca=Math.cos(aim),sa=Math.sin(aim),L=ca<0,a=Math.atan2(sa,Math.abs(ca)),F=L?-1:1,br=Math.sin(t*2.2)*.5,rc=fire*3;
  /* talents: R1 a Broadheads (barbed bolts) / b Snare bolts (rope coils); R2 a Hawk (perched, circling now and then) / b Trophy hunter (trophy board,
     pelts); R3 a Deadeye (a scoped crossbow, a target) / b Hunting party (a second hunter, a hound). Power: Mark the prey (a red mark over the hide). */
  const TT=tK_T(st),r1=TT[0],r2=TT[1],r3=TT[2],pw=tK_pw(st),up=pw*5;
  c.lineJoin='round';c.lineCap='round';
  const W1=D?'#3a2a1c':'#8c5c30',W2=D?'#2b1c12':'#6b4a2a',skin=D?ROT:'#efc29a',cloak=D?'#4a3a3e':'#4f7a36';
  tw_still(c,'stand',c=>{
  /* the ground: leaf litter, ferns and toadstools (a butcher's block, blood and bones in the dark) */
  c.fillStyle=D?'rgba(110,10,14,.5)':'rgba(70,95,40,.35)';ell(c,0,-1,35,11);c.fill();
  if(!D){c.beginPath();for(const q of[[-31,1,-41,-9],[-31,1,-35,-15],[-31,1,-26,-15],[-31,1,-20,-7],[31,2,39,-8],[31,2,33,-14],[31,2,25,-12]])tG_leaf(c,q[0],q[1],q[2],q[3],3);fs(c,'#4f8a3c',OUT,1.2);
    c.beginPath();for(const q of[[-31,1,-39,-8],[-31,1,-34,-13],[-31,1,-27,-13],[31,2,37,-7],[31,2,32,-12]]){c.moveTo(q[0],q[1]);c.lineTo(q[2],q[3])}tG_s(c,'#7fbf5a',.9);
    c.beginPath();c.rect(-17.6,-1,1.6,4);c.rect(-12.8,0,1.4,3.6);tG_f(c,'#efe6cf');c.beginPath();c.moveTo(-20,-.6);c.quadraticCurveTo(-16.8,-6,-13.6,-.6);c.closePath();c.moveTo(-14.8,.4);c.quadraticCurveTo(-12.1,-4,-9.4,.4);c.closePath();fs(c,'#c8443a',OUT,1);
    tG_dots(c,[[-17.6,-3,.6],[-15.6,-2.4,.5],[-12.4,-1.6,.5]],'#fff');tG_dots(c,[[6,5,1.6,.9],[-6,4,1.4,.8],[14,6,1.5,.8],[-24,6,1.3,.7]],'#d9a441')}
  else{/* the chopping block with its cleaver */
    rr(c,-36,-11,13,11,2);fs(c,W2,OUT,1.4);ell(c,-29.5,-11,6.5,2.4);fs(c,'#5a2a24',OUT,1.2);
    c.save();c.translate(-30,-12);c.rotate(-.35);poly(c,[-5,0,4,0,4.6,-6,-4.6,-7]);fs(c,'#8a8f9a',OUT,1.1);line(c,4,-3,10,-4,OUT,3);line(c,4,-3,10,-4,'#3a2a1c',1.6);c.restore();drip(c,-34,-8,4,1.2);
    tG_bars(c,[[18,3,25,1],[-14,4,-8,5]],1.6,BONE)}
  /* the stilts: the back pair, a cross brace, the front pair (long bones in the dark) and the ladder (ribs for rungs) */
  tG_bars(c,[[-15,-3,-14,-29],[15,-3,14,-29]],2.8,W2);
  c.beginPath();c.moveTo(-19,-4);c.lineTo(18,-22);c.moveTo(19,-4);c.lineTo(-18,-22);tG_s(c,OUT,4.2);tG_s(c,D?'#5a3a2a':'#7c5228',2);
  tG_bars(c,[[-21,2,-19,-29],[21,2,19,-29]],4.4,D?BONE2:'#7c5228');
  if(D){c.beginPath();for(const x of[-22.4,-19.6,19.6,22.4]){c.moveTo(x+2.2,1.6);c.ellipse(x,1.6,2.2,2.2,0,0,TAU)}tG_s(c,OUT,2.4);tG_f(c,BONE)}
  else{c.beginPath();c.moveTo(-20.4,-2);c.lineTo(-19.2,-25);c.moveTo(21.6,-2);c.lineTo(20.4,-25);tG_s(c,'rgba(40,20,5,.35)',1)}
  c.beginPath();c.moveTo(-1.6,-14.6);c.lineTo(1.6,-11.4);c.moveTo(1.6,-14.6);c.lineTo(-1.6,-11.4);for(const s of[-1,1]){c.moveTo(s*21,-21);c.lineTo(s*18,-19)}tG_s(c,D?'#9c0f14':'#d9c48a',1.4);
  tG_bars(c,[[27,3,23,-30],[34,2,30,-30]],1.8,D?BONE2:'#9a6a38');
  c.beginPath();for(let i=0;i<5;i++){const u=i/5+.08,y0=lerp(3,-30,u);c.moveTo(lerp(27,23,u),y0);if(D)c.quadraticCurveTo(lerp(30.5,26.5,u),y0+2,lerp(34,30,u),lerp(2,-30,u));else c.lineTo(lerp(34,30,u),lerp(2,-30,u))}tG_s(c,OUT,2.8);tG_s(c,D?BONE:'#b57d47',1.4);
  /* the floor */
  rr(c,-26,-34,52,6,2);fs(c,W1,OUT,1.6);c.beginPath();c.moveTo(-24,-31);c.lineTo(24,-31);tG_s(c,D?'rgba(0,0,0,.4)':'rgba(40,20,5,.35)',1);
  tG_dots(c,[[-22,-31,2.2],[0,-31,2.2],[22,-31,2.2]],D?'#5a3a2a':'#d1a46a');
  if(D){drip(c,-12,-28,5,1.4);drip(c,9,-28,3,1.2)}
  /* the dark inside of the blind, the back poles, a basket of spare bolts */
  rr(c,-21,-60,42,22,2);tG_f(c,D?'#170c10':'#3a2818');
  tG_bars(c,[[-17,-33,-16,-61],[17,-33,16,-61]],2.2,W2);
  c.beginPath();for(const x of[14,17,20]){c.moveTo(x,-36);c.lineTo(x-1+(x-17)*.3,-49)}tG_s(c,OUT,2.6);tG_s(c,D?BONE:'#9a6a38',1.2);
  c.beginPath();for(const x of[14,17,20]){const tx=x-1+(x-17)*.3;c.moveTo(tx,-49);c.lineTo(tx-1.7,-45.6);c.lineTo(tx+1.7,-45.6);c.closePath()}tG_f(c,D?'#9c0f14':'#e2683a');
  });
  /* the hunter's body, behind the screen (a leather apron, bloody, on the butcher); he stands up for the power */
  const body=c=>{rr(c,-8.5,-49,17,18,5);fs(c,cloak,OUT,1.5);
  if(!D)tG_dots(c,[[-4.6,-44,2.6,1.6],[3,-47,2.4,1.4],[5,-42.6,2,1.4]],'#6a9a48');else{rr(c,-5,-46,10,14,2);tG_f(c,'#8a7a68');tG_dots(c,[[-1.4,-43,2.4,1.6],[2,-41,1.6,1.2]],'#9c0f14')}
  };
  if(up>0){c.save();c.translate(0,-up);body(c);c.restore()}else tw_still(c,'body',body);
  tw_still(c,'screen'+r1+r2,c=>{
  /* the screen: woven withies, leafy branches tucked in (a hide stretched on bones, stitched, a bloody hand on it, in the dark) */
  if(!D){rr(c,-25,-40.5,50,9.5,2.5);fs(c,'#a87a44',OUT,1.6);
    c.beginPath();for(let y=-38;y<-32;y+=2.7){c.moveTo(-24,y);for(let x=-24;x<24;x+=4)c.quadraticCurveTo(x+2,y+(((x+24)/4)%2?1.1:-1.1),x+4,y)}tG_s(c,'rgba(80,45,15,.55)',1.1);
    c.beginPath();for(let x=-20;x<=20;x+=8){c.moveTo(x,-40);c.lineTo(x,-31.5)}tG_s(c,'rgba(70,40,12,.6)',1.6);line(c,-23,-39.4,23,-39.4,'rgba(255,230,180,.45)',1);
    tG_blobs(c,[[-25,-41,5.5,4.2],[-21,-44,4,3.2],[25.5,-39.6,5,4],[-27,-36,3.6,3]],'#4c8a3c',2.6);tG_dots(c,[[-26,-42.4,2.6,1.6],[24.6,-41,2.4,1.5]],'#6fb352')}
  else{rr(c,-25,-40.5,50,9.5,2);fs(c,'#9a7a68',OUT,1.6);c.beginPath();c.rect(-25,-36.5,50,5.5);tG_f(c,'rgba(60,20,20,.25)');
    c.beginPath();for(const x of[-9,9]){for(let y=-39;y<-32;y+=2.2){c.moveTo(x-1.4,y);c.lineTo(x+1.4,y+1.4);c.moveTo(x+1.4,y);c.lineTo(x-1.4,y+1.4)}c.moveTo(x,-40);c.lineTo(x,-31.5)}tG_s(c,'#3a1418',.9);
    c.beginPath();c.ellipse(-16,-35,2.6,2.2,0,0,TAU);for(let i=0;i<5;i++){const g=-2.4+i*.42;c.moveTo(-16+Math.cos(g)*2.2,-35+Math.sin(g)*2);c.lineTo(-16+Math.cos(g)*5,-35+Math.sin(g)*4.6)}tG_f(c,'rgba(122,14,18,.85)');tG_s(c,'rgba(122,14,18,.85)',1.3);
    tG_bars(c,[[-26,-40.5,26,-40.5]],1.8,BONE2);drip(c,4,-31,4,1.2)}
  /* the front poles */
  tG_bars(c,[[-23,-34,-22,-61],[23,-34,22,-61]],2.8,D?BONE2:'#7c5228');
  if(r2==='b')tK_hdPelts(c,D);if(r1==='b')tK_hdSnares(c,D,0);
  });
  /* the hunter's head, turned the way he aims (one picture per way): pointed hood and scarf (a leather hood with eyeholes in the dark) */
  const head=c=>{const hx=-4.4*F,hy=-51;
  c.beginPath();c.moveTo(hx+6.8,hy);c.ellipse(hx,hy,6.8,6.6,0,0,TAU);c.moveTo(hx-3*F,hy-5);c.quadraticCurveTo(hx-11*F,hy-6,hx-12*F,hy+2);c.quadraticCurveTo(hx-8*F,hy,hx-5*F,hy+2);c.closePath();tG_s(c,OUT,3);tG_f(c,cloak);
  if(!D){ell(c,hx+1.6*F,hy+1,4.2,4.4);tG_f(c,skin);c.beginPath();c.moveTo(hx-2.6*F,hy+1.8);c.quadraticCurveTo(hx+1.6*F,hy+.6,hx+5.8*F,hy+1.4);c.lineTo(hx+5.2*F,hy+5.2);c.quadraticCurveTo(hx+1*F,hy+6.6,hx-2.6*F,hy+4.6);c.closePath();tG_f(c,'#7a5232');
    tG_dots(c,[[hx+3.1*F,hy-.5,.95,1.15]],'#1b1020');line(c,hx+1.2*F,hy-2.5,hx+4.6*F,hy-2.3,'#5a3a22',1.1);line(c,hx-5*F,hy-4.4,hx+1*F,hy-6.2,'rgba(255,255,255,.3)',1.2)}
  else{c.beginPath();c.arc(hx,hy,6.2,-1.3,.7);tG_s(c,'rgba(255,90,60,.6)',1.3);c.beginPath();c.ellipse(hx+1.4*F,hy+1,4.4,4.6,0,0,TAU);tG_f(c,'#120a0e');zeye(c,hx+3*F,hy-.4,.9);tG_dots(c,[[hx-.4*F,hy-.4,.7]],'#c81e24');line(c,hx-4*F,hy+5,hx+5*F,hy+5,'#5a4a3c',1.6)}
  if(r3==='a')tK_hdCap(c,D,hx,hy,F);
  };
  if(up>0){c.save();c.translate(0,-up);head(c);c.restore()}else tw_still(c,(F>0?'headR':'headL')+(r3==='a'?'c':''),head);
  /* the crossbow, turned to the target and flipped when it points left so it is never upside down; the arms and hands on it */
  const cs=Math.cos(a),sn=Math.sin(a),by=-41-up*.5,P=(lx,ly)=>[F*((lx-rc)*cs-ly*sn),by+(lx-rc)*sn+ly*cs],hr=P(-5,2.2),hf=P(4,2.4),sh1=[-6.5*F,-45],sh2=[2*F,-45.5];
  c.beginPath();c.moveTo(sh1[0],sh1[1]-up);c.lineTo(hr[0],hr[1]);c.moveTo(sh2[0],sh2[1]-up);c.lineTo(hf[0],hf[1]);tG_s(c,OUT,4.6);tG_s(c,D?'#2a2228':'#3f6a2c',2.8);
  c.save();c.translate(0,by);c.scale(F,1);c.rotate(a);c.translate(-rc,0);if(r3==='a')tK_hdScope(c,D,0);
  const rel=fire>.4,tx=rel?8.8:4.6,ty=rel?8.8:7.4,nut=rel?tx:-2.6;
  c.beginPath();c.moveTo(-13,-1.1);c.lineTo(10,-2);c.lineTo(11,1.5);c.lineTo(-5,2);c.quadraticCurveTo(-9.5,2.4,-13.5,4.6);c.closePath();fs(c,D?BONE2:'#6b3e1c',OUT,1.2);
  line(c,-10.6,-.3,7.6,-1.2,D?'rgba(255,255,255,.4)':'rgba(255,215,160,.45)',.9);
  c.beginPath();c.rect(-1,-2,1.8,4);c.rect(5.6,-2.2,1.8,3.8);tG_f(c,D?'#5a1418':'#4d566b');line(c,-3.6,2,-7.4,5,OUT,1.5);
  c.beginPath();c.moveTo(11,-1.4);c.quadraticCurveTo(10.4,-5.4,tx,-ty);c.moveTo(11,1.4);c.quadraticCurveTo(10.4,5.4,tx,ty);tG_s(c,OUT,4);tG_s(c,D?BONE:'#dfe5ee',2.2);
  c.beginPath();c.moveTo(tx,-ty);c.lineTo(nut,0);c.lineTo(tx,ty);tG_s(c,D?'#c2545a':'#f4f0e4',1);
  rr(c,8.8,-2.6,4.4,5.2,1.1);fs(c,D?'#3a3540':'#4d566b',OUT,1);if(r3==='a')tK_hdScope(c,D,1);
  if(!rel){c.beginPath();c.moveTo(nut,0);c.lineTo(15.5,0);tG_s(c,OUT,3.2);tG_s(c,D?BONE:'#7a4a22',1.5);if(r1==='a')poly(c,[14.6,-4.4,23,0,14.6,4.4,16.4,1.4,14.4,1.6,15.4,0,14.4,-1.6,16.4,-1.4]);else poly(c,[15,-2.5,21.5,0,15,2.5,16.2,0]);fs(c,D?BONE2:'#eef2f8',OUT,1);
    if(r1==='b'){c.beginPath();c.ellipse(12.6,0,1.6,2.8,0,0,TAU);c.moveTo(11.4,2.4);c.quadraticCurveTo(8,6,3,5.2);tG_s(c,D?'#8a8f9a':'#d9b87a',1.1)}
    if(pw>0){c.beginPath();c.moveTo(nut+.6,0);c.lineTo(nut+5.6,-4.2*pw-2);c.lineTo(nut+7.4,0);c.lineTo(nut+5.6,4.2*pw+2);c.closePath();fs(c,'#e8202a',OUT,.9)}
    else{poly(c,[nut+.6,0,nut+4.2,-2.2,nut+5.6,0,nut+4.2,2.2]);tG_f(c,D?'#9c0f14':'#e2683a')}}
  else{c.beginPath();for(const y of[-3,0,3]){c.moveTo(15+(1-fire)*14,y*.6);c.lineTo(26+(1-fire)*18,y)}tG_s(c,`rgba(255,255,255,${fire*.85})`,1.2)}
  c.restore();
  c.beginPath();c.moveTo(hr[0]+1.9,hr[1]);c.ellipse(hr[0],hr[1],1.9,1.9,0,0,TAU);c.moveTo(hf[0]+1.9,hf[1]);c.ellipse(hf[0],hf[1],1.9,1.9,0,0,TAU);fs(c,D?ROT:'#efc29a',OUT,1);
  tw_still(c,'roof'+r2,c=>{
  /* the roof: a lean-to of poles and bark heaped with leafy branches (black rags in the dark) */
  if(!D){poly(c,[-31,-59,31,-59,23,-69,-23,-69]);fs(c,'#6b4a2a',OUT,1.6);c.beginPath();c.moveTo(-31,-59);c.lineTo(31,-59);c.lineTo(29,-56.5);c.lineTo(-29,-56.5);c.closePath();tG_f(c,'#2e2014');
    tG_blobs(c,[[-27,-61,7,5],[-17,-68,9,6],[-4,-72,10,6.5],[9,-71,9,6],[21,-66,8,5.5],[28,-60,6,4.5],[-31,-56,4,3.4],[31,-55.5,3.6,3]],'#4c8a3c',3);
    tG_dots(c,[[-19,-71,5,2.6],[-6,-75,5.5,2.8],[7,-74,4.6,2.4],[-28,-63,3.4,2],[20,-68.5,4,2.2]],'#6fb352');tG_dots(c,[[12,-67,5,2.4],[25,-62,4,2],[-12,-64.5,4,1.8]],'#3d7432')}
  else{c.beginPath();c.moveTo(-31,-58);c.lineTo(-23,-69);c.lineTo(23,-69);c.lineTo(31,-58);c.lineTo(28,-53);c.lineTo(25,-57);c.lineTo(19,-51);c.lineTo(15,-57);c.lineTo(7,-55);c.lineTo(0,-57);c.lineTo(-8,-54);c.lineTo(-13,-57);c.lineTo(-20,-55);c.lineTo(-26,-50);c.closePath();fs(c,'#3a3038',OUT,1.6);
    c.beginPath();c.moveTo(-20,-66);c.lineTo(-12,-60);c.moveTo(4,-67);c.lineTo(10,-59);c.moveTo(18,-66);c.lineTo(22,-60);tG_s(c,'rgba(0,0,0,.4)',1.2);tG_dots(c,[[-6,-63,1.6,1.1],[13,-64,1.2,.9]],'#0e0608');
    tG_bars(c,[[-30,-69.5,30,-69.5]],2.4,BONE2)}
  if(r2==='b')tK_hdBoard(c,D);if(r2==='a')tK_hdPerch(c,D);
  /* the trophy over it: a stag's skull and antlers (an ox skull, horned, in the dark) */
  if(!D){c.beginPath();for(const s of[-1,1]){c.moveTo(s*2.4,-74);c.quadraticCurveTo(s*9,-78,s*11,-88);c.moveTo(s*7,-79);c.lineTo(s*4.6,-85);c.moveTo(s*9.6,-83);c.lineTo(s*14.6,-86.6);c.moveTo(s*10.6,-86);c.lineTo(s*9,-91)}tG_s(c,OUT,3.4);tG_s(c,'#efe3c4',1.7);
    poly(c,[-3.4,-76,3.4,-76,1.6,-67.5,-1.6,-67.5]);fs(c,'#f3ead2',OUT,1.2);tG_dots(c,[[-1.5,-73,.8,1],[1.5,-73,.8,1]],'#2b2130')}
  else{c.beginPath();for(const s of[-1,1]){c.moveTo(s*3,-75);c.quadraticCurveTo(s*12,-76,s*13,-84);c.quadraticCurveTo(s*12.5,-88,s*9,-87)}tG_s(c,OUT,4.2);tG_s(c,BONE2,2.4);
    poly(c,[-4.2,-77,4.2,-77,2,-66,-2,-66]);fs(c,BONE,OUT,1.2);tG_dots(c,[[-1.8,-73,1.1,1.3],[1.8,-73,1.1,1.3]],'#1b0b0e');tG_dots(c,[[-1.8,-73,.5],[1.8,-73,.5]],'#ff4a2a')}
  /* what hangs from the eaves: a pheasant and a hare, a robin on the roof (a side of meat, a red lantern, in the dark) */
  c.save();c.translate(-28,-57);
  if(!D){line(c,-3,0,3,0,'#d9c48a',1.2);c.beginPath();c.moveTo(-3,0);c.lineTo(-3,4.4);c.moveTo(3,0);c.lineTo(3,4);tG_s(c,'#d9c48a',1);
    c.beginPath();tG_leaf(c,-3,15,-4.6,31,1.8);fs(c,'#b88a4a',OUT,1);c.beginPath();for(let i=0;i<4;i++){const y=19+i*3;c.moveTo(-5,y);c.lineTo(-2.4,y+.4)}tG_s(c,'rgba(60,30,10,.6)',.8);
    c.beginPath();c.moveTo(-.4,12.6);c.ellipse(-3,12.6,2.6,5.4,.08,0,TAU);fs(c,'#b8642a',OUT,1.1);ell(c,-3,6.4,1.9,2.4);fs(c,'#2f6a4a',OUT,1);tG_dots(c,[[-2.4,6.2,.8,1]],'#d1483b');
    c.beginPath();c.moveTo(5.6,12);c.ellipse(3,12,2.6,6.4,-.08,0,TAU);c.moveTo(5.6,19.6);c.ellipse(3.4,19.6,2.2,2,0,0,TAU);tG_s(c,OUT,2.2);tG_f(c,'#a08468');
    c.beginPath();tG_leaf(c,2.8,21,1.6,28,1.1);tG_leaf(c,4,21,5.6,27.6,1.1);fs(c,'#a08468',OUT,.9);tG_dots(c,[[2.4,12.4,.9,3.6]],'rgba(255,240,215,.5)')}
  else{line(c,0,0,0,4,'#5a5260',1.3);c.beginPath();c.moveTo(0,4);c.quadraticCurveTo(2.6,6,0,8);tG_s(c,'#8a8f9a',1.4);c.beginPath();c.moveTo(-1,8);c.quadraticCurveTo(-7,12,-6,22);c.quadraticCurveTo(-2,29,3,25);c.quadraticCurveTo(7,16,1,8);c.closePath();fs(c,MEAT2,OUT,1.4);
    c.beginPath();c.moveTo(-1,8);c.quadraticCurveTo(-7,12,-6,22);c.quadraticCurveTo(-4.6,24,-3.8,22);c.quadraticCurveTo(-4.6,14,0,9);tG_f(c,'#e8d0b8');c.beginPath();for(let i=0;i<4;i++){c.moveTo(-3,12+i*3.4);c.quadraticCurveTo(0,11+i*3.4,4,13+i*3.2)}tG_s(c,BONE,1.2);drip(c,1,26,3,1.2)}
  c.restore();
  if(!D){const bx=15,by=-73.5,lk=1;c.beginPath();c.moveTo(bx-3,by+.5);c.lineTo(bx-7*lk,by+2.6);c.lineTo(bx-6*lk,by+.2);c.closePath();c.moveTo(bx+3.4,by);c.ellipse(bx,by,3.4,2.7,0,0,TAU);c.moveTo(bx+2*lk+2,by-2.8);c.ellipse(bx+2*lk,by-2.8,2,1.9,0,0,TAU);fs(c,'#7a5a3a',OUT,1);
    ell(c,bx+1.6*lk,by+.4,1.8,1.6);tG_f(c,'#e2683a');poly(c,[bx+3.6*lk,by-3.2,bx+5.6*lk,by-2.6,bx+3.6*lk,by-2.2]);tG_f(c,'#e2b84d');tG_dots(c,[[bx+2.6*lk,by-3.2,.55]],'#1b1020')}
  });
  tK_hdAfter(c,st,D,r1,r2,r3,pw,t,F,a,fire);
  if(D){/* the red lantern swinging under the eave, flies about the meat */
    const lr=Math.sin(t*1.7+1)*.1;glow(c,28-Math.sin(lr)*10,-57+Math.cos(lr)*10,16,'255,60,40',.65+.15*Math.sin(t*7));
    c.save();c.translate(28,-57);c.rotate(lr);line(c,0,0,0,4,'#5a5260',1.2);rr(c,-3,4,6,9,1.6);fs(c,'#1c1820',OUT,1.1);rr(c,-1.6,6,3.2,5,1);tG_f(c,'#ff5a3a');c.restore();
    c.beginPath();for(let i=0;i<4;i++){const g=t*(3+i*.7)+i*1.7,x=-26+Math.cos(g)*6,y=-42+Math.sin(g*1.3)*5;c.moveTo(x+.8,y);c.ellipse(x,y,.8,.8,0,0,TAU)}tG_f(c,'#0e0608')}}

/* ---------------- the hide's talents and Mark the prey ---------------- */
/* R3 a: a hunter's cap with a long feather (a cap of crow feathers in the dark), on the head picture */
function tK_hdCap(c,D,hx,hy,F){const X=v=>hx+v*F;
  c.beginPath();tG_leaf(c,X(-4),hy-4.4,X(-21),hy-5.4,2.6);if(D){tG_leaf(c,X(-4),hy-4,X(-17),hy-1,2);tG_leaf(c,X(-4),hy-5,X(-16),hy-9.6,2)}fs(c,D?'#141018':'#d1483b',OUT,1.1);
  if(!D){c.beginPath();c.moveTo(X(-4.4),hy-4.6);c.lineTo(X(-19.6),hy-5.4);tG_s(c,'rgba(255,255,255,.8)',.8)}
  c.beginPath();c.moveTo(X(8.4),hy-2);c.lineTo(X(3),hy-3.6);c.quadraticCurveTo(X(-.4),hy-7.6,X(-8.6),hy-6.2);c.lineTo(X(-6.8),hy-1.8);c.closePath();fs(c,D?'#241e26':'#3f6228',OUT,1.3);
  line(c,X(-6.4),hy-3,X(3.6),hy-3.6,D?'#9c0f14':'#e2b84d',1.4)}
/* R3 a: the long scoped crossbow, in the bow's own frame: stage 0 the longer butt (under the stock), stage 1 the scope on top */
function tK_hdScope(c,D,k){
  if(!k){poly(c,[-21,-.6,-12,-1.1,-12.4,4.4,-20,5.6]);fs(c,D?BONE2:'#5a3218',OUT,1.2);line(c,-19.4,.6,-13,.2,D?'rgba(255,255,255,.35)':'rgba(255,215,160,.4)',.8);return}
  c.beginPath();c.rect(-2.6,-4.6,1.4,3);c.rect(4.6,-4.6,1.4,3);tG_f(c,D?'#3a3540':'#4d566b');
  rr(c,-7,-7.4,15.6,3.6,1.6);fs(c,D?BONE:'#c99a32',OUT,1.1);c.beginPath();c.rect(-7.6,-7.9,2,4.6);c.rect(7.4,-7.9,2,4.6);fs(c,D?BONE2:'#8a6420',OUT,.9);
  ell(c,9.4,-5.6,.9,1.8);tG_f(c,D?'#ff3b2f':'#bfeaff');line(c,-5,-6.6,6,-6.6,'rgba(255,255,255,.55)',.7)}
/* R2 b: pelts hung on the blind: a wolf skin over the screen, a fox on the pole (a flayed skin and a scalp in the dark) */
function tK_hdPelts(c,D){
  c.beginPath();c.moveTo(-25,-41.5);c.lineTo(-9,-41.5);c.quadraticCurveTo(-8,-35,-10,-28);c.lineTo(-12,-24);c.lineTo(-13.4,-28.4);c.lineTo(-17,-27.6);c.lineTo(-19.4,-23);c.lineTo(-20.6,-28.6);c.quadraticCurveTo(-25,-30,-25,-41.5);c.closePath();fs(c,D?'#c08474':'#8d8b94',OUT,1.3);
  c.beginPath();c.moveTo(-23,-39.4);c.quadraticCurveTo(-17,-37,-11,-39.6);c.moveTo(-22,-35);c.quadraticCurveTo(-17,-33,-12,-35.4);tG_s(c,D?'#7a2a24':'#5f5d68',1.1);
  if(D){c.beginPath();for(let i=0;i<4;i++){const x=-23+i*3.6;c.moveTo(x,-31.6);c.lineTo(x+1.4,-29.6)}tG_s(c,'#2a1418',.9);drip(c,-12,-24,4,1.1)}
  else{c.beginPath();c.moveTo(25.6,-61);c.quadraticCurveTo(30.4,-56,29,-48);c.quadraticCurveTo(28,-42,30,-37);c.lineTo(27.4,-38);c.quadraticCurveTo(25,-44,25.4,-50);c.lineTo(23.6,-60);c.closePath();fs(c,'#d9772e',OUT,1.2);
    c.beginPath();c.moveTo(30,-37);c.lineTo(27.4,-38);c.lineTo(28.4,-41.4);c.quadraticCurveTo(29.6,-40,30,-37);tG_f(c,'#f6efe2');c.beginPath();c.moveTo(25.4,-61);c.lineTo(28.4,-62.4);c.lineTo(27.6,-58.6);c.closePath();fs(c,'#d9772e',OUT,1)}}
/* R1 b: snare bolts: a coil of rope on the left pole, a noose off the floor (a chain and a meat hook in the dark) */
function tK_hdSnares(c,D){
  c.beginPath();for(const r of[[5,3.6],[3.8,2.7],[2.6,1.8]]){c.moveTo(19.4+r[0],-20);c.ellipse(19.4,-20,r[0],r[1]+1.2,.25,0,TAU)}tG_s(c,OUT,2.8);tG_s(c,D?'#8a8f9a':'#d9b87a',1.4);
  c.beginPath();c.moveTo(24.6,-31);c.quadraticCurveTo(27,-25,25.6,-19.6);if(!D){c.moveTo(28.4,-15.6);c.ellipse(25.8,-15.6,2.6,4,0,0,TAU)}else{c.moveTo(25.6,-19.6);c.quadraticCurveTo(25.6,-14,28.4,-14.4);c.quadraticCurveTo(29.6,-16,28.6,-17.6)}
  tG_s(c,OUT,2.6);tG_s(c,D?'#8a8f9a':'#d9b87a',1.2)}
/* R2: the trophy board behind the antlers, gilt and chained (dark wood with skulls and gold teeth in the dark) */
function tK_hdBoard(c,D){
  c.beginPath();c.moveTo(-6,-87);c.lineTo(0,-96);c.lineTo(6,-87);tG_s(c,OUT,2.4);tG_s(c,D?'#a08a50':'#f2c94c',1.1);
  c.beginPath();c.moveTo(-11,-88);c.lineTo(11,-88);c.lineTo(11,-76);c.quadraticCurveTo(11,-67,0,-62.6);c.quadraticCurveTo(-11,-67,-11,-76);c.closePath();fs(c,D?'#2b1c12':'#6b3e1c',OUT,1.7);
  c.beginPath();c.moveTo(-9,-86);c.lineTo(9,-86);c.lineTo(9,-76.4);c.quadraticCurveTo(9,-69,0,-65);c.quadraticCurveTo(-9,-69,-9,-76.4);c.closePath();tG_s(c,D?'#a08a50':'#f2c94c',1.4);
  ell(c,0,-96.4,1.8,1.8);fs(c,D?'#a08a50':'#f2c94c',OUT,.9);
  if(D){tG_skull(c,-6.6,-80,.36,BONE2);tG_skull(c,6.6,-80,.36,BONE2);c.beginPath();for(let i=0;i<5;i++){const x=-3.2+i*1.6;c.moveTo(x-.6,-66.4);c.lineTo(x,-64.4);c.lineTo(x+.6,-66.4)}tG_f(c,'#e2b84d')}
  else tG_dots(c,[[-8,-84,.9],[8,-84,.9],[0,-63.8,1.2]],'#fff1b0')}
/* R2 a: the hawk's perch on the roof */
function tK_hdPerch(c,D){tG_bars(c,[[-24,-66,-24,-82],[-28,-82,-20,-82]],1.8,D?BONE2:'#7c5228');if(!D)c.beginPath(),c.moveTo(-24,-66),c.lineTo(-24,-80),tG_s(c,'rgba(40,20,5,.3)',.8)}
/* the hawk (a vulture in the dark): perched at (x,y) facing f, or flying with its wings at flap */
function tK_hdHawk(c,D,x,y,f,fly,flap){const B=D?'#1c1820':'#7a5232',W=D?'#2a2228':'#5e3e24',P=D?'#c88a8a':'#efe2c4',X=v=>x+v*f;
  if(!fly){c.beginPath();c.moveTo(X(-1.6),y-5);c.lineTo(X(-5.4),y+5);c.lineTo(X(-1.4),y+6);c.lineTo(X(1),y-4);c.closePath();fs(c,W,OUT,1);
    c.save();c.beginPath();c.ellipse(x,y-7.6,4.6,7,-.25*f,0,TAU);fs(c,B,OUT,1.3);c.restore();
    ell(c,X(1.6),y-7.6,2.6,5);tG_f(c,P);if(!D){c.beginPath();for(const q of[[1,-9],[2.4,-7],[1.2,-5]]){c.moveTo(X(q[0]-.6),y+q[1]);c.lineTo(X(q[0]+.6),y+q[1]+.8)}tG_s(c,'#8a5a32',.9)}
    c.beginPath();c.moveTo(X(-2.6),y-13.4);c.quadraticCurveTo(X(-6),y-6,X(-3.4),y);c.lineTo(X(-.6),y+.6);c.quadraticCurveTo(X(.6),y-6,X(.4),y-11);c.closePath();fs(c,W,OUT,1);
    ell(c,X(1.2),y-15.4,3.3,3.1);fs(c,D?P:B,OUT,1.2);if(!D){ell(c,X(2.4),y-14.4,1.7,1.3);tG_f(c,P)}
    poly(c,[X(4),y-16.4,X(6.8),y-15.4,X(5.4),y-13.2,X(4),y-14.2]);fs(c,D?BONE:'#f2c94c',OUT,.8);
    tG_dots(c,[[X(2.5),y-16.2,1.2]],D?'#ff3b2f':'#f2c94c');tG_dots(c,[[X(2.7),y-16.2,.6]],'#1b1020');
    if(D){c.beginPath();c.moveTo(X(-2),y-13);c.quadraticCurveTo(X(1),y-11,X(3),y-12.6);tG_s(c,'#e6dfc8',1.2)}
    line(c,X(-1.6),y+.4,X(2.2),y+.4,D?BONE2:'#e2b84d',1.2);return}
  const w=flap*5;c.beginPath();c.moveTo(X(-3),y);c.quadraticCurveTo(X(-7),y-6-w,X(-14),y-3-w*1.6);c.quadraticCurveTo(X(-8),y-1,X(-1),y+1.4);c.moveTo(X(2),y);c.quadraticCurveTo(X(6),y-6-w,X(13),y-4-w*1.6);c.quadraticCurveTo(X(7),y-1,X(1),y+1.4);
  c.moveTo(X(-4),y);c.lineTo(X(-9),y+2.6);c.lineTo(X(-8),y-1);c.closePath();fs(c,W,OUT,1.1);
  c.save();c.beginPath();c.ellipse(x,y,5.2,2.6,0,0,TAU);fs(c,B,OUT,1.1);c.restore();ell(c,X(5.4),y-1,2.2,2);fs(c,D?P:B,OUT,1);poly(c,[X(7.2),y-1.6,X(9.4),y-.6,X(7.2),y+.2]);tG_f(c,D?BONE:'#f2c94c');tG_dots(c,[[X(5.8),y-1.6,.6]],D?'#ff3b2f':'#1b1020')}
/* everything a talent adds outside the blind, and the power's mark */
function tK_hdAfter(c,st,D,r1,r2,r3,pw,t,F,a,fire){
  if(r1==='a')tw_still(c,'rack',c=>{
    /* a rack of broadhead bolts (bone-barbed, meat hooks hung off it, in the dark) */
    tG_bars(c,[[-50,2,-49,-22],[-36,2,-37,-22],[-51.5,-15,-35.5,-15],[-51,-1,-35,-1]],1.8,D?BONE2:'#7c5228');
    const X=[-47,-43.6,-40.2,-36.8];c.beginPath();for(const x of X){c.moveTo(x,0);c.lineTo(x+.8,-24)}tG_s(c,OUT,3);tG_s(c,D?BONE:'#b57d47',1.5);
    c.beginPath();for(const x of X){const h=x+.8;c.moveTo(h,-34);c.lineTo(h+3,-25.4);c.lineTo(h+2.2,-23.2);c.lineTo(h+.9,-25);c.lineTo(h,-23.6);c.lineTo(h-.9,-25);c.lineTo(h-2.2,-23.2);c.lineTo(h-3,-25.4);c.closePath()}fs(c,D?'#8a8f9a':'#e4e9f0',OUT,1);
    c.beginPath();for(const x of X){c.moveTo(x+.2,-29.6);c.lineTo(x+.8,-32.6)}tG_s(c,'rgba(255,255,255,.8)',.7);
    c.beginPath();for(const x of X){tG_leaf(c,x-.1,-3,x-2.4,-8,1);tG_leaf(c,x+.1,-3,x+2.4,-8,1)}tG_f(c,D?'#9c0f14':'#d1483b');
    if(D){c.beginPath();for(const x of[-48,-41,-35]){c.moveTo(x,-15);c.lineTo(x,-11);c.quadraticCurveTo(x,-8,x+2.4,-8.6)}tG_s(c,'#8a8f9a',1.2);drip(c,-41,-8,3,1)}});
  if(r1==='b')tw_still(c,'snareG',c=>{
    if(!D){/* wire snares pegged in front */c.beginPath();for(const q of[[-4,9],[13,10]]){c.moveTo(q[0],q[1]);c.lineTo(q[0]-1,q[1]-4.4)}tG_s(c,OUT,2.6);tG_s(c,'#9a6a38',1.3);
      c.beginPath();for(const q of[[-4,9],[13,10]]){c.moveTo(q[0]+4.4,q[1]-1);c.ellipse(q[0]+2.4,q[1]-1,2.6,1.4,0,0,TAU)}tG_s(c,'#c5ccd8',1);
      c.beginPath();c.moveTo(-8,4);c.ellipse(-12,4,4.6,1.8,0,0,TAU);c.moveTo(-9.6,4);c.ellipse(-12,4,2.6,1,0,0,TAU);tG_s(c,OUT,2.4);tG_s(c,'#d9b87a',1.2)}
    else{/* a bear trap set in front */c.beginPath();c.ellipse(4,9,8,2.6,0,0,TAU);tG_s(c,OUT,3);tG_s(c,'#6d6670',1.5);
      c.beginPath();for(let i=0;i<7;i++){const x=-2+i*2;c.moveTo(x-.8,8.4);c.lineTo(x,5.2-(i%2)*1.2);c.lineTo(x+.8,8.4)}fs(c,BONE2,OUT,.8);ell(c,4,9.4,1.6,.8);tG_f(c,'#9c0f14')}});
  if(r3==='a')tw_still(c,'target',c=>{const x=47,y=-18;
    /* a butt target shot through the gold (a skull nailed on a board in the dark) */
    tG_bars(c,[[x,y+6,x-7,2],[x,y+6,x+7,2],[x,y,x+1,3]],1.6,D?BONE2:'#7c5228');
    ell(c,x,y,11.5,11.5);fs(c,D?'#3a2a1c':'#e8d9a8',OUT,1.7);
    if(!D){ell(c,x,y,8.6,8.6);tG_f(c,'#c8443a');ell(c,x,y,6,6);tG_f(c,'#f4ecd6');ell(c,x,y,3.6,3.6);tG_f(c,'#c8443a');ell(c,x,y,1.8,1.8);tG_f(c,'#f2c94c');
      c.beginPath();c.arc(x,y,10.2,Math.PI*1.1,Math.PI*1.5);tG_s(c,'rgba(255,255,255,.7)',1.2)}
    else{c.beginPath();for(const q of[-6,-1,4]){c.moveTo(x-10,y+q);c.lineTo(x+10,y+q)}tG_s(c,'rgba(0,0,0,.45)',1);tG_skull(c,x,y,.8,BONE);tG_dots(c,[[x+6,y+5,2.4,1.2]],'#9c0f14')}
    c.beginPath();for(const q of[[-.6,-.6,-7,-6],[.8,.4,7,-3],[0,1,-3,7]]){c.moveTo(x+q[0],y+q[1]);c.lineTo(x+q[2],y+q[3])}tG_s(c,OUT,2.6);tG_s(c,D?BONE2:'#7a4a22',1.2);
    c.beginPath();for(const q of[[-7,-6],[7,-3],[-3,7]]){tG_leaf(c,x+q[0]*.8,y+q[1]*.8,x+q[0]*1.25,y+q[1]*1.25,1.3)}fs(c,D?'#9c0f14':'#e2683a',OUT,.7)});
  if(r3==='b'){const mx=47;
    tw_still(c,'hound',c=>{
      /* the hound, sitting (bare ribs, red eyes, in the dark) */
      const B=D?'#6d6670':'#a8743e';c.beginPath();c.moveTo(-31,6);c.quadraticCurveTo(-37,4,-36,-2);tG_s(c,OUT,3.2);tG_s(c,B,1.8);
      tG_bars(c,[[-21.4,-1,-21.6,8],[-18.6,-1,-18,8]],1.6,B);
      c.beginPath();c.moveTo(-23.4,4);c.ellipse(-28,4,5.6,4.4,0,0,TAU);c.moveTo(-29,7);c.quadraticCurveTo(-29,-3,-23.6,-6.4);c.lineTo(-19,-5.6);c.quadraticCurveTo(-17,1,-19,7);c.closePath();c.moveTo(-17,-8.6);c.ellipse(-20.4,-8.6,3.8,3.2,0,0,TAU);c.moveTo(-14,-7.4);c.ellipse(-16.6,-7.4,2.6,1.7,0,0,TAU);
      c.lineJoin='round';tG_s(c,OUT,2.6);tG_f(c,B);
      if(D){c.beginPath();for(let i=0;i<3;i++){c.moveTo(-26+i*2.4,-2+i*.4);c.quadraticCurveTo(-23.4+i*2.4,1+i*.4,-24.6+i*2.4,4.6)}tG_s(c,BONE,1.1)}
      else{c.beginPath();c.ellipse(-22,0,2.6,5,0,0,TAU);tG_f(c,'#e8d4b0')}
      c.beginPath();tG_leaf(c,-21.6,-10.6,-23.4,-4.6,1.6);fs(c,D?'#1c1820':'#6b4a2a',OUT,.9);
      line(c,-23.4,-5.6,-18.4,-4.4,D?'#9c0f14':'#c8443a',1.4);tG_dots(c,[[-14.2,-7.8,.9]],'#1b1020');tG_dots(c,[[-19.4,-9.6,.7]],D?'#ff3b2f':'#1b1020')});
    tw_still(c,'mate'+(F>0?'R':'L'),c=>{const X=v=>mx+v*F;
      /* the second hunter on the ground beside the hide (a ghoul in a bloody apron in the dark) */
      tG_bars(c,[[mx-2.6,0,mx-2,-11],[mx+2.6,0,mx+2,-11]],2.6,D?'#2b1c12':'#5a3a22');
      c.save();c.translate(X(-5),-19);c.rotate(-.35*F);rr(c,-2.2,-8,4.4,13,1.5);fs(c,D?'#2b1c12':'#7c5228',OUT,1.1);c.beginPath();for(const q of[-1.2,1.2]){tG_leaf(c,q,-8,q,-12.6,1)}tG_f(c,D?'#9c0f14':'#e2683a');c.restore();
      poly(c,[mx-6.2,-10,mx+6.2,-10,mx+4.6,-26,mx-4.6,-26]);fs(c,D?'#6a5a52':'#5f8a3e',OUT,1.4);
      if(D){poly(c,[mx-3.6,-11,mx+3.6,-11,mx+3,-22,mx-3,-22]);tG_f(c,'#8a7a68');tG_dots(c,[[mx,-16,1.8,1.4]],'#9c0f14')}else line(c,mx-5.6,-14,mx+5.6,-14,'#5a3a22',1.6);
      c.beginPath();c.moveTo(mx+5.4,-30.6);c.ellipse(mx,-30.6,5.4,5.2,0,0,TAU);c.moveTo(X(-2.6),-34.6);c.quadraticCurveTo(X(-9.6),-35,X(-9.4),-28);c.quadraticCurveTo(X(-6),-30,X(-4),-28);c.closePath();tG_s(c,OUT,2.6);tG_f(c,D?'#5e4e54':'#4f7a36');
      ell(c,X(1.4),-29.8,3.4,3.6);tG_f(c,D?ROT:'#efc29a');tG_dots(c,[[X(2.6),-30.6,.8]],D?'#ff3b2f':'#1b1020');
      if(!D){c.beginPath();c.moveTo(X(-1),-27.6);c.quadraticCurveTo(X(1.4),-25.6,X(4.6),-27.4);tG_s(c,'#7a5232',1.4)}});
    /* his crossbow, aimed with the hide's */
    const cs=Math.cos(a),sn=Math.sin(a),ax=mx+2*F,ay=-21,P=(lx,ly)=>[ax+F*(lx*cs-ly*sn),ay+lx*sn+ly*cs],h1=P(-4,2),h2=P(4,2),rel=fire>.4;
    c.beginPath();c.moveTo(mx-2*F,-24);c.lineTo(h1[0],h1[1]);c.moveTo(mx+3*F,-24);c.lineTo(h2[0],h2[1]);tG_s(c,OUT,4);tG_s(c,D?'#2a2228':'#4a7032',2.4);
    c.save();c.translate(ax,ay);c.scale(F,1);c.rotate(a);
    poly(c,[-10,-1,8,-1.6,8.6,1.2,-4,1.6,-10.6,3.6]);fs(c,D?BONE2:'#6b3e1c',OUT,1.1);
    c.beginPath();c.moveTo(8.6,-1);c.quadraticCurveTo(8,-4.6,6,-6.6);c.moveTo(8.6,1);c.quadraticCurveTo(8,4.6,6,6.6);tG_s(c,OUT,3.2);tG_s(c,D?BONE:'#dfe5ee',1.6);
    c.beginPath();c.moveTo(6,-6.6);c.lineTo(rel?6:-2,0);c.lineTo(6,6.6);if(!rel){c.moveTo(-2,0);c.lineTo(13,0)}tG_s(c,D?'#c2545a':'#f4f0e4',1);
    if(!rel){poly(c,[12.4,-1.8,16.4,0,12.4,1.8]);fs(c,D?BONE2:'#eef2f8',OUT,.8)}
    c.restore();tG_dots(c,[[h1[0],h1[1],1.6],[h2[0],h2[1],1.6]],D?ROT:'#efc29a')}
  if(r2==='a'){/* the hawk: on its perch, now and then away round the hide (always aloft while the prey is marked) */
    const u=(t/13)%1;let fl=u>.62?Math.min(1,(u-.62)/.06,(1-u)/.06):0;if(pw>0)fl=Math.max(fl,pw);
    if(fl<=0)tw_still(c,'hawk',c=>tK_hdHawk(c,D,-24,-82,1,false,0));
    else{const g=t*1.6,cx=Math.cos(g)*36,cy=-106+Math.sin(g)*11,x=lerp(-24,cx,fl),y=lerp(-90,cy,fl);tK_hdHawk(c,D,x,y,-Math.sin(g)<0?-1:1,true,Math.sin(t*15))}}
  if(pw>0){/* the mark: a red sight turning over the hide, the bolt glowing */
    const y=-104-(r2==='a'?0:0),R=9+Math.sin(t*6)*1.2,g=t*1.8;glow(c,12*F,-43,16,'255,40,30',.55*pw);
    c.beginPath();c.arc(0,y,R,0,TAU);for(let i=0;i<4;i++){const q=g+i*Math.PI/2;c.moveTo(Math.cos(q)*(R-3.4),y+Math.sin(q)*(R-3.4));c.lineTo(Math.cos(q)*(R+4.4),y+Math.sin(q)*(R+4.4))}
    tG_s(c,`rgba(40,0,0,${.6*pw})`,3.6);tG_s(c,`rgba(255,${D?50:60},40,${pw})`,1.8);tG_dots(c,[[0,y,1.6]],`rgba(255,80,60,${pw})`)}}
/* ---------------- the Mire lantern / the Corpse lantern ---------------- */
/* still (tw_still): the pool, shore, post and the lamp's iron. The lamp swings in steps of .02 rad, one picture per step;
   the light on the water, ripples, frog, rune, glow, flame and motes are live */
function tG_lantern(c,st,D){const t=st.t,fire=clamp(st.fire||0,0,1),p=.5+.5*Math.sin(t*2.6),f=.75+.25*Math.sin(t*9)*Math.sin(t*3.3),sw=Math.sin(t*1.6)*.08,LC=D?'150,255,90':'150,255,120',LX=-15;
  /* talents: R1 a Bog grip (roots, mud hands) / b Wide glow (a bigger cage, a second lamp); R2 a Rot (fungus, drips) / b Ghost light (pale lanterns
     afloat); R3 a Swallowed (a sucking bog pool) / b Spore drift (puffballs, spores). Power: Will-o'-wisps. */
  const TT=tK_T(st),r1=TT[0],r2=TT[1],r3=TT[2],pw=tK_pw(st),SC=r1==='b'?(D?1.2:1.34):(D?1:1.12);
  const q=Math.round(sw/.02),qa=q*.02,LY=D?-68:-64,lamp=c=>{c.translate(LX,LY);c.rotate(qa);if(SC!==1)c.scale(SC,SC)};
  c.lineJoin='round';c.lineCap='round';
  if(r3==='a')tK_lnBog(c,D,0,t);
  /* the pool: a peat-black bog (a mire of blood and bile, scum on it, in the dark) */
  tw_still(c,'pool',c=>{
  ell(c,0,0,34.5,11.6);fs(c,D?'#2e242a':'#4a4030',OUT,1.7);ell(c,0,-.6,29,8.7);tG_f(c,D?'#3e1418':'#2f4a3c');
  c.beginPath();c.ellipse(-2,-3,24,4.6,0,Math.PI*1.05,Math.PI*1.95);tG_s(c,D?'rgba(0,0,0,.35)':'rgba(10,25,20,.45)',2);
  if(D)tG_dots(c,[[13,1.6,7,1.7],[-21,3,5,1.3],[3,5,4,1]],'rgba(130,170,60,.45)');
  });
  /* the green light lying on the water, the ripples */
  c.fillStyle=`rgba(${LC},${.18+.12*p+fire*.18})`;ell(c,LX+2,1,18,5.6);c.fill();
  c.beginPath();for(let i=0;i<2;i++){const u=(t*.45+i*.5)%1,r=4+u*15;c.moveTo(6+r,0);c.ellipse(6,0,r,r*.3,0,0,TAU)}tG_s(c,D?'rgba(255,130,120,.3)':'rgba(220,255,220,.42)',1);
  if(r3==='a')tK_lnBog(c,D,1,t);if(r1==='a')tK_lnRoots(c,D);
  if(!D){/* reeds and bulrushes, lily pads with a flower */
    tw_still(c,'shore'+(r1==='b'?'b':''),c=>{
    c.beginPath();for(const r of[[-31,0,-34,-22],[-28,1,-28,-27],[-25,0,-22,-19],[-34,-1,-39,-15],[27,0,29,-21],[31,-1,35,-16],[24,1,22,-14]]){c.moveTo(r[0],r[1]);c.quadraticCurveTo(r[2],(r[1]+r[3])/2,r[2],r[3])}tG_s(c,OUT,3);tG_s(c,'#7aa84e',1.6);
    c.beginPath();for(const r of[[-34,-22,-31],[-28,-27,-28],[29,-21,27]]){c.moveTo(r[0]+1.7,r[1]+4.2);c.ellipse(r[0],r[1]+4.2,1.7,3.8,0,0,TAU)}fs(c,'#6b4226',OUT,1);
    c.beginPath();c.moveTo(13,-3);c.ellipse(13,-3,7.4,2.7,0,.35,TAU-.1);c.closePath();c.moveTo(-6,3.4);c.ellipse(-6,3.4,5.2,1.9,0,3.6,3.6+TAU-.5);c.closePath();c.moveTo(22,4);c.ellipse(22,4,3.6,1.3,0,1,1+TAU-.5);c.closePath();fs(c,'#5f9a44',OUT,1.1);
    c.beginPath();c.moveTo(9,-2.6);c.lineTo(17,-3.6);c.moveTo(-9,3.6);c.lineTo(-3,3);tG_s(c,'rgba(255,255,255,.25)',.9);
    c.beginPath();for(let i=0;i<5;i++){const g=i*TAU/5-.3;tG_leaf(c,-7,2.4,-7+Math.cos(g)*3.4,1.6+Math.sin(g)*1.6-1.2,1.1)}fs(c,'#f8e6f2',OUT,.8);tG_dots(c,[[-7,1.8,1,.7]],'#f2d16b');
    /* the post: a gnarled bog-oak crook bound with iron, moss hanging off it, charms; toadstools, a standing stone */
    {const bark='#5f4a32',bark2='#3f2f1d';
    c.beginPath();c.moveTo(5,-2);c.quadraticCurveTo(-4,0,-10,3.4);c.moveTo(9,-2);c.quadraticCurveTo(16,0,21,3);c.moveTo(7,-2);c.quadraticCurveTo(11,1,9,5);tG_s(c,OUT,5.6);tG_s(c,bark,3.2);
    c.beginPath();c.moveTo(-1,0);c.bezierCurveTo(-3,-18,6,-34,2,-50);c.bezierCurveTo(0,-58,3,-64,6,-68);c.lineTo(12.5,-67);c.bezierCurveTo(10.5,-60,9,-54,11,-48);c.bezierCurveTo(14,-34,7,-18,13,0);c.closePath();fs(c,bark,OUT,1.9);
    c.beginPath();c.moveTo(7.6,0);c.bezierCurveTo(5,-18,11.5,-34,7.6,-50);c.bezierCurveTo(6.6,-58,8.6,-63,11.4,-67);c.bezierCurveTo(10.5,-60,9,-54,11,-48);c.bezierCurveTo(14,-34,7,-18,13,0);c.closePath();tG_f(c,'rgba(0,0,0,.25)');
    c.beginPath();c.moveTo(3.6,-4);c.bezierCurveTo(1.6,-16,7,-30,4.4,-44);c.moveTo(7,-10);c.bezierCurveTo(6,-20,9,-28,7.6,-38);c.moveTo(5,-52);c.quadraticCurveTo(4,-58,7,-64);tG_s(c,bark2,1.1);
    line(c,1.6,-6,2.4,-40,'rgba(150,255,140,.35)',1.4);ell(c,5.6,-27,1.7,2.5);tG_f(c,bark2);
    c.beginPath();c.moveTo(7,-66);c.quadraticCurveTo(1,-78,-7,-75);c.quadraticCurveTo(-14,-72,LX,-64);c.moveTo(10,-67);c.quadraticCurveTo(14,-71,17,-78);tG_s(c,OUT,7.6);tG_s(c,bark,5);
    c.beginPath();c.moveTo(-2,-76);c.quadraticCurveTo(-7,-77,-10,-73.6);tG_s(c,'rgba(255,235,200,.28)',1.3);
    c.beginPath();c.rect(-.6,-23,13,3.8);c.rect(1,-47,11,3.6);fs(c,'#4d566b',OUT,1.1);tG_dots(c,[[2,-21.1,.6],[9.6,-21.1,.6],[3.4,-45.2,.6],[9.6,-45.2,.6]],'#c5ccd8');
    c.beginPath();for(const m of[[-1,-76,8],[-6,-75.4,10],[-10.5,-72.6,7],[13,-71,6],[3,-73,5.5]]){tG_leaf(c,m[0]-.8,m[1],m[0],m[1]+m[2],1.5);tG_leaf(c,m[0]+.8,m[1],m[0]+1.6,m[1]+m[2]*.6,1)}fs(c,'#6f9a4a',OUT,.9);
    if(r1!=='b'){c.save();c.translate(15,-75);line(c,0,0,0,9,'#d9c48a',.9);c.beginPath();c.moveTo(-1.6,9);c.quadraticCurveTo(0,6.6,1.6,9);c.lineTo(.9,12);c.lineTo(0,14.4);c.lineTo(-.9,12);c.closePath();fs(c,'#efe6cf',OUT,.9);c.beginPath();tG_leaf(c,.6,4,4.6,12,1.3);fs(c,'#4f7a8a',OUT,.8);c.restore()}
    c.beginPath();c.rect(-3.6,-5,1.4,4);c.rect(.2,-3.4,1.2,3);tG_f(c,'#e8f0d0');c.beginPath();c.moveTo(-5.4,-4.6);c.quadraticCurveTo(-2.9,-9,-.4,-4.6);c.closePath();c.moveTo(-1.4,-3.2);c.quadraticCurveTo(.8,-6.6,3,-3.2);c.closePath();fs(c,'#b8f07a',OUT,.9);
    poly(c,[22,2,23,-14,27,-19,32,-15,34,1]);fs(c,'#7d8a7a',OUT,1.6);poly(c,[29,-17,32,-15,34,1,29,1]);tG_f(c,'rgba(0,0,0,.2)');c.beginPath();c.ellipse(26,-17,4.5,1.8,-.4,0,TAU);tG_f(c,'#5f9a44');
    }});
    /* the frog on its lily pad, croaking */
    const puff=Math.max(0,Math.sin(t*3.4))*1.4;c.beginPath();c.moveTo(18.4,-6);c.ellipse(14,-6,4.4,3.2,0,0,TAU);c.moveTo(18.6,-8.6);c.ellipse(16.4,-8.6,2.6,2.2,0,0,TAU);c.moveTo(17.6,-11);c.ellipse(15.4,-11,1.4,1.4,0,0,TAU);c.moveTo(19.6,-10.8);c.ellipse(18.2,-10.8,1.4,1.4,0,0,TAU);tG_s(c,OUT,2);tG_f(c,'#7fb35a');
    ell(c,18,-6.6,1.4+puff,1.2+puff*.8);tG_f(c,'#e2e8b0');tG_dots(c,[[15.6,-11.2,.7],[18.4,-11,.7]],'#1b1020');tG_dots(c,[[11.6,-6,1,.7],[13.4,-4.6,.8,.6]],'#4f7a38');
    /* the rune on the stone glows when it works */
    c.beginPath();c.moveTo(27,-12);c.quadraticCurveTo(30,-10,27.6,-7);c.quadraticCurveTo(25,-5,26,-2);c.moveTo(24.6,-9);c.lineTo(29.6,-9);tG_s(c,`rgba(${LC},${.4+.35*p+fire*.3})`,1.4)}
  else{/* a skull afloat with a corpse-candle on it, ribs, sticks; the gibbet: a post, an arm, a brace, a chain round it, a skull, a rag, a crow */
    tw_still(c,'mire',c=>{const bark='#4a3a36',bark2='#2e2226';
    tG_skull(c,15,-2,.66,BONE2);c.beginPath();c.rect(13.6,-10.4,2.8,4.6);fs(c,'#d8d0b0',OUT,.9);c.beginPath();c.moveTo(-20,1);c.quadraticCurveTo(-16,-3,-12,1);c.moveTo(-18,2.6);c.quadraticCurveTo(-14,-1.4,-10,2.6);tG_s(c,OUT,2.6);tG_s(c,BONE,1.2);
    c.beginPath();c.moveTo(29,-1);c.lineTo(33,-14);c.moveTo(26,0);c.lineTo(24,-10);tG_s(c,OUT,2.6);tG_s(c,'#4a3a34',1.2);
    tG_bars(c,[[9,2,8,-71],[11,-69,-23,-69]],4.8,bark);tG_bars(c,[[8.6,-48,-6,-68]],2.6,bark2);
    c.beginPath();c.moveTo(6.4,-4);c.lineTo(7,-66);tG_s(c,`rgba(${LC},.3)`,1.4);c.beginPath();c.moveTo(-20,-70.4);c.lineTo(6,-70.4);tG_s(c,`rgba(${LC},.35)`,1.2);
    c.beginPath();for(let i=0;i<5;i++){const y=-30-i*3.2;c.moveTo(4.6,y);c.quadraticCurveTo(9,y+2.6,12.4,y-1)}tG_s(c,OUT,2.8);tG_s(c,'#7d7680',1.4);
    tG_skull(c,8.4,-75,.52,BONE2);c.beginPath();c.moveTo(-21.4,-69);c.lineTo(-18.6,-69);c.quadraticCurveTo(-18,-62,-19,-55);c.lineTo(-20.4,-58);c.lineTo(-21.6,-54);c.quadraticCurveTo(-22,-62,-21.4,-69);c.closePath();fs(c,'#6a5a50',OUT,1);c.beginPath();c.moveTo(-20,-69);c.lineTo(-20,-62);c.moveTo(-24,-69);c.lineTo(-24.6,-60);tG_s(c,'#b89360',1.1);
    c.beginPath();c.moveTo(-1,-73);c.quadraticCurveTo(-7,-71,-9,-68);c.lineTo(-2,-71);c.closePath();c.moveTo(6.6,-74.5);c.ellipse(2.4,-74.5,4.2,3.1,.2,0,TAU);fs(c,'#141018',OUT,1.1);
    });
    /* the candle's flame, the hand reaching up out of the mire, the crow's head nodding */
    const cf=.8+.2*Math.sin(t*13);c.beginPath();c.moveTo(13.4,-10.4);c.quadraticCurveTo(13.6,-14,15+Math.sin(t*5)*.6,-16-cf*1.4);c.quadraticCurveTo(16.4,-13,16.6,-10.4);c.closePath();tG_f(c,'#b8ff7a');
    const fg=Math.sin(t*2.6)*.2;c.beginPath();c.moveTo(-27,1);c.lineTo(-26,-10);for(let i=0;i<4;i++){const g=-2.2+i*.42+fg;c.moveTo(-26,-10);c.lineTo(-26+Math.cos(g)*6,-10+Math.sin(g)*6)}tG_s(c,OUT,3.2);tG_s(c,ROT3,1.6);
    /* the crow nods (a picture for each of five heights of its head) */
    const nn=Math.round(Math.max(0,Math.sin(t*1.1))*4);tw_still(c,'crow'+nn,c=>{const nod=nn*.35;c.beginPath();c.moveTo(7.6,-78+nod);c.ellipse(5.4,-78+nod,2.3,2.1,0,0,TAU);fs(c,'#141018',OUT,1.1);
    poly(c,[7.2,-78.6+nod,10.6,-77.6+nod,7.2,-77+nod]);tG_f(c,'#57505c');zeye(c,5.8,-78.6+nod,.55)})}
  tK_lnMid(c,D,r1,r2,r3,t);
  /* the lantern swinging on its hook (dark: a gibbet cage, the corpse lit from inside): its glow, its iron (pictures), its flame */
  {const k=SC,ly=(D?23:24)*k;glow(c,LX-Math.sin(qa)*ly,LY+Math.cos(qa)*ly,((D?30+fire*12:32+fire*14)+p*4+pw*16)*k,LC,(D?.5+.2*p+fire*.25:.55+.22*p+fire*.25)+pw*.2)}   /* drawn upright: a glow is round, and a turned one is slow */
  if(!D){const y0=8;
    tw_still(c,'lampA'+q+r1,c=>{lamp(c);
    c.beginPath();c.moveTo(1.3,2);c.ellipse(0,2,1.3,2,0,0,TAU);c.moveTo(1.3,5.6);c.ellipse(0,5.6,1.3,2,0,0,TAU);tG_s(c,OUT,1.5);
    poly(c,[-11,y0+8,11,y0+8,3.4,y0,-3.4,y0]);fs(c,'#2c3a2c',OUT,1.6);poly(c,[2,y0+8,11,y0+8,3.4,y0,1,y0]);tG_f(c,'rgba(0,0,0,.25)');line(c,-7.8,y0+6.8,-2.2,y0+1.4,'rgba(255,255,255,.28)',1.1);
    rr(c,-11.6,y0+7,23.2,2.6,1);fs(c,'#b8863a',OUT,1);
    rr(c,-8,y0+9.6,16,17,2);tG_f(c,'#4fb83e');
    });
    /* the marsh fire swirling in the glass */
    c.save();lamp(c);ell(c,0,y0+19.4,5,6.2);tG_f(c,`rgba(150,240,90,${.8+.2*f})`);
    c.beginPath();c.moveTo(-4,y0+24.6);c.quadraticCurveTo(-5.2,y0+18,-1+Math.sin(t*7)*1.3,y0+11.6);c.quadraticCurveTo(.6,y0+16.4,2,y0+14-f*1.8);c.quadraticCurveTo(5.2,y0+18.6,4,y0+24.6);c.closePath();tG_f(c,'#c8ff7a');ell(c,0,y0+21.4,2.2+pw*1.4,2.8+pw*1.8);tG_f(c,'#f6ffe0');c.restore();
    tw_still(c,'lampB'+q+r1,c=>{lamp(c);
    c.beginPath();for(const x of[-4,4]){c.moveTo(x,y0+9.6);c.lineTo(x,y0+26.6)}tG_s(c,'#22301f',1.5);rr(c,-8,y0+9.6,16,17,2);tG_s(c,OUT,1.8);
    c.beginPath();c.moveTo(-6.4,y0+11.4);c.lineTo(-6.4,y0+16.4);tG_s(c,'rgba(255,255,255,.85)',1.2);
    rr(c,-9.6,y0+26,19.2,3.6,1.2);fs(c,'#b8863a',OUT,1.3);poly(c,[-3,y0+29.6,3,y0+29.6,0,y0+35]);fs(c,'#2c3a2c',OUT,1);
    c.beginPath();c.moveTo(0,y0);c.quadraticCurveTo(2.6,y0-3,0,y0-4.6);tG_s(c,OUT,1.6);
    })}
  else{const k=.72+.28*f;
    tw_still(c,'lampA'+q+r1,c=>{lamp(c);
    line(c,0,0,0,5,'#7d7680',1.6);
    c.beginPath();c.moveTo(-6,14);c.quadraticCurveTo(-7.6,25,-5,35);c.lineTo(-2.4,46);c.lineTo(2.4,46);c.lineTo(5,35);c.quadraticCurveTo(7.6,25,6,14);c.closePath();fs(c,'#6d7a5c',OUT,1.3);
    });
    /* the light where the heart was */
    c.save();lamp(c);c.beginPath();c.ellipse(0,23,4,5.6,0,0,TAU);tG_f(c,`rgba(210,255,140,${k})`);c.restore();
    tw_still(c,'lampB'+q+r1,c=>{lamp(c);
    c.beginPath();for(let i=0;i<3;i++){const y=19+i*3.2;c.moveTo(-5,y+1);c.quadraticCurveTo(0,y-1.8,5,y+1)}tG_s(c,BONE,1.4);
    ell(c,0,9,5.2,5.6);fs(c,ROT3,OUT,1.3);c.beginPath();c.ellipse(-1.9,8.4,1.4,1.6,0,0,TAU);c.moveTo(3.3,8.4);c.ellipse(1.9,8.4,1.4,1.6,0,0,TAU);tG_f(c,'#1b2a10');tG_dots(c,[[-1.9,8.4,.65],[1.9,8.4,.65]],'#d8ff9a');line(c,-1.8,12.2,1.8,12.2,'#1b0b0e',1.1);
    c.beginPath();c.moveTo(-3,4.4);c.quadraticCurveTo(-6,8,-5.4,14);c.moveTo(3,4.2);c.quadraticCurveTo(6.6,9,6,15);tG_s(c,'#6d6670',1.2);
    c.beginPath();c.moveTo(0,2.6);c.lineTo(0,48);c.moveTo(-5.8,4.6);c.quadraticCurveTo(-9.4,14,-8.4,25);c.quadraticCurveTo(-7.6,37,-3.8,48);c.moveTo(5.8,4.6);c.quadraticCurveTo(9.4,14,8.4,25);c.quadraticCurveTo(7.6,37,3.8,48);
    for(const q of[[6,5.8],[15.5,9],[28,8.4],[39,5.8]]){c.moveTo(-q[1],q[0]);c.quadraticCurveTo(0,q[0]+2.6,q[1],q[0])}c.moveTo(-3.8,48);c.lineTo(3.8,48);c.moveTo(-5.8,4.6);c.quadraticCurveTo(0,-2.2,5.8,4.6);tG_s(c,OUT,2.2);tG_s(c,'#7d7680',1);
    c.beginPath();c.moveTo(-8.4,18);c.quadraticCurveTo(-8.8,24,-8,30);tG_s(c,`rgba(${LC},.8)`,1);
    });
    /* green ooze falling from its feet */
    c.save();lamp(c);c.beginPath();for(let i=0;i<2;i++){const u=(t*.9+i*.5)%1;c.moveTo(i*1.6-.4+1.2,49+u*16);c.ellipse(i*1.6-.4,49+u*16,1.2,1.7,0,0,TAU)}tG_f(c,'rgba(170,255,100,.85)');c.restore()}
  tK_lnAfter(c,D,r1,r2,r3,t,pw,LX,LY,qa,SC,fire);
  /* marsh lights and moths about it (flies in the dark); a mist on the water; a ring of light when it bites */
  c.beginPath();for(let i=0;i<4;i++){const g=t*1.05+i*TAU/4,x=LX+Math.cos(g)*23,y=-40+Math.sin(g*1.3)*12,r=1.4+.5*Math.sin(t*5+i);c.moveTo(x+r,y);c.ellipse(x,y,r,r,0,0,TAU);const x2=LX+Math.cos(g-.35)*23,y2=-40+Math.sin((g-.35)*1.3)*12;c.moveTo(x2+.8,y2);c.ellipse(x2,y2,.8,.8,0,0,TAU)}tG_f(c,D?'rgba(190,255,120,.9)':'rgba(225,255,175,.95)');
  c.beginPath();for(let i=0;i<2;i++){const g=t*2.3+i*2,x=LX+Math.cos(g)*13,y=-44+Math.sin(g*1.7)*9,w=Math.sin(t*30+i)*2;c.moveTo(x-2.4,y-w);c.lineTo(x,y);c.lineTo(x+2.4,y-w)}tG_s(c,D?'#0e0608':'#3a3040',1.1);
  c.fillStyle=D?'rgba(170,255,120,.1)':'rgba(205,255,205,.16)';c.beginPath();for(let i=0;i<2;i++){const x=Math.sin(t*.3+i*2)*10+(i?-10:10);c.moveTo(x+16,-3-i*2);c.ellipse(x,-3-i*2,16,3.2,0,0,TAU)}c.fill();
  /* while it works, a soft ring of light drifts out over the water (a bright ring on every tick makes the lantern blink) */
  if(fire>0){const u=(t*.45)%1,r=14+u*30;c.strokeStyle=`rgba(${LC},${fire*.6*(1-u)})`;c.lineWidth=2;ell(c,-4,-1,r,r*.32);c.stroke()}}

/* ---------------- the lantern's talents and Will-o'-wisps ---------------- */
/* R3 a Swallowed: stage 0 (before the pool) a wide sucking bog, a helmet and a sword sinking (ribs and a skull in blood in the dark);
   stage 1 (live, on the pool) the swirl and bubbles */
function tK_lnBog(c,D,stage,t){
  if(!stage){tw_still(c,'bogW',c=>{ell(c,0,1.5,49,15.6);fs(c,D?'#2a1416':'#3f3524',OUT,1.7);ell(c,0,1.5,44,13.4);tG_f(c,D?'#4a1014':'#2c3424');
    c.beginPath();c.ellipse(0,1.5,46.5,14.5,0,.2,Math.PI-.2);tG_s(c,D?'rgba(255,90,80,.25)':'rgba(190,230,160,.3)',1);
    if(!D){c.beginPath();c.moveTo(-34,8);c.ellipse(-39,8,5,4.4,0,Math.PI,TAU);c.closePath();fs(c,'#8a909c',OUT,1.2);line(c,-43.4,6.6,-34.6,6.6,'#5a606c',1.4);c.beginPath();c.arc(-39,7.6,3.8,Math.PI*1.15,Math.PI*1.5);tG_s(c,'rgba(255,255,255,.6)',1);
      c.save();c.translate(40,4);c.rotate(.35);c.beginPath();c.rect(-.9,-14,1.8,10);fs(c,'#c5ccd8',OUT,1);c.beginPath();c.rect(-4.4,-4.6,8.8,2);c.rect(-1.1,-4,2.2,4);fs(c,'#b8863a',OUT,1);c.restore()}
    else{tG_bars(c,[[-44,7,-37,1],[-41,9,-34,3],[-38,10,-31,5]],1.4,BONE2);tG_skull(c,40,4,.62,BONE2)}})
    return}
  const cx=4,cy=3;c.beginPath();for(let j=0;j<3;j++){for(let i=0;i<=16;i++){const r=3+i*1.9,g=j*TAU/3+r*.22-t*1.7,x=cx+Math.cos(g)*r,y=cy+Math.sin(g)*r*.3;if(i)c.lineTo(x,y);else c.moveTo(x,y)}}
  tG_s(c,D?'rgba(255,130,110,.6)':'rgba(215,255,205,.7)',1.5);ell(c,cx,cy,5.6,2);tG_f(c,D?'#1c0608':'#101810');
  c.beginPath();for(let i=0;i<4;i++){const u=(t*.8+i*.27)%1,g=i*1.9+t*.4,x=cx+Math.cos(g)*(9+i*5),y=cy+Math.sin(g)*(3+i*1.4),r=.8+u*2.4;c.moveTo(x+r,y-u*2);c.ellipse(x,y-u*2,r,r*.8,0,0,TAU)}tG_s(c,D?'rgba(255,150,140,.7)':'rgba(230,255,220,.75)',1)}
/* R1 a Bog grip: roots crawling out over the pool (veins in the dark) */
function tK_lnRoots(c,D){tw_still(c,'roots',c=>{const x0=D?8:6;
  c.beginPath();for(const r of[[-12,4,-26,8,-31,4],[14,6,26,9,31,6],[2,8,4,10,8,12]]){c.moveTo(x0,0);c.bezierCurveTo(r[0],r[1],r[2],r[3],r[4],r[5])}
  tG_s(c,OUT,3.8);tG_s(c,D?'#5a1418':'#5f4a32',2);
  c.beginPath();for(const r of[[-12,4,-26,8,-31,4],[14,6,26,9,31,6]]){c.moveTo(x0,-1);c.bezierCurveTo(r[0],r[1]-1,r[2],r[3]-1,r[4],r[5]-1)}tG_s(c,D?'rgba(255,90,80,.35)':'rgba(255,235,200,.25)',.8)})}
/* the middle: R1 a the hands reaching out of the mud, R2 a the rot (fungus), R3 b the puffballs */
function tK_lnMid(c,D,r1,r2,r3,t){
  if(r2==='a')tw_still(c,'rot',c=>{
    const S=D?[[11,-30,6.4],[5.4,-44,5.2],[11,-57,5]]:[[13.6,-28,7.4],[.6,-40,5.8],[12.2,-52,6.2]],cap=D?'#b8a8b0':'#dcd23e';
    c.beginPath();for(const q of S){c.moveTo(q[0]+q[2],q[1]);c.ellipse(q[0],q[1],q[2],q[2]*.5,0,Math.PI,TAU);c.closePath()}fs(c,cap,OUT,1.1);
    c.beginPath();for(const q of S){for(let i=-1;i<=1;i++){c.moveTo(q[0]+i*q[2]*.5,q[1]-.2);c.lineTo(q[0]+i*q[2]*.3,q[1]-q[2]*.35)}}tG_s(c,D?'#6a5a60':'#8a7a2a',.8);
    c.beginPath();for(const q of S){c.moveTo(q[0]-q[2]*.7,q[1]-q[2]*.3);c.quadraticCurveTo(q[0],q[1]-q[2]*.6,q[0]+q[2]*.4,q[1]-q[2]*.42)}tG_s(c,'rgba(255,255,230,.6)',1);
    /* toadstools glowing sick at the edge; slime down the post (maggots and bile in the dark) */
    c.beginPath();for(const m of[[-30,-1,5],[-24.6,2,3.6],[-35,2.4,3]]){c.rect(m[0]-.6,m[1]-m[2]*.4,1.2,m[2]*1.1)}tG_f(c,D?'#d8d0b0':'#e8f0d0');
    c.beginPath();for(const m of[[-30,-1,5],[-24.6,2,3.6],[-35,2.4,3]]){c.moveTo(m[0]-m[2],m[1]-m[2]*.4);c.quadraticCurveTo(m[0],m[1]-m[2]*1.7,m[0]+m[2],m[1]-m[2]*.4);c.closePath()}fs(c,D?'#8fbf4a':'#c6e64a',OUT,1);
    tG_dots(c,[[-31.6,-4.6,.8],[-28.6,-3.6,.7],[-25,-.6,.6],[-35.6,.6,.5]],D?'#e8ffd0':'#fffbe0');
    c.beginPath();const P=D?[[7,-36],[10,-50],[-20,-67]]:[[1,-30],[12,-44],[-6,-73]];for(const q of P){c.moveTo(q[0]-1.2,q[1]);c.quadraticCurveTo(q[0]-1.4,q[1]+5,q[0],q[1]+7);c.quadraticCurveTo(q[0]+1.4,q[1]+5,q[0]+1.2,q[1]);c.closePath()}tG_f(c,'rgba(170,230,60,.85)');
    if(D)tG_dots(c,[[9,-26,.8,.5],[6.4,-40,.8,.5],[11,-46,.8,.5],[8,-60,.8,.5],[-12,-68,.8,.5]],'#f2ead0')});
  if(r3==='b')tw_still(c,'puff',c=>{
    /* puffballs at the foot and spore caps off the post (bloated corpse-puffs, veined, in the dark) */
    const B=[[-28,-4,7.6],[-19,1.5,5.2],[-35,2,4]],cap=D?'#b8948c':'#c49be6',sp=D?'#8e1b1f':'#f7f0ff';
    c.beginPath();for(const q of[[14,-46,19,-58],[11,-56,17,-66]]){c.moveTo(q[0],q[1]);c.quadraticCurveTo(q[2]-1,q[1]-4,q[2],q[3])}tG_s(c,OUT,3);tG_s(c,D?'#d8d0b0':'#efe6f6',1.4);
    c.beginPath();for(const q of B.concat([[20,-60,6.4],[17.6,-70,4.8]])){c.moveTo(q[0]+q[2],q[1]);c.ellipse(q[0],q[1],q[2],q[2]*.85,0,0,TAU)}fs(c,cap,OUT,1.3);
    c.beginPath();for(const q of B.concat([[20,-60,6.4],[17.6,-70,4.8]])){c.moveTo(q[0]-q[2]*.6,q[1]-q[2]*.2);c.arc(q[0],q[1],q[2]*.62,Math.PI*1.1,Math.PI*1.6)}tG_s(c,'rgba(255,255,255,.6)',1);
    tG_dots(c,[[-31,-7,1.3],[-26,-2,1],[-20,-.6,.9],[18,-63,1.1],[22,-59,.9],[16,-72,.8],[19,-69,.7],[-35,.6,.8],[-24,-6,.8]],sp);
    if(D){c.beginPath();for(const q of B){c.moveTo(q[0]-q[2]*.6,q[1]+q[2]*.3);c.quadraticCurveTo(q[0],q[1]-q[2]*.2,q[0]+q[2]*.5,q[1]+q[2]*.4)}tG_s(c,'#7a1a1e',.9)}});
  if(r1==='a'){/* the hands, fingers working */
    c.beginPath();const H=[[-21,7,-1.6,0],[24,9,1.4,1.7],[-6,11,.4,3.1]];for(const h of H){const x=h[0],y=h[1],wx=x+h[2]*3.6,wy=y-14+Math.sin(t*1.1+h[3])*1.2;c.moveTo(x,y);c.quadraticCurveTo(x+h[2]*2,y-5,wx,wy);
      for(let i=0;i<4;i++){const g=-2.4+i*.55+h[2]*.08,k=.55+.3*Math.sin(t*1.7+h[3]+i),l=5.4-(i===0?1.4:0);c.moveTo(wx,wy);const ex=wx+Math.cos(g)*l,ey=wy+Math.sin(g)*l;c.quadraticCurveTo(ex,ey,ex+Math.cos(g+k*2)*2.8,ey+Math.sin(g+k*2)*2.8)}c.moveTo(wx+.1,wy+1);c.lineTo(wx,wy+3)}
    tG_s(c,OUT,4.4);tG_s(c,D?BONE2:'#7f6a42',2.8);
    c.beginPath();for(const h of H){c.moveTo(h[0]+4,h[1]);c.ellipse(h[0],h[1],4,1.3,0,0,TAU)}tG_f(c,D?'rgba(90,10,14,.8)':'rgba(40,34,22,.75)')}}
/* the after part: R1 b the second lamp, R2 a the drips, R2 b the ghost lights, R3 b the spores, the power's wisps */
function tK_lnAfter(c,D,r1,r2,r3,t,pw,LX,LY,qa,SC,fire){const ly=(D?23:24)*SC,lx=LX-Math.sin(qa)*ly,lyy=LY+Math.cos(qa)*ly;
  if(r1==='b'){const q2=Math.round(Math.sin(t*1.9+1)*5),sw=q2*.02;
    if(!D){glow(c,17-Math.sin(sw)*12,-66+Math.cos(sw)*6,20+pw*8,'150,255,120',.5+.15*Math.sin(t*3));
      tw_still(c,'lamp2'+q2,c=>{c.translate(17,-77);c.rotate(sw);line(c,0,0,0,4,'#4d566b',1.2);poly(c,[-4.4,7,4.4,7,1.6,3.6,-1.6,3.6]);fs(c,'#2c3a2c',OUT,1.1);rr(c,-3.4,7,6.8,9,1.4);fs(c,'#7fe060',OUT,1.3);
      ell(c,0,12,1.8,2.6);tG_f(c,'#f6ffe0');c.beginPath();c.moveTo(0,7);c.lineTo(0,16);tG_s(c,'#22301f',1);rr(c,-4.2,15.6,8.4,2.2,1);fs(c,'#b8863a',OUT,1)})}
    else{glow(c,1,-55,18+pw*8,'150,255,90',.5+.15*Math.sin(t*3));tw_still(c,'lamp2'+q2,c=>{c.translate(1,-69);c.rotate(sw);line(c,0,0,0,8,'#7d7680',1.3);tG_skull(c,0,13,.8,BONE2);tG_dots(c,[[-1.84,12,1],[1.84,12,1]],'#c8ff8a')})}}
  if(r2==='a'){c.beginPath();const S=D?[[lx,lyy+27*SC],[-1,-62],[9,-48]]:[[lx,lyy+17*SC],[-6,-71],[12,-46]];for(let i=0;i<3;i++){const u=(t*.7+i*.37)%1,x=S[i][0],y=S[i][1]+u*u*30,r=.9+.5*(1-u);c.moveTo(x+r,y);c.ellipse(x,y,r,r*1.5,0,0,TAU)}tG_f(c,'rgba(170,235,60,.9)')}
  if(r2==='b'){/* pale lanterns (ghost skulls in the dark) afloat round it */
    const P=[];for(let i=0;i<3;i++){const g=t*.45+i*TAU/3,x=-4+Math.cos(g)*36,y=-46+Math.sin(g)*9+Math.sin(t*1.6+i*2)*3;P.push([x,y])}
    c.beginPath();for(const p of P){c.moveTo(p[0]+8,p[1]);c.ellipse(p[0],p[1],8,8,0,0,TAU)}tG_f(c,D?'rgba(170,255,210,.13)':'rgba(205,235,255,.22)');
    if(!D){c.beginPath();for(const p of P){c.moveTo(p[0]+3.4,p[1]);c.ellipse(p[0],p[1],3.4,4.4,0,0,TAU)}fs(c,'rgba(235,248,255,.92)','#6a8aa8',1.1);
      c.beginPath();for(const p of P){c.rect(p[0]-1.8,p[1]-5.8,3.6,1.6);c.rect(p[0]-1.4,p[1]+4.2,2.8,1.2)}tG_f(c,'#6a8aa8');c.beginPath();for(const p of P){c.moveTo(p[0],p[1]+5.4);c.lineTo(p[0],p[1]+8)}tG_s(c,'rgba(180,210,240,.8)',.8)}
    else{c.beginPath();for(const p of P){c.moveTo(p[0]-3.6,p[1]+2);c.quadraticCurveTo(p[0]-4,p[1]+9,p[0]-7,p[1]+12);c.quadraticCurveTo(p[0]-1,p[1]+8,p[0]+3.6,p[1]+2);c.closePath()}tG_f(c,'rgba(190,255,220,.35)');
      c.beginPath();for(const p of P){const x=p[0],y=p[1];c.moveTo(x+3.3,y-1.1);c.arc(x,y-1.1,3.3,0,Math.PI*1.03,true);c.lineTo(x-1.8,y+3);c.lineTo(x+1.8,y+3);c.closePath()}fs(c,'#d8f0e4',OUT,1);
      c.beginPath();for(const p of P){const x=p[0],y=p[1];c.moveTo(x-.3,y-.7);c.ellipse(x-1.3,y-.7,1,1.1,0,0,TAU);c.moveTo(x+2.3,y-.7);c.ellipse(x+1.3,y-.7,1,1.1,0,0,TAU)}tG_f(c,'#1b2a20')}}
  if(r3==='b'){/* spores drifting off the caps and puffballs */
    c.beginPath();const S=[[20,-66],[-28,-11],[-19,-4]];for(let i=0;i<12;i++){const s=S[i%3],u=(t*.22+i/12)%1,x=s[0]+u*30+Math.sin(t*1.3+i)*5,y=s[1]-u*40,r=1.8+u*4.4;c.moveTo(x+r,y);c.ellipse(x,y,r,r,0,0,TAU)}tG_f(c,D?'rgba(170,220,90,.4)':'rgba(215,180,255,.55)');
    c.beginPath();for(let i=0;i<12;i++){const s=S[i%3],u=(t*.22+i/12)%1,x=s[0]+u*30+Math.sin(t*1.3+i)*5,y=s[1]-u*40,r=.9;c.moveTo(x+r,y);c.ellipse(x,y,r,r,0,0,TAU)}tG_f(c,D?'rgba(200,255,120,.9)':'rgba(255,245,255,.95)')}
  if(pw>0){/* will-o'-wisps pouring out of the lamp, spiralling away; a flare round the glass */
    c.save();c.globalCompositeOperation='lighter';const W=[];for(let i=0;i<9;i++){const u=(t*.55+i/9)%1,g=i*TAU/9+u*2.6,r=7+u*48,x=lx+Math.cos(g)*r,y=lyy+Math.sin(g)*r*.55-u*16,g2=g-.35,r2=Math.max(3,r-9),x2=lx+Math.cos(g2)*r2,y2=lyy+Math.sin(g2)*r2*.55-(u-.1)*16;W.push([x,y,x2,y2,(2.6-u)*pw])}
    c.beginPath();for(const w of W){const dx=w[0]-w[2],dy=w[1]-w[3],l=Math.hypot(dx,dy)||1,nx=-dy/l*w[4],ny=dx/l*w[4];c.moveTo(w[0]+nx,w[1]+ny);c.quadraticCurveTo(w[0]+dx/l*w[4]*2,w[1]+dy/l*w[4]*2,w[0]-nx,w[1]-ny);c.quadraticCurveTo(w[2]+(w[0]-w[2])*.4,w[3]+(w[1]-w[3])*.4,w[2],w[3]);c.closePath()}tG_f(c,D?`rgba(150,255,90,${.7*pw})`:`rgba(140,255,120,${.75*pw})`);
    c.beginPath();for(const w of W){const r=w[4]*.5;c.moveTo(w[0]+r,w[1]);c.ellipse(w[0],w[1],r,r,0,0,TAU)}tG_f(c,`rgba(250,255,230,${pw})`);
    const u=(t*1.5)%1;c.beginPath();c.ellipse(lx,lyy,10+u*24,(10+u*24)*.8,0,0,TAU);tG_s(c,`rgba(200,255,160,${pw*(1-u)*.8})`,2*(1-u)+.5);c.restore()}}
/* ---------------- the Magma font / the Blood font ---------------- */
/* still (tw_still): the columns and the lava's resting surface; live: crust, bubbles, crack light, eruption, fall, embers */
/* hexagonal columns [x, top y, half width], seen from the front and a little above, down to yb: three faces lit left to right, the tops */
function tG_cols(c,L,yb,C){const face=(k)=>{c.beginPath();for(const q of L){const x=q[0],y=q[1],w=q[2],a=[x-w,x-w*.5,x+w*.5,x+w][k],b=[x-w,x-w*.5,x+w*.5,x+w][k+1],ya=k===0?y:y+2.2,yb2=k===2?y:y+2.2;c.moveTo(a,ya);c.lineTo(b,yb2);c.lineTo(b,yb);c.lineTo(a,yb);c.closePath()}tG_f(c,C[k])};
  face(0);face(1);face(2);
  c.beginPath();for(const q of L){const x=q[0],y=q[1],w=q[2];c.moveTo(x-w,y);c.lineTo(x-w*.5,y-2.2);c.lineTo(x+w*.5,y-2.2);c.lineTo(x+w,y);c.lineTo(x+w*.5,y+2.2);c.lineTo(x-w*.5,y+2.2);c.closePath()}tG_f(c,C[3]);
  c.beginPath();for(const q of L){const x=q[0],y=q[1],w=q[2];c.moveTo(x-w,yb);c.lineTo(x-w,y);c.lineTo(x-w*.5,y-2.2);c.lineTo(x+w*.5,y-2.2);c.lineTo(x+w,y);c.lineTo(x+w,yb);c.moveTo(x-w,y);c.lineTo(x-w*.5,y+2.2);c.lineTo(x+w*.5,y+2.2);c.lineTo(x+w,y);c.moveTo(x-w*.5,y+2.2);c.lineTo(x-w*.5,yb);c.moveTo(x+w*.5,y+2.2);c.lineTo(x+w*.5,yb)}c.lineJoin='round';tG_s(c,OUT,1.4)}
function tG_font(c,st,D){const t=st.t,fire=clamp(st.fire||0,0,1),f=.7+.3*Math.sin(t*5)*Math.sin(t*1.7+1),LC=D?'255,60,40':'255,140,50',py=-26;
  /* talents: R1 a Twin glob (a second vent) / b Molten (overflow, lava channels); R2 a Magma pool (at the foot) / b Obsidian (glass spikes);
     R3 a Lava flow (over the rim) / b Living vent (a taller roaring rim, flames). Power: Eruption. */
  const TT=tK_T(st),r1=TT[0],r2=TT[1],r3=TT[2],pw=tK_pw(st);
  c.lineJoin='round';c.lineCap='round';
  /* the ground: black rock over the vent; the heat over it */
  c.fillStyle=D?'rgba(60,8,12,.6)':'rgba(40,32,38,.55)';ell(c,0,-1,37,12);c.fill();
  glow(c,0,py-4,34+fire*14+(r3==='b'?12:0)+pw*20,LC,.45*f+.25+fire*.3+pw*.2);
  if(r2==='b')tK_fnObs(c,D,0);if(r3==='b')tK_fnRim(c,D);
  tw_still(c,'back'+r1,c=>{
  if(!D){/* the back of the ring: tall basalt columns, their inner faces lit by the lava */
    tG_cols(c,[[-24,-35,5],[-14.5,-45,5.4],[-4.5,-39,5.4],[5.5,-48,5.4],[15.5,-41,5.4],[25,-33,5]],-20,['#5d5866','#46414f','#2f2b37','#77727f']);
    c.save();c.globalCompositeOperation='lighter';c.beginPath();for(const x of[-24,-14.5,-4.5,5.5,15.5,25]){c.moveTo(x-5,-20);c.lineTo(x-5,-31);c.lineTo(x+2.7,-28.8);c.lineTo(x+2.7,-20);c.closePath()}tG_f(c,'rgba(255,80,15,.3)');c.restore();
    c.beginPath();c.moveTo(-15,-38);c.lineTo(-14,-38.8);c.moveTo(5,-40);c.lineTo(6.4,-40.6);c.moveTo(-5,-33);c.lineTo(-3.6,-33.6);c.moveTo(15,-35);c.lineTo(16.6,-35.4);tG_s(c,'rgba(0,0,0,.4)',1.2)}
  else{/* ribs rising round the font like a cage, skulls on their tips */
    c.beginPath();for(const s of[-1,1])for(const r of[[25,-22,30,-44,16,-52],[17,-24,20,-46,8,-50]]){c.moveTo(s*r[0],r[1]);c.quadraticCurveTo(s*r[2],r[3],s*r[4],r[5])}tG_s(c,OUT,5.6);tG_s(c,BONE2,3.4);
    c.beginPath();for(const s of[-1,1])for(const r of[[24,-26,28,-42,15,-50]]){c.moveTo(s*r[0],r[1]);c.quadraticCurveTo(s*r[2],r[3],s*r[4],r[5])}tG_s(c,'rgba(255,255,255,.35)',1);
    for(const s of[-1,1])tG_skull(c,s*16.4,-53,.5,BONE)}
  /* the pool: lava (boiling blood) */
  ell(c,0,py+.5,25,7.6);tG_f(c,D?'#1c1014':'#2a2430');
  ell(c,0,py,22,6.4);tG_f(c,D?'#a3161b':'#ff7a22');
  c.beginPath();c.ellipse(-3,py-.6,13,3.2,0,0,TAU);c.moveTo(14,py+1);c.ellipse(10,py+1.4,4,1.2,0,0,TAU);tG_f(c,D?'#e8402a':'#ffc04a');
  ell(c,0,py-1,4,1.6);tG_f(c,D?'#ff9a6a':'#fff0b0');
  if(r1==='b'){ell(c,0,py-1.4,17,4.4);tG_f(c,D?'#ff5a3a':'#ffd060');ell(c,-2,py-1.8,8,2);tG_f(c,D?'#ffb08a':'#fff6c8')}
  });
  if(r3==='b')tK_fnRoar(c,D,t,pw,py);
  /* a crust drifting on the pool, bubbles (a hand rising out of the blood) */
  c.beginPath();for(let i=0;i<3;i++){const u=((t*.06+i/3)%1),x=-16+u*32,y=py+Math.sin(i*2+u*3)*2.2,w=3+i;c.moveTo(x-w,y);c.lineTo(x-w*.4,y-1.4);c.lineTo(x+w*.6,y-1);c.lineTo(x+w,y+.4);c.lineTo(x,y+1.4);c.closePath()}tG_f(c,D?'rgba(40,6,10,.75)':'rgba(70,30,20,.7)');
  const b=(t*1.2)%1;c.beginPath();c.ellipse(9,py+.4,1.6+b*3.6,.7+b*1.4,0,0,TAU);tG_s(c,D?`rgba(255,180,150,${1-b})`:`rgba(255,240,170,${1-b})`,1.2);
  const b2=(t*.9+.5)%1;ell(c,-9,py+1,1.6*(1-b2)+.6,1.6*(1-b2)+.6);tG_f(c,D?'#ff6a4a':'#ffe08a');
  if(D){const fg=Math.sin(t*2.2)*.25;c.beginPath();c.moveTo(-12,py+2);c.lineTo(-11,py-7);for(let i=0;i<4;i++){const g=-2.1+i*.4+fg;c.moveTo(-11,py-7);c.lineTo(-11+Math.cos(g)*5,py-7+Math.sin(g)*5)}tG_s(c,OUT,3);tG_s(c,ROT3,1.5)}
  /* the eruption when it throws: a column of lava and drops flung out */
  if(fire>0){const u=fire,v=1-u;c.beginPath();c.moveTo(-5,py);c.quadraticCurveTo(-4,py-5-u*6,-1.6,py-7-u*9);c.quadraticCurveTo(0,py-11-u*8,1.6,py-7-u*9);c.quadraticCurveTo(4,py-5-u*6,5,py);c.closePath();tG_f(c,D?'#c81e24':'#ff8a2e');
    c.beginPath();c.ellipse(0,py-4-u*5,2,3+u*3,0,0,TAU);tG_f(c,D?'#ff8a6a':'#ffe08a');
    c.beginPath();for(let i=0;i<7;i++){const g=Math.PI+.25+i*(Math.PI-.5)/6,r=7+v*16,x=Math.cos(g)*r,y=py-3+Math.sin(g)*r*.9+v*v*14,k=1.8-v;c.moveTo(x+k,y);c.ellipse(x,y,k,k,0,0,TAU)}tG_f(c,D?'#ff4a2a':'#ffb347');
    c.beginPath();c.ellipse(0,py,8+v*10,2.4+v*3,0,0,TAU);tG_s(c,D?`rgba(255,120,90,${u})`:`rgba(255,240,170,${u})`,1.6)}
  if(pw>0)tK_fnErupt(c,D,t,pw,py);
  tw_still(c,'front',c=>{
  /* the cracks in the ground, lit from below */
  c.beginPath();c.moveTo(-27,2);c.lineTo(-33,-1);c.lineTo(-38,1);c.moveTo(-20,5);c.lineTo(-25,9);c.moveTo(24,3);c.lineTo(31,6);c.lineTo(36,3);c.moveTo(16,6);c.lineTo(19,10);tG_s(c,`rgba(${LC},.75)`,1.4);
  if(!D){/* the front of the ring: shorter columns, a gap in the middle where the lava spills over; veins of fire; obsidian at its foot */
    tG_cols(c,[[-26,-22,5],[-16.5,-19.5,5.2],[-7.5,-18,4.6],[7.5,-18,4.6],[16.5,-19.5,5.2],[26,-22,5]],0,['#5d5866','#46414f','#2f2b37','#77727f']);
    c.beginPath();for(const q of[[-26,-22,5],[-16.5,-19.5,5.2],[-7.5,-18,4.6],[7.5,-18,4.6],[16.5,-19.5,5.2],[26,-22,5]]){c.moveTo(q[0]-q[2],q[1]);c.lineTo(q[0]-q[2]*.5,q[1]-2.2);c.lineTo(q[0]+q[2]*.5,q[1]-2.2);c.lineTo(q[0]+q[2],q[1])}tG_s(c,'rgba(255,170,80,.71)',1.1);
    c.beginPath();for(const q of[[-26,-11],[-16.5,-8],[-7.5,-12],[7.5,-7],[16.5,-12],[26,-9]]){c.moveTo(q[0]-4.6,q[1]);c.lineTo(q[0]+4.6,q[1]+.6)}tG_s(c,'rgba(0,0,0,.35)',1.1);
    c.beginPath();c.moveTo(-3.2,-21);c.quadraticCurveTo(-3.8,-10,-2.8,-1);c.lineTo(2.8,-1);c.quadraticCurveTo(3.8,-10,3.2,-21);c.closePath();fs(c,'#ff8a2e',OUT,1.2);
    c.beginPath();c.moveTo(4,1.6);c.quadraticCurveTo(12,5,17,4.4);c.quadraticCurveTo(22,3.8,26,6.4);tG_s(c,OUT,3.8);tG_s(c,'rgb(255,138,40)',2.1);tG_s(c,'#ffe08a',.7);
    tG_dots(c,[[18,8.4,1.6,1],[-13,7,1.3,.8],[-22,3,1.1,.7]],'rgba(255,150,60,.81)');
    ell(c,0,1,9,2.8);fs(c,'#ff8a2e',OUT,1.2);ell(c,-1,.6,4.6,1.1);tG_f(c,'#ffe08a');
    c.beginPath();for(const q of[[-26,-22],[-16.5,-19.5],[-7.5,-18],[7.5,-18],[16.5,-19.5],[26,-22]]){const x=q[0],y=q[1];c.moveTo(x-1.4,y+4.6);c.lineTo(x+.8,y+8);c.lineTo(x-.6,y+11.6);c.lineTo(x+1.2,y+15)}tG_s(c,'rgba(255,140,50,.7)',1.1);
    c.beginPath();for(const q of[[-31,1,-35,-11,-28,-1],[-27,2,-27,-8,-24,1.6],[29,2,33,-9,32,2],[33,1,38,-5,35,2]]){c.moveTo(q[0],q[1]);c.lineTo(q[2],q[3]);c.lineTo(q[4],q[5]);c.closePath()}fs(c,'#1e1a2a',OUT,1.2);
    c.beginPath();c.moveTo(-31.6,-.6);c.lineTo(-34.2,-9);c.moveTo(29.8,.6);c.lineTo(32.6,-7.4);tG_s(c,'rgba(170,150,220,.7)',1)}
  else{/* a bone afloat; the font: a carved bowl of black stone on a thick stem, skulls round it, blood running over the lip */
    tG_bars(c,[[5,py+2,13,py]],1.6,BONE);
    poly(c,[-10,0,10,0,8,-10,-8,-10]);fs(c,'#2a2228',OUT,1.6);rr(c,-14,-3,28,4,1.5);fs(c,'#3a3540',OUT,1.3);
    c.beginPath();c.moveTo(-27,-25);c.quadraticCurveTo(-25,-12,-9,-9);c.lineTo(9,-9);c.quadraticCurveTo(25,-12,27,-25);c.quadraticCurveTo(0,-15,-27,-25);c.closePath();fs(c,'#3a3540',OUT,1.6);
    c.beginPath();c.moveTo(6,-17);c.quadraticCurveTo(14,-17.6,27,-25);c.quadraticCurveTo(25,-12,9,-9);c.lineTo(5,-9);c.closePath();tG_f(c,'rgba(0,0,0,.3)');
    c.beginPath();c.moveTo(-26.4,-24);c.quadraticCurveTo(0,-14.6,26.4,-24);tG_s(c,'#615a6a',1.8);
    for(const q of[[-15,-17,.62],[0,-15,.68],[15,-17,.62]])tG_skull(c,q[0],q[1],q[2],BONE2);
    c.beginPath();c.moveTo(-6,-19);c.quadraticCurveTo(-7,-12,-5.4,-9);c.lineTo(-3.6,-9);c.quadraticCurveTo(-4.6,-13,-3.4,-19.2);c.closePath();c.moveTo(19,-21.6);c.quadraticCurveTo(20,-16,18,-12);c.lineTo(16.6,-12.6);c.quadraticCurveTo(18,-16,17,-21);c.closePath();tG_f(c,'#9c0f14');
    drip(c,-4.6,-9,5,1.4);drip(c,4,-1,3,1.2);
    ell(c,8,2,9,2.4);tG_f(c,'rgba(156,15,20,.85)')}
  });
  if(!D){/* the lava running down the fall, the light of its pool */
    c.setLineDash([3,4]);c.lineDashOffset=-t*22;c.beginPath();c.moveTo(-.6,-20);c.quadraticCurveTo(-1,-10,-.4,-2);tG_s(c,'#ffe08a',1.4);c.setLineDash([]);c.lineDashOffset=0;
    glow(c,0,0,14,LC,.45*f+.2)}
  tK_fnAfter(c,D,r1,r2,r3,t,pw,f);
  /* embers and smoke (red steam in the dark) going up */
  c.beginPath();for(let i=0;i<5;i++){const u=(t*.55+i/5)%1,x=Math.sin(i*2.7+u*4)*(6+u*10),y=py-4-u*42,r=(1-u)*1.3+.4;c.moveTo(x+r,y);c.ellipse(x,y,r,r,0,0,TAU)}tG_f(c,D?'rgba(255,90,60,.85)':'rgba(255,200,90,.9)');
  c.beginPath();for(let i=0;i<3;i++){const u=(t*.3+i/3)%1,x=Math.sin(u*5+i)*8+u*6,y=py-10-u*40,r=4+u*7;c.moveTo(x+r,y);c.ellipse(x,y,r,r*.75,0,0,TAU)}tG_f(c,D?'rgba(170,50,50,.15)':'rgba(235,230,235,.2)');
  c.beginPath();for(let i=0;i<2;i++){const x=-7+i*13,w=Math.sin(t*3+i*2)*1.6;c.moveTo(x,py-8);c.quadraticCurveTo(x+w+2,py-14,x,py-20);c.quadraticCurveTo(x-w-2,py-26,x,py-32)}tG_s(c,D?'rgba(255,120,100,.16)':'rgba(255,255,255,.22)',1)}

/* ---------------- the font's talents and Eruption ---------------- */
/* R2 b Obsidian: black glass spikes, a cluster behind (front=0) and clusters before the ring (red glints and an impaled skull in the dark) */
function tK_fnObs(c,D,front){tw_still(c,front?'obsF':'obsB',c=>{
  const L=front?[[-38,4,17,3.6,-.35],[-33,6,11,2.8,-.05],[-43,6,9,2.6,-.7],[38,-3,15,3.4,.4],[43,0,10,2.6,.75]]:[[-29,-27,24,4.4,-.25],[-22,-30,16,3.2,.05],[30,-28,22,4.2,.3],[23,-31,14,3,-.05],[4,-44,12,3,.1]];
  tK_spikes(c,L,['#4a4266','#16121f',OUT],1.4);
  c.beginPath();for(const q of L){const s=Math.sin(q[4]),k=Math.cos(q[4]),x0=q[0]-q[3]*.5*k,y0=q[1]-q[3]*.5*s;c.moveTo(x0+s*q[2]*.15,y0-k*q[2]*.15);c.lineTo(x0+s*q[2]*.75,y0-k*q[2]*.75)}tG_s(c,D?'rgba(255,90,70,.75)':'rgba(190,170,255,.85)',1);
  if(D&&front)tG_skull(c,-37,-9,.5,BONE2)})}
/* R3 b Living vent: a taller rim of columns behind, their faces lit (in the dark a maw of great fangs round the font) */
function tK_fnRim(c,D){tw_still(c,'rim',c=>{
  if(!D){const L=[[-30,-44,5],[-20,-59,5.4],[-9.5,-53,5.4],[.5,-64,5.6],[11,-56,5.4],[21,-61,5.4],[31,-46,5]];tG_cols(c,L,-28,['#5d5866','#46414f','#2f2b37','#77727f']);
    c.save();c.globalCompositeOperation='lighter';c.beginPath();for(const q of L){c.moveTo(q[0]-q[2],-28);c.lineTo(q[0]-q[2],q[1]+6);c.lineTo(q[0]+q[2]*.5,q[1]+8);c.lineTo(q[0]+q[2]*.5,-28);c.closePath()}tG_f(c,'rgba(255,90,20,.32)');c.restore();
    c.beginPath();for(const q of L){c.moveTo(q[0]-1.4,q[1]+6);c.lineTo(q[0]+.8,q[1]+11);c.lineTo(q[0]-.6,q[1]+15)}tG_s(c,'rgba(255,150,60,.75)',1.1)}
  else{tK_spikes(c,[[-27,-24,26,4.6,-.35],[-17,-28,30,4.6,-.15],[-6,-30,22,4,0],[6,-30,24,4,.05],[17,-28,30,4.6,.15],[27,-24,26,4.6,.35]],[BONE,BONE2,OUT],1.4);
    c.beginPath();for(const x of[-17,17]){c.moveTo(x*1.02,-52);c.lineTo(x*1.04,-46)}tG_s(c,'#9c0f14',1.6)}})}
/* the roar: flame tongues standing up out of the pool */
function tK_fnRoar(c,D,t,pw,py){const L=[[-14,py+1,16,3.6],[-6,py,24,4.4],[3,py,28,4.6],[11,py+1,20,4],[17,py+2,13,3]],k=1+pw*.6;
  c.save();c.globalCompositeOperation='lighter';tK_flames(c,L,t,D?'rgba(230,40,20,.75)':'rgba(255,100,20,.8)',k);tK_flames(c,L,t+.4,D?'rgba(255,150,80,.7)':'rgba(255,220,120,.85)',k*.55);c.restore()}
/* Eruption: a column of lava thrown high, its head bursting, drops raining round (blood in the dark) */
function tK_fnErupt(c,D,t,pw,py){const H=72*pw+Math.sin(t*9)*4,top=py-H,N=6,X=(k,side)=>{const v=k/N,w=lerp(10,4.6,Math.sqrt(v))+Math.sin(t*14+k*1.7)*1.1;return side*w+Math.sin(t*6+v*5)*2.4*v},Y=k=>py-H*k/N;
  c.beginPath();c.moveTo(X(0,-1),py+1);for(let k=1;k<=N;k++)c.lineTo(X(k,-1),Y(k));for(let k=N;k>=0;k--)c.lineTo(X(k,1),Y(k));c.closePath();fs(c,D?'#b3161c':'#ff7a22',OUT,1.5);
  c.beginPath();c.moveTo(X(0,-.4),py);for(let k=1;k<=N;k++)c.lineTo(X(k,-.35),Y(k));for(let k=N;k>=0;k--)c.lineTo(X(k,.35),Y(k));c.closePath();tG_f(c,D?'#ff6a4a':'#ffd060');
  const hx=X(N,0);c.beginPath();for(const b of[[0,-3,7.4,5],[-6,1,4.6,3.6],[6.4,.4,4.8,3.6],[-2,-8,4.4,3.4],[3,-7,3.6,3]]){const x=hx+b[0],y=top+b[1]+Math.sin(t*11+b[0])*.8;c.moveTo(x+b[2],y);c.ellipse(x,y,b[2],b[3],0,0,TAU)}fs(c,D?'#c81e24':'#ff8a2e',OUT,1.3);
  ell(c,hx-1,top-3,3.6,2.4);tG_f(c,D?'#ffb08a':'#fff3c0');
  c.beginPath();for(let i=0;i<12;i++){const u=(t*1.1+i/12)%1,g=-Math.PI/2+(i%2?1:-1)*(.3+(i*.37)%1.1),v=26+(i*7)%20,x=hx+Math.cos(g)*v*u*1.6,y=top+Math.sin(g)*v*u+60*u*u,r=(2.4-u*1.2)*pw;if(y>2)continue;c.moveTo(x+r,y);c.ellipse(x,y,r,r,0,0,TAU)}tG_f(c,D?'#ff4a2a':'#ffb347')}
/* the after part: R1 a second vent and glob, R1 b overflow, R2 a pool at the foot, R2 b front glass, R3 a lava flow, the power's cracks */
function tK_fnAfter(c,D,r1,r2,r3,t,pw,f){
  if(r1==='b'){tw_still(c,'molten',c=>{
    /* lava over the lip of the front columns, and channels of it across the ground */
    c.beginPath();for(const q of[[-16.5,-19.5],[16.5,-19.5],[-26,-22]]){const x=q[0],y=q[1];c.moveTo(x-3.4,y-1.4);c.quadraticCurveTo(x-3.6,y+6,x-2,y+12);c.lineTo(x-.6,y+7);c.lineTo(x+.6,y+14);c.quadraticCurveTo(x+3.4,y+6,x+3.4,y-1.4);c.closePath()}fs(c,D?'#b3161c':'#ff8a2e',OUT,1.1);
    c.beginPath();c.moveTo(-3,2.4);c.quadraticCurveTo(-14,7,-22,6);c.quadraticCurveTo(-30,5,-37,8);c.moveTo(-1,4);c.quadraticCurveTo(-4,9,-9,13);c.moveTo(-16.5,-5.6);c.quadraticCurveTo(-18,2,-22,6);tG_s(c,OUT,3.8);tG_s(c,D?'#c81e24':'rgb(255,138,40)',2.1)});
    c.beginPath();c.moveTo(-3,2.4);c.quadraticCurveTo(-14,7,-22,6);c.quadraticCurveTo(-30,5,-37,8);c.moveTo(-1,4);c.quadraticCurveTo(-4,9,-9,13);c.moveTo(-16.5,-5.6);c.quadraticCurveTo(-18,2,-22,6);
    c.moveTo(-16.5,-20);c.lineTo(-16.6,-8);c.moveTo(16.5,-20);c.lineTo(16.5,-7);tG_s(c,D?`rgba(255,150,120,${.4+.4*f})`:`rgba(255,240,170,${.45+.45*f})`,.8)}
  if(r2==='a'){tw_still(c,'mpool',c=>{
    /* a pool of magma at the foot (a pool of blood, bones afloat, in the dark) */
    ell(c,1,13,25,6.6);fs(c,D?'#2a1418':'#2a2430',OUT,1.6);ell(c,1,12.6,22,5.2);tG_f(c,D?'#9c0f14':'#ff7a22');ell(c,-3,11.8,12,2.6);tG_f(c,D?'#d8302a':'#ffc04a');
    if(D){tG_bars(c,[[8,12,15,11],[-14,13,-9,14]],1.4,BONE);tG_skull(c,14,9.6,.42,BONE2)}});
    c.beginPath();for(let i=0;i<3;i++){const u=(t*.05+i/3)%1,x=-16+u*34,y=12.6+Math.sin(i*2+u*3)*1.6,w=3+i*.8;c.moveTo(x-w,y);c.lineTo(x-w*.4,y-1.1);c.lineTo(x+w*.6,y-.8);c.lineTo(x+w,y+.3);c.lineTo(x,y+1.1);c.closePath()}tG_f(c,D?'rgba(40,6,10,.75)':'rgba(70,30,20,.7)');
    const b=(t*1.4+.3)%1;c.beginPath();c.ellipse(-8,12.6,1+b*3,.5+b*1.2,0,0,TAU);tG_s(c,D?`rgba(255,170,150,${1-b})`:`rgba(255,245,180,${1-b})`,1)}
  if(r2==='b')tK_fnObs(c,D,1);
  if(r1==='a'){const vx=31,vy=6;tw_still(c,'vent',c=>{
    /* a second vent: a squat cone of rock with its own lava (a skull with blood welling out of it in the dark) */
    if(!D){poly(c,[vx-11,vy,vx+11,vy,vx+5,vy-15,vx-5,vy-15]);fs(c,'#46414f',OUT,1.5);poly(c,[vx+1,vy,vx+11,vy,vx+5,vy-15,vx+1.6,vy-15]);tG_f(c,'#2f2b37');poly(c,[vx-11,vy,vx-5,vy-15,vx-3,vy-15,vx-7,vy]);tG_f(c,'#5d5866');
      ell(c,vx,vy-15,5.2,1.9);fs(c,'#ff8a2e',OUT,1.1);ell(c,vx-.6,vy-15.3,2.4,.8);tG_f(c,'#ffe08a');
      c.beginPath();c.moveTo(vx-2,vy-14);c.quadraticCurveTo(vx-3,vy-8,vx-1.4,vy-2);c.moveTo(vx+3,vy-14);c.lineTo(vx+4.2,vy-9);tG_s(c,'#ff8a2e',1.3)}
    else{tG_skull(c,vx,vy-6,1.25,BONE2);c.beginPath();c.moveTo(vx-3,vy-13);c.quadraticCurveTo(vx-4,vy-8,vx-3,vy-4);c.moveTo(vx+2,vy-13);c.quadraticCurveTo(vx+3,vy-9,vx+2.4,vy-6);tG_s(c,'#9c0f14',1.6);ell(c,vx,vy-13.4,4,1.4);tG_f(c,'#c81e24')}});
    /* the glob it lobs */
    const u=(t*.45)%1;if(u<.55){const v=u/.55,y=vy-15-Math.sin(v*Math.PI)*20,r=2.6-v*.6;c.beginPath();c.ellipse(vx,y,r,r*1.2,0,0,TAU);fs(c,D?'#c81e24':'#ff8a2e',OUT,1);ell(c,vx-.6,y-.6,r*.45,r*.5);tG_f(c,D?'#ff9a7a':'#ffe08a')}}
  if(r3==='a'){tw_still(c,'flow',c=>{
    /* the lava fall over the left of the rim and the river it runs out in (blood in the dark) */
    c.beginPath();c.moveTo(-24.6,-24);c.quadraticCurveTo(-26,-12,-27,-1);c.quadraticCurveTo(-36,1,-46,1.6);c.quadraticCurveTo(-58,2,-66,5);c.quadraticCurveTo(-73,8,-68,11.6);c.quadraticCurveTo(-56,15,-42,14.4);c.quadraticCurveTo(-28,13.6,-18,8);c.quadraticCurveTo(-16,3,-18.2,-8);c.quadraticCurveTo(-18.8,-17,-18.6,-24);c.closePath();fs(c,D?'#9c0f14':'#ff7a22',OUT,1.5);
    c.beginPath();c.moveTo(-21.6,-23);c.quadraticCurveTo(-22.6,-10,-22.4,1);c.quadraticCurveTo(-32,7.6,-46,8);c.quadraticCurveTo(-60,8.4,-67,8.4);tG_s(c,D?'#e8402a':'#ffc04a',3);
    c.beginPath();c.moveTo(-24,-20);c.lineTo(-25.4,-6);c.moveTo(-36,11.4);c.lineTo(-30,10.6);c.lineTo(-27,11.6);c.moveTo(-54,4.4);c.lineTo(-49,3.6);c.moveTo(-58,12);c.lineTo(-52,12.6);tG_s(c,'rgba(70,30,20,.6)',1.6)});
    c.setLineDash([2.4,5]);c.lineDashOffset=-t*18;c.beginPath();c.moveTo(-21.6,-23);c.quadraticCurveTo(-22.6,-10,-22.4,1);c.quadraticCurveTo(-32,7.6,-46,8);c.quadraticCurveTo(-60,8.4,-67,8.4);tG_s(c,D?'#ffb08a':'#fff3c0',1.2);c.setLineDash([]);c.lineDashOffset=0}
  if(pw>0){/* the ground cracks open and glow */
    c.save();c.globalCompositeOperation='lighter';c.beginPath();for(const q of[[-30,4,-46,0,-56,6],[-24,8,-30,16,-40,18],[26,6,40,2,52,8],[18,9,24,17,34,20],[-6,12,-8,19,-4,24],[8,12,12,20,8,26]]){c.moveTo(q[0],q[1]);c.lineTo(q[2],q[3]);c.lineTo(q[4],q[5])}
    tG_s(c,D?`rgba(255,60,30,${.8*pw})`:`rgba(255,150,40,${.85*pw})`,2.4);tG_s(c,D?`rgba(255,180,140,${pw})`:`rgba(255,240,180,${pw})`,.9);c.restore()}}
/* ---------------- the Rime spire / the Bone spire ---------------- */
/* still (tw_still): crag, crystals and owl (dark: mound, spine, skull); live: rune and heart light, orbiting shards, jaw, glint, snow */
function tG_spire(c,st,D){const t=st.t,fire=clamp(st.fire||0,0,1),p=.5+.5*Math.sin(t*2.3),cy=-70;
  /* talents: R1 a Deep freeze (a blue core, frost mist) / b Shatter (jagged spikes); R2 a Wider nova (a ring of crystals) / b Rime armor (a ward rune);
     R3 a Avalanche (a snow cloud) / b Ice shards (great orbiting shards). Power: Glacier wall. */
  const TT=tK_T(st),r1=TT[0],r2=TT[1],r3=TT[2],pw=tK_pw(st),deep=r1==='a',LC=D?(deep?'80,225,190':'130,235,205'):(deep?'90,170,255':'150,225,255');
  c.lineJoin='round';c.lineCap='round';
  const ICE=deep?['#e2f4ff','#7cbcef','#2f6cb8','rgba(255,255,255,.9)']:['#f0fbff','#aedcf2','#629fcc','rgba(255,255,255,.9)'],DICE=deep?['#c8f4ea','#5fc4b0','#2a7a6e','rgba(255,255,255,.8)']:['#d8f6ef','#8fd6c6','#4f9a8e','rgba(255,255,255,.8)'];
  if(r2==='a')tK_spNova(c,D,0);
  /* orbiting shards (splinters of bone), the ones behind */
  const orb=(back)=>{if(r3==='b')return tK_spShards(c,D,t,fire,pw,back,cy);c.beginPath();for(let i=0;i<4;i++){const g=t*1.1+i*TAU/4,s=Math.sin(g);if((s<0)!==back)continue;const r=16+fire*10,x=Math.cos(g)*r,y=cy+s*5,k=2.2+s*.4;if(D){c.moveTo(x-k*1.3,y+k*.5);c.lineTo(x+k*1.3,y-k*.5)}else{c.moveTo(x,y-k*1.5);c.lineTo(x+k*.7,y);c.lineTo(x,y+k*1.5);c.lineTo(x-k*.7,y);c.closePath()}}
    if(D){tG_s(c,OUT,3);tG_s(c,BONE,1.6)}else fs(c,'#e8f8ff',OUT,1.1)};
  if(!D){
  tw_still(c,'crag'+r1,c=>{
  /* snow on the ground; the crag the glacier left, snow lying on it */
  c.fillStyle=D?'rgba(40,58,66,.6)':'rgba(238,248,255,.88)';ell(c,0,-1,37,12);c.fill();
  if(D){tG_dots(c,[[-20,3,7,1.8],[18,4,6,1.5]],'rgba(110,14,20,.55)')}
    poly(c,[-32,1,-30,-9,-24,-17,-14,-22,-4,-24,7,-23,17,-20,26,-13,31,-4,32,1]);fs(c,'#6b7a94',OUT,1.8);
    poly(c,[7,-23,17,-20,26,-13,31,-4,32,1,10,1,12,-12]);tG_f(c,'rgba(20,30,60,.25)');poly(c,[-30,-9,-24,-17,-14,-22,-16,-12,-24,-5]);tG_f(c,'rgba(255,255,255,.14)');
    c.beginPath();c.moveTo(-14,-10);c.lineTo(-10,-4);c.lineTo(-12,1);c.moveTo(18,-10);c.lineTo(21,-4);tG_s(c,'rgba(20,25,50,.45)',1.2);
    c.beginPath();c.moveTo(-30.5,-8);c.lineTo(-24,-17);c.lineTo(-14,-22);c.lineTo(-4,-24);c.lineTo(7,-23);c.lineTo(17,-20);c.lineTo(26,-13);c.lineTo(30.6,-5);c.quadraticCurveTo(27,-6.6,25,-9);c.quadraticCurveTo(22,-8,19.6,-13.4);c.quadraticCurveTo(14,-13.6,9,-17);c.quadraticCurveTo(2,-15.4,-3,-18.6);c.quadraticCurveTo(-9,-15.8,-14,-17.2);c.quadraticCurveTo(-19,-13.4,-24,-12.4);c.quadraticCurveTo(-27,-8.4,-30.5,-8);c.closePath();fs(c,'#f6fbff',OUT,1.3);
    c.beginPath();c.moveTo(-23,-14.6);c.quadraticCurveTo(-18,-16.4,-14,-19.4);c.moveTo(10,-19.4);c.quadraticCurveTo(16,-17,20,-15.6);tG_s(c,'rgba(120,170,210,.55)',1.1);
    if(r1==='b')tK_spikes(c,[[-27,-9,17,3.6,-.75],[-19,-16,14,3.2,-.42],[-8,-20,10,2.6,-.15],[24,-12,16,3.6,.62],[30,-5,12,3,.95]],['#e8f6ff','#6f9fcc',OUT],1.3);
  });
    /* the runes cut in its face glow; the light of the heart behind the crystals; the shards behind */
    c.beginPath();c.moveTo(-6,-10);c.lineTo(-6,-3);c.moveTo(-8,-8);c.lineTo(-4,-5);c.moveTo(1,-10);c.lineTo(3,-3);c.lineTo(5,-10);c.moveTo(-23,-8);c.lineTo(-21,-3);c.lineTo(-19,-8);c.lineTo(-21,-6);tG_s(c,`rgba(${LC},${.45+.4*p+fire*.3})`,1.4);
    glow(c,0,cy,26+p*4,LC,.5+.2*p);
    orb(true);
    if(r2==='b')tK_spWard(c,D,t,p,pw,LC);
  tw_still(c,'ice'+r1,c=>{
  /* the crystals, the frost heart; snow heaped at their feet, icicles; a snow owl on the crag's shoulder */
    tG_crystal(c,-12,-18,42,6,-.3,ICE);tG_crystal(c,12.5,-18,34,5.6,.34,ICE);
    tG_crystal(c,0,-15,71,10.5,0,ICE);
    if(deep){poly(c,[0,-92,6,-72,0,-40,-6,-72]);tG_f(c,'rgba(16,60,170,.8)');poly(c,[0,-84,2.6,-72,0,-56,-2.6,-72]);tG_f(c,'rgba(120,200,255,.9)')}else{poly(c,[0,-81,4.4,-70,0,-59,-4.4,-70]);tG_f(c,'rgba(40,120,210,.7)')}
    if(r1==='b'){c.beginPath();c.moveTo(-8,-30);c.lineTo(-3,-38);c.lineTo(-6,-44);c.lineTo(1,-53);c.moveTo(-3,-38);c.lineTo(3,-41);c.moveTo(5,-62);c.lineTo(1,-66);c.lineTo(4,-74);c.moveTo(-14,-34);c.lineTo(-11,-40);c.lineTo(-14,-46);tG_s(c,'#2a5a94',1.1);
      c.beginPath();c.moveTo(-7.2,-30);c.lineTo(-2.2,-38);c.lineTo(-5.2,-44);c.lineTo(1.8,-53);c.moveTo(5.8,-62);c.lineTo(1.8,-66);tG_s(c,'rgba(255,255,255,.85)',.7)}
    tG_crystal(c,-21,-12,19,4,-.62,ICE);tG_crystal(c,18,-14,17,3.8,.45,ICE);tG_crystal(c,7,-4,12,3.2,.22,ICE);
    /* snow heaped at the crystals' feet; icicles off the lip */
    tG_dots(c,[[-12,-17.4,6.4,2.2],[0,-15.4,8.6,2.6],[12.5,-17.4,6,2],[-21,-11.8,3.8,1.4],[18,-13.6,3.6,1.3]],'#f8fcff');c.beginPath();for(const q of[[-12,-17.4,6.4,2.2],[0,-15.4,8.6,2.6],[12.5,-17.4,6,2]]){c.moveTo(q[0]+q[2],q[1]);c.ellipse(q[0],q[1],q[2],q[3],0,.1,Math.PI-.1)}tG_s(c,'rgba(110,160,205,.7)',1.1);
    c.beginPath();for(const q of[[-29,-6,3,6],[-26,-3,2.4,5],[26,-6,2.6,6],[29,-2,2,4.4],[14,0,2,3.6]]){c.moveTo(q[0]-q[2],q[1]);c.lineTo(q[0],q[1]+q[3]);c.lineTo(q[0]+q[2],q[1])}fs(c,'#dff3ff',OUT,1);
    const ox=29,oy=-8;c.beginPath();c.moveTo(ox+4.2,oy-5.4);c.ellipse(ox,oy-5.4,4.2,5.4,0,0,TAU);c.moveTo(ox+3.8,oy-12);c.ellipse(ox,oy-12,3.8,3.3,0,0,TAU);tG_s(c,OUT,2.4);tG_f(c,'#fbfdff');
    c.beginPath();c.moveTo(ox-3.6,oy-8);c.quadraticCurveTo(ox-4.4,oy-3,ox-2,oy-1);c.moveTo(ox+3.6,oy-8);c.quadraticCurveTo(ox+4.4,oy-3,ox+2,oy-1);tG_s(c,'rgba(110,130,160,.7)',1.1);
    tG_dots(c,[[ox-1.6,oy-6,.5],[ox+1.2,oy-4.4,.5],[ox-.4,oy-2.6,.5],[ox+2,oy-7.4,.45]],'#5a6478');poly(c,[ox-.6,oy-11,ox+.6,oy-11,ox,oy-9.4]);tG_f(c,'#3a3040');
  });
    if(r2==='a')tK_spNova(c,D,1);
    /* the owl blinks */const ox=29,oy=-8;if(Math.sin(t*.8)>.95){c.beginPath();c.moveTo(ox-2.6,oy-12.4);c.lineTo(ox-.6,oy-12.4);c.moveTo(ox+.6,oy-12.4);c.lineTo(ox+2.6,oy-12.4);tG_s(c,OUT,.9)}
    else{tG_dots(c,[[ox-1.5,oy-12.4,1.2],[ox+1.5,oy-12.4,1.2]],'#f2c94c');tG_dots(c,[[ox-1.4,oy-12.4,.55],[ox+1.6,oy-12.4,.55]],'#1b1020')}
  }else{
    orb(true);
    if(r2==='b')tK_spWard(c,D,t,p,pw,LC);
  tw_still(c,'bones'+r1,c=>{
  /* frozen blood; a mound of the frozen dead under rime; the spine: vertebrae stacked to the skull, ribs off it like icicles turned upward */
  c.fillStyle=D?'rgba(40,58,66,.6)':'rgba(238,248,255,.88)';ell(c,0,-1,37,12);c.fill();
  if(D){tG_dots(c,[[-20,3,7,1.8],[18,4,6,1.5]],'rgba(110,14,20,.55)')}
    poly(c,[-31,1,-28,-10,-18,-18,-6,-21,8,-20,19,-16,28,-8,31,1]);fs(c,'#3c4a52',OUT,1.8);poly(c,[8,-20,19,-16,28,-8,31,1,8,1]);tG_f(c,'rgba(0,0,0,.25)');
    for(const q of[[-19,-8,.62],[-7,-12,.58],[14,-9,.6],[3,-3,.55],[24,-1,.5],[-26,-1,.5]])tG_skull(c,q[0],q[1],q[2],BONE2);
    tG_bars(c,[[-12,-3,-4,-6],[7,-15,15,-14],[19,-4,27,-6]],1.5,BONE);
    c.beginPath();c.moveTo(-28,-10);c.quadraticCurveTo(-16,-20,-6,-21);c.quadraticCurveTo(6,-22,19,-16);tG_s(c,`rgba(${LC},.55)`,1.6);
    if(r1==='b')tK_spikes(c,[[-26,-8,17,2.6,-.8],[-17,-15,14,2.2,-.45],[17,-14,15,2.4,.5],[27,-6,13,2.2,.9],[-6,-19,9,2,-.2]],[BONE,BONE2,OUT],1.2);
    tG_crystal(c,-24,-7,15,3.6,-.6,DICE,.5);tG_crystal(c,23,-6,13,3.2,.65,DICE,.5);tG_crystal(c,-10,-1,9,2.8,-.2,DICE,.5);
    /* the spine: vertebrae stacked to the skull, ribs off it like icicles turned upward */
    c.beginPath();for(const s of[-1,1])for(const r of[[-26,15,-44],[-34,13,-52],[-42,11,-58],[-50,9,-63]]){c.moveTo(s*3,r[0]);c.quadraticCurveTo(s*(r[1]+3),r[0]+1,s*r[1],r[2])}tG_s(c,OUT,4.4);tG_s(c,BONE2,2.6);
    c.beginPath();for(const s of[-1,1])for(const r of[[-26,15,-44],[-34,13,-52],[-42,11,-58]]){c.moveTo(s*(r[1]+1.4),r[0]-2);c.quadraticCurveTo(s*(r[1]+1.6),r[0]-8,s*(r[1]-.4),r[2]+2)}tG_s(c,`rgba(${LC},.7)`,1);
    c.beginPath();for(let i=0;i<8;i++){const y=-20-i*6,w=6.4-i*.35;c.moveTo(-w,y);c.lineTo(-w*.5,y-4);c.lineTo(w*.5,y-4);c.lineTo(w,y);c.lineTo(w*.5,y+1.4);c.lineTo(-w*.5,y+1.4);c.closePath()}fs(c,BONE,OUT,1.2);
    c.beginPath();for(let i=0;i<8;i++){const y=-20-i*6,w=6.4-i*.35;c.moveTo(-w-3,y-1);c.lineTo(-w,y-2.4);c.moveTo(w+3,y-1);c.lineTo(w,y-2.4)}tG_s(c,OUT,2.6);tG_s(c,BONE2,1.2);
    c.beginPath();for(let i=0;i<8;i++){const y=-20-i*6;c.moveTo(-3,y-.6);c.lineTo(3,y-.6)}tG_s(c,'rgba(60,50,40,.45)',1);
    c.beginPath();for(const q of[[-15,-43,1.6,5],[-13,-51,1.4,4],[15,-43,1.6,5],[11,-57,1.2,3.4],[-9,-62,1.1,3]]){c.moveTo(q[0]-q[2],q[1]);c.lineTo(q[0],q[1]+q[3]);c.lineTo(q[0]+q[2],q[1])}fs(c,'#c8f2ea',OUT,.9)
  });
    if(r2==='a')tK_spNova(c,D,1);
    glow(c,0,cy,12+fire*16+p*3+pw*14,LC,.45+.2*p+fire*.4+pw*.3);
  tw_still(c,'skull',c=>{
  /* the giant's skull, horned */
    c.beginPath();for(const s of[-1,1]){c.moveTo(s*7,-80);c.quadraticCurveTo(s*18,-80,s*17,-92);c.quadraticCurveTo(s*16,-97,s*12,-96)}tG_s(c,OUT,5);tG_s(c,BONE2,3);
    c.beginPath();for(const s of[-1,1]){c.moveTo(s*14,-83);c.quadraticCurveTo(s*17.6,-86,s*16.4,-91)}tG_s(c,'rgba(255,255,255,.4)',1);
    c.beginPath();c.moveTo(-8.5,-74);c.quadraticCurveTo(-10.5,-88,0,-88.5);c.quadraticCurveTo(10.5,-88,8.5,-74);c.lineTo(5,-71.5);c.lineTo(-5,-71.5);c.closePath();fs(c,'#cfc6ae',OUT,1.5);c.beginPath();c.moveTo(-7,-80);c.quadraticCurveTo(-7.6,-86.4,-2,-87.4);tG_s(c,'rgba(255,255,255,.5)',1.2);
    c.beginPath();c.ellipse(-3.6,-79,2.4,2.6,0,0,TAU);c.moveTo(6,-79);c.ellipse(3.6,-79,2.4,2.6,0,0,TAU);c.moveTo(0,-76);c.lineTo(-1.2,-73.6);c.lineTo(1.2,-73.6);c.closePath();tG_f(c,'#0e1418');
  });
    glow(c,0,-79,8+fire*5+pw*5,LC,.4+.2*p+pw*.3);
  tw_still(c,'teeth',c=>{
tG_dots(c,[[-3.6,-79,1],[3.6,-79,1]],'#d8fff4');
    c.beginPath();for(const x of[-3.6,-1.2,1.2,3.6]){c.moveTo(x-.9,-71.6);c.lineTo(x,-69.8);c.lineTo(x+.9,-71.6)}tG_f(c,BONE);
  });
    /* its jaw hanging open, opening wider as it breathes the bolt out */
    const jaw=2+Math.max(fire,pw*.8)*2.5+Math.sin(t*1.7)*.4;c.beginPath();c.moveTo(-6,-66-jaw*.2+jaw);c.quadraticCurveTo(0,-62+jaw,6,-66-jaw*.2+jaw);c.lineTo(5,-69+jaw*.6);c.lineTo(-5,-69+jaw*.6);c.closePath();fs(c,BONE2,OUT,1.3)
  }
  if(!D&&(fire>0||pw>0))glow(c,0,cy,14+Math.max(fire,pw*.8)*24,LC,Math.max(fire,pw*.6)*.8);
  c.beginPath();const k=4.2+fire*3+p*.8+pw*2.4;c.moveTo(0,cy-k*1.6);c.lineTo(k*.32,cy-k*.32);c.lineTo(k*1.6,cy);c.lineTo(k*.32,cy+k*.32);c.lineTo(0,cy+k*1.6);c.lineTo(-k*.32,cy+k*.32);c.lineTo(-k*1.6,cy);c.lineTo(-k*.32,cy-k*.32);c.closePath();tG_f(c,D?'#e8fff8':'#ffffff');
  ell(c,0,cy,2.2,2.2);tG_f(c,D?'#9ff5df':'#bfeaff');
  orb(false);
  /* a glint running up the great crystal; snow (grey ash) falling; a ring of frost when it fires */
  if(!D){const u=(t*.45)%1,gy=-18-u*58,gx=-5.6+u*4.2,a=Math.sin(u*Math.PI);c.beginPath();c.moveTo(gx,gy-3*a);c.lineTo(gx+.6,gy-.6);c.lineTo(gx+3*a,gy);c.lineTo(gx+.6,gy+.6);c.lineTo(gx,gy+3*a);c.lineTo(gx-.6,gy+.6);c.lineTo(gx-3*a,gy);c.lineTo(gx-.6,gy-.6);c.closePath();tG_f(c,'#fff')}
  c.beginPath();for(let i=0;i<7;i++){const u=(t*.18+i/7)%1,x=Math.sin(i*3.1+u*5)*(12+i*3)+(i%2?8:-8),y=-96+u*96,r=.9+(i%3)*.3;c.moveTo(x+r,y);c.ellipse(x,y,r,r,0,0,TAU)}tG_f(c,D?'rgba(170,170,180,.7)':'rgba(255,255,255,.95)');
  if(fire>0){const r=8+(1-fire)*30;c.strokeStyle=`rgba(${LC},${fire*.85})`;c.lineWidth=2.2;ell(c,0,cy,r,r*.4);c.stroke()}
  tK_spAfter(c,D,r1,r3,t,pw,cy,LC)}

/* ---------------- the spire's talents and Glacier wall ---------------- */
/* R2 a Wider nova: a ring of ice crystals round the base (icy bone spikes in the dark); the back half before the crag, the front half after */
function tK_spNova(c,D,front){tw_still(c,front?'novaF':'novaB',c=>{const L=[],S=[];for(let i=0;i<12;i++){const g=i*TAU/12+.13,s=Math.sin(g);if((s>0)!==!!front)continue;
    const x=Math.cos(g)*42,y=-1+s*13,l=(i%3?10:14)+s*2;L.push([x,y,l,i%3?2.6:3.4,Math.cos(g)*.45]);S.push([x,y+.6,5,1.8])}
  tK_spikes(c,L,D?[BONE,'#8fd6c6',OUT]:['#f4fcff','#8ec4ea',OUT],1.3);tG_dots(c,S,D?'#4a5a5e':'#f6fbff')})}
/* R2 b Rime armor: a ward rune turning behind the spire, glowing */
function tK_spWard(c,D,t,p,pw,LC){const y=-46,R=26,g0=t*.25;
  c.fillStyle=`rgba(${LC},${.14+.08*p+pw*.15})`;ell(c,0,y,R,R);c.fill();c.beginPath();c.moveTo(R,y);c.arc(0,y,R,0,TAU);c.moveTo(R-4.6,y);c.arc(0,y,R-4.6,0,TAU);
  for(let k=0;k<2;k++){for(let i=0;i<=3;i++){const g=g0+k*Math.PI/3+i*TAU/3,x=Math.cos(g)*(R-4.6),yy=y+Math.sin(g)*(R-4.6);if(i)c.lineTo(x,yy);else c.moveTo(x,yy)}}
  for(let i=0;i<6;i++){const g=g0+Math.PI/6+i*TAU/6,k=Math.cos(g),s=Math.sin(g),m=R-2.3;c.moveTo(k*m-s*1.6,y+s*m+k*1.6);c.lineTo(k*(m+1.4),y+s*(m+1.4));c.lineTo(k*m+s*1.6,y+s*m-k*1.6)}
  tG_s(c,D?`rgba(${LC},${.5+.2*p+pw*.3})`:`rgba(60,140,220,${.45+.2*p+pw*.3})`,4.4);tG_s(c,D?`rgba(210,255,240,${.8+.2*pw})`:`rgba(245,253,255,${.85+.15*pw})`,1.6)}
/* R3 b Ice shards: great shards orbiting (frozen blood shards in the dark), behind or in front */
function tK_spShards(c,D,t,fire,pw,back,cy){const P=[];for(let i=0;i<6;i++){const g=t*.9+i*TAU/6,s=Math.sin(g);if((s<0)!==back)continue;const r=29+fire*8+pw*10,k=5.4+s*1.1;P.push([Math.cos(g)*r,cy+8+s*8,k,Math.cos(g)*.25])}
  if(!P.length)return;const pt=(q,a,b)=>{const ca=Math.cos(q[3]),sa=Math.sin(q[3]);return[q[0]+a*ca-b*sa,q[1]+a*sa+b*ca]};
  c.beginPath();for(const q of P){const k=q[2],A=pt(q,0,-k*2.4),B=pt(q,-k*.8,0),C=pt(q,0,k*1.3),M=pt(q,0,0);c.moveTo(A[0],A[1]);c.lineTo(B[0],B[1]);c.lineTo(C[0],C[1]);c.lineTo(M[0],M[1]);c.closePath()}tG_f(c,D?'#ffd6d6':'#f4fcff');
  c.beginPath();for(const q of P){const k=q[2],A=pt(q,0,-k*2.4),B=pt(q,k*.8,0),C=pt(q,0,k*1.3),M=pt(q,0,0);c.moveTo(A[0],A[1]);c.lineTo(B[0],B[1]);c.lineTo(C[0],C[1]);c.lineTo(M[0],M[1]);c.closePath()}tG_f(c,D?'#b8303e':'#7fb8e6');
  c.beginPath();for(const q of P){const k=q[2],A=pt(q,0,-k*2.4),B=pt(q,k*.8,0),C=pt(q,0,k*1.3),E=pt(q,-k*.8,0);c.moveTo(A[0],A[1]);c.lineTo(B[0],B[1]);c.lineTo(C[0],C[1]);c.lineTo(E[0],E[1]);c.closePath()}c.lineJoin='round';tG_s(c,OUT,1.2)}
/* the after part: R1 a the frost mist, R3 a the snow cloud and its snow, and the power */
function tK_spAfter(c,D,r1,r3,t,pw,cy,LC){
  if(r1==='a'){c.beginPath();for(let i=0;i<3;i++){const x=Math.sin(t*.35+i*2.1)*16+(i-1)*12,y=-5-i*3,w=18-i*3;c.moveTo(x+w,y);c.ellipse(x,y,w,3.6,0,0,TAU)}tG_f(c,D?'rgba(110,235,200,.18)':'rgba(215,240,255,.32)')}
  if(r3==='a'){
    /* snow falling hard from it (ash and bone dust in the dark), a flicker of cold lightning in the dark one */
    c.beginPath();for(let i=0;i<14;i++){const u=(t*.42+i/14)%1,x=-26+((i*37)%52)+u*8+Math.sin(t*2+i)*2,y=-104+u*100,r=.9+(i%3)*.35;c.moveTo(x+r,y);c.ellipse(x,y,r,r,0,0,TAU)}tG_f(c,D?'rgba(190,190,200,.8)':'#ffffff');
    if(D&&Math.sin(t*2.3)>.9){c.beginPath();c.moveTo(-4,-104);c.lineTo(-8,-94);c.lineTo(-3,-92);c.lineTo(-7,-82);tG_s(c,'rgba(170,255,230,.9)',1.4)}
    tw_still(c,'cloud',c=>{tG_blobs(c,[[-20,-112,10,7],[-7,-119,12.5,9],[8,-118,11.5,8.4],[21,-111,9.5,6.8],[0,-108,19,6.4]],D?'#4a4652':'#f2f7fc',2.6);
      tG_dots(c,[[-14,-106,9,2.6],[6,-105.6,12,2.6],[20,-107.6,6,2]],D?'#2e2a34':'#c9daee');tG_dots(c,[[-9,-123,5,2.4],[7,-122.4,4.6,2.2],[-21,-116,3.4,1.8]],D?'#5e5a68':'#ffffff');
      if(D){tG_dots(c,[[-6,-114,1,1.2],[-2,-114,1,1.2]],'#8fffe0')}})}
  if(pw>0){/* Glacier wall: the spire flashes, frost bursts out over the ground, ice spikes break up round it, a great snowflake at its heart */
    const u=(t*1.4)%1,u2=(t*1.4+.5)%1;c.beginPath();c.ellipse(0,0,10+u*48,(10+u*48)*.32,0,0,TAU);c.moveTo(10+u2*48,0);c.ellipse(0,0,10+u2*48,(10+u2*48)*.32,0,0,TAU);
    c.moveTo(14+u*30,cy);c.ellipse(0,cy,14+u*30,(14+u*30)*.9,0,0,TAU);tG_s(c,`rgba(${LC},${pw*.75})`,2.2);
    const L=[];for(let i=0;i<9;i++){const g=i*TAU/9+.35,s=Math.sin(g);if(s<-.2)continue;L.push([Math.cos(g)*31,s*10,(12+(i%2)*8)*pw,3.2*pw+.4,Math.cos(g)*.5])}
    tK_spikes(c,L,D?['#d8fff4','#5fc4b0',OUT]:['#ffffff','#9ad0f2',OUT],1.2);
    c.beginPath();for(let i=0;i<6;i++){const g=i*TAU/6+t*.4,k=Math.cos(g),s=Math.sin(g),R=10+pw*6;c.moveTo(0,cy);c.lineTo(k*R,cy+s*R);const m=R*.6;c.moveTo(k*m,cy+s*m);c.lineTo(k*m+Math.cos(g+.7)*4,cy+s*m+Math.sin(g+.7)*4);c.moveTo(k*m,cy+s*m);c.lineTo(k*m+Math.cos(g-.7)*4,cy+s*m+Math.sin(g-.7)*4)}
    tG_s(c,`rgba(255,255,255,${pw})`,1.5)}}
/* ---------------- the Sellsword palisade / the Bone palisade ---------------- */
/* still (tw_still): bank, banner pole, men, shields, stakes, log, keg, hourglass; live: flag, spears, running sand */
function tG_stake(c,st,D){const t=st.t,jab=clamp(st.fire||0,0,1);
  c.lineJoin='round';c.lineCap='round';
  const men=[[-19.5,-42,0],[-6.5,-43.5,1.3],[6.5,-43,2.1],[19.5,-41.6,3.4]],B=m=>0,hx=-30,hy=-12;
  tw_still(c,'ground',c=>{
  /* the bank of earth it is dug into (soaked with blood in the dark) */
  ell(c,0,-2,33,8.4);fs(c,D?'#3a2c2a':'#8a6a46',OUT,1.6);c.beginPath();c.ellipse(-3,-5,25,3,0,0,TAU);tG_f(c,D?'rgba(120,10,14,.55)':'rgba(255,230,180,.22)');
  tG_dots(c,[[-25,1.4,2.4,1.6],[22,2.4,2,1.4],[10,4.4,1.6,1.1]],D?BONE2:'#a99a86');
  /* the company's banner: a gold coin on red (a flayed skin on a bone cross, a skull over it, in the dark) */
  tG_bars(c,[[28,-8,28,-68]],2,D?BONE2:'#7c5228');
  if(!D){ell(c,28,-69,1.8,1.8);fs(c,'#e2b84d',OUT,1)}
  if(D){tG_bars(c,[[21,-64,35,-64]],1.6,BONE2);c.beginPath();c.moveTo(22,-64);c.lineTo(34,-64);c.lineTo(33,-51);c.lineTo(30,-53);c.lineTo(28,-48);c.lineTo(26,-53);c.lineTo(23,-50);c.closePath();fs(c,'#9a7a68',OUT,1.3);
    c.beginPath();c.ellipse(28,-58,2,1.8,0,0,TAU);for(let i=0;i<4;i++){const g=-2.4+i*.55;c.moveTo(28+Math.cos(g)*1.8,-58+Math.sin(g)*1.6);c.lineTo(28+Math.cos(g)*4,-58+Math.sin(g)*3.6)}tG_f(c,'#7a0e12');tG_s(c,'#7a0e12',1.1);tG_skull(c,28,-71,.52,BONE)}
  });
  /* the company's flag stirring */
  if(!D){const fw=i=>Math.sin(t*4.4-i*.9)*2*i/5;c.beginPath();c.moveTo(28,-67);for(let i=1;i<=5;i++)c.lineTo(28+i*3.6,-67+fw(i));c.lineTo(42,-60+fw(5));c.lineTo(46,-53+fw(5));for(let i=5;i>=1;i--)c.lineTo(28+i*3.6,-53+fw(i));c.lineTo(28,-53);c.closePath();fs(c,'#b7362c',OUT,1.4);
    c.beginPath();c.moveTo(28,-56.6);for(let i=1;i<=5;i++)c.lineTo(28+i*3.6,-56.6+fw(i));c.lineTo(46,-53+fw(5));for(let i=5;i>=1;i--)c.lineTo(28+i*3.6,-54.6+fw(i));c.closePath();tG_f(c,'#f2d16b');
    ell(c,35,-61.6+fw(2),3.2,3.2);fs(c,'#f2d16b',OUT,1.1);ell(c,35,-61.6+fw(2),1.3,1.3);tG_f(c,'#c99a32');}
  /* the sellswords' spears, leaning out; they jab when it strikes (bone spears, rags tied on, in the dark) */
    const sp=men.map(m=>{const a=m[0]*.014,d=jab*9*(.7+.3*Math.sin(m[2]*3)),ux=Math.sin(a),uy=-Math.cos(a),x0=m[0]+5+ux*d,y0=-26+uy*d;return[x0,y0,ux,uy]});
  c.beginPath();for(const s of sp){c.moveTo(s[0],s[1]);c.lineTo(s[0]+s[2]*36,s[1]+s[3]*36)}tG_s(c,OUT,3.6);tG_s(c,D?BONE2:'#8c5c30',1.8);
  c.beginPath();for(const s of sp){const x=s[0]+s[2]*36,y=s[1]+s[3]*36,nx=-s[3],ny=s[2];c.moveTo(x+nx*2.5,y+ny*2.5);c.lineTo(x+s[2]*11,y+s[3]*11);c.lineTo(x-nx*2.5,y-ny*2.5);if(D){c.lineTo(x-nx*1.2+s[2]*3,y-ny*1.2+s[3]*3)}c.closePath()}fs(c,D?BONE:'#e4e9f0',OUT,1.2);
  c.beginPath();for(const s of[sp[0],sp[2]]){const x=s[0]+s[2]*33,y=s[1]+s[3]*33,w=Math.sin(t*5+s[0])*1.4;c.moveTo(x,y);c.lineTo(x+7,y+1.6+w);c.lineTo(x+1.2,y+3.4);c.lineTo(x+7,y+5.2+w);c.lineTo(x,y+6);c.closePath()}fs(c,D?RAG2:'#f2d16b',OUT,1);
  if(jab>.4){c.beginPath();for(const s of sp){const x=s[0]+s[2]*48,y=s[1]+s[3]*48;c.moveTo(x-3,y);c.lineTo(x+3,y);c.moveTo(x,y-3);c.lineTo(x,y+3)}tG_s(c,`rgba(255,255,255,${jab})`,1.2)}
  tw_still(c,'wall',c=>{
  /* the men: four heads over the stakes in kettle hats (ghouls in rusted helms, red points for eyes, in the dark) */
  c.beginPath();for(const m of men){const b=B(m);c.moveTo(m[0]-7,m[1]+14);c.quadraticCurveTo(m[0]-7.4,m[1]+4+b,m[0],m[1]+4+b);c.quadraticCurveTo(m[0]+7.4,m[1]+4+b,m[0]+7,m[1]+14);c.closePath()}fs(c,D?RAG:'#5f6b85',OUT,1.4);
  c.beginPath();for(const m of men){const b=B(m);c.moveTo(m[0]+4.5,m[1]+b);c.ellipse(m[0],m[1]+b,4.5,4.7,0,0,TAU)}fs(c,D?ROT:'#f0c9a0',OUT,1.3);
  c.beginPath();for(const m of men){const b=B(m);c.moveTo(m[0]-7.6,m[1]-2.2+b);c.quadraticCurveTo(m[0],m[1]-.2+b,m[0]+7.6,m[1]-2.2+b);c.lineTo(m[0]+6.6,m[1]-3.9+b);c.lineTo(m[0]+4.5,m[1]-3.7+b);c.quadraticCurveTo(m[0]+4.5,m[1]-9.6+b,m[0],m[1]-9.8+b);c.quadraticCurveTo(m[0]-4.5,m[1]-9.6+b,m[0]-4.5,m[1]-3.7+b);c.lineTo(m[0]-6.6,m[1]-3.9+b);c.closePath()}fs(c,D?'#5a4a44':'#a9b1bd',OUT,1.3);
  c.beginPath();for(const m of men){const b=B(m);c.moveTo(m[0]-2.6,m[1]-8.2+b);c.quadraticCurveTo(m[0]-3.8,m[1]-5.2+b,m[0]-3.3,m[1]-3.6+b)}tG_s(c,D?'rgba(255,140,90,.3)':'rgba(255,255,255,.75)',1.2);
  if(!D){c.beginPath();for(const m of men){const b=B(m),lk=0;c.moveTo(m[0]-1.6+lk+.8,m[1]+.4+b);c.ellipse(m[0]-1.6+lk,m[1]+.4+b,.8,1,0,0,TAU);c.moveTo(m[0]+1.8+lk+.8,m[1]+.4+b);c.ellipse(m[0]+1.8+lk,m[1]+.4+b,.8,1,0,0,TAU)}tG_f(c,'#1b1020');
    c.beginPath();c.moveTo(men[1][0]-2.6,men[1][1]+3.4+B(men[1]));c.quadraticCurveTo(men[1][0],men[1][1]+5.6+B(men[1]),men[1][0]+2.6,men[1][1]+3.4+B(men[1]));c.moveTo(men[3][0]-2.4,men[3][1]+2.8+B(men[3]));c.lineTo(men[3][0]+2.4,men[3][1]+2.8+B(men[3]));tG_s(c,'#6a3a2a',1.2);
    c.beginPath();c.moveTo(men[0][0]-3.4,men[0][1]+2+B(men[0]));c.quadraticCurveTo(men[0][0],men[0][1]+6.6+B(men[0]),men[0][0]+3.4,men[0][1]+2+B(men[0]));c.quadraticCurveTo(men[0][0],men[0][1]+4+B(men[0]),men[0][0]-3.4,men[0][1]+2+B(men[0]));tG_f(c,'#8a5a32')}
  else{c.beginPath();for(const m of men){const b=B(m);c.moveTo(m[0]-1.8+1.2,m[1]+.4+b);c.ellipse(m[0]-1.8,m[1]+.4+b,1.2,1.4,0,0,TAU);c.moveTo(m[0]+1.8+1.2,m[1]+.4+b);c.ellipse(m[0]+1.8,m[1]+.4+b,1.2,1.4,0,0,TAU)}tG_f(c,'#120608');tG_dots(c,men.map(m=>[m[0]+1.8,m[1]+.4+B(m),.55]),'#ff3b2f');zeye(c,men[1][0]+1.8,men[1][1]+.4+B(men[1]),.7);
    c.beginPath();for(const m of men){c.moveTo(m[0]-2.6,m[1]+3.4+B(m));c.lineTo(m[0]+2.6,m[1]+3.4+B(m))}tG_s(c,BONE,1.2)}
  /* their shields, a wall of them over the stakes (rusted iron with a bloody hand, in the dark) */
  c.beginPath();for(const m of men){const y=-31+B(m)*.6;c.moveTo(m[0]+6.6,y);c.ellipse(m[0],y,6.6,6.8,0,0,TAU)}fs(c,D?'#4a4250':'#c8443a',OUT,1.6);
  if(!D){c.beginPath();for(const m of men){const y=-31+B(m)*.6;c.moveTo(m[0],y);c.lineTo(m[0],y-6.8);c.arc(m[0],y,6.8,-Math.PI/2,0);c.closePath();c.moveTo(m[0],y);c.lineTo(m[0],y+6.8);c.arc(m[0],y,6.8,Math.PI/2,Math.PI);c.closePath()}tG_f(c,'#f2d16b')}
  else{c.beginPath();for(const m of[men[0],men[2]]){const x=m[0],y=-31+B(m)*.6;c.moveTo(x+2.2,y);c.ellipse(x,y,2.2,2,0,0,TAU);for(let i=0;i<4;i++){const g=-2.5+i*.6;c.moveTo(x+Math.cos(g)*2,y+Math.sin(g)*1.8);c.lineTo(x+Math.cos(g)*4.6,y+Math.sin(g)*4.2)}}tG_f(c,'#7a0e12');tG_s(c,'#7a0e12',1.2);
    tG_dots(c,[[men[1][0]-3,-29,1.4,1],[men[3][0]+2,-33,1.2,.9],[men[3][0]-2,-28,1.6,1.1]],'#7a4a2a')}
  c.beginPath();for(const m of men){const y=-31+B(m)*.6;c.moveTo(m[0]+1.9,y);c.ellipse(m[0],y,1.9,1.9,0,0,TAU)}fs(c,D?'#2a2228':'#c5ccd8',OUT,1);
  c.beginPath();for(const m of men){const y=-31+B(m)*.6;c.moveTo(m[0]-5.2,y-3.4);c.quadraticCurveTo(m[0]-3,y-6,m[0]+.6,y-6.2)}tG_s(c,'rgba(255,255,255,.4)',1.2);
  /* the stakes: crossed through a log in X's, the points out (long bones and ribs, a head on two, in the dark) */
  const X=[];for(const x of[-17,0,17])X.push([x-9,1,x+8,-26],[x+9,1,x-8,-26]);
  c.beginPath();for(const q of X){c.moveTo(q[0],q[1]);c.lineTo(q[2],q[3])}tG_s(c,OUT,7);tG_s(c,D?BONE2:'#9a6a38',4.6);
  c.beginPath();for(const q of X){c.moveTo(q[0]+1,q[1]-1);c.lineTo(lerp(q[0],q[2],.9)+1,lerp(q[1],q[3],.9))}tG_s(c,D?'rgba(255,255,255,.25)':'rgba(60,30,10,.32)',1.4);
  c.beginPath();for(const q of X){const dx=q[2]-q[0],dy=q[3]-q[1],l=Math.hypot(dx,dy),ux=dx/l,uy=dy/l,nx=-uy,ny=ux;c.moveTo(q[2]+nx*2.4,q[3]+ny*2.4);c.lineTo(q[2]+ux*8,q[3]+uy*8);c.lineTo(q[2]-nx*2.4,q[3]-ny*2.4);c.closePath()}fs(c,D?BONE:'#e3cf9f',OUT,1.3);
  if(D){tG_dots(c,X.map(q=>[q[0],q[1]-.6,2.8,1.8]),BONE);for(const k of[1,4]){const q=X[k],dx=q[2]-q[0],dy=q[3]-q[1],l=Math.hypot(dx,dy);tG_skull(c,q[2]-dx/l*3,q[3]-dy/l*3+1,.66,k===1?ROT3:BONE2)}drip(c,X[1][2]+1,-22,5,1.3);drip(c,X[4][2]-1,-22,4,1.2)}
  /* the log they go through, lashed at every cross (a black beam bound with chains in the dark) */
  rr(c,-31,-15.4,62,6.4,3);fs(c,D?'#2b1c12':'#7c5228',OUT,1.6);line(c,-29,-13.6,29,-13.6,D?'rgba(255,255,255,.12)':'rgba(255,220,170,.35)',1.1);
  c.beginPath();c.ellipse(-31,-12.2,2.4,3.2,0,0,TAU);tG_f(c,D?'#4a3a2e':'#d1a46a');c.beginPath();c.ellipse(-31,-12.2,1,1.5,0,0,TAU);tG_s(c,D?'#2b1c12':'#8c5c30',.9);
  if(!D){c.beginPath();for(const x of[-17,0,17]){c.moveTo(x-2.6,-15.6);c.lineTo(x+1.4,-9);c.moveTo(x+.2,-15.8);c.lineTo(x+3.6,-9.2)}tG_s(c,'#d9c48a',1.3)}
  else{c.beginPath();c.moveTo(-30,-12);c.quadraticCurveTo(0,-7,30,-12);tG_s(c,OUT,3.2);c.setLineDash([2.4,1.4]);tG_s(c,'#7d7680',1.8);c.setLineDash([])}
  /* an hourglass on a keg in front: the sellswords are paid by the hour (bone and blood in the dark) */
  rr(c,-35,-12,10,12,3.4);fs(c,D?'#2b1c12':'#8c5c30',OUT,1.4);c.beginPath();c.moveTo(-35,-8.6);c.lineTo(-25,-8.6);c.moveTo(-35,-3.2);c.lineTo(-25,-3.2);tG_s(c,D?'#5a5260':'#3f3b47',1.4);
    c.beginPath();c.moveTo(hx-3.2,hy-1);c.quadraticCurveTo(hx-3.2,hy-4.5,hx,hy-6.5);c.quadraticCurveTo(hx+3.2,hy-8.5,hx+3.2,hy-12);c.lineTo(hx-3.2,hy-12);c.quadraticCurveTo(hx-3.2,hy-8.5,hx,hy-6.5);c.quadraticCurveTo(hx+3.2,hy-4.5,hx+3.2,hy-1);c.closePath();tG_f(c,'rgba(230,245,255,.6)');
  });
  /* the sand running down */
  const u=(t*.04)%1;
  c.beginPath();c.moveTo(hx-2.6*(1-u)-.4,hy-8+u*1.4-2.6*(1-u));c.lineTo(hx+2.6*(1-u)+.4,hy-8+u*1.4-2.6*(1-u));c.lineTo(hx,hy-6.6);c.closePath();c.moveTo(hx-2.8,hy-1);c.lineTo(hx+2.8,hy-1);c.lineTo(hx+.6,hy-1-3.4*u-.6);c.lineTo(hx-.6,hy-1-3.4*u-.6);c.closePath();c.moveTo(hx-.3,hy-6.6);c.lineTo(hx+.3,hy-6.6);c.lineTo(hx+.3,hy-1.4);c.lineTo(hx-.3,hy-1.4);c.closePath();tG_f(c,D?'#c81e24':'#e2b84d');
  tw_still(c,'frame',c=>{
  c.beginPath();c.moveTo(hx-3.2,hy-1);c.quadraticCurveTo(hx-3.2,hy-4.5,hx,hy-6.5);c.quadraticCurveTo(hx+3.2,hy-8.5,hx+3.2,hy-12);c.moveTo(hx+3.2,hy-1);c.quadraticCurveTo(hx+3.2,hy-4.5,hx,hy-6.5);c.quadraticCurveTo(hx-3.2,hy-8.5,hx-3.2,hy-12);tG_s(c,OUT,1);
  tG_bars(c,[[hx-4.6,hy-.6,hx+4.6,hy-.6],[hx-4.6,hy-12.4,hx+4.6,hy-12.4]],1.6,D?BONE2:'#6b4a2a');tG_bars(c,[[hx-4,hy-1,hx-4,hy-12],[hx+4,hy-1,hx+4,hy-12]],.8,D?BONE2:'#6b4a2a')
  });
}

/* ---------------- the Rime spire's Glacier wall / its wall of frozen bones ---------------- */
/* a wall of ice blocks across the road, about 70 wide and 46 high, seen from the front and a little above. st.q.hpf = its health: cracks at 3/4,
   loses top blocks at 1/2 and 1/4. st.fire flashes it white, chips flying; glints follow st.t. Still parts: the wall for each stage. */
function tK_wallBlocks(stage){const B=[[-35,0,-17,-14],[-17,0,1,-14],[1,0,19,-14],[19,0,35,-14],
  [-35,-14,-26,-27],[-26,-14,-8,-27],[-8,-14,10,-27],[10,-14,28,-27],[28,-14,35,-27],
  [-33,-27,-15,-40],[-15,-27,3,-43],[3,-27,21,-39],[21,-27,33,-42]];
  const gone=stage>=3?[8,9,12,11]:stage>=2?[12]:[];return B.filter((b,i)=>gone.indexOf(i)<0)}
function tK_rq(c,p,r){const n=p.length/2,X=i=>p[(i%n)*2],Y=i=>p[(i%n)*2+1];c.moveTo((X(0)+X(1))/2,(Y(0)+Y(1))/2);for(let i=1;i<=n;i++)c.arcTo(X(i),Y(i),X(i+1),Y(i+1),r);c.closePath()}
function tK_wall(c,D,stage){const B=tK_wallBlocks(stage),FR=D?['#e4f0f2','#c8dde2','#a9c6cf']:['#eaf8ff','#c4e6f8','#9ccbea'],TOP=D?'#f4fbfb':'#fafdff',SIDE=D?'#7f9ea8':'#7fb0d6';
  /* its own shadow, frost round its foot */
  c.fillStyle=D?'rgba(0,0,0,.3)':'rgba(40,70,100,.22)';ell(c,3,1,44,10);c.fill();
  c.fillStyle=D?'rgba(150,40,50,.35)':'rgba(235,248,255,.8)';ell(c,2,2,42,7);c.fill();
  const q=b=>{const k=(b[0]*7+b[1]*3)%5,a=k*.25-.5;return[b[0]+.5,b[1]-.3,b[2]-.5,b[1]-.3+a*.4,b[2]-.6+a,b[3]+.5,b[0]+.6,b[3]+.5-a*.3]};
  /* the right end faces and the tops */
  const ends=B.filter(b=>!B.some(o=>o[1]===b[1]&&o[0]===b[2]));
  c.beginPath();for(const b of ends){c.moveTo(b[2]-.5,b[1]-.3);c.lineTo(b[2]+4,b[1]-5);c.lineTo(b[2]+4,b[3]-5);c.lineTo(b[2]-.6,b[3]+.5);c.closePath()}tG_f(c,SIDE);
  const cov=(x,y)=>B.some(o=>o[1]===y&&o[0]<=x&&o[2]>=x),tops=B.filter(b=>{for(let x=b[0]+2;x<=b[2]-2;x+=2)if(!cov(x,b[3]))return true;return false});
  c.beginPath();for(const b of tops){c.moveTo(b[0]+.6,b[3]+.5);c.lineTo(b[2]-.6,b[3]+.5);c.lineTo(b[2]+3.4,b[3]-4.5);c.lineTo(b[0]+4.6,b[3]-4.5);c.closePath()}tG_f(c,TOP);
  /* the front faces in three shades */
  const g=c.createLinearGradient(0,-46,0,0);g.addColorStop(0,D?'#f4fafa':'#f6fdff');g.addColorStop(.45,D?'#d6e6ea':'#c6e8fa');g.addColorStop(1,D?'#a8c4cc':'#86bce6');
  c.beginPath();for(const b of B)tK_rq(c,q(b),2.4);c.fillStyle=g;c.fill();
  c.beginPath();B.forEach((b,i)=>{if(i%3)return;tK_rq(c,q(b),2.4)});tG_f(c,D?'rgba(255,200,205,.22)':'rgba(90,150,210,.2)');
  c.beginPath();for(const b of B){const w=b[2]-b[0],h=b[1]-b[3];c.moveTo(b[0]+w*.18,b[1]-1);c.lineTo(b[0]+w*.42,b[1]-1);c.lineTo(b[0]+w*.7,b[3]+1.5);c.lineTo(b[0]+w*.52,b[3]+1.5);c.closePath()}tG_f(c,'rgba(255,255,255,.38)');
  /* what is frozen inside (bones and blood in the dark), the light inside the ice */
  if(D){c.beginPath();for(const r of[[-30,-8,-21,-5],[-12,-20,-2,-23],[13,-6,24,-9],[5,-33,13,-31]]){c.moveTo(r[0],r[1]);c.lineTo(r[2],r[3])}tG_s(c,'rgba(200,190,170,.9)',2.2);
    c.globalAlpha=.75;tG_skull(c,-22,-21,.7,BONE2);tG_skull(c,22,-21,.6,BONE2);tG_skull(c,-8,-6,.55,BONE2);c.globalAlpha=1;
    tG_dots(c,[[-26,-31,5,2.6],[9,-9,6,2.4],[28,-6,3.6,2],[-3,-35,4,2]],'rgba(170,20,30,.42)')}
  else{c.beginPath();for(const r of[[-30,-4,-24,-11],[-12,-5,-6,-12],[6,-3,13,-11],[24,-4,29,-10],[-22,-17,-16,-24],[-2,-17,4,-25],[16,-17,22,-24],[-27,-30,-21,-37],[-9,-30,-3,-39],[9,-30,14,-36]]){c.moveTo(r[0],r[1]);c.lineTo(r[2],r[3])}tG_s(c,'rgba(255,255,255,.75)',1.3)}
  /* the outline of every block, the lit edges */
  c.beginPath();for(const b of B)tK_rq(c,q(b),2.4);for(const b of ends){c.moveTo(b[2]-.5,b[1]-.3);c.lineTo(b[2]+4,b[1]-5);c.lineTo(b[2]+4,b[3]-5);c.lineTo(b[2]-.6,b[3]+.5)}
  for(const b of tops){c.moveTo(b[0]+.6,b[3]+.5);c.lineTo(b[0]+4.6,b[3]-4.5);c.lineTo(b[2]+3.4,b[3]-4.5);c.lineTo(b[2]-.6,b[3]+.5)}c.lineJoin='round';tG_s(c,OUT,1.6);
  c.beginPath();for(const b of B){c.moveTo(b[0]+1.6,b[3]+2);c.lineTo(b[2]-1.8,b[3]+2)}tG_s(c,'rgba(255,255,255,.85)',1.1);
  /* snow heaped on the tops (bloody frost in the dark); icicles off the top row; snowdrifts at its foot */
  tG_dots(c,tops.map(b=>[(b[0]+b[2])/2+2,b[3]-3,(b[2]-b[0])*.36,1.8]),D?'#e8dada':'#ffffff');
  c.beginPath();for(const b of tops){for(let x=b[0]+3;x<b[2]-2;x+=4.6){const l=2.4+((x*13)%7)*.5;c.moveTo(x-1.1,b[3]+.6);c.lineTo(x,b[3]+.6+l);c.lineTo(x+1.1,b[3]+.6)}}fs(c,D?'#d8b8bc':'#e6f6ff',OUT,.9);
  tG_blobs(c,[[-30,0,8,3.4],[-8,1.4,7,2.8],[16,1.2,8,3],[34,0,6,2.6]],D?'#5a4a52':'#f6fbff',2);
  if(D){tG_bars(c,[[-25,-40,-30,-49],[-21,-40,-20,-50],[14,-39,17,-48]],1.6,BONE);drip(c,-16,-14,4,1.2);drip(c,11,-27,5,1.3);drip(c,27,-14,3,1.1)}
  /* the damage: cracks, then broken blocks, ice fallen at its foot */
  if(stage>=1){c.beginPath();const C=[[[-12,-14],[-9,-8],[-11,-3],[-7,0]],[[14,-27],[12,-21],[15,-17]]];
    if(stage>=2)C.push([[-30,-27],[-26,-21],[-29,-16]],[[4,-14],[7,-8],[5,-2]],[[24,-14],[22,-8],[26,-4]]);if(stage>=3)C.push([[-20,0],[-18,-6],[-22,-11]],[[30,0],[27,-6]],[[-2,-27],[-5,-22],[-1,-18]]);
    for(const L of C){c.moveTo(L[0][0],L[0][1]);for(let i=1;i<L.length;i++)c.lineTo(L[i][0],L[i][1])}tG_s(c,D?'#5a1a24':'#2f5f94',1.3);c.save();c.translate(.8,-.4);tG_s(c,'rgba(255,255,255,.8)',.7);c.restore()}
  if(stage>=2){c.beginPath();for(const r of stage>=3?[[24,6,4],[33,4,3],[-24,7,3.6],[-14,8,2.6],[8,8,3]]:[[27,6,3.6],[34,4,2.6]]){c.moveTo(r[0]-r[2],r[1]);c.lineTo(r[0]-r[2]*.4,r[1]-r[2]);c.lineTo(r[0]+r[2],r[1]-r[2]*.6);c.lineTo(r[0]+r[2]*.8,r[1]+.6);c.closePath()}fs(c,D?'#c8dde2':'#c4e6f8',OUT,1.1)}}
function tK_icewall(c,st,D){const t=st.t||0,fire=clamp(st.fire||0,0,1),hp=clamp(st.q&&st.q.hpf!=null?+st.q.hpf:1,0,1),stage=hp>.75?0:hp>.5?1:hp>.25?2:3;
  c.lineJoin='round';c.lineCap='round';
  tw_still(c,'wall'+stage,c=>tK_wall(c,D,stage));
  /* glints running over the ice */
  c.beginPath();for(let i=0;i<2;i++){const u=(t*.35+i*.5)%1,P=tK_wallBlocks(stage),b=P[(i*5+Math.floor(t*.35+i*.5)*3)%P.length],x=lerp(b[0]+2,b[2]-2,u),y=b[3]+2,a=Math.sin(u*Math.PI)*3.2;
    c.moveTo(x,y-a);c.lineTo(x+.5,y-.5);c.lineTo(x+a,y);c.lineTo(x+.5,y+.5);c.lineTo(x,y+a);c.lineTo(x-.5,y+.5);c.lineTo(x-a,y);c.lineTo(x-.5,y-.5);c.closePath()}tG_f(c,D?'#ffe8e8':'#ffffff');
  if(D){c.beginPath();for(let i=0;i<3;i++){const u=(t*.3+i/3)%1;c.moveTo(-26+i*24+1.2,-8+u*3);c.ellipse(-26+i*24,-8+u*3,1.2,1.2,0,0,TAU)}tG_f(c,'rgba(255,60,60,.5)')}
  if(fire>0){/* struck: it flashes, chips fly */
    c.save();c.globalCompositeOperation='lighter';c.fillStyle=D?`rgba(255,200,200,${fire*.45})`:`rgba(220,245,255,${fire*.55})`;c.beginPath();for(const b of tK_wallBlocks(stage)){c.rect(b[0],b[3],b[2]-b[0],b[1]-b[3])}c.fill();c.restore();
    const v=.12+.88*(1-fire);c.beginPath();for(let i=0;i<7;i++){const g=-Math.PI/2+(i-3)*.42,sp=16+((i*7)%5)*5,x=((i*13)%9-4)*2.4+Math.cos(g)*sp*v*1.4,y=-36+((i*7)%5)*2+Math.sin(g)*sp*v+v*v*34,k=1.6+(i%3)*.5;c.moveTo(x,y-k);c.lineTo(x+k,y);c.lineTo(x,y+k*.8);c.lineTo(x-k*.8,y);c.closePath()}fs(c,D?'#e8c8cc':'#eaf8ff',OUT,1)}}
TOWER_ART.obelisk=function(c,l,st){c.save();tG_obelisk(c,st,false);c.restore()};DTOWER_ART.obelisk=function(c,l,st){c.save();tG_obelisk(c,st,true);c.restore()};
TOWER_ART.hide=function(c,l,st){c.save();tG_hide(c,st,false);c.restore()};DTOWER_ART.hide=function(c,l,st){c.save();tG_hide(c,st,true);c.restore()};
TOWER_ART.lantern=function(c,l,st){c.save();tG_lantern(c,st,false);c.restore()};DTOWER_ART.lantern=function(c,l,st){c.save();tG_lantern(c,st,true);c.restore()};
TOWER_ART.font=function(c,l,st){c.save();tG_font(c,st,false);c.restore()};DTOWER_ART.font=function(c,l,st){c.save();tG_font(c,st,true);c.restore()};
TOWER_ART.spire=function(c,l,st){c.save();tG_spire(c,st,false);c.restore()};DTOWER_ART.spire=function(c,l,st){c.save();tG_spire(c,st,true);c.restore()};
TOWER_ART.stake=function(c,l,st){c.save();tG_stake(c,st,false);c.restore()};DTOWER_ART.stake=function(c,l,st){c.save();tG_stake(c,st,true);c.restore()};
TOWER_ART.icewall=function(c,l,st){c.save();tK_icewall(c,st,false);c.restore()};DTOWER_ART.icewall=function(c,l,st){c.save();tK_icewall(c,st,true);c.restore()};

/* ---------- SHOT_ART: arrows (and falling Gallery arrows, javelins), kegs and lava, magic bolts, as render in 04-game.js draws them ---------- */
var SHOT_ART=window.SHOT_ART||(window.SHOT_ART={});
/* the shots: arrows, javelins and pitch torches, the powder keg, the lava glob, the Moonwell's bolt, and the dead world's own (bone arrows,
   bile, burning skulls, blood-red magma, the Bloodwell's bolt). Every shape of one colour is one path: an arrow is at most 8 draw calls, a javelin 10,
   a keg 11, a bolt 6. Arrows and javelins are drawn tip at the origin flying along +x; when the frame shows them upside down (flying left) they are
   flipped back, so the light stays on the upper side and flames rise. */

let sH_K=1;
/* reads the frame: sH_K = screen pixels per unit (hairlines are drawn only when visible), and whether local -y faces away from the light
   (upper left), in which case the caller flips */
function sH_up(c){const m=c.getTransform();sH_K=Math.hypot(m.a,m.b);return m.c+m.d<0}
/* the direction a shot is moving, from its last step (or its launch line), else d */
function sH_dir(p,d){let x=p.x-p.px,y=p.y-p.py;if(!(Number.isFinite(x)&&Number.isFinite(y))||(!x&&!y)){x=p.x1-p.x0;y=p.y1-p.y0}
  return Number.isFinite(x)&&Number.isFinite(y)&&(x||y)?Math.atan2(y,x):d}
/* a flame streaming back along -x from a burning thing at (x,y): w half its thickness, L its length, u how far it rises toward -y, ph its phase */
function sH_flame(c,x,y,w,L,u,t,ph){const a=Math.sin(t*21+ph)*.5+Math.sin(t*13.7+ph*2.1)*.5,b=Math.sin(t*17.3+ph*1.3+1),d=Math.sin(t*25.1+ph*.7+2);
  c.moveTo(x+w,y);c.quadraticCurveTo(x+w*.75,y-w*1.05,x-w*.25,y-w);
  c.quadraticCurveTo(x-L*.32,y-w*1.1-u*.3,x-L*.82,y-w*.55-u+a*w*.35);
  c.quadraticCurveTo(x-L*.48,y-w*.3-u*.35,x-L*.42,y-u*.25);
  c.quadraticCurveTo(x-L*.72,y-u*.45,x-L*(1+b*.08),y-u*.7+b*w*.25);
  c.quadraticCurveTo(x-L*.6,y+w*.3-u*.2,x-L*.36,y+w*.45);
  c.quadraticCurveTo(x-L*.5,y+w*.8-u*.15,x-L*(.62+d*.06),y+w*.75-u*.4);
  c.quadraticCurveTo(x-L*.22,y+w*1.08,x-w*.25,y+w);c.quadraticCurveTo(x+w*.75,y+w*1.05,x+w,y);c.closePath()}
function sH_fill(c,col){c.fillStyle=col;c.fill()}
function sH_line(c,col,w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
/* a four-point star (a glint, a spark): r the long arms, q the waist, a its turn */
function sH_star(c,x,y,r,q,a){const ca=Math.cos(a),sa=Math.sin(a);c.moveTo(x+ca*r,y+sa*r);
  for(let i=1;i<8;i++){const g=i*Math.PI/4,k=i%2?q:r,cg=Math.cos(g),sg=Math.sin(g);c.lineTo(x+(cg*ca-sg*sa)*k,y+(sg*ca+cg*sa)*k)}c.closePath()}
function sH_dot(c,x,y,r){c.moveTo(x+r,y);c.arc(x,y,r,0,TAU)}

/* ================= arrows ================= */
/* living: barbed steel broadhead, ash shaft with a nock, two red vanes. dead: a knobbed bone shaft, a black iron head with red-hot barbs, tattered vanes */
function sH_aHead(c,D){if(D){c.moveTo(0,0);c.lineTo(-2.6,-1.6);c.lineTo(-2.3,-.95);c.lineTo(-5,-2.8);c.lineTo(-4.35,-.9);c.lineTo(-6.4,-.85);
    c.lineTo(-6.4,.85);c.lineTo(-4.35,.9);c.lineTo(-5,2.8);c.lineTo(-2.3,.95);c.lineTo(-2.6,1.6);c.closePath()}
  else{c.moveTo(0,0);c.lineTo(-5,-2.7);c.lineTo(-4.15,-.95);c.lineTo(-6.3,-.85);c.lineTo(-6.3,.85);c.lineTo(-4.15,.95);c.lineTo(-5,2.7);c.closePath()}}
function sH_aShaft(c,D){if(D){c.rect(-17.3,-.72,11.4,1.44);c.moveTo(-5.7,-1.05);c.quadraticCurveTo(-7.4,-1.25,-7.9,-.7);c.lineTo(-7.9,.7);c.quadraticCurveTo(-7.4,1.25,-5.7,1.05);c.closePath();
    c.moveTo(-16.8,-.7);c.quadraticCurveTo(-17.6,-1.9,-18.4,-1.2);c.quadraticCurveTo(-18.8,-.3,-18.1,0);c.quadraticCurveTo(-18.8,.3,-18.4,1.2);c.quadraticCurveTo(-17.6,1.9,-16.8,.7);c.closePath()}
  else{c.moveTo(-6.1,-.7);c.lineTo(-17.6,-.7);c.lineTo(-18.4,-1.15);c.lineTo(-17.9,0);c.lineTo(-18.4,1.15);c.lineTo(-17.6,.7);c.lineTo(-6.1,.7);c.closePath()}}
function sH_aVanes(c,D,t){const w=Math.sin(t*31)*.18;
  for(const s of[-1,1]){if(D){c.moveTo(-12.1,s*.6);c.lineTo(-13.6,s*(1.65+w));c.lineTo(-13.8,s*1.1);c.lineTo(-15.3,s*(2.7+w));c.lineTo(-15.45,s*2);c.lineTo(-17,s*(3.2+w));c.lineTo(-17.4,s*.6);c.closePath()}
    else{c.moveTo(-12.4,s*.6);c.quadraticCurveTo(-15.1,s*(1.1+w),-16.5,s*(2.85+w));c.lineTo(-17.7,s*(2.8+w));c.quadraticCurveTo(-17.1,s*1.5,-17.4,s*.6);c.closePath()}}}
function sH_arr(c,p,D,t,wake){const cr=!!p.crit,fi=!!p.fire,big=sH_K>=2.2,hot=D&&!cr;
  /* the wake: a streak off the nock and two off the vanes */
  if(wake&&!fi){const L=cr?46:26,x=-18.6;c.beginPath();
    c.moveTo(x,-1.15);c.lineTo(x-L,-.12);c.lineTo(x-L,.12);c.lineTo(x,1.15);
    for(const s of[-1,1]){c.moveTo(x+1.2,s*3.3);c.lineTo(x-L*.45,s*2.55);c.lineTo(x+1.2,s*2.5)}
    sH_fill(c,cr?(D?'rgba(255,200,100,.42)':'rgba(255,228,120,.6)'):(D?'rgba(255,150,120,.2)':'rgba(255,255,255,.36)'))}
  c.beginPath();sH_aShaft(c,D);sH_aVanes(c,D,t);sH_aHead(c,D);sH_line(c,OUT,2.1);
  c.beginPath();sH_aShaft(c,D);sH_fill(c,D?(cr?'#f3e2b0':'#e6dfc8'):cr?'#f6e4a8':'#ead19c');
  c.beginPath();sH_aVanes(c,D,t);sH_fill(c,D?'#8e1b1f':cr?'#ffd45a':'#cf4337');
  if(fi){c.beginPath();sH_flame(c,-3.8,0,2.4,10,3.4,t,1.3);sH_fill(c,D?'rgba(235,70,30,.94)':'rgba(255,128,40,.94)')}
  c.beginPath();sH_aHead(c,D);sH_fill(c,cr?'#e9a826':D?'#3b2c33':'#9eaabb');
  /* light: the head's upper facet, a stripe along the shaft, the upper vane's leading edge. dead: the head's red-hot edges instead */
  c.beginPath();
  if(hot){c.moveTo(0,0);c.lineTo(-2.6,-1.6);c.lineTo(-2.3,-.95);c.lineTo(-5,-2.8);c.lineTo(-4.55,-1.55);c.lineTo(-2.75,-.55);c.lineTo(-.85,0);c.lineTo(-2.75,.55);c.lineTo(-4.55,1.55);c.lineTo(-5,2.8);c.lineTo(-2.3,.95);c.lineTo(-2.6,1.6);c.closePath();sH_fill(c,'#ff5a26')}
  else{c.moveTo(-.75,-.2);c.lineTo(-4.4,-2.2);c.lineTo(-3.75,-.45);c.closePath();c.rect(-17.2,-.6,10.6,.42);
    c.moveTo(-12.8,-.75);c.quadraticCurveTo(-14.7,-1.15,-15.8,-2.45);c.lineTo(-15.4,-2.5);c.quadraticCurveTo(-14.5,-1.35,-12.8,-.75);sH_fill(c,'rgba(255,255,255,.55)')}
  /* the glint at the tip (dead: the heat) */
  if(!fi){if(hot)glow(c,-2,0,7,'255,90,40',.7);else{c.beginPath();sH_star(c,-2.1,-.75,2,.42,.3);sH_fill(c,'#fff')}}
  /* hairlines: the lashings, the head's midrib, the vanes' barbs (dead: a crack in the bone) */
  if(big){c.beginPath();c.moveTo(-.75,0);c.lineTo(-4,0);
    for(const x of[-6.8,-7.4,-12.5,-17.3]){c.moveTo(x,-.7);c.lineTo(x-.25,.7)}
    for(const s of[-1,1]){c.moveTo(-13.9,s*.85);c.lineTo(-14.8,s*1.7);c.moveTo(-15.3,s*.85);c.lineTo(-16.3,s*2.3)}
    if(D){c.moveTo(-9.4,-.3);c.lineTo(-10.1,.15);c.lineTo(-10.9,-.15)}
    sH_line(c,D?'rgba(90,10,14,.75)':'rgba(43,33,48,.55)',.45)}
  /* a burning arrow: firelight round the head */
  if(fi)glow(c,-4.6,-.8,9,'255,175,80',.75)}

/* ================= the Skirmisher's javelin, the Torchbearer's torch ================= */
function sH_jHead(c){c.moveTo(0,0);c.quadraticCurveTo(-2.4,-2.5,-4.9,-1.85);c.lineTo(-6.9,-.9);c.lineTo(-6.9,.9);c.lineTo(-4.9,1.85);c.quadraticCurveTo(-2.4,2.5,0,0);c.closePath()}
function sH_jShaft(c){c.rect(-19.8,-.85,13.2,1.7)}
function sH_jLeather(c){c.rect(-8.9,-1.15,2.3,2.3);c.rect(-20.6,-1.05,1.5,2.1)}
function sH_jTassel(c,t){const w=Math.sin(t*24)*.55,v=Math.sin(t*19+1)*.5;
  c.moveTo(-7.9,.9);c.quadraticCurveTo(-9.6,2.5+w,-12.6,3.1+w*1.6);c.lineTo(-11.8,2.1+w);c.quadraticCurveTo(-9.6,1.5,-8.7,.9);c.closePath();
  c.moveTo(-8.3,.9);c.quadraticCurveTo(-9.2,2.9+v,-10.8,4.6+v*1.5);c.lineTo(-10.1,3.4+v);c.quadraticCurveTo(-9.2,2.2,-8.9,.9);c.closePath()}
function sH_jav(c,t){const big=sH_K>=2.2;
  c.beginPath();c.moveTo(-21,-.9);c.lineTo(-38,-.1);c.lineTo(-38,.1);c.lineTo(-21,.9);sH_fill(c,'rgba(255,255,255,.22)');
  c.beginPath();sH_jShaft(c);sH_jTassel(c,t);sH_jLeather(c);sH_jHead(c);sH_line(c,OUT,2.1);
  c.beginPath();sH_jShaft(c);sH_fill(c,'#c9a46a');
  c.beginPath();sH_jTassel(c,t);sH_fill(c,'#c8443a');
  c.beginPath();sH_jLeather(c);sH_fill(c,'#6e3a22');
  c.beginPath();sH_jHead(c);sH_fill(c,'#9eaabb');
  c.beginPath();c.moveTo(-.8,-.25);c.quadraticCurveTo(-2.6,-2,-4.7,-1.55);c.lineTo(-4.4,-.4);c.closePath();c.rect(-19.2,-.7,10.2,.45);c.rect(-8.7,-1,1.9,.5);sH_fill(c,'rgba(255,255,255,.5)');
  c.beginPath();sH_star(c,-2.2,-.9,2.1,.45,.3);sH_fill(c,'#fff');
  if(big){c.beginPath();c.moveTo(-.8,0);c.lineTo(-5.6,0);for(const x of[-7.4,-8.1])c.moveTo(x,-1.1),c.lineTo(x+.3,1.1);c.moveTo(-12,.1);c.lineTo(-15.5,.3);c.moveTo(-16.5,-.2);c.lineTo(-18.6,-.1);
    sH_line(c,'rgba(43,33,48,.55)',.45)}}
/* a pitch torch: a bundle of pitch-soaked rag lashed on a stick, burning, the flame streaming back */
function sH_tHead(c){c.moveTo(1.6,0);c.quadraticCurveTo(1.5,-2.5,-1,-2.5);c.lineTo(-4.6,-2.2);c.quadraticCurveTo(-5.9,-2.1,-5.9,0);c.quadraticCurveTo(-5.9,2.1,-4.6,2.2);c.lineTo(-1,2.5);c.quadraticCurveTo(1.5,2.5,1.6,0);c.closePath()}
function sH_torch(c,t){const big=sH_K>=2.2,f=.9+.1*Math.sin(t*23);
  glow(c,-2.5,-.5,15*f,'255,160,60',.85);
  c.beginPath();sH_flame(c,-1.2,-.3,3.5,17,4,t,0);sH_fill(c,'rgba(232,74,30,.92)');
  c.beginPath();c.rect(-17.2,-.95,12,1.9);sH_tHead(c);sH_line(c,OUT,2.1);
  c.beginPath();c.rect(-17.2,-.95,12,1.9);sH_fill(c,'#7a4a22');
  c.beginPath();sH_tHead(c);sH_fill(c,'#3a2c26');
  c.beginPath();c.rect(-16.6,-.75,10.6,.45);for(const x of[-3.6,-1.6,.3]){c.moveTo(x,-2.4);c.lineTo(x+.9,-2.4);c.lineTo(x-.1,2.4);c.lineTo(x-1,2.4);c.closePath()}sH_fill(c,'rgba(150,110,80,.6)');
  if(big){c.beginPath();c.moveTo(-9,.2);c.lineTo(-13,.4);c.moveTo(-14,-.2);c.lineTo(-16.4,0);sH_line(c,'rgba(43,33,48,.5)',.45)}
  c.beginPath();sH_flame(c,-3.4,-.6,2.4,12,3,t,1.7);sH_fill(c,'#ffa63c');
  c.beginPath();sH_flame(c,-4.4,-.8,1.4,7,2,t,3.1);const s=(t*2.3)%1;sH_dot(c,-9-s*9,-3-s*4,.7*(1-s)+.2);sH_dot(c,-13-s*6,-1+s*1.5,.5*(1-s)+.2);sH_fill(c,'#fff0a8')}

/* ================= the dead world's throws ================= */
/* the Spitter's bile: a glob of glowing green, trailing drops, clots and bubbles in it */
function sH_bGlob(c,t){const q=1+Math.sin(t*22)*.08,r=1-Math.sin(t*22)*.06;
  c.moveTo(0,0);c.bezierCurveTo(0,-3.4*q,-3.6*r,-4*q,-6,-3*q);c.quadraticCurveTo(-9,-1.4,-12.5,-.2+Math.sin(t*17)*.4);c.quadraticCurveTo(-9,2,-6,3*q);c.bezierCurveTo(-3.6*r,4*q,0,3.4*q,0,0);c.closePath()}
function sH_bile(c,t){glow(c,-4,0,13,'170,255,70',.6);
  c.beginPath();sH_bGlob(c,t);sH_line(c,OUT,1.25);
  c.beginPath();sH_bGlob(c,t);for(const d of[[-14.6,-1.3,1.3],[-17.8,1,1],[-20.6,-.3,.7]])sH_dot(c,d[0],d[1]+Math.sin(t*15+d[0])*.4,d[2]);sH_fill(c,'#9cc93a');
  c.beginPath();c.moveTo(-1.5,1.6);c.quadraticCurveTo(-4,3.2,-7.2,2);c.quadraticCurveTo(-4.6,1.4,-1.5,1.6);c.moveTo(-4.2,.2);c.ellipse(-5.2,.2,1,.8,0,0,TAU);sH_dot(c,-8.6,.4,.6);sH_fill(c,'rgba(60,96,14,.6)');
  c.beginPath();c.moveTo(-.9,-1.4);c.quadraticCurveTo(-2.4,-3,-5.2,-2.5);c.quadraticCurveTo(-2.6,-2.1,-.9,-1.4);sH_fill(c,'#e2f78e');
  c.beginPath();sH_dot(c,-3.3,1,.5);sH_dot(c,-6.7,-1.2,.4);sH_line(c,'rgba(235,255,180,.8)',.4);
  c.beginPath();ell(c,-1.6,-1.6,.6,.45);sH_fill(c,'#fff')}
/* the Pyre-bearer's throw: a thigh bone, a little iron cage on its end, a skull burning in the cage */
function sH_pBone(c){c.rect(-19,-.9,13.4,1.8);sH_dot(c,-19.6,-1.1,1.3);sH_dot(c,-19.6,1.1,1.3);
  c.moveTo(-5.2,-3.1);c.arc(-2.6,-.7,3.3,Math.PI*.78,Math.PI*.22);c.lineTo(-.6,2.3);c.lineTo(-1.1,3.6);c.lineTo(-4.1,3.6);c.lineTo(-4.6,2.3);c.closePath()}
function sH_pyre(c,t){const big=sH_K>=2.2,p=.5+.5*Math.sin(t*9);
  glow(c,-2.6,0,17,'255,110,40',.8);
  c.beginPath();sH_flame(c,-1,-.6,4.2,16,3.4,t,.4);sH_fill(c,'rgba(216,64,30,.92)');
  c.beginPath();sH_pBone(c);sH_line(c,OUT,2.1);
  c.beginPath();sH_pBone(c);sH_fill(c,'#d9d1b8');
  c.beginPath();ell(c,-3.8,-.5,1.05,1.2);c.moveTo(-.4,-.5);c.ellipse(-1.4,-.5,1.05,1.2,0,0,TAU);c.moveTo(-2.6,.9);c.lineTo(-3.1,1.9);c.lineTo(-2.1,1.9);c.closePath();sH_fill(c,'#2a0a0c');
  c.beginPath();ell(c,-3.7,-.4,.5,.55);c.moveTo(-1,-.4);c.ellipse(-1.5,-.4,.5,.55,0,0,TAU);sH_fill(c,`rgb(255,${150+p*80|0},60)`);
  c.beginPath();c.moveTo(-6.2,-3.3);c.quadraticCurveTo(-2.6,-5.6,1.4,-1.6);c.moveTo(-6.2,3.3);c.quadraticCurveTo(-2.6,5.2,1,2.6);c.moveTo(-6.2,-3.3);c.lineTo(-6.2,3.3);
  if(big){c.moveTo(-4,2.6);c.lineTo(-4,3.6);c.moveTo(-3,2.6);c.lineTo(-3,3.6);c.moveTo(-2,2.6);c.lineTo(-2,3.6)}sH_line(c,'#3a3440',.9);
  c.beginPath();c.rect(-18.4,-.7,12,.4);c.moveTo(-4.6,-3.1);c.quadraticCurveTo(-3.2,-4,-1.6,-3.6);c.quadraticCurveTo(-3,-3.4,-4.2,-2.6);c.closePath();sH_fill(c,'rgba(255,255,240,.55)');
  c.beginPath();sH_flame(c,-2.2,-2.4,2.3,9,2.6,t,2.2);sH_fill(c,'#ff9a2e');
  c.beginPath();sH_flame(c,-3,-2.8,1.2,5,1.6,t,3.4);sH_fill(c,'#ffe08a')}

SHOT_ART.arrow=function(c,p,D){const k=p.k,t=p.t||0,fl=sH_up(c),lj=c.lineJoin,lc=c.lineCap;if(fl)c.scale(1,-1);c.lineJoin='round';c.lineCap='round';
  if(k==='jav'){if(p.torch)(D?sH_pyre:sH_torch)(c,t);else if(D)sH_bile(c,t);else sH_jav(c,t)}else sH_arr(c,p,!!D,t,k==='arrow');
  if(fl)c.scale(1,-1);c.lineJoin=lj;c.lineCap=lc};

/* ================= the Powder Kiln's keg, the Magma font's lava, the Corpse Kiln's flaming skull ================= */
function sH_kegBody(c){c.moveTo(-4.1,-5.8);c.quadraticCurveTo(-6.3,0,-4.1,5.8);c.lineTo(4.1,5.8);c.quadraticCurveTo(6.3,0,4.1,-5.8);c.closePath()}
function sH_keg(c,p,t){const u=clamp(t/(p.dur||1),0,1),fl=1-.6*u,ex=.5+2.4*fl,ey=-6.3-2.9*fl;
  c.save();c.rotate(t*5.5+.5);
  c.beginPath();sH_kegBody(c);sH_fill(c,'#a8693a');sH_line(c,OUT,1.7);
  c.beginPath();c.moveTo(2.1,-5.8);c.lineTo(4.1,-5.8);c.quadraticCurveTo(6.3,0,4.1,5.8);c.lineTo(2.1,5.8);c.quadraticCurveTo(3.5,0,2.1,-5.8);sH_fill(c,'rgba(70,28,8,.42)');
  c.beginPath();c.moveTo(-3.3,-5.5);c.quadraticCurveTo(-5,0,-3.3,5.5);c.lineTo(-2.3,5.5);c.quadraticCurveTo(-3.8,0,-2.3,-5.5);c.closePath();sH_fill(c,'rgba(255,226,170,.42)');
  c.beginPath();c.moveTo(-1.2,-5.8);c.quadraticCurveTo(-1.7,0,-1.2,5.8);c.moveTo(1.3,-5.8);c.quadraticCurveTo(1.8,0,1.3,5.8);sH_line(c,'rgba(60,24,8,.55)',.55);
  c.beginPath();ell(c,0,-5.8,4.1,1.35);sH_fill(c,'#c98d55');
  c.beginPath();c.moveTo(-4.85,-3.4);c.quadraticCurveTo(0,-2.4,4.85,-3.4);c.moveTo(-4.85,3.4);c.quadraticCurveTo(0,4.4,4.85,3.4);c.moveTo(4.1,-5.8);c.ellipse(0,-5.8,4.1,1.35,0,0,TAU);sH_line(c,OUT,1.8);
  c.beginPath();c.moveTo(-4.6,-3.4);c.quadraticCurveTo(0,-2.45,4.6,-3.4);c.moveTo(-4.6,3.4);c.quadraticCurveTo(0,4.35,4.6,3.4);sH_line(c,'#8d8798',.7);
  c.beginPath();c.moveTo(.4,-6);c.quadraticCurveTo(.6+1.6*fl,-6.6-2.6*fl,ex,ey);sH_line(c,'#2b2130',1.15);
  glow(c,ex,ey,6.5+Math.sin(t*31)*.8,'255,190,80',.95);
  c.beginPath();sH_star(c,ex,ey,2.5,.6,t*9);const s1=(t*3.1)%1,s2=(t*3.1+.5)%1;sH_dot(c,ex+.6+s1*3,ey-s1*2,.45*(1-s1)+.15);sH_dot(c,ex-.4-s2*2.6,ey-1-s2*2,.45*(1-s2)+.15);
  sH_fill(c,'#fff4c0');c.restore()}
/* a glob of molten rock: it wobbles, a crust of dark flecks turns on it, drips of it fly off behind */
function sH_lavaPath(c,t){const n=8,R=i=>6.2+.4*Math.sin(t*9+(i%n)*1.9);
  c.moveTo(R(0),0);for(let i=1;i<=n;i++){const g=i/n*TAU,h=(i-.5)/n*TAU,r=R(i),m=(r+R(i-1))*.535;c.quadraticCurveTo(Math.cos(h)*m,Math.sin(h)*m,Math.cos(g)*r,Math.sin(g)*r)}c.closePath()}
/* a lava bomb: a dark crust cracked open on the molten rock inside, turning as it flies; drips of it fly off behind */
function sH_cracks(c){c.moveTo(-6.4,-1);c.lineTo(-3.6,-.4);c.lineTo(-2.1,-2.3);c.lineTo(.5,-2.5);c.lineTo(2.1,-4.3);c.lineTo(2.8,-6.2);
  c.moveTo(-2.1,-2.3);c.lineTo(-2.9,-4.4);c.lineTo(-2.3,-6.1);c.moveTo(.5,-2.5);c.lineTo(1.3,.1);c.lineTo(3.6,1.3);c.lineTo(6.3,.8);
  c.moveTo(1.3,.1);c.lineTo(-.7,2.4);c.lineTo(-1.1,4.4);c.lineTo(-.3,6.2);c.moveTo(-.7,2.4);c.lineTo(-3.5,2.9);c.lineTo(-5.5,3.7);c.moveTo(3.6,1.3);c.lineTo(3.3,3.4);c.lineTo(4.1,4.7)}
function sH_lava(c,p,t,D){const a=sH_dir(p,-.3),f=.92+.08*Math.sin(t*17),q=.75+.25*Math.sin(t*13);
  glow(c,0,0,18*f,D?'255,60,40':'255,140,40',.85);
  c.save();c.rotate(a);if(sH_up(c))c.scale(1,-1);c.beginPath();sH_flame(c,-3,0,3.2,12,1.5,t,.8);const s=(t*2.7)%1;sH_dot(c,-9-s*8,1.5+s*3,1.2*(1-s)+.3);sH_dot(c,-13-s*5,-2+s*2,.9*(1-s)+.3);
  sH_fill(c,D?'rgba(200,30,26,.7)':'rgba(255,120,30,.7)');c.restore();
  const g=c.createRadialGradient(-2,-2.4,.3,0,0,6.8);g.addColorStop(0,D?'#7a2a30':'#9a4a2c');g.addColorStop(.55,D?'#3e1218':'#5a2418');g.addColorStop(1,D?'#1e0608':'#2e100c');
  c.beginPath();sH_lavaPath(c,t);sH_fill(c,g);
  c.save();c.rotate(t*2.2);c.beginPath();sH_cracks(c);sH_line(c,D?'#ff3a26':'#ff8a1e',1.5);sH_line(c,D?`rgba(255,200,170,${q})`:`rgba(255,240,150,${q})`,.6);c.restore();
  c.beginPath();sH_lavaPath(c,t);sH_line(c,D?'#ff4a30':'#ff9a2c',.9);
  c.beginPath();ell(c,-2.3,-2.8,2,1.1);sH_fill(c,'rgba(255,230,200,.3)');
  glow(c,-.4,-.6,8,D?'255,70,50':'255,180,80',.45)}
/* the flaming skull: it tumbles, the fire streams back from it */
function sH_skullPath(c){c.moveTo(-4.1,2.9);c.arc(0,-1.2,5.4,Math.PI*.76,Math.PI*.24);c.lineTo(3.4,3.4);c.lineTo(2.9,5.8);c.lineTo(-2.9,5.8);c.lineTo(-3.4,3.4);c.closePath()}
function sH_fskull(c,p,t){const a=sH_dir(p,0),b=Math.atan2(Math.sin(a)-1.2,Math.cos(a)),e=.5+.5*Math.sin(t*11);
  glow(c,0,-1,19,'255,110,40',.85);
  c.save();c.rotate(b);if(sH_up(c))c.scale(1,-1);c.beginPath();sH_flame(c,3,0,6.4,19,2.4,t,0);sH_fill(c,'rgba(222,62,28,.93)');c.beginPath();sH_flame(c,1.6,0,4.4,13,1.6,t,1.9);sH_fill(c,'#ff9a2e');c.restore();
  c.save();c.rotate(Math.sin(t*4.2)*.5+t*1.4);
  c.beginPath();sH_skullPath(c);sH_fill(c,'#e6dfc8');sH_line(c,OUT,1.5);
  c.beginPath();c.arc(0,-1.2,5.4,-.4*Math.PI,.24*Math.PI);c.lineTo(3.4,3.4);c.lineTo(2.9,5.8);c.lineTo(1.2,5.8);c.quadraticCurveTo(4.6,1.4,1.6,-6.1);c.closePath();sH_fill(c,'rgba(110,70,60,.38)');
  c.beginPath();ell(c,-2.1,.1,1.7,1.9);c.moveTo(3.8,.1);c.ellipse(2.1,.1,1.7,1.9,0,0,TAU);c.moveTo(0,2.1);c.lineTo(-.9,3.6);c.lineTo(.9,3.6);c.closePath();sH_fill(c,'#2a0a0c');
  c.beginPath();ell(c,-1.9,.3,.85,.95);c.moveTo(3.15,.3);c.ellipse(2.3,.3,.85,.95,0,0,TAU);sH_fill(c,`rgb(255,${150+e*90|0},${50+e*40|0})`);
  c.beginPath();for(const x of[-1.8,-.6,.6,1.8]){c.moveTo(x,4.3);c.lineTo(x,5.8)}c.moveTo(-2.9,4.3);c.lineTo(2.9,4.3);c.moveTo(.6,-6.4);c.lineTo(1.4,-4.6);c.lineTo(.6,-3.6);sH_line(c,OUT,.7);
  c.beginPath();ell(c,-2.3,-4,1.9,1.1);sH_fill(c,'rgba(255,255,255,.6)');c.restore();
  c.save();c.rotate(b);if(sH_up(c))c.scale(1,-1);c.beginPath();sH_flame(c,-1.5,-1.5,2.4,8,1.2,t,3.3);sH_fill(c,'#ffe08a');c.restore()}
SHOT_ART.bomb=function(c,p,D){const t=p.t||0,lj=c.lineJoin,lc=c.lineCap;c.lineJoin='round';c.lineCap='round';
  if(p.lava)sH_lava(c,p,t,!!D);else if(D)sH_fskull(c,p,t);else sH_keg(c,p,t);c.lineJoin=lj;c.lineCap=lc};

/* ================= the Moonwell's bolt (a frost shard from the Rime spire; the Bloodwell's red) ================= */
SHOT_ART.bolt=function(c,p,D){const t=p.t||0,fr=!!p.freeze,red=D&&!fr,a=sH_dir(p,.5);
  glow(c,0,0,16,red?'255,50,40':fr?'140,215,255':'150,205,255',.9);
  c.save();c.rotate(a);if(sH_up(c))c.scale(1,-1);
  c.beginPath();c.moveTo(2.2,-3.4);c.quadraticCurveTo(-6,-2.8,-17,0);c.quadraticCurveTo(-6,2.8,2.2,3.4);c.closePath();sH_fill(c,red?'rgba(230,40,34,.5)':fr?'rgba(200,240,255,.55)':'rgba(170,215,255,.5)');
  if(fr){c.beginPath();poly(c,[6,0,2,-2.3,-3.4,-1.9,-5.6,0,-3.4,1.9,2,2.3]);sH_fill(c,'#e6f8ff');sH_line(c,'#4aa0e0',.8);
    c.beginPath();poly(c,[6,0,2,-2.3,-3.4,-1.9,-1.6,-.3,1.6,-.3]);sH_fill(c,'#fff')}
  else{const g=c.createRadialGradient(0,0,0,0,0,5.6);g.addColorStop(0,'#fff');g.addColorStop(.42,red?'#ffe0d4':'#fff');g.addColorStop(.62,red?'rgba(255,90,70,.95)':'rgba(180,222,255,.95)');g.addColorStop(1,red?'rgba(255,40,30,0)':'rgba(140,200,255,0)');
    c.beginPath();ell(c,0,0,5.6,5.6);sH_fill(c,g);c.beginPath();sH_star(c,0,0,7.2,.55,t*4+.4);sH_fill(c,red?'#ffe6dc':'#fff')}
  c.beginPath();for(let i=0;i<3;i++)sH_dot(c,-5.5-i*3.6,Math.sin(t*14+i*2.1)*2.2,.85-i*.18);sH_fill(c,red?'rgba(255,120,90,.85)':'rgba(255,255,255,.85)');
  c.restore()};

/* ---------- the Rocket cart (gallery): Rocket cart, Rocket battery, Dragonfire battery; Bone cart, Bone battery, Pyre battery; SHOT_ART.rocket. The rack's mouth is GMOUTH in 043-twins.js ---------- */
/* a rocket-arrow cart (a hwacha). Level 3 'b' is the Great ballista (ballistaArt, drawn elsewhere).
   Built in a small 3D frame (X along the cart toward the target, Y up, Z across it toward the viewer) seen from above the front-left, so the rack's
   mouth faces up and out. st.q.face (1 right, -1 left) picks the side: each still part has one picture per side (its id ends in R or L).
   st.q.ph[i] (0 just fired .. 1 reloaded) fills the rack: the tubes are split into l+1 groups, one per rocket of the salvo, and a group's rockets slide
   back out as its reload ends. Rockets leave the mouth at (14*face,-top+20), top = 70 / 82 / 100. */
var tI_TOP=[0,72,88,104];
var tI_CAM=[.44,.43,.9];
var tI_RGBC={};
function tI_P(X,Y,Z){return [X*.9-Z*.44,-Y+X*.2+Z*.38]}
function tI_add(a,b,k){return [a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k]}
function tI_cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function tI_dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]}
function tI_rgb(h){let r=tI_RGBC[h];if(!r){const n=parseInt(h.slice(1),16);r=tI_RGBC[h]=[n>>16&255,n>>8&255,n&255]}return r}
function tI_sh(h,f){const r=tI_rgb(h);return 'rgb('+Math.min(255,r[0]*f|0)+','+Math.min(255,r[1]*f|0)+','+Math.min(255,r[2]*f|0)+')'}
function tI_M(c,p){const q=tI_P(p[0],p[1],p[2]);c.moveTo(q[0],q[1])}
function tI_L(c,p){const q=tI_P(p[0],p[1],p[2]);c.lineTo(q[0],q[1])}
function tI_dot2(c,x,y,r){c.moveTo(x+r,y);c.arc(x,y,r,0,TAU)}
function tI_stroke2(c,col,w){c.strokeStyle=OUT;c.lineWidth=w+2;c.stroke();c.strokeStyle=col;c.lineWidth=w;c.stroke()}
/* a point on a face f=[o,e1,e2] */
function tI_fp(f,s,t){return tI_P(f[0][0]+f[1][0]*s+f[2][0]*t,f[0][1]+f[1][1]*s+f[2][1]*t,f[0][2]+f[1][2]*s+f[2][2]*t)}
function tI_quad(c,f,a0,b0,a1,b1){a0=a0||0;b0=b0||0;a1=a1==null?1:a1;b1=b1==null?1:b1;const a=tI_fp(f,a0,b0),b=tI_fp(f,a1,b0),d=tI_fp(f,a1,b1),e=tI_fp(f,a0,b1);c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(d[0],d[1]);c.lineTo(e[0],e[1]);c.closePath()}
function tI_seg(c,f,s0,t0,s1,t1){const a=tI_fp(f,s0,t0),b=tI_fp(f,s1,t1);c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1])}
/* a lit box: o a corner, u v w its edges. Each visible face is shaded by how it meets the light (upper left; lx = 1, or -1 when mirrored),
   then all are outlined in one stroke. Returns the visible faces, each {f:[o,e1,e2], n:normal, k:light} */
function tI_box(c,o,u,v,w,col,lx,lw,stroke){
  const ct=[o[0]+(u[0]+v[0]+w[0])/2,o[1]+(u[1]+v[1]+w[1])/2,o[2]+(u[2]+v[2]+w[2])/2];
  const fl=[[o,u,v],[tI_add(o,w,1),u,v],[o,u,w],[tI_add(o,v,1),u,w],[o,v,w],[tI_add(o,u,1),v,w]],vis=[];
  for(const f of fl){let n=tI_cross(f[1],f[2]);const fc=[f[0][0]+(f[1][0]+f[2][0])/2-ct[0],f[0][1]+(f[1][1]+f[2][1])/2-ct[1],f[0][2]+(f[1][2]+f[2][2])/2-ct[2]];
    if(tI_dot(n,fc)<0)n=[-n[0],-n[1],-n[2]];if(tI_dot(n,tI_CAM)<=1e-6)continue;const m=Math.hypot(n[0],n[1],n[2])||1;
    vis.push({f,n:[n[0]/m,n[1]/m,n[2]/m],k:(-.45*lx*n[0]+.8*n[1]+.4*n[2])/m})}
  for(const q of vis){c.beginPath();tI_quad(c,q.f);c.fillStyle=tI_sh(col,.74+.36*q.k);c.fill()}
  if(lw){c.beginPath();for(const q of vis)tI_quad(c,q.f);c.strokeStyle=stroke||OUT;c.lineWidth=lw;c.lineJoin='round';c.stroke()}
  return vis}
function tI_face(vis,ax){let b=null,bv=-9;for(const q of vis){const v=tI_dot(q.n,ax);if(v>bv){bv=v;b=q}}return bv>.5?b:null}
/* a circle in the plane of the wheels (X,Y) round a 3D point, added to the path */
function tI_circ(c,p,r){const q=tI_P(p[0],p[1],p[2]);c.save();c.transform(.9,.2,0,1,q[0],q[1]);c.moveTo(r,0);c.arc(0,0,r,0,TAU);c.restore()}
function tI_arcp(c,p,r,a0,a1){const q=tI_P(p[0],p[1],p[2]);c.save();c.transform(.9,.2,0,1,q[0],q[1]);c.moveTo(Math.cos(a0)*r,Math.sin(a0)*r);c.arc(0,0,r,a0,a1);c.restore()}
/* the plane of the rack's near (or far) side: (a along the axis from the rear, r across from the upper edge), z from the far side */
function tI_side(c,g,z,fn){const o=tI_P(g.o[0],g.o[1],g.o[2]+z),ap=tI_P(g.A[0],g.A[1],0),rp=tI_P(g.R[0],g.R[1],0);c.save();c.transform(ap[0],ap[1],rp[0],rp[1],o[0],o[1]);fn();c.restore()}
/* skulls, many in one go: [x,y,r] */
function tI_skulls(c,list,col,eye){c.beginPath();for(const s of list){const x=s[0],y=s[1],r=s[2];tI_dot2(c,x,y,r);c.moveTo(x-r*.55,y+r*.4);c.lineTo(x+r*.55,y+r*.4);c.lineTo(x+r*.45,y+r*1.1);c.lineTo(x-r*.45,y+r*1.1);c.closePath()}
  c.fillStyle=col||BONE;c.fill();c.strokeStyle=OUT;c.lineWidth=1;c.stroke();
  c.beginPath();for(const s of list){const x=s[0],y=s[1],r=s[2];c.moveTo(x-r*.05,y+r*.1);c.ellipse(x-r*.4,y+r*.1,r*.32,r*.36,0,0,TAU);c.moveTo(x+r*.75,y+r*.1);c.ellipse(x+r*.4,y+r*.1,r*.32,r*.36,0,0,TAU)}c.fillStyle=eye||'#1b0b0e';c.fill()}

/* a spoked cart wheel (bone spokes and a spiked black tyre in the dark) */
function tI_wheel(c,p,r,P,far){const sp=far?6:8,b=[p[0],p[1],p[2]-2.8];
  c.beginPath();tI_circ(c,b,r);c.fillStyle=P.tyre2;c.fill();c.strokeStyle=OUT;c.lineWidth=1.6;c.stroke();
  if(far){c.beginPath();tI_circ(c,p,r);tI_circ(c,p,r-3.6);c.fillStyle=P.wood2;c.fill('evenodd')}
  else{c.beginPath();tI_circ(c,p,r);tI_circ(c,p,r-1.6);c.fillStyle=P.tyre;c.fill('evenodd');
  c.beginPath();tI_circ(c,p,r-1.6);tI_circ(c,p,r-3.6);c.fillStyle=P.wheel;c.fill('evenodd')}
  c.beginPath();for(let i=0;i<sp;i++){const a=i/sp*TAU+.2,cx=Math.cos(a),cy=Math.sin(a);tI_M(c,[p[0]+cx*2.6,p[1]+cy*2.6,p[2]]);tI_L(c,[p[0]+cx*(r-3.2),p[1]+cy*(r-3.2),p[2]])}
  c.strokeStyle=OUT;c.lineWidth=far?2.4:3.2;c.stroke();if(!far){c.strokeStyle=P.spoke;c.lineWidth=1.6;c.stroke()}
  if(P.D&&!far){c.beginPath();for(let i=0;i<sp;i++){const a=i/sp*TAU+.2,q=tI_P(p[0]+Math.cos(a)*(r-3.4),p[1]+Math.sin(a)*(r-3.4),p[2]);tI_dot2(c,q[0],q[1],1.05)}c.fillStyle=BONE;c.fill()}
  c.beginPath();tI_circ(c,p,r);tI_circ(c,p,r-3.6);tI_circ(c,p,3);c.strokeStyle=OUT;c.lineWidth=1.3;c.stroke();
  if(P.D){c.beginPath();for(let i=0;i<10;i++){const a=i/10*TAU,q=tI_P(p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r,p[2]),e=tI_P(p[0]+Math.cos(a)*(r+2.6),p[1]+Math.sin(a)*(r+2.6),p[2]),m=tI_P(p[0]+Math.cos(a+.12)*r,p[1]+Math.sin(a+.12)*r,p[2]);c.moveTo(q[0],q[1]);c.lineTo(e[0],e[1]);c.lineTo(m[0],m[1]);c.closePath()}c.fillStyle='#4a4048';c.fill()}
  c.beginPath();tI_circ(c,p,3);c.fillStyle=P.hub;c.fill();
  if(!far){c.beginPath();tI_arcp(c,p,r-.8,3.5,4.9);c.strokeStyle=P.tyreHi;c.lineWidth=1;c.stroke()}}

/* the palette of one look */
function tI_pal(l,D){const G3=l>=3;
  if(!D)return{D:false,l,
    wood:G3?'#a3352c':'#a06a3c',wood2:G3?'#5e1e1a':'#6b4426',plank:G3?'#a3352c':'#b07a46',rail:G3?'#7a2620':'#8f5e34',deck:'#94643a',
    wheel:G3?'#8e2a24':'#9a6438',spoke:G3?'#e0b040':'#b98250',tyre:'#4f5566',tyre2:'#2e3038',tyreHi:'rgba(220,228,240,.8)',hub:G3?'#e0b040':'#8d97a8',
    rack:G3?'#9a2e26':l===2?'#8a5c34':'#946238',rackFace:G3?'#4a1612':'#5b3d24',band:G3?'#e0b040':'#4f5566',bandHi:G3?'#fff0a8':'#a7b0bf',
    hole:'#1e1418',holeRim:G3?'#f0c860':'#c9a06a',tube:'#c8402e',tube2:'#efe2b8',head:'#d6dde6',glow:'255,170,70',flame:['#ff9a2e','#ffe08a'],
    coat:G3?'#9a2e26':l===2?'#3f6f9a':'#7a5a34',coat2:G3?'#e0b040':'#3b2a22',skin:'#f0c9a0',hat:G3?'#3a3540':'#5a4636',match:'255,150,60',
    stone:'#aaa4b0',jaw:'#b8322a',jaw2:'#e0b040',smoke:'215,210,210',flag:l===2?'#3f8f4a':'#b8322a'};
  return{D:true,l,
    wood:G3?'#4a2426':'#4a3a36',wood2:G3?'#3a2224':'#3a2e30',plank:G3?'#5a3436':'#665650',rail:'#2e2428',deck:'#56463f',
    wheel:'#2e262c',spoke:BONE2,tyre:'#2a2329',tyre2:'#141014',tyreHi:G3?'rgba(255,110,80,.55)':'rgba(150,255,140,.45)',hub:BONE,
    rack:G3?'#6a4446':'#7a6a6c',rackFace:'#1a1216',band:G3?'#7a3a2a':'#6a4a3a',bandHi:G3?'#ff6a3a':'#c08a5a',
    hole:G3?'#5a0c08':'#123a12',holeRim:G3?'#ff5a30':'#7dff6a',tube:G3?'#4a1012':'#2e3a2a',tube2:G3?'#ff6a3a':'#8fff7a',head:BONE,glow:G3?'255,70,40':'110,255,110',
    flame:G3?['rgba(255,70,35,.95)','#ffc28a']:['rgba(100,255,100,.92)','#e6ffd2'],
    coat:RAG,coat2:RAG2,skin:BONE,hat:RAG2,match:G3?'255,70,40':'110,255,110',
    stone:'#4a424c',jaw:BONE,jaw2:BONE2,smoke:G3?'70,40,44':'60,75,60',flag:'#6e1a1c'}}

/* the geometry of one look: the rack's axis A (leaning toward +X), across it R (rows) and Z (columns); its rear centre B is placed so the mouth's centre lands on (14,-top+20) */
function tI_geo(l){const th=[0,.6,.6,.58][l],A=[Math.sin(th),Math.cos(th),0],R=[Math.cos(th),-Math.sin(th),0],Z=[0,0,1],
  L=[0,35,42,54][l],rows=[0,2,3,4][l],cols=[0,4,5,6][l],wr=[0,12,14.5,16.5][l],wz=[0,22,26,28][l],top=tI_TOP[l],my=-top+20,mx=14;
  const ap=tI_P(A[0],A[1],0),bx=mx-ap[0]*L,by=my-ap[1]*L,X=bx/.9,Y=-(by-.2*X);
  const B=[X,Y,0],o=[B[0]-R[0]*wr/2,B[1]-R[1]*wr/2,-wz/2];
  return{l,th,A,R,Z,L,rows,cols,wr,wz,B,o,u:[A[0]*L,A[1]*L,0],v:[R[0]*wr,R[1]*wr,0],w:[0,0,wz],top,
    Y0:[0,0,8,9][l],WR:[0,12,13.5,15][l],WX:[0,-3,-4,-5][l],WZ:[0,12,13,14][l],bx0:[0,-20,-22,-24][l],bx1:[0,15,16,17][l],bz:[0,10,11,12][l],
    gx:[0,-25,-26,-27][l],gy:[0,5,6,7][l]}}
/* the centre of hole (i row, j column) on the mouth, in 3D */
function tI_hole(g,i,j){const s=(i+.5)/g.rows,t=(j+.5)/g.cols;return [g.o[0]+g.u[0]+g.v[0]*s,g.o[1]+g.u[1]+g.v[1]*s,g.o[2]+g.wz*t]}

/* ---------- the still parts ---------- */
/* the rack: a long box of planks bound in iron (ribs of bone in the dark), its mouth a honeycomb of tubes */
function tI_rack(c,g,P,lx){c.lineJoin='round';c.lineCap='round';const l=g.l,D=P.D;
  const vis=tI_box(c,g.o,g.u,g.v,g.w,P.rack,lx,1.8);
  const sides=vis.filter(q=>Math.abs(tI_dot(q.n,g.A))<.5);
  c.beginPath();for(const q of sides){const ax=q.f[1]===g.u,n=ax?(q.n[2]>.5?4:3):3;for(let k=1;k<n;k++){if(ax)tI_seg(c,q.f,0,k/n,1,k/n);else tI_seg(c,q.f,k/n,0,k/n,1)}}
  c.strokeStyle=D?'rgba(20,10,20,.4)':'rgba(50,25,10,.38)';c.lineWidth=.8;c.stroke();
  const bands=l===1?[.16,.84]:l===2?[.1,.5,.9]:[.08,.38];
  if(D){/* ribs of bone hooped round the rack */
    c.beginPath();for(const q of sides){const ax=q.f[1]===g.u;for(const s0 of bands)for(const d of[-.035,.035]){const s=s0+d;if(ax)tI_seg(c,q.f,s,0,s,1);else tI_seg(c,q.f,0,s,1,s)}}tI_stroke2(c,BONE2,1.5)}
  else{c.beginPath();for(const q of sides){const ax=q.f[1]===g.u;for(const s of bands){if(ax)tI_seg(c,q.f,s,0,s,1);else tI_seg(c,q.f,0,s,1,s)}}tI_stroke2(c,P.band,2.2)}
  const nf=tI_face(vis,[0,0,1]);if(nf){c.beginPath();for(const s of bands)for(const t of[.2,.5,.8]){const p=tI_fp(nf.f,s,t);tI_dot2(c,p[0],p[1],D?.9:.7)}c.fillStyle=D?BONE:P.bandHi;c.fill()}
  if(D){/* a spine down the rack's upper edge */
    c.beginPath();for(let k=0;k<7;k++){const a=.1+k*.12,p=tI_P(g.o[0]+g.u[0]*a,g.o[1]+g.u[1]*a,g.o[2]+g.wz*.8);c.moveTo(p[0]+1.7,p[1]-.4);c.ellipse(p[0],p[1]-.4,1.7,1.2,-.6,0,TAU)}c.fillStyle=BONE2;c.fill();c.strokeStyle=OUT;c.lineWidth=.9;c.stroke()}
  tI_mouth(c,g,P,tI_face(vis,g.A),.07);
  return vis}
/* the honeycomb on the mouth face mf (inset k): a frame, the dark face, the tube rims and holes */
function tI_mouth(c,g,P,mf,k){if(!mf)return;const f=mf.f;
  c.beginPath();tI_quad(c,f,k,k*.9,1-k,1-k*.9);c.fillStyle=P.rackFace;c.fill();
  {c.beginPath();tI_quad(c,f);tI_quad(c,f,k,k*.9,1-k,1-k*.9);c.fillStyle=P.D?'#2a2024':P.band;c.fill('evenodd')}
  const rp=tI_P(g.R[0],g.R[1],0),zp=tI_P(0,0,1),rad=Math.min(g.wr/g.rows*.82,g.wz/g.cols)*.42;
  const ring=(s)=>{c.beginPath();for(let i=0;i<g.rows;i++)for(let j=0;j<g.cols;j++){const h=tI_hole(g,i,j),q=tI_P(h[0],h[1],h[2]);c.save();c.transform(rp[0],rp[1],zp[0],zp[1],q[0],q[1]);c.moveTo(rad*s,0);c.arc(0,0,rad*s,0,TAU);c.restore()}};
  ring(1.22);c.fillStyle=P.holeRim;c.fill();ring(.95);c.fillStyle=P.hole;c.fill()}
/* the dragon's head round the mouth (a skull in the dark), drawn in the planes of the rack's sides (a along the rack, r across from its upper edge);
   its jaws frame the honeycomb, far side first (behind the rack), near side after */
function tI_dUp(c,L,W){c.moveTo(L-17,-1);c.quadraticCurveTo(L-15,-7.5,L-7,-8);c.quadraticCurveTo(L,-7.5,L+5,-6.5);c.quadraticCurveTo(L+9,-10,L+12.5,-6.5);
  c.quadraticCurveTo(L+14,-2,L+11.5,1);c.lineTo(L+4,W*.2);c.quadraticCurveTo(L-2,W*.3,L-7,W*.5);c.quadraticCurveTo(L-12,W*.36,L-17,W*.3);c.closePath()}
function tI_dLo(c,L,W){c.moveTo(L-7,W*.52);c.quadraticCurveTo(L,W*.6,L+7.5,W*.72);c.quadraticCurveTo(L+10,W+1,L+5.5,W+3.6);c.quadraticCurveTo(L-4,W+6.5,L-15,W+4.5);
  c.quadraticCurveTo(L-17.5,W*.8,L-17,W*.3);c.lineTo(L-12,W*.42);c.closePath()}
function tI_dHorn(c,L,k){c.moveTo(L-9,-6.5);c.quadraticCurveTo(L-11,-14,L-15+k,-19);c.lineTo(L-12+k,-23);c.lineTo(L-16.5+k,-21);c.quadraticCurveTo(L-19+k,-25,L-18+k,-30);
  c.quadraticCurveTo(L-22+k,-26,L-21+k,-21);c.quadraticCurveTo(L-19,-13,L-15,-4.5);c.closePath()}
function tI_dragonFar(c,g,P){const L=g.L,W=g.wr,D=P.D;c.lineJoin='round';
  c.beginPath();tI_side(c,g,-2.5,()=>{tI_dUp(c,L,W);tI_dLo(c,L,W);tI_dHorn(c,L,2)});c.fillStyle=D?'#8a8270':'#8a2620';c.fill();c.strokeStyle=OUT;c.lineWidth=1.5;c.stroke()}
function tI_dragon(c,g,P,lx){const L=g.L,W=g.wr,D=P.D,z=g.wz+2.5;c.lineJoin='round';c.lineCap='round';
  /* inside the open mouth */
  c.beginPath();tI_side(c,g,z,()=>{c.moveTo(L-7.5,W*.51);c.lineTo(L+.5,W*.22);c.lineTo(L+.5,W*.66);c.closePath()});c.fillStyle=D?'#2a0606':'#4a0e0c';c.fill();
  /* the jaws and the skull */
  c.beginPath();tI_side(c,g,z,()=>{tI_dUp(c,L,W);tI_dLo(c,L,W)});c.fillStyle=P.jaw;c.fill();c.strokeStyle=OUT;c.lineWidth=1.7;c.stroke();
  /* shade under the brow and along the jaw's underside */
  c.beginPath();tI_side(c,g,z,()=>{c.moveTo(L-15,W+4.4);c.quadraticCurveTo(L-4,W+6.2,L+5.5,W+3.4);c.quadraticCurveTo(L+2,W+2.4,L-4,W+3);c.quadraticCurveTo(L-10,W+2.6,L-15,W+2.2);c.closePath();
    c.moveTo(L-16,W*.28);c.quadraticCurveTo(L-12,W*.35,L-7.5,W*.49);c.lineTo(L-9,W*.36);c.closePath()});c.fillStyle=D?'rgba(60,40,30,.35)':'rgba(60,8,8,.35)';c.fill();
  /* fangs */
  c.beginPath();tI_side(c,g,z,()=>{for(let k=0;k<4;k++){const a=L+10-k*2.6,r=lerp(1,W*.2,k/3.2)+k*.15;c.moveTo(a,r-.6);c.lineTo(a-.7,r+3.4-(k%2)*1.2);c.lineTo(a-1.8,r)}
    for(let k=0;k<3;k++){const a=L+6.5-k*3,r=lerp(W*.72,W*.6,k/2.4);c.moveTo(a,r+.5);c.lineTo(a-.5,r-3+(k%2)*.9);c.lineTo(a-1.8,r+.4)}});
  c.fillStyle=D?BONE:'#fff6dc';c.fill();c.strokeStyle=OUT;c.lineWidth=.8;c.stroke();
  /* scales on the cheek and the jaw (cracks and a nasal hole in the dark) */
  c.beginPath();tI_side(c,g,z,()=>{if(D){c.moveTo(L-13,-6);c.lineTo(L-10,-2.5);c.lineTo(L-12,1);c.moveTo(L-3,W+4);c.lineTo(L-1,W+1.5);c.lineTo(L+1,W+2.5);c.moveTo(L-14,W*.6);c.lineTo(L-11,W*.75)}
    else{for(let k=0;k<3;k++){const a=L-14+k*3.4;c.moveTo(a-1.7,W*.5);c.arc(a,W*.5,1.7,Math.PI,0);c.moveTo(a+1.7-1.7,W*.5+2.6);c.arc(a+1.7,W*.5+2.6,1.7,Math.PI,0)}
      c.moveTo(L-14,W+2.8);c.quadraticCurveTo(L-4,W+4.6,L+5,W+2.2)}});
  c.strokeStyle=D?'rgba(40,20,20,.75)':P.jaw2;c.lineWidth=1;c.stroke();
  c.beginPath();tI_side(c,g,z,()=>{c.moveTo(L+11.8,-4.2);c.ellipse(L+10.8,-4.2,1,1.4,0,0,TAU);if(D){c.moveTo(L+9.4,-5);c.ellipse(L+8.6,-5,.8,1.2,0,0,TAU)}});c.fillStyle=D?'#120608':'#3a0c0a';c.fill();
  /* the brow over the eye, the eye (an empty socket in the dark) */
  c.beginPath();tI_side(c,g,z,()=>{c.moveTo(L-12,-6.2);c.quadraticCurveTo(L-5,-10.5,L+1.5,-6.2);c.quadraticCurveTo(L-4,-6.6,L-7,-4.4);c.quadraticCurveTo(L-10,-5.4,L-12,-6.2);c.closePath()});
  c.fillStyle=D?BONE2:P.jaw2;c.fill();c.strokeStyle=OUT;c.lineWidth=1;c.stroke();
  c.beginPath();tI_side(c,g,z,()=>{c.moveTo(L-1.5,-3);c.quadraticCurveTo(L-4.5,-6.2,L-8.5,-3.4);c.quadraticCurveTo(L-5,-.6,L-1.5,-3);c.closePath()});c.fillStyle=D?'#120608':'#ffd84a';c.fill();c.strokeStyle=OUT;c.lineWidth=1.1;c.stroke();
  c.beginPath();tI_side(c,g,z,()=>{if(D){c.moveTo(L-3.6,-3.4);c.ellipse(L-4.6,-3.4,1,1.1,0,0,TAU)}else{c.moveTo(L-4.6,-5.4);c.lineTo(L-4,-3.4);c.lineTo(L-4.6,-1.6);c.lineTo(L-5.2,-3.4);c.closePath()}});c.fillStyle=D?'#ff4a2a':'#3a0c0a';c.fill();
  /* the antler horn, the cheek frill, the mane down the neck */
  c.beginPath();tI_side(c,g,z,()=>{tI_dHorn(c,L,0);c.moveTo(L-14,W*.45);c.lineTo(L-24,W*.2);c.lineTo(L-19,W*.55);c.lineTo(L-26,W*.62);c.lineTo(L-17,W*.85);c.closePath()});
  c.fillStyle=D?BONE:P.jaw2;c.fill();c.strokeStyle=OUT;c.lineWidth=1.2;c.stroke();
  c.beginPath();tI_side(c,g,g.wz*.75,()=>{for(let k=0;k<4;k++){const a=L-19-k*6.5;c.moveTo(a,.3);c.quadraticCurveTo(a-2,-4,a-6.5,-6+k*.9);c.quadraticCurveTo(a-4.6,-2.6,a-4,.3);c.closePath()}});c.fillStyle=D?BONE2:P.jaw2;c.fill();c.strokeStyle=OUT;c.lineWidth=1.1;c.stroke();
  /* a whisker (living) */
  if(!D){c.beginPath();tI_side(c,g,z+.5,()=>{c.moveTo(L+9,.5);c.bezierCurveTo(L+4,W*.5,L+1,W+9,L-10,W+9.5)});tI_stroke2(c,P.jaw2,1.2)}}

/* a crate (of rockets), a keg, a bundle of rockets */
function tI_crate(c,X,Z,w,h,d,P,lx,Y){Y=Y||0;const vis=tI_box(c,[X,Y,Z],[w,0,0],[0,h,0],[0,0,d],P.D?'#4a3c3a':'#a8743e',lx,1.4);
  c.beginPath();for(const q of vis){if(q.n[1]>.5){tI_seg(c,q.f,.5,0,.5,1)}else{tI_seg(c,q.f,0,0,1,1);tI_seg(c,q.f,1,0,0,1)}}
  c.strokeStyle=P.D?'rgba(0,0,0,.45)':'rgba(70,35,10,.5)';c.lineWidth=.9;c.stroke();return vis}
function tI_keg(c,x,y,s,P){c.save();c.translate(x,y);c.scale(s,s);
  c.beginPath();c.moveTo(-5,0);c.quadraticCurveTo(-7,-7,-5,-14);c.lineTo(5,-14);c.quadraticCurveTo(7,-7,5,0);c.ellipse(0,0,5,1.8,0,0,Math.PI);c.closePath();c.fillStyle=P.D?'#4a3a36':'#a8723f';c.fill();c.strokeStyle=OUT;c.lineWidth=1.5;c.stroke();
  c.beginPath();c.moveTo(1.5,-13.6);c.lineTo(2,1.4);c.lineTo(5,0);c.quadraticCurveTo(7,-7,5,-14);c.closePath();c.fillStyle='rgba(40,20,10,.3)';c.fill();
  c.beginPath();for(const yy of[-3,-11]){c.moveTo(-6.2,yy);c.quadraticCurveTo(0,yy+2.6,6.2,yy)}tI_stroke2(c,P.D?'#6a4a3a':'#5d6678',1.3);
  ell(c,0,-14,5,1.8);c.fillStyle=P.D?'#2a2024':'#4a3020';c.fill();c.strokeStyle=OUT;c.lineWidth=1.2;c.stroke();
  c.restore()}
/* an open coffin stood on end (the dead cart's keg), lit green inside */
function tI_coffinUp(c,x,y,P){c.save();c.translate(x,y);c.lineJoin='round';
  poly(c,[-4,0,4,0,6.5,-16,4,-24,-4,-24,-6.5,-16]);c.fillStyle='#4a3a36';c.fill();c.strokeStyle=OUT;c.lineWidth=1.5;c.stroke();
  poly(c,[-2.8,-1.6,2.8,-1.6,4.8,-15.6,2.8,-22,-2.8,-22,-4.8,-15.6]);c.fillStyle='#14301a';c.fill();
  c.beginPath();c.moveTo(-1,-12);c.lineTo(1,-12);c.moveTo(0,-14);c.lineTo(0,-8);c.strokeStyle='rgba(140,255,130,.5)';c.lineWidth=1;c.stroke();
  c.beginPath();c.moveTo(4.2,-1);c.lineTo(6.2,-16);c.lineTo(4.2,-23);c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=1.6;c.stroke();
  c.restore()}
/* rockets standing in a keg or lying on a crate: [x0,y0,x1,y1] tail to head; iron heads (skulls in the dark) */
function tI_bundle(c,list,P){c.lineCap='round';
  c.beginPath();for(const b of list){c.moveTo(b[0],b[1]);c.lineTo(b[2],b[3])}tI_stroke2(c,P.D?BONE2:'#c9a46a',1.1);
  c.beginPath();for(const b of list){const dx=b[2]-b[0],dy=b[3]-b[1],m=Math.hypot(dx,dy),ux=dx/m,uy=dy/m;c.moveTo(b[2]-ux*7.5,b[3]-uy*7.5);c.lineTo(b[2]-ux*2.6,b[3]-uy*2.6)}
  tI_stroke2(c,P.tube,2.6);
  c.beginPath();for(const b of list){const dx=b[2]-b[0],dy=b[3]-b[1],m=Math.hypot(dx,dy),ux=dx/m,uy=dy/m;
    if(P.D)tI_dot2(c,b[2]-ux*.6,b[3]-uy*.6,1.8);else{c.moveTo(b[2]+ux*1.6,b[3]+uy*1.6);c.lineTo(b[2]-ux*2.6-uy*1.6,b[3]-uy*2.6+ux*1.6);c.lineTo(b[2]-ux*2.6+uy*1.6,b[3]-uy*2.6-ux*1.6);c.closePath()}}
  c.fillStyle=P.head;c.fill();c.strokeStyle=OUT;c.lineWidth=.9;c.stroke()}

/* a man (a skeleton in the dark), feet at (x,y), facing dir (1 right); the body (still) and the head (live: he breathes) are drawn apart */
function tI_body(c,x,y,s,dir,P,kind){c.save();c.translate(x,y);c.scale(s*dir,s);c.lineJoin='round';c.lineCap='round';
  if(P.D){c.beginPath();c.moveTo(-2.2,-8);c.lineTo(-2.8,-.5);c.moveTo(2.2,-8);c.lineTo(2.8,-.5);tI_stroke2(c,BONE2,1.6);
    c.beginPath();rrp(c,-5,-1.6,3.8,1.8,.8);rrp(c,1.4,-1.6,3.8,1.8,.8);c.fillStyle=BONE2;c.fill();
    poly(c,[-5.6,-19,5.6,-19,6.8,-6,4.4,-8.6,2.6,-5,.4,-8,-2,-5.2,-4.4,-8.4,-6.8,-6]);c.fillStyle=kind===2?'#4a1a1c':P.coat;c.fill();c.strokeStyle=OUT;c.lineWidth=1.4;c.stroke();
    c.beginPath();for(const yy of[-16.6,-14.6,-12.6]){c.moveTo(-3.6,yy);c.quadraticCurveTo(-.4,yy+1.3,2.8,yy)}c.moveTo(-.4,-18);c.lineTo(-.4,-10.8);c.strokeStyle=BONE;c.lineWidth=1.1;c.stroke()}
  else{c.beginPath();rrp(c,-4.2,-8.5,3.6,8.5,1.4);rrp(c,.7,-8.5,3.6,8.5,1.4);c.fillStyle='#4a3f4f';c.fill();c.strokeStyle=OUT;c.lineWidth=1.3;c.stroke();
    c.beginPath();rrp(c,-5.4,-2.6,4.6,2.8,1.1);rrp(c,.3,-2.6,4.8,2.8,1.1);c.fillStyle='#2b2130';c.fill();
    c.beginPath();c.moveTo(-5.4,-19);c.lineTo(5.4,-19);c.quadraticCurveTo(6.6,-12,7,-6.5);c.lineTo(-7,-6.5);c.quadraticCurveTo(-6.6,-12,-5.4,-19);c.closePath();c.fillStyle=kind===2?P.coat2==='#e0b040'?'#7a2620':'#5a6a3a':P.coat;c.fill();c.strokeStyle=OUT;c.lineWidth=1.5;c.stroke();
    c.beginPath();c.moveTo(1.6,-18.6);c.lineTo(5.4,-18.6);c.quadraticCurveTo(6.6,-12,7,-6.8);c.lineTo(2,-6.8);c.closePath();c.fillStyle='rgba(20,10,30,.22)';c.fill();
    c.beginPath();c.moveTo(-6.2,-10.6);c.lineTo(6.2,-10.6);c.strokeStyle=P.coat2;c.lineWidth=1.8;c.stroke()}
  c.restore()}
function tI_head(c,x,y,s,dir,P,t,kind){const br=Math.sin(t*2.3+kind*1.7)*.45;c.save();c.translate(x,y-br*s);c.scale(s*dir,s);c.lineJoin='round';
  if(P.D){ell(c,.2,-22.8,4.3,4.4);c.fillStyle=BONE;c.fill();c.strokeStyle=OUT;c.lineWidth=1.3;c.stroke();
    c.beginPath();c.moveTo(-2.6,-19.6);c.lineTo(3.8,-19.6);c.lineTo(3.2,-17.4);c.lineTo(-2,-17.4);c.closePath();c.fillStyle=BONE2;c.fill();c.stroke();
    c.beginPath();c.ellipse(-.2,-22.6,1.2,1.5,0,0,TAU);c.moveTo(3.8,-22.6);c.ellipse(2.7,-22.6,1.1,1.4,0,0,TAU);c.fillStyle='#1b0b0e';c.fill();
    c.beginPath();tI_dot2(c,-.2,-22.4,.55);tI_dot2(c,2.7,-22.4,.5);c.fillStyle=P.l>=3?'#ff5a3a':'#9aff8a';c.fill();
    c.beginPath();c.moveTo(-5,-21);c.quadraticCurveTo(-6,-28.6,.4,-28.8);c.quadraticCurveTo(6.4,-28.2,5.2,-21.6);c.lineTo(3.8,-24.6);c.quadraticCurveTo(3.4,-26.6,.2,-26.8);c.quadraticCurveTo(-3.8,-26.4,-4,-21.6);c.closePath();c.fillStyle=P.hat;c.fill();c.strokeStyle=OUT;c.lineWidth=1.1;c.stroke()}
  else{ell(c,.4,-23.2,4.5,4.5);c.fillStyle=P.skin;c.fill();c.strokeStyle=OUT;c.lineWidth=1.4;c.stroke();
    c.beginPath();c.ellipse(2.5,-23.6,.75,.95,0,0,TAU);c.fillStyle='#1b1020';c.fill();
    if(kind===1){c.beginPath();c.moveTo(-4.4,-22);c.quadraticCurveTo(-4.2,-17.2,0,-17.8);c.quadraticCurveTo(3.4,-18.2,4.6,-21);c.quadraticCurveTo(1.6,-20.4,-.2,-21.6);c.closePath();c.fillStyle='#6b4a2e';c.fill();c.strokeStyle=OUT;c.lineWidth=1;c.stroke()}
    c.beginPath();c.arc(.4,-25,5,Math.PI*1.02,Math.PI*1.98);c.closePath();
    if(kind===2){c.moveTo(-5.2,-25.8);c.lineTo(6,-25.8);c.lineTo(6,-24.4);c.lineTo(-5.2,-24.4);c.closePath()}
    else{c.moveTo(-6.6,-25.4);c.quadraticCurveTo(.4,-23,7.4,-25.4);c.quadraticCurveTo(.4,-27.2,-6.6,-25.4);c.closePath()}
    c.fillStyle=kind===2?P.coat:P.hat;c.fill();c.strokeStyle=OUT;c.lineWidth=1.2;c.stroke()}
  c.restore()}

/* the rockets in the tubes (a little skull for a head in the dark); group k = (row*cols+col) % n slides back out as its reload ends */
function tI_rockets(c,g,P,ph,n,t,burn){const A=g.A,list=[],E0=g.l>=3?2.6:6;
  for(let i=0;i<g.rows;i++)for(let j=0;j<g.cols;j++){const k=(i*g.cols+j)%n,p=ph[k];if(p<.7)continue;list.push([tI_hole(g,i,j),Math.min(1,(p-.7)/.3),((i+j)%2)*(g.l>=3?.8:1.6)])}
  if(!list.length)return 0;
  const seg=(h,a)=>tI_P(h[0]+A[0]*a,h[1]+A[1]*a,h[2]);
  c.beginPath();for(const r of list){const a=seg(r[0],-1),b=seg(r[0],(E0+r[2])*r[1]);c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1])}
  c.strokeStyle=OUT;c.lineWidth=3.8;c.stroke();c.strokeStyle=P.tube;c.lineWidth=2.3;c.stroke();
  c.beginPath();for(const r of list){const a=seg(r[0],(E0+r[2])*r[1]-1.7),b=seg(r[0],(E0+r[2])*r[1]-1);c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1])}if(g.l<3){c.strokeStyle=P.tube2;c.lineWidth=2.1;c.stroke()}
  const tips=[];
  c.beginPath();for(const r of list){const e=(E0+r[2])*r[1],b=seg(r[0],e),tp=seg(r[0],e+3.6),dx=tp[0]-b[0],dy=tp[1]-b[1],m=Math.hypot(dx,dy)||1,px=-dy/m*1.6,py=dx/m*1.6;tips.push(tp);
    if(P.D)tI_dot2(c,(b[0]+tp[0])/2,(b[1]+tp[1])/2,1.75);else{c.moveTo(tp[0],tp[1]);c.lineTo(b[0]+px,b[1]+py);c.lineTo(b[0]-px,b[1]-py);c.closePath()}}
  c.fillStyle=P.head;c.fill();c.strokeStyle=OUT;c.lineWidth=.9;c.stroke();
  if(P.D){c.beginPath();for(const r of list){const e=(E0+r[2])*r[1],b=seg(r[0],e+1.8);tI_dot2(c,b[0]-.6,b[1]+.2,.5);tI_dot2(c,b[0]+.6,b[1]+.2,.5)}c.fillStyle=P.holeRim;c.fill()}
  if(burn){c.beginPath();let i=0;for(const tp of tips){i++;if(i%2)continue;const f=.7+.3*Math.sin(t*13+i*2.1),x=tp[0],y=tp[1];c.moveTo(x-1.3,y+.6);c.quadraticCurveTo(x-1.5,y-2,x+Math.sin(t*9+i)*.7,y-2.6-f*1.8);c.quadraticCurveTo(x+1.5,y-2,x+1.3,y+.6);c.closePath()}
    c.fillStyle=P.flame[0];c.fill()}
  return list.length}

/* ---------- one look ---------- */
function tI_draw(c,l,st,D){const t=st.t||0,fire=clamp(st.fire||0,0,1),q=st.q||{},F=q.face===-1?-1:1,fk=F<0?'L':'R',P=tI_pal(l,D),g=tI_geo(l),n=l+1;
  const ph=[];for(let i=0;i<6;i++){const v=q.ph&&q.ph[i]!=null?+q.ph[i]:(fire>0?0:1);ph.push(clamp(v||0,0,1))}
  const Y0=g.Y0,WR=g.WR,gx=g.gx,gy=g.gy;
  /* the ground under the cart: a timber platform (L2) or a stone dais (L3), and what stands behind the cart */
  if(l>=2)tw_still(c,'base'+fk,x=>{x.scale(F,1);x.lineJoin='round';x.lineCap='round';
    if(l===2){const v=tI_box(x,[-32,0,-15],[62,0,0],[0,Y0,0],[0,0,28],P.deck,F,1.8);const tp=tI_face(v,[0,1,0]),fr=tI_face(v,[0,0,1]);
      x.beginPath();if(tp)for(let k=1;k<7;k++)tI_seg(x,tp.f,k/7,0,k/7,1);x.strokeStyle=D?'rgba(0,0,0,.45)':'rgba(60,30,10,.4)';x.lineWidth=.9;x.stroke();
      if(fr){x.beginPath();for(let k=0;k<3;k++){tI_seg(x,fr.f,k/3+.02,0,(k+1)/3-.02,1);tI_seg(x,fr.f,k/3+.02,1,(k+1)/3-.02,0)}tI_stroke2(x,D?'#2a2024':'#6b4426',1.4);
        x.beginPath();for(let k=0;k<=3;k++)tI_seg(x,fr.f,Math.max(.012,Math.min(.988,k/3)),0,Math.max(.012,Math.min(.988,k/3)),1);tI_stroke2(x,D?'#3a2e2c':'#7a5230',2.4)}
      if(D){const p=tI_P(-22,Y0,13),p2=tI_P(18,Y0,13);tI_skulls(x,[[p[0],p[1]+3.4,2.2],[p2[0],p2[1]+3.4,2.2]],BONE2)}
      /* the flag pole at the back */
      const b=tI_P(-28,Y0,-11);x.beginPath();x.moveTo(b[0],b[1]);x.lineTo(b[0],b[1]-44);tI_stroke2(x,D?'#2a2024':'#6b4426',1.6);
      if(D){tI_skulls(x,[[b[0],b[1]-46,2.4]],BONE)}else{x.beginPath();tI_dot2(x,b[0],b[1]-45,1.6);x.fillStyle='#e0b040';x.fill();x.strokeStyle=OUT;x.lineWidth=1;x.stroke()}}
    else{const v=tI_box(x,[-34,0,-16],[66,0,0],[0,Y0,0],[0,0,30],P.stone,F,1.8);const tp=tI_face(v,[0,1,0]),fr=tI_face(v,[0,0,1]);
      x.beginPath();if(fr){for(let k=1;k<7;k++){tI_seg(x,fr.f,k/7,(k%2)*.5,k/7,.5+(k%2)*.5)}tI_seg(x,fr.f,0,.5,1,.5)}x.strokeStyle='rgba(43,33,48,.35)';x.lineWidth=1;x.stroke();
      if(tp){x.beginPath();tI_quad(x,tp.f,.05,.1,.95,.9);x.fillStyle=D?'#3a0c0e':'#8e2a24';x.fill();x.strokeStyle=D?'#7a3a2a':'#e0b040';x.lineWidth=1.3;x.stroke();
}
      if(fr&&!D){x.beginPath();tI_seg(x,fr.f,0,.04,1,.04);x.strokeStyle='#e0b040';x.lineWidth=1.4;x.stroke()}
      if(fr&&D){const s=[];for(let k=0;k<4;k++){const p=tI_fp(fr.f,.15+k*.24,.55);s.push([p[0],p[1]-1,2])}tI_skulls(x,s,BONE2,'#3a0606')}
      /* the brazier stands at the back corners */
      const bs=[tI_P(-27,Y0,-13),tI_P(27,Y0,-13)];x.beginPath();for(const b of bs){x.moveTo(b[0]-4,b[1]);x.lineTo(b[0],b[1]-22);x.lineTo(b[0]+4,b[1]);x.moveTo(b[0],b[1]-22);x.lineTo(b[0],b[1])}tI_stroke2(x,D?'#2a2329':'#4f5566',1.4);
      x.beginPath();for(const b of bs){x.moveTo(b[0]-5.5,b[1]-26);x.lineTo(b[0]+5.5,b[1]-26);x.lineTo(b[0]+3.5,b[1]-21);x.lineTo(b[0]-3.5,b[1]-21);x.closePath()}x.fillStyle=D?'#2a2329':'#e0b040';x.fill();x.strokeStyle=OUT;x.lineWidth=1.3;x.stroke();
      if(D)tI_skulls(x,bs.map(b=>[b[0],b[1]-24.2,1.8]),BONE2,'#ff5a30')}
  });
  /* behind the cart: the flag (L2), the back brazier's fire (L3) */
  c.save();c.scale(F,1);
  if(l===2){const b=tI_P(-28,Y0,-11);if(D){c.beginPath();const fx=b[0]+1,fy=b[1]-42;c.moveTo(fx,fy);for(let i=1;i<=5;i++){const u=i/5;c.lineTo(fx+u*15,fy+Math.sin(t*4+u*4)*1.8*u)}c.lineTo(fx+14,fy+5);c.lineTo(fx+11,fy+8);c.lineTo(fx+8,fy+6);c.lineTo(fx+5,fy+11);c.lineTo(fx,fy+10);c.closePath();c.fillStyle=P.flag;c.fill();c.strokeStyle=OUT;c.lineWidth=1.3;c.stroke()}
    else flag(c,b[0]+1,b[1]-43,t,P.flag,16,10)}
  if(l>=3){for(const k of[0,1]){const b=tI_P(k?27:-27,Y0,-13);tI_fire(c,b[0],b[1]-26,1,t,P,k*2.3)}}
  c.restore();
  /* the cart: far wheel, shafts, bed, the hinge and prop, the rack (in its dragon), the near wheel */
  tw_still(c,'cart'+fk,x=>{x.scale(F,1);x.lineJoin='round';x.lineCap='round';
    const yb=Y0+WR+.5;
    tI_wheel(x,[g.WX,Y0+WR,-g.WZ],WR,P,true);
    const shaft=(z,col)=>{x.beginPath();tI_M(x,[g.bx0+4,yb+2.5,z]);tI_L(x,[-36,Y0+2.5,z+1]);tI_stroke2(x,col,2.3);
      if(D){const a=tI_P(-36,Y0+2.5,z+1);x.beginPath();tI_dot2(x,a[0],a[1]-1.2,1.7);tI_dot2(x,a[0],a[1]+1.2,1.7);x.fillStyle=col;x.fill();x.strokeStyle=OUT;x.lineWidth=.9;x.stroke()}};
    shaft(-g.bz+2,D?BONE2:P.wood2);
    if(D&&l===1){const b=tI_P(-17,yb+4.5,-6);x.beginPath();x.moveTo(b[0],b[1]);x.lineTo(b[0],b[1]-24);x.lineTo(b[0]+6,b[1]-24);tI_stroke2(x,BONE2,1.5);
      x.beginPath();x.moveTo(b[0]+6,b[1]-24);x.lineTo(b[0]+6,b[1]-21);x.strokeStyle=OUT;x.lineWidth=.8;x.stroke();
      x.beginPath();x.moveTo(b[0]+3.6,b[1]-21);x.lineTo(b[0]+8.4,b[1]-21);x.lineTo(b[0]+8,b[1]-14);x.lineTo(b[0]+4,b[1]-14);x.closePath();x.fillStyle='rgba(60,120,60,.35)';x.fill();
      x.moveTo(b[0]+6,b[1]-21);x.lineTo(b[0]+6,b[1]-14);x.strokeStyle='#2a2329';x.lineWidth=1.1;x.stroke();
      tI_skulls(x,[[b[0],b[1]-26,2.3]],BONE)}
    /* the bed (a coffin in the dark), with a rail along its near side */
    const bv=tI_box(x,[g.bx0,yb,-g.bz],[g.bx1-g.bx0,0,0],[0,4.5,0],[0,0,2*g.bz],P.plank,F,1.6);const tp=tI_face(bv,[0,1,0]),sf=tI_face(bv,[0,0,1]);
    if(tp){x.beginPath();if(D){const f=tp.f,pts=[[0,.32],[.22,.04],[1,.18],[1,.82],[.22,.96],[0,.68]];pts.forEach((p,i)=>{const q=tI_fp(f,p[0],p[1]);i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])});x.closePath();x.fillStyle='#5a4a44';x.fill();x.strokeStyle=OUT;x.lineWidth=1.1;x.stroke()}
      else{for(let k=1;k<4;k++)tI_seg(x,tp.f,0,k/4,1,k/4);x.strokeStyle='rgba(50,25,10,.35)';x.lineWidth=.8;x.stroke()}}
    if(sf){x.beginPath();tI_seg(x,sf.f,.02,.5,.98,.5);for(const s of[.12,.88])tI_seg(x,sf.f,s,0,s,1);x.strokeStyle=D?'rgba(0,0,0,.4)':'rgba(50,25,10,.4)';x.lineWidth=.8;x.stroke()}
    /* the prop under the rack and the hinge block */
    const pr=tI_add(tI_add(g.o,g.u,.5),g.v,1);
    x.beginPath();for(const z of[-g.wz/2+3,g.wz/2-3]){tI_M(x,[g.bx1-3,yb+4.5,z]);tI_L(x,[pr[0],pr[1],z])}tI_stroke2(x,P.wood2,2);
    tI_box(x,[g.B[0]-4,yb+4.5,-g.wz/2+1],[8,0,0],[0,Math.max(2,g.B[1]-(yb+4.5)+1),0],[0,0,g.wz-2],P.wood2,F,1.4);
    if(l>=3)tI_dragonFar(x,g,P);
    tI_rack(x,g,P,F);
    if(l>=3)tI_dragon(x,g,P,F);
    else if(D){const nf=tI_P(g.o[0]+g.u[0]*.62+g.v[0]*.5,g.o[1]+g.u[1]*.62+g.v[1]*.5,g.wz/2);tI_skulls(x,[[nf[0],nf[1]-1,l===1?2.8:3.2]],BONE,P.hole)}
    /* the near shaft, the axle and the near wheel */
    shaft(g.bz-2,D?BONE:P.wood);
    x.beginPath();tI_M(x,[g.WX,Y0+WR,-g.WZ]);tI_L(x,[g.WX,Y0+WR,g.WZ+2.6]);tI_stroke2(x,P.tyre,1.8);
    tI_wheel(x,[g.WX,Y0+WR,g.WZ],WR,P,false);
  });
  /* props and the crew's bodies (still) */
  const CS=.84,lx=l===2?26:19,ly=l===2?-5:-1,lt=[gx+10*CS,gy-31*CS];
  tw_still(c,'crew'+fk,x=>{x.scale(F,1);x.lineJoin='round';x.lineCap='round';
    if(l===1){if(D)tI_coffinUp(x,25,6,P);else tI_keg(x,24,6,.95,P);tI_bundle(x,D?[[22,-6,20,-21],[25,-6,25.5,-24],[28,-6,30,-20]]:[[21,-6,19,-20],[24,-6,24,-22],[27,-6,29,-19]],P)}
    else{if(l===2){tI_crate(x,22,4,11,5,8,P,F,0);tI_crate(x,20,-4,10,5,7,P,F,0)}else{tI_crate(x,28,8,9,6,8,P,F,0);tI_bundle(x,[[24,2,34,-3],[25,4.5,35,.5]],P)}
      tI_body(x,lx,ly,CS,-1,P,2)}
    tI_body(x,gx,gy,CS,1,P,1);
    /* the linstock: a pole with the slow match wound on it, held to the fuses */
    x.beginPath();x.moveTo(gx-3*CS,gy+1);x.lineTo(lt[0],lt[1]+1);tI_stroke2(x,D?'#4a3424':'#7c5228',1.5);
    x.beginPath();x.moveTo(gx+1*CS,gy-13.5*CS);x.lineTo(gx+5*CS,gy-13.5*CS);tI_stroke2(x,D?BONE2:P.coat,1.8);
    ell(x,gx+5.6*CS,gy-13.8*CS,1.7,1.7);x.fillStyle=D?BONE2:P.skin;x.fill();x.strokeStyle=OUT;x.lineWidth=1;x.stroke();
    /* the fuses, from the rear of the tubes, tied and hanging to the match */
    const r0=tI_add(tI_add(g.o,g.v,.5),g.A,1.5),fe=[lt[0]+1.5,lt[1]];
    x.beginPath();for(let j=0;j<3;j++){const a=tI_P(r0[0],r0[1],g.o[2]+g.wz*(.25+.25*j));x.moveTo(a[0],a[1]);x.quadraticCurveTo((a[0]+fe[0])/2,Math.max(a[1],fe[1])+5,fe[0],fe[1])}
    x.strokeStyle=D?'#8a7a66':'#3a2a20';x.lineWidth=.9;x.stroke();
  });
  /* ---- live ---- */
  c.save();c.scale(F,1);c.lineJoin='round';c.lineCap='round';
  tI_head(c,gx,gy,CS,1,P,t,1);
  /* the slow match's ember, its thread of smoke */
  const ex=lt[0]+.3,ey=lt[1],em=.6+.4*Math.sin(t*6.3);
  glow(c,ex,ey,9,P.match,.45+.3*em);
  c.beginPath();tI_dot2(c,ex,ey,1.4);c.fillStyle=D?(l>=3?'#ff7a4a':'#b8ff9a'):`rgb(255,${170+em*70|0},90)`;c.fill();
  c.beginPath();c.moveTo(ex,ey-1.5);c.bezierCurveTo(ex-3+Math.sin(t*1.7)*2,ey-6,ex+2,ey-9,ex-1+Math.sin(t*1.3)*2.5,ey-14);c.strokeStyle=`rgba(${P.smoke},.55)`;c.lineWidth=1.1;c.stroke();
  /* the dead cart's lantern of balefire */
  if(D&&l===1){const b=tI_P(-17,g.WR+5,-6);tI_fire(c,b[0]+6,b[1]-14.4,.5,t,P,1.3)}
  /* the rockets in the rack */
  const shown=tI_rockets(c,g,P,ph,n,t,l>=3);
  const m=tI_P(...tI_add(tI_add(tI_add(g.o,g.u,1),g.v,.5),g.w,.5));
  {const ga=(l>=3||D?(shown?.5:.3):0)+.7*fire;if(ga>0)glow(c,m[0],m[1],(l>=3?20:15)+8*fire,P.glow,Math.min(1,ga))}
  /* smoke curling from the dragon's nostrils */
  if(l>=3){const z=g.o[2]+g.wz+2.5,np=tI_P(g.o[0]+g.A[0]*(g.L+10.8)-g.R[0]*4.2,g.o[1]+g.A[1]*(g.L+10.8)-g.R[1]*4.2,z);c.beginPath();
    for(let i=0;i<3;i++){const s=(t*.7+i/3)%1,x=np[0]-1-s*6+Math.sin(t*2+i*2)*1.5,y=np[1]-2-s*14,r=1+s*3.2;c.moveTo(x+r,y);c.arc(x,y,r,0,TAU)}c.fillStyle=`rgba(${P.smoke},.4)`;c.fill()}
  /* the loader hands rockets up while the rack is short of any */
  if(l>=2){let need=1;for(let i=0;i<n;i++)need=Math.min(need,ph[i]);tI_loader(c,lx,ly,CS,P,t,need,m)}
  /* the salvo: a flash at the mouth, fire out of the back of the rack, smoke */
  if(fire>0){const b=tI_P(...tI_add(tI_add(g.o,g.v,.5),g.w,.5)),bk=tI_P(...tI_add(tI_add(tI_add(g.o,g.v,.5),g.w,.5),g.A,-12)),k=1-fire;
    c.beginPath();c.moveTo(b[0]-3,b[1]-1);c.quadraticCurveTo(lerp(b[0],bk[0],.6),lerp(b[1],bk[1],.6)-3,lerp(b[0],bk[0],fire)+0,lerp(b[1],bk[1],fire));c.quadraticCurveTo(lerp(b[0],bk[0],.5)+3,lerp(b[1],bk[1],.5)+2,b[0]+3,b[1]+1);c.closePath();c.fillStyle=P.flame[0];c.fill();
    c.beginPath();for(let i=0;i<6;i++){const a=-1.9+i*.62,r=(3+k*7)*(.75+.08*i);tI_dot2(c,m[0]+Math.cos(a)*(4+k*13)-k*5,m[1]+Math.sin(a)*(3+k*9)-k*7,r)}
    for(let i=0;i<3;i++){tI_dot2(c,lerp(b[0],bk[0],.7+k*.5)-i*3,lerp(b[1],bk[1],.7+k*.5)+i*2-k*4,2.5+k*5)}c.fillStyle=`rgba(${P.smoke},${.8*fire})`;c.fill();
    /* the rockets' trails streaking away up the line of the rack */
    const ap=tI_P(g.A[0],g.A[1],0),aa=Math.atan2(ap[1],ap[0]);c.beginPath();for(let i=0;i<n+2;i++){const a=aa+(i-(n+1)/2)*.13,r0=4+k*30,r1=r0+10+8*fire;c.moveTo(m[0]+Math.cos(a)*r0,m[1]+Math.sin(a)*r0);c.lineTo(m[0]+Math.cos(a)*r1,m[1]+Math.sin(a)*r1)}
    c.strokeStyle=D?P.flame[0]:"#fff3c4";c.lineWidth=1.3*fire+.3;c.stroke()}
  c.restore()}

/* a brazier's fire in a bowl at (x,y) (the bowl's top) */
function tI_fire(c,x,y,s,t,P,ph){const f=.7+.3*Math.sin(t*11+ph)*Math.sin(t*3.7+ph);
  glow(c,x,y-5*s,16*s,P.glow,.45*f+.2);
  c.beginPath();c.moveTo(x-5*s,y);c.quadraticCurveTo(x-6*s,y-7*s,x-1*s+Math.sin(t*7+ph)*s,y-(11+f*4)*s);c.quadraticCurveTo(x+.6*s,y-6*s,x+2*s,y-(8+f*2)*s);c.quadraticCurveTo(x+6*s,y-4*s,x+5*s,y);c.closePath();c.fillStyle=P.flame[0];c.fill();
  c.beginPath();c.moveTo(x-2.6*s,y);c.quadraticCurveTo(x-2.6*s,y-4*s,x,y-(6+f*2)*s);c.quadraticCurveTo(x+2.6*s,y-4*s,x+2.6*s,y);c.closePath();c.fillStyle=P.flame[1];c.fill()}
/* the loader (a skeleton in the dark) on his crate facing the rack: body still; head, arms and the rocket he lifts live.
   need = the least loaded tube group (1 = full: he waits with a rocket at his chest) */
function tI_loader(c,x,y,s,P,t,need,m){const D=P.D,u=need>=1?0:swing(clamp((need*3)%1*1.4,0,1)),sx=x-1.2*s,sy=y-16.5*s;
  const hx=lerp(x-5*s,x-9*s,u),hy=lerp(y-12*s,y-30*s,u);
  tI_head(c,x,y,s,-1,P,t,2);
  /* the rocket in his hands, pointing up at the mouth */
  const ax=m[0]-hx,ay=m[1]-hy,am=Math.hypot(ax,ay)||1,ux=lerp(-.3,ax/am,u*.7+.3),uy=lerp(-1,ay/am,u*.7+.3),um=Math.hypot(ux,uy),dx=ux/um,dy=uy/um;
  const x0=hx-dx*8,y0=hy-dy*8,x1=hx+dx*8,y1=hy+dy*8,px=-dy*1.7,py=dx*1.7;
  c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.strokeStyle=OUT;c.lineWidth=2.4;c.stroke();
  c.beginPath();c.moveTo(x1-dx*7,y1-dy*7);c.lineTo(x1-dx*2.2,y1-dy*2.2);tI_stroke2(c,P.tube,2.4);
  c.beginPath();if(D)tI_dot2(c,x1,y1,1.8);else{c.moveTo(x1+dx*2,y1+dy*2);c.lineTo(x1-dx*2.2+px,y1-dy*2.2+py);c.lineTo(x1-dx*2.2-px,y1-dy*2.2-py);c.closePath()}c.fillStyle=P.head;c.fill();
  /* his arms, the hands in round caps */
  c.beginPath();c.moveTo(sx,sy);c.lineTo(hx,hy);c.moveTo(sx+2.4*s,sy+.5);c.lineTo(hx+1.6,hy+2);c.strokeStyle=OUT;c.lineWidth=D?3.4:4.2;c.stroke();
  c.strokeStyle=D?BONE2:P.l>=3?'#7a2620':'#5a6a3a';c.lineWidth=D?1.4:2.2;c.stroke();
  c.beginPath();tI_dot2(c,hx,hy,1.25);tI_dot2(c,hx+1.6,hy+2,1.2);c.fillStyle=D?BONE2:P.skin;c.fill()}

TOWER_ART.gallery=function(c,l,st){st=st||{};if(l>=3&&st.br==='b')return ballistaArt(c,st,false);c.save();try{tI_draw(c,l,st,false)}finally{c.restore()}};
DTOWER_ART.gallery=function(c,l,st){st=st||{};if(l>=3&&st.br==='b')return ballistaArt(c,st,true);c.save();try{tI_draw(c,l,st,true)}finally{c.restore()}};

/* ---------- the rocket arrow in flight (SHOT_ART.rocket): tip at the origin, flying along +x. p.t = seconds since launch, p.fire = burning (3a),
   p.storm = part of the rain of fire. In the dark a bone shaft, a skull head and a balefire jet (red when burning). At most 10 draw calls;
   flipped when the frame shows it upside down. */
SHOT_ART.rocket=function(c,p,D){p=p||{};const t=p.t||0,fire=!!p.fire||!!p.storm,st=!!p.storm,m=c.getTransform(),fl=m.c+m.d<0,lj=c.lineJoin,lc=c.lineCap;
  c.save();if(fl)c.scale(1,-1);c.lineJoin='round';c.lineCap='round';
  const red=D&&fire,jet=D?(red?['rgba(255,70,35,.9)','#ffc28a']:['rgba(100,255,100,.85)','#e6ffd2']):['rgba(255,140,40,.92)','#fff0a0'];
  /* smoke puffs trailing */
  c.beginPath();for(let i=0;i<4;i++){const s=(t*2.6+i/4)%1,x=-16-s*(st?30:22)-i*.5,y=Math.sin(t*7+i*2.3)*1.4*s-s*1.2,r=1+s*(st?4.2:3.2);c.moveTo(x+r,y);c.arc(x,y,r,0,TAU)}
  c.fillStyle=D?(red?'rgba(70,30,30,.5)':'rgba(60,80,60,.5)'):'rgba(225,220,215,.55)';c.fill();
  /* the shaft and its fletching */
  c.beginPath();c.moveTo(-11,0);c.lineTo(-25,0);c.strokeStyle=OUT;c.lineWidth=2.4;c.stroke();c.strokeStyle=D?BONE2:'#c9a46a';c.lineWidth=1.1;c.stroke();
  c.beginPath();c.moveTo(-21,0);c.lineTo(-25.5,-2.6);c.lineTo(-26,0);c.lineTo(-25.5,2.6);c.closePath();c.fillStyle=D?'#4a3f3a':'#efe6d6';c.fill();
  /* the jet from the back of the rocket */
  const f=.75+.25*Math.sin(t*40),L=(st?11:7.5)*f;
  c.beginPath();c.moveTo(-10.5,-1.6);c.quadraticCurveTo(-12-L*.5,-2.2,-11-L,Math.sin(t*31)*.6);c.quadraticCurveTo(-12-L*.5,2.2,-10.5,1.6);c.closePath();c.fillStyle=jet[0];c.fill();
  c.beginPath();c.moveTo(-10.5,-.8);c.quadraticCurveTo(-11.5-L*.25,-1,-11-L*.55,0);c.quadraticCurveTo(-11.5-L*.25,1,-10.5,.8);c.closePath();c.fillStyle=jet[1];c.fill();
  /* the rocket (a paper tube; a black tube banded with bone in the dark) */
  c.beginPath();rrp(c,-11.5,-1.8,8,3.6,1.2);c.fillStyle=D?(red?'#4a1012':'#2e3a2a'):'#c8402e';c.fill();
  if(D){/* the skull */c.beginPath();c.moveTo(1.2,0);c.arc(-1.4,-.3,2.6,0,TAU);c.moveTo(-3.6,1.6);c.lineTo(-.4,2.5);c.lineTo(-.2,1.2);c.fillStyle=BONE;c.fill()}
  else{c.beginPath();c.moveTo(1,0);c.lineTo(-4.8,-2.6);c.lineTo(-3.8,0);c.lineTo(-4.8,2.6);c.closePath();c.fillStyle='#d6dde6';c.fill()}
  c.beginPath();rrp(c,-11.5,-1.8,8,3.6,1.2);if(D){c.moveTo(1.2,-.3);c.arc(-1.4,-.3,2.6,0,TAU)}else{c.moveTo(1,0);c.lineTo(-4.8,-2.6);c.lineTo(-3.8,0);c.lineTo(-4.8,2.6);c.closePath()}c.strokeStyle=OUT;c.lineWidth=.8;c.stroke();
  if(fire){/* the burning head */const g=.7+.3*Math.sin(t*23);c.beginPath();c.moveTo(.6,-1.4);c.quadraticCurveTo(-2,-4.5-g*1.5,-7.5-g*2,-3.4);c.quadraticCurveTo(-4.5,-1.2,-5.4,.4);c.quadraticCurveTo(-2,1.8,.6,1.2);c.closePath();c.fillStyle=D?'rgba(255,60,30,.92)':'rgba(255,120,30,.9)';c.fill()}
  else{c.beginPath();if(D){c.moveTo(-2.2,-.6);c.arc(-2.4,-.6,.75,0,TAU);c.moveTo(-.2,-.6);c.arc(-.4,-.6,.7,0,TAU);c.fillStyle='#9aff8a';c.fill()}else{c.moveTo(-6,-1.8);c.lineTo(-6,1.8);c.moveTo(-9.4,-1.8);c.lineTo(-9.4,1.8);c.strokeStyle='#efe2b8';c.lineWidth=1.1;c.stroke()}}
  c.restore();c.lineJoin=lj;c.lineCap=lc};

/* ---------- SPELL_ART: the eight spells on the field (ground, air and screen layers, drawn from G.spfx by 0487-spells.js), and the militia standard (levy) ---------- */
/* ================= spell effects =================
   SPELL_ART[id](c,f,layer): layer 'ground' (under walkers), 'air' (over everything), 'screen' (hour only).
   f = {t, dur, r, rank, dead, seed, dir, h, top}. No Math.random: everything varies by f.seed and f.t.
   TOWER_ART.levy / DTOWER_ART.levy: the militia's war standard planted in the road. */
var SPELL_ART=window.SPELL_ART||(window.SPELL_ART={});
function tJ_h(n){const s=Math.sin(n*91.3458+17.17)*43758.5453;return s-Math.floor(s)}
function tJ_c(x){return x<0?0:x>1?1:x}
function tJ_out(u){u=tJ_c(u);return 1-(1-u)*(1-u)*(1-u)}
function tJ_back(u){u=tJ_c(u);const v=u-1;return 1+3.2*v*v*v+2.2*v*v}
function tJ_mix(a,b,u,al){return 'rgba('+Math.round(a[0]+(b[0]-a[0])*u)+','+Math.round(a[1]+(b[1]-a[1])*u)+','+Math.round(a[2]+(b[2]-a[2])*u)+','+(al==null?1:al)+')'}
function tJ_glowE(c,x,y,r,rgb,a,sy){if(a<=.004)return;c.save();c.translate(x,y);c.scale(1,sy);glow(c,0,0,r,rgb,Math.min(1,a));c.restore()}
function tJ_wrap(fn){return function(c,f,layer){f=f||{};c.save();c.lineJoin='round';c.lineCap='round';try{fn(c,f,layer)}finally{c.restore()}}}
/* a tapered ribbon around a polyline p with half-widths w */
function tJ_ribbon(c,p,w){const n=p.length;if(n<2)return;const L=[],R=[];
  for(let i=0;i<n;i++){const a=p[Math.max(0,i-1)],b=p[Math.min(n-1,i+1)];let tx=b[0]-a[0],ty=b[1]-a[1];const m=Math.hypot(tx,ty)||1;tx/=m;ty/=m;
    L.push([p[i][0]-ty*w[i],p[i][1]+tx*w[i]]);R.push([p[i][0]+ty*w[i],p[i][1]-tx*w[i]])}
  c.moveTo(L[0][0],L[0][1]);for(let i=1;i<n;i++)c.lineTo(L[i][0],L[i][1]);for(let i=n-1;i>=0;i--)c.lineTo(R[i][0],R[i][1]);c.closePath()}
function tJ_pl(c,p,dy){if(p.length<2)return;c.moveTo(p[0][0],p[0][1]+(dy||0));for(let i=1;i<p.length;i++)c.lineTo(p[i][0],p[i][1]+(dy||0))}
/* a war horn, mouthpiece left, bell up right */
function tJ_hornPath(c,x,y,s){c.moveTo(x-11*s,y+1*s);c.quadraticCurveTo(x-1*s,y+6.5*s,x+8*s,y-2*s);c.lineTo(x+12.5*s,y-8.5*s);
  c.quadraticCurveTo(x+9.5*s,y-11*s,x+6.5*s,y-11.5*s);c.lineTo(x+5*s,y-6*s);c.quadraticCurveTo(x-2*s,y+1.2*s,x-10.5*s,y-1.8*s);c.closePath()}
function tJ_horn(c,x,y,s,col){c.beginPath();tJ_hornPath(c,x,y,s);fs(c,col||'#e8c25a',OUT,Math.max(1,1.6*s));
  c.beginPath();c.ellipse(x+9.5*s,y-10*s,3.3*s,1.3*s,.46,0,TAU);fs(c,'#6b3e14',OUT,Math.max(.8,1.1*s));
  c.strokeStyle='#8a5a20';c.lineWidth=1.4*s;c.beginPath();c.moveTo(x-7*s,y-1.3*s);c.lineTo(x-6.6*s,y+3*s);c.moveTo(x+2*s,y-.8*s);c.lineTo(x+4.6*s,y+1.6*s);c.stroke()}
function tJ_skulls(c,list){/* [[x,y,s],...] small skulls: crania + jaws, then sockets */
  c.beginPath();for(const q of list){const[x,y,s]=q;c.moveTo(x+5*s,y-4*s);c.ellipse(x,y-4*s,5*s,4.6*s,0,0,TAU);c.rect(x-2.8*s,y-1*s,5.6*s,3.4*s)}fs(c,BONE,OUT,1.2);
  c.fillStyle='#1b0b0e';c.beginPath();for(const q of list){const[x,y,s]=q;c.moveTo(x-.4*s,y-4*s);c.ellipse(x-1.9*s,y-4*s,1.5*s,1.7*s,0,0,TAU);c.moveTo(x+3.4*s,y-4*s);c.ellipse(x+1.9*s,y-4*s,1.5*s,1.7*s,0,0,TAU);
    c.moveTo(x,y-2*s);c.lineTo(x-.8*s,y-.6*s);c.lineTo(x+.8*s,y-.6*s);c.closePath()}c.fill()}

/* ---------------- Thornbind / Grave grip ---------------- */
function tJ_sites(f){const n=f.rank>1?9:7,r=f.r||70,sd=(f.seed||0)*100,o=[];
  for(let i=0;i<n;i++){const a=(i+.5)/n*TAU+sd*.7+(tJ_h(sd+i)-.5)*.5,q=r*(.42+.42*tJ_h(sd+i*3.1+1));
    o.push({x:Math.cos(a)*q,y:Math.sin(a)*q*.55,H:(24+20*tJ_h(sd+i*1.7+2))*(f.rank>1?1.15:1),lean:(tJ_h(sd+i*2.3+5)-.5)*14,d:tJ_h(sd+i*5.1+3)*.1,i})}
  return o.sort((a,b)=>a.y-b.y)}
function tJ_canes(c,f,list,wl){if(!list.length)return;const t=f.t,wd=1-wl;
  c.beginPath();for(const s of list){c.moveTo(s.x+9,s.y);c.ellipse(s.x,s.y,9,3.6,0,0,TAU)}fs(c,tJ_mix([96,66,36],[88,70,50],wd),OUT,1.3);
  c.beginPath();
  for(const s of list){const g=tJ_back((t-s.d)/.22),H=s.H*g*(.3+.7*wl),L=s.lean*1.5+Math.sin(t*1.7+s.i)*1.5*wl,w=6,x=s.x,y=s.y-1;s._H=H;s._L=L;if(H<2)continue;
    c.moveTo(x-w,y);c.quadraticCurveTo(x-w*.7+L*.25,y-H*.55,x+L,y-H);c.quadraticCurveTo(x+w*.5+L*.45,y-H*.5,x+w,y);c.closePath();
    for(const q of[[.28,-1],[.5,1],[.72,-1]]){const cx=x+L*q[0]*q[0],cy=y-H*q[0],ww=w*(1-q[0])*.8+.5,sg=q[1];c.moveTo(cx+sg*ww,cy+2.4);c.lineTo(cx+sg*(ww+5.5),cy-3.6);c.lineTo(cx+sg*ww,cy-1.8);c.closePath()}}
  fs(c,tJ_mix([56,102,38],[118,90,52],wd),OUT,1.5);
  c.beginPath();for(const s of list){if(!(s._H>2))continue;const x=s.x,y=s.y-1,H=s._H,L=s._L;c.moveTo(x+L,y-H);c.quadraticCurveTo(x+3+L*.45,y-H*.5,x+6,y);c.lineTo(x+1.2,y);c.quadraticCurveTo(x+.8+L*.35,y-H*.5,x+L,y-H);c.closePath()}c.fillStyle='rgba(20,40,10,.35)';c.fill();
  c.beginPath();for(const s of list){if(!(s._H>2))continue;const x=s.x,y=s.y-1,H=s._H,L=s._L;c.moveTo(x-3.4,y-2);c.quadraticCurveTo(x-2.8+L*.25,y-H*.5,x+L*.85,y-H*.85)}
  c.strokeStyle=tJ_mix([158,206,92],[176,150,100],wd);c.lineWidth=1.4;c.stroke();
  c.beginPath();for(const s of list){if(!(s._H>8))continue;const x=s.x+s._L,y=s.y-1-s._H;c.moveTo(x,y);c.lineTo(x-1.6,y+5);c.lineTo(x+1.6,y+5);c.closePath()}c.fillStyle=tJ_mix([236,226,180],[200,180,140],wd);c.fill()}
function tJ_clods(c,f,list,col){const t=f.t;c.beginPath();let any=0;
  for(const s of list)for(let k=0;k<3;k++){const tt=t-s.d-k*.02;if(tt<=0||tt>.55)continue;const hv=tJ_h(s.i*7+k*3.3+(f.seed||0)*50);const vx=(hv-.5)*90,vy=80+tJ_h(hv*9)*80;
    const X=s.x+vx*tt,Y=s.y-(vy*tt-280*tt*tt);if(Y>s.y+2)continue;const z=2+k*.7;c.moveTo(X-z,Y);c.lineTo(X,Y-z);c.lineTo(X+z,Y+.4);c.lineTo(X+.3,Y+z);c.closePath();any=1}
  if(any)fs(c,col,OUT,1)}
function tJ_arches(c,f,front,wl){const t=f.t,r=f.r||70,sd=(f.seed||0)*100,n=f.rank>1?6:5,wd=1-wl,P=new Path2D(),Q=new Path2D(),T=new Path2D();let any=0;
  for(let i=0;i<n;i++){const a=(i+.15)/n*TAU+sd*.4+.9,cx=Math.cos(a)*r*.62,cy=Math.sin(a)*r*.62*.55;if((cy>=0)!==front)continue;const tx=-Math.sin(a),ty=Math.cos(a)*.55,m=Math.hypot(tx,ty);
    const sp=13+5*tJ_h(sd+i*2.2),ax=cx-tx/m*sp,ay=cy-ty/m*sp,bx=cx+tx/m*sp,by=cy+ty/m*sp,g=tJ_back((t-.04-i*.02)/.26),H=(15+9*tJ_h(sd+i*4.4))*g*(.35+.65*wl)*(f.rank>1?1.15:1),mx=cx+Math.sin(t*1.5+i)*1.2*wl,my=cy-2*H;
    if(H<1)continue;any=1;P.moveTo(ax,ay);P.quadraticCurveTo(mx,my,bx,by);Q.moveTo(ax+.5,ay-1.5);Q.quadraticCurveTo(mx-1,my-1.5,bx-1,by-1.8);
    for(const k of[.18,.38,.62,.82]){const u=k,x=(1-u)*(1-u)*ax+2*u*(1-u)*mx+u*u*bx,y=(1-u)*(1-u)*ay+2*u*(1-u)*my+u*u*by,dx=2*(1-u)*(mx-ax)+2*u*(bx-mx),dy=2*(1-u)*(my-ay)+2*u*(by-my),mm=Math.hypot(dx,dy)||1,ux=dx/mm,uy=dy/mm,sg=k<.5?1:-1;
      T.moveTo(x-ux*2,y-uy*2);T.lineTo(x+uy*5*sg,y-ux*5*sg);T.lineTo(x+ux*2,y+uy*2);T.closePath()}}
  if(!any)return;c.strokeStyle=OUT;c.lineWidth=6;c.stroke(P);c.strokeStyle=tJ_mix([64,118,40],[122,92,52],wd);c.lineWidth=3.6;c.stroke(P);c.strokeStyle=tJ_mix([150,200,86],[172,148,98],wd);c.lineWidth=1.2;c.stroke(Q);
  c.fillStyle=tJ_mix([238,226,178],[196,172,128],wd);c.fill(T);c.strokeStyle=OUT;c.lineWidth=1;c.stroke(T)}
function tJ_thorn(c,f,layer){const t=f.t,dur=f.dur||3,r=f.r||70,R2=f.rank>1,sd=(f.seed||0)*100,wl=tJ_c((dur-t)/.45),wd=1-wl,A=tJ_c(t/.05)*tJ_c(wl*2.4);
  if(A<=0)return;c.globalAlpha=A;const sites=tJ_sites(f),g1=tJ_back(t/.25);
  if(layer==='ground'){
    c.fillStyle='rgba(54,40,20,.26)';ell(c,0,0,r*.98*Math.min(1,g1),r*.54*Math.min(1,g1));c.fill();
    tJ_glowE(c,0,-2,r*1.05,'120,210,70',.26*wl,.55);
    /* the vines: a braided ring and spirals curling in */
    const polys=[],N=44,gr=.45+.55*g1;
    for(let k=0;k<2;k++){const p=[];for(let i=0;i<=N;i++){const a=i/N*TAU+sd;const rad=r*.9*gr*(1+.04*Math.sin(a*5+sd))+3.4*Math.sin(a*9+k*Math.PI+t*1.3*wl);p.push([Math.cos(a)*rad,Math.sin(a)*rad*.55])}polys.push(p)}
    const m=R2?7:6,g2=tJ_out(t/.3),ends=[];
    for(let j=0;j<m;j++){const a0=j/m*TAU+sd*1.3+.3,sg=j%2?1:-1,p=[];for(let i=0;i<=18;i++){const s=i/18;if(s>g2)break;const a=a0+sg*(1.5*s+3.4*s*s*s*s)+Math.sin(t*1.6+j)*.04*wl,rad=r*.9*gr*(1-.8*s);p.push([Math.cos(a)*rad,Math.sin(a)*rad*.55])}
      if(p.length>1){polys.push(p);if(g2>=1)ends.push(p[p.length-1])}}
    const vc=[[64,118,40],[122,92,52]];
    c.strokeStyle=OUT;c.lineWidth=6.4;c.beginPath();for(const p of polys)tJ_pl(c,p);c.stroke();
    c.strokeStyle=tJ_mix(vc[0],vc[1],wd);c.lineWidth=3.8;c.stroke();
    c.strokeStyle=tJ_mix([150,200,86],[172,148,98],wd);c.lineWidth=1.3;c.beginPath();for(const p of polys)tJ_pl(c,p,-1);c.stroke();
    /* thorns and leaves along them */
    const th=[],lv=[];
    for(const p of polys)for(let i=1;i<p.length-1;i++){const a=p[i-1],b=p[i+1];let tx=b[0]-a[0],ty=b[1]-a[1];const mm=Math.hypot(tx,ty)||1;tx/=mm;ty/=mm;const sgn=i%2?1:-1;
      if(i%3===1)th.push([p[i][0],p[i][1],tx,ty,sgn]);else if(i%5===3)lv.push([p[i][0]-ty*3.4*sgn,p[i][1]+tx*3.4*sgn,Math.atan2(tx*sgn,-ty*sgn)])}
    c.beginPath();for(const q of th){const[x,y,tx,ty,s]=q;c.moveTo(x-tx*2,y-ty*2);c.lineTo(x-ty*5.5*s,y+tx*5.5*s);c.lineTo(x+tx*2,y+ty*2);c.closePath()}fs(c,tJ_mix([238,226,178],[196,172,128],wd),OUT,1);
    c.beginPath();for(const q of lv){const[x,y,a]=q;c.moveTo(x+Math.cos(a)*4.2,y+Math.sin(a)*4.2);c.ellipse(x,y,4.2,1.9,a,0,TAU)}fs(c,tJ_mix([96,160,58],[150,112,48],wd),OUT,.9);
    if(R2&&ends.length){c.beginPath();for(const e of ends){c.moveTo(e[0]+3.6,e[1]);c.arc(e[0],e[1],3.6,0,TAU)}fs(c,tJ_mix([200,50,74],[120,60,50],wd),OUT,1.1);
      c.strokeStyle='rgba(110,10,30,.8)';c.lineWidth=.9;c.beginPath();for(const e of ends){c.moveTo(e[0]+1.6,e[1]);c.arc(e[0],e[1],1.6,0,4.5)}c.stroke()}
    tJ_arches(c,f,false,wl);tJ_canes(c,f,sites.filter(s=>s.y<0),wl);
  }else if(layer==='air'){
    tJ_arches(c,f,true,wl);tJ_canes(c,f,sites.filter(s=>s.y>=0),wl);
    tJ_clods(c,f,sites,'#5c3d22');
    if(wd>0){c.beginPath();for(let i=0;i<8;i++){const x=(tJ_h(sd+i*4.3)-.5)*r*1.4+Math.sin(t*4+i)*5,y=-30-tJ_h(sd+i*2.1)*20+wd*40;c.moveTo(x+3,y);c.ellipse(x,y,3,1.4,t*3+i,0,TAU)}c.fillStyle='rgba(150,112,48,.9)';c.fill()}
  }}
function tJ_hands(c,f,list,wl){if(!list.length)return;const t=f.t;
  c.beginPath();for(const s of list){c.moveTo(s.x+9.5,s.y);c.ellipse(s.x,s.y,9.5,3.8,0,0,TAU)}fs(c,'#3d2c25',OUT,1.3);
  c.beginPath();for(const s of list){c.moveTo(s.x+5.6,s.y-.4);c.ellipse(s.x,s.y-.4,5.6,2.1,0,0,TAU)}c.fillStyle='#0d0709';c.fill();
  const arm=new Path2D(),fin=new Path2D(),rag=new Path2D();
  for(const s of list){const g=tJ_back((t-s.d)/.24),H=s.H*1.05*g*(.2+.8*wl);if(H<3)continue;const sx=s.x>=0?1:-1,lean=-s.x*.1+s.lean*.25;
    const bx=s.x,by=s.y-.5,wx=bx+lean,wy=by-H*.6,kx=wx+lean*.18,ky=wy-H*.15;
    arm.moveTo(bx-1.7,by);arm.lineTo(wx-1.3,wy);arm.moveTo(bx+1.7,by);arm.lineTo(wx+1.3,wy);arm.moveTo(wx-1.5,wy);arm.lineTo(kx-1.2,ky);arm.moveTo(wx+1.5,wy);arm.lineTo(kx+1.6,ky);
    const grip=tJ_c((t-s.d-.18)/.35)*wl,tw=Math.sin(t*11+s.i*2)*.08,sc=H/30;
    for(let j=0;j<4;j++){let x=kx+(j-1.5)*2.3,y=ky,a=-Math.PI/2+(j-1.5)*.36;fin.moveTo(x,y);const L=[6,4.6,3.6];
      for(let k=0;k<3;k++){a+=-sx*(.12+.42*grip+tw)*(k?1:.5);x+=Math.cos(a)*L[k]*sc*(j===0||j===3?.85:1);y+=Math.sin(a)*L[k]*sc;fin.lineTo(x,y)}}
    let x=wx-sx*2.6,y=wy-1,a=-Math.PI/2-sx*.9;fin.moveTo(x,y);for(let k=0;k<2;k++){a+=-sx*(.1+.5*grip)*-1;x+=Math.cos(a)*4.4*sc;y+=Math.sin(a)*4.4*sc;fin.lineTo(x,y)}
    if(s.i%2===0){const y1=by-H*.22,y2=by-H*.4;rag.moveTo(bx-3.4,y1);rag.lineTo(bx+3.6+lean*.2,y1-1.4);rag.lineTo(bx+3.4+lean*.4,y2);rag.lineTo(bx+5+lean*.3,y2+8+Math.sin(t*5+s.i)*1.5);rag.lineTo(bx+1.6+lean*.4,y2+1.5);rag.lineTo(bx-3.2+lean*.4,y2+.8);rag.closePath()}}
  c.strokeStyle=OUT;c.lineWidth=6;c.stroke(arm);c.strokeStyle=BONE2;c.lineWidth=3.8;c.stroke(arm);c.strokeStyle=BONE;c.lineWidth=1.5;c.stroke(arm);
  c.strokeStyle=OUT;c.lineWidth=3.9;c.stroke(fin);c.strokeStyle=BONE2;c.lineWidth=2.3;c.stroke(fin);c.strokeStyle=BONE;c.lineWidth=.9;c.stroke(fin);
  c.fillStyle=RAG2;c.fill(rag);c.strokeStyle=OUT;c.lineWidth=1;c.stroke(rag)}
function tJ_grip(c,f,layer){const t=f.t,dur=f.dur||3,r=f.r||70,sd=(f.seed||0)*100,wl=tJ_c((dur-t)/.45),A=tJ_c(t/.05)*tJ_c(wl*2.4);if(A<=0)return;c.globalAlpha=A;
  const sites=tJ_sites(f),g1=tJ_back(t/.25);
  if(layer==='ground'){
    c.fillStyle='rgba(12,6,10,.5)';ell(c,0,0,r*.98*Math.min(1,g1),r*.54*Math.min(1,g1));c.fill();
    tJ_glowE(c,0,0,r*1.05,'200,40,30',.3*wl,.55);
    const cr=new Path2D();for(let i=0;i<11;i++){const a=i/11*TAU+sd,L=r*.95*Math.min(1,g1)*(.7+.3*tJ_h(sd+i));let x=0,y=0;cr.moveTo(Math.cos(a)*8,Math.sin(a)*4.4);
      for(let k=1;k<=4;k++){const q=k/4,aa=a+(tJ_h(sd+i*5+k)-.5)*.5;x=Math.cos(aa)*L*q;y=Math.sin(aa)*L*q*.55;cr.lineTo(x,y)}}
    c.strokeStyle='#0a0406';c.lineWidth=2.6;c.stroke(cr);c.strokeStyle='rgba(235,60,35,'+(.75*wl)+')';c.lineWidth=.9;c.stroke(cr);
    c.strokeStyle='rgba(170,220,140,'+(.35*wl)+')';c.lineWidth=1.5;ell(c,0,0,r*.95*Math.min(1,g1),r*.52*Math.min(1,g1));c.stroke();
    tJ_hands(c,f,sites.filter(s=>s.y<0),wl);
  }else if(layer==='air'){tJ_hands(c,f,sites.filter(s=>s.y>=0),wl);tJ_clods(c,f,sites,'#2e221e')}}
SPELL_ART.thorn=tJ_wrap((c,f,layer)=>f.dead?tJ_grip(c,f,layer):tJ_thorn(c,f,layer));

/* ---------------- Gale / Ash wind ---------------- */
SPELL_ART.gale=tJ_wrap((c,f,layer)=>{const t=f.t,dur=f.dur||.9,r=f.r||90,u=tJ_c(t/dur),D=f.dead,R2=f.rank>1,sd=(f.seed||0)*100;
  let dx=(f.dir&&f.dir[0])||1,dy=(f.dir&&f.dir[1])||0;const m=Math.hypot(dx,dy)||1;dx/=m;dy/=m;const qx=-dy,qy=dx*.6;
  const P=(U,V,Z)=>[U*dx+V*qx,U*dy+V*qy-Z],A=tJ_c(t/.07)*tJ_c((dur-t)/.3);if(A<=0)return;
  if(layer==='ground'){
    c.globalAlpha=A;c.fillStyle=D?'rgba(20,16,20,.25)':'rgba(214,196,140,.12)';c.beginPath();c.ellipse(dx*r*.25*u,dy*r*.25*u,r*.8,r*.3,Math.atan2(dy,dx),0,TAU);c.fill();
    const R=r*(.2+.85*tJ_out(u*1.15));c.strokeStyle=D?'rgba(150,145,140,'+(.6*(1-u))+')':'rgba(206,180,128,'+(.6*(1-u))+')';c.lineWidth=3+12*(1-u);ell(c,0,0,R,R*.55);c.stroke();
    c.strokeStyle=D?'rgba(210,205,200,.5)':'rgba(245,232,196,.65)';c.lineWidth=1.6;ell(c,0,0,R*.96,R*.53);c.stroke();
    c.beginPath();for(let i=0;i<8;i++){const V=(tJ_h(sd+i*2.2)-.5)*r*1.2,U=-r*.7+tJ_out(u)*r*1.1+tJ_h(sd+i)*40,L=14+tJ_h(sd+i*3)*16,a=P(U-L,V,0),b=P(U,V,0);c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1])}
    c.strokeStyle=D?'rgba(10,8,12,.45)':'rgba(112,86,54,.4)';c.lineWidth=2;c.stroke();return}
  if(layer!=='air')return;
  c.globalAlpha=A;
  /* dust puffs low down */
  c.beginPath();for(let i=0;i<7;i++){const q=P(-r*.45+tJ_out(u)*r*1.15+i*9-30,(tJ_h(sd+i*1.9)-.5)*r*.9,3+i%3*4),rad=6+u*15+(i%3)*2;c.moveTo(q[0]+rad,q[1]);c.arc(q[0],q[1],rad,0,TAU)}
  c.fillStyle=D?'rgba(110,104,104,'+(.42*(1-u*.6))+')':'rgba(222,204,160,'+(.38*(1-u*.6))+')';c.fill();
  /* gust streaks with curled heads */
  const n=R2?9:7,rib=new Path2D(),core=new Path2D();
  for(let i=0;i<n;i++){const V=(tJ_h(sd+i*1.3)-.5)*r*1.3,Z=8+tJ_h(sd+i*2.7)*42,del=tJ_h(sd+i*4.1)*.22,L=38+tJ_h(sd+i*5.3)*40,w=2.2+tJ_h(sd+i*6.1)*2.2,curl=i%3!==1;
    const Uh=-r*1.05+(u-del)*r*3.1;if(Uh<-r*.95)continue;const pts=[],ws=[];
    for(let k=0;k<=12;k++){const s=k/12,U=Uh-L*(1-s);pts.push(P(U,V,Z+Math.sin(s*3+i+t*9)*3));ws.push(w*Math.pow(Math.sin(Math.PI*Math.min(.98,s*.55+.02)),.7))}
    if(curl)for(let k=1;k<=14;k++){const th=k/14*Math.PI*1.8,rad=8.5*(1-k/14*.7);pts.push(P(Uh+rad*Math.sin(th),V,Z+8.5-rad*Math.cos(th)));ws.push(w*.75*(1-k/14)+.25)}
    tJ_ribbon(rib,pts,ws);core.moveTo(pts[4][0],pts[4][1]);for(let k=5;k<pts.length-2;k++)core.lineTo(pts[k][0],pts[k][1])}
  c.fillStyle=D?'rgba(178,172,166,.62)':'rgba(255,255,255,.62)';c.fill(rib);c.strokeStyle=D?'rgba(12,8,14,.65)':'rgba(70,110,135,.38)';c.lineWidth=1;c.stroke(rib);
  c.strokeStyle=D?'rgba(225,220,215,.85)':'#ffffff';c.lineWidth=1.2;c.stroke(core);
  /* leaves (ash and embers in the dead world) */
  const nl=R2?13:10,cols=D?['#9a9590','#5a5558','#ff7a30']:['#5f9e34','#b2bf3c','#d9962a'],grp=[new Path2D(),new Path2D(),new Path2D()],all=new Path2D();
  for(let i=0;i<nl;i++){const p=tJ_c((u-tJ_h(sd+i*3.7)*.2)/.8),th=t*13+i*2.1,q=P(-r*.9+p*r*2.1,(tJ_h(sd+i*8.1)-.5)*r*.9+Math.cos(th)*10,8+tJ_h(sd+i*1.1)*30+Math.sin(th)*12+p*10),rot=th*1.3,k=i%3;
    const rx=D&&k===2?1.6:4.2,ry=D?1.4:1.9;grp[k].moveTo(q[0]+Math.cos(rot)*rx,q[1]+Math.sin(rot)*rx);grp[k].ellipse(q[0],q[1],rx,ry,rot,0,TAU);if(!(D&&k===2)){all.moveTo(q[0]+Math.cos(rot)*rx,q[1]+Math.sin(rot)*rx);all.ellipse(q[0],q[1],rx,ry,rot,0,TAU)}}
  c.strokeStyle=OUT;c.lineWidth=1.8;c.stroke(all);for(let k=0;k<3;k++){c.fillStyle=cols[k];c.fill(grp[k])}
  if(D){/* screaming faces carried in the wind */
    const fa=tJ_c(u/.15)*tJ_c((1-u)/.35),head=new Path2D(),hole=new Path2D();const sx=dx,sy=dy;
    for(let j=0;j<(R2?4:3);j++){const q=P(-r*.65+tJ_out(u)*r*1.5-j*22,(tJ_h(sd+j*9.7)-.5)*r*.8,22+j*9+Math.sin(t*6+j)*3),cx=q[0],cy=q[1],st=18+u*16,sc=1.3-j*.14;
      for(let i=0;i<=24;i++){const a=i/24*TAU;let x=Math.cos(a)*7*sc,y=Math.sin(a)*9.5*sc;const pr=-(Math.cos(a)*sx+Math.sin(a)*sy);if(pr>0){const e=st*pr*pr*(1+.35*Math.sin(a*6+t*24+j));x-=sx*e;y-=sy*e}
        if(i)head.lineTo(cx+x,cy+y);else head.moveTo(cx+x,cy+y)}head.closePath();
      const mo=.75+.25*Math.sin(t*30+j*2);hole.moveTo(cx+2.4*sc,cy+3*sc);hole.ellipse(cx,cy+3*sc,2.4*sc,4.2*sc*mo,0,0,TAU);
      for(const e of[-1,1]){hole.moveTo(cx+e*2.8*sc+1.7,cy-2.6*sc);hole.ellipse(cx+e*2.8*sc,cy-2.6*sc,1.7*sc,2.6*sc,e*.45,0,TAU)}}
    c.globalAlpha=A*fa;c.fillStyle='rgba(214,228,210,.5)';c.fill(head);c.strokeStyle='rgba(240,250,236,.75)';c.lineWidth=1;c.stroke(head);c.fillStyle='rgba(14,8,18,.9)';c.fill(hole)}
});

/* ---------------- Call to arms / Grave levy ---------------- */
SPELL_ART.arms=tJ_wrap((c,f,layer)=>{const t=f.t,dur=f.dur||.7,r=f.r||40,u=tJ_c(t/dur),D=f.dead,R2=f.rank>1,sd=(f.seed||0)*100,A=1-tJ_c((t-dur+.28)/.28);if(A<=0)return;
  const spots=[0,1,2].map(k=>{const a=-Math.PI/2+k*TAU/3+sd*.3;return[Math.cos(a)*r*.62,Math.sin(a)*r*.62*.55]});const gr=R2?1.15:1;
  if(layer==='ground'){c.globalAlpha=A;
    if(D){const g=tJ_back(t/.15);c.fillStyle='#160c0e';ell(c,0,0,r*.75*g,r*.4*g);c.fill();
      c.beginPath();for(let i=0;i<9;i++){const a=i/9*TAU+sd,L=r*(.8+.5*tJ_h(sd+i))*tJ_out(t/.2)*gr;c.moveTo(Math.cos(a)*r*.3,Math.sin(a)*r*.17);c.lineTo(Math.cos(a+.15)*L*.6,Math.sin(a+.15)*L*.33);c.lineTo(Math.cos(a)*L,Math.sin(a)*L*.55)}
      c.strokeStyle='#0a0406';c.lineWidth=2.6;c.stroke();c.strokeStyle='rgba(235,60,35,.8)';c.lineWidth=1;c.stroke();
      tJ_glowE(c,0,0,r*1.2,'200,40,30',.5*(1-u),.55)}
    else{if(t<.16){c.fillStyle='rgba(255,236,170,'+(.5*(1-t/.16))+')';ell(c,0,0,r*1.1,r*.6);c.fill()}
      c.beginPath();for(const s of spots){c.moveTo(s[0]+7,s[1]);c.ellipse(s[0],s[1],7,2.8,0,0,TAU)}c.fillStyle='rgba(90,64,34,.4)';c.fill()}
    const R=r*(.3+1.35*tJ_out(u*1.3))*gr;c.strokeStyle=D?'rgba(30,10,14,.5)':'rgba(110,70,20,.4)';c.lineWidth=2+7*(1-u);ell(c,0,1,R,R*.55);c.stroke();
    c.strokeStyle=D?'rgba(180,230,160,'+(.85*(1-u))+')':'rgba(255,220,110,'+(.95*(1-u))+')';c.lineWidth=1.5+5*(1-u);ell(c,0,0,R,R*.55);c.stroke();
    const R3=r*(.1+1.0*tJ_out((u-.15)*1.4))*gr;if(u>.15){c.strokeStyle=D?'rgba(220,240,210,'+(.7*(1-u))+')':'rgba(255,248,210,'+(.8*(1-u))+')';c.lineWidth=1.6;ell(c,0,0,R3,R3*.55);c.stroke()}
    return}
  if(layer!=='air')return;c.globalAlpha=A;
  /* dust where each man springs up */
  const pa=new Path2D(),ph=new Path2D();for(const s of spots)for(let k=0;k<4;k++){const a=k/4*TAU+.4,d=3+tJ_out(u)*10,rad=4+tJ_out(u*1.4)*9-(k%2)*2,x=s[0]+Math.cos(a)*d,y=s[1]-4-tJ_out(u)*6+Math.sin(a)*d*.5;
    pa.moveTo(x+rad,y);pa.arc(x,y,rad,0,TAU);ph.moveTo(x-1+rad*.6,y-2);ph.arc(x-1,y-2,rad*.6,0,TAU)}
  c.fillStyle=D?'rgba(96,104,90,'+(.6*(1-u*.7))+')':'rgba(204,180,130,'+(.6*(1-u*.7))+')';c.fill(pa);c.fillStyle=D?'rgba(150,160,140,'+(.45*(1-u))+')':'rgba(245,232,196,'+(.55*(1-u))+')';c.fill(ph);
  if(!D){/* the horn blast: a golden horn and its sound rolling out */
    const hy=-56-tJ_out(u)*14,k=tJ_back(t/.16)*gr;c.globalAlpha=A*tJ_c((dur-t)/.3);
    glow(c,0,hy-4,30*k,'255,220,120',.55);
    c.save();c.translate(0,hy);c.rotate(-.12+Math.sin(t*70)*.04);tJ_horn(c,0,0,1.25*k);c.restore();
    const arc=new Path2D();for(const s of[-1,1])for(let j=0;j<3;j++){const rad=10+j*8+tJ_out(u)*30,a0=s>0?0:Math.PI;arc.moveTo(Math.cos(a0-.6)*rad,hy-4+Math.sin(a0-.6)*rad);arc.arc(0,hy-4,rad,a0-.6,a0+.6)}
    c.globalAlpha=A*(1-u*.85);c.strokeStyle='rgba(70,40,10,.55)';c.lineWidth=4.6;c.stroke(arc);c.strokeStyle='#ffe27a';c.lineWidth=2.2;c.stroke(arc);
    c.beginPath();for(let i=0;i<10;i++){const s=spots[i%3],a=tJ_h(sd+i)*TAU,tt=t*1.2,x=s[0]+Math.cos(a)*40*tt,y=s[1]-(120*tt-300*tt*tt)*(.6+.4*tJ_h(i+3));if(y>s[1])continue;c.moveTo(x+1.6,y);c.arc(x,y,1.6,0,TAU)}fs(c,'#7a5a36',OUT,.8)}
  else{/* earth bursts, bones fly */
    const bone=new Path2D(),knob=new Path2D(),clod=new Path2D();
    for(let i=0;i<(R2?10:8);i++){const s=spots[i%3],a=tJ_h(sd+i*1.7)*TAU,tt=t*1.15,vx=Math.cos(a)*60,vy=140+tJ_h(sd+i*2.9)*80,x=s[0]+vx*tt,y=s[1]-(vy*tt-330*tt*tt);if(y>s[1]+2)continue;
      if(i%2){const ro=t*14*(i%4?1:-1)+i,L=5;const ex=Math.cos(ro)*L,ey=Math.sin(ro)*L;bone.moveTo(x-ex,y-ey);bone.lineTo(x+ex,y+ey);for(const q of[-1,1])for(const e of[-1,1]){const kx=x+q*ex-ey*.25*e,ky=y+q*ey+ex*.25*e;knob.moveTo(kx+1.6,ky);knob.arc(kx,ky,1.6,0,TAU)}}
      else{clod.moveTo(x-3,y);clod.lineTo(x,y-3);clod.lineTo(x+3.2,y+.5);clod.lineTo(x+.5,y+2.8);clod.closePath()}}
    c.fillStyle='#2e221e';c.fill(clod);c.strokeStyle=OUT;c.lineWidth=1;c.stroke(clod);
    c.strokeStyle=OUT;c.lineWidth=4.6;c.stroke(bone);c.fillStyle=BONE;c.fill(knob);c.lineWidth=1;c.stroke(knob);c.strokeStyle=BONE;c.lineWidth=2.4;c.stroke(bone);
    if(t<.5){const tt=t*1.1,x=spots[0][0]+12*tt,y=spots[0][1]-(170*tt-340*tt*tt);if(y<spots[0][1]){c.save();c.translate(x,y);c.rotate(t*6);tJ_skulls(c,[[0,3,1]]);c.restore()}}}
});

/* ---------------- War hymn / Dirge ---------------- */
function tJ_note(c,x,y,s,dbl,fill,line){c.beginPath();c.moveTo(x+3.6*s,y);c.ellipse(x,y,3.6*s,2.6*s,-.35,0,TAU);c.rect(x+2.3*s,y-12*s,1.6*s,12*s);
  if(dbl){c.moveTo(x+11.6*s,y-2.5*s);c.ellipse(x+8,y-2.5*s,3.6*s,2.6*s,-.35,0,TAU);c.rect(x+2.3*s+8,y-14.5*s,1.6*s,12*s);c.moveTo(x+2.3*s,y-12*s);c.lineTo(x+3.9*s+8,y-14.5*s);c.lineTo(x+3.9*s+8,y-11.4*s);c.lineTo(x+2.3*s,y-9*s);c.closePath()}
  else{c.moveTo(x+3.9*s,y-12*s);c.quadraticCurveTo(x+9.5*s,y-9*s,x+8*s,y-3.5*s);c.quadraticCurveTo(x+7.6*s,y-7*s,x+3.9*s,y-8.4*s);c.closePath()}
  fs(c,fill,line,1.2)}
SPELL_ART.hymn=tJ_wrap((c,f,layer)=>{const t=f.t,dur=f.dur||8,top=f.top||70,D=f.dead,R2=f.rank>1,sd=(f.seed||0)*100,A=tJ_c(t/.5)*tJ_c((dur-t)/.8);if(A<=0)return;
  const pul=.85+.15*Math.sin(t*3);
  if(layer==='ground'){c.globalAlpha=A;
    if(!D){tJ_glowE(c,0,-2,R2?52:46,'255,205,90',.5*pul,.45);
      c.strokeStyle='rgba(255,222,120,.85)';c.lineWidth=2.6;ell(c,0,0,32,13);c.stroke();
      c.beginPath();for(let i=0;i<12;i++){const a=i/12*TAU+t*.6,x=Math.cos(a)*37,y=Math.sin(a)*15.5,tx=-Math.sin(a),ty=Math.cos(a)*.42;c.moveTo(x-tx*2.6,y-ty*2.6-1.5);c.lineTo(x,y+1.5);c.lineTo(x+tx*2.6,y+ty*2.6-1.5)}c.strokeStyle='rgba(255,236,160,.85)';c.lineWidth=1.4;c.stroke();
      c.beginPath();for(let i=0;i<7;i++){const p=(t*.5+i/7)%1,a=tJ_h(sd+i)*TAU,x=Math.cos(a)*30,y=Math.sin(a)*12-p*26,s=2.4*Math.sin(p*Math.PI);c.moveTo(x,y-s*1.6);c.lineTo(x+s*.6,y);c.lineTo(x,y+s*1.6);c.lineTo(x-s*.6,y);c.closePath()}c.fillStyle='rgba(255,246,200,.95)';c.fill()}
    else{tJ_glowE(c,0,-2,40,'170,190,200',.28*pul,.45);c.strokeStyle='rgba(205,218,224,.6)';c.lineWidth=1.8;ell(c,0,0,32,13);c.stroke();
      const tt=(t*2.4/Math.PI)%1;c.strokeStyle='rgba(210,225,230,'+(.55*(1-tt))+')';c.lineWidth=1.4;ell(c,0,0,30+tt*22,12.5+tt*9);c.stroke()}
    return}
  if(layer!=='air')return;c.globalAlpha=A;
  const nn=R2?6:5;
  if(!D){const y0=-top-16,hr=R2?25:22;
    c.globalCompositeOperation='lighter';c.beginPath();c.moveTo(-hr*.9,y0);c.lineTo(hr*.9,y0);c.lineTo(32,0);c.quadraticCurveTo(0,8,-32,0);c.closePath();
    const g=c.createLinearGradient(0,y0,0,0);g.addColorStop(0,'rgba(255,220,120,'+(.3*pul)+')');g.addColorStop(1,'rgba(255,220,120,0)');c.fillStyle=g;c.fill();c.globalCompositeOperation='source-over';
    glow(c,0,y0,hr*1.7,'255,215,110',.45*pul);
    c.strokeStyle='rgba(190,120,20,.95)';c.lineWidth=5;ell(c,0,y0,hr,hr*.3);c.stroke();c.strokeStyle='#fff6cc';c.lineWidth=2;ell(c,0,y0-.5,hr,hr*.3);c.stroke();
    for(let i=0;i<nn;i++){const p=(t*.27+i/nn+sd*.01)%1,sg=i%2?1:-1,x=sg*(24+8*tJ_h(sd+i))+Math.sin(p*6+i)*6-(sg>0?0:6),y=-top*.2-p*(top*.9+26);c.globalAlpha=A*Math.min(1,Math.sin(p*Math.PI)*1.6);
      tJ_note(c,x,y,1.4+.3*tJ_h(sd+i*3),i%3===0,'#ffd65a','#6a3a04')}}
  else{/* a ghostly bell tolling over the tower */
    c.globalCompositeOperation='lighter';c.beginPath();c.moveTo(-14,-top-24);c.lineTo(14,-top-24);c.lineTo(32,0);c.quadraticCurveTo(0,8,-32,0);c.closePath();
    const g=c.createLinearGradient(0,-top-24,0,0);g.addColorStop(0,'rgba(170,200,215,'+(.22*pul)+')');g.addColorStop(1,'rgba(170,200,215,0)');c.fillStyle=g;c.fill();c.globalCompositeOperation='source-over';
    const sw=Math.sin(t*2.4)*.32,py=-top-50;c.save();c.translate(0,py);c.scale(1.3,1.3);
    glow(c,0,16,30,'170,200,210',.28);
    c.strokeStyle='rgba(205,218,222,.7)';c.lineWidth=3;c.beginPath();c.moveTo(-14,0);c.lineTo(14,0);c.stroke();
    c.rotate(sw);c.beginPath();c.moveTo(-5,2);c.bezierCurveTo(-6,2,-9,6,-9.5,13);c.quadraticCurveTo(-10,19,-15,22);c.lineTo(15,22);c.quadraticCurveTo(10,19,9.5,13);c.bezierCurveTo(9,6,6,2,5,2);c.closePath();
    fs(c,'rgba(176,196,204,.45)','rgba(232,242,244,.85)',1.5);
    c.beginPath();c.moveTo(-12.5,19);c.lineTo(12.5,19);c.moveTo(-9.2,11);c.lineTo(9.2,11);c.moveTo(3,4);c.lineTo(5,10);c.lineTo(3.5,15);c.strokeStyle='rgba(30,30,40,.5)';c.lineWidth=1;c.stroke();
    c.fillStyle='rgba(225,236,238,.8)';ell(c,-sw*12,24,2.6,2.6);c.fill();
    c.beginPath();for(let i=0;i<3;i++){const x=-8+i*8;c.moveTo(x,23);c.quadraticCurveTo(x+3*Math.sin(t*3+i),30,x-2+4*Math.sin(t*2+i),38+i*2)}c.strokeStyle='rgba(200,220,224,.35)';c.lineWidth=1.6;c.stroke();
    c.restore();
    const tt=(t*2.4/Math.PI+.5)%1;c.strokeStyle='rgba(215,230,234,'+(.6*(1-tt))+')';c.lineWidth=1.6;c.beginPath();for(const k of[1,.6]){const rr_=18+tt*40*k;c.moveTo(rr_,py+18);c.ellipse(0,py+18,rr_,rr_*.55,0,0,TAU)}c.stroke();
    for(let i=0;i<Math.min(nn,4);i++){const p=(t*.22+i/4+sd*.01)%1,sg=i%2?1:-1,x=sg*(25+6*tJ_h(sd+i))-(sg>0?0:6)+Math.sin(p*5+i)*5,y=-top*.3-p*(top*.75+18);c.globalAlpha=A*Math.sin(p*Math.PI)*.85;
      tJ_note(c,x,y,1.15,i===2,'rgba(206,214,218,.9)','#1a1420')}}
});

/* ---------------- Wrath of the sky / Red thunder ---------------- */
function tJ_boltPts(f,key,yt){const sd=(f.seed||0)*100,x0=(tJ_h(sd)-.5)*110,n=16,P=[];
  let off=0;for(let i=0;i<=n;i++){const s=i/n,j=i&&i<n?1:0;off=clamp(off+(tJ_h(sd+i*7.3)-.5)*46,-30,30);const ys=s+j*(tJ_h(sd+i*2.9)-.5)*.045;
    P.push([x0*(1-s)+j*(off+(tJ_h(key*31+i*3.7)-.5)*10)*(1-s*.5),-420+(420+yt)*ys])}
  const B=[];for(const k of[4,8,11]){if(tJ_h(key*5+k)<.25)continue;let[x,y]=P[k];const b=[[x,y]],sg=tJ_h(sd+k)>.5?1:-1;for(let i=1;i<=4;i++){x+=sg*(8+tJ_h(sd+k*i)*10);y+=14+tJ_h(key+k*i)*10;b.push([x,y])}B.push(b)}
  return[P,B]}
SPELL_ART.wrath=tJ_wrap((c,f,layer)=>{const t=f.t,dur=f.dur||.55,h=f.h||40,D=f.dead,R2=f.rank>1,sd=(f.seed||0)*100,u=tJ_c(t/dur),yt=-h/2;
  const S=tJ_c(t/.04)*tJ_c((dur-t)/.2),key=Math.floor(t/.045),fl=t<.05?1:t<.32?(tJ_h(key*1.7+sd)>.3?1:.45):tJ_c(1-(t-.32)/.1);
  if(layer==='ground'){c.globalAlpha=S;
    tJ_glowE(c,0,0,R2?110:90,D?'255,60,30':'190,225,255',.6*tJ_c(1-t/.25),.55);
    c.fillStyle=D?'rgba(30,6,6,.6)':'rgba(28,22,20,.5)';ell(c,0,0,R2?28:24,R2?12.5:11);c.fill();
    const cr=new Path2D();for(let i=0;i<9;i++){const a=i/9*TAU+sd,L=(R2?34:28)*(.7+.3*tJ_h(sd+i));cr.moveTo(Math.cos(a)*5,Math.sin(a)*2.5);cr.lineTo(Math.cos(a+.2)*L*.55,Math.sin(a+.2)*L*.3);cr.lineTo(Math.cos(a)*L,Math.sin(a)*L*.5)}
    c.strokeStyle='rgba(16,10,8,.75)';c.lineWidth=1.8;c.stroke(cr);c.strokeStyle=D?'rgba(255,90,40,'+(.9*(1-u))+')':'rgba(255,210,130,'+(.85*(1-u))+')';c.lineWidth=.9;c.stroke(cr);
    const u2=tJ_c(t/.3);if(u2<1){const R=10+tJ_out(u2)*(R2?62:52);c.strokeStyle=D?'rgba(255,110,60,'+(.8*(1-u2))+')':'rgba(225,242,255,'+(.85*(1-u2))+')';c.lineWidth=1+4*(1-u2);ell(c,0,0,R,R*.5);c.stroke()}
    c.beginPath();for(let i=0;i<10;i++){const a=tJ_h(sd+i*1.9)*TAU,d=8+tJ_h(sd+i*2.3)*22,x=Math.cos(a)*d,y=Math.sin(a)*d*.5;c.moveTo(x+1.3,y);c.arc(x,y,1.3,0,TAU)}c.fillStyle=D?'rgba(255,120,40,'+(1-u)+')':'rgba(255,200,110,'+(1-u)+')';c.fill();return}
  if(layer!=='air')return;
  if(fl>0&&t<.45){const[P,B]=tJ_boltPts(f,key,yt);const rv=tJ_c(t/.05),ylim=-420+(420+yt+4)*rv;
    const cut=p=>{const o=[];for(const q of p){if(q[1]>ylim){if(o.length)o.push([q[0],ylim]);break}o.push(q)}return o};
    const main=new Path2D(),br=new Path2D();tJ_pl(main,cut(P));for(const b of B)tJ_pl(br,cut(b));
    c.globalAlpha=fl;
    c.globalCompositeOperation='lighter';c.strokeStyle=D?'rgba(255,40,20,.4)':'rgba(120,170,255,.45)';c.lineWidth=R2?26:22;c.stroke(main);c.lineWidth=10;c.stroke(br);c.globalCompositeOperation='source-over';
    c.strokeStyle=D?'rgba(30,0,0,.75)':'rgba(30,44,110,.7)';c.lineWidth=R2?10.5:9;c.stroke(main);c.lineWidth=5;c.stroke(br);
    c.strokeStyle=D?'#ff4a24':'#9fd2ff';c.lineWidth=R2?7.5:6.4;c.stroke(main);c.lineWidth=3;c.stroke(br);
    c.strokeStyle=D?'#ffe0b8':'#ffffff';c.lineWidth=R2?3.4:2.8;c.stroke(main);c.lineWidth=1.2;c.stroke(br)}
  c.globalAlpha=1;const fa=tJ_c(1-t/.3);if(fa>0)glow(c,0,yt,(R2?70:58),D?'255,70,30':'190,225,255',.8*fa);
  if(fa>0&&!D)glow(c,0,yt,18,'255,255,255',.7*fa);
  /* sparks (embers rising in the dead world) */
  c.beginPath();const tt=Math.max(0,t-.02);for(let i=0;i<(R2?16:12);i++){const a=-Math.PI*tJ_h(sd+i*2.1)-.1,sp=110+tJ_h(sd+i*3.3)*130,vx=Math.cos(a)*sp,vy=Math.sin(a)*sp*.8,g=D?-80:420,
    x=vx*tt,y=yt+vy*tt+g*tt*tt/2,x2=x-vx*.035,y2=y-(vy+g*tt)*.035;c.moveTo(x2,y2);c.lineTo(x,y)}
  c.globalAlpha=tJ_c(1-u*1.1);c.strokeStyle=D?'#ff8a3a':'#fff4c8';c.lineWidth=1.8;c.stroke();
  if(D&&u<.95){c.globalAlpha=S;c.beginPath();for(let i=0;i<7;i++){const a=i/7*TAU+sd,x=Math.cos(a)*16,y=Math.sin(a)*7,fh=(10+tJ_h(sd+i)*8)*(1-u*.8)*(.8+.2*Math.sin(t*40+i));if(y<0)continue;c.moveTo(x-3.5,y);c.quadraticCurveTo(x-2,y-fh*.6,x+Math.sin(t*30+i)*2,y-fh);c.quadraticCurveTo(x+2,y-fh*.5,x+3.5,y);c.closePath()}fs(c,'#ff6a20','#7a1408',1)}
});

/* ---------------- Hourglass / Stilled hour (screen) ---------------- */
SPELL_ART.hour=tJ_wrap((c,f,layer)=>{if(layer!=='screen')return;const t=f.t,dur=f.dur||6,D=f.dead,R2=f.rank>1,W=typeof VW!=='undefined'?VW:1280,H=720,A=tJ_c(t/.3)*tJ_c((dur-t)/.5);if(A<=0)return;
  c.globalAlpha=A;c.fillStyle=D?'rgba(130,8,14,.14)':'rgba(214,168,86,.13)';c.fillRect(0,0,W,H);
  const g=c.createRadialGradient(W/2,H*.45,H*.35,W/2,H*.45,W*.62);g.addColorStop(0,D?'rgba(60,0,4,0)':'rgba(120,80,30,0)');g.addColorStop(1,D?'rgba(60,0,4,.3)':'rgba(120,78,28,.24)');c.fillStyle=g;c.fillRect(0,0,W,H);
  /* drifting grains (ash and blood flecks in the dead world) */
  const gr1=new Path2D(),gr2=new Path2D();for(let i=0;i<90;i++){const sp=18+tJ_h(i*2.7)*30,x=(tJ_h(i*1.3)*W+Math.sin(t*.9+i)*16)%W,y=(tJ_h(i*5.1)*(H+40)+t*sp)%(H+40)-20,s=i%6===0?2.4:1.4;(i%6===0?gr2:gr1).rect(x,y,s,s)}
  c.fillStyle=D?'rgba(40,30,34,.6)':'rgba(255,226,150,.6)';c.fill(gr1);c.fillStyle=D?'rgba(255,70,50,.75)':'rgba(255,246,210,.85)';c.fill(gr2);
  const cx=W/2,cy=150;
  if(!D){const turn=tJ_out(t/.8),rot=Math.PI*(1-turn),run=tJ_c((t-.8)/(dur-1.3)),hh=78,bw=40;
    glow(c,cx,cy,130,'255,214,130',.3*A);
    c.save();c.translate(cx,cy);c.globalAlpha=A*.32;c.strokeStyle='#ffe6a0';c.lineWidth=2;c.beginPath();c.arc(0,0,104,0,TAU);c.stroke();
    c.beginPath();for(let i=0;i<12;i++){const a=i/12*TAU+t*.15;c.moveTo(Math.cos(a)*96,Math.sin(a)*96);c.lineTo(Math.cos(a)*(i%3?101:90),Math.sin(a)*(i%3?101:90))}c.lineWidth=3;c.stroke();
    c.rotate(rot);c.globalAlpha=A*.8;
    const glass=new Path2D();glass.moveTo(-bw,-hh+8);glass.bezierCurveTo(-bw,-hh*.35,-5,-12,-4,0);glass.bezierCurveTo(-5,12,-bw,hh*.35,-bw,hh-8);glass.lineTo(bw,hh-8);glass.bezierCurveTo(bw,hh*.35,5,12,4,0);glass.bezierCurveTo(5,-12,bw,-hh*.35,bw,-hh+8);glass.closePath();
    c.fillStyle='rgba(235,248,255,.22)';c.fill(glass);
    c.save();c.clip(glass);const q=1-run,bulb=hh-10,band=bulb*.86*q,slide=turn,
      y1=lerp(-hh+8,-6-band,slide),y2=y1+band;c.fillStyle='#e8b850';c.beginPath();if(band>.5)c.rect(-bw,y1,bw*2,y2-y1);
      const mh=(bulb*.75)*(1-q)+2;c.moveTo(-bw,hh-8);c.quadraticCurveTo(0,hh-8-mh*1.6,bw,hh-8);c.closePath();c.fill();
      c.fillStyle='rgba(150,96,30,.45)';c.beginPath();c.rect(bw*.35,-hh,bw,hh*2);c.fill();
      if(run>0&&run<1&&turn>=1){c.strokeStyle='#f0c860';c.lineWidth=2.2;c.beginPath();c.moveTo(0,-2);c.lineTo(0,hh-8-mh*.8);c.stroke()}c.restore();
    c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=2;c.stroke(glass);
    c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=3;c.beginPath();c.moveTo(-bw+8,-hh+16);c.quadraticCurveTo(-bw+7,-hh*.4,-14,-16);c.moveTo(-bw+8,hh-16);c.quadraticCurveTo(-bw+8,hh*.55,-24,hh*.35);c.stroke();
    const fr=new Path2D();for(const s of[-1,1])fr.moveTo(s*(bw+6),-hh),fr.lineTo(s*(bw+6),hh);
    c.strokeStyle='#4a2c10';c.lineWidth=8;c.stroke(fr);c.strokeStyle='#d9a845';c.lineWidth=4.5;c.stroke(fr);
    c.beginPath();for(const s of[-1,1]){rr(c,-bw-14,s*hh-(s<0?10:0),2*bw+28,10,4);c.fillStyle='#d9a845';c.fill();c.strokeStyle='#4a2c10';c.lineWidth=2.2;c.stroke()}
    c.restore();
    if(t<1.1)glow(c,cx,cy,140,'255,220,140',.35*tJ_c(1-t/1.1))}
  else{/* the stilled hour: a blood moon clock with its hands frozen */
    const R=R2?78:70,tw=Math.floor(t*2)%2?.06:0,ds=tJ_out(t/.6);c.save();c.translate(cx,cy-20*(1-ds));
    glow(c,0,0,R*1.9,'200,20,20',.5);c.globalAlpha=A*.8;
    const mg=c.createRadialGradient(-R*.3,-R*.3,R*.1,0,0,R);mg.addColorStop(0,'#c8302a');mg.addColorStop(.7,'#8a1216');mg.addColorStop(1,'#4a0408');c.fillStyle=mg;ell(c,0,0,R,R);c.fill();c.strokeStyle='#2a0306';c.lineWidth=3;c.stroke();
    c.fillStyle='rgba(60,0,6,.45)';c.beginPath();for(const q of[[-30,-20,13],[24,-34,8],[30,22,15],[-18,36,9],[-46,14,6]]){c.moveTo(q[0]+q[2],q[1]);c.arc(q[0],q[1],q[2],0,TAU)}c.fill();
    c.beginPath();for(let i=0;i<60;i++){const a=i/60*TAU,big=i%5===0,r0=big?R*.8:R*.87;c.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);c.lineTo(Math.cos(a)*R*.93,Math.sin(a)*R*.93)}c.strokeStyle='#ffb0a0';c.lineWidth=1.6;c.stroke();
    c.beginPath();for(let i=0;i<4;i++){const a=i/4*TAU-Math.PI/2;for(let k=-1;k<=1;k+=i%2?2:1){const px=Math.cos(a)*R*.68+Math.cos(a+Math.PI/2)*k*4,py=Math.sin(a)*R*.68+Math.sin(a+Math.PI/2)*k*4;c.moveTo(px-Math.cos(a)*6,py-Math.sin(a)*6);c.lineTo(px+Math.cos(a)*6,py+Math.sin(a)*6)}}c.strokeStyle='#ffd6c8';c.lineWidth=2.6;c.stroke();
    const hand=(a,L,w)=>{c.moveTo(-Math.cos(a)*L*.18,-Math.sin(a)*L*.18);c.lineTo(Math.cos(a)*L,Math.sin(a)*L)};
    c.beginPath();hand(-2.2,R*.5);hand(-1.05,R*.74);c.strokeStyle='#14040a';c.lineWidth=7;c.stroke();c.strokeStyle='#5a4a52';c.lineWidth=3.4;c.stroke();
    c.beginPath();hand(.62+tw,R*.82);c.strokeStyle='#ff4030';c.lineWidth=1.8;c.stroke();
    c.fillStyle='#14040a';ell(c,0,0,5.5,5.5);c.fill();
    c.beginPath();c.moveTo(-R*.95,-R*.2);c.lineTo(-R*.5,-R*.12);c.lineTo(-R*.3,R*.15);c.lineTo(R*.05,R*.1);c.moveTo(-R*.5,-R*.12);c.lineTo(-R*.42,-R*.45);c.moveTo(R*.6,-R*.75);c.lineTo(R*.42,-R*.38);c.lineTo(R*.55,-R*.1);c.strokeStyle='rgba(20,0,4,.8)';c.lineWidth=1.6;c.stroke();
    c.fillStyle='#8e1b1f';c.beginPath();for(const q of[[-20,10,.5],[6,22,.9],[30,6,.35]]){const x=q[0],y=Math.sqrt(R*R-x*x)-2,L=(14+q[1])*tJ_c(t*q[2]);c.moveTo(x-3,y-3);c.quadraticCurveTo(x-2,y+L*.5,x,y+L);c.quadraticCurveTo(x+2,y+L*.5,x+3,y-3);c.closePath();c.moveTo(x+2.6,y+L+1);c.arc(x,y+L+1,2.6,0,TAU)}c.fill();
    c.restore()}
});

/* ---------------- Doom mark / Death's seal ---------------- */
function tJ_chain(p,pts,step){for(let i=0;i<pts.length-1;i++){const[a,b]=[pts[i],pts[i+1]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/step)),an=Math.atan2(b[1]-a[1],b[0]-a[0]);
  for(let k=0;k<n;k++){const s=(k+.5)/n,x=a[0]+(b[0]-a[0])*s,y=a[1]+(b[1]-a[1])*s,o=(i*7+k)%2;const rx=step*.62,ry=o?step*.18:step*.34;p.moveTo(x+Math.cos(an)*rx,y+Math.sin(an)*rx);p.ellipse(x,y,rx,ry,an,0,TAU)}}}
SPELL_ART.doom=tJ_wrap((c,f,layer)=>{const t=f.t,dur=f.dur||10,h=f.h||40,D=f.dead,R2=f.rank>1,u=tJ_c(t/dur),A=tJ_c(t/.3)*tJ_c((dur-t)/.25);if(A<=0)return;
  const ph=t*(2+u*10),pul=.5+.5*Math.sin(ph*Math.PI),sp=.6+u*2.5,rk=R2?1.15:1;
  if(layer==='ground'){c.globalAlpha=A*tJ_back(t/.4);
    if(!D){tJ_glowE(c,0,0,32*rk,'255,40,40',.3+.2*pul,.45);c.fillStyle='rgba(90,0,10,.22)';ell(c,0,0,25*rk,10.5*rk);c.fill();
      const p=new Path2D();p.ellipse(0,0,25*rk,10.5*rk,0,0,TAU);p.moveTo(18*rk,0);p.ellipse(0,0,18*rk,7.5*rk,0,0,TAU);
      for(let k=0;k<2;k++){for(let i=0;i<=3;i++){const a=t*.5+k*Math.PI/3+i/3*TAU,x=Math.cos(a)*18*rk,y=Math.sin(a)*7.5*rk;if(i)p.lineTo(x,y);else p.moveTo(x,y)}}
      c.strokeStyle='rgba(255,70,60,.85)';c.lineWidth=1.6;c.stroke(p);
      c.beginPath();for(let i=0;i<10;i++){const a=i/10*TAU-t*sp*.4,x=Math.cos(a)*21.5*rk,y=Math.sin(a)*9*rk;c.moveTo(x-1.6,y-1.6);c.lineTo(x+1.6,y);c.lineTo(x-1.6,y+1.6);if(i%2){c.moveTo(x+2.2,y-1.6);c.lineTo(x+2.2,y+1.6)}}c.strokeStyle='#ffb0a0';c.lineWidth=1.1;c.stroke()}
    else{tJ_glowE(c,0,0,32*rk,'200,20,20',.3+.15*pul,.45);c.fillStyle='rgba(6,2,6,.65)';ell(c,0,0,24*rk,10*rk);c.fill();
      const ch=new Path2D(),pts=[];for(let i=0;i<=24;i++){const a=i/24*TAU+t*.2;pts.push([Math.cos(a)*25*rk,Math.sin(a)*10.5*rk])}tJ_chain(ch,pts,6);
      c.strokeStyle=OUT;c.lineWidth=3;c.stroke(ch);c.strokeStyle='#7a727e';c.lineWidth=1.3;c.stroke(ch);
      c.strokeStyle='rgba(255,50,30,'+(.5+.4*pul)+')';c.lineWidth=1.2;ell(c,0,0,16*rk,6.5*rk);c.stroke()}
    return}
  if(layer!=='air')return;c.globalAlpha=A;const R=15*rk,yc=-h*1.25-22-Math.sin(t*2)*1.5,sc=(1+.06*pul*u)*tJ_back(t/.35);c.translate(0,yc);c.scale(sc,sc);
  if(!D){glow(c,0,0,30*rk,'255,40,40',.35+.3*pul);
    c.save();c.rotate(-t*sp*.7);c.beginPath();for(let i=0;i<3;i++){const a=i/3*TAU;c.moveTo(Math.cos(a-.22)*(R+2),Math.sin(a-.22)*(R+2));c.lineTo(Math.cos(a)*(R+11),Math.sin(a)*(R+11));c.lineTo(Math.cos(a+.22)*(R+2),Math.sin(a+.22)*(R+2));c.closePath()}fs(c,'#b81c28',OUT,1.2);c.restore();
    c.save();c.rotate(t*sp);c.beginPath();for(let i=0;i<6;i++){const a=i/6*TAU+.5,x=Math.cos(a)*(R+6),y=Math.sin(a)*(R+6),tx=-Math.sin(a),ty=Math.cos(a),nx=Math.cos(a),ny=Math.sin(a);
      c.moveTo(x-nx*2.4,y-ny*2.4);c.lineTo(x+nx*2.4,y+ny*2.4);if(i%2){c.moveTo(x+tx*2,y+ty*2-nx*0);c.lineTo(x+nx*1.5,y+ny*1.5)}else{c.moveTo(x-tx*2+nx*2,y-ty*2+ny*2);c.lineTo(x,y);c.lineTo(x+tx*2+nx*2,y+ty*2+ny*2)}}
      c.strokeStyle=OUT;c.lineWidth=3.4;c.stroke();c.strokeStyle='#ff8a78';c.lineWidth=1.5;c.stroke();c.restore();
    c.fillStyle='rgba(40,0,6,.85)';ell(c,0,0,R,R);c.fill();
    if(u<1){c.beginPath();c.moveTo(0,0);c.arc(0,0,R-2,-Math.PI/2,-Math.PI/2+TAU*(1-u));c.closePath();c.fillStyle=u>.8&&pul>.5?'#ff7060':'#e5323c';c.fill()}
    c.strokeStyle=OUT;c.lineWidth=3.6;ell(c,0,0,R+1,R+1);c.stroke();c.strokeStyle='#ff5a4a';c.lineWidth=1.6;c.stroke();
    c.beginPath();c.moveTo(-6,0);c.quadraticCurveTo(0,-5.5,6,0);c.quadraticCurveTo(0,5.5,-6,0);c.closePath();fs(c,'#ffe2d8',OUT,1.2);c.fillStyle='#2a0006';ell(c,0,0,1.3,3.4);c.fill()}
  else{glow(c,0,0,30*rk,'200,20,20',.3+.25*pul);
    const ch=new Path2D();for(const s of[-1,1])tJ_chain(ch,[[s*(R-1),2],[s*(R+4),10],[s*(R+3),20+Math.sin(t*2+s)*1.5],[s*(R-3),28]],5);c.strokeStyle=OUT;c.lineWidth=2.8;c.stroke(ch);c.strokeStyle='#77707a';c.lineWidth=1.2;c.stroke(ch);
    c.beginPath();for(let i=0;i<=28;i++){const a=i/28*TAU,rad=R+1.6*Math.sin(a*7+1)+(i%4===0?1.4:0);if(i)c.lineTo(Math.cos(a)*rad,Math.sin(a)*rad);else c.moveTo(Math.cos(a)*rad,Math.sin(a)*rad)}c.closePath();fs(c,'#140c12',OUT,1.6);
    if(u<1){c.beginPath();c.arc(0,0,R-2.4,-Math.PI/2,-Math.PI/2+TAU*(1-u));c.strokeStyle=u>.8&&pul>.5?'#ffb090':'#ff3a2a';c.lineWidth=2.4;c.stroke()}
    c.save();c.scale(.95,.95);tJ_skulls(c,[[0,4.6,1.3]]);c.restore();c.fillStyle='#ff3b2f';c.beginPath();c.arc(-2.3,-1.4,.9+.5*pul,0,TAU);c.arc(2.3,-1.4,.9+.5*pul,0,TAU);c.fill()}
});

/* ---------------- Phoenix ash / Wraith keep ---------------- */
function tJ_birdPts(s,t,fl){/* right half from crest top to tail tip; s = wing spread 0..1 */
  const W=lerp(12,46,s),fl_=Math.sin(t*11)*4*s,ty=-lerp(30,34,s)+fl_,P=[[0,-24],[2.5,-19],[3.5,-14],[4.5,-9],[W*.22,-lerp(18,22,s)+fl_*.3],[W*.55,-lerp(24,27,s)+fl_*.7],[W,ty-lerp(4,10,s)]];
  const tip=P[6],ox=lerp(.3,1,s),oy=lerp(1,.6,s);
  for(let j=1;j<=5;j++){const q=j/6,bx=lerp(tip[0],5,q),by=lerp(tip[1],2,q)+5*Math.sin(q*Math.PI),ln=(11-5*q)*(1+.15*Math.sin(t*20+j*1.7)*fl);P.push([bx+ox*ln*.55,by+oy*ln]);P.push([bx-2.5,by+1.5])}
  P.push([6,5],[9,18],[13+2*Math.sin(t*9),30],[7,24],[4,34+3*Math.sin(t*8+1)],[1.5,26],[0,42+3*Math.sin(t*7)]);return P}
function tJ_bird(c,cx,cy,s,t,k,sc){const R=tJ_birdPts(s,t,1),all=R.concat(R.slice(0,-1).reverse().map(p=>[-p[0],p[1]]));c.beginPath();
  for(let i=0;i<all.length;i++){const x=cx+all[i][0]*k*sc,y=cy+(all[i][1]+4)*k*sc-4*sc;if(i)c.lineTo(x,y);else c.moveTo(x,y)}c.closePath();
  const hx=cx+2*sc,hy=cy-21*k*sc;c.moveTo(hx+4.5*k*sc,hy);c.arc(hx,hy,4.5*k*sc,0,TAU);c.moveTo(hx+3*k*sc,hy-2*k*sc);c.lineTo(hx+10*k*sc,hy+1*k*sc);c.lineTo(hx+3*k*sc,hy+2*k*sc);c.closePath();
  for(let j=0;j<3;j++){const a=-2-j*.45;c.moveTo(hx-1.5*k*sc,hy-3*k*sc);c.lineTo(hx+Math.cos(a)*(10+j*2+Math.sin(t*18+j)*2)*k*sc,hy+Math.sin(a)*(10+j*2)*k*sc);c.lineTo(hx-3.5*k*sc,hy);c.closePath()}}
SPELL_ART.phoenix=tJ_wrap((c,f,layer)=>{const t=f.t,dur=f.dur||1.8,top=f.top||70,D=f.dead,R2=f.rank>1,sd=(f.seed||0)*100,A=tJ_c(t/.12)*tJ_c((dur-t)/.45),rk=R2?1.15:1;if(A<=0)return;
  const rise=tJ_out(t/1.05),by=-10-rise*(top*.9+10),s=tJ_back((t-.22)/.55),burst=tJ_c((t-1.25)/.5),Rr=(30+4*rk)*(.3+.7*tJ_out(t/.35))*rk;
  const tongues=(front)=>{const p1=new Path2D(),p2=new Path2D();const n=R2?16:13;for(let i=0;i<n;i++){const a=i/n*TAU+sd,x=Math.cos(a)*Rr,y=Math.sin(a)*Rr*.42;if((y>=0)!==front)continue;
      const fh=(12+tJ_h(sd+i)*10)*(.75+.25*Math.sin(t*22+i*1.3))*A*(1-burst*.6),w=5;for(const[p,k]of[[p1,1],[p2,.55]]){p.moveTo(x-w*k,y);p.quadraticCurveTo(x-w*.6*k,y-fh*.6*k,x+Math.sin(t*14+i)*2.5,y-fh*k);p.quadraticCurveTo(x+w*.6*k,y-fh*.5*k,x+w*k,y);p.closePath()}}
    c.fillStyle=D?'rgba(120,230,150,.75)':'#ff7a1e';c.fill(p1);c.strokeStyle=D?'rgba(20,60,40,.6)':'#8a1a08';c.lineWidth=1;c.stroke(p1);c.fillStyle=D?'rgba(225,255,230,.85)':'#ffe070';c.fill(p2)};
  if(layer==='ground'){c.globalAlpha=A;
    tJ_glowE(c,0,0,Rr*2.2,D?'110,255,160':'255,120,30',.55,.5);
    c.fillStyle=D?'rgba(8,16,12,.45)':'rgba(30,18,10,.45)';ell(c,0,0,Rr*.95,Rr*.4);c.fill();
    c.strokeStyle=D?'rgba(170,255,190,.8)':'rgba(255,170,60,.9)';c.lineWidth=2.6;ell(c,0,0,Rr,Rr*.42);c.stroke();
    tongues(false);return}
  if(layer!=='air')return;c.globalAlpha=A;tongues(true);
  if(!D){/* a pillar of flame the bird climbs out of */
    if(t<.9){const a=tJ_c(1-t/.9);c.globalAlpha=A*a;c.beginPath();c.moveTo(-12,0);c.quadraticCurveTo(-8+Math.sin(t*20)*3,by*.5,-2,by+20);c.lineTo(2,by+20);c.quadraticCurveTo(8+Math.sin(t*17)*3,by*.5,12,0);c.closePath();c.fillStyle='rgba(255,130,30,.6)';c.fill()}
    c.globalAlpha=A*(1-burst);const sc=(.75+.35*rise)*rk*(1+burst*.5);
    glow(c,0,by,56*sc,'255,130,40',.5);
    tJ_bird(c,0,by,s,t,1,sc);fs(c,'#d8341a','#6a1006',1.6);tJ_bird(c,0,by,s,t,.72,sc);c.fillStyle='#ff9a2a';c.fill();tJ_bird(c,0,by,s,t,.42,sc);c.fillStyle='#ffe88a';c.fill();
    glow(c,0,by-4*sc,18*sc,'255,255,220',.8);c.fillStyle='#3a0a04';ell(c,4*sc,by-21*.98*sc,1.1*sc,1.1*sc);c.fill()}
  else{/* a wraith rising, breaking its chains */
    c.globalAlpha=A*(1-burst);const sc=(.8+.3*rise)*rk,cy=by,snap=t>.75;
    const ch=new Path2D();for(const sx of[-1,1]){const wx=sx*lerp(8,24,s)*sc,wy=cy-lerp(4,14,s)*sc;
      if(!snap)tJ_chain(ch,[[wx,wy],[sx*20,-2]],5.5);else{const tt=t-.75;for(let k=0;k<3;k++){const ex=wx+sx*(14+k*12)*tt*3,ey=wy+(k*8+30*tt*tt*20)-60*tt;tJ_chain(ch,[[ex,ey],[ex+sx*6,ey+5]],5)}tJ_chain(ch,[[sx*20,-2],[sx*20-sx*3,-10]],5)}}
    c.strokeStyle=OUT;c.lineWidth=2.8;c.stroke(ch);c.strokeStyle='#9aa49a';c.lineWidth=1.2;c.stroke(ch);
    glow(c,0,cy,60*sc,'120,255,160',.55);
    const body=k=>{c.beginPath();const sp=lerp(8,26,s)*sc*k,ay=cy-lerp(4,14,s)*sc;c.moveTo(0,cy-26*sc*k);c.quadraticCurveTo(9*sc*k,cy-22*sc*k,8*sc*k,cy-12*sc*k);c.lineTo(sp,ay);c.lineTo(sp+3*sc,ay+6*sc*k);c.lineTo(sp-4*sc,ay+4*sc*k);c.lineTo(sp-2,ay+10*sc*k);c.lineTo(9*sc*k,cy-2*sc);
      for(let j=0;j<=6;j++){const x=lerp(10,-10,j/6)*sc*k,y=cy+(16+(j%2?0:10)+Math.sin(t*9+j)*3)*sc*k;c.lineTo(x+Math.sin(t*6+j)*2,y)}c.lineTo(-9*sc*k,cy-2*sc);c.lineTo(-sp+2,ay+10*sc*k);c.lineTo(-sp+4*sc,ay+4*sc*k);c.lineTo(-sp-3*sc,ay+6*sc*k);c.lineTo(-sp,ay);c.lineTo(-8*sc*k,cy-12*sc*k);c.quadraticCurveTo(-9*sc*k,cy-22*sc*k,0,cy-26*sc*k);c.closePath()};
    body(1);fs(c,'rgba(150,235,175,.55)','rgba(225,255,232,.85)',1.4);body(.6);c.fillStyle='rgba(225,255,232,.45)';c.fill();
    c.fillStyle='#061008';ell(c,0,cy-15*sc,4.6*sc,5.4*sc);c.fill();c.fillStyle='#e8fff0';c.beginPath();c.moveTo(-.4*sc,cy-16*sc);c.arc(-1.9*sc,cy-16*sc,1.5*sc,0,TAU);c.moveTo(3.4*sc,cy-16*sc);c.arc(1.9*sc,cy-16*sc,1.5*sc,0,TAU);c.fill()}
  if(burst>0||t<1.6){c.globalAlpha=A;c.beginPath();for(let i=0;i<(R2?18:14);i++){const p=(t*.9+tJ_h(sd+i))%1,a=tJ_h(sd+i*2.7)*TAU+t*2,rad=10+p*30,x=Math.cos(a)*rad,y=by+10-p*40+Math.sin(a)*rad*.4,z=1.2+(i%3)*.7;c.moveTo(x,y-z*1.6);c.lineTo(x+z,y);c.lineTo(x,y+z*1.6);c.lineTo(x-z,y);c.closePath()}
    c.fillStyle=D?'#c8ffd8':'#ffd060';c.fill()}
  if(burst>0){c.globalAlpha=1;glow(c,0,by,90*rk,D?'140,255,180':'255,170,60',.7*Math.sin(burst*Math.PI))}
});

/* ---------------- the militia's war standard ---------------- */
TOWER_ART.levy=function(c,l,st){const t=st.t||0,F=st.fire||0;c.save();c.scale(.86,.86);c.lineJoin='round';c.lineCap='round';
  /* spear rack */
  const sh=new Path2D();sh.moveTo(11,0);sh.lineTo(11,-17);sh.moveTo(28,0);sh.lineTo(28,-17);sh.moveTo(8,-14);sh.lineTo(31,-14);const tips=[[14,-1,18,-44],[20,-1,25,-41],[26,-1,31,-38]];for(const q of tips){sh.moveTo(q[0],q[1]);sh.lineTo(q[2],q[3])}
  c.strokeStyle=OUT;c.lineWidth=4;c.stroke(sh);c.strokeStyle='#9a6a38';c.lineWidth=2.2;c.stroke(sh);
  c.beginPath();for(const q of tips){const dx=q[2]-q[0],dy=q[3]-q[1],m=Math.hypot(dx,dy),ux=dx/m,uy=dy/m;const x=q[2],y=q[3];c.moveTo(x-uy*2.6,y+ux*2.6);c.lineTo(x+ux*8,y+uy*8);c.lineTo(x+uy*2.6,y-ux*2.6);c.closePath()}fs(c,'#dde2ea',OUT,1.1);
  c.strokeStyle='#b7362c';c.lineWidth=1.6;c.beginPath();for(const q of tips){c.moveTo(q[2]-1.5,q[3]+3);c.lineTo(q[2]-3,q[3]+7)}c.stroke();
  /* the pole, the crossbar and the finial */
  const pole=new Path2D();pole.moveTo(-3,0);pole.lineTo(-3,-68);pole.moveTo(-18,-56);pole.lineTo(12,-56);
  c.strokeStyle=OUT;c.lineWidth=6.4;c.stroke(pole);c.strokeStyle='#8c5c30';c.lineWidth=3.8;c.stroke(pole);c.strokeStyle='#c28a52';c.lineWidth=1.2;c.beginPath();c.moveTo(-4,-2);c.lineTo(-4,-66);c.moveTo(-16,-57);c.lineTo(10,-57);c.stroke();
  c.beginPath();for(const y of[-8,-24]){c.rect(-5.6,y,5.2,3)}c.moveTo(-.4,-70);c.arc(-3,-70,2.8,0,TAU);fs(c,'#4d566b',OUT,1);
  c.beginPath();c.moveTo(-3,-84);c.quadraticCurveTo(1.5,-77,-3,-72);c.quadraticCurveTo(-7.5,-77,-3,-84);c.closePath();fs(c,BRASS,OUT,1.3);
  /* the banner */
  const amp=1.8+F*3.5,wv=(y)=>{const q=(y+55)/30;return Math.sin(t*3.2-(y+55)*.2)*amp*q+q*1.2},bp=[];
  for(let i=0;i<=6;i++){const y=-55+i*5;bp.push([-16+wv(y),y])}bp.push([-16+wv(-22),-20],[-3+wv(-27),-28],[10+wv(-22),-20]);for(let i=6;i>=0;i--){const y=-55+i*5;bp.push([10+wv(y),y])}
  c.beginPath();bp.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();fs(c,'#b7362c',OUT,1.8);
  c.beginPath();for(const x0 of[-10,3]){c.moveTo(x0+wv(-55),-55);for(let i=1;i<=6;i++){const y=-55+i*5;c.lineTo(x0+wv(y)+Math.sin(t*3.2-i)*.6,y)}for(let i=6;i>=0;i--){const y=-55+i*5;c.lineTo(x0+3.5+wv(y),y)}c.closePath()}c.fillStyle='rgba(70,10,14,.3)';c.fill();
  c.beginPath();c.rect(-16+wv(-55),-55,26,3.2);fs(c,BRASS,OUT,1);
  c.strokeStyle='#e2b84d';c.lineWidth=1;c.beginPath();c.moveTo(-14+wv(-24),-23);c.lineTo(-3+wv(-29),-30.4);c.lineTo(8+wv(-24),-23);c.stroke();
  const bx=-3+wv(-40),by=-40;if(F>0)glow(c,bx,by,26,'255,220,120',.8*F);
  c.strokeStyle=BRASS;c.lineWidth=1.3;ell(c,bx,by,8.2,8.2);c.stroke();tJ_horn(c,bx+.5,by+3.6,.62,F>.3?'#fff2b0':'#e8c25a');
  /* tassels on the crossbar ends */
  c.beginPath();for(const x of[-18,12]){const sw=Math.sin(t*2.6+x)*1.5;c.moveTo(x,-56);c.lineTo(x+sw,-46);c.moveTo(x+sw+1.6,-45);c.arc(x+sw,-45,1.6,0,TAU)}c.strokeStyle='#e2b84d';c.lineWidth=1.4;c.stroke();
  /* stones at its foot and the war drum */
  c.beginPath();for(const q of[[-8,-1.5,4.5,3],[1.5,-1,4,2.6],[-3,-4,3.6,2.6]]){c.moveTo(q[0]+q[2],q[1]);c.ellipse(q[0],q[1],q[2],q[3],0,0,TAU)}fs(c,'#a39c8c',OUT,1.3);
  const dx=-21,dsh=F*Math.sin(t*60)*.6;c.save();c.translate(dx+dsh,0);
  c.beginPath();c.moveTo(-9,-13);c.lineTo(-9,-1);c.ellipse(0,-1,9,3.2,0,Math.PI,0,true);c.lineTo(9,-13);c.closePath();fs(c,'#a8382a',OUT,1.6);
  c.fillStyle='rgba(40,0,0,.25)';c.beginPath();c.moveTo(3,-13);c.lineTo(9,-13);c.lineTo(9,-1);c.ellipse(0,-1,9,3.2,0,0,Math.PI*.35);c.closePath();c.fill();
  c.strokeStyle='#ead9a6';c.lineWidth=1.1;c.beginPath();for(let i=0;i<6;i++){const x=-8+i*3.2;c.moveTo(x,-11.5);c.lineTo(x+1.6,-2.2);c.lineTo(x+3.2,-11.5)}c.stroke();
  c.strokeStyle='#5b3a22';c.lineWidth=2;c.beginPath();c.moveTo(-9,-2.4);c.ellipse(0,-2.4,9,3.2,0,Math.PI,0,true);c.stroke();
  ell(c,0,-13,9,3.2);fs(c,F>.3?'#fff8e0':'#efe2c4','#5b3a22',2);
  c.beginPath();c.moveTo(-6,-20);c.lineTo(3,-12.5);c.moveTo(6,-21);c.lineTo(-2,-13);c.strokeStyle=OUT;c.lineWidth=3;c.stroke();c.strokeStyle='#c28a52';c.lineWidth=1.5;c.stroke();
  c.restore();
  if(F>0){c.strokeStyle='rgba(255,236,160,'+F+')';c.lineWidth=2;c.beginPath();for(const s of[-1,1])for(let j=0;j<2;j++){const rad=6+j*6+(1-F)*10,a0=s>0?0:Math.PI;c.moveTo(dx+Math.cos(a0-.6)*rad,-16+Math.sin(a0-.6)*rad);c.arc(dx,-16,rad,a0-.6,a0+.6)}c.stroke()}
  c.restore()};
DTOWER_ART.levy=function(c,l,st){const t=st.t||0,F=st.fire||0;c.save();c.scale(.86,.86);c.lineJoin='round';c.lineCap='round';
  /* rusted spears stuck in the ground, one with a skull on it */
  const sh=new Path2D(),tips=[[13,0,17,-42],[21,0,27,-36],[29,0,26,-30]];for(const q of tips){sh.moveTo(q[0],q[1]);sh.lineTo(q[2],q[3])}
  c.strokeStyle=OUT;c.lineWidth=3.8;c.stroke(sh);c.strokeStyle='#6a5236';c.lineWidth=2;c.stroke(sh);
  c.beginPath();for(const q of tips){const dx=q[2]-q[0],dy=q[3]-q[1],m=Math.hypot(dx,dy),ux=dx/m,uy=dy/m,x=q[2],y=q[3];c.moveTo(x-uy*2.4,y+ux*2.4);c.lineTo(x+ux*7-uy*1.5,y+uy*7+ux*1.5);c.lineTo(x+ux*5,y+uy*5);c.lineTo(x+uy*2.4,y-ux*2.4);c.closePath()}fs(c,'#a8603a',OUT,1.1);
  tJ_skulls(c,[[18.2,-30,.8]]);
  /* the pole: lashed long bones */
  const bn=new Path2D(),kn=new Path2D();const segs=[[-3,0,-3,-24],[-3.5,-24,-2.5,-47],[-3,-47,-3,-66],[-19,-56,13,-56]];
  for(const q of segs){bn.moveTo(q[0],q[1]);bn.lineTo(q[2],q[3]);for(const e of[[q[0],q[1]],[q[2],q[3]]]){const hor=q[1]===q[3],ox=hor?0:1.8,oy=hor?1.8:0;kn.moveTo(e[0]-ox+2,e[1]-oy);kn.arc(e[0]-ox,e[1]-oy,2,0,TAU);kn.moveTo(e[0]+ox+2,e[1]+oy);kn.arc(e[0]+ox,e[1]+oy,2,0,TAU)}}
  c.strokeStyle=OUT;c.lineWidth=6.2;c.stroke(bn);c.fillStyle=BONE2;c.fill(kn);c.lineWidth=1.1;c.stroke(kn);c.strokeStyle=BONE2;c.lineWidth=4;c.stroke(bn);c.strokeStyle=BONE;c.lineWidth=1.4;c.beginPath();for(const q of segs){const hor=q[1]===q[3];c.moveTo(q[0]-(hor?0:1)+(hor?3:0),q[1]-(hor?1:0)-(hor?0:3));c.lineTo(q[2]-(hor?0:1)-(hor?3:0),q[3]-(hor?1:0)+(hor?0:3))}c.stroke();
  c.beginPath();for(const y of[-24,-47])c.rect(-6.5,y-2.5,7,5);c.rect(-6.5,-58.5,7,5);fs(c,RAG,OUT,1);
  /* chains hanging from the crossbar ends */
  const ch=new Path2D();for(const x of[-19,13])tJ_chain(ch,[[x,-55],[x+Math.sin(t*1.8+x)*1.5,-40]],4.6);c.strokeStyle=OUT;c.lineWidth=2.6;c.stroke(ch);c.strokeStyle='#6a646e';c.lineWidth=1.1;c.stroke(ch);
  c.beginPath();for(const x of[-19,13]){const sx=x+Math.sin(t*1.8+x)*1.5;c.moveTo(sx,-40);c.quadraticCurveTo(sx+3,-36,sx,-34)}c.strokeStyle=OUT;c.lineWidth=2.6;c.stroke();c.strokeStyle='#8a8090';c.lineWidth=1.2;c.stroke();
  /* the rag banner, torn, with a bloody horn daubed on it */
  const amp=1.4+F*3,wv=y=>{const q=(y+54)/30;return Math.sin(t*2.4-(y+54)*.22)*amp*q+q*1.4},bp=[];
  for(let i=0;i<=6;i++){const y=-54+i*4.6;bp.push([-15+wv(y),y])}const bot=[[-15,-22],[-11,-17],[-8,-25],[-4,-15],[0,-24],[4,-19],[6,-26],[9,-18],[9,-24]];for(const p of bot)bp.push([p[0]+wv(p[1]),p[1]]);for(let i=6;i>=0;i--){const y=-54+i*4.6;bp.push([9+wv(y),y])}
  c.beginPath();bp.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();fs(c,RAG,OUT,1.7);
  c.beginPath();for(const q of[[-10,-46,2.2,1.6],[5,-33,1.8,2.4],[-12,-29,1.5,1.2]]){const x=q[0]+wv(q[1]);c.moveTo(x+q[2],q[1]);c.ellipse(x,q[1],q[2],q[3],.4,0,TAU)}c.moveTo(-8+wv(-50),-54);c.lineTo(-6+wv(-46),-46);c.lineTo(-2+wv(-50),-54);c.fillStyle=RAG2;c.fill();
  const bx=-3+wv(-40),by=-40;if(F>0)glow(c,bx,by,26,'255,40,30',.8*F);
  c.save();c.translate(bx+.5,by+3.6);c.beginPath();tJ_hornPath(c,0,0,.62);c.fillStyle=F>.3?'#e04030':MEAT2;c.fill();c.restore();
  drip(c,bx-3,by+4.5,4+F*3,1.1);drip(c,bx+3.5,by+2.5,6,1);
  /* the skull on top, horned, with red eyes */
  c.beginPath();for(const s of[-1,1]){c.moveTo(-3+s*4,-74);c.quadraticCurveTo(-3+s*11,-77,-3+s*10,-85);c.quadraticCurveTo(-3+s*8,-79,-3+s*2.5,-77);c.closePath()}fs(c,'#7a6a5e',OUT,1.3);
  tJ_skulls(c,[[-3,-66,1.45]]);zeye(c,-5.8,-71.8,.9+F*.6);zeye(c,-.2,-71.8,.9+F*.6);
  /* a heap of skulls at its foot */
  tJ_skulls(c,[[-23,-1,1.05],[-14,0,.95],[-19,-8,1]]);
  if(F>0){c.strokeStyle='rgba(255,90,60,'+F+')';c.lineWidth=1.8;ell(c,-3,-70,10+(1-F)*14,10+(1-F)*14);c.stroke()}
  c.restore()};
