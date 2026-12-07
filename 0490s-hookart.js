/* ================= the Harpoon post and its shots =================
   art for 0490q-hook.js: a tower that only shoots flyers and hauls them down onto the road. Every form is a tall upright with a gun on a swivel
   at the top and a winch at the foot, so it reads apart from the Longbow Roost, the Hawkeye Spire and the Great ballista.
   Forms: L1 Harpoon post, L2 Chain windlass, L3a Dragon hook, L3b Net loft; dead (DTOWER_ART.hook): Gibbet hook, Gut windlass, Wyrm hook, Shroud loft.
   Interface: TOWER_ART.hook / DTOWER_ART.hook (c,l,st), origin = centre of the foot, y up is negative, light from the upper left.
     st.q (battle): load 0..1 (the string is drawn back over the first half, the harpoon slides into its groove / out of the muzzle / the net shows in the mortar's
     mouth over the last quarter), pull 0..1 (the hauler leans back: three stamped poses), crank (the windlass's handle, the reel's and the wheel's spokes).
     st.q undefined (Almanac, icons): a calm loop from st.t (the gun sweeps slowly up and right, the crank turns slowly); st.aim is then not used.
     st.aim is clamped to [-2.85,-0.3]; the gunner stands on the far side of the gun from where it points (he changes sides past -1.85) with his hands on its grips.
     hookMouthArt(l,B,aim,o): the gun's pivot plus HA_PIV's distance along the aim: L1 (3,-64)+15, L2 (4,-81)+17, L3a (5,-89)+19, Net loft (3,-96)+13.
     SHOT_ART.harpoon: tip at the origin flying along +x (flipped when upside down like SHOT_ART.arrow); the Dragon hook's shot (p.tw level 3 'a') is the great hook
     (a dragon's claw in the dark). HOOK_ART.line / net / pinned are drawn in the field's frame, a handful of calls each (the chain's links are a dash pattern).
   Still parts go through tw_still (0469-towerart.js) as 'hA<form><part>' runs (the gunner's body per side R/L, the hauler per lean 0/1/2, the counterweight
   per depth 0..4); the gun, the arms, the crank, the spokes, the pennant, the smoke and the glows are live. Once stamped: 30 to 55 draw calls a tower a frame
   (living 30 to 49, dead 35 to 55), about 145 to 190 drawn whole (Almanac, icons). Helpers are prefixed hA_, constants HA_ */
/* ---------- helpers (prefix hA_) ---------- */
function hA_F(c,col){c.fillStyle=col;c.fill()}
function hA_S(c,col,w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function hA_FS(c,fill,w){c.fillStyle=fill;c.fill();c.strokeStyle=OUT;c.lineWidth=w||1.4;c.stroke()}
function hA_segs(c,L){c.beginPath();for(let i=0;i<L.length;i+=4){c.moveTo(L[i],L[i+1]);c.lineTo(L[i+2],L[i+3])}}
function hA_lines(c,L,col,w){hA_segs(c,L);hA_S(c,col,w)}
/* timber in one go: outline, wood, and a lit edge on the upper-left side */
function hA_beams(c,L,w,col,hi){hA_segs(c,L);hA_S(c,OUT,w+2.4);hA_S(c,col,w);
  if(hi){c.beginPath();for(let i=0;i<L.length;i+=4){const dx=L[i+2]-L[i],dy=L[i+3]-L[i+1],d=Math.hypot(dx,dy)||1;let ox=dy/d*w*.28,oy=-dx/d*w*.28;if(ox+oy>0){ox=-ox;oy=-oy}
    c.moveTo(L[i]+dx*.08+ox,L[i+1]+dy*.08+oy);c.lineTo(L[i+2]-dx*.08+ox,L[i+3]-dy*.08+oy)}hA_S(c,hi,Math.max(.7,w*.3))}}
function hA_pts(c,p){c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath()}
function hA_polys(c,L,fill,stroke,lw){c.beginPath();for(const p of L)hA_pts(c,p);if(fill)hA_F(c,fill);if(stroke){c.lineJoin='round';hA_S(c,stroke,lw||1.4)}}
function hA_ells(c,L,fill,stroke,lw){c.beginPath();for(const e of L){c.moveTo(e[0]+e[2],e[1]);c.ellipse(e[0],e[1],e[2],e[3]||e[2],e[4]||0,0,TAU)}if(fill)hA_F(c,fill);if(stroke)hA_S(c,stroke,lw||1.2)}
function hA_ik(sx,sy,hx,hy,a,b,bx,by){let dx=hx-sx,dy=hy-sy,d=Math.hypot(dx,dy);if(d<1e-3){dx=bx;dy=by;d=Math.hypot(bx,by)||1}
  const ux=dx/d,uy=dy/d,dd=Math.min(d,a+b-.02),x=(a*a-b*b+dd*dd)/(2*dd),h=Math.sqrt(Math.max(0,a*a-x*x));let px=-uy,py=ux;if(px*bx+py*by<0){px=-px;py=-py}
  return[sx+ux*x+px*h,sy+uy*x+py*h]}
const hA_e=u=>u<=0?0:u>=1?1:u*u*(3-2*u);

/* ---------- the forms' anchors: the gun's pivot and the muzzle's distance from it along the aim ---------- */
const HA_PIV=[null,[3,-64,15],[4,-81,17],[5,-89,19],[3,-96,13]];
const hA_form=(l,B)=>l>=3?(B?4:3):l;
const hA_aim=a=>clamp(Number.isFinite(a)?a:-1.1,-2.85,-.3);
const hA_idle=t=>-1.12+.3*Math.sin(t*.45);
function hookMouthArt(l,B,aim,o){o=o||{};const g=HA_PIV[hA_form(l,B)],a=hA_aim(aim);o.x=g[0]+Math.cos(a)*g[2];o.y=g[1]+Math.sin(a)*g[2];return o}
/* a point (x,y) of the gun's own frame (pivot, aim; flipped so its top stays up) in the tower's frame */
function hA_at(P,a,x,y){const ca=Math.cos(a),sa=Math.sin(a),f=ca<0?-1:1;return[P[0]+ca*x-sa*y*f,P[1]+sa*x+ca*y*f]}
/* the state a look is drawn in: battle (st.q) or the calm loop of the Almanac and the icons */
function hA_state(st,form){const t=st.t||0,q=st.q,idle=!q;
  return{t,idle,a:idle?hA_idle(t+form*.7):hA_aim(st.aim),fire:clamp(st.fire||0,0,1),load:idle?1:clamp(q.load==null?1:q.load,0,1),pull:idle?0:clamp(q.pull||0,0,1),crank:idle?t*.9:(q.crank||0)}}

/* ---------- palettes ---------- */
const HA_L={D:false,st:'#a9b1bd',stD:'#8d97a8',stT:'#c3c9d3',mort:'rgba(43,33,48,.3)',shade:'rgba(45,45,95,.2)',light:'rgba(255,255,255,.22)',
  wd:'#b57d47',wdD:'#8c5c30',wdL:'#dba56b',wd2:'#a06c3c',wdDk:'#6b4426',grain:'rgba(90,50,20,.3)',
  iron:'#4d566b',ironL:'#9aa3b2',ironD:'#30364a',rope:'#dcc68e',ropeD:'#a88f58',
  coat:'#35557a',coatD:'#25405e',coatL:'#5a7fab',trou:'#5a4c3e',boot:'#3b2a22',skin:'#ecb98f',skinD:'#c98f68',beard:'#7a4e2a',cap:'#c8443a',capD:'#932d26',belt:'#3d2918',
  pen:'#7cc4ee',penD:'#4d97c9',penW:'#f6f3ea',mark:'#24466e',gold:'#e2b84d',
  gun:'#8c5c30',gunL:'#c08a52',bow:'#5b3a22',str:'#f1e9d6',harp:'#b9c1cd',harpL:'#eef2f7',harpD:'#6f7a8c'};

/* ---------- a crewman (a corpse in the dark): (x,y) between his feet, f 1 facing right. 'body': legs, coat, head and cap (still); 'arms': both arms
   to the hands H0 (far) and H1 (near), in the same frame as (x,y) (live). lean 0..1 bends him back from the feet (hauling) ---------- */
function hA_man(c,K,x,y,f,part,H0,H1,lean){lean=lean||0;const sh=lean*.34,R=f,D=K.D;
  c.save();c.translate(x,y);c.scale(f,1);if(sh)c.transform(1,0,sh,1,0,0);c.lineJoin='round';c.lineCap='round';
  if(part!=='arms'){
    c.beginPath();c.moveTo(-1.9,-10);c.lineTo(-2.6,-1.8);c.moveTo(2,-10);c.lineTo(3,-1.8);hA_S(c,OUT,D?4:4.8);hA_S(c,K.trou,D?2.4:3.1);
    if(D){hA_lines(c,[-2.3,-6,-2.6,-2.4,2.6,-6.4,3,-2.4],BONE2,1.1);hA_ells(c,[[-2,-1.1,2.2,1.2],[3.6,-1.1,2.4,1.2]],K.boot,OUT,1)}
    else hA_ells(c,[[-2.1,-1.1,2.6,1.6],[3.7,-1.1,2.8,1.6]],K.boot,OUT,1.1);
    c.beginPath();c.moveTo(-4.9,-19.6);c.quadraticCurveTo(-6.4,-14,-5.8,-8.2);
    if(D){for(let i=1;i<=6;i++)c.lineTo(-5.8+i*1.97,-8.2+(i%2?1.8:-.2))}else c.lineTo(6,-8.2);
    c.quadraticCurveTo(6.8,-14,5.3,-19.6);c.quadraticCurveTo(.2,-21.2,-4.9,-19.6);c.closePath();hA_FS(c,K.coat,1.4);
    c.beginPath();c.moveTo(R*1.6,-20.4);c.quadraticCurveTo(R*4,-20.2,R*5.3,-19.6);c.quadraticCurveTo(R*6.8,-14,R*6,-8.2);c.lineTo(R*2,-8.2);c.closePath();hA_F(c,D?'rgba(0,0,0,.3)':'rgba(10,20,50,.25)');
    if(D){c.beginPath();c.ellipse(.6,-15.6,2.6,3.2,0,0,TAU);hA_F(c,'#1b1418');hA_lines(c,[-1.4,-16.6,2.4,-16.8,-1.2,-14.6,2.4,-14.8],BONE2,1);
      hA_lines(c,[-5.6,-11,6,-11.4],K.belt,1.6)}
    else{rr(c,-6,-11.4,12.2,2.4,1);hA_FS(c,K.belt,1);hA_ells(c,[[1.4,-10.2,1,.9]],K.gold);
      hA_lines(c,[-1,-19.6,1.6,-12,3.4,-17.6,3.6,-14.6],K.coatD,.9)}
    c.beginPath();c.moveTo(-4.4,-20);c.quadraticCurveTo(0,-18,4.6,-20);c.lineTo(3.6,-21.6);c.quadraticCurveTo(0,-20.4,-3.6,-21.6);c.closePath();hA_FS(c,K.coatL,1);
    c.beginPath();c.ellipse(.6,-24.6,4.5,4.5,0,0,TAU);hA_FS(c,K.skin,1.4);
    if(D){c.beginPath();c.moveTo(-1,-21.6);c.lineTo(4.6,-22);c.lineTo(4.2,-19.4);c.quadraticCurveTo(1,-18.6,-.6,-20.4);c.closePath();hA_FS(c,BONE2,1);hA_lines(c,[.8,-21.8,.9,-19.6,2.4,-21.9,2.5,-19.4],OUT,.6);
      c.beginPath();c.ellipse(2.8,-25.2,1.5,1.7,0,0,TAU);hA_F(c,'#1b0b0e');hA_ells(c,[[3,-25.2,.6]],'#ff3b2f');
      c.beginPath();c.moveTo(-4.6,-23.4);c.quadraticCurveTo(-5.6,-30.4,.6,-30.6);c.quadraticCurveTo(5.4,-30.2,5.6,-26.4);c.quadraticCurveTo(2.6,-28.6,-.6,-27.6);c.quadraticCurveTo(-2.6,-25.4,-2.4,-21.6);c.lineTo(-3.4,-19.6);c.lineTo(-4.2,-21.4);c.lineTo(-5.4,-19.8);c.closePath();hA_FS(c,K.cap,1.3)}
    else{c.beginPath();c.moveTo(-2.6,-22.6);c.quadraticCurveTo(.6,-18.6,4.4,-21);c.quadraticCurveTo(5.4,-22.4,4.9,-23.2);c.quadraticCurveTo(1.6,-21.4,-2.6,-22.6);c.closePath();hA_F(c,K.beard);
      hA_ells(c,[[3,-25.2,.75,.9]],'#1b1020');hA_ells(c,[[5.2,-24.2,1.1,1.1]],K.skin,OUT,.9);
      c.beginPath();c.moveTo(-4.1,-25.6);c.quadraticCurveTo(-4.4,-30.6,.6,-30.8);c.quadraticCurveTo(5.4,-30.6,5.2,-25.6);c.closePath();hA_FS(c,K.cap,1.3);
      rr(c,-4.8,-26.6,10.8,2.4,1);hA_FS(c,K.capD,1.1);hA_ells(c,[[-2.6,-31,1.6,1.4]],K.cap,OUT,1)}}
  if(part!=='body'&&H0){const S0=[-1.8,-18],S1=[1.6,-17.8],inv=(h,S)=>{const v=h[1]-y;let u=(h[0]-x)*f-sh*v,w=v;const dx=u-S[0],dy=w-S[1],d=Math.hypot(dx,dy);if(d>12.6){u=S[0]+dx*12.6/d;w=S[1]+dy*12.6/d}return[u,w]},A=inv(H0,S0),B=inv(H1,S1);
    const E0=hA_ik(S0[0],S0[1],A[0],A[1],6.6,6.4,-.4,1),E1=hA_ik(S1[0],S1[1],B[0],B[1],6.6,6.4,-.2,1);
    c.beginPath();c.moveTo(S0[0],S0[1]);c.lineTo(E0[0],E0[1]);c.lineTo(A[0],A[1]);c.moveTo(S1[0],S1[1]);c.lineTo(E1[0],E1[1]);c.lineTo(B[0],B[1]);hA_S(c,OUT,D?3.8:4.6);
    c.beginPath();c.moveTo(S0[0],S0[1]);c.lineTo(E0[0],E0[1]);c.lineTo(A[0],A[1]);hA_S(c,D?ROT2:K.coatD,D?2:2.8);
    c.beginPath();c.moveTo(S1[0],S1[1]);c.lineTo(E1[0],E1[1]);c.lineTo(B[0],B[1]);hA_S(c,D?ROT:K.coat,D?2:2.8);
    hA_ells(c,[[A[0],A[1],D?1.6:1.9],[B[0],B[1],D?1.6:1.9]],D?BONE2:K.skin,OUT,1)}
  c.restore()}
/* skulls (s their size), each at (x,y) */
function hA_skulls(c,S,col){c.beginPath();for(const q of S){const x=q[0],y=q[1],s=q[2];c.moveTo(x+2.4*s,y+3.4*s);c.arc(x,y-s,4*s,.75,Math.PI-.75,true);c.lineTo(x-2.4*s,y+3.4*s);c.closePath()}hA_FS(c,col||BONE,1.1);
  c.beginPath();for(const q of S){const x=q[0],y=q[1],s=q[2];c.moveTo(x-.4*s,y-.9*s);c.ellipse(x-1.6*s,y-.9*s,1.2*s,1.4*s,0,0,TAU);c.moveTo(x+2.8*s,y-.9*s);c.ellipse(x+1.6*s,y-.9*s,1.2*s,1.4*s,0,0,TAU);
    c.moveTo(x,y+.8*s);c.lineTo(x-.7*s,y+2.2*s);c.lineTo(x+.7*s,y+2.2*s);c.closePath()}hA_F(c,'#1b0b0e')}
/* bones: a shaft with knobbed ends, from (x0,y0) to (x1,y1), w thick */
function hA_bones(c,L,w,col){hA_segs(c,L);hA_S(c,OUT,w+2.2);c.beginPath();for(let i=0;i<L.length;i+=4)for(const k of[0,2]){const x=L[i+k],y=L[i+k+1],dx=L[i+2]-L[i],dy=L[i+3]-L[i+1],d=Math.hypot(dx,dy)||1,px=-dy/d*w*.55,py=dx/d*w*.55;c.moveTo(x+px+w*.75,y+py);c.arc(x+px,y+py,w*.75,0,TAU);c.moveTo(x-px+w*.75,y-py);c.arc(x-px,y-py,w*.75,0,TAU)}
  hA_S(c,OUT,2.2);hA_F(c,col||BONE);hA_segs(c,L);hA_S(c,col||BONE,w)}
/* ---------- a stone drum (a round footing or base): from the ground y0 up to y1, radius r0 at the foot and r1 at the top, k = how flat its ellipses are ---------- */
function hA_drumPath(c,y0,y1,r0,r1,k){c.beginPath();c.moveTo(-r0,y0);c.lineTo(-r1,y1);c.ellipse(0,y1,r1,r1*k,0,Math.PI,0,true);c.lineTo(r0,y0);c.ellipse(0,y0,r0,r0*k,0,0,Math.PI,false);c.closePath()}
function hA_stoneDrum(c,K,y0,y1,r0,r1,k,rows,n){hA_drumPath(c,y0,y1,r0,r1,k);hA_F(c,K.st);
  c.save();c.clip();c.fillStyle=K.shade;c.fillRect(r1*.3,y1-r1,r0*2,y0-y1+r0+r1);c.fillStyle=K.light;c.fillRect(-r0-2,y1-r1,r0*.3,y0-y1+r0+r1);
  c.beginPath();for(let i=1;i<rows;i++){const u=i/rows,y=lerp(y0,y1,u),r=lerp(r0,r1,u);c.moveTo(-r,y);c.ellipse(0,y,r,r*k,0,Math.PI,0,true)}
  for(let i=0;i<rows;i++){const ya=lerp(y0,y1,i/rows),yb=lerp(y0,y1,(i+1)/rows),r=lerp(r0,r1,(i+.5)/rows);for(let j=0;j<n;j++){const th=Math.PI*(1-(j+.5+(i%2)*.5)/n);if(th<=.05||th>=Math.PI-.05)continue;const x=r*Math.cos(th),s=Math.sin(th)*r*k;c.moveTo(x,ya+s);c.lineTo(x,yb+s)}}
  hA_S(c,K.mort,1.2);c.restore();
  hA_drumPath(c,y0,y1,r0,r1,k);hA_S(c,OUT,1.6);
  c.beginPath();c.ellipse(0,y1,r1,r1*k,0,0,TAU);hA_FS(c,K.stT,1.4)}

/* ---------- the pennant: sky blue with a white stripe and the hook mark, streaming from (x,y) toward dir; the Dead's is a torn rag ---------- */
function hA_pennant(c,K,x,y,t,dir,L,Ht){L=L||24;Ht=Ht||8;const n=6,T=[],Bt=[];
  for(let i=0;i<=n;i++){const u=i/n,w=Math.sin(t*5.2-u*4.2)*2.3*u;T.push(x+dir*u*L,y+w);Bt.push(x+dir*u*L*.97,y+Ht*(1-u*.9)+w+Math.sin(t*5.2-u*4.2+.6)*.7*u)}
  c.beginPath();c.moveTo(T[0],T[1]);for(let i=2;i<T.length;i+=2)c.lineTo(T[i],T[i+1]);
  if(K.D){for(let i=n;i>=0;i--)c.lineTo(Bt[i*2]+(i%2?dir*1.2:0),Bt[i*2+1]+(i%2?2.2:-.3))}else for(let i=n;i>=0;i--)c.lineTo(Bt[i*2],Bt[i*2+1]);
  c.closePath();hA_FS(c,K.pen,1.3);
  c.beginPath();for(let i=0;i<=n-1;i++){const xa=(T[i*2]+Bt[i*2])/2,ya=(T[i*2+1]+Bt[i*2+1])/2+.4;if(i)c.lineTo(xa,ya);else c.moveTo(xa,ya)}hA_S(c,K.penW,Ht*.22);
  const mx=(T[2]+Bt[2])/2,my=(T[3]+Bt[3])/2;c.beginPath();c.moveTo(mx+dir*1.2,my-3.4);c.lineTo(mx+dir*1.2,my+1);c.arc(mx-dir*.4,my+1,1.6,0,Math.PI,dir<0);hA_S(c,K.mark,1.3)}

/* ---------- the harpoon (lying in a gun, or flying): the tip at x1, along +x; x0 the line's eye ---------- */
function hA_harpPath(c,x0,x1){const h=x1-10.6;c.moveTo(x1,0);c.lineTo(x1-6,-2.4);c.lineTo(h,-5);c.lineTo(x1-7.9,-1.2);c.lineTo(x1-11.5,-1);c.lineTo(x0,-1);c.lineTo(x0,1);c.lineTo(x1-11.5,1);c.lineTo(x1-7.9,1.2);c.lineTo(h,5);c.lineTo(x1-6,2.4);c.closePath()}
function hA_harp(c,K,x0,x1){c.beginPath();hA_harpPath(c,x0,x1);c.moveTo(x0+.4,0);c.arc(x0-1.4,0,1.8,0,TAU);hA_S(c,OUT,2.2);
  c.beginPath();hA_harpPath(c,x0,x1);hA_F(c,K.harp);
  c.beginPath();c.moveTo(x1-.8,-.3);c.lineTo(x1-6,-2.1);c.lineTo(x1-9.6,-4.1);c.lineTo(x1-7.6,-.7);c.closePath();c.rect(x0+.5,-.8,x1-12.6-x0,.6);hA_F(c,K.harpL);
  c.beginPath();c.arc(x0-1.4,0,1.8,0,TAU);hA_S(c,K.harpD,1.1)}
/* ================= the living world ================= */
const HA_LX={gunI:'#4a5060',gunIL:'#8d97aa',chain:'#5d6578',chainL:'#a9b1c2',bronze:'#b88a3e',bronzeL:'#e8c070',bronzeD:'#7a5a26',net:'#efe6cf',netD:'#b7a985',float:'#c8443a',
  bone:'#efe6cf',boneD:'#c9bd9c',ban:'#5aa7dc',banD:'#3b7fb5'};
Object.assign(HA_L,HA_LX);

/* a round deck at y (its top) with a rail rh high: 'back' (the deck and the far half of the rail) or 'front' (the near half) */
function hA_deck(c,K,y,rx,ry,th,rh,part,iron){
  if(part==='back'){
    c.beginPath();c.ellipse(0,y,rx,ry,0,0,Math.PI);c.lineTo(-rx,y+th);c.ellipse(0,y+th,rx,ry,0,Math.PI,0,true);c.closePath();hA_FS(c,K.wdD,1.4);
    c.beginPath();c.ellipse(0,y,rx,ry,0,0,TAU);hA_FS(c,K.wd,1.4);
    c.save();c.beginPath();c.ellipse(0,y,rx-.6,ry-.5,0,0,TAU);c.clip();hA_lines(c,[-rx,y-ry*.4,rx,y-ry*.4,-rx,y+ry*.15,rx,y+ry*.15,-rx,y+ry*.7,rx,y+ry*.7],K.grain,.9);c.restore();
    if(rh){const L=[];for(const th2 of[-2.5,-1.57,-.64]){const x=rx*Math.cos(th2),yy=y+ry*Math.sin(th2);L.push(x,yy,x,yy-rh)}hA_beams(c,L,1.5,iron?K.ironD:K.wdD);
      c.beginPath();c.ellipse(0,y-rh,rx,ry,0,Math.PI,TAU);hA_S(c,OUT,3.4);hA_S(c,iron?K.iron:K.wd,1.7)}}
  else if(rh){const L=[];for(const th2 of[2.75,1.95,1.18,.4]){const x=rx*Math.cos(th2),yy=y+ry*Math.sin(th2);L.push(x,yy,x,yy-rh)}hA_beams(c,L,1.6,iron?K.iron:K.wd);
    c.beginPath();c.ellipse(0,y-rh,rx,ry,0,0,Math.PI);hA_S(c,OUT,3.6);hA_S(c,iron?K.iron:K.wd,1.9);
    c.beginPath();c.ellipse(0,y-rh-.5,rx-.4,ry-.4,0,.3,2.2);hA_S(c,iron?K.ironL:K.wdL,.8)}}
/* a timber mast from y0 up to y1, w0/w1 its half widths, iron bands at ys */
function hA_mast(c,K,y0,y1,w0,w1,ys){c.beginPath();c.moveTo(-w0,y0);c.lineTo(w0,y0);c.lineTo(w1,y1);c.lineTo(-w1,y1);c.closePath();hA_FS(c,K.wd,1.5);
  c.beginPath();c.moveTo(w0*.18,y0-.4);c.lineTo(w0-.3,y0-.4);c.lineTo(w1-.2,y1+.4);c.lineTo(w1*.15,y1+.4);c.closePath();hA_F(c,'rgba(70,35,10,.25)');
  hA_lines(c,[-w0+1.2,y0-3,-w1+.8,y1+2],K.wdL,1);hA_lines(c,[-w0*.2,y0-6,-w0*.1,y0-16,w0*.1,(y0+y1)/2,w1*.1,y1+8],K.grain,.8);
  const B=[];for(const y of ys){const w=lerp(w0,w1,(y-y0)/(y1-y0))+.4;B.push([-w,y-1.3,w,y-1.3,w,y+1.3,-w,y+1.3])}hA_polys(c,B,K.iron,OUT,1.1)}
/* a chain from (x0,y0) to (x1,y1): an iron line with links marked on it */
function hA_chainLine(c,K,x0,y0,x1,y1,w){w=w||2.2;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);hA_S(c,OUT,w+2);hA_S(c,K.chain,w);c.save();c.setLineDash([2.2,2]);hA_S(c,K.chainL,w*.55);c.restore()}
/* a door under a round arch, its foot at y0 */
function hA_door(c,K,x,y0,w,h){c.beginPath();c.moveTo(x-w-1.4,y0);c.lineTo(x-w-1.4,y0-h+w);c.arc(x,y0-h+w,w+1.4,Math.PI,0);c.lineTo(x+w+1.4,y0);c.closePath();hA_FS(c,K.stD,1.3);
  c.beginPath();c.moveTo(x-w,y0);c.lineTo(x-w,y0-h+w);c.arc(x,y0-h+w,w,Math.PI,0);c.lineTo(x+w,y0);c.closePath();hA_FS(c,K.door||'#6b4526',1.1);
  hA_lines(c,[x-w*.33,y0-.5,x-w*.33,y0-h+1.6,x+w*.33,y0-.5,x+w*.33,y0-h+1.6],'rgba(40,20,10,.45)',.9);hA_lines(c,[x-w+.4,y0-3.4,x+w-.4,y0-3.4,x-w+.4,y0-h+w,x+w-.4,y0-h+w],K.iron,1.3);hA_ells(c,[[x+w*.5,y0-h*.45,.8]],K.gold)}
