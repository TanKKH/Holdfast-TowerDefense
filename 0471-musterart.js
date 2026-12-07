/* ================= the Muster yard's other forms and its men =================
   drawn at the detail of the Rangers' lodge (0470-rangerart.js) so the family reads as one set.
   TOWER_ART.muster / DTOWER_ART.muster are wrapped for levels 1, 2 and 3a; the Rangers' lodge (l>=3 && st.br==='b') falls through to 0470.
   Looks: origin = centre of the foot, y up is negative, light from the upper left, three-quarter view like the lodge.
     L1 Muster yard (dead: the Bone pit), L2 Guild hall (the Charnel hall), L3a Knights' chapter (the Wights' barrow).
     st.fire (1 -> 0 as a man is mustered) opens the gate and doors and lights the way out.
   Still parts go through tw_still (0469-towerart.js) as 'my_*' runs; flags, banners, fire, smoke, lanterns, the bell, the horse,
   the hanged man, the hands, doors and gates are live.
   The men: TROOP_ART.levy / arms / knight and DTROOP_ART.levy / arms / knight (c,a,k,t,s): origin = between the feet, facing right,
   ~44 from the feet to the top of the head, the rangers' proportions (rl_man). a = walk phase (0 standing), k = attack 0..1
   (wind-up, blow, recovery), t = seconds. The levy is also the Call to arms militia. Helpers are prefixed my_; 0470's rl_* helpers are shared */

/* a keyframed pose: K = [[k, v0, v1, ...], ...] by k ascending; the values between two keys are eased */
function my_key(k,K){if(k<=K[0][0])return K[0].slice(1);for(let i=1;i<K.length;i++)if(k<=K[i][0]){const u=rl_e((k-K[i-1][0])/(K[i][0]-K[i-1][0])),A=K[i-1],B=K[i],o=[];for(let j=1;j<B.length;j++)o.push(lerp(A[j],B[j],u));return o}return K[K.length-1].slice(1)}
/* a point at most r from (sx,sy) toward (x,y) */
function my_reach(sx,sy,x,y,r){const dx=x-sx,dy=y-sy,d=Math.hypot(dx,dy);return d<=r?[x,y]:[sx+dx/d*r,sy+dy/d*r]}
/* an arm from the shoulder S through the elbow to the hand H: outline, then the sleeve; returns the elbow */
function my_arm(c,S,H,a,b,bx,by,col,w){const E=rl_ik(S[0],S[1],H[0],H[1],a,b,bx,by);c.beginPath();c.moveTo(S[0],S[1]);c.lineTo(E[0],E[1]);c.lineTo(H[0],H[1]);rl_S(c,OUT,w+2.2);rl_S(c,col,w);return E}
/* water and slime running off the drowned */
function my_drip(c,x,y,len,w){c.beginPath();rl_ml(c,x,y,x,y+len);rl_S(c,'rgba(120,170,140,.75)',w);c.beginPath();c.ellipse(x,y+len+.9,w*.8,w*1.1,0,0,TAU);rl_F(c,'rgba(150,200,170,.8)')}
/* the swish of a blade through its blow: a pale arc behind it */
function my_swish(c,x,y,r,a0,a1,D,al){if(al<=.02)return;c.beginPath();c.arc(x,y,r,Math.min(a0,a1),Math.max(a0,a1));rl_S(c,D?`rgba(150,200,255,${al*.5})`:`rgba(255,255,255,${al*.55})`,3.2)}

/* ---------- the palettes of the men ---------- */
const MY_LV={D:false,skin:'#ecb98f',skinD:'#bf8460',hair:'#6b4426',gam:'#bb945a',gamD:'#8c6a3c',gamL:'#dcb87c',hood:'#b8552f',hoodD:'#86391c',hoodL:'#dc7f50',
  trous:'#5a4a3a',wrap:'#b8a07a',wrapD:'#7a6448',shoe:'#5b3b21',shoeL:'#8f6038',belt:'#3d2918',buckle:'#e2b84d',pouch:'#7a5230',
  hat:'#9aa2b0',hatD:'#5f6676',hatL:'#dfe4ec',shaft:'#9a7448',shaftL:'#cfa86c',head:'#d3dae5',bind:'#d9c48a'};
const MY_LVD={D:true,skin:ROT,skinD:ROT2,hair:'#2a2e24',gam:'#525c48',gamD:'#363e30',gamL:'#6e7a62',hood:'#33463a',hoodD:'#22301f',hoodL:'#4f6a52',
  trous:'#2e2a30',wrap:'#4e4c40',wrapD:'#2e2c26',shoe:'#2a2228',shoeL:'#4a4048',belt:'#2a1f1c',buckle:BONE2,pouch:'#3a2e2a',
  hat:'#6e5448',hatD:'#3e2e2a',hatL:'#94705a',shaft:'#3a2a1c',shaftL:'#5a4430',head:'#8a6a58',bind:'#3f6b4c'};
const MY_MA={D:false,skin:'#ecb98f',skinD:'#bf8460',hair:'#5e3d20',mail:'#97a1b4',mailD:'#5f6679',mailL:'#d0d6e0',coat:'#2f72b3',coatD:'#1f4f80',coatL:'#5d9ad6',gold:'#e2b84d',goldD:'#a87e22',
  hose:'#4a4458',boot:'#5b3b21',bootL:'#8f6038',belt:'#3d2918',glove:'#7a4a24',helm:'#b9c1cd',helmD:'#6a7489',helmL:'#f3f6fb',
  shield:'#2f72b3',shieldD:'#1f4f80',shieldL:'#5d9ad6',rim:'#e2b84d',blade:'#e8edf4',bladeD:'#a9b3c2',grip:'#5a3420',sheath:'#4a2e1c'};
const MY_MAD={D:true,skin:BONE,skinD:BONE2,hair:'#1b0b0e',mail:'#5a5560',mailD:'#3a3540',mailL:'#7a7480',coat:'#3a2a2e',coatD:'#241a1e',coatL:'#54404a',gold:BONE2,goldD:'#7a7060',
  hose:'#2e2a30',boot:'#2a2228',bootL:'#4a4048',belt:'#2a1f1c',glove:BONE2,helm:'#5e5458',helmD:'#3a3036',helmL:'#8a7e80',
  shield:'#3a2a2e',shieldD:'#241a1e',shieldL:'#54404a',rim:'#6a5a50',blade:'#8a8f9a',bladeD:'#5a5e68',grip:'#2a1f1c',sheath:'#241a1e'};
const MY_KN={D:false,steel:'#d3dae5',steelD:'#9aa3b2',steelDD:'#68728a',steelL:'#f8fafd',tab:'#e2c25c',tabD:'#b08a2e',tabL:'#f8e08a',mark:'#c8443a',markD:'#8c2a26',
  plume:'#d1483b',plumeD:'#8c2a26',plumeL:'#f48a72',belt:'#5a3420',gold:'#e2b84d',blade:'#eef2f7',bladeD:'#a9b3c2',grip:'#5a3420',slit:'#1b1020'};
const MY_KND={D:true,steel:'#4a4553',steelD:'#34303b',steelDD:'#1f1b24',steelL:'#8c88a0',tab:'#1f1a22',tabD:'#0f0b10',tabL:'#3a3240',mark:BONE2,markD:'#6a6458',
  plume:'rgba(120,180,255,.85)',plumeD:'rgba(60,110,220,.8)',plumeL:'rgba(220,240,255,.95)',belt:'#241a1e',gold:'#6a6070',blade:'#9aa0ad',bladeD:'#5a5e6a',grip:'#241a1e',slit:'#0e0608'};

/* ---------- the parts every man shares ---------- */
/* the pose of the legs and the body: walking (a), a step into the blow (lunge), the bob */
function my_pose(a,t,lunge){const walk=a!==0,sw=Math.sin(a),bob=walk?Math.abs(sw)*1.2-.3:Math.sin(t*2.2)*.25;
  const hip=-15+bob,sho=-31.6+bob*.9,L=[],B=[];
  for(const g of[[-2.6,Math.PI],[2.4,0]]){const x0=g[0],ph=g[1],st=walk?Math.sin(a+ph)*5.2:(ph?-.6:.8)+(ph?0:lunge*3),lift=walk?Math.max(0,Math.cos(a+ph))*2.2:0,fx=x0+st,fy=-lift,hx=x0*.4+lunge*.6,kn=rl_ik(hx,hip,fx,fy-2.2,7.6,6.8,1,0);L.push([hx,hip,kn[0],kn[1],fx,fy-2.2]);B.push([fx,fy])}
  return{walk,sw,bob,hip,sho,L,B,fl:walk?Math.cos(a)*1.6:Math.sin(t*1.7)*.5}}
/* two legs at once: outline and colour; the boots (h = how high they reach) */
function my_legs(c,Q,col,w){c.beginPath();for(const l of Q.L){c.moveTo(l[0],l[1]);c.lineTo(l[2],l[3]);c.lineTo(l[4],l[5])}rl_S(c,OUT,w+2.4);rl_S(c,col,w)}
function my_boots(c,Q,col,lit,h,toe){c.beginPath();for(const b of Q.B){const fx=b[0],fy=b[1];c.moveTo(fx-2.5,fy-h);c.lineTo(fx+1.9,fy-h-.2);c.lineTo(fx+2,fy-2.7);c.quadraticCurveTo(fx+5.2+toe,fy-2.5,fx+5.6+toe,fy-.4);c.lineTo(fx-2.7,fy);c.closePath()}fs(c,col,OUT,1.2);
  c.beginPath();for(const b of Q.B)rl_ml(c,b[0]-2.6,b[1]-h+.5,b[0]+2.2,b[1]-h+.3);rl_S(c,lit,1.3)}
/* a bare head in profile (local: the head's centre), the face to the right: neck, skull, ear, eye, brow, mouth; the hair behind */
function my_head(c,P,o){const D=P.D;o=o||{};
  c.beginPath();c.moveTo(-2.2,5.8);c.quadraticCurveTo(-5.3,3,-5.1,-1.4);c.quadraticCurveTo(-4.8,-6.6,1,-6.7);c.quadraticCurveTo(5.6,-6.5,6.2,-2.3);c.lineTo(8.1,.9);c.lineTo(6.4,1.6);
  c.quadraticCurveTo(6.9,4.3,4.5,5.4);c.quadraticCurveTo(1.6,6.1,.4,4.4);c.lineTo(.6,6.4);c.closePath();fs(c,P.skin,OUT,1.2);
  /* the shade along the jaw and the back of the neck */
  c.beginPath();c.moveTo(.4,4.4);c.quadraticCurveTo(1.6,6.1,4.5,5.4);c.quadraticCurveTo(5.4,4.6,5.6,3.6);c.quadraticCurveTo(3,4.8,1.4,2.6);c.closePath();c.moveTo(-2.2,5.8);c.quadraticCurveTo(-4.4,4,-4.8,1.6);c.lineTo(-3,2.6);c.lineTo(-.6,6.2);c.closePath();rl_F(c,D?'rgba(30,40,25,.35)':'rgba(150,70,40,.2)');
  if(!o.noHair){c.beginPath();c.moveTo(-5.3,-2.6);c.quadraticCurveTo(-5.7,2.4,-2.8,4.6);c.lineTo(-1.4,1.6);c.quadraticCurveTo(-1.6,-1.2,.2,-2.8);c.closePath();rl_F(c,P.hair)}
  ell(c,-.6,.3,1.3,1.8);fs(c,P.skin,OUT,.9);
  if(D){c.beginPath();c.ellipse(3.9,-1.5,1.5,1.7,0,0,TAU);rl_F(c,'#1b0b0e');zeye(c,4.1,-1.5,.75);rl_lines(c,[4.6,3.4,6.2,3.1],OUT,1);
    if(o.rot){rl_ells(c,[[1.6,2.6,1.1,.8,.3],[-3,-2.2,.9,.7]],ROT2)}}
  else{c.beginPath();c.ellipse(4.1,-1.6,.95,1.15,0,0,TAU);rl_F(c,'#2b1a12');c.beginPath();c.ellipse(4.4,-1.95,.36,.36,0,0,TAU);rl_F(c,'#fff6e6');
    rl_lines(c,[2.7,-3.3,5.5,-3.5,4.8,3,6.2,2.8],o.brow||'#4a2a14',.9)}}

/* ---------- the levy (the drowned when D): a quilted gambeson, a dagged hood, a kettle hat, a spear in both hands ---------- */
function my_levy(c,a,k,t,D){const P=D?MY_LVD:MY_LV;k=clamp(k||0,0,1);
  /* the spear: the far hand forward on the shaft (G), the near hand behind it; it rises upright at rest and drives forward in the thrust */
  const S=my_key(k,[[0,9.4,-25,-1.12,0],[.22,4.6,-23.6,-.42,-1.2],[.48,16,-24.4,-.1,2.6],[.7,12.6,-24,-.34,1.2],[1,9.4,-25,-1.12,0]]),lunge=S[3]>0?S[3]/2.6:0;
  const Q=my_pose(a,t,lunge),sho=Q.sho,hip=Q.hip,bob=Q.bob,tx=S[3]*.6;
  c.save();c.translate(tx,0);c.lineCap='round';c.lineJoin='round';
  const ang=S[2]+(Q.walk?Q.sw*.05:0),ca=Math.cos(ang),sa=Math.sin(ang),SF=[2,sho-.4],SN=[-1.6,sho+.9];
  const G=my_reach(SF[0],SF[1],S[0],S[1]+bob,13);let gap=7,N=[G[0]-ca*gap,G[1]-sa*gap];for(const g of[5.5,4,8.5]){if(Math.hypot(N[0]-SN[0],N[1]-SN[1])<=15.4)break;gap=g;N=[G[0]-ca*gap,G[1]-sa*gap]}
  /* the legs: trousers, the calves wrapped in cloth with the garters crossing, turnshoes */
  my_legs(c,Q,P.trous,4);
  c.beginPath();for(const l of Q.L)rl_ml(c,lerp(l[2],l[4],.12),lerp(l[3],l[5],.12),lerp(l[2],l[4],.92),lerp(l[3],l[5],.92));rl_S(c,P.wrap,3.6);
  {const g=[];for(const l of Q.L)for(const u of[.3,.55,.8]){const x=lerp(l[2],l[4],u),y=lerp(l[3],l[5],u);g.push(x-1.8,y-.8,x+1.8,y+.9)}rl_lines(c,g,P.wrapD,.8)}
  my_boots(c,Q,P.shoe,P.shoeL,4.4,-.4);
  /* the far arm (quilted sleeve) */
  my_arm(c,SF,G,6.7,6.5,-.2,1,P.gamD,3.4);
  /* the gambeson: quilted in lines both ways, a short skirt that swings, the shade on its right; a belt, a pouch and a knife */
  c.beginPath();c.moveTo(-6.6,sho+.6);c.quadraticCurveTo(-8.2,(sho+hip)/2,-6.8,hip+1);c.lineTo(-7.8-Q.fl*.8,hip+6.6);c.quadraticCurveTo(0,hip+8.2,7.6-Q.fl*.4,hip+6.2);c.lineTo(6.4,hip+1);
  c.quadraticCurveTo(8.2,(sho+hip)/2+1,6.6,sho+.8);c.quadraticCurveTo(0,sho-1.4,-6.6,sho+.6);c.closePath();fs(c,P.gam,OUT,1.5);
  c.beginPath();c.moveTo(1.8,sho);c.quadraticCurveTo(6.6,sho+.4,6.6,sho+.8);c.quadraticCurveTo(8.2,(sho+hip)/2+1,6.4,hip+1);c.lineTo(7.6-Q.fl*.4,hip+6.2);c.lineTo(2.4,hip+7.4);c.closePath();rl_F(c,D?'rgba(0,0,0,.2)':'rgba(70,40,10,.2)');
  {const q=[];for(const x of[-3.6,0,3.4])q.push(x-.3,sho+1.4,x+.2,hip-1.4);for(let y=sho+4;y<hip-1;y+=3.4)q.push(-6.4,y,6.6,y+.4);q.push(-4.4,hip+2,-5.4-Q.fl*.6,hip+6.4,0,hip+2,.2,hip+7,4.2,hip+2,5.2-Q.fl*.3,hip+6.4);rl_lines(c,q,P.gamD,.85)}
  if(!D)rl_lines(c,[-5.6,sho+2.4,-6.4,hip-2.2],P.gamL,1);
  else{rl_ells(c,[[-3.4,sho+7,1.4,1.1],[3,hip+4.6,1.2,.9]],'#1b1618');c.beginPath();c.moveTo(-7.8-Q.fl*.8,hip+6.6);for(let i=1;i<=7;i++)c.lineTo(-7.8-Q.fl*.8+i*2.2,hip+6.6+(i%2?2.4:.2));rl_S(c,OUT,1)}
  rr(c,-7,hip-2.4,14,3,1);fs(c,P.belt,OUT,1.1);rr(c,1.6,hip-2.6,2.8,3.4,.6);rl_F(c,P.buckle);
  rr(c,-8.4,hip-1.4,3.8,4.4,1.2);fs(c,P.pouch,OUT,1);rl_lines(c,[-4.6,hip+.6,-5.6,hip+5.4],OUT,2.4);rl_lines(c,[-4.6,hip+.6,-5.6,hip+5.4],D?BONE2:'#6b4526',1.2);
  /* the hood's cape over the shoulders, dagged at the hem (rags and weed in the dark) */
  const hx=2.2,hy=sho-6.2;
  c.beginPath();c.moveTo(hx-9,hy+6);c.quadraticCurveTo(hx-10.6,hy+9.6,hx-9.8,hy+12.4);
  for(let i=0;i<6;i++){const x0=hx-9.8+i*3.1,y0=hy+12.6+i*.05;c.quadraticCurveTo(x0+1.55,y0+(D?3.4:2.6),x0+3.1,y0)}
  c.quadraticCurveTo(hx+10,hy+8.6,hx+5.8,hy+4.6);c.quadraticCurveTo(hx-1,hy+3.4,hx-9,hy+6);c.closePath();fs(c,P.hood,OUT,1.4);
  rl_lines(c,[hx-5.6,hy+7.4,hx-6.2,hy+12,hx-1.4,hy+7.6,hx-1.6,hy+12.8,hx+3.6,hy+7,hx+4.4,hy+11.8],P.hoodD,.9);if(!D)rl_lines(c,[hx-8.2,hy+7,hx-8.8,hy+11],P.hoodL,1);
  /* the head and the kettle hat: an iron dome, a broad brim with its rivets, the brim's shadow on the face */
  c.save();c.translate(hx,hy);my_head(c,P,{rot:true});
  c.beginPath();c.moveTo(-.6,-2.4);c.lineTo(7.2,-2.6);c.lineTo(6.6,-.8);c.quadraticCurveTo(3,-.4,-.2,-.2);c.closePath();rl_F(c,D?'rgba(0,0,0,.3)':'rgba(70,30,20,.28)');
  c.beginPath();c.moveTo(-5.8,-3.2);c.bezierCurveTo(-5.8,-10.6,7.4,-10.8,7.2,-3.4);c.closePath();fs(c,P.hat,OUT,1.3);
  c.beginPath();c.moveTo(1.8,-9.3);c.quadraticCurveTo(7.3,-8.4,7.2,-3.4);c.lineTo(3.4,-3.3);c.quadraticCurveTo(4.2,-7,1.8,-9.3);c.closePath();rl_F(c,D?'rgba(0,0,0,.3)':'rgba(30,30,60,.24)');
  c.beginPath();c.arc(.7,-3.4,5.6,Math.PI*1.12,Math.PI*1.5);rl_S(c,P.hatL,1.1);
  c.beginPath();c.moveTo(-9.2,-2.2);c.quadraticCurveTo(.6,-4.9,10.6,-2.6);c.lineTo(10.8,-1.4);c.quadraticCurveTo(.6,-3,-9.4,-1);c.closePath();fs(c,P.hat,OUT,1.2);
  rl_lines(c,[-8.6,-2.1,1,-3.9],P.hatL,.8);rl_ells(c,[[-3.4,-3.6,.5],[.8,-4,.5],[5,-3.8,.5]],P.hatD);
  if(D){/* weed hanging off the brim, slime running down */rl_lines(c,[-8.4,-1.6,-9,2.4,-8.6,4.6,-8.2,6.8,9.6,-2,10.4,1.4],'#3f6b4c',1.2);c.beginPath();c.moveTo(-5.8,-4.4);c.quadraticCurveTo(-2,-3.2,1,-4.6);rl_S(c,'#5b7a3e',1)}
  c.restore();
  /* the spear: an ash shaft with a pale lit edge, a binding at the socket, a leaf-shaped head (rusted in the dark) */
  {const B0=[G[0]-ca*20,G[1]-sa*20],T0=[G[0]+ca*21,G[1]+sa*21],T1=[G[0]+ca*29.4,G[1]+sa*29.4],px=-sa,py=ca;
    c.beginPath();rl_ml(c,B0[0],B0[1],T0[0],T0[1]);rl_S(c,OUT,3.4);rl_S(c,P.shaft,1.9);
    c.beginPath();rl_ml(c,B0[0]+px*.5+ca*2,B0[1]+py*.5+sa*2,T0[0]+px*.5-ca*3,T0[1]+py*.5-sa*3);rl_S(c,P.shaftL,.6);
    poly(c,[T0[0]-px*1.1,T0[1]-py*1.1,T0[0]+ca*3.4-px*2.2,T0[1]+sa*3.4-py*2.2,T1[0],T1[1],T0[0]+ca*3.4+px*2.2,T0[1]+sa*3.4+py*2.2,T0[0]+px*1.1,T0[1]+py*1.1]);fs(c,P.head,OUT,1);
    c.beginPath();rl_ml(c,T0[0]+ca*1.2,T0[1]+sa*1.2,T1[0]-ca*1.4,T1[1]-sa*1.4);rl_S(c,D?'#5a4038':'#ffffff',.7);
    c.beginPath();rl_ml(c,T0[0]-ca*.6,T0[1]-sa*.6,T0[0]-ca*2.4,T0[1]-sa*2.4);rl_S(c,OUT,3.4);rl_S(c,P.bind,2);
    if(D){c.beginPath();rl_ml(c,T0[0]-ca*2,T0[1]-sa*2,T0[0]-ca*2+px*2.4,T0[1]-sa*2+py*4.6);rl_S(c,'#3f6b4c',1.1)}
    if(k>.3&&k<.62)my_swish(c,G[0]-ca*4,G[1]-sa*4,30,ang-.14,ang+.04,D,1-Math.abs(k-.46)/.16)}
  /* the hands: the far one round the shaft, the near arm and hand behind it */
  ell(c,G[0],G[1],2.1,2.1);fs(c,P.skin,OUT,1);
  {const E=my_arm(c,SN,N,8,7.6,-.7,1,P.gam,3.8);if(!D){c.beginPath();rl_ml(c,lerp(SN[0],E[0],.2),lerp(SN[1],E[1],.2)-.9,lerp(SN[0],E[0],.85),lerp(SN[1],E[1],.85)-.9);rl_S(c,'rgba(255,255,255,.18)',1)}
    ell(c,N[0],N[1],2.2,2.2);fs(c,P.skin,OUT,1);if(D)my_drip(c,N[0]-.4,N[1]+1.6,2.6+Math.sin(t*2.6)*.8,.8)}
  if(D){my_drip(c,-6.2,hip+7.4,3+Math.sin(t*2)*1.2,.9);my_drip(c,4.6,hip+7.6,2.4+Math.sin(t*2.4+1)*1,.9);my_drip(c,hx+10.2,hy-1.4,2+Math.sin(t*1.7)*.8,.7)}
  c.restore()}

