/* ================= abilities past level 3: the pieces on the towers, their tiles, their things on the field =================
   four parts: A the Ironhold, the Muster yard and the Roost; B the Rocket cart, the Kiln and the Delving rig; C the Moonwell and the Witch's hut
   (and the great cat); D the Tithe barn, the Drum tower and the Toll gate. Each part's top-level names start abA_ .. abD_.
   ABIL_ART[id](c,t,rank,top,time,D,act,charge,S)  the ability's piece over its tower (the foot at 0,0, up is -y); act 1 when used, falling to 0; charge 0..1
     for the timed ones; rank 3 (the crowned tower) gilded; D the dead world. The first ability of a tower sits on the left, the second on the right.
   ABIL_ART[id+'Broom'](c,x,y,face,rank,time,D,act,charge)  the Broom witch's pieces on her broom.
   ABIL_ICON[id](c,D)  the ring tile's picture, centred, about 40 across.
   ABIL_ART.bigCat, .dragonRocket, .seekerShot, .stormCloud, .snowCloud, .fireWall, .webGround, .wantedMark: the abilities' things on the field (0505k-abil.js).
   Nothing here rolls the battle's dice. */
const ABIL_ART={},ABIL_ICON={};

/* ---------------- part A ---------------- */
/* abilities art, part A: the Thunder Keep (rod, bell), the Bulwark (banner, barbs), the Knights' chapter (holy, fourth), the Rangers' lodge (poison, hmark),
   the Hawkeye Spire (deadeye, hawk2), the Volley Tower (arain, cover). Each piece sits on its tower's own frame (foot 0,0; up is -y); rank 3 is gilded. */
function abA_k(col){return REMAP&&typeof col==='string'?REMAP(col):col}
function abA_F(c,col){c.fillStyle=abA_k(col);c.fill()}
function abA_S(c,col,w){c.strokeStyle=abA_k(col);c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke()}
function abA_ee(u){u=clamp(u,0,1);return u*u*(3-2*u)}
function abA_h(n){const s=Math.sin(n*12.9898+78.233)*43758.5453;return s-Math.floor(s)}
/* straight members [x0,y0,x1,y1,...]: the outline, then the colour */
function abA_bar(c,L,w,col){c.beginPath();for(let i=0;i<L.length;i+=4){c.moveTo(L[i],L[i+1]);c.lineTo(L[i+2],L[i+3])}abA_S(c,OUT,w+2.4);abA_S(c,col,w)}
function abA_gold(D){return D?'#d9b450':'#f2d16b'}
function abA_trim(rank,D){return rank>=3||!D?abA_gold(D):BONE}
/* a tile: a soft disc of the ability's light behind the piece */
function abA_tile(c,rgb){glow(c,0,0,24,rgb,.3)}

/* ---------- the Lightning rod: an iron mast, a copper coil, a spike; the tip gathers light as it charges and spits a bolt when used (local: the mast's foot) ---------- */
function abA_rodP(c,rank,time,D,act,charge){const G=rank>=3,iron=D?'#3a3540':'#4b505f',ironL=D?'#7a7080':'#a8b0c0',cop=D?'#9a4e2a':'#d9884a',rgb=D?'255,90,60':'150,215,255',gold=abA_gold(D),yt=-78,ch=clamp(charge,0,1),a=clamp(act,0,1);
  abA_bar(c,[0,0,0,yt-2],2.8,iron);c.beginPath();c.moveTo(-.7,-3);c.lineTo(-.7,yt+2);abA_S(c,ironL,.8);
  ell(c,0,1,2.6,2.6);fs(c,G?gold:iron,OUT,1.2);
  if(rank>=2){c.beginPath();for(const y of[-54,-49.5]){c.moveTo(-4.4,y);c.lineTo(4.4,y);c.lineTo(3.6,y+3);c.lineTo(-3.6,y+3);c.closePath()}fs(c,D?BONE2:'#e8eef5',OUT,1.1)}
  /* the coil */
  const Z=()=>{c.beginPath();for(let i=0;i<=9;i++){const y=-60-i*2,x=(i%2?4.6:-4.6);if(i)c.lineTo(x,y);else c.moveTo(x,y)}};
  Z();abA_S(c,OUT,3.8);abA_S(c,G?gold:cop,2);
  glow(c,0,yt-7,7+9*ch+24*a,rgb,.08+.5*ch*ch+.6*a);
  if(ch>.4||a>0){Z();abA_S(c,`rgba(${rgb},${Math.min(1,(ch-.4)*1.5+a)})`,1.1)}
  /* the spike (three prongs from rank 2) and its ball */
  c.beginPath();c.moveTo(-1.9,yt-1);c.lineTo(0,yt-14);c.lineTo(1.9,yt-1);c.closePath();
  if(rank>=2)for(const s of[-1,1]){c.moveTo(s*1.2,yt-2);c.lineTo(s*6,yt-9);c.lineTo(s*.4,yt-5);c.closePath()}
  fs(c,G?gold:ironL,OUT,1.1);ell(c,0,yt-1,2.8,2.4);fs(c,G?gold:cop,OUT,1.2);
  /* sparks when it is full; a bolt when it fires */
  if(ch>=.999||a>0){const k=Math.floor(time*14);c.beginPath();for(let i=0;i<3;i++){const an=abA_h(k+i*7)*TAU,r1=8+abA_h(k+i*3)*4,x0=Math.cos(an)*4,y0=yt-12+Math.sin(an)*3.2,x1=Math.cos(an)*r1,y1=yt-12+Math.sin(an)*r1*.8;c.moveTo(x0,y0);c.lineTo((x0+x1)/2+1.5,(y0+y1)/2-1);c.lineTo(x1,y1)}
    abA_S(c,D?'#ffb0a0':'#eaffff',1)}
  if(a>0){const k=Math.floor(time*20);c.beginPath();let x=0,y=yt-14;c.moveTo(x,y);for(let i=1;i<=4;i++){x=-i*5+(abA_h(k+i)-.5)*5;y=yt-14-i*6+(abA_h(k*1.7+i)-.5)*4;c.lineTo(x,y)}
    c.globalAlpha=a;abA_S(c,`rgba(${rgb},.6)`,3.6);abA_S(c,D?'#ffd8cc':'#f4fdff',1.3);c.globalAlpha=1}}

/* ---------- the Storm bell: a bronze bell on a bracket; it swings and rings when the shockwave goes off (local: where it hangs) ---------- */
function abA_bellP(c,rank,time,D,act){const G=rank>=3,b=D?'#8a5a3e':G?'#f2c94c':'#d8a93f',bD=D?'#4a3024':'#9a6e1e',bL=D?'#c89a74':'#fff0b0',a=clamp(act,0,1),sw=Math.sin(time*15)*.5*a+Math.sin(time*1.3)*.03;
  if(G)glow(c,0,9,18,D?'255,200,120':'255,220,120',.3);
  c.save();c.rotate(sw);
  rr(c,-2.2,-1.2,4.4,4,1.4);fs(c,bD,OUT,1.2);
  const B=()=>{c.beginPath();c.moveTo(-3.6,2.4);c.quadraticCurveTo(-5,4,-5.2,9);c.quadraticCurveTo(-5.6,13.4,-8.4,15.6);c.lineTo(8.4,15.6);c.quadraticCurveTo(5.6,13.4,5.2,9);c.quadraticCurveTo(5,4,3.6,2.4);c.quadraticCurveTo(0,1.2,-3.6,2.4);c.closePath()};
  B();fs(c,b,OUT,1.6);
  c.beginPath();c.moveTo(1.5,2);c.quadraticCurveTo(3.4,4,3.6,9);c.quadraticCurveTo(4,13,6.4,15.2);c.lineTo(8.4,15.6);c.quadraticCurveTo(5.6,13.4,5.2,9);c.quadraticCurveTo(5,4,3.6,2.4);c.closePath();abA_F(c,'rgba(60,30,0,.22)');
  c.beginPath();c.moveTo(-2.6,4.2);c.quadraticCurveTo(-3.4,9.6,-5.4,13.4);abA_S(c,bL,1.3);
  c.beginPath();c.moveTo(-7.6,13.8);c.lineTo(7.6,13.8);if(rank>=2){c.moveTo(-4.9,7.4);c.quadraticCurveTo(0,8.6,4.9,7.4)}abA_S(c,bD,1.2);
  if(D){c.beginPath();c.moveTo(1,3);c.lineTo(-.6,7);c.lineTo(1.4,9.6);c.lineTo(.2,13.4);abA_S(c,'#140c10',1)}
  ell(c,-sw*7,16.6,2,2);fs(c,bD,OUT,1.1);c.restore();
  if(a>.02){c.beginPath();for(const r of[12,16.5,21]){const rr_=r*(1.15-a*.15);for(const s of[0,Math.PI]){c.moveTo(Math.cos(s-.45)*rr_,9+Math.sin(s-.45)*rr_);c.arc(0,9,rr_,s-.45,s+.45)}}c.globalAlpha=a;abA_S(c,D?'#ff9a7a':'#fff1b0',1.5);c.globalAlpha=1}}

/* ---------- the Banner of defiance: furled on its crossbar low on the pole while it charges, hoisted as the charge builds, unfurled when ready, streaming when raised (local: the pole's foot) ---------- */
function abA_banP(c,rank,time,D,act,charge,H){const G=rank>=3,red=D?'#5e0a0e':'#c8443a',redD=D?'#3c0508':'#8c2a26',wood=D?'#2a2228':'#7c5228',gold=abA_gold(D),a=clamp(act,0,1),ch=clamp(charge,0,1),
    h=Math.max(ch,abA_ee(a*1.6)),u=Math.max(abA_ee((ch-.9)/.1),abA_ee(a*2.4)),yb=lerp(-H*.52,-H+7,h),L=5+23*u,sw=Math.sin(time*1.7)*.9+a*Math.sin(time*13)*2.4,fl=a*2.5;
  if(a>0)glow(c,0,yb+L*.5,22+10*a,'232,87,75',.5*a);
  abA_bar(c,[0,2,0,-H],2.8,wood);ell(c,0,2.4,4.6,1.9);fs(c,D?'#3a3540':'#8f99aa',OUT,1.1);
  poly(c,[-2.2,-H+.5,2.2,-H+.5,0,-H-7]);fs(c,rank>=2?abA_trim(rank,D):(D?BONE2:'#a8b0c0'),OUT,1.1);
  /* the cloth: a swallowtail, its tails stirring; a gold tower on it (a bone ring in the dark) */
  const P=()=>{c.beginPath();c.moveTo(-7,yb+1);c.lineTo(7,yb+1);c.lineTo(7+fl+sw*.5,yb+L);c.lineTo(sw*.8,yb+L-Math.min(5,L*.3));c.lineTo(-7-fl+sw*.5,yb+L);c.closePath()};
  P();fs(c,red,OUT,1.5);
  c.beginPath();c.moveTo(1.5,yb+1.5);c.lineTo(7,yb+1.5);c.lineTo(7+fl+sw*.5,yb+L);c.lineTo(sw*.8,yb+L-Math.min(5,L*.3));c.closePath();abA_F(c,'rgba(40,0,0,.18)');
  if(G){P();abA_S(c,gold,1);}
  if(u>.55){const ex=sw*.35,ey=yb+L*.42,k=Math.min(1,(u-.55)*3);c.save();c.translate(ex,ey);c.scale(k,k);c.beginPath();
    if(D){c.arc(0,0,3.6,0,TAU);c.moveTo(1.6,0);c.arc(0,0,1.6,0,TAU);c.fillStyle=abA_k(BONE);c.fill('evenodd')}
    else{c.moveTo(-3.4,4.4);c.lineTo(-3.4,-2.6);c.lineTo(-4.2,-2.6);c.lineTo(-4.2,-5.4);c.lineTo(-2.4,-5.4);c.lineTo(-2.4,-4.2);c.lineTo(-.9,-4.2);c.lineTo(-.9,-5.4);c.lineTo(.9,-5.4);c.lineTo(.9,-4.2);c.lineTo(2.4,-4.2);c.lineTo(2.4,-5.4);c.lineTo(4.2,-5.4);c.lineTo(4.2,-2.6);c.lineTo(3.4,-2.6);c.lineTo(3.4,4.4);c.closePath();abA_F(c,'#f2d16b')}c.restore()}
  if(u<.999){const k=1-u;rr(c,-8.6,yb+L-3,17.2,6,3);fs(c,redD,OUT,1.3);c.beginPath();for(const x of[-4,4]){c.moveTo(x,yb+L-3.4);c.lineTo(x,yb+L+3.4)}c.globalAlpha=k;abA_S(c,D?BONE2:'#e2c272',1.4);c.globalAlpha=1}
  abA_bar(c,[-8.5,yb,8.5,yb],2,rank>=2?abA_trim(rank,D):wood);
  if(rank>=2){c.beginPath();for(const s of[-1,1]){c.moveTo(s*8.5+1.5,yb+1.5);c.ellipse(s*8.5,yb+3,1.5,2.2,0,0,TAU)}fs(c,abA_trim(rank,D),OUT,.9)}}

/* ---------- Barbed walls: bands of hooked iron barbs round the right drum tower (bone shards in the dark); they bristle when struck ---------- */
function abA_barbBand(c,cx,y,r,rank,D,act,time,n,a0,a1){const G=rank>=3,e=act*2.6,T=[],an=[];a0=a0==null?.05:a0;a1=a1==null?2.6:a1;for(let i=0;i<n;i++)an.push(a0+i*((a1-a0)/(n-1)));
  c.beginPath();c.ellipse(cx,y,r+.6,2.9,0,0,Math.PI);abA_S(c,OUT,4.6);abA_S(c,D?'#5a3a2a':'#3e434f',2.6);
  c.beginPath();for(const a of an){const bx=cx+Math.cos(a)*(r+.4),by=y+Math.sin(a)*2.8,dx=Math.cos(a),dy=Math.sin(a)*.55+.3,l=Math.hypot(dx,dy),ux=dx/l,uy=dy/l,L=7.6+e,px=-uy,py=ux;
    const tx=bx+ux*L,ty=by+uy*L;c.moveTo(bx+px*2.2,by+py*2.2);c.quadraticCurveTo(bx+ux*L*.6+px*.6,by+uy*L*.6+py*.6,tx,ty);c.quadraticCurveTo(bx+ux*L*.4-px*.4,by+uy*L*.4-py*.4+1.2,bx-px*2.2,by-py*2.2);c.closePath();T.push([tx,ty,ux,uy])}
  fs(c,D?BONE2:'#5d6475',OUT,1.1);
  c.beginPath();for(const q of T){c.moveTo(q[0],q[1]);c.lineTo(q[0]-q[2]*2.6-q[3]*1.1,q[1]-q[3]*2.6+q[2]*1.1);c.lineTo(q[0]-q[2]*2.6+q[3]*1.1,q[1]-q[3]*2.6-q[2]*1.1);c.closePath()}
  abA_F(c,G?abA_gold(D):(D?BONE:'#c9d0da'));
  if(act>0){c.beginPath();for(const q of T){c.moveTo(q[0]+1.6,q[1]);c.arc(q[0],q[1],1.6*act,0,TAU)}c.globalAlpha=act;abA_F(c,'#fff4c0');c.globalAlpha=1}
  return T}

/* ---------- the Holy strike: a gold sunburst on a standard (a bone sun with a pale light in the dark); it blazes when a knight strikes (local: the pole's foot) ---------- */
function abA_holyP(c,rank,time,D,act,H){const G=rank>=3,gold=D?BONE:'#f2d16b',goldD=D?BONE2:'#c8962e',lite=D?'#ffffff':'#fff4c0',rgb=D?'160,205,255':'255,226,140',a=clamp(act,0,1),y=-H,ro=time*.35;
  abA_bar(c,[0,3,0,y+6],2.6,G?abA_gold(D):(D?'#2a2228':'#8a6236'));
  ell(c,0,3,4,1.8);fs(c,D?'#5d5866':'#aab3c1',OUT,1.1);
  glow(c,0,y,14+(G?6:0)+22*a,rgb,.25+(G?.15:0)+.6*a);
  c.beginPath();for(let i=0;i<12;i++){const an=ro+i*TAU/12,R=(i%2?8.4:11.2)+3*a,w=i%2?.2:.25;c.moveTo(Math.cos(an-w)*5,y+Math.sin(an-w)*5);c.lineTo(Math.cos(an)*R,y+Math.sin(an)*R);c.lineTo(Math.cos(an+w)*5,y+Math.sin(an+w)*5)}
  fs(c,gold,OUT,1.1);
  if(rank>=2){abA_bar(c,[0,y-10,0,y-19.5,-3.4,y-16,3.4,y-16],1.7,G?abA_gold(D):goldD)}
  ell(c,0,y,6,6);fs(c,G&&D?abA_gold(D):gold,OUT,1.5);ell(c,0,y,3.8,3.8);abA_F(c,lite);
  c.beginPath();c.moveTo(0,y-2.8);c.lineTo(0,y+2.8);c.moveTo(-2.6,y-.4);c.lineTo(2.6,y-.4);abA_S(c,D?'#5a8ad0':'#c8443a',1.5);
  if(a>0){ell(c,0,y,6,6);c.globalAlpha=a*.75;abA_F(c,'#ffffff');c.globalAlpha=1}}

/* ---------- the Fourth knight: his kit on a stand, a great helm over a shield in the order's arms (a sword planted for a grave in the dark) (local: the stand's foot) ---------- */
function abA_kitP(c,rank,time,D,act){const G=rank>=3,st=D?'#6a6474':'#d3dae5',stD=D?'#34303b':'#9aa3b2',stL=D?'#a8a4b8':'#f8fafd',gold=abA_gold(D),a=clamp(act,0,1);
  if(G||a>0)glow(c,0,-24,18+10*a,D?'160,205,255':'255,220,120',.22+.5*a);
  if(D){/* a greatsword planted in the earth, its crossguard the shoulders */
    poly(c,[-1.8,2,1.8,2,2,-24,-2,-24]);fs(c,'#5a5560',OUT,1.3);abA_bar(c,[-7,-25,7,-25],2,'#3a3038');abA_bar(c,[0,-26,0,-31],1.8,'#2a2026')}
  else abA_bar(c,[0,2,0,-31,-7.4,-24.5,7.4,-24.5],2.6,'#8a6236');
  /* the helm */
  if(rank>=2){c.beginPath();c.moveTo(-1,-42);c.quadraticCurveTo(-6,-48,-12,-44.5);c.quadraticCurveTo(-8,-45.6,-6.4,-41.6);c.quadraticCurveTo(-4,-40.6,-1,-42);c.closePath();fs(c,D?'#1f1a22':'#c8443a',OUT,1.1)}
  c.beginPath();c.moveTo(-5.2,-30.4);c.lineTo(-5.6,-38);c.quadraticCurveTo(-5.2,-43,0,-43.2);c.quadraticCurveTo(5.2,-43,5.6,-38);c.lineTo(5.2,-30.4);c.closePath();fs(c,st,OUT,1.5);
  c.beginPath();c.moveTo(1.6,-42.6);c.quadraticCurveTo(5.2,-42.6,5.6,-38);c.lineTo(5.2,-30.4);c.lineTo(1.6,-30.4);c.closePath();abA_F(c,'rgba(30,30,60,.2)');
  c.beginPath();c.moveTo(-3.8,-37.4);c.lineTo(3.8,-37.4);c.moveTo(0,-35.6);c.lineTo(0,-31);abA_S(c,OUT,1.5);
  c.beginPath();c.moveTo(-3.6,-41);c.quadraticCurveTo(-4.4,-39.6,-4.4,-38.4);abA_S(c,stL,1);
  if(G){poly(c,[-5,-42.4,-5,-46,-2.8,-44,0,-47.4,2.8,-44,5,-46,5,-42.4]);fs(c,gold,OUT,1)}
  /* the shield */
  const S=()=>{c.beginPath();c.moveTo(-7,-21.6);c.lineTo(7,-21.6);c.lineTo(7,-14.6);c.quadraticCurveTo(6.4,-8.4,0,-5);c.quadraticCurveTo(-6.4,-8.4,-7,-14.6);c.closePath()};
  S();fs(c,D?'#1f1a22':'#e2c25c',OUT,1.6);
  c.beginPath();c.moveTo(0,-20.4);c.lineTo(0,-7);c.moveTo(-5.6,-16);c.lineTo(5.6,-16);abA_S(c,D?BONE2:'#c8443a',2.4);
  c.beginPath();c.moveTo(.8,-21);c.lineTo(6.4,-21);c.lineTo(6.4,-14.6);c.quadraticCurveTo(5.8,-9,.8,-5.8);c.closePath();abA_F(c,'rgba(60,30,0,.16)');
  if(G){S();c.save();c.clip();S();abA_S(c,gold,2.6);c.restore();S();abA_S(c,OUT,1.2)}
  if(a>0){S();c.globalAlpha=a*.6;abA_F(c,'#ffffff');c.globalAlpha=1}}

/* ---------- Poison arrows: an iron pot of green poison on the coals, arrows steeping in it; it bubbles (local: the pot's foot) ---------- */
function abA_potP(c,rank,time,D,act){const G=rank>=3,pot=D?'#262028':'#3a3540',potL=D?'#5a4e58':'#6a6478',liq=D?'#a8ff6a':'#8fdc5a',liqD=D?'#4f9a3a':'#4f9e3a',rgb=D?'130,255,110':'143,220,90',a=clamp(act,0,1),gold=abA_gold(D);
  const A=[[-2.8,-9,-7.4,-31],[1,-9,1.4,-34]];if(rank>=2)A.push([4,-9,8.6,-30]);
  c.beginPath();for(const q of A){c.moveTo(q[0],q[1]);c.lineTo(q[2],q[3])}abA_S(c,OUT,2.8);abA_S(c,D?BONE2:'#c99a5c',1.4);
  c.beginPath();for(const q of A){const dx=q[2]-q[0],dy=q[3]-q[1],l=Math.hypot(dx,dy),ux=dx/l,uy=dy/l,x=q[2],y=q[3];for(const s of[-1,1]){c.moveTo(x-ux*.6,y-uy*.6);c.lineTo(x-ux*1.6+(-uy)*s*3,y-uy*1.6+ux*s*3);c.lineTo(x-ux*6.4+(-uy)*s*2.4,y-uy*6.4+ux*s*2.4);c.lineTo(x-ux*5.4,y-uy*5.4);c.closePath()}}
  fs(c,D?'#1c1820':liq,OUT,.8);
  glow(c,0,-11,12+14*a,rgb,.35+.4*a);
  abA_bar(c,[-4.6,-2,-6.4,2,4.6,-2,6.4,2],1.5,pot);
  c.beginPath();c.moveTo(-7.6,-9.4);c.quadraticCurveTo(-10.2,-3.2,-5.8,.2);c.lineTo(5.8,.2);c.quadraticCurveTo(10.2,-3.2,7.6,-9.4);c.closePath();fs(c,pot,OUT,1.6);
  c.beginPath();c.moveTo(-6.4,-7.4);c.quadraticCurveTo(-7.8,-3.6,-5,-1.4);abA_S(c,potL,1.2);
  if(rank>=2){c.beginPath();c.moveTo(-8.6,-5);c.quadraticCurveTo(0,-3.4,8.6,-5);abA_S(c,OUT,2.6);abA_S(c,G?gold:potL,1.3)}
  ell(c,0,-9.6,8.4,2.4);fs(c,G?gold:potL,OUT,1.3);ell(c,0,-9.7,6.6,1.5);abA_F(c,liq);
  c.beginPath();c.moveTo(-6.2,-9.2);c.quadraticCurveTo(-7.4,-6,-6.6,-4.4);c.quadraticCurveTo(-5.6,-6,-5.2,-8.8);c.closePath();abA_F(c,liqD);
  /* bubbles rising and popping */
  c.beginPath();for(let i=0;i<3;i++){const u=(time*.8+i*.37)%1,x=-3.4+i*3.4+Math.sin(time*2.3+i*2)*.9,y=-10.4-u*(9+3*a),r=(1-u)*(1.2+.8*a)+.3;c.moveTo(x+r,y);c.arc(x,y,r,0,TAU)}abA_F(c,liq);abA_S(c,OUT,.7);
  if(a>0){c.beginPath();c.arc(0,-12,5+10*(1-a),0,TAU);c.globalAlpha=a;abA_S(c,liq,1.6);c.globalAlpha=1}}

/* ---------- Hunter's mark: a red marker pennant on a stake, the mark (a ring and cross) painted on it, red feathers on top from rank 2 (local: the stake's foot) ---------- */
function abA_markP(c,rank,time,D,act,H){const G=rank>=3,red=D?'#7a0e12':'#c8443a',redD=D?'#4a060a':'#8c2a26',mark=D?BONE:'#f6f1e2',wood=D?BONE2:'#8a5a30',gold=abA_gold(D),a=clamp(act,0,1),y0=-H+1,n=6,top=[],bot=[];
  if(a>0||G)glow(c,9,y0+7,16+14*a,'255,80,60',(G?.22:0)+.6*a);
  if(rank>=2){c.beginPath();for(const q of[[-.6,-3.6],[0,0],[.6,3.6]]){const an=-Math.PI/2+q[1]*.09,sx=0,sy=-H-1.5,ex=sx+Math.cos(an)*10,ey=sy+Math.sin(an)*10,px=-Math.sin(an)*2.2,py=Math.cos(an)*2.2;
      c.moveTo(sx,sy);c.quadraticCurveTo((sx+ex)/2+px,(sy+ey)/2+py,ex,ey);c.quadraticCurveTo((sx+ex)/2-px,(sy+ey)/2-py,sx,sy)}fs(c,D?'#1c1820':'#d9443a',OUT,1)}
  abA_bar(c,[0,3,0,-H],2.6,wood);
  for(let i=0;i<=n;i++){const u=i/n,w=Math.sin(time*4.6+u*4)*1.8*u*(1+a);top.push([1.2+u*17,y0+w-u*.4]);bot.push([1.2+u*17,y0+12+w-u*1.4])}
  c.beginPath();c.moveTo(top[0][0],top[0][1]);for(let i=1;i<=n;i++)c.lineTo(top[i][0],top[i][1]);c.lineTo((top[n][0]+bot[n][0])/2-5,(top[n][1]+bot[n][1])/2);
  for(let i=n;i>=0;i--)c.lineTo(bot[i][0]+(D&&i%2?.6:0),bot[i][1]+(D&&i%2?1.8:0));c.closePath();fs(c,red,OUT,1.4);
  if(G){c.beginPath();c.moveTo(top[0][0],top[0][1]+1);for(let i=1;i<n;i++)c.lineTo(top[i][0],top[i][1]+1);abA_S(c,gold,1.2)}
  const mx=(top[2][0]+bot[2][0])/2+.6,my=(top[2][1]+bot[2][1])/2,r=3.3;c.beginPath();c.arc(mx,my,r,0,TAU);c.moveTo(mx-r-1.8,my);c.lineTo(mx+r+1.8,my);c.moveTo(mx,my-r-1.8);c.lineTo(mx,my+r+1.8);abA_S(c,OUT,2.8);abA_S(c,a>.3?'#ffffff':mark,1.3);
  ell(c,0,-H-1,2.3,2.3);fs(c,G?gold:(D?BONE:'#4d566b'),OUT,1.1);
  if(a>0){c.beginPath();c.moveTo(top[0][0],top[0][1]);for(let i=1;i<=n;i++)c.lineTo(top[i][0],top[i][1]);for(let i=n;i>=0;i--)c.lineTo(bot[i][0],bot[i][1]);c.closePath();c.globalAlpha=a*.45;abA_F(c,'#ffd0c8');c.globalAlpha=1}}