/* the gunner's place: the gun, his arms to its grips */
function hA_man1(c,K,x,y,s,id){tw_still(c,id+(s>0?'R':'L'),c=>hA_man(c,K,x,y,s,'body'))}

/* --- L1 the Harpoon post: a heavy crossbow on a swivel in its own frame (the pivot at the origin, +x along the aim);
   ck how far the string is drawn back (1 cocked), hp the harpoon sliding into its groove (0 none .. 1 in place) --- */
function hA_gun1(c,K,fire,ck,hp,t){const bd=1.2+2.6*ck,tx=10.4-bd,nx=lerp(tx-.3,-3.4,ck)+(fire>.05?Math.sin(t*95)*fire*1.6:0);
  c.translate(-fire*3.2,0);
  c.beginPath();c.moveTo(tx,-9.4);c.quadraticCurveTo(12.2,-4.8,11.6,0);c.quadraticCurveTo(12.2,4.8,tx,9.4);hA_S(c,OUT,5.4);hA_S(c,K.iron,3.2);
  c.beginPath();c.moveTo(tx+.8,-8.4);c.quadraticCurveTo(11.4,-4.6,10.9,-1.4);hA_S(c,K.ironL,1);
  c.beginPath();c.moveTo(tx,-9);c.lineTo(nx,0);c.lineTo(tx,9);hA_S(c,K.str,1);
  c.beginPath();c.moveTo(-8.6,-2.5);c.lineTo(14.4,-1.9);c.lineTo(16.4,-.6);c.lineTo(16.4,1.7);c.lineTo(14.4,2.3);c.lineTo(-8.6,3);c.lineTo(-10.4,1.3);c.lineTo(-10.4,-1.3);c.closePath();hA_FS(c,K.gun,1.4);
  c.beginPath();c.moveTo(-10,1);c.lineTo(16.2,.6);c.lineTo(16.2,1.7);c.lineTo(14.4,2.3);c.lineTo(-8.6,3);c.lineTo(-10.2,1.6);c.closePath();hA_F(c,'rgba(60,30,10,.3)');
  hA_lines(c,[-7.6,-1.4,13.6,-1.1],K.gunL,.8);
  hA_lines(c,[-4.4,-2.7,-4.4,3.2,8.6,-2.2,8.6,2.7],OUT,2.6);hA_lines(c,[-4.4,-2.7,-4.4,3.2,8.6,-2.2,8.6,2.7],K.ironL,1.2);
  hA_beams(c,[-10.6,-5.2,-10.6,5.6],2.4,K.wdD);
  if(hp>0){c.save();c.translate(-(1-hp)*11,0);hA_harp(c,K,-5.5,30);c.restore()}
  c.beginPath();c.arc(0,0,2.4,0,TAU);hA_FS(c,K.iron,1.1)}
function hA_gunAt(c,K,P,S,gun,man){const a=S.a,ca=Math.cos(a),fl=ca<0?-1:1;c.save();c.translate(P[0],P[1]);c.rotate(a);c.scale(1,fl);c.lineCap='round';c.lineJoin='round';gun(c);c.restore();
  if(man){const r=-S.fire*(man.rec||3.2),g0=hA_at(P,a,man.gx+r,man.gy0),g1=hA_at(P,a,man.gx+r,man.gy1),near=man.s>0?(g0[0]<g1[0]?g1:g0):(g0[0]<g1[0]?g0:g1),far=near===g0?g1:g0;hA_man(c,K,man.x,man.y,man.s,'arms',far,near,0)}}

function hA_post1Back(c,K){c.lineCap='round';c.lineJoin='round';
  hA_lines(c,[-15,-50,-22.5,-7,15,-50,22.5,-7],OUT,2.6);hA_lines(c,[-15,-50,-22.5,-7,15,-50,22.5,-7],K.rope,1.3);
  {const L=[];for(let y=-14;y>-48;y-=5.6){const u=(y+7)/-43,x0=lerp(-22.5,-15,u)+.6,x1=lerp(-3.4,-2.6,(y+9)/-43)-.4;L.push(x0,y,x1,y+.6)}hA_lines(c,L,K.ropeD,1)}
  hA_stoneDrum(c,K,0,-9,21,19.5,.27,2,7);
  hA_ells(c,[[-21.6,-9.6,1.9,2.3],[21.6,-9.6,1.9,2.3]],K.wdD,OUT,1.1);
  hA_beams(c,[-12.5,-10,-2.8,-27,12.5,-10,2.8,-27],3,K.wd2,K.wdL);
  hA_mast(c,K,-8,-52,3.7,2.8,[-17,-30,-43]);
  hA_lines(c,[3,-37.4,6.4,-37.8],OUT,2.6);hA_ells(c,[[7.6,-31.4,3.6,5.2,.15],[6.6,-31,2.9,4.6,-.1]],null,OUT,3.4);hA_ells(c,[[7.6,-31.4,3.6,5.2,.15],[6.6,-31,2.9,4.6,-.1]],null,K.rope,1.7);
  hA_lines(c,[9.8,-27,10.6,-22.4],OUT,2.8);hA_lines(c,[9.8,-27,10.6,-22.4],K.rope,1.3);
  hA_beams(c,[-2.6,-40,-13,-48.6,2.6,-40,13,-48.6],2,K.wdD);
  hA_lines(c,[-7.2,-48.6,-7.2,-46],OUT,1.6);c.beginPath();c.ellipse(-7.2,-43.8,2.2,3,0,0,TAU);hA_FS(c,K.wdD,1.1);hA_ells(c,[[-7.2,-43.8,.8]],K.iron);
  hA_lines(c,[-8.6,-42,-14.6,-15.6],OUT,2.6);hA_lines(c,[-8.6,-42,-14.6,-15.6],K.rope,1.3);
  hA_deck(c,K,-52,17,4.6,3.6,6,'back');
  hA_beams(c,[-12,-53.5,-12,-87],1.8,K.wdD,K.wdL);hA_ells(c,[[-12,-88,1.7]],K.gold,OUT,1);
  rr(c,1,-62,4.6,10.4,1.2);hA_FS(c,K.wd2,1.2);rr(c,.4,-63,5.8,2.6,1);hA_FS(c,K.iron,1)}
/* the windlass at the foot (still); the crank turns (live) */
function hA_wl1(c,K){c.lineCap='round';c.lineJoin='round';
  hA_beams(c,[-30,1,-26.5,-11,-23,1,-26.5,-11,-12,1,-8.5,-11,-5,1,-8.5,-11],2.2,K.wdD,K.wdL);
  rr(c,-26,-15.4,17.2,8.8,2);hA_FS(c,K.wd,1.3);
  c.save();rr(c,-26,-15.4,17.2,8.8,2);c.clip();hA_lines(c,[-24,-15.6,-21.4,-6.4,-21,-15.6,-18.4,-6.4,-18,-15.6,-15.4,-6.4,-15,-15.6,-12.4,-6.4,-12,-15.6,-9.4,-6.4],K.rope,1.6);
  c.fillStyle='rgba(60,30,10,.22)';c.fillRect(-27,-10.2,20,4);c.fillStyle='rgba(255,240,210,.28)';c.fillRect(-27,-15,20,1.6);c.restore();
  hA_ells(c,[[-26.8,-11,1.6,4.4],[-8.2,-11,1.6,4.4]],K.wdD,OUT,1.2)}