/* ---------- the man-at-arms (a dead man-at-arms when D): mail, a surcoat, a nasal helm over a coif, a big heater shield, an arming sword ---------- */
function my_arms(c,a,k,t,D){const P=D?MY_MAD:MY_MA;k=clamp(k||0,0,1);
  /* the sword hand H and the blade's angle: the guard, raised over the shoulder, the blow over the shield, the follow-through */
  const S=my_key(k,[[0,2.6,-24.6,-2.02,0],[.28,-4.6,-37,-2.6,-.6],[.5,11.4,-27,-.2,1.6],[.64,10.4,-19,.6,1.2],[1,2.6,-24.6,-2.02,0]]),lunge=Math.max(0,S[3])/1.6;
  const Q=my_pose(a,t,lunge),sho=Q.sho,hip=Q.hip,bob=Q.bob;
  c.save();c.translate(S[3]*.7,0);c.lineCap='round';c.lineJoin='round';
  const SF=[2,sho-.4],SN=[-1.6,sho+.9],H=my_reach(SN[0],SN[1],S[0],S[1]+bob,15.4),ang=S[2],ca=Math.cos(ang),sa=Math.sin(ang),F=my_reach(SF[0],SF[1],8.8+lunge*1.4,-21.6+bob,13);
  /* the scabbard on the far hip, behind the legs */
  c.beginPath();rl_ml(c,-3,hip+.6,-11.4-Q.fl*.4,hip+10.6);rl_S(c,OUT,3.6);rl_S(c,P.sheath,2);rl_ells(c,[[-11.4-Q.fl*.4,hip+10.6,1.1]],P.gold);
  /* hose and riding boots */
  my_legs(c,Q,P.hose,4);my_boots(c,Q,P.boot,P.bootL,8.2,-.2);if(D){c.beginPath();for(const l of Q.L)rl_ml(c,l[2]+.3,l[3]+.6,lerp(l[2],l[4],.45),lerp(l[3],l[5],.45));rl_S(c,BONE2,1.3)}
  /* the far arm in its mail sleeve */
  my_arm(c,SF,F,6.7,6.5,-.3,1,P.mailD,3.6);
  /* the mail hauberk to the knee, its rings; the surcoat over it with the chevron; the belt */
  c.beginPath();c.moveTo(-6.8,sho+.6);c.quadraticCurveTo(-8.4,(sho+hip)/2,-7,hip+1);c.lineTo(-8-Q.fl*.6,hip+7);c.lineTo(7.8-Q.fl*.3,hip+6.6);c.lineTo(6.6,hip+1);c.quadraticCurveTo(8.4,(sho+hip)/2+1,6.8,sho+.8);c.quadraticCurveTo(0,sho-1.4,-6.8,sho+.6);c.closePath();fs(c,P.mail,OUT,1.5);
  {c.beginPath();for(let y=sho+1.6,r=0;y<hip+6.6;y+=1.7,r++){const w=y>hip?7.6:7;for(let x=-w+(r%2)*.9;x<w;x+=1.8){c.moveTo(x+.7,y);c.arc(x,y,.7,0,Math.PI)}}rl_S(c,P.mailD,.55)}
  c.beginPath();c.moveTo(-5.6,sho+.4);c.lineTo(5.2,sho+.4);c.quadraticCurveTo(6.4,(sho+hip)/2,6,hip+1);c.lineTo(6.6-Q.fl*.3,hip+6.4);c.lineTo(1.2,hip+6.8);c.lineTo(.6,hip+2.4);c.lineTo(-.6,hip+6.9);c.lineTo(-6.6-Q.fl*.6,hip+6.6);c.lineTo(-6,hip+1);c.quadraticCurveTo(-6.8,(sho+hip)/2,-5.6,sho+.4);c.closePath();fs(c,P.coat,OUT,1.4);
  c.beginPath();c.moveTo(1.6,sho+.4);c.lineTo(5.2,sho+.4);c.quadraticCurveTo(6.4,(sho+hip)/2,6,hip+1);c.lineTo(6.6-Q.fl*.3,hip+6.4);c.lineTo(1.2,hip+6.8);c.closePath();rl_F(c,'rgba(10,20,50,.25)');
  if(D){c.beginPath();c.moveTo(-6.6-Q.fl*.6,hip+6.6);for(let i=1;i<=6;i++)c.lineTo(-6.6-Q.fl*.6+i*2.1,hip+6.6+(i%2?2.4:-.2));rl_S(c,OUT,1);rl_lines(c,[-3.6,sho+4,2.8,sho+3.2,-3.8,sho+6.6,3,sho+6,-3.6,sho+9.2,2.6,sho+8.8],BONE2,1.2)}
  else{poly(c,[-5,sho+9.4,0,sho+4.6,5,sho+9.4,5,sho+12.2,0,sho+7.4,-5,sho+12.2]);fs(c,P.gold,OUT,.8);rl_lines(c,[-4.8,sho+2,-5.4,hip-2],P.coatL,1)}
  rr(c,-7.2,hip-2.4,14.4,3,1);fs(c,P.belt,OUT,1.1);rr(c,1.4,hip-2.6,2.8,3.4,.6);rl_F(c,P.gold);
  /* the mail coif and the nasal helm: a conical steel cap with a brow band and the nose guard; a moustache (a skull in the dark) */
  const hx=2.2,hy=sho-6.2,blBack=Math.cos(ang)<-.35;
  c.save();c.translate(hx,hy);
  c.beginPath();c.moveTo(-6.4,8.2);c.quadraticCurveTo(-7.4,1,-5.6,-3.6);c.lineTo(6.6,-3.4);c.lineTo(6.4,-1.8);c.quadraticCurveTo(2,-1.2,1.6,2.2);c.quadraticCurveTo(2.6,5.4,5.8,5.4);c.quadraticCurveTo(7.4,7.8,5.6,9);c.quadraticCurveTo(0,10,-6.4,8.2);c.closePath();fs(c,P.mail,OUT,1.3);
  {c.beginPath();for(const r of[[-5.2,-1,-.4],[-5.6,1.4,0],[-5.8,3.8,.4],[-5.6,6.2,5.2],[-5,8.4,4.4]]){for(let x=r[0];x<r[2];x+=1.7){c.moveTo(x+.7,r[1]);c.arc(x,r[1],.7,0,Math.PI)}}rl_S(c,P.mailD,.55)}
  c.save();c.beginPath();c.moveTo(1.8,-2.4);c.lineTo(9,-2.4);c.lineTo(9,6);c.lineTo(2.4,6);c.quadraticCurveTo(1.4,2.6,1.8,-2.4);c.closePath();c.clip();my_head(c,P,{noHair:true});c.restore();
  if(!D){c.beginPath();c.moveTo(4.4,3);c.quadraticCurveTo(6.2,2.2,7.2,3.6);c.quadraticCurveTo(6,3.2,4.6,3.8);c.closePath();rl_F(c,P.hair)}
  c.beginPath();c.moveTo(-6,-2.6);c.quadraticCurveTo(-5.2,-8.6,1.2,-11.4);c.quadraticCurveTo(5.6,-8.8,7.2,-2.8);c.closePath();fs(c,P.helm,OUT,1.3);
  c.beginPath();c.moveTo(1.2,-11.4);c.quadraticCurveTo(5.6,-8.8,7.2,-2.8);c.lineTo(3.2,-2.7);c.quadraticCurveTo(3.4,-7.6,1.2,-11.4);c.closePath();rl_F(c,D?'rgba(0,0,0,.3)':'rgba(30,30,70,.22)');
  c.beginPath();c.moveTo(-4.6,-3.8);c.quadraticCurveTo(-3.6,-8.4,.6,-10.6);rl_S(c,P.helmL,1.1);
  rr(c,-6.4,-4.2,13.8,2.4,.8);fs(c,P.helm,OUT,1.1);rl_ells(c,[[-3.8,-3,.45],[0,-3,.45],[3.8,-3,.45]],P.helmD);
  poly(c,[5.8,-2,7.4,-2,7.8,2.2,6.6,2.6]);fs(c,P.helm,OUT,.9);
  if(D){rl_lines(c,[-5,-6,-2.4,-4.4],'#6a4a3a',1.2)}
  c.restore();
  /* the sword: an arming sword with a gold cross and pommel; it passes behind the head while raised */
  const sword=()=>{const px=-sa,py=ca,b0=[H[0]+ca*2.6,H[1]+sa*2.6],b1=[H[0]+ca*18.6,H[1]+sa*18.6],tp=[H[0]+ca*21.2,H[1]+sa*21.2];
    poly(c,[b0[0]+px*1.3,b0[1]+py*1.3,b1[0]+px*.95,b1[1]+py*.95,tp[0],tp[1],b1[0]-px*.95,b1[1]-py*.95,b0[0]-px*1.3,b0[1]-py*1.3]);fs(c,P.blade,OUT,1);
    c.beginPath();rl_ml(c,b0[0]+ca*.8,b0[1]+sa*.8,b1[0]-ca*2,b1[1]-sa*2);rl_S(c,P.bladeD,.7);
    if(D){c.beginPath();rl_ml(c,b1[0]-ca*5+px*.6,b1[1]-sa*5+py*.6,b1[0]-ca*3.6+px*1.2,b1[1]-sa*3.6+py*1.2);rl_S(c,OUT,1)}
    c.beginPath();rl_ml(c,H[0]-ca*2.4,H[1]-sa*2.4,H[0]+ca*1.6,H[1]+sa*1.6);rl_S(c,OUT,3.4);rl_S(c,P.grip,2);
    c.beginPath();rl_ml(c,H[0]+ca*2.2+px*3.6,H[1]+sa*2.2+py*3.6,H[0]+ca*2.2-px*3.6,H[1]+sa*2.2-py*3.6);rl_S(c,OUT,3.2);rl_S(c,P.gold,1.7);
    ell(c,H[0]-ca*3.2,H[1]-sa*3.2,1.5,1.5);fs(c,P.gold,OUT,.9);
    if(k>.3&&k<.66)my_swish(c,SN[0],SN[1]+2,22,ang-.9,ang,D,1-Math.abs(k-.48)/.18)};
  if(blBack)sword();
  /* the shield on the far arm, held before him: a heater of planks faced in blue, a gold rim, a gold chevron (a skull on a cracked black shield in the dark) */
  {const cx=F[0]+1.6,cy=F[1]-1.6;c.save();c.translate(cx,cy);c.rotate(-.06+lunge*.08);c.scale(.9,1);
    const shp=()=>{c.beginPath();c.moveTo(-7.6,-9.6);c.quadraticCurveTo(0,-11,7.6,-9.6);c.lineTo(7.6,.8);c.quadraticCurveTo(6.6,8,0,12.2);c.quadraticCurveTo(-6.6,8,-7.6,.8);c.closePath()};
    c.save();c.translate(-1.4,.3);shp();fs(c,D?'#1c1418':P.shieldD,OUT,1.4);c.restore();
    shp();fs(c,P.shield,OUT,1.6);
    c.beginPath();c.moveTo(.8,-10.4);c.quadraticCurveTo(5.4,-10.3,7.6,-9.6);c.lineTo(7.6,.8);c.quadraticCurveTo(6.6,8,0,12.2);c.lineTo(.8,-10.4);c.closePath();rl_F(c,D?'rgba(0,0,0,.25)':'rgba(10,20,60,.22)');
    c.save();c.scale(.82,.82);shp();rl_S(c,P.rim,1.5);c.restore();
    if(D){tB_skulls(c,[[0,1.4,1.25]]);rl_lines(c,[4.2,-10,2,-4,3.2,0,2,-4,-1.4,-5.8],OUT,1.1)}
    else{poly(c,[-5.8,2,0,-4.2,5.8,2,5.8,5.6,0,-.6,-5.8,5.6]);fs(c,P.rim,OUT,.9);rl_lines(c,[-6.2,-7.8,-1.8,-8.9],P.shieldL,1.3);rl_ells(c,[[-5.2,-7.6,.55],[5.2,-7.6,.55],[0,8.6,.55]],P.rim)}
    c.restore()}
  if(!blBack)sword();
  /* the near arm in mail, the gloved hand on the grip */
  {const E=my_arm(c,SN,H,8,7.6,-.6,1,P.mail,3.8);c.beginPath();rl_ml(c,lerp(SN[0],E[0],.2),lerp(SN[1],E[1],.2)-.9,lerp(SN[0],E[0],.85),lerp(SN[1],E[1],.85)-.9);rl_S(c,D?'rgba(0,0,0,.2)':'rgba(255,255,255,.3)',1);
    if(!D){c.beginPath();rl_ml(c,SN[0]-1.8,SN[1]-.6,SN[0]+2.6,SN[1]-.8);rl_S(c,OUT,3.6);rl_S(c,P.coat,2.2)}
    ell(c,H[0],H[1],2.2,2.2);fs(c,P.glove,OUT,1)}
  c.restore()}