/* ---------- Deadeye: a long brass spyglass on a swivel at the parapet's corner; its lens glints red as he takes aim (local: the swivel, the tube along +x) ---------- */
function abA_scopeP(c,rank,time,D,act,glint){const G=rank>=3,br=D?'#3a3540':G?'#f2c94c':'#d8a93f',brD=D?'#1c1820':'#9a6e1e',brL=D?'#7a7080':'#fff0b0',band=D?BONE2:G?'#fff1b0':'#5a3a22',xe=rank>=2?20.6:16.4,g=clamp(glint,0,1);
  if(G)glow(c,6,0,16,'255,220,120',.25);
  c.beginPath();c.rect(-6.4,-1.6,6,3.2);c.rect(-.8,-2.3,8.8,4.6);c.rect(7.6,-3.1,8.8,6.2);if(rank>=2)c.rect(16,-3.7,4.6,7.4);fs(c,br,OUT,1.3);
  c.beginPath();c.rect(-6,.4,5.4,1);c.rect(-.4,.9,8,1.2);c.rect(8,1.3,8,1.6);abA_F(c,'rgba(40,20,0,.25)');
  c.beginPath();c.moveTo(-5.6,-.9);c.lineTo(-1.2,-.9);c.moveTo(0,-1.5);c.lineTo(7.2,-1.5);c.moveTo(8.4,-2.2);c.lineTo(15.4,-2.2);abA_S(c,brL,.9);
  c.beginPath();for(const x of rank>=2?[-1.4,7,15.6]:[-1.4,7]){c.rect(x,-3.4,1.5,6.8)}fs(c,band,OUT,.8);
  ell(c,xe,0,1.3,rank>=2?3.3:2.7);fs(c,D?'#14101a':'#1b2a3a',OUT,1);
  if(g>0){glow(c,xe+.6,0,4+11*g,'255,60,40',.75*g);ell(c,xe+.2,-.8,1,1.3);abA_F(c,`rgba(255,${120+80*(1-g)|0},100,${.4+.6*g})`)}
  else{ell(c,xe+.2,-1,.6,.9);abA_F(c,'rgba(255,255,255,.6)')}
  if(act>0)glow(c,xe+2,0,8+10*act,'255,90,60',.5*act)}

/* ---------- Arrow rain: a wicker basket of arrows fanned out (black wicker and bone shafts in the dark); it empties when the cloud goes up and fills as it charges (local: the basket's foot) ---------- */
function abA_sheafP(c,rank,time,D,act,charge,nShow){const G=rank>=3,nM=[0,5,6,7][rank]||5,wk=D?'#3a2a24':'#c89a58',wkD=D?'#1e1614':'#8a6430',wkL=D?'#5a4840':'#e8c27e',shaft=D?BONE2:'#c99a5c',fl=D?'#9c0f14':'#e8574b',fl2=D?'#1c1820':'#f3ecd9',gold=abA_gold(D),a=clamp(act,0,1);
  const n=nShow!=null?nShow:Math.round(nM*clamp(charge,0,1)),L=[];for(let i=0;i<n;i++){const an=-Math.PI/2+(i-(nM-1)/2)*.23,len=21+(i%2)*2.5;L.push([Math.cos(an)*3.5,-12,Math.cos(an)*len,-12+Math.sin(an)*len,an])}
  if(G)glow(c,0,-18,18,'255,220,120',.25);
  if(L.length){c.beginPath();for(const q of L){c.moveTo(q[0],q[1]);c.lineTo(q[2],q[3])}abA_S(c,OUT,2.7);abA_S(c,shaft,1.3);
    c.beginPath();L.forEach((q,i)=>{if(i%2)return;const ux=Math.cos(q[4]),uy=Math.sin(q[4]);for(const s of[-1,1]){c.moveTo(q[2]-ux*.5,q[3]-uy*.5);c.lineTo(q[2]-ux*2+(-uy)*s*2.8,q[3]-uy*2+ux*s*2.8);c.lineTo(q[2]-ux*6.6+(-uy)*s*2.2,q[3]-uy*6.6+ux*s*2.2);c.lineTo(q[2]-ux*5.6,q[3]-uy*5.6);c.closePath()}});fs(c,G?gold:fl,OUT,.8);
    c.beginPath();L.forEach((q,i)=>{if(!(i%2))return;const ux=Math.cos(q[4]),uy=Math.sin(q[4]);for(const s of[-1,1]){c.moveTo(q[2]-ux*.5,q[3]-uy*.5);c.lineTo(q[2]-ux*2+(-uy)*s*2.8,q[3]-uy*2+ux*s*2.8);c.lineTo(q[2]-ux*6.6+(-uy)*s*2.2,q[3]-uy*6.6+ux*s*2.2);c.lineTo(q[2]-ux*5.6,q[3]-uy*5.6);c.closePath()}});fs(c,fl2,OUT,.8)}
  /* the basket */
  c.beginPath();c.moveTo(-7.4,-13);c.lineTo(7.4,-13);c.lineTo(5.8,.2);c.quadraticCurveTo(0,1.8,-5.8,.2);c.closePath();fs(c,wk,OUT,1.6);
  c.beginPath();for(const y of[-9.6,-6.2,-2.8]){const w=7.2-(y+13)*.12;c.moveTo(-w+.4,y);c.quadraticCurveTo(0,y+1.2,w-.4,y)}for(const x of[-3.4,0,3.4]){c.moveTo(x,-12.4);c.lineTo(x*.85,.4)}abA_S(c,wkD,.9);
  if(rank>=2){c.beginPath();for(const x of[-5.2,5.2]){c.moveTo(x,-12.6);c.lineTo(x*.82,0)}abA_S(c,OUT,2.6);abA_S(c,G?gold:(D?BONE2:'#6b3f1c'),1.3)}
  rr(c,-8.2,-14.8,16.4,3.4,1.5);fs(c,G?gold:wkL,OUT,1.2);
  /* the cloud going up */
  if(a>.5){const u=1-a,al=(a-.5)*2;c.beginPath();for(let j=0;j<4;j++){const x=(j-1.5)*4.4+u*(j-1.5)*4,y=-22-u*70-(j%2)*8;c.moveTo(x,y);c.lineTo(x,y+10)}c.globalAlpha=al;abA_S(c,OUT,2.4);abA_S(c,shaft,1.1);
    c.beginPath();for(let j=0;j<4;j++){const x=(j-1.5)*4.4+u*(j-1.5)*4,y=-22-u*70-(j%2)*8;c.moveTo(x,y+7);c.lineTo(x-2.2,y+11);c.lineTo(x+2.2,y+11);c.closePath()}abA_F(c,fl);c.globalAlpha=1}}

/* ---------- Covering fire: a tall pavise propped at the tower's foot, blue with a white chevron (black with a bone one in the dark); it flashes when used (local: its foot) ---------- */
function abA_paviseP(c,rank,time,D,act){const G=rank>=3,blue=D?'#2a2228':'#3274bb',blueL=D?'#5a5060':'#7fb2ea',mark=D?BONE:'#f6f1e2',gold=abA_gold(D),rgb=D?'235,228,205':'190,232,255',a=clamp(act,0,1);
  if(a>0||G)glow(c,0,-13,18+14*a,G&&!a?'255,220,120':rgb,(G?.22:0)+.6*a);
  abA_bar(c,[2.4,-15,10.4,1.6],1.7,D?BONE2:'#8a5a30');
  const P=()=>{c.beginPath();c.moveTo(-8.4,0);c.lineTo(-8.8,-24);c.quadraticCurveTo(0,-31,8.8,-24);c.lineTo(8.4,0);c.quadraticCurveTo(0,1.8,-8.4,0);c.closePath()};
  P();fs(c,blue,OUT,1.7);
  c.beginPath();c.moveTo(1.4,1);c.lineTo(1.4,-27.6);c.quadraticCurveTo(6,-27,8.8,-24);c.lineTo(8.4,0);c.quadraticCurveTo(5,1.2,1.4,1);c.closePath();abA_F(c,'rgba(10,20,50,.2)');
  c.beginPath();c.moveTo(0,-1);c.lineTo(0,-27.4);abA_S(c,blueL,1.1);
  c.beginPath();c.moveTo(-5.6,-10.6);c.lineTo(0,-16.6);c.lineTo(5.6,-10.6);if(rank>=2){c.moveTo(-5.6,-16.8);c.lineTo(0,-22.8);c.lineTo(5.6,-16.8)}abA_S(c,OUT,4.2);abA_S(c,mark,2.2);
  if(rank>=2){c.save();P();c.clip();P();abA_S(c,G?gold:(D?BONE2:'#c9d0da'),3.4);c.restore();P();abA_S(c,OUT,1.2)}
  if(a>0){P();c.globalAlpha=a*.55;abA_F(c,D?'#f0e8d0':'#e8f6ff');c.globalAlpha=1}}

Object.assign(ABIL_ART,{
  /* the Thunder Keep: the rod on the left, outside the left turret, bracketed to it; the bell on a bracket off the right turret */
  rod(c,t,rank,top,time,D,act,charge,S){abA_bar(c,[-43,-46,-27.4,-46,-43,-82,-36.4,-82],1.6,rank>=3?abA_gold(D):(D?'#3a3540':'#4b505f'));
    c.save();c.translate(-43,-36);abA_rodP(c,rank,time,D,act,charge);c.restore()},
  bell(c,t,rank,top,time,D,act,charge,S){const G=rank>=3,iron=G?abA_gold(D):(D?'#2e2a30':'#3a3540');
    abA_bar(c,[33.6,-58,48.6,-58,28.4,-46,40.4,-58],1.7,iron);c.beginPath();c.arc(48.4,-55.6,2.4,-Math.PI/2,Math.PI*.9);abA_S(c,OUT,3.6);abA_S(c,iron,1.6);
    c.save();c.translate(43,-57.4);abA_bellP(c,rank,time,D,act);c.restore()},
  /* the Bulwark: the war banner on a tall pole by the left drum tower; barbed bands round the right one */
  banner(c,t,rank,top,time,D,act,charge,S){c.save();c.translate(-46,1);abA_banP(c,rank,time,D,act,charge,104);c.restore()},
  barbs(c,t,rank,top,time,D,act,charge,S){const G=rank>=3;if(G)glow(c,0,-44,40,D?'255,200,140':'255,224,138',.22+.3*act);
    abA_barbBand(c,24,-45,10.5,rank,D,act,time,5,.05,2.1);if(rank>=2)abA_barbBand(c,-24,-45,10.5,rank,D,act,time,5,1.04,2.8)},
  /* the Knights' chapter: the holy standard left of the lance rack; the fourth knight's kit right of the yard */
  holy(c,t,rank,top,time,D,act,charge,S){c.save();c.translate(D?-52:-56,4);abA_holyP(c,rank,time,D,act,72);c.restore()},
  fourth(c,t,rank,top,time,D,act,charge,S){c.save();c.translate(D?49:52,6);abA_kitP(c,rank,time,D,act);c.restore()},
  /* the Rangers' lodge: the poison pot left of the lookout; the marker pennant right of the butts */
  poison(c,t,rank,top,time,D,act,charge,S){c.save();c.translate(-53,5);abA_potP(c,rank,time,D,act);c.restore()},
  hmark(c,t,rank,top,time,D,act,charge,S){c.save();c.translate(46,6);abA_markP(c,rank,time,D,act,58);c.restore()},
  /* the Hawkeye Spire: the spyglass on the parapet's corner under the first bird (right in the living world, left in the dark); the second bird on the other eave */
  deadeye(c,t,rank,top,time,D,act,charge,S){const sx=D?-1:1,px=sx*29.4,py=-91;let an=-.2;const aim=S&&S.aim;
    if(aim&&t.aim!=null){const dx=sx*Math.cos(t.aim);if(dx>.15)an=clamp(Math.atan2(Math.sin(t.aim),dx),-.7,.6)}
    abA_bar(c,[sx*28,-84.6,px,py+1.4],1.6,D?'#2e2a30':'#4d566b');
    const g=aim?.8+.2*Math.sin(time*22):charge>=.999?.5+.3*Math.sin(time*3.2):charge>.7?(charge-.7)*1.2:0;
    c.save();c.translate(px,py);c.scale(sx,1);c.rotate(an);c.translate(-act*2.4,0);abA_scopeP(c,rank,time,D,act,g);c.restore();
    ell(c,px,py,1.8,1.8);fs(c,rank>=3?abA_gold(D):(D?'#5a5060':'#9aa3b2'),OUT,1)},
  hawk2(c,t,rank,top,time,D,act,charge,S){const sx=D?1:-1,G=rank>=3,gold=abA_gold(D),h=t&&t.q&&t.q.hk2,out=!!(h&&h.out),x=sx*31,y=D?-113.6:-107.4;
    if(G)glow(c,x,y-7,14,'255,220,120',.25);
    if(!D){abA_bar(c,[sx*23,-104.4,sx*37.4,-107.4],1.8,G?gold:'#7c5228');ell(c,sx*37.6,-107.4,1.9,1.9);fs(c,G?gold:'#e2b84d',OUT,1)}
    else{ell(c,x,y+1.2,2,1.4);fs(c,G?gold:BONE,OUT,.9)}
    if(rank>=2){const jx=x+sx*3.4,jy=y+.6,sw=Math.sin(time*1.9)*1.2;c.beginPath();c.moveTo(jx,jy);c.quadraticCurveTo(jx+sx*1+sw*.3,jy+5,jx+sw,jy+9.4);abA_S(c,OUT,2.6);abA_S(c,D?'#7a0e12':'#c8443a',1.3);
      ell(c,jx+sw,jy+10.4,1.5,1.5);fs(c,G?gold:(D?BONE2:'#e2b84d'),OUT,.9)}
    if(!out)tB_bird(c,x,y,time+2.3,.9,sx,D)},
  /* the Volley Tower: the basket of arrows at the left foot; the pavise at the right foot */
  arain(c,t,rank,top,time,D,act,charge,S){c.save();c.translate(-47,4);c.scale(1.22,1.22);abA_sheafP(c,rank,time,D,act,charge);c.restore()},
  cover(c,t,rank,top,time,D,act,charge,S){c.save();c.translate(45,4);c.rotate(.06);abA_paviseP(c,rank,time,D,act);c.restore()}
});

Object.assign(ABIL_ICON,{
  rod(c,D){abA_tile(c,D?'255,90,60':'150,215,255');c.save();c.translate(-5,70);c.scale(.95,.95);abA_rodP(c,2,.37,D,0,.92);c.restore();poly(c,[13,-21,5,-4,10.4,-4,6,13,19,-9,13,-9,17.6,-21]);fs(c,D?'#ffb0a0':'#eaffff',OUT,1.6)},
  bell(c,D){abA_tile(c,'255,210,122');c.save();c.translate(0,-11);c.scale(1.6,1.6);abA_bellP(c,2,.1,D,.8);c.restore()},
  banner(c,D){abA_tile(c,'232,87,75');c.save();c.translate(-1,62);c.scale(.82,.82);abA_banP(c,2,.4,D,0,1,104);c.restore()},
  barbs(c,D){abA_tile(c,'230,199,110');poly(c,[-15,15,-15,-14,-9,-14,-9,-9,-3,-9,-3,-14,3,-14,3,-9,9,-9,9,-14,15,-14,15,15]);fs(c,D?'#5a5464':'#aab3c1',OUT,2);
    c.beginPath();c.moveTo(-15,8);c.lineTo(15,8);c.moveTo(-15,-4);c.lineTo(15,-4);c.moveTo(-6,8);c.lineTo(-6,15);c.moveTo(6,8);c.lineTo(6,15);c.moveTo(0,-9);c.lineTo(0,-4);abA_S(c,D?'rgba(0,0,0,.45)':'rgba(38,30,50,.32)',1.2);
    c.save();c.translate(0,1.4);c.scale(1.45,1.45);abA_barbBand(c,0,0,9.6,2,D,0,0,5,.05,3.09);c.restore()},
  holy(c,D){c.save();c.scale(1.25,1.25);c.translate(0,62);abA_holyP(c,2,.2,D,0,58);c.restore()},
  fourth(c,D){abA_tile(c,'201,162,74');c.save();c.translate(0,20);c.scale(.88,.88);abA_kitP(c,2,0,D,0);c.restore()},
  poison(c,D){abA_tile(c,'143,220,90');c.save();c.translate(1,18);c.scale(1.05,1.05);abA_potP(c,2,.5,D,0);c.restore()},
  hmark(c,D){abA_tile(c,'255,107,90');c.save();c.translate(-9,62);c.scale(1.3,1.3);abA_markP(c,2,.6,D,0,52);c.restore()},
  deadeye(c,D){abA_tile(c,'255,90,74');c.save();c.translate(-12,4);c.rotate(-.35);c.scale(1.45,1.45);abA_scopeP(c,2,0,D,0,1);c.restore()},
  hawk2(c,D){abA_tile(c,'217,178,106');tB_bird(c,-7,10,1.2,1.65,1,D);tB_bird(c,9,15,3.1,1.5,-1,D);c.beginPath();c.moveTo(-18,16);c.lineTo(18,16);abA_S(c,OUT,4);abA_S(c,D?BONE2:'#7c5228',2.2)},
  arain(c,D){abA_tile(c,'230,199,110');c.save();c.translate(0,17);c.scale(1.12,1.12);abA_sheafP(c,2,0,D,0,1);c.restore()},
  cover(c,D){abA_tile(c,'159,210,255');c.save();c.translate(-1,17);c.scale(1.2,1.2);abA_paviseP(c,2,0,D,0);c.restore()}
});

/* ---------------- part B ---------------- */
/* abilities art, part B: the Dragonfire battery (Dragon rocket, Seeker), the Great ballista (Skewer, Powder bolt), the Wildfire Foundry (Cluster kegs,
   Wall of fire), the Fowler's Mortar (Web field, Barbed web), the Earthsplitter (River of lava, Aftershock), the Crusher (Rockslide, Overload);
   and on the field: the flying dragon rocket, the seeker, the wall of fire, the webs on the road. Ability 0 stands on the tower's left, 1 on its right.
   Rank I plain, rank II a band of brass, rank III (the crowned tower) gilded with a small glow. D: the dead world (bone, rust, iron, red fire;
   rank III's trim there is corpse-green). No rand(): every motion comes from time. */

/* colours by rank and world */
function abB_pal(rank,D){return{
  wood:D?BONE2:'#8c5c30',wood2:D?'#8a8070':'#6b4a2a',iron:D?'#57505c':'#4d566b',iron2:D?'#7a7480':'#7d879a',body:D?'#4a4450':'#3d4250',
  band:rank>=3?(D?'#9ac46a':'#ffd24d'):rank>=2?(D?'#b04a32':'#d19a3e'):(D?'#6d6a74':'#3a3f4f'),gild:rank>=3,
  glo:D?'150,255,120':'255,224,138',fire:D?['#c4161c','#ff4a2a','#ffc0a0']:['#e2522a','#ffa040','#ffe08a'],fireRGB:D?'255,60,40':'255,150,60',
  smoke:D?'90,80,86':'232,230,236'}}
/* puffs of smoke or steam: u 0 (just out) .. 1 (spread), a alpha */
function abB_puffs(c,x,y,u,a,rgb,s){if(a<=.02)return;s=s||1;c.fillStyle=`rgba(${rgb},${a})`;c.beginPath();
  for(let i=0;i<3;i++){const q=i*2.1+.4,r=(3+u*5)*s,px=x+Math.cos(q)*u*9*s,py=y-u*10*s+Math.sin(q)*u*5*s;c.moveTo(px+r,py);c.arc(px,py,r,0,TAU)}c.fill()}
/* a thick stroked beam: outline then colour */
function abB_beam(c,x0,y0,x1,y1,col,w){line(c,x0,y0,x1,y1,OUT,w+2.2);line(c,x0,y0,x1,y1,col,w)}
/* a chain along the current path */
function abB_chain(c,col,w){c.lineCap='butt';c.setLineDash([2.6,1.7]);c.strokeStyle=OUT;c.lineWidth=w+1.6;c.stroke();c.strokeStyle=col;c.lineWidth=w;c.stroke();c.setLineDash([]);c.lineCap='round'}
/* the rank III glow: a small soft light behind a piece */
function abB_gild(c,P,x,y,r,time){if(P.gild)glow(c,x,y,r,P.glo,.22+.08*Math.sin(time*2.2))}

/* the dragon rocket, origin at its middle, pointing +x, 36 long: swallowtail fins, a red body with two bands, a gold dragon's head (a dragon's skull in the dark) */
function abB_drk(c,D,band){
  poly(c,[-12,-4,-19,-9,-16,0,-19,9,-12,4]);fs(c,D?'#57505c':'#6b2f2a',OUT,1.3);
  rr(c,-15,-4.5,25,9,3.5);fs(c,D?'#7a3426':'#b8322a',OUT,1.5);rr(c,-13,-3.4,20,2.2,1);c.fillStyle=D?'rgba(255,255,255,.12)':'rgba(255,220,200,.35)';c.fill();
  c.beginPath();c.rect(-9,-4.5,2.6,9);c.rect(2,-4.5,2.6,9);fs(c,band||(D?BONE2:'#e2b84d'),OUT,1);
  /* the head: horn swept back, lower jaw a little open, upper jaw, an eye */
  poly(c,[12,-5,5,-11,8,-12,15,-6]);fs(c,D?BONE2:'#f3ecd9',OUT,1.1);
  poly(c,[9,1.5,15,2,21,4.5,15,6.5,9,5]);fs(c,D?BONE2:'#c8923a',OUT,1.2);
  poly(c,[8,-5.5,14,-7,20,-5,23,-1.5,15,.5,8,1]);fs(c,D?BONE:'#e8b94a',OUT,1.3);
  c.fillStyle=D?'#ff3b2f':'#c81e24';ell(c,13.5,-3.4,1.6,1.4);c.fill()}
/* the seeker, pointing +x, 22 long: a steel body, a red nose, four fins, a band */
function abB_skr(c,D){
  c.beginPath();c.moveTo(-6,-2.5);c.lineTo(-12,-7);c.lineTo(-11,-2.5);c.moveTo(-6,2.5);c.lineTo(-12,7);c.lineTo(-11,2.5);c.closePath();fs(c,D?'#7a3a26':'#4d566b',OUT,1.1);
  rr(c,-11,-3,17,6,2.6);fs(c,D?'#6d6a74':'#c9d2de',OUT,1.3);
  poly(c,[5.5,-3,9,-2.4,12,0,9,2.4,5.5,3]);fs(c,D?BONE:'#e8574b',OUT,1.2);
  line(c,-1,-3,-1,3,D?'#7a3a26':'#7d879a',1.4)}
/* a barbed bolt along +x from 0 to L: iron vanes at the tail, a wooden shaft, a broad barbed head */
function abB_bolt(c,L,P,D,rank){
  c.beginPath();c.moveTo(1,-1.5);c.lineTo(10,-1.5);c.lineTo(3,-7);c.closePath();c.moveTo(1,1.5);c.lineTo(10,1.5);c.lineTo(3,7);c.closePath();fs(c,D?'#7a7480':'#7d879a',OUT,1.1);
  rr(c,0,-2.2,L-12,4.4,1.5);fs(c,D?BONE2:'#9a6a38',OUT,1.3);
  if(rank>=2){c.beginPath();c.rect(L*.3,-2.8,2.6,5.6);c.rect(L*.62,-2.8,2.6,5.6);fs(c,P.band,OUT,.9)}
  poly(c,[L-15,-2.2,L-10,-7.5,L-11,-2.8,L-5.5,-2.8,L-6.5,-9,L+1,0,L-6.5,9,L-5.5,2.8,L-11,2.8,L-10,7.5,L-15,2.2]);fs(c,D?'#8a8794':'#dfe5ee',OUT,1.3);
  if(rank>=3)line(c,L-13,0,L-2,0,P.band,1.5)}
/* a powder keg's head on a short bolt, along +x: tail vanes, the shaft, the black keg (a rusty one in the dark), its bands, the fuse; s 0..1 the spark */
function abB_pkeg(c,P,D,rank,s,time){
  c.beginPath();c.moveTo(-14,-1.4);c.lineTo(-7,-1.4);c.lineTo(-12,-6);c.closePath();c.moveTo(-14,1.4);c.lineTo(-7,1.4);c.lineTo(-12,6);c.closePath();fs(c,D?'#7a7480':'#7d879a',OUT,1);
  rr(c,-14,-1.8,26,3.6,1.4);fs(c,D?BONE2:'#9a6a38',OUT,1.2);
  ell(c,17,0,8,6.6);fs(c,D?'#4a3a3e':'#2e2a30',OUT,1.6);ell(c,15,-2.6,4,1.6);c.fillStyle='rgba(255,255,255,.2)';c.fill();
  c.beginPath();c.moveTo(13,-6.2);c.lineTo(13,6.2);c.moveTo(21,-5.6);c.lineTo(21,5.6);c.strokeStyle=rank>=2?P.band:(D?BONE2:'#6d6a74');c.lineWidth=1.8;c.stroke();
  c.beginPath();c.moveTo(24.5,-1);c.quadraticCurveTo(28,-2,28,-6);c.strokeStyle=D?BONE2:'#e9e2cf';c.lineWidth=1.3;c.stroke();
  const f=s>=1?.75+.25*Math.sin(time*19):1,r=(.8+2.6*s)*f;glow(c,28,-6.5,4+8*s,P.fireRGB,.3+.6*s);c.fillStyle=P.fire[2];ell(c,28,-6.5,r*.6,r*.6);c.fill();
  if(s>=1){c.strokeStyle=P.fire[1];c.lineWidth=1.1;c.beginPath();for(let i=0;i<4;i++){const q=i*1.6+time*9;c.moveTo(28+Math.cos(q)*2,-6.5+Math.sin(q)*2);c.lineTo(28+Math.cos(q)*4.6,-6.5+Math.sin(q)*4.6)}c.stroke()}}
/* small upright kegs centred at the points K (the first n), w x h; lit: a little fuse flame on each */
function abB_kegs(c,K,n,w,h,D,lit,time,P){if(n<=0)return;c.beginPath();for(let i=0;i<n;i++){const q=K[i];c.moveTo(q[0]+w/2,q[1]);c.ellipse(q[0],q[1],w/2,h/2,0,0,TAU)}fs(c,D?'#7a5848':'#a8692f',OUT,1.3);
  c.beginPath();for(let i=0;i<n;i++){const q=K[i];c.moveTo(q[0]-w*.47,q[1]-h*.2);c.lineTo(q[0]+w*.47,q[1]-h*.2);c.moveTo(q[0]-w*.47,q[1]+h*.2);c.lineTo(q[0]+w*.47,q[1]+h*.2)}
  c.strokeStyle=D?BONE2:'#4a2e1c';c.lineWidth=1.4;c.stroke();
  if(lit){c.fillStyle=P.fire[1];c.beginPath();for(let i=0;i<n;i++){const q=K[i],f=h*.45+h*.18*Math.sin(time*14+i*2.3);c.moveTo(q[0]-1.6,q[1]-h*.45);c.lineTo(q[0]+Math.sin(time*9+i)*.8,q[1]-h*.45-f);c.lineTo(q[0]+1.6,q[1]-h*.45)}c.fill()}}
