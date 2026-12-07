/* ================= the Rangers' lodge and its rangers =================
   the Muster yard's second final form (the Wraith lodge in the hollowed world): rangers march to the flag, each holds one enemy, all shoot at anything near (flyers too).
   TOWER_ART.muster / DTOWER_ART.muster are wrapped for l>=3 && st.br==='b' only.
   The lodge: origin = centre of the foot, y up is negative, light from the upper left. st.fire (1 -> 0 as a man is mustered) opens the door and gate.
   Still parts go through tw_still (0469-towerart.js) as 'rl_*' runs; smoke, banner, lantern, watcher, door and gate are drawn live.
   The men: TROOP_ART.ranger / DTROOP_ART.ranger (c,a,k,t,s): origin = between the feet, facing right, ~44 from the feet to the hood's top.
   s = {aim, draw, shot, volley} in battle, or undefined (Almanac, death picture: a calm draw-and-loose loop from t).
   draw 0 = bow upright in the far hand, by .5 raised to s.aim, then the string comes to the cheek; shot > 0 keeps the bow up; k (melee) is a small recoil.
   At full draw the arrow lies along s.aim through RSHO (bow shoulder, the pivot), tip at RSHO + rotate(aim)*(RBOW - RSHO). Helpers are prefixed rl_ */
const RSHO=[2,-32],RBOW=[20.5,-32];

function rl_k(col){return REMAP&&typeof col==='string'?REMAP(col):col}
function rl_F(c,col){c.fillStyle=rl_k(col);c.fill()}
function rl_S(c,col,w){c.strokeStyle=rl_k(col);c.lineWidth=w;c.stroke()}
/* straight segments [x0,y0,x1,y1, ...] as one path */
function rl_segs(c,L){c.beginPath();for(let i=0;i<L.length;i+=4){c.moveTo(L[i],L[i+1]);c.lineTo(L[i+2],L[i+3])}}
function rl_lines(c,L,col,w){rl_segs(c,L);rl_S(c,col,w)}
/* timber in one go: outline, wood, and a lit edge on the upper-left side */
function rl_beams(c,L,w,col,hi){rl_segs(c,L);rl_S(c,OUT,w+2.4);rl_S(c,col,w);
  if(hi){c.beginPath();for(let i=0;i<L.length;i+=4){const dx=L[i+2]-L[i],dy=L[i+3]-L[i+1],d=Math.hypot(dx,dy)||1;let ox=dy/d*w*.28,oy=-dx/d*w*.28;if(ox+oy>0){ox=-ox;oy=-oy}
    c.moveTo(L[i]+dx*.08+ox,L[i+1]+dy*.08+oy);c.lineTo(L[i+2]-dx*.08+ox,L[i+3]-dy*.08+oy)}rl_S(c,hi,Math.max(.7,w*.3))}}
function rl_pts(c,p){c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath()}
function rl_polys(c,L,fill,stroke,lw){c.beginPath();for(const p of L)rl_pts(c,p);if(fill)rl_F(c,fill);if(stroke){c.lineJoin='round';rl_S(c,stroke,lw||1.4)}}
function rl_ells(c,L,fill,stroke,lw){c.beginPath();for(const e of L){c.moveTo(e[0]+e[2],e[1]);c.ellipse(e[0],e[1],e[2],e[3]||e[2],e[4]||0,0,TAU)}if(fill)rl_F(c,fill);if(stroke)rl_S(c,stroke,lw||1.2)}
const rl_e=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
/* a two-bone limb from (sx,sy) to (hx,hy), bones a and b: the joint, bent toward the side of (bx,by) */
function rl_ik(sx,sy,hx,hy,a,b,bx,by){let dx=hx-sx,dy=hy-sy,d=Math.hypot(dx,dy);if(d<1e-3){dx=bx;dy=by;d=Math.hypot(bx,by)||1}
  const ux=dx/d,uy=dy/d,dd=Math.min(d,a+b-.02),x=(a*a-b*b+dd*dd)/(2*dd),h=Math.sqrt(Math.max(0,a*a-x*x));let px=-uy,py=ux;if(px*bx+py*by<0){px=-px;py=-py}
  return[sx+ux*x+px*h,sy+uy*x+py*h]}

/* ---------- the palettes of the men ---------- */
const RL_ML={D:false,cloak:'#2f6b35',cloakD:'#1d4824',cloakL:'#4c9246',lining:'#9fcf62',hood:'#2f6b35',
  jerk:'#7d5434',jerkD:'#5a3920',jerkL:'#a8764a',sleeve:'#55633a',sleeveD:'#3c4828',trous:'#4a3f31',boot:'#5b3b21',bootL:'#8f6038',
  skin:'#ecb98f',skinD:'#bf8460',beard:'#5e3d20',belt:'#3d2918',buckle:'#e2b84d',glove:'#7a4a24',bracer:'#6b4526',
  quiv:'#8c5a2e',quivD:'#5e3a1c',quivL:'#b88250',fl1:'#f3ecd9',fl2:'#c8443a',fl3:'#e2b84d',
  bow:'#6e3f1b',bowL:'#c08a4e',grip:'#3d2918',wrap:'#d8b878',nock:'#efe2c0',string:'#f6f1e2',shaft:'#c99a5c',head:'#d3dae5',brooch:'#e2b84d'};
const RL_MD={D:true,cloak:'#3f4537',cloakD:'#262a22',cloakL:'#5d6650',lining:'#7d8a6a',hood:'#3f4537',
  jerk:RAG,jerkD:RAG2,jerkL:'#66584f',sleeve:RAG2,sleeveD:'#1c181e',trous:'#2e2a30',boot:'#2a2228',bootL:'#4a4048',
  skin:BONE,skinD:BONE2,beard:'#1b0b0e',belt:'#2a1f1c',buckle:BONE2,glove:BONE,bracer:'#3a2a1c',
  quiv:'#3e322c',quivD:'#261e1c',quivL:'#5e4e44',fl1:'#7a0e12',fl2:'#1c1820',fl3:BONE2,
  bow:'#1f1a20',bowL:'#6a6070',grip:BONE2,wrap:'#9c0f14',nock:BONE,string:'#ff5446',shaft:'#2e2428',head:BONE,brooch:BONE2};

function rl_string(c,BF,tx,BL,nx,nv,P,D){const T0=BF(tx,-BL),T1=BF(tx,BL),N=BF(nx,nv);c.beginPath();c.moveTo(T0[0],T0[1]);c.lineTo(N[0],N[1]);c.lineTo(T1[0],T1[1]);
  if(D)rl_S(c,'rgba(255,60,40,.35)',2.2);rl_S(c,P.string,D?.9:.85)}
/* a line from p to q added to the path */
function rl_ml(c,x0,y0,x1,y1){c.moveTo(x0,y0);c.lineTo(x1,y1)}
/* ---------- the ranger (wraith archer when D): origin = between the feet, facing right ----------
   o (the lodge's watcher only): look -1..1 turns the head (1 = the way he faces); part 'body' or 'head' draws one half (the body still, the head live);
   lite leaves out what the lookout's rail hides (legs, skirt, pouch) */