/* ---------- the knight (a wight when D): plate, a gold tabard with a red cross, a great helm with a plume, a longsword in both hands ---------- */
function my_knight(c,a,k,t,D){const P=D?MY_KND:MY_KN;k=clamp(k||0,0,1);
  /* the grip: the near hand by the cross (H), the far hand by the pommel; the guard, the sword over the shoulder, the great blow, the follow-through */
  const S=my_key(k,[[0,9.2,-23.2,-1.02,0],[.28,-2.6,-37.4,-2.62,-.8],[.5,12.6,-28.6,-.24,2],[.66,10.6,-19.6,.66,1.4],[1,9.2,-23.2,-1.02,0]]),lunge=Math.max(0,S[3])/2;
  c.save();c.scale(1.06,1.06);
  const Q=my_pose(a,t,lunge),sho=Q.sho,hip=Q.hip,bob=Q.bob;
  c.translate(S[3]*.7,0);c.lineCap='round';c.lineJoin='round';
  const SF=[2,sho-.4],SN=[-1.6,sho+.9],ang=S[2],ca=Math.cos(ang),sa=Math.sin(ang),H=my_reach(SN[0],SN[1],S[0],S[1]+bob,15.4),F=[H[0]-ca*4.4,H[1]-sa*4.4],Fr=my_reach(SF[0],SF[1],F[0],F[1],13.6);
  /* plate legs: the cuisses, knee cops with their wings, greaves, pointed sabatons */
  my_legs(c,Q,P.steelD,4.6);
  c.beginPath();for(const l of Q.L){rl_ml(c,lerp(l[0],l[2],.2)-.6,lerp(l[1],l[3],.2),lerp(l[0],l[2],.85)-.6,lerp(l[1],l[3],.85));rl_ml(c,lerp(l[2],l[4],.2)-.6,lerp(l[3],l[5],.2),lerp(l[2],l[4],.8)-.6,lerp(l[3],l[5],.8))}rl_S(c,P.steelL,1.1);
  rl_ells(c,Q.L.map(l=>[l[2]+.4,l[3],2.6,2.2]),P.steel,OUT,1.1);rl_ells(c,Q.L.map(l=>[l[2]-.4,l[3]-.5,.9,.8]),P.steelL);
  my_boots(c,Q,P.steelD,P.steelL,5.4,1.2);c.beginPath();for(const b of Q.B){rl_ml(c,b[0]-2.2,b[1]-3,b[0]+2.6,b[1]-3.1);rl_ml(c,b[0]+2.4,b[1]-1.6,b[0]+5.6,b[1]-.9)}rl_S(c,P.steelDD,.8);
  /* the far arm in plate */
  my_arm(c,SF,Fr,6.9,6.8,-.3,1,P.steelDD,3.8);
  /* the breastplate under the tabard (at the arm hole and the neck), the tabard: gold, a red cross, split at the skirt, swinging */
  c.beginPath();c.moveTo(-7.4,sho+.8);c.quadraticCurveTo(-9,(sho+hip)/2,-7.4,hip+1);c.lineTo(7.2,hip+1);c.quadraticCurveTo(9,(sho+hip)/2+1,7.4,sho+1);c.quadraticCurveTo(0,sho-1.6,-7.4,sho+.8);c.closePath();fs(c,P.steel,OUT,1.5);
  c.beginPath();c.moveTo(-6,sho+.2);c.lineTo(5,sho+.2);c.quadraticCurveTo(6.8,(sho+hip)/2,6.4,hip+.6);c.lineTo(7.4-Q.fl*.3,hip+8.4);c.lineTo(1.4,hip+8.8);c.lineTo(.8,hip+2.6);c.lineTo(-.4,hip+8.8);c.lineTo(-7.4-Q.fl*.8,hip+8.4);c.lineTo(-6.6,hip+.6);c.quadraticCurveTo(-7.4,(sho+hip)/2,-6,sho+.2);c.closePath();fs(c,P.tab,OUT,1.4);
  c.beginPath();c.moveTo(1.8,sho+.2);c.lineTo(5,sho+.2);c.quadraticCurveTo(6.8,(sho+hip)/2,6.4,hip+.6);c.lineTo(7.4-Q.fl*.3,hip+8.4);c.lineTo(1.4,hip+8.8);c.closePath();rl_F(c,D?'rgba(0,0,0,.3)':'rgba(120,70,10,.22)');
  if(D){c.beginPath();c.moveTo(-7.4-Q.fl*.8,hip+8.4);for(let i=1;i<=7;i++)c.lineTo(-7.4-Q.fl*.8+i*2.1,hip+8.4+(i%2?2.6:-.4));rl_S(c,OUT,1.1);
    c.beginPath();rl_ml(c,-.6,sho+3.4,-.6,sho+12);rl_ml(c,-4,sho+6.6,2.8,sho+6.6);rl_S(c,OUT,3.2);rl_S(c,P.mark,1.6)}
  else{c.beginPath();rl_ml(c,-.6,sho+2.8,-.6,sho+12.6);rl_ml(c,-4.6,sho+6.6,3.4,sho+6.6);rl_S(c,OUT,4);rl_S(c,P.mark,2.4);rl_lines(c,[-5,sho+1.6,-5.8,hip-1.6,-6,hip+2.4,-6.8-Q.fl*.7,hip+7.6],P.tabL,1);rl_lines(c,[3.4,sho+1.4,4,hip-2],P.tabD,.9)}
  rr(c,-7.6,hip-2.2,15.2,3,1);fs(c,P.belt,OUT,1.1);rl_ells(c,[[-4.4,hip-.7,.8],[-1.2,hip-.7,.8],[2,hip-.7,.8],[5.2,hip-.7,.8]],P.gold);
  /* the gorget and the great helm: a lit side and a shaded front, the brow band, the eye slit and the cross (gold), breaths; the plume */
  const hx=2.2,hy=sho-6.8,blBack=Math.cos(ang)<-.35;
  rr(c,hx-6,sho-2.6,12.4,3.4,1.4);fs(c,P.steelD,OUT,1.1);
  c.save();c.translate(hx,hy);
  {const sway=Math.sin(t*3.1)*1.2+(Q.walk?Math.cos(a*2)*.9:0),tx=-17.4+sway,ty=-6.4+sway*.4,fl=D?.8+.2*Math.sin(t*9):1;
    if(D)glow(c,-7,-12,9,'90,160,255',.3+.15*Math.sin(t*6));
    c.beginPath();c.moveTo(1.6,-8.4);c.bezierCurveTo(.6,-19.6*fl,-12,-19.4*fl,tx,ty);c.quadraticCurveTo(-14.6,-8.4,-13.2,-5.6);c.quadraticCurveTo(-12,-8.8,-9.8,-7.4);c.quadraticCurveTo(-8.4,-10,-6.2,-8.4);c.quadraticCurveTo(-4.6,-10.6,-2.4,-8.6);c.closePath();
    fs(c,P.plume,D?'rgba(40,80,180,.9)':OUT,1.3);
    c.beginPath();c.moveTo(.2,-10.6);c.bezierCurveTo(-1.4,-17*fl,-9.8,-17*fl,tx+2.4,ty-2.4);rl_S(c,P.plumeL,1.2);c.beginPath();c.moveTo(-3.4,-10.4);c.quadraticCurveTo(-8.6,-13.6,-12.6,-9);c.moveTo(-6.6,-9.6);c.quadraticCurveTo(-11,-11.4,-14.8,-7.6);rl_S(c,P.plumeD,.9)}
  c.beginPath();c.moveTo(-5.8,6);c.lineTo(-6.4,-4.6);c.quadraticCurveTo(-6.2,-8.6,-1.6,-8.8);c.lineTo(4.4,-8.8);c.quadraticCurveTo(7.6,-8.6,7.8,-5.2);c.lineTo(8.4,5);c.quadraticCurveTo(1.4,7.6,-5.8,6);c.closePath();fs(c,P.steel,OUT,1.4);
  c.beginPath();c.moveTo(4,-8.8);c.quadraticCurveTo(7.6,-8.6,7.8,-5.2);c.lineTo(8.4,5);c.quadraticCurveTo(6.4,5.8,4.6,6.2);c.closePath();rl_F(c,D?'rgba(0,0,0,.35)':'rgba(40,50,95,.22)');
  rl_lines(c,[-4.4,-6.6,-4.6,3.6,-3.6,-8,1.8,-8.2],P.steelL,1.1);
  c.beginPath();c.moveTo(-6.3,-4.6);c.quadraticCurveTo(1,-5.6,7.9,-4.8);rl_S(c,OUT,2.8);rl_S(c,P.gold,1.4);
  rr(c,.8,-3.2,7.8,1.9,.8);rl_F(c,P.slit);c.beginPath();rl_ml(c,4.6,-3.6,4.6,5.6);rl_S(c,OUT,2.8);rl_S(c,P.gold,1.4);
  rl_ells(c,[[6.2,.8,.42],[7.3,.8,.42],[6.2,2.4,.42],[7.3,2.4,.42],[6.2,4,.42]],P.slit);
  if(D){const f=.7+.3*Math.sin(t*7);glow(c,4.6,-2.2,9,'90,160,255',.9*f);rr(c,1.2,-2.9,7,1.3,.6);rl_F(c,`rgba(170,220,255,${.8*f})`)}
  c.restore();
  /* the longsword: a long blade with a fuller, a down-turned cross, a long grip, a wheel pommel (gold) */
  const sword=()=>{const px=-sa,py=ca,b0=[H[0]+ca*2.6,H[1]+sa*2.6],b1=[H[0]+ca*25,H[1]+sa*25],tp=[H[0]+ca*28.4,H[1]+sa*28.4];
    if(D)glow(c,(b0[0]+tp[0])/2,(b0[1]+tp[1])/2,14,'90,160,255',.3);
    poly(c,[b0[0]+px*1.5,b0[1]+py*1.5,b1[0]+px*1.05,b1[1]+py*1.05,tp[0],tp[1],b1[0]-px*1.05,b1[1]-py*1.05,b0[0]-px*1.5,b0[1]-py*1.5]);fs(c,P.blade,OUT,1);
    c.beginPath();rl_ml(c,b0[0]+ca*.6,b0[1]+sa*.6,b1[0]-ca*4,b1[1]-sa*4);rl_S(c,P.bladeD,.8);
    c.beginPath();rl_ml(c,H[0]-ca*6.8,H[1]-sa*6.8,H[0]+ca*1.6,H[1]+sa*1.6);rl_S(c,OUT,3.6);rl_S(c,P.grip,2.2);
    c.beginPath();c.moveTo(H[0]+ca*1.2+px*4.6,H[1]+sa*1.2+py*4.6);c.lineTo(H[0]+ca*2.2+px*4,H[1]+sa*2.2+py*4);c.lineTo(H[0]+ca*2.2-px*4,H[1]+sa*2.2-py*4);c.lineTo(H[0]+ca*1.2-px*4.6,H[1]+sa*1.2-py*4.6);rl_S(c,OUT,3.2);rl_S(c,P.gold,1.7);
    ell(c,H[0]-ca*7.6,H[1]-sa*7.6,1.8,1.8);fs(c,P.gold,OUT,1);
    if(k>.3&&k<.68)my_swish(c,SN[0]+1,SN[1]+1,27,ang-1,ang,D,1-Math.abs(k-.49)/.19)};
  if(blBack)sword();
  ell(c,Fr[0],Fr[1],2.3,2.3);fs(c,P.steelD,OUT,1);
  if(!blBack)sword();
  /* the near arm: the pauldron's lames over the shoulder, the couter at the elbow, the gauntlet */
  {const E=my_arm(c,SN,H,8,7.6,-.6,1,P.steel,4.2);c.beginPath();rl_ml(c,lerp(SN[0],E[0],.25),lerp(SN[1],E[1],.25)-1,lerp(E[0],H[0],.7),lerp(E[1],H[1],.7)-1);rl_S(c,P.steelL,1);
    ell(c,E[0],E[1],2.4,2.2);fs(c,P.steel,OUT,1.1);
    c.beginPath();c.moveTo(SN[0]-4.6,SN[1]+3);c.quadraticCurveTo(SN[0]-5.2,SN[1]-3.6,SN[0]+.6,SN[1]-4.2);c.quadraticCurveTo(SN[0]+5.4,SN[1]-3.4,SN[0]+4.8,SN[1]+2.4);c.quadraticCurveTo(SN[0],SN[1]+.8,SN[0]-4.6,SN[1]+3);c.closePath();fs(c,P.steel,OUT,1.3);
    c.beginPath();c.moveTo(SN[0]-4.4,SN[1]+1);c.quadraticCurveTo(SN[0],SN[1]-1.4,SN[0]+4.8,SN[1]+.4);rl_S(c,P.steelDD,.9);c.beginPath();c.moveTo(SN[0]-3.4,SN[1]-1.6);c.quadraticCurveTo(SN[0]-1.6,SN[1]-3.6,SN[0]+1.6,SN[1]-3.4);rl_S(c,P.steelL,1.1);
    ell(c,H[0],H[1],2.5,2.4);fs(c,P.steelD,OUT,1.1)}
  c.restore()}

TROOP_ART.levy=function(c,a,k,t){my_levy(c,a||0,k||0,t||0,false)};
TROOP_ART.arms=function(c,a,k,t){my_arms(c,a||0,k||0,t||0,false)};
TROOP_ART.knight=function(c,a,k,t){my_knight(c,a||0,k||0,t||0,false)};
DTROOP_ART.levy=function(c,a,k,t){my_levy(c,a||0,k||0,t||0,true)};
DTROOP_ART.arms=function(c,a,k,t){my_arms(c,a||0,k||0,t||0,true)};
DTROOP_ART.knight=function(c,a,k,t){my_knight(c,a||0,k||0,t||0,true)};

/* ================= the yard ================= */
/* the yard's colours: living (K.D false) and hollowed */
const MY_YL={D:false,ground:'rgba(150,118,62,.42)',grass:'#5f9a34',grassL:'#8cc250',pale:'#a26c3c',paleD:'#74482a',paleL:'#d6a064',cut:'#efdaa8',cutD:'#b48c56',rope:'#d9c48a',ropeD:'#8f7a48',
  post:'#946238',postD:'#6b4426',postL:'#c08a52',canvas:'#ece0bf',canvasD:'#b39a6c',canvasL:'#fbf4de',seam:'#b29868',mud:'rgba(120,90,50,.32)',cord:'#7a6440',
  inside:'#2b1a14',light:'255,200,110',iron:'#4d566b',ironD:'#2e3340',ironL:'#9aa3b2',spear:'#d3dae5',shaft:'#9a7448',
  straw:'#e2c272',strawD:'#b8943e',strawL:'#f6e2a2',sack:'#cdb07c',sackD:'#9a8054',barrel:'#9a6438',barrelD:'#6a4024',barrelL:'#c8925a',water:'#6fb0d0',waterL:'#d6eef8',
  coal:'#d8542e',smoke:'215,212,208',fire:'255,150,60',flame:'#ff9a3c',flameL:'#ffe08a',f1:'#b8552f',f1D:'#86391c',f1L:'#dc7f50',mark:'#f3ecd9',gold:'#e2b84d',lamp:'#3f3b47',lampL:'#ffe08a'};
const MY_YD={D:true,ground:'rgba(110,8,14,.4)',grass:'#3a3036',grassL:'#4a4046',pale:'#4a3e3c',paleD:'#2c2428',paleL:'#6e5e58',cut:'#9a8e7a',cutD:'#5e5448',rope:'#6a5a48',ropeD:'#3a3028',
  post:'#3e3230',postD:'#241c1e',postL:'#62524c',canvas:'#5a4e48',canvasD:'#3a302e',canvasL:'#76665c',seam:'#2a2228',mud:'rgba(90,10,14,.35)',cord:'#6a5a48',
  inside:'#0e0608',light:'120,255,120',iron:'#2a2228',ironD:'#1a1418',ironL:'#6a6070',spear:'#8a8f9a',shaft:'#3a2a1c',
  straw:'#5a4a3e',strawD:'#3a2e28',strawL:'#7a6a5a',sack:'#4a3e38',sackD:'#2e2622',barrel:'#3e322c',barrelD:'#241c1a',barrelL:'#5e4e44',water:'#4a0a0e',waterL:'#9c1f24',
  coal:'#7fe06a',smoke:'70,90,70',fire:'120,255,120',flame:'#7fe06a',flameL:'#d8ffd0',f1:'#5e0a0e',f1D:'#3a0608',f1L:'#7a1a1c',mark:BONE,gold:BONE2,lamp:'#1c1820',lampL:'#d8ffd0',
  hide:'#c9a28a',hideD:'#94705e',hideL:'#e6c8b0',stitch:'#5a1418'};
function my_h(n){const s=Math.sin(n*12.9898+78.233)*43758.5453;return s-Math.floor(s)}

/* runs of sharpened stakes [x0,x1,n,height,more,seed,foot]: bark, a lit left edge, a shaded right one, the cut points lit and shaded (7 draws for any number) */
function my_stakes(c,K,runs,tips){const B=[],TL=[],TR=[],LI=[],SH=[],BK=[];
  for(const r of runs){const w=(r[1]-r[0])/r[2],fy=r[6]||0;for(let i=0;i<r[2];i++){const s=r[5]+i,x0=r[0]+i*w+.15,x1=x0+w-.3,xm=(x0+x1)/2,h=r[3]+my_h(s)*r[4],ln=(my_h(s*3.1)-.5)*.9,y0=fy+2+my_h(s*1.7)*.8,ty=fy-h,tp=ty-3.4-my_h(s*2.3)*1.6;
    B.push([x0,y0,x0+ln,ty,xm+ln,tp,x1+ln,ty,x1,y0]);TL.push([x0+ln,ty,xm+ln,tp,xm+ln-.2,ty+1.5]);TR.push([xm+ln-.2,ty+1.5,xm+ln,tp,x1+ln,ty]);
    LI.push(x0+.9,y0-1.2,x0+ln+.9,ty+.5);SH.push([x1-1.3,y0,x1+ln-1.3,ty+.8,x1+ln,ty,x1,y0]);
    const by=fy-3-my_h(s*5.3)*(h-9);BK.push(xm-.5,by,xm-.2,by-2.4-my_h(s)*2.4);if(tips)tips.push([xm+ln,tp])}}
  c.beginPath();for(const p of B)rl_pts(c,p);rl_F(c,K.pale);rl_polys(c,SH,K.D?'rgba(0,0,0,.28)':'rgba(60,30,10,.24)');rl_polys(c,TL,K.cut);rl_polys(c,TR,K.cutD);
  c.beginPath();for(const p of B)rl_pts(c,p);c.lineJoin='round';rl_S(c,OUT,1.3);rl_lines(c,LI,K.paleL,.9);rl_lines(c,BK,K.paleD,.8)}
/* rope lashed across: outline, rope, the twists */
function my_rope(c,K,L){rl_lines(c,L,OUT,2.6);rl_lines(c,L,K.rope,1.3);const tw=[];for(let i=0;i<L.length;i+=4){const n=Math.max(1,Math.round(Math.hypot(L[i+2]-L[i],L[i+3]-L[i+1])/2.2));for(let j=0;j<n;j++){const x=lerp(L[i],L[i+2],(j+.5)/n),y=lerp(L[i+1],L[i+3],(j+.5)/n);tw.push(x-.5,y-.6,x+.5,y+.6)}}rl_lines(c,tw,K.ropeD,.6)}
/* a lantern hanging from (x,y): the chain and the cage (still), the flame (live) */
function my_lanternBody(c,K,x,y){rl_lines(c,[x,y,x,y+3],OUT,1.6);rl_lines(c,[x,y,x,y+3],K.ironL,.7);poly(c,[x-2.6,y+4.6,x+2.6,y+4.6,x,y+2.6]);fs(c,K.lamp,OUT,1);rr(c,x-2.2,y+4.4,4.4,5.8,1);fs(c,K.lamp,OUT,1.1);rr(c,x-2.6,y+10,5.2,1.4,.5);fs(c,K.lamp,OUT,.9)}
function my_lanternLight(c,K,x,y,t){const f=.75+.25*Math.sin(t*9.3)*Math.sin(t*3.1+1);glow(c,x,y+7,K.D?14:12,K.light,(K.D?.6:.5)*f+.15);rr(c,x-1.3,y+5.2,2.6,4.2,.7);rl_F(c,K.lampL);c.beginPath();c.ellipse(x,y+7.6,.7,1.4*f,0,0,TAU);rl_F(c,'#ffffff')}
/* a waving flag from the pole at (x0,y0): its folds, a lit edge, a mark (a spearhead, an eye) */
function my_flag(c,K,x0,y0,L,Ht,t,col,colD,colL,mark,torn){const n=7,top=[],bot=[];
  for(let i=0;i<=n;i++){const u=i/n,w=Math.sin(t*4.6+u*4)*2*u;top.push([x0+u*L,y0+w-u*.6]);bot.push([x0+u*L,y0+Ht+w-u*1.6+Math.sin(t*4.6+u*4+.7)*.8*u])}
  c.beginPath();c.moveTo(top[0][0],top[0][1]);for(let i=1;i<=n;i++)c.lineTo(top[i][0],top[i][1]);
  if(torn){for(let i=n;i>=0;i--)c.lineTo(bot[i][0]+(i%2?-.6:.4),bot[i][1]+(i%2?2.6:-.6))}else{c.lineTo((top[n][0]+bot[n][0])/2-3.4,(top[n][1]+bot[n][1])/2);for(let i=n;i>=0;i--)c.lineTo(bot[i][0],bot[i][1])}
  c.closePath();fs(c,col,OUT,1.4);
  c.beginPath();c.moveTo(top[3][0],top[3][1]+.8);c.lineTo(bot[3][0],bot[3][1]-.6);c.moveTo(top[6][0],top[6][1]+.8);c.lineTo(bot[6][0]-.8,bot[6][1]-.8);rl_S(c,colD,1.2);
  c.beginPath();c.moveTo(top[0][0]+.8,top[0][1]+1.2);c.lineTo(top[4][0],top[4][1]+1.2);rl_S(c,colL,1);
  const cx=x0+L*.42,cy=y0+Ht*.5+Math.sin(t*4.6+1.7)*.84*.42;
  if(mark==='spear'){poly(c,[cx,cy-4.4,cx+1.9,cy-.6,cx+.6,cy+.4,cx+.6,cy+4.2,cx-.6,cy+4.2,cx-.6,cy+.4,cx-1.9,cy-.6]);fs(c,K.mark,OUT,.9)}
  else if(mark==='eye'){c.beginPath();c.ellipse(cx,cy,3.4,2,0,0,TAU);fs(c,K.mark,OUT,.9);c.beginPath();c.ellipse(cx,cy,1.2,1.6,0,0,TAU);rl_F(c,'#9c0f14')}
  if(torn)rl_ells(c,[[x0+L*.72,y0+3,1.1,.8],[x0+L*.2,y0+Ht-2.4,.8,1]],'#0e0608')}
