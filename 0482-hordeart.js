
/* ================= the horde =================
   Every enemy, living and dead, in one function each: NEW_ART[key](c,a,k,t,e,D) (a = walk phase, k = attack swing, t = time, e = the enemy or a
   partial object, D = the hollowed world). Ability poses are read from e (windK, chargeK, hornK, tongueK, hopK, spitK, digK, sunK, hurlK, stompK,
   slamK, roarK, rageK, castK, throwK, loaded, breathK, leapK, regen, dig), all set by ABIL in 0484-horde.js. Each part keeps its own small helpers. */
var NEW_ART=window.NEW_ART||(window.NEW_ART={});
/* ---------- the Gnawling, the Sapper, the Gloomwing ---------- */
/* NEW_ART.<key>(c,a,k,t,e,D): origin = feet (the bat: the middle of its body), facing right, y up is negative. a = walk phase, k = attack 0..1 (peak at .5),
   t = seconds, e = the enemy or a partial object (read defensively), D = the hollowed world. Every colour goes through REMAP (silhouettes in the stories). */
var NEW_ART=window.NEW_ART||(window.NEW_ART={});

/* ---------- small shared tools ---------- */
function agA_c(col){return REMAP&&typeof col==='string'?REMAP(col):col}
function agA_e(c,x,y,rx,ry,col,rot){c.fillStyle=agA_c(col);c.beginPath();c.ellipse(x,y,rx,ry,rot||0,0,TAU);c.fill()}
/* fill a Path2D, shade inside it (clipped), then outline it */
function agA_P(c,p,fill,lw,shade){c.fillStyle=agA_c(fill);c.fill(p);if(shade){c.save();c.clip(p);shade();c.restore()}
  if(lw){c.strokeStyle=agA_c(OUT);c.lineWidth=lw;c.lineJoin='round';c.lineCap='round';c.stroke(p)}}
/* the same for a union of overlapping shapes: outline under, fill over, so the seams vanish */
function agA_U(c,p,fill,lw,shade){c.strokeStyle=agA_c(OUT);c.lineWidth=lw*2;c.lineJoin='round';c.stroke(p);c.fillStyle=agA_c(fill);c.fill(p);if(shade){c.save();c.clip(p);shade();c.restore()}}
function agA_L(c,pts,col,lw){c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.strokeStyle=agA_c(col);c.lineWidth=lw;c.lineCap='round';c.lineJoin='round';c.stroke()}
function agA_Q(c,x0,y0,cx,cy,x1,y1,col,lw){c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(cx,cy,x1,y1);c.strokeStyle=agA_c(col);c.lineWidth=lw;c.lineCap='round';c.stroke()}
/* an outlined curve: dark under, colour over */
function agA_QO(c,x0,y0,cx,cy,x1,y1,col,lw){agA_Q(c,x0,y0,cx,cy,x1,y1,OUT,lw+2.2);agA_Q(c,x0,y0,cx,cy,x1,y1,col,lw)}
function agA_tri(c,pts,col,lw){poly(c,pts);fs(c,col,OUT,lw||.7)}
function agA_ss(u){u=clamp(u,0,1);return u*u*(3-2*u)}
/* keyframes: K = [[k, v0, v1, ...], ...] sorted by k; smooth between them */
function agA_kf(k,K){if(k<=K[0][0])return K[0].slice(1);for(let i=1;i<K.length;i++)if(k<=K[i][0]){const u=agA_ss((k-K[i-1][0])/(K[i][0]-K[i-1][0]));return K[i].slice(1).map((v,j)=>lerp(K[i-1][j+1],v,u))}return K[K.length-1].slice(1)}
/* two-bone reach: the joint between (hx,hy) and (fx,fy); dir 1 bends it forward (+x) for a leg hanging down */
function agA_ik(hx,hy,fx,fy,l1,l2,dir){let dx=fx-hx,dy=fy-hy,d=Math.hypot(dx,dy)||.001;const m=l1+l2-.01;if(d>m){fx=hx+dx/d*m;fy=hy+dy/d*m;dx=fx-hx;dy=fy-hy;d=m}
  const g=Math.atan2(dy,dx)-dir*Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));return[hx+Math.cos(g)*l1,hy+Math.sin(g)*l1,fx,fy]}
function agA_limb(c,x0,y0,x1,y1,x2,y2,col,w0,w1){const w=(w0+w1)/2;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.lineTo(x2,y2);c.lineCap='round';c.lineJoin='round';c.strokeStyle=agA_c(OUT);c.lineWidth=w+2.4;c.stroke();c.strokeStyle=agA_c(col);c.lineWidth=w;c.stroke()}
/* several small triangles (teeth, fangs) in one path */
function agA_teeth(c,T,col,lw){c.beginPath();for(const q of T){c.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)c.lineTo(q[i],q[i+1]);c.closePath()}c.fillStyle=agA_c(col);c.fill();if(lw){c.strokeStyle=agA_c(OUT);c.lineWidth=lw;c.lineJoin='round';c.stroke()}}
/* ribs across a wound: bone curves with a dark edge, from x0 to x1 at each y */
function agA_ribs(c,x0,x1,Y){c.beginPath();for(const y of Y){c.moveTo(x0,y-.4);c.quadraticCurveTo((x0+x1)/2,y+.9,x1,y-.2)}c.lineCap='round';c.strokeStyle=agA_c(OUT);c.lineWidth=1.9;c.stroke();c.strokeStyle=agA_c(BONE);c.lineWidth=.95;c.stroke()}
/* level of detail: the smallest touches are left out when a figure is drawn small (set per figure from the canvas transform) */
var agA_hi=true;function agA_lod(c){const m=c.getTransform();agA_hi=Math.hypot(m.a,m.b)>=2.3}
/* a point given by a frame o = [x, y, cos, sin] */
function agA_at(o,x,y){return[o[0]+x*o[2]-y*o[3],o[1]+x*o[3]+y*o[2]]}

/* ---------- goblin parts ---------- */
/* a bare goblin foot, its ankle at (x,y): a long pointed sole with a claw (bone toes in the dark) */
function agA_foot(c,x,y,ang,col,D){c.save();c.translate(x,y);c.rotate(ang);const p=new Path2D();p.moveTo(-2,1.7);p.quadraticCurveTo(-2.6,-.9,0,-.9);p.quadraticCurveTo(2.4,-.6,3.6,.6);p.lineTo(5.3,1.5);p.quadraticCurveTo(1.6,2.4,-2,1.7);p.closePath();
  agA_P(c,p,col,1.1);if(D){agA_L(c,[2.6,1.2,4.6,1.6],BONE,.9)}else if(agA_hi)agA_L(c,[2.4,1.7,3.2,.9],'rgba(43,33,48,.7)',.6);c.restore()}
/* one running leg: p is its phase (0..PI in the air going forward, PI..2PI on the ground going back). drag = the dead leg that slides */
function agA_gleg(c,hx,hy,p,S,L,lift,col,D,drag){const sp=Math.sin(p);let fx=hx-S*Math.cos(p)+.8,fy=-Math.max(0,sp)*lift,ang=sp>0?.65*Math.cos(p)*Math.min(1,sp*3):0;
  if(drag){fx=hx-S*.35*Math.cos(p)-2.6;fy=0;ang=.5}
  const q=agA_ik(hx,hy,fx,fy-1.7,L,L*.95,1);agA_limb(c,hx,hy,q[0],q[1],q[2],q[3],col,3.1,2.4);
  if(D){const mx=(q[0]+q[2])/2,my=(q[1]+q[3])/2;line(c,q[0],q[1],mx+(q[2]-mx)*.6,my+(q[3]-my)*.6,BONE,1)}
  agA_foot(c,q[2],q[3],ang,col,D);return q}
/* an ear: base at (x,y), side -1 points back, elev lifts it, torn bites it off (the dead) */
function agA_ear(c,x,y,side,elev,sc,sk,inner,shd,torn){c.save();c.translate(x,y);c.scale(side*sc,sc);c.rotate(-elev);const L=13,W=2.9,p=new Path2D();
  if(torn){p.moveTo(0,-W);p.lineTo(L*.38,-W*1.1);p.lineTo(L*.46,-W*.2);p.lineTo(L*.6,-W*.55);p.lineTo(L*.55,W*.25);p.lineTo(L*.47,W*.15);p.lineTo(L*.4,W*.85);p.lineTo(0,W);p.closePath()}
  else{p.moveTo(0,-W);p.lineTo(L*.32,-W*1.15);p.lineTo(L*.52,-W*1.02);p.lineTo(L*.58,-W*.42);p.lineTo(L*.68,-W*.88);p.lineTo(L,-W*.12);p.lineTo(L*.8,W*.38);p.lineTo(L*.73,W*.08);p.lineTo(L*.62,W*.66);p.lineTo(L*.3,W*1.05);p.lineTo(0,W);p.closePath()}
  if(agA_hi)agA_P(c,p,sk,1.2,()=>{agA_e(c,L*.4,W*.15,L*.36,W*.5,inner);agA_e(c,L*.5,W*1.5,L*.7,W*.95,shd);if(torn){agA_e(c,L*.55,0,1.4,W*1.2,MEAT2)}});
  else{agA_P(c,p,sk,1.2);agA_e(c,L*.4,W*.15,L*.34,W*.48,torn?MEAT2:inner)}c.restore()}
/* a goblin head, origin its centre, facing right. o: sk skin, shd shade, hi highlight, eb/ef ear lift, m mouth open, D dead (jaw = hanging jaw angle), kind 'sap' adds the bandana and goggles */
function agA_head(c,t,o){const sk=o.sk,D=o.D,m=o.m||0,sap=o.kind==='sap';
  /* bandana tails stream behind the head */
  if(sap){const fl=t*15,col=D?'#5e2626':'#c8443a';for(let i=0;i<2;i++){const ph=fl+i*1.7,yy=-3.6+i*1.6,w1=Math.sin(ph)*1.3,w2=Math.sin(ph-1.3)*1.8;
    const p=new Path2D();p.moveTo(-5.6,yy-.9);p.quadraticCurveTo(-8.6,yy-1.6+w1,-11.6-i,yy-1+w2);p.lineTo(-11-i+(D?1.2:0),yy+1.2+w2);p.quadraticCurveTo(-8.4,yy+1+w1,-5.6,yy+1);p.closePath();agA_P(c,p,col,1,()=>agA_e(c,-9,yy+1.4,4,1,'rgba(60,0,0,.35)'))}}
  agA_ear(c,-4.6,-2.4,-1,o.eb,1,sk,o.inner,o.shd,false);
  agA_ear(c,3.4,-3.8,1,o.ef,.84,sk,o.inner,o.shd,D);
  /* skull and the jutting jaw */
  const p=new Path2D();p.ellipse(0,-.9,6.9,6.1,0,0,TAU);if(!D){p.moveTo(8,2.6);p.ellipse(3.4,2.6,4.6,3.1,0,0,TAU)}
  agA_U(c,p,sk,1.5,()=>{agA_e(c,-4.6,2.8,6,7.4,o.shd);agA_e(c,-.8,-4.8,3.6,1.6,o.hi);
    if(D){agA_e(c,-3.4,-4.6,3.4,2.3,BONE);agA_e(c,-3.4,-3.2,3.4,.9,'rgba(90,70,60,.35)');agA_L(c,[-5.6,-4.8,-4.4,-4,-3.6,-5,-2.4,-4.2],'#6e5a4a',.55);agA_L(c,[-6.4,1.8,-4.4,3.6],MEAT,.9)}
    else if(agA_hi){agA_e(c,-2.6,-1.8,.8,.7,'rgba(60,90,20,.55)');agA_e(c,-3.6,.6,.55,.5,'rgba(60,90,20,.55)')}});
  /* hair: three strands that whip back */
  if(!sap){const sw=Math.sin(t*4+o.hp)*.8;c.strokeStyle=agA_c(D?'#2e2e26':OUT);c.lineWidth=1;c.lineCap='round';c.beginPath();
    if(D){for(const q of[[-2.6,-6.2],[-1,-6.9]]){c.moveTo(q[0],q[1]);c.quadraticCurveTo(q[0]-2.4,q[1]-1.4,q[0]-4.6+sw*.4,q[1]+1.6+sw*.3)}}
    else for(const q of[[-1.8,-6.6],[-.4,-7],[1,-6.9]]){c.moveTo(q[0],q[1]);c.quadraticCurveTo(q[0]-1.4,q[1]-3.2,q[0]-3.6+sw,q[1]-3+sw*.4)}c.stroke()}
  /* eyes */
  if(D){agA_e(c,2.2,-1.6,2.4,2.4,'#1b0b0e');zeye(c,2.4,-1.5,1.25);ell(c,6.2,-1.8,1.3,1.8);fs(c,'#c9ccb4',OUT,.8);agA_L(c,[5.2,-3.4,7.2,-2.6],OUT,1.1)}
  else{ell(c,2.2,-1.6,2.25,2.35);fs(c,'#ffe14d',OUT,.9);agA_e(c,3,-1.4,.95,1.35,'#1b1020');agA_e(c,1.5,-2.4,.55,.55,'#fff');
    ell(c,6.2,-1.8,1.35,2);fs(c,'#ffe14d',OUT,.8);agA_e(c,6.6,-1.6,.6,1.1,'#1b1020');
    /* an angry brow, a V over the nose */
    const b=new Path2D();b.moveTo(-.8,-4.2);b.quadraticCurveTo(2,-5.4,4.7,-2.7);b.lineTo(4.5,-1.9);b.quadraticCurveTo(2,-3.7,-.6,-3.2);b.closePath();agA_P(c,b,o.brow,0);
    const b2=new Path2D();b2.moveTo(5.2,-2.8);b2.quadraticCurveTo(6.4,-4.6,7.8,-4.3);b2.lineTo(7.8,-3.5);b2.quadraticCurveTo(6.5,-3.6,5.5,-2.2);b2.closePath();agA_P(c,b2,o.brow,0)}
  /* goggles over the eyes (cracked and pushed up on the dead) */
  if(sap){const gy=D?-5.2:-1.8;c.strokeStyle=agA_c(OUT);c.lineWidth=1.6;c.beginPath();c.moveTo(-6.6,gy-.6);c.lineTo(0,gy-.8);c.stroke();c.strokeStyle=agA_c('#3a2a22');c.lineWidth=.9;c.stroke();
    for(const g of[[2.2,gy,2.7],[6.3,gy-.2,2.1]]){ell(c,g[0],g[1],g[2],g[2]*1.05);fs(c,D?'#7a6a3a':'#d9a441',OUT,1);ell(c,g[0],g[1],g[2]*.68,g[2]*.72);
      if(D){fs(c,'#3a4a48',OUT,.6);agA_L(c,[g[0]-1.2,g[1]-1,g[0]+.3,g[1]+.2,g[0]-.2,g[1]+1.4],'#cfe0d8',.5)}
      else{fs(c,'#e8f4f0',OUT,.6);agA_e(c,g[0]+g[2]*.2,g[1]+.2,g[2]*.26,g[2]*.3,'#1b1020');agA_e(c,g[0]-g[2]*.3,g[1]-g[2]*.32,g[2]*.2,g[2]*.14,'rgba(255,255,255,.9)')}}
    line(c,3.9,gy-.4,4.7,gy-.5,OUT,1.1);
    /* the bandana knotted over the brow */
    const bp=new Path2D();bp.moveTo(-6.8,-3.2);bp.quadraticCurveTo(-1,-8.4,6.2,-5.8);bp.lineTo(5.8,-4.2);bp.quadraticCurveTo(-.8,-6.8,-6.6,-1.2);bp.closePath();
    agA_P(c,bp,D?'#5e2626':'#c8443a',1.1,()=>{agA_e(c,0,-7.4,6,1.3,D?'rgba(255,150,150,.15)':'rgba(255,200,180,.35)');for(const q of[[-2.6,-5.6],[.4,-6.4],[3.2,-6.4]])agA_e(c,q[0],q[1],.45,.45,D?'#8a6a5a':'#f6efdc')});
    ell(c,-6.2,-2.4,1.4,1.2);fs(c,D?'#5e2626':'#c8443a',OUT,.9)}
  /* the nose: long and hooked (rotted short in the dark) */
  const np=new Path2D();if(D){np.moveTo(4.8,-.4);np.quadraticCurveTo(7.6,0,8.6,2.2);np.lineTo(7.4,2.4);np.lineTo(7.2,1.6);np.lineTo(6.2,2.6);np.closePath()}
  else{np.moveTo(4.6,-.7);np.quadraticCurveTo(8.8,-.3,10.9,3);np.quadraticCurveTo(8.6,3.5,6.2,2.6);np.closePath()}
  agA_P(c,np,sk,1.1,()=>agA_e(c,8,3.4,3.2,1.3,o.shd));if(D)agA_e(c,7.4,1.6,.6,.5,'#1b0b0e');else if(agA_hi)agA_e(c,7,2.1,.5,.38,OUT);
  /* the mouth */
  if(D){const jw=o.jaw;
    /* the cavity between the upper lip and the dropped jaw */
    const ca=Math.cos(jw),sa=Math.sin(jw),J=(x,y)=>[-.2+x*ca-y*sa,2.6+x*sa+y*ca],j1=J(7.6,.4),j2=J(.8,1.2);
    poly(c,[-.4,2.5,8.2,2.9,j1[0],j1[1],j2[0],j2[1]]);fs(c,o.throat||'#2a0508',OUT,1);
    if(o.glowIn)glow(c,(4+j1[0])/2,(3+j1[1])/2,7,o.glowIn,.8);
    agA_teeth(c,[1.6,3.4,7.2].map(x=>[x-.6,2.6,x,4.2,x+.6,2.7]),BONE,0);
    c.save();c.translate(-.2,2.6);c.rotate(jw);const jp=new Path2D();jp.moveTo(-.8,-.2);jp.quadraticCurveTo(3,4.2,8.2,2.4);jp.lineTo(8.2,.6);jp.quadraticCurveTo(4,1.6,.4,-.6);jp.closePath();
    agA_P(c,jp,sk,1.1,()=>agA_e(c,3,3.2,5,1.4,o.shd));agA_teeth(c,[2.6,4.6,7].map(x=>[x-.55,1.2,x,-.4,x+.55,1.1]),BONE,0);c.restore();
    const dj=J(6.2,2.4);drip(c,dj[0],dj[1],1.6+Math.abs(Math.sin(t*2.3))*2.2,.9)}
  else{const mo=.7+m*2.4,mp=new Path2D();mp.moveTo(.8,3.3);mp.quadraticCurveTo(4.2,4.5,8,3.8);mp.quadraticCurveTo(5.8,4+mo*1.5,2.8,3.8+mo);mp.quadraticCurveTo(1.2,3.8+mo*.6,.8,3.3);mp.closePath();
    agA_P(c,mp,'#4a1424',.9,()=>{if(m>.3)agA_e(c,4.4,4.2+mo,2.2,1.2,'#d2566a')});
    agA_teeth(c,[[2.6,3.85,3.2,5.2,3.8,3.95],[5.2,4.05,5.75,5.2,6.3,3.95],[7,4.2,7.5,2.6,8.1,3.9]],'#fffbe6',.6)}}

/* the goblin knife: a crude notched blade (rusted in the dark). Origin = the fist, pointing +x */
function agA_knife(c,D){rr(c,-2.4,-.8,3.6,1.6,.6);fs(c,D?'#3a2c22':'#6b4423',OUT,.9);if(agA_hi){c.beginPath();c.moveTo(-1.6,-.8);c.lineTo(-1.6,.8);c.moveTo(-.4,-.8);c.lineTo(-.4,.8);c.strokeStyle=agA_c(D?'#5a4636':'#c9a46a');c.lineWidth=.6;c.stroke()}
  agA_tri(c,[1.2,-1.5,1.8,-1.5,1.8,1.5,1.2,1.5],D?'#4a4048':'#4d4d5c',.6);
  const p=new Path2D();p.moveTo(1.8,-1.1);p.lineTo(4.4,-1.4);p.lineTo(5,-.7);p.lineTo(5.8,-1.5);p.lineTo(7.4,-1.2);p.lineTo(8,-.6);p.lineTo(10.2,0);p.lineTo(7.4,1.2);p.lineTo(1.8,1.2);p.closePath();
  if(agA_hi)agA_P(c,p,D?'#8a7f74':'#d8dee8',1,()=>{agA_e(c,6,1.4,5,1.1,D?'rgba(110,40,20,.6)':'rgba(70,80,110,.3)');agA_e(c,5,-.4,3.4,.45,'rgba(255,255,255,.55)');if(D)agA_e(c,8,.2,1.2,.9,'rgba(140,30,20,.7)')});
  else{agA_P(c,p,D?'#8a7f74':'#d8dee8',1);agA_L(c,[2.4,-.3,7.4,-.3],D?'rgba(140,30,20,.7)':'rgba(255,255,255,.6)',.5)}}
/* a fist */
function agA_fist(c,x,y,col,r){ell(c,x,y,r||1.6,(r||1.6)*.9);fs(c,col,OUT,1)}

/* ================= the Gnawling (and the Shambler) ================= */
function agA_gnaw(c,a,k,t,e,D){const P=e||{};
  const SK=D?ROT:'#84c043',SKF=D?ROT2:'#6a9a36',SHD=D?'rgba(30,40,20,.38)':'rgba(40,70,15,.33)',HI=D?'rgba(220,235,200,.42)':'rgba(225,255,170,.45)';
  const s=swing(k),A=agA_kf(k,[[0,0,0],[.28,1,0],[.48,0,1],[.72,0,.35],[1,0,0]]),wind=A[0],hit=A[1];
  const bob=D?Math.max(0,Math.sin(a))*1.6:Math.abs(Math.sin(a))*1.3,br=Math.sin(t*3.1);
  const lean=(D?.24+Math.sin(a)*.08:.17+Math.sin(a*2)*.03)-wind*.24+hit*.24,hy=-7.6-bob+(D?.6:0);
  const fr=[0,hy,Math.cos(lean),Math.sin(lean)];
  /* far leg (darker), the back flap of the loincloth */
  agA_gleg(c,-1.2,hy,a+Math.PI,5.2,4.6,3,SKF,D,D);
  c.save();c.translate(0,hy);c.rotate(lean);
  { const sw=Math.sin(a*2+1.2)*.9+Math.sin(t*5)*.25;const p=new Path2D();p.moveTo(-4.4,-1.2);p.lineTo(-1.6,-.6);p.lineTo(-2.4+sw*.6,3.4);p.lineTo(-3.4+sw,2.6);p.lineTo(-4.6+sw,3.8);p.closePath();agA_P(c,p,D?RAG2:'#6e3420',1)}
  /* the far arm: swings against the legs (both arms reach forward on the dead) */
  { let a1,a2;if(D){a1=1.25+Math.sin(a-.8)*.3+s*.5;a2=a1+.25+Math.sin(a-1.6)*.2}else{a1=1.45-Math.sin(a)*.55+hit*.6+wind*.3;a2=a1-.75}
    const sx=-1.8,sy=-8,ex=sx+Math.cos(a1)*3.8,ey=sy+Math.sin(a1)*3.8,hx=ex+Math.cos(a2)*3.6,hy2=ey+Math.sin(a2)*3.6;agA_limb(c,sx,sy,ex,ey,hx,hy2,SKF,2.4,2.1);
    if(D){c.strokeStyle=agA_c(BONE2);c.lineWidth=.8;c.beginPath();for(const d of[-.9,0,.9]){c.moveTo(hx,hy2+d*.5);c.lineTo(hx+2.6,hy2+d*1.3)}c.stroke()}else agA_fist(c,hx,hy2,SKF,1.45)}
  c.restore();
  /* near leg */
  agA_gleg(c,1.4,hy,a,5.2,4.6,3,SK,D,false);
  c.save();c.translate(0,hy);c.rotate(lean);
  /* the old knife still stuck in the dead one's back */
  if(D){c.save();c.translate(-4.6,-7.4);c.rotate(-2.5);agA_knife(c,true);c.restore()}
  /* torso: a pot belly that breathes */
  c.save();c.scale(1+br*.015,1+br*.025);
  const tp=new Path2D();tp.moveTo(-4.3,-.6);tp.quadraticCurveTo(-6.5,-5.8,-3.7,-9.9);tp.quadraticCurveTo(-.4,-11.9,2.8,-10.3);tp.quadraticCurveTo(7.6,-6.6,5.5,-1.4);tp.quadraticCurveTo(.8,1.7,-4.3,-.6);tp.closePath();
  agA_P(c,tp,SK,1.5,()=>{agA_e(c,-5.2,-3,4.6,8.5,SHD);agA_e(c,3.4,-4.6,2.3,3.4,HI);if(!D&&agA_hi){agA_Q(c,2.6,-3,3.6,-2.4,4.4,-3.1,'rgba(40,70,15,.6)',.6)}
    if(D){/* a hole in the side: dark, wet, ribs across it */agA_e(c,1.6,-5.2,3.3,3.6,GORE);agA_e(c,1.2,-5.6,2.6,2.8,'#2a0508');
      agA_ribs(c,-1.4,4.6,[-7.2,-5.4,-3.6]);agA_e(c,1.6,-1.8,2.6,.8,MEAT2)}});
  /* the vest: torn leather over the back and shoulders, open on the belly (rags with holes on the dead) */
  const vp=new Path2D();vp.moveTo(-4.7,0);vp.quadraticCurveTo(-6.9,-5.8,-3.9,-10.4);vp.quadraticCurveTo(-.6,-12.3,2.6,-10.7);vp.lineTo(1.6,-8.2);vp.quadraticCurveTo(.2,-5,.9,-1.4);
  if(D){vp.lineTo(.2,1.8);vp.lineTo(-.8,-.4);vp.lineTo(-1.6,2.6);vp.lineTo(-2.6,.2);vp.lineTo(-3.4,3.2);vp.lineTo(-4.1,.4)}else{vp.lineTo(-.2,.5);vp.lineTo(-1.2,-.8);vp.lineTo(-2.2,.9);vp.lineTo(-3.3,-.4)}vp.closePath();
  agA_P(c,vp,D?'#5a4c44':'#8a6338',1.3,()=>{agA_e(c,-5.6,-4,3.2,8.6,'rgba(30,15,5,.35)');agA_e(c,-1.5,-9.8,3,1.2,'rgba(255,220,170,.28)');
    if(D){agA_e(c,-3.2,-6.2,1.1,1.4,'#2a1e1c');agA_e(c,-2,-2.4,.8,.9,'#2a1e1c')}
    else{rr(c,-4.1,-7.6,2.6,2.4,.4);fs(c,'#b08850',null);if(agA_hi){c.strokeStyle=agA_c('#4e3420');c.lineWidth=.55;c.setLineDash([.8,.7]);c.strokeRect(-4.1,-7.6,2.6,2.4);c.setLineDash([]);
      c.beginPath();c.moveTo(-2.6,-2.6);c.lineTo(-1.2,-3.2);c.moveTo(-2.4,-3.6);c.lineTo(-1.6,-2.2);c.lineWidth=.55;c.stroke()}}});
  c.restore();
  /* rope belt and the front of the loincloth, which flaps */
  { const sw=Math.sin(a*2+.4)*1.1+Math.sin(t*6)*.25;const p=new Path2D();p.moveTo(.6,-1.1);p.lineTo(5.2,-1.8);p.lineTo(5.4+sw,2.6);p.lineTo(4.4+sw*.8,1.8);p.lineTo(3.6+sw*.7,3.4);p.lineTo(2.6+sw*.5,2.2);p.lineTo(1.4+sw*.3,3);p.closePath();
    agA_P(c,p,D?RAG2:'#9a4a2e',1.1,()=>agA_e(c,4,3,3,1.6,'rgba(40,10,5,.35)'));
    agA_Q(c,-4.7,-1.1,.4,.1,5.6,-1.9,OUT,2.4);agA_Q(c,-4.7,-1.1,.4,.1,5.6,-1.9,D?'#6a5a4a':'#c9a46a',1.1);ell(c,4.6,-1.7,1,.9);fs(c,D?'#6a5a4a':'#c9a46a',OUT,.8)}
  if(D){/* guts that swing */const g=Math.sin(a*2)*1.1+Math.sin(t*4)*.5;agA_QO(c,1.8,-2.6,2.6+g,1.4,.8+g*1.2,1.8,'#a8454c',1)}
  else{/* a necklace of teeth */agA_Q(c,-2.6,-10.2,.8,-7,4.2,-9.6,'#5b3a22',.9);agA_teeth(c,[[-.6,-8.6,.3],[1.2,-8.1,0],[2.9,-8.5,-.3]].map(q=>{const cs=Math.cos(q[2]),sn=Math.sin(q[2]);return[q[0]-.6*cs,q[1]-.6*sn,q[0]-2*sn,q[1]+2*cs,q[0]+.6*cs,q[1]+.6*sn]}),'#fffbe6',.55)}
  /* the head, nodding with the step */
  c.save();c.translate(D?4:2.8,D?-14:-14.6);c.rotate(D?.06+Math.sin(a+.6)*.09+Math.sin(t*1.3)*.05:Math.sin(a*2+.5)*.05+Math.sin(t*2)*.025-wind*.12+hit*.1);
  const tw=Math.pow(Math.max(0,Math.sin(t*.9)),40)*.45,lag=Math.sin(a*2-.9)*.12;
  agA_head(c,t,{sk:SK,shd:SHD,hi:HI,inner:D?'#5a2a2c':'#d98c7a',brow:'#3e5a22',eb:D?-.08+lag*.6:.22+lag+tw,ef:D?.3:.32+lag*.6+tw*.6,m:D?0:.25+hit*.75+Math.abs(Math.sin(a))*.15,D,jaw:.24+Math.sin(t*3.1)*.08+s*.45,hp:a});
  c.restore();
  /* the near arm: the knife (a clawed reach on the dead) */
  { const sx=.8,sy=D?-7:-7.6;let a1,a2,kr;
    if(D){const la=.62+Math.sin(a)*.1,lb=.3+Math.sin(a+.5)*.12;const K=agA_kf(k,[[0,la,lb],[.3,2.3,2.7],[.5,.25,.05],[.75,.7,.6],[1,la,lb]]);a1=K[0]+Math.sin(t*2)*.03;a2=K[1]}
    else{const ia=1.15+Math.sin(a)*.35,ib=.05+Math.sin(a)*.3;const K=agA_kf(k,[[0,ia,ib,ib-.55],[.28,2.3,2.9,-.75],[.46,.05,-.08,-.06],[.7,.55,.35,.05],[1,ia,ib,ib-.55]]);a1=K[0];a2=K[1];kr=K[2]}
    const ex=sx+Math.cos(a1)*3.8,ey=sy+Math.sin(a1)*3.8,hx=ex+Math.cos(a2)*3.7,hy2=ey+Math.sin(a2)*3.7;
    if(!D&&k>.36&&k<.64){/* speed lines behind the thrust */const u=(k-.36)/.28,ca=Math.cos(kr),sa=Math.sin(kr);c.save();c.globalAlpha*=Math.sin(u*Math.PI)*.85;
      for(const d of[-1.6,0,1.6]){const x0=hx-ca*(9-Math.abs(d)*1.5)-sa*d,y0=hy2-sa*(9-Math.abs(d)*1.5)+ca*d;line(c,x0,y0,hx+ca*(d?2:7)-sa*d,hy2+sa*(d?2:7)+ca*d,'#ffffff',d?.7:1.1)}c.restore()}
    if(D){line(c,sx,sy,ex,ey,OUT,4.6);line(c,sx,sy,ex,ey,SK,2.4);line(c,ex,ey,hx,hy2,OUT,2.8);line(c,ex,ey,hx,hy2,BONE,1.1);ell(c,ex,ey,1.6,1.5);fs(c,MEAT2,OUT,.9);
      c.strokeStyle=agA_c(OUT);c.lineWidth=2;c.beginPath();for(const d of[-1,0,1]){c.moveTo(hx,hy2);c.lineTo(hx+Math.cos(a2+d*.45)*3.2,hy2+Math.sin(a2+d*.45)*3.2)}c.stroke();
      c.strokeStyle=agA_c(BONE);c.lineWidth=.9;c.stroke()}
    else{agA_limb(c,sx,sy,ex,ey,hx,hy2,SK,2.5,2.2);c.save();c.translate(hx,hy2);c.rotate(kr);agA_knife(c,false);c.restore();agA_fist(c,hx,hy2,SK,1.55)}}
  c.restore()}
NEW_ART.gnaw=function(c,a,k,t,e,D){c.save();agA_lod(c);agA_gnaw(c,a||0,k||0,t||0,e,!!D);c.restore()};

/* ================= the Sapper (and the Screamer) ================= */
/* the powder keg, lying across its carrier's hands: staves, two iron hoops, a painted warning, powder trickling from a crack, a fuse that fizzes */
function agA_keg(c,t,hot){const W=9.6,H=6,p=new Path2D();p.moveTo(-W,-H*.8);p.quadraticCurveTo(0,-H*1.22,W,-H*.8);p.quadraticCurveTo(W+1.1,0,W,H*.8);p.quadraticCurveTo(0,H*1.22,-W,H*.8);p.quadraticCurveTo(-W-1.1,0,-W,-H*.8);p.closePath();
  /* powder trickling from a split stave */
  if(agA_hi)for(let i=0;i<3;i++){const u=(t*2.4+i/3)%1;agA_e(c,-5.6+Math.sin(i*2.1)*.5,H*.95+u*8,.55*(1-u*.5),.55*(1-u*.5),'rgba(43,33,48,'+(1-u).toFixed(2)+')')}
  agA_P(c,p,'#a8743e',1.5,()=>{for(const y of[-3.1,0,3.1])agA_Q(c,-W-1,y*.8,0,y*1.18,W+1,y*.8,'rgba(80,45,15,.6)',.6);
    agA_e(c,0,H*1.45,W*1.35,H*.78,'rgba(60,30,5,.4)');agA_e(c,-1.5,-H*.92,W*.8,H*.28,'rgba(255,235,190,.4)');
    agA_L(c,[-6.4,H*.5,-5.2,H*.95],'#3a2414',.7)});
  for(const x of[-W*.64,W*.64]){const b=x>0?1.3:-1.3;c.beginPath();c.moveTo(x,-H*1.07);c.quadraticCurveTo(x+b,0,x,H*1.07);c.strokeStyle=agA_c(OUT);c.lineWidth=3;c.lineCap='butt';c.stroke();c.strokeStyle=agA_c('#5d6678');c.lineWidth=1.6;c.stroke();
    if(agA_hi){c.beginPath();c.moveTo(x-.3,-H*.95);c.quadraticCurveTo(x+b-.3,-1,x+b*.7-.3,1);c.strokeStyle=agA_c('rgba(230,240,255,.55)');c.lineWidth=.6;c.stroke();for(const y of[-3,3])agA_e(c,x+b*.6,y,.45,.45,'#c8ccd8')}}
  /* the warning: a red diamond with a flame */
  poly(c,[0,-3.9,3.3,0,0,3.9,-3.3,0]);fs(c,'#c8443a',OUT,.9);c.beginPath();c.moveTo(-1.1,2);c.quadraticCurveTo(-1.8,-.4,0,-2.5);c.quadraticCurveTo(.2,-.8,1,-1.2);c.quadraticCurveTo(1.8,.6,1.1,2);c.closePath();fs(c,'#ffd34d',null);
  /* the near end of the keg, and the bung on top */
  ell(c,W-.1,0,1.5,H*.78);fs(c,'#c99a5e',OUT,1.1);if(agA_hi){ell(c,W-.1,0,.7,H*.42);c.strokeStyle=agA_c('rgba(90,55,20,.6)');c.lineWidth=.5;c.stroke()}
  rr(c,2.2,-H*1.16,2.6,1.6,.5);fs(c,'#6b4423',OUT,.8);
  /* the fuse, the fizz */
  const w=Math.sin(t*9)*.5,tx=5.8+w,ty=-H-6.6+Math.cos(t*7)*.3;c.beginPath();c.moveTo(3.5,-H*1.14);c.bezierCurveTo(3.4,-H-3,6.6,-H-3.2,tx,ty);c.strokeStyle=agA_c(OUT);c.lineWidth=2.4;c.lineCap='round';c.stroke();c.strokeStyle=agA_c('#e9dcb8');c.lineWidth=1.1;c.stroke();
  agA_L(c,[tx-.4,ty+1.5,tx,ty],'#3a2a22',1.1);
  const f=.6+.4*Math.sin(t*37)*Math.sin(t*23+1),big=1+hot*.6;glow(c,tx,ty,(7+f*3)*big,'255,190,70',.45+.25*f);
  c.save();const A0=c.globalAlpha,ns=agA_hi?8:5;for(let i=0;i<ns;i++){const ph=t*3.3+i/ns,u=ph%1,g=i*2.39+Math.floor(ph)*1.7,d=(1+u*6)*big;c.globalAlpha=A0*(1-u);agA_e(c,tx+Math.cos(g)*d,ty+Math.sin(g)*d*.8+u*u*4,.75*(1-u)+.3,.75*(1-u)+.3,u<.45?'#fff6c0':'#ff9a3c')}c.restore();
  const r=(2+f*1.6)*big;poly(c,[tx-r,ty,tx-.5,ty-.5,tx,ty-r,tx+.5,ty-.5,tx+r,ty,tx+.5,ty+.5,tx,ty+r,tx-.5,ty+.5]);c.fillStyle=agA_c('#fffbe0');c.fill();agA_e(c,tx,ty,1,1,'#ffffff')}
/* the sac of corpse gas: a swollen bladder that pulses, sickly green light inside, red veins over it, a knotted neck that leaks */
function agA_sac(c,t,hot){const p1=Math.sin(t*6.3)*.5+.5,p2=Math.sin(t*10.7+1)*.5+.5,sx=1+p1*.06+p2*.02,sy=1+p1*.08;
  glow(c,0,0,24+hot*6,'150,255,90',.28+.3*p1+hot*.15);
  /* the leaking neck and its wisps */
  for(let i=0;i<3;i++){const u=(t*.9+i/3)%1;agA_e(c,3.6+Math.sin(t*2+i*2)*1.5+u*2,-11.5-u*9,1.4+u*2.4,1.2+u*2,'rgba(170,230,90,'+(.45*(1-u)).toFixed(2)+')')}
  c.save();c.scale(sx,sy);
  const p=new Path2D();p.moveTo(-10,1);p.bezierCurveTo(-11,-6,-4.5,-9.4,1,-8.6);p.bezierCurveTo(1.6,-8.8,2.6,-9.4,3,-10);p.lineTo(4.4,-9.6);p.bezierCurveTo(4.4,-8.8,4.6,-8.6,5,-8.2);p.bezierCurveTo(9,-6.6,11.2,-3.4,10.6,.6);
  p.bezierCurveTo(11,5.4,6,8.8,0,8.5);p.bezierCurveTo(-6,8.9,-9.7,5.4,-10,1);p.closePath();
  let g='#8fc24a';if(!REMAP){g=c.createRadialGradient(-1,-.5,0,0,0,11);g.addColorStop(0,'#eaffb0');g.addColorStop(.35,'#b4e05a');g.addColorStop(.75,'#6f9a3a');g.addColorStop(1,'#7a4038')}
  agA_P(c,p,g,1.5,()=>{/* gas swirling inside */for(let i=0;i<(agA_hi?4:2);i++){const q=t*1.3+i*(agA_hi?1.57:3.14);agA_e(c,Math.cos(q)*4.5,Math.sin(q*1.3)*3,2.6,1.8,'rgba(240,255,190,.32)')}
    agA_e(c,0,9.5,13,5,'rgba(70,10,20,.42)');agA_e(c,-10.5,0,3,9,'rgba(70,10,20,.3)');
    /* veins */c.strokeStyle=agA_c('#8a1418');c.lineWidth=.8;c.lineCap='round';c.beginPath();c.moveTo(-9,3);c.quadraticCurveTo(-5,1,-3,4.5);c.lineTo(-1,7.5);c.moveTo(-5,1.8);c.quadraticCurveTo(-5.5,-2,-3,-4);c.moveTo(1,-8);c.quadraticCurveTo(2,-4,5.5,-3);c.lineTo(9,-4.4);c.moveTo(3.4,-4.3);c.lineTo(4,-1);
    c.moveTo(9.6,2);c.quadraticCurveTo(6,3,4.5,6.6);c.moveTo(6.4,3.6);c.lineTo(8.6,6);c.stroke();if(agA_hi){c.strokeStyle=agA_c('rgba(255,120,110,'+(.35+.4*p1).toFixed(2)+')');c.lineWidth=.4;c.stroke()}
    /* stitches where it was sewn shut */if(agA_hi){c.beginPath();c.moveTo(-6,-5.6);c.lineTo(-2.6,-7.2);for(const x of[-5.4,-4.4,-3.4]){c.moveTo(x,-6.8);c.lineTo(x+.4,-5.6)}c.strokeStyle=agA_c('#3a1a14');c.lineWidth=.55;c.stroke()}
    agA_e(c,-4.4,-4.4,2.6,1.3,'rgba(255,255,235,.65)',-.5);agA_e(c,-6.4,-1.8,.7,.6,'rgba(255,255,235,.6)')});
  /* pustules that glow */const PU=[[6.2,-1.6,1.5],[-2.4,5.2,1.2],[7.2,3.6,1]];c.beginPath();for(const q of PU){c.moveTo(q[0]+q[2],q[1]);c.ellipse(q[0],q[1],q[2],q[2],0,0,TAU)}fs(c,'#c9e870',OUT,.7);if(agA_hi)for(const q of PU)agA_e(c,q[0]-.3,q[1]-.3,q[2]*.45,q[2]*.45,'#fbffd8');
  /* the knot */ell(c,3.7,-10.1,1.4,.9);fs(c,'#7a4038',OUT,.8);agA_L(c,[2.6,-10.4,1.2,-12.4],'#c9b48a',.8);agA_L(c,[4.6,-10.5,6.4,-12],'#c9b48a',.8);
  c.restore()}

function agA_sapper(c,a,k,t,e,D){const P=e||{},hot=P.state==='engage'?1:0;
  const SK=D?ROT:'#84c043',SKF=D?ROT2:'#6a9a36',SHD=D?'rgba(30,40,20,.38)':'rgba(40,70,15,.33)',HI=D?'rgba(220,235,200,.42)':'rgba(225,255,170,.45)';
  const s=swing(k),bob=D?Math.max(0,Math.sin(a))*2+Math.abs(Math.sin(a))*.6:Math.abs(Math.sin(a))*1.7;
  const lean=(D?.42:.38)+Math.sin(a*2)*.04+s*.12,hy=-8.6-bob;const fr=[0,hy,Math.cos(lean),Math.sin(lean)];
  const kx=-3.2+Math.sin(a*2+.6)*.45+s*2,ky=-28.8-bob*.75+Math.sin(a*2+1.3)*.7-s*3.5,kr=-.14+Math.sin(a*2)*.05-s*.15,kf=[kx,ky,Math.cos(kr),Math.sin(kr)];
  /* far leg, far arm up to the load */
  agA_gleg(c,-1.2,hy,a+Math.PI,6,4.8,3.8,SKF,D,false);
  { const sh=agA_at(fr,-1.7,-8.6),hd=agA_at(kf,-6.4,D?6.8:5.3),q=agA_ik(sh[0],sh[1],hd[0],hd[1],5.4,5,1);agA_limb(c,sh[0],sh[1],q[0],q[1],q[2],q[3],SKF,2.4,2.1);agA_fist(c,q[2],q[3],SKF,1.5)}
  agA_gleg(c,1.4,hy,a,6,4.8,3.8,SK,D,false);
  c.save();c.translate(0,hy);c.rotate(lean);
  /* torso: a tunic (red, or the rags of it), a belt, a bandolier of little bombs */
  const tp=new Path2D();tp.moveTo(-4.3,-.4);tp.quadraticCurveTo(-6.4,-5.8,-3.6,-10);tp.quadraticCurveTo(-.4,-11.8,2.8,-10.3);tp.quadraticCurveTo(7.2,-6.4,5.4,-1.2);tp.quadraticCurveTo(.8,1.6,-4.3,-.4);tp.closePath();
  agA_P(c,tp,SK,1.5,()=>{agA_e(c,-5,-3,4.4,8.4,SHD)});
  const vp=new Path2D();vp.moveTo(-4.6,.6);vp.quadraticCurveTo(-6.8,-5.8,-3.8,-10.4);vp.quadraticCurveTo(-.4,-12.2,2.9,-10.6);vp.quadraticCurveTo(6.4,-7.6,5.6,-1.6);
  if(D){vp.lineTo(4.6,.6);vp.lineTo(3.8,-.8);vp.lineTo(2.6,1.8);vp.lineTo(1.6,-.2);vp.lineTo(.2,2.2);vp.lineTo(-.8,0);vp.lineTo(-2.2,2.4);vp.lineTo(-3.2,.2)}else{vp.lineTo(4.6,1);vp.lineTo(3.4,.2);vp.lineTo(2,1.4);vp.lineTo(.6,.4);vp.lineTo(-.8,1.4);vp.lineTo(-2.4,.4)}vp.closePath();
  agA_P(c,vp,D?'#5a2e2a':'#9a3328',1.3,()=>{agA_e(c,-5.6,-4,3.4,9,'rgba(40,5,5,.38)');agA_e(c,1.5,-9.6,3.4,1.3,'rgba(255,200,170,.3)');
    if(D){agA_e(c,2.6,-5.2,3,3.3,GORE);agA_e(c,2.3,-5.5,2.3,2.5,'#2a0508');agA_ribs(c,-.2,5.2,[-6.9,-5.2,-3.5]);agA_e(c,-3,-7,1,1.2,'#2a1414');drip(c,4,-2.8,1.6+Math.abs(Math.sin(t*1.9))*1.2,.7)}
    else if(agA_hi){c.beginPath();c.moveTo(-1.6,-10.8);c.lineTo(-1.2,-1);c.moveTo(1.8,-9.6);c.lineTo(2.2,-1.4);c.strokeStyle=agA_c('rgba(60,10,5,.4)');c.lineWidth=.55;c.stroke()}});
  agA_Q(c,-4.6,-1.4,.4,-.4,5.6,-2,OUT,2.6);agA_Q(c,-4.6,-1.4,.4,-.4,5.6,-2,D?'#3a2a22':'#4a3020',1.3);rr(c,2.4,-2.6,1.8,1.6,.3);fs(c,D?'#6a6050':'#d9a441',OUT,.6);
  if(!D){agA_QO(c,-3.4,-10.2,.6,-6.6,4.8,-2.6,'#6b4423',1);c.beginPath();for(const q of[[-.6,-7.6],[2,-5.2]]){c.moveTo(q[0]+1.25,q[1]);c.ellipse(q[0],q[1],1.25,1.25,0,0,TAU)}fs(c,'#2b2130',OUT,.6);if(agA_hi)for(const q of[[-.6,-7.6],[2,-5.2]]){agA_e(c,q[0]-.4,q[1]-.4,.4,.4,'rgba(255,255,255,.5)');agA_L(c,[q[0]+.4,q[1]-1.1,q[0]+1,q[1]-2],'#e9dcb8',.5)}}
  else{agA_QO(c,-3.4,-10.2,.6,-6.6,4.8,-2.6,'#3a2a22',.9)}
  /* shorts */
  const sp=new Path2D();sp.moveTo(-4.4,-1.2);sp.lineTo(5,-1.9);sp.lineTo(5.2,1.2);sp.lineTo(3.4,2);sp.lineTo(1.8,.6);sp.lineTo(-1,1.8);sp.lineTo(-4.6,.8);sp.closePath();agA_P(c,sp,D?RAG2:'#5b3a2a',1.1,()=>agA_e(c,-3,1.6,4,1.8,'rgba(0,0,0,.3)'));
  c.restore();
  /* the load over its head */
  c.save();c.translate(kx,ky);c.rotate(kr);if(D)agA_sac(c,t,hot);else agA_keg(c,t,hot);c.restore();
  /* the near arm up to the load, behind the head */
  { const sh=agA_at(fr,.6,-7.9),hd=agA_at(kf,-1,D?7.2:5.8),q=agA_ik(sh[0],sh[1],hd[0],hd[1],5.4,5,1);agA_limb(c,sh[0],sh[1],q[0],q[1],q[2],q[3],SK,2.5,2.2);
    if(D){line(c,(q[0]+q[2])/2,(q[1]+q[3])/2,q[2],q[3],BONE,1);agA_e(c,q[0],q[1],1.2,1.1,MEAT2)}agA_fist(c,q[2],q[3],SK,1.6)}
  /* the head, thrust forward, frantic */
  const hp=agA_at(fr,4.2,-12.4);c.save();c.translate(hp[0],hp[1]);c.rotate(lean*.4+Math.sin(a*2+.5)*.05-.18);
  const lag=Math.sin(a*2-.9)*.14;
  if(!D&&agA_hi){/* sweat flying off */for(let i=0;i<2;i++){const u=(t*2.1+i*.5)%1;c.save();c.globalAlpha*=1-u;c.translate(-5-u*6,-6.5+i*2+u*u*7);c.rotate(-.6);ell(c,0,0,.9,1.3);fs(c,'#bfe6ff',OUT,.6);c.restore()}}
  agA_head(c,t,{sk:SK,shd:SHD,hi:HI,inner:D?'#5a2a2c':'#d98c7a',brow:'#3e5a22',eb:D?.05+lag*.6:.2+lag,ef:D?.3:.3+lag*.6,m:.7+.3*Math.sin(t*15),D,kind:'sap',jaw:.95+Math.sin(t*9)*.12,throat:'#14200c',glowIn:'150,255,90',hp:a});
  if(D){/* the scream */c.save();const A0=c.globalAlpha;for(let i=0;i<3;i++){const u=(t*2.4+i/3)%1,r=3+u*9;c.globalAlpha=A0*(1-u)*.85;c.beginPath();c.arc(7,4.6,r,-.75,.75);c.strokeStyle=agA_c('#c8ff8a');c.lineWidth=1.3-u*.6;c.stroke()}c.restore()}
  else{/* the tongue flapping out of the panting mouth */const tw=Math.sin(t*15)*.6;c.beginPath();c.moveTo(3.8,4.6);c.quadraticCurveTo(5.4,7.4+tw,3.6,8.4+tw);c.quadraticCurveTo(2.6,6.6,2.8,4.8);c.closePath();fs(c,'#e0707e',OUT,.8)}
  c.restore();
}
NEW_ART.sapper=function(c,a,k,t,e,D){c.save();agA_lod(c);agA_sapper(c,a||0,k||0,t||0,e,!!D);c.restore()};

/* ================= the Gloomwing (and the Carrion wing) ================= */
/* one wing, the right one, its shoulder at the origin pointing +x. fo = how folded (0 spread .. 1 tucked). The membrane runs from the arm to three long
   fingers and back to the flank in scallops; in the dark only bone is left, with scraps of skin hanging between */
function agA_wing(c,fo,D,t){const E=[6.3-fo*.8,-2.3+fo*1.4],W=[12.2-fo*4.2,-3.8+fo*.4],B=[1.2,6.4];
  const fa=[-.16,.5,1.12],fl=[12.6,10.6,8.6],T=[];for(let i=0;i<3;i++){const g=lerp(fa[i],fa[0]+.42+i*.2,fo*.85),l=fl[i]*(1-fo*.32);T.push([W[0]+Math.cos(g)*l,W[1]+Math.sin(g)*l])}
  const sc=(p,a_,b_)=>{const mx=(a_[0]+b_[0])/2,my=(a_[1]+b_[1])/2;p.quadraticCurveTo(mx+(W[0]-mx)*.34,my+(W[1]-my)*.34,b_[0],b_[1])};
  if(!D){const p=new Path2D();p.moveTo(0,0);p.lineTo(E[0],E[1]);p.lineTo(W[0],W[1]);p.lineTo(T[0][0],T[0][1]);sc(p,T[0],T[1]);sc(p,T[1],T[2]);
    const mx=(T[2][0]+B[0])/2,my=(T[2][1]+B[1])/2;p.quadraticCurveTo(mx+(W[0]-mx)*.15,my-2.6,B[0],B[1]);p.closePath();
    agA_P(c,p,'#8a5cc4',1.3,()=>{/* darker panels near the body, light along the arm */poly(c,[W[0],W[1],T[1][0],T[1][1],T[2][0],T[2][1]]);agA_fillc(c,'rgba(60,20,100,.22)');
      agA_e(c,1,4,7.5,6.5,'rgba(40,10,70,.38)');c.beginPath();c.moveTo(0,-.6);c.lineTo(E[0],E[1]-.6);c.lineTo(W[0],W[1]-.6);c.lineTo(T[0][0],T[0][1]-.4);c.strokeStyle=agA_c('rgba(230,200,255,.45)');c.lineWidth=1.4;c.stroke()});
    /* the finger bones under the skin */
    c.beginPath();for(let i=0;i<3;i++){c.moveTo(W[0],W[1]);c.lineTo(T[i][0],T[i][1])}c.strokeStyle=agA_c('#4a2c70');c.lineWidth=.9;c.lineCap='round';c.stroke();if(agA_hi)agA_L(c,[E[0],E[1],B[0]+2.2,B[1]-1.6],'rgba(74,44,112,.55)',.6);
    /* the arm: shoulder, elbow, wrist, a thumb claw */
    agA_L(c,[0,0,E[0],E[1],W[0],W[1]],OUT,3.6);agA_L(c,[0,0,E[0],E[1],W[0],W[1]],'#6b45a2',1.9);
    agA_tri(c,[W[0]-.6,W[1]-.2,W[0]-1.2,W[1]-2.7,W[0]+.7,W[1]-.6],'#efe6d2',.6)}
  else{/* scraps of skin, ragged */const p=new Path2D();p.moveTo(0,0);p.lineTo(E[0],E[1]);p.lineTo(W[0],W[1]);p.lineTo(lerp(W[0],T[0][0],.55),lerp(W[1],T[0][1],.55));
    p.lineTo(lerp(W[0],T[0][0],.42)+.6,lerp(W[1],T[0][1],.42)+2.2);p.lineTo(lerp(W[0],T[1][0],.62),lerp(W[1],T[1][1],.62));p.lineTo(lerp(W[0],T[1][0],.36),lerp(W[1],T[1][1],.36)+1.8);
    p.lineTo(lerp(W[0],T[2][0],.5),lerp(W[1],T[2][1],.5));p.lineTo(E[0]-1,E[1]+4.4);p.lineTo(B[0]+1.6,B[1]-1.4);p.lineTo(B[0],B[1]);p.closePath();
    agA_P(c,p,'rgba(132,30,38,.88)',1,()=>{agA_e(c,1,4,7,6,'rgba(30,0,5,.4)');agA_e(c,W[0]-2.6,W[1]+3.2,1,.8,'#2a1418')});
    const q=new Path2D();const a1=[lerp(W[0],T[1][0],.75),lerp(W[1],T[1][1],.75)],a2=[lerp(W[0],T[2][0],.82),lerp(W[1],T[2][1],.82)];q.moveTo(a1[0],a1[1]);q.lineTo(a2[0],a2[1]);q.lineTo(a2[0]-1.2,a2[1]+1.6+Math.sin(t*7)*.6);q.lineTo((a1[0]+a2[0])/2,(a1[1]+a2[1])/2+2.6+Math.sin(t*7+1)*.8);q.closePath();agA_P(c,q,'rgba(132,30,38,.8)',.8);
    c.beginPath();for(let i=0;i<3;i++){c.moveTo(W[0],W[1]);c.lineTo(T[i][0],T[i][1])}c.lineCap='round';c.strokeStyle=agA_c(OUT);c.lineWidth=2.2;c.stroke();c.strokeStyle=agA_c(BONE);c.lineWidth=1;c.stroke();
    agA_L(c,[0,0,E[0],E[1],W[0],W[1]],OUT,3.4);agA_L(c,[0,0,E[0],E[1],W[0],W[1]],BONE,1.8);for(const j of[E,W]){ell(c,j[0],j[1],1.2,1.1);fs(c,BONE,OUT,.7)}
    agA_tri(c,[W[0]-.6,W[1]-.2,W[0]-1.2,W[1]-2.7,W[0]+.7,W[1]-.6],BONE2,.6)}}
function agA_fillc(c,col){c.fillStyle=agA_c(col);c.fill()}

function agA_bat(c,a,k,t,e,D){const s=swing(k),ph=t*TAU*(D?7.5:9);
  let th=.82*Math.sin(ph)+.12,fo=Math.max(0,Math.cos(ph))*.5;th=lerp(th,1.05,s*.75);fo=Math.min(.95,fo+s*.45);
  const fx=1-.24*Math.abs(Math.sin(ph))*(1-s),by=Math.sin(ph)*1.3*(1-s);
  c.translate(s*3,by+s*2.5);c.rotate(s*.5);
  /* the feet dangle, clawed */
  const fs_=Math.sin(t*4.3)*.25+Math.sin(ph)*.1;
  for(const sd of[-1,1]){const x0=sd*2.3,y0=6.8,x1=x0+sd*.4+Math.sin(fs_+sd)*.8-s*1.6,y1=10.2-s*.6;line(c,x0,y0,x1,y1,OUT,2.4);line(c,x0,y0,x1,y1,D?BONE2:'#3d2560',1.1);
    c.strokeStyle=agA_c(OUT);c.lineWidth=1.3;c.lineCap='round';c.beginPath();for(const d of[-.7,0,.7]){c.moveTo(x1,y1);c.quadraticCurveTo(x1+d*1.1,y1+1.1,x1+d*.5-.4,y1+1.8)}c.stroke();c.strokeStyle=agA_c(D?BONE:'#cbbbd8');c.lineWidth=.5;c.stroke()}
  /* the wings, beating: up, then the downstroke with the skin full; tucked a little on the way up */
  for(const sd of[-1,1]){c.save();c.translate(sd*3.4,-1.4);c.scale(sd*fx*.9,.9);c.rotate(-th);agA_wing(c,fo,D,t);c.restore()}
  if(!D){/* the body: fur, a lighter chest, a ragged fringe */
    const p=new Path2D();p.moveTo(-5.8,-1);for(let i=0;i<=10;i++){const g=Math.PI*(1-i/10),r=i%2?6.6:5.6;p.lineTo(Math.cos(g)*r*1.02,1.8+Math.sin(g)*r*1.18)}p.lineTo(5.8,-1);p.quadraticCurveTo(6,-5.5,1,-6);p.quadraticCurveTo(-5.6,-6,-5.8,-1);p.closePath();
    agA_P(c,p,'#5b3888',1.5,()=>{agA_e(c,-4.6,2,4,8,'rgba(20,0,40,.35)');const q=new Path2D();q.moveTo(-2.6,-2.6);q.lineTo(3.6,-2.6);q.lineTo(3.4,3);q.lineTo(2.2,2);q.lineTo(1.6,4.6);q.lineTo(.6,2.8);q.lineTo(-.4,5);q.lineTo(-1.2,2.6);q.lineTo(-2.4,3.6);q.closePath();agA_fillc2(c,q,'#8a64c0');
      if(agA_hi){c.strokeStyle=agA_c('rgba(40,10,70,.5)');c.lineWidth=.6;c.beginPath();for(const q2 of[[-3.8,0],[-3.4,3.2],[4.4,.6]]){c.moveTo(q2[0],q2[1]);c.lineTo(q2[0]-.6,q2[1]+1.4)}c.stroke()}});
    /* ears, twitching */
    const tw=Math.pow(Math.max(0,Math.sin(t*1.1+1)),30)*.35,ew=Math.sin(ph+.6)*.05;
    for(const q of[[-3.2,-7.6,-1,.2+ew],[3.4,-7.8,1,.05+ew+tw]]){c.save();c.translate(q[0],q[1]);c.scale(q[2],.9);c.rotate(q[3]);const p2=new Path2D();p2.moveTo(-2.3,1.4);p2.quadraticCurveTo(-1.4,-5,1.6,-9.2);p2.quadraticCurveTo(2.8,-4,2.6,1.6);p2.closePath();
      agA_P(c,p2,'#5b3888',1.3,()=>{const p3=new Path2D();p3.moveTo(-.9,1);p3.quadraticCurveTo(-.4,-3.6,1.4,-6.6);p3.quadraticCurveTo(1.9,-3,1.6,1.2);p3.closePath();agA_fillc2(c,p3,'#d68ab4');agA_e(c,2.8,-2,1.4,6,'rgba(20,0,40,.3)')});c.restore()}
    /* the head: a fur cap over the eyes */
    const hp=new Path2D();hp.ellipse(.6,-4.6,5.6,4.6,0,0,TAU);agA_P(c,hp,'#62408f',1.4,()=>{agA_e(c,-4,-3,3,5,'rgba(20,0,40,.3)');agA_e(c,0,-8,4,1.6,'rgba(220,190,255,.35)')});
    /* glowing eyes, angry */
    for(const q of[[-1.6,-5.2,1.75],[3.2,-5.3,1.6]]){glow(c,q[0],q[1],2.8,'255,210,80',.45);ell(c,q[0],q[1],q[2],q[2]*.92);fs(c,'#ffd34d',OUT,.8);agA_e(c,q[0]+.5,q[1]+.1,.5,q[2]*.7,'#1b1020');agA_e(c,q[0]-.5,q[1]-.6,.4,.4,'#fff')}
    agA_L(c,[-3.6,-7.4,-1.4,-6.4,.2,-6],OUT,1.2);agA_L(c,[1.8,-6.2,3.4,-6.8,5,-7.4],OUT,1.1);
    /* the snout: a little leaf nose, a mouth that opens for the bite, fangs */
    const m=.25+s*.75+Math.max(0,Math.sin(t*3.3))*.1;const mp=new Path2D();mp.moveTo(-.9,-1.6);mp.quadraticCurveTo(1,-1.1,3.2,-1.6);mp.quadraticCurveTo(2.6,-1.2+m*3.6,1.2,-1.1+m*3.8);mp.quadraticCurveTo(-.4,-1.2+m*3.4,-.9,-1.6);mp.closePath();agA_P(c,mp,'#3a0a1a',.9,()=>agA_e(c,1.2,-1.1+m*3.4,1.4,.8,'#c2546e'));
    agA_teeth(c,[[-.5,-1.6,-.1,.6+m*.8,.4,-1.5],[1.9,-1.4,2.3,.6+m*.8,2.8,-1.5]],'#fffbe6',.6);
    ell(c,1.1,-2.6,1.5,1);fs(c,'#8a4a78',OUT,.8);agA_e(c,.6,-2.5,.3,.25,OUT);agA_e(c,1.6,-2.5,.3,.25,OUT);agA_tri(c,[.4,-3.2,1.1,-4.8,1.8,-3.2],'#8a4a78',.6)}
  else{/* what is left: a ragged hide over the back, a ribcage, a skull */
    const p=new Path2D();p.moveTo(-5.2,-2);p.quadraticCurveTo(-6.4,3,-4,7.4);p.lineTo(-2.6,5.6);p.lineTo(-1.6,8.2);p.lineTo(-.2,6.2);p.lineTo(1.2,8.4);p.lineTo(2.4,6);p.lineTo(4,7.6);p.quadraticCurveTo(6.4,3,5.4,-2);p.quadraticCurveTo(0,-5,-5.2,-2);p.closePath();
    agA_P(c,p,'#3a2a32',1.4,()=>{agA_e(c,0,1.6,3.8,5,'#1b0b0e');glow(c,0,1.4,4.6,'255,40,30',.35+.2*Math.sin(t*5))});
    /* the spine and ribs */
    c.beginPath();for(let i=0;i<5;i++){const y=-2+i*1.9;c.moveTo(.9,y);c.ellipse(0,y,.9,.75,0,0,TAU)}fs(c,BONE,OUT,.6);
    c.lineCap='round';c.beginPath();for(const y of[-.8,1.2,3.2]){for(const sd of[-1,1]){c.moveTo(0,y);c.quadraticCurveTo(sd*4.6,y-.6,sd*3.6,y+2.2)}}c.strokeStyle=agA_c(OUT);c.lineWidth=1.9;c.stroke();c.strokeStyle=agA_c(BONE);c.lineWidth=.95;c.stroke();
    ell(c,0,7,2.2,1.3);fs(c,BONE2,OUT,.8);
    /* torn ears of skin */
    for(const q of[[-2.8,-7.6,-1,.25],[3.4,-7.8,1,.1]]){c.save();c.translate(q[0],q[1]);c.scale(q[2],.9);c.rotate(q[3]);const p2=new Path2D();p2.moveTo(-2,1.2);p2.quadraticCurveTo(-1.4,-3.6,.6,-6.6);p2.lineTo(1.2,-4.6);p2.lineTo(2.2,-5.8);p2.quadraticCurveTo(2.6,-2.6,2.2,1.4);p2.closePath();
      agA_P(c,p2,'#4a3038',1.1,()=>agA_e(c,.6,-2,1,1.4,'#1b0b0e'));c.restore()}
    /* the skull: a domed cranium, a snout of long teeth, holes for eyes with red in them */
    const sk=new Path2D();sk.ellipse(.6,-5,4.8,3.9,0,0,TAU);sk.moveTo(4.6,-2.6);sk.ellipse(1.3,-2.6,3.1,1.9,0,0,TAU);agA_U(c,sk,BONE,1.2,()=>{agA_e(c,-3.6,-3,2.6,4,'rgba(80,60,40,.35)');agA_e(c,0,-8,3,1.2,'rgba(255,255,255,.5)')});
    if(agA_hi)agA_L(c,[-2.4,-7.4,-1.2,-6.2,-1.8,-5.4],'#6e5a4a',.5);
    const jo=.4+s*2.6+Math.max(0,Math.sin(t*2.7))*.5;const j=new Path2D();j.moveTo(-1.2,-1.4);j.quadraticCurveTo(1.4,-.6+jo,3.6,-1+jo*.8);j.lineTo(3.2,-1.8+jo*.5);j.quadraticCurveTo(1.2,-1.4+jo*.4,-1,-2);j.closePath();
    poly(c,[-1,-1.8,3.8,-1.8,3.4,-1+jo*.8,-1,-1.4]);fs(c,'#2a0508',null);agA_P(c,j,BONE2,.9);
    agA_teeth(c,[[-.2,-2,.2,.3+jo*.3,.6,-2],[2,-2,2.4,.1+jo*.3,2.8,-2]],BONE,.6);
    agA_e(c,1.3,-3.2,.5,.35,'#1b0b0e');
    for(const q of[[-1.4,-5.2,1.8],[3,-5.3,1.6]]){agA_e(c,q[0],q[1],q[2],q[2]*.95,'#1b0b0e');zeye(c,q[0]+.2,q[1]+.1,q[2]*.52)}
    drip(c,1.8,-.6+jo*.8,.8+Math.abs(Math.sin(t*1.9))*1.2,.7)}}
function agA_fillc2(c,p,col){c.fillStyle=agA_c(col);c.fill(p)}
NEW_ART.bat=function(c,a,k,t,e,D){c.save();agA_lod(c);agA_bat(c,a||0,k||0,t||0,e,!!D);c.restore()};

/* ---------- the Skirmisher, the Torchbearer, the Bone shaman ---------- */
/* dead forms: the Spitter, the Pyre-bearer, the Gravecaller.
   NEW_ART.<key>(c,a,k,t,e,D): origin = the feet, facing right, y up is negative. a = walk phase, k = the throw / spit / cast (0..1, clamped: a heal can pass
   k<0), t = seconds, D = the hollowed world. No pose reads e. Light comes from the upper left, so the shade sits on the right, as on the towers. */
var NEW_ART=window.NEW_ART||(window.NEW_ART={});

/* ----- small helpers (all colours go through REMAP, so silhouettes and drained colours still work) ----- */
/* agB_F: draw the finest details (glints, studs, stitches, wraps, sparks) only when the figure is drawn big enough on screen to see them */
let agB_F=true;
function agB_lod(c){const m=c.getTransform?c.getTransform():null;agB_F=!m||Math.hypot(m.a,m.b)>=2.2}
function agB_c(x){return REMAP?REMAP(x):x}
function agB_f(c,col){c.fillStyle=agB_c(col);c.fill()}
function agB_st(c,col,lw){c.strokeStyle=agB_c(col);c.lineWidth=lw;c.lineCap='round';c.lineJoin='round';c.stroke()}
function agB_ss(u){u=u<0?0:u>1?1:u;return u*u*(3-2*u)}
/* a keyframe track: K = [[k, v1, v2, ...], ...], eased between keys */
function agB_key(K,k){if(k<=K[0][0])return K[0].slice(1);for(let i=1;i<K.length;i++)if(k<=K[i][0]){const A=K[i-1],B=K[i],u=agB_ss((k-A[0])/(B[0]-A[0])),o=[];for(let j=1;j<A.length;j++)o.push(A[j]+(B[j]-A[j])*u);return o}return K[K.length-1].slice(1)}
/* two-bone reach from (x0,y0) toward (x2,y2): returns [joint x, joint y, end x, end y]; s=+1 bends a knee forward, s=-1 an elbow down */
function agB_ik(x0,y0,x2,y2,l1,l2,s){let dx=x2-x0,dy=y2-y0,d=Math.hypot(dx,dy)||.001;const m=(l1+l2)*.995;if(d>m){dx*=m/d;dy*=m/d;d=m}
  const A=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),g=Math.atan2(dy,dx)-s*A;return[x0+Math.cos(g)*l1,y0+Math.sin(g)*l1,x0+dx,y0+dy]}
/* fill a path, shade it inside a clip, then outline it (a minor part keeps its shade only when drawn big) */
function agB_part(c,path,fill,shade,lw,minor){path();agB_f(c,fill);if(shade&&(agB_F||!minor)){c.save();c.clip();shade();c.restore();path()}agB_st(c,OUT,lw||1.5)}
/* a limb in two pieces, thicker at the root: both outlines first, then both fills, so the joint is clean */
function agB_limb(c,x0,y0,x1,y1,x2,y2,w1,w2,col){c.lineCap='round';c.lineJoin='round';c.strokeStyle=agB_c(OUT);
  c.lineWidth=w1+2.4;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();c.lineWidth=w2+2.4;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
  c.strokeStyle=agB_c(col);c.lineWidth=w1;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();c.lineWidth=w2;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
function agB_seg(c,x0,y0,x1,y1,w,col){line(c,x0,y0,x1,y1,OUT,w+2.2);line(c,x0,y0,x1,y1,col,w)}
function agB_fist(c,x,y,r,col){ell(c,x,y,r,r*.92);fs(c,col,OUT,1.1);if(agB_F){ell(c,x-r*.3,y-r*.35,r*.38,r*.3);agB_f(c,'rgba(255,255,255,.28)')}}
/* a walking leg from the hip. At p=0 the foot is planted behind, at p=PI in front, lifted in between, so a=0 (standing) is a firm stance.
   o: l1,l2 lengths, st stride, lf lift, w1,w2 widths, drag (the toe scrapes). Returns [knee x, knee y, ankle x, ankle y] */
function agB_leg(c,hx,hy,p,o,col,boot,wrap){const sp=Math.sin(p),lift=o.drag?0:Math.max(0,sp)*o.lf,fx=hx-Math.cos(p)*o.st+(o.dx||0),fy=o.drag?-2.4-Math.max(0,sp)*.6:-1.7-lift;
  const j=agB_ik(hx,hy,fx,fy,o.l1,o.l2,1),kx=j[0],ky=j[1],ax=j[2],ay=j[3];
  c.lineCap='round';c.lineJoin='round';c.strokeStyle=agB_c(OUT);c.lineWidth=o.w1+2.4;c.beginPath();c.moveTo(hx,hy);c.lineTo(kx,ky);c.stroke();c.lineWidth=o.w2+2.4;c.beginPath();c.moveTo(kx,ky);c.lineTo(ax,ay);c.stroke();
  c.save();c.translate(ax,ay);c.rotate(o.drag?.5:lift*.14);
  if(o.bare){c.beginPath();c.moveTo(-1.5,-.9);c.quadraticCurveTo(1.4,-1.3,3.4,.5);c.lineTo(3.7,1.7);c.lineTo(-1.7,1.7);c.closePath();fs(c,boot,OUT,1.1);c.fillStyle=agB_c(o.claw||BONE);for(const x of[2.2,3.3])poly(c,[x,1.6,x+1.3,1.9,x,.7]),c.fill()}
  else{c.beginPath();c.moveTo(-1.5,-1.1);c.quadraticCurveTo(.8,-1.7,2,-.9);c.quadraticCurveTo(3.9,-.2,3.8,1.7);c.lineTo(-1.8,1.7);c.closePath();fs(c,boot,OUT,1.1);
    if(agB_F){c.beginPath();c.moveTo(-.9,-.8);c.quadraticCurveTo(.8,-1.3,1.9,-.6);agB_st(c,'rgba(255,255,255,.22)',.6)}}
  c.restore();
  c.strokeStyle=agB_c(col);c.lineWidth=o.w1;c.beginPath();c.moveTo(hx,hy);c.lineTo(kx,ky);c.stroke();c.lineWidth=o.w2;c.beginPath();c.moveTo(kx,ky);c.lineTo(ax,ay);c.stroke();
  if(wrap&&agB_F){const dx=ax-kx,dy=ay-ky,L=Math.hypot(dx,dy)||1,nx=-dy/L*o.w2*.55,ny=dx/L*o.w2*.55;c.strokeStyle=agB_c(wrap);c.lineWidth=.9;c.beginPath();for(const u of[.3,.55,.8]){const x=kx+dx*u,y=ky+dy*u;c.moveTo(x-nx,y-ny+.6);c.lineTo(x+nx,y+ny-.6)}c.stroke()}
  return j}
/* a flame standing on (x,y): s size, L how far the wind leans it back, cols = outer, middle, core */
function agB_flame(c,x,y,s,t,L,cols,ph){ph=ph||0;const f1=Math.sin(t*13+ph),f2=Math.sin(t*17.3+ph*1.7),f3=Math.sin(t*10.1+ph*2.3);
  c.save();c.translate(x,y);c.scale(s,s);
  for(let i=0;i<3;i++){const z=[1,.7,.42][i];c.save();c.translate(0,[0,.5,.9][i]);c.scale(z,z);
    c.beginPath();c.moveTo(-4,0);c.quadraticCurveTo(-5.6,-4,-3.6-L*.7,-7.6-f1*1.3);c.quadraticCurveTo(-2,-5.4,-.9,-6.2);
    c.quadraticCurveTo(-.8-L*.4,-10,.3-L*1.5,-13.6-f2*1.9);c.quadraticCurveTo(2.8,-9,2.4,-6.4);c.quadraticCurveTo(3.4,-7,3.8-L*.5,-9.2-f3*1.3);
    c.quadraticCurveTo(5.8,-3.6,4,.4);c.quadraticCurveTo(0,3.6,-4,0);c.closePath();agB_f(c,cols[i]);c.restore()}
  c.restore()}
function agB_sparks(c,x,y,t,n,rise){if(!agB_F)n=1;for(let i=0;i<n;i++){const u=(t*1.15+i/n)%1,px=x+Math.sin(t*3.1+i*2.4)*2.2*u-u*3,py=y-u*rise,r=(1-u)*.9+.3;ell(c,px,py,r,r);agB_f(c,`rgba(255,${200+((i*37)%50)},110,${(1-u)*.95})`)}}

/* ----- the raider's kit ----- */
/* a javelin gripped at (x,y), pointing at angle g */
function agB_jav(c,x,y,g,t){c.save();c.translate(x,y);c.rotate(g);
  line(c,-11,0,12.6,0,OUT,3.3);line(c,-11,0,12.6,0,'#c9a46a',1.7);if(agB_F){line(c,-10,-.45,11,-.45,'rgba(255,240,205,.5)',.6);rr(c,-11.8,-1.3,2,2.6,.8);fs(c,'#6e6878',OUT,.9)}
  const tw=Math.sin(t*6)*.6;c.beginPath();c.moveTo(10.6,.6);c.quadraticCurveTo(10+tw,3,8.6+tw,4.6);c.lineTo(10,4.2);c.quadraticCurveTo(11,2.4,11.6,.8);c.closePath();fs(c,'#c8443a',OUT,.8);
  rr(c,10,-1.4,2.2,2.8,.6);fs(c,'#7a3a22',OUT,.8);
  c.beginPath();c.moveTo(12.2,-1.9);c.quadraticCurveTo(15.8,-2,19.6,0);c.quadraticCurveTo(15.8,2,12.2,1.9);c.closePath();fs(c,'#dfe5ee',OUT,1);
  if(agB_F){line(c,13.2,-.5,17.4,-.2,'rgba(255,255,255,.85)',.6);line(c,13.2,.6,17.6,.3,'rgba(90,100,125,.6)',.6)}c.restore()}
/* the quiver on the back (x,y = its foot), leaning g; broken for the dead */
function agB_quiver(c,x,y,g,t,a,broken){c.save();c.translate(x,y);c.rotate(g);const r1=Math.sin(a*2)*.05+Math.sin(t*2)*.02;
  const J=broken?[[-1,-.3,4.6],[.9,.22,3.4]]:[[-1.1,-.16,6.6],[1,.1,7.6]];
  for(const j of J){c.save();c.translate(j[0],-9.4);c.rotate(j[1]+r1);line(c,0,2,0,-j[2],OUT,2.6);line(c,0,2,0,-j[2],broken?'#8c7a5a':'#c9a46a',1.2);
    if(broken){poly(c,[-.9,-j[2],-.2,-j[2]-2.2,.3,-j[2]-.9,1,-j[2]-1.8,.9,-j[2]]);fs(c,'#8c7a5a',OUT,.7)}
    else{if(agB_F){rr(c,-1,-j[2]+.5,2,1.5,.5);fs(c,'#c8443a',OUT,.7)}poly(c,[-1.4,-j[2],0,-j[2]-3.6,1.4,-j[2]]);fs(c,'#dfe5ee',OUT,.9)}c.restore()}
  agB_part(c,()=>{c.beginPath();c.moveTo(-2.4,-9.4);c.lineTo(2.4,-9.4);c.lineTo(2,.3);c.quadraticCurveTo(0,1.3,-2,.3);c.closePath()},broken?'#4a3f3a':'#8a5a32',
    ()=>{c.fillStyle=agB_c('rgba(40,15,0,.32)');c.fillRect(.6,-11,3,13);c.fillStyle=agB_c('rgba(255,230,190,.25)');c.fillRect(-2.2,-9,.9,9)},1.2,1);
  if(broken){line(c,-2,-3.4,.2,-1.4,OUT,.9)}
  else if(agB_F){line(c,-2.2,-3,2.1,-3,OUT,2);line(c,-2.2,-3,2.1,-3,'#c4953f',.9)}
  rr(c,-2.8,-10.4,5.6,2.2,.9);fs(c,broken?RAG2:'#4a2e1a',OUT,1);c.restore()}
/* the pot of pitch on the back (x,y = its middle), two spare torches stuck in it, fumes rising */
function agB_pot(c,x,y,t,a){c.save();c.translate(x,y);c.rotate(-.12+Math.sin(a*2)*.04);
  for(const j of[[-1.8,-.5,7.4]]){c.save();c.translate(j[0],-3.6);c.rotate(j[1]);line(c,0,1,0,-j[2],OUT,3.2);line(c,0,1,0,-j[2],'#7a4a22',1.6);rr(c,-1.8,-j[2]-3.6,3.6,4.4,1.3);fs(c,'#3a2c26',OUT,1);if(agB_F)line(c,-1.5,-j[2]-2.3,1.5,-j[2]-1.5,'#7a6050',.8);c.restore()}
  agB_part(c,()=>{c.beginPath();c.moveTo(-4.2,-3.8);c.quadraticCurveTo(-7.2,1.8,-3.6,5.2);c.lineTo(3.6,5.2);c.quadraticCurveTo(7.2,1.8,4.2,-3.8);c.closePath()},'#4a4450',
    ()=>{ell(c,4,1.6,3.4,6);agB_f(c,'rgba(0,0,0,.32)');ell(c,-3,-.4,1.1,2.6);agB_f(c,'rgba(255,255,255,.25)')},1.5,1);
  line(c,-5.5,.8,5.5,.8,OUT,2.3);line(c,-5.4,.8,5.4,.8,'#77707f',1.1);
  ell(c,0,-4,5.1,1.8);fs(c,'#625b6a',OUT,1.3);ell(c,0,-4,3.8,1.1);agB_f(c,'#140d12');
  if(agB_F){ell(c,-1.3,-4.3,1.4,.38);agB_f(c,'rgba(255,255,255,.4)');const u=(t*.4)%1;c.beginPath();c.moveTo(2.1,-3.4);c.quadraticCurveTo(3.6,-2.6,3.4,-1+u*4);c.quadraticCurveTo(2.9,u*4+.2,2.4,-1+u*4);c.quadraticCurveTo(2.2,-2,1.2,-3.2);c.closePath();agB_f(c,'#140d12')}
  for(let i=0;i<2;i++){const w=(t*.45+i*.5)%1;ell(c,-.6+i*1.6-w*3.4,-5.6-w*9,1.3+w*2.4,1.1+w*1.9);agB_f(c,`rgba(55,45,55,${.42*(1-w)})`)}
  c.restore()}
/* a pitch torch gripped at (x,y), its head at angle g; cr turns the flame back upright */
function agB_torchItem(c,x,y,g,t,cr,wind){const L=11,tx=x+Math.cos(g)*L,ty=y+Math.sin(g)*L,bx=x-Math.cos(g)*3,by=y-Math.sin(g)*3;
  line(c,bx,by,tx,ty,OUT,3.5);line(c,bx,by,tx,ty,'#7a4a22',1.9);if(agB_F)line(c,bx+.4,by-.4,tx,ty,'rgba(255,220,170,.3)',.6);
  c.save();c.translate(tx,ty);c.rotate(g+Math.PI/2);rr(c,-2.1,-1.8,4.2,4.8,1.4);fs(c,'#3a2c26',OUT,1.1);if(agB_F){line(c,-1.9,.2,1.9,1,'#7a6050',.8);line(c,-1.9,2,1.9,2.8,'#7a6050',.8)}c.restore();
  const f=.85+.15*Math.sin(t*14)*Math.sin(t*5.3);glow(c,tx,ty-5,13*f,'255,150,50',.62);
  c.save();c.translate(tx,ty);c.rotate(cr);agB_flame(c,0,.6,.95+.06*Math.sin(t*9),t,wind,['#f0582a','#ffa63c','#fff0a8']);agB_sparks(c,0,-9,t,3,12);c.restore()}
/* the Pyre-bearer's torch: a thigh bone with a little iron cage on its end, a skull burning in the cage (grip at (x,y), the cage at angle g; cr turns it upright) */
function agB_skullPole(c,x,y,g,t,cr){const L=10.6,tx=x+Math.cos(g)*L,ty=y+Math.sin(g)*L,bx=x-Math.cos(g)*3.2,by=y-Math.sin(g)*3.2,p=.5+.5*Math.sin(t*7.3);
  line(c,bx,by,tx,ty,OUT,3.3);line(c,bx,by,tx,ty,BONE2,1.7);
  if(agB_F)for(const s of[-1,1]){ell(c,bx+Math.sin(g)*s*1.1,by-Math.cos(g)*s*1.1,1.2,1.2);fs(c,BONE,OUT,.9)}
  c.save();c.translate(tx,ty);c.rotate(cr);
  glow(c,0,-5,11,'255,110,40',.45+.15*p);
  for(const q of[-3.4,3.4]){line(c,q,.2,q*.82,-7,OUT,1.5);line(c,q,.2,q*.82,-7,'#6a6272',.6)}
  c.beginPath();c.ellipse(0,-7,2.8,.9,0,0,TAU);agB_st(c,OUT,1.5);c.beginPath();c.ellipse(0,-7,2.8,.9,0,0,TAU);agB_st(c,'#6a6272',.6);
  if(agB_F){line(c,0,-7.2,0,-8.8,OUT,1.4);line(c,0,-7.2,0,-8.8,'#6a6272',.6)}
  ell(c,0,.2,3.6,1.2);fs(c,'#3a3440',OUT,1.1);
  drawSkull(c,0,-2.8,.36);c.fillStyle=agB_c(`rgba(255,${150+p*80|0},60,.95)`);ell(c,-1.3,-3.3,.75,.85);c.fill();ell(c,1.3,-3.3,.75,.85);c.fill();
  c.save();c.globalAlpha*=.92;agB_flame(c,0,-4.6,.62,t,.9,['#d8401e','#ff8a2e','#ffe08a'],2.1);c.restore();
  agB_sparks(c,0,-12,t+.4,2,9);c.restore()}
/* a funeral urn on the Pyre-bearer's back, its own ashes still glowing in the mouth, grey smoke going up */
function agB_urn(c,x,y,t,a){c.save();c.translate(x,y);c.rotate(-.16+Math.sin(a*2)*.05);const p=.5+.5*Math.sin(t*5.1);
  for(let i=0;i<3;i++){const u=(t*.42+i/3)%1;ell(c,Math.sin(t*1.3+i*2)*1.4-u*3.4,-8-u*11,1+u*2.3,.9+u*1.8);agB_f(c,`rgba(150,140,150,${.38*(1-u)})`)}
  agB_part(c,()=>{c.beginPath();c.moveTo(-2.4,-5.2);c.quadraticCurveTo(-6.6,-2.4,-4.6,3);c.quadraticCurveTo(-3.4,5.2,0,5.2);c.quadraticCurveTo(3.4,5.2,4.6,3);c.quadraticCurveTo(6.6,-2.4,2.4,-5.2);c.closePath()},'#7a5444',
    ()=>{ell(c,4.2,1,3,6);agB_f(c,'rgba(0,0,0,.32)');ell(c,-3,-1,1,2.4);agB_f(c,'rgba(255,230,200,.22)');c.fillStyle=agB_c('#2e2a30');c.fillRect(-7,-.8,14,2.2);
      if(agB_F){c.fillStyle=agB_c(BONE);for(const q of[-3.6,-1,1.6,4.2]){ell(c,q,.3,.6,.6);c.fill()}}},1.4,1);
  rr(c,-3.1,-6.8,6.2,2.2,.8);fs(c,'#5e4034',OUT,1.1);ell(c,0,-6.8,2.7,.9);agB_f(c,'#2a0806');ell(c,0,-6.9,1.9,.55);agB_f(c,`rgb(255,${130+p*90|0},50)`);
  glow(c,0,-7.4,7,'255,110,40',.35+.2*p);
  c.restore()}
/* ----- the throw, shared by the Skirmisher, the Torchbearer and the Pyre-bearer: [k, hand x, hand y, item angle, lean, far hand x, far hand y, head tilt]
   (hip coordinates, before the lean). Cocked back by .4, the whip forward at .5, the item gone at .52, the hand empty until k comes back to 0 ----- */
const agB_JK=[[0,8.2,-6.8,-.55,.07,-3.4,-2.2,0],[.4,-6.2,-15,-.2,-.16,9.4,-10,-.1],[.52,9.8,-15,-.05,.2,-1.6,-5.6,.1],[.7,10.4,-4.6,.5,.2,-5.2,-2.6,.06],[1,8.2,-6.8,-.55,.07,-3.4,-2.2,0]];
const agB_TK=[[0,9.4,-7.6,-1.12,.06,-3.4,-2.2,0],[.4,-5.8,-15.2,-2.5,-.16,9.4,-10,-.1],[.52,9.8,-15.2,-.45,.2,-1.6,-5.6,.1],[.7,10.4,-4.6,.5,.2,-5.2,-2.6,.06],[1,9.4,-7.6,-1.12,.06,-3.4,-2.2,0]];
/* how much of the walking arm swing is left during a throw (eases out as the throw starts, back in as it ends) */
function agB_swingBack(k){return k<.2?1-k/.2:k>.8?(k-.8)/.2:0}
/* a whoosh behind the throwing hand around the release */
function agB_whoosh(c,k,x0,y0,x1,y1){const w=clamp(1-Math.abs(k-.5)/.09,0,1);if(w<=0)return;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo((x0+x1)/2,Math.min(y0,y1)-12,x1,y1);agB_st(c,`rgba(255,255,255,${.45*w})`,2.2)}

/* the hobgoblin's face (head-local, centre 0,0, looking right): a long pointed nose, a jutting jaw */
function agB_facePath(c){c.beginPath();c.moveTo(-4.6,2.8);c.quadraticCurveTo(-6.2,-4.6,0,-5.5);c.quadraticCurveTo(4.8,-5.5,5.6,-1.9);c.quadraticCurveTo(6.4,-.5,8.8,.6);
  c.quadraticCurveTo(7.4,2.1,6,1.9);c.quadraticCurveTo(6.8,4.4,3.6,4.8);c.quadraticCurveTo(-1,5.6,-4.6,2.8);c.closePath()}
function agB_ear(c,x,y,g,len,col,inner,ring){c.save();c.translate(x,y);c.rotate(g);c.beginPath();c.moveTo(0,-1.9);c.quadraticCurveTo(-len*.48,-3.4,-len,-5.2);c.quadraticCurveTo(-len*.52,.4,0,1.7);c.closePath();fs(c,col,OUT,1.3);
  if(inner){c.beginPath();c.moveTo(-.9,-.7);c.quadraticCurveTo(-len*.48,-2.2,-len*.8,-4.1);c.quadraticCurveTo(-len*.48,-.3,-.9,.6);c.closePath();agB_f(c,inner)}
  if(ring&&agB_F){c.beginPath();c.arc(-len*.32,.9,1,0,TAU);agB_st(c,OUT,1.4);c.beginPath();c.arc(-len*.32,.9,1,0,TAU);agB_st(c,'#e2b84d',.7)}c.restore()}
function agB_eyes(c,x,y,col,glint){ell(c,x,y,1.55,1.85);fs(c,col,OUT,.8);ell(c,x+.5,y+.1,.75,1.05);agB_f(c,'#1b1020');if(glint&&agB_F){ell(c,x-.4,y-.6,.4,.4);agB_f(c,'#fff')}
  ell(c,x+2.9,y-.2,.6,1.45);fs(c,col,OUT,.6);ell(c,x+3.1,y-.1,.35,.8);agB_f(c,'#1b1020')}
function agB_HOOD(c){c.beginPath();c.moveTo(-5.6,4.8);c.quadraticCurveTo(-7.8,-3.6,-2,-7);c.quadraticCurveTo(3.8,-8.8,7.1,-3.1);c.quadraticCurveTo(4.8,-4.4,2.4,-3.7);c.quadraticCurveTo(-.5,-2.6,-.7,1.4);c.quadraticCurveTo(-1.1,4,-.5,5.8);c.closePath()}

/* the Skirmisher's hooded head and the Torchbearer's bald, masked one (head-local) */
function agB_rHead(c,t,a,v){const fl=Math.sin(t*4.2+a)*.9,fl2=Math.sin(t*3.1+a*1.3)*.7,eSw=Math.sin(a*2-.8)*.07+Math.sin(t*2.6)*.04,SK='#dba56b',SK2='#b98450';
  if(!v){const HOOD='#5e3f26',HOOD2='#43301f';
    c.beginPath();c.moveTo(-3.4,-5.4);c.quadraticCurveTo(-9.4,-5.6+fl2,-12.4+fl,-.6+fl2*1.2);c.quadraticCurveTo(-8.4,-.6,-5.2,2);c.closePath();fs(c,HOOD2,OUT,1.3);
    agB_ear(c,-.4,-4.4,-.62+eSw*1.3,8.4,SK2,null,0);
    agB_part(c,()=>agB_facePath(c),SK,()=>{ell(c,1,-5.4,7.2,3.8);agB_f(c,'rgba(60,20,0,.38)');ell(c,5.4,3.4,3.4,2.4);agB_f(c,'rgba(120,50,10,.2)')},1.5);
    agB_eyes(c,2.7,-1.3,'#ffe14d',1);
    line(c,1.1,-3.1,4.2,-2.2,OUT,1.3);line(c,5,-2.4,6.3,-3.1,OUT,1.1);
    line(c,3.4,3,6.6,2.5,OUT,1);c.fillStyle=agB_c('#fff');poly(c,[4.3,2.9,4.8,1.3,5.4,2.8]);c.fill();if(agB_F)line(c,6.2,.2,7.4,.8,'rgba(255,230,190,.6)',.7);
    agB_part(c,()=>agB_HOOD(c),HOOD,()=>{ell(c,3,-7,4.4,2.2);agB_f(c,'rgba(255,220,170,.18)');ell(c,-6,1,3,6);agB_f(c,'rgba(0,0,0,.25)')},1.5,1);
    c.beginPath();c.moveTo(6.6,-3.3);c.quadraticCurveTo(4.6,-4.1,2.4,-3.4);c.quadraticCurveTo(-.2,-2.4,-.4,1.4);agB_st(c,'#8a6038',1);
    if(agB_F)line(c,-3.6,-1.4,-3,1.2,'#2b1a10',.9);
    agB_ear(c,-2.6,-.6,-.12+eSw,11,SK,'#c97a58',1);
  }else{const MASK='#8f2f2b';
    c.save();c.translate(-1.6,-5);c.rotate(-.7+fl2*.06);c.beginPath();c.moveTo(-1.6,0);c.quadraticCurveTo(-1,-3.4,1.6,-3.6);c.quadraticCurveTo(.6,-1.6,1.8,0);c.closePath();fs(c,'#2a1e1e',OUT,1.1);c.restore();
    c.beginPath();c.moveTo(-3.6,-6.2);c.quadraticCurveTo(-8,-7.4+fl2,-11+fl,-4.4+fl2);c.quadraticCurveTo(-7.4,-4.6,-3,-4.6);c.closePath();fs(c,'#2a1e1e',OUT,1.2);
    ell(c,-3.2,-5.5,1.3,1.1);fs(c,'#e2b84d',OUT,.8);
    agB_ear(c,-.4,-4,-.66+eSw*1.3,8.4,SK2,null,0);
    agB_part(c,()=>agB_facePath(c),SK,()=>{ell(c,6,3,4,3);agB_f(c,'rgba(120,50,10,.22)');ell(c,-1.4,-3.6,2.6,1.4);agB_f(c,'rgba(40,30,30,.3)');ell(c,-1.8,-4.2,2.2,.9);agB_f(c,'rgba(255,240,210,.3)')},1.5);
    c.beginPath();c.moveTo(-1.2,-.6);c.lineTo(5.9,-1.4);c.quadraticCurveTo(6.6,-.4,9,.7);c.quadraticCurveTo(7.6,2.4,6.3,2.2);c.quadraticCurveTo(6.8,4.6,3.6,5);c.quadraticCurveTo(.4,5.4,-1.2,3.6);c.closePath();fs(c,MASK,OUT,1.3);
    if(agB_F){line(c,-.6,.8,5.6,.2,'rgba(0,0,0,.25)',.8);line(c,.4,3.2,5,2.8,'rgba(0,0,0,.25)',.8);line(c,6.2,-.6,8,.4,'rgba(255,200,180,.35)',.7)}
    c.beginPath();c.moveTo(-1.2,1.2);c.quadraticCurveTo(-5,2+fl2,-8.2+fl,4.2+fl2);c.lineTo(-7.6+fl,5.6+fl2);c.quadraticCurveTo(-4.6,3.6,-1,2.8);c.closePath();fs(c,MASK,OUT,1.1);
    c.beginPath();c.moveTo(-1,2.4);c.quadraticCurveTo(-4.4,4.4+fl,-6.4+fl2,7+fl);c.lineTo(-5.4+fl2,7.6+fl);c.quadraticCurveTo(-3.6,5,-.6,3.4);c.closePath();fs(c,MASK,OUT,1.1);
    agB_eyes(c,2.7,-2.3,'#ffcf3d',1);
    line(c,1,-4.1,4.4,-3.3,OUT,1.4);line(c,5,-3.4,6.4,-4,OUT,1.1);
    agB_ear(c,-2.8,-1.2,-.16+eSw,11,SK,'#c97a58',1);
  }}
/* the tunic over the shoulders and down past the hips (hip coordinates); torn shows a ragged hem */
function agB_tunic(c,br,hem,torn){c.beginPath();c.moveTo(-4.4,-9.2);c.quadraticCurveTo(-1.4,-11.7+br*.25,3,-10.7+br*.25);c.quadraticCurveTo(6.5,-7.8,5.4,-2);
  if(torn){c.lineTo(6+hem,2.6);c.lineTo(4.6,1);c.lineTo(3.6,4.2+hem*.5);c.lineTo(2.2,1.4);c.lineTo(.8,3.2);c.lineTo(-.6,.8);c.lineTo(-2,4.4-hem*.5);c.lineTo(-3.2,1.6);c.lineTo(-4.6,3)}
  else{c.lineTo(5.9+hem,3);c.lineTo(4.2,2);c.lineTo(2.7,3.6+hem*.5);c.lineTo(1,2.2);c.lineTo(-.7,3.6);c.lineTo(-2.4,2.2);c.lineTo(-4.3-hem*.5,3.4)}
  c.lineTo(-5,-.6);c.quadraticCurveTo(-6,-5,-4.4,-9.2);c.closePath()}

/* ----- the living raiders: v=0 the Skirmisher, v=1 the Torchbearer ----- */
function agB_raider(c,a,k,t,v){k=clamp(k||0,0,1);
  const SK='#dba56b',SKD='#a8743f',TUN=v?'#b0412c':'#d0a145',LTH='#7a5030',LTH2='#4a2e1a',PANT=v?'#6a5248':'#7d6440',PANT2=v?'#46383a':'#574530',BOOT='#4a3426',BOOT2='#2a1f1a',WRAP=v?'#9a8a7a':'#c9b385';
  const ca=Math.cos(a),br=Math.sin(t*2.6),hipY=-11.6+Math.abs(ca)*.9,q=agB_key(v?agB_TK:agB_JK,k),held=k<=.55,lean=q[3]+Math.sin(a*2)*.02,LO={l1:5.6,l2:5.8,st:4.2,lf:2.8,w1:3,w2:2.4};
  agB_leg(c,-1.2,hipY,a+Math.PI,LO,PANT2,BOOT2,null);
  c.save();c.translate(0,hipY);c.rotate(lean);
  const wb=agB_swingBack(k),fsx=-1.6,fsy=-8.8+br*.2,fj=agB_ik(fsx,fsy,q[4]-ca*2.4*wb,q[5]+Math.abs(ca)*.5*wb,4.6,4.6,-1);
  agB_limb(c,fsx,fsy,fj[0],fj[1],fj[2],fj[3],2.6,2.2,SKD);agB_fist(c,fj[2],fj[3],1.5,SKD);
  if(v)agB_pot(c,-6.8,-6.6,t,a);else agB_quiver(c,-5.4,-1.8,-.5,t,a,0);
  c.restore();
  agB_leg(c,1,hipY,a,LO,PANT,BOOT,WRAP);
  c.save();c.translate(0,hipY);c.rotate(lean);
  agB_part(c,()=>agB_tunic(c,br,Math.sin(a*2)*.5,0),TUN,()=>{ell(c,6,-3,3.6,9);agB_f(c,'rgba(70,25,0,.25)');ell(c,1,3.6,7,1.8);agB_f(c,'rgba(70,25,0,.22)');ell(c,-2.4,-8.8,2.6,1.5);agB_f(c,'rgba(255,240,200,.3)');
      if(agB_F){c.beginPath();c.moveTo(-1.6,-.4);c.lineTo(-2,3);c.moveTo(2.4,-.4);c.lineTo(2.6,3);agB_st(c,'rgba(70,25,0,.3)',.7)}},1.5);
  if(v){/* a singed leather apron and the pot's strap */
    agB_part(c,()=>{c.beginPath();c.moveTo(.8,-8.4);c.lineTo(4.6,-8);c.quadraticCurveTo(6.4,-3,6.4,3.4);c.lineTo(5,2.6);c.lineTo(3.8,4.2);c.lineTo(2.6,2.8);c.lineTo(1.2,3.8);c.quadraticCurveTo(-.2,-2,.8,-8.4);c.closePath()},LTH,
      ()=>{ell(c,6,0,2.2,6);agB_f(c,'rgba(0,0,0,.25)');ell(c,3.4,-1,1.4,1);agB_f(c,'rgba(20,10,10,.45)');ell(c,2,1.6,.9,.7);agB_f(c,'rgba(20,10,10,.4)')},1.2,1);
    line(c,.9,-8.2,-1.4,-10.8,OUT,2.2);line(c,.9,-8.2,-1.4,-10.8,LTH2,1);
    agB_seg(c,-4.4,-8.4,-3.8,-2.4,1.2,LTH2)}
  else{agB_seg(c,3.2,-10.2,-4.4,-2,1.3,LTH2);c.fillStyle=agB_c('#e2b84d');if(agB_F)for(const u of[.3,.65]){ell(c,lerp(3.2,-4.4,u),lerp(-10.2,-2,u),.5,.5);c.fill()}}
  rr(c,-5.2,-2.2,10.9,2.6,1);fs(c,LTH2,OUT,1.1);rr(c,2.5,-2.6,2.5,3.4,.7);fs(c,'#e2b84d',OUT,.9);
  if(!v){ell(c,2,-11.2,3.8,1.8);fs(c,'#5e3f26',OUT,1.2)}else{ell(c,2,-11,3.2,1.4);fs(c,'#7a2a1c',OUT,1.1)}
  const ssx=1.7,ssy=-8.8+br*.2,hx=q[0],hy=q[1]+(v&&!k?Math.sin(a*2)*.5:0),nj=agB_ik(ssx,ssy,hx,hy,4.7,4.9,-1),behind=k>.06&&k<.47;
  const arm=()=>{if(held){if(v)agB_torchItem(c,hx,hy,q[2],t,-lean,.7+(k?0:.3));else agB_jav(c,hx,hy,q[2],t)}
    agB_limb(c,ssx,ssy,nj[0],nj[1],nj[2],nj[3],2.9,2.5,SK);
    agB_seg(c,lerp(nj[0],nj[2],.3),lerp(nj[1],nj[3],.3),lerp(nj[0],nj[2],.8),lerp(nj[1],nj[3],.8),2.7,LTH);
    if(agB_F)line(c,lerp(nj[0],nj[2],.4),lerp(nj[1],nj[3],.4)-.5,lerp(nj[0],nj[2],.7),lerp(nj[1],nj[3],.7)-.5,'rgba(255,220,170,.35)',.6);
    agB_fist(c,hx,hy,1.75,SK)};
  if(behind)arm();
  c.save();c.translate(2.9,-15.4+br*.3);c.rotate(q[6]+Math.sin(a*2+.6)*.03);agB_rHead(c,t,a,v);c.restore();
  if(!behind)arm();
  if(k>0&&k<.62)agB_whoosh(c,k,-7,-19,11,-17);
  c.restore()}

/* ----- the dead raiders: v=0 the Spitter, v=1 the Pyre-bearer ----- */
function agB_zraider(c,a,k,t,v){k=clamp(k||0,0,1);
  const sw=swing(k),ca=Math.cos(a),br=Math.sin(t*2.1),hipY=-10.8+Math.abs(ca)*1.3,q=v?agB_key(agB_TK,k):null,held=k<=.55,p=.5+.5*Math.sin(t*4.2);
  const CL=v?'#9a9384':'#6e6248',CL2=v?'#6a645a':'#4a4032',lean=(v?q[3]:sw*.08)+.18+Math.sin(a)*.05;
  const bj=agB_leg(c,-1.2,hipY,a+Math.PI,{l1:5.4,l2:5.6,st:2.4,lf:0,w1:2.8,w2:2.2,drag:1,bare:1},ROT2,ROT2,null);
  line(c,lerp(bj[0],bj[2],.25),lerp(bj[1],bj[3],.25),lerp(bj[0],bj[2],.8),lerp(bj[1],bj[3],.8),BONE,1);
  c.save();c.translate(0,hipY);c.rotate(lean);
  const fsx=-1.6,fsy=-8.8;
  if(v){const fj=agB_ik(fsx,fsy,q[4]-ca*1.6*agB_swingBack(k),q[5]+.6,4.6,4.8,-1);agB_limb(c,fsx,fsy,fj[0],fj[1],fj[2],fj[3],2.4,2,ROT2);agB_seg(c,fsx,fsy,lerp(fsx,fj[0],.8),lerp(fsy,fj[1],.8),2.8,CL2);
    agB_claw(c,fj[2],fj[3],1.3,ROT2,t);agB_urn(c,-7,-6.2,t,a)}
  else{const ex=-3.6+Math.sin(a+.6)*1.2,ey=-4.2;agB_seg(c,fsx,fsy,ex,ey,2.6,ROT2);line(c,ex,ey,ex-.4,ey+2.4,OUT,2.4);line(c,ex,ey,ex-.4,ey+2.4,BONE,1.2);ell(c,ex,ey,1.4,1.1);fs(c,MEAT,OUT,.9);
    agB_quiver(c,-5.4,-1.6,-.7,t,a,1)}
  c.restore();
  const nj2=agB_leg(c,1,hipY,a,{l1:5.4,l2:5.6,st:4,lf:2.2,w1:2.9,w2:2.3,bare:1},ROT,ROT,v?'#b0a898':null);
  if(!v&&agB_F){ell(c,lerp(nj2[0],nj2[2],.4),lerp(nj2[1],nj2[3],.4),1.1,.9);fs(c,MEAT2,OUT,.8)}
  c.save();c.translate(0,hipY);c.rotate(lean);
  agB_part(c,()=>agB_tunic(c,br,Math.sin(a*2)*.6,1),CL,
    ()=>{ell(c,6,-3,3.6,9);agB_f(c,'rgba(0,0,0,.3)');ell(c,-2.4,-8.8,2.4,1.4);agB_f(c,'rgba(255,255,240,.2)');
      if(v){c.strokeStyle=agB_c('#c4bcaa');c.lineWidth=1.1;c.beginPath();for(let i=0;i<6;i++){c.moveTo(-6,-10.6+i*2.5);c.lineTo(6,-12.4+i*2.5+1.6)}c.stroke();c.strokeStyle=agB_c('rgba(0,0,0,.3)');c.lineWidth=.6;c.beginPath();for(let i=0;i<6;i++){c.moveTo(-6,-9.8+i*2.5);c.lineTo(6,-11.6+i*2.5+1.6)}c.stroke();
        if(agB_F){ell(c,1.4,-5,1.6,1.2);agB_f(c,'rgba(110,20,20,.6)');ell(c,-2,1.4,1.1,.8);agB_f(c,'rgba(110,20,20,.5)')}}
      else{c.beginPath();c.moveTo(.2,-8.4);c.quadraticCurveTo(4.8,-8.6,4.8,-4.4);c.quadraticCurveTo(3.8,-1.6,1,-2.2);c.quadraticCurveTo(-1.2,-5,.2,-8.4);c.closePath();agB_f(c,'#3a0709');
        c.strokeStyle=agB_c(OUT);c.lineWidth=2.1;c.beginPath();for(const y of[-7.2,-5.4,-3.6]){c.moveTo(.3,y);c.quadraticCurveTo(2.6,y-.8,4.8,y+.4)}c.stroke();c.strokeStyle=agB_c(BONE);c.lineWidth=1;c.stroke();
        ell(c,-3,.8,1.2,.8);agB_f(c,'rgba(0,0,0,.35)')}},1.5);
  c.beginPath();c.moveTo(-5,-1.4);c.quadraticCurveTo(0,-.4,5.2,-1.8);agB_st(c,OUT,2.2);c.beginPath();c.moveTo(-5,-1.4);c.quadraticCurveTo(0,-.4,5.2,-1.8);agB_st(c,v?'#5a4636':'#3a3038',1);
  if(!v)drip(c,3.6,-2,2+p*1.6,1);
  const lu=v?0:sw,hx=2.9+lu*3.4,hy=-15+br*.3+lu*.8+Math.sin(a*.5)*.4,tilt=(v?q[6]:-lu*.12)+.12+Math.sin(a*.5+1)*.06;
  agB_seg(c,1.4,-10.4,hx-.8,hy+3.2,2.4,ROT2);
  const ssx=1.7,ssy=-8.8+br*.2;
  if(v){const hx2=q[0],hy2=q[1]+(!k?Math.sin(a*2)*.5:0),nj=agB_ik(ssx,ssy,hx2,hy2,4.7,4.9,-1),behind=k>.06&&k<.47;
    const arm=()=>{if(held)agB_skullPole(c,hx2,hy2,q[2],t,-lean);agB_limb(c,ssx,ssy,nj[0],nj[1],nj[2],nj[3],2.6,2.2,ROT);agB_seg(c,ssx,ssy,lerp(ssx,nj[0],.8),lerp(ssy,nj[1],.8),3.2,CL2);
      if(agB_F)line(c,lerp(nj[0],nj[2],.3),lerp(nj[1],nj[3],.3),lerp(nj[0],nj[2],.75),lerp(nj[1],nj[3],.75),'#c4bcaa',1.3);
      ell(c,hx2,hy2,1.6,1.4);fs(c,ROT,OUT,1);c.strokeStyle=agB_c(BONE2);c.lineWidth=.8;c.beginPath();for(const d of[-1,0,1]){c.moveTo(hx2+d*.7,hy2-.6);c.lineTo(hx2+d*1.1,hy2-2)}c.stroke()};
    if(behind)arm();c.save();c.translate(hx,hy);c.rotate(tilt);agB_pyreHead(c,t,a);c.restore();if(!behind)arm();
    if(k>0&&k<.62)agB_whoosh(c,k,-7,-19,11,-17)}
  else{const hx2=5+Math.sin(a)*1.4-sw*2.4,hy2=-.6+Math.cos(a)*.5+sw*.4,nj=agB_ik(ssx,ssy,hx2,hy2,4.8,5,-1);
    agB_limb(c,ssx,ssy,nj[0],nj[1],nj[2],nj[3],2.6,2.2,ROT);ell(c,ssx,ssy,2.4,2);fs(c,CL,OUT,1.1);
    if(agB_F){ell(c,lerp(nj[0],nj[2],.55),lerp(nj[1],nj[3],.55),1,.8);agB_f(c,MEAT2);line(c,nj[0]-.2,nj[1]-.4,nj[0]+.6,nj[1]+.6,BONE,.9)}
    agB_claw(c,hx2,hy2,1.1,ROT,t);
    c.save();c.translate(hx,hy);c.rotate(tilt);agB_spitHead(c,t,a,k,sw,p);c.restore()}
  c.restore()}
/* the Spitter's head (head-local): a rag of hood, a torn ear hanging, a throat swollen with glowing bile; the jaw drops for the spit */
function agB_spitHead(c,t,a,k,sw,p){const fl=Math.sin(t*3+a)*.7;
  const sr=1+p*.06+sw*.1;glow(c,3,5.6,8+sw*3,'170,255,70',.22+.14*p+sw*.2);
  c.save();c.translate(2.6,5.6);c.scale(sr,sr);ell(c,0,0,4.4,3.7);fs(c,'#9cc93a',OUT,1.3);ell(c,-.9,-1,2.4,1.6);agB_f(c,'#d8f27a');ell(c,1.6,1.4,1.8,1.1);agB_f(c,'rgba(60,90,10,.45)');
  if(agB_F){c.strokeStyle=agB_c('#4c6a1c');c.lineWidth=.6;c.beginPath();c.moveTo(-3.4,0);c.quadraticCurveTo(-1.2,.6,-.5,2.8);c.moveTo(3.2,-1.6);c.quadraticCurveTo(1.6,0,2.2,2.4);c.stroke();ell(c,-1.6,-1.6,.6,.45);agB_f(c,'#fff')}c.restore();
  c.beginPath();c.moveTo(-5.4,-1);c.quadraticCurveTo(-8,2,-7.6+fl,7.4);c.lineTo(-6.4+fl,5.8);c.lineTo(-5.6+fl*.6,7.6);c.quadraticCurveTo(-4.6,3,-3.6,1);c.closePath();fs(c,RAG2,OUT,1.1);
  agB_part(c,()=>{c.beginPath();c.moveTo(-4.6,2.8);c.quadraticCurveTo(-6.2,-4.6,0,-5.5);c.quadraticCurveTo(4.8,-5.5,5.6,-1.9);c.quadraticCurveTo(6.8,-.6,7.2,.8);c.lineTo(6.6,1.8);c.lineTo(.6,2);c.quadraticCurveTo(-1.6,4.6,-4.6,2.8);c.closePath()},ROT,
    ()=>{ell(c,5,-4.6,4,2.2);agB_f(c,'rgba(0,0,0,.3)');ell(c,4.4,.6,2.4,1.5);agB_f(c,'rgba(185,224,74,.55)');ell(c,4,-.1,1,.5);agB_f(c,'rgba(240,255,200,.5)')},1.5);
  ell(c,6.5,.1,.45,.65);agB_f(c,'#1b0b0e');
  const jo=.18+sw*.78+Math.abs(Math.sin(t*2.7))*.08,cx=.6,cy=1.8,cj=Math.cos(jo),sj=Math.sin(jo),J=(x,y)=>[cx+(x-cx)*cj-(y-cy)*sj,cy+(x-cx)*sj+(y-cy)*cj],j1=J(6.6,2.4),j2=J(5.8,4.6),j3=J(.4,4.4),jm=J(3,5.4);
  c.beginPath();c.moveTo(cx,cy);c.lineTo(6.6,1.6);c.lineTo(j1[0],j1[1]);c.lineTo(j3[0],j3[1]);c.closePath();fs(c,'#3a0709',OUT,1);
  if(sw>0){glow(c,6,2.8+sw,4+sw*5,'190,255,80',sw*.6);ell(c,4.4,2.6+sw*1.6,1.2+sw*1.4,.7+sw*1.1);agB_f(c,'#d8f27a')}
  c.fillStyle=agB_c(BONE);for(const x of[2.4,3.8,5.2])poly(c,[x-.5,1.7,x,2.9,x+.5,1.7]),c.fill();
  c.beginPath();c.moveTo(cx,cy+.2);c.lineTo(j1[0],j1[1]);c.lineTo(j2[0],j2[1]);c.quadraticCurveTo(jm[0],jm[1],j3[0],j3[1]);c.closePath();fs(c,ROT,OUT,1.2);
  c.fillStyle=agB_c(BONE);for(const x of[3,4.6]){const b=J(x,2.5),d=J(x+.5,1.3),e2=J(x+1,2.5);poly(c,[b[0],b[1],d[0],d[1],e2[0],e2[1]]);c.fill()}
  if(sw<.3){const u=(t*.8)%1;line(c,j1[0]-.8,j1[1],j1[0]-.8,j1[1]+1+u*3,'#9cc93a',.9);ell(c,j1[0]-.8,j1[1]+1.4+u*3,.6,.8);agB_f(c,'#c6ec5a')}
  if(k>.45&&k<.95){const u=(k-.45)/.5;for(let i=0;i<4;i++){const d=3+u*(13-i*2.4),x=6.6+d,y=2.6-d*.16+(i%2?1:-1)*u*1.4,r=(1-u)*(2-i*.35)+.35;ell(c,x,y,r*1.15,r);fs(c,i?'#b9e04a':'#d8f27a',OUT,.7)}}
  ell(c,2.8,-1.6,2.1,2.1);agB_f(c,'#1b0b0e');zeye(c,3.1,-1.6,1);
  /* a few strands of hair on the rotting scalp, a patch of skull through it */
  ell(c,1.6,-4.3,1.7,1);agB_f(c,BONE);
  if(agB_F){ell(c,1.2,-4.6,.6,.35);agB_f(c,'#fff');c.strokeStyle=agB_c(OUT);c.lineWidth=.7;c.beginPath();c.moveTo(-.6,-5.3);c.quadraticCurveTo(0,-7.8+fl*.3,2,-8.4);c.moveTo(.8,-5.5);c.quadraticCurveTo(2.6,-7.4,4.4,-6.8+fl*.3);c.stroke()}
  /* what is left of the hood hangs off the back of the head */
  agB_part(c,()=>{c.beginPath();c.moveTo(1,-6.2);c.quadraticCurveTo(-3.8,-7.8,-6,-3);c.quadraticCurveTo(-7.4,1,-6.4,5.8);c.lineTo(-5.2,3.8);c.lineTo(-4.4,6.4);c.lineTo(-3.4,3.6);c.lineTo(-2.4,5);c.quadraticCurveTo(-2.4,1,-1.2,-1.8);c.lineTo(-.8,-3.2);c.lineTo(.2,-3.6);c.lineTo(-.2,-4.8);c.closePath()},RAG,
    ()=>{ell(c,-2,-6.6,3.4,1.6);agB_f(c,'rgba(255,255,255,.14)');ell(c,-6,2,1.6,4);agB_f(c,'rgba(0,0,0,.3)')},1.3,1);
  /* the near ear hangs, torn */
  c.save();c.translate(-1.4,-.4);c.rotate(-1.2+Math.sin(a*2-1)*.1+Math.sin(t*2)*.05);c.beginPath();c.moveTo(0,-1.5);c.quadraticCurveTo(-3.6,-2.6,-6.4,-3.4);c.lineTo(-5.2,-2);c.lineTo(-7.2,-1.2);c.quadraticCurveTo(-3.8,.8,0,1.4);c.closePath();fs(c,ROT,OUT,1.1);
  if(agB_F){ell(c,-3.2,-.6,.8,.5);agB_f(c,MEAT)}c.restore()}
/* the Pyre-bearer's head (head-local): a shroud hanging off the back of the head, linen wound round the face, one red eye, the bare jaw */
function agB_pyreHead(c,t,a){const fl=Math.sin(t*3.4+a)*.8;
  c.beginPath();c.moveTo(-5.4,-1);c.quadraticCurveTo(-8.2,2,-7.8+fl,7.6);c.lineTo(-6.6+fl,6);c.lineTo(-5.8+fl*.6,7.8);c.quadraticCurveTo(-4.6,3,-3.6,1);c.closePath();fs(c,'#6e685f',OUT,1.1);
  agB_part(c,()=>agB_facePath(c),'#d6cdb4',()=>{c.strokeStyle=agB_c('#958d7c');c.lineWidth=.8;c.beginPath();for(let i=0;i<6;i++){c.moveTo(-6,-6.2+i*2.1);c.lineTo(9,-7.4+i*2.1+1.4)}c.stroke();ell(c,6,2.6,3.4,2.6);agB_f(c,'rgba(0,0,0,.22)');ell(c,.4,-4.4,2.4,1);agB_f(c,'rgba(255,255,255,.3)')},1.5);
  c.beginPath();c.moveTo(.4,1.6);c.lineTo(6.4,1.4);c.quadraticCurveTo(6.6,4.4,3.6,4.6);c.quadraticCurveTo(.8,4.8,.4,1.6);c.closePath();fs(c,BONE,OUT,1.1);
  c.fillStyle=agB_c(OUT);for(const x of[2,3.4,4.8])c.fillRect(x,1.5,.5,1.6);line(c,1,3.4,6,3.2,'rgba(43,33,48,.6)',.6);
  ell(c,3,-1.6,2,1.5);agB_f(c,'#1b0b0e');zeye(c,3.2,-1.6,.95);
  line(c,-1,.6,6.2,-.4,'#958d7c',1);line(c,5.4,-3.6,8.4,-.2,'#958d7c',.9);
  drip(c,4.2,4.6,1.4+Math.abs(Math.sin(t*1.3))*1.6,.9);
  agB_part(c,()=>{c.beginPath();c.moveTo(1,-6.2);c.quadraticCurveTo(-3.8,-7.8,-6,-3);c.quadraticCurveTo(-7.4,1,-6.4,5.8);c.lineTo(-5.2,3.8);c.lineTo(-4.4,6.4);c.lineTo(-3.4,3.6);c.lineTo(-2.4,5);c.quadraticCurveTo(-2.4,1,-1.2,-1.8);c.lineTo(-.6,-3.4);c.lineTo(.4,-4.4);c.closePath()},'#857e72',
    ()=>{ell(c,-2,-6.6,3.4,1.6);agB_f(c,'rgba(255,255,240,.22)');ell(c,-6,2,1.6,4);agB_f(c,'rgba(0,0,0,.3)');c.strokeStyle=agB_c('rgba(40,30,30,.35)');c.lineWidth=.6;c.beginPath();c.moveTo(-4.6,4);c.quadraticCurveTo(-5.4,-2,-1.6,-5.6);c.stroke()},1.4,1);}
/* ----- the Bone shaman: a hunched goblin in a deer skull, a feather mantle, a staff with a green crystal. k = the heal: the staff goes up, the crystal flares ----- */
function agB_feather(c,x,y,g,len,w,col,tip){c.save();c.translate(x,y);c.rotate(g);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(len*.5,-w,len,0);c.quadraticCurveTo(len*.5,w,0,0);c.closePath();fs(c,col,OUT,1);
  if(tip){c.beginPath();c.moveTo(len*.68,-w*.62);c.quadraticCurveTo(len*.86,-w*.4,len,0);c.quadraticCurveTo(len*.86,w*.4,len*.68,w*.62);c.closePath();agB_f(c,tip)}
  if(agB_F)line(c,len*.1,0,len*.85,0,'rgba(255,255,255,.35)',.5);c.restore()}
function agB_shamanFoot(c,x,col,lift){c.save();c.translate(x,-lift);c.beginPath();c.moveTo(-2,-2.2);c.quadraticCurveTo(1.4,-2.6,3.6,-.6);c.lineTo(4,.2);c.lineTo(-2.2,.2);c.closePath();fs(c,col,OUT,1.2);
  c.fillStyle=agB_c('#efe6cf');for(const q of[2.4,3.8])poly(c,[q,0,q+1.5,.4,q,-1]),c.fill();c.restore()}
function agB_shaman(c,a,k,t){k=clamp(k||0,0,1);
  const SK='#84c043',SK2='#5f8a30',ROBE='#3f837c',ROBE2='#2c5e5a',sw=swing(k),up=agB_key([[0,0],[.28,1],[.72,1],[1,0]],k)[0],ca=Math.cos(a),br=Math.sin(t*2.2),bob=Math.abs(ca)*.8,hs=Math.sin(a*2)*.7+Math.sin(t*2.3)*.3;
  /* feet under the hem */
  agB_shamanFoot(c,-1.6-Math.cos(a+Math.PI)*3,SK2,Math.max(0,Math.sin(a+Math.PI))*1.2);agB_shamanFoot(c,1.4-ca*3.2,SK,Math.max(0,Math.sin(a))*1.4);
  c.save();c.translate(0,-bob);
  /* the far arm: a rattle when idle, an open hand raised with the cast */
  const fsx=-1.6,fsy=-23.4+br*.3,fhx=lerp(-5.2+Math.sin(a)*1.4,-1.4,up),fhy=lerp(-14.6,-37,up),fj=agB_ik(fsx,fsy,fhx,fhy,5.6,5.6,up>.5?1:-1);
  agB_limb(c,fsx,fsy,fj[0],fj[1],fj[2],fj[3],4.2,3.4,ROBE2);
  if(up<.5){c.save();c.translate(fj[2],fj[3]);c.rotate(.5+Math.sin(t*9)*.15);line(c,0,0,0,4.4,OUT,2.4);line(c,0,0,0,4.4,'#7a5a3a',1.1);ell(c,0,6.2,2.2,2.6);fs(c,'#c9a46a',OUT,1.1);if(agB_F)line(c,-1.6,5.6,1.6,5.6,'#7a4a22',.8);c.restore()}
  else{glow(c,fj[2],fj[3]-2,7+sw*6,'130,255,160',.5*up)}
  ell(c,fj[2],fj[3],1.8,1.7);fs(c,SK2,OUT,1.1);
  /* the far antler, behind everything at the front */
  const hx=7.4-up*1.2,hy=-29.8+br*.4-up*1.4,ht=-.12-up*.28+Math.sin(a*2)*.03;
  /* the robe */
  agB_part(c,()=>{c.beginPath();c.moveTo(-9.6+hs*.6,-1.6);c.quadraticCurveTo(-12,-12,-7.6,-22.4);c.quadraticCurveTo(-3,-28.8,3.8,-27);c.quadraticCurveTo(8.8,-21.6,8.2,-12.4);c.quadraticCurveTo(9.2,-6,10.6+hs,-1.2);
      c.lineTo(8.4,-3.2);c.lineTo(6.6,-.2);c.lineTo(4.4,-2.8);c.lineTo(2.2,.2);c.lineTo(-.2,-2.6);c.lineTo(-2.6,-.2);c.lineTo(-4.8,-2.8);c.lineTo(-7.2,-.4);c.closePath()},ROBE,
    ()=>{ell(c,8.6,-12,5,17);agB_f(c,'rgba(0,25,40,.3)');c.strokeStyle=agB_c('rgba(0,30,40,.4)');c.lineWidth=.9;c.beginPath();c.moveTo(-3.6,-18);c.quadraticCurveTo(-5,-9,-4.2,-1);c.moveTo(1.8,-17);c.quadraticCurveTo(2.6,-8,2.8,-1);c.stroke();
      ell(c,-6.4,-16,2.2,7);agB_f(c,'rgba(255,255,255,.12)');rr(c,-6.4,-9.6,3.6,3.2,.6);agB_f(c,'#7a6a4a');if(agB_F){c.strokeStyle=agB_c('rgba(240,230,200,.6)');c.lineWidth=.5;c.setLineDash([.8,.7]);rr(c,-6,-9.2,2.8,2.4,.5);c.stroke();c.setLineDash([])}},1.6);
  /* the rope belt and its charms */
  c.beginPath();c.moveTo(-9.6,-14.6);c.quadraticCurveTo(0,-12.2,8.6,-14);agB_st(c,OUT,2.6);c.beginPath();c.moveTo(-9.6,-14.6);c.quadraticCurveTo(0,-12.2,8.6,-14);agB_st(c,'#c9a46a',1.2);
  for(const ch of[[-4,0],[1.4,1],[5.2,2]]){const g=Math.sin(t*3+ch[1]*2+a)*.18,x=ch[0],y=-13.2+Math.abs(ch[0])*.05;c.save();c.translate(x,y);c.rotate(g);line(c,0,0,0,3,'#c9a46a',.7);
    if(ch[1]===0){if(agB_F)drawSkull(c,0,4.6,.17);else{ell(c,0,4.4,1.2,1.1);fs(c,BONE,OUT,.8)}}else if(ch[1]===1){poly(c,[-.9,3,.9,3,0,7]);fs(c,'#efe6cf',OUT,.8)}else{ell(c,0,4.2,1.2,1.2);fs(c,'#c8443a',OUT,.8)}c.restore()}
  /* the feather mantle on the hump */
  const fc=['#6b4a2e','#2f2a33','#8a6038','#2f2a33','#6b4a2e','#3a3340'];
  for(let i=0;i<6;i++){const g=1.62+i*.25+Math.sin(t*2.6+i*1.3)*.05+Math.sin(a*2)*.04;agB_feather(c,1.4-i*.6,-25.6+i*.5,g,8.8-Math.abs(i-2.5)*.6,2.6,fc[i],i%2?'#e8e0cc':'#2b2130')}
  c.beginPath();c.moveTo(-6.4,-24);c.quadraticCurveTo(-1,-29.4,5.2,-26.2);c.quadraticCurveTo(1,-23.6,-6.4,-24);c.closePath();fs(c,'#5a3f2a',OUT,1.2);
  /* beads across the chest */
  const bc=['#c8443a','#f2d16b','#efe6cf','#4fb3a9','#c8443a','#efe6cf','#f2d16b'];
  for(let i=0;i<7;i+=agB_F?1:2){const u=i/6,x=lerp(-1,8,u),y=-25.4+Math.sin(u*Math.PI)*3.6+u*1.2;ell(c,x,y,1,1);fs(c,bc[i],OUT,.7)}
  c.save();c.translate(4.6,-21.4);c.rotate(Math.sin(t*2.4)*.15);poly(c,[-1.1,0,1.1,0,0,4.2]);fs(c,'#efe6cf',OUT,.8);c.restore();
  /* the staff's shaft, behind the head (the hand comes over it last): gnarled wood, knots, red wraps */
  const bx=15-up*1.4+Math.sin(a)*.6,by=-.6-up*11.4,tx=12.6-up*2.2+Math.sin(a)*.3,ty=-42.4-up*11.4,gx=lerp(bx,tx,.4),gy=lerp(by,ty,.4);
  c.beginPath();c.moveTo(bx,by);c.quadraticCurveTo(bx+1.6,lerp(by,ty,.5),tx,ty);agB_st(c,OUT,4.2);c.beginPath();c.moveTo(bx,by);c.quadraticCurveTo(bx+1.6,lerp(by,ty,.5),tx,ty);agB_st(c,'#7a5a3a',2.2);
  c.beginPath();c.moveTo(bx-.4,by-2);c.quadraticCurveTo(bx+1,lerp(by,ty,.5),tx-.5,ty+2);agB_st(c,'rgba(255,220,170,.28)',.6);
  for(const u of[.2,.62]){const x=lerp(bx,tx,u)+.9,y=lerp(by,ty,u);ell(c,x,y,1.3,.9);fs(c,'#5a3f2a',OUT,.8)}
  for(const u of[.8,.85]){const x=lerp(bx,tx,u)+.6,y=lerp(by,ty,u);line(c,x-1.7,y+.3,x+1.7,y-.3,OUT,2.1);line(c,x-1.7,y+.3,x+1.7,y-.3,'#c8443a',.9)}
  /* the head: a droopy ear, a grey mane, the deer skull and its antlers */
  c.save();c.translate(hx,hy);c.rotate(ht);
  const es=Math.sin(a*2-.7)*.06+Math.sin(t*2.2)*.04;
  agB_antler(c,-1.6,-4.4,BONE2,.86);
  c.beginPath();c.moveTo(-3,-4.6);c.quadraticCurveTo(-8.4,-2,-8+Math.sin(t*2.6)*.6,4.4);c.lineTo(-6.2,2.4);c.lineTo(-5.2,4.8);c.lineTo(-4,2.6);c.quadraticCurveTo(-1,1.4,0,2);c.closePath();fs(c,'#7d8088',OUT,1.2);
  c.save();c.translate(-1.8,-1.2);c.rotate(-.2+es);c.beginPath();c.moveTo(0,-1.4);c.quadraticCurveTo(-5.6,-1.4,-9.4,1.6);c.quadraticCurveTo(-5,2.6,0,1.8);c.closePath();fs(c,SK,OUT,1.2);
  c.beginPath();c.moveTo(-1,-.5);c.quadraticCurveTo(-5,-.4,-7.6,1.3);c.quadraticCurveTo(-4.6,1.4,-1,1);c.closePath();agB_f(c,'#c97a58');c.restore();
  /* the goblin's chin and tusk under the mask */
  c.beginPath();c.moveTo(-.4,1);c.quadraticCurveTo(5.4,2.4,6.4,1.6);c.quadraticCurveTo(6.6,4.6,2.4,4.8);c.quadraticCurveTo(-.6,4.4,-.4,1);c.closePath();fs(c,SK,OUT,1.2);
  line(c,2.6,3.2,5.6,2.6,OUT,.8);c.fillStyle=agB_c('#fff');poly(c,[3.4,3.1,3.9,1.6,4.4,3]);c.fill();
  /* the skull mask: a dome and a long snout, painted with red */
  agB_part(c,()=>{c.beginPath();c.moveTo(-3.4,1.4);c.quadraticCurveTo(-4.6,-5.4,1.4,-5.8);c.quadraticCurveTo(5.4,-5.8,7,-2.6);c.lineTo(12.2,-.4);c.quadraticCurveTo(13.4,.6,12.4,1.8);c.lineTo(6.4,2.4);c.quadraticCurveTo(2,2.6,-3.4,1.4);c.closePath()},'#efe6cf',
    ()=>{ell(c,8,1.6,6,1.8);agB_f(c,'rgba(120,100,70,.35)');ell(c,0,-4.6,3,1.2);agB_f(c,'rgba(255,255,255,.6)')},1.4,1);
  c.strokeStyle=agB_c('rgba(120,100,70,.7)');c.lineWidth=.6;c.beginPath();c.moveTo(8,-1.8);c.lineTo(10.4,-.6);c.stroke();
  ell(c,3.6,-2.2,2,1.8);agB_f(c,'#1b1020');const ef=.7+.3*Math.sin(t*3.3);glow(c,3.8,-2.2,4.6,'210,255,90',.45*ef+sw*.3);ell(c,3.9,-2.2,.9,.9);agB_f(c,'#e8ff7a');
  ell(c,12,.4,.6,.5);agB_f(c,'#1b1020');for(const x of[7.4,8.8,10.2]){poly(c,[x,2.2,x+.6,3.4,x+1.2,2.1]);fs(c,'#efe6cf',OUT,.6)}
  c.strokeStyle=agB_c('#c8443a');c.lineWidth=.9;c.beginPath();c.moveTo(.4,-5.4);c.lineTo(1.8,-3.4);c.moveTo(-1.1,-4.6);c.lineTo(.2,-2.6);c.moveTo(6.4,-2.6);c.lineTo(9.6,-1.2);c.stroke();
  /* the near antler, a feather and a bead hanging from it */
  agB_antler(c,.8,-5.2,BONE,1);
  if(agB_F){c.save();c.translate(-3.6,-8.6);c.rotate(Math.sin(t*2.8+a)*.2);line(c,0,0,0,3,'#c9a46a',.6);ell(c,0,3.4,.8,.8);fs(c,'#4fb3a9',OUT,.6);agB_feather(c,0,4,1.75,5,1.5,'#c8443a','#efe6cf');c.restore()}
  c.restore();
  /* the claw at the top of the staff, the crystal, the things hanging from it */
  c.save();c.translate(tx,ty);
  const fla=.5+.2*Math.sin(t*4.1)+sw*.45;glow(c,0,-4.4,10+sw*14,'120,255,150',fla);
  c.save();c.translate(0,.8);c.rotate(Math.sin(t*2.2+a)*.15);line(c,0,0,0,3.6,'#c9a46a',.6);agB_feather(c,0,3.6,1.45,5,1.4,'#efe6cf','#2f2a33');ell(c,0,2.2,.8,.8);fs(c,'#f2d16b',OUT,.6);c.restore();
  for(const s of[-1,1]){c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(s*4,-2,s*3.4,-6.2);c.quadraticCurveTo(s*3,-8.2,s*1.4,-8.8);agB_st(c,OUT,2.8);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(s*4,-2,s*3.4,-6.2);c.quadraticCurveTo(s*3,-8.2,s*1.4,-8.8);agB_st(c,s<0?'#5a3f2a':'#7a5a3a',1.3)}
  const cr=1+sw*.18;c.save();c.translate(0,-4.6);c.scale(cr,cr);poly(c,[0,-4.6,2.5,-.8,0,3.4,-2.5,-.8]);fs(c,'#7dffa0',OUT,1.1);poly(c,[0,-4.6,2.5,-.8,0,3.4]);agB_f(c,'rgba(20,120,60,.45)');poly(c,[0,-4.6,-1.3,-1,0,1]);agB_f(c,'rgba(240,255,240,.85)');c.restore();
  for(let i=0;i<(agB_F?3:1);i++){const g=t*2.2+i*TAU/3,r=6+sw*3;ell(c,Math.cos(g)*r,-4.6+Math.sin(g)*r*.45-sw*2,.75,.75);agB_f(c,'#c8ffd4')}
  if(sw>0){c.beginPath();c.ellipse(0,-4.6,6+k*12,3+k*6,0,0,TAU);agB_st(c,`rgba(170,255,190,${.8*sw})`,1.4);
    for(let i=0;i<4;i++){const u=(k*1.4+i*.25)%1,x=Math.cos(i*1.7)*(5+u*7),y=-6-u*12;c.save();c.translate(x,y);c.fillStyle=agB_c(`rgba(170,255,180,${sw*(1-u)})`);c.fillRect(-.5,-1.6,1,3.2);c.fillRect(-1.6,-.5,3.2,1);c.restore()}}
  c.restore();
  /* the near arm, its wide sleeve and the hand on the staff */
  const nsx=3.4,nsy=-23.6+br*.3,nj=agB_ik(nsx,nsy,gx,gy,5.8,6,-1);
  agB_limb(c,nsx,nsy,nj[0],nj[1],nj[2],nj[3],4.4,3.4,ROBE);
  const cx2=lerp(nj[0],nj[2],.8),cy2=lerp(nj[1],nj[3],.8),ang=Math.atan2(nj[3]-nj[1],nj[2]-nj[0]);c.save();c.translate(cx2,cy2);c.rotate(ang);poly(c,[-1.2,-2.5,1.6,-3.3,1.6,3.3,-1.2,2.5]);fs(c,ROBE2,OUT,1.1);c.restore();
  ell(c,gx,gy,2,1.8);fs(c,SK,OUT,1.1);line(c,gx-1.4,gy-.6,gx+1.2,gy-.9,'rgba(43,33,48,.55)',.6);
  c.restore()}
/* an antler from (x,y): a beam sweeping back and three tines, scaled by s */
function agB_antler(c,x,y,col,s){c.save();c.translate(x,y);c.scale(s,s);const P=[[0,0,-2,-4,-7.4,-7.4],[-1,-2.6,.2,-4.6,.9,-7.4],[-3.4,-5.4,-3.6,-7.8,-2.6,-9.6],[-5.8,-6.8,-8.4,-7.2,-10.4,-6]];
  c.lineCap='round';for(const pass of[0,1]){c.strokeStyle=agB_c(pass?col:OUT);for(let i=0;i<P.length;i++){const q=P[i];c.lineWidth=(i?1:1.6)+(pass?0:1.9);c.beginPath();c.moveTo(q[0],q[1]);c.quadraticCurveTo(q[2],q[3],q[4],q[5]);c.stroke()}}
  c.restore()}

/* ----- the Gravecaller: a gaunt lich in a crown of bones, a spine for a staff with a horned skull on it. k = the call: both arms go up, the ground cracks red
   and hands come up out of it ----- */
function agB_boneHand(c,x,y,rise,s,t){c.save();c.beginPath();c.rect(x-8,y-14,16,14);c.clip();c.translate(x,y+(1-rise)*9);c.scale(s,1);
  line(c,0,2,0,-5,OUT,3);line(c,0,2,0,-5,BONE2,1.6);
  for(let i=0;i<4;i++){const g=-2.2+i*.42+Math.sin(t*6+i)*.08,l=3.4+(i===1||i===2?.8:0);line(c,0,-5,Math.cos(g)*l,-5+Math.sin(g)*l,OUT,2.2);line(c,0,-5,Math.cos(g)*l,-5+Math.sin(g)*l,BONE,1)}
  ell(c,0,-5,1.6,1.3);fs(c,BONE,OUT,.8);c.restore()}
function agB_grave(c,a,k,t){k=clamp(k||0,0,1);
  const sw=swing(k),up=agB_key([[0,0],[.26,1],[.74,1],[1,0]],k)[0],p=.5+.5*Math.sin(t*3.3),hov=2.4+Math.sin(t*2)*.9,ROBE='#46374f',ROBE2='#2a2030',LIN='#7a1218',hs=Math.sin(a*2)*.8+Math.sin(t*2.6)*.6;
  /* the call: a cracked red ring on the ground and two hands climbing out of it */
  if(up>0){glow(c,0,-1,14+up*6,'255,40,30',.4*up);c.strokeStyle=agB_c(`rgba(255,70,50,${.9*up})`);c.lineWidth=1;c.beginPath();
    for(const q of[[-3,0,-9,-1.6,-14,.4],[2,.4,8,-1.2,14,.8],[0,.6,-4,2.4,-7,2.6],[1,.4,5,2.6,9,2.2]]){c.moveTo(q[0],q[1]);c.lineTo(q[2],q[3]);c.lineTo(q[4],q[5])}c.stroke();
    agB_boneHand(c,-11,.6,up,1,t);agB_boneHand(c,12,1,clamp(up*1.3-.3,0,1),-1,t+1)}
  /* wisps of the robe trailing to the ground */
  for(let i=0;i<3;i++){const x=-6+i*5.4+Math.sin(t*2+i)*.8,u=(t*.7+i*.33)%1;ell(c,x-u*2,-1-u*2,1.6*(1-u)+.6,1.1*(1-u)+.4);agB_f(c,`rgba(120,20,30,${.5*(1-u)})`)}
  c.save();c.translate(0,-hov);
  /* the far arm: a long bone arm out of a ragged sleeve */
  const fsx=-1.6,fsy=-26+Math.sin(t*2.1)*.3,fhx=lerp(-5.6+Math.sin(a)*1.2,-6.4,up),fhy=lerp(-14,-41,up),fj=agB_ik(fsx,fsy,fhx,fhy,6.4,6.4,up>.5?1:-1);
  agB_limb(c,fsx,fsy,fj[0],fj[1],fj[2],fj[3],2,1.6,BONE2);agB_seg(c,fsx,fsy,lerp(fsx,fj[0],.9),lerp(fsy,fj[1],.9),4,ROBE2);
  agB_claw(c,fj[2],fj[3],up>.5?-1.57:1.4,BONE2,t);
  /* the robe: long, narrow, its hem in strips; the lining red; ribs in the opening */
  agB_part(c,()=>{c.beginPath();c.moveTo(-7.4+hs*.4,-1.4);c.quadraticCurveTo(-9.4,-14,-6,-25.6);c.quadraticCurveTo(-1,-29.8,4.6,-27.2);c.quadraticCurveTo(8,-16,8.6+hs,-.6);
      c.lineTo(7,-2.4);c.lineTo(6.2,1.4+hs*.5);c.lineTo(4.4,-1.8);c.lineTo(2.8,2.2);c.lineTo(1.2,-1.6);c.lineTo(-.6,1.6-hs*.5);c.lineTo(-2.4,-1.8);c.lineTo(-4.2,2);c.lineTo(-5.8,-1.6);c.closePath()},ROBE,
    ()=>{ell(c,8,-12,4.4,17);agB_f(c,'rgba(0,0,0,.35)');c.strokeStyle=agB_c('rgba(0,0,0,.4)');c.lineWidth=.9;c.beginPath();c.moveTo(-3.6,-20);c.quadraticCurveTo(-4.6,-10,-3.4,-1);c.moveTo(-.4,-18);c.lineTo(-.2,0);c.stroke();ell(c,-5.6,-18,1.8,7);agB_f(c,'rgba(255,220,255,.12)');c.beginPath();c.moveTo(-7.6,-2);c.quadraticCurveTo(-9.6,-14,-6.4,-25);agB_st(c,'rgba(220,190,240,.28)',1.2)},1.6);
  c.beginPath();c.moveTo(1.6,-26);c.quadraticCurveTo(4.4,-16,3.2,-6);c.lineTo(5,-4);c.quadraticCurveTo(7,-16,4.8,-26.6);c.closePath();fs(c,LIN,OUT,1.1);
  c.save();c.beginPath();c.moveTo(1.6,-25.6);c.quadraticCurveTo(4.4,-16,3.4,-8);c.lineTo(7,-8);c.lineTo(5,-26);c.closePath();c.clip();
  ell(c,4.4,-17,2.6,7);agB_f(c,`rgba(255,60,40,${.22+.2*p+sw*.25})`);c.strokeStyle=agB_c(OUT);c.lineWidth=2.2;c.beginPath();for(const y of[-22,-19,-16,-13]){c.moveTo(2,y);c.quadraticCurveTo(4.6,y-1,6.6,y+.6)}c.stroke();c.strokeStyle=agB_c(BONE);c.lineWidth=1;c.stroke();c.restore();
  /* a rope belt of finger bones */
  c.beginPath();c.moveTo(-8,-13);c.quadraticCurveTo(0,-11.2,7.8,-12.6);agB_st(c,OUT,2.4);c.beginPath();c.moveTo(-8,-13);c.quadraticCurveTo(0,-11.2,7.8,-12.6);agB_st(c,'#5a4636',1.1);
  if(agB_F)for(const x of[-5,-1.6,2]){c.save();c.translate(x,-12);c.rotate(Math.sin(t*2.4+x)*.15);line(c,0,0,0,3.2,OUT,2);line(c,0,0,0,3.2,BONE,.9);c.restore()}
  /* the high ragged collar behind the head */
  c.beginPath();c.moveTo(-5.6,-25);c.lineTo(-7.6,-33.4);c.lineTo(-4.6,-30.4);c.lineTo(-3.6,-36);c.lineTo(-1.6,-30.6);c.lineTo(.6,-34.4);c.lineTo(1.6,-28);c.closePath();fs(c,ROBE2,OUT,1.3);
  /* the staff: a spine with a horned skull on it, raised with the call */
  const bx=13.6-up*1.6+Math.sin(a)*.5,by=hov-1-up*10,tx=12.4-up*2,ty=-41.6-up*10,gx=lerp(bx,tx,.45),gy=lerp(by,ty,.45);
  line(c,bx,by,tx,ty,OUT,3.6);line(c,bx,by,tx,ty,'#4a3424',1.6);
  for(let i=1;i<10;i++){const u=i/10.4+.02,x=lerp(bx,tx,u),y=lerp(by,ty,u);ell(c,x,y,1.6,1.05);fs(c,BONE2,OUT,.8)}
  c.save();c.translate(tx,ty);
  glow(c,0,-3,10+sw*10,'255,40,30',.5+.2*p+sw*.35);
  for(const s of[-1,1]){c.beginPath();c.moveTo(s*2.4,-5.2);c.quadraticCurveTo(s*6.4,-7,s*6.2,-11.6);c.quadraticCurveTo(s*4.6,-8.6,s*1.2,-7);c.closePath();fs(c,s<0?BONE2:BONE,OUT,1)}
  drawSkull(c,0,-3.6,.42);ell(c,-1.6,-4.3,.95,1.05);agB_f(c,'#ff3b2f');ell(c,1.6,-4.3,.95,1.05);agB_f(c,'#ff3b2f');
  c.save();c.translate(-2.4,-.4);c.rotate(Math.sin(t*2.6+a)*.2);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-1.4,3,.2,6.4);c.lineTo(1.2,5.2);c.lineTo(1.4,6.8);c.quadraticCurveTo(1.8,3,1.2,0);c.closePath();fs(c,LIN,OUT,.9);c.restore();
  c.restore();
  /* the head: a skull, a crown of bones, red eyes; it lifts on the call */
  const hx=3.8,hy=-30.6-up*1.2+Math.sin(t*2.1)*.3,ht=-up*.22+Math.sin(a*.5)*.03;
  c.save();c.translate(hx,hy);c.rotate(ht);
  agB_part(c,()=>{c.beginPath();c.moveTo(-3.8,1.4);c.quadraticCurveTo(-4.6,-5.4,.6,-5.6);c.quadraticCurveTo(5,-5.6,5.2,-1.4);c.quadraticCurveTo(5.8,.4,5.4,1.6);c.lineTo(4.4,2.2);c.lineTo(4.2,4.6);c.quadraticCurveTo(1,5.4,-.6,3.6);c.quadraticCurveTo(-2.6,3,-3.8,1.4);c.closePath()},BONE,
    ()=>{ell(c,4.4,2,3.4,3);agB_f(c,'rgba(90,80,60,.35)');ell(c,-.6,-4.6,2.6,1);agB_f(c,'rgba(255,255,255,.5)')},1.4,1);
  ell(c,.9,-1.6,1.8,2);agB_f(c,'#1b0b0e');ell(c,3.7,-1.5,1.1,1.7);agB_f(c,'#1b0b0e');glow(c,2.2,-1.6,6.4,'255,40,30',.6+.25*p+sw*.3);ell(c,1.1,-1.6,.95,.95);agB_f(c,'#ff3b2f');ell(c,3.8,-1.5,.6,.8);agB_f(c,'#ff3b2f');ell(c,1.4,-1.9,.35,.35);agB_f(c,'#ffd9c9');
  poly(c,[4.6,.4,5.4,1.4,4.4,1.6]);agB_f(c,'#1b0b0e');
  const jo=sw*1.6+Math.abs(Math.sin(t*1.7))*.4;c.strokeStyle=agB_c(OUT);c.lineWidth=.8;c.beginPath();for(const x of[1,2.2,3.4]){c.moveTo(x,2.6);c.lineTo(x,4+jo*.4)}c.stroke();if(jo>.6){ell(c,2.4,3.8,1.4,jo*.6);agB_f(c,'#1b0b0e')}
  /* a wisp of grave-hair */
  c.beginPath();c.moveTo(-3.4,-3);c.quadraticCurveTo(-7,0,-6.4+Math.sin(t*2.4)*.8,5.4);c.quadraticCurveTo(-5,1,-2.6,0);c.closePath();fs(c,'#8d8a92',OUT,1);
  /* the crown */
  rr(c,-3.8,-6.6,8.4,2.2,.8);fs(c,'#6d6470',OUT,1.1);
  for(let i=0;i<5;i++){const x=-3+i*1.9,l=i===2?5.2:i%2?3.2:4;poly(c,[x-.8,-6.4,x,-6.4-l,x+.8,-6.4]);fs(c,BONE,OUT,.9)}
  ell(c,.8,-5.5,.8,.7);agB_f(c,'#ff3b2f');
  c.restore();
  /* the near arm, its sleeve, the claw on the staff */
  const nsx=3,nsy=-26.2,nj=agB_ik(nsx,nsy,gx,gy,6,6.2,-1);
  agB_limb(c,nsx,nsy,nj[0],nj[1],nj[2],nj[3],2.1,1.7,BONE);
  const sx2=lerp(nsx,nj[0],1),sy2=lerp(nsy,nj[1],1);c.beginPath();c.moveTo(nsx-2,nsy-1);c.lineTo(sx2-1.6,sy2+.6);c.lineTo(sx2+.2,sy2+3.4);c.lineTo(sx2+1.8,sy2+.4);c.lineTo(nsx+2.4,nsy+.6);c.closePath();fs(c,ROBE,OUT,1.2);
  agB_claw(c,gx,gy,-.3,BONE,t);
  /* red souls going round */
  for(let i=0;i<3;i++){const g=t*1.5+i*TAU/3,x=Math.cos(g)*13,y=-20+Math.sin(g)*4-sw*6,z=Math.sin(g);if(z<-.2)continue;c.beginPath();c.moveTo(x,y-2.2);c.quadraticCurveTo(x+1.6,y,x,y+1.4);c.quadraticCurveTo(x-1.6,y,x,y-2.2);c.closePath();agB_f(c,`rgba(255,80,60,${.55+.3*z})`);ell(c,x,y,.6,.6);agB_f(c,'#ffd9c9')}
  c.restore()}
/* a long-fingered bone hand at (x,y), fingers toward g */
function agB_claw(c,x,y,g,col,t){c.save();c.translate(x,y);c.rotate(g);ell(c,0,0,1.6,1.3);fs(c,col,OUT,.9);
  c.lineCap='round';for(const pass of[0,1]){c.strokeStyle=agB_c(pass?col:OUT);c.lineWidth=pass?.8:2;c.beginPath();for(let i=0;i<4;i++){const d=-.7+i*.48+Math.sin(t*4+i)*.05;c.moveTo(.8,0);c.quadraticCurveTo(2.6,d*2,3.6+(i===1||i===2?.8:0),d*3.4+1)}c.stroke()}
  c.restore()}

/* ----- the keys ----- */
NEW_ART.skirm=function(c,a,k,t,e,D){agB_lod(c);c.save();if(D)agB_zraider(c,a||0,k,t||0,0);else agB_raider(c,a||0,k,t||0,0);c.restore()};
NEW_ART.torch=function(c,a,k,t,e,D){agB_lod(c);c.save();if(D)agB_zraider(c,a||0,k,t||0,1);else agB_raider(c,a||0,k,t||0,1);c.restore()};
NEW_ART.shaman=function(c,a,k,t,e,D){agB_lod(c);c.save();if(D)agB_grave(c,a||0,k,t||0);else agB_shaman(c,a||0,k,t||0);c.restore()};

/* ---------- the Brute, the Shieldbearer ---------- */
/* dead forms: Bloat and the Coffin-bearer.
   NEW_ART.<key>(c,a,k,t,e,D): origin = the feet, facing right, y up is negative. a = walk phase, k = attack 0..1 (the blow lands at k=.5),
   t = seconds (breathing, plumes, flies), e = the enemy or {} (nothing is read from it), D = the hollowed world.
   Every colour set by hand goes through agC_c so REMAP silhouettes (the stories) still work. */
var NEW_ART=window.NEW_ART||(window.NEW_ART={});

function agC_c(x){return(typeof REMAP!=='undefined'&&REMAP&&typeof x==='string')?REMAP(x):x}
function agC_f(c,col){c.fillStyle=agC_c(col);c.fill()}
function agC_s(c,col,lw){c.strokeStyle=agC_c(col);c.lineWidth=lw;c.lineJoin='round';c.lineCap='round';c.stroke()}
function agC_e(c,x,y,rx,ry,col,lw){ell(c,x,y,rx,ry);agC_f(c,col);if(lw)agC_s(c,OUT,lw)}
function agC_ln(c,x0,y0,x1,y1,col,lw){c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);agC_s(c,col,lw)}
/* a tapered capsule from (x0,y0) radius r0 to (x1,y1) radius r1 */
function agC_cap(c,x0,y0,r0,x1,y1,r1){const a=Math.atan2(y1-y0,x1-x0),h=Math.PI/2;c.beginPath();c.arc(x1,y1,r1,a-h,a+h);c.arc(x0,y0,r0,a+h,a+3*h);c.closePath()}
/* a limb: the capsule filled, a shade band on its lower/right side, then the outline */
/* a limb: the capsule filled, a shade (a smaller capsule touching its lower/right edge, so no clip is needed), a highlight on the other side, the outline */
function agC_limb(c,x0,y0,r0,x1,y1,r1,col,sh,lw,hl){agC_cap(c,x0,y0,r0,x1,y1,r1);agC_f(c,col);
  if(sh||hl){const a=Math.atan2(y1-y0,x1-x0);let nx=-Math.sin(a),ny=Math.cos(a);if(nx+ny*.8<0){nx=-nx;ny=-ny}
    if(sh){agC_cap(c,x0+nx*r0*.48,y0+ny*r0*.48,r0*.52,x1+nx*r1*.48,y1+ny*r1*.48,r1*.52);agC_f(c,sh)}
    if(hl){c.beginPath();c.moveTo(lerp(x0,x1,.2)-nx*r0*.48,lerp(y0,y1,.2)-ny*r0*.48);c.lineTo(lerp(x0,x1,.72)-nx*r1*.48,lerp(y0,y1,.72)-ny*r1*.48);agC_s(c,hl,Math.min(r0,r1)*.42)}}
  agC_cap(c,x0,y0,r0,x1,y1,r1);agC_s(c,OUT,lw||1.5)}
/* an oval with a shade touching its lower right, outlined */
function agC_oval(c,x,y,rx,ry,col,sh,lw){ell(c,x,y,rx,ry);agC_f(c,col);if(sh){ell(c,x+rx*.28,y+ry*.28,rx*.68,ry*.68);agC_f(c,sh)}ell(c,x,y,rx,ry);agC_s(c,OUT,lw||1.3)}
/* many small round dots in one path (rivets, studs) */
function agC_dots(c,P,r,col,lw){c.beginPath();for(const q of P){c.moveTo(q[0]+r,q[1]);c.arc(q[0],q[1],r,0,TAU)}agC_f(c,col);if(lw)agC_s(c,OUT,lw)}
/* detail level: rivets, grain, toes and the like are only drawn when a native pixel covers about two screen pixels (zoom, HiDPI, the Almanac) */
var agC_hi=true;
function agC_lod(c){try{const m=c.getTransform();return Math.hypot(m.a,m.b)>1.9}catch(_){return true}}
/* any path P: filled, shaded by sh() (which keeps inside the shape by itself), then outlined (lw 0 = no outline) */
function agC_shape(c,P,col,sh,lw){P();agC_f(c,col);if(sh)sh();if(lw!==0){P();agC_s(c,OUT,lw||1.6)}}
/* the same, the shading clipped to the shape: only for a few big shapes (a clip is the slowest thing here) */
function agC_shapeC(c,P,col,sh,lw){P();agC_f(c,col);if(sh){c.save();P();c.clip();sh();c.restore()}if(lw!==0){P();agC_s(c,OUT,lw||1.6)}}
/* keyframes: K = [[k,[values],ease],...]; ease of a segment: 'i' accelerates (a blow), 'o' decelerates (a wind-up), default smooth */
function agC_kf(k,K){if(k<=K[0][0])return K[0][1].slice();for(let i=1;i<K.length;i++)if(k<=K[i][0]){const A=K[i-1],B=K[i];let u=(k-A[0])/(B[0]-A[0]);
  u=B[2]==='i'?u*u*u:B[2]==='o'?1-Math.pow(1-u,3):u*u*(3-2*u);return A[1].map((v,j)=>v+(B[1][j]-v)*u)}return K[K.length-1][1].slice()}
/* two-bone reach from (x0,y0) to (x1,y1): returns [jointX,jointY,endX,endY]; bend +1 puts a knee in front (to the right) of a downward leg */
function agC_ik(x0,y0,x1,y1,l1,l2,bend){let dx=x1-x0,dy=y1-y0,d=Math.hypot(dx,dy)||.001;const m=(l1+l2)*.999;if(d>m){x1=x0+dx/d*m;y1=y0+dy/d*m;d=m}
  const g=Math.atan2(dy,dx)-bend*Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));return[x0+Math.cos(g)*l1,y0+Math.sin(g)*l1,x1,y1]}
/* ground dust where a blow lands (u 0..1 after the hit), at x on the ground */
function agC_dust(c,x,u,D){if(u<=0||u>=1)return;const v=1-u;
  c.save();ell(c,x,0,4+u*15,1.6+u*4.2);agC_s(c,D?`rgba(170,255,120,${v*.5})`:`rgba(255,250,225,${v*.75})`,1.6);
  for(let i=0;i<5;i++){const dx=(i-2)*(3+u*4.5),r=2.4+u*3.2+(i%2)*1.2;ell(c,x+dx,-1-u*(3+(i%3)*2.2),r,r*.75);agC_f(c,D?`rgba(96,88,80,${v*.6})`:`rgba(214,190,140,${v*.62})`)}
  for(let i=0;i<4;i++){const d=i<2?-1:1,px=x+d*(2+u*(7+i*3)),py=-Math.sin(Math.min(1,u*1.3)*Math.PI)*(5+i*2.2);ell(c,px,py,1.2,1);agC_f(c,D?'#3a3036':'#6b5a44')}
  c.beginPath();c.moveTo(x-7,1);c.lineTo(x-2,.2);c.lineTo(x+1,1.4);c.lineTo(x+6,.4);agC_s(c,`rgba(43,33,48,${v*.8})`,1.1);c.restore()}

/* ================= the Brute and the Bloat ================= */
/* the club arm: upper arm angle, forearm angle, club angle, body lean, crouch. Raised over the head at k=.36, down on the ground at k=.5 */
const agC_BK=[[0,[1.25,.2,-1.12,0,0]],[.36,[-1.75,-1.98,-2.7,-.13,-1],'o'],[.5,[.15,.72,.86,.15,2.2],'i'],[.68,[.2,.78,.9,.13,2]],[1,[1.25,.2,-1.12,0,0]]];
function agC_bruteArm(k,s){const p=agC_kf(k,agC_BK);if(k<=0){p[0]-=s*.1;p[2]+=s*.08}
  const S=[11,-34],E=[S[0]+Math.cos(p[0])*8,S[1]+Math.sin(p[0])*8],H=[E[0]+Math.cos(p[1])*8,E[1]+Math.sin(p[1])*8];return{S,E,H,cl:p[2],lean:p[3],drop:p[4]}}
const agC_CLUB=24;
/* the club in the hand at (0,0) along +x: studded wood with an iron band and spikes, or somebody's thigh bone with nails through the knee. dn = world down in this frame */
function agC_club(c,D,dn,t){const L=agC_CLUB;
  if(D){/* the hand end: the ball on its neck and a knob; the shaft with a crack; the knee end with its two knuckles */
    agC_ln(c,-2.6,0,-5.2,-2.4,OUT,4.6);agC_ln(c,-2.6,0,-5.2,-2.4,BONE,2.4);agC_e(c,-5.8,-2.8,2.6,2.5,BONE,1.3);c.beginPath();c.arc(-6.3,-3.4,1.2,Math.PI,Math.PI*1.7);agC_s(c,'rgba(255,255,255,.7)',.8);
    agC_e(c,-3,1.8,1.8,1.5,BONE2,1.1);
    agC_limb(c,-3.2,0,2,L-6,0,2.2,BONE,BONE2,1.4);
    if(agC_hi){c.beginPath();c.moveTo(4,-.8);c.lineTo(6.4,.4);c.lineTo(8.6,-.6);agC_s(c,'rgba(90,70,50,.7)',.7)}
    agC_shape(c,()=>{c.beginPath();c.moveTo(L-8,-2);c.quadraticCurveTo(L-5,-2.4,L-4.4,-5.2);c.arc(L-2,-3.2,3.2,Math.PI*1.1,Math.PI*.42);c.quadraticCurveTo(L-.8,0,L-.8+.6,.6);
      c.arc(L-2,3.2,3.2,-Math.PI*.42,Math.PI*.9);c.quadraticCurveTo(L-5,2.4,L-8,2);c.closePath()},BONE,()=>{ell(c,L-1.6,3.8,2.4,2.2);agC_f(c,'rgba(120,110,80,.4)');agC_e(c,L-1.6,-3.4,1.2,.9,'rgba(255,255,255,.7)')},1.4);
    agC_e(c,L-.2,-1.8,1.3,.9,MEAT2);
    for(const q of[[L-2.4,-1,-.3],[L+.4,1,.5]]){c.save();c.translate(q[0],q[1]*4.6);c.rotate(q[2]);agC_ln(c,0,0,0,q[1]*4.4,OUT,2.2);agC_ln(c,0,0,0,q[1]*4.4,'#8a5a3a',1);c.restore()}
    /* a rag of meat still on it, and a strand hanging */
    c.beginPath();c.moveTo(L-13,-2.2);c.lineTo(L-9.6,-2.4);c.lineTo(L-9.2,2.6);c.lineTo(L-11,1.6);c.lineTo(L-12.6,2.4);c.closePath();agC_f(c,MEAT);agC_s(c,OUT,1);agC_ln(c,L-11.4,-1.8,L-10.8,1.8,GORE,.8);
    const sw=Math.sin(t*3.4)*1.1,ex=L-11+dn[0]*5.5+sw*dn[1],ey=2+dn[1]*5.5-sw*dn[0];c.beginPath();c.moveTo(L-11,2);c.quadraticCurveTo(L-11+dn[0]*3,2+dn[1]*3,ex,ey);agC_s(c,OUT,2.2);agC_s(c,MEAT2,1);
    return}
  /* the handle, a leather grip, the pommel */
  agC_limb(c,-4.6,0,1.8,9,0,2.1,'#7a4f28','rgba(40,20,5,.35)',1.3);
  if(agC_hi){c.beginPath();for(let x=-2;x<4;x+=1.7){c.moveTo(x,-1.9);c.lineTo(x+1.1,1.9)}agC_s(c,'#3a2418',.9)}
  agC_e(c,-5.2,0,2,2.3,'#6b7486',1.1);
  /* the head of the club */
  const P=()=>{c.beginPath();c.moveTo(6,-2.3);c.quadraticCurveTo(14,-3.8,L-3.5,-6);c.quadraticCurveTo(L+1.6,-5.8,L+1.6,0);c.quadraticCurveTo(L+1.6,5.8,L-3.5,6);c.quadraticCurveTo(14,3.8,6,2.3);c.closePath()};
  /* spikes behind the head so it outlines over their roots */
  c.beginPath();for(const q of[[L-9,4.6],[L-2.6,5.9]])for(const sg of[-1,1]){const x=q[0],w=q[1]*sg;c.moveTo(x-1.6,w*.9);c.lineTo(x+.2,w+sg*3.6);c.lineTo(x+1.6,w*.9);c.closePath()}
  c.moveTo(L+1,-1.6);c.lineTo(L+4.8,0);c.lineTo(L+1,1.6);c.closePath();agC_f(c,'#d9dde5');agC_s(c,OUT,1.1);
  agC_shape(c,P,'#8a5a2e',()=>{c.beginPath();c.moveTo(6,.6);c.lineTo(6,2.3);c.quadraticCurveTo(14,3.8,L-3.5,6);c.quadraticCurveTo(L+1.6,5.8,L+1.6,0);c.quadraticCurveTo(L-4,1.8,6,.6);c.closePath();agC_f(c,'rgba(50,20,5,.38)');
    c.beginPath();c.moveTo(8,-1.4);c.quadraticCurveTo(14,-2.6,L-4,-4);agC_s(c,'rgba(255,220,170,.45)',1.1);
    if(agC_hi){c.beginPath();c.moveTo(10,.4);c.quadraticCurveTo(15,-.6,19,.6);c.moveTo(13,2.2);c.quadraticCurveTo(17,1.6,20,3.2);agC_s(c,'rgba(60,30,10,.55)',.8)}},1.5);
  /* the iron band and studs */
  agC_shape(c,()=>{c.beginPath();c.moveTo(L-11.6,-4.9);c.lineTo(L-8.8,-5.4);c.lineTo(L-8.8,5.4);c.lineTo(L-11.6,4.9);c.closePath()},'#8d97a8',()=>{agC_ln(c,L-10.8,-4,L-10.8,4,'rgba(255,255,255,.5)',.9)},1.1);
  agC_dots(c,[[L-5.5,-2.6],[L-5.5,2.6],[L-1.4,0],[L-14.5,0]],1.1,'#d9dde5',.8)}

/* the head (origin = middle of the skull, facing right) */
function agC_bruteHead(c,t,s,lean,D,pz){const skin=D?'#8c9a74':'#d89455',skinD=D?'#66725a':'#a8643a',sh=D?'rgba(20,40,10,.3)':'rgba(110,45,15,.28)',hs=-s*1.6+Math.sin(t*3.1)*.7-lean*9,hv=Math.cos(t*2.3)*.5;
  /* behind: the topknot's tail (rags of hair on the dead) */
  if(D){c.beginPath();for(let i=0;i<3;i++){c.moveTo(-3+i*1.6,-5.8+i*.4);c.quadraticCurveTo(-6+i+hs*.4,-3,-6.8+i*1.4+hs*.8,1.5+i*1.2+hv)}agC_s(c,OUT,2.2);agC_s(c,'#4a4440',1)}
  else{c.beginPath();c.moveTo(-2.2,-6.8);c.quadraticCurveTo(-7+hs*.4,-10,-10.4+hs,-6+hv);c.quadraticCurveTo(-11.4+hs*1.1,-3+hv,-10+hs*1.2,-1+hv);agC_s(c,OUT,4.2);agC_s(c,'#3a2626',2.4);
    if(agC_hi){c.beginPath();c.moveTo(-3,-7);c.quadraticCurveTo(-6.6+hs*.3,-9,-8.6+hs*.8,-7.4+hv);agC_s(c,'#5a4040',.9)}}
  /* the ear, pointed and notched, with a ring (torn on the dead) */
  if(D){poly(c,[-4.2,-2.2,-9.4,-5.6,-8.4,-3,-9.6,-1.4,-4.6,1.4]);fs(c,skinD,OUT,1.2);agC_e(c,-8.4,-2.6,.9,.7,GORE)}
  else{poly(c,[-4.2,-2.4,-10,-5.6,-8.2,-.4,-4.6,1.4]);fs(c,skin,OUT,1.2);if(agC_hi)agC_ln(c,-5,-1.6,-8.2,-3.6,skinD,1);c.beginPath();c.arc(-7.7,.6,1.3,0,TAU);agC_s(c,OUT,1.8);agC_s(c,'#e2b84d',.9)}
  /* the skull: small, set low between the shoulders */
  agC_shape(c,()=>ell(c,0,-1.2,6.2,5.9),skin,()=>{ell(c,1.74,.45,4.2,4);agC_f(c,sh);c.beginPath();c.arc(-.6,-1.6,4.6,Math.PI*1.08,Math.PI*1.55);agC_s(c,D?'rgba(220,235,190,.4)':'rgba(255,228,185,.6)',1.4);
    if(D){ell(c,0,-5.4,3.4,1.8);agC_f(c,BONE);agC_ln(c,-1,-5.8,1,-4.8,BONE2,.8);c.beginPath();c.moveTo(-4.6,-3.6);c.lineTo(-1,-1.2);agC_s(c,'#2b2130',.8);for(const u of[.25,.55,.85]){const x=-4.6+3.6*u,y=-3.6+2.4*u;agC_ln(c,x-.7,y+.9,x+.7,y-.9,'#2b2130',.7)}}},1.5);
  if(!D){agC_e(c,-1.8,-7,2.4,1.8,'#3a2626',1.1);agC_ln(c,-3,-6.2,-.6,-6.4,'#e2b84d',1)}
  /* the jaw: an underbite, with two tusks (slack and dripping on the dead) */
  const jo=D?1+(.5+.5*Math.sin(t*3))*.9:0;
  if(D){c.beginPath();c.moveTo(1,1.6);c.lineTo(8.8,1);c.lineTo(8.4,2.6+jo);c.lineTo(1.4,3+jo);c.closePath();agC_f(c,'#3a0709')}
  agC_shape(c,()=>{c.beginPath();c.moveTo(-2,.4+jo*.5);c.quadraticCurveTo(-2.6,6.2+jo,2.4,6.3+jo);c.lineTo(6.4,5.9+jo);c.quadraticCurveTo(9.5,5.5+jo,9.1,1.4+jo);c.lineTo(5,-.2+jo*.6);c.closePath()},
    skin,()=>{c.beginPath();c.moveTo(-.4,4.6+jo);c.quadraticCurveTo(4,6+jo,8,3.8+jo);agC_s(c,sh,1.4)},1.4);
  c.beginPath();c.moveTo(1.2,2.5+jo);c.quadraticCurveTo(5,3.5+jo,8.9,1.9+jo);agC_s(c,OUT,1.1);
  const tc=D?'#d8cfa0':'#f6efd6';poly(c,[2.3,2.8+jo,3.3,-2.2+jo*.4,4.5,2.8+jo]);fs(c,tc,OUT,1);
  if(D){poly(c,[6.3,2.4+jo,6.9,.6+jo,7.9,1.2+jo,8.3,2.3+jo]);fs(c,tc,OUT,.9);drip(c,6.8,6+jo,2+pz*2.6,1.1)}else{poly(c,[6.3,2.4,7.7,-1.6,8.5,2.2]);fs(c,tc,OUT,1)}
  /* the nose, broad and flat (rotted to a hole) */
  agC_e(c,6.8,-1.4,2.2,1.7,D?ROT2:'#b8743e',1);if(agC_hi||D)agC_e(c,7.7,-1,.7,.5,D?'#1b0b0e':'#5a2a14');
  /* the eye under a heavy brow */
  agC_e(c,3.8,-2.9,2.3,1.9,D?'#1b0b0e':'rgba(90,35,10,.4)');
  if(D)zeye(c,4,-2.9,1.05);else{agC_e(c,3.9,-2.9,1.6,1.25,'#fff4c8',.7);agC_e(c,4.5,-2.9,.75,.9,'#1b1020')}
  agC_shape(c,()=>{c.beginPath();c.moveTo(-1,-6);c.quadraticCurveTo(3.6,-7.8,8.6,-4.4);c.lineTo(8,-3.1);c.quadraticCurveTo(3.6,-4.6,-.6,-4);c.closePath()},skinD,null,1.2)}

function agC_brute(c,a,k,t,D){
  const s=Math.sin(a),walk=Math.abs(s),br=Math.sin(t*2.3),pz=.5+.5*Math.sin(t*2.6);
  const A=agC_bruteArm(k,s),lean=A.lean;
  const up=walk*2.4-A.drop,rot=s*.05+lean+(D?.05+Math.sin(a*.5)*.03:0),bx=s*.7,cr=Math.cos(rot),sr=Math.sin(rot);
  const Wp=(x,y)=>[bx+x*cr-(y+14)*sr,-up-14+x*sr+(y+14)*cr];
  const skin=D?'#8c9a74':'#d89455',skinD=D?'#6c785a':'#b87743',skinL=D?'#a3b083':'#ecb175',sh=D?'rgba(20,40,10,.24)':'rgba(110,45,15,.24)';
  const leath=D?RAG:'#5b3a2a',iron=D?'#77706a':'#8d97a8',iron2=D?'#57504c':'#6b7486',rust='#8a4a2a';
  const bb=Math.sin(a*2-1.2)*.7+br*.35+(D?pz*1.3:0),fl=Math.sin(a*2-.8)*1.3;
  /* the loincloth's back flap, behind the legs */
  {const p0=Wp(-11,-14),p1=Wp(-1,-14);c.beginPath();c.moveTo(p0[0],p0[1]);c.lineTo(p1[0],p1[1]);c.lineTo(p1[0]-1+fl*.5,-6);c.lineTo(p0[0]-2+fl,-7);c.closePath();agC_f(c,D?RAG2:'#4f3424');agC_s(c,OUT,1.3)}
  /* the legs: short, thick, stamping; the far one first and darker */
  for(const i of[-1,1]){const ph=a+(i>0?0:Math.PI),fx=(i>0?5:-4)+Math.cos(ph)*3.6,lift=Math.max(0,-Math.sin(ph))*(D&&i<0?1.8:3.4);
    const hp=Wp(i*5.5,-13.5),q=agC_ik(hp[0],hp[1],fx,-lift-2.8,7.6,7.2,1),kx=q[0],ky=q[1],ax=q[2],ay=q[3],col=i>0?skin:skinD;
    agC_limb(c,kx,ky,3.8,ax,ay,3,col,sh,1.5);
    c.beginPath();for(const u of[.45,.72]){const x=lerp(kx,ax,u),y=lerp(ky,ay,u);c.moveTo(x-3.2,y-.4);c.lineTo(x+3.2,y+.4)}agC_s(c,OUT,2.6);agC_s(c,D?RAG:'#6b4a36',1.3);
    if(D&&i>0){agC_ln(c,lerp(kx,ax,.2)+1,lerp(ky,ay,.2),lerp(kx,ax,.4)+1.4,lerp(ky,ay,.4),OUT,2.8);agC_ln(c,lerp(kx,ax,.2)+1,lerp(ky,ay,.2),lerp(kx,ax,.4)+1.4,lerp(ky,ay,.4),BONE,1.5);agC_e(c,lerp(kx,ax,.15)+1.6,lerp(ky,ay,.15),1.2,.9,MEAT2)}
    c.save();c.translate(ax,ay);c.rotate(lift*.08);
    agC_shape(c,()=>{c.beginPath();c.moveTo(-3.8,-1.4);c.lineTo(3.2,-2.2);c.quadraticCurveTo(7.2,-1.6,7.2,1.6);c.quadraticCurveTo(7.2,2.9,5.6,2.9);c.lineTo(-3.4,2.9);c.quadraticCurveTo(-5.2,1,-3.8,-1.4);c.closePath()},
      D?RAG:col,()=>{agC_ln(c,-3,2.2,6,2.2,'rgba(40,15,5,.35)',1.6);if(D){c.beginPath();c.moveTo(-2,-1.2);c.lineTo(0,2.8);c.moveTo(1.4,-1.6);c.lineTo(3,2.8);agC_s(c,RAG2,.9)}},1.4);
    if(D){agC_dots(c,[[5,1.6],[6.6,1.6]],.85,BONE,.7)}else if(agC_hi){c.beginPath();c.moveTo(4.2,.8);c.lineTo(4.2,2.8);c.moveTo(5.8,.4);c.lineTo(5.8,2.8);agC_s(c,'rgba(60,20,5,.6)',.8);agC_dots(c,[[5.2,1.7],[6.8,1.7]],.55,'#f3e3c4')}
    c.restore();
    agC_limb(c,hp[0],hp[1],4.8,kx,ky,3.9,col,sh,1.5,i>0?(D?'rgba(225,240,195,.3)':'rgba(255,225,180,.45)'):null)}
  /* ----- the body: pivots on the pelvis ----- */
  c.save();c.translate(bx,-up);c.translate(0,-14);c.rotate(rot);c.translate(0,14);
  const torso=D?()=>{c.beginPath();c.moveTo(-12,-14);c.quadraticCurveTo(-19,-23,-16.5,-32);c.quadraticCurveTo(-13.5,-44,-2,-44);c.quadraticCurveTo(8,-44,12.5,-37.5);c.quadraticCurveTo(16,-34,16,-29);c.quadraticCurveTo(15,-18,12,-13.5);c.closePath()}
    :()=>{c.beginPath();c.moveTo(-12,-14);c.quadraticCurveTo(-18.5,-23,-16,-32);c.quadraticCurveTo(-13,-43.5,-2,-43.5);c.quadraticCurveTo(8,-43.5,12.5,-36.5);c.quadraticCurveTo(15.5,-32,15.5,-28);c.quadraticCurveTo(19.5+bb,-21,13,-14);c.closePath()};
  agC_shapeC(c,torso,skin,()=>{
    if(!D){ell(c,8.6,-22,7.6+bb*.3,7.4);agC_f(c,skinL)}
    ell(c,15,-16,14,16);agC_f(c,sh);
    c.beginPath();c.moveTo(-15.6,-26);c.quadraticCurveTo(-13.4,-40,-3,-42.2);agC_s(c,D?'rgba(220,235,190,.35)':'rgba(255,230,190,.55)',2.4);
    if(!D){c.beginPath();c.moveTo(2.6,-32);c.quadraticCurveTo(8.6,-28.6,14.6,-31.4);agC_s(c,'rgba(110,45,15,.42)',1.1);
      c.beginPath();c.moveTo(3.2,-16.2);c.quadraticCurveTo(9,-13.2,15,-17);agC_s(c,'rgba(110,45,15,.4)',1.1);c.beginPath();c.arc(10.6,-20.4,1,Math.PI*.1,Math.PI*.9);agC_s(c,'rgba(90,35,10,.6)',.9);
      /* war paint: three red stripes on the hump */
      c.beginPath();for(let i=0;i<3;i++){c.moveTo(-13.6+i*2.6,-35.6+i*.2);c.lineTo(-11.6+i*2.6,-30+i*.4)}agC_s(c,'rgba(170,40,30,.75)',1.2)}
    else{c.beginPath();for(const v of[[-12,-30,-8,-25,-9,-21],[-6,-38,-3,-33,-5,-29],[2,-26,-1,-22,0,-18]]){c.moveTo(v[0],v[1]);c.quadraticCurveTo(v[2],v[3],v[4],v[5])}agC_s(c,'rgba(50,60,40,.6)',.8)}},1.8);
  /* the belt: leather with an iron plate (rope and a rag on the dead, under the belly) */
  if(D){agC_shape(c,()=>{c.beginPath();c.moveTo(-13.4,-19.4);c.quadraticCurveTo(-3,-17,7,-18.4);c.lineTo(7,-13);c.quadraticCurveTo(-3,-12,-12.6,-13.4);c.closePath()},'#5a4a3a',()=>{c.beginPath();for(let x=-12;x<7;x+=2.6){c.moveTo(x,-18.6);c.lineTo(x+1.6,-13)}agC_s(c,'rgba(30,20,15,.5)',.9)},1.4)}
  else{agC_shape(c,()=>{c.beginPath();c.moveTo(-13.2,-19.6);c.quadraticCurveTo(1,-16.6,15.8,-20.2);c.lineTo(14.6,-13.6);c.quadraticCurveTo(1,-10.8,-12.6,-13.4);c.closePath()},leath,()=>{c.beginPath();c.moveTo(-13,-18.4);c.quadraticCurveTo(1,-15.6,15.6,-19);agC_s(c,'rgba(255,255,255,.14)',1)},1.5);
    agC_dots(c,[[-10,-16.4],[-5.5,-16.3],[-1,-16.2]],.9,'#c5ccd8',.7);
    agC_shape(c,()=>rr(c,4.4,-20.2,7.6,7.8,1.8),iron,()=>{rr(c,5.8,-18.8,4.8,5,1);agC_s(c,'rgba(30,30,60,.35)',1);agC_ln(c,5.6,-19.2,10.6,-19.2,'rgba(255,255,255,.55)',.9)},1.3);
    if(agC_hi)agC_dots(c,[[5.6,-19],[10.8,-19],[5.6,-13.6],[10.8,-13.6]],.55,'#2b2130');
    /* the front flap of the loincloth */
    agC_shape(c,()=>{c.beginPath();c.moveTo(2.6,-13.4);c.lineTo(12.6,-14.4);c.lineTo(11.6+fl,-5.2);c.lineTo(9.6+fl,-6.8);c.lineTo(8+fl,-4.6);c.lineTo(5.8+fl,-6.6);c.lineTo(3.8+fl*.8,-5);c.closePath()},'#7a5236',
      ()=>{c.beginPath();c.moveTo(3.4+fl*.3,-10.8);c.lineTo(12+fl*.4,-11.4);c.moveTo(3.6+fl*.6,-8.2);c.lineTo(11.8+fl*.7,-8.8);agC_s(c,'#5b3a2a',1.2);c.beginPath();c.moveTo(12.6,-14.4);c.lineTo(11.6+fl,-5.2);c.lineTo(9.6+fl,-6.8);c.lineTo(10,-14.2);c.closePath();agC_f(c,'rgba(40,15,5,.3)')},1.3)}
  /* the bloated belly, split down the middle and stitched shut, glowing inside */
  if(D){const bx2=10.4,by2=-22,rx=9.6+bb*.4,ry=10+bb*.25,op=1.5+pz*1.2;
    agC_shape(c,()=>ell(c,bx2,by2,rx,ry),'#a3b083',()=>{ell(c,bx2+rx*.28,by2+ry*.28,rx*.68,ry*.68);agC_f(c,'rgba(20,40,10,.3)');c.beginPath();c.arc(bx2-1,by2-1,rx*.75,Math.PI*1.05,Math.PI*1.45);agC_s(c,'rgba(230,240,200,.45)',1.6);
      c.beginPath();for(const v of[[bx2-2,by2-6,bx2-6,by2-3,bx2-7,by2+3],[bx2+2,by2+4,bx2+6,by2+6,bx2+7,by2+2],[bx2-1,by2+5,bx2-3.5,by2+7,bx2-5,by2+7.5]]){c.moveTo(v[0],v[1]);c.quadraticCurveTo(v[2],v[3],v[4],v[5])}agC_s(c,'rgba(60,40,70,.55)',.8)},1.7);
    const lens=()=>{c.beginPath();c.moveTo(bx2+.3,by2-8.6);c.quadraticCurveTo(bx2+op*2.3,by2,bx2-.1,by2+8.4);c.quadraticCurveTo(bx2-op*2.3,by2,bx2+.3,by2-8.6);c.closePath()};
    agC_shape(c,lens,'#1e1410',()=>{ell(c,bx2,by2,op*.95,7);agC_f(c,`rgba(200,236,90,${.7+pz*.25})`);ell(c,bx2,by2,op*.5,4.6);agC_f(c,'rgba(250,255,200,.6)');
      c.beginPath();c.arc(bx2-.6,by2-3,1.4,0,Math.PI);c.arc(bx2+.6,by2+1.6,1.3,Math.PI,TAU);agC_s(c,'#c2545a',1)},1.2);
    glow(c,bx2,by2,8.5,'180,255,80',.25+.25*pz);
    c.beginPath();const holes=[];for(let i=0;i<5;i++){const y=by2-6.6+i*3.3,w=2.8;c.moveTo(bx2-w,y-1);c.lineTo(bx2+w,y+1);if(i!==2){c.moveTo(bx2-w,y+1);c.lineTo(bx2+w,y-1)}holes.push([bx2-w,y-1],[bx2+w,y+1])}agC_s(c,'#1b1418',1.1);if(agC_hi)agC_dots(c,holes,.45,'#1b1418');
    for(let i=0;i<3;i++){const u=(t*.55+i/3)%1;ell(c,bx2+Math.sin(t*2+i*2.1)*2*u,by2-9-u*16,1+u*2.2,1+u*2.2);agC_f(c,`rgba(170,220,90,${.45*(1-u)})`)}}
  /* the far arm hanging at the side, swinging against the step: a heavy forearm, a bracer, a fist */
  {const S2=[-12.4,-34.6],ua=1.72+s*.28+lean*2.4,E2=[S2[0]+Math.cos(ua)*7.6,S2[1]+Math.sin(ua)*7.6],fa=ua-.32-(k>0?.25:0),H2=[E2[0]+Math.cos(fa)*7.4,E2[1]+Math.sin(fa)*7.4];
    agC_limb(c,S2[0],S2[1],4.8,E2[0],E2[1],3.9,skin,sh,1.5,D?'rgba(225,240,195,.3)':'rgba(255,225,180,.45)');
    agC_limb(c,E2[0],E2[1],3.8,H2[0],H2[1],4.4,skin,sh,1.5);
    const b0=[lerp(E2[0],H2[0],.42),lerp(E2[1],H2[1],.42)],b1=[lerp(E2[0],H2[0],.84),lerp(E2[1],H2[1],.84)];
    if(D){agC_e(c,E2[0]+.4,E2[1]+.4,2.6,1.8,MEAT,1);poly(c,[E2[0]-1,E2[1]-.6,E2[0]-3.8,E2[1]+1.2,E2[0]-.8,E2[1]+1.4]);fs(c,BONE,OUT,.9);agC_limb(c,b0[0],b0[1],4.2,b1[0],b1[1],4.4,RAG,'rgba(0,0,0,.25)',1.2)}
    else{agC_limb(c,b0[0],b0[1],4.2,b1[0],b1[1],4.5,'#6b4a36','rgba(30,10,0,.3)',1.3);if(agC_hi)agC_dots(c,[[lerp(b0[0],b1[0],.3)-1.2,lerp(b0[1],b1[1],.3)],[lerp(b0[0],b1[0],.7)-1.2,lerp(b0[1],b1[1],.7)]],.75,'#c5ccd8',.6)}
    agC_oval(c,H2[0],H2[1]+.4,3.9,3.7,skin,sh,1.4);
    if(agC_hi){c.beginPath();c.moveTo(H2[0]+.4,H2[1]+2.2);c.lineTo(H2[0]+3.2,H2[1]+1.4);c.moveTo(H2[0]+.6,H2[1]+.2);c.lineTo(H2[0]+3.6,H2[1]-.6);agC_s(c,D?'#2b2130':'rgba(90,35,10,.7)',.8)}}
  /* a strap across the chest, and the iron pauldron with two spikes (rusted, one snapped, on the dead) */
  {c.beginPath();c.moveTo(-6,-38);c.quadraticCurveTo(4,-30,D?6:14,D?-28:-21);agC_s(c,OUT,4);agC_s(c,D?RAG2:'#4a3024',2.2);if(!D){c.beginPath();c.arc(5,-31.5,1.6,0,TAU);agC_s(c,OUT,2.2);agC_s(c,'#c5ccd8',1)}
    c.save();c.translate(-11.4,-37.4);c.rotate(-.22);
    agC_e(c,0,4.4,6.6,3.2,iron2,1.3);agC_e(c,0,2,7.4,3.8,iron,1.4);
    agC_shape(c,()=>{c.beginPath();c.ellipse(0,.6,7.6,6.6,0,Math.PI,TAU);c.closePath()},iron,()=>{c.beginPath();c.ellipse(2.4,.6,5.2,5.6,0,Math.PI,TAU);c.closePath();agC_f(c,'rgba(20,20,50,.25)');c.beginPath();c.arc(-.6,.6,5.4,Math.PI*1.12,Math.PI*1.5);agC_s(c,'rgba(255,255,255,.6)',1.3);
      if(D){agC_e(c,2.6,-2.4,2,1.4,rust);agC_e(c,-3.4,-.8,1.4,1,rust)}},1.5);
    if(agC_hi)agC_dots(c,[[-5,.45],[-1.6,.28],[1.8,.29],[5.2,.46]],.6,D?'#3a3036':'#e4e8ef',.5);
    if(D){poly(c,[-4.4,-4.4,-5.6,-9,-1.6,-5.6]);fs(c,iron,OUT,1.1);poly(c,[1.6,-5.8,2.8,-8,4,-7.4,4.2,-5.4]);fs(c,iron2,OUT,1)}
    else{poly(c,[-4.6,-4.2,-6.8,-10.6,-1.4,-5.8]);fs(c,'#d9dde5',OUT,1.2);poly(c,[1,-6,2.4,-12,4.8,-5.2]);fs(c,'#d9dde5',OUT,1.2);agC_ln(c,-5.2,-6,-5.8,-8.8,'rgba(255,255,255,.7)',.7)}
    c.restore()}
  /* pustules on the dead */
  if(D){for(const q of[[-9.4,-27.6,2.1,1],[-14.4,-20.4,1.5,0],[-4.2,-23.6,1.3,0],[0,-40,1.6,1],[15.8,-27,1.4,0],[4.4,-14.6,1.3,0]]){
    if(q[3])glow(c,q[0],q[1],q[2]*2.3,'190,255,90',.2+.22*pz);agC_e(c,q[0],q[1],q[2],q[2],'#c9d86a',.9);if(agC_hi)agC_e(c,q[0]+q[2]*.2,q[1]+q[2]*.2,q[2]*.5,q[2]*.5,'#9aac3e');agC_e(c,q[0]-q[2]*.35,q[1]-q[2]*.35,q[2]*.3,q[2]*.3,'rgba(255,255,225,.85)')}}
  /* the swing's smear, then the club and the arm that holds it */
  if(k>.4&&k<.55){const uc=Math.pow(Math.min(1,(k-.36)/.14),3),et=Math.max(0,uc-.6),fade=k>.5?1-(k-.5)/.05:1,o=[],n=[];
    for(let j=0;j<9;j++){const ee=lerp(uc,et,j/8),B=agC_bruteArm(.36+.14*Math.cbrt(ee),0);o.push([B.H[0]+Math.cos(B.cl)*(agC_CLUB+3.5),B.H[1]+Math.sin(B.cl)*(agC_CLUB+3.5)]);n.push([B.H[0]+Math.cos(B.cl)*(agC_CLUB-9),B.H[1]+Math.sin(B.cl)*(agC_CLUB-9)])}
    c.beginPath();c.moveTo(o[0][0],o[0][1]);for(const q of o)c.lineTo(q[0],q[1]);for(let j=n.length-1;j>=0;j--)c.lineTo(n[j][0],n[j][1]);c.closePath();agC_f(c,D?`rgba(205,255,180,${.16*fade})`:`rgba(255,255,235,${.45*fade})`);
    c.beginPath();c.moveTo(o[0][0],o[0][1]);for(const q of o)c.lineTo(q[0],q[1]);agC_s(c,D?`rgba(220,255,200,${.5*fade})`:`rgba(255,255,255,${.75*fade})`,1.3)}
  {const H=A.H,E=A.E,S=A.S,g=A.cl+rot;c.save();c.translate(H[0],H[1]);c.rotate(A.cl);agC_club(c,D,[Math.sin(g),Math.cos(g)],t);c.restore();
    agC_limb(c,S[0],S[1],4.7,E[0],E[1],3.8,skin,sh,1.5,D?'rgba(225,240,195,.35)':'rgba(255,225,180,.5)');
    agC_limb(c,E[0],E[1],3.7,H[0],H[1],4.1,skin,sh,1.5);
    const b0=[lerp(E[0],H[0],.4),lerp(E[1],H[1],.4)],b1=[lerp(E[0],H[0],.82),lerp(E[1],H[1],.82)];
    if(D){agC_e(c,lerp(S[0],E[0],.5),lerp(S[1],E[1],.5),1.8,1.4,'#c9d86a',.8);agC_limb(c,b0[0],b0[1],3.9,b1[0],b1[1],4.1,RAG,'rgba(0,0,0,.25)',1.2)}
    else{agC_limb(c,b0[0],b0[1],3.9,b1[0],b1[1],4.2,'#6b4a36','rgba(30,10,0,.3)',1.3);if(agC_hi)agC_dots(c,[[lerp(b0[0],b1[0],.25),lerp(b0[1],b1[1],.25)],[lerp(b0[0],b1[0],.75),lerp(b0[1],b1[1],.75)]],.75,'#c5ccd8',.6)}
    agC_oval(c,H[0],H[1],3.7,3.5,skin,sh,1.4);
    if(agC_hi){c.save();c.translate(H[0],H[1]);c.rotate(A.cl);c.beginPath();c.moveTo(-1.2,-2.8);c.lineTo(-1.2,2.8);c.moveTo(1.2,-3);c.lineTo(1.2,3);agC_s(c,D?'#2b2130':'rgba(90,35,10,.7)',.8);c.restore()}}
  /* the head last: hunched forward, nodding with the stamp */
  {c.save();c.translate(8.8,-38.8+Math.sin(a*2-.6)*.4);c.rotate(lean*.6+Math.sin(a*2)*.03);agC_bruteHead(c,t,s,lean,D,pz);c.restore()}
  c.restore();
  /* the blow lands: dust, a ring, chips, a crack */
  if(k>.47&&k<.86){const L=agC_CLUB-2,tip=Wp(A.H[0]+Math.cos(A.cl)*L,A.H[1]+Math.sin(A.cl)*L);agC_dust(c,tip[0],(k-.47)/.39,D)}
  /* flies round the dead */
  if(D){for(let i=0;i<3;i++){const fx=4+Math.cos(t*6.3+i*2.1)*12+Math.sin(t*2.1+i)*3,fy=-30+Math.sin(t*8.7+i*1.7)*8,w=Math.sin(t*60+i)*1.3;
    c.beginPath();c.moveTo(fx-1.6,fy-1-w);c.lineTo(fx,fy);c.lineTo(fx+1.6,fy-1+w);agC_s(c,'rgba(230,235,255,.6)',.7);agC_e(c,fx,fy,.9,.8,'#14100f')}}}
NEW_ART.brute=function(c,a,k,t,e,D){c.save();agC_hi=agC_lod(c);try{agC_brute(c,a||0,k||0,t||0,!!D)}finally{c.restore()}};

/* ================= the Shieldbearer and the Coffin-bearer ================= */
/* the weapon hand and its angle: hand x, hand y, angle, body lean, push of the shield. The living thrust the spear over the shield; the dead reap with a scythe over the coffin */
const agC_SK=[[0,[-8.6,-16.4,-1.68,0,0]],[.3,[-9.6,-26.6,-.16,-.08,-.5],'o'],[.5,[5.6,-26,-.07,.1,1.8],'i'],[.7,[5,-26,-.07,.09,1.5]],[1,[-8.6,-16.4,-1.68,0,0]]];
const agC_ZK=[[0,[-8.6,-17,-1.66,0,0]],[.32,[-9.4,-25,-2.3,-.1,-.4],'o'],[.5,[3,-25,-.2,.12,1.6],'i'],[.7,[2.6,-25,-.14,.1,1.3]],[1,[-8.6,-17,-1.66,0,0]]];
/* the spear along +x from the hand (butt behind, a leaf blade and a red tassel); dn = world down in this frame */
function agC_spear(c,dn,t,k){const L=25;agC_ln(c,-9,0,L,0,OUT,3.4);agC_ln(c,-9,0,L,0,'#a3814e',1.8);agC_ln(c,-7,-.5,L-2,-.5,'rgba(255,240,200,.35)',.7);
  agC_e(c,-9.4,0,1.5,1.3,'#6b7486',1);rr(c,L-1,-1.6,2.6,3.2,.8);agC_f(c,'#4d566b');agC_s(c,OUT,1);
  agC_shape(c,()=>{c.beginPath();c.moveTo(L+1.4,0);c.quadraticCurveTo(L+3.6,-3,L+9.6,0);c.quadraticCurveTo(L+3.6,3,L+1.4,0);c.closePath()},'#dfe5ee',()=>{agC_ln(c,L+2,0,L+9,0,'rgba(80,90,120,.6)',.8);c.beginPath();c.moveTo(L+2.4,-.8);c.quadraticCurveTo(L+4.6,-2.4,L+8,-.6);agC_s(c,'rgba(255,255,255,.9)',.8)},1.2);
  const fl=k>.35&&k<.75?-1:0;for(let i=0;i<3;i++){const sw=Math.sin(t*5+i*1.3)*.9,ex=L-1+dn[0]*(4.5-i*.6)+fl*(4+i)+sw*dn[1],ey=1.2+dn[1]*(4.5-i*.6)+fl*.4-sw*dn[0];
    c.beginPath();c.moveTo(L-.4,1);c.quadraticCurveTo(L-.6+dn[0]*2,1+dn[1]*2,ex,ey);agC_s(c,OUT,2.1);agC_s(c,i===1?'#e0574a':'#b7362c',1.1)}}
/* the scythe along +x from the hand: a crooked snath with a peg, a rusty notched blade at the end hooking toward -y... (turned so it hooks forward) */
function agC_scythe(c){const L=30;c.beginPath();c.moveTo(-8,0);c.lineTo(5,.6);c.lineTo(17,-.4);c.lineTo(L,.4);agC_s(c,OUT,3.4);agC_s(c,'#5b4636',1.8);
  c.save();c.translate(6,.5);agC_ln(c,0,0,0,4.6,OUT,2.8);agC_ln(c,0,0,0,4.6,'#6b5446',1.4);c.restore();
  c.beginPath();c.moveTo(-2,-1.6);c.lineTo(-1,1.6);c.moveTo(0,-1.6);c.lineTo(1,1.6);agC_s(c,BONE2,.9);
  c.save();c.translate(L,.4);c.rotate(Math.PI/2);rr(c,-1.6,-1.2,3.2,3,.8);agC_f(c,'#4a4044');agC_s(c,OUT,.9);
  agC_shape(c,()=>{c.beginPath();c.moveTo(0,-1.4);c.quadraticCurveTo(8,-3.8,15,3.4);c.quadraticCurveTo(8,.4,0,2.2);c.closePath()},'#8a8f96',()=>{agC_e(c,6,-1,2,1.1,'#8a5a3a');agC_e(c,11,1,1.3,.8,'#7a4a2a');
    c.beginPath();c.moveTo(1,1.6);c.quadraticCurveTo(8,.2,14.2,3);agC_s(c,'#d8d2c4',1);if(agC_hi){c.beginPath();c.moveTo(5,1.4);c.lineTo(6,.4);c.lineTo(6.6,1.3);c.moveTo(9.6,1.6);c.lineTo(10.6,.8);c.lineTo(11,1.9);agC_f(c,'#2b2130')}},1.2);
  c.restore()}

function agC_shield(c,a,k,t,D){
  const s=Math.sin(a),walk=Math.abs(s),pz=.5+.5*Math.sin(t*2.4);
  const p=agC_kf(k,D?agC_ZK:agC_SK);if(k<=0){p[1]+=s*.4;p[2]+=s*.03}
  const lean=p[3],push=p[4],up=walk*1.3,rot=s*.025+lean+(D?.06+Math.sin(a*.5)*.03:0),cr=Math.cos(rot),sr=Math.sin(rot);
  const Wp=(x,y)=>[x*cr-(y+11)*sr,-up-11+x*sr+(y+11)*cr];
  const steel=D?'#6e6a66':'#9aa4b5',steel2=D?'#4f4b4a':'#6d7687',steelL=D?'#8a8580':'#c9d0db',gold=D?'#7a6a4a':'#f2d16b',skin=D?'#899670':'#84c043',skinD=D?ROT2:'#5f8f2f',rust='#8a4a2a';
  const sw=Math.sin(a*2-.9)*1.1,wv=Math.sin(t*4.2+a*.5);
  const behind=k<.12||k>.9;
  /* the weapon: hand position and angle in the body frame */
  const H=[p[0],p[1]],g=p[2],Sh=[-5.2,-23.6];
  const weapon=()=>{const wg=g+rot;c.save();c.translate(H[0],H[1]);c.rotate(g);if(D)agC_scythe(c);else agC_spear(c,[Math.sin(wg),Math.cos(wg)],t,k);c.restore()};
  /* a scythe or a spear held at the side goes behind the body */
  if(behind){c.save();c.translate(0,-up);c.translate(0,-11);c.rotate(rot);c.translate(0,11);weapon();c.restore()}
  /* the legs: the far one first; plate (rusted and rotten on the dead, the far leg dragging) */
  for(const i of[-1,1]){const ph=a+(i>0?0:Math.PI),fx=(i>0?3.2:-2.6)+Math.cos(ph)*2.6,lift=Math.max(0,-Math.sin(ph))*(D&&i<0?.6:2.2);
    const hp=Wp(i*3,-11.5),q=agC_ik(hp[0],hp[1],fx,-lift-2.2,5.6,5.4,1),kx=q[0],ky=q[1],ax=q[2],ay=q[3];
    const col=D?(i>0?ROT:ROT2):(i>0?steel:steel2);
    agC_limb(c,kx,ky,2.3,ax,ay,2,col,D?'rgba(20,40,10,.3)':'rgba(30,30,70,.3)',1.4);
    if(D&&i<0){agC_ln(c,lerp(kx,ax,.25)+.6,lerp(ky,ay,.25),lerp(kx,ax,.8)+.6,lerp(ky,ay,.8),BONE,1.1)}
    if(D&&i>0){agC_limb(c,lerp(kx,ax,.3),lerp(ky,ay,.3),2.5,lerp(kx,ax,.85),lerp(ky,ay,.85),2.3,'#6b5c50','rgba(0,0,0,.3)',1.1);agC_e(c,lerp(kx,ax,.5)+.6,lerp(ky,ay,.5),.9,.7,rust)}
    c.save();c.translate(ax,ay);c.rotate(lift*.1+(D&&i<0?.25:0));
    if(D)agC_shape(c,()=>{c.beginPath();c.moveTo(-2.4,-1.4);c.lineTo(2.4,-1.6);c.quadraticCurveTo(5.4,-.6,5.4,1.6);c.lineTo(-2.6,2);c.closePath()},i>0?RAG:RAG2,()=>{agC_ln(c,0,-1.4,1,2,'rgba(0,0,0,.35)',.8)},1.2);
    else{agC_shape(c,()=>{c.beginPath();c.moveTo(-2.4,-1.6);c.lineTo(2.2,-1.8);c.quadraticCurveTo(5.6,-1,7,1.6);c.lineTo(-2.6,2);c.closePath()},i>0?steel:steel2,()=>{agC_ln(c,-2.6,1.6,7,1.6,'rgba(30,30,70,.35)',1.2);if(agC_hi){c.beginPath();c.moveTo(.6,-1.6);c.lineTo(.8,1.8);c.moveTo(2.8,-1.4);c.lineTo(3,1.8);agC_s(c,'rgba(30,30,70,.4)',.8)}},1.2)}
    if(D&&i<0){agC_e(c,4.6,1.2,.7,.6,BONE)}
    c.restore();
    agC_limb(c,hp[0],hp[1],2.9,kx,ky,2.4,D?(i>0?RAG:RAG2):col,D?'rgba(0,0,0,.25)':'rgba(30,30,70,.3)',1.4);
    if(!D){agC_e(c,kx+.6,ky,2.2,2,i>0?steelL:steel,1.1);if(agC_hi)agC_e(c,kx+1,ky-.4,.6,.6,'#fff')}}
  /* ----- the body, pivoting on the hips ----- */
  c.save();c.translate(0,-up);c.translate(0,-11);c.rotate(rot);c.translate(0,11);
  /* the skirt of the tabard (rags on the dead), swaying */
  agC_shape(c,()=>{c.beginPath();c.moveTo(-6.4,-14);c.lineTo(6.8,-14);c.lineTo(7.4+sw,-6.4);
    if(D){c.lineTo(5.6+sw,-8);c.lineTo(4+sw,-5.4);c.lineTo(1.6+sw,-7.8);c.lineTo(-.6+sw,-5.2);c.lineTo(-3+sw,-7.6);c.lineTo(-5+sw,-5.8)}else{c.quadraticCurveTo(.4+sw,-5.2,-6.4+sw,-6.6)}c.lineTo(-7.2+sw*.6,-6.8);c.closePath()},
    D?RAG2:'#2f5fa8',()=>{c.beginPath();c.moveTo(3.4,-14);c.lineTo(6.8,-14);c.lineTo(7.4+sw,-6.4);if(D){c.lineTo(5.6+sw,-8);c.lineTo(4+sw,-5.4)}else c.quadraticCurveTo(5.6+sw,-5.5,4+sw,-5.5);c.closePath();agC_f(c,'rgba(0,0,30,.3)');if(!D){c.beginPath();c.moveTo(-6.6+sw,-7.6);c.quadraticCurveTo(.4+sw,-6.2,7.2+sw,-7.4);agC_s(c,gold,1.3)}},1.3);
  /* the fauld and tassets (plates over the hips) */
  for(const q of[[-6.4,-.2],[1.2,.15]]){c.save();c.translate(q[0]+2.6,-13.2);c.rotate(q[1]+sw*.03);agC_shape(c,()=>rr(c,-2.8,0,5.6,5,1.6),steel,()=>{agC_ln(c,-2.4,2.4,2.4,2.4,'rgba(30,30,70,.35)',.9);rr(c,.6,.2,2,4.6,1);agC_f(c,'rgba(30,30,70,.25)')},1.2);
    if(D)agC_e(c,1,3,1,.8,rust);else if(agC_hi)agC_e(c,0,1.2,.6,.6,gold);c.restore()}
  /* the breastplate, round over a goblin's belly; a belt; a gold rim at the neck (rusted through to the ribs on the dead) */
  const chest=()=>{c.beginPath();c.moveTo(-6.6,-15);c.quadraticCurveTo(-8.8,-21,-6,-26.4);c.quadraticCurveTo(0,-28.6,5.8,-26.2);c.quadraticCurveTo(9.6,-21,7.2,-15);c.closePath()};
  agC_shape(c,chest,steel,()=>{c.beginPath();c.moveTo(5.8,-26.2);c.quadraticCurveTo(9.6,-21,7.2,-15);c.lineTo(2.6,-15);c.quadraticCurveTo(5.4,-21,2.4,-27.3);c.closePath();agC_f(c,D?'rgba(0,0,0,.3)':'rgba(30,30,80,.3)');c.beginPath();c.moveTo(-5.2,-17);c.quadraticCurveTo(-6.4,-22,-3.6,-25.6);agC_s(c,D?'rgba(255,255,255,.18)':'rgba(255,255,255,.7)',1.5);
    agC_ln(c,1,-27,1.8,-15.4,D?'rgba(0,0,0,.3)':'rgba(30,30,80,.32)',1);
    if(D){agC_e(c,4,-24,2.2,1.6,rust);agC_e(c,-3.6,-18.6,1.8,1.2,rust);agC_shape(c,()=>ell(c,2.6,-19.6,3,2.6),'#1b0b0e',()=>{c.beginPath();c.moveTo(.4,-20.8);c.lineTo(4.8,-20.5);c.moveTo(.3,-18.6);c.lineTo(4.9,-18.3);agC_s(c,BONE,.9)},.9)}
    else{c.beginPath();c.moveTo(-5.8,-26.2);c.quadraticCurveTo(0,-28.2,5.6,-26);agC_s(c,gold,1.6)}},1.5);
  agC_shape(c,()=>rr(c,-7.2,-16.6,14.8,2.6,1),D?'#3a2c22':'#4a3024',null,1.1);
  if(D)agC_e(c,2.6,-15.3,1.1,1,BONE2,.7);else agC_shape(c,()=>rr(c,1.4,-17,3,3.4,.6),gold,null,.9);
  /* the far arm: a gauntlet on the shield's grip (on the coffin's edge) */
  /* the pauldron */
  {c.save();c.translate(-5.4,-24.4);c.rotate(-.18);agC_e(c,0,2.6,5,2.6,steel2,1.2);agC_e(c,0,1,5.6,3.2,steel,1.2);
    agC_shape(c,()=>{c.beginPath();c.ellipse(0,.2,5.6,4.6,0,Math.PI,TAU);c.closePath()},steel,()=>{c.beginPath();c.ellipse(1.8,.2,3.8,3.9,0,Math.PI,TAU);c.closePath();agC_f(c,'rgba(30,30,80,.28)');c.beginPath();c.arc(-.4,.2,3.8,Math.PI*1.12,Math.PI*1.5);agC_s(c,'rgba(255,255,255,.6)',1.1);if(D)agC_e(c,1.6,-1.8,1.6,1.1,rust)},1.3);
    if(!D){c.beginPath();c.ellipse(0,.4,5.6,1.4,0,0,Math.PI);agC_s(c,gold,1.1)}if(agC_hi)agC_e(c,-2.6,-.6,.55,.55,D?'#3a3036':'#fff');c.restore()}
  /* the head: a helmet with a red plume, goblin ears through it, a face under the brim (rusted, ragged and rotten on the dead) */
  {c.save();c.translate(2.2,-31.2+Math.sin(a*2-.5)*.3);c.rotate(lean*.5);
    const pl=Math.sin(t*4.2+a*.5)*1.2-s*.9-lean*10,pv=Math.cos(t*3.3)*.6;
    /* the plume behind (a few ragged strands on the dead) */
    if(D){c.beginPath();for(let i=0;i<4;i++){c.moveTo(-1+i*.6,-8.4);c.quadraticCurveTo(-5+pl*.4,-11+i,-9+pl*.7-i*.5,-5+i*1.8+pv)}agC_s(c,OUT,2.4);agC_s(c,'#5a1c1c',1.2)}
    else{agC_shapeC(c,()=>{c.beginPath();c.moveTo(1,-9);c.quadraticCurveTo(-3,-15.6+pv,-10+pl,-12+pv);c.quadraticCurveTo(-15+pl*1.2,-8.4+pv,-13.6+pl*1.3,-1.4+pv*1.4);c.quadraticCurveTo(-11+pl,-6+pv,-6,-6.4);c.quadraticCurveTo(-2,-6.8,1,-9);c.closePath()},
      '#c8443a',()=>{c.beginPath();c.moveTo(-1,-8.6);c.quadraticCurveTo(-8+pl*.5,-11+pv,-11.4+pl*1.1,-4+pv);c.moveTo(-3,-7.6);c.quadraticCurveTo(-8+pl*.6,-8.6+pv,-12+pl*1.2,-2.4+pv);agC_s(c,'#8e2a24',.9);
        c.beginPath();c.moveTo(.4,-10.2);c.quadraticCurveTo(-4,-14,-9+pl*.8,-12.2+pv);agC_s(c,'rgba(255,170,140,.75)',1.1);ell(c,-11+pl,-4,5,6);agC_f(c,'rgba(80,10,10,.25)')},1.3)}
    /* the far ear, behind */
    poly(c,[3.6,-2.6,10.6,-7.6,7,-.6]);fs(c,skinD,OUT,1.2);
    /* the face */
    agC_shape(c,()=>{c.beginPath();c.moveTo(-3.6,-1);c.quadraticCurveTo(-4.4,4.8,1.4,5.2);c.quadraticCurveTo(6.6,5.2,7.6,1.4);c.lineTo(6.4,-1.6);c.closePath()},skin,()=>{ell(c,3.4,3.8,2.6,1.1);agC_f(c,D?'rgba(20,40,10,.35)':'rgba(30,60,10,.3)')},1.3);
    if(D){agC_e(c,3.4,.2,2.1,1.9,'#1b0b0e');zeye(c,3.6,.2,1);c.beginPath();c.moveTo(1.6,3);c.lineTo(7,2.4);c.lineTo(6.4,4.6);c.lineTo(2,4.8);c.closePath();agC_f(c,'#3a0709');agC_s(c,OUT,.8);
      c.fillStyle=agC_c(BONE);for(const x of[2.6,4.2,5.6]){poly(c,[x-.6,2.9,x,4.2,x+.6,2.8]);c.fill()}agC_e(c,7.2,.8,.9,.7,'#1b0b0e')}
    else{agC_e(c,3.4,.3,2,2.1,'#ffe14d',.8);agC_e(c,4,.4,.85,1.15,'#1b1020');poly(c,[5.6,.6,10.6,2.8,5.8,3.4]);fs(c,skin,OUT,1);
      c.beginPath();c.moveTo(1.6,3.6);c.quadraticCurveTo(4,4.4,6,3.6);agC_s(c,OUT,.9);poly(c,[3.4,3.9,4,5.2,4.6,3.9]);agC_f(c,'#fff')}
    /* the helmet: a dome with a neck guard, a gold brow band, a nasal bar, a crest for the plume */
    agC_shape(c,()=>{c.beginPath();c.moveTo(6.6,-1.4);c.quadraticCurveTo(7,-8.8,0,-9);c.quadraticCurveTo(-7.2,-9,-7,-1);c.lineTo(-6.8,3.6);c.quadraticCurveTo(-4.6,4.6,-2.8,3);c.lineTo(-2.6,-.6);c.closePath()},
      steel,()=>{c.beginPath();c.moveTo(6.6,-1.4);c.quadraticCurveTo(7,-8.8,0,-9);c.quadraticCurveTo(4.4,-6.8,3.4,-1.2);c.closePath();agC_f(c,D?'rgba(0,0,0,.3)':'rgba(30,30,80,.3)');c.beginPath();c.arc(-.6,-1.6,5.8,Math.PI*1.1,Math.PI*1.45);agC_s(c,D?'rgba(255,255,255,.2)':'rgba(255,255,255,.75)',1.4);
        if(D){agC_e(c,-3.6,-3.8,2,1.4,rust);agC_e(c,3,-6.6,1.4,1,rust);c.beginPath();c.moveTo(1,-9);c.lineTo(2.2,-6.4);c.lineTo(.6,-5.2);agC_s(c,'rgba(0,0,0,.45)',.8)}},1.4);
    c.beginPath();c.moveTo(-2.6,-.9);c.quadraticCurveTo(2,-1.8,6.7,-1.7);agC_s(c,OUT,2.8);agC_s(c,gold,1.4);
    agC_ln(c,5.6,-1.8,5.8,2.2,OUT,2.4);agC_ln(c,5.6,-1.8,5.8,2.2,steelL,1.1);
    if(agC_hi)agC_dots(c,[[-5.6,1.4],[-4.2,1.96]],.5,D?'#3a3036':gold);
    rr(c,-1.2,-11,2.6,3,.8);agC_f(c,D?'#57504c':gold);agC_s(c,OUT,1);
    /* the near ear, out through the helmet, bobbing with the march (torn on the dead) */
    {c.save();c.translate(-5.2,0);c.rotate(Math.sin(a*2-1)*.1+Math.sin(t*2.2)*.04);
      if(D){poly(c,[0,-1.4,-7.6,-4.2,-6,-2.4,-7.4,-.8,0,2.2]);fs(c,skin,OUT,1.2);agC_e(c,-6.2,-2.2,.8,.6,GORE)}
      else{poly(c,[0,-1.6,-9.4,-4.6,-1,2.4]);fs(c,skin,OUT,1.2);agC_ln(c,-1.4,-.6,-7,-3.4,skinD,.9)}c.restore()}
    c.restore()}
  /* the shield: a tall curved board, blue and gold with the horde's horned boss (two arrows stuck in it) / the coffin with something inside */
  {c.save();c.translate(11.2+push,-12.4);c.rotate(rot*.4-push*.015+(D?-.05:0));
    if(D){/* the coffin: a side board in shade, the lid with a cross, iron bands, the lid ajar on the right: eyes and fingers in the gap */
      const op=1+pz*1.1,lid=()=>{c.beginPath();c.moveTo(-4.6,-14.6);c.lineTo(4.4,-14.6);c.lineTo(7.6,-6.6);c.lineTo(5,13.2);c.lineTo(-5,13.2);c.lineTo(-7.6,-6.6);c.closePath()};
      poly(c,[-7.6,-6.6,-10,-6,-7.4,13.6,-5,13.2]);fs(c,'#3e2a1e',OUT,1.3);poly(c,[-4.6,-14.6,-7,-14,-10,-6,-7.6,-6.6]);fs(c,'#4e3624',OUT,1.3);
      poly(c,[4.4,-14.6,7.6,-6.6,5,13.2,5.6+op,13,8.4+op,-6.8,5.2+op*.4,-15]);fs(c,'#140a0c',OUT,1.2);
      zeye(c,8.1+op*.55,-6,.75);zeye(c,7.8+op*.55,-3.4,.75);
      agC_shapeC(c,lid,'#71503a',()=>{c.beginPath();c.moveTo(-2.4,-14);c.lineTo(-2.4,13);c.moveTo(2.2,-14);c.lineTo(2.2,13);agC_s(c,'rgba(20,10,5,.5)',.8);ell(c,7,4,5,14);agC_f(c,'rgba(0,0,0,.28)');agC_ln(c,-5.6,-6,-3.8,-13,'rgba(255,220,180,.25)',1.1);
        c.beginPath();c.moveTo(-8,-12.4);c.lineTo(8,-12.4);c.moveTo(-8,10.8);c.lineTo(8,10.8);agC_s(c,'#3a3036',2.2);c.beginPath();c.moveTo(-8,-13);c.lineTo(8,-13);c.moveTo(-8,10.2);c.lineTo(8,10.2);agC_s(c,'rgba(170,110,70,.6)',.7)},1.5);
      agC_shape(c,()=>{c.beginPath();c.moveTo(-1.3,-11);c.lineTo(1.3,-11);c.lineTo(1.3,-5.4);c.lineTo(5,-5.4);c.lineTo(5,-3);c.lineTo(1.3,-3);c.lineTo(1.3,8.6);c.lineTo(-1.3,8.6);c.lineTo(-1.3,-3);c.lineTo(-5,-3);c.lineTo(-5,-5.4);c.lineTo(-1.3,-5.4);c.closePath()},'#d9d0b4',()=>{agC_ln(c,-.4,-10.4,-.4,8,'rgba(255,255,255,.5)',.7)},1.1);
      for(let i=0;i<4;i++){const fy=1.4+i*2.1,fw=Math.sin(t*5+i*1.4)*.5;c.save();c.translate(5.6+op*.4,fy);c.rotate(.2+fw);agC_ln(c,0,0,-2.8,.4,OUT,2.4);agC_ln(c,0,0,-2.8,.4,ROT3,1.2);if(agC_hi)agC_e(c,-3,.5,.5,.5,'#2b2130');c.restore()}
      /* the bearer's far hand on the coffin's edge */
      agC_e(c,-7.8,-1,2,2.2,ROT,1.1);if(agC_hi){c.beginPath();c.moveTo(-7,-2.2);c.lineTo(-6,-1.6);c.moveTo(-7,-.4);c.lineTo(-6,.2);agC_s(c,'#2b2130',.7)}}
    else{const face=()=>{c.beginPath();c.moveTo(-5.6,-12.6);c.quadraticCurveTo(1.6,-14.4,7.6,-12.6);c.quadraticCurveTo(9.4,0,7.6,12.6);c.quadraticCurveTo(1.6,14.2,-5.6,12.6);c.quadraticCurveTo(-4,0,-5.6,-12.6);c.closePath()};
      c.beginPath();c.moveTo(-5.6,-12.6);c.quadraticCurveTo(-4,0,-5.6,12.6);c.lineTo(-7.6,12.1);c.quadraticCurveTo(-6,0,-7.6,-12.1);c.closePath();agC_f(c,'#1f3a6a');agC_s(c,OUT,1.4);
      face();agC_f(c,'#3566b8');c.save();face();c.clip();ell(c,10,2,6.4,16);agC_f(c,'rgba(10,20,60,.32)');ell(c,-3.4,-2,2.4,13);agC_f(c,'rgba(255,255,255,.16)');
        if(agC_hi){c.beginPath();c.moveTo(-1,-8);c.lineTo(2,-5.6);c.moveTo(4,6);c.lineTo(5.4,9);agC_s(c,'rgba(255,255,255,.33)',.7)}c.restore();
      face();agC_s(c,OUT,3.8);face();agC_s(c,gold,1.8);
      if(agC_hi)agC_dots(c,[[-4.2,-9],[6.2,-10],[-3.6,9.6],[6.4,10],[-3.4,0],[7.4,0]],.6,'#b8892a');
      /* the boss and its horns */
      for(const sg of[-1,1]){c.beginPath();c.moveTo(1+sg*2,-.8);c.quadraticCurveTo(1+sg*6.4,-2.4,1+sg*4.4,-8.6);c.quadraticCurveTo(1+sg*4,-4.4,1+sg*1.2,-2.6);c.closePath();agC_f(c,gold);agC_s(c,OUT,.9)}
      for(const sg of[-1,1]){poly(c,[1+sg*.6,2.6,1+sg*2.6,2.2,1+sg*1.5,6.4]);fs(c,gold,OUT,.8)}
      agC_shape(c,()=>ell(c,1,-.2,3.3,3.3),gold,()=>{ell(c,2.2,1,2.4,2.4);agC_f(c,'rgba(120,70,0,.35)');agC_e(c,0,-1.2,1,.8,'rgba(255,255,230,.9)')},1.1);agC_e(c,1,-.2,.9,.9,'#b8892a');
      /* two arrows that did not get through */
      for(const q of[[3.6,-6.4,-.55,0],[-1.4,6.4,-.2,1.7]]){const g2=q[2]+Math.sin(t*6+q[3])*.05+s*.06;c.save();c.translate(q[0],q[1]);c.rotate(g2);agC_ln(c,0,0,9,0,OUT,2.2);agC_ln(c,0,0,9,0,'#c9a46a',1);
        poly(c,[6.4,0,9.6,-2.2,10.4,-1.8,8.4,0]);fs(c,'#f1ece0',OUT,.7);poly(c,[6.4,0,9.6,2.2,10.4,1.8,8.4,0]);fs(c,'#e3e0d6',OUT,.7);c.restore()}}
    c.restore()}
  /* the weapon over the shield, when it is up */
  if(!behind)weapon();
  /* the near arm on the weapon: plate (rags and rotten skin on the dead), and the fist over the shaft */
  {const q=agC_ik(Sh[0],Sh[1],H[0],H[1],6.4,6.6,-1),ex=q[0],ey=q[1];
    agC_limb(c,Sh[0],Sh[1],2.5,ex,ey,2.1,D?RAG:'#5d6578',D?'rgba(0,0,0,.3)':'rgba(10,10,40,.35)',1.3);
    if(!D&&agC_hi){c.fillStyle=agC_c('rgba(220,228,240,.55)');for(let i=1;i<4;i++){const x=lerp(Sh[0],ex,i/4),y=lerp(Sh[1],ey,i/4);c.fillRect(x-1.2,y-.3,.7,.7);c.fillRect(x+.4,y+.4,.7,.7)}}
    agC_limb(c,ex,ey,2.1,H[0],H[1],2.4,D?ROT:steel,D?'rgba(20,40,10,.3)':'rgba(30,30,70,.3)',1.3);
    if(!D){agC_e(c,ex,ey,1.9,1.8,steelL,1);if(agC_hi)agC_e(c,ex-.5,ey-.5,.6,.6,'#fff')}
    else agC_ln(c,lerp(ex,H[0],.3),lerp(ey,H[1],.3),lerp(ex,H[0],.7),lerp(ey,H[1],.7),BONE,.9);
    agC_oval(c,H[0],H[1],2.6,2.5,D?ROT:steel2,'rgba(0,0,0,.25)',1.2);if(!D)agC_e(c,H[0]-.5,H[1]-.8,1,.7,'rgba(255,255,255,.5)')}
  c.restore()}
NEW_ART.shield=function(c,a,k,t,e,D){c.save();agC_hi=agC_lod(c);try{agC_shield(c,a||0,k||0,t||0,!!D)}finally{c.restore()}};

/* ---------- the Warg rider, the Cave troll, the Runeguard ---------- */
/* NEW_ART.<key>(c,a,k,t,e,D): origin = feet, facing right, y up is negative. D = the hollowed world. */
var NEW_ART=window.NEW_ART||(window.NEW_ART={});

/* ----- helpers (all prefixed agD_) ----- */
const agD_C=col=>REMAP?REMAP(col):col;
function agD_fill(c,col){c.fillStyle=agD_C(col);c.fill()}
function agD_str(c,col,lw){c.strokeStyle=agD_C(col);c.lineWidth=lw;c.lineCap='round';c.lineJoin='round';c.stroke()}
const agD_sm=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
/* keyframes: K=[[u,v0,v1,...],...] sorted by u; eased between keys */
function agD_keys(K,u){if(u<=K[0][0])return K[0].slice(1);for(let i=0;i<K.length-1;i++){const a=K[i],b=K[i+1];if(u<=b[0]){const f=agD_sm((u-a[0])/(b[0]-a[0])),o=[];for(let j=1;j<a.length;j++)o.push(a[j]+(b[j]-a[j])*f);return o}}return K[K.length-1].slice(1)}
/* a chain of capsules through P=[x0,y0,x1,y1,..] with radii R (added to the current path, all clockwise so they fill as one) */
function agD_cap(c,P,R){for(let i=0;i+3<P.length;i+=2){const ax=P[i],ay=P[i+1],bx=P[i+2],by=P[i+3],ra=R[i/2],rb=R[i/2+1],n=Math.atan2(by-ay,bx-ax)-Math.PI/2;
  c.moveTo(ax+Math.cos(n)*ra,ay+Math.sin(n)*ra);c.lineTo(bx+Math.cos(n)*rb,by+Math.sin(n)*rb);c.arc(bx,by,rb,n,n+Math.PI);c.lineTo(ax-Math.cos(n)*ra,ay-Math.sin(n)*ra);c.arc(ax,ay,ra,n+Math.PI,n+TAU);c.closePath()}}
/* a limb: one outline around the whole chain, then the fill */
function agD_limb(c,P,R,col,ow){c.beginPath();agD_cap(c,P,R);agD_str(c,OUT,(ow||1.3)*2);agD_fill(c,col)}
/* shapes for one silhouette: ['e',x,y,rx,ry,rot] ellipses, ['p',[x,y,..]] polygons (turned clockwise so the union fills) */
function agD_blob(c,S){for(const s of S){if(s[0]==='e'){const r=s[5]||0;c.moveTo(s[1]+Math.cos(r)*s[3],s[2]+Math.sin(r)*s[3]);c.ellipse(s[1],s[2],s[3],s[4],r,0,TAU)}
  else{let p=s[1],A=0;for(let i=0;i<p.length;i+=2){const j=(i+2)%p.length;A+=p[i]*p[j+1]-p[j]*p[i+1]}
    if(A<0){const q=[];for(let i=p.length-2;i>=0;i-=2)q.push(p[i],p[i+1]);p=q}
    c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath()}}}
function agD_shape(c,S,col,ow){c.beginPath();agD_blob(c,S);agD_str(c,OUT,(ow||1.4)*2);agD_fill(c,col)}
/* two-bone IK: root (rx,ry) to ankle (ax,ay), lengths L1 L2, bend +1 (joint behind) or -1 (joint ahead). Returns [kx,ky,ax,ay] */
function agD_ik(rx,ry,ax,ay,L1,L2,bend){let dx=ax-rx,dy=ay-ry,d=Math.hypot(dx,dy)||.01;const mx=L1+L2-.05,mn=Math.abs(L1-L2)+.3;
  if(d>mx){dx*=mx/d;dy*=mx/d;d=mx}else if(d<mn){dx*=mn/d;dy*=mn/d;d=mn}
  const b=Math.atan2(dy,dx),al=Math.acos(clamp((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1)),an=b+bend*al;return[rx+Math.cos(an)*L1,ry+Math.sin(an)*L1,rx+dx,ry+dy]}
/* a run of fur tufts along a polyline (pts), tips pushed by (dx,dy)*size; returns a polygon (flat array) to union with the body */
function agD_tufts(pts,size,dx,dy,wv,t){const o=[],n=pts.length/2;for(let i=0;i<n;i++){o.push(pts[i*2],pts[i*2+1]);if(i<n-1){const mx=(pts[i*2]+pts[i*2+2])/2,my=(pts[i*2+1]+pts[i*2+3])/2,s=size[i]||size[0],w=wv?Math.sin(t*wv+i*1.3)*.5:0;o.push(mx+dx*s+w,my+dy*s+w*.4)}}return o}
/* a little four-point sparkle */
function agD_spark(c,x,y,r,col){c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r,y);c.quadraticCurveTo(x,y,x,y+r);c.quadraticCurveTo(x,y,x-r,y);c.quadraticCurveTo(x,y,x,y-r);agD_fill(c,col)}

/* =====================================================================================================
   1. WARG RIDER. A goblin with a curved blade on a great grey-brown wolf. a drives a rotary gallop (legs by IK on foot
   paths, the body stretching and bunching); a===0 is a stand. e.leapK (0..1) is the leap over a blocker: crouch .1,
   stretched in the air .3-.7, landing .9 (the game adds the height). k = the rider's slash (the wolf snaps too).
   Dead: the Bone-hound, a wolf skeleton in rags of fur with a green eye, and a rotting goblin on its back.
   ===================================================================================================== */
const agD_WROOT=-14.5,agD_WS=10.5,agD_WH=-12.5,agD_WFL=[5.4,6.6,3],agD_WHL=[6.2,6,3.8];
/* one leg's foot over its cycle (u 0..1, 0 = touchdown): [dx from its neutral, height (0 ground, - up), last segment angle] */
function agD_wargFoot(u,front){const Dt=.38,R=5.2;
  if(u<Dt){const v=u/Dt;return[R*(1-2*v),0,front?.35-.8*v:.25-.6*v]}
  const v=(u-Dt)/(1-Dt),e=agD_sm(v),l=Math.sin(Math.PI*v);
  return front?[-R+2*R*e+l*2,-5*Math.pow(l,.8),lerp(-.45,.55,e)-2.2*Math.pow(Math.sin(Math.PI*Math.min(1,v*1.15)),1.3)]
              :[-R+2*R*e-l*1.5,-5.6*Math.pow(l,.8),lerp(-.35,.25,e)-1.1*l]}
/* the leap keys: [u, pitch, drop, stretch, front dx,h,ang, hind dx,h,ang, head, tail, lean] */
const agD_WLEAP=[[.1,.03,4,-.8,3,0,.4,6,0,.55,.3,-.1,.45],[.3,-.34,-1.2,.9,10,-5.5,1.25,-10,-3,-1.25,-.2,.45,-.3],[.5,-.05,-1.2,1.3,13.5,-8,1.45,-14,-7,-1.55,0,.25,.05],
  [.7,.22,-.4,.8,10,-3,.65,-11,-5,-1.15,.22,.35,.35],[.9,.1,2.6,-.3,3,0,.35,2,-3.5,-.4,.15,0,.45]];
function agD_wargPose(a,t,L){let P;
  if(a===0){const b=Math.sin(t*3.2);P={pitch:-.01,drop:.35*b,str:-.1,head:.06+.05*Math.sin(t*1.7),tail:-.1+.12*Math.sin(t*2.2),lean:.15,
    F:[[1.5,0,.2],[-1.2,0,.12]],H:[[2.5,0,.15],[-1,0,.1]]}}
  else{const U=((a/TAU)%1+1)%1;
    P={pitch:-.07*Math.sin(TAU*(U-.08)),drop:-1.2*Math.cos(TAU*2*(U-.12)),str:Math.cos(TAU*(U-.47)),head:.1*Math.sin(TAU*(U-.3)),tail:.3*Math.sin(TAU*(U+.1)),lean:.3+.1*Math.sin(TAU*(U-.2)),
      F:[agD_wargFoot((U+.48)%1,1),agD_wargFoot((U+.58)%1,1)],H:[agD_wargFoot(U,0),agD_wargFoot((U+.9)%1,0)]}}
  if(L>0){const w=agD_sm(L/.07)*agD_sm((1-L)/.1),q=agD_keys(agD_WLEAP,L),m=(x,y)=>x+(y-x)*w;
    P.pitch=m(P.pitch,q[0]);P.drop=m(P.drop,q[1]);P.str=m(P.str,q[2]);P.head=m(P.head,q[9]);P.tail=m(P.tail,q[10]);P.lean=m(P.lean,q[11]);
    for(let i=0;i<2;i++){const o=i?1:0;P.F[i]=[m(P.F[i][0],q[3]-o*1.8),m(P.F[i][1],q[4]+o*.8),m(P.F[i][2],q[5]-o*.15)];P.H[i]=[m(P.H[i][0],q[6]-o*1.6),m(P.H[i][1],q[7]+o*.6),m(P.H[i][2],q[8]+o*.15)]}}
  return P}
/* a ragged strip of hide: along the top edge (x0,y0)->(x1,y1), hanging dn, tattered, swaying */
function agD_rag(x0,y0,x1,y1,dn,n,t,run,ph){const p=[x0,y0];for(let i=0;i<=n;i++){const u=i/n;p.push(lerp(x0,x1,u)+Math.sin(t*4+i*1.7+ph)*.4*(run?2:1),lerp(y0,y1,u)+dn*(i%2?.5:1)*(.8+.2*Math.sin(i*2.3+ph))+(run?Math.sin(t*12+i*1.7+ph)*.7:0))}p.push(x1,y1);return p}
function agD_warg(c,a,k,t,e,D){const E=e||{},L=clamp(+E.leapK||0,0,1),P=agD_wargPose(a,t,L),run=a!==0||L>0,sw=swing(k);
  const fur=D?'#8a7d72':'#8c7c69',fur2=D?'#5c534c':'#6b5d50',furD=D?'#4a423c':'#3e342e',bone=BONE,bone2=BONE2;
  const str=P.str*1.8,sx=agD_WS+str,hx=agD_WH-str,y0=agD_WROOT,cp=Math.cos(P.pitch),sp=Math.sin(P.pitch);
  const W=(x,y)=>[x*cp-(y-y0)*sp,y0+x*sp+(y-y0)*cp+P.drop];   /* body frame -> world */
  const S=W(sx,y0),H=W(hx,y0),bodyT=()=>{c.translate(0,P.drop+y0);c.rotate(P.pitch);c.translate(0,-y0)};
  const mid=(sx+hx)/2,arch=-Math.min(0,P.str)*1.4,hcx=sx+12.5,hcy=y0-6.4,fw=run?13:2.5;
  /* --- a leg in world space: IK from its root to the foot; a muscled upper part, a lean lower leg, a paw --- */
  const leg=(front,far,f)=>{const Ls=front?agD_WFL:agD_WHL,r=front?S:H,off=far?-1.8:0,fa=f[2],fx=(front?agD_WS+1.5:agD_WH+1)+f[0]+off,fy=f[1]-(far?.5:0);
    const rx=r[0]+off,ry=r[1]-(far?.5:0),j=agD_ik(rx,ry,fx-Math.sin(fa)*Ls[2],fy-Math.cos(fa)*Ls[2],Ls[0],Ls[1],front?1:-1),kx=j[0],ky=j[1],ax=j[2],ay=j[3],px=ax+Math.sin(fa)*Ls[2],py=ay+Math.cos(fa)*Ls[2];
    const ua=Math.atan2(ky-ry,kx-rx),ul=Math.hypot(kx-rx,ky-ry),uc=front?.45:.4,ux=lerp(rx,kx,uc),uy=lerp(ry,ky,uc),urx=ul/2+(front?1.7:2.1),ury=front?3.1:3.6;
    const lowC=D?(far?bone2:bone):far?fur2:fur,upC=D?(far?bone2:fur):far?fur2:fur;
    c.beginPath();if(!D){c.moveTo(ux+Math.cos(ua)*urx,uy+Math.sin(ua)*urx);c.ellipse(ux,uy,urx,ury,ua,0,TAU)}
    if(D){agD_cap(c,[rx,ry,kx,ky,ax,ay,px,py],[front?1.9:2.2,1.25,1,.9]);agD_str(c,OUT,2.4);agD_fill(c,lowC);
      c.beginPath();c.moveTo(kx+1.7,ky);c.ellipse(kx,ky,1.7,1.7,0,0,TAU);c.moveTo(ax+1.3,ay);c.ellipse(ax,ay,1.3,1.3,0,0,TAU);agD_str(c,OUT,1.6);agD_fill(c,lowC);
      line(c,lerp(rx,kx,.15)+.5,lerp(ry,ky,.15),lerp(rx,kx,.8)+.5,lerp(ry,ky,.8),'rgba(255,255,255,.4)',.7);
      if(!far){const nx=-Math.sin(ua),ny=Math.cos(ua),wx=lerp(rx,kx,.3),wy=lerp(ry,ky,.3),wv=run?Math.sin(t*12+(front?1:0))*.8:0;
        poly(c,[wx-nx*3.2-Math.cos(ua)*1.6,wy-ny*3.2-Math.sin(ua)*1.6,wx+nx*3.2-Math.cos(ua)*1.6,wy+ny*3.2-Math.sin(ua)*1.6,wx+nx*2.6+Math.cos(ua)*2.4+wv,wy+ny*2.6+Math.sin(ua)*2.4,wx+nx*.6+Math.cos(ua)*4.2+wv,wy+ny*.6+Math.sin(ua)*4.2,wx-nx*.8+Math.cos(ua)*2+wv,wy-ny*.8+Math.sin(ua)*2,wx-nx*2.6+Math.cos(ua)*3.6+wv,wy-ny*2.6+Math.sin(ua)*3.6]);fs(c,fur,OUT,1.1);
        c.beginPath();c.ellipse(wx,wy,1.1,.7,ua,0,TAU);agD_fill(c,MEAT2)}}
    else{const shp=(o,dr)=>{c.beginPath();c.moveTo(ux+o+Math.cos(ua)*(urx-dr),uy-o+Math.sin(ua)*(urx-dr));c.ellipse(ux+o,uy-o,urx-dr,ury-dr,ua,0,TAU);agD_cap(c,[kx+o,ky-o,ax+o,ay-o,px+o,py-o],[(front?1.85:1.8)-dr*.5,1.35-dr*.5,1.25-dr*.5])};
      shp(0,0);agD_str(c,OUT,2.5);
      if(far)agD_fill(c,lowC);else{agD_fill(c,'#5e5046');shp(.55,.75);agD_fill(c,lowC);
        c.beginPath();c.moveTo(lerp(kx,ax,.1)+.9,lerp(ky,ay,.1)-.3);c.lineTo(lerp(kx,ax,.85)+.9,lerp(ky,ay,.85)-.3);c.moveTo(ux-urx*.25,uy-ury*.55);c.quadraticCurveTo(ux+1.4,uy-ury*.3,ux+urx*.35,uy+ury*.2);agD_str(c,'rgba(255,240,215,.3)',.8)}}
    c.save();c.translate(px+.6,py-.95);c.rotate(clamp(fa*.6-(front?.15:.08),-1.3,.6));c.beginPath();c.ellipse(1,0,2.6,1.5,0,0,TAU);agD_str(c,OUT,2.4);agD_fill(c,lowC);
    if(!far){c.beginPath();c.moveTo(D?2.6:3.3,-.1);c.lineTo(D?4.2:4.5,.7);c.moveTo(D?2.1:2.9,.8);c.lineTo(D?3.6:4,1.5);agD_str(c,D?OUT:'#f4efe0',.85)}c.restore()};
  c.save();
  /* ---------- dust kicked up behind at the gallop (not in the air) ---------- */
  if(a!==0&&(L<.15||L>.85)){const U=((a/TAU)%1+1)%1;c.beginPath();for(let i=0;i<3;i++){const u=(U*2+i/3)%1,x=-13-u*12,y=-1-u*3.5,r=1.2+u*2.6;c.moveTo(x+r,y);c.ellipse(x,y,r,r*.75,0,0,TAU)}agD_fill(c,D?'rgba(90,66,70,.45)':'rgba(226,214,180,.55)')}
  /* ---------- the tail ---------- */
  c.save();bodyT();{const tx=hx-5.4,ty=y0-5.8,n=8,cl=[],len=run?15:12.5;let x=tx,y=ty;cl.push(x,y);
    for(let i=1;i<=n;i++){const u=i/n,an=Math.PI+(.5+P.tail)-u*(run?.75:1.9)+Math.sin(t*(run?11:2.6)-i*.8)*(run?.2:.1)*u;x+=Math.cos(an)*len/n;y+=Math.sin(an)*len/n;cl.push(x,y)}
    if(D){c.beginPath();for(let i=n;i>=1;i--){const s=1.45-i*.1;c.moveTo(cl[i*2]+s+.35,cl[i*2+1]);c.ellipse(cl[i*2],cl[i*2+1],s+.35,s,0,0,TAU)}agD_str(c,OUT,1.6);agD_fill(c,bone);
      const ex=cl[n*2],ey=cl[n*2+1];for(let i=0;i<3;i++){const w=Math.sin(t*(run?12:3)+i*1.9)*1.2;c.beginPath();c.moveTo(ex+1,ey-1+i);c.quadraticCurveTo(ex-2.5,ey-1.6+i*1.6+w*.5,ex-5.5+i*.6,ey-2.2+i*2.2+w);agD_str(c,OUT,2.4);agD_str(c,i%2?fur2:fur,1.1)}}
    else{const Lf=[],Rt=[];for(let i=0;i<=n;i++){const j=Math.min(n-1,i),dx=cl[j*2+2]-cl[j*2],dy=cl[j*2+3]-cl[j*2+1],l=Math.hypot(dx,dy)||1,tx_=dx/l,ty_=dy/l,nx=-ty_,ny=tx_,u=i/n,
        w=i===n?0:1+2.5*Math.pow(Math.sin(Math.PI*Math.pow(u,.7)),.8),tf=i%2&&i<n-1?1:0,fx=tx_*tf*1.8,fy=ty_*tf*1.8;
        Lf.push(cl[i*2]+nx*(w+tf*.6)+fx,cl[i*2+1]+ny*(w+tf*.6)+fy);Rt.unshift(cl[i*2]-nx*(w+tf*.6)+fx,cl[i*2+1]-ny*(w+tf*.6)+fy)}
      c.beginPath();c.moveTo(Lf[0],Lf[1]);for(let i=2;i<Lf.length;i+=2)c.lineTo(Lf[i],Lf[i+1]);for(let i=0;i<Rt.length;i+=2)c.lineTo(Rt[i],Rt[i+1]);c.closePath();agD_str(c,OUT,2.6);agD_fill(c,fur);
      {const T=[];for(let i=n-2;i<=n;i++)T.push(Lf[i*2],Lf[i*2+1]);for(let i=1;i<=2;i++)T.push(Rt[i*2],Rt[i*2+1]);poly(c,T);agD_fill(c,furD)}
      c.beginPath();c.moveTo(cl[2],cl[3]-1);for(let i=4;i<cl.length-4;i+=2)c.lineTo(cl[i],cl[i+1]-1.4);agD_str(c,'rgba(255,240,215,.32)',.9)}}
  c.restore();
  /* ---------- the far legs ---------- */
  leg(false,true,P.H[1]);leg(true,true,P.F[1]);
  /* ---------- the body ---------- */
  c.save();bodyT();
  const back=[];for(let i=0;i<=8;i++){const u=i/8;back.push(lerp(hx-5.6,sx+4.6,u),lerp(y0-6.6,y0-8.6,u)-Math.sin(Math.PI*u)*(.4+arch))}
  if(D){/* the Bone-hound: a dark hollow, the spine, ribs, pelvis, and a mangy pelt over the withers and the haunch */
    c.beginPath();agD_blob(c,[['e',mid+1,y0-2.4,(sx-hx)/2+2,5.2,0],['e',sx+1.5,y0-1.4,6.6,7.2,-.15]]);agD_fill(c,'rgba(20,8,12,.62)');
    const sp_=[];for(let i=0;i<=12;i++){const u=i/12,x=lerp(hx-5.5,hcx-4.5,u),y=lerp(y0-6.8,hcy-1,Math.pow(u,2.4))-Math.sin(Math.PI*Math.min(1,u*1.2))*(1.2+arch);sp_.push([x,y])}
    {const rib=()=>{c.beginPath();for(let i=0;i<7;i++){const p=sp_[3+i],r=4.4+Math.sin(i/6*Math.PI)*2.6+i*.25;c.moveTo(p[0],p[1]);c.quadraticCurveTo(p[0]+r*.95,p[1]+r*.35,p[0]+1.2-i*.2,p[1]+r*1.3)}};rib();agD_str(c,OUT,2.7);rib();agD_str(c,bone,1.3)}
    line(c,mid-2,y0+3.6,sx+4,y0+5.6,OUT,2.6);line(c,mid-2,y0+3.6,sx+4,y0+5.6,bone2,1.1);
    {const spn=()=>{c.beginPath();for(let i=0;i<sp_.length-1;i++){const p=sp_[i],h_=i>2&&i<9?1:0;c.moveTo(p[0],p[1]);c.lineTo(p[0]-1.5,p[1]-2.4-h_)}};spn();agD_str(c,OUT,2.3);spn();agD_str(c,bone,1)}
    c.beginPath();for(const p of sp_){c.moveTo(p[0]+1.6,p[1]);c.ellipse(p[0],p[1],1.6,1.3,0,0,TAU)}agD_str(c,OUT,1.7);agD_fill(c,bone);
    poly(c,[hx-6.5,y0-6.2,hx+2.5,y0-7.8,hx+3.8,y0-3.6,hx+.6,y0+.4,hx-4.4,y0-2]);fs(c,bone,OUT,1.2);c.beginPath();c.ellipse(hx-.4,y0-2.4,1.3,1.3,0,0,TAU);agD_fill(c,'#2b1418');
    /* the pelt: a red raw edge peeking under the tattered hide */
    const pelt=(x0,y0_,x1,y1,dn,n,ph)=>{const p=agD_rag(x0,y0_,x1,y1,dn,n,t,run,ph);poly(c,p.map((v,i)=>i%2?v+1.1:v));fs(c,MEAT2,null);poly(c,p);fs(c,fur,OUT,1.2);
      };
    pelt(sx-7,y0-10,hcx-3,hcy-4.5,7.5,6,0);pelt(hx-7,y0-8,hx+4,y0-8.8,7,5,2);
    c.strokeStyle=agD_C('rgba(30,18,22,.45)');c.lineWidth=.8;c.beginPath();c.moveTo(sx-4,y0-8);c.lineTo(sx-2.5,y0-5);c.moveTo(sx+1,y0-9);c.lineTo(sx+2,y0-6);c.moveTo(hx-3,y0-6.5);c.lineTo(hx-2,y0-3.5);c.stroke()}
  else{/* the living warg: haunch, barrel, deep chest, neck; bristling fur along the back, a ruff behind the head, shag under the belly */
    const bsz=[1.5,1.7,1.9,2.1,2.4,2.8,3.2,3.6],belly=[];for(let i=0;i<=5;i++){const u=i/5;belly.push(lerp(sx-.5,hx+4,u),lerp(y0+4.4,y0+2,u)+Math.sin(Math.PI*u)*.6)}
    const SH=[['e',hx-.6,y0-2,6.6,6.6,0],['e',mid+1,y0-2.7,(sx-hx)/2+1,5.4+arch*.3,0],['e',sx+1.5,y0-1.2,7.6,7.8,-.15],
      ['p',[sx-1.5,y0-8.4,sx+6.5,y0-11.2,hcx-1.5,hcy-4.2,hcx+1.5,hcy+3.2,sx+8.5,y0+3,sx+4.5,y0+5.5]],
      ['p',agD_tufts(back,bsz,-.6,-1,fw,t).concat([sx+4,y0-4,hx-4,y0-3])],
      ['p',agD_tufts(belly,[1.5],-.35,1,fw,t).concat([hx+4,y0-1,sx,y0])],
      ['p',agD_tufts([sx+8.4,y0+.5,sx+6.6,y0+4.4,sx+3.4,y0+6.4],[2,2],.15,1,fw,t).concat([sx+2,y0])],
      ['p',agD_tufts([hcx-3.8,hcy-5,hcx-7.2,hcy-2.6,hcx-8,hcy+1,hcx-6.8,hcy+4.6,hcx-3.4,hcy+7.4],[2.6,3,3,2.6],-1,.15,fw,t).concat([hcx,hcy+3,hcx,hcy-3])]];
    c.beginPath();agD_blob(c,SH);agD_str(c,OUT,2.8);agD_fill(c,fur);
    c.save();c.beginPath();agD_blob(c,SH);c.clip();
    c.beginPath();c.ellipse(mid,y0-9-arch*.5,(sx-hx)/2+6,4.4,0,0,TAU);agD_fill(c,'rgba(52,40,36,.45)');
    c.beginPath();c.ellipse(sx+8,y0+1,4.2,6.6,-.35,0,TAU);agD_fill(c,'#cbbba0');
    c.beginPath();c.ellipse(mid-1,y0+5.6,(sx-hx)/2+4,3.6,0,0,TAU);agD_fill(c,'rgba(40,26,30,.3)');
    c.beginPath();c.ellipse(hx-6.5,y0+1,3.6,8,0,0,TAU);agD_fill(c,'rgba(40,26,30,.25)');
    c.restore();
    c.strokeStyle=agD_C('rgba(50,36,32,.55)');c.lineWidth=.85;c.lineCap='round';c.beginPath();
    c.moveTo(sx-2.5,y0-5.5);c.quadraticCurveTo(sx+1.5,y0-3.5,sx+1.5,y0+1.5);for(let i=0;i<3;i++){const x=mid-4+i*3.2;c.moveTo(x,y0-3.5);c.quadraticCurveTo(x+1,y0-1.5,x,y0+1)}c.stroke();
    line(c,hx-4.5,y0-7,hx+1.5,y0-7.8,'rgba(255,240,215,.3)',1);line(c,sx-1.5,y0-8.6,sx+4.5,y0-9.6,'rgba(255,240,215,.3)',1)}
  /* ---------- harness: the blanket, a girth strap, the spiked collar ---------- */
  const st=sx-10.5,sy=y0-7.9-arch*.6;
  {const fr=run?Math.sin(t*13)*.7:Math.sin(t*2)*.2;
    poly(c,[st-6.8,sy-.4,st+5.2,sy-.8,st+6.4,sy+6.4,st+3,sy+5.8+fr,st,sy+6.8,st-3,sy+5.8-fr,st-6,sy+6.8,st-8.2,sy+5.2]);fs(c,D?RAG:'#a63a2a',OUT,1.3);
    if(D){line(c,st-5,sy+2.5,st+4,sy+2,'#6e1418',1.4);drip(c,st+2,sy+6.2,2.5,1)}
    else{line(c,st-6.8,sy+4.1,st+5.8,sy+3.7,'#e2b84d',1);for(const q of[-3.5,0,3.5]){poly(c,[st+q-1.1,sy+1.4,st+q,sy+.3,st+q+1.1,sy+1.4,st+q,sy+2.5]);fs(c,'#e2b84d',null)}}
    rr(c,st-4.4,sy-2.6,9,3.4,1.6);fs(c,D?'#3a2a20':'#5b3a22',OUT,1.2);
    c.save();c.translate(hcx-5.6,hcy+1.8);c.rotate(.45);rr(c,-1.6,-5.8,3.2,11,1.4);fs(c,D?'#3a2a20':'#4a3020',OUT,1.1);for(const yy of[-3.6,0,3.6]){poly(c,[1.4,yy-.9,3.6,yy,1.4,yy+.9]);fs(c,D?'#8a8f98':'#cfd4dc',OUT,.7)}c.restore()}
  c.restore();
  /* ---------- the near legs ---------- */
  leg(false,false,P.H[0]);leg(true,false,P.F[0]);
  /* ---------- the head ---------- */
  c.save();bodyT();c.translate(hcx,hcy);c.rotate(P.head-sw*.12+(run?Math.sin(t*14)*.02:0));c.translate(sw*1.2,0);
  {const jo=(D?.4:.18)+sw*.55+(run?.05*Math.sin(t*14):0),ew=run?Math.sin(t*12)*.6:Math.sin(t*1.3)*.4,lay=run?.9:.15;
    const ear=(ox,col)=>{poly(c,[ox+1.4,-3.8,ox-3.6-lay*2.6+ew,-10.6+lay*3,ox-3.4,-2.6]);fs(c,col,OUT,1.2);if(!D){poly(c,[ox+.1,-3.7,ox-2.8-lay*2.3+ew,-8.4+lay*2.6,ox-2.3,-3.2]);agD_fill(c,'#9a6a5e')}};
    if(D){poly(c,[-.5,-3.8,-5.2-lay*2+ew,-8.8+lay*2.2,-3.6,-1.2]);fs(c,fur2,OUT,1.1)}else ear(1.6,fur2);
    /* the lower jaw */
    c.save();c.translate(1,2.2);c.rotate(jo*.6);
    c.beginPath();c.moveTo(-1,-1);c.lineTo(9.8,-.8);c.lineTo(9.4,1.2);c.quadraticCurveTo(4,2.8,-1.5,2);c.closePath();agD_str(c,OUT,2.4);agD_fill(c,D?bone2:fur2);
    c.beginPath();for(const q of[3.5,5.4,7.2,8.8]){c.moveTo(q-.6,-.7);c.lineTo(q,-(q>8?2.8:1.9));c.lineTo(q+.6,-.7)}agD_fill(c,D?bone:'#f4efe0');c.restore();
    c.beginPath();c.moveTo(1.2,1.2);c.lineTo(10.4,.9);c.lineTo(Math.cos(jo*.6)*9.6+1,2.2+Math.sin(jo*.6)*9.6-.6);c.closePath();agD_fill(c,D?'#1b0b0e':'#5a1418');
    if(!D){c.beginPath();c.ellipse(4,2.4+jo*2,2.6,.9,jo*.5,0,TAU);agD_fill(c,'#c8545a')}
    /* skull and muzzle (and cheek fur) */
    c.beginPath();c.moveTo(4.8,-.6);c.ellipse(0,-.6,4.8,4.4,0,0,TAU);
    c.moveTo(-1,-4.6);c.quadraticCurveTo(5,-4.9,10.8,-2.2);c.lineTo(11.5,-.4);c.quadraticCurveTo(11.2,1.3,9.4,1.2);c.lineTo(2.5,1.8);c.quadraticCurveTo(-1,4.6,-4,2.8);c.closePath();
    if(!D){const ck=agD_tufts([-3,-3,-5.5,0,-4.5,3,-1.5,4.2],[2,2.2,1.8],-1,.6,fw,t);c.moveTo(ck[0],ck[1]);for(let i=2;i<ck.length;i+=2)c.lineTo(ck[i],ck[i+1]);c.lineTo(0,1);c.closePath()}
    agD_str(c,OUT,2.6);agD_fill(c,D?bone:fur);
    if(D){c.beginPath();c.ellipse(2.2,-1.6,2.1,1.9,-.2,0,TAU);agD_fill(c,'#1b0b0e');c.beginPath();c.ellipse(10.2,-1.3,1,1.1,0,0,TAU);agD_fill(c,'#1b0b0e');
      line(c,-2.2,1.1,5,.6,'rgba(43,33,48,.6)',.9);glow(c,2.4,-1.6,4.6,'120,255,110',.75);c.beginPath();c.ellipse(2.6,-1.6,.95,.95,0,0,TAU);agD_fill(c,'#d8ffb0');
      c.beginPath();for(const q of[3.4,5.2,7,8.8]){c.moveTo(q-.6,1.6);c.lineTo(q,q>8?4.2:3);c.lineTo(q+.6,1.5)}agD_fill(c,bone);
      c.beginPath();c.moveTo(-4.5,-2.5);c.quadraticCurveTo(-6.5,1,-4.6,3.6);c.lineTo(-2.5,1);c.closePath();agD_fill(c,fur2);c.beginPath();c.moveTo(3,-4.6);c.lineTo(4.4,-2.8);c.lineTo(5.6,-4.4);agD_str(c,'rgba(43,33,48,.6)',.8)}
    else{c.beginPath();c.ellipse(0,-.6,4.8,4.4,0,Math.PI*.2,Math.PI*.95);c.quadraticCurveTo(-1,1.6,3.6,3);agD_fill(c,'rgba(40,26,30,.25)');
      c.strokeStyle=agD_C('rgba(43,33,48,.75)');c.lineWidth=.8;c.beginPath();for(const q of[5.4,6.9,8.3]){c.moveTo(q,-3.9+(q-5)*.25);c.quadraticCurveTo(q+.6,-3+(q-5)*.25,q+.1,-2.2+(q-5)*.25)}c.stroke();
      c.beginPath();c.ellipse(10.8,-1.7,1.55,1.15,.2,0,TAU);agD_fill(c,'#1b1020');c.beginPath();c.ellipse(10.5,-2.1,.5,.35,0,0,TAU);agD_fill(c,'rgba(255,255,255,.7)');
      c.beginPath();c.ellipse(2.8,-1.9,1.8,1.25,-.28,0,TAU);agD_str(c,OUT,.9);agD_fill(c,'#ffd23a');c.beginPath();c.ellipse(3.3,-1.85,.55,1,0,0,TAU);agD_fill(c,'#1b1020');
      c.beginPath();c.moveTo(.2,-3.6);c.lineTo(5.2,-2.7);c.lineTo(4.6,-3.9);c.closePath();agD_fill(c,OUT);
      c.beginPath();for(const q of[3.6,5.5,7.4]){c.moveTo(q-.55,1.7);c.lineTo(q,2.9);c.lineTo(q+.55,1.6)}agD_fill(c,'#f4efe0');poly(c,[8.6,1.3,9.2,3.8,9.8,1.2]);fs(c,'#f4efe0',OUT,.6);
      ear(-1.4,fur)}}
  c.restore();
  /* ---------- the rider ---------- */
  c.save();bodyT();c.translate(st,sy-.7);c.rotate(-P.pitch*.55);c.scale(.88,.88);
  agD_wargRider(c,k,t,run,P.lean,D,[(hcx-4-st)/.88,(hcy+.8-(sy-.7))/.88]);
  c.restore();
  c.restore()}
/* the goblin on its back (origin = the seat, facing right); rein = where the reins meet the collar */
function agD_wargRider(c,k,t,run,lean,D,rein){const skin=D?ROT:'#84c043',skin2=D?ROT2:'#4b6a2c',lth=D?RAG:'#8a5a32',sw=swing(k),wv=run?Math.sin(t*13):Math.sin(t*2)*.3;
  /* the slash: arm angle and blade angle (relative to the arm) over k */
  const K=agD_keys([[0,-2.45,.2],[.22,-2.85,-.05],[.5,.55,.3],[.68,.7,.35],[1,-2.45,.2]],k),aa=K[0],ba=K[1],tl=lean+sw*.22-(k>0&&k<.3?Math.sin(k/.3*Math.PI)*.25:0);
  /* a pennant on a pole at the back of the saddle */
  {const bx=-5.2,by=-1.2,px=-8.6,py=-15.5;line(c,bx,by,px,py,OUT,2.6);line(c,bx,by,px,py,D?BONE2:'#6b4a2a',1.3);
    const n=4,P=[px,py];for(let i=1;i<=n;i++){const u=i/n;P.push(px-u*8.5,py+u*1.6+Math.sin(t*(run?14:4)-u*3)*1.6*u)}for(let i=n;i>=0;i--){const u=i/n;P.push(px-u*7.6+.3,py+4.4-u*.6+Math.sin(t*(run?14:4)-u*3+.5)*1.6*u+(D&&i%2?1.4:0))}
    poly(c,P);fs(c,D?RAG2:'#c8443a',OUT,1.1);if(D)drawSkull(c,px+.2,py-1.3,.22);else{c.beginPath();c.ellipse(px-3,py+2.2,1.1,1.1,0,0,TAU);agD_fill(c,'#e2b84d')}}
  /* the near leg down the wolf's flank, a boot in a stirrup */
  agD_limb(c,[0,-1,5,1.4,3.6,6.2],[2.1,1.8,1.5],D?'#4a4440':'#5a4030',1.1);
  c.beginPath();c.moveTo(1.8,5.2);c.lineTo(6.6,5.3);c.quadraticCurveTo(7.6,7.2,6,7.8);c.lineTo(1.8,7.8);c.closePath();agD_str(c,OUT,2.2);agD_fill(c,D?'#2a2228':'#3b2a22');
  line(c,1.4,8,6.4,8,D?'#5a4a40':'#9aa3b2',1);if(D)line(c,4.4,2.6,4.8,4.8,BONE,1);
  c.save();c.rotate(tl);
  /* the scarf streaming back */
  {const n=4,P=[-1,-10.4];for(let i=1;i<=n;i++){const u=i/n;P.push(-1-u*(run?9:5),-10.4+u*(run?1:5)+Math.sin(t*(run?15:3)-u*3.4)*1.3*u)}for(let i=n;i>=1;i--){const u=i/n;P.push(-.4-u*(run?8.5:4.6),-8.2+u*(run?1:5)+Math.sin(t*(run?15:3)-u*3.4+.6)*1.3*u+(D&&i%2?1.2:0))}
    P.push(.4,-8.6);poly(c,P);fs(c,D?RAG2:'#c8443a',OUT,1.1)}
  /* the far arm forward to the reins */
  const fh=[7.2,-4.6];line(c,2,-8.5,fh[0],fh[1],OUT,3.6);line(c,2,-8.5,fh[0],fh[1],skin2,2);
  /* the torso: a leather jerkin, studs and a belt (rags and a split belly in the dark) */
  c.beginPath();c.moveTo(4.2,-2.6);c.lineTo(-4.2,-2.4);c.lineTo(-3.3,-9.2);c.quadraticCurveTo(0,-11.4,3.4,-10.2);c.quadraticCurveTo(5.4,-6,4.2,-2.6);c.closePath();agD_str(c,OUT,2.6);agD_fill(c,lth);
  c.beginPath();c.moveTo(-4.2,-2.4);c.lineTo(-3.3,-9.2);c.quadraticCurveTo(-2.2,-10,-1,-10.5);c.lineTo(-1.4,-2.5);c.closePath();agD_fill(c,'rgba(40,20,10,.28)');
  if(D){c.beginPath();c.ellipse(1.4,-6,2.6,2.3,0,0,TAU);agD_fill(c,'#5a0c10');c.strokeStyle=agD_C(BONE);c.lineWidth=.9;c.beginPath();for(const y of[-7.4,-6,-4.6]){c.moveTo(-.6,y);c.lineTo(3.2,y+.3)}c.stroke();drip(c,2,-3.6,1.6,.8)}
  else{line(c,-3.6,-7.8,3.2,-3.4,'#4a3020',1.4);for(const q of[[-2.2,-6.9],[1.4,-4.6]]){c.beginPath();c.ellipse(q[0],q[1],.6,.6,0,0,TAU);agD_fill(c,'#cfd4dc')}}
  rr(c,-4.4,-3.6,9,2.2,.8);fs(c,D?'#2a2228':'#3b2a22',OUT,.9);rr(c,-.6,-3.7,2.2,2.4,.5);fs(c,D?BONE2:'#e2b84d',OUT,.6);
  /* the near arm raised behind the head with the curved blade (drawn before the head while it is up and back) */
  const sh=[-.4,-8.8],el=[sh[0]+Math.cos(aa+.5)*3.6,sh[1]+Math.sin(aa+.5)*3.6],hd=[el[0]+Math.cos(aa-.25)*3.8,el[1]+Math.sin(aa-.25)*3.8];
  const blade=()=>{if(k>.3&&k<.66){const u=(k-.3)/.36,a0=lerp(-2.4,.85,Math.max(0,u-.4)),a1=lerp(-2.4,.85,u);c.beginPath();c.arc(sh[0],sh[1],15.5,a0,a1);agD_str(c,D?'rgba(140,255,120,.4)':'rgba(255,255,255,.65)',3.4*(1-Math.abs(u-.5)))}
    agD_limb(c,[sh[0],sh[1],el[0],el[1],hd[0],hd[1]],[1.7,1.5,1.4],skin,1.1);
    c.save();c.translate(hd[0],hd[1]);c.rotate(aa+ba);
    rr(c,-2.4,-.9,4,1.8,.6);fs(c,D?'#2a2228':'#3b2a22',OUT,.8);rr(c,1.2,-2.4,1.4,4.8,.6);fs(c,D?'#6a5a4a':'#e2b84d',OUT,.8);
    c.beginPath();c.moveTo(2.6,-1);c.quadraticCurveTo(9,-1.6,14.6,-4.4);c.quadraticCurveTo(13.2,-1,11,1.4);c.quadraticCurveTo(7,2.2,2.6,1.2);c.closePath();agD_str(c,OUT,2.2);agD_fill(c,D?'#8a7a6a':'#dfe5ee');
    if(D){c.beginPath();c.ellipse(7,0,1.4,.8,0,0,TAU);agD_fill(c,'#7a4a2a');c.beginPath();c.ellipse(11,-.6,1,.6,0,0,TAU);agD_fill(c,'#6a3a22');c.beginPath();c.moveTo(9,1.6);c.lineTo(9.6,.6);c.lineTo(10.4,1.4);agD_str(c,OUT,.8)}
    else{c.beginPath();c.moveTo(3.4,-.3);c.quadraticCurveTo(9,-.8,13.4,-3.4);agD_str(c,'rgba(255,255,255,.85)',.8);c.beginPath();c.moveTo(3.6,.8);c.quadraticCurveTo(8,1.2,10.8,.6);agD_str(c,'rgba(90,100,120,.6)',.8)}
    c.restore();c.beginPath();c.ellipse(hd[0],hd[1],1.7,1.7,0,0,TAU);agD_str(c,OUT,1.8);agD_fill(c,skin)};
  const behind=Math.cos(aa)<-.2;if(behind)blade();
  /* the head */
  c.save();c.translate(3,-13.4);c.rotate(-tl*.6+(run?Math.sin(t*13+1)*.04:0));
  const ew=wv*.8,ear=(ex,ey,col)=>{poly(c,[ex+1,ey-1.6,ex-7+ew*.3,ey-4.6+ew,ex-6.6+ew*.3,ey-3.4+ew,ex+.6,ey+1.4]);fs(c,col,OUT,1.1)};
  ear(-1,-1.2,skin2);
  c.beginPath();c.ellipse(0,0,4.6,4.3,0,0,TAU);agD_str(c,OUT,2.6);agD_fill(c,skin);
  c.beginPath();c.moveTo(3.6,-1);c.quadraticCurveTo(8,.4,7.6,1.6);c.quadraticCurveTo(5.4,1.8,3.8,1.6);agD_str(c,OUT,1.8);agD_fill(c,skin);
  c.beginPath();c.ellipse(0,0,4.6,4.3,0,Math.PI*.45,Math.PI*1.25);c.quadraticCurveTo(-3.4,1,-.4,4.3);agD_fill(c,D?'rgba(30,40,20,.3)':'rgba(40,70,20,.3)');
  if(D){c.beginPath();c.ellipse(2.2,-.8,1.6,1.7,0,0,TAU);agD_fill(c,'#1b0b0e');zeye(c,2.4,-.8,.85);c.beginPath();c.moveTo(.4,2.2);c.lineTo(4.6,2.4);c.lineTo(4,4.6+Math.abs(Math.sin(t*3))*.8);c.lineTo(.9,4);c.closePath();agD_str(c,OUT,1.4);agD_fill(c,'#3a0709');
    for(const q of[1.4,2.6,3.7]){c.fillStyle=agD_C(BONE);poly(c,[q-.4,2.3,q,3.4,q+.4,2.3]);c.fill()}c.beginPath();c.arc(-1.4,-1.6,2.4,Math.PI*1.05,Math.PI*1.8);agD_str(c,BONE,1.2)}
  else{c.beginPath();c.ellipse(2.4,-.9,1.7,1.8,0,0,TAU);agD_fill(c,'#ffe14d');c.beginPath();c.ellipse(3,-.8,.75,1.1,0,0,TAU);agD_fill(c,'#1b1020');
    line(c,.7,-2.9,4.2,-2,OUT,1);line(c,.8,2.4,4.6,2,OUT,1.1);poly(c,[2.6,2.2,3.3,3.9,3.9,2.1]);fs(c,'#fff',null)}
  /* the horned leather cap (torn, a horn snapped off, in the dark) */
  c.beginPath();c.moveTo(-4.8,.2);c.quadraticCurveTo(-5.4,-5.4,0,-5.6);c.quadraticCurveTo(4.8,-5.4,4.9,-.8);c.quadraticCurveTo(0,-2,-4.8,.2);agD_str(c,OUT,2.2);agD_fill(c,D?'#4a3a34':'#6b4a2a');
  c.beginPath();c.moveTo(-4.9,.3);c.quadraticCurveTo(0,-2.2,5,-.9);agD_str(c,D?'#2a2228':'#4a3020',1.4);
  line(c,-2.6,-4,1.6,-4.8,'rgba(255,230,200,.3)',.8);
  const horn=(x,y,dx,dy,bx,by,snap)=>{const s=snap?.45:1;c.beginPath();c.moveTo(x-1.1,y+.3);c.quadraticCurveTo(x+bx*s-.6,y+by*s,x+dx*s,y+dy*s);c.quadraticCurveTo(x+bx*s+.9,y+by*s+.9,x+1.1,y-.1);c.closePath();agD_str(c,OUT,1.6);agD_fill(c,D?BONE2:'#e8dcc0');
    if(!snap){c.beginPath();c.ellipse(x+dx*.82,y+dy*.82,1,.8,0,0,TAU);agD_fill(c,D?'#6a6050':'#8a7a5a')}};
  horn(-3,-4,-4.4,-4.4,-4.2,-1,false);horn(2,-4.6,3.8,-4.4,.4,-3.8,D);
  ear(.2,.6,skin);
  c.restore();
  if(!behind)blade();
  /* the far hand on the reins, the reins down to the collar */
  {const ca=Math.cos(tl),sa=Math.sin(tl),hx=fh[0]*ca-fh[1]*sa,hy=fh[0]*sa+fh[1]*ca;c.restore();c.beginPath();c.moveTo(hx,hy);c.quadraticCurveTo((hx+rein[0])/2,(hy+rein[1])/2+2.5,rein[0],rein[1]);agD_str(c,D?'#6a5a4a':'#3b2a22',1);
    c.beginPath();c.ellipse(hx,hy,1.5,1.5,0,0,TAU);agD_str(c,OUT,1.6);agD_fill(c,skin)}}
NEW_ART.warg=function(c,a,k,t,e,D){c.save();try{agD_warg(c,a,k,t,e,D)}finally{c.restore()}};

/* =====================================================================================================
   2. CAVE TROLL. Huge and hunched, long arms, warty hide with moss and stones grown into its back, a tree-trunk club. A slow, heavy stomp;
   k = a huge overhead smash. e.regen (0..1): it mends (the wounds glow green and close). Dead: the Grave troll, a stitched corpse with a
   femur for a club; e.regen pulls its stitches tight in a red glow.
   ===================================================================================================== */
/* a gash in the hide; as it mends (rg) it glows green, narrows and knits */
function agD_wound(c,x,y,ang,len,rg){const wd=1-.6*rg;c.save();c.translate(x,y);c.rotate(ang);
  if(rg>0){c.beginPath();c.ellipse(0,0,len/2+1.8,1.9+1.1*wd,0,0,TAU);agD_fill(c,`rgba(150,255,120,${.38*rg})`)}
  c.beginPath();c.ellipse(0,0,len/2*(1-.25*rg),1.3*wd,0,0,TAU);agD_str(c,OUT,1);agD_fill(c,rg>.5?'#7a2a20':'#8e1b1f');
  c.beginPath();c.ellipse(0,-.2*wd,len/2*.6*(1-.25*rg),.45*wd,0,0,TAU);agD_fill(c,rg>0?`rgba(210,255,160,${.85*rg})`:'#c8443a');
  if(rg>0){c.beginPath();for(let i=-1;i<=1;i++){c.moveTo(i*len*.22,-1.7);c.lineTo(i*len*.22,1.7)}agD_str(c,`rgba(180,255,150,${.9*rg})`,.75)}
  c.restore()}
function agD_troll(c,a,k,t,e,D){const E=e||{},rg=clamp(+E.regen||0,0,1),sw=swing(k),walk=a!==0,br=Math.sin(t*1.9);
  const skin=D?ROT:'#8fa08a',skin2=D?ROT2:'#66755f',skinF=D?'#5f6a52':'#71806b',lite=D?ROT3:'#b3c09f',belly=D?'#9aa088':'#b0b89c',wart=D?'#4e583f':'#5a6a4e';
  /* the walk: near foot ahead when sin a > 0; the body sinks as each foot lands */
  const s=Math.sin(a),co=Math.cos(a),bob=walk?1.5-2.4*Math.pow(Math.abs(co),1.3):.35*br,sway=walk?.035*s:0,lean=sw*.12-(k>0&&k<.3?Math.sin(k/.3*Math.PI)*.1:0);
  const nf=[walk?3+7*s:4,walk?-4.5*Math.pow(Math.max(0,co),1.5):0],ff=[walk?-6-7*s:-7,walk?-4.5*Math.pow(Math.max(0,-co),1.5):0];
  const hipN=[1,-19+bob],hipF=[-6,-19.5+bob];
  /* the smash: arm direction A (from straight down, + forward) and the club's angle */
  const K=agD_keys([[0,.64,11.8,-2.18],[.3,3.3,18.6,-3.75],[.5,1.05,19.4,.62],[.64,.95,19,.72],[1,.64,11.8,-2.18]],k),A=K[0]+(walk?.06*s:.03*br),AR=K[1],CA=K[2]+(walk?.05*s:.02*br);
  const legT=(hip,ft,far)=>{const fx=ft[0],fy=ft[1]-2.6,j=agD_ik(hip[0],hip[1],fx,fy,9.4,9,-1),col=far?skinF:skin;
    const shp=(o,dr)=>{c.beginPath();agD_cap(c,[hip[0]+o,hip[1]-o,j[0]+o,j[1]-o,j[2]+o,j[3]-o],[5.4-dr,4.2-dr,3.6-dr])};
    shp(0,0);agD_str(c,OUT,2.8);if(far)agD_fill(c,col);else{agD_fill(c,skin2);shp(.9,1);agD_fill(c,col);line(c,j[0]+1.8,j[1]-2.6,j[0]+2.6,j[1]+.6,'rgba(255,255,240,.3)',1)}
    if(D&&!far){c.beginPath();c.moveTo(j[0]-2.6,j[1]+2.4);c.lineTo(j[0]+2.8,j[1]+1.8);agD_str(c,'#2a2228',1);for(let i=0;i<3;i++)line(c,j[0]-1.8+i*2,j[1]+1.2,j[0]-1.6+i*2,j[1]+3.2,BONE2,.8)}
    /* a wide foot, three toes and their nails */
    const px=j[2],py=ft[1];c.beginPath();c.ellipse(px+2.6,py-2.2,6.4,3,0,0,TAU);for(const q of[[7.4,-1.4,2],[5.6,-.6,1.9],[3.4,-.2,1.8]]){c.moveTo(px+q[0]+q[2],py+q[1]);c.ellipse(px+q[0],py+q[1],q[2],q[2]*.9,0,0,TAU)}agD_str(c,OUT,2.6);agD_fill(c,col);
    c.beginPath();for(const q of[[9,-1.6],[7.2,-.6],[5,-.1]]){c.moveTo(px+q[0]+.9,py+q[1]);c.ellipse(px+q[0],py+q[1],.9,.7,0,0,TAU)}agD_fill(c,D?BONE2:'#ddd2b6');
    if(!far){c.beginPath();c.ellipse(px+1,py-3.6,3,1,0,0,TAU);agD_fill(c,'rgba(255,255,240,.18)')}};
  c.save();
  /* ---------- the far leg ---------- */
  legT(hipF,ff,true);
  c.save();c.translate(0,bob);c.rotate(sway+lean*.5);
  /* ---------- the body: belly, hunched back, shoulders ---------- */
  const SH=[['e',2,-24,12,10.5,0],['e',-6,-41,13.5,12.5,-.5],['e',8,-36,10.5,9.5,.3],['e',15,-33,7,6,.2]];
  c.beginPath();agD_blob(c,SH);agD_str(c,OUT,3);agD_fill(c,skin);
  c.save();c.beginPath();agD_blob(c,SH);c.clip();
  c.beginPath();c.ellipse(4,-21,8.5,6.5,.2,0,TAU);agD_fill(c,belly);
  c.beginPath();c.ellipse(-12,-25,9,15,.3,0,TAU);agD_fill(c,'rgba(30,40,28,.3)');c.beginPath();c.ellipse(0,-12,15,4.5,0,0,TAU);agD_fill(c,'rgba(30,40,28,.25)');
  c.beginPath();c.ellipse(-3,-49,8,3.5,-.35,0,TAU);agD_fill(c,'rgba(255,255,240,.16)');
  if(D){/* stitched patches of other corpses */
    c.beginPath();c.moveTo(-6,-34);c.quadraticCurveTo(2,-37,9,-30);c.lineTo(10,-20);c.quadraticCurveTo(2,-15,-5,-19);c.closePath();agD_fill(c,'#8a8296');
    c.beginPath();c.moveTo(-17,-38);c.quadraticCurveTo(-10,-44,-2,-42);c.lineTo(-4,-34);c.quadraticCurveTo(-11,-30,-17,-33);c.closePath();agD_fill(c,'#6a7656')}
  c.restore();
  /* belly folds, the line of the chest */
  c.strokeStyle=agD_C(D?'rgba(30,20,25,.45)':'rgba(40,50,35,.45)');c.lineWidth=1.1;c.lineCap='round';c.beginPath();c.moveTo(-6,-19);c.quadraticCurveTo(2,-15,10,-19);c.moveTo(2,-33);c.quadraticCurveTo(8,-31,13,-34);c.moveTo(-14,-30);c.quadraticCurveTo(-11,-26,-12,-21);c.stroke();
  /* warts */
  {const WS=[[-10,-34,1.3],[-6,-28,1],[8,-26,1.1],[-15,-40,1.1],[11,-41,1],[-2,-45,.9],[5,-20,.9]];c.beginPath();for(const w of WS){c.moveTo(w[0]+w[2],w[1]);c.ellipse(w[0],w[1],w[2],w[2]*.9,0,0,TAU)}agD_str(c,'rgba(43,33,48,.5)',.7);agD_fill(c,wart);c.beginPath();for(const w of WS){c.moveTo(w[0]-w[2]*.3+w[2]*.35,w[1]-w[2]*.35);c.ellipse(w[0]-w[2]*.3,w[1]-w[2]*.35,w[2]*.35,w[2]*.3,0,0,TAU)}agD_fill(c,'rgba(255,255,240,.35)')}
  if(D){/* the seams (red-hot and pulled tight when it mends), a split showing ribs, grave dirt and roots on the back, a broken headstone */
    const gap=1.4*(1-rg);
    const seam=(P)=>{c.beginPath();c.moveTo(P[0],P[1]);for(let i=2;i<P.length;i+=2)c.lineTo(P[i],P[i+1]);if(rg>0){agD_str(c,`rgba(255,60,40,${.35*rg})`,3.6+gap);agD_str(c,`rgba(255,120,80,${.6*rg})`,1.6)}agD_str(c,'#3a0709',.9+gap*.8);
      c.strokeStyle=agD_C(rg>.2?`rgb(255,${170-rg*90|0},${130-rg*80|0})`:'#d8ccb0');c.lineWidth=.8;c.beginPath();for(let i=0;i+3<P.length;i+=2){for(let u=.25;u<1;u+=.5){const x=lerp(P[i],P[i+2],u),y=lerp(P[i+1],P[i+3],u),dx=P[i+2]-P[i],dy=P[i+3]-P[i+1],l=Math.hypot(dx,dy)||1,nx=-dy/l*(1.4+gap*.6),ny=dx/l*(1.4+gap*.6);c.moveTo(x-nx,y-ny);c.lineTo(x+nx,y+ny)}}c.stroke()};
    seam([-6,-34,2,-36.4,9,-30]);seam([-5,-19,2,-15.6,10,-20]);seam([-17,-38,-10,-43.4,-2,-42]);seam([-4,-34,-11,-30.6,-17,-33]);
    c.beginPath();c.ellipse(-8,-24,4.2,3.4,.2,0,TAU);agD_str(c,OUT,1.4);agD_fill(c,'#2a0a0e');for(let i=0;i<3;i++){c.beginPath();c.moveTo(-11.2,-26.4+i*2.2);c.quadraticCurveTo(-8,-27.4+i*2.2,-4.8,-25.4+i*2);agD_str(c,OUT,2.2);agD_str(c,BONE,1.1)}drip(c,-7,-21,3,1)}
  /* the back: moss and stones (grave dirt, roots and a broken headstone in the dark) */
  {const mossC=D?'#5a4636':'#5f8f3a',moss2=D?'#6e5440':'#80b04c',mossD=D?'#3e3026':'#3f6a2a';
    const clumps=[[-15,-46.5,5.6,3.4],[-7,-52,6.6,3.6],[1.5,-50.5,5.4,3.2],[-19,-38.5,3.6,4.4]];
    c.beginPath();for(const m of clumps){c.moveTo(m[0]+m[2],m[1]);c.ellipse(m[0],m[1],m[2],m[3],0,0,TAU)}agD_str(c,OUT,2.4);agD_fill(c,mossC);
    if(D){c.save();c.translate(-3,-56);c.rotate(.22);rr(c,-4,-9,8,11,3.6);fs(c,'#7a7582',OUT,1.4);rr(c,-4,-9,3,11,2);agD_fill(c,'rgba(255,255,255,.12)');line(c,-1.6,-5,1.6,-5,OUT,1);line(c,0,-6.6,0,-2.6,OUT,1);
        c.beginPath();c.moveTo(4,-9);c.lineTo(1.5,-5.5);c.lineTo(4,-3.5);agD_str(c,OUT,1);c.restore();drawSkull(c,-14,-50,.36);
      c.strokeStyle=agD_C('#6b4a2a');c.lineWidth=1.1;c.beginPath();for(const r of[[-19,-42,-22,-34,-21,-28],[-10,-49,-13,-44,-12,-40],[4,-48,6,-43,5,-38]]){c.moveTo(r[0],r[1]);c.quadraticCurveTo(r[2]+Math.sin(t*1.5+r[0])*.6,r[3],r[4],r[5])}c.stroke()}
    else{const stones=[[-11,-50.5,4.4,3.4,'#a3a1aa'],[-2.5,-55,5,4,'#918f99'],[5,-51.5,3.2,2.6,'#adabb3'],[-19,-43.5,3,2.6,'#8d8b95']];
      for(const st of stones){c.beginPath();c.ellipse(st[0],st[1],st[2],st[3],.15,0,TAU);agD_str(c,OUT,2.4);agD_fill(c,st[4]);c.beginPath();c.ellipse(st[0]-st[2]*.3,st[1]-st[3]*.35,st[2]*.45,st[3]*.32,.15,0,TAU);agD_fill(c,'rgba(255,255,255,.35)');
        c.beginPath();c.ellipse(st[0]+st[2]*.25,st[1]+st[3]*.45,st[2]*.7,st[3]*.35,.15,0,TAU);agD_fill(c,'rgba(30,25,45,.22)')}
      line(c,-3.8,-57,-1.2,-53.6,'rgba(43,33,48,.5)',.8)}
    /* moss in front of the stones, hanging strands, grass and toadstools */
    c.beginPath();for(const m of[[-12,-47.5,4.2,1.8],[-1,-51.6,4.6,1.8],[5.5,-49,2.6,1.4],[-18,-41,2.4,1.6]]){c.moveTo(m[0]+m[2],m[1]);c.ellipse(m[0],m[1],m[2],m[3],0,0,TAU)}agD_str(c,OUT,2);agD_fill(c,mossC);
    c.fillStyle=agD_C(moss2);for(const m of[[-13,-48.4,2.4,.9],[-2,-52.6,2.6,.9],[-16,-47.6,2,.8],[-8,-53.4,2.6,1]]){c.beginPath();c.ellipse(m[0],m[1],m[2],m[3],0,0,TAU);c.fill()}
    c.strokeStyle=agD_C(mossD);c.lineWidth=1.2;c.beginPath();for(const h of[[-20,-36,4],[-17,-37,5.5],[-14,-40,3.5],[6,-48,3]]){const w=Math.sin(t*2.2+h[0])*.8+(walk?s*1.2:0);c.moveTo(h[0],h[1]);c.quadraticCurveTo(h[0]-.6+w*.5,h[1]+h[2]*.6,h[0]-1+w,h[1]+h[2])}c.stroke();
    if(!D){c.strokeStyle=agD_C('#7fb04a');c.lineWidth=1;c.beginPath();for(const g of[[-9,-55],[-7.5,-55.4],[3,-53],[-17,-49]]){c.moveTo(g[0],g[1]+1.5);c.quadraticCurveTo(g[0]-.5,g[1]-1.5,g[0]-1.6+Math.sin(t*2+g[0])*.6,g[1]-3)}c.stroke();
      for(const m of[[-5.5,-56.5,.9],[7.5,-50.5,.7]]){c.save();c.translate(m[0],m[1]);c.scale(m[2],m[2]);rr(c,-.8,-3,1.6,3,.6);fs(c,'#efe6cf',OUT,.8);c.beginPath();c.arc(0,-3,2.6,Math.PI,0);c.closePath();fs(c,'#c8443a',OUT,.9);c.fillStyle=agD_C('#fff');c.beginPath();c.ellipse(-.9,-4,.5,.5,0,0,TAU);c.fill();c.restore()}}}
  /* ---------- wounds: they glow green and close as it mends ---------- */
  if(!D){agD_wound(c,-13,-32,1,6.2,rg);agD_wound(c,-5,-22.5,.25,5,rg)}
  /* ---------- the loincloth and the belt ---------- */
  {const fl=walk?Math.sin(a*2)*.8:Math.sin(t*1.5)*.3;
    c.beginPath();c.moveTo(-8,-18.6);c.quadraticCurveTo(1,-15.6,10,-19.6);c.lineTo(9,-9+fl);c.lineTo(6.5,-10.5);c.lineTo(4.4,-7.6+fl);c.lineTo(1.6,-10);c.lineTo(-1.2,-7.2+fl*.6);c.lineTo(-4,-10);c.lineTo(-6.8,-8.6);c.closePath();agD_str(c,OUT,2.6);agD_fill(c,D?RAG:'#8a6a48');
    c.beginPath();c.moveTo(-8,-18.4);c.lineTo(-6.8,-8.6);c.lineTo(-4,-10);c.lineTo(-3.4,-17);c.closePath();agD_fill(c,'rgba(40,20,10,.25)');if(!D){c.beginPath();for(const q of[[2,-14],[6,-12.5],[-2,-12]]){c.moveTo(q[0]+1.2,q[1]);c.ellipse(q[0],q[1],1.2,.9,0,0,TAU)}agD_fill(c,'#6b4a2a')}
    c.beginPath();c.moveTo(-9.5,-19.5);c.quadraticCurveTo(1,-16,11.5,-20.6);agD_str(c,OUT,3.6);agD_str(c,D?'#5a4a40':'#b89360',2);
    c.strokeStyle=agD_C(D?'#3a3030':'#8a6a3a');c.lineWidth=.7;c.beginPath();for(let i=0;i<7;i++){const x=-8+i*3,y=-19+Math.sin((i/7)*Math.PI)*-2.4+(i/7)*-.6;c.moveTo(x,y-.9);c.lineTo(x+1.2,y+.9)}c.stroke();
    if(D)drawSkull(c,10.4,-20.4,.3);else{c.beginPath();c.ellipse(10.4,-20.4,1.8,1.6,0,0,TAU);agD_str(c,OUT,1);agD_fill(c,'#efe6cf')}}
  /* ---------- the far arm, hanging long in front of the belly, knuckles near the ground ---------- */
  {const sh=[8,-35],hn=[18+(walk?-4.5*s:0),-8.5+(walk?Math.abs(s)*-1.5:br*.4)-sw*3],j=agD_ik(sh[0],sh[1],hn[0],hn[1],13.5,11.5,1);
    c.beginPath();agD_cap(c,[sh[0],sh[1],j[0],j[1],j[2],j[3]],[5,3.8,3.4]);agD_str(c,OUT,2.8);agD_fill(c,skinF);
    if(D){line(c,lerp(j[0],j[2],.2),lerp(j[1],j[3],.2),lerp(j[0],j[2],.75),lerp(j[1],j[3],.75),OUT,3.4);line(c,lerp(j[0],j[2],.2),lerp(j[1],j[3],.2),lerp(j[0],j[2],.75),lerp(j[1],j[3],.75),BONE2,2)}
    c.beginPath();c.ellipse(j[2]+1,j[3]+2.4,4.6,4,0,0,TAU);agD_str(c,OUT,2.6);agD_fill(c,skinF);
    c.beginPath();for(let i=0;i<3;i++){c.moveTo(j[2]+4.5+i*.2,j[3]+.8+i*2);c.ellipse(j[2]+3+i*.2,j[3]+.8+i*2,1.5,1.2,0,0,TAU)}agD_str(c,OUT,1.4);agD_fill(c,skinF)}
  c.restore();
  /* ---------- the near leg ---------- */
  legT(hipN,nf,false);
  /* ---------- the head: low and forward, a heavy brow, small eyes, a bulb nose, an underbite of tusks ---------- */
  c.save();c.translate(0,bob);c.rotate(sway+lean);c.translate(25.5,-30.5+sw*2);c.rotate(-.04+sw*.14+(walk?.03*co:.02*br));c.scale(1.1,1.1);
  {const jw=walk?.06*Math.abs(s):.04*(1+br);
    const tusk=(x,h,snap)=>{const hh=snap?h*.45:h;c.beginPath();c.moveTo(x-1.6,-.6);c.quadraticCurveTo(x-1.4,-hh*.6,x+.9,-hh);c.quadraticCurveTo(x+.9,-hh*.45,x+1.6,-.6);c.closePath();agD_str(c,OUT,1.6);agD_fill(c,D?BONE:'#f1e8d0');
      c.beginPath();c.moveTo(x-.6,-1);c.quadraticCurveTo(x-.5,-hh*.55,x+.6,-hh*.85);agD_str(c,'rgba(255,255,255,.6)',.6);if(snap)line(c,x-.8,-hh+.2,x+1.2,-hh+.7,OUT,.8)};
    /* a long drooping ear */
    c.beginPath();c.moveTo(-4,-3.6);c.quadraticCurveTo(-9,-3.4,-12.4,.8+(walk?s*.8:Math.sin(t*1.3)*.4));c.quadraticCurveTo(-8,1.4,-3.6,2);c.closePath();agD_str(c,OUT,2.4);agD_fill(c,skin2);
    c.beginPath();c.moveTo(-5,-1.8);c.quadraticCurveTo(-8,-1.4,-10,.4);agD_str(c,D?'#3a2020':'rgba(120,70,70,.6)',1);
    if(D){c.beginPath();c.moveTo(-10.4,.2);c.lineTo(-9,-.8);c.lineTo(-8.6,1);agD_str(c,'#2a2228',.8)}
    /* the jaw, jutting in an underbite */
    c.save();c.translate(-.5,2.6);c.rotate(jw+sw*.22);c.beginPath();c.moveTo(-3.6,-1.6);c.lineTo(10.6,-1.4);c.quadraticCurveTo(12,2.6,9.6,5.4);c.quadraticCurveTo(2,7.6,-4,4);c.closePath();agD_str(c,OUT,2.6);agD_fill(c,skin);
    c.beginPath();c.moveTo(-2.6,3.4);c.quadraticCurveTo(3,6.6,9.4,4.4);agD_str(c,'rgba(30,40,28,.35)',1.8);
    if(D){c.beginPath();c.moveTo(2.4,-1.2);c.lineTo(9.8,-1);c.quadraticCurveTo(10.8,2,9,4.2);c.lineTo(3.4,4);c.closePath();agD_fill(c,BONE2);line(c,3.4,-1,3.6,3.8,OUT,.8);line(c,6.4,-1,6.6,4,OUT,.7)}
    c.restore();
    /* the skull, shaded under; the heavy brow */
    c.beginPath();c.ellipse(1,-1.4,7.8,6.6,0,0,TAU);agD_str(c,OUT,2.8);agD_fill(c,skin);
    c.beginPath();c.ellipse(1,-1.4,7.8,6.6,0,Math.PI*.4,Math.PI*1.3);c.quadraticCurveTo(-4,0,0,5.1);agD_fill(c,'rgba(30,40,28,.3)');c.beginPath();c.ellipse(1.6,-6,4,1.4,0,0,TAU);agD_fill(c,'rgba(255,255,240,.2)');
    c.beginPath();c.ellipse(4.6,-1.8,4,2,-.05,0,TAU);agD_fill(c,'rgba(30,22,34,.55)');
    /* small eyes in the shadow of the brow (one red, one sewn shut, in the dark) */
    if(D){zeye(c,6.2,-1.7,1.05);c.strokeStyle=agD_C('#2a2228');c.lineWidth=.9;c.beginPath();c.moveTo(1.8,-2.6);c.lineTo(3.6,-.8);c.moveTo(3.6,-2.6);c.lineTo(1.8,-.8);c.stroke()}
    else{c.beginPath();c.ellipse(6,-1.7,1.5,1.15,0,0,TAU);agD_fill(c,'#ffd23a');c.beginPath();c.ellipse(6.4,-1.6,.55,.85,0,0,TAU);agD_fill(c,'#1b1020');c.beginPath();c.ellipse(2.6,-1.8,1.15,.95,0,0,TAU);agD_fill(c,'#e8b830');c.beginPath();c.ellipse(2.9,-1.7,.45,.7,0,0,TAU);agD_fill(c,'#1b1020')}
    c.beginPath();c.moveTo(-1.6,-5.4);c.quadraticCurveTo(4,-7.6,9.2,-4.2);c.lineTo(8.6,-2.6);c.quadraticCurveTo(4,-4.6,-.6,-3.2);c.closePath();agD_str(c,OUT,1.8);agD_fill(c,skin2);
    /* the bulb nose, the mouth line */
    c.beginPath();c.ellipse(9.4,.4,3.3,2.7,.2,0,TAU);agD_str(c,OUT,1.9);agD_fill(c,D?skin2:'#9cad92');c.beginPath();c.ellipse(10.4,1.5,.9,.55,0,0,TAU);agD_fill(c,OUT);c.beginPath();c.ellipse(8.6,-.6,1.1,.7,0,0,TAU);agD_fill(c,'rgba(255,255,240,.32)');
    c.beginPath();c.moveTo(2.6,2.8);c.quadraticCurveTo(5,3.6,7.4,3);agD_str(c,OUT,1);
    c.save();c.translate(-.5,2.6);c.rotate(jw+sw*.22);tusk(8.6,7.6,false);tusk(3.4,5,D);c.restore();
    for(const w of[[-2.4,-5,.85],[-4.6,-.4,.95],[1,2.6,.75],[-1,-2.6,.6]]){c.beginPath();c.ellipse(w[0],w[1],w[2],w[2],0,0,TAU);agD_fill(c,wart)}
    /* lank hair (roots, in the dark) */
    c.strokeStyle=agD_C(D?'#6b4a2a':'#3b3a2e');c.lineWidth=1.1;c.beginPath();for(let i=0;i<4;i++){const x=-4+i*2.2,w=Math.sin(t*2+i)*.5;c.moveTo(x,-7.2+Math.abs(i-1.5)*.4);c.quadraticCurveTo(x-2,-8.2,x-3.8+w,-5.6+i*.3)}c.stroke()}
  c.restore();
  /* ---------- the near arm and the club ---------- */
  c.save();c.translate(0,bob);c.rotate(sway+lean);
  {const sh=[4.5,-41],hx=sh[0]+Math.sin(A)*AR,hy=sh[1]+Math.cos(A)*AR,j=agD_ik(sh[0],sh[1],hx,hy,11,9.2,1);
    /* the smear of the swing */
    if(k>.32&&k<.62){const u=(k-.32)/.3,c0=lerp(-3.7,.5,Math.max(0,u-.45)),c1=lerp(-3.7,.5,u);c.beginPath();c.arc(sh[0],sh[1],40,c0-1.1,c1-1.1);agD_str(c,D?'rgba(255,80,60,.35)':'rgba(255,255,255,.5)',7*(1-Math.abs(u-.55)))}
    c.save();c.translate(j[2],j[3]);c.rotate(CA);
    if(D){/* a giant's femur, nails driven through the knob */
      c.beginPath();agD_cap(c,[-3,0,24,0],[2.2,2.8]);c.moveTo(-1.5,-2.8);c.ellipse(-4,-2.6,2.8,2.8,0,0,TAU);c.moveTo(-1.5,2.8);c.ellipse(-4,2.4,2.6,2.6,0,0,TAU);c.moveTo(28,-3.6);c.ellipse(26,-3.4,4,3.6,0,0,TAU);c.moveTo(29,3.4);c.ellipse(27,3,3.6,3.4,0,0,TAU);
      agD_str(c,OUT,2.8);agD_fill(c,BONE);line(c,2,-1.2,22,-1.6,'rgba(255,255,255,.45)',1);line(c,4,1.4,20,1.8,'rgba(120,100,80,.4)',1);
      c.beginPath();c.moveTo(12,-2.4);c.lineTo(14,.6);c.lineTo(13,2.6);agD_str(c,OUT,.9);for(const n of[[25,-6.6,-.4],[29,-1.4,.2],[26,6,.5]]){c.save();c.translate(n[0],n[1]);c.rotate(n[2]);line(c,0,0,0,-3.6,OUT,1.8);line(c,0,0,0,-3.6,'#8a8f98',.8);c.restore()}drip(c,27,5,3,1)}
    else{/* a young tree, torn up: bark, a knot, a broken branch with leaves, the cut end */
      c.beginPath();c.moveTo(-4,-2.2);c.quadraticCurveTo(10,-2.8,22,-5.4);c.quadraticCurveTo(27,-6.8,29.4,-5.2);c.quadraticCurveTo(31,0,29.4,5.4);c.quadraticCurveTo(26,6.8,22,5.6);c.quadraticCurveTo(10,3,-4,2.2);c.quadraticCurveTo(-5.4,0,-4,-2.2);c.closePath();
      c.moveTo(16.5,-4.2);c.lineTo(15,-11);c.lineTo(17.6,-11.4);c.lineTo(19.6,-4.6);c.closePath();agD_str(c,OUT,2.8);agD_fill(c,'#8a6038');
      c.save();c.beginPath();c.moveTo(-4,0);c.quadraticCurveTo(10,1.4,22,1.6);c.quadraticCurveTo(28,1.4,30,0);c.lineTo(30,7);c.lineTo(-4,4);c.closePath();agD_fill(c,'rgba(40,20,10,.3)');c.restore();
      c.strokeStyle=agD_C('rgba(40,22,10,.6)');c.lineWidth=.9;c.beginPath();for(const b of[[2,-1,9,-1.6],[6,1,14,1.6],[12,-2.4,20,-3.6],[18,2.6,26,3.4],[21,-1,27,-1.6]]){c.moveTo(b[0],b[1]);c.quadraticCurveTo((b[0]+b[2])/2,b[1]+.8,b[2],b[3])}c.stroke();
      c.beginPath();c.ellipse(10,-.8,1.6,1.1,0,0,TAU);agD_str(c,OUT,1);agD_fill(c,'#4a3220');
      c.beginPath();c.ellipse(29.6,0,1.9,5.3,0,0,TAU);agD_str(c,OUT,1.6);agD_fill(c,'#d8b07a');c.strokeStyle=agD_C('rgba(120,70,30,.6)');c.lineWidth=.6;c.beginPath();c.ellipse(29.6,0,1,3,0,0,TAU);c.stroke();
      for(const l of[[16,-11.4,-.8],[18.4,-11.2,.5]]){const w=Math.sin(t*3+l[0])*.25;c.save();c.translate(l[0],l[1]);c.rotate(l[2]+w);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(1.6,-2.2,0,-4.6);c.quadraticCurveTo(-1.6,-2.2,0,0);agD_str(c,OUT,1.6);agD_fill(c,'#6fb352');c.restore()}}
    c.restore();
    /* the arm: a huge shoulder, a thick forearm, the fist round the handle */
    c.beginPath();agD_cap(c,[sh[0],sh[1],j[0],j[1]],[6.2,4.3]);agD_str(c,OUT,3);agD_fill(c,skin2);c.beginPath();agD_cap(c,[sh[0]+1,sh[1]-.8,j[0]+1,j[1]-.8],[5.1,3.3]);agD_fill(c,skin);
    line(c,sh[0]+.8,sh[1]-3.8,lerp(sh[0],j[0],.55)+2.8,lerp(sh[1],j[1],.55)-1.4,'rgba(255,255,240,.32)',1.3);
    if(!D)agD_wound(c,lerp(sh[0],j[0],.5)+.6,lerp(sh[1],j[1],.5),Math.atan2(j[1]-sh[1],j[0]-sh[0])+1.2,4.4,rg);
    c.beginPath();agD_cap(c,[j[0],j[1],j[2],j[3]],[4.6,3.4]);agD_str(c,OUT,2.8);agD_fill(c,skin2);{const fa=Math.atan2(j[3]-j[1],j[2]-j[0]),nx=Math.sin(fa),ny=-Math.cos(fa);c.beginPath();agD_cap(c,[j[0]+nx*.9,j[1]+ny*.9,j[2]+nx*.9,j[3]+ny*.9],[3.6,2.5]);agD_fill(c,skin);
      line(c,lerp(j[0],j[2],.15)+nx*2.2,lerp(j[1],j[3],.15)+ny*2.2,lerp(j[0],j[2],.8)+nx*2,lerp(j[1],j[3],.8)+ny*2,'rgba(255,255,240,.3)',1.1)}
    {const bx0=lerp(j[0],j[2],.5),by0=lerp(j[1],j[3],.5),bx1=lerp(j[0],j[2],.86),by1=lerp(j[1],j[3],.86);c.beginPath();agD_cap(c,[bx0,by0,bx1,by1],[4.3,3.9]);agD_str(c,OUT,2.2);agD_fill(c,D?RAG:'#7a5230');
      const fa=Math.atan2(by1-by0,bx1-bx0),nx=-Math.sin(fa),ny=Math.cos(fa);line(c,bx0+nx*3.6,by0+ny*3.6,bx1+nx*3.2,by1+ny*3.2,D?'rgba(0,0,0,.25)':'rgba(40,20,10,.35)',1.4);
      if(D){line(c,bx0-nx*3,by0-ny*3,bx1+nx*3,by1+ny*3,'#2a2228',.8)}else for(let i=0;i<3;i++){const u=.2+i*.3;c.beginPath();c.ellipse(lerp(bx0,bx1,u)-nx*1.4,lerp(by0,by1,u)-ny*1.4,.75,.75,0,0,TAU);agD_fill(c,'#cfd4dc')}}
    for(const w of[[.35,1.2],[.7,-.8]]){c.beginPath();c.ellipse(lerp(sh[0],j[0],w[0])+w[1],lerp(sh[1],j[1],w[0])+1,.9,.9,0,0,TAU);agD_fill(c,wart)}
    if(D){const mx=lerp(j[0],j[2],.5),my=lerp(j[1],j[3],.5);c.beginPath();c.ellipse(mx,my,2.6,1.6,Math.atan2(j[3]-j[1],j[2]-j[0]),0,TAU);agD_fill(c,MEAT);line(c,mx-1.6,my,mx+1.6,my,BONE,1.2)}
    c.save();c.translate(j[2],j[3]);c.rotate(CA);c.beginPath();c.ellipse(-.3,0,4.8,4.9,0,0,TAU);agD_str(c,OUT,2.6);agD_fill(c,skin);for(let i=0;i<3;i++){c.beginPath();c.moveTo(1.2+i*.2,-3+i*2.2);c.lineTo(3.4,-2.6+i*2.2);agD_str(c,'rgba(30,40,28,.5)',.8)}c.restore();
    /* dust where the club lands */
    if(k>.48&&k<.85){const u=(k-.48)/.37,gx=j[2]+Math.cos(CA)*29,gy=0;for(let i=0;i<6;i++){const g=i*TAU/6+.4,r=4+u*12;c.beginPath();c.ellipse(gx+Math.cos(g)*r,gy-1+Math.sin(g)*r*.3-u*3,3+u*3,2+u*2,0,0,TAU);agD_fill(c,D?`rgba(90,60,60,${.55*(1-u)})`:`rgba(210,195,160,${.65*(1-u)})`)}}}
  c.restore();
  /* ---------- a puff of dust under each foot as it stamps down ---------- */
  if(walk){const ph=((a/TAU)%1+1)%1;for(const f of[[.25,nf],[.75,ff]]){const u=((ph-f[0])%1+1)%1/.3;if(u>=1)continue;c.beginPath();for(let i=-1;i<=1;i+=2){const x=f[1][0]+2.6+i*(7+u*8),r=2.3+u*3.4;c.moveTo(x+r,-1-u*2.6);c.ellipse(x,-1-u*2.6,r,r*.62,0,0,TAU)}agD_fill(c,D?`rgba(90,66,70,${.6*(1-u)})`:`rgba(226,214,180,${.72*(1-u)})`)}}
  /* ---------- it mends: a glow, leaves and sparks drifting up (red embers in the dark) ---------- */
  if(rg>0){glow(c,0,-34,30,D?'255,60,40':'140,255,110',.22*rg);
    for(let i=0;i<7;i++){const u=(t*.55+i/7)%1,x=-16+((i*37)%32)+Math.sin(t*1.7+i*2)*2.5,y=-14-u*44,al=rg*Math.sin(Math.PI*u);if(al<.04)continue;
      if(D){c.beginPath();c.ellipse(x,y,.9,.9,0,0,TAU);agD_fill(c,`rgba(255,${90+i*12},60,${al})`)}
      else if(i%2){c.save();c.translate(x,y);c.rotate(t*2+i);c.globalAlpha*=al;c.beginPath();c.moveTo(0,-2.4);c.quadraticCurveTo(1.9,0,0,2.4);c.quadraticCurveTo(-1.9,0,0,-2.4);agD_str(c,'#2f5a22',.7);agD_fill(c,'#8fdc5a');c.restore()}
      else agD_spark(c,x,y,2,`rgba(220,255,180,${al})`)}}
  c.restore()}
NEW_ART.troll=function(c,a,k,t,e,D){c.save();try{agD_troll(c,a,k,t,e,D)}finally{c.restore()}};

/* =====================================================================================================
   3. RUNEGUARD. A squat orc in rune-carved stone armour, a rune-stone for a shield, a short heavy axe. e.castK (0..1): the ward (the stone goes
   up overhead, the runes blaze at .5, a ring of light runs out along the ground). k = an axe chop over the stone. Dead: the Ward-wight
   (grave-slab armour, red runes, a tombstone for a shield).
   ===================================================================================================== */
/* rune glyphs as line segments in a -1..1 box */
const agD_GLYPH=[[0,-1,0,1,0,-.6,.6,-1,0,-.1,.6,-.5],[0,1,0,-1,0,-.2,-.6,-.9,0,-.2,.6,-.9],[0,-1,.5,-.3,.5,-.3,0,.3,0,.3,-.5,-.3,-.5,-.3,0,-1,0,.3,-.5,1,0,.3,.5,1],
  [-.4,1,-.4,-1,-.4,-1,.4,-.6,.4,-.6,-.4,-.1,-.4,-.1,.4,1],[0,1,0,-1,0,-1,-.55,-.4,0,-1,.55,-.4],[-.5,-1,.5,1,.5,-1,-.5,1]];
/* add a glyph to a list of segments: g index, centre, size (half height), width scale, rotation */
function agD_rune(L,g,x,y,s,w,r){const G=agD_GLYPH[g],cr=Math.cos(r||0),sr=Math.sin(r||0);for(let i=0;i<G.length;i+=4){const p=[G[i],G[i+1],G[i+2],G[i+3]];
  for(let j=0;j<4;j+=2){const px=p[j]*s*(w||.7),py=p[j+1]*s;p[j]=x+px*cr-py*sr;p[j+1]=y+px*sr+py*cr}L.push(p)}}
/* carve and light a list of segments: a dark cut, a soft halo, a bright core (white-hot as b nears 1) */
function agD_runesDraw(c,L,b,D,lw){if(!L.length)return;lw=lw||1;const path=()=>{c.beginPath();for(const p of L){c.moveTo(p[0],p[1]);c.lineTo(p[2],p[3])}};
  path();agD_str(c,'rgba(25,20,35,.7)',lw*1.9);
  const rgb=D?'255,70,50':'110,215,255';path();agD_str(c,`rgba(${rgb},${.14+.34*b})`,lw*(1.8+2.6*b));
  path();agD_str(c,D?(b>.6?'#ffd0b0':'#ff4a36'):(b>.6?'#eafcff':'#7fe0ff'),lw*(.85+.35*b))}
/* the menhir (origin = the middle of its foot); runes lit by b */
function agD_menhir(c,b,t,D){
  c.beginPath();c.moveTo(-4.6,0);c.lineTo(-5.6,-15);c.quadraticCurveTo(-6,-22.6,-.6,-23.6);c.quadraticCurveTo(5.4,-23.4,5.6,-16);c.lineTo(4.8,0);c.quadraticCurveTo(0,1.2,-4.6,0);c.closePath();
  agD_str(c,OUT,3);agD_fill(c,D?'#7a7684':'#8a8ea0');
  c.save();c.clip();c.beginPath();c.moveTo(1.4,1);c.lineTo(2.2,-16);c.quadraticCurveTo(2,-22,-.6,-24);c.lineTo(8,-24);c.lineTo(8,1);c.closePath();agD_fill(c,D?'rgba(25,15,30,.3)':'rgba(30,30,60,.25)');
  c.beginPath();c.ellipse(-3.4,-18,1.6,4.6,.1,0,TAU);agD_fill(c,'rgba(255,255,255,.18)');
  /* moss (lichen and grave dirt in the dark) creeping up from the foot, chips, a crack */
  c.beginPath();c.ellipse(-2,.4,5.4,2.6,0,0,TAU);c.ellipse(3.2,-.6,3,2.8,0,0,TAU);agD_fill(c,D?'#4e5a3a':'#5f8f3a');c.beginPath();c.ellipse(-2.6,-.6,2.6,1,0,0,TAU);agD_fill(c,D?'#6a7656':'#80b04c');
  if(D){c.beginPath();c.ellipse(1.5,-19,1.6,1.2,0,0,TAU);c.ellipse(-3.6,-9,1.2,1,0,0,TAU);agD_fill(c,'rgba(170,180,120,.55)')}
  c.restore();
  c.beginPath();c.moveTo(3.6,-21.6);c.lineTo(2.2,-18.6);c.lineTo(3.4,-16.4);agD_str(c,'rgba(25,20,35,.6)',.8);
  /* a carved border, then the runes (a cross and a few lines, on the tombstone) */
  const L=[];if(D){L.push([0,-20.5,0,-13.5],[-2.6,-18,2.6,-18]);agD_rune(L,5,-1.2,-8.6,2,.7);L.push([-3,-4,3,-4])}
  else{agD_rune(L,0,0,-18,2.6,.75);agD_rune(L,2,0,-11.2,2.6,.8);agD_rune(L,1,0,-4.6,2.2,.8)}
  c.beginPath();c.moveTo(-3.6,-1.6);c.lineTo(-4.3,-15);c.quadraticCurveTo(-4.4,-21,-.6,-21.8);c.quadraticCurveTo(3.8,-21.6,4,-15.4);c.lineTo(3.4,-1.6);agD_str(c,'rgba(25,20,35,.35)',.8);
  agD_runesDraw(c,L,b,D,1);
  if(D)drawSkull(c,-.6,-1.2,.32)}
function agD_rune_(c,a,k,t,e,D){const E=e||{},ck=clamp(+E.castK||0,0,1),walk=a!==0,br=Math.sin(t*2.2),sw=swing(k);
  const up=agD_sm(ck/.3)*agD_sm((1-ck)/.32),b=Math.max(Math.pow(Math.sin(Math.PI*ck),2),.42+.18*Math.sin(t*2.6)),bz=Math.pow(Math.sin(Math.PI*ck),2);
  const skin=D?'#8f9a8c':'#84c043',skin2=D?'#5f6a5c':'#4b6a2c',st=D?'#7c7888':'#8e8c99',st2=D?'#5c5866':'#6c6a7a',stL=D?'#a29eac':'#b4b2c0';
  const s=Math.sin(a),co=Math.cos(a),bob=walk?Math.abs(s)*-1.4+.6:.3*br,rock=walk?.06*s:0;
  const nf=[walk?2.5+4.2*s:3,walk?-2.6*Math.pow(Math.max(0,co),1.4):0],ff=[walk?-4.5-4.2*s:-5,walk?-2.6*Math.pow(Math.max(0,-co),1.4):0];
  c.save();
  /* ---------- the ward: a ring of light runs out along the ground ---------- */
  if(ck>.25){const u=(ck-.25)/.75,R=10+u*30;for(let i=0;i<2;i++){const r=R-i*6;if(r<6)continue;c.beginPath();c.ellipse(0,0,r,r*.36,0,0,TAU);agD_str(c,D?`rgba(255,70,50,${(1-u)*(.75-i*.3)})`:`rgba(120,220,255,${(1-u)*(.8-i*.3)})`,2.4-i)}
    const L=[];for(let i=0;i<6;i++){const g=i*TAU/6+u*1.2;agD_rune(L,i%6,Math.cos(g)*R,Math.sin(g)*R*.36,1.6,.7)}c.save();c.globalAlpha*=(1-u);agD_runesDraw(c,L,1,D,.8);c.restore()}
  /* ---------- legs: short and thick, stone-shod boots ---------- */
  const legR=(hip,ft,far)=>{const j=agD_ik(hip[0],hip[1],ft[0]-.6,ft[1]-2.4,5.2,5.2,-1),col=far?(D?'#3a3434':'#4a3a2e'):(D?'#4a4444':'#5c4a3a');
    c.beginPath();agD_cap(c,[hip[0],hip[1],j[0],j[1],j[2],j[3]],[3.6,3,2.8]);agD_str(c,OUT,2.6);agD_fill(c,col);
    /* a stone greave over the shin, a boot with a slab toe-cap */
    c.save();c.translate(j[0],j[1]);c.rotate(Math.atan2(j[3]-j[1],j[2]-j[0])-Math.PI/2);rr(c,-2.8,-.6,5.8,6,1.6);fs(c,far?st2:st,OUT,1.3);if(!far){line(c,-1.6,1,1.6,1.4,'rgba(25,20,35,.4)',.8);c.beginPath();c.ellipse(-1.2,.4,1,.6,0,0,TAU);agD_fill(c,'rgba(255,255,255,.2)')}c.restore();
    const px=j[2],py=ft[1];c.beginPath();c.moveTo(px-3.2,py-4.2);c.lineTo(px+3,py-4.4);c.quadraticCurveTo(px+6.8,py-3.6,px+6.6,py);c.lineTo(px-3.6,py);c.closePath();agD_str(c,OUT,2.4);agD_fill(c,far?'#2e2630':'#3b2a22');
    rr(c,px+1.6,py-3.6,5.4,3.6,1.4);fs(c,far?st2:st,OUT,1.1)};
  const hipN=[1.5,-11+bob],hipF=[-4,-11.4+bob];legR(hipF,ff,true);
  c.save();c.translate(0,bob);c.rotate(rock*.5);
  /* the stone's grip point: in front at rest, overhead in the ward */
  const mx=lerp(13.5,4.5,up)+(walk?s*.6:0),my=lerp(-4.5+(walk?Math.abs(s)*-1:0)+sw*1.5,-46,up),mr=lerp(-.04+sw*.08,.06,up)+(up>0?Math.sin(t*9)*.03*bz:0);
  /* ---------- the far arm, up to the stone when it is raised ---------- */
  {const sh=[-5,-28],gx=mx-1,gy=my-(up>.3?-1:11),j=agD_ik(sh[0],sh[1],gx,gy,6.4,6.4,up>.3?-1:1);
    c.beginPath();agD_cap(c,[sh[0],sh[1],j[0],j[1],j[2],j[3]],[3,2.6,2.4]);agD_str(c,OUT,2.4);agD_fill(c,skin2);c.beginPath();c.ellipse(j[2],j[3],2.6,2.6,0,0,TAU);agD_str(c,OUT,1.6);agD_fill(c,skin2)}
  /* ---------- a short hide cape behind (a grave shroud in the dark) ---------- */
  {const w=walk?Math.sin(a*2+1)*1.1+s*.8:Math.sin(t*1.6)*.5;const P=[-7,-32.4,-13.4,-30.6,-16.2+w*.3,-22,-18+w,-12.4,-15.8+w*.9,-14,-14.4+w,-10.6,-12.4+w*.7,-13.4,-10.4+w*.5,-11.4,-9.4,-20];
    poly(c,P);fs(c,D?RAG2:'#6b4a2a',OUT,1.5);c.strokeStyle=agD_C(D?'rgba(120,110,110,.4)':'rgba(220,180,120,.45)');c.lineWidth=.8;c.beginPath();for(let i=0;i<3;i++){c.moveTo(-12.6+i*1.3,-27+i*.6);c.quadraticCurveTo(-13.8+i*1.4+w*.4,-21,-14+i*1.6+w*.8,-15+i)}c.stroke();
    if(D)drip(c,-13+w,-11.6,2,.8)}
  /* ---------- the body: a barrel of stone slabs, a belt, a skirt of stone tablets ---------- */
  {const L=[];
    c.beginPath();c.moveTo(-10.4,-30.4);c.quadraticCurveTo(-1,-34,7.4,-30.8);c.quadraticCurveTo(10.6,-22,8,-13.4);c.quadraticCurveTo(-1,-11.4,-10.2,-13.6);c.quadraticCurveTo(-12.4,-22,-10.4,-30.4);c.closePath();agD_str(c,OUT,3);agD_fill(c,st);
    c.save();c.clip();c.beginPath();c.ellipse(-10,-20,6,12,0,0,TAU);agD_fill(c,'rgba(30,25,50,.28)');c.beginPath();c.ellipse(1,-12,12,3,0,0,TAU);agD_fill(c,'rgba(30,25,50,.25)');c.beginPath();c.ellipse(2,-31,8,2.4,0,0,TAU);agD_fill(c,'rgba(255,255,255,.22)');
      /* the slab joins */
      c.strokeStyle=agD_C('rgba(25,20,35,.55)');c.lineWidth=1.1;c.beginPath();c.moveTo(-3.6,-32);c.lineTo(-4.4,-24.6);c.lineTo(-11,-23.4);c.moveTo(-4.4,-24.6);c.lineTo(-3,-13);c.moveTo(-4.4,-24.6);c.lineTo(9,-23.2);c.stroke();
      c.beginPath();c.moveTo(-.6,-31.6);c.lineTo(8.4,-30.4);c.quadraticCurveTo(10.6,-22,8.4,-15);c.lineTo(-.2,-14.4);c.quadraticCurveTo(1.2,-23,-.6,-31.6);c.closePath();agD_fill(c,'rgba(255,255,255,.12)');c.beginPath();c.moveTo(-.6,-31.6);c.quadraticCurveTo(1.2,-23,-.2,-14.4);agD_str(c,'rgba(25,20,35,.5)',1);
      line(c,-2.4,-30.6,5.4,-30,'rgba(255,255,255,.25)',.9);
      if(D){c.beginPath();c.ellipse(-7,-28,2.2,1.4,0,0,TAU);c.ellipse(5,-16,1.8,1.2,0,0,TAU);agD_fill(c,'rgba(160,175,110,.5)');c.beginPath();c.moveTo(6,-29);c.lineTo(3.4,-26);c.lineTo(5,-24);agD_str(c,'rgba(25,20,35,.6)',.8)}
      else{c.beginPath();c.moveTo(-8,-15);c.lineTo(-6.6,-18);c.lineTo(-8.2,-19.4);agD_str(c,'rgba(25,20,35,.45)',.8)}
    c.restore();
    /* the chest rune (a grave cross on the slab in the dark) */
    if(D){L.push([4.4,-28.4,4.4,-18.6],[1.6,-25.8,7.2,-25.8])}else agD_rune(L,4,4.4,-23,3.6,.8);
    agD_rune(L,3,-7.6,-18.4,2,.7);
    /* the belt with a stone buckle */
    c.beginPath();c.moveTo(-10.8,-15.8);c.quadraticCurveTo(-1,-13.2,8.6,-15.6);agD_str(c,OUT,3.8);agD_str(c,D?'#3a3030':'#5b3a22',2.2);rr(c,1.2,-17.6,4,4,1.2);fs(c,st,OUT,1);
    agD_runesDraw(c,L,b,D,1.1)}
  c.restore();
  /* ---------- the near leg ---------- */
  legR(hipN,nf,false);
  c.save();c.translate(0,bob);c.rotate(rock*.5);
    for(const q of[[-9,-14,5.4],[-3.6,-13.6,5.4],[1.8,-13.6,5.2]]){c.save();c.translate(q[0]+q[2]/2,q[1]);c.rotate((walk?Math.sin(a+q[0]*.2)*.05:0));rr(c,-q[2]/2,0,q[2],6.6,1.6);fs(c,q[0]>0?st:st2,OUT,1.3);
      if(D){line(c,-1,2,1,2,'rgba(25,20,35,.5)',.8);line(c,0,1,0,4,'rgba(25,20,35,.5)',.8)}c.restore()}
  /* ---------- the far pauldron, the head in its stone helm ---------- */
  c.beginPath();c.ellipse(-8,-30.6,5.6,4.2,-.25,0,TAU);agD_str(c,OUT,2.6);agD_fill(c,st2);
  c.save();c.translate(5.6,-34.2+(walk?-Math.abs(s)*.4:br*.2));c.rotate(rock*.4+sw*.06-up*.12);
  {/* jaw and lower tusks; a wight's bare skull in the dark */
    if(D){c.beginPath();c.ellipse(0,0,5.6,5.2,0,0,TAU);agD_str(c,OUT,2.6);agD_fill(c,BONE);c.beginPath();c.moveTo(-2,2.4);c.lineTo(6,2);c.quadraticCurveTo(6.6,5.2,4.6,6.2);c.lineTo(-.6,6);c.closePath();agD_str(c,OUT,2);agD_fill(c,BONE2);
      c.strokeStyle=agD_C(OUT);c.lineWidth=.8;c.beginPath();for(let i=0;i<4;i++){c.moveTo(.6+i*1.4,2.3);c.lineTo(.6+i*1.4,4.2)}c.stroke();
      c.beginPath();c.ellipse(3.4,-.4,1.9,1.7,0,0,TAU);agD_fill(c,'#14101c');c.beginPath();c.ellipse(-.4,-.6,1.4,1.5,0,0,TAU);agD_fill(c,'#14101c');c.beginPath();c.moveTo(5.4,.6);c.lineTo(6.3,2);c.lineTo(5,2.2);c.closePath();agD_fill(c,'#14101c');
      glow(c,3.4,-.4,5.5,'150,210,255',.85);c.beginPath();c.ellipse(3.5,-.4,.85,.85,0,0,TAU);agD_fill(c,'#dff4ff');c.beginPath();c.ellipse(-.3,-.6,.6,.6,0,0,TAU);agD_fill(c,'#bfe6ff');
      for(const x of[1,4.6]){c.beginPath();c.moveTo(x-.9,3);c.quadraticCurveTo(x-.6,-.4,x+.6,-1.6);c.quadraticCurveTo(x+.4,.8,x+.9,3);c.closePath();agD_str(c,OUT,1.2);agD_fill(c,BONE)}}
    else{c.beginPath();c.ellipse(.4,0,5.6,5.1,0,0,TAU);agD_str(c,OUT,2.6);agD_fill(c,skin);
      c.beginPath();c.moveTo(-2.4,1.6);c.lineTo(6.4,1.2);c.quadraticCurveTo(7.2,4.8,5,5.8);c.quadraticCurveTo(1,6.6,-2,4.6);c.closePath();agD_str(c,OUT,2.2);agD_fill(c,skin);
      c.beginPath();c.ellipse(.4,0,5.6,5.1,0,Math.PI*.5,Math.PI*1.2);c.quadraticCurveTo(-3,1,.4,5.1);agD_fill(c,'rgba(40,70,20,.3)');
      c.beginPath();c.ellipse(5.4,-.4,1.6,1.3,.3,0,TAU);agD_str(c,OUT,1.2);agD_fill(c,skin);
      c.beginPath();c.ellipse(3.3,-.5,1.75,1.4,0,0,TAU);agD_fill(c,'#ffe14d');c.beginPath();c.ellipse(3.8,-.4,.7,1,0,0,TAU);agD_fill(c,'#1b1020');line(c,1.6,-2.2,4.8,-1.6,OUT,1);
      c.beginPath();c.moveTo(1.4,1.9);c.quadraticCurveTo(3.6,2.6,6,2.2);agD_str(c,OUT,1);
      for(const x of[2,5]){c.beginPath();c.moveTo(x-.8,2.6);c.quadraticCurveTo(x-.6,.2,x+.5,-1);c.quadraticCurveTo(x+.4,1,x+.8,2.6);c.closePath();agD_str(c,OUT,1.1);agD_fill(c,'#f1e8d0')}}
    /* the stone helm: a heavy cap down to the brow, a crest, a band of runes (cracked open, and a rag hood behind, in the dark) */
    if(D){const w=walk?Math.sin(t*6)*.6:Math.sin(t*1.5)*.4;c.beginPath();c.moveTo(-4,-3);c.quadraticCurveTo(-9,-1,-9.6+w,6);c.lineTo(-7+w,5.4);c.lineTo(-6.4+w,7.6);c.lineTo(-4,4);c.closePath();agD_str(c,OUT,2);agD_fill(c,RAG)}
    c.beginPath();c.moveTo(-5.8,-.6);c.lineTo(-6,-5.4);c.quadraticCurveTo(-5.4,-9.6,.4,-9.8);c.quadraticCurveTo(6,-9.6,6.6,-5.6);c.lineTo(6.9,-2.6);c.quadraticCurveTo(4.6,-3.4,1.8,-2.6);c.lineTo(.6,-1.2);c.lineTo(-1.6,-1);c.closePath();
    agD_str(c,OUT,2.4);agD_fill(c,st);
    c.beginPath();c.moveTo(-5.8,-.6);c.lineTo(-6,-5.4);c.quadraticCurveTo(-5.6,-8.4,-2.6,-9.4);c.quadraticCurveTo(-3.6,-5,-2.4,-.9);c.closePath();agD_fill(c,'rgba(30,25,50,.3)');c.beginPath();c.ellipse(1,-8.6,4.4,1.3,0,0,TAU);agD_fill(c,'rgba(255,255,255,.25)');
    if(D){c.beginPath();c.moveTo(4.6,-9.6);c.lineTo(3,-6.6);c.lineTo(4.6,-4.4);c.lineTo(3.6,-2.2);agD_str(c,OUT,1);c.beginPath();c.moveTo(4.6,-9.4);c.lineTo(7,-9);c.lineTo(6.8,-5.2);c.lineTo(4.6,-4.4);c.closePath();agD_fill(c,'rgba(20,15,25,.35)')}
    poly(c,[-3.4,-9.2,-1.6,-11.7,2.2,-11.9,3.4,-9.6]);fs(c,stL,OUT,1.4);
    const L=[];for(let i=0;i<4;i++){const x=-4.4+i*2.8;agD_rune(L,i%2?5:4,x,-5.6,1.4,.7)}agD_runesDraw(c,L,b,D,.75)}
  c.restore();
  /* ---------- the rune-stone ---------- */
  if(up>0){/* light streaming up from the stone at the height of the ward */const rgb=D?'255,70,50':'120,220,255';for(let i=0;i<5;i++){const x=mx-5+i*2.5,h=14+bz*26*(.6+.4*Math.sin(t*7+i*1.7));c.beginPath();c.moveTo(x,my-20);c.lineTo(x+(i-2)*1.6,my-20-h);agD_str(c,`rgba(${rgb},${.35*bz})`,1.6)}}
  glow(c,mx,my-12,12+bz*14,D?'255,70,50':'110,215,255',.12+.42*bz);
  c.save();c.translate(mx,my);c.rotate(mr);agD_menhir(c,b,t,D);c.restore();
  /* ---------- the near arm and the axe ---------- */
  {const K=agD_keys([[0,-2.0,7.4,-1.85],[.25,-2.75,7.6,-2.75],[.5,1.2,7.8,.5],[.7,1.1,7.6,.65],[1,-2.0,7.4,-1.85]],k);let A=K[0],R=K[1],X=K[2];
    if(up>0){A=lerp(A,-2.6,up);R=lerp(R,7.4,up);X=lerp(X,-2.25,up)}A+=walk?.1*s:.03*br;
    const sh=[-2.4,-28.4],hx=sh[0]+Math.sin(A)*R,hy=sh[1]+Math.cos(A)*R,j=agD_ik(sh[0],sh[1],hx,hy,4.4,4.4,Math.sin(A)<0?-1:1);
    if(k>.28&&k<.62){const u=(k-.28)/.34,a0=lerp(-2.7,.6,Math.max(0,u-.4)),a1=lerp(-2.7,.6,u);c.beginPath();c.arc(sh[0],sh[1],17,a0,a1);agD_str(c,D?'rgba(255,90,70,.45)':'rgba(255,255,255,.6)',4*(1-Math.abs(u-.5)))}
    c.save();c.translate(j[2],j[3]);c.rotate(X);
    /* the haft (a long bone in the dark) */
    c.beginPath();agD_cap(c,[-2.6,0,11.4,0],[1.2,1.1]);agD_str(c,OUT,2.4);agD_fill(c,D?BONE2:'#6b4a2a');
    if(!D){line(c,-1.6,-.4,9,-.4,'rgba(255,230,190,.3)',.6);for(const x of[2.6,6])line(c,x,-1.2,x,1.2,'#8d97a8',1)}
    /* the head: a heavy bearded blade on the leading side, a stub behind, a rune on its cheek (rust and notches in the dark) */
    c.beginPath();c.moveTo(7.2,-1.4);c.lineTo(11.4,-1.6);c.lineTo(11.6,1);c.quadraticCurveTo(14.8,3.6,14.2,7.4);c.quadraticCurveTo(10,8.2,6.4,6.6);c.quadraticCurveTo(8.6,4,7.6,1.2);c.closePath();
    c.moveTo(7.6,-1.2);c.lineTo(10.6,-1.4);c.lineTo(9.8,-4);c.lineTo(8.2,-3.8);c.closePath();agD_str(c,OUT,2.2);agD_fill(c,D?'#7d7468':'#a7adb8');
    if(D){c.beginPath();c.ellipse(11,4.6,1.6,1,.4,0,TAU);agD_fill(c,'#7a4a2a');c.beginPath();c.moveTo(13.6,5.2);c.lineTo(12.6,6);c.lineTo(13.4,7);agD_str(c,OUT,.9)}
    else{c.beginPath();c.moveTo(7.4,6.2);c.quadraticCurveTo(11,7.6,13.8,7);agD_str(c,'#e9eef5',1);c.beginPath();c.ellipse(9.6,1.6,1.2,1.6,0,0,TAU);agD_fill(c,'rgba(40,40,60,.25)')}
    const L=[];agD_rune(L,D?5:1,10.4,3.6,1.6,.7,-X+Math.PI/2*0);agD_runesDraw(c,L,b,D,.7);
    c.restore();
    c.beginPath();agD_cap(c,[sh[0],sh[1],j[0],j[1],j[2],j[3]],[3.1,2.7,2.5]);agD_str(c,OUT,2.4);agD_fill(c,skin);
    if(D){line(c,lerp(j[0],j[2],.2),lerp(j[1],j[3],.2),lerp(j[0],j[2],.8),lerp(j[1],j[3],.8),RAG2,2.2);line(c,lerp(j[0],j[2],.3),lerp(j[1],j[3],.3)-.6,lerp(j[0],j[2],.5),lerp(j[1],j[3],.5)+.8,RAG,1)}
    else{c.beginPath();agD_cap(c,[lerp(j[0],j[2],.12),lerp(j[1],j[3],.12),j[2],j[3]],[2.15,1.95]);agD_fill(c,'#6b4a2a');line(c,lerp(j[0],j[2],.6),lerp(j[1],j[3],.6),lerp(j[0],j[2],.6)+.01,lerp(j[1],j[3],.6),'rgba(40,25,10,.6)',2.4)}
    c.beginPath();c.ellipse(j[2],j[3],2.5,2.5,0,0,TAU);agD_str(c,OUT,1.8);agD_fill(c,D?BONE2:skin)}
  /* ---------- the near pauldron, a great slab with a rune ---------- */
  {c.save();c.translate(-3.2,-29.4);c.rotate(-.2+rock*.5);c.beginPath();c.moveTo(-6.2,1.6);c.quadraticCurveTo(-7,-4.4,-.4,-5);c.quadraticCurveTo(6,-4.6,6.2,1.4);c.quadraticCurveTo(0,3.4,-6.2,1.6);c.closePath();agD_str(c,OUT,2.6);agD_fill(c,st);
    c.beginPath();c.moveTo(-6.2,1.6);c.quadraticCurveTo(0,3.4,6.2,1.4);c.quadraticCurveTo(0,1.2,-6.2,1.6);agD_fill(c,'rgba(30,25,50,.3)');c.beginPath();c.ellipse(-1.6,-3.6,3.6,1,0,0,TAU);agD_fill(c,'rgba(255,255,255,.28)');
    rr(c,-5.4,1.8,3.6,3.2,1);fs(c,st2,OUT,1);rr(c,-1.6,2.2,3.6,3,1);fs(c,st2,OUT,1);
    const L=[];agD_rune(L,D?5:0,.4,-1.2,2,.8);agD_runesDraw(c,L,b,D,.9);
    if(D){c.beginPath();c.moveTo(4.4,-4.4);c.lineTo(3,-1.6);c.lineTo(4.4,.6);agD_str(c,OUT,.9)}c.restore()}
  c.restore();
  c.restore()}
NEW_ART.rune=function(c,a,k,t,e,D){c.save();try{c.scale(.94,.94);agD_rune_(c,a,k,t,e,D)}finally{c.restore()}};

/* ---------- the Rockslinger, the Ash wyvern, the Burrower ---------- */
/* keys: siege (the Rockslinger), drake (the Ash wyvern), mole (the Burrower), living and dead.
   Conventions as ENEMY_ART: origin = the feet (the drake: the middle of its body), facing right, y up is negative. D = the hollowed world.
   siege  h 38 (top of the cocked shot; Gorrath's banner to 46), length 62, r 22. Reads e.throwK (0..1) and e.loaded (missing = true).
          With no e.throwK, k drives the throw instead and the shot leaves the cup at k .36 (so the Almanac shows a throw).
   drake  flyer: body h 30, wingspan/length ~80, r 16. Reads e.breathK (0..1). Mouth (start of the game's stream) at about (30,5) at breathK 1, (32,-11) at 0.
   mole   h 34 to the rider's helmet (candle flame to 43), length 48, r 15; dead: grave-worm h 25. Reads e.dig (0..1).
   Every entry wraps itself in save/restore and reads e defensively (e may be {} or partial). */
var NEW_ART=window.NEW_ART||(window.NEW_ART={});

/* ---------- small shared helpers ---------- */
function agE_limb(c,x0,y0,x1,y1,col,w){line(c,x0,y0,x1,y1,OUT,w+2.6);line(c,x0,y0,x1,y1,col,w)}
/* the knee (or elbow) of a two-bone limb from (x0,y0) to (x1,y1); s = which way it bends */
function agE_knee(x0,y0,x1,y1,l1,l2,s){const dx=x1-x0,dy=y1-y0,d=Math.max(.01,Math.min(Math.hypot(dx,dy),l1+l2-.01)),a0=Math.atan2(dy,dx),ca=clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1),a1=a0+s*Math.acos(ca);return[x0+Math.cos(a1)*l1,y0+Math.sin(a1)*l1]}
function agE_leg(c,hx,hy,fx,fy,l1,l2,s,col,w){const k=agE_knee(hx,hy,fx,fy,l1,l2,s);c.lineJoin='round';c.lineCap='round';c.beginPath();c.moveTo(hx,hy);c.lineTo(k[0],k[1]);c.lineTo(fx,fy);
  c.strokeStyle=OUT;c.lineWidth=w+2.6;c.stroke();c.strokeStyle=col;c.lineWidth=w;c.stroke();return k}
/* a smooth path through points (quadratic through the midpoints) */
function agE_smooth(c,p,mv){if(mv)c.moveTo(p[0][0],p[0][1]);else c.lineTo(p[0][0],p[0][1]);for(let i=1;i<p.length-1;i++)c.quadraticCurveTo(p[i][0],p[i][1],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);c.lineTo(p[p.length-1][0],p[p.length-1][1])}
/* a smooth closed loop through points */
function agE_loop(c,p){const n=p.length,m=(i,j)=>[(p[i][0]+p[j][0])/2,(p[i][1]+p[j][1])/2],s=m(n-1,0);c.moveTo(s[0],s[1]);for(let i=0;i<n;i++){const q=m(i,(i+1)%n);c.quadraticCurveTo(p[i][0],p[i][1],q[0],q[1])}c.closePath()}
/* a tapered tube along points with half-widths wd: builds the path, returns both edges (L is on the left of the direction of travel in screen terms: below for a rightward run) */
function agE_tube(c,pts,wd){const n=pts.length,L=[],R=[];
  for(let i=0;i<n;i++){const p0=pts[i>0?i-1:0],p1=pts[i<n-1?i+1:n-1];let dx=p1[0]-p0[0],dy=p1[1]-p0[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const w=wd[i];L.push([pts[i][0]-dy*w,pts[i][1]+dx*w]);R.push([pts[i][0]+dy*w,pts[i][1]-dx*w])}
  c.beginPath();agE_smooth(c,L,true);const Rr=R.slice().reverse();agE_smooth(c,Rr,false);c.closePath();return{L,R}}
/* a licking flame: base (x,y), half-width w, height h */
function agE_flame(c,x,y,w,h,t,ph,col){const f=.78+.22*Math.sin(t*17+ph)*Math.sin(t*7.3+ph*2),sw=Math.sin(t*9+ph)*w*.45;
  c.beginPath();c.moveTo(x-w,y);c.quadraticCurveTo(x-w*1.1,y-h*.5*f,x+sw,y-h*f);c.quadraticCurveTo(x+w*1.1,y-h*.45*f,x+w,y);c.quadraticCurveTo(x,y+w*.7,x-w,y);c.fillStyle=col;c.fill()}

/* ---------- a goblin's head with a helmet (v: 0 iron pot with a spike, 1 bronze cap with horns, 2 miner's hat with a candle) ---------- */
function agE_gobHead(c,x,y,s,t,ph,D,v,far,nfe){c.save();c.translate(x,y);c.scale(s,s);
  const sk=D?(far?'#69745a':ROT):(far?'#6fa63a':'#84c043'),inner=D?GORE:'#5f8f30',fl=Math.sin(t*2.4+ph)*1.2;
  /* the far ear (up and forward, behind the head) */
  if(!nfe){c.beginPath();c.moveTo(2.5,-3.5);c.quadraticCurveTo(7,-8+fl*.4,11,-9.5+fl*.6);c.quadraticCurveTo(8,-3.5,5.5,-.5);c.closePath();fs(c,sk,OUT,1.3)}
  /* the near ear, long and floppy, back */
  c.beginPath();c.moveTo(-3.5,-3);c.quadraticCurveTo(-9.5,-6+fl*.5,-15.5,-6.5+fl);
  if(D){c.lineTo(-13.5,-4.6+fl);c.lineTo(-14.6,-3.4+fl*.8);c.lineTo(-12,-2.6+fl*.7)}
  c.quadraticCurveTo(-8,.4+fl*.3,-3.6,2.6);c.closePath();fs(c,sk,OUT,1.4);
  c.beginPath();c.moveTo(-4.5,-1.6);c.quadraticCurveTo(-9,-3.6+fl*.5,-12.5,-4.6+fl*.9);c.quadraticCurveTo(-8,-.6,-4.5,.8);c.closePath();c.fillStyle=inner;c.fill();
  /* the head */
  ell(c,0,0,7,6.3);fs(c,sk,OUT,1.6);
  c.beginPath();c.arc(0,0,6.2,Math.PI*.15,Math.PI*.95);c.closePath();c.fillStyle='rgba(30,45,10,.2)';c.fill();
  /* the long nose */
  c.beginPath();c.moveTo(4.6,-1.4);c.quadraticCurveTo(10.5,-.8,11.6,2.4);c.quadraticCurveTo(8,2.8,4.8,2.2);c.closePath();fs(c,sk,OUT,1.2);
  /* the eye, under the helmet's brim */
  if(D){c.fillStyle='#1b0b0e';ell(c,3,-.4,2.4,2.4);c.fill();zeye(c,3.3,-.3,1.1)}
  else{c.fillStyle='#ffe14d';ell(c,3,-.5,2.2,2.3);c.fill();c.strokeStyle=OUT;c.lineWidth=.8;c.stroke();c.fillStyle='#1b1020';ell(c,3.8,-.3,1,1.3);c.fill()}
  /* the mouth: a grin with fangs (in the dark a hanging jaw) */
  if(D){c.beginPath();c.moveTo(.5,3.2);c.lineTo(6.6,3.2);c.lineTo(5.4,6.4);c.lineTo(1.4,5.8);c.closePath();fs(c,'#3a0709',OUT,1);c.fillStyle=BONE;poly(c,[2,3.2,2.6,4.8,3.2,3.2]);c.fill();poly(c,[4.4,3.2,5,4.7,5.6,3.2]);c.fill();line(c,4.6,6.2,4.5,8.4,'#9c0f14',1)}
  else{line(c,.6,3.5,6,3.2,OUT,1.2);c.fillStyle='#fff';poly(c,[2,3.4,2.8,5.6,3.6,3.3]);c.fill();poly(c,[4.6,3.3,5.2,5,5.8,3.2]);c.fill()}
  /* the helmet, sat low over the brow */
  const hy=-3.3;
  if(v===0){const col=D?'#6b5a4c':'#8a94a3';c.beginPath();c.arc(-.4,hy,7,Math.PI,0);c.closePath();fs(c,col,OUT,1.5);
    c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=1.1;c.beginPath();c.arc(-.4,hy,5.2,Math.PI*1.18,Math.PI*1.48);c.stroke();
    poly(c,[-1.5,hy-6.6,-.3,hy-10.6,.9,hy-6.6]);fs(c,D?'#56483e':'#a9b1bd',OUT,1.1);
    rr(c,-9.2,hy-1.2,17.6,2.8,1.3);fs(c,D?'#56483e':'#646e7e',OUT,1.2);
    c.fillStyle=D?'#3a2c26':'#d5dbe4';for(const q of[-5.5,-2,1.5,5]){ell(c,q,hy-2.4,.55,.55);c.fill()}
    if(D){c.strokeStyle='rgba(30,15,10,.6)';c.lineWidth=1;c.beginPath();c.moveTo(2,hy-6.4);c.lineTo(3.6,hy-3.6);c.lineTo(2.6,hy-1.6);c.stroke();
      line(c,-3,hy-5.2,-10.5,hy-11.5,OUT,2.4);line(c,-3,hy-5.2,-10.5,hy-11.5,'#8a6a3a',1.1);poly(c,[-10.5,hy-11.5,-13.6,hy-12,-12,hy-9.2]);fs(c,'#c8443a',OUT,.8)}}
  else if(v===1){const col=D?'#6b5446':'#c99440';
    c.beginPath();c.moveTo(-5.6,hy-3.6);c.quadraticCurveTo(-9.5,hy-6,-9.6,hy-11.4);c.quadraticCurveTo(-7,hy-7.4,-3,hy-5.6);c.closePath();fs(c,D?BONE2:'#efe2c4',OUT,1.1);
    if(!D){c.beginPath();c.moveTo(3.4,hy-5.8);c.quadraticCurveTo(7.4,hy-8.4,7.4,hy-13);c.quadraticCurveTo(8.8,hy-8,5.8,hy-3.6);c.closePath();fs(c,'#efe2c4',OUT,1.1)}
    else{poly(c,[3.4,hy-5.8,5.6,hy-8.8,6.6,hy-7.2,5.8,hy-3.6]);fs(c,BONE2,OUT,1)}
    c.beginPath();c.arc(-.4,hy,7,Math.PI,0);c.closePath();fs(c,col,OUT,1.5);
    line(c,-.4,hy-6.6,-.4,hy-.6,D?'rgba(30,15,10,.4)':'#9a6a28',1.4);rr(c,-9,hy-1.2,17.2,2.7,1.2);fs(c,D?'#56483e':'#a8752e',OUT,1.1);
    c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=1;c.beginPath();c.arc(-.4,hy,5.2,Math.PI*1.2,Math.PI*1.45);c.stroke()}
  else if(v===2){const col=D?'#6b5446':'#d9a640';
    c.beginPath();c.arc(-.2,hy,6.9,Math.PI,0);c.closePath();fs(c,col,OUT,1.5);
    c.beginPath();c.moveTo(-10,hy+.6);c.quadraticCurveTo(-.2,hy-2.6,10.6,hy);c.lineTo(10.6,hy+2);c.quadraticCurveTo(-.2,hy-.6,-10,hy+2.4);c.closePath();fs(c,D?'#56483e':'#b98a2e',OUT,1.2);
    c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=1;c.beginPath();c.arc(-.2,hy,5.2,Math.PI*1.22,Math.PI*1.5);c.stroke();
    /* the candle: fat, dripping, its flame flickering */
    const cy=hy-6.4;rr(c,-2.2,cy-1.8,4.4,2.6,.8);fs(c,'#3a3540',OUT,1);rr(c,-1.6,cy-7,3.2,5.4,1);fs(c,'#f4ecd6',OUT,1);c.fillStyle='#d8cba8';rr(c,.5,cy-6.8,1,5,.5);c.fill();
    c.fillStyle='#f4ecd6';ell(c,-1.5,cy-3.8,.7,1.4);c.fill();
    line(c,0,cy-7,0,cy-8.2,OUT,.8);const f=.75+.25*Math.sin(t*19+ph)*Math.sin(t*6.1),lean=Math.sin(t*5.3+ph)*.8-.6;
    glow(c,0,cy-10.6,10,'255,200,110',.45*f+.15);c.beginPath();c.moveTo(-1.6,cy-8);c.quadraticCurveTo(-1.9,cy-10.6,lean,cy-12.6-f*2.4);c.quadraticCurveTo(2,cy-10.6,1.6,cy-8);c.closePath();c.fillStyle='#ff9a3c';c.fill();
    c.fillStyle='#fff3b0';ell(c,lean*.3,cy-9.4,.8,1.4);c.fill()}
  c.restore()}

/* ---------- a goblin crewman pushing (feet at (x,y), hands on (hx,hy)) ---------- */
function agE_crew(c,x,y,a,t,hx,hy,D,v,far,sc,ln,hh){sc=sc||1;ln=ln==null?.6:ln;hh=hh||8.6;c.save();c.translate(x,y);c.scale(sc,sc);hx=(hx-x)/sc;hy=(hy-y)/sc;
  const sk=D?(far?'#69745a':ROT):(far?'#6fa63a':'#84c043'),cl=D?(v?RAG2:RAG):(far?(v?'#6e4a28':'#86352a'):(v?'#8a5a30':'#a8432f')),pants=D?(far?'#2a2622':'#3a3530'):(far?'#3e3226':'#54412e'),boot=D?'#1e181c':'#2f2219';
  const sa=Math.sin(a),ca=Math.cos(a),bob=-(1-Math.abs(sa))*1.1,H=[0,-hh+bob];
  const f1=[-1.5+sa*4.4,-Math.max(0,ca)*2.2],f2=[-1.5-sa*4.4,-Math.max(0,-ca)*2.2];
  /* far leg, far arm */
  agE_leg(c,H[0]+.8,H[1],f2[0],f2[1],4.9,4.9,-1,D?'#24201c':'#3a2e22',2.6);ell(c,f2[0]+1.1,f2[1]-.7,2.5,1.5);fs(c,boot,OUT,1.1);
  const S=[H[0]+1.5*Math.cos(ln)+8.5*Math.sin(ln),H[1]+1.5*Math.sin(ln)-8.5*Math.cos(ln)];
  agE_leg(c,S[0]+.6,S[1]-.6,hx+.9,hy-1,4.8,4.8,1,sk,2.3);ell(c,hx+.9,hy-1,1.7,1.7);fs(c,sk,OUT,1);
  /* near leg; a bone shows through in the dark */
  const kn=agE_leg(c,H[0]-.4,H[1],f1[0],f1[1],4.9,4.9,-1,pants,2.9);ell(c,f1[0]+1.2,f1[1]-.7,2.7,1.6);fs(c,boot,OUT,1.1);
  if(D){line(c,kn[0],kn[1],(kn[0]+f1[0])/2,(kn[1]+f1[1])/2,BONE,1.2)}
  /* the body, leaning into the push */
  c.save();c.translate(H[0],H[1]);c.rotate(ln);rr(c,-4.6,-10.2,9.2,11.2,4);fs(c,cl,OUT,1.5);rr(c,1.2,-9.6,3.2,10.2,2.5);c.fillStyle='rgba(30,10,10,.2)';c.fill();
  rr(c,-4.7,-2.8,9.4,2.3,1);fs(c,D?'#2a2226':'#3b2a22',OUT,1);c.fillStyle=D?BONE2:'#e2b84d';rr(c,-1,-2.6,2.2,1.9,.4);c.fill();
  if(D){c.strokeStyle=BONE;c.lineWidth=.9;c.beginPath();c.moveTo(-2.6,-8);c.lineTo(1.6,-7.4);c.moveTo(-2.8,-6);c.lineTo(1.6,-5.4);c.stroke();ell(c,-1,-4.8,1.6,1.1);c.fillStyle=MEAT;c.fill()}
  else{line(c,-3,-9.6,2.6,-3,'rgba(255,240,200,.35)',1)}
  c.restore();
  /* the head, then the near arm on the handle */
  agE_gobHead(c,S[0]+3.4,S[1]-4,.86,t,v*2.1+(far?1.3:0)+a*.7,D,v,far,!far);
  agE_leg(c,S[0],S[1],hx,hy,4.8,4.8,1,sk,2.5);ell(c,hx,hy,1.9,1.9);fs(c,sk,OUT,1.1);
  if(D&&!far){line(c,hx-2.6,hy+.4,hx-4.6,hy+1.2,BONE,1)}
  c.restore()}

/* ---------- the siege engine ---------- */
/* the arm's angle from upright: cocked back (-.9), whipped forward to the crossbar (.5) at throwK .4, a bounce, held, wound back by 1 */
function agE_armAng(th){const C=-.72,F=.5;if(th<=0)return C;
  if(th<.4){const u=th/.4;return lerp(C,F,u*u*(.35+.65*u))}
  if(th<.62){const u=(th-.4)/.22;return F-Math.sin(u*Math.PI*2)*Math.exp(-u*3)*.14}
  const u=(th-.62)/.38;return lerp(F,C,u*u*(3-2*u))}
function agE_wheel(c,x,y,r,rot,D,far){c.save();c.translate(x,y);
  ell(c,0,0,r,r);fs(c,D?'#2a2226':'#4d566b',OUT,1.8);ell(c,0,0,r-1.9,r-1.9);fs(c,D?'#76645c':'#9a6a38',OUT,1.1);ell(c,0,0,r-4,r-4);fs(c,D?'#2a2024':'#5b3a22',OUT,1);
  c.rotate(rot);const n=D?5:8;
  const e=r-2.6;c.beginPath();for(let i=0;i<n;i++){const q=i*TAU/n,cx=Math.cos(q),cy=Math.sin(q);c.moveTo(cx*1.5,cy*1.5);c.lineTo(cx*e,cy*e)}
  c.lineCap='round';c.strokeStyle=OUT;c.lineWidth=D?3.2:2.6;c.stroke();c.strokeStyle=D?BONE2:'#c08a50';c.lineWidth=D?1.8:1.3;c.stroke();
  if(D){c.beginPath();for(let i=0;i<n;i++){const q=i*TAU/n,cx=Math.cos(q),cy=Math.sin(q);for(const s of[-1,1]){const x=cx*(r-3.2)-cy*.7*s,y=cy*(r-3.2)+cx*.7*s;c.moveTo(x+1.1,y);c.arc(x,y,1.1,0,TAU)}}fs(c,BONE,OUT,.7)}
  c.beginPath();for(let i=0;i<8;i++){const q=i*TAU/8+.2,x=Math.cos(q)*(r-.9),y=Math.sin(q)*(r-.9);c.moveTo(x+.55,y);c.arc(x,y,.55,0,TAU)}c.fillStyle=D?BONE2:'#c5ccd8';c.fill();
  ell(c,0,0,2.8,2.8);fs(c,D?BONE:'#7c8494',OUT,1.1);c.fillStyle=OUT;ell(c,0,0,.9,.9);c.fill();c.restore();
  c.strokeStyle='rgba(255,255,255,.3)';c.lineWidth=1;c.beginPath();c.arc(x,y,r-.9,Math.PI*1.12,Math.PI*1.5);c.stroke();
  if(far){c.fillStyle='rgba(25,15,35,.4)';ell(c,x,y,r+1,r+1);c.fill()}}
/* a skull wrapped in green ghost-fire (the dead engine's shot) */
function agE_fireSkull(c,x,y,s,t){agE_flame(c,x-2.4*s,y-1*s,2.6*s,10*s,t,0,'rgba(120,255,120,.75)');agE_flame(c,x+1.6*s,y-1.5*s,2.8*s,12*s,t,2,'rgba(150,255,140,.8)');
  agE_flame(c,x,y-2*s,2*s,8*s,t,4,'rgba(230,255,200,.85)');glow(c,x,y-3*s,12*s,'120,255,120',.6);drawSkull(c,x,y,s*.36);c.fillStyle='#9dff9a';ell(c,x-1.3*s,y-.6*s,.8*s,.9*s);c.fill();ell(c,x+1.3*s,y-.6*s,.8*s,.9*s);c.fill()}
/* the arm in its own frame: pivot at 0, tip at (0,-L); the cup at the tip, opening forward and up; a boulder (a burning skull) in it */
function agE_arm(c,L,D,loaded,t){
  if(D){/* a spine: vertebrae from the pivot to the tip */
    for(let i=0;i<7;i++){const y=-1-i*(L-2)/6.5,w=3.3-i*.16;poly(c,[-w+.3,y-.6,-w-2.4,y-1.8,-w+.2,y+1.1]);fs(c,BONE2,OUT,.8);ell(c,0,y,w,2.1);fs(c,i%2?BONE2:BONE,OUT,1.1)}
    line(c,1.4,-2,1.4,-L+3,'rgba(90,10,14,.45)',1)}
  else{rr(c,-2.6,-L+1,5.2,L+2.4,2.2);fs(c,'#a8763f',OUT,1.7);rr(c,.6,-L+1.5,1.8,L+1.4,1);c.fillStyle='rgba(60,30,8,.3)';c.fill();
    line(c,-1.2,-L+3,-1.2,-2,'rgba(255,230,180,.4)',.9);for(const y of[-L*.4,-L*.72]){rr(c,-3.1,y-1.4,6.2,2.8,.8);fs(c,'#4d566b',OUT,.9)}
    ell(c,1.6,-L*.86,1,1);fs(c,'#9aa3b2',OUT,.7)}
  c.save();c.translate(1.2,-L+1);c.rotate(1.2);
  if(D){/* a rib-cage cup: ribs curling up round the shot */
    if(loaded)agE_fireSkull(c,0,-2.8,1.05,t);
    for(const r of[6,4.4]){c.beginPath();c.arc(0,-2.6,r,-.12,Math.PI+.12);c.strokeStyle=OUT;c.lineWidth=2.8;c.stroke();c.strokeStyle=r>5?BONE:BONE2;c.lineWidth=1.4;c.stroke();for(const s of[-1,1]){ell(c,s*r*.99,-3.3,1.1,1.1);fs(c,BONE,OUT,.8)}}
    line(c,0,3.4,0,1.6,OUT,2.6);line(c,0,3.4,0,1.6,BONE2,1.2)}
  else{if(loaded){ell(c,0,-3.4,4.7,4.4);fs(c,'#8f8a96',OUT,1.6);c.fillStyle='rgba(30,25,45,.22)';ell(c,1.6,-2.4,3,3);c.fill();c.fillStyle='rgba(255,255,255,.45)';ell(c,-1.6,-5.2,1.6,1);c.fill();
      c.strokeStyle='rgba(43,33,48,.55)';c.lineWidth=.8;c.beginPath();c.moveTo(-2.6,-1.4);c.lineTo(-.6,-2.8);c.lineTo(.6,-1.2);c.stroke()}
    c.beginPath();c.moveTo(-5.8,-1.2);c.quadraticCurveTo(-5.6,3.8,0,4);c.quadraticCurveTo(5.6,3.8,5.8,-1.2);c.closePath();fs(c,'#7c5228',OUT,1.5);
    rr(c,-6.2,-2,12.4,2,.8);fs(c,'#4d566b',OUT,1);line(c,-3.4,1.1,3.4,1.1,'rgba(40,20,5,.35)',.9)}
  c.restore()}

function agE_siege(c,a,k,t,e,D){const P=e||{};
  const th=P.throwK!=null?clamp(+P.throwK||0,0,1):clamp(k||0,0,1);
  const loaded=P.loaded!=null?!!P.loaded:(P.throwK!=null||!(th>.36&&th<.97));
  const ang=agE_armAng(th),wood=D?'#82716a':'#9a6a38',woodS=D?'#665852':'#7c5228',woodL=D?'#9a877c':'#c08a50',iron=D?'#3a3038':'#4d566b',rope=D?'#c2545a':'#d9c48a';
  const WR=10,wx=6,wy=-WR,rot=a*5/WR,jolt=th>.34&&th<.62?Math.sin((th-.34)/.28*Math.PI)*Math.exp(-(th-.34)*5):0,bump=Math.abs(Math.sin(a*1.7))*.5,PX=1,PY=-20;
  c.save();c.translate(6.8,0);c.scale(.9,.9);
  /* the far crewman, behind everything */
  agE_crew(c,-22,-3.4,a+Math.PI*.9,t,-12.4,-21.8-bump,D,1,true,.9,.22);
  c.save();c.translate(wx,0);c.rotate(-jolt*.07);c.translate(-wx,-bump);
  /* the far wheel and the far handle */
  agE_wheel(c,wx+2.6,wy-2.8,WR,rot,D,true);
  agE_limb(c,-9,-20,-13.6,-16.6,D?'#3a2e2c':'#5b3a22',2.2);
  const cr=th>=.62?(th-.62)/.38*TAU*2.4:0,dx=-5.4,dy=-20;
  /* the rope: taut to the arm's hook when cocked or winding, hanging loose with its hook while the arm flies */
  const hk=17,hook=[PX+Math.sin(ang)*hk,PY-Math.cos(ang)*hk];
  if(th<=0||th>=.62){line(c,dx-1,dy-2,hook[0],hook[1],OUT,2.4);line(c,dx-1,dy-2,hook[0],hook[1],rope,1.2)}
  else{const sw=Math.sin(t*6)*1.5;c.beginPath();c.moveTo(dx+1,dy);c.quadraticCurveTo(dx+3,dy+4,dx+2.4+sw,dy+6.5);c.strokeStyle=OUT;c.lineWidth=2.4;c.stroke();c.strokeStyle=rope;c.lineWidth=1.2;c.stroke();
    c.strokeStyle=D?BONE:'#9aa3b2';c.lineWidth=1.3;c.beginPath();c.arc(dx+2.4+sw,dy+7.9,1.4,-Math.PI*.4,Math.PI*1.1);c.stroke()}
  /* the far upright of the stop frame, and the skein block behind the arm */
  agE_limb(c,15.4,-26,13.2,-39.6,D?'#4a3e3c':'#5b3a22',3);
  rr(c,PX-4,PY-6,8,8,1.6);fs(c,woodS,OUT,1.3);
  /* the arm, the cup and the shot */
  c.save();c.translate(PX,PY);c.rotate(ang);agE_arm(c,19,D,loaded,t);c.restore();
  /* the near rail (a coffin lid in the dark) */
  poly(c,[-12,-24.4,22,-24.4,26,-20.6,22,-16.8,-12,-16.8]);fs(c,wood,OUT,1.8);
  poly(c,[-12,-20,24,-20,22,-16.8,-12,-16.8]);c.fillStyle='rgba(40,15,10,.25)';c.fill();line(c,-10.5,-23,21,-23,D?'rgba(255,255,255,.12)':'rgba(255,235,190,.4)',1);
  c.strokeStyle='rgba(40,20,5,.35)';c.lineWidth=.8;c.beginPath();c.moveTo(-6,-21.6);c.lineTo(-1,-21.6);c.moveTo(13,-18.6);c.lineTo(20,-18.6);c.stroke();
  if(D){c.fillStyle=BONE2;for(const q of[-10.4,-4,16,21.6]){ell(c,q,-20.6,.75,.75);c.fill()}line(c,9,-23.4,9,-18,'rgba(230,223,200,.55)',1.1);line(c,7,-21.8,11,-21.8,'rgba(230,223,200,.55)',1.1);drip(c,-6,-17,3,1);drip(c,20,-17,2,.9)}
  else for(const q of[-9.6,21.6]){rr(c,q-1.5,-24.8,3,8.4,.8);fs(c,iron,OUT,.9);c.fillStyle='#c5ccd8';ell(c,q,-20.6,.6,.6);c.fill()}
  /* the skein's washer on the near rail, with its lever */
  ell(c,PX,PY,4.3,4.3);fs(c,D?BONE2:iron,OUT,1.4);ell(c,PX,PY,2.6,2.6);fs(c,D?'#5a2a2a':rope,OUT,.9);c.strokeStyle=D?'#a8484c':'#9a8048';c.lineWidth=.8;c.beginPath();c.arc(PX,PY,1.5,0,Math.PI*1.4);c.stroke();
  /* the winch drum on the rail's tail, and its crank */
  ell(c,dx,dy,3.3,3.3);fs(c,D?BONE2:woodL,OUT,1.4);c.strokeStyle=D?'#8a2a2e':'#b8a46a';c.lineWidth=.9;c.beginPath();for(const q of[-1.6,0,1.6]){c.moveTo(dx+q,dy-2.8);c.lineTo(dx+q,dy+2.8)}c.stroke();
  const ckx=dx+Math.cos(cr+.6)*3.8,cky=dy+Math.sin(cr+.6)*3.8;agE_limb(c,dx,dy,ckx,cky,D?BONE:'#9aa3b2',1.2);ell(c,ckx,cky,1.2,1.2);fs(c,D?BONE2:'#5b3a22',OUT,.8);
  /* the stop frame: upright, brace, the crossbar's end and its pad */
  agE_limb(c,13,-23.6,10.6,-37.2,wood,3.6);agE_limb(c,24,-23,11.6,-32,woodS,2.6);
  rr(c,8.2,-40.6,5.4,5.4,1.3);fs(c,D?'#57494a':'#6b4a2a',OUT,1.4);c.fillStyle=D?BONE2:'#9aa3b2';ell(c,10.9,-37.9,.9,.9);c.fill();
  ell(c,7.4,-36.4,2.3,3.4);fs(c,D?'#5a4a3a':'#8a5a2c',OUT,1.2);c.strokeStyle=D?'#7a1e22':'#e2c27a';c.lineWidth=.7;c.beginPath();c.moveTo(6.6,-39);c.lineTo(6.6,-33.8);c.stroke();
  if(D)drip(c,7.2,-33.2,2.6,.9);
  /* Gorrath's banner on the upright (a rag in the dark), streaming back */
  line(c,10.9,-40.6,10.9,-48,OUT,2.2);line(c,10.9,-40.6,10.9,-48,D?BONE2:'#5b3a22',1.1);
  c.save();c.translate(10.5,-48);c.scale(-1,1);flag(c,0,0,t+a*.3,D?'#8a2026':'#b8322a',9,5.6);c.restore();
  /* the near wheel */
  agE_wheel(c,wx,wy,WR,rot,D,false);
  /* a net of spare shot slung at the front, swinging */
  c.save();c.translate(22.5,-17);c.rotate(Math.sin(a*2)*.12+Math.sin(t*2.2)*.05);line(c,0,0,0,2.6,OUT,1.2);
  if(D){drawSkull(c,-1.5,6.6,.3);drawSkull(c,1.7,7.2,.3)}else{for(const q of[[-1.7,6.2,2.5],[1.7,6.6,2.4],[0,4,2.2]]){ell(c,q[0],q[1],q[2],q[2]*.9);fs(c,'#8f8a96',OUT,1)}}
  c.strokeStyle=D?'rgba(200,80,80,.85)':'rgba(217,196,138,.95)';c.lineWidth=.7;c.beginPath();c.moveTo(-3.8,4);c.lineTo(0,2.4);c.lineTo(3.8,4);c.moveTo(-4,6.6);c.lineTo(4,6.6);c.moveTo(-2.4,9);c.lineTo(2.6,9);c.moveTo(-3,3.6);c.lineTo(1,9.4);c.moveTo(3,3.6);c.lineTo(-1,9.4);c.stroke();c.restore();
  /* the near handle */
  agE_limb(c,-10,-18.4,-20.6,-13,D?'#6a5850':'#8c5c30',2.5);ell(c,-20.8,-12.9,1.5,1.5);fs(c,D?BONE2:'#5b3a22',OUT,1);
  c.restore();
  /* the near crewman, pushing */
  agE_crew(c,-34,0,a,t,-20.2,-13.2-bump,D,0,false,.9,.8,7.4);c.restore()};

/* ---------- the drake ---------- */
/* a wing from its shoulder (sx,sy): rot turns it about the shoulder (0 = raised up and back, negative = swept down); fold draws the fingers in on the upstroke.
   pal = [membrane, membrane light, bone]. In the dark the membrane is rags of skin, torn along the trailing edge */
function agE_wing(c,sx,sy,rot,fold,pal,D,t,ph){c.save();c.translate(sx,sy);c.rotate(rot);
  const E=[-3.5,-12.5],W=[-11,-24.5],R=[-6,5],an=[-2.92,lerp(2.74,3.08,fold),lerp(2.2,2.7,fold)],ln=[28,25.5,22.5].map(l=>l*(1-fold*.2));
  const F=an.map((q,i)=>[W[0]+Math.cos(q)*ln[i],W[1]+Math.sin(q)*ln[i]]);
  const edge=(A,B,tear,seed)=>{const m=[(A[0]+B[0])/2,(A[1]+B[1])/2],q=[m[0]+(W[0]-m[0])*.32,m[1]+(W[1]-m[1])*.32];
    if(!tear){c.quadraticCurveTo(q[0],q[1],B[0],B[1]);return}
    for(let i=1;i<=6;i++){const u=i/6,x=(1-u)*(1-u)*A[0]+2*u*(1-u)*q[0]+u*u*B[0],y=(1-u)*(1-u)*A[1]+2*u*(1-u)*q[1]+u*u*B[1],d=(i%2?1:-.3)*(2.2+((i*7+seed*3)%4)*.9);
      c.lineTo(i===6?B[0]:x+(W[0]-x)*d*.06,i===6?B[1]:y+(W[1]-y)*d*.06)}};
  /* the membrane */
  c.beginPath();c.moveTo(0,0);c.lineTo(E[0],E[1]);c.lineTo(W[0],W[1]);c.lineTo(F[0][0],F[0][1]);edge(F[0],F[1],D,1);edge(F[1],F[2],D,2);
  if(D){c.lineTo(-10,1);c.lineTo(-7.5,-1.5);c.lineTo(R[0],R[1])}else edge(F[2],R,false,0);c.quadraticCurveTo(-1,3.5,0,0);c.closePath();fs(c,pal[0],OUT,1.6);
  /* a lighter panel along the arm */
  c.beginPath();c.moveTo(0,0);c.lineTo(E[0],E[1]);c.lineTo(W[0],W[1]);c.lineTo(W[0]+(F[0][0]-W[0])*.45,W[1]+(F[0][1]-W[1])*.45);c.quadraticCurveTo(-12,-12,-4.5,-2);c.closePath();c.fillStyle=pal[1];c.fill();
  /* veins and rips */
  c.strokeStyle=D?'rgba(20,25,15,.5)':'rgba(90,25,15,.35)';c.lineWidth=.8;c.beginPath();
  for(let i=0;i<3;i++){const A=F[i],B=i<2?F[i+1]:R,m=[(A[0]+B[0])/2,(A[1]+B[1])/2];c.moveTo(W[0]+(m[0]-W[0])*.2,W[1]+(m[1]-W[1])*.2);c.quadraticCurveTo(W[0]+(m[0]-W[0])*.55+1.5,W[1]+(m[1]-W[1])*.55,m[0]+(W[0]-m[0])*.3,m[1]+(W[1]-m[1])*.3)}c.stroke();
  if(D){c.fillStyle='rgba(15,10,15,.55)';ell(c,(W[0]+F[1][0])*.5+2,(W[1]+F[1][1])*.5+2,2.4,1.2);c.fill();ell(c,(W[0]+F[2][0])*.5,(W[1]+F[2][1])*.5+3,1.6,2.2);c.fill()}
  /* the arm and the fingers */
  const bo=pal[2];c.lineCap='round';c.lineJoin='round';
  c.strokeStyle=OUT;c.lineWidth=4.6;c.beginPath();c.moveTo(0,0);c.lineTo(E[0],E[1]);c.lineTo(W[0],W[1]);c.stroke();c.strokeStyle=bo;c.lineWidth=2.4;c.stroke();
  for(let i=0;i<3;i++){line(c,W[0],W[1],F[i][0],F[i][1],OUT,2.8-i*.35);line(c,W[0],W[1],F[i][0],F[i][1],bo,1.3-i*.2)}
  if(D)for(const q of[E,W])ell(c,q[0],q[1],1.5,1.5),fs(c,BONE,OUT,.8);
  /* the thumb claw at the wrist, and a claw at the wing's tip */
  c.beginPath();c.moveTo(W[0]-.6,W[1]-.6);c.quadraticCurveTo(W[0]+1.8,W[1]-4.4,W[0]+4.6,W[1]-3.4);c.quadraticCurveTo(W[0]+2,W[1]-2.2,W[0]+1.4,W[1]+.8);c.closePath();fs(c,D?BONE:'#efe2c4',OUT,1);
  c.restore()}
/* a hind leg hanging from the hip: thigh, shin, a foot of three talons */
function agE_dleg(c,hx,hy,ang,col,D){c.save();c.translate(hx,hy);c.rotate(ang);
  if(D){agE_limb(c,0,0,2,6.5,BONE,1.8);agE_limb(c,2,6.5,-2,10.5,BONE2,1.4);for(const q of[[-.5,13.5],[1.6,13],[-2.8,13.2]]){agE_limb(c,-2,10.5,q[0],q[1],BONE,.9)}ell(c,2,6.5,1.4,1.4);fs(c,BONE,OUT,.8)}
  else{c.save();c.rotate(-.25);ell(c,.6,3.2,3.9,5);fs(c,col,OUT,1.4);c.restore();agE_limb(c,1.8,6.4,-2,10.8,col,2.6);agE_limb(c,-2,10.8,.4,12.8,col,1.8)}
  for(const q of[[.4,12.8,1],[-1.6,13.4,.8],[1.8,12.2,.9]]){c.beginPath();c.moveTo(q[0]-.8,q[1]);c.quadraticCurveTo(q[0]+1.4,q[1]+.6,q[0]+1.6*q[2],q[1]+2.6*q[2]);c.quadraticCurveTo(q[0]+.2,q[1]+1.6,q[0]-.6,q[1]+.9);c.closePath();fs(c,D?BONE:'#efe2c4',OUT,.8)}
  c.restore()}

function agE_drake(c,a,k,t,e,D){const P=e||{},br=clamp(+P.breathK||0,0,1),bk=k>0?clamp(k,0,1):0;
  const p=t*TAU*2.8,w=Math.sin(p),cp=Math.cos(p),fold=cp>0?cp*.85:0,by=w*1.5,bite=swing(bk);
  const jaw=Math.max(br*.78,bk>0?(bk<.42?bk/.42*.85:bk<.52?.85*(1-(bk-.42)/.1):0):0),ember=.7+.3*Math.sin(t*7.3)*Math.sin(t*3.1);
  const sc=D?BONE:'#a8452d',scS=D?BONE2:'#7a2c1e',scL=D?BONE:'#cf6a47',bel=D?BONE:'#ebb874',bone=D?BONE2:'#7a2a1d',spine=D?BONE2:'#5e1f15';
  const fire=D?'120,255,140':'255,150,40';
  c.save();c.translate(0,by);
  /* the far wing, behind it all */
  agE_wing(c,4.5,-8,-.18+.62*w,fold,D?['rgba(52,60,48,.92)','rgba(90,100,80,.35)',BONE2]:['#8f3b28','rgba(200,110,70,.3)','#5e1f15'],D,t,1);
  /* the tail, swaying in a wave, a barbed spade at its end */
  const TP=[],TW=[];for(let i=0;i<=9;i++){const u=i/9;TP.push([-9-u*31,2+u*3.5+Math.sin(t*2.3-u*2.8)*u*6.5-w*u*1.2]);TW.push(4.8*(1-u)+.7)}
  const tdir=Math.atan2(TP[9][1]-TP[8][1],TP[9][0]-TP[8][0]);
  c.save();c.translate(TP[9][0],TP[9][1]);c.rotate(tdir);c.beginPath();c.moveTo(-1.4,0);c.quadraticCurveTo(.2,-1.4,-1,-5);c.quadraticCurveTo(3.6,-3.4,7.4,0);c.quadraticCurveTo(3.6,3.4,-1,5);c.quadraticCurveTo(.2,1.4,-1.4,0);c.closePath();fs(c,D?BONE2:'#7a2a1d',OUT,1.3);line(c,0,0,5.4,0,D?'rgba(255,255,255,.4)':'rgba(255,190,120,.45)',.9);c.restore();
  if(D){c.beginPath();agE_smooth(c,TP,true);c.strokeStyle=OUT;c.lineWidth=2.6;c.stroke();c.strokeStyle=BONE2;c.lineWidth=1.1;c.stroke();
    for(let i=0;i<9;i++){const q=TP[i],d=Math.atan2(TP[i+1][1]-q[1],TP[i+1][0]-q[0]),r=1.1+TW[i]*.42;c.save();c.translate(q[0],q[1]);c.rotate(d);rr(c,-r*.9,-r,r*1.8,r*2,r*.6);fs(c,i%2?BONE2:BONE,OUT,1);poly(c,[-r*.3,-r,.2,-r-1.6-r*.3,r*.6,-r]);fs(c,BONE2,OUT,.7);c.restore()}}
  else{const tb=agE_tube(c,TP,TW);fs(c,sc,OUT,1.6);
    c.strokeStyle=bel;c.lineWidth=1.6;c.beginPath();agE_smooth(c,TP.slice(0,8).map((q,i)=>[q[0]+(tb.R[i][0]-q[0])*.55,q[1]+(tb.R[i][1]-q[1])*.55]),true);c.stroke();
    for(let i=1;i<8;i++){const q=tb.L[i],o=TP[i],nx=q[0]-o[0],ny=q[1]-o[1],l=Math.hypot(nx,ny)||1,s=1.8-i*.12;poly(c,[q[0]-1.2,q[1]+.2,q[0]+nx/l*s-.6,q[1]+ny/l*s,q[0]+1,q[1]+.2]);fs(c,spine,OUT,.8)}}
  /* the far leg */
  agE_dleg(c,-3.5,1.5,.5+Math.sin(p+1)*.12,D?BONE2:'#6b2418',D);
  /* the body */
  if(D){/* the ghost-fire in the ribs, the spine, the ribs, the hip bone */
    glow(c,0,1,20,fire,.55*ember+.15);for(let i=0;i<3;i++)agE_flame(c,-5+i*4.6,6,2.4,9+i*1.5,t,i*1.7,i===1?'rgba(200,255,190,.85)':'rgba(110,240,130,.75)');
    for(let i=0;i<7;i++){const x=8-i*3.1,y=-6.2+Math.abs(i-2.5)*.35;ell(c,x,y,1.8,1.5);fs(c,BONE,OUT,1);poly(c,[x-.8,y-1.2,x-.2,y-3.4,x+.8,y-1.2]);fs(c,BONE2,OUT,.7)}
    for(let i=0;i<5;i++){const x=6-i*3.4,y=-5.5;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+4.6,y+4,x+1.4-i*.3,y+11.5-i*.6);c.strokeStyle=OUT;c.lineWidth=2.8;c.stroke();c.strokeStyle=i%2?BONE2:BONE;c.lineWidth=1.4;c.stroke()}
    c.beginPath();c.moveTo(8,5.4);c.quadraticCurveTo(0,7.8,-9,4.6);c.strokeStyle=OUT;c.lineWidth=2.4;c.stroke();c.strokeStyle=BONE2;c.lineWidth=1;c.stroke();
    ell(c,-9,-3,3.6,2.6);fs(c,BONE2,OUT,1.1);c.fillStyle='rgba(20,15,15,.6)';ell(c,-9.2,-2.8,1.3,1);c.fill();
    for(const q of[[-4,-6,5],[3,-6.5,7]]){const s=Math.sin(t*2.4+q[0])*1.2;c.beginPath();c.moveTo(q[0]-1,q[1]);c.quadraticCurveTo(q[0]+s,q[1]+q[2]*.6,q[0]+s*1.4,q[1]+q[2]);c.lineTo(q[0]+1+s,q[1]+q[2]-1);c.quadraticCurveTo(q[0]+1.6,q[1]+q[2]*.5,q[0]+1.4,q[1]);c.closePath();fs(c,RAG,OUT,.8)}}
  else{c.save();c.rotate(-.1);ell(c,0,0,12.6,8.2);fs(c,sc,OUT,1.8);
    c.save();ell(c,0,0,12.6,8.2);c.clip();ell(c,1.6,5.4,11.4,4.6);c.fillStyle=bel;c.fill();c.strokeStyle='rgba(150,90,40,.55)';c.lineWidth=.8;c.beginPath();for(let i=-3;i<=4;i++){c.moveTo(i*2.6,1.4);c.lineTo(i*2.6+.6,9)}c.stroke();
    ell(c,-6,3,9,6);c.fillStyle='rgba(60,10,5,.18)';c.fill();ell(c,1,-5.6,9,2.6);c.fillStyle='rgba(255,190,140,.22)';c.fill();c.restore();
    c.strokeStyle='rgba(80,20,10,.45)';c.lineWidth=.8;c.beginPath();for(const q of[[-6,-2],[-2,-3],[2,-2.4],[-4,1],[0,.4],[4,-.2]]){c.moveTo(q[0]-1.2,q[1]-.8);c.quadraticCurveTo(q[0],q[1]+.8,q[0]+1.2,q[1]-.8)}c.stroke();
    /* glowing cracks of an ash wyvern */
    c.strokeStyle=`rgba(255,${150+ember*70|0},60,${.55+ember*.35})`;c.lineWidth=.9;c.beginPath();c.moveTo(-8,-3.4);c.lineTo(-6,-1.8);c.lineTo(-6.6,.2);c.moveTo(1,-4.6);c.lineTo(3,-3.2);c.lineTo(5,-3.8);c.stroke();
    for(let i=0;i<5;i++){const x=7-i*3.6,y=-7.8+Math.abs(i-1.5)*.3;poly(c,[x-1.6,y+.8,x-.4,y-2.6-(i===1?1:0),x+1.2,y+.8]);fs(c,spine,OUT,.9)}
    c.restore()}
  /* the near leg */
  agE_dleg(c,-6.5,3,.42+Math.sin(p+1.4)*.14,D?BONE:sc,D);
  /* the neck, dipping forward when it breathes, lunging when it bites */
  const hx=17.5+br*3.6+bite*5,hy=-13+br*6.4+bite*2.2,NP=[[5,-2],[10,-6+br*.8],[13.6+br*2.2+bite*2.6,-10+br*3.4+bite],[hx-1,hy+1]],NW=[6,4.6,3.8,3.4];
  if(D){for(let i=0;i<5;i++){const u=i/4,x=lerp(NP[0][0],NP[3][0],u)+Math.sin(u*Math.PI)*-1.6,y=lerp(NP[0][1],NP[3][1],u)+Math.sin(u*Math.PI)*.4;ell(c,x,y,2.4-u*.5,2-u*.3);fs(c,i%2?BONE2:BONE,OUT,1);poly(c,[x-1.4,y-1.6,x-2.6,y-3.6,x,y-1.8]);fs(c,BONE2,OUT,.7)}}
  else{const nb=agE_tube(c,NP,NW);fs(c,sc,OUT,1.7);
    c.strokeStyle=bel;c.lineWidth=2.2;c.beginPath();agE_smooth(c,NP.map((q,i)=>[q[0]+(nb.L[i][0]-q[0])*.5,q[1]+(nb.L[i][1]-q[1])*.5]),true);c.stroke();
    for(let i=1;i<4;i++){const q=nb.R[i],o=NP[i],nx=q[0]-o[0],ny=q[1]-o[1],l=Math.hypot(nx,ny)||1;poly(c,[q[0]-1.3,q[1]+.4,q[0]+nx/l*2-.8,q[1]+ny/l*2,q[0]+1,q[1]-.2]);fs(c,spine,OUT,.8)}}
  /* the head */
  const ha=.04+br*.5+bite*.12-w*.03;c.save();c.translate(hx,hy);c.rotate(ha);
  const hornC=D?BONE2:'#e9dcbc';
  c.beginPath();c.moveTo(1.4,-4.2);c.quadraticCurveTo(-3,-9,-6.6,-12.2);c.quadraticCurveTo(-3.4,-7.4,3.2,-3.6);c.closePath();fs(c,D?'#9a927e':'#bfae8a',OUT,1.1);
  /* the open mouth: dark red, lit by fire when it breathes */
  if(jaw>.04){const jx=1.6+Math.cos(jaw)*12.4,jy=1.2+Math.sin(jaw)*12.4;poly(c,[1.6,.8,13.8,.6,jx,jy]);c.fillStyle=br>.05?(D?'#2a5a32':'#c8501e'):'#4a0d10';c.fill();
    if(br>.05){c.fillStyle=D?`rgba(170,255,170,${br})`:`rgba(255,220,110,${br})`;poly(c,[4,1.4,12,1.2,(jx+4)/2+2,(jy+1.4)/2+.6]);c.fill()}}
  /* the lower jaw */
  c.save();c.translate(1.6,1.2);c.rotate(jaw);c.beginPath();c.moveTo(-.6,-.8);c.lineTo(11.6,-.2);c.quadraticCurveTo(12.6,.8,11.4,1.8);c.quadraticCurveTo(6,3.8,-.6,3.4);c.closePath();fs(c,D?BONE2:sc,OUT,1.3);
  if(!D){line(c,1.2,2.4,10,1.4,'rgba(235,184,116,.8)',1)}c.fillStyle='#fff';for(const x of[4,6.6,9.2,11])poly(c,[x-.7,-.2,x,-1.9-(x===4?.6:0),x+.7,-.2]),c.fill();c.restore();
  /* the skull and the upper jaw */
  c.beginPath();c.moveTo(-2.6,1.6);c.quadraticCurveTo(-4.2,-4.6,1.6,-5);c.quadraticCurveTo(6.6,-5.4,9.4,-3.4);c.quadraticCurveTo(13.6,-2.4,14.8,-.4);c.quadraticCurveTo(15,1.2,13.6,1.2);c.lineTo(2,1.6);c.closePath();fs(c,sc,OUT,1.6);
  if(D){c.fillStyle='#1a1416';ell(c,12.4,-1.4,1,.7);c.fill();c.beginPath();c.moveTo(6,-1);c.lineTo(9.6,-1.6);c.lineTo(8.6,.6);c.closePath();c.fillStyle='rgba(30,20,25,.55)';c.fill();
    c.strokeStyle='rgba(60,50,40,.5)';c.lineWidth=.7;c.beginPath();c.moveTo(1,-4.6);c.lineTo(2.4,-2.4);c.lineTo(1.6,-1);c.stroke()}
  else{c.fillStyle='rgba(255,200,150,.28)';ell(c,5,-3.8,4.4,1.1);c.fill();c.fillStyle='rgba(60,10,5,.22)';ell(c,6,.4,6,1);c.fill();c.fillStyle='#3a0d0a';ell(c,12.6,-1.4,.9,.6);c.fill()}
  c.fillStyle='#fff';for(const x of[5,7.6,10.2,12.6])poly(c,[x-.7,1.2,x,2.8+(x===5?.7:0),x+.7,1.2]),c.fill();
  /* the nose horn and the brow */
  poly(c,[9.6,-3.2,10.6,-6,11.8,-2.8]);fs(c,hornC,OUT,1);
  line(c,2.6,-4.4,7.8,-3.2,OUT,1.8);
  /* the eye: an ember (a socket of ghost-fire in the dark) */
  if(D){c.fillStyle='#120c10';ell(c,5,-2.2,2.6,2);c.fill();glow(c,5,-2.2,7,fire,.8*ember+.2);c.fillStyle='#b8ffb0';ell(c,5.4,-2.2,1.2,1.1);c.fill()}
  else{glow(c,5.4,-2.4,6.5,fire,.55*ember+.25);c.fillStyle='#2a0d0a';ell(c,5.2,-2.2,2.3,1.6);c.fill();c.fillStyle='#ffc03a';ell(c,5.4,-2.3,1.8,1.25);c.fill();c.fillStyle='#fff3c0';ell(c,5.1,-2.6,.7,.5);c.fill();c.fillStyle='#1b0b0a';ell(c,5.8,-2.2,.38,1.1);c.fill()}
  /* the near horn, sweeping back; cheek spikes */
  c.beginPath();c.moveTo(.4,-4);c.quadraticCurveTo(-4.4,-7.4,-9.4,-8.6);if(D){c.lineTo(-7.2,-7.4);c.lineTo(-7.8,-6.2)}c.quadraticCurveTo(-4,-5,1.4,-2);c.closePath();fs(c,hornC,OUT,1.2);
  c.strokeStyle=D?'rgba(80,70,55,.6)':'rgba(140,110,70,.7)';c.lineWidth=.7;c.beginPath();for(const u of[.3,.55,.78]){const x=lerp(.6,-8,u),y=lerp(-3,-8,u);c.moveTo(x,y-1.2+u);c.lineTo(x+.6,y+1.2-u*.4)}c.stroke();
  for(const q of[[-1.6,1.6],[-.6,3.4]]){poly(c,[q[0]+1.6,q[1]-.6,q[0]-2.6,q[1]+.6,q[0]+1.2,q[1]+1.2]);fs(c,D?BONE2:spine,OUT,.8)}
  /* smoke from the nostrils (a green wisp in the dark) */
  for(let i=0;i<2;i++){const u=((t*.7+i*.5)%1);c.fillStyle=D?`rgba(140,255,150,${.3*(1-u)})`:`rgba(70,60,60,${.38*(1-u)})`;ell(c,12.6-u*7,-2.6-u*8,1+u*2.4,.9+u*2);c.fill()}
  /* fire in the throat, and the burst at the mouth (the game draws the long stream) */
  const mx=14,my=1.2+jaw*5.5;
  if(br>0||D)glow(c,9,1.5+jaw*3,6+br*10,fire,D?(.35+br*.5)*ember:br*.8);
  if(br>.2){const f=(br-.2)/.8,L=6+f*13,f1=Math.sin(t*31),f2=Math.sin(t*23+1);c.save();c.translate(mx,my);c.rotate(jaw*.2);
    glow(c,L*.4,0,L*.85,fire,.45*f+.15);
    const cols=D?['rgba(80,220,110,.85)','rgba(170,255,160,.9)','rgba(240,255,230,.95)']:['rgba(230,80,30,.9)','rgba(255,170,50,.95)','rgba(255,245,200,.95)'];
    for(let j=0;j<3;j++){const s=1-j*.3,l=L*s;c.beginPath();c.moveTo(-1,-1.8*s);c.quadraticCurveTo(l*.45,-4.4*s-f1*s,l,-1+f2*s);c.quadraticCurveTo(l*.82,.6*s,l*1.06,2.4*s+f1*.5);c.quadraticCurveTo(l*.5,4.6*s+f2*s,-1,2.4*s);c.closePath();c.fillStyle=cols[j];c.fill()}
    for(let i=0;i<3;i++){const u=((t*3+i*.37)%1);c.fillStyle=D?`rgba(200,255,190,${1-u})`:`rgba(255,220,120,${1-u})`;ell(c,L*(.6+u*.6),Math.sin(i*2.3+t*5)*3*u,.7,.7);c.fill()}
    c.restore()}
  c.restore();
  /* the near wing, over everything */
  agE_wing(c,1,-6,-.56+.82*w,fold,D?['rgba(70,80,64,.9)','rgba(130,140,110,.3)',BONE]:['#c4583a','rgba(255,170,110,.32)','#7a2a1d'],D,t,0);
  c.restore()};

/* ---------- the burrower ---------- */
/* a great shovel paw at (x,y): a pink palm and five long claws, turned by r */
function agE_shovel(c,x,y,r,far){c.save();c.translate(x,y);c.rotate(r);
  const pal=far?'#c97f80':'#eda0a0',cl=far?'#d6cdb4':'#f6eedb';
  for(let i=3;i>=0;i--){const a=-.8+i*.45,bx=Math.cos(a)*3,by=Math.sin(a)*2.5,d=a+.6,tx=bx+Math.cos(d)*5.8,ty=by+Math.sin(d)*5.8,nx=-Math.sin(a),ny=Math.cos(a);
    c.beginPath();c.moveTo(bx-nx*1.6,by-ny*1.6);c.quadraticCurveTo(bx+Math.cos(a)*3.6-nx*1.2,by+Math.sin(a)*3.6-ny*1.2,tx,ty);c.quadraticCurveTo(bx+Math.cos(a)*2.4+nx*1.5,by+Math.sin(a)*2.4+ny*1.5,bx+nx*1.6,by+ny*1.6);c.closePath();fs(c,cl,OUT,.9);
    line(c,bx+Math.cos(a)*1.4,by+Math.sin(a)*1.4,bx+Math.cos(a)*1.4+Math.cos(d)*2.4,by+Math.sin(a)*1.4+Math.sin(d)*2.4,'rgba(255,255,255,.7)',.6)}
  ell(c,0,0,4,3.3);fs(c,pal,OUT,1.4);c.fillStyle='rgba(120,40,50,.25)';ell(c,.6,1,2.4,1.6);c.fill();c.fillStyle='rgba(255,255,255,.4)';ell(c,-1.2,-1.3,1.6,.8);c.fill();
  c.restore()}
/* the miner on its back: feet hang at the side, one hand on the reins, a pick over his shoulder, a candle on his hat */
function agE_rider(c,x,y,s,t,a,D,lean,rein){c.save();c.translate(x,y);c.scale(s,s);c.rotate(lean);
  const sk='#84c043',bob=Math.sin(a*2)*.5;
  /* the pick, over the far shoulder */
  c.save();c.translate(-1,-9+bob);c.rotate(-.75+Math.sin(a*2+.6)*.05);agE_limb(c,0,6,0,-9,'#8c5c30',1.6);
  c.beginPath();c.moveTo(-6.4,-7.4);c.quadraticCurveTo(0,-11.6,6.6,-7.8);c.lineTo(5.8,-9.4);c.quadraticCurveTo(0,-12.4,-.4,-12.4);c.quadraticCurveTo(-1.6,-12.4,-6.6,-8.8);c.closePath();fs(c,'#9aa3b2',OUT,1.2);c.restore();
  ell(c,3.6,-6.2+bob,1.7,1.7);fs(c,'#6fa63a',OUT,1);
  /* the near leg, dangling */
  agE_leg(c,.6,-.6,3.2,7.4,4.2,4.4,-1,'#54412e',2.6);ell(c,4.4,7.2,2.6,1.6);fs(c,'#2f2219',OUT,1.1);
  /* the body: a leather vest over a blue shirt, a belt with a pouch */
  rr(c,-3.8,-10.4+bob,7.8,11,3.4);fs(c,'#4f6a8a',OUT,1.5);rr(c,-3.8,-10.4+bob,4.2,11,2.6);fs(c,'#8a5a30',OUT,1.1);rr(c,-3.9,-2.6+bob,8,2.2,.8);fs(c,'#3b2a22',OUT,1);c.fillStyle='#e2b84d';rr(c,-.8,-2.4+bob,1.8,1.8,.4);c.fill();
  rr(c,-5.4,-3.4+bob,2.6,3.2,.8);fs(c,'#6b4a2a',OUT,1);
  /* the head and hat */
  agE_gobHead(c,2,-13.6+bob,.86,t,a*.7,false,2,false,false);
  /* the near arm to the reins */
  agE_leg(c,1.6,-8.6+bob,rein[0],rein[1],3.8,3.8,1,sk,2.2);ell(c,rein[0],rein[1],1.7,1.7);fs(c,sk,OUT,1);
  c.restore()}
/* a grave-worm: a pale maggot of rings with a round mouth of teeth (the hollowed world's burrower) */
function agE_worm(c,a,k,t,dig){const sw=swing(k),sa=Math.sin(a);
  c.save();if(dig>0){c.translate(14,0);c.rotate(dig*.62);c.translate(-14,0)}
  /* grave dirt it drags: a low mound behind, clods, a bone */
  c.fillStyle='#3a2c2a';ell(c,-17,-1.2,9,3.4);c.fill();c.strokeStyle=OUT;c.lineWidth=1.4;c.beginPath();c.ellipse(-17,-1.2,9,3.4,0,Math.PI,TAU);c.stroke();
  for(const q of[[-22,-3,2],[-13,-3.6,1.6],[-18,-4,1.4]]){ell(c,q[0],q[1],q[2],q[2]*.8);fs(c,'#5a4130',OUT,.9)}
  line(c,-23.5,-1.4,-17.5,-2.6,OUT,2.4);line(c,-23.5,-1.4,-17.5,-2.6,BONE,1.2);ell(c,-23.6,-1.4,1,1);fs(c,BONE,OUT,.7);
  /* the rings, from the tail up to the reared head: each swells in turn as it creeps */
  const N=8,S=[];for(let i=0;i<N;i++){const u=i/(N-1),wv=Math.sin(a*1.2-i*.85);
    S.push([-18+i*4.9+wv*.6+sw*u*u*5,-4-Math.max(0,wv)*2.2*(1-u)-u*u*13-sw*u*u*2,2.8+Math.sin(u*Math.PI*.85)*5.4+u*1.4+wv*.35])}
  for(let i=0;i<N-1;i++){const q=S[i],n=S[i+1],d=Math.atan2(n[1]-q[1],n[0]-q[0]);c.save();c.translate(q[0],q[1]);c.rotate(d);
    ell(c,0,0,q[2]*.82,q[2]);fs(c,i%2?'#e2d4bc':'#ece0ca',OUT,1.5);
    c.fillStyle='rgba(120,90,80,.28)';c.beginPath();c.ellipse(0,0,q[2]*.82,q[2],0,Math.PI*.15,Math.PI*.85);c.fill();
    c.fillStyle='rgba(255,255,255,.4)';ell(c,-q[2]*.15,-q[2]*.55,q[2]*.4,q[2]*.2);c.fill();
    c.strokeStyle='rgba(120,90,80,.5)';c.lineWidth=.7;c.beginPath();c.moveTo(q[2]*.3,-q[2]*.8);c.quadraticCurveTo(q[2]*.5,0,q[2]*.3,q[2]*.8);c.stroke();
    /* bristles, dirt stuck on the rings */
    c.strokeStyle='rgba(60,40,40,.7)';c.lineWidth=.6;c.beginPath();for(const b of[-.4,.1]){c.moveTo(b*q[2],q[2]*.95);c.lineTo(b*q[2]-.6,q[2]+1.6)}c.stroke();
    if(i===2||i===4){ell(c,-q[2]*.2,-q[2]*.8,1.6,1);fs(c,'#5a4130',OUT,.8)}
    c.restore()}
  /* a cracked headstone shard stuck in its back */
  {const q=S[3];c.save();c.translate(q[0]-1,q[1]-q[2]+1);c.rotate(-.35);rr(c,-2.6,-6.6,5.2,7.2,2.2);fs(c,'#7d7984',OUT,1.2);c.strokeStyle='rgba(30,25,35,.6)';c.lineWidth=.8;c.beginPath();c.moveTo(-1.6,-5);c.lineTo(.4,-2.6);c.lineTo(-.4,-.8);c.stroke();line(c,1,-4.6,1,-2.2,'rgba(30,25,35,.5)',.7);c.restore();drip(c,q[0]+1.6,q[1]-q[2]+1.6,2.4,.9)}
  /* the head: a round lamprey mouth, rings of teeth, a red gullet; a crown of little red eyes */
  const H=S[N-1],P=S[N-2],hd=Math.atan2(H[1]-P[1],H[0]-P[0]),open=.75+.25*Math.sin(t*3.3)+sw*.5;
  c.save();c.translate(H[0],H[1]);c.rotate(hd);
  ell(c,-1,0,H[2]*.85,H[2]*.98);fs(c,'#ece0ca',OUT,1.6);c.fillStyle='rgba(120,90,80,.25)';c.beginPath();c.ellipse(-1,0,H[2]*.85,H[2]*.98,0,Math.PI*.2,Math.PI*.8);c.fill();
  const mr=H[2]*.95,mw=2.6+open*1.4;ell(c,2,0,mw,mr);fs(c,'#d9a3a0',OUT,1.6);ell(c,2.4,0,mw*.72,mr*.78);c.fillStyle='#3a0709';c.fill();
  ell(c,2.8,0,mw*.4,mr*.44);c.fillStyle='#14040a';c.fill();
  for(let r=0;r<2;r++){const n=r?7:9,rr2=r?.5:.78;c.beginPath();for(let i=0;i<n;i++){const an=i/n*TAU+r*.3+t*.4*(r?-1:1),cx=Math.cos(an),cy=Math.sin(an),bx=2.4+cx*mw*rr2,by=cy*mr*rr2;
    c.moveTo(bx-cy*.9,by+cx*.9*(mr/mw)*.3);c.lineTo(bx+cx*.2-(cx*(mw*rr2-.4))*.45,by-(cy*(mr*rr2-.4))*.45);c.lineTo(bx+cy*.9,by-cx*.9*(mr/mw)*.3);c.closePath()}c.fillStyle=r?'#cfc4a8':BONE;c.fill()}
  drip(c,3,mr*.6,2.4+Math.abs(Math.sin(t*2))*1.4,1);
  for(const q of[[-3,-H[2]*.78],[-5.2,-H[2]*.55],[-1,-H[2]*.92]]){zeye(c,q[0],q[1],.75)}
  c.restore();
  /* slime trailing from the mouth */
  c.strokeStyle='rgba(190,220,140,.7)';c.lineWidth=1;c.beginPath();c.moveTo(H[0]+1,H[1]+H[2]*.7);c.quadraticCurveTo(H[0]+1.6,H[1]+H[2]+2,H[0]+.6,H[1]+H[2]+3.6+Math.sin(t*2.6)*1.2);c.stroke();
  if(dig>0){agE_dirt(c,t,dig,true)}
  c.restore()}
/* clods thrown back from the claws while digging */
function agE_dirt(c,t,dig,D){for(let i=0;i<6;i++){const u=((t*2.1+i*.17)%1),x=18-u*34,y=-1-Math.sin(u*Math.PI)*18+u*5;c.fillStyle=D?`rgba(70,50,45,${dig*(1-u*.6)})`:`rgba(122,90,60,${dig*(1-u*.6)})`;ell(c,x,y,1.4+i%3*.5,1.2+i%2*.4);c.fill()}
  c.fillStyle=D?`rgba(60,40,40,${dig*.55})`:`rgba(140,105,70,${dig*.55})`;for(let i=0;i<3;i++){const u=((t*1.6+i*.33)%1);ell(c,17-u*8,-1-u*5,3+u*5,2+u*3);c.fill()}}

function agE_mole(c,a,k,t,e,D){const P=e||{},dig=clamp(+P.dig||0,0,1);
  if(D){agE_worm(c,a,k,t,dig);return}
  const sa=Math.sin(a),ca=Math.cos(a),bob=Math.abs(sa)*.8,rock=sa*.025,kk=k>0?clamp(k,0,1):0;
  const fur='#6b4f40',furS='#4e3a30',furL='#8c6d58',stone='#a29eab',stoneS='#76727f';
  /* the paws: rowing as it walks, scooping fast when it digs, the near one swiping on attack */
  const dp=t*15,lift=x=>Math.max(0,x)*2.6;
  let nP=[15.5+sa*3,-2.2-lift(-ca)],fP=[17+Math.sin(a+Math.PI)*3,-3.6-lift(ca)],nR=sa*.25,fR=-sa*.25;
  if(dig>0){nP=[lerp(nP[0],17+Math.sin(dp)*2.6,dig),lerp(nP[1],-.6+Math.cos(dp)*1.6,dig)];fP=[lerp(fP[0],18.5-Math.sin(dp)*2.6,dig),lerp(fP[1],-2-Math.cos(dp)*1.6,dig)];nR=lerp(nR,.5+Math.sin(dp)*.4,dig);fR=lerp(fR,.5-Math.sin(dp)*.4,dig)}
  const raise=kk>0?(kk<.4?Math.sin(kk/.4*Math.PI/2):Math.max(0,1-(kk-.4)/.18)):0,slash=kk>=.4?Math.sin(Math.min(1,(kk-.4)/.6)*Math.PI):0;
  nP=[nP[0]+raise*3-slash*.5+slash*7,nP[1]-raise*12+slash*1];nR=nR-raise*1.3+slash*.5;
  c.save();c.translate(-2.5,0);if(dig>0){c.translate(16,0);c.rotate(dig*.55);c.translate(-16,0)}
  c.translate(0,-bob);c.rotate(rock);
  /* the far paw and the far hind foot, behind the body */
  agE_limb(c,10,-7,fP[0]-1.6,fP[1]-1,furS,3.4);agE_shovel(c,fP[0],fP[1],fR,true);
  ell(c,-10+Math.sin(a+Math.PI)*2,-2-lift(Math.cos(a+Math.PI))*.6,3,1.8);fs(c,'#c97f80',OUT,1.2);
  /* the stubby tail */
  c.save();c.translate(-18.6,-8.4);c.rotate(-.7+Math.sin(t*4.2)*.25);agE_limb(c,0,0,-4.4,0,'#c98c88',1.8);c.restore();
  /* the body: a heavy humped loaf of velvet fur, highest at the shoulders, running into the snout */
  const BP=[[-16,-2],[-20.6,-8.4],[-17.4,-15.8],[-8,-20.4],[3,-21],[10,-18],[15,-14],[19.6,-11.4],[22.6,-9.4],[21.4,-7],[15,-5.4],[9,-1.8],[0,-.6],[-9,-.6]];
  c.beginPath();agE_loop(c,BP);fs(c,fur,OUT,1.9);
  c.save();c.beginPath();agE_loop(c,BP);c.clip();ell(c,0,-1,19,5.4);c.fillStyle=furL;c.fill();ell(c,-15,-6,8,9);c.fillStyle='rgba(30,15,10,.2)';c.fill();
  ell(c,8,-16,9,2.4);c.fillStyle='rgba(255,220,190,.16)';c.fill();c.restore();
  c.fillStyle=fur;for(let i=0;i<6;i++){const x=-13+i*4.4,y=-.9;poly(c,[x-1.5,y-1.4,x+.2,y+1.1+((i*3)%2)*.6,x+1.5,y-1.4]);c.fill()}
  c.strokeStyle='rgba(40,25,20,.4)';c.lineWidth=.7;c.beginPath();for(let i=0;i<6;i++){const x=-14+i*4.6;c.moveTo(x,-6.2);c.lineTo(x+1,-4)}c.stroke();
  /* the face: teeth, whiskers, a tiny eye under a tuft, the pink star nose sniffing */
  rr(c,18.4,-6.6,1.3,1.9,.4);fs(c,'#f6eedc',OUT,.7);rr(c,19.8,-6.9,1.3,1.8,.4);fs(c,'#f6eedc',OUT,.7);
  c.strokeStyle='rgba(240,230,210,.75)';c.lineWidth=.5;c.beginPath();c.moveTo(20,-10.4);c.lineTo(15.4,-12.6);c.moveTo(20,-9.6);c.lineTo(14.8,-9.8);c.moveTo(20.2,-8.8);c.lineTo(15.6,-7.2);c.stroke();
  c.fillStyle='#1b1020';ell(c,14.2,-12.8,1.05,.95);c.fill();c.fillStyle='#fff';ell(c,14,-13.1,.38,.32);c.fill();
  c.beginPath();c.moveTo(12.4,-14.6);c.quadraticCurveTo(14.6,-15.4,16.2,-13.8);c.quadraticCurveTo(14.4,-14.2,12.8,-13.4);c.closePath();c.fillStyle=furS;c.fill();
  const sn=1.05+.2*Math.sin(t*17)*(Math.sin(t*1.3)>-.2?1:.15);c.save();c.translate(23,-9.2);c.scale(sn,sn);
  c.beginPath();for(let i=0;i<11;i++){const an=-Math.PI*.5+(i-5)*.3,x=Math.cos(an)*2.2+.6+Math.cos(an)*.6,y=Math.sin(an)*2.6+Math.sin(an)*.6;c.moveTo(x+Math.cos(an)*1.7,y+Math.sin(an)*1.7);c.ellipse(x,y,1.7,.85,an,0,TAU)}c.strokeStyle=OUT;c.lineWidth=1.6;c.stroke();c.fillStyle='#f08ca0';c.fill();
  ell(c,0,0,2,2.6);fs(c,'#f7a6b4',OUT,1);c.fillStyle='#8a3a4a';ell(c,.6,-.6,.4,.5);c.fill();ell(c,.6,.8,.4,.5);c.fill();c.restore();
  /* the stone plates on its back, rear to front, and a small one on its brow: cracked, mossy */
  const TL=[[-15.8,-14.6,-1.05,4.2,3.6],[-9.8,-18.4,-.45,4.9,4.2],[-2.4,-20.2,-.06,5.1,4.4],[4.8,-19.4,.32,4.7,4],[10.8,-16.2,.66,3.4,2.9]];
  TL.forEach((q,i)=>{const w=q[3],h=q[4];c.save();c.translate(q[0],q[1]);c.rotate(q[2]);
    c.beginPath();c.moveTo(-w,1.8);c.quadraticCurveTo(-w*1.06,-h,0,-h);c.quadraticCurveTo(w*1.06,-h,w,1.8);c.quadraticCurveTo(0,3.6,-w,1.8);c.closePath();fs(c,i%2?stone:'#b0acb8',OUT,1.5);
    c.fillStyle='rgba(40,30,60,.24)';c.beginPath();c.moveTo(-w*.98,.6);c.quadraticCurveTo(0,-.4,w*.98,.6);c.lineTo(w,1.8);c.quadraticCurveTo(0,3.6,-w,1.8);c.closePath();c.fill();
    c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=1;c.beginPath();c.moveTo(-w*.6,-h*.55);c.quadraticCurveTo(-w*.2,-h*.92,w*.35,-h*.85);c.stroke();
    c.strokeStyle='rgba(43,33,48,.55)';c.lineWidth=.8;c.beginPath();c.moveTo(w*.15,-h*.95);c.lineTo(w*.32,-h*.4);c.lineTo(w*.1,.4);c.stroke();
    if(i===1||i===3){c.fillStyle='#6f9d4e';ell(c,-w*.5,-h*.7,1.5,.8);c.fill();ell(c,-w*.2,-h*.86,.9,.5);c.fill()}
    c.restore()});
  /* the harness round its chest, a brass ring for the reins */
  c.beginPath();c.moveTo(8.2,-18.2);c.quadraticCurveTo(10.8,-10,9.2,-1.6);c.strokeStyle=OUT;c.lineWidth=3.6;c.stroke();c.strokeStyle='#6b4a2a';c.lineWidth=2;c.stroke();
  c.strokeStyle='#e2b84d';c.lineWidth=1.3;ell(c,10.3,-11,1.5,1.5);c.stroke();
  /* the saddle blanket, fringed, and the seat */
  const sx=-6.6,sy=-19.6;c.beginPath();c.moveTo(sx-6,sy-.2);c.lineTo(sx+5,sy-1);c.lineTo(sx+5.6,sy+7.6);c.lineTo(sx-5.4,sy+8.4);c.closePath();fs(c,'#a8432f',OUT,1.3);
  line(c,sx-5.4,sy+7,sx+5.6,sy+6.2,'#e2b84d',1.2);c.strokeStyle='#e2b84d';c.lineWidth=.8;c.beginPath();for(let i=0;i<6;i++){const x=sx-4.6+i*2,yy=sy+8.4-i*.16,sw=Math.sin(t*3+i+a)*.5;c.moveTo(x,yy);c.lineTo(x+sw,yy+2)}c.stroke();
  rr(c,sx-4.4,sy-2.4,8.6,3.2,1.4);fs(c,'#6b4a2a',OUT,1.2);
  /* the rider and the reins */
  const lean=-.06-dig*.35+Math.sin(a*2)*.03,rs=.66,rx=sx-.4,ry=sy+.2;
  const hand=[rx+(7.2*Math.cos(lean)-(-4.6)*Math.sin(lean))*rs,ry+(7.2*Math.sin(lean)+(-4.6)*Math.cos(lean))*rs];
  c.strokeStyle='#3b2a22';c.lineWidth=.9;c.beginPath();c.moveTo(hand[0],hand[1]);c.quadraticCurveTo((hand[0]+10.3)/2,(hand[1]-11)/2+2.4+Math.sin(t*2.6)*.6,10.3,-11);c.stroke();
  agE_rider(c,rx,ry,rs,t,a,false,lean,[7.2,-4.6]);
  /* the near hind foot, and the near shovel paw over all */
  ell(c,-12.5+sa*2,-1.4-lift(ca)*.6,3.4,2);fs(c,'#eda0a0',OUT,1.2);c.fillStyle='#f3ead2';for(let i=0;i<3;i++){poly(c,[-10.4+sa*2+i*.2,-2.4+i*1.1-lift(ca)*.6,-8.4+sa*2,-1.6+i*1.2-lift(ca)*.6,-10.4+sa*2,-1.6+i*1.1-lift(ca)*.6]);c.fill()}
  agE_limb(c,8.6,-6.6,nP[0]-1.8,nP[1]-1,fur,3.6);line(c,8.4,-7.4,(8.6+nP[0]-1.8)/2,(-6.6+nP[1]-1)/2-.8,'rgba(255,220,190,.3)',1);agE_shovel(c,nP[0],nP[1],nR,false);
  if(slash>.15&&kk<.85){c.strokeStyle=`rgba(255,255,255,${slash*.85})`;c.lineCap='round';for(let i=0;i<3;i++){c.lineWidth=1.6-i*.3;c.beginPath();c.arc(14+i*1.6,-6+i*1.2,11-i*1.2,-1.2,.35);c.stroke()}}
  if(dig>0)agE_dirt(c,t,dig,false);
  c.restore()};

/* the entries: each leaves the canvas state as it found it */
for(const key of['siege','drake','mole']){const f={siege:agE_siege,drake:agE_drake,mole:agE_mole}[key];NEW_ART[key]=function(c,a,k,t,e,D){c.save();try{f(c,a||0,k||0,t||0,e||{},!!D)}finally{c.restore()}}}

/* ---------- Grutt the Tusk-Lord, Old Croak ---------- */
/* 'tusk'  Grutt the Tusk-Lord, boss of the Greenwood Vale: a war boar with a goblin chieftain on its back (dead: Grutt, the Hollow Tusk).
   'croak' Old Croak, boss of the Blackmire Fork: a colossal bog toad with a goblin witch-doctor in a howdah (dead: Old Croak, Drowned).
   Same conventions as ENEMY_ART: origin = the feet on the ground, facing right, y up is negative; (c,a,k,t,e,D), D = the hollowed world.
   Ability poses are read defensively from e: tusk reads e.windK, e.chargeK, e.hornK; croak reads e.tongueK, e.hopK, e.spitK (all 0..1).
   Croak's mouth (where the game starts the tongue) is agF_CROAK_MOUTH = [45.4,-12.4] in local coords (before the game's 1.2 scale; mirror x when it
   faces left); the jaw is fully open from tongueK = .4 on, and the toad stands still while tongueK > 0 so the point does not move. */
var NEW_ART=window.NEW_ART||(window.NEW_ART={});
var agF_MOUTH=[42,-11.5],agF_CS=1.08;/* the mouth in the toad's own frame, and the toad's overall scale */
window.agF_CROAK_MOUTH=[agF_MOUTH[0]*agF_CS,agF_MOUTH[1]*agF_CS];/* = [45.4,-12.4] */

/* ---------- helpers ---------- */
function agF_col(col){return (typeof REMAP!=='undefined'&&REMAP&&typeof col==='string')?REMAP(col):col}
function agF_f(c,col){c.fillStyle=agF_col(col);c.fill()}
function agF_s(c,col,lw){c.strokeStyle=agF_col(col);c.lineWidth=lw;c.lineCap='round';c.lineJoin='round';c.stroke()}
/* two-bone IK: the knee/elbow between (hx,hy) and (fx,fy); b = +1 bends to the left of the hip->foot line, -1 to the right */
function agF_ik(hx,hy,fx,fy,l1,l2,b){const dx=fx-hx,dy=fy-hy,d=Math.max(.01,Math.hypot(dx,dy)),dd=Math.min(d,l1+l2-.01),a=(l1*l1-l2*l2+dd*dd)/(2*dd),h=Math.sqrt(Math.max(0,l1*l1-a*a)),ux=dx/d,uy=dy/d;
  return[hx+ux*a-uy*h*b,hy+uy*a+ux*h*b]}
/* a limb of two segments: outline both, then fill both, so the joint is clean */
function agF_limb(c,x0,y0,x1,y1,x2,y2,w0,w1,col){line(c,x0,y0,x1,y1,OUT,w0+2.6);line(c,x1,y1,x2,y2,OUT,w1+2.6);line(c,x0,y0,x1,y1,col,w0);line(c,x1,y1,x2,y2,col,w1)}
/* a soft puff of smoke/steam/dust */
function agF_puff(c,x,y,r,col){ell(c,x,y,r,r*.8);agF_f(c,col)}
/* a point along a quadratic */
function agF_q(p0,p1,p2,u){const v=1-u;return[v*v*p0[0]+2*v*u*p1[0]+u*u*p2[0],v*v*p0[1]+2*v*u*p1[1]+u*u*p2[1]]}
/* a curved horn (a war-horn, or a bone one in the dark): mouthpiece p0, bell p2, bent through p1 */
function agF_horn(c,p0,p1,p2,D){const n=9,L=[],R=[];for(let i=0;i<=n;i++){const u=i/n,p=agF_q(p0,p1,p2,u),q=agF_q(p0,p1,p2,Math.min(1,u+.02)),r=agF_q(p0,p1,p2,Math.max(0,u-.02)),tx=q[0]-r[0],ty=q[1]-r[1],tl=Math.hypot(tx,ty)||1,w=.9+u*u*3.4;
    L.push([p[0]-ty/tl*w,p[1]+tx/tl*w]);R.push([p[0]+ty/tl*w,p[1]-tx/tl*w])}
  c.beginPath();c.moveTo(L[0][0],L[0][1]);for(const p of L)c.lineTo(p[0],p[1]);for(let i=R.length-1;i>=0;i--)c.lineTo(R[i][0],R[i][1]);c.closePath();fs(c,D?BONE2:'#f1e6c8',OUT,1.3);
  for(const u of[.32,.6,.84]){const i=Math.round(u*n);line(c,L[i][0],L[i][1],R[i][0],R[i][1],D?'#6d5a4a':'#c99a32',1.6)}
  line(c,(L[2][0]+p0[0])/2,(L[2][1]+p0[1])/2,(L[7][0]+agF_q(p0,p1,p2,.78)[0])/2,(L[7][1]+agF_q(p0,p1,p2,.78)[1])/2,'rgba(255,255,255,.45)',.9);
  const a=Math.atan2(p2[1]-p1[1],p2[0]-p1[0]);c.save();c.translate(p2[0],p2[1]);c.rotate(a);ell(c,.4,0,1.6,4.6);fs(c,D?'#2a1c1c':'#4a2a1a',OUT,1.2);c.restore();
  return a}

/* ================= Grutt the Tusk-Lord ================= */
/* the boar's barrel (body frame: origin = the ground under its middle) */
function agF_boarBody(c,D){c.beginPath();c.moveTo(24,-14);
  if(D){/* the belly hangs in tatters */
    const pts=[[18,-12.5],[14,-9],[10,-12],[5,-8.5],[0,-11.5],[-5,-8],[-10,-11.5],[-15,-9],[-20,-12.5],[-25,-10.5],[-29,-13.5]];for(const p of pts)c.lineTo(p[0],p[1])}
  else c.quadraticCurveTo(0,-9,-26,-13);
  c.quadraticCurveTo(-39,-14,-40,-24);c.quadraticCurveTo(-41,-34,-30,-34);c.quadraticCurveTo(-14,-34,0,-36);c.quadraticCurveTo(12,-40,21,-36);c.quadraticCurveTo(30,-30,28,-20);c.quadraticCurveTo(27,-15,24,-14);c.closePath()}
/* the boar's head (head frame = body frame, turned about the neck at (24,-26)) */
function agF_boarHead(c){c.beginPath();c.moveTo(17,-35);c.quadraticCurveTo(27,-39,35,-31);c.quadraticCurveTo(41,-27,45,-24);c.lineTo(46.5,-23.5);c.quadraticCurveTo(48.6,-20,46.5,-16.5);
  c.quadraticCurveTo(42,-12,35,-13);c.quadraticCurveTo(27,-10,21,-14);c.quadraticCurveTo(15,-20,17,-35);c.closePath()}
function agF_tusk(c,x,y,s,r,col,chip){c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);c.beginPath();c.moveTo(-2,1.5);c.quadraticCurveTo(9,1,11,-8);
  if(chip){c.lineTo(11.6,-11.5);c.lineTo(9.8,-10.6);c.lineTo(10.2,-13.4);c.lineTo(7.4,-11.2);c.quadraticCurveTo(7,-9.4,6.5,-8)}else{c.quadraticCurveTo(12.5,-16,6,-22);c.quadraticCurveTo(9,-14,6.5,-8)}
  c.quadraticCurveTo(4,-3,-2,-2.5);c.closePath();fs(c,col,OUT,1.5/s);
  c.beginPath();c.moveTo(1.5,-.2);c.quadraticCurveTo(8.4,-.4,9.6,-7.6);if(!chip)c.quadraticCurveTo(10.6,-13,7.8,-17.5);agF_s(c,'rgba(255,255,255,.6)',1.1);
  c.beginPath();c.moveTo(5.2,-6.4);c.quadraticCurveTo(7.4,-3.2,4,-2.2);agF_s(c,'rgba(120,95,55,.45)',1);
  for(const q of[[3,-2.2,3.6,1.2],[6.4,-4.2,8.8,-1.6],[7.8,-8.6,10.8,-7.8]])line(c,q[0],q[1],q[2],q[3],'rgba(120,95,55,.45)',.8);
  if(chip){line(c,9,-9.6,10.6,-12,'rgba(60,40,30,.6)',.8)}c.restore()}
/* a boar's leg: hip -> knee -> hoof. bend +1 for a hind leg (hock back), -1 for a fore leg */
function agF_boarLeg(c,hx,hy,fx,fy,bend,w,col,D,low){const kn=agF_ik(hx,hy,fx,fy-2.5,10.4,9.4,bend);
  if(low){/* only the shank and the hoof, drawn again over the head when it charges */
    if(D){line(c,kn[0],kn[1],fx,fy-2.5,OUT,w*.5+2.4);line(c,kn[0],kn[1],fx,fy-2.5,BONE2,w*.5);ell(c,kn[0],kn[1],w*.42,w*.42);fs(c,BONE,OUT,1)}
    else{line(c,kn[0],kn[1],fx,fy-2.5,OUT,w*.68+2.6);ell(c,kn[0],kn[1],w*.5+1.3,w*.5+1.3);agF_f(c,OUT);line(c,kn[0],kn[1],fx,fy-2.5,col,w*.68);ell(c,kn[0],kn[1],w*.5,w*.5);agF_f(c,col);
      c.beginPath();c.moveTo(fx-2.6,fy-4.5);c.lineTo(fx-4.6,fy-1.4);c.lineTo(fx-1.4,fy-2.6);c.lineTo(fx+1,fy-1);c.lineTo(fx+2.6,fy-4.5);fs(c,'#2e2328',OUT,1)}
    poly(c,[fx-2.6,fy-3.2,fx+2.8,fy-3.2,fx+4,fy,fx-3,fy]);fs(c,D?'#1c1820':'#2b2130',OUT,1.2);return}
  if(D){line(c,hx,hy,kn[0],kn[1],OUT,w+2.6);line(c,hx,hy,kn[0],kn[1],col,w);/* the lower leg is bare bone */
    line(c,kn[0],kn[1],fx,fy-2.5,OUT,w*.5+2.4);line(c,kn[0],kn[1],fx,fy-2.5,BONE2,w*.5);ell(c,kn[0],kn[1],w*.42,w*.42);fs(c,BONE,OUT,1);
    c.beginPath();c.moveTo(hx-w*.4,hy);c.lineTo(kn[0]-w*.5,kn[1]-1);c.lineTo(kn[0]-1,kn[1]+2.6);c.lineTo(kn[0]+w*.4,kn[1]-.5);c.lineTo(hx+w*.4,hy);agF_f(c,col)}
  else{agF_limb(c,hx,hy,kn[0],kn[1],fx,fy-2.5,w,w*.68,col);line(c,hx+w*.12,hy+1,kn[0]+w*.12,kn[1],'rgba(255,255,255,.1)',w*.3);
    /* a fetlock tuft */
    c.beginPath();c.moveTo(fx-2.6,fy-4.5);c.lineTo(fx-4.6,fy-1.4);c.lineTo(fx-1.4,fy-2.6);c.lineTo(fx+1,fy-1);c.lineTo(fx+2.6,fy-4.5);fs(c,'#2e2328',OUT,1)}
  poly(c,[fx-2.6,fy-3.2,fx+2.8,fy-3.2,fx+4,fy,fx-3,fy]);fs(c,D?'#1c1820':'#2b2130',OUT,1.2);line(c,fx+.8,fy-3,fx+1.2,fy-.3,'rgba(255,255,255,.25)',.8)}
/* the banner on the chief's back: a pole and a cross-bar, the cloth trailing back (shreds in the dark) */
function agF_banner(c,t,sp,D){const px=-13.6,top=-42,W=19,H=20;
  line(c,-7,-2,px,top-2,OUT,4.6);line(c,-7,-2,px,top-2,D?BONE2:'#6b4a2a',2.4);line(c,px,top+.5,px-W-1,top+2,OUT,3.6);line(c,px,top+.5,px-W-1,top+2,D?BONE2:'#6b4a2a',1.8);
  const P=(u,v)=>{const w=Math.sin(t*(4.6+sp*3)-u*3.2+v*1.2)*(.5+u*1.8)*(1+sp*.6);return[px-u*W-sp*u*u*4+w*.35,top+1+u*1.6+v*H+w*v*.9-sp*u*v*3]};
  if(D){/* shreds of a red rag, frayed, with holes */
    const shreds=[[.04,.2,.92],[.27,.42,.7],[.5,.66,1],[.74,.92,.55]];for(let s=0;s<shreds.length;s++){const q=shreds[s];c.beginPath();const a=P(q[0],0),b=P(q[1],0);c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);
      for(let i=1;i<=4;i++){const p=P(q[1]-(q[1]-q[0])*.1*i/4,q[2]*i/4);c.lineTo(p[0],p[1])}const tip=P((q[0]+q[1])/2,q[2]+.12);c.lineTo(tip[0],tip[1]);for(let i=4;i>=1;i--){const p=P(q[0]+(q[1]-q[0])*.12*i/4,q[2]*i/4-.04);c.lineTo(p[0],p[1])}c.closePath();fs(c,s%2?'#4a0b10':'#6e0a0e',OUT,1.2)}
    const sk=P(.55,.3);drawSkull(c,px,top-6,.42);zeye(c,px-1.4,top-6.6,.7);zeye(c,px+1.6,top-6.6,.7);drip(c,sk[0]-2,sk[1],4,1.1);return}
  c.beginPath();let p=P(0,0);c.moveTo(p[0],p[1]);for(let i=1;i<=6;i++){p=P(i/6,0);c.lineTo(p[0],p[1])}for(let i=1;i<=6;i++){p=P(1,i/6);c.lineTo(p[0],p[1])}
  const tails=[1,.8,.97,.78,1.02,.84,1];for(let i=6;i>=0;i--){p=P(i/6,tails[i]);c.lineTo(p[0],p[1])}for(let i=5;i>=1;i--){p=P(0,i/6);c.lineTo(p[0],p[1])}c.closePath();fs(c,'#c8443a',OUT,1.5);
  /* shade on the far half, a torn hole, the gold fringe on top */
  c.beginPath();p=P(.6,0);c.moveTo(p[0],p[1]);for(let i=4;i<=6;i++){p=P(i/6,0);c.lineTo(p[0],p[1])}for(let i=1;i<=6;i++){p=P(1,i/6*.8);c.lineTo(p[0],p[1])}p=P(.84,.84);c.lineTo(p[0],p[1]);p=P(.66,.9);c.lineTo(p[0],p[1]);c.closePath();agF_f(c,'rgba(60,0,20,.22)');
  const h=P(.78,.6);ell(c,h[0],h[1],1.6,1.2);agF_f(c,'#2b2130');
  c.beginPath();p=P(0,.04);c.moveTo(p[0],p[1]);for(let i=1;i<=6;i++){p=P(i/6,.04);c.lineTo(p[0],p[1])}agF_s(c,'#e2b84d',1.8);
  /* the sign of the Tusk: a boar's skull with two tusks, in bone white */
  const m=P(.45,.48);c.save();c.translate(m[0],m[1]);c.rotate(Math.sin(t*4.6-1.4)*.08);
  for(const s of[-1,1]){c.beginPath();c.moveTo(s*2.4,2.4);c.quadraticCurveTo(s*7.4,2.4,s*6.4,-4.4);c.quadraticCurveTo(s*5.6,-.6,s*2.2,.2);c.closePath();fs(c,'#f1e6c8',OUT,.9)}
  c.beginPath();c.moveTo(-3.4,-3.4);c.quadraticCurveTo(0,-6.4,3.4,-3.4);c.lineTo(2.4,3.6);c.lineTo(-2.4,3.6);c.closePath();fs(c,'#f1e6c8',OUT,1);
  c.fillStyle=agF_col('#2b2130');ell(c,-1.3,-1.6,.9,1.1);c.fill();ell(c,1.3,-1.6,.9,1.1);c.fill();ell(c,-.6,2.2,.4,.6);c.fill();ell(c,.6,2.2,.4,.6);c.fill();c.restore();
  /* a horned skull on the pole's top */
  for(const s of[-1,1]){c.beginPath();c.moveTo(px+s*2,top-7);c.quadraticCurveTo(px+s*7,top-8,px+s*7,top-13);c.quadraticCurveTo(px+s*5,top-9.5,px+s*1.6,top-9.2);c.closePath();fs(c,'#e6dcc0',OUT,.9)}
  drawSkull(c,px,top-6,.42)}
/* the chief's head (head frame: centre of the face). roar 0..1 opens the mouth, puff 0..1 fills his cheeks around the horn */
function agF_chiefHead(c,t,roar,puff,D){const skin=D?ROT3:'#84c043',sk2=D?ROT:'#5f8f31',ef=Math.sin(t*5.2)*.8;
  /* the long ear behind */
  c.beginPath();c.moveTo(-5,-2);c.quadraticCurveTo(-11,-4,-17,-6+ef);c.quadraticCurveTo(-12,1,-5.5,3);c.closePath();fs(c,skin,OUT,1.4);
  if(D){poly(c,[-13,-4.6+ef*.8,-11,-1.8,-14.6,-2.4+ef*.6]);agF_f(c,'#1b0b0e')}else{c.beginPath();c.moveTo(-6,0);c.quadraticCurveTo(-10,-1.6,-14,-4.4+ef);agF_s(c,'rgba(40,70,20,.55)',1.1)}
  /* the face */
  ell(c,0,0,7.6,6.9);fs(c,skin,OUT,1.6);c.save();ell(c,0,0,7.6,6.9);c.clip();ell(c,-5,3,6,6);agF_f(c,'rgba(20,50,10,.18)');ell(c,1,-4,5,3);agF_f(c,'rgba(255,255,255,.12)');c.restore();
  /* the jaw: an underbite with two tusks (dropped open when he roars) */
  const jd=roar*2.6;
  if(puff>0){ell(c,3.6,2.4,3.8+puff*1.2,3+puff*1.1);fs(c,D?ROT3:'#9fd25a',OUT,1.3);ell(c,2.6,1.4,1.4,1);agF_f(c,'rgba(255,255,255,.4)')}
  else{if(roar>.05){ell(c,5.4,3.6+jd*.5,3.4,1.2+jd);fs(c,'#5a0c10',OUT,1.2);ell(c,5.6,4.4+jd*.8,1.8,.8+jd*.3);agF_f(c,'#c2545a');
      for(const x of[3.4,5.2,7]){poly(c,[x-.6,2.4,x,3.8,x+.6,2.4]);agF_f(c,D?BONE2:'#fff')}}
    c.beginPath();c.moveTo(-2,3.4+jd);c.quadraticCurveTo(3,7.6+jd,9,4.4+jd);c.quadraticCurveTo(9.6,3+jd*.5,8.4,2.6+jd*.4);c.quadraticCurveTo(3,4.8+jd,-1.6,1.6);c.closePath();fs(c,D?ROT2:'#7ab33c',OUT,1.3);
    for(const q of[[4.4,3.9],[7.4,3.4]]){poly(c,[q[0]-.9,q[1]+jd,q[0]+.1,q[1]-2.9+jd*.2,q[0]+.9,q[1]+jd-.2]);fs(c,D?BONE2:'#fffbe8',OUT,.8)}
    if(D){line(c,5,6.5+jd,4.8,9.5+jd,'#9c0f14',1.1)}}
  /* the big hooked nose */
  c.beginPath();c.moveTo(4.4,-2.2);c.quadraticCurveTo(11.6,-2,11.4,2.2);c.quadraticCurveTo(9.6,3.4,7.6,2.4);c.quadraticCurveTo(6.4,.6,5,.4);c.closePath();fs(c,D?ROT:'#8fca4c',OUT,1.3);
  if(D){ell(c,10.6,1.6,1.2,1);agF_f(c,GORE)}else{ell(c,8.6,1.6,.8,.6);agF_f(c,'rgba(30,50,10,.7)');line(c,6,-1.2,9.4,-1,'rgba(255,255,255,.35)',.8)}
  /* the eye under a heavy brow, a scar across it */
  if(D){ell(c,2.6,-1.6,2.4,2.3);agF_f(c,'#1b0b0e');zeye(c,2.8,-1.6,1.1)}
  else{ell(c,2.8,-1.5,2.3,2.1);fs(c,'#ffe14d',OUT,1);ell(c,3.5,-1.4,1,1.25);agF_f(c,'#1b1020');ell(c,3.1,-2.1,.4,.4);agF_f(c,'#fff');line(c,.2,-4.6,5.4,-3,OUT,1.8);line(c,1.4,-6,4.6,1.4,'#c98a80',.9)}
  /* the horned helm: an iron cap, a riveted rim, two great horns (one snapped in the dark) */
  for(const s of[-1,1]){if(D&&s>0){c.beginPath();c.moveTo(4,-8);c.quadraticCurveTo(8.6,-9.6,9.4,-12.6);c.lineTo(8.2,-11.6);c.lineTo(7.6,-13.4);c.lineTo(6.4,-11);c.quadraticCurveTo(6,-10,5.6,-6);c.closePath();fs(c,BONE2,OUT,1.2);continue}
    c.beginPath();c.moveTo(s*4.6,-8.4);c.quadraticCurveTo(s*12.6,-9,s*12.8,-18.6);c.quadraticCurveTo(s*10.6,-11.6,s*5.6,-5.2);c.closePath();fs(c,D?BONE2:'#efe6cf',OUT,1.3);
    for(const u of[.35,.62]){const x=s*lerp(5.6,12.2,u),y=lerp(-7.4,-14,u);line(c,x-s*1.4,y+.9,x+s*1.2,y-1,D?'#6d5a4a':'#b8a27a',1)}}
  c.beginPath();c.arc(0,-2.6,8.3,Math.PI,0);c.closePath();fs(c,D?'#5d4f48':'#7f889a',OUT,1.6);
  c.save();c.beginPath();c.arc(0,-2.6,8.3,Math.PI,0);c.closePath();c.clip();ell(c,6,-2,6,9);agF_f(c,D?'rgba(60,20,10,.3)':'rgba(30,30,60,.25)');ell(c,-3.4,-8,3,1.6);agF_f(c,'rgba(255,255,255,.3)');
  if(D){for(const q of[[-3,-6],[2,-8.4],[4.6,-4.2]]){ell(c,q[0],q[1],1.4,1);agF_f(c,'rgba(170,80,30,.7)')}}c.restore();
  line(c,0,-10.8,0,-3.6,D?'#3a3030':'#5d6577',1.4);
  rr(c,-9,-4.6,18,3.2,1.2);fs(c,D?'#4a3c36':'#5d6577',OUT,1.2);for(const x of[-6,-2,2,6]){ell(c,x,-3,.7,.7);agF_f(c,D?'#8a6a55':'#c5ccd8')}}
/* the cleaver (hand frame: the grip at the origin, the blade along -y, its edge to +x) */
function agF_cleaver(c,D){rr(c,-1.3,-1,2.6,7.4,1);fs(c,D?'#3a2a1c':'#6b4a2a',OUT,1.1);ell(c,0,6.6,1.6,1.3);fs(c,D?BONE2:'#c99a32',OUT,.9);
  c.beginPath();c.moveTo(-2.6,-2);c.lineTo(-2.6,-20.5);c.quadraticCurveTo(-2.4,-22.2,-.4,-22.2);c.lineTo(6.6,-22.4);c.quadraticCurveTo(9.6,-21,9.4,-15);c.lineTo(9,-11);c.lineTo(7.8,-10);c.lineTo(8.8,-8.4);c.lineTo(8.2,-3.6);c.quadraticCurveTo(5,-2.2,-2.6,-2);c.closePath();fs(c,D?'#7d6a5e':'#b7c0cc',OUT,1.4);
  c.beginPath();c.moveTo(6.4,-21.4);c.quadraticCurveTo(8.6,-20,8.4,-15);c.lineTo(8,-11.4);c.lineTo(6.8,-10.2);c.lineTo(7.6,-8.4);c.lineTo(7,-4.2);c.lineTo(5.6,-4.4);c.lineTo(6,-20.6);c.closePath();agF_f(c,D?'rgba(200,170,140,.35)':'#e9eef5');
  rr(c,-2.6,-21.6,2.8,19.4,1);agF_f(c,D?'rgba(40,20,10,.35)':'rgba(60,70,90,.35)');ell(c,1.6,-18,1.5,1.5);fs(c,D?'#2a1c1c':'#4d566b',OUT,1);
  for(const y of[-6,-12])ell(c,-1.2,y,.6,.6),agF_f(c,D?BONE2:'#5d6577');
  if(D){for(const q of[[2,-14,2.4],[4,-7,1.8],[0,-9,1.4]]){ell(c,q[0],q[1],q[2],q[2]*.8);agF_f(c,'rgba(150,70,30,.75)')}ell(c,7.4,-12,1.6,4.4);agF_f(c,'rgba(140,15,20,.85)');drip(c,7.8,-4,3,1)}
  else{ell(c,7.6,-13,.9,2.4);agF_f(c,'rgba(170,30,30,.65)')}}

NEW_ART.tusk=function(c,a,k,t,e,D){const P=e||{},wK=clamp(P.windK||0,0,1),cK=clamp(P.chargeK||0,0,1),hK=clamp(P.hornK||0,0,1),sk=swing(k);
  c.save();
  const hide=D?'#5e6150':'#6e5650',legC=D?'#535646':'#5f4a45',legFar=D?'#3c3e34':'#3f3135',bris=D?'#2a2426':'#2e2328';
  /* the gait: a heavy trot, a gallop when it charges; pawing the ground when it winds up */
  const S=lerp(5,8,cK)*(1-wK*.85),L=lerp(3.6,6,cK),bob=Math.abs(Math.cos(a))*1.7*(1-wK)*(1-cK)+cK*(1.5+(1+Math.cos(a))*1.6),
    tilt=wK*.05+cK*(.03+Math.sin(a)*.03)-sk*.03,HS=1.12,hr=wK*.26+cK*.14-sk*.55+Math.sin(a*2)*.03*(1-cK)+Math.sin(t*1.6)*.02,hx=sk*3.5+cK*2.5;
  /* the dust of a charge, kicked up behind */
  if(cK>0){for(let i=0;i<7;i++){const u=(t*2.4+i/7)%1,x=-36-u*34-(i%3)*3,y=-3-u*10-((i*5)%4)*1.5,r=3+u*8;agF_puff(c,x,y,r,D?`rgba(90,60,64,${(1-u)*.55*cK})`:`rgba(196,172,128,${(1-u)*.6*cK})`)}
    for(let i=0;i<4;i++){const u=(t*3.1+i/4)%1;ell(c,-30-u*22,-2-Math.sin(u*Math.PI)*12,1.4,1.2);agF_f(c,D?`rgba(60,30,30,${1-u})`:`rgba(110,80,50,${1-u})`)}
    c.strokeStyle=agF_col(D?`rgba(255,120,110,${.35*cK})`:`rgba(255,255,255,${.5*cK})`);c.lineWidth=1.2;c.lineCap='round';c.beginPath();for(let i=0;i<4;i++){const u=(t*3+i*.37)%1,y=-44+i*9,x=-44-u*20;c.moveTo(x,y);c.lineTo(x-10-i*2,y)}c.stroke()}
  c.translate(0,-bob);c.translate(0,-17);c.rotate(tilt);c.translate(0,17);
  const ph=[a+Math.PI/2,a+Math.PI*1.5],gp=[a+Math.PI/2,a+Math.PI/2+.6,a+Math.PI*1.5,a+Math.PI*1.5+.6];
  const legs=[/* [hipx, phase, bend, front?] near-front, far-front, near-back, far-back */
    [16,lerp(ph[0],gp[0],cK),-1,1],[10,lerp(ph[1],gp[1],cK),-1,1],[-25,lerp(ph[1],gp[2],cK),1,0],[-31,lerp(ph[0],gp[3],cK),1,0]];
  /* a foot: planted and pushing back, then lifted and swung forward; in the charge the fore legs reach and the hind legs kick out behind */
  const foot=(i)=>{const g=legs[i],p=g[1];let fx=g[0]+Math.sin(p)*S,fy=-Math.max(0,Math.cos(p))*L+bob;
    if(cK>0){/* the flying gallop: stretched out (fore legs reaching, hind legs kicked back), then gathered under the belly */
      const q=a+(i%2?.45:0),u=(1+Math.cos(q))/2,gx=g[3]?lerp(g[0]-3,g[0]+15,u):lerp(g[0]+9,g[0]-14,u),gy=g[3]?-u*6-Math.max(0,Math.sin(q))*4:-u*4-Math.max(0,-Math.sin(q))*4;
      fx=lerp(fx,gx,cK);fy=lerp(fy,gy+bob,cK)}
    if(i===0&&wK>0){const pw=t*9;fx=lerp(fx,g[0]+4+Math.sin(pw)*5.5,wK);fy=lerp(fy,bob-Math.max(0,-Math.cos(pw))*4.4,wK)}return[fx,fy]};
  /* the legs, far pair then near pair, all under the barrel */
  for(const i of[1,3]){const f=foot(i);agF_boarLeg(c,legs[i][0],-18,f[0],f[1],legs[i][2],7.4,legFar,D)}
  for(const i of[2,0]){const f=foot(i);agF_boarLeg(c,legs[i][0]+1,-19,f[0],f[1],legs[i][2],9,legC,D)}
  if(wK>0){/* clods thrown back by the pawing hoof */
    const f=foot(0);for(let i=0;i<4;i++){const u=(t*1.8+i/4)%1;ell(c,f[0]-4-u*16,f[1]-2-Math.sin(u*Math.PI)*9,1.3,1.1);agF_f(c,D?`rgba(80,50,50,${(1-u)*wK})`:`rgba(110,80,50,${(1-u)*wK})`)}}
  /* the tail: a thin whip with a tuft (a string of bones in the dark); straight up when it charges, like a warthog's */
  {const ta=lerp(.5+Math.sin(t*3.2)*.35,-1.35+Math.sin(t*14)*.08,cK)+wK*Math.sin(t*9)*.3;c.save();c.translate(-39,-29);c.rotate(Math.PI/2+ta);
    if(D){for(let i=0;i<5;i++){ell(c,i*2.6,Math.sin(i*.9+t*3)*.6,1.3,1.1);fs(c,BONE2,OUT,.8)}}
    else{c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(6,1.5,11,-.5+Math.sin(t*5)*1.2);agF_s(c,OUT,3.2);agF_s(c,hide,1.6);c.beginPath();c.moveTo(10,-.5);c.lineTo(15,-2.6);c.lineTo(13.4,-.2);c.lineTo(15.6,1.6);c.lineTo(10.6,1);c.closePath();fs(c,bris,OUT,1)}c.restore()}
  /* the barrel of the body */
  agF_boarBody(c,D);agF_f(c,hide);
  c.save();agF_boarBody(c,D);c.clip();
  ell(c,-4,-6,48,12);agF_f(c,D?'rgba(0,0,0,.28)':'rgba(30,10,25,.25)');ell(c,-46,-22,12,16);agF_f(c,'rgba(30,10,25,.18)');
  ell(c,-2,-36,30,4);agF_f(c,'rgba(255,240,230,.1)');
  /* the shoulder and the ham, rounded under the hide */
  c.beginPath();c.arc(15,-24,9,Math.PI*.6,Math.PI*1.45);agF_s(c,'rgba(30,10,25,.35)',1.4);c.beginPath();c.arc(-27,-25,10,-Math.PI*.4,Math.PI*.45);agF_s(c,'rgba(30,10,25,.35)',1.4);
  /* hair */
  c.strokeStyle=agF_col(D?'rgba(20,10,10,.3)':'rgba(35,18,24,.32)');c.lineWidth=1;c.lineCap='round';c.beginPath();
  for(let i=0;i<34;i++){const x=-37+((i*29)%66),y=-31+((i*11)%19)+Math.sin(i)*1.2;c.moveTo(x,y);c.lineTo(x-2.6,y+1.8)}c.stroke();
  if(D){/* the flank is torn open: the ribs show, and the spine */
    c.beginPath();c.moveTo(-20,-29);c.quadraticCurveTo(-6,-33,6,-29);c.quadraticCurveTo(10,-22,5,-15);c.lineTo(1,-18);c.lineTo(-3,-13);c.lineTo(-8,-17);c.lineTo(-13,-12.5);c.lineTo(-17,-17);c.quadraticCurveTo(-23,-22,-20,-29);c.closePath();fs(c,'#2a0a0e',OUT,1.4);
    c.beginPath();c.moveTo(-17,-23);c.quadraticCurveTo(-6,-21,4,-24);agF_s(c,'rgba(140,20,25,.6)',2.2);
    for(let i=0;i<6;i++){const x=-15+i*3.8;c.beginPath();c.moveTo(x+1,-30);c.quadraticCurveTo(x+3.4,-22,x,-14.5+(i%2)*1.6);agF_s(c,OUT,3);agF_s(c,BONE,1.6)}
    c.beginPath();c.moveTo(-36,-28);c.quadraticCurveTo(-31,-31.4,-25,-28.4);c.quadraticCurveTo(-29,-26,-34,-24.6);c.closePath();fs(c,BONE2,OUT,1.1);
    for(const q of[[14,-28,3.4],[22,-22,2.4],[-34,-17,2.2],[-26,-31,2.6],[10,-18,2]]){ell(c,q[0],q[1],q[2],q[2]*.7);fs(c,q[0]>0?'#4a5040':MEAT,'rgba(0,0,0,.35)',.8)}}
  else{/* old scars: claw marks across the flank, a stitched gash on the shoulder */
    for(let i=0;i<3;i++)line(c,-35+i*3.2,-29+i*.4,-29+i*3.4,-19+i*.4,'#c98a80',1.2);
    line(c,10,-31,18,-22,'#c98a80',1.4);for(let i=0;i<4;i++){const u=i/3,x=lerp(10,18,u),y=lerp(-31,-22,u);line(c,x-1.4,y+1.2,x+1.4,y-1.2,'rgba(40,20,20,.7)',.8)}}
  c.restore();agF_boarBody(c,D);agF_s(c,OUT,2);
  /* the bristled crest down the spine (vertebrae and a few tufts in the dark); hackles up when it winds up, flat when it charges */
  const crest=[[21,-36.4],[16,-38.6],[11,-39.4],[6,-38.4],[1,-36.8],[-5,-35.6],[-11,-34.8],[-17,-34.4],[-23,-34.2],[-29,-34]];
  if(D){for(let i=1;i<crest.length;i+=1){const p=crest[i];ell(c,p[0],p[1]+.6,1.7,1.5);fs(c,BONE,OUT,.9);if(i%3===0){poly(c,[p[0]-1,p[1],p[0]-4+Math.sin(t*3+i),p[1]-5,p[0]+1,p[1]-.5]);fs(c,bris,OUT,.9)}}}
  else{c.beginPath();c.moveTo(crest[0][0]+1,crest[0][1]+2.4);for(let i=0;i<crest.length;i++){const p=crest[i],len=(i<4?8.6:i<7?7:5)*(1+wK*.45)*(1-cK*.35),sw=Math.sin(t*3.4+i*.8)*.9+Math.sin(a*2-i*.5)*.6-cK*3;
      c.lineTo(p[0]+1.6,p[1]+.6);c.lineTo(p[0]-2.8+sw,p[1]-len);c.lineTo(p[0]-1.6,p[1]+.8)}c.lineTo(crest[crest.length-1][0]-2,crest[crest.length-1][1]+2.4);c.closePath();fs(c,bris,OUT,1.3);
    c.strokeStyle=agF_col('#6a5552');c.lineWidth=.9;c.beginPath();for(let i=0;i<crest.length;i+=2){const p=crest[i],len=(i<4?8.6:i<7?7:5)*(1+wK*.45)*(1-cK*.35)*.6;c.moveTo(p[0]-.6,p[1]);c.lineTo(p[0]-2+Math.sin(t*3.4+i*.8)*.6-cK*2,p[1]-len)}c.stroke()}
  /* the saddle cloth, its girth strap, a skull trophy hung on a cord */
  c.beginPath();c.moveTo(-17,-34.6);c.quadraticCurveTo(-4,-36.6,9,-38.6);c.quadraticCurveTo(12,-31,11.4,-24);
  if(D){c.lineTo(8,-21);c.lineTo(5,-24);c.lineTo(1,-20);c.lineTo(-4,-23.5);c.lineTo(-8,-20.5);c.lineTo(-12,-24);c.lineTo(-16,-21.6)}else{c.quadraticCurveTo(-3,-21,-16.6,-22.6)}
  c.quadraticCurveTo(-18.4,-28,-17,-34.6);c.closePath();fs(c,D?RAG:'#8e2b22',OUT,1.6);
  if(D){ell(c,-6,-28,2.2,1.6);agF_f(c,'#1b0b0e');ell(c,4,-31,1.4,1);agF_f(c,'#1b0b0e')}
  else{c.beginPath();for(let i=0;i<=8;i++){const x=lerp(-16,10.6,i/8),y=lerp(-24.4,-26,i/8)+(i%2?-1.6:0)+Math.sin(i*.6)*.3;i?c.lineTo(x,y):c.moveTo(x,y)}agF_s(c,'#e2b84d',1.5);
    c.beginPath();c.moveTo(-14,-33.2);c.quadraticCurveTo(-3,-35,8,-36.6);agF_s(c,'rgba(255,255,255,.18)',1.4);
    for(const x of[-15,10.8]){const sw=Math.sin(a+x)*.12;c.save();c.translate(x,-23);c.rotate(sw);line(c,0,0,0,4,OUT,2.6);line(c,0,0,0,4,'#e2b84d',1.2);poly(c,[-1.6,4,1.6,4,1.2,7.6,-1.2,7.6]);fs(c,'#e2b84d',OUT,.8);c.restore()}}
  rr(c,-3.4,-23,4.4,10.6,1.2);fs(c,D?'#2b1c12':'#4a2e1e',OUT,1.1);rr(c,-3.8,-19,5.2,3.4,.8);fs(c,D?'#5d4f48':'#c99a32',OUT,.9);
  {const sw=Math.sin(a*2+.5)*.18+Math.sin(t*2)*.06+cK*.5;c.save();c.translate(10.6,-25);c.rotate(sw);line(c,0,0,0,6,OUT,1.6);line(c,0,0,0,6,D?'#c2545a':'#d9c48a',.8);drawSkull(c,0,9.4,.36);if(D)zeye(c,1,9.2,.5);c.restore()}
  /* the saddle */
  c.beginPath();c.moveTo(-15,-35);c.quadraticCurveTo(-16,-42,-12,-42.4);c.lineTo(-9.4,-37.4);c.lineTo(4,-38.6);c.lineTo(5.6,-43);c.quadraticCurveTo(9,-42.6,9,-37.6);c.quadraticCurveTo(-3,-34,-15,-35);c.closePath();fs(c,D?'#2b1c12':'#5b3a22',OUT,1.4);
  /* a studded war-collar behind the head */
  c.beginPath();c.moveTo(14.6,-39.4);c.quadraticCurveTo(10.6,-26,16.6,-14.4);agF_s(c,OUT,6.6);agF_s(c,D?'#2b1c12':'#4a2e1e',4.2);
  for(const u of[.12,.36,.6,.84]){const p=agF_q([14.6,-39.4],[10.6,-26],[16.6,-14.4],u);poly(c,[p[0]-1.4,p[1]-1.6,p[0]-6,p[1]-.4+u*2,p[0]-1.2,p[1]+1.6]);fs(c,D?'#7d6a5e':'#c5ccd8',OUT,1);ell(c,p[0],p[1],1,1);agF_f(c,D?BONE2:'#e6ebf2')}
  if(D){/* old arrows still in the hide */
    for(const q of[[-19,-33.5,-2.2,14],[-2,-36,-1.9,11],[-33,-26,-2.6,10]]){const ex=q[0]+Math.cos(q[2])*q[3],ey=q[1]+Math.sin(q[2])*q[3];line(c,q[0],q[1],ex,ey,OUT,2.6);line(c,q[0],q[1],ex,ey,'#6b5a44',1.2);
      c.save();c.translate(ex,ey);c.rotate(q[2]);poly(c,[0,0,-3.4,-2.2,-1.6,0]);fs(c,'#7a1a1a',OUT,.7);poly(c,[0,0,-3.4,2.2,-1.6,0]);fs(c,'#7a1a1a',OUT,.7);c.restore();ell(c,q[0],q[1],1.4,1);agF_f(c,'#3a0709')}}
  /* --- the head --- */
  c.save();c.translate(24+hx,-26);c.rotate(hr);c.scale(HS,HS);c.translate(-24,26);
  agF_tusk(c,39,-17.4,1.04,-.1,D?'#9a937e':'#cfc4a6',false);
  /* the ear, flicking */
  {const fl=Math.sin(t*2.3)*.12+(Math.sin(t*.9)>.92?Math.sin(t*30)*.2:0)-cK*.5+wK*.2;c.save();c.translate(19,-34.5);c.rotate(fl);c.beginPath();c.moveTo(-1,0);c.quadraticCurveTo(-7,-3,-8,-10);c.quadraticCurveTo(-2,-7,3,-1);c.closePath();fs(c,hide,OUT,1.4);
    if(D){poly(c,[-6,-7,-3.6,-5,-6.2,-4.4]);agF_f(c,'#1b0b0e')}else{c.beginPath();c.moveTo(-1,-1);c.quadraticCurveTo(-5,-3.6,-6.4,-7.4);agF_s(c,'#a8706a',1.4)}c.restore()}
  agF_boarHead(c);agF_f(c,D?BONE2:hide);
  c.save();agF_boarHead(c);c.clip();
  if(D){/* a skull: hide clings to the back of it */
    c.beginPath();c.moveTo(14,-38);c.quadraticCurveTo(24,-40,27,-34);c.lineTo(25,-29);c.lineTo(28,-24);c.lineTo(24,-19);c.lineTo(26,-13);c.lineTo(14,-10);c.closePath();agF_f(c,hide);
    c.beginPath();c.moveTo(27,-34);c.lineTo(25,-29);c.lineTo(28,-24);c.lineTo(24,-19);c.lineTo(26,-13);agF_s(c,OUT,1.1);
    ell(c,40,-12,10,4);agF_f(c,'rgba(60,40,30,.3)');c.beginPath();c.moveTo(30,-25);c.quadraticCurveTo(38,-22,45,-22);agF_s(c,'rgba(60,40,30,.35)',1.2)}
  else{ell(c,33,-11,16,5);agF_f(c,'rgba(30,10,25,.25)');ell(c,28,-37,9,3);agF_f(c,'rgba(255,240,230,.12)');
    c.strokeStyle=agF_col('rgba(35,18,24,.3)');c.lineWidth=1;c.beginPath();for(const q of[[22,-30],[24,-24],[27,-19],[20,-22],[30,-15]]){c.moveTo(q[0],q[1]);c.lineTo(q[0]-2.4,q[1]+1.6)}c.stroke();
    line(c,36,-28,42,-21,'#c98a80',1.1)}
  c.restore();agF_boarHead(c);agF_s(c,OUT,1.9);
  /* the snout's disc, nostrils, the mouth */
  ell(c,46.6,-20,2.3,3.8);fs(c,D?BONE2:'#b07a70',OUT,1.3);ell(c,47,-21.2,.8,.9);agF_f(c,D?'#1b0b0e':'#3a1c22');ell(c,47,-18.4,.7,.8);agF_f(c,D?'#1b0b0e':'#3a1c22');
  if(D){/* teeth in a lipless jaw */
    c.beginPath();c.moveTo(45.6,-15.6);c.quadraticCurveTo(40,-14,33,-15.6);agF_s(c,OUT,1.2);for(let i=0;i<5;i++){const x=35+i*2.2;poly(c,[x-.8,-15.8+i*.06,x,-13.6,x+.8,-15.6]);fs(c,BONE,OUT,.6)}
    for(const q of[[22,-26],[19,-20]]){ell(c,q[0],q[1],1.2,.9);agF_f(c,'rgba(120,20,25,.6)')}}
  else{c.beginPath();c.moveTo(45.8,-15.4);c.quadraticCurveTo(41,-13.6,35,-15.6);agF_s(c,OUT,1.3);poly(c,[42,-14.6,42.8,-17.4,43.8,-14.8]);fs(c,'#f3ead2',OUT,.8)}
  /* warts */
  for(const q of[[37.4,-24.4,2.4],[41,-21.6,1.7],[29.6,-21,1.6]]){ell(c,q[0],q[1],q[2],q[2]*.85);fs(c,D?BONE:'#7d6560',OUT,1);if(!D){ell(c,q[0]-.5,q[1]-.6,q[2]*.4,q[2]*.3);agF_f(c,'rgba(255,255,255,.3)')}}
  /* the eye (a burning socket in the dark) */
  if(D){ell(c,32,-28.4,3,2.6);fs(c,'#1b0b0e',OUT,1);zeye(c,32.4,-28.4,1.3)}
  else{ell(c,32.2,-28.2,2.2,1.9);fs(c,'#ffd34d',OUT,1);ell(c,32.8,-28.1,.95,1.2);agF_f(c,'#1b1020');ell(c,32.3,-28.8,.4,.4);agF_f(c,'#fff');glow(c,32.4,-28.2,5,'255,150,60',.35+wK*.4+cK*.3)}
  /* the spiked iron plate on its brow, rusted in the dark (one spike bent) */
  c.beginPath();c.moveTo(16.5,-36.6);c.lineTo(26,-39.6);c.lineTo(34.4,-35);c.lineTo(43,-28);c.lineTo(45.6,-25.4);c.lineTo(41,-24.6);c.lineTo(33.4,-30.6);c.lineTo(25.4,-33.8);c.lineTo(18,-33.4);c.closePath();fs(c,D?'#6e5a4e':'#8a93a5',OUT,1.5);
  c.beginPath();c.moveTo(18,-33.4);c.lineTo(25.4,-33.8);c.lineTo(33.4,-30.6);c.lineTo(41,-24.6);c.lineTo(43,-28);c.lineTo(34,-32.4);c.lineTo(25.6,-35.8);c.closePath();agF_f(c,D?'rgba(40,15,10,.35)':'rgba(30,30,60,.25)');
  line(c,19,-36,32,-36,'rgba(255,255,255,.35)',1);
  const spikes=[[20.5,-37.8,18.6,-46.4],[26,-39.6,26.2,-48.6],[31.6,-37.2,34.6,-45.6],[37.6,-32.4,42,-38.8]];
  for(let i=0;i<spikes.length;i++){const s=spikes[i];let tx=s[2],ty=s[3];if(D&&i===2){tx=s[0]+6.4;ty=s[1]-3}const nx=(s[1]-ty),ny=(tx-s[0]),nl=Math.hypot(nx,ny)||1,w=1.9;
    poly(c,[s[0]-nx/nl*w,s[1]-ny/nl*w,tx,ty,s[0]+nx/nl*w,s[1]+ny/nl*w]);fs(c,D?'#7d6a5e':'#c5ccd8',OUT,1.1);line(c,s[0]-nx/nl*w*.4,s[1]-ny/nl*w*.4,lerp(s[0],tx,.7),lerp(s[1],ty,.7),'rgba(255,255,255,.4)',.7)}
  for(const q of[[21,-35.6],[28.6,-35.4],[36,-30.4],[41.6,-26.6]]){ell(c,q[0],q[1],.8,.8);agF_f(c,D?'#9a5a2a':'#e6ebf2')}
  if(D){for(const q of[[24,-36],[38,-28.4]]){ell(c,q[0],q[1],1.6,1);agF_f(c,'rgba(170,80,30,.75)')}}
  /* the rein ring, the near tusk (chipped in the dark) */
  ell(c,36.4,-19,1.7,1.7);c.strokeStyle=agF_col(D?'#6e5a4e':'#c5ccd8');c.lineWidth=1;c.stroke();
  ell(c,41.2,-16.6,2.8,2);fs(c,D?'#3a0709':'#7d6560',OUT,1);
  agF_tusk(c,41,-16.6,1.22,0,D?BONE:'#f3ead2',D);
  /* breath: steam from the nostrils, snorting when it winds up (a red reek in the dark) */
  {const n=wK>0?5:3,sp=.8+wK*1.6+cK*1.2,dir=lerp(1,-1.6,cK);for(let i=0;i<n;i++){const u=(t*sp+i/n)%1,x=49+u*12*dir,y=-19+u*3-u*u*8,r=1.8+u*5.4*(1+wK*.4);
    agF_puff(c,x,y,r,D?`rgba(150,60,60,${(1-u)*.35})`:`rgba(245,245,250,${(1-u)*(.45+wK*.25)})`)}}
  c.restore();
  if(cK>.3){const f=foot(0);agF_boarLeg(c,legs[0][0]+1,-19,f[0],f[1],-1,9,legC,D,true)}
  /* --- the chief --- */
  const cb=Math.sin(a*2-1)*1.1*(1-wK)+cK*Math.sin(a*2-.6)*1.2,lean=-.24*wK+.3*cK+.12*sk+Math.sin(a*2-1.2)*.02,cs=Math.cos(lean),sn=Math.sin(lean),
    CS=1.1,toB=(x,y)=>[-4+(x*cs-y*sn)*CS,-36+cb+(x*sn+y*cs)*CS];
  c.save();c.translate(-4,-36+cb);c.rotate(lean);c.scale(CS,CS);
  agF_banner(c,t,cK,D);
  const skin=D?ROT3:'#84c043',sk2=D?ROT:'#5f8f31';
  /* the far arm: the reins, or the war-horn to his lips */
  const hu=clamp(hK*2.4,0,1),head=[5.4,-19.4],mouth=[head[0]+7,head[1]+3.4];
  const fh=[lerp(14,mouth[0]+1,hu),lerp(-4,mouth[1]+1.4,hu)],fsh=[-3,-13],fe=agF_ik(fsh[0],fsh[1],fh[0],fh[1],7,7,-1);
  agF_limb(c,fsh[0],fsh[1],fe[0],fe[1],fh[0],fh[1],5.2,4.6,sk2);
  /* his near leg down the boar's flank, a boot in the stirrup */
  line(c,-1,0,7,8.8,OUT,1.6);line(c,-1,0,7,8.8,D?'#2b1c12':'#3b2a22',.8);
  agF_limb(c,4,-3,11,2.4,9.2,8.6,6.4,5.2,D?RAG:'#5a3d2c');
  c.beginPath();c.moveTo(6.4,6.6);c.lineTo(11.6,6.2);c.quadraticCurveTo(15.6,8.6,15,11);c.lineTo(6.6,11);c.closePath();fs(c,D?'#1c1820':'#3b2a22',OUT,1.3);
  c.beginPath();c.moveTo(5.6,10.6);c.quadraticCurveTo(9.6,14.6,13.6,10.6);agF_s(c,OUT,2.4);agF_s(c,D?'#6e5a4e':'#c5ccd8',1.1);
  if(D){line(c,9.6,6,9.8,9,BONE,1.4)}
  /* the body: a fat belly over a belt; torn open in the dark */
  const jig=1+Math.sin(a*2-1.8)*.045*(1-wK)+cK*.03*Math.sin(a*2);
  ell(c,1,-12.6,9,6.4);fs(c,sk2,OUT,1.5);
  c.save();c.translate(1.6,-7.6);c.scale(1,jig);ell(c,0,0,10.6,8.6);fs(c,skin,OUT,1.7);c.save();ell(c,0,0,10.6,8.6);c.clip();ell(c,6,4,10,9);agF_f(c,D?'rgba(0,0,0,.2)':'rgba(30,60,10,.2)');ell(c,-3.4,-4,4.4,3);agF_f(c,'rgba(255,255,255,.16)');
  if(D){c.beginPath();c.moveTo(-3,-5);c.quadraticCurveTo(5,-7,7.4,-1);c.quadraticCurveTo(5,4.6,-2,3.6);c.quadraticCurveTo(-5.6,-.4,-3,-5);c.closePath();fs(c,'#2a0a0e',OUT,1.2);for(let i=0;i<3;i++){c.beginPath();c.moveTo(-2+i*3,-5+i*.3);c.quadraticCurveTo(1+i*3,-1,-1+i*3,3);agF_s(c,OUT,2.4);agF_s(c,BONE,1.2)}ell(c,3,1.6,2,1.2);agF_f(c,MEAT2)}
  else{c.beginPath();c.arc(2.6,1.8,1.3,.3,Math.PI-.3);agF_s(c,'rgba(30,60,10,.6)',.9)}c.restore();c.restore();
  if(D)drip(c,4,-1,4,1.1);
  /* the belt, a skull for a buckle, the war-horn slung across the front */
  c.beginPath();c.moveTo(-8.8,-3);c.quadraticCurveTo(2,.6,12.2,-3.8);agF_s(c,OUT,4.6);agF_s(c,D?'#2b1c12':'#4a2e1e',2.8);drawSkull(c,4.4,-1.6,.3);
  if(hu<.5){agF_horn(c,[-6,-1],[1,6.6],[11.2,1.4],D);line(c,-6,-1,-6.2,-3.4,OUT,1.2);line(c,10,1,10.6,-3.4,OUT,1.2)}
  /* the fur mantle (a mangy rag in the dark), stirring as he rides */
  c.beginPath();c.moveTo(-10.4,-9.6);c.quadraticCurveTo(-11.6,-17.6,-3,-19);c.lineTo(8.6,-18);c.quadraticCurveTo(14.4,-14.6,12.6,-9.4);
  for(let i=0;i<=8;i++){const x=lerp(12.6,-10.4,i/8),y=-9.4+(i%2?3.4:0)+Math.sin(t*3+i*1.3+a)*.6+(D&&i%3===1?1.6:0);c.lineTo(x+(i%2?.8:0),y)}c.closePath();fs(c,D?RAG:'#8a6644',OUT,1.5);
  c.strokeStyle=agF_col(D?'rgba(0,0,0,.35)':'#5a3e28');c.lineWidth=1;c.beginPath();for(let i=0;i<7;i++){const x=-8+i*3;c.moveTo(x,-16.4+Math.abs(i-3)*.3);c.lineTo(x-.8,-11+Math.sin(t*3+i)*.4)}c.stroke();
  c.strokeStyle=agF_col(D?'rgba(255,255,255,.12)':'#b08a5e');c.beginPath();for(let i=0;i<6;i++){const x=-6.6+i*3.2;c.moveTo(x,-17.6);c.lineTo(x-.6,-13.8)}c.stroke();
  if(D){line(c,-6,-15,-2,-13,BONE2,1.3);line(c,3,-16,6,-12,BONE2,1.3)}else{ell(c,10.4,-13,1.8,1.8);fs(c,'#e2b84d',OUT,1)}
  /* the head */
  const roar=Math.max(cK,sk*.9,wK*.35)*(1-hu),puff=hu>.6?(hu-.6)/.4:0;
  c.save();c.translate(head[0],head[1]+(D?Math.sin(t*2)*.3:0));c.rotate(-lean*.4+(D?.08:0));c.scale(1.1,1.1);agF_chiefHead(c,t,roar,puff,D);c.restore();
  /* the war-horn at his mouth, and its call */
  if(hu>=.5){const b=[mouth[0]+14,mouth[1]-10],ang=agF_horn(c,[mouth[0]+.6,mouth[1]+.4],[mouth[0]+9,mouth[1]+3],b,D);
    ell(c,fh[0],fh[1],2.7,2.5);fs(c,skin,OUT,1.2);
    if(hK>.35){const g=clamp((hK-.35)/.3,0,1);for(let i=0;i<3;i++){const u=(t*1.8+i/3)%1,r=4+u*20;c.beginPath();c.arc(b[0],b[1],r,ang-.75,ang+.75);agF_s(c,D?`rgba(255,80,60,${(1-u)*.85*g})`:`rgba(255,236,170,${(1-u)*.9*g})`,2.2-u*.8)}
      glow(c,b[0]+3,b[1]-1,12,D?'255,60,40':'255,220,130',.35*g)}}
  else{ell(c,fh[0],fh[1],2.7,2.5);fs(c,skin,OUT,1.2)}
  /* the near arm and the cleaver: resting, raised high to wind up, thrust out in the charge, brought down in the chop */
  const POSE={rest:[19,-13,.55],up:[6,-28,-1.35],down:[20,-3,1.95],lance:[18,-12,1.25],low:[3,-27,-.9]};
  let hp=POSE.rest.slice();const mix=(A,B,u)=>[lerp(A[0],B[0],u),lerp(A[1],B[1],u),lerp(A[2],B[2],u)],ez=u=>u*u*(3-2*u);
  hp=mix(hp,POSE.up,ez(wK));hp=mix(hp,POSE.lance,ez(cK)*(1-wK));hp=mix(hp,POSE.low,ez(hu)*(1-wK)*(1-cK));
  if(k>0){const st=hp.slice();if(k<.32)hp=mix(st,POSE.up,ez(k/.32));else if(k<.5)hp=mix(POSE.up,POSE.down,ez((k-.32)/.18));else hp=mix(POSE.down,st,ez((k-.5)/.5))}
  const nsh=[8,-12.4],ne=agF_ik(nsh[0],nsh[1],hp[0],hp[1],7,7,1);
  agF_limb(c,nsh[0],nsh[1],ne[0],ne[1],hp[0],hp[1],5.6,5,skin);
  /* a spiked bracer */
  {const ax=hp[0]-ne[0],ay=hp[1]-ne[1],al=Math.hypot(ax,ay)||1,bx=ne[0]+ax*.55,by=ne[1]+ay*.55;c.save();c.translate(bx,by);c.rotate(Math.atan2(ay,ax));rr(c,-2.6,-3.2,5.2,6.4,1.2);fs(c,D?'#2b1c12':'#5b3a22',OUT,1.1);
    for(const x of[-1,1.4])poly(c,[x-.8,-3,x+.8,-3,x,-5.6]),fs(c,D?BONE2:'#c5ccd8',OUT,.7);c.restore()}
  if(D)line(c,ne[0],ne[1],lerp(ne[0],hp[0],.5),lerp(ne[1],hp[1],.5),BONE,1.4);
  c.save();c.translate(hp[0],hp[1]);c.rotate(hp[2]);agF_cleaver(c,D);c.restore();
  if(k>.36&&k<.62){const u=(k-.36)/.26;c.beginPath();c.arc(nsh[0],nsh[1],23,lerp(-2.6,-.5,u)-.9,lerp(-2.6,-.5,u));agF_s(c,`rgba(255,255,255,${.6*(1-u)})`,2.4)}
  ell(c,hp[0],hp[1],2.8,2.6);fs(c,skin,OUT,1.2);
  c.restore();
  /* the reins, from his fist to the ring at the boar's mouth */
  if(hu<.5){const h=toB(fh[0],fh[1]),r0=[36.4,-19],cr=Math.cos(hr),sr=Math.sin(hr),r=[24+hx+((r0[0]-24)*cr-(r0[1]+26)*sr)*HS,-26+((r0[0]-24)*sr+(r0[1]+26)*cr)*HS];
    c.beginPath();c.moveTo(h[0],h[1]);c.quadraticCurveTo((h[0]+r[0])/2,Math.max(h[1],r[1])+4-cK*3,r[0],r[1]);agF_s(c,OUT,2.2);agF_s(c,D?'#5a4a44':'#8c5c30',1)}
  /* in the dark: red motes circling the pair */
  if(D){for(let i=0;i<4;i++){const g=t*1.3+i*TAU/4;glow(c,Math.cos(g)*36,-34+Math.sin(g)*10,5,'255,60,50',.55)}}
  c.restore()};

/* ================= Old Croak ================= */
/* a tapered capsule from (x0,y0) radius r0 to (x1,y1) radius r1 (a frog's thigh, a shin, a forearm) */
function agF_taper(c,x0,y0,r0,x1,y1,r1){const a=Math.atan2(y1-y0,x1-x0);c.beginPath();c.arc(x0,y0,r0,a+Math.PI/2,a+Math.PI*1.5);c.arc(x1,y1,r1,a-Math.PI/2,a+Math.PI/2);c.closePath()}
/* webbed toes fanned from (x,y) toward angle ang; n toes of length len; tips kept on or above the ground (y<=gy) */
function agF_toes(c,x,y,ang,len,spr,n,col,web,D,gy){const tips=[];for(let i=0;i<n;i++){const g=ang+(i-(n-1)/2)*spr,l=len*(1-Math.abs(i-(n-1)/2)*.12);tips.push([x+Math.cos(g)*l,Math.min(gy==null?1e9:gy,y+Math.sin(g)*l)])}
  c.beginPath();c.moveTo(x,y);for(const p of tips)c.lineTo(lerp(x,p[0],.78),lerp(y,p[1],.78));c.closePath();agF_f(c,web);
  c.beginPath();for(const p of tips){c.moveTo(x,y);c.lineTo(p[0],p[1])}agF_s(c,OUT,3.6);agF_s(c,col,1.6);
  c.beginPath();for(const p of tips){c.moveTo(p[0]+1.5,p[1]);c.ellipse(p[0],p[1],1.5,1.2,0,0,TAU)}fs(c,D?BONE2:col,OUT,.9)}
/* the body without its lower jaw (D: bloated) */
function agF_toadBody(c,D){const b=D?1.06:1;c.beginPath();c.moveTo(44,-17.5);c.quadraticCurveTo(46.5,-24,40,-29.5);c.quadraticCurveTo(30,-38.5*b,12,-39.5*b);c.quadraticCurveTo(-14,-43*b,-32,-32*b);
  c.quadraticCurveTo(-46*b,-22,-38.5,-10);c.quadraticCurveTo(-32,-2,-14,-2.5);c.quadraticCurveTo(4,-2,18,-7);c.quadraticCurveTo(15,-13,16,-19);c.quadraticCurveTo(32,-15,44,-17.5);c.closePath()}
function agF_toadJaw(c){c.beginPath();c.moveTo(16,-19);c.quadraticCurveTo(32,-15,44,-17.5);c.quadraticCurveTo(45.6,-14,41,-12);c.quadraticCurveTo(30,-6,18,-7);c.quadraticCurveTo(15,-13,16,-19);c.closePath()}
/* a bulging toad's eye: a gold iris, a bar of a pupil, a heavy lid (lid 0 open .. 1 shut). D: one is milky and blind, the other a burning socket */
function agF_toadEye(c,x,y,r,lid,skin,D,blind,look){ell(c,x,y+.4,r*1.32,r*1.2);fs(c,skin,OUT,1.5);
  if(D&&!blind){ell(c,x+.4,y,r,r*.92);fs(c,'#1b0b0e',OUT,1);zeye(c,x+.6,y,r*.42);ell(c,x,y-r*.5,r*1.1,r*.45);agF_f(c,skin);return}
  ell(c,x+.4,y,r,r*.92);fs(c,D?'#cfd6c4':'#f2c23a',OUT,1.1);
  c.save();ell(c,x+.4,y,r,r*.92);c.clip();ell(c,x+.4,y+r*.7,r*1.2,r*.6);agF_f(c,D?'rgba(90,110,100,.35)':'rgba(190,110,20,.55)');
  if(!D){c.strokeStyle=agF_col('rgba(120,70,10,.45)');c.lineWidth=.7;c.beginPath();for(let i=0;i<8;i++){const g=i*TAU/8;c.moveTo(x+.4+Math.cos(g)*r*.45,y+Math.sin(g)*r*.42);c.lineTo(x+.4+Math.cos(g)*r*.9,y+Math.sin(g)*r*.84)}c.stroke()}
  const pw=r*(.62+(look||0)*.15),ph=r*(.24+(look||0)*.5);ell(c,x+.4+r*.18,y,pw,ph);agF_f(c,D?'rgba(150,165,150,.8)':'#1b1020');ell(c,x-r*.3,y-r*.38,r*.24,r*.2);agF_f(c,'rgba(255,255,255,.85)');
  /* the lid */
  const ly=y-r*.95+lid*r*1.95;c.beginPath();c.moveTo(x-r*1.2,y-r*1.4);c.lineTo(x+r*1.4,y-r*1.4);c.lineTo(x+r*1.4,ly-r*.1);c.quadraticCurveTo(x+.4,ly+r*.35,x-r*1.2,ly-r*.1);c.closePath();agF_f(c,skin);c.restore();
  c.beginPath();c.moveTo(x-r*.95,ly+r*.05);c.quadraticCurveTo(x+.4,ly+r*.42,x+r*1.15,ly-r*.05);agF_s(c,OUT,1.3);
  ell(c,x+.4,y,r,r*.92);c.strokeStyle=agF_col(OUT);c.lineWidth=1.1;c.stroke()}
/* a swamp lantern: a little iron cage with a firefly glow (red in the dark) */
function agF_lantern(c,x,y,t,D,ph){const f=.75+.25*Math.sin(t*7+ph)*Math.sin(t*2.3+ph);glow(c,x,y+1,12+f*3,D?'255,60,40':'200,255,120',.5*f+.15);
  rr(c,x-2.8,y-2.6,5.6,7.4,1.4);fs(c,D?'#2a1c1c':'#3a3540',OUT,1.1);c.fillStyle=agF_col(D?`rgba(255,${90+f*60|0},60,.95)`:`rgba(${210+f*40|0},255,${120+f*60|0},.95)`);rr(c,x-1.7,y-1.4,3.4,5,1);c.fill();
  line(c,x,y-1.4,x,y+3.6,OUT,.8);poly(c,[x-3.4,y-2.4,x+3.4,y-2.4,x,y-5.4]);fs(c,D?'#2a1c1c':'#3a3540',OUT,1)}
/* the witch-doctor (origin: the floor of the howdah), in his seat; o = {sw, shake, cast, hold, lean} */
function agF_witchDoc(c,t,o,D){const skin=D?'#7f948c':'#84c043',sk2=D?'#5c6e68':'#5f8f31',sw=o.sw,cast=o.cast,hold=o.hold;
  c.save();c.rotate(sw+o.lean);
  /* the cloak of moss and leaves (a drowned rag of weed in the dark) */
  c.beginPath();c.moveTo(-6.5,0);c.quadraticCurveTo(-7.6,-8,-3.6,-11.6);c.lineTo(4,-11.6);c.quadraticCurveTo(7.6,-8,6.8,0);c.closePath();fs(c,D?'#3f4f40':'#4f7a3a',OUT,1.4);
  c.strokeStyle=agF_col(D?'#2a3a2c':'#3a5f2a');c.lineWidth=1;c.beginPath();for(let i=0;i<4;i++){const x=-4.6+i*3;c.moveTo(x,-10);c.lineTo(x-.4,-1)}c.stroke();
  for(const q of[[-6,-6,.6],[5.6,-5,-.6],[-5,-2,.4],[4.8,-1.6,-.3]]){c.save();c.translate(q[0],q[1]);c.rotate(q[2]);ell(c,0,0,2.4,1.1);fs(c,D?'#4a5a48':'#6aa04a',OUT,.7);c.restore()}
  /* the far arm: a hand raised to the swamp, green fire in it (red in the dark) */
  const fa=[-7.4+hold*2.4,-19.4-hold*2+Math.sin(t*3)*.6+cast*-2],fe=agF_ik(-3.6,-10,fa[0],fa[1],5,5,-1);agF_limb(c,-3.6,-10,fe[0],fe[1],fa[0],fa[1],2.6,2.2,sk2);ell(c,fa[0],fa[1],1.7,1.6);fs(c,sk2,OUT,.9);
  if(!hold){const g=.6+.4*Math.sin(t*9);glow(c,fa[0],fa[1]-1.5,6+cast*6,D?'255,60,40':'150,255,90',.6*g+cast*.3);for(let i=0;i<3;i++){const u=(t*1.5+i/3)%1;ell(c,fa[0]+Math.sin(u*9+i)*2,fa[1]-2-u*7,.8*(1-u)+.3,.8*(1-u)+.3);agF_f(c,D?`rgba(255,90,60,${1-u})`:`rgba(190,255,120,${1-u})`)}}
  /* a necklace of teeth */
  c.beginPath();c.moveTo(-4,-10.6);c.quadraticCurveTo(0,-6.6,4.4,-10.4);agF_s(c,D?'#5a4a44':'#8c5c30',.9);for(let i=0;i<5;i++){const u=(i+.5)/5,x=lerp(-3.6,4,u),y=-10.4+Math.sin(u*Math.PI)*3.6;poly(c,[x-.8,y,x+.8,y,x,y+2.2]);fs(c,BONE,OUT,.6)}
  /* the head: big ears with rings, a bone through the nose, a painted skull for a face */
  const hx=1.4,hy=-15.6;
  for(const s of[-1,1]){c.beginPath();c.moveTo(hx+s*3,hy-1);c.quadraticCurveTo(hx+s*8,hy-3.4+Math.sin(t*4+s)*.6,hx+s*10.4,hy-1.6);c.quadraticCurveTo(hx+s*7,hy+1.6,hx+s*3,hy+1.8);c.closePath();fs(c,skin,OUT,1.1);
    c.beginPath();c.arc(hx+s*7,hy+1.8,1.3,0,TAU);agF_s(c,D?'#8a7a5a':'#e2b84d',.9)}
  if(D){/* seaweed hair over a drowned face */
    ell(c,hx,hy,4.8,4.6);fs(c,skin,OUT,1.3);ell(c,hx+1.6,hy-.6,1.5,1.6);agF_f(c,'#1b0b0e');zeye(c,hx+1.8,hy-.6,.7);ell(c,hx-1.8,hy-.6,1.3,1.4);agF_f(c,'#1b0b0e');
    c.beginPath();c.moveTo(hx-1,hy+2.4);c.lineTo(hx+3.4,hy+2.2);agF_s(c,OUT,.9);for(const x of[-.2,1.2,2.6])line(c,hx+x,hy+2.2,hx+x,hy+3.4,BONE,.6);
    c.strokeStyle=agF_col('#2f4a32');c.lineWidth=1.4;c.beginPath();for(let i=0;i<4;i++){const x=hx-4.6+i*1.4;c.moveTo(x+1,hy-4.4);c.quadraticCurveTo(x-2+Math.sin(t*2+i)*.6,hy-1,x-1.6+Math.sin(t*1.6+i)*1,hy+5+i%2*1.6)}c.moveTo(hx+2,hy-4.4);c.quadraticCurveTo(hx+3.6,hy-2,hx+3.2+Math.sin(t*2)*.5,hy+.6);c.stroke()}
  else{ell(c,hx,hy,4.8,4.6);fs(c,skin,OUT,1.3);
    /* the white paint: sockets, a jaw of drawn teeth */
    ell(c,hx+1.6,hy-.8,2,2);agF_f(c,'#f1ead6');ell(c,hx-1.9,hy-.8,1.7,1.9);agF_f(c,'#f1ead6');rr(c,hx-2.4,hy+1.8,5.6,2,.8);agF_f(c,'#f1ead6');
    for(const x of[-1,.6,2.2])line(c,hx+x,hy+1.9,hx+x,hy+3.7,OUT,.6);
    ell(c,hx+1.9,hy-.8,.9,1);agF_f(c,'#1b1020');ell(c,hx-1.6,hy-.8,.8,.9);agF_f(c,'#1b1020');ell(c,hx+2.2,hy-1.1,.35,.35);agF_f(c,'#ffe14d');
    line(c,hx+2.4,hy+.4,hx+6.2,hy-.4,OUT,1.8);line(c,hx+2.4,hy+.4,hx+6.2,hy-.4,BONE,.9);ell(c,hx+4.6,hy+.6,1.6,1.1);fs(c,skin,OUT,.8)}
  /* the headdress: a band, a bird's skull, three feathers (sodden and drooping in the dark) */
  rr(c,hx-4.6,hy-4.6,9.2,2.2,.8);fs(c,D?'#3a2a1c':'#8e2b22',OUT,.9);
  const fl=[[-.5,D?'#3a3a40':'#c8443a'],[0,D?'#2a3a30':'#e2b84d'],[.5,D?'#3a2a30':'#3f9f9a']];
  for(let i=0;i<3;i++){const g=-Math.PI/2-.55+i*.42+Math.sin(t*3+i)*.06+(D?-.5+i*.1:0),L=D?7:9-Math.abs(i-1)*1.2;c.save();c.translate(hx-1+i*1.2,hy-4.4);c.rotate(g+Math.PI/2);
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-1.8,-L*.5,0,-L);c.quadraticCurveTo(1.8,-L*.5,0,0);fs(c,fl[i][1],OUT,.8);line(c,0,0,0,-L*.85,'rgba(255,255,255,.35)',.5);c.restore()}
  drawSkull(c,hx+2.6,hy-5.4,.22);
  /* the near arm: the rattle, shaken (a skull on a stick in the dark) */
  const ra=.45+Math.sin(t*15)*.3*o.shake+cast*.2-hold*.9,rh=[8.2+hold*-.6,-9.4-hold*6-cast*2.4],re=agF_ik(3.6,-10,rh[0],rh[1],4.4,4.4,-1);agF_limb(c,3.6,-10,re[0],re[1],rh[0],rh[1],2.6,2.2,skin);
  c.save();c.translate(rh[0],rh[1]);c.rotate(ra);line(c,0,2,0,-6,OUT,2.2);line(c,0,2,0,-6,D?BONE2:'#7a4a22',1);
  if(D){drawSkull(c,0,-8,.3);zeye(c,-.8,-8.4,.45)}else{ell(c,0,-9,3.4,4.2);fs(c,'#d4903a',OUT,1.1);c.beginPath();c.moveTo(-3,-8.4);c.quadraticCurveTo(0,-7.2,3,-8.4);c.moveTo(-2.6,-10.6);c.quadraticCurveTo(0,-9.6,2.6,-10.6);agF_s(c,'#7a4a22',.8);ell(c,-1.1,-10.6,.8,1.1);agF_f(c,'rgba(255,255,255,.45)');
    for(const s of[-1,1])line(c,0,-12.6,s*2.6,-15.2,'#c8443a',1.1)}
  c.restore();ell(c,rh[0],rh[1],1.7,1.6);fs(c,skin,OUT,.9);
  c.restore()}

NEW_ART.croak=function(c,a,k,t,e,D){const P=e||{},tK=clamp(P.tongueK||0,0,1),hK=clamp(P.hopK||0,0,1),sK=clamp(P.spitK||0,0,1),bite=swing(k),ez=u=>u*u*(3-2*u);
  c.save();c.scale(agF_CS,agF_CS);
  const skin=D?'#6e7a6e':'#7a8440',blot=D?'#5a5262':'#58702e',brown=D?'#5d5b4a':'#6e5a30',wart=D?'#8f9a8c':'#a9b862',belly=D?'#b8b49e':'#e2d690',sacC=D?'#c4bca8':'#efe4a8',
    farC=D?'#535d55':'#55702c',web=D?'rgba(120,60,70,.55)':'rgba(70,95,35,.75)';
  /* --- the hop: crouch, a long leap with the legs stretched out, a splash on landing --- */
  let Y=0,R=0,sq=0,ext=0,air=0,land=0;
  if(hK>0){if(hK<.12){const u=hK/.12;sq=.13*ez(u);R=-.05*u}
    else if(hK<.88){const u=(hK-.12)/.76;air=Math.sin(Math.PI*u);Y=-34*air;ext=clamp(air*1.8,0,1);R=-.24*Math.cos(Math.PI*u);sq=-.07*air}
    else{const u=(hK-.88)/.12;land=1-u;sq=.13*land;R=.04*land}}
  /* landing: rings and spray of swamp water (bloody water in the dark) */
  if(hK>.82){const u=clamp((hK-.82)/.18,0,1);for(let i=0;i<2;i++){const r=20+u*30+i*10;c.beginPath();c.ellipse(0,0,r,r*.28,0,0,TAU);agF_s(c,D?`rgba(150,40,40,${(1-u)*.7})`:`rgba(220,240,255,${(1-u)*.8})`,2-i*.6)}
    for(let i=0;i<9;i++){const g=Math.PI+.2+i*.34,d=16+u*26;ell(c,Math.cos(g)*d*1.4,-Math.sin(u*Math.PI)*16*(1-Math.abs(i-4)/6)-2,1.8,1.6);agF_f(c,D?`rgba(140,30,30,${1-u})`:`rgba(170,210,190,${1-u})`)}}
  /* the crawl: diagonal pairs, a sway, a heave of the shoulders */
  const still=Math.max(tK,sK>0?1:0,hK>0?1:0),walk=1-still,lurch=Math.sin(a)*.025*walk,bob=Math.abs(Math.sin(a))*1.4*walk,breath=Math.sin(t*2.2);
  const pf=sK<=0?0:sK<.7?ez(sK/.7):1-ez((sK-.7)/.3),puff=Math.max(.14+.1*breath,pf),
    th=Math.max(.48*ez(Math.min(1,tK*2.5)),.42*bite,sK>.7?.28*Math.sin(Math.PI*(sK-.7)/.3):0);
  c.save();c.translate(bite*3,Y-bob);c.translate(0,-20);c.rotate(R+lurch-pf*.06+bite*.04);c.translate(0,20);c.scale(1+sq*.7,(1-sq)*(1+breath*.01));
  const p1=a,p2=a+Math.PI;
  /* leg targets (crawl -> leap) */
  const lift=(p,h)=>Math.max(0,Math.cos(p))*h*walk;
  const hind=(p,dx)=>{const ax=lerp(-31+Math.sin(p)*4*walk+dx,-50+dx*.5,ext),ay=lerp(-2.5-lift(p,3),-7,ext),fx=lerp(ax+13,ax-10,ext),fy=lerp(-1.4-lift(p,3)*.5,-4,ext);return[ax,ay,fx,fy]};
  const fore=(p,dx)=>{let wx=lerp(28+Math.sin(p)*4.5*walk+dx,40+dx,ext),wy=lerp(-1.6-lift(p,4.5),-4-(hK>.5?-3:3),ext);if(land>0)wx+=land*2;return[wx,wy]};
  /* far legs, behind the body */
  {const h=hind(p2,-5);const kn=agF_ik(-29,-18,h[0],h[1],15,14,-1);agF_taper(c,kn[0],kn[1],3.6,h[0],h[1],2.4);fs(c,farC,OUT,1.4);agF_taper(c,h[0],h[1],2.2,h[2],h[3],1.6);fs(c,farC,OUT,1.2);
    agF_toes(c,h[2],h[3],lerp(.1,Math.PI-.1,ext),6,.42,4,farC,web,D,0);
    const w=fore(p2,-7),el=agF_ik(12,-13,w[0],w[1],9,8.6,1);agF_taper(c,12,-13,3.6,el[0],el[1],2.8);fs(c,farC,OUT,1.3);agF_taper(c,el[0],el[1],2.6,w[0],w[1],2);fs(c,farC,OUT,1.2);agF_toes(c,w[0],w[1],lerp(-.05,.6,ext),5,.4,4,farC,web,D,0)}
  /* reeds and a cattail stuck in its back, behind the howdah (dead stalks in the dark) */
  {const rs=[[-30,-31,-.5,22],[-27,-33,-.25,27],[-24,-34.6,-.05,19],[-34,-28,-.75,15]];for(let i=0;i<rs.length;i++){const q=rs[i],g=q[2]+Math.sin(t*1.6+i)*.06+Math.sin(a+i)*.03*walk-ext*.3,ex=q[0]+Math.sin(g)*q[3],ey=q[1]-Math.cos(g)*q[3];
    c.beginPath();c.moveTo(q[0],q[1]);c.quadraticCurveTo(q[0]+Math.sin(g)*q[3]*.4,q[1]-Math.cos(g)*q[3]*.6,ex,ey);agF_s(c,OUT,2.8);agF_s(c,D?'#7a7058':'#8fae4a',1.3);
    if(i===1){c.save();c.translate(lerp(q[0],ex,.8),lerp(q[1],ey,.8));c.rotate(g);rr(c,-1.8,-4,3.6,8,1.6);fs(c,D?'#3a2a20':'#6b4a2a',OUT,1);c.restore()}
    if(i===2||i===3){c.save();c.translate(ex,ey);c.rotate(g-.6);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(3,-4,1,-9);c.quadraticCurveTo(-1,-4,0,0);fs(c,D?'#6a6250':'#9cc25a',OUT,.9);c.restore()}}}
  /* the body */
  agF_toadBody(c,D);agF_f(c,skin);
  c.save();agF_toadBody(c,D);c.clip();
  ell(c,-10,-1,38,8.6);agF_f(c,belly);ell(c,-10,4,46,7);agF_f(c,D?'rgba(30,20,30,.25)':'rgba(20,40,10,.22)');ell(c,-48,-18,13,20);agF_f(c,'rgba(20,30,10,.2)');
  ell(c,-6,-38,28,5);agF_f(c,D?'rgba(220,230,220,.12)':'rgba(255,255,210,.16)');
  c.beginPath();for(const q of[[-20,-31,6.5,4],[-6,-35,5,3],[-31,-19,4,5.6],[4,-28,4.4,3],[-12,-21,5.6,3.6],[-36,-28,3,2.4],[22,-30,3,2]]){c.moveTo(q[0]+q[2],q[1]);c.ellipse(q[0],q[1],q[2],q[3],0,0,TAU)}agF_f(c,blot);
  c.beginPath();for(const q of[[-28,-25,3,2.2],[-2,-24,3.4,2.2],[14,-24,2.6,1.8]]){c.moveTo(q[0]+q[2],q[1]);c.ellipse(q[0],q[1],q[2],q[3],0,0,TAU)}agF_f(c,brown);
  if(D){/* the side has burst: ribs in a wet black split */
    c.beginPath();c.moveTo(-22,-27);c.quadraticCurveTo(-9,-33,6,-27);c.lineTo(4,-22);c.lineTo(7,-17);c.quadraticCurveTo(-6,-11,-18,-14);c.lineTo(-16,-18);c.lineTo(-22,-20);c.closePath();fs(c,'#2a0a0e',OUT,1.4);
    c.beginPath();c.moveTo(-18,-20);c.quadraticCurveTo(-7,-17,3,-21);agF_s(c,'rgba(150,25,30,.7)',2.4);
    for(let i=0;i<5;i++){const x=-17+i*4.6;c.beginPath();c.moveTo(x+.6,-29+Math.abs(i-2)*.8);c.quadraticCurveTo(x+3.6,-21,x+.4,-14.6);agF_s(c,OUT,3);agF_s(c,BONE,1.6)}
    ell(c,-6,-15.4,3,1.6);agF_f(c,MEAT2);
    /* leeches */
    for(const q of[[14,-31,.4],[-30,-14,-.6],[-12,-36,.2]]){c.save();c.translate(q[0],q[1]);c.rotate(q[2]);ell(c,0,0,3,1.3);fs(c,'#2a2228',OUT,.8);ell(c,-.6,-.4,1.2,.4);agF_f(c,'rgba(255,255,255,.2)');c.restore()}}
  /* warts */
  const warts=[[-26,-30,2.2],[-17,-35,1.8],[-8,-37,2],[-30,-23,1.7],[-21,-25,2.4],[-13,-29,1.5],[-3,-31,1.9],[5,-34,1.5],[-35,-15,1.8],[-7,-22,1.6],[3,-26,2.1],[11,-29,1.5],[-24,-15,1.4],[-14,-17,1.9],[9,-20,1.4],[35,-28,1.2],[38,-24,1],[19,-33,1.3],[-38,-24,1.3],[-1,-17,1.3]];
  const wl=warts.filter(w=>!(D&&w[0]>-23&&w[0]<8&&w[1]>-31&&w[1]<-13));
  c.beginPath();for(const w of wl){c.moveTo(w[0]+w[2],w[1]);c.ellipse(w[0],w[1],w[2],w[2]*.85,0,0,TAU)}fs(c,wart,'rgba(43,33,48,.75)',.8);
  c.beginPath();for(const w of wl){c.moveTo(w[0]-w[2]*.3+w[2]*.35,w[1]-w[2]*.35);c.ellipse(w[0]-w[2]*.3,w[1]-w[2]*.35,w[2]*.35,w[2]*.3,0,0,TAU)}agF_f(c,'rgba(255,255,230,.45)');
  c.restore();agF_toadBody(c,D);agF_s(c,OUT,2);
  if(!D){/* algae streaks down the flank, a lily pad stuck flat to its side */
    c.save();agF_toadBody(c,D);c.clip();c.strokeStyle=agF_col('rgba(185,220,95,.45)');c.lineWidth=1.6;c.beginPath();for(const x of[-14,-4,8]){c.moveTo(x,-36);c.quadraticCurveTo(x-3,-28,x-1,-21+Math.abs(x)*.1)}c.stroke();c.restore();
    c.save();c.translate(3,-16);c.rotate(.25);c.beginPath();c.ellipse(0,0,6.4,4.6,0,.4,TAU-.1);c.lineTo(0,0);c.closePath();fs(c,'#5f9a44',OUT,1.2);c.strokeStyle=agF_col('rgba(30,70,20,.5)');c.lineWidth=.7;c.beginPath();for(let i=0;i<5;i++){const g=.9+i*1.05;c.moveTo(0,0);c.lineTo(Math.cos(g)*5.4,Math.sin(g)*3.9)}c.stroke();ell(c,-2,-1.6,1.6,.8);agF_f(c,'rgba(255,255,255,.25)');c.restore()}
  /* the gland behind the eye, a ridge of bumps */
  c.beginPath();c.ellipse(8,-34.5*(D?1.04:1),8.4,3.2,-.12,0,TAU);fs(c,D?'#7d8a7e':'#85a246',OUT,1.3);for(const x of[3,7,11])ell(c,x,-35*(D?1.04:1)+(x-7)*.1,1,.8),agF_f(c,'rgba(40,50,20,.45)');
  /* the mouth, opening: dark inside, the tongue's root */
  if(th>.01){const rot=(x,y)=>{const dx=x-16,dy=y+19;return[16+dx*Math.cos(th)-dy*Math.sin(th),-19+dx*Math.sin(th)+dy*Math.cos(th)]},j1=rot(44,-17.5),jc=rot(32,-15);
    c.beginPath();c.moveTo(16,-19);c.quadraticCurveTo(32,-15,44,-17.5);c.lineTo(j1[0]+.6,j1[1]);c.quadraticCurveTo(jc[0],jc[1],16,-19);c.closePath();fs(c,D?'#2a0a0e':'#6a1a26',OUT,1.6);
    c.save();c.clip();ell(c,30,-19,16,3.4);agF_f(c,D?'#1b0508':'#4a0f18');
    const tx=lerp(30,agF_MOUTH[0],ez(Math.min(1,tK*2))),ty=lerp(-12,agF_MOUTH[1]+1,ez(Math.min(1,tK*2)));c.beginPath();c.moveTo(20,-14);c.quadraticCurveTo(26,-17,tx,ty);c.quadraticCurveTo(26,-9,20,-12);c.closePath();fs(c,D?'#a04a52':'#e0707a',OUT,1);
    line(c,22,-13,tx-3,ty+.4,'rgba(120,20,40,.5)',.8);c.restore()}
  /* the jaw with the throat sac under it (it swells to spit; torn in the dark) */
  c.save();c.translate(16,-19);c.rotate(th);c.translate(-16,19);
  {const sx=30+puff*5,sy=-9+puff*3.6,rx=9.6+puff*8,ry=4.8+puff*7.6;ell(c,sx,sy,rx,ry);fs(c,sacC,OUT,1.5);
    c.save();ell(c,sx,sy,rx,ry);c.clip();ell(c,sx+2,sy+ry*.7,rx,ry*.5);agF_f(c,D?'rgba(60,40,50,.3)':'rgba(170,120,40,.28)');c.strokeStyle=agF_col(D?'rgba(90,60,70,.4)':'rgba(170,120,50,.4)');c.lineWidth=.8;c.beginPath();for(let i=-2;i<=2;i++){c.moveTo(sx-rx*.8,sy+i*ry*.3);c.quadraticCurveTo(sx,sy+i*ry*.36+ry*.12,sx+rx*.9,sy+i*ry*.3)}c.stroke();
      ell(c,sx-rx*.35,sy-ry*.4,rx*.3,ry*.18);agF_f(c,'rgba(255,255,255,'+(.25+puff*.35)+')');
      if(D){ell(c,sx+rx*.25,sy+ry*.15,rx*.22,ry*.3);fs(c,'#2a0a0e',OUT,1);ell(c,sx-rx*.4,sy+ry*.4,rx*.12,ry*.12);agF_f(c,'#2a0a0e')}c.restore();
    if(D)drip(c,sx+rx*.25,sy+ry*.4,3+puff*2,1)}
  agF_toadJaw(c);agF_f(c,skin);c.save();agF_toadJaw(c);c.clip();ell(c,30,-6,16,6);agF_f(c,belly);ell(c,30,-3,18,4);agF_f(c,'rgba(20,40,10,.2)');c.beginPath();for(const q of[[24,-14,1.3],[31,-13,1.1],[37,-15,1]]){c.moveTo(q[0]+q[2],q[1]);c.ellipse(q[0],q[1],q[2],q[2]*.8,0,0,TAU)}fs(c,wart,'rgba(43,33,48,.7)',.7);c.restore();
  agF_toadJaw(c);agF_s(c,OUT,1.8);
  c.restore();
  /* the lips' line again, and the corner of the mouth; cheeks puff when it spits */
  c.beginPath();c.moveTo(16,-19);c.quadraticCurveTo(32,-15,44,-17.5);agF_s(c,OUT,2);c.beginPath();c.moveTo(16.6,-19.6);c.quadraticCurveTo(13.6,-18,14.6,-15.4);agF_s(c,OUT,1.4);
  if(pf>.05){ell(c,19.6,-20.6+pf*.6,2.4+pf*3.8,2+pf*3);fs(c,skin,OUT,1.3);ell(c,18.6,-22.4,1+pf*1.2,.8+pf*.6);agF_f(c,'rgba(255,255,230,.35)')}
  c.beginPath();c.moveTo(19,-20.6);c.quadraticCurveTo(32,-17.2,42.6,-19.4);agF_s(c,D?'rgba(220,210,190,.25)':'rgba(255,250,200,.35)',1.1);
  ell(c,41.4,-25.4,1.1,.8);agF_f(c,'#1b1020');ell(c,38.4,-26.6,.9,.7);agF_f(c,'#1b1020');
  /* toadstools growing out of the moss on its rump (pale and drooping in the dark) */
  for(const m of[[-38,-24,1,-.5],[-36.4,-28.4,.75,-.35],[-40,-19,.62,-.8]]){c.save();c.translate(m[0],m[1]);c.rotate(m[3]);c.scale(m[2],m[2]);rr(c,-1.2,-4.6,2.4,5,1);fs(c,D?BONE2:'#efe6cf',OUT,1);
    c.beginPath();c.arc(0,-4.4,3.8,Math.PI,0);c.quadraticCurveTo(0,-3,-3.8,-4.4);c.closePath();fs(c,D?'#57505c':'#e0703a',OUT,1.1);if(!D){ell(c,-1.4,-6,.7,.6);agF_f(c,'#fff');ell(c,1.2,-6.6,.5,.45);agF_f(c,'#fff')}c.restore()}
  /* the eyes: gold, a heavy lid, a slow blink (in the dark: one blind, one burning) */
  const blink=((t*.37)%1)<.05?1:0,lid=clamp(.24+blink*.76-tK*.2+pf*.3-(ext>.3?.2:0),0,1),look=tK;
  agF_toadEye(c,15.4,-41*(D?1.04:1),4.6,lid,D?'#636e64':'#6c7838',D,true,look);ell(c,15.4,-41*(D?1.04:1),6,5.4);agF_f(c,'rgba(20,30,10,.16)');
  agF_toadEye(c,28,-37.4*(D?1.03:1),6.4,lid,skin,D,false,look);
  /* a heavy brow ridge over the near eye, scowling */
  c.beginPath();c.moveTo(20.6,-44.6*(D?1.03:1));c.quadraticCurveTo(28,-48.4*(D?1.03:1),35.4,-41.6*(D?1.03:1));c.quadraticCurveTo(29,-44*(D?1.03:1),20.6,-44.6*(D?1.03:1));c.closePath();fs(c,skin,OUT,1.3);ell(c,25,-45.4*(D?1.03:1),1.2,.8);agF_f(c,'rgba(255,255,230,.35)')
  /* lily pads on its back, one with a flower (rotten and holed in the dark) */
  for(const q of[[-33,-28.6,-.5,7],[16,-38.4,.12,6]]){c.save();c.translate(q[0],q[1]);c.rotate(q[2]);c.beginPath();c.ellipse(0,0,q[3],q[3]*.38,0,.35,TAU-.1);c.lineTo(0,0);c.closePath();fs(c,D?'#5e4e34':'#5f9a44',OUT,1.2);
    c.strokeStyle=agF_col(D?'rgba(30,20,10,.5)':'rgba(30,70,20,.5)');c.lineWidth=.7;c.beginPath();for(let i=0;i<5;i++){const g=.8+i*1.05;c.moveTo(0,0);c.lineTo(Math.cos(g)*q[3]*.85,Math.sin(g)*q[3]*.32)}c.stroke();
    if(D){ell(c,-q[3]*.4,0,1.2,.5);agF_f(c,'#1b1018')}c.restore()}
  if(!D){c.save();c.translate(-35,-31);for(let i=0;i<5;i++){c.save();c.rotate(-1.2+i*.55);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-1.6,-2.6,0,-4.6);c.quadraticCurveTo(1.6,-2.6,0,0);fs(c,i%2?'#f6b8c8':'#ffd6e0',OUT,.7);c.restore()}ell(c,0,0,1.2,1.2);fs(c,'#ffe14d',OUT,.6);c.restore()}
  else{drip(c,-32,-26,4,1);drip(c,12,-30,3,1)}
  /* the howdah: a raft of lashed sticks on a hide, posts and rails, the totem at the back, two lanterns */
  const hb=D?-40.4:-38.4,sw=Math.sin(t*2.4)*.05+Math.sin(a)*.05*walk+(hK>.12&&hK<.88?Math.sin(t*20)*.04:0),cast=Math.max(pf,tK*.7);
  c.save();c.translate(-6,hb);c.rotate(-.04);
  /* the hide under it, draped over the toad's back, with bone beads */
  c.beginPath();c.moveTo(-17,-1);c.lineTo(16,-1);c.quadraticCurveTo(18,4,15,9);for(let i=0;i<=6;i++){const x=lerp(15,-16,i/6);c.lineTo(x,(i%2?7:10)+Math.sin(t*2+i)*.3)}c.quadraticCurveTo(-19,3,-17,-1);c.closePath();fs(c,D?'#4a3f3a':'#9a6a3c',OUT,1.4);
  c.strokeStyle=agF_col(D?'rgba(0,0,0,.35)':'#7a4a22');c.lineWidth=1;c.beginPath();c.moveTo(-15,4);c.lineTo(14,4);c.stroke();c.beginPath();for(const x of[-12,-6,0,6,12]){c.moveTo(x+1,4);c.arc(x,4,1,0,TAU)}fs(c,BONE,OUT,.6);
  /* the far rail */
  for(const x of[-12,10])line(c,x+1.5,-1,x+1.5,-8,OUT,2.6),line(c,x+1.5,-1,x+1.5,-8,D?'#3a3028':'#5b3a22',1.2);line(c,-11,-7,12,-7.6,OUT,2.4);line(c,-11,-7,12,-7.6,D?'#3a3028':'#5b3a22',1);
  /* the totem: a pole, a horned skull, feathers and beads */
  {const tx=-16,ttop=-34;line(c,tx,1,tx+.6,ttop,OUT,3.6);line(c,tx,1,tx+.6,ttop,D?BONE2:'#7a5a3a',2);line(c,tx+.4,ttop+9,tx-9,ttop+8,OUT,2.6);line(c,tx+.4,ttop+9,tx-9,ttop+8,D?BONE2:'#7a5a3a',1.2);
    for(const s of[-1,1]){c.beginPath();c.moveTo(tx+.6+s*2.4,ttop-3);c.quadraticCurveTo(tx+.6+s*9,ttop-3,tx+.6+s*8.6,ttop-10);c.quadraticCurveTo(tx+.6+s*7,ttop-5.6,tx+.6+s*2,ttop-5.6);c.closePath();fs(c,D?BONE2:'#e6dcc0',OUT,.9)}
    drawSkull(c,tx+.6,ttop-3,.5);const ge=.6+.4*Math.sin(t*3);if(D){zeye(c,tx-1.2,ttop-3.6,.8);zeye(c,tx+2.4,ttop-3.6,.8)}else{glow(c,tx+.6,ttop-3.6,7,'150,255,90',.35*ge);ell(c,tx-1.2,ttop-3.6,.8,.9);agF_f(c,'#b8ff7a');ell(c,tx+2.4,ttop-3.6,.8,.9);agF_f(c,'#b8ff7a')}
    for(let i=0;i<3;i++){const fx=tx+(i-1)*2.4,g=Math.sin(t*2.6+i)*.2;c.save();c.translate(fx,ttop+3.4);c.rotate(g);line(c,0,0,0,4,'#b89360',.7);if(i===1)drawSkull(c,0,5.4,.16);else{c.beginPath();c.moveTo(0,3.6);c.quadraticCurveTo(-1.4,6.6,0,9.4);c.quadraticCurveTo(1.4,6.6,0,3.6);fs(c,D?'#3a3038':i?'#3f9f9a':'#c8443a',OUT,.6)}c.restore()}
    /* a lantern hung from the cross-bar */
    {const g=Math.sin(t*2+1)*.25+Math.sin(a)*.12*walk-ext*.3;c.save();c.translate(tx-8,ttop+8);c.rotate(g);line(c,0,0,0,4.6,OUT,.9);agF_lantern(c,0,8,t,D,1);c.restore()}}
  /* the witch-doctor in his seat */
  c.save();c.translate(-1,-.5);c.scale(1.22,1.22);agF_witchDoc(c,t,{sw:sw,shake:.6+pf*1.4+tK,cast:cast,hold:(hK>.1&&hK<.9)?1:0,lean:tK*.12+bite*.08},D);c.restore();
  /* the near rail, lashed with rope */
  c.beginPath();for(const x of[-13,-1,11]){c.moveTo(x,1);c.lineTo(x,-7.4)}agF_s(c,OUT,3.2);agF_s(c,D?'#4a3a2c':'#8a6a3a',1.6);
  c.beginPath();for(const y of[-5.8,-2.4]){c.moveTo(-14,y);c.lineTo(12,y-.6)}agF_s(c,OUT,3);agF_s(c,D?'#4a3a2c':'#a8823f',1.5);
  c.beginPath();for(const x of[-13,-1,11]){c.moveTo(x+1.3,-7.6);c.ellipse(x,-7.6,1.3,1,0,0,TAU)}fs(c,D?BONE2:'#a8823f',OUT,.8);
  c.beginPath();for(const x of[-13,-1,11])for(const y of[-6,-2.6]){c.moveTo(x-1.4,y-1.2);c.lineTo(x+1.4,y+1.2);c.moveTo(x-1.4,y+1.2);c.lineTo(x+1.4,y-1.2)}agF_s(c,D?'#6a5a4a':'#d9c48a',.8);
  rr(c,-15,-1.6,28,3,1);fs(c,D?'#3a3028':'#7a5a3a',OUT,1.1);
  /* the front post rises into a crook, a lantern swinging from it */
  {c.beginPath();c.moveTo(11,-7.4);c.lineTo(11.4,-22);c.quadraticCurveTo(12,-27,17.6,-26);agF_s(c,OUT,3.2);agF_s(c,D?BONE2:'#8a6a3a',1.6);
    const g=Math.sin(t*2.2)*.22+Math.sin(a+1)*.14*walk-ext*.35+bite*.2;c.save();c.translate(17.6,-26);c.rotate(g);line(c,0,0,0,4.4,OUT,.9);agF_lantern(c,0,8,t,D,0);c.restore()}
  c.restore();
  /* the near hind leg: a great folded haunch, a long webbed foot (stretched out behind in the leap) */
  {const h=hind(p1,0),kn=agF_ik(-25,-17,h[0],h[1],15,14,-1);
    agF_taper(c,kn[0],kn[1],4.6,h[0],h[1],2.8);fs(c,skin,OUT,1.6);agF_taper(c,h[0],h[1],2.6,h[2],h[3],1.9);fs(c,skin,OUT,1.4);
    agF_toes(c,h[2],h[3],lerp(.06,Math.PI-.06,ext),7.4,.36,4,skin,web,D,0);
    agF_taper(c,-25,-17,10,kn[0],kn[1],4.8);fs(c,skin,OUT,1.7);c.save();agF_taper(c,-25,-17,10,kn[0],kn[1],4.8);c.clip();ell(c,-24,-11,12,5);agF_f(c,D?'rgba(30,20,30,.25)':'rgba(20,40,10,.25)');ell(c,-28,-23,6,3);agF_f(c,'rgba(255,255,220,.18)');
      c.beginPath();for(const q of[[-28,-19,1.6],[-22,-16,1.3],[-18,-12,1.1],[-30,-14,1.2]]){c.moveTo(q[0]+q[2],q[1]);c.ellipse(q[0],q[1],q[2],q[2]*.85,0,0,TAU)}fs(c,wart,'rgba(43,33,48,.7)',.7);
      ell(c,-24,-20,4,2.4);agF_f(c,blot);if(D){c.beginPath();c.moveTo(-28,-21);c.lineTo(-20,-17);agF_s(c,OUT,2.6);agF_s(c,'#2a0a0e',1.4)}c.restore()}
  /* the near fore leg */
  {const w=fore(p1,0),el=agF_ik(19,-14,w[0],w[1],9,8.6,1);agF_taper(c,19,-14,4.4,el[0],el[1],3.2);fs(c,skin,OUT,1.5);agF_taper(c,el[0],el[1],3,w[0],w[1],2.2);fs(c,skin,OUT,1.4);
    ell(c,el[0],el[1]-1,1.2,1);fs(c,wart,'rgba(43,33,48,.7)',.6);agF_toes(c,w[0],w[1],lerp(-.08,.55,ext)-(hK>.5?-.9:0)*ext,6,.42,4,skin,web,D,0)}
  /* weed hanging from the chin and belly, dripping */
  {c.strokeStyle=agF_col(D?'#2f3a2c':'#3f6a2a');c.lineWidth=1.3;c.lineCap='round';c.beginPath();for(const q of[[24,-8,5],[-20,-3,4],[-34,-8,5],[36,-12,4]]){const s=Math.sin(t*2.4+q[0])*1.2;c.moveTo(q[0],q[1]);c.quadraticCurveTo(q[0]+s,q[1]+q[2]*.5,q[0]+s*.5-1,q[1]+q[2])}c.stroke();
    for(let i=0;i<2;i++){const u=(t*.8+i*.5)%1,x=i?-34.5:23.6,y=-3+u*6;if(u<.85){ell(c,x,y,.9,1.2);agF_f(c,D?`rgba(150,30,30,${1-u})`:`rgba(200,230,255,${(1-u)*.9})`)}}}
  /* spit: a gob of green venom (black blood in the dark) thrown from the lips */
  if(sK>.68){const v=clamp((sK-.68)/.32,0,1),gx=agF_MOUTH[0]+2+v*22,gy=agF_MOUTH[1]-3-v*5+v*v*6;
    for(let i=0;i<4;i++){const u=Math.max(0,v-i*.08);ell(c,agF_MOUTH[0]+2+u*20-i*2,agF_MOUTH[1]-3-u*4+u*u*6+i*.8,1.6-i*.3,1.3-i*.25);agF_f(c,D?'rgba(110,15,20,.9)':'rgba(170,230,70,.9)')}
    glow(c,gx,gy,13,D?'255,40,30':'170,255,80',.6*(1-v*.4));ell(c,gx,gy,5,4.2);fs(c,D?'#5a0c10':'#a8e04a',OUT,1.3);ell(c,gx+1.4,gy+1,2.2,1.6);agF_f(c,D?'rgba(30,0,0,.4)':'rgba(80,140,20,.5)');ell(c,gx-1.4,gy-1.4,1.6,1);agF_f(c,'rgba(255,255,255,.6)')}
  c.restore();
  /* flies over the living toad; red fireflies round the drowned one */
  if(D){for(let i=0;i<7;i++){const g=t*(.7+i*.09)+i*.9,x=Math.cos(g)*(30+i*3)+Math.sin(t*1.7+i)*4,y=-30+Math.sin(g*1.3+i)*16-i,f=.5+.5*Math.sin(t*6+i*2.1);
    if(i%2)glow(c,x,y,5+f*3,'255,50,40',.4+.4*f);else{ell(c,x,y,2.6+f,2.6+f);agF_f(c,`rgba(255,60,40,${.18+.2*f})`)}ell(c,x,y,.9,.9);agF_f(c,'#ffb0a0')}}
  else{for(let i=0;i<3;i++){const g=t*(2.2+i*.4)+i*2,x=8+Math.cos(g)*(10+i*4),y=-52+Math.sin(g*1.6)*5-i*3;ell(c,x,y,.9,.8);agF_f(c,'#1b1020');ell(c,x-.4,y-1,1,.5);agF_f(c,'rgba(255,255,255,.6)')}}
  c.restore()};

/* ---------- Khepri the Sun-Scarab, Hrimgar the Frost Giant ---------- */
/* scarab: Khepri, the Sun-Scarab (Cinder Dunes). Dead: Khepri, the Hollow Shell.
   giant:  Hrimgar the Frost Giant (Frostfang Pass). Dead: Hrimgar, the Frozen Dead.
   Signature (c,a,k,t,e,D) as ENEMY_ART: origin = feet, facing right, y up is negative. */
var NEW_ART=window.NEW_ART||(window.NEW_ART={});

/* ----- small helpers ----- */
function agG_col(col){return REMAP?REMAP(col):col}
function agG_fill(c,col){c.fillStyle=agG_col(col);c.fill()}
function agG_strk(c,col,lw){c.strokeStyle=agG_col(col);c.lineWidth=lw;c.lineCap='round';c.lineJoin='round';c.stroke()}
function agG_ss(u){u=u<0?0:u>1?1:u;return u*u*(3-2*u)}
function agG_seg(u,a,b){return agG_ss((u-a)/(b-a))}
function agG_lp(p,q,u){return[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u]}
/* a capsule from (x0,y0) radius r0 to (x1,y1) radius r1: a limb */
function agG_cap(c,x0,y0,x1,y1,r0,r1){const th=Math.atan2(y1-y0,x1-x0),h=Math.PI/2;c.beginPath();c.arc(x0,y0,r0,th+h,th+3*h);c.arc(x1,y1,r1,th-h,th+h);c.closePath()}
/* the same capsule added to the current path (to fill several limbs as one shape) */
function agG_capP(c,x0,y0,x1,y1,r0,r1){const th=Math.atan2(y1-y0,x1-x0),h=Math.PI/2;c.moveTo(x0+Math.cos(th+h)*r0,y0+Math.sin(th+h)*r0);c.arc(x0,y0,r0,th+h,th+3*h);c.arc(x1,y1,r1,th-h,th+h);c.closePath()}
/* two-bone reach: returns [jointX,jointY,endX,endY]; bend +1 turns the joint clockwise of the reach line, -1 the other way */
function agG_ik(hx,hy,fx,fy,L1,L2,bend){let dx=fx-hx,dy=fy-hy,d=Math.hypot(dx,dy);const m=(L1+L2)*.999;if(d>m){dx*=m/d;dy*=m/d;d=m}if(d<.001)d=.001;
  const a0=Math.atan2(dy,dx),al=Math.acos(clamp((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1))*bend;return[hx+Math.cos(a0+al)*L1,hy+Math.sin(a0+al)*L1,hx+dx,hy+dy]}
function agG_bz(p,u){const v=1-u;return[v*v*v*p[0]+3*v*v*u*p[2]+3*v*u*u*p[4]+u*u*u*p[6],v*v*v*p[1]+3*v*v*u*p[3]+3*v*u*u*p[5]+u*u*u*p[7]]}
function agG_star(c,x,y,r,col){if(r<.3)return;poly(c,[x,y-r,x+r*.22,y-r*.22,x+r,y,x+r*.22,y+r*.22,x,y+r,x-r*.22,y+r*.22,x-r,y,x-r*.22,y-r*.22]);agG_fill(c,col)}
/* a tapered horn along a quadratic curve, w0 wide at the base and w1 at the tip */
function agG_horn(c,x0,y0,cx,cy,x1,y1,w0,w1){const L=[],R=[],n=12;for(let i=0;i<=n;i++){const u=i/n,v=1-u,x=v*v*x0+2*v*u*cx+u*u*x1,y=v*v*y0+2*v*u*cy+u*u*y1,dx=2*v*(cx-x0)+2*u*(x1-cx),dy=2*v*(cy-y0)+2*u*(y1-cy),d=Math.hypot(dx,dy)||1,w=(w0+(w1-w0)*u)/2;L.push(x-dy/d*w,y+dx/d*w);R.push(x+dy/d*w,y-dx/d*w)}
  c.beginPath();c.moveTo(L[0],L[1]);for(let i=2;i<L.length;i+=2)c.lineTo(L[i],L[i+1]);for(let i=R.length-2;i>=0;i-=2)c.lineTo(R[i],R[i+1]);c.closePath()}
/* an ice crystal growing from (x,y) towards ang, h long and w wide */
function agG_crystal(c,x,y,h,w,ang,col,lw){if(h<.6)return;c.save();c.translate(x,y);c.rotate(ang);poly(c,[0,-w*.5,h*.7,-w*.5,h,0,h*.7,w*.5,0,w*.5]);fs(c,col,OUT,lw||1.2);
  poly(c,[0,-w*.5,h*.7,-w*.5,h,0,0,0]);agG_fill(c,'rgba(255,255,255,.5)');c.restore()}

/* =====================================================================
   KHEPRI, THE SUN-SCARAB
   A beetle as long as a cart, side on, the sun held up between two horns; six legs in a tripod gait.
   e.digK noses it into the sand, e.sunK makes the sun blaze, k snaps the mandibles and rams.
   ===================================================================== */
const agG_SC={
  L:{sh0:'#8cf5e2',sh1:'#22b2a3',sh2:'#0f6c70',sh3:'#073d49',gold:'#f4c74f',gold2:'#b9821f',goldHi:'#fff3b5',bro:'#dba23e',bro2:'#a96d27',bro3:'#76481b',leg:'#94602b',legF:'#5c3a1a',under:'#3c2618',lapis:'#2d5fc0',turq:'#4fe3cf',sand:['#efcb84','#cc9c4e','#a97a38']},
  D:{sh0:'#8d9686',sh1:'#5f6a5c',sh2:'#3d443b',sh3:'#262b25',gold:'#8f7d4f',gold2:'#5e5136',goldHi:'#b8a878',bro:'#6f6656',bro2:'#514939',bro3:'#3a3328',leg:'#544b3e',legF:'#302a24',under:'#1b1813',lapis:'#26302c',turq:'#5f8a72',sand:['#a89878','#8c7d60','#70644d']}};
const agG_TOP=[7,-33,2,-47,-30,-49,-44,-32];
function agG_elyPath(c,D){c.beginPath();c.moveTo(7,-33);if(D){/* the hollow shell: a piece broken out of the top */for(let i=1;i<=16;i++){const u=i/16,p=agG_bz(agG_TOP,u);if(u>.36&&u<.64)p[1]+=Math.sin((u-.36)/.28*Math.PI)*(i%2?7:11);c.lineTo(p[0],p[1])}}else c.bezierCurveTo(2,-47,-30,-49,-44,-32);c.bezierCurveTo(-50,-24,-46,-13,-36,-12);c.quadraticCurveTo(-14,-9,5,-14);c.quadraticCurveTo(9,-22,7,-33);c.closePath()}
function agG_proPath(c){c.beginPath();c.moveTo(3,-13);c.lineTo(2,-28);c.bezierCurveTo(4,-39,17,-41,25,-35);c.quadraticCurveTo(31,-29,29.5,-20);c.quadraticCurveTo(27,-12.5,17,-12);c.closePath()}
function agG_headPath(c){c.beginPath();c.moveTo(23,-31);c.quadraticCurveTo(36,-34,43,-27.5);c.lineTo(47.5,-24.5);c.lineTo(44.6,-22.2);c.lineTo(47.6,-19.6);c.lineTo(44.4,-17.6);c.quadraticCurveTo(38,-12.4,26,-13);c.closePath()}
/* one leg: a thick thigh, a toothed shin, a jointed foot with a hooked claw. dir = the way the foot points. broken = a snapped shin (the hollow shell) */
function agG_bleg(c,hp,ft,L1,L2,bend,dir,col,front,far,D,broken){
  const r=agG_ik(hp[0],hp[1],ft[0],ft[1],L1,L2,bend),kx=r[0],ky=r[1],fx=r[2],fy=r[3],s=far?.86:1,lw=far?1.2:1.5;
  agG_cap(c,hp[0],hp[1],kx,ky,3.6*s,2.7*s);fs(c,col,OUT,lw);
  if(!far)line(c,lerp(hp[0],kx,.2),lerp(hp[1],ky,.2)-1.2,lerp(hp[0],kx,.78),lerp(hp[1],ky,.78)-1.1,D?'rgba(200,190,160,.3)':'rgba(255,222,150,.65)',1.1);
  if(broken){const ex=lerp(kx,fx,.36),ey=lerp(ky,fy,.36);agG_cap(c,kx,ky,ex,ey,2.6,2.4);fs(c,col,OUT,lw);
    poly(c,[ex-2.3,ey-1,ex-.6,ey+1.9,ex+.6,ey+.4,ex+2.1,ey+2.3,ex+2.5,ey-.6]);fs(c,BONE2,OUT,1);ell(c,ex,ey+.3,1.1,.8);agG_fill(c,'#120e0a');
    ell(c,kx,ky,2.9,2.9);fs(c,col,OUT,1.2);return}
  agG_cap(c,kx,ky,fx,fy,2.8*s,1.6*s);fs(c,col,OUT,lw);
  const dx=fx-kx,dy=fy-ky,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;let nx=-uy,ny=ux;if(nx*dir<0){nx=-nx;ny=-ny}
  const tn=front?3:2,tz=front?3:1.8;c.beginPath();for(let i=0;i<tn;i++){const u=.36+i*.23,w=2.5-u*1.1,x=kx+dx*u+nx*w*s,y=ky+dy*u+ny*w*s;c.moveTo(x-ux*1.5,y-uy*1.5);c.lineTo(x+nx*tz+ux*1.4,y+ny*tz+uy*1.4);c.lineTo(x+ux*1.6,y+uy*1.6)}
  fs(c,col,OUT,1);
  ell(c,kx,ky,3*s,3*s);fs(c,col,OUT,1.2);ell(c,kx-.8,ky-1,1.2,.8);agG_fill(c,far?'rgba(255,255,255,.12)':D?'rgba(220,210,180,.35)':'rgba(255,232,170,.75)');
  /* the foot: three joints along the ground and a claw */
  const ex=fx+dir*6.4*s;line(c,fx,fy,ex,fy+.4,OUT,3*s);line(c,fx,fy,ex,fy+.4,col,1.5*s);for(const u of[.35,.7]){ell(c,lerp(fx,ex,u),fy+.2,1.1*s,1.1*s);fs(c,col,OUT,.8)}
  c.beginPath();c.moveTo(ex,fy+.2);c.quadraticCurveTo(ex+dir*2.2,fy-.8,ex+dir*2,fy+1.4);agG_strk(c,OUT,1.3)}

NEW_ART.scarab=function(c,a,k,t,e,D){
  if(D==null)D=typeof DEAD!=='undefined'&&!!DEAD;
  const P=e||{},dig=clamp(+P.digK||0,0,1),sun=clamp(+P.sunK||0,0,1);a=+a||0;k=+k||0;t=+t||0;
  const C=D?agG_SC.D:agG_SC.L,PI=Math.PI,pulse=.5+.5*Math.sin(t*3.1);
  c.save();
  /* the body pitches: a rock with the steps, nose up then down for the horn ram, nose into the sand to dig */
  const ram=k>0?(k<.4?-.07*agG_ss(k/.4):lerp(-.07,.08,agG_seg(k,.4,.52))*(1-agG_seg(k,.6,1))):0;
  const bob=(1-Math.cos(a*2))*.6*(1-dig)+Math.sin(t*2.3)*.3,aD=dig*.3,aR=ram+Math.sin(a*2)*.012*(1-dig);
  const cD=Math.cos(aD),sD=Math.sin(aD),cR=Math.cos(aR),sR=Math.sin(aR);
  const B=(x,y)=>{let dx=x+4,dy=y+14;x=-4+dx*cR-dy*sR;y=-14+dx*sR+dy*cR;dx=x-26;return[26+dx*cD-y*sD,dx*sD+y*cD-bob]};
  const body=()=>{c.translate(0,-bob);c.translate(26,0);c.rotate(aD);c.translate(-26,0);c.translate(-4,-14);c.rotate(aR);c.translate(4,14)};
  /* the wing cases crack open: a twitch now and then, a little on the ram, wide when the sun blazes; the dead shell never quite shuts */
  const op=Math.max(sun*.9,swing(k)*.28,dig*.1,D?.09+.05*Math.sin(t*1.3)+Math.pow(Math.max(0,Math.sin(t*1.1)),6)*.14:Math.pow(Math.max(0,Math.sin(t*.9)),8)*.22);
  /* the mandibles: a slow chew, wide open on the wind-up, snapped shut at the strike */
  const mo=k>0?(k<.4?agG_ss(k/.4):1-agG_seg(k,.4,.5)):(.18+.14*Math.sin(t*2.7))*(1-dig);
  /* legs: [hipX,hipY,footX,phase,thigh,shin,bend,dir,kind] - a tripod gait */
  const LEGS=[[20,-14,38,0,12,15,-1,1,'f'],[3,-12,-2,PI,12,14,1,-1,'m'],[-14,-12,-34,0,14,17,1,-1,'b']];
  const foot=(rest,ph,kind)=>{const s=Math.sin(a+ph),q=Math.cos(a+ph);let x=rest+s*6,y=-Math.max(0,q)*4.5;
    if(dig>0){const p2=t*(kind==='f'?13:9)+ph;let x2,y2;if(kind==='f'){x2=rest-3+Math.sin(p2)*7;y2=-Math.max(0,Math.cos(p2))*6}else{x2=rest-5+Math.sin(p2)*4.5;y2=-Math.max(0,Math.cos(p2))*(kind==='b'?7:3)}
      x=lerp(x,x2,dig);y=lerp(y,y2,dig)}return[x,y]};
  /* sand thrown up behind it while it digs (the cloud, behind the body) */
  if(dig>0){for(let i=0;i<4;i++){const u=(t*1.1+i*.25)%1,x=-34-u*36,y=-6-u*16;ell(c,x,y,5+u*11,4+u*7);agG_fill(c,`rgba(${D?'120,108,86':'196,150,80'},${dig*.42*(1-u)})`)}}
  /* the far legs */
  for(const L of LEGS){const hp=B(L[0]+4,L[1]-1),ft=foot(L[2]+5,L[3]+PI,L[8]);agG_bleg(c,hp,ft,L[4],L[5],L[6],L[7],C.legF,L[8]==='f',true,D,false)}
  /* ----- the body ----- */
  c.save();body();
  const HX=5,HY=-33,DX=32,DY=-43,DR=9;
  if(op>.03){
    c.save();c.translate(HX,HY);c.rotate(op*.8);c.translate(-HX,-HY);agG_elyPath(c);fs(c,D?'#10160e':C.sh2,OUT,1.5);if(D){c.save();agG_elyPath(c);c.clip();glow(c,-20,-36,20,'140,255,90',.55+.25*pulse);c.restore()}c.beginPath();c.moveTo(6,-14.5);c.quadraticCurveTo(-14,-9.6,-36,-12.4);agG_strk(c,C.gold2,1.6);c.restore()}
  if(op>.07){/* the hind wings, buzzing (two blurred beats) */
    const wa=Math.min(1,(op-.07)*4);for(const q of[0,1]){const fl=Math.sin(t*46+q*2.1)*.16*op;c.save();c.translate(HX-2,HY+1);c.rotate(op*.5+fl-.1*q);c.globalAlpha*=(q?.5:.9)*wa;
      c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-24,-17,-55,-14);c.quadraticCurveTo(-61,-8,-53,-3);if(D){c.lineTo(-46,-6);c.lineTo(-42,-1);c.lineTo(-36,-4)}c.quadraticCurveTo(-30,3,0,3);c.closePath();
      fs(c,D?'rgba(120,140,110,.35)':'rgba(255,226,160,.5)',D?'rgba(30,40,30,.6)':'rgba(110,70,25,.75)',1);
      c.beginPath();c.moveTo(-2,1);c.quadraticCurveTo(-26,-11,-51,-11);c.moveTo(-10,2);c.quadraticCurveTo(-30,-2,-49,-5);c.moveTo(-20,-7);c.lineTo(-33,1);c.moveTo(-36,-12);c.lineTo(-44,-4);agG_strk(c,D?'rgba(30,40,30,.5)':'rgba(120,75,25,.6)',.8);
      c.restore()}}
  /* the abdomen under the cases, its rings show when they lift (the dead one is hollow, lit from inside) */
  const abd=()=>{c.beginPath();c.moveTo(4,-30);c.bezierCurveTo(-8,-39,-34,-37,-43,-24);c.quadraticCurveTo(-43,-12,-30,-10.5);c.lineTo(4,-11.5);c.closePath()};
  abd();fs(c,D?'#0d120b':C.under,OUT,1.4);
  if(D){c.save();abd();c.clip();glow(c,-20,-20,26,'140,255,90',.55+.25*pulse);c.restore()}
  c.beginPath();for(let i=0;i<5;i++){const x=-5-i*7.5;c.moveTo(x,-11);c.quadraticCurveTo(x-3,-24,x+1,-34+i*1.6)}agG_strk(c,D?'rgba(0,0,0,.45)':'rgba(255,200,120,.22)',1.2);
  /* the near wing case */
  c.save();c.translate(HX,HY);c.rotate(op*.55);c.translate(-HX,-HY);
  agG_elyPath(c,D);if(!REMAP){const g=c.createLinearGradient(0,-47,0,-10);g.addColorStop(0,C.sh0);g.addColorStop(.3,C.sh1);g.addColorStop(.75,C.sh2);g.addColorStop(1,C.sh3);c.fillStyle=g}else c.fillStyle=REMAP(C.sh1);c.fill();
  c.save();agG_elyPath(c,D);c.clip();
  const groove=(f)=>{c.beginPath();f();agG_strk(c,D?'rgba(0,0,0,.4)':'rgba(0,30,40,.5)',1.9);c.save();c.translate(0,-.6);c.beginPath();f();agG_strk(c,C.gold,1);c.restore()};
  if(D){/* tarnished: verdigris blooms over the dull bronze */
    for(const b of[[-34,-30,8,5],[-4,-37,7,3.4],[-39,-17,6,4],[-2,-20,6,3.5],[-20,-15,5,2.5]]){ell(c,b[0],b[1],b[2],b[3]);agG_fill(c,'rgba(95,140,112,.42)')}
    for(const b of[[-30,-35,1.2],[-37,-24,.9],[-8,-34,1],[-12,-18,.8]]){ell(c,b[0],b[1],b[2],b[2]);agG_fill(c,'rgba(130,180,150,.6)')}}
  /* an engraved line inside the top edge */
  groove(()=>{c.moveTo(7.5,-28.3);c.bezierCurveTo(2,-38.6,-30,-40.6,-44.6,-26.4)});
  /* the winged sun engraved in the middle: a disc, three feathers on each side */
  const EX=-18,EY=-27.5;
  groove(()=>{for(const s of[-1,1])for(let f=0;f<3;f++){c.moveTo(EX+s*5,EY-1+f*2.3);c.quadraticCurveTo(EX+s*(12-f*1.5),EY-4.5+f*2.4,EX+s*(20-f*3.8),EY-2.4+f*3)}});
  ell(c,EX,EY,4.4,4.4);fs(c,D?C.gold2:C.gold,OUT,1.1);ell(c,EX,EY,2.5,2.5);fs(c,D?C.sh2:C.lapis,null);if(!D){ell(c,EX-.8,EY-.9,.9,.7);agG_fill(c,'rgba(255,255,255,.7)')}
  /* a row of lapis and turquoise set in gold along the lower band (empty sockets on the dead shell) */
  const ROW=[6.3,-17,2,-20.2,-30,-22.8,-41.2,-15.4];for(let i=0;i<9;i++){const p=agG_bz(ROW,.06+i*.105);ell(c,p[0],p[1],1.7,1.25);fs(c,D?(i%3?'#14100c':C.turq):(i%2?C.turq:C.lapis),C.gold,.8)}
  if(D){/* the broken edge shows the shell's thickness; cracks run from it; a hole punched lower down */
    c.beginPath();for(let i=6;i<=10;i++){const u=i/16,p=agG_bz(agG_TOP,u);p[1]+=Math.sin((u-.36)/.28*Math.PI)*(i%2?7:11);i===6?c.moveTo(p[0],p[1]+1.2):c.lineTo(p[0],p[1]+1.2)}agG_strk(c,'rgba(200,190,160,.55)',1.1);
    c.beginPath();c.moveTo(-12,-36);c.lineTo(-7,-33);c.lineTo(-3,-36);c.lineTo(2,-34);c.moveTo(-17,-33);c.lineTo(-15,-27);c.lineTo(-19,-22);c.lineTo(-17,-15);c.moveTo(-26,-35);c.lineTo(-31,-31);c.lineTo(-37,-32);c.moveTo(-31,-31);c.lineTo(-33,-25);agG_strk(c,'rgba(8,10,8,.8)',1.1);
    const HP=[];for(let i=0;i<9;i++){const g=i*TAU/9,r=3.2+((i*5)%3)*.8;HP.push(-34+Math.cos(g)*r,-21+Math.sin(g)*r)}poly(c,HP);fs(c,'#070b06',OUT,1.1);c.save();poly(c,HP);c.clip();glow(c,-34,-21,5,'140,255,90',.8);c.restore()}
  /* the gleam: a sheen along the top, a hot spot */
  c.beginPath();c.moveTo(1,-38.5);c.bezierCurveTo(-6,-45.5,-24,-47,-37,-40);agG_strk(c,D?'rgba(220,230,210,.16)':'rgba(255,255,255,.5)',2.4);
  ell(c,-5,-43,4.5,1.3);agG_fill(c,D?'rgba(220,230,210,.18)':'rgba(255,255,255,.8)');
  if(sun>0&&!D){ell(c,0,-34,22,14);agG_fill(c,`rgba(255,210,120,${sun*.22})`)}
  c.restore();
  agG_elyPath(c,D);agG_strk(c,OUT,2);
  /* the gold rim on the lower margin (flaked away in places on the dead shell) */
  c.beginPath();c.moveTo(6,-14.5);c.quadraticCurveTo(-14,-9.6,-36,-12.4);c.bezierCurveTo(-45,-14,-49,-24,-44.5,-31);
  if(D)c.setLineDash([6,2.5,2,3.5]);agG_strk(c,OUT,3.8);agG_strk(c,C.gold,2.2);c.setLineDash([]);
  c.beginPath();c.moveTo(3,-14);c.quadraticCurveTo(-14,-10.2,-34,-12.6);agG_strk(c,D?'rgba(220,210,170,.25)':C.goldHi,.7);
  if(!D){/* a glint that runs along the shell every few seconds */
    const u=(t*.2)%1*1.6;if(u<1){const p=agG_bz([5,-37,0,-46,-28,-47.5,-40,-33],u);agG_star(c,p[0],p[1],3.6*Math.sin(u*PI),'rgba(255,255,255,.95)')}}
  c.restore();
  if(D&&op>.05){/* green light leaking out under the lifted case */glow(c,-30,-14,7+op*16,'140,255,90',.2+op*.9)}
  /* the mandibles (the far one behind the head): curved, toothed, opening wide and snapping shut */
  const mand=(far)=>{c.save();c.translate(40,-15.5);c.rotate(far?-mo*.6-.08:mo*.55+.06);if(far)c.scale(1,-1);
    c.beginPath();c.moveTo(-3,-2.6);c.quadraticCurveTo(7,-4.6,12.5,.8);c.quadraticCurveTo(12.6,2,11.2,1.6);c.quadraticCurveTo(8,-.3,5.6,1.2);c.lineTo(5.8,3);c.lineTo(3,2);c.quadraticCurveTo(0,2.8,-3,1.8);c.closePath();
    fs(c,far?C.bro3:C.bro2,OUT,1.3);if(!far)line(c,-.5,-1.8,8.5,-2.2,D?'rgba(220,210,180,.3)':'rgba(255,232,170,.65)',.9);c.restore()};
  mand(true);
  /* the head: a toothed shovel, a big eye */
  agG_headPath(c);fs(c,C.bro2,OUT,1.6);
  c.save();agG_headPath(c);c.clip();c.beginPath();c.moveTo(24,-15);c.quadraticCurveTo(36,-14,48,-19);c.lineTo(48,-10);c.lineTo(24,-10);c.closePath();agG_fill(c,'rgba(40,15,0,.32)');
  c.beginPath();c.moveTo(39,-28.5);c.lineTo(46,-24);c.moveTo(40,-21);c.lineTo(46.5,-20.4);agG_strk(c,'rgba(40,15,0,.4)',.9);c.restore();
  c.beginPath();c.moveTo(26,-29.5);c.quadraticCurveTo(35,-31.5,41,-27);agG_strk(c,D?'rgba(220,210,180,.25)':'rgba(255,236,180,.7)',1.1);
  const EYX=32,EYY=-22.5;
  if(D){ell(c,EYX,EYY,3.6,3.1);fs(c,'#070b06',OUT,1.3);glow(c,EYX+.4,EYY,9,'140,255,90',.75+.2*pulse);ell(c,EYX+.6,EYY,1.3,1.3);agG_fill(c,'#c8ff9a')}
  else{ell(c,EYX,EYY,3.6,3.1);fs(c,'#2a1408',OUT,1.3);glow(c,EYX+.4,EYY,7,'255,170,50',.5);ell(c,EYX+.3,EYY,2.8,2.4);agG_fill(c,'#ffd23f');ell(c,EYX+1.1,EYY,.9,1.9);agG_fill(c,'#1b1020');ell(c,EYX-.6,EYY-1.1,.9,.7);agG_fill(c,'#fff')}
  mand(false);
  /* the bronze shield over the thorax: a gold-rimmed band of turquoise, an engraved ankh */
  agG_proPath(c);fs(c,C.bro,OUT,1.8);
  c.save();agG_proPath(c);c.clip();c.beginPath();c.moveTo(0,-20);c.quadraticCurveTo(16,-15,32,-23);c.lineTo(32,-8);c.lineTo(0,-8);c.closePath();agG_fill(c,'rgba(60,25,0,.3)');
  if(D){ell(c,10,-31,5,3);agG_fill(c,'rgba(95,140,112,.5)');c.beginPath();c.moveTo(20,-39);c.lineTo(17,-32);c.lineTo(21,-27);c.lineTo(18,-19);c.lineTo(22,-14);c.moveTo(17,-32);c.lineTo(11,-29);agG_strk(c,'rgba(8,10,8,.8)',1.1);
    poly(c,[25,-36,30,-31,27,-29,29,-25,32,-25,32,-40]);fs(c,'#070b06',null);glow(c,29,-30,5,'140,255,90',.6)}
  c.restore();
  if(D){agG_proPath(c);agG_strk(c,OUT,1.8)}
  c.beginPath();c.moveTo(5,-23.5);c.bezierCurveTo(6,-33.5,16,-36.5,23.5,-31.5);agG_strk(c,OUT,3.8);agG_strk(c,C.gold,2.8);agG_strk(c,C.turq,1.4);
  c.beginPath();c.moveTo(16,-25.8);c.arc(16,-23.6,1.7,-PI/2,PI*1.5);c.moveTo(16,-21.8);c.lineTo(16,-16);c.moveTo(13.4,-20.4);c.lineTo(18.6,-20.4);agG_strk(c,D?'rgba(0,0,0,.4)':'rgba(70,35,0,.55)',2);agG_strk(c,C.gold,1);
  c.beginPath();c.moveTo(5,-30);c.bezierCurveTo(7,-37.5,15,-39.5,22,-36.5);agG_strk(c,D?'rgba(220,210,180,.2)':'rgba(255,250,220,.7)',1.6);
  /* the sun between the horns: rays behind, the disc, then the horns grip it */
  if(D){/* a dead eclipse: a black disc, a red corona that flares */
    glow(c,DX,DY,15+sun*22+pulse*3,'220,30,20',.5+.3*sun);
    c.beginPath();for(let i=0;i<14;i++){const g=i*TAU/14+Math.sin(t*.7)*.2,l2=2.5+sun*7+Math.abs(Math.sin(t*5+i*1.7))*2.2,g1=g-.07,g2=g+.07;c.moveTo(DX+Math.cos(g1)*DR,DY+Math.sin(g1)*DR);c.lineTo(DX+Math.cos(g)*(DR+l2),DY+Math.sin(g)*(DR+l2));c.lineTo(DX+Math.cos(g2)*DR,DY+Math.sin(g2)*DR)}agG_fill(c,'rgba(255,60,40,.75)');
    ell(c,DX,DY,DR,DR);fs(c,'#0a0406',OUT,1.6);ell(c,DX,DY,DR+.9,DR+.9);agG_strk(c,`rgba(255,${70+sun*90|0},50,${.7+.25*pulse})`,1.2);
    const dg=-.8+Math.sin(t*.4)*.3;glow(c,DX+Math.cos(dg)*DR,DY+Math.sin(dg)*DR,4+sun*3,'255,200,170',.8)}
  else{const rl=4+sun*9+pulse*1.6;c.beginPath();for(let i=0;i<12;i++){const g=i*TAU/12+t*.35,l2=rl*(i%2?.62:1),g1=g-.12,g2=g+.12;c.moveTo(DX+Math.cos(g1)*(DR+.3),DY+Math.sin(g1)*(DR+.3));c.lineTo(DX+Math.cos(g)*(DR+l2),DY+Math.sin(g)*(DR+l2));c.lineTo(DX+Math.cos(g2)*(DR+.3),DY+Math.sin(g2)*(DR+.3))}
    fs(c,sun>.4?'#fff2b8':'#ffc94a',OUT,.9);
    ell(c,DX,DY,DR,DR);if(!REMAP){const g=c.createRadialGradient(DX-2.6,DY-2.8,.5,DX,DY,DR);g.addColorStop(0,'#fffbe8');g.addColorStop(.4,'#ffd65a');g.addColorStop(.85,'#ff9a2a');g.addColorStop(1,'#e8641c');c.fillStyle=g}else c.fillStyle=REMAP('#ffb02e');c.fill();agG_strk(c,OUT,1.8);
    ell(c,DX,DY,DR-1.7,DR-1.7);agG_strk(c,'rgba(255,245,190,.8)',.9);if(sun>0){ell(c,DX,DY,DR-.6,DR-.6);agG_fill(c,`rgba(255,255,236,${sun*.7})`)}
    /* the cobra rearing on the disc's foot */
    c.beginPath();c.moveTo(DX-1,DY+DR-.5);c.quadraticCurveTo(DX+3.5,DY+DR-4,DX+2,DY+DR-7);c.quadraticCurveTo(DX+4.5,DY+DR-7.5,DX+4,DY+DR-4.5);agG_strk(c,OUT,2.6);agG_strk(c,C.gold,1.4)}
  /* the horns: one rising off the head, one off the shield (snapped on the dead shell) */
  agG_horn(c,37,-29,52,-39,39.5,-54,6.6,1.2);fs(c,C.bro,OUT,1.6);
  c.beginPath();c.moveTo(39.5,-31);c.quadraticCurveTo(49.5,-39,42,-50);agG_strk(c,D?'rgba(220,210,180,.25)':'rgba(255,242,190,.75)',1.1);
  if(D){agG_horn(c,21,-35,18.5,-44,21.5,-48,6.4,3.6);fs(c,C.bro,OUT,1.6);poly(c,[18.8,-47,20,-50.2,21.2,-48.2,22.5,-50.5,23.6,-47.6]);fs(c,BONE2,OUT,1)}
  else{agG_horn(c,21,-35,17,-52,28.5,-55,6.4,1.2);fs(c,C.bro,OUT,1.6);c.beginPath();c.moveTo(19.4,-37);c.quadraticCurveTo(18,-49,25,-53);agG_strk(c,'rgba(255,242,190,.75)',1.1);
    for(const q of[[41,-33.5],[47,-40]]){ell(c,q[0],q[1],1.2,1.2);fs(c,C.turq,OUT,.8)}
    agG_star(c,DX-4,DY-4.5,2.2+pulse*1.4+sun*2,'rgba(255,255,255,.9)')}
  if(D){/* green motes rising out of the hole */
    for(let i=0;i<4;i++){const u=(t*.45+i*.25)%1,x=-22+Math.sin(t*1.7+i*2)*3.5+u*3,y=-36-u*22;glow(c,x,y,4,'140,255,90',.6*(1-u));ell(c,x,y,.9,.9);agG_fill(c,`rgba(200,255,160,${1-u})`)}}
  c.restore();
  if(D){/* sand running out of the tail */const p=B(-45,-17);for(let i=0;i<6;i++){const u=(t*1.6+i/6)%1;ell(c,p[0]-u*.8+Math.sin(i*2.7)*.4,p[1]+u*(-p[1]),.45,.7);agG_fill(c,`rgba(170,155,120,${.8-u*.4})`)}
    const g0=B(-46,0);ell(c,g0[0]-1,-.5,4,1.4);agG_fill(c,'rgba(130,115,90,.7)')}
  /* the near legs (a snapped middle leg on the hollow shell) */
  for(const L of LEGS){const hp=B(L[0],L[1]),ft=foot(L[2],L[3],L[8]);agG_bleg(c,hp,ft,L[4],L[5],L[6],L[7],C.leg,L[8]==='f',false,D,D&&L[8]==='m')}
  /* light over everything: the sun's glow and heat rings; the blaze lights the shell */
  if(!D){const dw=B(DX,DY);glow(c,dw[0],dw[1],15+sun*32+pulse*3,'255,190,70',.32+.5*sun);glow(c,dw[0],dw[1],6+sun*10,'255,250,225',.2+.6*sun);
    if(sun>0){const sh=B(-10,-32);glow(c,sh[0],sh[1],34,'255,200,110',sun*.28);
      for(let i=0;i<2;i++){const u=(t*1.1+i*.5)%1;ell(c,dw[0],dw[1],DR+3+u*22,DR+3+u*22);agG_strk(c,`rgba(255,226,140,${sun*(1-u)*.7})`,1.6*(1-u)+.4)}}}
  else if(sun>0){const dw=B(DX,DY);for(let i=0;i<2;i++){const u=(t*1.1+i*.5)%1;ell(c,dw[0],dw[1],DR+3+u*20,DR+3+u*20);agG_strk(c,`rgba(255,60,40,${sun*(1-u)*.6})`,1.4*(1-u)+.4)}}
  /* digging: sand sprays up from the front legs and arcs back over the shell, a heap builds at the nose */
  if(dig>0){const S=C.sand;for(let i=0;i<14;i++){const u=(t*1.7+i*.37)%1,x=32-u*(66+(i%4)*12),y=-3-Math.sin(u*PI)*(24+(i%3)*10)+u*5,r=(1.2+(i%3)*.7)*(1-u*.35);
      if(i%3===0){poly(c,[x-r*1.2,y,x,y-r*1.3,x+r*1.2,y+.2,x,y+r]);fs(c,S[i%3],OUT,.9)}else{ell(c,x,y,r,r);fs(c,S[i%3],OUT,.7)}}
    const n0=B(46,-14);c.beginPath();c.moveTo(n0[0]-16,1);c.quadraticCurveTo(n0[0]-6,-4-dig*7,n0[0]+2,-2-dig*5);c.quadraticCurveTo(n0[0]+12,-4-dig*3,n0[0]+16,1);c.closePath();fs(c,S[1],OUT,1.3);
    c.beginPath();c.moveTo(n0[0]-12,-.5);c.quadraticCurveTo(n0[0]-5,-3-dig*5,n0[0]+1,-2-dig*4);agG_strk(c,S[0],1.2)}
  c.restore()};

const agG_GI={
  L:{skin:'#80b2e4',skin2:'#5f8fc4',skin3:'#3b6196',hi:'rgba(235,250,255,.5)',sh:'rgba(25,45,110,.26)',tat:'#1d3a74',tatHi:'rgba(205,248,255,.95)',fur:'#f3f7fb',fur2:'#c3d3e2',fur3:'#93a9bf',cloak:'#dce6ef',lea:'#7a5038',lea2:'#4f3324',lea3:'#a8774f',iron:'#5d6678',
    ice:'#c8f1ff',ice2:'#8ad6f3',ice3:'#4198c6',beard:'#eaf9ff',beard2:'#9fd6ee',eye:'#f2fdff',glow:'160,235,255',rock:'#8395ab',rock2:'#5d6c82',mouth:'#2a1c34',breath:'235,248,255'},
  D:{skin:'#3d4659',skin2:'#2a3040',skin3:'#181c26',hi:'rgba(170,215,245,.32)',sh:'rgba(0,0,10,.3)',tat:'#0d1018',tatHi:'rgba(140,228,255,.95)',fur:'#8f9399',fur2:'#696c73',fur3:'#4b4e55',cloak:'#777b83',lea:'#3d2e27',lea2:'#251b17',lea3:'#5a473d',iron:'#3a3f4a',
    ice:'#aed2e2',ice2:'#7ea7bb',ice3:'#466a80',beard:'#b7cbd6',beard2:'#7b95a5',eye:'#d2f8ff',glow:'110,205,255',rock:'#4b515d',rock2:'#33373f',mouth:'#07050a',breath:'130,215,255'}};
/* frost tattoos along a limb from p to q: chevrons pointing down the limb, then a band */
function agG_tat(c,p,q,r,C,u0,u1){const dx=q[0]-p[0],dy=q[1]-p[1],L=Math.hypot(dx,dy),a0=L*u0,a1=L*u1,w=r*.8;c.save();c.translate(p[0],p[1]);c.rotate(Math.atan2(dy,dx));c.beginPath();
  c.moveTo(a0,-w);c.lineTo(a0,w);c.moveTo(a1,-w);c.lineTo(a1,w);const n=4;c.moveTo(a0+1.2,-w*.85);for(let i=1;i<=n;i++)c.lineTo(i%2?a1-1.2:a0+1.2,-w*.85+i*(w*1.7/n));
  agG_strk(c,C.tat,1.7);agG_strk(c,C.tatHi,.5);c.restore()}
/* a ruff of fur across a limb at P (n = the limb's normal), w wide */
function agG_cuff(c,P,nx,ny,ux,uy,w,col,col2){const L=[];for(const s of[-1,-.5,0,.5,1])L.push([P[0]+nx*s*w+ux*Math.abs(s)*.8,P[1]+ny*s*w+uy*Math.abs(s)*.8]);
  c.strokeStyle=agG_col(OUT);c.lineWidth=3.2;for(const q of L){ell(c,q[0],q[1],2.8,2.8);c.stroke()}c.fillStyle=agG_col(col);for(const q of L){ell(c,q[0],q[1],2.8,2.8);c.fill()}
  c.beginPath();for(const q of L){c.moveTo(q[0]-ux*.6,q[1]-uy*.6);c.lineTo(q[0]+ux*1.8,q[1]+uy*1.8)}agG_strk(c,col2,.9)}
/* a fist crusted in ice, knuckles pointing along ang */
function agG_fist(c,W,ang,C,far,D){c.save();c.translate(W[0],W[1]);c.rotate(ang);
  rr(c,-3,-5.8,10.5,11.6,4.4);fs(c,far?C.skin2:C.skin,OUT,1.6);c.beginPath();c.moveTo(4.6,-3.2);c.lineTo(4.6,3.4);c.moveTo(1.4,-4.6);c.quadraticCurveTo(4,-5.5,5,-2);agG_strk(c,'rgba(20,30,60,.4)',1);
  poly(c,[3.4,-6.4,8.6,-6.2,11.4,-2.8,11.8,2.5,9.2,6.4,3.4,6.6]);fs(c,far?C.ice2:C.ice,OUT,1.3);poly(c,[3.6,-6,8.4,-5.8,10.6,-2.8,5,-3]);agG_fill(c,'rgba(255,255,255,.55)');
  const ic=far?C.ice2:C.ice;agG_crystal(c,9.6,-4.2,D?3.5:6.2,3,-.6,ic,1.1);agG_crystal(c,11.2,0,D?4.2:7.6,3.4,0,ic,1.1);agG_crystal(c,9.6,4.2,5.4,2.9,.6,ic,1.1);c.restore()}
/* an arm from the shoulder S reaching for H: a tattooed upper arm, a fur bracer, the iced fist, the deltoid over the top */
function agG_garm(c,S,H,C,far,D,t){
  const r=agG_ik(S[0],S[1],H[0],H[1],20,20,1),E=[r[0],r[1]],W=[r[2],r[3]],skin=far?C.skin2:C.skin,fur=far?C.fur2:C.fur;
  /* one shape: shoulder, upper arm, forearm (outlined all round, then filled) */
  c.beginPath();c.moveTo(S[0]+9.4,S[1]+.5);c.ellipse(S[0]+1,S[1]+.5,8.4,7.6,0,0,TAU);agG_capP(c,S[0],S[1],E[0],E[1],7.4,6);agG_capP(c,E[0],E[1],W[0],W[1],6.6,5.3);agG_strk(c,OUT,3.6);agG_fill(c,skin);
  const th1=Math.atan2(E[1]-S[1],E[0]-S[0]),th2=Math.atan2(W[1]-E[1],W[0]-E[0]),ux=Math.cos(th2),uy=Math.sin(th2),nx=-uy,ny=ux;
  if(!far){const m=agG_lp(S,E,.55);c.save();c.translate(m[0],m[1]);c.rotate(th1);ell(c,0,2.2,7,3.2);agG_fill(c,C.sh);ell(c,-1,-3.4,6,1.5);agG_fill(c,C.hi);c.restore();
    const m2=agG_lp(E,W,.3);c.save();c.translate(m2[0],m2[1]);c.rotate(th2);ell(c,0,-3,5,1.4);agG_fill(c,C.hi);c.restore()}
  agG_tat(c,S,E,6.6,C,.5,.78);
  if(D&&!far){/* the forearm torn open: bone in a crust of ice */
    const b0=agG_lp(E,W,.12),b1=agG_lp(E,W,.55);line(c,b0[0],b0[1],b1[0],b1[1],OUT,4.4);line(c,b0[0],b0[1],b1[0],b1[1],BONE,2.6);
    for(const u of[.2,.42]){const p=agG_lp(E,W,u);ell(c,p[0]+1,p[1]-1,2.2,1.6);fs(c,C.ice,OUT,.9)}const m3=agG_lp(E,W,.33);ell(c,m3[0]-1.5,m3[1]+1.5,1.4,1);agG_fill(c,MEAT)}
  else agG_tat(c,E,W,6,C,.14,.4);
  /* a hide bracer with a band of fur */
  const B0=agG_lp(E,W,.6);agG_cap(c,B0[0],B0[1],W[0]-ux*1.5,W[1]-uy*1.5,6.3,5.9);fs(c,far?C.lea2:C.lea,OUT,1.5);
  line(c,lerp(B0[0],W[0],.55)+nx*5.8,lerp(B0[1],W[1],.55)+ny*5.8,lerp(B0[0],W[0],.55)-nx*5.8,lerp(B0[1],W[1],.55)-ny*5.8,far?C.lea:C.lea3,1.4);
  agG_cap(c,B0[0]+nx*6.4,B0[1]+ny*6.4,B0[0]-nx*6.4,B0[1]-ny*6.4,2.9,2.9);fs(c,fur,OUT,1.4);
  agG_fist(c,W,th2,C,far,D);
  /* a fur pauldron over the near shoulder */
  if(!far){/* a shoulder guard of ice, spiked (cracked and dull, dead) */
    c.save();c.translate(S[0]+1,S[1]-1);const sp=D?[[-6,-4,4,-2.3],[-1,-6.5,5,-1.9],[4.5,-5.5,3.4,-1.4]]:[[-6,-4,7,-2.3],[-1,-6.5,9,-1.9],[4.5,-5.5,6.5,-1.4]];
    for(const q of sp)agG_crystal(c,q[0],q[1],q[2],3.4,q[3],C.ice,1.1);
    const PL=[-10.5,3.5,-10,-3.5,-5,-8.2,3,-9,9.5,-5,11,2.5,5.5,.6,0,2,-5,.8];poly(c,PL);fs(c,C.ice2,OUT,1.6);
    poly(c,[-10,-3.5,-5,-8.2,3,-9,-1,-3.4,-8.6,1.2]);agG_fill(c,'rgba(255,255,255,.55)');poly(c,[3,-9,9.5,-5,11,2.5,5.5,.6,-1,-3.4]);agG_fill(c,'rgba(20,70,130,.22)');
    c.beginPath();c.moveTo(-1,-3.4);c.lineTo(3,-9);c.moveTo(-1,-3.4);c.lineTo(5.5,.6);c.moveTo(-1,-3.4);c.lineTo(-8.6,1.2);agG_strk(c,C.ice3,.8);
    c.beginPath();c.moveTo(-10.5,3.5);c.lineTo(-5,.8);c.lineTo(0,2);c.lineTo(5.5,.6);c.lineTo(11,2.5);agG_strk(c,C.ice3,1.1);
    if(D){c.beginPath();c.moveTo(2,-8);c.lineTo(0,-3);c.lineTo(3,1);agG_strk(c,'rgba(10,15,25,.7)',.9);glow(c,1,4,6,C.glow,.3)}
    c.restore()}}
/* a leg from the hip to the foot: a blue thigh and knee, a hide boot to mid-shin with a fur cuff, a broad foot */
function agG_gleg(c,hp,ft,C,far,D){
  const r=agG_ik(hp[0],hp[1],ft[0]-1,ft[1]-6.5,17,17,-1),K=[r[0],r[1]],A=[r[2],r[3]],skin=far?C.skin2:C.skin,lea=far?C.lea2:C.lea,fur=far?C.fur2:C.fur,fx=A[0]+1,fy=A[1]+6.5;
  /* the foot */
  c.beginPath();c.moveTo(fx-6,fy-8);c.quadraticCurveTo(fx-8.5,fy-1,fx-5,fy);c.lineTo(fx+10,fy);c.quadraticCurveTo(fx+13.5,fy-.5,fx+11.5,fy-4.4);c.quadraticCurveTo(fx+6,fy-8.4,fx,fy-9.5);c.closePath();fs(c,lea,OUT,1.6);
  c.beginPath();c.moveTo(fx+5,fy-7);c.quadraticCurveTo(fx+9,fy-5.5,fx+10.5,fy-2.5);agG_strk(c,far?C.lea:C.lea3,1.1);
  rr(c,fx-5.5,fy-1.9,17.5,2.8,1.3);fs(c,far?'#2a1c14':C.lea2,OUT,1.1);
  /* thigh and shin as one shape */
  c.beginPath();agG_capP(c,hp[0],hp[1],K[0],K[1],8,6.2);agG_capP(c,K[0],K[1],A[0],A[1],6.2,4.9);agG_strk(c,OUT,3.6);agG_fill(c,skin);
  const th0=Math.atan2(K[1]-hp[1],K[0]-hp[0]);if(!far){c.save();c.translate((hp[0]+K[0])/2,(hp[1]+K[1])/2);c.rotate(th0);ell(c,0,-3.8,6,1.7);agG_fill(c,C.hi);ell(c,1,3.6,6.5,2.2);agG_fill(c,C.sh);c.restore()}
  if(D){ell(c,K[0]+2.2,K[1]-.3,3,2.6);fs(c,BONE2,OUT,1);ell(c,K[0]+3,K[1]-1.5,2.2,1.4);fs(c,C.ice,OUT,.8)}else{ell(c,K[0]+2.4,K[1]-1,2.2,1.5);agG_fill(c,far?'rgba(255,255,255,.1)':C.hi)}
  /* the boot: hide wrapped to mid-shin, crossed thongs, a band of fur on top */
  const B0=agG_lp(K,A,.48),th=Math.atan2(A[1]-K[1],A[0]-K[0]),ux=Math.cos(th),uy=Math.sin(th),nx=-uy,ny=ux;
  agG_cap(c,B0[0],B0[1],A[0],A[1]+1.5,6.3,6.6);fs(c,lea,OUT,1.6);
  c.beginPath();for(const u of[.3,.7]){const p=agG_lp(B0,A,u);c.moveTo(p[0]+nx*6.2-ux*2,p[1]+ny*6.2-uy*2);c.lineTo(p[0]-nx*6.2+ux*2,p[1]-ny*6.2+uy*2)}agG_strk(c,far?C.lea:C.lea3,1.3);
  agG_cap(c,B0[0]+nx*7,B0[1]+ny*7,B0[0]-nx*7,B0[1]-ny*7,3.1,3.1);fs(c,fur,OUT,1.4);
  c.beginPath();for(const s of[-.6,0,.6]){c.moveTo(B0[0]+nx*s*7,B0[1]+ny*s*7);c.lineTo(B0[0]+nx*s*7+ux*2.4,B0[1]+ny*s*7+uy*2.4)}agG_strk(c,far?C.fur3:C.fur2,1);
  if(D){poly(c,[B0[0]+nx*7,B0[1]+ny*7,B0[0]+nx*9+ux*7,B0[1]+ny*9+uy*7,B0[0]+nx*6+ux*5,B0[1]+ny*6+uy*5,B0[0]+nx*7+ux*10,B0[1]+ny*7+uy*10]);fs(c,fur,OUT,1)}}
/* the ice boulder he throws (a dead man frozen into it in the hollowed world) */
function agG_boulder(c,x,y,r,rot,C,D,t){c.save();c.translate(x,y);c.rotate(rot);
  const p=[];for(let i=0;i<11;i++){const g=i*TAU/11,q=r*(.84+.18*((i*7)%5)/4);p.push(Math.cos(g)*q,Math.sin(g)*q*.92)}
  glow(c,0,0,r*1.6,C.glow,D?.3:.25);poly(c,p);fs(c,C.ice2,OUT,2.2);
  c.save();poly(c,p);c.clip();
  poly(c,[-r*1.3,-r*1.3,r*.35,-r*1.3,r*.05,-r*.08,-r*1.3,r*.25]);agG_fill(c,'rgba(255,255,255,.38)');
  poly(c,[r*.05,-r*.08,r*1.3,-r*.35,r*1.3,r*1.3,-r*.45,r*1.3]);agG_fill(c,'rgba(20,60,120,.26)');
  for(const s of[[-.4,.38,.3],[.42,.42,.22],[.12,-.02,.16],[-.1,.75,.18]]){ell(c,r*s[0],r*s[1],r*s[2],r*s[2]*.8);agG_fill(c,D?'rgba(25,28,36,.8)':'rgba(70,86,108,.75)')}
  c.beginPath();c.moveTo(-r*1.3,-r*.42);c.quadraticCurveTo(-r*.6,-r*.72,-r*.2,-r*.5);c.quadraticCurveTo(r*.3,-r*.78,r*.7,-r*.56);c.quadraticCurveTo(r,-r*.5,r*1.3,-r*.62);c.lineTo(r*1.3,-r*1.4);c.lineTo(-r*1.3,-r*1.4);c.closePath();fs(c,D?'#b9c6ce':'#ffffff',OUT,1.1);
  c.beginPath();c.moveTo(-r*.7,-r*.25);c.lineTo(-r*.3,-r*.05);c.moveTo(-r*.55,r*.05);c.lineTo(-r*.25,r*.2);agG_strk(c,'rgba(255,255,255,.9)',1.2);
  c.beginPath();c.moveTo(r*.05,-r*.08);c.lineTo(r*.15,r*.35);c.lineTo(-r*.05,r*.7);c.moveTo(r*.15,r*.35);c.lineTo(r*.5,r*.25);agG_strk(c,'rgba(20,50,90,.45)',1);
  if(D){drawSkull(c,-r*.1,r*.22,.52);ell(c,-r*.1,r*.22,r*.42,r*.42);agG_fill(c,'rgba(150,210,235,.35)');glow(c,-r*.1,r*.18,r*.6,C.glow,.4)}
  c.restore();
  agG_crystal(c,r*.55,-r*.6,7.5,3.6,-.85,C.ice,1.1);agG_crystal(c,-r*.65,-r*.55,6,3,-2.3,C.ice,1.1);agG_crystal(c,r*.85,r*.1,5,2.6,.2,C.ice,1);
  if(!D)agG_star(c,-r*.35,-r*.2,2.2+Math.sin(t*5)*1.2,'rgba(255,255,255,.95)');c.restore()}
/* a burst of ice out of the ground at (x,0): u 0..1 is its life, R its reach */
function agG_burst(c,x,u,R,n,C,D,t){if(u<=0||u>=1)return;const grow=agG_ss(u/.22),fade=agG_seg(u,.62,1),sink=1-fade;
  ell(c,x,1,10+u*R,(10+u*R)*.34);agG_strk(c,D?`rgba(120,210,255,${(1-u)*.8})`:`rgba(240,252,255,${(1-u)*.9})`,(1-u)*3.5+.6);
  ell(c,x,1,8+R*.5*grow,(8+R*.5*grow)*.32);agG_fill(c,D?`rgba(110,190,230,${.3*sink})`:`rgba(215,242,255,${.55*sink})`);
  const list=[];for(let i=0;i<n;i++){const g=i/n*TAU+.35,rr2=R*.32+((i*5)%3)*2.5;list.push([Math.cos(g)*rr2,Math.sin(g)*rr2*.34,(7+((i*7)%4)*3.4)*grow*sink,Math.cos(g)*.55])}
  list.sort((p,q)=>p[1]-q[1]);for(const s of list)agG_crystal(c,x+s[0],s[1]+1,s[2],2.6+s[2]*.22,-Math.PI/2+s[3],C.ice,1.1);
  for(let i=0;i<6;i++){const g=i*1.05+.4,d=u*(R*.9+i*3),h=Math.sin(Math.min(1,u*1.6)*Math.PI)*(12+i%3*6);if(u<.62){const px=x+Math.cos(g)*d,py=-h+Math.sin(g)*d*.3;poly(c,[px,py-1.8,px+1.4,py,px,py+1.8,px-1.4,py]);fs(c,C.ice,OUT,.8)}}}

/* =====================================================================
   HRIMGAR THE FROST GIANT
   A hunched blue giant taller than a keep. e.hurlK: he rips a boulder of ice out of the ground, lifts it overhead and throws it at .7;
   e.stompK: a knee raised and a stomp that bursts ice out of the ground; k: a two-fisted hammer blow; a: a slow, heavy stride.
   ===================================================================== */
NEW_ART.giant=function(c,a,k,t,e,D){
  if(D==null)D=typeof DEAD!=='undefined'&&!!DEAD;
  const P=e||{},hurl=clamp(+P.hurlK||0,0,1),stomp=clamp(+P.stompK||0,0,1);a=+a||0;k=+k||0;t=+t||0;
  const C=D?agG_GI.D:agG_GI.L,PI=Math.PI,sa=Math.sin(a),ca=Math.cos(a),br=Math.sin(t*1.6);
  c.save();
  /* ----- the pose: a heavy stride by default, then whatever he is doing ----- */
  let hipY=-36+Math.abs(sa)*2.4-br*.35,hipX=0,lean=.04+Math.abs(sa)*.025,headT=Math.sin(a*2)*.03+Math.sin(t*.8)*.02,roar=0;
  let nf=[2+sa*11,-Math.max(0,ca)*8],ff=[-4-sa*11,-Math.max(0,-ca)*8];
  const RN=[15-sa*8,-32-Math.max(0,-sa)*4+br*.5],RF=[-10+sa*8,-34-Math.max(0,sa)*4+br*.5];
  let nh=RN.slice(),fh=RF.slice(),bould=null,pit=0,rip=0,smash=0,quake=0;const qx=13,BX=27;
  if(hurl>0){
    const g=agG_seg(hurl,0,.2),l=agG_seg(hurl,.2,.52),b=agG_seg(hurl,.52,.68),r=agG_seg(hurl,.7,.84),f=agG_seg(hurl,.84,1),st=agG_seg(hurl,0,.12)*(1-f);
    nf=agG_lp(nf,[9,0],st);ff=agG_lp(ff,[-12,0],st);
    lean=lerp(lerp(lerp(lerp(lerp(lean,.62,g),-.04,l),-.2,b),.27,r),lean,f);
    hipY+=9*g*(1-l)+3*r*(1-f);headT+=lerp(lerp(-.12*g,-.24,l),.1,r)*(1-f);roar=Math.max(l*(1-r)*.55,r*(1-f));
    pit=hurl>.14?1-agG_seg(hurl,.82,1):0;rip=hurl>.1&&hurl<.42?(hurl-.1)/.32:0;
    if(hurl<.7){const g2=agG_seg(hurl,.1,.24);let bc=agG_lp([BX,17],[BX,-1],g2);bc=agG_lp(bc,[7,-114],l);bc[0]+=Math.sin(l*PI)*9;bc=agG_lp(bc,[-6,-110],b);
      bould={x:bc[0],y:bc[1],rot:l*.7+b*.25+Math.sin(t*9)*.04*g2*(1-l),clip:hurl<.32};
      const reach=agG_seg(hurl,0,.14);nh=agG_lp(nh,[bc[0]+4,Math.min(bc[1]+lerp(-11,10,l),-11)],reach);fh=agG_lp(fh,[bc[0]-7,Math.min(bc[1]+lerp(-10,9,l),-10)],reach)}
    else{nh=agG_lp(agG_lp([-2,-100],[37,-50],r),RN,f);fh=agG_lp(agG_lp([-12,-101],[31,-55],r),RF,f)}}
  else if(stomp>0){
    const s1=agG_seg(stomp,0,.42),s2=agG_seg(stomp,.42,.52),s3=agG_seg(stomp,.72,1),st=agG_seg(stomp,0,.12);
    let p=agG_lp(nf,[6,0],st);p=agG_lp(p,[15,-22],s1);p=agG_lp(p,[qx,0],s2);p=agG_lp(p,nf,s3);p[1]-=Math.sin(s3*PI)*5;nf=p;
    ff=agG_lp(agG_lp(ff,[-10,0],st),ff,s3);
    lean=lerp(lerp(lerp(lean,-.13,s1),.16,s2),lean,s3);hipY+=-2.5*s1*(1-s2)+4*s2*(1-s3);headT+=lerp(-.18*s1,.08,s2)*(1-s3);roar=s1*(1-s3);
    nh=agG_lp(agG_lp(agG_lp(nh,[26,-62],s1),[24,-28],s2),RN,s3);fh=agG_lp(agG_lp(agG_lp(fh,[-24,-62],s1),[-10,-34],s2),RF,s3);
    if(stomp>=.48)quake=clamp((stomp-.48)/.52,0,1)}
  else if(k>0){
    const u1=agG_seg(k,0,.36),u2=agG_seg(k,.36,.5),u3=agG_seg(k,.62,1),O=[8,-104],S=[29,-27];
    const hand=(R,dx,dy)=>{let p=agG_lp(R,[O[0]+dx,O[1]+dy],u1);p=agG_lp(p,[S[0]+dx,S[1]+dy],u2);return agG_lp(p,R,u3)};
    nh=hand(RN,2,0);fh=hand(RF,-3,-2);
    lean=lerp(lerp(lerp(lean,-.1,u1),.3,u2),lean,u3);hipY+=3*u2*(1-u3);headT+=lerp(-.16*u1,.06,u2)*(1-u3);roar=Math.max(u1,u2)*(1-u3);
    if(k>=.47)smash=clamp((k-.47)/.53,0,1)}
  const cl=Math.cos(lean),sl=Math.sin(lean),T=(x,y)=>[hipX+x*cl-y*sl,hipY+x*sl+y*cl];
  const ch=Math.cos(headT),sh=Math.sin(headT),HD=(x,y)=>{const dx=(x+6-11)*1.2,dy=(y+.5+37)*1.2;return T(11+dx*ch-dy*sh,-37+dx*sh+dy*ch)};
  const SN=T(0,-29),SF=T(-9,-31),gl=D?.75+.25*Math.sin(t*2.6):0;
  /* ----- the ground: a ring of frost where he stands, the pit the boulder came out of ----- */
  ell(c,0,1,36,9.5);agG_fill(c,D?'rgba(100,170,215,.16)':'rgba(222,244,255,.45)');
  if(!D)for(let i=0;i<5;i++){const x=-27+i*13.5,y=(i%2?3.5:-1.5);agG_star(c,x,y,1.4+Math.max(0,Math.sin(t*2.4+i*1.9))*1.6,'rgba(255,255,255,.9)')}
  if(pit>0){c.save();c.globalAlpha*=pit;ell(c,BX,1.5,14,4.6);fs(c,D?'#0f1218':'#34465c',OUT,1.4);ell(c,BX,2.5,10,3);agG_fill(c,D?'#07080c':'#1f2b3a');
    for(const q of[[-12,0,3.4],[12,1,3],[-6,4.5,2.6],[8,5,2.4]]){ell(c,BX+q[0],q[1],q[2],q[2]*.62);fs(c,D?'#5b6370':'#e8f4fb',OUT,1)}c.restore()}
  /* each footfall cracks the frost: a ring and a few chips where the boot lands */
  if(!hurl&&!stomp&&!k)for(const q of[[PI/2,nf],[PI*1.5,ff]]){const u=(((a-q[0])%TAU)+TAU)%TAU/TAU;if(u<.2&&q[1][1]>-1){const v=u/.2,x=q[1][0]+3;ell(c,x,1,7+v*16,(7+v*16)*.3);agG_strk(c,D?`rgba(120,210,255,${(1-v)*.6})`:`rgba(255,255,255,${(1-v)*.8})`,1.6*(1-v)+.4);
    for(let i=0;i<3;i++){const g=-2.4+i*.9,d=4+v*9;poly(c,[x+Math.cos(g)*d*1.6-1,-Math.sin(v*PI)*(4+i*2),x+Math.cos(g)*d*1.6,-Math.sin(v*PI)*(4+i*2)-1.4,x+Math.cos(g)*d*1.6+1,-Math.sin(v*PI)*(4+i*2)]);fs(c,C.ice,OUT,.6)}}}
  /* ----- the cloak, hanging behind ----- */
  {const A1=T(-13,-33),A2=T(0,-38),sw=Math.sin(a-1.3)*2.6+Math.sin(t*1.3)*1.2-lean*8,hy=Math.min(A1[1]+46,-10),bx=A1[0]-10+sw,fx2=A2[0]-5+sw*.5;
    const path=()=>{c.beginPath();c.moveTo(A2[0],A2[1]);c.quadraticCurveTo(fx2+5,(A2[1]+hy)/2,fx2,hy);const n=6;
      for(let i=1;i<=n;i++){const u=i/n,x=lerp(fx2,bx,u),y=hy+Math.sin(i*2.1+a*.5)*1.2+u*2,mx=lerp(fx2,bx,u-.5/n);c.quadraticCurveTo(mx,y+(D?(i%2?6:1.5):3.2),x,y)}
      c.bezierCurveTo(bx-4,hy-20,A1[0]-11+sw*.5,A1[1]+10,A1[0],A1[1]);c.closePath()};
    path();fs(c,C.cloak,OUT,1.8);c.save();path();c.clip();
    c.beginPath();for(let i=0;i<6;i++){const u=i/5,x0=lerp(A2[0],A1[0]-7,u),x1=lerp(fx2,bx,u)+1;c.moveTo(x0,lerp(A2[1],A1[1],u)+6);c.quadraticCurveTo((x0+x1)/2-2,(A1[1]+hy)/2,x1,hy-3)}agG_strk(c,C.fur2,1.1);
    ell(c,(fx2+bx)/2,hy+2,22,9);agG_fill(c,'rgba(40,60,100,.2)');ell(c,A1[0]-9,(A1[1]+hy)/2,6,30);agG_fill(c,'rgba(40,60,100,.14)');
    if(D){for(const q of[[.35,.55],[.7,.35]]){const x=lerp(fx2,bx,q[0]),y=lerp(A1[1],hy,q[1]+.3);ell(c,x,y,2.6,1.8);fs(c,'#1a1c22',OUT,.8)}}
    c.restore()}
  /* ----- far leg, far arm, near leg ----- */
  agG_gleg(c,T(-4,-1),ff,C,true,D);
  agG_garm(c,SF,fh,C,true,D,t);
  agG_gleg(c,T(3,0),nf,C,false,D);
  /* ----- the body (in the frame of the hips, leaning) ----- */
  c.save();c.translate(hipX,hipY);c.rotate(lean);
  /* a hide loincloth with a fur hem, a flap hanging in front; it swings with the stride */
  {const sw=Math.sin(a)*1.4-lean*7,sk=()=>{c.beginPath();c.moveTo(-14,-5);c.lineTo(19,-5);c.lineTo(19+sw,6);for(let i=1;i<=8;i++){const u=i/8;c.lineTo(lerp(19,-15,u)+sw*(1-u*.4),7+(i%2?2.4:0)+Math.sin(a*1.3+i)*.5)}c.lineTo(-15+sw*.6,4);c.closePath()};
    sk();fs(c,C.lea,OUT,1.5);c.save();sk();c.clip();c.beginPath();c.moveTo(-16,7.5);for(let i=0;i<=8;i++)c.lineTo(lerp(-16,20,i/8)+sw*.8,4.2+(i%2?1:-.4));c.lineTo(22,12);c.lineTo(-16,12);c.closePath();agG_fill(c,C.fur);
      c.beginPath();for(let x=-12;x<18;x+=4.5){c.moveTo(x+sw*.8,5);c.lineTo(x+sw+.6,9)}agG_strk(c,C.fur2,.9);ell(c,-12,0,6,9);agG_fill(c,'rgba(0,0,0,.18)');c.restore();
    const fl=sw*1.3;c.beginPath();c.moveTo(9,-4);c.lineTo(17,-4);c.lineTo(17.5+fl,12);c.lineTo(14+fl,14.5);c.lineTo(10.5+fl,12);c.closePath();fs(c,C.lea3,OUT,1.3);line(c,10.5,-1,16,-1,C.lea2,1.2);
    if(D){drip(c,14+fl,12.5,3,1)}}
  /* the torso: a hunched back, a barrel chest, a gut */
  const torso=()=>{c.beginPath();c.moveTo(-12,-2);c.bezierCurveTo(-17,-12,-18,-26,-12,-34);c.quadraticCurveTo(-4,-42,8,-40);c.quadraticCurveTo(18,-37,19,-27);c.bezierCurveTo(21,-18,20,-9,14,-3);c.quadraticCurveTo(0,0,-12,-2);c.closePath()};
  torso();fs(c,C.skin,OUT,2);
  c.save();torso();c.clip();ell(c,-17,-18,8,24);agG_fill(c,C.sh);ell(c,8,-2,14,5);agG_fill(c,C.sh);ell(c,13,-31,6,3);agG_fill(c,C.hi);ell(c,-8,-36,5,2);agG_fill(c,C.hi);
  c.beginPath();c.moveTo(8,-25);c.quadraticCurveTo(14,-20,20,-23);c.moveTo(16,-14);c.quadraticCurveTo(18,-12,17,-9.5);agG_strk(c,'rgba(20,35,90,.4)',1.2);
  /* tattoos: three frost stripes down the flank, a spiral on the hump */
  c.beginPath();for(const y of[-27,-19.5,-12]){c.moveTo(-18,y+1);c.quadraticCurveTo(-11,y+3.2,-4,y-3)}c.moveTo(-5,-34.5);c.arc(-8.2,-34.5,3.2,0,PI*1.6);c.moveTo(-8.2,-34.5);c.lineTo(-8.2,-36);
  agG_strk(c,C.tat,2.2);agG_strk(c,C.tatHi,.65);
  if(D){/* the flank torn open: frozen ribs, the ghost light inside */
    const HP=[-16,-27,-10,-29.5,-4,-27,-2.5,-21,-4.5,-13,-10,-10.5,-15,-13,-17.5,-20];glow(c,-9.5,-20,16,C.glow,.5*gl+.2);poly(c,HP);fs(c,'#0b0d14',OUT,1.4);
    glow(c,-9.5,-19.5,8,C.glow,.9*gl);ell(c,-9.5,-19.5,2.6,3.2);agG_fill(c,`rgba(200,245,255,${.75*gl+.2})`);
    c.beginPath();for(const y of[-25,-20.5,-16]){c.moveTo(-17,y);c.quadraticCurveTo(-10,y-2.6,-3,y+.4)}agG_strk(c,OUT,3.2);agG_strk(c,BONE,1.8);
    for(const q of[[-13,-26],[-6,-21],[-12,-16.5]]){ell(c,q[0],q[1],1.6,1);fs(c,C.ice,OUT,.7)}
    for(const q of[[-15,-6,3,2],[14,-30,3,1.6],[4,-8,3.4,2]]){ell(c,q[0],q[1],q[2],q[3]);agG_fill(c,'rgba(80,66,104,.75)')}
    c.beginPath();c.moveTo(-15.5,-6);c.bezierCurveTo(-17.5,-16,-17.5,-28,-11.5,-35);agG_strk(c,'rgba(150,220,255,.45)',1.6)}
  c.restore();
  /* the belt and its buckle: a disc of iron round a frost-stone (a skull, dead) */
  rr(c,-14,-8,35,8,2.5);fs(c,C.lea2,OUT,1.6);c.beginPath();c.moveTo(-12,-6);c.lineTo(19,-6);agG_strk(c,'rgba(255,255,255,.12)',1);
  for(const x of[-10,-4,2,8]){ell(c,x,-4,1,1);agG_fill(c,'#b7c0cc')}
  if(D){drawSkull(c,17.5,-5,.5);glow(c,17.5,-5.5,6,C.glow,.5*gl)}else{ell(c,17.5,-4,5,5);fs(c,C.iron,OUT,1.5);ell(c,17.5,-4,2.8,2.8);fs(c,C.ice2,OUT,1);ell(c,16.6,-5,1,.8);agG_fill(c,'#fff');glow(c,17.5,-4,7,C.glow,.35+.15*Math.sin(t*3))}
  /* the hair, streaming down his back */
  const hs=Math.sin(t*1.7)*1.4+Math.sin(a)*1.2;
  c.beginPath();c.moveTo(6,-51);c.quadraticCurveTo(-5,-49,-10+hs*.4,-40);c.quadraticCurveTo(-14+hs,-33,-12+hs,-26);c.lineTo(-9.5+hs*.8,-30);c.lineTo(-8+hs*.9,-24);c.quadraticCurveTo(-5,-35,7,-41);c.closePath();fs(c,D?C.fur2:C.beard,OUT,1.4);
  c.beginPath();c.moveTo(3,-48);c.quadraticCurveTo(-6,-44,-10+hs,-30);agG_strk(c,C.beard2,1);
  /* the collar: a ruff of white fur round the neck and over the shoulders */
  blobs(c,[[-12,-32,6.5,5.5],[-6,-38.5,7.5,6],[3,-41,7,5.5],[10,-37.5,5.5,4.8],[-3,-33.5,6.5,5]],C.fur);
  ell(c,-2,-31.5,12,3.4);agG_fill(c,'rgba(60,80,120,.16)');
  c.beginPath();for(const q of[[-15,-34],[-9,-42],[1,-45],[9,-41],[-4,-36],[5,-38]]){c.moveTo(q[0],q[1]);c.quadraticCurveTo(q[0]+1.2,q[1]+2,q[0]+.5,q[1]+3.6)}agG_strk(c,C.fur2,1.1);
  if(D){for(const q of[[-10,-35,2.2],[4,-39,1.8]]){ell(c,q[0],q[1],q[2],q[2]*.8);fs(c,'#1a1c22',OUT,.8)}}
  /* ----- the head ----- */
  c.save();c.translate(11,-37);c.rotate(headT);c.scale(1.2,1.2);c.translate(-11,37);c.translate(6,.5);
  poly(c,[5,-45,-1,-50.5,3.6,-41.5]);fs(c,C.skin2,OUT,1.3);
  const head=()=>{c.beginPath();c.moveTo(4,-38);c.quadraticCurveTo(1.5,-50,10,-53);c.quadraticCurveTo(19.5,-54,21.5,-46.5);c.lineTo(23.5,-41.5);c.quadraticCurveTo(22.5,-36,17,-35);c.quadraticCurveTo(9,-34,4,-38);c.closePath()};
  head();fs(c,C.skin,OUT,1.8);c.save();head();c.clip();ell(c,3,-44,6,11);agG_fill(c,C.sh);ell(c,13,-51.5,6,1.8);agG_fill(c,C.hi);
  c.beginPath();c.moveTo(6.5,-46);c.quadraticCurveTo(9,-43,8,-39.5);agG_strk(c,C.tat,1.5);agG_strk(c,C.tatHi,.45);c.restore();
  /* the eye in the shadow of the brow */
  ell(c,19,-44.6,3.4,2.2);agG_fill(c,D?'#05070c':'#1a2a4a');glow(c,19.4,-44.6,D?10:8,C.glow,D?.95*gl:.8);
  if(D){ell(c,19.4,-44.6,1.5,1.3);agG_fill(c,C.eye)}else{ell(c,19.3,-44.6,2.5,1.55);agG_fill(c,C.eye);ell(c,20.2,-44.6,.8,1.1);agG_fill(c,'#13203a');ell(c,18.6,-45.2,.6,.45);agG_fill(c,'#fff')}
  /* the nose, the mouth when he roars */
  ell(c,23.6,-41.6,3.3,3.2);fs(c,C.skin,OUT,1.3);ell(c,22.7,-42.9,1.2,.9);agG_fill(c,C.hi);ell(c,23.4,-39.6,1,.55);agG_fill(c,'rgba(10,15,40,.6)');
  if(roar>.05||D){const mo=D?.55+roar*.7:roar;ell(c,19.5,-37.6,1.6+mo*1.9,.6+mo*2.2);fs(c,C.mouth,OUT,1.1);
    c.beginPath();for(const x of[17.6,19.2,20.8]){c.moveTo(x,-38.4-mo*.8);c.lineTo(x+.6,-36.9-mo*.9);c.lineTo(x+1.2,-38.4-mo*.8)}agG_fill(c,D?BONE:'#f4f8ff')}
  /* the beard: a mass of icicles hanging over the chest (snapped short and grimy, dead), the moustache */
  const bs=Math.sin(t*1.5)*.6+Math.sin(a)*.8-lean*3,TIPS=D?[[24,-33],[21.8,-34],[20.5,-27],[18.2,-32],[16,-24],[13.6,-31],[11,-26],[9,-32],[6.5,-30],[5,-35]]:[[24.2,-31],[21.6,-33.5],[20.6,-23.5],[18.1,-31],[16.1,-18.5],[13.6,-29],[11.2,-21.5],[9,-30],[6.4,-26],[5,-33.5]];
  const beard=()=>{c.beginPath();c.moveTo(5,-40);c.quadraticCurveTo(12,-36,17,-37.3);c.quadraticCurveTo(21,-38,23.5,-38.5);TIPS.forEach(q=>{const u=(-36-q[1])/16;c.lineTo(q[0]+bs*u,q[1])});c.closePath()};
  beard();fs(c,C.beard,OUT,1.5);
  c.beginPath();TIPS.forEach((q,i)=>{if(i%2===0){const u=(-36-q[1])/16;c.moveTo(q[0]-1.2,-36.5);c.lineTo(q[0]+bs*u-.4,q[1]+1.6)}});agG_strk(c,C.beard2,1.4);
  c.beginPath();for(const i of[2,4,6]){const q=TIPS[i],u=(-36-q[1])/16;c.moveTo(q[0]+.6,-35.5);c.lineTo(q[0]+bs*u+.4,q[1]+4)}agG_strk(c,'rgba(255,255,255,.9)',.8);
  c.beginPath();c.moveTo(16,-40.5);c.quadraticCurveTo(21,-42.2,24.5,-39.5);c.lineTo(25.4,-35.2);c.lineTo(22.6,-38.2);c.lineTo(21.4,-35.6);c.lineTo(20,-38.6);c.quadraticCurveTo(18,-38.6,16,-37.8);c.closePath();fs(c,C.beard,OUT,1.2);
  /* the brow: a heavy ridge under frost, icicles hanging over the eye */
  c.beginPath();c.moveTo(11,-47.3);c.quadraticCurveTo(17,-50.5,24,-47.6);c.lineTo(23.4,-46.2);c.quadraticCurveTo(17,-48.4,12,-45.6);c.closePath();fs(c,C.skin2,OUT,1.2);
  poly(c,D?[10,-49.2,18,-51.4,25.4,-48.6,24.6,-46.6,23,-47.8,21.6,-46.8,20.2,-48,16.6,-47.8,15.6,-46.8,14.6,-47.8,11,-46.6]:[10,-49.4,18,-51.6,25.8,-48.6,25.4,-44.8,23.4,-47.4,22,-46,20.6,-47.9,17.4,-47.8,16,-45.9,14.8,-47.7,11,-46.4]);fs(c,C.beard,OUT,1.1);
  line(c,13,-49.4,22,-49.8,'rgba(255,255,255,.85)',.8);
  /* the crown of ice (broken, dead) */
  c.beginPath();c.moveTo(3.6,-48.8);c.quadraticCurveTo(12,-54.4,21.4,-50.6);c.lineTo(21.2,-48.4);c.quadraticCurveTo(12,-52,3.8,-46.6);c.closePath();fs(c,C.ice2,OUT,1.3);
  const SP=D?[[5.5,-50,3,-1.95],[9.5,-52,4.5,-1.75],[13.6,-52.8,6,-1.55],[17.6,-52,2.5,-1.35],[20.6,-50.2,3.4,-1.15]]:[[5.5,-50,4.2,-1.95],[9.5,-52,6.4,-1.75],[13.6,-52.8,8,-1.55],[17.6,-52,6,-1.35],[20.6,-50.2,4,-1.15]];
  for(const s of SP)agG_crystal(c,s[0],s[1],s[2],2.8+s[2]*.12,s[3],D?C.ice2:C.ice,1.1);
  if(!D)agG_star(c,13.6+Math.cos(-1.55)*8,-52.8+Math.sin(-1.55)*8,1.5+Math.max(0,Math.sin(t*2.2))*2.2,'rgba(255,255,255,.95)');
  else line(c,8,-51.6,12.5,-50,'rgba(10,15,25,.6)',.8);
  c.restore();
  c.restore();
  /* ----- the boulder between his hands, then the near arm over it ----- */
  if(bould){c.save();if(bould.clip){c.beginPath();c.rect(-300,-500,600,501.5);c.clip()}agG_boulder(c,bould.x,bould.y,15,bould.rot,C,D,t);c.restore()}
  if(rip>0&&rip<1){for(let i=0;i<7;i++){const u=(rip*1.4+i*.13)%1,g=-PI/2+(i-3)*.32,d=u*(16+i%3*6),x=BX+Math.cos(g)*d*1.3,y=-Math.sin(u*PI)*(10+i%4*5)+u*4;poly(c,[x-2,y,x,y-2.2,x+2.2,y,x,y+1.8]);fs(c,i%2?(D?'#4b505a':'#7d8ea3'):(D?'#8fa4b0':'#eef7fc'),OUT,.8)}}
  agG_garm(c,SN,nh,C,false,D,t);
  /* ----- ice bursting out of the ground: the stomp, the hammer blow ----- */
  if(quake>0)agG_burst(c,qx,quake,44,9,C,D,t);
  if(smash>0)agG_burst(c,36,smash,30,7,C,D,t);
  /* ----- the cold he carries: breath, falling snow (ghost fire, dead) ----- */
  const M=HD(23,-37.5),bA=roar>.1?.95:(.25+Math.max(0,Math.sin(t*2.1))*.55);
  for(let i=0;i<4;i++){const u=(t*.9+i/4)%1,x=M[0]+2+u*(15+roar*16),y=M[1]+1.5-u*2+Math.sin(u*5+i)*1.4,rd=1.4+u*(4.5+roar*4);ell(c,x,y,rd,rd*.8);agG_fill(c,`rgba(${C.breath},${(1-u)*(D?.42:.6)*bA})`)}
  if(D){for(let i=0;i<3;i++){const b=T(-10+i*8,-41+Math.abs(i-1)*3),h=12+((i*5)%3)*4,s=Math.sin(t*4+i*2)*2.2,f=.75+.25*Math.sin(t*7+i);
      c.beginPath();c.moveTo(b[0]-3,b[1]);c.quadraticCurveTo(b[0]-3.5+s,b[1]-h*.6,b[0]+s*1.6,b[1]-h*f);c.quadraticCurveTo(b[0]+3+s,b[1]-h*.5,b[0]+3,b[1]);c.closePath();agG_fill(c,'rgba(120,210,255,.32)');glow(c,b[0]+s,b[1]-h*.4,7,C.glow,.3)}
    const ey=HD(18.6,-45.2);glow(c,ey[0],ey[1],5,C.glow,.6*gl)}
  for(let i=0;i<6;i++){const y=-104+((t*13+i*37)%104),sg=i%2?1:-1,x=sg*(17+((i*11)%22))+Math.sin(t*1.3+i*2)*3,al=Math.sin(PI*(y+104)/104)*(D?.55:.8);if(al<.05)continue;
    if(D){ell(c,x,y,.9,.9);agG_fill(c,`rgba(150,225,255,${al})`)}else{c.beginPath();for(let j=0;j<3;j++){const g=j*PI/3+t*.5+i;c.moveTo(x-Math.cos(g)*1.7,y-Math.sin(g)*1.7);c.lineTo(x+Math.cos(g)*1.7,y+Math.sin(g)*1.7)}agG_strk(c,`rgba(255,255,255,${al})`,.8)}}
  c.restore()};

/* ---------- Gorrath the Warlord, the Hollow Warlord, Gorrath in the dark ---------- */
/* NEW_ART.boss     D=false  Gorrath the Warlord, a towering orc in black iron plate with lava seams and a molten war-hammer.
                            D=true   the Hollow Warlord: the same body dead, rusted, split.
   NEW_ART.gorrath  D=true   Gorrath of the hollowed world: the dead Warlord worn by the mountain itself.   D=false  the living Warlord.
   All three share one body and one set of poses. Origin = the feet, facing right.
   e (read defensively): e.tint (living skin), e.slamK (0..1: hammer raised .0-.55, slams the ground at ~.65), e.roarK (0..1: head back,
   roaring, fist raised), e.rageK (0..1: last stand, seams and eyes blaze). k = a hammer swing, a = a slow heavy stride. */
var NEW_ART=window.NEW_ART||(window.NEW_ART={});

const agH_ss=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
function agH_C(x){return REMAP?REMAP(x):x}
const agH_SHM=new Map();
/* a hex colour darkened (f<0) or lightened (f>0) */
function agH_shade(h,f){const key=h+'|'+f;let o=agH_SHM.get(key);if(o)return o;
  if(typeof h!=='string'||h[0]!=='#'||(h.length!==7&&h.length!==4)){agH_SHM.set(key,h);return h}
  const x=h.length===4?h[1]+h[1]+h[2]+h[2]+h[3]+h[3]:h.slice(1);let r=parseInt(x.slice(0,2),16),g=parseInt(x.slice(2,4),16),b=parseInt(x.slice(4,6),16);
  if(f<0){r*=1+f;g*=1+f;b*=1+f}else{r+=(255-r)*f;g+=(255-g)*f;b+=(255-b)*f}
  o='#'+[r,g,b].map(v=>('0'+Math.max(0,Math.min(255,Math.round(v))).toString(16)).slice(-2)).join('');agH_SHM.set(key,o);return o}
function agH_drip(c,x,y,l,w){if(!REMAP)drip(c,x,y,l,w)}
function agH_zeye(c,x,y,r){if(REMAP){ell(c,x,y,r,r);agH_fill(c,'#000')}else zeye(c,x,y,r)}
function agH_path(c,p){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])}
function agH_fill(c,col){c.fillStyle=agH_C(col);c.fill()}
/* keyframes: rows [u, v1, v2, ..., ease] (ease of the segment ending at the row: 0 smooth, 1 accelerate, 2 decelerate) */
function agH_keys(u,K){if(u<=K[0][0])return K[0].slice(1,-1);
  for(let i=1;i<K.length;i++){const A=K[i-1],B=K[i];if(u<=B[0]){let s=(u-A[0])/((B[0]-A[0])||1);const ez=B[B.length-1];s=ez===1?s*s*s:ez===2?1-(1-s)*(1-s):s*s*(3-2*s);
    const o=[];for(let j=1;j<A.length-1;j++)o.push(A[j]+(B[j]-A[j])*s);return o}}
  return K[K.length-1].slice(1,-1)}
/* two-bone leg: the knee for hip (hx,hy) and ankle (ax,ay), bending forward */
function agH_ik(hx,hy,ax,ay,l1,l2){const dx=ax-hx,dy=ay-hy;let d=Math.hypot(dx,dy);const m=l1+l2-.01;if(d>m)d=m;if(d<.01)d=.01;
  const A=Math.atan2(dy,dx),B=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),g=A-B;return[hx+Math.cos(g)*l1,hy+Math.sin(g)*l1]}
/* a tapered horn (tusk, spike, hair lock) along a quadratic curve; cut<1 breaks it off there with a jagged end */
function agH_horn(c,x0,y0,cx,cy,x1,y1,w0,col,col2,ridges,cut,lw){const n=10,L=[],R=[],end=cut||1;
  for(let i=0;i<=n;i++){const u=i/n*end,iu=1-u,x=iu*iu*x0+2*iu*u*cx+u*u*x1,y=iu*iu*y0+2*iu*u*cy+u*u*y1,
    dx=2*iu*(cx-x0)+2*u*(x1-cx),dy=2*iu*(cy-y0)+2*u*(y1-cy),d=Math.hypot(dx,dy)||1,w=w0*(1-u*.92)*.5;
    L.push(x-dy/d*w,y+dx/d*w);R.push(x+dy/d*w,y-dx/d*w)}
  c.beginPath();c.moveTo(L[0],L[1]);for(let i=2;i<L.length;i+=2)c.lineTo(L[i],L[i+1]);
  if(cut){const j=L.length-2;c.lineTo((L[j]*.6+R[j]*.4)+1.2,(L[j+1]*.6+R[j+1]*.4)-1.6);c.lineTo((L[j]*.3+R[j]*.7)-.6,(L[j+1]*.3+R[j+1]*.7)+.4)}
  for(let i=R.length-2;i>=0;i-=2)c.lineTo(R[i],R[i+1]);c.closePath();fs(c,col,OUT,lw||1.5);
  if(col2){c.beginPath();c.moveTo(R[0],R[1]);for(let i=2;i<R.length-4;i+=2)c.lineTo((R[i]*2+L[i])/3,(R[i+1]*2+L[i+1])/3);c.lineTo(R[R.length-4],R[R.length-3]);
    for(let i=R.length-4;i>=0;i-=2)c.lineTo(R[i],R[i+1]);c.closePath();c.fillStyle=agH_C(col2);c.fill()}
  if(ridges){c.strokeStyle=agH_C('rgba(43,33,48,.55)');c.lineWidth=1;c.beginPath();for(let i=1;i<=ridges;i++){const q=Math.round(i*(cut?n*.9:n*.75)/(ridges+1))*2;c.moveTo(L[q],L[q+1]);c.lineTo(R[q],R[q+1])}c.stroke()}}
/* a lava seam (a crack that glows with intensity I) */
function agH_seam(c,p,I,rgb,hot,lw){lw=lw||1;agH_path(c,p);c.strokeStyle=agH_C('#160c12');c.lineWidth=2*lw;c.stroke();if(I<=.04||REMAP)return;
  if(!NOGLOW){c.save();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(${rgb},${Math.min(.5,.3*I)})`;c.lineWidth=4.2*lw;c.stroke();c.restore()}
  c.save();c.strokeStyle=`rgba(${rgb},${Math.min(1,.4+.6*I)})`;c.lineWidth=1.3*lw;c.stroke();
  if(I>.45){c.globalAlpha*=Math.min(1,(I-.45)*1.8);c.strokeStyle=hot;c.lineWidth=.6*lw;c.stroke()}c.restore()}
/* a flame tongue rising from (x,y) */
function agH_flame(c,x,y,w,h,t,ph,o,i,al){const f=Math.sin(t*9.3+ph)*.5+Math.sin(t*14.7+ph*1.7)*.3,s=Math.sin(t*5.1+ph)*w*.5,H=h*(1+f*.2);
  c.fillStyle=`rgba(${o},${.85*al})`;c.beginPath();c.moveTo(x-w,y);c.quadraticCurveTo(x-w*1.1,y-H*.55,x+s,y-H);c.quadraticCurveTo(x+w*1.1,y-H*.5,x+w,y);c.closePath();c.fill();
  c.fillStyle=`rgba(${i},${.95*al})`;c.beginPath();c.moveTo(x-w*.5,y);c.quadraticCurveTo(x-w*.6,y-H*.35,x+s*.7,y-H*.6);c.quadraticCurveTo(x+w*.6,y-H*.3,x+w*.5,y);c.closePath();c.fill()}
/* a chain along a quadratic curve */
function agH_chain(c,x0,y0,cx,cy,x1,y1,n,s,col){for(let i=0;i<=n;i++){const u=i/n,iu=1-u,x=iu*iu*x0+2*iu*u*cx+u*u*x1,y=iu*iu*y0+2*iu*u*cy+u*u*y1,
  dx=2*iu*(cx-x0)+2*u*(x1-cx),dy=2*iu*(cy-y0)+2*u*(y1-cy),an=Math.atan2(dy,dx);c.beginPath();c.ellipse(x,y,s*1.5,i%2?s*.42:s*.95,an,0,TAU);
  c.strokeStyle=agH_C(OUT);c.lineWidth=s*.9+1.3;c.stroke();c.strokeStyle=agH_C(col);c.lineWidth=s*.8;c.stroke()}}
/* an arrow stuck in him (the Hollow Warlord was killed once already) */
function agH_arrow(c,x,y,an,len){const dx=Math.cos(an),dy=Math.sin(an),ex=x+dx*len,ey=y+dy*len;line(c,x,y,ex,ey,OUT,2.8);line(c,x,y,ex,ey,'#9a7a52',1.3);
  for(const s of[-1,1])line(c,ex-dx*1.5,ey-dy*1.5,ex+dx*1.5-dy*s*2.6,ey+dy*1.5+dx*s*2.6,MEAT2,1.4)}

/* palettes: 0 the Warlord, 1 the Hollow Warlord, 2 Gorrath of the hollowed world */
const agH_PAL=[
  {iron:'#4a4658',iron2:'#2e2a37',ironHi:'#8a85a0',rivet:'#b4aec4',mail:'#4f4c5a',mail2:'#33303c',cloak:'#9a302c',cloak2:'#5c181b',
   horn:'#f0e8d4',horn2:'#cbbf9f',belt:'#5b3a2a',haft:'#55392a',hair:'#231d29',pants:'#3b3142',seam:'255,118,32',hot:'#fff2b0',
   eye:'#ffd23a',eyeRGB:'255,170,50',fireO:'255,76,12',fireI:'255,196,80'},
  {iron:'#514845',iron2:'#302827',ironHi:'#86766c',rivet:'#93836f',mail:'#4a4440',mail2:'#2d2826',cloak:'#4a0b10',cloak2:'#280609',
   horn:BONE,horn2:BONE2,belt:'#3b2a22',haft:'#3e2c20',hair:'#77736a',pants:'#2e2a30',seam:'255,44,32',hot:'#ffc0b0',
   eye:'#ff3b2f',eyeRGB:'255,40,30',fireO:'210,24,24',fireI:'255,120,90'},
  {iron:'#231e2b',iron2:'#130f18',ironHi:'#625679',rivet:'#7d6d8e',mail:'#2a2430',mail2:'#17121b',cloak:'#2b1418',cloak2:'#150a0c',
   horn:BONE,horn2:BONE2,belt:'#2a1e1e',haft:BONE2,hair:'#1a1416',pants:'#1d1721',seam:'255,124,30',hot:'#fff4b8',
   eye:'#ffcf6a',eyeRGB:'255,140,40',fireO:'255,92,20',fireI:'255,226,130'}];
/* the upper body is drawn a little smaller than it is laid out, on hips raised to agH_HIP */
const agH_TS=.95,agH_HIP=28;
const agH_REST=[1.25,-1.35,0,0,1.72,0];
/* rows: u, hammer arm angle, haft angle, lean, crouch, far arm angle, how much the haft is aimed at the ground, ease */
const agH_SLAM=[[0,1.25,-1.35,0,0,1.72,0,0],[.12,.55,-1.7,-.04,1,1.4,0,0],[.55,-1.6,-2.55,-.17,-2,.7,0,2],[.65,.7,.9,.24,6,2.15,1,1],[.84,.74,.95,.22,5.5,2.05,1,0],[1,1.25,-1.35,0,0,1.72,0,0]];
const agH_ATK=[[0,1.25,-1.35,0,0,1.72,0,0],[.3,-1.4,-2.3,-.1,0,1.0,0,2],[.5,.38,.28,.2,4,2.1,0,1],[.64,.66,.6,.16,3.5,2.0,0,0],[1,1.25,-1.35,0,0,1.72,0,0]];
const agH_ROAR=[.95,-.7,-.2,-1.5,-2.25,0];

/* ---------- the parts ---------- */
function agH_cloak(c,S){const {t,M,pal}=S,w=Math.sin(t*2.1),w2=Math.sin(t*2.7+1.3),tr=S.trail,bx=-35-tr*2.5+w*1.6,hem=[],n=8;
  for(let i=0;i<=n;i++){const u=i/n;let x=lerp(bx,-1,u)+Math.sin(t*3.1+i*1.9)*1.1*(1-u*.6),y=-3+Math.sin(t*2.4+i*1.3)*1.4*(1-u);
    if(M===1)y-=(i%2?7:0)+((i*5)%3);else if(i%2)y-=M===2?5:3.4;hem.push(x,y)}
  c.beginPath();c.moveTo(-18,-61);c.bezierCurveTo(-27,-54,-30-tr+w2,-32,bx,-8);for(let i=0;i<hem.length;i+=2)c.lineTo(hem[i],hem[i+1]);
  c.lineTo(5,-34);c.lineTo(6,-63);c.closePath();fs(c,pal.cloak,OUT,1.8);
  /* the lining showing along the back edge, and folds */
  c.beginPath();c.moveTo(-18,-61);c.bezierCurveTo(-27,-54,-30-tr+w2,-32,bx,-8);c.lineTo(hem[2],hem[3]);c.bezierCurveTo(-25-tr*.6+w2*.6,-30,-22,-50,-13,-60);c.closePath();fs(c,pal.cloak2,OUT,1.2);
  c.strokeStyle=agH_C('rgba(20,0,10,.35)');c.lineWidth=1.3;c.beginPath();for(const q of[[-9,.35],[-3,.6]]){c.moveTo(q[0]-4,-56);c.quadraticCurveTo(q[0]-6+w*q[1]*2,-30,lerp(bx,-1,q[1])+1,-8)}c.stroke();
  if(M===1){/* holes and a ragged edge */for(const q of[[-24,-30,2.6,3.6],[-15,-18,2,2.6],[-28,-14,1.6,2.2]]){ell(c,q[0]+w2*.6,q[1],q[2],q[3]);fs(c,'#14060a',OUT,1)}
    for(const q of[[-17,-44,-2.75],[-21,-26,-2.95]])agH_arrow(c,q[0],q[1],q[2],12);return}
  /* the hem smoulders: a burning edge and embers */
  if(REMAP)return;const I=M===2?1:.75;agH_seam(c,hem,I,pal.seam,pal.hot,1.1);if(NOGLOW)return;
  for(let i=0;i<(M===2?7:5);i++){const ph=(t*.55+i*.217)%1,j=(i*3)%n,x=hem[j*2]+Math.sin(t*2+i*2.3)*3*ph-ph*4,y=hem[j*2+1]-ph*22;
    c.fillStyle=`rgba(255,${170+((1-ph)*70|0)},80,${(1-ph)*.95})`;ell(c,x,y,1.1*(1-ph)+.4,1.1*(1-ph)+.4);c.fill()}}

function agH_leg(c,S,hx,hy,fx,lift,far){const {M,pal}=S,ay=-6.5-lift,ax=fx,kn=agH_ik(hx,hy,ax,ay,13,13),I=S.sI;
  const iron=far?pal.iron2:pal.iron,pants=far?agH_shade(pal.pants,-.3):pal.pants;
  line(c,hx,hy,kn[0],kn[1],OUT,13.6);line(c,hx,hy,kn[0],kn[1],pants,11);
  const dx=ax-kn[0],dy=ay-kn[1],dl=Math.hypot(dx,dy)||1,nx=-dy/dl,ny=dx/dl,bone=M===1&&far;
  if(bone){/* the Hollow Warlord's back shin: no greave, rotten meat on a bone */line(c,kn[0],kn[1],ax,ay,OUT,9);line(c,kn[0],kn[1],ax,ay,S.skin2,6.4);
    line(c,kn[0]+dx*.25,kn[1]+dy*.25,ax-dx*.1,ay-dy*.1,BONE2,2.6);line(c,kn[0]+dx*.3+1.6,kn[1]+dy*.3,kn[0]+dx*.55+1.2,kn[1]+dy*.55,MEAT,1.6)}
  else{poly(c,[kn[0]+nx*5.6,kn[1]+ny*5.6,ax+nx*4.4,ay+ny*4.4,ax-nx*4.4,ay-ny*4.4,kn[0]-nx*5.6,kn[1]-ny*5.6]);fs(c,iron,OUT,1.6);
    line(c,kn[0]+nx*3.4+dx*.15,kn[1]+ny*3.4+dy*.15,ax+nx*2.6-dx*.1,ay+ny*2.6-dy*.1,far?'rgba(255,255,255,.08)':'rgba(255,255,255,.2)',1.4);
    if(M===1){ell(c,kn[0]+dx*.55,kn[1]+dy*.55,2.4,3);agH_fill(c,'rgba(140,80,40,.6)')}
    if(M!==1||I>.05)agH_seam(c,[kn[0]-nx*1+dx*.2,kn[1]+dy*.2,kn[0]+nx*1.5+dx*.45,kn[1]+dy*.45,kn[0]-nx*.5+dx*.7,kn[1]+dy*.7,ax+nx*.6-dx*.05,ay-dy*.05],far?I*.6:I,pal.seam,pal.hot,.9)}
  /* the boot */
  const by=-lift;c.beginPath();c.moveTo(ax-6.4,by-9);c.lineTo(ax+3.4,by-9.4);c.quadraticCurveTo(ax+11.6,by-6.6,ax+12.4,by);c.lineTo(ax-7,by);c.closePath();fs(c,M===2?'#1a1519':pal.iron2,OUT,1.6);
  line(c,ax+2,by-8,ax+5.4,by-.8,'rgba(0,0,0,.35)',1);line(c,ax+6.6,by-6.4,ax+8.8,by-.8,'rgba(0,0,0,.35)',1);
  rr(c,ax-7.4,by-2.4,20.4,2.6,1.2);fs(c,far?'#1c171e':'#2a222a',OUT,1.2);
  if(M===2){agH_seam(c,[ax-4,by-1,ax+1,by-5,ax+5,by-3,ax+9,by-1.2],I,pal.seam,pal.hot,.8)}
  /* the knee cop with a spike */
  ell(c,kn[0]+1,kn[1],5.4,4.6);fs(c,M===2?'#2e2636':(far?pal.iron2:pal.ironHi),OUT,1.5);
  if(!(M===1&&far))agH_horn(c,kn[0]+5,kn[1]-.5,kn[0]+8,kn[1]-1,kn[0]+10.5,kn[1]-2.4,3.6,M===2?BONE:'#9a94a8',null,0,0,1.2)}

function agH_skirt(c,S){const {M,pal,t,a}=S;
  c.beginPath();c.moveTo(-18.5,-33);c.lineTo(20.5,-34);c.lineTo(22.5,-21);c.quadraticCurveTo(2,-17.5,-20.5,-21);c.closePath();fs(c,pal.mail,OUT,1.6);
  c.strokeStyle=agH_C(pal.mail2);c.lineWidth=1;c.beginPath();for(let r=0;r<3;r++){const y=-30.5+r*3.4;for(let x=-18+(r%2)*2;x<22;x+=4){c.moveTo(x-2,y);c.quadraticCurveTo(x,y+2.4,x+2,y)}}c.stroke();
  /* tassets on the far and near hip */
  for(const q of[[-12.5,.9,1],[17,-.6,0]]){const sw=Math.sin(a+q[1]*2)*.08+Math.sin(t*1.6+q[0])*.02;c.save();c.translate(q[0],-33);c.rotate(sw+q[1]*.1);
    c.beginPath();c.moveTo(-6.5,0);c.lineTo(6.5,0);c.lineTo(6,13);c.quadraticCurveTo(0,16.5,-6,13);c.closePath();fs(c,q[2]?pal.iron2:pal.iron,OUT,1.5);
    line(c,-5,5.5,5,5.5,'rgba(0,0,0,.35)',1.2);line(c,-4.6,1.6,-4,11,'rgba(255,255,255,.14)',1.2);ell(c,0,2.6,1.1,1.1);agH_fill(c,pal.rivet);
    if(M===1){ell(c,2,9,2.2,2.6);agH_fill(c,'rgba(140,80,40,.6)')}else agH_seam(c,[1,6.5,-1,9.5,1.4,12.6],S.sI*(q[2]?.6:1),pal.seam,pal.hot,.8);c.restore()}
  /* the loincloth, hanging in front, swinging with the stride */
  const sw=Math.sin(a)*2.2+Math.sin(t*2.3)*.8;c.save();c.translate(-6.4,0);c.translate(7.5,0);c.scale(.72,1);c.translate(-7.5,0);c.beginPath();c.moveTo(1.5,-32);c.lineTo(13.5,-32.5);c.quadraticCurveTo(13+sw*.4,-20,11.5+sw,-9.5);
  if(M===1){c.lineTo(9.5+sw,-13);c.lineTo(7.5+sw,-8);c.lineTo(5.6+sw*.9,-12.5)}else{c.lineTo(9.5+sw,-11);c.lineTo(7.4+sw*.95,-8.5);c.lineTo(5.2+sw*.9,-11)}
  c.lineTo(3+sw*.8,-9.5);c.quadraticCurveTo(2+sw*.3,-20,1.5,-32);c.closePath();fs(c,pal.cloak,OUT,1.5);
  line(c,9.5,-30,8+sw*.7,-12,'rgba(0,0,0,.25)',1.6);
  if(M===0){/* the Warlord's mark: a black hammer on the red */c.save();c.translate(7.4+sw*.35,-21);c.rotate(sw*.04);rr(c,-3.4,-4,6.8,3.4,.8);agH_fill(c,'#231d29');line(c,0,-1,0,5,'#231d29',1.6);c.restore()}
  else if(M===1)agH_drip(c,6+sw*.85,-11,3,1.2);c.restore()}

function agH_torsoPath(c){c.beginPath();c.moveTo(-20,-63.5);c.bezierCurveTo(-30,-60,-30,-45,-18.5,-31.5);c.lineTo(20,-32.5);c.bezierCurveTo(31.5,-44,31.5,-58,20,-64.5);c.quadraticCurveTo(0,-68.5,-20,-63.5);c.closePath()}
function agH_torso(c,S){const {M,pal,t}=S,I=S.sI,BR=M===0?'#b8823a':M===1?'#6a5236':'#3a3046',belly=M===2?'#3b3431':S.skin;
  /* the body: a great green gut under a breastplate of black iron */
  agH_torsoPath(c);fs(c,belly,OUT,2);
  c.save();agH_torsoPath(c);c.clip();
  ell(c,27,-40,11,16);agH_fill(c,M===2?'rgba(0,0,0,.3)':S.skin2);ell(c,6,-31,26,4);agH_fill(c,'rgba(8,4,20,.22)');
  if(M===0){ell(c,6,-42,12,5);agH_fill(c,S.skin3);ell(c,10,-41.6,10,4.2);agH_fill(c,S.skin);c.strokeStyle=agH_C(S.skin2);c.lineWidth=1.2;c.beginPath();c.moveTo(3,-39.4);c.quadraticCurveTo(6,-38,9,-39.2);c.moveTo(-14,-44);c.quadraticCurveTo(-12,-40,-14,-36);c.stroke();
    line(c,16,-44,22,-38,S.skin3,1.2);line(c,17,-40.4,19.4,-42.2,S.skin3,.9);line(c,19,-38.8,21.2,-40.6,S.skin3,.9)}
  else if(M===1){ell(c,-14,-40,5,3);agH_fill(c,'rgba(60,70,40,.5)');ell(c,20,-38,4,2.4);agH_fill(c,'rgba(60,70,40,.5)')}
  /* the breastplate */
  c.beginPath();c.moveTo(-36,-80);c.lineTo(36,-80);c.lineTo(36,-48.5);c.quadraticCurveTo(4,-40.5,-36,-49);c.closePath();fs(c,pal.iron,null);
  ell(c,26,-55,10,12);agH_fill(c,'rgba(8,4,20,.3)');ell(c,-14,-59,9,3.6);agH_fill(c,M===2?'rgba(170,150,220,.18)':'rgba(255,255,255,.13)');
  if(M===1){for(const q of[[-16,-52,5,3.4],[19,-54,4,3],[8,-48,5,2.4]]){ell(c,q[0],q[1],q[2],q[3]);agH_fill(c,'rgba(138,79,42,.6)')}}
  c.restore();
  c.beginPath();c.moveTo(-28.4,-48.8);c.quadraticCurveTo(4,-40.5,30.6,-48.4);c.strokeStyle=agH_C(OUT);c.lineWidth=3.6;c.stroke();c.strokeStyle=agH_C(BR);c.lineWidth=1.7;c.stroke();
  /* two chest plates and a keel */
  c.beginPath();c.moveTo(5,-62);c.quadraticCurveTo(23,-63.5,26.5,-52);c.quadraticCurveTo(15,-46,5,-49);c.closePath();fs(c,M===2?'#2c2536':pal.ironHi,OUT,1.5);
  c.beginPath();c.moveTo(4,-62);c.quadraticCurveTo(-13,-64.5,-22,-54);c.quadraticCurveTo(-8,-46.5,4,-49);c.closePath();fs(c,pal.iron,OUT,1.5);
  c.beginPath();c.moveTo(7,-60);c.quadraticCurveTo(21,-60.5,24,-53);c.strokeStyle=agH_C('rgba(255,255,255,.28)');c.lineWidth=1.3;c.stroke();
  c.fillStyle=agH_C(pal.rivet);for(const p of[[8,-59.6],[15,-59.8],[22,-56],[0,-60.6],[-9,-60],[-17,-56]]){ell(c,p[0],p[1],.9,.9);c.fill()}
  if(M===0){agH_seam(c,[4.6,-61.6,4.8,-55,4.6,-49.4],I,pal.seam,pal.hot,1.1);agH_seam(c,[6,-48.6,15,-46.2,26,-51.6],I*.9,pal.seam,pal.hot,1);agH_seam(c,[3.6,-48.6,-8,-46.6,-21.4,-53.6],I*.75,pal.seam,pal.hot,1);agH_seam(c,[15,-61.6,17,-58,15.6,-55],I,pal.seam,pal.hot,.8)}
  else if(M===1){/* split open: ribs in the dark, a red ember of a core; a gash in the gut */
    const hole=[-7,-58.5,0,-60.5,3.5,-55.5,9,-57.5,11.5,-51.5,8.6,-47.5,11,-43,5,-41,.4,-43.4,-5,-41,-9.4,-45,-7.6,-48.4,-11.6,-53];
    poly(c,hole);fs(c,'#2a0609',OUT,1.6);c.save();poly(c,hole);c.clip();const p=.5+.5*Math.sin(t*3.2);if(!REMAP)glow(c,1,-50,10+p*4+S.rage*8,'255,40,30',.45+.3*p+S.rage*.4);
    c.lineCap='round';c.beginPath();for(const y of[-56,-51.5,-47]){c.moveTo(-11,y);c.quadraticCurveTo(-4,y+3,1,y+1);c.moveTo(13,y-.5);c.quadraticCurveTo(6,y+2.6,2,y+1)}
    c.strokeStyle=agH_C(OUT);c.lineWidth=3.4;c.stroke();c.strokeStyle=agH_C(BONE);c.lineWidth=1.9;c.stroke();line(c,1.5,-59,1.5,-42,OUT,3.4);line(c,1.5,-59,1.5,-42,BONE2,1.8);c.restore();
    c.beginPath();c.moveTo(-12,-40.6);c.quadraticCurveTo(0,-36,14,-41.4);c.quadraticCurveTo(2,-39.4,-12,-40.6);c.closePath();fs(c,'#3a0709',OUT,1.3);ell(c,2,-39.2,3,1.2);agH_fill(c,MEAT2);
    c.strokeStyle=agH_C('#1a1012');c.lineWidth=1;c.beginPath();for(const x of[-8,-3,3,8]){c.moveTo(x-.6,-41.6);c.lineTo(x+.6,-37.6)}c.stroke();
    agH_drip(c,-1,-37.4,4+Math.sin(t*1.7)*1.2,1.4);agH_drip(c,6,-37.6,3,1.2);agH_arrow(c,-18,-50,-2.6,13);agH_arrow(c,22,-43,-.35,11);
    c.strokeStyle=agH_C('#1a1012');c.lineWidth=1.3;c.beginPath();c.moveTo(-17,-59);c.lineTo(-14,-56);c.lineTo(-15,-53);c.moveTo(22,-51);c.lineTo(19,-48);c.lineTo(21,-46);c.stroke()}
  else{/* the open ribcage, broken outward, and the mountain's heart in it */
    const hole=[-11,-59,-2,-63.5,6,-62.5,14,-59,16.5,-51,15,-42,7,-37,-2,-37.5,-10,-41,-13.5,-49];poly(c,hole);fs(c,'#1a0505',OUT,1.8);
    const beat=Math.pow(Math.max(0,Math.sin(t*4.4)),6)+Math.pow(Math.max(0,Math.sin(t*4.4-.7)),8)*.6,hs=1.2+beat*.16+S.rage*.12;
    c.save();poly(c,hole);c.clip();if(!REMAP){glow(c,2,-50,20+beat*8+S.rage*10,'255,110,30',.9)}
    c.beginPath();for(const y of[-56.5,-51.5,-46.5,-41.5]){c.moveTo(-14,y-1);c.quadraticCurveTo(-9,y+1.5,-6.4,y-1.6);c.moveTo(17,y-1.6);c.quadraticCurveTo(12.4,y+1,9.8,y-2)}
    c.strokeStyle=agH_C(OUT);c.lineWidth=3.6;c.stroke();c.strokeStyle=agH_C(BONE);c.lineWidth=2;c.stroke();c.restore();
    /* the heart: veins of magma into the body, and a beat */
    agH_seam(c,[2,-57,-1,-60,1,-63],.9+beat,pal.seam,pal.hot,.9);agH_seam(c,[6,-55,10,-58.5,9.6,-62],.9+beat,pal.seam,pal.hot,.9);agH_seam(c,[-4,-49,-9,-51,-13,-49],.8+beat,pal.seam,pal.hot,.8);
    c.save();c.translate(2,-49);c.scale(hs,hs);c.beginPath();c.moveTo(0,8);c.bezierCurveTo(-10,1,-9,-9,-3,-8);c.quadraticCurveTo(-.5,-7.6,0,-5);c.quadraticCurveTo(.6,-8,3.6,-8.4);c.bezierCurveTo(10,-8,9,2,0,8);c.closePath();
    fs(c,'#ff7a1f',OUT,1.3);ell(c,-.6,-2,4.4,4.6);agH_fill(c,'#ffc35a');ell(c,-1.4,-3,2.2,2.4);agH_fill(c,'#fff4c8');
    c.strokeStyle=agH_C('rgba(120,20,10,.75)');c.lineWidth=.9;c.beginPath();c.moveTo(-6,-3);c.quadraticCurveTo(-3,2,0,6);c.moveTo(5,-6);c.quadraticCurveTo(5,0,2,5);c.stroke();
    line(c,3.6,-8.4,5.5,-12,OUT,3);line(c,3.6,-8.4,5.5,-12,'#b8401c',1.5);line(c,-2.4,-8,-3.4,-11.4,OUT,2.6);line(c,-2.4,-8,-3.4,-11.4,'#b8401c',1.2);c.restore();
    agH_seam(c,[-21,-56,-17,-52,-20,-48],I,pal.seam,pal.hot);agH_seam(c,[20,-59,23,-54,20,-50],I,pal.seam,pal.hot);agH_seam(c,[-22,-46,-17,-43,-20,-39,-15,-37],I,pal.seam,pal.hot,.9);
    agH_seam(c,[17,-45,21,-41,19,-38,24,-37.4],I,pal.seam,pal.hot,.9)}
  /* the belt, its studs, the buckle (a horned skull), a trophy skull on a cord */
  c.beginPath();c.moveTo(-20,-37);c.quadraticCurveTo(2,-40,24.5,-38);c.lineTo(23.5,-29.5);c.quadraticCurveTo(2,-31.5,-19.5,-29.5);c.closePath();fs(c,pal.belt,OUT,1.6);
  line(c,-18,-35.8,22.5,-36.8,'rgba(255,255,255,.12)',1.1);c.fillStyle=agH_C(pal.rivet);for(const x of[-15,-8,19,22.5]){ell(c,x,-33.6,1,1);c.fill()}
  if(M===2)agH_chain(c,-20,-35,2,-27,24,-35.5,12,1.2,'#5a5266');
  agH_horn(c,4.5,-36.4,1.5,-39.4,2.5,-42.4,2.6,pal.horn,null,0,0,1.1);agH_horn(c,12,-36.4,15,-39.4,14,-42.4,2.6,pal.horn,null,0,0,1.1);
  rr(c,3,-39,10.6,9.4,2.6);fs(c,M===2?'#2e2636':M===0?BR:pal.ironHi,OUT,1.4);drawSkull(c,8.3,-34.8,.46);
  if(M!==1&&!REMAP){c.fillStyle=`rgba(${pal.seam},.95)`;ell(c,6.7,-35.3,1.1,1.2);c.fill();ell(c,9.9,-35.3,1.1,1.2);c.fill()}
  const ts=Math.sin(S.a*1+.5)*.28+Math.sin(t*2)*.05;c.save();c.translate(-14,-31);c.rotate(ts);line(c,0,0,0,7,'#3a2a22',1.2);drawSkull(c,0,10.4,.34);if(M===1)agH_drip(c,.5,13,2,1);c.restore()}

function agH_pauldron(c,S,x,y,s,far){const {M,pal,t}=S,iron=far?pal.iron2:pal.iron,I=S.sI*(far?.65:1),BR=M===0?'#b8823a':M===1?'#6a5236':'#3a3046';c.save();c.translate(x,y);c.scale(far?-s:s,s);c.rotate(.12);
  /* spikes rising from the plate, leaning away from the head */
  const sp=M===2?[[-3,-8.4,-1.75,11],[3.6,-8.6,-1.25,10.5],[9,-5,-.75,8.6]]:[[-3,-8.2,-1.72,9.4],[3.6,-8.4,-1.22,9],[9,-4.8,-.72,7.4]];
  for(let i=0;i<sp.length;i++){const q=sp[i],dx=Math.cos(q[2]),dy=Math.sin(q[2]),br=M===1&&i===0&&!far;
    agH_horn(c,q[0],q[1],q[0]+dx*q[3]*.5,q[1]+dy*q[3]*.5,q[0]+dx*q[3],q[1]+dy*q[3],4.8,M===2?(i===1?'#3a3046':BONE):M===1?BONE2:'#e2dbc8',M===2&&i===1?null:(M===1?null:'#b5ad95'),0,br?.45:0,1.3)}
  /* one lame under the plate */
  c.beginPath();c.moveTo(-10.6,3);c.quadraticCurveTo(1.4,10.6,13.4,4.4);c.lineTo(12.4,8.4);c.quadraticCurveTo(1,13.6,-9.6,7.4);c.closePath();fs(c,far?'#1e1a24':pal.iron2,OUT,1.4);
  if(M===2){c.beginPath();c.moveTo(-11.5,3.6);c.lineTo(-10.5,-4.5);c.lineTo(-5,-9.4);c.lineTo(0,-8.6);c.lineTo(5,-10.4);c.lineTo(10.6,-5.6);c.lineTo(13.4,2.6);c.lineTo(6,6.4);c.lineTo(-5,6.4);c.closePath();fs(c,iron,OUT,1.8);
    c.strokeStyle=agH_C('rgba(160,140,200,.45)');c.lineWidth=1.1;c.beginPath();c.moveTo(-9.4,-3.6);c.lineTo(-4.8,-7.4);c.lineTo(0,-6.8);c.stroke();
    agH_seam(c,[-8,1.8,-4,-3,0,-1,3,-6.8,7,-2,10.6,-3],I,pal.seam,pal.hot,.9)}
  else{const pl=()=>{c.beginPath();c.moveTo(-11.4,3.8);c.bezierCurveTo(-12.6,-5.4,-5,-10.2,2,-10);c.bezierCurveTo(8.6,-9.6,14,-4.6,13.6,4.4);c.quadraticCurveTo(1.2,8.4,-11.4,3.8);c.closePath()};
    pl();fs(c,iron,OUT,1.9);c.save();pl();c.clip();ell(c,8,4,10,8);agH_fill(c,'rgba(8,4,20,.34)');ell(c,-4,-5.6,6,2.8);agH_fill(c,'rgba(255,255,255,.22)');
    if(M===1){ell(c,3,-2,4.4,3);agH_fill(c,'rgba(138,79,42,.6)');ell(c,-7,1,2.6,2);agH_fill(c,'rgba(138,79,42,.5)')}c.restore();
    c.beginPath();c.moveTo(-8.6,-5.4);c.quadraticCurveTo(2,-8.4,11,-1);c.strokeStyle=agH_C('rgba(255,255,255,.22)');c.lineWidth=1.4;c.stroke();
    c.beginPath();c.moveTo(-11,3.4);c.quadraticCurveTo(1.2,7.8,13.2,4);c.strokeStyle=agH_C(OUT);c.lineWidth=3.6;c.stroke();c.strokeStyle=agH_C(BR);c.lineWidth=1.9;c.stroke();
    c.fillStyle=agH_C(M===0?'#f0d48a':pal.rivet);for(const xx of[-7,-1.5,4.4,9.6])ell(c,xx,4.6+Math.sin((xx+11)/24*Math.PI)*1.2,.8,.8),c.fill();
    ell(c,1.4,-2.4,2.2,2);fs(c,M===0?BR:pal.ironHi,OUT,1.1);
    if(M===0)agH_seam(c,[-9.6,6.4,-4,8.6,2,9.3,8,8.3,12.4,6.2],I,pal.seam,pal.hot,1),agH_seam(c,[5.6,-7.6,6.6,-4.6,9.4,-3.4],I,pal.seam,pal.hot,.8);
    else{c.strokeStyle=agH_C('#1a1012');c.lineWidth=1.3;c.beginPath();c.moveTo(-5,-7.4);c.lineTo(-2.4,-4.4);c.lineTo(-4.4,-1);c.stroke();if(I>.05)agH_seam(c,[-5,-7.4,-2.4,-4.4,-4.4,-1],I,pal.seam,pal.hot,.8)}}
  if(M===1&&!far)agH_arrow(c,-1,-3,-1.3,11);
  c.restore()}

/* the arm that carries the hammer; also drips and the swing's smear (all in the torso's frame) */
function agH_hammer(c,S){const {M,pal,t}=S,I=S.sI;
  if(M===2){/* a long bone for a haft, chained; a slab of the mountain for a head */
    line(c,-14,0,30,0,OUT,7.2);line(c,-14,0,30,0,BONE2,4.8);line(c,-13,-1.2,28,-1.2,'rgba(255,255,255,.3)',1.2);for(const s of[-1,1])ell(c,-15,s*2.4,2.8,2.8),fs(c,BONE,OUT,1.2);
    agH_chain(c,2,-3.6,6,4.5,11,-3.6,5,1,'#5a5266');
    if(!REMAP)glow(c,40,0,30+S.rage*10,'255,110,30',.55+.25*I*.5);
    const slab=[27,-14,33,-20,41,-18.5,47,-21,53,-13,55,-3,53,8,55,15,47,21,38,19,31,21,26,12,28,2,25.5,-6];poly(c,slab);fs(c,'#2a2129',OUT,2.2);
    c.save();poly(c,slab);c.clip();ell(c,46,8,14,13);agH_fill(c,'rgba(0,0,0,.3)');ell(c,34,-12,8,4);agH_fill(c,'rgba(170,150,210,.18)');c.restore();
    c.beginPath();c.moveTo(31,21);c.lineTo(38,19);c.lineTo(47,21);c.lineTo(55,15);c.lineTo(52,18.5);c.lineTo(46,23.6);c.lineTo(37,22);c.lineTo(30.5,23.4);c.closePath();fs(c,'#ff8a2e',OUT,1.4);
    agH_seam(c,[29,-8,34,-4,32,2,38,6,36,13,41,18],I*1.1,pal.seam,pal.hot,1.3);agH_seam(c,[42,-18,40,-11,45,-6,44,1,50,5,53,12],I,pal.seam,pal.hot,1.2);agH_seam(c,[34,-4,40,-11],I*.8,pal.seam,pal.hot,.9);
    agH_seam(c,[45,-6,52,-9],I*.8,pal.seam,pal.hot,.9);return}
  /* the haft: dark wood bound in iron, a spiked pommel */
  line(c,-13,0,33,0,OUT,6.8);line(c,-13,0,33,0,pal.haft,4.4);line(c,-12,-1.1,31,-1.1,'rgba(255,255,255,.18)',1);
  for(const x of[-7,9,22]){line(c,x,-3,x,3,OUT,3.6);line(c,x,-2.7,x,2.7,pal.ironHi,1.8)}
  if(M===1){line(c,12,-1.5,17,.8,'#1a1012',.9);line(c,-6,2,-1,3.4,'#3a2a22',1.4)}
  ell(c,-14,0,3.6,3.6);fs(c,pal.iron,OUT,1.4);poly(c,[-16.8,-2.2,-21.5,0,-16.8,2.2]);fs(c,pal.ironHi,OUT,1.2);
  /* the head: a block of black iron with a molten heart and white-hot faces (rust and dried blood on the dead) */
  if(M===0&&!REMAP)glow(c,40,0,24+S.rage*8,'255,120,40',.4+.25*I);
  const hd=[31,-12,33.5,-14.5,46.5,-14.5,49,-12,49,12,46.5,14.5,33.5,14.5,31,12];poly(c,hd);fs(c,pal.iron,OUT,2);
  c.save();poly(c,hd);c.clip();c.fillStyle=agH_C('rgba(8,4,20,.3)');c.fillRect(40,-15,10,30);c.fillStyle=agH_C('rgba(255,255,255,.12)');c.fillRect(31,-15,3,30);
  if(M===1){ell(c,36,6,5,4);agH_fill(c,'rgba(138,79,42,.6)');ell(c,44,-7,3,4);agH_fill(c,'rgba(138,79,42,.5)')}c.restore();
  const face=M===0?'#ff8a2e':'#6a6070';rr(c,29.5,-18.4,21,4.8,1.6);fs(c,face,OUT,1.6);rr(c,29.5,13.6,21,4.8,1.6);fs(c,M===0?face:MEAT,OUT,1.6);
  if(M===0){line(c,31.8,-16,48.2,-16,'#ffe08a',1.4);line(c,31.8,16,48.2,16,'#fff2b0',1.6);
    poly(c,[40,-9.5,46,0,40,9.5,34,0]);fs(c,'#ff7a1f',OUT,1.4);poly(c,[40,-4.6,42.6,0,40,4.6,37.4,0]);agH_fill(c,'#fff2b0');
    for(const p of[[34,0,32,-4,31.6,-10],[46,0,47.6,5,47.4,11],[40,-9.5,43,-12,44,-14],[40,9.5,37,12,36.6,14]])agH_seam(c,p,I,pal.seam,pal.hot,.9)}
  else{poly(c,[40,-8,45,0,40,8,35,0]);fs(c,pal.ironHi,OUT,1.3);ell(c,40,0,1.6,1.6);agH_fill(c,OUT);
    c.fillStyle=agH_C(GORE);ell(c,36,15,4,1.6);c.fill();ell(c,45,14.6,3,1.3);c.fill();line(c,31,-6,36,-2,'#1a1012',1);
    if(S.sI>.05){agH_seam(c,[34,0,32,-4,31.6,-10],S.sI,pal.seam,pal.hot,.9);agH_seam(c,[46,0,47.6,5,47.4,11],S.sI,pal.seam,pal.hot,.9)}}
  poly(c,[49,-5,58.5,0,49,5]);fs(c,pal.ironHi,OUT,1.4);c.fillStyle=agH_C(pal.rivet);for(const p of[[33.6,-11.6],[46.4,-11.6],[33.6,11.6],[46.4,11.6]]){ell(c,p[0],p[1],1,1);c.fill()}}

/* a great arm from the shoulder (sx,sy) at angle f: a bulging upper arm, a forearm in a spiked vambrace (bone, obsidian and a shackle on Gorrath), a fist.
   pre() draws what the fist holds before the fist. Returns the hand. */
function agH_arm(c,S,sx,sy,f,len,far,pre){const {M,pal,t}=S,cx=Math.cos(f),sn=Math.sin(f),hx=sx+cx*len,hy=sy+sn*len,ex=sx+cx*len*.5-sn*3.6,ey=sy+sn*len*.5+cx*3.6,
  sk=far?S.skinF:S.skin,k=far?.9:1,BR=M===0?'#b8823a':M===1?'#6a5236':'#4a4058';
  if(pre)pre(hx,hy);
  const fx=hx-ex,fy=hy-ey,fl=Math.hypot(fx,fy)||1,ux=fx/fl,uy=fy/fl,nx=-uy,ny=ux;
  /* the forearm */
  line(c,ex,ey,hx,hy,OUT,13.6*k);line(c,ex,ey,hx,hy,M===2?S.skin2:sk,10.8*k);
  if(M===2){line(c,ex+nx*2,ey+ny*2,hx+nx*1.6,hy+ny*1.6,BONE,2.6);line(c,ex-nx*2.2,ey-ny*2.2,hx-nx*1.8,hy-ny*1.8,BONE2,2.2)}
  else if(M===1){line(c,ex+fx*.1+nx*1.5,ey+fy*.1+ny*1.5,ex+fx*.45+nx*1.5,ey+fy*.45+ny*1.5,MEAT,4);line(c,ex+fx*.12+nx*1.5,ey+fy*.12+ny*1.5,ex+fx*.42+nx*1.5,ey+fy*.42+ny*1.5,BONE2,1.6)}
  /* the upper arm */
  const ua=Math.atan2(ey-sy,ex-sx),ul=Math.hypot(ex-sx,ey-sy),mx=(sx+ex)/2,my=(sy+ey)/2,pn=[-Math.sin(ua),Math.cos(ua)];
  c.beginPath();c.ellipse(mx,my,ul/2+4.4*k,7.6*k,ua,0,TAU);fs(c,sk,OUT,1.8);
  c.beginPath();c.ellipse(mx+pn[0]*2.6,my+pn[1]*2.6,ul/2+2,3.4*k,ua,0,TAU);agH_fill(c,M===2?'rgba(0,0,0,.35)':S.skin2);
  c.beginPath();c.ellipse(mx-pn[0]*3.2,my-pn[1]*3.2,ul/2-1,1.8*k,ua,0,TAU);agH_fill(c,M===2?'rgba(255,255,255,.12)':S.skin3);
  if(M===2){line(c,sx+cx*2,sy+sn*2,ex-cx*1,ey-sn*1,BONE,3.2);agH_seam(c,[mx-pn[0]*4,my-pn[1]*4,mx+cx*2,my+sn*2,mx+pn[0]*3,my+pn[1]*3],S.sI,pal.seam,pal.hot,.8)}
  else if(M===1){c.beginPath();c.ellipse(mx+pn[0]*1,my+pn[1]*1,3.4,2.2,ua,0,TAU);fs(c,MEAT,OUT,1);line(c,mx-cx*1.5+pn[0],my-sn*1.5+pn[1],mx+cx*1.5+pn[0],my+sn*1.5+pn[1],BONE2,1.2)}
  /* the vambrace */
  const a0=.3,a1=.86,p0x=ex+fx*a0,p0y=ey+fy*a0,p1x=ex+fx*a1,p1y=ey+fy*a1,w0=7.4*k,w1=6.2*k;
  poly(c,[p0x+nx*w0,p0y+ny*w0,p1x+nx*w1,p1y+ny*w1,p1x-nx*w1,p1y-ny*w1,p0x-nx*w0,p0y-ny*w0]);fs(c,far?pal.iron2:pal.iron,OUT,1.6);
  line(c,p0x+nx*(w0-2.2),p0y+ny*(w0-2.2),p1x+nx*(w1-2),p1y+ny*(w1-2),M===2?'rgba(170,150,220,.3)':'rgba(255,255,255,.2)',1.5);
  for(const q of[[p0x,p0y,w0],[p1x,p1y,w1]]){line(c,q[0]+nx*(q[2]-.6),q[1]+ny*(q[2]-.6),q[0]-nx*(q[2]-.6),q[1]-ny*(q[2]-.6),OUT,3.2);line(c,q[0]+nx*(q[2]-.8),q[1]+ny*(q[2]-.8),q[0]-nx*(q[2]-.8),q[1]-ny*(q[2]-.8),BR,1.6)}
  if(M===1){ell(c,lerp(p0x,p1x,.6),lerp(p0y,p1y,.6),2.6,2);agH_fill(c,'rgba(138,79,42,.6)')}
  for(const u of[.3,.72]){const px=lerp(p0x,p1x,u),py=lerp(p0y,p1y,u),w=lerp(w0,w1,u)-.6;agH_horn(c,px-nx*w,py-ny*w,px-nx*(w+3)-ux*.6,py-ny*(w+3)-uy*.6,px-nx*(w+5.6)-ux*1.6,py-ny*(w+5.6)-uy*1.6,3.6,M===2?BONE:'#d9d2bf',null,0,0,1.1)}
  if(M===0||(M===1&&S.sI>.05)||M===2)agH_seam(c,[lerp(p0x,p1x,.12)+nx,lerp(p0y,p1y,.12)+ny,lerp(p0x,p1x,.45)+nx*3,lerp(p0y,p1y,.45)+ny*3,lerp(p0x,p1x,.85)-nx,lerp(p0y,p1y,.85)-ny],S.sI*(far?.6:1),pal.seam,pal.hot,.8);
  if(M===2){const sw=Math.sin(t*2.6+(far?1:0))*2+Math.sin(S.a)*1.5;agH_chain(c,p1x,p1y+2,p1x-2+sw*.4,p1y+9,p1x-3+sw,p1y+16,5,1.1,'#5a5266');rr(c,p1x-4.6,p1y-3.2,9.2,6.4,1.6);fs(c,'#4a4352',OUT,1.3)}
  /* the fist */
  ell(c,hx,hy,6.4*k,6*k);fs(c,M===2?BONE2:sk,OUT,1.7);ell(c,hx-ux*1.4-nx*1.6,hy-uy*1.4-ny*1.6,3.2*k,2.4*k);agH_fill(c,M===2?'rgba(0,0,0,.2)':S.skin2);
  c.strokeStyle=agH_C(OUT);c.lineWidth=1.1;c.beginPath();for(const d of[-2.6,0,2.6]){c.moveTo(hx+ux*2.2+nx*d,hy+uy*2.2+ny*d);c.lineTo(hx+ux*4.4+nx*d,hy+uy*4.4+ny*d)}c.stroke();
  rr(c,hx+ux*3.4-2.8,hy+uy*3.4-2.8,5.6,5.6,1.5);fs(c,M===2?'#3a3046':M===0?BR:pal.ironHi,OUT,1.1);
  return[hx,hy]}

/* the arm that carries the hammer, and the hammer's drips (torso frame) */
function agH_nearArm(c,S){const {M,t}=S,ps=S.ps;
  const h=agH_arm(c,S,25,-53-S.br,S.ph,23,false,(hx,hy)=>{const hcx=hx+Math.cos(ps)*40,hcy=hy+Math.sin(ps)*40;S.hcx=hcx;S.hcy=hcy;c.save();c.translate(hx,hy);c.rotate(ps);agH_hammer(c,S);c.restore()});
  const hcx=S.hcx,hcy=S.hcy;
  if(M===1){agH_drip(c,hcx-3,hcy+12,4+Math.sin(t*1.9)*1.5,1.5);agH_drip(c,hcx+5,hcy+11,2.6,1.3)}
  else if(!REMAP){for(let i=0;i<2;i++){const p=(t*1.25+i*.5)%1,x=hcx+(i?-5:6),y=hcy+12+p*p*28;if(y>-3)continue;c.fillStyle=`rgba(255,${150+(1-p)*90|0},60,${1-p*.6})`;ell(c,x,y,1.5,1.9);c.fill()}
    /* sparks rising off the hot head */if(!NOGLOW)for(let i=0;i<3;i++){const p=(t*.8+i*.33)%1,x=hcx+Math.sin(t*3+i*2.1)*5-p*3,y=hcy-12-p*24;c.fillStyle=`rgba(255,${190+(1-p)*60|0},90,${(1-p)*.9})`;ell(c,x,y,1.1*(1-p)+.4,1.1*(1-p)+.4);c.fill()}}}

function agH_farArm(c,S){const h=agH_arm(c,S,-19,-54.5-S.br,S.farA,22,true,null);
  if(S.rA>.3){const f=S.farA;for(let i=0;i<3;i++){const a=f-.7+i*.7;agH_horn(c,h[0]+Math.cos(a)*5.2,h[1]+Math.sin(a)*5.2,h[0]+Math.cos(a)*7.2,h[1]+Math.sin(a)*7.2,h[0]+Math.cos(a)*9.6,h[1]+Math.sin(a)*9.6,2.8,'#d9d2bf',null,0,0,1)}}}

function agH_head(c,S){const {M,pal,t}=S,L0=M===0,HW=M===1,GO=M===2,I=S.sI,BR='#b8823a';
  /* behind: Gorrath's back crown, the far horn, the hair (a black topknot streaming back; grey strings on the dead) */
  if(GO){for(const q of[[0,-79,-6,-84,-5,-89.5,4.6],[5,-81.4,3,-86,5.6,-91,4.4]])agH_horn(c,q[0],q[1],q[2],q[3],q[4],q[5],q[6],BONE2,null,2)}
  const hw=Math.sin(t*3.1)*1.8+Math.sin(S.a)*1.3,hw2=Math.sin(t*3.1-1.2)*2.4+Math.sin(S.a-1)*1.6;
  if(!GO){if(HW){c.strokeStyle=agH_C(OUT);c.lineWidth=2.6;c.beginPath();for(const d of[0,2.2,4.4]){c.moveTo(3,-80+d*.4);c.quadraticCurveTo(-7,-79+d+hw,-15+d*.6,-69+d+hw2)}c.stroke();
      c.strokeStyle=agH_C(pal.hair);c.lineWidth=1.2;c.stroke()}
    else{agH_horn(c,4,-80,-7,-80+hw,-18,-69+hw2,7,pal.hair,'#120e16',0,0,1.5);agH_horn(c,2,-78.6,-6,-75.6+hw*.6,-13,-65+hw2*.8,4.4,pal.hair,null,0,0,1.3)}}
  agH_horn(c,2,-76.5,-10,-77.5,-11.5,-86.5,7,pal.horn2,null,3,0,1.6);if(!GO&&!HW){ell(c,3.4,-80,2.6,2.2);fs(c,BR,OUT,1.2)}
  /* the mouth, open when he roars */
  const jaw=S.jaw*.62;ell(c,14,-60.8,8.8,1.5+S.jaw*5.6);fs(c,'#3a0d10',OUT,1.2);if(S.jaw>.3){ell(c,15.5,-58.6+S.jaw*1.5,4.2,1.7);agH_fill(c,'#b3262a')}
  /* the lower jaw: a great underbite (bone on the dead) */
  c.save();c.translate(6,-61);c.rotate(jaw);c.translate(-6,61);
  c.beginPath();c.moveTo(3.4,-62.6);c.lineTo(21.4,-63.2);c.quadraticCurveTo(26.2,-61.8,24.6,-56.4);c.quadraticCurveTo(16.4,-51.4,7,-53.8);c.quadraticCurveTo(1.8,-56.8,3.4,-62.6);c.closePath();fs(c,GO?BONE:S.skin,OUT,1.7);
  ell(c,15,-54.8,7.6,1.6);agH_fill(c,GO?'rgba(80,60,40,.35)':S.skin2);ell(c,19,-60.4,3,1.2);agH_fill(c,GO?'rgba(255,255,255,.4)':S.skin3);
  if(HW){c.beginPath();c.moveTo(3.4,-62.2);c.lineTo(10,-62.6);c.lineTo(9,-58.6);c.lineTo(11,-55);c.lineTo(6.6,-54.2);c.quadraticCurveTo(2.2,-57,3.4,-62.2);c.closePath();fs(c,BONE,OUT,1.1);
    c.strokeStyle=agH_C(OUT);c.lineWidth=.8;c.beginPath();for(const x of[5.4,7,8.6]){c.moveTo(x,-62.2);c.lineTo(x,-60.2)}c.stroke();agH_drip(c,20,-55,3+Math.sin(t*2.3),1.2)}
  if(GO){c.strokeStyle=agH_C(OUT);c.lineWidth=.9;c.beginPath();for(const x of[8,10.5,13,15.5,18,20.5]){c.moveTo(x,-63);c.lineTo(x,-60.6)}c.stroke();agH_seam(c,[5,-58,9,-56.5,13,-57.5],I*.8,pal.seam,pal.hot,.7)}
  c.fillStyle=agH_C(pal.horn);for(const x of[11,17.4])poly(c,[x-1.1,-62.9,x,-61,x+1.1,-62.9]),c.fill();
  S.tusk=jaw;c.restore();
  /* the ear, poking out behind the cheek guard */
  if(!GO){poly(c,[1.4,-68.4,-9,-74,.4,-63.4]);fs(c,S.skin,OUT,1.4);line(c,-.6,-67.2,-5.8,-71.6,S.skin2,1.3);if(HW){poly(c,[-6,-72.2,-9,-74,-6.8,-70.4]);agH_fill(c,GORE)}else{ell(c,-3.4,-69.6,1.2,1.2);fs(c,BR,OUT,.8)}}
  /* the face: a heavy brow, a broad flat nose, a scar (a skull on Gorrath) */
  c.beginPath();c.moveTo(0,-66);c.lineTo(0,-75);c.lineTo(18,-75.5);c.quadraticCurveTo(22.6,-73,22.6,-70.8);c.quadraticCurveTo(26.4,-69.2,25.4,-66);c.quadraticCurveTo(24.6,-62.8,21.2,-62.6);c.lineTo(5,-61.6);c.quadraticCurveTo(0,-62,0,-66);c.closePath();fs(c,GO?BONE:S.skin,OUT,1.6);
  if(GO){ell(c,6.5,-64.8,4,2.4);agH_fill(c,'rgba(120,100,70,.35)');poly(c,[23,-67,24.8,-64.4,22,-64]);agH_fill(c,'#2a0a0a');c.strokeStyle=agH_C(OUT);c.lineWidth=.9;c.beginPath();for(const x of[9,11.5,14,16.5,19,21]){c.moveTo(x,-62.2);c.lineTo(x,-64)}c.stroke();
    poly(c,[0,-66,4,-70,9,-67.4,6,-62.6,1,-62.6]);fs(c,'#2b2433',OUT,1.2);agH_seam(c,[1.4,-64,4,-66.6,6.5,-65,8,-67.2],I,pal.seam,pal.hot,.8)}
  else{ell(c,7,-64.6,5,2.8);agH_fill(c,HW?'rgba(40,50,30,.35)':S.skin2);ell(c,22.6,-68,2.2,1.4);agH_fill(c,HW?'rgba(255,255,255,.12)':S.skin3);ell(c,23.8,-64.8,1,.85);agH_fill(c,OUT);line(c,21.6,-69.4,23.6,-66.4,S.skin2,1.1);
    if(HW){poly(c,[2,-63,5,-67,9,-66,10,-63,6,-61.8]);fs(c,BONE,OUT,1.1);line(c,5.6,-66,6.2,-62.6,OUT,.8);line(c,7.8,-65.6,8,-62.4,OUT,.8)}
    else{line(c,17.6,-66.4,15.2,-62.8,S.skin3,1.2);line(c,15.8,-65.4,17.6,-64.6,S.skin3,.8);line(c,15.4,-64,17.2,-63.2,S.skin3,.8)}}
  if(S.jaw>.25){c.fillStyle=agH_C(pal.horn);for(const x of[10,13.4,17,20])poly(c,[x-1,-62.2,x,-60.2+(x===13.4||x===20?-.6:0),x+1,-62.2]),c.fill()}
  /* the eyes, burning under the brow */
  const eg=1+S.rage*.8+S.rA*.3;
  if(GO||HW){c.fillStyle=agH_C('#140508');ell(c,12,-68.6,4,2.8);c.fill();ell(c,19.8,-68.6,2.6,2.4);c.fill()}
  if(!REMAP&&!HW)glow(c,15.5,-68.6,(GO?12:10)*eg,pal.eyeRGB,Math.min(1,.7+S.rage*.3));
  if(HW){agH_zeye(c,12.2,-68.6,1.6*Math.min(1.4,eg));agH_zeye(c,19.8,-68.6,1.15*Math.min(1.4,eg))}
  else{poly(c,[8.6,-70.8,15.4,-69.4,14.8,-66.6,9.4,-67.4]);fs(c,pal.eye,OUT,1.1);poly(c,[17.6,-69.6,21.8,-70.6,21.6,-67.8,18,-67.2]);fs(c,pal.eye,OUT,1.1);
    c.fillStyle=agH_C(GO||S.rage>.3?'#ffffff':'#fff6cc');ell(c,12.4,-68.4,1.9*Math.min(1.3,eg),1.1);c.fill();ell(c,19.8,-68.6,1.1,.9);c.fill()}
  /* the helm: black iron with a bronze band, an angry brow with a nasal, a cheek guard (obsidian on Gorrath; rust and a crack on the dead) */
  c.beginPath();c.moveTo(-1.6,-64.4);c.lineTo(-2.8,-71.5);c.quadraticCurveTo(-2.4,-81.4,9,-81.8);c.quadraticCurveTo(21.4,-82,23.4,-73.6);c.lineTo(24.2,-71.2);c.lineTo(18.8,-70.6);c.lineTo(17.4,-66.8);c.lineTo(16,-66.8);
  c.lineTo(15.4,-70.6);c.lineTo(9.4,-72.4);c.lineTo(5,-71.6);c.lineTo(4.8,-65.4);c.lineTo(1.4,-63.8);c.closePath();fs(c,pal.iron,OUT,1.8);
  c.save();c.clip();ell(c,17,-75,9,6);agH_fill(c,'rgba(8,4,20,.3)');ell(c,4,-78.6,5.4,2.4);agH_fill(c,GO?'rgba(170,150,220,.28)':'rgba(255,255,255,.2)');if(HW){ell(c,12,-78,4,2.4);agH_fill(c,'rgba(138,79,42,.6)')}c.restore();
  c.beginPath();c.moveTo(-2.7,-72.4);c.quadraticCurveTo(10,-75.6,23.8,-73);c.strokeStyle=agH_C(OUT);c.lineWidth=3.6;c.stroke();c.strokeStyle=agH_C(GO?'#3a3046':HW?'#6a5236':BR);c.lineWidth=1.9;c.stroke();
  c.fillStyle=agH_C(GO?'#7d6d8e':'#f0d48a');for(const x of[1.5,7,12.5,18])ell(c,x,-73.6-Math.sin(x/23*Math.PI)*1.3,.75,.75),c.fill();
  line(c,0,-76.6,8.6,-80.8,'rgba(255,255,255,.22)',1.2);
  if(L0)agH_seam(c,[8.4,-81.6,9.6,-79.2,8.8,-76.8],I,pal.seam,pal.hot,.8);
  else if(HW){c.strokeStyle=agH_C('#140c10');c.lineWidth=1.4;c.beginPath();c.moveTo(10,-81.6);c.lineTo(12.4,-78.6);c.lineTo(10.6,-76);c.stroke();if(S.sI>.05)agH_seam(c,[10,-81.6,12.4,-78.6,10.6,-76],S.sI,pal.seam,pal.hot,.8)}
  else{agH_seam(c,[3,-80,6,-77,4,-74.6],I,pal.seam,pal.hot,.9);agH_seam(c,[14,-81.4,13,-78,17,-75.6],I,pal.seam,pal.hot,.9)}
  /* the near horn (snapped on the dead) and the crown of burning bone on Gorrath */
  agH_horn(c,15.6,-77.2,27,-78,25.4,-87,7.6,pal.horn,pal.horn2,3,HW?.42:0,1.6);
  if(GO){const cr=[[9,-81.6,10,-87,8.6,-91.6,4.6],[15.6,-80.6,19,-85,19.4,-90,4.2],[21,-76.6,25.4,-79.6,28,-84.6,3.6]];for(const q of cr)agH_horn(c,q[0],q[1],q[2],q[3],q[4],q[5],q[6],BONE,BONE2,2);
    if(!REMAP){const tips=[[8.6,-91.6],[19.4,-90],[28,-84.6],[25.4,-87],[-11.5,-86.5],[-5,-89.5],[5.6,-91]];for(let i=0;i<tips.length;i++)agH_flame(c,tips[i][0],tips[i][1]+1.6,2.2,7+S.rage*5,t,i*1.9,pal.fireO,pal.fireI,1)}}
  /* the tusks, over the upper lip (one snapped on the dead) */
  c.save();c.translate(6,-61);c.rotate(S.tusk);c.translate(-6,61);
  agH_horn(c,13.8,-62,13.6,-64.8,12.6,-67.4,3.8,pal.horn,pal.horn2,0,0,1.2);agH_horn(c,20.6,-62.6,21.4,-65.6,23.2,-68.8,4,pal.horn,pal.horn2,0,HW?.5:0,1.2);c.restore()}

function agH_rageFX(c,S,mode){if(S.rage<=0||REMAP)return;const {t,pal}=S,r=S.rage;
  if(mode&&!NOGLOW){glow(c,25,-63,16+r*8,pal.fireO,.22*r);glow(c,-19,-63,12+r*6,pal.fireO,.2*r)}
  const pts=mode?[[21,-62],[26,-64],[31,-61.5]]:[[-24.5,-61.5],[-20,-64],[-15.5,-62.5]];
  for(let i=0;i<pts.length;i++)agH_flame(c,pts[i][0],pts[i][1],2.3+r*.9,(12+r*17)*(.7+.3*((i*7)%3)/2),t,i*2.3+(mode?0:5),pal.fireO,pal.fireI,Math.min(.9,r*1.5));
}

function agH_embers(c,S){if(REMAP||NOGLOW)return;const {t,M}=S,n=M===2?7:Math.round(S.rage*7);if(!n)return;
  for(let i=0;i<n;i++){const ph=(t*.42+i*.153)%1,x=-18+((i*37)%40)+Math.sin(t*1.7+i*2.1)*5-ph*10,y=-58-ph*40-(i%3)*3;
    c.fillStyle=M===1?`rgba(255,${70+((1-ph)*60|0)},50,${(1-ph)*.9})`:`rgba(255,${160+((1-ph)*80|0)},70,${(1-ph)*.95})`;ell(c,x,y,1.3*(1-ph)+.4,1.3*(1-ph)+.4);c.fill()}}

/* smoke rising off Gorrath (the mountain wearing him), behind everything */
function agH_smoke(c,S){if(REMAP||NOGLOW)return;const t=S.t;for(let i=0;i<5;i++){const ph=(t*.16+i*.2)%1,x=-8-ph*26+Math.sin(t*.9+i*1.7)*4,y=-62-ph*40,r=5+ph*10;
  c.fillStyle=`rgba(40,30,38,${.55*(1-ph)*Math.min(1,ph*5)})`;ell(c,x,y,r,r*.85);c.fill();c.fillStyle=`rgba(255,110,40,${.16*(1-ph)})`;ell(c,x+1,y+r*.35,r*.6,r*.4);c.fill()}}

/* the ground under Gorrath cracks and glows */
function agH_ground(c,S){if(REMAP||NOGLOW)return;const t=S.t,I=.6+.25*Math.sin(t*2.1)+S.rage*.4;
  if(!NOGLOW){c.save();c.scale(1,.34);glow(c,2,-3,44,'255,90,30',.32*I);c.restore()}
  for(const p of[[-8,1.5,-19,3,-30,2.4],[9,1.5,21,3.4,33,2.6],[-2,2.6,-6,5.4]])agH_seam(c,p,I,S.pal.seam,S.pal.hot,.8)}

/* the slam: a burst where the hammer meets the ground (world frame) */
function agH_burst(c,S,q,ix){if(REMAP)return;const M=S.M,inv=1-q,big=M===2?1.2:1;
  const rgb=M===1?'255,50,40':'255,140,40',hot=M===1?'255,170,150':'255,236,170',fl=Math.max(0,1-q*3);
  if(!NOGLOW){glow(c,ix,-8,(34+q*24)*big,rgb,.95*inv);if(fl>0)glow(c,ix,-10,26*big,'255,250,220',.9*fl)}
  c.save();c.strokeStyle=`rgba(${hot},${inv})`;c.lineWidth=4*inv+.6;c.beginPath();c.ellipse(ix,0,(8+q*52)*big,(8+q*52)*.3*big,0,0,TAU);c.stroke();
  c.strokeStyle=`rgba(${rgb},${inv*.8})`;c.lineWidth=2.4*inv+.4;c.beginPath();c.ellipse(ix,0,(4+q*34)*big,(4+q*34)*.3*big,0,0,TAU);c.stroke();c.restore();
  /* dust (grave dirt on the dead), cracks that glow, rocks and sparks thrown up */
  for(let i=0;i<7;i++){const a=-Math.PI*(.06+.88*i/6),v=.6+((i*37)%10)/16;c.fillStyle=M===1?`rgba(70,58,52,${.75*inv})`:`rgba(60,44,40,${.55*inv})`;ell(c,ix+Math.cos(a)*v*q*34*big,-3+Math.sin(a)*v*q*12-q*6,(4+q*9)*big,(3+q*6)*big);c.fill()}
  for(const p of[[1,0,10,-1,18,1,27,0,34,1.5],[-1,0,-9,1.5,-16,0,-24,1.5,-30,.5],[0,1,5,3,9,4.6,14,5.6],[0,1,-4,3.4,-7,5,-12,6]]){const s=Math.min(1,q*4)*big,pp=p.map((v,i)=>i%2?v:ix+v*s);agH_seam(c,pp,inv*1.5,M===1?'255,44,32':S.pal.seam,S.pal.hot,1.1)}
  for(let i=0;i<18;i++){const a=-Math.PI*(.06+.88*((i*7)%18)/17),v=.55+((i*53)%10)/13,x=ix+Math.cos(a)*v*q*50*big,y=-4+Math.sin(a)*v*q*66*big+q*q*50;if(y>1)continue;
    const r=Math.max(0,q-.07),x0=ix+Math.cos(a)*v*r*50*big,y0=-4+Math.sin(a)*v*r*66*big+r*r*50;
    c.strokeStyle=`rgba(${i%3?hot:rgb},${inv})`;c.lineWidth=2*inv+.5;c.beginPath();c.moveTo(x0,y0);c.lineTo(x,y);c.stroke()}
  for(let i=0;i<7;i++){const a=-Math.PI*(.16+.68*i/6),v=.5+((i*29)%10)/18,x=ix+Math.cos(a)*v*q*40*big,y=-5+Math.sin(a)*v*q*48*big+q*q*56;if(y>0)continue;
    c.save();c.translate(x,y);c.rotate(q*8+i);const z=1.2+(i%3)*.4;c.scale(z,z);poly(c,[-2.2,-1.6,1.6,-2.2,2.4,1.4,-1.4,2]);fs(c,M===1?(i%2?BONE2:'#3a302c'):(i%2?'#ff8a2e':'#2a2026'),OUT,1);c.restore()}}

/* the pose at a moment: a slam, a swing, or the stride, with a roar blended over it */
function agH_pose(M,a,k,t,slam,roar){const busy=slam>0||k>0,ws=Math.sin(a);let b=slam>0?agH_keys(slam,agH_SLAM):k>0?agH_keys(k,agH_ATK):agH_REST.slice();
  if(!busy){b[0]+=ws*.08;b[1]+=ws*.06+Math.sin(t*1.9)*.025;b[4]-=ws*.25}
  const rA=agH_ss(roar/.16)*(1-agH_ss((roar-.82)/.18));for(let i=0;i<6;i++)b[i]=lerp(b[i],agH_ROAR[i],rA);
  const o={ph:b[0],ps:b[1],farA:b[4],crouch:b[3],rA,lean0:b[2],bob:(M===1?2.2:2.8)*Math.pow(Math.abs(ws),.7)};
  o.lean=b[2]+ws*(M===1?.04:.028)+(rA>0?Math.sin(t*47)*.012*rA:0)+(M===1?.05:0);
  if(b[5]>0){/* aim the haft so the head meets the ground */const hx=(25+Math.cos(o.ph)*23)*agH_TS,hy=(-53+Math.sin(o.ph)*23+25)*agH_TS,cs=Math.cos(o.lean),sn=Math.sin(o.lean),wy=sn*hx+cs*hy-agH_HIP-o.bob+o.crouch;
    o.ps=lerp(o.ps,Math.asin(clamp((-11-wy)/(40*agH_TS),-1,1))-o.lean,b[5])}
  return o}
/* where the hammer's head is, in the feet frame */
function agH_headW(o){const hx=(25+Math.cos(o.ph)*23+Math.cos(o.ps)*40)*agH_TS,hy=(-53+Math.sin(o.ph)*23+Math.sin(o.ps)*40+25)*agH_TS,cs=Math.cos(o.lean),sn=Math.sin(o.lean);return[cs*hx-sn*hy,sn*hx+cs*hy-agH_HIP-o.bob+o.crouch]}
/* the trail of a fast swing: where the head was a moment ago */
function agH_trail(c,S,M,a,k,t,slam,roar){if(REMAP)return;const sw=slam>.555&&slam<.7?[slam,1]:k>.36&&k<.58?[k,0]:null;if(!sw)return;
  const u=sw[0],al=sw[1]?Math.sin((u-.555)/.145*Math.PI):Math.sin((u-.36)/.22*Math.PI)*.85,pts=[],n=6;
  for(let i=n;i>=0;i--){const v=Math.max(0,u-i*(sw[1]?.016:.012)),o=sw[1]?agH_pose(M,a,0,t,v,roar):agH_pose(M,a,v,t,0,roar);pts.push(agH_headW(o))}
  c.save();if(M!==1&&!NOGLOW)c.globalCompositeOperation='lighter';c.lineCap='round';
  for(let i=1;i<pts.length;i++){const f=i/n,ff=f*f;for(const q of[[22,.09],[11,.14]]){c.strokeStyle=M===1?`rgba(225,215,205,${q[1]*al*ff*1.8})`:`rgba(255,${M===2?140:165},60,${q[1]*al*ff*1.8})`;c.lineWidth=q[0]*(.35+.65*f);
    c.beginPath();c.moveTo(pts[i-1][0],pts[i-1][1]);c.lineTo(pts[i][0],pts[i][1]);c.stroke()}}c.restore()}

/* ---------- the whole figure ---------- */
function agH_warlord(c,a,k,t,e,M){a=+a||0;k=clamp(+k||0,0,1);t=+t||0;const P=e||{},pal=agH_PAL[M];
  const slam=clamp(+P.slamK||0,0,1),roar=clamp(+P.roarK||0,0,1),rage=clamp(+P.rageK||0,0,1);
  const S={M,pal,t,a,rage,slam};
  S.skin=M===0?((typeof P.tint==='string'&&P.tint)||'#6f9d4e'):M===1?ROT:'#55584a';S.skin2=M===0?agH_shade(S.skin,-.34):M===1?ROT2:'#36382e';
  S.skin3=M===0?agH_shade(S.skin,.25):M===1?ROT3:'#7c7d68';S.skinF=M===0?agH_shade(S.skin,-.16):M===1?'#6a765a':'#46483c';
  const o=agH_pose(M,a,k,t,slam,roar),ws=Math.sin(a),wc=Math.cos(a),rA=o.rA,bob=o.bob,lean=o.lean,crouch=o.crouch;
  S.rA=rA;S.ph=o.ph;S.ps=o.ps;S.farA=o.farA;S.br=Math.sin(t*1.9)*.6;S.trail=Math.abs(ws)*.6;
  S.hT=-.5*rA+(slam>0?o.lean0*.4:0)+(M===1?.07+Math.sin(t*1.3)*.04:0)+Math.sin(t*1.9)*.02;
  S.jaw=Math.max(rA,slam>.6&&slam<.86?.5:0,k>.42&&k<.62?.35:0)+.06+.05*Math.sin(t*2.2)+(M===1?.14:0);
  /* how hot the seams burn */
  const imp=slam>=.64?clamp((slam-.64)/.3,0,1):-1;
  S.sI=M===0?.6+.16*Math.sin(t*2.7)+.65*rage+(imp>=0?.5*(1-imp):0):M===1?rage*1.1+(imp>=0?.4*(1-imp):0):.85+.2*Math.sin(t*3.3)+.5*rage;
  c.save();c.lineJoin='round';c.lineCap='round';c.scale(M===2?.9:.93,M===2?.9:.93);const mW=c.getTransform();
  if(M===2)agH_ground(c,S);
  /* the upper body pivots on the hips */
  c.translate(0,-bob+crouch);c.translate(0,-agH_HIP);c.rotate(lean);c.scale(agH_TS,agH_TS);c.translate(0,25);const mT=c.getTransform();
  if(M===2)agH_smoke(c,S);
  agH_cloak(c,S);agH_farArm(c,S);
  /* the legs, a heavy stride (the dead drag the back foot) */
  c.setTransform(mW);const hy=-agH_HIP+1+crouch-bob,drag=M===1?.55:1;
  agH_leg(c,S,-8,hy,-6.5-10*wc*drag,6*Math.max(0,ws)*(M===1?.35:1),true);agH_leg(c,S,7,hy,5.5+10.5*wc,6*Math.max(0,-ws),false);
  c.setTransform(mT);agH_skirt(c,S);agH_torso(c,S);
  agH_pauldron(c,S,-20,-57.5-S.br,.8,true);agH_rageFX(c,S,0);
  c.setTransform(mW);agH_trail(c,S,M,a,k,t,slam,roar);c.setTransform(mT);agH_nearArm(c,S);
  agH_rageFX(c,S,1);agH_pauldron(c,S,25.5,-56.5-S.br,.86,false);
  c.save();c.translate(4,-63-S.br-rA*2);c.rotate(S.hT);c.scale(1.08,1.08);c.translate(-8,59);const mH=c.getTransform();agH_head(c,S);c.restore();
  agH_embers(c,S);
  /* the slam meets the ground */
  if(imp>=0){const hx=S.hcx*agH_TS,hyy=(S.hcy+25)*agH_TS,cs=Math.cos(lean),sn=Math.sin(lean),wx=cs*hx-sn*hyy;c.setTransform(mW);agH_burst(c,S,imp,wx)}
  /* the roar */
  if(rA>.05&&!REMAP){c.setTransform(mH);c.save();c.lineCap='round';for(let i=0;i<3;i++){const ph=(t*2.4+i/3)%1,r=6+ph*24;c.strokeStyle=M===1?`rgba(255,120,110,${(1-ph)*.75*rA})`:M===2?`rgba(255,180,90,${(1-ph)*.8*rA})`:`rgba(255,246,220,${(1-ph)*.8*rA})`;
    c.lineWidth=2.6*(1-ph)+.6;c.beginPath();c.arc(20,-60,r,-.85,.75);c.stroke()}c.restore()}
  c.restore()}

NEW_ART.boss=function(c,a,k,t,e,D){agH_warlord(c,a,k,t,e,D?1:0)};
NEW_ART.gorrath=function(c,a,k,t,e,D){agH_warlord(c,a,k,t,e,D?2:0)};

/* ----- drawn once, stamped many times -----
   A figure is a hundred or more shapes, and seventy on the road cost a frame several times over. So in battle every enemy but a boss is stamped from
   small pictures made on first need: twenty walking frames over two strides (the walk phase also drives the small motions), twelve idle frames over
   two seconds, nine of the strike, thirty-two of a flyer's wingbeat over two seconds. Ability-only poses (a leap, a ward, a throw, a breath, a burrow,
   a troll mending, a Sapper's last fizz) are drawn live, as are bosses, REMAP silhouettes, corpses stamped into the gore (NOGLOW), portraits and the
   Almanac (SPR_ON is only set by renderEnemy). Each kind's box is measured once from a few poses. Pictures are made at the screen's resolution and
   the camera's zoom (1x, or 1.7x zoomed in); each zoom keeps its own set (SPR.all, by resolution), a few sets at most.
   sprWarm makes pictures ahead of need (the benchmark does it under its black screens). */
let SPR_ON=false;const SPR={pics:new Map(),box:new Map(),res:'',all:new Map()};
function sprRes(zb){const res=World.k+'/'+zb;if(SPR.res!==res){SPR.res=res;let p=SPR.all.get(res);if(!p){if(SPR.all.size>=4)SPR.all.clear();SPR.all.set(res,p=new Map())}SPR.pics=p}}
/* one picture: fi is the pose, a letter and a number (k strike 0-8, f wingbeat 0-31, w walk 0-19, i idle 0-11) */
function sprPic(key,D,f,def,zb,fi){const id=key+(D?'d':'l')+fi;let s=SPR.pics.get(id);if(s)return s;
  const n=+fi.slice(1),ty=fi[0],W4=4*Math.PI;let fa=0,fk=0,ft;if(ty==='k'){fk=n/8;ft=.4}else if(ty==='f')ft=n/32*2;else if(ty==='w'){fa=n/20*W4||.001;ft=n/20*2}else ft=n/12*2;
  const b=sprBox(key,D,f,def),R=ES*(def.sc||1)*World.k*zb,cv=document.createElement('canvas');cv.width=Math.max(1,Math.ceil(b.w*R));cv.height=Math.max(1,Math.ceil(b.h*R));const x=cv.getContext('2d'),d0=DEAD;DEAD=D;
  try{x.setTransform(R,0,0,R,-b.x*R,-b.y*R);f(x,fa,fk,ft,{},D)}finally{DEAD=d0}s={cv,b};SPR.pics.set(id,s);return s}
/* every pose of these kinds, as a list of jobs; sprWarm works through it for at most ms milliseconds and says how many are left */
function sprJobs(keys,D,zbs){const out=[];for(const zb of zbs||[1,1.7])for(const key of keys){const def=(D?ZENEMIES:ENEMIES)[key];if(!def||def.boss||!NEW_ART[key])continue;
    const fr=[];for(let q=0;q<=8;q++)fr.push('k'+q);if(def.fly)for(let q=0;q<32;q++)fr.push('f'+q);else{for(let q=0;q<20;q++)fr.push('w'+q);for(let q=0;q<12;q++)fr.push('i'+q)}
    for(const fi of fr)out.push([key,D,zb,fi])}return out.reverse()}
function sprWarm(q,ms){const t0=performance.now(),r0=SPR.res;while(q.length&&performance.now()-t0<ms){const j=q.pop(),def=(j[1]?ZENEMIES:ENEMIES)[j[0]];sprRes(j[2]);sprPic(j[0],j[1],NEW_ART[j[0]],def,j[2],j[3])}
  if(r0){const z=+r0.split('/')[1];sprRes(z)}return q.length}
function sprBox(key,D,f,def){const id=key+(D?'d':'l');let b=SPR.box.get(id);if(b)return b;const cv=document.createElement('canvas');cv.width=cv.height=640;const x=cv.getContext('2d'),O=[320,440],k=2,d0=DEAD;DEAD=D;
  try{for(const p of[[0,0,0],[1.6,0,.3],[3.2,0,.7],[4.7,0,1.1],[0,.5,.4],[0,.3,.2],[0,.75,.9],[8,0,1.5]]){x.setTransform(k,0,0,k,O[0],O[1]);f(x,p[0],p[1],p[2],{},D)}}finally{DEAD=d0}
  const im=x.getImageData(0,0,640,640).data;let x0=640,y0=640,x1=0,y1=0;for(let y=0;y<640;y+=2)for(let xx=0;xx<640;xx+=2)if(im[(y*640+xx)*4+3]>6){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(y<y0)y0=y;if(y>y1)y1=y}
  b=x1<x0?{x:-40,y:-80,w:80,h:100}:{x:(x0-O[0])/k-8,y:(y0-O[1])/k-10,w:(x1-x0)/k+16,h:(y1-y0)/k+18};SPR.box.set(id,b);return b}
/* whether sprArt draws this one live (a boss, or a pose only an ability gives): render stamps those as pictures below Ultra (stamp in 04-game.js) */
function sprLive(e){const d=e.def;return!!d&&(!!d.boss||e.leapK>0||e.regen>.02||e.castK>0||e.throwK>0||e.loaded===false||e.breathK>0||e.dig>0||(e.type==='sapper'&&e.state==='engage')||e.toadT>0)}
function sprArt(key,D,f){return(c,a,kk,t,e)=>{const P=e||{},def=(D?ZENEMIES:ENEMIES)[key];
  if(!SPR_ON||REMAP||NOGLOW||!def||def.boss||P.leapK>0||P.regen>.02||P.castK>0||P.throwK>0||P.loaded===false||P.breathK>0||P.dig>0||(key==='sapper'&&P.state==='engage'))return f(c,a,kk,t,P,D);
  const zb=CAM.z<1.4?1:1.7;sprRes(zb);const W4=4*Math.PI,m2=x=>((x%2)+2)%2;
  const fi=kk>0?'k'+Math.min(8,Math.round(kk*8)):def.fly?'f'+Math.floor(m2(t)/2*32):a?'w'+Math.floor((((a%W4)+W4)%W4)/W4*20):'i'+Math.floor(m2(t)/2*12);
  const s=sprPic(key,D,f,def,zb,fi);c.drawImage(s.cv,s.b.x,s.b.y,s.b.w,s.b.h)}}
/* wire them in: the living world draws D=false, the hollowed world D=true */
for(const k in NEW_ART){const f=NEW_ART[k];ENEMY_ART[k]=sprArt(k,false,f);ZOMBIE_ART[k]=sprArt(k,true,f)}