function rl_man(c,a,k,t,s,D,o){const P=D?RL_MD:RL_ML;o=o||{};const BODY=o.part!=='head',HEAD=o.part!=='body',lite=!!o.lite;
  /* the shot */
  let aim,draw,shot,volley;
  if(s){aim=+s.aim||0;draw=clamp(+s.draw||0,0,1);shot=clamp(+s.shot||0,0,1);volley=!!s.volley}
  else{const T=2.9,u=(((t%T)+T)%T)/T;aim=-.3+.14*Math.sin(t*.41);volley=false;
    if(u<.4){draw=rl_e(u/.4);shot=0}else if(u<.55){draw=1;shot=0}else if(u<.75){draw=0;shot=1-(u-.55)/.2}else{draw=0;shot=0}}
  aim=clamp(aim,-1.35,.75);
  const walk=a!==0,sw=Math.sin(a),cw=Math.cos(a),rd=rl_e(draw/.5),up=shot>0?Math.max(rd,rl_e(shot*2.6)):rd,pull=shot>0?0:clamp((draw-.2)/.8,0,1),nocked=shot<=0&&draw>.04;
  const tt=o.part?0:t,rec=(shot>0?Math.sin(shot*Math.PI)*.9:0)+swing(k)*1.1,bob=walk?Math.abs(sw)*1.2-.3:Math.sin(tt*2.2)*.25;
  c.save();c.translate(-rec,0);c.lineCap='round';c.lineJoin='round';
  /* the bow's frame: grip G, along the arrow (ca,sa); at rest the bow stands upright in the far hand, its top leaning back */
  const al=lerp(-.2,aim,up),ca=Math.cos(al),sa=Math.sin(al);
  const GRx=11.6+(walk?sw*1.2:0),GRy=-24.6+bob,GFx=RSHO[0]+13*Math.cos(aim),GFy=RSHO[1]+13*Math.sin(aim);
  const Gx=lerp(GRx,GFx,up),Gy=lerp(GRy,GFy,up),BF=(u,v)=>[Gx+u*ca-v*sa,Gy+u*sa+v*ca];
  const BL=25,tx=-(3.2+5.8*pull),cx=1.4-1.2*pull,nv=shot>0?Math.sin(shot*58)*shot*2.4:0,nx=-lerp(3.6,15.5,pull);
  const hip=-15+bob,sho=-31.6+bob*.9,SN=[-1.6,sho+.9],SF=[RSHO[0],RSHO[1]+bob*.9*(1-up)];
  /* the draw hand: at the hip (swinging when he walks), on the string, or flung back past the ear after the loose */
  const HR=[-2.6-(walk?sw*3.2:0),-17.6+bob];let H=HR;
  if(nocked){const n=BF(nx,0),u=rl_e(draw/.12);H=[lerp(HR[0],n[0]-.6*ca,u),lerp(HR[1],n[1]-.6*sa,u)]}
  else if(shot>0){const n=BF(-15.5-5.5*rl_e(1-shot+.4),-1.6);H=[lerp(HR[0],n[0],up),lerp(HR[1],n[1],up)]}
  const fl=walk?cw*1.6:Math.sin(tt*1.7)*.5;
  if(BODY){
  /* ===== the cloak behind: it falls from the shoulders to the calves and swings as he walks; its lining at the hem, the folds ===== */
  const hx0=-12.2-fl*1.4,hy0=-5.2+bob*.5;
  c.beginPath();c.moveTo(-1.5,sho-1.4);c.quadraticCurveTo(-9.5-fl*.3,sho+5,-10.6-fl,hip+4);c.lineTo(hx0,hy0);
  if(D){for(let i=1;i<=6;i++){const u=i/6;c.lineTo(lerp(hx0,-1,u),hy0+(i%2?3.4:-.4)+u*.6)}}else c.quadraticCurveTo(-7,-3.2+bob*.5,-1.5,-6+bob);
  c.lineTo(1.5,hip);c.lineTo(3,sho);c.closePath();fs(c,P.cloak,OUT,1.5);
  if(!D){c.beginPath();c.moveTo(hx0,hy0);c.quadraticCurveTo(-7,-3.2+bob*.5,-1.5,-6+bob);c.quadraticCurveTo(-6.5,-5.4+bob*.5,-11.2-fl*1.3,-6.8+bob*.5);c.closePath();rl_F(c,P.lining)}
  if(!lite)rl_lines(c,[-4.5,sho+2,-8.4-fl*.8,-7+bob,-2.6,sho+5,-5-fl*.5,-6.4+bob,-7.4,sho+6,-10.8-fl*1.1,-8+bob],P.cloakD,1.1);
  if(D)rl_ells(c,[[-6.6-fl*.6,hip+1,1.2,1.7],[-9-fl,hip+6.4,.9,1.3]],'#141016');
  /* ===== the quiver on his back: leather, a dark band at the mouth, feathers over the shoulder ===== */
  {const qb=[-9.4-fl*.25,hip-2.4],qt=[-5.6,sho-3.6],qx=qt[0]-qb[0],qy=qt[1]-qb[1],ql=Math.hypot(qx,qy),ux=qx/ql,uy=qy/ql;
    c.beginPath();rl_ml(c,qb[0],qb[1],qt[0],qt[1]);rl_S(c,OUT,7.6);rl_S(c,P.quiv,5.4);
    c.beginPath();rl_ml(c,qb[0]-1.2,qb[1]-.6,qt[0]-1.4,qt[1]+.6);rl_ml(c,qt[0]+2.7*uy,qt[1]-2.7*ux,qt[0]-2.7*uy,qt[1]+2.7*ux);rl_S(c,P.quivD,1.5);
    const F=[];for(let i=0;i<4;i++){const o2=(i-1.5)*1.5,bx=qt[0]+uy*o2,by=qt[1]-ux*o2,L=4.4+(i%2)*1.2;F.push([bx+ux,by+uy,bx+ux*L+(i-1.5)*.5,by+uy*L])}
    c.beginPath();for(const f of F)rl_ml(c,f[0],f[1],f[2],f[3]);rl_S(c,OUT,2.8);
    for(const j of(lite?[0]:[0,1])){c.beginPath();for(let i=j;i<4;i+=2){const f=F[i];rl_ml(c,f[0]+ux*.8,f[1]+uy*.8,f[2],f[3])}rl_S(c,j?P.fl2:P.fl1,1.7)}}
  /* ===== the legs and boots (both at once) ===== */
  if(!lite){const L=[],B=[];for(const g of[[-2.2,Math.PI],[2,0]]){const x0=g[0],ph=g[1],st=walk?Math.sin(a+ph)*5.2:0,lift=walk?Math.max(0,Math.cos(a+ph))*2.2:0,fx=x0+st,fy=-lift,hx=x0*.4,kn=rl_ik(hx,hip,fx,fy-2.2,7.6,6.8,1,0);L.push([hx,hip,kn[0],kn[1],fx,fy-2.2]);B.push([fx,fy])}
    c.beginPath();for(const l of L){c.moveTo(l[0],l[1]);c.lineTo(l[2],l[3]);c.lineTo(l[4],l[5])}rl_S(c,OUT,6.4);rl_S(c,P.trous,4);
    if(D){c.beginPath();for(const l of L)rl_ml(c,l[2]+.3,l[3]+.6,l[4],l[5]-.4);rl_S(c,BONE2,1.4)}
    c.beginPath();for(const b of B){const fx=b[0],fy=b[1];c.moveTo(fx-2.4,fy-6.2);c.lineTo(fx+1.8,fy-6.4);c.lineTo(fx+1.9,fy-2.6);c.quadraticCurveTo(fx+5.4,fy-2.4,fx+5.4,fy-.4);c.lineTo(fx-2.6,fy);c.closePath()}fs(c,P.boot,OUT,1.2);
    c.beginPath();for(const b of B){rl_ml(c,b[0]-2.6,b[1]-5.8,b[0]+2.2,b[1]-6);if(D)rl_ml(c,b[0]+2,b[1]-1.2,b[0]+4.6,b[1]-1)}rl_S(c,D?BONE2:P.bootL,1.3)}
  /* ===== the bow arm (the far arm) with its leather bracer ===== */
  const EF=rl_ik(SF[0],SF[1],Gx-.4*ca,Gy-.4*sa,6.7,6.5,-.3,1);
  c.beginPath();c.moveTo(SF[0],SF[1]);c.lineTo(EF[0],EF[1]);c.lineTo(Gx-1.2*ca,Gy-1.2*sa);rl_S(c,OUT,D?3.8:5.2);rl_S(c,D?BONE2:P.sleeveD,D?1.8:3.2);
  if(lite){}else if(!D){c.beginPath();rl_ml(c,lerp(EF[0],Gx,.25),lerp(EF[1],Gy,.25),lerp(EF[0],Gx,.8),lerp(EF[1],Gy,.8));rl_S(c,OUT,5);rl_S(c,P.bracer,3.4)}
  else{c.beginPath();rl_ml(c,lerp(SF[0],EF[0],.3),lerp(SF[1],EF[1],.3)-.4,lerp(SF[0],EF[0],.4)-.6,lerp(SF[1],EF[1],.4)+3.4);rl_S(c,RAG,1.6)}
  /* ===== the bow: a great longbow, taller than he is, a leather grip, horn nocks ===== */
  {const T0=BF(tx,-BL),C0=BF(cx,-BL*.52),M0=BF(0,-3.6),M1=BF(0,3.6),C1=BF(cx,BL*.52),T1=BF(tx,BL);
    c.beginPath();c.moveTo(T0[0],T0[1]);c.quadraticCurveTo(C0[0],C0[1],M0[0],M0[1]);c.lineTo(M1[0],M1[1]);c.quadraticCurveTo(C1[0],C1[1],T1[0],T1[1]);rl_S(c,OUT,4.6);rl_S(c,P.bow,2.6);
    c.beginPath();const h0=BF(tx+.9,-BL+2.5),hc=BF(cx+.5,-BL*.52),hm=BF(.6,-4),h1=BF(.6,4),hc1=BF(cx+.5,BL*.52),h2=BF(tx+.9,BL-2.5);c.moveTo(h0[0],h0[1]);c.quadraticCurveTo(hc[0],hc[1],hm[0],hm[1]);c.moveTo(h1[0],h1[1]);c.quadraticCurveTo(hc1[0],hc1[1],h2[0],h2[1]);if(!lite)rl_S(c,P.bowL,.8);
    const g0=BF(-.1,-3.6),g1=BF(-.1,3.6);c.beginPath();rl_ml(c,g0[0],g0[1],g1[0],g1[1]);rl_S(c,P.grip,4.2);
    if(!lite){c.beginPath();for(const v of[-2.2,-.7,.8,2.3]){const p0=BF(-1.8,v-.6),p1=BF(1.6,v+.6);rl_ml(c,p0[0],p0[1],p1[0],p1[1])}
    const n0=BF(tx-.2,-BL),n0b=BF(tx+.5,-BL+2.4),n1=BF(tx-.2,BL),n1b=BF(tx+.5,BL-2.4);rl_ml(c,n0[0],n0[1],n0b[0],n0b[1]);rl_ml(c,n1[0],n1[1],n1b[0],n1b[1]);rl_S(c,P.nock,1.6)}}
  if(up<.5)rl_string(c,BF,tx,BL,nx,nv,P,D);
  /* ===== the body: the leather jerkin, its shade, seams (ribs through the rags in the dark), the quiver strap, the belt, a pouch and a knife ===== */
  c.beginPath();c.moveTo(-6.4,sho+.6);c.quadraticCurveTo(-8,(sho+hip)/2,-6.6,hip+1.2);c.lineTo(6.2,hip+1.2);c.quadraticCurveTo(8,(sho+hip)/2+1,6.4,sho+.8);c.quadraticCurveTo(0,sho-1.4,-6.4,sho+.6);c.closePath();fs(c,P.jerk,OUT,1.5);
  if(!lite){c.beginPath();c.moveTo(1.6,sho);c.quadraticCurveTo(6.4,sho+.4,6.4,sho+.8);c.quadraticCurveTo(8,(sho+hip)/2+1,6.2,hip+1.2);c.lineTo(2,hip+1.2);c.closePath();rl_F(c,'rgba(40,20,10,.22)')}
  if(D){rl_lines(c,[-4.6,sho+4.6,2.8,sho+3.6,-4.8,sho+7.2,3.2,sho+6.4,-4.6,sho+9.8,2.6,sho+9.2],BONE2,1.3);
    c.beginPath();c.moveTo(-6.6,hip+1.2);for(let i=1;i<=6;i++)c.lineTo(-6.6+i*2.13,hip+1.2+(i%2?2.6:0));rl_S(c,OUT,1.1)}
  else if(!lite)rl_lines(c,[-4.8,sho+3,-5.2,hip-2,2.6,sho+2.4,3.4,hip-2,4.6,sho+4,5.8,sho+5,4.6,sho+6.6,5.8,sho+7.6],P.jerkD,.9);
  if(!lite){c.beginPath();rl_ml(c,-1.4,sho+.6,6,hip-1.6);rl_S(c,OUT,3.2);rl_S(c,P.quivD,1.7)}
  rr(c,-7,hip-2.6,14,3.2,1);fs(c,P.belt,OUT,1.1);if(!lite){rr(c,2.2,hip-2.7,3,3.4,.6);rl_F(c,P.buckle)}
  if(!lite){c.beginPath();c.moveTo(-6.6,hip+1);c.lineTo(6.2,hip+1);c.lineTo(6.8,hip+4.2);c.quadraticCurveTo(0,hip+5.4,-6.8,hip+4.6);c.closePath();fs(c,D?RAG2:P.jerkD,OUT,1.1);
    c.beginPath();c.moveTo(-6.4+4.2,hip+.2);c.lineTo(-6.4+4.2,hip+3.8);c.quadraticCurveTo(-4.3,hip+4.8,-6.4,hip+3.8);c.lineTo(-6.4,hip+.2);c.closePath();if(!D){c.moveTo(-1,hip+.4);c.lineTo(.4,hip+5.4);c.lineTo(1.6,hip+.4);c.closePath()}fs(c,D?RAG:'#5e3a20',OUT,.9)}
  }
  /* ===== the mantle and the hood over it, the face in its shadow ===== */
  if(HEAD){const hr=up*aim*.34,hx0=2.4,hy0=sho-5.6;
  c.save();c.translate(hx0,hy0);c.rotate(hr);const lk=o.look==null?1:o.look,fx=lk>=0?1:-1,fw=.38+.62*Math.abs(lk);
  c.beginPath();c.moveTo(-8.6,6.4);c.quadraticCurveTo(-10,10.4,-9.4,13.4);if(D){for(let i=1;i<=6;i++)c.lineTo(-9.4+i*3,13.4+(i%2?2.4:0)-i*.16)}else c.quadraticCurveTo(-1,15.8,8.6,12.4);c.quadraticCurveTo(9.4,8.4,5.6,5.2);c.quadraticCurveTo(-1,4,-8.6,6.4);c.closePath();fs(c,P.cloak,OUT,1.4);
  const lt=!!o.lite||(o.part==='head'&&o.look!=null);if(!lt){ell(c,5,7.4,1.4,1.4);rl_F(c,P.brooch)}
  c.save();c.scale(fx*fw,1);
  if(D){/* a skull: the socket with its red coal, the nose hole, the teeth */
    c.beginPath();c.moveTo(-1.6,-4.6);c.quadraticCurveTo(5.8,-6.2,6.4,-.8);c.lineTo(6.6,1.4);c.lineTo(5.4,1.8);c.lineTo(5.8,4.2);c.quadraticCurveTo(3,5.6,.4,4.6);c.quadraticCurveTo(-2.4,1,-1.6,-4.6);c.closePath();fs(c,P.skin,OUT,1.2);
    c.beginPath();c.moveTo(-1,2.4);c.quadraticCurveTo(2.6,5.8,6.2,3.6);c.lineTo(5.6,1.8);c.quadraticCurveTo(2,3,-1,2.4);c.closePath();rl_F(c,'rgba(60,50,40,.35)');
    c.beginPath();for(const q of[[2.4,3.2,2.6,4.6],[3.8,3,4,4.6],[5,2.6,5.2,4.2]])rl_ml(c,q[0],q[1],q[2],q[3]);rl_S(c,OUT,.7);
    c.beginPath();c.ellipse(3.6,-1.4,1.7,1.9,0,0,TAU);c.moveTo(5.9,.6);c.lineTo(6.6,2.2);c.lineTo(5.4,2.2);c.closePath();rl_F(c,'#1b0b0e');c.restore();zeye(c,3.7*fx*fw,-1.4,1)}
  else{c.beginPath();c.moveTo(-1.4,-4.4);c.quadraticCurveTo(5.4,-6,6.1,-1.6);c.lineTo(8.2,.9);c.lineTo(6.3,1.6);c.quadraticCurveTo(6.8,4.4,4.4,5.4);c.quadraticCurveTo(.4,5.6,-1,3);c.closePath();fs(c,P.skin,OUT,1.2);
    /* the hood's shadow over the brow and eye, the beard along the jaw, the eye with a glint, the brow and the mouth */
    c.beginPath();c.moveTo(-1.4,-4.4);c.quadraticCurveTo(5.4,-6,6.1,-1.6);c.lineTo(6.6,-.9);c.quadraticCurveTo(3.4,-.6,-1.2,.8);c.closePath();rl_F(c,'rgba(70,30,20,.4)');
    c.beginPath();c.moveTo(-.6,2);c.quadraticCurveTo(1.6,5.6,4.6,5.6);c.quadraticCurveTo(7,4.6,6.6,2.8);c.lineTo(5.4,3);c.quadraticCurveTo(3.2,4,1.6,1.6);c.closePath();c.moveTo(4.95,-1.6);c.ellipse(4,-1.6,.95,1.15,0,0,TAU);rl_F(c,P.beard);
    if(!lt){c.beginPath();c.ellipse(4.3,-1.95,.38,.38,0,0,TAU);rl_F(c,'#fff6e6');c.beginPath();rl_ml(c,2.6,-3.2,5.4,-3.4);rl_ml(c,4.6,2.6,6,2.4);rl_S(c,'#3d2412',.9)}c.restore()}
  /* the hood: deep, its point falling back, its lining at the opening; the folds of hood and mantle */
  c.save();c.scale(fx*fw,1);
  c.beginPath();c.moveTo(6.6,-3.6);c.quadraticCurveTo(5.2,-8.4,-.6,-8.6);c.quadraticCurveTo(-5.6,-8.6,-7.2,-3.6);c.quadraticCurveTo(-9.4,-1.4,-11.6,2.8);if(D){c.lineTo(-10.6,4.8);c.lineTo(-9.6,2.4);c.lineTo(-8.4,4)}else c.quadraticCurveTo(-8.4,1.4,-7.2,2.6);c.quadraticCurveTo(-6.4,5.6,-4.4,6.8);
  c.lineTo(-.4,6.8);c.quadraticCurveTo(-2.6,2.6,-1.4,-1.6);c.quadraticCurveTo(-.2,-4.8,4,-4.4);c.quadraticCurveTo(5.6,-4.2,6.6,-3.6);c.closePath();fs(c,P.hood,OUT,1.4);
  c.beginPath();c.moveTo(-.4,6.4);c.quadraticCurveTo(-2.4,2.6,-1.2,-1.4);c.quadraticCurveTo(-.1,-4.4,4,-4.1);c.quadraticCurveTo(5.4,-3.9,6.3,-3.4);rl_S(c,P.lining,1.1);
  c.restore();
  if(!lt){c.beginPath();for(const q of[[-5.6,7.4,-6.4,13.2],[-1.6,7,-1.8,14.2],[3.4,7,4.6,13.4]])rl_ml(c,q[0],q[1],q[2],q[3]);c.save();c.scale(fx*fw,1);rl_ml(c,-5.4,1.2,-3.6,5.4);c.restore();rl_S(c,P.cloakD,.9);
  c.beginPath();rl_ml(c,-8.2,7,-8.8,12.4);c.save();c.scale(fx*fw,1);rl_ml(c,-3.4,-6.8,-6.4,-1.4);rl_ml(c,1.6,-7.6,-3.4,-5.6);c.restore();rl_S(c,P.cloakL,.9)}
  c.restore()}
  if(BODY){
  /* ===== the string and the arrow (gold at the head for the volley; red and green in the dark) ===== */
  if(up>=.5)rl_string(c,BF,tx,BL,nx,nv,P,D);
  if(nocked){const A0=BF(nx,0),A1=BF(nx+18.5,0);c.beginPath();rl_ml(c,A0[0],A0[1],A1[0],A1[1]);rl_S(c,OUT,2.7);rl_S(c,P.shaft,1.3);
    c.beginPath();for(const sg of[-1,1]){const f0=BF(nx+.6,0),f1=BF(nx+2.4,sg*2.3),f2=BF(nx+6.2,sg*2.3),f3=BF(nx+5.4,0);c.moveTo(f0[0],f0[1]);c.lineTo(f1[0],f1[1]);c.lineTo(f2[0],f2[1]);c.lineTo(f3[0],f3[1]);c.closePath()}rl_F(c,P.fl2);
    const h0=BF(nx+16.6,-2),h1=BF(nx+21,0),h2=BF(nx+16.6,2);poly(c,[h0[0],h0[1],h1[0],h1[1],h2[0],h2[1]]);
    if(volley){fs(c,D?'#d8ffc8':'#ffe48a',OUT,.8);const g=.75+.25*Math.sin(t*14);if(D){glow(c,h1[0],h1[1],9,'255,50,30',.85*g);glow(c,h1[0],h1[1],4.5,'120,255,120',.9*g)}else{glow(c,h1[0],h1[1],9,'255,205,90',.9*g);glow(c,h1[0],h1[1],3.6,'255,255,220',.8*g)}}
    else fs(c,P.head,OUT,.8)}
  /* ===== the bow hand on the grip ===== */
  ell(c,Gx-.3*ca,Gy-.3*sa,D?1.9:2.3,D?1.9:2.3);fs(c,P.skin,OUT,1);
  /* ===== the near arm: the draw arm, its elbow out behind; a leather tab on the fingers (bone fingers in the dark) ===== */
  {const bd=up>.3?[-ca,-sa+.15]:[-1,.35],EN=rl_ik(SN[0],SN[1],H[0],H[1],8,7.6,bd[0],bd[1]);
    c.beginPath();c.moveTo(SN[0],SN[1]);c.lineTo(EN[0],EN[1]);c.lineTo(H[0],H[1]);rl_S(c,OUT,D?4:5.8);rl_S(c,D?BONE2:P.sleeve,D?2:3.8);
    if(D){c.beginPath();c.moveTo(SN[0]-.4,SN[1]+.6);c.lineTo(lerp(SN[0],EN[0],.6),lerp(SN[1],EN[1],.6)+.8);c.lineTo(lerp(SN[0],EN[0],.5)-.6,lerp(SN[1],EN[1],.5)+4.4);c.closePath();fs(c,RAG,OUT,.8)}
    else if(!lite){c.beginPath();rl_ml(c,lerp(SN[0],EN[0],.15),lerp(SN[1],EN[1],.15)-.9,lerp(SN[0],EN[0],.8),lerp(SN[1],EN[1],.8)-.9);rl_S(c,'rgba(255,255,255,.16)',1)}
    ell(c,H[0],H[1],D?1.8:2.2,D?1.8:2.2);fs(c,P.glove,OUT,1);if(D)rl_lines(c,[H[0]+.6,H[1]-1.2,H[0]+2.2,H[1]-1.8,H[0]+.8,H[1]+.2,H[0]+2.4,H[1]-.2],BONE2,.8)}
  }
  c.restore()}