/* a net bag of kegs hanging from (0,0): the rope, the kegs (n shown: two below, up to three above), two ropes of the sling round them; limp when empty */
function abB_netbag(c,n,P,D,rank,lit,time){const K=[[-5,19],[5,19],[0,9],[-10,9.5],[10,9.5]];
  line(c,0,0,0,4,OUT,2.6);line(c,0,0,0,4,D?'#a89a80':'#c9a86a',1.3);
  if(lit&&n>0)glow(c,0,12,17,P.fireRGB,.4+.15*Math.sin(time*9));
  abB_kegs(c,K,n,9.4,10,D,lit,time,P);
  const w=n>3?15:n>0?10:1.5,h=n>0?25.5:22;c.beginPath();for(const k of[-1,1]){c.moveTo(0,4);c.bezierCurveTo(k*(w+4),5,k*(w+3),20,0,h)}
  c.strokeStyle=OUT;c.lineWidth=2.6;c.stroke();c.strokeStyle=D?'#b8ad94':'#c9a86a';c.lineWidth=1.3;c.stroke();
  c.beginPath();c.arc(0,4,2,0,TAU);fs(c,rank>=2?P.band:P.iron2,OUT,1)}

Object.assign(ABIL_ART,{
  /* Dragonfire battery, left: a launch rail on a stone block, leaning out; the dragon rocket slides back up it as it charges and its fuse smokes when
     ready; when it goes, the rail kicks and smoke bursts from its mouth */
  drocket(c,t,rank,top,time,D,act,charge,S){const P=abB_pal(rank,D),a=-1.88,ca=Math.cos(a),sa=Math.sin(a),L=58,bx=-47-ca*act*3,by=-4-sa*act*3;
    abB_beam(c,-64,2,-58,-36,P.wood,2.6);
    abB_gild(c,P,-56,-36,24,time);
    c.save();c.translate(bx,by);c.rotate(a);
    rr(c,-2,-2.4,L+3,4.8,2);fs(c,D?'#6e3226':'#7a2420',OUT,1.5);
    c.beginPath();c.rect(L-5,-3.4,5,6.8);c.rect(-1,-3.4,4,6.8);if(rank>=2)c.rect(L*.5,-3.4,3,6.8);fs(c,rank>=2?P.band:P.iron2,OUT,1);
    const k=clamp((charge-.06)/.3,0,1);
    if(k>0){c.save();c.globalAlpha=k;c.translate(L-21-(1-charge)*18,6);c.scale(1.06,-1.06);abB_drk(c,D,rank>=2?P.band:null);c.restore()}
    c.restore();
    rr(c,-57,-7,20,8,2);fs(c,D?'#57505c':'#9a9fab',OUT,1.5);
    if(charge>=1){const fx=bx+ca*(L-43)-sa*6,fy=by+sa*(L-43)+ca*6,f=.6+.4*Math.sin(time*17),u=(time*.7)%1;glow(c,fx,fy,9,P.fireRGB,.7*f);c.fillStyle=P.fire[2];ell(c,fx,fy,1.8*f+.6,1.8*f+.6);c.fill();
      abB_puffs(c,fx-2,fy-6,u,.35*(1-u),P.smoke,.6)}
    if(act>0){const mx=bx+ca*(L+2),my=by+sa*(L+2);glow(c,mx,my,20,P.fireRGB,act*.8);abB_puffs(c,mx,my,1-act,act*.75,P.smoke,1.1)}},

  /* Dragonfire battery, right: a long launch tube on a swivel post, sweeping slowly; the seeker's red nose comes out of its mouth as it charges, its
     lamp blinks when ready; when it goes the tube kicks back and puffs smoke from both ends */
  seeker(c,t,rank,top,time,D,act,charge,S){const P=abB_pal(rank,D),a=-.82+.16*Math.sin(time*.7),ca=Math.cos(a),sa=Math.sin(a),px=52,py=-26,rk=act*4;
    rr(c,45,-6,15,8,2);fs(c,D?'#57505c':'#9a9fab',OUT,1.5);abB_beam(c,52,-4,52,-24,P.iron,3.2);
    abB_gild(c,P,px+ca*8,py+sa*8,22,time);
    c.save();c.translate(px-ca*rk,py-sa*rk);c.rotate(a);
    const k=clamp((charge-.2)/.8,0,1);if(k>0){c.save();c.translate(12+k*12,0);c.scale(.85,.85);abB_skr(c,D);c.restore()}
    rr(c,-12,-4.6,36,9.2,3);fs(c,D?'#4a4450':'#6f7d92',OUT,1.6);rr(c,-10,-3.6,30,2.2,1);c.fillStyle=D?'rgba(255,255,255,.12)':'rgba(255,255,255,.3)';c.fill();
    c.beginPath();c.rect(21,-5.8,4,11.6);c.rect(-13,-5,3.4,10);if(rank>=2){c.rect(3,-5,2.6,10);c.rect(12,-5,2.6,10)}fs(c,rank>=2?P.band:(D?'#7a7480':'#3a3f4f'),OUT,1.1);
    const lit=charge>=1?.55+.45*Math.sin(time*6):.25;c.fillStyle=D?`rgba(140,255,120,${lit})`:`rgba(255,70,50,${lit})`;ell(c,4,-6.4,1.9,1.9);c.fill();c.strokeStyle=OUT;c.lineWidth=1;c.stroke();
    if(charge>=1)glow(c,4,-6.4,7,D?'140,255,120':'255,70,50',.5*lit);
    c.restore();
    rr(c,48,-30,8,7,2);fs(c,P.iron2,OUT,1.3);
    if(act>0){const mx=px+ca*25,my=py+sa*25,bx2=px-ca*14,by2=py-sa*14;glow(c,mx,my,16,P.fireRGB,act*.7);abB_puffs(c,mx,my,1-act,act*.7,P.smoke,1);abB_puffs(c,bx2,by2,1-act,act*.5,P.smoke,.8)}},

  /* Great ballista, left: a timber rack with one huge barbed bolt leaning in it, chained by its tail; when it is fired the bolt is gone and the chain
     swings loose from the rack; the next bolt slides back into the rack as it charges */
  skewer(c,t,rank,top,time,D,act,charge,S){const P=abB_pal(rank,D),a=-1.79,ca=Math.cos(a),sa=Math.sin(a),k=clamp((charge-.06)/.3,0,1),off=(1-charge)*14;
    abB_beam(c,-66,2,-64,-30,P.wood,3);abB_beam(c,-50,2,-50,-14,P.wood,3);abB_beam(c,-69,-26,-47,-12,P.wood2,2.6);
    abB_gild(c,P,-63,-52,22,time);
    const bx=-49-ca*off,by=-4-sa*off,rx=bx+ca*7,ry=by+sa*7;
    if(k>0){c.save();c.globalAlpha=k;c.translate(bx,by);c.rotate(a);abB_bolt(c,62,P,D,rank);c.restore()}
    /* the chain: from the rack's post to the bolt's tail, or hanging loose and swinging */
    c.beginPath();c.moveTo(-65,-22);if(k>.5)c.quadraticCurveTo(-63,-4,rx,ry);else{const sw=Math.sin(time*11)*act*9;c.quadraticCurveTo(-66+sw*.4,-10,-64+sw,-2)}
    abB_chain(c,D?'#9a8e86':'#aab2bf',2.1);
    c.beginPath();c.arc(-65,-22,2.4,0,TAU);c.strokeStyle=OUT;c.lineWidth=1.6;c.stroke()},

  /* Great ballista, right: the powder bolt on a forked stand: a black keg for a head, its fuse spark growing as it charges; when it is fired, gone in a
     puff of smoke, and the next one is laid on the stand as it charges */
  xbolt(c,t,rank,top,time,D,act,charge,S){const P=abB_pal(rank,D),a=-.5,ca=Math.cos(a),sa=Math.sin(a),k=clamp((charge-.06)/.3,0,1),cx=50,cy=-22;
    abB_beam(c,48,2,50,-18,P.wood,3);abB_beam(c,50,-18,45,-25,P.wood,2);abB_beam(c,50,-18,55,-25,P.wood,2);
    abB_gild(c,P,cx+ca*16,cy+sa*16,22,time);
    if(k>0){c.save();c.globalAlpha=k;c.translate(cx+ca*(charge-1)*10,cy+sa*(charge-1)*10);c.rotate(a);abB_pkeg(c,P,D,rank,charge,time);c.restore()}
    if(act>0)abB_puffs(c,cx+ca*12,cy+sa*12-4,1-act,act*.75,P.smoke,1.1)},

  /* Wildfire Foundry, left: a jib crane out of the kiln's flank with a net of kegs on its hook (3, 4, 5 kegs by rank); the net is flung empty when it
     lobs and swings, the kegs come back one by one as it charges, and their fuses catch when it is ready */
  cluster(c,t,rank,top,time,D,act,charge,S){const P=abB_pal(rank,D),n=[3,4,5][rank-1]||3,shown=Math.min(n,Math.floor(charge*n+1e-6)),sw=act*.5*Math.sin(time*10)+.05*Math.sin(time*1.4);
    abB_beam(c,-32,-31,-46,-50,P.wood2,2.2);abB_beam(c,-29,-49,-58,-52,P.wood,3.2);
    ell(c,-56,-52,2.8,2.8);fs(c,rank>=2?P.band:P.iron2,OUT,1.2);
    abB_gild(c,P,-56,-36,22,time);
    c.save();c.translate(-56,-50);c.rotate(sw);abB_netbag(c,shown,P,D,rank,charge>=1,time);c.restore()},

  /* Wildfire Foundry, right: a copper oil tank with a pump lever, a pipe and a nozzle; the pilot flame at the nozzle grows as it charges; when it goes
     the lever drops and the nozzle spits a long tongue of fire */
  fwall(c,t,rank,top,time,D,act,charge,S){const P=abB_pal(rank,D),nb=rank>=2?P.band:(D?'#8a7a6a':'#c8923a');
    abB_gild(c,P,51,-18,24,time);
    /* the pipe and nozzle, behind the tank's top */
    c.beginPath();c.moveTo(56,-28);c.lineTo(56,-44);c.quadraticCurveTo(56,-48,61,-48);c.lineTo(63,-48);c.strokeStyle=OUT;c.lineWidth=5.4;c.stroke();c.strokeStyle=D?'#8a7a6a':'#c8923a';c.lineWidth=3.2;c.stroke();
    c.save();c.translate(62,-48);c.rotate(-.35);poly(c,[0,-3,8,-5.5,8,5.5,0,3]);fs(c,nb,OUT,1.3);
    /* the pilot flame, and the tongue of fire */
    const pf=.25+.75*charge,L=4+5*pf+act*28,f=.85+.15*Math.sin(time*21);glow(c,9,0,6+8*pf+act*14,P.fireRGB,.25+.45*pf+act*.4);c.translate(8,0);
    c.fillStyle=P.fire[0];c.beginPath();c.moveTo(0,-3.4-act*2);c.quadraticCurveTo(L*.6,-5-act*4,L*f,0);c.quadraticCurveTo(L*.6,5+act*4,0,3.4+act*2);c.closePath();c.fill();
    c.fillStyle=P.fire[1];c.beginPath();c.moveTo(0,-2.2-act);c.quadraticCurveTo(L*.5,-3-act*2,L*.8*f,0);c.quadraticCurveTo(L*.5,3+act*2,0,2.2+act);c.closePath();c.fill();
    c.fillStyle=P.fire[2];ell(c,L*.25,0,L*.22,1.4+act);c.fill();c.restore();
    /* the tank */
    c.beginPath();c.moveTo(41,0);c.lineTo(41,-20);c.quadraticCurveTo(41,-31,51,-31);c.quadraticCurveTo(61,-31,61,-20);c.lineTo(61,0);c.closePath();fs(c,D?'#7a3a2a':'#b8643a',OUT,1.6);
    c.beginPath();c.moveTo(54,0);c.lineTo(54,-29.5);c.quadraticCurveTo(61,-28,61,-20);c.lineTo(61,0);c.closePath();c.fillStyle='rgba(30,20,40,.22)';c.fill();
    line(c,44,-6,44,-21,D?'rgba(255,255,255,.15)':'rgba(255,230,200,.45)',2);
    c.beginPath();c.rect(41,-9,20,2.6);c.rect(41,-20,20,2.6);fs(c,rank>=2?P.band:(D?BONE2:'#5b3a22'),OUT,1);
    rr(c,39,-2,24,5,1.5);fs(c,D?'#57505c':'#5d5866',OUT,1.3);
    /* the pump lever on its post */
    abB_beam(c,47,-30,47,-36,P.iron,2);c.save();c.translate(47,-36);c.rotate(-.35+act*.7);abB_beam(c,0,0,-12,0,D?BONE2:'#9a6a38',1.8);ell(c,-12,0,2,2);fs(c,rank>=2?P.band:P.iron2,OUT,1);c.restore()},

  /* Fowler's Mortar, left: a big bobbin of white silk standing by the kiln; it spins and its loose thread whips when the webs go out */
  webs(c,t,rank,top,time,D,act,charge,S){const P=abB_pal(rank,D),ph=time*.5-act*6,silk=D?'#d6cfb9':'#f6f2e6',cx=-62,fl=rank>=2?P.band:(D?'#8a7a6a':'#b57d47');
    abB_gild(c,P,cx,-16,22,time);
    if(act>0)glow(c,cx,-16,18,D?'200,255,190':'255,255,240',act*.7);
    ell(c,cx,-2.5,9.5,3.4);fs(c,fl,OUT,1.5);
    rr(c,cx-7,-26,14,24,2);fs(c,silk,OUT,1.4);
    c.save();rr(c,cx-7,-26,14,24,2);c.clip();c.beginPath();for(let i=0;i<4;i++){const x=cx-9+(((i*5.5+ph*12)%22)+22)%22;c.moveTo(x,-27);c.lineTo(x-5,-1)}c.strokeStyle=D?'rgba(90,100,80,.5)':'rgba(150,140,120,.5)';c.lineWidth=1.2;c.stroke();
    c.fillStyle='rgba(30,20,40,.12)';c.fillRect(cx+3,-27,5,26);c.restore();
    ell(c,cx,-26.5,9.5,3.4);fs(c,fl,OUT,1.5);ell(c,cx,-26.5,6,1.8);c.fillStyle='rgba(0,0,0,.15)';c.fill();
    abB_beam(c,cx,-27,cx,-33,D?BONE2:'#6b4a2a',1.8);
    /* the loose thread */
    const wh=act*Math.sin(time*16)*7;c.beginPath();c.moveTo(cx+7,-17);c.quadraticCurveTo(cx+15+wh,-12-act*12,cx+18+wh*.5,-2-act*14);c.strokeStyle=OUT;c.lineWidth=2.6;c.stroke();c.strokeStyle=silk;c.lineWidth=1.2;c.stroke()},

  /* Fowler's Mortar, right: a reel of rusty barbed wire on a stand, its hooked end hanging; when the barbed web goes the reel jerks round and the
     hook lashes out */
  bweb(c,t,rank,top,time,D,act,charge,S){const P=abB_pal(rank,D),cx=56,cy=-23,rot=time*.25-act*act*5,heat=Math.max(act,.2+.8*(charge||0)),fl=.85+.15*Math.sin(time*9);
    abB_beam(c,47,2,cx,cy,P.wood,2.6);abB_beam(c,65,2,cx,cy,P.wood,2.6);abB_beam(c,49.5,-6,62.5,-6,P.wood2,1.8);
    glow(c,cx,-9,16+heat*10,D?'255,50,40':'255,110,40',heat*.55*fl);
    c.beginPath();c.moveTo(cx-8,-9);c.lineTo(cx+8,-9);c.lineTo(cx+5.5,-4);c.lineTo(cx-5.5,-4);c.closePath();fs(c,D?'#3a3036':'#4a4450',OUT,1.3);
    ell(c,cx,-9,7.6,2.4);fs(c,`rgba(255,${(90+120*heat*fl)|0},${(30+60*heat)|0},1)`,OUT,1.1);c.fillStyle=`rgba(255,240,180,${heat*fl*.8})`;ell(c,cx-2,-9.4,2.4,.9);c.fill();ell(c,cx+3,-8.8,1.6,.7);c.fill();
    if(heat>.4){c.strokeStyle=`rgba(255,200,140,${(heat-.4)*.6})`;c.lineWidth=1;c.beginPath();for(const dx of[-3,2]){c.moveTo(cx+dx,-12);c.quadraticCurveTo(cx+dx+2*Math.sin(time*6+dx),-15,cx+dx,-18)}c.stroke()}
    abB_gild(c,P,cx,cy,22,time);
    if(act>0)glow(c,cx,cy,20,'255,90,60',act*.55);
    ell(c,cx,cy,12.5,12.5);fs(c,rank>=2?P.band:(D?'#57505c':'#4d4650'),OUT,1.7);
    ell(c,cx,cy,10.3,10.3);fs(c,D?'#6d6670':'#7d7882',OUT,1.1);if(heat>.05){c.fillStyle=`rgba(${D?'255,60,40':'255,100,40'},${heat*.5})`;ell(c,cx,cy,10.3,10.3);c.fill()}
    c.save();c.translate(cx,cy);c.rotate(rot);
    c.beginPath();for(const r of[8.4,6.4]){c.moveTo(r,0);c.arc(0,0,r,0,TAU)}c.strokeStyle='rgba(30,20,35,.5)';c.lineWidth=1;c.stroke();
    c.fillStyle=D?'#9c1018':'#b8472e';c.beginPath();for(let i=0;i<6;i++){const q=i*1.05+.3,r=6.2+(i%3)*1.6;c.moveTo(Math.cos(q)*r+1.4,Math.sin(q)*r);c.arc(Math.cos(q)*r,Math.sin(q)*r,1.4,0,TAU)}c.fill();
    c.beginPath();for(let i=0;i<7;i++){const q=i*TAU/7,r=i%2?7.4:9.6,x=Math.cos(q)*r,y=Math.sin(q)*r;c.moveTo(x-2,y-2);c.lineTo(x+2,y+2);c.moveTo(x+2,y-2);c.lineTo(x-2,y+2)}c.strokeStyle=OUT;c.lineWidth=1.5;c.stroke();
    ell(c,0,0,3.4,3.4);fs(c,D?BONE2:'#9aa3b2',OUT,1.2);c.restore();
    /* the wire's end, barbed, and its hook */
    const lx=act*Math.sin(time*14)*5,ex=cx+14+act*12+lx,ey=cy+17-act*14,mx=cx+15,my=cy+9;c.beginPath();c.moveTo(cx+9,cy+6);c.quadraticCurveTo(cx+16,cy+5,ex,ey);c.lineTo(ex,ey+3);c.quadraticCurveTo(ex,ey+6.5,ex-3.4,ey+5.5);
    c.moveTo(mx-2.4,my-2.4);c.lineTo(mx+2.4,my+2.4);c.moveTo(mx+2.4,my-2.4);c.lineTo(mx-2.4,my+2.4);c.strokeStyle=OUT;c.lineWidth=3;c.stroke();c.strokeStyle=D?'#9a8e86':'#a9b1bd';c.lineWidth=1.4;c.stroke()},

  /* Earthsplitter, left: an iron crucible of magma on short legs, bubbling, a molten drip from its lip into a little pool; it flares up when a crack
     is turned to lava (and as the rig bites) */
  lava(c,t,rank,top,time,D,act,charge,S){const P=abB_pal(rank,D),q=t&&t.q||{},fl=Math.max(act,q.bite||0),cx=-58,ry=-24;
    const lv=D?['#a0141a','#ff3a1a','#ffb080']:['#e2521a','#ff9a2a','#ffe08a'],rgb=D?'255,60,30':'255,140,40';
    glow(c,cx,ry-2,18+fl*12,rgb,.35+.45*fl);abB_gild(c,P,cx,ry+6,22,time);
    abB_beam(c,-66,2,-64,-8,P.iron,2.2);abB_beam(c,-50,2,-52,-8,P.iron,2.2);
    /* the pool and the drip */
    const u=(time*.9)%1;c.fillStyle=lv[1];ell(c,-75,2,5.5,1.9);c.fill();c.fillStyle=lv[2];ell(c,-75,2,2.6,.9);c.fill();
    c.fillStyle=lv[1];ell(c,-75,-19+u*u*20,1.6,1.6+u*1.2);c.fill();
    /* the pot, its spout, its rim and the magma */
    poly(c,[-68,-24,-76,-22,-75,-18,-67,-19]);fs(c,P.iron2,OUT,1.3);
    c.beginPath();c.moveTo(-70,-24);c.quadraticCurveTo(-70,-6,-58,-6);c.quadraticCurveTo(-46,-6,-46,-24);c.closePath();fs(c,P.body,OUT,1.6);
    c.beginPath();c.moveTo(-58,-6.5);c.quadraticCurveTo(-48,-7,-47.5,-22);c.lineTo(-52,-22);c.quadraticCurveTo(-53,-10,-58,-6.5);c.fillStyle='rgba(0,0,0,.2)';c.fill();
    if(rank>=2){c.beginPath();c.moveTo(-69.4,-15);c.quadraticCurveTo(-58,-11,-46.6,-15);c.strokeStyle=OUT;c.lineWidth=3.6;c.stroke();c.strokeStyle=P.band;c.lineWidth=2;c.stroke()}
    ell(c,cx,ry,12.5,4.2);fs(c,rank>=3?P.band:P.iron2,OUT,1.4);
    const bulge=fl*4;c.beginPath();c.ellipse(cx,ry,10,2.8,0,0,TAU);c.fillStyle=lv[1];c.fill();c.beginPath();c.ellipse(cx,ry-bulge*.5,6,1.6+bulge*.4,0,0,TAU);c.fillStyle=lv[2];c.fill();
    c.fillStyle=lv[2];c.beginPath();for(let i=0;i<2;i++){const b=(time*1.1+i*.5)%1,bx=cx-4+i*7,r=1.4*(1-b)+.4;c.moveTo(bx+r,ry-1-b*3);c.arc(bx,ry-1-b*3,r,0,TAU)}
    if(fl>.05)for(let i=0;i<4;i++){const a=-2.5+i*.6,r=5+(1-fl)*9,x=cx+Math.cos(a)*r,y=ry-3+Math.sin(a)*r*.9-fl*3;c.moveTo(x+1.4,y);c.arc(x,y,1.4,0,TAU)}c.fill()},

  /* Earthsplitter, right: an arm off the derrick with a second iron weight hung on chains; it is hauled up while the aftershock waits and drops when the
     second crack opens */
  after(c,t,rank,top,time,D,act,charge,S){const P=abB_pal(rank,D),q=t&&t.q||{},ag=q.again>0?q.again:0,lift=ag>0?clamp((.8-ag)/.5,0,1):0,drop=Math.max(act,ag>0?0:(q.bite||0)),
      oy=-9*lift+20*Math.sqrt(drop)+(lift>0?Math.sin(time*40)*.6:0),wx=52,wy=-74+oy;
    abB_beam(c,10,-90,55,-93,D?BONE2:'#3a3f4f',2.8);abB_beam(c,13,-77,30,-91,D?BONE2:'#3a3f4f',2);
    ell(c,52,-93,3.2,3.2);fs(c,rank>=2?P.band:P.iron2,OUT,1.2);
    abB_gild(c,P,wx,wy+6,22,time);
    c.beginPath();c.moveTo(50,-91);c.lineTo(46,wy);c.moveTo(54,-91);c.lineTo(58,wy);abB_chain(c,D?'#9a8e86':'#9aa3b2',1.5);
    rr(c,44,wy,16,12,2.5);fs(c,D?'#4a4450':'#3a3f4f',OUT,1.6);rr(c,46,wy+1.5,12,2.4,1);c.fillStyle='rgba(255,255,255,.18)';c.fill();
    poly(c,[45,wy+12,59,wy+12,52,wy+21]);fs(c,D?'#6d6a74':'#5d6474',OUT,1.5);
    if(rank>=2){rr(c,43,wy+5,18,3.4,1.2);fs(c,P.band,OUT,1)}
    if(D){c.fillStyle='#ff3b2f';ell(c,49,wy+4,1.1,1.1);c.fill();ell(c,55,wy+4,1.1,1.1);c.fill()}
    if(drop>.4){const k=(drop-.4)/.6;c.strokeStyle=D?`rgba(255,80,60,${k})`:`rgba(255,220,140,${k})`;c.lineWidth=1.6;c.beginPath();for(let i=0;i<5;i++){const a=-.3-i*.62,r0=4,r1=7+(1-k)*7;c.moveTo(52+Math.cos(a)*r0,wy+22-Math.sin(a)*r0);c.lineTo(52+Math.cos(a)*r1,wy+22-Math.sin(a)*r1)}c.stroke()}},

  /* Crusher, left: a hopper of boulders on the lintel (3, 4, 5 by rank); it tips and empties when it heaves them, and fills again as it charges */
  slide(c,t,rank,top,time,D,act,charge,S){const P=abB_pal(rank,D),n=[3,4,5][rank-1]||3,shown=Math.min(n,Math.floor(charge*n+1e-6));
    abB_gild(c,P,-31,-120,24,time);
    c.save();c.translate(-20,-106);c.rotate(-act*.45);c.translate(20,106);
    poly(c,[-44,-114,-54,-106,-50,-103,-41,-110]);fs(c,P.wood2,OUT,1.3);
    if(shown>0){const B=[[-37,-125,5.2],[-25,-125,5.2],[-31,-131,5.2],[-42,-129.5,4.2],[-20,-129.5,4.2]];c.beginPath();for(let i=0;i<shown;i++){const b=B[i];c.moveTo(b[0]+b[2],b[1]);c.ellipse(b[0],b[1],b[2],b[2]*.86,0,0,TAU)}fs(c,D?'#6d6a74':'#9a97a3',OUT,1.4);
      c.beginPath();for(let i=0;i<shown;i++){const b=B[i];c.moveTo(b[0]-b[2]*.68,b[1]-b[2]*.3);c.arc(b[0]-b[2]*.25,b[1]-b[2]*.25,b[2]*.45,Math.PI*1.1,Math.PI*1.7)}c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=1.2;c.stroke();
      if(D&&shown>=3)drawSkull(c,-31,-131,.3)}
    poly(c,[-42,-106,-20,-106,-16,-122,-46,-122]);fs(c,D?'#6a5a4c':'#a8743e',OUT,1.6);
    poly(c,[-31,-106,-20,-106,-16,-122,-30,-122]);c.fillStyle='rgba(40,25,10,.22)';c.fill();
    c.beginPath();c.moveTo(-44,-114);c.lineTo(-18,-114);c.strokeStyle=rank>=2?P.band:(D?BONE2:'#4d566b');c.lineWidth=2.4;c.stroke();
    rr(c,-47,-124,32,3.6,1.4);fs(c,rank>=3?P.band:(D?BONE2:'#6b4a2a'),OUT,1.1);
    c.restore();
    rr(c,-44,-108,26,3,1);fs(c,P.iron,OUT,1.1)},

  /* Crusher, right: a little steam boiler by the right post, a gauge whose needle climbs as it charges, a whistle; when it goes, a burst of steam,
     and while overloaded it glows red-hot, the needle shaking in the red, steam pouring from the whistle */
  overload(c,t,rank,top,time,D,act,charge,S){const P=abB_pal(rank,D),hot=Math.max(act,S&&S.until>G.time?1:0),cx=54;
    abB_gild(c,P,cx,-16,24,time);
    if(hot>0)glow(c,cx,-16,22+hot*6,'255,70,40',.55*hot);
    abB_beam(c,45,-22,36,-26,D?'#8a7a6a':'#c8923a',2.4);
    c.beginPath();c.moveTo(44,0);c.lineTo(44,-22);c.quadraticCurveTo(44,-31,54,-31);c.quadraticCurveTo(64,-31,64,-22);c.lineTo(64,0);c.closePath();fs(c,P.body,OUT,1.6);
    if(hot>0){c.save();c.globalAlpha=hot*.6;c.fillStyle='#e8402a';c.fill();c.restore()}
    line(c,47,-5,47,-23,'rgba(255,255,255,.18)',2);
    c.beginPath();c.rect(44,-27,20,2.4);c.rect(44,-12,20,2.4);fs(c,rank>=2?P.band:(D?BONE2:'#5d6474'),OUT,1);
    rr(c,42,-2,24,4,1.5);fs(c,D?'#57505c':'#5d5866',OUT,1.2);
    /* the firebox */
    rr(c,50,-9,8,6,1.5);fs(c,hot>0||charge>=1?P.fire[1]:(D?'#6a1418':'#c8643a'),OUT,1.1);
    /* the whistle */
    rr(c,cx-2,-38,4,8,1);fs(c,rank>=3?P.band:(D?BONE2:'#e2b84d'),OUT,1.1);
    /* the gauge: a dial with a red zone and a needle */
    ell(c,cx,-20,5.4,5.4);fs(c,D?BONE:'#f3ecd9',OUT,1.3);
    c.beginPath();c.arc(cx,-20,3.8,-.9,-.05);c.strokeStyle='#c81e24';c.lineWidth=2.2;c.stroke();
    const na=hot>0?-.45+.18*Math.sin(time*31):lerp(-2.6,-1,clamp(charge,0,1));line(c,cx,-20,cx+Math.cos(na)*4.4,-20+Math.sin(na)*4.4,OUT,1.4);
    /* steam */
    if(hot>0){const u=(time*1.6)%1;abB_puffs(c,cx,-41,u,.55*(1-u)*Math.max(hot,.6),'240,240,245',.7)}
    if(act>0)abB_puffs(c,cx-2,-40,1-act,act*.85,'245,245,250',1.3)},

  /* ---------- the things on the field ---------- */
  dragonRocket(c,time,D){abB_drk(c,D);c.fillStyle=D?'rgba(255,90,60,.9)':'rgba(255,200,90,.9)';const f=Math.sin(time*30)*1.5;c.beginPath();c.moveTo(21,-1.5);c.lineTo(26+f,0);c.lineTo(21,1.5);c.fill()},
  seekerShot(c,time,D){abB_skr(c,D);const b=.5+.5*Math.sin(time*20);c.fillStyle=D?`rgba(140,255,120,${b})`:`rgba(255,240,180,${b})`;ell(c,2,-1,1.2,1.2);c.fill()},
  fireWall(c,o,a,time,D){const N=9,P=abB_pal(1,D),sd=o.seed||0;if(a<=0)return;c.save();c.globalAlpha=a;
    const pts=[];for(let i=0;i<N;i++){const s=(i/(N-1)-.5)*2*o.half,taper=.5+.5*Math.sin(Math.PI*(i+.5)/N);pts.push([o.x+o.nx*s,o.y+o.ny*s,taper,sd*1.7+i*2.3])}
    for(let L=0;L<3;L++){const hk=[1,.66,.36][L],wk=[8.5,5.6,3][L];c.fillStyle=P.fire[L];c.beginPath();
      for(const p of pts){const h=(33+11*Math.sin(time*7+p[3])+5*Math.sin(time*13+p[3]*1.7))*p[2]*hk,x=p[0],y=p[1]+1,sw=Math.sin(time*5+p[3])*4*hk;
        c.moveTo(x-wk,y);c.bezierCurveTo(x-wk,y-h*.45,x+sw-wk*.6,y-h*.7,x+sw,y-h);c.bezierCurveTo(x+sw+wk*.3,y-h*.6,x+wk,y-h*.4,x+wk,y);c.closePath()}c.fill()}
    c.fillStyle=D?'rgba(255,120,90,.9)':'rgba(255,240,180,.9)';c.beginPath();for(let i=0;i<5;i++){const u=(time*.9+i*.37+sd*.13)%1,p=pts[(i*2+Math.floor(sd))%N],x=p[0]+Math.sin(u*6+i)*5,y=p[1]-24-u*26,r=1.2*(1-u)+.3;c.moveTo(x+r,y);c.arc(x,y,r,0,TAU)}c.fill();
    c.restore()},
  webGround(c,x,y,r,a,barbed,time,D,seed){if(a<=0)return;const sd=seed||0,n=barbed?7:9,K=.55;c.save();c.globalAlpha=a;
    const spoke=[];for(let i=0;i<n;i++){const q=sd*.71+i*TAU/n+Math.sin(sd*3.1+i*1.9)*.18;spoke.push([Math.cos(q),Math.sin(q)])}
    const hp=.75+.25*Math.sin(time*7+sd*3),HOT=D?'255,40,40':'240,52,30';
    if(!barbed){c.fillStyle=D?'rgba(200,215,190,.14)':'rgba(255,255,255,.16)';c.beginPath();c.ellipse(x,y,r,r*K,0,0,TAU);c.fill()}
    else{glow(c,x,y,r*1.15,HOT,.42*hp);c.fillStyle=D?'rgba(120,10,10,.22)':'rgba(120,30,10,.2)';c.beginPath();c.ellipse(x,y,r*.95,r*.95*K,0,0,TAU);c.fill()}
    c.beginPath();for(const s of spoke){c.moveTo(x,y);c.lineTo(x+s[0]*r,y+s[1]*r*K)}
    const rings=barbed?[.45,.85]:[.3,.55,.8,1];
    for(const f of rings){for(let i=0;i<=n;i++){const s=spoke[i%n],p=spoke[(i+n-1)%n],rx=x+s[0]*r*f,ry=y+s[1]*r*f*K;if(i===0)c.moveTo(rx,ry);else c.quadraticCurveTo(x+(s[0]+p[0])*.41*r*f,y+(s[1]+p[1])*.41*r*f*K,rx,ry)}}
    if(barbed){c.strokeStyle='rgba(30,8,6,.92)';c.lineWidth=3.6;c.stroke();c.strokeStyle=`rgba(${HOT},.95)`;c.lineWidth=2;c.stroke();c.strokeStyle=`rgba(255,${D?170:225},${D?130:140},${.6*hp})`;c.lineWidth=.9;c.stroke();
      /* barbs on the rings, a hook at each strand's end */
      c.beginPath();for(const f of rings)for(let i=0;i<n;i++){const s=spoke[i],p=spoke[(i+1)%n],bx=x+(s[0]+p[0])*.5*r*f*.84,by=y+(s[1]+p[1])*.5*r*f*K*.84;c.moveTo(bx-2,by-1.8);c.lineTo(bx+2,by+1.8);c.moveTo(bx+2,by-1.8);c.lineTo(bx-2,by+1.8)}
      for(const s of spoke){const ex=x+s[0]*r,ey=y+s[1]*r*K;c.moveTo(ex,ey);c.quadraticCurveTo(ex+s[0]*3.5,ey-1,ex+s[0]*1.5,ey-3.5)}
      c.strokeStyle='rgba(30,8,6,.92)';c.lineWidth=2.4;c.stroke();c.strokeStyle=D?'#ff6a5a':'#ff7a3a';c.lineWidth=1.1;c.stroke();
      c.fillStyle=D?'#ffd0a0':'#ffe08a';c.beginPath();for(let i=0;i<n;i++){const s=spoke[i],f=.62+.3*((i*7)%3)/2,px=x+s[0]*r*f,py=y+s[1]*r*f*K;c.moveTo(px+1.6,py);c.arc(px,py,1.6,0,TAU)}c.fill();
      /* embers rising off the wire, and a shimmer of heat over it */
      c.beginPath();for(let i=0;i<7;i++){const ph=((time*.85+i*.37+sd*.13)%1+1)%1,g=i*2.3+sd,ex=x+Math.cos(g)*r*(.25+.6*((i*5)%7)/7)+Math.sin(time*3+i)*3,ey=y+Math.sin(g)*r*K*.7-ph*30,er=1.7*(1-ph)+.4;c.moveTo(ex+er,ey);c.arc(ex,ey,er,0,TAU)}
      c.fillStyle=D?'rgba(255,120,90,.9)':'rgba(255,200,110,.9)';c.fill();
      c.strokeStyle=`rgba(255,230,190,${.18*hp})`;c.lineWidth=1.2;c.beginPath();for(let i=-1;i<=1;i++){const bx=x+i*r*.4,by=y-6-Math.abs(i)*2;c.moveTo(bx,by);c.quadraticCurveTo(bx+4*Math.sin(time*5+i),by-8,bx,by-16)}c.stroke()}
    else{c.strokeStyle=D?'rgba(20,30,20,.45)':'rgba(40,30,50,.35)';c.lineWidth=2.6;c.stroke();c.strokeStyle=D?'#cfd8c2':'#f6f3ea';c.lineWidth=1.2;c.stroke();
      const g=.5+.5*Math.sin(time*2+sd);c.fillStyle=D?`rgba(190,255,180,${.5*g})`:`rgba(255,255,255,${.7*g})`;c.beginPath();for(let i=0;i<3;i++){const s=spoke[(i*3)%n],f=[.55,.8,.3][i],px=x+s[0]*r*f,py=y+s[1]*r*f*K;c.moveTo(px+1.4,py);c.arc(px,py,1.4,0,TAU)}c.fill()}
    c.restore()}
});