/* the gate: two leaves from hinges hl and hr (the opening between), pales, planks or iron bars; they swing in, foreshortened, as a man comes out (op 0..1) */
function my_gate(c,K,op,hl,hr,top,kind){const k=Math.cos(op*1.3),dy=-op*1.4,w=(hr-hl)/2,P=[],T=[],R=[],S=[],D=K.D;
  for(const sg of[-1,1]){const hx=sg<0?hl:hr,X=x=>hx-sg*k*x;
    if(kind==='iron'){for(let x=1.6;x<w-.5;x+=2.4){const up=x>w*.3&&x<w*.75?1.6:0;P.push(X(x),1.6+dy,X(x),top+dy-up);T.push([X(x)-.9*k,top+dy-up,X(x)+.9*k,top+dy-up,X(x),top+dy-3.4-up])}
      R.push(X(.4),-1+dy,X(w-.4),-1+dy,X(.4),top+4+dy,X(w-.4),top+4+dy,X(.4),.6+dy,X(.4),top+dy,X(w-.4),.6+dy,X(w-.4),top+2+dy);
      S.push([X(w*.5),top+6.2+dy,1.5*k+.2,1.4])}
    else if(kind==='planks'){P.push([X(0),1.6+dy,X(0),top+dy,X(w),top+1.4+dy,X(w),1.6+dy]);for(const x of[w*.25,w*.5,w*.75])R.push(X(x),1.2+dy,X(x),top+1.2+dy);
      S.push(X(.6),-3.6+dy,X(w-1.2),-3.6+dy,X(.6),top+4.6+dy,X(w-1.2),top+4.6+dy,X(1),-4+dy,X(w-1.6),top+5+dy)}
    else{for(const x of[w*.17,w*.5,w*.83]){P.push(X(x),2.2+dy,X(x),top+dy);T.push([X(x-w*.15),top+dy,X(x+w*.15),top+dy,X(x),top-3.4+dy])}
      R.push(X(.8),-3.4+dy,X(w-.6),-3.4+dy,X(.8),top+5+dy,X(w-.6),top+5+dy,X(1.4),-3.8+dy,X(w-1),top+5.4+dy)}}
  if(kind==='iron'){rl_lines(c,R,OUT,2.6);rl_lines(c,R,K.iron,1.3);rl_lines(c,P,OUT,2);rl_lines(c,P,K.iron,1);rl_polys(c,T,K.gold,OUT,.7);c.beginPath();for(const s of S){c.moveTo(s[0]+s[2],s[1]);c.ellipse(s[0],s[1],s[2],s[3],0,0,TAU)}rl_S(c,OUT,2.2);rl_S(c,K.gold,1)}
  else if(kind==='planks'){rl_polys(c,P,D?'#3a2e2c':'#b07a46',OUT,1.3);rl_lines(c,R,D?'#241c1e':'#7c5230',.9);rl_lines(c,S,OUT,2.8);rl_lines(c,S,D?BONE2:K.iron,1.5)}
  else{rl_beams(c,P,3.2,K.pale,D?null:K.paleL);rl_polys(c,T,K.cut,OUT,1);rl_beams(c,R,1.3,K.postD)}
  if(op>0)glow(c,(hl+hr)/2,-8,20,K.light,op*.5)}
/* smoke rising from (x,y) */
function my_smoke(c,K,x,y,t,n,sc){sc=sc||1;if(K.D)glow(c,x,y,8*sc,K.fire,.35+.12*Math.sin(t*4));const P=[];for(let i=0;i<n;i++){const u=((t*.3+i/n)%1);P.push([x+u*8*sc+Math.sin(u*5+i)*2.2*sc,y-3-u*22*sc,(2+u*4.4)*sc,u])}
  for(const p of P){c.globalAlpha=.7*(1-p[3])*(p[3]<.08?p[3]/.08:1);ell(c,p[0],p[1],p[2],p[2]*.8);rl_F(c,`rgb(${K.smoke})`)}c.globalAlpha=1}
/* a flame in a brazier (x,y = the coals) */
function my_fire(c,K,x,y,t,s){const f=.7+.3*Math.sin(t*11)*Math.sin(t*3.7),g=Math.sin(t*7.3);glow(c,x,y-5*s,17*s,K.fire,.45*f+.22);
  c.beginPath();c.moveTo(x-5.6*s,y);c.quadraticCurveTo(x-6.6*s,y-6*s,x-2.2*s+g*.6,y-(10+f*3)*s);c.quadraticCurveTo(x-.4*s,y-5*s,x+1.4*s,y-(8.6+f*2.6)*s);c.quadraticCurveTo(x+6.2*s-g*.5,y-5*s,x+5.4*s,y);c.closePath();rl_F(c,K.flame);
  c.beginPath();c.moveTo(x-2.8*s,y);c.quadraticCurveTo(x-3*s,y-4*s,x-.2*s,y-(6+f*1.6)*s);c.quadraticCurveTo(x+2.8*s,y-3.4*s,x+2.6*s,y);c.closePath();rl_F(c,K.flameL)}

/* ---------- L1: the Muster yard ---------- */
/* the tent's frame: the front from xl to xr at its foot yb, the apex (xa,ya), the ridge going back by (vx,vy) */
const MY_T1={xl:-28,xr:6,yb:-13,xa:-11,ya:-52,vx:17,vy:-7};
function my_tent(c,K){const T=MY_T1,xl=T.xl,yb=T.yb,xa=T.xa,ya=T.ya,vx=T.vx,vy=T.vy,er=[T.xr+1.6,yb+.6];
  /* the slope going back in shade, its seams, the guy ropes and their pegs, the mud along its hem, the ridge pole */
  rl_beams(c,[xa+vx,ya+vy+1,xa+vx,ya+vy-3.4],1.3,K.post);
  poly(c,[xa,ya,er[0],er[1],er[0]+vx,er[1]+vy,xa+vx,ya+vy]);fs(c,K.canvasD,OUT,1.5);
  {const s=[],g=[],pg=[];for(const u of[.25,.5,.75]){s.push(xa+vx*u,ya+vy*u+.8,er[0]+vx*u,er[1]+vy*u-.6);const bx=er[0]+vx*u-.8,by=er[1]+vy*u-1.6;g.push(bx,by,bx+7,by+4.6);pg.push([bx+7,by+4.8,.9,.6])}
    rl_lines(c,s,K.seam,.8);poly(c,[er[0],er[1],er[0]+vx,er[1]+vy,er[0]+vx-1.2,er[1]+vy-2.6,er[0]-1.2,er[1]-2.6]);rl_F(c,K.mud);rl_lines(c,g,K.cord,.8);rl_ells(c,pg,K.postD)}
  rl_beams(c,[xa,ya,xa+vx,ya+vy],1.2,K.post,K.postL);
  /* the front: canvas, its seams, a patch or two, the mud at the hem, the shade toward its right */
  poly(c,[xl,yb,er[0],er[1],xa,ya]);fs(c,K.canvas,OUT,1.6);
  poly(c,[xa,ya,er[0],er[1],xa+8,yb]);rl_F(c,'rgba(90,60,20,.12)');
  rl_lines(c,[xa-.5,ya+3.4,xl+6.6,yb-.4,xa+.5,ya+3.4,er[0]-4.6,yb-.2],K.seam,.8);
  poly(c,[xl,yb,er[0],er[1],er[0]-.9,er[1]-2.4,xl+1.6,yb-2.4]);rl_F(c,K.mud);
  rr(c,-23.4,-22.6,4.4,3.8,.4);rl_F(c,K.canvasD);rr(c,-4.6,-33,3.6,3.2,.4);rl_F(c,K.canvasD);
  rl_lines(c,[-23.6,-22.6,-18.8,-22.6,-23.6,-18.8,-18.8,-18.8,-4.8,-33,-.8,-33,-4.8,-29.8,-.8,-29.8],K.seam,.6);
  rl_lines(c,[xa-1.6,ya+5.4,xl+3,yb-1.4],'rgba(255,255,255,.5)',.9);
  /* the door: dark inside, the glow of a lamp on the floor, the flaps tied back with cords */
  poly(c,[xa-6.6,yb,xa+6.6,yb,xa,yb-21.4]);rl_F(c,K.inside);ell(c,xa+.4,yb-2.2,5,2.4);rl_F(c,`rgba(${K.light},.22)`);
  c.beginPath();for(const s of[-1,1]){c.moveTo(xa+s*.7,yb-20.6);c.quadraticCurveTo(xa+s*4.6,yb-12.4,xa+s*8.8,yb-9.4);c.quadraticCurveTo(xa+s*7.4,yb-4.4,xa+s*7.2,yb);c.lineTo(xa+s*11.4,yb);c.quadraticCurveTo(xa+s*10.8,yb-6,xa+s*9.8,yb-9.6);c.quadraticCurveTo(xa+s*6.2,yb-13.6,xa+s*.7,yb-20.6);c.closePath()}fs(c,K.canvasL,OUT,1.1);
  rl_ells(c,[[xa-9.2,yb-9.4,1.3,1],[xa+9.2,yb-9.4,1.3,1]],K.cord,OUT,.7);rl_lines(c,[xa-9.6,yb-8.6,xa-10.2,yb-5.6,xa+9.6,yb-8.6,xa+10.4,yb-5.8],K.cord,.7);
  /* the flagpole over the ridge, a gold knob; a guy rope from the apex to a peg */
  rl_lines(c,[xa-.6,ya+1.8,xl-12,yb+5.2],K.cord,.8);rl_ells(c,[[xl-12,yb+5.4,.9,.6]],K.postD);
  rl_beams(c,[xa,ya+2,xa,-66.6],1.6,K.post,K.postL);ell(c,xa,-67.6,1.7,1.7);fs(c,K.gold,OUT,.9)}
/* a rack of spears and a bill on two posts, leaning on a rail (x,y = the left post's foot) */
function my_spears(c,K,x,y){const S=[];for(let i=0;i<4;i++){const bx=x+.8+i*3.2,by=y+1;S.push([bx,by,bx+2.2+(i%2)*.6,y-31.4-(i%2)*2.6])}
  rl_beams(c,[x,y+1,x,y-15,x+12,y+1,x+12,y-15],1.7,K.post,K.postL);
  const L=[].concat(...S),bill=[x+14.6,y+1,x+16.4,y-30];rl_lines(c,L.concat(bill),OUT,2.8);rl_lines(c,L.concat(bill),K.shaft,1.4);
  rl_polys(c,S.map(s=>{const dx=s[2]-s[0],dy=s[3]-s[1],l=Math.hypot(dx,dy),ux=dx/l,uy=dy/l,px=-uy,py=ux,a=s[2],b=s[3];return[a-px,b-py,a+ux*2.6-px*1.8,b+uy*2.6-py*1.8,a+ux*6.6,b+uy*6.6,a+ux*2.6+px*1.8,b+uy*2.6+py*1.8,a+px,b+py]}).concat([[bill[2]-.6,bill[3]+1.6,bill[2]+3.6,bill[3]+.6,bill[2]+4.4,bill[3]-2.6,bill[2]+1.8,bill[3]-3.2,bill[2]+.8,bill[3]-7.4,bill[2]-.6,bill[3]-3]]),K.spear,OUT,.9);
  rl_lines(c,[].concat(...S.map(s=>[s[2]+.1,s[3]-1,s[2]+.5,s[3]-4.6])),'#ffffff',.6);
  rl_beams(c,[x-2.4,y-13.6,x+18,y-13.6],1.5,K.post,K.postL)}
/* a brazier on three legs: the iron basket and the coals (still) */
function my_brazier(c,K,x,y){const L=[x-5,y,x-2.6,y-10,x+5,y,x+2.6,y-10,x,y+1.2,x,y-10];rl_lines(c,L,OUT,2.6);rl_lines(c,L,K.iron,1.2);
  poly(c,[x-6.4,y-16,x+6.4,y-16,x+4.4,y-10,x-4.4,y-10]);fs(c,K.iron,OUT,1.3);rl_lines(c,[x-3.2,y-15.4,x-2.2,y-10.6,x,y-15.4,x,y-10.6,x+3.2,y-15.4,x+2.2,y-10.6],K.ironL,.8);
  ell(c,x,y-16,6.2,1.7);fs(c,'#3a1a14',OUT,1);rl_ells(c,[[x-2.6,y-16.4,1.7,.9],[x+1,y-16.6,1.9,1],[x+3.8,y-16.2,1.2,.7]],K.coal)}
/* a straw dummy on a post with a crossbar, a pot helmet and a buckler, cut open where a spear went in (x,y = the post's foot) */
function my_dummy(c,K,x,y){rl_beams(c,[x,y,x,y-33,x-7.6,y-23,x+7.4,y-23],2,K.post,K.postL);
  rr(c,x-5.4,y-30,10.8,14.4,4);fs(c,K.straw,OUT,1.4);c.beginPath();rl_ml(c,x+1.6,y-29.4,x+4.6,y-17);rl_ml(c,x+3,y-30,x+5.2,y-21);rl_S(c,'rgba(120,80,20,.3)',1.6);
  rl_lines(c,[x-5,y-26,x+5.2,y-26.4,x-5.2,y-19.6,x+5.2,y-20],K.cord,1);
  rl_lines(c,[x-4.2,y-16,x-5.2,y-13.4,x-1.6,y-16,x-1.8,y-12.6,x+1.4,y-16,x+2,y-13,x+4.2,y-16.2,x+5.4,y-13.6,x+7.6,y-23,x+9.6,y-24.6,x+7.6,y-23,x+9.8,y-22],K.strawD,.9);
  c.beginPath();c.moveTo(x-2,y-24.6);c.lineTo(x+1.6,y-21.6);c.moveTo(x+1.4,y-24.8);c.lineTo(x-1.6,y-21.8);rl_S(c,OUT,1.8);rl_S(c,K.strawL,.8);
  ell(c,x,y-34,3.8,4);fs(c,K.sack,OUT,1.2);rl_lines(c,[x+1,y-34.6,x+2.6,y-34.8,x+.8,y-32.4,x+2.6,y-32.6],K.sackD,.9);
  c.beginPath();c.moveTo(x-4,y-35.4);c.bezierCurveTo(x-4,y-41,x+4.4,y-41,x+4.4,y-35.6);c.closePath();fs(c,K.iron,OUT,1.1);c.beginPath();c.arc(x,y-35.6,3.6,Math.PI*1.15,Math.PI*1.5);rl_S(c,K.ironL,.8);
  c.beginPath();c.moveTo(x-6.4,y-35.2);c.quadraticCurveTo(x,y-37.2,x+6.6,y-35.4);c.lineTo(x+6.6,y-34.6);c.quadraticCurveTo(x,y-36,x-6.4,y-34.4);c.closePath();fs(c,K.iron,OUT,.9);
  ell(c,x-8.2,y-21.4,3.8,3.8);fs(c,K.barrel,OUT,1.2);c.beginPath();c.arc(x-8.2,y-21.4,3.1,0,TAU);rl_S(c,K.ironD,.9);ell(c,x-8.2,y-21.4,1.3,1.3);fs(c,K.ironL,OUT,.7)}
/* a barrel (open, water in it) (x,y = its foot) */
function my_barrel(c,K,x,y,lid){c.beginPath();c.moveTo(x-5.2,y-11);c.quadraticCurveTo(x-6.4,y-5.4,x-5.2,y);c.quadraticCurveTo(x,y+1.6,x+5.2,y);c.quadraticCurveTo(x+6.4,y-5.4,x+5.2,y-11);c.closePath();fs(c,K.barrel,OUT,1.3);
  rl_lines(c,[x-2.6,y-10.6,x-2.8,y+.4,x,y-10.4,x,y+.9,x+2.6,y-10.6,x+2.8,y+.4],K.barrelD,.8);c.beginPath();c.moveTo(x+2.2,y-11);c.quadraticCurveTo(x+6.4,y-5.4,x+5.2,y);c.quadraticCurveTo(x+3.8,y+.9,x+2.6,y+.9);c.closePath();rl_F(c,'rgba(40,20,10,.2)');
  c.beginPath();for(const yy of[-8.6,-2.6]){c.moveTo(x-5.9,y+yy);c.quadraticCurveTo(x,y+yy+1.5,x+5.9,y+yy)}rl_S(c,OUT,2.4);rl_S(c,K.iron,1.2);
  ell(c,x,y-11,5.2,1.7);fs(c,K.barrelD,OUT,1.1);if(!lid){ell(c,x,y-10.8,4.2,1.2);rl_F(c,K.water);rl_lines(c,[x-2,y-11,x+.6,y-11],K.waterL,.7)}
  rl_lines(c,[x-5.6,y-9.6,x-5.8,y-2],K.barrelL,.8)}

/* the whole first look */
function my_yard1(c,st,K,t,op){
  tw_still(c,'my_1a',c=>{c.lineCap='round';c.lineJoin='round';rl_ground(c,K);my_tent(c,K);my_spears(c,K,-38,-12);my_brazier(c,K,30,-12)});
  my_flag(c,K,MY_T1.xa+.8,-66,16.4,10,t,K.f1,K.f1D,K.f1L,'spear');
  my_fire(c,K,30,-28.4,t,.85);my_smoke(c,K,31,-36,t,3,.8);
  tw_still(c,'my_1b',c=>{c.lineCap='round';c.lineJoin='round';
    my_stakes(c,K,[[-44.5,-19.4,6,17.6,3.4,11],[14.2,43,6,17.4,3.6,31]]);
    my_rope(c,K,[-44,-5.4,-19.6,-5.8,-44,-13.4,-19.6,-13.6,14.2,-5.8,42.6,-5.4,14.2,-13.6,42.6,-13.2]);
    rl_beams(c,[-17,3.2,-17,-27.6,11.8,3.2,11.8,-27.6],4.2,K.post,K.postL);rl_polys(c,[[-19.4,-27,-14.6,-27,-17,-32],[9.4,-27,14.2,-27,11.8,-32]],K.cut,OUT,1.1);
    my_rope(c,K,[-19.2,-22,-14.8,-22,-19.2,-9,-14.8,-9,9.6,-22,14,-22,9.6,-9,14,-9]);
    rl_lines(c,[-16.4,-25.4,-11.2,-25.4,-14.4,-25.4,-16.4,-22.6],OUT,2.4);rl_lines(c,[-16.4,-25.4,-11.2,-25.4,-14.4,-25.4,-16.4,-22.6],K.iron,1.1);my_lanternBody(c,K,-11.6,-25.4);
    my_barrel(c,K,35.6,7.4);rr(c,27,3.6,4.6,4.4,1);fs(c,K.barrel,OUT,1);rl_lines(c,[27.2,5,31.4,5],K.iron,.9);c.beginPath();c.arc(29.3,3.6,2.6,Math.PI,0);rl_S(c,OUT,.9);
    my_dummy(c,K,-33,7)});
  my_gate(c,K,op,-14.8,9.6,-18.6,'pales');my_lanternLight(c,K,-11.6,-25.4,t)}

