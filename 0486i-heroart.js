/* ================= hero drawings: HERO_ART[k](c, a, k, t, o) =================
   a walk phase, k attack 0..1, t seconds, o {rank 1..3, sk big skill 0..1, q quick skill 0..1, carry}; DEAD draws each one's long-night look.
   Helper prefixes: av_ Aveline, hb_ Hob, cr_ Corin, mv_ Maeve, kp_ Osric, gr_ Tamsin. Used by 0486j-herodraw.js. */

/* ---------------- Dame Aveline (aveline) ---------------- */
/* ================= Dame Aveline =================
   o.sk 0..1 = Shield slam: lift (0-.5), slam (.5-.8), hold. Origin between the feet, facing right, ~60 to the top of the helm. */
const AV_L={D:false,steel:'#d5dce7',steelD:'#9ea8b8',steelDD:'#68728a',steelL:'#f8fafd',blue:'#2a5db0',blueD:'#1b3f7e',blueL:'#5a8fdb',gold:'#e7bf4f',goldD:'#a8801f',goldL:'#ffe58c',
  plume:'#d1483b',plumeD:'#8c2a26',plumeL:'#f48a72',lining:'#a02c30',liningD:'#6e1c20',skin:'#efc39a',skinD:'#c48e66',hair:'#8f4220',hairD:'#5e2810',hairL:'#c56c34',
  belt:'#5a3420',beltL:'#8a5a30',blade:'#eef2f7',bladeD:'#a9b3c2',grip:'#5a3420',mail:'#a7b0c0',mailD:'#6e7688',slit:'#1b1020',star:'#ffd75a',glow:'255,214,110',shade:'rgba(30,40,90,.24)',shadeS:'rgba(40,50,95,.22)'};
const AV_D={D:true,steel:'#4c4757',steelD:'#34303d',steelDD:'#1f1b26',steelL:'#8e8aa2',blue:'#20253c',blueD:'#12141f',blueL:'#3a4266',gold:'#8a8070',goldD:'#5a5248',goldL:'#b8ac96',
  plume:'rgba(120,180,255,.85)',plumeD:'rgba(60,110,220,.8)',plumeL:'rgba(220,240,255,.95)',lining:'#3a1418',liningD:'#22090c',skin:'#9aa0a0',skinD:'#6a7070',hair:'#2a2228',hairD:'#16121a',hairL:'#4a3e44',
  belt:'#241a1e',beltL:'#3a2e30',blade:'#9aa0ad',bladeD:'#5a5e6a',grip:'#241a1e',mail:'#5a5560',mailD:'#3a3540',slit:'#0e0608',star:'#9fd0ff',glow:'120,180,255',shade:'rgba(0,0,0,.35)',shadeS:'rgba(0,0,0,.3)'};
/* the legs and the body: a longer stride than the soldiers' (my_pose), the hero's height */
function av_pose(a,t,lunge,crouch){const walk=a!==0,sw=Math.sin(a),bob=(walk?Math.abs(sw)*1.6-.4:Math.sin(t*2.2)*.35)+crouch;
  const hip=-21+bob,sho=-43.5+bob*.92,L=[],B=[];
  for(const g of[[-3.4,Math.PI],[3.2,0]]){const x0=g[0],ph=g[1],st=walk?Math.sin(a+ph)*7:(ph?-1.4:1.6)+(ph?-lunge*1.5:lunge*4.4),lift=walk?Math.max(0,Math.cos(a+ph))*3:0,fx=x0+st,fy=-lift,hx=x0*.45+lunge*.9,
    kn=rl_ik(hx,hip,fx,fy-3,10.6,9.6,1,0);L.push([hx,hip,kn[0],kn[1],fx,fy-3]);B.push([fx,fy])}
  return{walk,sw,bob,hip,sho,L,B,fl:walk?Math.cos(a)*2.2:Math.sin(t*1.7)*.7}}
/* the heater shield on its own (local: the centre of its face), three-quarter on: the rim, the field, the star; r = rank */
function av_shield(c,P,r,t,lit){const D=P.D;c.save();c.scale(.86,1);
  const S=(w,h)=>{c.beginPath();c.moveTo(-w,-h*.48);c.quadraticCurveTo(0,-h*.6,w,-h*.48);c.lineTo(w,h*.02);c.quadraticCurveTo(w*.92,h*.42,0,h*.62);c.quadraticCurveTo(-w*.92,h*.42,-w,h*.02);c.closePath()};
  S(11.4,27.5);fs(c,r>=3?P.goldL:r>=2?P.gold:P.steel,OUT,1.6);
  S(9.4,24.2);fs(c,P.blue,r>=2?P.goldD:P.steelDD,.9);
  /* the far half in shade, a gloss down the near half */
  c.save();S(9.4,24.2);c.clip();c.fillStyle=P.blueD;c.fillRect(1.2,-16,12,34);c.fillStyle=D?'rgba(255,255,255,.05)':'rgba(255,255,255,.16)';c.beginPath();c.moveTo(-7.6,-10.6);c.lineTo(-4.2,-11.2);c.lineTo(-6.4,9);c.lineTo(-8.6,4);c.closePath();c.fill();
  if(r>=2){c.strokeStyle=P.goldD;c.lineWidth=.8;c.beginPath();c.moveTo(-9.4,-1);c.lineTo(9.4,-1);c.moveTo(0,-13);c.lineTo(0,15);c.stroke()}
  if(D){c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=1.1;c.beginPath();c.moveTo(-6,-8);c.lineTo(2,1);c.lineTo(-1,6);c.moveTo(4,-9);c.lineTo(7,-3);c.stroke()}c.restore();
  /* rivets round the rim */
  rl_ells(c,[[-10.2,-11.6,.7],[10.2,-11.6,.7],[-10.3,-1,.7],[10.3,-1,.7],[-6.6,9.6,.7],[6.6,9.6,.7],[0,16,.7],[0,-13.9,.7]],D||r<2?P.steelL:P.goldL);
  /* the star (the dead: a scratched-out star with a blue sigil burning over it) */
  const st=(R,r2,n)=>{c.beginPath();for(let i=0;i<n*2;i++){const g=-Math.PI/2+i*Math.PI/n,q=i%2?r2:R;c.lineTo(Math.cos(g)*q,Math.sin(g)*q-.6)}c.closePath()};
  if(D){st(7.4,3,8);rl_F(c,'rgba(0,0,0,.35)');c.beginPath();for(let i=0;i<5;i++){c.moveTo(-6+i*2.6,-6.6);c.lineTo(-4.4+i*2.6,5.4)}rl_S(c,'rgba(140,140,160,.35)',.7);
    const f=.75+.25*Math.sin(t*5.3);glow(c,0,-.6,13,P.glow,.55*f+lit*.4);c.beginPath();c.arc(0,-.6,4.6,0,TAU);c.moveTo(0,-7.4);c.lineTo(0,6.2);c.moveTo(-4.6,-3.4);c.lineTo(4.6,2.2);c.moveTo(4.6,-3.4);c.lineTo(-4.6,2.2);rl_S(c,`rgba(170,220,255,${.85*f})`,1.1)}
  else{if(lit>0)glow(c,0,-.6,16+lit*8,P.glow,.35+lit*.55);st(7.6,3.1,8);fs(c,P.star,P.goldD,1);st(4.2,1.7,4);c.fillStyle='rgba(255,255,255,.55)';c.fill();
    c.beginPath();c.moveTo(0,-8.2);c.lineTo(0,-.6);c.lineTo(-6.6,-4.4);c.closePath();c.fillStyle='rgba(255,255,255,.22)';c.fill();if(r>=3){ell(c,0,-.6,1.6,1.6);fs(c,'#e04848',P.goldD,.7)}}
  c.restore()}
/* the arming sword in the hand H at angle g: the blade, its fuller, the cross, the grip, the wheel pommel */
function av_sword(c,P,H,g,r,k,D){const ca=Math.cos(g),sa=Math.sin(g),px=-sa,py=ca,L=30,b0=[H[0]+ca*2.8,H[1]+sa*2.8],b1=[H[0]+ca*L,H[1]+sa*L],tp=[H[0]+ca*(L+4),H[1]+sa*(L+4)];
  if(D||r>=3)glow(c,(b0[0]+tp[0])/2,(b0[1]+tp[1])/2,15,D?'90,160,255':'255,224,140',D?.3:.32);
  poly(c,[b0[0]+px*1.7,b0[1]+py*1.7,b1[0]+px*1.25,b1[1]+py*1.25,tp[0],tp[1],b1[0]-px*1.25,b1[1]-py*1.25,b0[0]-px*1.7,b0[1]-py*1.7]);fs(c,P.blade,OUT,1.1);
  poly(c,[b0[0]-px*.1,b0[1]-py*.1,tp[0],tp[1],b1[0]-px*1.25,b1[1]-py*1.25,b0[0]-px*1.7,b0[1]-py*1.7]);c.fillStyle=D?'rgba(0,0,0,.25)':'rgba(90,110,150,.22)';c.fill();
  c.beginPath();rl_ml(c,b0[0]+ca*1.2,b0[1]+sa*1.2,b1[0]-ca*7,b1[1]-sa*7);rl_S(c,r>=3?P.gold:P.bladeD,.9);
  c.beginPath();rl_ml(c,H[0]-ca*6.4,H[1]-sa*6.4,H[0]+ca*1.6,H[1]+sa*1.6);rl_S(c,OUT,3.8);rl_S(c,P.grip,2.3);
  c.beginPath();for(let i=0;i<3;i++){const u=-4.6+i*2;rl_ml(c,H[0]+ca*u+px*1,H[1]+sa*u+py*1,H[0]+ca*(u+.9)-px*1,H[1]+sa*(u+.9)-py*1)}rl_S(c,P.beltL,.6);
  c.beginPath();c.moveTo(H[0]+ca*1.6+px*5.4,H[1]+sa*1.6+py*5.4);c.quadraticCurveTo(H[0]+ca*3.2,H[1]+sa*3.2,H[0]+ca*1.6-px*5.4,H[1]+sa*1.6-py*5.4);rl_S(c,OUT,3.4);rl_S(c,P.gold,1.8);
  ell(c,H[0]-ca*7.4,H[1]-sa*7.4,2,2);fs(c,P.gold,OUT,1);ell(c,H[0]-ca*7.4-.5,H[1]-sa*7.4-.6,.6,.6);c.fillStyle=P.goldL;c.fill();
  if(k>.3&&k<.7)my_swish(c,H[0]-ca*4,H[1]-sa*4,30,g-1.3,g,D,1-Math.abs(k-.5)/.2)}
HERO_ART.warden=function(c,a,k,t,o){o=o||{};const r=o.rank||1,sk=clamp(o.sk||0,0,1),q=clamp(o.q||0,0,1),D=DEAD,P=D?AV_D:AV_L;k=clamp(k||0,0,1);a=a||0;t=t||0;
  /* the sword hand and the blade's angle (wind-up over the head, the chop over the shield, the follow-through), the lean into it */
  const S=my_key(k,[[0,12.4,-37,-1.12,0],[.28,1,-58,-2.55,-1.2],[.5,18.6,-41,-.12,2.6],[.66,16,-31,.78,2],[1,12.4,-37,-1.12,0]]);
  /* the shield: braced into the blow; Shield slam: lifted high and the star lit (0-.5), slammed into the ground (.5-.8), held */
  const Z=my_key(sk,[[0,8.6,-33.5,0,0],[.45,9.6,-62,-.25,-1],[.55,10.6,-60,-.2,-1],[.78,14,-19,.12,4.4],[1,12,-23,.06,3.6]]),lit=sk>0?Math.min(1,sk*2.2)*(1-Math.max(0,sk-.85)*4):0,
    crouch=Z[3]+(k>.4&&k<.75?1:0)+q*1.8,lean=S[3]+(sk>.6?1.6:0)+q*3.4;
  /* Shield rush (o.q): braced behind the shield, driving forward */
  if(q>0){Z[0]+=7*q;Z[1]+=5*q;Z[2]-=.12*q}
  const Q=av_pose(a,t,Math.max(0,lean)/2.6,crouch),sho=Q.sho,hip=Q.hip;
  c.save();c.lineCap='round';c.lineJoin='round';c.translate(lean*.6,0);c.scale(1.1,1);
  const sway=Q.walk?2.6+Math.cos(a)*1.4:Math.sin(t*1.3)*1.1+Math.max(0,-S[3])*.8+(sk>.5&&sk<.85?3:0),fl=Q.fl;
  /* ---- the cape: from the shoulders, trailing back; blue, a gold edge, the crimson lining in the turned hem ---- */
  {const cl=r>=3?5:0,x0=-5.6,y0=sho+.4,bl=[-16.6-sway*1.5,-6.6-cl+Math.sin(t*2.1+1)*.6],ml=[-14.6-sway,sho+16],br=[-2.6-sway*.3,-8.4-cl];
    c.beginPath();c.moveTo(3,sho-1.2);c.quadraticCurveTo(x0,y0-2.4,x0-1.2,y0+1);c.quadraticCurveTo(ml[0],ml[1]-6,ml[0]-.6,ml[1]);c.quadraticCurveTo(bl[0]+1.4,bl[1]-12,bl[0],bl[1]);
    c.quadraticCurveTo(bl[0]+3.6,bl[1]+2.4,bl[0]+7,bl[1]+.4);c.quadraticCurveTo(bl[0]+10,bl[1]+2.6,br[0]-2,br[1]+1);c.lineTo(br[0],br[1]);c.lineTo(2,hip-4);c.closePath();fs(c,P.blue,OUT,1.5);
    /* the turned hem: the lining */
    c.beginPath();c.moveTo(bl[0],bl[1]);c.quadraticCurveTo(bl[0]+3.6,bl[1]+2.4,bl[0]+7,bl[1]+.4);c.quadraticCurveTo(bl[0]+10,bl[1]+2.6,br[0]-2,br[1]+1);c.quadraticCurveTo(bl[0]+9,bl[1]-2.4,bl[0]+5.4,bl[1]-2.6);c.quadraticCurveTo(bl[0]+2.6,bl[1]-1.6,bl[0],bl[1]);c.closePath();fs(c,P.lining,OUT,1);
    /* folds and the light on the shoulder */
    rl_lines(c,[x0-2,sho+5,ml[0]+3,ml[1]+8,x0+.6,sho+6,(bl[0]+br[0])/2-1,bl[1]-4,x0-4.6,sho+10,bl[0]+3,bl[1]-3],P.blueD,1.2);
    c.beginPath();c.moveTo(x0-.6,y0+1.4);c.quadraticCurveTo(ml[0]+.6,ml[1]-6,ml[0]+.4,ml[1]+1);rl_S(c,P.blueL,1);
    c.beginPath();c.moveTo(x0-1.2,y0+1);c.quadraticCurveTo(ml[0],ml[1]-6,ml[0]-.6,ml[1]);c.quadraticCurveTo(bl[0]+1.4,bl[1]-12,bl[0],bl[1]);rl_S(c,P.gold,1.3);
    if(r>=2){c.setLineDash([.9,1.6]);c.beginPath();c.moveTo(x0-.2,y0+3);c.quadraticCurveTo(ml[0]+1.4,ml[1]-5,ml[0]+1.2,ml[1]+1);c.quadraticCurveTo(bl[0]+3,bl[1]-11,bl[0]+1.8,bl[1]-1.6);rl_S(c,P.goldL,.8);c.setLineDash([])}
    if(r>=3&&!D){c.save();c.translate((x0+bl[0])/2-1,(sho+bl[1])/2+1);c.rotate(-.12);const n=8;c.beginPath();for(let i=0;i<n*2;i++){const g=-Math.PI/2+i*Math.PI/n,q=i%2?1.6:3.8;c.lineTo(Math.cos(g)*q*.8,Math.sin(g)*q)}c.closePath();fs(c,P.gold,P.goldD,.6);c.restore()}
    if(D){/* torn: holes and a ragged hem */c.beginPath();c.ellipse(ml[0]+2,ml[1]+6,1.4,2.2,.3,0,TAU);c.ellipse(bl[0]+5,bl[1]-6,1.1,1.6,0,0,TAU);rl_F(c,'#0b0810');
      c.beginPath();for(let i=0;i<5;i++){const x=bl[0]+1+i*2.6;c.moveTo(x,bl[1]+1);c.lineTo(x+1.2,bl[1]+3.4+(i%2));c.lineTo(x+2.4,bl[1]+1.2)}rl_S(c,OUT,.9)}}
  /* ---- the empty scabbard at her hip ---- */
  {const x=-4.6,y=hip+1;c.beginPath();c.moveTo(x,y);c.lineTo(x-9,y+14.4);rl_S(c,OUT,3.8);rl_S(c,P.belt,2.4);c.beginPath();c.moveTo(x-8.4,y+13.4);c.lineTo(x-9.6,y+15.2);rl_S(c,P.gold,2.2);c.beginPath();c.moveTo(x-.4,y+.6);c.lineTo(x-1.4,y+2.2);rl_S(c,P.gold,2.6)}
  /* ---- plate legs: cuisses, knee cops with their wings, greaves, pointed sabatons ---- */
  {const L=Q.L;c.beginPath();for(const l of L){c.moveTo(l[0],l[1]);c.lineTo(l[2],l[3]);c.lineTo(l[4],l[5])}rl_S(c,OUT,8.6);rl_S(c,P.steelD,6.2);
    c.beginPath();for(const l of L){rl_ml(c,lerp(l[0],l[2],.3)-1,lerp(l[1],l[3],.3),lerp(l[0],l[2],.85)-1,lerp(l[1],l[3],.85));rl_ml(c,lerp(l[2],l[4],.15)-1,lerp(l[3],l[5],.15),lerp(l[2],l[4],.8)-1,lerp(l[3],l[5],.8))}rl_S(c,P.steel,2.6);
    c.beginPath();for(const l of L){rl_ml(c,lerp(l[2],l[4],.2)-1.6,lerp(l[3],l[5],.2),lerp(l[2],l[4],.75)-1.6,lerp(l[3],l[5],.75))}rl_S(c,P.steelL,1);
    for(const l of L){c.beginPath();c.moveTo(l[2]-1,l[3]-.4);c.quadraticCurveTo(l[2]+3.6,l[3]-3,l[2]+4.4,l[3]+.6);c.quadraticCurveTo(l[2]+2.4,l[3]+2.4,l[2]-1,l[3]-.4);fs(c,P.steelD,OUT,1);
      ell(c,l[2]+.4,l[3],3.2,2.8);fs(c,P.steel,OUT,1.1);ell(c,l[2]-.4,l[3]-.7,1.2,1);c.fillStyle=P.steelL;c.fill();if(r>=2){ell(c,l[2]+.4,l[3],3.2,2.8);rl_S(c,P.gold,.7)}}
    for(const b of Q.B){const fx=b[0],fy=b[1];c.beginPath();c.moveTo(fx-3.2,fy-6.4);c.lineTo(fx+2.4,fy-6.6);c.lineTo(fx+2.8,fy-3.4);c.quadraticCurveTo(fx+7,fy-3,fx+8.4,fy-.4);c.lineTo(fx-3.4,fy);c.closePath();fs(c,P.steelD,OUT,1.2);
      c.beginPath();rl_ml(c,fx-2.6,fy-4.6,fx+2.6,fy-4.8);rl_ml(c,fx+2.6,fy-2.6,fx+6,fy-1.8);rl_S(c,P.steelDD,.8);c.beginPath();rl_ml(c,fx-2.8,fy-5.8,fx+1.8,fy-6);rl_S(c,P.steelL,1)}}
  /* ---- the surcoat skirt (split at the front, a gold hem, swinging) and the tassets over it ---- */
  {const y0=hip-1.4,y1=hip+12.4;c.beginPath();c.moveTo(-7.4,y0);c.lineTo(7.8,y0);c.quadraticCurveTo(9.4,y0+6,9.8-fl*.4,y1-.4);c.lineTo(3.2,y1+.6);c.lineTo(1.8,y0+4.6);c.lineTo(.6,y1+.8);c.lineTo(-8.8-fl,y1);c.quadraticCurveTo(-8.8,y0+5,-7.4,y0);c.closePath();fs(c,P.blue,OUT,1.4);
    c.beginPath();c.moveTo(3,y0+.4);c.lineTo(7.8,y0);c.quadraticCurveTo(9.4,y0+6,9.8-fl*.4,y1-.4);c.lineTo(3.2,y1+.6);c.closePath();rl_F(c,P.blueD);
    c.beginPath();c.moveTo(-8.8-fl,y1);c.lineTo(.6,y1+.8);c.moveTo(3.2,y1+.6);c.lineTo(9.8-fl*.4,y1-.4);rl_S(c,OUT,2.8);rl_S(c,P.gold,1.4);rl_lines(c,[-4.6,y0+2,-6-fl*.7,y1-1,-1.4,y0+2.4,-2.4-fl*.4,y1-.6],P.blueL,.9);
    if(!D){c.save();c.translate(-3.6,y0+7);const n=4;c.beginPath();for(let i=0;i<n*2;i++){const g=-Math.PI/2+i*Math.PI/n,q=i%2?.9:2.3;c.lineTo(Math.cos(g)*q,Math.sin(g)*q)}c.closePath();rl_F(c,P.gold);c.restore()}
    rl_polys(c,[[-7.4,y0-2.4,-1,y0-2.6,-1.6,y0+3.6,-7.8,y0+3.2],[-.6,y0-2.6,7.2,y0-2.4,7.8,y0+3.2,.2,y0+3.6]],P.steel,OUT,1.2);rl_polys(c,[[2.8,y0-2.5,7.2,y0-2.4,7.8,y0+3.2,3.2,y0+3.4]],P.shadeS);
    rl_lines(c,[-7.4,y0+.6,-1.2,y0+.4,-.4,y0+.4,7.4,y0+.6],P.steelDD,.7);if(r>=2)rl_lines(c,[-7.8,y0+3.2,-1.6,y0+3.6,.2,y0+3.6,7.8,y0+3.2],P.gold,.9)}
  /* ---- the breastplate: a swelling front, the ridge, the gold edge at the neck and the arm hole, the light on its near side; the belt ---- */
  {c.beginPath();c.moveTo(-7.2,sho+1.4);c.quadraticCurveTo(-9.2,(sho+hip)/2,-7.4,hip-1.6);c.lineTo(7.8,hip-1.6);c.quadraticCurveTo(11.4,(sho+hip)/2-1,8,sho+1.6);c.quadraticCurveTo(.6,sho-1.4,-7.2,sho+1.4);c.closePath();fs(c,P.steel,OUT,1.5);
    c.beginPath();c.moveTo(3.4,sho+.2);c.quadraticCurveTo(7.4,(sho+hip)/2-2,4.6,hip-1.6);c.lineTo(7.8,hip-1.6);c.quadraticCurveTo(11.4,(sho+hip)/2-1,8,sho+1.6);c.closePath();rl_F(c,P.shade);
    c.beginPath();c.moveTo(2.4,sho+.6);c.quadraticCurveTo(5.4,(sho+hip)/2-1.4,3.2,hip-2);rl_S(c,P.steelDD,1);
    c.beginPath();c.moveTo(-5.8,sho+3.4);c.quadraticCurveTo(-7.2,(sho+hip)/2,-5.6,hip-3.4);rl_S(c,P.steelL,1.6);c.beginPath();c.moveTo(-2.4,sho+4.6);c.quadraticCurveTo(-3,(sho+hip)/2,-2.2,hip-5);rl_S(c,'rgba(255,255,255,.5)',.9);
    c.beginPath();c.moveTo(-7.2,sho+1.4);c.quadraticCurveTo(.6,sho-1.4,8,sho+1.6);rl_S(c,P.gold,1.3);
    /* the rank: a gold sunburst on the chest (2), gilt edges (3) */
    if(r>=2&&!D){c.save();c.translate(1.6,sho+8.6);c.beginPath();for(let i=0;i<16;i++){const g=-Math.PI/2+i*Math.PI/8,q=i%2?1.4:3.6;c.lineTo(Math.cos(g)*q*.8,Math.sin(g)*q)}c.closePath();fs(c,P.gold,P.goldD,.6);c.restore()}
    if(D){c.beginPath();c.moveTo(-4,sho+6);c.lineTo(-1.6,sho+9);c.lineTo(-3,sho+12);c.moveTo(5,sho+4);c.lineTo(6.2,sho+7.4);rl_S(c,'rgba(0,0,0,.5)',.8)}
    rr(c,-7.8,hip-3.2,15.8,3.2,1.2);fs(c,P.belt,OUT,1.1);rr(c,-1.6,hip-3.8,3.6,4.2,.8);fs(c,P.gold,OUT,.9);rl_ells(c,[[-5.6,hip-1.6,.6],[4.6,hip-1.6,.6],[6.6,hip-1.6,.6]],P.gold)}
  /* ---- the sword arm (far side), and the sword: behind the head while it is raised back ---- */
  const SF=[3.6,sho+.8],H=my_reach(SF[0],SF[1],S[0],S[1]+Q.bob,18.4),g=S[2],back=Math.cos(g)<-.3;
  const swordArm=()=>{const E=my_arm(c,SF,H,9.4,9,.6,1,P.steelD,4.6);ell(c,E[0],E[1],2.4,2.2);fs(c,P.steelD,OUT,1);ell(c,H[0],H[1],2.6,2.5);fs(c,P.steelDD,OUT,1.1)};
  if(back){av_sword(c,P,H,g,r,k,D);swordArm()}else swordArm();
  /* ---- the gorget, then the head ---- */
  const hx=2.4,hy=sho-10.2;
  rr(c,hx-6.2,sho-3.4,12.6,4,1.6);fs(c,P.steelD,OUT,1.1);rl_lines(c,[hx-5,sho-2.4,hx+4.6,sho-2.6],P.steelL,.8);
  c.save();c.translate(hx,hy);c.scale(1.24/1.1,1.24);
  /* the braid, swinging behind */
  {const bs=Math.sin(t*2.4+.6)*1.2+(Q.walk?Math.cos(a)*1.6:0)-sway*.25,pts=[];for(let i=0;i<=6;i++){const u=i/6;pts.push([-8.4-u*3.4+bs*u*u,2.6+u*16])}
    for(let i=0;i<6;i++){const p=pts[i],q=pts[i+1];c.beginPath();c.ellipse((p[0]+q[0])/2,(p[1]+q[1])/2,2.4-i*.18,1.9,Math.atan2(q[1]-p[1],q[0]-p[0])+(i%2?.4:-.4),0,TAU);fs(c,P.hair,OUT,1)}
    for(let i=0;i<6;i++){const p=pts[i],q=pts[i+1];c.beginPath();rl_ml(c,(p[0]+q[0])/2-.8,(p[1]+q[1])/2-.6,(p[0]+q[0])/2+.4,(p[1]+q[1])/2+.2);rl_S(c,P.hairL,.7)}
    const e=pts[6];rr(c,e[0]-1.8,e[1]-1.2,3.6,1.8,.6);fs(c,P.gold,OUT,.8);c.beginPath();c.moveTo(e[0]-1.6,e[1]+.4);c.quadraticCurveTo(e[0]-2.6,e[1]+3.4,e[0]-1.4+bs*.4,e[1]+4.6);c.lineTo(e[0]+1.4+bs*.4,e[1]+4.4);c.quadraticCurveTo(e[0]+1.4,e[1]+2.6,e[0]+1.6,e[1]+.4);c.closePath();fs(c,P.hair,OUT,.9)}
  /* the plume: long, from the crest, trailing back; rank 2 a white feather with it */
  {const sw2=Math.sin(t*3.1)*1.3+(Q.walk?Math.cos(a*2)*1:0)+sway*.5,tx=-21-sw2,ty=-4.4+sw2*.4,fl2=D?.85+.15*Math.sin(t*9):1;
    if(D)glow(c,-9,-11,12,'90,160,255',.35+.15*Math.sin(t*6));
    c.beginPath();c.moveTo(2,-9.6);c.bezierCurveTo(1,-22*fl2,-14,-21.6*fl2,tx,ty);c.quadraticCurveTo(-17.6,-8.6,-15.6,-5.4);c.quadraticCurveTo(-14.4,-9,-11.8,-7.6);c.quadraticCurveTo(-10.2,-10.6,-7.6,-8.8);c.quadraticCurveTo(-5.6,-11.4,-2.8,-9.4);c.closePath();
    fs(c,P.plume,D?'rgba(40,80,180,.9)':OUT,1.3);
    c.beginPath();c.moveTo(.4,-12);c.bezierCurveTo(-1.6,-19*fl2,-11.6,-19*fl2,tx+2.6,ty-2.8);rl_S(c,P.plumeL,1.3);
    c.beginPath();c.moveTo(-3.6,-11.6);c.quadraticCurveTo(-9.6,-15.6,-14.2,-10);c.moveTo(-7.4,-10.6);c.quadraticCurveTo(-12.6,-12.6,-17,-8.2);c.moveTo(-1,-12.4);c.quadraticCurveTo(-6,-17,-11,-13.6);rl_S(c,P.plumeD,.9);
    if(r>=2){const wx=tx+5,wy=ty-9;c.beginPath();c.moveTo(1.6,-11);c.bezierCurveTo(1.2,-25*fl2,-10,-25*fl2,wx,wy);c.quadraticCurveTo(-11.6,-14.6,-7.4,-12.6);c.quadraticCurveTo(-5.4,-14.6,-2.6,-12.6);c.closePath();fs(c,D?'rgba(200,230,255,.7)':'#f7f2e6',D?'rgba(40,80,180,.9)':OUT,1.1);
      c.beginPath();c.moveTo(.6,-13.6);c.bezierCurveTo(-.6,-22*fl2,-8,-22*fl2,wx+2.4,wy-1);rl_S(c,D?'rgba(230,245,255,.9)':'#ffffff',1);c.beginPath();c.moveTo(-3.4,-14);c.quadraticCurveTo(-7.4,-17.6,-11,-14.4);rl_S(c,D?'rgba(120,170,255,.7)':'#cfc6b2',.8)}
    rr(c,-1.4,-11.4,4,3,1);fs(c,P.gold,OUT,.9)}
  /* the face (open bascinet; the dead's visor is shut) */
  if(!D){c.beginPath();c.moveTo(2,-3.6);c.quadraticCurveTo(5.4,-4.4,6.2,-2.2);c.lineTo(8.6,1.2);c.lineTo(6.8,1.8);c.quadraticCurveTo(7.6,2.8,6.8,3.4);c.quadraticCurveTo(7.2,4.6,6,5.6);c.quadraticCurveTo(4,7.4,1.4,6.4);c.closePath();fs(c,P.skin,OUT,1.1);
    c.beginPath();c.moveTo(1.4,6.4);c.quadraticCurveTo(4,7.4,6,5.6);c.quadraticCurveTo(4.4,5.4,3,4.4);c.lineTo(1.6,3);c.closePath();rl_F(c,'rgba(160,80,50,.22)');
    c.beginPath();c.ellipse(4.6,-.9,.95,1.15,0,0,TAU);rl_F(c,'#2b1a12');c.beginPath();c.ellipse(4.9,-1.2,.38,.38,0,0,TAU);rl_F(c,'#fff6e6');
    rl_lines(c,[3.2,-2.8,6,-2.6],P.hairD,1);rl_lines(c,[6,3.5,7,3.4],'#a8564a',.8);ell(c,5.6,1.8,.9,.5);c.fillStyle='rgba(230,120,100,.25)';c.fill();
    c.beginPath();c.moveTo(2.2,-3.4);c.quadraticCurveTo(3.4,-1.6,2.6,1.6);rl_S(c,P.hair,1.4)}
  /* the helm: the skull and its lower edge in front of the ear; the aventail (mail) round the neck */
  c.beginPath();c.moveTo(-6.6,4.6);c.lineTo(-6.8,9.4);c.quadraticCurveTo(-1,11.2,4.8,9.6);c.lineTo(6,6);c.quadraticCurveTo(3.4,6.2,1.6,3);c.closePath();fs(c,P.mail,OUT,1.2);
  c.beginPath();for(let y=6;y<10.4;y+=1.5)for(let x=-6+(y%3?0:.7);x<4.8;x+=1.5){c.moveTo(x-.6,y);c.arc(x,y,.6,Math.PI,0,true)}rl_S(c,P.mailD,.5);
  c.beginPath();c.moveTo(2.2,-3.6);c.quadraticCurveTo(2.6,-9.4,-1,-9.8);c.quadraticCurveTo(-7.6,-9.6,-7.4,-2);c.lineTo(-6.6,5);c.quadraticCurveTo(-2,5.2,1.6,3);c.quadraticCurveTo(.6,-.4,2.2,-3.6);c.closePath();fs(c,P.steel,OUT,1.4);
  c.beginPath();c.moveTo(-1,-9.8);c.quadraticCurveTo(-7.6,-9.6,-7.4,-2);c.lineTo(-6.6,5);c.quadraticCurveTo(-4.4,5.1,-3.6,4.8);c.quadraticCurveTo(-5.8,-1,-2.4,-9.6);c.closePath();rl_F(c,P.shadeS);
  c.beginPath();c.moveTo(.6,-8);c.quadraticCurveTo(-3.6,-8.4,-5,-4);rl_S(c,P.steelL,1.4);
  c.beginPath();c.moveTo(2.2,-3.6);c.quadraticCurveTo(-2,-3,-7.3,-2.6);rl_S(c,OUT,2.6);rl_S(c,P.gold,1.3);
  if(r>=3&&!D){c.beginPath();for(let i=0;i<5;i++){const x=1.4-i*2.1,y=-3.5+i*.25;c.moveTo(x-.9,y);c.lineTo(x,y-2.6-(i%2)*1.2);c.lineTo(x+.9,y)}fs(c,P.gold,OUT,.8)}
  if(D){/* the visor shut, two blue eyes behind its slit */c.beginPath();c.moveTo(1.4,-4);c.lineTo(7.4,-3.2);c.lineTo(10.6,1.4);c.lineTo(7,5.4);c.quadraticCurveTo(4,7.2,1.4,6.4);c.closePath();fs(c,P.steel,OUT,1.3);
    c.beginPath();c.moveTo(7.4,-3.2);c.lineTo(10.6,1.4);c.lineTo(7,5.4);c.lineTo(6.6,1);c.closePath();rl_F(c,P.shadeS);const f=.7+.3*Math.sin(t*7);glow(c,6.6,-.8,9,'90,160,255',.9*f);
    c.beginPath();c.moveTo(2,-1.4);c.lineTo(9,-.8);rl_S(c,P.slit,1.8);c.beginPath();c.moveTo(4.6,-1.2);c.lineTo(7.4,-1);rl_S(c,`rgba(170,220,255,${.9*f})`,1);rl_ells(c,[[7.6,2.4,.4],[8.4,1.6,.4],[6.8,3.2,.4]],P.slit)}
  else{/* the cheek guard hinged at the temple, the face open; a short peak over the brow */c.beginPath();c.moveTo(-1.8,-2.6);c.lineTo(2.4,-2.8);c.quadraticCurveTo(3.4,1.6,4.2,5.6);c.quadraticCurveTo(1.6,7.6,-1.6,6.4);c.quadraticCurveTo(-2.6,2,-1.8,-2.6);c.closePath();fs(c,P.steel,OUT,1.2);
    c.beginPath();c.moveTo(1.2,-2.6);c.quadraticCurveTo(2.2,1.8,3,6.2);c.quadraticCurveTo(3.8,6,4.2,5.6);c.quadraticCurveTo(3.4,1.6,2.4,-2.8);c.closePath();rl_F(c,P.shadeS);rl_lines(c,[-.8,-1.4,-.6,4.6],P.steelL,.9);
    rl_ells(c,[[-.6,5.2,.45],[2.6,5.4,.45]],P.goldD);c.beginPath();c.moveTo(1.6,-3.6);c.quadraticCurveTo(5.6,-4.2,7.4,-3);c.quadraticCurveTo(5.4,-2.6,2.2,-2.4);c.closePath();fs(c,P.steel,OUT,1)}
  ell(c,-.4,-1.6,1.3,1.3);fs(c,P.gold,OUT,.9);
  c.restore();
  if(!back)av_sword(c,P,H,g,r,k,D);
  /* ---- the shield arm (near side): the arm, the pauldron's lames over the shoulder, the shield on top ---- */
  const SN=[-3,sho+1.6],Sc=[Z[0]+(k>.35&&k<.8?1.4:0),Z[1]+Q.bob],HN=[Sc[0]-3,Sc[1]+1.6];
  {const E=my_arm(c,SN,my_reach(SN[0],SN[1],HN[0],HN[1],18),9.4,9,-.6,1,P.steel,5);ell(c,E[0],E[1],2.6,2.4);fs(c,P.steel,OUT,1.1);ell(c,E[0]-.6,E[1]-.6,.9,.8);c.fillStyle=P.steelL;c.fill()}
  {const x=SN[0],y=SN[1],gp=r>=3&&!D?P.gold:P.steel;for(let i=2;i>=0;i--){const yy=y-3.6+i*2.6,w=6.4-i*.4;c.beginPath();c.moveTo(x-w,yy+3);c.quadraticCurveTo(x-w-.4,yy-2.8,x+.4,yy-3.6);c.quadraticCurveTo(x+w+.6,yy-2.8,x+w,yy+2.4);c.quadraticCurveTo(x,yy+1,x-w,yy+3);c.closePath();fs(c,i?P.steelD:gp,OUT,1.2);
      if(r>=2){c.beginPath();c.moveTo(x-w+.4,yy+2.4);c.quadraticCurveTo(x,yy+.4,x+w-.4,yy+1.8);rl_S(c,P.gold,1.4)}}
    c.beginPath();c.moveTo(x-4.6,y-4.4);c.quadraticCurveTo(x-2.6,y-6.6,x+1.6,y-6.4);rl_S(c,r>=3&&!D?P.goldL:P.steelL,1.2)}
  c.save();c.translate(Sc[0],Sc[1]);c.rotate(Z[2]+(k>.35&&k<.8?-.06:0));av_shield(c,P,r,t,lit);c.restore();
  /* Shield slam: the star's light grows with the lift; the ground cracks at the slam */
  if(sk>.72&&sk<1){const u=(sk-.72)/.28;c.strokeStyle=D?`rgba(150,200,255,${1-u})`:`rgba(255,224,138,${1-u})`;c.lineWidth=2.4;c.beginPath();c.ellipse(Sc[0],0,10+u*26,3+u*8,0,0,TAU);c.stroke();
    rl_lines(c,[Sc[0]-2,0,Sc[0]-9,2.4,Sc[0]+3,.4,Sc[0]+11,3,Sc[0],.6,Sc[0]+1,4.4],OUT,1.2)}
  c.restore()};

/* ---------------- Hob Stonewright (mason) ---------------- */
/* ================= Hob Stonewright, master mason (HERO_ART.mason) =================
   Origin between the feet, facing right, ~57 to the cap, body drawn 1.12 wide. k: mallet up (.3), down on the foe (.5); also his mending stroke.
   o.sk Raise the walls: mallet high (.4-.5), slammed into the ground at .68. o.q Mallet throw: cocked (.36), thrown at .5.
   hb_mallet(c,spin,D,r): the thrown mallet, spin in radians, ~22 long. hb_wall(c,f,t,D): the road barricade, ~44 x 24, f = health 0..1.
   hb_wallRise(c,u,t,D): the barricade being laid, u 0..1. */

const HB_L={D:false,
  coat:'#5d3c26',coatD:'#3d2615',coatL:'#8a6141',cuff:'#a87e52',cuffD:'#72512f',patch:'#7c5a3a',
  shirt:'#e4dac2',ap:'#cc9d60',apD:'#956a3a',apL:'#efc68a',apS:'#f8e6bc',ap2:'#7c3623',ap2D:'#511f10',ap2L:'#b4603c',
  dust:'rgba(246,242,230,.8)',dustF:'rgba(240,234,218,.3)',
  trous:'#545b6a',trousD:'#383d4a',trousL:'#79808f',knee:'#7d6a52',boot:'#5a3920',bootD:'#3a2412',bootL:'#8c623a',sole:'#2b1d14',lace:'#d8b67c',
  skin:'#eab58b',skinD:'#c27f58',skinL:'#f8d3ae',blush:'rgba(222,86,64,.42)',hairArm:'rgba(110,60,30,.55)',
  beard:'#bb5c26',beardD:'#7a3410',beardL:'#ec9a52',beardG:'#ece4d8',brow:'#8e4318',hair:'#8a4018',
  cap:'#646a76',capD:'#41454f',capL:'#9097a4',capB:'#e7bf4f',
  wood:'#a8703a',woodD:'#6c4423',woodL:'#d6a264',ash:'#c9a26a',ashD:'#8e6a3e',ashL:'#efcf9c',rope:'#d8c28e',ropeD:'#937c4c',
  stone:'#cfc7b5',stoneD:'#9d947f',stoneL:'#f1ecdf',iron:'#5d6472',ironD:'#3a3f4a',ironL:'#a9b1c0',steel:'#d6dce6',steelD:'#8e98aa',
  brass:'#e2b84d',brassD:'#a87e22',brassL:'#ffe08a',belt:'#4a2e1a',beltL:'#82573a',grip:'#5a3420',
  blue:'#2a5db0',blueD:'#1b3f7e',blueL:'#6a9be0',gold:'#e7bf4f',goldD:'#a8801f',goldL:'#ffe58c',silver:'#e8edf4',silverD:'#9aa3b4',silverL:'#ffffff',
  shade:'rgba(70,35,20,.24)',shadeC:'rgba(35,20,30,.28)',glow:'255,214,110'};
const HB_D={D:true,
  coat:'#383341',coatD:'#211d26',coatL:'#5c5568',cuff:'#524b58',cuffD:'#312c36',patch:'#463f4e',rim:'rgba(160,210,255,.6)',
  shirt:'#6e6a62',ap:'#4c3f35',apD:'#2c231d',apL:'#6e5e50',apS:'#958870',ap2:'#3e2a2e',ap2D:'#22161a',ap2L:'#62484e',
  dust:'rgba(92,74,58,.9)',dustF:'rgba(70,52,38,.4)',
  trous:'#33303a',trousD:'#1d1b22',trousL:'#524d5a',knee:'#3b3338',boot:'#2b2327',bootD:'#151114',bootL:'#4b3f45',sole:'#0d0a0c',lace:'#6c6462',
  skin:'#a6adb0',skinD:'#737b7f',skinL:'#cdd3d6',blush:'rgba(60,80,110,.28)',hairArm:'rgba(40,40,46,.5)',
  beard:'#9c9a94',beardD:'#5c5955',beardL:'#d0cec8',beardG:'#dcdad4',brow:'#5e5c58',hair:'#4a4846',
  cap:'#35313a',capD:'#1c1a20',capL:'#57515f',capB:'#9aa4b8',
  wood:'#40322a',woodD:'#231b17',woodL:'#625044',ash:'#3c302a',ashD:'#221a16',ashL:'#5e4c42',rope:'#5c6170',ropeD:'#2c2f38',
  stone:'#4a4550',stoneD:'#2e2a33',stoneL:'#6c6676',iron:'#27242b',ironD:'#141218',ironL:'#58535f',steel:'#6c707a',steelD:'#454852',
  brass:'#c9c2ad',brassD:'#7a7262',brassL:'#ece6d6',belt:'#231b1d',beltL:'#3f3335',grip:'#2a1f1c',
  blue:'#191d2c',blueD:'#0d0f18',blueL:'#3a4466',gold:'#9fc2e8',goldD:'#55657e',goldL:'#d8ecff',silver:'#8d929f',silverD:'#555a68',silverL:'#c9cdd8',
  shade:'rgba(0,0,0,.32)',shadeC:'rgba(0,0,0,.34)',glow:'150,210,255',
  rot:'#56634a',rotL:'#7d8a6a',rust:'#6e3a22',lamp:'150,235,225',eye:'#effaff'};
function hb_h(n){const s=Math.sin(n*12.9898+78.233)*43758.5453;return s-Math.floor(s)}

/* the legs and the body: short, thick legs, a wide stance (wide), a crouch into the blow */
function hb_pose(a,t,wide,crouch){const walk=a!==0,sw=Math.sin(a),bob=(walk?Math.abs(sw)*1.5-.4:Math.sin(t*2.2)*.35)+crouch;
  const hip=-16.6+bob,sho=-35.6+bob*.92,L=[],B=[];
  for(const g of[[-3.6,Math.PI],[3.4,0]]){const x0=g[0],ph=g[1],st=walk?Math.sin(a+ph)*5.8:(ph?-1.6-wide:1.8+wide),lift=walk?Math.max(0,Math.cos(a+ph))*2.8:0,fx=x0+st,fy=-lift,hx=x0*.55,
    kn=rl_ik(hx,hip,fx,fy-3,8.6,8.2,1,0);L.push([hx,hip,kn[0],kn[1],fx,fy-3]);B.push([fx,fy])}
  return{walk,sw,bob,hip,sho,L,B,fl:walk?Math.cos(a)*2:Math.sin(t*1.7)*.6}}

/* ---------- the mallet ---------- */
/* the mallet head alone: origin its centre, shaft along +x (enters at x=-W), striking faces at y=+-H; lx = the light's x in this frame */
function hb_mhead(c,P,r,lx,t){const D=P.D,W=4.4,H=7.2,sil=r>=3;
  const body=D?(sil?'#5d6270':'#2a272e'):sil?P.silver:P.wood,bodyD=D?(sil?'#3a3e4a':'#151317'):sil?P.silverD:P.woodD,bodyL=D?(sil?'#a2aabd':'#4c4852'):sil?P.silverL:P.woodL;
  if(sil)glow(c,0,0,13,D?'110,180,255':'255,244,210',D?.45:.32);
  const bar=()=>{c.beginPath();c.moveTo(-W,-H+.9);c.quadraticCurveTo(-W-.7,0,-W,H-.9);c.quadraticCurveTo(-W,H,-W+.9,H);c.lineTo(W-.9,H);c.quadraticCurveTo(W,H,W,H-.9);c.quadraticCurveTo(W+.7,0,W,-H+.9);c.quadraticCurveTo(W,-H,W-.9,-H);c.lineTo(-W+.9,-H);c.quadraticCurveTo(-W,-H,-W,-H+.9);c.closePath()};
  bar();fs(c,body,OUT,1.25);
  /* the shaded half and the lit edge */
  const s=lx>0?-1:1;c.beginPath();c.moveTo(s*W,-H+.7);c.quadraticCurveTo(s*(W+.7),0,s*W,H-.7);c.lineTo(s*.6,H-.3);c.lineTo(s*.6,-H+.3);c.closePath();rl_F(c,D?'rgba(0,0,0,.4)':'rgba(70,35,20,.3)');
  c.beginPath();rl_ml(c,-s*(W-1.1),-H+1.4,-s*(W-1.1),H-1.4);rl_S(c,bodyL,1.1);
  /* the grain, or the rot eating the black iron */
  if(D&&!sil){rl_ells(c,[[1.4,-1.2,1.5,1.1],[-1.6,2.8,1.1,1.5],[2.2,3.6,.7,.6]],P.rot);rl_ells(c,[[1.2,-1.4,.6,.4],[-1.5,2.6,.4,.6]],P.rotL);rl_lines(c,[-.6,-4.2,-.2,-1.6,-2.6,-.4,-2.2,1.4],P.rust,.7)}
  else if(!sil)rl_lines(c,[-1.6,-4.2,-1.3,4.4,1.1,-3.6,1.4,3.2,.2,-1,.3,1.2],bodyD,.6);
  else{rl_lines(c,[0,-3.6,0,3.6],P.silverD,.6);if(D){const f=.7+.3*Math.sin(t*6);glow(c,0,0,7,'120,190,255',.6*f);rl_lines(c,[0,-3,0,3,-1.6,-1.4,0,0,1.6,-1.4,0,0],`rgba(190,230,255,${.95*f})`,.8)}}
  /* the bands (iron; gold on the silver head), their rivets */
  rl_polys(c,[[-W-.6,-H+1,W+.6,-H+1,W+.6,-H+2.9,-W-.6,-H+2.9],[-W-.6,H-2.9,W+.6,H-2.9,W+.6,H-1,-W-.6,H-1]],sil?(D?P.silverD:P.gold):P.iron,OUT,.9);
  rl_lines(c,[-W,-H+1.5,W,-H+1.5,-W,H-2.4,W,H-2.4],sil?(D?P.silverL:P.goldL):P.ironL,.5);
  rl_ells(c,[[-2.3,-H+2.1,.45],[0,-H+2.1,.45],[2.3,-H+2.1,.45],[-2.3,H-1.9,.45],[0,H-1.9,.45],[2.3,H-1.9,.45]],sil?(D?P.silverL:P.goldL):P.ironL);
  /* the worn striking faces: end grain */
  rl_lines(c,[-W+1,-H+.35,W-1,-H+.35,-W+1,H-.35,W-1,H-.35],bodyD,.8)}
/* the whole mallet in hand H, shaft at angle g (hand toward head), head centre len from the hand; returns the head's centre */
function hb_malletAt(c,P,H,g,r,len,t){const ca=Math.cos(g),sa=Math.sin(g),px=-sa,py=ca,B=[H[0]-ca*2.8,H[1]-sa*2.8],E=[H[0]+ca*(len-4.1),H[1]+sa*(len-4.1)],D=P.D,sil=r>=3;
  c.beginPath();rl_ml(c,B[0],B[1],E[0],E[1]);rl_S(c,OUT,4.1);rl_S(c,P.ash,2.5);
  const sd=(px*-.6+py*-.8)>0?1:-1;c.beginPath();rl_ml(c,B[0]+ca*6.6+px*.65*sd,B[1]+sa*6.6+py*.65*sd,E[0]-ca*1.4+px*.65*sd,E[1]-sa*1.4+py*.65*sd);rl_S(c,P.ashL,.7);
  /* the leather grip and its wrap */
  c.beginPath();rl_ml(c,B[0]+ca*.5,B[1]+sa*.5,B[0]+ca*6.2,B[1]+sa*6.2);rl_S(c,P.grip,2.9);
  c.beginPath();for(let i=0;i<4;i++){const u=1+i*1.35;rl_ml(c,B[0]+ca*u+px*1.35,B[1]+sa*u+py*1.35,B[0]+ca*(u+.8)-px*1.35,B[1]+sa*(u+.8)-py*1.35)}rl_S(c,P.beltL,.6);
  /* the collar under the head */
  c.beginPath();rl_ml(c,E[0]-ca*2.4,E[1]-sa*2.4,E[0]-ca*.2,E[1]-sa*.2);rl_S(c,OUT,4.8);rl_S(c,sil&&!D?P.gold:P.iron,3.1);
  const hx=H[0]+ca*len,hy=H[1]+sa*len;c.save();c.translate(hx,hy);c.rotate(g);hb_mhead(c,P,r,-.6*ca-.8*sa,t);c.restore();return[hx,hy]}
/* the mallet flying alone (Mallet throw): centred on its middle, spin = its angle */
function hb_mallet(c,spin,D,r){const P=D?HB_D:HB_L,g=spin||0;c.save();c.lineCap='round';c.lineJoin='round';
  hb_malletAt(c,P,[-Math.cos(g)*7.6,-Math.sin(g)*7.6],g,r||1,15.4,0);c.restore()}

/* ---------- the hod on his back: local = the bottom of its box against his back, upright ---------- */
function hb_hod(c,P,r){const st=r>=2;
  rl_beams(c,[.8,-1,2,12.4],1.9,P.wood,P.woodL);
  /* the inside of the box behind the stones */
  rl_polys(c,[[-7.2,-9,6.8,-9,8.8,-10.8,-5.2,-10.8]],P.woodD,OUT,1.1);
  /* the dressed stones: front, top and side faces, and the chisel marks of their dressing */
  const S=st?[[-6.6,-.4,-6,-15.2],[.2,6.4,-6,-13.8],[-3.8,2.8,-14.8,-21.2],[3.4,8.6,-13.4,-19.4]]:[[-6.6,-.4,-6,-15],[.2,6.4,-6,-13.6],[-3.4,3.2,-14.6,-21]];
  const F=[],T=[],Sd=[],M=[];for(const s of S){const x0=s[0],x1=s[1],y0=s[2],y1=s[3];F.push([x0,y0,x1,y0,x1,y1,x0,y1]);T.push([x0,y1,x1,y1,x1+1.7,y1-1.9,x0+1.7,y1-1.9]);Sd.push([x1,y1,x1+1.7,y1-1.9,x1+1.7,y0-1.9,x1,y0]);
    for(let i=0;i<3;i++){const x=x0+1.3+i*(x1-x0-2.2)/2.4;M.push(x,y1+1.3,x+1,y1+2.7)}}
  rl_polys(c,Sd,P.stoneD,OUT,1);rl_polys(c,F,P.stone,OUT,1.1);rl_polys(c,T,P.stoneL,OUT,1);rl_lines(c,M,P.stoneD,.55);
  rl_lines(c,F.map(f=>[f[0]+.9,f[7]+1,f[0]+.9,f[1]-1]).flat(),P.stoneL,.7);
  /* the box's front: planks, nails, the lit rim; its side in shade */
  rl_polys(c,[[6.8,-9,8.8,-10.8,8.8,-1.8,6.8,0]],P.woodD,OUT,1.1);
  rr(c,-7.4,-9,14.2,9,1.2);fs(c,P.wood,OUT,1.3);
  rl_lines(c,[-6.9,-4.6,6.3,-4.6],P.woodD,.8);rl_lines(c,[-6.4,-8.1,5.8,-8.1],P.woodL,1);rl_lines(c,[-4,-7,-1,-6.8,1.6,-2.8,4.4,-3,-5.2,-2.2,-2.2,-2],P.woodD,.5);
  rl_ells(c,[[-6.1,-6.8,.45],[5.5,-6.8,.45],[-6.1,-2.4,.45],[5.5,-2.4,.45]],P.ironL);
  if(st){/* iron corners: the sturdier hod */rl_polys(c,[[-7.8,-9.4,-4.4,-9.4,-4.4,-7.6,-6,-7.6,-6,-5.8,-7.8,-5.8],[7.2,-9.4,3.8,-9.4,3.8,-7.6,5.4,-7.6,5.4,-5.8,7.2,-5.8],[-7.8,.4,-4.4,.4,-4.4,-1.4,-6,-1.4,-6,-3.2,-7.8,-3.2],[7.2,.4,3.8,.4,3.8,-1.4,5.4,-1.4,5.4,-3.2,7.2,-3.2]],P.iron,OUT,.8);
    rl_ells(c,[[-6.9,-8.5,.4],[6.3,-8.5,.4],[-6.9,-.5,.4],[6.3,-.5,.4]],P.ironL)}
  /* the rope: round the stones, and up over the top one */
  my_rope(c,P,[-7.4,-11.4,8.2,-12.6,-6.8,-11.6,-2.4,-18.6,6.6,-12.4,2.8,-19])}

/* ---------- the dead world's spade: origin the end of its D-grip, blade toward -y; returns the lantern hook ---------- */
function hb_spade(c,P,r,G,th){c.save();c.translate(G[0],G[1]);c.rotate(th);
  /* the D-grip */
  c.beginPath();c.moveTo(-.9,-.4);c.lineTo(-3,3.8);c.lineTo(3,3.8);c.lineTo(.9,-.4);rl_S(c,OUT,3);rl_S(c,P.wood,1.5);
  /* the shaft: dark, split, iron straps from rank 2 */
  c.beginPath();rl_ml(c,0,0,0,-27.6);rl_S(c,OUT,3.9);rl_S(c,P.wood,2.3);rl_lines(c,[-.6,-3,-.6,-24,.5,-9,.2,-14],P.woodL,.55);
  if(r>=2){rl_lines(c,[-.9,-27,-.9,-17,.9,-27,.9,-17],P.ironL,.8);rl_ells(c,[[-.9,-19,.35],[.9,-22,.35]],P.steel)}
  /* the socket, the blade with its treads, rust and grave earth on it, a chipped edge */
  rr(c,-1.7,-31,3.4,4.2,.6);fs(c,P.iron,OUT,.9);
  c.beginPath();c.moveTo(-4.9,-30.6);c.lineTo(4.9,-30.6);c.lineTo(4.7,-38.2);c.quadraticCurveTo(4.2,-42.8,0,-43.6);c.lineTo(-1.2,-42.4);c.lineTo(-2.2,-43.2);c.quadraticCurveTo(-4.3,-42.4,-4.7,-38.2);c.closePath();fs(c,P.steel,OUT,1.2);
  c.beginPath();c.moveTo(.6,-30.6);c.lineTo(4.9,-30.6);c.lineTo(4.7,-38.2);c.quadraticCurveTo(4.2,-42.8,.4,-43.5);c.closePath();rl_F(c,'rgba(0,0,0,.3)');
  rl_ells(c,[[-2.4,-35.2,1.4,1.1],[2.4,-39,1.2,1.5],[-.6,-40.8,1.6,.8]],P.rust);rl_ells(c,[[-1.4,-41.6,1.5,.9],[2.8,-41,.9,.7]],'#2a1e16');
  c.beginPath();rl_ml(c,-4.9,-30.8,4.9,-30.8);rl_S(c,OUT,2.4);rl_S(c,P.steelD,1.1);rl_lines(c,[-3.6,-32.4,-3.8,-38],'rgba(200,210,230,.35)',.8);
  /* the hook for the lantern, off the socket */
  rl_lines(c,[-1.6,-28.6,-5.4,-28.6,-5.4,-28.6,-5.4,-27.2],OUT,1.6);rl_lines(c,[-1.6,-28.6,-5.4,-28.6,-5.4,-28.6,-5.4,-27.2],P.ironL,.7);
  c.restore();const ca=Math.cos(th),sa=Math.sin(th);return[G[0]+(-5.4)*ca-(-27)*sa,G[1]+(-5.4)*sa+(-27)*ca]}
/* the corpse-lantern hanging from (x,y), swung by sw; it rests on the ground when the hook is too low */
function hb_lantern(c,P,x,y,t,sw,fl){const L=12.4,gr=y+L>0;c.save();if(gr){c.translate(x+1.6,-L+.4);c.rotate(.12)}else{c.translate(x,y);c.rotate(sw)}
  const f=(.78+.22*Math.sin(t*9.3)*Math.sin(t*3.1+1))*(fl||1);
  glow(c,0,7.6,18,P.lamp,.5*f+.1);
  ell(c,0,1.2,1.1,1.3);rl_S(c,OUT,1.4);ell(c,0,1.2,1.1,1.3);rl_S(c,P.ironL,.6);
  poly(c,[-3.6,4.6,3.6,4.6,0,2]);fs(c,P.iron,OUT,.9);
  rr(c,-2.9,4.5,5.8,6.6,.8);fs(c,`rgba(${P.lamp},${.55+.35*f})`,OUT,1);
  c.beginPath();c.ellipse(0,8.2,.9,1.8*f,0,0,TAU);rl_F(c,'#f2fffb');
  rl_lines(c,[-1,4.6,-1,11,1,4.6,1,11],P.iron,.7);rr(c,-3.5,10.8,7,1.7,.5);fs(c,P.iron,OUT,.9);
  c.restore()}

/* ---------- the arms: the coat sleeve to the elbow, the sleeve rolled there, a thick bare forearm; returns the elbow ---------- */
function hb_arm(c,P,S,H,far,bx,by){const E=rl_ik(S[0],S[1],H[0],H[1],9.2,8.8,bx,by),dx=H[0]-E[0],dy=H[1]-E[1],d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,px=-uy,py=ux;
  const skin=far?P.skinD:P.skin;
  c.beginPath();rl_ml(c,S[0],S[1],E[0],E[1]);rl_S(c,OUT,8.4);rl_S(c,far?P.coatD:P.coat,6.1);
  /* the forearm: swelling below the elbow, narrowing to the wrist */
  const m=[E[0]+ux*d*.4,E[1]+uy*d*.4];
  c.beginPath();c.moveTo(E[0]+px*2.8,E[1]+py*2.8);c.quadraticCurveTo(m[0]+px*3.9,m[1]+py*3.9,H[0]+px*2.1,H[1]+py*2.1);c.lineTo(H[0]-px*2.1,H[1]-py*2.1);c.quadraticCurveTo(m[0]-px*3.9,m[1]-py*3.9,E[0]-px*2.8,E[1]-py*2.8);c.closePath();fs(c,skin,OUT,1.2);
  /* the shade on its lower side (the side away from the light), hairs on its upper side */
  const sd=(px*-.6+py*-.8)>0?-1:1;c.beginPath();c.moveTo(E[0]+px*2.6*sd,E[1]+py*2.6*sd);c.quadraticCurveTo(m[0]+px*3.7*sd,m[1]+py*3.7*sd,H[0]+px*1.9*sd,H[1]+py*1.9*sd);c.lineTo(H[0]+px*.6*sd,H[1]+py*.6*sd);c.quadraticCurveTo(m[0]+px*1.6*sd,m[1]+py*1.6*sd,E[0]+px*1*sd,E[1]+py*1*sd);c.closePath();rl_F(c,P.shade);
  if(!far){c.beginPath();for(let i=0;i<4;i++){const u=.3+i*.15,x=E[0]+dx*u-px*2.2*sd,y=E[1]+dy*u-py*2.2*sd;rl_ml(c,x,y,x+ux*.9-px*.5*sd,y+uy*.9-py*.5*sd)}rl_S(c,P.hairArm,.55)}
  /* the rolled sleeve */
  c.beginPath();c.ellipse(E[0]+ux*.7,E[1]+uy*.7,2.3,4.2,Math.atan2(uy,ux),0,TAU);fs(c,far?P.cuffD:P.cuff,OUT,1.1);
  c.beginPath();rl_ml(c,E[0]+ux*.4+px*3.4,E[1]+uy*.4+py*3.4,E[0]+ux*.4-px*3.4,E[1]+uy*.4-py*3.4);rl_S(c,far?P.coatD:P.cuffD,.7);
  return E}
/* a big fist (its knuckles toward d) */
function hb_fist(c,P,H,far){ell(c,H[0],H[1],3.1,2.9);fs(c,far?P.skinD:P.skin,OUT,1.15);if(!far){c.beginPath();c.arc(H[0]-.4,H[1]-.3,1.9,-1.9,-.3);rl_S(c,P.skinL,.8)}}

/* ---------- the head: local = the skull's centre, the face to the right ---------- */
function hb_head(c,P,r,t,mo){const D=P.D;
  /* the skull and the face, the big round nose */
  c.beginPath();c.moveTo(-3,5.6);c.quadraticCurveTo(-6.6,3.4,-6.5,-1);c.quadraticCurveTo(-6.3,-6.9,.4,-7.1);c.quadraticCurveTo(5.9,-6.9,6.7,-2.7);c.quadraticCurveTo(7.4,-1.8,8,-1.6);
  c.quadraticCurveTo(11,-1.4,10.8,1.5);c.quadraticCurveTo(10.6,3.5,8,3.1);c.lineTo(7.4,5);c.lineTo(2,8);c.closePath();fs(c,P.skin,OUT,1.2);
  c.beginPath();c.moveTo(6.7,-2.7);c.quadraticCurveTo(7.6,-1.6,8.2,-1.5);c.quadraticCurveTo(6.2,.4,6.4,2.8);c.lineTo(4,3);c.quadraticCurveTo(5.8,-.4,6.7,-2.7);c.closePath();rl_F(c,D?'rgba(0,0,0,.25)':'rgba(170,80,50,.18)');
  /* the hair at the back under the cap, the ear */
  c.beginPath();c.moveTo(-6.5,-2.6);c.quadraticCurveTo(-7.2,1.8,-4.4,4.6);c.lineTo(-2.4,2.8);c.quadraticCurveTo(-2.6,-.6,-1.2,-3);c.closePath();fs(c,P.hair,OUT,.9);
  ell(c,-1.4,.6,1.5,2.1);fs(c,P.skin,OUT,1);c.beginPath();c.arc(-1.3,.6,.9,-1.2,1.6);rl_S(c,P.skinD,.6);
  /* the eye under the bushy brow (the dead: a sunken socket and a pale burning eye), crow's feet, the red nose and cheek */
  if(D){ell(c,4.7,-1,1.9,1.6);rl_F(c,'#1a1b22');const f=.75+.25*Math.sin(t*5.7);glow(c,4.9,-1.1,5,'170,225,255',.6*f);ell(c,4.9,-1.1,1.05,.8);rl_F(c,P.eye);
    ell(c,4.6,2.2,2,1.1);rl_F(c,'rgba(0,0,0,.22)')}
  else{ell(c,4.7,-1.1,.95,1.15);rl_F(c,'#2b1a12');ell(c,5,-1.45,.38,.38);rl_F(c,'#fff6e6');rl_ells(c,[[9.1,.6,1.8,1.5],[5.4,1.7,1.7,1.1]],P.blush)}
  rl_lines(c,[3.2,-1.7,2.1,-2.3,3.2,-.7,2.1,-.4,8.6,-.6,9.6,-.2],D?'rgba(0,0,0,.4)':P.skinD,.55);
  c.beginPath();c.moveTo(2.4,-2.6);c.quadraticCurveTo(3.2,-4.6,5.2,-4.2);c.quadraticCurveTo(7,-4.6,7.8,-3.2);c.lineTo(7.2,-2.2);c.lineTo(6.4,-2.9);c.lineTo(5.4,-2.3);c.lineTo(4.4,-2.9);c.lineTo(3.4,-2.2);c.closePath();fs(c,P.brow,OUT,.8);
  /* the beard: bushy, in tufts, from the sideburn under the cap down over the chest */
  const bp=()=>{c.beginPath();c.moveTo(-.2,-3);c.quadraticCurveTo(1.4,1.2,4.6,2.4);c.quadraticCurveTo(6.8,2.8,7.6,3.4);c.quadraticCurveTo(10.9,4,10.7,6.8);c.quadraticCurveTo(11.7,9,9.9,10.6);c.quadraticCurveTo(10.1,13,7.5,13.4);
    c.quadraticCurveTo(6.1,15.7,3.4,14.6);c.quadraticCurveTo(1.2,15.5,-.3,13);c.quadraticCurveTo(-2.7,12.4,-2.7,9.8);c.quadraticCurveTo(-4.1,7.6,-2.4,5.6);c.quadraticCurveTo(.4,4.6,-.2,-3);c.closePath()};
  bp();fs(c,P.beard,OUT,1.2);
  c.save();bp();c.clip();ell(c,8.4,12.6,7.6,5.4);rl_F(c,D?'rgba(0,0,0,.3)':'rgba(80,30,10,.28)');c.restore();
  rl_lines(c,[.6,1.6,1.6,5.6,2.6,3.4,3.6,8.4,5,4.4,5.8,9.4,-1.4,7.4,-.6,10.6],P.beardL,.7);
  rl_lines(c,[3.2,9.6,4.2,13.2,6.6,8.6,7.2,12.4,8.8,7.4,9.4,10.4,1,10.4,1.4,13],P.beardD,.7);
  rl_lines(c,[4.4,6.4,5.2,11.6,6.4,6,7,10.2],P.beardG,.6);
  if(D)rl_ells(c,[[6.2,11.4,1.3,.9],[2.2,8.4,.9,.7],[9,8.6,.8,.6]],P.dust);
  /* the mouth (open when he shouts), the moustache over it */
  if(mo>.05){ell(c,8.9,6.5,.8+mo*.5,.5+mo*1.4);rl_F(c,D?'#0c0e14':'#3a1a14')}
  c.beginPath();c.moveTo(6.4,2.8);c.quadraticCurveTo(8.6,1.6,10.9,3);c.quadraticCurveTo(12.2,4.4,11.3,6.5);c.quadraticCurveTo(10.6,4.9,9,4.9);c.quadraticCurveTo(7.4,4.9,6.4,2.8);c.closePath();fs(c,P.beard,OUT,.9);
  rl_lines(c,[7.6,3,10.2,3.2],P.beardL,.7);
  /* the flat cap: the peak, the crown overhanging it, its seams, the button; rank 3 a gold band; the dead's is torn */
  c.beginPath();c.moveTo(4.4,-4.5);c.quadraticCurveTo(9.6,-5.8,13,-4.7);c.quadraticCurveTo(13.4,-3.4,11.8,-3.2);c.quadraticCurveTo(8,-3,4.4,-3.2);c.closePath();fs(c,P.capD,OUT,1.1);
  const cp=()=>{c.beginPath();c.moveTo(-7.5,-2.4);c.quadraticCurveTo(-8.9,-7.4,-3.6,-9.7);c.quadraticCurveTo(2.4,-11.8,8.5,-8.9);c.quadraticCurveTo(12,-7.4,10.9,-5.4);c.quadraticCurveTo(7.6,-3.7,5,-3.9);c.quadraticCurveTo(-1,-3.4,-7.5,-2.4);c.closePath()};
  cp();fs(c,P.cap,OUT,1.3);
  c.save();cp();c.clip();rl_polys(c,[[3.6,-13,15,-13,15,-2,5.4,-3.4]],D?'rgba(0,0,0,.3)':'rgba(30,25,35,.24)');rl_lines(c,[-6.2,-4.6,4.4,-5.4],D?'rgba(0,0,0,.4)':'rgba(30,25,35,.3)',1.3);c.restore();
  c.beginPath();c.moveTo(-6.9,-4);c.quadraticCurveTo(-7.2,-8,-2.6,-9.7);rl_S(c,P.capL,1.2);if(D){c.beginPath();c.moveTo(-8,-3.4);c.quadraticCurveTo(-8.6,-7.8,-3.6,-9.9);c.quadraticCurveTo(0,-11,3,-10.8);rl_S(c,P.rim,.8)}
  c.beginPath();c.moveTo(-3.4,-9.8);c.quadraticCurveTo(3,-8.6,10.6,-5.8);c.moveTo(.4,-10.6);c.quadraticCurveTo(5.8,-9.4,10.4,-6.8);rl_S(c,P.capD,.7);
  rl_lines(c,[-5,-6,-4.2,-6.3,-2,-8,-1.2,-8.2,1.2,-6.4,2,-6.6,4.6,-8.2,5.4,-8.1,-4,-3.8,-3.2,-4],P.capL,.5);
  ell(c,1.2,-10.7,1.2,.65);fs(c,P.cap,OUT,.7);
  if(r>=3){c.beginPath();c.moveTo(-7.3,-3.5);c.quadraticCurveTo(-1,-4.6,5.2,-4.9);rl_S(c,OUT,2.7);rl_S(c,P.capB,1.5);rr(c,-1.6,-5.5,2.4,2,.4);fs(c,P.capB,OUT,.7)}
  if(D){c.beginPath();c.moveTo(-7.9,-6.4);c.lineTo(-6.4,-5.6);c.lineTo(-7.2,-4.6);c.lineTo(-5.6,-4.4);c.lineTo(-6,-3);rl_S(c,OUT,.9);ell(c,-3.4,-8.2,1.6,.9);fs(c,'#0a080c',OUT,.6);rl_lines(c,[-5,-8.6,-4.6,-7.4,-2,-8.8,-2.4,-7.6],P.capL,.5)}
  /* the dead: cold breath out of the beard */
  if(D){for(let i=0;i<2;i++){const u=((t*.55+i*.5)%1);ell(c,11.4+u*4,5.6-u*6.4,.6+u*1.4,.5+u*1);rl_F(c,`rgba(205,228,255,${.16*(1-u)})`)}}}

/* ---------- Raise the walls: the slam's burst at (x,0), gold (dead: Last rites, pale blue); u 0..1 since the blow ---------- */
function hb_burst(c,P,x,u,t){const D=P.D,rgb=D?'150,210,255':'255,214,110',e=1-u*.62;
  glow(c,x,-6-u*6,20+u*12,rgb,.55*e+.08);
  c.beginPath();c.ellipse(x,0,8+u*36,2.8+u*10.6,0,0,TAU);rl_S(c,`rgba(${rgb},${.85*e+.1})`,2.6*e+.6);
  rl_lines(c,[x,0,x-7,2.4,x-7,2.4,x-12,2,x,0,x+6,3,x+6,3,x+13,3.4,x,.4,x+3,-.6,x-1,.6,x-5,-.4],D?'rgba(150,210,255,.7)':OUT,1);
  /* the shafts of light going up */
  c.save();c.globalCompositeOperation='lighter';c.beginPath();for(let i=0;i<5;i++){const dx=(i-2)*5.6,h=24+((i*37)%11)*2+u*16,w=1.5+(i%2)*.9;c.moveTo(x+dx-w,0);c.lineTo(x+dx*1.6-w*.3,-h);c.lineTo(x+dx*1.6+w*.3,-h);c.lineTo(x+dx+w,0);c.closePath()}
  rl_F(c,`rgba(${rgb},${.26*e+.04})`);c.restore();
  /* dust thrown out and rising (golden; the dead's is grave earth and mist) */
  c.beginPath();for(let i=0;i<9;i++){const g=Math.PI*(1.06+i*.11),R=5+u*(11+(i%3)*3),px=x+Math.cos(g)*R*1.7,py=Math.sin(g)*R*.75-u*(5+(i%2)*4)+Math.sin(t*2.6+i)*1.2*u,rad=2.2+u*(2.4+(i%3)*.9);c.moveTo(px+rad,py);c.ellipse(px,py,rad,rad*.82,0,0,TAU)}
  rl_F(c,D?`rgba(150,170,205,${.42*e})`:`rgba(242,220,168,${.6*e})`);
  /* chips of stone (the dead: clods of earth) flying, sparks / motes rising */
  const C=[];for(let i=0;i<6;i++){const vx=(i-2.5)*7,vy=26+(i%3)*8,px=x+vx*u,py=-vy*u+u*u*30-1;C.push([px-1.5,py-1.1,px+1.7,py-1.4,px+1.3,py+1.2,px-1.5,py+1])}
  if(u<.95)rl_polys(c,C,D?'#3a2c22':P.stone,OUT,.6);
  c.save();c.globalCompositeOperation='lighter';c.beginPath();for(let i=0;i<8;i++){const ph=(t*.9+i*.37)%1,px=x+Math.sin(i*2.3+t*2)*14*(.4+ph),py=-6-ph*40;c.moveTo(px-1.2,py);c.lineTo(px+1.2,py);c.moveTo(px,py-1.2);c.lineTo(px,py+1.2)}rl_S(c,`rgba(${D?'200,235,255':'255,236,170'},${.8*e+.2})`,.8);c.restore();
  if(D){/* the runes round the grave */c.beginPath();for(let i=0;i<8;i++){const g=i/8*TAU+t*.4,rx=x+Math.cos(g)*(14+u*10),ry=Math.sin(g)*(4.6+u*3);c.moveTo(rx,ry-1.4);c.lineTo(rx,ry+1.2);c.moveTo(rx-.9,ry-.6);c.lineTo(rx+.9,ry+.2)}rl_S(c,`rgba(190,230,255,${.9*e+.1})`,.7);
    c.save();c.globalCompositeOperation='lighter';c.beginPath();for(let i=0;i<4;i++){const ph=(t*.7+i*.25)%1,bx=x+(i-1.5)*5;c.moveTo(bx,-ph*10);c.bezierCurveTo(bx+4,-10-ph*14,bx-4,-18-ph*14,bx+Math.sin(t*3+i)*3,-26-ph*18)}rl_S(c,`rgba(170,220,255,${.45*e+.1})`,1.2);c.restore()}}

/* ================= the hero ================= */
HERO_ART.mason=function(c,a,k,t,o){o=o||{};const r=o.rank||1,sk=clamp(o.sk||0,0,1),q=clamp(o.q||0,0,1),D=DEAD,P=D?HB_D:HB_L;k=clamp(k||0,0,1);a=a||0;t=t||0;
  /* the pose: the near hand, the mallet's angle, the lean, the crouch, the stance; the far hand's grip on the shaft (two) */
  const I=[5.6,-20.6,-.6,0,0,0];let M,two=0,farAim=0,mal=true,spadeIn=false,G=null,th=0,mo=0,burst=-1;
  if(sk>0&&D){/* Last rites: the spade off his back, swung up over him, raised blade down, driven into the earth */
    const S=my_key(sk,[[0,-3.4,-15.4,-.36,0,0,0],[.12,-3.4,-15.4,-.36,-.4,0,.6],[.32,2.6,-41,.75,-.8,-.6,1.4],[.5,9.4,-50,Math.PI-.14,-.6,-.8,1.8],[.64,11.2,-37.4,Math.PI-.05,1.6,2.4,1.8],[1,11.2,-37.4,Math.PI-.05,1.6,2.4,1.8]]);
    G=[S[0],S[1]];th=S[2];M=[0,0,0,S[3],S[4],S[5]];spadeIn=sk>.2;mal=false;mo=sk>.55?clamp((sk-.55)*5,0,1):0;burst=sk>=.62?clamp((sk-.62)/.38,0,1):-1}
  else if(sk>0){/* Raise the walls: the mallet raised high in both hands, slammed into the ground */
    M=my_key(sk,[[0,...I],[.4,.6,-52,-1.6,-.8,-1.2,2.2],[.5,1,-51.4,-1.52,-.8,-1.2,2.2],[.68,11,-15,.26,2.6,3.2,2.2],[1,11,-15,.26,2.6,3.2,2.2]]);two=clamp(sk/.1,0,1);mo=sk>.6?1:0;burst=sk>=.66?clamp((sk-.66)/.34,0,1):-1}
  else if(q>0){/* Mallet throw: cocked behind his head, thrown overarm at .5 */
    M=my_key(q,[[0,...I],[.36,-6.4,-47,-3.53,-1.8,0,.8],[.5,12,-45,-.5,1.4,0,.8],[.72,15,-24,.6,2.6,1,.8],[1,12.6,-23,.6,1.6,.4,.6]]);mal=q<.5;farAim=clamp(q/.15,0,1)*clamp((.62-q)/.12,0,1)}
  else{M=my_key(k,[[0,...I],[.3,-3.2,-52,-2.36,-1.4,0,.6],[.5,13,-21,.5,2.4,1.6,.6],[.64,12.4,-20,.7,2.1,1.2,.6],[1,...I]]);two=clamp(k/.12,0,1)*clamp((1-k)/.14,0,1)}
  const lean=M[3],Q=hb_pose(a,t,M[5],M[4]),sho=Q.sho,hip=Q.hip,bob=Q.bob,fl=Q.fl,walkSw=Q.walk&&k===0&&sk===0&&q===0?Math.sin(a)*1.1:0;
  const shear=()=>{c.translate(0,hip);c.transform(1,0,-lean*.04,1,0,0);c.translate(0,-hip)};
  const SN=[-4.4,sho+2.4],SF=[5.2,sho+1.4];
  const Hn=my_reach(SN[0],SN[1],M[0],M[1]+bob+walkSw,17.8),g=M[2]+walkSw*.05,ca=Math.cos(g),sa=Math.sin(g);
  /* the far hand: on the shaft (two hands), aimed at the foe (the throw), on the spade (last rites), or hanging */
  let Hf=[4.6,-19.6+bob];
  if(two>0){Hf=[lerp(Hf[0],Hn[0]+ca*5.4,two),lerp(Hf[1],Hn[1]+sa*5.4,two)]}
  if(farAim>0){Hf=[lerp(Hf[0],14,farAim),lerp(Hf[1],sho-1,farAim)]}
  let Hn2=Hn;
  if(G){const w=clamp(sk/.12,0,1),cs=Math.cos(th),sn=Math.sin(th),gp=[G[0]-3.2*sn,G[1]+3.2*cs],mp=[G[0]+13*sn,G[1]-13*cs];
    Hn2=my_reach(SN[0],SN[1],lerp(I[0],gp[0],w),lerp(I[1]+bob,gp[1],w),17.8);Hf=[lerp(Hf[0],mp[0],w),lerp(Hf[1],mp[1],w)]}
  Hf=my_reach(SF[0],SF[1],Hf[0],Hf[1],17.8);
  const back=mal&&ca<-.3;
  c.save();c.lineCap='round';c.lineJoin='round';c.scale(1.12,1);
  /* ======== behind the body: the hod (dead: the spade and its lantern), a mallet going back, the far arm ======== */
  c.save();shear();
  if(!D){c.save();c.translate(-8.2,sho+9.4+Math.abs(Q.sw)*.4);c.rotate(-.24+(Q.walk?Math.cos(a)*.03:0));hb_hod(c,P,r);c.restore()}
  else if(!spadeIn){const Gb=G||[-3.4,-15.4],tb=G?th:-.36,hk=hb_spade(c,P,r,Gb,tb);hb_lantern(c,P,hk[0],hk[1],t,Math.sin(t*1.9)*.12+(Q.walk?Math.sin(a)*.3:0)-lean*.05,1)}
  if(D&&sk>0){/* the mallet tucked through the belt at his back */hb_malletAt(c,P,[-7,hip+4],-1.95,r,16,t)}
  if(back)hb_malletAt(c,P,Hn,g,r,21,t);
  hb_arm(c,P,SF,Hf,true,-.3,1);hb_fist(c,P,Hf,true);
  c.restore();
  /* ======== the legs: breeches with a patched knee, heavy laced boots ======== */
  {const L=Q.L;c.beginPath();for(const l of L){c.moveTo(l[0],l[1]);c.lineTo(l[2],l[3]);c.lineTo(l[4],l[5])}rl_S(c,OUT,10);rl_S(c,P.trous,7.6);
    c.beginPath();for(const l of L){rl_ml(c,l[0]+2,l[1]+1,l[2]+2,l[3]+.2);rl_ml(c,l[2]+1.9,l[3]+.4,l[4]+1.7,l[5]-2.4)}rl_S(c,P.trousD,2.4);
    c.beginPath();for(const l of L){rl_ml(c,l[2]-2.4,l[3]+.6,l[4]-2.3,l[5]-2.6)}rl_S(c,P.trousL,1);
    const kn=L[1];ell(c,kn[2]+.6,kn[3]+.2,2.6,2.3);fs(c,P.knee,OUT,.8);rl_lines(c,[kn[2]-1.6,kn[3]-1.4,kn[2]-1,kn[3]-.8,kn[2]+2.6,kn[3]-1.6,kn[2]+2,kn[3]-1,kn[2]-1.4,kn[3]+1.8,kn[2]-.8,kn[3]+1.3],P.lace,.5);
    const BT=[],CF=[],SO=[],LC=[],LT=[];for(const b of Q.B){const x=b[0],y=b[1];BT.push([x-3.7,y-7,x+2.9,y-7.2,x+3.3,y-4,x+6.2,y-3.6,x+8.2,y-2.2,x+8.4,y,x-3.9,y]);CF.push([x-4.3,y-8.6,x+3.5,y-8.8,x+3.4,y-6.4,x-4.2,y-6.2]);SO.push(x-3.8,y-.6,x+8.2,y-.6);
      LC.push(x+1.2,y-6.4,x+3.4,y-4.4,x+3.2,y-6.4,x+1.4,y-4.6,x+3.4,y-4.4,x+5.2,y-3.6);LT.push(x-3,y-5.6,x-3.2,y-1.6,x+4.8,y-3.4,x+7,y-2.4)}
    rl_polys(c,BT,P.boot,OUT,1.3);c.beginPath();for(let i=0;i<SO.length;i+=4)rl_ml(c,SO[i],SO[i+1],SO[i+2],SO[i+3]);rl_S(c,P.sole,1.9);
    rl_polys(c,BT.map(p=>[p[6],p[7],p[8],p[9],p[10],p[11]-.9,p[6]+1,p[7]+1.6]),P.bootD);rl_lines(c,LT,P.bootL,.9);rl_lines(c,LC,P.lace,.6);rl_polys(c,CF,P.bootL,OUT,1);
    if(D)rl_ells(c,Q.B.map(b=>[b[0]+4,b[1]-1.6,1.6,.7]),'rgba(40,30,24,.85)')}
  /* ======== the body (leaning with the blow) ======== */
  c.save();shear();
  /* ---- the coat ---- */
  {const y1=hip+6.2,mid=(sho+hip)/2;
    c.beginPath();c.moveTo(-3.6,sho-1.8);c.quadraticCurveTo(-10.2,sho-1,-11,sho+5);c.quadraticCurveTo(-12.2,mid+2,-10.8,hip+.6);c.lineTo(-11.6-fl*.7,y1);c.quadraticCurveTo(-1,y1+1.8,10.8-fl*.3,y1-.2);c.lineTo(10.9,hip);c.quadraticCurveTo(13.2,mid,9.8,sho+2.4);c.quadraticCurveTo(6.8,sho-1.6,3.4,sho-1.8);c.closePath();fs(c,P.coat,OUT,1.5);
    c.beginPath();c.moveTo(-11,hip+2.6);c.lineTo(-11.6-fl*.7,y1);c.quadraticCurveTo(-1,y1+1.8,10.8-fl*.3,y1-.2);c.lineTo(10.8,hip+2);c.quadraticCurveTo(0,hip+3.8,-11,hip+2.6);c.closePath();rl_F(c,P.shadeC);
    c.beginPath();c.moveTo(-8.8,sho+1.2);c.quadraticCurveTo(-10.6,mid,-9.6,hip-.6);rl_S(c,P.coatL,1.3);if(D){c.beginPath();c.moveTo(-9.6,sho+.4);c.quadraticCurveTo(-11.6,mid+1,-10.4,hip+.4);rl_S(c,P.rim,.9)}
    rl_lines(c,[-7.6,hip+2.4,-8.4-fl*.5,y1-.6,-4,hip+3.2,-4.6-fl*.3,y1+.4,-6.6,sho+4,-7.4,sho+9],P.coatD,.9);
    rr(c,-9.6,mid-3.2,4.4,4.8,.8);fs(c,P.patch,OUT,.8);c.setLineDash([.8,1]);c.beginPath();c.rect(-9,mid-2.6,3.2,3.6);rl_S(c,D?P.apS:P.cuff,.5);c.setLineDash([]);
    if(D){c.beginPath();c.moveTo(-11.6-fl*.7,y1);c.lineTo(-10.2,y1-2.4);c.lineTo(-9.4,y1+.6);c.lineTo(-8,y1-1.8);c.lineTo(-6.8,y1+1);rl_S(c,OUT,.9);rl_ells(c,[[-7.4,sho+12,1,1.4]],'#0c0a0e')}}
  /* ---- the apron's ties round the waist, the bow at the back, the plumb bob; the hod's strap over the chest ---- */
  {rl_polys(c,[[-11,hip-2.8,-2,hip-2.6,-2,hip+.2,-11.2,hip]],P.belt,OUT,1);rl_lines(c,[-10.4,hip-2,-2.6,hip-1.9],P.beltL,.6);
    c.beginPath();c.ellipse(-11.9,hip-2.4,1.9,1.15,-.5,0,TAU);c.moveTo(-10,hip-.3);c.ellipse(-11.6,hip-.3,1.7,1,.6,0,TAU);fs(c,P.belt,OUT,.8);
    rl_lines(c,[-11.2,hip-1.2,-12.8-fl*.8,hip+4.2,-10.8,hip-1,-11.2-fl*.6,hip+4.8],OUT,2.3);rl_lines(c,[-11.2,hip-1.2,-12.8-fl*.8,hip+4.2,-10.8,hip-1,-11.2-fl*.6,hip+4.8],P.belt,1.2);
    const pb=Math.sin(t*2.3)*.6+(Q.walk?Math.cos(a)*1.2:0)+lean*.3;rl_lines(c,[-6.6,hip,-6.6+pb,hip+5.6],D?'#8a8478':'#efe6d0',.5);
    poly(c,[-7.8+pb,hip+5.6,-5.4+pb,hip+5.6,-6.6+pb,hip+9]);fs(c,P.brass,OUT,.8);
    rl_beams(c,[-5.8,sho+.4,-2.6,hip-2.6],1.9,P.belt,P.beltL);rr(c,-5.3,sho+7.2,2.6,2.4,.5);fs(c,P.brass,OUT,.8);rl_lines(c,[-4,sho+7.6,-4,sho+9.2],P.brassD,.6)}
  /* ---- the apron with its tool pocket; rank 2 the guild's ---- */
  {const ap=r>=2?P.ap2:P.ap,apD=r>=2?P.ap2D:P.apD,apL=r>=2?P.ap2L:P.apL,yb=-8.4;
    const path=()=>{c.beginPath();c.moveTo(.2,sho+3);c.lineTo(8.4,sho+3.4);c.quadraticCurveTo(11.8,sho+10,11.2,hip-1.4);c.quadraticCurveTo(12.6,hip+4,12.8-fl*.3,yb-.6);c.quadraticCurveTo(12.7,yb+.4,11.4,yb+.4);
      c.quadraticCurveTo(3.4,yb+1.6,-4.6-fl*.5,yb);c.quadraticCurveTo(-5.6,hip+3,-2.6,hip-1);c.quadraticCurveTo(-1.4,sho+11,.2,sho+3);c.closePath()};
    path();fs(c,ap,OUT,1.4);
    c.save();path();c.clip();
    c.beginPath();c.moveTo(7.4,sho+2);c.quadraticCurveTo(10,sho+12,9.2,hip);c.quadraticCurveTo(10.4,hip+5,9.6,yb+3);c.lineTo(16,yb+3);c.lineTo(16,sho);c.closePath();rl_F(c,P.shade);
    c.beginPath();c.moveTo(-6,yb-2.2);c.quadraticCurveTo(3.4,yb-.6,14,yb-2.4);c.lineTo(14,yb+3);c.lineTo(-6,yb+3);c.closePath();rl_F(c,'rgba(0,0,0,.14)');
    c.beginPath();c.ellipse(2.6,hip+6.8,7.6,3.2,-.08,0,TAU);c.moveTo(10.4,hip+2.6);c.ellipse(8.4,hip+2.6,2,3.4,.2,0,TAU);c.moveTo(-1.6,hip+3);c.ellipse(-2.8,hip+3,1.4,2.6,0,0,TAU);rl_F(c,P.dustF);
    rl_ells(c,[[-2.4,4.2,.7],[1.6,6.4,.6],[4.8,3,.55],[8.6,5.8,.7],[10.2,2.2,.5],[6.4,8.2,.6],[-1,7.8,.65],[3,8.6,.5],[9.6,7.6,.6],[.4,1.4,.5],[-3.4,6.4,.5],[11.2,5.4,.5],[5.6,7,.4],[7.4,-1.6,.5]].map(d=>[d[0],hip+d[1],d[2]]),P.dust);
    if(r>=2){c.beginPath();c.moveTo(.4,sho+4.6);c.lineTo(8.8,sho+5);c.moveTo(-4.4,yb-1.8);c.quadraticCurveTo(3.4,yb-.4,12.6,yb-2);rl_S(c,apL,.7)}
    c.restore();
    c.beginPath();c.moveTo(1,sho+4.4);c.quadraticCurveTo(-.4,sho+11,-1.6,hip-.6);rl_S(c,apL,1.1);
    c.setLineDash([1,1.3]);c.beginPath();c.moveTo(1.2,sho+3.9);c.lineTo(7.8,sho+4.3);c.moveTo(-3.6,yb-1.1);c.quadraticCurveTo(3.4,yb+.5,11.6,yb-.9);c.moveTo(-.6,hip-1.4);c.quadraticCurveTo(-2.4,hip+3,-3.6,yb-1.1);rl_S(c,P.apS,.6);c.setLineDash([]);
    rl_lines(c,[5.2,hip+9,7,hip+10.2,-1.6,hip+7.6,-.4,hip+9.2,9.4,sho+8,10.2,sho+10.6],apD,.6);
    if(r>=2){const SD=[];for(let i=0;i<7;i++){const u=i/6,x=lerp(-3,11.2,u);SD.push([x,yb-1.9+Math.sin(u*Math.PI)*1.1,.5])}rl_ells(c,SD,P.brass,OUT,.4)}
    /* the pocket: the chisel's handle and the steel square stand out of it */
    {const y0=hip+.6;rr(c,2.7,y0-5,1.9,6,.8);fs(c,P.wood,OUT,.8);rr(c,2.5,y0-1.2,2.3,1.1,.3);fs(c,P.steel,OUT,.6);rl_lines(c,[3.2,y0-4.4,3.2,y0-1.8],P.woodL,.5);
      rl_lines(c,[7.8,y0+2,7.8,y0-5.2,7.8,y0-5.2,11.4,y0-5.2],OUT,2.5);rl_lines(c,[7.8,y0+2,7.8,y0-5.2,7.8,y0-5.2,11.4,y0-5.2],P.steel,1.2);rl_lines(c,[8.6,y0-5.2,8.6,y0-4.6,9.6,y0-5.2,9.6,y0-4.6,10.6,y0-5.2,10.6,y0-4.6,7.8,y0-3.6,8.4,y0-3.6,7.8,y0-2.4,8.4,y0-2.4],P.steelD,.4);
      rr(c,1.6,y0,8.4,6.2,1.2);fs(c,apD,OUT,1);c.setLineDash([.9,1.1]);c.beginPath();c.moveTo(2.4,y0+1);c.lineTo(9.2,y0+1);rl_S(c,P.apS,.55);c.setLineDash([]);
      rl_ells(c,[[2.6,y0+5.4,.4],[7.4,y0+3,.45]],P.dust)}
    /* the bib's straps go up round the neck */
    rl_lines(c,[.8,sho+3.2,-2.2,sho-1.4,8,sho+3.4,5.4,sho-1.6],OUT,2.4);rl_lines(c,[.8,sho+3.2,-2.2,sho-1.4,8,sho+3.4,5.4,sho-1.6],apD,1.2);
    rl_ells(c,[[.9,sho+3.6,.55],[7.9,sho+3.9,.55]],r>=2?P.brass:P.ironL);
    /* rank 2: the masons' badge on the bib (square and compasses); the dead's is bone */
    if(r>=2){const bx=5.8,by=hip+4;if(D)glow(c,bx,by,7,P.glow,.4);ell(c,bx,by,3,3);fs(c,P.brass,OUT,.9);ell(c,bx,by,2.1,2.1);rl_S(c,P.brassD,.5);
      rl_lines(c,[bx-1.4,by+1.2,bx,by-1.5,bx,by-1.5,bx+1.4,by+1.2,bx-1.5,by-.4,bx,by+1.4,bx,by+1.4,bx+1.5,by-.4],P.brassD,.6);ell(c,bx-.8,by-1.1,.6,.5);c.fillStyle=D?'rgba(200,230,255,.6)':P.brassL;c.fill()}}
  /* ---- rank 3: the masters' sash knotted at the hip (dead: a black mourning sash) ---- */
  if(r>=3){const y=hip-1.2,sw2=fl*.8+Math.sin(t*1.9)*.5;
    c.beginPath();c.moveTo(-11.2,y-2.4);c.quadraticCurveTo(0,y-3.6,11.8,y-2.6);c.lineTo(12,y+1.8);c.quadraticCurveTo(0,y+1.2,-11.4,y+2.2);c.closePath();fs(c,P.blue,OUT,1.2);
    c.beginPath();c.moveTo(4,y-3.2);c.quadraticCurveTo(8,y-3,11.8,y-2.6);c.lineTo(12,y+1.8);c.quadraticCurveTo(8,y+1.4,4,y+1.4);c.closePath();rl_F(c,P.blueD);
    c.beginPath();c.moveTo(-10.8,y-1.6);c.quadraticCurveTo(0,y-2.8,11.6,y-1.8);c.moveTo(-10.8,y+1.4);c.quadraticCurveTo(0,y+.6,11.6,y+1);rl_S(c,P.gold,.9);
    c.beginPath();c.moveTo(-8,y-2.2);c.quadraticCurveTo(-2,y-3,3,y-2.8);rl_S(c,P.blueL,.6);
    /* the tails and the knot at the near hip */
    const TL=[[-9.6,y+1,-11.6-sw2,y+11.4,-9.2-sw2,y+11.8,-8,y+1.4],[-7.8,y+1.2,-7.4-sw2*.7,y+10.2,-5,y+10,-5.8,y+1.4]];
    rl_polys(c,TL,P.blue,OUT,1.1);rl_lines(c,[-11.4-sw2,y+10.6,-9.3-sw2,y+11,-7.2-sw2*.7,y+9.4,-5.2,y+9.2],P.gold,1.6);
    rl_lines(c,[-11.2-sw2,y+12.4,-11.2-sw2,y+13.4,-10.2-sw2,y+12.6,-10.2-sw2,y+13.6,-7-sw2*.7,y+11,-7-sw2*.7,y+12,-6,y+10.8,-6,y+11.8],P.gold,.7);
    ell(c,-8.4,y,2.6,2.3);fs(c,P.blue,OUT,1);ell(c,-8.6,y-.4,1,.8);rl_F(c,P.blueL);if(D)glow(c,-8.4,y,8,P.glow,.35)}
  /* ---- the collar; the near shoulder, round and dusty ---- */
  poly(c,[-4.4,sho-1.4,-1,sho-3.4,4.8,sho-2.8,6.2,sho+.8,2,sho+1.2,-3.4,sho+1.6]);fs(c,P.coatL,OUT,1.1);
  /* ---- the head (big, like the other heroes'): leaning into the blow ---- */
  const hx=2.8+lean*.3,hy=sho-8.4;
  c.save();c.translate(hx,hy);c.scale(1.2/1.12,1.2);if(lean)c.rotate(lean*.025);hb_head(c,P,r,t,mo);c.restore();
  /* ---- the mallet (in front), or the spade (last rites) and its lantern ---- */
  let mh=null;
  if(mal&&!back)mh=hb_malletAt(c,P,Hn,g,r,21,t);
  if(G&&spadeIn){c.save();if(th>2.2){c.beginPath();c.rect(-40,-90,90,90.4);c.clip()}const hk=hb_spade(c,P,r,G,th);c.restore();
    const swing=sk<.64?Math.sin(sk*14)*.6:Math.sin(t*2.6)*.18;hb_lantern(c,P,hk[0],hk[1],t,swing,sk>.6?1.5:1);
    if(th>2.2){/* the earth heaved up round the blade */const bx=G[0]+Math.sin(th)*43;c.beginPath();c.ellipse(bx,.2,5.6,1.8,0,Math.PI,TAU);fs(c,'#2a2026',OUT,1);rl_ells(c,[[bx-5.4,-.4,1.3,.9],[bx+5,0,1.1,.8]],'#3a2c26',OUT,.7)}}
  /* ---- the near arm and the fist over the shaft; the near shoulder on top ---- */
  hb_arm(c,P,SN,Hn2,false,-.6,1);hb_fist(c,P,Hn2,false);
  {ell(c,SN[0]-.2,SN[1]-.6,4,3.7);fs(c,P.coat,OUT,1.2);c.beginPath();c.arc(SN[0]-.2,SN[1]-.6,2.7,-2.7,-1.1);rl_S(c,P.coatL,1);if(D){c.beginPath();c.arc(SN[0]-.2,SN[1]-.8,4.3,-2.8,-1.2);rl_S(c,P.rim,.8)}c.beginPath();c.arc(SN[0]+.1,SN[1]-.4,3.4,-.2,1.5);rl_S(c,P.coatD,.7);
    if(!D)rl_ells(c,[[SN[0]-2.4,SN[1]-2.6,.45],[SN[0]-.8,SN[1]-3.6,.4],[SN[0]-3.2,SN[1]-.6,.4]],P.dust)}
  /* ---- the blow's swish, the throw's ---- */
  if(k>.3&&k<.6&&sk===0&&q===0)my_swish(c,4,-30,36,-2.1,.6,D,1-Math.abs(k-.45)/.15);
  if(q>.38&&q<.62)my_swish(c,SN[0],SN[1],24,-3.2,-.5,D,1-Math.abs(q-.5)/.12);
  /* ---- Raise the walls: light gathers on the raised mallet ---- */
  if(sk>0&&!D&&sk<.68&&mh)glow(c,mh[0],mh[1],14+sk*10,P.glow,sk*.8);
  let bx=0;if(burst>=0){if(D)bx=G[0]+Math.sin(th)*43.6+lean*.04*hip;else if(mh){const ix=mh[0]-Math.sin(g)*7.2,iy=mh[1]+Math.cos(g)*7.2;bx=ix+lean*.04*(hip-iy)}}
  c.restore();
  /* ---- the slam: dust and light from the ground (outside the lean) ---- */
  if(burst>=0)hb_burst(c,P,bx,burst,t);
  if(D&&!spadeIn){/* the lantern's light falls on his back; moths round it */const f=.8+.2*Math.sin(t*9.3);c.save();c.globalCompositeOperation='lighter';c.fillStyle=`rgba(${P.lamp},${.05*f})`;c.beginPath();c.ellipse(-8,sho+6,8,10,0,0,TAU);c.fill();c.restore()}
  c.restore()};

/* ================= the Stone barricade (his paid skill) ================= */
/* the blocks, three courses (the cap course on top); fall = the health under which a block has fallen, crack = under which it is cracked */
const HB_WB=(()=>{const rows=[[0,-6.6,[-22,-13.6,-4.2,4.8,13.8,22]],[-6.6,-13,[-22,-17.8,-8.8,.2,9.2,17.4,22]],[-13,-19.2,[-22.6,-14.2,-5.2,3.6,12.6,22.6]]],B=[];let n=0;
  rows.forEach((R,ci)=>{const J=R[2];for(let i=0;i<J.length-1;i++){const x0=J[i],x1=J[i+1],xc=(x0+x1)/2,h=hb_h(n*3.7+1.3),d=Math.abs(xc-3);
    const fall=ci===2?.66-d/26*.66+(h-.5)*.08:ci===1?.36-d/22*.36+(h-.5)*.06:-1;
    B.push({x0,x1,y0:R[0],y1:R[1],ci,i,last:i===J.length-2,tone:(n*7)%3,fall,crack:.42+hb_h(n*5.1+.7)*.42,h,n});n++}});return B})();
const HB_WL={st:['#c8bba1','#b6a88d','#d6cab2'],stL:'#ece3cf',stD:'#94876c',mor:'rgba(255,250,236,.75)',hi:'rgba(255,255,255,.45)',chis:'rgba(110,98,80,.45)',
  wood:'#93602f',woodL:'#c8945a',woodD:'#5e3a1c',iron:'#5d6472',ironL:'#a9b1c0',shadow:'rgba(20,20,45,.24)',dust:'236,214,160',glow:'255,214,110'};
const HB_WD={st:['#2f2b34','#28252d','#37323d'],stL:'#4f4859',stD:'#18151b',mor:'rgba(120,170,235,.32)',hi:'rgba(180,200,255,.2)',chis:'rgba(0,0,0,.35)',
  wood:'#2b221f',woodL:'#4c3e36',woodD:'#151110',iron:'#4a4650',ironL:'#7a7584',shadow:'rgba(0,0,0,.4)',dust:'150,190,230',glow:'120,190,255'};
/* a skull set in the wall, facing out (front view), ~5 wide */
function hb_skull(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);ell(c,0,0,3.1,2.7);rl_F(c,'#0a080c');
  c.beginPath();c.moveTo(-2.4,1.2);c.quadraticCurveTo(-2.9,-2.8,0,-2.9);c.quadraticCurveTo(2.9,-2.8,2.4,1.2);c.lineTo(1.6,2.6);c.lineTo(-1.6,2.6);c.closePath();fs(c,BONE,OUT,.8);
  rl_ells(c,[[-1.05,-.3,.85,.95],[1.05,-.3,.85,.95]],'#0a080c');poly(c,[0,.7,-.45,1.5,.45,1.5]);rl_F(c,'#1a1418');rl_lines(c,[-1,2.1,-1,2.6,0,2.1,0,2.7,1,2.1,1,2.6],BONE2,.4);
  rl_lines(c,[-1.6,-2.2,-.6,-2.5],'#ffffff',.5);c.restore()}
/* the barricade at health f (1 whole), or rising (u<1); D the dead look */
function hb_wallDraw(c,f,t,D,u){const K=D?HB_WD:HB_WL;c.save();c.lineCap='round';c.lineJoin='round';
  const N=HB_WB.length,rise=u<1,VX=2.6,VY=-5;
  /* where each block is: standing (and its drop while it is laid), or fallen */
  const S=HB_WB.map(b=>{let v=1;if(rise){const s=b.n/N*.8;v=clamp((u-s)/.13,0,1)}return{b,v,dy:-(1-v*v)*22,on:v>0,down:!rise&&f<b.fall}});
  /* a block's top shows only where nothing stands (landed) on it */
  const up=s=>{const b=s.b;if(b.ci===2)return true;let cov=0;for(const o of S){const q=o.b;if(q.ci!==b.ci+1||!o.on||o.down||o.v<1)continue;cov+=Math.max(0,Math.min(q.x1,b.x1)-Math.max(q.x0,b.x0))}return cov<(b.x1-b.x0)*.6};
  /* the shadow on the road */
  ell(c,1.2,1,27,5.2);rl_F(c,K.shadow);
  /* the courses, bottom first: the right end's side face, the fronts (three tones), the top faces, the mortar, the chisel marks, the light */
  for(let ci=0;ci<3;ci++){const R=S.filter(s=>s.b.ci===ci&&s.on&&!s.down);if(!R.length)continue;
    const side=[],fr=[[],[],[]],tp=[],mor=[],ch=[],hi=[];
    for(const s of R){const b=s.b,y0=b.y0+s.dy,y1=b.y1+s.dy,x0=b.x0+.15,x1=b.x1-.15;
      if(b.last)side.push([x1,y0,x1+VX,y0+VY,x1+VX,y1+VY,x1,y1]);
      fr[b.tone].push([x0+.7,y0,x1-.7,y0,x1,y0-.7,x1,y1+.7,x1-.7,y1,x0+.7,y1,x0,y1+.7,x0,y0-.7]);
      if(up(s))tp.push([x0,y1,x1,y1,x1+VX,y1+VY,x0+VX,y1+VY]);
      mor.push(x0+.8,y1+.9,x1-.8,y1+.9);hi.push(x0+.9,y1+1.6,x0+.9,y0-1.4);
      for(let i=0;i<3;i++){const x=x0+1.6+(i+b.h)*(x1-x0-3)/3.2,y=y1+1.8+((i+b.n)%2)*1.4;ch.push(x,y,x+.9,y+1.3)}}
    rl_polys(c,side,K.stD,OUT,1.1);for(let i=0;i<3;i++)if(fr[i].length)rl_polys(c,fr[i],K.st[i],OUT,1.1);
    rl_lines(c,hi,K.hi,.8);rl_lines(c,ch,K.chis,.5);rl_polys(c,tp,K.stL,OUT,1);rl_lines(c,mor,K.mor,.55)}
  /* cracks in the standing blocks */
  if(!rise&&f<.9){const C=[];for(const s of S){const b=s.b;if(!s.on||s.down||f>=b.crack)continue;const x=lerp(b.x0,b.x1,.3+b.h*.4),y0=b.y1+.6,y1=b.y0-.6,m=(y0+y1)/2;C.push(x,y0,x+1.4,m-1,x+1.4,m-1,x-.6,m+1.2,x-.6,m+1.2,x+.8,y1);if(f<b.crack-.25)C.push(x+1.4,m-1,x+3.6,m-1.8)}
    rl_lines(c,C,OUT,.9);if(D&&C.length){c.save();c.globalCompositeOperation='lighter';rl_lines(c,C,'rgba(120,190,255,.35)',.5);c.restore()}}
  /* the dead: skulls and bones set in the black stone, a blue rune burning on the middle block */
  if(D){const on=(n)=>{const s=S[n];return s.on&&!s.down},dy=n=>S[n].dy;
    if(on(1))hb_skull(c,-13.6,-3.4+dy(1),.9);if(on(4))hb_skull(c,13.8,-3.6+dy(4),.85);if(on(5)&&on(6))hb_skull(c,-17.8,-9.8+dy(6),.8);
    if(on(8)){const y=-6.6+dy(8);rl_lines(c,[-6.4,y,3.2,y],OUT,3.2);rl_lines(c,[-6.4,y,3.2,y],BONE,1.8);rl_ells(c,[[-6.8,y-.7,1.1],[-6.8,y+.7,1.1],[3.6,y-.7,1.1],[3.6,y+.7,1.1]],BONE,OUT,.6)}
    if(on(2)){const y=dy(2),f2=.7+.3*Math.sin(t*3.1);glow(c,.3,-3.3+y,12,K.glow,.6*f2);c.save();c.globalCompositeOperation='lighter';
      rl_lines(c,[.3,-6+y,.3,-.8+y,.3,-4.4+y,-1.8,-6+y,.3,-4.4+y,2.4,-6+y,.3,-2.4+y,-1.6,-.8+y,.3,-2.4+y,2.2,-.8+y],`rgba(170,220,255,${.95*f2})`,.9);c.restore()}}
  /* the wooden props (black timber in the dead world), the right one snapped when the wall is near gone; they swing in last when it is laid */
  {const pv=rise?clamp((u-.8)/.16,0,1):1;if(pv>0){const PR=[[-19.6,5.4,-13.4,-12.6],[18.8,5.4,13.8,-12.2]],L=[],ST=[],CL=[];
    PR.forEach((p,i)=>{const tx=lerp(p[0],p[2],pv),ty=lerp(p[1]-19,p[3],pv);if(i===1&&!rise&&f<.3){L.push(p[0],p[1],lerp(p[0],tx,.5),lerp(p[1],ty,.5))}else L.push(p[0],p[1],tx,ty);
      ST.push([p[0]-2.4,p[1]+1,p[0]+2.4,p[1]+1,p[0]+.4,p[1]-2.2]);if(pv>=1&&!(i===1&&!rise&&f<.3))CL.push([tx-1.6,ty-1,tx+1.6,ty-1,tx+1.6,ty+1.4,tx-1.6,ty+1.4])});
    rl_beams(c,L,2.4,K.wood,K.woodL);rl_polys(c,ST,K.woodD,OUT,.9);rl_polys(c,CL,K.iron,OUT,.8);
    if(!rise&&f<.3){const x=lerp(18.8,13.8,.5),y=lerp(5.4,-12.2,.5);rl_lines(c,[x-1.2,y-.4,x,y-2,x,y-2,x+1.2,y-.6],OUT,1);rl_beams(c,[10.6,8.6,19.4,7.6],2.2,K.wood,K.woodL)}}}
  /* the fallen blocks on the road in front, rubble at the foot */
  if(!rise){const FB=[],FT=[];for(const s of S){if(!s.down)continue;const b=s.b,w=(b.x1-b.x0)*.84,hgt=5.4,gx=(b.x0+b.x1)/2+(b.h-.5)*9+((b.x0+b.x1)/2-3)*.25,gy=5.2+b.ci*1.4+b.h*3.4,a=(b.h-.5)*.7,ca=Math.cos(a),sa=Math.sin(a);
      const P=(x,y)=>[gx+x*ca-y*sa,gy+x*sa+y*ca];const p0=P(-w/2,0),p1=P(w/2,0),p2=P(w/2,-hgt),p3=P(-w/2,-hgt),p4=P(w/2+2,-hgt-3.4),p5=P(-w/2+2,-hgt-3.4);
      FB.push([...p0,...p1,...p2,...p3]);FT.push([...p3,...p2,...p4,...p5])}
    if(FB.length){rl_polys(c,FB.map(p=>[p[0]-1,p[1]+1.6,p[2]+2,p[3]+1.6,p[2]+2,p[3]-1,p[0]-1,p[1]-1]),K.shadow);rl_polys(c,FB,K.st[1],OUT,1.1);rl_polys(c,FT,K.stL,OUT,1)}
    if(f<.75){const RB=[];const RL=[[-8,3.6,1.4],[2,4.4,1.1],[9,3.4,1.3],[-15,3.2,1],[14,4.2,1],[5,6.4,1.2],[-3,6.8,1],[11,7,1.1]];RL.forEach((q,i)=>{if(f<.75-i*.08)RB.push([q[0]-q[2],q[1],q[0]+q[2],q[1],q[0]+q[2]*.6,q[1]-q[2]*1.2,q[0]-q[2]*.8,q[1]-q[2]])});
      rl_polys(c,RB,K.st[2],OUT,.8)}}
  /* while it is laid: dust where each block lands, light rising (gold; the dead's pale blue mist) */
  if(rise){const DP=[];for(const s of S){const b=s.b,st=b.n/N*.8,w=(u-st-.13)/.1;if(w>=0&&w<1){const x=(b.x0+b.x1)/2,y=b.y0;DP.push([x-4-w*3,y+.4,2+w*2.6],[x+4+w*3,y+.4,2+w*2.6])}}
    if(DP.length){c.beginPath();for(const d of DP){c.moveTo(d[0]+d[2],d[1]);c.ellipse(d[0],d[1],d[2],d[2]*.7,0,0,TAU)}rl_F(c,`rgba(${K.dust},.55)`)}
    glow(c,0,-8,34,K.glow,.16*(1-u)+.05);
    c.save();c.globalCompositeOperation='lighter';c.beginPath();for(let i=0;i<10;i++){const ph=(t*.8+i*.29)%1,x=-20+i*4.4+Math.sin(i*1.7+t*2)*2,y=-2-ph*30;c.moveTo(x-1,y);c.lineTo(x+1,y);c.moveTo(x,y-1);c.lineTo(x,y+1)}rl_S(c,`rgba(${D?'190,225,255':'255,236,170'},${.7*(1-u)+.15})`,.8);c.restore()}
  c.restore()}
function hb_wall(c,f,t,D){hb_wallDraw(c,clamp(f==null?1:f,0,1),t||0,!!D,1)}
function hb_wallRise(c,u,t,D){hb_wallDraw(c,1,t||0,!!D,clamp(u||0,0,1))}

/* ---------------- Corin Ashlock (hunter) ---------------- */
/* ================= Corin Ashlock, hunter (HERO_ART.hunter) =================
   Origin between the feet, facing right, ~64 to the hood (bow tip ~-76 at full draw). o.sk Arrow storm; o.q Pinning shot (kneels, looses at .6).
   k: bow up .0-.13, draw .13-.42 (arrow rest near (17.7,-42), where the game starts the shot), loose at .45, next arrow nocked .55-.97.
   The bow is in the near hand and drawn to the far cheek so the face stays clear. Extras: cr_mark, cr_pin. */

/* ---------- the palettes ---------- */
const CR_L={D:false,
  cloak:'#34573c',cloakD:'#213b28',cloakL:'#5d8461',cloakW:'#466b49',lining:'#80412a',liningD:'#56281a',edge:null,hoodIn:'#16120e',
  fur:'#928d85',furD:'#65615b',furDD:'#423f3b',furL:'#cdc8bd',furT:'#ebe6db',claw:'#2a2220',
  jerk:'#694229',jerkD:'#46291a',jerkL:'#966240',lace:'#dcc48e',stud:'#d2a84e',
  sleeve:'#5f5c48',sleeveD:'#413f31',sleeveL:'#848065',
  trous:'#3c3a2f',trousD:'#2a281f',boot:'#5a3a22',bootD:'#3b2514',bootL:'#8c6038',wrap:'#b49a6a',
  skin:'#e3ae86',skinD:'#b47b57',skinS:'rgba(120,60,40,.28)',stub:'rgba(72,48,34,.36)',dots:'rgba(50,32,22,.55)',hair:'#3b2716',brow:'#2e1d10',
  white:'#f1e9dc',iris:'#5e7a36',lip:'#9c5442',
  belt:'#3a2516',beltL:'#6b4a2c',brass:'#cfa24a',brassD:'#8a6424',brassL:'#f2d48a',
  bowB:'#ecd9a8',bowH:'#b9692e',bowD:'#7a3d16',horn:'#efe6d0',hornD:'#a89c84',grip:'#3e2416',gripL:'#b48a54',
  string:'#f6f1e2',shaft:'#e6cb92',fl:'#cf4337',flD:'#8c2a26',flL:'#f2846c',head:'#d6dce6',headD:'#8a93a4',
  quiv:'#7c4b27',quivD:'#4f2e16',quivL:'#ad7942',
  glove:'#7a4a24',gloveD:'#5a341a',bracer:'#5a391f',bracerL:'#94683c',
  knife:'#dccfb0',knifeD:'#9c8f72',
  silver:'#eef1f6',silverD:'#9aa3b2',feath:'#9a6236',feathD:'#4e2e16',feathL:'#efe3c6',
  gold:'#e2b84d',goldD:'#a87e22',goldL:'#f8e08a',
  shade:'rgba(18,28,20,.3)',shadeS:'rgba(30,20,10,.22)',rgb:null};
const CR_R3={cloak:'#386b3c',cloakD:'#244a29',cloakL:'#6a9a5e',cloakW:'#447a44',lining:'#cf9f3e',liningD:'#94701e',edge:'#e2b84d',
  fur:'#ebe7df',furD:'#bcb7ad',furDD:'#8a857c',furL:'#ffffff',furT:'#ffffff',
  bowH:'#7a2e1e',bowB:'#ead9b4',bowD:'#3a140a',horn:'#eef1f6',hornD:'#9aa3b2'};
const CR_D={D:true,
  cloak:'#2b3a37',cloakD:'#18221f',cloakL:'#4f6862',cloakW:'#344541',lining:'#4a161b',liningD:'#2a0b0f',edge:null,hoodIn:'#030204',
  fur:'#46424f',furD:'#2c2933',furDD:'#17151b',furL:'#7a7488',furT:'#9a94aa',claw:BONE2,
  jerk:'#3b2f30',jerkD:'#221a1b',jerkL:'#5e4c4c',lace:'#7a7060',stud:'#8a8276',
  sleeve:'#363440',sleeveD:'#222028',sleeveL:'#56525f',
  trous:'#292730',trousD:'#1a181f',boot:'#302628',bootD:'#1b1415',bootL:'#4e4042',wrap:'#5c5652',
  skin:'#a3acb2',skinD:'#6f787e',skinS:'rgba(20,24,40,.4)',stub:'rgba(0,0,0,0)',dots:'rgba(0,0,0,0)',hair:'#c5ccd2',brow:'#2a3038',
  white:'#0b0a10',iris:'#bfe6ff',lip:'#4a5058',
  belt:'#1f1719',beltL:'#3b2f31',brass:'#8a8270',brassD:'#55503f',brassL:'#b8ad96',
  bowB:'#8a8094',bowH:'#3a3240',bowD:'#141018',horn:BONE,hornD:BONE2,grip:'#4a1418',gripL:'#9a3a36',
  string:'#d8f0ff',shaft:BONE,fl:'#8e1b1f',flD:'#5a0c10',flL:'#b3262a',head:'#59606e',headD:'#2e323c',
  quiv:'#3a2c28',quivD:'#1e1514',quivL:'#5e4c44',
  glove:'#2b2329',gloveD:'#19131a',bracer:'#2b2125',bracerL:'#4b3f43',
  knife:BONE,knifeD:BONE2,
  silver:BONE,silverD:BONE2,feath:'#2a2632',feathD:'#0e0c12',feathL:'#7a90b8',
  gold:'#8c8698',goldD:'#56505e',goldL:'#c6c0d4',antler:'#6e6256',antlerL:BONE,
  shade:'rgba(0,0,0,.36)',shadeS:'rgba(0,0,0,.3)',rgb:'120,190,255'};
const CR_D3={fur:'#8a94a6',furD:'#5c6678',furDD:'#3a4252',furL:'#cbd8ec',furT:'#e6f0ff',edge:'#7fb4ff',bowH:'#bdb5a0',bowB:'#e6dfc8',bowD:'#6a6458',horn:'#cfe8ff',hornD:'#6a8aa8'};
const CR_PAL={};
function cr_pal(r,D){const key=(D?'d':'l')+r;return CR_PAL[key]||(CR_PAL[key]=Object.assign({},D?CR_D:CR_L,r>=3?(D?CR_D3:CR_R3):{},{rank:r}))}
const CR_DL=14.6,CR_IDLE=[14.2,-32.4,.3];   /* the full draw (from the grip to the nock at the cheek), the low-ready grip and arrow angle */

/* ---------- small tools ---------- */
/* a polyline through points [[x,y],...] added to the path */
function cr_pl(c,p,move){for(let i=0;i<p.length;i++)(i||!move?c.lineTo:c.moveTo).call(c,p[i][0],p[i][1])}
function cr_rot(x,y,cx,cy,a){const ca=Math.cos(a),sa=Math.sin(a);return[cx+x*ca-y*sa,cy+x*sa+y*ca]}

/* ---------- the legs: stride, crouch, and the Pinning shot kneel (kn 0..1) ---------- */
function cr_legs(a,t,cr,kn,ux){const walk=a!==0,sw=Math.sin(a),bob=walk?Math.abs(sw)*1.5-.4:Math.sin(t*2.2)*.3,hip=-21+bob+cr,L=[];
  for(const g of[[-3.2,Math.PI],[3,0]]){const x0=g[0],ph=g[1],back=ph>0;let st=walk?Math.sin(a+ph)*7:(back?-1.8:2),lift=walk?Math.max(0,Math.cos(a+ph))*3:0,fx=x0+st,fy=-lift;
    const hx=x0*.42+ux*.6;
    if(kn>0){if(back){const K0=rl_ik(hx,hip,fx,fy-3.2,10.6,9.8,1,0),Kk=[-3.6+ux*.4,-2.4],Ak=[-13.2,-3.4];
        L.push({h:[hx,hip],k:[lerp(K0[0],Kk[0],kn),lerp(K0[1],Kk[1],kn)],a:[lerp(fx,Ak[0],kn),lerp(fy-3.2,Ak[1],kn)],rot:kn*1.32,back})}
      else{const A=[lerp(fx,11.2,kn),lerp(fy-3.2,-3.2,kn)],K=rl_ik(hx,hip,A[0],A[1],10.6,9.8,1,-kn);L.push({h:[hx,hip],k:K,a:A,rot:0,back})}}
    else{const K=rl_ik(hx,hip,fx,fy-3.2,10.6,9.8,1,0);L.push({h:[hx,hip],k:K,a:[fx,fy-3.2],rot:0,back})}}
  return{walk,sw,bob,hip,L}}
/* one boot about its ankle A, turned by rot (the kneeling back foot: toes down) */
function cr_bootPath(c,A,rot){const p=[[-3.4,-3.6],[2.2,-3.8],[2.6,-.4],[5.6,-.1],[8,2.2],[7.6,3.2],[-3.4,3.2]],q=p.map(v=>cr_rot(v[0],v[1],A[0],A[1],rot));
  c.moveTo(q[0][0],q[0][1]);c.lineTo(q[1][0],q[1][1]);c.lineTo(q[2][0],q[2][1]);c.quadraticCurveTo(q[3][0],q[3][1],q[4][0],q[4][1]);c.lineTo(q[5][0],q[5][1]);c.lineTo(q[6][0],q[6][1]);c.closePath()}
function cr_drawLegs(c,P,Q,r){const L=Q.L,D=P.D;
  /* trousers (the far leg darker), then the boot shafts over the shins, the turned cuffs, the straps, the feet */
  for(const l of L){c.beginPath();c.moveTo(l.h[0],l.h[1]);c.lineTo(l.k[0],l.k[1]);c.lineTo(l.a[0],l.a[1]);rl_S(c,OUT,7.8);rl_S(c,l.back?P.trousD:P.trous,5.4)}
  c.beginPath();for(const l of L){const p=[lerp(l.k[0],l.a[0],.22),lerp(l.k[1],l.a[1],.22)];rl_ml(c,p[0],p[1],l.a[0],l.a[1])}rl_S(c,OUT,8.6);
  for(const l of L){c.beginPath();rl_ml(c,lerp(l.k[0],l.a[0],.22),lerp(l.k[1],l.a[1],.22),l.a[0],l.a[1]);rl_S(c,l.back?P.bootD:P.boot,6.2)}
  c.beginPath();for(const l of L){rl_ml(c,lerp(l.k[0],l.a[0],.2)-.6,lerp(l.k[1],l.a[1],.2),lerp(l.k[0],l.a[0],.34)-.6,lerp(l.k[1],l.a[1],.34))}rl_S(c,OUT,9);rl_S(c,P.bootL,6.6);
  c.beginPath();for(const l of L){const dx=l.a[0]-l.k[0],dy=l.a[1]-l.k[1],d=Math.hypot(dx,dy)||1,nx=-dy/d*3.4,ny=dx/d*3.4;
    for(const u of[.52,.7]){const x=lerp(l.k[0],l.a[0],u),y=lerp(l.k[1],l.a[1],u);rl_ml(c,x-nx,y-ny+.6,x+nx,y+ny-.6)}}rl_S(c,D?P.wrap:P.bootD,.9);
  c.beginPath();for(const l of L){rl_ml(c,lerp(l.k[0],l.a[0],.42)-2.4,lerp(l.k[1],l.a[1],.42),lerp(l.k[0],l.a[0],.9)-2.4,lerp(l.k[1],l.a[1],.9))}rl_S(c,D?'rgba(140,140,160,.25)':'rgba(255,220,170,.35)',1);
  c.beginPath();for(const l of L)cr_bootPath(c,l.a,l.rot);fs(c,P.boot,OUT,1.2);
  c.beginPath();for(const l of L){const s=cr_rot(-3,2.6,l.a[0],l.a[1],l.rot),e=cr_rot(7.4,2.6,l.a[0],l.a[1],l.rot);rl_ml(c,s[0],s[1],e[0],e[1])}rl_S(c,P.bootD,1.1);
  /* knee patches */
  c.beginPath();for(const l of L){c.moveTo(l.k[0]+1.8,l.k[1]-.4);c.ellipse(l.k[0]+.2,l.k[1]-.4,1.6,2,0,0,TAU)}rl_F(c,D?'#2a2226':'#5a3d26');rl_S(c,D?'#14101a':'#2e1d12',.6)}

/* ---------- the bow: G grip, al arrow angle, BL half length, tx how far the tips bend back (draw), rc recurve.
   Bow space: u along the arrow (+ toward the target), v along the bow (+ down). Returns the string's ends and the frame. ---------- */
function cr_bow(c,P,G,al,BL,tx,rc,r){const D=P.D,ca=Math.cos(al),sa=Math.sin(al),BF=(u,v)=>[G[0]+u*ca-v*sa,G[1]+u*sa+v*ca];
  const n=6,back=[],belly=[],mid=[],inn=[],R=rc*BL*2.6;
  for(let i=0;i<=2*n;i++){const s=-1+i/n,as=Math.abs(s),e=Math.max(0,as-.76),u=tx*s*s+R*e*e,v=s*BL,du=(2*tx*s+2*R*e*Math.sign(s))/BL,nl=Math.hypot(1,du),nu=1/nl,nv=-du/nl,
      w=as<.1?3.4:lerp(3.1,1.1,(as-.1)/.9);back.push(BF(u+nu*w*.55,v+nv*w*.55));belly.push(BF(u-nu*w*.45,v-nv*w*.45));if(as>.12){mid.push(BF(u+nu*w*.3,v+nv*w*.3));inn.push(BF(u-nu*w*.22,v-nv*w*.22))}else{mid.push(null);inn.push(null)}}
  c.beginPath();cr_pl(c,back,true);for(let i=belly.length-1;i>=0;i--)c.lineTo(belly[i][0],belly[i][1]);c.closePath();fs(c,P.bowH,OUT,1.3);
  /* the sapwood back (cream on the yew), a dark line down the belly */
  c.beginPath();for(const seg of[mid.slice(0,n),mid.slice(n+1)]){const p=seg.filter(Boolean);if(p.length)cr_pl(c,p,true)}rl_S(c,P.bowB,1.15);
  c.beginPath();for(const seg of[inn.slice(1,n),inn.slice(n+1,2*n)]){const p=seg.filter(Boolean);if(p.length)cr_pl(c,p,true)}rl_S(c,P.bowD,.6);
  /* the grip: stitched leather */
  const g0=BF(-.3,-4.6),g1=BF(-.3,4.6);c.beginPath();rl_ml(c,g0[0],g0[1],g1[0],g1[1]);rl_S(c,OUT,6.6);rl_S(c,P.grip,4.6);
  c.beginPath();for(const v of[-3.4,-1.7,0,1.7,3.4]){const p0=BF(-2.1,v-.55),p1=BF(1.5,v+.55);rl_ml(c,p0[0],p0[1],p1[0],p1[1])}rl_S(c,P.gripL,.6);
  /* the nocks: horn tips (rank 3: silver caps, and silver bands by the grip) */
  const T=(s,o)=>{const as=Math.abs(s),e=Math.max(0,as-.76);return BF(tx*s*s+R*e*e+o,s*BL)};const h0=T(-1,0),h1=T(-.86,0),h2=T(1,0),h3=T(.86,0);
  c.beginPath();rl_ml(c,h0[0],h0[1],h1[0],h1[1]);rl_ml(c,h2[0],h2[1],h3[0],h3[1]);rl_S(c,OUT,r>=3?4:3.4);rl_S(c,P.horn,r>=3?2.2:1.8);
  c.beginPath();rl_ml(c,h0[0],h0[1],lerp(h0[0],h1[0],.25),lerp(h0[1],h1[1],.25));rl_ml(c,h2[0],h2[1],lerp(h2[0],h3[0],.25),lerp(h2[1],h3[1],.25));rl_S(c,P.hornD,1.6);
  if(r>=3){const s0=BF(-.4,-6),s1=BF(-.4,6);c.beginPath();for(const s of[s0,s1]){rl_ml(c,s[0]+ca*2.4,s[1]+sa*2.4,s[0]-ca*2.6,s[1]-sa*2.6)}rl_S(c,OUT,2.6);rl_S(c,P.horn,1.3);
    if(D){glow(c,h0[0],h0[1],7,P.rgb,.55);glow(c,h2[0],h2[1],7,P.rgb,.55)}else{c.beginPath();c.arc(h1[0]-.3,h1[1],.55,0,TAU);c.arc(h3[0]-.3,h3[1],.55,0,TAU);rl_F(c,'#ffffff')}}
  return{BF,ca,sa}}
/* the string's ends: a little in from the tips, on the belly side */
function cr_endU(BL,tx,rc){return tx+rc*BL*2.6*.0576-1}
function cr_ends(G,al,BL,tx,rc){const ca=Math.cos(al),sa=Math.sin(al),u=cr_endU(BL,tx,rc),v=BL-1.6;return[[G[0]+u*ca+v*sa,G[1]+u*sa-v*ca],[G[0]+u*ca-v*sa,G[1]+u*sa+v*ca]]}
function cr_string(c,P,T0,N,T1,amp,t){const D=P.D;c.beginPath();c.moveTo(T0[0],T0[1]);c.lineTo(N[0],N[1]);c.lineTo(T1[0],T1[1]);
  if(D)rl_S(c,'rgba(120,190,255,.35)',2.6);else rl_S(c,'rgba(43,33,48,.55)',1.7);rl_S(c,P.string,D?1:.85);
  if(amp>.05){/* the quiver after the loose: a faint second string */c.beginPath();c.moveTo(T0[0],T0[1]);c.lineTo(N[0]-amp*2.2,N[1]);c.lineTo(T1[0],T1[1]);rl_S(c,D?'rgba(200,235,255,.4)':'rgba(255,255,255,.45)',.7)}}
/* an arrow: nock at (x,y), along ang, L long */
function cr_arrow(c,P,x,y,ang,L,glint){const D=P.D,ca=Math.cos(ang),sa=Math.sin(ang),px=-sa,py=ca,tx=x+ca*L,ty=y+sa*L;
  c.beginPath();rl_ml(c,x+ca*.4,y+sa*.4,tx-ca*2.6,ty-sa*2.6);rl_S(c,OUT,2.4);rl_S(c,P.shaft,1.15);
  c.beginPath();for(const s of[-1,1]){c.moveTo(x+ca*1.2+px*s*.5,y+sa*1.2+py*s*.5);c.lineTo(x+ca*1.6+px*s*2.3,y+sa*1.6+py*s*2.3);c.lineTo(x+ca*5.2+px*s*2,y+sa*5.2+py*s*2);c.lineTo(x+ca*6.8+px*s*.5,y+sa*6.8+py*s*.5);c.closePath()}fs(c,P.fl,OUT,.8);
  c.beginPath();rl_ml(c,x+ca*1.8,y+sa*1.8,x+ca*6,y+sa*6);rl_S(c,P.flL,.5);
  c.beginPath();c.moveTo(tx,ty);c.lineTo(tx-ca*3.8+px*1.5,ty-sa*3.8+py*1.5);c.lineTo(tx-ca*3.1,ty-sa*3.1);c.lineTo(tx-ca*3.8-px*1.5,ty-sa*3.8-py*1.5);c.closePath();fs(c,P.head,OUT,.9);
  if(D)glow(c,tx-ca*1.5,ty-sa*1.5,5+glint*4,P.rgb,.45+glint*.4);
  else if(glint>0){const gx=tx-ca*1.6,gy=ty-sa*1.6,s=3.2*glint;glow(c,gx,gy,5*glint,'255,240,190',.6);c.beginPath();c.moveTo(gx,gy-s);c.lineTo(gx+.55,gy-.55);c.lineTo(gx+s,gy);c.lineTo(gx+.55,gy+.55);c.lineTo(gx,gy+s);c.lineTo(gx-.55,gy+.55);c.lineTo(gx-s,gy);c.lineTo(gx-.55,gy-.55);c.closePath();rl_F(c,'#ffffff')}}

/* ---------- the pinning arrow alone: origin the tip, along +x, ~30 long; D = the long-night look ---------- */
function cr_pin(c,D){const P=D?CR_D:CR_L;c.save();c.lineCap='round';c.lineJoin='round';
  if(D)glow(c,-4,0,9,'120,190,255',.45);
  c.beginPath();rl_ml(c,-30,0,-7,0);rl_S(c,OUT,3.6);rl_S(c,D?'#2c2429':'#4e3828',2);
  c.beginPath();rl_ml(c,-28.6,-.55,-8.6,-.55);rl_S(c,D?'rgba(150,200,255,.3)':'rgba(255,214,160,.45)',.55);
  /* the fletching: two long black vanes, cut square (the dead: torn) */
  c.beginPath();if(D){c.moveTo(-30.6,-.6);c.lineTo(-21.6,-.6);c.lineTo(-23.4,-3.4);c.lineTo(-25,-2.4);c.lineTo(-26.4,-4);c.lineTo(-28.2,-2.6);c.lineTo(-30.4,-3.8);c.closePath();
      c.moveTo(-30.6,.6);c.lineTo(-21.6,.6);c.lineTo(-23.6,3.6);c.lineTo(-25.6,2.6);c.lineTo(-27.6,4);c.lineTo(-30.4,3.4);c.closePath()}
  else{c.moveTo(-30.6,-.6);c.lineTo(-21.6,-.6);c.lineTo(-23.6,-3.8);c.lineTo(-30.4,-4);c.closePath();c.moveTo(-30.6,.6);c.lineTo(-21.6,.6);c.lineTo(-23.6,3.8);c.lineTo(-30.4,4);c.closePath()}
  fs(c,D?'#0c0a0f':'#1e1c22',OUT,1);
  c.beginPath();for(const x of[-29,-27.2,-25.4]){rl_ml(c,x,-.8,x+1.4,-3.2);rl_ml(c,x,.8,x+1.4,3.2)}rl_S(c,D?'#3a3444':'#5c5866',.5);
  /* a binding of red thread below the fletching, and the nock */
  c.beginPath();rl_ml(c,-21,0,-19.4,0);rl_S(c,OUT,3.8);rl_S(c,D?'#8e1b1f':'#c8443a',2.4);c.beginPath();rl_ml(c,-31.2,0,-30,0);rl_S(c,OUT,3.2);rl_S(c,D?BONE2:'#d8ccb0',1.6);
  /* the chain from the socket's ring, hanging and swinging back a little */
  c.beginPath();const L=[[-8,1.6],[-8.5,3.6],[-9.1,5.6],[-9.6,7.6],[-9.9,9.6]];for(let i=0;i<L.length;i++){const q=L[i],rx=i%2?.4:1,ry=1.25;c.moveTo(q[0]+rx,q[1]);c.ellipse(q[0],q[1],rx,ry,-.18,0,TAU)}
  rl_S(c,OUT,1.7);rl_S(c,D?'#7a8296':'#9aa1ae',.8);
  /* the barbed head */
  c.beginPath();c.moveTo(0,0);c.lineTo(-4.6,-1.9);c.lineTo(-8,-4.2);c.lineTo(-6.6,-1.3);c.lineTo(-9.2,-1.2);c.lineTo(-9.2,1.2);c.lineTo(-6.6,1.3);c.lineTo(-8,4.2);c.lineTo(-4.6,1.9);c.closePath();fs(c,D?'#2a2e38':'#5c6372',OUT,1.1);
  c.beginPath();c.moveTo(-.6,-.3);c.lineTo(-4.6,-1.9);c.lineTo(-7.4,-3.7);rl_S(c,D?'rgba(150,210,255,.95)':'#d4dae4',.7);
  c.beginPath();c.moveTo(-.6,.4);c.lineTo(-4.6,1.9);c.lineTo(-7.4,3.7);rl_S(c,D?'rgba(90,150,230,.6)':'rgba(30,30,40,.4)',.6);
  ell(c,-8.4,1.3,1,.9);rl_S(c,OUT,1.4);rl_S(c,D?'#7a8296':'#9aa1ae',.7);
  c.restore()}

/* ---------- the "Price on its head" mark: origin just above the marked enemy's head (it floats ~9 higher);
   f 0..1 = time left, the ring empties clockwise from the top ---------- */
function cr_mark(c,t,f){const D=DEAD;f=clamp(f==null?1:f,0,1);t=t||0;c.save();c.lineCap='round';c.lineJoin='round';
  const y=-9.5+Math.sin(t*2.6)*.7,R=8.6,rot=t*.9,a0=-Math.PI/2+rot,red=D?'#ff4a3a':'#cc3a2e';
  glow(c,0,y,15,D?'255,60,40':'255,214,120',D?.55:.3);
  c.beginPath();c.arc(0,y,R,0,TAU);rl_S(c,OUT,3.2);rl_S(c,D?'#3a1a1e':'#6a5a4a',1.6);
  if(f>.001){c.beginPath();c.arc(0,y,R,a0,a0+f*TAU);rl_S(c,OUT,4.4);rl_S(c,red,2.8);c.beginPath();c.arc(0,y,R-.55,a0,a0+f*TAU);rl_S(c,D?'rgba(255,200,170,.75)':'rgba(255,190,160,.8)',.7)}
  /* the sight ticks: those still on the ring are lit */
  const on=[],off=[];for(let i=0;i<4;i++){const g=a0+i*Math.PI/2,ca=Math.cos(g),sa=Math.sin(g),seg=[ca*(R-2.4),y+sa*(R-2.4),ca*(R+2.3),y+sa*(R+2.3)];(i/4<f-.001?on:off).push(...seg)}
  if(off.length){rl_lines(c,off,OUT,2.2);rl_lines(c,off,D?"#4a2a2e":"#8a7a6a",.9)}if(on.length){rl_lines(c,on,OUT,2.6);rl_lines(c,on,red,1.2)}
  /* the coin */
  ell(c,0,y,5,5);fs(c,D?BONE:'#e9c050',OUT,1.3);ell(c,0,y,3.9,3.9);rl_S(c,D?BONE2:'#a87e22',.7);
  c.beginPath();c.arc(0,y,4.2,Math.PI*1.05,Math.PI*1.55);rl_S(c,D?'#ffffff':'#fff2b0',.9);
  /* the wax seal, its arrowhead stamp */
  c.beginPath();for(let i=0;i<12;i++){const g=i*TAU/12+.3,q=i%2?2.35:2.85;c.lineTo(Math.cos(g)*q+.3,y+Math.sin(g)*q+.3)}c.closePath();fs(c,D?'#2a0a0e':'#b3261e',D?'#ff4a3a':'#6e1414',.6);
  c.beginPath();c.moveTo(.3,y-1.7);c.lineTo(1.5,y+.2);c.lineTo(.3,y-.3);c.lineTo(-.9,y+.2);c.closePath();c.moveTo(.3,y-.3);c.lineTo(.3,y+1.8);rl_F(c,D?'#ff6a50':'#6e1414');rl_S(c,D?'#ff6a50':'#6e1414',.55);
  c.restore()}

/* ---------- the head (origin the skull's middle, facing right; the caller scales it 1.2) ---------- */
function cr_head(c,P,r,t,sq){const D=P.D;
  /* the neck in shadow */
  c.beginPath();c.moveTo(1.6,4);c.lineTo(6,6.6);c.lineTo(5.8,11);c.lineTo(1.4,11);c.closePath();rl_F(c,D?'#4a5258':'#a86e4c');
  /* the face: brow, nose, lips, a square chin */
  c.beginPath();c.moveTo(.6,-6.2);c.lineTo(6,-6.2);c.lineTo(6.7,-3.4);c.lineTo(7.3,-1.8);c.lineTo(9.1,1.1);c.quadraticCurveTo(9,1.8,7.3,2);c.lineTo(7.7,3);c.lineTo(7.1,3.6);c.lineTo(7.5,4.3);c.lineTo(7.2,5.4);c.lineTo(7.2,6.4);
  c.quadraticCurveTo(6.6,7.6,5.2,7.7);c.lineTo(2.6,7.6);c.lineTo(.6,6);c.closePath();fs(c,P.skin,OUT,1.1);
  /* the shade under the cheekbone and the jaw, the hood's shadow over the brow */
  c.beginPath();c.moveTo(.8,1.2);c.quadraticCurveTo(4,2.6,5.4,1.6);c.quadraticCurveTo(6.2,4.4,5,7.7);c.lineTo(2.6,7.6);c.lineTo(.6,6);c.closePath();rl_F(c,P.skinS);
  if(!D){/* stubble along the jaw, the chin and the lip, a stipple over it */
    c.beginPath();c.moveTo(1.2,2.8);c.quadraticCurveTo(4.6,4,6,2.4);c.lineTo(7.4,2.3);c.lineTo(7.6,3);c.lineTo(7.1,3.6);c.lineTo(7.5,4.3);c.lineTo(7.2,6.4);c.quadraticCurveTo(6.6,7.6,5.2,7.7);c.lineTo(2.6,7.6);c.lineTo(1,6);c.closePath();rl_F(c,P.stub);
    c.beginPath();for(const q of[[2.4,4.4],[3.6,5.2],[4.8,4.6],[5.6,5.8],[4.2,6.6],[6.4,6.6],[2.8,6.2],[6.6,4.9],[5.4,3.6],[3.2,3.6],[6.9,2.6]]){c.moveTo(q[0]+.24,q[1]);c.arc(q[0],q[1],.24,0,TAU)}rl_F(c,P.dots);
    c.beginPath();rl_ml(c,7.1,3.65,6.1,3.75);rl_S(c,P.lip,.7);c.beginPath();rl_ml(c,3.3,.4,4.5,2.3);rl_S(c,'rgba(255,225,205,.75)',.5)}
  c.beginPath();c.moveTo(.6,-6.2);c.lineTo(8,-5.6);c.lineTo(7.2,-2.6);c.quadraticCurveTo(5.4,-2,3.6,-1.6);c.lineTo(.8,-.6);c.closePath();rl_F(c,D?'rgba(0,0,0,.55)':'rgba(60,30,14,.42)');
  /* the eye: narrowed, hazel, a glint; a heavy brow slanting to the nose; a crow's foot (the dead: a hollow with a ghost-blue light) */
  if(D){c.beginPath();c.ellipse(5.3,-1,1.5,1.1,0,0,TAU);rl_F(c,'#07060a');const f=.75+.25*Math.sin(t*6.2);glow(c,5.5,-1,6.5,P.rgb,.85*f);
    c.beginPath();c.ellipse(5.6,-1,.85,.55,0,0,TAU);rl_F(c,'#e8f6ff');c.beginPath();rl_ml(c,4,-2.2,6.9,-2.4);rl_S(c,P.brow,1.1)}
  else{c.beginPath();c.moveTo(4.3,-1.2);c.quadraticCurveTo(5.4,-1.9,6.5,-1.1);c.quadraticCurveTo(5.4,-.4,4.3,-1.2);c.closePath();rl_F(c,P.white);
    c.beginPath();c.arc(5.6,-1.1,.62,0,TAU);rl_F(c,P.iris);c.beginPath();c.arc(5.7,-1.1,.3,0,TAU);rl_F(c,'#140c08');c.beginPath();c.arc(5.85,-1.35,.2,0,TAU);rl_F(c,'#ffffff');
    c.beginPath();c.moveTo(4.1,-1.3);c.quadraticCurveTo(5.3,-2.1,6.7,-1.2);rl_S(c,'#2a1a10',.75);c.beginPath();rl_ml(c,3.7,-3.2,6.9,-2.3);rl_S(c,P.brow,1.25);
    c.beginPath();rl_ml(c,3.9,-.8,3.1,-.3);rl_ml(c,3.9,-.5,3.3,.2);rl_S(c,'rgba(120,64,40,.45)',.4);
    c.beginPath();c.moveTo(3,-5);c.quadraticCurveTo(4.6,-4.4,5.6,-3.4);c.moveTo(3.6,-5.2);c.quadraticCurveTo(4.4,-4,4.4,-2.9);rl_S(c,P.hair,.8)}
  if(D){/* the ragged cloth over the mouth and nose */c.beginPath();c.moveTo(1.2,.2);c.quadraticCurveTo(5,.6,7.6,.2);c.lineTo(9.6,1.6);c.lineTo(8.2,4);c.lineTo(8.6,6.2);c.lineTo(7.2,8.4);c.lineTo(6.2,7.2);c.lineTo(5.2,9.4);c.lineTo(4,7.8);c.lineTo(2.6,9.8);c.lineTo(1.6,8);c.closePath();fs(c,'#1c181e',OUT,1);
    c.beginPath();rl_ml(c,2.6,2.6,7.4,2.4);rl_ml(c,3,5,6.6,5.6);rl_S(c,'#34303a',.6)}
  /* the far antler behind the hood (dead) */
  if(D)cr_antler(c,P,-2.4,-10.2,r>=3?1.2:1,true);
  /* the hood: outer contour, then the opening back up along the jaw to the brim; folds; a light on its top; the inner edge */
  const hood=()=>{c.beginPath();c.moveTo(8,-4.6);c.quadraticCurveTo(8.6,-7.8,6.6,-9.8);c.quadraticCurveTo(3.4,-12.6,-1.2,-11.6);c.quadraticCurveTo(-7.6,-11.2,-12,-6.6);c.quadraticCurveTo(-10.4,-3.8,-9.6,-.8);
    c.quadraticCurveTo(-10,4,-8.6,7.6);c.quadraticCurveTo(-7,10.4,-2.8,10.8);c.lineTo(4.6,10.6);c.quadraticCurveTo(3.4,8.8,3.2,7.4);c.quadraticCurveTo(1.2,4,1.4,.4);c.quadraticCurveTo(1.4,-3.6,4.4,-4.9);c.closePath()};
  hood();fs(c,P.cloak,OUT,1.4);
  c.beginPath();c.moveTo(8,-4.6);c.quadraticCurveTo(8.6,-7.8,6.6,-9.8);c.quadraticCurveTo(5,-8,4.4,-4.9);c.closePath();c.moveTo(-9.6,-.8);c.quadraticCurveTo(-10,4,-8.6,7.6);c.quadraticCurveTo(-7,10.4,-2.8,10.8);c.lineTo(-1.6,6);c.quadraticCurveTo(-5.6,3,-6.4,-1.6);c.closePath();rl_F(c,P.shade);
  c.beginPath();c.moveTo(4.6,-10.6);c.quadraticCurveTo(-.4,-12,-5,-10.6);c.quadraticCurveTo(-8.6,-9.2,-10.6,-6.8);rl_S(c,P.cloakL,1.2);
  c.beginPath();c.moveTo(-3,-9.6);c.quadraticCurveTo(-6.4,-4,-5.2,3.4);c.moveTo(.6,-9.4);c.quadraticCurveTo(-2.6,-4.6,-1.6,1.8);c.moveTo(-7.4,-7.8);c.quadraticCurveTo(-8.4,-3,-7.2,4);rl_S(c,P.cloakD,.9);
  c.beginPath();c.moveTo(4.6,10.6);c.quadraticCurveTo(3.4,8.8,3.2,7.4);c.quadraticCurveTo(1.2,4,1.4,.4);c.quadraticCurveTo(1.4,-3.6,4.4,-4.9);c.lineTo(8,-4.6);rl_S(c,P.cloakD,1.3);
  if(D){c.beginPath();for(let i=0;i<4;i++){const x=-8.4+i*3;c.moveTo(x,10.4);c.lineTo(x+1,12.6-(i%2)*.8);c.lineTo(x+2,10.6)}rl_S(c,OUT,.9)}
  /* rank 2: the hood lined with fur round the face */
  if(r===2){const F=[[3.9,9.8],[3,8],[2.3,6],[1.6,4],[1.2,2],[1.1,0],[1.3,-2],[2.2,-3.7],[3.6,-4.9],[5.6,-5.3],[7.8,-5.1]];
    c.beginPath();cr_pl(c,F,true);rl_S(c,OUT,4);rl_S(c,P.furD,2.8);
    c.beginPath();for(let i=0;i<F.length;i++){const p=F[i],q=F[Math.min(i+1,F.length-1)],dx=q[0]-p[0],dy=q[1]-p[1],d=Math.hypot(dx,dy)||1,o=i%2?1.1:-.5;c.lineTo(p[0]-dy/d*o,p[1]+dx/d*o)}rl_S(c,P.furL,.9);
    c.beginPath();for(let i=1;i<F.length;i+=2){const p=F[i];rl_ml(c,p[0]+.2,p[1],p[0]+1.4,p[1]+.3)}rl_S(c,P.furT,.6)}
  /* the feather tucked in the hood's band: a hawk's (a raven's in the dark); the near antler (dead) */
  if(r<3||D){c.save();c.translate(-1.4,-8.6);c.rotate(-2.15+Math.sin(t*2.3)*.05);cr_feather(c,P,13.6);c.restore()}
  if(D&&r<3)cr_antler(c,P,1.2,-10.8,1,false);
  /* rank 3: the white wolf's head worn over the hood (the dead: a bleached wolf skull with burning sockets) */
  if(r>=3)cr_wolf(c,P,t)}
/* a hawk's feather along +x, L long: barred brown, a pale tip, the quill (the dead: a raven's, black) */
function cr_feather(c,P,L){const D=P.D;
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(L*.35,-2.8,L*.8,-1.9);c.quadraticCurveTo(L*1.02,-.9,L,0);c.quadraticCurveTo(L*.6,2,L*.2,1.3);c.lineTo(0,.5);c.closePath();fs(c,P.feath,OUT,.9);
  c.beginPath();for(const u of[.3,.46,.62,.78])rl_ml(c,L*u,-2.2+u*.6,L*u+1,1.6-u*.6);rl_S(c,P.feathD,.85);
  c.beginPath();c.moveTo(-.8,.2);c.quadraticCurveTo(L*.45,-.3,L*.98,-.4);rl_S(c,P.feathL,.5);
  if(!D){c.beginPath();c.moveTo(L*.86,-1.5);c.quadraticCurveTo(L*1.02,-.8,L,0);c.quadraticCurveTo(L*.92,.6,L*.84,.9);c.closePath();rl_F(c,P.feathL)}
  c.beginPath();c.moveTo(.6,-.6);c.lineTo(2.2,-1.8);c.moveTo(.8,.6);c.lineTo(2.4,1.6);rl_S(c,D?'#3d3744':P.feathL,.6)}
/* an antler: base (x,y), size s; far ones darker. Main beam back and up, three tines */
function cr_antler(c,P,x,y,s,far){const S=(px,py)=>[x+px*s,y+py*s],L=[[0,0,-1.4,-5],[-1.4,-5,-4.2,-9.4],[-4.2,-9.4,-8.6,-12],[-1.4,-5,2,-8.2],[-4.2,-9.4,-2.8,-14.2],[-6.4,-10.8,-7.4,-15.2]];
  c.beginPath();for(const l of L){const a=S(l[0],l[1]),b=S(l[2],l[3]);rl_ml(c,a[0],a[1],b[0],b[1])}rl_S(c,OUT,3.2);rl_S(c,far?'#2c2622':P.antler,1.8);
  c.beginPath();for(const l of[L[2],L[3],L[4],L[5]]){const b=S(l[2],l[3]),a=S(lerp(l[0],l[2],.6),lerp(l[1],l[3],.6));rl_ml(c,a[0],a[1],b[0],b[1])}rl_S(c,far?'#6a6458':P.antlerL,1.1)}
function cr_wolf(c,P,t){const D=P.D,fur=D?BONE:P.fur,furD=D?BONE2:P.furD;
  if(D)cr_antler(c,P,-2.8,-11.4,1.25,true);
  /* the far ear */
  c.beginPath();c.moveTo(-2.6,-12.4);c.lineTo(-4.4,-19.2);c.lineTo(-7,-11.8);c.closePath();fs(c,furD,OUT,1.1);
  /* the head: the muzzle over the brim (lip line, nose, the stop), the brow, the skull, the near ear, the pelt down the hood's back */
  const head=()=>{c.beginPath();c.moveTo(5.6,-4.4);c.lineTo(13.4,-4.2);c.quadraticCurveTo(15,-4.4,14.8,-5.8);c.quadraticCurveTo(14.4,-7,12.6,-7);c.lineTo(9,-7.6);c.quadraticCurveTo(7.4,-8,6.6,-9.8);
    c.quadraticCurveTo(4.6,-12.6,1.8,-13);c.lineTo(.4,-20);c.lineTo(-2.8,-13.4);c.quadraticCurveTo(-8.6,-12.2,-12.8,-6.8);c.quadraticCurveTo(-11.6,-2,-10.8,3.6);c.lineTo(-8.8,-1);c.quadraticCurveTo(-6.4,-7,-1,-8.6);c.quadraticCurveTo(3.6,-8.4,5.6,-4.4);c.closePath()};
  head();fs(c,fur,OUT,1.3);
  /* the shade: the cheek and the underside of the muzzle */
  c.beginPath();c.moveTo(5.6,-4.4);c.lineTo(13.4,-4.2);c.quadraticCurveTo(15,-4.4,14.8,-5.8);c.quadraticCurveTo(11,-5.4,8,-6);c.quadraticCurveTo(3.6,-7.2,-1,-8.6);c.quadraticCurveTo(3.6,-8.4,5.6,-4.4);c.closePath();rl_F(c,D?'rgba(80,70,60,.35)':'rgba(80,88,104,.32)');
  c.beginPath();c.moveTo(-1,-8.6);c.quadraticCurveTo(-6.4,-7,-8.8,-1);c.lineTo(-10.8,3.6);c.quadraticCurveTo(-11.6,-2,-12.8,-6.8);c.quadraticCurveTo(-9.6,-10.6,-5.4,-11.6);c.quadraticCurveTo(-5.6,-9.4,-1,-8.6);c.closePath();rl_F(c,D?'rgba(60,50,40,.3)':'rgba(80,88,104,.22)');
  if(D){/* the skull: the socket burning blue, the nose hole, teeth, cracks; the near antler */
    c.beginPath();c.ellipse(5.6,-9,1.8,1.25,-.3,0,TAU);c.moveTo(14.6,-5.6);c.ellipse(13.8,-5.7,.8,.65,0,0,TAU);rl_F(c,'#0c0a0e');
    const f=.7+.3*Math.sin(t*5.1+1);glow(c,5.6,-9,6.5,P.rgb,.85*f);c.beginPath();c.ellipse(5.8,-9,.7,.5,-.3,0,TAU);rl_F(c,'#dff4ff');
    c.beginPath();for(const x of[7.2,8.7,10.2,11.7]){c.moveTo(x,-4.4);c.lineTo(x+.5,-3);c.lineTo(x+1,-4.4)}fs(c,BONE,OUT,.6);
    c.beginPath();rl_ml(c,2,-11.6,3.4,-9.2);rl_ml(c,-3.4,-11,-1.8,-9);rl_ml(c,9.6,-7.2,10.6,-5.8);rl_S(c,BONE2,.6);cr_antler(c,P,1,-12.2,1.25,false)}
  else{/* the inner ear, the eye with its dark mask, the nose, the fangs, the fur */
    c.beginPath();c.moveTo(.8,-13.4);c.lineTo(.4,-18.2);c.lineTo(-1.8,-13.6);c.closePath();rl_F(c,'#c9a8a0');
    c.beginPath();c.moveTo(4.4,-9.4);c.quadraticCurveTo(6,-10.8,7.8,-9.6);c.quadraticCurveTo(6,-8.4,4.4,-9.4);c.closePath();rl_F(c,'#6a6e7a');
    c.beginPath();c.moveTo(4.9,-9.4);c.quadraticCurveTo(6,-10.2,7.2,-9.5);c.quadraticCurveTo(6,-8.9,4.9,-9.4);rl_F(c,'#2a1a14');c.beginPath();c.arc(6.4,-9.5,.32,0,TAU);rl_F(c,'#ffd36a');
    c.beginPath();c.ellipse(14.1,-5.8,1.1,.85,0,0,TAU);rl_F(c,'#241c1c');
    c.beginPath();for(const x of[7.6,11.2]){c.moveTo(x,-4.4);c.lineTo(x+.6,-2.4);c.lineTo(x+1.2,-4.4)}fs(c,'#ffffff',OUT,.6);
    c.beginPath();c.moveTo(1.6,-12);c.quadraticCurveTo(-3,-11.6,-6.6,-10);c.moveTo(-8.2,-8);c.quadraticCurveTo(-10.2,-4,-10,1);c.moveTo(8.6,-7.4);c.lineTo(12.4,-6.6);c.moveTo(4.2,-11.6);c.lineTo(6.2,-10.4);rl_S(c,P.furL,.9);
    c.beginPath();c.moveTo(-4,-8.8);c.quadraticCurveTo(-7,-5.8,-7.8,-1);c.moveTo(-.4,-9.6);c.lineTo(-2,-7.8);c.moveTo(3.4,-12.4);c.quadraticCurveTo(2.6,-11.2,3.2,-10.2);rl_S(c,P.furD,.7);
    c.save();c.translate(-3.4,-12);c.rotate(-2.3+Math.sin(t*2.3)*.05);cr_feather(c,P,12.6);c.restore()}}

/* ---------- the quiver on the back: bottom qb, mouth qt; n arrows' red fletching out of its mouth ---------- */
function cr_quiver(c,P,qb,qt,w,n,r){const D=P.D,dx=qt[0]-qb[0],dy=qt[1]-qb[1],l=Math.hypot(dx,dy),ux=dx/l,uy=dy/l,px=-uy,py=ux;
  /* the fletching first (behind the rim) */
  const F=[];for(let i=0;i<n;i++){const o=(i-(n-1)/2)*(w*.32),sp=(i-(n-1)/2)*.07,ax=ux+px*sp,ay=uy+py*sp,b=[qt[0]+px*o,qt[1]+py*o],L=3.4+((i*7)%3)*1.1;F.push([b,[b[0]+ax*L,b[1]+ay*L],ax,ay])}
  c.beginPath();for(const f of F)rl_ml(c,f[0][0],f[0][1],f[1][0],f[1][1]);rl_S(c,OUT,2.2);rl_S(c,P.shaft,1);
  c.beginPath();for(const f of F){const e=f[1],ax=f[2],ay=f[3],qx=-ay,qy=ax;for(const s of[-1,1]){c.moveTo(e[0]-ax*.6+qx*s*.4,e[1]-ay*.6+qy*s*.4);c.lineTo(e[0]-ax*1.2+qx*s*1.9,e[1]-ay*1.2+qy*s*1.9);c.lineTo(e[0]-ax*4.4+qx*s*1.7,e[1]-ay*4.4+qy*s*1.7);c.lineTo(e[0]-ax*5+qx*s*.4,e[1]-ay*5+qy*s*.4);c.closePath()}}fs(c,P.fl,OUT,.75);
  c.beginPath();for(const f of F){const e=f[1],ax=f[2],ay=f[3];rl_ml(c,e[0]-ax*1.4,e[1]-ay*1.4,e[0]-ax*4.4,e[1]-ay*4.4)}rl_S(c,P.flL,.5);
  /* the tube: tooled leather, bands, a lit edge, the rim */
  c.beginPath();rl_ml(c,qb[0],qb[1],qt[0],qt[1]);rl_S(c,OUT,w+2.4);rl_S(c,P.quiv,w);
  c.beginPath();rl_ml(c,qb[0]+px*w*.3,qb[1]+py*w*.3,qt[0]+px*w*.3,qt[1]+py*w*.3);rl_S(c,P.quivL,1);
  c.beginPath();for(const u of[.12,.2,.86]){const x=qb[0]+dx*u,y=qb[1]+dy*u;rl_ml(c,x+px*w*.5,y+py*w*.5,x-px*w*.5,y-py*w*.5)}rl_S(c,P.quivD,1.3);
  c.beginPath();for(let i=0;i<5;i++){const u0=.28+i*.11,u1=u0+.055,s=i%2?1:-1;rl_ml(c,qb[0]+dx*u0+px*w*.25*s,qb[1]+dy*u0+py*w*.25*s,qb[0]+dx*u1-px*w*.25*s,qb[1]+dy*u1-py*w*.25*s)}rl_S(c,P.quivD,.6);
  c.beginPath();c.ellipse(qt[0],qt[1],w*.62,1.3,Math.atan2(py,px),0,TAU);fs(c,r>=3&&!D?P.gold:P.brass,OUT,1)}

/* ================= Corin ================= */
const CR_HX=2.8,CR_HY=-52.2,CR_ANC=[.6,6.4];   /* the head's pivot (body space, scale 1.2), the draw anchor at the far cheek (head space) */
function cr_headPt(x,y,tilt){const X=1.2*x,Y=1.2*y-.6,ca=Math.cos(tilt),sa=Math.sin(tilt);return[CR_HX+X*ca-Y*sa,CR_HY+.6+X*sa+Y*ca]}
HERO_ART.hunter=function(c,a,k,t,o){o=o||{};const r=o.rank||1,sk=clamp(o.sk||0,0,1),q=clamp(o.q||0,0,1),D=DEAD,P=cr_pal(r,D);k=clamp(k||0,0,1);a=a||0;t=t||0;
  const walk=a!==0,swA=Math.sin(a);
  /* ---- upper body pose (body space): grip key Gk, arrow angle al, draw 0..1 and its length dl, lean, crouch, kneel, on the string
     (0 none, 1 arrow, 2 pinning arrow, 3 three arrows), draw hand H when off the string ---- */
  let anc=CR_ANC,Gk,al,pull=0,dl=CR_DL,lean=0,crouch=0,kneel=0,nock=1,H=null,inHand=null,amp=0,streak=0,glint=0,tilt=null,armX=0;
  if(q>0){const Z=my_key(q,[[0,CR_IDLE[0],CR_IDLE[1],CR_IDLE[2],0,0,0],[.22,17.4,-40.4,.06,1.6,8,1],[.58,17.6,-40.6,.05,2.2,8.4,1],[.66,18.4,-40.2,.09,2,8.2,1],[1,18,-40.4,.07,1.8,8,1]]);
    Gk=[Z[0],Z[1]];al=Z[2];lean=Z[3];crouch=Z[4];kneel=Z[5];
    if(q<.6){pull=rl_e((q-.1)/.45);nock=2}else{nock=0;amp=Math.max(0,1-(q-.6)/.32);streak=Math.max(0,1-(q-.6)/.14);H=my_key(q,[[.6,0,0],[.68,-5.4,-47.6],[1,-6.4,-47]])}}
  else if(sk>0){const Z=my_key(sk,[[0,CR_IDLE[0],CR_IDLE[1],CR_IDLE[2],0,0],[.35,17,-52.6,-.6,-2.6,.4],[.8,17.2,-53,-.64,-3.2,1],[1,17.2,-53.2,-.66,-3.4,1.2]]);
    Gk=[Z[0],Z[1]];al=Z[2];lean=Z[3];crouch=Z[4];pull=rl_e((sk-.3)/.5);nock=sk>.06?3:1;glint=sk>.75?rl_e((sk-.75)/.2):0;tilt=-.3*rl_e(sk/.4);armX=2.4*rl_e(sk/.35);dl=17.4;anc=[.3,8.8]}
  else if(k>0){const Z=my_key(k,[[0,CR_IDLE[0],CR_IDLE[1],CR_IDLE[2],0,0],[.13,16.6,-40,.3,.9,.6],[.45,16.8,-40.2,.3,1.4,1],[.53,17.8,-39.8,.34,1.2,.9],[.74,16.2,-37.2,.33,.6,.5],[1,CR_IDLE[0],CR_IDLE[1],CR_IDLE[2],0,0]]);
    Gk=[Z[0],Z[1]];al=Z[2];lean=Z[3];crouch=Z[4];
    if(k<.45){pull=k<.13?0:rl_e((k-.13)/.29);nock=1}
    else{nock=k>=.97?1:0;amp=Math.max(0,1-(k-.45)/.3);streak=Math.max(0,1-(k-.45)/.12);H=my_key(k,[[.45,0,0],[.52,-6.4,-48.6],[.6,-11.2,-53.4],[.7,-12.6,-50.8],[.82,-6.4,-55.6],[.97,0,0],[1,0,0]]);
      if(k>=.7&&k<.97)inHand=k<.82?lerp(1.44,1.3,(k-.7)/.12):lerp(1.3,al,rl_e((k-.82)/.15))}}
  else if(walk){Gk=[12.6+swA*1.1,-35.2];al=-.1+swA*.04;nock=0;H=[-4.8-swA*3.4,-24.8]}
  else{Gk=[CR_IDLE[0],CR_IDLE[1]+Math.sin(t*2.2)*.25];al=CR_IDLE[2]}
  if(tilt==null)tilt=al*.2*(pull>.3?1:.5);
  /* the full draw: the nock at the far cheek, the grip dl along the arrow from it */
  const ca=Math.cos(al),sa=Math.sin(al),A=cr_headPt(anc[0],anc[1],tilt),Gf=[A[0]+ca*dl-sa*1.6,A[1]+sa*dl+ca*1.6],pe=rl_e(pull);
  const G=[lerp(Gk[0],Gf[0],pe),lerp(Gk[1],Gf[1],pe)];
  const BL=r>=3?33.5:33,rc=r>=3?1:0,tx0=r>=3?-9.2:-5.2,tx=tx0-5.4*pull,bh=-cr_endU(BL,tx0,rc);
  const nk=bh+(dl-bh)*pull,N=[G[0]-ca*nk+sa*1.6,G[1]-sa*nk-ca*1.6];
  if(H&&H[0]===0&&H[1]===0)H=null;
  if(H){/* the hand's path after the loose starts at the cheek and ends on the next arrow's nock */
    if(q>0){const u=clamp((q-.6)/.08,0,1);if(u<1)H=[lerp(A[0],-5.4,rl_e(u)),lerp(A[1],-47.6,rl_e(u))]}
    else if(k>=.45&&k<.52){const u=(k-.45)/.07;H=[lerp(A[0],-6.4,rl_e(u)),lerp(A[1],-48.6,rl_e(u))]}
    else if(k>=.82&&k<.97){const u=rl_e((k-.82)/.15);H=[lerp(-6.4,N[0],u),lerp(-55.6,N[1],u)]}}
  const onStr=!H;if(!H)H=[N[0]-ca*.5,N[1]-sa*.5];
  /* ---- the legs (world), the body offset U for everything above the hips ---- */
  const Q=cr_legs(a,t,crouch,kneel,lean*.6),bob=Q.bob,ux=lean*.6,uy=bob+crouch;
  const sho=-42.4,hip=-21,fl=walk?Math.cos(a)*2.2:Math.sin(t*1.7)*.7;
  const sway=walk?2.6+Math.cos(a)*1.4:Math.sin(t*1.3)*1.1+(sk>0?sk*3.4:0)+(q>0?1.2:0);
  c.save();c.lineCap='round';c.lineJoin='round';
  c.save();c.translate(ux,uy);const gy=-uy;
  /* ---- the cloak: from the shoulders, trailing; rank 3 green-gold ---- */
  {const kn=kneel,x0=-6,y0=sho+.6,bl=[-17.4-sway*1.5+kn*2,gy-6.4-kn*2+Math.sin(t*2.1+1)*.6],ml=[-14.4-sway,sho+16],br=[-2.6-sway*.3,gy-8.2-kn*1.6];
    const hem=[];for(let i=0;i<=8;i++){const u=i/8;hem.push([lerp(bl[0],br[0],u)+Math.sin(u*9+t)*.3,lerp(bl[1],br[1],u)+(i%2?1.5:-.1)+Math.sin(u*3.1)*1.2])}
    c.beginPath();c.moveTo(3,sho-1.2);c.quadraticCurveTo(x0,y0-2.4,x0-1.4,y0+1);c.quadraticCurveTo(ml[0],ml[1]-6,ml[0]-.6,ml[1]);c.quadraticCurveTo(bl[0]+1.4,bl[1]-12,bl[0],bl[1]);
    if(D)for(let i=1;i<=8;i++){const h=hem[i];c.lineTo(h[0],h[1]+(i%2?2.6:-.6))}else cr_pl(c,hem.slice(1));
    c.lineTo(2,hip-4);c.closePath();fs(c,P.cloak,OUT,1.5);
    c.beginPath();c.moveTo(ml[0]-.6,ml[1]);c.quadraticCurveTo(bl[0]+1.4,bl[1]-12,bl[0],bl[1]);c.lineTo(hem[1][0],hem[1][1]);c.quadraticCurveTo(bl[0]+3.6,bl[1]-11,ml[0]+1.6,ml[1]+2);c.closePath();fs(c,P.lining,OUT,1);
    c.beginPath();c.moveTo(1,sho+2);c.lineTo(2,hip-4);cr_pl(c,hem.slice(5).reverse());c.quadraticCurveTo(-4,hip,-2,sho+4);c.closePath();rl_F(c,P.shade);
    rl_lines(c,[x0-2,sho+5,ml[0]+3,ml[1]+8,x0+.4,sho+6,(bl[0]+br[0])/2-1,bl[1]-4,x0-4.4,sho+10,bl[0]+3.6,bl[1]-3],P.cloakD,1.2);
    if(!D){const px=lerp(x0,bl[0],.55)+1.6,py=lerp(sho,bl[1],.55);c.beginPath();c.moveTo(px-2.2,py-2.4);c.lineTo(px+2.4,py-2);c.lineTo(px+2,py+2.4);c.lineTo(px-2.6,py+2);c.closePath();fs(c,P.cloakW,P.cloakD,.7);
      c.setLineDash([.7,.9]);c.beginPath();c.moveTo(px-1.7,py-1.8);c.lineTo(px+1.9,py-1.5);c.lineTo(px+1.6,py+1.9);c.lineTo(px-2,py+1.6);c.closePath();rl_S(c,P.lace,.45);c.setLineDash([])}
    else{c.beginPath();c.ellipse(ml[0]+2.6,ml[1]+7,1.3,2,.3,0,TAU);c.ellipse(bl[0]+6,bl[1]-6,1,1.5,0,0,TAU);rl_F(c,'#07060a')}
    c.beginPath();c.moveTo(x0-.8,y0+1.4);c.quadraticCurveTo(ml[0]+.6,ml[1]-6,ml[0]+.4,ml[1]+1);rl_S(c,P.cloakL,1);
    if(r>=3){c.beginPath();c.moveTo(x0-1.4,y0+1);c.quadraticCurveTo(ml[0],ml[1]-6,ml[0]-.6,ml[1]);c.quadraticCurveTo(bl[0]+1.4,bl[1]-12,bl[0],bl[1]);cr_pl(c,hem.slice(1));rl_S(c,OUT,2.6);rl_S(c,P.edge,1.3);
      c.beginPath();for(let i=1;i<8;i++){const h=hem[i],h2=hem[i+1],g=Math.atan2(h2[1]-h[1],h2[0]-h[0])+(i%2?-.7:.7),x=lerp(h[0],h2[0],.5),y=lerp(h[1],h2[1],.5)-2.2;c.moveTo(x+Math.cos(g)*1.6,y+Math.sin(g)*1.6);c.ellipse(x,y,1.6,.7,g,0,TAU)}
      if(D){rl_F(c,'rgba(127,180,255,.55)');glow(c,(bl[0]+br[0])/2,(bl[1]+br[1])/2-2,14,P.rgb,.25)}else fs(c,P.gold,P.goldD,.5)}}
  /* ---- the quiver on the back, its mouth behind the hood ---- */
  cr_quiver(c,P,[-9.4-fl*.25,hip+3],[-13.4-fl*.1,sho-6.2],5.4,7,r);
  /* ---- the draw arm (far arm, behind the body): on the string, to the cheek, back past the ear, to the quiver ---- */
  const SF=[-4.2,sho+1],SN=[2.4+armX*.3,sho+1.6-armX];
  {const e=clamp((sho+2-H[1])/6,0,1);let E=rl_ik(SF[0],SF[1],H[0],H[1],9.2,9.4+5*e,-1,-.4);
    if(onStr&&pull>0){const Ed=[H[0]-ca*16.5-.8,H[1]-sa*16.5+3.2],u=rl_e(pull);E=[lerp(E[0],Ed[0],u),lerp(E[1],Ed[1],u)]}
    if(inHand!=null)cr_arrow(c,P,H[0]-Math.cos(inHand)*2.5,H[1]-Math.sin(inHand)*2.5,inHand,23,0);
    c.beginPath();c.moveTo(SF[0],SF[1]);c.lineTo(E[0],E[1]);c.lineTo(H[0],H[1]);rl_S(c,OUT,7);rl_S(c,P.sleeve,4.8);
    c.beginPath();rl_ml(c,lerp(E[0],H[0],.45),lerp(E[1],H[1],.45),lerp(E[0],H[0],.85),lerp(E[1],H[1],.85));rl_S(c,OUT,6.4);rl_S(c,P.gloveD,4.4);
    ell(c,E[0],E[1],2.5,2.4);fs(c,P.sleeve,OUT,1);c.beginPath();c.arc(E[0]-.5,E[1]-.5,1.4,Math.PI*1.05,Math.PI*1.6);rl_S(c,P.sleeveL,.8);ell(c,H[0],H[1],2.4,2.3);fs(c,P.glove,OUT,1.1)}
  c.restore();
  /* ---- the legs and boots ---- */
  cr_drawLegs(c,P,Q,r);
  c.save();c.translate(ux,uy);
  /* ---- the leather skirt: split panels, stitched hems, swinging ---- */
  {const y0=hip-1.6,y1=hip+8.2-kneel*1.2;c.beginPath();c.moveTo(-7.6,y0);c.lineTo(8,y0);c.quadraticCurveTo(9.4,y0+4.4,9.4-fl*.4,y1);c.lineTo(4.2,y1+.6);c.lineTo(3.2,y0+4);c.lineTo(1.8,y1+.8);c.lineTo(-3,y1+.6);c.lineTo(-3.8,y0+4.2);c.lineTo(-4.8,y1+.4);c.lineTo(-8.8-fl,y1);c.quadraticCurveTo(-8.8,y0+4.4,-7.6,y0);c.closePath();fs(c,P.jerk,OUT,1.4);
    c.beginPath();c.moveTo(3.2,y0+.4);c.lineTo(8,y0);c.quadraticCurveTo(9.4,y0+4.4,9.4-fl*.4,y1);c.lineTo(4.2,y1+.6);c.closePath();rl_F(c,P.shadeS);
    c.setLineDash([.8,1]);c.beginPath();c.moveTo(-8.2-fl,y1-1.2);c.lineTo(-5,y1-.8);c.moveTo(-2.6,y1-.6);c.lineTo(1.4,y1-.4);c.moveTo(4.4,y1-.6);c.lineTo(8.8-fl*.4,y1-1);rl_S(c,P.lace,.5);c.setLineDash([]);
    rl_lines(c,[-6.4,y0+2,-7.2-fl*.7,y1-2,-.6,y0+2,-.8,y1-1.6],P.jerkL,.8)}
  /* ---- the jerkin: laced up the front, seams, shade on the near-front; the baldric, the belt, the pouch, the knife ---- */
  {c.beginPath();c.moveTo(-7.4,sho+1.4);c.quadraticCurveTo(-9.2,(sho+hip)/2,-7.8,hip-1.4);c.lineTo(8.2,hip-1.4);c.quadraticCurveTo(11,(sho+hip)/2-1,8,sho+1.6);c.quadraticCurveTo(.6,sho-1.4,-7.4,sho+1.4);c.closePath();fs(c,P.jerk,OUT,1.5);
    c.beginPath();c.moveTo(3.6,sho+.4);c.quadraticCurveTo(7.6,(sho+hip)/2-2,5,hip-1.4);c.lineTo(8.2,hip-1.4);c.quadraticCurveTo(11,(sho+hip)/2-1,8,sho+1.6);c.closePath();rl_F(c,P.shadeS);
    c.beginPath();c.moveTo(-6,sho+3.4);c.quadraticCurveTo(-7.4,(sho+hip)/2,-6,hip-3.4);rl_S(c,P.jerkL,1.3);
    c.beginPath();c.moveTo(6.8,sho+2.6);c.quadraticCurveTo(8.4,(sho+hip)/2,7,hip-2.6);rl_S(c,P.jerkD,1);
    c.beginPath();for(let i=0;i<4;i++){const y=sho+5+i*3.6,x=7.6+Math.sin((i+1)/5*Math.PI)*.8;rl_ml(c,x-1.4,y,x+1,y+1.8);rl_ml(c,x+1,y,x-1.4,y+1.8)}rl_S(c,P.lace,.6);
    rl_lines(c,[-3.4,sho+4,-3.8,hip-3,2,sho+3.6,2.6,hip-3],P.jerkD,.7);
    if(D){c.beginPath();c.moveTo(-1,sho+6);c.lineTo(1.4,sho+9);c.lineTo(0,sho+12);rl_S(c,'rgba(0,0,0,.5)',.8)}
    c.beginPath();rl_ml(c,5.6,sho+2,-7.2,hip-1.8);rl_S(c,OUT,4.2);rl_S(c,P.belt,2.6);rl_ells(c,[[2.6,sho+6.4,.55],[-.6,sho+10.6,.55],[-3.8,sho+14.8,.55]],P.stud);
    rr(c,-8,hip-3.2,16.4,3.2,1.2);fs(c,P.belt,OUT,1.1);rr(c,-1.2,hip-3.8,3.8,4.2,.8);fs(c,P.brass,OUT,.9);c.beginPath();rl_ml(c,.7,hip-2.6,.7,hip-.6);rl_S(c,P.brassD,.6);
    c.beginPath();c.moveTo(-8.6,hip-1);c.lineTo(-4.6,hip-1);c.lineTo(-4.8,hip+4.2);c.quadraticCurveTo(-6.6,hip+5.4,-8.4,hip+4.2);c.closePath();fs(c,P.jerkD,OUT,1);
    c.beginPath();c.moveTo(-8.8,hip-1.2);c.lineTo(-4.4,hip-1.2);c.lineTo(-5.2,hip+1.8);c.quadraticCurveTo(-6.6,hip+2.6,-8,hip+1.8);c.closePath();fs(c,P.jerk,OUT,.9);ell(c,-6.6,hip+1.6,.6,.6);rl_F(c,P.brass);
    {const kx=5.4,ky=hip-2.2,ga=1.1,kc=Math.cos(ga),ks=Math.sin(ga);c.beginPath();rl_ml(c,kx,ky,kx+kc*10,ky+ks*10);rl_S(c,OUT,3.8);rl_S(c,D?'#1a1416':'#3a2416',2.4);c.beginPath();rl_ml(c,kx+kc*8.6,ky+ks*8.6,kx+kc*10.2,ky+ks*10.2);rl_S(c,P.brass,2);
      c.beginPath();rl_ml(c,kx-kc*.6,ky-ks*.6,kx-kc*5.2,ky-ks*5.2);rl_S(c,OUT,3.6);rl_S(c,P.knife,2.2);c.beginPath();for(const u of[1.6,2.8,4])rl_ml(c,kx-kc*u-ks*1,ky-ks*u+kc*1,kx-kc*u+ks*1,ky-ks*u-kc*1);rl_S(c,P.knifeD,.6);
      c.beginPath();rl_ml(c,kx-ks*1.8,ky+kc*1.8,kx+ks*1.8,ky-kc*1.8);rl_S(c,OUT,2.4);rl_S(c,P.brass,1.2)}
    if(r>=2)cr_quiver(c,P,[-12.6-fl*.4,hip+9.4],[-7.8,hip-3.4],4.2,4,r)}
  /* ---- the bow arm (near): the sleeve, the bracer on the forearm ---- */
  {const ab=sk>0?10.4:9.6,E=rl_ik(SN[0],SN[1],G[0],G[1],ab,ab-.2,-.2,1);c.beginPath();c.moveTo(SN[0],SN[1]);c.lineTo(E[0],E[1]);c.lineTo(G[0],G[1]);rl_S(c,OUT,7.2);rl_S(c,P.sleeve,5);
    c.beginPath();rl_ml(c,lerp(SN[0],E[0],.2),lerp(SN[1],E[1],.2)-1.2,lerp(SN[0],E[0],.85),lerp(SN[1],E[1],.85)-1.2);rl_S(c,P.sleeveL,1);
    c.beginPath();rl_ml(c,lerp(E[0],G[0],.2),lerp(E[1],G[1],.2),lerp(E[0],G[0],.78),lerp(E[1],G[1],.78));rl_S(c,OUT,7.4);rl_S(c,P.bracer,5.4);
    const dx=G[0]-E[0],dy=G[1]-E[1],d=Math.hypot(dx,dy)||1,nx=-dy/d*2.4,ny=dx/d*2.4;c.beginPath();for(const u of[.32,.48,.64]){const x=lerp(E[0],G[0],u),y=lerp(E[1],G[1],u);rl_ml(c,x-nx,y-ny,x+nx*.4+dx/d*1.4,y+ny*.4+dy/d*1.4)}rl_S(c,P.bracerL,.7);
    ell(c,E[0],E[1],2.6,2.5);fs(c,P.sleeve,OUT,1.1)}
  /* ---- the wolf-fur mantle over the shoulders: ragged tufts, a paw hanging at the front, the clasp (rank 2: a silver arrowhead badge) ---- */
  {const y=sho,T=[[10.2,y+7.4],[8.4,y+10],[6,y+8.6],[3.8,y+11],[1.4,y+9.2],[-1,y+11.4],[-3.2,y+9.2],[-5.6,y+11.4],[-7.8,y+9],[-9.8,y+10.8],[-12.2,y+8.2]];
    const sh=Math.sin(t*1.6)*.3,ft=T.map((p,i)=>[p[0]-sway*.12*(i/10),p[1]+(i%2?sh:0)]);
    c.beginPath();c.moveTo(7,y+8.4);c.quadraticCurveTo(9.4,y+12,8.8,y+16+sh);c.lineTo(11,y+16.4+sh);c.quadraticCurveTo(11.4,y+11,9.8,y+7.6);c.closePath();fs(c,P.furD,OUT,1.1);
    c.beginPath();for(const x of[8.8,9.9,11])rl_ml(c,x,y+16.2+sh,x+.3,y+17.8+sh);rl_S(c,P.claw,.8);
    c.beginPath();c.moveTo(8.6,y+1.6);c.quadraticCurveTo(2.2,y-3.6,-6.4,y-1.8);c.quadraticCurveTo(-11.6,y+.4,ft[10][0],ft[10][1]);cr_pl(c,ft.slice().reverse());c.quadraticCurveTo(11,y+4,8.6,y+1.6);c.closePath();fs(c,P.fur,OUT,1.4);
    c.beginPath();c.moveTo(3.6,y+.4);c.quadraticCurveTo(7.6,y+1,10.6,y+4.2);c.lineTo(ft[0][0],ft[0][1]);cr_pl(c,ft.slice(1,5));c.quadraticCurveTo(3.4,y+6,3.6,y+.4);c.closePath();rl_F(c,P.shade);
    c.beginPath();for(let i=1;i<10;i++){const p=ft[i];rl_ml(c,p[0]+.4,p[1]-1.2,p[0]+1.6,p[1]-4.4)}rl_S(c,P.furD,.9);
    c.beginPath();for(const s of[[-9.6,y+2.4,-7.6,y+5.6],[-7,y+.6,-5.2,y+4.4],[-4,y-.4,-2.8,y+3.2],[-11,y+5,-9.6,y+8],[-.8,y-.6,.2,y+2.6]])rl_ml(c,s[0],s[1],s[2],s[3]);rl_S(c,P.furL,1.1);
    c.beginPath();for(const s of[[-8.4,y+1.6,-7.2,y+3.6],[-5.6,y+.2,-4.6,y+2.4],[-2.4,y-.4,-1.8,y+1.6]])rl_ml(c,s[0],s[1],s[2],s[3]);rl_S(c,P.furT,.6);
    if(D&&r<3){c.beginPath();for(let i=0;i<4;i++){const x=-7.4+i*2.4;rl_ml(c,x,y+.2,x+.4,y+2.2)}rl_S(c,BONE2,.9)}
    if(r>=2){c.save();c.translate(8.4,y+4.4);c.rotate(.15);if(D)glow(c,0,0,6,P.rgb,.5);c.beginPath();c.moveTo(0,-3.4);c.lineTo(1.8,.4);c.lineTo(.7,.2);c.lineTo(.6,2.2);c.lineTo(-.6,2.2);c.lineTo(-.7,.2);c.lineTo(-1.8,.4);c.closePath();fs(c,P.silver,OUT,.9);
      c.beginPath();rl_ml(c,0,-2.6,-1,.1);rl_S(c,'#ffffff',.5);c.restore()}
    else{ell(c,8.4,y+4.2,1.4,1.4);fs(c,P.brass,OUT,.9)}}
  /* ---- the string and the arrow(s) on it (the nock at the far cheek, behind the head) ---- */
  const ends=cr_ends(G,al,BL,tx,rc),vib=amp>0?Math.sin(amp*44)*amp*2.6:0,Ns=[N[0]+ca*vib,N[1]+sa*vib];
  cr_string(c,P,ends[0],Ns,ends[1],amp,t);
  const L3=[];if(nock===3)for(const i of[-1,1,0]){const s=i*1.3,g=al+i*.11;L3.push([N[0]-sa*s,N[1]+ca*s,g])}
  if(nock===1)cr_arrow(c,P,N[0],N[1],al,24,0);
  else if(nock===3){for(const l of L3)cr_arrow(c,P,l[0],l[1],l[2],29,glint)}
  else if(nock===2){c.save();c.translate(N[0]+ca*31,N[1]+sa*31);c.rotate(al);cr_pin(c,D);c.restore()}
  /* ---- the head ---- */
  c.save();c.translate(CR_HX,CR_HY+.6);c.rotate(tilt);c.translate(0,-.6);c.scale(1.2,1.2);cr_head(c,P,r,t);c.restore();
  /* ---- the bow, the bow hand over its grip, the arrow's shaft again across the fist ---- */
  cr_bow(c,P,G,al,BL,tx,rc,r);
  {c.beginPath();c.ellipse(G[0]+ca*.2,G[1]+sa*.2,2.5,2.9,al,0,TAU);fs(c,P.skin,OUT,1.1);c.beginPath();c.ellipse(G[0]-ca*1.2,G[1]-sa*1.2,1.4,2.8,al,0,TAU);rl_F(c,P.gloveD);
    c.beginPath();for(const v of[-1.4,0,1.4])rl_ml(c,G[0]+ca*1.4-sa*v,G[1]+sa*1.4+ca*v,G[0]+ca*2.4-sa*v,G[1]+sa*2.4+ca*v);rl_S(c,P.skinD,.55)}
  {const d0=nk-3.2,d1=nk+3.6;if(nock===1){c.beginPath();rl_ml(c,N[0]+ca*d0,N[1]+sa*d0,N[0]+ca*d1,N[1]+sa*d1);rl_S(c,OUT,2.4);rl_S(c,P.shaft,1.15)}
    else if(nock===3){c.beginPath();for(const l of L3){const g0=Math.cos(l[2]),g1=Math.sin(l[2]);rl_ml(c,l[0]+g0*d0,l[1]+g1*d0,l[0]+g0*d1,l[1]+g1*d1)}rl_S(c,OUT,2.4);rl_S(c,P.shaft,1.15)}
    else if(nock===2){c.beginPath();rl_ml(c,N[0]+ca*d0,N[1]+sa*d0,N[0]+ca*d1,N[1]+sa*d1);rl_S(c,OUT,3.6);rl_S(c,D?'#2c2429':'#4e3828',2)}}
  /* ---- the loose: a streak where the arrow went ---- */
  if(streak>0){const R0=[G[0]+sa*1.6,G[1]-ca*1.6];c.beginPath();for(const o2 of[-1.2,0,1.2]){const s0=6+(1-streak)*14,s1=s0+12+streak*10;rl_ml(c,R0[0]+ca*s0-sa*o2,R0[1]+sa*s0+ca*o2,R0[0]+ca*s1-sa*o2,R0[1]+sa*s1+ca*o2)}
    rl_S(c,D?`rgba(150,210,255,${.8*streak})`:`rgba(255,255,255,${.85*streak})`,1.1)}
  c.restore();c.restore()};

/* ---------------- Maeve Cinderhand (witch) ---------------- */
/* ================= Maeve Cinderhand, the Emberwitch (HERO_ART.witch) =================
   Origin = the ground under her (she floats, hem ~5 above), facing right; ~63 to the head, hat ~-79. a = drift (she glides, no steps).
   k = throw: fire gathers .05-.3, thrown at .45 with the hand near (13,-61), where the game's fireball starts. o.sk Firestorm;
   o.q Ember step (gone at .5, re-forms .5-1). mv_phoenix and mv_ring are below. */

const MV_L={D:false,robe:'#b9233a',robeD:'#80142a',robeDD:'#560c1c',robeL:'#e8586c',under:'#5c1430',underD:'#3c0a1e',underL:'#8c2a4c',lining:'#f0a43c',
  gold:'#ebc04e',goldD:'#a87e1e',goldL:'#ffe88e',sash:'#e6782c',sashD:'#ad4c16',sashL:'#ffac5e',
  skin:'#f4caa4',skinD:'#d29870',skinS:'rgba(170,80,50,.22)',blush:'rgba(240,110,90,.32)',lip:'#c25048',iris:'#4f9a3c',hand:'#f4caa4',handC:null,
  hair:'#ee6a26',hairD:'#ae3a10',hairDD:'#7a2406',hairL:'#ffa648',hairLL:'#ffd88a',hairO:OUT,
  hat:'#ad2136',hatD:'#741226',hatL:'#de4c60',rim:'#3e1016',
  wood:'#2e2226',woodL:'#5e484c',brass:'#dba84a',brassD:'#916420',brassL:'#ffe290',iron:'#7a7a88',ironD:'#4a4a56',ironL:'#c4c4d2',
  cry:'#ffb43c',cryD:'#d0661a',cryL:'#fff2b8',slip:'#4c1222',slipD:'#300a16',
  fea:'#2a2430',feaD:'#16121a',feaL:'#6a6280',feaS:'#8a7ab8',
  fRGB:'255,150,50',fO:'#ff7a1e',fE:'#a8300a',fI:'#ffd04a',fC:'#fff8dc',
  shade:'rgba(70,6,30,.26)',shadeS:'rgba(70,6,30,.2)'};
const MV_D={D:true,robe:'#40222a',robeD:'#24121a',robeDD:'#12080c',robeL:'#7a4a4e',under:'#28141a',underD:'#160a0e',underL:'#4a2a30',lining:'#ff6a1e',
  gold:'#7e6448',goldD:'#4a3826',goldL:'#a88c64',sash:'#3e1d16',sashD:'#22100c',sashL:'#62342a',
  skin:'#8c8482',skinD:'#5a5250',skinS:'rgba(0,0,0,.32)',blush:null,lip:'#3c2426',iris:'#ffcf6a',hand:'#3a3032',handC:'#ff8a2e',
  hair:'#ff7a22',hairD:'#c43e0e',hairDD:'#7a1e06',hairL:'#ffbc4e',hairLL:'#fff2a8',hairO:'#5a1404',
  hat:'#231618',hatD:'#10090a',hatL:'#40292c',rim:'#ff6a1a',
  wood:'#181011',woodL:'#3c2b28',brass:'#6c5a3e',brassD:'#3e3224',brassL:'#9a8460',iron:BONE,ironD:BONE2,ironL:'#fff8e8',
  cry:'#2e110e',cryD:'#160604',cryL:'#ff8a3a',slip:'#120a0c',slipD:'#080406',
  fea:'#0e0a10',feaD:'#060408',feaL:'#2c2432',feaS:'#ff7a2a',
  fRGB:'255,140,40',fO:'#ff6a14',fE:'#7a1a04',fI:'#ffc040',fC:'#fff4cc',
  shade:'rgba(0,0,0,.36)',shadeS:'rgba(0,0,0,.3)'};

/* a tongue of flame added to the path: base centre (x,y), pointing along ang, length h, half-width w, its tip bent sideways by bend */
function mv_tg(c,x,y,ang,h,w,bend){const ca=Math.cos(ang),sa=Math.sin(ang),px=-sa,py=ca,tx=x+ca*h+px*bend,ty=y+sa*h+py*bend;
  c.moveTo(x+px*w,y+py*w);c.quadraticCurveTo(x+ca*h*.5+px*(w*1.05+bend*.3),y+sa*h*.5+py*(w*1.05+bend*.3),tx,ty);
  c.quadraticCurveTo(x+ca*h*.45-px*(w*.8-bend*.3),y+sa*h*.45-py*(w*.8-bend*.3),x-px*w,y-py*w);c.quadraticCurveTo(x-ca*w*.7,y-sa*w*.7,x+px*w,y+py*w)}
/* embers: [x,y,r] each, a soft halo and a hot core, two fills */
function mv_sparks(c,L,rgb,core){if(!L.length)return;c.save();c.globalCompositeOperation='lighter';c.beginPath();for(const e of L){c.moveTo(e[0]+e[2]*2.4,e[1]);c.arc(e[0],e[1],e[2]*2.4,0,TAU)}
  c.fillStyle=`rgba(${rgb},.3)`;c.fill();c.beginPath();for(const e of L){c.moveTo(e[0]+e[2],e[1]);c.arc(e[0],e[1],e[2],0,TAU)}c.fillStyle=core;c.fill();c.restore()}
/* a ball of fire (its tongues licking up) added to the path */
function mv_ballP(c,x,y,r,t,s){const N=10,X=[],Y=[];for(let i=0;i<N;i++){const th=-Math.PI/2+i/N*TAU,up=Math.max(0,-Math.sin(th)),rr=r*(.9+.14*Math.sin(t*19+i*2.1+s));
    X.push(x+Math.cos(th)*rr*(1-.28*up));Y.push(y+Math.sin(th)*rr-up*up*r*(.55+.5*Math.sin(t*15+i*1.9+s))*(i%2?1.15:.5))}
  c.moveTo((X[N-1]+X[0])/2,(Y[N-1]+Y[0])/2);for(let i=0;i<N;i++){const j=(i+1)%N;c.quadraticCurveTo(X[i],Y[i],(X[i]+X[j])/2,(Y[i]+Y[j])/2)}c.closePath()}
function mv_ball(c,P,x,y,r,t,s,al){if(r<=.2)return;glow(c,x,y-r*.3,r*4.4,P.fRGB,.6*al);c.beginPath();mv_ballP(c,x,y,r,t,s);fs(c,P.fO,P.fE,.8);
  c.beginPath();mv_ballP(c,x,y+r*.15,r*.64,t*1.13,s+2);rl_F(c,P.fI);ell(c,x,y+r*.18,r*.3,r*.3);rl_F(c,P.fC)}
/* a little flame standing on (x,y): outer and inner tongue, its glow */
function mv_flame(c,P,x,y,h,w,t,s,gl){const f=.85+.15*Math.sin(t*13+s)*Math.sin(t*4.7+s*2),b=Math.sin(t*9+s)*w*.7;if(gl)glow(c,x,y-h*.4,h*1.6,P.fRGB,gl);
  c.beginPath();mv_tg(c,x,y,-Math.PI/2,h*f,w,b);fs(c,P.fO,P.fE,.6);c.beginPath();mv_tg(c,x,y+.1,-Math.PI/2,h*f*.58,w*.55,b*.5);rl_F(c,P.fI)}
/* a chain of links along the points L ([x,y,...]) */
function mv_chain(c,L){c.beginPath();for(let i=0;i+3<L.length;i+=2){const x0=L[i],y0=L[i+1],x1=L[i+2],y1=L[i+3],an=Math.atan2(y1-y0,x1-x0),mx=(x0+x1)/2,my=(y0+y1)/2,o=(i/2)%2;
    c.moveTo(mx+Math.cos(an)*1.3,my+Math.sin(an)*1.3);c.ellipse(mx,my,1.35,o?.45:.85,an,0,TAU)}rl_S(c,OUT,1.7);rl_S(c,'#55586a',.85)}

/* forearm E->W in a wide bell sleeve (col); raised, the sleeve slides to the elbow; rank 2 adds bangles. Returns the sleeve's mouth */
function mv_sleeve(c,P,E,W,col,dk,r){const dx=W[0]-E[0],dy=W[1]-E[1],d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;let px=-uy,py=ux;if(py<0){px=-px;py=-py}
  const up=clamp((-uy-.15)/.5,0,1),sl=lerp(3.6,d*.66,up),m=[W[0]-ux*sl,W[1]-uy*sl],dr=1-up*.75;
  c.beginPath();rl_ml(c,m[0],m[1],W[0],W[1]);rl_S(c,OUT,4.4);rl_S(c,P.hand,2.5);
  if(P.D){c.beginPath();rl_ml(c,lerp(m[0],W[0],.25)+px*.4,lerp(m[1],W[1],.25)+py*.4,lerp(m[0],W[0],.6)-px*.3,lerp(m[1],W[1],.6)-py*.3);rl_ml(c,lerp(m[0],W[0],.6)-px*.3,lerp(m[1],W[1],.6)-py*.3,lerp(m[0],W[0],.85)+px*.5,lerp(m[1],W[1],.85)+py*.5);rl_S(c,P.handC,.6)}
  if(r>=2){const B=[];for(const u of[1.4,2.7])if(u<sl-.6){const x=W[0]-ux*u,y=W[1]-uy*u;B.push(x+px*1.7,y+py*1.7,x-px*1.7,y-py*1.7)}if(B.length){rl_lines(c,B,OUT,2.3);rl_lines(c,B,P.gold,1.2)}}
  const b=[m[0]-px*3,m[1]-py*3],q=[m[0]+px*(3.4+2.6*dr)+ux*1.4*dr,m[1]+py*(3.4+2.6*dr)+uy*1.4*dr+2.2*dr],a0=[E[0]-px*2.3,E[1]-py*2.3],e0=[E[0]+px*2.5,E[1]+py*2.5],mo=[m[0]+ux*1.6,m[1]+uy*1.6];
  c.beginPath();c.moveTo(a0[0],a0[1]);c.lineTo(b[0],b[1]);c.quadraticCurveTo(mo[0],mo[1],q[0],q[1]);c.quadraticCurveTo((e0[0]+q[0])/2+px*1.6,(e0[1]+q[1])/2+py*1.6,e0[0],e0[1]);c.closePath();fs(c,col,OUT,1.2);
  c.beginPath();c.moveTo(b[0],b[1]);c.quadraticCurveTo(mo[0],mo[1],q[0],q[1]);c.quadraticCurveTo(m[0]-ux*.9+px*1.2,m[1]-uy*.9+py*1.2,b[0],b[1]);c.closePath();rl_F(c,P.lining);
  c.beginPath();c.moveTo(b[0],b[1]);c.quadraticCurveTo(mo[0],mo[1],q[0],q[1]);rl_S(c,OUT,2.8);rl_S(c,P.gold,1.4);
  c.beginPath();c.moveTo(lerp(E[0],b[0],.25)+px*.8,lerp(E[1],b[1],.25)+py*.8);c.quadraticCurveTo(lerp(E[0],q[0],.55),lerp(E[1],q[1],.55),lerp(e0[0],q[0],.85)-px*.6,lerp(e0[1],q[1],.85)-py*.6);rl_S(c,dk,.85);
  return m}
/* the hand at W, the fingers along ang; open 0 (loose, cupped) .. 1 (flung wide) */
function mv_hand(c,P,W,ang,open){const ca=Math.cos(ang),sa=Math.sin(ang),px=-sa,py=ca,L=[];
  for(const f of[-.55,-.18,.18,.52]){const g=ang+f*(.35+open*.6),l=2.8+open*1.4-(Math.abs(f)>.5?.6:0);L.push(W[0]+ca*1.1,W[1]+sa*1.1,W[0]+ca*1.1+Math.cos(g)*l,W[1]+sa*1.1+Math.sin(g)*l)}
  L.push(W[0]-px*1.1,W[1]-py*1.1,W[0]-px*2.6+ca*1.4,W[1]-py*2.6+sa*1.4);rl_lines(c,L,OUT,2.1);rl_lines(c,L,P.hand,1);
  ell(c,W[0]+ca*.4,W[1]+sa*.4,2.1,1.9);fs(c,P.hand,OUT,1);
  if(P.D){c.beginPath();rl_ml(c,W[0]-1.2,W[1]-.6,W[0]+.2,W[1]+.2);rl_ml(c,W[0]+.2,W[1]+.2,W[0]+.6,W[1]+1.2);rl_S(c,P.handC,.55)}}
/* the far hand closed round the staff */
function mv_fist(c,P,H,ang){ell(c,H[0],H[1],2.5,2.3);fs(c,P.hand,OUT,1.1);const ca=Math.cos(ang),sa=Math.sin(ang);
  rl_lines(c,[H[0]+ca*.9+1.4,H[1]+sa*.9,H[0]+ca*.9-.6,H[1]+sa*.9+.5,H[0]-ca*.7+1.4,H[1]-sa*.7,H[0]-ca*.7-.6,H[1]-sa*.7+.5],P.D?P.handC:P.skinD,.6)}

/* the staff (dead: a charred branch): H the hand on it, ang the direction up the staff, lit 0..1 the crystal flaring */
function mv_staff(c,P,D,r,t,H,ang,lit){const ca=Math.cos(ang),sa=Math.sin(ang),px=-sa,py=ca,Lu=30,Ld=23,Pt=(u,v)=>[H[0]+ca*u+px*v,H[1]+sa*u+py*v];
  const F=Pt(-Ld,0),T=Pt(Lu,0),lo=(px+py>0)?-.8:.8;
  c.beginPath();rl_ml(c,F[0],F[1],T[0],T[1]);rl_S(c,OUT,4.8);rl_S(c,P.wood,2.8);
  {const a0=Pt(-Ld+3,lo),a1=Pt(Lu-3,lo);c.beginPath();rl_ml(c,a0[0],a0[1],a1[0],a1[1]);rl_S(c,P.woodL,.7)}
  {const k1=Pt(-13,.2),k2=Pt(15,-.2);rl_ells(c,[[k1[0],k1[1],.8,.55,ang],[k2[0],k2[1],.7,.5,ang]],D?P.lining:P.woodL)}
  /* the brass wire wound on in three places (the dead: frayed, black) */
  {const L=[];for(const u0 of[-9.6,5,Lu-6.6])for(let i=0;i<3;i++){const u=u0+i*1.35,a=Pt(u-.6,-1.6),b=Pt(u+.6,1.6);L.push(a[0],a[1],b[0],b[1])}rl_lines(c,L,OUT,1.9);rl_lines(c,L,P.brass,1);
    const G=[];for(const u0 of[-9.6,5,Lu-6.6]){const a=Pt(u0,lo*1.6),b=Pt(u0+2.7,lo*1.6);G.push(a[0],a[1],b[0],b[1])}rl_lines(c,G,P.brassL,.5)}
  /* the brass foot with its spike, the collar under the claws */
  {const a=Pt(-Ld,0),b=Pt(-Ld+3.2,0),s=Pt(-Ld-2.6,0);c.beginPath();rl_ml(c,a[0],a[1],b[0],b[1]);rl_S(c,OUT,5.4);rl_S(c,P.brass,3.4);c.beginPath();rl_ml(c,a[0],a[1],s[0],s[1]);rl_S(c,OUT,2.6);rl_S(c,P.brassD,1.2);
    const d=Pt(Lu-1.6,0),e=Pt(Lu+1.4,0);c.beginPath();rl_ml(c,d[0],d[1],e[0],e[1]);rl_S(c,OUT,6.2);rl_S(c,P.brass,4.2);const g=Pt(Lu-.8,lo*1.4),g2=Pt(Lu+.8,lo*1.4);rl_lines(c,[g[0],g[1],g2[0],g2[1]],P.brassL,.8)}
  /* the claws and the crystal (local: up the staff is -y) */
  c.save();c.translate(T[0],T[1]);c.rotate(ang+Math.PI/2);
  const fl=.85+.15*Math.sin(t*4.3)*Math.sin(t*2.7+1),cy=-8.6;
  glow(c,0,cy,(10+r*2.2)*(1+lit*.6),P.fRGB,((r>=2?.4:.3)+lit*.35)*fl);
  /* a claw: a talon from the collar, bowed out round the crystal, its point hooked in over it (the dead: a finger bone with its knuckles) */
  const claw=(sx,col,f)=>{c.beginPath();c.moveTo(sx*.6,-.2);c.quadraticCurveTo(sx*5.4*f,-3,sx*4.3*f,-8.4);c.quadraticCurveTo(sx*3.8*f,-10.6,sx*1.9*f,-11.8);c.quadraticCurveTo(sx*3*f,-9.6,sx*2.9*f,-7.6);c.quadraticCurveTo(sx*3.2*f,-3.8,-sx*.6,-.9);c.closePath();fs(c,col,OUT,.85);
    if(D)rl_lines(c,[sx*3.3*f,-3.4,sx*4.6*f,-3.9,sx*3.4*f,-7.6,sx*4.6*f,-7.4],OUT,.5)};
  claw(-1,P.ironD,.66);claw(1,P.ironD,.66);
  /* the crystal: faceted amber, lit from the upper left, the light inside it (the dead: a black coal cracked with fire) */
  poly(c,[0,-15,2.6,-11.4,2.7,-5.6,0,-2.8,-2.7,-5.6,-2.6,-11.4]);fs(c,P.cry,OUT,1.1);
  poly(c,[0,-15,2.6,-11.4,2.7,-5.6,0,-2.8,.7,-8.6]);rl_F(c,D?'rgba(0,0,0,.4)':'rgba(190,70,0,.38)');
  if(D){const f2=.75+.25*Math.sin(t*6.1);c.save();c.globalCompositeOperation='lighter';c.beginPath();c.moveTo(-1.4,-12.4);c.lineTo(-.4,-9.6);c.lineTo(-1.6,-7.2);c.lineTo(.2,-4.4);c.moveTo(-.4,-9.6);c.lineTo(1.4,-8.6);c.lineTo(1.9,-6.2);c.moveTo(.5,-13.6);c.lineTo(1,-11.4);
      rl_S(c,`rgba(255,140,40,${.9*f2})`,.8);ell(c,0,-8.6,1.2*f2,2*f2);c.fillStyle='rgba(255,200,110,.75)';c.fill();c.restore()}
  else{poly(c,[0,-15,-2.6,-11.4,-1.2,-9.8]);rl_F(c,P.cryL);ell(c,0,-8.6,1.1,2.3);c.fillStyle=r>=2?'rgba(255,255,240,.95)':'rgba(255,248,214,.6)';c.fill();
    const sp=(x,y,s)=>{c.moveTo(x,y-s);c.lineTo(x+s*.25,y-s*.25);c.lineTo(x+s,y);c.lineTo(x+s*.25,y+s*.25);c.lineTo(x,y+s);c.lineTo(x-s*.25,y+s*.25);c.lineTo(x-s,y);c.lineTo(x-s*.25,y-s*.25);c.closePath()};
    c.beginPath();sp(-1.3,-11.4,1.4);if(r>=2)sp(2.6,-13.2,1.6+.5*Math.sin(t*5));c.fillStyle='#ffffff';c.fill()}
  claw(-1,P.iron,1);claw(1,P.iron,1);
  if(!D)rl_lines(c,[-4.1,-4,-4.6,-7.4,3.2,-3.2,3.8,-5.4],P.ironL,.55);
  /* rank 3: a living flame on the crystal's point */
  if(r>=3){const f=.85+.15*Math.sin(t*12),b=Math.sin(t*8.3)*1.4;glow(c,0,-19.6,11,P.fRGB,.5);c.beginPath();mv_tg(c,0,-14,-Math.PI/2,(10+Math.sin(t*14)*1.6)*f,2.6,b);fs(c,P.fO,P.fE,.7);
    c.beginPath();mv_tg(c,0,-14.2,-Math.PI/2,6*f,1.5,b*.6);rl_F(c,P.fI);ell(c,0,-15.2,.8,1.2);rl_F(c,P.fC)}
  c.restore()}

/* the long hair behind her (origin the head's centre, scaled with the head): b blowing back, L lifting; dead: real fire */
function mv_hairBack(c,P,D,t,b,L){const fl=D?Math.sin(t*9)*1.1:0,f2=D?Math.sin(t*11+1)*1:0;
  if(D)glow(c,-9,6,20,'255,120,30',.32+.08*Math.sin(t*5));
  c.beginPath();c.moveTo(-.6,-6.8);c.bezierCurveTo(-8.6,-7.6,-10.6-b*.3,-1,-10.2-b*.5,3.6);
  c.bezierCurveTo(-9.8-b*.7,7.4,-11.8-b,10.4,-14.8-b*1.3+fl,13-L);c.quadraticCurveTo(-11.8-b*1.05,13-L*.7,-11-b,14.6-L*.6);
  c.quadraticCurveTo(-10.8-b*.95,17.8-L*.5,-13.4-b*1.1+f2,20.2-L*.6);c.quadraticCurveTo(-9-b*.7,19.4-L*.4,-7.6-b*.5,16.8-L*.3);
  c.quadraticCurveTo(-6.6-b*.4,19.2-L*.3,-8-b*.5+fl*.6,21.8-L*.3);c.quadraticCurveTo(-4.4-b*.3,18.8,-4.4,13.2);c.quadraticCurveTo(-4.4,8,-3.4,5.6);c.lineTo(.4,2);c.closePath();
  fs(c,P.hair,P.hairO,1.2);
  /* the shade under the mass, the strands, the light on the crown of it */
  c.beginPath();c.moveTo(-4.4,13.2);c.quadraticCurveTo(-4.4,8,-3.4,5.6);c.quadraticCurveTo(-7.4,9,-8.4-b*.6,15.6-L*.3);c.quadraticCurveTo(-6.6-b*.4,19.2-L*.3,-8-b*.5+fl*.6,21.8-L*.3);c.quadraticCurveTo(-4.4-b*.3,18.8,-4.4,13.2);c.closePath();
  rl_F(c,D?'rgba(255,220,120,.35)':'rgba(120,30,0,.25)');
  c.beginPath();c.moveTo(-6.2,-3.4);c.quadraticCurveTo(-9,4.6,-12.2-b*1.1,12-L*.9);c.moveTo(-4.6,-.4);c.quadraticCurveTo(-7.6,8.4,-10.4-b,17.6-L*.55);c.moveTo(-3.2,3.4);c.quadraticCurveTo(-5.2,12,-6.8-b*.5,19.4-L*.3);rl_S(c,P.hairD,.75);
  c.beginPath();c.moveTo(-7.8,-4.6);c.quadraticCurveTo(-9.6,.4,-9.4-b*.5,4.6);rl_S(c,P.hairL,1.2);c.beginPath();c.moveTo(-6.8,1.6);c.quadraticCurveTo(-8.6,7,-11-b,10.6-L*.8);rl_S(c,P.hairLL,.6)}

/* the face, three-quarter on (local: the head's centre), the fringe and the side lock; mo = the mouth open */
function mv_face(c,P,D,r,t,mo,b){
  c.beginPath();c.moveTo(-2,6.4);c.quadraticCurveTo(-5.4,3.6,-5.3,-1.2);c.quadraticCurveTo(-5,-6.8,1,-6.9);c.quadraticCurveTo(5.4,-6.8,6.2,-2.8);
  c.quadraticCurveTo(6.3,-1.4,7.5,.5);c.quadraticCurveTo(7.4,1.1,6.5,1.3);c.quadraticCurveTo(6.9,2.1,6.4,2.6);c.quadraticCurveTo(6.8,3.2,6.3,3.8);c.quadraticCurveTo(5.9,5.5,4.2,5.9);c.quadraticCurveTo(2,6.2,.8,4.6);c.lineTo(.8,7.4);c.closePath();fs(c,P.skin,OUT,1.15);
  c.beginPath();c.moveTo(.8,4.6);c.quadraticCurveTo(2,6.2,4.2,5.9);c.quadraticCurveTo(5.2,5.2,5.5,4.2);c.quadraticCurveTo(3,4.8,1.6,2.8);c.closePath();rl_F(c,P.skinS);
  if(D){/* cracks in the ash with the fire under them */const f=.7+.3*Math.sin(t*4.4);c.save();c.globalCompositeOperation='lighter';c.beginPath();c.moveTo(2.2,.6);c.lineTo(3.4,2);c.lineTo(3,3.6);c.moveTo(3.4,2);c.lineTo(4.6,2.6);c.moveTo(1.2,-4.6);c.lineTo(2,-3.4);rl_S(c,`rgba(255,130,40,${.85*f})`,.55);c.restore();
    rl_lines(c,[3.4,.2,4.4,.9,2.6,-.2,3,1.1],'rgba(0,0,0,.35)',.6)}
  else{ell(c,3.5,1.9,1.5,.9);rl_F(c,P.blush);rl_ells(c,[[4.6,.4,.2],[5.3,.8,.2],[4.1,1,.18],[5.6,.1,.16]],P.skinD)}
  /* the eye: almond, green (a coal in the dark), a lash flick; the brow */
  if(D){const f=.8+.2*Math.sin(t*7);glow(c,4.6,-1.3,3.6,'255,150,40',.75*f);c.beginPath();c.moveTo(3,-1.1);c.quadraticCurveTo(4.3,-2.7,5.7,-1.5);c.quadraticCurveTo(4.5,-.1,3,-1.1);c.closePath();rl_F(c,'#fff2b0');ell(c,4.6,-1.35,.55,.7);rl_F(c,'#ff9a2a')}
  else{c.beginPath();c.moveTo(3,-1.1);c.quadraticCurveTo(4.3,-2.7,5.7,-1.5);c.quadraticCurveTo(4.5,-.1,3,-1.1);c.closePath();rl_F(c,'#fffaf0');ell(c,4.6,-1.35,.75,.95);rl_F(c,P.iris);ell(c,4.7,-1.35,.38,.5);rl_F(c,'#1a1010');ell(c,4.95,-1.75,.24,.24);rl_F(c,'#ffffff')}
  c.beginPath();c.moveTo(2.4,-1.8);c.quadraticCurveTo(4.2,-3,5.8,-1.6);c.moveTo(2.9,-1.5);c.lineTo(2,-2.4);c.moveTo(3.4,-2.1);c.lineTo(2.9,-2.9);rl_S(c,OUT,.85);
  /* the little smile (the corner turned up), the lower lip; the mouth opens when she throws or casts */
  if(mo>.05){ell(c,6,3.3,.45+.35*mo,.3+.8*mo);rl_F(c,'#4a1418')}
  else{ell(c,5.95,3.55,.42,.26);rl_F(c,P.lip)}
  c.beginPath();c.moveTo(6.15,3.2);c.quadraticCurveTo(5.6,3.4,5.1,2.95);c.lineTo(4.95,2.65);rl_S(c,D?'#1a0c0e':'#8a3a32',.6);
  /* the hair over the back of her head, falling as a lock before her shoulder and curling; the fringe swept under the brim */
  const sl=Math.sin(t*2.2)*.4-b*.12,fl=D?Math.sin(t*10)*.6:0;
  c.beginPath();c.moveTo(1.6,-6.7);c.quadraticCurveTo(-5.4,-7.2,-5.7,-1.4);c.quadraticCurveTo(-5.6,3.6,-4.2,6);c.quadraticCurveTo(-3.2,8.8+sl,-1.2+sl+fl,11.2);c.quadraticCurveTo(-.8,8.8,-1.7,7.6);
  c.quadraticCurveTo(-2.7,3.4,-1.3,-1.4);c.quadraticCurveTo(-.4,-4.4,1.6,-5.4);c.closePath();fs(c,P.hair,P.hairO,1);
  c.beginPath();c.moveTo(-1,-5.6);c.quadraticCurveTo(-4.4,-3.4,-4,2.4);c.quadraticCurveTo(-3.4,6.4,-2.4,9.2);c.moveTo(-3.4,-5.6);c.quadraticCurveTo(-5,-2,-4.8,2.6);rl_S(c,P.hairD,.6);
  c.beginPath();c.moveTo(-.6,-4.4);c.quadraticCurveTo(-2.4,-.6,-2.2,4.6);rl_S(c,P.hairL,.75);
  c.beginPath();c.moveTo(-1.2,-5.9);c.quadraticCurveTo(3,-7,6.9,-4.7);c.quadraticCurveTo(6.5,-4.1,5.7,-3.8+fl*.3);c.quadraticCurveTo(5,-4.5,4,-4.7);c.quadraticCurveTo(3.4,-4.1,2.5,-3.8);c.quadraticCurveTo(1.8,-4.6,.4,-4.8);c.quadraticCurveTo(-.6,-4.9,-1.2,-5.9);c.closePath();fs(c,P.hair,P.hairO,.9);
  rl_lines(c,[1.2,-5.6,3,-5.2,3.6,-6,5.6,-5],P.hairL,.55);
  c.beginPath();c.moveTo(2.8,-3.4);c.quadraticCurveTo(4.5,-4.2,6.1,-3.2);rl_S(c,D?'#1a1012':P.hairD,.8)}

/* the hat (origin the head's centre); rank 3 adds floating flames, the dead's is charred and burning */
function mv_hat(c,P,D,r,t,sw){const tw=Math.sin(t*1.7)*.7+sw*.6;c.save();c.translate(0,-.7);
  const crown=front=>{const F=[];for(let i=0;i<6;i++){const th=t*.9+i*TAU/6,s=Math.sin(th);if((s>0)!==front)continue;const sc=.85+s*.15;
      F.push([Math.cos(th)*11+.4,-9.4+s*2.8+Math.sin(t*3+i*1.3)*.6,(4.4+.8*Math.sin(t*11+i*2))*sc,1.5*sc,Math.sin(t*9+i*1.7)*1.1])}
    if(!front)glow(c,.4,-11,17,P.fRGB,.38);if(!F.length)return;
    c.beginPath();for(const f of F)mv_tg(c,f[0],f[1],-Math.PI/2,f[2],f[3],f[4]);fs(c,P.fO,P.fE,.6);c.beginPath();for(const f of F)mv_tg(c,f[0],f[1]+.1,-Math.PI/2,f[2]*.58,f[3]*.55,f[4]*.5);rl_F(c,P.fI)};
  /* the brim */
  c.save();c.translate(.3,-5.3);c.rotate(-.09);
  ell(c,0,0,11.4,3.3);fs(c,P.rim,OUT,1.4);ell(c,-.35,-.25,10.1,2.6);rl_F(c,P.hat);
  c.beginPath();c.ellipse(-.35,-.25,10.1,2.6,0,-.25,1.7);c.lineTo(0,0);c.closePath();rl_F(c,P.shadeS);
  c.beginPath();c.ellipse(-.35,-.25,9.6,2.2,0,Math.PI*1.05,Math.PI*1.6);rl_S(c,P.hatL,.8);
  /* burnt bites out of the edge, embers in it */
  c.beginPath();for(const q of[[-10.6,1.1],[6.8,2.6],[10.6,.9],[-5,3]]){c.moveTo(q[0]-1,q[1]-.2);c.lineTo(q[0],q[1]+.9);c.lineTo(q[0]+1,q[1]-.1)}rl_S(c,OUT,.9);
  {const f=.6+.4*Math.sin(t*5.3);if(D){glow(c,-2,-1,10,'255,110,30',.3*f);c.save();c.globalCompositeOperation='lighter';c.beginPath();c.ellipse(0,0,11,3.1,0,0,TAU);rl_S(c,`rgba(255,170,70,${.7*f})`,.7);c.restore()}
    else{glow(c,-8.6,2,3.6,'255,140,40',.7*f);rl_ells(c,[[-8.6,2,.45],[4.2,3,.35],[9.4,1.6,.3]],`rgba(255,${150+60*f|0},60,1)`)}}
  c.restore();
  if(r>=3)crown(false);
  /* the crown of the hat */
  c.beginPath();c.moveTo(-5.8,-6.6);c.quadraticCurveTo(-5.4,-11.4,-4.6,-14.2);c.quadraticCurveTo(-5.6,-16.4,-7.6+tw*.5,-18.2);c.quadraticCurveTo(-10+tw,-19.6,-13.4+tw*1.5,-18.8+tw*.3);
  c.quadraticCurveTo(-12.6+tw*1.3,-17.4,-11.4+tw*1.1,-17);c.quadraticCurveTo(-6.6+tw*.6,-21.6,-1.8,-19);c.quadraticCurveTo(.9,-17,1.5,-14.2);c.quadraticCurveTo(3.4,-10.4,6.3,-7);c.quadraticCurveTo(.2,-5.2,-5.8,-6.6);c.closePath();fs(c,P.hat,OUT,1.4);
  c.beginPath();c.moveTo(6.3,-7);c.quadraticCurveTo(3.4,-10.4,1.5,-14.2);c.quadraticCurveTo(.9,-17,-1.8,-19);c.quadraticCurveTo(-.8,-16,-.6,-14);c.quadraticCurveTo(1,-10,2.6,-6.2);c.closePath();rl_F(c,P.shade);
  c.beginPath();c.moveTo(-5,-8.4);c.quadraticCurveTo(-4.8,-11.6,-4.4,-13.6);rl_S(c,P.hatL,1.1);
  c.beginPath();c.moveTo(-4.6,-14.2);c.quadraticCurveTo(-1.8,-14.8,1.5,-14.2);c.moveTo(-7.4,-18.1);c.quadraticCurveTo(-4.8,-19.4,-1.8,-19);rl_S(c,P.hatD,.85);
  if(D){/* scorch marks up the crown */rl_lines(c,[-3.6,-9.4,-2.6,-12.6,-2.6,-12.6,-3.4,-15,.2,-9.6,.8,-12],'rgba(0,0,0,.45)',.8)}
  else{c.beginPath();mv_tg(c,1.6,-8.8,-Math.PI/2-.15,4.2,1.1,.6);mv_tg(c,-1.4,-8.6,-Math.PI/2-.2,3,.8,-.4);rl_F(c,P.gold)}
  /* the band and the clasp */
  c.beginPath();c.moveTo(-5.8,-6.6);c.quadraticCurveTo(.2,-5.2,6.3,-7);c.lineTo(5.7,-9.2);c.quadraticCurveTo(.2,-7.7,-5.5,-8.9);c.closePath();
  if(D){const f=.7+.3*Math.sin(t*6.3);fs(c,'#2a0c06',OUT,1);glow(c,1,-7.8,9,'255,120,30',.4*f);c.save();c.globalCompositeOperation='lighter';c.beginPath();c.moveTo(-5.4,-7.7);c.quadraticCurveTo(.2,-6.3,5.9,-8);rl_S(c,`rgba(255,150,50,${.9*f})`,1.1);c.restore()}
  else{fs(c,P.gold,OUT,1);c.beginPath();c.moveTo(-5.4,-8.5);c.quadraticCurveTo(.2,-7.3,5.6,-8.8);rl_S(c,P.goldL,.6);c.beginPath();c.moveTo(-5.5,-7);c.quadraticCurveTo(.2,-5.7,6,-7.3);rl_S(c,P.goldD,.5)}
  c.beginPath();mv_tg(c,3.2,-6.6,-Math.PI/2+.1,4.6,1.6,.4);fs(c,P.gold,OUT,.8);ell(c,3.1,-7.6,1,1);fs(c,D?P.lining:P.cry,OUT,.7);if(!D)rl_ells(c,[[2.8,-7.9,.3]],'#ffffff');
  if(r>=3)crown(true);c.restore()}

/* rank 3: the train, gold and crimson, from the back of her waist to the ground and trailing behind (g = the ground in her own frame) */
function mv_train(c,P,D,sw,t,g){const w=Math.sin(t*1.4)*.8,tx=-36-sw*3.6+w,ty=g-.6;
  const edge=()=>{c.moveTo(-5.6,-31);c.bezierCurveTo(-12,-28,-15,-12,-22-sw*2,-3+g*.4);c.quadraticCurveTo(-29-sw*2.8,g-.4,tx,ty)};
  c.beginPath();edge();c.quadraticCurveTo(-29-sw*2.4,g+1.4,-20-sw*1.6,g+.6);c.quadraticCurveTo(-15-sw*1.2,g-.6,-11.4-sw,-2);c.lineTo(-7,-24);c.closePath();fs(c,P.robe,OUT,1.4);
  c.beginPath();c.moveTo(tx,ty);c.quadraticCurveTo(-29-sw*2.4,g+1.4,-20-sw*1.6,g+.6);c.quadraticCurveTo(-26-sw*2.2,g-1.2,tx+3,ty-1.2);c.closePath();rl_F(c,P.gold);
  c.beginPath();edge();rl_S(c,OUT,3.6);rl_S(c,P.gold,2);
  rl_lines(c,[-9,-26,-17-sw*1.4,-2,-12,-20,-24-sw*2,g-1.4],P.robeD,1);
  if(!D){c.beginPath();for(let i=0;i<4;i++){const u=.2+i*.2,x=lerp(-13.6,-31-sw*3.2,u),y=lerp(-.6,g+.4,u);mv_tg(c,x,y,-Math.PI/2-.35,3.4-u,.95,.6)}fs(c,P.gold,P.goldD,.4)}
  else{const f=.7+.3*Math.sin(t*5);c.save();c.globalCompositeOperation='lighter';c.beginPath();c.moveTo(tx,ty);c.quadraticCurveTo(-29-sw*2.4,g+1.4,-20-sw*1.6,g+.6);rl_S(c,`rgba(255,120,40,${.8*f})`,1);c.restore()}}

/* Firestorm: fire ring at her feet, light column, two fire ribbons winding up; pass 0 behind, 1 before */
function mv_column(c,P,e,t,pass){if(e<=.01)return;
  if(pass===0){glow(c,0,-8,32*e,P.fRGB,.45*e);glow(c,0,-48,40*e,P.fRGB,.32*e);glow(c,0,-90,28*e,P.fRGB,.24*e);
    c.save();c.globalCompositeOperation='lighter';c.beginPath();c.ellipse(0,0,24*e,7.6*e,0,0,TAU);c.strokeStyle=`rgba(255,150,50,${.55*e})`;c.lineWidth=3.6;c.stroke();c.strokeStyle=`rgba(255,240,190,${.7*e})`;c.lineWidth=1.1;c.stroke();
    c.beginPath();for(let i=0;i<6;i++){const x=(i-2.5)*5.6*e,h=(58+30*Math.sin(t*3.3+i*1.9))*e;c.moveTo(x,-2);c.lineTo(x*.7,-h)}c.strokeStyle=`rgba(255,160,60,${.2*e})`;c.lineWidth=5;c.stroke();c.strokeStyle=`rgba(255,235,170,${.3*e})`;c.lineWidth=1.2;c.stroke();c.restore()}
  c.save();c.globalCompositeOperation='lighter';c.beginPath();
  for(let j=0;j<2;j++){let on=false;for(let i=0;i<=24;i++){const s=i/24,th=t*3.4+j*Math.PI+s*7,R=(20-s*7)*(.55+.45*e),x=Math.cos(th)*R,y=-2-s*94*e+Math.sin(th)*4.2,fr=Math.sin(th)>0;
      if(fr===(pass===1)){if(on)c.lineTo(x,y);else{c.moveTo(x,y);on=true}}else on=false}}
  c.strokeStyle=`rgba(255,90,20,${.36*e})`;c.lineWidth=5.4;c.stroke();c.strokeStyle=`rgba(255,160,50,${.5*e})`;c.lineWidth=2.2;c.stroke();c.strokeStyle=`rgba(255,240,190,${.38*e})`;c.lineWidth=.7;c.stroke();
  c.beginPath();for(let i=0;i<12;i++){const th=i/12*TAU+.2,s=Math.sin(th);if((s>0)!==(pass===1))continue;mv_tg(c,Math.cos(th)*24*e,s*7.6*e,-Math.PI/2+Math.sin(t*7+i)*.2,(7+4*Math.sin(t*13+i*2.3))*e,2,Math.sin(t*9+i))}
  c.fillStyle=`rgba(255,130,40,${.8*e})`;c.fill();c.restore();
  if(pass===1){const L=[];for(let i=0;i<12;i++){const u=(t*.7+i/12)%1,th=t*2+i*2.4;L.push([Math.cos(th)*(14+u*6),-u*98*e+Math.sin(th)*3,1.1*(1-u)+.3])}mv_sparks(c,L,P.fRGB,P.fI)}}

/* Ember step whirl: going in (q<.5), coming out (q>.5); v 0..1 how far gone she is; pass 0 behind, 1 before */
function mv_whirl(c,P,q,v,t,pass){const e=rl_e(v),out=q<.5,spin=q*30+t*4,cy=-27,g=Math.min(1,v*3);
  if(pass===0)glow(c,0,cy,16+18*e,P.fRGB,.25+.3*e);
  for(const [k,col,st] of [[1,P.fO,P.fE],[.55,P.fI,null]]){c.beginPath();
    for(let i=0;i<11;i++){const th=spin+i*2.39,s=Math.sin(th);if((s>0)!==(pass===1))continue;const hy=-4-(i/10)*54,y0=cy+(hy-cy)*(1-.78*e),R=(9+5*Math.sin(i*1.7))*(1-.6*e)+3,
      x=Math.cos(th)*R,y=y0+s*R*.3,h=((7+3*Math.sin(t*13+i))*(1-.3*e)+4*e)*k*g;mv_tg(c,x,y+h*.3,-Math.PI/2-Math.cos(th)*.45,h,(1.9+e*.6)*k*g,Math.sin(t*9+i)*.8*k)}
    c.fillStyle=col;c.fill();if(st){c.strokeStyle=st;c.lineWidth=.6;c.stroke()}}
  if(pass===1&&e>.55){const f=(e-.55)/.45;c.save();c.globalCompositeOperation='lighter';glow(c,0,cy,24*f,'255,225,160',.7*f);ell(c,0,cy,3.4*f,4.2*f);c.fillStyle=`rgba(255,250,225,${.9*f})`;c.fill();
    c.beginPath();c.ellipse(0,0,10+22*f,(10+22*f)*.36,0,0,TAU);c.strokeStyle=`rgba(255,150,50,${.6*f})`;c.lineWidth=2;c.stroke();c.restore()}
  if(pass===1){const L=[];for(let i=0;i<16;i++){const th=spin*.6+i*2.1,R=3+e*34*(.45+my_h(i)*.7);L.push([Math.cos(th)*R,cy+Math.sin(th)*R*.45-(out?e*18*my_h(i+3):-e*5*my_h(i+5)),(.45+.75*my_h(i+9))*(.4+.6*g)])}mv_sparks(c,L,P.fRGB,P.fI)}}

/* ================= Maeve ================= */
HERO_ART.witch=function(c,a,k,t,o){o=o||{};a=a||0;k=clamp(k||0,0,1);t=t||0;
  const r=o.rank||1,D=!!DEAD,P=D?MV_D:MV_L,walk=a!==0;
  const es=rl_e(clamp((o.sk||0)*1.6,0,1)),q=clamp(o.q||0,0,1),qv=q>0&&q<1?(q<.5?q/.5:(1-q)/.5):0,qe=rl_e(qv);
  /* the throw: [k, the near (free) hand x,y, lean, the staff's angle, the far hand x,y] */
  const K=my_key(k,[[0,1.8,-28.6,0,-1.52,14,-31.6],[.28,-13.4,-47.6,-.1,-1.6,14.4,-32],[.45,8.8,-58.2,.12,-1.3,13.4,-33.4],[.62,12.8,-40.4,.1,-1.32,13.6,-32.8],[.82,7,-33.4,.04,-1.44,13.8,-32],[1,1.8,-28.6,0,-1.52,14,-31.6]]);
  let NH=[K[0],K[1]],lean=K[2],ang=K[3],FH=[K[4],K[5]];
  if(walk){const w=k>0?.4:1;NH=[lerp(NH[0],-1.4+Math.sin(a*.3)*.6,w),lerp(NH[1],-29.2,w)];lean+=.09}
  if(es>0){NH=[lerp(NH[0],-9.8,es),lerp(NH[1],-58.4,es)];FH=[lerp(FH[0],10.4,es),lerp(FH[1],-57,es)];ang=lerp(ang,-1.5,es);lean=lerp(lean,-.07,es)}
  const fly=(walk?-4.8+Math.sin(a*.18)*1.1:-4.2+Math.sin(t*2.4)*1.3)-es*3.4;
  const sway=(walk?2.8+Math.cos(a*.3)*.9:Math.sin(t*1.3)*.8)+qv*2;
  const thr=clamp(1-Math.abs(k-.45)/.18,0,1),gather=k>.04&&k<.45?rl_e(clamp((k-.04)/.3,0,1)):0,flash=k>.38&&k<.56?1-Math.abs(k-.45)/.11:0,after=k>.45&&k<.88?1-(k-.45)/.43:0;
  const idleF=(k<=.05||k>=.9)&&es<.3?1:0,mo=Math.max(es*(.7+.3*Math.sin(t*5)),thr*.55);
  const blow=(walk?3.6:0)+Math.sin(t*1.6)*.8+thr*1.5-es*2,lift=es*9+Math.sin(t*2.1)*.6;
  const ht=-es*.22+thr*.06+(walk?.04:0)+Math.sin(t*1.1)*.025;
  c.save();c.lineCap='round';c.lineJoin='round';
  /* the light of her fire on the ground under her */
  glow(c,0,-1,20,P.fRGB,D?.22:.1);
  if(es>0)mv_column(c,P,es,t,0);
  if(qv>0)mv_whirl(c,P,q,qv,t,0);
  const sc=1-.94*qe,al=clamp(1.3-qe*1.5,0,1);
  if(al>0){c.save();
    if(qv>0){c.globalAlpha*=al;c.translate(0,-27);c.scale(sc*(1-.45*qe),sc);c.translate(0,27)}
    c.translate(0,fly-22);c.rotate(lean);c.translate(0,22);
    const sho=-41.4,hx=2.2,hy=-50.6,sw=sway,hem=-3.2,BX=-13.4-sw*1.5,FX=12.8-sw*.3,NX=2.2-sw*.5,g=-fly;
    const SN=[-3.6+thr*2.6-es*.6,-40.6-thr*1.2-es*1.6],SF=[3.8+thr*.6,-41-es*1.6];
    const NHc=my_reach(SN[0],SN[1],NH[0],NH[1],20.2),FHc=my_reach(SF[0],SF[1],FH[0],FH[1],19.6),raised=NHc[1]<sho-8&&NHc[0]>-4;
    /* ---- rank 3: the train ---- */
    if(r>=3)mv_train(c,P,D,sw,t,g);
    /* ---- the long hair behind her ---- */
    c.save();c.translate(hx,hy);c.rotate(ht*.5);c.scale(1.2,1.2);mv_hairBack(c,P,D,t,blow,lift);c.restore();
    /* ---- the slippers' pointed toes, hanging under the hem ---- */
    {const tr=walk?.55:.12*Math.sin(t*1.9);for(const [x,col] of [[3.4,P.slipD],[-1.4,P.slip]]){c.save();c.translate(x,-3.4);c.rotate(-.55+tr);
      c.beginPath();c.moveTo(-1.8,-1.4);c.lineTo(1.8,-1.4);c.quadraticCurveTo(2.3,2.2,.5,5.4);c.quadraticCurveTo(-1.5,2.6,-1.8,-1.4);c.closePath();fs(c,col,OUT,1);
      rl_lines(c,[-.4,1,.3,4.6],D?P.lining:P.gold,.6);c.restore()}}
    /* ---- the far arm (behind her) with the staff in its hand ---- */
    {const E=rl_ik(SF[0],SF[1],FHc[0],FHc[1],10.4,9.8,-.2,1);c.beginPath();c.moveTo(SF[0],SF[1]);c.lineTo(E[0],E[1]);rl_S(c,OUT,6.4);rl_S(c,P.robeD,4.2);
      mv_sleeve(c,P,E,FHc,P.robeD,P.robeDD,r);mv_staff(c,P,D,r,t,FHc,ang,Math.max(flash*.35,es*.8));mv_fist(c,P,FHc,ang)}
    /* ---- the underskirt: deep wine, below the robe all round, gold flames embroidered up from its hem ---- */
    {const BXu=BX+1.2,FXu=FX-.4,uh=-1.2,n=6,U=[];for(let i=0;i<=n;i++){const u=i/n;U.push(lerp(BXu,FXu,u),uh+Math.sin(u*Math.PI)*.7+Math.sin(t*2.6+i*1.3)*.4+(D&&i%2?1+my_h(i+6)*1.8:0))}
      c.beginPath();c.moveTo(-5.4,-28.6);c.quadraticCurveTo(-9.8,-14,U[0],U[1]);for(let i=2;i<U.length;i+=2){if(D)c.lineTo(U[i],U[i+1]);else c.quadraticCurveTo((U[i-2]+U[i])/2,Math.max(U[i-1],U[i+1])+1.2,U[i],U[i+1])}
      c.quadraticCurveTo(10.4,-14,5.6,-28.6);c.closePath();fs(c,P.under,OUT,1.3);
      c.beginPath();c.moveTo(5.6,-28.6);c.quadraticCurveTo(10.4,-14,FXu,U[U.length-1]);c.lineTo(6.6,uh+1);c.quadraticCurveTo(6.4,-14,4.4,-27.6);c.closePath();rl_F(c,P.shade);
      c.beginPath();c.moveTo(U[0],U[1]-.6);for(let i=2;i<U.length;i+=2)c.lineTo(U[i],U[i+1]-.6);rl_S(c,D?'rgba(255,120,40,.7)':P.gold,.8);
      if(!D){c.beginPath();for(const x of[NX+1.4,NX+3.8,NX+6.2])mv_tg(c,x,uh-.6,-Math.PI/2+.1,3.4,.9,.7);rl_F(c,P.gold)}}
    /* ---- the outer robe: back panel, far front panel in shade, gold-banded hems ---- */
    {const n=D?11:5,HB=[];for(let i=0;i<=n;i++){const u=i/n;HB.push(lerp(BX,NX,u),hem+Math.sin(u*Math.PI)*.6+Math.sin(t*2.6+i*1.4)*.45*(walk?1.6:1)+(D?(i%2?.6+my_h(i)*2.8:-.4+my_h(i+3)*1.4):0))}
      const hemPath=()=>{c.moveTo(HB[0],HB[1]);for(let i=2;i<HB.length;i+=2){if(D)c.lineTo(HB[i],HB[i+1]);else c.quadraticCurveTo((HB[i-2]+HB[i])/2,Math.max(HB[i-1],HB[i+1])+1.1,HB[i],HB[i+1])}};
      c.beginPath();c.moveTo(-6,-29.4);c.quadraticCurveTo(-10.8,-15,BX,HB[1]);hemPath();c.quadraticCurveTo(NX-.4,-14,3.2,-28.8);c.closePath();fs(c,r>=3?P.robe:P.robe,OUT,1.4);
      /* folds, the light down her back */
      rl_lines(c,[-2.6,-26,-6.4-sw*.6,hem-2,.6,-26,-1.6-sw*.5,hem-1.6],P.robeD,1);c.beginPath();c.moveTo(-5,-25);c.quadraticCurveTo(-8,-14,-10.4-sw,hem-2.4);rl_S(c,P.robeD,1);
      c.beginPath();c.moveTo(-6.6,-25);c.quadraticCurveTo(-10,-14,BX+1.8,hem-3);rl_S(c,P.robeL,1.1);
      /* rank 3: gold brocade panels down the robe */
      if(r>=3){c.beginPath();c.moveTo(-1.6,-27.4);c.quadraticCurveTo(-3,-15,-4.4-sw*.6,hem-.6);c.lineTo(-.6-sw*.55,hem-.2);c.quadraticCurveTo(0,-15,.6,-27.4);c.closePath();fs(c,D?P.goldD:P.gold,OUT,1);
        rl_lines(c,[-.6,-24,-1.8-sw*.4,-14,-1.6-sw*.6,-11,-2.6-sw*.6,-4],D?P.gold:P.goldD,.7)}
      /* the hem's gold band, the front edge's, the flames embroidered above the hem */
      c.beginPath();hemPath();rl_S(c,OUT,3.1);rl_S(c,P.gold,1.5);
      c.beginPath();c.moveTo(3.2,-28.8);c.quadraticCurveTo(NX-.4,-14,NX,HB[HB.length-1]);rl_S(c,OUT,3);rl_S(c,P.gold,1.5);
      if(!D){c.beginPath();for(let i=0;i<5;i++){const u=(i+.5)/5,x=lerp(BX+1.4,NX-1.4,u),y=hem-.9+Math.sin(u*Math.PI)*.5;mv_tg(c,x,y,-Math.PI/2-.12-sw*.03,(i%2?3.1:4.2),1,.9)}fs(c,P.gold,P.goldD,.45)}
      else{/* the hems smoulder; burn holes */const f=.7+.3*Math.sin(t*4.1);glow(c,lerp(BX,NX,.5),hem,16,'255,110,30',.4*f);c.save();c.globalCompositeOperation='lighter';c.beginPath();hemPath();rl_S(c,`rgba(255,120,40,${.75*f})`,.9);c.restore();
        rl_ells(c,[[-6.6-sw*.4,-14,1.3,1.8],[-1.6,-8.6,.9,1.2]],'#0a0406','#ff7a2a',.6);
        /* her own fire lights her back: an ember rim down the robe */c.save();c.globalCompositeOperation='lighter';c.beginPath();c.moveTo(-6.4,-28);c.quadraticCurveTo(-10.6,-15,BX+.6,HB[1]-.8);rl_S(c,`rgba(255,120,40,${.5*f})`,1);c.restore()}
      /* the far front panel */
      c.beginPath();c.moveTo(5.4,-28.8);c.quadraticCurveTo(9.6,-15,FX,hem-.2);c.quadraticCurveTo(11.2,hem+1.4,9.4-sw*.4,hem+.4);c.quadraticCurveTo(6.6,-14,4.8,-27.6);c.closePath();fs(c,P.robe,OUT,1.3);
      c.beginPath();c.moveTo(5.4,-28.8);c.quadraticCurveTo(9.6,-15,FX,hem-.2);c.quadraticCurveTo(11.2,hem+1.4,9.4-sw*.4,hem+.4);c.quadraticCurveTo(6.6,-14,4.8,-27.6);c.closePath();rl_F(c,P.shade);
      c.beginPath();c.moveTo(4.8,-27.6);c.quadraticCurveTo(6.6,-14,9.4-sw*.4,hem+.4);c.quadraticCurveTo(11.2,hem+1.4,FX,hem-.2);rl_S(c,OUT,2.8);rl_S(c,P.goldD,1.4)}
    /* ---- the sash: wound at the waist, knotted at the back hip, its fringed tails trailing; a vial of fire on a cord ---- */
    {const y0=-30.4,y1=-26.4;c.beginPath();c.moveTo(-6.3,y0+.6);c.quadraticCurveTo(0,y0-.9,6.5,y0+.2);c.lineTo(6.3,y1);c.quadraticCurveTo(0,y1+1.2,-6.5,y1+.4);c.closePath();fs(c,P.sash,OUT,1.2);
      c.beginPath();c.moveTo(3.4,y0-.3);c.quadraticCurveTo(5.4,y0-.1,6.5,y0+.2);c.lineTo(6.3,y1);c.quadraticCurveTo(4.8,y1+.4,3.4,y1+.7);c.closePath();rl_F(c,P.shadeS);
      c.beginPath();c.moveTo(-5.6,y0+.9);c.quadraticCurveTo(-1,y0-.2,3,y0);rl_S(c,P.sashL,.9);rl_lines(c,[-5.6,y0+2.6,-1,y0+2.2,-1,y0+2.2,4,y0+2.3],P.sashD,.6);
      const kx=-6,ky=-28.2,w1=Math.sin(t*3.1)*1.1,w2=Math.sin(t*2.7+1)*1.1,T1=[kx-6.2-sw*1.9+w1,ky+12.4],T2=[kx-3.4-sw*1.3+w2,ky+15];
      c.beginPath();for(const [T,s] of [[T1,1],[T2,.8]]){c.moveTo(kx-.8,ky);c.quadraticCurveTo(kx-2.6-sw*s,ky+6,T[0]-1.2,T[1]);c.lineTo(T[0]+1.4,T[1]+.5);c.quadraticCurveTo(kx-.4-sw*.6*s,ky+6,kx+1,ky+.4);c.closePath()}fs(c,P.sash,OUT,1.1);
      rl_lines(c,[kx-1.6,ky+2,T1[0]+.2,T1[1]-.4,kx-.2,ky+2.4,T2[0]+.6,T2[1]-.6],P.sashD,.6);
      {const L=[];for(const T of[T1,T2])for(let i=-1;i<=1;i++)L.push(T[0]+i*.9+.3,T[1]+.4,T[0]+i*.9-.3-sw*.3,T[1]+2.6);rl_lines(c,L,D?'#5a3a2a':P.gold,.7)}
      rl_ells(c,[[kx-1.8,ky-1.2,1.8,1.2,-.5],[kx+.8,ky-1.4,1.6,1.1,.5]],P.sash,OUT,.9);ell(c,kx-.4,ky-.2,1.5,1.4);fs(c,P.sashD,OUT,.9);
      /* the vial: a little round flask of fire with a cork, on a cord from the sash */
      const vx=4.6-sw*.15,vy=-21.4;rl_lines(c,[3.8,y1+.4,vx,vy-2.6],OUT,.8);glow(c,vx,vy+.4,6,P.fRGB,.5);
      c.beginPath();c.arc(vx,vy+.6,1.9,0,TAU);fs(c,'rgba(255,240,220,.35)',OUT,.9);c.beginPath();c.arc(vx,vy+.8,1.5,-.3,Math.PI+.3);c.closePath();rl_F(c,P.fO);rl_ells(c,[[vx,vy+1.4,.8,.6]],P.fI);
      rr(c,vx-.7,vy-2.8,1.4,1.6,.4);fs(c,D?'#3a2a20':'#a07040',OUT,.6);rl_ells(c,[[vx-.7,vy,.4,.55]],'#ffffff')}
    /* ---- the neck, the bodice (laced in gold over a wine stomacher), the high collar ---- */
    {c.beginPath();rl_ml(c,hx-.2,hy+5,1.4,sho);rl_S(c,OUT,6);rl_S(c,P.skin,4.2);rl_lines(c,[hx+1,hy+6.6,2.6,sho+.6],P.skinS,1.6)}
    {c.beginPath();c.moveTo(-5.4,sho-.2);c.quadraticCurveTo(-7.4,sho+7,-6,-29);c.lineTo(5.8,-29);c.quadraticCurveTo(8.8,sho+6.6,5.6,sho);c.quadraticCurveTo(0,sho-1.8,-5.4,sho-.2);c.closePath();fs(c,P.robe,OUT,1.4);
      c.beginPath();c.moveTo(2.8,sho-.8);c.quadraticCurveTo(6,sho+6,3.8,-29);c.lineTo(5.8,-29);c.quadraticCurveTo(8.8,sho+6.6,5.6,sho);c.closePath();rl_F(c,P.shade);
      c.beginPath();c.moveTo(-4.4,sho+2);c.quadraticCurveTo(-5.8,sho+7,-4.8,-31);rl_S(c,P.robeL,1.2);
      c.beginPath();c.moveTo(-1.4,sho-.8);c.lineTo(4.4,sho-.6);c.lineTo(1.8,-29.6);c.closePath();rl_F(c,r>=3&&!D?P.gold:P.under);
      c.beginPath();c.moveTo(-1.4,sho-.8);c.lineTo(1.8,-29.6);c.lineTo(4.4,sho-.6);rl_S(c,OUT,2.6);rl_S(c,P.gold,1.2);
      {const L=[];for(let i=0;i<3;i++){const y=sho+2.4+i*2.9,w=2.2-i*.55;L.push(1.5-w,y,1.5+w,y+1.6,1.5+w,y,1.5-w,y+1.6)}rl_lines(c,L,r>=3&&!D?P.robe:P.gold,.55)}
      if(D)rl_ells(c,[[-3.4,sho+6,.9,1.3]],'#0a0406','#ff7a2a',.5)}
    {const cx=-1,cy=sho-.6,gp=r>=3&&!D;c.beginPath();c.moveTo(cx-4.4,cy+.8);c.quadraticCurveTo(cx-7.8,cy-4,cx-7.6,cy-10.6);c.quadraticCurveTo(cx-4.4,cy-7.6,cx-.4,cy-7.2);c.quadraticCurveTo(cx+.8,cy-3,cx+3,cy);c.closePath();fs(c,gp?P.gold:P.robe,OUT,1.3);
      c.beginPath();c.moveTo(cx-7,cy-9.6);c.quadraticCurveTo(cx-3.8,cy-7,cx-.6,cy-6.8);c.quadraticCurveTo(cx-1.6,cy-3.6,cx-3.8,cy-1.8);c.quadraticCurveTo(cx-5.6,cy-4.4,cx-7,cy-9.6);c.closePath();rl_F(c,gp?P.robe:P.lining);
      c.beginPath();c.moveTo(cx-7.6,cy-10.6);c.quadraticCurveTo(cx-4.4,cy-7.6,cx-.4,cy-7.2);rl_S(c,gp?P.goldL:P.gold,1.2);
      if(gp){c.beginPath();for(const s of[[cx-6.8,cy-10.6],[cx-4,cy-9.2]])mv_tg(c,s[0],s[1]+.4,-Math.PI/2-.4,2.6,.8,0);fs(c,P.gold,OUT,.6)}
      /* a gold clasp at her throat */
      ell(c,2.6,sho-.2,1.3,1.2);fs(c,P.gold,OUT,.8);rl_ells(c,[[2.6,sho-.3,.55]],D?P.lining:P.cry)}
    /* ---- rank 2: a mantle of black feathers over her shoulders, a ruff of them up behind her neck ---- */
    if(r>=2){const R1=[],R2=[],RU=[],HL=[];
      for(let i=0;i<7;i++){const x=-7.6+i*2.3,y=sho-1.2+Math.abs(i-3)*.3,ln=6.4-Math.abs(i-2.5)*.5,lx=x-.8-sw*.15;R1.push([x-1.2,y,x+1.2,y,lx+.3,y+ln,lx-.2,y+ln+.8]);HL.push(x-.1,y+.6,lx,y+ln-.6)}
      for(let i=0;i<6;i++){const x=-6.6+i*2.3,y=sho-1.8,ln=3.8;R2.push([x-1.2,y,x+1.2,y,x-.3,y+ln,x-.7,y+ln+.7])}
      for(let i=0;i<4;i++){const x=-6.6+i*1.5,y=sho-.6,ln=7-i*.8,an=-1.95-i*.12;RU.push([x-1,y,x+1,y,x+Math.cos(an)*ln+.3,y+Math.sin(an)*ln,x+Math.cos(an)*(ln+1)-.3,y+Math.sin(an)*(ln+1)])}
      rl_polys(c,RU,P.fea,OUT,.9);rl_polys(c,R1,P.fea,OUT,.9);rl_polys(c,R2,P.feaD,OUT,.8);rl_lines(c,HL,P.feaL,.55);
      if(D){const f=.7+.3*Math.sin(t*4.7);c.save();c.globalCompositeOperation='lighter';rl_polys(c,R1.filter((p,i)=>i%2===0).map(p=>[p[4],p[5],p[6],p[7],p[6]+.5,p[7]-1.4]),null,`rgba(255,130,40,${.8*f})`,.6);c.restore()}
      else rl_lines(c,[-5.6,sho+1,-6,sho+4,-1,sho+1,-1.6,sho+4.2,3.6,sho+1,3,sho+4],P.feaS,.5)}
    /* ---- embers drifting off her hem ---- */
    {const L=[];for(let i=0;i<6;i++){const u=(t*.55+i/6+my_h(i)*.3)%1,x0=lerp(BX+2,FX-2,my_h(i+7)),x=x0-u*(4+sw*2)+Math.sin(t*3+i*2)*1.2,y=hem+1+u*5*(i%2?1:-1.4);L.push([x,y,(1-u)*.7+.2])}mv_sparks(c,L,P.fRGB,P.fI)}
    /* ---- the near arm (her free hand): drawn behind the head while it is up over it ---- */
    const NE=rl_ik(SN[0],SN[1],NHc[0],NHc[1],10.6,10,-1,.4),hang=Math.atan2(NHc[1]-NE[1],NHc[0]-NE[0]);
    const nearArm=()=>{c.beginPath();c.moveTo(SN[0],SN[1]);c.lineTo(NE[0],NE[1]);rl_S(c,OUT,6.6);rl_S(c,P.robe,4.4);const m=mv_sleeve(c,P,NE,NHc,P.robe,P.robeD,r);
      ell(c,SN[0]-.3,SN[1]+.4,3.2,2.7);fs(c,P.robe,OUT,1.2);c.beginPath();c.ellipse(SN[0]-.3,SN[1]+.4,3.2,2.7,0,.25,Math.PI-.25);rl_S(c,P.gold,1);rl_lines(c,[SN[0]-2.6,SN[1]-1,SN[0]+.4,SN[1]-2],P.robeL,.8);
      if(D){const sw2=walk?-sw*.5:Math.sin(t*1.6)*.8,L=[];for(let i=0;i<=5;i++)L.push(m[0]+lerp(.4,-1+sw2,i/5),m[1]+.8+i*1.7+Math.sin(i*.9)*.3);rr(c,m[0]-1.8,m[1]-1,3.6,2.6,.8);fs(c,'#3c3e48',OUT,.9);mv_chain(c,L)}};
    const nearHand=()=>mv_hand(c,P,NHc,hang,Math.max(thr,after*.6,es));
    if(raised){nearArm();nearHand()}
    /* ---- the head: the face, the fringe and the side lock, the hat ---- */
    c.save();c.translate(hx,hy);c.rotate(ht);c.scale(1.2,1.2);mv_face(c,P,D,r,t,mo,blow);mv_hat(c,P,D,r,t,blow*.25);c.restore();
    if(!raised){nearArm();nearHand()}else nearHand();
    /* ---- the fire in her hand: a little flame playing on it; gathering as she draws back; the flash of the throw; the glow after ---- */
    {const hx2=NHc[0]+Math.cos(hang)*1.4,hy2=NHc[1]+Math.sin(hang)*1.4;
      if(idleF)mv_flame(c,P,hx2+.2,hy2-1.6,5.6+Math.sin(t*6)*.6,1.7,t,0,.38);
      if(gather>0)mv_ball(c,P,hx2+.4,hy2-2.4-gather*.8,1.6+3*gather,t,0,.6+.4*gather);
      if(flash>0){glow(c,hx2+2.4,hy2-1.6,12*flash,P.fRGB,.32*flash);if(k<=.47)mv_ball(c,P,hx2+3.2,hy2-2.4,3.6,t,1,.55);
        else{c.save();c.globalCompositeOperation='lighter';c.beginPath();c.moveTo(hx2+1,hy2-1);c.lineTo(hx2+12*flash+4,hy2-3-2*flash);rl_S(c,`rgba(255,200,110,${.6*flash})`,3.4*flash);c.restore()}}
      if(after>0){glow(c,hx2,hy2,9*after+3,P.fRGB,.55*after);const L=[];for(let i=0;i<5;i++){const u=(k-.45)*2.4+i*.12;L.push([hx2-u*6*Math.cos(hang)+Math.sin(i*2.1)*1.6,hy2-u*6*Math.sin(hang)-i*1.2,(1-i/5)*.8*after+.2])}mv_sparks(c,L,P.fRGB,P.fI)}
      if(es>0){mv_flame(c,P,hx2,hy2-1,(7+Math.sin(t*9))*es,2.2*es,t,2,.6*es)}}
    c.restore()}
  if(es>0)mv_column(c,P,es,t,1);
  if(qv>0)mv_whirl(c,P,q,qv,t,1);
  c.restore()};

/* ================= the Phoenix (her paid skill) =================
   mv_phoenix(c,t,u): origin the body centre, flying right (the game rotates or flips it along its road), wingspan ~110, a wing beat every ~.84 s;
   u 0..1 its life: blazes in under .1, burns out over .9. Dead: blue ghost fire over a skeleton. */
function mv_phoenix(c,t,u){u=clamp(u==null?.5:u,0,1);const D=!!DEAD,inA=clamp(u/.1,0,1),outA=clamp((1-u)/.1,0,1),A=rl_e(inA)*rl_e(outA),born=1-inA,burn=1-outA;if(A<=.01)return;
  const K=D?{rgb:'110,170,255',o:'#2e5fd8',e:'#0c1848',m:'#6aa4ff',l:'#c4e0ff',w:'#ffffff',bk:'#d8ecff',far:'#1c3c9a',farM:'#4a7ee0'}
           :{rgb:'255,140,40',o:'#e0381a',e:'#5e1004',m:'#ff8a22',l:'#ffd24a',w:'#fff6d0',bk:'#ffcf4a',far:'#a8240e',farM:'#e86a1a'};
  const sc=.62+.38*rl_e(inA)+burn*.18,ph=t*7.5,b=Math.sin(ph),phi=.42+.78*b;
  const turn=(a0,a1,f)=>{let d=a1-a0;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;return a0+d*f};
  c.save();c.lineCap='round';c.lineJoin='round';c.globalAlpha*=A;c.scale(sc,sc);
  glow(c,-14,0,104,K.rgb,.24);glow(c,6,-4,48,K.rgb,.4);
  if(born>0)glow(c,0,0,76*born,'255,245,220',.7*born);
  /* ---- the tail: flame streamers rippling back, three long plumes ending in eyes of fire (the dead: the tail bones through it) ---- */
  const tx0=-15,ty0=3;
  const rib=(y1,len,amp,w,p2,k)=>{const N=12,T=[],B=[];for(let i=0;i<=N;i++){const s=i/N,x=tx0-s*len,y=ty0+y1*s+amp*Math.sin(t*6-s*4.4+p2)*s,ww=w*(1-s*.9)*(1+.12*Math.sin(t*13+i*1.3+p2))*k;T.push(x,y-ww);B.push(x,y+ww)}
    c.moveTo(T[0],T[1]);for(let i=2;i<T.length;i+=2)c.lineTo(T[i],T[i+1]);for(let i=B.length-2;i>=0;i-=2)c.lineTo(B[i],B[i+1]);c.closePath()};
  const RIB=[[-14,60,6,5.2,0],[11,64,7,5.2,2.3],[-2,70,8,4.8,1.1],[-25,48,5,3.8,3.4],[20,50,5.5,3.8,4.6]];
  c.beginPath();for(const r of RIB)rib(r[0],r[1],r[2],r[3],r[4],1);fs(c,K.o,K.e,1);
  c.beginPath();for(const r of RIB)rib(r[0],r[1]*.88,r[2],r[3],r[4],.55);rl_F(c,K.m);
  c.beginPath();for(const r of RIB.slice(0,3))rib(r[0],r[1]*.72,r[2],r[3],r[4],.22);rl_F(c,K.l);
  {const PL=[[-9,90,9,.6],[5,98,10,1.9],[-19,82,8,3.2]],EY=[];c.beginPath();
    for(const p of PL){const N=14;let x0=0,y0=0,x1=0,y1=0;for(let i=0;i<=N;i++){const s=i/N,x=tx0-s*p[1],y=ty0+p[0]*s+p[2]*Math.sin(t*5.2-s*4+p[3])*s;if(i)c.lineTo(x,y);else c.moveTo(x,y);x1=x0;y1=y0;x0=x;y0=y}EY.push([x0,y0,Math.atan2(y0-y1,x0-x1)])}
    rl_S(c,K.e,2.4);rl_S(c,K.l,1);
    const drop=(e,l,w)=>{const ca=Math.cos(e[2]),sa=Math.sin(e[2]),px=-sa,py=ca,x=e[0],y=e[1];c.moveTo(x-ca*l*.5,y-sa*l*.5);c.quadraticCurveTo(x+ca*l*.2+px*w,y+sa*l*.2+py*w,x+ca*l*.75,y+sa*l*.75);c.quadraticCurveTo(x+ca*l*.2-px*w,y+sa*l*.2-py*w,x-ca*l*.5,y-sa*l*.5)};
    c.beginPath();for(const e of EY)drop(e,12,5.2);fs(c,K.o,K.e,1);c.beginPath();for(const e of EY)drop(e,8,3.2);rl_F(c,K.m);c.beginPath();for(const e of EY)drop(e,4.6,1.8);rl_F(c,K.l);
    c.beginPath();for(const e of EY){const x=e[0]+Math.cos(e[2])*1.6,y=e[1]+Math.sin(e[2])*1.6;c.moveTo(x+1.2,y);c.arc(x,y,1.2,0,TAU)}rl_F(c,D?'#0c1848':'#7a1606')}
  if(D){const V=[];for(let i=0;i<7;i++){const s=i/16,x=tx0-s*70,y=ty0-2*s+8*Math.sin(t*6-s*4.4+1.1)*s;V.push([x,y,1.3-i*.12])}rl_ells(c,V,BONE,OUT,.7)}
  /* ---- a wing: the beat moves it in depth (phi); the near one toward the viewer, the far one away ---- */
  const wing=near=>{const L=58,sy=near?1:-1,R=near?[4,1]:[2,-6],sv=[-.3,-.62*Math.sin(phi)+sy*.8*Math.cos(phi)],cv=[-1,.06],
      Pw=(s,ch)=>[R[0]+sv[0]*s*L+cv[0]*ch,R[1]+sv[1]*s*L+cv[1]*ch],spA=Math.atan2(sv[1],sv[0]),chA=Math.atan2(cv[1],cv[0]),col=near?K.o:K.far,colM=near?K.m:K.farM;
    const F=[];for(let j=0;j<11;j++){const s=.08+j*.088,pr=s>.5,fan=pr?(s-.5)/.46*.78:0,p=Pw(s,2),ln=(pr?17+15*Math.sin((s-.5)/.5*Math.PI*.6):13+3*s)*(1+.08*Math.sin(t*12+j*1.7));
      F.push([p[0],p[1],turn(chA,spA,fan),ln,pr?4.6:4.2,Math.sin(t*8+j*1.3)*2.2*sy])}
    c.beginPath();for(const f of F)mv_tg(c,f[0],f[1],f[2],f[3],f[4],f[5]);fs(c,col,K.e,.9);
    c.beginPath();for(const f of F)mv_tg(c,f[0],f[1],f[2],f[3]*.64,f[4]*.55,f[5]*.6);rl_F(c,colM);
    if(near){c.beginPath();for(const f of F)mv_tg(c,f[0],f[1],f[2],f[3]*.32,f[4]*.3,f[5]*.3);rl_F(c,K.l)}
    const lead=[];for(let i=0;i<=8;i++){const s=i/8;lead.push(Pw(s,-1.4-2.6*Math.sin(Math.min(1,s/.45)*Math.PI/2)*(s<.45?1:1-(s-.45)/.55*.7)))}
    c.beginPath();c.moveTo(lead[0][0],lead[0][1]);for(const p of lead)c.lineTo(p[0],p[1]);for(let i=8;i>=0;i--){const s=i/8,p=Pw(s,7.4-5*s+Math.sin(i*2.1+t*9)*.6);c.lineTo(p[0],p[1])}c.closePath();fs(c,colM,K.e,1);
    c.beginPath();for(let i=0;i<7;i++){const s=.05+i*.13,p=Pw(s,1.2);mv_tg(c,p[0],p[1],turn(chA,spA,s*.45),7.6-3.4*s,2.5-s,Math.sin(t*9+i)*sy)}rl_F(c,near?K.l:K.m);
    c.beginPath();c.moveTo(lead[0][0],lead[0][1]);for(const p of lead)c.lineTo(p[0],p[1]);rl_S(c,near?K.w:K.l,1.2);
    if(D){const sh=Pw(0,0),el=Pw(.36,-1.6),wr=Pw(.62,-1.2),tp=Pw(1,-.4),bc=near?BONE:BONE2;c.beginPath();c.moveTo(sh[0],sh[1]);c.lineTo(el[0],el[1]);c.lineTo(wr[0],wr[1]);c.lineTo(tp[0],tp[1]);rl_S(c,OUT,3.2);rl_S(c,bc,1.7);
      const fg=[];for(const s of[.7,.84]){const p=Pw(s,-.8),q=Pw(s+.06,6);fg.push(p[0],p[1],q[0],q[1])}rl_lines(c,fg,OUT,2.2);rl_lines(c,fg,bc,1);rl_ells(c,[[el[0],el[1],1.6],[wr[0],wr[1],1.3],[sh[0],sh[1],1.6]],bc,OUT,.8)}};
  wing(false);
  c.save();c.translate(4,-2);c.scale(1.22,1.22);c.translate(-4,2);
  /* ---- the body: a long breast, the back's flame feathers, the root of the tail (the dead: blue fire round a spine and ribs) ---- */
  c.beginPath();c.moveTo(22,-12);c.quadraticCurveTo(14,-15,6,-10);c.quadraticCurveTo(-6,-6,-17,0);c.quadraticCurveTo(-10,8,-1,9);c.quadraticCurveTo(12,9.4,17,1);c.quadraticCurveTo(19.6,-4,22,-12);c.closePath();fs(c,D?'rgba(60,110,235,.88)':K.m,K.e,1.3);
  c.beginPath();c.moveTo(16.6,-2);c.quadraticCurveTo(12,7.6,0,7.4);c.quadraticCurveTo(-8,6.4,-12,2.6);c.quadraticCurveTo(0,4,8,.4);c.quadraticCurveTo(13,-2.6,16.6,-2);c.closePath();rl_F(c,K.l);
  c.beginPath();for(let i=0;i<6;i++){const x=12-i*4.6,y=-7.4+i*1.3;mv_tg(c,x,y,Math.PI-.2,6.6-i*.4,2,Math.sin(t*9+i)*.8)}rl_F(c,K.o);
  if(D){rl_ells(c,[[17,-9,1.3],[13,-10.6,1.35],[9,-10,1.4],[5,-8.6,1.4],[1,-7,1.35],[-3,-5.4,1.3],[-7,-3.8,1.2],[-11,-2.2,1.1],[-14.4,-.8,1]],BONE,OUT,.7);
    const RB=[];for(let i=0;i<5;i++){const x=11-i*3.8;RB.push(x,-8.6+i*.8,x+1.6,-2.4+i*.6,x+1.6,-2.4+i*.6,x-.2,4+i*.4)}rl_lines(c,RB,OUT,2);rl_lines(c,RB,BONE,.9)}
  c.restore();wing(true);
  c.save();c.translate(4,-2);c.scale(1.22,1.22);c.translate(-4,2);
  /* ---- the head: flame crest, hooked beak, eye (dead: a bird's skull, the socket lit) ---- */
  {const hx=24,hy=-13+Math.sin(ph+.6)*.8;
    c.beginPath();for(let i=0;i<4;i++)mv_tg(c,hx-2-i*1.3,hy-3+i*.7,Math.PI+.62-i*.16+Math.sin(t*8+i)*.1,17-i*2.8,2.2-i*.3,Math.sin(t*10+i)*2);fs(c,K.o,K.e,.9);
    c.beginPath();for(let i=0;i<4;i++)mv_tg(c,hx-2-i*1.3,hy-3+i*.7,Math.PI+.62-i*.16+Math.sin(t*8+i)*.1,(17-i*2.8)*.6,(2.2-i*.3)*.5,Math.sin(t*10+i));rl_F(c,K.l);
    c.beginPath();for(let i=0;i<3;i++)mv_tg(c,hx+1-i*2,hy+3.4,Math.PI*.62+i*.12,6-i,1.5,Math.sin(t*11+i));fs(c,K.o,K.e,.7);
    if(D){c.beginPath();c.moveTo(hx-4.6,hy+3.4);c.quadraticCurveTo(hx-5,hy-5,hx+1.6,hy-5);c.quadraticCurveTo(hx+5.6,hy-4.2,hx+6,hy-1.4);c.lineTo(hx+13,hy+1.2);c.lineTo(hx+5.4,hy+2.8);c.quadraticCurveTo(hx+1,hy+5,hx-4.6,hy+3.4);c.closePath();fs(c,BONE,OUT,1);
      ell(c,hx+1.4,hy-1.4,2.1,1.9);rl_F(c,'#0a0e20');glow(c,hx+1.4,hy-1.4,7,'140,200,255',.9);ell(c,hx+1.6,hy-1.4,.8,.8);rl_F(c,'#e6f6ff');rl_lines(c,[hx+6,hy+1.6,hx+11.6,hy+1.5,hx-2.4,hy+1,hx,hy+3.4],OUT,.6)}
    else{ell(c,hx,hy,5.4,4.9);fs(c,K.m,K.e,1.2);ell(c,hx+.6,hy+1.6,3,1.8);rl_F(c,K.l);
      c.beginPath();c.moveTo(hx+4,hy-2);c.quadraticCurveTo(hx+9.6,hy-1.8,hx+10.8,hy+1.8);c.quadraticCurveTo(hx+9,hy+.8,hx+8,hy+2.4);c.lineTo(hx+4.2,hy+2.4);c.closePath();fs(c,K.bk,OUT,1);rl_lines(c,[hx+5,hy-.9,hx+8.4,hy-.6],'#fff2b0',.6);
      c.beginPath();c.moveTo(hx,hy-1.6);c.quadraticCurveTo(hx+1.7,hy-3,hx+3.4,hy-1.4);c.quadraticCurveTo(hx+1.7,hy-.4,hx,hy-1.6);c.closePath();rl_F(c,K.w);ell(c,hx+2,hy-1.7,.5,.65);rl_F(c,'#6a1006');
      c.beginPath();c.moveTo(hx-.6,hy-2.4);c.lineTo(hx+3.6,hy-3);rl_S(c,K.e,.8)}}
  c.restore();
  /* ---- sparks shed off the wings and the tail; it breaks into them as it burns out ---- */
  {const L=[];for(let i=0;i<14;i++){const s=((t*1.6+i*.137)%1),x=-14-s*86+my_h(i)*12,y=(my_h(i+3)-.5)*40+Math.sin(t*4+i)*3+burn*(my_h(i+5)-.5)*60;L.push([x+burn*(my_h(i+8)-.3)*70,y,(1-s)*1.3+.3+burn*.6])}
    if(burn>0)for(let i=0;i<12;i++){const g=i*.53,d=24+burn*56*my_h(i+11);L.push([Math.cos(g)*d,Math.sin(g)*d*.7,1.3*(1-burn)+.4])}
    mv_sparks(c,L,K.rgb,K.l)}
  c.restore()}

/* ================= the ring of fire left by Ember step =================
   mv_ring(c,f,t): origin the centre on the ground, radius ~44 in three-quarter view (~18.5 deep); f 0..1 its life (1 just lit), t seconds. */
function mv_ring(c,f,t){f=clamp(f,0,1);if(f<=0)return;const D=!!DEAD,R=44,Ry=18.5,h=rl_e(clamp(f*1.5,0,1)),fade=Math.min(1,f*4);
  c.save();c.lineCap='round';c.lineJoin='round';
  c.beginPath();c.ellipse(0,0,R+6,Ry+3,0,0,TAU);c.ellipse(0,0,R-6,Ry-3,0,0,TAU);c.fillStyle=D?`rgba(6,2,4,${.62*fade})`:`rgba(40,18,10,${.5*fade})`;c.fill('evenodd');
  glow(c,0,-4,R*1.35,'255,130,40',(.3*h+.1)*fade);
  /* embers glowing in the scorched band */
  {const L=[];for(let i=0;i<16;i++){const th=i/16*TAU+my_h(i)*.3,rr=1+(my_h(i+4)-.5)*.2;L.push([Math.cos(th)*R*rr,Math.sin(th)*Ry*rr,(.5+.5*my_h(i+9))*(.4+.6*fade)*(.7+.3*Math.sin(t*5+i))])}mv_sparks(c,L,'255,130,40','#ffd27a')}
  /* the flames, two rows round the ring (the far half first, then the near half): varied, curling, leaning with the heat */
  for(const front of[false,true]){const n=26;
    for(const [k,col,st] of [[1,'#ff6a1a','#9a2808'],[.6,'#ffb43a',null],[.3,'#fff2c8',null]]){if(k<.5&&f<.45)continue;c.beginPath();
      for(let i=0;i<n;i++){const th=i/n*TAU+.12,sn=Math.sin(th);if((sn>0)!==front)continue;const row=i%2,rr=1+(row?.07:-.06),x=Math.cos(th)*R*rr,y=sn*Ry*rr,hh0=(8+11*my_h(i+20))*(row?.7:1),
        hh=(hh0*h*(.72+.28*Math.sin(t*11+i*1.7))+2.2)*k,lean=Math.sin(t*4+i*.8)*.22+(my_h(i+40)-.5)*.3;
        mv_tg(c,x,y+1,-Math.PI/2+lean,hh,(2.6+1.6*my_h(i+50))*(.55+.45*h)*Math.max(.5,k),Math.sin(t*9+i*2)*1.8*k)}
      c.fillStyle=col;c.fill();if(st){c.strokeStyle=st;c.lineWidth=.6;c.stroke()}}}
  /* smoke as it dies */
  if(f<.6){const a=(.6-f)/.6;c.beginPath();for(let i=0;i<6;i++){const s=(t*.4+i/6)%1,th=i*1.05,x=Math.cos(th)*R*.95+Math.sin(t+i)*3,y=Math.sin(th)*Ry-s*26;c.moveTo(x+3+s*4,y);c.arc(x,y,3+s*4,0,TAU)}c.fillStyle=D?`rgba(30,26,32,${.35*a})`:`rgba(70,64,60,${.28*a})`;c.fill()}
  c.restore()}

/* ---------------- Brother Osric (keeper) ---------------- */
/* ================= Brother Osric, Keeper of the Barrows: the summoner hero (HERO_ART.keeper) =================
   Origin between the feet, facing right, ~64 to the hood (staff and bell to ~-90). k: staff up .0-.3, the bell rings at ~.45.
   o.q: the staff driven into the ground. kp_risen draws any enemy as one of his risen (his passive). */

const KP_L={D:false,habit:'#dbd4c4',habitD:'#a89e8a',habitL:'#f7f3ea',hemB:'#c4b9a3',stitch:'#857963',patch:'#cbc0a8',
  mantle:'#5d4f99',mantleD:'#3e3472',mantleL:'#8d80cc',hoodIn:'#1b1626',lining:'#2b2448',trim:'#e6ebf4',trimD:'#9aa4ba',
  brz:'#cc8f3e',brzD:'#87561f',brzL:'#f8d590',mouth:'#2a1d2c',
  skin:'#ddae8c',skinS:'#6e5050',skinL:'#a7807a',beard:'#e2dfd8',beardD:'#999389',beardW:'#ffffff',eye:'#eefaff',
  wood:'#7d5c3c',woodD:'#4f3923',woodL:'#b8925f',rope:'#d8c28e',ropeD:'#937c4c',bone:'#f1ead4',boneD:'#b3a98e',
  book:'#74402a',bookD:'#4a2618',page:'#f0e4c6',wrap:'#cfbf9e',wrapD:'#8f7c5c',sole:'#5e3c22',leg:'#6e665c',
  stole:'#2c2852',stoleD:'#1b1838',wax:'#a7c6ee',waxD:'#7090c4',ribbon:'#6f61b0',ribbonD:'#463c80',
  gRGB:'150,215,255',ghost:'#d4efff',flame:'#bfe6ff'};
const KP_D={D:true,habit:'#37313f',habitD:'#1d1922',habitL:'#615872',hemB:'#28232e',stitch:'#a99c86',patch:'#36303c',
  mantle:'#3c3058',mantleD:'#211a34',mantleL:'#64568e',hoodIn:'#050308',lining:'#0e0a14',trim:'#8d97b0',trimD:'#4e566a',
  brz:'#7d6c4a',brzD:'#463a26',brzL:'#a9966c',mouth:'#07060c',verd:'#5d927f',
  skin:'#a9adb6',skinS:'#8a8e98',skinL:'#d4d8e0',beard:'#8c8884',beardD:'#55514e',beardW:'#b9b5ae',eye:'#ffffff',
  wood:'#3a2e2a',woodD:'#1d1715',woodL:'#5e4c43',rope:'#5c6170',ropeD:'#2c2f38',bone:BONE,boneD:BONE2,
  book:'#2e1a1c',bookD:'#170c0e',page:'#968a74',wrap:'#4a4448',wrapD:'#29232a',sole:'#1c1416',leg:'#1e1a20',
  stole:'#14101c',stoleD:'#08060c',wax:'#ddd6c2',waxD:'#9e9684',ribbon:'#1c1622',ribbonD:'#0c0a10',chain:'#6a7080',chainL:'#a8afc0',
  gRGB:'110,190,255',ghost:'#c8ecff',flame:'#d8fff0',corpse:'150,255,200'};
const KP_LEN=81;   /* the staff, foot to crook */

/* the legs and the body's bob: my_pose made for a taller man (hip -21.5, the shoulders -44.6) */
function kp_pose(a,t){const walk=a!==0,sw=Math.sin(a),bob=walk?Math.abs(sw)*1.4-.4:Math.sin(t*2.2)*.3;
  const hip=-21.5+bob,sho=-44.6+bob*.9,L=[],B=[];
  for(const g of[[-2.6,Math.PI],[2.4,0]]){const x0=g[0],ph=g[1],st=walk?Math.sin(a+ph)*6.2:(ph?-1.4:1.6),lift=walk?Math.max(0,Math.cos(a+ph))*2.6:0,fx=x0+st,fy=-lift,hx=x0*.4,kn=rl_ik(hx,hip,fx,fy-2.4,10.4,9.6,1,0);L.push([hx,hip,kn[0],kn[1],fx,fy-2.4]);B.push([fx,fy])}
  return{walk,sw,bob,hip,sho,L,B,fl:walk?Math.cos(a)*1.8:Math.sin(t*1.7)*.6}}

/* forearm E->W in a wide monk's sleeve; on a raised forearm it slides to the elbow and the arm shows bare */
function kp_sleeve(c,E,W,col,dk,skin){const dx=W[0]-E[0],dy=W[1]-E[1],d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;let px=-uy,py=ux;if(py<0){px=-px;py=-py}
  const up=clamp((-uy-.3)/.45,0,1),sl=lerp(1.4,d*.6,up),m=[W[0]-ux*sl,W[1]-uy*sl];
  if(up>0){c.beginPath();rl_ml(c,m[0],m[1],W[0],W[1]);rl_S(c,OUT,4);rl_S(c,skin,2.2)}
  c.beginPath();rl_ml(c,E[0],E[1],m[0],m[1]);rl_S(c,OUT,6.4);rl_S(c,col,4.2);
  const a=[E[0]-px*2.2,E[1]-py*2.2],b=[m[0]-px*2.6,m[1]-py*2.6],q=[m[0]+px*2.5-ux*.5,m[1]+py*2.5+1.6+.8*(1-up)],e=[E[0]+px*2.3,E[1]+py*2.3+.3];
  c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.quadraticCurveTo(m[0]+ux*1.1,m[1]+uy*1.1+.5,q[0],q[1]);c.quadraticCurveTo((E[0]+q[0])/2+px*1.7,(E[1]+q[1])/2+py*1.7+.8,e[0],e[1]);c.closePath();fs(c,col,OUT,1.2);
  c.beginPath();c.moveTo(b[0],b[1]);c.quadraticCurveTo(m[0]+ux*1.1,m[1]+uy*1.1+.5,q[0],q[1]);rl_S(c,dk,1.4);
  c.beginPath();rl_ml(c,lerp(E[0],m[0],.3)+px*.5,lerp(E[1],m[1],.3)+py*.5+.5,lerp(E[0],q[0],.8),lerp(E[1],q[1],.8)-.4);rl_S(c,dk,.75);return m}

/* the shoulder cape (and the clip region of the near upper arm): x,y = the neck, L = its length, w = the hem's wave */
function kp_capePath(c,x,y,L,w,nb){if(!nb)c.beginPath();c.moveTo(x-3.4,y-1.4);c.quadraticCurveTo(x-8.8,y-.2,x-9.3,y+7.6*L+w);c.quadraticCurveTo(x-4.4,y+11.2*L+w*.6,x+.4,y+10.6*L-w*.4);
  c.quadraticCurveTo(x+5.2,y+10.4*L+w*.5,x+9,y+7.8*L-w*.5);c.quadraticCurveTo(x+9,y+.8,x+6,y-1.4);c.quadraticCurveTo(x+1.4,y-2.7,x-3.4,y-1.4);c.closePath()}

/* a flame (ghost-blue, or corpse-light in the dark) standing on (x,y) */
function kp_flame(c,x,y,s,t,rgb,col){const f=.8+.2*Math.sin(t*13)*Math.sin(t*4.1),g=Math.sin(t*9.3)*.5;glow(c,x,y-3*s,10*s,rgb,.42+.18*f);
  c.beginPath();c.moveTo(x-1.4*s,y);c.quadraticCurveTo(x-1.8*s,y-2.6*s,x+g*s,y-(5+f*1.6)*s);c.quadraticCurveTo(x+1.8*s,y-2.6*s,x+1.4*s,y);c.closePath();rl_F(c,col);
  c.beginPath();c.ellipse(x,y-1.2*s,.6*s,1.2*s,0,0,TAU);rl_F(c,'#ffffff')}
/* a candle on (x,y): a bronze cup, the wax with a drip, the flame */
function kp_candle(c,P,x,y,t,h,rgb,col){rr(c,x-2,y-1.3,4,1.7,.7);fs(c,P.brz,OUT,.9);rr(c,x-1.2,y-1.2-h,2.4,h,.5);fs(c,P.wax,OUT,.9);
  rl_lines(c,[x+.5,y-1.2-h+.4,x+.5,y-h+1.6,x-.6,y-1.6,x-.6,y-h*.5],P.waxD,.6);kp_flame(c,x,y-1.4-h,.95,t,rgb,col)}

/* a chain of links along the points L ([x,y,...]) */
function kp_chain(c,P,L){c.beginPath();for(let i=0;i+3<L.length;i+=2){const x0=L[i],y0=L[i+1],x1=L[i+2],y1=L[i+3],an=Math.atan2(y1-y0,x1-x0),mx=(x0+x1)/2,my=(y0+y1)/2,o=(i/2)%2;
    c.moveTo(mx+Math.cos(an)*1.3,my+Math.sin(an)*1.3);c.ellipse(mx,my,1.35,o?.45:.85,an,0,TAU)}rl_S(c,OUT,1.9);rl_S(c,P.chain,1)}
/* points along a quadratic curve */
function kp_q(x0,y0,cx,cy,x1,y1,n){const o=[];for(let i=0;i<=n;i++){const u=i/n,v=1-u;o.push(v*v*x0+2*u*v*cx+u*u*x1,v*v*y0+2*u*v*cy+u*u*y1)}return o}

/* the hand-bell: origin the hanging point, the bell hangs down +y */
function kp_bell(c,P,D,fl,cl){
  if(D){/* a skeletal hand from the crook's end holds it by the crown */
    c.beginPath();c.moveTo(-1.6,-1.8);c.quadraticCurveTo(0,-2.6,1.8,-1.6);c.lineTo(1.6,1);c.quadraticCurveTo(0,1.6,-1.6,1);c.closePath();fs(c,P.bone,OUT,.9)}
  else{c.beginPath();c.ellipse(0,.4,1.1,1.6,0,0,TAU);rl_S(c,OUT,2.4);rl_S(c,P.brzD,1.1)}
  rr(c,-1.4,1.6,2.8,2,.7);fs(c,P.brzD,OUT,.9);
  c.beginPath();c.moveTo(-2.6,3.6);c.bezierCurveTo(-2.6,2.1,2.6,2.1,2.6,3.6);c.bezierCurveTo(2.9,6.6,3.6,8.8,4.9,10.3);c.quadraticCurveTo(5.5,11.4,4.2,11.5);c.lineTo(-4.2,11.5);c.quadraticCurveTo(-5.5,11.4,-4.9,10.3);c.bezierCurveTo(-3.6,8.8,-2.9,6.6,-2.6,3.6);c.closePath();fs(c,P.brz,OUT,1.2);
  c.beginPath();c.moveTo(.7,2.5);c.quadraticCurveTo(2.5,2.6,2.6,3.6);c.bezierCurveTo(2.9,6.6,3.6,8.8,4.9,10.3);c.quadraticCurveTo(5.5,11.4,4.2,11.5);c.lineTo(1.8,11.5);c.quadraticCurveTo(1.9,6.2,.7,2.5);c.closePath();rl_F(c,D?'rgba(0,0,0,.35)':'rgba(80,36,6,.3)');
  rl_lines(c,[-2.75,5,2.75,5,-4.1,9.4,4.1,9.4],P.brzD,.85);
  c.beginPath();c.moveTo(-1.5,3.5);c.quadraticCurveTo(-1.9,7.2,-3.3,9.9);rl_S(c,P.brzL,1.1);rl_ells(c,[[-1.1,3.1,.55,.4]],P.brzL);
  if(D){rl_ells(c,[[2.6,6.6,1,.7],[-2.8,8,.8,.6],[.6,4.2,.7,.5]],P.verd);
    /* the crack, blue light bleeding from it; a chip out of the lip */
    const K=[1.6,11.4,.6,9,1.5,7.4,.5,5.4,1.1,3.6];c.beginPath();c.moveTo(K[0],K[1]);for(let i=2;i<K.length;i+=2)c.lineTo(K[i],K[i+1]);rl_S(c,OUT,1.5);rl_S(c,'#bfe8ff',.6);glow(c,1,7.4,5,P.gRGB,.5)}
  c.beginPath();c.ellipse(0,11.5,4.5,1.25,0,0,TAU);fs(c,P.mouth,OUT,.9);
  glow(c,0,12.4,6+fl*6,P.gRGB,.34+fl*.3);c.beginPath();c.ellipse(0,11.7,3.2,.72,0,0,TAU);rl_F(c,`rgba(200,236,255,${.7+fl*.3})`);
  ell(c,cl,12.6,1.05,1.05);fs(c,P.brzD,OUT,.7);
  if(D){c.beginPath();c.moveTo(3.1,11.5);c.lineTo(3.7,10.4);c.lineTo(4.4,11.5);c.closePath();rl_F(c,'#1a1420');
    /* the bony fingers wrapped round the crown, in front */
    rl_lines(c,[-1.4,.8,-2,2.8,-.5,1.2,-.7,3.2,.6,1.2,.8,3.2,1.5,.8,2.1,2.7],OUT,1.6);rl_lines(c,[-1.4,.8,-2,2.8,-.5,1.2,-.7,3.2,.6,1.2,.8,3.2,1.5,.8,2.1,2.7],P.bone,.8)}}

/* rings of pale blue sound off the bell's mouth (x,y): p 0..1 their age */
function kp_rings(c,x,y,p,D){if(p<=0||p>=1.6)return;c.save();c.globalCompositeOperation='lighter';
  for(let i=0;i<3;i++){const q=p-i*.24;if(q<=0||q>=1)continue;const r=5+q*30,al=(1-q)*(1-q);c.beginPath();c.ellipse(x,y,r,r*.8,0,0,TAU);
    c.strokeStyle=`rgba(120,190,255,${al*.35})`;c.lineWidth=4.6*(1-q)+1.2;c.stroke();c.strokeStyle=`rgba(225,245,255,${al*.9})`;c.lineWidth=1.5*(1-q)+.5;c.stroke()}
  c.restore()}

/* the barrow opening under him and the light swirling up (the skill): pass 0 behind him, pass 1 in front */
function kp_skillFx(c,P,e,t,pass){if(e<=.01)return;
  if(pass===0){glow(c,0,-6,40*e,P.gRGB,.4*e);
    c.beginPath();c.ellipse(0,0,25*e,7.4*e,0,0,TAU);rl_F(c,P.D?'rgba(4,2,10,.85)':'rgba(16,14,32,.7)');
    c.save();c.globalCompositeOperation='lighter';c.beginPath();c.ellipse(0,0,25*e,7.4*e,0,0,TAU);c.strokeStyle=`rgba(150,215,255,${.7*e})`;c.lineWidth=2.2;c.stroke();
    /* beams of light up out of the ground */
    c.beginPath();for(let i=0;i<7;i++){const x=(i-3)*6.4*e,h=(30+22*Math.sin(t*3.1+i*1.7))*e;c.moveTo(x,-1);c.lineTo(x*1.15,-h)}c.strokeStyle=`rgba(150,215,255,${.16*e})`;c.lineWidth=4;c.stroke();c.strokeStyle=`rgba(220,245,255,${.3*e})`;c.lineWidth=1.1;c.stroke();c.restore()}
  /* two ribbons of light winding up round him: the back halves behind, the front halves before */
  c.save();c.globalCompositeOperation='lighter';c.beginPath();
  for(let j=0;j<2;j++){let on=false;for(let i=0;i<=22;i++){const s=i/22,th=t*2.6+j*Math.PI+s*6.4,R=(17-s*5)*(.6+.4*e),x=Math.cos(th)*R,y=-2-s*74*e+Math.sin(th)*3.4,fr=Math.sin(th)>0;
      if(fr===(pass===1)){if(on)c.lineTo(x,y);else{c.moveTo(x,y);on=true}}else on=false}}
  c.strokeStyle=`rgba(130,200,255,${.16*e})`;c.lineWidth=3.2;c.stroke();c.strokeStyle=`rgba(230,248,255,${.45*e})`;c.lineWidth=.9;c.stroke();
  if(pass===1){c.beginPath();for(let i=0;i<9;i++){const u=(t*.45+i/9)%1,x=Math.sin(i*2.3+t)*16*(1-u*.4),y=-u*80*e;c.moveTo(x+1,y);c.arc(x,y,1.1*(1-u)+.3,0,TAU)}c.fillStyle=`rgba(220,245,255,${.8*e})`;c.fill()}
  c.restore()}

/* rank 3: three blue wisps orbiting him slowly; front 0 the ones behind, 1 the ones before */
function kp_wisps(c,P,t,front){for(let i=0;i<3;i++){const th=t*.8+i*TAU/3,s=Math.sin(th);if((s>0)!==!!front)continue;
  const x=Math.cos(th)*19,y=-37+s*4.5+Math.sin(t*2.1+i*2)*2.2,sc=.85+s*.15,dir=s>0?1:-1;
  glow(c,x,y,9*sc,P.gRGB,.55);
  c.beginPath();c.moveTo(x-2.2*sc,y+.6);c.quadraticCurveTo(x-2*sc,y-2.6*sc,x,y-3.2*sc);c.quadraticCurveTo(x+2.2*sc,y-2.4*sc,x+2.2*sc,y+.4);
  c.quadraticCurveTo(x+1.6*sc,y+2.6*sc,x+dir*5.6*sc,y+3.6*sc+Math.sin(t*5+i)*1);c.quadraticCurveTo(x-1.8*sc,y+2.4*sc,x-2.2*sc,y+.6);c.closePath();rl_F(c,'rgba(190,230,255,.85)');
  rl_ells(c,[[x-.8*sc,y-.6,.45*sc,.6*sc],[x+.9*sc,y-.6,.45*sc,.6*sc]],'#1b2a4a')}}

/* the hood and the face in it (local: the head's centre), with the beard; mo = the mouth open (singing) */
function kp_head(c,P,D,rank,t,mo){
  /* the hood: deep, its point falling back */
  c.beginPath();c.moveTo(6.8,5.8);c.quadraticCurveTo(9.9,1.4,9.3,-4.4);c.quadraticCurveTo(8.6,-11.2,1.4,-11.9);c.quadraticCurveTo(-4.2,-12.4,-8.2,-11);c.quadraticCurveTo(-8.6,-8.4,-9.6,-5.8);
  c.quadraticCurveTo(-11,-.6,-9.9,5.4);c.quadraticCurveTo(-6,8.9,.6,8.6);c.quadraticCurveTo(4.6,8.2,6.8,5.8);c.closePath();fs(c,P.mantle,OUT,1.4);
  c.beginPath();c.moveTo(1.4,-11.9);c.quadraticCurveTo(8.6,-11.2,9.3,-4.4);c.quadraticCurveTo(9.9,1.4,6.8,5.8);c.lineTo(4.4,7);c.quadraticCurveTo(6.4,-3,1.4,-11.9);c.closePath();rl_F(c,D?'rgba(0,0,0,.3)':'rgba(25,15,60,.24)');
  rl_lines(c,[-3,-10.6,-6.8,1.4,.2,-10.8,-2.6,-4,-6.2,3.8,-1.4,7.4],P.mantleD,.9);rl_lines(c,[-7.4,-9.6,-9.4,-1],P.mantleL,1.1);
  if(D){c.beginPath();c.moveTo(-9.9,5.4);c.lineTo(-10.6,8.2);c.lineTo(-8.6,6.6);c.lineTo(-8,9.4);c.lineTo(-6.4,7.6);c.closePath();fs(c,P.mantle,OUT,1);rl_ells(c,[[-5.4,-6.6,.9,1.3]],'#07050a')}
  /* the opening: dark; the face deep in it */
  const op=()=>{c.beginPath();c.moveTo(8.9,-5.7);c.quadraticCurveTo(2.6,-7.5,1.6,-1.6);c.quadraticCurveTo(1.4,4.2,6.4,5.9);c.quadraticCurveTo(9.6,1.4,8.9,-5.7);c.closePath()};
  op();rl_F(c,P.hoodIn);
  c.save();op();c.clip();
  if(D){/* a gaunt grey mask: hollow cheeks, a thin mouth, cracks */
    c.beginPath();c.moveTo(3.2,-6.4);c.quadraticCurveTo(7.8,-6.8,8.4,-3);c.lineTo(9.4,0);c.lineTo(8.2,.8);c.quadraticCurveTo(8.6,3.8,6.8,6.2);c.lineTo(3.2,6.6);c.closePath();rl_F(c,P.skinS);
    c.beginPath();c.moveTo(4.6,-.4);c.quadraticCurveTo(6.6,1.2,6.2,3.6);c.quadraticCurveTo(4.8,2.4,4.2,.6);c.closePath();rl_F(c,'rgba(0,0,0,.45)');
    rl_lines(c,[8.3,-2.8,9.3,-.1,6.6,-4.4,7.6,-4.6],P.skinL,.7);rl_lines(c,[6,4.6,8.2,4.2,3.6,-5.6,4.6,-3.8,4.6,-3.8,4,-2.6],'#2a2c34',.6)}
  else{c.beginPath();c.moveTo(3.2,-6.2);c.quadraticCurveTo(7.6,-6.6,8.2,-3);c.lineTo(10.2,.2);c.lineTo(8.2,.9);c.quadraticCurveTo(8.6,3.6,6.8,6);c.lineTo(3,6.4);c.closePath();rl_F(c,P.skinS);
    rl_lines(c,[8.3,-2.6,9.9,0,5.9,-.4,7.3,0],P.skinL,.75)}
  c.beginPath();c.moveTo(1,-8);c.lineTo(10.4,-8);c.lineTo(10.4,-3.9);c.quadraticCurveTo(5.6,-3.3,1,-1);c.closePath();rl_F(c,'rgba(16,10,26,.5)');
  c.restore();
  /* the eyes: faint ghost-blue (burning in the dark) */
  {const f=D?.8+.2*Math.sin(t*7):.85+.15*Math.sin(t*1.3);glow(c,5.2,-2.4,D?8:6.5,P.gRGB,D?.9*f:.6*f);
    rl_ells(c,D?[[6.3,-2.6,1.15,.85],[4,-2.4,.9,.75]]:[[6.3,-2.5,.95,.6],[4.05,-2.35,.7,.52]],P.eye);
    if(D){c.save();c.globalCompositeOperation='lighter';c.beginPath();c.moveTo(5.4,-3);c.quadraticCurveTo(6.4,-6,4.6,-8.4-Math.sin(t*6)*.8);c.quadraticCurveTo(7.4,-5.6,7.2,-2.8);c.closePath();rl_F(c,'rgba(120,200,255,.55)');c.restore()}}
  /* the beard: long, white-streaked, out of the hood's shadow (lank and grey in the dark) */
  c.beginPath();c.moveTo(2.4,2.4);c.quadraticCurveTo(5.4,.6,9,1.3);c.quadraticCurveTo(10.1,4.8,8.1,8.2);
  if(D){c.lineTo(7.4,13.6);c.lineTo(6.4,10.4);c.lineTo(5,17.2);c.lineTo(4.2,11.6);c.lineTo(2.8,14.4);c.lineTo(1.8,9.4)}else{c.quadraticCurveTo(6.9,12.6,4.8,16.6);c.quadraticCurveTo(3.8,12.2,1.8,9.4)}
  c.quadraticCurveTo(.4,5.6,2.4,2.4);c.closePath();fs(c,P.beard,OUT,1.1);
  c.beginPath();c.moveTo(6.4,2.2);c.quadraticCurveTo(9.2,3.2,8.1,8.2);c.quadraticCurveTo(6.9,12.6,4.8,16.6);c.quadraticCurveTo(5.4,9.4,6.4,2.2);c.closePath();rl_F(c,D?'rgba(0,0,0,.3)':'rgba(70,60,80,.22)');
  rl_lines(c,[4,4,4.4,12.6,6.8,3.2,6.9,10.8,2.8,6,3.4,10.6],P.beardD,.75);rl_lines(c,[5.3,2.8,5.4,14.2,7.9,3.4,7.6,7.6,3.4,3.6,3.2,7.2],P.beardW,.7);
  if(mo>.05){c.beginPath();c.ellipse(7.6,4,.5+.7*mo,.4+1.5*mo,0,0,TAU);rl_F(c,'#1a0e14')}
  c.beginPath();c.moveTo(6,1.7);c.quadraticCurveTo(8.6,.4,10,2.7);c.quadraticCurveTo(8.3,2.1,6.6,3.3);c.closePath();fs(c,P.beard,OUT,.8);
  /* the cowl's rolled edge round the opening catches the light; silver piping from rank 2 */
  c.beginPath();c.moveTo(8.9,-5.7);c.quadraticCurveTo(2.6,-7.5,1.6,-1.6);c.quadraticCurveTo(1.4,4.2,6.4,5.9);rl_S(c,P.mantleL,1.3);
  if(rank>=2){c.beginPath();c.moveTo(6.8,5.8);c.quadraticCurveTo(9.9,1.4,9.3,-4.4);c.quadraticCurveTo(8.6,-11.2,1.4,-11.9);rl_S(c,OUT,2.6);rl_S(c,P.trim,1.3);
    rl_ells(c,[[9.6,-1,.45],[8.8,-6.8,.45],[6.2,-10.4,.45]],P.trimD)}
  /* rank 3: a silver circlet over the hood with antler tines, a blue stone at the brow */
  if(rank>=3){c.beginPath();c.moveTo(-9.6,-4.6);c.quadraticCurveTo(-1.2,-10.4,9.4,-5.6);rl_S(c,OUT,3.4);rl_S(c,D?'#3a3644':P.trim,1.9);
    c.beginPath();c.moveTo(-8.6,-5.6);c.quadraticCurveTo(-2,-9.6,4,-8.6);rl_S(c,D?'#6a6478':'#ffffff',.6);
    const T=[];for(const q of[[-5.6,-7.8,1],[-.8,-8.9,1.15],[4.4,-8.3,1]]){const x=q[0],y=q[1],s=q[2];T.push(x,y,x-1.2*s,y-4.6*s,x-1.2*s,y-4.6*s,x-3*s,y-6.6*s,x-.9*s,y-3*s,x+1.5*s,y-4.6*s,x-1.1*s,y-4*s,x+.2*s,y-6.8*s)}
    rl_lines(c,T,OUT,2.5);rl_lines(c,T,D?BONE2:P.trim,1.2);
    glow(c,8.2,-6,5,P.gRGB,.7);ell(c,8.2,-6,1.3,1.3);fs(c,P.ghost,OUT,.8)}}

/* ================= Brother Osric ================= */
HERO_ART.keeper=function(c,a,k,t,o){o=o||{};a=a||0;k=clamp(k||0,0,1);t=t||0;
  const rank=o.rank||1,D=!!DEAD,P=D?KP_D:KP_L,es=rl_e(clamp((o.sk||0)*1.6,0,1)),Q=kp_pose(a,t),sho=Q.sho,hip=Q.hip;
  /* the base pose: leaning on the staff, or walking with it (it plants and the body passes it, then it lifts and goes forward) */
  let Fo,Hb,lnb,bsb,Fw=null;
  if(Q.walk){const u=((a/TAU+.1)%1+1)%1;if(u<.62)Fo=[lerp(23,8,u/.62),0];else{const v=(u-.62)/.38;Fo=[lerp(8,23,rl_e(v)),-Math.sin(v*Math.PI)*4.4]}
    Hb=[15.8+(Fo[0]-15.5)*.3,-41.6+Q.bob];lnb=1.4;bsb=Math.sin(TAU*(u-.45))*.46;Fw=[1.6-Q.sw*2.6,-27.4+Q.bob]}
  else{Fo=[18.4,0];Hb=[16,-41.2+Q.bob*.6];lnb=.8+Math.sin(t*2.2)*.15;bsb=Math.sin(t*1.5)*.12+Math.sin(t*.63)*.07}
  const ab=Math.atan2(Hb[1]-Fo[1],Hb[0]-Fo[0]),sb=Math.hypot(Hb[0]-Fo[0],Hb[1]-Fo[1]);
  /* the attack: [k, near hand x,y, the staff's angle, lean, the bell's swing]: lifted and drawn back, swung, the ring at .45, recovered */
  const V=k>0?my_key(k,[[0,Hb[0],Hb[1],ab,lnb,bsb],[.3,15.2,-49.8,-1.92,-1.2,.32],[.37,15.8,-50.6,-1.74,-.4,-.55],[.45,18.8,-45,-.98,2.4,1.18],[.58,18.2,-44.4,-1.12,2,.45],[.74,17.2,-43.4,-1.36,1.4,-.32],[.88,16.4,-42.4,-1.52,1,.12],[1,Hb[0],Hb[1],ab,lnb,bsb]]):[Hb[0],Hb[1],ab,lnb,bsb];
  let s=k>0&&k<1?lerp(sb,41,Math.min(1,Math.sin(k*Math.PI)*3)):sb;
  /* the skill: the staff held high before him, the bell ringing */
  if(es>0){const S=[19.6,-58.4,-1.46,-1.2,Math.sin(t*8)*.55];for(let i=0;i<5;i++)V[i]=lerp(V[i],S[i],es);s=lerp(s,40,es)}
  /* the quick skill (o.q, Grasping dead): the staff lifted, then driven down into the ground before him; the bell rings once */
  const qq=clamp(o.q||0,0,1);
  if(qq>0){const Kq=my_key(qq,[[0,V[0],V[1],V[2],V[3],V[4],s],[.45,16.6,-48.6,-1.6,-.6,-.45,41],[.8,19.8,-37.6,-1.79,2.8,.95,39.96],[1,19.8,-37.6,-1.79,2.8,.55,39.96]]);for(let i=0;i<5;i++)V[i]=Kq[i];s=Kq[5]}
  const ln=V[3],ang=V[2],bs=V[4],ca=Math.cos(ang),sa=Math.sin(ang),lift=es*2.2,SN=[-.2+ln,sho+1.6-lift],SF=[3.4+ln,sho+.2-lift],H=my_reach(SN[0],SN[1],V[0],V[1],21.3);
  /* the far hand: on the staff below the near one (leaning and through the swing), at the belt while he walks, raised open in the skill */
  let F0=Fw&&k<=0&&qq<=0?Fw:[H[0]-ca*9,H[1]-sa*9];F0=[lerp(F0[0],-12.6,es),lerp(F0[1],-62.4,es)];const F=my_reach(SF[0],SF[1],F0[0],F0[1],21),palm=es;
  const ring=Math.max(k>.4?(k-.42)/.58*1.7:0,qq>.62?(qq-.62)/.38*.8:0),flash=Math.max(k>.4&&k<.62?1-Math.abs(k-.47)/.15:0,es*(.5+.5*Math.sin(t*8)),qq>.7?(qq-.7)/.3:0);
  const hx=2.2+ln,hy=sho-8-lift*.4,tilt=-.17*es+.06*Math.sin(clamp((k-.3)/.45,0,1)*Math.PI)+.1*qq,mo=Math.max(es*(.7+.3*Math.sin(t*5)),k>.4&&k<.6?.35:0,qq>.7?.45:0);
  c.save();c.lineCap='round';c.lineJoin='round';
  if(es>0)kp_skillFx(c,P,es,t,0);
  if(rank>=3)kp_wisps(c,P,t,0);
  /* rank 3: a long cloak behind him to the calves, edged in silver, its lining at the hem */
  if(rank>=3){const fl=Q.fl,bx=-18.4-fl*2.6,by=-4.4;c.beginPath();c.moveTo(-3+ln,sho-1.2);c.quadraticCurveTo(-12+ln,sho+2,-14+ln*.5,hip-4);c.quadraticCurveTo(-16.2-fl,hip+8,bx,by);
    if(D){for(let i=1;i<=5;i++)c.lineTo(lerp(bx,-3.4-fl*.4,i/5),by+(i%2?3.4:-.2)+i*.2)}else c.quadraticCurveTo(-9,by+2.6,-3.4-fl*.4,by+1);c.lineTo(0,hip);c.lineTo(2+ln,sho);c.closePath();fs(c,P.mantle,OUT,1.5);
    if(!D){c.beginPath();c.moveTo(bx,by);c.quadraticCurveTo(-9,by+2.6,-3.4-fl*.4,by+1);c.lineTo(-3.8-fl*.4,by-2.2);c.quadraticCurveTo(-9.4,by-.6,bx+.8,by-3.2);c.closePath();rl_F(c,P.lining)}
    c.beginPath();c.moveTo(-12.4+ln*.6,sho+5);c.quadraticCurveTo(-14.4+ln*.4,hip,-16.2-fl,hip+9);c.lineTo(bx+.8,by-3);c.quadraticCurveTo(-9.4,by-.6,-3.8-fl*.4,by-2.2);rl_S(c,OUT,2.8);rl_S(c,D?P.trimD:P.trim,1.4);
    c.save();c.setLineDash([.6,1.6]);c.translate(1.3,-.6);rl_S(c,P.trimD,.8);c.restore();
    rl_lines(c,[-7.6+ln,sho+4,-11.6-fl,hip+6,-5+ln*.6,sho+8,-8-fl*.8,by-3,-10.4+ln*.5,sho+3,-14.4-fl*1.6,by-4],P.mantleD,1);rl_lines(c,[-9.6+ln,sho+1.4,-12.4+ln*.5,hip-6],P.mantleL,1)}
  /* the far arm behind him: on the staff, at his belt, or raised open-handed in the skill */
  {const E=rl_ik(SF[0],SF[1],F[0],F[1],11.2,10.4,es>.5?.3:-.3,1);c.beginPath();c.moveTo(SF[0],SF[1]);c.lineTo(E[0],E[1]);rl_S(c,OUT,6.4);rl_S(c,P.habitD,4.2);
    kp_sleeve(c,E,F,P.habitD,D?'#0a080c':'#7d7262',D?P.boneD:P.skinL);
    if(palm>.4){const an=Math.atan2(F[1]-E[1],F[0]-E[0]),ca2=Math.cos(an),sa2=Math.sin(an);glow(c,F[0]+ca2*2.4,F[1]+sa2*2.4,6+flash*3,P.gRGB,.2+.25*flash);
      c.beginPath();for(const f of[-.8,-.27,.25,.75]){const fa=an+f*.5;c.moveTo(F[0]+ca2*1.2,F[1]+sa2*1.2);c.lineTo(F[0]+Math.cos(fa)*4.6,F[1]+Math.sin(fa)*4.6)}c.moveTo(F[0]-sa2*1.6,F[1]+ca2*1.6);c.lineTo(F[0]-sa2*3.4+ca2*1.4,F[1]+ca2*3.4+sa2*1.4);rl_S(c,OUT,2.3);rl_S(c,D?P.bone:P.skinL,1.1);
      ell(c,F[0]+ca2*.6,F[1]+sa2*.6,2,2.1);fs(c,D?P.bone:P.skinL,OUT,1)}
    else{ell(c,F[0],F[1],2.2,2.1);fs(c,D?P.boneD:P.skinS,OUT,1)}}
  /* the legs (hidden but for the shins when he strides) and the wrapped feet in sandals */
  my_legs(c,Q,P.leg,3.8);
  c.beginPath();for(const b of Q.B){const fx=b[0],fy=b[1];c.moveTo(fx-2.7,fy-4.6);c.lineTo(fx+1.5,fy-4.8);c.lineTo(fx+2.2,fy-2.5);c.quadraticCurveTo(fx+5.8,fy-2.3,fx+6.3,fy-.6);c.lineTo(fx-2.9,fy);c.closePath()}fs(c,P.wrap,OUT,1.2);
  {const L=[],S=[];for(const b of Q.B){const fx=b[0],fy=b[1];L.push(fx-3.1,fy+.2,fx+6.4,fy+.2);S.push(fx-1.8,fy-4.2,fx+2.8,fy-.6,fx+.6,fy-4.4,fx-1.2,fy-.4,fx+3.4,fy-2.6,fx+5,fy-.4)}
    rl_lines(c,L,OUT,2.6);rl_lines(c,L,P.sole,1.3);rl_lines(c,S,P.sole,.85);
    const W=[];for(const b of Q.B)W.push(b[0]-2.4,b[1]-3,b[0]+1.4,b[1]-3.6);rl_lines(c,W,P.wrapD,.7)}
  /* the habit to the ankles: the hem pushed by the striding foot, worn (torn in the dark) */
  {const hy=-4.6,bk=Math.min(Q.B[0][0],Q.B[1][0]),fr=Math.max(Q.B[0][0],Q.B[1][0]),BX=Math.min(-9,bk-5.4)-Q.fl*1.1,FX=Math.max(8.8,fr+5.2)-Q.fl*.4,n=10,hem=[];
    const wob=[0,.5,-.2,.6,0,.4,-.3,.5,.1,.3,0];
    for(let i=0;i<=n;i++){const u=i/n;let y=hy+Math.sin(u*Math.PI)*.7;if(D&&i>0&&i<n)y+=i%2?3.6:-.6;else y+=wob[i];hem.push(lerp(BX,FX,u),y)}
    c.beginPath();c.moveTo(-6.4+ln,sho+1.2);c.quadraticCurveTo(-8.2+ln*.7,sho+12,-7.6+ln*.4,hip-1);c.quadraticCurveTo(-8.6,hip+9,BX,hem[1]);
    for(let i=2;i<hem.length;i+=2)c.lineTo(hem[i],hem[i+1]);
    c.quadraticCurveTo(8.6+ln*.4,hip+6,7+ln*.4,hip-1);c.quadraticCurveTo(8.2+ln*.7,sho+10,6.4+ln,sho+1.4);c.quadraticCurveTo(ln,sho-1.3,-6.4+ln,sho+1.2);c.closePath();fs(c,P.habit,OUT,1.5);
    /* the hem's band and its running stitch */
    c.beginPath();c.moveTo(hem[0],hem[1]);for(let i=2;i<hem.length;i+=2)c.lineTo(hem[i],hem[i+1]);for(let i=hem.length-2;i>=0;i-=2)c.lineTo(hem[i]+(i===0?.8:i===hem.length-2?-.8:0),Math.min(hem[i+1],hy+.4)-2.6);c.closePath();rl_F(c,P.hemB);
    c.save();c.setLineDash([.9,.8]);c.beginPath();c.moveTo(BX+1.2,hy-3.4);c.lineTo(FX-1.2,hy-3.4);rl_S(c,P.stitch,.6);c.restore();
    /* the shade on his right side, the folds falling from the belt, the lit edge on the left */
    c.beginPath();c.moveTo(2.6+ln,sho+.4);c.quadraticCurveTo(6.6+ln,sho+.6,6.4+ln,sho+1.4);c.quadraticCurveTo(8.2+ln*.7,sho+10,7+ln*.4,hip-1);c.quadraticCurveTo(8.6+ln*.4,hip+6,FX,hem[hem.length-1]);
    for(let i=hem.length-4;i>=0&&hem[i]>4.2;i-=2)c.lineTo(hem[i],hem[i+1]);c.lineTo(3.8,hy+.4);c.quadraticCurveTo(3.2+ln*.3,hip+2,3.4+ln*.6,hip-6);c.closePath();rl_F(c,D?'rgba(0,0,0,.3)':'rgba(70,55,40,.2)');
    rl_polys(c,[[-3.4+ln*.3,hip,-5.6-Q.fl*.6,hy-1.2,-3.8-Q.fl*.6,hy-1],[1.4+ln*.3,hip+1,1.6-Q.fl*.4,hy-1.2,3.4-Q.fl*.4,hy-1.1]],D?'rgba(0,0,0,.25)':'rgba(110,90,60,.16)');
    rl_lines(c,[-5+ln*.4,hip-1,-6.8-Q.fl*.7,hy-1.8,-1.8+ln*.3,hip+.6,-2.8-Q.fl*.5,hy-1.6,2.2+ln*.3,hip+.6,3.4-Q.fl*.3,hy-1.6,5.4+ln*.4,hip,7.6-Q.fl*.2,hy-2.2,-4.2+ln,sho+4,-5.2+ln*.6,hip-5,4.2+ln,sho+3,5+ln*.6,hip-5],P.habitD,.9);
    rl_lines(c,[-6.8+ln,sho+3,-7.5+ln*.5,hip-2,-7.9+ln*.3,hip+2,BX+1.4,hy-2.4],P.habitL,1.1);
    /* a sewn patch on the skirt; holes and shroud-stitches in the dark */
    rr(c,-7,-15.6,3.6,4,.6);fs(c,P.patch,P.stitch,.7);c.save();c.setLineDash([.7,.7]);rr(c,-6.5,-15.1,2.6,3,.4);rl_S(c,P.stitch,.5);c.restore();
    if(D){rl_ells(c,[[3.4,-12,1.2,1.7],[-3,-8.6,.9,1.3],[5.6,-31,.8,1.1]],'#060408');rl_lines(c,[-1,-36,1.6,-35,-1.2,-33,1.4,-32.2,-1,-30.2,1.2,-29.6],P.stitch,.6)}}
  /* the scapular: a violet panel down the front, a barrow stitched on it (silver from rank 2) */
  {const fl=Q.fl,yb=-10.6;c.beginPath();c.moveTo(-2.4+ln,sho+.6);c.lineTo(3.6+ln,sho+.6);c.lineTo(3.8+ln*.5,hip-2);c.lineTo(4.3-fl*.4,yb-.4);
    if(D){c.lineTo(3,yb+2.6);c.lineTo(1.8,yb-.2);c.lineTo(.4,yb+3.4);c.lineTo(-1,yb);c.lineTo(-2,yb+2.2)}c.lineTo(-3-fl*.5,yb);c.lineTo(-2.6+ln*.5,hip-2);c.closePath();fs(c,P.mantle,OUT,1.2);
    c.beginPath();c.moveTo(1.7+ln,sho+.6);c.lineTo(3.6+ln,sho+.6);c.lineTo(3.8+ln*.5,hip-2);c.lineTo(4.3-fl*.4,yb-.4);c.lineTo(2.1-fl*.45,yb-.2);c.closePath();rl_F(c,D?'rgba(0,0,0,.3)':'rgba(20,10,50,.25)');
    rl_lines(c,[-1.6+ln,sho+2,-2.2+ln*.5,yb-1.4],P.mantleL,.9);
    if(rank>=2){rl_lines(c,[-2.5+ln*.5,hip-1,-3-fl*.5,yb-.4,-3-fl*.5,yb-.4,4.3-fl*.4,yb-.8,4.3-fl*.4,yb-.8,3.9+ln*.5,hip-1],P.trim,.9)}
    else{c.save();c.setLineDash([.8,.7]);c.beginPath();c.moveTo(-2.4-fl*.5,yb-1.4);c.lineTo(3.7-fl*.4,yb-1.6);rl_S(c,P.ghost,.5);c.restore()}
    const ex=.6-fl*.3,ey=-17.6;c.beginPath();c.moveTo(ex-2.6,ey+1.6);c.quadraticCurveTo(ex,ey-3.6,ex+2.6,ey+1.6);c.moveTo(ex-.9,ey+1.6);c.lineTo(ex-.9,ey);c.quadraticCurveTo(ex,ey-1.2,ex+.9,ey);c.lineTo(ex+.9,ey+1.6);
    rl_S(c,rank>=2?P.trim:D?BONE2:'#cfc6e8',.8)}
  /* the belt: a rope with its knot and three-knotted cords (a chain in the dark), bone charms, the rosary of knuckle bones, the girdle book */
  {const by=hip-4.6,x0=-8+ln*.4,x1=7.4+ln*.4,cx=ln*.4,BL=kp_q(x0,by,cx,by+2,x1,by-.2,10),fl=Q.fl;
    /* the girdle book on its strap at the back hip */
    c.save();c.translate(-10.3+ln*.3,by+6.6);c.rotate(.22+fl*.08);rl_lines(c,[2.4,-6.6,.6,-2.6],OUT,2.2);rl_lines(c,[2.4,-6.6,.6,-2.6],P.bookD,1);
      rr(c,-2.4,-2.8,4.8,5.8,.8);fs(c,P.book,OUT,1.1);rr(c,1.5,-2.2,1,4.6,.3);rl_F(c,P.page);rl_lines(c,[-1.6,-2.2,-1.6,2.4],P.bookD,.8);
      ell(c,2.3,.3,.9,.9);fs(c,P.brz,OUT,.6);if(!D)rl_lines(c,[-2,-2.2,0,-2.2],'rgba(255,230,200,.35)',.6);c.restore();
    /* the cords from the knot */
    const kx=-3.2+ln*.4,ky=by+1.5,C=[kx-.2,ky+.6,kx-1.4-fl*.9,-9.4,kx+.6,ky+.6,kx+1.2-fl*.6,-12.2];
    if(D){kp_chain(c,P,kp_q(kx,ky,kx-1-fl,ky+8,kx-1.4-fl*.9,-10,5))}
    else{rl_lines(c,C,OUT,2.6);rl_lines(c,C,P.rope,1.3);
      const kn=[];for(const u of[.45,.75,1])kn.push([lerp(C[0],C[2],u),lerp(C[1],C[3],u),1,.8],[lerp(C[4],C[6],u),lerp(C[5],C[7],u),1,.8]);rl_ells(c,kn,P.rope,OUT,.7)}
    if(D){kp_chain(c,P,BL)}else{c.beginPath();c.moveTo(BL[0],BL[1]);for(let i=2;i<BL.length;i+=2)c.lineTo(BL[i],BL[i+1]);rl_S(c,OUT,3.8);rl_S(c,P.rope,2.2);
      const tw=[];for(let i=0;i+3<BL.length;i+=2){const x=(BL[i]+BL[i+2])/2,y=(BL[i+1]+BL[i+3])/2;tw.push(x-.5,y-.8,x+.5,y+.8)}rl_lines(c,tw,P.ropeD,.6)}
    ell(c,kx,ky,1.8,1.5);fs(c,D?P.chain:P.rope,OUT,1);
    /* a finger bone and a bone token on strings at the hip */
    const fb=[-6.4+ln*.4,by+1,-6.9-fl*.6,by+4.6];rl_lines(c,fb.concat([-5+ln*.4,by+1.2,-5.2-fl*.5,by+3.4]),OUT,.8);
    c.beginPath();rl_ml(c,-6.9-fl*.6,by+4.8,-7.4-fl*.7,by+8.2);rl_S(c,OUT,2.6);rl_S(c,P.bone,1.4);rl_ells(c,[[-5.2-fl*.5,by+4.4,1.2,1.1]],P.bone,OUT,.8);rl_ells(c,[[-5.2-fl*.5,by+4.4,.35]],P.boneD);
    /* the rosary: a loop of knuckle bones from the belt, a little skull at its foot */
    const R=kp_q(4.4+ln*.4,by+.8,5.4-fl*1.6,by+15,7.2+ln*.4,by+.2,8),beads=[];c.beginPath();c.moveTo(R[0],R[1]);for(let i=2;i<R.length;i+=2)c.lineTo(R[i],R[i+1]);rl_S(c,OUT,.9);
    for(let i=2;i<R.length-2;i+=2)beads.push([R[i],R[i+1],1.05,.78,Math.atan2(R[i+3]-R[i-1],R[i+2]-R[i-2])]);rl_ells(c,beads,P.bone,OUT,.65);
    const lo=R[8],ly=R[9];rl_lines(c,[lo,ly,lo-.2-fl*.3,ly+1.6],OUT,.8);ell(c,lo-.2-fl*.3,ly+3,1.6,1.45);fs(c,P.bone,OUT,.8);rl_ells(c,[[lo-.9-fl*.3,ly+2.9,.45,.5],[lo+.4-fl*.3,ly+2.9,.45,.5]],D?'#4ab0ff':'#3a2e2a');rl_lines(c,[lo-.8-fl*.3,ly+4.2,lo+.4-fl*.3,ly+4.2],P.boneD,.5)}
  /* rank 3: a high collar behind the hood, edged in silver */
  if(rank>=3){c.beginPath();c.moveTo(-4+ln,sho+.4);c.quadraticCurveTo(-8.8+ln,sho-4,-10+ln,sho-11.6);c.quadraticCurveTo(-7.2+ln,sho-9.6,-4.6+ln,sho-12.6);c.quadraticCurveTo(-3.2+ln,sho-6,-.4+ln,sho-1.4);c.closePath();fs(c,P.mantle,OUT,1.3);
    c.beginPath();c.moveTo(-10+ln,sho-11.6);c.quadraticCurveTo(-7.2+ln,sho-9.6,-4.6+ln,sho-12.6);rl_S(c,P.trim,1.3);rl_lines(c,[-7.4+ln,sho-1.4,-8.4+ln,sho-9],P.mantleD,.9)}
  /* the shoulder cape: its hem moving; silver from rank 2; torn in the dark */
  const cw=Q.walk?Q.fl*.9:Math.sin(t*1.9)*.55+Math.sin(t*3.1)*.2,cL=rank>=3?1.12:1;
  kp_capePath(c,ln,sho,cL,cw);fs(c,P.mantle,OUT,1.4);
  {const x=ln,y=sho;c.beginPath();c.moveTo(x+2,y-2.1);c.quadraticCurveTo(x+6,y-1.6,x+6,y-1.4);c.quadraticCurveTo(x+9,y+.8,x+9,y+7.8*cL-cw*.5);c.quadraticCurveTo(x+6.4,y+10.2*cL,x+3.2,y+10.6*cL-cw*.4);c.quadraticCurveTo(x+4.2,y+4,x+2,y-2.1);c.closePath();rl_F(c,D?'rgba(0,0,0,.3)':'rgba(20,10,50,.25)');
    rl_lines(c,[x-5.4,y+1,x-6.8,y+8.8*cL+cw*.6,x-2.2,y+.4,x-2.6,y+10*cL,x+3.2,y+1.4,x+4.8,y+9.8*cL],P.mantleD,.9);rl_lines(c,[x-3.6,y-1,x-7.8,y+3],P.mantleL,1.1);
    if(rank>=2){c.beginPath();c.moveTo(x-9.3,y+7.6*cL+cw);c.quadraticCurveTo(x-4.4,y+11.2*cL+cw*.6,x+.4,y+10.6*cL-cw*.4);c.quadraticCurveTo(x+5.2,y+10.4*cL+cw*.5,x+9,y+7.8*cL-cw*.5);
      c.save();c.translate(0,-1);rl_S(c,OUT,2.8);rl_S(c,P.trim,1.4);c.setLineDash([.5,1.2]);c.translate(0,-1.5);rl_S(c,P.trim,.8);c.restore()}
    if(D){const Tn=[];for(let i=0;i<5;i++){const u=.1+i*.2,xx=lerp(x-8.8,x+8.6,u),yy=y+(10.2+Math.sin(u*Math.PI)*1)*cL;Tn.push([xx-1.4,yy-.6,xx,yy+3+((i*7)%3),xx+1.4,yy-.6])}rl_polys(c,Tn,P.mantle,OUT,1)}
    /* the bronze clasp at the throat */
    ell(c,x+5.8,y+.6,1.7,1.7);fs(c,P.brz,OUT,1);rl_ells(c,[[x+5.4,y+.2,.55]],P.brzL);if(rank>=3){glow(c,x+5.8,y+.6,5,P.gRGB,.5);ell(c,x+5.8,y+.6,.8,.8);fs(c,P.ghost,null)}
}
  /* rank 2: a stole of bone charms hanging from the neck either side of the scapular */
  if(rank>=2){const sw=Q.fl*.5,S=[[-4+ln,sho+.4,-4.4-sw,-15.4],[5.8+ln,sho+1.2,6.2-sw,-16.6]];
    for(const b of S){c.beginPath();c.moveTo(b[0]-1.4,b[1]);c.lineTo(b[0]+1.4,b[1]);c.lineTo(b[2]+1.5,b[3]);c.lineTo(b[2]-1.5,b[3]);c.closePath();fs(c,P.stole,OUT,1.1)}
    const E=[],F2=[],T2=[];for(const b of S){E.push(b[0]-.9,b[1]+.6,b[2]-1,b[3]-.6,b[0]+.9,b[1]+.6,b[2]+1,b[3]-.6);for(const u of[.2,.38,.56,.74,.92]){const x=lerp(b[0],b[2],u),y=lerp(b[1],b[3],u);F2.push([x,y,1.2,.95])}
      for(let i=-1;i<=1;i++)T2.push(b[2]+i*.9,b[3]+.2,b[2]+i*.9-sw*.4,b[3]+2.4)}
    rl_lines(c,E,P.trimD,.55);rl_lines(c,T2,P.trim,.7);rl_ells(c,F2,P.bone,OUT,.7);rl_ells(c,F2.map(f=>[f[0],f[1],.35]),P.boneD);
    for(const b of S){ell(c,b[2]-sw*.4,b[3]+3.6,1.5,1.35);fs(c,P.bone,OUT,.8);rl_ells(c,[[b[2]-sw*.4-.6,b[3]+3.5,.4,.45],[b[2]-sw*.4+.6,b[3]+3.5,.4,.45]],D?'#4ab0ff':'#3a2e2a')}}
  /* the head in its hood */
  const head=()=>{c.save();c.translate(hx,hy);c.rotate(tilt);c.scale(.88,.88);kp_head(c,P,D,rank,t,mo);c.restore()};
  /* the near arm: the upper arm under the cape (clipped), the forearm in its wide sleeve before him */
  let WM;const arm=()=>{const EN=rl_ik(SN[0],SN[1],H[0],H[1],11.2,10.4,-.3,1);
    c.save();c.beginPath();c.rect(-120,-160,240,200);kp_capePath(c,ln,sho,cL,cw,true);c.clip('evenodd');c.beginPath();c.moveTo(SN[0],SN[1]);c.lineTo(EN[0],EN[1]);rl_S(c,OUT,6.6);rl_S(c,P.habit,4.4);c.restore();
    WM=kp_sleeve(c,EN,H,P.habit,D?'#0a080c':P.habitD,D?P.bone:P.skin)};
  /* the staff: ash wood, a lit edge, knots, a bronze ferrule and collar, a ribbon, the crook; the bell hangs from the crook's end */
  const px=-sa,py=ca,B=[H[0]-ca*s,H[1]-sa*s],T=[H[0]+ca*(KP_LEN-s),H[1]+sa*(KP_LEN-s)],Pt=(u,v)=>[T[0]+ca*u+px*v,T[1]+sa*u+py*v],c6=Pt(3.6,10.3);
  const staff=()=>{c.beginPath();rl_ml(c,B[0],B[1],T[0],T[1]);rl_S(c,OUT,4.4);rl_S(c,P.wood,2.6);
    const c1=Pt(6,0),c2=Pt(10.6,2.4),c3=Pt(10.2,6),c4=Pt(9.8,9.6),c5=Pt(6.2,10.9);
    c.beginPath();c.moveTo(T[0],T[1]);c.bezierCurveTo(c1[0],c1[1],c2[0],c2[1],c3[0],c3[1]);c.bezierCurveTo(c4[0],c4[1],c5[0],c5[1],c6[0],c6[1]);rl_S(c,OUT,4.2);rl_S(c,P.wood,2.4);
    const lo=(px+py>0)?-.75:.75;c.beginPath();rl_ml(c,B[0]+px*lo+ca*4,B[1]+py*lo+sa*4,T[0]+px*lo-ca*5,T[1]+py*lo-sa*5);rl_S(c,P.woodL,.7);
    {const a1=Pt(3,-.7),a2=Pt(9,2.2),a3=Pt(8,.4);c.beginPath();c.moveTo(a1[0],a1[1]);c.quadraticCurveTo(a3[0],a3[1],a2[0],a2[1]);rl_S(c,P.woodL,.6)}
    {const k1=[H[0]-ca*16,H[1]-sa*16],k2=[H[0]+ca*19,H[1]+sa*19],k3=[H[0]-ca*29,H[1]-sa*29];rl_ells(c,[[k1[0],k1[1],.7,.5,ang],[k2[0],k2[1],.6,.45,ang],[k3[0],k3[1],.6,.45,ang]],P.woodD)}
    c.beginPath();rl_ml(c,B[0],B[1],B[0]+ca*3.4,B[1]+sa*3.4);rl_S(c,OUT,5);rl_S(c,P.brz,3.1);
    c.beginPath();rl_ml(c,T[0]-ca*4.6,T[1]-sa*4.6,T[0]+ca*.6,T[1]+sa*.6);rl_S(c,OUT,5.4);rl_S(c,P.brz,3.5);
    {const r1=Pt(-3.4,0),r2=Pt(-1,0);rl_lines(c,[r1[0]-px*1.7,r1[1]-py*1.7,r1[0]+px*1.7,r1[1]+py*1.7,r2[0]-px*1.7,r2[1]-py*1.7,r2[0]+px*1.7,r2[1]+py*1.7],P.brzD,.8);
      const r3=Pt(-4,lo*1.1),r4=Pt(-.2,lo*1.1);rl_lines(c,[r3[0],r3[1],r4[0],r4[1]],P.brzL,.7)}
    ell(c,c6[0],c6[1],1.6,1.6);fs(c,P.brz,OUT,1);
    /* a ribbon tied under the collar, its two tails hanging and stirring */
    {const R0=Pt(-6,0),w1=Math.sin(t*4.4+a*.5)*1,w2=Math.sin(t*3.7+1.3+a*.5)*1,tl=[[R0[0]-2.6+w1,R0[1]+7,R0[0]-2,R0[1]+3],[R0[0]-.4+w2,R0[1]+8.8,R0[0]-.2,R0[1]+4.4]];
      c.beginPath();for(const q of tl){c.moveTo(R0[0],R0[1]);c.quadraticCurveTo(q[2],q[3],q[0],q[1])}rl_S(c,OUT,2.7);rl_S(c,P.ribbon,1.4);
      ell(c,R0[0],R0[1],1.2,1);fs(c,P.ribbonD,OUT,.8)}
    /* rank 2: a blue candle on the crook; the dark world always burns corpse-light there */
    const cb=Pt(11.8,5.2);if(rank>=2||D)kp_candle(c,P,cb[0],cb[1],t,4.6,D?P.corpse:P.gRGB,P.flame);
    /* the bell */
    c.save();c.translate(c6[0],c6[1]+1.2);c.rotate(-bs);kp_bell(c,P,D,flash,Math.sin(t*11)*.8+bs*2);c.restore()};
  /* the near fist round the staff (bones in the dark, a manacle and its chain) */
  const fist=()=>{ell(c,H[0],H[1],2.5,2.4);fs(c,D?P.bone:P.skin,OUT,1.1);rl_lines(c,[H[0]-1.6,H[1]-.6,H[0]+1.4,H[1]-1.4,H[0]-1.4,H[1]+.8,H[0]+1.6,H[1]],D?BONE2:P.skinL,.6);
    if(D){rr(c,WM[0]-1.8,WM[1]-1.4,3.6,2.8,.8);fs(c,'#3a3e48',OUT,1);const sw=Q.walk?Q.sw*2:Math.sin(t*1.6)*.8;kp_chain(c,P,kp_q(WM[0],WM[1]+1.4,WM[0]-1+sw,WM[1]+6,WM[0]-2.4+sw*1.6,WM[1]+11,5))}};
  /* raised high in the skill, the arm and staff go behind the hood, otherwise before it; dead adds a candle on the back shoulder */
  if(es>.5){arm();staff();fist();head()}else{head();arm();staff();fist()}
  if(D)kp_candle(c,P,-7.4+ln,sho-.4,t*1.1+2,4.2,P.corpse,P.flame);
  /* the ring: pale blue sound off the bell's mouth */
  if(ring>0||es>0){const mx=c6[0]+Math.sin(bs)*12.8,my=c6[1]+1.2+Math.cos(bs)*12.8;if(ring>0)kp_rings(c,mx,my,ring,D);if(es>0){const q=(t*1.4)%1;kp_rings(c,mx,my,q*es,D)}}
  /* the quick skill's blow: the ground cracks round the staff's foot with blue light */
  if(qq>.6){const g=rl_e((qq-.6)/.4),x=B[0],y=Math.max(B[1],-1);glow(c,x,y-1,14*g,P.gRGB,.6*g);const L=[];
    for(let i=0;i<6;i++){const an=i*1.05+.3,l=(5+(i%3)*3)*g,cx=Math.cos(an),cy=Math.sin(an)*.42;L.push(x+cx*1.4,y+cy*1.4,x+cx*l*.55+cy*1.6,y+cy*l*.55-cx*.4,x+cx*l*.55+cy*1.6,y+cy*l*.55-cx*.4,x+cx*l,y+cy*l)}
    rl_lines(c,L,OUT,1.7);rl_lines(c,L,D?'#c8ecff':'#d4f0ff',.8);
    c.save();c.globalCompositeOperation='lighter';c.beginPath();for(let i=-1;i<=1;i++){c.moveTo(x+i*2.4-1,y);c.lineTo(x+i*3.2,y-(6+3*(1-Math.abs(i)))*g);c.lineTo(x+i*2.4+1,y)}c.fillStyle=`rgba(150,215,255,${.55*g})`;c.fill();c.restore()}
  if(es>0)kp_skillFx(c,P,es,t,1);
  if(rank>=3)kp_wisps(c,P,t,1);
  c.restore()};

/* ================= the Risen: any enemy drawn as one of his, for its 12 seconds =================
   drawFn(c) draws the enemy at the origin into a picture (two canvases, made once and kept), tinted ghost-blue with the 'color' blend so its
   shading stays, cut to its own shape, then drawn back with a blue rim, eyes and wisps. u 0..1: below 1 it climbs out of the ground.
   o (optional) = {h height, face 1|-1, eye [x,y] facing right, r radius} */
let kp_cvA=null,kp_cvB=null;
/* where the eyes are on some kinds (world units, facing right); others guess from the height */
const KP_EYE={gnaw:[11,-27.4],brute:[15.4,-50.2],shield:[7.2,-37.2]};
function kp_risen(c,drawFn,t,u,o){o=o||{};u=u==null?1:clamp(u,0,1);const h=o.h||36,r=Math.max(o.r||0,h*.44),f=o.face||1,W=256,HH=256,OX=128,OY=210;
  if(!kp_cvA){kp_cvA=document.createElement('canvas');kp_cvB=document.createElement('canvas');kp_cvA.width=kp_cvB.width=W;kp_cvA.height=kp_cvB.height=HH}
  const m=c.getTransform(),R=clamp(Math.hypot(m.a,m.b),.5,Math.min(3,(OY-12)/(h*1.25))),rise=rl_e(u),sink=(1-rise)*h*.92,A=kp_cvA.getContext('2d',{willReadFrequently:true}),B=kp_cvB.getContext('2d',{willReadFrequently:true});
  A.setTransform(1,0,0,1,0,0);A.globalAlpha=1;A.globalCompositeOperation='source-over';A.clearRect(0,0,W,HH);A.setTransform(R,0,0,R,OX,OY+sink*R);
  try{drawFn(A)}catch(er){}
  A.setTransform(1,0,0,1,0,0);if(u<1)A.clearRect(0,OY+R*.8,W,HH);
  B.setTransform(1,0,0,1,0,0);B.globalAlpha=1;B.globalCompositeOperation='source-over';B.clearRect(0,0,W,HH);B.drawImage(kp_cvA,0,0);
  B.globalCompositeOperation='color';B.fillStyle='#93c4ee';B.fillRect(0,0,W,HH);
  B.globalCompositeOperation='destination-in';B.drawImage(kp_cvA,0,0);
  B.globalCompositeOperation='source-atop';B.fillStyle='rgba(215,240,255,.2)';B.fillRect(0,0,W,HH);B.globalCompositeOperation='source-over';
  const a0=c.globalAlpha,ey=sink;c.save();c.lineCap='round';c.lineJoin='round';
  /* the grave it climbs from */
  if(u<1){const g=1-rise;c.beginPath();c.ellipse(0,1,r+8,(r+8)*.4,0,0,TAU);rl_F(c,DEAD?'#1c1216':'#3b2e24');c.beginPath();c.ellipse(0,1.4,r+4,(r+4)*.34,0,0,TAU);rl_F(c,'#0c0a14');glow(c,0,-2,r+18,'120,200,255',.55*g+.2)}
  else{c.save();c.globalCompositeOperation='lighter';c.beginPath();c.ellipse(0,1,r,r*.4,0,0,TAU);c.fillStyle='rgba(90,160,255,.16)';c.fill();c.restore()}
  /* the risen: a soft blue rim, then the body */
  c.shadowColor='rgba(130,205,255,.9)';c.shadowBlur=Math.max(3,3.2*R);c.globalAlpha=a0*.88;c.drawImage(kp_cvB,-OX/R,-OY/R,W/R,HH/R);c.shadowBlur=0;c.shadowColor='rgba(0,0,0,0)';
  c.globalAlpha=a0*.08;c.globalCompositeOperation='lighter';c.drawImage(kp_cvB,-OX/R,-OY/R,W/R,HH/R);c.globalCompositeOperation='source-over';c.globalAlpha=a0;
  /* two hollow eyes, glowing */
  {const E=o.eye||[h*.25,-h*.86],x=E[0]*f,y=E[1]+ey,fl=.8+.2*Math.sin(t*6.3);if(y<-1){glow(c,x,y,7,'130,205,255',.7*fl);
    rl_ells(c,[[x-1.7*f,y,1.5,1.3],[x+1.7*f,y-.1,1.4,1.25]],'#0b1430');rl_ells(c,[[x-1.7*f,y,.7,.7],[x+1.7*f,y-.1,.65,.65]],'#e6f7ff')}}
  /* wisps of ghost-light rising off it */
  {c.globalCompositeOperation='lighter';for(let i=0;i<4;i++){const q=(t*.55+i/4+(o.seed||0))%1,x=((i*.37+.1)%1-.5)*r*1.6+Math.sin(t*2+i*1.7)*2,y=-Math.max(5,h-sink)*(.2+.85*q)-2,s=2.4*(1-q)+.6;
      c.beginPath();c.moveTo(x-s,y);c.quadraticCurveTo(x-s*.8,y-s*1.6,x+Math.sin(t*4+i)*s*.6,y-s*3.4);c.quadraticCurveTo(x+s*.8,y-s*1.6,x+s,y);c.quadraticCurveTo(x,y+s*.9,x-s,y);c.fillStyle=`rgba(120,190,255,${.5*(1-q)*(q<.1?q/.1:1)})`;c.fill()}
    c.globalCompositeOperation='source-over'}
  /* blue fire and the dirt thrown up at the ground line while it climbs out */
  if(u<1){const g=1-rise;c.save();c.globalCompositeOperation='lighter';c.beginPath();for(let i=0;i<7;i++){const x=(i/6-.5)*(r*2+6),fh=(5+5*Math.sin(t*11+i*2.1))*(.4+g*.8);c.moveTo(x-2.4,1);c.quadraticCurveTo(x-1.4,-fh*.5,x+Math.sin(t*7+i)*1.2,-fh);c.quadraticCurveTo(x+1.4,-fh*.5,x+2.4,1);c.closePath()}
      c.fillStyle=`rgba(130,200,255,${.75*g+.15})`;c.fill();c.restore();
    c.beginPath();c.moveTo(-r-8,1);c.quadraticCurveTo(-r-2,-3.4,0,-1.6);c.quadraticCurveTo(r+2,-3.4,r+8,1);c.quadraticCurveTo(0,5.4,-r-8,1);c.closePath();fs(c,DEAD?'#2c1e20':'#5a4634',OUT,1.2);
    rl_lines(c,[-r-3,-.6,-r+3,-2,r-4,-2.2,r+2,-.8],DEAD?'#4a3436':'#8a6e50',1);
    const cl=[];for(let i=0;i<6;i++){const q=(u*1.8+i*.17)%1,x=(i%2?1:-1)*(r*.4+q*(10+i*2)),y=-q*(18+i*3)+q*q*22;cl.push([x,y,1+(i%3)*.4,.9+(i%2)*.3])}rl_ells(c,cl,DEAD?'#3a2a2a':'#6a5038',OUT,.8)}
  c.restore()}

/* ================= the barrow-wight, called out of his mound by Osric's big skill =================
   kp_wight(c,a,k,t,f): origin between the feet, facing right, ~44 tall; k a chop over the shield; f 0..1 rising from the ground (omitted = 1).
   Ghost-blue light marks him as the kingdom's, not the enemy's. */
const KP_W={bone:'#e6dfc9',boneD:'#a9a189',boneDD:'#6f6856',brz:'#b98a48',brzD:'#7a5a2c',brzL:'#e8c483',pat:'#5f9f88',patD:'#3e705f',patL:'#a3d6c1',
  cloth:'#3e3b48',clothD:'#26232d',wood:'#58624c',woodD:'#3a4232',woodL:'#7c8a6a',gRGB:'150,215,255'};
function kp_wight(c,a,k,t,f){f=f==null?1:clamp(f,0,1);if(f<1){const D=!!DEAD,rgb=D?'150,255,205':'150,215,255',g=rl_e(f);kp_rise(c,15,g,t||0,0,rgb,D);c.save();c.beginPath();c.rect(-60,-80,120,80.6);c.clip();c.translate(0,(1-g)*50);kp_wight(c,a,k,t,1);c.restore();kp_rise(c,15,g,t||0,1,rgb,D);return}
  const P=KP_W;a=a||0;k=clamp(k||0,0,1);t=t||0;
  const S=my_key(k,[[0,2.6,-24.6,-2.02,0],[.28,-4.6,-37,-2.6,-.6],[.5,11.4,-27,-.2,1.6],[.64,10.4,-19,.6,1.2],[1,2.6,-24.6,-2.02,0]]),lunge=Math.max(0,S[3])/1.6;
  const Q=my_pose(a,t,lunge),sho=Q.sho,hip=Q.hip,bob=Q.bob;
  c.save();c.translate(S[3]*.7,0);c.lineCap='round';c.lineJoin='round';
  const SF=[2,sho-.4],SN=[-1.6,sho+.9],H=my_reach(SN[0],SN[1],S[0],S[1]+bob,15.4),ang=S[2],ca=Math.cos(ang),sa=Math.sin(ang),F=my_reach(SF[0],SF[1],8.8+lunge*1.4,-21.6+bob,13);
  /* a faint blue light round him */
  glow(c,0,-22,26,P.gRGB,.18+.06*Math.sin(t*3));
  /* the grave-cloak behind, torn to rags */
  {const fl=Q.fl,x0=-9.4-fl*1.2,y0=-6+bob*.5;c.beginPath();c.moveTo(-1.4,sho-1.2);c.quadraticCurveTo(-9-fl*.3,sho+5,-10.2-fl,hip+3);c.lineTo(x0,y0);
    for(let i=1;i<=6;i++){const u=i/6;c.lineTo(lerp(x0,-.6,u),y0+(i%2?3.2:-.6)+u*.6)}c.lineTo(1.6,hip);c.lineTo(3,sho);c.closePath();fs(c,P.cloth,OUT,1.4);
    rl_lines(c,[-4.4,sho+2,-8-fl*.8,-8+bob,-2.4,sho+5,-4.8-fl*.5,-7+bob],P.clothD,1);rl_ells(c,[[-6.4-fl*.6,hip+1.4,1.1,1.6]],'#120f16')}
  /* the legs: bones, knee caps, bronze greaves, bony feet */
  my_legs(c,Q,P.bone,2.4);
  rl_ells(c,Q.L.map(l=>[l[2]+.3,l[3],1.6,1.4]),P.bone,OUT,.9);
  {const G=[];for(const l of Q.L)G.push(lerp(l[2],l[4],.22),lerp(l[3],l[5],.22),lerp(l[2],l[4],.86),lerp(l[3],l[5],.86));rl_lines(c,G,OUT,5);rl_lines(c,G,P.pat,3.2);
    const GL=[];for(const l of Q.L)GL.push(lerp(l[2],l[4],.25)-.8,lerp(l[3],l[5],.25),lerp(l[2],l[4],.8)-.8,lerp(l[3],l[5],.8));rl_lines(c,GL,P.patL,.8);
    const GB=[];for(const l of Q.L)for(const u of[.24,.84]){const x=lerp(l[2],l[4],u),y=lerp(l[3],l[5],u);GB.push(x-1.6,y,x+1.6,y)}rl_lines(c,GB,P.brz,1)}
  c.beginPath();for(const b of Q.B){const fx=b[0],fy=b[1];c.moveTo(fx-2,fy-2.6);c.lineTo(fx+1.4,fy-2.8);c.quadraticCurveTo(fx+4.6,fy-1.6,fx+5,fy-.2);c.lineTo(fx-2.2,fy);c.closePath()}fs(c,P.bone,OUT,1);
  {const T=[];for(const b of Q.B)T.push(b[0]+2.6,b[1]-1.6,b[0]+2.8,b[1]-.2,b[0]+3.8,b[1]-1.2,b[0]+4,b[1]-.1);rl_lines(c,T,P.boneDD,.6)}
  /* the far arm, bare bone */
  my_arm(c,SF,F,6.7,6.5,-.3,1,P.boneD,2);
  /* ribs showing under the arm, the cuirass of green bronze over them, its rim; the belt; the skirt of studded strips */
  rl_lines(c,[-6,sho+3,-3,sho+4.2,-6.2,sho+5.6,-3,sho+6.6,-6,sho+8,-3.2,sho+8.8],P.bone,1.2);
  c.beginPath();c.moveTo(-5.8,sho+.4);c.quadraticCurveTo(0,sho-1.4,6.2,sho+.6);c.quadraticCurveTo(7.8,(sho+hip)/2,6.4,hip+.4);c.quadraticCurveTo(0,hip+1.6,-5.6,hip+.4);c.quadraticCurveTo(-6.8,(sho+hip)/2,-5.8,sho+.4);c.closePath();fs(c,P.pat,OUT,1.4);
  c.beginPath();c.moveTo(1.8,sho);c.quadraticCurveTo(5,sho,6.2,sho+.6);c.quadraticCurveTo(7.8,(sho+hip)/2,6.4,hip+.4);c.lineTo(2.4,hip+1.2);c.closePath();rl_F(c,'rgba(10,40,30,.28)');
  /* the muscled chest and belly worked in the bronze, bronze showing through the green where it is worn */
  c.beginPath();c.moveTo(-3.8,sho+4.4);c.quadraticCurveTo(-1,sho+6.6,1.2,sho+4.6);c.quadraticCurveTo(3.4,sho+6.6,5.6,sho+4.4);c.moveTo(1.2,sho+7);c.lineTo(1.4,hip-1.6);c.moveTo(-2.4,sho+10.2);c.quadraticCurveTo(1.2,sho+11.4,4.8,sho+10);rl_S(c,P.patD,.9);
  rl_ells(c,[[-3,sho+3,1.6,1.1,.3],[4.2,hip-3,1.3,.9,-.2],[-2.6,hip-2.4,1,.7]],P.brz);rl_lines(c,[-4.6,sho+2,-5,hip-2],P.patL,1);
  c.beginPath();c.moveTo(-5.8,sho+.4);c.quadraticCurveTo(0,sho-1.4,6.2,sho+.6);rl_S(c,OUT,2.6);rl_S(c,P.brz,1.3);
  rr(c,-6.4,hip-1.6,13,2.6,.9);fs(c,P.clothD,OUT,1);ell(c,1.6,hip-.3,1.3,1.1);fs(c,P.brz,OUT,.7);
  {const st=[];for(let i=0;i<5;i++){const x=-5.4+i*2.5,ln=5.2-(i%2)*1.2+(i===2?1:0),sw=-Q.fl*.3*(i/4);st.push([x-1,hip+1,x+1.1,hip+1,x+1+sw,hip+1+ln,x+(i%2?.4:-.3)+sw,hip+1+ln+1.2,x-1.1+sw,hip+1+ln])}
    rl_polys(c,st,P.cloth,OUT,1);rl_ells(c,st.map(p=>[p[0]+1,p[1]+2.2,.45]),P.brz)}
  /* the skull in its bronze cap helm: cheek guards, a brim band, a rotted crest; the ghost-light in the sockets */
  const hx=2.2,hy=sho-6.2;c.save();c.translate(hx,hy);
  {const sw=Math.sin(t*2.4)*.6+(Q.walk?Math.cos(a*2)*.6:0);c.beginPath();c.moveTo(-1.2,-8.6);c.quadraticCurveTo(-6,-11.2+sw*.3,-10.6+sw,-6.4);c.quadraticCurveTo(-8.4,-8,-6.6,-7.6);c.quadraticCurveTo(-5.6,-9,-3.4,-8.2);rl_S(c,OUT,2.4);
    c.beginPath();c.moveTo(-1.2,-8.6);c.quadraticCurveTo(-6,-11.2+sw*.3,-10.6+sw,-6.4);c.moveTo(-2.6,-8.6);c.quadraticCurveTo(-6.4,-9.4,-8.8+sw*.8,-4.6);rl_S(c,'#3a3036',1.3)}
  c.beginPath();c.moveTo(-1.6,-4.6);c.quadraticCurveTo(5.8,-6.2,6.4,-.8);c.lineTo(6.6,1.4);c.lineTo(5.4,1.8);c.lineTo(5.8,4.2);c.quadraticCurveTo(3,5.6,.4,4.6);c.quadraticCurveTo(-2.4,1,-1.6,-4.6);c.closePath();fs(c,P.bone,OUT,1.2);
  c.beginPath();c.moveTo(-1,2.4);c.quadraticCurveTo(2.6,5.8,6.2,3.6);c.lineTo(5.6,1.8);c.quadraticCurveTo(2,3,-1,2.4);c.closePath();rl_F(c,'rgba(60,50,40,.35)');
  rl_lines(c,[2.4,3.2,2.6,4.6,3.8,3,4,4.6,5,2.6,5.2,4.2],OUT,.7);
  c.beginPath();c.ellipse(3.6,-1.2,1.8,1.9,0,0,TAU);c.moveTo(5.9,.6);c.lineTo(6.6,2.2);c.lineTo(5.4,2.2);c.closePath();rl_F(c,'#0b0d18');
  {const f=.8+.2*Math.sin(t*6.6);glow(c,3.8,-1.2,7,P.gRGB,.85*f);ell(c,3.8,-1.2,.95,1.05);rl_F(c,'#e6f7ff');ell(c,3.8,-1.2,.45,.5);rl_F(c,'#ffffff')}
  c.beginPath();c.moveTo(-6.6,-1.4);c.bezierCurveTo(-6.8,-9.6,6.6,-10.8,7,-3);c.lineTo(-6.6,-2.6);c.closePath();fs(c,P.pat,OUT,1.3);
  c.beginPath();c.moveTo(1.6,-8.6);c.quadraticCurveTo(6.6,-7.6,7,-3);c.lineTo(3.4,-2.8);c.quadraticCurveTo(4,-6.4,1.6,-8.6);c.closePath();rl_F(c,'rgba(10,40,30,.3)');
  c.beginPath();c.arc(.4,-3,5.8,Math.PI*1.12,Math.PI*1.48);rl_S(c,P.patL,1);rl_ells(c,[[-2.4,-6.4,1.1,.8,-.4]],P.brz);
  rr(c,-7.2,-3.6,14.8,2.2,.8);fs(c,P.brz,OUT,1);rl_ells(c,[[-4.4,-2.5,.4],[-.8,-2.5,.4],[2.8,-2.5,.4]],P.brzD);
  c.beginPath();c.moveTo(-3.8,-1.6);c.lineTo(.6,-1.6);c.lineTo(.6,3.6);c.quadraticCurveTo(-1.4,5,-3,3.8);c.closePath();fs(c,P.pat,OUT,1);rl_lines(c,[-1.6,-.6,-1.5,3.2],P.patD,.7);rl_ells(c,[[-1.6,1.4,.45]],P.brz);
  c.restore();
  /* the leaf-blade sword of bronze: it swells toward the point; an antenna pommel; it goes behind the helm while raised */
  const sword=()=>{const px=-sa,py=ca,b0=[H[0]+ca*2.4,H[1]+sa*2.4],b1=[H[0]+ca*13.4,H[1]+sa*13.4],tp=[H[0]+ca*19.4,H[1]+sa*19.4];
    glow(c,(b0[0]+tp[0])/2,(b0[1]+tp[1])/2,9,P.gRGB,.22);
    poly(c,[b0[0]+px*.9,b0[1]+py*.9,b1[0]+px*1.9,b1[1]+py*1.9,tp[0],tp[1],b1[0]-px*1.9,b1[1]-py*1.9,b0[0]-px*.9,b0[1]-py*.9]);fs(c,P.brz,OUT,1);
    c.beginPath();rl_ml(c,b0[0],b0[1],tp[0]-ca*1.4,tp[1]-sa*1.4);rl_S(c,P.brzD,.8);c.beginPath();rl_ml(c,b0[0]+px*.8+ca*2,b0[1]+py*.8+sa*2,b1[0]+px*1.5,b1[1]+py*1.5);rl_S(c,P.brzL,.7);
    rl_ells(c,[[b1[0]-ca*3-px*.9,b1[1]-sa*3-py*.9,.9,.6,ang]],P.pat);
    c.beginPath();rl_ml(c,H[0]-ca*2.2,H[1]-sa*2.2,H[0]+ca*1.8,H[1]+sa*1.8);rl_S(c,OUT,3.4);rl_S(c,'#4a3a2a',2);
    c.beginPath();rl_ml(c,H[0]+ca*2+px*2.6,H[1]+sa*2+py*2.6,H[0]+ca*2-px*2.6,H[1]+sa*2-py*2.6);rl_S(c,OUT,3);rl_S(c,P.brz,1.6);
    const pm=[H[0]-ca*2.8,H[1]-sa*2.8];c.beginPath();c.moveTo(pm[0]+px*2.4-ca*1.2,pm[1]+py*2.4-sa*1.2);c.quadraticCurveTo(pm[0],pm[1],pm[0]-px*2.4-ca*1.2,pm[1]-py*2.4-sa*1.2);rl_S(c,OUT,2.8);rl_S(c,P.brz,1.4);
    if(k>.3&&k<.66)my_swish(c,SN[0],SN[1]+2,21,ang-.9,ang,true,1-Math.abs(k-.48)/.18)};
  const blBack=Math.cos(ang)<-.35;if(blBack)sword();
  /* the round shield on the far arm: faded wood, a bronze rim and boss, a pale triskele, a crack */
  {const cx=F[0]+1.4,cy=F[1]-1.4;c.save();c.translate(cx,cy);c.scale(.82,1);
    ell(c,-1.4,.4,8.6,8.6);fs(c,P.woodD,OUT,1.3);ell(c,0,0,8.6,8.6);fs(c,P.wood,OUT,1.5);
    c.beginPath();c.arc(0,0,8.6,-1.2,1.9);c.arc(0,0,4,1.9,-1.2,true);c.closePath();rl_F(c,'rgba(10,30,20,.22)');
    c.beginPath();for(let i=0;i<3;i++){const a0=i*TAU/3+.4;c.moveTo(0,0);c.quadraticCurveTo(Math.cos(a0)*5.4,Math.sin(a0)*5.4,Math.cos(a0+.9)*5.2,Math.sin(a0+.9)*5.2)}rl_S(c,P.woodL,1);
    c.beginPath();c.arc(0,0,7.8,0,TAU);rl_S(c,P.brz,1.6);c.beginPath();c.arc(0,0,7.8,3.6,4.6);rl_S(c,P.brzL,.9);rl_ells(c,[[0,-7.8,.5],[6.8,3.9,.5],[-6.8,3.9,.5]],P.brzD);
    ell(c,0,0,2.4,2.4);fs(c,P.pat,OUT,1);rl_ells(c,[[-.7,-.7,.7,.6]],P.patL);
    rl_lines(c,[3.4,-7.4,2,-3.6,2,-3.6,3,-1.4],OUT,1);c.restore()}
  if(!blBack)sword();
  /* the sword arm: bone, a bronze vambrace, the bony hand on the grip */
  {const E=my_arm(c,SN,H,8,7.6,-.6,1,P.bone,2.2);c.beginPath();rl_ml(c,lerp(E[0],H[0],.25),lerp(E[1],H[1],.25),lerp(E[0],H[0],.8),lerp(E[1],H[1],.8));rl_S(c,OUT,4.6);rl_S(c,P.pat,3);
    ell(c,E[0],E[1],1.4,1.3);fs(c,P.bone,OUT,.8);
    c.beginPath();c.moveTo(SN[0]-3.6,SN[1]+2.4);c.quadraticCurveTo(SN[0]-4,SN[1]-3,SN[0]+.6,SN[1]-3.4);c.quadraticCurveTo(SN[0]+4.4,SN[1]-2.6,SN[0]+3.8,SN[1]+2);c.quadraticCurveTo(SN[0],SN[1]+.6,SN[0]-3.6,SN[1]+2.4);c.closePath();fs(c,P.pat,OUT,1.2);
    c.beginPath();c.moveTo(SN[0]-2.8,SN[1]-1.4);c.quadraticCurveTo(SN[0]-1.2,SN[1]-3,SN[0]+1.4,SN[1]-2.8);rl_S(c,P.patL,.9);
    ell(c,H[0],H[1],1.9,1.9);fs(c,P.bone,OUT,1);rl_lines(c,[H[0]+.4,H[1]-1.2,H[0]+1.8,H[1]-1.6,H[0]+.6,H[1]+.2,H[0]+2,H[1]-.1],P.boneD,.7)}
  /* a wisp or two of the barrow's light coming off him */
  {c.save();c.globalCompositeOperation='lighter';for(let i=0;i<2;i++){const q=(t*.5+i*.5)%1,x=-7+i*3+Math.sin(t*2+i)*1.6,y=-38-q*16,s=1.8*(1-q)+.4;
    c.beginPath();c.moveTo(x-s,y);c.quadraticCurveTo(x-s*.7,y-s*1.6,x,y-s*3);c.quadraticCurveTo(x+s*.7,y-s*1.6,x+s,y);c.quadraticCurveTo(x,y+s,x-s,y);c.fillStyle=`rgba(130,200,255,${.5*(1-q)})`;c.fill()}c.restore()}
  c.restore()}

/* ================= Osric's skill pictures: kp_rise, kp_hands, kp_king, kp_cairn ================= */

/* the grave a summoned dead climbs from (wight and Barrow-king): pass 0 behind it, 1 before it; r half width, g 0..1 how far risen, rgb the light */
function kp_rise(c,r,g,t,pass,rgb,D){const e=1-g;if(e<=0)return;
  if(pass===0){c.beginPath();c.ellipse(0,1,r+8,(r+8)*.4,0,0,TAU);rl_F(c,D?'#1c1216':'#3b2e24');c.beginPath();c.ellipse(0,1.4,r+4,(r+4)*.34,0,0,TAU);rl_F(c,'#0c0a14');glow(c,0,-2,r+18,rgb,.55*e+.2);return}
  c.save();c.globalCompositeOperation='lighter';c.beginPath();for(let i=0;i<8;i++){const x=(i/7-.5)*(r*2+6),fh=(5+5*Math.sin(t*11+i*2.1))*(.4+e*.8)*(1+r/50);c.moveTo(x-2.6,1);c.quadraticCurveTo(x-1.5,-fh*.5,x+Math.sin(t*7+i)*1.2,-fh);c.quadraticCurveTo(x+1.5,-fh*.5,x+2.6,1);c.closePath()}
  c.fillStyle=`rgba(${rgb},${.75*e+.15})`;c.fill();c.restore();
  c.beginPath();c.moveTo(-r-8,1);c.quadraticCurveTo(-r-2,-3.6,0,-1.8);c.quadraticCurveTo(r+2,-3.6,r+8,1);c.quadraticCurveTo(0,5.6,-r-8,1);c.closePath();fs(c,D?'#2c1e20':'#5a4634',OUT,1.2);
  rl_lines(c,[-r-3,-.6,-r+3,-2.1,r-4,-2.3,r+2,-.8],D?'#4a3436':'#8a6e50',1);
  const cl=[];for(let i=0;i<6;i++){const q=(g*1.8+i*.17)%1,x=(i%2?1:-1)*(r*.4+q*(10+i*2)),y=-q*(18+i*3)+q*q*22;cl.push([x,y,1+(i%3)*.4,.9+(i%2)*.3])}rl_ells(c,cl,D?'#3a2a2a':'#6a5038',OUT,.8)}

/* ---------- the quick skill: Grasping dead ----------
   kp_hands(c,u,t,D): origin the patch centre (an ellipse 50 x 19); u 0..1 its life (2 s in game): hands burst out .0-.15, sink back after .8;
   D = the dark world (defaults to DEAD). */
const KP_HANDS=[[-2,-12,1,.22,5.3],[11,-7,1.1,-.12,3.1],[-27,-3,1.14,-.28,0],[27,3,1.24,.3,4.6],[-12,6,1.3,.12,1.7],[4,10,1.42,-.06,2.4]];
function kp_hand(c,x,y,s,lean,e,cl,t,ph,D){const L=15,dir=lean>=0?1:-1,bone=D?'#dcffe8':'#e9f5ff',boneD=D?'#7fc8a6':'#86acd4';
  c.save();c.beginPath();c.rect(x-16*s,y-46*s,32*s,46*s+.6);c.clip();c.translate(x,y+(1-e)*(L+11)*s);c.rotate(lean+Math.sin(t*2.3+ph)*.06*e);c.scale(s,s);
  /* the forearm's two bones, the wrist, the palm */
  rl_lines(c,[-1.1,1,-.9,-L,1.1,1,1.2,-L+.4],OUT,3.4);rl_lines(c,[-1.1,1,-.9,-L,1.1,1,1.2,-L+.4],bone,1.5);
  c.beginPath();c.moveTo(-2.6,-L+.6);c.lineTo(2.8,-L+.4);c.lineTo(3.2,-L-4);c.quadraticCurveTo(0,-L-5,-2.8,-L-4.2);c.closePath();fs(c,bone,OUT,1.1);
  /* the fingers, two joints each: spread wide as they burst, then clutching (cl 0 open .. 1 closed); the thumb */
  const F=[],K=[];for(let i=0;i<4;i++){const bx=-2.1+i*1.45,by=-L-4.4,a0=-Math.PI/2+(i-1.5)*.26*(1-cl*.6),a1=a0+dir*cl*1.25,a2=a1+dir*cl*1.1,l1=3.4-(i===3?.6:0),l2=2.8-(i===3?.5:0);
    const x1=bx+Math.cos(a1)*l1,y1=by+Math.sin(a1)*l1,x2=x1+Math.cos(a2)*l2,y2=y1+Math.sin(a2)*l2;F.push(bx,by,x1,y1,x1,y1,x2,y2);K.push([x1,y1,.5])}
  {const bx=dir*2.8,by=-L-1.6,a1=-Math.PI/2+dir*(.9-cl*.5),x1=bx+Math.cos(a1)*3,y1=by+Math.sin(a1)*3;F.push(bx,by,x1,y1)}
  rl_lines(c,F,OUT,2.4);rl_lines(c,F,bone,1.15);rl_ells(c,K,boneD);
  c.restore()}
function kp_hands(c,u,t,D){u=clamp(u||0,0,1);t=t||0;D=D==null?!!DEAD:!!D;const rgb=D?'150,255,205':'150,215,255',grow=rl_e(clamp(u/.12,0,1)),out=u>.8?1-rl_e((u-.8)/.2):1,al=grow*out;
  if(al<=.01)return;c.save();c.lineCap='round';c.lineJoin='round';
  /* the patch: broken dark ground, its glowing rim, the cracks of light */
  glow(c,0,-6,60*grow,rgb,.3*al);c.globalAlpha=al;
  c.beginPath();c.ellipse(0,0,50*grow,19*grow,0,0,TAU);rl_F(c,D?'rgba(6,2,10,.72)':'rgba(26,22,44,.55)');
  {const L=[];for(let i=0;i<9;i++){const an=i*TAU/9+.35,l=(.62+.38*((i*5)%3)/2)*grow,cx=Math.cos(an),cy=Math.sin(an);let x=0,y=0;const n=3;
      for(let j=1;j<=n;j++){const r=l*j/n,jit=(j<n?((i+j)%2?1:-1)*3.2:0),nx=cx*50*r-cy*jit,ny=cy*19*r+cx*jit*.4;L.push(x,y,nx,ny);x=nx;y=ny}}
    rl_lines(c,L,OUT,2.2);c.save();c.globalCompositeOperation='lighter';rl_lines(c,L,`rgba(${rgb},.85)`,1.1);
    c.beginPath();c.ellipse(0,0,50*grow,19*grow,0,0,TAU);c.strokeStyle=`rgba(${rgb},.5)`;c.lineWidth=2.2;c.stroke();c.restore()}
  /* the hands, back to front, each a little after the last */
  KP_HANDS.forEach((h,i)=>{const e=rl_e(clamp((u-i*.012)/.13,0,1))*(u>.8?1-rl_e(clamp((u-.8-i*.008)/.17,0,1)):1);if(e<=.01)return;
    const cl=u<.13?0:u>.8?.9:clamp(.2+.45*(.5+.5*Math.sin(t*4.6+h[4]))+(u<.2?(u-.2)*3:0),0,1);
    glow(c,h[0],h[1]-20*h[2]*e,11*h[2],rgb,.3*e);kp_hand(c,h[0],h[1],h[2],h[3],e,cl,t,h[4],D);
    /* the earth broken round it */
    rl_ells(c,[[h[0]-3.4*h[2],h[1]+.6,1.6*h[2],1*h[2]],[h[0]+3.6*h[2],h[1]+.4,1.3*h[2],.9*h[2]]],D?'#2a1e22':'#5a4634',OUT,.8)});
  /* clods thrown up as they burst */
  if(u<.3){const q=u/.3,cl=[];for(let i=0;i<8;i++){const an=i*.8+.2,x=Math.cos(an)*(14+q*34),y=Math.sin(an)*8-q*30+q*q*36;cl.push([x,y,1.3,1])}c.globalAlpha=al*(1-q);rl_ells(c,cl,D?'#3a2a2a':'#6a5038',OUT,.7)}
  c.restore()}

/* ---------- the big skill's Barrow-king ----------
   kp_king(c,a,k,t,f): origin between the feet, facing right, ~82 to the crown; stays inside 75 each side and 95 high in every pose.
   k: sword up .0-.28, swept down .28-.66; f 0..1 rising from the ground (omitted = standing). */
const KP_K={plate:'#679f87',plateD:'#3f6e5d',plateDD:'#2a4a40',plateL:'#a9d8c3',brz:'#b98a48',brzD:'#7a5a2c',brzL:'#ecc886',iron:'#4b4a57',ironD:'#2b2a33',ironL:'#8d8c9c',
  cloak:'#5e2a4c',cloakD:'#3c1a31',cloakL:'#83456b',ermine:'#e2ddd0',ermineD:'#aaa496',bone:'#e6dfc9',boneD:'#a9a189',beard:'#dcd9d2',
  blade:'#b9c2c6',bladeD:'#7e888e',bladeL:'#f0f5f7',grip:'#3a2a22',rust:'#8a5a3a'};
function kp_king(c,a,k,t,f){a=a||0;k=clamp(k||0,0,1);t=t||0;f=f==null?1:clamp(f,0,1);const D=!!DEAD,rgb=D?'150,255,205':'150,215,255',P=KP_K;
  if(f<1){const g=rl_e(f);kp_rise(c,26,g,t,0,rgb,D);c.save();c.beginPath();c.rect(-80,-100,160,100.6);c.clip();c.translate(0,(1-g)*92);kp_king(c,a,k,t,1);c.restore();kp_rise(c,26,g,t,1,rgb,D);return}
  const walk=a!==0,sw=Math.sin(a),bob=walk?Math.abs(sw)*2-.6:Math.sin(t*1.8)*.45;
  /* the blow: [k, near hand x,y, the sword's angle (unwrapped, + is clockwise), lunge] */
  const S=my_key(k,[[0,18,-43.4,1.571,0],[.28,-1,-58,3.62,-.6],[.5,22,-46,6.16,2.2],[.66,19,-35,6.86,1.6],[1,18,-43.4,7.854,0]]),lunge=Math.max(0,S[3]);
  let Hx=S[0],Hy=S[1]+bob,ang=S[2];if(walk&&k<=0){ang=1.12;Hx=18.6+Math.cos(a)*1.2;Hy=-45+bob}
  const hip=-28.6+bob,sho=-53+bob*.9,L=[],B=[];
  for(const g of[[-4.6,Math.PI],[4.2,0]]){const x0=g[0],ph=g[1],st=walk?Math.sin(a+ph)*8.6:(ph?-2.2:2.4)+(ph?0:lunge*3.4),lift=walk?Math.max(0,Math.cos(a+ph))*3.4:0,fx=x0+st,fy=-lift,hx=x0*.45+lunge*.8,kn=rl_ik(hx,hip,fx,fy-3.8,14,13.2,1,0);L.push([hx,hip,kn[0],kn[1],fx,fy-3.8]);B.push([fx,fy])}
  c.save();c.translate(S[3]*1.1,0);c.lineCap='round';c.lineJoin='round';
  const SN=[-4.6,sho+2.6],SF=[7.2,sho+.4],H=my_reach(SN[0],SN[1],Hx,Hy,25.4),ca=Math.cos(ang),sa=Math.sin(ang),px=-sa,py=ca,F=[H[0]-ca*5.8,H[1]-sa*5.8],fl=walk?Math.cos(a)*2.4:Math.sin(t*1.3)*.8;
  glow(c,0,-42,50,rgb,.15+.04*Math.sin(t*2.4));
  /* the royal cloak behind him, torn at the hem, a tarnished gold edge */
  {const bx=-25-fl*1.6,by=-3+bob*.4;c.beginPath();c.moveTo(-6,sho-2);c.quadraticCurveTo(-18-fl*.4,sho+8,-22-fl,hip+6);c.lineTo(bx,by);
    for(let i=1;i<=7;i++){const u=i/7;c.lineTo(lerp(bx,3,u),by+(i%2?3.6:-.8)+u*.8)}c.lineTo(4,hip);c.lineTo(8,sho);c.closePath();fs(c,P.cloak,OUT,1.6);
    rl_lines(c,[-9,sho+4,-15-fl*.8,by-4,-4,sho+8,-8-fl*.5,by-3,-15,sho+6,-21-fl*1.2,by-6],P.cloakD,1.3);rl_lines(c,[-8,sho,-19-fl*.6,hip+4],P.cloakL,1.2);
    c.beginPath();c.moveTo(-7,sho-1);c.quadraticCurveTo(-18.6-fl*.4,sho+8,-22.6-fl,hip+6);c.lineTo(bx-.4,by-1.4);rl_S(c,OUT,2.8);rl_S(c,P.brz,1.4);
    rl_ells(c,[[-13-fl*.6,hip-2,1.6,2.4],[-19-fl,by-8,1.2,1.8],[-6,hip+12,1.1,1.6]],'#140c12')}
  /* the far arm in plate, its gauntlet on the grip */
  {const E=rl_ik(SF[0],SF[1],F[0],F[1],13,12.4,-.3,1);c.beginPath();c.moveTo(SF[0],SF[1]);c.lineTo(E[0],E[1]);c.lineTo(F[0],F[1]);rl_S(c,OUT,9);rl_S(c,P.plateDD,6.8);ell(c,F[0],F[1],3.4,3.2);fs(c,P.plateD,OUT,1.3)}
  /* the legs in plate: cuisses, knee cops, greaves with bronze bands, pointed sabatons */
  c.beginPath();for(const l of L){c.moveTo(l[0],l[1]);c.lineTo(l[2],l[3]);c.lineTo(l[4],l[5])}rl_S(c,OUT,12.4);rl_S(c,P.plate,9.8);
  c.beginPath();for(const l of L){rl_ml(c,lerp(l[0],l[2],.15)-2.2,lerp(l[1],l[3],.15),lerp(l[0],l[2],.85)-2.2,lerp(l[1],l[3],.85));rl_ml(c,lerp(l[2],l[4],.2)-2.2,lerp(l[3],l[5],.2),lerp(l[2],l[4],.85)-2.2,lerp(l[3],l[5],.85))}rl_S(c,P.plateL,1.4);
  c.beginPath();for(const l of L){rl_ml(c,lerp(l[2],l[4],.2)+2.4,lerp(l[3],l[5],.2),lerp(l[2],l[4],.85)+2.4,lerp(l[3],l[5],.85))}rl_S(c,P.plateD,1.6);
  {const G=[];for(const l of L)for(const u of[.35,.7]){const x=lerp(l[2],l[4],u),y=lerp(l[3],l[5],u);G.push(x-4,y,x+4,y)}rl_lines(c,G,P.brzD,1.1)}
  rl_ells(c,L.map(l=>[l[2]+.6,l[3],5,4.2]),P.plate,OUT,1.3);rl_ells(c,L.map(l=>[l[2]-.6,l[3]-1,1.6,1.2]),P.plateL);rl_ells(c,L.map(l=>[l[2]+3,l[3]+.4,.7]),P.brz);
  c.beginPath();for(const b of B){const fx=b[0],fy=b[1];c.moveTo(fx-4.6,fy-6);c.lineTo(fx+3,fy-6.2);c.quadraticCurveTo(fx+9.6,fy-3.6,fx+11.6,fy-.2);c.lineTo(fx-4.8,fy);c.closePath()}fs(c,P.plateD,OUT,1.4);
  {const T=[];for(const b of B)T.push(b[0]-3.6,b[1]-3.4,b[0]+3.4,b[1]-3.6,b[0]+3.2,b[1]-5.8,b[0]+6.4,b[1]-1.6);rl_lines(c,T,P.plateDD,.9)}
  /* the great sword: a long blade with a fuller, rust spots, a wide guard with down-turned ends, a long grip, a bronze wheel pommel */
  const sword=()=>{const b0=[H[0]+ca*3.2,H[1]+sa*3.2],b1=[H[0]+ca*38,H[1]+sa*38],tp=[H[0]+ca*45.6,H[1]+sa*45.6];
    glow(c,(b0[0]+tp[0])/2,(b0[1]+tp[1])/2,15,rgb,.22);
    poly(c,[b0[0]+px*2.5,b0[1]+py*2.5,b1[0]+px*2.1,b1[1]+py*2.1,tp[0],tp[1],b1[0]-px*2.1,b1[1]-py*2.1,b0[0]-px*2.5,b0[1]-py*2.5]);fs(c,P.blade,OUT,1.3);
    c.beginPath();rl_ml(c,b0[0]+ca*1.4,b0[1]+sa*1.4,b1[0]-ca*3,b1[1]-sa*3);rl_S(c,P.bladeD,1.2);c.beginPath();rl_ml(c,b0[0]+px*1.7+ca*2,b0[1]+py*1.7+sa*2,b1[0]+px*1.4,b1[1]+py*1.4);rl_S(c,P.bladeL,.8);
    rl_ells(c,[[H[0]+ca*16+px*1.2,H[1]+sa*16+py*1.2,1,.7,ang],[H[0]+ca*29-px*.9,H[1]+sa*29-py*.9,.8,.6,ang]],P.rust);
    c.save();c.globalCompositeOperation='lighter';c.beginPath();rl_ml(c,b0[0]-px*2.4,b0[1]-py*2.4,tp[0],tp[1]);c.strokeStyle=`rgba(${rgb},.5)`;c.lineWidth=1;c.stroke();c.restore();
    c.beginPath();rl_ml(c,H[0]-ca*9.4,H[1]-sa*9.4,H[0]+ca*2,H[1]+sa*2);rl_S(c,OUT,4.6);rl_S(c,P.grip,3);
    {const g0=[H[0]+ca*2.8,H[1]+sa*2.8];c.beginPath();c.moveTo(g0[0]+px*7.4+ca*2.2,g0[1]+py*7.4+sa*2.2);c.lineTo(g0[0]+px*6.4,g0[1]+py*6.4);c.lineTo(g0[0]-px*6.4,g0[1]-py*6.4);c.lineTo(g0[0]-px*7.4+ca*2.2,g0[1]-py*7.4+sa*2.2);rl_S(c,OUT,4.2);rl_S(c,P.brz,2.4)}
    ell(c,H[0]-ca*10.6,H[1]-sa*10.6,2.6,2.6);fs(c,P.brz,OUT,1.2);rl_ells(c,[[H[0]-ca*10.6-.6,H[1]-sa*10.6-.6,.8]],P.brzL);
    if(k>.3&&k<.68)my_swish(c,SN[0]+2,SN[1]+2,33,3.62,ang,true,1-Math.abs(k-.48)/.2)};
  const back=ca<-.3;if(back)sword();
  /* the far pauldron, plate skirt, cracked breastplate, royal tabard, belt */
  {c.beginPath();c.moveTo(SF[0]-5,SF[1]+3.6);c.quadraticCurveTo(SF[0]-4,SF[1]-5.8,SF[0]+3,SF[1]-5.6);c.quadraticCurveTo(SF[0]+9.6,SF[1]-3.4,SF[0]+8.8,SF[1]+4.6);c.quadraticCurveTo(SF[0]+2,SF[1]+2.2,SF[0]-5,SF[1]+3.6);c.closePath();fs(c,P.plateD,OUT,1.5);
    c.beginPath();c.moveTo(SF[0]-3.6,SF[1]+.4);c.quadraticCurveTo(SF[0]+3,SF[1]-2.8,SF[0]+8.6,SF[1]+1.2);rl_S(c,P.brzD,1.2)}
  c.beginPath();c.moveTo(-11.4,hip-1);c.lineTo(11.8,hip-1);c.lineTo(14-fl*.2,hip+11);c.quadraticCurveTo(0,hip+13,-14-fl*.4,hip+11);c.closePath();fs(c,P.plate,OUT,1.5);
  rl_lines(c,[-12.4,hip+3,12.6,hip+3,-13.2,hip+7,13.2,hip+7],P.plateDD,1.1);rl_ells(c,[[-9.6,hip+1,.6],[10,hip+1,.6],[-10.4,hip+5,.6],[10.6,hip+5,.6]],P.brz);
  c.beginPath();c.moveTo(-13.8,sho+1.2);c.quadraticCurveTo(-13,(sho+hip)/2,-9.8,hip+1);c.quadraticCurveTo(0,hip+3,10,hip+1);c.quadraticCurveTo(13.4,(sho+hip)/2,14.2,sho+1.4);c.quadraticCurveTo(0,sho-2.4,-13.8,sho+1.2);c.closePath();fs(c,P.plate,OUT,1.8);
  c.beginPath();c.moveTo(6,sho);c.quadraticCurveTo(12,sho+.2,14.2,sho+1.4);c.quadraticCurveTo(13.4,(sho+hip)/2,10,hip+1);c.lineTo(7,hip+2);c.closePath();rl_F(c,'rgba(10,40,30,.3)');
  rl_lines(c,[-12,sho+3.4,-10.4,hip-2],P.plateL,1.3);
  {const C=[10.6,sho+4,9,sho+7.4,11,sho+10,9.4,sho+13.4];c.beginPath();c.moveTo(C[0],C[1]);for(let i=2;i<C.length;i+=2)c.lineTo(C[i],C[i+1]);rl_S(c,OUT,2.4);rl_S(c,`rgb(${rgb})`,1);glow(c,10,sho+8.6,8,rgb,.55+.15*Math.sin(t*5))}
  {const tl=hip+13.4,x0=-7.4-fl*.6,x1=8.6-fl*.4;c.beginPath();c.moveTo(-6.4,sho+1.2);c.lineTo(7,sho+1.4);c.lineTo(7.8,hip);c.lineTo(x1,tl-.6);
    for(let i=1;i<=6;i++){const u=i/6;c.lineTo(lerp(x1,x0,u),tl+(i%2?2.8:-.6))}c.lineTo(-7.2,hip);c.closePath();fs(c,P.cloak,OUT,1.5);
    c.beginPath();c.moveTo(2.4,sho+1.4);c.lineTo(7,sho+1.4);c.lineTo(7.8,hip);c.lineTo(x1,tl-.6);c.lineTo(3.4-fl*.5,tl+1);c.closePath();rl_F(c,'rgba(30,10,30,.3)');
    rl_lines(c,[-5.2,sho+2.4,-6,tl-2,-1.4,hip+3,-2-fl*.5,tl,3.6,hip+3,4.4-fl*.5,tl-1],P.cloakD,1);
    rl_lines(c,[-6.4,sho+1.6,-7.2,hip,-7.2,hip,x0+.4,tl-.8,7,sho+1.6,7.8,hip,7.8,hip,x1-.4,tl-1.2],P.brz,1.1);
    rl_ells(c,[[1.4,hip+8,1,1.5],[-4,hip+10.4,.8,1.2]],'#140c12');
    const x=.4,y=sho+8.4;poly(c,[x-4,y+2.6,x-4.4,y-1.8,x-2.2,y+.2,x,y-2.8,x+2.2,y+.2,x+4.4,y-1.8,x+4,y+2.6]);fs(c,P.brz,OUT,1);rl_lines(c,[x-3.4,y+1.6,x+3.4,y+1.6],P.brzD,.8);rl_ells(c,[[x,y-2.8,.6],[x-4.4,y-1.8,.5],[x+4.4,y-1.8,.5]],P.brzL)}
  rr(c,-11.4,hip-2.6,23,4,1.4);fs(c,P.plateDD,OUT,1.2);rr(c,-1.8,hip-3,4.8,4.8,1);fs(c,P.brz,OUT,1);rl_ells(c,[[-7,hip-.6,.6],[6,hip-.6,.6]],P.brz);
  /* the ermine collar over the shoulders, the gorget */
  c.beginPath();c.moveTo(-14,sho+1.6);c.quadraticCurveTo(-12,sho-4.6,0,sho-4.8);c.quadraticCurveTo(12,sho-4.6,14.4,sho+1.8);c.quadraticCurveTo(0,sho+4.4,-14,sho+1.6);c.closePath();fs(c,P.ermine,OUT,1.4);
  rl_ells(c,[[-9,sho,.5,1],[-3.6,sho+.8,.5,1],[2.2,sho+.9,.5,1],[8,sho+.3,.5,1]],'#1a1418');rl_lines(c,[-11,sho+2,11,sho+2.5],P.ermineD,1);
  /* the head: a skull in an open helm of green bronze, cheek guards, an iron crown with a blue stone; a white wisp of beard */
  {const hx=3,hy=sho-8;c.save();c.translate(hx,hy+7);c.scale(1.2,1.2);c.translate(0,-7);
    c.beginPath();c.moveTo(2.6,6.6);c.quadraticCurveTo(5,12,3.6,18.4);c.quadraticCurveTo(2.6,14,1.2,17.4);c.quadraticCurveTo(.4,12,-1.2,7.4);c.closePath();fs(c,P.beard,OUT,1);rl_lines(c,[1.8,8,2.6,15,3.4,8,3.8,13.6],'#9a958d',.7);
    c.save();c.translate(1.4,.6);c.scale(1.4,1.4);
    c.beginPath();c.moveTo(-1.6,-4.6);c.quadraticCurveTo(5.8,-6.2,6.4,-.8);c.lineTo(6.6,1.4);c.lineTo(5.4,1.8);c.lineTo(5.8,4.2);c.quadraticCurveTo(3,5.6,.4,4.6);c.quadraticCurveTo(-2.4,1,-1.6,-4.6);c.closePath();fs(c,P.bone,OUT,1.1);
    c.beginPath();c.moveTo(-1,2.4);c.quadraticCurveTo(2.6,5.8,6.2,3.6);c.lineTo(5.6,1.8);c.quadraticCurveTo(2,3,-1,2.4);c.closePath();rl_F(c,'rgba(60,50,40,.35)');
    rl_lines(c,[2.4,3.2,2.6,4.6,3.8,3,4,4.6,5,2.6,5.2,4.2],OUT,.6);c.beginPath();c.ellipse(3.6,-1.3,1.8,1.9,0,0,TAU);c.moveTo(5.9,.6);c.lineTo(6.6,2.2);c.lineTo(5.4,2.2);c.closePath();rl_F(c,'#0b0d18');c.restore();
    {const fe=.8+.2*Math.sin(t*5.7);glow(c,6.4,-1.2,9,rgb,.9*fe);ell(c,6.4,-1.2,1.2,1.3);rl_F(c,D?'#e6fff0':'#e6f7ff');ell(c,6.4,-1.2,.55,.6);rl_F(c,'#ffffff')}
    c.beginPath();c.moveTo(-9.4,7.6);c.lineTo(-10,-1.6);c.quadraticCurveTo(-9.8,-11,.4,-11.6);c.quadraticCurveTo(9.6,-11.2,10,-3.4);c.lineTo(4.8,-3.6);c.quadraticCurveTo(2,-3,2.4,1.6);c.lineTo(3,7.8);c.quadraticCurveTo(-3,9.6,-9.4,7.6);c.closePath();fs(c,P.plate,OUT,1.6);
    c.beginPath();c.moveTo(1.6,-11.2);c.quadraticCurveTo(9.6,-11.2,10,-3.4);c.lineTo(4.8,-3.6);c.quadraticCurveTo(5,-8,1.6,-11.2);c.closePath();rl_F(c,'rgba(10,40,30,.3)');
    c.beginPath();c.arc(0,-2.4,7.6,Math.PI*1.1,Math.PI*1.45);rl_S(c,P.plateL,1.3);rl_lines(c,[-1.4,-1,-1.2,6.4],P.plateDD,1);rl_ells(c,[[0,1,.6],[.2,4.4,.6],[-6.4,4.6,.6]],P.brz);
    rr(c,-10.4,-4.6,20.8,2.8,1);fs(c,P.brz,OUT,1.1);rl_ells(c,[[-7.4,-3.2,.5],[-3,-3.2,.5],[1.4,-3.2,.5],[5.8,-3.2,.5]],P.brzD);
    c.rotate(-.06);c.beginPath();c.moveTo(-9,-8.4);const pts=[[-8.2,-15.2],[-4.4,-9.6],[-1.4,-16.6],[1.6,-9.8],[4.8,-15.8],[7.4,-9.4],[9.4,-14.4]];c.lineTo(-9,-8.4);for(const q of pts)c.lineTo(q[0],q[1]);c.lineTo(9.6,-8);c.quadraticCurveTo(0,-6,-9,-8.4);c.closePath();fs(c,P.iron,OUT,1.3);
    c.beginPath();c.moveTo(-8.8,-8.6);c.quadraticCurveTo(0,-6.8,9.4,-8.2);rl_S(c,P.ironD,1.6);rl_lines(c,[-8,-14,-8.4,-9.6,-1.4,-15.4,-1.6,-10],P.ironL,.8);
    rl_ells(c,[[-8.2,-15.6,1,1],[-1.4,-17,1.1,1.1],[4.8,-16.2,1,1],[9.4,-14.8,.9,.9]],P.iron,OUT,.9);glow(c,4.2,-9.2,5,rgb,.7);ell(c,4.2,-9.2,1.3,1.1);fs(c,D?'#9fffd8':'#9fdcff',OUT,.8);
    c.restore()}
  if(!back)sword();
  /* the near arm in plate, the great pauldron, the gauntlet over the grip */
  {const E=rl_ik(SN[0],SN[1],H[0],H[1],13,12.4,-.6,1);c.beginPath();c.moveTo(SN[0],SN[1]);c.lineTo(E[0],E[1]);c.lineTo(H[0],H[1]);rl_S(c,OUT,9.6);rl_S(c,P.plate,7.2);
    c.beginPath();rl_ml(c,lerp(SN[0],E[0],.3),lerp(SN[1],E[1],.3)-1.6,lerp(E[0],H[0],.75),lerp(E[1],H[1],.75)-1.6);rl_S(c,P.plateL,1.2);
    ell(c,E[0],E[1],3.6,3.2);fs(c,P.plate,OUT,1.2);rl_ells(c,[[E[0],E[1],.7]],P.brz);
    c.beginPath();c.moveTo(SN[0]-8.6,SN[1]+5);c.quadraticCurveTo(SN[0]-9.4,SN[1]-6.4,SN[0]+.6,SN[1]-7.2);c.quadraticCurveTo(SN[0]+9.6,SN[1]-6,SN[0]+8.8,SN[1]+4.2);c.quadraticCurveTo(SN[0],SN[1]+1.6,SN[0]-8.6,SN[1]+5);c.closePath();fs(c,P.plate,OUT,1.6);
    c.beginPath();c.moveTo(SN[0]-7,SN[1]+1.6);c.quadraticCurveTo(SN[0],SN[1]-2,SN[0]+7.6,SN[1]+.8);c.moveTo(SN[0]-6.6,SN[1]-1.6);c.quadraticCurveTo(SN[0],SN[1]-5,SN[0]+7.4,SN[1]-2.4);rl_S(c,OUT,2.6);rl_S(c,P.brz,1.2);
    c.beginPath();c.moveTo(SN[0]-5.4,SN[1]-3.6);c.quadraticCurveTo(SN[0]-2.4,SN[1]-6,SN[0]+2.4,SN[1]-5.6);rl_S(c,P.plateL,1.2);
    rr(c,H[0]-3.4,H[1]-3,6.8,6,1.8);fs(c,P.plateD,OUT,1.3);rl_lines(c,[H[0]-2.4,H[1]-.6,H[0]+2.6,H[1]-.6,H[0]-2.4,H[1]+1.4,H[0]+2.6,H[1]+1.4],P.plateDD,.8)}
  /* wisps of the barrow's light off his shoulders */
  {c.save();c.globalCompositeOperation='lighter';for(let i=0;i<3;i++){const q=(t*.42+i/3)%1,x=-12+i*9+Math.sin(t*1.7+i)*2,y=sho-4-q*24,s=2.6*(1-q)+.5;
      c.beginPath();c.moveTo(x-s,y);c.quadraticCurveTo(x-s*.7,y-s*1.6,x,y-s*3.2);c.quadraticCurveTo(x+s*.7,y-s*1.6,x+s,y);c.quadraticCurveTo(x,y+s,x-s,y);c.fillStyle=`rgba(${rgb},${.45*(1-q)})`;c.fill()}c.restore()}
  c.restore()}

/* ---------- the big skill: The barrow opens ----------
   kp_cairn(c,u,t): origin the barrow's centre on the road, ~70 across; u 0..1 over 1 s: heaves up .0-.16, bursts (light pillar to ~150), fades .72-1. */
const KP_STONES=[[-8,-12,-110,-430,1.6,3.4],[6,-13,96,-450,-1.8,3.2],[0,-15,14,-520,2.4,3.8],[-18,-6,-150,-300,1.2,2.6],[18,-6,140,-320,-1.4,2.8],[-24,-2,-120,-200,.8,2.2],[24,-2,128,-220,-.9,2.4],[-12,-4,-60,-380,2,2.2],[12,-4,66,-400,-2.2,2.2],[-4,-14,-30,-480,1.4,2.4]];
function kp_cairn(c,u,t){u=clamp(u||0,0,1);t=t||0;const D=!!DEAD,rgb=D?'150,255,205':'150,215,255',up=rl_e(clamp(u/.16,0,1)),bu=clamp((u-.16)/.5,0,1),fade=u>.72?1-rl_e((u-.72)/.28):1;
  if(fade<=.01)return;c.save();c.lineCap='round';c.lineJoin='round';
  glow(c,0,-8,66*up,rgb,.45*fade);c.globalAlpha=fade;
  /* the opened ground: dark, a glowing rim, cracks of light */
  c.beginPath();c.ellipse(0,0,36*up,13*up,0,0,TAU);rl_F(c,D?'rgba(6,2,10,.75)':'rgba(30,24,40,.6)');
  {const L=[];for(let i=0;i<8;i++){const an=i*TAU/8+.2,l=(40+(i%3)*8)*up,cx=Math.cos(an),cy=Math.sin(an)*.38;L.push(cx*20*up,cy*20*up,cx*l*.7+cy*3,cy*l*.7-cx*1.2,cx*l*.7+cy*3,cy*l*.7-cx*1.2,cx*l,cy*l)}
    rl_lines(c,L,OUT,2.2);c.save();c.globalCompositeOperation='lighter';rl_lines(c,L,`rgba(${rgb},.8)`,1.1);c.restore()}
  /* the barrow: a turfed mound with its kerb and a doorway of three stones; it heaves up, then its top is blown off */
  const mh=18*up*(1-bu*.55),grass=D?'#3a3a40':'#6c8c3c',grassD=D?'#24242a':'#4b6a2a',dirt=D?'#2c2228':'#6e543a',stone=D?'#6a6672':'#a9a49a',stoneD=D?'#46424e':'#77726a',stoneL=D?'#8a8694':'#d6d1c6';
  c.beginPath();c.moveTo(-31*up,0);c.bezierCurveTo(-29*up,-mh*1.3,-8,-mh*1.38+bu*4,-4,-mh+bu*2);c.lineTo(4,-mh+bu*2);c.bezierCurveTo(8,-mh*1.38+bu*4,29*up,-mh*1.3,31*up,0);c.quadraticCurveTo(0,8*up,-31*up,0);c.closePath();fs(c,grass,OUT,1.6);
  c.beginPath();c.moveTo(4,-mh+bu*2);c.bezierCurveTo(8,-mh*1.38+bu*4,29*up,-mh*1.3,31*up,0);c.quadraticCurveTo(16,5*up,6,6*up);c.closePath();rl_F(c,'rgba(20,30,10,.25)');
  rl_lines(c,[-20*up,-mh*.7,-18*up,-mh*.9,-12*up,-mh*1.02,-10*up,-mh*1.2,14*up,-mh*.9,15*up,-mh*1.1,22*up,-mh*.5,24*up,-mh*.68],grassD,1);
  if(bu>0){c.beginPath();c.ellipse(0,-mh+1,9+bu*5,3+bu*1.6,0,0,TAU);fs(c,dirt,OUT,1.2);c.beginPath();c.ellipse(0,-mh+1.4,6+bu*4,1.8+bu*1.2,0,0,TAU);rl_F(c,'#0a0812');glow(c,0,-mh,14,rgb,.8)}
  /* the doorway: two uprights and a lintel (the lintel flies when it bursts), dark inside with light in it */
  {const dh=12*up*(1-bu*.3);rr(c,-5,-dh,10,dh+2,1.4);rl_F(c,'#08060c');glow(c,0,-dh*.5,9,rgb,.8*up);
    rr(c,-9,-dh-1,4.4,dh+3,1.2);fs(c,stone,OUT,1.2);rr(c,4.6,-dh-1,4.4,dh+3,1.2);fs(c,stone,OUT,1.2);rl_lines(c,[-8,-dh+1,-8,1,5.6,-dh+1,5.6,1],stoneL,.8);rl_lines(c,[-5.6,-dh,-5.6,1.6,8.2,-dh,8.2,1.6],stoneD,.8);
    if(bu<=0){rr(c,-11,-dh-4.6,22,4.4,1.4);fs(c,stone,OUT,1.3);rl_lines(c,[-9.6,-dh-3.6,9,-dh-3.8],stoneL,.8)}}
  /* the kerb stones along its foot */
  {const K=[];for(let i=0;i<7;i++){const x=(i/6-.5)*52*up,y=Math.sqrt(Math.max(0,1-(x/(31*up+.01))**2))*4.6*up+1;if(Math.abs(x)>9||bu<=0)K.push([x,y,2.6*up,1.8*up])}if(K.length)rl_ells(c,K,stone,OUT,1)}
  /* the pillar of light out of it */
  if(u>.14){const ph=rl_e(clamp((u-.14)/.12,0,1)),th=u>.6?1-rl_e((u-.6)/.4):1,hgt=150*ph,y0=-mh;c.save();c.globalCompositeOperation='lighter';
    c.beginPath();c.moveTo(-11*th,y0);c.lineTo(-5*th,y0-hgt);c.lineTo(5*th,y0-hgt);c.lineTo(11*th,y0);c.closePath();c.fillStyle=`rgba(${rgb},${.28*th})`;c.fill();
    c.beginPath();c.moveTo(-4.4*th,y0);c.lineTo(-1.6*th,y0-hgt);c.lineTo(1.6*th,y0-hgt);c.lineTo(4.4*th,y0);c.closePath();c.fillStyle=`rgba(230,248,255,${.75*th})`;c.fill();
    c.beginPath();for(let i=0;i<5;i++){const q=(t*1.3+i/5)%1,x=Math.sin(i*2.1+t*3)*5*th,y=y0-q*hgt;c.moveTo(x+1.6,y);c.ellipse(x,y,1.6*th+.3,3.4*th+.4,0,0,TAU)}c.fillStyle=`rgba(230,248,255,${.6*th})`;c.fill();
    glow(c,0,y0-4,26*ph,rgb,.7*th);c.restore()}
  /* dust ringing out from the burst */
  if(bu>0&&bu<1){const r=14+bu*48,P2=[];for(let i=0;i<12;i++){const an=i*TAU/12+.3;P2.push([Math.cos(an)*r,Math.sin(an)*r*.36-3-bu*6,(4+bu*6),(3+bu*4)])}c.globalAlpha=fade*(1-bu)*.85;rl_ells(c,P2,D?'#5a5260':'#c8b896');c.globalAlpha=fade}
  /* the stones of the barrow thrown out: up, over and down, they lie where they fall */
  if(bu>0){const tau=u-.16,R=[];for(const s of KP_STONES){const x0=s[0],y0=s[1]*up;let x=x0+s[2]*tau,y=y0+s[3]*tau+1250*tau*tau;const land=3+Math.abs(s[0])*.08+(s[5]-2)*1.4;if(y>land){const tl=(-s[3]+Math.sqrt(s[3]*s[3]-5000*(y0-land)))/2500;x=x0+s[2]*Math.max(0,tl);y=land}
      const r=s[5],rot=s[4]*Math.min(tau,.4)*7,pts=[];for(let j=0;j<5;j++){const an=rot+j*TAU/5,rr2=r*(.75+.25*((j*3)%2));pts.push(x+Math.cos(an)*rr2,y+Math.sin(an)*rr2*.8)}R.push(pts)}
    rl_polys(c,R,stone,OUT,1.1);c.beginPath();for(const p of R){c.moveTo(p[4],p[5]);c.lineTo(p[6],p[7])}rl_S(c,stoneL,.8)}
  c.restore()}

/* ---------------- Tamsin Galewing (rider) ---------------- */
/* ================= Tamsin Galewing on her griffin Gale (HERO_ART.rider), the one flying hero =================
   Origin = the ground point under her (the game draws her shadow there), facing right; the griffin hovers around (0,-42). a = flight (0 hover).
   k = the dive: drop to (0,-14) .0-.3, strike .3-.5, climb back .5-1. o.q Talon lift: talons shut at .4 (grip near (31,-13)), carried after;
   o.carry holds that pose; gr_grip(a,t,o) returns the grip point. Cost ~226-249 fills/strokes a call, ~222 per eyrie rider.
   Extent: within 100 above the ground, ~57 behind and 50 in front; the hero health bar and heroPortrait assume a walker's height. */

/* ---------- the palettes ---------- */
const GR_LV={D:false,
  head:'#f8f4ea',headD:'#d3c9b5',headL:'#ffffff',streak:'#dba640',
  beak:'#f4c24a',beakD:'#c08a1e',beakL:'#ffe596',beakT:'#5e3e1a',cere:'#e8962a',eye:'#f7a21b',mouth:'#8c2a26',
  fur:'#c98f4a',furD:'#9a6630',furDD:'#6e441c',furL:'#ecbf80',
  chest:'#e3b25e',chestD:'#b07e36',chestL:'#f8dc9c',
  cov:'#c98f4a',covD:'#9a6630',covL:'#efc488',fl:'#f8f4ea',flD:'#cdc2ac',bar:'#a8703a',barD:'#7a4c22',tip:null,
  scale:'#ecbc4c',scaleD:'#a87e22',scaleL:'#fbe08e',talon:'#2f2830',talonL:'#9a92a0',
  tuft:'#6b4426',tuftL:'#94603a',pad:'#4a2e22',
  leather:'#6b4526',leatherD:'#47291a',leatherL:'#9c6a3c',cloth:'#2c9ea4',clothD:'#1b6c72',clothL:'#7ad2ce',
  gold:'#e2b84d',goldD:'#a87e22',goldL:'#f8e08a',
  teal:'#35adb1',tealD:'#1e7276',tealL:'#88dcd8',steel:'#d3dae5',steelD:'#9aa3b2',steelDD:'#68728a',steelL:'#f8fafd',
  skin:'#ecb98f',skinD:'#bf8460',hair:'#7a3f1d',hairL:'#b0672f',hairD:'#4c240e',boot:'#5b3b21',bootL:'#8f6038',hose:'#3d4b5c',glove:'#7a4a24',
  shaft:'#c99a5c',shaftD:'#8a5a30',shaftL:'#efca90',blade:'#eef2f7',bladeD:'#a9b3c2',
  pen:'#35adb1',penD:'#1e7276',penL:'#88dcd8',lip:'#c0605a',ghost:'150,215,255'};
/* rank 3: the plumage goes white, the tips gold; the lion's coat a paler gold */
const GR_R3={cov:'#f8f4ea',covD:'#cdbfa4',covL:'#ffffff',chest:'#f8f4ea',chestD:'#c9b892',chestL:'#ffffff',bar:'#e2b84d',barD:'#b08a2e',tip:'#f2c24a',
  fur:'#dcaa5e',furD:'#ad7c3a',furL:'#f4d496',streak:'#e8b84a'};
const GR_DV={D:true,
  head:BONE,headD:BONE2,headL:'#fbf6e6',streak:'#6a6458',
  beak:'#cfc6ac',beakD:'#8a8270',beakL:'#f2ecd8',beakT:'#3a3036',cere:'#5a4a48',eye:'#bfe6ff',mouth:'#120a10',
  fur:'#5c5466',furD:'#3c3544',furDD:'#221e28',furL:'#9a92ae',
  chest:'#2f2a34',chestD:'#1c1820',chestL:'#4c4454',
  cov:'#4a4352',covD:'#2c2732',covL:'#7a7288',fl:'#6a6274',flD:'#463f4e',bar:'#2a2530',barD:'#1c1820',tip:null,
  scale:'#7a7266',scaleD:'#4e4840',scaleL:'#a39a8a',talon:BONE,talonL:'#ffffff',
  tuft:'#1c1820',tuftL:'#3a3440',pad:'#120c14',
  leather:'#2a2024',leatherD:'#18121a',leatherL:'#4a3e42',cloth:'#1f1c26',clothD:'#100e14',clothL:'#3e6a78',
  gold:'#8c8698',goldD:'#56505e',goldL:'#c6c0d4',
  teal:'#24222c',tealD:'#121118',tealL:'#3e6a78',steel:'#4a4553',steelD:'#34303b',steelDD:'#1f1b24',steelL:'#8c88a0',
  skin:'#b8c2c8',skinD:'#87929a',hair:'#d8dde2',hairL:'#f4f6f8',hairD:'#98a0a8',boot:'#1f1a20',bootL:'#3a3240',hose:'#1c1a22',glove:'#2a2228',
  shaft:'#2e2830',shaftD:'#1a161c',shaftL:'#4e4652',blade:'#9aa0ad',bladeD:'#5a5e6a',
  pen:'#1c1a22',penD:'#0e0c12',penL:'#3e6a78',lip:'#5a6470',ghost:'120,190,255'};
const GR_D3={tip:'#a6dcff',chest:'#3a3442',fl:'#625a6a'};
const GR_PAL={};
function gr_pal(rank,D){const key=(D?'d':'l')+rank;return GR_PAL[key]||(GR_PAL[key]=Object.assign({},D?GR_DV:GR_LV,rank>=3?(D?GR_D3:GR_R3):{},{rank}))}

/* ---------- small tools ---------- */
const gr_e=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
function gr_fp(c,p,col){c.fillStyle=rl_k(col);c.fill(p)}
function gr_sp(c,p,col,w){c.strokeStyle=rl_k(col);c.lineWidth=w;c.stroke(p)}
/* outline under, fill over: the seams between overlapping parts of one path vanish */
function gr_U(c,p,col,w){gr_sp(c,p,OUT,w*2);gr_fp(c,p,col)}
function gr_hash(n){const s=Math.sin(n*12.9898+78.233)*43758.5453;return s-Math.floor(s)}

/* ---------- a wing ----------
   Drawn in its own frame and mapped into the body frame by M (root (x,y), span along th, scale L), so outlines keep an even width.
   Locally the span is +x and the leading edge +y; below the horizontal the chord is skewed so the feathers trail down and back.
   sp = primary fan (1 fingered, 0 closed), fo = upstroke fold. */
function gr_wmap(x0,y0,th,far,L){const d=th<-Math.PI?(-Math.PI-th)*1.5:0,S=[Math.cos(th)*L,Math.sin(th)*L],fl=far?.92:1,F=[-Math.sin(th+d)*L*fl,Math.cos(th+d)*L*fl];
  return(x,y)=>[x0+x*S[0]+y*F[0],y0+x*S[1]+y*F[1]]}
/* one feather added to the path p through the map M: the base (x,y), along the angle g, length l, width w; a rounded point */
function gr_fth(p,M,x,y,g,l,w){const dx=Math.cos(g),dy=Math.sin(g),nx=-dy,ny=dx,P=(u,v)=>M(x+dx*l*u+nx*w*v,y+dy*l*u+ny*w*v);
  let a=P(0,.32),b,e;p.moveTo(a[0],a[1]);b=P(.5,.64);e=P(.86,.42);p.quadraticCurveTo(b[0],b[1],e[0],e[1]);b=P(1.03,0);e=P(.9,-.36);p.quadraticCurveTo(b[0],b[1],e[0],e[1]);
  b=P(.5,-.56);e=P(0,-.32);p.quadraticCurveTo(b[0],b[1],e[0],e[1]);p.closePath()}
/* the edge of a feather lying over its neighbour (the +n side), from u0 to the tip */
function gr_edge(c,M,f,u0){const x=f[0],y=f[1],g=f[2],l=f[3],w=f[4],dx=Math.cos(g),dy=Math.sin(g),nx=-dy,ny=dx,P=(u,v)=>M(x+dx*l*u+nx*w*v,y+dy*l*u+ny*w*v);
  const a=P(u0,.55),b=P(.62,.62),e=P(.86,.42);c.moveTo(a[0],a[1]);c.quadraticCurveTo(b[0],b[1],e[0],e[1])}
/* cross lines on feathers (bars) at the fractions Q, half-width v */
function gr_cross(c,M,L_,Q,v){for(const f of L_){const dx=Math.cos(f[2]),dy=Math.sin(f[2]),nx=-dy*f[4]*v,ny=dx*f[4]*v;for(const q of Q){const a=M(f[0]+dx*f[3]*q-nx,f[1]+dy*f[3]*q-ny),b=M(f[0]+dx*f[3]*q+nx,f[1]+dy*f[3]*q+ny);c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1])}}}
/* dots at the fraction u along feathers (the gold tips) */
function gr_dots(c,M,L_,u,r){for(const f of L_){const a=M(f[0]+Math.cos(f[2])*f[3]*u,f[1]+Math.sin(f[2])*f[3]*u);c.moveTo(a[0]+r,a[1]);c.ellipse(a[0],a[1],r,r*.85,0,0,TAU)}}
function gr_line(c,M,pts){let a=M(pts[0],pts[1]);c.moveTo(a[0],a[1]);for(let i=2;i<pts.length;i+=2){a=M(pts[i],pts[i+1]);c.lineTo(a[0],a[1])}}
function gr_wing(c,P,x,y,th,sp,fo,L,far,t){const D=P.D,R3=!!P.tip,M=gr_wmap(x,y,th,far,L);
  const a1=.2*fo,a2=a1+.1*fo-.05,a3=a2-1.42*fo+.05,fl=13*(1-.14*fo),hl=7.8*(1-.1*fo);
  const E=[10*Math.cos(a1),10*Math.sin(a1)],W=[E[0]+fl*Math.cos(a2),E[1]+fl*Math.sin(a2)],T=[W[0]+hl*Math.cos(a3),W[1]+hl*Math.sin(a3)];
  const FL=far?P.flD:P.fl,CV=far?P.covD:P.cov,CVL=far?P.cov:P.covL,CVD=far?P.furDD:P.covD,BAR=far?P.barD:P.bar,r0=Math.max(.5,L*.9);
  const pr=[],se=[],cv=[],lc=[];
  for(let i=0;i<6;i++){const u=i/5*.94;pr.push([lerp(T[0],W[0],u),lerp(T[1],W[1],u),a3-(.03+i*(.07+.15*sp)),(22-i*1.9)*(1-.14*fo),4.2])}
  for(let j=0;j<6;j++){const u=j/5;let bx,by;if(u<.7){const v=u/.7;bx=lerp(W[0],E[0],v);by=lerp(W[1],E[1],v)}else{const v=(u-.7)/.3;bx=lerp(E[0],1.2,v);by=lerp(E[1],.3,v)}
    se.push([bx,by,a2-Math.PI/2+.36-j*.1-fo*.5,(18.6-j*.45)*(1-.2*fo),4.8])}
  for(let j=0;j<6;j++){const s=se[j];cv.push([s[0]+Math.cos(a2+Math.PI/2)*1.1,s[1]+Math.sin(a2+Math.PI/2)*1.1,s[2]+.06,8.4*(1-.12*fo),5])}
  for(let i=0;i<3;i++){const f=pr[1+i*2];cv.push([f[0]+Math.cos(a3+Math.PI/2)*.8,f[1]+Math.sin(a3+Math.PI/2)*.8,f[2]+.1,8.6,4.2])}
  cv.push([W[0]+.4,W[1]+.6,a3+.45,5.4,2.6]);   /* the alula at the wrist */
  for(let i=0;i<7;i++){const u=(i+.3)/7,px=u<.42?lerp(.5,E[0],u/.42):lerp(E[0],W[0],(u-.42)/.58),py=u<.42?lerp(.3,E[1],u/.42):lerp(E[1],W[1],(u-.42)/.58),bg=u<.42?a1:a2;
    lc.push([px+Math.cos(bg+Math.PI/2)*1.4,py+Math.sin(bg+Math.PI/2)*1.4,bg-Math.PI/2+.5-fo*.4,5.2,4.2])}
  const lay=(L_,col,lw)=>{const p=new Path2D();for(const f of L_)gr_fth(p,M,f[0],f[1],f[2],f[3],f[4]);gr_U(c,p,col,lw);return p};
  if(D){/* the carrion wing: rags of feathers (some gone, some torn short) under bare bones, the hide over the arm holed through */
    const keep=[0,2,3,5],cut=[.86,.66,.98,.58],P1=keep.map((i,n)=>{const f=pr[i];return[f[0],f[1],f[2],f[3]*cut[n],f[4]*.9]}),S1=[0,1,3,5].map((j,n)=>{const f=se[j];return[f[0],f[1],f[2],f[3]*[.9,.62,.8,.7][n],f[4]]});
    lay(P1,FL,1.1);lay(S1,FL,1.1);
    c.beginPath();for(const f of P1.concat(S1)){const dx=Math.cos(f[2]),dy=Math.sin(f[2]),l=f[3]*.86;gr_line(c,M,[f[0]+dx*l+dy*1.3,f[1]+dy*l-dx*1.3,f[0]+dx*(l-1.8),f[1]+dy*(l-1.8),f[0]+dx*l-dy*1,f[1]+dy*l+dx*1])}rl_S(c,OUT,.8);
    if(R3){c.beginPath();gr_dots(c,M,P1,.82,r0*.9);rl_F(c,P.tip);if(!far){const f=P1[0],q=M(f[0]+Math.cos(f[2])*f[3]*.8,f[1]+Math.sin(f[2])*f[3]*.8);glow(c,q[0],q[1],8,P.ghost,.45)}}
    const fg=[[a3-.12,16],[a3-.55,13.6],[a3-1,11]],bn=[[0,0,E[0],E[1],W[0],W[1],T[0],T[1]]];for(const g of fg)bn.push([W[0],W[1],W[0]+Math.cos(g[0])*g[1]*(1-.1*fo),W[1]+Math.sin(g[0])*g[1]*(1-.1*fo)]);
    c.beginPath();for(const b of bn)gr_line(c,M,b);rl_S(c,OUT,3.2);rl_S(c,far?BONE2:BONE,1.5);
    const e1=M(E[0],E[1]),w1=M(W[0],W[1]);rl_ells(c,[[e1[0],e1[1],1.4,1.2],[w1[0],w1[1],1.5,1.3]],far?BONE2:BONE,OUT,.8);
    const hp=new Path2D();const hd=[-1,2.6,E[0],E[1]+2.2,W[0]+.4,W[1]+1.8,W[0]-.6,W[1]-4.4,lerp(W[0],E[0],.4),lerp(W[1],E[1],.4)-6.2,lerp(W[0],E[0],.6),lerp(W[1],E[1],.6)-3.6,E[0]-.4,E[1]-6.6,3.6,-5.4,2.2,-2.6,-1.6,-3.4];
    {let a=M(hd[0],hd[1]);hp.moveTo(a[0],a[1]);for(let i=2;i<hd.length;i+=2){a=M(hd[i],hd[i+1]);hp.lineTo(a[0],a[1])}hp.closePath()}gr_U(c,hp,CV,1.1);
    {const h1=M(lerp(E[0],W[0],.45),lerp(E[1],W[1],.45)-2.4),h2=M(E[0]-3,E[1]-2.4);c.beginPath();c.ellipse(h1[0],h1[1],1.6*L,1.1*L,0,0,TAU);c.moveTo(h2[0]+.9*L,h2[1]);c.ellipse(h2[0],h2[1],.9*L,.7*L,0,0,TAU);rl_F(c,'#0e0a12')}
    c.beginPath();gr_line(c,M,[0,0,E[0],E[1],W[0],W[1]]);rl_S(c,far?BONE2:BONE,1.1);return}
  /* the primaries: white, barred, fingered at the tips */
  lay(pr,FL,1.2);
  c.beginPath();gr_cross(c,M,pr,[.42,.6,.78],.33);rl_S(c,BAR,1.15);
  c.beginPath();for(let i=1;i<6;i++)gr_edge(c,M,pr[i],.3);for(const f of pr){const dx=Math.cos(f[2]),dy=Math.sin(f[2]);gr_line(c,M,[f[0]+dx*f[3]*.12,f[1]+dy*f[3]*.12,f[0]+dx*f[3]*.82,f[1]+dy*f[3]*.82])}rl_S(c,far?P.barD:P.flD,.7);
  /* the secondaries, shaded by the body */
  const sp_=lay(se,FL,1.2);
  c.beginPath();gr_cross(c,M,se,[.58,.8],.34);rl_S(c,BAR,1.15);
  c.beginPath();for(let j=1;j<6;j++)gr_edge(c,M,se[j],.4);rl_S(c,far?P.barD:P.flD,.75);
  if(!far){const q=M(1,-9);c.save();c.clip(sp_);c.beginPath();c.ellipse(q[0],q[1],9*L,9*L,0,0,TAU);rl_F(c,far?'rgba(30,20,40,.25)':'rgba(90,60,30,.2)');c.restore()}
  /* the coverts: tawny rows over the feathers' roots (greater, then lesser), every other one a shade darker, pale fringes at the tips */
  const cp=lay(cv,CV,1.1);
  if(!far){c.save();c.clip(cp);c.beginPath();for(let i=0;i<cv.length;i+=2){const f=cv[i];gr_fth(c,M,f[0],f[1],f[2],f[3],f[4])}rl_F(c,'rgba(110,60,20,.2)');c.restore()}
  c.beginPath();for(let i=0;i<cv.length;i++)if(i!==6)gr_edge(c,M,cv[i],.35);rl_S(c,CVD,.8);
  if(!far){lay(lc,CV,1);
  c.beginPath();for(const f of cv.concat(lc)){const g=f[2],l=f[3]*.78,x0=f[0]+Math.cos(g)*l,y0=f[1]+Math.sin(g)*l,nx=-Math.sin(g)*f[4]*.28,ny=Math.cos(g)*f[4]*.28,a=M(x0+nx,y0+ny),b=M(x0+Math.cos(g)*1.2,y0+Math.sin(g)*1.2),e=M(x0-nx,y0-ny);c.moveTo(a[0],a[1]);c.quadraticCurveTo(b[0],b[1],e[0],e[1])}rl_S(c,CVL,.8)}
  if(R3){c.beginPath();gr_dots(c,M,pr,.9,1.25*r0);gr_dots(c,M,se,.9,1.3*r0);gr_dots(c,M,cv,.84,1.05*r0);rl_F(c,P.tip)}
  /* the leading edge: a slim band of small feathers along the arm, lit on top */
  c.beginPath();gr_line(c,M,[-.5,.6,E[0],E[1]+.4,W[0],W[1]+.3,lerp(W[0],T[0],.5),lerp(W[1],T[1],.5)]);rl_S(c,OUT,4.6);rl_S(c,CV,2.6);
  c.beginPath();gr_line(c,M,[.6,1.4,E[0],E[1]+1.2,W[0]+.2,W[1]+1]);rl_S(c,CVL,1);
  if(R3&&!far){const f=pr[2],q=M(f[0]+Math.cos(f[2])*f[3]*.85,f[1]+Math.sin(f[2])*f[3]*.85);glow(c,q[0],q[1],12,'255,220,120',.4)}}

/* ---------- the pose ---------- */
function gr_pose(a,k,t,sk,q,carry){const mv=a!==0,rate=carry?1.9:mv?2.5:1.5,u=((t*rate+(mv?a*.04:0))%1+1)%1;q=clamp(+q||0,0,1);
  /* the beat: u 0 = wings at the top; a quick downstroke to .42 with the wing spread, then a softer upstroke folding at the wrist */
  let e,fo;if(u<.42){e=1-gr_e(u/.42);fo=0}else{const v=(u-.42)/.58;e=gr_e(v);fo=Math.sin(Math.PI*v)*.85}
  const up=mv?-2.55:-2.4,dn=mv?-3.42:-3.42,upF=mv?-1.5:-1.02,dnF=mv?-3.2:-3.05;
  const S={x:0,y:-42+1.5*Math.cos(TAU*u)+Math.sin(t*1.3)*1.1,pitch:mv?.2:Math.sin(t*1.3+.6)*.03,th:lerp(dn,up,e),thF:lerp(dnF,upF,e),sp:1-fo*.65,fo,L:1-.12*Math.sin(Math.PI*e),
    fore:mv?-.65:Math.sin(t*1.5)*.08,hind:mv?1:.12+Math.sin(t*1.5+1)*.08,tail:mv?1:0,lean:mv?.55:.06,gx:mv?6:9.2,gy:mv?-6:-6.4,la:mv?-.3:-1,hr:mv?-.12:Math.sin(t*.9)*.05,beak:0,wind:mv?1:0,drop:0,crack:0,swoop:0,grab:0,tuck:0};
  /* carrying (o.carry, and the end of the Talon lift): a little higher, the forefeet tucked under the chest and clenched, steady beats */
  if(carry||q>=.4){S.y-=6;S.grab=1;S.tuck=1;S.fore=0;if(!mv)S.hind=.35+Math.sin(t*1.5+1)*.08;S.beak=.15}
  if(sk>0){const s=gr_e(sk/.55),tr=Math.sin(t*9)*.04;
    S.th=lerp(S.th,-1.95+tr,s);S.thF=lerp(S.thF,-.55+tr,s);S.sp=lerp(S.sp,1,s);S.fo=lerp(S.fo,0,s);S.L=lerp(S.L,1.06,s);S.pitch=lerp(S.pitch,-.42,s);S.y=lerp(S.y,-43,s);
    S.lean=lerp(S.lean,-.06,s);S.gx=lerp(S.gx,8.2,s);S.gy=lerp(S.gy,-13.6,s);S.la=lerp(S.la,-1.12,s);S.hr=lerp(S.hr,-.1,s);S.beak=lerp(S.beak,1,s);S.fore=lerp(S.fore,.55,s);S.hind=lerp(S.hind,0,s);S.crack=gr_e((sk-.15)/.5)}
  if(k>0){const w=gr_e(k/.06)*gr_e((1-k)/.16);
    /* k, drop, dx, pitch, thN, thF, sp, fo, L, fore, hind, lean, gx, gy, la, hr, beak, tail */
    const K=my_key(k,[[0,0,0,0,-2.4,-1.02,1,0,1,0,.1,.1,9.2,-6.4,-1,0,0,0],
      [.1,1,-2,-.16,-2.3,-1.05,1,0,.94,.2,.1,.02,6,-9,-1.2,-.12,.3,0],
      [.3,28,5,.55,-2.9,-2.65,.3,.95,.84,-1,1,.72,7.4,-5.4,.32,.2,.4,1],
      [.4,29,10,.08,-2.25,-1.5,.85,.3,.96,1,.4,.5,11.6,-6,.44,.06,1,.7],
      [.5,26,9,-.12,-2.1,-1.15,1,0,1.04,.9,.1,.32,8.6,-6.4,.22,-.08,.7,.3],
      [.62,19,6,-.18,-2.05,-1.1,1,0,1.04,.3,.1,.2,7.6,-7,-.6,-.1,.2,0],
      [.8,8,2,-.05,-3.5,-3.15,1,0,.98,0,.3,.14,8.4,-6.6,-1,0,0,0],
      [1,0,0,0,-2.9,-2.5,1,.4,.9,0,.1,.1,9.2,-6.4,-1,0,0,0]]);
    S.y=lerp(S.y,-42+K[0],w);S.x=lerp(S.x,K[1],w);S.pitch=lerp(S.pitch,K[2],w);S.th=lerp(S.th,K[3],w);S.thF=lerp(S.thF,K[4],w);S.sp=lerp(S.sp,K[5],w);S.fo=lerp(S.fo,K[6],w);S.L=lerp(S.L,K[7],w);
    S.fore=lerp(S.fore,K[8],w);S.hind=lerp(S.hind,K[9],w);S.lean=lerp(S.lean,K[10],w);S.gx=lerp(S.gx,K[11],w);S.gy=lerp(S.gy,K[12],w);S.la=lerp(S.la,K[13],w);S.hr=lerp(S.hr,K[14],w);S.beak=lerp(S.beak,K[15],w);
    S.tail=lerp(S.tail,K[16],w);S.wind=Math.max(S.wind,K[16]*w);S.drop=clamp(K[0]/28,0,1)*w;S.swoop=k>.16&&k<.5?Math.sin(Math.PI*(k-.16)/.34)*w:0}
  if(q>0&&!carry){/* the Talon lift: swoop low (0-.3), the talons shut on the prey at .4, a great downstroke and the climb with it clutched under the chest */
    const w=gr_e(q/.06)*(1-gr_e((q-.82)/.18));
    /* q, drop, dx, pitch, thN, thF, sp, fo, L, fore, tuck, lean, gx, gy, la, hr, beak, tail */
    const K=my_key(q,[[0,0,0,0,-2.4,-1.02,1,0,1,0,0,.1,9.2,-6.4,-1,0,0,0],
      [.15,6,3,.3,-2.85,-2.55,.45,.7,.9,-.7,0,.55,8,-5.6,-.4,.15,.3,1],
      [.3,16,8,-.06,-2.05,-1,1,0,1.04,.75,0,.35,9.6,-6,-.7,.1,1,.6],
      [.4,17,9,-.08,-2.1,-1.05,1,0,1.04,.65,0,.3,9.6,-6,-.7,.12,.6,.5],
      [.55,11,6,-.22,-3.65,-3.25,1,0,1,.1,.8,.25,9.2,-6.4,-.9,-.05,.3,.3],
      [.75,3,3,-.12,-2.2,-1.1,1,0,1.02,0,1,.15,9.2,-6.4,-1,0,.2,.1],
      [1,-6,0,-.04,-3,-2.6,1,.3,.96,0,1,.1,9.2,-6.4,-1,0,.15,0]]);
    S.y=lerp(S.y,-42+K[0],w);S.x=lerp(S.x,K[1],w);S.pitch=lerp(S.pitch,K[2],w);S.th=lerp(S.th,K[3],w);S.thF=lerp(S.thF,K[4],w);S.sp=lerp(S.sp,K[5],w);S.fo=lerp(S.fo,K[6],w);S.L=lerp(S.L,K[7],w);
    S.fore=lerp(S.fore,K[8],w);S.tuck=lerp(S.tuck,K[9],w);S.lean=lerp(S.lean,K[10],w);S.gx=lerp(S.gx,K[11],w);S.gy=lerp(S.gy,K[12],w);S.la=lerp(S.la,K[13],w);S.hr=lerp(S.hr,K[14],w);S.beak=lerp(S.beak,K[15],w);
    S.tail=lerp(S.tail,K[16],w);S.wind=Math.max(S.wind,K[16]*w);S.grab=q<.34?0:gr_e((q-.34)/.06);S.drop=clamp(K[0]/20,0,1)*w;S.swoop=q>.06&&q<.34?Math.sin(Math.PI*(q-.06)/.28)*w:0}
  return S}

/* ---------- Gale's parts (body frame: the middle of the body at the origin, the head to the right) ---------- */
function gr_tail(c,P,s,t){const D=P.D,sw=Math.sin(t*2.3),sw2=Math.sin(t*2.3-1.2);
  const x0=-26.5,y0=-3,cx=lerp(-35,-38,s),cy=lerp(9,-1,s)+sw*2.6*(1-s*.5),ex=lerp(-43,-49,s)+sw2*1.4,ey=lerp(-2,-4,s)+sw2*3.2*(1-s*.4)+(s?Math.sin(t*11)*.8:0);
  const qx=(u,a_,b_,c_)=>(1-u)*(1-u)*a_+2*(1-u)*u*b_+u*u*c_,pt=u=>[qx(u,x0,cx,ex),qx(u,y0,cy,ey)];
  const g=Math.atan2(ey-cy,ex-cx);
  if(D){/* the bones of the tail, a rag of tuft */
    c.beginPath();for(let i=1;i<=9;i++){const p=pt(i/9),r=1.5-i*.08;c.moveTo(p[0]+r,p[1]);c.ellipse(p[0],p[1],r,r*.85,0,0,TAU)}rl_S(c,OUT,1.6);rl_F(c,BONE2);
    c.save();c.translate(ex,ey);c.rotate(g);c.beginPath();for(let i=0;i<4;i++){const w=Math.sin(t*3+i*1.7)*.8;c.moveTo(0,-.5+i*.4);c.quadraticCurveTo(3,-2.4+i*1.4+w,6.4-i*.6,-2.6+i*1.8+w)}rl_S(c,OUT,2.2);rl_S(c,P.tuft,1);c.restore();return}
  c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(cx,cy,ex,ey);rl_S(c,OUT,5);rl_S(c,P.fur,2.9);
  c.beginPath();const m=pt(.25),n=pt(.7);c.moveTo(m[0],m[1]-.8);c.quadraticCurveTo(cx,cy-1,n[0],n[1]-.8);rl_S(c,P.furL,.8);
  /* the tuft: a dark brush with strands */
  c.save();c.translate(ex,ey);c.rotate(g);const tp=new Path2D();tp.moveTo(-1.5,-1.6);tp.quadraticCurveTo(3,-4.4,8.4,-1.2+sw*.6);tp.quadraticCurveTo(5.4,-.4,7.8,1.6+sw*.6);tp.quadraticCurveTo(3,3.8,-1.5,1.6);tp.closePath();
  gr_U(c,tp,P.tuft,1.2);c.beginPath();c.moveTo(.4,-.6);c.quadraticCurveTo(3.6,-2,6.6,-1);c.moveTo(.6,.8);c.quadraticCurveTo(3.6,1.6,6,1.6);rl_S(c,P.tuftL,.7);c.restore()}

function gr_hind(c,P,x,y,h,t,far,sw){const D=P.D,fu=far?P.furD:P.fur;
  const g1=lerp(1.6,2.45,h)+sw*.12,g2=lerp(2.5,3.05,h)+sw*.18,g3=lerp(1.65,2.7,h)+sw*.1;
  const K=[x+Math.cos(g1)*7,y+Math.sin(g1)*7],Hk=[K[0]+Math.cos(g2)*6.2,K[1]+Math.sin(g2)*6.2],Pw=[Hk[0]+Math.cos(g3)*3.2,Hk[1]+Math.sin(g3)*3.2];
  if(D){rl_lines(c,[x,y,K[0],K[1],K[0],K[1],Hk[0],Hk[1],Hk[0],Hk[1],Pw[0],Pw[1]],OUT,3.4);rl_lines(c,[x,y,K[0],K[1],K[0],K[1],Hk[0],Hk[1],Hk[0],Hk[1],Pw[0],Pw[1]],far?BONE2:BONE,1.7);
    c.beginPath();c.moveTo(x,y);c.lineTo(lerp(x,K[0],.7),lerp(y,K[1],.7));rl_S(c,OUT,6.4);rl_S(c,fu,4.4);
    rl_ells(c,[[Pw[0],Pw[1],2.2,1.6,g3]],far?BONE2:BONE,OUT,.8);c.beginPath();for(const d of[-.6,.1,.8]){c.moveTo(Pw[0]+Math.cos(g3+d)*1.8,Pw[1]+Math.sin(g3+d)*1.8);c.lineTo(Pw[0]+Math.cos(g3+d)*3.4,Pw[1]+Math.sin(g3+d)*3.4)}rl_S(c,OUT,1.4);return}
  c.beginPath();c.moveTo(x,y);c.lineTo(K[0],K[1]);rl_S(c,OUT,7.6);rl_S(c,fu,5.4);
  c.beginPath();c.moveTo(K[0],K[1]);c.lineTo(Hk[0],Hk[1]);c.lineTo(Pw[0],Pw[1]);rl_S(c,OUT,4.6);rl_S(c,fu,2.6);
  if(!far){c.beginPath();c.moveTo(lerp(x,K[0],.15)-.9,lerp(y,K[1],.15)-.3);c.lineTo(lerp(x,K[0],.8)-.9,lerp(y,K[1],.8)-.3);c.moveTo(K[0]-.6,K[1]-.5);c.lineTo(lerp(K[0],Hk[0],.7)-.2,lerp(K[1],Hk[1],.7)-.7);rl_S(c,P.furL,.8)}
  /* the paw: pads beneath, claws peeping */
  rl_ells(c,[[Pw[0],Pw[1],2.5,1.8,g3-Math.PI/2]],fu,OUT,1);if(far)return;rl_ells(c,[[Pw[0]+Math.cos(g3)*.9,Pw[1]+Math.sin(g3)*.9,1.1,.7,g3]],P.pad);
  c.beginPath();for(const d of[-.7,0,.7]){const bx=Pw[0]+Math.cos(g3+d)*2,by=Pw[1]+Math.sin(g3+d)*2;c.moveTo(bx,by);c.lineTo(bx+Math.cos(g3+d)*1.2,by+Math.sin(g3+d)*1.2)}rl_S(c,P.talon,.8)}

/* an eagle's foreleg from the shoulder (x,y), shared by the drawing and gr_grip. f -1 tucked back, 0 hanging, 1 thrown forward;
   tu folds it under the chest to carry; gb shuts the toes. G = middle of the toe tips (a carried enemy hangs there) */
function gr_foreGeo(x,y,f,gb,tu){let g1=f>=0?lerp(1.72,.62,f):lerp(1.72,2.6,-f),g2=f>=0?lerp(1.32,.02,f):lerp(1.32,2.95,-f);g1=lerp(g1,1.2,tu);g2=lerp(g2,2,tu);
  const K=[x+Math.cos(g1)*6,y+Math.sin(g1)*6],A=[K[0]+Math.cos(g2)*6.6,K[1]+Math.sin(g2)*6.6],op=clamp(f,0,1)*(1-gb),base=g2-1.3+(1-op)*.15,curl=lerp(lerp(1.35,.3,op),1.95,gb);
  const T=[];let gx=0,gy=0;for(const q of[[base-.6*op-.2,4.6],[base+.05,5.3],[base+.5*op+.3,4.4],[g2+Math.PI-.5,2.8]]){const ex=A[0]+Math.cos(q[0])*q[1]*.62,ey=A[1]+Math.sin(q[0])*q[1]*.62,g=q[0]+curl;
    T.push([ex,ey,ex+Math.cos(g)*q[1]*.42,ey+Math.sin(g)*q[1]*.42,g]);gx+=T[T.length-1][2];gy+=T[T.length-1][3]}
  return{g1,g2,K,A,T,curl,G:[gx/4,gy/4]}}
function gr_fore(c,P,x,y,f,t,far,gb,tu){const D=P.D,Z=gr_foreGeo(x,y,f,gb||0,tu||0),g1=Z.g1,g2=Z.g2,K=Z.K,A=Z.A,curl=Z.curl,sc=far?P.scaleD:P.scale;
  const tp=[],tl=new Path2D();
  for(const q of Z.T){const ex=q[0],ey=q[1],fx=q[2],fy=q[3],g=q[4];tp.push([A[0],A[1],ex,ey,fx,fy]);
    const gt=g+curl*.6,nx=-Math.sin(gt),ny=Math.cos(gt);tl.moveTo(fx+nx*.75,fy+ny*.75);tl.quadraticCurveTo(fx+Math.cos(gt)*2.2+nx*.6,fy+Math.sin(gt)*2.2+ny*.6,fx+Math.cos(gt+.9)*2.7,fy+Math.sin(gt+.9)*2.7);tl.lineTo(fx-nx*.75,fy-ny*.75);tl.closePath()}
  c.beginPath();c.moveTo(K[0],K[1]);c.lineTo(A[0],A[1]);for(const q of tp){c.moveTo(q[0],q[1]);c.quadraticCurveTo(q[2],q[3],q[4],q[5])}rl_S(c,OUT,D?3.4:4.2);rl_S(c,D?(far?BONE2:BONE):sc,D?1.5:2.2);
  if(!D){c.beginPath();for(let i=1;i<4;i++){const u=i/4,mx=lerp(K[0],A[0],u),my=lerp(K[1],A[1],u),nx=-Math.sin(g2)*1.05,ny=Math.cos(g2)*1.05;c.moveTo(mx-nx,my-ny);c.lineTo(mx+nx,my+ny)}rl_S(c,P.scaleD,.6)}
  gr_fp(c,tl,D?(far?'#9a927e':BONE):P.talon);gr_sp(c,tl,OUT,.7);
  if(!D&&!far){c.beginPath();c.moveTo(lerp(K[0],A[0],.1)-.7,lerp(K[1],A[1],.1));c.lineTo(lerp(K[0],A[0],.9)-.7,lerp(K[1],A[1],.9));rl_S(c,P.scaleL,.6)}
  /* the feathered thigh, its points hanging over the knee */
  const mx=lerp(x,K[0],.55),my=lerp(y,K[1],.55),th=new Path2D();th.ellipse(mx,my,4.2,3.1,g1,0,TAU);
  for(const d of[-.55,0,.55]){const bx=K[0]+Math.cos(g1+Math.PI/2)*d*2.8-Math.cos(g1)*2.2,by=K[1]+Math.sin(g1+Math.PI/2)*d*2.8-Math.sin(g1)*2.2;th.moveTo(bx-Math.cos(g1+Math.PI/2)*1.3,by-Math.sin(g1+Math.PI/2)*1.3);th.lineTo(bx+Math.cos(g1)*2.6,by+Math.sin(g1)*2.6);th.lineTo(bx+Math.cos(g1+Math.PI/2)*1.3,by+Math.sin(g1+Math.PI/2)*1.3);th.closePath()}
  gr_U(c,th,far?P.chestD:P.chest,1.1);
  if(!far){c.beginPath();c.moveTo(mx-2.2,my-1.2);c.quadraticCurveTo(mx,my+.8,mx+2.2,my-1);c.moveTo(mx-1,my+1.6);c.quadraticCurveTo(mx+.8,my+3,mx+2.4,my+1.6);rl_S(c,P.chestD,.7)}}

function gr_body(c,P,t,rank){const D=P.D;
  const bp=new Path2D();bp.moveTo(7,-11.6);bp.bezierCurveTo(0,-13.4,-10,-12.8,-17,-11.3);bp.bezierCurveTo(-24,-10,-28.6,-5,-28.2,1);bp.bezierCurveTo(-27.8,6,-23,8.6,-17,8.4);
  bp.bezierCurveTo(-10,10.4,-1,10.8,6,10.3);bp.bezierCurveTo(13,10,18.6,6,18.7,-.5);bp.bezierCurveTo(18.6,-6,14,-11,7,-11.6);bp.closePath();
  gr_sp(c,bp,OUT,3);gr_fp(c,bp,P.fur);
  c.save();c.clip(bp);
  /* the eagle half: the breast feathers, their back edge in scallops */
  c.beginPath();c.moveTo(26,-18);c.lineTo(.5,-14);for(let i=1;i<=6;i++){const y0=-14+(i-1)*4.4,y1=-14+i*4.4,x0=.5+(i-1)*.7,x1=.5+i*.7;c.quadraticCurveTo((x0+x1)/2-3.8,(y0+y1)/2,x1,y1)}c.lineTo(26,16);c.closePath();rl_F(c,P.chest);
  c.beginPath();for(const r of[[7,-7],[11,-7.4],[15,-6.2],[5,-2.4],[9,-2.6],[13,-2],[17,-1],[7,2.2],[11,2.6],[15,3],[4,6],[9,6.6],[13,6.6]]){c.moveTo(r[0]-1.9,r[1]);c.quadraticCurveTo(r[0],r[1]+2.2,r[0]+1.9,r[1])}rl_S(c,P.chestD,.75);
  if(D){/* a rent in the flank: ribs over the dark, a cold light inside */
    c.beginPath();c.moveTo(-15,-4);c.lineTo(-11,-6.4);c.lineTo(-8,-4.8);c.lineTo(-4,-6.6);c.lineTo(-.6,-4);c.lineTo(-1.2,1.8);c.lineTo(-4.4,4.4);c.lineTo(-8.6,3.4);c.lineTo(-12.6,4.6);c.lineTo(-16,1.4);c.closePath();fs(c,'#120c16',OUT,1.1);
    glow(c,-8,0,9,P.ghost,.28+.1*Math.sin(t*3));
    c.beginPath();for(const x of[-13.4,-10.4,-7.4,-4.4]){c.moveTo(x,-5.4);c.quadraticCurveTo(x-1.6,-.4,x+.4,3.8)}rl_S(c,OUT,2);rl_S(c,BONE,1);
    c.beginPath();c.ellipse(-21,-3,2.6,1.8,.3,0,TAU);c.moveTo(-17.2,6.2);c.ellipse(-18.6,6.2,1.4,.9,0,0,TAU);rl_F(c,'#1a141e')}
  /* shade: the belly and the breast's right side in shadow, light along the back */
  c.beginPath();c.ellipse(-4,15,34,8.2,0,0,TAU);c.moveTo(24.6,2);c.ellipse(20,2,4.6,12,0,0,TAU);rl_F(c,D?'rgba(0,0,0,.32)':'rgba(80,40,10,.26)');
  c.beginPath();c.ellipse(-9,-14.4,21,4,-.03,0,TAU);rl_F(c,D?'rgba(200,200,255,.1)':'rgba(255,244,214,.32)');
  c.restore();
  /* the lion's coat: the haunch, tufts of fur */
  c.beginPath();c.moveTo(-11,-6.6);c.quadraticCurveTo(-20,-9.6,-24.4,-2.4);c.moveTo(-23,4.4);c.quadraticCurveTo(-25,1.6,-24.6,-.6);c.moveTo(-6,7.4);c.lineTo(-4.8,9.2);c.moveTo(-10,7.6);c.lineTo(-9.2,9.4);c.moveTo(-14,7);c.lineTo(-13.6,8.8);rl_S(c,P.furD,1);
  c.beginPath();c.moveTo(-3,-11.6);c.quadraticCurveTo(-12,-12.2,-19,-10.2);rl_S(c,P.furL,1.1);
  gr_sp(c,bp,OUT,1.4);
  if(rank>=2){/* the gold barding over the breast: a crescent plate, a raised rib, rivets, a griffin badge */
    const bd=new Path2D();bd.moveTo(10.4,-10);bd.bezierCurveTo(16.6,-8.6,20.2,-2.6,19.2,3.4);bd.bezierCurveTo(18.6,7,16,9.4,12.6,10.2);bd.lineTo(11.6,6.8);bd.bezierCurveTo(14.8,5.4,16,2,15.4,-1.6);bd.bezierCurveTo(14.8,-5,12.6,-7.2,9.6,-7.8);bd.closePath();
    gr_fp(c,bd,P.gold);gr_sp(c,bd,OUT,1.2);
    c.beginPath();c.moveTo(11.2,-8.6);c.bezierCurveTo(16,-6.8,18,-1.6,17.4,3);rl_S(c,P.goldL,.9);
    rl_ells(c,[[11.6,-8.3,.5],[15.6,-5.8,.5],[17.8,-1,.5],[17.4,4.4,.5],[14.4,8.4,.5]],P.goldD);
    ell(c,17.4,1,2.3,2.6);fs(c,D?'#1c1a22':P.teal,OUT,.9)}
  return bp}

/* the saddle cloth, the girth and the breast collar */
function gr_cloth(c,P,t,wind,rank){const fl=Math.sin(t*3.1)*.5*(1-wind*.5)+(wind?Math.sin(t*14)*.4:0);
  const cp=new Path2D();cp.moveTo(-13.4,-11.4);cp.lineTo(4.6,-11.6);cp.quadraticCurveTo(6.2,-6,5,.6+fl*.3);
  for(let i=0;i<5;i++){const x0=5-i*3.7,x1=5-(i+1)*3.7;cp.quadraticCurveTo((x0+x1)/2,2.8+fl*(i%2?.6:-.4),x1,.4+fl*.4)}cp.quadraticCurveTo(-14.6,-5,-13.4,-11.4);cp.closePath();
  gr_fp(c,cp,P.cloth);
  c.save();c.clip(cp);c.beginPath();c.ellipse(4,-4,4,10,0,0,TAU);c.moveTo(-6,3.6);c.ellipse(-5,4,12,3,0,0,TAU);rl_F(c,'rgba(10,40,50,.28)');c.restore();
  gr_sp(c,cp,OUT,1.2);
  /* gold trim along the hem, a gold bird on the cloth */
  c.beginPath();c.moveTo(5.2,-.6+fl*.3);for(let i=0;i<5;i++){const x0=5-i*3.7,x1=5-(i+1)*3.7;c.quadraticCurveTo((x0+x1)/2,1.6+fl*(i%2?.6:-.4),x1,-.8+fl*.4)}rl_S(c,P.gold,1.1);
  gr_bird(c,P,-4.6,-5.6,1.15,0);
  /* the girth round the belly, its buckle; the breast collar to the chest */
  c.beginPath();c.moveTo(-1.6,.6);c.quadraticCurveTo(-1,6,0,10.4);c.moveTo(4.8,-6.6);c.quadraticCurveTo(10,-3.8,15.6,-3.6);rl_S(c,OUT,3.4);rl_S(c,P.leather,1.8);
  rr(c,-2.4,3.4,2.6,2.4,.5);fs(c,P.gold,OUT,.8);rl_ells(c,[[8.4,-4.6,.45],[12,-3.7,.45]],P.gold);
  if(rank<2){ell(c,15.6,-3.6,1.5,1.5);fs(c,P.gold,OUT,.8)}}

/* a small gold bird (Tamsin's arms) at (x,y): wings up in a V, a fanned tail */
function gr_bird(c,P,x,y,s,g){if(P.star){gr_star(c,P,x,y,s);return}c.save();c.translate(x,y);c.rotate(g);c.scale(s,s);
  poly(c,[-2.8,-1.8,-1,-.4,-.2,-1.6,.2,-1.6,1,-.4,2.8,-1.8,1.6,.4,.6,.8,1,2.2,0,1.7,-1,2.2,-.6,.8,-1.6,.4]);fs(c,P.gold,OUT,.6);c.restore()}

function gr_neck(c,P,t){const D=P.D;
  const np=new Path2D();np.moveTo(3.6,-9);np.bezierCurveTo(6.6,-17.4,12,-23.4,18.4,-24.6);np.lineTo(26.2,-15.6);np.bezierCurveTo(23.2,-10,21.2,-4.6,18.6,1.2);np.lineTo(11,3);np.closePath();
  gr_fp(c,np,P.head);
  c.save();c.clip(np);
  /* the white hackles fall over the gold breast in a scalloped line */
  c.beginPath();c.moveTo(0,12);c.lineTo(2,-6);for(let i=1;i<=5;i++){const x0=2+(i-1)*4.6,x1=2+i*4.6,y0=-6-(i-1)*.9,y1=-6-i*.9;c.quadraticCurveTo((x0+x1)/2,(y0+y1)/2+3.6,x1,y1)}c.lineTo(30,12);c.closePath();rl_F(c,P.chest);
  c.beginPath();for(const r of[[9,-15],[13,-17],[17,-15.4],[11,-11.4],[15,-12.2],[20,-11.6],[22,-7]]){c.moveTo(r[0]-1.8,r[1]);c.quadraticCurveTo(r[0],r[1]+2.2,r[0]+1.8,r[1])}rl_S(c,D?P.headD:P.headD,.75);
  c.beginPath();c.ellipse(26,-8,4.6,12,.3,0,TAU);rl_F(c,D?'rgba(0,0,0,.3)':'rgba(60,50,30,.16)');
  if(D){c.beginPath();c.moveTo(8,-8);c.lineTo(11,-12);c.lineTo(14,-9);c.lineTo(12.6,-5);c.closePath();rl_F(c,'#120c16');c.beginPath();for(const x of[9.6,11.6]){c.moveTo(x,-10.4);c.lineTo(x+.6,-6.4)}rl_S(c,BONE,.9)}
  c.restore();
  c.beginPath();c.moveTo(3.6,-9);c.bezierCurveTo(6.6,-17.4,12,-23.4,18.4,-24.6);c.moveTo(26.2,-15.6);c.bezierCurveTo(23.2,-10,21.2,-4.6,18.6,1.2);rl_S(c,OUT,1.4);
  c.beginPath();c.moveTo(6.4,-13);c.bezierCurveTo(9,-18.6,13,-22,17.6,-23);rl_S(c,P.headL,1)}

/* Gale's head at (x,y) turned r, beak open 0..1; returns the bridle ring (body frame) for the reins */
function gr_ghead(c,P,x,y,r,open,t,rank){const D=P.D;c.save();c.translate(x,y);c.rotate(r);
  const hk=new Path2D();const ft=Math.sin(t*2.4)*.5;
  hk.moveTo(-.4,-5.8);hk.lineTo(-9+ft,-12.4);hk.lineTo(-4.6,-6.6);hk.lineTo(-11.4+ft,-7.6);hk.lineTo(-5.4,-3.4);hk.lineTo(-12+ft,-1.8);hk.lineTo(-5.2,.4);hk.lineTo(-10.6+ft,3.6);hk.lineTo(-3.6,4.6);hk.closePath();
  if(D){hk.moveTo(-8,-1);hk.lineTo(-14+ft,1.6);hk.lineTo(-8.4,2.6);hk.closePath()}
  gr_U(c,hk,D?'#2a2530':P.head,1.2);
  c.beginPath();c.moveTo(-2.6,-5.4);c.lineTo(-7.8+ft,-10.6);c.moveTo(-3.6,-2.6);c.lineTo(-9.8+ft,-2.2);c.moveTo(-3.4,1.4);c.lineTo(-8.8+ft,3);rl_S(c,D?'#4a4452':P.streak,.8);
  const sk=new Path2D();sk.moveTo(-4.6,4.6);sk.bezierCurveTo(-6.8,1,-5.8,-6.3,.4,-6.7);sk.bezierCurveTo(4.4,-6.9,6.6,-5,7,-3.2);sk.lineTo(7.2,2);sk.bezierCurveTo(6,5.6,1,6.8,-4.6,4.6);sk.closePath();
  gr_fp(c,sk,P.head);c.save();c.clip(sk);c.beginPath();c.ellipse(3,6.4,7,3.6,0,0,TAU);rl_F(c,D?'rgba(60,50,40,.35)':'rgba(90,70,40,.18)');
  if(D){c.beginPath();c.moveTo(-2,-6);c.lineTo(-.6,-3.6);c.lineTo(-1.8,-2);c.moveTo(-4,1);c.lineTo(-1.6,2.2);rl_S(c,'#6e5a4a',.6)}c.restore();gr_sp(c,sk,OUT,1.3);
  if(!D){c.beginPath();c.moveTo(1.6,-.9);c.quadraticCurveTo(-1.6,-.4,-4.4,1.2);c.moveTo(-1.4,-4.6);c.lineTo(-3,-3.8);c.moveTo(.4,-5.4);c.lineTo(-.8,-4.2);rl_S(c,P.streak,1);
    c.beginPath();c.moveTo(-2.4,-5.4);c.quadraticCurveTo(1,-6.6,4,-5.8);rl_S(c,P.headL,.9)}
  /* the beak: the lower mandible (the mouth when open), the hooked upper one, the cere and the nostril */
  const om=open*1.9;
  if(om>.2){poly(c,[7,1.2,11.6,1.4,10.6,1.8+om,7,2.6+om*.4]);fs(c,P.mouth,null)}
  c.beginPath();c.moveTo(7,2.2);c.lineTo(11.2,1.8+om);c.quadraticCurveTo(10,4.2+om*1.1,6.4,4.4+om*.3);c.closePath();fs(c,P.beakD,OUT,.9);
  const bk=new Path2D();bk.moveTo(6.2,-4.3);bk.bezierCurveTo(10.6,-5.4,14.6,-2.8,14.4,1.4);bk.quadraticCurveTo(14.1,3.8,12.6,4.4);bk.quadraticCurveTo(13,2.4,11.4,1.5);bk.lineTo(7,1.6);bk.closePath();
  gr_fp(c,bk,P.beak);c.beginPath();c.moveTo(13.5,.2);c.quadraticCurveTo(14.4,2.6,12.6,4.4);c.quadraticCurveTo(13,2.4,11.8,1.6);c.closePath();rl_F(c,P.beakT);
  c.beginPath();c.moveTo(7.4,1.2);c.lineTo(11.4,1);rl_S(c,P.beakD,.9);gr_sp(c,bk,OUT,1.2);c.beginPath();c.moveTo(7.6,-4);c.quadraticCurveTo(11,-4.4,13.3,-1.6);rl_S(c,P.beakL,1);
  poly(c,[5.8,-4.6,7.8,-4.8,7.8,1.7,6.2,2]);fs(c,P.cere,OUT,.8);ell(c,9.2,-2.4,.75,.45);rl_F(c,OUT);
  /* the eye and the brow */
  if(D){ell(c,3,-1.8,2.1,1.9);rl_F(c,'#0e0a12');const f=.75+.25*Math.sin(t*5.3);glow(c,3.2,-1.8,9,P.ghost,.75*f);rl_ells(c,[[3.3,-1.8,1,1]],`rgba(190,230,255,${f.toFixed(2)})`);rl_ells(c,[[3.1,-2.1,.4,.4]],'#ffffff');
    c.beginPath();c.moveTo(.4,-4.1);c.quadraticCurveTo(3.4,-4.9,6.4,-2.8);rl_S(c,OUT,1.4)}
  else{ell(c,3.2,-1.6,1.55,1.35);fs(c,P.eye,OUT,.9);rl_ells(c,[[3.6,-1.6,.72,.95]],'#1b1020');rl_ells(c,[[3.05,-2.05,.38,.38]],'#ffffff');
    c.beginPath();c.moveTo(.6,-3.5);c.quadraticCurveTo(3.4,-4.7,6.5,-2.7);rl_S(c,OUT,1.7);c.beginPath();c.moveTo(.8,-4.6);c.quadraticCurveTo(3.4,-5.6,5.8,-4.2);rl_S(c,P.headL,.8)}
  /* the bridle: a cheek strap and a noseband, a ring for the reins */
  c.beginPath();c.moveTo(-1.6,-6.2);c.lineTo(.8,4.8);c.moveTo(5.4,-4.6);c.quadraticCurveTo(4.6,-1,5.6,2.6);rl_S(c,OUT,2.2);rl_S(c,P.leather,1);
  ell(c,5.4,3,1,1);c.moveTo(.35,1.6);c.ellipse(-.1,1.6,.45,.45,0,0,TAU);c.strokeStyle=rl_k(OUT);c.lineWidth=1.6;c.stroke();c.strokeStyle=rl_k(P.gold);c.lineWidth=.7;c.stroke();
  if(rank>=2){/* the brow plate, with a spike */
    const bp=new Path2D();bp.moveTo(-2.2,-6);bp.quadraticCurveTo(-.2,-7,.8,-7.2);bp.lineTo(1.6,-11);bp.lineTo(3.2,-7.4);bp.quadraticCurveTo(5.4,-6.6,6.8,-4.6);bp.lineTo(5.8,-3.4);bp.quadraticCurveTo(2.4,-5.6,-1.4,-4.4);bp.closePath();
    gr_fp(c,bp,P.gold);gr_sp(c,bp,OUT,1);c.beginPath();c.moveTo(-1,-6.1);c.quadraticCurveTo(2.6,-7.8,5.8,-4.9);rl_S(c,P.goldL,.7);
    rl_ells(c,[[.2,-5.6,.4],[3,-6.2,.4],[5.2,-4.6,.4]],P.goldD)}
  c.restore();const cr=Math.cos(r),sr=Math.sin(r);return[x+5.4*cr-3*sr,y+5.4*sr+3*cr]}

/* the saddle: a high cantle behind, the seat, the pommel; the stirrup leather */
function gr_saddle(c,P,foot){const sp=new Path2D();sp.moveTo(-12.6,-17.4);sp.quadraticCurveTo(-11,-12.8,-7.4,-12.2);sp.lineTo(1.6,-12.4);sp.quadraticCurveTo(3.6,-12.8,4.4,-16);
  sp.quadraticCurveTo(6.2,-15.6,6,-12.6);sp.quadraticCurveTo(5.2,-9.6,2,-9.4);sp.lineTo(-10.6,-9.6);sp.quadraticCurveTo(-14.2,-11,-14.4,-16.4);sp.closePath();
  gr_fp(c,sp,P.leather);c.beginPath();c.moveTo(-13.6,-12.6);c.quadraticCurveTo(-8,-9.4,4,-10.2);c.lineTo(4,-9.4);c.lineTo(-10.6,-9.6);c.closePath();rl_F(c,P.leatherD);gr_sp(c,sp,OUT,1.2);
  c.beginPath();c.moveTo(-12.8,-16.2);c.quadraticCurveTo(-11.4,-13.4,-7.4,-13);rl_S(c,P.leatherL,.9);rl_ells(c,[[-12.6,-14.6,.5],[-9.4,-11,.45],[-4.4,-10.9,.45],[.6,-11,.45],[4.6,-14,.5]],P.gold);
  c.beginPath();c.moveTo(-2.2,-10.4);c.lineTo(foot[0]-.4,foot[1]-2.2);rl_S(c,OUT,2.4);rl_S(c,P.leatherD,1.1)}

/* ---------- Tamsin ---------- */
/* her head (local: the head's centre, face to the right): face, eye, the open helm (rank 2+ winged), a teal plume */
function gr_thead(c,P,t,rank,wind){const D=P.D;
  /* the hair at the nape, under the helm */
  c.beginPath();c.moveTo(-5.6,-1.6);c.quadraticCurveTo(-6.4,3,-3.6,5.2);c.lineTo(-1.6,2);c.quadraticCurveTo(-2,-.6,-.6,-2);c.closePath();fs(c,P.hair,OUT,1);
  const fp=new Path2D();fp.moveTo(-2.2,5.8);fp.quadraticCurveTo(-5,3,-4.8,-1.4);fp.quadraticCurveTo(-4.6,-6.4,1,-6.6);fp.quadraticCurveTo(5.4,-6.4,6,-2.4);fp.lineTo(7.5,.9);fp.lineTo(6,1.5);
  fp.quadraticCurveTo(6.5,4,4.4,5.1);fp.quadraticCurveTo(1.8,5.8,.6,4.4);fp.lineTo(.8,6.4);fp.closePath();gr_fp(c,fp,P.skin);gr_sp(c,fp,OUT,1.2);
  c.beginPath();c.moveTo(.6,4.4);c.quadraticCurveTo(1.8,5.8,4.4,5.1);c.quadraticCurveTo(5.2,4.4,5.4,3.6);c.quadraticCurveTo(3,4.6,1.4,2.8);c.closePath();rl_F(c,D?'rgba(20,30,40,.35)':'rgba(150,70,40,.2)');
  if(D){const f=.75+.25*Math.sin(t*4.1+1);glow(c,4,-1.4,7,P.ghost,.7*f);c.beginPath();c.ellipse(4,-1.5,1.3,1.1,0,0,TAU);rl_F(c,'#0e0a12');rl_ells(c,[[4.2,-1.5,.7,.6]],`rgba(200,236,255,${f.toFixed(2)})`);
    rl_lines(c,[2.8,-3.1,5.4,-2.9,4.5,3.4,5.8,3.3],OUT,.9)}
  else{rl_ells(c,[[4.1,-1.5,.85,1.05]],'#2b1a12');rl_ells(c,[[4.4,-1.85,.33,.33]],'#fff6e6');rl_lines(c,[2.7,-3.2,5.5,-3.5,3.3,-.7,3.4,-1.4],P.hairD,.8);
    c.beginPath();c.moveTo(4.6,3.3);c.quadraticCurveTo(5.4,3.6,6.1,3.1);rl_S(c,P.lip,.9)}
  /* the plume (rank 1) or the helm's wings (rank 2+) behind */
  const fl=Math.sin(t*4)*.8+(wind?Math.sin(t*13)*.8:0);
  if(rank<2){c.beginPath();c.moveTo(-1.4,-8.4);c.bezierCurveTo(-5,-12.6+fl*.4,-10,-10.6,-14-wind*2,-6.4+fl-wind*2.4);c.quadraticCurveTo(-9,-6.6,-5.8,-6.6);c.closePath();fs(c,P.teal,OUT,1.1);
    c.beginPath();c.moveTo(-2.4,-9);c.bezierCurveTo(-5.6,-11.4,-9.4,-10,-12.4,-7.4+fl*.8-wind*2);rl_S(c,P.tealL,.8)}
  else{for(const s of[[0,1],[1,.8]]){c.save();c.translate(-3.4+s[0]*1.6,-6+s[0]*-.4);c.scale(s[1],s[1]);c.rotate(-s[0]*.25+Math.sin(t*3)*.03);
      const w=new Path2D();w.moveTo(0,0);w.quadraticCurveTo(-3,-6,-4.6,-12.6);w.quadraticCurveTo(-6.6,-8.6,-9.8,-9.4);w.quadraticCurveTo(-7.6,-5.4,-10.4,-4.6);w.quadraticCurveTo(-7,-2.2,-8.6,.6);w.quadraticCurveTo(-4,1.4,0,1.4);w.closePath();
      if(D){gr_fp(c,w,'#2a2630');gr_sp(c,w,OUT,1);c.beginPath();c.moveTo(-.4,.6);c.lineTo(-4.6,-12.2);c.moveTo(-1.4,.2);c.lineTo(-9.4,-9);c.moveTo(-1.6,.8);c.lineTo(-9.8,-4.4);rl_S(c,BONE2,.9)}
      else if(s[0]){gr_fp(c,w,P.headD);gr_sp(c,w,OUT,1)}
      else{gr_fp(c,w,P.head);gr_sp(c,w,OUT,1);c.beginPath();c.moveTo(-1.6,-1);c.quadraticCurveTo(-4.4,-5,-5.4,-9.6);c.moveTo(-2,.2);c.quadraticCurveTo(-5.6,-2.6,-8.4,-4.4);rl_S(c,P.headD,.7);
        c.beginPath();c.moveTo(0,1.2);c.quadraticCurveTo(-2.6,-3.4,-4.4,-11.8);rl_S(c,P.gold,1.1)}c.restore()}}
  /* the open helm: a rounded skull with a gold brow band and comb, a cheek guard, a flared neck guard */
  const hp=new Path2D();hp.moveTo(6.1,-3.3);hp.quadraticCurveTo(5.6,-8.8,-.6,-9.2);hp.quadraticCurveTo(-6.6,-8.8,-6.8,-1.8);hp.lineTo(-7.8,3.2);hp.lineTo(-3.8,2.6);hp.lineTo(-1.4,1.4);
  hp.quadraticCurveTo(-.4,4.6,1.5,4.7);hp.lineTo(2.2,-1.4);hp.quadraticCurveTo(3.6,-2.8,6.1,-3.3);hp.closePath();
  gr_fp(c,hp,P.steel);c.save();c.clip(hp);c.beginPath();c.ellipse(5.4,-4,3.6,7,0,0,TAU);c.moveTo(1,4);c.ellipse(-2,3.6,6,2.6,0,0,TAU);rl_F(c,D?'rgba(0,0,0,.3)':'rgba(40,50,95,.2)');c.restore();gr_sp(c,hp,OUT,1.2);
  c.beginPath();c.moveTo(-5,-5.4);c.quadraticCurveTo(-3.6,-8,-.6,-8.2);rl_S(c,P.steelL,1.1);
  c.beginPath();c.moveTo(6,-3.3);c.quadraticCurveTo(0,-4.2,-6.6,-2.2);rl_S(c,OUT,2.6);rl_S(c,P.gold,1.3);
  c.beginPath();c.moveTo(4.6,-6.4);c.quadraticCurveTo(1,-10.6,-4.6,-8);rl_S(c,OUT,2.4);rl_S(c,P.gold,1.1);
  rl_ells(c,[[-4.6,-2.4,.42],[-1.8,-3.1,.42],[1.2,-3.5,.42],[-.2,1,.4],[.6,3.4,.4]],D?P.steelL:P.goldD)}

/* the cloak from her shoulders (rider frame), blown back in the world's wind: wb = the way back, wd = down, both in the rider frame */
function gr_cloak(c,P,t,wind,rank,wb,wd){const D=P.D,G=rank>=3,L=G?19:14,n=7,top=[],bot=[];
  const sx=-3.8,sy=-13.2,ex=1.6,ey=-14,dr=lerp(.85,.25,wind);
  for(let i=0;i<=n;i++){const u=i/n,fl=Math.sin(t*(wind?12:3.4)-u*4)*u*(wind?1.7:1.2),dx=wb[0]*L*u+wd[0]*L*u*dr,dy=wb[1]*L*u+wd[1]*L*u*dr,w=lerp(G?5:4.4,G?12:8.6,Math.pow(u,.8))+(i%2?.9:-.3)*u;
    top.push([sx+dx+wd[0]*fl,sy+dy+wd[1]*fl]);bot.push([ex+dx*1.05+wd[0]*(fl+w),ey+dy*1.05+wd[1]*(fl+w)])}
  const p=new Path2D();p.moveTo(top[0][0],top[0][1]);for(let i=1;i<=n;i++)p.lineTo(top[i][0],top[i][1]);
  for(let i=n;i>0;i--){const a=bot[i],b=bot[i-1],j=D&&i%2?2:0;p.quadraticCurveTo((a[0]+b[0])/2+wd[0]*(1.4+j),(a[1]+b[1])/2+wd[1]*(1.4+j),b[0],b[1])}p.closePath();
  gr_fp(c,p,P.teal);
  /* the folds: deep troughs from the shoulders out to the hem, lit ridges between */
  c.save();c.clip(p);c.beginPath();for(const i of[2,4,6]){const a=top[i-1],b=bot[i],e=bot[Math.min(n,i+1)];c.moveTo(lerp(a[0],top[i][0],.5),lerp(a[1],top[i][1],.5));c.lineTo(b[0]+wd[0]*2,b[1]+wd[1]*2);c.lineTo(lerp(b[0],e[0],.7)+wd[0]*2,lerp(b[1],e[1],.7)+wd[1]*2);c.closePath()}
  rl_F(c,D?'rgba(0,0,0,.4)':'rgba(10,50,60,.32)');
  if(G&&!D){c.beginPath();c.moveTo(bot[0][0],bot[0][1]);for(let i=1;i<=n;i++)c.lineTo(bot[i][0],bot[i][1]);for(let i=n;i>=0;i--)c.lineTo(lerp(top[i][0],bot[i][0],.82),lerp(top[i][1],bot[i][1],.82));c.closePath();rl_F(c,P.goldL)}
  c.restore();gr_sp(c,p,OUT,1.2);
  c.beginPath();for(const i of[1,3,5]){const a=top[i],b=bot[i];c.moveTo(lerp(a[0],b[0],.15),lerp(a[1],b[1],.15));c.lineTo(lerp(a[0],b[0],.7),lerp(a[1],b[1],.7))}c.moveTo(top[0][0],top[0][1]);for(let i=1;i<=n;i++)c.lineTo(top[i][0]+wd[0]*.8,top[i][1]+wd[1]*.8);rl_S(c,P.tealL,.9);
  if(G||D){c.beginPath();for(let i=0;i<=n;i++){const x=lerp(top[i][0],bot[i][0],.8),y=lerp(top[i][1],bot[i][1],.8);i?c.lineTo(x,y):c.moveTo(x,y)}rl_S(c,D?P.tealL:P.gold,1.1)}
  return[bot[n][0],bot[n][1]]}

/* the braid down her back from (x,y) (rider frame), swinging; a gold tie */
function gr_braid(c,P,x,y,t,wind,wb,wd){const n=5,pts=[];let px=x,py=y;const sw=Math.sin(t*2.6)*.35;
  for(let i=0;i<n;i++){const u=(i+1)/n,g=lerp(.3,1,u),dx=wd[0]*(1-wind*g*.7)+wb[0]*(.35+wind*g)+Math.sin(sw+i*.3)*.15,dy=wd[1]*(1-wind*g*.7)+wb[1]*(.35+wind*g),l=2.6/Math.hypot(dx,dy);px+=dx*l;py+=dy*l;pts.push([px,py])}
  const p=new Path2D();for(let i=0;i<n;i++){const q=pts[i],r=1.75-i*.15;p.moveTo(q[0]+r,q[1]);p.ellipse(q[0],q[1],r,r*.8,Math.atan2(wd[1],wd[0])+(i%2?.5:-.5),0,TAU)}
  gr_U(c,p,P.hair,1);c.beginPath();let q0=[x,y];for(const q of pts){c.moveTo(q0[0]-.6,q0[1]);c.lineTo(q[0]+.6,q[1]);q0=q}rl_S(c,P.hairL,.6);
  const e=pts[n-1];ell(c,e[0],e[1],1,.8);fs(c,P.D?P.tealL:P.gold,OUT,.7);
  c.beginPath();c.moveTo(e[0],e[1]);c.quadraticCurveTo(e[0]+wd[0]*2+wb[0]*1.4,e[1]+wd[1]*2+wb[1]*1.4,e[0]+wd[0]*3.4+wb[0]*2.6,e[1]+wd[1]*3.4+wb[1]*2.6);rl_S(c,OUT,2);rl_S(c,P.hair,1)}

/* the lance from hand H along g (body frame) with its pennon or banner, or (dead) the lantern; wb, wd: world back and down in the body frame */
function gr_lance(c,P,H,g,t,rank,wind,wb,wd,crack,part){const D=P.D,dx=Math.cos(g),dy=Math.sin(g),nx=-dy,ny=dx,at=d=>[H[0]+dx*d,H[1]+dy*d],B=at(-11),Tp=at(31);
  /* part 'flag': the pennon / banner (or the dead rag), drawn behind her; part 'lance': the lantern, the shaft, the head, the storm-light */
  if(part==='flag'&&D){/* a rag of black pennon */
    const a0=at(23.4),a1=at(19.6),fl=Math.sin(t*3)*.6;const p=new Path2D();p.moveTo(a0[0],a0[1]);p.lineTo(a0[0]+wb[0]*7+wd[0]*(1.4+fl),a0[1]+wb[1]*7+wd[1]*(1.4+fl));p.lineTo(a0[0]+wb[0]*5+wd[0]*(3+fl),a0[1]+wb[1]*5+wd[1]*(3+fl));
    p.lineTo(a0[0]+wb[0]*8.4+wd[0]*(4.6+fl),a0[1]+wb[1]*8.4+wd[1]*(4.6+fl));p.lineTo(a1[0]+wb[0]*3+wd[0]*1.2,a1[1]+wb[1]*3+wd[1]*1.2);p.lineTo(a1[0],a1[1]);p.closePath();gr_fp(c,p,P.pen);gr_sp(c,p,OUT,1);
    return}
  if(D){/* the corpse-light lantern hung on a short chain under the head */
    const h0=at(25.2),sw=Math.sin(t*2.2)*.25,lx=h0[0]+wd[0]*3.4+Math.sin(sw)*1.4,ly=h0[1]+wd[1]*3.4;
    c.beginPath();c.moveTo(h0[0],h0[1]);c.lineTo(lx,ly);rl_S(c,OUT,1.4);rl_S(c,'#6a6070',.6);
    const f=.75+.25*Math.sin(t*7.3)*Math.sin(t*2.9+1);glow(c,lx+wd[0]*4.6,ly+wd[1]*4.6,13,P.ghost,.5*f+.2);
    c.save();c.translate(lx,ly);c.rotate(Math.atan2(wd[1],wd[0])-Math.PI/2);
    poly(c,[-2.6,1.8,2.6,1.8,0,-.2]);fs(c,'#3a3440',OUT,.9);rr(c,-2.3,1.8,4.6,5.6,1);fs(c,`rgba(150,215,255,${(.55+.3*f).toFixed(2)})`,OUT,1);rl_lines(c,[0,1.8,0,7.4,-2.3,4.6,2.3,4.6],'#3a3440',.8);
    rr(c,-2.7,7.2,5.4,1.3,.5);fs(c,'#3a3440',OUT,.8);rl_ells(c,[[0,4.6,.8,1.6*f]],'#ffffff');c.restore()}
  else if(part==='flag'){const big=rank>=3,a0=at(big?26.6:26.4),a1=at(big?19.6:20.8),L=big?34:16,n=big?9:7,top=[],bot=[];
    for(let i=0;i<=n;i++){const u=i/n,dr=lerp(.24,.06,wind),fl=Math.sin(t*(wind?13:4.6)-u*4.4)*u*(wind?1.5:1.1)*(big?1.3:1);
      const ux=wb[0]+wd[0]*dr,uy=wb[1]+wd[1]*dr;top.push([a0[0]+ux*L*u+wd[0]*fl,a0[1]+uy*L*u+wd[1]*fl]);bot.push([a1[0]+ux*L*u*(big?1.02:.95)+wd[0]*(fl-u*(big?.6:1.6)),a1[1]+uy*L*u*(big?1.02:.95)+wd[1]*(fl-u*(big?.6:1.6))])}
    const p=new Path2D();p.moveTo(top[0][0],top[0][1]);for(let i=1;i<=n;i++)p.lineTo(top[i][0],top[i][1]);
    const m=[(top[n][0]+bot[n][0])/2,(top[n][1]+bot[n][1])/2],back=[-(wb[0]),-(wb[1])];p.lineTo(m[0]+back[0]*(big?5:3.6),m[1]+back[1]*(big?5:3.6));for(let i=n;i>=0;i--)p.lineTo(bot[i][0],bot[i][1]);p.closePath();
    gr_fp(c,p,P.pen);c.save();c.clip(p);c.beginPath();for(let i=0;i<=n;i++){const q=bot[i];c.lineTo(q[0]-wd[0]*(big?2.4:1.3),q[1]-wd[1]*(big?2.4:1.3))}for(let i=n;i>=0;i--)c.lineTo(bot[i][0]+wd[0]*2,bot[i][1]+wd[1]*2);c.closePath();rl_F(c,P.penD);c.restore();gr_sp(c,p,OUT,1.1);
    c.beginPath();c.moveTo(top[0][0],top[0][1]);for(let i=1;i<=n;i++)c.lineTo(top[i][0]+wd[0]*.7,top[i][1]+wd[1]*.7);rl_S(c,P.penL,.8);
    if(big){c.beginPath();c.moveTo(top[0][0],top[0][1]);for(let i=1;i<=n;i++)c.lineTo(top[i][0],top[i][1]);c.lineTo(m[0]+back[0]*5,m[1]+back[1]*5);for(let i=n;i>=0;i--)c.lineTo(bot[i][0],bot[i][1]);rl_S(c,OUT,2.6);rl_S(c,P.gold,1.3)}
    const bi=big?2:3,bq=[(top[bi][0]+bot[bi][0])/2,(top[bi][1]+bot[bi][1])/2];gr_bird(c,P,bq[0],bq[1],big?1.25:.82,Math.atan2(wb[1],wb[0])+Math.PI)}
  if(part==='flag')return;
  /* the shaft, its light edge, gold bands, the leather grip, the vamplate, the head */
  c.beginPath();c.moveTo(B[0],B[1]);c.lineTo(Tp[0]-dx*4.4,Tp[1]-dy*4.4);rl_S(c,OUT,3.9);rl_S(c,P.shaft,2.3);
  c.beginPath();c.moveTo(B[0]-nx*.55,B[1]-ny*.55);c.lineTo(Tp[0]-dx*5-nx*.55,Tp[1]-dy*5-ny*.55);rl_S(c,P.shaftL,.6);
  c.beginPath();for(const d of[-10,9,17.4]){const q=at(d);c.moveTo(q[0]+nx*1.5,q[1]+ny*1.5);c.lineTo(q[0]-nx*1.5,q[1]-ny*1.5)}rl_S(c,OUT,2.4);rl_S(c,P.gold,1.1);
  c.beginPath();const g0=at(-3.4),g1=at(1.4);c.moveTo(g0[0],g0[1]);c.lineTo(g1[0],g1[1]);rl_S(c,OUT,3.6);rl_S(c,P.leather,2.2);
  const v0=at(2.2),v1=at(6.6);poly(c,[v0[0]+nx*3.4,v0[1]+ny*3.4,v1[0]+nx*1.4,v1[1]+ny*1.4,v1[0]-nx*1.4,v1[1]-ny*1.4,v0[0]-nx*3.4,v0[1]-ny*3.4]);fs(c,P.steel,OUT,1);
  c.beginPath();c.moveTo(v0[0]-nx*2.6,v0[1]-ny*2.6);c.lineTo(v1[0]-nx*1,v1[1]-ny*1);rl_S(c,P.steelL,.8);
  const s0=at(26.2),h1=at(27.4),h2=at(30),tp=at(33.6);
  poly(c,[s0[0]+nx*.9,s0[1]+ny*.9,h1[0]+nx*1.9,h1[1]+ny*1.9,h2[0]+nx*1.5,h2[1]+ny*1.5,tp[0],tp[1],h2[0]-nx*1.5,h2[1]-ny*1.5,h1[0]-nx*1.9,h1[1]-ny*1.9,s0[0]-nx*.9,s0[1]-ny*.9]);fs(c,P.blade,OUT,1);
  c.beginPath();c.moveTo(h1[0],h1[1]);c.lineTo(tp[0]-dx*.8,tp[1]-dy*.8);rl_S(c,P.bladeD,.7);
  /* the storm-light running up the lance (the skill) */
  if(crack>.02){const fr=Math.floor(t*18),pts=[];for(let i=0;i<=8;i++){const u=i/8,q=at(lerp(2,31,u)),j=(gr_hash(fr*13+i)-.5)*3.2*(i&&i<8?1:.2);pts.push([q[0]+nx*j,q[1]+ny*j])}
    glow(c,Tp[0],Tp[1],20*crack,'170,220,255',.6*crack);glow(c,H[0]+dx*14,H[1]+dy*14,14*crack,'170,220,255',.35*crack);
    c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(const q of pts)c.lineTo(q[0],q[1]);for(let b=0;b<3;b++){const q=pts[3+b*2],s=gr_hash(fr*7+b)>.5?1:-1,l=3+gr_hash(fr*5+b)*3;c.moveTo(q[0],q[1]);c.lineTo(q[0]+nx*s*l+dx*1.5,q[1]+ny*s*l+dy*1.5);c.lineTo(q[0]+nx*s*l*1.4+dx*3.4,q[1]+ny*s*l*1.4+dy*3.4)}
    c.strokeStyle=rl_k(`rgba(110,190,255,${(.7*crack).toFixed(2)})`);c.lineWidth=2.6;c.stroke();c.strokeStyle=rl_k(`rgba(240,250,255,${crack.toFixed(2)})`);c.lineWidth=.9;c.stroke()}}

/* ---------- the whole hero ---------- */
function gr_hero(c,a,k,t,o){o=o||{};const rank=Math.max(1,Math.min(3,(o.rank|0)||1)),sk=clamp(+o.sk||0,0,1);k=clamp(+k||0,0,1);a=+a||0;t=+t||0;
  gr_draw(c,gr_pal(rank,!!DEAD),gr_pose(a,k,t,sk,o.q,!!o.carry),t,rank,null)}
/* the whole griffin and rider from a pose Q; E = {eyrie:true} for the King's eyrie riders (closed helm, no braid) */
function gr_draw(c,P,Q,t,rank,E){const D=P.D,EY=!!(E&&E.eyrie);
  c.save();c.lineCap='round';c.lineJoin='round';
  /* the shadow darkens as she comes down (the game draws the light one), the rush of the swoop */
  if(!REMAP&&Q.drop>.04){c.beginPath();c.ellipse(Q.x*.7,1,10+7*Q.drop,4+2.4*Q.drop,0,0,TAU);c.fillStyle=`rgba(20,20,45,${(.2*Q.drop).toFixed(3)})`;c.fill()}
  if(!REMAP&&Q.swoop>.05){c.beginPath();for(const s of[[-14,-12,0],[-6,-22,1],[-20,-2,2]]){const x0=Q.x+s[0],y0=Q.y+s[1];c.moveTo(x0,y0);c.lineTo(x0-14-s[2]*3,y0-22-s[2]*4)}
    c.strokeStyle=D?`rgba(150,210,255,${(.35*Q.swoop).toFixed(2)})`:`rgba(255,255,255,${(.55*Q.swoop).toFixed(2)})`;c.lineWidth=1.6;c.stroke()}
  c.translate(Q.x,Q.y);c.rotate(Q.pitch);
  const lr=Q.lean-Q.pitch,cl=Math.cos(lr),sl=Math.sin(lr),RH=[-4.2,-12.6],R=(x,y)=>[RH[0]+x*cl-y*sl,RH[1]+x*sl+y*cl];
  /* the world's back and down in the body frame, and in the rider frame */
  const cp=Math.cos(Q.pitch),spn=Math.sin(Q.pitch),wb=[-cp,spn],wd=[spn,cp],ct=Math.cos(Q.lean),st=Math.sin(Q.lean),rwb=[-ct,st],rwd=[st,ct];
  const sw=Math.sin(t*1.5+.4);
  /* behind: the far wing, the tail, the far legs */
  gr_wing(c,P,8.6,-11.2,Q.thF,Q.sp,Q.fo,Q.L*.98,true,t);
  gr_tail(c,P,Q.tail,t);
  gr_hind(c,P,-13.4,2.4,Q.hind,t,true,-sw);
  gr_fore(c,P,12.4,4.6,Q.fore*.9,t,true,Q.grab,Q.tuck);
  /* the body, the cloth and straps, the near legs */
  gr_body(c,P,t,rank);
  gr_cloth(c,P,t,Q.wind,rank);
  gr_hind(c,P,-16.4,3.4,Q.hind,t,false,sw);
  gr_fore(c,P,9.4,6,Q.fore,t,false,Q.grab,Q.tuck);
  /* the neck and head */
  gr_neck(c,P,t);
  const ring=gr_ghead(c,P,22.4,-17.4,Q.hr,Q.beak,t,rank);
  /* the near wing (Tamsin sits over its root) */
  gr_wing(c,P,6.4,-8.4,Q.th,Q.sp,Q.fo,Q.L*1.18,false,t);
  /* her near leg's foot in the stirrup: worked out first for the stirrup leather */
  const knee=Q.wind>.5||Q.drop>.3?[3,-8.6]:[3.6,-6.4],foot=Q.wind>.5||Q.drop>.3?[.4,-.8]:[2.2,1.4];
  gr_saddle(c,P,foot);
  /* Tamsin: the pennon behind her, cloak, braid, the far arm on the reins, the body, the near leg, the head, the near arm and the lance */
  const SF=R(2.2,-12.8),HF=R(8.6,-6.6),SN=R(-.4,-12.4),lg=Q.la-Q.pitch,H=my_reach(SN[0],SN[1],...R(Q.gx,Q.gy),12);
  gr_lance(c,P,H,lg,t,rank,Q.wind,wb,wd,Q.crack,'flag');
  c.save();c.translate(RH[0],RH[1]);c.rotate(lr);gr_cloak(c,P,t,Q.wind,rank,rwb,rwd);c.restore();
  my_arm(c,SF,my_reach(SF[0],SF[1],HF[0],HF[1],11.4),6,6,.2,1,D?P.steelDD:P.steelDD,3);
  c.beginPath();c.moveTo(HF[0],HF[1]);c.quadraticCurveTo((HF[0]+ring[0])/2,(HF[1]+ring[1])/2+3,ring[0],ring[1]);rl_S(c,OUT,1.7);rl_S(c,P.leather,.8);
  ell(c,HF[0],HF[1],1.7,1.6);fs(c,P.glove,OUT,.9);
  /* the body (rider frame) */
  c.save();c.translate(RH[0],RH[1]);c.rotate(lr);
  {const tp=new Path2D();tp.moveTo(-4.2,.4);tp.quadraticCurveTo(-5.8,-7,-4.4,-13.2);tp.quadraticCurveTo(0,-15.4,3.8,-13.6);tp.quadraticCurveTo(5.8,-8,3.8,.4);tp.closePath();gr_fp(c,tp,P.steel);gr_sp(c,tp,OUT,1.3);
    /* the surcoat: teal with gold trim, split over the saddle */
    const sc=new Path2D();sc.moveTo(-4.4,-12.2);sc.lineTo(-1.6,-12.8);sc.lineTo(.2,-9.4);sc.lineTo(2.4,-12.8);sc.lineTo(4,-12.4);sc.quadraticCurveTo(5.8,-6,4.4,-1);sc.lineTo(7.4,3.2);sc.lineTo(1.4,3);sc.lineTo(.4,-.6);sc.lineTo(-1,3.4);sc.lineTo(-7.2,3.2);sc.lineTo(-4.8,-1);sc.quadraticCurveTo(-5.8,-7,-4.4,-12.2);sc.closePath();
    gr_fp(c,sc,P.teal);c.save();c.clip(sc);c.beginPath();c.moveTo(1.6,-14);c.lineTo(8,-14);c.lineTo(8,4);c.lineTo(1.4,4);c.quadraticCurveTo(4,-4,1.6,-14);c.closePath();rl_F(c,D?'rgba(0,0,0,.35)':'rgba(10,50,60,.3)');c.restore();gr_sp(c,sc,OUT,1.2);
    c.beginPath();c.moveTo(-4.4,-12.2);c.lineTo(-1.6,-12.8);c.lineTo(.2,-9.4);c.lineTo(2.4,-12.8);c.lineTo(4,-12.4);c.moveTo(4.4,-1);c.lineTo(7.4,3.2);c.lineTo(1.4,3);c.lineTo(.4,-.6);c.lineTo(-1,3.4);c.lineTo(-7.2,3.2);rl_S(c,D?P.tealL:P.gold,1);
    c.beginPath();c.moveTo(-3.6,-10);c.quadraticCurveTo(-4.6,-6,-4,-2);rl_S(c,P.tealL,.9);
    rr(c,-4.8,-2.6,9.4,2.2,.8);fs(c,P.leather,OUT,1);rr(c,-.4,-2.9,2.6,2.8,.5);fs(c,P.gold,OUT,.8);
    /* the gorget */
    rr(c,-2.4,-15.6,5.6,2.6,1.1);fs(c,P.steelD,OUT,1)}
  c.restore();
  /* the braid hangs from under the helm down her back */
  const hc=R(2.4,-20.2),hA=-Q.lean*.55+Q.hr*.3;
  if(!EY){const bx=hc[0]+Math.cos(lr+hA)*-4.6-Math.sin(lr+hA)*2.4,by=hc[1]+Math.sin(lr+hA)*-4.6+Math.cos(lr+hA)*2.4;gr_braid(c,P,bx,by,t,Q.wind,wb,wd)}
  /* the near leg: thigh over the saddle, knee cop, a riding boot in the stirrup */
  {const hp=R(.6,-.4);c.beginPath();c.moveTo(hp[0],hp[1]);c.lineTo(knee[0],knee[1]);c.lineTo(foot[0],foot[1]-1.6);rl_S(c,OUT,5.6);rl_S(c,P.hose,3.4);
    c.beginPath();c.moveTo(lerp(hp[0],knee[0],.15),lerp(hp[1],knee[1],.15)-.8);c.lineTo(lerp(hp[0],knee[0],.85),lerp(hp[1],knee[1],.85)-.8);rl_S(c,P.steel,1.6);
    c.beginPath();c.moveTo(lerp(knee[0],foot[0],.35),lerp(knee[1],foot[1],.35));c.lineTo(foot[0],foot[1]-1.4);rl_S(c,OUT,4.8);rl_S(c,P.boot,3);
    poly(c,[foot[0]-1.8,foot[1]-2.2,foot[0]+1.4,foot[1]-2.6,foot[0]+4.2,foot[1]-.4,foot[0]+3.8,foot[1]+.6,foot[0]-1.6,foot[1]+.4]);fs(c,P.boot,OUT,1);
    ell(c,knee[0]+.3,knee[1],1.9,1.7);fs(c,P.steel,OUT,.9);rl_ells(c,[[knee[0]-.2,knee[1]-.5,.6,.5]],P.steelL);
    /* the stirrup */
    c.beginPath();c.moveTo(foot[0]-1.4,foot[1]-3.4);c.lineTo(foot[0]-2.2,foot[1]+1.3);c.lineTo(foot[0]+2.6,foot[1]+1.3);c.lineTo(foot[0]+1.2,foot[1]-3.4);rl_S(c,OUT,2.2);rl_S(c,P.gold,1)}
  /* the head */
  c.save();c.translate(hc[0],hc[1]);c.rotate(lr+hA);if(EY)gr_khead(c,P,t,Q.wind);else gr_thead(c,P,t,rank,Q.wind);c.restore();
  /* the near arm, the lance */
  {const E=my_arm(c,SN,H,6.2,6.2,-.4,1,P.steel,3.2);c.beginPath();c.moveTo(lerp(SN[0],E[0],.3),lerp(SN[1],E[1],.3)-.8);c.lineTo(lerp(E[0],H[0],.75),lerp(E[1],H[1],.75)-.8);rl_S(c,P.steelL,.8);
    ell(c,E[0],E[1],1.9,1.8);fs(c,P.steel,OUT,1);
    /* the pauldron: two lames, a gold edge */
    c.beginPath();c.moveTo(SN[0]-3.8,SN[1]+2.6);c.quadraticCurveTo(SN[0]-4.4,SN[1]-3.4,SN[0]+.6,SN[1]-3.8);c.quadraticCurveTo(SN[0]+4.8,SN[1]-3,SN[0]+4.2,SN[1]+2);c.quadraticCurveTo(SN[0],SN[1]+.8,SN[0]-3.8,SN[1]+2.6);c.closePath();fs(c,P.steel,OUT,1.2);
    c.beginPath();c.moveTo(SN[0]-3.6,SN[1]+1.8);c.quadraticCurveTo(SN[0],SN[1]-.2,SN[0]+4.2,SN[1]+1.4);rl_S(c,D?P.steelL:P.gold,1);c.beginPath();c.moveTo(SN[0]-2.8,SN[1]-1.6);c.quadraticCurveTo(SN[0]-1.2,SN[1]-3.2,SN[0]+1.4,SN[1]-3);rl_S(c,P.steelL,1)}
  gr_lance(c,P,H,lg,t,rank,Q.wind,wb,wd,Q.crack,'lance');
  ell(c,H[0],H[1],2.1,2);fs(c,P.glove,OUT,1);
  c.restore()}

/* ---------- the skills' pieces ---------- */
/* gr_grip(a,t,o): the closed talons' midpoint relative to the hero's origin, facing right, for the same (a,t,o) as the drawing
   (o.q >= .4 or o.carry); the carried enemy hangs here */
function gr_grip(a,t,o){o=o||{};const Q=gr_pose(+a||0,0,+t||0,0,o.q,!!o.carry),n=gr_foreGeo(9.4,6,Q.fore,Q.grab,Q.tuck).G,f=gr_foreGeo(12.4,4.6,Q.fore*.9,Q.grab,Q.tuck).G;
  const x=(n[0]+f[0])/2,y=(n[1]+f[1])/2,cp=Math.cos(Q.pitch),sp=Math.sin(Q.pitch);return[Q.x+x*cp-y*sp,Q.y+x*sp+y*cp]}

/* a five-pointed star (the King's arms) at (x,y), size s */
function gr_star(c,P,x,y,s){const p=[];for(let i=0;i<10;i++){const g=-Math.PI/2+i*Math.PI/5,r=(i%2?1.05:2.6)*s;p.push(x+Math.cos(g)*r,y+Math.sin(g)*r)}poly(c,p);fs(c,P.gold,OUT,.6)}

/* a closed helm for the eyrie's riders (origin the head's centre, facing right) */
function gr_khead(c,P,t,wind){const D=P.D,fl=Math.sin(t*5)*.8+(wind?Math.sin(t*13)*.8:0);
  c.beginPath();c.moveTo(-1.6,-8.8);c.bezierCurveTo(-6,-13+fl*.4,-11,-11,-15-wind*2,-6+fl-wind*2.4);c.quadraticCurveTo(-10,-6.2,-6.4,-6.4);c.closePath();fs(c,P.plume,OUT,1.1);
  c.beginPath();c.moveTo(-2.6,-9.4);c.bezierCurveTo(-6,-11.8,-10,-10.2,-13,-7.2+fl*.8-wind*2);rl_S(c,P.plumeL,1);
  const hp=new Path2D();hp.moveTo(6.4,-3.8);hp.quadraticCurveTo(5.8,-9.2,-.6,-9.4);hp.quadraticCurveTo(-6.8,-9,-7,-1.8);hp.lineTo(-7.8,3.4);hp.lineTo(-2,5.6);
  hp.quadraticCurveTo(3.6,7.4,6.4,5.4);hp.lineTo(8.4,1.2);hp.lineTo(7.2,-1.6);hp.quadraticCurveTo(7.3,-3,6.4,-3.8);hp.closePath();
  gr_fp(c,hp,P.steel);c.save();c.clip(hp);c.beginPath();c.moveTo(2.6,-9);c.lineTo(10,-9);c.lineTo(10,8);c.lineTo(2.6,8);c.quadraticCurveTo(4.6,0,2.6,-9);c.closePath();rl_F(c,D?'rgba(0,0,0,.35)':'rgba(40,50,95,.22)');c.restore();gr_sp(c,hp,OUT,1.2);
  c.beginPath();c.moveTo(-5,-5.4);c.quadraticCurveTo(-3.6,-8.2,-.6,-8.4);c.moveTo(-5.8,-.6);c.lineTo(-6.4,2.6);rl_S(c,P.steelL,1.1);
  c.beginPath();c.moveTo(8.4,1.2);c.quadraticCurveTo(4,.6,1.2,1.6);c.lineTo(-1.4,5.4);rl_S(c,P.steelDD,.8);
  rr(c,1.4,-3.4,6.2,1.5,.6);rl_F(c,'#1b1020');if(D){const f=.7+.3*Math.sin(t*6);glow(c,4.6,-2.6,8,P.ghost,.8*f);rr(c,1.8,-3.1,5.4,.9,.4);rl_F(c,`rgba(170,220,255,${(.85*f).toFixed(2)})`)}
  rl_ells(c,[[5.4,2.6,.4],[6.6,2.4,.4],[5.6,4,.4]],'#1b1020');
  c.beginPath();c.moveTo(6.3,-3.9);c.quadraticCurveTo(0,-4.8,-6.8,-2.4);c.moveTo(4.8,-6.6);c.quadraticCurveTo(1,-10.8,-4.6,-8.2);rl_S(c,OUT,2.5);rl_S(c,P.gold,1.2)}

/* the eyrie's colours: royal blue and silver riders; griffin coat by i (0 tawny, 1 bay, 2 pale gold) */
const GR_EYR={teal:'#2a5db0',tealD:'#1b3f7e',tealL:'#6a9be0',pen:'#2a5db0',penD:'#1b3f7e',penL:'#6a9be0',cloth:'#24519c',clothD:'#173a72',clothL:'#5a8fdb',
  gold:'#dfe5ee',goldD:'#9aa3b2',goldL:'#ffffff',plume:'#2a5db0',plumeL:'#dfe8f6',star:true};
const GR_EYG=[{},{fur:'#b27a40',furD:'#845226',furDD:'#5e3a18',furL:'#d9a86c',cov:'#b27a40',covD:'#845226',covL:'#dcac74',chest:'#d6a654',head:'#efe9dc',headD:'#cbc0aa'},
  {fur:'#d8a95e',furD:'#a87a36',furDD:'#7a5420',furL:'#f2cf92',cov:'#d8a95e',covD:'#a87a36',covL:'#f4d29c',chest:'#ecc77c',streak:'#c99a3a'}];
const GR_EYD={teal:'#1c2236',tealD:'#0e1220',tealL:'#4a5a8a',pen:'#1c2236',penD:'#0e1220',penL:'#4a5a8a',cloth:'#1a2034',clothD:'#0c0f1a',clothL:'#4a5a8a',
  plume:'rgba(120,180,255,.85)',plumeL:'rgba(220,240,255,.95)',star:true};
const GR_EPAL={};
function gr_epal(i,D){const key=(D?'d':'l')+i;return GR_EPAL[key]||(GR_EPAL[key]=Object.assign({},D?GR_DV:GR_LV,D?GR_EYD:GR_EYR,D?{}:GR_EYG[i],{rank:2}))}

/* gr_eyrie(c,t,i): one "Call the eyrie" rider sweeping right, origin the griffin's body centre (Gale's (0,-42) point), Gale's size;
   i 0..2 sets the wing phase and coat. DEAD draws a carrion griffin. */
function gr_eyrie(c,t,i){i=((i|0)%3+3)%3;t=+t||0;const P=gr_epal(i,!!DEAD),Q=gr_pose(1,0,t+i*.31,0,0,false);
  Q.x=0;Q.y=0;Q.pitch=.08;Q.lean=.5;Q.gx=6.6;Q.gy=-5.4;Q.la=-.1;Q.wind=1;Q.tail=1;Q.hind=1;Q.fore=-.7;Q.hr=-.1;Q.drop=0;Q.swoop=0;Q.crack=0;
  if(!REMAP){c.beginPath();for(let j=0;j<4;j++){const y=-22+j*9+Math.sin(t*7+j*2+i)*1.5,x0=-30-j*3-((t*90+j*23)%14),l=16+((j*7+i*5)%3)*5;c.moveTo(x0,y);c.lineTo(x0-l,y+1)}
    c.strokeStyle=DEAD?'rgba(150,210,255,.35)':'rgba(255,255,255,.5)';c.lineWidth=1.4;c.lineCap='round';c.stroke()}
  gr_draw(c,P,Q,t,2,{eyrie:true})}

/* gr_streak(c,len,t,f): the Thunder dive trail from the origin along +x for len (100-300), brightest at the head (x = len),
   forks flicker with t; f 0..1 its life (fades toward 1) */
function gr_streak(c,len,t,f){f=clamp(+f||0,0,1);len=Math.max(20,+len||200);t=+t||0;const al=1-gr_e(f);if(al<=.01)return;
  const w=lerp(8,3,f),fr=Math.floor(t*16),D=!!DEAD,rgb=D?'130,190,255':'90,160,255';
  c.save();c.lineCap='round';c.lineJoin='round';
  /* the haze and the body of the streak: tapered from nothing at the start to full at the head */
  const body=(k,a)=>{c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(len*.55,-w*k*.55,len,-w*k);c.quadraticCurveTo(len+w*k*.9,0,len,w*k);c.quadraticCurveTo(len*.55,w*k*.55,0,0);c.closePath();c.fillStyle=`rgba(${rgb},${(a*al).toFixed(3)})`;c.fill()};
  body(2.2,.22);body(1,.5);
  c.beginPath();c.moveTo(len*.08,0);c.lineTo(len,0);c.strokeStyle=`rgba(232,246,255,${(.8*al).toFixed(3)})`;c.lineWidth=w*.45;c.stroke();
  /* the bolt down its middle and the forks off it */
  const pts=[],n=Math.max(6,Math.round(len/18));for(let i=0;i<=n;i++){const u=i/n,j=(gr_hash(fr*31+i)-.5)*w*1.1*u;pts.push([len*u,j])}
  c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(const p of pts)c.lineTo(p[0],p[1]);
  const nf=Math.max(3,Math.round(len/45));for(let b=0;b<nf;b++){const u=.2+.75*gr_hash(fr*7+b*3),x=len*u,s=gr_hash(fr*11+b)>.5?1:-1,l=(6+gr_hash(fr*5+b)*12)*(.5+u*.6);
    c.moveTo(x,0);c.lineTo(x-l*.25,s*l*.45);c.lineTo(x-l*.1,s*l*.62);c.lineTo(x-l*.45,s*l)}
  c.strokeStyle=`rgba(${rgb},${(.75*al).toFixed(3)})`;c.lineWidth=2.4;c.stroke();c.strokeStyle=`rgba(240,250,255,${al.toFixed(3)})`;c.lineWidth=.9;c.stroke();
  /* sparks shed behind, the bright head */
  c.beginPath();for(let i=0;i<6;i++){const u=gr_hash(fr*3+i*7),x=len*(.3+u*.65),y=(gr_hash(fr*9+i)-.5)*w*3.4;c.moveTo(x+1,y);c.arc(x,y,.7+u*.6,0,TAU)}c.fillStyle=`rgba(235,248,255,${(.85*al).toFixed(3)})`;c.fill();
  c.restore();glow(c,len,0,w*3.6+10,rgb,.55*al);glow(c,len*.55,0,w*2.6+6,rgb,.22*al)}

HERO_ART.rider=function(c,a,k,t,o){gr_hero(c,a||0,k||0,t||0,o)};