function hA_crank(c,K,x,y,ax,R,cr){const hy=y+R*Math.cos(cr);hA_lines(c,[ax,y,ax,hy,ax,hy,x,hy],OUT,3.2);hA_lines(c,[ax,y,ax,hy],K.iron,1.6);hA_lines(c,[ax,hy,x,hy],K.wdD,1.8);hA_ells(c,[[ax,y,1.3]],K.iron,OUT,.9);return hy}
/* a man at a crank or a wheel: his body still unless he strains at it (lean), his arms live */
const hA_leanK=p=>p<.15?0:p<.6?1:2,HA_LEAN=[0,.3,.55];
function hA_cranker(c,K,x,f,id,H0,H1,pull){const k=hA_leanK(pull),ln=HA_LEAN[k];tw_still(c,id+k,c=>hA_man(c,K,x,0,f,'body',null,null,ln));hA_man(c,K,x,0,f,'arms',H0,H1,ln)}

function hA_L1(c,st,K){const S=hA_state(st,1),P=HA_PIV[1],s=S.a>-1.85?1:-1,t=S.t,gx=P[0]-8.4*s;
  tw_still(c,'hA1b',c=>hA_post1Back(c,K));
  hA_man1(c,K,gx,-52,s,'hA1g');
  hA_gunAt(c,K,P,S,c=>hA_gun1(c,K,S.fire,clamp(S.load/.55,0,1),clamp((S.load-.72)/.28,0,1),t),{x:gx,y:-52,s,gx:-10.4,gy0:-4.4,gy1:4.6});
  tw_still(c,'hA1f',c=>hA_deck(c,K,-52,17,4.6,3.6,6,'front'));
  hA_pennant(c,K,-12,-86.5,t,-1,22,7.5);
  tw_still(c,'hA1w',c=>hA_wl1(c,K));
  const hy=hA_crank(c,K,-31.4,-11,-28.2,4.6,S.crank);
  hA_cranker(c,K,-36.5,1,'hA1m',[-30.2,hy],[-31.6,hy+.4],S.pull)}

/* --- L2 the Chain windlass: an iron harpoon gun on a geared swivel; the harpoon slides out of the muzzle as it is loaded --- */
function hA_gun2(c,K,fire,hp,t){c.translate(-fire*3.8,0);
  if(hp>0){c.save();c.translate(-(1-hp)*16,0);hA_harp(c,K,6,35);c.restore()}
  hA_beams(c,[-6,2,-13,5.8],1.9,K.iron);hA_beams(c,[-12.6,5.6,-17.6,8.2],2.8,K.wdD,K.wdL);
  c.beginPath();c.moveTo(-6,-4.1);c.lineTo(14.4,-3.2);c.lineTo(14.8,-4.3);c.lineTo(18.6,-4.3);c.lineTo(18.6,4.3);c.lineTo(14.8,4.3);c.lineTo(14.4,3.2);c.lineTo(-6,4.1);c.quadraticCurveTo(-8.8,0,-6,-4.1);c.closePath();hA_FS(c,K.gunI,1.5);
  c.beginPath();c.moveTo(-5.6,1.4);c.lineTo(14.4,1.1);c.lineTo(14.4,3.2);c.lineTo(-6,4.1);c.quadraticCurveTo(-7.6,2.6,-5.6,1.4);c.closePath();hA_F(c,'rgba(10,10,30,.35)');
  hA_lines(c,[-4.2,-2.7,13.8,-2.1,15.4,-3.1,18,-3.1],K.gunIL,1.1);
  hA_lines(c,[-1.6,-4,-1.6,4,6.8,-3.7,6.8,3.7],OUT,1.4);
  hA_ells(c,[[-9,0,2.3]],K.gunI,OUT,1.2);
  c.beginPath();c.ellipse(18.6,0,1.1,3,0,0,TAU);hA_F(c,'#141018');
  c.beginPath();c.arc(0,0,2.8,0,TAU);hA_FS(c,K.gunIL,1.1)}
function hA_gear(c,K,x,y,r,n,a){c.beginPath();for(let i=0;i<n*2;i++){const a0=a+i*Math.PI/n,a1=a+(i+1)*Math.PI/n,R=i%2?r-2.2:r;c.lineTo(x+Math.cos(a0+.07)*R,y+Math.sin(a0+.07)*R);c.lineTo(x+Math.cos(a1-.07)*R,y+Math.sin(a1-.07)*R)}c.closePath();hA_FS(c,K.iron,1.2);
  c.beginPath();c.arc(x,y,r-4,0,TAU);hA_S(c,K.ironD,1.2)}
function hA_smoke(c,P,a,m,fire,col){if(fire<.05)return;const u=1-fire,ca=Math.cos(a),sa=Math.sin(a),mx=P[0]+ca*m,my=P[1]+sa*m;c.globalAlpha=Math.min(1,fire*1.6)*.8;
  c.beginPath();for(let i=0;i<4;i++){const d=3+i*4.2*(.4+u),r=(2.6+i*1.2)*(.6+u*.9);const x=mx+ca*d+Math.sin(i*2.1)*2*u,y=my+sa*d-u*(6+i*3);c.moveTo(x+r,y);c.arc(x,y,r,0,TAU)}hA_F(c,col||'#e9e5dc');c.globalAlpha=1;
  if(fire>.55)glow(c,mx+ca*2,my+sa*2,10*fire,'255,210,120',(fire-.55)*1.6)}
function hA_wind2Back(c,K){c.lineCap='round';c.lineJoin='round';
  hA_lines(c,[-16,-64,-21.5,-22,16,-64,21.5,-22],OUT,2.6);hA_lines(c,[-16,-64,-21.5,-22,16,-64,21.5,-22],K.rope,1.3);
  hA_stoneDrum(c,K,0,-22,23,21.5,.27,3,8);
  hA_door(c,K,6,4,4.4,14);
  hA_beams(c,[-14.5,-25,-3.8,-43,14.5,-25,3.8,-43],3.4,K.wd2,K.wdL);
  hA_beams(c,[-14.5,-25,-3.8,-43,14.5,-25,3.8,-43],.9,K.iron);
  hA_mast(c,K,-20,-68,4.6,3.4,[-31,-44,-57]);
  hA_beams(c,[-3.2,-55,-14,-65,3.2,-55,14,-65],2.2,K.wdD);
  c.beginPath();c.ellipse(-9.4,-58.6,2.6,3.4,0,0,TAU);hA_FS(c,K.iron,1.1);hA_ells(c,[[-9.4,-58.6,1]],K.ironL);
  hA_chainLine(c,K,-11,-56,-23,-29,2.4);
  hA_deck(c,K,-68,18,4.8,3.8,6.4,'back',true);
  hA_beams(c,[-13,-69.5,-13,-102],1.9,K.wdD,K.wdL);hA_ells(c,[[-13,-103,1.8]],K.gold,OUT,1);
  rr(c,2,-79,5.2,12,1.4);hA_FS(c,K.ironD,1.2);rr(c,1.2,-77,6.8,2.4,1);hA_FS(c,K.iron,1)}
/* the great windlass: a reel seen end on, the chain wound on it (still); its spokes and handle turn (live) */
const HA_R2=[-25,-16,11.5];
function hA_reelBack(c,K,R){const x=R[0],y=R[1],r=R[2];c.lineCap='round';c.lineJoin='round';
  hA_beams(c,[x-9,1,x,y,x+9,1,x,y],2.6,K.wdD,K.wdL);hA_beams(c,[x-6,-4,x+6,-4],1.8,K.wdD);
  c.beginPath();c.arc(x,y,r,0,TAU);hA_FS(c,K.wdDk,1.5);
  c.beginPath();c.arc(x,y,r*.62,0,TAU);hA_S(c,OUT,r*.5+1.6);hA_S(c,K.chain,r*.5);c.save();c.setLineDash([2.4,1.8]);c.beginPath();c.arc(x,y,r*.5,0,TAU);hA_S(c,K.chainL,1.3);c.beginPath();c.arc(x,y,r*.76,0,TAU);hA_S(c,K.chainL,1.3);c.restore();
  c.beginPath();c.arc(x,y,r,0,TAU);c.arc(x,y,r-2.2,0,TAU,true);hA_FS(c,K.wd,1.2);c.beginPath();c.arc(x,y,r-.9,Math.PI*1.05,Math.PI*1.6);hA_S(c,K.wdL,.9)}
function hA_reelSpokes(c,K,R,cr,n){const x=R[0],y=R[1],r=R[2]-1.6,L=[];for(let i=0;i<n;i++){const a=cr+i*TAU/n;L.push(x+Math.cos(a)*2.4,y+Math.sin(a)*2.4,x+Math.cos(a)*r,y+Math.sin(a)*r)}hA_lines(c,L,OUT,3.4);hA_lines(c,L,K.wd2,1.8)}
function hA_reelHub(c,K,R){c.beginPath();c.arc(R[0],R[1],3.2,0,TAU);hA_FS(c,K.iron,1.2);hA_ells(c,[[R[0]-.8,R[1]-.8,1]],K.ironL)}
function hA_reelHandle(c,K,R,cr,hr){const x=R[0]+Math.cos(cr)*hr,y=R[1]+Math.sin(cr)*hr;hA_lines(c,[R[0],R[1],x,y],OUT,3.4);hA_lines(c,[R[0],R[1],x,y],K.iron,1.7);hA_ells(c,[[x,y,1.9]],K.wdD,OUT,1);return[x,y]}

function hA_L2(c,st,K){const S=hA_state(st,2),P=HA_PIV[2],s=S.a>-1.85?1:-1,t=S.t,gx=P[0]-8.8*s;
  tw_still(c,'hA2b',c=>hA_wind2Back(c,K));
  hA_man1(c,K,gx,-68,s,'hA2g');
  hA_gear(c,K,P[0],P[1]+.5,7.2,10,S.a*2.2);
  hA_gunAt(c,K,P,S,c=>hA_gun2(c,K,S.fire,clamp((S.load-.7)/.3,0,1),t),{x:gx,y:-68,s,gx:-16.4,gy0:7,gy1:8.6,rec:3.8});
  hA_smoke(c,P,S.a,P[2]+2,S.fire);
  tw_still(c,'hA2f',c=>hA_deck(c,K,-68,18,4.8,3.8,6.4,'front',true));
  hA_pennant(c,K,-13,-101.5,t,-1,24,8);
  const R=HA_R2;tw_still(c,'hA2r',c=>hA_reelBack(c,K,R));hA_reelSpokes(c,K,R,S.crank,6);tw_still(c,'hA2h',c=>hA_reelHub(c,K,R));
  const H=hA_reelHandle(c,K,R,S.crank+.4,6.6);
  hA_cranker(c,K,-37,1,'hA2m',[H[0]-.6,H[1]+.3],[H[0]+.4,H[1]-.2],S.pull)}

/* --- L3a the Dragon hook: a great arbalest on a turntable, a barbed hook in it; a crane jib, a counterweight, a winch wheel, a wyvern's skull --- */
function hA_hookPath(c,x0,x1){c.moveTo(x0,0);c.lineTo(x1,0);c.arc(x1,-5.4,5.4,Math.PI*.5,-Math.PI*.62,true)}
function hA_hook(c,K,x0,x1){const tx=x1+Math.cos(-Math.PI*.62)*5.4,ty=-5.4+Math.sin(-Math.PI*.62)*5.4;
  c.beginPath();hA_hookPath(c,x0,x1);hA_S(c,OUT,5.6);
  hA_polys(c,[[tx-1.6,ty+.6,tx-3,ty+5.4,tx+1.8,ty+1.6],[x1+3.6,-1.4,x1+8.2,3,x1+3.8,2.2],[x1-.4,2,x1-3.6,5.4,x1+2.2,2.4]],K.harpD,OUT,1.4);
  c.beginPath();hA_hookPath(c,x0,x1);hA_S(c,K.harp,3.4);
  c.beginPath();c.moveTo(x0+1,-.8);c.lineTo(x1,-.8);c.arc(x1,-5.4,4.6,Math.PI*.5,0,true);hA_S(c,K.harpL,.9);
  c.beginPath();c.arc(x0-2,0,2.4,0,TAU);hA_S(c,OUT,3);hA_S(c,K.harpD,1.4)}
function hA_gun3(c,K,fire,ck,hp,t){const bd=1.4+2.8*ck,tx=15.2-bd,nx=lerp(tx-.3,-5.4,ck)+(fire>.05?Math.sin(t*90)*fire*1.8:0);
  c.translate(-fire*3.4,0);
  c.beginPath();c.moveTo(tx,-11.4);c.quadraticCurveTo(17.2,-5.6,16.6,0);c.quadraticCurveTo(17.2,5.6,tx,11.4);hA_S(c,OUT,6.4);hA_S(c,K.iron,4);
  c.beginPath();c.moveTo(tx+1,-10.2);c.quadraticCurveTo(16.2,-5.2,15.8,-1.4);hA_S(c,K.ironL,1.1);
  hA_ells(c,[[tx,-11.4,2],[tx,11.4,2]],K.gold,OUT,1.1);
  c.beginPath();c.moveTo(tx,-11);c.lineTo(nx,0);c.lineTo(tx,11);hA_S(c,K.str,1.2);
  c.beginPath();c.moveTo(-13,-3.2);c.lineTo(19,-2.4);c.lineTo(21.4,-.8);c.lineTo(21.4,2);c.lineTo(19,2.8);c.lineTo(-13,3.8);c.lineTo(-15,1.6);c.lineTo(-15,-1.6);c.closePath();hA_FS(c,K.gun,1.5);
  c.beginPath();c.moveTo(-14.6,1.2);c.lineTo(21.2,.8);c.lineTo(21.2,2);c.lineTo(19,2.8);c.lineTo(-13,3.8);c.lineTo(-14.8,1.8);c.closePath();hA_F(c,'rgba(60,30,10,.3)');
  hA_lines(c,[-12,-1.9,18,-1.5],K.gunL,.9);
  hA_lines(c,[-7,-3.4,-7,4,4,-3,4,3.6,12.6,-2.7,12.6,3.3],OUT,2.8);hA_lines(c,[-7,-3.4,-7,4,4,-3,4,3.6,12.6,-2.7,12.6,3.3],K.gold,1.3);
  c.beginPath();c.arc(-12.4,0,4.2,0,TAU);hA_FS(c,K.wdD,1.3);hA_lines(c,[-12.4-3.8*Math.cos(t*0+ck*3),-3.8*Math.sin(ck*3),-12.4+3.8*Math.cos(ck*3),3.8*Math.sin(ck*3)],K.iron,1.4);
  if(hp>0){c.save();c.translate(-(1-hp)*12,0);hA_hook(c,K,-3,27);c.restore()}
  c.beginPath();c.arc(0,0,2.8,0,TAU);hA_FS(c,K.iron,1.2)}
/* the wyvern's skull nailed to the tower: in profile, the snout to the left, two horns swept back, fangs, iron spikes through it */
function hA_wyvSkull(c,K,x,y,sc){c.save();c.translate(x,y);c.scale(sc,sc);c.lineJoin='round';
  hA_polys(c,[[5,-7.6,13,-15.4,23,-15.6,14.6,-11.6,9.6,-4.2],[9.6,-3,17.4,-6.4,24,-4,16.4,-2.8,11,.8]],K.boneD,OUT,1.2);
  c.beginPath();c.moveTo(-16,-.4);c.quadraticCurveTo(-16.4,-3.2,-12,-3.8);c.lineTo(-4,-5.6);c.quadraticCurveTo(1,-10.4,7,-9.2);c.quadraticCurveTo(12.6,-8,13,-3);c.quadraticCurveTo(12.4,1.8,8,2.8);c.lineTo(-2,2.2);c.lineTo(-15,1.6);c.closePath();hA_FS(c,K.bone,1.4);
  c.beginPath();c.moveTo(-14,2.4);c.lineTo(4,2.8);c.quadraticCurveTo(7,5,3.4,6.8);c.lineTo(-11.6,5.2);c.closePath();hA_FS(c,K.boneD,1.2);
  hA_polys(c,[[-13.4,1.6,-12.6,4.6,-11.8,1.7],[-9.6,1.8,-8.8,5.2,-8,1.9],[-5.6,2,-4.8,5,-4,2],[-11,5,-10.2,2.6,-9.4,5],[-7,5.4,-6.2,3,-5.4,5.6]],'#fff6e0',OUT,.7);
  hA_polys(c,[[-4,-5.4,-2.6,-8.6,-1,-6.4],[1,-8.6,2.6,-12,4,-9.2],[6.4,-9.2,8.6,-12.2,9.4,-8.6]],K.boneD,OUT,1);
  c.beginPath();c.ellipse(3.4,-3.6,3.1,2.5,-.25,0,TAU);c.moveTo(-12.2,-1.2);c.ellipse(-12.8,-1.2,1,.7,0,0,TAU);hA_F(c,'#2b2130');
  hA_lines(c,[-9,-3.4,-1,-4.6,0,-.4,7,.4],K.boneD,.8);
  hA_ells(c,[[3.4,-3.6,1.2],[8.6,-1.4,1.1],[-7.4,-.6,1]],K.iron,OUT,.8);
  c.restore()}