/* ---------- L1 dead: the Bone pit ---------- */
/* hands and their forearms reaching out of the ground, the fingers clutching: H = [[x,y,size,phase,time],...], all at once (7 draws) */
function my_hands(c,H){const A=[],R=[],F=[],P=[];
  for(const h of H){const x=h[0],y=h[1],s=h[2],ph=h[3],t=h[4],sw=Math.sin(t*1.7+ph)*.14,ex=x+Math.sin(sw)*12*s,ey=y-Math.cos(sw)*12*s;
    A.push(x,y,ex,ey);R.push(lerp(x,ex,.35)-1.6*s,lerp(y,ey,.35),lerp(x,ex,.5)+1.8*s,lerp(y,ey,.5)+.6*s);P.push([ex,ey,2.2*s,2*s]);
    for(let i=0;i<4;i++){const a=-2.3+i*.52+sw+Math.sin(t*3.2+ph+i)*.22,b=a+.5+Math.sin(t*3.2+ph+i)*.4,x1=ex+Math.cos(a)*4.4*s,y1=ey+Math.sin(a)*4.4*s;F.push(ex,ey,x1,y1,x1,y1,x1+Math.cos(b)*2.6*s,y1+Math.sin(b)*2.6*s)}}
  rl_lines(c,A,OUT,4.6);rl_lines(c,A,ROT,2.8);rl_lines(c,R,RAG,1.5);rl_lines(c,F,OUT,2.4);rl_lines(c,F,ROT3,1.2);rl_ells(c,P,ROT,OUT,1)}
/* the hanged man on the gallows' rope from (x,y0): he turns and sways */
function my_hanged(c,K,x,y0,len,t){c.save();c.translate(x,y0);c.rotate(Math.sin(t*1.3)*.07);
  c.beginPath();rl_ml(c,0,0,0,len);rl_S(c,OUT,2.2);rl_S(c,K.rope,1);c.translate(0,len);
  c.beginPath();rl_ml(c,-1.6,16,-2.4,26);rl_ml(c,1.4,16,2,25.4);rl_ml(c,-4.4,5.2,-5.6,15.6);rl_ml(c,4,5.2,5,15);rl_S(c,OUT,3.4);rl_S(c,ROT2,1.8);rl_ells(c,[[-2.6,26.8,1.6,1],[2.2,26.2,1.6,1]],ROT,OUT,.8);
  c.beginPath();c.moveTo(-4.4,4.6);c.lineTo(4,4.4);c.lineTo(4.6,17);c.lineTo(2.6,15.4);c.lineTo(1.2,17.6);c.lineTo(-.6,15.6);c.lineTo(-2.4,17.8);c.lineTo(-4.8,16.6);c.closePath();fs(c,RAG,OUT,1.2);
  rl_lines(c,[-2.4,7.6,2,7.2,-2.6,10,2.2,9.8],BONE2,1);
  c.beginPath();c.arc(.4,2.6,3,0,TAU);rl_S(c,OUT,2.2);rl_S(c,K.rope,1);
  c.save();c.translate(.6,-.4);c.rotate(.5);ell(c,0,0,3.8,4.2);fs(c,ROT,OUT,1.2);c.beginPath();c.ellipse(1.4,-.6,1,1.1,0,0,TAU);rl_F(c,'#1b0b0e');rl_lines(c,[.4,2.6,2.6,2.2],OUT,.9);c.restore();
  zeye(c,-.8,-1,.6);my_drip(c,1,17.2,2.6+Math.sin(t*2)*.8,.8);c.restore()}
/* the flag of skin: a flayed hide stretched on a bone cross, stitched, a red eye painted on it; its hem stirs */
function my_hide(c,K,x0,y0,L,Ht,t){const n=6,bot=[];for(let i=0;i<=n;i++){const u=i/n;bot.push([x0+u*L+Math.sin(t*2.4+u*3)*1.2*u,y0+Ht+Math.sin(t*2.4+u*3+.6)*1.6*u-Math.sin(u*Math.PI)*1.4])}
  c.beginPath();c.moveTo(x0-1.6,y0-1.6);c.lineTo(x0+L*.3,y0+.6);c.lineTo(x0+L*.7,y0+.4);c.lineTo(x0+L+1.8,y0-1.4);c.lineTo(x0+L+.6,y0+3);
  c.lineTo(bot[n][0]+2,bot[n][1]+3.4);for(let i=n;i>=0;i--)c.lineTo(bot[i][0],bot[i][1]+(i%3===0?0:1.2));c.lineTo(bot[0][0]-2.2,bot[0][1]+3.2);c.lineTo(x0-.4,y0+3);c.closePath();fs(c,K.hide,OUT,1.3);
  c.beginPath();c.moveTo(x0+L*.62,y0+1);c.lineTo(x0+L+.4,y0+2);c.lineTo(bot[n][0],bot[n][1]);c.lineTo(bot[4][0],bot[4][1]);c.closePath();rl_F(c,'rgba(60,20,20,.22)');
  {const sx=x0+L*.5,s=[];for(let y=y0+2;y<y0+Ht-1;y+=2.2)s.push(sx-1.1,y,sx+1.1,y+.8);rl_lines(c,[sx,y0+1.6,sx+.6,y0+Ht-.6],K.hideD,.9);rl_lines(c,s,K.stitch,.7)}
  const cx=x0+L*.28,cy=y0+Ht*.48+Math.sin(t*2.4+1)*.5;c.beginPath();c.ellipse(cx,cy,3.2,2,0,0,TAU);rl_S(c,'#9c0f14',1.1);c.beginPath();c.ellipse(cx,cy,1.1,1.5,0,0,TAU);rl_F(c,'#9c0f14');
  rl_lines(c,[cx-4.4,cy+3.2,cx-4.6,cy+5.4,cx+1,cy+2.4,cx+1.2,cy+5],'#9c0f14',.8);rl_lines(c,[x0+1,y0+2.4,x0+L*.3,y0+3.2],K.hideL,.9)}
function my_pit1(c,st,K,t,op){const px=-2,py=-1;
  tw_still(c,'my_1a',c=>{c.lineCap='round';c.lineJoin='round';rl_ground(c,K);
    /* stakes behind the pit, skulls on some; the gallows; the bone pole of the hide; the crooked pole of the corpse lantern */
    const tp=[];my_stakes(c,K,[[-27,-6,4,11,4,51,-14],[4,23,4,11,4,71,-14]],tp);tB_skulls(c,tp.filter((q,i)=>i%2===0).map(q=>[q[0],q[1]+1.6,.56]));
    rl_beams(c,[-32,-6,-32,-53,-34.6,-50.6,-8.4,-50.6],2.8,'#5a4a44','#8a7a70');rl_beams(c,[-32,-40,-23.6,-50.4,-35.6,-6,-28.4,-6],1.6,'#4a3c38');
    rl_lines(c,[-24,-50.4,-24.6,-44.4,-17.8,-50.4,-17.6,-47.6],K.rope,1);my_lanternBody(c,K,-11,-50.4);
    rl_beams(c,[25.6,-5,25.6,-60.6,21,-58,41.6,-58],2.2,BONE,'#ffffff');rl_ells(c,[[25.6,-61.4,2,1.6],[20.6,-58,1.4,1.8],[42,-58,1.4,1.8],[25.6,-4.6,2,1.4]],BONE,OUT,1);
    /* the pit: a mound of torn earth, the hole, its far wall with roots, the bloody water at the bottom */
    ell(c,px,py,27,10.6);fs(c,'#3c2a28',OUT,1.6);c.beginPath();c.ellipse(px,py,26,9.8,0,Math.PI*1.05,Math.PI*1.7);rl_S(c,'#6a4e44',1.2);
    ell(c,px,py-1,21.6,7.6);rl_F(c,'#0e0608');
    c.beginPath();c.ellipse(px,py-1,21.6,7.6,0,Math.PI,TAU);c.ellipse(px,py+1.4,19,5.4,0,TAU,Math.PI,true);c.closePath();rl_F(c,'#2a1a1a');
    rl_lines(c,[px-12,py-7.4,px-13,py-3,px-13,py-3,px-15.4,py-1.6,px+6,py-8,px+6.6,py-4,px+14,py-6.4,px+15,py-2.4],'#4a3028',.9);
    ell(c,px,py+1.6,16,4.2);rl_F(c,'rgba(156,15,20,.6)');rl_lines(c,[px-9,py+.4,px-3,py+.2,px+5,py+2.6,px+9,py+2.4],'rgba(255,120,110,.45)',.8)});
  glow(c,px,py,22,K.light,.16+.06*Math.sin(t*2.2));my_hanged(c,K,-21,-50.4,7,t);my_hide(c,K,23.6,-57.4,17,16,t);my_lanternLight(c,K,-11,-50.4,t);
  {const H=[[px-9,py+2.6,.85,0,t],[px+7,py+3.4,.95,2,t],[px-1,py+1.4,.7,4.1,t]];if(op>0){glow(c,px,py-6,24,K.light,op*.6);H.push([px+1,py+4,.7+.6*op,1.3,t*2])}my_hands(c,H)}
  tw_still(c,'my_1b',c=>{c.lineCap='round';c.lineJoin='round';
    /* the near lip of the pit over the hands' roots; bones and skulls round the rim; a heap of skulls */
    c.beginPath();c.ellipse(px,py,27,10.6,0,0,Math.PI);c.ellipse(px,py+2.2,20.4,5.6,0,Math.PI,0,true);c.closePath();fs(c,'#3c2a28',OUT,1.4);
    c.beginPath();c.ellipse(px,py+2.2,20.4,5.6,0,Math.PI*.15,Math.PI*.85);rl_S(c,'#6a4e44',1.1);
    const Bn=[px-24,py-2,px-17,py-6.6,px+12,py-8.6,px+20,py-5.4,px-18,py+7,px-10,py+9.4,px+10,py+9.4,px+18,py+6.4];rl_lines(c,Bn,OUT,3.4);rl_lines(c,Bn,BONE,1.8);rl_ells(c,[[px-24,py-2,1.2],[px-17,py-6.6,1.2],[px+12,py-8.6,1.2],[px+20,py-5.4,1.2],[px-18,py+7,1.2],[px-10,py+9.4,1.2],[px+10,py+9.4,1.2],[px+18,py+6.4,1.2]],BONE,OUT,.8);
    tB_skulls(c,[[px-27,py+3,.62],[px+26,py+1,.6],[px-2,py+11.6,.66],[px-6,py-10.4,.5],[px+4,py-10.6,.48],[33,8,.62],[37.6,7,.58],[35.2,4.2,.56]])})}

/* ---------- L2: the Guild hall (the Charnel hall in the dark) ---------- */
const MY_HL={D:false,stone:'#a39684',stoneD:'#7a6e62',stoneL:'#c6b8a2',mort:'rgba(50,40,40,.4)',plaster:'#efe4cc',plasterD:'#c4b698',beam:'#5b3a22',beamD:'#3e2616',beamL:'#8a5c36',
  tile:'#b0573c',tileD:'#7a3626',tileL:'#d8805c',ridge:'#8a3e2a',brick:'#a8553e',brickD:'#7a3a2a',brickL:'#cf7a5a',verge:'#8a5a34',vergeL:'#c08a52',win:'#ffd27a',winD:'#c8902e',
  door:'#6b4526',doorD:'#4a2e18',inside:'#2b1a14',light:'255,200,110',iron:'#4d566b',ironL:'#9aa3b2',smoke:'215,212,208',fire:'255,150,60',
  ban:'#2f72b3',banD:'#1f4f80',banL:'#5d9ad6',shield:'#2f72b3',shieldD:'#1f4f80',rim:'#e2b84d',gold:'#e2b84d',mark:'#e2b84d',board:'#9a6a3c',stoneW:'#8f8a84',wheel:'#b8b0a2'};
const MY_HD={D:true,stone:'#4b4450',stoneD:'#36303a',stoneL:'#6d6672',mort:'rgba(0,0,0,.45)',plaster:'#2a2228',plasterD:'#1c161c',beam:'#2a2024',beamD:'#18121a',beamL:'#4a3e42',
  tile:'#3a3438',tileD:'#211c20',tileL:'#5a5257',ridge:'#1a1619',brick:'#3e3438',brickD:'#262024',brickL:'#5a4e52',verge:'#4a3e3a',vergeL:'#6e6058',win:'#b8ff9a',winD:'#4a8a3a',
  door:'#241a1e',doorD:'#140e12',inside:'#0e0608',light:'120,255,120',iron:'#2a2228',ironL:'#6a6070',smoke:'70,90,70',fire:'120,255,120',
  ban:'#5e0a0e',banD:'#3a0608',banL:'#7a1a1c',shield:'#3a2a2e',shieldD:'#241a1e',rim:BONE2,gold:BONE2,mark:BONE,board:'#3a2e2a',stoneW:'#3a3438',wheel:'#4a4450'};
/* the hall's frame: the front from xl to xr, the jetty at yj, the eaves ye, the apex (xa,ya), the side wall going back by (vx,vy); jo = how far the upper floor juts */
const MY_G2={xl:-22,xr:12,yj:-15,ye:-36,xa:-5,ya:-62,vx:16,vy:-7,jo:1.6};
/* coursed rubble in a box from (x0,y0) to (x1,y1) (y1 above): mortar, a few lit and dark stones */
function my_rubble(c,K,x0,x1,y0,y1,rh,seed){const m=[],li=[],dk=[];let r=0;for(let y=y0-rh;y>y1+.5;y-=rh,r++){m.push(x0+.5,y,x1-.5,y);let x=x0+my_h(seed+r)*4,i=0;while(x<x1-1){const w=4.4+my_h(seed+r*7+i)*4;if(x+w<x1-1)m.push(x+w,y,x+w,y+rh);const k=my_h(seed*3+r*5+i*9);if(k<.2)dk.push([x+.4,y+.4,x+w-.4,y+.4,x+w-.4,y+rh-.4,x+.4,y+rh-.4]);else if(k>.78)li.push([x+.6,y+.6,x+w-.6,y+.6,x+w-.6,y+rh*.5,x+.6,y+rh*.5]);x+=w;i++}}
  rl_polys(c,dk,'rgba(0,0,0,.12)');rl_polys(c,li,K.stoneL);rl_lines(c,m,K.mort,1)}
/* a door of planks under a round arch (x0..x1, its springing at top): it swings in as a man comes out (op 0..1) and the light spills out */
function my_door(c,K,op,t,x0,x1,top){const r=(x1-x0)/2,cx=(x0+x1)/2,D=K.D,P=()=>{c.beginPath();c.moveTo(x0,0);c.lineTo(x0,top);c.arc(cx,top,r,Math.PI,0);c.lineTo(x1,0);c.closePath()};
  P();rl_F(c,K.inside);if(op>0){glow(c,cx,top+4,16,K.light,.55*op+.15);c.beginPath();c.moveTo(x0+1,0);c.lineTo(x0+1,top);c.arc(cx,top,r-1,Math.PI,0);c.lineTo(x1-1,0);c.closePath();rl_F(c,`rgba(${K.light},${.35*op})`)}
  const w=(x1-x0)*(1-op*.82);c.save();P();c.clip();rr(c,x0,top-r-1,w,-top+r+2,0);fs(c,K.door,OUT,1.2);
  const s=[];for(let i=1;i<4;i++){const x=x0+w*i/4;s.push(x,-.5,x,top-r)}rl_lines(c,s,K.doorD,1);
  const st=[x0+.5,-3.4,x0+w*.85,-3.4,x0+.5,top+1,x0+w*.85,top+1];rl_lines(c,st,OUT,2.4);rl_lines(c,st,D?BONE2:K.iron,1.2);
  if(op<.5){ell(c,x0+w-1.8,top*.5,.9,.9);fs(c,D?BONE:'#e2b84d',OUT,.6)}c.restore();
  if(D&&op<.2){rl_lines(c,[x1-.6,-1,x1-.6,top+1],`rgba(${K.light},${.6+.2*Math.sin(t*3)})`,1);glow(c,x1-.6,top*.5,8,K.light,.35)}}
/* heater shields (cx,cy, half-width w): blue, a gold rim and chevron (a skull on black in the dark); many at once */
function my_shields(c,K,L){const P=(c,x,y,w)=>{const h=w*1.25;c.moveTo(x-w,y-h*.62);c.quadraticCurveTo(x,y-h*.74,x+w,y-h*.62);c.lineTo(x+w,y+.06*h);c.quadraticCurveTo(x+w*.86,y+h*.6,x,y+h*.86);c.quadraticCurveTo(x-w*.86,y+h*.6,x-w,y+.06*h);c.closePath()};
  rl_lines(c,[].concat(...L.map(q=>[q[0]-q[2]*.6,q[1]-q[2]*.8,q[0],q[1]-q[2]*1.9,q[0],q[1]-q[2]*1.9,q[0]+q[2]*.6,q[1]-q[2]*.8])),K.D?'#3a3028':'#5a3a22',.9);
  c.beginPath();for(const q of L)P(c,q[0],q[1],q[2]);fs(c,K.shield,OUT,1.2);
  c.beginPath();for(const q of L){const x=q[0],y=q[1],w=q[2],h=w*1.25;c.moveTo(x+.1,y-h*.7);c.quadraticCurveTo(x+w*.6,y-h*.68,x+w,y-h*.62);c.lineTo(x+w,y+.06*h);c.quadraticCurveTo(x+w*.86,y+h*.6,x,y+h*.86);c.closePath()}rl_F(c,K.D?'rgba(0,0,0,.3)':'rgba(10,20,60,.25)');
  c.beginPath();for(const q of L)P(c,q[0],q[1],q[2]*.78);rl_S(c,K.rim,.9);
  if(K.D){tB_skulls(c,L.map(q=>[q[0],q[1]+q[2]*.1,q[2]*.16]))}
  else{rl_polys(c,L.map(q=>{const x=q[0],y=q[1],w=q[2]*.72;return[x-w,y+.2*w,x,y-.55*w,x+w,y+.2*w,x+w,y+.6*w,x,y-.15*w,x-w,y+.6*w]}),K.rim,OUT,.6)}}
/* a rack of swords and a shield leaning on it (x,y = its foot) */
function my_swordRack(c,K,x,y){rl_beams(c,[x-6,y,x-6,y-15,x+6,y,x+6,y-15,x-7.6,y-12,x+7.6,y-12,x-7.6,y-3.6,x+7.6,y-3.6],1.5,K.verge,K.D?null:K.vergeL);
  const S=[[x-3.6,y-1,-.04],[x,y-1.4,.02],[x+3.6,y-1,.06]];rl_polys(c,S.map(s=>{const a=s[2];return[s[0]-.9,s[1]-4,s[0]-.7+a*20,s[1]-20,s[0]+a*21,s[1]-22.4,s[0]+.7+a*20,s[1]-20,s[0]+.9,s[1]-4]}),K.D?'#8a8f9a':'#e8edf4',OUT,.9);
  rl_lines(c,[].concat(...S.map(s=>[s[0]-2.6,s[1]-4.4,s[0]+2.6,s[1]-4.4])),OUT,2.6);rl_lines(c,[].concat(...S.map(s=>[s[0]-2.6,s[1]-4.4,s[0]+2.6,s[1]-4.4])),K.gold,1.3);
  rl_lines(c,[].concat(...S.map(s=>[s[0],s[1]-4,s[0],s[1]+.6])),OUT,2.4);rl_lines(c,[].concat(...S.map(s=>[s[0],s[1]-4,s[0],s[1]+.6])),K.D?'#2a1f1c':'#5a3420',1.2);
  my_shields(c,K,[[x+8.4,y-6.4,4.6]])}