TROOP_ART.ranger=function(c,a,k,t,s){rl_man(c,a||0,k||0,t||0,s,false)};
DTROOP_ART.ranger=function(c,a,k,t,s){rl_man(c,a||0,k||0,t||0,s,true)};

/* ================= the lodge ================= */
const RL_LL={D:false,log:'#9b6a3e',logD:'#6e4626',logL:'#cf9a62',end:'#dfb67e',ring:'#a8783f',gap:'rgba(55,28,10,.55)',side:'#7a5030',sideL:'rgba(255,220,170,.18)',
  board:'#b8834c',batten:'#86592f',roof:'#76604c',roofD:'#4e3e32',roofL:'#a88c6e',moss:'#77953e',mossL:'#9cbc52',ridge:'#5b3622',verge:'#a8703c',vergeL:'#d8a46a',
  st:'#968a7c',stD:'#6e645a',stL:'#b8ac9a',mort:'rgba(50,40,40,.4)',door:'#6b4526',doorD:'#4a2e18',iron:'#4d566b',ironL:'#9aa3b2',inside:'#2b1a14',light:'255,200,110',
  ant:'#efe2c0',antD:'#c6b28a',plaque:'#6b4526',ground:'rgba(150,118,62,.42)',grass:'#5f9a34',grassL:'#8cc250',post:'#946238',postD:'#6b4426',rail:'#a8743f',
  ban:'#2f7a3a',banD:'#1f5629',banL:'#4f9e4c',mark:'#f3ecd9',straw:'#e2c272',strawD:'#b8943e',strawL:'#f6e2a2',ringW:'#f3ecd9',ringR:'#c8443a',ringG:'#e2b84d',
  shaft:'#c99a5c',fl:'#f3ecd9',fl2:'#c8443a',smoke:'215,212,208',win:'#ffd27a'};