const HA_T3=-72;   /* the tower's top (under the parapet); the turntable is at HA_T3-10 */
function hA_tower3(c,K){c.lineCap='round';c.lineJoin='round';const T=HA_T3;
  hA_beams(c,[-14.8,T+12,-23.8,T-26],2.2,K.wdD);
  c.beginPath();c.moveTo(16.5,0);c.lineTo(23,-3.6);c.lineTo(21.2,T-3.2);c.lineTo(15.1,T);c.closePath();hA_FS(c,K.stD,1.5);
  c.beginPath();c.moveTo(-16.5,0);c.lineTo(16.5,0);c.lineTo(15.1,T);c.lineTo(-15.1,T);c.closePath();hA_FS(c,K.st,1.6);
  c.save();c.beginPath();c.moveTo(-16.5,0);c.lineTo(16.5,0);c.lineTo(15.1,T);c.lineTo(-15.1,T);c.closePath();c.clip();
  c.fillStyle=K.light;c.fillRect(-18,T-2,4.4,-T+4);c.fillStyle='rgba(45,45,95,.1)';c.fillRect(6,T-2,12,-T+4);
  const m=[];let r=0;for(let y=-6.5;y>T;y-=6.5,r++){m.push(-17,y,17,y);for(let x=-14+(r%2)*5;x<16;x+=10)m.push(x,y,x,y+6.5)}hA_lines(c,m,K.mort,1.1);c.restore();
  {const m=[];for(let y=-6.5;y>T-1;y-=6.5){const k=y/T;m.push(lerp(16.5,15.1,k),y,lerp(23,21.2,k),y-3.4)}hA_lines(c,m,K.mort,1.1)}
  hA_door(c,K,0,0,5.2,15);
  {const C=[];for(let x=-15;x<15;x+=5)C.push([x+.6,T,x+4.4,T,x+4,T-4,x+1,T-4]);hA_polys(c,C,K.stD,OUT,1.1)}
  c.beginPath();c.moveTo(-18.6,T-4);c.lineTo(18.6,T-4);c.lineTo(18.6,T-10);c.lineTo(-18.6,T-10);c.closePath();hA_FS(c,K.st,1.4);
  c.beginPath();c.moveTo(18.6,T-4);c.lineTo(24.4,T-7.2);c.lineTo(24.4,T-13);c.lineTo(18.6,T-10);c.closePath();hA_FS(c,K.stD,1.3);
  c.beginPath();c.moveTo(-18.6,T-10);c.lineTo(18.6,T-10);c.lineTo(24.4,T-13);c.lineTo(-12.8,T-13);c.closePath();hA_FS(c,K.stT,1.3);
  hA_lines(c,[-11,T-4,-11,T-10,-3,T-4,-3,T-10,5,T-4,5,T-10,13,T-4,13,T-10],K.mort,1);
  c.beginPath();c.ellipse(4,T-11.6,10.5,2.6,0,0,TAU);hA_FS(c,K.iron,1.2);
  /* the jib: a long timber boom leaning out over the left, a block at its head */
  const J0=[-12,T-10],J1=[-33,T-41];hA_beams(c,[J0[0],J0[1],J1[0],J1[1]],4,K.wd,K.wdL);
  {const B=[];for(const u of[.25,.62]){const x=lerp(J0[0],J1[0],u),y=lerp(J0[1],J1[1],u);B.push(x-2.6,y-1.6,x+2.6,y+1.8)}hA_lines(c,B,OUT,3);hA_lines(c,B,K.iron,1.5)}
  c.beginPath();c.ellipse(J1[0]-.6,J1[1]+1,3,3.6,0,0,TAU);hA_FS(c,K.wdD,1.2);hA_ells(c,[[J1[0]-.6,J1[1]+1,1.1]],K.iron)}
function hA_skullBan(c,K){hA_wyvSkull(c,K,1,-42,1.05)}
/* the winch at the foot: a great wheel seen end on, its chain up the tower's side */
const HA_R3=[31,-16,12.5];
function hA_winch3Back(c,K){hA_chainLine(c,K,23.6,-24,19.9,HA_T3-4,2.4);hA_reelBack(c,K,HA_R3)}
/* the counterweight on its chain from the jib's head (it sinks as the crew hauls) */
function hA_cweight(c,K,y,sw){const x0=-33.6,y0=HA_T3-39,x=x0+sw;hA_chainLine(c,K,x0,y0,x,y-6,2);rr(c,x-5,y-6,10,12,1.6);hA_FS(c,K.stD,1.3);hA_lines(c,[x-5,y-2.4,x+5,y-2.4,x-5,y+2.6,x+5,y+2.6],OUT,2.6);hA_lines(c,[x-5,y-2.4,x+5,y-2.4,x-5,y+2.6,x+5,y+2.6],K.iron,1.3);
  hA_ells(c,[[x,y-7,1.6]],null,OUT,1.2)}
function hA_banner(c,K,x,y,t,w,h){const s=Math.sin(t*2.2)*.8;c.beginPath();c.moveTo(x-w,y);c.lineTo(x+w,y);c.lineTo(x+w+s*.4,y+h);c.lineTo(x+s,y+h-w*.7);c.lineTo(x-w+s*.4,y+h);c.closePath();hA_FS(c,K.ban,1.3);
  c.beginPath();c.moveTo(x+w*.3,y+.6);c.lineTo(x+w-.6,y+.6);c.lineTo(x+w-.4+s*.4,y+h-1.4);c.lineTo(x+w*.4+s*.7,y+h-w*.62);c.closePath();hA_F(c,'rgba(20,40,90,.25)');
  hA_lines(c,[x-w-1.4,y,x+w+1.4,y],OUT,3.2);hA_lines(c,[x-w-1.4,y,x+w+1.4,y],K.gold,1.6);
  c.beginPath();const mx=x+s*.4,my=y+h*.42;c.moveTo(mx+1.6,my-5);c.lineTo(mx+1.6,my+1.6);c.arc(mx-.6,my+1.6,2.2,0,Math.PI*1.1);c.moveTo(mx-2.8,my+1.4);c.lineTo(mx-2.2,my-.6);hA_S(c,K.penW,1.6)}

function hA_L3(c,st,K){const S=hA_state(st,3),P=HA_PIV[3],s=S.a>-1.85?1:-1,t=S.t,gx=P[0]-9.6*s,top=HA_T3-13;
  {const k=Math.round(S.pull*4);tw_still(c,'hA3w'+k,c=>hA_cweight(c,K,-52+k*2.25,0))}
  tw_still(c,'hA3b',c=>{hA_winch3Back(c,K);hA_tower3(c,K);hA_skullBan(c,K);hA_banner(c,K,0,HA_T3-2.5,0,6.4,21)});
  hA_man1(c,K,gx,top+1.5,s,'hA3g');
  hA_gunAt(c,K,P,S,c=>hA_gun3(c,K,S.fire,clamp(S.load/.55,0,1),clamp((S.load-.72)/.28,0,1),t),{x:gx,y:top+1.5,s,gx:-15,gy0:-3,gy1:3,rec:3.4});
  const R=HA_R3;hA_reelSpokes(c,K,R,S.crank*.7,8);tw_still(c,'hA3h',c=>hA_reelHub(c,K,R));
  const a=S.crank*.7+Math.PI*.9,H=[R[0]+Math.cos(a)*10.6,R[1]+Math.sin(a)*10.6];hA_ells(c,[[H[0],H[1],1.7]],K.wdD,OUT,1);
  hA_cranker(c,K,47,-1,'hA3m',[H[0]+.6,H[1]-.4],[H[0]-.4,H[1]+.6],S.pull)}

/* --- L3b the Net loft: a bell-mouthed net mortar on the loft's top floor; the folded net shows in its mouth when it is loaded --- */
function hA_gun4(c,K,fire,hp,t){c.translate(-fire*2.8,0);
  c.beginPath();c.moveTo(-8,-5);c.quadraticCurveTo(3,-5.2,8,-7);c.quadraticCurveTo(11.6,-8.6,13,-9.6);c.lineTo(13,9.6);c.quadraticCurveTo(11.6,8.6,8,7);c.quadraticCurveTo(3,5.2,-8,5);c.quadraticCurveTo(-10.6,0,-8,-5);c.closePath();hA_FS(c,K.bronze,1.6);
  c.beginPath();c.moveTo(-7,1.8);c.quadraticCurveTo(3,2,8,3.6);c.quadraticCurveTo(11.6,6,13,9.6);c.quadraticCurveTo(11.6,8.6,8,7);c.quadraticCurveTo(3,5.2,-8,5);c.quadraticCurveTo(-9.4,3.6,-7,1.8);c.closePath();hA_F(c,'rgba(80,40,10,.35)');
  hA_lines(c,[-6,-3.4,6,-4.6,8.6,-5.6,12,-7.6],K.bronzeL,1.1);
  hA_lines(c,[-2,-5,-2,5,5,-5.8,5,5.8],OUT,1.4);
  hA_ells(c,[[-10.2,0,2]],K.bronzeD,OUT,1.1);
  c.beginPath();c.ellipse(13,0,2.6,9.6,0,0,TAU);hA_FS(c,K.bronzeD,1.4);c.beginPath();c.ellipse(13.3,0,1.8,8,0,0,TAU);hA_F(c,'#1e1418');
  if(hp>0){const k=hA_e(hp),x=13-4+k*4.4;c.beginPath();c.moveTo(x,-7);c.quadraticCurveTo(x+5.6,-6,x+5.2,0);c.quadraticCurveTo(x+5.6,6,x,7);c.closePath();hA_FS(c,K.net,1.1);
    hA_lines(c,[x+1,-5,x+4.4,1,x+1,5,x+4.4,-1,x+.6,0,x+4.8,-3.4],K.netD,.8);
    hA_ells(c,[[x+.8,-6.4,1.5],[x+5,0,1.5],[x+.8,6.4,1.5]],'#6d6870',OUT,.9)}
  c.beginPath();c.arc(0,0,2.6,0,TAU);hA_FS(c,K.iron,1.1)}
/* the loft: posts, floors and braces of timber; nets hung to dry */
function hA_net(c,K,pts,mesh,floats,weights){c.save();c.beginPath();hA_pts(c,pts);c.fillStyle='rgba(239,230,207,.18)';c.fill();c.clip();
  hA_lines(c,mesh,K.netD,.9);c.restore();
  c.beginPath();hA_pts(c,pts);hA_S(c,K.netD,1.1);
  if(floats)hA_ells(c,floats,K.float,OUT,.9);if(weights)hA_ells(c,weights,'#6d6870',OUT,.9)}
function hA_meshL(x0,y0,x1,y1,s){const L=[];for(let x=x0-(y1-y0);x<x1;x+=s){L.push(x,y0,x+(y1-y0),y1);L.push(x+(y1-y0),y0,x,y1)}return L}
function hA_loftBack(c,K){c.lineCap='round';c.lineJoin='round';
  /* the back posts and the floors */
  hA_beams(c,[-11,-4,-11,-88,23,-4,23,-88],2.6,K.wdDk);
  hA_beams(c,[23,-34,23,-62,23,-62,23,-34],0,K.wdDk);
  hA_beams(c,[17,-28,23,-32,17,-56,23,-60,17,-84,23,-88],1.8,K.wdDk);
  hA_beams(c,[17,-4,23,-30,23,-6,17,-30,17,-32,23,-58,23,-34,17,-58],1.2,K.wdDk);
  /* the net drying on its pole on the left */
  hA_beams(c,[-17,-74,-38,-78],1.6,K.wdD,K.wdL);
  hA_net(c,K,[-37,-77.6,-19,-74.4,-19.4,-40,-25,-36.4,-31,-39,-36,-44],hA_meshL(-40,-80,-17,-34,5),[[-34,-77,1.6,1.2],[-28,-76,1.6,1.2],[-22,-75,1.6,1.2]],[[-35.6,-44,1.5],[-30.6,-38.6,1.5],[-25,-36.6,1.5],[-19.6,-40,1.5]]);
  /* floors: a middle floor and the top deck */
  for(const y of[-56]){c.beginPath();c.moveTo(-17,y);c.lineTo(17,y);c.lineTo(23,y-4);c.lineTo(-11,y-4);c.closePath();hA_FS(c,K.wd,1.2)}
  c.beginPath();c.moveTo(-20,-84);c.lineTo(20,-84);c.lineTo(26,-88.4);c.lineTo(-14,-88.4);c.closePath();hA_FS(c,K.wd,1.3);
  c.beginPath();c.moveTo(-20,-84);c.lineTo(20,-84);c.lineTo(20,-80.6);c.lineTo(-20,-80.6);c.closePath();hA_FS(c,K.wdD,1.2);
  c.beginPath();c.moveTo(20,-84);c.lineTo(26,-88.4);c.lineTo(26,-85);c.lineTo(20,-80.6);c.closePath();hA_FS(c,K.wdDk,1.1);
  hA_lines(c,[-12,-85.4,22,-85.4,-16,-86.9,24,-86.9],K.grain,.8);
  /* the back rail on the deck and the staff */
  hA_beams(c,[-14,-88.4,-14,-95,26,-88.4,26,-95,6,-88.4,6,-95,-14,-95,26,-95],1.3,K.wdD);
  hA_beams(c,[-15.6,-87,-15.6,-113],1.8,K.wdD,K.wdL);hA_ells(c,[[-15.6,-114,1.8]],K.gold,OUT,1);
  rr(c,-.6,-93.4,7.2,6,1.4);hA_FS(c,K.wd2,1.2)}
function hA_loftFront(c,K){c.lineCap='round';c.lineJoin='round';
  /* stone pads, the front posts, the braces */
  hA_polys(c,[[-21.4,1,-13,1,-13.6,-4,-20.8,-4],[13,1,21.4,1,20.8,-4,13.6,-4]],K.st,OUT,1.2);
  hA_beams(c,[-17,-3,-17,-84,17,-3,17,-84],3.4,K.wd,K.wdL);
  hA_beams(c,[-17,-28,17,-28,-17,-56,17,-56],2.4,K.wd2,K.wdL);
  hA_beams(c,[-15.6,-4,15.6,-27,15.6,-4,-15.6,-27,-15.6,-30,15.6,-54,15.6,-30,-15.6,-54,-15.6,-58,15.6,-82,15.6,-58,-15.6,-82],1.6,K.wd2);
  hA_ells(c,[[0,-15.4,1.6],[0,-42,1.6],[0,-69.6,1.6]],K.iron,OUT,1);
  /* a net folded over the right side's rail */
  hA_net(c,K,[17,-57,24,-61,25.6,-40,22,-36,18.4,-39],hA_meshL(15,-62,27,-34,4.4),null,[[25.4,-40.6,1.4],[18.6,-39.4,1.4]]);
  /* the front rail of the deck */
  hA_beams(c,[-20,-84,-20,-91,20,-84,20,-91,-20,-91,20,-91,-6,-84,-6,-91,6.6,-84,6.6,-91],1.5,K.wd);
  /* stone sinkers piled at the foot, and a coil of net-line */
  hA_ells(c,[[-30,-3,4.2,3.4],[-22.6,-2.6,3.8,3.2],[-26.4,-8.2,3.6,3.1],[30,-2.6,3.6,3]],K.st,OUT,1.3);
  hA_ells(c,[[-30.6,-3.6,1.1],[-23.2,-3,1],[-27,-8.6,1],[29.6,-3,1]],'#4a4450');
  hA_lines(c,[-32.4,-5.6,-30.6,-6.4,-25,-5,-23.4,-5.6,-28.8,-10.6,-27,-11.4],'rgba(255,255,255,.4)',.9)}
/* a crewman folding a net at the foot (still): the net's folds over his arms */
function hA_netman(c,K,x,f){hA_man(c,K,x,0,f,'body');hA_man(c,K,x,0,f,'arms',[x+f*6,-12.6],[x+f*7.4,-13.4]);
  hA_net(c,K,[x+f*3,-15,x+f*10,-14.4,x+f*10.6,-6,x+f*7,-3.6,x+f*3.4,-6.4],hA_meshL(x-14,-16,x+14,-2,3.6),null,[[x+f*10.4,-6.6,1.3],[x+f*3.6,-6.8,1.3]])}