Object.assign(ABIL_ICON,{
  drocket(c,D){const P=abB_pal(1,D);glow(c,-10,10,16,P.fireRGB,.6);c.save();c.rotate(-.75);c.scale(1.15,1.15);
    c.fillStyle=P.fire[1];c.beginPath();c.moveTo(-17,-3.5);c.quadraticCurveTo(-27,-2,-31,0);c.quadraticCurveTo(-27,2,-17,3.5);c.fill();abB_drk(c,D);c.restore()},
  seeker(c,D){c.save();c.strokeStyle=D?'rgba(140,255,120,.85)':'rgba(255,90,70,.9)';c.lineWidth=2;c.beginPath();c.arc(9,-9,8,0,TAU);c.moveTo(9,-20);c.lineTo(9,-15);c.moveTo(9,-3);c.lineTo(9,2);c.moveTo(-2,-9);c.lineTo(3,-9);c.moveTo(15,-9);c.lineTo(20,-9);c.stroke();
    c.translate(-4,6);c.rotate(-.75);c.translate(10,0);c.scale(1.1,1.1);abB_skr(c,D);c.translate(-10,0);rr(c,-14,-5,16,10,3);fs(c,D?'#4a4450':'#6f7d92',OUT,1.8);rr(c,1,-6,4,12,1.5);fs(c,D?'#7a7480':'#3a3f4f',OUT,1.3);c.restore();
    rr(c,-14,10,10,6,2);fs(c,D?'#57505c':'#9a9fab',OUT,1.6)},
  skewer(c,D){const P=abB_pal(2,D);c.save();c.rotate(-.8);c.scale(1.3,1.3);c.translate(-16,0);abB_bolt(c,34,P,D,1);c.restore();
    c.beginPath();c.moveTo(-12,13);c.quadraticCurveTo(-6,22,-15,21);c.quadraticCurveTo(-20,20,-19,15);abB_chain(c,D?'#9a8e86':'#b3bbc7',2.6);c.beginPath();c.arc(-12,13,2.6,0,TAU);c.strokeStyle=OUT;c.lineWidth=1.8;c.stroke()},
  xbolt(c,D){const P=abB_pal(2,D);c.save();c.translate(-3,5);c.rotate(-.65);c.scale(1.05,1.05);c.translate(-9,0);abB_pkeg(c,P,D,2,1,.5);c.restore()},
  cluster(c,D){const P=abB_pal(2,D),K=[[-7.6,9.5],[7.6,9.5],[0,-3.5]];glow(c,0,3,21,P.fireRGB,.45);abB_kegs(c,K,3,15,15.5,D,false,0,P);c.beginPath();c.moveTo(0,-11);c.quadraticCurveTo(1,-15,4,-16);c.strokeStyle=D?BONE2:'#e9e2cf';c.lineWidth=1.6;c.stroke();glow(c,4.5,-16.5,8,P.fireRGB,.9);c.fillStyle=P.fire[2];ell(c,4.5,-16.5,2,2);c.fill();c.beginPath();for(const k of[-1,1]){c.moveTo(0,-14);c.bezierCurveTo(k*20,-12,k*19,15,0,19.5)}c.strokeStyle=OUT;c.lineWidth=3.2;c.stroke();c.strokeStyle=D?'#b8ad94':'#c9a86a';c.lineWidth=1.6;c.stroke();line(c,0,-21,0,-14,OUT,3.2);line(c,0,-21,0,-14,D?'#b8ad94':'#c9a86a',1.6);c.beginPath();c.arc(0,-14,2.6,0,TAU);fs(c,P.band,OUT,1.3)},
  fwall(c,D){const P=abB_pal(1,D);c.save();c.translate(-8,14);
    c.fillStyle=P.fire[0];c.beginPath();for(let i=0;i<5;i++){const x=-6+i*7,h=[14,22,26,20,12][i];c.moveTo(x-5,4);c.quadraticCurveTo(x-4,4-h*.6,x+1,4-h);c.quadraticCurveTo(x+4,4-h*.5,x+5,4)}c.fill();
    c.fillStyle=P.fire[2];c.beginPath();for(let i=0;i<5;i++){const x=-6+i*7,h=[7,12,14,11,6][i];c.moveTo(x-2.4,4);c.quadraticCurveTo(x-2,4-h*.6,x,4-h);c.quadraticCurveTo(x+2,4-h*.5,x+2.4,4)}c.fill();c.restore();
    c.beginPath();c.moveTo(-8,-6);c.lineTo(-8,-14);c.quadraticCurveTo(-8,-19,-3,-19);c.lineTo(2,-19);c.strokeStyle=OUT;c.lineWidth=6;c.stroke();c.strokeStyle=D?'#8a7a6a':'#c8923a';c.lineWidth=3.6;c.stroke();
    poly(c,[1,-23,9,-26,9,-12,1,-15]);fs(c,D?'#8a7a6a':'#e2b84d',OUT,1.6);glow(c,15,-19,14,P.fireRGB,.9);
    c.fillStyle=P.fire[1];c.beginPath();c.moveTo(9,-23);c.quadraticCurveTo(16,-25,21,-19);c.quadraticCurveTo(16,-13,9,-15);c.fill();
    rr(c,-17,-8,18,12,4);fs(c,D?'#7a3a2a':'#b8643a',OUT,1.8)},
  webs(c,D){const silk=D?'#d6cfb9':'#f6f2e6',fl=D?'#8a7a6a':'#b57d47';ell(c,0,15,13,4.4);fs(c,fl,OUT,1.8);rr(c,-10,-14,20,29,2);fs(c,silk,OUT,1.8);
    c.save();rr(c,-10,-14,20,29,2);c.clip();c.beginPath();for(let i=0;i<4;i++){const x=-8+i*7;c.moveTo(x+4,-15);c.lineTo(x-3,16)}c.strokeStyle=D?'rgba(90,100,80,.55)':'rgba(150,140,120,.55)';c.lineWidth=1.4;c.stroke();c.restore();
    ell(c,0,-14.5,13,4.4);fs(c,fl,OUT,1.8);ell(c,0,-14.5,8,2.2);c.fillStyle='rgba(0,0,0,.18)';c.fill();line(c,0,-15,0,-22,OUT,4);line(c,0,-15,0,-22,D?BONE2:'#6b4a2a',2);
    c.beginPath();c.moveTo(10,0);c.quadraticCurveTo(17,4,18,14);c.strokeStyle=OUT;c.lineWidth=3;c.stroke();c.strokeStyle=silk;c.lineWidth=1.5;c.stroke()},
  bweb(c,D){const cx=-6,cy=-7;ell(c,cx,cy,13,13);fs(c,D?'#57505c':'#4d4650',OUT,2);ell(c,cx,cy,10.5,10.5);fs(c,D?'#6d6670':'#7d7882',OUT,1.3);
    c.beginPath();for(const r of[8,5.5]){c.moveTo(cx+r,cy);c.arc(cx,cy,r,0,TAU)}c.strokeStyle='rgba(30,20,35,.5)';c.lineWidth=1.2;c.stroke();ell(c,cx,cy,3.2,3.2);fs(c,D?BONE2:'#9aa3b2',OUT,1.3);
    /* a strand of barbed wire running off the reel, bold barbs, rust, a hook at the end */
    c.beginPath();c.moveTo(cx+8,cy+7);c.bezierCurveTo(cx+14,cy+16,cx+20,cy+20,cx+24,cy+16);c.lineTo(cx+24,cy+22);c.quadraticCurveTo(cx+24,cy+27,cx+19,cy+25.5);
    for(const b of[[cx+12,cy+13.5],[cx+19,cy+18.5]]){c.moveTo(b[0]-3.4,b[1]-3.4);c.lineTo(b[0]+3.4,b[1]+3.4);c.moveTo(b[0]+3.4,b[1]-3.4);c.lineTo(b[0]-3.4,b[1]+3.4)}
    c.strokeStyle=OUT;c.lineWidth=3.8;c.stroke();c.strokeStyle=D?'#9a8e86':'#b3bbc7';c.lineWidth=1.8;c.stroke();
    c.beginPath();for(let i=0;i<6;i++){const q=i*TAU/6+.4,x=cx+Math.cos(q)*10.5,y=cy+Math.sin(q)*10.5;c.moveTo(x-2.6,y-2.6);c.lineTo(x+2.6,y+2.6);c.moveTo(x+2.6,y-2.6);c.lineTo(x-2.6,y+2.6)}c.strokeStyle=OUT;c.lineWidth=3.4;c.stroke();c.strokeStyle=D?'#9a8e86':'#b3bbc7';c.lineWidth=1.5;c.stroke();
    c.fillStyle=D?'#c8241e':'#c8502e';c.beginPath();for(const d of[[cx-4,cy-6],[cx+5,cy+2],[cx-2,cy+6],[cx+16,cy+17]]){c.moveTo(d[0]+1.9,d[1]);c.arc(d[0],d[1],1.9,0,TAU)}c.fill()},
  lava(c,D){const lv=D?['#a0141a','#ff3a1a','#ffb080']:['#e2521a','#ff9a2a','#ffe08a'];glow(c,0,-6,22,D?'255,60,30':'255,140,40',.75);
    c.beginPath();c.moveTo(-15,-6);c.quadraticCurveTo(-15,16,0,16);c.quadraticCurveTo(15,16,15,-6);c.closePath();fs(c,D?'#4a4450':'#3d4250',OUT,2);
    ell(c,0,-6,16,5.4);fs(c,D?'#7a7480':'#7d879a',OUT,1.8);ell(c,0,-6,12.5,3.6);c.fillStyle=lv[1];c.fill();ell(c,-1,-7,7,2);c.fillStyle=lv[2];c.fill();
    c.fillStyle=lv[1];c.beginPath();c.moveTo(-17,-5);c.quadraticCurveTo(-21,0,-19,6);c.quadraticCurveTo(-17,0,-15,-2);c.fill();ell(c,-19,10,2.4,3);c.fill();
    c.fillStyle=lv[2];c.beginPath();c.arc(4,-13,2,0,TAU);c.moveTo(-3,-15);c.arc(-4,-15,1.4,0,TAU);c.fill()},
  after(c,D){line(c,-18,-19,18,-19,OUT,5);line(c,-18,-19,18,-19,D?BONE2:'#5d6474',3);c.beginPath();c.moveTo(-3,-18);c.lineTo(-7,-6);c.moveTo(3,-18);c.lineTo(7,-6);abB_chain(c,D?'#9a8e86':'#b3bbc7',1.8);
    rr(c,-10,-7,20,13,3);fs(c,D?'#4a4450':'#3a3f4f',OUT,1.9);rr(c,-11,-2,22,3.6,1.2);fs(c,D?'#b04a32':'#e2b84d',OUT,1.1);poly(c,[-9,6,9,6,0,16]);fs(c,D?'#6d6a74':'#5d6474',OUT,1.8);
    c.strokeStyle=D?'#ff5a3a':'#ffb347';c.lineWidth=2.2;c.beginPath();c.moveTo(-16,19);c.lineTo(-8,16);c.lineTo(-3,20);c.moveTo(16,19);c.lineTo(8,16);c.lineTo(3,20);c.stroke()},
  slide(c,D){const B=[[-7,-6,6.5],[7,-6,6.5],[0,-13,6.5],[-13,-11,5],[13,-11,5]];c.beginPath();for(const b of B){c.moveTo(b[0]+b[2],b[1]);c.ellipse(b[0],b[1],b[2],b[2]*.86,0,0,TAU)}fs(c,D?'#6d6a74':'#9a97a3',OUT,1.7);
    c.beginPath();for(const b of B){c.moveTo(b[0]-b[2]*.68,b[1]-b[2]*.3);c.arc(b[0]-b[2]*.25,b[1]-b[2]*.25,b[2]*.45,Math.PI*1.1,Math.PI*1.7)}c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=1.4;c.stroke();
    poly(c,[-15,17,15,17,19,-4,-19,-4]);fs(c,D?'#6a5a4c':'#a8743e',OUT,2);c.beginPath();c.moveTo(-17,6);c.lineTo(17,6);c.strokeStyle=D?BONE2:'#4d566b';c.lineWidth=3;c.stroke();rr(c,-21,-7,42,4.4,1.6);fs(c,D?BONE2:'#6b4a2a',OUT,1.4)},
  overload(c,D){glow(c,0,2,22,'255,70,40',.55);c.beginPath();c.moveTo(-12,17);c.lineTo(-12,-6);c.quadraticCurveTo(-12,-16,0,-16);c.quadraticCurveTo(12,-16,12,-6);c.lineTo(12,17);c.closePath();fs(c,D?'#6a2a24':'#a8402a',OUT,2);
    c.beginPath();c.rect(-12,-9,24,3);c.rect(-12,9,24,3);fs(c,D?BONE2:'#e2b84d',OUT,1.2);rr(c,-2.5,-23,5,8,1.2);fs(c,D?BONE2:'#e2b84d',OUT,1.3);
    ell(c,0,1,7,7);fs(c,D?BONE:'#f3ecd9',OUT,1.6);c.beginPath();c.arc(0,1,5,-.9,-.05);c.strokeStyle='#c81e24';c.lineWidth=2.8;c.stroke();line(c,0,1,4.6,-1.6,OUT,1.8);
    c.fillStyle='rgba(245,245,250,.9)';c.beginPath();c.arc(-4,-26,4,0,TAU);c.moveTo(7,-28);c.arc(3,-28,4,0,TAU);c.moveTo(11,-23);c.arc(8,-23,3,0,TAU);c.fill()}
});

/* ---------------- part C ---------------- */
/* abilities art, part C: the Winter Star (Blizzard, Frost store), the Moonlance (Full moon, Moonburst), the Storm spire (Thunderhead,
   Chain lightning), the Broom witch (Toad rain, the great cat: on her tower and on her broom), and the things they put on the field: the great cat, the
   thunderhead, the blizzard's cloud. Ability 0 on the left, ability 1 on the right (the Frost store's icicles hang over the star). Every piece has a dead-world
   look; rank II adds a second element, rank III is gilded. No rand(): every motion comes from time. */

function abC_R(s){return REMAP&&typeof s==='string'?REMAP(s):s}
/* several ellipses as one silhouette: the outline stroked under, then the fill over it (no seams inside) */
function abC_blob(c,P,fill,out,lw){c.beginPath();for(const b of P){c.moveTo(b[0]+b[2],b[1]);c.ellipse(b[0],b[1],b[2],b[3],0,0,TAU)}c.lineJoin='round';if(out){c.strokeStyle=abC_R(out);c.lineWidth=lw*2;c.stroke()}c.fillStyle=abC_R(fill);c.fill()}
/* a four-pointed glint (added to the path) */
function abC_st4(c,x,y,r,r2){c.moveTo(x,y-r);c.lineTo(x+r2,y-r2);c.lineTo(x+r,y);c.lineTo(x+r2,y+r2);c.lineTo(x,y+r);c.lineTo(x-r2,y+r2);c.lineTo(x-r,y);c.lineTo(x-r2,y-r2);c.closePath()}
/* a polyline added to the path (a trailing odd number, a width, is skipped) */
function abC_pl(c,p){c.moveTo(p[0],p[1]);for(let i=2;i+1<p.length;i+=2)c.lineTo(p[i],p[i+1])}
/* a rod: the outline under, the colour over */
function abC_rod(c,p,col,w,ow){c.beginPath();abC_pl(c,p);c.lineCap='round';c.lineJoin='round';c.strokeStyle=OUT;c.lineWidth=w+(ow==null?2.4:ow);c.stroke();c.strokeStyle=abC_R(col);c.lineWidth=w;c.stroke()}
function abC_gold(D){return D?'#c9a040':'#ffd24d'}
/* a point on a quadratic curve */
function abC_qp(A,Q,B,u){const v=1-u;return[v*v*A[0]+2*u*v*Q[0]+u*u*B[0],v*v*A[1]+2*u*v*Q[1]+u*u*B[1]]}
/* an icicle hanging from (x,y), L long, 2w wide at the top (added to the path) */
function abC_icicle(c,x,y,L,w){c.moveTo(x-w,y);c.lineTo(x+w,y);c.lineTo(x+w*.45,y+L*.5);c.lineTo(x,y+L);c.lineTo(x-w*.5,y+L*.58);c.closePath()}

/* ---------- the Winter Star ---------- */
/* the little snow cloud (about 28 x 17, centred on 0,0): it swells as it puffs; II a snowflake on it, III a gold one */
function abC_snowPuff(c,D,rank,time,ch,act){const k=1+act*.28+Math.sin(time*1.7)*.03;c.save();c.scale(k,k);
  glow(c,0,0,17+ch*6+act*6,D?'255,110,100':'200,238,255',.1+ch*.28+act*.22);
  abC_blob(c,[[-8,1.5,7,5.2],[0,-3,8.5,7.2],[7.5,1,6.5,5.2],[-1,3.5,11,4.6]],D?'#8d93a3':'#f6fbff',OUT,1.3);
  c.fillStyle=D?'rgba(20,10,25,.42)':'rgba(105,155,215,.4)';c.beginPath();c.ellipse(-.5,5.4,9,2.3,0,0,TAU);c.fill();
  c.fillStyle=D?'rgba(255,255,255,.35)':'rgba(255,255,255,.95)';c.beginPath();c.ellipse(-2.5,-6.2,3.6,1.7,-.2,0,TAU);c.fill();
  if(rank>=2){c.beginPath();for(let i=0;i<3;i++){const a=i*Math.PI/3+Math.PI/2,x=Math.cos(a)*3.8,y=Math.sin(a)*3.8;c.moveTo(1.5+x,-.3+y);c.lineTo(1.5-x,-.3-y)}
    c.lineCap='round';c.strokeStyle=OUT;c.lineWidth=2.8;c.stroke();c.strokeStyle=abC_R(rank>=3?abC_gold(D):D?'#d9ecff':'#4fa6e6');c.lineWidth=1.4;c.stroke()}
  c.restore()}
/* snow falling from under it (path in the caller's frame) */
function abC_snowfall(c,x,y,n,sp,time,D){c.beginPath();for(let i=0;i<n;i++){const u=(time*sp+i/n)%1,sx=x-9+i*(18/(n-1||1))-u*5,sy=y+u*13;c.moveTo(sx,sy);c.lineTo(sx-1.4,sy+3.4)}
  c.lineCap='round';c.strokeStyle=D?'rgba(20,12,25,.55)':'rgba(60,110,170,.5)';c.lineWidth=2.9;c.stroke();c.strokeStyle=D?'#dfe8f0':'#ffffff';c.lineWidth=1.4;c.stroke()}