const RL_LD={D:true,log:'#4a4044',logD:'#2c2529',logL:'#6e6266',end:'#7a6e62',ring:'#3a3034',gap:'rgba(0,0,0,.6)',side:'#352d31',sideL:'rgba(200,190,170,.08)',
  board:'#463a3c',batten:BONE2,roof:'#3a3438',roofD:'#211c20',roofL:'#5a5257',moss:ROT2,mossL:ROT,ridge:'#1a1619',verge:'#4a3e3a',vergeL:'#6e6058',
  st:'#4b4450',stD:'#38323d',stL:'#6d6672',mort:'rgba(0,0,0,.45)',door:'#241a1e',doorD:'#140e12',iron:'#2a2228',ironL:'#6a6070',inside:'#0e0608',light:'120,255,120',
  ant:BONE,antD:BONE2,plaque:'#2a2228',ground:'rgba(110,8,14,.4)',grass:'#3a3036',grassL:'#4a4046',post:'#5e4e4a',postD:'#3c3230',rail:'#6c5a52',
  ban:'#3c3f33',banD:'#24261f',banL:'#5a5e4c',mark:BONE,straw:'#5a4a3e',strawD:'#3a2e28',strawL:'#7a6a5a',ringW:BONE2,ringR:'#7a0e12',ringG:BONE,
  shaft:'#2e2428',fl:'#7a0e12',fl2:'#1c1820',smoke:'70,90,70',win:'#b8ff9a'};
/* the lodge's frame: the front gable from xl to xr (apex xa,ya), eaves ye, the side wall going back by (vx,vy) */
const RL_G={xl:-19,xr:13,xa:-3,ye:-24,ya:-62,vx:16,vy:-7};