/* a grindstone on its frame with a crank and a trough (a chopping block and a cleaver in the dark) */
function my_grind(c,K,x,y){if(K.D){c.beginPath();c.moveTo(x-6,y-6);c.lineTo(x+6,y-6);c.lineTo(x+6.4,y);c.quadraticCurveTo(x,y+1.6,x-6.4,y);c.closePath();fs(c,'#3e322c',OUT,1.3);ell(c,x,y-6,6,2.2);fs(c,'#5a4a40',OUT,1.1);
    rl_lines(c,[x-3,y-6.4,x+1,y-5.4,x-1,y-7,x+3,y-6],'#7a0e12',.9);poly(c,[x+.6,y-7,x+1.4,y-16,x+7,y-17.4,x+6.6,y-12.6,x+2.2,y-11.6,x+2,y-6.6]);fs(c,'#8a8f9a',OUT,1);rl_lines(c,[x+1.6,y-7,x+1.2,y-2.4],'#3a2a1c',1.6);tB_skulls(c,[[x-3.6,y-9.2,.5]]);drip(c,x+6.8,y-12.4,3,1);return}
  rl_beams(c,[x-7,y,x-5,y-10,x+7,y,x+5,y-10,x-7.4,y-4,x+7.4,y-4],1.5,K.verge,K.vergeL);rr(c,x-7.4,y-6,14.8,4.2,1);fs(c,K.beamD,OUT,1);
  ell(c,x,y-12,6.6,6.6);fs(c,K.wheel,OUT,1.4);c.beginPath();c.arc(x,y-12,5.4,Math.PI*.9,Math.PI*1.6);rl_S(c,'#ffffff',1);c.beginPath();c.arc(x,y-12,5.4,-.2,Math.PI*.5);rl_S(c,'rgba(60,50,40,.35)',1.2);
  ell(c,x,y-12,1.6,1.6);fs(c,K.iron,OUT,1);rl_lines(c,[x,y-12,x+5.4,y-15.4,x+5.4,y-15.4,x+6.6,y-12.6],OUT,2.4);rl_lines(c,[x,y-12,x+5.4,y-15.4,x+5.4,y-15.4,x+6.6,y-12.6],K.iron,1.1)}
/* the hall: the side wall going back, the roof's right slope with its tiles, the chimney, the stone ground floor, the jetty, the timber-framed floor and gable */
function my_hall(c,K){const G=MY_G2,xl=G.xl,xr=G.xr,yj=G.yj,ye=G.ye,xa=G.xa,ya=G.ya,vx=G.vx,vy=G.vy,jo=G.jo,D=K.D,ul=xl-jo,ur=xr+jo;
  /* the side wall: stone below, the upper floor in shade with its timbers and a small lit window */
  poly(c,[xr,0,xr+vx,vy,xr+vx,yj+vy,xr,yj]);fs(c,K.stoneD,OUT,1.5);{const s=[];for(let y=-3.6;y>yj;y-=3.6)s.push(xr+.4,y,xr+vx-.4,y+vy);rl_lines(c,s,K.mort,1)}
  poly(c,[ur,yj-1.6,ur+vx,yj-1.6+vy,ur+vx,ye+vy,ur,ye]);fs(c,K.plasterD,OUT,1.5);
  {const u0=.3,u1=.62,p=(u,y)=>[ur+vx*u,y+vy*u];const a=p(u0,-22),b=p(u1,-22),d=p(u1,-30),e=p(u0,-30);poly(c,[a[0],a[1],b[0],b[1],d[0],d[1],e[0],e[1]]);fs(c,K.win,OUT,1.1);
    const m=p((u0+u1)/2,-22),n=p((u0+u1)/2,-30);rl_lines(c,[m[0],m[1],n[0],n[1]],K.beam,1)}
  {const L=[];for(const u of[.02,.5,.98]){L.push(ur+vx*u,yj-1.6+vy*u,ur+vx*u,ye+vy*u)}L.push(ur,-26,ur+vx,-26+vy,ur+vx*.02,yj-2+vy*.02,ur+vx*.28,-26+vy*.28,ur+vx*.98,yj-2+vy*.98,ur+vx*.72,-26+vy*.72);rl_beams(c,L,1.5,K.beamD)}
  if(D){tB_skulls(c,[[ur+vx*.15,-31+vy*.15,.42],[ur+vx*.82,-31+vy*.82,.42],[ur+vx*.38,-20+vy*.38,.4],[ur+vx*.8,-20.4+vy*.8,.4]])}
  /* the roof: the right slope of tiles in rows, its ridge, the eaves' shadow (rotten and holed in the dark, its rafters showing) */
  const Pv=[xa,ya-4],ER=[ur+4.5,ye+5],S=(u,v)=>[lerp(Pv[0],ER[0],u)+vx*v,lerp(Pv[1],ER[1],u)+vy*v];
  {const a=S(0,0),b=S(0,1.06),d=S(1,1.06),e=S(1,0);poly(c,[a[0],a[1],b[0],b[1],d[0],d[1],e[0],e[1]]);fs(c,K.tile,OUT,1.6)}
  {const n=9,sc=[],alt=[],hl=[];for(let i=1;i<=n;i++){const u=i/n,m=8;if(i%2){const a=S(u-1/n,0),b=S(u-1/n,1.06),d=S(u,1.06),e=S(u,0);alt.push([a[0],a[1],b[0],b[1],d[0],d[1],e[0],e[1]])}
      for(let j=0;j<m;j++){const v0=(j+(i%2)*.5)/m*1.06,v1=Math.min(1.06,v0+1.06/m),p0=S(u,v0),p1=S(u-.045,(v0+v1)/2),p2=S(u,v1);sc.push(p0[0],p0[1],p1[0],p1[1],p1[0],p1[1],p2[0],p2[1])}
      if(i%3!==1){const v=.1+((i*5)%7)*.12,h0=S(u-.06,v),h1=S(u-.06,v+.1);hl.push(h0[0],h0[1],h1[0],h1[1])}}
    rl_polys(c,alt,'rgba(60,20,10,.14)');rl_lines(c,sc,K.tileD,1);rl_lines(c,hl,K.tileL,1.1)}
  if(D){c.beginPath();for(const hq of[[.35,.3],[.66,.72]]){const p=S(hq[0],hq[1]);c.moveTo(p[0]+3.4,p[1]);c.ellipse(p[0],p[1],3.4,2.4,-.42,0,TAU)}rl_F(c,'#0e0608');
    const r0=S(.22,.3),r1=S(.48,.3),r2=S(.55,.72),r3=S(.78,.72);rl_lines(c,[r0[0],r0[1],r1[0],r1[1],r2[0],r2[1],r3[0],r3[1]],OUT,2.6);rl_lines(c,[r0[0],r0[1],r1[0],r1[1],r2[0],r2[1],r3[0],r3[1]],BONE2,1.3)}
  {const e0=S(1,0),e1=S(1,1.06);poly(c,[e0[0],e0[1],e1[0],e1[1],e1[0],e1[1]+2.6,e0[0],e0[1]+2.6]);rl_F(c,K.tileD)}
  {const r=S(0,1.06);c.beginPath();rl_ml(c,Pv[0],Pv[1],r[0],r[1]);rl_S(c,OUT,4.6);rl_S(c,K.ridge,2.6);const cp=[];for(let j=1;j<6;j++){const p=S(0,j/6*1.06);cp.push([p[0],p[1]-.4,1.6,1.1])}rl_ells(c,cp,K.ridge,OUT,.8)}
  /* the chimney of brick through the slope, its cap and its dark mouth */
  {const p=S(.5,.82),x0=p[0]-2.6,x1=p[0]+3.6,yb=p[1]+3,top=p[1]-15,dx=2.8,dy=-1.2;poly(c,[x1,yb,x1+dx,yb+dy,x1+dx,top+dy,x1,top]);rl_F(c,K.brickD);rr(c,x0,top,x1-x0,yb-top,0);rl_F(c,K.brick);c.beginPath();rl_pts(c,[x0,yb,x1,yb,x1+dx,yb+dy,x1+dx,top+dy,x1,top,x0,top]);rl_S(c,OUT,1.4);rl_lines(c,[x1,yb,x1,top],OUT,1);
    const m=[];let r=0;for(let y=yb-2.4;y>top+.6;y-=2.4,r++){m.push(x0+.3,y,x1-.3,y);const q=(r%2)*1.6;m.push(x0+q+1.6,y,x0+q+1.6,y+2.4,x0+q+4.8,y,x0+q+4.8,y+2.4)}rl_lines(c,m,K.brickD,.8);rl_lines(c,[x0+.8,yb-1,x0+.8,top+1],K.brickL,.9);
    poly(c,[x0-1,top+1.6,x1+1,top+1.6,x1+dx+1,top+dy+1.6,x1+dx+1,top+dy-1.2,x0+dx-1,top+dy-1.2,x0-1,top-1.2]);fs(c,K.brickL,OUT,1.2);poly(c,[x0+.6,top-1,x1-.2,top-1,x1+dx-.8,top+dy-1.2,x0+dx+.6,top+dy-1.2]);rl_F(c,'#1b1214')}
  /* the ground floor of coursed stone, its plinth, a small barred window; the arch over the door */
  poly(c,[xl,0,xr,0,xr,yj,xl,yj]);fs(c,K.stone,OUT,1.6);my_rubble(c,K,xl,xr,0,yj,3.6,3);
  c.beginPath();c.moveTo(-11.6,0);c.lineTo(-11.6,-9.6);c.arc(-5,-9.6,6.6,Math.PI,0);c.lineTo(1.6,0);c.closePath();fs(c,K.stoneL,OUT,1.4);
  rr(c,4.4,-10.6,5.2,5.6,.8);fs(c,K.inside,OUT,1.1);rl_lines(c,[6.1,-10.4,6.1,-5.2,7.9,-10.4,7.9,-5.2],D?BONE2:K.iron,1);if(!D){rr(c,4.6,-10.4,4.8,2,.6);rl_F(c,'rgba(255,200,110,.35)')}
  /* the jetty: a beam with the joists' ends under the upper floor */
  rl_beams(c,[ul-1.4,yj-.6,ur+1.4,yj-.6],2.2,K.beam,K.beamL);rl_polys(c,[-20.6,-15.8,-14,-9,-2,5,10.6].map(x=>[x,yj+.6,x+1.8,yj+.6,x+1.8,yj+2.2,x,yj+2.2]),K.beamD,OUT,.8);
  /* the upper floor: plaster (skulls packed in the panels in the dark), its timbers, a leaded window with the light behind it */
  poly(c,[ul,yj-1.6,ur,yj-1.6,ur,ye,ul,ye]);fs(c,K.plaster,OUT,1.5);
  if(D){c.save();poly(c,[ul,yj-1.6,ur,yj-1.6,ur,ye,ul,ye]);c.clip();const sk=[];for(let r=0;r<5;r++)for(let x=ul+1.8+(r%2)*2;x<ur;x+=4.2)sk.push([x,yj-4-r*4,.5]);tB_skulls(c,sk);c.restore()}
  else{poly(c,[ur-5,yj-1.6,ur,yj-1.6,ur,ye,ur-5,ye]);rl_F(c,'rgba(90,70,40,.12)')}
  rr(c,-9.4,-32.4,9,9,.6);fs(c,K.win,OUT,1.3);{const g=[];for(let x=-9.4+2.25;x<-.4;x+=2.25)g.push(x,-32.2,x,-23.6);g.push(-9.2,-28,-.6,-28);rl_lines(c,g,D?'#2a4a2a':K.winD,.7);
    rl_lines(c,[-4.9,-32.4,-4.9,-23.4],K.beam,1.6);rl_beams(c,[-10.6,-22.6,.8,-22.6],1.3,K.beam,K.beamL)}
  {const L=[ul+.9,yj-1.6,ul+.9,ye,ur-.9,yj-1.6,ur-.9,ye,-12.4,yj-1.6,-12.4,ye,3.2,yj-1.6,3.2,ye,ul,-26,-12.4,-26,3.2,-26,ur,-26,ul+.9,yj-2.6,-12.4,-24.6,ul+.9,ye+1,-12.4,-27.4,3.2,yj-2.6,ur-.9,-27.4,ul,ye+.6,ur,ye+.6];rl_beams(c,L,1.6,K.beam,K.beamL)}
  /* the gable: plaster, its tie beam, the collar, the king post and struts; the guild's shield; the verge boards crossed over the apex */
  poly(c,[ul,ye,ur,ye,xa,ya]);fs(c,K.plaster,OUT,1.5);
  if(D){c.save();poly(c,[ul,ye,ur,ye,xa,ya]);c.clip();const sk=[];for(let r=0;r<6;r++)for(let x=ul+2+(r%2)*2;x<ur;x+=4.2)sk.push([x,ye-3-r*4,.5]);tB_skulls(c,sk);c.restore()}
  poly(c,[xa,ya,ur,ye,ur-5,ye,xa+1.6,ya+6]);rl_F(c,'rgba(40,20,10,.14)');
  {const k=(ye-ya)/(xa-ul),yc=ye-12,hw=(yc-ya)/k;rl_beams(c,[xa-hw+1,yc,xa+hw-1,yc,xa,yc,xa,ya+3,xa-hw*.5,yc,xa-2,ya+8,xa+hw*.5,yc,xa+2,ya+8],1.5,K.beam,K.beamL)}
  if(D){tB_skulls(c,[[xa,ye-6,.9]])}else my_shields(c,K,[[xa,ye-6.4,4.6]]);
  const ov=7;rl_beams(c,[ul-4.5,ye+5,xa+ov*.62,Pv[1]-ov*1.45,ur+4.5,ye+5,xa-ov*.62,Pv[1]-ov*1.45],2.6,K.verge,K.D?null:K.vergeL);
  rl_ells(c,[[xa+ov*.62,Pv[1]-ov*1.45,1.7],[xa-ov*.62,Pv[1]-ov*1.45,1.7]],D?BONE:K.vergeL,OUT,.8);
  rl_beams(c,[xa,ya-2,xa,-78],1.5,D?'#2a2228':'#7c5228');ell(c,xa,-78.8,1.9,1.9);fs(c,D?BONE:'#e2b84d',OUT,.9)}
/* the guild's sign: an iron arm off the corner post, a board hanging from it with crossed swords painted on (a cage and a skull in the dark); it swings */
function my_signArm(c,K){const x=MY_G2.xl-MY_G2.jo;rl_lines(c,[x,-30,x-9,-30,x-1.6,-30,x,-26.6],OUT,2.4);rl_lines(c,[x,-30,x-9,-30,x-1.6,-30,x,-26.6],K.iron,1.1);rl_ells(c,[[x-9,-30,1,1]],K.iron,OUT,.7)}
function my_sign(c,K,t){const x=MY_G2.xl-MY_G2.jo-6.6,y=-30,a=Math.sin(t*1.6)*.12;c.save();c.translate(x,y);c.rotate(a);rl_lines(c,[-2.6,0,-2.6,3,2.6,0,2.6,3],OUT,.9);
  if(K.D){c.beginPath();c.moveTo(-3.4,3);c.lineTo(3.4,3);c.lineTo(3.4,11);c.lineTo(-3.4,11);c.closePath();c.moveTo(-3.4,3);c.quadraticCurveTo(0,.4,3.4,3);rl_S(c,OUT,2.2);rl_S(c,'#5a5056',1);rl_lines(c,[-1.2,3,-1.2,11,1.2,3,1.2,11],'#5a5056',.9);tB_skulls(c,[[0,8,.6]])}
  else{rr(c,-4.4,3,8.8,7,1);fs(c,K.board,OUT,1.1);rl_lines(c,[-3.4,9.2,3,3.8,3.4,9.2,-3,3.8],OUT,1.8);rl_lines(c,[-3.4,9.2,3,3.8,3.4,9.2,-3,3.8],'#e8edf4',.8);rl_lines(c,[-2.6,7.4,-1.2,8.8,2.6,7.4,1.2,8.8],K.gold,1)}
  c.restore()}
/* a wall lantern over the door */
function my_wallLamp(c,K){rl_lines(c,[3.6,-14.6,3.6,-17.6,3.6,-17.6,5.6,-17.6],OUT,2);rl_lines(c,[3.6,-14.6,3.6,-17.6,3.6,-17.6,5.6,-17.6],K.iron,.9)}
function my_yard2(c,st,K,t,op){const Y=K.D?MY_YD:MY_YL;
  tw_still(c,'my_2a',c=>{c.lineCap='round';c.lineJoin='round';rl_ground(c,Y);my_hall(c,K);my_signArm(c,K);my_lanternBody(c,Y,5.6,-17.8)});
  if(K.D)glow(c,-4.9,-28,12,K.light,.45+.15*Math.sin(t*2.3));else glow(c,-4.9,-28,9,K.light,.3);
  my_door(c,K,op,t,-10.4,.4,-9.6);my_lanternLight(c,Y,5.6,-17.8,t);
  {const p=[MY_G2.xa+.8,-77.4];my_flag(c,Y,p[0],p[1],17,10.6,t,K.ban,K.banD,K.banL,K.D?'eye':null,K.D);if(!K.D){const cx=p[0]+17*.42,cy=p[1]+5.3+Math.sin(t*4.6+1.7)*.35;poly(c,[cx-3.4,cy+1.6,cx,cy-1.8,cx+3.4,cy+1.6,cx+3.4,cy+3.6,cx,cy+.2,cx-3.4,cy+3.6]);fs(c,K.gold,OUT,.7)}}
  my_smoke(c,{D:K.D,smoke:K.smoke,fire:K.fire},MY_G2.xa+25.6,-71,t,3,.8);
  my_sign(c,K,t);
  tw_still(c,'my_2b',c=>{c.lineCap='round';c.lineJoin='round';
    /* a lower fence than the first yard's, the men's shields hung along it (skulls in the dark) */
    my_stakes(c,Y,[[-44.5,-19.4,6,9.6,2.6,13],[14.2,43,6,9.4,2.8,37]]);
    my_rope(c,Y,[-44,-3.4,-19.6,-3.6,-44,-9.4,-19.6,-9.6,14.2,-3.6,42.6,-3.4,14.2,-9.6,42.6,-9.4]);
    if(K.D){tB_skulls(c,[[-38.6,-5.6,.9],[-27.4,-5.8,.86],[21,-5.8,.86],[31.6,-5.6,.9]]);rl_lines(c,[-38.6,-10.4,-38.6,-9.6,-27.4,-10.6,-27.4,-9.8,21,-10.6,21,-9.8,31.6,-10.4,31.6,-9.6],K.ironL,1)}
    else my_shields(c,K,[[-38.6,-6,3.8],[-27.4,-6.2,3.8],[21,-6.2,3.8],[31.6,-6,3.8]]);
    /* square gate posts with caps */
    rl_beams(c,[-17,3.2,-17,-21,11.8,3.2,11.8,-21],4.6,K.beam,K.beamL);rl_polys(c,[[-20,-20.6,-14,-20.6,-14.6,-22.6,-19.4,-22.6],[8.8,-20.6,14.8,-20.6,14.2,-22.6,9.4,-22.6]],K.beam,OUT,1);
    rl_ells(c,[[-17,-24.2,2.1],[11.8,-24.2,2.1]],K.D?BONE:K.gold,OUT,1);rl_lines(c,[-19.4,-4,-14.6,-4,-19.4,-14,-14.6,-14,9.4,-4,14.2,-4,9.4,-14,14.2,-14],K.D?BONE2:K.iron,1.2);
    my_grind(c,K,-34.4,7.4);my_swordRack(c,K,32.4,7.6)});
  my_gate(c,Y,op,-14.6,9.4,-12.6,'planks')}
function my_charnel2(c,st,K,t,op){my_yard2(c,st,K,t,op)}

/* ---------- L3a: the Knights' chapter ---------- */
const MY_CL={st:'#aab3c1',stD:'#7c8698',stL:'#ccd3dd',mor:'rgba(38,30,50,.34)',hi:'rgba(255,255,255,.3)',dk:'rgba(40,40,90,.12)',lt:'rgba(255,255,255,.14)',quoin:'#c2c9d4',
  slate:'#5f6b85',slateD:'#46506a',slateL:'#8a95ab',ridge:'#3a4256',lead:'#7d8799',door:'#6b4526',doorD:'#4a2e18',inside:'#2b1a14',light:'255,210,120',iron:'#4d566b',ironL:'#9aa3b2',
  gold:'#e2c25c',goldD:'#b08a2e',goldL:'#f8e08a',red:'#c8443a',redD:'#8c2a26',bell:'#d8a93f',bellD:'#9a6e1e',bellL:'#f6dc84',
  glass1:'#e8574b',glass2:'#3a7fd0',glass3:'#f2d16b',lead2:'#2b2130',plank:'#9a6a3c',plankD:'#6e4626',plankL:'#c8925a',shingle:'#7a6650',shingleD:'#54443a',shingleL:'#a08a70',
  hay:'#e2c272',hayD:'#b8943e',horse:'#ece6dc',horseD:'#b8b0a4',mane:'#5a4a40',lance:'#c9a46a',water:'#6fb0d0',waterL:'#d6eef8'};