/* ---------- the Moonlance ---------- */
function abC_fm(){return{A:[-30,-3],Q:[-48,-46],B:[-32,-87]}}
/* three little moons on a crescent frame; lit 0..1 each */
function abC_moons(c,D,M,r,lit,act,time){const gl=D?'170,255,190':'190,220,255';
  for(let i=0;i<M.length;i++){const l=Math.max(lit[i],act);if(l>.02)glow(c,M[i][0],M[i][1],r*1.9+l*r*1.2+act*r,gl,.3+l*.4)}
  if(act>.02){c.beginPath();for(const m of M)abC_st4(c,m[0],m[1],r+r*1.9*act,1.2);c.fillStyle=`rgba(${D?'230,255,235':'255,255,255'},${.95*act})`;c.fill()}
  c.beginPath();for(const m of M){c.moveTo(m[0]+r,m[1]);c.arc(m[0],m[1],r,0,TAU)}fs(c,D?'#3d4440':'#27306a',OUT,1.3);
  for(let i=0;i<M.length;i++){const l=Math.max(lit[i],act);if(l<=.02)continue;c.globalAlpha=l;ell(c,M[i][0],M[i][1],r-.7,r-.7);c.fillStyle=abC_R(D?'#e6fff0':'#ffffff');c.fill();c.globalAlpha=1}
  c.fillStyle=D?'rgba(60,90,70,.45)':'rgba(140,160,215,.45)';c.beginPath();for(const m of M){c.moveTo(m[0]+r*.25+r*.26,m[1]-r*.15);c.arc(m[0]+r*.25,m[1]-r*.15,r*.26,0,TAU)}c.fill();
  c.strokeStyle=D?'rgba(220,255,225,.7)':'rgba(255,255,255,.85)';c.lineWidth=1;c.beginPath();for(const m of M){c.moveTo(m[0]+(r-1.4)*Math.cos(Math.PI*1.05),m[1]+(r-1.4)*Math.sin(Math.PI*1.05));c.arc(m[0],m[1],r-1.4,Math.PI*1.05,Math.PI*1.55)}c.stroke();
}
/* the starburst mirror at (x,y): eight silver rays, a lens; k swells the rays */
function abC_mirror(c,D,rank,x,y,k,time,act){const g=rank>=3;
  c.beginPath();for(let i=0;i<16;i++){const a=-Math.PI/2+i*Math.PI/8,r=i%2?6.3:(i%4?9.5:13.5)*k;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}c.closePath();fs(c,g?abC_gold(D):D?'#3a3640':'#dfe5f5',OUT,1.3);
  c.beginPath();for(let i=0;i<8;i++){const a=-Math.PI/2+i*Math.PI/4,r=(i%2?9.5:13.5)*k,b=a+Math.PI/8;if(Math.cos(a+.3)<0)continue;c.moveTo(x,y);c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);c.lineTo(x+Math.cos(b)*6.3,y+Math.sin(b)*6.3);c.closePath()}
  c.fillStyle=g?'rgba(170,100,10,.3)':D?'rgba(0,0,0,.3)':'rgba(70,80,140,.28)';c.fill();
  if(rank>=2){c.beginPath();c.arc(x,y,8.3,0,TAU);c.strokeStyle=OUT;c.lineWidth=3.2;c.stroke();c.strokeStyle=abC_R(g?abC_gold(D):D?BONE2:'#ffffff');c.lineWidth=1.5;c.stroke()}
  ell(c,x,y,6,6);fs(c,D?'#1d3a2a':'#8fb6f0',OUT,1.4);
  c.fillStyle=D?'rgba(170,255,190,.55)':'rgba(255,255,255,.92)';c.beginPath();c.ellipse(x-2,y-2.2,2.4,1.4,-.6,0,TAU);c.fill();
  if(D){c.beginPath();c.moveTo(x-3,y-4.4);c.lineTo(x+.5,y);c.lineTo(x-1,y+4.6);c.moveTo(x+.5,y);c.lineTo(x+4.6,y+1.4);c.strokeStyle='rgba(200,255,210,.75)';c.lineWidth=.8;c.stroke()}
  const u=(time*.3)%1;if(u<.22){c.save();ell(c,x,y,5.3,5.3);c.clip();const s=lerp(-9,9,u/.22);line(c,x+s-4,y+5,x+s+4,y-5,'rgba(255,255,255,.85)',1.6);c.restore()}
  if(act>.02){c.beginPath();abC_st4(c,x,y,8+20*act,2.2);c.fillStyle=`rgba(${D?'225,255,232':'255,255,255'},${act})`;c.fill()}}

/* ---------- the Storm spire ---------- */
/* the little thundercloud on its tether (centred on 0,0, about 30 x 18); lit flickers inside it */
function abC_tcloud(c,D,lit,k,time){if(lit>0)glow(c,0,2,24,D?'255,90,70':'210,190,255',.25+.35*lit);
  if(D)glow(c,0,2,20,'255,70,50',.22);abC_blob(c,[[-9,1.5,7.5,5.5],[0,-3,9.5,7.5],[9,1,7,5.5],[0,4,12.5,4.4]],D?'#56394a':'#3d3650',D?'#120a0e':OUT,1.3);
  c.fillStyle=D?'rgba(220,110,110,.45)':'rgba(150,140,205,.6)';c.beginPath();c.ellipse(-1.5,-5.6,5.6,2.5,-.15,0,TAU);c.moveTo(10,-1.2);c.ellipse(7.4,-1.2,2.8,1.5,0,0,TAU);c.fill();
  if(lit>0){c.save();c.globalAlpha=Math.min(1,lit*1.4);c.beginPath();c.moveTo(-1,5);c.lineTo(2.4,10);c.lineTo(-1.2,12.2);c.lineTo(2,19*k);c.lineCap='round';c.lineJoin='round';
    c.strokeStyle=D?'rgba(255,90,70,.7)':'rgba(190,160,255,.75)';c.lineWidth=3.4;c.stroke();c.strokeStyle=D?'#ffd0c0':'#ffffff';c.lineWidth=1.4;c.stroke();c.restore()}}

/* ---------- the Broom witch ---------- */
/* the cauldron (origin at its feet; about 27 x 18): the fire, the legs (fire false: it hangs, no legs), the brew, a toad (a rat) peeking, bubbles, the splash */
function abC_pot(c,D,rank,time,ch,act,fire,tip){const g=rank>=3,brew=D?'#9ac46a':'#74e26a',bc=D?'154,196,106':'125,255,122',iron=D?'#2a2228':'#36313f',rim=g?abC_gold(D):D?'#4a3f3a':'#56505f';
  if(fire){const f=.75+.25*Math.sin(time*13);glow(c,0,-2,13,D?'255,80,50':'255,150,50',.5*f);c.beginPath();for(const q of[[-5,7],[0,10],[5,7]]){const h=q[1]*(f+.15*Math.sin(time*9+q[0]));c.moveTo(q[0]-3,0);c.quadraticCurveTo(q[0]-2,-h*.5,q[0],-h);c.quadraticCurveTo(q[0]+2,-h*.5,q[0]+3,0);c.closePath()}c.fillStyle=abC_R(D?'#ff5a3a':'#ff9a3c');c.fill();
    c.beginPath();for(const s of[-1,1]){c.moveTo(s*7,-5);c.lineTo(s*10,1)}c.lineCap='round';c.strokeStyle=OUT;c.lineWidth=4.2;c.stroke();c.strokeStyle=abC_R(D?BONE2:'#2b2632');c.lineWidth=2.2;c.stroke()}
  c.save();if(tip){c.translate(13.5,-14);c.rotate(tip);c.translate(-13.5,14)}
  c.beginPath();c.moveTo(-12.8,-14);c.bezierCurveTo(-13.8,-2,-7,-1.5,0,-1.5);c.bezierCurveTo(7,-1.5,13.8,-2,12.8,-14);c.closePath();fs(c,iron,OUT,1.6);
  c.strokeStyle='rgba(255,255,255,.2)';c.lineWidth=1.6;c.beginPath();c.moveTo(-9.6,-11);c.quadraticCurveTo(-9.6,-5,-5,-3.6);c.stroke();
  if(rank>=2){c.beginPath();c.moveTo(-12.9,-9.2);c.quadraticCurveTo(0,-5.6,12.9,-9.2);c.strokeStyle=OUT;c.lineWidth=3.2;c.stroke();c.strokeStyle=abC_R(g?abC_gold(D):D?'#7a4a32':'#7d8496');c.lineWidth=1.7;c.stroke()}
  glow(c,0,-16,12+ch*8+act*6,bc,.22+ch*.3+act*.2);
  ell(c,0,-14,13.6,3.9);fs(c,rim,OUT,1.5);ell(c,0,-14.3,11,2.7);c.fillStyle=abC_R(brew);c.fill();
  if(fire){/* the toad (a rat) peeking out of the brew; out it hops when it is used */const dy=-ch*1.2-act*9;c.save();c.translate(1.5,dy);
    if(D){c.beginPath();c.ellipse(-2.6,-17.6,1.8,2.2,-.4,0,TAU);c.moveTo(6.4,-17.6);c.ellipse(4.6,-17.6,1.8,2.2,.4,0,TAU);fs(c,'#c88a8a',OUT,.9);c.beginPath();c.ellipse(1,-14.6,5,3,0,Math.PI,TAU);c.closePath();fs(c,'#6d6a74',OUT,1);
      c.fillStyle='#ff3b2f';c.beginPath();c.arc(-.8,-15.4,.9,0,TAU);c.moveTo(3.7,-15.4);c.arc(2.8,-15.4,.9,0,TAU);c.fill()}
    else{c.beginPath();c.ellipse(1,-14.6,5.2,3,0,Math.PI,TAU);c.closePath();c.moveTo(.3,-17.2);c.arc(-1.6,-17.2,1.9,0,TAU);c.moveTo(5.5,-17.2);c.arc(3.6,-17.2,1.9,0,TAU);fs(c,'#6f9d4e',OUT,1);
      c.fillStyle='#ffe08a';c.beginPath();c.arc(-1.5,-17.4,1.1,0,TAU);c.moveTo(4.8,-17.4);c.arc(3.7,-17.4,1.1,0,TAU);c.fill();c.fillStyle='#1b1020';c.fillRect(-1.75,-18.4,.6,2);c.fillRect(3.45,-18.4,.6,2)}
    c.restore()}
  for(let i=0;i<3;i++){const u=(time*(.7+ch*.6)+i/3)%1;c.strokeStyle=`rgba(${bc},${.85*(1-u)})`;c.lineWidth=1.2;c.beginPath();c.arc(Math.sin(i*2.3+time)*5-2,-16-u*12,1.2+u*1.5,0,TAU);c.stroke()}
  c.restore();
  if(act>.02&&!tip){const u=1-act;c.beginPath();for(let i=0;i<4;i++){const x=(i-1.5)*(4+u*8),y=-18-Math.sin((u*.8+.2)*Math.PI)*(24-Math.abs(i-1.5)*5),r=2.4*act+.9;c.moveTo(x+r,y);c.arc(x,y,r,0,TAU)}fs(c,brew,OUT,.9)}}
/* the Broom witch's frame on the wing (as drawBroomWitch draws her), and her tower */
function abC_broomTw(x){if(typeof G==='undefined'||!G.towers)return null;for(const t of G.towers)if(t.type==='loom'&&t.br==='b'&&t.q&&t.q.gx===x)return t;return null}
function abC_broomAt(c,x,y,face,time){const tw=abC_broomTw(x);let rot=0,sx=.8;
  if(tw){const q=tw.q,ph=time*2.2+tw.ph,sp=clamp((q.spd||0)/190,0,1),f=q.fs==null?(q.wf||1):q.fs;rot=face*(Math.cos(ph)*.07+sp*.1);sx=Math.max(.12,Math.abs(f))*.8}
  c.translate(x,y);c.rotate(rot);c.scale(face*sx,.8);return tw}
function abC_catOut(t){return !!(t&&typeof G!=='undefined'&&G.abx&&G.abx.some(o=>o.k==='cat'&&o.tw===t))}
/* a puff of violet smoke where the cat was */
function abC_puff(c,x,y,a,D){const u=1-a,col=D?'140,255,160':'175,120,255';glow(c,x,y,14+u*14,col,.6*a);c.beginPath();for(let i=0;i<5;i++){const g=i*TAU/5+.4,r=4+u*9,s=(3.2+u*3)*a+.4;c.moveTo(x+Math.cos(g)*r+s,y+Math.sin(g)*r*.75);c.arc(x+Math.cos(g)*r,y+Math.sin(g)*r*.75,s,0,TAU)}
  c.fillStyle=`rgba(${D?'90,130,100':'120,80,170'},${.7*a})`;c.fill();c.beginPath();for(let i=0;i<3;i++){const g=i*2.2+u*2;abC_st4(c,x+Math.cos(g)*(6+u*12),y+Math.sin(g)*(5+u*8),2.2*a+.5,.6)}c.fillStyle=`rgba(255,250,255,${a})`;c.fill()}

/* ---------- the great cat ----------
   Facing right, its feet at 0,0, up is -y. A pose: b body and ch chest (ellipses x,y,rx,ry,rot), h head (x,y,r), far/near legs (polylines, width last), tl the tail
   (a bezier, width last). Sit: tall, its tail curling up behind; land: crouched low, tail lashing; leap: stretched out, ears flat; fight: reared, the near paw up
   (swipe 1: slashed down and forward). */
function abC_catPose(pose,time,sw){const w=Math.sin(time*2.3),q=Math.sin(time*6.5);
  if(pose==='leap')return{b:[-1,-22,20,7.5,-.06],ch:[13,-25,9,7.4,-.25],h:[26,-30,8],ears:'flat',
    far:[[13,-22,23,-16,31,-11,4],[-11,-19,-21,-12,-30,-7,4]],near:[[17,-21,27,-18,36,-15,4.6],[-14,-21,-25,-17,-35,-13,4.6]],
    tl:[-19,-24,-29,-27,-39,-25,-48,-30+q*2,4.4]};
  if(pose==='land')return{b:[-4,-11,19,8.5,-.04],ch:[11,-12,9,8,.12],h:[22,-17.5,8.2],
    far:[[12,-8,15,-.6,4.2],[-18,-9,-20,-.6,4.2]],near:[[16,-8,19,-3,23,-.6,4.6],[-13,-11,-7,-3.5,-12,-.6,4.6]],
    tl:[-22,-13,-31,-16,-33,-29+q*2,-39+q*3,-31,4.6]};
  if(pose==='fight'){const s=clamp(sw,0,1),e=s*s*(3-2*s);return{b:[-8,-12,12,11,0],ch:[2,-24,8,12,.38],h:[8,-38,8.4],ears:'back',angry:1,
    far:[[4,-16,8,-7,11,-.6,4.2],[-13,-6,-13,-.6,4.2]],near:[[-3,-7,1,-.6,4.6],[5,-28,lerp(13,18,e),lerp(-38,-29,e),lerp(19,27,e),lerp(-46,-22,e),4.6]],raised:1,
    tl:[-17,-10,-29,-18,-23,-40+w*2,-31+w*3,-46,5.2]}}
  return{b:[-5,-11,13,11,0],ch:[4,-21,7.5,11,.25],h:[8,-33,8.2],
    far:[[2,-14,2.5,-.6,4.2]],near:[[7,-14,8,-.6,4.6],[-4,-4,0,-.6,4.6]],
    tl:[-15,-9,-27,-14,-25+w,-33,-17+w*2,-37,4.4]}}
/* o.small leaves out the whiskers and the sparkles; o.collar 0..3 (II a bell, III gold); o.eye 0..1 how bright its eyes are */
function abC_cat(c,pose,swipe,time,D,o){o=o||{};const P=abC_catPose(pose,time,swipe),hx=P.h[0],hy=P.h[1],hr=P.h[2],fur=D?'#27352f':'#1e1828',far=D?'#18221d':'#110d16',gl=D?'120,255,150':'170,110,255',ey=o.eye||0;
  glow(c,(P.b[0]+hx)/2,(P.b[1]+hy)/2-2,o.small?30:46,gl,(o.small?.16:.24)+ey*.16);
  c.lineCap='round';c.lineJoin='round';
  const paws=L=>{for(const p of L){const n=p.length-1,x=p[n-2],y=p[n-1],r=p[n]*.78;c.moveTo(x+r+1,y);c.ellipse(x+1,y,r,p[n]*.52,0,0,TAU)}};
  /* the far legs, darker, behind */
  c.beginPath();for(const L of P.far)abC_pl(c,L);c.strokeStyle=OUT;c.lineWidth=4.2+3.4;c.stroke();c.beginPath();paws(P.far);c.lineWidth=3.4;c.stroke();
  c.beginPath();for(const L of P.far)abC_pl(c,L);c.strokeStyle=abC_R(far);c.lineWidth=4.2;c.stroke();c.beginPath();paws(P.far);c.fillStyle=abC_R(far);c.fill();
  /* the silhouette: tail, near legs, body, chest, head, muzzle, ears; the outline under all of it, then the fur */
  const T=P.tl,ear=(s)=>{const fl=P.ears==='flat',bk=P.ears==='back';if(s){c.moveTo(hx+1.2,hy-hr*.72);c.lineTo(fl?hx-2.4:bk?hx+1.6:hx+hr*.55,hy-hr*(fl?1.28:bk?1.48:1.56));c.lineTo(hx+hr*.86,hy-hr*.42);c.closePath()}
      else{c.moveTo(hx-4.6,hy-hr*.62);c.lineTo(fl?hx-7:bk?hx-6.2:hx-4.6,hy-hr*(fl?1.12:bk?1.32:1.5));c.lineTo(hx+.4,hy-hr*.94);c.closePath()}};
  const body=()=>{c.beginPath();for(const e of[P.b,P.ch]){c.moveTo(e[0]+e[2]*Math.cos(e[4]),e[1]+e[2]*Math.sin(e[4]));c.ellipse(e[0],e[1],e[2],e[3],e[4],0,TAU)}
    c.moveTo(hx+hr*1.04,hy);c.ellipse(hx,hy,hr*1.04,hr*.94,0,0,TAU);c.moveTo(hx+hr*.62+hr*.5,hy+hr*.28);c.ellipse(hx+hr*.62,hy+hr*.28,hr*.5,hr*.38,0,0,TAU);ear(1);ear(0);paws(P.near)};
  const tail=()=>{c.beginPath();c.moveTo(T[0],T[1]);c.bezierCurveTo(T[2],T[3],T[4],T[5],T[6],T[7])},legs=()=>{c.beginPath();for(const L of P.near)abC_pl(c,L)};
  c.strokeStyle=OUT;tail();c.lineWidth=T[8]+3.6;c.stroke();legs();c.lineWidth=4.6+3.6;c.stroke();body();c.lineWidth=3.6;c.stroke();
  c.strokeStyle=abC_R(fur);tail();c.lineWidth=T[8];c.stroke();legs();c.lineWidth=4.6;c.stroke();body();c.fillStyle=abC_R(fur);c.fill();
  /* a violet sheen along its back and over its head; the inside of the ears */
  c.beginPath();c.ellipse(P.b[0],P.b[1],P.b[2]-2.4,P.b[3]-2.4,P.b[4],Math.PI*1.14,Math.PI*1.68);c.moveTo(hx+(hr-2.2)*Math.cos(Math.PI*1.12),hy+(hr-2.2)*Math.sin(Math.PI*1.12));c.ellipse(hx,hy,hr-2.2,hr-2.2,0,Math.PI*1.12,Math.PI*1.45);
  if(!D){c.moveTo(T[2],T[3]);c.bezierCurveTo(T[4]*.6+T[2]*.4,T[5]*.6+T[3]*.4,T[4],T[5],T[6],T[7])}
  c.strokeStyle=abC_R(D?'rgba(150,230,170,.45)':'#5e4b86');c.lineWidth=1.6;c.stroke();
  if(!D){c.beginPath();c.moveTo(hx+2.4,hy-hr*.8);c.lineTo(P.ears==='flat'?hx-1.4:P.ears==='back'?hx+2:hx+hr*.52,hy-hr*(P.ears==='flat'?1.12:P.ears==='back'?1.3:1.36));c.lineTo(hx+hr*.7,hy-hr*.55);c.closePath();c.fillStyle='#6e3f7a';c.fill()}
  if(D){/* the dead world: a ghost of a cat, its bones showing: a skull, the spine, the ribs, bones in the legs and tail */
    c.save();c.translate(P.b[0],P.b[1]);c.rotate(P.b[4]);c.beginPath();for(let k=0;k<4;k++){const x=-P.b[2]*.45+k*P.b[2]*.3;c.moveTo(x,-P.b[3]*.72);c.quadraticCurveTo(x+3.2,0,x-.6,P.b[3]*.68)}c.restore();
    for(const L of P.near)abC_pl(c,L);c.moveTo(T[0],T[1]);c.bezierCurveTo(T[2],T[3],T[4],T[5],T[6],T[7]);c.strokeStyle=abC_R(BONE2);c.lineWidth=1.5;c.stroke();
    c.beginPath();c.ellipse(P.b[0],P.b[1],P.b[2]-1.6,P.b[3]-1.6,P.b[4],Math.PI*1.12,Math.PI*1.86);c.strokeStyle=abC_R(BONE);c.lineWidth=2;c.setLineDash([2.2,1.6]);c.stroke();c.setLineDash([]);
    c.beginPath();c.ellipse(hx+.6,hy+.2,hr*.86,hr*.74,0,0,TAU);c.moveTo(hx+hr*1.1,hy+hr*.32);c.ellipse(hx+hr*.66,hy+hr*.32,hr*.44,hr*.32,0,0,TAU);fs(c,BONE,OUT,1);
    c.fillStyle='#0d1410';c.beginPath();c.ellipse(hx+hr*.42,hy-hr*.12,2.8,P.angry?2:2.6,-.2,0,TAU);c.moveTo(hx-hr*.18+2.2,hy-hr*.18);c.ellipse(hx-hr*.2,hy-hr*.18,2.2,P.angry?1.7:2.1,0,0,TAU);c.moveTo(hx+hr*1.02,hy+hr*.15);c.lineTo(hx+hr*.86,hy+hr*.42);c.lineTo(hx+hr*1.12,hy+hr*.4);c.closePath();c.fill();
    c.strokeStyle=OUT;c.lineWidth=.8;c.beginPath();for(let k=0;k<3;k++){const x=hx+hr*.42+k*1.8;c.moveTo(x,hy+hr*.55);c.lineTo(x,hy+hr*.72)}c.stroke()}
  /* the eyes: yellow, slit (green in the dead world), glowing */
  const ex=hx+hr*.42,ey0=hy-hr*.12,fx_=hx-hr*.2,fy=hy-hr*.18,eh=P.angry?1.25:1.85;
  glow(c,ex,ey0,2.8+ey*.8,D?'140,255,120':'255,224,102',.25+ey*.2);
  c.beginPath();c.ellipse(ex,ey0,2.5,eh*1.08,-.2,0,TAU);c.moveTo(fx_+1.9,fy);c.ellipse(fx_,fy,1.9,eh*.9,0,0,TAU);c.fillStyle=abC_R(D?'#9dff7a':'#ffe066');c.fill();if(!D){c.strokeStyle=OUT;c.lineWidth=.7;c.stroke()}
  c.fillStyle='#120c16';c.beginPath();c.ellipse(ex+.3,ey0,.55,eh*.85,0,0,TAU);c.moveTo(fx_+.8,fy);c.ellipse(fx_+.3,fy,.5,eh*.7,0,0,TAU);c.fill();
  if(!D){c.fillStyle='#c86a9a';c.beginPath();c.moveTo(hx+hr*1.08,hy+hr*.12);c.lineTo(hx+hr*.88,hy+hr*.1);c.lineTo(hx+hr*1.02,hy+hr*.32);c.closePath();c.fill()}
  if(P.angry){/* hissing: an open mouth, two fangs */c.beginPath();c.moveTo(hx+hr*.45,hy+hr*.52);c.lineTo(hx+hr*1.08,hy+hr*.48);c.lineTo(hx+hr*.72,hy+hr*.98);c.closePath();fs(c,'#7a1830',OUT,.9);
    c.beginPath();c.moveTo(hx+hr*.62,hy+hr*.5);c.lineTo(hx+hr*.7,hy+hr*.72);c.lineTo(hx+hr*.78,hy+hr*.5);c.moveTo(hx+hr*.88,hy+hr*.49);c.lineTo(hx+hr*.95,hy+hr*.68);c.lineTo(hx+hr*1.02,hy+hr*.48);c.fillStyle='#fff';c.fill()}
  if(!o.small&&!D){c.beginPath();for(let k=0;k<3;k++){const y=hy+hr*(.22+k*.13);c.moveTo(hx+hr*1.02,y);c.lineTo(hx+hr*1.02+7,y-2.2+k*2.2)}c.strokeStyle='rgba(235,225,255,.75)';c.lineWidth=.8;c.stroke()}
  /* the collar, and (II) its bell, (III) all gold */
  if(o.collar){const ax=hx-P.ch[0],ay=hy-P.ch[1],L=Math.hypot(ax,ay)||1,ux=ax/L,uy=ay/L,nx=P.ch[0]+ax*.6,ny=P.ch[1]+ay*.6,px=-uy*6,py=ux*6,g=o.collar>=3,col=g?abC_gold(D):D?'#5a1e1c':'#b02a6a';
    if(g)glow(c,nx,ny,12,'255,224,138',.4);c.beginPath();c.moveTo(nx+px,ny+py);c.quadraticCurveTo(nx+ux*1.5,ny+uy*1.5,nx-px,ny-py);c.strokeStyle=OUT;c.lineWidth=4.4;c.stroke();c.strokeStyle=abC_R(col);c.lineWidth=2.6;c.stroke();
    if(o.collar>=2){const bx=nx+px*.15-ux*2.4,by=ny+py*.15-uy*2.4+1;ell(c,bx+1.2,by+2,2.6,2.6);fs(c,D?BONE:'#ffd24d',OUT,1);c.fillStyle='rgba(255,255,255,.8)';ell(c,bx+.4,by+1.2,.8,.8);c.fill()}}
  /* claws out: the raised paw's claws, and the three white streaks of a swipe */
  const pp=P.raised?P.near[1]:P.near[0],n=pp.length-1,px_=pp[n-2]+1,py_=pp[n-1];
  if(P.raised){c.beginPath();for(let k=-1;k<=1;k++){c.moveTo(px_+3,py_+k*1.8);c.quadraticCurveTo(px_+6,py_+k*2.2,px_+5.6,py_+k*2.4+2)}c.strokeStyle='#fff';c.lineWidth=1;c.stroke()}
  if(swipe>.05){c.save();c.globalAlpha*=Math.min(1,swipe*1.4);c.beginPath();for(let k=0;k<3;k++){const x=px_+2+k*3.4,y=py_-10+k*1.6;c.moveTo(x,y);c.quadraticCurveTo(x+10,y+9,x+5,y+21)}
    c.strokeStyle='rgba(43,33,48,.55)';c.lineWidth=3.6;c.stroke();c.strokeStyle='#ffffff';c.lineWidth=1.8;c.stroke();c.restore()}
  /* a few sparkles about it */
  if(!o.small){c.beginPath();for(let i=0;i<3;i++){const a=Math.max(0,Math.sin(time*2.6+i*2.1));if(a<.05)continue;const g=time*.5+i*2.2,x=(P.b[0]+hx)/2+Math.cos(g)*30,y=(P.b[1]+hy)/2-4+Math.sin(g*1.3)*16;abC_st4(c,x,y,1+a*2.6,.6)}
    c.fillStyle=D?'rgba(200,255,212,.9)':'rgba(236,220,255,.95)';c.fill()}}