function hA_L4(c,st,K){const S=hA_state(st,4),P=HA_PIV[4],s=S.a>-1.85?1:-1,t=S.t,gx=P[0]-11*s;
  tw_still(c,'hA4b',c=>hA_loftBack(c,K));
  hA_man1(c,K,gx,-86.6,s,'hA4g');
  hA_gunAt(c,K,P,S,c=>hA_gun4(c,K,S.fire,clamp((S.load-.6)/.4,0,1),t),{x:gx,y:-86.6,s,gx:-9.6,gy0:-3.4,gy1:3.6,rec:2.8});
  hA_smoke(c,P,S.a,P[2]+3,S.fire);
  tw_still(c,'hA4f',c=>{hA_loftFront(c,K);hA_netman(c,K,33,-1)});
  hA_pennant(c,K,-15.6,-113,t,-1,22,7.5)}

TOWER_ART.hook=function(c,l,st){st=st||{};const f=hA_form(l,st.br==='b');c.save();try{[null,hA_L1,hA_L2,hA_L3,hA_L4][f](c,st,HA_L)}finally{c.restore()}};
/* ================= the hollowed world ================= */
const HA_D={D:true,st:'#4b4450',stD:'#37313b',stT:'#5d5662',mort:'rgba(0,0,0,.42)',shade:'rgba(0,0,0,.28)',light:'rgba(255,255,255,.06)',
  wd:'#4a3c3e',wdD:'#2e2529',wdL:'#7a6460',wd2:'#3e3234',wdDk:'#1e181b',grain:'rgba(0,0,0,.4)',
  iron:'#2a2228',ironL:'#6a6070',ironD:'#16121a',rope:'#7a2e2a',ropeD:'#4e1a18',
  coat:RAG,coatD:RAG2,coatL:'#5e524a',trou:'#2e2a30',boot:ROT2,skin:ROT,skinD:ROT2,beard:'#1b0b0e',cap:RAG2,capD:'#1c181e',belt:'#5a1e1c',
  pen:'#5e1014',penD:'#3a080c',penW:BONE2,mark:BONE,gold:BONE2,ban:'#4e1216',banD:'#2e080c',
  gun:'#5c4a4a',gunL:'#8a7470',bow:BONE2,str:'#d0473a',harp:BONE,harpL:'#fff6e0',harpD:BONE2,
  gunI:'#2c2830',gunIL:'#5e5866',chain:'#5a4e50',chainL:BONE2,bone:BONE,boneD:BONE2,
  shroud:'#d6cfba',shroudD:'#a0987f',green:'120,255,120',ember:'255,70,40',door:'#140a0c',blood:'#7a0e12'};

/* the dead harpoon: a bone shaft knobbed at the eye and bound with sinew, a black iron head whose barbs glow red-hot */
function hA_harpD(c,K,x0,x1){c.beginPath();hA_harpPath(c,x0,x1);c.moveTo(x0+.6,0);c.arc(x0-1.2,0,2,0,TAU);hA_S(c,OUT,2.2);
  c.beginPath();c.rect(x0,-1,x1-11.5-x0,2);c.moveTo(x0+.8,0);c.arc(x0-1.2,0,2,0,TAU);hA_F(c,BONE);
  c.beginPath();c.moveTo(x1,0);c.lineTo(x1-6,-2.4);c.lineTo(x1-10.6,-5);c.lineTo(x1-7.9,-1.2);c.lineTo(x1-11.5,-1);c.lineTo(x1-11.5,1);c.lineTo(x1-7.9,1.2);c.lineTo(x1-10.6,5);c.lineTo(x1-6,2.4);c.closePath();hA_F(c,'#2a2228');
  c.beginPath();c.moveTo(x1-.6,0);c.lineTo(x1-6,-1.9);c.lineTo(x1-9.6,-4);c.moveTo(x1-.6,0);c.lineTo(x1-6,1.9);c.lineTo(x1-9.6,4);hA_S(c,'#ff5a26',.9);
  hA_lines(c,[x1-13.4,-1.2,x1-12.8,1.2,x1-14.6,-1.2,x1-14,1.2,x0+2.2,-1.2,x0+2.8,1.2],'#9c1c18',.8)}

/* ---------- D1 the Gibbet hook: a crooked gibbet on a cairn of skulls; a bone crossbow on its perch; a hanged man turning the winch ---------- */
function hA_cairn(c,K){c.fillStyle='rgba(110,8,14,.42)';ell(c,0,1.5,30,8);c.fill();
  hA_bones(c,[-26,2,-17,-3.4,19,-1,27,3.2],1.8,BONE2);
  c.beginPath();c.moveTo(-23,1.4);c.quadraticCurveTo(-25,-5,-17,-9);c.quadraticCurveTo(-7,-14,4,-13);c.quadraticCurveTo(16,-12,22,-5.6);c.quadraticCurveTo(25.4,-1.4,23.6,1.6);c.quadraticCurveTo(0,6.6,-23,1.4);c.closePath();hA_FS(c,K.st,1.6);
  c.save();c.clip();c.fillStyle=K.shade;c.fillRect(6,-16,22,24);
  hA_ells(c,[[-17,-3,5,3.6,.2],[-7,-8,5.6,3.4],[4,-9,5,3],[14,-6,5.4,3.6,-.2],[-10,1,5,3],[1,-2.4,4.6,3.4],[17,1.4,5,3]],null,K.mort,1.2);c.restore();
  hA_skulls(c,[[-12,-2.4,.75],[8,-6.6,.68],[18.4,-.6,.72]]);
  c.beginPath();c.moveTo(-23,1.4);c.quadraticCurveTo(-25,-5,-17,-9);c.quadraticCurveTo(-7,-14,4,-13);c.quadraticCurveTo(16,-12,22,-5.6);c.quadraticCurveTo(25.4,-1.4,23.6,1.6);hA_S(c,OUT,1.6);
  hA_lines(c,[-11.6,1.2,-11.6,4,8.4,-2.2,8.4,.6],K.blood,1.2)}
function hA_gib1Back(c,K){c.lineCap='round';c.lineJoin='round';
  hA_bones(c,[-15,-7,-3.2,-27],2.2,BONE2);hA_beams(c,[14,-8,3,-25],2.6,K.wd2,K.wdL);
  hA_cairn(c,K);
  /* the crooked post */
  c.beginPath();c.moveTo(-3.6,-7);c.lineTo(3.4,-7);c.lineTo(2.6,-28);c.lineTo(3.4,-52);c.lineTo(-2.4,-52);c.lineTo(-3.2,-29);c.closePath();hA_FS(c,K.wd,1.5);
  c.beginPath();c.moveTo(.8,-7.4);c.lineTo(3,-7.4);c.lineTo(2.2,-28);c.lineTo(3,-51.6);c.lineTo(1.2,-51.6);c.lineTo(.4,-29);c.closePath();hA_F(c,'rgba(0,0,0,.3)');
  hA_lines(c,[-2.2,-10,-2.6,-27,-1.8,-31,-1.4,-49],K.wdL,.9);hA_ells(c,[[-.6,-38,1.2,1.8],[1,-17,1,1.5]],'#1e181b');
  hA_lines(c,[-4,-25,3.6,-24,-4,-27,3.4,-26.4],K.rope,1.4);
  hA_lines(c,[-10.6,-15,-4.6,-49],OUT,2.2);hA_lines(c,[-10.6,-15,-4.6,-49],K.ropeD,1.1);
  /* the gibbet's arm, its brace, the rope to the noose */
  hA_beams(c,[-1,-47,-39,-47,-1,-33,-14,-47],3.4,K.wd,K.wdL);hA_lines(c,[-4,-48.6,-4,-45.4,-37,-48.6,-37,-45.4],K.ironL,1.4);hA_ells(c,[[-38.6,-47,1.8]],K.iron,OUT,1);
  /* the lantern's chain and cage */
  hA_lines(c,[-20,-46,-20,-43],OUT,1.4);rr(c,-22.8,-43,5.6,7.4,1.4);hA_FS(c,'rgba(20,40,20,.55)',1.2);hA_lines(c,[-20,-43,-20,-35.6,-22.8,-39.4,-17.2,-39.4],K.ironL,.9);
  /* the perch: planks on the post's head, a rail of bones at the back */
  c.beginPath();c.moveTo(-12,-52);c.lineTo(15,-52);c.lineTo(19,-55.6);c.lineTo(-8,-55.6);c.closePath();hA_FS(c,K.wd,1.3);
  c.beginPath();c.moveTo(-12,-52);c.lineTo(15,-52);c.lineTo(15,-49.2);c.lineTo(-12,-49.2);c.closePath();hA_FS(c,K.wdD,1.2);
  c.beginPath();c.moveTo(15,-52);c.lineTo(19,-55.6);c.lineTo(19,-52.8);c.lineTo(15,-49.2);c.closePath();hA_FS(c,K.wdDk,1.1);
  hA_lines(c,[-3,-52,1,-55.6,6,-52,10,-55.6],'rgba(0,0,0,.45)',.9);
  hA_bones(c,[-8,-55.6,-8,-61,19,-55.6,19,-61,-8,-61,19,-61],1.4,BONE2);
  /* the rag's staff: a pole crowned with a skull */
  hA_beams(c,[-11,-54,-11,-85],1.8,K.wdD,K.wdL);hA_skulls(c,[[-11,-86.6,.55]]);
  /* the swivel: a femur standing on the perch */
  hA_bones(c,[3.4,-53.6,3.4,-62.4],2.6,BONE)}
function hA_perchFront(c,K){hA_bones(c,[-12,-52,-12,-57.4,15,-52,15,-57.4,-12,-57.4,15,-57.4],1.5,BONE);hA_lines(c,[-12.6,-55,-11.4,-53.4,14.4,-55,15.6,-53.4],K.rope,1.2)}
/* the bone crossbow: two ribs for a prod, red sinew for its string, a black stock with bone plates */
function hA_gun1D(c,K,fire,ck,hp,t){const bd=1.2+2.6*ck,tx=10.4-bd,nx=lerp(tx-.3,-3.4,ck)+(fire>.05?Math.sin(t*95)*fire*1.6:0);
  c.translate(-fire*3.2,0);
  c.beginPath();c.moveTo(tx-.4,-8.6);c.quadraticCurveTo(12.8,-5.4,11.6,-.8);c.moveTo(tx-.4,8.6);c.quadraticCurveTo(12.8,5.4,11.6,.8);hA_S(c,OUT,5.2);hA_S(c,BONE2,3.2);
  c.beginPath();c.moveTo(tx+.3,-7.8);c.quadraticCurveTo(12,-5,11,-1.6);hA_S(c,BONE,1.1);
  hA_ells(c,[[tx-.4,-8.8,1.6],[tx-.4,8.8,1.6]],BONE,OUT,1);
  c.beginPath();c.moveTo(tx-.4,-8.2);c.lineTo(nx,0);c.lineTo(tx-.4,8.2);hA_S(c,'rgba(255,60,40,.35)',2.2);hA_S(c,K.str,.9);
  hA_bones(c,[-10.6,-5,-10.6,5.4],1.6,BONE2);
  c.beginPath();c.moveTo(-8,-2.2);c.quadraticCurveTo(3,-1.4,14.6,-2);c.arc(15.4,-1,1.6,-Math.PI*.6,Math.PI*.1);c.arc(15.4,1.2,1.6,-Math.PI*.1,Math.PI*.6);c.quadraticCurveTo(3,1.8,-8,2.6);c.arc(-9,1.4,1.9,Math.PI*.3,Math.PI*1.1);c.arc(-9,-1.2,1.9,Math.PI*.9,Math.PI*1.7);c.closePath();hA_FS(c,BONE2,1.4);
  hA_lines(c,[-7,-1.2,13.6,-1.1],BONE,.9);hA_lines(c,[-6,1.4,13,1.2],'rgba(80,60,40,.45)',.9);
  hA_lines(c,[-4.6,-2.6,-4,3,-3.2,-2.6,-2.6,3,8.6,-2.4,9.2,2.8,10,-2.4,10.6,2.8],K.str,1.1);
  if(hp>0){c.save();c.translate(-(1-hp)*11,0);hA_harpD(c,K,-5.5,30);c.restore()}
  c.beginPath();c.arc(0,0,2.5,0,TAU);hA_FS(c,BONE2,1.1);hA_ells(c,[[0,0,.9]],'#1b0b0e')}
/* the winch: a black log bound with sinew on trestles of crossed bones */
function hA_wl1D(c,K){c.lineCap='round';c.lineJoin='round';
  hA_bones(c,[-30,1,-24,-12.6,-23,1,-29,-12.6,-12,1,-6.4,-12.6,-5,1,-11,-12.6],1.6,BONE2);
  rr(c,-26,-15.4,17.2,8.8,2);hA_FS(c,K.wd,1.3);
  c.save();rr(c,-26,-15.4,17.2,8.8,2);c.clip();hA_lines(c,[-24,-15.6,-21.4,-6.4,-20,-15.6,-17.4,-6.4,-16,-15.6,-13.4,-6.4,-12,-15.6,-9.4,-6.4],K.rope,1.8);
  c.fillStyle='rgba(0,0,0,.3)';c.fillRect(-27,-10.2,20,4);c.fillStyle='rgba(255,255,255,.08)';c.fillRect(-27,-15,20,1.6);c.restore();
  hA_ells(c,[[-26.8,-11,1.6,4.4],[-8.2,-11,1.6,4.4]],K.wdD,OUT,1.2);hA_lines(c,[-15,-6.6,-15,-1.6],K.rope,1.2);
  }
/* the hanged man at the winch: a corpse with the noose still on his neck, its rope tied to the gibbet's arm; he turns the crank */
function hA_hanged(c,K,x,f,lean){const sh=lean*.34,nx=x+f*(.8-sh*21.4),ny=-21.4;hA_man(c,K,x,0,f,'body',null,null,lean);
  hA_lines(c,[-36.6,-46,nx-.4,ny-1.6],OUT,2.4);hA_lines(c,[-36.6,-46,nx-.4,ny-1.6],'#8a7a5a',1.2);
  c.beginPath();c.ellipse(nx,ny,3.6,1.6,-.2,0,TAU);hA_S(c,OUT,2.6);hA_S(c,'#8a7a5a',1.3);hA_ells(c,[[nx-2.6,ny-1,1.3,1.6]],'#8a7a5a',OUT,.9)}
function hA_D1(c,st,K){const S=hA_state(st,1),P=HA_PIV[1],s=S.a>-1.85?1:-1,t=S.t,gx=P[0]-8.4*s;
  tw_still(c,'hA1b',c=>hA_gib1Back(c,K));
  {const f=.75+.25*Math.sin(t*8.3)*Math.sin(t*3.1+1);glow(c,-20,-39,15,K.green,.55*f+.2);c.beginPath();c.ellipse(-20,-39,1.2,2.2*f,0,0,TAU);hA_F(c,'#d8ffd0')}
  hA_man1(c,K,gx,-53.6,s,'hA1g');
  hA_gunAt(c,K,P,S,c=>hA_gun1D(c,K,S.fire,clamp(S.load/.55,0,1),clamp((S.load-.72)/.28,0,1),t),{x:gx,y:-53.6,s,gx:-10.4,gy0:-4.4,gy1:4.6});
  if(S.load>.72){const hp=clamp((S.load-.72)/.28,0,1),m=hA_at(P,S.a,30-5-(1-hp)*11-S.fire*3.2,0);glow(c,m[0],m[1],9,K.ember,.6+.15*Math.sin(t*6))}
  tw_still(c,'hA1f',c=>hA_perchFront(c,K));
  hA_pennant(c,K,-11,-84,t,-1,20,8.5);
  tw_still(c,'hA1w',c=>hA_wl1D(c,K));
  const hy=hA_crank(c,K,-31.4,-11,-28.2,4.6,S.crank),lk=hA_leanK(S.pull),lean=HA_LEAN[lk];
  tw_still(c,'hA1m'+lk,c=>hA_hanged(c,K,-36.5,1,lean));
  hA_man(c,K,-36.5,0,1,'arms',[-30.2,hy],[-31.6,hy+.4],lean)}
/* a red eye's glow and pupil (live) */
function hA_zeye(c,x,y,r){glow(c,x,y,r*4,'255,40,30',.8);c.beginPath();c.ellipse(x,y,r,r,0,0,TAU);hA_F(c,'#ff3b2f')}

/* ---------- D2 the Gut windlass: a stump with a band of skulls and a mouth for a door; femur struts; a gun bored from a giant's thigh bone;
   a drum that is a rib cage with an ember for a heart; a chain of vertebrae up to the gun ---------- */