/* the yard: trodden earth, grass at the edge, fallen leaves (blood and bones in the dark) */
function rl_ground(c,K){ell(c,0,-1,39,12.5);rl_F(c,K.ground);
  if(K.D){rl_lines(c,[-36,4,-30,2.6,24,8,29,6.4,-6,9,-1,8.6],OUT,3.4);rl_lines(c,[-36,4,-30,2.6,24,8,29,6.4,-6,9,-1,8.6],BONE2,1.8)}
  else{c.beginPath();for(const g of[[-37,3],[-21,8],[14,9],[37,2],[-31,-8],[33,-6]]){const x=g[0],y=g[1];c.moveTo(x-4,y);c.lineTo(x-2.6,y-5);c.lineTo(x-1,y-1);c.lineTo(x+.4,y-7);c.lineTo(x+1.6,y-1);c.lineTo(x+3.4,y-4.6);c.lineTo(x+4.2,y);c.closePath()}rl_F(c,K.grass);
    rl_lines(c,[-20.6,7,-21.6,3.6,14.6,8,15.4,4.2,36.6,1,37.6,-2.6],K.grassL,1);
    rl_ells(c,[[-12,9,1.6,.9,.4],[3,10,1.4,.8,-.5],[20,10.4,1.5,.8,.2],[-27,8,1.3,.8,-.3]],'#d9873a',OUT,.7)}}

/* the lookout's back posts and braces (behind the lodge's corner) */
function rl_lookBack(c,K){rl_beams(c,[-33,0,-33,-47,-18,0,-18,-47],3.2,K.postD);rl_beams(c,[-33,-14,-18,-34,-18,-14,-33,-34],1.6,K.postD)}

/* the lodge: the side wall going back, the roof's right slope, the chimney, the front of logs, the gable, its boards, the window, the verge boards */
function rl_lodge(c,K){const G=RL_G,xl=G.xl,xr=G.xr,xa=G.xa,ye=G.ye,ya=G.ya,vx=G.vx,vy=G.vy,D=K.D;
  /* the side wall: logs running back, in shade */
  poly(c,[xr,0,xr+vx,vy,xr+vx,ye+vy,xr,ye]);fs(c,K.side,OUT,1.6);
  {const s=[],h=[];for(let y=-4;y>ye;y-=4){s.push(xr,y,xr+vx,y+vy);h.push(xr+.5,y-.9,xr+vx-.5,y+vy-.9)}rl_lines(c,s,K.gap,1.1)}
  /* the roof: the right slope of shingles, moss on it (rotten and holed in the dark), the ridge */
  const Pv=[xa,ya-4],ER=[xr+4.5,ye+5],EL=[xl-4.5,ye+5],S=(u,v)=>[lerp(Pv[0],ER[0],u)+vx*v,lerp(Pv[1],ER[1],u)+vy*v];
  {const a=S(0,0),b=S(0,1.06),d=S(1,1.06),e=S(1,0);poly(c,[a[0],a[1],b[0],b[1],d[0],d[1],e[0],e[1]]);fs(c,K.roof,OUT,1.6)}
  {const n=8,alt=[],rows=[],j=[],hl=[];for(let i=0;i<n;i++){const u0=i/n,u1=(i+1)/n;if(i%2){const a=S(u0,0),b=S(u0,1.06),d=S(u1,1.06),e=S(u1,0);alt.push([a[0],a[1],b[0],b[1],d[0],d[1],e[0],e[1]])}
      if(i){const p0=S(u0,0),p1=S(u0,1.06);rows.push(p0[0],p0[1],p1[0],p1[1])}
      for(let k=0;k<7;k++){const v=(k+.25+(i%2)*.5)/7.2;const q0=S(u0+.015,v),q1=S(u1-.01,v);j.push(q0[0],q0[1],q1[0],q1[1])}
      if(i%3!==2){const v0=.08+((i*5)%6)*.13,h0=S(u0+.03,v0),h1=S(u0+.03,v0+.12);hl.push(h0[0],h0[1]+.4,h1[0],h1[1]+.4)}}
    {const a=S(.55,0),b=S(.55,1.06),d=S(1,1.06),e=S(1,0);alt.push([a[0],a[1],b[0],b[1],d[0],d[1],e[0],e[1]])}rl_polys(c,alt,D?'rgba(0,0,0,.14)':'rgba(60,40,35,.15)');rl_lines(c,j,D?'rgba(0,0,0,.45)':'rgba(50,40,35,.38)',.8);rl_lines(c,rows,K.roofD,1.3);rl_lines(c,hl,K.roofL,1.1)}
  if(D){c.beginPath();for(const hq of[[.3,.42],[.62,.7]]){const p=S(hq[0],hq[1]);c.moveTo(p[0]+3.2,p[1]);c.ellipse(p[0],p[1],3.2,2.2,-.42,0,TAU)}rl_F(c,'#0e0608');
    const r0=S(.22,.42),r1=S(.4,.42),r2=S(.55,.7),r3=S(.72,.7);rl_lines(c,[r0[0],r0[1],r1[0],r1[1],r2[0],r2[1],r3[0],r3[1]],OUT,2.6);rl_lines(c,[r0[0],r0[1],r1[0],r1[1],r2[0],r2[1],r3[0],r3[1]],BONE2,1.3)}
  {c.beginPath();for(const m of[[.55,.2,4.2,1.8],[.82,.55,3.6,1.6],[.3,.8,3,1.3],[.9,.95,2.6,1.2]]){const p=S(m[0],m[1]);c.moveTo(p[0]+m[2],p[1]);c.ellipse(p[0],p[1],m[2],m[3],-.42,0,TAU)}rl_F(c,K.moss);
    c.beginPath();for(const m of[[.52,.18,2,.7],[.8,.52,1.7,.6]]){const p=S(m[0],m[1]);c.moveTo(p[0]+m[2],p[1]-.6);c.ellipse(p[0],p[1]-.6,m[2],m[3],-.42,0,TAU)}rl_F(c,K.mossL)}
  {const e0=S(1,0),e1=S(1,1.06);poly(c,[e0[0],e0[1],e1[0],e1[1],e1[0],e1[1]+2.6,e0[0],e0[1]+2.6]);rl_F(c,K.roofD)}
  {const r=S(0,1.06),b=S(1,1.06);rl_beams(c,[r[0],r[1],b[0],b[1],Pv[0],Pv[1],r[0],r[1]],2.2,K.ridge,K.roofL)}
  /* the chimney on the side wall: a broad firebox of rough stone, a shoulder, the stack and its cap, the dark mouth */
  {const u0=.4,u1=.68,bx=xr+vx*u0,by=vy*u0,dx=vx*(u1-u0),dy=vy*(u1-u0),top=-59,sh=-21,w0=7.2,w1=4.6,o=1.3;
    const F=[bx,by+.5,bx+w0,by+.5,bx+w0,sh,bx+w1+o,sh-4,bx+w1+o,top,bx+o,top,bx+o,sh-4,bx,sh],Sd=[bx+w0,by+.5,bx+w0+dx,by+dy+.5,bx+w0+dx,sh+dy,bx+w1+o+dx,sh-4+dy,bx+w1+o+dx,top+dy,bx+w1+o,top,bx+w1+o,sh-4,bx+w0,sh];
    poly(c,Sd);rl_F(c,K.stD);poly(c,F);rl_F(c,K.st);c.beginPath();rl_pts(c,Sd);rl_pts(c,F);rl_S(c,OUT,1.5);
    const m=[],li=[],dk=[];let r=0;for(let y=by-3.8;y>top+1.5;y-=3.9,r++){const wa=y>sh?w0:w1,xa0=y>sh?bx:bx+o;m.push(xa0+.4,y,xa0+wa-.4,y,xa0+wa+.4,y+dy*.05,xa0+wa+dx-.4,y+dy*.95);const q=(r%2)*2.2;m.push(xa0+q+1.8,y,xa0+q+1.8,y+3.9);if(wa>5)m.push(xa0+q+5,y,xa0+q+5,y+3.9);
      if(r%3===0)li.push([xa0+.7,y-3.2,xa0+q+1.3,y-3.2,xa0+q+1.3,y-.7,xa0+.7,y-.7]);if(r%2===1)dk.push([xa0+wa+.7,y+dy*.25-3,xa0+wa+dx*.5,y+dy*.5-3,xa0+wa+dx*.5,y+dy*.5-.7,xa0+wa+.7,y+dy*.25-.7])}
    rl_polys(c,li,K.stL);rl_lines(c,m,K.mort,1);
    poly(c,[bx+o-1.2,top+1.4,bx+w1+o+1.2,top+1.4,bx+w1+o+dx+1.2,top+dy+1.4,bx+w1+o+dx+1.2,top+dy-1.4,bx+o+dx-1.2,top+dy-1.4,bx+o-1.2,top-1.4]);fs(c,K.stL,OUT,1.3);
    poly(c,[bx+o+.8,top-1.2,bx+w1+o-.3,top-1.2,bx+w1+o+dx-1,top+dy-1.4,bx+o+dx+.5,top+dy-1.4]);rl_F(c,'#1b1214')}
  /* the front: logs, their ends at the corners; the gable of boards and battens */
  poly(c,[xl,0,xr,0,xr,ye,xl,ye]);fs(c,K.log,OUT,1.6);
  {const g=[],h=[],d=[];for(let y=-4;y>=ye;y-=4){g.push(xl+.6,y,xr-.6,y);h.push(xl+1.2,y-1,xr-1.2,y-1);d.push(xl+1,y+1,xr-1,y+1)}d.push(xl+1,-1,xr-1,-1);
    rl_lines(c,d.concat([-14,-9.4,-10.6,-9.2,6,-13.4,10,-13.2,-15,-21.6,-12.4,-21.4,8,-5.6,11,-5.5]),K.logD,1.2);rl_lines(c,g,K.gap,1.2);rl_lines(c,h,K.logL,.9)}
  {const E=[];for(let i=0;i<6;i++){const y=-2-i*4,o=i%2?1.2:0;E.push([xl-1.4-o,y,2.4,2.1],[xr+1.4+o,y,2.4,2.1])}rl_ells(c,E,K.end,OUT,1.2);
    c.beginPath();for(const e of E){c.moveTo(e[0]+1.1,e[1]);c.ellipse(e[0],e[1],1.1,.95,0,0,TAU)}rl_S(c,K.ring,.7)}
  poly(c,[xl+.5,ye,xr-.5,ye,xa,ya]);fs(c,K.board,OUT,1.5);
  {const s=[];const k=(ye-ya)/(xa-xl);for(let x=xl+3.6;x<xr-1;x+=3.4){const top=ye-(x<xa?(x-xl):(xr-x))*k;if(top<ye-1.2)s.push(x,ye-.4,x,top+1.4)}rl_lines(c,s,OUT,2.4);rl_lines(c,s,K.batten,1.1)}
  poly(c,[xa,ya,xr-.5,ye,xr-6,ye,xa+1.6,ya+6]);rl_F(c,'rgba(40,20,10,.16)');
  /* the loft window: a round shutter with the light behind it */
  ell(c,xa,ya+20,3.4,3.4);fs(c,K.win,OUT,1.4);rl_lines(c,[xa,ya+16.8,xa,ya+23.2,xa-3.2,ya+20,xa+3.2,ya+20],D?BONE2:K.batten,1.2);
  /* the verge boards, crossed over the apex, round knobs at their ends */
  const ov=7;rl_beams(c,[EL[0],EL[1],xa+ov*.62,Pv[1]-ov*1.45,ER[0],ER[1],xa-ov*.62,Pv[1]-ov*1.45],2.6,K.verge,K.vergeL);
  rl_ells(c,[[xa+ov*.62,Pv[1]-ov*1.45,1.7],[xa-ov*.62,Pv[1]-ov*1.45,1.7]],D?BONE:K.vergeL)}