/* ---------- the pieces on the towers ---------- */
Object.assign(ABIL_ART,{
  /* Winter Star, left: a little snow cloud caught on the left spire, snow falling from it; frost glints close in as it charges; it swells and flings flakes when used */
  bliz(c,t,rank,top,time,D,act,charge){const x=-28,y=-107+Math.sin(time*1.3)*1.2;
    abC_snowfall(c,x,y+7,4,.8,time,D);
    c.save();c.translate(x,y);abC_snowPuff(c,D,rank,time,charge,act);
    if(charge>.15&&act<.2){c.beginPath();for(let i=0;i<3;i++){const a=time*1.6+i*TAU/3,r=19-charge*5;abC_st4(c,Math.cos(a)*r,Math.sin(a)*r*.6,1.4+charge*1.6,.5)}c.fillStyle=`rgba(255,255,255,${charge})`;c.fill()}
    if(act>.02){const u=1-act;c.beginPath();for(let i=0;i<7;i++){const a=i*TAU/7+.4,r=12+u*20;abC_st4(c,Math.cos(a)*r,Math.sin(a)*r*.7+u*6,2.6*act+.6,.7)}fs(c,'#ffffff',OUT,.8)}
    c.restore()},
  /* Winter Star, over the star: a ring of ice turning slowly, S.n icicles hanging from it (none: only a faint ring); II frost stars on the ring, III gold;
     when they fly, the ring flashes and they streak down */
  store(c,t,rank,top,time,D,act,charge,S){const n=Math.min(rank>=3?3:2,Math.max(0,(S&&S.n)|0)),cy=-99.5+Math.sin(time*2.2)*2,rx=16.5,ry=4.6,a0=time*.6,
      ring=rank>=3?abC_gold(D):D?'#6b5560':'#6cc0f2',ice=D?'#c4313a':'#3d9ae6',ice2=D?'#7d1a22':'#2a6fb8',sl=[];
    for(let i=0;i<n;i++){const a=a0+i*TAU/3;sl.push([Math.cos(a)*rx,cy+Math.sin(a)*ry,Math.sin(a),i])}
    if(rank>=3)glow(c,0,cy,24,D?'255,190,110':'255,224,138',.26);
    if(act>.02)glow(c,0,cy+4,24,D?'255,120,110':'210,240,255',.45*act);
    const arc=(a,b)=>{c.beginPath();c.ellipse(0,cy,rx,ry,0,a,b);if(n||rank>=2||act>.02){c.lineCap='round';c.strokeStyle=OUT;c.lineWidth=3.4;c.stroke();c.strokeStyle=abC_R(ring);c.lineWidth=1.7;c.stroke()}
      else{c.strokeStyle=D?'rgba(220,180,185,.6)':'rgba(240,250,255,.8)';c.lineWidth=1.3;c.setLineDash([3,3]);c.stroke();c.setLineDash([])}};
    const ic=front=>{const L=sl.filter(s=>(s[2]>=0)===front);if(!L.length)return;if(front)for(const s of L)glow(c,s[0],s[1]+7,11,D?'255,90,90':'120,200,255',.45);c.beginPath();for(const s of L)abC_icicle(c,s[0],s[1]-.5,front?18:15,front?3.8:3.2);fs(c,front?ice:ice2,OUT,1.3);
      c.beginPath();for(const s of L){c.moveTo(s[0]-2,s[1]+1.2);c.lineTo(s[0]-.6,s[1]+(front?11:9))}c.strokeStyle=D?'rgba(255,190,190,.75)':'rgba(255,255,255,.95)';c.lineWidth=1;c.stroke();
      if(front){c.beginPath();for(const s of L){const g=Math.sin(time*2.3+s[3]*2.1);if(g>.55)abC_st4(c,s[0]-1,s[1]+3,1.6+(g-.55)*7,.55)}c.fillStyle='#fff';c.fill()}};
    arc(Math.PI,TAU);ic(false);arc(0,Math.PI);ic(true);
    if(rank>=2){c.beginPath();for(let i=0;i<3;i++){const a=a0+Math.PI/3+i*TAU/3;abC_st4(c,Math.cos(a)*rx,cy+Math.sin(a)*ry,2.7,.8)}fs(c,rank>=3?abC_gold(D):D?BONE:'#ffffff',OUT,.9)}
    if(act>.02){c.beginPath();for(let i=0;i<3;i++){const a=a0+i*TAU/3,x=Math.cos(a)*rx,y=cy+Math.sin(a)*ry,u=1-act;c.moveTo(x,y+4+u*14);c.lineTo(x,y+12+u*26)}c.lineCap='round';
      c.strokeStyle=`rgba(${D?'255,170,170':'225,248,255'},${act})`;c.lineWidth=2.4;c.stroke()}},

  /* Moonlance, left: a silver crescent frame on the plinth holding three little moons; they light one by one as it charges and flare when the three lances fall */
  fullmoon(c,t,rank,top,time,D,act,charge){const F=abC_fm(),g=rank>=3,fr=g?abC_gold(D):D?BONE:'#cfd6ea';
    if(g)glow(c,-38,-50,30,D?'255,200,120':'255,224,138',.22);
    c.beginPath();c.moveTo(F.A[0],F.A[1]);c.quadraticCurveTo(F.Q[0],F.Q[1],F.B[0],F.B[1]);c.lineCap='round';c.strokeStyle=OUT;c.lineWidth=5;c.stroke();c.strokeStyle=abC_R(fr);c.lineWidth=2.8;c.stroke();
    c.beginPath();c.moveTo(F.A[0]-1.2,F.A[1]-6);c.quadraticCurveTo(F.Q[0]-1.3,F.Q[1],F.B[0]-1.2,F.B[1]+4);c.strokeStyle=D?'rgba(120,100,80,.6)':'rgba(255,255,255,.85)';c.lineWidth=.9;c.stroke();
    ell(c,F.A[0],F.A[1],4.6,1.9);fs(c,fr,OUT,1.1);
    if(rank>=2){c.beginPath();abC_st4(c,F.B[0],F.B[1]-3,5.4,1.5);fs(c,g?abC_gold(D):D?BONE:'#ffffff',OUT,1)}else{ell(c,F.B[0],F.B[1],2.3,2.3);fs(c,fr,OUT,1)}
    const M=[.33,.6,.86].map(u=>abC_qp(F.A,F.Q,F.B,u)),pul=charge>=1?.15*Math.sin(time*4):0;
    abC_moons(c,D,M,5.6,[0,1,2].map(i=>clamp(charge*3-i,0,1)*(1+pul)),act,time)},
  /* Moonlance, right: a starburst mirror on a silver stand; a glint sweeps its glass now and then; when a lance's kill bursts, its rays swell and it flashes */
  burst(c,t,rank,top,time,D,act){const mx=35,my=-50,g=rank>=3;
    abC_rod(c,[31,-3,34,-40],D?BONE2:'#c9d0e6',2.6);ell(c,31,-3,4.6,1.8);fs(c,D?'#3a3640':'#c9d0e6',OUT,1.1);
    glow(c,mx,my,16+act*22,D?'170,255,190':'200,225,255',(g?.3:.18)+act*.7);if(g)glow(c,mx,my,20,'255,224,138',.25);
    abC_mirror(c,D,rank,mx,my,1+act*.45,time,act)},

  /* Storm spire, left: a little thundercloud on a copper chain, tied to the balcony's post; it grows as it charges, lightning flickers in it when ready,
     and it flashes when the storm is sent; II a copper spike on the post, III gilded */
  thunder(c,t,rank,top,time,D,act,charge){const ax=-25,ay=-88,g=rank>=3,cu=D?'#7a4a32':'#c8743a',s=(.72+.3*charge)*(1+act*.3),cx=-46+Math.sin(time*1.1)*2,cy=-127+Math.cos(time*1.4)*1.6;
    c.beginPath();c.moveTo(ax,ay);c.quadraticCurveTo((ax+cx)/2+5,(ay+cy)/2+6,cx+3,cy+5*s);c.lineCap='round';c.strokeStyle=OUT;c.lineWidth=3;c.stroke();c.strokeStyle=abC_R(cu);c.lineWidth=1.4;c.setLineDash([2.2,1.6]);c.stroke();c.setLineDash([]);
    if(g)glow(c,ax,ay-6,13,'255,224,138',.45);
    if(rank>=2){abC_rod(c,[ax,ay,ax,ay-9],g?abC_gold(D):cu,1.8);ell(c,ax,ay-10.4,2.1,2.1);fs(c,g?abC_gold(D):D?'#a0603a':'#f0a868',OUT,1)}
    ell(c,ax,ay,2.7,2.3);fs(c,g?abC_gold(D):cu,OUT,1.1);
    const fl=Math.sin(time*23+1.3)*Math.sin(time*7.7),lit=act>.05?act:(charge>.35&&fl>.78-charge*.4)?charge:0;
    c.save();c.translate(cx,cy);c.scale(s,s);abC_tcloud(c,D,lit,1,time);c.restore();
    if(act>.02)glow(c,cx,cy,26*act+8,D?'255,110,90':'225,210,255',.55*act)},
  /* Storm spire, right: copper rods wound with wire on a bracket (one more for each rank: her hex leaps 1/2/3 more), sparks jumping from ball to ball now and
     then, more often as her hex grows, all at once when it leaps; III gold balls */
  chain(c,t,rank,top,time,D,act){const n=Math.min(3,rank+1),y0=-46,xs=[],g=rank>=3,cu=D?'#8a5236':'#d8894a',yb=y0-20;for(let i=0;i<n;i++)xs.push(n>2?21+i*9.5:25+i*12);
    abC_rod(c,[18.5,-33,30,y0+1],D?'#2a2228':'#4d566b',2.2);
    rr(c,16.5,y0-1.4,27,3.8,1.3);fs(c,D?'#3a2a1c':'#5b3a22',OUT,1.2);
    /* the coils, the rods above them, the balls */
    c.beginPath();for(const x of xs){c.moveTo(x,y0-12);c.lineTo(x,yb)}c.lineCap='round';c.strokeStyle=OUT;c.lineWidth=3.6;c.stroke();c.strokeStyle=abC_R(D?BONE2:'#b8bfcc');c.lineWidth=1.6;c.stroke();
    c.beginPath();for(const x of xs)c.rect(x-2.8,y0-13.5,5.6,12.2);fs(c,cu,OUT,1.2);
    c.beginPath();for(const x of xs)for(let k=0;k<4;k++){const y=y0-3.4-k*2.8;c.moveTo(x-2.6,y+.8);c.lineTo(x+2.6,y-.8)}c.strokeStyle=D?BONE:'#7a3e16';c.lineWidth=1.1;c.stroke();
    if(g)glow(c,30,yb,18,'255,224,138',.32);
    c.beginPath();for(const x of xs){c.moveTo(x+3.1,yb);c.arc(x,yb,3.1,0,TAU)}fs(c,g?abC_gold(D):D?'#c9b28a':'#f2b878',OUT,1.1);
    c.fillStyle='rgba(255,255,255,.8)';c.beginPath();for(const x of xs){c.moveTo(x-.2,yb-1.1);c.arc(x-1,yb-1.1,.9,0,TAU)}c.fill();
    /* sparks arch from ball to ball: now and then, more often as her hex grows, all at once (and brighter) when it leaps */
    const hx=t&&t.q&&t.q.charge?clamp(t.q.charge/8,0,1):0,col=D?'255,90,70':'205,175,255';const on=[];for(let i=0;i+1<n;i++){const f=Math.sin(time*29+i*2.7)*Math.sin(time*11.3+i*1.9);if(act>=.05||f>=.5-hx*.8)on.push(i)}
    if(on.length){glow(c,lerp(xs[0],xs[n-1],.5),yb-5,12+act*12,col,.4+act*.45);c.beginPath();for(const i of on){const x0=xs[i]+1.5,x1=xs[i+1]-1.5,y=yb-2.2,j=Math.sin(time*61+i*3),h=4+act*3;
      c.moveTo(x0,y);c.lineTo(lerp(x0,x1,.3)+j,y-h-1.5*j);c.lineTo(lerp(x0,x1,.6)-j,y-h+1.5*j);c.lineTo(x1,y)}
      c.lineCap='round';c.lineJoin='round';c.strokeStyle=`rgba(${col},.65)`;c.lineWidth=3.2;c.stroke();c.strokeStyle=D?'#ffe0d6':'#ffffff';c.lineWidth=1.2;c.stroke()}},

  /* Broom witch, left: a big cauldron of toad-green brew on a fire at the tower's foot, a toad (a rat in the dead world) peeking out; it bubbles faster as
     it charges, and when she tips hers the brew splashes up and the toad hops; II an iron band and a ladle, III a gold rim */
  toads(c,t,rank,top,time,D,act,charge){c.save();c.translate(-37,3);
    if(rank>=2){abC_rod(c,[4,-15,12,-27],D?BONE2:'#7a4a22',1.9);ell(c,12.4,-27.6,1.8,1.8);fs(c,D?BONE2:'#7a4a22',OUT,1)}
    if(rank>=3)glow(c,0,-12,22,'255,224,138',.3);
    abC_pot(c,D,rank,time,charge,act,true,0);c.restore()},
  /* Broom witch, right: her cat sat on the nest's rim, over the tower's own little cat and bigger than it, glowing violet, its eyes brighter as it charges;
     gone while the great cat is out on the road (a puff of violet smoke as it goes; the little cat of the picture stays); I a collar, II a bell, III gold */
  cat(c,t,rank,top,time,D,act,charge){if(!abC_catOut(t)){c.save();c.translate(24,-91);c.scale(.54,.54);abC_cat(c,'sit',0,time,D,{small:1,collar:rank,eye:charge});c.restore()}
    if(act>.02)abC_puff(c,24,-101,act,D)},
  /* on her broom: a little cauldron on a chain under the stick; it sways, and tips over when she uses it */
  toadsBroom(c,x,y,face,rank,time,D,act,charge){c.save();abC_broomAt(c,x,y,face,time);c.translate(-11,5);c.rotate(Math.sin(time*3.2)*.12);
    abC_rod(c,[0,0,0,4],D?'#7a4a32':'#4d566b',1.2,1.8);c.translate(0,4);c.scale(.55,.55);c.translate(0,22);
    c.beginPath();c.moveTo(-13,-14);c.quadraticCurveTo(0,-30,13,-14);c.strokeStyle=OUT;c.lineWidth=3.6;c.stroke();c.strokeStyle=abC_R(D?'#7a4a32':'#6d7486');c.lineWidth=1.8;c.stroke();
    const tp=act>.02?2.1*Math.min(1,act*1.6):0;abC_pot(c,D,rank,time,charge,0,false,tp);
    if(tp>0){const th=tp,mx=13.5-13.5*Math.cos(th),my=-14-13.5*Math.sin(th),u=1-act;c.beginPath();for(let i=0;i<4;i++){const xx=mx+4+i*2.6,yy=my+6+u*40+i*7,r=2.4;c.moveTo(xx+r,yy);c.arc(xx,yy,r,0,TAU)}fs(c,D?'#9ac46a':'#74e26a',OUT,.9)}
    c.restore()},
  /* on her broom: the cat riding the tail behind her (in place of the little one); gone while the great cat is out */
  catBroom(c,x,y,face,rank,time,D,act,charge){c.save();const tw=abC_broomAt(c,x,y,face,time);
    if(!abC_catOut(tw)){c.save();c.translate(-18.5,3.2);c.scale(.4,.4);abC_cat(c,'sit',0,time,D,{small:1,collar:rank,eye:charge});c.restore()}
    if(act>.02)abC_puff(c,-18,-5,act,D);c.restore()},

  /* ---------- on the field ---------- */
  bigCat(c,face,pose,swipe,time,D){c.save();c.scale(face<0?-1:1,1);abC_cat(c,pose||'sit',swipe||0,time,D,{collar:2,eye:pose==='fight'?1:.5});c.restore()},
  /* the thunderhead: a dark heavy cloud, light flickering inside it */
  stormCloud(c,x,y,a,time,D,seed){seed=seed||0;c.save();c.globalAlpha*=a;c.translate(x,y);
    const P=[[-30,4,18,12],[-12,-6,20,15],[8,-8,21,16],[27,2,18,12],[0,8,34,10],[-20,8,16,9],[22,9,15,8]].map((b,i)=>[b[0]+Math.sin(time*.8+i*1.7+seed)*1.6,b[1]+Math.cos(time*.9+i*2.3+seed)*1.2,b[2],b[3]]);
    const f=Math.sin(time*19+seed)*Math.sin(time*7.3+seed*1.7),fx_=Math.sin(seed*3.1+Math.floor(time*3))*22;
    glow(c,0,0,60,D?'255,60,50':'150,130,220',.18);
    if(D)glow(c,0,6,50,'255,60,40',.25);abC_blob(c,P,D?'#4e3442':'#3d3650',D?'rgba(10,5,8,.95)':'rgba(20,14,28,.9)',1.6);
    c.fillStyle=D?'rgba(16,8,12,.5)':'rgba(24,20,36,.45)';c.beginPath();c.ellipse(0,11,30,5,0,0,TAU);c.fill();
    c.fillStyle=D?'rgba(190,90,90,.45)':'rgba(110,100,150,.6)';c.beginPath();for(const b of[P[1],P[2]]){c.moveTo(b[0]+b[2]*.62,b[1]-b[3]*.35);c.ellipse(b[0],b[1]-b[3]*.35,b[2]*.62,b[3]*.45,0,0,TAU)}c.fill();
    if(f>.4){glow(c,fx_,2,40,D?'255,90,70':'215,195,255',.75);c.beginPath();c.moveTo(fx_-4,-6);c.lineTo(fx_+2,0);c.lineTo(fx_-2,3);c.lineTo(fx_+5,10);c.lineCap='round';c.lineJoin='round';
      c.strokeStyle=D?'rgba(255,200,180,.9)':'rgba(245,240,255,.95)';c.lineWidth=1.6;c.stroke()}
    else glow(c,fx_*.5,2,26,D?'255,90,70':'200,180,255',.14);
    c.restore()},
  /* the blizzard's cloud: pale and wide, snow slanting down from it to the ground 90 below */
  snowCloud(c,x,y,a,time,D,seed){seed=seed||0;c.save();c.globalAlpha*=a;c.translate(x,y);
    c.fillStyle=D?'rgba(200,205,220,.08)':'rgba(225,240,255,.14)';c.beginPath();c.moveTo(-40,8);c.lineTo(40,8);c.lineTo(26,92);c.lineTo(-44,92);c.closePath();c.fill();
    const P=[[-34,4,19,12],[-14,-6,22,15],[8,-8,22,16],[30,2,19,12],[0,8,38,10]].map((b,i)=>[b[0]+Math.sin(time*.7+i*1.9+seed)*1.4,b[1]+Math.cos(time*.8+i*2.1+seed)*1,b[2],b[3]]);
    const streak=(lo)=>{c.beginPath();for(let i=0;i<16;i++){const u=(time*1.2+i*.153+seed*.31)%1;if((u>=.55)!==lo)continue;const x0=((i*37+Math.floor(seed*13))%84)-40+14-u*34,y0=12+u*72;c.moveTo(x0,y0);c.lineTo(x0-5,y0+7)}};
    c.lineCap='round';streak(true);c.strokeStyle=D?'rgba(40,35,50,.3)':'rgba(110,150,200,.3)';c.lineWidth=3.2;c.stroke();c.strokeStyle=D?'rgba(220,225,235,.5)':'rgba(255,255,255,.6)';c.lineWidth=1.7;c.stroke();
    streak(false);c.strokeStyle=D?'rgba(40,35,50,.4)':'rgba(110,150,200,.4)';c.lineWidth=3.2;c.stroke();c.strokeStyle=D?'rgba(225,230,240,.9)':'#ffffff';c.lineWidth=1.7;c.stroke();
    c.beginPath();for(let i=0;i<9;i++){const u=(time*.7+i*.27+seed*.13)%1,x0=((i*53+Math.floor(seed*7))%80)-38+Math.sin(time*2+i)*4-u*20,y0=14+u*74;c.moveTo(x0+1.6,y0);c.arc(x0,y0,1.6,0,TAU)}
    c.fillStyle=D?'rgba(225,230,240,.85)':'#ffffff';c.fill();c.strokeStyle=D?'rgba(40,35,50,.35)':'rgba(110,150,200,.45)';c.lineWidth=.8;c.stroke();
    glow(c,0,0,56,D?'200,210,230':'220,240,255',.25);
    abC_blob(c,P,D?'#8a8794':'#f3f7fb',D?'rgba(30,25,35,.85)':'rgba(100,125,160,.85)',1.5);
    c.fillStyle=D?'rgba(60,55,70,.55)':'rgba(170,195,225,.6)';c.beginPath();c.ellipse(0,11,32,4.6,0,0,TAU);c.fill();
    c.fillStyle=D?'rgba(255,255,255,.25)':'rgba(255,255,255,.95)';c.beginPath();for(const b of[P[1],P[2]]){c.moveTo(b[0]-b[2]*.15+b[2]*.45,b[1]-b[3]*.45);c.ellipse(b[0]-b[2]*.15,b[1]-b[3]*.45,b[2]*.45,b[3]*.28,0,0,TAU)}c.fill();
    c.restore()}
});

/* ---------- the tiles ---------- */
Object.assign(ABIL_ICON,{
  bliz(c,D){c.save();c.translate(0,-6);c.scale(1.35,1.35);abC_snowfall(c,1,8,4,0,.3,D);abC_snowPuff(c,D,2,0,.6,0);c.restore()},
  store(c,D){const cy=-11,rx=15,ry=4.6;c.beginPath();c.ellipse(0,cy,rx,ry,0,Math.PI,TAU);c.strokeStyle=OUT;c.lineWidth=4;c.stroke();c.strokeStyle=abC_R(D?'#6b5560':'#d6f1ff');c.lineWidth=2.2;c.stroke();
    const S=[[-9.5,cy+3.6,17],[0,cy+ry,22],[9.5,cy+3.6,17]];c.beginPath();c.ellipse(0,cy,rx,ry,0,0,Math.PI);c.strokeStyle=OUT;c.lineWidth=4;c.stroke();c.strokeStyle=abC_R(D?'#6b5560':'#d6f1ff');c.lineWidth=2.2;c.stroke();
    c.beginPath();for(const s of S)abC_icicle(c,s[0],s[1],s[2],3.6);fs(c,D?'#c4313a':'#a6e2ff',OUT,1.5);
    c.beginPath();for(const s of S){c.moveTo(s[0]-1.9,s[1]+1.4);c.lineTo(s[0]-.5,s[1]+s[2]*.6)}c.strokeStyle=D?'rgba(255,190,190,.8)':'#fff';c.lineWidth=1.3;c.stroke();
    c.beginPath();abC_st4(c,-1,cy+ry+6,4.2,1);abC_st4(c,11,cy-6,2.6,.7);c.fillStyle='#fff';c.fill()},
  fullmoon(c,D){const A=[-4,18],Q=[-24,0],B=[-4,-18],M=[.2,.5,.8].map(u=>abC_qp(A,Q,B,u));
    c.beginPath();c.moveTo(A[0],A[1]);c.quadraticCurveTo(Q[0],Q[1],B[0],B[1]);c.lineCap='round';c.strokeStyle=OUT;c.lineWidth=5;c.stroke();c.strokeStyle=abC_R(D?BONE:'#cfd6ea');c.lineWidth=2.8;c.stroke();
    abC_moons(c,D,M,5.4,[1,1,1],0,0);
    const gl=D?'170,255,190':'190,220,255';for(const x of[5,11,17])glow(c,x,6,7,gl,.6);
    c.beginPath();for(const x of[5,11,17]){c.moveTo(x,-17+(x-5)*.4);c.lineTo(x+1.6,12);c.lineTo(x,17);c.lineTo(x-1.6,12);c.closePath()}c.fillStyle=D?'#dcffe4':'#ffffff';c.fill();c.strokeStyle=abC_R(D?'#3c6a4a':'#6a7ab8');c.lineWidth=1;c.stroke()},
  burst(c,D){glow(c,0,0,22,D?'170,255,190':'200,225,255',.6);c.save();c.scale(1.35,1.35);abC_mirror(c,D,2,0,0,1.05,.9,0);c.restore();
    c.beginPath();abC_st4(c,-4,-4,7,1.3);c.fillStyle='rgba(255,255,255,.9)';c.fill()},
  thunder(c,D){c.beginPath();c.moveTo(-13,17);c.quadraticCurveTo(-14,8,-6,4);c.strokeStyle=OUT;c.lineWidth=3;c.stroke();c.strokeStyle=abC_R(D?'#7a4a32':'#c8743a');c.lineWidth=1.4;c.setLineDash([2.2,1.6]);c.stroke();c.setLineDash([]);
    ell(c,-13,17,2.8,2.4);fs(c,D?'#7a4a32':'#c8743a',OUT,1.1);
    glow(c,3,8,14,D?'255,90,70':'210,190,255',.6);c.beginPath();c.moveTo(3,-1);c.lineTo(-2,8);c.lineTo(3,8);c.lineTo(-1,18);c.lineTo(9,5);c.lineTo(4,5);c.lineTo(8,-1);c.closePath();fs(c,D?'#ff8a6a':'#ffe066',OUT,1.3);
    c.save();c.translate(0,-8);c.scale(1.25,1.25);abC_tcloud(c,D,0,1,0);c.restore()},
  chain(c,D){const xs=[-12,0,12],y0=12,cu=D?'#7a4a32':'#d08a4a';rr(c,-17,y0,34,4,1.5);fs(c,D?'#3a2a1c':'#5b3a22',OUT,1.3);
    c.beginPath();for(const x of xs){c.moveTo(x,y0);c.lineTo(x,y0-20)}c.lineCap='round';c.strokeStyle=OUT;c.lineWidth=6;c.stroke();c.strokeStyle=abC_R(cu);c.lineWidth=3.4;c.stroke();
    c.beginPath();for(const x of xs)for(let k=0;k<4;k++){const y=y0-4-k*4;c.moveTo(x-3,y+1.2);c.lineTo(x+3,y-1.2)}c.strokeStyle=D?BONE2:'#7a3e16';c.lineWidth=1.3;c.stroke();
    const col=D?'255,90,70':'205,175,255';glow(c,0,-11,20,col,.6);c.beginPath();for(let i=0;i<2;i++){const x0=xs[i]+3,x1=xs[i+1]-3,y=-11;c.moveTo(x0,y);c.lineTo(x0+2.5,y-4);c.lineTo(x0+5,y+2.5);c.lineTo(x1,y)}
    c.lineJoin='round';c.strokeStyle=`rgba(${col},.7)`;c.lineWidth=4;c.stroke();c.strokeStyle='#fff';c.lineWidth=1.5;c.stroke();
    c.beginPath();for(const x of xs){c.moveTo(x+3.6,y0-23);c.arc(x,y0-23,3.6,0,TAU)}fs(c,D?'#c9b28a':'#f2b878',OUT,1.3)},
  toads(c,D){c.save();c.translate(0,15);c.scale(1.35,1.35);abC_pot(c,D,1,.4,1,0,true,0);c.restore()},
  cat(c,D){const fur=D?'#27352f':'#1e1828';glow(c,0,2,24,D?'120,255,150':'170,110,255',.55);
    c.beginPath();c.moveTo(-15,-2);c.lineTo(-14,-19);c.lineTo(-4,-10);c.closePath();c.moveTo(15,-2);c.lineTo(14,-19);c.lineTo(4,-10);c.closePath();c.moveTo(16,2);c.ellipse(0,2,16,13.5,0,0,TAU);c.lineJoin='round';c.strokeStyle=OUT;c.lineWidth=3.6;c.stroke();c.fillStyle=abC_R(fur);c.fill();
    if(D){ell(c,0,3,12.5,10.5);fs(c,BONE,OUT,1.1)}else{c.beginPath();c.moveTo(-12.6,-5);c.lineTo(-12.4,-14.5);c.lineTo(-6.5,-9);c.closePath();c.moveTo(12.6,-5);c.lineTo(12.4,-14.5);c.lineTo(6.5,-9);c.closePath();c.fillStyle='#6e3f7a';c.fill();
      c.beginPath();c.arc(0,2,12.6,Math.PI*1.15,Math.PI*1.5);c.strokeStyle='#5e4b86';c.lineWidth=1.6;c.stroke()}
    glow(c,0,0,13,D?'140,255,120':'255,224,102',.55);
    c.beginPath();c.ellipse(-6,0,4.2,3,-.25,0,TAU);c.moveTo(10.2,0);c.ellipse(6,0,4.2,3,.25,0,TAU);c.fillStyle=D?'#0d1410':'#ffe066';c.fill();if(!D){c.strokeStyle=OUT;c.lineWidth=.9;c.stroke()}
    c.fillStyle=D?'#9dff7a':'#120c16';c.beginPath();c.ellipse(-6,0,D?2:1,D?1.8:2.7,0,0,TAU);c.moveTo(7,0);c.ellipse(6,0,D?2:1,D?1.8:2.7,0,0,TAU);c.fill();
    c.fillStyle=D?'#0d1410':'#c86a9a';c.beginPath();c.moveTo(-2,6);c.lineTo(2,6);c.lineTo(0,8.4);c.closePath();c.fill();
    if(!D){c.beginPath();for(const s of[-1,1])for(let k=0;k<2;k++){c.moveTo(s*5,8+k*2);c.lineTo(s*17,6+k*4.5)}c.strokeStyle='rgba(235,225,255,.8)';c.lineWidth=.9;c.stroke()}
    else{c.strokeStyle=OUT;c.lineWidth=.9;c.beginPath();for(let k=-2;k<=2;k++){c.moveTo(k*1.6,10);c.lineTo(k*1.6,12.5)}c.stroke()}
    c.beginPath();abC_st4(c,13,-14,3.4,.8);abC_st4(c,-16,9,2.2,.6);c.fillStyle=D?'#c8ffd4':'#ecdcff';c.fill()}
});