const MY_G3={xl:-24,xr:10,ye:-40,xa:-7,ya:-66,vx:16,vy:-7};
/* a pointed arch's outline from x0 to x1, springing at y=top */
function my_ogive(c,x0,x1,top,f){const w=x1-x0,r=w*(f||.86),q=Math.acos((r-w/2)/r);c.moveTo(x0,0);c.lineTo(x0,top);c.arc(x0+r,top,r,Math.PI,Math.PI+q,false);c.arc(x1-r,top,r,-q,0,false);c.lineTo(x1,0)}
/* rings of sound off a struck bell */
function my_rings(c,x,y,rs,col){c.beginPath();for(const r of rs){c.moveTo(x+Math.cos(-.5)*r,y+Math.sin(-.5)*r);c.arc(x,y,r,-.5,.5);c.moveTo(x+Math.cos(Math.PI-.5)*r,y+Math.sin(Math.PI-.5)*r);c.arc(x,y,r,Math.PI-.5,Math.PI+.5)}rl_S(c,col,.8)}
/* the chapter house: the side wall in shade with a lancet, the slate roof, the coped gable, the front of dressed stone with quoins, the portal's arch, the rose window, the carved arms */
function my_chapter(c,K){const G=MY_G3,xl=G.xl,xr=G.xr,ye=G.ye,xa=G.xa,ya=G.ya,vx=G.vx,vy=G.vy;
  /* the side wall */
  poly(c,[xr,0,xr+vx,vy,xr+vx,ye+vy,xr,ye]);fs(c,K.stD,OUT,1.6);
  {const s=[];let r=0;for(let y=-4.4;y>ye;y-=4.4,r++){s.push(xr+.4,y,xr+vx-.4,y+vy);for(let u=(r%2)*.18+.12;u<.98;u+=.36)s.push(xr+vx*u,y+vy*u,xr+vx*u,y+4.4+vy*u)}rl_lines(c,s,'rgba(20,20,40,.35)',.9)}
  {const u0=.42,u1=.62,p=(u,y)=>[xr+vx*u,y+vy*u],a=p(u0,-12),b=p(u1,-12),d=p(u1,-26),m=p((u0+u1)/2,-30),e=p(u0,-26);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(d[0],d[1]);c.quadraticCurveTo(d[0],m[1]+1,m[0],m[1]);c.quadraticCurveTo(e[0],m[1]+1,e[0],e[1]);c.closePath();fs(c,'#3a3a5a',OUT,1.2);
    rl_lines(c,[(a[0]+b[0])/2,(a[1]+b[1])/2,m[0],m[1]+1],K.lead2,.8)}
  /* the roof: slate in rows with staggered joints, the lead ridge with its cresting */
  const Pv=[xa,ya-2.6],ER=[xr+4.2,ye+4.6],S=(u,v)=>[lerp(Pv[0],ER[0],u)+vx*v,lerp(Pv[1],ER[1],u)+vy*v];
  {const a=S(0,0),b=S(0,1.06),d=S(1,1.06),e=S(1,0);poly(c,[a[0],a[1],b[0],b[1],d[0],d[1],e[0],e[1]]);fs(c,K.slate,OUT,1.6)}
  {const n=10,rows=[],j=[],hl=[],alt=[];for(let i=1;i<n;i++){const u=i/n,p0=S(u,0),p1=S(u,1.06);rows.push(p0[0],p0[1],p1[0],p1[1])}
    for(let i=0;i<n;i++){const u0=i/n,u1=(i+1)/n;for(let k=0;k<6;k++){const v=(k+.3+(i%2)*.5)/6.2;const q0=S(u0+.01,v),q1=S(u1-.01,v);j.push(q0[0],q0[1],q1[0],q1[1])}
      if(i%3===1){const a=S(u0,0),b=S(u0,1.06),d=S(u1,1.06),e=S(u1,0);alt.push([a[0],a[1],b[0],b[1],d[0],d[1],e[0],e[1]])}
      if(i%2===0){const v=.1+((i*3)%5)*.17,h0=S(u0+.02,v),h1=S(u0+.02,v+.12);hl.push(h0[0],h0[1]+.4,h1[0],h1[1]+.4)}}
    rl_polys(c,alt,'rgba(20,20,40,.14)');rl_lines(c,j,'rgba(20,20,40,.4)',.8);rl_lines(c,rows,K.slateD,1.2);rl_lines(c,hl,K.slateL,1.1)}
  {const e0=S(1,0),e1=S(1,1.06);poly(c,[e0[0],e0[1],e1[0],e1[1],e1[0],e1[1]+2.4,e0[0],e0[1]+2.4]);rl_F(c,K.slateD)}
  {const r=S(0,1.06);c.beginPath();rl_ml(c,Pv[0],Pv[1],r[0],r[1]);rl_S(c,OUT,4.2);rl_S(c,K.lead,2.4);const cr=[];for(let j2=1;j2<6;j2++){const p=S(0,j2/6*1.06);cr.push([p[0],p[1]-.5,1.3,1])}rl_ells(c,cr,K.lead,OUT,.8)}
  /* the front: a plinth, dressed stone (tA_stones), quoins at the corners, a string course */
  const F=[xl,0,xr,0,xr,ye,xa,ya,xl,ye];poly(c,F);fs(c,K.st,OUT,1.6);
  tA_stones(c,F,xl,xr,-3,ya,4.4,8,7,K);
  poly(c,[xa,ya,xr,ye,xr,0,xr-5,0,xr-5,ye+1,xa+1.6,ya+5]);rl_F(c,'rgba(45,45,95,.14)');
  rr(c,xl-1.2,-3.4,xr-xl+2.4,3.6,.6);fs(c,K.stD,OUT,1.2);rl_lines(c,[xl-.6,-3,xr+.6,-3],K.hi,.9);
  {const Q=[];let r=0;for(let y=-3.4;y>ye+1;y-=4.4,r++){const w=r%2?3:5;Q.push([xl,y,xl+w,y,xl+w,y-4.2,xl,y-4.2],[xr-w,y,xr,y,xr,y-4.2,xr-w,y-4.2])}rl_polys(c,Q,K.quoin,'rgba(38,30,50,.4)',.8)}
  rr(c,xl-.8,ye-1,xr-xl+1.6,2.2,.6);fs(c,K.stL,OUT,1.1);
  /* the coped gable: a band of coping stones up both slopes, kneelers at the eaves */
  {const L=[xl-1.4,ye+.4,xa,ya-1.2,xr+1.4,ye+.4];c.beginPath();c.moveTo(L[0],L[1]);c.lineTo(L[2],L[3]);c.lineTo(L[4],L[5]);rl_S(c,OUT,5.4);rl_S(c,K.stL,3.2);c.beginPath();c.moveTo(L[0]+.6,L[1]-1.2);c.lineTo(L[2],L[3]-1.2);rl_S(c,'#ffffff',.9);
    rl_polys(c,[[xl-2.4,ye+1.4,xl+3.4,ye+1.4,xl+3.4,ye-2.6,xl-2.4,ye-2.6],[xr-3.4,ye+1.4,xr+2.4,ye+1.4,xr+2.4,ye-2.6,xr-3.4,ye-2.6]],K.stL,OUT,1.1)}
  /* the rose window: tracery and coloured glass */
  {const x=xa,y=-52,R=5.6;ell(c,x,y,R+1.6,R+1.6);fs(c,K.stL,OUT,1.3);ell(c,x,y,R,R);rl_F(c,K.glass2);
    c.beginPath();for(let i=0;i<8;i+=2){const a0=i*TAU/8,a1=(i+1)*TAU/8;c.moveTo(x,y);c.arc(x,y,R,a0,a1);c.closePath()}rl_F(c,K.glass1);
    ell(c,x,y,2,2);rl_F(c,K.glass3);c.beginPath();for(let i=0;i<8;i++){const a=i*TAU/8;rl_ml(c,x+Math.cos(a)*1.8,y+Math.sin(a)*1.8,x+Math.cos(a)*R,y+Math.sin(a)*R)}c.moveTo(x+2,y);c.arc(x,y,2,0,TAU);rl_S(c,K.lead2,1);
    c.beginPath();c.arc(x,y,R+.8,Math.PI*1.05,Math.PI*1.55);rl_S(c,'#ffffff',.9)}
  /* the arms of the chapter carved over the door: a gold shield with a red cross, in a niche */
  {const x=-7,y=-33.6;c.beginPath();c.moveTo(x-5.6,y+5.4);c.lineTo(x-5.6,y-3);c.quadraticCurveTo(x,y-9,x+5.6,y-3);c.lineTo(x+5.6,y+5.4);c.closePath();fs(c,K.stD,OUT,1.1);
    c.beginPath();c.moveTo(x-3.8,y-3);c.quadraticCurveTo(x,y-3.8,x+3.8,y-3);c.lineTo(x+3.8,y+.8);c.quadraticCurveTo(x+3.2,y+4.4,x,y+5.8);c.quadraticCurveTo(x-3.2,y+4.4,x-3.8,y+.8);c.closePath();fs(c,K.gold,OUT,1.1);
    rl_lines(c,[x,y-2.6,x,y+4.6,x-3.2,y-.2,x+3.2,y-.2],K.red,1.6)}
  /* the portal: a ring of voussoirs, the hood mould */
  c.beginPath();my_ogive(c,-15.4,1.4,-15);c.closePath();fs(c,K.stL,OUT,1.4);
  c.beginPath();c.moveTo(-17,-14.6);my_ogive(c,-17,3,-14.6);rl_S(c,OUT,1);
  c.beginPath();c.moveTo(-13,0);c.lineTo(-13,-15);c.moveTo(-1,0);c.lineTo(-1,-15);rl_S(c,'rgba(38,30,50,.3)',.8)}
/* the door: two oak leaves under the pointed arch, iron studs and strap hinges; they swing in (op 0..1) and the light spills out */
function my_portal(c,K,op,t){const x0=-13,x1=-1,top=-15,P=()=>{c.beginPath();my_ogive(c,x0,x1,top,.9);c.closePath()};
  P();rl_F(c,K.inside);if(op>0){glow(c,-7,-12,18,K.light,.55*op+.15);P();rl_F(c,`rgba(${K.light},${.32*op})`)}
  c.save();P();c.clip();const w=6*(1-op*.82),L=[[x0,x0+w],[x1-w,x1]],D=K.D;
  c.beginPath();for(const q of L)c.rect(q[0],top-12,q[1]-q[0],12-top+1);fs(c,K.door,OUT,1.1);
  {const s=[];for(const q of L)for(let i=1;i<3;i++){const x=lerp(q[0],q[1],i/3);s.push(x,-.4,x,top-10)}rl_lines(c,s,K.doorD,.9)}
  {const s=[];for(const q of L)for(const y of[-3.4,-10.4,top-1])s.push(q[0]+.4,y,q[1]-.4,y);rl_lines(c,s,OUT,2.2);rl_lines(c,s,D?BONE2:K.iron,1.1)}
  {const d=[];for(const q of L)for(const y of[-6.8,-13.6])for(let x=q[0]+1;x<q[1]-.6;x+=1.8)d.push([x,y,.35]);rl_ells(c,d,D?BONE2:K.ironL)}
  if(op<.4){rl_ells(c,[[x0+w-1.2,-7.6,.8],[x1-w+1.2,-7.6,.8]],D?BONE:K.gold,OUT,.6)}c.restore()}
/* long banners hanging from iron rods: gold with a red cross, their tails stirring; B = [[x,y,length,phase],...] (8 draws for all) */
function my_hangBanners(c,K,B,t){const R=[],X=[],L=[];c.beginPath();for(const b of B){const x=b[0],y=b[1],Ln=b[2],sw=Math.sin(t*1.7+b[3])*1.3,w=3.6;R.push(x-w-1.6,y,x+w+1.6,y);
    c.moveTo(x-w,y);c.lineTo(x+w,y);c.quadraticCurveTo(x+w+sw*.3,y+Ln*.6,x+w+sw,y+Ln);c.lineTo(x+sw*.9,y+Ln-3.4);c.lineTo(x-w+sw,y+Ln);c.quadraticCurveTo(x-w+sw*.3,y+Ln*.6,x-w,y);c.closePath();
    const cy=y+Ln*.42,cx=x+sw*.4;X.push(cx,cy-4.6,cx+sw*.1,cy+4.6,cx-2.8,cy-1.4,cx+2.8,cy-1.4);L.push(x-w+.8,y+1,x-w+.9,y+Ln*.7)}
  fs(c,K.gold,OUT,1.3);
  c.beginPath();for(const b of B){const x=b[0],y=b[1],Ln=b[2],sw=Math.sin(t*1.7+b[3])*1.3,w=3.6;c.moveTo(x+1,y);c.lineTo(x+w,y);c.quadraticCurveTo(x+w+sw*.3,y+Ln*.6,x+w+sw,y+Ln);c.lineTo(x+sw*.9,y+Ln-3.4);c.quadraticCurveTo(x+1+sw*.3,y+Ln*.6,x+1,y);c.closePath()}rl_F(c,K.D?'rgba(0,0,0,.3)':'rgba(120,70,10,.22)');
  rl_lines(c,X,OUT,2.6);rl_lines(c,X,K.red,1.5);rl_lines(c,L,K.goldL,.9);rl_lines(c,R,OUT,2.4);rl_lines(c,R,K.iron,1.1)}
/* the bell-cote on the apex: two piers, the arch, a cap and a gold cross (still); the bell (live) */
function my_belfry(c,K){const x=MY_G3.xa,y=MY_G3.ya;rr(c,x-5.4,y-10.6,10.8,12,.8);fs(c,K.st,OUT,1.3);c.beginPath();c.moveTo(x-2.8,y+.4);c.lineTo(x-2.8,y-6.4);c.arc(x,y-6.4,2.8,Math.PI,0);c.lineTo(x+2.8,y+.4);c.closePath();rl_F(c,'#2b2130');
  rl_lines(c,[x-4.8,y-9.4,x-4.8,y,x+3.6,y-9.4,x+3.6,y],'#ffffff',.6);poly(c,[x-6.4,y-10.2,x+6.4,y-10.2,x,y-14.6]);fs(c,K.stL,OUT,1.2);
  rl_lines(c,[x,y-14.4,x,y-19.4,x-1.8,y-17.6,x+1.8,y-17.6],OUT,2.4);rl_lines(c,[x,y-14.4,x,y-19.4,x-1.8,y-17.6,x+1.8,y-17.6],K.gold,1.1);rl_lines(c,[x-2.6,y-8.2,x+2.6,y-8.2],K.iron,1)}
function my_bell(c,K,op,t){const x=MY_G3.xa,y=MY_G3.ya-8;c.save();c.translate(x,y);c.rotate(Math.sin(t*22)*op*.5);c.beginPath();c.moveTo(-2.6,5);c.quadraticCurveTo(-2.4,.6,0,.2);c.quadraticCurveTo(2.4,.6,2.6,5);c.lineTo(3,5.6);c.lineTo(-3,5.6);c.closePath();fs(c,K.bell,OUT,1);
  rl_lines(c,[-1.4,4.6,-1.2,1.6],K.bellL,.8);ell(c,0,6.2,.8,.8);fs(c,K.bellD,OUT,.6);c.restore();if(op>.3){c.globalAlpha=op;my_rings(c,x,y+3,[6.4,9],'rgba(255,240,180,.8)');c.globalAlpha=1}}
/* the stable: a timber lean-to with a shingled roof, a half door, hay, a horseshoe over the door (x0..x1 its front) */
const MY_ST={x0:13,x1:38,h:15,rh:22,vx:7,vy:-4};
function my_stable(c,K){const S=MY_ST,x0=S.x0,x1=S.x1,h=S.h,vx=S.vx,vy=S.vy;
  poly(c,[x1,0,x1+vx,vy,x1+vx,-h-4+vy,x1,-h]);fs(c,K.plankD,OUT,1.4);rl_lines(c,[x1+vx*.5,vy*.5,x1+vx*.5,-h-2+vy*.5],'rgba(30,15,5,.4)',.8);
  poly(c,[x0-1.6,-h+.6,x1+1.6,-h+.6,x1+1.6+vx,-S.rh+vy,x0-1.6+vx*.2,-S.rh-1.4]);fs(c,K.shingle,OUT,1.4);
  {const s=[],j=[];for(let i=1;i<4;i++){const u=i/4,y0=lerp(-h+.6,-S.rh-1.4,u);s.push(x0-1.6+vx*.2*u,y0,x1+1.6+vx*u,lerp(-h+.6,-S.rh+vy,u))}for(let i=0;i<4;i++)for(let x=x0+1+(i%2)*2;x<x1;x+=4.2){const u=(i+.5)/4;j.push(x+vx*u*.6,lerp(-h+.6,-S.rh-1,u)-1.4,x+vx*u*.6,lerp(-h+.6,-S.rh-1,u)+1.4)}rl_lines(c,s,K.shingleD,1);rl_lines(c,j,K.shingleD,.7);rl_lines(c,[x0,-h-.4,x1,-h-.4],K.shingleL,1)}
  rr(c,x0,-h,x1-x0,h,0);fs(c,K.plank,OUT,1.5);{const b=[];for(let x=x0+3;x<x1-1;x+=3)b.push(x,-.6,x,-h+.6);rl_lines(c,b,K.plankD,.8)}rl_lines(c,[x0+.8,-1,x0+.8,-h+1],K.plankL,.9);
  /* the half door: the dark stall above it, the lower leaf of planks with a brace */
  rr(c,19,-13.6,9.6,13.6,.4);fs(c,K.inside,OUT,1.2);rr(c,19,-6.4,9.6,6.4,.4);fs(c,K.plankD,OUT,1.1);rl_lines(c,[19.6,-.8,28,-5.8,19.6,-5.6,28,-5.6,19.6,-1,28,-1],K.plank,1);
  rl_beams(c,[18.4,0,18.4,-14.4,29.2,0,29.2,-14.4,17.6,-14.4,30,-14.4],1.4,K.plankD,K.plankL);
  c.beginPath();c.arc(23.8,-16.6,1.6,Math.PI*.15,Math.PI*.85,true);rl_S(c,OUT,2);rl_S(c,K.ironL,.9);
  /* hay in a rack by the door, a bale */
  rr(c,31,-12,5.6,6,.8);fs(c,K.hay,OUT,1.1);rl_lines(c,[31.6,-10,35.8,-11,31.8,-8,36,-8.4,32.6,-12,32,-14,34.2,-12,35,-14.4],K.hayD,.8);rl_beams(c,[30.6,-12,36.6,-12,30.6,-6,36.6,-6],.9,K.plankD)}