/* antlers on a plaque over the door (a stag's skull with its antlers in the dark), centred on (x,y) */
function rl_antlers(c,x,y,K){const D=K.D,L=[];
  for(const s of[-1,1]){const b=[x+s*1.6,y-.4,x+s*5.4,y-3.4,x+s*5.4,y-3.4,x+s*8.6,y-8.4,x+s*8.6,y-8.4,x+s*9.4,y-13.6,x+s*4,y-2.6,x+s*3.4,y-7.4,x+s*6.8,y-6,x+s*5.6,y-10.6,x+s*8.6,y-8.4,x+s*12,y-10.2];L.push(...b)}
  rl_segs(c,L);rl_S(c,OUT,3.4);rl_S(c,K.ant,1.7);
  c.beginPath();for(const s of[-1,1]){c.moveTo(x+s*2,y-1.2);c.lineTo(x+s*5.2,y-3.8)}rl_S(c,K.antD,.8);
  if(D){c.beginPath();c.moveTo(x-3,y-2.6);c.quadraticCurveTo(x,y-4.4,x+3,y-2.6);c.lineTo(x+2.2,y+3);c.quadraticCurveTo(x+1.4,y+6.6,x,y+7);c.quadraticCurveTo(x-1.4,y+6.6,x-2.2,y+3);c.closePath();fs(c,BONE,OUT,1.2);
    rl_ells(c,[[x-1.3,y-.6,.9,1.1],[x+1.3,y-.6,.9,1.1],[x-.6,y+5,.4,.6],[x+.6,y+5,.4,.6]],'#1b0b0e')}
  else{c.beginPath();c.moveTo(x-4,y-2.2);c.lineTo(x+4,y-2.2);c.lineTo(x+4,y+1.6);c.quadraticCurveTo(x+3.4,y+4.6,x,y+5.6);c.quadraticCurveTo(x-3.4,y+4.6,x-4,y+1.6);c.closePath();fs(c,K.plaque,OUT,1.2);
    ell(c,x,y,2.2,2);fs(c,'#8a6a4a',OUT,.9);rl_lines(c,[x-3,y-1.4,x+3,y-1.4],'rgba(255,220,170,.35)',.8)}}

/* the door of planks under an arch: it swings in as a man is mustered (op 0..1), the light from inside */
function rl_door(c,K,op,t){const x0=-9,x1=3,top=-12,r=6,D=K.D;
  c.beginPath();c.moveTo(x0-1.4,0);c.lineTo(x0-1.4,top);c.arc(-3,top,r+1.4,Math.PI,0);c.lineTo(x1+1.4,0);c.closePath();fs(c,K.logD,OUT,1.4);
  c.beginPath();c.moveTo(x0,0);c.lineTo(x0,top);c.arc(-3,top,r,Math.PI,0);c.lineTo(x1,0);c.closePath();fs(c,K.inside,null);
  if(op>0){glow(c,-3,-8,16,K.light,.55*op+.15);c.beginPath();c.moveTo(x0+1,0);c.lineTo(x0+1,top);c.arc(-3,top,r-1,Math.PI,0);c.lineTo(x1-1,0);c.closePath();rl_F(c,`rgba(${K.light},${.35*op})`)}
  const w=(x1-x0)*(1-op*.82);c.save();c.beginPath();c.moveTo(x0,0);c.lineTo(x0,top);c.arc(-3,top,r,Math.PI,0);c.lineTo(x1,0);c.closePath();c.clip();
  c.beginPath();c.moveTo(x0,0);c.lineTo(x0,top-6);c.lineTo(x0+w,top-6);c.lineTo(x0+w,0);c.closePath();fs(c,K.door,OUT,1.2);
  const s=[];for(let i=1;i<4;i++){const x=x0+w*i/4;s.push(x,-.5,x,top-6)}rl_lines(c,s,K.doorD,1);
  rl_lines(c,[x0+.5,-4,x0+w*.85,-4,x0+.5,-12,x0+w*.85,-12],OUT,2.4);rl_lines(c,[x0+.5,-4,x0+w*.85,-4,x0+.5,-12,x0+w*.85,-12],D?BONE2:K.iron,1.2);
  if(op<.5){ell(c,x0+w-2,-8,.9,.9);fs(c,D?BONE:'#e2b84d',OUT,.6)}c.restore();
  if(D&&op<.2){rl_lines(c,[x1-.6,-1,x1-.6,top+1],`rgba(${K.light},${.6+.2*Math.sin(t*3)})`,1);glow(c,x1-.6,-7,8,K.light,.35)}}

/* the lantern by the door: an iron bracket (still), the flame flickering (live) */
function rl_lanternBody(c,K){const x=-13.5,y=-19;rl_lines(c,[x-5,y-6,x,y-6,x,y-6,x,y-4],OUT,2.4);rl_lines(c,[x-5,y-6,x,y-6],K.iron,1.2);
  rr(c,x-2.4,y-4,4.8,6.6,1);fs(c,K.D?'#1c1820':'#3f3b47',OUT,1.1);poly(c,[x-3,y-4,x+3,y-4,x,y-6.4]);fs(c,K.D?'#1c1820':'#3f3b47',OUT,1)}
function rl_lanternLight(c,K,t){const x=-13.5,y=-19,f=.75+.25*Math.sin(t*9.3)*Math.sin(t*3.1+1);glow(c,x,y-1,K.D?14:12,K.light,(K.D?.6:.5)*f+.15);
  rr(c,x-1.4,y-3,2.8,4.8,.8);rl_F(c,K.D?'#d8ffd0':'#ffe08a');c.beginPath();c.ellipse(x,y-.6,.8,1.6*f,0,0,TAU);rl_F(c,K.D?'#ffffff':'#fff6d0')}