/* ---------------- part D ---------------- */
/* abilities art, part D: the Counting house and the Treasury (farm), the Hearth beacon and the War drum (drum), the Customs house and the Bounty post (gate),
   and the wanted poster over a posted enemy (ABIL_ART.wantedMark).
   Every piece is a small body drawn in its own frame (abD_*Body), so the tower and the ring tile draw the same thing; the tower adds the mount
   (a bracket, a stand, a corbel, a pole) and places it. Living: gold, brass, blue, red; dead (D): bone, rust, black iron, red fire. Rank 3 is gilded and glows.
   The gate's pieces follow its posts (tF_geo, 0469-towerart.js): the first hangs left of the near post (or locks the bar in its cradle), the second stands right of the far one. */

/* small parts */
function abD_beam(c,x0,y0,x1,y1,col,w){line(c,x0,y0,x1,y1,OUT,w+2.4);line(c,x0,y0,x1,y1,col,w)}
function abD_coin(c,x,y,r,sp,D){const k=Math.max(.2,Math.abs(Math.cos(sp)));c.beginPath();c.ellipse(x,y,r*k,r,0,0,TAU);fs(c,D?'#b39a45':'#f4c542',OUT,1)}
function abD_star(c,x,y,r,col){if(r<=.3)return;c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r,y);c.quadraticCurveTo(x,y,x,y+r);c.quadraticCurveTo(x,y,x-r,y);c.quadraticCurveTo(x,y,x,y-r);c.closePath();c.fillStyle=col;c.fill()}
function abD_glowC(D){return D?'255,70,45':'255,215,110'}
function abD_gate(t){return tF_geo({a:t&&t.plot&&t.plot.toll?t.plot.toll.a:undefined})}

/* ---------- Counting house: the Moneylender (a pawnbroker's three gold balls on an iron bracket; coins leap from them) ---------- */
/* body: hung from (0,-9); the balls below */
function abD_lenderBody(c,rank,D,time,act){const g3=rank>=3,sw=Math.sin(time*1.4)*.07+act*Math.sin(time*17)*.5;
  c.save();c.translate(0,-9);c.rotate(sw);
  c.beginPath();c.moveTo(0,0);c.lineTo(0,13);c.moveTo(-4.8,4);c.lineTo(4.8,4);c.moveTo(-4.6,4);c.lineTo(-4.6,6);c.moveTo(4.6,4);c.lineTo(4.6,6);c.strokeStyle=OUT;c.lineWidth=1.6;c.stroke();
  const B=[[-4.6,9.4],[4.6,9.4],[0,16.4]];
  if(D)tE_skulls(c,B.map(b=>[b[0],b[1]+.7,.38]),g3?BONE:BONE2);
  else{c.beginPath();for(const b of B){c.moveTo(b[0]+3.9,b[1]);c.arc(b[0],b[1],3.9,0,TAU)}fs(c,g3?'#ffd84a':'#f4c542',OUT,1.4);
    c.beginPath();for(const b of B){c.moveTo(b[0]-.1,b[1]-1.5);c.arc(b[0]-1.3,b[1]-1.5,1.2,0,TAU)}c.fillStyle='#fff6c8';c.fill()}
  if(rank>=2){line(c,0,20.2,0,22.4,OUT,1.2);poly(c,[-1.8,22.2,1.8,22.2,1.3,27.4,-1.3,27.4]);fs(c,D?'#7a0e12':'#c8443a',OUT,1)}
  c.restore();
  if(act>0){const u=1-act;c.globalAlpha=Math.min(1,act*3);for(let k=0;k<3;k++){const x=(k-1)*11*u,y=3-60*u+50*u*u-k*2*u;abD_coin(c,x,y,3,time*14+k*1.3,D)}c.globalAlpha=1}}
/* the bracket out of the house's left wall, the balls hanging from its end */
function abD_lender(c,t,rank,top,time,D,act){const g3=rank>=3,arm=g3?(D?BONE:'#e2b84d'):(D?'#57505c':'#3f475c');c.lineCap='round';c.lineJoin='round';
  c.save();c.translate(-27,-41);
  rr(c,-2.2,-2,4.4,14,1.2);fs(c,arm,OUT,1.2);
  c.beginPath();c.moveTo(0,0);c.lineTo(-19,0);c.moveTo(-1,10);c.lineTo(-10,0);if(rank>=2){c.moveTo(-19,0);c.arc(-19,-3,3,Math.PI/2,Math.PI*2)}
  c.strokeStyle=OUT;c.lineWidth=4.4;c.stroke();c.strokeStyle=arm;c.lineWidth=2;c.stroke();
  /* the loan: an IOU note pinned under the bracket, a red tick for each purse still owed */
  const L=typeof G!=='undefined'&&G.abLoan;if(L&&L.tw===t&&L.n>0){rr(c,-4,13,8,9,1);fs(c,D?'#b8ac8c':'#efe0b8',OUT,1);c.beginPath();for(let i=0;i<L.n;i++){c.moveTo(-2.2+i*2.2,15.4);c.lineTo(-2.2+i*2.2,19.6)}c.strokeStyle=D?'#8e1b1f':'#c8443a';c.lineWidth=1.2;c.stroke()}
  if(g3)glow(c,-14,4,16,abD_glowC(D),.32+.1*Math.sin(time*3));
  c.translate(-14,9);abD_lenderBody(c,rank,D,time,act);c.restore()}

/* ---------- Counting house: the Market stall (a striped awning on two posts, a basket of apples and a jug on the counter) ---------- */
/* body: origin at the stall's foot, middle */
function abD_stallBody(c,rank,D,time,act){const g3=rank>=3,post=g3?(D?BONE:'#e2b84d'):(D?BONE2:'#9a6a38'),wood=D?'#5a4632':'#a8713c',wood2=D?'#3a2c22':'#6b4526',
  st1=D?'#7a1216':'#c8443a',st2=D?'#a89c84':'#f3ecd9',fl=Math.sin(time*2.3)*.6+act*Math.sin(time*19)*2.2;
  c.lineCap='round';c.lineJoin='round';
  if(rank>=2){const w=Math.sin(time*5)*1.2+act*Math.sin(time*23)*2;line(c,10,-28,10,-40,OUT,1.6);poly(c,[10,-40,19,-38+w,10,-35.4]);fs(c,D?'#5e0a0e':'#2f72b3',OUT,1)}
  c.beginPath();c.moveTo(-10,1);c.lineTo(-10,-27);c.moveTo(10,1);c.lineTo(10,-27);c.strokeStyle=OUT;c.lineWidth=3.8;c.stroke();c.strokeStyle=post;c.lineWidth=1.9;c.stroke();
  rr(c,-12,-9,24,9.5,1);fs(c,wood2,OUT,1.4);
  rr(c,-13.5,-11.6,27,3.2,1);fs(c,wood,OUT,1.2);
  /* a basket of apples (of skulls) and a jug */
  poly(c,[-12,-11.4,-1.6,-11.4,-2.6,-15.6,-11,-15.6]);fs(c,D?'#6a5a44':'#c9a25a',OUT,1.1);
  if(D)tE_skulls(c,[[-8.8,-16.4,.22],[-4.6,-16.4,.22],[-6.7,-19.4,.22]],BONE2);
  else{c.beginPath();for(const q of[[-8.8,-17],[-4.8,-17],[-6.8,-19.6]]){c.moveTo(q[0]+2.3,q[1]);c.arc(q[0],q[1],2.3,0,TAU)}fs(c,'#d9412f',OUT,1);c.fillStyle='#ffb0a0';c.beginPath();c.arc(-9.4,-17.7,.8,0,TAU);c.arc(-5.4,-17.7,.8,0,TAU);c.fill()}
  c.beginPath();c.moveTo(3.6,-11.4);c.quadraticCurveTo(1.4,-16,4,-19);c.lineTo(4,-21.2);c.lineTo(7.6,-21.2);c.lineTo(7.6,-19);c.quadraticCurveTo(10.2,-16,8,-11.4);c.closePath();fs(c,D?'#6a4a3a':'#c56a3a',OUT,1.1);
  line(c,4.2,-16.6,7.4,-16.6,D?'#b3262a':'#f3ecd9',1.2);
  /* the awning, striped, its valance flapping */
  const yb=-23+fl*.4;c.beginPath();c.moveTo(-12,-31);c.lineTo(12,-31);c.lineTo(15.5,yb);const n=4;for(let i=0;i<n;i++){const x0=15.5-i*31/n,x1=x0-31/n;c.quadraticCurveTo((x0+x1)/2,yb+3.2+fl*.5,x1,yb)}c.closePath();fs(c,st2,OUT,1.4);
  c.beginPath();for(let i=0;i<5;i+=2){const a=i/5,b=(i+1)/5;c.moveTo(lerp(-12,12,a),-31);c.lineTo(lerp(-12,12,b),-31);c.lineTo(lerp(-15.5,15.5,b),yb);c.lineTo(lerp(-15.5,15.5,a),yb);c.closePath()}c.fillStyle=st1;c.fill();
  line(c,-12,-31,12,-31,g3?(D?BONE:'#ffd84a'):OUT,g3?2:1.4);
  if(g3)glow(c,0,-18,18,abD_glowC(D),.3+.1*Math.sin(time*3));
  if(act>0){const u=1-act;c.globalAlpha=Math.min(1,act*3);abD_coin(c,u*7,-13-34*u+30*u*u,3,time*13,D);c.globalAlpha=1;abD_star(c,-2,-14,3*act,'#fffbe0')}}
function abD_stall(c,t,rank,top,time,D,act){c.save();c.translate(48,1);abD_stallBody(c,rank,D,time,act);c.restore()}

/* ---------- Treasury: the Golden streak (gold bars stacked under a tally board; the board's marks are the clean waves in a row) ---------- */
/* body: origin at the stack's foot, middle */
function abD_streakBody(c,rank,D,time,act,n){const g3=rank>=3,rows=rank>=2?[3,2,1]:[2,1],hop=act>0?Math.sin(act*Math.PI)*3.5:0,gold=D?'#a8923a':'#f4c542',hi=D?'#e0d09a':'#fff3b0',W=9.6,H=4.2;
  c.lineCap='round';c.lineJoin='round';
  /* the tally board on its stake, behind the gold */
  const by=1-rows.length*H-15;line(c,0,0,0,by+8,OUT,3.4);line(c,0,0,0,by+8,D?'#4a3a2a':'#8c5c30',1.7);
  rr(c,-8,by-1,16,10.4,1.6);fs(c,D?'#1a1418':'#3a3540',OUT,1.5);if(g3){c.strokeStyle=D?BONE:'#ffd84a';c.lineWidth=1;rr(c,-6.9,by,13.8,8.4,1);c.stroke()}
  {const lit=Math.min(5,n|0);c.beginPath();for(let i=0;i<4;i++){c.moveTo(-4.8+i*3,by+1.8);c.lineTo(-4.8+i*3,by+6.8)}c.moveTo(-6,by+5.8);c.lineTo(6,by+2.4);c.strokeStyle='rgba(255,255,255,.2)';c.lineWidth=1.4;c.stroke();
    if(lit){c.beginPath();for(let i=0;i<Math.min(4,lit);i++){c.moveTo(-4.8+i*3,by+1.8);c.lineTo(-4.8+i*3,by+6.8)}if(lit>=5){c.moveTo(-6,by+5.8);c.lineTo(6,by+2.4)}c.strokeStyle=D?'#ff5a3a':'#ffd84a';c.lineWidth=1.5;c.stroke()}}
  /* the bars */
  c.beginPath();const tops=[];rows.forEach((m,j)=>{for(let i=0;i<m;i++){const x=(i-(m-1)/2)*(W+.4),y=1-j*H-(j===rows.length-1?hop:0);c.moveTo(x-W/2,y);c.lineTo(x+W/2,y);c.lineTo(x+W/2-1.6,y-H);c.lineTo(x-W/2+1.6,y-H);c.closePath();tops.push(x,y-H)}});
  fs(c,gold,OUT,1.3);
  c.beginPath();for(let i=0;i<tops.length;i+=2){c.moveTo(tops[i]-W/2+2.4,tops[i+1]+1.2);c.lineTo(tops[i]+W/2-2.8,tops[i+1]+1.2)}c.strokeStyle=hi;c.lineWidth=1.2;c.stroke();
  if(D){drip(c,-2,1-H*.4,2.6,1)}
  const ty=1-rows.length*H-hop;
  if(g3||act>0)glow(c,0,ty+2,14+act*14,abD_glowC(D),(g3?.3:0)+act*.6);
  abD_star(c,2.2,ty-1,(g3?1.6+1.2*Math.max(0,Math.sin(time*2.6)):0)+act*5,D?'#ffd0c0':'#fffbe0')}
function abD_streak(c,t,rank,top,time,D,act){c.save();c.translate(-50,1);abD_streakBody(c,rank,D,time,act,typeof G!=='undefined'?G.abStreak||0:0);c.restore()}

/* ---------- Treasury: Insurance (a shield with a gold coin on a stand; from rank 2 the sealed charter on the stand; it glints) ---------- */
/* body: origin at the stand's foot */
function abD_shieldP(c,y0,y1,w){c.beginPath();c.moveTo(-w,y0);c.lineTo(w,y0);c.lineTo(w,y0+(y1-y0)*.42);c.quadraticCurveTo(w*.92,y1-(y1-y0)*.18,0,y1);c.quadraticCurveTo(-w*.92,y1-(y1-y0)*.18,-w,y0+(y1-y0)*.42);c.closePath()}
function abD_insureBody(c,rank,D,time,act){const g3=rank>=3,y0=-31,y1=-10,w=7.8,rim=g3?(D?BONE:'#ffd84a'):(D?'#6a6270':'#c0c8d3');
  c.lineCap='round';c.lineJoin='round';
  line(c,0,1,0,-12,OUT,3.8);line(c,0,1,0,-12,D?'#4a3a2a':'#8c5c30',2);
  if(rank>=2){/* the charter on the stand: a sheet with a red wax seal */
    rr(c,-4.6,-9.6,9.2,7.6,1);fs(c,D?'#b8ac8c':'#efe0b8',OUT,1.1);line(c,-2.8,-7.2,2,-7.2,'rgba(60,40,30,.55)',.9);line(c,-2.8,-5.4,1,-5.4,'rgba(60,40,30,.55)',.9);
    line(c,2.6,-2.6,1.6,1.2,D?'#7a0e12':'#c8443a',1.2);line(c,3.2,-2.6,4.4,1,D?'#7a0e12':'#c8443a',1.2);ell(c,2.8,-2.6,2.3,2.3);fs(c,D?'#9c1418':'#b52a26',OUT,1)}
  abD_shieldP(c,y0,y1,w);fs(c,D?'#2a2630':'#2f72b3',OUT,1.7);
  c.beginPath();c.moveTo(0,y0);c.lineTo(w,y0);c.lineTo(w,y0+(y1-y0)*.42);c.quadraticCurveTo(w*.92,y1-(y1-y0)*.18,0,y1);c.closePath();c.fillStyle=D?'rgba(0,0,0,.3)':'rgba(20,30,80,.25)';c.fill();
  c.save();c.translate(0,(y0+y1)/2-.6);c.scale(.8,.8);abD_shieldP(c,(y0-y1)/2,(y1-y0)/2-.8,w);c.restore();c.strokeStyle=rim;c.lineWidth=1.3;c.stroke();
  const cy=y0+8.6;ell(c,0,cy,4.4,4.4);fs(c,D?'#b39a45':'#f4c542',OUT,1.2);c.strokeStyle=D?'#5a4a22':'#a8862e';c.lineWidth=1;c.beginPath();c.arc(0,cy,2.5,0,TAU);c.stroke();
  /* the glint: a star runs down across the shield as it pays, and now and then by itself */
  const pg=(time*.23)%1,gl=act>0?1-act:pg<.12?pg/.12:-1;
  if(gl>=0){const s=act>0?2.6+act*3.4:2.2*Math.sin(gl*Math.PI);abD_star(c,lerp(-5,5,gl),lerp(y0+3,y1-5,gl),s,'#ffffff')}
  if(g3||act>0)glow(c,0,cy,14+act*12,abD_glowC(D),(g3?.28:0)+act*.55)}
function abD_insure(c,t,rank,top,time,D,act){c.save();c.translate(43,2);abD_insureBody(c,rank,D,time,act);c.restore()}

/* ---------- Hearth beacon: the Signal fire (a bronze signal mirror on a pole, turned to the fire; it warms with the charge, and blazes) ---------- */
/* body: origin at the dish's centre; it faces the fire up and to the right; the light goes out to the left */
function abD_signalBody(c,rank,D,time,act,charge,icon){const g3=rank>=3,a=-.6,ca=Math.cos(a),sa=Math.sin(a),rgb=D?'255,110,50':'255,200,90';
  c.lineCap='round';c.lineJoin='round';
  if(act>0){c.save();c.globalAlpha=Math.min(1,act*.8);c.beginPath();c.moveTo(0,0);c.lineTo(-40,-22);c.lineTo(-40,8);c.closePath();c.fillStyle=D?'rgba(255,110,60,.45)':'rgba(255,226,150,.5)';c.fill();
    c.beginPath();c.moveTo(0,0);c.lineTo(-38,-12);c.lineTo(-38,-2);c.closePath();c.fillStyle=D?'rgba(255,200,170,.6)':'rgba(255,250,220,.75)';c.fill();c.restore()}
  if(rank>=2){c.beginPath();for(let i=0;i<10;i++){const q=i/10*TAU,r0=8.6,r1=12,x0=Math.cos(q),y0=Math.sin(q);c.moveTo(-ca*1.6+(x0*.6*ca-y0*sa)*r0,-sa*1.6+(x0*.6*sa+y0*ca)*r0);c.lineTo(-ca*1.6+(x0*.6*ca-y0*sa)*r1,-sa*1.6+(x0*.6*sa+y0*ca)*r1)}c.strokeStyle=OUT;c.lineWidth=3.2;c.stroke();c.strokeStyle=g3?(D?BONE:'#ffd84a'):(D?'#8a7a5a':'#b8862a');c.lineWidth=1.6;c.stroke()}
  c.beginPath();c.ellipse(-ca*2,-sa*2,4.6,9.6,a,0,TAU);fs(c,D?'#3a2a28':'#8a5a22',OUT,1.6);
  c.beginPath();c.ellipse(0,0,4.6,9.6,a,0,TAU);fs(c,g3?(D?'#7a2214':'#ffd84a'):(D?'#5a1a12':'#d9a441'),OUT,1.6);
  const k=Math.min(1,charge),pul=k>=1?.5+.5*Math.sin(time*6):0;
  c.beginPath();c.ellipse(ca*1.2,sa*1.2,2.8,6.6,a,0,TAU);c.fillStyle=D?`rgba(255,${90+k*80|0},50,${.35+k*.5})`:`rgba(255,${235+k*15|0},${160+k*60|0},${.45+k*.45})`;c.fill();
  abD_star(c,ca*2.4-sa*3,sa*2.4+ca*-3,1.4+k*1.4+pul,'#ffffff');
  if(k>.05||act>0)glow(c,ca*2,sa*2,(8+k*8+act*20)*(icon?.7:1),rgb,(.12+.4*k*k+.2*pul+act*.7)*(icon?.6:1));
  if(g3)glow(c,0,0,16,abD_glowC(D),.25)}
function abD_signal(c,t,rank,top,time,D,act,charge){c.lineCap='round';
  const px=-31,pb=-86;abD_beam(c,px,pb,px,-111,D?BONE2:'#5f6b85',1.9);
  c.save();c.translate(px-4,-117);abD_signalBody(c,rank,D,time,act,charge);c.restore()}

/* ---------- Hearth beacon: the Flare (a squat mortar on a corbel; a star shell shows in its mouth when ready; it kicks back with a puff) ---------- */
/* body: origin at the mortar's foot on its shelf; the tube leans up and to the right */
function abD_flareBody(c,rank,D,time,act,charge,icon){const g3=rank>=3,rec=act>0?Math.sin(Math.min(1,act*1.4)*Math.PI*.5)*3.4:0,metal=D?'#6a4232':'#4a5266',band=g3?(D?BONE:'#ffd84a'):(D?BONE2:'#d9ac3c'),k=Math.min(1,charge),A=.55;
  c.lineCap='round';c.lineJoin='round';
  if(rank>=2){/* two spare star shells beside it */c.beginPath();for(const q of[[-10,-2.2],[-6,-2.2]]){c.moveTo(q[0]+2.1,q[1]);c.arc(q[0],q[1],2.1,0,TAU)}fs(c,D?'#8a6a50':'#e8e0c8',OUT,1);c.fillStyle=D?'#ff6a3a':'#e8574b';c.beginPath();c.arc(-10,-2.8,.9,0,TAU);c.arc(-6,-2.8,.9,0,TAU);c.fill()}
  /* the block it sits on */
  rr(c,-5.4,-3.4,10.8,3.8,1);fs(c,D?'#3a2a1c':'#8c5c30',OUT,1.2);
  c.save();c.translate(0,-3);c.rotate(A);c.translate(0,rec);
  rr(c,-5.4,-12,10.8,12.6,3.4);fs(c,metal,OUT,1.6);c.fillStyle='rgba(0,0,0,.22)';c.fillRect(1.8,-10.6,2.8,9.6);line(c,-3.4,-9.6,-3.4,-2,'rgba(255,255,255,.3)',1.1);
  rr(c,-6.6,-14.4,13.2,3.8,1.6);fs(c,band,OUT,1.2);
  if(rank>=2){rr(c,-5.9,-6.4,11.8,2.6,1);fs(c,band,OUT,1)}
  ell(c,0,-14.6,4.4,1.3);c.fillStyle='#120a0e';c.fill();
  if(k>=1&&act<=0){const p=.5+.5*Math.sin(time*7);glow(c,0,-15.4,(12+p*4)*(icon?.6:1),D?'255,90,50':'255,230,140',(.55+.25*p)*(icon?.5:1));ell(c,0,-15.6,3,3);fs(c,D?'#ff8a5a':'#fff3c0',OUT,1);abD_star(c,0,-15.6,4.4+p*1.6,D?'#ffd0b0':'#ffffff')}
  else if(k>.4){const f=(k-.4)/.6;glow(c,0,-15,5+f*6,D?'255,90,50':'255,210,120',.2+.35*f)}
  c.restore();
  /* the trunnion, and the fuse's spark at the back as it nears ready */
  ell(c,0,-3,2.3,2.3);fs(c,band,OUT,1.1);
  if(k>.6&&act<=0)abD_star(c,-4.4,-8.4,1.2+1.4*Math.abs(Math.sin(time*13)),D?'#ffb080':'#ffe08a');
  if(act>0){const u=1-act,mx=Math.sin(A)*18,my=-3-Math.cos(A)*18;c.save();c.globalAlpha=act*.85;c.beginPath();for(let i=0;i<3;i++){const r=2.6+u*6+i*1.2,x=mx+(i-1)*4*u+u*6,y=my-u*10-i*2.4;c.moveTo(x+r,y);c.arc(x,y,r,0,TAU)}c.fillStyle=D?'#6a5a60':'#e2ded6';c.fill();c.restore();
    if(act>.6)glow(c,mx,my,16,'255,220,140',(act-.6)*2)}}
function abD_flare(c,t,rank,top,time,D,act,charge){c.lineCap='round';c.lineJoin='round';
  /* a stone corbel on the right of the tower, under the balcony */
  poly(c,[18.4,-55,37,-55,37,-51.6,18.6,-51.6]);fs(c,D?'#3a3440':'#8d97a8',OUT,1.3);poly(c,[18.6,-51.6,28,-51.6,18.9,-43]);fs(c,D?'#2a2630':'#6b7488',OUT,1.2);
  c.save();c.translate(29,-55);c.scale(1.1,1.1);abD_flareBody(c,rank,D,time,act,charge);c.restore()}

/* ---------- War drum: the Killing rhythm (a kettle drum with a gold rim on a bracket, two golden sticks crossed over it; they strike on the beat) ---------- */
/* body: origin at the centre of the drum's skin */
function abD_rhythmBody(c,rank,D,time,act,beat){const g3=rank>=3,s=Math.max(act,beat*.7),rim=D?(g3?BONE:BONE2):(g3?'#ffd84a':'#e2b84d'),stick=D?BONE:'#ffd24d';
  c.lineCap='round';c.lineJoin='round';
  c.beginPath();c.moveTo(-10.5,0);c.quadraticCurveTo(-10,10.4,0,10.6);c.quadraticCurveTo(10,10.4,10.5,0);c.closePath();fs(c,D?'#4a3430':'#c0703a',OUT,1.6);
  c.beginPath();c.moveTo(-7.4,2);c.quadraticCurveTo(-6.6,6.8,-2.2,8);c.strokeStyle=D?'rgba(255,255,255,.14)':'rgba(255,230,190,.55)';c.lineWidth=1.4;c.stroke();
  if(rank>=2){/* tuning lugs round the rim */c.beginPath();for(const x of[-7.6,-3.8,0,3.8,7.6]){const y=1.2+Math.abs(x)*-.08;c.rect(x-1,y,2,3.4)}fs(c,rim,OUT,.9)}
  ell(c,0,0,10.5,3.4);fs(c,D?'#d9c7b0':'#efe6cf',OUT,1.5);c.strokeStyle=rim;c.lineWidth=1.7;ell(c,0,0,10.5,3.4);c.stroke();
  if(s>.02){c.strokeStyle=D?`rgba(255,80,60,${s*.8})`:`rgba(255,224,138,${s*.9})`;c.lineWidth=1.8;ell(c,0,0,10.5+(1-s)*9,3.4+(1-s)*4);c.stroke()}
  /* the two sticks, crossed: knobs on the skin, handles up and out; they lift between strokes and come down when it strikes */
  const lift=5*(1-s)+Math.sin(time*2.2)*.6,ky=-1.2-lift;
  c.beginPath();c.moveTo(-5.6,ky);c.lineTo(9,-17-lift*.5);c.moveTo(5.6,ky);c.lineTo(-9,-17-lift*.5);c.strokeStyle=OUT;c.lineWidth=3.8;c.stroke();c.strokeStyle=stick;c.lineWidth=2;c.stroke();
  c.beginPath();for(const x of[-5.6,5.6]){c.moveTo(x+2.1,ky);c.arc(x,ky,2.1,0,TAU)}fs(c,stick,OUT,1.1);
  if(g3||s>.3)glow(c,0,-2,12+s*8,abD_glowC(D),(g3?.25:0)+s*.4)}