function hA_mastD(c,K,y0,y1,w0,w1,ys){c.beginPath();c.moveTo(-w0,y0);c.lineTo(w0,y0);c.lineTo(w1,y1);c.lineTo(-w1,y1);c.closePath();hA_FS(c,K.wd,1.5);
  c.beginPath();c.moveTo(w0*.18,y0-.4);c.lineTo(w0-.3,y0-.4);c.lineTo(w1-.2,y1+.4);c.lineTo(w1*.15,y1+.4);c.closePath();hA_F(c,'rgba(0,0,0,.3)');
  hA_lines(c,[-w0+1.2,y0-3,-w1+.8,y1+2],K.wdL,1);
  const L=[];for(const y of ys){const w=lerp(w0,w1,(y-y0)/(y1-y0))+.5;for(const d of[-1.4,0,1.4])L.push(-w,y+d,w,y+d-.8)}hA_lines(c,L,OUT,1.9);hA_lines(c,L,K.rope,1.1)}
function hA_vertLine(c,K,x0,y0,x1,y1){c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);hA_S(c,OUT,4.6);hA_S(c,K.rope,2);c.save();c.setLineDash([2.4,1.6]);c.lineCap='butt';hA_S(c,OUT,4);hA_S(c,BONE2,2.8);c.restore()}
function hA_jawDoor(c,K,x,y0,w,h){c.beginPath();c.moveTo(x-w-1.6,y0);c.lineTo(x-w-1.6,y0-h+w);c.arc(x,y0-h+w,w+1.6,Math.PI,0);c.lineTo(x+w+1.6,y0);c.closePath();hA_FS(c,BONE2,1.3);
  c.beginPath();c.moveTo(x-w,y0);c.lineTo(x-w,y0-h+w);c.arc(x,y0-h+w,w,Math.PI,0);c.lineTo(x+w,y0);c.closePath();hA_FS(c,K.door,1.1);
  const T=[];for(let i=0;i<4;i++){const a=Math.PI*(1.12+i*.25),tx=x+Math.cos(a)*w,ty=y0-h+w+Math.sin(a)*w;T.push([tx-1.1,ty,tx+1.1,ty,x+(tx-x)*.7,ty+3.2])}for(const xx of[-w*.55,0,w*.55])T.push([x+xx-1.2,y0,x+xx+1.2,y0,x+xx,y0-3.4]);hA_polys(c,T,BONE,OUT,.8)}
function hA_gut2Back(c,K){c.lineCap='round';c.lineJoin='round';
  hA_lines(c,[-16,-64,-21.5,-22,16,-64,21.5,-22],OUT,2.4);hA_lines(c,[-16,-64,-21.5,-22,16,-64,21.5,-22],K.rope,1.3);
  c.fillStyle='rgba(110,8,14,.4)';ell(c,0,1.5,30,8);c.fill();
  hA_stoneDrum(c,K,0,-22,23,21.5,.27,3,8);
  hA_skulls(c,[[-15,-12.6,.62],[-5,-11.4,.66],[5.4,-11.4,.66],[15.4,-12.6,.62]]);hA_lines(c,[-15,-9.4,-15,-6.4,5.4,-8,5.4,-4.4,15.4,-9.4,15.4,-7],K.blood,1);
  hA_jawDoor(c,K,0,4,4.6,12.6);
  hA_bones(c,[-14.5,-25,-4,-43,14.5,-25,4,-43],2.4,BONE2);
  hA_mastD(c,K,-20,-68,4.6,3.4,[-31,-44,-57]);
  hA_bones(c,[-3.2,-55,-13.4,-65,3.2,-55,13.4,-65],1.6,BONE2);
  c.beginPath();c.ellipse(-9.4,-58.6,2.6,3,0,0,TAU);hA_FS(c,BONE2,1.1);hA_ells(c,[[-9.4,-58.6,.9]],'#1b0b0e');
  hA_vertLine(c,K,-11,-56,-21.4,-21.6);
  /* the deck, and the ribs that rail it (the far ones) */
  c.beginPath();c.ellipse(0,-68,18,4.8,0,0,Math.PI);c.lineTo(-18,-64.2);c.ellipse(0,-64.2,18,4.8,0,Math.PI,0,true);c.closePath();hA_FS(c,K.wdD,1.4);
  c.beginPath();c.ellipse(0,-68,18,4.8,0,0,TAU);hA_FS(c,K.wd,1.4);
  {const L=[];for(const th of[-2.6,-2,-1.4,-.8,-.25]){const x=18*Math.cos(th),y=-68+4.8*Math.sin(th);L.push([x,y,x*1.06,y-4,x*.96,y-8.6])}c.beginPath();for(const r of L){c.moveTo(r[0],r[1]);c.quadraticCurveTo(r[2],r[3],r[4],r[5])}hA_S(c,OUT,3.6);hA_S(c,BONE2,1.9)}
  hA_beams(c,[-13,-69.5,-13,-100],1.9,K.wdD,K.wdL);hA_skulls(c,[[-13,-101.6,.6]]);
  /* the swivel: a column of vertebrae */
  hA_ells(c,[[4.6,-70,3.2,1.6],[4.6,-72.6,2.8,1.5],[4.6,-75.2,3,1.5],[4.6,-77.8,2.7,1.4]],BONE2,OUT,1)}
function hA_gut2Front(c,K){const L=[];for(const th of[2.8,2.25,1.7,1.15,.6]){const x=18*Math.cos(th),y=-68+4.8*Math.sin(th);L.push([x,y,x*1.08,y-4.4,x*.94,y-9])}
  c.beginPath();for(const r of L){c.moveTo(r[0],r[1]);c.quadraticCurveTo(r[2],r[3],r[4],r[5])}hA_S(c,OUT,3.8);hA_S(c,BONE,2.1);
  c.beginPath();c.ellipse(0,-71.6,17.4,4.4,0,.2,Math.PI-.2);hA_S(c,OUT,2.4);hA_S(c,K.rope,1.2)}
/* the gun: a giant's femur, bored, banded with black iron; a red glow in its mouth */
function hA_gun2D(c,K,fire,hp,t){c.translate(-fire*3.8,0);
  if(hp>0){c.save();c.translate(-(1-hp)*16,0);hA_harpD(c,K,6,35);c.restore()}
  hA_bones(c,[-6,2,-15.6,7.4],1.7,BONE2);
  c.beginPath();c.moveTo(-6,-3.6);c.quadraticCurveTo(4,-2.6,12.6,-3.2);c.quadraticCurveTo(16,-4.6,18.6,-5);c.lineTo(18.6,5);c.quadraticCurveTo(16,4.6,12.6,3.2);c.quadraticCurveTo(4,2.6,-6,3.6);c.arc(-7.6,2,2.6,.6,Math.PI*1.25);c.arc(-7.6,-2,2.6,Math.PI*.75,-.6);c.closePath();hA_FS(c,BONE,1.5);
  c.beginPath();c.moveTo(-5.6,1.2);c.quadraticCurveTo(4,1,12.6,1.4);c.quadraticCurveTo(16,3.4,18.4,4.8);c.lineTo(12.6,3.2);c.quadraticCurveTo(4,2.6,-6,3.6);c.closePath();hA_F(c,'rgba(90,70,50,.35)');
  hA_lines(c,[-1,-3.3,-1,3.3,9.4,-3,9.4,3,1,-1.8,4.6,-1.4,5.4,-1.4,7.6,.4],OUT,1.2);
  hA_lines(c,[-1,-3.6,-1,3.6,9.4,-3.4,9.4,3.4],'#2a2228',2.2);
  c.beginPath();c.ellipse(18.6,0,1.4,4.2,0,0,TAU);hA_FS(c,'#2a0a0c',1.1);
  c.beginPath();c.arc(0,0,2.6,0,TAU);hA_FS(c,'#2a2228',1.1)}
/* the swivel's gear: a jawbone, its teeth for cogs, turning with the gun */
function hA_jawGear(c,K,x,y,r,a){c.beginPath();c.arc(x,y,r,a+.5,a+Math.PI+1.2);hA_S(c,OUT,4.4);hA_S(c,BONE2,2.6);
  const T=[];for(let i=0;i<7;i++){const g=a+.7+i*.52,cx=x+Math.cos(g)*r,cy=y+Math.sin(g)*r;T.push([cx+Math.cos(g+1.57)*1,cy+Math.sin(g+1.57)*1,cx-Math.cos(g+1.57)*1,cy-Math.sin(g+1.57)*1,cx+Math.cos(g)*2.8,cy+Math.sin(g)*2.8])}hA_polys(c,T,BONE,OUT,.8)}
/* the rib-cage drum: ribs round a spine for an axle, the vertebrae wound on it, a heart in it like an ember (live) */
const HA_RB=[-21,-14];
function hA_ribBack(c,K){const x=HA_RB[0],y=HA_RB[1];c.lineCap='round';c.lineJoin='round';
  hA_bones(c,[x-14,1,x-9,y-1,x-4,1,x-9,y-1,x+5,1,x+10,y-1,x+14,1,x+10,y-1],1.5,BONE2);
  rr(c,x-11.4,y-7.8,22.8,15.6,6);hA_F(c,'#160a0c');hA_lines(c,[x-12,y-5,x+12,y-5,x-12,y+5,x+12,y+5],'rgba(90,20,20,.6)',1.2)}
function hA_ribFront(c,K){const x=HA_RB[0],y=HA_RB[1];
  hA_ells(c,[[x-12.8,y,1.8],[x+12.8,y,1.8]],BONE2,OUT,1);hA_lines(c,[x-12.8,y,x+12.8,y],OUT,3.6);c.save();c.setLineDash([2.2,1.4]);c.lineCap='butt';hA_lines(c,[x-12.8,y,x+12.8,y],BONE2,2.6);c.restore();
  c.beginPath();for(let i=0;i<4;i++){const rx=x-9.6+i*6.4;c.moveTo(rx-.6,y-7.8);c.quadraticCurveTo(rx+3.4,y-6,rx+3,y);c.quadraticCurveTo(rx+2.6,y+6,rx-.6,y+7.8)}hA_S(c,OUT,3.6);hA_S(c,BONE,2);
  c.beginPath();for(let i=0;i<4;i++){const rx=x-9.6+i*6.4;c.moveTo(rx+.4,y-6.6);c.quadraticCurveTo(rx+2.6,y-4.6,rx+2.4,y-1)}hA_S(c,'rgba(255,255,255,.45)',.7);
  hA_lines(c,[x-12.4,y-6.6,x-11.4,y+6.6,x+11.4,y-6.6,x+12.4,y+6.6],OUT,2.8);hA_lines(c,[x-12.4,y-6.6,x-11.4,y+6.6,x+11.4,y-6.6,x+12.4,y+6.6],K.rope,1.5)}
function hA_D2(c,st,K){const S=hA_state(st,2),P=HA_PIV[2],s=S.a>-1.85?1:-1,t=S.t,gx=P[0]-8.8*s;
  tw_still(c,'hA2b',c=>hA_gut2Back(c,K));
  hA_man1(c,K,gx,-68,s,'hA2g');
  hA_jawGear(c,K,P[0],P[1]+.5,7,S.a*2.2);
  hA_gunAt(c,K,P,S,c=>hA_gun2D(c,K,S.fire,clamp((S.load-.7)/.3,0,1),t),{x:gx,y:-68,s,gx:-15.6,gy0:7.4,gy1:7.4,rec:3.8});
  {const m=hA_at(P,S.a,18.6-S.fire*3.8,0);glow(c,m[0],m[1],8+S.fire*10,K.ember,.5+S.fire*.4)}
  hA_smoke(c,P,S.a,P[2]+2,S.fire,'#6a5a5a');
  tw_still(c,'hA2f',c=>hA_gut2Front(c,K));
  hA_pennant(c,K,-13,-99.5,t,-1,22,8.5);
  tw_still(c,'hA2r',c=>hA_ribBack(c,K));
  {const x=HA_RB[0]-.2,y=HA_RB[1]+.4,b=.9+.12*Math.max(0,Math.sin(t*(4+S.pull*6)))+S.pull*.1;glow(c,x,y,15*b,K.ember,.55+.2*S.pull);c.beginPath();c.moveTo(x,y+4.6*b);c.bezierCurveTo(x-5.6*b,y+.4*b,x-3.6*b,y-4.6*b,x,y-2.2*b);c.bezierCurveTo(x+3.6*b,y-4.6*b,x+5.6*b,y+.4*b,x,y+4.6*b);hA_FS(c,'#a3141a',.9)}
  tw_still(c,'hA2s',c=>hA_ribFront(c,K));
  const hy=hA_crank(c,K,-37.4,-14,-34.2,5,S.crank);
  hA_cranker(c,K,-42,1,'hA2m',[-36.2,hy],[-37.6,hy+.4],S.pull)}

/* ---------- D3a the Wyrm hook: a dark tower; a dragon's skull for its gate with the light of the dead in its eyes; chains across it;
   a dragon's rib for a jib, a cage with a corpse for a counterweight; a dragon's claw in a bone arbalest; a wheel of bones ---------- */
function hA_dragonGate(c,K){c.lineJoin='round';
  hA_polys(c,[[-10,-21,-19,-27,-24,-38,-15,-27.6,-7,-25],[10,-21,19,-27,24,-38,15,-27.6,7,-25]],BONE2,OUT,1.3);
  hA_polys(c,[[-14,-8,-17,-3,-12,1,-9,1,-11,-4],[14,-8,17,-3,12,1,9,1,11,-4]],BONE2,OUT,1.2);
  c.beginPath();c.moveTo(-15,-9);c.quadraticCurveTo(-18,-19,-10,-26.6);c.quadraticCurveTo(0,-30,10,-26.6);c.quadraticCurveTo(18,-19,15,-9);c.lineTo(9,-8.4);c.quadraticCurveTo(6,-12.6,0,-12);c.quadraticCurveTo(-6,-12.6,-9,-8.4);c.closePath();hA_FS(c,BONE,1.5);
  c.beginPath();c.moveTo(2,-28.4);c.quadraticCurveTo(10,-27,15,-9);c.lineTo(9,-8.4);c.quadraticCurveTo(7,-11.4,3,-12);c.closePath();hA_F(c,'rgba(90,70,50,.3)');
  c.beginPath();c.moveTo(-9,-8.4);c.lineTo(-8.6,1);c.lineTo(8.6,1);c.lineTo(9,-8.4);c.quadraticCurveTo(6,-12.6,0,-12);c.quadraticCurveTo(-6,-12.6,-9,-8.4);c.closePath();hA_FS(c,'#0e0608',1.2);
  hA_polys(c,[[-7.6,-9.6,-5.6,-10.6,-6.4,-5.4],[-3.4,-11.4,-1.4,-11.8,-2.4,-7.4],[3.4,-11.4,1.4,-11.8,2.4,-7.4],[7.6,-9.6,5.6,-10.6,6.4,-5.4],[-6.4,1,-4.4,1,-5.4,-3.4],[4.4,1,6.4,1,5.4,-3.4]],BONE,OUT,.8);
  c.beginPath();c.ellipse(-8.6,-19.6,3.6,2.6,.35,0,TAU);c.moveTo(12.2,-19.6);c.ellipse(8.6,-19.6,3.6,2.6,-.35,0,TAU);c.moveTo(-1.2,-15.4);c.ellipse(-2.4,-15.4,1,1.6,.3,0,TAU);c.moveTo(3.6,-15.4);c.ellipse(2.4,-15.4,1,1.6,-.3,0,TAU);hA_F(c,'#0e0608');
  hA_lines(c,[-13,-23.4,-5,-22,13,-23.4,5,-22,0,-27.4,0,-18.6],BONE2,1)}