/* longbows and a quiver leaning on the wall right of the door */
function rl_rack(c,K){const D=K.D,B=[[5.4,3,6.6,-29],[8.2,3,9.8,-31],[11,3,12.4,-27.6]];
  c.beginPath();for(const b of B){c.moveTo(b[0],b[1]);c.quadraticCurveTo((b[0]+b[2])/2+3.4,(b[1]+b[3])/2,b[2],b[3])}rl_S(c,OUT,3.6);rl_S(c,D?'#1f1a20':'#6e3f1b',1.9);
  rl_lines(c,[].concat(...B.map(b=>[b[0]-.4,b[1]-.6,b[2]-.4,b[3]+.6])),D?'rgba(255,84,70,.8)':'#f6f1e2',.6);
  rl_lines(c,[].concat(...B.map(b=>{const m=(b[1]+b[3])/2;return[(b[0]+b[2])/2+1.6,m-2,(b[0]+b[2])/2+1.6,m+2]})),D?BONE2:'#3d2918',2.4);
  rl_lines(c,[2.6,-21,4.6,-6],OUT,6.4);rl_lines(c,[2.6,-21,4.6,-6],D?'#3e322c':'#8c5a2e',4.4);
  rl_lines(c,[1.4,-21.2,1.2,-25.6,2.6,-21.2,3.2,-26.4,3.8,-21,4.8,-25],OUT,2.4);rl_lines(c,[1.4,-21.2,1.2,-25.6,2.6,-21.2,3.2,-26.4,3.8,-21,4.8,-25],D?'#7a0e12':'#f3ecd9',1.2)}

/* the lookout: front posts, braces, the ladder, the floor, the back rail (still) */
function rl_lookFront(c,K){
  rl_beams(c,[-40,3,-40,-44,-25,3,-25,-44],3,K.post);rl_beams(c,[-40,-8,-25,-30,-25,-8,-40,-30],1.4,K.postD);
  /* the ladder up the right post */
  {const s=[-22.8,4,-21,-44,-19,4,-17.2,-44];for(let y=0;y>-42;y-=5){const u=-y/48;s.push(-22.6+u*1.8,y,-18.8+u*1.8,y)}rl_beams(c,s,1.1,K.D?'#6a5e54':'#a8743f')}
  /* the floor */
  poly(c,[-43,-44,-22,-44,-15,-47,-36,-47]);fs(c,K.rail,OUT,1.4);rl_lines(c,[-39,-44.4,-32,-46.6,-34,-44.4,-27,-46.6,-29,-44.4,-22,-46.6],'rgba(40,20,5,.35)',.8);
  poly(c,[-43,-44,-22,-44,-22,-40.6,-43,-40.6]);fs(c,K.postD,OUT,1.3);
  rl_beams(c,[-33,-47,-33,-55,-18,-47,-18,-55,-34,-55,-17,-55],1.6,K.postD)}
/* the front rail over the watcher's legs, the banner's pole (still) */
function rl_lookRail(c,K){rl_beams(c,[-40,-44,-40,-53,-25,-44,-25,-53,-32.5,-44,-32.5,-52.4],1.7,K.post);rl_beams(c,[-41.6,-52.6,-23.6,-52.6,-41,-48.4,-24,-48.4,-40,-52.6,-33,-55.4,-25,-52.6,-18,-55.4],1.5,K.rail,K.D?null:'#d8a46a');
  if(K.D){rl_ells(c,[[-40,-55.4,1.5],[-25,-55.4,1.5]],BONE,OUT,.9)}
  const ov=7,py=RL_G.ya-4-ov*1.45;rl_beams(c,[RL_G.xa,RL_G.ya-2,RL_G.xa,-88.6],1.5,K.D?'#2a2228':'#7c5228');ell(c,RL_G.xa,-89.4,1.9,1.9);rl_F(c,K.D?BONE:'#e2b84d')}

/* the banner on the gable: green with a white arrowhead, waving (torn and holed in the dark) */
function rl_banner(c,K,t){const x0=RL_G.xa+.8,y0=-87.2,L=18,Ht=11.6,n=7,top=[],bot=[];
  for(let i=0;i<=n;i++){const u=i/n,w=Math.sin(t*4.6+u*4)*2*u;top.push([x0+u*L,y0+w-u*.6]);bot.push([x0+u*L,y0+Ht+w-u*1.6+Math.sin(t*4.6+u*4+.7)*.8*u])}
  c.beginPath();c.moveTo(top[0][0],top[0][1]);for(let i=1;i<=n;i++)c.lineTo(top[i][0],top[i][1]);
  const m=[(top[n][0]+bot[n][0])/2-4,(top[n][1]+bot[n][1])/2];c.lineTo(m[0],m[1]);
  if(K.D){for(let i=n;i>=0;i--){c.lineTo(bot[i][0],bot[i][1]+(i%2?2.4:-.4))}}else for(let i=n;i>=0;i--)c.lineTo(bot[i][0],bot[i][1]);
  c.closePath();fs(c,K.ban,OUT,1.4);
  /* the shade fold and the light edge */
  c.beginPath();c.moveTo(top[3][0],top[3][1]+.8);c.lineTo(bot[3][0],bot[3][1]-.6);c.moveTo(top[6][0],top[6][1]+.8);c.lineTo(bot[6][0]-.8,bot[6][1]-.8);rl_S(c,K.banD,1.2);
  c.beginPath();c.moveTo(top[0][0]+.8,top[0][1]+1.2);c.lineTo(top[4][0],top[4][1]+1.2);rl_S(c,K.banL,1);
  /* the arrowhead */
  const cx=x0+L*.45,cy=y0+Ht*.5+Math.sin(t*4.6+1.8)*.9*.45;poly(c,[cx+5,cy,cx-1,cy-3.4,cx+.6,cy,cx-1,cy+3.4]);fs(c,K.mark,OUT,.9);rl_lines(c,[cx+.4,cy,cx-5,cy],OUT,2.4);rl_lines(c,[cx+.4,cy,cx-5,cy],K.mark,1.1);
  if(K.D){rl_ells(c,[[x0+L*.75,y0+3.2,1.1,.8],[x0+L*.25,y0+8.6,.8,1]],'#0e0608')}}

/* smoke from the chimney (green corpse-smoke in the dark) */
function rl_smoke(c,K,t){const x=25.2,y=-61.4;
  if(K.D)glow(c,x,y,9,'120,255,120',.45+.15*Math.sin(t*4));
  c.beginPath();const P=[];for(let i=0;i<4;i++){const u=((t*.3+i/4)%1),r=2.2+u*4.6,px=x+u*9+Math.sin(u*5+i)*2.4,py=y-3-u*24;P.push([px,py,r,u]);}
  for(const p of P){c.globalAlpha=.75*(1-p[3])*(p[3]<.08?p[3]/.08:1);ell(c,p[0],p[1],p[2],p[2]*.8);rl_F(c,`rgb(${K.smoke})`)}c.globalAlpha=1}

/* the fence and its gate posts, the straw butt (a corpse on a post in the dark), gravestones (still) */
function rl_fence(c,K){const D=K.D;
  rl_beams(c,[-42,1.4,-15,1,-42,-4.2,-15,-4.6,9,1,38,1.4,9,-4.6,38,-4.2],1.7,K.rail);
  rl_beams(c,[-41,7.4,-41,-7.4,-29,7.4,-29,-7.8,23,7.4,23,-7.8,37,7.4,37,-7.4,-15,7.4,-15,-11.6,9,7.4,9,-11.6],2.8,K.post,D?null:'#c08a52');
  rl_ells(c,[[-41,-7.6,1.3,.8],[-29,-8,1.3,.8],[23,-8,1.3,.8],[37,-7.6,1.3,.8]],K.end);
  if(D){tB_skulls(c,[[-15,-14.2,.56],[9,-14.2,.56]])}
  else{rl_polys(c,[[-17.2,-11.6,-12.8,-11.6,-15,-15.4],[6.8,-11.6,11.2,-11.6,9,-15.4]],K.post,OUT,1.1);rl_lines(c,[-16.6,-7,-13.4,-7,7.4,-7,10.6,-7],'#5b3a22',1)}
  if(D){/* gravestones */c.beginPath();for(const g of[[-35,10,4.2,8],[18.6,11,3.6,7]]){const x=g[0],y=g[1],w=g[2],h=g[3];c.moveTo(x-w,y);c.lineTo(x-w,y-h+w);c.arc(x,y-h+w,w,Math.PI,0);c.lineTo(x+w,y);c.closePath()}fs(c,'#5d5560',OUT,1.3);
    rl_lines(c,[-35,3.4,-35,-.4,-36.6,1,-33.4,1,18.6,5.6,18.6,8,17.2,6.6,20,6.6],'#2a2228',1);rl_lines(c,[-33.4,9,-32.6,6,-31.8,4.4],'rgba(0,0,0,.4)',.8);
    c.beginPath();c.moveTo(-38.2,10);c.lineTo(-38.2,4);c.arc(-35,3.2,3.4,Math.PI,Math.PI*1.4);rl_S(c,'rgba(255,255,255,.12)',.9)}}