/* the horse looking over the half door: white with a dark mane, a red and gold bridle; it tosses its head now and then */
function my_horse(c,K,t,D){const ph=t%7,toss=ph<.9?Math.sin(ph/.9*Math.PI)*.3:0,nod=Math.sin(t*1.4)*.05;c.save();c.translate(22.6,-6.4);c.rotate(-toss+nod);
  const hc=D?'#3a3540':K.horse,hd=D?'rgba(0,0,0,.3)':'rgba(90,80,70,.22)';
  /* the neck rising out of the stall, the long head reaching forward and down, the muzzle */
  c.beginPath();c.moveTo(1,-11.6);c.lineTo(1.8,-15);c.lineTo(3.2,-11.4);c.closePath();c.moveTo(-3.2,1);c.quadraticCurveTo(-4.4,-6,-1.4,-10.6);c.quadraticCurveTo(1,-12.6,3.6,-11.6);c.quadraticCurveTo(7.6,-9.4,10.6,-5.2);c.quadraticCurveTo(11.6,-3.2,10,-2.4);c.quadraticCurveTo(7.6,-1.8,5.4,-3.4);c.quadraticCurveTo(3.4,-4.4,3,-1.6);c.lineTo(3,1);c.closePath();fs(c,hc,OUT,1.3);
  c.beginPath();c.moveTo(5.4,-3.4);c.quadraticCurveTo(7.6,-1.8,10,-2.4);c.quadraticCurveTo(11.6,-3.2,10.6,-5.2);c.quadraticCurveTo(8.6,-4.4,5.4,-3.4);c.closePath();c.moveTo(-3.2,1);c.quadraticCurveTo(-2.2,-4,.4,-5.4);c.lineTo(1.8,1);c.closePath();rl_F(c,hd);
  /* the mane down the neck, the forelock, an ear */
  c.beginPath();c.moveTo(-3.4,.4);c.quadraticCurveTo(-5,-6,-2,-10.8);c.lineTo(-1.2,-13);c.lineTo(.6,-11.4);c.quadraticCurveTo(-2.2,-7,-1.4,.4);c.closePath();fs(c,D?'#1c1820':K.mane,OUT,.9);
  if(D){glow(c,4.4,-8.6,6,'90,160,255',.9);rl_ells(c,[[4.4,-8.6,.8,.8]],'#bfe0ff');rl_lines(c,[2.4,-10.4,8.6,-3.4,3,-6.6,8,-6.4],BONE2,.9)}
  else{rl_lines(c,[2.6,-10.6,3.4,-4.6,3.4,-6.4,9.4,-5.6],K.red,1.3);rl_ells(c,[[3.4,-6.4,.65],[2.6,-10.4,.6]],K.gold);rl_ells(c,[[4.6,-8.6,.7,.8]],'#2b1a12');rl_ells(c,[[4.8,-8.9,.25]],'#ffffff');rl_ells(c,[[9.8,-3.6,.5,.35]],K.horseD);rl_lines(c,[-2.6,-1,-3,-6],'#ffffff',.9)}
  c.restore()}
/* a rack of lances with their pennons (x,y = its foot) */
function my_lances(c,K,x,y){rl_beams(c,[x,y,x,y-18,x+12,y,x+12,y-18,x-2,y-16,x+14,y-16],1.5,K.plankD,K.plankL);
  const L=[[x+2,y,x+2.6,y-58],[x+6,y,x+6.2,y-62],[x+10,y,x+10.8,y-56]];rl_lines(c,[].concat(...L),OUT,2.6);rl_lines(c,[].concat(...L),K.lance,1.3);
  rl_lines(c,[].concat(...L.map(l=>[l[0]+.5,l[1]-2,l[2]+.5,l[3]+6])),'#ffffff',.5);
  rl_polys(c,L.map(l=>[l[2]-.9,l[3]+1.2,l[2],l[3]-3.2,l[2]+.9,l[3]+1.2]),K.D?'#8a8f9a':'#e8edf4',OUT,.8);
  const P=L.map((l,i)=>[l[2]+.4,l[3]+3,l[2]+9.4,l[3]+4.6+(i%2),l[2]+6.4,l[3]+5.8,l[2]+9,l[3]+7.4,l[2]+.4,l[3]+8]);rl_polys(c,P.filter((p,i)=>i!==1),K.red,OUT,1);rl_polys(c,[P[1]],K.gold,OUT,1);
  rl_lines(c,[].concat(...P.map(p=>[p[0]+.6,p[1]+1.2,p[2]-2,p[3]+.6])),'rgba(255,255,255,.4)',.8)}
/* the low wall of the chapter's yard with its coping, the gate piers and their gold balls, a stone trough (x pairs of the wall runs) */
function my_wall3(c,K,runs){const B=[],T=[],M=[];for(const r of runs){B.push([r[0],2,r[1],2,r[1],-5,r[0],-5]);T.push([r[0]-.6,-4.6,r[1]+.6,-4.6,r[1]+.2,-7.4,r[0]-.2,-7.4]);for(let x=r[0]+3;x<r[1]-1;x+=5.2)M.push(x,1.6,x,-1.6,x+2.6,-1.6,x+2.6,-4.6);M.push(r[0]+.4,-1.6,r[1]-.4,-1.6)}
  rl_polys(c,B,K.st,OUT,1.3);rl_lines(c,M,K.mor,.9);rl_polys(c,T,K.stL,OUT,1.2);rl_lines(c,[].concat(...T.map(p=>[p[0]+1,p[5]+.7,p[2]-1,p[5]+.7])),'#ffffff',.7)}
function my_piers(c,K){const P=[[-19.6,-14.4],[9.4,14.2]];rl_polys(c,P.map(p=>[p[0],2.4,p[1],2.4,p[1],-17,p[0],-17]),K.st,OUT,1.3);rl_polys(c,P.map(p=>[p[1]-1.6,2,p[1],2,p[1],-17,p[1]-1.6,-17]),'rgba(45,45,95,.16)');
  rl_lines(c,[].concat(...P.map(p=>[p[0]+.4,-4,p[1]-.4,-4,p[0]+.4,-8.6,p[1]-.4,-8.6,p[0]+.4,-13,p[1]-.4,-13])),K.mor,.9);rl_lines(c,[].concat(...P.map(p=>[p[0]+.8,1.6,p[0]+.8,-16.4])),K.hi,.9);
  rl_polys(c,P.map(p=>[p[0]-1,-16.6,p[1]+1,-16.6,p[1]+.4,-18.6,p[0]-.4,-18.6]),K.stL,OUT,1.1);rl_polys(c,P.map(p=>[p[0],-18.6,p[1],-18.6,(p[0]+p[1])/2,-22]),K.stL,OUT,1.1);rl_ells(c,P.map(p=>[(p[0]+p[1])/2,-23.4,1.8,1.8]),K.gold,OUT,1)}
function my_trough(c,K,x,y){poly(c,[x-6.4,y,x+6.4,y,x+6.8,y-5,x-6.8,y-5]);fs(c,K.st,OUT,1.3);ell(c,x,y-5,6.8,1.8);fs(c,K.stL,OUT,1.1);ell(c,x,y-5,5.6,1.1);rl_F(c,K.water);rl_lines(c,[x-3,y-5.2,x+.4,y-5.2],K.waterL,.7);rl_lines(c,[x-5.6,y-1.6,x+5.6,y-1.6],K.mor,.8)}
function my_chapter3(c,st,K,t,op){const Y=MY_YL;
  tw_still(c,'my_3a',c=>{c.lineCap='round';c.lineJoin='round';rl_ground(c,Y);my_lances(c,K,-42,-10);my_chapter(c,K);my_belfry(c,K);my_stable(c,K)});
  my_bell(c,K,op,t);glow(c,MY_G3.xa,-52,8,'255,200,140',.25);
  my_portal(c,K,op,t);my_horse(c,K,t,false);
  my_hangBanners(c,K,[[-19.6,-39.8,22,0],[5.6,-39.8,22,1.7]],t);
  tw_still(c,'my_3b',c=>{c.lineCap='round';c.lineJoin='round';my_wall3(c,K,[[-44.4,-19.6],[14.2,44]]);my_piers(c,K);my_trough(c,K,33,8.4)});
  my_gate(c,{D:false,iron:K.iron,gold:K.gold,light:K.light},op,-14.4,9.4,-13.6,'iron')}

/* ---------- L3a dead: the Wights' barrow ---------- */
const MY_BD={D:true,turf:'#3e4236',turfD:'#2a2c26',turfL:'#5e6450',st:'#5d5866',stD:'#3e3a46',stL:'#8a8494',mor:'rgba(0,0,0,.4)',rune:'120,190,255',inside:'#06040a',light:'90,160,255',
  blade:'#7a808c',bladeL:'#aab0bc',grip:'#2a1f1c',guard:'#5a5056',rag:'#3a2a2e',wood:'#4e423e',woodL:'#857468',bell:'#5a6a5a',bellD:'#34403a',bellL:'#8aa08a',ban:'#5e0a0e',banD:'#3a0608',banL:'#7a1a1c',mark:BONE};
/* the barrow: a long mound of dead turf seen end-on, its dry-stone facade, the kerb, swords planted in it */
function my_barrow(c,K){
  c.beginPath();c.moveTo(-40,2);c.bezierCurveTo(-40,-22,-24,-40,-4,-40.6);c.bezierCurveTo(16,-41,36,-24,38,0);c.quadraticCurveTo(0,8,-40,2);c.closePath();fs(c,K.turf,OUT,1.6);
  c.beginPath();c.moveTo(-4,-40.6);c.bezierCurveTo(16,-41,36,-24,38,0);c.quadraticCurveTo(26,3.6,14,4.6);c.bezierCurveTo(22,-12,14,-34,-4,-40.6);c.closePath();rl_F(c,'rgba(0,0,0,.24)');
  c.beginPath();c.moveTo(-37.6,-6);c.bezierCurveTo(-36,-24,-22,-38,-6,-39.2);rl_S(c,K.turfL,1.4);
  {const g=[];for(const q of[[-30,-18],[-18,-30],[-6,-35],[10,-33],[22,-22],[-24,-8],[28,-10],[4,-24],[-12,-20]]){const x=q[0],y=q[1];g.push(x-1.6,y,x-2.4,y-3,x,y,x+.2,y-3.6,x+1.6,y,x+2.6,y-2.8)}rl_lines(c,g,K.turfL,.9)}
  /* the facade of dry stone either side of the portal */
  c.save();c.beginPath();c.moveTo(-26,4);c.lineTo(-24,-18);c.quadraticCurveTo(-6,-26,12,-18);c.lineTo(14,4.6);c.closePath();c.clip();
  c.beginPath();c.moveTo(-26,4);c.lineTo(-24,-18);c.quadraticCurveTo(-6,-26,12,-18);c.lineTo(14,4.6);c.closePath();rl_F(c,K.stD);
  {const m=[],li=[];let r=0;for(let y=2;y>-26;y-=2.6,r++){m.push(-27,y,15,y);for(let x=-26+(r%2)*2.4;x<14;x+=4.8){m.push(x,y,x,y-2.6);if(my_h(r*9+x)<.22)li.push([x+.3,y-.3,x+4.4,y-.3,x+4.4,y-2.2,x+.3,y-2.2])}}rl_polys(c,li,K.st);rl_lines(c,m,'rgba(0,0,0,.45)',.8)}
  c.restore();c.beginPath();c.moveTo(-26,4);c.lineTo(-24,-18);c.quadraticCurveTo(-6,-26,12,-18);c.lineTo(14,4.6);rl_S(c,OUT,1.4);
  /* the kerb of slabs along the foot */
  {const K2=[];for(const q of[[-38,1.6,4.2,7],[-32,3.4,4.6,8],[20,4,4.4,7.6],[26.4,3,4.6,8.4],[32.6,1.4,4,6.6]])K2.push([q[0]-q[2]/2,q[1],q[0]+q[2]/2,q[1],q[0]+q[2]/2-.4,q[1]-q[3],q[0]-q[2]/2+.6,q[1]-q[3]-1]);rl_polys(c,K2,K.st,OUT,1.2);rl_lines(c,[].concat(...K2.map(p=>[p[6]+.4,p[7]+1,p[2]-.8,p[3]-1])),K.stD,.8);rl_lines(c,[].concat(...K2.map(p=>[p[0]+.6,p[1]-1,p[6]+.4,p[7]+1.2])),K.stL,.8)}
  /* swords of dead knights planted in the mound, a rag on one */
  {const S=[[-26,-24,.18],[-14,-33,-.08],[8,-34,.1],[22,-21,-.2]],Bl=[],Gd=[],Gp=[],Pm=[];for(const s of S){const x=s[0],y=s[1],ux=-Math.sin(s[2]),uy=-Math.cos(s[2]),px=-uy,py=ux;
      Bl.push(x,y+1,x+ux*6.4,y+uy*6.4);Gd.push(x+ux*6.8-px*3.2,y+uy*6.8-py*3.2,x+ux*6.8+px*3.2,y+uy*6.8+py*3.2);Gp.push(x+ux*7,y+uy*7,x+ux*10.2,y+uy*10.2);Pm.push([x+ux*11,y+uy*11,1.3])}
    rl_lines(c,Bl,OUT,3.4);rl_lines(c,Bl,K.blade,1.8);rl_lines(c,Gp,OUT,2.8);rl_lines(c,Gp,K.grip,1.5);rl_lines(c,Gd,OUT,2.8);rl_lines(c,Gd,K.guard,1.4);rl_ells(c,Pm,K.guard,OUT,.8);rl_lines(c,Bl.map((v,i)=>v+(i%2?0:-.5)),K.bladeL,.5);
    rl_lines(c,[-14.6,-38,-17.6,-33,-14.2,-37.6,-15.4,-31.6],K.rag,1.4)}}
/* the portal: two uprights and a lintel with runes; the slab that closes it slides aside (op) on the blue fire within */
function my_barrowDoor(c,K,op,t){const x0=-11,x1=-1.6,top=-22;
  rr(c,x0,top,x1-x0,-top+2,0);rl_F(c,K.inside);const f=.7+.3*Math.sin(t*6.3)*Math.sin(t*2.1);glow(c,(x0+x1)/2,-6,12+op*10,K.light,.35+op*.5);
  if(op>.05){c.save();rr(c,x0,top,x1-x0,-top+2,0);c.clip();for(const q of[[-8.4,1],[-5.4,1.3],[-2.8,.9]]){const x=q[0],s=q[1]*(.6+op*.6);c.beginPath();c.moveTo(x-2.2*s,1);c.quadraticCurveTo(x-3*s,-5*s,x+Math.sin(t*5+x)*.8,-(9+f*3)*s);c.quadraticCurveTo(x+2.8*s,-5*s,x+2.2*s,1);c.closePath();rl_F(c,`rgba(140,200,255,${.75*op})`)}c.restore()}
  const sx=-op*8.6;c.save();rr(c,x0-.2,top-.2,x1-x0+.4,-top+2.4,0);c.clip();rr(c,x0+sx,top,x1-x0,-top+2,0);fs(c,K.stD,OUT,1.2);rl_lines(c,[x0+sx+1,top+5,x1+sx-1.4,top+4.4,x0+sx+1.4,top+12,x1+sx-1,top+12.6],'rgba(0,0,0,.4)',.9);
  tB_skulls(c,[[(x0+x1)/2+sx,-10,.5]]);c.restore();
  if(op<.15){rl_lines(c,[x1-.4,1,x1-.4,top+1],`rgba(${K.light},${.6+.25*Math.sin(t*3)})`,1)}}
function my_portalStones(c,K){rl_polys(c,[[-15.8,3,-11,3,-11.2,-23,-15.4,-24.4],[-1.6,3,3.2,3.4,2.8,-24,-1.4,-23]],K.st,OUT,1.3);rl_lines(c,[-15,2,-14.8,-23,-.8,2.4,-.6,-22.4],K.stL,.9);
  poly(c,[-18.6,-22,5.6,-22,5,-28.6,-18,-29.4]);fs(c,K.st,OUT,1.4);rl_lines(c,[-17.6,-28.4,4.6,-27.6],K.stL,.9);rl_lines(c,[-17.6,-22.6,5,-22.6],'rgba(0,0,0,.35)',1);
  rl_lines(c,[-14,-26.4,-13,-24.4,-12,-26.4,-9,-24.2,-9,-27,-7.6,-25.6,-6.2,-27,-6.2,-24.2,-3,-24.4,-2,-27,-1,-24.4,1.6,-26.8,2.4,-24.2],'rgba(90,160,255,.75)',.9)}
/* the dead tree and its cracked bell; the torn banner on a broken lance in the mound */
function my_deadTree(c,K){const L=[33,4,31.6,-20,31.6,-20,29.4,-44,29.4,-44,27,-58,31.6,-20,38.6,-36,29.4,-44,18,-50,18,-50,10.6,-51.4,24,-48.4,22,-56,38.6,-36,41,-44];rl_lines(c,L,OUT,4.6);rl_lines(c,L,K.wood,2.6);rl_lines(c,[30.8,-6,30.4,-30,28.6,-46,26.6,-56],K.woodL,.8);
  rl_lines(c,[18,-50,18,-46.6],OUT,1.6);rl_lines(c,[18,-50,18,-46.6],K.woodL,.7)}
function my_crackedBell(c,K,op,t){const x=18,y=-46.4;c.save();c.translate(x,y);c.rotate(Math.sin(t*22)*op*.5+Math.sin(t*.9)*.04);c.beginPath();c.moveTo(-3.4,7);c.quadraticCurveTo(-3.2,.8,0,.2);c.quadraticCurveTo(3.2,.8,3.4,7);c.lineTo(4,7.8);c.lineTo(-4,7.8);c.closePath();fs(c,K.bell,OUT,1.1);
  rl_lines(c,[-1.8,6.6,-1.6,2],K.bellL,.8);rl_lines(c,[1.2,1.4,.4,3.6,1.6,5,.8,7.6],OUT,.9);ell(c,0,8.6,1,1);fs(c,K.bellD,OUT,.7);c.restore();
  if(op>.3){c.globalAlpha=op;my_rings(c,x,y+4,[7,10.4],'rgba(150,200,255,.8)');c.globalAlpha=1}}
function my_barrow3(c,st,K,t,op){const Y=MY_YD;
  tw_still(c,'my_3a',c=>{c.lineCap='round';c.lineJoin='round';rl_ground(c,Y);
    rl_polys(c,[[-44,-4,-39,-4.4,-39.6,-26,-42.4,-28.6,-44.6,-25]],K.st,OUT,1.3);rl_lines(c,[-43.4,-6,-43.8,-24,-41.6,-12,-41,-15,-42.6,-17,-41.2,-20],'rgba(90,160,255,.55)',.8);
    my_deadTree(c,K);my_barrow(c,K);
    rl_beams(c,[-4.6,-39,-4,-76.4],1.4,'#3a2e2c','#5e4e4a');rl_polys(c,[[-4.9,-76.4,-3.7,-76.4,-4.2,-79]],K.blade,OUT,.7)});
  my_flag(c,{mark:BONE},-3.4,-75.4,15.6,10,t,K.ban,K.banD,K.banL,'eye',true);
  my_crackedBell(c,K,op,t);
  my_barrowDoor(c,K,op,t);
  tw_still(c,'my_3b',c=>{c.lineCap='round';c.lineJoin='round';my_portalStones(c,K);tB_skulls(c,[[-21,4.6,.6],[9,5.4,.56],[-30,6.4,.5],[38.6,6,.5]])})}

/* ---------- the wrap: levels 1, 2 and 3a here; the Rangers' lodge in 0470 ---------- */
function my_look(c,l,st,D){st=st||{};const t=st.t||0,op=clamp(st.fire||0,0,1);c.save();c.lineCap='round';c.lineJoin='round';
  try{if(l<=1){if(D)my_pit1(c,st,MY_YD,t,op);else my_yard1(c,st,MY_YL,t,op)}else if(l===2)my_yard2(c,st,D?MY_HD:MY_HL,t,op);else if(D)my_barrow3(c,st,MY_BD,t,op);else my_chapter3(c,st,MY_CL,t,op)}finally{c.restore()}return true}
const _myL=TOWER_ART.muster;TOWER_ART.muster=function(c,l,st){if(l>=3&&st.br==='b')return _myL(c,l,st);if(!my_look(c,l,st,false))return _myL(c,l,st)};
const _myD=DTOWER_ART.muster;DTOWER_ART.muster=function(c,l,st){if(l>=3&&st.br==='b')return _myD(c,l,st);if(!my_look(c,l,st,true))return _myD(c,l,st)};