function hA_chainSwag(c,K,x0,y0,x1,y1,sag){c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo((x0+x1)/2,(y0+y1)/2+sag*2,x1,y1);hA_S(c,OUT,3.6);hA_S(c,K.chain,2);c.save();c.setLineDash([2,1.8]);hA_S(c,K.chainL,1.1);c.restore()}
function hA_tower3D(c,K){c.lineCap='round';c.lineJoin='round';const T=HA_T3;
  c.fillStyle='rgba(110,8,14,.4)';ell(c,0,2,32,8);c.fill();
  hA_bones(c,[-14.8,T+12,-23.6,T-26],2,BONE2);
  c.beginPath();c.moveTo(16.5,0);c.lineTo(23,-3.6);c.lineTo(21.2,T-3.2);c.lineTo(15.1,T);c.closePath();hA_FS(c,K.stD,1.5);
  c.beginPath();c.moveTo(-16.5,0);c.lineTo(16.5,0);c.lineTo(15.1,T);c.lineTo(-15.1,T);c.closePath();hA_FS(c,K.st,1.6);
  c.save();c.beginPath();c.moveTo(-16.5,0);c.lineTo(16.5,0);c.lineTo(15.1,T);c.lineTo(-15.1,T);c.closePath();c.clip();
  c.fillStyle=K.light;c.fillRect(-18,T-2,4.4,-T+4);
  const m=[];let r=0;for(let y=-6.5;y>T;y-=6.5,r++){m.push(-17,y,17,y);for(let x=-14+(r%2)*5;x<16;x+=10)m.push(x,y,x,y+6.5)}hA_lines(c,m,K.mort,1.1);
  hA_lines(c,[6,-40,9,-46,7,-50,10,-56,-9,-60,-6,-64,-8,-68],'#141016',1.1);c.restore();
  {const m=[];for(let y=-6.5;y>T-1;y-=6.5){const k=y/T;m.push(lerp(16.5,15.1,k),y,lerp(23,21.2,k),y-3.4)}hA_lines(c,m,K.mort,1.1)}
  hA_skulls(c,[[-9,-35.6,.55],[10,-48.6,.52]]);
  hA_chainSwag(c,K,-15.4,-58,15.4,-56.6,4.6);hA_chainSwag(c,K,-15.8,-34,15.8,-35.4,4);
  hA_dragonGate(c,K);
  {const C=[];for(let x=-15;x<15;x+=5)C.push([x+.6,T,x+4.4,T,x+4,T-4,x+1,T-4]);hA_polys(c,C,K.stD,OUT,1.1)}
  c.beginPath();c.moveTo(-18.6,T-4);c.lineTo(18.6,T-4);c.lineTo(18.6,T-10);c.lineTo(-18.6,T-10);c.closePath();hA_FS(c,K.st,1.4);
  c.beginPath();c.moveTo(18.6,T-4);c.lineTo(24.4,T-7.2);c.lineTo(24.4,T-13);c.lineTo(18.6,T-10);c.closePath();hA_FS(c,K.stD,1.3);
  c.beginPath();c.moveTo(-18.6,T-10);c.lineTo(18.6,T-10);c.lineTo(24.4,T-13);c.lineTo(-12.8,T-13);c.closePath();hA_FS(c,K.stT,1.3);
  hA_lines(c,[-11,T-4,-11,T-10,-3,T-4,-3,T-10,5,T-4,5,T-10,13,T-4,13,T-10],K.mort,1);
  hA_polys(c,[[-17.6,T-10,-16.4,T-10,-17,T-17],[17.4,T-10,18.6,T-10,18,T-17],[23.4,T-13,24.4,T-13,23.9,T-19]],K.ironL,OUT,.9);hA_skulls(c,[[-17,T-15.6,.48]]);
  c.beginPath();c.ellipse(4,T-11.6,10.5,2.6,0,0,TAU);hA_FS(c,K.iron,1.2);
  /* the jib: a dragon's rib, a vertebra at its head */
  const J0=[-12,T-10],J1=[-33,T-41];c.beginPath();c.moveTo(J0[0],J0[1]);c.quadraticCurveTo(-31,T-17,J1[0],J1[1]);hA_S(c,OUT,7.4);hA_S(c,BONE2,5);c.beginPath();c.moveTo(J0[0]-1.4,J0[1]-1.6);c.quadraticCurveTo(-31.6,T-19,J1[0]-1.4,J1[1]+1);hA_S(c,BONE,1.6);
  hA_ells(c,[[J0[0],J0[1],3.4,2.6]],BONE2,OUT,1.2);
  c.beginPath();c.ellipse(J1[0]-.4,J1[1]+.4,3.4,3,0,0,TAU);hA_FS(c,BONE2,1.2);hA_ells(c,[[J1[0]-.4,J1[1]+.4,1.2]],'#1b0b0e')}
/* the counterweight: an iron cage with a corpse in it, on chains from the rib's head (it sinks as the crew hauls) */
function hA_cage(c,K,y,sw,t){const x0=-33.4,y0=HA_T3-39,x=x0+sw;hA_chainLine(c,K,x0,y0,x,y-9,1.8);
  c.beginPath();c.moveTo(x-5,y+7);c.lineTo(x-5,y-4);c.quadraticCurveTo(x,y-11,x+5,y-4);c.lineTo(x+5,y+7);c.closePath();hA_F(c,'rgba(15,8,10,.6)');
  c.beginPath();c.ellipse(x,y-2.6,2.6,2.8,0,0,TAU);hA_FS(c,BONE2,1);hA_lines(c,[x-1.4,y+.6,x-2,y+6,x+1.4,y+.6,x+2,y+6.4,x,y+.4,x,y+5],RAG,1.8);
  c.beginPath();c.moveTo(x-5,y+7);c.lineTo(x-5,y-4);c.quadraticCurveTo(x,y-11,x+5,y-4);c.lineTo(x+5,y+7);c.moveTo(x-1.8,y+7);c.lineTo(x-1.8,y-7.2);c.moveTo(x+1.8,y+7);c.lineTo(x+1.8,y-7.2);c.moveTo(x-5.4,y+7);c.lineTo(x+5.4,y+7);c.moveTo(x-5.2,y+1.6);c.lineTo(x+5.2,y+1.6);hA_S(c,OUT,2.6);hA_S(c,K.ironL,1.1);
}
/* the dragon's claw: a black talon, red-hot at its point, on a bone shank bound with sinew */
function hA_claw(c,K,x0,x1){const P2=[x1+6,-2,x1+7,-10,x1-1,-13.6];
  c.beginPath();c.moveTo(x1-3,-2.6);c.quadraticCurveTo(P2[0]+1.4,P2[1]-1,P2[2],P2[3]);c.quadraticCurveTo(P2[2]-1.6,-12,P2[4],P2[5]);c.quadraticCurveTo(P2[2]-4,-7.6,x1-3,2.6);c.closePath();hA_FS(c,'#3a2c34',1.6);
  c.beginPath();c.moveTo(P2[2],P2[3]+1.4);c.quadraticCurveTo(P2[2]-1.4,-12,P2[4]+.6,P2[5]+.4);hA_S(c,'#ff5a26',1.2);
  c.beginPath();c.moveTo(x1-1.6,-2.4);c.quadraticCurveTo(P2[0],P2[1]-1,P2[2]-.6,P2[3]+1.6);hA_S(c,'#8a7882',1.2);
  hA_polys(c,[[x1+3.6,-1.2,x1+8.6,2.4,x1+3,1.6]],'#3a2c34',OUT,1.1);
  hA_bones(c,[x0,0,x1-2,0],2.4,BONE2);hA_lines(c,[x1-6,-1.8,x1-5.4,1.8,x1-7.6,-1.8,x1-7,1.8,x0+3,-1.8,x0+3.6,1.8],K.rope,1.2)}
function hA_gun3D(c,K,fire,ck,hp,t){const bd=1.4+2.8*ck,tx=15.2-bd,nx=lerp(tx-.3,-5.4,ck)+(fire>.05?Math.sin(t*90)*fire*1.8:0);
  c.translate(-fire*3.4,0);
  c.beginPath();c.moveTo(tx-.6,-12.4);c.quadraticCurveTo(18.6,-7,16.6,-1);c.moveTo(tx-.6,12.4);c.quadraticCurveTo(18.6,7,16.6,1);hA_S(c,OUT,6.4);hA_S(c,BONE2,4.2);
  c.beginPath();c.moveTo(tx+.2,-11.4);c.quadraticCurveTo(17.6,-6.6,15.8,-1.8);hA_S(c,BONE,1.2);
  hA_ells(c,[[tx-.6,-12.4,2.1],[tx-.6,12.4,2.1]],BONE,OUT,1.1);
  c.beginPath();c.moveTo(tx-.6,-12);c.lineTo(nx,0);c.lineTo(tx-.6,12);hA_S(c,'rgba(255,60,40,.35)',2.6);hA_S(c,K.str,1.1);
  c.beginPath();c.moveTo(-13,-3.2);c.lineTo(19,-2.4);c.lineTo(21.4,-.8);c.lineTo(21.4,2);c.lineTo(19,2.8);c.lineTo(-13,3.8);c.lineTo(-15,1.6);c.lineTo(-15,-1.6);c.closePath();hA_FS(c,K.gun,1.5);
  hA_polys(c,[[-11,-2.9,-2,-2.6,-3,-.6,-10,-.9],[2,-2.5,12,-2.2,11,-.3,3,-.5]],BONE2,OUT,.8);
  hA_lines(c,[15.6,-3,16.2,3.4,17.4,-3,18,3.4],K.str,1.2);
  c.beginPath();c.arc(-12.4,0,4.2,0,TAU);hA_FS(c,BONE2,1.3);hA_ells(c,[[-13.6,-1,1,1.2],[-11.2,-1,1,1.2]],'#1b0b0e');
  if(hp>0){c.save();c.translate(-(1-hp)*12,0);hA_claw(c,K,-3,24);c.restore()}
  c.beginPath();c.arc(0,0,2.8,0,TAU);hA_FS(c,'#2a2228',1.2)}
function hA_winch3DBack(c,K){hA_chainLine(c,K,23.6,-24,19.9,HA_T3-4,2.4);const x=HA_R3[0],y=HA_R3[1],r=HA_R3[2];c.lineCap='round';c.lineJoin='round';
  hA_bones(c,[x-9,1,x,y,x+9,1,x,y],1.8,BONE2);
  c.beginPath();c.arc(x,y,r,0,TAU);hA_FS(c,'#140c10',1.5);
  c.beginPath();c.arc(x,y,r*.62,0,TAU);hA_S(c,OUT,r*.5+1.6);hA_S(c,K.chain,r*.5);c.save();c.setLineDash([2.4,1.8]);c.beginPath();c.arc(x,y,r*.5,0,TAU);hA_S(c,K.chainL,1.2);c.restore();
  c.beginPath();c.arc(x,y,r,0,TAU);c.arc(x,y,r-2.2,0,TAU,true);hA_FS(c,K.wd,1.2);
  {const L=[];for(let i=0;i<10;i++){const a=i*TAU/10;L.push([x+Math.cos(a)*(r-.6),y+Math.sin(a)*(r-.6),1])}hA_ells(c,L,BONE2,OUT,.7)}}
function hA_D3(c,st,K){const S=hA_state(st,3),P=HA_PIV[3],s=S.a>-1.85?1:-1,t=S.t,gx=P[0]-9.6*s,top=HA_T3-13;
  {const k=Math.round(S.pull*4),y=-50+k*2.25;tw_still(c,'hA3w'+k,c=>hA_cage(c,K,y,0,t));hA_zeye(c,-32.6,y-2.8,.5)}
  tw_still(c,'hA3b',c=>{hA_winch3DBack(c,K);hA_tower3D(c,K);hA_banner(c,K,0,HA_T3-2.5,0,6.4,21)});
  {const g=.75+.25*Math.sin(t*2.6);glow(c,-8.6,-19.6,9,K.green,.7*g);glow(c,8.6,-19.6,9,K.green,.7*g);glow(c,0,-4,12,K.green,.35*g);hA_ells(c,[[-8.4,-19.6,1.2,1],[8.4,-19.6,1.2,1]],'#c8ff8a')}
  hA_man1(c,K,gx,top+1.5,s,'hA3g');
  hA_gunAt(c,K,P,S,c=>hA_gun3D(c,K,S.fire,clamp(S.load/.55,0,1),clamp((S.load-.72)/.28,0,1),t),{x:gx,y:top+1.5,s,gx:-15,gy0:-3,gy1:3,rec:3.4});
  if(S.load>.72){const hp=clamp((S.load-.72)/.28,0,1),m=hA_at(P,S.a,30-(1-hp)*12-S.fire*3.4,-12);glow(c,m[0],m[1],8,K.ember,.65)}
  const R=HA_R3;{const L=[];for(let i=0;i<6;i++){const a=S.crank*.7+i*TAU/6;L.push(R[0]+Math.cos(a)*2.6,R[1]+Math.sin(a)*2.6,R[0]+Math.cos(a)*(R[2]-2.4),R[1]+Math.sin(a)*(R[2]-2.4))}hA_bones(c,L,1.4,BONE2)}
  tw_still(c,'hA3h',c=>hA_skulls(c,[[R[0],R[1]+.6,.55]]));
  const a=S.crank*.7+Math.PI*.9,H=[R[0]+Math.cos(a)*10.6,R[1]+Math.sin(a)*10.6];
  hA_cranker(c,K,47,-1,'hA3m',[H[0]+.6,H[1]-.4],[H[0]-.4,H[1]+.6],S.pull)}

/* ---------- D3b the Shroud loft: a charred loft lashed with bones, burial shrouds hung on it glowing with corpse-light;
   a mortar of bone throws a weighted shroud ---------- */
function hA_shroud(c,K,pts,folds){c.beginPath();hA_pts(c,pts);hA_FS(c,K.shroud,1.3);hA_lines(c,folds,K.shroudD,1)}
function hA_loftBackD(c,K){c.lineCap='round';c.lineJoin='round';
  c.fillStyle='rgba(110,8,14,.35)';ell(c,0,2,32,8);c.fill();
  hA_beams(c,[-11,-4,-11,-88,23,-4,23,-88],2.6,K.wdDk);
  hA_beams(c,[17,-28,23,-32,17,-56,23,-60,17,-84,23,-88],1.8,K.wdDk);
  hA_beams(c,[17,-4,23,-30,23,-34,17,-58],1.2,K.wdDk);
  /* the shroud on its pole on the left: a face stained into it */
  hA_beams(c,[-17,-74,-38,-78],1.6,K.wdD,K.wdL);
  hA_shroud(c,K,[-37,-77.6,-19,-74.4,-18.6,-50,-19.6,-42,-22,-45,-24,-38,-26.6,-43,-29.4,-37,-31.6,-42.6,-34.4,-40,-35.6,-48],[-33,-76,-32,-46,-27,-75,-26.6,-44,-22,-74.6,-21.6,-47]);
  c.beginPath();c.ellipse(-30.6,-62,1.6,2.2,0,0,TAU);c.moveTo(-23.6,-62);c.ellipse(-25,-62,1.4,2,0,0,TAU);c.moveTo(-25.6,-55);c.ellipse(-27.6,-55,2,1.2,0,0,TAU);hA_F(c,'rgba(70,60,50,.4)');
  hA_skulls(c,[[-35.6,-80.6,.5]]);
  c.beginPath();c.moveTo(-17,-56);c.lineTo(17,-56);c.lineTo(23,-60);c.lineTo(-11,-60);c.closePath();hA_FS(c,K.wd,1.2);
  c.beginPath();c.moveTo(-20,-84);c.lineTo(20,-84);c.lineTo(26,-88.4);c.lineTo(-14,-88.4);c.closePath();hA_FS(c,K.wd,1.3);
  c.beginPath();c.moveTo(-20,-84);c.lineTo(20,-84);c.lineTo(20,-80.6);c.lineTo(-20,-80.6);c.closePath();hA_FS(c,K.wdD,1.2);
  c.beginPath();c.moveTo(20,-84);c.lineTo(26,-88.4);c.lineTo(26,-85);c.lineTo(20,-80.6);c.closePath();hA_FS(c,K.wdDk,1.1);
  hA_lines(c,[-12,-85.4,22,-85.4,-16,-86.9,24,-86.9],K.grain,.8);
  hA_bones(c,[-14,-88.4,-14,-95,26,-88.4,26,-95,-14,-95,26,-95],1.2,BONE2);
  hA_beams(c,[-15.6,-87,-15.6,-111],1.8,K.wdD,K.wdL);hA_skulls(c,[[-15.6,-112.6,.55]]);
  rr(c,-.6,-93.4,7.2,6,1.4);hA_FS(c,K.wd2,1.2)}
function hA_loftFrontD(c,K){c.lineCap='round';c.lineJoin='round';
  hA_polys(c,[[-21.4,1,-13,1,-13.6,-4,-20.8,-4],[13,1,21.4,1,20.8,-4,13.6,-4]],K.st,OUT,1.2);
  hA_beams(c,[-17,-3,-17,-84,17,-3,17,-84],3.4,K.wd,K.wdL);
  hA_beams(c,[-17,-28,17,-28,-17,-56,17,-56],2.4,K.wd2,K.wdL);
  hA_beams(c,[-15.6,-4,15.6,-27,15.6,-4,-15.6,-27,-15.6,-30,4,-46,15.6,-30,-15.6,-54,-15.6,-58,15.6,-82,15.6,-58,-15.6,-82],1.6,K.wd2);
  hA_lines(c,[4,-46,6.6,-44.6,4,-46,5.6,-48.4],OUT,1.6);
  hA_skulls(c,[[0,-14.8,.55],[0,-41.4,.55],[0,-69,.55]]);
  hA_lines(c,[-18.4,-26,-15.6,-30,18.4,-54,15.6,-58,-18.4,-54,-15.6,-58],K.rope,1.4);
  /* a shroud over the right side's rail */
  hA_shroud(c,K,[17,-57,24,-61,25.6,-44,24.2,-39,22.4,-42,20.6,-37.6,18.6,-41],[19.6,-57,19.8,-42,22.6,-59,22.6,-41.6]);
  hA_bones(c,[-20,-84,-20,-91,20,-84,20,-91,-20,-91,20,-91],1.3,BONE);
  /* skulls for weights piled at the foot, a gravestone */
  hA_skulls(c,[[-29.6,-3,.95],[-22.4,-2.6,.9],[-26,-9.2,.85]]);
  c.beginPath();c.moveTo(25.6,1);c.lineTo(25.6,-10);c.arc(30,-10,4.4,Math.PI,0);c.lineTo(34.4,1);c.closePath();hA_FS(c,'#5d5560',1.3);hA_lines(c,[30,-11.4,30,-4.6,28,-9,32,-9],'#2a2228',1.1)}