function abD_rhythm(c,t,rank,top,time,D,act){c.lineCap='round';c.lineJoin='round';const beat=t&&t.q&&t.q.beat||0;
  poly(c,[-20.2,-39,-43,-39,-43,-36,-20,-36]);fs(c,D?'#3a3440':'#8d97a8',OUT,1.3);poly(c,[-20,-36,-30,-36,-19.6,-28]);fs(c,D?'#2a2630':'#6b7488',OUT,1.2);
  c.save();c.translate(-32,-49.5);abD_rhythmBody(c,rank,D,time,act,beat);c.restore()}

/* ---------- War drum: the Dread drums (a black war horn on the wall, purple smoke curling out of its mouth) ---------- */
/* body: origin at the horn's mouthpiece; it curves out and up to the right */
function abD_dreadBody(c,rank,D,time,act,beat){const g3=rank>=3,s=Math.max(act,beat*.6),horn=D?'#d8cfb4':'#2a2430',band=g3?(D?BONE:'#ffd84a'):(D?'#6a3a2a':'#b8862a');
  c.lineCap='round';c.lineJoin='round';
  const P=u=>{const a=1-u;return [2*a*u*15+u*u*18,2*a*u*2-u*u*19]},Dv=u=>{const a=1-u;return [2*a*15+2*u*3,2*a*2-2*u*21]};
  const Lp=[],Rp=[];for(let i=0;i<=8;i++){const u=i/8,p=P(u),d=Dv(u),l=Math.hypot(d[0],d[1])||1,nx=-d[1]/l,ny=d[0]/l,w=1.4+u*u*5.2;Lp.push(p[0]+nx*w,p[1]+ny*w);Rp.push(p[0]-nx*w,p[1]-ny*w)}
  c.beginPath();c.moveTo(Lp[0],Lp[1]);for(let i=2;i<Lp.length;i+=2)c.lineTo(Lp[i],Lp[i+1]);for(let i=Rp.length-2;i>=0;i-=2)c.lineTo(Rp[i],Rp[i+1]);c.closePath();fs(c,horn,OUT,1.6);
  c.beginPath();for(const i of rank>=2?[3,6,7]:[3,6]){c.moveTo(Lp[i*2],Lp[i*2+1]);c.lineTo(Rp[i*2],Rp[i*2+1])}c.strokeStyle=OUT;c.lineWidth=3.2;c.stroke();c.strokeStyle=band;c.lineWidth=1.7;c.stroke();
  c.beginPath();c.moveTo(Lp[2]+.5,Lp[3]-.6);c.quadraticCurveTo(Lp[8],Lp[9]-1,Lp[12]-.6,Lp[13]);c.strokeStyle=D?'rgba(255,255,255,.35)':'rgba(255,255,255,.22)';c.lineWidth=1.1;c.stroke();
  /* the mouth */
  const m=P(1);c.beginPath();c.ellipse(m[0],m[1],5.8,2.4,-.12,0,TAU);fs(c,'#1a1020',OUT,1.4);glow(c,m[0],m[1],8+s*8,D?'200,60,90':'170,100,230',.35+.4*s);
  if(rank>=2){line(c,Lp[10],Lp[11]+1,Lp[10]+1,Lp[11]+7,OUT,1.1);poly(c,[Lp[10]-1.4,Lp[11]+6.6,Lp[10]+3,Lp[11]+6.6,Lp[10]+2.4,Lp[11]+11,Lp[10]-.8,Lp[11]+11]);fs(c,D?'#5e0a0e':'#7a3fb0',OUT,1)}
  /* the smoke: three soft puffs curling up out of it */
  for(let i=0;i<3;i++){const u=(time*.42+i/3)%1,x=m[0]+Math.sin(u*5+i*2)*3.4+u*3,y=m[1]-2-u*22,r=2.2+u*4.6+s*1.6;c.fillStyle=D?`rgba(160,70,120,${.55*(1-u)*(.7+s*.3)})`:`rgba(150,95,210,${.55*(1-u)*(.7+s*.3)})`;ell(c,x,y,r,r*.82);c.fill()}
  if(g3)glow(c,m[0],m[1]-4,14,abD_glowC(D),.25)}
function abD_dread(c,t,rank,top,time,D,act){c.lineCap='round';c.lineJoin='round';const beat=t&&t.q&&t.q.beat||0;
  rr(c,18.5,-37,6,6,1.4);fs(c,D?'#3a3440':'#5f6b85',OUT,1.2);
  c.save();c.translate(21.5,-30);abD_dreadBody(c,rank,D,time,act,beat);c.restore()}

/* ---------- Customs house: the Iron bar (a chain and a great padlock lock the bar in its cradle; when the bar lifts the lock hangs open) ---------- */
/* body: origin at the cradle; open 0 or 1 */
function abD_ibarBody(c,rank,D,time,act,open){const g3=rank>=3,iron=D?'#2a2228':'#2f3442',hi=D?'#8a4a2a':'#9aa3b2',sw=Math.sin(time*1.3)*.05+open*Math.sin(time*7)*.25+act*Math.sin(time*16)*.3;
  c.lineCap='round';c.lineJoin='round';
  /* the chain: wrapped round bar and cradle, or hanging loose */
  c.setLineDash([2.6,1.6]);c.beginPath();if(open<.5){c.ellipse(0,0,6.4,5,0,0,TAU)}else{c.moveTo(-4,-2);c.quadraticCurveTo(0,8,4,-2)}c.strokeStyle=OUT;c.lineWidth=3.8;c.stroke();c.strokeStyle=hi;c.lineWidth=2;c.stroke();c.setLineDash([]);
  c.save();c.translate(0,open<.5?4.8:3);c.rotate(sw);
  /* the shackle (open: one leg out of the body) */
  c.beginPath();if(open<.5){c.moveTo(-3,4);c.lineTo(-3,1.8);c.arc(0,1.8,3,Math.PI,0);c.lineTo(3,4)}else{c.moveTo(-3,4);c.lineTo(-3,-.8);c.arc(0,-.8,3,Math.PI,0);c.lineTo(3,.6)}c.strokeStyle=OUT;c.lineWidth=3.8;c.stroke();c.strokeStyle=g3?(D?BONE:'#ffd84a'):hi;c.lineWidth=1.8;c.stroke();
  rr(c,-5.6,3.6,11.2,9.4,2);fs(c,g3?(D?'#4a3a30':'#e2b84d'):iron,OUT,1.5);
  ell(c,0,7.6,2.5,2.5);fs(c,g3?'#a8862e':(D?'#6a3a2a':'#d9ac3c'),OUT,.9);
  c.fillStyle=D?'#ff4a30':'#1b1020';c.beginPath();c.arc(0,7.2,1,0,TAU);c.fill();c.fillRect(-.45,7.4,.9,2);
  line(c,-3.8,5,-3.8,11.4,D?'rgba(255,120,80,.35)':'rgba(255,255,255,.35)',1);
  c.restore();
  if(g3||act>0)glow(c,0,9,14,abD_glowC(D),(g3?.3:0)+act*.4)}
function abD_ibar(c,t,rank,top,time,D,act){const G2=abD_gate(t),r=G2.U(0,48,26),q=G2.U(0,48,0),open=t&&t.brokeT>0?1:clamp((t&&t.fire)||0,0,1)>.08?1:0;c.lineCap='round';c.lineJoin='round';
  if(rank>=2){/* iron bands with studs round the post that holds the cradle */const iron=rank>=3?(D?BONE2:'#e2b84d'):(D?'#2a2228':'#3f475c');
    for(const h of[12,40]){rr(c,q[0]-8,q[1]-h-2.2,16,4.4,1.2);fs(c,iron,OUT,1.2)}
    c.beginPath();for(const h of[12,40])for(const dx of[-5,0,5]){c.moveTo(q[0]+dx+1,q[1]-h);c.arc(q[0]+dx,q[1]-h,1,0,TAU)}c.fillStyle=D?'#8a4a2a':'#c0c8d3';c.fill()}
  c.save();c.translate(r[0],r[1]);abD_ibarBody(c,rank,D,time,act,open);c.restore()}

/* ---------- Customs house: the Sky toll (a fowler's hoop net on a pole leaning out from the far post, a coin caught in it; a pennant) ---------- */
/* body: origin at the hoop's centre; the pole comes in from the lower left */
function abD_skytollBody(c,rank,D,time,act){const g3=rank>=3,hoop=g3?(D?BONE:'#ffd84a'):(D?'#8a8290':'#5f6b85'),jerk=act*Math.sin(time*20)*.16,R=7.6;
  c.lineCap='round';c.lineJoin='round';
  c.save();c.rotate(jerk);
  /* the bag sagging under the hoop, the mesh, the coin in it */
  c.beginPath();c.moveTo(-R*.92,2.6);c.quadraticCurveTo(-4,15.5,1,14.6);c.quadraticCurveTo(6,14,R*.92,2.6);c.fillStyle=D?'rgba(200,190,160,.2)':'rgba(255,255,255,.3)';c.fill();c.strokeStyle=OUT;c.lineWidth=1.1;c.stroke();
  c.beginPath();for(const x of[-3.8,0,3.8]){const h=Math.sqrt(R*R-x*x);c.moveTo(x,-h);c.lineTo(x*.8+.4,12+Math.abs(x)*-.4)}for(const y of[-3.8,0,3.8]){const w=Math.sqrt(R*R-y*y);c.moveTo(-w,y);c.lineTo(w,y)}c.moveTo(-5.2,8.4);c.lineTo(5.8,8.4);
  c.strokeStyle=D?'rgba(210,200,170,.8)':'rgba(245,238,220,.95)';c.lineWidth=.9;c.stroke();
  abD_coin(c,1,10.4,3,time*1.7,D);
  c.beginPath();c.arc(0,0,R,0,TAU);c.strokeStyle=OUT;c.lineWidth=3.6;c.stroke();c.strokeStyle=hoop;c.lineWidth=1.9;c.stroke();
  c.restore();
  if(act>0){const u=1-act;c.globalAlpha=Math.min(1,act*2.5);abD_coin(c,1,-28+u*36,3,time*16,D);c.globalAlpha=1}
  if(g3||act>0)glow(c,0,4,14,abD_glowC(D),(g3?.28:0)+act*.45)}
function abD_skytoll(c,t,rank,top,time,D,act){const G2=abD_gate(t),bp=G2.p1[1]<G2.p2[1]?G2.p1:G2.p2,A=.55,sx=Math.sin(A),cy=Math.cos(A),x0=bp[0]+7,y0=bp[1]-12,L=44,x1=x0+sx*L,y1=y0-cy*L;c.lineCap='round';c.lineJoin='round';
  const wood=D?'#4a3a2a':'#8c5c30';
  /* the pole in an iron collar at the post's foot, a strut from the post */
  abD_beam(c,bp[0]+6,y0-22,x0+sx*24,y0-cy*24,D?'#57505c':'#4d566b',1.5);
  abD_beam(c,x0,y0,x1,y1,wood,2);rr(c,bp[0]+4,y0-4,7,4,1);fs(c,D?'#57505c':'#4d566b',OUT,1.1);
  if(rank>=2){const px=x0+sx*32,py=y0-cy*32,w1=Math.sin(time*4.4)*1.4+act*Math.sin(time*25)*2.4,w2=Math.sin(time*4.4+1.2)*1.4+act*Math.sin(time*25+1)*2.4;
    poly(c,[px,py,px+13,py+1.6+w1,px+9,py+4.4+w1*.5,px+13,py+7.4+w2,px-1.4,py+8.4]);fs(c,D?'#7a1216':'#e2c25c',OUT,1.2);if(!D)line(c,px+1,py+4.2,px+8.4,py+4.6+w1*.4,'#2f72b3',1.5)}
  c.save();c.translate(x1+sx*7.6,y1-cy*7.6);abD_skytollBody(c,rank,D,time,act);c.restore()}

/* ---------- Bounty post: Wanted! (a poster board on an arm from the near post; a red ring is inked round the face as it charges; a new poster unrolls) ---------- */
/* body: origin at the top middle of the board */
function abD_wantedBody(c,rank,D,time,act,charge){const g3=rank>=3,k=Math.min(1,charge),paper=D?'#c8bca0':'#efe0b8',ink=D?'#2a1a1a':'#3a2a22',red=D?'#b3262a':'#c8443a';
  c.lineCap='round';c.lineJoin='round';
  rr(c,-9.5,0,19,21,1.6);fs(c,D?'#3a2a22':'#6b4a32',OUT,1.5);if(g3){c.strokeStyle=D?BONE:'#ffd84a';c.lineWidth=1.3;rr(c,-8.4,1.1,16.8,18.8,1.2);c.stroke()}
  if(rank>=2){c.save();c.translate(5.6,4.6);c.rotate(.24);rr(c,-3.4,-2.6,6.8,8.4,.8);fs(c,paper,OUT,.9);c.fillStyle=ink;c.beginPath();c.arc(0,.6,1.6,0,TAU);c.fill();c.restore()}
  /* the poster on its nail; as a new one goes up it unrolls down the board */
  const ph=act>0?16*Math.min(1,(1-act)*1.6):16;c.save();c.translate(-1,2.4);
  if(ph>1){c.beginPath();c.rect(-6.4,0,12.8,ph);c.clip();rr(c,-6.4,0,12.8,16,1);fs(c,paper,OUT,1.1);
    c.fillStyle=red;c.fillRect(-5,1.6,10,2);
    if(D)tF_skull(c,0,8.4,.42,BONE);else{c.beginPath();c.arc(0,7.6,2.5,0,TAU);c.moveTo(-4,12.6);c.quadraticCurveTo(0,9,4,12.6);c.closePath();c.fillStyle=ink;c.fill()}
    abD_coin(c,3.8,13.4,1.9,.3,D);
    if(k>0&&act<=0){c.beginPath();c.arc(0,8.6,5.2,-Math.PI/2,-Math.PI/2+TAU*k);c.strokeStyle=red;c.lineWidth=k>=1?1.6+.5*Math.sin(time*7):1.3;c.stroke()}}
  c.restore();
  if(ph<16){rr(c,-8,2.4+ph-1.8,14,3.6,1.8);fs(c,D?'#a89c7c':'#e2d2a6',OUT,1)}
  ell(c,-1,2.4,1.1,1.1);fs(c,D?'#57505c':'#8d97a8',OUT,.8);
  if(act>0){abD_star(c,7,1,act*5,'#fffbe0');glow(c,-1,10,16,abD_glowC(D),act*.5)}
  else if(g3||k>=1)glow(c,-1,10,13,abD_glowC(D),(g3?.25:0)+(k>=1?.18+.1*Math.sin(time*7):0))}
function abD_wanted(c,t,rank,top,time,D,act,charge){const G2=abD_gate(t),fp=G2.p1[1]>=G2.p2[1]?G2.p1:G2.p2,ax=fp[0]-4.6,ay=fp[1]-52;c.lineCap='round';c.lineJoin='round';
  abD_beam(c,ax+2,ay,ax-22,ay,D?'#3a2a22':'#6b4a32',2.6);
  c.beginPath();c.moveTo(ax-19,ay);c.lineTo(ax-18,ay+3);c.moveTo(ax-9,ay);c.lineTo(ax-10,ay+3);c.strokeStyle=D?'#7a6a52':'#c9a86a';c.lineWidth=1.2;c.stroke();
  c.save();c.translate(ax-14,ay+2.4);abD_wantedBody(c,rank,D,time,act,charge);c.restore()}

/* ---------- Bounty post: Price on a crown (a bell with a crown on top hung from a little gallows on the far post; from rank 2 a price tag; it rings) ---------- */
/* body: origin at the bell's hanging point */
function abD_bcrownBody(c,rank,D,time,act){const g3=rank>=3,sw=Math.sin(time*1.5)*.05+act*Math.sin(time*12)*.45,bell=D?'#8a7a4a':'#e2b84d',crown=D?BONE2:'#f4c542';
  c.lineCap='round';c.lineJoin='round';
  if(act>0){c.strokeStyle=D?`rgba(255,90,60,${act})`:`rgba(255,224,138,${act})`;c.lineWidth=1.6;const r=9+(1-act)*7;c.beginPath();c.arc(0,10,r,-.6,.6);c.stroke();c.beginPath();c.arc(0,10,r,Math.PI-.6,Math.PI+.6);c.stroke()}
  c.save();c.rotate(sw);
  line(c,0,0,0,3,OUT,1.4);
  /* the crown on top */
  poly(c,[-4.6,7,-4.6,2.4,-2.4,4.4,0,1.2,2.4,4.4,4.6,2.4,4.6,7]);fs(c,crown,OUT,1.2);
  /* the bell */
  c.beginPath();c.moveTo(-4.2,6.6);c.quadraticCurveTo(-4.6,13,-7.4,16);c.lineTo(7.4,16);c.quadraticCurveTo(4.6,13,4.2,6.6);c.closePath();fs(c,g3&&!D?'#ffd84a':bell,OUT,1.5);
  c.beginPath();c.moveTo(-2.6,8);c.quadraticCurveTo(-2.8,12,-4.6,14.6);c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=1.1;c.stroke();
  rr(c,-8,15,16,2.6,1.2);fs(c,D?'#5a4a2a':'#a8862e',OUT,1.1);
  c.fillStyle=D?'#ff3b2f':'#e8574b';c.beginPath();c.arc(0,4.9,1.1,0,TAU);c.fill();
  const cl=Math.sin(time*1.5+.6)*1.2+act*Math.sin(time*12+1)*3;ell(c,cl,18.6,1.8,1.8);fs(c,D?'#3a3440':'#5d6678',OUT,1);
  if(rank>=2){line(c,cl,20,cl+1,23,OUT,1);rr(c,cl-3,22.6,8,5,1);fs(c,D?'#7a1216':'#c8443a',OUT,1);ell(c,cl+1,25.1,1.4,1.4);c.fillStyle=D?'#b39a45':'#ffd84a';c.fill()}
  c.restore();
  if(g3)glow(c,0,10,14,abD_glowC(D),.3+.1*Math.sin(time*3))}
function abD_bcrown(c,t,rank,top,time,D,act){const G2=abD_gate(t),bp=G2.p1[1]<G2.p2[1]?G2.p1:G2.p2,ax=bp[0]+4.6,ay=bp[1]-44;c.lineCap='round';c.lineJoin='round';
  const wood=D?'#3a2a22':'#6b4a32';abD_beam(c,ax-1,ay,ax+17,ay,wood,2.4);abD_beam(c,ax,ay+10,ax+8,ay,wood,1.8);
  c.save();c.translate(ax+14,ay+1);abD_bcrownBody(c,rank,D,time,act);c.restore()}

/* ---------- the pieces, the field mark, the tiles ---------- */
Object.assign(ABIL_ART,{
  lender(c,t,rank,top,time,D,act,charge,S){abD_lender(c,t,rank,top,time,D,act)},
  stall(c,t,rank,top,time,D,act,charge,S){abD_stall(c,t,rank,top,time,D,act)},
  streak(c,t,rank,top,time,D,act,charge,S){abD_streak(c,t,rank,top,time,D,act)},
  insure(c,t,rank,top,time,D,act,charge,S){abD_insure(c,t,rank,top,time,D,act)},
  signal(c,t,rank,top,time,D,act,charge,S){abD_signal(c,t,rank,top,time,D,act,charge)},
  flare(c,t,rank,top,time,D,act,charge,S){abD_flare(c,t,rank,top,time,D,act,charge)},
  rhythm(c,t,rank,top,time,D,act,charge,S){abD_rhythm(c,t,rank,top,time,D,act)},
  dread(c,t,rank,top,time,D,act,charge,S){abD_dread(c,t,rank,top,time,D,act)},
  ibar(c,t,rank,top,time,D,act,charge,S){abD_ibar(c,t,rank,top,time,D,act)},
  skytoll(c,t,rank,top,time,D,act,charge,S){abD_skytoll(c,t,rank,top,time,D,act)},
  wanted(c,t,rank,top,time,D,act,charge,S){abD_wanted(c,t,rank,top,time,D,act,charge)},
  bcrown(c,t,rank,top,time,D,act,charge,S){abD_bcrown(c,t,rank,top,time,D,act)},
  /* the little wanted poster over a posted enemy: it swings, and blinks in its last 2 s */
  wantedMark(c,x,y,time,left,D){const a=left<2?.45+.55*(.5+.5*Math.cos(left*Math.PI*5)):1;c.save();c.globalAlpha=a;c.translate(x,y-20);c.rotate(Math.sin(time*3)*.12);c.lineCap='round';c.lineJoin='round';
    rr(c,-8,0,16,18,1.6);fs(c,D?'#c8bca0':'#efe2c4',OUT,1.3);c.fillStyle=D?'#8e1b1f':'#b52a26';c.fillRect(-6,2.2,12,2.4);
    if(D)tF_skull(c,0,10,.5,BONE);else{c.beginPath();c.arc(0,8.6,2.9,0,TAU);c.moveTo(-4.8,14.8);c.quadraticCurveTo(0,10.4,4.8,14.8);c.closePath();c.fillStyle='#3a2a22';c.fill()}
    ell(c,4.6,14.4,2.5,2.5);fs(c,D?'#9c1418':'#f4c542',OUT,.9);
    ell(c,0,.6,1.3,1.3);fs(c,D?'#57505c':'#c8443a',OUT,.8);c.restore()}
});
Object.assign(ABIL_ICON,{
  lender(c,D){c.save();c.lineCap='round';c.lineJoin='round';const arm=D?'#57505c':'#3f475c';abD_beam(c,15,-15,-12,-15,arm,2.6);rr(c,13,-18,4,10,1);fs(c,arm,OUT,1.2);
    c.translate(0,-12.6);c.scale(1.75,1.75);c.translate(0,9);abD_lenderBody(c,2,D,0,0);c.restore()},
  stall(c,D){c.save();c.translate(0,15);c.scale(1.18,1.18);abD_stallBody(c,1,D,.4,0);c.restore()},
  streak(c,D){c.save();c.translate(0,14);c.scale(1.2,1.2);abD_streakBody(c,2,D,.5,0,5);c.restore();abD_star(c,12,0,3.4,D?'#ffd0c0':'#fffbe0')},
  insure(c,D){c.save();c.translate(0,20);c.scale(1.3,1.3);abD_insureBody(c,2,D,0,0);c.restore();abD_star(c,-4,-12,3,'#ffffff')},
  signal(c,D){c.save();c.translate(8,-1);c.scale(1.5,1.5);abD_signalBody(c,2,D,0,.4,1,true);c.restore()},
  flare(c,D){c.save();c.translate(-6,15);c.scale(1.65,1.65);abD_flareBody(c,1,D,.3,0,1,true);c.restore()},
  rhythm(c,D){c.save();c.translate(0,7);c.scale(1.4,1.4);abD_rhythmBody(c,2,D,0,0,0);c.restore()},
  dread(c,D){c.save();c.translate(-13,17);c.scale(1.3,1.3);abD_dreadBody(c,2,D,.7,0,0);c.restore()},
  ibar(c,D){c.save();c.translate(0,-11);c.scale(2,2);abD_ibarBody(c,2,D,0,0,0);c.restore()},
  skytoll(c,D){c.save();c.translate(3,-5);c.scale(1.75,1.75);abD_beam(c,-12,17,-2.6,7,D?'#4a3a2a':'#8c5c30',1.8);abD_skytollBody(c,2,D,.4,0);c.restore()},
  wanted(c,D){c.save();c.translate(0,-18);c.scale(1.65,1.65);abD_wantedBody(c,1,D,0,0,1);c.restore()},
  bcrown(c,D){c.save();c.translate(0,-17);c.scale(1.45,1.45);abD_bcrownBody(c,2,D,0,0);c.restore()}
});

/* ---------------- the Frost store on the Winter Star ----------------
   once bought, the three shards circling the star are its slots: empty = a faint outline, a kept bolt = a lit icicle (pops in when kept), a full store
   makes the star blaze; the ring flashes when they fly. Called from TOWER_ART.well for the front (back false) and the back half of the circle */
function abStoreShards(c,q,t,cy,back){const M=q.abStM|0,n=Math.min(M,q.abStN|0),D=typeof DEAD!=='undefined'&&DEAD,now=typeof G!=='undefined'?G.time:0,
    pop=q.abStAt!=null?clamp((now-q.abStAt)/.35,0,1):1,go=q.abStGo!=null?clamp(1-(now-q.abStGo)/.5,0,1):0,full=n>=M&&M>0,oR=31,oY=8.5,ICE=D?'255,120,120':'150,220,255';
  if(!back){if(full)glow(c,0,cy,34+6*Math.sin(t*6),ICE,.22);if(go>0)glow(c,0,cy,50,'235,250,255',go*.45)}
  for(let i=0;i<M;i++){const a=t*1.7+i*TAU/M,sn=Math.sin(a);if((sn<0)!==back)continue;const x=Math.cos(a)*oR,y=cy+sn*oY,dep=back?.82:1;
    if(i<n){const k=(i===n-1?.3+.7*Math.sin(Math.min(1,pop)*Math.PI*.5)+(pop<1?.35*Math.sin(pop*Math.PI):0):1)*dep,h=17*k,w=6.4*k;
      glow(c,x,y,15*k,D?'255,70,70':'60,150,255',back?.25:.5);
      c.beginPath();c.moveTo(x,y-h);c.lineTo(x+w,y-h*.12);c.lineTo(x,y+h);c.lineTo(x-w,y-h*.12);c.closePath();
      const g=c.createLinearGradient(x-w,y-h,x+w,y+h);g.addColorStop(0,D?'#ffd6d6':'#e6f6ff');g.addColorStop(.45,D?'#e0404a':'#3f9cf0');g.addColorStop(1,D?'#7d1a22':'#1a4fb0');fs(c,g,OUT,1.7);
      c.beginPath();c.moveTo(x,y-h);c.lineTo(x,y+h);c.moveTo(x-w,y-h*.12);c.lineTo(x+w,y-h*.12);c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=1;c.stroke();
      if(!back&&Math.sin(t*3.1+i*2)>.5){c.fillStyle='#fff';c.beginPath();c.moveTo(x+1,y-h-4);c.lineTo(x+2,y-h-1);c.lineTo(x+5,y-h);c.lineTo(x+2,y-h+1);c.lineTo(x+1,y-h+4);c.lineTo(x,y-h+1);c.lineTo(x-3,y-h);c.lineTo(x,y-h-1);c.closePath();c.fill()}}
    else{c.beginPath();c.moveTo(x,y-8*dep);c.lineTo(x+3.2*dep,y);c.lineTo(x,y+8*dep);c.lineTo(x-3.2*dep,y);c.closePath();c.fillStyle=D?'rgba(60,20,26,.35)':'rgba(30,60,110,.25)';c.fill();c.save();c.setLineDash([2,2.2]);c.strokeStyle=D?'rgba(120,40,50,.8)':'rgba(40,90,170,.8)';c.lineWidth=1.2;c.stroke();c.restore()}}}