function rl_butt(c,K){const D=K.D,x=31,y=8;
  if(D){/* a corpse bound to a post and a crossbar, shot full of arrows */
    rl_beams(c,[x,y,x,-26,x-7,-19,x+7,-19],2.6,'#2b1c12');
    rl_lines(c,[x-1.8,-6,x-2.4,1.6,x+1.8,-6,x+2.6,1],OUT,3.4);rl_lines(c,[x-1.8,-6,x-2.4,1.6,x+1.8,-6,x+2.6,1],ROT2,1.8);
    rl_lines(c,[x-3.6,-17.6,x-7.4,-19.4,x+3.6,-17.6,x+7.4,-19.4],OUT,3.2);rl_lines(c,[x-3.6,-17.6,x-7.4,-19.4,x+3.6,-17.6,x+7.4,-19.4],ROT,1.7);
    rr(c,x-4.4,-19,8.8,13.4,2.5);fs(c,'#2a2228',OUT,1.3);
    c.beginPath();c.moveTo(x-4.2,-6);for(let i=1;i<=5;i++)c.lineTo(x-4.2+i*1.68,-6+(i%2?2.2:0));rl_S(c,OUT,.9);
    rl_lines(c,[x-5.6,-19.6,x+5.6,-19.6,x-5.6,-12,x+5.6,-12],'#b89360',1.1);
    rl_lines(c,[x-2.6,-16.4,x+2.6,-16.4,x-2.8,-13.6,x+2.8,-13.6,x-2.4,-10.8,x+2.4,-10.8],BONE,1.1);rl_lines(c,[x,-18,x,-8],BONE2,1);tB_skulls(c,[[x+1.4,-22.4,.95]]);zeye(c,x+2.9,-23.4,.6);drip(c,x-1,-9,4,1.1);
    const A=[[x-1,-15,-6,-3],[x+2,-11,-5.4,1],[x+1.6,-21,-5,-4],[x-2.4,-9,-5.6,2],[x+3,-17,-4.4,-2]];
    rl_lines(c,[].concat(...A.map(a=>[a[0],a[1],a[0]+a[2],a[1]+a[3]])),OUT,2.4);rl_lines(c,[].concat(...A.map(a=>[a[0],a[1],a[0]+a[2],a[1]+a[3]])),K.shaft,1.1);
    rl_polys(c,A.map(a=>{const ex=a[0]+a[2],ey=a[1]+a[3],l=Math.hypot(a[2],a[3]),ux=a[2]/l,uy=a[3]/l;return[ex,ey,ex+ux*1.4-uy*1.8,ey+uy*1.4+ux*1.8,ex+ux*2.6,ey+uy*2.6,ex+ux*1.4+uy*1.8,ey+uy*1.4-ux*1.8]}),K.fl,OUT,.6);return}
  rl_beams(c,[x-4.6,y,x-1.6,-16,x+4.6,y,x+1.8,-16,x+2,y-2,x+.6,-10],1.7,K.postD);
  /* the boss of straw: rings painted on it, straw lines */
  ell(c,x,-13,7,8);fs(c,K.straw,OUT,1.5);c.beginPath();c.ellipse(x+1.4,-12.4,5.6,6.8,0,-.9,1.9);for(let i=0;i<5;i++){const a=-2.6+i*.32;c.moveTo(x+Math.cos(a)*6.6,-13+Math.sin(a)*7.6);c.lineTo(x+Math.cos(a)*4.6,-13+Math.sin(a)*5.4)}rl_S(c,K.strawD,1.1);
  ell(c,x+.3,-13,4.4,5.1);fs(c,K.ringW,OUT,.9);ell(c,x+.4,-13,2.8,3.3);rl_F(c,K.ringR);ell(c,x+.5,-13,1.2,1.4);rl_F(c,K.ringG);
  /* arrows stuck in it, and one that missed */
  const A=[[x-.4,-14.4,-5.4,-3.4],[x+2.6,-11,-5.6,-1],[x-2.6,-9.6,-5,1.6],[x-12,8,-2.4,-7]];
  rl_lines(c,[].concat(...A.map(a=>[a[0],a[1],a[0]+a[2],a[1]+a[3]])),OUT,2.4);rl_lines(c,[].concat(...A.map(a=>[a[0],a[1],a[0]+a[2],a[1]+a[3]])),K.shaft,1.1);
  rl_polys(c,A.map(a=>{const ex=a[0]+a[2],ey=a[1]+a[3],l=Math.hypot(a[2],a[3]),ux=a[2]/l,uy=a[3]/l;return[ex-ux*.6,ey-uy*.6,ex+ux*1.4-uy*1.8,ey+uy*1.4+ux*1.8,ex+ux*2.6,ey+uy*2.6,ex+ux*1.4+uy*1.8,ey+uy*1.4-ux*1.8]}),K.fl2,OUT,.6)}

/* the gate: two leaves of pales, braced; they swing in (foreshortened) as a man comes out (op 0..1) */
function rl_gate(c,K,op){const D=K.D,k=Math.cos(op*1.3),dy=-op*1.4,w=11.4,P=[],T=[],R=[];
  for(const sg of[-1,1]){const hx=sg<0?-15:9,X=x=>hx-sg*k*x;for(const x of[2.4,6,9.6]){P.push(X(x),6.4+dy,X(x),-6.6+dy);T.push([X(x-1.7),-6.6+dy,X(x+1.7),-6.6+dy,X(x),-9.6+dy])}
    R.push(X(.8),1.2+dy,X(w-.6),1.2+dy,X(.8),-4+dy,X(w-.6),-4+dy,X(1.6),.6+dy,X(w-1),-3.6+dy)}
  rl_beams(c,P,2.2,D?'#3a2e2c':'#b57d47');rl_polys(c,T,D?BONE2:'#dcc9a0',OUT,1);rl_beams(c,R,1.2,D?'#2a2228':'#8c5c30');
  if(op>0)glow(c,-3,-6,20,K.light,op*.5)}

/* ---------- the whole look ---------- */
function rangerLodge(c,st,D){st=st||{};const t=st.t||0,op=clamp(st.fire||0,0,1),K=D?RL_LD:RL_LL,G=RL_G;c.save();c.lineCap='round';c.lineJoin='round';
  try{
  tw_still(c,'rl_a',c=>{c.lineCap='round';c.lineJoin='round';rl_ground(c,K);rl_lookBack(c,K);rl_lodge(c,K);rl_antlers(c,G.xa,-27.4,K);rl_lanternBody(c,K)});
  if(D)glow(c,G.xa,G.ya+20,10,K.light,.5+.15*Math.sin(t*2.3));else glow(c,G.xa,G.ya+20,6,K.light,.25);
  rl_door(c,K,op,t);rl_lanternLight(c,K,t);
  /* the ranger on watch: his body stands still with the lookout (behind its rail); his head, live, looks along the road one way, then the other */
  const W0={aim:-.2,draw:0,shot:0},wm=(c,o)=>{c.save();c.translate(-29.6,-45.6);c.scale(.64,.64);rl_man(c,0,0,0,W0,D,o);c.restore()};
  tw_still(c,'rl_b',c=>{c.lineCap='round';c.lineJoin='round';rl_rack(c,K);rl_lookFront(c,K);wm(c,{part:'body',lite:true});rl_lookRail(c,K)});
  wm(c,{part:'head',look:clamp(Math.sin(t*.47+.6)*2.6,-1,1)});
  rl_banner(c,K,t);rl_smoke(c,K,t);
  tw_still(c,'rl_d',c=>{c.lineCap='round';c.lineJoin='round';rl_fence(c,K);rl_butt(c,K)});
  rl_gate(c,K,op);
  }finally{c.restore()}}

const _musL=TOWER_ART.muster;TOWER_ART.muster=function(c,l,st){if(l>=3&&st.br==='b')return rangerLodge(c,st,false);return _musL(c,l,st)};
const _musD=DTOWER_ART.muster;DTOWER_ART.muster=function(c,l,st){if(l>=3&&st.br==='b')return rangerLodge(c,st,true);return _musD(c,l,st)};