/* the mortar of bone: a bell of ribs hooped with black iron; the folded shroud in its mouth, skulls for weights */
function hA_gun4D(c,K,fire,hp,t){c.translate(-fire*2.8,0);
  c.beginPath();c.moveTo(-8,-5);c.quadraticCurveTo(3,-5.2,8,-7);c.quadraticCurveTo(11.6,-8.6,13,-9.6);c.lineTo(13,9.6);c.quadraticCurveTo(11.6,8.6,8,7);c.quadraticCurveTo(3,5.2,-8,5);c.quadraticCurveTo(-10.6,0,-8,-5);c.closePath();hA_FS(c,BONE2,1.6);
  c.beginPath();for(const v of[-.6,-.2,.2,.6]){c.moveTo(-7.4,v*7.6);c.quadraticCurveTo(4,v*8,12.4,v*15.2)}hA_S(c,'rgba(60,40,30,.55)',.9);
  c.beginPath();c.moveTo(-6,-3.4);c.quadraticCurveTo(4,-4.2,11.6,-7.6);hA_S(c,BONE,1.1);
  hA_lines(c,[-2,-5.2,-2,5.2,5,-6,5,6],OUT,2.6);hA_lines(c,[-2,-5.2,-2,5.2,5,-6,5,6],'#2a2228',1.5);
  c.beginPath();c.arc(-10.2,0,2.4,0,TAU);hA_FS(c,BONE,1.1);
  c.beginPath();c.ellipse(13,0,2.6,9.6,0,0,TAU);hA_FS(c,BONE2,1.4);c.beginPath();c.ellipse(13.3,0,1.8,8,0,0,TAU);hA_F(c,'#0e1a0e');
  if(hp>0){const k=hA_e(hp),x=13-4+k*4.4;c.beginPath();c.moveTo(x,-7);c.quadraticCurveTo(x+5.6,-6,x+5.2,0);c.quadraticCurveTo(x+5.6,6,x,7);c.closePath();hA_FS(c,K.shroud,1.1);
    hA_lines(c,[x+1.4,-5.4,x+3.6,-1,x+1,1.6,x+3.4,5],K.shroudD,.9);hA_skulls(c,[[x+.6,-6.2,.42],[x+5.2,.2,.42],[x+.6,6.6,.42]])}
  c.beginPath();c.arc(0,0,2.6,0,TAU);hA_FS(c,'#2a2228',1.1)}
function hA_shroudman(c,K,x,f){hA_man(c,K,x,0,f,'body');hA_man(c,K,x,0,f,'arms',[x+f*6,-12.6],[x+f*7.4,-13.4]);
  hA_shroud(c,K,[x+f*3,-15,x+f*10,-14.4,x+f*10.6,-6,x+f*9,-3.4,x+f*7.4,-5.4,x+f*5.6,-3,x+f*3.4,-6.4],[x+f*5.6,-14.6,x+f*5.8,-6,x+f*8,-14.4,x+f*8.4,-5.6])}
function hA_D4(c,st,K){const S=hA_state(st,4),P=HA_PIV[4],s=S.a>-1.85?1:-1,t=S.t,gx=P[0]-11*s,g=.75+.25*Math.sin(t*1.9);
  tw_still(c,'hA4b',c=>hA_loftBackD(c,K));
  glow(c,-27,-58,22,K.green,.32*g);
  hA_man1(c,K,gx,-86.6,s,'hA4g');
  hA_gunAt(c,K,P,S,c=>hA_gun4D(c,K,S.fire,clamp((S.load-.6)/.4,0,1),t),{x:gx,y:-86.6,s,gx:-9.6,gy0:-3.4,gy1:3.6,rec:2.8});
  {const m=hA_at(P,S.a,14-S.fire*2.8,0);glow(c,m[0],m[1],11+S.fire*10,K.green,.5*g+S.fire*.4)}
  hA_smoke(c,P,S.a,P[2]+3,S.fire,'#8fbf8a');
  tw_still(c,'hA4f',c=>{hA_loftFrontD(c,K);hA_shroudman(c,K,33,-1)});
  glow(c,22,-48,12,K.green,.3*g);
  hA_pennant(c,K,-15.6,-111,t,-1,20,8.5)}

DTOWER_ART.hook=function(c,l,st){st=st||{};const f=hA_form(l,st.br==='b');c.save();try{[null,hA_D1,hA_D2,hA_D3,hA_D4][f](c,st,HA_D)}finally{c.restore()}};
/* ================= the harpoon in flight: tip at the origin, flying along +x (flipped back when the frame shows it upside down) ================= */
SHOT_ART.harpoon=function(c,p,dead){const m=c.getTransform(),fl=m.c+m.d<0,lj=c.lineJoin,lc=c.lineCap,tw=p&&p.tw,big=!!(tw&&tw.lvl>=3&&tw.br!=='b'),K=dead?HA_D:HA_L;
  if(fl)c.scale(1,-1);c.lineJoin='round';c.lineCap='round';
  c.beginPath();c.moveTo(-31,-1.3);c.lineTo(-58,-.15);c.lineTo(-58,.15);c.lineTo(-31,1.3);hA_F(c,dead?'rgba(255,120,90,.2)':'rgba(255,255,255,.3)');
  if(big){if(dead){hA_claw(c,K,-27,-7);glow(c,0,-5,8,K.ember,.7)}else hA_hook(c,K,-27,-5.4)}
  else if(dead){hA_harpD(c,K,-29,0);glow(c,-4,0,7,K.ember,.6)}
  else hA_harp(c,K,-29,0);
  if(fl)c.scale(1,-1);c.lineJoin=lj;c.lineCap=lc};

/* a net's mesh: diamonds round (x,y) out to R, squashed by q (seen from above), cells s across, turned a; sag pulls the middle down (one path) */
function hA_mesh(c,x,y,R,q,s,a,sag){const ca=Math.cos(a),sa=Math.sin(a),P=(u,v)=>{const X=u*ca-v*sa,Y=u*sa+v*ca;return[x+X,y+Y*q+sag*(1-Math.min(1,(X*X+Y*Y)/(R*R)))]};c.beginPath();
  for(let k=-R;k<=R+.01;k+=s){for(const sw of[0,1]){let first=true;for(let m=-R;m<=R+.01;m+=R/4){const p=sw?P(m,k):P(k,m);if(first){c.moveTo(p[0],p[1]);first=false}else c.lineTo(p[0],p[1])}}}}
/* ================= HOOK_ART: the line, the net, a flyer held down (world coordinates) ================= */
const HOOK_ART={
  /* the line from the muzzle (x0,y0) to the harpoon or the flyer (x1,y1): k 0 slack (it sags), 1 taut (straight, quivering).
     l 1 a rope, 2 and 3 a chain; dead: a strand of sinew, or a chain of vertebrae on a sinew */
  line(c,x0,y0,x1,y1,k,t,dead,l){k=clamp(+k||0,0,1);const dx=x1-x0,dy=y1-y0,d=Math.hypot(dx,dy)||1,sag=(1-k)*Math.min(44,d*.2),q=k*Math.sin(t*47)*.9,
      cx=(x0+x1)/2-dy/d*q,cy=(y0+y1)/2+sag*2+dx/d*q,ch=l>=2;
    c.save();c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(cx,cy,x1,y1);
    if(dead){if(ch){hA_S(c,OUT,4.6);hA_S(c,'#6a2420',2);c.setLineDash([2.4,1.7]);c.lineCap='butt';hA_S(c,OUT,4);hA_S(c,BONE2,2.8)}
      else{hA_S(c,OUT,3.2);hA_S(c,'#8e3a34',1.8);c.setLineDash([3,2.6]);hA_S(c,'#c8604e',.8)}}
    else if(ch){hA_S(c,OUT,3.8);hA_S(c,'#5d6578',2.4);c.setLineDash([2.6,2]);hA_S(c,'#b6bece',1.3)}
    else{hA_S(c,OUT,3);hA_S(c,'#dcc68e',1.6);c.setLineDash([1.6,2.4]);hA_S(c,'#a88f58',1.1)}
    c.restore()},
  /* a net: u 0..1 as it flies (a bundle, then spreading to r, seen a little from above, weights at its rim); u > 1 just after it lands
     (spreading and sagging), alpha fading it. Dead: a burial shroud, skulls for weights, corpse-light */
  net(c,x,y,r,u,t,dead,alpha){alpha=alpha==null?1:clamp(alpha,0,1);if(alpha<=.01)return;c.save();c.globalAlpha=alpha;c.lineCap='round';c.lineJoin='round';
    const land=u>1,g=land?1+(u-1)*1.2:1-Math.pow(1-clamp(u,0,1),3),R=lerp(5,r,g),ry=R*(land?.36:.5),dome=land?-R*.04:R*.16,sp=t*2.2,n=8;
    if(u<.18&&!land){const b=5.4+u*8;c.beginPath();c.ellipse(x,y,b,b*.8,t*6,0,TAU);hA_FS(c,dead?HA_D.shroud:'#e9dfc4',1.3);
      hA_lines(c,[x-b*.7,y-b*.2,x+b*.6,y+b*.4,x-b*.2,y-b*.7,x+b*.3,y+b*.6],dead?HA_D.shroudD:'#a8956a',.9);
      if(dead)hA_skulls(c,[[x-b,y,.35],[x+b,y+.4,.35]]);else hA_ells(c,[[x-b,y,1.6],[x+b,y+.4,1.6],[x,y-b*.8,1.6]],'#6d6870',OUT,.9);c.restore();return}
    const P=[];for(let i=0;i<n;i++){const a=sp+i*TAU/n,w=land?Math.sin(a*2+t)*1.2:0;P.push([x+Math.cos(a)*R,y+Math.sin(a)*ry+(land?Math.max(0,Math.sin(a))*R*.12:0)+w])}
    if(dead){if(!land||u<1.1)glow(c,x,y+dome,R*1.1,HA_D.green,.35);
      c.beginPath();for(let i=0;i<n;i++){const p=P[i],q=P[(i+1)%n],mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2;if(!i)c.moveTo(p[0],p[1]);c.quadraticCurveTo(mx+(mx-x)*.12,my+(my-y)*.12+(i%2?2.6:-1),q[0],q[1])}c.closePath();
      c.fillStyle='rgba(214,207,186,.82)';c.fill();hA_S(c,OUT,1.2);
      c.beginPath();for(let i=0;i<n;i+=2){c.moveTo(x,y+dome);c.lineTo(P[i][0],P[i][1])}hA_S(c,'rgba(120,110,90,.6)',.9);
      c.beginPath();c.ellipse(x-R*.18,y+dome-ry*.1,R*.09,R*.12,0,0,TAU);c.moveTo(x+R*.27,y+dome-ry*.1);c.ellipse(x+R*.18,y+dome-ry*.1,R*.09,R*.12,0,0,TAU);hA_F(c,'rgba(60,50,40,.45)');
      hA_skulls(c,[[P[1][0],P[1][1]+1,.4],[P[3][0],P[3][1]+1,.4],[P[5][0],P[5][1]+1,.4],[P[7][0],P[7][1]+1,.4]])}
    else{const cy=y+dome*.5;c.beginPath();c.ellipse(x,cy,R,ry,0,0,TAU);hA_F(c,'rgba(240,232,210,.18)');
      c.save();c.clip();hA_mesh(c,x,cy,R,ry/R,Math.max(4.2,R/4.6),sp*.35+.785,land?R*.05:0);hA_S(c,'rgba(240,232,210,.85)',1);c.restore();
      c.beginPath();c.moveTo(P[0][0],P[0][1]);for(let i=1;i<=n;i++){const p=P[i%n],o=P[i-1],mx=(p[0]+o[0])/2,my=(p[1]+o[1])/2;c.quadraticCurveTo(mx+(mx-x)*.08,my+(my-y)*.08+1.6,p[0],p[1])}hA_S(c,OUT,2.8);hA_S(c,'#e9dfc4',1.4);
      hA_ells(c,P.map(p=>[p[0],p[1]+1.2,2]),'#6d6870',OUT,1)}
    c.restore()},
  /* drawn over a flyer hauled down, on its body (x,y), r its radius: 'hook' a harpoon in it with a short taut line stub pointing back up; 'net' netting
     wrapped over it with weights. torn (the Dragon hook): a ragged tear in its wing */
  pinned(c,x,y,r,t,dead,kind,torn){const j=Math.sin(t*23)*.5;c.save();c.lineCap='round';c.lineJoin='round';
    if(torn){const tx=x+r*.95,ty=y-r*.15;c.beginPath();c.moveTo(tx-r*.2,ty-r*.42);c.lineTo(tx+r*.06,ty-r*.16);c.lineTo(tx-r*.16,ty+r*.02);c.lineTo(tx+r*.12,ty+r*.24);c.lineTo(tx-r*.08,ty+r*.42);hA_S(c,OUT,2.8);hA_S(c,dead?'#ff5a3c':'#9c1c18',1.4);
      hA_ells(c,[[tx+r*.04,ty+r*.56,.9,1.3]],dead?'#9c1c18':'#b3262a')}
    if(kind==='net'){const R=r*1.15;
      if(dead){c.beginPath();c.moveTo(x-R,y+r*.3);c.quadraticCurveTo(x-R*1.05,y-R*.9,x,y-R*.98);c.quadraticCurveTo(x+R*1.05,y-R*.9,x+R,y+r*.3);c.lineTo(x+R*.62,y+r*.1);c.lineTo(x+R*.3,y+r*.5);c.lineTo(x-.1*R,y+r*.16);c.lineTo(x-R*.4,y+r*.52);c.lineTo(x-R*.7,y+r*.12);c.closePath();
        c.fillStyle='rgba(214,207,186,.78)';c.fill();hA_S(c,OUT,1.1);hA_lines(c,[x-R*.5,y-R*.6,x-R*.4,y+r*.3,x+R*.1,y-R*.8,x+R*.2,y+r*.3],'rgba(120,110,90,.6)',.9);
        hA_skulls(c,[[x-R*.95,y+r*.5+j,.36],[x+R*.95,y+r*.5-j,.36]])}
      else{c.beginPath();c.moveTo(x-R,y+r*.5);c.quadraticCurveTo(x-R*1.1,y-R*1.15,x,y-R*1.05);c.quadraticCurveTo(x+R*1.1,y-R*1.15,x+R,y+r*.5);c.quadraticCurveTo(x,y+r*.9,x-R,y+r*.5);c.closePath();
        hA_F(c,'rgba(240,232,210,.14)');c.save();c.clip();hA_mesh(c,x,y,R*1.3,1,Math.max(3.4,R/3.4),.785+Math.sin(t*7)*.04,0);hA_S(c,'rgba(240,232,210,.9)',1);c.restore();
        c.beginPath();c.moveTo(x-R*1.05,y+r*.5);c.quadraticCurveTo(x,y+r*.9,x+R*1.05,y+r*.5);hA_S(c,OUT,2.6);hA_S(c,'#e9dfc4',1.3);
        hA_ells(c,[[x-R*1.05,y+r*.64+j,2],[x,y+r*.9,2],[x+R*1.05,y+r*.64-j,2]],'#6d6870',OUT,1)}}
    else{const a=-2.35+Math.sin(t*9)*.06,ca=Math.cos(a),sa=Math.sin(a),bx=x+ca*r*.15,by=y+sa*r*.15,ex=x+ca*r*1.35,ey=y+sa*r*1.35,lx=ex+ca*r*.9+j,ly=ey+sa*r*.9;
      c.beginPath();c.moveTo(ex,ey);c.lineTo(lx,ly);hA_S(c,OUT,2.8);hA_S(c,dead?'#8e3a34':'#dcc68e',1.4);
      c.beginPath();c.moveTo(bx,by);c.lineTo(ex,ey);hA_S(c,OUT,3.4);hA_S(c,dead?BONE:'#b9c1cd',1.9);
      c.beginPath();c.arc(ex+ca*1.4,ey+sa*1.4,1.6,0,TAU);hA_S(c,OUT,2.2);hA_S(c,dead?BONE2:'#8d97aa',1);
      const px=x-ca*r*.55,py=y-sa*r*.55;hA_polys(c,[[px,py,px-ca*3.4+sa*2.6,py-sa*3.4-ca*2.6,px-ca*1.4,py-sa*1.4]],dead?'#ff5a26':'#c9d0db',OUT,.9);
      if(!dead)hA_ells(c,[[x+r*.22,y+r*.3,.9,1.4]],'#b3262a')}
    c.restore()}
};
